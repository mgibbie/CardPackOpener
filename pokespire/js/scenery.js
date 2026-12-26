// pokespire/js/scenery.js — G3: A BATTLEFIELD WITH DEPTH (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start
// building G3"). A fight's backdrop was one flat vector picture. Here each land is a small pixel scene in LAYERS (sky,
// far, middle, near, floor) that drift at different speeds, with something alive in it (clouds, stars, glints on
// water, embers, torches), lit by the hour of the run and by the weather. A Gym or League room takes its type's colour.
//
// Two halves, like the effect layer:
//   - PURE: sceneOf(land, seed, w, h, opt) is data (bands, layers of rectangles, living bits), made from a seed, so a
//     place always looks the same on the page, for a spectator and in a test. lightOf(hour, weather) is the light.
//   - THE LAYER: one canvas under the Pokemon at the sprites' own pixel size. Each layer is painted once and then only
//     moved, 10 times a second. With "reduce motion" it is painted once and left.
// View only: nothing here reads or changes a fight. The scenery is all drawn here: places of our own, not any game's.

import { rngOf, PIXEL } from './particles.js';

/** Frames a second the scene is redrawn (drift and living bits are slow: more would only cost battery). */
export const SCENE_FPS = 10;
/** Each layer is painted this many pixels wider than the canvas on each side, so it can drift without showing an edge. */
export const MARGIN = 14;
/** How far each layer drifts, in pixels, either way: [far, middle, near]. */
export const DRIFT = Object.freeze([2, 5, 9]);

// ---------------------------------------------------------------- colour
const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const toHex = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
/** A colour between two, t of the way (0..1). */
export const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); };
const dark = (c, k) => mix(c, '#000000', k), light = (c, k) => mix(c, '#ffffff', k);

// ---------------------------------------------------------------- the lands
// sky top, sky bottom, far, ground top, ground bottom (the same five the vector backdrops used: themes.js LAND)
export const LAND = Object.freeze({
	forest: ['#7fd0e8', '#d8f4d0', '#2f7a3c', '#3f9a4a', '#256a30'], cave: ['#1a1626', '#3a2f4a', '#2a2238', '#4a3f5a', '#2a2234'],
	sea: ['#4aa8e8', '#c8ecff', '#2f7ac8', '#2a78c8', '#134a8a'], coast: ['#6ac0f0', '#fdf0d0', '#2f86c8', '#e8d49a', '#c8aa6a'],
	city: ['#8ac8f0', '#e8f0f8', '#5a6a80', '#8a8f9a', '#5a5f6a'], citynight: ['#0c1030', '#3a2a5a', '#161a3a', '#2a2c40', '#161828'],
	volcano: ['#3a0c08', '#e8602a', '#4a1a10', '#5a3020', '#2a1410'], snow: ['#a8c8e8', '#f4faff', '#c8d8e8', '#f0f6fc', '#c0d0e0'],
	desert: ['#f0b860', '#fde8b0', '#d8a050', '#e8c070', '#c89a4a'], meadow: ['#6ac0f4', '#e4f8d8', '#5aa850', '#6ac05a', '#3f8a3c'],
	marsh: ['#5a7a70', '#b8c8a8', '#3a5a48', '#4a6a50', '#2a4a38'], mountain: ['#6aa0e0', '#e0ecf8', '#6a7a90', '#8a8a7a', '#5a5a50'],
	autumn: ['#f0a860', '#fde4b8', '#c8502a', '#c88a3a', '#8a5a20'], rainforest: ['#4aa890', '#c8f0c0', '#1a6a3a', '#2a8a4a', '#144a2a'],
	tropical: ['#3ab8f0', '#fff0c0', '#18a8b8', '#f4dc98', '#d8b870'], graveyard: ['#1a1430', '#4a3a6a', '#2a2244', '#3a3450', '#1e1a2e'],
	castle: ['#4a5a9a', '#d8d0e8', '#5a5a78', '#7a7488', '#4a4458'], league: ['#1a1440', '#6a4aa8', '#2a2058', '#4a3a78', '#2a2048'],
	arena: ['#1c1c2c', '#3a3a58', '#2a2a40', '#5a5a70', '#3a3a4c'],
});
export const LANDS = Object.freeze(Object.keys(LAND));
/** Lands with a sky of their own hour (underground, at night, indoors): the hour of the run does not light them. */
export const INDOORS = Object.freeze(['cave', 'citynight', 'graveyard', 'league', 'arena', 'volcano']);
// what stands in each land: far, middle and near shapes, and what lives there
const RECIPE = Object.freeze({
	forest: { far: 'hills', mid: 'pines', near: 'tufts', life: ['clouds', 'motes'] }, meadow: { far: 'hills', mid: 'rounds', near: 'tufts', life: ['clouds'] },
	cave: { far: 'cavern', mid: 'rocks', near: 'rocks', life: ['glints'] }, sea: { far: 'isles', mid: 'swell', near: 'none', life: ['clouds', 'glints'] },
	coast: { far: 'sea', mid: 'dunes', near: 'rocks', life: ['clouds', 'glints'] }, city: { far: 'downtown', mid: 'street', near: 'none', life: ['clouds'] },
	citynight: { far: 'downtown', mid: 'street', near: 'none', life: ['stars'] }, volcano: { far: 'peaks', mid: 'rocks', near: 'rocks', life: ['embers'] },
	snow: { far: 'peaks', mid: 'pines', near: 'drifts', life: ['clouds'] }, desert: { far: 'dunes', mid: 'dunes', near: 'rocks', life: [] },
	marsh: { far: 'hills', mid: 'reeds', near: 'reeds', life: ['motes'] }, mountain: { far: 'peaks', mid: 'peaks', near: 'rocks', life: ['clouds'] },
	autumn: { far: 'hills', mid: 'rounds', near: 'tufts', life: ['clouds', 'motes'] }, rainforest: { far: 'rounds', mid: 'rounds', near: 'tufts', life: ['motes'] },
	tropical: { far: 'sea', mid: 'dunes', near: 'tufts', life: ['clouds', 'glints'] }, graveyard: { far: 'hills', mid: 'stones', near: 'stones', life: ['stars', 'motes'] },
	castle: { far: 'keep', mid: 'ramparts', near: 'none', life: ['clouds', 'torches'] }, league: { far: 'hall', mid: 'banners', near: 'none', life: ['torches'] },
	arena: { far: 'stadium', mid: 'banners', near: 'none', life: ['torches'] },
});
export const recipeOf = (land) => (Object.prototype.hasOwnProperty.call(RECIPE, land) ? RECIPE[land] : RECIPE.meadow);
export const coloursOf = (land) => (Object.prototype.hasOwnProperty.call(LAND, land) ? LAND[land] : LAND.meadow);

