// MARBLEFALL's board, drawn: a painted scene behind the pegs (one a level), glossy pegs, the marble, the dropper on its
// rail, the pockets and the steel rim. All of it is pixels made by code (no picture files): one art pixel is one unit of
// the field (engine.js FIELD, 400 x 520). Nothing here knows the rules or changes them.
// The scene is kept DARK (see TOP_LIGHT): every peg has to read on every level (marblefall_board_art_test.mjs).
import { FIELD as F, KINDS, BINS } from './engine.js';

export const TOP_LIGHT = 115;   // no colour of a scene is lighter than this (0-255)
const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
export const light = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
const mix = (a, b, t) => [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * t));
const dice = (a, b = 0) => { let h = Math.imul(a + 7919, 374761393) ^ Math.imul(b + 104729, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const wave = (x, step, seed) => { const i = Math.floor(x / step), f = x / step - i, s = f * f * (3 - 2 * f); return dice(i, seed) * (1 - s) + dice(i + 1, seed) * s; };

/** A small picture: rgba bytes, and the few strokes used here. */
function pic(w, h) {
	const d = new Uint8ClampedArray(w * h * 4);
	const P = { w, h, d,
		set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const o = (y * w + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; },
		rect(x, y, rw, rh, c) { for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) P.set(i, j, c); },
		disc(cx, cy, r, c) { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) P.set(x, y, c); },
		at(x, y) { const o = (y * w + x) * 4; return [d[o], d[o + 1], d[o + 2], d[o + 3]]; } };
	return P;
}

// ------------------------------------------------------------------ the eight scenes
// sky: bands from the top down. planes, far to near: [shape, height of its line, colour]. orb: [x, y, radius, colour].
export const SCENES = [
	{ name: 'meadow at dusk', sky: ['#1b2540', '#22304d', '#2b3c58', '#385062'], orb: [306, 74, 21, '#5d6c74'], stars: 1, planes: [['peaks', 300, '#2b4353'], ['hills', 366, '#24424a'], ['hills', 426, '#1d3a3a'], ['grass', 468, '#183030']] },
	{ name: 'pine wood', sky: ['#14282f', '#193338', '#204041', '#2a4e4a'], orb: [86, 70, 17, '#56706a'], stars: 1, planes: [['peaks', 286, '#234643'], ['pines', 360, '#1c3b39'], ['pines', 424, '#173231'], ['pines', 478, '#122829']] },
	{ name: 'the lake', sky: ['#16294a', '#1b3458', '#234266', '#2f5474'], orb: [204, 92, 24, '#5b7488'], stars: 1, planes: [['peaks', 300, '#264862'], ['hills', 346, '#1f3d53'], ['water', 366, '#1c3a5c'], ['grass', 474, '#152c3a']] },
	{ name: 'desert evening', sky: ['#33213f', '#442946', '#57334a', '#693f4a'], orb: [104, 196, 30, '#7c5149'], stars: 0, planes: [['mesas', 304, '#47293e'], ['dunes', 376, '#412638'], ['dunes', 426, '#382231'], ['dunes', 472, '#2d1b28']] },
	{ name: 'snow peaks', sky: ['#202c47', '#293856', '#344766', '#415877'], orb: [316, 64, 15, '#5e7287'], stars: 2, planes: [['snow', 268, '#34496a'], ['snow', 346, '#2c3f5e'], ['pines', 424, '#22344e'], ['hills', 470, '#3a4f69']] },
	{ name: 'the city', sky: ['#1d1a38', '#272147', '#342a55', '#453561'], orb: [84, 66, 19, '#6d6180'], stars: 1, planes: [['towers', 280, '#332b52'], ['towers', 344, '#282344'], ['towers', 414, '#1e1b36'], ['grass', 482, '#171529']] },
	{ name: 'crystal cave', sky: ['#1a1830', '#201d3a', '#282446', '#312b52'], orb: null, stars: 0, cave: '#131124', planes: [['crystals', 300, '#3a3567'], ['crystals', 384, '#2f2b56'], ['crystals', 462, '#231f42']] },
	{ name: 'the volcano', sky: ['#271620', '#351b24', '#472329', '#5b2d2c'], orb: null, stars: 0, planes: [['volcano', 250, '#3d2029'], ['peaks', 372, '#331a23'], ['lava', 430, '#28141c'], ['peaks', 486, '#1e0f16']] },
];
export const sceneOf = (level) => SCENES[(Math.max(1, level | 0) - 1) % SCENES.length];

