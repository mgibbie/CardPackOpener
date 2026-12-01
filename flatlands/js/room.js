// flatlands/js/room.js — is this a room someone could live in? (Plans/FLATLANDS_PLAN.md section 5: "A valid room is
// enclosed, has a background wall, a door, a light, a table, a chair, and is at least 6 x 10 tiles. The housing menu
// shows why a room fails.")
//
//   roomAt(s, tx, ty) -> { ok, why: [reason keys], cells: [cell ...], id, size, door: { x, y } | null, stand: { x, y } | null }
//
// A room is the open space reached from (tx, ty) without passing rock, a door or boards (a platform is a floor).
// It reads the tiles and walls only, and changes nothing: the housing screen asks it freely, and the engine asks it
// when someone is looking for a home (npc.js).
//   id     the lowest cell of the room: the same room has the same id wherever in it you ask
//   stand  a floor tile inside to stand on (where its person appears)
// Reasons, in the order they are told (WHY has the words):
//   rock     the place asked about is inside rock
//   open     it is not closed in (the space runs on past ROOM.MAX cells, or out of the world)
//   small    fewer than ROOM.MIN cells of space
//   wall     a part of it has no wall behind
//   door     no door in its sides
//   light    no torch, lantern, candle or other light inside
//   table    no table (a workbench will do)
//   chair    no chair (a bench will do)
//   floor    nowhere inside to stand
import { K, KINDS, kindOf, isSolid, isPlatform } from './tiles.js';

export const ROOM = Object.freeze({ MIN: 60, MAX: 600 });   // cells of open space: 6 x 10 at the least; past MAX it is not a room but a cavern
export const WHY = Object.freeze({
	rock: 'That is solid rock.',
	open: 'It is not closed in: there is a way out that is not a door.',
	small: 'It is too small: it needs 60 tiles of space (6 by 10).',
	wall: 'A part of it has no wall behind.',
	door: 'It has no door.',
	light: 'It has no light.',
	table: 'It has no table.',
	chair: 'It has no chair.',
	floor: 'There is no solid floor inside to stand on.',
	taken: 'Someone lives here already.',
});
const ORDER = Object.keys(WHY);
const isDoor = (c) => { const k = kindOf(c); return k === K.door || k === K.door_open; };
/** Does a cell bound a room? (rock, a door open or shut, boards) */
const bounds = (c) => isSolid(c) || isDoor(c) || isPlatform(c);

export function roomAt(s, tx, ty) {
	const out = { ok: false, why: [], cells: [], id: -1, size: 0, door: null, stand: null };
	if (!s.tiles.inb(tx, ty) || bounds(s.tiles.get(tx, ty))) { out.why.push('rock'); return out; }
	const W = s.w, seen = new Set([ty * W + tx]), q = [ty * W + tx], why = new Set();
	let gaps = 0, light = false, table = false, chair = false;
	for (let i = 0; i < q.length; i++) {
		const c = q[i], x = c % W, y = (c - x) / W, k = KINDS[kindOf(s.tiles.get(x, y))];
		if (!s.walls.get(x, y)) gaps++;
		if (k.light) light = true;
		if (k.key === 'table' || k.key === 'workbench') table = true;
		if (k.key === 'chair' || k.key === 'bench') chair = true;
		for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
			const nx = x + dx, ny = y + dy, n = ny * W + nx;
			if (!s.tiles.inb(nx, ny)) { why.add('open'); continue; }
			const t = s.tiles.get(nx, ny);
			if (bounds(t)) { if (isDoor(t) && !out.door) out.door = { x: nx, y: ny }; continue; }
			if (seen.has(n)) continue;
			if (seen.size >= ROOM.MAX) { why.add('open'); continue; }
			seen.add(n); q.push(n);
		}
	}
	out.cells = q.sort((a, b) => a - b); out.size = q.length; out.id = out.cells[0];
	// a floor to stand on: two open cells, one above the other, over solid ground (the lowest such place, then the rightmost)
	for (let i = q.length - 1; i >= 0 && !out.stand; i--) { const c = out.cells[i], x = c % W, y = (c - x) / W; if (isSolid(s.tiles.get(x, y + 1)) && seen.has(c - W) && s.tiles.get(x, y) === 0) out.stand = { x, y }; }
	if (!why.has('open') && out.size < ROOM.MIN) why.add('small');
	if (gaps) why.add('wall');
	if (!out.door) why.add('door');
	if (!light) why.add('light');
	if (!table) why.add('table');
	if (!chair) why.add('chair');
	if (!out.stand) why.add('floor');
	out.why = why.has('open') ? ['open'] : ORDER.filter((k) => why.has(k));   // (a space that is not closed in is told that, and no more: the rest would be about the land outside)
	out.ok = out.why.length === 0;
	return out;
}
