// surround.js — the country round a battle's board: which ground it is, what stands on it and where, and the pixels of it
// all. Before this a battle hung in a dark void (art review, 2026-12-31). Plain data and arithmetic: no page, no three.js
// (surround3d.js puts it in the scene; the node tests read this). Tower Defense keeps its own (td/scenery.js), and a
// Mystery Maze floor stays in the dark it belongs in.
// Nothing here is part of play. It is laid out from the board's size and theme alone, the same every time, and a thing
// stands only as far out as its height asks, so it never hides a tile whichever way the board is turned.
// Pixels: 16 to a world unit, 32 to a tile, as the board's own tops (terrain3d.js) and close to the Pokémon's.
import { rnd, outside, CELL, PLINTH } from './td/scenery.js';

export const OUT = 15;        // (cells out from the board that things stand on)
export const APRON = 46;      // (cells out that the ground goes on: past the corners of a phone held upright)
export const PPU = 16;        // pixels to a world unit
/** The tallest thing (world units) that hides no tile from `d` cells out: the camera looks down at 0.62 rad. */
export const tallest = (d, sea = false) => (sea ? 0.5 : PLINTH) + Math.max(0, d - 0.6) * CELL * 0.7;

// theme -> its ground, and its things as [what, how often]: the first whose share the spot's number falls in stands there
export const SURROUNDS = Object.freeze({
	meadow: { ground: 'grass', things: [['oak', 0.1], ['bush', 0.07], ['flowers', 0.13], ['rock', 0.03], ['stump', 0.015]] },
	forest: { ground: 'moss', things: [['pine', 0.17], ['oak', 0.13], ['bush', 0.1], ['stump', 0.03], ['flowers', 0.05]] },
	ruins: { ground: 'flags', things: [['column', 0.055], ['rubble', 0.07], ['bush', 0.06], ['oak', 0.03], ['rock', 0.05]] },
	spire: { ground: 'basalt', things: [['pillar', 0.13], ['crystal', 0.035], ['rock', 0.09]] },
	islands: { ground: null, sea: true, things: [['isle', 0.022], ['searock', 0.05]] },
	tower: { ground: 'planks', things: [['crate', 0.05], ['barrel', 0.05], ['lamp', 0.03], ['column', 0.035]] },
	cave: { ground: 'cavern', things: [['spike', 0.13], ['crystal', 0.04], ['rock', 0.1]] },
	snow: { ground: 'snow', things: [['snowpine', 0.15], ['snowrock', 0.05], ['stump', 0.01]] },
	volcano: { ground: 'scorch', things: [['crag', 0.08], ['dead', 0.045], ['ember', 0.05], ['rock', 0.06]] },
});
export const surroundOf = (theme) => SURROUNDS[theme] || SURROUNDS.meadow;

/** What stands round a w x h board: [{ k, v, x, z, d }] in cells; v: which of its two pictures. */
export function layout(w, h, theme) {
	const S = surroundOf(theme), out = [];
	for (let gz = -OUT; gz < h + OUT; gz++) for (let gx = -OUT; gx < w + OUT; gx++) {
		const x = gx + 0.15 + rnd(gx, gz, 21) * 0.7, z = gz + 0.15 + rnd(gx, gz, 22) * 0.7, d = outside(x, z, w, h);
		if (d < 0.7 || d > OUT) continue;
		const grove = 0.35 + 1.3 * rnd(Math.floor(gx / 3) + 50, Math.floor(gz / 3) + 50, 23);   // (things stand in groups, with clearings between)
		let r = rnd(gx, gz, 24) / grove;
		for (const [k, p] of S.things) { if (r < p) { if (SPRITES[k].h / PPU <= tallest(d, !!S.sea)) out.push({ k, v: rnd(gx, gz, 25) < 0.5 ? 0 : 1, x, z, d }); break; } r -= p; }
	}
	return out;
}

