// pokespire/js/mapscene.js — G5: A MAP THAT IS A PLACE (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start
// building G5"). The map was round buttons over a dimmed picture, joined by dotted lines: a menu. Here it is the land
// the road crosses, seen from above and drawn in pixels:
//   - the ground of this stop's land, with what grows and stands on it (trees, rocks, ponds, dunes, roofs, stones),
//     placed from a seed and kept clear of the road;
//   - the ROADS between the nodes as trodden paths; the ones you have walked are lighter and footprinted;
//   - a LANDMARK at every node for what waits there (a hut for a Pokemon Center, a stall for a Mart, a flag for an
//     Ace Trainer, a hall for a Gym...);
//   - the road you just took DRAWS ITSELF as you travel it.
// Two halves, like the other layers: mapSceneOf is pure data from a seed (the same map is the same picture, on the
// page, for a spectator and in a test); MapLayer is the one canvas under the nodes. View only. Places of our own.

import { rngOf, PIXEL } from './particles.js';
import { coloursOf, mix, LANDS } from './scenery.js';

/** How many frames the road you just took takes to draw itself, and how many of those a second. */
export const WALK_FRAMES = 10, WALK_FPS = 20;

const R = Math.round;
const dark = (c, k) => mix(c, '#000000', k), light = (c, k) => mix(c, '#ffffff', k);

// what stands on each land, seen from above: [what, how many for a 340 x 300 map]
const STANDS = Object.freeze({
	forest: [['tree', 96], ['bush', 18]], meadow: [['tree', 12], ['bush', 20], ['flower', 26]], cave: [['rock', 30], ['crystal', 14]], sea: [['wave', 40], ['rock', 8], ['isle', 9]],
	coast: [['wave', 14], ['rock', 12], ['bush', 10]], city: [['roof', 22], ['tree', 8]], citynight: [['roof', 24], ['lamp', 12]], volcano: [['rock', 26], ['lava', 10]],
	snow: [['tree', 18], ['drift', 22]], desert: [['dune', 20], ['rock', 12], ['cactus', 8]], marsh: [['pond', 12], ['reed', 26]], mountain: [['rock', 34], ['tree', 8]],
	autumn: [['tree', 84], ['bush', 14]], rainforest: [['tree', 120], ['pond', 6]], tropical: [['palm', 16], ['wave', 12], ['flower', 12]], graveyard: [['stone', 26], ['tree', 8]],
	castle: [['roof', 10], ['stone', 14], ['tree', 10]], league: [['pillar', 16], ['lamp', 10]], arena: [['pillar', 12], ['lamp', 12]],
});
/** The lands whose ground is laid stone. */
export const PAVED = Object.freeze(['castle', 'league', 'arena', 'city', 'citynight']);
export const standsOf = (land) => (Object.prototype.hasOwnProperty.call(STANDS, land) ? STANDS[land] : STANDS.meadow);

