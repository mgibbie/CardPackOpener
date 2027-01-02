// shrink.mjs — a raw drawing's cell made small without losing what makes it readable (2026-12-31). pack.mjs's own shrink blackens the
// outermost pixel of what is left, so a limb 2 px wide became a black stick, a thin one fell into loose dots, and a small eye went.
//
// Here the drawing is read as three things, each shrunk its own way:
//   FILL    the creature inside its drawn outline. Shrunk by how much of a pixel it covers; a part thinner than a pixel (an arm, a
//           stalk) is followed along its middle instead, so it stays one unbroken line.
//   OUTLINE black, drawn AROUND the small fill, never over it: an arm 1 px wide gets a colour and two black sides.
//   LINES   dark strokes inside, and things that are all dark (feelers, whiskers): followed along their middle too.
// The colours come from the drawing itself (the battle sprite's palette turned Butterfree's purple body blue), small bright ones counted
// for more. Each cell is tried at 16 sub-pixel positions, and the one that looks most like the drawing is kept.
import { blank } from './png.mjs';

const at = (img, x, y) => (y * img.w + x) * 4;
const lum = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
// OKLab: equal steps look equally different
const lin = Float64Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
export function lab(c) {
	const r = lin[Math.round(c[0])], g = lin[Math.round(c[1])], b = lin[Math.round(c[2])];
	const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
	return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
const d2 = (a, b) => (a[0] - b[0]) ** 2 + 1.6 * ((a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);   // (hue counts a little more than light)

/** How far inside the mask each pixel is (chamfer distance, in pixels; 0 outside). */
export function depth(mask, w, h) {
	const d = new Float32Array(w * h), g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x]), Q = Math.SQRT2;
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) d[y * w + x] = Math.min(g(x - 1, y) + 1, g(x, y - 1) + 1, g(x - 1, y - 1) + Q, g(x + 1, y - 1) + Q);
	for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) if (mask[y * w + x]) d[y * w + x] = Math.min(d[y * w + x], g(x + 1, y) + 1, g(x, y + 1) + 1, g(x + 1, y + 1) + Q, g(x - 1, y + 1) + Q);
	return d;
}
/** The parts of the mask thinner than 2r: what is lost when a disc of radius r is rolled round inside it. */
function thinParts(mask, w, h, r) {
	const d = depth(mask, w, h), core = new Uint8Array(w * h); for (let i = 0; i < core.length; i++) core[i] = d[i] >= r ? 0 : 1;
	const far = depth(core, w, h), out = new Uint8Array(w * h); for (let i = 0; i < out.length; i++) out[i] = mask[i] && core[i] && far[i] > r ? 1 : 0;
	return out;
}

/** The creature's palette, from its cells: black and up to max-1 colours. Weighted k-means, a colour's weight growing slower than
 *  its area, so an eye's red is not drowned by a body's brown. */
export function paletteFrom(imgs, max = 15, { dark = 50, power = 0.55 } = {}) {
	const bins = new Map();
	for (const img of imgs) {
		const m = new Uint8Array(img.w * img.h); for (let i = 0; i < m.length; i++) m[i] = img.d[i * 4 + 3] ? 1 : 0;
		const d = depth(m, img.w, img.h);
		for (let i = 0; i < m.length; i++) { if (d[i] < 3) continue; const r = img.d[i * 4], g = img.d[i * 4 + 1], b = img.d[i * 4 + 2], k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3), q = bins.get(k) || [0, 0, 0, 0]; q[0]++; q[1] += r; q[2] += g; q[3] += b; bins.set(k, q); }
	}
	const tot = [...bins.values()].reduce((s, q) => s + q[0], 0);
	const pts = [...bins.values()].filter((q) => q[0] > tot * 0.00015).map((q) => { const c = [q[1] / q[0], q[2] / q[0], q[3] / q[0]]; return { c, n: q[0], w: (q[0] / tot) ** power, l: lab(c) }; }).filter((p) => lum(p.c) >= dark);
	if (!pts.length) return [[0, 0, 0]];
	const mid = [pts.reduce((a, b) => (b.n > a.n ? b : a)).l];
	while (mid.length < max - 1) { let best = null, bv = 0; for (const p of pts) { const v = Math.min(...mid.map((m) => d2(m, p.l))) * p.w; if (v > bv) { bv = v; best = p; } } if (!best || Math.min(...mid.map((m) => d2(m, best.l))) < 0.0012) break; mid.push(best.l); }
	let out = mid.map(() => [0, 0, 0]);
	for (let it = 0; it < 12; it++) {
		const s = mid.map(() => [0, 0, 0, 0, 0, 0, 0]);
		for (const p of pts) { let j = 0, bd = Infinity; mid.forEach((m, k) => { const v = d2(m, p.l); if (v < bd) { bd = v; j = k; } }); const q = s[j]; q[0] += p.w; for (let k = 0; k < 3; k++) { q[1 + k] += p.l[k] * p.w; q[4 + k] += p.c[k] * p.w; } }
		s.forEach((q, j) => { if (q[0]) { mid[j] = [q[1] / q[0], q[2] / q[0], q[3] / q[0]]; out[j] = [q[4] / q[0], q[5] / q[0], q[6] / q[0]].map(Math.round); } });
	}
	return [[0, 0, 0], ...out.sort((a, b) => lum(a) - lum(b))];
}

