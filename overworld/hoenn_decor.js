// hoenn_decor.js — Hoenn's 120 DECORATIONS: what each one is, how many you own, where they stand and where they fit.
// Data: overworld/hoenn_decor.json + decor_gfx/hoenn.png (tools/gen_hoenn_decor.py, from pokeemerald). The screens, the
// Secret Base and the bedroom are ow_decor.js; this half is rules only, so node can test it.
//
// A placed decoration is { id, x, y } with x,y its BOTTOM-LEFT cell. In a Secret Base it lies in the base's own list
// (magepunk_base_v1.deco, which friends read: ids are 16 letters at most); in a bedroom, in this file's store.
import * as Story from './events.js';
import { safeLoad, safeSave } from './safestore.js';

export const DECOR_KEY = 'magepunk_decor_v1';   // { own: { id: count }, rooms: { hoenn: [...], hoenn2: [...], sinnoh: [...] } }
const BASE_KEY = 'magepunk_base_v1';
let ROWS = [], BY = new Map(), SHEET = null;
export async function loadHoennDecor(getJSON, getImage) {
	ROWS = (await getJSON('hoenn_decor.json').catch(() => null)) || [];
	BY = new Map(ROWS.map(r => [r.id, r]));
	if (getImage) SHEET = await getImage('decor_gfx/hoenn.png').catch(() => null);
}
export const decorRows = () => ROWS;
export const decorRow = id => BY.get(id) || null;
export const decorSheet = () => SHEET;
/** A script's DECOR_RED_TENT -> 'red_tent' (null when it is no decoration of ours) */
export const decorId = d => { const id = String(d).replace(/^DECOR_/, '').toLowerCase(); return BY.has(id) ? id : null; };
export const CATS = [['desk', 'DESKS'], ['chair', 'CHAIRS'], ['plant', 'PLANTS'], ['ornament', 'ORNAMENTS'], ['mat', 'MATS'], ['poster', 'POSTERS'], ['doll', 'DOLLS'], ['cushion', 'CUSHIONS']];
export const isSprite = r => !!r && r.on === 'sprite';

// ---------- yours ----------
const store = () => { const s = safeLoad(DECOR_KEY, null) || {}; return { own: s.own || {}, rooms: s.rooms || {} }; };
// two gifts whose givers remembered giving them, in the days when nothing came
const GIVEN = { lotad_doll: 'FLAG_RECEIVED_DOLL_LANETTE', wailmer_doll: 'FLAG_RECEIVED_WAILMER_DOLL' };
/** How many you own. The gifts that came before the counts were only a flag: that flag is one. */
export function decorOwned(id) { return Math.max(store().own[id] || 0, Story.getFlag('own_decor_' + id) || (GIVEN[id] && Story.getFlag(GIVEN[id])) ? 1 : 0); }
export const DECOR_MAX = 99;
export function addDecor(id) {
	if (!BY.has(id)) return false;
	const n = decorOwned(id), s = store();
	if (n >= DECOR_MAX) return false;
	s.own[id] = n + 1; safeSave(DECOR_KEY, s);
	return true;
}
export const roomDecor = key => (store().rooms[key] || []).filter(d => BY.has(d.id));
export function saveRoomDecor(key, list) { const s = store(); s.rooms[key] = list.map(d => ({ id: d.id, x: d.x, y: d.y })); safeSave(DECOR_KEY, s); }
/** How many stand somewhere: the Secret Base and every bedroom */
export function decorPlaced(id) {
	const all = [(safeLoad(BASE_KEY, null) || {}).deco || [], ...Object.values(store().rooms)];
	return all.reduce((n, l) => n + l.filter(d => d.id === id).length, 0);
}
export const decorLeft = id => Math.max(0, decorOwned(id) - decorPlaced(id));

// ---------- where they fit (pokeemerald decoration.c CanPlaceDecoration) ----------
const MB = { NORMAL: 0, TRAINER_SPOT: 0xB3, HOLDS_SMALL: 0xB5, NORTH_WALL: 0xB7, IMPASSABLE: 0xB9, HOLE: 0xC2, HOLDS_LARGE: 0xC3 };
const overHole = (r, b) => b === MB.HOLE && r.id === 'solid_board';   // (a SOLID BOARD is the way over a hole)
export const MB_HOLDS = b => b === MB.HOLDS_SMALL || b === MB.HOLDS_LARGE;
/** The cells it covers, with each cell's own tile. A doll covers the one it stands on, however tall it is. */
export function decorCells(r, x, y) {
	if (!r || isSprite(r)) return [{ x, y, j: 0, bottom: true, tile: null }];
	return r.tiles.map((tile, i) => ({ x: x + i % r.w, y: y - r.h + 1 + Math.floor(i / r.w), j: Math.floor(i / r.w), i, bottom: Math.floor(i / r.w) === r.h - 1, tile }));
}
const FREE = { on: 'free' };   // the eight that were always free: any open floor
/**
 * May it stand there? null = yes, else the reason in the player's words.
 * w: { behavior(x,y), tile(id) -> { behavior, layer }, open(x,y), warp(x,y) } — the room as it is now, everything placed so far in it.
 * placed: what stands there already. ctx (only when the player is choosing): { player: {x,y}, person(x,y), room: true in a bedroom }.
 */