// one thing, as rectangles [x, y, w, h, colour] around (x, y). c: the land's colours; r: the stream of numbers.
const THING = {
	// (a tree seen from above: a round crown in three shades with a lit patch, a darker ring under it, and its shadow.
	//  It was 3 to 5 pixels across, which read as a bush: a forest looked like a meadow.)
	tree(x, y, c, r) {
		const s = 5 + R(r() * 3), col = r() < 0.5 ? c[2] : dark(c[2], 0.14), out = [[x - s + 2, y + s - 1, s * 2 - 1, 3, 'rgba']];
		for (let dy = -s; dy <= s; dy++) { const w = R(Math.sqrt(s * s - dy * dy)); out.push([x - w, y + dy, w * 2 + 1, 1, dy > s * 0.45 ? dark(col, 0.3) : dy < -s * 0.35 ? light(col, 0.16) : col]); }
		const h = Math.max(2, R(s * 0.45));
		for (let dy = -h; dy <= h; dy++) { const w = R(Math.sqrt(h * h - dy * dy)); out.push([x - R(s * 0.35) - w, y - R(s * 0.35) + dy, w * 2 + 1, 1, light(col, 0.3)]); }
		out.push([x + R(s * 0.3), y + R(s * 0.2), 2, 1, dark(col, 0.25)], [x - 1, y + R(s * 0.5), 2, 1, dark(col, 0.25)]);
		return out;
	},
	bush(x, y, c) { return [[x - 2, y, 5, 3, dark(c[3], 0.18)], [x - 1, y - 1, 3, 1, c[3]], [x - 1, y, 2, 1, light(c[3], 0.25)]]; },
	flower(x, y, c, r) { const p = ['#ffffff', '#ffd040', '#ff8ab0', '#b0a0ff'][(r() * 4) | 0]; return [[x, y, 1, 1, p], [x - 1, y + 1, 3, 1, dark(c[3], 0.2)]]; },
	rock(x, y, c, r) { const s = 2 + R(r() * 3), g = mix(c[4], '#8a8a90', 0.5); return [[x - s, y, s * 2, s, dark(g, 0.15)], [x - s + 1, y - 1, s * 2 - 2, 1, g], [x - s + 1, y, s, 1, light(g, 0.3)], [x - s, y + s, s * 2, 1, 'rgba']]; },
	crystal(x, y) { return [[x, y - 3, 1, 6, '#9ad8ff'], [x - 1, y - 1, 3, 3, '#6ab8f0'], [x, y - 2, 1, 2, '#ffffff']]; },
	wave(x, y, c) { return [[x - 3, y, 4, 1, light(c[2], 0.45)], [x + 1, y + 1, 3, 1, light(c[2], 0.3)]]; },
	// (the sea's map was water and specks: small islands, sand round green, a palm on the larger ones, foam at their feet)
	isle(x, y, c, r) { const s = 3 + R(r() * 4), out = []; for (let dy = -s; dy <= s; dy++) { const w = R(Math.sqrt(s * s - dy * dy) * 1.7); out.push([x - w, y + R(dy * 0.6), w * 2 + 1, 1, dy > s - 2 ? '#d8c480' : '#f0dc9a']); } for (let dy = -s + 2; dy <= s - 2; dy++) { const w = R(Math.sqrt((s - 2) * (s - 2) - dy * dy) * 1.5); if (w > 0) out.push([x - w, y + R(dy * 0.6) - 1, w * 2 + 1, 1, dy < 0 ? '#6ab85a' : '#4a9a48']); } out.push([x - R(s * 1.7) - 1, y + R(s * 0.6) + 1, R(s * 3.4) + 3, 1, light(c[2], 0.55)]); if (s > 4) out.push([x, y - 6, 1, 5, '#7a4a2a'], [x - 2, y - 7, 5, 1, '#2f7a3a'], [x - 1, y - 8, 3, 1, '#57b85a'], [x - 3, y - 6, 2, 1, '#2f7a3a'], [x + 2, y - 6, 2, 1, '#2f7a3a']); return out; },
	roof(x, y, c, r) { const w = 7 + R(r() * 5), h = 5 + R(r() * 4), col = ['#c85848', '#5878b0', '#8a6a48', '#6a8a6a'][(r() * 4) | 0]; return [[x - (w >> 1), y - (h >> 1) + 2, w, h, 'rgba'], [x - (w >> 1), y - (h >> 1), w, h, col], [x - (w >> 1), y - (h >> 1), w, 1, light(col, 0.3)], [x - (w >> 1), y, w, 1, dark(col, 0.25)], [x - (w >> 1) + w - 1, y - (h >> 1), 1, h, dark(col, 0.3)]]; },
	lamp(x, y) { return [[x, y - 3, 1, 4, '#5a5f6a'], [x - 1, y - 5, 3, 2, '#ffe86a'], [x - 2, y - 6, 5, 4, 'glow']]; },
	lava(x, y, c, r) { const w = 4 + R(r() * 5); return [[x - w, y, w * 2, 3, '#e8602a'], [x - w + 1, y, w * 2 - 2, 1, '#ffd36b'], [x - w + 2, y + 3, w * 2 - 4, 1, '#a8301a']]; },
	// (a snow drift: white on a blue-grey shadow, so it shows on ground that is nearly white itself)
	drift(x, y, c, r) { const w = 5 + R(r() * 6); return [[x - w + 1, y + 1, w * 2, 3, '#9ab4d0'], [x - w, y, w * 2, 2, '#ffffff'], [x - w + 2, y - 1, w * 2 - 4, 1, '#ffffff']]; },
	dune(x, y, c, r) { const w = 8 + R(r() * 8); return [[x - w, y, w * 2, 1, light(c[3], 0.3)], [x - w + 2, y + 1, w * 2 - 2, 1, dark(c[3], 0.12)]]; },
	cactus(x, y) { return [[x, y - 4, 2, 6, '#4a8a4a'], [x - 2, y - 2, 2, 1, '#4a8a4a'], [x - 2, y - 3, 1, 2, '#4a8a4a'], [x + 2, y - 1, 2, 1, '#4a8a4a'], [x + 3, y - 3, 1, 3, '#4a8a4a'], [x, y - 4, 1, 5, '#6aaa5a']]; },
	pond(x, y, c, r) { const s = 3 + R(r() * 4), out = []; for (let dy = -s; dy <= s; dy += 1) { const w = R(Math.sqrt(s * s - dy * dy) * 1.6); out.push([x - w, y + R(dy * 0.6), w * 2 + 1, 1, dy < -s * 0.4 ? '#7ab8e0' : '#4a88c0']); } out.push([x - 1, y - 1, 3, 1, '#c8ecff']); return out; },
	reed(x, y, c) { return [[x, y - 3, 1, 4, mix(c[2], '#6a8a4a', 0.6)], [x, y - 4, 1, 1, '#6a4a2a'], [x + 1, y - 2, 1, 3, dark(c[2], 0.1)]]; },
	palm(x, y) { return [[x, y - 1, 1, 4, '#6a4a2a'], [x - 3, y - 2, 7, 1, '#2a9a4a'], [x - 2, y - 3, 5, 1, '#3ab85a'], [x - 1, y - 1, 3, 1, '#2a9a4a'], [x - 1, y + 3, 3, 1, 'rgba']]; },
	stone(x, y, c) { const g = mix(c[4], '#8a84a0', 0.6); return [[x - 1, y - 3, 3, 5, g], [x, y - 4, 1, 1, g], [x - 1, y - 3, 1, 4, light(g, 0.3)], [x - 2, y + 2, 5, 1, 'rgba']]; },
	pillar(x, y, c) { const g = mix(c[2], '#c8c8d8', 0.5); return [[x - 2, y - 2, 4, 4, g], [x - 2, y - 2, 4, 1, light(g, 0.35)], [x - 3, y - 3, 6, 1, '#c8a84a'], [x - 2, y + 2, 5, 1, 'rgba']]; },
};

