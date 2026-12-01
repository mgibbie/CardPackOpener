// flatlands/js/aim.js — the smart cursor (Plans/FLATLANDS_PLAN.md section 7: "A smart cursor picks the right tile").
//
// With a mouse the cursor is wherever the mouse is. Without one (keys alone, a controller's left hand, a thumb on the
// touch pad) the page asks this for the cursor instead: the tile the thing in hand would work on, in the direction
// pushed (or faced). It only READS the state, and what it answers goes into the input word like any other cursor, so
// a replay never needs to know which kind of cursor was in use.
//
//   smartAim(s, { x: -1 | 0 | 1, y: -1 | 0 | 1 }) -> { ax, ay }   px from the body's centre to the middle of that tile
import { fdiv } from '../../site/plat/fixed.js';
import { T, KINDS, kindOf } from './tiles.js';
import { M } from './move.js';
import { ITEMS, R, MOBS, bodyCentre } from './engine.js';

const TS = T * 256;
export function smartAim(s, dir) {
	const p = s.p, c = bodyCentre(p), slot = s.inv[s.sel], it = slot ? ITEMS[slot.k] : null;
	const dx = dir.x || (dir.y ? 0 : p.face), dy = dir.y || 0;
	const col0 = fdiv(p.x, TS), col1 = fdiv(p.x + M.W - 1, TS), head = fdiv(p.y, TS), feet = fdiv(p.y + M.H - 1, TS), mid = fdiv(c.x, T);
	const far = fdiv(R.REACH, T);
	const inReach = (tx, ty) => { const ex = tx * T + 8 - c.x, ey = ty * T + 8 - c.y; return ex * ex + ey * ey <= R.REACH * R.REACH; };
	const out = (tx, ty) => ({ ax: tx * T + 8 - c.x, ay: ty * T + 8 - c.y });
	// someone just ahead, and nothing to fight: Use talks to them
	if (!dy && !(it && it.weapon && s.mobs.length)) for (const f of s.folk) { const fx = (f.x >> 8) + 6 - c.x, fy = (f.y >> 8) + 13 - c.y; if (!f.away && Math.sign(fx) === dx && Math.abs(fx) <= 2 * T + 8 && Math.abs(fy) <= T) return { ax: fx, ay: fy }; }
	// a fishing rod: the nearest water ahead and below, within a cast
	if (it && it.fish) { for (let d = 1; d <= 9; d++) for (let ty = feet; ty <= feet + 7; ty++) { const tx = (dx > 0 ? col1 : col0) + (dx || p.face) * d, v = s.liquid.get(tx, ty); if ((v >> 4) === 1 && (v & 15) >= 4) return out(tx, ty); } }
	// a weapon in hand: the nearest creature, if one is near (a bow is aimed at it, a blade swung its way)
	if (it && it.weapon) {
		let best = null, far = 12 * T;
		for (const m of s.mobs) { const d = MOBS[m.k], mx = (m.x >> 8) + (d.w >> 1) - c.x, my = (m.y >> 8) + (d.h >> 1) - c.y, dist = Math.abs(mx) + Math.abs(my); if (dist < far && (!dir.x || Math.sign(mx) === dir.x || Math.abs(mx) < 12)) { far = dist; best = { ax: Math.max(-500, Math.min(500, mx)), ay: Math.max(-500, Math.min(500, my)) }; } }
		return best || { ax: dx * 40 || p.face * 40, ay: dy * 40 };
	}
	// a chest or a door just ahead comes first, whatever is in hand: Use works it
	if (!dy) for (let d = 1; d <= 2; d++) for (const ty of [feet, head]) { const tx = (dx > 0 ? col1 : col0) + dx * d, key = KINDS[kindOf(s.tiles.get(tx, ty))].key; if ((key === 'chest' || key === 'door' || key === 'door_open') && inReach(tx, ty)) return out(tx, ty); }
	// the cells to look at, nearest first
	const cells = [];
	if (dx && !dy) { const edge = dx > 0 ? col1 : col0; if (it && it.place) cells.push([edge, feet + 1]);   // (the floor under the leading foot: a bridge is laid as you walk)
		for (let d = 1; d <= far; d++) for (const ty of it && it.place ? [feet + 1] : [feet, head, feet - 1]) cells.push([edge + dx * d, ty]); if (!(it && it.place)) { for (let d = 1; d <= far; d++) cells.push([edge + dx * d, feet + 1]); for (let d = 1; d <= 2; d++) cells.push([edge + dx * d, feet + 2]); } }   // (nothing in the way: the ground ahead, a stair down)
	else if (dy && !dx) { const edge = dy > 0 ? feet : head; for (let d = 1; d <= far; d++) for (const tx of mid === col0 ? [col0, col1] : [col1, col0]) cells.push([tx, edge + dy * d]); }
	else { const ex = dx > 0 ? col1 : col0, ey = dy > 0 ? feet : head; for (let d = 1; d <= far; d++) { cells.push([ex + dx * d, ey + dy * d]); cells.push([ex + dx * d, ey + dy * (d - 1)]); cells.push([ex + dx * (d - 1), ey + dy * d]); } }
	const anchored = (x, y) => s.walls.get(x, y) !== 0 || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([ox, oy]) => s.tiles.inb(x + ox, y + oy) && kindOf(s.tiles.get(x + ox, y + oy)) !== 0);
	for (const [tx, ty] of cells) {
		if (!s.tiles.inb(tx, ty) || !inReach(tx, ty)) continue;
		const v = s.tiles.get(tx, ty), k = KINDS[kindOf(v)];
		if (it && it.place) { if (v === 0 && !s.liquid.get(tx, ty) && anchored(tx, ty)) return out(tx, ty); }
		else if (it && it.tool === 'hammer') { if (k.solid && k.tier < 9) return out(tx, ty); }
		else if (k.id && k.tier < 9) return out(tx, ty);
	}
	// nothing to work on that way: the tile just ahead
	// (a block in hand and a whole floor ahead: the floor itself, so nothing is walled up by walking)
	return dy && !dx ? out(mid, (dy > 0 ? feet : head) + dy) : out((dx > 0 ? col1 : col0) + dx, dy ? (dy > 0 ? feet : head) + dy : it && it.place ? feet + 1 : feet);
}
