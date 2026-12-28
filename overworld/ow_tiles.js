// ow_tiles.js — the rotating floor tiles (rotating_tiles.js) under the people of the room you are in.
import { npcs, player, trainers, world } from './ow_core.js';
import { META } from './engine.js';
import { sfx } from './sound.js';
import { savePos } from './ow_input.js';
import { S } from './ow_state.js';
import { slides, tilePuzzleFor } from './rotating_tiles.js';

const SLIDE_MS = 270, TURN_MS = 130;
const keyOf = n => `${n.ev.x},${n.ev.y}`;   // (somebody is known by where the map puts them)

function settle(n, [tx, ty, facing]) {
	n.tx = tx; n.ty = ty; n.px = tx * META; n.py = ty * META; n.facing = facing;
	n.turnFaces = null; n.wander = false;   // the floor alone turns them now
}

// a switch (`moverotatingtileobjects`): everybody slides, then turns. -> how long that takes and what ends it
export function rotateTiles(colour) {
	const puzzle = tilePuzzleFor(world.current?.name);
	if (!puzzle) return null;
	const going = slides(puzzle, colour, [...npcs.list, ...trainers.list], (x, y) => world.gridAt(x, y) & 0x3FF);   // (a cell is the metatile, its collision and its height)
	sfx('door');
	if (!going.length) return null;
	const at = S.tilesAt?.map === world.current.name ? { ...S.tilesAt.at } : {};
	for (const g of going) {
		at[keyOf(g.who)] = [...g.to, g.facing];
		[g.who.tx, g.who.ty] = g.to;
		g.who.turnFaces = null; g.who.wander = false; g.who.moving = false;
	}
	S.tilesAt = { map: world.current.name, at };
	savePos();
	const t0 = performance.now(), timer = setInterval(() => {
		const p = Math.min(1, (performance.now() - t0) / SLIDE_MS);
		for (const { who, from, to } of going) {
			who.px = (from[0] + (to[0] - from[0]) * p) * META;
			who.py = (from[1] + (to[1] - from[1]) * p) * META;
		}
		if (p < 1) return;
		clearInterval(timer);
		for (const g of going) g.who.facing = g.facing;
	}, 16);
	return { ms: SLIDE_MS + TURN_MS, then() {
		clearInterval(timer);
		for (const g of going) settle(g.who, [...g.to, g.facing]);
		if (trainers.checkSight(player.tx, player.ty, player.elev)) sfx('notice');   // turned to face you
	} };
}

// someone the map just loaded: where the tiles left them
export function placeOnTiles(n) {
	const p = S.tilesAt?.map === world.current?.name && S.tilesAt.at[keyOf(n)];
	if (p) settle(n, p);
}
// a map is entered. Only another room starts it over: the pads lead back into this one
export function arriveTiles() { if (S.tilesAt && S.tilesAt.map !== world.current?.name) S.tilesAt = null; }
// a saved game goes on: the room as it was left. A save from before the tiles moved may stand where there is no way out
export function resumeTiles(saved) {
	const puzzle = saved && saved.map === world.current?.name && tilePuzzleFor(saved.map);
	if (!puzzle) return;
	if ('tiles' in saved) S.tilesAt = saved.tiles; else player.setTile(...puzzle.door);
}
