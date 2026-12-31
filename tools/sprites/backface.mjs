// backface.mjs — does a back-facing row (UpRight, Up, UpLeft) show a FACE? (2026-12-31: Feliger, -127, walked away from the
// camera with two eyes and a mouth on its back. facing.mjs only asks whether the side rows face left or right, so nothing saw it.)
//
// A small neural net, run here in plain JS (no packages, no AI call, no cost), looks at one frame and says how much it looks like
// a face: above 0 = more like a front, below 0 = more like a back. It learned that from the fronts (Down, DownRight) and backs
// (Up, UpRight) of the real SpriteCollab sheets and the made ones; tools/sprites/backface_train.py makes tools/sprites/backface.json.
// Feliger was in the quarter of the creatures it never saw in training, and so were the sheets the numbers below come from.
//
// A row is flagged when at least 2 of its frames score over LIMIT. On creatures it never saw, that flags about 2 in 100 real back
// rows (false alarms), and about half of real FRONT rows. So: a flag means LOOK at the row; no flag does not prove a back is right.
//
//   node tools/sprites/backface.mjs --set gemini-b2-polished [--nums -127] [--all]     (--all prints every row's scores)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { readPng } from './png.mjs';
import { crop, bbox, DIRS } from './pack.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
export const LIMIT = 2.5, NEED = 2, BACK_ROWS = [3, 4];   // (UpLeft is UpRight mirrored)

let NET = null;
function net() {
	if (NET) return NET;
	const j = JSON.parse(fs.readFileSync(path.join(HERE, 'backface.json'), 'utf8'));
	for (const l of j.layers) { const b = Buffer.from(l.w[1], 'base64'), q = new Int8Array(b.buffer, b.byteOffset, b.length); l.W = Float32Array.from(q, (v) => v * l.w[0]); }
	return (NET = j);
}
const roundEven = (v) => { const f = Math.floor(v), d = v - f; return d > 0.5 || (d === 0.5 && f % 2) ? f + 1 : f; };
/** A frame cut to its creature and fitted into size x size (feet on the bottom line): channels red, green, blue, solid. */
function input(frame, size, flip) {
	const solid = blankLow(frame), b = bbox(solid); if (!b) return null;
	const c = crop(solid, b.x0, b.y0, b.w, b.h), s = size / Math.max(c.w, c.h), h = Math.max(1, roundEven(c.h * s)), w = Math.max(1, roundEven(c.w * s));
	const o = new Float32Array(4 * size * size), oy = size - h, ox = Math.floor((size - w) / 2);
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		const i = (Math.min(c.h - 1, Math.floor((y + 0.5) * c.h / h)) * c.w + Math.min(c.w - 1, Math.floor((x + 0.5) * c.w / w))) * 4; if (!c.d[i + 3]) continue;
		const X = flip ? size - 1 - ox - x : ox + x, p = (oy + y) * size + X;
		for (let k = 0; k < 3; k++) o[k * size * size + p] = c.d[i + k] / 255;
		o[3 * size * size + p] = 1;
	}
	return o;
}
const blankLow = (f) => { const d = new Uint8ClampedArray(f.d); for (let i = 3; i < d.length; i += 4) if (d[i] < 128) d[i] = 0; return { w: f.w, h: f.h, d }; };
function run(x, size) {
	let n = size;
	for (const l of net().layers) {
		if (l.conv) {
			const [out, inp] = l.conv, o = new Float32Array(out * n * n);
			for (let c = 0; c < out; c++) for (let y = 0; y < n; y++) for (let X = 0; X < n; X++) {
				let v = l.b[c];
				for (let k = 0; k < inp; k++) for (let dy = -1; dy <= 1; dy++) { const Y = y + dy; if (Y < 0 || Y >= n) continue; for (let dx = -1; dx <= 1; dx++) { const Q = X + dx; if (Q < 0 || Q >= n) continue; v += l.W[((c * inp + k) * 3 + dy + 1) * 3 + dx + 1] * x[(k * n + Y) * n + Q]; } }
				o[(c * n + y) * n + X] = v > 0 ? v : 0;
			}
			x = o;
			if (l.pool) { const m = n >> 1, p = new Float32Array(out * m * m); for (let c = 0; c < out; c++) for (let y = 0; y < m; y++) for (let X = 0; X < m; X++) { const a = (c * n + y * 2) * n + X * 2; p[(c * m + y) * m + X] = Math.max(x[a], x[a + 1], x[a + n], x[a + n + 1]); } x = p; n = m; }
		} else {
			const [out, inp] = l.dense, o = new Float32Array(out);
			for (let c = 0; c < out; c++) { let v = l.b[c]; for (let k = 0; k < inp; k++) v += l.W[c * inp + k] * x[k]; o[c] = out > 1 && v < 0 ? 0 : v; }
			x = o;
		}
	}
	return x[0];
}
/** How much one frame looks like a face (over 0: a front; under 0: a back). null for an empty frame. */
export function faceScore(frame) {
	const size = net().size, a = input(frame, size, false); if (!a) return null;
	return (run(a, size) + run(input(frame, size, true), size)) / 2;
}
/** The back rows of one animation: [{ row, dir, scores, flagged }]. meta a = { w, h, n }. */
export function checkBacks(sheet, a, rows = BACK_ROWS) {
	return rows.map((row) => {
		const scores = []; for (let c = 0; c < a.n; c++) { const s = faceScore(crop(sheet, c * a.w, row * a.h, a.w, a.h)); if (s !== null) scores.push(+s.toFixed(2)); }
		return { row, dir: DIRS[row], scores, flagged: scores.filter((s) => s > LIMIT).length >= NEED };
	});
}
/** A creature's Idle and Walk: the rows that show a face where a back should be. */
export function checkCreature(dir, meta) {
	const out = [];
	for (const anim of ['Idle', 'Walk']) { const f = path.join(dir, anim + '.png'); if (meta.a[anim] && fs.existsSync(f)) for (const r of checkBacks(readPng(f), meta.a[anim])) out.push({ anim, ...r }); }
	return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const args = process.argv.slice(2), opt = (n) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : null; }, set = opt('set');
	if (!set) { console.log('usage: --set <id> [--nums a,b] [--all]'); process.exit(1); }
	const base = path.join(ROOT, 'spritelab/sets', set), meta = JSON.parse(fs.readFileSync(path.join(base, 'meta.json'), 'utf8')), only = opt('nums') ? new Set(opt('nums').split(',')) : null;
	let n = 0, bad = 0;
	for (const [num, m] of Object.entries(meta)) {
		if (only && !only.has(num)) continue; n++;
		const rows = checkCreature(path.join(base, num), m); if (rows.some((r) => r.flagged)) bad++;
		for (const r of rows) if (r.flagged || args.includes('--all')) console.log(`${num} ${r.anim} ${r.dir}: ${r.flagged ? 'A FACE in a back row, look at it' : 'ok'}  (${r.scores.join(', ')})`);
	}
	console.log(`${set}: ${n} creatures checked, ${bad} flagged`);
	process.exitCode = bad ? 1 : 0;
}
