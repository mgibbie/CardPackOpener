// polish.mjs — code-only polishing of made sheets toward the PMD house style (the owner, 2026-12-21: "polishing &
// improvement of these initially generated sprites"; "PMD style skill + checker + polish tools", no AI spend). The rules
// are the ones measured on the 1,083 real SpriteCollab sheets (pmdstyle.mjs, tools/sprites/pmdstyle.json; the skill
// .claude/skills/pmd-sprites/SKILL.md). Only changes that cannot spoil a sprite are made; the rest is reported.
//
//   1. OUTLINE: the silhouette's dark edge pixels become pure black (0,0,0), as PMD's are (93% of real edge pixels; the
//      made sheets' outlines are tinted).
//   2. STRAY PIXELS: an opaque pixel with at most 1 opaque neighbour (of 8) is removed (real sheets have none).
//   3. SHADOWS: in each colour family, the shades darker than its middle gain saturation (real ramps: shadows median
//      +0.21 more saturated than lights; the made ones +0.00), the darkest the most. Value and hue are kept.
//
//   node tools/sprites/polish.mjs --set gemini-b1 [--out gemini-b1-polished] [--nums -1,-2] [--register]
// writes spritelab/sets/<out>/<num>/<Anim>.png and meta.json (the same meta: frame sizes do not change), and with
// --register lists the set in spritelab/sets.json beside the original, so the Sprite Lab shows both.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { readPng, writePng } from './png.mjs';
import { hsv } from './pmdstyle.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const RULES = Object.freeze({ OUTLINE_DARK: 70, SHADOW_SAT: 0.22, FAMILY_MIN: 2 });
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const key = (d, i) => (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
function rgb(h, s, v) {
	const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
	const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
	return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

/** The frame cells of a sheet: [x0, y0, w, h] for each (col, row). */
const cellsOf = (img, w, h) => { const out = []; for (let r = 0; r * h < img.h; r++) for (let c = 0; c * w < img.w; c++) out.push([c * w, r * h, w, h]); return out; };
const solidAt = (img, cell, x, y) => x >= 0 && y >= 0 && x < cell[2] && y < cell[3] && img.d[((cell[1] + y) * img.w + cell[0] + x) * 4 + 3] >= 128;

/** 1 and 2 on one frame cell, in place. -> { outline, strays } changed */
export function cleanCell(img, cell) {
	let outline = 0, strays = 0;
	const [x0, y0, w, h] = cell, kill = [];
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		if (!solidAt(img, cell, x, y)) continue;
		let nb = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && solidAt(img, cell, x + dx, y + dy)) nb++;
		if (nb <= 1) { kill.push([x, y]); continue; }
		const open = !solidAt(img, cell, x - 1, y) || !solidAt(img, cell, x + 1, y) || !solidAt(img, cell, x, y - 1) || !solidAt(img, cell, x, y + 1);
		const i = ((y0 + y) * img.w + x0 + x) * 4;
		if (open && lum(img.d[i], img.d[i + 1], img.d[i + 2]) < RULES.OUTLINE_DARK && (img.d[i] || img.d[i + 1] || img.d[i + 2])) { img.d[i] = img.d[i + 1] = img.d[i + 2] = 0; img.d[i + 3] = 255; outline++; }
	}
	for (const [x, y] of kill) { const i = ((y0 + y) * img.w + x0 + x) * 4; img.d[i] = img.d[i + 1] = img.d[i + 2] = img.d[i + 3] = 0; strays++; }
	return { outline, strays };
}

