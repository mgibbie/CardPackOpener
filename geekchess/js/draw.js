// geekchess/js/draw.js — Geek Chess's board and pieces on a canvas (Plans/GEEK_CHESS_PLAN.md section 2, the owner's pick:
// 2D, drawn to read like Passant's). A board of separate rounded tiles with a lit top and a dark side face, seen from a
// slight tilt (rows a little shorter than columns), file and rank labels outside it; pieces cel-shaded (a lit left, a
// shaded right), outlined dark, with a soft shadow, standing up out of their squares. All our own drawing.
//
//   const view = makeView(canvas);  view.draw(state, ui)  view.squareAt(clientX, clientY) -> sq | -1
//   ui: { sel, targets: [{ to, cap }], cursor, last: { from, to }, theme, flash: [{ sq, t }] }
import { PIECES } from './content/pieces.js';
import { TERRAIN } from './content/terrain.js';
// a special square's colour and letter (its name's first letter)
const SQUARE = { gilded: '#f2c94c', aegis: '#5aa9e6', halo: '#c79bff', snare: '#5bbf6a', mirror: '#9fe7f5', hex: '#7a3fb0', spring: '#7fd1a0', pit: '#2b2b30', purse: '#e0b040', frost: '#bfe8ff', wall: '#6b6f7a', commission: '#ff9f5a', duck: '#f4d03f', water: '#3a8fd8' };

export const THEMES = Object.freeze([
	{ name: 'Glacier', light: '#b2dafd', dark: '#0864a5', side: '#05426e', lightSide: '#7fb3dc', back: '#0b3b52' },
	{ name: 'Rosewood', light: '#e0c0c0', dark: '#382820', side: '#22170f', lightSide: '#b08f8f', back: '#2b1d18' },
	{ name: 'Brass', light: '#fde28b', dark: '#22485b', side: '#14303e', lightSide: '#c9ad5a', back: '#2b2f1c' },
	{ name: 'Slate', light: '#c9cdd4', dark: '#4a5260', side: '#30363f', lightSide: '#9aa0a8', back: '#1d2026' },
]);
export const SIDES = Object.freeze([
	{ body: '#f2ecdf', shade: '#c9c0ae', lit: '#ffffff', line: '#1a1c24', accent: '#2ec4e8' },   // you: ivory, cyan trim
	{ body: '#3d3f4a', shade: '#2a2b33', lit: '#5a5d6b', line: '#0b0c10', accent: '#ff6452' },   // the opponent: charcoal, coral trim
]);
const HI = { sel: '#0fcdff', move: '#fdd9fe', cap: '#ff6452', last: 'rgba(255,230,120,0.32)', cursor: '#ffffff' };
const TILT = 0.86;   // a row's height over a column's width: the board seen from a little in front

