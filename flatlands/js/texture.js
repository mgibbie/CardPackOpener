// flatlands/js/texture.js — what the ground, the trees and the walls of Flatlands are made of: drawing only.
//
// The look stays soft and rounded (draw.js): a mass is one colour, and on it lie big quiet patches that run on from tile
// to tile, a lit rim where it meets the air, and a few marks that each ARE something (a pebble, a root, a crack).
// Every place comes from the tile's own place in the world, so a tile looks the same whenever it is drawn again.
//   u = a sixteenth of a tile, t = a tile, in the pixels of the chunk's canvas.
const hash = (x, y) => { let h = Math.imul(x * 73856093 ^ y * 19349663, 0x45d9f3b); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return h >>> 0; };
const smooth = (f) => f * f * (3 - 2 * f);
/** Smooth noise, 0 .. 1, about 3 tiles to a patch; its lattice is turned, so no patch has an upright edge. */
export function tone(tx, ty) {
	const a = (tx * 0.8 + ty * 0.6) / 3.1, b = (ty * 0.8 - tx * 0.6) / 2.5, i = Math.floor(a), j = Math.floor(b), p = smooth(a - i), q = smooth(b - j);
	const v = (x, y) => (hash(x + 9000, y + 9000) & 1023) / 1023;
	return (v(i, j) * (1 - p) + v(i + 1, j) * p) * (1 - q) + (v(i, j + 1) * (1 - p) + v(i + 1, j + 1) * p) * q;
}
/** Adds to the path the part of tile (tx, ty) where tone() is over `cut` (under it, if `low`): smooth, and whole across tiles. */
function patch(ctx, tx, ty, x, y, t, cut, low) {
	const m = Math.round(t / 2), n = [0, 0.5, 1], at = [0, m, t], v = n.map((fy) => n.map((fx) => (tone(tx + fx, ty + fy) - cut) * (low ? -1 : 1)));
	for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
		const P = [[at[c], at[r], v[r][c]], [at[c + 1], at[r], v[r][c + 1]], [at[c + 1], at[r + 1], v[r + 1][c + 1]], [at[c], at[r + 1], v[r + 1][c]]], out = [];
		for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; if (a[2] > 0) out.push(a); if ((a[2] > 0) !== (b[2] > 0)) { const f = a[2] / (a[2] - b[2]); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); } }
		if (out.length < 3) continue;
		ctx.moveTo(x + out[0][0], y + out[0][1]); for (let i = 1; i < out.length; i++) ctx.lineTo(x + out[i][0], y + out[i][1]); ctx.closePath();
	}
}
/** The patches of a whole chunk, laid only on what is already painted. `tiles`: [tx, ty, x, y] of each tile that takes them. */
export function patches(ctx, tiles, t, dark = 'rgba(38, 18, 40, 0.15)', light = 'rgba(255, 244, 214, 0.12)') {
	if (!tiles.length) return;
	ctx.save(); ctx.globalCompositeOperation = 'source-atop';
	for (const [col, cut, low] of [[dark, 0.6, false], [light, 0.36, true]]) { ctx.fillStyle = col; ctx.beginPath(); for (const [tx, ty, x, y] of tiles) patch(ctx, tx, ty, x, y, t, cut, low); ctx.fill(); }
	ctx.restore();
}
/** The edge of a mass against the air: lit on top and at the left, in shade beneath and at the right. */
export function rim(ctx, x, y, t, u, r, up, rt, dn, lf) {
	const a = 0.9 * u, arc = (cx, cy, from, to) => ctx.arc(cx, cy, r - a, from, to), P = Math.PI;
	ctx.lineWidth = 1.8 * u; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
	if (up || lf) {
		ctx.strokeStyle = 'rgba(255, 246, 220, 0.30)'; ctx.beginPath();
		if (lf) { ctx.moveTo(x + a, y + t - (dn ? r : 0)); ctx.lineTo(x + a, y + (up ? r : 0)); if (up) arc(x + r, y + r, P, 1.5 * P); } else ctx.moveTo(x, y + a);
		if (up) ctx.lineTo(x + t - (rt ? r : 0), y + a);
		ctx.stroke();
	}
	if (dn || rt) {
		ctx.strokeStyle = 'rgba(30, 14, 36, 0.26)'; ctx.beginPath();
		if (rt) { ctx.moveTo(x + t - a, y + (up ? r : 0)); ctx.lineTo(x + t - a, y + t - (dn ? r : 0)); if (dn) arc(x + t - r, y + t - r, 0, 0.5 * P); } else ctx.moveTo(x + t, y + t - a);
		if (dn) ctx.lineTo(x + (lf ? r : 0), y + t - a);
		ctx.stroke();
	}
}
const disc = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); };
const oval = (ctx, x, y, a, b, turn = 0) => { ctx.beginPath(); ctx.ellipse(x, y, a, b, turn, 0, 6.2832); ctx.fill(); };
function stroke(ctx, x, y, u, pts, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w * u; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](x + p[0] * u, y + p[1] * u)); ctx.stroke(); }
const pebble = (ctx, x, y, u, a, b, col) => { ctx.fillStyle = 'rgba(30, 14, 36, 0.24)'; oval(ctx, x, y + 0.9 * u, a * u, b * u); ctx.fillStyle = col; oval(ctx, x, y, a * u, b * u); ctx.fillStyle = 'rgba(255, 255, 255, 0.30)'; oval(ctx, x - a * 0.3 * u, y - b * 0.35 * u, a * 0.42 * u, b * 0.32 * u); };
/** A crack: its dark line, and the lit lip under it. */
const crack = (ctx, x, y, u, pts, dark, lip) => { stroke(ctx, x, y, u, pts.map(([a, b]) => [a + 0.5, b + 1]), 0.9, lip); stroke(ctx, x, y, u, pts, 1.1, dark); };

