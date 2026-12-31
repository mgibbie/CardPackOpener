// pack.mjs — turn an image model's sprite grids into real Mystery Dungeon (SpriteCollab-format) sheets. The Sprite Completion
// Project (owner, 2026-12-18): "if the frames come out misaligned/uneven sizes you can fix it with code by resizing/editing the
// sheets". Each raw image is one animation of one creature: a grid of 5 rows (Down, DownRight, Right, UpRight, Up) x N frames on a
// flat key colour. From those it:
//   1. keys out the background and drops specks;
//   2. finds the 5 x N cells (gaps in the projections, then each piece goes to the cell its centre falls in);
//   3. reads the model's pixel blocks back as true pixels (the block size is the commonest run length), at ONE scale per creature
//      so every frame and animation is the same size;
//   4. cuts the whole creature to at most 15 colours (median cut over every frame at once), each pulled onto the battle sprite's
//      own colour when one is close, maps every pixel to them, and redraws a 1-pixel dark outline; no soft pixel survives;
//   5. puts every frame on one anchor: the centre of its body on the frame's centre line, its feet on one ground line (a lunge's
//      own sideways motion is kept for Attack);
//   6. mirrors UpRight/Right/DownRight into UpLeft/Left/DownLeft (as the real sheets are drawn);
//   7. builds Charge, Hurt and Faint in code from Idle (the owner's choice), Shoot from Attack;
//   8. writes <Anim>.png (8 rows) and the meta entry the games read (micasurvivor/js/data/sprites-meta.js's shape).
// CLI: node tools/sprites/pack.mjs --set <id> [--nums 58,-153] [--name "Shown name"]
//      reads tools/sprites/raw/<set>/<num>/{idle,walk,attack}.png; writes spritelab/sets/<set>/<num>/*.png, spritelab/sets/<set>/meta.json,
//      and lists the set in spritelab/sets.json.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { readPng, writePng, blank } from './png.mjs';

export const ROWS = 5, DIRS = ['Down', 'DownRight', 'Right', 'UpRight', 'Up', 'UpLeft', 'Left', 'DownLeft'];
export const VEC = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1]];
export const MAX_COLOURS = 15;

// ------------------------------------------------------------------ helpers
const at = (img, x, y) => (y * img.w + x) * 4;
const lum = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
const wdist = (a, b) => { const dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2]; return Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db) / 3; };
const median = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
export const bbox = (img) => {
	let x0 = img.w, y0 = img.h, x1 = -1, y1 = -1;
	for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.d[at(img, x, y) + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
	return x1 < 0 ? null : { x0, y0, x1, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
};
export const crop = (img, x0, y0, w, h) => { const o = blank(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const sx = x0 + x, sy = y0 + y; if (sx < 0 || sy < 0 || sx >= img.w || sy >= img.h) continue; const s = at(img, sx, sy), t = at(o, x, y); for (let k = 0; k < 4; k++) o.d[t + k] = img.d[s + k]; } return o; };
const blit = (dst, src, ox, oy) => { for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const s = at(src, x, y); if (!src.d[s + 3]) continue; const dx = ox + x, dy = oy + y; if (dx < 0 || dy < 0 || dx >= dst.w || dy >= dst.h) continue; const t = at(dst, dx, dy); for (let k = 0; k < 4; k++) dst.d[t + k] = src.d[s + k]; } };
export const mirror = (img) => { const o = blank(img.w, img.h); for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) { const s = at(img, x, y), t = at(o, img.w - 1 - x, y); for (let k = 0; k < 4; k++) o.d[t + k] = img.d[s + k]; } return o; };
// (resample by nearest pixel to a new size, the bottom row kept on the bottom: squash, stretch, widen)
const resize = (img, w, h) => { const o = blank(Math.max(1, w), Math.max(1, h)); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const sx = Math.min(img.w - 1, Math.floor((x + 0.5) * img.w / o.w)), sy = Math.min(img.h - 1, Math.floor((y + 0.5) * img.h / o.h)); const s = at(img, sx, sy), t = at(o, x, y); for (let k = 0; k < 4; k++) o.d[t + k] = img.d[s + k]; } return o; };
export function coloursOf(img) { const set = new Set(); let soft = 0; for (let i = 0; i < img.d.length; i += 4) { const a = img.d[i + 3]; if (!a) continue; if (a < 255) soft++; set.add((img.d[i] << 16) | (img.d[i + 1] << 8) | img.d[i + 2]); } return { n: set.size, soft }; }

// ------------------------------------------------------------------ 1. the background
// (the commonest colour of the whole picture, not the border's middle one: Squawkabilly's drawing has a dark grid line round it)
export function keyColour(img) {
	const bins = new Map();
	for (let i = 0; i < img.d.length; i += 4) { const k = ((img.d[i] >> 3) << 10) | ((img.d[i + 1] >> 3) << 5) | (img.d[i + 2] >> 3), b = bins.get(k) || [0, 0, 0, 0]; b[0]++; b[1] += img.d[i]; b[2] += img.d[i + 1]; b[3] += img.d[i + 2]; bins.set(k, b); }
	// (the green asked for, #00FF00 or near it, if there is any; else whatever there is most of)
	let top = [0, 0, 0, 0], green = top; for (const b of bins.values()) { if (b[0] > top[0]) top = b; if (b[0] > green[0] && Math.hypot(b[1] / b[0], 255 - b[2] / b[0], b[3] / b[0]) < 60) green = b; }
	if (green[0] * 100 > img.w * img.h) top = green;
	return top[0] ? [top[1] / top[0], top[2] / top[0], top[3] / top[0]] : [0, 255, 0];
}
/** How far from the key colour the creature starts. 100 suits most; but a GREEN creature's own colours sit 70-110 from the green
 *  background and were erased with it (2026-12-31: Nupin's whole cape, Chicoatl's belly). There the distances have a second
 *  hill, past a valley: the cut goes in the valley. hist: how many pixels at each distance, 5 a bin. */
