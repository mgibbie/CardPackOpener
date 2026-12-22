// descent/js/mines.js — the Crystal Mines' own mechanics, part 1 (rules 24; the owner's pick 2026-12-22: "mine-cart rails,
// crystals that reflect light and lasers, gem veins, cave-ins"). Whole numbers only.
//   LASERS     an emitter set in a rock wall (tiles.js LASER) fires a beam across the cave on a clock: 1/2 s of flicker,
//              then 1.5 s of beam, then 2 s dark. CRYSTAL MIRRORS (MIRROR_UP '/', MIRROR_DN '\') stand in the open (you
//              walk through them) and turn the beam 90 degrees. A beam costs a heart (then the blink keeps you safe) and
//              stuns a creature. A bomb breaks a mirror, and the beam goes on straight.
//   CAVE-INS   some stretches of roof are weak: go under one and it rumbles, then its rocks come down, once.
// Laid on a Crystal Mines level as it is built (minify), from its seed: rules 23's levels are as they were.
import { streams } from '../../site/plat/rng.js';
import { SUB, fdiv } from '../../site/plat/fixed.js';
import { T, EMPTY, ROCK, LASER, MIRROR_UP, MIRROR_DN, isSolid } from './tiles.js';
import { M, height } from './move.js';
import { KINDS, addThing } from './things.js';
import { hurtPlayer, hurtCreature } from './harm.js';
import { eachSeat } from './team.js';

export const MINES_REV = 24;
export const MN = Object.freeze({ PERIOD: 240, WARN: 30, ON: 90, REACH: 40, LASERS: 2, MIRRORS: 2, WEAK: 2, WEAK_MIN: 4, WEAK_UNDER: 6, RUMBLE: 40, AWAY: 8 });
const TS = T * SUB;
export const BEAM = Object.freeze({ by: 'a laser', verb: 'burnt by a laser' });
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];   // right, down, left, up
// a mirror turns the beam: '/' sends right->up, up->right, left->down, down->left; '\' sends right->down, down->right ...
const TURN = { [MIRROR_UP]: [3, 2, 1, 0], [MIRROR_DN]: [1, 0, 3, 2] };

/** Lays the mines' lasers, mirrors and weak roofs on a freshly built level (lv: gen2's), from its seed. -> lv */
export function minify(lv, seed, level) {
	const g = lv.front, rng = streams(seed)('mines:' + level), far = (x, y, d) => Math.abs(x - lv.entrance.x) + Math.abs(y - lv.entrance.y) >= d;
	// lasers: a rock wall tile facing a long open run on its row (8+), at standing height; away from the entrance
	const walls = [];
	for (let y = 2; y < lv.h - 2; y++) for (let x = 1; x < lv.w - 1; x++) {
		if (g.get(x, y) !== ROCK) continue;
		for (const d of [1, -1]) {
			let n = 0; while (n < MN.REACH && g.get(x + d * (n + 1), y) === EMPTY) n++;
			if (n >= 8 && isSolid(g.get(x + d, y + 1)) === false && far(x, y, MN.AWAY)) walls.push({ x, y, d, n });
		}
	}
	rng.shuffle(walls);
	const lasers = [];
	for (const w of walls) { if (lasers.length >= MN.LASERS) break; if (lasers.every((q) => Math.abs(q.y - w.y) > 2)) lasers.push(w); }
	const out = { lasers: [], weak: [] };
	for (const [i, w] of lasers.entries()) {
		g.set(w.x, w.y, LASER);
		out.lasers.push({ x: w.x, y: w.y, d: w.d > 0 ? 0 : 2, ph: (i * 120 + rng.int(60)) % MN.PERIOD });
		// a mirror on its path where a shaft opens below, to send the beam down it
		{
			for (let k = 3; k < w.n - 1; k++) {
				const mx = w.x + w.d * k;
				let open = 0; while (open < 6 && g.get(mx, w.y + 1 + open) === EMPTY) open++;
				if (open >= 4) { g.set(mx, w.y, w.d > 0 ? MIRROR_DN : MIRROR_UP); break; }   // (right then down: '\'; left then down: '/')
			}
		}
	}
	// weak roofs: a run of 4+ roof tiles with open space 3+ under each
	const runs = [];
	for (let y = 2; y < lv.h - 5; y++) {
		let x = 2;
		while (x < lv.w - 2) {
			const weak = (xx) => g.get(xx, y) === ROCK && g.get(xx, y + 1) === EMPTY && g.get(xx, y + 2) === EMPTY && g.get(xx, y + 3) === EMPTY;
			if (!weak(x)) { x++; continue; }
			let e = x; while (e + 1 < lv.w - 2 && weak(e + 1)) e++;
			if (e - x + 1 >= MN.WEAK_MIN && far(x, y, MN.AWAY)) runs.push({ x0: x, x1: Math.min(e, x + 5), y });
			x = e + 1;
		}
	}
	rng.shuffle(runs);
	for (const r of runs) { if (out.weak.length >= MN.WEAK) break; if (out.weak.every((q) => Math.abs(q.y - r.y) > 2 || r.x1 < q.x0 - 2 || r.x0 > q.x1 + 2)) out.weak.push({ ...r, t: 0 }); }
	lv.mines = out;
	return lv;
}

