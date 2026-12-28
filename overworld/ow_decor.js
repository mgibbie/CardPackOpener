// ow_decor.js — DECORATIONS in the world: the Secret Base, the bedroom's rug, the shops that sell them and what they do underfoot.
// The rules (what fits where, how many you own) are hoenn_decor.js. A decoration made of tiles is stamped into the room's
// map, a doll or a cushion is drawn among the people; both are put back exactly each time the room loads or changes.
import * as Bag from './bag.js';
import { META, drawMetatileTo } from './engine.js';
import {
	CATS, DECOR_MAX, addDecor, decorCells, decorFits, decorId, decorLeft, decorOwned, decorPlaced, decorRow, decorRows, decorSheet, decorStamp, isSprite,
	roomDecor, saveRoomDecor,
} from './hoenn_decor.js';
import { cutscene, dialog, hud, npcs, player, sctx, trainers, world } from './ow_core.js';
// (safe cycles: only used inside functions)
import { baseRoomFor, myBase, saveMyBase } from './ow_features.js';
import { menuChrome, optionList } from './ow_menus.js';
import * as BUI from './ow_menuskin.js';
import { REDUCED_MOTION_OW } from './ow_fade.js';
import { S } from './ow_state.js';
import { volumeMult } from './settings.js';
import { sfx } from './sound.js';
import * as Dex from './pokedex.js';

// the eight every base has always had, free and without end
export const DECO_ITEMS = [
	{ id: 'plant', name: 'POTTED PLANT' }, { id: 'table', name: 'WOOD TABLE' },
	{ id: 'cushion', name: 'CUSHION' }, { id: 'mat', name: 'SPIN MAT' },
	{ id: 'lamp', name: 'GLOW LAMP' }, { id: 'rock', name: 'PRETTY ROCK' },
	{ id: 'doll', name: 'POKe DOLL' }, { id: 'banner', name: 'BANNER' },
];
const freeItem = id => DECO_ITEMS.find(i => i.id === id) || null;
const nameOf = id => decorRow(id)?.name || freeItem(id)?.name || id;

// ---------- the room you are in ----------
const BASE_CAP = 16, ROOM_CAP = 12;   // (Emerald's own: 16 in a base, 12 in the bedroom)
const BEDROOMS = {
	MAP_LITTLEROOT_TOWN_BRENDANS_HOUSE_2F: 'hoenn', MAP_HOENN2_LITTLEROOT_TOWN_BRENDANS_HOUSE_2F: 'hoenn2', MAP_SINNOH_TWINLEAF_TOWN_MAIN_HOUSE_2F: 'sinnoh',
};
const inBase = () => !!S.baseCtx && /^SecretBase_/.test(world.current?.name || '');
const roomKey = () => BEDROOMS[world.current?.map?.id] || null;
const mine = () => (inBase() ? !!S.baseCtx.mine : !!roomKey());
const cap = () => (inBase() ? BASE_CAP : ROOM_CAP);
const listHere = () => (inBase() ? S.baseCtx.deco || [] : roomKey() ? roomDecor(roomKey()) : []);
function saveHere(list) {
	if (inBase()) { S.baseCtx.deco = list; const b = myBase(); if (b) { b.deco = list; saveMyBase(b); } } else if (roomKey()) saveRoomDecor(roomKey(), list);
}
const inside = (x, y) => { const l = world.current?.layout; return !!l && x >= 0 && y >= 0 && x < l.width && y < l.height; };
const cellOf = (x, y) => (inside(x, y) ? world.current.layout.map[y][x] : null);
const roomNow = {
	behavior: (x, y) => (inside(x, y) ? world.behaviorAt(x, y) : null),
	tile: id => world.tileAttr(id),
	open: (x, y) => world.isPassable(x, y),
	warp: (x, y) => !!world.warpAt(x, y),
};

