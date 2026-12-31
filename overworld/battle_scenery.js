// battle_scenery.js: the pixel scene behind an overworld battle, one for each terrain ow_follower.js battleStageNow() names.
// Drawn in code from clusters by the rules of .claude/skills/pixel-art/scenery.md. Pure: no canvas and no DOM, so a test can
// paint one in Node. drawScene() blows it up by whole pixels and keeps it; battle.js and pvp.js call that.
//
//   paintStage({ terrain, night, w, h, floor, spots }) -> { w, h, horizon, data }     data = RGBA bytes
//     w, h    the picture, in art pixels        floor   the row where the buttons begin
//     spots   [{ x, y, rx }] where feet stand, the farthest first; rx is half the width of the ground kept calm there
//
// The horizon always lies above the farthest feet: nobody stands in the sky.

const rgb = s => (parseInt(s.slice(0, 2), 16) << 16) | (parseInt(s.slice(2, 4), 16) << 8) | parseInt(s.slice(4, 6), 16);
const ramp = str => str.split(' ').map(rgb);
const { sin, round, floor: flr, hypot, max, min, abs, atan2 } = Math;

function dice(seed) {   // mulberry32: the same terrain is the same picture every time
	const next = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
	return { f: next, n: (a, b) => a + flr(next() * (b - a)), of: a => a[flr(next() * a.length)] };
}

export const TERRAINS = ['grass', 'forest', 'cave', 'water', 'sand', 'city', 'indoor'];
const OUTSIDE = new Set(['grass', 'forest', 'water', 'sand', 'city']);

// how far above the farthest feet the ground begins, in art pixels
const RISE = 20;

export function horizonOf(floor, spots) {
	return max(14, min(round(floor * 0.5), min(...spots.map(s => s.y)) - RISE));
}

