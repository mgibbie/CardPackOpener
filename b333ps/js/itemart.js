// b333ps/js/itemart.js — a picture of everything he can carry, fit to the car or drive, drawn on a canvas.
// (Owner, 2026-12-26: the wiki's item drawings go into the game.) They were drawn for the design wiki, which
// now takes them from here (designwiki/games/b333ps_art.js). All of it is ours, in lines and flat colour: no files.
//
//   drawItem(ctx, id)                      any id of items.js or garage.js, in a 120 by 120 square -> false if there is no such thing
//   drawPlant(ctx, stage, strain, dry)     a pot at any stage of growing
//   itemPic(id, cls) / plantPic(stage, strain, dry, cls)     the same as a <canvas class="b3-pic"> for a row or a button
//   STRAIN { <strain id>: [flower, light, hairs] }       the pen: ink, shape, poly, round, oval, words
import { VEHICLES } from './garage.js';

const F = Object.freeze;
export const ink = '#1c2027';
export const shape = (c, fill, path, edge = ink, w = 3) => { c.beginPath(); path(c); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };
export const poly = (...pts) => (c) => pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
export const round = (x, y, w, h, r) => (c) => c.roundRect(x, y, w, h, r);
export const oval = (x, y, rx, ry = rx, t = 0) => (c) => c.ellipse(x, y, rx, ry, t, 0, 7);
export const words = (c, t, x, y, size, col, max) => { c.fillStyle = col; c.font = `bold ${size}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y, max); };
const shine = (c, x, y, w, h) => { c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.roundRect(x, y, w, h, w / 2); c.fill(); };
/** Each strain's colours: the flower, its light parts and its hairs. */
export const STRAIN = F({
	bucket: ['#5f8f4a', '#8dbb62', '#e08a3c'], blackstone: ['#3e6b4c', '#6a9a6c', '#d9a35a'], quahog: ['#6b4a8f', '#9a78c0', '#e6a4d0'], coffeemilk: ['#7a6243', '#b39a70', '#e9dcc0'], gansett: ['#a88a2c', '#dcc254', '#fff0b0'], hopest: ['#4a7a6e', '#7ab8a4', '#ff9a4a'],
	ogkush: ['#5a8a3a', '#8fbf5a', '#e07a3c'], sourdiesel: ['#7a9a3a', '#b8d45a', '#e9c84a'], greencrack: ['#3f9a3a', '#7ada5a', '#d98a3a'], gdp: ['#4f3a78', '#7e62b0', '#c9a0e6'], bluedream: ['#3f6a9a', '#74a4d4', '#e6b48a'], northern: ['#3a6a5a', '#6fae98', '#b8f0e0'], whitewidow: ['#8a9a88', '#d8e4d4', '#f2f2ea'], purplehaze: ['#6a3f86', '#a06ac0', '#f0a05a'], pineapple: ['#9a9a34', '#dada5a', '#f0b43c'], jackherer: ['#5a7a34', '#96b45a', '#c9743a'], ak47: ['#4a6a34', '#7a9a52', '#b0502c'], acapulco: ['#b08a34', '#e6c060', '#d9652c'], maui: ['#5f9a6a', '#a0d89a', '#ffd06a'], gsc: ['#5a5a7a', '#8a8ab4', '#d98a4a'], gg4: ['#5a7a5a', '#a4c4a0', '#e8e2c8'],
});
function flower(c, x, y, s, [dark, light, hair]) {
	const at = [[0, 26, 24], [-17, 14, 18], [17, 14, 18], [-12, -4, 17], [13, -5, 17], [0, 6, 19], [0, -20, 15], [-5, -32, 9]];
	for (const [dx, dy, r] of at) shape(c, dark, oval(x + dx * s, y + dy * s, r * s, r * 0.92 * s), ink, 2.4 * s);
	for (const [dx, dy, r] of at) { c.fillStyle = light; for (const [ex, ey] of [[-0.35, -0.3], [0.3, -0.05], [-0.1, 0.35]]) { c.beginPath(); c.ellipse(x + (dx + ex * r) * s, y + (dy + ey * r) * s, r * 0.26 * s, r * 0.2 * s, ex, 0, 7); c.fill(); } }
	c.strokeStyle = hair; c.lineWidth = 2 * s; c.lineCap = 'round'; for (const [a, b, d, e] of [[-14, -2, -20, -9], [9, -14, 15, -20], [2, 8, 8, 1], [-10, 20, -17, 15], [16, 20, 23, 14], [-2, -28, 3, -34], [-3, 30, 3, 24]]) { c.beginPath(); c.moveTo(x + a * s, y + b * s); c.quadraticCurveTo(x + d * s, y + b * s, x + d * s, y + e * s); c.stroke(); }
}
function leafy(c, x, y, s, col, n = 7) {   // a leaf of n fingers
	c.save(); c.translate(x, y); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.46, l = (1 - Math.abs(i - (n - 1) / 2) / n) * 34 * s; c.save(); c.rotate(a); shape(c, col, (g) => { g.moveTo(0, 0); g.quadraticCurveTo(5.5 * s, -l * 0.5, 0, -l); g.quadraticCurveTo(-5.5 * s, -l * 0.5, 0, 0); }, ink, 1.6 * s); c.restore(); } c.restore();
}
const OF = new Set(['seed', 'bud', 'bag', 'jarred']);   // (drawn in a strain's colours)
const potOf = (c, soil) => { shape(c, '#b5603c', poly([34, 82], [86, 82], [79, 112], [41, 112])); shape(c, '#c97650', round(30, 74, 60, 11, 3)); if (soil) { c.fillStyle = '#4a3324'; c.beginPath(); c.ellipse(60, 75, 27, 4.5, 0, 0, 7); c.fill(); } };
const DRAW = {
	soil(c) { shape(c, '#6f4c33', (g) => { g.moveTo(30, 22); g.lineTo(90, 22); g.quadraticCurveTo(98, 62, 92, 108); g.lineTo(28, 108); g.quadraticCurveTo(22, 62, 30, 22); }); shape(c, '#8f6a4a', poly([30, 22], [36, 12], [84, 12], [90, 22])); shape(c, '#e8dcc0', round(37, 42, 46, 38, 4), ink, 2.4); leafy(c, 60, 72, 0.72, '#5f9a4a', 5); c.fillStyle = '#3a2618'; for (const [x, y] of [[40, 95], [54, 99], [70, 94], [80, 100]]) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); } },
	pot(c) { c.save(); c.translate(-18, -36); c.scale(1.3, 1.3); potOf(c, false); c.restore(); shine(c, 40, 74, 7, 26); },
	can(c) { shape(c, null, (g) => { g.moveTo(38, 44); g.bezierCurveTo(30, 8, 86, 8, 80, 46); }, ink, 11); c.strokeStyle = '#57a0c4'; c.lineWidth = 5; c.stroke(); shape(c, '#6fb6d8', poly([76, 78], [104, 40], [111, 45], [80, 96])); shape(c, '#6fb6d8', round(28, 46, 54, 60, 7)); shape(c, '#4a8fb4', poly([98, 34], [116, 46], [112, 53], [94, 41])); shine(c, 36, 54, 7, 40); },
	baggie(c) { shape(c, 'rgba(214,232,240,0.85)', round(28, 26, 64, 80, 7)); shape(c, '#4a9fd0', round(26, 20, 68, 11, 3), ink, 2.4); c.strokeStyle = 'rgba(120,150,170,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(38, 46); c.lineTo(48, 94); c.moveTo(80, 44); c.lineTo(72, 78); c.stroke(); shine(c, 36, 40, 6, 48); },
	jar(c) { shape(c, 'rgba(206,228,236,0.85)', round(30, 34, 60, 74, 13)); shape(c, '#c9ced4', round(32, 16, 56, 18, 4)); c.strokeStyle = '#8d949c'; c.lineWidth = 2; c.beginPath(); for (let x = 40; x < 86; x += 8) { c.moveTo(x, 19); c.lineTo(x, 31); } c.stroke(); shine(c, 38, 44, 7, 48); },
	syrup(c) { shape(c, '#3a2214', (g) => { g.moveTo(51, 30); g.lineTo(69, 30); g.lineTo(69, 42); g.quadraticCurveTo(88, 50, 88, 68); g.lineTo(88, 108); g.lineTo(32, 108); g.lineTo(32, 68); g.quadraticCurveTo(32, 50, 51, 42); }); shape(c, '#e8c33c', round(48, 14, 24, 17, 3)); shape(c, '#f4e6c4', round(32, 66, 56, 28, 1), ink, 2.4); shape(c, '#8a5a34', oval(50, 80, 9, 11, 0.4), ink, 2); shape(c, '#8a5a34', oval(70, 80, 9, 11, -0.4), ink, 2); c.strokeStyle = '#3a2214'; c.lineWidth = 2; c.beginPath(); c.moveTo(46, 71); c.quadraticCurveTo(54, 80, 53, 89); c.moveTo(74, 71); c.quadraticCurveTo(66, 80, 67, 89); c.stroke(); },
	hotsauce(c) { shape(c, '#c9281e', (g) => { g.moveTo(53, 32); g.lineTo(67, 32); g.lineTo(67, 48); g.quadraticCurveTo(80, 54, 80, 66); g.lineTo(80, 109); g.lineTo(40, 109); g.lineTo(40, 66); g.quadraticCurveTo(40, 54, 53, 48); }); shape(c, '#2f8a4a', round(50, 12, 20, 21, 3)); shape(c, '#ffe9a8', round(40, 68, 40, 28, 1), ink, 2.4); shape(c, '#ff7a1c', (g) => { g.moveTo(60, 70); g.quadraticCurveTo(73, 82, 66, 92); g.lineTo(54, 92); g.quadraticCurveTo(48, 82, 60, 70); }, ink, 2); },
	clamcake(c) { shape(c, '#e8e2d2', poly([22, 78], [98, 78], [90, 106], [30, 106])); c.strokeStyle = '#c0392b'; c.lineWidth = 4; for (const x of [36, 50, 64, 78]) { c.beginPath(); c.moveTo(x, 80); c.lineTo(x + 2, 104); c.stroke(); } for (const [x, y, r] of [[42, 66, 18], [78, 66, 18], [60, 52, 20], [60, 73, 15]]) { shape(c, '#c98a3c', (g) => { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, q = r * (i % 2 ? 1.08 : 0.92); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } }); c.fillStyle = '#e8b468'; for (const [ex, ey] of [[-5, -6], [5, -2], [-1, 6]]) { c.beginPath(); c.arc(x + ex, y + ey, 3, 0, 7); c.fill(); } } shape(c, '#e8e2d2', poly([22, 82], [98, 82], [97, 87], [23, 87]), null); },
	lemonade(c) { c.strokeStyle = ink; c.lineWidth = 8; c.beginPath(); c.moveTo(66, 60); c.lineTo(82, 8); c.stroke(); c.strokeStyle = '#ff6b6b'; c.lineWidth = 4; c.stroke(); shape(c, '#f6ee9a', poly([30, 34], [90, 34], [81, 110], [39, 110])); c.fillStyle = 'rgba(255,255,255,0.75)'; for (const [x, y] of [[42, 46], [60, 50], [70, 40], [50, 62]]) { c.save(); c.translate(x, y); c.rotate(x); c.fillRect(-6, -6, 12, 12); c.restore(); } shape(c, '#ffd93c', oval(84, 36, 15), ink, 2.6); c.strokeStyle = '#fff6c4'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(84, 36); c.lineTo(84 + Math.cos(i * 1.047) * 11, 36 + Math.sin(i * 1.047) * 11); c.stroke(); } shape(c, null, round(27, 28, 66, 9, 4), ink, 2.6); },
	honey(c) { shape(c, '#e8a020', round(30, 38, 60, 70, 15)); shape(c, '#f6d27a', round(34, 18, 52, 20, 5)); shape(c, '#fff3cc', round(38, 58, 44, 32, 4), ink, 2.4); for (const [x, y] of [[52, 70], [66, 70], [59, 81]]) shape(c, '#f2b43c', poly([x - 6, y - 3], [x, y - 7], [x + 6, y - 3], [x + 6, y + 4], [x, y + 8], [x - 6, y + 4]), ink, 1.8); shine(c, 36, 48, 5, 50); },
	johnny(c) { shape(c, '#d8dce2', oval(60, 92, 48, 14)); for (const [y, k] of [[82, 1], [70, 0.95], [58, 0.9]]) { shape(c, '#e6b04a', (g) => { g.ellipse(60, y + 5, 36 * k, 13 * k, 0, 0, Math.PI); g.ellipse(60, y, 36 * k, 13 * k, 0, Math.PI, Math.PI * 2); }); shape(c, '#f6d488', oval(60, y, 36 * k, 13 * k), ink, 2.2); } c.fillStyle = '#c98a34'; for (const [x, y] of [[46, 56], [68, 53], [76, 60], [56, 63]]) { c.beginPath(); c.ellipse(x, y, 4, 2.2, 0, 0, 7); c.fill(); } shape(c, '#fff2a8', poly([53, 48], [68, 46], [70, 55], [55, 57]), ink, 2); },
	seed(c, s) { shape(c, '#e9dcc0', round(28, 14, 64, 94, 4)); shape(c, s[0], round(28, 14, 64, 20, 4)); leafy(c, 60, 76, 0.95, s[1], 7); c.fillStyle = '#5a4030'; for (const [x, y] of [[46, 92], [60, 96], [74, 91]]) { c.beginPath(); c.ellipse(x, y, 5, 3.6, 0.5, 0, 7); c.fill(); } },
	bud(c, s) { flower(c, 60, 62, 1.22, s); },
	bag(c, s) { DRAW.baggie(c); flower(c, 60, 72, 0.68, s); shine(c, 36, 40, 6, 48); },
	jarred(c, s) { DRAW.jar(c); c.save(); c.beginPath(); c.roundRect(33, 37, 54, 68, 11); c.clip(); for (const [x, y] of [[46, 90], [74, 90], [60, 80], [45, 64], [75, 64], [60, 54]]) flower(c, x, y, 0.42, s); c.restore(); shine(c, 38, 44, 7, 48); },
	hotbag(c) { shape(c, null, (g) => { g.moveTo(42, 34); g.bezierCurveTo(42, 4, 78, 4, 78, 34); }, ink, 9); shape(c, '#2ecc71', round(20, 32, 80, 72, 8)); shape(c, '#27a65c', round(20, 32, 80, 20, 8)); c.strokeStyle = '#eafff2'; c.lineWidth = 4; c.lineCap = 'round'; for (const x of [44, 60, 76]) { c.beginPath(); c.moveTo(x, 94); c.bezierCurveTo(x - 9, 84, x + 9, 76, x, 64); c.stroke(); } },
	mount(c) { shape(c, '#3a424e', poly([52, 78], [68, 78], [74, 106], [46, 106])); shape(c, '#2b323c', round(34, 100, 52, 12, 5)); shape(c, '#1c2430', round(34, 10, 52, 74, 7)); shape(c, '#26303a', round(39, 16, 42, 60, 3), null); c.strokeStyle = '#f2f4f6'; c.lineWidth = 4; c.beginPath(); c.moveTo(48, 74); c.lineTo(52, 48); c.lineTo(72, 34); c.lineTo(70, 17); c.stroke(); c.strokeStyle = '#39ff88'; c.lineWidth = 4; c.beginPath(); c.moveTo(48, 74); c.lineTo(52, 48); c.lineTo(62, 41); c.stroke(); shape(c, '#ff5d7a', oval(62, 41, 5), '#ffffff', 2); },
	cords(c) { c.lineCap = 'round'; for (const [y, col] of [[36, '#e0484d'], [60, '#f2c230'], [84, '#4a8fc9']]) { c.strokeStyle = ink; c.lineWidth = 13; c.beginPath(); c.moveTo(26, y); c.bezierCurveTo(46, y - 20, 74, y + 20, 94, y); c.stroke(); c.strokeStyle = col; c.lineWidth = 8; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.setLineDash([4, 7]); c.lineWidth = 3; c.stroke(); c.setLineDash([]); for (const s of [-1, 1]) { c.strokeStyle = '#aeb4bb'; c.lineWidth = 4; c.beginPath(); c.arc(60 + s * 40, y + 7, 7, s > 0 ? -1.5 : -1.6, s > 0 ? 2 : 1.2 + Math.PI, s < 0); c.stroke(); } } },
};
/** A plant in its pot, 120 by 120. stage: 'empty' | 'soil' | 'ripe', or how far it is grown, 0 to 1; dry: it wants water. */
export function drawPlant(c, stage, strain, dry = false) {
	const s = STRAIN[strain] || STRAIN.bucket, ripe = stage === 'ripe', g = ripe ? 1 : +stage || 0, green = dry ? '#a8a04a' : s[0] === '#8a9a88' ? '#6a9a5a' : '#5a9a48';
	if (g > 0) { const top = 74 - 56 * g, lean = dry ? 8 : 0; c.strokeStyle = ink; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, 76); c.quadraticCurveTo(60, (76 + top) / 2, 60 + lean, top); c.stroke(); c.strokeStyle = '#6a8a42'; c.lineWidth = 3; c.stroke(); const n = Math.max(1, Math.round(g * 4)); for (let i = 0; i < n; i++) { const y = 74 - 56 * g * (i + 0.5) / n; for (const q of [-1, 1]) { c.save(); c.translate(60, y); c.rotate(q * (dry ? 1.7 : 1.05)); leafy(c, 0, 0, (0.5 + 0.45 * g) * (1 - i * 0.12), green, 5); c.restore(); } } if (g > 0.55) flower(c, 60 + lean, top + 6, ripe ? 0.52 : 0.32, s); if (ripe) for (const q of [-1, 1]) flower(c, 60 + q * 26, 50, 0.34, s); if (!ripe && g <= 0.55) leafy(c, 60 + lean, top + 4, 0.35 + g * 0.5, green, 5); }
	potOf(c, stage !== 'empty');
}

// ---- what he drives, from the side (garage.js VEHICLES): the shape by its id, the paint its own
const RUBBER = '#4b5360';   // (tyres and wings: lighter than the rows they are drawn on)
const wheel = (c, x, y, r) => { shape(c, RUBBER, oval(x, y, r)); shape(c, '#aeb6c0', oval(x, y, r * 0.52), null); };
const spokes = (c, x, y, r) => { shape(c, null, oval(x, y, r), ink, 6); shape(c, null, oval(x, y, r), RUBBER, 3.4); c.strokeStyle = '#9aa3ad'; c.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.stroke(); } };
const pipe = (c, col, w, ...pts) => { c.lineCap = c.lineJoin = 'round'; for (const [s, q] of [[ink, w + 4], [col, w]]) { c.strokeStyle = s; c.lineWidth = q; c.beginPath(); poly(...pts)(c); c.stroke(); } };
/** A car facing right: its body and its glass, as points; a hood of another colour, a wing, a seam where the door is. */
const CARS = {
	hatch: { body: [[8, 84], [8, 62], [14, 57], [24, 36], [66, 36], [84, 56], [108, 61], [113, 70], [113, 84]], glass: [[[22, 55], [30, 41], [47, 41], [47, 55]], [[52, 55], [52, 41], [64, 41], [76, 55]]], hood: [[84, 56], [108, 61], [111, 66], [82, 62]], door: 50 },
	sedan: { body: [[5, 84], [6, 60], [24, 56], [38, 39], [70, 39], [86, 56], [110, 61], [115, 70], [115, 84]], glass: [[[32, 55], [42, 44], [53, 44], [53, 55]], [[58, 55], [58, 44], [68, 44], [78, 55]]], door: 55 },
	hot: { body: [[8, 85], [8, 58], [13, 52], [22, 36], [64, 35], [84, 55], [108, 60], [114, 70], [114, 85]], glass: [[[21, 53], [28, 41], [46, 40], [46, 54]], [[51, 54], [51, 40], [62, 40], [75, 54]]], wing: [[8, 40], [24, 33], [24, 38], [10, 45]], stripe: '#20242b', door: 48 },
	muscle: { body: [[5, 84], [6, 61], [22, 57], [42, 41], [64, 41], [80, 57], [112, 62], [116, 71], [116, 84]], glass: [[[34, 56], [46, 46], [62, 46], [73, 56]]], wing: [[4, 52], [22, 50], [22, 55], [8, 57]], stripe: '#d9432f', door: 72 },
	super: { body: [[4, 85], [5, 66], [20, 59], [44, 46], [62, 46], [82, 60], [112, 67], [117, 75], [117, 85]], glass: [[[36, 60], [47, 51], [61, 51], [74, 61]]], wing: [[2, 50], [24, 46], [24, 51], [16, 53], [16, 60], [11, 61], [11, 54], [3, 56]], stripe: '#d9432f', door: 72 },
};
const RIDE = {
	board(c, col) { shape(c, col, (g) => { g.moveTo(8, 56); g.quadraticCurveTo(14, 66, 26, 66); g.lineTo(94, 66); g.quadraticCurveTo(106, 66, 112, 56); g.lineTo(115, 61); g.quadraticCurveTo(108, 75, 94, 75); g.lineTo(26, 75); g.quadraticCurveTo(12, 75, 5, 61); }); for (const x of [32, 88]) { shape(c, '#aeb6c0', poly([x - 7, 75], [x + 7, 75], [x + 3, 84], [x - 3, 84]), ink, 2.4); wheel(c, x, 87, 9); } },
	bike(c, col) { spokes(c, 28, 80, 23); spokes(c, 92, 80, 23); pipe(c, col, 4, [28, 80], [44, 46], [80, 44], [58, 80], [28, 80]); pipe(c, col, 4, [44, 46], [58, 80]); pipe(c, col, 4, [92, 80], [78, 34]); pipe(c, RUBBER, 4, [72, 30], [84, 30], [90, 38]); pipe(c, RUBBER, 5, [36, 36], [50, 36]); pipe(c, '#aeb6c0', 3, [43, 44], [42, 37]); shape(c, '#aeb6c0', oval(58, 80, 7), ink, 2.4); },
	moped(c, col) { pipe(c, '#aeb6c0', 4, [96, 88], [84, 44]); shape(c, col, (g) => { g.moveTo(14, 74); g.quadraticCurveTo(16, 50, 34, 50); g.lineTo(56, 52); g.lineTo(62, 78); g.lineTo(76, 78); g.lineTo(80, 42); g.quadraticCurveTo(90, 40, 92, 52); g.quadraticCurveTo(90, 74, 82, 88); g.lineTo(40, 88); g.quadraticCurveTo(16, 90, 14, 74); }); shape(c, '#3a2c26', round(18, 41, 42, 11, 5)); pipe(c, RUBBER, 5, [72, 28], [86, 34]); shape(c, '#fff3b0', oval(90, 46, 6), ink, 2.4); wheel(c, 28, 91, 14); wheel(c, 97, 91, 14); },
};
function drawCar(c, id, look) {
	const m = CARS[id] || CARS.hatch, low = id === 'super' ? 3 : 0;
	if (m.wing) shape(c, RUBBER, poly(...m.wing));
	shape(c, look.colour, poly(...m.body));
	if (look.hood && m.hood) shape(c, look.hood, poly(...m.hood), ink, 2);
	for (const g of m.glass) shape(c, '#9cc9e2', poly(...g), ink, 2.4);
	c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(9, 78, 103, 5);
	if (m.stripe) { c.fillStyle = m.stripe; c.fillRect(12, 72, 96, 3); }
	c.strokeStyle = 'rgba(28,32,39,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(m.door, 58); c.lineTo(m.door, 78); c.stroke();
	shape(c, '#fff3b0', oval(108, 68 + low, 4, 3.4), ink, 2); shape(c, '#e0484d', round(7, 65 + low, 6, 6, 2), ink, 2);
	wheel(c, 31, 85, 13); wheel(c, 89, 85, 13);
}

const RIDES = new Map(VEHICLES.map((v) => [v.id, v]));
/** Any thing the game names, 120 by 120: what he carries (items.js), his gear and his rides (garage.js). false: no such thing. */
export function drawItem(c, id) {
	const v = RIDES.get(id); if (v) { if (RIDE[id]) RIDE[id](c, v.look.colour); else drawCar(c, id, v.look); return true; }
	const [k, s] = String(id).split(':'), f = k === 'jar' && s ? 'jarred' : k; if (!Object.prototype.hasOwnProperty.call(DRAW, f) || (OF.has(f) && !STRAIN[s])) return false;
	DRAW[f](c, STRAIN[s]); return true;
}

// ---- on the page: a small picture beside the words that name it (so nothing is read out twice)
const PX = 96;
function pic(key, cls, draw) { const e = document.createElement('canvas'); e.width = e.height = PX; e.className = 'b3-pic' + (cls ? ' ' + cls : ''); e.dataset.pic = key; e.setAttribute('aria-hidden', 'true'); const c = e.getContext('2d'); c.scale(PX / 120, PX / 120); draw(c); return e; }
export const itemPic = (id, cls = '') => pic(id, cls, (c) => drawItem(c, id));
export const plantPic = (stage, strain, dry, cls = '') => pic(typeof stage === 'number' ? 'plant' : stage, cls, (c) => drawPlant(c, stage, strain, dry));
