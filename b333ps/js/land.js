// b333ps/js/land.js — what the ground is, where it is not street or house: the ponds, and the greens (parks, cemeteries,
// playing fields, woods). (Owner, 2026-12-08: "Draw those missing ponds & continue to improve & add detail to the
// environment".) tools/b333ps_land.mjs put their real outlines in each map; roads.js reads them into R.ponds
// [[[x, z] ...] ...] and R.greens [{ k: 'park' | 'grave' | 'pitch' | 'wood', pts, s (a field's sport) }].
// No DOM, no three.js: the geometry only. water.js asks it where a pond's edge is, citymap.js where no house may be
// built, scenery.js what grows and stands there, city.js how each is cut into triangles and marked out.
//
//   inside(pts, x, z)        is the point within the outline?
//   edgeDist(pts, x, z)      metres from it to the outline: less than 0 inside, by how far in
//   pondDist(R, x, z)        metres to the nearest pond's edge (less than 0: in one); Infinity where there are none
//   railDist(R, x, z)        metres to the edge of the nearest railway's bed (less than 0: on it); Infinity where there is none.
//                            R.rails [{ pts, n (1, or 2: two tracks side by side on one bed), e (wires overhead) }]; bedOf(rail): half its bed's width
//   greenAt(R, x, z)         the green the point is on (a field before the park it is in), or null
//   triangles(pts)           the outline cut into triangles [[a, b, c] ...] (ears, clipped)
//   finer(tris, max)         the same ground in triangles with no side longer than max (so the middle of a pond has
//                            corners of its own: the water is drawn deep by how far each corner is from the bank)
//   fieldOf(pts)             the box that fits a field best: { c: [x, z], u: [ux, uz] (the way it is long), hl, hw }
//   marksOf(g)               how a field is marked out: { turf (its colour), lines [[[x, z], [x, z]] ...] (white),
//                            dirt [[x, z] ...] | null (a diamond's infield), posts [{ k, x, z, yaw }] }
//   dressLand(R, taken, wet, seed)   what stands on the land: { trees [{ x, z, s, tone }], bits [{ k, x, z, yaw, s }] }
//       k: 'stone' a headstone · 'bench' · 'reed' a clump at the water's edge · 'rock' · 'goal' · 'hoop' · 'stop' a backstop
//       k also: 'fence' (a length of a cemetery's iron fence, s long, a stone post at its end) · 'duck' (on a pond) ·
//       'uprights' (a football field's) · 'net' (a tennis court's)
//       'mast' (a post of the railway's overhead wires, its arm reaching s over the track, the wire going on to `to`)
//       taken(x, z, room) -> true where a street, a pavement or a building is; wet(x, z, room) -> where water is

export const LAND = Object.freeze({
	WOOD: 9,         // metres between the trees of a wood
	PARK: 17,        // of a park's lawns
	GRAVE: 24,       // of a cemetery
	ROW: 5.2,        // between the rows of headstones, and 3.1 along a row
	EDGE: 8,         // between what stands along a pond's edge
	BANK: 15,        // between what stands along a river's bank
	FENCE: 5,        // metres to a length of a cemetery's fence
	MAST: 42,        // between the posts of the railway's overhead wires
	MOST: { trees: 1500, stone: 520, bench: 90, shore: 420, bank: 380, fence: 420, duck: 40, mast: 260 },   // no more of each than this in one town (a phone draws them all)
});