// ---------------------------------------------------------------- shapes (each returns rectangles [x, y, w, h, colour])
// W: the layer's width (the canvas and both margins); g: the ground line; s: how big (1 far .. 2 near).
const SHAPES = {
	none: () => [],
	hills(r, W, g, s, c) { const out = [], a1 = 6 + r() * 6 * s, a2 = 3 + r() * 4, p1 = r() * 6, p2 = r() * 6, f1 = 0.02 + r() * 0.02, f2 = 0.06 + r() * 0.04; for (let x = 0; x < W; x += 2) { const h = Math.round((10 + a1 + Math.sin(x * f1 + p1) * a1 + Math.sin(x * f2 + p2) * a2) * s); out.push([x, g - h, 2, h + 2, c], [x, g - h, 2, 1, light(c, 0.18)]); } return out; },
	dunes(r, W, g, s, c) { const out = [], a = 5 + r() * 6, p = r() * 6, f = 0.015 + r() * 0.015; for (let x = 0; x < W; x += 2) { const h = Math.round((6 + a + Math.sin(x * f + p) * a) * s); out.push([x, g - h, 2, h + 2, c], [x, g - h, 2, 2, light(c, 0.25)]); } return out; },
	peaks(r, W, g, s, c) { const out = []; for (let i = 0, x = -10; x < W + 20; i++) { const w = Math.round((26 + r() * 30) * s), h = Math.round(w * (0.55 + r() * 0.35)); for (let y = 0; y < h; y++) { const half = Math.round((w / 2) * (y / h)); out.push([x + w / 2 - half, g - h + y, half * 2 + 1, 1, y < h * 0.22 && s >= 1 ? light(c, 0.75) : c]); if (half > 3) out.push([x + w / 2 + Math.round(half * 0.3), g - h + y, Math.round(half * 0.7), 1, dark(c, 0.18)]); } x += Math.round(w * (0.5 + r() * 0.4)); } return out.map((o) => [Math.round(o[0]), o[1], o[2], o[3], o[4]]); },
	pines(r, W, g, s, c) { const out = []; for (let x = 4 + r() * 8; x < W; x += (8 + r() * 10) * s) { const h = Math.round((16 + r() * 12) * s), cx = Math.round(x), trunk = Math.round(3 * s); out.push([cx - 1, g - trunk, 2, trunk + 1, '#5a3a20']); for (let y = 0; y < h; y++) { const tier = (y % Math.ceil(h / 3)) / Math.ceil(h / 3), half = Math.max(0, Math.round((1 + tier * 5 + (y / h) * 3) * s * 0.6)); out.push([cx - half, g - trunk - h + y, half * 2 + 1, 1, y % Math.ceil(h / 3) === 0 ? light(c, 0.15) : c]); } } return out; },
	rounds(r, W, g, s, c) { const out = []; for (let x = 6 + r() * 10; x < W; x += (14 + r() * 14) * s) { const rad = Math.round((6 + r() * 5) * s), cx = Math.round(x), cy = g - Math.round(rad * 1.5); out.push([cx - 1, cy, 2, g - cy + 1, '#5a3a20']); for (let y = -rad; y <= rad; y++) { const w = Math.round(Math.sqrt(rad * rad - y * y)); out.push([cx - w, cy + y, w * 2 + 1, 1, y < -rad * 0.3 ? light(c, 0.2) : y > rad * 0.4 ? dark(c, 0.15) : c]); } } return out; },
	tufts(r, W, g, s, c) { const out = []; for (let x = r() * 6; x < W; x += 5 + r() * 9) { const h = 2 + Math.round(r() * 3 * s), cx = Math.round(x); out.push([cx, g - h, 1, h, c], [cx + 1, g - h + 1, 1, h - 1, dark(c, 0.15)], [cx - 1, g - h + 2, 1, Math.max(1, h - 2), light(c, 0.15)]); } return out; },
	reeds(r, W, g, s, c) { const out = []; for (let x = r() * 6; x < W; x += 4 + r() * 8) { const h = Math.round((6 + r() * 10) * s), cx = Math.round(x); out.push([cx, g - h, 1, h, c]); if (r() < 0.4) out.push([cx - 1, g - h - 2, 3, 3, '#6a4a2a']); } return out; },
	rocks(r, W, g, s, c) { const out = []; for (let x = 4 + r() * 20; x < W; x += (22 + r() * 30)) { const w = Math.round((6 + r() * 8) * s), h = Math.round(w * (0.5 + r() * 0.4)), cx = Math.round(x); for (let y = 0; y < h; y++) { const half = Math.round((w / 2) * Math.min(1, 0.45 + y / h)); out.push([cx - half, g - h + y, half * 2, 1, y < 2 ? light(c, 0.22) : c]); } out.push([cx + 1, g - h + 2, Math.max(1, Math.round(w / 3)), Math.max(1, h - 3), dark(c, 0.2)]); } return out; },
	drifts(r, W, g, s, c) { const out = []; for (let x = r() * 20; x < W; x += 24 + r() * 30) { const w = Math.round(14 + r() * 16), cx = Math.round(x); for (let y = 0; y < 4; y++) out.push([cx + (3 - y) * 2, g - 4 + y, w - (3 - y) * 4, 1, y === 0 ? '#ffffff' : light(c, 0.5)]); } return out; },
	stones(r, W, g, s, c) { const out = []; for (let x = 8 + r() * 16; x < W; x += (18 + r() * 22)) { const w = Math.round(5 * s), h = Math.round((7 + r() * 5) * s), cx = Math.round(x); out.push([cx, g - h + 1, w, h, c], [cx + 1, g - h, w - 2, 1, c], [cx + 1, g - h + 3, w - 2, 1, light(c, 0.25)], [cx + w - 1, g - h + 1, 1, h, dark(c, 0.25)]); } return out; },
	stalactites(r, W, g, s, c) { const out = []; for (let x = r() * 10; x < W; x += 10 + r() * 16) { const h = Math.round((8 + r() * 22) * s), w = Math.round(5 + r() * 5), cx = Math.round(x); for (let y = 0; y < h; y++) { const half = Math.round((w / 2) * (1 - y / h)); out.push([cx - half, y, half * 2 + 1, 1, y % 5 === 0 ? light(c, 0.12) : c]); } } return out; },
	sea(r, W, g, s, c) { const out = [[0, g - 12, W, 14, c], [0, g - 12, W, 1, light(c, 0.4)]]; for (let i = 0; i < W / 9; i++) out.push([Math.round(r() * W), g - 10 + Math.round(r() * 9), 3 + Math.round(r() * 5), 1, light(c, 0.3)]); return out; },
	waves(r, W, g, s, c) { const out = []; for (let i = 0; i < W / 7; i++) out.push([Math.round(r() * W), g - 3 + Math.round(r() * 3), 4 + Math.round(r() * 6), 1, light(c, 0.45)]); return out; },
	skyline(r, W, g, s, c, opt) { const out = [], lit = opt.lit; for (let x = -4; x < W; ) { const w = Math.round((9 + r() * 9) * s), h = Math.round((14 + r() * 34) * s); out.push([x, g - h, w, h + 1, c], [x + w - 2, g - h, 2, h + 1, dark(c, 0.2)]); for (let wy = g - h + 3; wy < g - 3; wy += 5) for (let wx = x + 2; wx < x + w - 3; wx += 4) if (r() < (opt.night ? 0.5 : 0.3)) out.push([wx, wy, 2, 2, opt.night ? lit : light(c, 0.35)]); x += w + Math.round(r() * 3); } return out; },
	walls(r, W, g, s, c) { const out = [], h = Math.round(26 * s); out.push([0, g - h, W, h + 1, c]); for (let x = 0; x < W; x += Math.round(8 * s)) out.push([x, g - h - Math.round(4 * s), Math.round(4 * s), Math.round(4 * s), c]); for (let x = Math.round(20 + r() * 20); x < W; x += Math.round(60 + r() * 40)) { const tw = Math.round(12 * s), th = Math.round(46 * s); out.push([x, g - th, tw, th, c], [x - 1, g - th - 3, tw + 2, 3, light(c, 0.15)], [x + Math.round(tw / 2) - 1, g - th + 6, 2, 4, '#1a1428']); } for (let y = g - h + 4; y < g; y += 5) for (let x = (y % 2) * 4; x < W; x += 9) out.push([x, y, 1, 1, dark(c, 0.25)]); return out; },
	pillars(r, W, g, s, c) { const out = [[0, g - 3, W, 4, '#c8a84a']]; for (let x = 10; x < W; x += Math.round(34 * s)) { const w = Math.round(7 * s); out.push([x, 6, w, g - 8, c], [x, 6, 2, g - 8, light(c, 0.25)], [x + w - 2, 6, 2, g - 8, dark(c, 0.25)], [x - 2, 3, w + 4, 4, '#c8a84a'], [x - 2, g - 6, w + 4, 3, '#c8a84a']); } return out; },
	stands(r, W, g, s, c) { const out = [[0, g - 30, W, 31, dark(c, 0.3)]], crowd = ['#e8a0a0', '#a0c8e8', '#e8e0a0', '#b0e8a8', '#d8b0e8']; for (let row = 0; row < 5; row++) for (let x = (row % 2) * 3; x < W; x += 6) if (r() < 0.82) out.push([x, g - 28 + row * 5, 3, 3, dark(crowd[(r() * 5) | 0], 0.25)]); out.push([0, g - 4, W, 5, c], [0, g - 4, W, 1, light(c, 0.3)]); return out; },
	// (the sea was water and nothing else: an island with a lighthouse, rocks off it and a boat stand on its far line.
	//  They are drawn at twice the pixel, as a room's furniture is: at the far land's own they were specks.)
	isles(r, W, g, s, c, opt) {
		const out = SHAPES.sea(r, W, g, s, c), top = g - 12, R2 = Math.round, K = 2;
		const big = (ox, oy, rects) => { for (const [x, y, w, h, col] of rects) out.push([ox + (x - ox) * K, oy + (y - oy) * K, w * K, h * K, col]); };
		const ix = R2(W * (0.3 + r() * 0.4)), iw = 44 + R2(r() * 22), isle = [];
		for (let y = 0; y < 8; y++) { const half = R2((iw / 2) * (0.3 + 0.7 * Math.sqrt(y / 7))); isle.push([ix - half, top - 8 + y, half * 2, 1, y < 2 ? '#8ac86a' : y < 6 ? '#5aa050' : '#4a8a48']); }
		isle.push([ix - R2(iw / 2) - 2, top, iw + 4, 1, '#f0e0a8'], [ix - R2(iw / 2) - 4, top + 1, iw + 8, 1, light(c, 0.55)]);
		for (let i = 0; i < 3; i++) { const tx = ix - R2(iw * 0.32) + i * 6 + R2(r() * 2), th = 5 + R2(r() * 3); isle.push([tx, top - 8 - th, 1, th + 1, '#6a4a2a'], [tx - 2, top - 9 - th, 5, 2, '#3f8a44'], [tx - 1, top - 10 - th, 3, 1, '#57a85a']); }
		const lx = ix + R2(iw * 0.18), lt = top - 8 - 17;   // (the lighthouse)
		isle.push([lx - 1, lt + 15, 7, 3, '#8a8a94'], [lx, lt + 2, 5, 14, '#f4f4f4'], [lx + 3, lt + 2, 2, 14, '#d0d4dc'], [lx, lt + 6, 5, 2, '#d8503c'], [lx, lt + 11, 5, 2, '#d8503c'], [lx - 1, lt, 7, 2, '#3a3a4a'], [lx + 1, lt - 3, 3, 3, opt.night ? '#fff6a0' : '#ffe86a'], [lx, lt - 4, 5, 1, '#d8503c'], [lx + 2, lt - 5, 1, 1, '#d8503c']);
		if (opt.night) isle.push([lx + 4, lt - 2, 14, 1, 'rgba(255, 246, 160, .55)'], [lx - 13, lt - 2, 13, 1, 'rgba(255, 246, 160, .35)']);
		for (let i = 0; i < 3; i++) { const rx = ix + (i ? 1 : -1) * R2(iw * (0.7 + r() * 0.5)) + i * 9, rw = 4 + R2(r() * 5); isle.push([rx, top - 2, rw, 3, '#5a6478'], [rx + 1, top - 3, rw - 2, 1, '#78849a'], [rx - 1, top + 1, rw + 2, 1, light(c, 0.55)]); }
		big(ix, top + 2, isle);
		const bx = R2(W * (ix > W / 2 ? 0.16 + r() * 0.12 : 0.72 + r() * 0.12)), boat = [];   // (a boat, on the other side of the water)
		boat.push([bx, top + 3, 10, 2, '#7a4a2a'], [bx + 1, top + 5, 8, 1, '#5a3a20'], [bx + 4, top - 7, 1, 10, '#5a3a20']);
		for (let y = 0; y < 8; y++) boat.push([bx + 5, top - 6 + y, 1 + R2(y * 0.6), 1, '#f8f8f8']);
		for (let y = 0; y < 5; y++) boat.push([bx + 3 - R2(y * 0.6), top - 3 + y, R2(y * 0.6), 1, '#e0e4ec']);
		boat.push([bx - 2, top + 6, 14, 1, light(c, 0.55)]);
		big(bx, top + 6, boat);
		return out;
	},
	// (and nearer: crests of foam, and rocks the swell breaks on)
	swell(r, W, g, s, c) {
		const out = SHAPES.waves(r, W, g, s, c), R2 = Math.round;
		for (let i = 0; i < W / 22; i++) { const x = R2(r() * W), y = g + 1 + R2(r() * 5), w = 6 + R2(r() * 8); out.push([x, y, w, 1, '#ffffff'], [x + 2, y + 1, w - 3, 1, light(c, 0.5)]); }
		for (let x = 30 + r() * 60; x < W; x += 110 + r() * 90) { const cx = R2(x), w = 9 + R2(r() * 7), h = 5 + R2(r() * 4); for (let y = 0; y < h; y++) { const half = R2((w / 2) * (0.4 + 0.6 * (y / h))); out.push([cx - half, g + 2 - h + y, half * 2, 1, y < 2 ? '#7a8498' : '#4a5468']); } out.push([cx + 1, g + 4 - h, R2(w / 4), h - 3, '#3a4458'], [cx - R2(w / 2) - 3, g + 2, w + 6, 1, '#ffffff'], [cx - R2(w / 2) - 1, g + 3, w + 2, 1, light(c, 0.6)], [cx - R2(w / 2) - 2, g - 1, 2, 2, '#ffffff'], [cx + R2(w / 2), g, 2, 1, '#ffffff']); }
		return out;
	},
	// (the castle was one bare wall: towers with roofs and flags, lit slits, and a gatehouse stand on it. Built at half
	//  size and shown at twice the pixel, so a tower stands as tall as a Pokemon.)
	keep(r, W0, g, s, c, opt) {
		const out = [], R2 = Math.round, W = Math.ceil(W0 / 2), h = R2(20 * s), roof = mix(c, '#3a4a9a', 0.55), lit = opt.night ? '#ffd86a' : '#f0d890', hole = '#1a1428';
		out.push([0, g - h, W, h + 1, c], [0, g - h, W, 1, light(c, 0.2)]);
		for (let x = 0; x < W; x += 6) out.push([x, g - h - 3, 3, 3, c], [x, g - h - 3, 3, 1, light(c, 0.2)]);
		for (let y = g - h + 3, row = 0; y < g; y += 4, row++) { out.push([0, y, W, 1, dark(c, 0.1)]); if (y + 4 <= g) for (let x = row % 2 ? 0 : 5; x < W; x += 10) out.push([x, y + 1, 1, 3, dark(c, 0.16)]); }   // (no joint runs on below the wall's foot)
		const gate = R2(W / 2), tallest = Math.max(14, Math.floor(g / 2) - 24), tower = (cx, th0, tw) => {
			const th = Math.min(th0, tallest), top = g - th, body = light(c, 0.06), half = R2(tw / 2);   // (a short scene has short towers: none stands out of the top of it)
			out.push([cx - half, top, tw, th + 1, body], [cx + half - 2, top, 2, th + 1, dark(c, 0.16)], [cx - half, top, 1, th + 1, light(c, 0.2)], [cx - half - 1, top - 2, tw + 2, 3, light(c, 0.12)]);
			for (let x = cx - half - 1; x < cx + half + 1; x += 4) out.push([x, top - 4, 2, 2, light(c, 0.12)]);
			const rh = R2(tw * 0.8);
			for (let y = 0; y < rh; y++) { const hw = R2((half + 1) * ((y + 1) / rh)); out.push([cx - hw, top - 4 - rh + y, hw * 2, 1, y % 3 === 2 ? dark(roof, 0.15) : roof]); }
			out.push([cx, top - 4 - rh - 7, 1, 7, '#9a9aa8'], [cx + 1, top - 4 - rh - 7, 5, 2, '#d8503c'], [cx + 1, top - 4 - rh - 5, 3, 1, '#b83a2c']);
			out.push([cx - 1, top + 6, 2, 4, r() < 0.6 ? lit : hole], [cx - 1, top + R2(th * 0.52), 2, 4, r() < 0.4 ? lit : hole]);
		};
		for (let x = 18 + r() * 16; x < W; x += 54 + r() * 26) { if (Math.abs(x - gate) < 34) continue; tower(R2(x), R2((36 + r() * 10) * s), 11 + R2(r() * 3)); }
		// the gatehouse: two short towers, an arch between them and a portcullis in it
		const gw = 30, gh = R2(30 * s);
		out.push([gate - gw / 2, g - gh, gw, gh + 1, light(c, 0.08)], [gate - gw / 2, g - gh, gw, 1, light(c, 0.25)]);
		for (let x = gate - gw / 2; x < gate + gw / 2; x += 6) out.push([x, g - gh - 3, 3, 3, light(c, 0.08)]);
		out.push([gate - 7, g - 16, 14, 17, hole], [gate - 5, g - 18, 10, 2, hole], [gate - 3, g - 19, 6, 1, hole]);
		for (let x = gate - 6; x < gate + 7; x += 3) out.push([x, g - 17, 1, 18, '#5a5a6a']);
		out.push([gate - 7, g - 11, 14, 1, '#5a5a6a'], [gate - 7, g - 5, 14, 1, '#5a5a6a'], [gate - 11, g - gh + 6, 2, 4, lit], [gate + 9, g - gh + 6, 2, 4, lit]);
		tower(gate - gw / 2 - 4, R2(40 * s), 11); tower(gate + gw / 2 + 4, R2(40 * s), 11);
		return out.map(([x, y, w, hh, col]) => [x * 2, g + (y - g) * 2, w * 2, hh * 2, col]);
	},
	// (and before it a low rampart, with pennants along it)
	ramparts(r, W, g, s, c) {
		const out = [], R2 = Math.round, h = R2(7 * s);
		out.push([0, g - h, W, h + 1, dark(c, 0.12)], [0, g - h, W, 1, light(c, 0.15)]);
		for (let x = 0; x < W; x += 10) out.push([x, g - h - 3, 5, 3, dark(c, 0.12)], [x, g - h - 3, 5, 1, light(c, 0.15)]);
		for (let x = 3; x < W; x += 14) out.push([x, g - h + 3, 1, h - 3, dark(c, 0.3)]);
		for (let x = 26 + r() * 30; x < W; x += 70 + r() * 30) { const cx = R2(x), col = ['#d8503c', '#3a78c8', '#f0c040'][(r() * 3) | 0]; out.push([cx, g - h - 16, 1, 14, '#9a9aa8'], [cx + 1, g - h - 16, 8, 2, col], [cx + 1, g - h - 14, 6, 2, dark(col, 0.15)], [cx + 1, g - h - 12, 4, 2, col], [cx + 1, g - h - 10, 2, 1, dark(col, 0.15)]); }
		return out;
	},
	// ---- (more pixel art, 2026-12-14: the city, the League's hall, the arena and the cave were the plainest scenes left)
	// The city's far line: its skyline, and one tower that stands over it with a mast and a light.
	downtown(r, W, g, s, c, opt) {
		const out = SHAPES.skyline(r, W, g, s, c, opt), R2 = Math.round, cx = R2(W * (0.3 + r() * 0.4)), th = Math.min(84, g - 26), body = light(c, 0.1), lit = opt.night ? opt.lit : light(c, 0.4);
		out.push([cx - 5, g - th, 10, th + 1, body], [cx + 3, g - th, 2, th + 1, dark(c, 0.15)], [cx - 5, g - th, 1, th + 1, light(c, 0.28)]);
		out.push([cx - 10, g - th + 12, 20, 7, body], [cx - 10, g - th + 12, 20, 1, light(c, 0.3)], [cx - 8, g - th + 19, 16, 2, dark(c, 0.2)], [cx - 9, g - th + 14, 18, 2, lit]);
		out.push([cx - 3, g - th - 5, 6, 5, body], [cx - 1, g - th - 9, 2, 4, dark(c, 0.1)], [cx, g - th - 22, 1, 13, '#9a9aa8'], [cx - 1, g - th - 24, 3, 2, '#ff5a4a']);
		for (let y = g - th + 26; y < g - 4; y += 6) out.push([cx - 3, y, 2, 3, r() < 0.6 ? lit : dark(c, 0.2)], [cx + 1, y, 2, 3, r() < 0.6 ? lit : dark(c, 0.2)]);
		return out;
	},
	// The street before it: a row of shops with striped awnings, lamp-posts and trees in planters (at twice the pixel).
	street(r, W0, g, s, c, opt) {
		const out = [], R2 = Math.round, W = Math.ceil(W0 / 2), night = !!opt.night, glass = night ? opt.lit : '#bfe0f4';
		const walls = ['#d8b890', '#b8c8d8', '#d8a8a0', '#a8c8a8', '#c8b8d8', '#e0d0a0'], awn = [['#d8503c', '#f4f0e8'], ['#3a78c8', '#f4f0e8'], ['#3f9a58', '#f4f0e8'], ['#e0a030', '#f4f0e8']];
		const dim = (col) => (night ? mix(col, '#141830', 0.62) : col);
		for (let x = -3 + R2(r() * 6); x < W; ) {
			const w = 20 + R2(r() * 10), h = 15 + R2(r() * 8), wall = dim(walls[(r() * walls.length) | 0]), [a1, a2] = awn[(r() * awn.length) | 0], top = g - h;
			out.push([x, top, w, h + 1, wall], [x, top, w, 1, light(wall, 0.3)], [x + w - 2, top, 2, h + 1, dark(wall, 0.18)], [x - 1, top - 2, w + 2, 2, dark(wall, 0.3)]);
			for (let wx = x + 3; wx < x + w - 5; wx += 7) out.push([wx, top + 3, 4, 4, r() < (night ? 0.6 : 1) ? glass : dark(wall, 0.3)], [wx, top + 3, 4, 1, light(glass, 0.3)], [wx - 1, top + 7, 6, 1, dark(wall, 0.25)]);
			for (let ax = x + 1; ax < x + w - 1; ax += 2) out.push([ax, g - 10, 2, 3, dim(((ax - x) >> 1) % 2 ? a1 : a2)]);
			out.push([x + 1, g - 7, w - 2, 1, dark(wall, 0.35)]);
			const door = x + R2(w * 0.62);
			out.push([door, g - 6, 4, 7, dim('#6a4426')], [door + 3, g - 3, 1, 1, '#f0c040'], [x + 3, g - 6, R2(w * 0.4), 4, glass], [x + 3, g - 6, R2(w * 0.4), 1, light(glass, 0.3)], [x + 3, g - 2, R2(w * 0.4), 1, dark(wall, 0.3)]);
			x += w + 1;
			const gap = 5 + R2(r() * 6);
			if (r() < 0.55) {   // (a lamp-post in the gap; lit, it throws a pool of light)
				const lx = x + R2(gap / 2);
				out.push([lx, g - 17, 1, 18, '#3a3a4a'], [lx - 2, g - 19, 5, 2, '#3a3a4a'], [lx - 1, g - 17, 3, 2, night ? '#fff6a0' : '#e8ecf0']);
				if (night) out.push([lx - 3, g - 15, 7, 2, mix(c, '#fff6a0', 0.45)], [lx - 4, g - 13, 9, 3, mix(c, '#fff6a0', 0.25)]);
			} else {   // (or a tree in a planter)
				const tx = x + R2(gap / 2), leaf = dim('#4a9a50');
				out.push([tx - 2, g - 3, 5, 4, dim('#a8643a')], [tx, g - 9, 1, 6, dim('#6a4426')], [tx - 3, g - 14, 7, 6, leaf], [tx - 2, g - 16, 5, 2, light(leaf, 0.2)], [tx - 3, g - 10, 7, 1, dark(leaf, 0.2)]);
			}
			x += gap;
		}
		return out.map(([x, y, w, h, col]) => [x * 2, g + (y - g) * 2, w * 2, h * 2, col]);
	},
	// The League's hall: tall windows of coloured glass between its pillars, and a great door at the head of some steps.
	hall(r, W, g, s, c, opt) {
		const out = [], R2 = Math.round, cx = R2(W / 2), gold = '#c8a84a', wall = dark(c, 0.18), tint = opt.tint || '#8a6ae0';
		out.push([0, 0, W, g + 1, wall]);
		for (let y = 10; y < g - 6; y += 12) out.push([0, y, W, 1, dark(wall, 0.18)]);
		const wh = R2(g * 0.5), wy = R2(g * 0.2);
		for (let x = 27; x < W; x += R2(34 * s)) {
			if (Math.abs(x + 5 - cx) < 40) continue;
			const glass = [tint, '#e0a040', '#5ac8e0', '#e06a9a'][(r() * 4) | 0];
			out.push([x - 1, wy - 1, 12, wh + 2, gold], [x + 1, wy - 3, 8, 2, gold], [x + 3, wy - 4, 4, 1, gold], [x, wy, 10, wh, mix(wall, glass, 0.55)], [x + 2, wy - 2, 6, 2, mix(wall, glass, 0.55)]);
			for (let y = wy + 2; y < wy + wh - 2; y += 7) out.push([x + 1 + ((y / 7) | 0) % 2 * 4, y, 4, 5, mix(wall, glass, 0.85)]);
			out.push([x + 4, wy - 2, 1, wh + 2, gold], [x, wy + R2(wh / 2), 10, 1, gold]);
		}
		// the great door, and the steps up to it
		const dh = Math.min(76, g - 14), dw = 44, door = mix(wall, '#3a1e1e', 0.6);
		out.push([cx - dw / 2 - 3, g - dh - 3, dw + 6, dh + 4, gold], [cx - dw / 2 + 2, g - dh - 6, dw - 4, 3, gold], [cx - dw / 2 + 7, g - dh - 8, dw - 14, 2, gold]);
		out.push([cx - dw / 2, g - dh, dw, dh + 1, door], [cx - dw / 2 + 4, g - dh - 3, dw - 8, 3, door], [cx - 1, g - dh - 2, 2, dh + 3, gold], [cx - dw / 2 + 2, g - dh + 6, dw - 4, 1, dark(door, 0.3)], [cx - dw / 2 + 2, g - R2(dh / 2), dw - 4, 1, dark(door, 0.3)]);
		out.push([cx - 5, g - R2(dh / 2) + 3, 3, 3, gold], [cx + 2, g - R2(dh / 2) + 3, 3, 3, gold]);
		for (let k = 0; k < 4; k++) out.push([cx - 5 + k, g - dh + 10 + k, 10 - k * 2, 1, mix(door, tint, 0.8)]);   // (the League's mark over it, in the room's colour)
		out.push([cx - 4, g - dh + 9, 8, 1, light(tint, 0.4)]);
		for (let k = 0; k < 3; k++) out.push([cx - dw / 2 - 8 - k * 6, g - 6 + k * 2, dw + 16 + k * 12, 2, light(c, 0.2 - k * 0.06)], [cx - dw / 2 - 8 - k * 6, g - 6 + k * 2, dw + 16 + k * 12, 1, light(c, 0.34 - k * 0.06)]);
		out.push([cx - 7, g - 6, 14, 7, mix(c, '#a02838', 0.7)]);   // (a red runner down the steps)
		const pillars = SHAPES.pillars(r, W, g, s, c).filter((p) => p[2] >= W || p[0] + p[2] < cx - dw / 2 - 12 || p[0] > cx + dw / 2 + 12);
		return out.concat(pillars);
	},
	// The arena: its stands, a great screen over them in the Gym's colour, and floodlights at either end.
	stadium(r, W, g, s, c, opt) {
		const out = SHAPES.stands(r, W, g, s, c), R2 = Math.round, cx = R2(W / 2), tint = opt.tint || '#3a78c8', frame = '#20202e';
		const sh = Math.min(40, g - 48), sy = g - 40 - sh, sw = 140;
		out.push([cx - sw / 2 - 3, sy - 3, sw + 6, sh + 6, frame], [cx - sw / 2 - 3, sy - 3, sw + 6, 1, '#4a4a60'], [cx - sw / 2, sy, sw, sh, mix(frame, tint, 0.5)]);
		for (let y = sy + 1; y < sy + sh; y += 3) out.push([cx - sw / 2, y, sw, 1, mix(frame, tint, 0.62)]);
		// (on it: two sides and what stands between them)
		out.push([cx - 36, sy + R2(sh / 2) - 6, 20, 12, mix(tint, '#ffffff', 0.25)], [cx - 34, sy + R2(sh / 2) - 4, 16, 8, tint], [cx + 16, sy + R2(sh / 2) - 6, 20, 12, mix(tint, '#ffffff', 0.25)], [cx + 18, sy + R2(sh / 2) - 4, 16, 8, mix(tint, '#101018', 0.4)]);
		// (polish 3: a V with two arms that meet in a point; it was two bars joined at the foot, which read "US")
		{ const t = sy + R2(sh / 2) - 5; out.push([cx - 7, t, 2, 4, '#ffffff'], [cx - 6, t + 4, 2, 3, '#ffffff'], [cx - 5, t + 7, 2, 2, '#ffffff'], [cx - 1, t, 2, 4, '#ffffff'], [cx - 2, t + 4, 2, 3, '#ffffff'], [cx - 3, t + 7, 2, 2, '#ffffff'], [cx - 4, t + 9, 2, 1, '#ffffff']); }
		out.push([cx + 3, sy + R2(sh / 2) - 5, 4, 2, '#ffffff'], [cx + 3, sy + R2(sh / 2) - 1, 4, 2, '#ffffff'], [cx + 3, sy + R2(sh / 2) + 3, 4, 2, '#ffffff'], [cx + 3, sy + R2(sh / 2) - 3, 2, 2, '#ffffff'], [cx + 5, sy + R2(sh / 2) + 1, 2, 2, '#ffffff']);
		out.push([cx - sw / 2 + 8, sy + sh + 3, 4, g - 31 - sy - sh - 3, frame], [cx + sw / 2 - 12, sy + sh + 3, 4, g - 31 - sy - sh - 3, frame]);
		for (const fx of [R2(W * 0.1), R2(W * 0.9)]) {
			const top = Math.max(6, g - 30 - Math.min(52, g - 44));
			out.push([fx, top, 3, g - 30 - top, '#3a3a4c'], [fx + 2, top, 1, g - 30 - top, '#22222e'], [fx - 9, top - 9, 21, 10, frame], [fx - 9, top - 9, 21, 1, '#4a4a60']);
			for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) out.push([fx - 7 + k * 5, top - 7 + j * 4, 3, 3, '#fff6c8']);
			out.push([fx - 13, top + 1, 29, 2, mix(c, '#fff6c8', 0.3)], [fx - 17, top + 3, 37, 3, mix(c, '#fff6c8', 0.16)]);
		}
		return out;
	},
	// The cave: its hanging stone, columns that reach the floor, a way on into the dark, and crystals that glow.
	cavern(r, W, g, s, c) {
		const out = SHAPES.stalactites(r, W, g, s, c), R2 = Math.round, K = 2;
		const big = (ox, oy, rects) => { for (const [x, y, w, h, col] of rects) out.push([ox + (x - ox) * K, oy + (y - oy) * K, w * K, h * K, col]); };
		for (let x = 40 + r() * 60; x < W; x += 150 + r() * 110) {   // (columns: wide at roof and floor, narrow at the waist)
			const cx = R2(x), w = 13 + R2(r() * 8);
			for (let y = 0; y <= g; y += 2) { const k = Math.abs(y / g - 0.5) * 2, half = R2((w / 2) * (0.45 + 0.55 * k * k)); out.push([cx - half, y, half * 2 + 1, 2, y % 10 === 0 ? light(c, 0.1) : c], [cx - half, y, 1, 2, light(c, 0.22)]); }
		}
		const tx = R2(W * (0.22 + r() * 0.56)), mouth = [], dk = dark(c, 0.55);   // (the way on)
		mouth.push([tx - 9, g - 16, 18, 17, dk], [tx - 7, g - 19, 14, 3, dk], [tx - 4, g - 21, 8, 2, dk], [tx - 11, g - 15, 2, 16, light(c, 0.14)], [tx + 9, g - 15, 2, 16, dark(c, 0.2)], [tx - 9, g - 18, 2, 3, light(c, 0.14)], [tx - 6, g - 21, 3, 2, light(c, 0.14)], [tx - 3, g - 23, 7, 2, light(c, 0.14)]);
		big(tx, g + 1, mouth);
		const hues = ['#6ad8f0', '#9a7af0', '#f07ad8'];
		for (let x = 20 + r() * 50; x < W; x += 80 + r() * 90) {   // (crystals: a few shards leaning from one root, a glow on the stone under them)
			const cx = R2(x), hue = hues[(r() * 3) | 0], shards = [];
			if (Math.abs(cx - tx) < 34) continue;
			shards.push([cx - 9, g - 1, 19, 2, mix(c, hue, 0.3)], [cx - 6, g - 3, 13, 2, mix(c, hue, 0.18)]);
			for (let k = 0, n = 3 + R2(r() * 2); k < n; k++) { const sx = cx - 6 + k * 3 + R2(r()), h = 5 + R2(r() * 9), lean = k < n / 2 ? -1 : 1; for (let y = 0; y < h; y++) { const dx = R2((y / h) * 2) * lean; shards.push([sx + dx, g - y, y > h - 3 ? 1 : 2, 1, y > h - 3 ? light(hue, 0.6) : hue]); } shards.push([sx, g - R2(h * 0.6), 1, R2(h * 0.4), light(hue, 0.5)]); }
			big(cx, g + 1, shards);
		}
		return out;
	},
	banners(r, W, g, s, c, opt) { const out = [], col = opt.tint || c; for (let x = 18; x < W; x += 52) { out.push([x, 2, 1, 30, '#8a8a9a'], [x + 1, 4, 12, 22, col], [x + 1, 4, 12, 2, light(col, 0.35)], [x + 11, 4, 2, 22, dark(col, 0.25)], [x + 1, 26, 3, 3, col], [x + 6, 26, 3, 2, col], [x + 10, 26, 3, 3, col], [x + 5, 11, 4, 4, light(col, 0.6)]); } return out; },
};