// the landmark at a node, by what waits there: rectangles around (x, y), drawn behind the node's own tile
const MARK = {
	fight: (x, y, c) => [[x - 9, y + 5, 4, 3, dark(c[3], 0.2)], [x - 8, y + 4, 2, 1, c[3]], [x + 6, y + 6, 4, 2, dark(c[3], 0.2)], [x + 7, y + 5, 2, 1, c[3]]],
	grass: (x, y, c) => { const out = []; for (let i = -10; i <= 10; i += 2) { const h = 3 + ((i * i + 3) % 4); out.push([x + i, y + 8 - h, 1, h, i % 4 ? '#48a848' : '#2a7a30']); } return out; },
	rest: (x, y) => [[x - 12, y - 10, 9, 7, '#f4efe0'], [x - 13, y - 13, 11, 4, '#d84848'], [x - 13, y - 13, 11, 1, '#ff8a8a'], [x - 9, y - 7, 3, 4, '#8a5a30'], [x - 12, y - 3, 9, 1, 'rgba']],
	shop: (x, y) => [[x + 5, y - 10, 9, 6, '#f4efe0'], [x + 4, y - 13, 11, 3, '#4878c8'], [x + 4, y - 13, 2, 3, '#ffffff'], [x + 8, y - 13, 2, 3, '#ffffff'], [x + 12, y - 13, 2, 3, '#ffffff'], [x + 6, y - 8, 7, 2, '#c8a878'], [x + 5, y - 4, 9, 1, 'rgba']],
	elite: (x, y) => [[x + 8, y - 14, 1, 12, '#5a5f6a'], [x + 9, y - 14, 6, 4, '#d83848'], [x + 9, y - 14, 6, 1, '#ff8a8a'], [x + 7, y - 2, 3, 1, 'rgba']],
	event: (x, y) => [[x - 10, y - 9, 1, 8, '#8a5a30'], [x - 14, y - 12, 9, 5, '#c8a878'], [x - 14, y - 12, 9, 1, '#e8c898'], [x - 12, y - 10, 5, 1, '#6a4020'], [x - 11, y - 1, 3, 1, 'rgba']],
	treasure: (x, y) => [[x - 11, y + 5, 3, 2, '#f8cc48'], [x + 8, y + 6, 2, 2, '#f8cc48'], [x - 7, y + 8, 2, 1, '#fff2a0']],
	story: (x, y) => [[x - 9, y - 14, 1, 12, '#5a5f6a'], [x - 15, y - 14, 6, 5, '#8a48c8'], [x - 15, y - 14, 6, 1, '#c8a0f0'], [x - 10, y - 2, 3, 1, 'rgba']],
	gym: (x, y, c, t) => [[x - 16, y - 16, 32, 16, 'rgba'], [x - 16, y - 18, 32, 14, t || '#c8ccd8'], [x - 16, y - 18, 32, 2, light(t || '#c8ccd8', 0.4)], [x - 17, y - 21, 34, 4, dark(t || '#c8ccd8', 0.35)], [x - 13, y - 13, 5, 5, '#fff6c0'], [x + 8, y - 13, 5, 5, '#fff6c0'], [x - 3, y - 12, 6, 8, '#3a2a20']],
	e4: (x, y) => [[x - 14, y - 12, 3, 12, '#c8c8d8'], [x + 11, y - 12, 3, 12, '#c8c8d8'], [x - 15, y - 14, 5, 2, '#c8a84a'], [x + 10, y - 14, 5, 2, '#c8a84a'], [x - 14, y, 28, 1, 'rgba']],
	champion: (x, y) => [[x - 18, y - 16, 4, 16, '#c8c8d8'], [x + 14, y - 16, 4, 16, '#c8c8d8'], [x - 19, y - 19, 38, 4, '#c8a84a'], [x - 19, y - 19, 38, 1, '#fff2a0'], [x - 12, y - 15, 24, 2, '#8a2be2'], [x - 18, y, 36, 1, 'rgba']],
};
export const MARKS = Object.freeze(Object.keys(MARK));

