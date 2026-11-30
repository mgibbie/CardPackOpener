// Descent: the Drowned Cisterns' currents (plan section 5: "swimming, a breath meter, currents, rising floods").
//
// A current is a stretch of a pool that runs one way: s.lvl.currents = [{ x0, x1, y0, y1, dir }] (tiles; dir -1 | 1).
// A swimmer in it is carried along at CU.PUSH a tick whatever they do. Swimming with it you fly (the two add up);
// against it you still gain, slowly (a swim is 260, the push 180). Loose things in it drift the same way. It only runs
// where there is water now: a pool that has drained, or one a flood has not reached, does nothing.
//
// The water itself is drops (liquid.js) and is not pushed: a pushed pool would heap up at one end and stay there. So a
// current is a rule of the place, like a vent's clock, and it is drawn as marks running through the water.
//
// Currents are found by the engine when a Cisterns level is loaded, from their own stream of the seed, so the level's
// rooms, water and creatures are the same with them and without (rules 9 on).
import { SUB, fdiv } from '../../site/plat/fixed.js';
import { streams } from '../../site/plat/rng.js';
import { T } from './tiles.js';
import { M, boxSolid, height } from './move.js';
import { KINDS } from './things.js';
import { waterAt } from './liquid.js';
import { eachSeat } from './team.js';

const TS = T * SUB;
export const CU = Object.freeze({
	REV: 9,          // the rules the currents came with
	PUSH: 180,       // subpixels a tick
	LONG: 5,         // tiles of water in a row, at least, for a current to run there
	DEEP: 3,         // rows of water it takes in, at most
	MOST: 2,         // currents on a level, at most
});

/** Finds this level's currents (the engine calls it for a Cisterns level, rules 9 on). -> the list */
export function findCurrents(seed, lv, level) {
	const rng = streams(seed)('currents:' + level), wet = new Set((lv.liquids || []).filter((q) => !q.k).map((q) => q.x + ',' + q.y)), has = (x, y) => wet.has(x + ',' + y);
	// every longest run of water along a row that has no water above it (a pool's top row)
	const runs = [];
	for (let y = 1; y < lv.h - 1; y++) for (let x = 1; x < lv.w - 1; x++) {
		if (!has(x, y) || has(x - 1, y)) continue;
		let x1 = x; while (has(x1 + 1, y)) x1++;
		let top = true; for (let i = x; i <= x1; i++) if (has(i, y - 1)) top = false;
		if (!top || x1 - x + 1 < CU.LONG) continue;
		let y1 = y; while (y1 - y + 1 < CU.DEEP) { let all = true; for (let i = x; i <= x1; i++) if (!has(i, y1 + 1)) all = false; if (!all) break; y1++; }
		runs.push({ x0: x, x1, y0: y, y1 });
	}
	rng.shuffle(runs);
	const out = [];
	for (const r of runs.slice(0, CU.MOST)) out.push({ ...r, dir: rng.chance(1, 2) ? 1 : -1 });
	return out;
}

/** The current at a tile, where there is water now. -> -1 | 0 | 1 */
export function currentAt(s, layer, tx, ty) {
	const list = s.lvl.currents;
	if (layer !== 0 || !list || !list.length) return 0;
	for (const c of list) if (tx >= c.x0 && tx <= c.x1 && ty >= c.y0 && ty <= c.y1) return waterAt(s, 0, tx, ty) ? c.dir : 0;
	return 0;
}

/** One tick: the engine runs it after the water has moved (so p.swim is this tick's). */
export function stepCurrents(s) {
	const list = s.lvl.currents;
	if (!list || !list.length || !s.drops.x.length) return;
	const g = s.grids[0];
	eachSeat(s, () => {
		const p = s.p;
		if (!(s.phase === 'play' && s.layer === 0 && p.swim && p.mode !== 'hang' && p.mode !== 'climb' && p.mode !== 'mantle')) return;   // (holding on to something, you are not carried)
		const h = height(p), dir = currentAt(s, 0, fdiv(p.x + (M.W >> 1), TS), fdiv(p.y + (h >> 1), TS));
		if (dir && !boxSolid(g, p.x + dir * CU.PUSH, p.y, M.W, h)) p.x += dir * CU.PUSH;
	});
	for (const th of s.things) {
		const K = KINDS[th.k];
		if (th.gone || th.held || th.hang || th.layer !== 0 || (K.creature && !th.dead)) continue;   // (what lives in the water holds its own)
		const w = K.w * SUB, h = K.h * SUB, dir = currentAt(s, 0, fdiv(th.x + (w >> 1), TS), fdiv(th.y + (h >> 1), TS));
		if (dir && !boxSolid(g, th.x + dir * CU.PUSH, th.y, w, h)) th.x += dir * CU.PUSH;
	}
}