// ---------- stamping ----------
let shown = [];   // what stands in the current room: the list, less anything that does not fit
const before = new WeakMap();   // layout -> Map('x,y' -> the cell as the map has it)
const wallsBefore = new WeakMap();   // map -> its own side walls
/** Put the room's decorations into its map: on the way in, on a reload, and after every change */
export function stampDecor({ boot = false } = {}) {
	const cur = world.current; shown = []; popped.clear(); fx.length = 0;
	if (!cur?.layout) return;
	if (boot) resumeBase();
	const was = before.get(cur.layout);
	if (was) { for (const [k, v] of was) { const [x, y] = k.split(',').map(Number); world.setGridValue(x, y, v); } before.delete(cur.layout); }
	if (wallsBefore.has(cur.map)) { cur.map.sideWalls = wallsBefore.get(cur.map); wallsBefore.delete(cur.map); }
	const list = listHere(); if (!list.length) return;
	const cells = new Map(), walls = new Map(cur.map.sideWalls || []), keep = [], out = [];
	for (const d of list) {
		const r = decorRow(d.id);
		if (!r && !freeItem(d.id)) continue;   // (one this build does not know: left alone, not drawn)
		if (decorFits(d.id, d.x, d.y, roomNow, keep)) { out.push(d); continue; }
		keep.push(d);
		for (const c of decorStamp(r, d.x, d.y, roomNow, cellOf)) {
			const k = c.x + ',' + c.y;
			if (!cells.has(k)) cells.set(k, cellOf(c.x, c.y));
			world.setGridValue(c.x, c.y, c.value);
			if (c.walls) walls.set(k, c.walls);
		}
	}
	shown = keep;
	if (cells.size) { before.set(cur.layout, cells); wallsBefore.set(cur.map, cur.map.sideWalls || null); cur.map.sideWalls = walls.size ? walls : null; }
	// a base that moved to a room of another shape: what no longer fits is yours to place again, never lost
	if (out.length && mine()) {
		saveHere(list.filter(d => !out.includes(d)));
		const n = out.length;
		setTimeout(() => { hud.textContent = `${n} decoration${n > 1 ? 's do' : ' does'} not fit in this room. ${n > 1 ? 'They are' : 'It is'} back with your things.`; }, 1500);
	}
}
/** A game reloaded inside your own base: it is still your base */
function resumeBase() {
	const b = myBase();
	if (S.baseCtx || !b?.spot || world.current.map?.id !== baseRoomFor(b.spot, b.behavior)) return;
	S.baseCtx = { mine: true, owner: null, deco: b.deco || [], spot: b.spot };
}
function changed(list) { saveHere(list); stampDecor(); if (!player.moving) player.updateElevation(); }

// ---------- drawing ----------
// chunky 16px pixel decorations, drawn in code (the eight free ones)
function drawFree(ctx, id, px, py) {
	const P = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(px + x, py + y, w, h); };
	switch (id) {
		case 'plant': P(5, 9, 6, 6, '#8a5a2b'); P(4, 3, 8, 7, '#2e8b3a'); P(6, 1, 4, 4, '#46c455'); break;
		case 'table': P(2, 5, 12, 7, '#8a5a2b'); P(3, 4, 10, 3, '#c98d4a'); break;
		case 'cushion': P(3, 6, 10, 7, '#c23b4e'); P(5, 4, 6, 4, '#e26b7c'); break;
		case 'mat': P(2, 3, 12, 11, '#2c5f9e'); P(5, 6, 6, 5, '#5b8fd0'); break;
		case 'lamp': P(7, 8, 2, 7, '#666'); P(4, 2, 8, 7, '#ffd75e'); break;
		case 'rock': P(4, 7, 9, 7, '#8d99a6'); P(6, 5, 5, 4, '#b7c2cc'); break;
		case 'doll': P(4, 6, 8, 8, '#e87ca0'); P(5, 2, 6, 6, '#f7a8c4'); break;
		case 'banner': P(3, 2, 10, 10, '#7a4bd0'); P(5, 4, 6, 3, '#ffd75e'); P(3, 12, 10, 2, '#4a2a86'); break;
		default: P(4, 4, 8, 8, '#999');
	}
}
function drawPic(ctx, r, dx, dy) { const s = decorSheet(); if (s) ctx.drawImage(s, r.pic[0], r.pic[1], r.pic[2], r.pic[3], Math.round(dx), Math.round(dy), r.pic[2], r.pic[3]); }
const drawDoll = (ctx, r, x, y, camX, camY) => drawPic(ctx, r, x * META + META / 2 - r.pic[2] / 2 - camX, (y + 1) * META - r.pic[3] - camY);
/** The free ones lie on the floor under everybody */
export function drawBaseDeco(ctx, camX, camY) {
	for (const d of shown) if (freeItem(d.id) && !decorRow(d.id)) drawFree(ctx, d.id, d.x * META - camX, d.y * META - camY);
}
/** Dolls and cushions, for the y-sorted list of people */
export function decorSprites() {
	return shown.filter(d => isSprite(decorRow(d.id))).map(d => ({ py: d.y * META, ev: { elevation: 3 }, draw: (ctx, camX, camY) => drawDoll(ctx, decorRow(d.id), d.x, d.y, camX, camY) }));
}
export const decorSolid = (x, y) => shown.some(d => d.x === x && d.y === y && isSprite(decorRow(d.id)));

