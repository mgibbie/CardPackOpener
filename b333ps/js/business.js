// b333ps/js/business.js — the real stores and businesses of the town, each with its name over its door (owner,
// 2026-12-08: "Make sure all the stores & businesses are accurate with proper signage even if they are not
// restaurants"). Where each stands and what it is called is in the map (R.shops; tools/b333ps_shops.mjs, from
// OpenStreetMap). Drawing only: nothing is ordered from them and nothing here is read by the rules.
//
//   same(a, b)                              are two names one place's? (one may be the start of the other)
//   lookOf(name, kind)                      its name board: a chain's own (brands.js), else one for its kind of place
//   planBusinesses(R, plan, taken, eats)    which shop building each one is given: the nearest to where it really is
//                                           -> [{ b, row, slot, of, name, kind, look }]
//   paintSheet(doc, list)                   one picture with every name board on it -> canvas
//   holds(b)                                how many a building has room for -> { cols, rows }
//   signBox(b, q)                           where on its building a board hangs -> { x, y, z, yaw, w, h }
//
// A building has a business for every PER metres of its front, three at most, and as many again upstairs if it has
// an upstairs (a town centre has more places than doors: 103 of Providence's were left out for want of room when a
// building held two at most). A place whose spot has no shop building near it
// is left out, and so is one the game already has there (a restaurant of that name, a landmark of that name): no
// name is put on a building that is not that place. A shop building no real place is near keeps a bare front.
import { CHAINS, LOCAL, SIGNS } from './brands.js';
import { paintSign } from './marks.js';

export const BIZ = Object.freeze({ REACH: 75, PER: 4.8, COLS: 3, TALL: 7, RISE: 2.9, CELL: Object.freeze([204, 32]), SHEET: 2048, UP: 3.9, OUT: 0.36, MAX_W: 6.6, SAME: 130 });
export const holds = (b) => ({ cols: Math.max(1, Math.min(BIZ.COLS, Math.floor(b.hx * 2 / BIZ.PER))), rows: b.hy * 2 >= BIZ.TALL ? 2 : 1 });

export const norm = (s) => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
export function same(a, b) { const x = norm(a), y = norm(b); return !!x && !!y && (x === y || (Math.min(x.length, y.length) >= 5 && (x.startsWith(y) || y.startsWith(x)))); }

/** The boards of a kind of place that is no chain: a few each, so a street of them is not all one colour. */
const B = (sign, ink, font, caps = false) => Object.freeze({ sign, ink, font, caps });
export const TRADE = Object.freeze({
	food: [B('#7a1f2b', '#f6e7c8', 'script'), B('#22262b', '#f0d9a8', 'slab'), B('#f4f1e8', '#b3261e', 'round'), B('#1f6e43', '#f4f1e8', 'serif'), B('#e07b00', '#ffffff', 'heavy')],
	grocery: [B('#2f7d32', '#ffffff', 'heavy'), B('#f2c230', '#7a1f1f', 'heavy', true), B('#c62828', '#ffffff', 'round'), B('#1d4f91', '#ffe082', 'plain', true)],
	pharmacy: [B('#ffffff', '#c62828', 'plain', true), B('#1d6fa5', '#ffffff', 'plain')],
	bank: [B('#12305c', '#ffffff', 'serif'), B('#2e4a3a', '#e9dcc0', 'serif', true)],
	gas: [B('#c62828', '#ffffff', 'heavy', true), B('#1d4f91', '#ffffff', 'heavy', true)],
	salon: [B('#2b2b2b', '#f3c6d3', 'script'), B('#f6dfe6', '#8a2f5a', 'script'), B('#3b2a4a', '#e9dcc0', 'serif')],
	auto: [B('#1d1d1f', '#ffd200', 'heavy', true), B('#b3261e', '#ffffff', 'heavy', true), B('#2f4a6b', '#ffffff', 'slab', true)],
	clothes: [B('#1d1d1f', '#ffffff', 'plain', true), B('#f4f1e8', '#2b2b2b', 'serif'), B('#5a2d4a', '#f6e7c8', 'serif')],
	liquor: [B('#4a1d2b', '#f0d9a8', 'slab', true), B('#1f3d2b', '#f0d9a8', 'serif')],
	laundry: [B('#2f8fc9', '#ffffff', 'round'), B('#ffffff', '#2f6fb0', 'round', true)],
	hardware: [B('#c2452d', '#ffffff', 'slab', true), B('#3a4a2f', '#f0e6cf', 'slab')],
	phone: [B('#1d1d1f', '#6fd3ff', 'plain'), B('#3d3d8f', '#ffffff', 'plain')],
	big: [B('#b3261e', '#ffffff', 'heavy', true), B('#1d4f91', '#ffffff', 'heavy')],
	post: [B('#1d3f7a', '#ffffff', 'plain', true)],
	show: [B('#1d1d1f', '#ffd27a', 'serif', true), B('#7a1f2b', '#ffd27a', 'serif', true)],
	hotel: [B('#23272e', '#e9dcc0', 'serif', true)],
	gym: [B('#1d1d1f', '#ff5a36', 'heavy', true), B('#4a2d82', '#ffe600', 'heavy', true)],
	shop: [B('#31557d', '#ffffff', 'plain'), B('#6b4a2b', '#f0e6cf', 'serif'), B('#3d6b5a', '#ffffff', 'round'), B('#8a3d2b', '#f6e7c8', 'slab')],
});
const hashOf = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
export function lookOf(name, kind) {
	const n = norm(name);
	for (const c of [...CHAINS, ...Object.values(LOCAL).flat()]) if (c.look && same(c.name, name)) return c.look;   // (a place to order from, somewhere else in town: its own board and logo)
	let best = null; for (const s of SIGNS) for (const is of s.is) if (n.startsWith(is) && (!best || is.length > best.is.length)) best = { is, look: s.look };
	if (best) return best.look;
	const set = TRADE[kind] || TRADE.shop; return set[hashOf(n) % set.length];
}