// ---------------------------------------------------------------- the pieces, in a 100 x 120 box (x -50..50, y 0 up to -120)
const BASE = [{ rect: [-34, -14, 68, 14, 6] }, { rect: [-26, -22, 52, 9, 4] }];
const P = (pts) => ({ poly: pts });
// (the horse's head the knight's compounds share, lower than the knight's own so that a crown fits on it)
const HORSE = [...BASE, P([[-22, -22], [24, -22], [22, -42], [28, -58], [25, -74], [13, -87], [-11, -84], [-30, -65], [-28, -54], [-15, -54], [-7, -59], [-12, -44], [-22, -34]]), { eye: [-6, -73] }, { mane: [[19, -80], [25, -60]] }];
const SHAPES = {
	P: [...BASE, P([[-18, -22], [18, -22], [10, -58], [-10, -58]]), { rect: [-16, -64, 32, 7, 3], accent: 1 }, { circle: [0, -78, 15] }],
	R: [...BASE, P([[-22, -22], [22, -22], [18, -78], [-18, -78]]), { rect: [-22, -84, 44, 7, 2], accent: 1 }, P([[-26, -84], [26, -84], [26, -104], [16, -104], [16, -96], [6, -96], [6, -104], [-6, -104], [-6, -96], [-16, -96], [-16, -104], [-26, -104]])],
	B: [...BASE, P([[-16, -22], [16, -22], [10, -62], [-10, -62]]), { rect: [-16, -68, 32, 7, 3], accent: 1 }, P([[0, -114], [16, -92], [12, -70], [-12, -70], [-16, -92]]), { slit: [[5, -100], [-5, -86]] }, { circle: [0, -116, 5] }],
	N: [...BASE, P([[-22, -22], [24, -22], [22, -48], [30, -66], [27, -84], [14, -100], [4, -106], [-2, -97], [-12, -93], [-30, -72], [-28, -61], [-15, -61], [-7, -67], [-12, -48], [-22, -36]]), { eye: [-6, -84] }, { mane: [[18, -96], [26, -70]] }],
	Q: [...BASE, P([[-20, -22], [20, -22], [12, -70], [-12, -70]]), { rect: [-15, -76, 30, 7, 3], accent: 1 }, P([[-24, -100], [-14, -76], [14, -76], [24, -100], [12, -88], [0, -106], [-12, -88]]), { circle: [-24, -102, 5], accent: 1 }, { circle: [0, -109, 5], accent: 1 }, { circle: [24, -102, 5], accent: 1 }],
	K: [...BASE, P([[-20, -22], [20, -22], [12, -72], [-12, -72]]), { rect: [-18, -84, 36, 12, 3], accent: 1 }, P([[-18, -84], [18, -84], [12, -98], [-12, -98]]), { rect: [-4, -120, 8, 24, 2] }, { rect: [-12, -113, 24, 8, 2] }],
	archer: [...BASE, P([[-20, -22], [20, -22], [14, -70], [0, -98], [-14, -70]]), { circle: [0, -78, 8], hole: 1 }, { bow: [[20, -96], [36, -60], [20, -26]] }],
	camel: [...BASE, P([[-30, -22], [26, -22], [28, -40], [22, -58], [12, -62], [6, -52], [-2, -66], [-12, -60], [-18, -50], [-24, -60], [-28, -80], [-36, -86], [-42, -80], [-34, -70], [-30, -44]]), { eye: [-34, -80] }],
	cannon: [{ circle: [-16, -14, 13] }, { circle: [18, -14, 13] }, P([[-34, -36], [24, -62], [30, -48], [-28, -22]]), { circle: [30, -55, 7], accent: 1 }],
	squire: [...BASE, P([[-18, -22], [18, -22], [10, -58], [-10, -58]]), { rect: [-16, -64, 32, 7, 3], accent: 1 }, { ...P([[-2, -94], [4, -114], [26, -112], [18, -98], [8, -92]]), accent: 1 }, P([[-16, -64], [-18, -82], [-9, -96], [9, -96], [18, -82], [16, -64]]), { slit: [[-11, -80], [11, -80]] }],   // a pawn in a plumed helmet
	mitre: [...BASE, P([[-18, -22], [18, -22], [12, -60], [-12, -60]]), { rect: [-20, -67, 40, 8, 3], accent: 1 }, P([[0, -100], [12, -119], [25, -94], [18, -67], [-18, -67], [-25, -94], [-12, -119]]), { rect: [-3.5, -95, 7, 24, 2], accent: 1 }, { rect: [-10, -88, 20, 6, 2], accent: 1 }],   // a bishop's hat
	archbishop: [...HORSE, P([[3, -117], [18, -99], [15, -85], [-9, -85], [-12, -99]]), { slit: [[8, -106], [-1, -94]] }, { circle: [3, -118, 4.5], accent: 1 }],
	chancellor: [...HORSE, P([[-17, -84], [25, -84], [25, -111], [16, -111], [16, -102], [8, -102], [8, -111], [0, -111], [0, -102], [-8, -102], [-8, -111], [-17, -111]]), { rect: [-15, -90, 38, 6, 2], accent: 1 }],
	amazon: [...HORSE, P([[-20, -108], [-11, -84], [19, -84], [28, -108], [14, -97], [4, -113], [-6, -97]]), { circle: [-20, -110, 4.5], accent: 1 }, { circle: [4, -115, 4.5], accent: 1 }, { circle: [28, -110, 4.5], accent: 1 }],
	buffalo: [...BASE, P([[-30, -22], [30, -22], [22, -62], [-22, -62]]), { ...P([[-14, -76], [-36, -82], [-45, -110], [-31, -97], [-12, -95]]), accent: 1 }, { ...P([[14, -76], [36, -82], [45, -110], [31, -97], [12, -95]]), accent: 1 }, P([[-19, -100], [19, -100], [22, -78], [14, -50], [-14, -50], [-22, -78]]), { eye: [-10, -80] }, { eye: [10, -80] }, { rect: [-14, -62, 28, 16, 7] }, { eye: [-6, -54] }, { eye: [6, -54] }],
	vampire: [...BASE, P([[-26, -22], [26, -22], [32, -88], [14, -64], [-14, -64], [-32, -88]]), { ...P([[-7, -64], [7, -64], [0, -40]]), accent: 1 }, { circle: [0, -82, 16] }, { ...P([[-17, -80], [-16, -97], [0, -106], [16, -97], [17, -80], [9, -92], [0, -84], [-9, -92]]), hole: 1 }, { eye: [-6, -79] }, { eye: [6, -79] }],   // a high collar and a widow's peak
	dragonking: [...BASE, { ...P([[22, -78], [38, -72], [25, -60]]), accent: 1 }, { ...P([[24, -56], [40, -48], [24, -38]]), accent: 1 }, { ...P([[8, -90], [36, -110], [22, -76]]), accent: 1 }, P([[-20, -22], [24, -22], [27, -58], [20, -82], [4, -92], [-12, -88], [-40, -72], [-41, -62], [-24, -57], [-9, -60], [-5, -48], [-18, -34]]), { eye: [-8, -77] }, { slit: [[-36, -65], [-20, -66]] }, { rect: [-8, -119, 7, 26, 2] }, { rect: [-15, -112, 21, 7, 2] }],   // a dragon's head under a king's cross
	grasshopper: [...BASE, P([[-30, -40], [26, -46], [32, -60], [-24, -60]]), { circle: [30, -62, 10] }, { legs: [[[-10, -40], [-26, -70], [-34, -22]], [[12, -44], [4, -74], [-4, -22]]] }],
};
function roundRect(ctx, x, y, w, h, r) {
	ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
function shapePath(ctx, sh) {
	if (sh.rect) { const [x, y, w, h, r] = sh.rect; roundRect(ctx, x, y, w, h, r); return true; }
	if (sh.circle) { const [x, y, r] = sh.circle; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); return true; }
	if (sh.poly) { ctx.beginPath(); sh.poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); return true; }
	return false;
}
/** Those that look to one side: the opponent's look the other way. */
const FACES = ['N', 'camel', 'archbishop', 'chancellor', 'amazon', 'dragonking'];
/** What a piece type is drawn as (every type has a figure: geekchess_figures_test.mjs). */
export const lookOf = (type) => { const look = (PIECES[type] && PIECES[type].shape) || type; return SHAPES[look] ? look : null; };
/** One piece, its feet at (cx, cy), `size` pixels wide. */
export function drawPiece(ctx, type, side, cx, cy, size, opts = {}) {
	const look = lookOf(type) || 'P', shapes = SHAPES[look], C = SIDES[side], k = size / 100;
	ctx.save();
	ctx.translate(cx, cy); ctx.scale(k * (side === 1 && FACES.includes(look) ? -1 : 1), k);   // (the opponent's horse faces the other way)
	if (!opts.flat) { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(8, -2, 40, 11, 0, 0, Math.PI * 2); ctx.fill(); }   // its shadow, toward the lower right
	if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
	ctx.lineJoin = 'round'; ctx.lineCap = 'round';
	for (const sh of shapes) {
		if (shapePath(ctx, sh)) {
			ctx.fillStyle = sh.hole ? C.line : sh.accent ? C.accent : C.body; ctx.fill();
			if (!sh.hole) {   // cel shading: the right part in shade, a lit sliver on the left
				ctx.save(); ctx.clip();
				ctx.fillStyle = sh.accent ? 'rgba(0,0,0,0.22)' : C.shade; ctx.fillRect(6, -130, 60, 140);
				ctx.globalAlpha *= 0.55; ctx.fillStyle = sh.accent ? 'rgba(255,255,255,0.5)' : C.lit; ctx.fillRect(-60, -130, 44, 140);
				ctx.restore();
			}
			shapePath(ctx, sh); ctx.strokeStyle = C.line; ctx.lineWidth = 4.5; ctx.stroke();
		} else if (sh.slit) { ctx.strokeStyle = C.line; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(...sh.slit[0]); ctx.lineTo(...sh.slit[1]); ctx.stroke(); }
		else if (sh.eye) { ctx.fillStyle = C.line; ctx.beginPath(); ctx.arc(sh.eye[0], sh.eye[1], 3.6, 0, Math.PI * 2); ctx.fill(); }
		else if (sh.mane) { ctx.strokeStyle = C.accent; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(...sh.mane[0]); ctx.lineTo(...sh.mane[1]); ctx.stroke(); }
		else if (sh.bow) { ctx.strokeStyle = C.line; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(...sh.bow[0]); ctx.quadraticCurveTo(...sh.bow[1], ...sh.bow[2]); ctx.stroke(); ctx.strokeStyle = C.accent; ctx.lineWidth = 4.5; ctx.stroke(); ctx.strokeStyle = C.line; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(...sh.bow[0]); ctx.lineTo(...sh.bow[2]); ctx.stroke(); }
		else if (sh.legs) { ctx.strokeStyle = C.line; ctx.lineWidth = 6; for (const leg of sh.legs) { ctx.beginPath(); ctx.moveTo(...leg[0]); ctx.lineTo(...leg[1]); ctx.lineTo(...leg[2]); ctx.stroke(); } }
	}
	ctx.restore();
}