// ---------- the menus ----------
// mode: 'main' (what to put out) -> 'cat' (one kind, with pictures) -> 'place' (walk it about the room); 'shop' = a clerk's counter
export const decoMenu = { open: false, idx: 0, tx: 0, ty: 0, mode: 'main', direct: false, cat: null, ghost: null, items: [], confirm: null, flash: null, fromScript: false };
function openMenu(over) { Object.assign(decoMenu, { open: true, idx: 0, mode: 'main', direct: false, cat: null, ghost: null, items: [], confirm: null, flash: null, fromScript: false }, over); sfx('ui_select'); }
function closeMenu() { decoMenu.open = false; decoMenu.ghost = null; if (decoMenu.fromScript) { decoMenu.fromScript = false; cutscene.resume(); } }
// Four dolls no shop and nobody ever had (Emerald could not give them out): the two department stores keep them behind
// the counter, for whoever has caught the POKeMON itself.
const CAUGHT_DOLLS = ['seedot', 'regirock', 'regice', 'registeel'];
export function openDecorShop(items) {
	const all = (items || []).map(decorId).filter(Boolean);
	if (all.includes('pichu_doll')) all.push(...CAUGHT_DOLLS.filter(id => Dex.isCaught(id)).map(id => id + '_doll').filter(decorRow));
	openMenu({ mode: 'shop', items: all, fromScript: true }); return 'wait';
}
/** `special BedroomPC` */
export function openRoomDecor() { if (!roomKey()) return undefined; openMenu({ tx: player.tx, ty: player.ty, fromScript: true }); return 'wait'; }

const at = (x, y) => shown.find(d => d.x === x && d.y === y && isSprite(decorRow(d.id))) || shown.find(d => (decorRow(d.id) ? decorCells(decorRow(d.id), d.x, d.y).some(c => c.x === x && c.y === y) : d.x === x && d.y === y)) || null;
const SAYS = { silver_shield: 'A shield for a long run of wins in the BATTLE TOWER.', gold_shield: 'A shield for a great run of wins in the BATTLE TOWER.', tv: 'A TV. Nothing good is on.', round_tv: 'A round TV. Nothing good is on.', cute_tv: 'A cute TV. Nothing good is on.' };
/** Z inside a base or a bedroom. True when it was about the decorations. */
export function baseDecoInteract(fx, fy) {
	if (!inBase() && !roomKey()) return false;
	const d = at(fx, fy);
	if (d) {
		if (d.id === 'sand_ornament' && crumble(d)) return true;
		if (!mine()) { dialog.open(SAYS[d.id] || `A lovely ${nameOf(d.id)}.`); return true; }
		const on = on_(d);
		dialog.open(`${SAYS[d.id] ? SAYS[d.id] + '\n\n' : ''}Put the ${nameOf(d.id)} away${on.length ? `, and what\nstands on it` : ''}?\n\nZ = Yes   X = No`, k => { if (k !== 'x') changed(listHere().filter(o => !same(o, d) && !on.some(p => same(o, p)))); });
		return true;
	}
	if (!inBase() || !S.baseCtx.mine) return false;
	const b = roomNow.behavior(fx, fy);
	if (b === 0xB0 || b === 0xB1 || b === 0xB7) { openMenu({ tx: fx, ty: fy }); return true; }   // your base's PC, or its back wall
	if (!world.isPassable(fx, fy) || world.warpAt(fx, fy)) return false;
	openMenu({ tx: fx, ty: fy, direct: true });
	return true;
}
const same = (a, b) => a.id === b.id && a.x === b.x && a.y === b.y;
/** The dolls standing on a decoration */
function on_(d) {
	const r = decorRow(d.id); if (!r || isSprite(r)) return [];
	const cells = decorCells(r, d.x, d.y);
	return shown.filter(o => isSprite(decorRow(o.id)) && cells.some(c => c.x === o.x && c.y === o.y));
}

