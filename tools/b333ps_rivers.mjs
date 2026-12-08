// tools/b333ps_rivers.mjs — how wide each river really is. (Owner, 2026-12-07: "greater fidelity to actual Rhode
// Island".) The maps had every river as its middle line, drawn 26 m wide: the Seekonk and a brook alike. This reads
// OpenStreetMap's own outlines of the water (the river's banks, the coast) and measures, every 20 m along each river,
// how far each bank is from the line: the line is moved to the middle of the water, and each point is given half the
// water's width there. The maps are at `scale` of real size, so the water is too: a river 400 m across is 168 m here.
//
//   node tools/b333ps_rivers.mjs <region> --fetch        ask Overpass for the water, then rewrite the map's rivers
//   node tools/b333ps_rivers.mjs <region> --raw <file>   the same from a file already fetched
// Only `rivers` and `banks` in b333ps/data/<region>.json are written: banks[i][k] is the half width at rivers[i]'s
// k-th point. (tools/b333ps_roads.mjs, building a map afresh, writes plain lines: run this after it.)
// The measuring is pure: the same raw data gives the same rivers. overworld/tests/b333ps_roads_test.mjs.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { REGIONS } from './b333ps_roads.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const RIVERS = Object.freeze({
	STEP: 20,        // metres of game world between the points measured
	REACH: 300,      // a bank farther than this from the line is not looked for (714 m of real ground)
	MIN: 4,          // no river is drawn narrower than twice this (a brook 6 m across would be a 2.5 m ditch), and a
	                 // river with no water drawn for it on the map, only its line, is this
	MAX: 170,        // nor wider than twice this (the harbour, open to the bay, is as wide as the map)
	PAD: 0.006,      // degrees: the water is asked for this far past the map's edge, so a bank just outside it is found
});

const query = (b) => { const box = [b[0] - RIVERS.PAD, b[1] - RIVERS.PAD, b[2] + RIVERS.PAD, b[3] + RIVERS.PAD].join(','); return `[out:json][timeout:90];(way["natural"="water"](${box});relation["natural"="water"](${box});way["natural"="coastline"](${box});way["waterway"="river"](${box}););out geom;`; };
async function fetchRaw(region, file) {
	const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'b333ps-road-tool/0.1' }, body: 'data=' + encodeURIComponent(query(REGIONS[region].bbox)) });
	if (!r.ok) throw new Error('Overpass answered ' + r.status);
	fs.writeFileSync(file, await r.text());
}

const r1 = (v) => Math.round(v * 10) / 10;
function simplify(pts, tol) {
	if (pts.length < 3) return pts.slice();
	const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
	const stack = [[0, pts.length - 1]];
	while (stack.length) {
		const [a, b] = stack.pop(), A = pts[a], B = pts[b], dx = B[0] - A[0], dz = B[1] - A[1], len = Math.hypot(dx, dz) || 1;
		let far = 0, at = -1;
		for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i][0] - A[0]) * dz - (pts[i][1] - A[1]) * dx) / len; if (d > far) { far = d; at = i; } }
		if (far > tol) { keep[at] = 1; stack.push([a, at], [at, b]); }
	}
	return pts.filter((p, i) => keep[i]);
}
/** A line of points, walked again so its points are `step` apart (its two ends kept). */
function resample(pts, step) {
	let total = 0; for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
	const n = Math.max(1, Math.round(total / step)), gap = total / n, out = [pts[0].slice()];
	let i = 1, done = 0, want = gap;
	while (out.length < n && i < pts.length) {
		const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
		if (done + l >= want) { const t = (want - done) / (l || 1); out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]); want += gap; } else { done += l; i++; }
	}
	out.push(pts[pts.length - 1].slice());
	return out;
}
const middle = (list, i, n) => { const near = []; for (let k = i - n; k <= i + n; k++) if (list[k] != null) near.push(list[k]); near.sort((a, b) => a - b); return near.length ? near[near.length >> 1] : null; };
const mean = (list, i, n) => { let s = 0, c = 0; for (let k = i - n; k <= i + n; k++) if (list[k] != null) { s += list[k]; c++; } return c ? s / c : null; };

