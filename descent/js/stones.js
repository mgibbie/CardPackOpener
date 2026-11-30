// Descent: the Vaults' rolling stones (plan section 5: "rolling stones, falling blocks, animated armour").
//
// A round stone sits on a long floor of a vault. When the adventurer comes into its row with nothing between them, it
// shudders for half a second and then rolls at them: twice a run's speed, so it is not outrun. Jump it, climb out of its
// row, or be somewhere else. It rolls off ledges and keeps rolling where it lands, crushes what it rolls over, costs 2
// hearts and knocks you flat, and breaks on the first wall it meets.
//
// A stone is a thing (things.js KINDS.stone), not a creature: nothing harms it. st 0: at rest; 1: shuddering (ax ticks
// left); 2: rolling the way it faces. Stones are placed by the engine when a Vaults level is loaded, from their own
// stream of the seed, so a level's rooms, creatures and treasure are the same with them and without (rules 8 on).
import { SUB, fdiv, sign } from '../../site/plat/fixed.js';
import { streams } from '../../site/plat/rng.js';
import { T, EMPTY, isSolid } from './tiles.js';
import { M, boxSolid, height } from './move.js';
import { P, KINDS, addThing, breakThing } from './things.js';
import { sitNear } from './team.js';

const TS = T * SUB;
export const ST = Object.freeze({
	REV: 8,                       // the rules the stones came with
	SEES: 7,                      // tiles along its row
	RUMBLE: 30,                   // ticks it shudders before it rolls
	ROLL: P.HURT + P.FRICTION,    // set each tick, so that after the floor's friction it still moves fast enough to hurt
	RUN: 5,                       // tiles of open floor it needs on one side to be placed
	MOST: 2,                      // stones on a level, at most
	AWAY: 8, APART: 10,           // tiles from the way in; tiles between two stones
});

const floorAt = (g, x, y) => g.get(x, y) === EMPTY && isSolid(g.get(x, y + 1));
/** How many tiles of open floor lie one way from a tile (dir -1 | 1). */
function runFrom(g, x, y, dir) { let n = 0; while (n < 12 && floorAt(g, x + dir * (n + 1), y)) n++; return n; }

/** Puts this level's stones down (the engine calls it for a Vaults level, rules 8 on). -> how many */
export function placeStones(s, lv, level) {
	const g = lv.front, rng = streams(s.seed)('stones:' + level);
	const taken = new Set((lv.things || []).filter((t) => !t.layer).map((t) => t.x + ',' + t.y));
	for (const d of lv.doors || []) taken.add(d.x + ',' + d.y);
	const wet = new Set((lv.liquids || []).map((q) => q.x + ',' + q.y));
	const far = (a, b, n) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) >= n;
	const spots = [];
	for (let y = 2; y < lv.h - 1; y++) for (let x = 2; x < lv.w - 2; x++) {
		if (!floorAt(g, x, y) || taken.has(x + ',' + y) || wet.has(x + ',' + y)) continue;
		if (!far({ x, y }, lv.entrance, ST.AWAY) || !far({ x, y }, lv.exit, 3)) continue;
		if (Math.max(runFrom(g, x, y, -1), runFrom(g, x, y, 1)) >= ST.RUN) spots.push({ x, y });
	}
	rng.shuffle(spots);
	const put = [], want = rng.range(1, ST.MOST);
	for (const c of spots) {
		if (put.length >= want) break;
		if (put.every((o) => far(c, o, ST.APART))) { put.push(c); addThing(s, 'stone', c.x * TS + (TS >> 1), (c.y + 1) * TS, 0); }
	}
	return put.length;
}

/** One tick of every stone: the engine runs it just before the things move. */
export function stepStones(s) {
	const w = KINDS.stone.w * SUB, h = KINDS.stone.h * SUB;
	for (const th of s.things) {
		if (th.k !== 'stone' || th.gone || th.held) continue;
		const g = s.grids[th.layer];
		if (th.st === 0) {
			sitNear(s, th.x, th.y, th.layer);   // (a team: it minds the nearest)
			const p = s.p;
			if (th.layer !== s.layer || s.phase !== 'play' || th.vx !== 0 || th.vy !== 0) continue;
			const ph = height(p);
			if (p.y + ph <= th.y - (TS >> 1) || p.y >= th.y + h) continue;                    // not in its row
			const dx = p.x + (M.W >> 1) - (th.x + (w >> 1));
			if (Math.abs(dx) > ST.SEES * TS || Math.abs(dx) < w) continue;
			const row = fdiv(th.y + (h >> 1), TS), x0 = fdiv(th.x + (w >> 1), TS), x1 = fdiv(p.x + (M.W >> 1), TS);
			let clear = true; for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) if (isSolid(g.get(x, row))) clear = false;
			if (!clear) continue;
			th.st = 1; th.ax = ST.RUMBLE; th.face = sign(dx) || 1;
			s.fx.push({ k: 'clang', x: th.x + (w >> 1), y: th.y, layer: th.layer, t: 12 });
		} else if (th.st === 1) {
			if (--th.ax <= 0) { th.st = 2; th.ax = 0; }
		} else {
			if (boxSolid(g, th.x + th.face * 2 * SUB, th.y, w, h - 2 * SUB)) { breakThing(s, th); continue; }   // a wall: it breaks
			th.vx = th.face * ST.ROLL;
		}
	}
}
