// b333ps/js/car.js — the car: arcade driving on Rapier's ray-cast vehicle. (Plans/B333PS_SIMULATOR_PLAN.md section 4)
//
// Crazy Taxi's kind of car: high grip, quick steering, instant reverse, no damage, and two skill moves.
//   DRIFT     hold Drift while turning at speed: the back steps out and the car turns tighter. The longer the
//             slide, the more is stored; let go and it is spent as a BOOST. Held with no gas, it is also the way to
//             stop dead on a mark.
//   LAUNCH    stand still, hold Brake and Gas together to rev; let go of the brake and the car leaps away.
// No DOM, no three.js: the page (lot.js) draws what this says, and a node test drives it.
//
//   const world = makeWorld(R);                       R: the Rapier module (vendor/rapier.mjs), after R.init()
//   const car = makeCar(R, world, { x, y, z, yaw }, tune);
//   each 1/60 s:  car.step({ steer: -1..1 (right is +), gas: 0..1, brake: 0..1, drift: bool });  world.step();
//   car.pose() -> { x, y, z, qx, qy, qz, qw }   car.speed (m/s, forward +)   car.wheels() -> [{ x, y, z, spin, steer }]
//   car.st: { drift, charge, boost, rev, air, grounded, slip, ... }   car.events -> what happened this tick
//
// Axes: Y up, the car's nose along its own +Z, its right side along -X (so axle = -X).
export const DT = 1 / 60;

/** A car's numbers on a wet road (sky.js): the tyres hold `k` of what they do in the dry, so it turns wider, and its
 *  brakes bite less, so it stops longer. Measured in b333ps_law_test. */
export const wetTune = (T, k) => (k === 1 ? T : { ...T, grip: T.grip * k, gripRearDrift: T.gripRearDrift * k, brake: T.brake * Math.sqrt(k) });

/** Every number that decides how the car feels. The page's panel edits a copy of these. */
export const TUNE = Object.freeze({
	gravity: 26,            // m/s^2: heavier than the world's 9.8, so jumps are short and the car feels planted
	mass: 900,              // kg
	// the body: half sizes (m), and how far below the middle its weight sits (low = hard to roll)
	hx: 0.85, hy: 0.32, hz: 1.9, low: 0.55,
	// wheels
	radius: 0.36, rest: 0.34, travel: 0.28, track: 0.82, base: 1.28,
	stiffness: 34, compression: 3.4, relaxation: 4.6, maxForce: 40000,
	grip: 2.2,              // tyre grip (friction slip): how hard a tyre can push before it slides
	gripRearDrift: 1.0,     // the back tyres' grip while drifting
	sideGrip: 1.0,          // how firmly a tyre resists sliding sideways (side friction stiffness)
	// going
	top: 38,                // m/s (about 85 mph)
	reverseTop: 14,
	engine: 9500,           // N at a standstill, fading to nothing at top speed
	brake: 90,              // brake impulse per wheel
	coast: 14,              // the drag with no pedal down
	// steering: degrees at a crawl and at top speed, and how fast the wheels turn to it (per tick, 0..1)
	steerLow: 34, steerHigh: 3.5, steerRate: 0.28,
	// drift
	driftMin: 9,            // m/s: slower than this there is no drift
	driftTurn: 1.5,         // rad/s: how fast a drift turns the car at full stick
	driftGain: 0.25,        // how firmly it is held to that (the part of the gap closed each tick)
	driftSlipMax: 0.55,     // rad: the most the nose may point away from where the car is going
	driftPush: 13,          // m/s^2 along the way it is going, with the gas down: what keeps a slide from dying
	driftKeep: 1,           // how much engine a drift keeps
	chargeMax: 1.6,         // s of sliding that fill the boost
	chargeMin: 0.35,        // s of sliding before letting go gives anything
	// boost (from a drift let go, or a launch)
	boostTime: 1.5,         // s, for a full charge
	boostForce: 6000,       // N on top of the engine
	boostTop: 1.28,         // the top speed while boosting, as a multiple
	boostKick: 2.5,         // m/s added at once
	revMin: 0.45,           // s of Brake + Gas at a standstill that make a launch
	// staying upright
	down: 0.9,              // downforce: N per (m/s)^2
	rollDamp: 0.86,         // each tick on the ground, roll and pitch spin is multiplied by this
	airLevel: 5.5,          // in the air, how hard it is pulled level
	airYaw: 1.6,            // in the air, how much steering turns it (rad/s^2)
	flipAfter: 1.2,         // s on its side or roof before it is set back on its wheels
});