function board(o) {
	const { w, h, floor, spots } = o, hz = horizonOf(floor, spots), px = new Int32Array(w * h), R = dice(4 + TERRAINS.indexOf(o.terrain) * 97);
	const B = {
		w, h, hz, spots, R, px,
		put(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = c; },
		get: (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? px[y * w + x] : -1),
		box(x0, y0, x1, y1, c) { for (let y = max(0, y0); y < min(h, y1); y++) for (let x = max(0, x0); x < min(w, x1); x++) px[y * w + x] = c; },
		// is a mark at (x, y) out of the way of everybody's feet?
		clear: (x, y) => spots.every(s => hypot((x - s.x) / (s.rx + 9), (y - s.y) / (s.rx * 0.21 + 6)) > 1),
		// bands of ground: their upper edges by column, deeper as they come near
		bands(cols, top, wave = 1) {
			const G = floor - hz, ends = [top, hz + G * 0.18, hz + G * 0.44, hz + G * 0.78, hz + G * 1.17].slice(0, cols.length);
			const edge = ends.map((e, k) => Array.from({ length: w }, (_, x) => round(e + (k ? wave * (1 + k) * (sin(x / (17 + 9 * k) + k * 2) + 0.5 * sin(x / (7 + 2 * k) + k)) : 0))));
			const band = (x, y) => { let i = 0; while (i + 1 < cols.length && y >= edge[i + 1][x]) i++; return i; };
			for (let y = top; y < h; y++) for (let x = 0; x < w; x++) px[y * w + x] = cols[band(x, y)];
			return { edge, band, cols, near: y => min(1, max(0, (y - hz) / G)) };
		},
		// long flat strokes of the next shade, longer as they come near
		strokes(b, n, dark = 0.55) {
			for (let i = 0; i < n * w / 240; i++) {
				const y = R.n(hz + 7, h), x = R.n(0, w), k = b.band(x, y), len = 8 + R.f() * 16 * b.near(y);
				const c = b.cols[R.f() < dark ? min(b.cols.length - 1, k + 1) : max(0, k - 1)];
				for (let j = 0; j < len; j++) if (B.get(x + j, y) === b.cols[k]) B.put(x + j, y, c);
			}
		},
		// small things of three sizes by distance; rows of letters, pal(letter, band)
		marks(b, n, small, mid, big, pal) {
			const at = [];
			for (let i = 0; i < n * 12 && at.length < n * w / 240; i++) {
				const x = R.n(2, w - 6), y = R.n(hz + 9, h - 6), s = b.near(y);
				if (!B.clear(x, y) || R.f() > 0.35 + s * 0.65 || at.some(([a, c]) => abs(a - x) / 2 + abs(c - y) < 9)) continue;
				at.push([x, y]);
				B.stamp(R.of(s < 0.3 ? small : s < 0.72 ? mid : big), x, y, pal, b.band(x, y));
			}
		},
		stamp(rows, x, y, pal, k) { rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') B.put(x + i, y + j, pal(c, k)); })); },
		sky(cols, seams) {
			B.skies = new Set(cols);
			for (let y = 0; y < hz + 8; y++) for (let x = 0; x < w; x++) { let i = 0; while (i < seams.length && y >= round(seams[i] * hz)) i++; B.put(x, y, cols[i]); }
			seams.forEach((s, i) => { for (let k = 0; k < 5 * w / 240; k++) { const x = R.n(-10, w), n = R.n(8, 30), y = round(s * hz); for (let j = 0; j < n; j++) { B.put(x + j, y, cols[i]); if (j > 5 && j < n - 5) B.put(x + j, y + 1, cols[i]); } } });
		},
		// round tops of unlike sizes on one flat foot
		cloud(cx, cy, puffs, hi, lo) {
			for (let y = cy - 24; y <= cy; y++) for (let x = cx - 40; x <= cx + 40; x++) {
				if (!puffs.some(([d, r]) => (x - cx - d) ** 2 + ((y - cy + r * 0.55) * 1.25) ** 2 <= r * r + r * 0.6)) continue;
				B.put(x, y, puffs.some(([d, r]) => (x - cx - d + r * 0.25) ** 2 + ((y - cy + r * 0.85) * 1.25) ** 2 <= (r * 0.85) ** 2) ? hi : lo);
			}
		},
		clouds(hi, lo) {
			const shapes = [[[-15, 4], [-7, 7], [3, 9], [13, 6], [20, 4]], [[-10, 4], [-2, 6], [8, 7], [16, 5]], [[-14, 4], [-4, 7], [7, 5], [15, 3]], [[-8, 2], [0, 4], [8, 3]]];
			const n = max(3, round(w / 60)), up = hz > 70 ? 0.5 : 0;
			for (let i = 0; i < n; i++) B.cloud(round((i + 0.5) * w / n) + R.n(-9, 9), round(hz * (up + (1 - up) * [0.48, 0.32, 0.6, 0.7][i % 4])), shapes[(i + 1) % 4], hi, lo);
			if (up) for (let i = 0; i < 2; i++) B.cloud(round(w * (0.2 + 0.55 * i)), round(hz * (0.22 + 0.14 * i)), shapes[i], hi, lo);
		},
		// peaks: one lit side and one dark face with a single slanting seam
		peaks(step, lowest, tall, hi, lo) {
			const p = []; let x = -R.n(0, step), up = false;
			while (x < w + step * 2) { p.push([x, hz - lowest - (up ? R.f() * tall * 0.6 + tall * 0.4 : R.f() * 2)]); up = !up; x += R.n(round(step * 0.6), step + 1); }
			for (let i = 1; i < p.length; i++) {
				const [a, b] = p[i - 1], [c, d] = p[i];
				for (let xx = max(0, a); xx <= min(w - 1, c); xx++) for (let y = round(b + (d - b) * (xx - a) / (c - a)); y < hz + 6; y++)
					B.put(xx, y, d > b && xx - a > (y - b) * 0.45 + 2 * sin(y * 0.9) ? lo : hi);
			}
		},
		// a line of tree crowns, each lit from above, standing on row `base`
		crowns(base, r0, [hi, md, lo], lift = 0) {
			for (let x = -4; x < w + 6;) {
				const r = r0 + R.of([-1, 0, 0, 1]), cy = base - r - round(2 * sin(x / 19 + base) + lift);
				for (let y = cy - r; y <= base; y++) for (let xx = x - r; xx <= x + r; xx++) {
					if ((xx - x) ** 2 + (y < cy ? (y - cy) ** 2 : 0) > r * r + 1) continue;
					const k = (x - xx) * 0.5 + (cy - y);
					B.put(xx, y, k > r * 0.55 ? hi : k > -r * 0.35 ? md : lo);
				}
				x += r + R.of([2, 3, 4]);
			}
		},
		// blades of a nearer band standing up into the farther one: tufts with gaps, never a comb
		blades(b) {
			const T = [0, [[1]], [[1, 2], [2, 0, 1]], [[2, 3, 0, 1], [1, 0, 3, 1]], [[2, 4, 1, 0, 3, 1], [1, 3, 5, 2, 0, 2], [3, 1, 0, 2]]];
			for (let i = 1; i < b.cols.length; i++) for (let x = R.n(0, 6); x < w; x += R.of([3, 4, 6, 9, 15]) + i)
				R.of(T[min(4, i)]).forEach((n, k) => { for (let y = 0; y < n; y++) if (x + k < w) B.put(x + k, b.edge[i][x + k] - 1 - y, b.cols[i]); });
		},
		// where somebody stands: the calmest ground of the picture, lit on top, dark along its near edge
		pads(colsAt, wob = 1) {
			spots.forEach((s, i) => {
				const [lt, md, dk] = colsAt(i, s), { x: cx, y: cy, rx } = s, ry = max(4, rx * 0.21), th = 2 + flr(ry / 6);
				for (let y = flr(cy - ry - 1); y <= cy + ry + th + 2; y++) for (let x = flr(cx - rx - 4); x <= cx + rx + 4; x++) {
					const a = atan2((y - cy) / ry, (x - cx) / rx), k = 1 + wob * (0.035 * sin(a * 7) + 0.025 * sin(a * 13 + 1));
					if (hypot((x - cx) / rx, (y - cy) / ry) <= k) B.put(x, y, hypot((x - cx + 3) / rx, (y - cy + 1.5) / ry) < 0.82 * k ? lt : md);
					else if (y > cy - ry * 0.2 && hypot((x - cx) / rx, (y - cy - th) / ry) <= k) B.put(x, y, dk);
				}
			});
		},
	};
	return B;
}

const TUFT = { s: [['h.h', '.h.']], m: [['h..h.', '.h.hh', '.hhd.', '..d..']], l: [['...h...h', 'h..hh.h.', 'hh.hhdh.', '.hhhddhh', '.dhhdhd.', '..dddd..']] };
const STONE = { s: [['hb', 'bd']], m: [['.hb.', 'hbbd', '.dd.']], l: [['.hhb..', 'hhbbbd', 'hbbbdd', '.dddd.']] };
const farOf = (B, s) => s.y < B.hz + (max(...B.spots.map(q => q.y)) - B.hz) * 0.75 || B.spots.length === 1;

const PAINT = {
	grass(B) {
		const [G4, G3, G2, G1, G0] = ramp('9fce74 86bd60 6da851 548f45 3f763b');
		B.sky(ramp('6fb2e4 8cc6ec aad8f0 cbe8ee'), [0.2, 0.45, 0.73]);
		B.clouds(...ramp('f4f8f2 cbe0ee'));
		B.peaks(26, 5, 17, ...ramp('9dc6da 8ab6d0'));
		B.crowns(B.hz + 1, 4, ramp('8cc49a 74ae91 5f9988'));
		B.crowns(B.hz + 4, 5, ramp('8cc49a 74ae91 5f9988'), 1);
		const b = B.bands([G4, G3, G2, G1, G0], B.hz + 5);
		for (let x = 0; x < B.w; x++) for (let k = 0; k < 1 + (sin(x / 5) + sin(x / 11 + 2) > -0.2); k++) B.put(x, B.hz + 5 + k, G2);   // the shade at the wood's foot
		B.blades(b); B.strokes(b, 60);
		B.pads((i, s) => (farOf(B, s) ? [G4, G3, G1] : [G3, G2, G0]));
		B.marks(b, 26, TUFT.s, TUFT.m, TUFT.l, (c, k) => b.cols[c === 'h' ? max(0, k - 1) : min(4, k + 1)]);
	},
	// light at the back: here the far planes are the bright ones
	forest(B) {
		const { R, w, hz } = B, F = ramp('a9c97c 8fb769 749f58 5a854a 426b40');
		B.box(0, 0, w, hz + 8, rgb('dcebb4'));
		for (let x = 0; x < w; x++) for (let y = 0; y < hz + 6; y++) if (y < hz * 0.34 + 5 * sin(x / 13) + 3 * sin(x / 5)) B.put(x, y, rgb('c3dc9c'));
		const trunks = (step, tw, col, lit, foot) => { for (let x = R.n(0, step); x < w; x += R.n(round(step * 0.55), round(step * 1.5))) { const t = tw + R.n(0, 2); for (let y = 0; y < foot + 2; y++) for (let k = 0; k < t + (y > foot - 2 ? 1 : 0); k++) B.put(x + k + (y % 23 > 17 ? 1 : 0), y, k === 0 ? lit : col); } };
		trunks(11, 2, rgb('b4cf94'), rgb('c3dc9c'), hz + 2);
		B.crowns(hz + 3, 4, ramp('b4cf94 a3c388 91b47d'));
		trunks(30, 4, rgb('86a076'), rgb('9db487'), hz + 6);
		B.crowns(hz + 6, 4, ramp('98bd78 82aa6c 6f9762'));
		// the roof of leaves: lumps hung from the top, two planes
		for (const [deep, r0, cols] of [[0.42, 6, ramp('8fb769 7da55f 6b9356')], [0.2, 7, ramp('6b9356 557d4a 426b40')]])
			for (let x = -4; x < w + 8; x += R.n(5, 10)) {
				const r = r0 + R.n(-2, 3), cy = round(min(hz, 60) * deep * (0.55 + 0.45 * sin(x / 21 + deep * 9)) - 2);
				for (let y = 0; y <= cy + r; y++) for (let k = -r; k <= r; k++) if (y < cy || k * k + (y - cy) ** 2 <= r * r) { const v = k * -0.5 + (cy - y); B.put(x + k, y, y > cy && v < -r * 0.45 ? cols[2] : v > r * 0.2 && y > cy - r ? cols[0] : cols[1]); }
			}
		const b = B.bands(F, hz + 6);
		for (let x = 0; x < w; x++) for (let k = 0; k < 1 + (sin(x / 6) > 0); k++) B.put(x, hz + 6 + k, F[2]);
		B.blades(b); B.strokes(b, 40);
		// pools of light through the leaves
		for (let i = 0; i < 9 * w / 240; i++) { const x = R.n(0, w), y = R.n(hz + 14, B.h), s = b.near(y), rx = 5 + 13 * s, ry = 1 + 2.5 * s, k = b.band(x, y); if (!B.clear(x, y)) continue; for (let a = -rx | 0; a <= rx; a++) for (let c = -ry | 0; c <= ry; c++) if (hypot(a / rx, c / ry) <= 1 + 0.12 * sin(a)) B.put(x + a, y + c, F[max(0, k - 1)]); }
		B.pads((i, s) => (farOf(B, s) ? [F[0], F[1], F[3]] : [F[1], F[2], F[4]]));
		const fern = [['..h.h..', 'hh.hd.h', '.hhdhh.', 'h.hdh.h', '..dd...']], cap = [['.rr.', 'rwrr', '.ss.', '.ss.']];
		B.marks(b, 24, TUFT.s, [...TUFT.m, ...fern], [...TUFT.l, ...fern, ...cap], (c, k) => (c === 'r' ? rgb('b9604a') : c === 'w' ? rgb('f0dcb8') : c === 's' ? rgb('dcc8a0') : b.cols[c === 'h' ? max(0, k - 1) : min(4, k + 1)]));
	},
	cave(B) {
		const { R, w, hz } = B, F = ramp('8a84a0 78728f 66607d 544e6a 423d57');
		B.box(0, 0, w, hz + 8, rgb('6c6784'));
		// the far wall: big slanting slabs, one step apart
		for (let i = 0; i < 16 * w / 240; i++) { const x = R.n(-10, w), y = R.n(2, hz), n = R.n(9, 26), c = R.f() < 0.6 ? rgb('625d7a') : rgb('767190'); for (let j = 0; j < 7; j++) for (let k = j; k < n - j; k++) B.put(x + k + j, y + j, c); }
		// teeth from the roof and from the floor, two planes: the nearer the darker
		const tooth = (x, y0, len, half, dir, hi, lo) => { for (let j = 0; j < len; j++) { const t = half * (1 - j / len) ** 0.8; for (let k = round(-t); k <= round(t); k++) B.put(x + k + (j > len * 0.6 ? 0 : round(sin(j / 3 + x) * 0.5)), y0 + j * dir, k < -t * 0.25 ? hi : lo); } };
		for (const [step, len, half, hi, lo, top] of [[17, 0.42, 4, '5d5875', '524d69', 3], [34, 0.62, 6, '4a4560', '3d3950', 5]]) {
			for (let x = 0; x < w; x++) B.box(x, 0, x + 1, round(top + 2 * sin(x / 9) + sin(x / 4)), rgb(lo));
			for (let x = R.n(0, step); x < w; x += R.n(round(step * 0.6), round(step * 1.5))) tooth(x, 0, round(min(hz, 70) * len * (0.5 + R.f() * 0.5)), half, 1, rgb(hi), rgb(lo));
		}
		for (let x = R.n(0, 14); x < w; x += R.n(12, 34)) tooth(x, hz + 6, R.n(6, 15), R.n(3, 6), -1, rgb('5d5875'), rgb('4f4a66'));
		const b = B.bands(F, hz + 5);
		for (let x = 0; x < w; x++) for (let k = 0; k < 2 + (sin(x / 7) > 0.2); k++) B.put(x, hz + 5 + k, F[3]);
		for (let i = 1; i < 5; i++) for (let x = 0; x < w; x++) if (sin(x / 9 + i) > -0.3) B.put(x, b.edge[i][x], b.cols[max(0, i - 1)] === F[0] ? rgb('9c96b2') : F[max(0, i - 2)]);   // a lit lip on each shelf
		B.strokes(b, 50, 0.7);
		B.pads((i, s) => (farOf(B, s) ? [rgb('9c96b2'), F[0], F[3]] : [F[0], F[1], F[4]]));
		const gem = [['..c..', '.cwc.', '.cwb.', 'cwcbb', 'ccbbb', '.bbb.']];
		B.marks(b, 20, STONE.s, STONE.m, [...STONE.l, ...STONE.l, ...gem], (c, k) => (c === 'c' ? rgb('6fc7d8') : c === 'w' ? rgb('d3f4f6') : c === 'b' ? rgb('3f8ea8') : F[c === 'h' ? max(0, k - 2) : c === 'b' ? max(0, k - 1) : min(4, k + 1)]));
	},
	water(B) {
		const { R, w, hz } = B, S = ramp('9ad8ea 78c2e2 57a8d6 3f8dc4 2f74ac');
		B.sky(ramp('78b9e8 94cbef b3dcf3 d6eef2'), [0.2, 0.45, 0.75]);
		B.clouds(...ramp('f6faf6 cfe3ef'));
		B.peaks(46, 0, 9, ...ramp('a7d0d8 92c0cf'));
		for (let x = 0; x < w; x++) if (sin(x / 31 + 1) > -0.1) B.put(x, hz + 4, rgb('e6f5f2'));
		const b = B.bands(S, hz + 5, 0.55);
		// swell: strokes with a light crest over a dark foot, short and thin far off, long and thick near
		const at = [];
		for (let i = 0; i < 900 && at.length < 46 * w / 240; i++) {
			const x = R.n(-8, w), y = R.n(hz + 8, B.h - 2), s = b.near(y), n = round(5 + 17 * s * (0.5 + R.f() * 0.5));
			if (!B.clear(x + n / 2, y) || at.some(([a, c]) => abs(a - x) / 3 + abs(c - y) < 4 + 5 * s)) continue;
			at.push([x, y]);
			const k = b.band(max(0, x), y), hi = s < 0.25 ? rgb('d9f2f4') : S[max(0, k - 2)];
			for (let j = 0; j < n; j++) { const up = s > 0.35 ? round(1.4 * sin(j / n * 3.14)) : 0; B.put(x + j, y - up, hi); if (s > 0.2 && j > 1) B.put(x + j, y - up + 1, S[min(4, k + 1)]); if (s > 0.6 && j > n * 0.3 && j < n * 0.6) B.put(x + j, y - up - 1, rgb('d9f2f4')); }
		}
		// rings going out from whoever floats there
		for (const sp of B.spots) { const ry = max(4, sp.rx * 0.21), k = farOf(B, sp) ? 0 : 1; for (let y = flr(sp.y - ry - 2); y <= sp.y + ry + 2; y++) for (let x = flr(sp.x - sp.rx - 3); x <= sp.x + sp.rx + 3; x++) { const d = hypot((x - sp.x) / sp.rx, (y - sp.y) / ry), a = atan2(y - sp.y, x - sp.x); if (d > 1) continue; const ring = (d > 0.9 && sin(a * 3 + sp.x) > -0.45) || (d > 0.58 && d < 0.67 && sin(a * 2 + 1) > -0.3); B.put(x, y, ring ? rgb('d9f2f4') : d > 0.67 ? S[k + 1] : S[k]); } }
	},
	sand(B) {
		const { R, w, hz } = B, D = ramp('f3dfa4 ebcf8a dfba70 cd9f58 b58348');
		B.sky(ramp('8fc6e4 aed6e6 cfe4dc efe9cc'), [0.2, 0.45, 0.72]);
		B.cloud(round(w * 0.56), round(hz * 0.4), [[-14, 2], [-4, 4], [8, 3], [17, 2]], ...ramp('fbf6e2 e3e6da'));
		// flat-topped rocks far off, then dunes with one lit and one dark side
		for (let x = R.n(-8, 12); x < w; x += R.n(38, 80)) { const n = R.n(16, 34), t = R.n(7, 14); for (let y = 0; y < t + 8; y++) for (let k = -(y >> 2); k < n + (y >> 2); k++) B.put(x + k, hz - t + y, k > n * 0.62 + sin(y) * 1.5 ? rgb('c3a5ab') : y === 0 ? rgb('e6cdbd') : rgb('d6b7ae')); }
		B.peaks(52, -3, 7, ...ramp('eed6a2 d9b98c'));
		const b = B.bands(D, hz + 5, 1.5);
		for (let i = 1; i < 5; i++) for (let x = 0; x < w; x++) if (sin(x / (13 + 4 * i) + i * 2) > 0) for (let k = 1; k <= (i > 2 ? 2 : 1); k++) B.put(x, b.edge[i][x] - k, D[max(0, i - 2)]);   // the wind's crest
		// ripples: short bent lines in families
		for (let i = 0; i < 15 * w / 240; i++) { const x = R.n(-4, w), y = R.n(hz + 12, B.h - 8), s = b.near(y); if (!B.clear(x + 7, y)) continue; for (let q = 0; q < 2 + (s > 0.5); q++) { const n = round(6 + 14 * s - q * 3); for (let j = 0; j < n; j++) { const xx = x + j + q * 3, yy = y + round(sin(j / 4 + q) * (0.4 + s)) + q * round(2 + 2 * s); if (xx >= 0 && xx < w && yy < B.h) B.put(xx, yy, D[min(4, b.band(xx, yy) + 1)]); } } }
		B.pads((i, s) => (farOf(B, s) ? [D[0], D[1], D[3]] : [D[1], D[2], D[4]]));
		const dry = [['g..g..g', '.g.g.g.', '.ggGgg.', '..GGG..']], shell = [['.ww.', 'wpwp', '.pp.']];
		B.marks(b, 17, STONE.s, [...STONE.m, ...dry], [...STONE.l, ...dry, ...dry, ...shell], (c, k) => (c === 'g' ? rgb('9aa35a') : c === 'G' ? rgb('6f7a45') : c === 'w' ? rgb('fdf3e0') : c === 'p' ? rgb('e0a48e') : c === 'h' ? D[0] : c === 'b' ? rgb('c09a74') : rgb('8f6b50')));
	},
	city(B) {
		const { R, w, hz } = B, P = ramp('d3d0c4 c3c0b6 b1aea8 9c9a98 858489');
		B.sky(ramp('7ab6e2 95c8ea b1d8ee d0e8ec'), [0.2, 0.45, 0.73]);
		B.clouds(...ramp('f4f8f4 cde0ec'));
		// towers far off, nearly the sky; then a row of houses, hazy too, so nobody's outline is lost in them
		for (let x = R.n(-6, 4); x < w; x += R.n(12, 26)) { const n = R.n(8, 15), t = R.n(12, 25); B.box(x, hz - t, x + n, hz + 4, rgb('a9cadb')); B.box(x + round(n * 0.65), hz - t, x + n, hz + 4, rgb('9abfd3')); for (let y = hz - t + 3; y < hz - 6; y += 4) for (let k = 2; k < n * 0.6 - 1; k += 3) B.put(x + k, y, rgb('c4dfe8')); }
		const roofs = [ramp('d79a8c c08478 a87069'), ramp('94aecb 7f9aba 6d87a8'), ramp('a5bd92 8fa97f 7b956f')];
		for (let x = -5, i = 0; x < w; i++) {
			const n = R.n(24, 35), t = R.n(9, 12), rf = 6 + R.n(0, 3), [a, c, d] = roofs[i % 3], y0 = hz + 4 - t;
			B.box(x, y0, x + n, hz + 5, rgb('e6e0d0')); B.box(x + n - 4, y0, x + n, hz + 5, rgb('d2cbbd'));
			for (let y = 0; y < rf; y++) for (let k = -1 + ((rf - y) >> 1); k < n + 1 - ((rf - y) >> 1); k++) B.put(x + k, y0 - rf + y, y === 0 ? a : y === rf - 1 ? d : k > n * 0.7 ? d : c);
			B.box(x + 3, hz - 2, x + 7, hz + 5, rgb('9a7f70')); B.box(x + 3, hz - 2, x + 4, hz + 5, rgb('b39786'));
			for (let k = 11; k < n - 6; k += 7) { B.box(x + k, y0 + 2, x + k + 4, y0 + 6, rgb('8fb6cc')); B.box(x + k, y0 + 2, x + k + 2, y0 + 4, rgb('c4e0ea')); }
			x += n + R.of([0, 2, 5]);
		}
		B.crowns(hz + 5, 2, ramp('9cc392 84ae82 6f9a76'));
		const b = B.bands(P, hz + 6, 0);
		B.box(0, hz + 6, w, hz + 8, P[3]);
		// paving in rows that deepen, joints run to one point; only some of them are drawn
		const vx = w / 2, vy = hz - 34;
		for (let y = hz + 12, i = 0; y < B.h; i++) {
			const deep = 4 + round((y - hz) * 0.13);
			for (let x = 0; x < w; x++) if (sin(x / 23 + i * 5) + sin(x / 9 + i) > -0.7) B.put(x, y, P[min(4, b.band(x, y) + 1)]);
			for (let q = -14; q <= 14; q++) if (R.f() < 0.5) for (let yy = y; yy < y + deep; yy++) { const x = round(vx + (q + (i % 2) * 0.5) * 15 * (yy - vy) / 46); if (x >= 0 && x < w && yy < B.h) B.put(x, yy, P[min(4, b.band(x, yy) + 1)]); }
			y += deep;
		}
		B.pads((i, s) => (farOf(B, s) ? [rgb('dfdccf'), P[0], P[3]] : [P[0], P[1], P[4]]), 0);
		B.marks(b, 7, [['hd']], [['.h.', 'hdh', '.d.']], [['.h.hh.', 'hhdhh.', '.hddh.']], c => (c === 'h' ? rgb('93b07c') : rgb('70905f')));
	},
	indoor(B) {
		const { R, w, hz } = B, F = ramp('d9b48a cda479 bf9468 ac8259 966e4b'), wall = hz + 5;
		B.box(0, 0, w, wall, rgb('d6cfc6'));
		// a papered wall over a panelled foot; a window, a shelf and a picture where they fall
		const rail = wall - 13;
		for (let x = 3; x < w; x += 12) B.box(x, 0, x + 5, rail, rgb('cec6bd'));
		B.box(0, rail, w, wall, rgb('b9a594')); B.box(0, rail, w, rail + 1, rgb('e6dfd4')); B.box(0, rail + 1, w, rail + 2, rgb('9c8878'));
		for (let x = 4; x < w; x += 24) { B.box(x, rail + 4, x + 18, wall - 3, rgb('ab9684')); B.box(x + 1, rail + 5, x + 18, wall - 3, rgb('c3b09f')); }
		B.box(0, wall - 2, w, wall, rgb('8b7464'));
		const hang = max(4, rail - 26);
		for (let i = 0, x = round(w * 0.44); x < w - 8; x += 46, i++) {
			if (i % 2 === 0) { B.box(x, hang, x + 24, rail - 4, rgb('f0ebe0')); for (const k of [2, 13]) { B.box(x + k, hang + 2, x + k + 9, rail - 6, rgb(B.night ? '32456e' : 'a9d6ea')); for (let j = 0; j < 5; j++) B.box(x + k + 5 - j, hang + 3 + j, x + k + 7 - j, hang + 4 + j, rgb(B.night ? '4a608c' : 'dff2f4')); } B.box(x - 1, rail - 4, x + 25, rail - 2, rgb('a8937f')); }
			else { const m = min(16, rail - hang - 6); B.box(x + 3, hang + 2, x + 23, hang + 2 + m, rgb('8f7360')); B.box(x + 5, hang + 4, x + 21, hang + m, rgb('b9d3b4')); for (let k = 0; k < 16; k++) B.box(x + 5 + k, hang + m - 3 - round(2 * sin(k / 4)), x + 6 + k, hang + m, rgb('7fa583')); }
		}
		const b = B.bands(F, wall, 0);
		B.box(0, wall, w, wall + 2, F[4]);
		// boards: long lines to one point, a few ends
		const vx = w / 2, vy = hz - 40;
		for (let q = -30; q <= 30; q++) for (let y = wall + 2; y < B.h; y++) { const x = round(vx + (q + 0.5) * 13 * (y - vy) / 46); if (x >= 0 && x < w) B.put(x, y, F[min(4, b.band(x, y) + 1)]); }
		for (let i = 0; i < 26 * w / 240; i++) { const q = R.n(-15, 15), y = R.n(wall + 6, B.h), at = d => round(vx + (q + d) * 13 * (y - vy) / 46); for (let x = max(0, at(-0.5)); x < min(w, at(0.5)); x++) B.put(x, y, F[min(4, b.band(x, y) + 1)]); }
		// a round mat for each, with a border
		B.pads((i, s) => (farOf(B, s) ? ramp('b7cbb9 e9e2cc 7f5f45') : ramp('a5bda9 dcd4bb 6f523c')), 0);
	},
};

// the same picture after dark: bluer, deeper, the lights pressed together; stars where there is sky
function toNight(c) {
	const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255, l = (r * 0.3 + g * 0.59 + b * 0.11);
	return (round((r * 0.62 + l * 0.38) * 0.40 + 6) << 16) | (round((g * 0.68 + l * 0.32) * 0.46 + 10) << 8) | round((b * 0.6 + l * 0.4) * 0.60 + 28);
}

// after dark the town's windows are lit
const LAMPS = new Map([['8fb6cc', 'e8bd62'], ['c4e0ea', 'ffe79c'], ['c4dfe8', 'c9b67e']].map(p => p.map(rgb)));

export function paintStage(o) {
	const terrain = PAINT[o.terrain] ? o.terrain : 'grass', w = max(16, round(o.w)), h = max(16, round(o.h));
	const spots = o.spots.map(s => ({ x: round(s.x), y: round(s.y), rx: max(8, round(s.rx)) }));
	const B = board({ ...o, terrain, w, h, floor: round(o.floor), spots });
	B.night = !!o.night;
	PAINT[terrain](B);
	const data = new Uint8ClampedArray(w * h * 4), dark = o.night && OUTSIDE.has(terrain), seen = new Map();
	for (let i = 0; i < B.px.length; i++) {
		let c = B.px[i];
		if (dark) { if (!seen.has(c)) seen.set(c, terrain === 'city' && LAMPS.has(c) ? LAMPS.get(c) : toNight(c)); c = seen.get(c); }
		data[i * 4] = c >> 16 & 255; data[i * 4 + 1] = c >> 8 & 255; data[i * 4 + 2] = c & 255; data[i * 4 + 3] = 255;
	}
	if (dark && B.skies) for (let i = 0; i < w / 9; i++) {
		const x = B.R.n(1, w - 2), y = B.R.n(1, max(3, round(B.hz * 0.55))), big = i % 5 === 0;
		if (![0, 1, -1].every(k => B.skies.has(B.get(x + k, y)))) continue;   // (not on a cloud)
		for (const [a, b] of big ? [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]] : [[0, 0], [1, 0]]) { const j = ((y + b) * w + x + a) * 4; if (y + b >= 0) { data[j] = 214; data[j + 1] = 224; data[j + 2] = 246; } }
	}
	return { w, h, horizon: B.hz, data };
}