// ---------------------------------------------------------------- pixels
const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
function pic(w, h) {
	const d = new Uint8ClampedArray(w * h * 4);
	return { w, h, d,
		set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= w || y >= h) return; const o = (y * w + x) * 4, q = typeof c === 'string' ? hex(c) : c; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; },
		rect(x, y, a, b, c) { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) this.set(x + i, y + j, c); },
		disc(cx, cy, r, c, sq = 1) { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + ((y - cy) / sq) ** 2 <= r * r) this.set(x, y, c); },
		on(x, y) { return x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0; },
		/** A dark line round the whole shape, as the Pokémon have. */
		line(c) { const at = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!this.on(x, y) && (this.on(x - 1, y) || this.on(x + 1, y) || this.on(x, y - 1) || this.on(x, y + 1))) at.push([x, y]); for (const [x, y] of at) this.set(x, y, c); } };
}
const crown = (P, v, n, cx, cy, rx, ry, pal) => {   // round clumps, the low ones first: each in shade beneath and lit at the top left
	const C = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + v, q = i % 3 === 0 ? 0.35 : 0.8; C.push([cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, 5 + rnd(i, v, 31) * 2.4]); }
	C.sort((a, b) => b[1] - a[1]);
	P.disc(cx, cy, rx, pal[0], ry / rx);
	for (const [x, y, r] of C) { const up = y < cy - ry * 0.25; P.disc(x, y + 1.4, r, pal[0]); P.disc(x, y, r, up ? pal[2] : pal[1]); P.disc(x - r * 0.3, y - r * 0.35, r * 0.45, up ? pal[3] : pal[2], 0.7); }
};
const pineOf = (P, v, pal, snow) => {
	P.rect(13, 42, 4, 5, '#6b4630'); P.rect(13, 42, 1, 5, '#8a6044');
	for (let t = 3; t >= 0; t--) { const y0 = 3 + t * 9, w0 = 5 + t * 2.5; for (let q = 0; q < 15; q++) { const half = Math.round(1 + w0 * q / 14 + (q % 4 === 3 ? 1 : 0)), y = y0 + q; if (y > 43) continue; for (let x = -half; x <= half; x++) P.set(15 + x, y, q > 12 ? pal[0] : x > half * 0.35 ? pal[0] : x < -half * 0.35 ? pal[2] : pal[1]); if (snow && q > 1 && q < 9) for (let x = -half; x <= half * 0.3; x++) if (rnd(x + 40, y, 7 + v) > 0.24) P.set(15 + x, y, q < 6 ? '#ffffff' : '#d5e6f3'); } }
	P.set(15, 2, pal[2]);
};
const stone = (P, cx, base, w, h, pal, seed) => { for (let y = 0; y < h; y++) { const q = y / h, half = w / 2 * Math.min(1, 0.45 + 0.75 * Math.sqrt(q)) + (rnd(y >> 2, seed, 3) - 0.5) * 2; for (let x = Math.round(-half); x <= half; x++) P.set(cx + x, base - h + y, x < -half * 0.25 - q * 2 ? pal[2] : x > half * 0.3 ? pal[0] : pal[1]); } for (let i = 0; i < h / 7; i++) P.rect(cx - w / 4 + rnd(i, seed, 4) * w / 3, base - h * 0.8 + rnd(i, seed, 5) * h * 0.6, 3, 1, pal[0]); P.rect(cx - w * 0.2, base - h + 1, Math.max(2, w * 0.25), 1, pal[3] || pal[2]); };
const GREY = ['#5f6a70', '#87929a', '#a9b4ba', '#c6d0d4'], BASALT = ['#2a2732', '#423d4d', '#5d566a', '#7b7389'], EARTH = ['#4a3a31', '#6a5546', '#8a725e', '#a68d76'];
const shaft = (P, x, w, y0, y1, pal) => { for (let y = y0; y < y1; y++) for (let i = 0; i < w; i++) P.set(x + i, y, i < w * 0.3 ? pal[2] : i < w * 0.7 ? pal[1] : pal[0]); };
const gem = (P, x, base, h, w, pal, lean) => { for (let y = 0; y < h; y++) { const half = Math.min(w / 2, y * 0.7 + 0.5), cx = x + lean * (h - y); for (let i = Math.round(-half); i <= half; i++) P.set(cx + i, base - h + y, i < -half * 0.2 ? pal[2] : i > half * 0.5 ? pal[0] : pal[1]); if (y > 3 && y < h * 0.6) P.set(cx - half * 0.5, base - h + y, '#ffffff'); } };
const LEAF = ['#2f6b35', '#468f44', '#62ad52', '#8fd06f'], DEEP = ['#1f4f33', '#2f6b3f', '#43854a', '#64a55b'];
/** Every thing: its size in pixels and how it is drawn (v: 0 or 1, two of each). */
export const SPRITES = {
	oak: { w: 40, h: 46, draw(P, v) { shaft(P, 17, 6, 26, 44, ['#5d3b25', '#7b5033', '#9a6a45']); P.rect(15, 43, 10, 2, '#5d3b25'); crown(P, v, 9, 20, 17, 15, 12, LEAF); P.line('#1c3a22'); } },
	pine: { w: 31, h: 48, draw(P, v) { pineOf(P, v, v ? DEEP : ['#215238', '#327049', '#4c8d57'], false); P.line('#12301f'); } },
	snowpine: { w: 31, h: 48, draw(P, v) { pineOf(P, v, ['#24504f', '#356a66', '#4d857c'], true); P.line('#16323a'); } },
	bush: { w: 24, h: 17, draw(P, v) { crown(P, v + 2, 5, 12, 10, 8, 5, LEAF); if (v) for (const [x, y] of [[8, 8], [14, 6], [16, 11], [10, 12]]) P.rect(x, y, 2, 2, '#e8504a'); P.line('#1c3a22'); } },
	flowers: { w: 20, h: 11, draw(P, v) { [[3, 4], [8, 2], [13, 5], [17, 3], [10, 6]].forEach(([x, y], i) => { P.rect(x, y + 2, 1, 9 - y, '#3d7f37'); P.set(x + 1, y + 5, '#5ea24c'); const c = (v ? ['#ff8fb3', '#ffffff', '#ffc8dc'] : ['#ffe36e', '#ffffff', '#ffb84d'])[i % 3]; P.set(x - 1, y + 1, c); P.set(x + 1, y + 1, c); P.set(x, y, c); P.set(x, y + 2, c); P.set(x, y + 1, '#d98a2b'); }); } },
	rock: { w: 22, h: 15, draw(P, v) { stone(P, 8, 14, 13, 10 + v * 2, GREY, v); stone(P, 16, 14, 8, 6, GREY, v + 5); P.line('#2f383d'); } },
	snowrock: { w: 22, h: 15, draw(P, v) { stone(P, 9, 14, 14, 11, ['#6b7c8e', '#8fa2b3', '#aebfce'], v); P.disc(8, 4, 5, '#ffffff', 0.5); P.disc(12, 6, 3, '#dbe9f4', 0.5); P.line('#3b4a5a'); } },
	searock: { w: 26, h: 8, draw(P, v) { stone(P, 9, 6, 11, 5, GREY, v); stone(P, 19, 6, 7, 3, GREY, v + 3); P.rect(2, 6, 21, 1, '#d6eefc'); P.rect(0, 7, 5, 1, '#d6eefc'); P.rect(19, 7, 6, 1, '#d6eefc'); } },
	stump: { w: 18, h: 13, draw(P) { shaft(P, 4, 10, 5, 12, ['#5d3b25', '#7b5033', '#9a6a45']); P.rect(2, 10, 14, 2, '#5d3b25'); P.disc(9, 4, 5, '#d8b07c', 0.5); P.disc(9, 4, 2.6, '#b98a58', 0.5); P.line('#2e1c10'); } },
	column: { w: 20, h: 44, draw(P, v) { const top = v ? 20 : 6, pal = ['#7d7a70', '#a8a598', '#cbc8b9']; shaft(P, 4, 12, top, 39, pal); for (let y = top; y < 39; y++) { P.set(7, y, pal[1]); P.set(10, y, pal[0]); P.set(13, y, '#6a675e'); } P.rect(2, 38, 16, 5, pal[1]); P.rect(2, 38, 16, 1, pal[2]); P.rect(14, 39, 4, 4, pal[0]); if (!v) { P.rect(2, 2, 16, 5, pal[1]); P.rect(2, 2, 16, 1, '#e4e1d2'); P.rect(14, 3, 4, 4, pal[0]); } else for (let x = 4; x < 16; x++) for (let y = 0; y < 2 + rnd(x >> 1, 3, 3) * 7; y++) P.d[((top + y) * 20 + x) * 4 + 3] = 0; for (const [x, y] of [[4, 34], [5, 35], [6, 33], [5, 30], [15, 26]]) P.rect(x, y, 2, 2, '#6f9a52'); P.line('#3c3a33'); } },
	rubble: { w: 26, h: 12, draw(P, v) { const pal = ['#7d7a70', '#a8a598', '#cbc8b9']; for (const [x, y, w, h] of v ? [[2, 4, 10, 7], [13, 6, 7, 5], [20, 8, 4, 3]] : [[3, 7, 6, 4], [10, 3, 11, 8], [22, 8, 3, 3]]) { P.rect(x, y, w, h, pal[1]); P.rect(x, y, w, 2, pal[2]); P.rect(x + w - 2, y + 2, 2, h - 2, pal[0]); } P.line('#3c3a33'); } },
	pillar: { w: 30, h: 46, draw(P, v) { for (const [x, w, top] of v ? [[3, 8, 20], [11, 9, 4], [20, 7, 14]] : [[2, 7, 12], [9, 8, 2], [17, 9, 22]]) { shaft(P, x, w, top, 44, BASALT); P.rect(x, top, w, 2, BASALT[3]); for (let y = top + 9; y < 42; y += 11) P.rect(x, y, w, 1, BASALT[0]); } P.line('#15131b'); } },
	crystal: { w: 28, h: 30, draw(P, v) { const pal = v ? ['#5b3fa8', '#8f6be0', '#c3a6ff'] : ['#2b6fa8', '#4fb0e0', '#a6e6ff']; gem(P, 8, 28, 16, 7, pal, -0.25); gem(P, 20, 28, 13, 6, pal, 0.3); gem(P, 14, 29, 25, 9, pal, 0); P.line(v ? '#24164d' : '#0f2f4d'); } },
	isle: { w: 44, h: 46, far: true, draw(P, v) { P.disc(22, 41, 19, '#d6eefc', 0.24); P.disc(22, 40, 17, '#cdb877', 0.26); P.disc(20, 39, 14, '#ecdba2', 0.24); for (let y = 12; y < 40; y++) { const x = 20 + Math.round(Math.sin((40 - y) / 15) * (v ? 5 : -5)); P.rect(x, y, 3, 1, y % 4 ? '#9a7146' : '#6f4e2f'); P.set(x, y, '#bd9160'); } const tx = 21 + (v ? 5 : -5); for (let i = 0; i < 6; i++) { const a = -2.9 + i * 0.95; for (let q = 0; q < 13; q++) { const x = tx + Math.cos(a) * q * 1.15, y = 12 + Math.sin(a) * q * 0.55 + q * q * 0.05; P.rect(x, y, 2, 2, i % 2 ? '#4f9a45' : '#3a7f3c'); if (q % 2) P.set(x, y, '#7cc862'); P.set(x + 1, y + 2, '#2d6432'); } } P.rect(tx - 1, 12, 2, 2, '#7a4a24'); P.rect(tx + 2, 13, 2, 2, '#8d5a2e'); } },
	crate: { w: 20, h: 20, draw(P) { P.rect(1, 4, 18, 15, '#a87443'); P.rect(1, 1, 18, 4, '#c9965f'); P.rect(1, 4, 18, 2, '#7d5230'); P.rect(1, 17, 18, 2, '#7d5230'); P.rect(1, 4, 2, 15, '#7d5230'); P.rect(17, 4, 2, 15, '#6a4426'); for (let i = 0; i < 11; i++) { P.set(4 + i, 6 + i, '#7d5230'); P.set(5 + i, 6 + i, '#c9965f'); } P.line('#2e1c10'); } },
	barrel: { w: 18, h: 21, draw(P) { for (let y = 2; y < 20; y++) { const half = 6 + Math.round(Math.sin((y - 2) / 17 * Math.PI) * 2); for (let x = -half; x <= half; x++) P.set(9 + x, y, x < -half * 0.3 ? '#c08a55' : x > half * 0.45 ? '#7d5230' : x % 3 ? '#a87443' : '#8f6138'); } for (const y of [5, 15]) P.rect(2, y, 14, 2, '#5f6a70'); P.disc(9, 2, 6, '#8f6138', 0.3); P.line('#2e1c10'); } },
	lamp: { w: 14, h: 34, draw(P) { P.rect(6, 10, 2, 21, '#4b4652'); P.rect(3, 31, 8, 2, '#5d566a'); P.disc(7, 6, 5.4, '#b8721f'); P.disc(7, 6, 4, '#ffc247'); P.disc(7, 6, 2.2, '#fff3c0'); P.rect(4, 0, 6, 1, '#5d566a'); P.line('#1f1a24'); } },
	spike: { w: 22, h: 36, draw(P, v) { for (const [x, h, w] of v ? [[8, 30, 9], [16, 16, 7]] : [[13, 33, 10], [5, 19, 7]]) for (let y = 0; y < h; y++) { const half = Math.max(0.4, w / 2 * (y / h) ** 0.8 + (y % 7 === 0 ? 0.6 : 0)); for (let i = Math.round(-half); i <= half; i++) P.set(x + i, 34 - h + y, i < -half * 0.2 ? EARTH[2] : i > half * 0.35 ? EARTH[0] : EARTH[1]); } P.line('#1f1713'); } },
	crag: { w: 34, h: 46, draw(P, v) { const pal = ['#2b2024', '#463337', '#64494a', '#86605a']; stone(P, 20, 45, 22, 40 - v * 8, pal, v); stone(P, 9, 45, 13, 22 + v * 6, pal, v + 4); for (let y = 22; y < 44; y++) P.set(20 + Math.round(Math.sin(y * 0.6) * 2), y, y % 5 ? '#ff7a2a' : '#ffd23c'); P.line('#150d10'); } },
	dead: { w: 30, h: 42, draw(P, v) { const c = ['#241b1c', '#3a2c2c', '#574342']; shaft(P, 13, 4, 14, 41, c); const arm = (x, y, dx, n) => { for (let i = 0; i < n; i++) { P.rect(x + dx * i, y - i * 0.8, 2, 2, i % 3 ? c[1] : c[2]); } }; arm(14, 24, v ? 1 : -1, 10); arm(15, 18, v ? -1 : 1, 11); arm(14, 14, 0.4, 12); P.rect(11, 39, 8, 2, c[0]); P.line('#0f0a0b'); } },
	ember: { w: 26, h: 9, draw(P, v) { P.disc(13, 4, 11, '#2b1a18', 0.34); P.disc(13, 4, 9, '#c33f16', 0.33); P.disc(12 + v, 4, 6.5, '#ff8a2a', 0.3); P.disc(11 + v, 4, 3.2, '#ffe07a', 0.3); } },
};
/** One thing's picture: { w, h, d } (rgba). */
export function sprite(k, v) { const S = SPRITES[k], P = pic(S.w, S.h); S.draw(P, v); return P; }