/** The beam of a laser this tick (or null, between bursts): the tiles it crosses, in order, and its state. */
export function beamOf(s, L) {
	const t = (s.t + L.ph) % MN.PERIOD, g = s.grids[0];
	const state = t < MN.WARN ? 'warn' : t < MN.WARN + MN.ON ? 'on' : null;
	if (!state || g.get(L.x, L.y) !== LASER) return null;
	const tiles = [];
	let x = L.x, y = L.y, d = L.d;
	for (let n = 0; n < MN.REACH * 2; n++) {
		x += DIRS[d][0]; y += DIRS[d][1];
		const v = g.get(x, y);
		if (v === MIRROR_UP || v === MIRROR_DN) { tiles.push({ x, y }); d = TURN[v][d]; continue; }
		if (isSolid(v)) break;
		tiles.push({ x, y });
	}
	return { state, tiles };
}

/** One tick of the mines: the lasers burn what stands in them; a weak roof that sees you rumbles, then falls. */
export function stepMines(s) {
	const MS = s.mines;
	if (!MS) return;
	for (const L of MS.lasers) {
		const b = beamOf(s, L);
		if (!b || b.state !== 'on') continue;
		const set = new Set(b.tiles.map((q) => q.x + ',' + q.y));
		const inBeam = (x, y, w, h) => { for (let ty = fdiv(y, TS); ty <= fdiv(y + h - 1, TS); ty++) for (let tx = fdiv(x, TS); tx <= fdiv(x + w - 1, TS); tx++) if (set.has(tx + ',' + ty)) return true; return false; };
		if (s.layer === 0) eachSeat(s, () => { const p = s.p; if (s.phase === 'play' && p.hp > 0 && inBeam(p.x, p.y, M.W, height(p))) hurtPlayer(s, 1, BEAM); });
		for (const th of s.things) if (!th.gone && !th.layer && !th.dead && KINDS[th.k].creature && !KINDS[th.k].boss && th.stun === 0 && inBeam(th.x, th.y, KINDS[th.k].w * SUB, KINDS[th.k].h * SUB)) hurtCreature(s, th, 1, 0, 0);
	}
	const p = s.p, cx = fdiv(p.x + (M.W >> 1), TS), feet = fdiv(p.y + height(p) - 1, TS);
	for (const w of MS.weak) {
		if (w.t === 0 && s.layer === 0 && s.phase === 'play' && cx >= w.x0 && cx <= w.x1 && feet > w.y && feet - w.y <= MN.WEAK_UNDER) { w.t = 1; s.fx.push({ k: 'rumble', x: ((w.x0 + w.x1 + 1) * TS) >> 1, y: (w.y + 1) * TS, layer: 0, t: MN.RUMBLE }); }
		else if (w.t > 0 && w.t < 999) {
			w.t++;
			for (let x = w.x0; x <= w.x1; x++) {   // the rocks come down one after another
				if (w.t === MN.RUMBLE + (x - w.x0) * 5 && s.grids[0].get(x, w.y) === ROCK) { s.grids[0].set(x, w.y, EMPTY); addThing(s, 'rock', x * TS + (TS >> 1), (w.y + 1) * TS, 0, { vy: 300, why: 'that fell in a cave-in', by: -1 }); }
			}
			if (w.t > MN.RUMBLE + (w.x1 - w.x0) * 5) w.t = 999;
		}
	}
}

// ---------------------------------------------------------------- part 2 (rules 25): MINE CARTS and DIGGING GEMS
//   CARTS   a rail runs along a long stretch of floor, a cart at one end. Door gets you in; left and right roll it, fast
//           (700, faster than a run), and it coasts to a stop; it can not leave its rail (it stops at either end). Jump
//           gets you out (the cart stays). A cart at speed knocks the creatures in its way flying. It does not go down
//           with you to the next level.
//   DIGGING the sword chips at a gem vein (tiles.js GOLD) in the mines: 3 blows and it breaks, and a gem falls out.
import { approach, sign } from '../../site/plat/fixed.js';
import { GOLD } from './tiles.js';
import { P as THP } from './things.js';
export const MINES2_REV = 25;
export const MC = Object.freeze({ RAILS: 2, RAIL_MIN: 9, CART: 700, ACC: 40, COAST: 8, RAM: 300, DIG: 3, GEM: 600 });