export function keyCut(hist) {
	const h = hist.map((v, i) => (v * 2 + (hist[i - 1] ?? v) + (hist[i + 1] ?? v)) / 4), tot = hist.reduce((a, b) => a + b, 0);
	let low = 9; for (let i = 9; i <= 17; i++) if (h[i] < h[low]) low = i;
	let hill = low; for (let i = low; i <= 24; i++) if (h[i] > h[hill]) hill = i;
	return h[hill] > 2 * h[low] && h[hill] > tot * 0.003 ? low * 5 + 2 : 100;
}
export function keyHist(img, key = keyColour(img), hist = new Array(89).fill(0)) {
	for (let i = 0; i < img.d.length; i += 4) if (img.d[i + 3] >= 128) { const dr = img.d[i] - key[0], dg = img.d[i + 1] - key[1], db = img.d[i + 2] - key[2]; hist[Math.floor(Math.sqrt(dr * dr + dg * dg + db * db) / 5)]++; }
	return hist;
}
// mask: 1 = the creature, 0 = background (or transparent)
export function keyOut(img, key = keyColour(img), cut = 0) {
	const { w, h } = img, n = w * h, mask = new Uint8Array(n), dist = (i) => { const dr = img.d[i] - key[0], dg = img.d[i + 1] - key[1], db = img.d[i + 2] - key[2]; return Math.sqrt(dr * dr + dg * dg + db * db); };
	cut = cut || keyCut(keyHist(img, key));
	for (let p = 0; p < n; p++) { const i = p * 4; mask[p] = img.d[i + 3] >= 128 && dist(i) > cut ? 1 : 0; }
	// (grid lines the model drew between its cells: a thin line filled nearly the whole way across is no creature)
	const col = new Array(w).fill(0), row = new Array(h).fill(0); for (let p = 0; p < n; p++) if (mask[p]) { col[p % w]++; row[(p / w) | 0]++; }
	// (thin, and mostly clear either side: a row of plump creatures can fill a line too, but not a line on its own)
	const lines = (sum, full) => { const out = []; for (let i = 0; i < sum.length; i++) { if (sum[i] <= full * 0.95) continue; let j = i; while (j + 1 < sum.length && sum[j + 1] > full * 0.95) j++; if (j - i < 6 && (sum[i - 5] ?? 0) < full * 0.6 && (sum[j + 5] ?? 0) < full * 0.6) for (let k = i - 1; k <= j + 1; k++) if (k >= 0 && k < sum.length) out.push(k); i = j; } return out; };
	for (const x of lines(col, h)) for (let y = 0; y < h; y++) mask[y * w + x] = 0;
	for (const y of lines(row, w)) for (let x = 0; x < w; x++) mask[y * w + x] = 0;
	// (the soft fringe the model paints between the creature and the key: still close to the key and touching the background; one
	// more pixel of it where the cut was closer)
	for (const far of cut < 100 ? [100, 170] : [170]) {
		const fr = [];
		for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const p = y * w + x; if (!mask[p] || dist(p * 4) > far) continue; if (!mask[p - 1] || !mask[p + 1] || !mask[p - w] || !mask[p + w]) fr.push(p); }
		for (const p of fr) mask[p] = 0;
	}
	return mask;
}
// 8-connected pieces of the mask: { label: Int32Array, parts: [{ id, n, x0, y0, x1, y1, sx, sy }] }
export function pieces(mask, w, h) {
	const label = new Int32Array(w * h).fill(-1), parts = [], stack = [];
	for (let p0 = 0; p0 < w * h; p0++) {
		if (!mask[p0] || label[p0] >= 0) continue;
		const part = { id: parts.length, n: 0, x0: w, y0: h, x1: 0, y1: 0, sx: 0, sy: 0 };
		label[p0] = part.id; stack.push(p0);
		while (stack.length) {
			const p = stack.pop(), x = p % w, y = (p - x) / w;
			part.n++; part.sx += x; part.sy += y; if (x < part.x0) part.x0 = x; if (x > part.x1) part.x1 = x; if (y < part.y0) part.y0 = y; if (y > part.y1) part.y1 = y;
			for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const q = ny * w + nx; if (mask[q] && label[q] < 0) { label[q] = part.id; stack.push(q); } }
		}
		parts.push(part);
	}
	return { label, parts };
}