const SOIL = { dirt: ['#b88a66', '#74503a'], grass: ['#b88a66', '#74503a'], mud: ['#8b7763', '#4b3c31'], miregrass: ['#8b7763', '#4b3c31'], witherturf: ['#80608c', '#3e2a47'] };
const ROCK = { stone: 1, copperleaf: 1, ironbark: 1, moonsilver: 1, dawnstone: 1, witherstone: 2, bedrock: 1, glassrock: 1 };
/** Kinds whose mass takes the patches (not what a hand has built, nor glass, ice and cloud). */
export const NATURAL = new Set(['dirt', 'grass', 'stone', 'sand', 'sandstone', 'snow', 'mud', 'miregrass', 'witherturf', 'witherstone', 'ash', 'cinder', 'bedrock', 'glassrock', 'copperleaf', 'ironbark', 'moonsilver', 'emberite', 'dawnstone']);

/** The marks on one whole solid tile. `up`: its top meets the air (a cap lies there). */
export function marks(ctx, key, tx, ty, x, y, t, u, up) {
	const h = hash(tx + 31, ty + 17), q = h % 12, a = 3 + ((h >> 5) % 8), b = (up ? 8 : 4) + ((h >> 9) % (up ? 5 : 8));
	if (SOIL[key]) {
		const [lite, dark] = SOIL[key];
		if (q < 2) pebble(ctx, x + (a + 1) * u, y + b * u, u, 2.3 + (h >> 13) % 2, 1.7, lite);
		else if (q < 4) { ctx.fillStyle = dark; oval(ctx, x + a * u, y + b * u, 1.5 * u, u); oval(ctx, x + (a + 4) * u, y + (b + 2.4) * u, u, 0.7 * u); }
		else if (q === 4) stroke(ctx, x, y, u, [[a - 1, b], [a + 1.5, b + 1.6], [a + 2.5, b + 3.6], [a + 5, b + 4]], 0.9, dark);
		else if (q === 5) { pebble(ctx, x + a * u, y + b * u, u, 1.6, 1.2, lite); pebble(ctx, x + (a + 4) * u, y + (b + 1.5) * u, u, 1.1, 0.9, lite); }
	} else if (ROCK[key]) {
		const dark = ROCK[key] === 2 ? 'rgba(24, 10, 34, 0.42)' : 'rgba(40, 42, 62, 0.34)', lip = 'rgba(255, 255, 255, 0.20)';
		if (q < 2) crack(ctx, x, y, u, [[1, b], [5, b - 2], [8, b + 1], [12, b]], dark, lip);
		else if (q === 2) crack(ctx, x, y, u, [[a, 2], [a + 2, 6], [a + 0.5, 9], [a + 3, 13]], dark, lip);
		else if (q < 5) { ctx.fillStyle = 'rgba(255, 255, 255, 0.13)'; ctx.beginPath(); ctx.moveTo(x + a * u, y + b * u); ctx.lineTo(x + (a + 4.5) * u, y + (b - 2) * u); ctx.lineTo(x + (a + 5) * u, y + (b + 2) * u); ctx.lineTo(x + (a + 1.5) * u, y + (b + 3) * u); ctx.closePath(); ctx.fill(); }
	} else if (key === 'sand') {
		if (q < 4) { const r = (a / 2) * u; ctx.lineCap = 'round'; ctx.lineWidth = u; ctx.strokeStyle = 'rgba(176, 126, 62, 0.42)'; ctx.beginPath(); ctx.moveTo(x + r, y + b * u); ctx.quadraticCurveTo(x + r + 4 * u, y + (b - 2.4) * u, x + r + 8 * u, y + b * u); ctx.stroke(); }
		else if (q === 4) { ctx.fillStyle = '#c99f5c'; oval(ctx, x + a * u, y + b * u, 0.9 * u, 0.7 * u); oval(ctx, x + (a + 3) * u, y + (b + 1.6) * u, 0.7 * u, 0.6 * u); }
	} else if (key === 'sandstone') {   // layers that run on from tile to tile
		for (const [at, col] of [[4.5, 'rgba(120, 72, 36, 0.30)'], [5.7, 'rgba(255, 236, 196, 0.24)'], [12, 'rgba(120, 72, 36, 0.20)']]) {
			ctx.strokeStyle = col; ctx.lineWidth = u; ctx.lineCap = 'butt'; ctx.beginPath();
			for (let i = 0; i <= 4; i++) { const wx = tx + i / 4; ctx[i ? 'lineTo' : 'moveTo'](x + (i / 4) * t, y + (at + 1.5 * Math.sin(wx * 0.9 + ty * 1.7)) * u); }
			ctx.stroke();
		}
	} else if (key === 'snow') {
		if (q < 4) { ctx.strokeStyle = 'rgba(140, 176, 212, 0.55)'; ctx.lineWidth = u; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x + (a + 2) * u, y + (b - 2) * u, 3.2 * u, 0.5, 2.5); ctx.stroke(); }
	} else if (key === 'ice') {
		stroke(ctx, x, y, u, [[a, 13], [a + 5, 5]], 1.3, 'rgba(255, 255, 255, 0.55)'); if (q < 6) stroke(ctx, x, y, u, [[a + 4, 13], [a + 6, 10]], 1, 'rgba(255, 255, 255, 0.45)');
	} else if (key === 'ash') {
		if (q < 5) { ctx.fillStyle = 'rgba(40, 32, 40, 0.34)'; oval(ctx, x + a * u, y + b * u, 1.7 * u, u); if (q < 1) { ctx.fillStyle = '#ff9a5a'; disc(ctx, x + (a + 4) * u, y + (b + 2) * u, 0.8 * u); } }
	} else if (key === 'cinder' || key === 'emberite') {
		if (q < 2) { stroke(ctx, x, y, u, [[1, b], [5, b - 2], [8, b + 1], [12, b]], 2, 'rgba(255, 110, 40, 0.30)'); stroke(ctx, x, y, u, [[1, b], [5, b - 2], [8, b + 1], [12, b]], 0.8, '#ff9a4a'); }
		else if (q < 5) crack(ctx, x, y, u, [[a, 3], [a + 2, 7], [a + 1, 11]], 'rgba(12, 6, 12, 0.45)', 'rgba(255, 220, 200, 0.14)');
	} else if (key === 'plank') {
		ctx.fillStyle = 'rgba(92, 52, 20, 0.40)'; ctx.fillRect(x, y + 7.4 * u, t, 0.9 * u); ctx.fillRect(x, y + 15.2 * u, t, 0.8 * u); ctx.fillStyle = 'rgba(255, 236, 190, 0.28)'; ctx.fillRect(x, y, t, 0.9 * u); ctx.fillRect(x, y + 8.3 * u, t, 0.9 * u);
		const e = (ty & 1 ? 4 : 11); ctx.fillStyle = 'rgba(92, 52, 20, 0.40)'; ctx.fillRect(x + e * u, y, 0.9 * u, 7.4 * u); ctx.fillRect(x + (15 - e) * u, y + 8 * u, 0.9 * u, 7.4 * u);
		stroke(ctx, x, y, u, [[a - 1, 4], [a + 3, 3.6]], 0.8, 'rgba(92, 52, 20, 0.34)'); if (q < 6) stroke(ctx, x, y, u, [[a, 12], [a + 4, 12.4]], 0.8, 'rgba(92, 52, 20, 0.34)');
	}
}
const CAP = { grass: ['#4b9a3c', '#6cc04a', '#a2e06f'], miregrass: ['#2c6b43', '#3f8f58', '#6dbb78'], witherturf: ['#70498a', '#9a6bb0', '#c79ad8'], snow: ['#c6dcec', '#ffffff', '#ffffff'] };
/** What lies on the top of a soft tile: turf with a hanging fringe, or snow with its blue foot. */
export function cap(ctx, key, tx, x, y, t, u, lf, rt) {
	const C = CAP[key], r = 5 * u, h = hash(tx, 77), l = lf ? r : 0, e = rt ? r : 0;
	for (const [col, deep, big] of [[C[0], 4.6, 3], [C[1], 3, 2.6]]) {
		ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x + l, y); ctx.lineTo(x + t - e, y); if (rt) ctx.quadraticCurveTo(x + t, y, x + t, y + r * 0.9); ctx.lineTo(x + t, y + deep * u);
		for (let i = 3; i >= 0; i--) { const x0 = x + i * t / 4, d = deep * u + (((h >> (i * 3)) & 7) / 7) * big * u * 1.7; ctx.quadraticCurveTo(x0 + t / 8, d + y + u, x0, y + deep * u); }
		if (lf) { ctx.lineTo(x, y + r * 0.9); ctx.quadraticCurveTo(x, y, x + l, y); }
		ctx.closePath(); ctx.fill();
	}
	ctx.fillStyle = C[2]; ctx.globalAlpha = 0.75; ctx.fillRect(x + l * 0.8, y, t - (l + e) * 0.8, 1.2 * u); ctx.globalAlpha = 1;
}
/** The same along a slope, from its low end (lo, y + t) to its high end (hi, y). */
export function capSlope(ctx, key, lo, hi, y, t, u) {
	const C = CAP[key], d = hi > lo ? 1 : -1;
	for (const [col, w, off] of [[C[0], 6, 3.4], [C[1], 4, 2], [C[2], 1.2, 0.5]]) { ctx.strokeStyle = col; ctx.lineWidth = w * u; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(lo + d * off * 0.7 * u - d * u, y + t + off * 0.7 * u - 0 + u); ctx.lineTo(hi + d * off * 0.7 * u, y + off * 0.7 * u); ctx.stroke(); }
}
/** What stands on turf, drawn in the open tile over it: blades, now and then a daisy. */
export function tuft(ctx, key, tx, ty, x, y, t, u) {
	const C = CAP[key], h = hash(tx + 5, ty + 41);
	if (key === 'snow' || h % 5 === 0) return;
	const n = 3 + h % 3, at = 1 + ((h >> 4) % 9), foot = y + t + 0.5 * u; ctx.lineCap = 'round';
	for (let i = 0; i < n; i++) { const bx = x + (at + i * 1.7) * u, tall = (2.2 + ((h >> (6 + i * 2)) & 3) * 1.1) * u, lean = ((i - (n - 1) / 2) * 0.9) * u; ctx.strokeStyle = C[i % 2 ? 1 : 0]; ctx.lineWidth = 1.2 * u; ctx.beginPath(); ctx.moveTo(bx, foot); ctx.quadraticCurveTo(bx, foot - tall * 0.6, bx + lean, foot - tall); ctx.stroke(); }
	if (key === 'grass' && h % 11 === 1) { const fx = x + ((at + 8) % 14 + 1) * u, fy = y + t - 4.4 * u; ctx.strokeStyle = C[0]; ctx.lineWidth = 0.9 * u; ctx.beginPath(); ctx.moveTo(fx, foot); ctx.lineTo(fx, fy); ctx.stroke(); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) disc(ctx, fx + Math.cos(i * 1.2566) * 1.3 * u, fy + Math.sin(i * 1.2566) * 1.3 * u, 0.95 * u); ctx.fillStyle = '#ffd84a'; disc(ctx, fx, fy, 0.9 * u); }
}
const WOOD = ['#6f4429', '#8a5a36', '#a87549'];
/** A trunk: lit at the left, bark in strokes, roots where it stands on the ground. */
export function trunk(ctx, tx, ty, x, y, t, u, foot) {
	const h = hash(tx, ty);
	ctx.fillStyle = WOOD[1]; ctx.fillRect(x + 4.6 * u, y, 6.8 * u, t); ctx.fillStyle = WOOD[2]; ctx.fillRect(x + 4.6 * u, y, 2 * u, t); ctx.fillStyle = WOOD[0]; ctx.fillRect(x + 9.6 * u, y, 1.8 * u, t);
	stroke(ctx, x, y, u, [[8, 2 + h % 4], [8.2, 6 + h % 4]], 0.9, WOOD[0]); stroke(ctx, x, y, u, [[7 + h % 2, 11], [7.2 + h % 2, 14]], 0.9, WOOD[0]);
	if (h % 7 === 0) { ctx.fillStyle = WOOD[0]; oval(ctx, x + 8 * u, y + 8 * u, 1.9 * u, 2.5 * u); ctx.fillStyle = '#4d2e1c'; oval(ctx, x + 8 * u, y + 8 * u, u, 1.5 * u); }
	if (foot) for (const s of [-1, 1]) { const mid = x + 8 * u; ctx.fillStyle = s < 0 ? WOOD[2] : WOOD[0]; ctx.beginPath(); ctx.moveTo(mid + s * 3 * u, y + 7 * u); ctx.quadraticCurveTo(mid + s * 3.6 * u, y + 14 * u, mid + s * 7.6 * u, y + t); ctx.lineTo(mid + s * 1.5 * u, y + t); ctx.closePath(); ctx.fill(); }
}
const LEAF = ['#3f8f4d', '#52a858', '#72c66b', '#a0e083'], MIDLEAF = '#60b762';
/** All the leaves of a chunk: one crown of round clumps that overlap from tile to tile, lit on top, in shade beneath.
 *  (tx0, ty0) .. (tx1, ty1): the chunk; `leaf(tx, ty)`: leaves there; `wood(tx, ty)`: a trunk there. */