/** The pixels of a road from a to b, as rectangles: a trodden path 3 wide with a dark edge. k: how much of it (0..1).
 *  walked: true for a road you took (lighter, footprinted); 'lit' for a road you can take now (wider, gold). */
export const LIT = '#ffe86a', LIT_EDGE = '#6a4a08', ROUTE = '#bfefff', ROUTE_EDGE = '#1c4a6a';
export function roadRects(a, b, walked = false, k = 1) {
	if (walked === 'route') {   // (stage 5 of the map plan: a road of the route through the stop that is pointed at)
		const out = [], n = Math.max(1, R(Math.hypot(b.x - a.x, b.y - a.y)));
		for (let i = 0; i <= n; i++) { const x = R(a.x + ((b.x - a.x) * i) / n), y = R(a.y + ((b.y - a.y) * i) / n); out.push([x - 2, y - 2, 5, 4, ROUTE_EDGE]); }
		for (let i = 0; i <= n; i++) { const x = R(a.x + ((b.x - a.x) * i) / n), y = R(a.y + ((b.y - a.y) * i) / n); out.push([x - 1, y - 1, 3, 2, ROUTE]); }
		return out;
	}
	if (walked === 'lit') {
		const out = [], n = Math.max(1, R(Math.hypot(b.x - a.x, b.y - a.y)));
		for (let i = 0; i <= n; i++) { const x = R(a.x + ((b.x - a.x) * i) / n), y = R(a.y + ((b.y - a.y) * i) / n); out.push([x - 3, y - 2, 7, 5, LIT_EDGE]); }
		for (let i = 0; i <= n; i++) { const x = R(a.x + ((b.x - a.x) * i) / n), y = R(a.y + ((b.y - a.y) * i) / n); out.push([x - 2, y - 1, 5, 3, LIT]); }
		return out;
	}
	const out = [], n = Math.max(1, R(Math.hypot(b.x - a.x, b.y - a.y))), upto = Math.max(0, Math.min(n, R(n * k)));
	const edge = walked ? '#8a6a3a' : 'edge', body = walked ? '#f0d8a0' : 'path';
	for (let i = 0; i <= upto; i++) { const x = R(a.x + ((b.x - a.x) * i) / n), y = R(a.y + ((b.y - a.y) * i) / n); out.push([x - 2, y - 1, 5, 3, edge]); }
	for (let i = 0; i <= upto; i++) { const x = R(a.x + ((b.x - a.x) * i) / n), y = R(a.y + ((b.y - a.y) * i) / n); out.push([x - 1, y - 1, 3, 2, body]); if (walked && i % 5 === 2) out.push([x + (i % 10 === 2 ? -1 : 1), y, 1, 1, '#8a6a3a']); }
	return out;
}

