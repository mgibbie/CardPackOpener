// pokespire/js/cardpix.js — G2: CARDS AS PIXEL PAINTINGS (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start
// building G2"; card pictures "Drawn by rule"). A card's picture was a smooth vector drawing beside pixel Pokemon: two
// styles on one screen. Here every card's picture is a small pixel scene (80 x 48), built in layers from the card's
// own data, as the vector one was:
//   - a banded sky in its type's colours;
//   - its type's own motif (flames, waves, blades of grass, bolts, crystals, bubbles, dunes...), placed from the
//     card's id, so two cards of a type never look the same and a card always looks the same;
//   - the figure for what the move does (figureOf: fangs, a slash, a beam, a shield...), the same one the fight draws;
//   - sparks of light.
// It is ALIVE: 4 frames (flames flicker, water rolls, the figure moves). Pure: paintCard only paints what it is
// handed, on any 2d context; no DOM, nothing of a fight. Painted art in pokespire/art/ still wins for a card.

import { figureOf, TYPE_ART } from './cardart.js';
import { MARK_LIFE, HEADS, drawHead, drawMark } from './figures.js';
import { kitOf, rngOf } from './particles.js';

/** A card picture's size in its own pixels (the frame's window is 5 : 3). */
export const PIX_W = 80, PIX_H = 48;
/** Frames in a card's loop. */
export const FRAMES = 4;

const R = Math.round;
const px = (g, x, y, w = 1, h = 1) => g.fillRect(R(x), R(y), w, h);
const hex3 = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mixc = (a, b, t) => { const x = hex3(a), y = hex3(b); return '#' + [0, 1, 2].map((i) => Math.max(0, Math.min(255, R(x[i] + (y[i] - x[i]) * t))).toString(16).padStart(2, '0')).join(''); };