/** 3: the creature's palette (over all its sheets), each colour family's shadows made more saturated. -> Map old -> [r,g,b] */
export function shadowMap(imgs) {
	const cols = new Set();
	for (const img of imgs) for (let i = 0; i < img.d.length; i += 4) if (img.d[i + 3] >= 128) cols.add(key(img.d, i));
	const fam = new Map();
	for (const k of cols) {
		const r = k >> 16, g = (k >> 8) & 255, b = k & 255, [h, s, v] = hsv(r, g, b);
		if (s < 0.15 || v < 0.12) continue;   // greys, the black: left alone
		const bin = Math.floor(((h + 15) % 360) / 30);
		if (!fam.has(bin)) fam.set(bin, []);
		fam.get(bin).push({ k, h, s, v, l: lum(r, g, b) });
	}
	const map = new Map();
	for (const list of fam.values()) {
		if (list.length < RULES.FAMILY_MIN) continue;
		list.sort((a, b) => a.l - b.l);
		const has = list[0].s - list[list.length - 1].s;   // how much more saturated its darkest already is
		if (has >= 0.12) continue;   // (already shaded the PMD way)
		const darkHalf = Math.max(1, Math.floor(list.length / 2));
		for (let j = 0; j < darkHalf; j++) {
			const c = list[j], add = RULES.SHADOW_SAT * (1 - j / darkHalf);
			map.set(c.k, rgb(c.h, Math.min(1, c.s + add), c.v));
		}
	}
	return map;
}
export function applyMap(img, map) { let n = 0; for (let i = 0; i < img.d.length; i += 4) { if (img.d[i + 3] < 128) continue; const m = map.get(key(img.d, i)); if (m) { img.d[i] = m[0]; img.d[i + 1] = m[1]; img.d[i + 2] = m[2]; n++; } } return n; }

/** One creature's sheets polished. meta: its { a: { Idle: {w, h}, ... } }. -> { imgs: {Anim: img}, report } */
export function polishCreature(dir, meta) {
	const imgs = {}, report = { outline: 0, strays: 0, shadows: 0 };
	for (const anim of Object.keys(meta.a)) { const f = path.join(dir, anim + '.png'); if (fs.existsSync(f)) imgs[anim] = readPng(f); }
	const map = shadowMap(Object.values(imgs));
	for (const [anim, img] of Object.entries(imgs)) {
		report.shadows += applyMap(img, map);
		const { w, h } = meta.a[anim];
		for (const cell of cellsOf(img, w, h)) for (let pass = 0; pass < 4; pass++) {   // (removing a stray can leave another: again until none)
			const r = cleanCell(img, cell); report.outline += r.outline; report.strays += r.strays;
			if (!r.strays) break;
		}
	}
	report.recoloured = map.size;
	return { imgs, report };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
	const set = opt('set'), out = opt('out', set + '-polished');
	if (!set) { console.log('usage: --set <id> [--out <id>] [--nums a,b] [--register]'); process.exit(1); }
	const src = path.join(ROOT, 'spritelab/sets', set), dst = path.join(ROOT, 'spritelab/sets', out);
	const meta = JSON.parse(fs.readFileSync(path.join(src, 'meta.json'), 'utf8'));
	const only = opt('nums') ? new Set(opt('nums').split(',')) : null, outMeta = {}, tot = { outline: 0, strays: 0, shadows: 0, recoloured: 0, n: 0 };
	for (const [num, m] of Object.entries(meta)) {
		if (only && !only.has(num)) continue;
		const { imgs, report } = polishCreature(path.join(src, num), m);
		fs.mkdirSync(path.join(dst, num), { recursive: true });
		for (const [anim, img] of Object.entries(imgs)) writePng(path.join(dst, num, anim + '.png'), img);
		outMeta[num] = { ...m, polished: report };
		for (const k of ['outline', 'strays', 'shadows', 'recoloured']) tot[k] += report[k];
		tot.n++;
	}
	fs.writeFileSync(path.join(dst, 'meta.json'), JSON.stringify(outMeta));
	console.log(`${out}: ${tot.n} creatures; outline pixels made black ${tot.outline}, stray pixels removed ${tot.strays}, shadow colours resaturated ${tot.recoloured} (${tot.shadows} pixels)`);
	if (args.includes('--register')) {
		const lf = path.join(ROOT, 'spritelab/sets.json'), list = JSON.parse(fs.readFileSync(lf, 'utf8'));
		const orig = list.find((s) => s.id === set), entry = { id: out, name: (orig ? orig.name : set) + ' — polished', base: `/spritelab/sets/${out}/`, meta: `/spritelab/sets/${out}/meta.json` };
		const at = list.findIndex((s) => s.id === out);
		if (at >= 0) list[at] = entry; else list.splice(list.findIndex((s) => s.id === set) + 1, 0, entry);
		fs.writeFileSync(lf, JSON.stringify(list, null, '\t') + '\n');
	}
}