// ------------------------------------------------------------------ 2. the cells
// boundaries between `k` bands along a profile: near the even split, moved to the middle of the emptiest stretch nearby
export function bands(profile, k) {
	const L = profile.length, cuts = [0];
	for (let i = 1; i < k; i++) {
		const c = Math.round(i * L / k), r = Math.round(L / k * 0.3);
		let best = c, bestV = Infinity;
		for (let x = Math.max(1, c - r); x <= Math.min(L - 2, c + r); x++) { const v = profile[x] * 1000 + Math.abs(x - c); if (v < bestV) { bestV = v; best = x; } }
		// (inside a run of empty lines, the run's middle)
		if (profile[best] === 0) { let a = best, b = best; while (a > 0 && profile[a - 1] === 0) a--; while (b < L - 1 && profile[b + 1] === 0) b++; best = (a + b) >> 1; }
		cuts.push(best);
	}
	cuts.push(L);
	return cuts;
}
// split one raw grid into cells[row][col] = { img (the cell's pixels, cropped tight), cx, feet, ox, oy (centroid and feet in the source), box }
export function cells(img, cols, rows = ROWS, cut = 0) {
	const mask = keyOut(img, undefined, cut), { w, h } = img;
	const { label, parts } = pieces(mask, w, h);
	const minPart = Math.max(24, Math.round(w * h * 0.00003));
	const keep = parts.filter((p) => p.n >= minPart);
	const rowProf = new Array(h).fill(0);
	for (const p of keep) for (let y = p.y0; y <= p.y1; y++) rowProf[y] += 1;
	// (a profile of how many pieces each line crosses is blind to a piece's holes; count pixels instead)
	const rp = new Array(h).fill(0), keepSet = new Set(keep.map((p) => p.id));
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = label[y * w + x]; if (l >= 0 && keepSet.has(l)) rp[y]++; }
	const rc = bands(rp, rows);
	const grid = [];
	for (let r = 0; r < rows; r++) {
		const cp = new Array(w).fill(0);
		for (let y = rc[r]; y < rc[r + 1]; y++) for (let x = 0; x < w; x++) { const l = label[y * w + x]; if (l >= 0 && keepSet.has(l)) cp[x]++; }
		const cc = bands(cp, cols);
		const row = [];
		for (let c = 0; c < cols; c++) row.push({ x0: cc[c], x1: cc[c + 1], y0: rc[r], y1: rc[r + 1], ids: [] });
		grid.push(row);
	}
	// (a piece mostly inside one cell goes to it whole, its stray tips with it; a piece spread over several cells, two frames
	// that touch, is split along the cuts pixel by pixel)
	const cellAt = (x, y) => { const r = Math.min(rows - 1, Math.max(0, rc.findIndex((v, i) => i < rows && y >= v && y < rc[i + 1]))); const row = grid[r]; return [r, Math.max(0, row.findIndex((q) => x >= q.x0 && x < q.x1))]; };
	const owner = new Int32Array(w * h).fill(-1);
	for (const p of keep) {
		const count = new Map();
		for (let y = p.y0; y <= p.y1; y++) for (let x = p.x0; x <= p.x1; x++) { if (label[y * w + x] !== p.id) continue; const [r, c] = cellAt(x, y), k = r * cols + c; count.set(k, (count.get(k) || 0) + 1); }
		let top = 0; for (const v of count.values()) top = Math.max(top, v);
		if (top >= p.n * 0.85) continue;
		p.split = true;
		for (let y = p.y0; y <= p.y1; y++) for (let x = p.x0; x <= p.x1; x++) { if (label[y * w + x] !== p.id) continue; const [r, c] = cellAt(x, y); owner[y * w + x] = r * cols + c; }
		for (const k of count.keys()) grid[Math.floor(k / cols)][k % cols].ids.push(p.id);
	}
	for (const p of keep) {
		if (p.split) continue;
		const cx = p.sx / p.n, cy = p.sy / p.n;
		const r = Math.min(rows - 1, Math.max(0, rc.findIndex((v, i) => i < rows && cy >= v && cy < rc[i + 1])));
		const row = grid[r], c = Math.max(0, row.findIndex((q) => cx >= q.x0 && cx < q.x1));
		row[c].ids.push(p.id);
	}
	return grid.map((row, r) => row.map((cell, c) => {
		if (!cell.ids.length) return null;
		const ids = new Set(cell.ids), me = r * cols + c;
		const mine = (x, y) => { const p = y * w + x, l = label[p]; return l >= 0 && ids.has(l) && (!parts[l].split || owner[p] === me); };
		let x0 = w, y0 = h, x1 = -1, y1 = -1, sx = 0, n = 0;
		for (const id of ids) { const p = parts[id]; for (let y = p.y0; y <= p.y1; y++) for (let x = p.x0; x <= p.x1; x++) if (label[y * w + x] === id && mine(x, y)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; sx += x; n++; } }
		if (!n) return null;
		const o = blank(x1 - x0 + 1, y1 - y0 + 1);
		for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!mine(x, y)) continue; const s = at(img, x, y), t = at(o, x - x0, y - y0); o.d[t] = img.d[s]; o.d[t + 1] = img.d[s + 1]; o.d[t + 2] = img.d[s + 2]; o.d[t + 3] = 255; }
		return { img: o, cx: sx / n, feet: y1, cellCx: (cell.x0 + cell.x1) / 2, cellBottom: cell.y1, box: { x0, y0, x1, y1 } };
	}));
}