// ---------------------------------------------------------------- a landmark for each natural land
// (more pixel art, 2026-12-14: the twelve natural lands read well but were all "ground, things on the horizon, sky".
//  Each now has ONE thing of its own standing where the ground begins, between the two sides of a fight.)
// A landmark is rectangles [dx, dy, w, h, colour] about the middle of its foot (dy negative is up), shown at twice the
// pixel as every near thing is. Nothing here is taller than 44, so it fits the shortest scene.
const P = (list, col) => list.map(([x, y, w, h]) => [x, y, w, h, col]);
export const LANDMARKS = Object.freeze({
	// a mossy stump with mushrooms, a sapling growing from it, and a signpost
	forest: () => [[-10, -8, 20, 9, '#7a5232'], [-12, -1, 24, 2, '#5e3e24'], [-10, -10, 20, 2, '#c8a070'], [-6, -10, 10, 1, '#a88050'], [-8, -8, 2, 8, '#946a44'], [-10, -8, 6, 2, '#4a9a50'],
		[12, -5, 2, 6, '#f0e8d8'], [10, -8, 6, 3, '#d8503c'], [11, -7, 1, 1, '#ffffff'], [14, -8, 1, 1, '#ffffff'], [-16, -3, 2, 4, '#f0e8d8'], [-18, -5, 6, 2, '#d8503c'], [-17, -5, 1, 1, '#ffffff'],
		[0, -15, 1, 5, '#3f9a48'], [-2, -16, 2, 2, '#57b85a'], [1, -17, 2, 2, '#57b85a'], [24, -22, 2, 23, '#7a4a2a'], [18, -22, 14, 6, '#d8b070'], [18, -22, 14, 1, '#f0d090'], [20, -19, 9, 1, '#6a4426']],
	// a windmill with four sails, and a fence
	meadow: () => [[-5, -28, 10, 10, '#f0e8d8'], [-6, -18, 12, 9, '#f0e8d8'], [-7, -9, 14, 10, '#f0e8d8'], [3, -28, 2, 10, '#d0c8b8'], [4, -18, 2, 9, '#d0c8b8'], [5, -9, 2, 10, '#d0c8b8'], [-6, -32, 12, 4, '#c8503c'], [-4, -34, 8, 2, '#c8503c'],
		[-2, -6, 4, 7, '#7a4a2a'], [-1, -20, 3, 3, '#6a8ab0'],
		...P([[-34, -6, 2, 7], [-28, -6, 2, 7], [-22, -6, 2, 7], [-16, -6, 2, 7], [14, -6, 2, 7], [20, -6, 2, 7], [26, -6, 2, 7], [32, -6, 2, 7], [-34, -5, 20, 1], [14, -5, 20, 1], [-34, -2, 20, 1], [14, -2, 20, 1]], '#e8dcc0')],
	// a pier with a lifebuoy, and a striped umbrella over a towel
	coast: () => [[-32, -5, 44, 3, '#b08050'], [-32, -5, 44, 1, '#d0a070'], ...P([[-30, -2, 2, 5], [-16, -2, 2, 5], [-2, -2, 2, 5], [9, -2, 2, 5]], '#6a4a2a'), [-31, -10, 5, 5, '#f4f4f4'], [-30, -9, 3, 3, '#b08050'], [-31, -8, 1, 1, '#e0503c'], [-27, -8, 1, 1, '#e0503c'],
		[25, -19, 1, 19, '#e8e8e8'], [20, -23, 11, 2, '#e0503c'], [17, -21, 17, 2, '#f4f0e8'], [15, -19, 21, 1, '#e0503c'], [19, -1, 11, 2, '#3a9ad8'], [19, -1, 11, 1, '#6abcf0']],
	// a pool of lava, a burnt tree, and a vent that smokes
	volcano: () => [[-22, -2, 44, 4, '#e8602a'], [-18, -3, 36, 1, '#ffd36b'], [-16, 0, 30, 1, '#ffb040'], ...P([[-25, -2, 4, 4], [20, -3, 5, 5], [-8, -4, 6, 2]], '#3a2a2a'),
		...P([[-36, -22, 3, 23], [-40, -18, 4, 2], [-42, -22, 2, 4], [-33, -16, 6, 2], [-29, -20, 2, 4], [-35, -27, 2, 5], [-37, -29, 2, 2]], '#2a1e1e'), [28, -10, 12, 11, '#4a3030'], [30, -14, 8, 4, '#4a3030'], [28, -10, 2, 11, '#6a4848'], [32, -16, 4, 2, '#e8602a'], [33, -19, 2, 2, '#ffd36b']],
	// a log cabin under snow with a lit window, and a snowman
	snow: () => [[-14, -14, 28, 15, '#8a5a34'], ...P([[-14, -10, 28, 1], [-14, -6, 28, 1], [-14, -2, 28, 1]], '#6a4426'), [-17, -17, 34, 3, '#ffffff'], [-14, -20, 28, 3, '#ffffff'], [-10, -23, 20, 3, '#ffffff'], [-6, -25, 12, 2, '#ffffff'], [-17, -14, 34, 1, '#c8d8e8'],
		[-3, -9, 6, 10, '#5a3a20'], [6, -10, 5, 5, '#ffd86a'], [8, -10, 1, 5, '#6a4426'], [7, -29, 4, 7, '#7a6a6a'], [6, -30, 6, 1, '#ffffff'],
		[-30, -8, 8, 8, '#ffffff'], [-29, -13, 6, 6, '#ffffff'], [-27, -11, 1, 1, '#2a2a2a'], [-25, -11, 1, 1, '#2a2a2a'], [-26, -9, 2, 1, '#f08a3c'], [-30, -1, 8, 1, '#c8d8e8'], [-29, -15, 6, 2, '#3a3a4a'], [-28, -18, 4, 3, '#3a3a4a']],
	// a tall cactus in flower, a small one, a rock arch, and bones
	desert: () => [[-2, -24, 4, 25, '#4a9a58'], [-2, -24, 1, 25, '#6ab870'], [-8, -16, 3, 8, '#4a9a58'], [-8, -10, 6, 3, '#4a9a58'], [5, -20, 3, 9, '#4a9a58'], [2, -13, 6, 3, '#4a9a58'], [-1, -26, 2, 2, '#f07ab0'], [-23, -8, 3, 9, '#4a9a58'], [-26, -6, 3, 2, '#4a9a58'], [-26, -9, 2, 3, '#4a9a58'],
		[16, -14, 5, 15, '#c88a50'], [30, -12, 5, 13, '#c88a50'], [16, -18, 19, 5, '#c88a50'], [16, -18, 19, 1, '#e0a868'], [19, -13, 2, 14, '#a87040'], [33, -12, 2, 13, '#a87040'], ...P([[-14, -1, 7, 1], [-15, -2, 2, 3], [-8, -2, 2, 3]], '#f4f0e0')],
	// a dead tree hung with moss, a boardwalk, cattails and lily pads
	marsh: () => [...P([[-20, -26, 3, 27], [-24, -20, 4, 2], [-26, -24, 2, 4], [-17, -18, 6, 2], [-12, -22, 2, 4], [-20, -30, 2, 4]], '#4a4038'), ...P([[-26, -20, 1, 5], [-12, -18, 1, 6], [-15, -16, 1, 4]], '#6a8a5a'),
		[4, -4, 30, 2, '#8a6a48'], [4, -4, 30, 1, '#a8845c'], ...P([[6, -2, 2, 4], [18, -2, 2, 4], [30, -2, 2, 4]], '#5a4430'), [-6, 0, 6, 2, '#4a9a58'], [-4, -1, 2, 1, '#f0a0c0'], [38, 0, 6, 2, '#4a9a58'],
		[-32, -12, 1, 13, '#6a8a4a'], [-33, -15, 3, 4, '#6a4a2a'], [-36, -9, 1, 10, '#6a8a4a'], [-37, -12, 3, 4, '#6a4a2a']],
	// a stone hut with a lit window, a cairn with flags, and a pine
	mountain: () => [[-10, -10, 20, 11, '#8a8a94'], [-10, -10, 20, 1, '#a8a8b4'], [-13, -14, 26, 4, '#8a3c2c'], [-10, -17, 20, 3, '#a04a34'], [-6, -19, 12, 2, '#a04a34'], [-2, -7, 5, 8, '#5a3a20'], [5, -8, 3, 3, '#ffd86a'],
		[18, -3, 8, 4, '#7a7a84'], [19, -6, 6, 3, '#8a8a94'], [20, -8, 4, 2, '#7a7a84'], [21, -10, 2, 2, '#9a9aa4'], [22, -23, 1, 13, '#9a9aa8'],
		[-26, -4, 2, 5, '#5a3a20'], [-30, -10, 10, 6, '#2f6a40'], [-28, -15, 6, 5, '#2f6a40'], [-27, -19, 4, 4, '#3a8050']],
	// a maple in its red, hay bales, and pumpkins
	autumn: () => [[-2, -14, 4, 15, '#6a4426'], [-8, -38, 16, 3, '#e8843a'], [-12, -35, 24, 4, '#e8843a'], [-15, -31, 30, 9, '#d8602a'], [-13, -22, 26, 4, '#c84a20'], [-9, -18, 18, 3, '#c84a20'], [-6, -37, 8, 2, '#f0a040'], [-11, -33, 6, 2, '#f0a040'], [4, -27, 7, 2, '#c84a20'], [-12, -26, 5, 2, '#e8843a'], [-16, 0, 3, 1, '#e8843a'], [10, 0, 3, 1, '#d8602a'], [18, -1, 2, 1, '#f0a040'],
		[18, -8, 10, 9, '#e0c060'], [18, -8, 10, 1, '#f0d880'], [20, -5, 6, 1, '#b89840'], [29, -6, 8, 7, '#e0c060'], [29, -6, 8, 1, '#f0d880'], [-26, -5, 6, 6, '#e87a20'], [-24, -7, 2, 2, '#4a8a40'], [-25, -5, 1, 6, '#c86010'], [-34, -4, 5, 5, '#e87a20'], [-32, -6, 1, 2, '#4a8a40']],
	// a waterfall down a cliff into a pool, with ferns and great leaves
	rainforest: () => [[-12, -34, 24, 35, '#4a5a48'], [-12, -34, 24, 2, '#3a7a44'], [-14, -30, 2, 31, '#3a4a3a'], [10, -34, 2, 35, '#5e705a'], [-3, -33, 6, 33, '#bfe8f4'], [-2, -33, 1, 33, '#ffffff'], [1, -30, 1, 28, '#8ad0e8'], [-16, -2, 32, 3, '#5ab8d0'], [-10, -3, 20, 1, '#e8f8fc'],
		[-9, -32, 1, 12, '#2f8a44'], [7, -32, 1, 9, '#2f8a44'], [-26, -6, 2, 7, '#2f8a44'], [-30, -8, 4, 2, '#2f8a44'], [-24, -9, 4, 2, '#2f8a44'], [-28, -11, 3, 2, '#48a860'], [20, -10, 2, 11, '#2f8a44'], [14, -14, 8, 4, '#48a860'], [22, -13, 8, 4, '#48a860'], [18, -18, 6, 4, '#2f8a44']],
	// a thatched hut on stilts, a surfboard, and a palm with coconuts
	tropical: () => [[-10, -6, 2, 7, '#7a4a2a'], [8, -6, 2, 7, '#7a4a2a'], [-13, -8, 26, 2, '#b08050'], [-11, -18, 22, 10, '#d8b070'], [-11, -18, 22, 1, '#f0d090'], [-2, -15, 5, 7, '#5a3a20'], [-15, -21, 30, 3, '#c8a040'], [-12, -24, 24, 3, '#d8b050'], [-8, -27, 16, 3, '#c8a040'], [-4, -29, 8, 2, '#d8b050'],
		[16, -16, 3, 17, '#f07ab0'], [17, -16, 1, 17, '#ffffff'], [16, -18, 3, 2, '#f07ab0'], [-26, -22, 2, 23, '#8a5a34'], [-32, -24, 7, 2, '#3f9a48'], [-25, -26, 8, 2, '#3f9a48'], [-30, -27, 5, 2, '#57b85a'], [-24, -23, 7, 2, '#57b85a'], [-34, -22, 3, 2, '#3f9a48'], [-26, -21, 2, 2, '#5a3a20']],
	// an iron gate between stone posts with a lantern, a dead tree, and a crow on it
	graveyard: () => [[-20, -22, 5, 23, '#5a5468'], [15, -22, 5, 23, '#5a5468'], [-21, -24, 7, 2, '#7a7488'], [14, -24, 7, 2, '#7a7488'], ...P([[-15, -26, 30, 2], [-12, -28, 24, 2], [-8, -30, 16, 2], [-14, -24, 1, 25], [-10, -24, 1, 25], [-6, -24, 1, 25], [-2, -24, 1, 25], [2, -24, 1, 25], [6, -24, 1, 25], [10, -24, 1, 25], [13, -24, 1, 25], [-15, -12, 30, 1]], '#2a2434'),
		[-19, -29, 3, 5, '#ffd86a'], [-20, -30, 5, 1, '#2a2434'], ...P([[28, -24, 3, 25], [31, -18, 5, 2], [34, -22, 2, 4], [24, -16, 4, 2], [23, -20, 2, 4], [28, -28, 2, 4]], '#3a3448'), [33, -24, 3, 2, '#14101c'], [36, -25, 1, 1, '#14101c'], [32, -25, 1, 1, '#14101c']],
});
/**
 * What MOVES on a landmark (more pixel art, 2026-12-14: they stood dead still): frames of rectangles in the landmark's
 * own coordinates, shown one after another, each held for `every` frames of the scene. The first frame is what a
 * still scene shows, so it is whole by itself. The desert, the tropical shore and the rest have nothing that moves.
 */
