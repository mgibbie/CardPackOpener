// descent/js/frost.js — the Frost Deeps' own mechanics (rules 21; the owner's pick 2026-12-22: "ice that slides, icicles that
// drop, frozen pools you can break, cold that slows you"). Whole numbers only.
//   ICE FLOORS   stretches of a level's floor are ice (tiles.js ICE): on it you gather speed and lose it slowly (move.js).
//   ICICLES      big icicles hang from roofs (things.js 'icicle'): pass under one and it shakes, then drops for 2 hearts.
//   FROZEN POOLS the top of a pool is a lid of ice you can walk on; a bomb breaks it, and so does a hard landing (a fall of
//                about 3 tiles), which drops you into the water under it.
//   THE COLD     out of the water you are chilled: no faster than 3/5 of a run for 3 seconds.
// All of it is laid on a Frost level when it is built (frostify), from the level's own seed: rules 20's levels are as they
// were, and no template changes.
import { streams } from '../../site/plat/rng.js';
import { SUB, fdiv } from '../../site/plat/fixed.js';
import { T, EMPTY, ROCK, ICE, isSolid } from './tiles.js';
import { M, height } from './move.js';
import { KINDS } from './things.js';

export const FROST_REV = 21;
export const hooks = { fauna: null, fauna2: null };
export const FR = Object.freeze({ ICE_RUNS: 1, ICE_MIN: 3, ICICLES: 7, ICICLE_UNDER: 12, ICICLE_SEES: 8, ICICLE_SHAKE: 24, BREAK_V: 1100, CHILL: 180, CHILL_SPEED: 270, AWAY: 6 });
const TS = T * SUB;

/** Lays the Frost on a freshly built level (lv: gen2's), from its seed. -> lv */
export function frostify(lv, seed, level, rev = 21) {
	const g = lv.front, rng = streams(seed)('frost:' + level);
	const wet = new Set((lv.liquids || []).map((q) => q.x + ',' + q.y));
	const near = (x, y, p, d) => Math.abs(x - p.x) + Math.abs(y - p.y) < d;
	// frozen pools: each pool's top tiles (water with open air above) become a lid of ice
	const lids = new Set();
	for (const q of lv.liquids || []) if (q.k === 0 && !wet.has(q.x + ',' + (q.y - 1)) && g.get(q.x, q.y - 1) === EMPTY) lids.add(q.x + ',' + q.y);
	for (const k of lids) { const [x, y] = k.split(',').map(Number); g.set(x, y, ICE); }
	lv.liquids = (lv.liquids || []).filter((q) => !lids.has(q.x + ',' + q.y));
	// ice floors: runs of floor (rock under open air), 3 or more long; about half of them
	for (let y = 2; y < lv.h - 1; y++) {
		let x = 1;
		while (x < lv.w - 1) {
			const floor = (xx) => g.get(xx, y) === ROCK && g.get(xx, y - 1) === EMPTY;
			if (!floor(x)) { x++; continue; }
			let e = x; while (e + 1 < lv.w - 1 && floor(e + 1)) e++;
			if (e - x + 1 >= FR.ICE_MIN && rng.chance(1, 2) && !near(x, y - 1, lv.entrance, 2) && !near(e, y - 1, lv.entrance, 2)) for (let xx = x; xx <= e; xx++) g.set(xx, y, ICE);
			x = e + 1;
		}
	}
	// icicles: under roofs with room below, away from the entrance
	const spots = [];
	for (let y = 2; y < lv.h - 5; y++) for (let x = 2; x < lv.w - 2; x++) {
		if (!isSolid(g.get(x, y - 1)) || g.get(x, y) !== EMPTY || g.get(x, y + 1) !== EMPTY || g.get(x, y + 2) !== EMPTY || g.get(x, y + 3) !== EMPTY) continue;
		if (near(x, y, lv.entrance, FR.AWAY) || (lv.things || []).some((t) => t.x === x && t.y === y)) continue;
		spots.push({ x, y });
	}
	rng.shuffle(spots);
	const taken = [];
	for (const p of spots) { if (taken.length >= FR.ICICLES) break; if (taken.every((q) => Math.abs(q.x - p.x) > 2 || q.y !== p.y)) taken.push(p); }
	for (const p of taken) (lv.things = lv.things || []).push({ k: 'icicle', x: p.x, y: p.y, hang: 1 });
	if (rev >= 22 && hooks.fauna) hooks.fauna(lv, rng, level);   // (rules 22: its creatures, frostfauna.js)
	if (rev >= 23 && hooks.fauna2) hooks.fauna2(lv, rng);   // (rules 23: the second four, after the first)
	return lv;
}

/** One tick of the Frost: icicles that see you shake, then drop. */
export function stepIcicles(s) {
	const p = s.p, cx = p.x + (M.W >> 1), feet = p.y + height(p);
	for (const th of s.things) {
		if (th.gone || th.k !== 'icicle' || th.layer !== s.layer) continue;
		if (th.st === 0) {
			const w = KINDS.icicle.w * SUB, mid = th.x + (w >> 1);
			if (s.phase === 'play' && Math.abs(cx - mid) < FR.ICICLE_UNDER * SUB && feet > th.y && feet - th.y < FR.ICICLE_SEES * TS) { th.st = 1; th.cool = FR.ICICLE_SHAKE; }
		} else if (th.st === 1 && --th.cool <= 0) { th.st = 2; th.hang = 0; th.why = 'that fell'; th.by = -1; }
	}
}
/** The adventurer's part, after their move: a hard landing breaks a lid of ice; the water chills; chilled, slower. */
export function afterMove(s, was) {
	const p = s.p, g = s.grids[s.layer];
	if (was.air && was.vy >= FR.BREAK_V && p.vy === 0) {   // (coming down hard, stopped dead this tick: a landing)
		const ty = fdiv(p.y + height(p), TS), x0 = fdiv(p.x, TS), x1 = fdiv(p.x + M.W - 1, TS);
		for (let x = x0; x <= x1; x++) if (g.get(x, ty) === ICE && !isSolid(g.get(x, ty + 1))) { g.set(x, ty, EMPTY); s.fx.push({ k: 'iceshards', x: x * TS + 8 * SUB, y: ty * TS, layer: s.layer, t: 20 }); }
	}
	if (p.swim) p.chill = FR.CHILL;
	else if (p.chill > 0) {
		p.chill--;
		if (Math.abs(p.vx) > FR.CHILL_SPEED) p.vx = p.vx > 0 ? FR.CHILL_SPEED : -FR.CHILL_SPEED;
		if (!p.chill) delete p.chill;
	}
}
