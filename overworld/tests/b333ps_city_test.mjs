// b333ps_city_test.mjs — b333ps simulator, stage 1: the city laid out along Pawtucket's roads (b333ps/js/citymap.js).
// Node only: the plan, and the same physics the page runs.
//   the plan     many buildings; none on a road, in the river, off the map or through another; shops in the middle of
//                town and triple-deckers elsewhere; the landmarks stand near their real places, named; the same every time
//   the water    nothing stands along the river (a car driven at it goes in: water.js); rails along each bridge
//   the stops    on the streets, spread about; par is by the road, not as the crow flies
//   driving it   the car starts on Main Street, drives off down the street, is stopped by a building, and can not
//                drive into the river from its bank (and goes under), but crosses it on a bridge
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), C = await imp('b333ps/js/car.js'), W = await imp('b333ps/js/walker.js');
const Rapier = (await imp('b333ps/vendor/rapier.mjs')).default; await Rapier.init();
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;
const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8')));
const plan = CM.planCity(R), { CITY } = CM;
const riverDist = (x, z) => { let d = Infinity; for (const line of R.rivers) for (let i = 1; i < line.length; i++) { const [x0, z0] = line[i - 1], [x1, z1] = line[i], dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - (x0 + dx * t), z - (z0 + dz * t))); } return d; };
const WT0 = await imp('b333ps/js/water.js'), waterEdge = (x, z) => WT0.bankDist(R, x, z);   // (metres to the water's edge: under 0 is in it. The rivers are as wide as the real ones)
const corners = (b) => { const s = Math.sin(b.yaw), c = Math.cos(b.yaw); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, k]) => [b.x + i * b.hx * c + k * b.hz * s, b.z - i * b.hx * s + k * b.hz * c]); };

