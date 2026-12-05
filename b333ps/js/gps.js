// b333ps/js/gps.js — the way there. (Owner, 2026-12-05: "continue improving the game".) With an order in hand the
// phone knows the way to its next door: by the streets, obeying one-way ones. city.js draws it on the corner map and
// the whole map, and lays the next stretch of it on the road. No DOM, no three.js; a node test reads it.
//
//   wayTo(R, from { x, z }, to { x, z }) -> { pts: [[x, z] ...], len (metres) } | null
//       From where he is to the door: along the street he is on to one of its ends, by the streets from there, and
//       along the door's street to the point nearest the door. null when one of them is nowhere near a street. Where the
//       one-way streets leave no way at all, it is the way by the streets whichever way they run.
//   ahead(pts, at { x, z }, far) -> [[x, z] ...]    the part of the way from the point of it nearest him, `far` metres on
//   makeGps(R) -> { way(from, to) }   the same, kept: it is worked out again only when the door changes, when he has
//       left the way by more than GPS.OFF, or every GPS.EVERY calls
import { nearest, route } from './roads.js';

export const GPS = Object.freeze({ REACH: 90, OFF: 22, EVERY: 90, AHEAD: 170, WIDE: 1.1 });

/** The points of an edge between two distances along it (from `a` to `b`, either way round). */
function along(E, a, b) {
	const lo = Math.min(a, b), hi = Math.max(a, b), out = [], at = (d) => { let k = 1; while (k < E.cum.length - 1 && E.cum[k] < d) k++; const t = (d - E.cum[k - 1]) / (E.cum[k] - E.cum[k - 1] || 1); return [E.pts[k - 1][0] + (E.pts[k][0] - E.pts[k - 1][0]) * t, E.pts[k - 1][1] + (E.pts[k][1] - E.pts[k - 1][1]) * t]; };
	out.push(at(lo)); for (let k = 1; k < E.pts.length - 1; k++) if (E.cum[k] > lo + 1e-6 && E.cum[k] < hi - 1e-6) out.push(E.pts[k].slice()); out.push(at(hi));
	return a <= b ? out : out.reverse();
}

/** The same streets with none of them one-way (made once a map): for when the one-way streets leave no way at all. */
const freed = new WeakMap(), anyWay = (R) => { if (!freed.has(R)) freed.set(R, { ...R, edges: R.edges.map((e) => (e.oneway ? { ...e, oneway: false } : e)) }); return freed.get(R); };

export function wayTo(R, from, to, loose = false) {
	const A = nearest(R, from.x, from.z, GPS.REACH), B = nearest(R, to.x, to.z, GPS.REACH);
	if (!A || !B) return null;
	if (loose) R = anyWay(R);
	const EA = R.edges[A.e], EB = R.edges[B.e];
	// on the one street: straight along it (unless that is the wrong way down a one-way street)
	if (A.e === B.e && !(EA.oneway && B.at < A.at)) { const pts = along(EA, A.at, B.at); return { pts, len: Math.abs(B.at - A.at) }; }
	let best = null;
	// (leave his street by either end, and come to the door's street by either end: the shortest of the four)
	for (const [n0, d0, s0] of [[EA.b, EA.len - A.at, EA.len], ...(EA.oneway ? [] : [[EA.a, A.at, 0]])]) for (const [n1, d1, s1] of [[EB.a, B.at, 0], ...(EB.oneway ? [] : [[EB.b, EB.len - B.at, EB.len]])]) {
		const mid = route(R, n0, n1); if (!mid) continue;
		const len = d0 + d1 + mid.reduce((n, s) => n + R.edges[s.e].len, 0);
		if (!best || len < best.len) best = { len, mid, s0, s1 };
	}
	// (the map is cut at its edges, and a one-way street cut there can be a dead end: then the way is by the streets
	// whichever way they run, which is still the way to drive it, near enough)
	if (!best) return loose ? null : wayTo(R, from, to, true);
	const pts = along(EA, A.at, best.s0);
	for (const s of best.mid) { const E = R.edges[s.e]; pts.push(...along(E, s.rev ? E.len : 0, s.rev ? 0 : E.len).slice(1)); }
	pts.push(...along(EB, best.s1, B.at).slice(1));
	return { pts, len: best.len };
}

/** Where on a line of points is nearest a place: { k (the stretch), t (how far along it), d (how far off) }. */
function nearOn(pts, at) {
	let best = { k: 1, t: 0, d: Infinity };
	for (let k = 1; k < pts.length; k++) { const [x0, z0] = pts[k - 1], [x1, z1] = pts[k], vx = x1 - x0, vz = z1 - z0, t = Math.max(0, Math.min(1, ((at.x - x0) * vx + (at.z - z0) * vz) / (vx * vx + vz * vz || 1))), d = Math.hypot(at.x - x0 - vx * t, at.z - z0 - vz * t); if (d < best.d) best = { k, t, d }; }
	return best;
}

export function ahead(pts, at, far) {
	if (!pts || pts.length < 2) return [];
	const n = nearOn(pts, at), out = [[pts[n.k - 1][0] + (pts[n.k][0] - pts[n.k - 1][0]) * n.t, pts[n.k - 1][1] + (pts[n.k][1] - pts[n.k - 1][1]) * n.t]];
	let left = far;
	for (let k = n.k; k < pts.length && left > 0; k++) { const a = out[out.length - 1], b = pts[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l <= left) { out.push(b.slice()); left -= l; } else { out.push([a[0] + (b[0] - a[0]) * left / l, a[1] + (b[1] - a[1]) * left / l]); left = 0; } }
	return out;
}

export function makeGps(R) {
	let way = null, key = '', calls = 0, made = 0;
	return {
		way(from, to) {
			if (!to) { way = null; key = ''; return null; }
			const k = Math.round(to.x) + ',' + Math.round(to.z);
			// (no way found is kept too, and tried again in its turn: not every call)
			if (k !== key || calls++ % GPS.EVERY === GPS.EVERY - 1 || (way && nearOn(way.pts, from).d > GPS.OFF)) { key = k; way = wayTo(R, from, to); made++; }
			return way;
		},
		made: () => made,
	};
}
