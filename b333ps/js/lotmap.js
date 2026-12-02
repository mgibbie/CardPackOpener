// b333ps/js/lotmap.js — the test lot: what stands on it. Physics only (Rapier); lot.js draws what this returns, and a
// node test drives on it. (Plans/B333PS_SIMULATOR_PLAN.md stage 0)
//
//   const lot = makeLot(R, world) -> {
//     half,                       the lot is 2 * half metres a side, walled
//     solids: [{ collider, kind }]   what does not move: 'ramp' | 'block' | 'wall' (lot.js reads each one's size and place)
//     loose:  [{ body, kind, hx, hy, hz }]   what a car knocks about: 'cone' | 'crate'
//     marks:  [{ x, z }]          the places to stop on, in order: the lot's one game
//     start:  { x, z, yaw }
//   }
import { makeGround, makeRamp } from './car.js';

export const LOT = Object.freeze({ HALF: 150, MARK_R: 3.4 });

export function makeLot(R, world) {
	const solids = [], loose = [];
	makeGround(R, world, LOT.HALF, true);
	// ramps: [x, z, yaw, length, width, degrees]
	for (const [x, z, yaw, len, wide, deg] of [[0, 70, 0, 12, 8, 14], [-70, 10, Math.PI / 2, 12, 8, 18], [80, -30, Math.PI, 16, 10, 22], [20, -100, -Math.PI / 2, 10, 14, 10]])
		solids.push({ collider: makeRamp(R, world, x, z, yaw, len, wide, deg), kind: 'ramp' });
	// four blocks with streets between them: somewhere to practise corners and drifting round a building
	for (const bx of [-1, 1]) for (const bz of [-1, 1]) {
		const hx = 11, hz = 11, hy = 4 + ((bx + 2 * bz + 3) % 3) * 2, x = -80 + bx * 19, z = -80 + bz * 19;
		solids.push({ collider: world.createCollider(R.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, hy, z).setFriction(0.1).setRestitution(0.25)), kind: 'block' });
	}
	// a long kerb to slide along, and a pair of gate posts
	solids.push({ collider: world.createCollider(R.ColliderDesc.cuboid(30, 0.6, 0.6).setTranslation(70, 0.6, 70).setFriction(0.05)), kind: 'wall' });
	for (const dx of [-5, 5]) solids.push({ collider: world.createCollider(R.ColliderDesc.cuboid(0.5, 2, 0.5).setTranslation(100 + dx, 2, 20).setFriction(0.1)), kind: 'wall' });
	// a slalom of cones, and a stack of crates to go through
	for (let i = 0; i < 9; i++) {
		const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(-30 + (i % 2 ? 2.5 : -2.5), 0.45, -10 + i * 9).setLinearDamping(0.3).setAngularDamping(0.6));
		world.createCollider(R.ColliderDesc.cylinder(0.45, 0.28).setMass(4).setFriction(0.6), body);
		loose.push({ body, kind: 'cone', hx: 0.28, hy: 0.45, hz: 0.28 });
	}
	for (let i = 0; i < 12; i++) {
		const col = i % 4, row = Math.floor(i / 4), body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(40 + col * 1.25, 0.6 + row * 1.21, 110).setLinearDamping(0.2).setAngularDamping(0.4));
		world.createCollider(R.ColliderDesc.cuboid(0.6, 0.6, 0.6).setMass(12).setFriction(0.5), body);
		loose.push({ body, kind: 'crate', hx: 0.6, hy: 0.6, hz: 0.6 });
	}
	const marks = [{ x: 0, z: 40 }, { x: 60, z: 100 }, { x: 110, z: 20 }, { x: 60, z: -80 }, { x: -80, z: -80 }, { x: -110, z: 30 }, { x: -40, z: 110 }, { x: 0, z: 0 }];
	return { half: LOT.HALF, solids, loose, marks, start: { x: 0, z: -20, yaw: 0 } };
}

/**
 * The lot's one game: stop on each mark in turn, as a delivery will be. Speedy, Normal or Slow by how long it took
 * against the distance. Tips for style on the way (a drift, air) are added by the page.
 *   const run = makeRun(lot.marks, lot.start, parOf?);   run.tick(car) each tick -> null | { k: 'delivered', rating, secs, par, pay }
 */
export function makeRun(marks, start, parOf) {
	const run = { at: 0, ticks: 0, done: 0, from: { x: start.x, z: start.z } };
	run.mark = () => marks[run.at % marks.length];
	// (a place may say how long a Speedy stop may take: a city knows how far it is by road)
	run.par = () => { const m = run.mark(); return parOf ? parOf(run.from, m) : 4 + Math.hypot(m.x - run.from.x, m.z - run.from.z) / 16; };
	run.tick = (car) => {
		run.ticks++;
		const p = car.body.translation(), m = run.mark(), v = car.body.linvel();
		if (Math.hypot(p.x - m.x, p.z - m.z) > LOT.MARK_R || Math.hypot(v.x, v.z) > 0.6) return null;
		const secs = run.ticks / 60, par = run.par(), rating = secs <= par ? 'Speedy' : secs <= par * 1.5 ? 'Normal' : 'Slow', pay = rating === 'Speedy' ? 12 : rating === 'Normal' ? 8 : 5;
		run.from = { x: m.x, z: m.z }; run.at++; run.done++; run.ticks = 0;
		return { k: 'delivered', rating, secs, par, pay };
	};
	return run;
}