// ---------------------------------------------------------------- the board
export function makeView(canvas) {
	const ctx = canvas.getContext('2d');
	let geo = null;
	function layout(state) {
		const dpr = window.devicePixelRatio || 1, r = canvas.getBoundingClientRect();
		const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
		if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
		// the board, plus a little over its top row (the pieces stand up out of it) and room under it for the file letters
		const ABOVE = 0.32, BELOW = 0.55, lab = Math.min(W, H) * 0.04;
		const tile = Math.min((W - lab * 2) / (state.w + 0.6), H / (state.h * TILT + ABOVE + BELOW));
		const rowH = tile * TILT, bw = tile * state.w, bh = rowH * state.h;
		geo = { W, H, dpr, tile, rowH, x0: (W - bw) / 2, y0: (H - (bh + (ABOVE + BELOW) * tile)) / 2 + ABOVE * tile, bw, bh, w: state.w, h: state.h };
		return geo;
	}
	/** The square's top-left corner on the canvas (side 0 at the bottom). */
	const cell = (sq) => { const x = sq % geo.w, y = (sq - x) / geo.w; return [geo.x0 + x * geo.tile, geo.y0 + (geo.h - 1 - y) * geo.rowH]; };
	function draw(state, ui = {}) {
		const g = layout(state), T = THEMES[(ui.theme || 0) % THEMES.length], gap = g.tile * 0.07, rad = g.tile * 0.16, depth = g.tile * 0.09;
		ctx.clearRect(0, 0, g.W, g.H);
		// labels
		ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.font = `${Math.round(g.tile * 0.24)}px m6x11, monospace`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
		for (let x = 0; x < g.w; x++) ctx.fillText(String.fromCharCode(97 + x), g.x0 + (x + 0.5) * g.tile, g.y0 + g.bh + g.tile * 0.32);
		for (let y = 0; y < g.h; y++) ctx.fillText(String(y + 1), g.x0 - g.tile * 0.28, g.y0 + (g.h - 1 - y + 0.5) * g.rowH);
		// tiles: a side face under each, then its top
		for (let sq = 0; sq < g.w * g.h; sq++) {
			if (state.holes[sq]) continue;
			const [x, y] = cell(sq), light = ((sq % g.w) + ((sq - (sq % g.w)) / g.w)) % 2 === 1;
			ctx.fillStyle = light ? T.lightSide : T.side; roundRect(ctx, x + gap / 2, y + gap / 2 + depth, g.tile - gap, g.rowH - gap, rad); ctx.fill();
			ctx.fillStyle = light ? T.light : T.dark; roundRect(ctx, x + gap / 2, y + gap / 2, g.tile - gap, g.rowH - gap, rad); ctx.fill();
			ctx.fillStyle = 'rgba(255,255,255,0.14)'; roundRect(ctx, x + gap / 2 + 2, y + gap / 2 + 2, g.tile - gap - 4, (g.rowH - gap) * 0.22, rad * 0.6); ctx.fill();
			if (ui.last && (ui.last.from === sq || ui.last.to === sq)) { ctx.fillStyle = HI.last; roundRect(ctx, x + gap / 2, y + gap / 2, g.tile - gap, g.rowH - gap, rad); ctx.fill(); }
			const t = state.terrain[sq];
			if (t) {   // a special square: an inset of its colour, and its letter
				ctx.globalAlpha = 0.6; ctx.fillStyle = SQUARE[t.k] || '#ffffff'; roundRect(ctx, x + gap * 2, y + gap * 2, g.tile - gap * 4, g.rowH - gap * 4, rad * 0.7); ctx.fill(); ctx.globalAlpha = 1;
				ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.font = `${Math.round(g.tile * 0.26)}px m6x11, monospace`; ctx.fillText((TERRAIN[t.k] ? TERRAIN[t.k].name : t.k)[0], x + g.tile * 0.2, y + g.rowH * 0.24);
			}
			if (state.warn && state.warn.includes(sq)) { ctx.fillStyle = 'rgba(255,60,60,0.32)'; roundRect(ctx, x + gap / 2, y + gap / 2, g.tile - gap, g.rowH - gap, rad); ctx.fill(); ctx.strokeStyle = 'rgba(255,90,90,0.95)'; ctx.lineWidth = g.tile * 0.05; ctx.beginPath(); ctx.moveTo(x + g.tile * 0.25, y + g.rowH * 0.2); ctx.lineTo(x + g.tile * 0.5, y + g.rowH * 0.55); ctx.lineTo(x + g.tile * 0.4, y + g.rowH * 0.8); ctx.moveTo(x + g.tile * 0.5, y + g.rowH * 0.55); ctx.lineTo(x + g.tile * 0.78, y + g.rowH * 0.62); ctx.stroke(); }   // (Crumble: about to fall)
		}
		// the tide (rows under the water) and pieces about to appear
		const B = state.rules && state.rules.boss, tide = B && B.k === 'tide' ? Math.min(g.h, Math.floor((state.turn - 1) / B.every)) : 0;
		for (let y = 0; y < tide; y++) { const [x0, y0] = cell(y * g.w); ctx.fillStyle = 'rgba(40,120,220,0.33)'; ctx.fillRect(x0, y0, g.bw, g.rowH); }
		for (const sp of state.spawns || []) { const [x, y] = cell(sp.sq); ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(200,120,255,0.95)'; ctx.lineWidth = g.tile * 0.05; roundRect(ctx, x + gap * 2, y + gap * 2, g.tile - gap * 4, g.rowH - gap * 4, rad); ctx.stroke(); ctx.setLineDash([]); }
		const ring = (sq, color, width) => { const [x, y] = cell(sq); ctx.strokeStyle = color; ctx.lineWidth = width; roundRect(ctx, x + gap, y + gap, g.tile - gap * 2, g.rowH - gap * 2, rad); ctx.stroke(); };
		if (ui.sel !== undefined && ui.sel >= 0) ring(ui.sel, HI.sel, g.tile * 0.07);
		// pieces, back row first so nearer ones overlap
		const order = Object.values(state.pieces).sort((a, b) => b.sq - a.sq || a.sq % g.w - b.sq % g.w);
		for (const p of order) {
			if (ui.hide && ui.hide === p.id) continue;
			const [x, y] = cell(p.sq);
			const cx = x + g.tile / 2, base = y + g.rowH * 0.8;
			if (p.mods.golden) { ctx.fillStyle = 'rgba(242,201,76,0.55)'; ctx.beginPath(); ctx.ellipse(cx, base, g.tile * 0.36, g.tile * 0.12, 0, 0, Math.PI * 2); ctx.fill(); }
			if (p.status.shield) { ctx.strokeStyle = 'rgba(90,169,230,0.95)'; ctx.lineWidth = g.tile * 0.05; ctx.beginPath(); ctx.ellipse(cx, base, g.tile * 0.38, g.tile * 0.13, 0, 0, Math.PI * 2); ctx.stroke(); }
			drawPiece(ctx, p.type, p.side, cx, base, g.tile * 0.86, p.mods.phantom || p.mods.cloaked ? { alpha: 0.55 } : {});
			if (p.status.blessed) { ctx.strokeStyle = 'rgba(255,220,120,0.95)'; ctx.lineWidth = g.tile * 0.04; ctx.beginPath(); ctx.ellipse(cx, y - g.tile * 0.12, g.tile * 0.16, g.tile * 0.05, 0, 0, Math.PI * 2); ctx.stroke(); }
			if (p.mods.atomic) { ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(x + g.tile * 0.2, y + g.rowH * 0.22, g.tile * 0.07, 0, Math.PI * 2); ctx.fill(); }   // (atomic: an orange spark)
			if (p.mods.infected) { ctx.fillStyle = 'rgba(120,200,60,0.35)'; roundRect(ctx, x + gap, y - g.tile * 0.25, g.tile - gap * 2, g.rowH + g.tile * 0.15, rad); ctx.fill(); }
			if (p.mods.elite) { ctx.fillStyle = '#ff4d4d'; ctx.strokeStyle = '#1a1c24'; ctx.lineWidth = 2; const ey = y - g.tile * 0.1; ctx.beginPath(); ctx.moveTo(cx, ey - g.tile * 0.08); ctx.lineTo(cx + g.tile * 0.07, ey); ctx.lineTo(cx, ey + g.tile * 0.08); ctx.lineTo(cx - g.tile * 0.07, ey); ctx.closePath(); ctx.fill(); ctx.stroke(); }   // (elite: a red diamond over it)
			if (p.mods.stasis) { ctx.fillStyle = 'rgba(120,200,255,0.3)'; roundRect(ctx, x + gap, y - g.tile * 0.25, g.tile - gap * 2, g.rowH + g.tile * 0.15, rad); ctx.fill(); ctx.fillStyle = '#e8f6ff'; ctx.font = `${Math.round(g.tile * 0.22)}px m6x11, monospace`; ctx.fillText(String(p.mods.stasis), x + g.tile * 0.82, y + g.rowH * 0.2); }
			if (p.status.frozen) { ctx.fillStyle = 'rgba(150,220,255,0.35)'; roundRect(ctx, x + gap, y - g.tile * 0.25, g.tile - gap * 2, g.rowH + g.tile * 0.15, rad); ctx.fill(); }
		}
		if (ui.moving) { const m = ui.moving, [ax, ay] = cell(m.from), [bx, by] = cell(m.to), t = m.t; drawPiece(ctx, m.type, m.side, ax + (bx - ax) * t + g.tile / 2, ay + (by - ay) * t + g.rowH * 0.8 - Math.sin(t * Math.PI) * g.tile * 0.25, g.tile * 0.86); }
		// what the chosen piece can do: soft dots for moves, coral corners for captures
		for (const m of ui.targets || []) {
			const [x, y] = cell(m.cap ? m.capSq : m.to);
			if (m.cap) {
				ctx.strokeStyle = HI.cap; ctx.lineWidth = g.tile * 0.07; const L = g.tile * 0.22, a = gap * 1.5, b = g.tile - gap * 1.5, c = g.rowH - gap * 1.5;
				ctx.beginPath(); for (const [px, py, dx, dy] of [[a, a, 1, 1], [b, a, -1, 1], [a, c, 1, -1], [b, c, -1, -1]]) { ctx.moveTo(x + px, y + py + dy * L); ctx.lineTo(x + px, y + py); ctx.lineTo(x + px + dx * L, y + py); } ctx.stroke();
			} else { ctx.fillStyle = HI.move; ctx.beginPath(); ctx.ellipse(x + g.tile / 2, y + g.rowH / 2, g.tile * 0.13, g.tile * 0.13 * TILT, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2; ctx.stroke(); }
		}
		if (ui.cursor !== undefined && ui.cursor >= 0 && ui.showCursor) ring(ui.cursor, HI.cursor, g.tile * 0.05);
		for (const f of ui.flash || []) {   // a capture's burst
			const [x, y] = cell(f.sq), cx = x + g.tile / 2, cy = y + g.rowH / 2, r = g.tile * (0.2 + f.t * 0.6);
			ctx.globalAlpha = Math.max(0, 1 - f.t); ctx.fillStyle = '#fff6c8'; ctx.beginPath();
			for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? r : r * 0.45; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * TILT); }
			ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
		}
	}
	/** The square under a point (client coordinates), or -1. */
	function squareAt(clientX, clientY) {
		if (!geo) return -1;
		const r = canvas.getBoundingClientRect(), x = (clientX - r.left) * geo.dpr, y = (clientY - r.top) * geo.dpr;
		const fx = Math.floor((x - geo.x0) / geo.tile), fy = Math.floor((y - geo.y0) / geo.rowH);
		if (fx < 0 || fy < 0 || fx >= geo.w || fy >= geo.h) return -1;
		return (geo.h - 1 - fy) * geo.w + fx;
	}
	return { draw, squareAt, geometry: () => geo };
}