/**
 * A map's picture. land: this stop's land; seed: what places its details; w, h: the canvas, in its own pixels;
 * nodes: [{ r, c, type, x, y }] with x, y in canvas pixels; edges: [[from index, to index]]; opt: { tint: the Gym's
 * type colour }. -> { land, w, h, ground: rects, things: rects, roads: [{ a, b, rects }], marks: rects, key }
 * A colour of 'rgba' is a soft-edged shadow, 'path' / 'edge' the road's own two colours, 'glow' a lamp's light: the
 * layer resolves them (they depend on the land).
 */
export function mapSceneOf(land, seed, w, h, nodes = [], edges = [], opt = {}) {
	const L = LANDS.includes(land) ? land : 'meadow', c = coloursOf(L), r = rngOf('map|' + L + '|' + seed);
	const ground = [[0, 0, w, h, c[3]]];
	// patches of lighter and darker ground, and a speckle
	for (let i = 0; i < R((w * h) / 900); i++) { const pw = 8 + R(r() * 26), ph = 5 + R(r() * 14); ground.push([R(r() * w) - (pw >> 1), R(r() * h) - (ph >> 1), pw, ph, r() < 0.5 ? mix(c[3], c[4], 0.3 + r() * 0.3) : light(c[3], 0.06 + r() * 0.08)]); }
	// (the stone lands were bare speckle: they are PAVED, in courses of slabs whose joints break from row to row)
	if (PAVED.includes(L)) { const jw = L === 'city' || L === 'citynight' ? 24 : 18, jh = L === 'city' || L === 'citynight' ? 12 : 10, joint = dark(c[3], 0.13), lip = light(c[3], 0.07); for (let y = 0, row = 0; y < h; y += jh, row++) { ground.push([0, y, w, 1, joint], [0, y + 1, w, 1, lip]); for (let x = (row % 2 ? jw / 2 : 0) + R(r() * 2); x < w; x += jw) ground.push([R(x), y + 1, 1, jh - 1, joint]); } }
	for (let i = 0; i < R((w * h) / 120); i++) ground.push([R(r() * w), R(r() * h), 1 + R(r()), 1, r() < 0.5 ? dark(c[3], 0.14) : light(c[3], 0.12)]);
	// what stands here, kept off the nodes and off the roads
	const segs = edges.map(([i, j]) => [nodes[i], nodes[j]]).filter((s) => s[0] && s[1]);
	const clear = (x, y) => nodes.every((n) => Math.hypot(n.x - x, n.y - y) > (n.type === 'gym' || n.type === 'champion' ? 26 : 16)) && segs.every(([a, b]) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a.x + dx * t - x, a.y + dy * t - y) > 7; });
	const things = [], scale = (w * h) / (340 * 300);
	// (each thing gets up to 4 tries at a clear spot, so a busy map is not left bare; trees stand in GROVES: one tree in
	//  three is planted beside the one before it)
	let grove = null;
	for (const [what, count] of standsOf(L)) for (let i = 0; i < R(count * scale); i++) {
		let x = 0, y = 0, found = false;
		for (let tries = 0; tries < 4 && !found; tries++) {
			if (what === 'tree' && grove && tries === 0 && r() < 0.66) { x = R(grove.x + (r() - 0.5) * 22); y = R(grove.y + (r() - 0.5) * 16); }
			else { x = R(4 + r() * (w - 8)); y = R(6 + r() * (h - 10)); }
			found = x > 3 && x < w - 3 && y > 5 && y < h - 3 && clear(x, y);
		}
		const a = r();
		if (!found) continue;
		if (what === 'tree') grove = { x, y };
		// (on snow the land's far colour is nearly white, and a tree in it vanished: snow's trees are dark firs)
		things.push({ y, rects: THING[what](x, y, L === 'snow' && what === 'tree' ? [c[0], c[1], '#4a7a6a', c[3], c[4]] : c, rngOf(seed + '|' + what + '|' + i + '|' + a)) });
	}
	things.sort((p, q) => p.y - q.y);   // (what is lower on the map is drawn over what is above it)
	const tint = /^#[0-9a-fA-F]{6}$/.test(opt.tint || '') ? opt.tint : null;
	const roads = segs.map(([a, b]) => ({ a: { r: a.r, c: a.c }, b: { r: b.r, c: b.c }, from: { x: a.x, y: a.y }, to: { x: b.x, y: b.y } }));
	const marks = nodes.flatMap((n) => (MARK[n.type] || MARK.fight)(R(n.x), R(n.y), c, tint));
	return { land: L, w, h, colours: c, ground, things: things.flatMap((t) => t.rects), stands: things, roads, marks, nodes: nodes.length, key: [L, seed, w, h, nodes.length, edges.length, tint || ''].join('|') };
}
/** How wide a step of the ragged line between two lands is, and how far it wanders. */
export const SEAM_STEP = 5, SEAM_WANDER = 5;
/**
 * A map that crosses SEVERAL lands (a campaign's real places): bands [{ land, top }] from the top of the canvas down (top
 * in its pixels). -> one scene per band, with the line it begins at: [{ scene, top, foot, line: [y for each step] }].
 * Two neighbours share the line between them, so no pixel is left bare and none is painted twice.
 */
