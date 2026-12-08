// b333ps/js/citymap.js — a city, laid out along a region's roads. (Plans/B333PS_SIMULATOR_PLAN.md section 3: "Buildings
// are placed by code along the roads from a kit of parts.") No DOM and no three.js: city.js draws what this plans,
// and a node test checks it.
//
//   const plan = planCity(R, seed, opts)  R: roads.js loadRoads(). Pure: the same roads and seed give the same city.
//                     opts (regions.js, a region's `city`): centre = the landmark the middle of town is at (else the
//                     middle of the map), downtown = how far out the middle of town goes, tall = how many more floors
//                     a building there may have
//   planPotholes(R, n, seed, clear) -> [{ x, z }]   holes in the streets' lanes, none within 120 m of a `clear` point
//   plan.buildings [{ x, z, yaw, hx, hy, hz, kind, tone, name? }]
//                     kind: 'shop' (a place of business) | 'decker' (somewhere people live) | a landmark's kind.
//                     style: what it looks like (homes.js: a triple-decker, a Cape, a brick block, a plaza ...);
//                     back: how far behind the pavement it stands, when it does
//                     yaw: its own +Z points away from its street (its front is at -Z); hx along the street, hz back
//                     from it, hy up (all half sizes)
//   plan.props [{ x, z, yaw, hx, hy, hz, name, model }]   landmarks nothing can hit (a bridge's arches): drawn, named, not solid
//   plan.walls [{ x, z, yaw, hx, hy, hz, kind }]   'rail' along a bridge. (The river had banks that kept a car out of the
//       water. Owner, 2026-12-04: a car that drives at the river goes in. water.js; the banks are gone.)
//   plan.marks [{ x, z }]   plan.start { x, z, yaw }   plan.riverHalf (where a map has no measure of its rivers)
//   const solids = buildCity(Rapier, world, plan)   the ground, the edge of the map, and a collider for each of those
import { nearest, pointAt, route, nodeNear, RIVER_HALF } from './roads.js';
import { bankDist } from './water.js';
import { rng } from './rig.js';
import { MODELS } from './landmarks.js';
import { STOCK, styleAt, sizeOf } from './homes.js';
import { greenAt, railDist } from './land.js';

export const CITY = Object.freeze({ SIDEWALK: 3, RIVER_HALF, FLOOR: 3.3, CLEAR: 2.2, GAP: 1.4, EDGE: 8, SPOT: 28 });
// a landmark's building: half sizes [along, up, back], and how it is told apart
const LANDMARK = { mill: [12, 6, 6], hall: [10, 8, 8], stadium: [26, 5, 22], library: [10, 5, 7], hospital: [16, 10, 10], station: [14, 3.5, 6], armory: [11, 7, 9], school: [15, 5, 9], diner: [7, 2, 3.2], brewery: [12, 5, 8], falls: null,
	capitol: [18, 9, 11], tower: [9, 34, 9], mall: [30, 8, 16], college: [15, 6, 9], bug: [11, 3.5, 7], plaza: null, arch: null };   // (a plaza and the arch are places, not buildings: city.js names them)