/** A piece's moves on an empty 5 x 5 board, for its info card: { moves: [[dx, dy]], captures: [[dx, dy]] } from its centre. */
export function moveDiagram(type, engine) {
	const s = engine.newMatch({ rules: { name: 'card', w: 5, h: 5, check: 0, castling: 0, enPassant: 0, promotion: null, stalemate: 'draw', goals: [], turn: { slots: 1, acts: ['move'] }, drops: null }, setup: [{ type, side: 0, x: 2, y: 2, moved: 0 }] });
	const id = s.board[12], moves = engine.pseudoActions(s).filter((a) => a.id === id).map((a) => [(a.to % 5) - 2, Math.floor(a.to / 5) - 2]);
	const f = engine.newMatch({ rules: { name: 'card', w: 5, h: 5, check: 0, castling: 0, enPassant: 0, promotion: null, stalemate: 'draw', goals: [], turn: { slots: 1, acts: ['move'] }, drops: null }, setup: [{ type, side: 0, x: 2, y: 2, moved: 0 }, ...[...Array(25).keys()].filter((q) => q !== 12).map((q) => ({ type: 'P', side: 1, x: q % 5, y: Math.floor(q / 5), moved: 1 }))] });
	const captures = engine.pseudoActions(f).filter((a) => a.id === f.board[12] && a.cap).map((a) => [(a.capSq % 5) - 2, Math.floor(a.capSq / 5) - 2]);
	return { moves, captures, name: PIECES[type].name };
}
