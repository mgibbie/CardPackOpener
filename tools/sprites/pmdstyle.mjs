// pmdstyle.mjs — the PMD house style in numbers (the owner, 2026-12-21: "polishing & improvement of these initially
// generated sprites"; first a style skill measured from the real sheets, a checker, then code-only polish tools).
//
// measure(sheetDir, battlePng?) reads a SpriteCollab-format creature (Idle.png, Walk.png ...; 8 rows = directions) and gives
// the numbers the style is judged by. The real sheets (micasurvivor/assets/pokemon/<dex>, the 1,083 from SpriteCollab) set
// the ranges; a made sheet (spritelab/sets/<set>/<num>) is checked against them.
//
//   node tools/sprites/pmdstyle.mjs survey [--out tools/sprites/pmdstyle.json]   the ranges, from every real sheet
//   node tools/sprites/pmdstyle.mjs check <dir> [--battle <png>]                   one creature against the ranges
//   node tools/sprites/pmdstyle.mjs compare [--sets gemini-b1,...]                  every made set against the ranges
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { readPng } from './png.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const ROWS = 8;

// ---------------------------------------------------------------- colour helpers
const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
export function hsv(r, g, b) {
	const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
	let h = 0;
	if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
	return [((h * 60) + 360) % 360, mx ? d / mx : 0, mx / 255];
}
const key = (d, i) => (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];

/** One frame of a sheet: { w, h, d } cut from (col, row) of a grid of fw x fh. */
export function frameOf(img, fw, fh, col, row) {
	const o = { w: fw, h: fh, d: new Uint8ClampedArray(fw * fh * 4) };
	for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
		const sx = col * fw + x, sy = row * fh + y; if (sx >= img.w || sy >= img.h) continue;
		const s = (sy * img.w + sx) * 4, t = (y * fw + x) * 4;
		for (let k = 0; k < 4; k++) o.d[t + k] = img.d[s + k];
	}
	return o;
}
const solid = (f, x, y) => x >= 0 && y >= 0 && x < f.w && y < f.h && f.d[(y * f.w + x) * 4 + 3] >= 128;

