// flatlands/js/wither.js — the Withering spreads. (Plans/FLATLANDS_PLAN.md section 6: "its tiles convert nearby
// grass, sand and stone slowly. Purify powder or digging a trench stops it. It never spreads closer than 30 tiles to
// the starting point, so a new player isn't overrun.")
//
// Every W.EVERY ticks a few cells round the Withering are looked at, picked from the creatures' stream (s.rng). One
// that is soil or stone, and has a withered tile right beside it (up, down, left or right), withers. So it creeps
// outward from its edge, and a gap of open air one tile wide (a trench) is as far as it gets that way.
//   how fast    W.LOOKS cells a look (30: the owner asked for five times the first pace, 2026-12-01); a third of that once the Blight Heart is beaten ("the Withering's spread
//               slows"); three times as many once the world has turned ("the Withering speeds up")
//   never       within W.KEEP tiles of where the world starts, sideways
// Purify powder, used from the hand, turns what is withered within W.CLEAN tiles of the cursor back.
// Only the seed's own world has a Withering: a hand-made one does nothing here.
import { fdiv } from '../../site/plat/fixed.js';
import { K, kindOf, shapeOf, cell } from './tiles.js';
import { roll } from './mods.js';

export const W = Object.freeze({ EVERY: 90, LOOKS: 30, REACH: 60, DEEP: 190, KEEP: 30, CLEAN: 2 });
// what withers into what, and back
const TO = { [K.grass]: K.witherturf, [K.dirt]: K.witherturf, [K.sand]: K.witherturf, [K.snow]: K.witherturf, [K.mud]: K.witherturf, [K.miregrass]: K.witherturf, [K.stone]: K.witherstone, [K.sandstone]: K.witherstone, [K.ice]: K.witherstone };
const withered = (c) => { const k = kindOf(c); return k === K.witherturf || k === K.witherstone; };
/** How many cells are looked at each time, now. */
export const looksNow = (s) => Math.max(1, fdiv(W.LOOKS * (s.turned ? 3 : 1), s.beaten && s.beaten.blight ? 3 : 1));

/** The spread's tick. setTile: engine.js's (the change is remembered, and liquid beside it stirs). -> cells withered */
export function stepWither(s, setTile) {
	const w = s.world;
	if (!w || !w.wither || !w.surface || s.t % W.EVERY) return 0;
	const x0 = Math.max(2, w.wither.x0 - W.REACH), x1 = Math.min(s.w - 3, w.wither.x1 + W.REACH);
	let n = 0;
	for (let i = looksNow(s); i > 0; i--) {
		const x = x0 + roll(s, x1 - x0 + 1), y = w.surface[x] - 2 + roll(s, W.DEEP);
		if (Math.abs(x - w.spawn.x) < W.KEEP || y < 2 || y >= s.h - 2) continue;
		const c = s.tiles.get(x, y), to = TO[kindOf(c)];
		if (!to) continue;
		if (withered(s.tiles.get(x - 1, y)) || withered(s.tiles.get(x + 1, y)) || withered(s.tiles.get(x, y - 1)) || withered(s.tiles.get(x, y + 1))) { setTile(s, x, y, cell(to, shapeOf(c))); n++; }
	}
	return n;
}
/** Purify powder at tile (tx, ty): what is withered within W.CLEAN tiles turns back (turf to grass, stone to stone). -> cells cleaned */
export function purify(s, tx, ty, setTile) {
	let n = 0;
	for (let y = ty - W.CLEAN; y <= ty + W.CLEAN; y++) for (let x = tx - W.CLEAN; x <= tx + W.CLEAN; x++) {
		const c = s.tiles.get(x, y), k = kindOf(c);
		if (!s.tiles.inb(x, y) || !withered(c)) continue;
		setTile(s, x, y, cell(k === K.witherturf ? (s.tiles.get(x, y - 1) === 0 ? K.grass : K.dirt) : K.stone, shapeOf(c))); n++;
	}
	return n;
}
/** How many withered cells there are in a span of columns (tests, the Wayfarer). */
export function witheredIn(s, x0, x1) { let n = 0; for (let y = 0; y < s.h; y++) for (let x = x0; x <= x1; x++) if (withered(s.tiles.get(x, y))) n++; return n; }
