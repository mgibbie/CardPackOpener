// b333ps/js/shapes.js — the shapes a landmark is modelled from. (Owner, 2026-12-07: "I want the buildings to look closer
// to truth ... look up all the landmarks & monuments in these areas so you can model them correctly".) No DOM, no
// three.js: scenery.js's buildTown hands this its own drawing kit, so a landmark is drawn in the same goes as the rest
// of the town (and a node test can count what a model draws). landmarks.js has the models; this is what they are made of.
//
//   const S = shaper(kit, b, k)  k: how much smaller on the ground it is drawn than it is written (1: as written)
//                                kit { col (a THREE.Color), quad, tri, ref(x, y, z) } (scenery.js)   b { x, z, yaw }
// Everything is in the building's OWN space: x along its street, y up, z back from it (its front is at -z), metres.
//   S.paint(colour)                                      what colour the next shapes are
//   S.block(x, y0, z, hx, h, hz, win?)                   a box standing on y0, h tall (hx, hz: half sizes).
//       win: true = rows of windows on its sides (a bay each 3.2 m, a floor each 3.3 m), or { bay, floor } for other sizes
//   S.slab(x, y0, z, hx, h, hz)                          the same with no windows (a roof slab, a plinth, a step)
//   S.gable(x, y0, z, hx, hz, up, { along, over, wall }) a pitched roof on a rectangle: ridge along 'x' (default) or 'z',
//       `over` its overhang, `wall` the colour of the two end walls under it
//   S.hip(x, y0, z, hx, hz, up, ridge = 0.5)             a roof sloping on all four sides to a ridge (0 = to a point)
//   S.taper(x, y0, z, hx0, hz0, h, hx1, hz1, win?)       a box that narrows (or widens) going up: a mansard, a pylon
//   S.cyl(x, y0, z, r, h, n = 10, r1 = r, win?)          a round (n-sided) drum or column; r1: its radius at the top
//   S.cone(x, y0, z, r, h, n = 8)                        a spire, a cone
//   S.dome(x, y0, z, r, h, n = 12, rings = 4)            a dome (h: how high it rises; h > r is a tall one)
//   S.beam(a, c, w, t = w)                               a straight bar from point a [x, y, z] to c, w wide and t thick
//   S.arc(x, y0, z, span, rise, w, t, { along, n })      an arch of beams: span wide, rise high, standing on y0
//   S.disc(x, y, z, r, nx, nz, n = 10)                   a round face standing upright, facing (nx, nz): a clock, a rose window
//   S.pane(x, y0, z, half, h, nx, nz)                    a flat upright face, seen from the side (nx, nz) only: a door, a rail, a pane of glass
//   S.plate(pts, y, under)                               a flat patch at height y (pts: [[x, z] ...] in order, convex),
//                                                        seen from above (or, under: from below)
//   S.figure(x, y0, z, h, colour)                        a standing figure, h tall (a statue)
//   S.P(x, y, z) -> the point in the world

const BAY = 3.2, FLOOR = 3.3, W = [0, 0];