// ---------------------------------------------------------------- the measures of one frame
/** The numbers of one frame (transparent background; opaque = alpha >= 128). */
export function frameStats(f) {
	const cols = new Map(); let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, orphans = 0, soft = 0;
	let edge = 0, edgeDark = 0, edgeBlack = 0, sat = 0, val = 0, tl = 0, tln = 0, br = 0, brn = 0;
	for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
		const i = (y * f.w + x) * 4, a = f.d[i + 3];
		if (a > 0 && a < 255) soft++;
		if (a < 128) continue;
		n++; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
		const k = key(f.d, i); cols.set(k, (cols.get(k) || 0) + 1);
		const [, s, v] = hsv(f.d[i], f.d[i + 1], f.d[i + 2]); sat += s; val += v;
		let nb = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && solid(f, x + dx, y + dy)) nb++;
		if (nb <= 1) orphans++;
	}
	if (!n) return null;
	const L = (i) => lum(f.d[i], f.d[i + 1], f.d[i + 2]);
	// the silhouette's edge: is it drawn darker than what is just inside it (an outline)? near-black, or a dark shade of the
	// colour it bounds (PMD's coloured "sel-out")?
	for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
		if (!solid(f, x, y)) continue;
		const open = !solid(f, x - 1, y) || !solid(f, x + 1, y) || !solid(f, x, y - 1) || !solid(f, x, y + 1);
		const i = (y * f.w + x) * 4, l = L(i);
		if (open) {
			edge++;
			// the pixel 1 or 2 further in, away from the open side
			const dx = !solid(f, x - 1, y) ? 1 : !solid(f, x + 1, y) ? -1 : 0, dy = !solid(f, x, y - 1) ? 1 : !solid(f, x, y + 1) ? -1 : 0;
			const ix = x + dx * 2, iy = y + dy * 2;
			if (solid(f, ix, iy)) { const j = (iy * f.w + ix) * 4; if (l < L(j) - 18) edgeDark++; }
			if (l < 45) edgeBlack++;
		}
		// light: the interior's upper-left against its lower-right
		const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
		if (!open) { if (x < cx && y < cy) { tl += l; tln++; } else if (x > cx && y > cy) { br += l; brn++; } }
	}
	// THE TUTORIALS' RULES, measured (2026-12-21: each checked against the real sheets, not taken on trust)
	// outline colours: the edge pixels' colours; how tinted (saturation of the dark edge), whether every colour inside is lighter
	let tint = 0, tintN = 0, topL = 0, topN = 0, botL = 0, botN = 0, footDark = 0, footN = 0, innerDark = 0, inner = 0, minEdge = 255;
	const edgeCols = new Set();
	for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
		if (!solid(f, x, y)) continue;
		const i = (y * f.w + x) * 4, l = L(i), up = !solid(f, x, y - 1), dn = !solid(f, x, y + 1), open = up || dn || !solid(f, x - 1, y) || !solid(f, x + 1, y);
		if (open) {
			edgeCols.add(key(f.d, i));
			if (l < 60) { const [, sv, vv] = hsv(f.d[i], f.d[i + 1], f.d[i + 2]); if (vv > 0.02) { tint += sv; tintN++; } minEdge = Math.min(minEdge, l); }
			if (up && !dn) { topL += l; topN++; }
			if (dn && !up) { botL += l; botN++; }
			if (dn && y === y1) { footN++; if (l < 60) footDark++; }   // the very bottom row: is it outlined?
		} else {
			inner++;
			// an inner line: a dark pixel (as dark as the outline) with lighter pixels on both sides, inside the body
			if (l < 60 && ((solid(f, x - 1, y) && solid(f, x + 1, y) && L(i - 4) > l + 40 && L(i + 4) > l + 40) || (solid(f, x, y - 1) && solid(f, x, y + 1) && L(i - f.w * 4) > l + 40 && L(i + f.w * 4) > l + 40))) innerDark++;
		}
	}
	let darkerInside = 0;
	for (const k of cols.keys()) if (!edgeCols.has(k) && lum(k >> 16, (k >> 8) & 255, k & 255) < minEdge - 2) darkerInside++;
	// shades a hue: colours grouped by hue (12 bins; greys apart), how many in each group that has any
	const bins = new Map();
	for (const k of cols.keys()) { const [h, s, v] = hsv(k >> 16, (k >> 8) & 255, k & 255); const b = s < 0.15 || v < 0.12 ? 'g' : Math.floor(h / 30); bins.set(b, (bins.get(b) || 0) + 1); }
	const ramps = [...bins.values()];
	// hue shifting: in each colour family of 3+ shades, the hue of its darkest against its lightest (degrees; signed: + when
	// the shadow turns toward blue/purple, i.e. counter-clockwise... measured as the shortest turn from light to dark)
	const fam = new Map();
	for (const k of cols.keys()) { const r = k >> 16, g = (k >> 8) & 255, b = k & 255, [h, sv, vv] = hsv(r, g, b); if (sv < 0.15 || vv < 0.12) continue; const bin = Math.floor(((h + 15) % 360) / 30); if (!fam.has(bin)) fam.set(bin, []); fam.get(bin).push({ h, l: lum(r, g, b), s: sv }); }
	let shift = 0, shiftN = 0, satShift = 0;
	for (const list of fam.values()) { if (list.length < 3) continue; list.sort((a, b) => a.l - b.l); const d = list[0], li = list[list.length - 1]; let dh = d.h - li.h; dh = ((dh + 540) % 360) - 180; shift += Math.abs(dh); satShift += d.s - li.s; shiftN++; }
	return {
		px: n, colours: cols.size, w: x1 - x0 + 1, h: y1 - y0 + 1,
		ramps: ramps.reduce((a, b) => a + b, 0) / ramps.length, hues: ramps.length,
		outlined: edge ? edgeDark / edge : 0, black: edge ? edgeBlack / edge : 0,
		sat: sat / n, val: val / n, light: tln && brn ? tl / tln - br / brn : 0, orphans: orphans / n, soft,
		outlineTint: tintN ? tint / tintN : 0, darkerInside, litTop: topN && botN ? topL / topN - botL / botN : 0,
		footOutline: footN ? footDark / footN : 0, innerLines: inner ? innerDark / inner : 0,
		hueShift: shiftN ? shift / shiftN : 0, satShift: shiftN ? satShift / shiftN : 0,
	};
}