/** A cell read once: which palette colour each pixel is nearest to, what is fill, what is a thin part, what is a dark stroke. */
export function readCell(img, f, pal, { dark = 50, rim = 0.45 } = {}) {
	const { w, h } = img, n = w * h, idx = new Int16Array(n).fill(-1), solid = new Uint8Array(n), near = new Map(), L = pal.map(lab);
	for (let i = 0; i < n; i++) {
		if (!img.d[i * 4 + 3]) continue; solid[i] = 1;
		const k = (img.d[i * 4] << 16) | (img.d[i * 4 + 1] << 8) | img.d[i * 4 + 2]; let j = near.get(k);
		if (j === undefined) { const c = [k >> 16, (k >> 8) & 255, k & 255]; if (lum(c) < dark) j = 0; else { const l = lab(c); let bd = Infinity; for (let q = 1; q < L.length; q++) { const v = d2(l, L[q]); if (v < bd) { bd = v; j = q; } } j = j ?? 0; } near.set(k, j); }
		idx[i] = j;
	}
	const inside = depth(solid, w, h), fill = new Uint8Array(n), ink = new Uint8Array(n);
	// (the drawn outline: dark and near the edge, or joined to the edge by dark no deeper than a pixel of the small picture)
	for (let i = 0; i < n; i++) if (solid[i]) { if (idx[i] !== 0) fill[i] = inside[i] > 1.5 ? 1 : 0; else ink[i] = 1; if (idx[i] === 0 && inside[i] > f * rim + 2) fill[i] = 1; }
	return { w, h, f, idx, solid, fill, ink, thinFill: thinParts(fill, w, h, f * 0.42), thinSolid: thinParts(solid, w, h, f * 0.5), thinInk: thinParts(ink, w, h, f * 0.6) };
}

// how much of each small pixel a mask covers, with the cell's left top corner at (ox, oy) of a small pixel
function cover(mask, c, tw, th, ox, oy) {
	const o = new Float32Array(tw * th), f = c.f, a = 1 / (f * f);
	for (let y = 0; y < c.h; y++) { const ty = Math.floor(y / f + oy); for (let x = 0; x < c.w; x++) if (mask[y * c.w + x]) o[ty * tw + Math.floor(x / f + ox)] += a; }
	return o;
}
// along the middle of a thin part: covered more than the pixels either side of it, across or up and down
const ridge = (o, tw, th, x, y, min) => { const v = o[y * tw + x]; if (v < min) return false; const g = (X, Y) => (X < 0 || Y < 0 || X >= tw || Y >= th ? 0 : o[Y * tw + X]); return (v >= g(x - 1, y) && v > g(x + 1, y)) || (v >= g(x, y - 1) && v > g(x, y + 1)); };