const SAIL = '#f4f0e0', ARM = '#8a6a48', HUB = '#5a3a20';
const mill = () => {
	// (the sails stand as a plus, then as a cross: four arms from the hub, a sail of cloth on the trailing side of each)
	const plus = [[0, -45, 2, 30, ARM], [-15, -31, 32, 2, ARM], [2, -45, 5, 12, SAIL], [2, -41, 5, 1, '#d8d0b8'], [2, -37, 5, 1, '#d8d0b8'], [5, -29, 12, 5, SAIL], [8, -29, 1, 5, '#d8d0b8'], [12, -29, 1, 5, '#d8d0b8'],
		[-5, -28, 5, 12, SAIL], [-5, -24, 5, 1, '#d8d0b8'], [-5, -20, 5, 1, '#d8d0b8'], [-15, -36, 12, 5, SAIL], [-12, -36, 1, 5, '#d8d0b8'], [-8, -36, 1, 5, '#d8d0b8'], [-1, -32, 4, 4, HUB]];
	const cross = [];
	for (let k = 0; k < 7; k++) { const d = k * 2; cross.push([1 + d, -32 - d, 2, 2, ARM], [-1 - d, -30 + d, 2, 2, ARM], [-1 - d, -32 - d, 2, 2, ARM], [1 + d, -30 + d, 2, 2, ARM]); if (k > 1) cross.push([3 + d, -32 - d, 3, 2, SAIL], [-4 - d, -30 + d, 3, 2, SAIL], [-1 - d, -35 - d, 2, 3, SAIL], [1 + d, -28 + d, 2, 3, SAIL]); }
	cross.push([-1, -32, 4, 4, HUB]);
	return [plus, cross];
};
export const LANDMARK_LIFE = Object.freeze({
	meadow: { every: 4, frames: mill() },
	rainforest: { every: 2, frames: [[[-2, -30, 1, 4, '#ffffff'], [1, -22, 1, 4, '#ffffff'], [-1, -14, 1, 4, '#ffffff'], [2, -8, 1, 4, '#ffffff'], [-8, -3, 5, 1, '#ffffff'], [4, -3, 4, 1, '#ffffff']], [[-2, -26, 1, 4, '#ffffff'], [1, -18, 1, 4, '#ffffff'], [-1, -10, 1, 4, '#ffffff'], [2, -30, 1, 4, '#ffffff'], [-4, -3, 5, 1, '#ffffff'], [8, -3, 3, 1, '#ffffff']]] },
	volcano: { every: 4, frames: [[[35, -23, 3, 3, '#8a7a7a'], [33, -28, 4, 4, '#7a6a6a'], [-10, -3, 6, 1, '#fff0a0']], [[34, -25, 3, 3, '#8a7a7a'], [35, -31, 4, 4, '#7a6a6a'], [4, -3, 6, 1, '#fff0a0']], [[35, -27, 4, 3, '#8a7a7a'], [32, -34, 5, 4, '#6a5c5c'], [-2, 0, 8, 1, '#ffd36b']]] },
	snow: { every: 4, frames: [[[8, -34, 3, 2, '#a8b6c6'], [10, -37, 3, 2, '#b8c4d2']], [[9, -35, 3, 2, '#a8b6c6'], [11, -39, 3, 2, '#b8c4d2']], [[8, -36, 3, 2, '#a8b6c6'], [10, -41, 4, 2, '#c4ced8']]] },   // (grey: pale smoke was lost against the snow's sky)
	mountain: { every: 3, frames: [[[23, -23, 3, 2, '#d8503c'], [23, -20, 3, 2, '#3a78c8'], [23, -17, 3, 2, '#f0c040']], [[23, -23, 4, 2, '#d8503c'], [23, -20, 2, 2, '#3a78c8'], [23, -17, 4, 2, '#f0c040']]] },
	graveyard: { every: 5, frames: [[[-18, -28, 1, 2, '#fff6c8']], [[-19, -29, 3, 5, '#f0a040'], [-18, -27, 1, 2, '#ffd86a']]] },
	marsh: { every: 6, frames: [[[-28, -18, 1, 1, '#f4f08a'], [10, -10, 1, 1, '#f4f08a']], [[-6, -14, 1, 1, '#f4f08a'], [24, -12, 1, 1, '#f4f08a']], [[-30, -20, 1, 1, '#c8c460']]] },
	autumn: { every: 3, frames: [[[8, -20, 2, 1, '#f0a040']], [[10, -15, 2, 1, '#f0a040']], [[9, -10, 2, 1, '#e8843a']], [[11, -5, 2, 1, '#e8843a']]] },
	forest: { every: 2, frames: [[[8, -18, 1, 2, '#f0d040'], [10, -18, 1, 2, '#f0d040'], [9, -17, 1, 1, '#3a2a1a']], [[8, -17, 1, 1, '#f0d040'], [10, -17, 1, 1, '#f0d040'], [9, -17, 1, 1, '#3a2a1a']]] },
	coast: { every: 3, frames: [[[-6, -30, 2, 1, '#f4f4f4'], [-3, -30, 2, 1, '#f4f4f4'], [-4, -29, 1, 1, '#f4f4f4']], [[-6, -29, 2, 1, '#f4f4f4'], [-3, -29, 2, 1, '#f4f4f4'], [-4, -30, 1, 1, '#f4f4f4']]] },
});
/** Where a land's landmark stands (the middle of its foot, along the layer), its rectangles there at twice the pixel, and what moves on it. */
export function landmarkOf(land, seed, W, g, across = null) {   // (across: 0..1, a place of its own, for a screen with something else in its middle)
	if (!Object.prototype.hasOwnProperty.call(LANDMARKS, land)) return null;
	const r = rngOf('landmark|' + land + '|' + seed), cx = Math.round(W * (across == null ? 0.4 + r() * 0.2 : across));
	const at = ([x, y, w, h, col]) => [cx + x * 2, g + y * 2, w * 2, h * 2, col], live = Object.prototype.hasOwnProperty.call(LANDMARK_LIFE, land) ? LANDMARK_LIFE[land] : null;
	return { land, x: cx, rects: LANDMARKS[land]().map(at), life: live ? { every: live.every, frames: live.frames.map((fr) => fr.map(at)) } : null };
}