// ---------------------------------------------------------------- each type's motif
// (g: the context; r: the card's own stream of numbers; c: its type's colours [deep, mid, light, spark]; f: the frame)
const MOTIFS = {
	Normal(g, r, c, f) { g.fillStyle = c[2]; for (let i = 0; i < 9; i++) { const a = i * 0.7 + r() * 0.3, len = 30 + r() * 30; for (let k = 6 + ((i + f) % 2) * 2; k < len; k += 3) px(g, 40 + Math.cos(a) * k, 24 + Math.sin(a) * k * 0.6); } },
	Fire(g, r, c, f) { for (let x = 0; x < PIX_W; x += 3) { const h = 6 + R(r() * 14) + ((R(x / 3) + f) % 2) * 2; g.fillStyle = c[1]; px(g, x, PIX_H - h, 3, h); g.fillStyle = c[2]; px(g, x + 1, PIX_H - h + 3, 1, Math.max(1, h - 5)); g.fillStyle = c[3]; if (h > 12) px(g, x + 1, PIX_H - 4, 1, 2); } },
	Water(g, r, c, f) { for (let row = 0; row < 5; row++) { const y = 26 + row * 5, ph = r() * 6; g.fillStyle = row % 2 ? c[1] : mixc(c[1], c[0], 0.4); px(g, 0, y, PIX_W, 5); g.fillStyle = c[2]; for (let x = 0; x < PIX_W; x += 2) if (Math.sin(x * 0.3 + ph + f * 1.57) > 0.55) px(g, x, y, 2, 1); } },
	Grass(g, r, c, f) { for (let x = 0; x < PIX_W; x += 2) { const h = 5 + R(r() * 13), sway = (R(x / 2) + f) % 4 === 0 ? 1 : 0; g.fillStyle = r() < 0.5 ? c[1] : mixc(c[1], c[0], 0.35); px(g, x + sway, PIX_H - h, 1, h); px(g, x + 1, PIX_H - h + 2, 1, h - 2); } g.fillStyle = c[2]; for (let i = 0; i < 6; i++) { const lx = r() * PIX_W, ly = 6 + r() * 20 + ((i + f) % 4); px(g, lx, ly, 2, 1); px(g, lx + 1, ly - 1); } },
	Electric(g, r, c, f) { for (let i = 0; i < 3; i++) { let x = 8 + r() * 64, y = 0; if ((i + f) % 3 === 0) continue; g.fillStyle = i % 2 ? c[2] : c[3]; while (y < PIX_H - 6) { const nx = x + (r() - 0.5) * 10, ny = y + 4 + r() * 5; const n = Math.max(1, R(ny - y)); for (let k = 0; k <= n; k++) px(g, x + ((nx - x) * k) / n, y + k); x = nx; y = ny; } } },
	Ice(g, r, c, f) { for (let i = 0; i < 7; i++) { const x = R(4 + r() * 72), y = R(6 + r() * 36), s = 2 + R(r() * 4); g.fillStyle = (i + f) % 4 === 0 ? c[3] : c[2]; for (let k = 0; k <= s; k++) { px(g, x - k, y - s + k, k * 2 + 1, 1); px(g, x - k, y + s - k, k * 2 + 1, 1); } g.fillStyle = c[1]; px(g, x, y - s + 1, 1, s * 2 - 1); } },
	Fighting(g, r, c, f) { g.fillStyle = c[1]; for (let i = 0; i < 12; i++) { const a = i * 0.524 + r() * 0.2, r0 = 12 + ((i + f) % 2) * 3, r1 = 34 + r() * 10; for (let k = r0; k < r1; k += 2) px(g, 40 + Math.cos(a) * k, 24 + Math.sin(a) * k * 0.65, 2, 1); } },
	Poison(g, r, c, f) { for (let i = 0; i < 10; i++) { const x = R(4 + r() * 72), y0 = r() * PIX_H, y = R((((y0 - f * 3) % PIX_H) + PIX_H) % PIX_H), s = 1 + R(r() * 3); g.fillStyle = c[2]; px(g, x, y, s + 1, 1); px(g, x, y + s, s + 1, 1); px(g, x - 1, y + 1, 1, Math.max(1, s - 1)); px(g, x + s + 1, y + 1, 1, Math.max(1, s - 1)); g.fillStyle = c[3]; px(g, x, y + 1); } g.fillStyle = mixc(c[1], c[0], 0.3); px(g, 0, PIX_H - 6, PIX_W, 6); },
	Ground(g, r, c, f) { for (let k = 0; k < 2; k++) { const a = 4 + r() * 5, p = r() * 6, fr = 0.05 + r() * 0.05; g.fillStyle = k ? c[1] : mixc(c[1], c[2], 0.4); for (let x = 0; x < PIX_W; x += 2) { const h = R(10 + k * 6 + Math.sin(x * fr + p) * a); px(g, x, PIX_H - h, 2, h); } } g.fillStyle = c[2]; for (let i = 0; i < 6; i++) px(g, R(r() * PIX_W) + (f % 2), PIX_H - 3 - R(r() * 8), 2, 1); },
	Flying(g, r, c, f) { for (let i = 0; i < 6; i++) { const y = R(5 + r() * 36), len = 8 + R(r() * 16), x = R((((r() * PIX_W + f * (3 + i)) % (PIX_W + 20)) + PIX_W + 20) % (PIX_W + 20)) - 20; g.fillStyle = i % 2 ? c[2] : c[3]; px(g, x, y, len, 1); px(g, x + 3, y + 1, Math.max(1, len - 6), 1); } },
	Psychic(g, r, c, f) { const cx = 20 + r() * 40, cy = 14 + r() * 18; for (let k = 0; k < 4; k++) { const rad = 5 + k * 7 + f * 1.5; g.fillStyle = k % 2 ? c[2] : c[1]; const n = R(rad * 5); for (let i = 0; i < n; i += 2) { const a = (i / n) * 6.2832; px(g, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.7); } } },
	Bug(g, r, c, f) { const cx = 10 + r() * 60, cy = 4 + r() * 12; g.fillStyle = c[2]; for (let i = 0; i < 9; i++) { const a = 0.2 + i * 0.34; for (let k = 0; k < 60; k += 2) px(g, cx + Math.cos(a) * k, cy + Math.sin(a) * k); } for (let k = 10; k < 60; k += 10 + (f % 2)) for (let i = 0; i < 40; i++) { const a = 0.2 + (i / 40) * 2.72; px(g, cx + Math.cos(a) * k, cy + Math.sin(a) * k); } },
	Rock(g, r, c, f) { for (let i = 0; i < 6; i++) { const x = R(r() * PIX_W), w = 8 + R(r() * 12), h = 6 + R(r() * 12); for (let y = 0; y < h; y++) { const half = R((w / 2) * Math.min(1, 0.4 + y / h)); g.fillStyle = y < 2 ? c[2] : c[1]; px(g, x - half, PIX_H - h + y, half * 2, 1); } g.fillStyle = c[0]; px(g, x + 1, PIX_H - h + 3, R(w / 4), Math.max(1, h - 4)); } },
	Ghost(g, r, c, f) { for (let i = 0; i < 6; i++) { const x0 = 6 + r() * 68, ph = r() * 6; g.fillStyle = i % 2 ? c[2] : c[1]; for (let y = PIX_H; y > 6 + r() * 14; y -= 1) px(g, x0 + Math.sin(y * 0.3 + ph + f * 1.2) * 3, y); } },
	Dragon(g, r, c, f) { for (let row = 0; row < 6; row++) for (let x = (row % 2) * 5 - 5; x < PIX_W; x += 10) { g.fillStyle = (row + R(x / 10) + f) % 5 === 0 ? c[3] : c[1]; const y = 20 + row * 5; for (let k = 0; k < 10; k++) px(g, x + k, y + R(Math.sin((k / 9) * 3.1416) * 4)); } },
	Dark(g, r, c, f) { g.fillStyle = c[2]; const mx = 52 + r() * 16; for (let y = -6; y <= 6; y++) { const w = R(Math.sqrt(36 - y * y)); px(g, mx - w, 12 + y, w * 2 + 1, 1); } g.fillStyle = c[0]; for (let y = -6; y <= 6; y++) { const w = R(Math.sqrt(36 - y * y)); px(g, mx - w + 4, 10 + y, w * 2 + 1, 1); } g.fillStyle = '#0c0a10'; for (let x = 0; x < PIX_W; x += 6) { const h = 8 + R(r() * 16) + ((R(x / 6) + f) % 3 === 0 ? 1 : 0); for (let y = 0; y < h; y++) px(g, x + R((y / h) * 3), PIX_H - y, Math.max(1, 6 - R((y / h) * 6)), 1); } },
	Steel(g, r, c, f) { for (let y = 0; y < PIX_H; y += 12) for (let x = (R(y / 12) % 2) * 8 - 8; x < PIX_W; x += 16) { g.fillStyle = c[1]; px(g, x, y, 15, 11); g.fillStyle = c[2]; px(g, x, y, 15, 1); px(g, x, y, 1, 11); g.fillStyle = c[0]; px(g, x + 14, y, 1, 11); px(g, x, y + 10, 15, 1); g.fillStyle = (R(x / 16) + R(y / 12) + f) % 4 === 0 ? c[3] : c[2]; px(g, x + 2, y + 2); px(g, x + 12, y + 8); } },
	Fairy(g, r, c, f) { for (let i = 0; i < 14; i++) { const x = R(3 + r() * 74), y = R(3 + r() * 42), big = (i + f) % 4 === 0; g.fillStyle = i % 2 ? c[3] : c[2]; px(g, x, y); if (big) { px(g, x - 1, y); px(g, x + 1, y); px(g, x, y - 1); px(g, x, y + 1); } } },
};

