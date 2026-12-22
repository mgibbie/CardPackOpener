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