/**
 * A land's scene. land: one of LANDS; seed: what places its details; w, h: the canvas, in its own pixels;
 * opt: { tint (a Gym's or League room's type colour), hour ('day' | 'dusk' | 'night' | 'dawn') }.
 * -> { land, w, h, horizon, bands: [[y, h, colour]], layers: [{ depth 0..2, drift, rects }], floor: rects,
 *      life: [{ kind, x, y, ph, sp, size, col }], key }
 */
export function sceneOf(land, seed, w, h, opt = {}) {
	const L = Object.prototype.hasOwnProperty.call(LAND, land) ? land : 'meadow', c = LAND[L], R = RECIPE[L], r = rngOf('scene|' + L + '|' + seed);
	const W = w + MARGIN * 2, g = Math.round(h * 0.62), tint = /^#[0-9a-fA-F]{6}$/.test(opt.tint || '') ? opt.tint : null, night = L === 'citynight' || opt.hour === 'night';
	const far = tint && (L === 'arena' || L === 'league') ? mix(c[2], tint, 0.55) : c[2];
	// the sky: flat bands from its top colour to its bottom one (banded, never a smooth blend)
	const bands = [], nb = 6;
	for (let i = 0; i < nb; i++) { const y0 = Math.round((g * i) / nb), y1 = Math.round((g * (i + 1)) / nb); bands.push([y0, y1 - y0 + 1, mix(c[0], c[1], i / (nb - 1))]); }
	const o = { tint, night, lit: ['#ffe86a', '#6affea', '#ff9ad8'][(r() * 3) | 0] };
	const layers = [
		{ depth: 0, drift: DRIFT[0], rects: SHAPES[R.far](r, W, g, 1, L === 'citynight' ? light(c[2], 0.2) : mix(far, c[1], 0.35), o) },
		// (the middle layer is the far colour, except where that read wrongly when all 19 were looked at side by side: a
		//  shore's dunes are sand, not the sea's blue; a city at night and a graveyard need shapes lighter than their dark sky)
		{ depth: 1, drift: DRIFT[1], rects: SHAPES[R.mid](r, W, g + 2, 1.5, L === 'coast' || L === 'tropical' ? dark(c[3], 0.1) : L === 'citynight' ? light(c[2], 0.1) : L === 'graveyard' ? light(c[2], 0.3) : far, o) },
		{ depth: 2, drift: DRIFT[2], rects: SHAPES[R.near](r, W, h - 1, 2, dark(c[4], 0.25), o) },
	];
	// (a natural land's landmark stands on the middle layer, where the ground begins; its place has a seed of its own, so nothing else in the scene moved when it was added)
	const mark = landmarkOf(L, seed, W, g + 2, opt.markAt == null ? null : opt.markAt);
	if (mark) layers[1].rects.push(...mark.rects);
	// the floor: bands from the ground's top colour to its bottom one, with flecks that get bigger toward you
	const floor = [], nf = 5;
	for (let i = 0; i < nf; i++) { const y0 = g + Math.round(((h - g) * i) / nf), y1 = g + Math.round(((h - g) * (i + 1)) / nf); floor.push([0, y0, w, y1 - y0 + 1, mix(c[3], c[4], i / (nf - 1))]); }
	floor.push([0, g, w, 1, light(c[3], 0.22)]);
	for (let i = 0; i < Math.round(w / 6); i++) { const y = g + 3 + Math.round(r() * (h - g - 5)), k = (y - g) / (h - g); floor.push([Math.round(r() * w), y, 2 + Math.round(k * 6 + r() * 3), 1, r() < 0.5 ? dark(c[4], 0.18) : light(c[3], 0.14)]); }
	if (tint && (L === 'arena' || L === 'league')) { const cx = Math.round(w / 2); for (let i = 0; i < 2; i++) floor.push([cx - 60 + i * 2, g + 8 + i * 14, 120 - i * 4, 1, mix(c[3], tint, 0.6)]); floor.push([cx - 1, g + 6, 2, h - g - 8, mix(c[3], tint, 0.45)]); }
	// what lives here
	const life = [];
	for (const kind of R.life.concat(night && !INDOORS.includes(L) && !R.life.includes('stars') ? ['stars'] : [])) {
		const n = { clouds: 3, stars: 26, glints: 12, embers: 14, motes: 10, torches: Math.max(2, Math.round(w / 90)) }[kind] || 0;
		for (let i = 0; i < n; i++) {
			if (kind === 'clouds') life.push({ kind, x: r() * w, y: 4 + r() * g * 0.4, ph: r() * 6.28, sp: 0.06 + r() * 0.08, size: 8 + Math.round(r() * 8), col: light(c[1], 0.6) });
			else if (kind === 'stars') life.push({ kind, x: Math.round(r() * w), y: Math.round(r() * g * 0.7), ph: r() * 6.28, sp: 0.2 + r() * 0.5, size: r() < 0.2 ? 2 : 1, col: '#ffffff' });
			else if (kind === 'glints') life.push({ kind, x: Math.round(r() * w), y: L === 'cave' ? Math.round(10 + r() * (g - 14)) : g - 10 + Math.round(r() * 9), ph: r() * 6.28, sp: 0.3 + r() * 0.5, size: 2, col: L === 'cave' ? '#9ad8ff' : '#ffffff' });
			else if (kind === 'embers') life.push({ kind, x: r() * w, y: r() * g, ph: r() * 6.28, sp: 0.3 + r() * 0.5, size: 1, col: r() < 0.5 ? '#ffd36b' : '#ff8a2a' });
			else if (kind === 'motes') life.push({ kind, x: r() * w, y: g * 0.3 + r() * g * 0.7, ph: r() * 6.28, sp: 0.1 + r() * 0.2, size: 1, col: light(c[2], 0.7) });
			else if (kind === 'torches') life.push({ kind, x: Math.round(((i + 0.5) * w) / n), y: g - 16, ph: r() * 6.28, sp: 1, size: 3, col: tint ? light(tint, 0.4) : '#ffb347' });
		}
	}
	// (what moves on the landmark rides the middle layer, so it drifts with what it is part of)
	if (mark && mark.life) life.push({ kind: 'frames', x: mark.x, y: g, ph: 0, sp: 1, size: 1, col: '#ffffff', every: mark.life.every, frames: mark.life.frames });
	return { land: L, w, h, horizon: g, bands, layers, floor, life, key: [L, seed, w, h, tint || '', night ? 'n' : 'd'].join('|') + (opt.markAt == null ? '' : '|m' + opt.markAt) };
}