/** One cell at one sub-pixel position. -> { img, err } (err: how unlike the drawing it is) */
function shrinkAt(c, pal, ox, oy, o) {
	const tw = Math.ceil(c.w / c.f + ox) + 2, th = Math.ceil(c.h / c.f + oy) + 2, W = tw + 2, H = th + 2, N = W * H, sx = ox + 1, sy = oy + 1, f = c.f;
	const F = cover(c.fill, c, W, H, sx, sy), TF = cover(c.thinFill, c, W, H, sx, sy), TS = cover(c.thinSolid, c, W, H, sx, sy), K = cover(c.ink, c, W, H, sx, sy), TK = cover(c.thinInk, c, W, H, sx, sy);
	const P = pal.length, votes = new Float32Array(N * P);
	for (let y = 0; y < c.h; y++) { const ty = Math.floor(y / f + sy), v = Math.abs((y / f + sy) % 1 - 0.5); for (let x = 0; x < c.w; x++) { const i = y * c.w + x; if (c.idx[i] < 0) continue; const u = Math.abs((x / f + sx) % 1 - 0.5); votes[(ty * W + Math.floor(x / f + sx)) * P + c.idx[i]] += 1.5 - u - v; } }
	const res = new Int16Array(N).fill(-1), body = new Uint8Array(N);
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (F[i] >= o.cover || (TF[i] > F[i] * 0.5 && ridge(TF, W, H, x, y, o.thin))) body[i] = 1; }
	for (let i = 0; i < N; i++) {
		if (!body[i]) continue;
		let top = -1, tn = 0, sum = 0; for (let j = 0; j < P; j++) { const v = votes[i * P + j]; sum += v; if (j && v > tn) { tn = v; top = j; } }
		// (a small bright or pale colour beside a dull one wins its pixel with a third of it: an eye's white, a gem)
		const s = (q) => Math.max(...q) - Math.min(...q);
		if (top > 0) for (let j = 1; j < P; j++) if (j !== top && votes[i * P + j] > sum * o.salient && (s(pal[j]) > s(pal[top]) + 90 || lum(pal[j]) > lum(pal[top]) + 95)) { top = j; break; }
		const x = i % W, y = (i / W) | 0, inner = body[i - 1] && body[i + 1] && body[i - W] && body[i + W], ink = votes[i * P];
		if (ink > sum * (inner ? o.ink : 0.62) || (inner && ridge(TK, W, H, x, y, o.line) && ink > sum * 0.26)) top = 0;
		// (a light in a dark body, a red eye in a black face: for the creatures that have one)
		if (top === 0 && o.glow && inner) for (let j = 1, g = o.glow; j < P; j++) if (votes[i * P + j] > sum * g && s(pal[j]) > 110) { top = j; g = votes[i * P + j] / sum; }
		res[i] = top < 0 ? 0 : top;
	}
	// the outline, round the body; then the dark thin things that stand alone
	for (let i = 0; i < N; i++) if (!body[i]) { const x = i % W; if ((x && body[i - 1]) || (x < W - 1 && body[i + 1]) || body[i - W] || body[i + W]) res[i] = 0; }
	for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (res[i] < 0 && ((TS[i] > K[i] * 0.5 && ridge(TS, W, H, x, y, o.stick)) || K[i] > 0.6)) res[i] = 0; }
	let err = 0;
	for (let y = 0; y < c.h; y += 2) for (let x = 0; x < c.w; x += 2) { const i = y * c.w + x, t = res[Math.floor(y / f + sy) * W + Math.floor(x / f + sx)], s = c.idx[i]; if (t === s) continue; if (t < 0 || s < 0) err += 0.35; else err += Math.min(0.5, Math.sqrt(d2(o.labs[t], o.labs[s]))); }
	const img = blank(W, H); for (let i = 0; i < N; i++) if (res[i] >= 0) { const q = pal[res[i]]; img.d.set([q[0], q[1], q[2], 255], i * 4); }
	return { img, err, cx: sx, cy: sy };
}
export const LOOK = Object.freeze({ cover: 0.5, thin: 0.16, stick: 0.2, salient: 0.3, ink: 0.46, line: 0.22, glow: 0 });
/** A cell at 1/f of its size. The picture comes back cut to the creature. */
export function shrink(img, f, pal, opts = {}) {
	const o = { ...LOOK, ...opts, labs: pal.map(lab) }, c = readCell(img, f, pal, o);
	let best = null; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const r = shrinkAt(c, pal, a / 4, b / 4, o); if (!best || r.err < best.err) best = r; }
	return tidy(best.img, o);
}
/** Loose bits under `bits` pixels dropped, and the picture cut to what is left. */
export function tidy(img, { bits = 5 } = {}) {
	const { w, h } = img, seen = new Uint8Array(w * h), o = blank(w, h); let x0 = w, y0 = h, x1 = -1, y1 = -1;
	const groups = [];
	for (let p = 0; p < w * h; p++) { if (seen[p] || !img.d[p * 4 + 3]) continue; const g = [p]; seen[p] = 1; for (let k = 0; k < g.length; k++) { const x = g[k] % w, y = (g[k] / w) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy, q = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || seen[q] || !img.d[q * 4 + 3]) continue; seen[q] = 1; g.push(q); } } groups.push(g); }
	for (const g of groups) { if (g.length < bits && groups.length > 1) continue; for (const p of g) { o.d.set(img.d.subarray(p * 4, p * 4 + 4), p * 4); const x = p % w, y = (p / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
	const c = blank(Math.max(1, x1 - x0 + 1), Math.max(1, y1 - y0 + 1)); for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.d.set(o.d.subarray(at(o, x + x0, y + y0), at(o, x + x0, y + y0) + 4), at(c, x, y));
	return c;
}