/** The walk's bob: how far the top of the body rises and falls over the cycle (px). */
export function bob(frames) {
	const tops = frames.map((f) => { for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (solid(f, x, y)) return y; return 0; });
	return Math.max(...tops) - Math.min(...tops);
}
/** How much of a walk changes from frame to frame: the share of the body's pixels that differ, frames laid on one another. */
export function churn(frames) {
	if (frames.length < 2) return 0;
	let diff = 0, all = 0;
	for (let k = 0; k < frames.length; k++) {
		const a = frames[k], b = frames[(k + 1) % frames.length];
		for (let i = 0; i < a.d.length; i += 4) {
			const sa = a.d[i + 3] >= 128, sb = b.d[i + 3] >= 128;
			if (!sa && !sb) continue;
			all++;
			if (sa !== sb || key(a.d, i) !== key(b.d, i)) diff++;
		}
	}
	return all ? diff / all : 0;
}

// ---------------------------------------------------------------- a creature
let SHEET_META = null;
/** The real sheets' meta (sprites-meta.js): frame sizes per animation. */
export function realMeta() {
	if (SHEET_META) return SHEET_META;
	const src = fs.readFileSync(path.join(ROOT, 'micasurvivor/js/data/sprites-meta.js'), 'utf8'), g = {};
	Function('G', src)(g);   // (the file sets G.SPRITE_META: run it on a G of our own)
	SHEET_META = g.SPRITE_META || {};
	return SHEET_META;
}
/** The numbers of one creature: its Idle facing down, its Walk's churn, its colours over Idle and Walk, size against its
 *  battle sprite (when given). meta: { Idle: {w, h, n}, Walk: {w, h, n} }. */
export function measure(dir, meta, battlePng = null) {
	const out = {};
	const idle = readPng(path.join(dir, 'Idle.png')), walk = readPng(path.join(dir, 'Walk.png'));
	const I = meta.Idle, Wk = meta.Walk;
	const down = frameStats(frameOf(idle, I.w, I.h, 0, 0));
	if (!down) return null;
	const all = new Set();
	for (const [img, m] of [[idle, I], [walk, Wk]]) for (let i = 0; i < img.d.length; i += 4) if (img.d[i + 3] >= 128) all.add(key(img.d, i));
	const walkDown = []; for (let c = 0; c < Wk.n; c++) walkDown.push(frameOf(walk, Wk.w, Wk.h, c, 0));
	const side = frameStats(frameOf(idle, I.w, I.h, 0, 2));
	Object.assign(out, {
		colours: all.size, frameColours: down.colours, ramps: down.ramps, hues: down.hues, outlined: down.outlined, black: down.black,
		sat: down.sat, val: down.val, light: down.light, orphans: down.orphans, soft: down.soft, height: down.h, width: down.w,
		churn: churn(walkDown), sideWidth: side ? side.w : 0, bob: bob(walkDown), walkFrames: Wk.n,
		hueShift: down.hueShift, satShift: down.satShift, outlineTint: down.outlineTint, darkerInside: down.darkerInside, litTop: down.litTop, footOutline: down.footOutline, innerLines: down.innerLines,
	});
	if (battlePng && fs.existsSync(battlePng)) {
		const b = frameStats(readPng(battlePng));
		if (b) Object.assign(out, { satVsBattle: down.sat / Math.max(0.01, b.sat), valVsBattle: down.val / Math.max(0.01, b.val), heightVsBattle: down.h / Math.max(1, b.h), battleColours: b.colours });
	}
	return out;
}

// ---------------------------------------------------------------- ranges
const NUMS = ['hueShift', 'satShift', 'bob', 'walkFrames', 'outlineTint', 'darkerInside', 'litTop', 'footOutline', 'innerLines', 'colours', 'frameColours', 'ramps', 'hues', 'outlined', 'black', 'sat', 'val', 'light', 'orphans', 'soft', 'height', 'churn', 'satVsBattle', 'valVsBattle', 'heightVsBattle'];
const q = (a, p) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))]; };
export function ranges(rows) {
	const r = {};
	for (const k of NUMS) { const v = rows.map((x) => x[k]).filter((x) => typeof x === 'number' && Number.isFinite(x)); if (v.length) r[k] = { p10: q(v, 0.1), med: q(v, 0.5), p90: q(v, 0.9), n: v.length }; }
	return r;
}
/** What a creature's numbers say against the ranges: each measure outside the real sheets' 10th-90th. */
export function judge(m, R) {
	const off = [];
	for (const k of NUMS) { if (typeof m[k] !== 'number' || !R[k]) continue; if (m[k] < R[k].p10) off.push({ k, v: m[k], want: '>= ' + R[k].p10.toFixed(3), low: 1 }); else if (m[k] > R[k].p90) off.push({ k, v: m[k], want: '<= ' + R[k].p90.toFixed(3), low: 0 }); }
	return off;
}

