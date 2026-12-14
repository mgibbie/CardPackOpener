// pokespire/js/stagelight.js — M2: LIGHT (Plans/POKESPIRE_MAX_PLAN.md; owner, 2026-12-14: "Start building M2").
//
// M1 made the forest's scene a space. Here the space is LIT: there is a sun or a moon somewhere in its sky by the
// hour of the run, and everything answers to it.
//   - the lands are lit from the sun's side: each shape is a little brighter where it faces the sun, darker where it
//     faces away, with a thin bright edge on the sun's side (worked out from the sheet's own pixels: no new art);
//   - everything takes the hour's colour: white by day, warm at dusk, cold and dark at night, rose at dawn; the ground
//     is brighter toward the sun; the sky glows where the sun stands, and the sun or the moon is in it;
//   - a Pokemon standing on the ground throws a shadow away from the sun: short by day, long at dusk and dawn;
//   - shafts of light fall through the forest, and mist lies on the ground at the cool hours.
//
// THE RULE ON HARDWARE holds: every lit sheet is worked out ONCE, when the scene is painted, and after that it is an
// ordinary picture. Nothing here adds a pass over the screen. What moves (shafts, mist) is a handful of flat quads.
//
// This file is the part with no graphics in it: the hours, and the arithmetic on pixels. stage3d.js builds with it.
// The same lighting of a shape from its own pixels is what M3 will use on the Pokemon themselves.

const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const toHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mixHex = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); };
/** One colour multiplied by another (what a white thing looks like in coloured light). */
export const tintHex = (a, b) => { const x = hex(a), y = hex(b); return toHex((x[0] * y[0]) / 255, (x[1] * y[1]) / 255, (x[2] * y[2]) / 255); };

/**
 * The light of each hour.
 *   sunX   where the sun (or moon) stands across the sky: -1 far left, 1 far right. Kept between the two sides of a
 *          fight (-0.4 to 0.4), so it is never behind a Pokemon or its name
 *   sunY   how high: 0 on the horizon, 1 at the top of the sky
 *   col    the colour of its light; amb: what everything is multiplied by (the hour's colour)
 *   sky    what the sky is multiplied by; glow: how strongly the sky glows toward the horizon in the light's colour
 *   side   how much brighter the sun's side of a shape is, and darker the other; rim: the bright edge
 *   shadow { len: a shadow's length in heights of what throws it; alpha: how dark }
 *   shafts how bright the shafts of light are (0: none); mist: how thick the ground mist is
 *   disc   the sun or moon itself: { size (pixels across), col, halo (how far its glow reaches) }, or null when it is
 *          too high to be in the picture
 */
export const LIGHTS = Object.freeze({
	day: { sunX: -0.4, sunY: 1.4, col: '#fff4d8', amb: '#ffffff', sky: '#ffffff', glow: 0, side: 0.12, rim: 0.2, shadow: { len: 0.5, alpha: 0.24 }, shafts: 0.07, mist: 0.05, disc: null },
	dusk: { sunX: 0.34, sunY: 0.13, col: '#ffb060', amb: '#f2c6a2', sky: '#f4b890', glow: 0.5, side: 0.2, rim: 0.42, shadow: { len: 1.7, alpha: 0.32 }, shafts: 0.11, mist: 0.14, disc: { size: 22, col: '#ffe0a0', halo: 46 } },
	night: { sunX: -0.2, sunY: 0.66, col: '#b4c8ff', amb: '#56669e', sky: '#3a4478', glow: 0.14, side: 0.14, rim: 0.34, shadow: { len: 0.9, alpha: 0.26 }, shafts: 0, mist: 0.2, disc: { size: 16, col: '#f4f6ff', halo: 30 } },
	dawn: { sunX: -0.34, sunY: 0.1, col: '#ffc4d4', amb: '#f4dce2', sky: '#f6d4dc', glow: 0.42, side: 0.16, rim: 0.34, shadow: { len: 1.5, alpha: 0.26 }, shafts: 0.09, mist: 0.22, disc: { size: 20, col: '#fff0e0', halo: 40 } },
});
export const lightFor = (hour) => (Object.prototype.hasOwnProperty.call(LIGHTS, hour) ? LIGHTS[hour] : LIGHTS.day);
/** The lands whose trees or roof break the light into shafts. */
export const SHAFT_LANDS = Object.freeze(['forest', 'rainforest', 'cave']);