// ------------------------------------------------------------------ 3. the model's pixel blocks
// the size of one drawn pixel: the commonest length of a run of one colour across the creature (sub-pixel: the peak's weighted centre)
export function blockSize(imgs) {
	const hist = new Float64Array(64);
	const runs = (get, len, lines) => {
		for (let l = 0; l < lines; l += 2) {
			let n = 0, prev = null;
			for (let i = 0; i <= len; i++) {
				const c = i < len ? get(l, i) : null;
				if (c && prev && Math.abs(c[0] - prev[0]) + Math.abs(c[1] - prev[1]) + Math.abs(c[2] - prev[2]) < 30) n++;
				else { if (prev && n >= 2 && n < 64) hist[n]++; n = c ? 1 : 0; }
				prev = c;
			}
		}
	};
	for (const img of imgs) {
		const px = (x, y) => { const i = at(img, x, y); return img.d[i + 3] ? [img.d[i], img.d[i + 1], img.d[i + 2]] : null; };
		runs((y, x) => px(x, y), img.w, img.h);
		runs((x, y) => px(x, y), img.h, img.w);
	}
	let best = 0, bestV = -1;
	for (let b = 3; b < 40; b++) { const v = hist[b - 1] * 0.5 + hist[b] + hist[b + 1] * 0.5; if (v > bestV) { bestV = v; best = b; } }
	const s = hist[best - 1] + hist[best] + hist[best + 1];
	return s ? ((best - 1) * hist[best - 1] + best * hist[best] + (best + 1) * hist[best + 1]) / s : best;
}
// read a cell back at a scale of `f` source pixels per pixel: each pixel is the commonest colour of its block; opaque if most of it is
export function downsample(img, f) {
	const tw = Math.max(1, Math.round(img.w / f)), th = Math.max(1, Math.round(img.h / f)), o = blank(tw, th);
	const fx = img.w / tw, fy = img.h / th;
	for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
		const sx0 = Math.floor(x * fx), sx1 = Math.max(sx0 + 1, Math.floor((x + 1) * fx)), sy0 = Math.floor(y * fy), sy1 = Math.max(sy0 + 1, Math.floor((y + 1) * fy));
		const bins = new Map(); let n = 0, tot = 0;
		// (the block's middle counts most: the model's block edges are soft)
		for (let sy = sy0; sy < sy1; sy++) for (let sx = sx0; sx < sx1; sx++) {
			tot++; const i = at(img, sx, sy); if (!img.d[i + 3]) continue; n++;
			const edge = sx === sx0 || sy === sy0 || sx === sx1 - 1 || sy === sy1 - 1, wgt = edge && sx1 - sx0 > 2 ? 1 : 3;
			const k = ((img.d[i] >> 4) << 8) | ((img.d[i + 1] >> 4) << 4) | (img.d[i + 2] >> 4);
			const b = bins.get(k) || { w: 0, r: 0, g: 0, b: 0 }; b.w += wgt; b.r += img.d[i] * wgt; b.g += img.d[i + 1] * wgt; b.b += img.d[i + 2] * wgt; bins.set(k, b);
		}
		if (n * 2 < tot) continue;
		let top = null; for (const b of bins.values()) if (!top || b.w > top.w) top = b;
		// (a dark colour that is a fair share of the block wins it: eyes, mouths and lines survive the shrink, as a sprite artist keeps them)
		const L = (b) => (0.299 * b.r + 0.587 * b.g + 0.114 * b.b) / b.w;
		for (const b of bins.values()) if (b !== top && b.w >= top.w * 0.35 && L(b) < L(top) - 60 && (top === null || b.w > 0)) { if (!top.dark || b.w > top.dark.w) top.dark = b; }
		if (top.dark) top = top.dark;
		const t = at(o, x, y); o.d[t] = top.r / top.w; o.d[t + 1] = top.g / top.w; o.d[t + 2] = top.b / top.w; o.d[t + 3] = 255;
	}
	return o;
}

// ------------------------------------------------------------------ DETAIL (the owner, 2026-12-22: "There is a massive
// degradation of quality going between the input ... and the output"). Found: Gemini's own drawings keep the creature's
// details (eyes, ear insides, stripes); the packing lost them, (1) the palette kept only the commonest colours, so the small
// bright ones went, and (2) a creature was shrunk well under PMD's size for it. In detail mode: the palette is the BATTLE
// SPRITE's own colours chosen by how much they matter (a rare saturated or very dark/light colour counts like a common one);
// each pixel of the shrink is a vote among those colours, and a salient one wins with a third of the votes; and the height
// is PMD's for the creature (real sheets: 0.36 of the battle sprite's height, the median).
const sat = (c) => { const mx = Math.max(...c), mn = Math.min(...c); return mx ? (mx - mn) / mx : 0; };
export function salientPalette(battle, max = MAX_COLOURS) {
	const cnt = new Map();
	for (let i = 0; i < battle.d.length; i += 4) if (battle.d[i + 3] >= 128) { const k = (battle.d[i] << 16) | (battle.d[i + 1] << 8) | battle.d[i + 2]; cnt.set(k, (cnt.get(k) || 0) + 1); }
	const tot = [...cnt.values()].reduce((a, b) => a + b, 0) || 1;
	const items = [...cnt].map(([k, n]) => { const c = [k >> 16, (k >> 8) & 255, k & 255], L = lum(c); return { c, score: n / tot + 0.04 * sat(c) + (L < 40 || L > 230 ? 0.03 : 0) }; });
	items.sort((a, b) => b.score - a.score);
	const keep = [];
	for (const it of items) { if (keep.every((q) => wdist(it.c, q) > 30)) keep.push(it.c); if (keep.length >= max - 1) break; }
	keep.sort((a, b) => lum(a) - lum(b));
	if (!keep.length || lum(keep[0]) > 40) keep.unshift([0, 0, 0]);
	return keep.slice(0, max);
}
// cover: how much of a pixel's block must be drawn for it to be drawn. Half suits most; a creature of thin sticks needs less, or
// its limbs are lost and its hands float.
export function downsampleVote(img, f, pal, cover = 0.5) {
	const tw = Math.max(1, Math.round(img.w / f)), th = Math.max(1, Math.round(img.h / f)), o = blank(tw, th), near = new Map();
	const fx = img.w / tw, fy = img.h / th;
	const nearest = (r, g, b) => { const k = (r << 16) | (g << 8) | b; let p = near.get(k); if (p === undefined) { let bd = Infinity; pal.forEach((q, j) => { const d = wdist([r, g, b], q); if (d < bd) { bd = d; p = j; } }); near.set(k, p); } return p; };
	for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
		const sx0 = Math.floor(x * fx), sx1 = Math.max(sx0 + 1, Math.floor((x + 1) * fx)), sy0 = Math.floor(y * fy), sy1 = Math.max(sy0 + 1, Math.floor((y + 1) * fy));
		const votes = new Map(); let n = 0, tot = 0;
		for (let sy = sy0; sy < sy1; sy++) for (let sx = sx0; sx < sx1; sx++) { tot++; const i = at(img, sx, sy); if (!img.d[i + 3]) continue; n++; const j = nearest(img.d[i], img.d[i + 1], img.d[i + 2]); votes.set(j, (votes.get(j) || 0) + 1); }
		if (n < tot * cover) continue;
		let top = -1, tn = 0; for (const [j, m] of votes) if (m > tn) { tn = m; top = j; }
		// (a salient colour, an eye or an ear's inside, wins the pixel with a third of its votes)
		for (const [j, m] of votes) if (j !== top && m * 3 >= n && (sat(pal[j]) > sat(pal[top]) + 0.25 || Math.abs(lum(pal[j]) - lum(pal[top])) > 85)) { top = j; break; }
		const t = at(o, x, y), c = pal[top]; o.d[t] = c[0]; o.d[t + 1] = c[1]; o.d[t + 2] = c[2]; o.d[t + 3] = 255;
	}
	return o;
}
/** PMD's height for a creature: its battle sprite's height x 0.36 (the real sheets' median), kept to 18..40 px. */
export const pmdHeight = (battle) => { const b = battle && bbox(battle); return b ? Math.max(18, Math.min(40, Math.round(b.h * 0.36))) : 24; };