const speciesSprite = () => {
	const idx = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data/species_index.json'), 'utf8'));
	const list = Array.isArray(idx) ? idx : Object.values(idx), m = new Map();
	for (const sp of list) m.set(String(sp.num ?? sp.id), sp.sprite ? path.join(ROOT, 'overworld/data/pokemon', sp.sprite) : null);
	return m;
};

// ---------------------------------------------------------------- the command line
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const [cmd, ...rest] = process.argv.slice(2), opt = (n, d) => { const i = rest.indexOf('--' + n); return i >= 0 ? rest[i + 1] : d; };
	const OUT = path.join(ROOT, opt('out', 'tools/sprites/pmdstyle.json'));
	const sprites = speciesSprite();
	if (cmd === 'survey') {
		const meta = realMeta(), rows = [];
		for (const [dex, m] of Object.entries(meta)) {
			if (m.src || !m.a || !m.a.Idle || !m.a.Walk) continue;
			const dir = path.join(ROOT, 'micasurvivor/assets/pokemon', dex);
			if (!fs.existsSync(path.join(dir, 'Idle.png'))) continue;
			try { const r = measure(dir, m.a, sprites.get(dex)); if (r) rows.push({ dex, ...r }); } catch (e) { /* a sheet that will not read is skipped */ }
		}
		const R = ranges(rows);
		fs.writeFileSync(OUT, JSON.stringify({ made: new Date().toISOString().slice(0, 10), sheets: rows.length, ranges: R }, null, 1));
		console.log('real sheets measured:', rows.length);
		for (const [k, v] of Object.entries(R)) console.log(k.padEnd(15), 'p10', v.p10.toFixed(3).padStart(8), ' median', v.med.toFixed(3).padStart(8), ' p90', v.p90.toFixed(3).padStart(8));
	} else if (cmd === 'check' || cmd === 'compare') {
		const R = JSON.parse(fs.readFileSync(OUT, 'utf8')).ranges;
		const sets = cmd === 'check' ? null : (opt('sets', '') || fs.readdirSync(path.join(ROOT, 'spritelab/sets')).filter((d) => fs.existsSync(path.join(ROOT, 'spritelab/sets', d, 'meta.json'))).join(',')).split(',');
		const jobs = [];
		if (cmd === 'check') { const dir = path.resolve(rest[0]), metaFile = path.join(path.dirname(dir), 'meta.json'); jobs.push({ dir, num: path.basename(dir), meta: JSON.parse(fs.readFileSync(metaFile, 'utf8'))[path.basename(dir)].a, battle: opt('battle', sprites.get(path.basename(dir))) }); }
		else for (const set of sets) { const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'spritelab/sets', set, 'meta.json'), 'utf8')); for (const [num, m] of Object.entries(meta)) jobs.push({ set, num, dir: path.join(ROOT, 'spritelab/sets', set, num), meta: m.a, battle: sprites.get(num) }); }
		const rows = [];
		for (const j of jobs) { try { const m = measure(j.dir, j.meta, j.battle); if (m) rows.push({ ...j, m, off: judge(m, R) }); } catch (e) { /* skip */ } }
		if (cmd === 'check') { const r = rows[0]; console.log(JSON.stringify(r.m, null, 1)); console.log(r.off.length ? r.off.map((o) => `${o.k} ${o.v.toFixed(3)} (want ${o.want})`).join('\n') : 'within the real sheets\' ranges'); }
		else {
			const M = ranges(rows.map((r) => r.m)), offs = {};
			for (const r of rows) for (const o of r.off) offs[o.k + (o.low ? ' low' : ' high')] = (offs[o.k + (o.low ? ' low' : ' high')] || 0) + 1;
			console.log('made sheets measured:', rows.length);
			for (const k of Object.keys(M)) console.log(k.padEnd(15), 'made median', M[k].med.toFixed(3).padStart(8), '  real', R[k] ? R[k].p10.toFixed(3) + '..' + R[k].p90.toFixed(3) + ' (med ' + R[k].med.toFixed(3) + ')' : '-');
			console.log('outside the real range:', Object.entries(offs).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));
		}
	} else console.log('usage: survey | check <dir> | compare [--sets a,b]');
}
