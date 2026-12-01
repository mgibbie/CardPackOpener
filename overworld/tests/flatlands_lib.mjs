// flatlands_lib.mjs — what Flatlands' node suites share: a world drawn in text, input words, a checker.
// (Not a suite: no checks of its own.)
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
export const E = await imp('flatlands/js/engine.js'), MV = await imp('flatlands/js/move.js'), TL = await imp('flatlands/js/tiles.js'), WD = await imp('flatlands/js/world.js'), IT = await imp('flatlands/js/items.js');
export const { Grid } = await imp('site/plat/grid.js'), { Run, hashJSON } = await imp('site/plat/tape.js'), { Rng } = await imp('site/plat/rng.js');
export const { M } = MV, { K, KINDS } = TL, SUB = 256, T = 16, TS = T * SUB, J = JSON.stringify;

const CH = { '#': K.stone, d: K.dirt, g: K.grass, s: K.sand, i: K.ice, B: K.brick, c: K.copperleaf, I: K.ironbark, X: K.bedrock, '=': K.platform, '|': K.rope, v: K.vine, Y: K.log, L: K.leaves, t: K.torch, C: K.cactus, h: K.shard,
	'/': TL.cell(K.stone, TL.SLOPE_R), '\\': TL.cell(K.stone, TL.SLOPE_L), _: TL.cell(K.stone, TL.HALF) };
/**
 * A world drawn in text, one character a tile:
 *   # stone   d dirt   g grass   s sand   i ice   B old brick   c copperleaf   I ironbark   X bedrock
 *   / a slope rising to the right   \ rising to the left   _ a half block
 *   = boards   | rope   v vine   Y a tree's trunk   L leaves   t torch   C cactus   h a life shard
 *   w water   m magma   y honeysap   + open, with a wall behind (something to build against)
 *   E the start (the tile the feet are in)   . or a space: open
 */
export function world(rows) {
	const w = rows[0].length, h = rows.length, tiles = new Uint16Array(w * h), walls = new Uint8Array(w * h), liquid = new Uint8Array(w * h);
	let spawn = { x: 1, y: 1 };
	rows.forEach((r, y) => { if (r.length !== w) throw new Error('row ' + y + ' is ' + r.length + ' wide, not ' + w); [...r].forEach((c, x) => {
		const i = y * w + x;
		if (CH[c]) tiles[i] = CH[c]; else if (c === 'w') liquid[i] = TL.liquid(TL.WATER); else if (c === 'm') liquid[i] = TL.liquid(TL.MAGMA); else if (c === 'y') liquid[i] = TL.liquid(TL.HONEYSAP); else if (c === '+') walls[i] = TL.WL.stone; else if (c === 'E') spawn = { x, y };
	}); });
	return { w, h, tiles, walls, liquid, spawn, gen: 0 };
}
/** A game on a world drawn in text. */
export const game = (rows) => E.newGame(1, { world: world(rows) });

/** An input word: buttons by name, and where the cursor is. `at`: { tx, ty } a tile to point at | { ax, ay } px from the body. */
export function word(s, names = '', at = null, slot = 0) {
	const held = Object.fromEntries(String(names).split(' ').filter(Boolean).map((n) => [n, true]));
	let ax = 0, ay = 0;
	if (at && at.tx !== undefined) { const c = E.bodyCentre(s.p); ax = at.tx * T + 8 - c.x; ay = at.ty * T + 8 - c.y; } else if (at) { ax = at.ax; ay = at.ay; }
	return E.IN.pack({ held, slot, ax, ay });
}
export const run = (s, names, n = 1, at = null) => { for (let i = 0; i < n; i++) E.step(s, word(s, names, at)); };
/** One press: released, pressed, released (`hold` stays down throughout). */
export const tap = (s, names, hold = '', at = null) => { run(s, hold, 1, at); run(s, (hold + ' ' + names).trim(), 1, at); run(s, hold, 1, at); };
/** Takes an item in hand: picks the hotbar slot holding it. */
export const pick = (s, key) => { let i = s.inv.findIndex((x) => x && x.k === key); if (i < 0) throw new Error('not in the pack: ' + key); if (i >= E.HOTBAR) { E.step(s, E.act(E.OPS.MOVE, i, E.HOTBAR - 1)); i = E.HOTBAR - 1; } E.step(s, word(s, '', null, i + 1)); return i; };   // (from deeper in the pack it is first moved to the hotbar's last slot)
export const feet = (s) => ({ x: Math.floor((s.p.x + M.W / 2) / TS), y: Math.floor((s.p.y + M.H - 1) / TS) });
export const feetPx = (s) => (s.p.y + M.H) / SUB;
export const kindAt = (s, x, y) => KINDS[s.tiles.get(x, y) & 255].key;

export function checker() {
	let pass = 0, fail = 0;
	const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
	A.done = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };
	return A;
}
