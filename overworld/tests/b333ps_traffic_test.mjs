// b333ps_traffic_test.mjs — b333ps simulator, stage 1: the other cars (b333ps/js/traffic.js), on Pawtucket's real
// roads. Node only: the same rules and physics the page runs.
//   they keep to the road, on its right-hand side, at its pace; never the wrong way up a one-way street
//   they keep a gap behind the car in front, and never drive through each other
//   they turn at junctions and keep moving: nobody is stuck for good
//   they live near you: taken away far behind, brought in ahead and out of sight
//   one brakes for you when you are in its way, and is solid when you drive into it
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RD = await imp('b333ps/js/roads.js'), TR = await imp('b333ps/js/traffic.js'), C = await imp('b333ps/js/car.js'), CM = await imp('b333ps/js/citymap.js');
const Rapier = (await imp('b333ps/vendor/rapier.mjs')).default; await Rapier.init();
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, { TRAFFIC } = TR;
const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8')));
const plain = () => { const world = C.makeWorld(Rapier); C.makeGround(Rapier, world, 900, false); return world; };

// ---------------------------------------------------------------- a town of traffic, for a minute and a half
{
	const world = plain(), you = { x: 0, z: 0 }, T = TR.makeTraffic(Rapier, world, R, { count: 26, seed: 7 });
	T.fill(you);
	A(T.cars.length >= 22 && T.cars.every((c) => Math.hypot(c.x - you.x, c.z - you.z) >= 30 && Math.hypot(c.x - you.x, c.z - you.z) < TRAFFIC.FAR), `the streets are filled at once: ${T.cars.length} cars near you, none on top of you`);
	let offRoad = 0, wrongSide = 0, wrongWay = 0, touching = 0, samples = 0, tooFast = 0, minGap = Infinity, turned = 0, movedSum = 0, stuck = 0;
	const first = new Map(T.cars.map((c) => [c.id, { e: c.e, x: c.x, z: c.z }])), still = new Map();
	for (let t = 0; t < 5400; t++) {
		T.step(you); world.step();
		if (t % 20) continue;
		for (const c of T.cars) {
			samples++;
			const E = R.edges[c.e], n = RD.nearest(R, c.x, c.z, 40);
			if (!n || n.d > Math.max(...R.edges.map((e) => e.w)) / 2 + 1.2) offRoad++;
			if (c.rev && E.oneway) wrongWay++;
			if (c.v > Math.max(...TRAFFIC.PACE) + 0.01) tooFast++;
			// the right-hand side of its own street (looked at away from junctions, where it is turning)
			if (c.s > 12 && E.len - c.s > 12 && !E.oneway) { const P = RD.pointAt(R, c.e, c.rev ? E.len - c.s : c.s), dx = c.rev ? -P.dx : P.dx, dz = c.rev ? -P.dz : P.dz, right = (c.x - P.x) * -dz + (c.z - P.z) * dx; if (right < 0.5) wrongSide++; }
			still.set(c.id, c.v < 0.2 ? (still.get(c.id) || 0) + 1 : 0); if (still.get(c.id) === 90) stuck++;   // half a minute without moving
		}
		for (let i = 0; i < T.cars.length; i++) for (let k = i + 1; k < T.cars.length; k++) {
			const a = T.cars[i], b = T.cars[k], d = Math.hypot(a.x - b.x, a.z - b.z);
			if (a.e === b.e && a.rev === b.rev) minGap = Math.min(minGap, d);
			if (d < 1.6) touching++;
		}
	}
	for (const c of T.cars) { const f = first.get(c.id); if (f) { if (f.e !== c.e) turned++; movedSum += Math.hypot(c.x - f.x, c.z - f.z); } }
	A(offRoad === 0 && wrongWay === 0 && tooFast === 0, `for a minute and a half (${samples} looks): every car is on a road, none goes the wrong way up a one-way street, none is over the fastest road's pace`, J([offRoad, wrongWay, tooFast]));
	A(wrongSide === 0, 'on a two-way street each keeps to the right-hand side', String(wrongSide));
	A(minGap > 4.5 && touching === 0, `no car drives through another; the least room between two on the same street was ${minGap.toFixed(1)} m`, J([minGap, touching]));
	A(stuck === 0 && T.stats.spawned + T.cars.length > 26, `nobody is stuck for half a minute; cars came and went as they drove off (${T.stats.removed} taken away, ${T.stats.spawned} brought in)`, J([stuck, T.stats]));
	A(T.cars.length >= 20 && T.cars.every((c) => Math.hypot(c.x - you.x, c.z - you.z) <= TRAFFIC.FAR + 1), `there are still ${T.cars.length} of them, all within ${TRAFFIC.FAR} m of you`);
	A(turned >= 3 || T.stats.removed > 10, 'they turn onto other streets at junctions');
	// you move: the cars follow you across town
	const there = { x: 420, z: -380 };
	for (let t = 0; t < 1500; t++) { T.step(there); world.step(); }
	A(T.cars.length >= 18 && T.cars.every((c) => Math.hypot(c.x - there.x, c.z - there.z) <= TRAFFIC.FAR + 1) && T.cars.filter((c) => Math.hypot(c.x - there.x, c.z - there.z) < 60).length <= 6, 'you cross town: the cars left behind are taken away and new ones come in round you, none appearing close by', J([T.cars.length]));
	const again = TR.makeTraffic(Rapier, plain(), R, { count: 26, seed: 7 }); again.fill(you);
	const other = TR.makeTraffic(Rapier, plain(), R, { count: 26, seed: 8 }); other.fill(you);
	const sig = (X) => J(X.cars.map((c) => [c.e, c.rev, Math.round(c.s)]));
	const base = TR.makeTraffic(Rapier, plain(), R, { count: 26, seed: 7 }); base.fill(you);
	A(sig(again) === sig(base) && sig(other) !== sig(base), 'the same seed gives the same traffic; another seed, other traffic');
}
// ---------------------------------------------------------------- one car and you
{
	const E = R.edges.filter((e) => e.cls >= 1 && e.cls <= 3 && !e.oneway && e.len > 150).sort((a, b) => b.len - a.len)[0];
	const setup = () => { const world = plain(), T = TR.makeTraffic(Rapier, world, R, { count: 0 }); return { world, T }; };
	const put = (T, world, s) => { const c = { e: E.i, rev: false, s, v: TRAFFIC.PACE[E.cls], lane: E.w / 4, yaw: 0, tone: 0, wait: 0, id: 99 }; const P = RD.pointAt(R, E.i, s); c.x = P.x - P.dz * c.lane; c.z = P.z + P.dx * c.lane; c.yaw = Math.atan2(P.dx, P.dz); c.body = world.createRigidBody(Rapier.RigidBodyDesc.kinematicPositionBased().setTranslation(c.x, 0.87, c.z)); world.createCollider(Rapier.ColliderDesc.cuboid(...TRAFFIC.HALF), c.body); T.cars.push(c); return c; };
	// you, parked in its lane ahead: it stops short of you, and goes on when you have gone
	const a = setup(), car = put(a.T, a.world, 20), P = RD.pointAt(R, E.i, 75), you = { x: P.x - P.dz * E.w / 4, z: P.z + P.dx * E.w / 4 };
	let near = Infinity; for (let t = 0; t < 600; t++) { a.T.step(you); a.world.step(); near = Math.min(near, Math.hypot(car.x - you.x, car.z - you.z)); }
	A(car.v < 0.2 && near > 4.5 && near < 12 && car.blocked, `you are stopped in its lane: it brakes and waits ${near.toFixed(1)} m short of you`, J([car.v, near]));
	for (let t = 0; t < 240; t++) { a.T.step(null); a.world.step(); }
	A(car.v > TRAFFIC.PACE[E.cls] * 0.8, 'you get out of the way: it drives on');
	// you, beside its lane (on the other side of the street): it does not stop for you
	const b = setup(), car2 = put(b.T, b.world, 20), across = { x: P.x + P.dz * E.w / 4, z: P.z - P.dx * E.w / 4 };
	for (let t = 0; t < 420; t++) { b.T.step(across); b.world.step(); }
	A(car2.s > 75 + 10 && car2.v > TRAFFIC.PACE[E.cls] * 0.8, 'you are on the other side of the street: it goes by without slowing');
	// hit one and it crashes: knocked on the way you were going, spinning, then sitting in the road while the car
	// behind it queues; after a while it drives on (owner, 2026-12-01: "they crash and stop")
	{
		const k = setup(), front = put(k.T, k.world, 90), behind = put(k.T, k.world, 30); behind.id = 98;
		const S = RD.pointAt(R, E.i, 70), mine = C.makeCar(Rapier, k.world, { x: S.x - S.dz * E.w / 4, z: S.z + S.dx * E.w / 4, yaw: Math.atan2(S.dx, S.dz), y: 0.9 });
		const ev = [], yaw0 = front.yaw; let hitAt = null, through = false;
		const tick = (gas) => { mine.step({ gas }); const p = mine.body.translation(), v = mine.body.linvel(); k.T.step({ x: p.x, z: p.z, vx: v.x, vz: v.z }); k.world.step(); ev.push(...k.T.events); if (!hitAt && k.T.events.length) hitAt = { x: front.x, z: front.z, speed: mine.speed }; const q = mine.pose(); if (Math.hypot(q.x - front.x, q.z - front.z) < 1.2) through = true; };
		front.v = 6; behind.v = 0;
		for (let t = 0; t < 200 && !hitAt; t++) tick(1);
		for (let t = 0; t < 90; t++) tick(0);
		const slid = hitAt ? Math.hypot(front.x - hitAt.x, front.z - hitAt.z) : 0, spun = Math.abs(front.yaw - yaw0);
		A(ev.length === 1 && ev[0].k === 'crash' && ev[0].id === 99 && hitAt.speed > 8 && k.T.stats.crashes === 1, `driven into the back of a car at ${hitAt ? Math.round(hitAt.speed * 2.237) : 0} mph: one crash, said once`, J([ev, hitAt]));
		A(front.crash && slid > 1.5 && slid < 14 && spun > 0.5 && front.v === 0 && !through, `the car that was hit is knocked ${slid.toFixed(1)} m on, spun round, and sits there; yours did not go through it`, J([slid, spun, through]));
		const where = { x: front.x, z: front.z };
		for (let t = 0; t < 300; t++) { k.T.step(null); k.world.step(); }
		A(front.crash && Math.hypot(front.x - where.x, front.z - where.z) < 0.01 && behind.v < 3 && behind.s < front.s - 4 && behind.s > 60, 'five seconds on it has not moved, and the car behind it has pulled up behind it', J([behind.s, behind.v, front.s]));
		for (let t = 0; t < 60 * (TRAFFIC.WRECKED + 4); t++) { k.T.step(null); k.world.step(); }
		A(!front.crash && front.v > 3 && behind.v > 3, 'after a while it finds its lane again and drives on, and so does the queue');
		// a gentle touch is not a crash
		const g = setup(), slow = put(g.T, g.world, 90); slow.v = 0; const hold = slow.s;
		const S2 = RD.pointAt(R, E.i, 82), soft = C.makeCar(Rapier, g.world, { x: S2.x - S2.dz * E.w / 4, z: S2.z + S2.dx * E.w / 4, yaw: Math.atan2(S2.dx, S2.dz), y: 0.9 });
		for (let t = 0; t < 200; t++) { slow.v = 0; slow.s = hold; soft.step({ gas: soft.speed < 2.5 ? 0.4 : 0 }); const p = soft.body.translation(), v = soft.body.linvel(); g.T.step({ x: p.x, z: p.z, vx: v.x, vz: v.z }); g.world.step(); }
		A(g.T.stats.crashes === 0 && !slow.crash, 'nudging one at walking pace is not a crash');
	}
	// it is solid: your car, driven into the back of it, is stopped by it and does not go through
	const c = setup(), car3 = put(c.T, c.world, 80); car3.v = 0;
	const S = RD.pointAt(R, E.i, 62), mine = C.makeCar(Rapier, c.world, { x: S.x - S.dz * E.w / 4, z: S.z + S.dx * E.w / 4, yaw: Math.atan2(S.dx, S.dz), y: 0.9 });
	const hold = { e: car3.e, s: car3.s }; let closest = Infinity;
	for (let t = 0; t < 240; t++) { car3.v = 0; car3.s = hold.s; mine.step({ gas: 1 }); c.T.step(null); c.world.step(); const p = mine.pose(); closest = Math.min(closest, Math.hypot(p.x - car3.x, p.z - car3.z)); }
	const p = mine.pose(), along = (p.x - car3.x) * Math.sin(car3.yaw) + (p.z - car3.z) * Math.cos(car3.yaw);
	A(along < -2.5 && closest > 2.5 && Math.abs(mine.speed) < 6, `driven flat out into the back of a standing car, yours is stopped by it (${closest.toFixed(1)} m between their middles at the nearest)`, J([along, closest, mine.speed]));
}
// ---------------------------------------------------------------- in the city itself: with the buildings there, nothing drives through one
{
	const world = C.makeWorld(Rapier), plan = CM.planCity(R); CM.buildCity(Rapier, world, R, plan);
	const T = TR.makeTraffic(Rapier, world, R, { count: 26, seed: 3 }), you = { x: plan.start.x, z: plan.start.z }; T.fill(you);
	let inside = 0; const cell = new Map();
	for (const b of plan.buildings) { const k = Math.floor(b.x / 40) + ',' + Math.floor(b.z / 40); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(b); }
	for (let t = 0; t < 1800; t++) { T.step(you); world.step(); if (t % 30) continue; for (const c of T.cars) { const cx = Math.floor(c.x / 40), cz = Math.floor(c.z / 40); for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gz = cz - 1; gz <= cz + 1; gz++) for (const b of cell.get(gx + ',' + gz) || []) if (CM.overlaps({ x: c.x, z: c.z, yaw: c.yaw, hx: TRAFFIC.HALF[0], hz: TRAFFIC.HALF[2] }, b)) inside++; } }
	A(inside === 0 && T.cars.length >= 20, 'in the built city, half a minute of traffic: no car is ever inside a building', String(inside));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