/**
 * Paints one frame of a card's picture. g: a 2d context (the page's canvas, or anything with fillRect, fillStyle and
 * globalAlpha); card: the card; frame: 0 .. FRAMES - 1.
 */
export function paintCard(g, card, frame = 0) {
	const type = Object.prototype.hasOwnProperty.call(TYPE_ART, card.type) ? card.type : 'Normal', c = TYPE_ART[type], f = ((frame | 0) % FRAMES + FRAMES) % FRAMES;
	const r = rngOf('pix|' + card.id);
	g.globalAlpha = 1;
	// the sky: 6 flat bands, the type's deep colour above and its middle one below, lit from one side
	const lit = r() < 0.5;
	for (let i = 0; i < 6; i++) { g.fillStyle = mixc(c[0], c[1], (i / 5) * 0.85); px(g, 0, i * 8, PIX_W, 8); }
	g.fillStyle = mixc(c[1], c[2], 0.5); g.globalAlpha = 0.35;
	for (let k = 0; k < 16; k++) px(g, lit ? 0 : PIX_W - (40 - k * 2), k, 40 - k * 2, 1);
	g.globalAlpha = 1;
	MOTIFS[type](g, r, c, f);
	// the figure for what the move does, drawn as the fight draws it, in the type's own bits' colours
	const fig = figureOf(card), cols = kitOf(type).cols, cx = 40, cy = 24;
	// (so the figure reads on any motif: a faint plate behind it, and the figure itself drawn twice, first as its own
	//  dark shadow one pixel down and to the right, then in its colours)
	g.globalAlpha = 0.16; g.fillStyle = '#000000'; for (let y = -15; y <= 15; y++) { const w = R(Math.sqrt(225 - y * y) * 1.5); px(g, cx - w, cy + y, w * 2 + 1, 1); } g.globalAlpha = 1;
	const shade = { fillRect: (x, y, w, h) => g.fillRect(x + 1, y + 1, w, h), set fillStyle(v) { /* its shadow is one colour */ }, set globalAlpha(v) { /* and solid */ } };
	for (const pass of [shade, g]) {
	if (pass === shade) { g.globalAlpha = 0.8; g.fillStyle = '#0c0a10'; } else g.globalAlpha = 1;
	if (HEADS.includes(fig)) {
		// (a head is shown in flight, a little further each frame; a falling one comes down)
		const fall = fig === 'bolt' || fig === 'boulder' || fig === 'starfall', k = (f + 1) / FRAMES;
		drawHead(pass, { kind: fig, x0: fall ? cx : 12, y0: fall ? 2 : cy, dir: 1, age: f, big: 1.6 }, fall ? cx : 22 + 30 * k, fall ? 8 + 22 * k : cy, cols);
	} else {
		const kind = MARK_LIFE[fig] ? fig : 'impact', life = MARK_LIFE[kind];
		drawMark(pass, { kind, x: cx, y: cy, age: Math.min(life - 3, R(((f + 1) / (FRAMES + 1)) * life * 0.7)), life, big: 1.5, dir: 1 }, cols);
	}
	}
	// sparks of light: a few of the type's brightest colour, one of them twinkling each frame
	g.globalAlpha = 1; g.fillStyle = c[3];
	for (let i = 0; i < 6; i++) { const sx = R(2 + r() * 76), sy = R(2 + r() * 44); if ((i + f) % 3 === 0) { px(g, sx - 1, sy, 3, 1); px(g, sx, sy - 1, 1, 3); } else px(g, sx, sy); }
	// the edge of the window, darkened (flat, 2 pixels: a frame, not a soft vignette)
	g.globalAlpha = 0.3; g.fillStyle = '#000000'; px(g, 0, 0, PIX_W, 2); px(g, 0, PIX_H - 2, PIX_W, 2); px(g, 0, 2, 2, PIX_H - 4); px(g, PIX_W - 2, 2, 2, PIX_H - 4);
	g.globalAlpha = 1;
}