// ------------------------------------------------------------------ 4. colours
export function medianCut(cols, k) {
	if (!cols.length) return [];
	let boxes = [cols];
	while (boxes.length < k) {
		let bi = -1, bestScore = 0, ch = 0;
		boxes.forEach((b, i) => { if (b.length < 2) return; for (let c = 0; c < 3; c++) { let lo = 255, hi = 0; for (const p of b) { if (p[c] < lo) lo = p[c]; if (p[c] > hi) hi = p[c]; } const s = (hi - lo) * Math.sqrt(b.length) * [1, 1.2, 0.9][c]; if (s > bestScore) { bestScore = s; bi = i; ch = c; } } });
		if (bi < 0 || bestScore === 0) break;
		const b = boxes[bi].sort((p, q) => p[ch] - q[ch]), m = b.length >> 1;
		boxes.splice(bi, 1, b.slice(0, m), b.slice(m));
	}
	return boxes.map((b) => [0, 1, 2].map((c) => Math.round(b.reduce((s, p) => s + p[c], 0) / b.length)));
}
export function paletteOf(imgs, battle, max = MAX_COLOURS) {
	const cols = [];
	for (const img of imgs) for (let i = 0; i < img.d.length; i += 4) if (img.d[i + 3]) cols.push([img.d[i], img.d[i + 1], img.d[i + 2]]);
	let pal = medianCut(cols, max - 1);
	// (pulled onto the battle sprite's own colours where one is close: the sheet keeps the creature's real colours)
	if (battle) {
		const bset = new Map();
		for (let i = 0; i < battle.d.length; i += 4) if (battle.d[i + 3] > 128) bset.set((battle.d[i] << 16) | (battle.d[i + 1] << 8) | battle.d[i + 2], [battle.d[i], battle.d[i + 1], battle.d[i + 2]]);
		const bc = [...bset.values()];
		pal = pal.map((p) => { let best = null, bd = 40; for (const q of bc) { const d = wdist(p, q); if (d < bd) { bd = d; best = q; } } return best ? [...best] : p; });
	}
	const seen = new Set(); pal = pal.filter((p) => { const k = p.join(); if (seen.has(k)) return false; seen.add(k); return true; });
	// (an outline colour: the darkest, or a dark one added)
	pal.sort((a, b) => lum(a) - lum(b));
	if (!pal.length || lum(pal[0]) > 60) pal.unshift(pal.length ? pal[0].map((v) => Math.round(v * 0.3)) : [24, 16, 24]);
	return pal.slice(0, max);
}
export function mapTo(img, pal) {
	const o = blank(img.w, img.h), cache = new Map();
	for (let i = 0; i < img.d.length; i += 4) {
		if (!img.d[i + 3]) continue;
		const key = (img.d[i] << 16) | (img.d[i + 1] << 8) | img.d[i + 2];
		let p = cache.get(key);
		if (!p) { const c = [img.d[i], img.d[i + 1], img.d[i + 2]]; let bd = Infinity; for (const q of pal) { const d = wdist(c, q); if (d < bd) { bd = d; p = q; } } cache.set(key, p); }
		o.d[i] = p[0]; o.d[i + 1] = p[1]; o.d[i + 2] = p[2]; o.d[i + 3] = 255;
	}
	return o;
}
// a 1-pixel dark outline on the silhouette, and no stray single pixels
export function outline(img, dark) {
	const o = blank(img.w, img.h); o.d.set(img.d);
	const op = (x, y) => x >= 0 && y >= 0 && x < img.w && y < img.h && img.d[at(img, x, y) + 3] > 0;
	for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
		if (!op(x, y)) continue;
		let nb = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && op(x + dx, y + dy)) nb++;
		const i = at(o, x, y);
		if (!nb) { o.d[i + 3] = 0; o.d[i] = o.d[i + 1] = o.d[i + 2] = 0; continue; }
		const edge = !op(x - 1, y) || !op(x + 1, y) || !op(x, y - 1) || !op(x, y + 1);
		if (edge && lum([img.d[i], img.d[i + 1], img.d[i + 2]]) > lum(dark) + 25) { o.d[i] = dark[0]; o.d[i + 1] = dark[1]; o.d[i + 2] = dark[2]; }
	}
	return o;
}
// the drawn body's horizontal centre (its pixels' mean x)
const centreX = (img) => { let s = 0, n = 0; for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) if (img.d[at(img, x, y) + 3]) { s += x; n++; } return n ? s / n : img.w / 2; };

