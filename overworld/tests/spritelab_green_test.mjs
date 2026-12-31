// spritelab_green_test.mjs — a green creature is not erased with the green background it was drawn on (tools/sprites/pack.mjs
// keyColour, keyCut, keyOut; 2026-12-31: Nupin, Chicoatl, Cararalm and others had lost their green parts in the packing, though
// the drawings had them). Node, no browser.
//   * a green body near the background's green is kept whole; one of any other colour is cut out as before
//   * a grid drawn between the cells is taken off, and does not become the background colour; a row of plump creatures is no grid
//   * a creature of thin sticks keeps them when asked to (cover)
//   * the rebuilt sheets have no holes where their green was
//   node overworld/tests/spritelab_green_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const PK = await imp('tools/sprites/pack.mjs'), { readPng, blank } = await imp('tools/sprites/png.mjs');
let pass = 0, fail = 0;
const A = (c, m, x) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (x !== undefined ? '  ' + JSON.stringify(x).slice(0, 300) : '')); } };
const KEY = [7, 252, 2], put = (img, x, y, c) => { const i = (y * img.w + x) * 4; img.d[i] = c[0]; img.d[i + 1] = c[1]; img.d[i + 2] = c[2]; img.d[i + 3] = 255; };
/** 4 x 5 blocks, half-width w and height h, outlined in black, on the key colour; the background a little uneven, as JPEG is. */
function drawing(body, { grid = false, half = 24 } = {}) {
	const W = 400, H = 500, img = blank(W, H);
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		put(img, x, y, KEY.map((v) => v + ((x * 7 + y * 13) % 5) - 2));
		const cx = x % 100 - 50, cy = y % 100 - 50, d = Math.max(Math.abs(cx), Math.abs(cy));
		if (d <= half) put(img, x, y, d > half - 3 ? [0, 0, 0] : body);
		if (grid && (x % 100 < 2 || y % 100 < 2 || x === W - 1 || y === H - 1)) put(img, x, y, [30, 110, 30]);
	}
	return img;
}
const kept = (mask, W, half) => { let n = 0, all = 0; for (let y = 0; y < 500; y++) for (let x = 0; x < 400; x++) { if (Math.max(Math.abs(x % 100 - 50), Math.abs(y % 100 - 50)) > half - 5) continue; all++; if (mask[y * W + x]) n++; } return n / all; };
for (const [name, c] of [['a leaf green (87 from the background)', [70, 195, 20]], ['a lime (96)', [102, 240, 20]], ['a mid green (76)', [40, 185, 20]], ['red', [220, 50, 50]], ['white', [245, 245, 240]]]) {
	const img = drawing(c), m = PK.keyOut(img); let back = 0; for (let y = 0; y < 20; y++) for (let x = 0; x < 400; x++) back += m[y * 400 + x];
	A(kept(m, 400, 24) > 0.99 && back === 0, `${name}: the whole body is kept, and none of the background`, [kept(m, 400, 24), back]);
}
{
	const img = drawing([70, 195, 20], { grid: true }), key = PK.keyColour(img), m = PK.keyOut(img); let line = 0; for (let y = 0; y < 500; y++) line += m[y * 400 + 100];
	A(Math.hypot(...key.map((v, i) => v - KEY[i])) < 8 && line === 0 && kept(m, 400, 24) > 0.99, 'a grid drawn round the cells is taken off, the bodies whole', [key, line, kept(m, 400, 24)]);
	const plump = PK.keyOut(drawing([200, 160, 90], { half: 49 }));
	A(kept(plump, 400, 49) > 0.99, 'plump creatures side by side are not taken for a grid');
}
{
	const stick = blank(80, 80); for (let y = 0; y < 80; y++) for (let x = 35; x < 38; x++) put(stick, x, y, [120, 60, 30]);
	const n = (f) => { let k = 0; for (let i = 3; i < f.d.length; i += 4) if (f.d[i]) k++; return k; }, pal = [[0, 0, 0], [120, 60, 30]];
	A(n(PK.downsampleVote(stick, 8, pal)) === 0 && n(PK.downsampleVote(stick, 8, pal, 0.3)) === 10, 'a stick 3 px wide in blocks of 8 is lost at half cover, kept at 0.3');
}
// ---------- the sheets
/** Clear pixels shut inside the body, as a share of it. */
function holes(sheet, a, col, row) {
	const f = PK.crop(sheet, col * a.w, row * a.h, a.w, a.h), seen = new Uint8Array(a.w * a.h), stack = []; let solid = 0, out = 0;
	for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { if (f.d[(y * a.w + x) * 4 + 3]) solid++; else if (!x || !y || x === a.w - 1 || y === a.h - 1) stack.push(y * a.w + x); }
	while (stack.length) { const p = stack.pop(); if (seen[p] || f.d[p * 4 + 3]) continue; seen[p] = 1; out++; const x = p % a.w; if (x) stack.push(p - 1); if (x < a.w - 1) stack.push(p + 1); if (p >= a.w) stack.push(p - a.w); if (p < a.w * (a.h - 1)) stack.push(p + a.w); }
	return (a.w * a.h - solid - out) / solid;
}
for (const [set, num, name] of [['gemini-b2', '-168', 'Nupin'], ['gemini-b2', '-185', 'Chicoatl'], ['gemini-canon', '931', 'Squawkabilly']]) {
	const base = path.join(ROOT, 'spritelab/sets', set + '-polished'), a = JSON.parse(fs.readFileSync(path.join(base, 'meta.json'), 'utf8'))[num].a.Walk, s = readPng(path.join(base, num, 'Walk.png'));
	let worst = 0; for (let r = 0; r < 5; r++) for (let c = 0; c < a.n; c++) worst = Math.max(worst, holes(s, a, c, r));
	A(worst < 0.06, `${name}: no holes in its body, in any frame of its walk`, worst);
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
