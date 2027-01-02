// m3d/ground.js — MicaSurvivor 3D: what the ground is drawn WITH (the art review of 2026-12-31: two flat checker shades read
// as an empty floor under detailed sprites). Pure pixels: no three.js and no canvas, so node can test them; render.js makes
// the textures and the mesh.
//
// THE IDEA: a sheet of SHADES, not of colours. Every pixel is a multiplier of about 1, so one drawing of grass clumps, earth,
// rock or a cliff face takes the colour of whatever it is laid on: the woods' green, the Ember Crater's basalt, mud, ice.
// A route's own palette (divelight.js LOOK) needs no drawing of its own, and far away a texture fades to its plain colour.
//   * a cell is TILE pixels, so a ground pixel is as big as a sprite's pixel (render.js PX)
//   * a material is FOUR cells across and repeats: its marks cross its edges, and the repeat is 8 metres
//   * the OVER sheet is laid on top: the grass that hangs over a cliff's edge, and patches of bare earth whose edges wander
// View only: nothing here is read by the rules, and nothing here reads the run's dice.

export const TILE = 18, SPAN = 4, BIG = TILE * SPAN;   // pixels a cell, cells a material, pixels a material
export const GAIN = 1.25;                              // the sheet stores shade / GAIN (so a shade may be a little over 1)
/** Where each material lies on the SHADE sheet: its corner, in pixels. side: twice as tall as it is wide (one repeat under another), so a face may start anywhere in it. */
export const AT = { grass: [0, 0], earth: [BIG, 0], rock: [BIG * 2, 0], smooth: [BIG * 3, 0], side: [0, BIG], crag: [BIG, BIG] };
export const SHEET_W = BIG * 4, SHEET_H = BIG * 3;
/** The OVER sheet: 16 patch tiles in 2 variants (which corners are earth: 1 nw, 2 ne, 4 sw, 8 se), and under them the lip. */
export const LIP_H = 9, OVER_W = TILE * 16, OVER_H = TILE * 2 + LIP_H, LIP_Y = TILE * 2;