function boxed(pts) { if (!pts.box) { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } pts.box = [x0, z0, x1, z1]; } return pts.box; }
export function inside(pts, x, z) {
	const B = boxed(pts); if (x < B[0] || x > B[2] || z < B[1] || z > B[3]) return false;
	let n = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > z) !== (b[1] > z) && a[0] + (z - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) > x) n = !n; }
	return n;
}
export function edgeDist(pts, x, z) {
	let best = Infinity;
	for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [x0, z0] = pts[j], [x1, z1] = pts[i], vx = x1 - x0, vz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * vx + (z - z0) * vz) / (vx * vx + vz * vz || 1))); best = Math.min(best, Math.hypot(x - x0 - vx * t, z - z0 - vz * t)); }
	return inside(pts, x, z) ? -best : best;
}
export function pondDist(R, x, z) {
	let best = Infinity;
	for (const pts of R.ponds || []) {
		// (a pond nowhere near is not walked round: it is at least as far off as the box round it)
		const B = boxed(pts), off = Math.max(B[0] - x, x - B[2], B[1] - z, z - B[3]);
		if (off > 40) { best = Math.min(best, off); continue; }
		best = Math.min(best, edgeDist(pts, x, z));
	}
	return best;
}
export const bedOf = (rail) => (rail.n === 2 ? 2.6 : 1.4);
export function railDist(R, x, z) {
	let best = Infinity;
	for (const rail of R.rails || []) {
		const pts = rail.pts, B = boxed(pts), off = Math.max(B[0] - x, x - B[2], B[1] - z, z - B[3]);
		if (off > 30) { best = Math.min(best, off); continue; }
		for (let i = 1; i < pts.length; i++) { const [x0, z0] = pts[i - 1], [x1, z1] = pts[i], vx = x1 - x0, vz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * vx + (z - z0) * vz) / (vx * vx + vz * vz || 1))); best = Math.min(best, Math.hypot(x - x0 - vx * t, z - z0 - vz * t) - bedOf(rail)); }
	}
	return best;
}
export function greenAt(R, x, z) {
	const G = R.greens || [];
	for (let i = G.length - 1; i >= 0; i--) if (inside(G[i].pts, x, z)) return G[i];   // (the fields are last in the list, and looked at first)
	return null;
}

const area2 = (pts) => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a; };
export const areaOf = (pts) => Math.abs(area2(pts)) / 2;
export function triangles(outline) {
	const pts = area2(outline) < 0 ? outline.slice().reverse() : outline.slice(), out = [];
	const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
	const holds = (a, b, c, p) => cross(a, b, p) >= -1e-9 && cross(b, c, p) >= -1e-9 && cross(c, a, p) >= -1e-9;
	for (let guard = pts.length * pts.length + 8; pts.length > 3 && guard > 0; guard--) {
		let cut = -1;
		for (let i = 0; i < pts.length && cut < 0; i++) {
			const a = pts[(i + pts.length - 1) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length];
			if (cross(a, b, c) <= 1e-9) continue;   // (a corner that turns the other way, or none at all: no ear)
			let free = true; for (const p of pts) if (p !== a && p !== b && p !== c && holds(a, b, c, p)) { free = false; break; }
			if (free) cut = i;
		}
		if (cut < 0) { let flat = 0, least = Infinity; for (let i = 0; i < pts.length; i++) { const v = Math.abs(cross(pts[(i + pts.length - 1) % pts.length], pts[i], pts[(i + 1) % pts.length])); if (v < least) { least = v; flat = i; } } pts.splice(flat, 1); continue; }   // (an outline that crosses itself: its flattest corner goes)
		out.push([pts[(cut + pts.length - 1) % pts.length], pts[cut], pts[(cut + 1) % pts.length]]); pts.splice(cut, 1);
	}
	if (pts.length === 3 && Math.abs(cross(pts[0], pts[1], pts[2])) > 1e-9) out.push([pts[0], pts[1], pts[2]]);
	return out;
}
export function finer(tris, max) {
	const out = [], todo = tris.slice();
	while (todo.length) {
		const [a, b, c] = todo.pop(), ab = Math.hypot(b[0] - a[0], b[1] - a[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]), ca = Math.hypot(a[0] - c[0], a[1] - c[1]), long = Math.max(ab, bc, ca);
		if (long <= max || out.length + todo.length > 6000) { out.push([a, b, c]); continue; }
		const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
		if (long === ab) { const m = mid(a, b); todo.push([a, m, c], [m, b, c]); } else if (long === bc) { const m = mid(b, c); todo.push([a, b, m], [a, m, c]); } else { const m = mid(c, a); todo.push([a, b, m], [m, b, c]); }
	}
	return out;
}