/**
 * A sheet LIT FROM ONE SIDE, worked out from its own pixels. Each solid run of pixels along a row is taken as one
 * rounded thing: the end of the run toward the sun is brightened toward the light's colour and the other end darkened;
 * the last pixel on the sun's side, and any pixel with nothing over it, gets the bright edge.
 * data: RGBA bytes (changed in place); w, h; L: a light; k: how much of L.side and L.rim to use (a far land takes less).
 */
export function lightPixels(data, w, h, L, k = 1) {
	const lc = hex(L.col), side = L.side * k, rim = L.rim * k, fromLeft = L.sunX < 0, high = Math.max(0, Math.min(1, L.sunY));
	const solid = (i) => data[i * 4 + 3] > 40;
	for (let y = 0; y < h; y++) {
		let x = 0;
		while (x < w) {
			if (!solid(y * w + x)) { x++; continue; }
			let e = x; while (e + 1 < w && solid(y * w + e + 1)) e++;
			const n = e - x + 1;
			for (let i = x; i <= e; i++) {
				const p = (y * w + i) * 4, u = n > 1 ? (i - x) / (n - 1) : 0.5, s = (fromLeft ? 0.5 - u : u - 0.5) * 2;   // (1 at the sun's end of the run, -1 at the other)
				const edge = n >= 3 && (fromLeft ? i === x : i === e), top = y === 0 || !solid((y - 1) * w + i);
				for (let c = 0; c < 3; c++) {
					let v = data[p + c];
					if (s > 0) v += (lc[c] - v) * side * s; else v *= 1 + side * 0.9 * s;
					if (edge) v += (lc[c] - v) * rim;
					else if (top) v += (lc[c] - v) * rim * 0.5 * (0.4 + 0.6 * high);
					data[p + c] = v;
				}
			}
			x = e + 1;
		}
	}
	return data;
}
/** A sheet lit (see lightPixels), as a new canvas; the sheet itself is left alone. */
export function litSheet(src, doc, L, k = 1) {
	const out = doc.createElement('canvas'); out.width = src.width; out.height = src.height;
	const g = out.getContext('2d'); if (!g) return src;
	g.drawImage(src, 0, 0);
	const im = g.getImageData(0, 0, out.width, out.height);
	lightPixels(im.data, out.width, out.height, L, k);
	g.putImageData(im, 0, 0);
	return out;
}
/** What throws a shadow, as the shadow: the same shape, all black, a little soft at its edges. data is changed in place. */
export function shadePixels(data, w, h) {
	const a = new Float32Array(w * h);
	for (let i = 0; i < w * h; i++) a[i] = data[i * 4 + 3] > 40 ? 1 : 0;
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
		let s = 0, n = 0;
		for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const yy = y + dy, xx = x + dx; if (yy >= 0 && yy < h && xx >= 0 && xx < w) { s += a[yy * w + xx]; n++; } }
		const p = (y * w + x) * 4; data[p] = 0; data[p + 1] = 0; data[p + 2] = 0; data[p + 3] = Math.round((s / n) * 255);
	}
	return data;
}
/**
 * Where a shadow lies on the ground. A thing `height` tall stands with its feet on the line from (x - half, z) to
 * (x + half, z) (z is negative: away from the camera). Its shadow runs away from the sun (to the side) and toward
 * the camera, `L.shadow.len` heights long. -> the four corners [footLeft, footRight, tipLeft, tipRight] as [x, z],
 * the tip kept short of the camera (`stop`).
 */
export function shadowCorners(x, z, half, height, L, stop = -24) {
	const len = height * L.shadow.len, sx = -L.sunX * len, sz = 0.9 * len, tz = Math.min(stop, z + sz), k = sz > 0 ? (tz - z) / sz : 0;
	return [[x - half, z], [x + half, z], [x - half + sx * k, tz], [x + half + sx * k, tz]];
}
/** Where the sun or moon is in a picture w wide whose horizon is at row g: { x, y }. */
export const discAt = (L, w, g) => ({ x: Math.round(w * (0.5 + 0.42 * L.sunX)), y: Math.round(g - L.sunY * g * 0.86) });