// ---------------------------------------------------------------- the light
const HOURS = Object.freeze(['day', 'day', 'day', 'dusk', 'night', 'night', 'dawn', 'day']);
/** The hour a fight is fought at: it turns as the run goes on (a floor is about an hour and a half of the day). */
export const hourOf = (floor) => HOURS[((floor | 0) % HOURS.length + HOURS.length) % HOURS.length];
/**
 * The light on a scene: { hour, veil: a colour laid over the whole scene, alpha: how strongly, mons: a CSS filter for
 * the Pokemon standing in it ('' for none) }. Indoors the hour does nothing; the weather always does.
 */
export function lightOf(land, hour, weather) {
	const inside = INDOORS.includes(land), h = inside ? 'day' : hour;
	const base = { day: ['#ffffff', 0, ''], dusk: ['#ff7a30', 0.2, 'sepia(.22) saturate(1.15)'], night: ['#101850', 0.4, 'brightness(.8) saturate(.8)'], dawn: ['#ffb0c8', 0.14, 'brightness(1.03) saturate(1.05)'] }[h] || ['#ffffff', 0, ''];
	const wx = { rain: ['#405070', 0.16, 'brightness(.9)'], hail: ['#b0c8e0', 0.14, 'brightness(.95)'], snow: ['#d0e0f0', 0.14, 'brightness(1.02)'], sand: ['#c8a050', 0.2, 'sepia(.2)'], sun: ['#fff0a0', 0.1, 'brightness(1.06) saturate(1.1)'] }[weather] || null;
	if (!wx) return { hour: h, veil: base[0], alpha: base[1], mons: base[2] };
	if (!base[1]) return { hour: h, veil: wx[0], alpha: wx[1], mons: wx[2] };
	return { hour: h, veil: mix(base[0], wx[0], 0.4), alpha: Math.min(0.5, base[1] + wx[1] * 0.6), mons: [base[2], wx[2]].filter(Boolean).join(' ') };
}