/**
 * taken: the buildings (their numbers in plan.buildings) the game has its own use for. eats: orders.js's restaurants.
 * The nearest pairs first: a place goes to the shop building nearest where it really is, if that is within REACH and
 * still has room. The street floor fills first.
 */
export function planBusinesses(R, plan, taken = [], eats = []) {
	const Bs = plan.buildings, used = new Set(taken), spots = R.shops || [], pairs = [];
	const gone = new Set(eats.filter((q) => q.spot != null).map((q) => q.spot));
	spots.forEach((s, i) => {
		if (gone.has(i)) return;
		// (the game already has this place hereabouts: its restaurant, or a landmark with a model of its own)
		if (eats.some((q) => same(q.name, s.name) && Math.hypot(Bs[q.b].x - s.x, Bs[q.b].z - s.z) < BIZ.SAME)) return;
		if ((R.landmarks || []).some((l) => same(l.name, s.name) && Math.hypot(l.x - s.x, l.z - s.z) < BIZ.SAME)) return;
		Bs.forEach((b, k) => { if (b.kind !== 'shop' || b.name || b.model || used.has(k)) return; const d = Math.hypot(b.x - Math.sin(b.yaw) * b.hz - s.x, b.z - Math.cos(b.yaw) * b.hz - s.z); if (d <= BIZ.REACH) pairs.push([d, i, k]); });
	});
	pairs.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
	const room = new Map(), placed = new Set(), out = [];
	for (const [, i, k] of pairs) {
		if (placed.has(i)) continue;
		const { cols, rows } = holds(Bs[k]), n = room.get(k) || 0; if (n >= cols * rows) continue;
		room.set(k, n + 1); placed.add(i);
		out.push({ b: k, row: Math.floor(n / cols), slot: n % cols, of: cols, name: spots[i].name, kind: spots[i].kind, look: lookOf(spots[i].name, spots[i].kind), spot: i });
	}
	// (a row that is not full is spread over the whole front: one alone has the middle)
	for (const q of out) { const n = room.get(q.b) - q.row * q.of; if (n < q.of) q.of = n; }
	return out.sort((a, b) => a.b - b.b || a.row - b.row || a.slot - b.slot);
}

/** Where on its building a board hangs: over the door, or one of a row side by side; the upstairs row over that. */
export function signBox(b, q) {
	const w = Math.min(BIZ.MAX_W, (b.hx * 2 / q.of) * 0.9), h = w * BIZ.CELL[1] / BIZ.CELL[0], off = (q.slot - (q.of - 1) / 2) * b.hx * 2 / q.of;
	const c = Math.cos(b.yaw), s = Math.sin(b.yaw), z = -(b.hz + BIZ.OUT);
	return { x: b.x + off * c + z * s, y: q.row ? Math.min(b.hy * 2 - 0.7, BIZ.UP + BIZ.RISE) : Math.max(h / 2 + 2.2, Math.min(b.hy * 2 - 0.8, BIZ.UP)), z: b.z - off * s + z * c, yaw: b.yaw, w, h };
}

/** Every board on one picture, in rows: list[i] is in cell i (cellOf). */
export const cellOf = (i) => { const per = Math.floor(BIZ.SHEET / BIZ.CELL[0]); return { x: (i % per) * BIZ.CELL[0], y: Math.floor(i / per) * BIZ.CELL[1] }; };
export const roomFor = () => Math.floor(BIZ.SHEET / BIZ.CELL[0]) * Math.floor(BIZ.SHEET / BIZ.CELL[1]);
export function paintSheet(doc, list) {
	const cv = doc.createElement('canvas'); cv.width = cv.height = BIZ.SHEET;
	const g = cv.getContext('2d'), [W, H] = BIZ.CELL;
	list.slice(0, roomFor()).forEach((q, i) => { const at = cellOf(i); g.save(); g.translate(at.x, at.y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); paintSign(g, W, H, q.name, q.look); g.restore(); });
	return cv;
}