// ---------------------------------------------------------------- the plan
{
	const B = plan.buildings, kinds = {}; for (const b of B) kinds[b.kind] = (kinds[b.kind] || 0) + 1;
	A(B.length > 1200 && kinds.shop > 150 && kinds.decker > 800, `the city has ${B.length} buildings: ${kinds.shop} shops and ${kinds.decker} triple-deckers`, J(kinds));
	A(J(CM.planCity(R)) === J(plan) && J(CM.planCity(R, 7).buildings) !== J(plan.buildings), 'the same roads and seed give the same city, to the byte; another seed gives another');
	let onRoad = 0, inRiver = 0, off = 0;
	for (const b of B) for (const [x, z] of [[b.x, b.z], ...corners(b)]) {
		const n = RD.nearest(R, x, z, 30); if (n && n.d < R.edges[n.e].w / 2 + 1.5) onRoad++;
		if (waterEdge(x, z) < 1) inRiver++;
		if (Math.abs(x) > R.half[0] - 4 || Math.abs(z) > R.half[1] - 4) off++;
	}
	A(onRoad === 0 && inRiver === 0 && off === 0, 'no building stands on a road (or within 1.5 m of one), in the river, or off the map', J([onRoad, inRiver, off]));
	let hits = 0; const cell = new Map();
	for (const b of B) { const k = Math.floor(b.x / 40) + ',' + Math.floor(b.z / 40); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(b); }
	for (const b of B) { const cx = Math.floor(b.x / 40), cz = Math.floor(b.z / 40); for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gz = cz - 1; gz <= cz + 1; gz++) for (const o of cell.get(gx + ',' + gz) || []) if (o !== b && CM.overlaps(b, o)) hits++; }
	A(hits === 0, 'no building stands through another', String(hits));
	A(CM.overlaps({ x: 0, z: 0, yaw: 0, hx: 2, hz: 2 }, { x: 3, z: 0, yaw: 0.7, hx: 2, hz: 2 }) && !CM.overlaps({ x: 0, z: 0, yaw: 0, hx: 2, hz: 2 }, { x: 6, z: 0, yaw: 0.7, hx: 2, hz: 2 }), '(two turned boxes: 3 m apart they overlap, 6 m apart they do not)');
	// every one faces a street, set back behind the pavement
	let faced = 0;
	for (const b of B) { if (b.name) continue; const out = b.hz + CITY.SIDEWALK + (b.back || 0) + 1, fx = b.x - Math.sin(b.yaw) * out, fz = b.z - Math.cos(b.yaw) * out, n = RD.nearest(R, fx, fz, 20); if (n && n.d < R.edges[n.e].w / 2 + 2) faced++; }
	{ const plain = B.filter((b) => !b.name).length; A(faced > plain * 0.97, `each faces its street from behind the pavement (${faced} of ${plain})`); }
	const deckers = B.filter((b) => b.kind === 'decker'), shops = B.filter((b) => b.kind === 'shop'), dist = (b) => Math.hypot(b.x, b.z), avg = (l, f) => l.reduce((n, b) => n + f(b), 0) / l.length;
	A(deckers.filter((b) => b.style === 'decker').length > 300 && deckers.filter((b) => b.style === 'decker').every((b) => Math.abs(b.hy * 2 - 3 * CITY.FLOOR) < 0.01) && avg(shops, dist) < avg(deckers, dist) - 60 && Math.max(...shops.map((b) => b.hy * 2)) > 5 * CITY.FLOOR, `a triple-decker is three floors; shops gather in the middle of town (${Math.round(avg(shops, dist))} m out on average, against ${Math.round(avg(deckers, dist))}), and the tallest are there`);
	const named = B.filter((b) => b.name), far = named.map((b) => { const l = R.landmarks.find((q) => q.name === b.name); return Math.round(Math.hypot(b.x - l.x, b.z - l.z)); });
	A(named.length >= 35 && named.some((b) => b.name === 'Slater Mill') && named.some((b) => b.name === 'Modern Diner') && Math.max(...far) < 100, `the ${named.length} landmarks that are buildings stand within 100 m of their real places (the furthest, ${named[far.indexOf(Math.max(...far))].name}, ${Math.max(...far)} m)`, named.map((b, i) => b.name + ' (' + far[i] + ' m)').join(', '));
}
// ---------------------------------------------------------------- the water
{
	const banks = plan.walls.filter((w) => w.kind === 'bank'), rails = plan.walls.filter((w) => w.kind === 'rail');
	const crossings = R.edges.filter((e) => { for (let s = 0; s <= e.len; s += 4) { const P = RD.pointAt(R, e.i, s); if (riverDist(P.x, P.z) < 2) return true; } return false; });
	A(banks.length === 0 && plan.walls.every((w) => w.kind === 'rail'), 'nothing stands along the river: a car driven at the water goes in (owner, 2026-12-04)', J([banks.length, plan.walls.length]));
	A(crossings.length >= 4 && rails.length > 40 && rails.every((w) => waterEdge(w.x, w.z) < 12), `${crossings.length} stretches of road cross the water, with ${rails.length} lengths of rail along them`);
	// where the water is (water.js): the river, but not a road's deck across it; and how a car goes down in it
	const WT = await imp('b333ps/js/water.js'), river = WT.makeWater(R, CITY.SIDEWALK);
	let mid = null; for (const line of R.rivers) for (let k = 1; k < line.length && !mid; k++) { const x = (line[k - 1][0] + line[k][0]) / 2, z = (line[k - 1][1] + line[k][1]) / 2, n = RD.nearest(R, x, z, 60); if (!n || n.d > 40) mid = { x, z }; }
	const deck = crossings.map((e) => { for (let s = 0; s <= e.len; s += 1) { const P = RD.pointAt(R, e.i, s); if (riverDist(P.x, P.z) < 1) return P; } return null; }).filter(Boolean);
	A(mid && river.wet(mid.x, mid.z) && !river.dryLand(mid.x, mid.z) && river.dist(mid.x, mid.z) < 0.01 && deck.length >= 4 && deck.every((P) => !river.wet(P.x, P.z) && !river.wet(P.x - P.dz * (R.edges[0].w / 2), P.z + P.dx * (R.edges[0].w / 2))), 'the middle of the river is water; the deck of every road that crosses it is not', J([mid, deck.length]));
	A(!river.wet(plan.start.x, plan.start.z) && river.dryLand(plan.start.x, plan.start.z) && plan.buildings.every((b) => !river.wet(b.x, b.z)), 'the start, and every building, is on dry land');
	{ const s = { x: 10, y: 0.6, z: 20, yaw: 0, vx: 0, vz: 8 }, a = WT.sinkAt(s, 0), h = WT.sinkAt(s, WT.WATER.SINK / 2), z = WT.sinkAt(s, WT.WATER.SINK), past = WT.sinkAt(s, 99);
	  A(a.y === 0.6 && a.z === 20 && !a.done && h.y < a.y && h.y > z.y && h.pitch > 0.3 && z.done && Math.abs(z.y - (0.6 - WT.WATER.DEPTH)) < 1e-9 && z.y < -1.6 && z.z > 20 && z.z < 20 + 8 * WT.WATER.DRIFT + 1e-9 && z.x === 10 && past.y === z.y, 'a car that goes in drifts on a little, tips its nose down and goes under: its roof is well below the surface when it is fished out', J([a, h, z])); }
}
// ---------------------------------------------------------------- the stops
{
	const M = plan.marks; let onStreet = 0, hops = [];
	for (const m of M) { const n = RD.nearest(R, m.x, m.z, 20); if (n && n.d < R.edges[n.e].w / 2) onStreet++; }
	for (let i = 1; i < M.length; i++) hops.push(Math.hypot(M[i].x - M[i - 1].x, M[i].z - M[i - 1].z));
	A(M.length === 12 && onStreet === 12 && Math.min(...hops) > 180 && Math.max(...hops) < 620, `12 stops, each on a street, ${Math.round(Math.min(...hops))} to ${Math.round(Math.max(...hops))} m from the one before`, J([onStreet, hops.map(Math.round)]));
	const crow = Math.hypot(M[0].x - plan.start.x, M[0].z - plan.start.z), par = CM.parOf(R, plan.start, M[0]);
	A(par > 6 + crow / 15 - 0.01 && par < 6 + crow * 3 / 15, `par is by the road: ${par.toFixed(1)} s to the first stop, ${Math.round(crow)} m away as the crow flies`);
	const s = RD.nearest(R, plan.start.x, plan.start.z, 10);
	A(s && R.edges[s.e].name === 'Main Street' && s.d < R.edges[s.e].w / 2 && Math.hypot(plan.start.x, plan.start.z) < 250, 'the car begins on Main Street, in the middle of town', J([s && R.edges[s.e].name, plan.start]));
}
// ---------------------------------------------------------------- driving it
{
	const fresh = (at) => { const world = C.makeWorld(Rapier), n = CM.buildCity(Rapier, world, R, plan), car = C.makeCar(Rapier, world, { ...at, y: 0.9 }); return { world, car, n }; };
	const run = (o, k, input) => { for (let i = 0; i < k; i++) { o.car.step(typeof input === 'function' ? input(i) : input); o.world.step(); } };
	const o = fresh(plan.start); run(o, 40, {});
	A(o.n > 4 + plan.buildings.length + plan.walls.length && o.car.st.grounded === 4 && Math.abs(o.car.speed) < 0.2, `the city is ${o.n} solid things (the ground in tiles, the map's edge, every building, bank and rail), and the car sits on Main Street`);
	// on foot: Beeps walks the city's ground level. (On one slab the size of the city he sank 20 cm into it as he walked.)
	{
		const world = C.makeWorld(Rapier); CM.buildCity(Rapier, world, R, plan);
		const w = W.makeWalker(Rapier, world); w.put(plan.start.x, plan.start.z, plan.start.yaw);
		let low = 0, high = 0; for (let t = 0; t < 600; t++) { w.step({ gas: 1, steer: Math.sin(t / 45) * 0.5 }); world.step(); low = Math.min(low, w.y); high = Math.max(high, w.y); }
		A(low > -0.06 && high < 0.3 && w.grounded, `Beeps, walked about for ten seconds, keeps his feet on the ground (between ${(low * 100).toFixed(0)} and ${(high * 100).toFixed(0)} cm of it)`, J([low, high]));
	}
	// (owner, 2026-12-03: "Why does he still control like a car outside the car") pushed a way, he goes that way as the
	// camera sees it: to its left is to its left, not a turn on the spot; and towards the camera he comes back
	{
		const world = C.makeWorld(Rapier); CM.buildCity(Rapier, world, R, plan);
		const go = (x, y) => { const w = W.makeWalker(Rapier, world); w.put(plan.start.x, plan.start.z, plan.start.yaw); const cam = plan.start.yaw; for (let t = 0; t < 60; t++) { w.step({ move: { x, y, cam } }); world.step(); } const dx = w.x - plan.start.x, dz = w.z - plan.start.z; w.away(); return { fwd: dx * Math.sin(cam) + dz * Math.cos(cam), right: -dx * Math.cos(cam) + dz * Math.sin(cam) }; };
		const up = go(0, 1), left = go(-1, 0), back = go(0, -1), still = go(0, 0), soft = go(0, 0.5);
		A(up.fwd > 4 && Math.abs(up.right) < 0.3, 'on foot, pushed up, Beeps jogs away from the camera', J(up));
		A(left.right < -2.5 && Math.abs(left.fwd) < 1.5, 'pushed left, he goes left (' + (-left.right).toFixed(1) + ' m in a second), not round on the spot', J(left));
		A(back.fwd < -2.5, 'pushed down, he comes back towards the camera at a jog', J(back));
		A(Math.hypot(still.fwd, still.right) < 0.05 && soft.fwd > 1.5 && soft.fwd < up.fwd - 1, 'not pushed, he stands; pushed half way, he walks slower', J([still, soft]));
	}
	// down the street: steering to keep to the road's middle, it gets up to speed (nothing is in the way)
	const follow = () => { const p = o.car.pose(), n = RD.nearest(R, p.x, p.z, 40), h = o.car.heading(); if (!n) return 0; const fwd = Math.sin(h) * n.dx + Math.cos(h) * n.dz >= 0 ? 1 : -1, want = Math.atan2(n.dx * fwd, n.dz * fwd) + Math.max(-0.5, Math.min(0.5, -n.side * fwd * n.d * 0.06)); let d = want - h; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.max(-1, Math.min(1, -d * 2.2)); };
	let top = 0; const from = o.car.pose();
	run(o, 300, () => { top = Math.max(top, o.car.speed); return { gas: 0.7, steer: follow() }; });
	const went = Math.hypot(o.car.pose().x - from.x, o.car.pose().z - from.z);
	A(top > 15 && went > 45, `driven down the street for 5 s it reaches ${Math.round(top * 2.237)} mph and is ${Math.round(went)} m on: the road is clear`, J([top, went]));
	// a building is solid
	const b = plan.buildings.find((q) => q.kind === 'shop'), front = { x: b.x - Math.sin(b.yaw) * (b.hz + 9), z: b.z - Math.cos(b.yaw) * (b.hz + 9), yaw: b.yaw };
	const w = fresh(front); run(w, 20, {}); run(w, 200, { gas: 1 });
	const p = w.car.pose(), local = (p.x - b.x) * Math.sin(b.yaw) + (p.z - b.z) * Math.cos(b.yaw);
	A(local < -b.hz && Math.abs(w.car.speed) < 3, 'driven at a shop\'s front, the car is stopped by it', J([local, b.hz, w.car.speed]));
	// the river: off the road it is driven straight into (nothing stops it); on a bridge it is crossed
	const WT2 = await imp('b333ps/js/water.js'), river2 = WT2.makeWater(R, CITY.SIDEWALK);
	let side = null; for (const line of R.rivers) for (let k = 1; k < line.length && !side; k++) { const x0 = line[k - 1][0], z0 = line[k - 1][1], x1 = line[k][0], z1 = line[k][1], len = Math.hypot(x1 - x0, z1 - z0) || 1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, n = RD.nearest(R, mx, mz, 80), wide = Math.max(line[k - 1][2], line[k][2]) + 10, bx = mx - (z1 - z0) / len * wide, bz = mz + (x1 - x0) / len * wide; if ((!n || n.d > 60) && !plan.buildings.some((b) => Math.hypot(b.x - bx, b.z - bz) < 25)) side = { x: bx, z: bz, yaw: Math.atan2(mx - bx, mz - bz) }; }
	const v = fresh(side); run(v, 20, {}); let wetAt = -1; for (let k = 0; k < 300 && wetAt < 0; k++) { run(v, 1, { gas: 1 }); const q = v.car.pose(); if (v.car.st.grounded >= 1 && river2.wet(q.x, q.z)) wetAt = k; }
	A(wetAt > 0 && waterEdge(v.car.pose().x, v.car.pose().z) < 0, 'driven at the river from its bank, nothing stops the car: it is in the water after ' + wetAt + ' ticks', J([wetAt, riverDist(v.car.pose().x, v.car.pose().z)]));
	const bridge = R.edges.filter((e) => e.cls >= 1 && e.cls <= 3).map((e) => { let at = -1; for (let s = 0; s <= e.len; s += 2) { const P = RD.pointAt(R, e.i, s); if (riverDist(P.x, P.z) < 1.5) { at = s; break; } } return { e, at }; }).filter((q) => q.at > 28 && q.at < q.e.len - 28)[0];
	const B0 = RD.pointAt(R, bridge.e.i, bridge.at - 26), over = fresh({ x: B0.x, z: B0.z, yaw: Math.atan2(B0.dx, B0.dz) });
	const side0 = Math.sign((B0.x - RD.pointAt(R, bridge.e.i, bridge.at).x) * B0.dx + (B0.z - RD.pointAt(R, bridge.e.i, bridge.at).z) * B0.dz);
	Object.assign(o, over); run(over, 20, {}); let crossed = false;
	for (let i = 0; i < 300 && !crossed; i++) { const q = over.car.pose(), n = RD.nearest(R, q.x, q.z, 40), h = over.car.heading(), fwd = Math.sin(h) * n.dx + Math.cos(h) * n.dz >= 0 ? 1 : -1; let d = Math.atan2(n.dx * fwd, n.dz * fwd) + Math.max(-0.5, Math.min(0.5, -n.side * fwd * n.d * 0.06)) - h; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; over.car.step({ gas: 0.6, steer: Math.max(-1, Math.min(1, -d * 2.2)) }); over.world.step(); const mid = RD.pointAt(R, bridge.e.i, bridge.at), sNow = Math.sign((q.x - mid.x) * B0.dx + (q.z - mid.z) * B0.dz); if (sNow !== side0 && riverDist(q.x, q.z) > CITY.RIVER_HALF + 4) crossed = true; }
	A(crossed, `on ${bridge.e.name || 'a bridge'} the car drives over the water to the other side`);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
