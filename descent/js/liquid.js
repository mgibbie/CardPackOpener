// descent/js/liquid.js — water and magma, as many small drops. (Plans/DESCENT_PLAN.md section 4: liquids are particles,
// not tiles. They splash, pour down shafts and pool.) Whole numbers only, like the rest of the engine.
//
// A level's drops are s.drops = { x, y, vx, vy, k } (five lists of the same length; k: 0 water, 1 magma), in the front
// layer. One tick (stepLiquids):
//   1. each drop falls and moves; rock stops it (boards and ladders do not)
//   2. drops closer than 4 px push each other apart (found through a grid of 4 px cells, so the work is per neighbour,
//      not per pair), twice; and a drop with more neighbours on one side than the other slides away from them, which
//      is what makes a heap of drops spread and find its level. A drop's speed is then how far it really moved, damped
//   3. WATER MEETS MAGMA: the two drops are gone and the tile there turns to stone (never around the adventurer)
//   4. the drops are counted per tile: a tile with 5+ water drops is WATER, with 3+ magma drops is MAGMA. Everything
//      else asks only that (waterAt / magmaAt / bodyIn)
//   5. the adventurer: in water they swim (move.js), and with their head under the breath runs down (10 s), then a
//      heart goes every 2 s; magma burns (a heart), and going under it is the end
// What water and magma do to things and to fire is in things.js (it asks waterAt / magmaAt).
// The order of the lists is the order everything is done in, so the same level and the same inputs pour the same way.
import { SUB, fdiv, isqrt } from '../../site/plat/fixed.js';
import { T, EMPTY, ROCK, isSolid } from './tiles.js';
import { M, height } from './move.js';
import { hurtPlayer } from './harm.js';
import { eachSeat, sitWho } from './team.js';

const TS = T * SUB, SHIFT = Math.log2(TS);   // (a tile is a power of two of subpixels: 4,096)
export const L = Object.freeze({
	D: 4 * SUB,              // drops keep 4 px apart: a full tile holds 16
	NEAR: 6 * SUB, SLIDE: 70,   // neighbours within 6 px are weighed, left against right; the slide per neighbour of difference
	G: 60, VMAX: 900,        // (the cap is also what keeps a crowd of drops calm: raise it and pools boil)
	CAP: 1200,               // drops in a level, at most
	WET: 5, HOT: 3,          // drops in a tile for it to count as water / as magma
	AIR: 600, DROWN_EVERY: 120, AIR_BACK: 6,
	SWIM: 260, STROKE: 560, SINK: 260,   // the adventurer in water (move.js reads these)
});
const SRC_DROWN = { by: 'the water', verb: 'drowned' }, SRC_MAGMA = { by: 'magma', verb: 'burned by magma' }, SRC_UNDER = { by: 'magma', verb: 'fell into magma' };
const CELL = 10;   // 1 << 10 subpixels = 4 px: the grid the neighbours are found through

export const noDrops = () => ({ x: [], y: [], vx: [], vy: [], k: [] });
/** Fills a rectangle (pixels) with drops 4 px apart. -> how many were added (the level's cap may cut it short) */
export function addDrops(s, x0, y0, x1, y1, kind) {
	const d = s.drops;
	let n = 0;
	for (let y = y0 + 2; y < y1; y += 4) for (let x = x0 + 2; x < x1; x += 4) {
		if (d.x.length >= L.CAP) return n;
		d.x.push(x * SUB); d.y.push(y * SUB); d.vx.push(0); d.vy.push(0); d.k.push(kind); n++;
	}
	return n;
}

/** Counts the drops per tile (s.wetW, s.wetM). Called at the end of every tick, and after a load. */
export function recount(s) {
	const W = s.lvl.w, H = s.lvl.h, d = s.drops;
	if (!s.wetW || s.wetW.length !== W * H) { s.wetW = new Uint8Array(W * H); s.wetM = new Uint8Array(W * H); } else { s.wetW.fill(0); s.wetM.fill(0); }
	for (let i = 0; i < d.x.length; i++) {
		const tx = fdiv(d.x[i], TS), ty = fdiv(d.y[i], TS);
		if (tx < 0 || ty < 0 || tx >= W || ty >= H) continue;
		const a = d.k[i] ? s.wetM : s.wetW;
		if (a[ty * W + tx] < 255) a[ty * W + tx]++;
	}
}
const inb = (s, tx, ty) => tx >= 0 && ty >= 0 && tx < s.lvl.w && ty < s.lvl.h;
export const waterAt = (s, layer, tx, ty) => layer === 0 && !!s.wetW && inb(s, tx, ty) && s.wetW[ty * s.lvl.w + tx] >= L.WET;
export const magmaAt = (s, layer, tx, ty) => layer === 0 && !!s.wetM && inb(s, tx, ty) && s.wetM[ty * s.lvl.w + tx] >= L.HOT;
/** How deep a box is in each: 0 not, 1 in it, 2 under it (its top too). */
export function bodyIn(s, layer, x, y, w, h) {
	const cx = fdiv(x + (w >> 1), TS), mid = fdiv(y + (h >> 1), TS), top = fdiv(y + 2 * SUB, TS), feet = fdiv(y + h - 1, TS);
	const water = waterAt(s, layer, cx, mid) ? (waterAt(s, layer, cx, top) ? 2 : 1) : 0;
	const magma = magmaAt(s, layer, cx, mid) || magmaAt(s, layer, cx, feet) ? (magmaAt(s, layer, cx, top) && magmaAt(s, layer, cx, mid) ? 2 : 1) : 0;
	return { water, magma };
}