/** The raw water of a region -> { rivers: [[x, z, ...]], banks: [[half, ...]] }, as the map file has them. */
export function measure(region, raw, debug = null) {
	const R = REGIONS[region], [lat0, lon0, lat1, lon1] = R.bbox, latC = (lat0 + lat1) / 2, lonC = (lon0 + lon1) / 2, S = R.scale;
	const kx = Math.cos(latC * Math.PI / 180) * 111320 * S, kz = 110540 * S, place = (g) => [(g.lon - lonC) * kx, -(g.lat - latC) * kz];
	const half = [(lon1 - lonC) * kx, (lat1 - latC) * kz], inside = (p) => Math.abs(p[0]) <= half[0] && Math.abs(p[1]) <= half[1];
	// ---- the banks: every stretch of the water's outline and of the coast. A stretch that two outlines of water share
	// is no bank: it is the seam where one piece of the river was drawn up to the next. (The coast is always a bank: the
	// tidal Seekonk is drawn as water along the coast's own line.)
	// (An island in the river is not a bank either, nor a rock off the shore: the water goes round them.)
	const rock = (g) => { const a = place(g[0]), b = place(g[g.length - 1]); if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.5) return false; let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const q of g) { const p = place(q); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } return Math.hypot(x1 - x0, z1 - z0) < 60; };
	const outlines = new Map(), coast = [], pools = [];
	for (const e of raw.elements) {
		// (and each piece of water whole, islands and all, to tell whether a point is in it)
		if (e.tags && e.tags.natural === 'water') { const segs = []; for (const g of e.type === 'way' ? [e.geometry] : (e.members || []).filter((m) => m.type === 'way').map((m) => m.geometry)) if (g) for (let i = 1; i < g.length; i++) { const a = place(g[i - 1]), b = place(g[i]); segs.push([a[0], a[1], b[0], b[1]]); } pools.push(segs); }
		if (e.type === 'way' && e.geometry && e.tags && e.tags.natural === 'coastline' && !rock(e.geometry)) coast.push(e.geometry);
		if (e.type === 'way' && e.geometry && e.tags && e.tags.natural === 'water') outlines.set(e.id, e.geometry);
		if (e.type === 'relation' && e.tags && e.tags.natural === 'water') for (const m of e.members || []) if (m.type === 'way' && m.geometry && m.role !== 'inner') outlines.set(m.ref, m.geometry);
	}
	const seen = new Map(), key = (a, b) => { const p = a.lat.toFixed(7) + ',' + a.lon.toFixed(7), q = b.lat.toFixed(7) + ',' + b.lon.toFixed(7); return p < q ? p + '|' + q : q + '|' + p; };
	for (const g of outlines.values()) for (let i = 1; i < g.length; i++) { const k = key(g[i - 1], g[i]); seen.set(k, (seen.get(k) || 0) + 1); }
	const banks = [];
	for (const g of coast) for (let i = 1; i < g.length; i++) { const a = place(g[i - 1]), b = place(g[i]); banks.push([a[0], a[1], b[0], b[1], 1]); seen.delete(key(g[i - 1], g[i])); }
	const tidal = banks.slice();
	/** Is p in a piece of water that has been drawn? (A line east from it crosses that piece's outline an odd number of times.) */
	const pooled = (p) => pools.some((segs) => { let n = 0; for (const [ax, az, bx, bz] of segs) if ((az > p[1]) !== (bz > p[1]) && ax + (p[1] - az) / (bz - az) * (bx - ax) > p[0]) n++; return n % 2 === 1; });
	for (const g of outlines.values()) for (let i = 1; i < g.length; i++) if (seen.get(key(g[i - 1], g[i])) === 1) { const a = place(g[i - 1]), b = place(g[i]); banks.push([a[0], a[1], b[0], b[1]]); }
	/** How far from p, going the way of n, the first bank is (null: none within reach). */
	const reach = (p, n, of = banks) => {
		let best = null;
		for (const [ax, az, bx, bz] of of) {
			const ex = bx - ax, ez = bz - az, den = n[0] * ez - n[1] * ex; if (Math.abs(den) < 1e-9) continue;
			const t = ((ax - p[0]) * ez - (az - p[1]) * ex) / den, s = ((ax - p[0]) * n[1] - (az - p[1]) * n[0]) / den;
			if (t > 0 && t <= RIVERS.REACH && s >= 0 && s <= 1 && (best == null || t < best)) best = t;
		}
		return best;
	};
	/** How far p is from the nearest bank. */
	const room = (p) => { let best = Infinity; for (const [ax, az, bx, bz] of banks) { const ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((p[0] - ax) * ex + (p[1] - az) * ez) / (ex * ex + ez * ez || 1))); best = Math.min(best, Math.hypot(p[0] - ax - ex * t, p[1] - az - ez * t)); } return best; };
	const lines = raw.elements.filter((e) => e.type === 'way' && e.tags && e.tags.waterway === 'river' && e.geometry).sort((a, b) => a.id - b.id)
		.map((w) => simplify(w.geometry.map(place).filter(inside), 2)).filter((p) => p.length > 1);
	const out = { rivers: [], banks: [] }; if (debug) { debug.banks = banks; debug.half = half; }
	for (const line of lines) {
		const pts = resample(line, RIVERS.STEP), last = pts.length - 1;
		const norm = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(last, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
		// (a point is in the water if it is inside a piece of water that was drawn, or has the coast on both sides of it:
		// the tidal river below the falls. Where a river has only its line, no water drawn, it is a small one: the
		// least width. Nothing is measured from dry land: the nearest "banks" would be some other water's.)
		const wet = pts.map((p, i) => pooled(p) || (reach(p, norm[i], tidal) != null && reach(p, [-norm[i][0], -norm[i][1]], tidal) != null));
		let L = pts.map((p, i) => (wet[i] ? reach(p, norm[i]) : null)), Rt = pts.map((p, i) => (wet[i] ? reach(p, [-norm[i][0], -norm[i][1]]) : null));
		// (a bank found on one side only: the water is taken to be as wide the other way)
		for (let i = 0; i <= last; i++) { if (L[i] == null && Rt[i] != null) L[i] = Rt[i]; else if (Rt[i] == null && L[i] != null) Rt[i] = L[i]; }
		const span = L.map((v, i) => (v == null ? 0 : Math.max(v, Rt[i])));
		// (an island, a pier, a bend that the measuring line cut across: the odd one out among its neighbours goes, then the rest is smoothed)
		L = L.map((v, i) => middle(L, i, 2)); Rt = Rt.map((v, i) => middle(Rt, i, 2));
		L = L.map((v, i) => mean(L, i, 2)); Rt = Rt.map((v, i) => mean(Rt, i, 2));
		let mid = pts.map((p, i) => (L[i] == null ? p.slice() : [p[0] + norm[i][0] * (L[i] - Rt[i]) / 2, p[1] + norm[i][1] * (L[i] - Rt[i]) / 2]));
		// (then each point is slid across the river to where the water has the most room round it: its true middle,
		// where a river drawn evenly either side of the line fills the water best and lies on no land. It stays on
		// the map, and stops where the water is as wide as a river is drawn at all: the harbour is open to the bay)
		const onMap = (p) => Math.abs(p[0]) <= half[0] && Math.abs(p[1]) <= half[1];
		mid = mid.map((p, i) => {
			if (L[i] == null) return p;
			let at = p, best = room(p); const from = pts[i];
			for (const step of [16, 8, 4, 2, 1]) for (let moved = true, n = 0; moved && n < 12 && best < RIVERS.MAX; n++) {
				moved = false;
				for (const side of [1, -1]) { const way = [norm[i][0] * side, norm[i][1] * side], wall = reach(at, way), q = [at[0] + way[0] * step, at[1] + way[1] * step], v = onMap(q) && wall != null && wall > step && Math.hypot(q[0] - from[0], q[1] - from[1]) <= span[i] ? room(q) : -1;   /* (never over a bank, nor out to sea) */ if (v > best + 0.01) { at = q; best = v; moved = true; break; } }
			}
			return at;
		});
		for (let pass = 0; pass < 2; pass++) mid = mid.map((p, i) => (i === 0 || i === last ? p : [(mid[i - 1][0] + p[0] * 2 + mid[i + 1][0]) / 4, (mid[i - 1][1] + p[1] * 2 + mid[i + 1][1]) / 4]));
		// (the width: what the water has room for there, so a river drawn round its middle line never lies on the land)
		const fit = mid.map((p) => room(p));
		let halves = pts.map((p, i) => (L[i] == null ? RIVERS.MIN : Math.min(fit[i], RIVERS.MAX)));
		halves = halves.map((v, i) => (L[i] == null ? v : Math.max(RIVERS.MIN, Math.min(mean(halves, i, 1), fit[i]))));
		out.rivers.push(mid.map((p) => [r1(p[0]), r1(p[1])]).flat()); out.banks.push(halves.map(r1));
	}
	return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const region = process.argv[2];
	if (!REGIONS[region]) { console.error('usage: node tools/b333ps_rivers.mjs <' + Object.keys(REGIONS).join('|') + '> --fetch | --raw <file>'); process.exit(2); }
	const rawAt = process.argv.indexOf('--raw'), file = rawAt > 0 ? process.argv[rawAt + 1] : path.join(os.tmpdir(), 'b333ps-water-' + region + '.json');
	if (process.argv.includes('--fetch')) await fetchRaw(region, file);
	const got = measure(region, JSON.parse(fs.readFileSync(file, 'utf8'))), f = path.join(ROOT, 'b333ps/data', region + '.json'), map = JSON.parse(fs.readFileSync(f, 'utf8'));
	map.rivers = got.rivers; map.banks = got.banks; fs.writeFileSync(f, JSON.stringify(map));
	const all = got.banks.flat();
	console.log(map.name + ': ' + got.rivers.length + ' stretches of river, ' + all.length + ' points, ' + r1(Math.min(...all) * 2) + ' to ' + r1(Math.max(...all) * 2) + ' m wide -> ' + path.relative(ROOT, f));
}