/** A small, steady dice: the same picture on every machine. */
export function dice(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash = (x, y, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Smooth noise, 0..1, its lattice turned 37 degrees (upright, its patches have ruled edges). */
export function noise(x, y, s = 1) {
	const u = x * 0.7986 - y * 0.6018, v = x * 0.6018 + y * 0.7986, xi = Math.floor(u), yi = Math.floor(v);
	const f = (t) => t * t * (3 - 2 * t), a = f(u - xi), b = f(v - yi);
	return (hash(xi, yi, s) * (1 - a) + hash(xi + 1, yi, s) * a) * (1 - b) + (hash(xi, yi + 1, s) * (1 - a) + hash(xi + 1, yi + 1, s) * a) * b;
}

// shades: [r, g, b] multipliers. Few of them, close together (pixel-art/scenery.md)
const S = {
	quiet: [0.94, 0.955, 0.93], blade: [0.8, 0.86, 0.8], tip: [1.16, 1.1, 0.98],
	dent: [0.9, 0.89, 0.88], stone: [1.1, 1.1, 1.12], foot: [0.78, 0.77, 0.78],
	crack: [0.74, 0.74, 0.78], lit: [1.13, 1.12, 1.1], dim: [0.88, 0.87, 0.88],
};
const plane = (w, h) => { const d = new Float32Array(w * h * 3).fill(1); return { w, h, d, put(x, y, c) { x = ((x % w) + w) % w; y = ((y % h) + h) % h; const i = (y * w + x) * 3; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } }; };
/** Long quiet patches, a shade darker: blobs that cross the edges and come back. */
function patches(p, r, n, c, min = 7, max = 13) {
	for (let k = 0; k < n; k++) {
		const cx = r() * p.w, cy = r() * p.h, rx = min + r() * (max - min), ry = rx * (0.45 + r() * 0.3), wob = r() * 6.28;
		for (let y = -Math.ceil(ry) - 2; y <= ry + 2; y++) for (let x = -Math.ceil(rx) - 2; x <= rx + 2; x++) { const a = Math.atan2(y, x), e = 1 + 0.16 * Math.sin(a * 3 + wob) + 0.09 * Math.sin(a * 5 - wob); if ((x / rx) ** 2 + (y / ry) ** 2 <= e * e) p.put(Math.round(cx + x), Math.round(cy + y), c); }
	}
}
/** Marks on a loose grid, moved about inside each square; some squares stay empty. */
function marks(p, r, step, keep, draw) {
	for (let y = 0; y < p.h; y += step) for (let x = 0; x < p.w; x += step) { if (r() > keep) continue; draw(Math.round(x + 1 + r() * (step - 3)), Math.round(y + 1 + r() * (step - 3)), r()); }
}
function grass() {
	const p = plane(BIG, BIG), r = dice(11);
	patches(p, r, 9, S.quiet);
	marks(p, r, 9, 0.62, (x, y, k) => {   // a tuft: two or three blades from one foot, the tips lit
		p.put(x, y, S.blade); p.put(x + 1, y, S.blade); p.put(x + 2, y, S.blade); p.put(x, y - 1, S.blade); p.put(x + 2, y - 1, S.blade); p.put(x - 1, y - 2, S.tip); p.put(x + 3, y - 2, S.tip);
		if (k > 0.5) { p.put(x + 1, y - 1, S.blade); p.put(x + 1, y - 2, S.blade); p.put(x + 1, y - 3, S.tip); }
	});
	return p;
}
function pebble(p, x, y, w) { for (let i = 0; i < w; i++) { p.put(x + i, y, S.stone); p.put(x + i, y + 1, i === 0 ? S.dent : S.stone); p.put(x + i, y + 2, S.foot); } }
function earth() {
	const p = plane(BIG, BIG), r = dice(23);
	patches(p, r, 8, S.dent.map((v) => v + 0.05), 6, 12);
	marks(p, r, 12, 0.6, (x, y, k) => { if (k < 0.3) pebble(p, x, y, 2 + (k < 0.15 ? 1 : 0)); else { const n = 3 + Math.round(k * 3); for (let i = 0; i < n; i++) p.put(x + i, y, S.dent); for (let i = 1; i < n; i++) p.put(x + i, y + 1, S.lit); } });
	return p;
}
function crackLine(p, r, x, y, n, c) { for (let i = 0; i < n; i++) { p.put(x, y, c); if (r() < 0.45) { x += r() < 0.5 ? 1 : -1; p.put(x, y, c); } y++; } }
function rock() {
	const p = plane(BIG, BIG), r = dice(37);
	patches(p, r, 9, S.dim.map((v) => v + 0.05), 7, 13);
	marks(p, r, 18, 0.75, (x, y, k) => { if (k < 0.55) crackLine(p, r, x, y, 5 + Math.round(k * 8), S.crack); else pebble(p, x, y, 3); });
	return p;
}
function smooth() {   // ice, a bounce pad: a few slanting gleams and nothing else
	const p = plane(BIG, BIG), r = dice(41);
	marks(p, r, 18, 0.8, (x, y, k) => { const n = 4 + Math.round(k * 5); for (let i = 0; i < n; i++) { p.put(x + i, y - i, S.lit); if (k > 0.5 && i > 1) p.put(x + i + 2, y - i + 1, S.lit); } });
	return p;
}
/** A cliff's face: uneven columns whose seams wander, each a shade of its own, with short broken ledges (a lit edge over its
 *  shadow) here and there. No course runs all the way across and few seams are drawn whole: closed up, it is a brick wall. */
function face(seed, wide, ledges) {
	const p = plane(BIG, BIG), r = dice(seed), turn = (Math.PI * 2) / BIG, cols = [];
	for (let x = 0; x < BIG - wide * 0.6;) { const w = Math.round(wide * (0.6 + r() * 0.8)); cols.push({ x, a: 1 + r() * 2, b: r() * 6.28, c: 0.6 + r(), d: r() * 6.28, tone: 0.91 + ((r() * 4) | 0) * 0.04, from: r() * BIG, len: BIG * (0.25 + r() * 0.35) }); x += w; }
	cols.forEach((c, i) => { if (i && cols[i - 1].tone === c.tone) c.tone += c.tone > 1 ? -0.06 : 0.05; });
	const seam = (c, y) => Math.round(c.x + c.a * Math.sin(y * turn + c.b) + c.c * Math.sin(y * turn * 3 + c.d));
	for (let y = 0; y < BIG; y++) cols.forEach((c, i) => {
		const next = cols[(i + 1) % cols.length], x0 = seam(c, y), x1 = seam(next, y) + (i === cols.length - 1 ? BIG : 0), t = [c.tone, c.tone * 0.99, c.tone * 0.99];
		for (let x = x0; x < x1; x++) p.put(x, y, t);
		const in_ = (((y - c.from) % BIG) + BIG) % BIG;
		if (in_ < c.len) { p.put(x0, y, S.crack); p.put(x0 + 1, y, S.lit); }   // (the part of the seam that shows: a crack, and the edge beside it catching the light)
	});
	for (let k = 0; k < ledges; k++) {   // spread down the face, a few pixels off a ruled order
		const y = Math.round((k + 0.2 + r() * 0.6) * BIG / ledges), x = Math.round(r() * BIG), n = 7 + Math.round(r() * 12), bend = 2 + Math.round(r() * (n - 4)), step = r() < 0.5 ? 1 : -1;
		for (let i = 0; i < n; i++) { const v = y + (i >= bend ? step : 0); p.put(x + i, v, S.lit); p.put(x + i, v + 1, S.foot); if (i > 1 && i < n - 2) p.put(x + i, v + 2, S.dim); }
	}
	return p;
}
let SHEET = null;
/** The SHADE sheet: { w, h, data: RGBA bytes }. */
export function shadeSheet() {
	if (SHEET) return SHEET;
	const data = new Uint8ClampedArray(SHEET_W * SHEET_H * 4).fill(Math.round(255 / GAIN));
	for (let i = 3; i < data.length; i += 4) data[i] = 255;
	const lay = (p, [ox, oy], rows) => { for (let y = 0; y < rows; y++) for (let x = 0; x < p.w; x++) { const s = ((y % p.h) * p.w + x) * 3, q = ((oy + y) * SHEET_W + ox + x) * 4; for (let k = 0; k < 3; k++) data[q + k] = Math.round(p.d[s + k] * 255 / GAIN); } };
	lay(grass(), AT.grass, BIG); lay(earth(), AT.earth, BIG); lay(rock(), AT.rock, BIG); lay(smooth(), AT.smooth, BIG);
	lay(face(53, 11, 9), AT.side, BIG * 2); lay(face(67, 16, 8), AT.crag, BIG * 2);
	return (SHEET = { w: SHEET_W, h: SHEET_H, data });
}
let OVER = null;
/** The OVER sheet: patches (earth, with a dark rim where the lawn stands above it) and the lip. Clear where there is nothing. */
export function overSheet() {
	if (OVER) return OVER;
	const data = new Uint8ClampedArray(OVER_W * OVER_H * 4), e = earth();
	const put = (x, y, c) => { const q = (y * OVER_W + x) * 4; for (let k = 0; k < 3; k++) data[q + k] = Math.round(c[k] * 255 / GAIN); data[q + 3] = 255; };
	for (let v = 0; v < 2; v++) for (let m = 1; m < 16; m++) {
		const c = [m & 1, (m >> 1) & 1, (m >> 2) & 1, (m >> 3) & 1];
		// how much earth there is here: between the four corners. It wanders, but not on the tile's own border (so two tiles meet)
		const on = (x, y) => {
			const a = (x + 0.5) / TILE, b = (y + 0.5) / TILE, edge = Math.min(1, Math.min(x, y, TILE - 1 - x, TILE - 1 - y) / 3);
			return (c[0] * (1 - a) + c[1] * a) * (1 - b) + (c[2] * (1 - a) + c[3] * a) * b + (noise(x * 0.23, y * 0.23, 71 + v) - 0.5) * 0.5 * edge > 0.5;
		};
		for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
			if (!on(x, y)) continue;
			const s = (((y + v * 31) % BIG) * BIG + ((x + m * TILE) % BIG)) * 3;
			put(m * TILE + x, v * TILE + y, y > 0 && !on(x, y - 1) ? S.foot : y < TILE - 1 && !on(x, y + 1) ? S.lit : [e.d[s], e.d[s + 1], e.d[s + 2]]);
		}
	}
	// the lip: blades of uneven length hanging over an edge, four cells of it, its last row in shade
	const r = dice(97); let x = 0, n = 5;
	while (x < BIG) { const w = 1 + Math.round(r() * 2); n = Math.max(2, Math.min(LIP_H, n + Math.round(r() * 6 - 3))); for (let i = 0; i < w && x < BIG; i++, x++) for (let y = 0; y < n; y++) put(x, LIP_Y + y, y === 0 ? S.tip : y >= n - 1 ? S.blade : y === n - 2 && n > 4 ? S.quiet : [1, 1, 1]); }
	return (OVER = { w: OVER_W, h: OVER_H, data });
}

/** Which of a room's grid points are bare earth: (w + 1) x (h + 1) flags. Only where the four cells round the point are plain
 *  ground at one height, so a patch never climbs a step, a ramp, a pool or a marked floor (mud, ice, a bounce pad). */
export function earthPoints(room) {
	const W = room.w + 1, out = new Uint8Array(W * (room.h + 1)), rim = room.rimH || 8;
	for (let z = 1; z < room.h; z++) for (let x = 1; x < room.w; x++) {
		const four = [(z - 1) * room.w + x - 1, (z - 1) * room.w + x, z * room.w + x - 1, z * room.w + x], h = room.cells[four[0]];
		if (h >= rim || four.some((i) => room.cells[i] !== h || room.slopes.has(i) || (room.mats && room.mats.has(i)) || (room.water && room.water.has(i)))) continue;
		if (noise(x * 0.21, z * 0.21, 5) * 0.75 + noise(x * 0.55, z * 0.55, 9) * 0.25 > 0.58) out[z * W + x] = 1;
	}
	return out;
}