// the top line of a plane at column x
const LINE = {
	hills: (x, y, s) => y - 26 * wave(x, 130, s) - 9 * wave(x, 47, s + 1),
	grass: (x, y, s) => y - 14 * wave(x, 150, s),
	dunes: (x, y, s) => { const t = ((x + s * 37) % 170) / 170; return y - 30 * (t < 0.68 ? (t / 0.68) ** 1.6 : ((1 - t) / 0.32) ** 1.2) - 10 * wave(x, 120, s); },
	water: (x, y) => y,
	lava: (x, y, s) => y - 10 * wave(x, 60, s),
};
function ridge(x, y, s, w = 92, tall = 74) {   // triangles of unlike size, the higher one wins: [line, how far down its side, lit?]
	let top = y - 16 * wave(x, 70, s + 2), lit = false, peak = y;
	for (let i = -1; i <= F.W / w + 1; i++) {
		const cx = i * w + dice(i, s) * w * 0.7, h = tall * (0.45 + 0.55 * dice(i, s + 5)), half = h * (0.95 + 0.3 * dice(i, s + 9));
		const q = Math.abs(x - cx) / half, yy = y - h * (1 - q) + 3 * wave(x, 9, s + i * 3);
		if (q < 1 && yy < top) { top = yy; peak = y - h; lit = x > cx + 5 * (wave(x + 40, 12, s) - 0.5); }
	}
	return { top, peak, lit };
}
function plane(P, [shape, y, color], n, S) {
	const c = hex(color), s = n * 31 + S.name.length * 7, up = mix(c, [255, 255, 255], 0.07), dn = mix(c, [0, 0, 0], 0.16);
	const foot = (yy) => mix(dn, c, Math.max(0, Math.min(3, Math.floor((yy - y + 72) / 18))) / 4);   // a shaded side is lost in haze at its foot
	const col = (x, top, cc = c) => { for (let yy = Math.max(0, Math.round(top)); yy < F.H; yy++) P.set(x, yy, cc); };
	if (shape === 'peaks' || shape === 'snow') {
		for (let x = 0; x < F.W; x++) {
			const r = ridge(x, y, s, shape === 'snow' ? 110 : 92, shape === 'snow' ? 104 : 70), top = Math.round(r.top);
			col(x, top);
			if (!r.lit) for (let yy = top; yy < y; yy++) P.set(x, yy, foot(yy));
			if (shape === 'snow' && top < y) { const cap = r.peak + 24 + 9 * wave(x, 8, s + 3); for (let yy = top; yy < cap; yy++) P.set(x, yy, r.lit ? mix(c, [190, 210, 235], 0.2) : mix(c, [190, 210, 235], 0.13)); }
		}
	} else if (shape === 'pines') {
		const g = (x) => y - 12 * wave(x, 110, s);
		for (let x = 0; x < F.W; x++) col(x, g(x));
		for (let i = 0; i < 40; i++) {
			if (dice(i, s + 2) < 0.22) continue;
			const cx = Math.round(i * 10.6 + dice(i, s) * 8), h = Math.round(30 + 34 * dice(i, s + 1)), base = Math.round(g(cx)) + 3;
			for (let q = 0; q < h; q++) { const tier = q % 9, half = Math.round((q / h) * h * 0.2 + tier * 0.45); for (let x = -half; x <= half; x++) P.set(cx + x, base - h + q, x > 0 && x >= half - 1 && tier > 2 ? up : c); }
		}
	} else if (shape === 'mesas') {
		for (let x = 0; x < F.W; x++) col(x, y);
		for (const [mx, mw, mh] of [[-20, 96, 58], [122, 60, 40], [214, 34, 74], [286, 130, 50]]) for (let q = 0; q < mh; q++) { const w = mw + Math.floor(q / 7) * 2 + (q > mh * 0.55 ? 8 : 0), x0 = Math.round(mx - (w - mw) / 2); P.rect(x0, y - mh + q, w, 1, c); P.rect(x0, y - mh + q, Math.round(w * 0.36), 1, foot(y - mh + q)); if (q < 2) P.rect(x0, y - mh + q, w, 1, up); }
	} else if (shape === 'towers') {
		const win = mix(c, [255, 214, 120], 0.24);
		for (let x = -6, i = 0; x < F.W; i++) {
			const w = 18 + Math.round(dice(i, s) * 24), h = 24 + Math.round(dice(i, s + 1) * 76), top = y - h;
			P.rect(x, top, w, F.H - top, c); P.rect(x, top, 3, F.H - top, dn); P.rect(x, top, w, 1, up);
			if (dice(i, s + 2) > 0.66) P.rect(x + (w >> 1), top - 13, 1, 13, c);
			for (let wy = top + 6; wy < y + 34; wy += 7) for (let wx = x + 6; wx < x + w - 3; wx += 6) if (dice(wx, wy + s) > 0.74) P.rect(wx, wy, 2, 3, win);
			x += w + (dice(i, s + 4) > 0.7 ? 5 : 0);
		}
	} else if (shape === 'crystals') {
		for (let x = 0; x < F.W; x++) col(x, y - 8 * wave(x, 70, s));
		for (let i = 0; i < 13; i++) {
			const cx = i * 33 + dice(i, s) * 22, h = 34 + dice(i, s + 1) * 62, lean = (dice(i, s + 2) - 0.5) * 0.7, w = 5 + dice(i, s + 3) * 6;
			for (let q = 0; q < h; q++) { const half = Math.min(w, q * 0.9), mid = cx + lean * (h - q); for (let x = Math.round(-half); x <= half; x++) P.set(mid + x, y - h + q + 4, x < -half * 0.2 ? dn : x > half - 1.5 ? mix(c, [200, 190, 255], 0.2) : c); }
		}
	} else if (shape === 'volcano') {
		const hot = [176, 62, 34];
		for (let yy = y - 90; yy < F.H; yy++) { const half = 26 + (yy - y + 90) ** 1.18 * 0.42; for (let x = Math.round(200 - half); x <= 200 + half; x++) P.set(x, yy, x > 206 + 9 * (wave(yy, 16, s) - 0.5) + (yy - y + 90) * 0.12 ? c : dn); }
		for (let yy = y - 90; yy < y + 74; yy++) { const mid = 200 + 15 * (wave(yy, 30, s + 2) - 0.5) + (yy - y + 90) * 0.1; P.rect(Math.round(mid), yy, yy < y - 50 ? 4 : 3, 1, mix(c, hot, 0.52)); if (yy > y - 46) P.rect(Math.round(mid + 11 + (yy - y + 46) * 0.28), yy, 2, 1, mix(c, hot, 0.34)); }
		P.rect(174, y - 91, 52, 3, mix(c, hot, 0.5));
		for (let i = 0; i < 9; i++) P.disc(200 + (dice(i, 3) - 0.5) * 30 * (1 + i / 3) + i * 7, y - 104 - i * 11, 9 + i * 1.9, hex('#452429'));
	} else {
		for (let x = 0; x < F.W; x++) {
			const top = Math.round(LINE[shape](x, y, s)); col(x, top);
			if (shape !== 'water') P.set(x, top, up);
			if (shape === 'dunes') { const fall = LINE.dunes(x + 1, y, s) > LINE.dunes(x, y, s) + 0.35; if (fall) for (let yy = top; yy < top + 40; yy++) P.set(x, yy, dn); }
		}
		if (shape === 'grass' || shape === 'hills') for (let i = 0; i < 46; i++) {   // tufts on its line, in families
			const gx = Math.round(Math.floor(i / 4) * 35 + dice(i, s + 7) * 20), gy = Math.round(LINE[shape](gx, y, s)), h = shape === 'grass' ? 4 : 2;
			for (let q = 0; q < h; q++) { P.set(gx, gy - q, c); P.set(gx + 2, gy - (q >> 1), c); }
		}
		if (shape === 'water') for (let i = 0; i < 60; i++) { const yy = y + 4 + Math.round(dice(i, 3) * 104), under = i < 24; P.rect(Math.round(under ? 204 + (dice(i, 4) - 0.5) * 46 : dice(i, 4) * F.W), yy, 5 + Math.round(dice(i, 5) * (under ? 16 : 9)), 1, under ? hex('#456582') : up); }
		if (shape === 'lava') for (let i = 0; i < 9; i++) { const yy = y + 12 + Math.round(dice(i, 3) * 34); P.rect(Math.round(dice(i, 4) * F.W), yy, 14 + Math.round(dice(i, 5) * 34), 2, mix(c, [176, 62, 34], 0.42)); }
	}
}
/** The painted backdrop of a level, without pegs or pockets. */
export function scene(level) {
	const S = sceneOf(level), P = pic(F.W, F.H), sky = S.sky.map(hex), seed = S.name.length * 13;
	for (let x = 0; x < F.W; x++) for (let y = 0; y < F.H; y++) { const b = (y + 7 * (wave(x, 64, seed) - 0.5) + (wave(x + (y >> 2) * 9, 22, seed + 1) > 0.62 ? 5 : 0)) / 82; P.set(x, y, sky[Math.max(0, Math.min(sky.length - 1, Math.floor(b)))]); }
	for (let i = 0; i < S.stars * 34; i++) { const x = Math.floor(dice(i, seed) * F.W), y = Math.floor(dice(i, seed + 1) * 210); P.set(x, y, mix(sky[0], [235, 240, 255], dice(i, 5) > 0.7 ? 0.3 : 0.2)); }
	if (S.orb) { const [x, y, r, c] = S.orb, o = hex(c); P.disc(x, y, r + 7, mix(P.at(x, y), o, 0.2)); P.disc(x, y, r, o); P.disc(x - r * 0.3, y + r * 0.25, r * 0.24, mix(o, [0, 0, 0], 0.14)); P.disc(x + r * 0.35, y - r * 0.3, r * 0.15, mix(o, [0, 0, 0], 0.14)); }
	S.planes.forEach((p, i) => plane(P, p, i, S));
	if (S.cave) for (let x = 0; x < F.W; x++) { const c = hex(S.cave), side = Math.min(x, F.W - x), down = 34 + 26 * wave(x, 46, 5) + Math.max(0, 70 - side) * 0.9 + (dice(Math.floor(x / 23), 8) > 0.5 ? Math.max(0, 30 - Math.abs((x % 23) - 11) * 4) : 0); for (let y = 0; y < down; y++) P.set(x, y, c); }
	return P;
}

