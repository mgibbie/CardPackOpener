// liven.mjs — a made sheet's stiff walk turned into a Mystery Dungeon one, in code: no AI call and no raw drawing needed, only the
// packed sheet (2026-12-31). The made walks change 55% of their pixels a frame and bob 0-1 px; the real ones 75% and 2 px.
//
// What the real sheets do (most are 4 frames, 8,10,8,10): STAND, STEP on one foot, STAND, STEP on the other. The two stands are
// the same picture. On a step the body drops, leans over the foot it lands on, and that foot reaches 2-3 px further; seen from
// the side the legs swing apart and the body rocks. A creature with no legs stretches, sways and squashes instead.
//
// So, for each of the 5 drawn directions:
//   1. the row's own 4 frames are put in that order: the frame with its feet most level (or legs closest) is the stand, the two
//      with the feet furthest apart are the steps;
//   2. each is moved by whole pixels: rows added or taken out of the LEGS (never the face), the body leant a pixel a band, the
//      feet spread. The feet stay on the ground line.
//   3. the 1 px black outline is closed again, strays removed, and the left rows mirrored.
// A back view that is wrong (tools/sprites/backs.mjs) is replaced first, in every animation.
//
//   node tools/sprites/liven.mjs --set gemini-b2-polished --nums -127,-146 --out lively [--gait -165=slither]
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { readPng, writePng, blank } from './png.mjs';
import { crop, bbox, mirror, outline, codeAnims } from './pack.mjs';
import { cleanCell } from './polish.mjs';
import { stampOf } from './repack.mjs';
import { BACKS } from './backs.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const at = (img, x, y) => (y * img.w + x) * 4;
const solid = (img, x, y) => x >= 0 && y >= 0 && x < img.w && y < img.h && img.d[at(img, x, y) + 3] > 0;
/** Creatures that do not walk on legs. */
export const GAITS = { '-165': 'slither' };

// a new picture where each pixel (x, y) is taken from where(x, y) = [sx, sy] of the old one
function remap(img, where) {
	const o = blank(img.w, img.h);
	for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const [sx, sy] = where(x, y); if (!solid(img, sx, sy)) continue; const s = at(img, sx, sy), t = at(o, x, y); for (let k = 0; k < 4; k++) o.d[t + k] = img.d[s + k]; }
	return o;
}
// where, between rows y0 and y1, a row can be doubled or dropped and be missed least: the pair of rows most alike
function seam(img, y0, y1, x0 = 0, x1 = img.w - 1) {
	let best = y0, bv = Infinity;
	for (let y = y0; y < y1; y++) { let v = 0; for (let x = x0; x <= x1; x++) { const a = at(img, x, y), b = at(img, x, y + 1); if (img.d[a + 3] !== img.d[b + 3]) v += 255; else v += Math.abs(img.d[a] - img.d[b]) + Math.abs(img.d[a + 1] - img.d[b + 1]) + Math.abs(img.d[a + 2] - img.d[b + 2]); } if (v < bv) { bv = v; best = y; } }
	return best;
}
/** The columns x0..x1 made `by` px longer (or shorter, if negative) at a seam between rows y0 and y1. `fix`: 'feet' keeps what is
 *  below the seam still and moves what is above; 'top' keeps the top still and moves the feet. */
export function stretch(img, by, y0, y1, fix = 'feet', x0 = 0, x1 = img.w - 1) {
	for (let n = Math.abs(by); n > 0; n--) {
		const s = seam(img, y0, y1, x0, x1), d = Math.sign(by);
		img = remap(img, (x, y) => (x < x0 || x > x1 ? [x, y]
			: fix === 'feet' ? [x, y > s ? y : d > 0 ? (y === s ? s : y + 1) : (y - 1 < s ? y - 1 : y)]
			: [x, y <= s ? y : d > 0 ? y - 1 : y + 1]));
	}
	return img;
}
/** The body leant: the top `px` pixels to the side, the feet still, a band of rows at a time. */
export const lean = (img, px, b) => remap(img, (x, y) => { const t = Math.max(0, Math.min(1, (b.y1 - y) / Math.max(1, b.h))); return [x - Math.round(px * Math.min(1, t * 1.35)), y]; });
/** The body rocked, seen from the side: its front `px` down and its back as much up (or the other way). */
export const rock = (img, px, b, legTop) => remap(img, (x, y) => { if (y >= legTop) return [x, y]; const u = (x - (b.x0 + b.x1) / 2) / (b.w / 2); return [x, y - Math.round(px * Math.max(-1, Math.min(1, u * 1.2)))]; });
/** The legs swung apart: nothing at the hip, `px` at the foot, either side of the gap between them. No gap, no swing (a foot in
 *  the middle would be smeared). */