// ---------------------------------------------------------------- the layer (the page's half)
/**
 * The canvas under the Pokemon. show(arena, { land, seed, tint, hour, weather }) paints this arena's scene (again only
 * when something about it changed) and keeps it alive; stats() is what a test reads.
 */
export class SceneLayer {
	constructor(doc = (typeof document !== 'undefined' ? document : null)) {
		this.doc = doc;
		this.canvas = doc ? doc.createElement('canvas') : null;
		if (this.canvas) { this.canvas.className = 'ps-scene'; this.canvas.setAttribute('aria-hidden', 'true'); }
		this.scene = null; this.light = null; this.sheets = []; this.back = null; this.raf = 0; this.last = 0; this.frames = 0; this.t = 0; this.still = false; this.painted = 0;
		this.fps = SCENE_FPS;   // (G8: the 'Lighter' level redraws half as often)
		this.onGap = null; this.prev = 0;   // (G8: each frame of the page, the time since the one before goes to whoever is watching the speed)
	}
	/** G8: how many times a second the scene is redrawn (the drift and the living bits are timed in frames, so they slow with it). */
	setFps(n) { this.fps = Math.max(1, Math.min(SCENE_FPS, n | 0 || SCENE_FPS)); }
	setStill(on) { this.still = !!on; if (this.still && this.raf && typeof cancelAnimationFrame === 'function') { cancelAnimationFrame(this.raf); this.raf = 0; } if (!this.still) this.wake(); else this.draw(); }
	show(arena, { land, seed = '', tint = null, hour = 'day', weather = null, markAt = null } = {}) {
		if (!this.canvas || !arena) return null;
		const w = Math.max(8, Math.round(arena.clientWidth / PIXEL)), h = Math.max(8, Math.round(arena.clientHeight / PIXEL));
		const light = lightOf(land, hour, weather), key = [land, seed, w, h, tint || '', light.hour === 'night' ? 'n' : 'd'].join('|') + (markAt == null ? '' : '|m' + markAt);
		if (!this.scene || this.scene.key !== key) {
			this.scene = sceneOf(land, seed, w, h, { tint, hour: light.hour, markAt });
			this.canvas.width = w; this.canvas.height = h;
			this.paint();
		}
		this.light = light;
		// (under everything else in the arena: right after the old vector backdrop, which stays as what shows if a canvas cannot)
		const first = arena.querySelector(':scope > .ps-backdrop');   // (its own old backdrop only: a screen shown whole has other backdrops deeper inside it)
		const after = first ? first.nextSibling : arena.firstChild;
		if (this.canvas.parentNode !== arena || this.canvas.previousSibling !== first) arena.insertBefore(this.canvas, after === this.canvas ? this.canvas.nextSibling : after);
		arena.dataset.hour = light.hour;
		arena.style.setProperty('--g3-light', light.mons || 'none');
		this.draw();
		this.wake();
		return this.scene;
	}
	/** Each layer painted once onto a sheet of its own (wider than the canvas, so it can drift). */
	paint() {
		const S = this.scene, mk = (w, h) => { const c = this.doc.createElement('canvas'); c.width = w; c.height = h; return c; };
		const fill = (cv, rects, dx = 0) => { const g = cv.getContext('2d'); if (!g) return; for (const [x, y, w, h, col] of rects) { if (w <= 0 || h <= 0) continue; g.fillStyle = col; g.fillRect(x + dx, y, w, h); } };
		this.back = mk(S.w, S.h);
		fill(this.back, S.bands.map(([y, h, col]) => [0, y, S.w, h, col]));
		this.sheets = S.layers.map((ly) => { const cv = mk(S.w + MARGIN * 2, S.h); fill(cv, ly.rects); return cv; });
		this.ground = mk(S.w, S.h);
		fill(this.ground, S.floor);
		this.painted++;
	}
	draw() {
		const c = this.canvas, S = this.scene; if (!c || !S || !c.getContext) return;
		const g = c.getContext('2d'); if (!g) return;
		const t = this.still ? 0 : this.t;
		g.globalAlpha = 1;
		g.drawImage(this.back, 0, 0);
		this.lifeBehind(g, t);
		// (far, then the floor, then the middle and the near: the middle stands on the floor's edge)
		g.drawImage(this.sheets[0], -MARGIN + Math.round(Math.sin(t * 0.05) * S.layers[0].drift), 0);
		g.drawImage(this.ground, 0, 0);
		g.drawImage(this.sheets[1], -MARGIN + Math.round(Math.sin(t * 0.05 + 0.6) * S.layers[1].drift), 0);
		this.lifeBetween(g, t);
		g.drawImage(this.sheets[2], -MARGIN + Math.round(Math.sin(t * 0.05 + 1.2) * S.layers[2].drift), 0);
		if (this.light && this.light.alpha > 0) { g.globalAlpha = this.light.alpha; g.fillStyle = this.light.veil; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; }
	}
	/** What lives BEHIND the far land (stars, clouds), painted on g at time t. (M0: the stage renderer paints these too.) */
	lifeBehind(g, t) { const S = this.scene; for (const b of S.life) if (b.kind === 'stars' || b.kind === 'clouds') this.bit(g, b, t, S); }
	/** What lives BETWEEN the middle land and the near (glints, embers, motes, torches, and a landmark's moving part at the middle layer's own drift). */
	lifeBetween(g, t, at = null) {   // (at: where the middle layer's left edge is; given by a renderer that moves its camera, not its layers)
		const S = this.scene;
		for (const b of S.life) if (b.kind === 'glints' || b.kind === 'embers' || b.kind === 'motes' || b.kind === 'torches') this.bit(g, b, t, S);
		for (const b of S.life) if (b.kind === 'frames') { const dx = at != null ? at : -MARGIN + Math.round(Math.sin(t * 0.05 + 0.6) * S.layers[1].drift); for (const [x, y, w, h, col] of b.frames[Math.floor(t / b.every) % b.frames.length]) { g.fillStyle = col; g.fillRect(x + dx, y, w, h); } }
	}
	/** One living bit at time t (in frames). */
	bit(g, b, t, S) {
		const wrap = (v, n) => ((v % n) + n) % n;
		if (b.kind === 'clouds') { const x = Math.round(wrap(b.x + t * b.sp, S.w + 40) - 20), y = Math.round(b.y); g.globalAlpha = 0.85; g.fillStyle = b.col; g.fillRect(x, y, b.size * 2, 3); g.fillRect(x + 3, y - 2, b.size, 2); g.fillRect(x + b.size - 2, y - 3, Math.round(b.size * 0.7), 3); g.fillRect(x + 2, y + 3, b.size * 2 - 5, 1); g.globalAlpha = 1; }
		else if (b.kind === 'stars') { if (Math.sin(b.ph + t * b.sp * 0.3) > -0.4) { g.fillStyle = b.col; g.fillRect(b.x, b.y, b.size, b.size); } }
		else if (b.kind === 'glints') { if (Math.sin(b.ph + t * b.sp * 0.4) > 0.5) { g.fillStyle = b.col; g.fillRect(b.x, b.y, b.size, 1); } }
		else if (b.kind === 'embers') { const y = Math.round(wrap(b.y - t * b.sp, S.horizon)), x = Math.round(b.x + Math.sin(b.ph + t * 0.2) * 3); g.fillStyle = b.col; g.fillRect(x, y, 1, 1); }
		else if (b.kind === 'motes') { const x = Math.round(wrap(b.x + Math.sin(b.ph + t * 0.07) * 6 + t * b.sp * 0.3, S.w)), y = Math.round(b.y + Math.cos(b.ph + t * 0.09) * 4); g.globalAlpha = 0.7; g.fillStyle = b.col; g.fillRect(x, y, 1, 1); g.globalAlpha = 1; }
		else if (b.kind === 'torches') { const f = Math.round(Math.sin(b.ph + t * 1.3)), x = b.x, y = b.y; g.fillStyle = '#6a5a4a'; g.fillRect(x, y + 2, 2, 8); g.fillStyle = b.col; g.fillRect(x - 1, y - 2 - f, 4, 4 + f); g.fillStyle = '#ffffff'; g.fillRect(x, y - f, 2, 2); g.globalAlpha = 0.18; g.fillStyle = b.col; g.fillRect(x - 6, y - 7, 14, 14); g.globalAlpha = 1; }
	}
	/** Alive while its canvas is on the page; the browser stops calling it when the tab is hidden. */
	wake() {
		if (this.raf || this.still || !this.scene || typeof requestAnimationFrame !== 'function') return;
		this.prev = 0;
		const loop = (now) => {
			this.raf = 0;
			if (this.still || !this.canvas.isConnected) return;   // (the fight's screen is gone: asleep until shown again)
			const step = 1000 / this.fps;
			if (this.prev && this.onGap) this.onGap(now - this.prev);
			this.prev = now;
			if (!this.last || now - this.last >= step) { this.last = now; this.t++; this.frames++; this.draw(); }
			this.raf = requestAnimationFrame(loop);
		};
		this.raf = requestAnimationFrame(loop);
	}
	stats() { const S = this.scene; return { land: S && S.land, key: S && S.key, w: this.canvas ? this.canvas.width : 0, h: this.canvas ? this.canvas.height : 0, horizon: S && S.horizon, rects: S ? S.layers.reduce((n, l) => n + l.rects.length, 0) + S.floor.length : 0, life: S ? S.life.length : 0, frames: this.frames, fps: this.fps, painted: this.painted, running: !!this.raf, still: this.still, hour: this.light && this.light.hour, veil: this.light && this.light.veil, alpha: this.light ? this.light.alpha : 0, mons: this.light ? this.light.mons : '' }; }
}