// ------------------------------------------------------------------ 5-6. one animation's sheet
// frames[row 0..4][i] = { img, dx, dy }; returns { sheet, a: { w, h, n, r, d, ax, ay } }
export function sheetOf(frames, durations) {
	const n = durations.length;
	let left = 0, right = 0, above = 0;
	for (const row of frames) for (const f of row) { const cx = centreX(f.img); left = Math.max(left, cx - f.dx + 1); right = Math.max(right, f.img.w - cx + f.dx); above = Math.max(above, f.img.h - f.dy); }
	const ceil8 = (v) => Math.ceil(v / 8) * 8;
	const W = ceil8(2 * Math.max(left, right) + 4), BELOW = 6, H = ceil8(above + BELOW + 4);
	const feetRow = H - BELOW, ax = W / 2 - 0.5, ay = feetRow - 1.5;
	const sheet = blank(W * n, H * 8);
	const place = (img, dx, dy, col, row) => { const fr = blank(W, H); blit(fr, img, Math.round(ax - centreX(img) + dx), feetRow - img.h + 1 + dy); return fr; };
	for (let r = 0; r < 8; r++) {
		const src = r < ROWS ? r : 8 - r, flip = r >= ROWS;
		for (let i = 0; i < n; i++) {
			const f = frames[src][i % frames[src].length];
			let fr = place(f.img, f.dx, f.dy);
			if (flip) fr = mirror(fr);
			blit(sheet, fr, i * W, r * H);
		}
	}
	return { sheet, a: { w: W, h: H, n, r: 8, d: durations, ax, ay } };
}

// ------------------------------------------------------------------ 7. animations made in code
const squash = (img, ky, kx = 1) => resize(img, Math.round(img.w * kx), Math.round(img.h * ky));
export function codeAnims(idle) {
	// idle[row][0] is the base pose of each direction
	const base = idle.map((row) => row[0].img);
	const Charge = base.map((b) => [1, 0.95, 0.9, 0.88, 0.9, 0.95, 1, 1.04, 1.04, 1].map((k) => ({ img: squash(b, k, 2 - k), dx: 0, dy: 0 })));
	const Hurt = base.map((b, r) => [{ img: squash(b, 0.94, 1.04), dx: -VEC[r][0] * 2, dy: -VEC[r][1] * 2 }, { img: b, dx: -VEC[r][0], dy: -VEC[r][1] }]);
	const Faint = base.map((b, r) => [{ img: b, dx: -VEC[r][0], dy: -VEC[r][1] }, { img: squash(b, 0.8, 1.04), dx: 0, dy: 0 }, { img: squash(b, 0.58, 1.12), dx: 0, dy: 0 }, { img: squash(b, 0.45, 1.18), dx: 0, dy: 0 }]);
	return { Charge: { frames: Charge, d: [2, 2, 2, 2, 2, 2, 2, 2, 2, 2] }, Hurt: { frames: Hurt, d: [2, 8] }, Faint: { frames: Faint, d: [8, 12, 4, 10] } };
}

export const DURATIONS = { Idle: [20, 12, 20, 12], Walk: [8, 10, 8, 10], Attack: [4, 4, 8, 10], Shoot: [4, 4, 8, 8] };
// a creature's height in the real sheets, from its battle sprite's size and base stats (fit on 223 real sheets: about 4 px off on average)
export const targetHeight = (battle, bst) => { const b = battle && bbox(battle); const area = b ? Math.sqrt(b.w * b.h) : 60; return Math.max(16, Math.min(56, Math.round(1.1 * (0.044 * area + 0.036 * (bst || 400) + 6.6)))); };