export function makeWorld(R, tune = TUNE) {
	const world = new R.World({ x: 0, y: -tune.gravity, z: 0 });
	world.timestep = DT;
	return world;
}

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, k) => a + (b - a) * k;
/** A vector turned by a quaternion. */
function turn(q, x, y, z) {
	const ix = q.w * x + q.y * z - q.z * y, iy = q.w * y + q.z * x - q.x * z, iz = q.w * z + q.x * y - q.y * x, iw = -q.x * x - q.y * y - q.z * z;
	return { x: ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y, y: iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z, z: iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x };
}
const yawQuat = (yaw) => ({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) });

export function makeCar(R, world, at = {}, tuneIn = TUNE) {
	let T = { ...tuneIn };
	const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(at.x || 0, at.y === undefined ? 1.2 : at.y, at.z || 0).setRotation(yawQuat(at.yaw || 0)).setCanSleep(false).setCcdEnabled(true));
	// (the shape weighs nothing: the weight is set by hand, low, so the car does not roll over in a turn)
	const makeHull = () => world.createCollider(R.ColliderDesc.cuboid(T.hx, T.hy, T.hz).setDensity(0).setFriction(0.25).setRestitution(0.15), body);
	let hull = makeHull();
	const setMass = () => {
		const ix = T.mass * ((2 * T.hy) ** 2 + (2 * T.hz) ** 2) / 12, iy = T.mass * ((2 * T.hx) ** 2 + (2 * T.hz) ** 2) / 12, iz = T.mass * ((2 * T.hx) ** 2 + (2 * T.hy) ** 2) / 12;
		body.setAdditionalMassProperties(T.mass, { x: 0, y: -T.low, z: 0 }, { x: ix * 1.6, y: iy, z: iz * 2.2 }, { x: 0, y: 0, z: 0, w: 1 }, true);
	};
	setMass();
	const ctl = world.createVehicleController(body);
	ctl.indexUpAxis = 1; ctl.setIndexForwardAxis = 2;
	const WHEELS = [[1, 1], [-1, 1], [1, -1], [-1, -1]];   // [side (+ is the car's left, +X), end (+ front)]: front left, front right, rear left, rear right
	const wheelAt = (i) => ({ x: WHEELS[i][0] * T.track, y: -T.hy + 0.08, z: WHEELS[i][1] * T.base });
	for (let i = 0; i < 4; i++) ctl.addWheel(wheelAt(i), { x: 0, y: -1, z: 0 }, { x: -1, y: 0, z: 0 }, T.rest, T.radius);
	const setWheels = () => {
		for (let i = 0; i < 4; i++) {
			ctl.setWheelRadius(i, T.radius); ctl.setWheelSuspensionRestLength(i, T.rest); ctl.setWheelMaxSuspensionTravel(i, T.travel);
			ctl.setWheelSuspensionStiffness(i, T.stiffness); ctl.setWheelSuspensionCompression(i, T.compression); ctl.setWheelSuspensionRelaxation(i, T.relaxation);
			ctl.setWheelMaxSuspensionForce(i, T.maxForce); ctl.setWheelFrictionSlip(i, T.grip); ctl.setWheelSideFrictionStiffness(i, T.sideGrip);
		}
	};
	setWheels();

	const st = { steer: 0, drift: false, charge: 0, boost: 0, boostOf: 0, rev: 0, air: 0, grounded: 4, slip: 0, over: 0, driftFor: 0, wasBrake: false, t: 0 };
	const car = {
		body, ctl, get hull() { return hull; }, st, speed: 0, events: [],
		get tune() { return T; },
		/** New numbers for how it feels (the page's panel). */
		retune(next) {
			const was = T; T = { ...T, ...next };
			// (another vehicle is another size: its shell is made again, and its wheels moved to its corners)
			if (T.hx !== was.hx || T.hy !== was.hy || T.hz !== was.hz) { world.removeCollider(hull, false); hull = makeHull(); }
			if (T.track !== was.track || T.base !== was.base || T.hy !== was.hy) for (let i = 0; i < 4; i++) ctl.setWheelChassisConnectionPointCs(i, wheelAt(i));
			setMass(); setWheels();
		},
		pose() { const p = body.translation(), q = body.rotation(); return { x: p.x, y: p.y, z: p.z, qx: q.x, qy: q.y, qz: q.z, qw: q.w }; },
		/** Where it faces along the ground (radians; 0 is +Z, turning right goes down). */
		heading() { const f = turn(body.rotation(), 0, 0, 1); return Math.atan2(f.x, f.z); },
		/** The four wheels, for drawing: where each hub is (world), how far it has rolled and how it is steered. */
		wheels() {
			const q = body.rotation(), p = body.translation(), out = [];
			for (let i = 0; i < 4; i++) {
				const c = ctl.wheelChassisConnectionPointCs(i), len = ctl.wheelSuspensionLength(i), w = turn(q, c.x, c.y - (len == null ? T.rest : len), c.z);
				out.push({ x: p.x + w.x, y: p.y + w.y, z: p.z + w.z, spin: ctl.wheelRotation(i) || 0, steer: i < 2 ? st.steer : 0, ground: ctl.wheelIsInContact(i) });
			}
			return out;
		},
		/** Puts it down somewhere, still. */
		place(x, y, z, yaw = 0) { body.setTranslation({ x, y, z }, true); body.setRotation(yawQuat(yaw), true); body.setLinvel({ x: 0, y: 0, z: 0 }, true); body.setAngvel({ x: 0, y: 0, z: 0 }, true); Object.assign(st, { steer: 0, drift: false, charge: 0, boost: 0, rev: 0, over: 0, driftFor: 0 }); car.speed = 0; },
		/** One tick. Call world.step() after it. */
		step(input = {}) {
			const steerIn = clamp(+input.steer || 0, -1, 1), gas = clamp(+input.gas || 0, 0, 1), brake = clamp(+input.brake || 0, 0, 1), wantDrift = !!input.drift;
			const q = body.rotation(), v = body.linvel(), w = body.angvel();
			const fwd = turn(q, 0, 0, 1), up = turn(q, 0, 1, 0), side = turn(q, 1, 0, 0);
			const speed = v.x * fwd.x + v.y * fwd.y + v.z * fwd.z, lateral = v.x * side.x + v.y * side.y + v.z * side.z, abs = Math.abs(speed);
			let grounded = 0; for (let i = 0; i < 4; i++) if (ctl.wheelIsInContact(i)) grounded++;
			const m = T.mass;
			car.events = []; st.t++;
			car.speed = speed; st.grounded = grounded; st.slip = lateral;
			body.resetForces(true); body.resetTorques(true);

			// ---- steering: a lot at a crawl, a little at speed; the wheels take a moment to get there
			const k = clamp(abs / T.top, 0, 1), maxSteer = lerp(T.steerLow, T.steerHigh, Math.sqrt(k)) * Math.PI / 180;
			st.steer += (-steerIn * maxSteer - st.steer) * T.steerRate;   // (+steer turns the wheels to the car's left: right on the stick is -)

			// ---- the launch: Brake and Gas together at a standstill rev it; letting the brake go spends it
			const revving = grounded >= 3 && abs < 1.2 && gas > 0.5 && brake > 0.5;
			if (revving) st.rev = Math.min(T.revMin * 2, st.rev + DT);
			else { if (st.rev >= T.revMin && gas > 0.5 && brake < 0.5 && grounded >= 3) boost(1, 'launch'); st.rev = 0; }

			// ---- the drift
			const drifting = wantDrift && grounded >= 3 && Math.hypot(v.x, v.z) > T.driftMin && speed > 0;
			if (drifting) {
				if (!st.drift) car.events.push({ k: 'drift' });
				st.driftFor += DT;
				if (Math.abs(steerIn) > 0.25) st.charge = Math.min(T.chargeMax, st.charge + DT);
			} else if (st.drift) {
				// (a slide let go with the gas down snaps straight: all its speed goes the way the nose points, and then the boost)
				if (st.charge >= T.chargeMin && gas > 0.3) { const vh = Math.hypot(v.x, v.z), fh = Math.hypot(fwd.x, fwd.z) || 1; body.setLinvel({ x: fwd.x / fh * vh, y: v.y, z: fwd.z / fh * vh }, true); boost(st.charge / T.chargeMax, 'drift'); }
				car.events.push({ k: 'driftEnd', s: st.driftFor });
				st.charge = 0; st.driftFor = 0;
			} else if (!wantDrift) st.charge = 0;
			st.drift = drifting;

			// ---- going and stopping
			const boosting = st.boost > 0;
			if (boosting) st.boost = Math.max(0, st.boost - DT);
			const topNow = T.top * (boosting ? T.boostTop : 1);
			let engine = 0, brakeNow = 0;
			if (revving) brakeNow = T.brake;
			else {
				if (gas > 0) engine = gas * (speed < 0 ? T.engine * 1.6 : T.engine * Math.max(0, 1 - (speed / topNow) ** 2) * (drifting ? T.driftKeep : 1));
				if (boosting && speed < topNow) engine += T.boostForce;
				if (brake > 0) {
					if (speed > 1.5) brakeNow = brake * T.brake;                                             // forwards: the brakes
					else engine -= brake * T.engine * 0.9 * Math.max(0, 1 - (-speed / T.reverseTop) ** 2);   // stopped or backing: reverse, at once
				}
				if (!gas && !brake) brakeNow = T.coast;
				if (wantDrift && !gas && speed > 0) brakeNow = Math.max(brakeNow, T.brake * 0.8);          // Drift with no gas: the handbrake, to stop on a mark
			}
			// (over its top speed, after a boost or down a hill, the air slows it back)
			if (speed > topNow) { const drag = (speed - topNow) * m * 1.6; body.addForce({ x: -fwd.x * drag, y: 0, z: -fwd.z * drag }, true); }
			const rearGrip = drifting ? T.gripRearDrift : T.grip;
			for (let i = 0; i < 4; i++) {
				ctl.setWheelSteering(i, i < 2 ? st.steer : 0);
				ctl.setWheelEngineForce(i, engine / 4);
				ctl.setWheelBrake(i, brakeNow);
				ctl.setWheelFrictionSlip(i, i < 2 ? T.grip : rearGrip);
			}

			// ---- help staying on the road, and upright
			if (grounded >= 2) {
				body.addForce({ x: -up.x * T.down * speed * speed, y: -up.y * T.down * speed * speed, z: -up.z * T.down * speed * speed }, true);
				if (drifting) {
					// A drift is held, not fallen into: the car is turned at a set rate (more with more stick), the angle
					// between where it points and where it goes is kept under a limit (so it never spins), and with the gas
					// down it is pushed along the way it is going (so the slide costs a little speed, not all of it).
					// (its turning is SET, a part of the way each tick, not pushed at: the tyres would win a pushing match)
					const spin = w.x * up.x + w.y * up.y + w.z * up.z, to = spin + (-steerIn * T.driftTurn - spin) * T.driftGain;
					w.x += up.x * (to - spin); w.y += up.y * (to - spin); w.z += up.z * (to - spin);
					// (the way it is going is swung round after the nose, so the two are never further apart than the limit)
					const vh = Math.hypot(v.x, v.z) || 1, nose = Math.atan2(fwd.x, fwd.z);
					let off = Math.atan2(v.x, v.z) - nose; if (off > Math.PI) off -= 2 * Math.PI; if (off < -Math.PI) off += 2 * Math.PI;
					if (Math.abs(off) > T.driftSlipMax) { const aim = nose + Math.sign(off) * (T.driftSlipMax + (Math.abs(off) - T.driftSlipMax) * 0.7); body.setLinvel({ x: Math.sin(aim) * vh, y: v.y, z: Math.cos(aim) * vh }, true); }
					const push = vh < T.top ? m * T.driftPush * gas : 0;
					body.addForce({ x: v.x / vh * push, y: 0, z: v.z / vh * push }, true);
				}
				// (roll and pitch spin die away quickly; turning about its own up is left alone)
				const about = w.x * up.x + w.y * up.y + w.z * up.z, rx = w.x - up.x * about, ry = w.y - up.y * about, rz = w.z - up.z * about;
				body.setAngvel({ x: up.x * about + rx * T.rollDamp, y: up.y * about + ry * T.rollDamp, z: up.z * about + rz * T.rollDamp }, true);
				if (st.air > 0.35) car.events.push({ k: 'land', s: st.air });
				st.air = 0;
			} else {
				st.air += DT;
				if (grounded === 0) {
					// in the air it is pulled level (so it lands on its wheels), and the stick still turns it a little
					const tx = up.z * T.airLevel * m, tz = -up.x * T.airLevel * m;
					body.addTorque({ x: tx - w.x * m * 1.2, y: -steerIn * T.airYaw * m * 0.6, z: tz - w.z * m * 1.2 }, true);
				}
			}
			// on its side or its roof and going nowhere: back on its wheels
			if (up.y < 0.35 && abs < 4) { st.over += DT; if (st.over > T.flipAfter) { const p = body.translation(); car.place(p.x, p.y + 1.2, p.z, car.heading()); car.events.push({ k: 'righted' }); } } else st.over = 0;

			ctl.updateVehicle(DT);

			function boost(part, why) {
				st.boost = T.boostTime * clamp(part, 0.25, 1); st.boostOf = st.boost;
				body.applyImpulse({ x: fwd.x * T.boostKick * m * clamp(part, 0.4, 1), y: 0, z: fwd.z * T.boostKick * m * clamp(part, 0.4, 1) }, true);
				car.events.push({ k: 'boost', why, part });
			}
		},
	};
	return car;
}

