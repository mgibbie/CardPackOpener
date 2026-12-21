// descent_decor_test.mjs — Descent's decoration pass (descent/js/draw.js; Plans/DESCENT_2_PLAN.md stage B, the owner: "rich
// drawn-by-code"). Node, with a canvas that records what is drawn.
//   * every area's walls carry its own decoration (its colors appear: grass and roots, algae and drips, slag and embers,
//     trim and chains, crystals and runes) on gen2 levels
//   * the pass is steady: the same tiles draw the very same strokes, every time (it hashes the tile's place; nothing random)
//   * it never reaches past its chunk: whatever grows into the open is drawn by the open tile, inside its own square
//   node overworld/tests/descent_decor_test.mjs
import { checker, J } from './descent_lib.mjs';
import * as G from '../../descent/js/gen2.js';

globalThis.document = globalThis.document || { createElement: () => ({ getContext: () => null }) };
const D = await import('../../descent/js/draw.js');
const A = checker();

/** A 2d context that records each fill's color and the box it covers. */
function recorder() {
	const ops = [], box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
	let path = [];
	const pt = (x, y) => { path.push([x, y]); };
	const ctx = {
		fillStyle: '', strokeStyle: '', lineWidth: 1, globalCompositeOperation: 'source-over', globalAlpha: 1,
		save() {}, restore() {}, arc(x, y) { path.push([x, y]); }, beginPath() { path = []; }, closePath() {}, moveTo: pt, lineTo: pt, stroke() { ops.push(['s', this.strokeStyle]); for (const [x, y] of path) grow(x, y); },
		fill() { ops.push(['f', this.fillStyle, this.globalCompositeOperation]); for (const [x, y] of path) grow(x, y); },
		fillRect(x, y, w, h) { ops.push(['r', this.fillStyle, Math.round(x * 10), Math.round(y * 10)]); grow(x, y); grow(x + w, y + h); },
	};
	function grow(x, y) { box.x0 = Math.min(box.x0, x); box.y0 = Math.min(box.y0, y); box.x1 = Math.max(box.x1, x); box.y1 = Math.max(box.y1, y); }
	return { ctx, ops, box };
}
const LOOK = { rock: ['#2c383d', '#334046', '#263136'], lit: '#70868c', top: '#5fae5a', topDark: '#356b3a' };
const T = 32;
const WANT = { roots: ['blade', 'root', 'cap'], cisterns: ['algae', 'drip', 'mortar'], forge: ['slag', 'ember'], vaults: ['trim', 'chain', 'mortar'], archive: ['crystal', 'rune'] };
for (const [area, levels, first] of [['roots', 4, 1], ['cisterns', 3, 5], ['forge', 3, 5], ['vaults', 3, 8], ['archive', 1, 11]]) {
	const seen = new Set(); let steady = true, inside = true;
	for (let s = 1; s <= 6; s++) {
		const lv = G.makeLevel2(s, first, area, { areaLevel: 1, areaLevels: levels }), pal = { ...LOOK, area };
		const a = recorder(), b = recorder();
		D.drawTiles(a.ctx, lv.front, 0, 0, lv.w, lv.h, T, pal); D.drawTiles(b.ctx, lv.front, 0, 0, lv.w, lv.h, T, pal);
		if (J(a.ops) !== J(b.ops)) steady = false;
		for (const o of a.ops) for (const [k, col] of Object.entries(D.DECOR[area])) if (o[1] === col) seen.add(k);
		// one chunk of 8 x 8 tiles: nothing drawn outside it
		const c = recorder(); D.drawTiles(c.ctx, lv.front, 8, 8, 16, 16, T, pal);
		if (c.box.x0 < -0.01 || c.box.y0 < -0.01 || c.box.x1 > 8 * T + 0.01 || c.box.y1 > 8 * T + 0.01) inside = false;
	}
	A(WANT[area].every((k) => seen.has(k)), `${area}: its walls carry its own decoration (${[...seen].sort().join(', ')})`);
	A(steady, `${area}: the same tiles draw the very same strokes twice`);
	A(inside, `${area}: a chunk's drawing stays inside the chunk (what grows into the open is drawn by the open tile)`);
}
// ---------- the backdrop: each area's own far cave and what stands in it (parallax), steady, and cheap enough for every frame
{
	const opsOf = (area, cam, time) => { const r = recorder(); D.drawBackdrop(r.ctx, { lvl: { area }, level: 3, cam }, 3, time, 1200, 675); return r.ops; };
	const sigs = {}; let steady = true, cheap = true, drifts = true;
	for (const area of ['roots', 'cisterns', 'forge', 'vaults', 'archive']) {
		const a = opsOf(area, { x: 200, y: 120 }, 5000), b = opsOf(area, { x: 200, y: 120 }, 5000);
		if (J(a) !== J(b)) steady = false;
		if (a.length > 600) cheap = false;
		if (J(opsOf(area, { x: 600, y: 120 }, 5000)) === J(a)) drifts = false;
		sigs[area] = J(a.map((o) => o[1]).filter((c) => typeof c === 'string').sort());
	}
	A(steady && drifts, 'the backdrop: the same place and time draw the same; moving the camera moves it (parallax)');
	A(new Set(Object.values(sigs)).size === 5, "each area's backdrop is its own (roots, an aqueduct, chimneys and gears, columns and banners, shelves)");
	A(cheap, 'and it is cheap: under 600 draw calls a frame in every area');
}
A.done();