export function bandsOf(bands, seed, w, h, nodes = [], edges = [], opt = {}) {
	const n = Math.ceil(w / SEAM_STEP), flat = (y) => Array.from({ length: n }, () => y);
	const line = bands.map((b, i) => { if (!i) return flat(0); const r = rngOf('seam|' + seed + '|' + i); let d = 0; return Array.from({ length: n }, () => { d = Math.max(-SEAM_WANDER, Math.min(SEAM_WANDER, d + R((r() - 0.5) * 5))); return R(b.top) + d; }); });
	return bands.map((b, i) => ({ top: i ? R(b.top) : 0, foot: i + 1 < bands.length ? R(bands[i + 1].top) : h, line: line[i], end: line[i + 1] || flat(h), scene: mapSceneOf(b.land, seed + '|' + i, w, h, nodes, edges, opt) }));
}

// ---------------------------------------------------------------- the layer (the page's half)
/**
 * The canvas under the map's nodes. show(map, { land, seed, nodes: [{ r, c, type, px, py }] (px, py: shares of the
 * map, 0..1), edges, walked: [[{r,c},{r,c}]...] (the roads taken, oldest first), tint, animate (the last walked road
 * draws itself) }) paints it; stats() is what a test reads.
 */
export class MapLayer {
	constructor(doc = (typeof document !== 'undefined' ? document : null)) {
		this.doc = doc;
		this.canvas = doc ? doc.createElement('canvas') : null;
		if (this.canvas) { this.canvas.className = 'ps-mapscene'; this.canvas.setAttribute('aria-hidden', 'true'); }
		this.scene = null; this.base = null; this.walked = []; this.anim = null; this.raf = 0; this.last = 0; this.painted = 0; this.frames = 0; this.still = false; this.walks = 0;
	}
	setStill(on) { this.still = !!on; if (this.still && this.anim) { this.anim = null; this.draw(); } }
	show(map, { land, seed = '', nodes = [], edges = [], walked = [], lit = [], tint = null, animate = false, bands = null } = {}) {
		if (!this.canvas || !map) return null;
		const w = Math.max(8, R(map.clientWidth / PIXEL)), h = Math.max(8, R(map.clientHeight / PIXEL));
		const pts = nodes.map((n) => ({ r: n.r, c: n.c, type: n.type, x: R(n.px * w), y: R(n.py * h) }));
		// (P8: where the nodes stand is part of what the scene is: when the map's plates fold away the nodes move, and the roads and landmarks with them)
		const lands = bands && bands.length > 1 ? bands.map((b) => b.land + '@' + R(b.top * h)).join(',') : '';   // (the lands the map crosses, and where each begins)
		const key = [land, seed, w, h, pts.length, edges.length, tint || ''].join('|'), at = pts.length ? [pts[0].x, pts[0].y, pts[pts.length - 1].x, pts[pts.length - 1].y].join(',') : '';
		if (!this.scene || this.scene.key !== key || this.at !== at || this.lands !== lands) { this.at = at; this.lands = lands; this.scene = mapSceneOf(land, seed, w, h, pts, edges, { tint }); this.bands = lands ? bandsOf(bands.map((b) => ({ land: b.land, top: b.top * h })), seed, w, h, pts, edges) : null; this.canvas.width = w; this.canvas.height = h; this.paint(); }
		this.walked = walked.slice();
		this.lit = lit.slice(); this.route = [];   // (stage 3 of the map plan: the roads you can take now, [[{r,c},{r,c}]...])
		const first = map.querySelector('.ps-backdrop'), after = first ? first.nextSibling : map.firstChild;
		if (this.canvas.parentNode !== map || this.canvas.previousSibling !== first) map.insertBefore(this.canvas, after === this.canvas ? this.canvas.nextSibling : after);
		map.classList.add('has-scene');
		if (animate && walked.length && !this.still && typeof requestAnimationFrame === 'function') { this.anim = { t: 0 }; this.walks++; this.wake(); } else this.anim = null;
		this.draw();
		return this.scene;
	}
	col(name, c = this.scene.colours) { return name === 'path' ? mix(c[3], '#d8c090', 0.55) : name === 'edge' ? mix(c[4], '#3a2a1a', 0.45) : name; }
	fill(g, rects, c) { for (const [x, y, w, h, col] of rects) { if (w <= 0 || h <= 0) continue; if (col === 'rgba') { g.globalAlpha = 0.28; g.fillStyle = '#000000'; } else if (col === 'glow') { g.globalAlpha = 0.25; g.fillStyle = '#ffe86a'; } else { g.globalAlpha = 1; g.fillStyle = this.col(col, c); } g.fillRect(x, y, w, h); } g.globalAlpha = 1; }
	/** The ground, what stands on it, every road untrodden, and the landmarks: painted once. */
	paint() {
		const S = this.scene, cv = this.doc.createElement('canvas'); cv.width = S.w; cv.height = S.h;
		const g = cv.getContext('2d'); if (!g) return;
		if (this.bands) {
			// (each land inside its own ragged band, a dark step where the next begins; then what stands on each, whole)
			for (const b of this.bands) {
				g.save(); g.beginPath();
				b.line.forEach((y, i) => g.rect(i * SEAM_STEP, y, SEAM_STEP, Math.max(0, b.end[i] - y)));
				g.clip();
				this.fill(g, b.scene.ground, b.scene.colours);
				for (const rd of b.scene.roads) this.fill(g, roadRects(rd.from, rd.to, false, 1), b.scene.colours);
				if (b.top) this.fill(g, b.line.map((y, i) => [i * SEAM_STEP, y, SEAM_STEP, 2, 'rgba']), b.scene.colours);
				g.restore();
			}
			for (const b of this.bands) for (const t of b.scene.stands) if (t.y > b.top + SEAM_WANDER && t.y <= b.foot - SEAM_WANDER) this.fill(g, t.rects, b.scene.colours);
		} else {
			this.fill(g, S.ground);
			for (const rd of S.roads) this.fill(g, roadRects(rd.from, rd.to, false, 1));
			this.fill(g, S.things);
		}
		this.fill(g, S.marks);
		this.base = cv; this.painted++;
	}
	/** The route to show (roads [[{r,c},{r,c}]...]), or none: drawn at once, the land is not painted again. */
	setRoute(roads) { this.route = (roads || []).slice(); if (this.scene) this.draw(); }
	roadOf(a, b) { return this.scene.roads.find((rd) => rd.a.r === a.r && rd.a.c === a.c && rd.b.r === b.r && rd.b.c === b.c) || null; }
	draw() {
		const c = this.canvas, S = this.scene; if (!c || !S || !this.base || !c.getContext) return;
		const g = c.getContext('2d'); if (!g) return;
		g.globalAlpha = 1; g.drawImage(this.base, 0, 0);
		// the roads you have walked, over the rest; the last one only as far as it has drawn itself
		this.walked.forEach(([a, b], i) => { const rd = this.roadOf(a, b); if (!rd) return; const k = this.anim && i === this.walked.length - 1 ? Math.min(1, this.anim.t / WALK_FRAMES) : 1; this.fill(g, roadRects(rd.from, rd.to, true, k)); });
		// the route through the stop that is pointed at, in pale blue, under the gold
		for (const [a, b] of this.route || []) { const rd = this.roadOf(a, b); if (rd) this.fill(g, roadRects(rd.from, rd.to, 'route', 1)); }
		// the roads you can take from where you stand, over everything: wider and gold
		for (const [a, b] of this.lit || []) { const rd = this.roadOf(a, b); if (rd) this.fill(g, roadRects(rd.from, rd.to, 'lit', 1)); }
		this.frames++;
	}
	/** Runs only while a road is drawing itself; a map at rest costs nothing. */
	wake() {
		if (this.raf || typeof requestAnimationFrame !== 'function') return;
		const step = 1000 / WALK_FPS;
		const loop = (now) => {
			this.raf = 0;
			if (!this.anim || !this.canvas.isConnected) { this.anim = null; return; }
			if (!this.last || now - this.last >= step) { this.last = now; this.anim.t++; this.draw(); if (this.anim.t >= WALK_FRAMES) { this.anim = null; this.draw(); return; } }
			this.raf = requestAnimationFrame(loop);
		};
		this.raf = requestAnimationFrame(loop);
	}
	stats() { const S = this.scene; return { lands: this.bands ? this.bands.map((b) => b.scene.land) : S ? [S.land] : [], land: S && S.land, key: S && S.key, w: this.canvas ? this.canvas.width : 0, h: this.canvas ? this.canvas.height : 0, roads: S ? S.roads.length : 0, things: S ? S.things.length : 0, marks: S ? S.marks.length : 0, nodes: S ? S.nodes : 0, walked: this.walked.length, lit: (this.lit || []).length, route: (this.route || []).length, walking: !!this.anim, walks: this.walks, painted: this.painted, frames: this.frames, running: !!this.raf, still: this.still }; }
}