// ------------------------------------------------------------------ the pegs
const MARK = {   // 7 x 7 marks, the same signs the side panel shows
	c: ['...#...', '...#...', '...#...', '#######', '...#...', '...#...', '...#...'],
	m: ['.......', '#.....#', '##...##', '#.#.#.#', '#..#..#', '#.....#', '#.....#'],
	g: ['...#...', '..####.', '.#.....', '..###..', '.....#.', '.####..', '...#...'],
	u: ['..##...', '..##...', '..##...', '..##...', '.......', '..##...', '..##...'],
	x: ['.......', '##...##', '.##.##.', '..###..', '.##.##.', '##...##', '.......'],
	s: ['#.....#', '##...##', '.##.##.', '..###..', '...#...', '...#...', '...#...'],
	o: ['...#...', '#..#..#', '.#.#.#.', '..###..', '.#.#.#.', '#..#..#', '...#...'],
};
export const PEG_PX = 21;   // a peg's picture (the peg itself is 15 across, in the middle)
/** One peg: lit from the upper left, a dark edge, its mark; `lit` is the same peg glowing (touched in this drop). */
export function peg(kind, lit = false) {
	const P = pic(PEG_PX, PEG_PX), m = 10, R = F.PEG_R + 0.5, bomb = kind === 'o', base = kind === 'x' ? mix(hex(KINDS.x.color), [226, 170, 255], 0.42) : hex(KINDS[kind].color);   // (purple is the one that sinks into a night sky: lifted)
	const c = lit ? mix(base, [255, 255, 255], bomb ? 0.3 : 0.38) : base, edge = bomb ? hex('#fe5f55') : lit ? mix(base, [255, 255, 255], 0.8) : mix(base, [0, 0, 0], 0.62);
	if (lit) for (let y = 0; y < PEG_PX; y++) for (let x = 0; x < PEG_PX; x++) { const q = Math.hypot(x - m, y - m); if (q < R + 2.9) { P.set(x, y, mix(base, [255, 255, 255], 0.35)); P.d[(y * PEG_PX + x) * 4 + 3] = q < R + 1.9 ? 150 : 70; } }   // its glow
	P.disc(m, m, R + 0.9, edge);
	for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) {
		const q = Math.hypot(x, y); if (q > R - 0.4) continue;
		const s = (x + y * 1.25) / R + (q / R) * 0.3;
		P.set(m + x, m + y, s > 1 ? mix(c, [0, 0, 0], 0.34) : s > 0.55 ? mix(c, [0, 0, 0], 0.17) : s < -0.75 ? mix(c, [255, 255, 255], 0.4) : c);
	}
	if (kind === 'u') for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const q = Math.hypot(x, y); if (q > 5.4 && q < 6.6) P.set(m + x, m + y, mix(c, [255, 255, 255], 0.55)); }   // the bumper's rubber ring
	const M = MARK[kind], ink = bomb ? hex(lit ? '#ffd9a0' : '#fe5f55') : mix(base, [0, 0, 0], 0.8);
	if (M) M.forEach((row, y) => [...row].forEach((v, x) => { if (v === '#') P.set(m - 3 + x, m - 3 + y, ink); }));
	else { P.rect(m - 4, m - 4, 3, 2, [255, 255, 255]); P.set(m - 4, m - 2, [255, 255, 255]); }
	return P;
}
/** The marble, with a white twist inside it that turns (8 pictures). */
export function marble(turn = 0) {
	const P = pic(19, 19), m = 9, R = F.BALL_R, a = (turn / 8) * Math.PI;
	P.disc(m, m, R + 0.6, hex('#08335c'));
	for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) {
		const q = Math.hypot(x, y); if (q > R - 0.4) continue;
		const s = (x + y * 1.2) / R, u = x * Math.cos(a) + y * Math.sin(a), v = -x * Math.sin(a) + y * Math.cos(a);
		let c = s > 0.95 ? hex('#0a5fae') : s > 0.2 ? hex('#1d86dc') : s < -0.9 ? hex('#8fd8ff') : hex('#3aa6f5');
		if (Math.abs(v - 2.2 * Math.sin(u * 0.55)) < 1.1 && q < 6.4) c = mix(c, [255, 255, 255], 0.55);
		P.set(m + x, m + y, c);
	}
	P.rect(m - 4, m - 5, 3, 2, [255, 255, 255]); P.rect(m - 5, m - 4, 2, 2, [255, 255, 255]);
	return P;
}
export const DROPPER = { w: 31, h: 24, y: 3 };
/** The dropper: a brass claw that runs on the rail and holds the marble. */
export function dropper() {
	const P = pic(DROPPER.w, DROPPER.h), b = ['#3a2a12', '#8a6424', '#c8963c', '#f3cf7a'].map(hex);
	P.rect(6, 0, 19, 12, b[0]); P.rect(7, 1, 17, 10, b[2]); P.rect(7, 1, 17, 2, b[3]); P.rect(7, 9, 17, 2, b[1]);
	for (const x of [9, 20]) { P.rect(x, 5, 2, 2, b[0]); P.set(x, 5, b[3]); }
	for (const s of [-1, 1]) for (let q = 0; q < 12; q++) { const x = 15 + s * Math.round(9 + 3.2 * Math.sin((q / 12) * Math.PI)) - 1; P.rect(x - 1, 11 + q, 4, 1, b[0]); P.rect(x, 11 + q, 2, 1, s < 0 ? b[3] : b[1]); }
	return P;
}
export const binColor = (i) => (BINS[i].k === 'mult' ? '#c0453d' : BINS[i].k === 'chips' ? '#0076c2' : '#b48f34');
/** The board at rest: the scene, the rail, every peg with its shadow, the pockets (not their words, which are text). */
export function still(level, board, pegs) {
	const P = scene(level), sh = (x, y) => { const c = P.at(x, y); P.set(x, y, mix(c, [0, 0, 0], 0.42)); };
	P.rect(0, 9, F.W, 5, hex('#14191b')); P.rect(0, 10, F.W, 3, hex('#5c6e73')); P.rect(0, 10, F.W, 1, hex('#93a5a9'));
	for (const p of pegs) for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (x * x + y * y <= 66) sh(Math.round(p.x) + x + 2, Math.round(p.y) + y + 4);
	const S = {};
	for (const p of pegs) { const k = board[p.i], s = S[k] || (S[k] = peg(k)); stamp(P, s, Math.round(p.x) - 10, Math.round(p.y) - 10); }
	const bw = F.W / BINS.length;
	for (let i = 0; i < BINS.length; i++) {
		const c = hex(binColor(i)), x = i * bw;
		P.rect(x, F.BIN_Y, bw, F.H - F.BIN_Y, hex('#10171a'));
		P.rect(x + 2, F.BIN_Y + 1, bw - 4, 22, c); P.rect(x + 2, F.BIN_Y + 1, bw - 4, 2, mix(c, [255, 255, 255], 0.35)); P.rect(x + 2, F.BIN_Y + 18, bw - 4, 4, mix(c, [0, 0, 0], 0.4));
		for (let q = 0; q < 10; q++) for (let xx = x; xx < x + bw; xx++) { const y = F.BIN_Y - 1 - q; P.set(xx, y, mix(P.at(xx, y), c, 0.34 - q * 0.034)); }   // its light on the scene
	}
	for (let i = 1; i < BINS.length; i++) {   // a steel post between two pockets, with a round cap
		const x = i * bw; P.rect(x - 4, F.BIN_Y - 13, 8, 37, hex('#10171a')); P.rect(x - 3, F.BIN_Y - 12, 6, 36, hex('#5c6e73')); P.rect(x - 3, F.BIN_Y - 12, 2, 36, hex('#a9b8bb')); P.rect(x + 2, F.BIN_Y - 12, 1, 36, hex('#37464a'));
		P.disc(x - 0.5, F.BIN_Y - 14, 4.6, hex('#10171a')); P.disc(x - 0.5, F.BIN_Y - 14, 3.6, hex('#8d9fa3')); P.rect(x - 2, F.BIN_Y - 16, 2, 2, hex('#dfe8ea'));
	}
	return P;
}
function stamp(P, s, x0, y0) { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.at(x, y); if (c[3]) P.set(x0 + x, y0 + y, c); } }
/** The steel rim round the board. It lies over the marbles: one that touches the wall goes a little way under it. */
export function rim() {
	const P = pic(F.W, F.H), t = ['#10171a', '#a9b8bb', '#5c6e73', '#37464a'].map(hex);
	for (let q = 0; q < 5; q++) { const c = q === 0 || q === 4 ? t[0] : q === 1 ? t[1] : t[2], d = q === 0 || q === 4 ? t[0] : q === 3 ? t[3] : t[2];
		P.rect(q, q, F.W - 2 * q, 1, c); P.rect(q, q, 1, F.H - q, c); P.rect(F.W - 1 - q, q, 1, F.H - q, d); }
	return P;
}

// ------------------------------------------------------------------ onto the canvas
/** A picture made ready for a canvas `k` times the field: whole-number blocks first, so the pixels stay square and sharp. */
export function bake(P, k) {
	const a = document.createElement('canvas'); a.width = P.w; a.height = P.h; a.getContext('2d').putImageData(new ImageData(P.d, P.w, P.h), 0, 0);
	const n = Math.max(1, Math.ceil(k)), b = document.createElement('canvas'), c = document.createElement('canvas');
	b.width = P.w * n; b.height = P.h * n; const g = b.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(a, 0, 0, b.width, b.height);
	c.width = Math.max(1, Math.round(P.w * k)); c.height = Math.max(1, Math.round(P.h * k)); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(b, 0, 0, c.width, c.height);
	return c;
}
