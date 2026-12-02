// b333ps_peds_test.mjs — b333ps simulator, stage 2 (part 3): people on the pavements (b333ps/js/peds.js), on
// Pawtucket's real roads. Node only.
//   they walk the pavement beside a street (never the roadway, never a highway), at a walking pace
//   they turn corners and keep going; they live near you, as the traffic does
//   drive at one and they leap aside, away from the road, once; a slow car, a car going away, a car far off, or
//   Beeps on foot, does not scare them
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RD = await imp('b333ps/js/roads.js'), PD = await imp('b333ps/js/peds.js'), CM = await imp('b333ps/js/citymap.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, { PEDS } = PD;
const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8')));

{
	const you = { x: 0, z: 0 }, W = PD.makePeds(R, { count: 24, seed: 11 }); W.fill(you);
	A(W.peds.length >= 20 && W.peds.every((p) => { const d = Math.hypot(p.x - you.x, p.z - you.z); return d >= 12 && d < PEDS.FAR; }), `the pavements are peopled at once: ${W.peds.length} walkers near you, none on top of you`);
	let roadway = 0, highway = 0, fast = 0, looks = 0; const first = new Map(W.peds.map((p) => [p.id, { e: p.e, x: p.x, z: p.z }]));
	for (let t = 0; t < 3600; t++) {
		W.step(you);
		if (t % 20) continue;
		for (const p of W.peds) {
			looks++;
			const E = R.edges[p.e]; if (E.cls < 1 || E.cls > 4) highway++;
			if (p.v > PEDS.PACE[1] + 0.01) fast++;
			// (away from corners, where they are crossing from one pavement to the next)
			if (p.s > 14 && E.len - p.s > 14) { const P = RD.pointAt(R, p.e, p.rev ? E.len - p.s : p.s), d = Math.hypot(p.x - P.x, p.z - P.z); if (d < E.w / 2 + 0.4) roadway++; }
		}
	}
	A(roadway === 0 && highway === 0 && fast === 0, `for a minute (${looks} looks): each walks the pavement beside their street, never in the roadway, never along the highway, never faster than a walk`, J([roadway, highway, fast]));
	let turned = 0, moved = 0, n = 0; for (const p of W.peds) { const f = first.get(p.id); if (f) { n++; if (f.e !== p.e) turned++; moved += Math.hypot(p.x - f.x, p.z - f.z); } }
	A(turned >= 3 && moved / n > 25 && W.peds.length >= 20, `they get somewhere (${Math.round(moved / n)} m each in the minute), and ${turned} of them have turned a corner`);
	const there = { x: 400, z: -350 }; for (let t = 0; t < 1500; t++) W.step(there);
	A(W.peds.length >= 18 && W.peds.every((p) => Math.hypot(p.x - there.x, p.z - there.z) <= PEDS.FAR + 1), 'you cross town: those left behind are gone, and there are people round you again');
	const a = PD.makePeds(R, { count: 24, seed: 11 }), b = PD.makePeds(R, { count: 24, seed: 12 }), c = PD.makePeds(R, { count: 24, seed: 11 }); a.fill(you); b.fill(you); c.fill(you);
	const sig = (X) => J(X.peds.map((p) => [p.e, p.rev, Math.round(p.s)]));
	A(sig(a) === sig(c) && sig(a) !== sig(b), 'the same seed gives the same people; another seed, others');
}
// ---------------------------------------------------------------- a car coming at one
{
	const one = () => { const W = PD.makePeds(R, { count: 1, seed: 3 }); W.fill(null); for (let t = 0; t < 120; t++) W.step(null); return W; };
	const kerbDist = (p) => { const E = R.edges[p.e], P = RD.pointAt(R, p.e, p.rev ? E.len - p.s : p.s); return Math.hypot(p.x - P.x, p.z - P.z) - E.w / 2; };
	const at = (p, back, speed, toward = 1) => { const E = R.edges[p.e], P = RD.pointAt(R, p.e, p.rev ? E.len - p.s : p.s), dx = p.rev ? -P.dx : P.dx, dz = p.rev ? -P.dz : P.dz; return { x: p.x - dx * back, z: p.z - dz * back, vx: dx * speed * toward, vz: dz * speed * toward }; };
	// fast, close, coming at them: a leap, away from the road
	const W = one(), p = W.peds[0], k0 = kerbDist(p), ev = [];
	let far = k0, up = 0;
	for (let t = 0; t < 90; t++) { W.step(at(p, 6, 15)); ev.push(...W.events); far = Math.max(far, kerbDist(p)); if (p.leap > 0) up++; }
	A(ev.length === 1 && ev[0].k === 'leap' && far > k0 + 1.5 && up > 20 && W.stats.leaps === 1, `a car coming at them at 34 mph: one leap, ${(far - k0).toFixed(1)} m further from the road`, J([ev, k0, far, up]));
	for (let t = 0; t < 600; t++) W.step(null);
	A(Math.abs(kerbDist(p) - k0) < 0.4 && p.v > 1, 'afterwards they stand a moment, walk back to the pavement, and go on');
	// what does not scare them
	const calm = (you, name) => { const Q = one(), q = Q.peds[0]; for (let t = 0; t < 60; t++) Q.step(you(q)); return Q.stats.leaps === 0; };
	A(calm((q) => at(q, 6, 2)), 'a car creeping by does not scare them');
	A(calm((q) => at(q, 6, 15, -1)), 'nor one driving away from them');
	A(calm((q) => at(q, PEDS.SCARE + 6, 15)), 'nor one still far off');
	A(calm((q) => { const y = at(q, 2, 0); return { x: y.x, z: y.z }; }), 'nor Beeps on foot beside them');
}
// ---------------------------------------------------------------- among the buildings
{
	const plan = CM.planCity(R), W = PD.makePeds(R, { count: 24, seed: 5 }), you = { x: plan.start.x, z: plan.start.z }; W.fill(you);
	const cell = new Map(); for (const b of plan.buildings) { const k = Math.floor(b.x / 40) + ',' + Math.floor(b.z / 40); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(b); }
	let inside = 0, looks = 0;
	for (let t = 0; t < 1800; t++) { W.step(you); if (t % 30) continue; for (const p of W.peds) { const E = R.edges[p.e]; if (p.s < 12 || E.len - p.s < 12) continue; looks++; const cx = Math.floor(p.x / 40), cz = Math.floor(p.z / 40); for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gz = cz - 1; gz <= cz + 1; gz++) for (const b of cell.get(gx + ',' + gz) || []) if (CM.overlaps({ x: p.x, z: p.z, yaw: 0, hx: 0.2, hz: 0.2 }, b)) inside++; } }
	A(inside === 0 && looks > 500, `in the built city the pavement they walk is clear of the buildings (${looks} looks)`, String(inside));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