export function shaper(kit, b, k = 1) {
	const { col, quad, tri, ref } = kit, c = Math.cos(b.yaw) * k, s = Math.sin(b.yaw) * k;
	const P = (x, y, z) => [b.x + x * c + z * s, y, b.z - x * s + z * c];
	const mid = (pts) => { let x = 0, y = 0, z = 0; for (const p of pts) { x += p[0]; y += p[1]; z += p[2]; } return [x / pts.length, y / pts.length, z / pts.length]; };
	const rect = (x, y, z, hx, hz) => [P(x - hx, y, z - hz), P(x + hx, y, z - hz), P(x + hx, y, z + hz), P(x - hx, y, z + hz)];
	const ring = (x, y, z, r, n, turn = 0) => { const out = []; for (let i = 0; i < n; i++) { const a = turn + i / n * Math.PI * 2; out.push(P(x + Math.sin(a) * r, y, z + Math.cos(a) * r)); } return out; };
	const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
	/** The sides between two rings of as many points (and a lid on the upper one). win: windows on the sides. */
	function skin(lo, hi, lid, win) {
		const n = lo.length; ref(...mid([...lo, ...hi]));
		const bay = (win && win.bay) || BAY, floor = (win && win.floor) || FLOOR;
		for (let i = 0; i < n; i++) {
			const k = (i + 1) % n;
			if (win) { const u = Math.max(1, Math.round(len(lo[i], lo[k]) / bay)) / 4, v = Math.max(1, Math.round(len(lo[i], hi[i]) / floor)) / 4; quad(lo[i], lo[k], hi[k], hi[i], [0, 0], [u, 0], [u, v], [0, v]); }
			else quad(lo[i], lo[k], hi[k], hi[i]);
		}
		if (lid) for (let i = 1; i + 1 < n; i++) tri(hi[0], hi[i], hi[i + 1], W, W, W);
	}
	const tip = (lo, top) => { ref(...mid([...lo, top, top])); for (let i = 0; i < lo.length; i++) tri(lo[i], lo[(i + 1) % lo.length], top, W, W, W); };
	const S = {
		P,
		paint(colour) { col.set(colour); return S; },
		show(x0, x1, y0, y1, out, opts) { if (kit.show) kit.show(b, x0, x1, y0, y1, out, opts); return S; },   // (shop windows with things in them: shopwindows.js)
		block(x, y0, z, hx, h, hz, win) { skin(rect(x, y0, z, hx, hz), rect(x, y0 + h, z, hx, hz), true, win === true ? {} : win || null); return S; },
		slab(x, y0, z, hx, h, hz) { skin(rect(x, y0, z, hx, hz), rect(x, y0 + h, z, hx, hz), true, null); return S; },
		taper(x, y0, z, hx0, hz0, h, hx1, hz1, win) { skin(rect(x, y0, z, hx0, hz0), rect(x, y0 + h, z, hx1, hz1), true, win === true ? {} : win || null); return S; },
		gable(x, y0, z, hx, hz, up, { along = 'x', over = 0.35, wall = null } = {}) {
			const ox = hx + over, oz = hz + over, A = P(x - ox, y0, z - oz), B = P(x + ox, y0, z - oz), C = P(x + ox, y0, z + oz), D = P(x - ox, y0, z + oz);
			ref(...P(x, y0, z));
			if (along === 'x') {
				const E = P(x - ox, y0 + up, z), F = P(x + ox, y0 + up, z); quad(A, B, F, E); quad(D, C, F, E);
				if (wall) { col.set(wall); tri(P(x - hx, y0, z - hz), P(x - hx, y0, z + hz), P(x - hx, y0 + up * hz / oz, z), W, W, W); tri(P(x + hx, y0, z - hz), P(x + hx, y0, z + hz), P(x + hx, y0 + up * hz / oz, z), W, W, W); }
			} else {
				const E = P(x, y0 + up, z - oz), F = P(x, y0 + up, z + oz); quad(A, D, F, E); quad(B, C, F, E);
				if (wall) { col.set(wall); tri(P(x - hx, y0, z - hz), P(x + hx, y0, z - hz), P(x, y0 + up * hx / ox, z - hz), W, W, W); tri(P(x - hx, y0, z + hz), P(x + hx, y0, z + hz), P(x, y0 + up * hx / ox, z + hz), W, W, W); }
			}
			return S;
		},
		hip(x, y0, z, hx, hz, up, ridge = 0.5, over = 0.35) {
			const ox = hx + over, oz = hz + over, lo = rect(x, y0, z, ox, oz);
			if (ridge <= 0) { tip(lo, P(x, y0 + up, z)); return S; }
			const long = hx >= hz, rx = long ? Math.max(0.05, (hx - hz) * ridge + hx * ridge * 0.2) : 0.05, rz = long ? 0.05 : Math.max(0.05, (hz - hx) * ridge + hz * ridge * 0.2);
			skin(lo, rect(x, y0 + up, z, rx, rz), true, null); return S;
		},
		cyl(x, y0, z, r, h, n = 10, r1 = r, win) { skin(ring(x, y0, z, r, n), ring(x, y0 + h, z, r1, n), true, win === true ? {} : win || null); return S; },
		cone(x, y0, z, r, h, n = 8) { tip(ring(x, y0, z, r, n), P(x, y0 + h, z)); return S; },
		dome(x, y0, z, r, h, n = 12, rings = 4) {
			let lo = ring(x, y0, z, r, n);
			for (let k = 1; k < rings; k++) { const a = k / rings * Math.PI / 2, hi = ring(x, y0 + Math.sin(a) * h, z, Math.cos(a) * r, n); skin(lo, hi, false, null); lo = hi; }
			tip(lo, P(x, y0 + h, z)); return S;
		},
		beam(a, e, w, t = w) {
			const dx = e[0] - a[0], dy = e[1] - a[1], dz = e[2] - a[2], flat = Math.hypot(dx, dz), l = Math.hypot(flat, dy) || 1;
			// (across: level, square to the bar; and up: square to both)
			const ax = flat > 1e-6 ? -dz / flat : 1, az = flat > 1e-6 ? dx / flat : 0, ux = -dy * (flat > 1e-6 ? dx / flat : 0) / l, uy = flat / l, uz = -dy * (flat > 1e-6 ? dz / flat : 0) / l;
			const end = (p) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => P(p[0] + ax * i * w / 2 + ux * k * t / 2, p[1] + uy * k * t / 2, p[2] + az * i * w / 2 + uz * k * t / 2));
			const lo = flat > 1e-6 ? end(a) : rect(a[0], a[1], a[2], w / 2, t / 2), hi = flat > 1e-6 ? end(e) : rect(e[0], e[1], e[2], w / 2, t / 2);
			skin(lo, hi, true, null); ref(...mid([...lo, ...hi])); tri(lo[0], lo[1], lo[2], W, W, W); tri(lo[0], lo[2], lo[3], W, W, W);
			return S;
		},
		arc(x, y0, z, span, rise, w, t, { along = 'x', n = 8 } = {}) {
			let last = null;
			for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, u = -Math.cos(a) * span / 2, p = along === 'x' ? [x + u, y0 + Math.sin(a) * rise, z] : [x, y0 + Math.sin(a) * rise, z + u]; if (last) S.beam(last, p, w, t); last = p; }
			return S;
		},
		plate(pts, y, under = false) { const Q = pts.map(([px, pz]) => P(px, y, pz)), m = mid(Q); ref(m[0], y + (under ? 1 : -1), m[2]); for (let i = 1; i + 1 < Q.length; i++) tri(Q[0], Q[i], Q[i + 1], W, W, W); return S; },
		disc(x, y, z, r, nx = 0, nz = -1, n = 10) {
			const l = Math.hypot(nx, nz) || 1, ax = -nz / l, az = nx / l, pts = []; ref(...P(x - nx / l, y, z - nz / l));
			for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push(P(x + ax * Math.cos(a) * r, y + Math.sin(a) * r, z + az * Math.cos(a) * r)); }
			for (let i = 1; i + 1 < n; i++) tri(pts[0], pts[i], pts[i + 1], W, W, W);
			return S;
		},
		pane(x, y0, z, half, h, nx = 0, nz = -1) {
			const l = Math.hypot(nx, nz) || 1, ax = -nz / l * half, az = nx / l * half; ref(...P(x - nx / l, y0 + h / 2, z - nz / l));
			quad(P(x - ax, y0, z - az), P(x + ax, y0, z + az), P(x + ax, y0 + h, z + az), P(x - ax, y0 + h, z - az)); return S;
		},
		figure(x, y0, z, h, colour) {
			col.set(colour); const u = h / 6;
			S.slab(x, y0, z, u * 0.5, u * 2.8, u * 0.4); S.slab(x, y0 + u * 2.8, z, u * 0.75, u * 2.2, u * 0.45); S.slab(x, y0 + u * 5, z, u * 0.4, u, u * 0.4);
			return S;
		},
	};
	return S;
}