export function fieldOf(pts) {
	// (the smallest box round it that lies along one of its own sides)
	let best = null;
	for (let i = 0; i < pts.length; i++) {
		const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1) continue;
		const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
		for (const p of pts) { const u = p[0] * ux + p[1] * uz, v = -p[0] * uz + p[1] * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
		const size = (u1 - u0) * (v1 - v0);
		if (!best || size < best.size - 1e-6) { const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, long = u1 - u0 >= v1 - v0; best = { size, c: [cu * ux - cv * uz, cu * uz + cv * ux], u: long ? [ux, uz] : [-uz, ux], hl: Math.max(u1 - u0, v1 - v0) / 2, hw: Math.min(u1 - u0, v1 - v0) / 2 }; }
	}
	return best || { size: 0, c: pts[0].slice(), u: [1, 0], hl: 1, hw: 1 };
}

const TURF = { tennis: '#4f8f6a', basketball: '#6d7f93', multi: '#6d7f93', skateboard: '#8a8d92', running: '#a5553d', athletics: '#a5553d' };
export function marksOf(g) {
	const F = fieldOf(g.pts), [ux, uz] = F.u, at = (l, w) => [F.c[0] + ux * l - uz * w, F.c[1] + uz * l + ux * w], lines = [], posts = [], sport = g.s || '';
	const yawTo = (dx, dz) => Math.atan2(dx, dz), box = (hl, hw, cl = 0, cw = 0) => { const q = [at(cl - hl, cw - hw), at(cl + hl, cw - hw), at(cl + hl, cw + hw), at(cl - hl, cw + hw)]; for (let i = 0; i < 4; i++) lines.push([q[i], q[(i + 1) % 4]]); };
	const ring = (cl, cw, r, from = 0, to = Math.PI * 2, n = 14) => { for (let k = 0; k < n; k++) { const a = from + (to - from) * k / n, b = from + (to - from) * (k + 1) / n; lines.push([at(cl + Math.cos(a) * r, cw + Math.sin(a) * r), at(cl + Math.cos(b) * r, cw + Math.sin(b) * r)]); } };
	// (a field is marked only if it is nearly the box round it: an odd-shaped one is left as mown grass)
	const square = areaOf(g.pts) > F.size * 0.8, hl = F.hl - 1, hw = F.hw - 1;
	if (sport === 'baseball' || sport === 'softball') {
		// home plate is at the corner furthest from the middle of the field; the infield is a square of dirt from it
		let home = g.pts[0], far = 0, mx = 0, mz = 0; for (const p of g.pts) { mx += p[0] / g.pts.length; mz += p[1] / g.pts.length; }
		for (const p of g.pts) { const d = Math.hypot(p[0] - mx, p[1] - mz); if (d > far) { far = d; home = p; } }
		const dl = Math.hypot(mx - home[0], mz - home[1]) || 1, fx = (mx - home[0]) / dl, fz = (mz - home[1]) / dl, side = Math.max(5, Math.min(11.5, far * 0.36)), k = Math.SQRT1_2;
		const H = [home[0] + fx * 2.2, home[1] + fz * 2.2], r1 = [fx * k - fz * k, fz * k + fx * k], r3 = [fx * k + fz * k, fz * k - fx * k];
		const first = [H[0] + r1[0] * side, H[1] + r1[1] * side], third = [H[0] + r3[0] * side, H[1] + r3[1] * side], second = [first[0] + r3[0] * side, first[1] + r3[1] * side];
		const out = (p, d) => [p[0] + (p[0] - (H[0] + second[0]) / 2) / (side * k) * d, p[1] + (p[1] - (H[1] + second[1]) / 2) / (side * k) * d];
		lines.push([H, [H[0] + r1[0] * side * 1.9, H[1] + r1[1] * side * 1.9]], [H, [H[0] + r3[0] * side * 1.9, H[1] + r3[1] * side * 1.9]]);
		posts.push({ k: 'stop', x: home[0] + fx * 0.4, z: home[1] + fz * 0.4, yaw: yawTo(fx, fz) });
		return { turf: '#7fbf6a', lines, dirt: [out(H, 2.4), out(first, 2.4), out(second, 2.4), out(third, 2.4)], bases: [H, first, second, third], posts, field: F };
	}
	if (!square || hl < 4 || hw < 2.5) return { turf: TURF[sport] || '#7fbf6a', lines, dirt: null, posts, field: F };
	if (sport === 'tennis') { box(hl, hw); lines.push([at(0, -hw), at(0, hw)]); for (const s of [-1, 1]) lines.push([at(s * hl * 0.54, -hw * 0.75), at(s * hl * 0.54, hw * 0.75)]); lines.push([at(-hl * 0.54, 0), at(hl * 0.54, 0)]); posts.push({ k: 'net', x: F.c[0], z: F.c[1], yaw: yawTo(ux, uz), s: hw }); }
	else if (sport === 'basketball' || sport === 'multi') { box(hl, hw); lines.push([at(0, -hw), at(0, hw)]); ring(0, 0, Math.min(1.6, hw * 0.4)); for (const s of [-1, 1]) { ring(s * hl, 0, Math.min(hw * 0.8, 5.5), s > 0 ? Math.PI / 2 : -Math.PI / 2, s > 0 ? Math.PI * 1.5 : Math.PI / 2, 8); posts.push({ k: 'hoop', x: at(s * (hl + 0.3), 0)[0], z: at(s * (hl + 0.3), 0)[1], yaw: yawTo(-s * ux, -s * uz) }); } }
	else if (sport === 'american_football') { box(hl, hw); for (let k = -4; k <= 4; k++) lines.push([at(k * hl * 0.8 / 5 * 1.25, -hw), at(k * hl * 0.8 / 5 * 1.25, hw)]); for (const s of [-1, 1]) posts.push({ k: 'uprights', x: at(s * hl, 0)[0], z: at(s * hl, 0)[1], yaw: yawTo(-s * ux, -s * uz) }); }
	else if (sport === 'soccer' || sport === 'lacrosse' || sport === 'field_hockey' || sport === 'rugby' || sport === '') {
		box(hl, hw); lines.push([at(0, -hw), at(0, hw)]); ring(0, 0, Math.min(3.8, hw * 0.4));
		for (const s of [-1, 1]) { box(Math.min(3.4, hl * 0.18), Math.min(8.4, hw * 0.6), s * (hl - Math.min(3.4, hl * 0.18)), 0); posts.push({ k: 'goal', x: at(s * hl, 0)[0], z: at(s * hl, 0)[1], yaw: yawTo(-s * ux, -s * uz) }); }
	}
	return { turf: TURF[sport] || '#7fbf6a', lines, dirt: null, posts, field: F };
}