/** Rails and their carts on a mines level (after minify, on its own stream, so rules 24's lasers are where they were). */
export function railify(lv, seed, level) {
	const g = lv.front, rng = streams(seed)('rails:' + level), far = (x, y) => Math.abs(x - lv.entrance.x) + Math.abs(y - lv.entrance.y) >= 6;
	const used = new Set((lv.things || []).map((t) => t.x + ',' + t.y)), runs = [];
	for (let y = 2; y < lv.h - 1; y++) {
		let x = 1;
		const ok = (xx) => g.get(xx, y) === EMPTY && g.get(xx, y - 1) === EMPTY && isSolid(g.get(xx, y + 1));
		while (x < lv.w - 1) {
			if (!ok(x)) { x++; continue; }
			let e = x; while (e + 1 < lv.w - 1 && ok(e + 1)) e++;
			if (e - x + 1 >= MC.RAIL_MIN && far(x, y) && far(e, y)) runs.push({ y, x0: x, x1: e });
			x = e + 1;
		}
	}
	rng.shuffle(runs);
	const rails = [];
	for (const r of runs) { if (rails.length >= MC.RAILS) break; if (rails.every((q) => q.y !== r.y)) rails.push(r); }
	lv.mines = lv.mines || { lasers: [], weak: [] };
	lv.mines.rails = rails;
	lv.things = lv.things || [];
	rails.forEach((r, i) => { const x = rng.chance(1, 2) ? r.x0 : r.x1; if (!used.has(x + ',' + r.y)) lv.things.push({ k: 'cart', x, y: r.y, hang: 0, more: { var: i } }); });
	return lv;
}
const railOf = (s, th) => (s.mines && s.mines.rails ? s.mines.rails[th.var] : null);
const cartOf = (s) => { const p = s.p; if (!p.mount) return null; const th = s.things.find((t) => t.id === p.mount); return th && th.k === 'cart' ? th : null; };
/** Before the adventurer's step: in a cart, Jump gets you out (the cart stays). -> true if you got out */
export function cartPre(s, hit, dismount) { const c = cartOf(s); if (c && hit('jump')) { dismount(s); c.ay = 0; return true; } return false; }
/** After it: in a cart, the rail decides where you go: rolled by left and right, coasting, held between its ends. */
export function cartPost(s, held, x0) {
	const c = cartOf(s), p = s.p;
	if (!c) return;
	const r = railOf(s, c);
	if (!r) return;
	const dir = (held('right') ? 1 : 0) - (held('left') ? 1 : 0);
	c.ay = approach(c.ay || 0, dir * MC.CART, dir ? MC.ACC : MC.COAST);
	const hi = r.x1 * TS + TS - M.W;
	let nx = x0 + c.ay;
	if (nx < r.x0 * TS) { nx = r.x0 * TS; c.ay = 0; }
	if (nx > hi) { nx = hi; c.ay = 0; }
	p.x = nx; p.vx = c.ay;
	if (dir) p.face = dir;
	// at speed it rams what is in its way
	if (Math.abs(c.ay) >= MC.RAM) {
		const w = KINDS.cart.w * SUB, cx = p.x + ((M.W - w) >> 1), cy = p.y + height(p) - KINDS.cart.h * SUB;
		for (const th of s.things) if (!th.gone && !th.dead && th.layer === s.layer && KINDS[th.k].creature && !KINDS[th.k].friend && !KINDS[th.k].boss && th.x < cx + w && cx < th.x + KINDS[th.k].w * SUB && th.y < cy + KINDS.cart.h * SUB && cy < th.y + KINDS[th.k].h * SUB) {
			hurtCreature(s, th, 2, sign(c.ay) * 700, -500);
		}
	}
}
/** The sword at a gem vein: 3 blows break it, and a gem falls out. (Called each tick; it acts on the blow's first tick.) */
export function dig(s) {
	const p = s.p, MS = s.mines;
	if (!MS || s.layer !== 0 || p.swing !== THP.SWING - 3) return;
	const g = s.grids[0], tx = fdiv(p.face > 0 ? p.x + M.W + 6 * SUB : p.x - 6 * SUB, TS);
	for (const ty of new Set([fdiv(p.y + 4 * SUB, TS), fdiv(p.y + height(p) - 4 * SUB, TS)])) {
		if (g.get(tx, ty) !== GOLD) continue;
		const key = tx + ',' + ty;
		MS.cracks = MS.cracks || {};
		MS.cracks[key] = (MS.cracks[key] || 0) + 1;
		s.fx.push({ k: 'chip', x: tx * TS + 8 * SUB, y: ty * TS + 8 * SUB, layer: 0, t: 10 });
		if (MS.cracks[key] >= MC.DIG) { g.set(tx, ty, EMPTY); delete MS.cracks[key]; addThing(s, 'gold', tx * TS + 8 * SUB, (ty + 1) * TS, 0, { val: MC.GEM, vy: -300 }); }
		break;
	}
}
