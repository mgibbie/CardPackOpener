// b333ps/js/roads.js — a region's road map, as the game reads it. (Plans/B333PS_SIMULATOR_PLAN.md section 3)
// The map is made once by tools/b333ps_roads.mjs from OpenStreetMap (b333ps/data/<region>.json); this turns that file
// into something to ask questions of. Pure: no DOM, no three.js, no physics.
//
//   const R = loadRoads(json);
//   R.nodes [{ x, z, out: [edge index...] }]     the junctions (out: every edge that touches it)
//   R.edges [{ a, b, name, cls, oneway, bridge, w, pts: [[x, z]...], cum: [...], len }]
//                                                 a road between two junctions. cls: 0 motorway .. 5 link (R.classes);
//                                                 w: its width in metres; oneway: only from a to b
//   R.half [hx, hz]  R.rivers [[[x, z, half its width there]...]]  R.ponds, R.greens (land.js)  R.landmarks [{ name, kind, x, z }]  R.source (the map's credit: show it)
//   nearest(R, x, z, max)   -> { e, d, at, x, z, dx, dz, side } | null    the closest point of any road within max metres
//                              (at: metres along edge e from its a end; dx, dz: which way the road runs there;
//                               side: +1 if the point is on the road's right, going from a to b)
//   pointAt(R, e, at)       -> { x, z, dx, dz }
//   streetAt(R, x, z)       -> the street's name there, or ''
//   route(R, from, to)      -> [{ e, rev }...] | null    the shortest way from node `from` to node `to` that the
//                              one-way streets allow (rev: driven from b to a)
// North is -Z and east is +X.
const CELL = 48;

export const RIVER_HALF = 13;   // half a river's width, in metres, where the map has no measure of it
export function loadRoads(json) {
	if (!json || json.v !== 1) throw new Error('b333ps roads: a map of format ' + (json && json.v));
	const nodes = json.nodes.map(([x, z]) => ({ x, z, out: [] }));
	const edges = json.edges.map((e, i) => {
		const pts = []; for (let k = 0; k < e.p.length; k += 2) pts.push([e.p[k], e.p[k + 1]]);
		const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
		nodes[e.a].out.push(i); nodes[e.b].out.push(i);
		return { i, a: e.a, b: e.b, name: e.n || '', cls: e.c, oneway: !!e.o, bridge: !!e.br, w: json.width[e.c], pts, cum, len: cum[cum.length - 1] };
	});
	// a grid of which edges pass through each cell, so "what is near here" does not look at the whole map
	const grid = new Map(), cellOf = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL);
	for (const e of edges) for (let k = 1; k < e.pts.length; k++) {
		const [x0, z0] = e.pts[k - 1], [x1, z1] = e.pts[k], steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / (CELL / 2)));
		for (let s = 0; s <= steps; s++) { const key = cellOf(x0 + (x1 - x0) * s / steps, z0 + (z1 - z0) * s / steps); if (!grid.has(key)) grid.set(key, new Set()); grid.get(key).add(e.i); }
	}
	// (each point of a river: [x, z, half the water's width there]. tools/b333ps_rivers.mjs measured the widths from the
	// real banks; a map without them has every river RIVER_HALF either side of its line, as they all once were)
	const rivers = (json.rivers || []).map((r, i) => { const pts = [], wide = (json.banks || [])[i] || []; for (let k = 0; k < r.length; k += 2) pts.push([r[k], r[k + 1], wide[k / 2] || RIVER_HALF]); return pts; });
	// (the ponds and the greens, land.js: each outline as its points. tools/b333ps_land.mjs put them in the map)
	const outline = (p) => { const pts = []; for (let k = 0; k < p.length; k += 2) pts.push([p[k], p[k + 1]]); return pts; };
	const ponds = (json.ponds || []).map(outline), greens = (json.greens || []).map((g) => ({ k: g.k, s: g.s || '', pts: outline(g.p) }));
	// (the railway's running lines and the paths of the greens, land.js)
	const rails = (json.rails || []).map((q) => ({ pts: outline(q.p), n: q.n === 2 ? 2 : 1, e: !!q.e })), paths = (json.paths || []).map(outline);
	return { region: json.region, name: json.name, scale: json.scale, half: json.half.slice(), classes: json.classes.slice(), source: json.source, nodes, edges, rivers, ponds, greens, rails, paths, landmarks: (json.landmarks || []).map((l) => ({ ...l })), shops: (json.shops || []).map(([x, z, name, kind]) => ({ x, z, name, kind })), grid };
}

