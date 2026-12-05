// b333ps_gps_test.mjs — b333ps simulator: the way to the next door (b333ps/js/gps.js). Node only, on Pawtucket's own roads.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RD = await imp('b333ps/js/roads.js'), G = await imp('b333ps/js/gps.js');
const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8')));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, lenOf = (pts) => pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
const streets = R.edges.filter((e) => e.cls >= 1 && e.cls <= 4 && e.len > 60);
let s = 5; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
const spot = () => { const e = streets[Math.floor(r() * streets.length)], P = RD.pointAt(R, e.i, e.len * (0.2 + 0.6 * r())); return { x: P.x - P.dz * 6, z: P.z + P.dx * 6, e: e.i }; };   // (beside a street, as a door is)

{
	// many ways across town: each starts by him and ends by the door, stays on the streets, and is as long as it says
	let ok = 0, n = 0, worst = 0, off = 0, wrong = 0, crow = 0, loose = 0;
	for (let k = 0; k < 60; k++) {
		const a = spot(), b = spot(), w = G.wayTo(R, a, b); n++;
		if (!w) continue;
		if (!RD.route(R, R.edges[RD.nearest(R, a.x, a.z, 90).e].b, R.edges[RD.nearest(R, b.x, b.z, 90).e].a)) loose++;
		const p0 = w.pts[0], p1 = w.pts[w.pts.length - 1], drawn = lenOf(w.pts);
		worst = Math.max(worst, Math.abs(drawn - w.len)); if (w.len + 14 < Math.hypot(a.x - b.x, a.z - b.z)) crow++;
		for (const [x, z] of w.pts) { const q = RD.nearest(R, x, z, 30); if (!q || q.d > 0.5) off++; }
		if (Math.hypot(p0[0] - a.x, p0[1] - a.z) < 7 && Math.hypot(p1[0] - b.x, p1[1] - b.z) < 7) ok++; else wrong++;
	}
	A(n === 60 && ok === 60 && wrong === 0 && off === 0 && worst < 0.01 && crow === 0, 'sixty ways across town: each begins by him and ends by the door, every point of it on a street, as long as it says and never shorter than the crow flies', J({ n, ok, wrong, off, worst, crow, loose }));
}
{
	// one-way streets are obeyed: no stretch of a way runs against one
	let against = 0, ways = 0, onOneway = 0;
	for (let k = 0; k < 80; k++) {
		const a = spot(), b = spot(), w = G.wayTo(R, a, b); if (!w || !RD.route(R, R.edges[RD.nearest(R, a.x, a.z, 90).e].b, R.edges[RD.nearest(R, b.x, b.z, 90).e].a)) continue; ways++;   // (not the ways that had to ignore the one-way streets)
		for (let i = 1; i < w.pts.length; i++) {
			const mx = (w.pts[i - 1][0] + w.pts[i][0]) / 2, mz = (w.pts[i - 1][1] + w.pts[i][1]) / 2, l = Math.hypot(w.pts[i][0] - w.pts[i - 1][0], w.pts[i][1] - w.pts[i - 1][1]); if (l < 2) continue;
			const q = RD.nearest(R, mx, mz, 5); if (!q || q.d > 0.3 || !R.edges[q.e].oneway) continue; onOneway++;
			if (((w.pts[i][0] - w.pts[i - 1][0]) * q.dx + (w.pts[i][1] - w.pts[i - 1][1]) * q.dz) / l < -0.5) against++;
		}
	}
	A(ways > 50 && onOneway > 20 && against === 0, 'no way runs the wrong way down a one-way street (' + onOneway + ' stretches of one-way street in ' + ways + ' ways)', J({ ways, onOneway, against }));
}
{
	// on the one street the way is straight along it; and nowhere near a street there is none
	const e = streets.find((q) => !q.oneway && q.len > 120), P0 = RD.pointAt(R, e.i, 20), P1 = RD.pointAt(R, e.i, e.len - 20), w = G.wayTo(R, P0, P1), back = G.wayTo(R, P1, P0);
	A(w && Math.abs(w.len - (e.len - 40)) < 0.01 && back && Math.abs(back.len - w.len) < 0.01, 'two places on one street: the way is that street between them, either way along it', J([w && w.len, e.len - 40]));
	A(G.wayTo(R, { x: 99999, z: 0 }, P1) === null && G.wayTo(R, P0, { x: 0, z: -99999 }) === null, 'nowhere near a street, there is no way');
}
{
	// the stretch ahead: from where he is on the way, so far and no further
	const a = spot(), b = spot(), w = G.wayTo(R, a, b), mid = w.pts[Math.floor(w.pts.length / 2)], near = G.ahead(w.pts, { x: mid[0] + 2, z: mid[1] + 2 }, 80), all = G.ahead(w.pts, a, 1e9), rest = lenOf(G.ahead(w.pts, { x: mid[0], z: mid[1] }, 1e9));
	A(near.length >= 2 && Math.hypot(near[0][0] - mid[0], near[0][1] - mid[1]) < 3.5 && lenOf(near) <= 80 + 1e-6 && (rest < 80 || Math.abs(lenOf(near) - 80) < 3) && Math.abs(lenOf(all) - w.len) < 0.01 && G.ahead(null, a, 50).length === 0, 'the stretch ahead starts at the point of the way nearest him and runs so far on; all of it is the whole way', J([lenOf(near), rest, w.len]));
}
{
	// kept: asked again and again it is worked out once; a new door, or leaving the way, works it out again
	const g = G.makeGps(R), a = spot(), b = spot(), c = spot();
	const w1 = g.way(a, b); for (let i = 0; i < 30; i++) g.way(a, b);
	const once = g.made(); g.way(a, c); const two = g.made();
	const far = { x: a.x + 400, z: a.z + 400 }; g.way(far, c); const three = g.made();
	A(w1 && once === 1 && two === 2 && three === 3 && g.way(a, null) === null, 'the way is kept while he follows it; a new door, or straying from it, works it out again; no door, no way', J([once, two, three]));
	for (let i = 0; i < G.GPS.EVERY * 2; i++) g.way(a, b);
	A(g.made() >= 5 && g.made() <= 8, 'and it is looked at again every so often (he may have found a shorter street)', J(g.made()));
}
{
	// the next turn: a made-up way that goes north, turns right (east), bends gently, then turns left (north again)
	const pts = [[0, 0], [0, -100], [100, -100], [150, -108], [200, -100], [200, -200]];   // (north is -Z, east is +X)
	const t0 = G.nextTurn(pts, { x: 1, z: -10 }), t1 = G.nextTurn(pts, { x: 30, z: -101 }), t2 = G.nextTurn(pts, { x: 200, z: -120 });
	A(t0.turn === 'right' && Math.abs(t0.dist - 90) < 0.5 && t0.x === 0 && t0.z === -100, 'going north with a turn east ahead: "right", and how far to the corner', J(t0));
	A(t1.turn === 'left' && Math.abs(t1.dist - (70 + Math.hypot(50, 8) * 2)) < 0.5 && t1.x === 200, 'the gentle bend of a street is not a turn: the next one is the left after it', J(t1));
	A(t2.turn === 'arrive' && Math.abs(t2.dist - 80) < 0.5 && G.nextTurn(null, { x: 0, z: 0 }) === null && G.nextTurn([[0, 0]], { x: 0, z: 0 }) === null, 'with no corner left, it is how far to the door; no way, no turn', J(t2));
	const mirror = G.nextTurn(pts.map(([x, z]) => [-x, z]), { x: -1, z: -10 });
	A(mirror.turn === 'left', 'the same way mirrored turns the other way');
	A(G.sayFar(10) === '50 ft' && G.sayFar(91.4) === '300 ft' && G.sayFar(280) === '900 ft' && G.sayFar(400) === '0.2 mi' && G.sayFar(1609.3) === '1.0 mi', 'distances are said as a phone says them: feet to the nearest fifty, then miles', J([G.sayFar(10), G.sayFar(91.4), G.sayFar(280), G.sayFar(400), G.sayFar(1609.3)]));
	// on real streets: every way has a next thing to say, and its corner is on the way
	let said = 0, on = 0;
	for (let k = 0; k < 40; k++) {
		const a = spot(), b = spot(), w = G.wayTo(R, a, b); if (!w) continue;
		const t = G.nextTurn(w.pts, a); if (t && ['left', 'right', 'arrive'].includes(t.turn) && t.dist >= 0 && t.dist <= w.len + 1) said++;
		const q = t ? G.ahead(w.pts, { x: t.x, z: t.z }, 1) : []; if (q.length && Math.hypot(q[0][0] - t.x, q[0][1] - t.z) < 0.01) on++;
	}
	A(said === 40 && on === 40, 'forty ways on the real streets: each has a next turn (or the door), at a point of the way', J([said, on]));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