/** A blast throws the drops near it. */
export function blastDrops(s, cx, cy, layer, radiusPx) {
	if (layer !== 0) return;
	const d = s.drops, R = radiusPx * SUB;
	for (let i = 0; i < d.x.length; i++) {
		const dx = d.x[i] - cx, dy = d.y[i] - cy, dist = isqrt(dx * dx + dy * dy);
		if (dist >= R) continue;
		const f = fdiv((R - dist) * 2600, R);
		d.vx[i] += fdiv(dx * f, Math.max(1, dist)); d.vy[i] += fdiv(dy * f, Math.max(1, dist)) - 200;
	}
}

// scratch space, reused every tick (never part of the state)
let WALL = new Uint8Array(0), wallOf = null, wallAt = -1;   // which tiles are solid: remade only when the grid has changed
let PX = new Int32Array(L.CAP), PY = new Int32Array(L.CAP), NEXT = new Int32Array(L.CAP), DEAD = new Uint8Array(L.CAP), BAL = new Int16Array(L.CAP), HEAD = new Int32Array(0), USED = [];

export function stepLiquids(s) {
	const d = s.drops, n = d.x.length;
	if (n) {
		const g = s.grids[0], W = s.lvl.w, H = s.lvl.h, GW = W * 4, GH = H * 4, x = d.x, y = d.y, vx = d.vx, vy = d.vy, k = d.k;
		// (asked ~10 times a drop a tick: a flat table of the grid, not the grid itself. The answers are the same.)
		if (wallOf !== g || wallAt !== g.changes) {
			if (WALL.length !== g.w * g.h) WALL = new Uint8Array(g.w * g.h);
			for (let ty = 0; ty < g.h; ty++) for (let tx = 0; tx < g.w; tx++) WALL[ty * g.w + tx] = isSolid(g.get(tx, ty)) ? 1 : 0;
			wallOf = g; wallAt = g.changes;
		}
		const TW = g.w, TH = g.h, OUT = isSolid(g.outside);
		const solid = (sx, sy) => { const tx = sx >> SHIFT, ty = sy >> SHIFT; return tx < 0 || ty < 0 || tx >= TW || ty >= TH ? OUT : WALL[ty * TW + tx] === 1; };
		if (PX.length < n) { PX = new Int32Array(n * 2); PY = new Int32Array(n * 2); NEXT = new Int32Array(n * 2); DEAD = new Uint8Array(n * 2); BAL = new Int16Array(n * 2); }
		if (HEAD.length !== GW * GH) { HEAD = new Int32Array(GW * GH).fill(-1); USED = []; }
		// ---- 1. fall and move
		for (let i = 0; i < n; i++) {
			PX[i] = x[i]; PY[i] = y[i]; DEAD[i] = 0; BAL[i] = 0;
			let ax = vx[i], ay = vy[i] + L.G;
			if (ax > L.VMAX) ax = L.VMAX; else if (ax < -L.VMAX) ax = -L.VMAX;
			if (ay > L.VMAX) ay = L.VMAX; else if (ay < -L.VMAX) ay = -L.VMAX;
			if (ax && !solid(x[i] + ax, y[i])) x[i] += ax;
			if (ay && !solid(x[i], y[i] + ay)) y[i] += ay;
		}
		// ---- 2. keep apart (twice), through the grid
		for (let pass = 0; pass < 2; pass++) {
			for (const c of USED) HEAD[c] = -1;
			USED.length = 0;
			for (let i = n - 1; i >= 0; i--) {   // (backwards, so each cell's list runs upwards)
				const cx = x[i] >> CELL, cy = y[i] >> CELL;
				if (cx < 0 || cy < 0 || cx >= GW || cy >= GH) { DEAD[i] = 1; continue; }   // out of the level
				const c = cy * GW + cx;
				if (HEAD[c] === -1) USED.push(c);
				NEXT[i] = HEAD[c]; HEAD[c] = i;
			}
			for (let i = 0; i < n; i++) {
				if (DEAD[i]) continue;
				const cx = x[i] >> CELL, cy = y[i] >> CELL;
				for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
					const gx = cx + ox, gy = cy + oy;
					if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) continue;
					for (let j = HEAD[gy * GW + gx]; j !== -1; j = NEXT[j]) {
						if (j <= i || DEAD[j]) continue;
						let dx = x[j] - x[i], dy = y[j] - y[i];
						const d2 = dx * dx + dy * dy;
						if (pass === 1 && d2 < L.NEAR * L.NEAR && k[i] === k[j] && dx) { if (dx > 0) { BAL[i]++; BAL[j]--; } else { BAL[i]--; BAL[j]++; } }   // who is beside whom
						if (d2 >= L.D * L.D) continue;
						if (k[i] !== k[j]) {   // ---- 3. water on magma: stone
							DEAD[i] = 1; DEAD[j] = 1;
							const tx = fdiv((x[i] + x[j]) >> 1, TS), ty = fdiv((y[i] + y[j]) >> 1, TS);
							const onYou = sitWho(s, () => { const p = s.p; return s.layer === 0 && tx * TS < p.x + M.W && (tx + 1) * TS > p.x && ty * TS < p.y + height(p) && (ty + 1) * TS > p.y; });
							if (g.get(tx, ty) === EMPTY && !onYou) { g.set(tx, ty, ROCK); WALL[ty * TW + tx] = 1; wallAt = g.changes; s.fx.push({ k: 'hiss', x: tx * TS + (TS >> 1), y: ty * TS + (TS >> 1), layer: 0, t: 20 }); }
							break;
						}
						let dist = isqrt(d2);
						if (dist === 0) { dx = (i + j) & 1 ? 97 : -97; dy = -53; dist = 110; }   // on the same spot: apart by a fixed nudge
						const push = L.D - dist, mx = fdiv(dx * push, 2 * dist), my = fdiv(dy * push, 2 * dist);
						if (mx) { if (!solid(x[i] - mx, y[i])) x[i] -= mx; if (!solid(x[j] + mx, y[j])) x[j] += mx; }
						if (my) { if (!solid(x[i], y[i] - my)) y[i] -= my; if (!solid(x[j], y[j] + my)) y[j] += my; }
					}
					if (DEAD[i]) break;
				}
			}
		}
		// ---- a drop slides away from the side it has more neighbours on; speed is how far it really went; the dead go
		// (and a drop caught inside new stone is part of it now)
		let m = 0;
		for (let i = 0; i < n; i++) {
			if (DEAD[i] || solid(x[i], y[i])) continue;
			// (a wall counts as neighbours on its side, or drops would be pressed up it in a film)
			const bal = BAL[i] + (solid(x[i] + L.D, y[i]) ? 3 : 0) - (solid(x[i] - L.D, y[i]) ? 3 : 0);
			if (bal) { const sx = x[i] - bal * L.SLIDE; if (!solid(sx, y[i])) x[i] = sx; }
			x[m] = x[i]; y[m] = y[i]; k[m] = k[i];
			vx[m] = ((x[i] - PX[i]) * 31) >> 5; vy[m] = ((y[i] - PY[i]) * 31) >> 5;
			m++;
		}
		x.length = y.length = vx.length = vy.length = k.length = m;
	}
	if (n || (s.wetW && s.wetW.length !== s.lvl.w * s.lvl.h) || !s.wetW) recount(s);
	// ---- 5. the adventurer
	eachSeat(s, () => {
	const p = s.p;
	if (s.phase !== 'play') return;
	const b = d.x.length ? bodyIn(s, s.layer, p.x, p.y, M.W, height(p)) : { water: 0, magma: 0 };
	p.swim = b.water ? 1 : 0;
	if (b.water === 2) { if (p.air > 0) p.air--; else if (s.total % L.DROWN_EVERY === 0) hurtPlayer(s, 1, SRC_DROWN, { through: true }); }
	else if (p.air < L.AIR) p.air = Math.min(L.AIR, p.air + L.AIR_BACK);
	if (b.magma === 2) hurtPlayer(s, 99, SRC_UNDER, { kill: true });
	else if (b.magma && hurtPlayer(s, 1, SRC_MAGMA) && p.mode !== 'stun') { p.vy = -520; if (p.mode === 'hang' || p.mode === 'climb') p.mode = 'air'; }
	});
}