/** The corners of a turned rectangle (yaw: its own +Z points along (sin, cos)). */
function corners(x, z, yaw, hx, hz) {
	const s = Math.sin(yaw), c = Math.cos(yaw), out = [];
	for (const [lx, lz] of [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]]) out.push([x + lx * c + lz * s, z - lx * s + lz * c]);
	return out;
}
/** Do two turned rectangles overlap? (separating axes) */
export function overlaps(a, b, pad = 0) {
	const A = corners(a.x, a.z, a.yaw, a.hx + pad, a.hz + pad), B = corners(b.x, b.z, b.yaw, b.hx, b.hz);
	for (const P of [A, B]) for (let i = 0; i < 2; i++) {
		const ax = P[i + 1][0] - P[i][0], az = P[i + 1][1] - P[i][1];
		let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
		for (const p of A) { const d = p[0] * ax + p[1] * az; a0 = Math.min(a0, d); a1 = Math.max(a1, d); }
		for (const p of B) { const d = p[0] * ax + p[1] * az; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
		if (a1 < b0 || b1 < a0) return false;
	}
	return true;
}

export function planCity(R, seed = 401, opts = {}) {
	const r = rng(seed), buildings = [], hash = new Map(), CELL = 28, stock = STOCK[R.region] || null;
	const mid = (opts.centre && R.landmarks.find((l) => l.name === opts.centre)) || { x: 0, z: 0 }, townR = opts.downtown || 330, tall = opts.tall == null ? 4 : opts.tall;
	const river = (x, z) => bankDist(R, x, z);   // (metres to the water's edge: the rivers are as wide as the real ones, water.js)
	const near = (b) => { const out = [], cx = Math.floor(b.x / CELL), cz = Math.floor(b.z / CELL); for (let gx = cx - 2; gx <= cx + 2; gx++) for (let gz = cz - 2; gz <= cz + 2; gz++) for (const o of hash.get(gx + ',' + gz) || []) out.push(o); return out; };
	/** Is there room for it: clear of every road, the river, the map's edge and what is already built? */
	// (green: a house or a shop is not built in a park, a cemetery, a playing field or a wood, land.js. A landmark may
	// stand in one: the mill in its park, the statue on its green)
	function fits(b, green = false) {
		if (Math.abs(b.x) + Math.max(b.hx, b.hz) > R.half[0] - CITY.EDGE || Math.abs(b.z) + Math.max(b.hx, b.hz) > R.half[1] - CITY.EDGE) return false;
		const C = corners(b.x, b.z, b.yaw, b.hx, b.hz), pts = [[b.x, b.z], ...C, ...C.map((p, i) => [(p[0] + C[(i + 1) % 4][0]) / 2, (p[1] + C[(i + 1) % 4][1]) / 2])];
		for (const [px, pz] of pts) {
			const n = nearest(R, px, pz, 30);
			if (n && n.d < R.edges[n.e].w / 2 + CITY.CLEAR) return false;
			if (river(px, pz) < 3) return false;
			if (green && (greenAt(R, px, pz) || railDist(R, px, pz) < 2)) return false;   // (nor on the railway)
		}
		for (const o of near(b)) if (overlaps(b, o, CITY.GAP)) return false;
		// (last, as it is the most to ask: a big one is looked at all over, every 5 m or less: a street can pass between the corners of a mill 40 m long.
		// Eight landmarks stood across a street until 2026-12-08, and the traffic drove through them. Only the
		// roadway itself is asked about here: its corners and sides keep the full distance from the street)
		if (b.hx > 5 || b.hz > 5) { const nu = Math.ceil(b.hx / 5), nv = Math.ceil(b.hz / 5), s = Math.sin(b.yaw), c = Math.cos(b.yaw); for (let i = -nu; i <= nu; i++) for (let k = -nv; k <= nv; k++) { const lx = b.hx * i / nu, lz = b.hz * k / nv; const n = nearest(R, b.x + lx * c + lz * s, b.z - lx * s + lz * c, 30); if (n && n.d < R.edges[n.e].w / 2 + 0.3) return false; } }
		return true;
	}
	const add = (b) => { buildings.push(b); const key = Math.floor(b.x / CELL) + ',' + Math.floor(b.z / CELL); if (!hash.has(key)) hash.set(key, []); hash.get(key).push(b); return b; };

	// ---- the landmarks first, each as near its real place as there is room (a little further out each try)
	// (one with a model of its own, landmarks.js, is that model's size. `face`: the way its front really faces, as a compass
	// bearing; else it faces the nearest street. A `prop` is a thing nothing can hit, which stands exactly where it really
	// is, in the river or over a road: a bridge's arches, a drawbridge left open. `along`: a prop that lies along its road;
	// `beside`: one that lies beside its road, that many metres from its edge, on the side it really is)
	const props = [];
	// (a bridge is as long as its water is wide: its middle is moved to the middle of the water along its own length,
	// and it is told half that width, `span`, and how wide its road is, `road`. landmarks.js draws it that long)
	const spanOf = (p, road) => {
		const c = Math.cos(p.yaw), s = Math.sin(p.yaw), runs = [];
		for (let t = -300; t <= 300; t += 2) if (river(p.x + t * c, p.z - t * s) < 0) { const r = runs[runs.length - 1]; if (r && t - r[1] <= 2) r[1] = t; else runs.push([t, t]); }
		const far = (r) => (r[0] <= 0 && r[1] >= 0 ? 0 : Math.min(Math.abs(r[0]), Math.abs(r[1]))), run = runs.sort((a, b) => far(a) - far(b))[0];
		if (road) p.road = road;
		if (!run || far(run) > 60) return;
		const mid = (run[0] + run[1]) / 2, half = (run[1] - run[0]) / 2 + 2;
		p.x = Math.round((p.x + mid * c) * 10) / 10; p.z = Math.round((p.z - mid * s) * 10) / 10; p.span = half; p.hx = Math.max(p.hx, half);
	};
	// (the biggest first: a statue finds room where a stadium has been put, not the other way about)
	const areaOf = (l) => { const z = l.m && MODELS[l.m] ? MODELS[l.m].size : LANDMARK[l.kind]; return z ? z[0] * z[2] : 0; };
	for (const l of R.landmarks.map((q, i) => ({ q, i })).sort((a, b) => areaOf(b.q) - areaOf(a.q) || a.i - b.i).map((o) => o.q)) {
		const M = l.m ? MODELS[l.m] : null, size = M ? M.size : LANDMARK[l.kind]; if (!size) continue;
		const n = nearest(R, l.x, l.z, 200), yaw0 = l.face != null ? -l.face * Math.PI / 180 : n ? (l.along || l.beside != null ? Math.atan2(n.dx, n.dz) + Math.PI / 2 : Math.atan2(-n.dz * n.side, n.dx * n.side)) : 0;   // (facing the nearest street)
		if (l.prop) { const sgn = n && (l.x - n.x) * -n.dz + (l.z - n.z) * n.dx < 0 ? -1 : 1, off = l.beside != null && n ? R.edges[n.e].w / 2 + l.beside + size[2] : 0, at = l.along && n ? { x: n.x, z: n.z } : off ? { x: n.x - n.dz * sgn * off, z: n.z + n.dx * sgn * off } : l, p = { x: at.x, z: at.z, yaw: yaw0, hx: size[0], hy: size[1], hz: size[2], kind: l.kind, tone: 0, name: l.name, model: l.m }; if (M && M.span) spanOf(p, l.along && n ? R.edges[n.e].w : 0); props.push(p); if (M && M.keep !== false) { const key = Math.floor(p.x / CELL) + ',' + Math.floor(p.z / CELL); if (!hash.has(key)) hash.set(key, []); hash.get(key).push(p); } continue; }
		search: for (let ring = 0; ring < 15; ring++) for (const turn of ring < 3 || l.face != null ? [0] : [0, Math.PI / 2, -Math.PI / 2]) for (let k = 0; k < Math.max(1, ring * 6); k++) {
			const a = k / Math.max(1, ring * 6) * Math.PI * 2, b = { x: l.x + Math.cos(a) * ring * 7, z: l.z + Math.sin(a) * ring * 7, yaw: yaw0 + turn, hx: size[0], hy: size[1], hz: size[2], kind: l.kind, tone: 0, name: l.name, ...(M ? { model: l.m } : {}) };
			if (fits(b)) { add(b); break search; }
		}
	}
	// ---- then along each street, both sides: shops on the main streets in the middle of town, triple-deckers elsewhere
	const spots = R.shops || [], real = (x, z) => spots.some((q) => Math.hypot(q.x - x, q.z - z) < CITY.SPOT);
	for (const e of R.edges) {
		if (e.cls === 0 || e.cls === 5 || e.bridge) continue;
		for (const side of [1, -1]) {
			let s = 5 + r() * 6;
			while (s < e.len - 5) {
				const mid0 = pointAt(R, e.i, s), downtown = Math.hypot(mid0.x - mid.x, mid0.z - mid.z) < townR, shop = (e.cls <= 2 && (downtown || r() < 0.35)) || real(mid0.x, mid0.z);   // (and where the map has a real store or business, whatever the street: tools/b333ps_shops.mjs)
				// (what stands here, and how big: homes.js knows what each part of each town is built of)
				const style = styleAt(R, stock, shop ? 'shop' : 'decker', mid0.x, mid0.z, r()), { wide, deep, floors, gap, back } = sizeOf(style, r, { downtown, tall });
				if (s + wide > e.len - 4) break;
				const P = pointAt(R, e.i, s + wide / 2), off = e.w / 2 + CITY.SIDEWALK + back + deep / 2;
				// (the road's right, going its way, is (-dz, dx). A building's own +Z points away from its street, so its front, at -Z, faces it)
				const b = { x: P.x - P.dz * side * off, z: P.z + P.dx * side * off, yaw: Math.atan2(-P.dz * side, P.dx * side), hx: wide / 2, hy: floors * CITY.FLOOR / 2 + (shop ? 0.4 : 0), hz: deep / 2, kind: shop ? 'shop' : 'decker', style, tone: Math.floor(r() * 6), street: e.name, ...(back ? { back: Math.round(back * 100) / 100 } : {}) };
				if (fits(b, true)) { add(b); s += wide + gap; } else s += 4;
			}
		}
	}

	// ---- rails along each road that crosses the river (nothing stands along its banks: a car driven at the water goes in)
	const walls = [];
	for (const e of R.edges) for (let s = 1.5; s < e.len; s += 3) {
		const P = pointAt(R, e.i, s);
		if (river(P.x, P.z) > 1.5) continue;
		for (const side of [1, -1]) {
			const x = P.x - P.dz * side * (e.w / 2 + 0.5), z = P.z + P.dx * side * (e.w / 2 + 0.5), other = nearest(R, x, z, 12);
			if (other && other.e !== e.i && other.d < R.edges[other.e].w / 2) continue;   // (another road beside it on the same bridge)
			walls.push({ x, z, yaw: Math.atan2(P.dx, P.dz), hx: 0.25, hy: 0.6, hz: 1.6, kind: 'rail' });
		}
	}

	// ---- where the car begins (the middle of Main Street), and the stops: places along the streets, spread about
	const fromMid = (e) => { const P = pointAt(R, e.i, e.len / 2); return Math.hypot(P.x, P.z); };
	const main = R.edges.filter((e) => e.name === 'Main Street' && e.cls >= 1 && e.cls <= 4 && !e.bridge && e.len > 30).sort((a, b) => fromMid(a) - fromMid(b))[0] || R.edges.find((e) => e.cls >= 1 && e.cls <= 4);   // (the stretch of Main Street nearest the middle of town)
	const S = pointAt(R, main.i, main.len / 2), start = { x: S.x - S.dz * main.w / 4, z: S.z + S.dx * main.w / 4, yaw: Math.atan2(S.dx, S.dz) };
	const streets = R.edges.filter((e) => e.cls >= 1 && e.cls <= 4 && !e.bridge && e.len > 40), marks = [];
	for (let tries = 0; marks.length < 12 && tries < 400; tries++) {
		const e = streets[Math.floor(r() * streets.length)], P = pointAt(R, e.i, 12 + r() * (e.len - 24)), m = { x: P.x - P.dz * e.w / 4, z: P.z + P.dx * e.w / 4 };
		const last = marks.length ? marks[marks.length - 1] : start, d = Math.hypot(m.x - last.x, m.z - last.z);
		if (d > 180 && d < 620 && river(m.x, m.z) > 8) marks.push(m);
	}
	return { buildings, props, walls, marks, start, riverHalf: CITY.RIVER_HALF, seed };
}

/** Potholes: in a lane of an ordinary street, apart from each other, and none near the points in `clear`. */
export function planPotholes(R, n, seed = 77, clear = []) {
	const r = rng(seed), streets = R.edges.filter((e) => e.cls >= 1 && e.cls <= 4 && !e.bridge && e.len > 50), out = [];
	for (let tries = 0; out.length < n && tries < n * 40 && streets.length; tries++) {
		const e = streets[Math.floor(r() * streets.length)], P = pointAt(R, e.i, 14 + r() * (e.len - 28)), side = r() < 0.5 ? 1 : -1, off = e.oneway ? (r() - 0.5) * e.w * 0.5 : side * e.w / 4;
		const h = { x: P.x - P.dz * off, z: P.z + P.dx * off };
		if (clear.some((c) => Math.hypot(c.x - h.x, c.z - h.z) < 120) || out.some((o) => Math.hypot(o.x - h.x, o.z - h.z) < 30)) continue;
		out.push(h);
	}
	return out;
}

/** How long a Speedy drive from one place to another may take: by the road, not as the crow flies. */
export function parOf(R, from, to) {
	const way = route(R, nodeNear(R, from.x, from.z), nodeNear(R, to.x, to.z)), far = way ? way.reduce((n, s) => n + R.edges[s.e].len, 0) : Math.hypot(to.x - from.x, to.z - from.z) * 1.4;
	return 6 + far / 15;
}

const yawQuat = (yaw) => ({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) });
const GROUND_TILE = 100;
/** The city's physics: flat ground, a wall round the map, and a box for each building, bank and rail. -> how many colliders */
export function buildCity(Rapier, world, R, plan) {
	const hx = R.half[0], hz = R.half[1];
	// The ground is laid in tiles, not as one slab. Against a single slab the size of a city, the walking body's
	// collision loses its footing: Beeps sank a fifth of a metre into the pavement as he walked (the car did not mind).
	let tiles = 0;
	for (let x = -hx - 40; x < hx + 40; x += GROUND_TILE) for (let z = -hz - 40; z < hz + 40; z += GROUND_TILE) { world.createCollider(Rapier.ColliderDesc.cuboid(GROUND_TILE / 2, 0.5, GROUND_TILE / 2).setTranslation(x + GROUND_TILE / 2, -0.5, z + GROUND_TILE / 2).setFriction(1)); tiles++; }
	for (const [x, z, sx, sz] of [[hx, 0, 1, hz], [-hx, 0, 1, hz], [0, hz, hx, 1], [0, -hz, hx, 1]]) world.createCollider(Rapier.ColliderDesc.cuboid(sx, 4, sz).setTranslation(x, 4, z).setFriction(0.1).setRestitution(0.2));
	for (const b of plan.buildings) world.createCollider(Rapier.ColliderDesc.cuboid(b.hx, b.hy, b.hz).setTranslation(b.x, b.hy, b.z).setRotation(yawQuat(b.yaw)).setFriction(0.1).setRestitution(0.2));
	for (const w of plan.walls) world.createCollider(Rapier.ColliderDesc.cuboid(w.hx, w.hy, w.hz).setTranslation(w.x, w.hy, w.z).setRotation(yawQuat(w.yaw)).setFriction(0.05).setRestitution(0.2));
	return tiles + 4 + plan.buildings.length + plan.walls.length;
}
