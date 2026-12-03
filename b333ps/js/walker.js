// b333ps/js/walker.js — Beeps on foot: the body that walks. (Plans/B333PS_SIMULATOR_PLAN.md section 5, stage 2)
// No DOM, no three.js: shell.js puts the model (beeps.js) where this says, and a node test walks it.
//
// On foot he goes the way the stick is pushed, as seen by the camera behind him (the owner, 2026-12-03: he is not a
// car): step({ move: { x, y, cam } }), x right, y away from the camera, cam the camera's yaw. He turns to face that
// way and jogs. (Without move, the first controls still work, for a caller that has no camera:
//   steer    turns him            gas    walks forward (a jog)            brake    backs up, slowly)
// He is a solid capsule that goes where he is put (Rapier's character controller): walls, cars and buildings stop
// him, a kerb or a low step he walks up, and he falls to the ground if there is none under him.
//
//   const w = makeWalker(Rapier, world);
//   w.put(x, z, yaw)        he is here now, standing (and solid)          w.away()    he is nowhere (in the car)
//   w.step({ steer, gas, brake })     once a tick (1/60 s), before world.step()
//   w.pose() -> { x, y, z, yaw }  (y: his feet)      w.moving (m/s, + forward)      w.out (is he on foot?)
const DT = 1 / 60;
export const WALK = Object.freeze({ SPEED: 5.4, BACK: 2.2, TURN: 2.9, R: 0.33, HALF: 0.52, GRAV: 22, STEP: 0.38, FACE: 11, DEAD: 0.18 });

export function makeWalker(Rapier, world) {
	const mid = WALK.HALF + WALK.R;   // the capsule's middle above his feet
	const body = world.createRigidBody(Rapier.RigidBodyDesc.kinematicPositionBased().setTranslation(0, -50, 0));
	const collider = world.createCollider(Rapier.ColliderDesc.capsule(WALK.HALF, WALK.R).setFriction(0.3), body);
	const ctl = world.createCharacterController(0.03);
	ctl.enableAutostep(WALK.STEP, 0.2, true); ctl.enableSnapToGround(0.3); ctl.setSlideEnabled(true);
	body.setEnabled(false);
	const w = {
		body, collider, x: 0, y: 0, z: 0, yaw: 0, vy: 0, moving: 0, out: false, grounded: true,
		put(x, z, yaw = 0, y = 0.05) { w.x = x; w.y = y; w.z = z; w.yaw = yaw; w.vy = 0; w.moving = 0; w.out = true; body.setEnabled(true); body.setTranslation({ x, y: y + mid, z }, true); },
		away() { w.out = false; w.moving = 0; body.setEnabled(false); body.setTranslation({ x: w.x, y: -50, z: w.z }, true); },
		pose() { return { x: w.x, y: w.y, z: w.z, yaw: w.yaw }; },
		step(input = {}) {
			if (!w.out) return;
			const steer = Math.max(-1, Math.min(1, +input.steer || 0)), gas = Math.max(0, Math.min(1, +input.gas || 0)), brake = Math.max(0, Math.min(1, +input.brake || 0));
			let speed;
			const mv = input.move;
			if (mv && Number.isFinite(mv.cam)) {
				const mx = +mv.x || 0, my = +mv.y || 0, push = Math.min(1, Math.hypot(mx, my));
				speed = 0;
				if (push > WALK.DEAD) {
					// (right of the camera is yaw going down, as the car's steering is)
					let d = mv.cam - Math.atan2(mx, my) - w.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
					const turn = WALK.FACE * DT; w.yaw += Math.max(-turn, Math.min(turn, d));
					speed = push * WALK.SPEED * Math.max(0, Math.cos(d));   // (he does not slide sideways while he is still turning)
				}
			} else {
				w.yaw -= steer * WALK.TURN * DT;   // (as the car: right on the stick turns him right, which is yaw going down)
				speed = gas * WALK.SPEED - brake * WALK.BACK;
			}
			w.vy = w.grounded ? -2 : w.vy - WALK.GRAV * DT;
			ctl.computeColliderMovement(collider, { x: Math.sin(w.yaw) * speed * DT, y: w.vy * DT, z: Math.cos(w.yaw) * speed * DT });
			const m = ctl.computedMovement();
			w.grounded = ctl.computedGrounded();
			w.moving = (m.x * Math.sin(w.yaw) + m.z * Math.cos(w.yaw)) / DT;
			w.x += m.x; w.y += m.y; w.z += m.z;
			if (w.y < -20) { w.y = 0.05; w.vy = 0; }   // (never lost under the world)
			body.setNextKinematicTranslation({ x: w.x, y: w.y + mid, z: w.z });
		},
	};
	return w;
}

/** A place beside a car for him to stand when he gets out: the driver's side (the car's left), or the other if that is blocked. */
export function besideCar(Rapier, world, car, free) {
	const p = car.body.translation(), h = car.heading();
	for (const side of [1, -1]) {
		// (the car's left is its own +X: (cos h, -sin h) on the ground)
		const x = p.x + Math.cos(h) * 1.75 * side, z = p.z - Math.sin(h) * 1.75 * side;
		if (!free || free(x, z)) return { x, z, yaw: h };
	}
	return { x: p.x + Math.cos(h) * 1.75, z: p.z - Math.sin(h) * 1.75, yaw: h };
}