// ---------- on a canvas ----------
const STAGE_PX = 3;   // one art pixel of the scene, in scene units (the Pokémon stand at 3.4 and 4.2)
const SHADOW = { grass: '#3f763b', forest: '#426b40', cave: '#423d57', water: '#2f74ac', sand: '#a87a45', city: '#77767d', indoor: '#7d8c7b' };
const artPx = u => max(1, round(STAGE_PX * u));

// Draw the scene over the whole canvas. `kept` is what the last call returned: it is painted again only when the place, the
// hour, the canvas or `key` changes. floor and spots() are in canvas pixels. Returns what to keep.
export function drawScene(ctx, kept, { terrain = 'grass', night = false, W, H, u, floor, key = '', spots }) {
	const id = [terrain, !!night, W, H, key].join('|');
	if (kept?.id !== id) {
		if (typeof document === 'undefined') { ctx.fillStyle = SHADOW[terrain] || SHADOW.grass; ctx.fillRect(0, 0, W, H); return kept; }   // (a test without a page)
		const k = artPx(u);
		const pic = paintStage({ terrain, night, w: Math.ceil(W / k), h: Math.ceil(H / k), floor: floor / k, spots: spots().map(s => ({ x: s.x / k, y: s.y / k, rx: s.rx / k })) });
		const cv = document.createElement('canvas');
		cv.width = pic.w; cv.height = pic.h;
		cv.getContext('2d').putImageData(new ImageData(pic.data, pic.w, pic.h), 0, 0);
		kept = { id, cv, k, horizon: pic.horizon * k };
	}
	const smooth = ctx.imageSmoothingEnabled;
	ctx.imageSmoothingEnabled = false;
	ctx.drawImage(kept.cv, 0, 0, kept.cv.width * kept.k, kept.cv.height * kept.k);
	ctx.imageSmoothingEnabled = smooth;
	return kept;
}

// a small shadow right under the feet, in the scene's own pixels
export function drawShadow(ctx, { terrain = 'grass', night = false } = {}, x, y, rx, u) {
	const k = artPx(u), ry = max(k * 2, rx * 0.17), day = SHADOW[terrain] || SHADOW.grass;
	ctx.fillStyle = night && OUTSIDE.has(terrain) ? '#' + toNight(rgb(day.slice(1))).toString(16).padStart(6, '0') : day;
	for (let dy = -ry; dy <= ry; dy += k) {
		const half = round(rx * Math.sqrt(max(0, 1 - (dy / ry) ** 2)) / k) * k;
		if (half) ctx.fillRect(round((x - half) / k) * k, round((y + dy) / k) * k, half * 2, k);
	}
}