// ------------------------------------------------------------------ one creature
// raws: { Idle, Walk, Attack } raw grid images (any may be missing: Walk is needed; Idle falls back to Walk's first frames)
// flips: { Idle|Walk|Attack: [rows] } — side rows (1 DownRight, 2 Right, 3 UpRight) the model drew facing LEFT, turned round
// before the left-hand rows are mirrored from them (packSet's facing check finds them; the owner, 2026-12-18: Aurumoth's were)
export function packCreature({ raws, battle = null, battleBack = null, height = 24, cols = 4, flips = null, detail = false, cut = 0, cover = 0.5 }) {
	const report = { warnings: [] };
	const grids = {};
	// (one cut for the creature: a green tail found in one drawing is kept in all three)
	const all3 = Object.values(raws).filter(Boolean), cuts = all3.map((img) => keyCut(keyHist(img))), use = cut || Math.min(100, ...cuts);
	for (const [k, img] of Object.entries(raws)) if (img) grids[k] = cells(img, cols, ROWS, use);
	report.cut = use;
	if (!grids.Walk) throw new Error('no Walk grid');
	// (an empty cell borrows its row's neighbour; an empty row fails that animation)
	for (const [k, g] of Object.entries(grids)) {
		g.forEach((row, r) => {
			const got = row.filter(Boolean).length;
			if (got < cols) report.warnings.push(`${k} ${DIRS[r]}: ${got} of ${cols} frames`);
			if (!got) { report.warnings.push(`${k} ${DIRS[r]}: an empty row`); return; }
			for (let c = 0; c < cols; c++) if (!row[c]) row[c] = row[(c + cols - 1) % cols] || row.find(Boolean);
		});
		if (g.some((row) => !row.some(Boolean))) { delete grids[k]; report.warnings.push(`${k}: dropped`); }
	}
	if (!grids.Walk) throw new Error('the Walk grid has an empty row');
	// 3. one scale for the whole creature: the height of the Down and Right walk frames
	const ref = (g) => median([0, 2].flatMap((r) => g[r].map((c) => c.img.h)));
	const block = blockSize(grids.Walk.flat().map((c) => c.img));
	const nativeH = ref(grids.Walk) / block;
	const H = detail ? height : Math.abs(nativeH - height) <= height * 0.25 ? nativeH : height;   // (detail: exactly PMD's height)
	// (both battle sprites: the back's own colours are the back views')
	const vpal = detail && battle ? salientPalette(battleBack ? { d: Uint8ClampedArray.from([...battle.d, ...battleBack.d]) } : battle) : null;
	report.block = +block.toFixed(2); report.nativeHeight = +nativeH.toFixed(1); report.height = +H.toFixed(1); report.target = height;
	const small = {};
	for (const [k, g] of Object.entries(grids)) {
		const f = ref(g) / H;
		small[k] = g.map((row) => {
			const fs = row.map((c) => ({ img: vpal ? downsampleVote(c.img, f, vpal, cover) : downsample(c.img, f), ox: (c.cx - c.cellCx) / f, oy: (c.feet - c.cellBottom) / f }));
			const mx = median(fs.map((x) => x.ox)), my = median(fs.map((x) => x.oy));
			// (Attack keeps its own sideways and vertical motion, a few pixels at most; Idle and Walk stand still on the line)
			const keep = k === 'Attack';
			return fs.map((x) => ({ img: x.img, dx: keep ? Math.max(-6, Math.min(6, Math.round(x.ox - mx))) : 0, dy: keep ? Math.max(-4, Math.min(4, Math.round(x.oy - my))) : 0 }));
		});
	}
	// (rows drawn facing the wrong way, turned round: the frame mirrored, its sideways motion with it)
	for (const [k, rows] of Object.entries(flips || {})) if (small[k]) for (const r of rows) small[k][r] = small[k][r].map((x) => ({ img: mirror(x.img), dx: -x.dx, dy: x.dy }));
	report.flipped = flips ? Object.fromEntries(Object.entries(flips).filter(([, v]) => v.length)) : {};
	// 4. one palette for every frame
	const all = Object.values(small).flatMap((g) => g.flat().map((x) => x.img));
	const pal = vpal || paletteOf(all, battle);
	const dark = pal[0];
	for (const g of Object.values(small)) for (const row of g) for (const x of row) x.img = outline(mapTo(x.img, pal), dark);
	report.palette = pal.length;
	// 5-7. the sheets
	const anims = {};
	anims.Walk = { frames: small.Walk, d: DURATIONS.Walk };
	anims.Idle = small.Idle ? { frames: small.Idle, d: DURATIONS.Idle } : { frames: small.Walk.map((row) => [row[0], row[0], row[0], row[0]]), d: DURATIONS.Idle };
	if (!small.Idle) report.warnings.push('Idle: made from Walk');
	const atk = small.Attack || small.Walk;
	if (!small.Attack) report.warnings.push('Attack: made from Walk');
	anims.Attack = { frames: atk, d: DURATIONS.Attack };
	anims.Shoot = { frames: atk, d: DURATIONS.Shoot };
	Object.assign(anims, codeAnims(anims.Idle.frames));
	const sheets = {}, a = {};
	for (const k of ['Idle', 'Walk', 'Attack', 'Shoot', 'Charge', 'Hurt', 'Faint']) {
		const fr = anims[k].frames.map((row) => row.slice(0, anims[k].d.length));
		const s = sheetOf(fr, anims[k].d);
		sheets[k] = s.sheet; a[k] = s.a;
	}
	const meta = { s: H < 24 ? 0 : H < 40 ? 1 : 2, a };
	report.colours = coloursOf(sheets.Walk);
	return { sheets, meta, report };
}