export function nearest(R, x, z, max = 60) {
	const reach = Math.ceil(max / CELL), cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), seen = new Set();
	let best = null;
	for (let gx = cx - reach; gx <= cx + reach; gx++) for (let gz = cz - reach; gz <= cz + reach; gz++) {
		const cell = R.grid.get(gx + ',' + gz); if (!cell) continue;
		for (const i of cell) {
			if (seen.has(i)) continue; seen.add(i);
			const e = R.edges[i];
			for (let k = 1; k < e.pts.length; k++) {
				const [x0, z0] = e.pts[k - 1], [x1, z1] = e.pts[k], dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / l2));
				const px = x0 + dx * t, pz = z0 + dz * t, d = Math.hypot(x - px, z - pz);
				if (d <= max && (!best || d < best.d)) { const l = Math.sqrt(l2); best = { e: i, d, at: e.cum[k - 1] + l * t, x: px, z: pz, dx: dx / l, dz: dz / l, side: (x - px) * -dz + (z - pz) * dx > 0 ? -1 : 1 }; }
			}
		}
	}
	// (the right of a road going (dx, dz), looking down with north = -Z and east = +X, is (-dz, dx))
	if (best) best.side = ((x - best.x) * -best.dz + (z - best.z) * best.dx) >= 0 ? 1 : -1;
	return best;
}

export function pointAt(R, e, at) {
	const E = R.edges[e], d = Math.max(0, Math.min(E.len, at));
	let k = 1; while (k < E.cum.length - 1 && E.cum[k] < d) k++;
	const [x0, z0] = E.pts[k - 1], [x1, z1] = E.pts[k], seg = E.cum[k] - E.cum[k - 1] || 1, t = (d - E.cum[k - 1]) / seg;
	return { x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, dx: (x1 - x0) / seg, dz: (z1 - z0) / seg };
}

export function streetAt(R, x, z, max = 14) { const n = nearest(R, x, z, max); return n ? R.edges[n.e].name : ''; }

/** The node nearest a point (for "route me to that place"). */
export function nodeNear(R, x, z) { let best = 0, far = Infinity; R.nodes.forEach((n, i) => { const d = Math.hypot(n.x - x, n.z - z); if (d < far) { far = d; best = i; } }); return best; }

/** Dijkstra over the junctions, by distance, obeying one-way streets. */
export function route(R, from, to) {
	const dist = new Float64Array(R.nodes.length).fill(Infinity), via = new Array(R.nodes.length).fill(null), done = new Uint8Array(R.nodes.length);
	dist[from] = 0;
	const heap = [[0, from]];   // (a small map: a sorted list is quick enough)
	while (heap.length) {
		let m = 0; for (let i = 1; i < heap.length; i++) if (heap[i][0] < heap[m][0]) m = i;
		const [d, n] = heap.splice(m, 1)[0];
		if (done[n]) continue; done[n] = 1;
		if (n === to) break;
		for (const i of R.nodes[n].out) {
			const e = R.edges[i], rev = e.b === n && e.a !== n;
			if (rev && e.oneway) continue;
			const next = rev ? e.a : e.b, nd = d + e.len;
			if (nd < dist[next]) { dist[next] = nd; via[next] = { e: i, rev, from: n }; heap.push([nd, next]); }
		}
	}
	if (from !== to && !via[to]) return null;
	const out = []; for (let n = to; n !== from;) { const v = via[n]; out.push({ e: v.e, rev: v.rev }); n = v.from; }
	return out.reverse();
}