const ownedIn = cat => decorRows().filter(r => r.cat === cat && decorOwned(r.id) > 0);
const flash = (text, bad = true) => { decoMenu.flash = text; sfx(bad ? 'ui_denied' : 'ui_select'); };
const full = () => `There is no room for more. (${cap()} is the most.)`;
/** The rows of the list that is up: { label, right, id, go } */
function rowsNow() {
	const m = decoMenu;
	if (m.mode === 'shop') return m.items.map(id => ({ id, label: nameOf(id), right: '$' + decorRow(id).price.toLocaleString('en-US'), go: () => buy(id) }));
	if (m.mode === 'cat') return ownedIn(m.cat).map(r => ({ id: r.id, label: r.name, right: `${decorLeft(r.id)} left`, go: () => pick(r.id) })).concat([{ label: 'Back', go: back }]);
	const rows = inBase() ? DECO_ITEMS.map(i => ({ label: i.name, go: () => pick(i.id) })) : [];
	for (const [cat, label] of CATS) {
		if (!inBase() && cat !== 'doll' && cat !== 'cushion') continue;
		const own = ownedIn(cat); if (own.length) rows.push({ label: `${label}  (${own.reduce((n, r) => n + decorLeft(r.id), 0)} to put out)`, go: () => { Object.assign(m, { mode: 'cat', cat, from: m.idx, idx: 0, flash: null, confirm: null }); sfx('ui_select'); } });
	}
	if (listHere().length) rows.push({ label: 'Put everything away', go: tidy });
	rows.push({ label: 'Never mind', go: closeMenu });
	return rows;
}
function back() { const m = decoMenu; m.flash = m.confirm = null; if (m.mode === 'cat') { m.mode = 'main'; m.idx = m.from || 0; } else closeMenu(); }
function tidy() {
	const m = decoMenu, n = listHere().length;
	if (m.confirm !== 'tidy') { m.confirm = 'tidy'; flash(`All ${n}? Press it once more to put them away.`, false); return; }
	changed([]); m.confirm = null; m.idx = 0; flash('All put away. They are with your things.', false);
}
function buy(id) {
	const m = decoMenu, r = decorRow(id);
	if (decorOwned(id) >= DECOR_MAX) { flash(`You have ${DECOR_MAX} of them already!`); return; }
	if (Bag.getMoney() < r.price) { m.confirm = null; flash('Not enough money.'); return; }
	if (m.confirm !== id) { m.confirm = id; flash(`The ${r.name} for $${r.price.toLocaleString('en-US')}? Press it once more to buy.`, false); return; }
	m.confirm = null;
	if (!addDecor(id)) { flash('That could not be bought.'); return; }
	Bag.spend(r.price); m.flash = `The ${r.name} is yours! You have ${decorOwned(id)}.`; sfx('money');
}
/** An item is chosen: straight onto the floor you faced (a free one), or carried about the room first */
function pick(id) {
	const m = decoMenu;
	if (listHere().length >= cap()) { flash(full()); return; }
	if (decorRow(id) && decorLeft(id) < 1) { flash('They are all out already.'); return; }
	if (m.direct && !decorRow(id)) {
		const why = decorFits(id, m.tx, m.ty, roomNow, shown, ctxNow());
		if (why) { flash(why); return; }
		changed([...listHere(), { id, x: m.tx, y: m.ty }]); sfx('item_get'); closeMenu(); return;
	}
	const l = world.current.layout; let best = null;
	for (let y = 0; y < l.height; y++) for (let x = 0; x < l.width; x++) {
		const far = Math.abs(x - m.tx) + Math.abs(y - m.ty);
		if ((!best || far < best.far) && !decorFits(id, x, y, roomNow, shown, ctxNow())) best = { x, y, far };
	}
	m.ghost = { id, x: best ? best.x : m.tx, y: best ? best.y : m.ty, from: m.mode }; m.mode = 'place'; m.flash = m.confirm = null; sfx('ui_select');
}
const ctxNow = () => ({ room: !inBase(), player: { x: player.tx, y: player.ty }, person: (x, y) => npcs.npcBlocks(x, y, player.elev) || trainers.occupied(x, y, player.elev) });
const ghostWhy = () => { const g = decoMenu.ghost; return decorFits(g.id, g.x, g.y, roomNow, shown, ctxNow()); };
/** Where the camera looks while a decoration is carried about (null otherwise) */
export function decoGhostAt() { const g = decoMenu.open && decoMenu.mode === 'place' && decoMenu.ghost; return g ? { px: g.x * META, py: g.y * META } : null; }
const STEP = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
function placeKey(k) {
	const m = decoMenu, g = m.ghost;
	if (STEP[k]) { const [dx, dy] = STEP[k]; if (inside(g.x + dx, g.y + dy)) { g.x += dx; g.y += dy; } return; }
	if (k === 'x') { m.mode = g.from; m.ghost = null; sfx('ui_cancel'); return; }
	if (k !== 'z') return;
	if (ghostWhy()) { sfx('ui_denied'); return; }
	changed([...listHere(), { id: g.id, x: g.x, y: g.y }]); sfx('item_get');
	m.mode = g.from; m.ghost = null; m.flash = `The ${nameOf(g.id)} is in place.`;
}
export function decoKey(k) {
	const m = decoMenu; k = k === 'Enter' ? 'z' : k === 'Escape' ? 'x' : k;
	if (cutscene.blocking && STEP[k]) sfx('ui_move');   // (pressKey's own tick is silent under a script)
	if (m.mode === 'place') { placeKey(k); return; }
	const rows = rowsNow(), n = rows.length;
	if (STEP[k]) {
		m.flash = m.confirm = null;
		if (k === 'ArrowUp') m.idx = (m.idx + n - 1) % n;
		else if (k === 'ArrowDown') m.idx = (m.idx + 1) % n;
		else m.idx = Math.max(0, Math.min(n - 1, m.idx + (k === 'ArrowRight' ? 6 : -6)));   // (a page)
		return;
	}
	if (k === 'x') { sfx('ui_cancel'); back(); return; }
	if (k === 'z') { m.idx = Math.min(m.idx, n - 1); rows[m.idx]?.go(); }
}
/** A tap: a row by its number, or one of the place bar's buttons */
export function decoTap(a) {
	if (/^\d+$/.test(a)) { if (decoMenu.idx !== +a) decoMenu.confirm = null; decoMenu.idx = +a; decoKey('z'); return; }
	if (a === 'less' || a === 'more') { decoKey(a === 'less' ? 'ArrowLeft' : 'ArrowRight'); return; }
	decoKey({ up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', put: 'z', back: 'x' }[a]);
}

// ---------- drawing the menus ----------
const GOES = { na_wall: 'Goes on a base\'s back wall', sprite: 'Goes on a desk, brick, tire or big mat', solid_floor: 'Goes on a base\'s floor', pass_floor: 'Goes on a base\'s floor', behind_floor: 'Goes on a base\'s floor' };
const press = (b, u) => { S.menuUi.push(b); BUI.button(sctx, b, S.menuHover === b.id || !!b.kbSel, u); };
function picture(r, x, y, w, h) {
	const s = Math.min(w / r.pic[2], h / r.pic[3]), sheet = decorSheet(); if (!sheet) return;
	sctx.imageSmoothingEnabled = false;
	sctx.drawImage(sheet, r.pic[0], r.pic[1], r.pic[2], r.pic[3], x + (w - r.pic[2] * s) / 2, y + (h - r.pic[3] * s) / 2, r.pic[2] * s, r.pic[3] * s);
}
export function drawDecoMenu(W, H) {
	const u = H / 480, m = decoMenu;
	if (m.mode === 'place') { drawPlaceBar(W, H, u); return; }
	const rows = rowsNow(); m.idx = Math.min(m.idx, rows.length - 1);
	if (m.mode === 'main') {
		const sub = inBase() ? `${m.direct ? 'Place what here?' : 'Place what?'} (${listHere().length}/${cap()} placed)`
			: rows.length > 1 ? `Dolls and cushions for the rug (${listHere().length}/${cap()} placed)` : 'Dolls and cushions go on the rug. You have none yet: the shops sell them.';
		optionList(W, H, u, 'DECORATE', sub, rows.map(r => r.label), m.idx, 'deco:', m.flash); return;
	}
	const shop = m.mode === 'shop';
	menuChrome(W, H, u, shop ? 'DECORATIONS' : CATS.find(c => c[0] === m.cat)[1], shop ? `Your money: $${Bag.getMoney().toLocaleString('en-US')}` : `Choose one, then walk it to its place (${listHere().length}/${cap()} placed)`);
	const SEE = 7, start = Math.max(0, Math.min(m.idx - 3, rows.length - SEE)), listW = Math.round(W * 0.56);
	rows.slice(start, start + SEE).forEach((r, i) => {
		const idx = start + i, b = { id: 'deco:' + idx, x: 24 * u, y: (76 + i * 51) * u, w: listW, h: 46 * u, label: r.label, right: m.confirm && m.confirm === r.id ? 'BUY?' : r.right, kbSel: idx === m.idx, iconPad: r.id ? 54 * u : 0 };
		press(b, u);
		if (r.id) picture(decorRow(r.id), b.x + 8 * u, b.y + 4 * u, 38 * u, 34 * u);
	});
	const px = 24 * u + listW + 12 * u, pw = W - px - 22 * u;
	if (rows.length > SEE) {
		press({ id: 'deco:less', x: px, y: 392 * u, w: pw / 2 - 4 * u, h: 40 * u, label: 'UP', center: true }, u);
		press({ id: 'deco:more', x: px + pw / 2 + 4 * u, y: 392 * u, w: pw / 2 - 4 * u, h: 40 * u, label: 'DOWN', center: true }, u);
	}
	const r = decorRow(rows[m.idx]?.id);
	if (r) {
		BUI.panel(sctx, px, 76 * u, pw, 306 * u, u, { fill: BUI.C.btn, lip: 4, r: 12 });
		picture(r, px + 16 * u, 88 * u, pw - 32 * u, 130 * u);
		const line = (s, y, o = {}) => BUI.text(sctx, s, px + 14 * u, y * u, u, { size: 14, maxW: pw - 28 * u, ...o });
		line(r.name, 246, { size: 19 });
		line(isSprite(r) ? (r.h > 1 ? 'Large' : 'Small') : `${r.w} wide, ${r.h} deep`, 270);
		line(GOES[r.on], 294); if (isSprite(r)) line('or on your bedroom rug', 314);
		line(`You have ${decorOwned(r.id)}`, 344); line(`${decorPlaced(r.id)} put out`, 364);
	}
	if (m.flash) { sctx.fillStyle = BUI.C.accent; sctx.font = `${Math.round(15 * u)}px m6x11plus, monospace`; sctx.textAlign = 'left'; sctx.textBaseline = 'alphabetic'; sctx.fillText(m.flash, 24 * u, H - 18 * u); }
}
function drawPlaceBar(W, H, u) {
	const g = decoMenu.ghost, why = ghostWhy(), y = H - 104 * u;
	BUI.panel(sctx, 6 * u, y, W - 12 * u, 96 * u, u, { outline: 'light', lip: 6, r: 14 });
	const bw = 40 * u, bx = W - 22 * u - 90 * u - 100 * u - 4 * (bw + 6 * u) - 12 * u, by = y + 24 * u;
	sctx.textAlign = 'left'; sctx.textBaseline = 'alphabetic';
	BUI.text(sctx, nameOf(g.id), 24 * u, y + 40 * u, u, { size: 20, maxW: bx - 36 * u });
	BUI.text(sctx, why || 'It fits here.', 24 * u, y + 66 * u, u, { size: 14, color: why ? BUI.C.accent : BUI.C.text, shadow: false, maxW: bx - 36 * u });
	['left', 'up', 'down', 'right'].forEach((d, i) => press({ id: 'deco:' + d, x: bx + i * (bw + 6 * u), y: by, w: bw, h: 44 * u, label: { left: '<', up: '^', down: 'v', right: '>' }[d], center: true }, u));
	press({ id: 'deco:put', x: W - 22 * u - 90 * u - 100 * u - 4 * u, y: by, w: 100 * u, h: 44 * u, label: 'PUT HERE', center: true, disabled: !!why }, u);
	press({ id: 'deco:back', x: W - 22 * u - 90 * u, y: by, w: 90 * u, h: 44 * u, label: 'BACK', center: true }, u);
}
/** The decoration being carried, over everything, green where it fits and red where it does not */
export function drawDecoGhost(ctx, camX, camY) {
	drawFx(ctx, camX, camY);
	if (!decoGhostAt()) return;
	const g = decoMenu.ghost, r = decorRow(g.id), why = ghostWhy();
	const cells = r ? decorCells(r, g.x, g.y) : [{ x: g.x, y: g.y, tile: null }];
	ctx.save(); ctx.globalAlpha = 0.9;
	if (!r) drawFree(ctx, g.id, g.x * META - camX, g.y * META - camY);
	else if (isSprite(r)) drawDoll(ctx, r, g.x, g.y, camX, camY);
	else for (const c of cells) drawMetatileTo(ctx, ctx, world.current.ts, c.tile | (r.on !== 'na_wall' && roomNow.behavior(c.x, c.y) === 0xB7 ? 1 : 0), c.x * META - camX, c.y * META - camY);
	ctx.globalAlpha = 0.35; ctx.fillStyle = why ? '#ff4b40' : '#4bd37b';
	for (const c of cells) ctx.fillRect(c.x * META - camX, c.y * META - camY, META, META);
	ctx.restore();
}

// ---------- what they do ----------
const popped = new Set();   // the balloons and mud balls burst since you came in, and the sand crumbled
const fx = [];   // { kind, x, y, t0 }
const swap = (x, y, id) => world.setGridValue(x, y, (cellOf(x, y) & ~0x03FF) | id);
const later = (ms, f) => { const l = world.current.layout; setTimeout(() => { if (world.current?.layout === l) f(); }, ms); };
const NOTES = [[0x278, 261.63], [0x279, 293.66], [0x27A, 329.63], [0x27B, 349.23], [0x27C, 392], [0x27D, 440], [0x27E, 493.88], [0x2B3, 523.25]];   // C to C
let ac = null;
function note(hz) {
	const v = volumeMult(); if (v <= 0) return;
	try {
		ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
		const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
		o.type = 'triangle'; o.frequency.value = hz; g.gain.setValueAtTime(0.22 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
		o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 0.62);
	} catch { /* no audio */ }
}
let hopping = false;
/** A finished step inside a base (ow_fieldmoves.js afterStep) */
export function decorStep() {
	if (!inBase()) return;
	const x = player.tx, y = player.ty, b = world.behaviorAt(x, y), id = cellOf(x, y) & 0x03FF;
	if (hopping) { hopping = false; return; }
	if (b === 0x47) { player.beginMove(x, y + 1, META, false); return; }   // down the slide you go
	if (b === 0xBD) { const n = NOTES.find(q => q[0] === id); if (n) note(n[1]); }
	else if (b === 0xBA) fx.push({ kind: 'glitter', x, y, t0: performance.now() });
	else if (b === 0xBB) { if (!REDUCED_MOTION_OW) { hopping = true; player.beginMove(x, y, META * 2, true); } sfx('ledge'); }
	else if (b === 0xBC) {
		const turn = ['down', 'left', 'up', 'right'], from = turn.indexOf(player.facing);
		sfx('text_tick');
		if (!REDUCED_MOTION_OW) for (let i = 1; i <= 8; i++) later(i * 60, () => { if (!player.moving && player.tx === x && player.ty === y) player.facing = turn[(from + i) % 4]; });
	} else if (b === 0xB8 && !popped.has(x + ',' + y)) {
		popped.add(x + ',' + y);
		swap(x, y, id + 1); later(90, () => { swap(x, y, id + 2); sfx('hit_weak'); }); later(200, () => swap(x, y, id + 3));
	} else if (b === 0xBE) { swap(x, y, 0x276); if (decorCellIs(x, y - 1, 0x237)) swap(x, y - 1, 0x26E); sfx('bump'); }
}
const decorCellIs = (x, y, id) => inside(x, y) && (cellOf(x, y) & 0x03FE) === (id & 0x03FE);
/** A sand ornament falls to a heap at a touch, and is whole again when you come back. False once it is a heap. */
function crumble(d) {
	const k = d.x + ',' + d.y; if (popped.has(k)) return false;
	popped.add(k); swap(d.x, d.y - 1, 0x284); swap(d.x, d.y, 0x28C); sfx('hit_weak'); return true;
}
function drawFx(ctx, camX, camY) {
	const now = performance.now();
	for (let i = fx.length - 1; i >= 0; i--) {
		const f = fx[i], t = (now - f.t0) / 500;
		if (t >= 1 || REDUCED_MOTION_OW) { fx.splice(i, 1); continue; }
		ctx.fillStyle = `rgba(255,247,170,${1 - t})`;
		for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3 + t; ctx.fillRect(Math.round(f.x * META + 8 + Math.cos(a) * (4 + t * 8) - camX), Math.round(f.y * META + 8 + Math.sin(a) * (4 + t * 8) - camY), 2, 2); }
	}
}