/** A flat floor, and (optionally) walls round it: the least a car needs to be driven on. -> the floor's collider */
export function makeGround(R, world, half = 200, walls = true) {
	const floor = world.createCollider(R.ColliderDesc.cuboid(half, 0.5, half).setTranslation(0, -0.5, 0).setFriction(1));
	if (walls) for (const [x, z, hx, hz] of [[half, 0, 1, half], [-half, 0, 1, half], [0, half, half, 1], [0, -half, half, 1]]) world.createCollider(R.ColliderDesc.cuboid(hx, 3, hz).setTranslation(x, 3, z).setFriction(0.1).setRestitution(0.2));
	return floor;
}
/**
 * A ramp: a solid wedge `wide` across, rising `deg` degrees along its own +Z from where its low edge sits, `len`
 * long up the slope. Solid all the way down: a car that comes at it from behind or the side meets a wall, and can
 * not get underneath (a slab left a gap there, and a car driven into it was jammed for good).
 * -> its collider, with `.prism` = { x, z, yaw, run, wide, h } for whoever draws it
 */
export function makeRamp(R, world, x, z, yaw, len = 10, wide = 6, deg = 16) {
	const a = deg * Math.PI / 180, run = Math.cos(a) * len, h = Math.sin(a) * len, w = wide / 2;
	// in its own frame: the low edge on the ground at z = 0, the far end at z = run, as high as h
	const pts = new Float32Array([-w, 0, 0, w, 0, 0, -w, 0, run, w, 0, run, -w, h, run, w, h, run]);
	const collider = world.createCollider(R.ColliderDesc.convexHull(pts).setTranslation(x, 0, z).setRotation(yawQuat(yaw)).setFriction(1));
	collider.prism = { x, z, yaw, run, wide, h };
	return collider;
}