// ------------------------------------------------------------------ the CLI
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
export function speciesByNum() {
	const B = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data/species_battle.json'), 'utf8'));
	// (a number's regional or other forms share it: the base form, the one with no "-Form" in its name, wins)
	const m = new Map(); for (const v of Object.values(B)) if (v && v.num) { const o = m.get(v.num); if (!o || (/-/.test(o.name) && !/-/.test(v.name))) m.set(v.num, v); } return m;
}
// Which side rows of each model-drawn animation face LEFT. Every frame of DownRight, Right and UpRight is asked of `facing`
// (one frame alone is wrong about 1 time in 10), and `decide` turns a row's answers into 'left' (turn it), 'right' (leave
// it) or null: the answers disagree, so the row is left as drawn and named in `unsure` for the owner to look at.
// { flips: { Walk: [2] }, seen: { Walk: ['RRRR', 'LLLL', 'RR?R'] }, unsure: ['Walk UpRight'] }
const DIR_NAMES = ['Down', 'DownRight', 'Right', 'UpRight', 'Up'];
// The rule, chosen on 30 real sheets (each side row as drawn and mirrored, 4 frames asked; tools/sprites/facing.mjs --validate):
// one frame alone was right 146/180; a row's own majority 157/180, the three-quarter BACK row worst (its face is hidden: 45/60).
// So the Right row (else DownRight) is the anchor, only when its frames all but agree (ahead by 3 or more), and every side
// row takes the anchor's answer, unless its own frames say the other way at least 3 to 0: then that row is left as drawn and
// flagged. No anchor: all three flagged, nothing turned. With the answers given room to think (maxOutputTokens 4000; at 400
// many were cut off), 171/180 right, 9 flagged (7 of 60 sheets), 0 wrong. A looser anchor (a plain majority) turned rows wrongly.
const tally = (v) => [v.filter((x) => x === 'left').length, v.filter((x) => x === 'right').length];
const ahead3 = (v) => { const [l, r] = tally(v); return l - r >= 3 ? 'left' : r - l >= 3 ? 'right' : null; };
const strongly = (v) => { const [l, r] = tally(v); return l >= 3 && !r ? 'left' : r >= 3 && !l ? 'right' : null; };
export function decideRows(votes) {   // votes: { 1: [...], 2: [...], 3: [...] } -> [d1, d2, d3], each 'left' | 'right' | null
	const anchor = ahead3(votes[2]) ?? ahead3(votes[1]);
	return [1, 2, 3].map((r) => { if (!anchor) return null; const own = strongly(votes[r]); return own && own !== anchor ? null : anchor; });
}
export async function facingFlips(out, raws, facing) {
	const flips = {}, seen = {}, unsure = [];
	for (const k of ['Idle', 'Walk', 'Attack']) {
		if (!raws[k] || !out.sheets[k]) continue;
		const a = out.meta.a[k], votes = {}; flips[k] = []; seen[k] = [];
		// (an animation's questions all at once: about 12, each a second or more)
		await Promise.all([1, 2, 3].map(async (r) => {
			votes[r] = await Promise.all(Array.from({ length: a.n || 1 }, (_, c) => facing(crop(out.sheets[k], c * a.w, r * a.h, a.w, a.h))));
		}));
		for (const r of [1, 2, 3]) seen[k].push(votes[r].map((x) => (x === 'left' ? 'L' : x === 'right' ? 'R' : '?')).join(''));
		decideRows(votes).forEach((d, i) => { if (d === 'left') flips[k].push(i + 1); else if (d == null) unsure.push(`${k} ${DIR_NAMES[i + 1]}`); });
	}
	return { flips, seen, unsure };
}
// facing: an async (frame) => 'left' | 'right' | null (facing.mjs facingOf). Given, each model-drawn animation's side rows are
// checked once packed, and the creature is packed again with the rows that face left turned round.
// skipDone: a creature already in the set's meta, with its sheets on disk, is left as it is (a run stopped part way — the
// system once killed one for low memory — carries on without paying for its facing checks again). The meta is written
// after every creature, so a stop loses at most the one being packed.
export async function packSet(set, nums, { name, facing = null, skipDone = false } = {}) {
	if (!/^[a-z0-9_-]{1,24}$/.test(set)) throw new Error('bad set id');
	const SP = speciesByNum(), rawDir = path.join(ROOT, 'tools/sprites/raw', set), outDir = path.join(ROOT, 'spritelab/sets', set);
	const metaFile = path.join(outDir, 'meta.json');
	fs.mkdirSync(outDir, { recursive: true });
	const meta = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {};
	const reports = {};
	for (const num of nums) {
		const sp = SP.get(num), dir = path.join(rawDir, String(num));
		if (!sp) { reports[num] = { error: 'no such species' }; continue; }
		if (skipDone && meta[num] && fs.existsSync(path.join(outDir, String(num), 'Walk.png'))) { reports[num] = { name: sp.name, skipped: true }; continue; }
		const raw = (k) => { const f = path.join(dir, k + '.png'); return fs.existsSync(f) ? readPng(f) : null; };
		const battleFile = path.join(ROOT, 'overworld/data/pokemon', sp.sprite);
		const battle = fs.existsSync(battleFile) ? readPng(battleFile) : null;
		const bst = Object.values(sp.baseStats || {}).reduce((a, b) => a + b, 0);
		try {
			const raws = { Idle: raw('idle'), Walk: raw('walk'), Attack: raw('attack') }, height = targetHeight(battle, bst);
			let out = packCreature({ raws, battle, height });
			if (facing) {
				const { flips, seen, unsure } = await facingFlips(out, raws, facing);
				if (Object.values(flips).some((v) => v.length)) out = packCreature({ raws, battle, height, flips });
				out.report.facing = seen;
				for (const u of unsure) out.report.warnings.push(`${u}: facing unclear, check it`);
				// (in the set's meta too, so Sprite Lab shows them beside the sheet)
				if (unsure.length) out.meta.check = unsure;
				if (Object.keys(out.report.flipped || {}).length) out.meta.turned = out.report.flipped;
			}
			const cd = path.join(outDir, String(num)); fs.mkdirSync(cd, { recursive: true });
			for (const [k, img] of Object.entries(out.sheets)) writePng(path.join(cd, k + '.png'), img);
			meta[num] = out.meta; reports[num] = { name: sp.name, ...out.report };
			fs.writeFileSync(metaFile, JSON.stringify(meta));
		} catch (e) { reports[num] = { name: sp.name, error: String(e.message || e) }; }
	}
	fs.writeFileSync(metaFile, JSON.stringify(meta));
	const setsFile = path.join(ROOT, 'spritelab/sets.json'), sets = fs.existsSync(setsFile) ? JSON.parse(fs.readFileSync(setsFile, 'utf8')) : [];
	if (!sets.some((s) => s.id === set)) { sets.push({ id: set, name: name || set, base: `/spritelab/sets/${set}/`, meta: `/spritelab/sets/${set}/meta.json` }); fs.writeFileSync(setsFile, JSON.stringify(sets, null, '\t') + '\n'); }
	return reports;
}

// (in a function, not awaited at the top: facing.mjs imports this module, so it must finish loading first)
async function cli() {
	const arg = (k) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
	const set = arg('set'); if (!set) { console.log('usage: node tools/sprites/pack.mjs --set <id> [--nums 58,-153] [--name "Shown name"] [--check-facing]'); process.exit(1); }
	const nums = arg('nums') ? arg('nums').split(',').map(Number) : fs.readdirSync(path.join(ROOT, 'tools/sprites/raw', set)).filter((d) => /^-?\d+$/.test(d)).map(Number);
	const facing = process.argv.includes('--check-facing') ? (await import('./facing.mjs')).facingOf : null;
	const r = await packSet(set, nums, { name: arg('name'), facing });
	for (const [n, x] of Object.entries(r)) console.log(n.padStart(5), (x.name || '').padEnd(12), x.error ? 'ERROR ' + x.error : `h ${x.height} (target ${x.target}, native ${x.nativeHeight}, block ${x.block}) colours ${x.colours.n}${x.flipped && Object.keys(x.flipped).length ? ' turned ' + JSON.stringify(x.flipped) : ''}${x.facing ? ' facing ' + JSON.stringify(x.facing) : ''}${x.warnings.length ? '  ! ' + x.warnings.join('; ') : ''}`);
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) cli();