export function spread(img, px, b, legTop) {
	let c = -1, len = 0;
	for (let x = b.x0 + 2, run = 0; x < b.x1 - 1; x++) { const clear = [0, 1, 2].every((k) => !solid(img, x, b.y1 - k)); run = clear ? run + 1 : 0; if (run > len) { len = run; c = x - (run - 1) / 2; } }
	if (len < 2) return img;
	return remap(img, (x, y) => { const k = y < legTop ? 0 : Math.round(px * (y - legTop + 1) / Math.max(1, b.y1 - legTop + 1)); if (!k) return [x, y]; return x < c ? (x + k <= c ? [x + k, y] : [Math.floor(c), y]) : (x - k >= c ? [x - k, y] : [Math.ceil(c), y]); });
}

// ------------------------------------------------------------------ which frame is which
// how far apart the feet are: from the front, how much lower the right-hand foot is than the left; from the side, the legs' width
function feet(img, side) {
	const b = bbox(img); if (!b) return 0;
	if (side) { let x0 = 1e9, x1 = -1; for (let y = b.y1 - 3; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (solid(img, x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); } return x1 - x0; }
	const c = (b.x0 + b.x1) / 2, low = [0, 0]; for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (solid(img, x, y)) low[x < c ? 0 : 1] = y;
	return low[1] - low[0];
}
/** The row's frames in walking order: [stand, step A, step B]; from the front, A lands on the picture's left foot and B on its right. */
export function pick(frames, side) {
	const f = frames.map((img, i) => ({ i, v: feet(img, side) }));
	if (side) { const s = [...f].sort((a, b) => a.v - b.v || a.i - b.i), wide = s.slice(-2).sort((a, b) => a.i - b.i); return [s[0].i, wide[0].i, wide[wide.length - 1].i]; }
	const s = [...f].sort((a, b) => a.v - b.v || a.i - b.i);
	return [[...f].sort((a, b) => Math.abs(a.v) - Math.abs(b.v) || a.i - b.i)[0].i, s[0].i, s[s.length - 1].i];
}

// ------------------------------------------------------------------ the walk of one row
/** 4 walking frames from a row's own frames. row: 0 Down .. 4 Up. gait: 'legs' or 'slither'. */
export function walkRow(frames, row, gait = 'legs') {
	const side = row === 1 || row === 2 || row === 3;
	if (gait === 'slither') {
		// (rise, sway, sink: the top leads and the base stays put; from the side the head reaches forward as it sinks)
		const src = side ? frames[0] : frames[pick(frames, false)[0]], b = bbox(src), y0 = Math.round(b.y0 + b.h * 0.45), y1 = b.y1 - 2;
		const tall = (n) => stretch(src, n, y0, y1);
		return side ? [src, lean(tall(1), -1, b), tall(2), lean(tall(-2), 2, b)] : [tall(-2), lean(tall(1), -2, b), tall(2), lean(tall(1), 2, b)];
	}
	const [s, a, c] = pick(frames, side), legs = (b) => Math.round(b.y1 - Math.max(4, b.h * 0.24));
	const stand = (() => { const b = bbox(frames[s]); return stretch(frames[s], 1, legs(b), b.y1 - 2); })();
	const step = (img, dir) => {
		const b = bbox(img), hip = legs(b), drop = Math.max(1, Math.min(2, 2 - (b.y0 - bbox(stand).y0)));   // (the head 2 px lower than standing, whatever height the frame was drawn at)
		if (side) {
			let o = stretch(img, -drop, hip, b.y1 - 2);
			o = spread(o, 2, b, hip);
			return rock(o, dir, b, hip);
		}
		// from the front or behind: the landing foot reaches down, the other is picked up, the body leans over the landing one
		const mid = Math.round((b.x0 + b.x1) / 2), L = [0, mid - 1], R = [mid, img.w - 1], [land, up] = dir < 0 ? [L, R] : [R, L], already = Math.abs(feet(img, false));
		let o = stretch(img, -drop, hip, b.y1 - 2);
		o = stretch(o, Math.max(0, 2 - already), hip, b.y1 - 2, 'top', ...land);
		o = stretch(o, -1, hip, b.y1 - 2, 'top', ...up);
		return lean(o, dir * 2, b);
	};
	return [stand, step(frames[a], -1), stand, step(frames[c], 1)];
}

// ------------------------------------------------------------------ whole sheets
const cell = (sheet, a, col, row) => crop(sheet, col * a.w, row * a.h, a.w, a.h);
const pad = (img, l, t, r, b) => crop(img, -l, -t, img.w + l + r, img.h + t + b);
function finish(img) { const o = outline(img, [0, 0, 0]); for (let p = 0; p < 4 && cleanCell(o, [0, 0, o.w, o.h]).strays; p++); return o; }
/** 5 rows of same-size frames -> an 8-row sheet, the left rows mirrored. */
function assemble(rows, w, h) {
	const n = rows[0].length, o = blank(w * n, h * 8);
	for (let r = 0; r < 8; r++) for (let c = 0; c < n; c++) { const f = r < 5 ? rows[r][c] : mirror(rows[8 - r][c]); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = at(f, x, y); if (f.d[s + 3]) for (let k = 0; k < 4; k++) o.d[at(o, c * w + x, r * h + y) + k] = f.d[s + k]; } }
	return o;
}
const P = 8;   // (room for the lean and the reach: every frame of the walk grows by this much on each side, the anchor with it)
/** One creature. sheets: { Idle, Walk, ... } images; meta: its entry. -> { sheets, meta } */
export function livenCreature(sheets, meta, { gait = 'legs', back = null } = {}) {
	const out = { ...sheets }, m = { ...meta, a: { ...meta.a } };
	const rowsOf = (k) => [0, 1, 2, 3, 4].map((r) => Array.from({ length: m.a[k].n }, (_, c) => cell(sheets[k], m.a[k], c, r)));
	if (back) for (const k of Object.keys(sheets)) if (k !== 'Walk') { const a = m.a[k], rows = rowsOf(k); rows[4] = back.frames(k, a); out[k] = assemble(rows, a.w, a.h); }
	const a = m.a.Walk, rows = rowsOf('Walk'); if (back) rows[4] = back.frames('Walk', a);
	const walked = rows.map((fr, r) => walkRow(fr.map((f) => pad(f, P, P, P, P)), r, gait).map(finish));
	// (then cut back to the smallest frame, in steps of 8 px and the same on both sides, that holds every one)
	let cx = P, cy = P; for (const f of walked.flat()) { const b = bbox(f); cx = Math.min(cx, b.x0, f.w - 1 - b.x1); cy = Math.min(cy, b.y0, f.h - 1 - b.y1); }
	cx = cx >= 4 ? (cx >= 8 ? 8 : 4) : 0; cy = cy >= 4 ? (cy >= 8 ? 8 : 4) : 0;
	const w = a.w + 2 * (P - cx), h = a.h + 2 * (P - cy);
	out.Walk = assemble(walked.map((fr) => fr.map((f) => crop(f, cx, cy, w, h))), w, h);
	m.a.Walk = { ...a, w, h, n: 4, d: [8, 10, 8, 10], ax: a.ax + P - cx, ay: a.ay + P - cy };
	m.v = stampOf(out);
	return { sheets: out, meta: m };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; }, set = opt('set'), out = opt('out', 'lively'), nums = (opt('nums') || '').split(',').filter(Boolean);
	if (!set || !nums.length) { console.log('usage: --set <id> --nums a,b [--out <id>] [--name "Shown name"] [--gait num=slither]'); process.exit(1); }
	const gaits = { ...GAITS, ...Object.fromEntries([(opt('gait') || '').split('=')].filter((g) => g[1])) };
	const src = path.join(ROOT, 'spritelab/sets', set), dst = path.join(ROOT, 'spritelab/sets', out), metaFile = path.join(dst, 'meta.json');
	if (src === dst) { console.log('never over the set it came from: give another --out'); process.exit(1); }
	const all = JSON.parse(fs.readFileSync(path.join(src, 'meta.json'), 'utf8')), meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
	for (const num of nums) {
		const sheets = {}; for (const k of Object.keys(all[num].a)) sheets[k] = readPng(path.join(src, num, k + '.png'));
		const r = livenCreature(sheets, all[num], { gait: gaits[num] || 'legs', back: BACKS[num] || null });
		fs.mkdirSync(path.join(dst, num), { recursive: true });
		for (const [k, img] of Object.entries(r.sheets)) writePng(path.join(dst, num, k + '.png'), img);
		meta[num] = { ...r.meta, from: set }; console.log(num, 'walk', `${r.meta.a.Walk.w}x${r.meta.a.Walk.h}`, BACKS[num] ? '+ back redrawn' : '');
	}
	fs.writeFileSync(metaFile, JSON.stringify(meta));
	const lf = path.join(ROOT, 'spritelab/sets.json'), list = JSON.parse(fs.readFileSync(lf, 'utf8'));
	if (!list.some((s) => s.id === out)) { list.push({ id: out, name: opt('name', 'Livelier walks and fixed backs'), base: `/spritelab/sets/${out}/`, meta: `/spritelab/sets/${out}/meta.json` }); fs.writeFileSync(lf, JSON.stringify(list, null, '\t') + '\n'); }
}