export function decorFits(id, x, y, w, placed, ctx = {}) {
	const r = BY.get(id) || FREE, sprite = isSprite(r), cells = r === FREE ? [{ x, y, bottom: true, tile: null }] : decorCells(r, x, y);
	const me = ctx.player, solidOnMe = c => me && me.x === c.x && me.y === c.y && (c.tile == null || (w.tile(c.tile).layer !== 0 && r.on !== 'pass_floor') || w.tile(c.tile).behavior === MB.IMPASSABLE);
	for (const c of cells) {
		const b = w.behavior(c.x, c.y);
		if (b == null) return 'There is no room there.';
		if (w.warp(c.x, c.y)) return 'That would block the way out.';
		const there = placed.filter(p => decorCells(BY.get(p.id), p.x, p.y).some(d => d.x === c.x && d.y === c.y));
		if (there.some(p => !(sprite && BY.has(p.id) && !isSprite(BY.get(p.id)) && MB_HOLDS(b)))) return 'Something stands there already.';
		if (r === FREE) { if (!w.open(c.x, c.y)) return 'It needs open floor.'; }
		else if (b === MB.TRAINER_SPOT) return 'That spot in front of the PC has to stay clear.';
		else if (sprite) {
			if (!MB_HOLDS(b)) return ctx.room ? 'It goes on the rug.' : 'It needs a big desk, a brick, a tire or a big mat to stand on.';
			if (r.h > 1 && b !== MB.HOLDS_LARGE) return 'It is too big for that spot. Try the middle.';
		} else if (r.on === 'na_wall') { if (b !== MB.NORTH_WALL) return 'Posters go on the back wall.'; }
		else if (r.on === 'behind_floor' && !c.bottom) { if (b !== MB.NORTH_WALL && (b !== MB.NORMAL || !w.open(c.x, c.y))) return 'It needs open floor.'; }
		else if (!overHole(r, b) && (b !== MB.NORMAL || !w.open(c.x, c.y))) return 'It needs open floor.';
		if (solidOnMe(c)) return 'You are standing there.';
		if (ctx.person && ctx.person(c.x, c.y)) return 'Somebody is standing there.';
	}
	return null;
}

// ---------- drawing them into the room (ShowDecorationOnMap_) ----------
// A stand's and a slide's cells have heights of their own (0 = steps, 4 = up on it); everything else keeps the floor's.
const ELEV = { stand: [4, 4, 4, 4, 0, 3, 3, 0], slide: [4, 4, 4, 4, 0, 4, 3, 0] };
// a tile's walls along its edges (1 right, 2 left, 4 up, 8 down: engine.js World.edgeBlocked)
const WALLS = { 0x30: 1, 0x31: 2, 0x32: 4, 0x33: 8, 0x34: 5, 0x35: 6, 0x36: 9, 0x37: 10, 0xC0: 12, 0xC1: 3 };
/** What it puts in the map: [{ x, y, value, walls }] (old(x,y) = the cell's grid value before it) */
export function decorStamp(r, x, y, w, old) {
	if (!r || isSprite(r)) return [];
	return decorCells(r, x, y).map(c => {
		const was = old(c.x, c.y) || 0, onWall = r.on !== 'na_wall' && w.behavior(c.x, c.y) === MB.NORTH_WALL;
		const tile = c.tile | (onWall ? 1 : 0), t = w.tile(tile);   // (each tile has a twin drawn on wall instead of floor)
		const shut = t.behavior === MB.IMPASSABLE || (r.on !== 'pass_floor' && t.layer !== 0) || onWall;   // (behind a plant's top the wall is still a wall)
		const elev = ELEV[r.id] ? ELEV[r.id][c.i] << 12 : was & 0xF000;
		return { x: c.x, y: c.y, value: tile | (shut ? 0x0C00 : 0) | elev, walls: WALLS[t.behavior] || 0 };
	});
}