export function crown(ctx, tx0, ty0, tx1, ty1, t, u, leaf, wood) {
	const mine = []; for (let ty = ty0; ty < ty1; ty++) for (let tx = tx0; tx < tx1; tx++) if (leaf(tx, ty)) mine.push([tx, ty]);
	if (!mine.length) return;
	const at = (tx, ty) => leaf(tx, ty) || wood(tx, ty);
	ctx.save(); ctx.beginPath(); for (const [tx, ty] of mine) ctx.rect((tx - tx0) * t, (ty - ty0) * t, t, t); ctx.fillStyle = LEAF[0]; ctx.fill(); ctx.clip();
	for (let ty = ty1; ty >= ty0 - 1; ty--) for (let tx = tx0 - 1; tx <= tx1; tx++) {   // (from the bottom up: a clump hangs over the one below it; the ring outside hangs in too)
		if (!leaf(tx, ty)) continue;
		const h = hash(tx + 3, ty + 11), x = (tx - tx0) * t, y = (ty - ty0) * t, over = at(tx, ty - 1) ? (at(tx, ty - 2) ? 2 : 1) : 0, low = !at(tx, ty + 1);
		for (let i = 1; i >= 0; i--) {
			const px = x + (i ? 12 : 4.5) * u + ((h >> (i * 5)) % 5 - 2) * u, py = y + (i ? 10 : 6) * u + ((h >> (i * 5 + 8)) % 5 - 2) * u, big = (6.4 + ((h >> (i + 15)) % 3) * 0.7) * u;
			ctx.fillStyle = LEAF[0]; disc(ctx, px + 0.3 * u, py + 1.7 * u, big); ctx.fillStyle = low && over ? LEAF[1] : over ? MIDLEAF : LEAF[2]; disc(ctx, px, py, big);
			if (over < 2 || (h >> i) % 3 === 0) { ctx.globalAlpha = over ? 0.45 : 0.9; ctx.fillStyle = LEAF[3]; oval(ctx, px - big * 0.3, py - big * 0.48, big * 0.42, big * 0.22, -0.4); ctx.globalAlpha = 1; }
		}
	}
	ctx.restore();
}
/** The crown's uneven edge: half clumps in the open tile beside it. `is(dx, dy)`: are there leaves? */
export function leafEdge(ctx, tx, ty, x, y, t, u, is) {
	const P = Math.PI, h = hash(tx + 71, ty + 3);
	const half = (cx, cy, r, from, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, r * u, from, from + P); ctx.closePath(); ctx.fill(); };
	const two = (fn) => { fn(4, 3.6 + (h & 1)); fn(11.6, 3.4 + ((h >> 1) & 1) * 0.8); };
	if (is(0, 1)) two((a, r) => half(x + a * u, y + t, r, P, LEAF[2]));
	if (is(1, 0)) two((a, r) => half(x + t, y + a * u, r, P / 2, LEAF[a > 8 ? 1 : 2]));
	if (is(-1, 0)) two((a, r) => half(x, y + a * u, r, -P / 2, LEAF[1]));
	if (is(0, -1)) two((a, r) => half(x + a * u, y, r - 0.8, 0, LEAF[0]));
}