export function dressLand(R, taken, wet, seed = 9151) {
	let s = seed >>> 0; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
	const greens = R.greens || [], ponds = R.ponds || [], trees = [], bits = [], count = { stone: 0, bench: 0, shore: 0, fence: 0, duck: 0, bank: 0, mast: 0 };
	const size = { wood: 0, park: 0, grave: 0 }; for (const g of greens) if (size[g.k] != null) size[g.k] += areaOf(g.pts);
	// (a town with a great deal of wood has its trees further apart, not more of them than a phone can draw)
	const want = size.wood / LAND.WOOD ** 2 + size.park / LAND.PARK ** 2 + size.grave / LAND.GRAVE ** 2, thin = Math.max(1, Math.sqrt(want / LAND.MOST.trees));
	const stones = Math.max(1, Math.sqrt(size.grave / (LAND.ROW * 3.1) * 0.62 / LAND.MOST.stone));
	for (const g of greens) {
		const B = boxed(g.pts);
		if (g.k === 'pitch') { for (const p of marksOf(g).posts) bits.push({ s: 1, ...p }); continue; }
		const step = (g.k === 'wood' ? LAND.WOOD : g.k === 'park' ? LAND.PARK : LAND.GRAVE) * thin;
		for (let gx = B[0] + step / 2; gx < B[2]; gx += step) for (let gz = B[1] + step / 2; gz < B[3]; gz += step) {
			const x = gx + (r() - 0.5) * step * 0.8, z = gz + (r() - 0.5) * step * 0.8, sz = (g.k === 'wood' ? 0.95 : 0.85) + r() * 0.65, tone = Math.floor(r() * 30);
			if (!inside(g.pts, x, z) || greenAt(R, x, z) !== g || taken(x, z, 2.6) || wet(x, z, 2.5)) continue;
			trees.push({ x, z, s: sz, tone });
		}
		if (g.k === 'grave') {
			// its fence: iron rails between stone posts, round its edge (not where a street or a building is)
			for (let i = 0; i < g.pts.length; i++) {
				const a = g.pts[i], b = g.pts[(i + 1) % g.pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / LAND.FENCE));
				for (let k = 0; k < n && count.fence < LAND.MOST.fence; k++) {
					const x = a[0] + (b[0] - a[0]) * (k + 0.5) / n, z = a[1] + (b[1] - a[1]) * (k + 0.5) / n;
					if (l < 1 || taken(x, z, 0.4) || wet(x, z, 1) || Math.abs(x) > R.half[0] - 3 || Math.abs(z) > R.half[1] - 3) continue;
					bits.push({ k: 'fence', x, z, yaw: Math.atan2(b[0] - a[0], b[1] - a[1]), s: l / n }); count.fence++;
				}
			}
			// headstones in rows, along the way the cemetery lies
			const F = fieldOf(g.pts), [ux, uz] = F.u, yaw = Math.atan2(-uz, ux), row = LAND.ROW * stones, gap = 3.1 * stones;
			for (let v = -F.hw + 3; v < F.hw - 2; v += row) for (let u = -F.hl + 3; u < F.hl - 2; u += gap) {
				const keep = r(), x = F.c[0] + ux * u - uz * v, z = F.c[1] + uz * u + ux * v, kind = r();
				if (keep < 0.3 || count.stone >= LAND.MOST.stone || !inside(g.pts, x, z) || edgeDist(g.pts, x, z) > -2.5 || taken(x, z, 1.2) || wet(x, z, 1.5)) continue;
				if (trees.some((t) => Math.abs(t.x - x) < 1.4 && Math.abs(t.z - z) < 1.4)) continue;
				bits.push({ k: 'stone', x, z, yaw, s: 0.8 + kind * 0.5, v: Math.floor(kind * 4) }); count.stone++;
			}
		}
		if (g.k === 'park') {
			// a bench here and there, facing the middle of the park (or the pond, if it has one)
			const n = Math.min(8, Math.floor(areaOf(g.pts) / 1100)), F = fieldOf(g.pts);
			for (let k = 0, tries = 0; k < n && tries < n * 12 && count.bench < LAND.MOST.bench; tries++) {
				const x = B[0] + r() * (B[2] - B[0]), z = B[1] + r() * (B[3] - B[1]);
				if (!inside(g.pts, x, z) || greenAt(R, x, z) !== g || taken(x, z, 1.6) || wet(x, z, 2) || trees.some((t) => Math.hypot(t.x - x, t.z - z) < 2.2)) continue;
				bits.push({ k: 'bench', x, z, yaw: Math.atan2(F.c[0] - x, F.c[1] - z), s: 1 }); count.bench++; k++;
			}
		}
	}
	// what stands along each pond's edge: reeds in the shallows, a rock on the bank, turn about (with gaps)
	const per = ponds.reduce((n, pts) => n + pts.reduce((m, p, i) => m + Math.hypot(pts[(i + 1) % pts.length][0] - p[0], pts[(i + 1) % pts.length][1] - p[1]), 0), 0), edge = Math.max(LAND.EDGE, per / LAND.MOST.shore);
	for (const pts of ponds) {
		let carry = edge * r();
		for (let i = 0; i < pts.length; i++) {
			const a = pts[i], b = pts[(i + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
			for (; carry < l; carry += edge * (0.7 + r() * 0.7)) {
				const px = a[0] + (b[0] - a[0]) * carry / l, pz = a[1] + (b[1] - a[1]) * carry / l, what = r(), big = 0.7 + r() * 0.7, turn = r() * 6.28;
				if (what < 0.25) continue;
				// (which side of this stretch the water is on: a step to one side of it is in the pond or it is not)
				const inn = inside(pts, px + nx * 0.6, pz + nz * 0.6) ? 1 : -1, reed = what < 0.7, off = reed ? 0.9 * inn : -1.1 * inn, x = px + nx * off, z = pz + nz * off;
				if (taken(x, z, 1) || inside(pts, x, z) !== reed) continue;
				bits.push({ k: reed ? 'reed' : 'rock', x, z, yaw: turn, s: big });
			}
			carry -= l;
		}
	}
	// a few ducks on each pond big enough for them, well out from the edge
	for (const pts of ponds) {
		const B = boxed(pts), n = Math.min(5, Math.floor(areaOf(pts) / 450));
		for (let k = 0, tries = 0; k < n && tries < 60 && count.duck < LAND.MOST.duck; tries++) {
			const x = B[0] + r() * (B[2] - B[0]), z = B[1] + r() * (B[3] - B[1]), turn = r() * 6.28, drake = r() < 0.5;
			if (edgeDist(pts, x, z) > -3 || taken(x, z, 3)) continue;
			bits.push({ k: 'duck', x, z, yaw: turn, s: 1, v: drake ? 1 : 0 }); count.duck++; k++;
		}
	}
	// and along the rivers' banks, away from the streets (downtown the banks are walls of stone): the same reeds and rocks
	const rivers = R.rivers || [], long = rivers.reduce((n, l) => n + l.length, 0) * 40, bank = Math.max(LAND.BANK, long / LAND.MOST.bank);
	for (const line of rivers) for (const side of [1, -1]) {
		let carry = bank * r();
		for (let i = 1; i < line.length; i++) {
			const a = line[i - 1], b = line[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * side, nz = (b[0] - a[0]) / l * side;
			for (; carry < l; carry += bank * (0.6 + r() * 0.8)) {
				const t = carry / l, h = a[2] + (b[2] - a[2]) * t, what = r(), big = 0.7 + r() * 0.8, turn = r() * 6.28, reed = what < 0.72, off = h + (reed ? -1 : 1.2), x = a[0] + (b[0] - a[0]) * t + nx * off, z = a[1] + (b[1] - a[1]) * t + nz * off;
				// (it must be at the water's very edge: where two rivers meet, or a bank bends, the edge is somewhere else)
				if (what < 0.3 || taken(x, z, 7) || Math.abs(x) > R.half[0] - 4 || Math.abs(z) > R.half[1] - 4) continue;
				if (reed ? !wet(x, z, 0) || wet(x, z, -2.6) : wet(x, z, 0.2) || !wet(x, z, 3)) continue;
				bits.push({ k: reed ? 'reed' : 'rock', x, z, yaw: turn, s: big });
			}
			carry -= l;
		}
	}
	// the railway's overhead wires: a post beside each line that has them, every so far, its arm out over the track
	// and the wire going on to the next (not where a street is: the wire carries over)
	const wired = (R.rails || []).filter((q) => q.e), far = wired.reduce((n, q) => n + q.pts.reduce((m, p, i) => m + (i ? Math.hypot(p[0] - q.pts[i - 1][0], p[1] - q.pts[i - 1][1]) : 0), 0), 0), gap = Math.max(LAND.MAST, far / LAND.MOST.mast);
	for (const rail of wired) {
		const pts = rail.pts, reach = bedOf(rail) + 0.7; let carry = gap / 2, last = null;
		for (let i = 1; i < pts.length; i++) {
			const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
			for (; carry < l; carry += gap) {
				const cx = a[0] + (b[0] - a[0]) * carry / l, cz = a[1] + (b[1] - a[1]) * carry / l, x = cx + nx * reach, z = cz + nz * reach;
				if (last) last.to = [cx, cz];
				if (taken(x, z, 0.3) || wet(x, z, 0.5)) { last = null; continue; }
				last = { k: 'mast', x, z, yaw: Math.atan2(-nx, -nz), s: reach, to: null }; bits.push(last);
			}
			carry -= l;
		}
	}
	return { trees, bits };
}