// the grounds: [flat colour, its shade, its light, mark a, mark b]
const GROUND = {
	grass: ['#5fa04e', '#579647', '#69ab56', '#47833b', '#82c269'], moss: ['#467a44', '#3f703e', '#4f864a', '#335f36', '#669a55'], flags: ['#8a8c7e', '#818476', '#949687', '#686b5f', '#a5a796'],
	basalt: ['#3d3948', '#37333f', '#454151', '#2a2731', '#5b5568'], planks: ['#7d5638', '#744f33', '#875f3f', '#54371f', '#9a704c'], cavern: ['#5a4a3f', '#524338', '#635247', '#3e3129', '#776355'],
	snow: ['#dfeaf3', '#d3e1ed', '#ebf3f9', '#b9cede', '#ffffff'], scorch: ['#40302f', '#392a2a', '#493837', '#2a1e1f', '#64494a'],
};
export const TILE_PX = 256;   // (the ground's picture: eight tiles of it, and it joins on all sides)
export function groundPic(kind) {
	const [flat, shade, glow, a, b] = GROUND[kind], N = TILE_PX, P = pic(N, N), C = [flat, shade, glow].map(hex);
	const noise = (x, y, step, k) => { const n = N / step, i = Math.floor(x / step), j = Math.floor(y / step), s = (f) => f * f * (3 - 2 * f), p = s(x / step - i), q = s(y / step - j), v = (c, d) => rnd((c + n) % n, (d + n) % n, k); return (v(i, j) * (1 - p) + v(i + 1, j) * p) * (1 - q) + (v(i, j + 1) * (1 - p) + v(i + 1, j + 1) * p) * q; };
	for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const n = noise(x, y, 64, 1) * 0.65 + noise(x, y, 16, 2) * 0.35; P.set(x, y, n > 0.58 ? C[1] : n < 0.4 ? C[2] : C[0]); }
	const put = (x, y, c) => P.set(((x % N) + N) % N, ((y % N) + N) % N, c);
	if (kind === 'flags' || kind === 'planks' || kind === 'basalt') {   // laid: slabs, boards, six-sided heads
		const th = kind === 'planks' ? 16 : 32;
		for (let r = 0; r < N / th; r++) { const len = kind === 'planks' ? 64 : 32, off = kind === 'planks' ? Math.floor(rnd(r, 0, 9) * 64) : (r & 1) * 16; for (let x = 0; x < N; x++) { put(x, r * th, a); put(x, r * th + 1, b); } for (let x = off; x < N + off; x += len) for (let y = 1; y < th; y++) { put(x, r * th + y, a); put(x + 1, r * th + y, b); } }
		for (let i = 0; i < 90; i++) { const x = Math.floor(rnd(i, 1, 9) * N), y = Math.floor(rnd(i, 2, 9) * N), w = 3 + Math.floor(rnd(i, 3, 9) * 6); for (let q = 0; q < w; q++) put(x + q, y + (kind === 'planks' ? 0 : (q >> 1) % 2), a); }
		if (kind === 'flags') for (let i = 0; i < 46; i++) { const x = Math.floor(rnd(i, 4, 9) * N), y = Math.floor(rnd(i, 5, 9) * 8) * 32; for (let q = 0; q < 7; q++) put(x + q, y - Math.floor(rnd(i, q, 8) * 3), q % 2 ? '#6f9a52' : '#5d8a45'); }
	} else for (let gy = 0; gy < 20; gy++) for (let gx = 0; gx < 20; gx++) {   // marks on a loose grid, and whole stretches with none
		const q = rnd(gx, gy, 12); if (q > 0.62) continue;
		const x = Math.floor((gx + rnd(gx, gy, 13)) * 12.8), y = Math.floor((gy + rnd(gx, gy, 14)) * 12.8);
		if (kind === 'grass' || kind === 'moss') { put(x, y, a); put(x, y + 1, a); put(x - 2, y - 1, a); put(x - 1, y, a); put(x + 2, y - 1, a); put(x + 1, y, a); put(x - 2, y - 2, b); put(x, y - 1, b); put(x + 2, y - 2, b); }
		else if (kind === 'snow') { for (let i = 0; i < 6; i++) put(x + i, y + (i === 0 || i === 5 ? 0 : 1), a); for (let i = 1; i < 5; i++) put(x + i, y, b); }
		else if (kind === 'scorch' && q < 0.16) { let cx = x, cy = y; for (let i = 0; i < 12; i++) { put(cx, cy, i % 4 ? '#c8481c' : '#ffb13c'); put(cx, cy + 1, '#231517'); cx++; if (rnd(gx + i, gy, 15) < 0.45) cy += rnd(gx, gy + i, 16) < 0.5 ? -1 : 1; } }
		else { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) put(x + i, y + j, j === 2 || i === 3 ? a : b); }
	}
	return P;
}
