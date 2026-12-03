// b333ps/js/shell.js — the page a car is driven on: the controls, the camera, the dashboard, the panel that changes
// the car's numbers, and the loop. The test lot (lot.js) and the city (city.js) are both this, with a different PLACE.
// (Plans/B333PS_SIMULATOR_PLAN.md stages 0 and 1)
//
//   keyboard     arrows / WASD steer and pedal, Z or Space drift, X brake, C back to the start, Enter the panel
//   controller   left stick steers (as far as it is pushed), right trigger gas, left trigger brake, A drift, B brake,
//                X (top) back to the start, Start the panel
//   touch        a wheel under the left thumb, Drift / Brake / Gas under the right
//
// ON FOOT (stage 2). Stopped, V / Y (the left face button) / the Out button gets Beeps out of the car. He walks on the
// same controls: steer turns him, gas walks, brake backs up. Z / A / the button that was Drift is ACT: beside the car
// it gets him back in; anywhere else it is the place's to answer (place.act). The car waits with its handbrake on.
//
//   const page = await startDrive({ hook: '__b333psLot', makePlace });
//   makePlace({ THREE, R, world, scene, flat, tune, beeps, pop(text), spill(dollars), earn(dollars) }) -> a PLACE (it may be async):
//     start { x, z, yaw }        where the car begins, and is put back
//     marks? [{ x, z }]          the places to stop on, in turn (lotmap.js makeRun): the test lot's game. Without them:
//     target?() -> { x, z }|null    where the green mark is now          task?() -> text    the dashboard's line
//     done?() -> n                  how many orders are delivered
//     action?(action, info) -> handled     the place takes a button first (its phone)
//     modal?() -> bool              the place's own screen has the controls now: the car and Beeps get no input
//     style?(what, dollars) -> paid        a jump or a drift: what the place makes of it (else it is cash at once)
//     par?(from, mark) -> s      how long a Speedy stop may take (default: by the straight distance)
//     fog? [near, far]           how far the eye sees
//     frame?(pose, car)          once a frame, before drawing: what in the place moves
//     label?(pose) -> text       a line for the dashboard (a street's name)
//     act?(walker) -> text|''    Beeps pressed Act on foot, away from the car: what happened (said on the dashboard)
//     near?(walker) -> text|''   what Act would do here (the button's word), if anything
//     eye?() -> { x, z, yaw } | null    someone on foot the camera follows instead of the car (a watched player, walking)
//     hook? {}                   more for the page's test hook
//   VEHICLES (stage 5). makePlace is also given ride(vehicle): what is driven becomes that (garage.js: its `tune` laid
//   over the car's numbers, its `look` drawn). Called while the place is being made, it is what the page starts in.
//   On an open one (a skateboard, a bicycle, a moped) Beeps is seen riding.
// Everything drawn is made by code (plan section 7).
import * as THREE from '/battlecards/vendor/three.module.min.js';
import RAPIER from '../vendor/rapier.mjs';
import { startInput } from '/site/input.js';
import { sfx } from '/site/ui/sfx.js';
import { TUNE, DT, makeWorld, makeCar, wetTune } from './car.js';
import { LOT, makeRun } from './lotmap.js';
import { WALK, makeWalker, besideCar } from './walker.js';
import { makeBeeps } from './beeps.js';

const $ = (id) => document.getElementById(id);
const KEY = 'b333ps_lot_tune_v1';   // (the car's numbers are the car's: the lot and the city share them)
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } };

export async function startDrive({ hook, makePlace }) {
	await RAPIER.init();

	// ---------------------------------------------------------------- the numbers (yours, kept on this device)
	let mine = {};
	try { const j = JSON.parse(lsGet(KEY) || '{}'); for (const k of Object.keys(TUNE)) if (typeof j[k] === 'number' && Number.isFinite(j[k])) mine[k] = j[k]; } catch (e) { mine = {}; }
	// (the vehicle's own numbers lie over those: the hatchback has none, so it is the car as tuned)
	let rideTune = {}, skin = { kind: 'car', colour: '#c6cbd1', hood: '#16181b', own: true }, carRef = null, rideId = 'hatch';
	const tuneNow = () => ({ ...TUNE, ...mine, ...rideTune });
	// (the weather, sky.js: on a wet road the tyres hold less. It lies over whatever the numbers are, and is not one of them)
	let wet = 1;
	const tuneWet = () => wetTune(tuneNow(), wet);
	function setWet(m) { m = Number.isFinite(m) && m > 0 ? m : 1; if (m === wet) return; wet = m; if (carRef) carRef.retune(tuneWet()); }
	function setRide(v) {
		rideTune = { ...(v.tune || {}) }; skin = v.look || skin; rideId = v.id || rideId;
		if (!carRef) return;
		const p = carRef.body.translation(), yaw = carRef.heading();
		carRef.retune(tuneWet()); carRef.place(p.x, 0.9, p.z, yaw); buildRide();
	}

	// ---------------------------------------------------------------- the world, and what is drawn in any place
	const world = makeWorld(RAPIER, tuneNow());
	const canvas = $('b3-canvas');
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
	const scene = new THREE.Scene();
	scene.background = new THREE.Color('#8fd3ff');
	const camera = new THREE.PerspectiveCamera(62, 1, 0.3, 700);
	scene.add(new THREE.HemisphereLight('#ffffff', '#6b7a5a', 1.15));
	const sun = new THREE.DirectionalLight('#fff3d6', 1.5); sun.position.set(60, 120, 30); scene.add(sun);
	const flat = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });

	// (a place may say something on the dashboard, and take tips away: a crash spills them)
	const beeps = makeBeeps(THREE);
	let tips = 0;   // (the dollars on the dashboard. Before the place is made: a place with a save pays them in as it loads)
	const place = await makePlace({ THREE, R: RAPIER, world, scene, flat, tune: tuneNow, beeps, pop: (text, ms) => pop(text, ms), spill: (n) => { tips = Math.max(0, tips - n); }, earn: (n, quiet) => { tips = Math.max(0, tips + n); if (n > 0 && !quiet) sfx.coin(); }, sfx, ride: setRide, grip: setWet });
	const [fogNear, fogFar] = place.fog || [120, 420];
	scene.fog = new THREE.Fog('#8fd3ff', fogNear, fogFar);
	const car = makeCar(RAPIER, world, { x: place.start.x, z: place.start.z, yaw: place.start.yaw, y: 0.9 }, tuneWet());
	carRef = car;
	const run = place.marks ? makeRun(place.marks, place.start, place.par) : null;   // (a place with marks: the stop-on-the-mark game. One without says its own target and task)
	let paused = false;
	// Beeps: in the car (out of sight), or on foot beside it
	const walker = makeWalker(RAPIER, world);
	beeps.group.visible = false; scene.add(beeps.group);
	let mode = 'drive', actWas = false, walked = 0;
	const standing = new RAPIER.Capsule(WALK.HALF, WALK.R);
	const freeAt = (x, z) => world.intersectionWithShape({ x, y: WALK.HALF + WALK.R + 0.12, z }, { x: 0, y: 0, z: 0, w: 1 }, standing) === null;
	const nearCar = () => { const p = car.body.translation(); return Math.hypot(walker.x - p.x, walker.z - p.z) < 3.4; };
	function getOut() {
		if (mode !== 'drive') return false;
		if (Math.abs(car.speed) > 1.5) { pop('Stop the car first'); return false; }
		const at = besideCar(RAPIER, world, car, freeAt);
		walker.put(at.x, at.z, at.yaw); mode = 'foot'; beeps.group.visible = true; actWas = true; sfx.play('button'); letGo();
		return true;
	}
	function getIn() {
		if (mode !== 'foot' || !nearCar()) return false;
		walker.away(); mode = 'drive'; beeps.group.visible = false; camYaw = car.heading(); sfx.play('button'); letGo();
		return true;
	}
	// Stuck (a pedal down and going nowhere for a while): the car is put back where it was last driving freely.
	let free = { x: place.start.x, z: place.start.z, yaw: place.start.yaw }, stuckFor = 0, rescues = 0;

	// the mark to stop on: a ring on the ground and a beam of light; and the arrow over the car that points at it (Crazy Taxi's)
	const ring = new THREE.Mesh(new THREE.RingGeometry(LOT.MARK_R - 0.5, LOT.MARK_R, 40), new THREE.MeshBasicMaterial({ color: '#39ff88', transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
	ring.rotation.x = -Math.PI / 2; ring.position.y = 0.08; scene.add(ring);
	const beam = new THREE.Mesh(new THREE.CylinderGeometry(LOT.MARK_R - 0.3, LOT.MARK_R - 0.3, 60, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#39ff88', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, fog: false }));
	beam.position.y = 30; scene.add(beam);
	const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.5, 4), new THREE.MeshBasicMaterial({ color: '#39ff88' }));
	arrow.geometry.rotateX(Math.PI / 2); scene.add(arrow);

	// what is driven, from boxes: a small hatchback (and the other cars are it in another colour and size), or one of the open ones
	const carMesh = new THREE.Group(); scene.add(carMesh);
	function buildRide() {
		carMesh.clear(); carMesh.userData.parts = null; carMesh.scale.y = skin.low ? 0.82 : 1;
		const T = tuneNow(), body = flat(skin.colour), dark = flat('#1c2430'), glass = flat('#9fd8ff');
		const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); carMesh.add(m); return m; };
		const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
		if (skin.kind === 'board') { add(B(0.5, 0.05, 1.2), body, 0, 0, 0); add(B(0.42, 0.04, 0.1), dark, 0, -0.05, T.base); add(B(0.42, 0.04, 0.1), dark, 0, -0.05, -T.base); return; }
		if (skin.kind === 'bike') {
			add(B(0.07, 0.07, 1.25), body, 0, 0, 0); add(B(0.07, 0.5, 0.07), body, 0, 0.12, -0.3); add(B(0.22, 0.07, 0.34), dark, 0, 0.3, -0.32);          // the frame, the seat post, the saddle
			add(B(0.07, 0.75, 0.07), body, 0, 0.18, T.base - 0.05); add(B(0.6, 0.06, 0.06), dark, 0, 0.55, T.base - 0.05);                              // the fork, the handlebar
			add(B(0.4, 0.34, 0.34), flat('#2ecc71'), 0, 0.2, -T.base - 0.05);                                                                           // the delivery bag, on the rack
			return;
		}
		if (skin.kind === 'moped') {
			add(B(0.42, 0.3, 1.25), body, 0, -0.15, 0); add(B(0.4, 0.14, 0.6), dark, 0, 0.14, -0.32); add(B(0.46, 0.8, 0.1), body, 0, 0.2, T.base - 0.1);   // the body, the seat, the front shield
			add(B(0.62, 0.06, 0.06), dark, 0, 0.62, T.base - 0.12); add(B(0.2, 0.14, 0.06), new THREE.MeshBasicMaterial({ color: '#fff7c2' }), 0, 0.42, T.base - 0.04);
			add(B(0.46, 0.4, 0.4), flat('#2ecc71'), 0, 0.3, -T.base - 0.1);
			return;
		}
		if (skin.own) { buildOwn(T, body, B); return; }
		add(new THREE.BoxGeometry(T.hx * 2, 0.5, T.hz * 2), body, 0, -0.02, 0);                       // the tub
		add(new THREE.BoxGeometry(T.hx * 2 - 0.1, 0.3, T.hz * 2 - 0.5), body, 0, 0.36, -0.1);        // the shoulders
		add(new THREE.BoxGeometry(T.hx * 2 - 0.3, 0.55, 1.9), glass, 0, 0.78, -0.35);                 // the cabin's glass
		add(new THREE.BoxGeometry(T.hx * 2 - 0.24, 0.1, 2.0), body, 0, 1.1, -0.35);                   // the roof
		if (skin.hood) { const from = 0.62, to = T.hz - 0.36; add(new THREE.BoxGeometry(T.hx * 2 - 0.16, 0.05, to - from), flat(skin.hood), 0, 0.53, (from + to) / 2).userData.part = 'hood'; }   // a hood of another colour (Beeps's own car: silver, with a black one)
		add(new THREE.BoxGeometry(T.hx * 2 + 0.06, 0.16, 0.3), dark, 0, -0.2, T.hz - 0.05);           // bumpers
		add(new THREE.BoxGeometry(T.hx * 2 + 0.06, 0.16, 0.3), dark, 0, -0.2, -T.hz + 0.05);
		for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(0.36, 0.16, 0.08), new THREE.MeshBasicMaterial({ color: '#fff7c2' }), sx * 0.55, 0.08, T.hz + 0.01); add(new THREE.BoxGeometry(0.36, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: '#ff3b30' }), sx * 0.55, 0.12, -T.hz - 0.01); }
		add(new THREE.BoxGeometry(0.7, 0.42, 0.7), flat('#2ecc71'), 0, 1.36, -0.4);                   // the delivery bag on the roof
	}
	/** Beeps's own car (owner, 2026-12-03: "more like" his real one): a small, tall, egg-shaped silver hatchback. A short
	 *  black hood that slopes down to the nose and runs on up into a raked windscreen, a roof that ends in a lip over
	 *  an upright hatch, tall tail lights on the corners, bumpers in the body's colour, black mirrors and rub strips,
	 *  and silver hubcaps (the wheels: skin.own, in draw). Boxes still, some of them leaning: thirty of them, so
	 *  they are drawn as one mesh a colour (carMesh.userData.parts keeps what each was, for a test to read). */
	function buildOwn(T, body, B) {
		const made = [];
		const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); made.push(m); return m; };
		const W = T.hx * 2, hz = T.hz, black = flat(skin.hood || '#16181b'), trim = flat('#101215'), glass = flat('#7fb4d6'), lamp = (c) => new THREE.MeshBasicMaterial({ color: c });
		const lean = (m, a, part) => { m.rotation.x = a; if (part) m.userData.part = part; return m; };
		add(B(W, 0.5, hz * 2 - 0.16), body, 0, -0.02, 0);                                            // the tub
		add(B(W - 0.04, 0.3, 2.75), body, 0, 0.36, -0.475);                                           // the shoulders, back from the windscreen's foot
		const slope = Math.atan2(0.23, 1.04);
		lean(add(B(W, 0.14, 1.07), body, 0, 0.34, 1.32), slope, 'wings');                            // the front wings, falling to the nose
		lean(add(B(W - 0.2, 0.06, 1.05), black, 0, 0.43, 1.32), slope, 'hood');                      // the black hood on them
		for (const z of [hz - 0.05, -hz + 0.05]) add(B(W + 0.06, 0.22, 0.22), body, 0, -0.16, z).userData.part = 'bumper';   // bumpers, in the body's colour
		add(B(0.56, 0.05, 0.04), trim, 0, 0.13, hz - 0.02); add(B(1.0, 0.13, 0.04), trim, 0, -0.16, hz + 0.07);   // the slit of a grille, and the wide intake under it
		add(B(0.42, 0.1, 0.03), lamp('#f3f3ee'), 0, -0.17, -hz - 0.07);                              // the number plate
		// the cabin: glass all round, pillars in the body's colour, the windscreen leaning back and the hatch leaning in
		add(B(W - 0.3, 0.5, 1.75), glass, 0, 0.76, -0.55);
		add(B(W - 0.34, 0.26, 0.3), glass, 0, 0.64, 0.45);
		const rake = Math.atan2(0.52, 0.55);
		lean(add(B(W - 0.3, 0.05, 0.76), glass, 0, 0.76, 0.575), rake, 'windscreen');
		for (const sx of [-1, 1]) lean(add(B(0.07, 0.07, 0.78), body, sx * (T.hx - 0.14), 0.77, 0.575), rake, 'pillar');
		lean(add(B(W - 0.34, 0.05, 0.6), glass, 0, 0.785, -1.575), -Math.atan2(0.47, 0.35), 'hatch');
		for (const sx of [-1, 1]) {
			add(B(0.1, 0.52, 0.34), body, sx * (T.hx - 0.14), 0.76, -1.3);                            // the thick pillar at the back
			add(B(0.04, 0.5, 0.08), trim, sx * (T.hx - 0.14), 0.76, -0.45);                           // the post between the doors
			add(B(0.17, 0.1, 0.1), trim, sx * (T.hx + 0.07), 0.57, 0.5).userData.part = 'mirror';
			add(B(0.03, 0.06, 1.9), trim, sx * (T.hx + 0.005), 0.04, -0.3);                           // the rub strip along the doors
			add(B(0.34, 0.15, 0.32), lamp('#fff7c2'), sx * (T.hx - 0.22), 0.19, hz - 0.12).userData.part = 'headlight';   // big, on the corners, up beside the hood
			add(B(0.2, 0.42, 0.12), lamp('#ff3b30'), sx * (T.hx - 0.1), 0.46, -hz + 0.1).userData.part = 'taillight';       // tall, on the corners
		}
		add(B(W - 0.24, 0.08, 1.75), body, 0, 1.05, -0.55);                                           // the roof
		add(B(W - 0.4, 0.05, 0.22), body, 0, 1.04, -1.5).userData.part = 'lip';                      // and its lip over the hatch
		add(B(0.7, 0.42, 0.7), flat('#2ecc71'), 0, 1.3, -0.5);                                        // the delivery bag on the roof
		// one mesh a colour
		const by = new Map();
		for (const m of made) { const k = m.material.type + m.material.color.getHexString(); if (!by.has(k)) by.set(k, { mat: m.material, list: [] }); m.updateMatrix(); by.get(k).list.push(m.geometry.clone().applyMatrix4(m.matrix)); }
		for (const { mat, list } of by.values()) {
			const pos = [], nor = [], idx = []; let base = 0;
			for (const g of list) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (const i of g.index.array) idx.push(i + base); base += g.attributes.position.count; g.dispose(); }
			const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
			carMesh.add(new THREE.Mesh(g, mat));
		}
		carMesh.userData.parts = made.map((m) => ({ part: m.userData.part || '', c: '#' + m.material.color.getHexString(), rx: m.rotation.x, x: m.position.x, y: m.position.y, z: m.position.z, w: m.geometry.parameters.width, h: m.geometry.parameters.height, d: m.geometry.parameters.depth }));
		for (const m of made) m.geometry.dispose();
	}
	buildRide();
	const wheelGeo = new THREE.CylinderGeometry(1, 1, 0.3, 14); wheelGeo.rotateZ(Math.PI / 2);
	const wheelMesh = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(wheelGeo, flat('#15181d')); const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.33, 10).rotateZ(Math.PI / 2), flat('#aeb4bb')); cap.visible = false; m.add(cap); scene.add(m); return m; });   // (cap: a silver hubcap, on his own car)
	const qCar = new THREE.Quaternion(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);

	function fit() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
	addEventListener('resize', fit); fit();

	let camYaw = place.start.yaw; const camPos = new THREE.Vector3(place.start.x, 6, place.start.z - 30), look = new THREE.Vector3();
	function draw() {
		const p = car.pose(), T = car.tune;
		carMesh.position.set(p.x, p.y, p.z); qCar.set(p.qx, p.qy, p.qz, p.qw); carMesh.quaternion.copy(qCar);
		const ws = car.wheels();
		ws.forEach((w, i) => { const m = wheelMesh[i]; m.visible = !(skin.two && i % 2); m.children[0].visible = !!skin.own; if (skin.two && !(i % 2)) { const o = ws[i + 1]; w = { ...w, x: (w.x + o.x) / 2, y: (w.y + o.y) / 2, z: (w.z + o.z) / 2 }; } m.position.set(w.x, w.y, w.z); m.scale.set(skin.wheelW || 1, T.radius, T.radius); qA.setFromAxisAngle(Y, w.steer); qB.setFromAxisAngle(X, w.spin); m.quaternion.copy(qCar).multiply(qA).multiply(qB); });
		if (place.frame) place.frame(mode === 'foot' ? { ...p, x: walker.x, z: walker.z } : p, car);
		if (mode === 'drive') {   // on an open vehicle he is seen riding it
			beeps.group.visible = skin.seat != null;
			if (beeps.group.visible) { const h = car.heading(); beeps.group.position.set(p.x + Math.sin(h) * skin.back, p.y + skin.seat, p.z + Math.cos(h) * skin.back); beeps.group.rotation.y = h; beeps.pose(skin.pose || 'stand', performance.now() / 1000); }
		}
		if (mode === 'foot') {
			if (Math.abs(walker.moving) > 0.3) walked += walker.moving / 60; 
			beeps.group.position.set(walker.x, walker.y, walker.z); beeps.group.rotation.y = walker.yaw;
			beeps.pose(Math.abs(walker.moving) > 0.3 ? 'walk' : 'stand', Math.abs(walker.moving) > 0.3 ? walked * 0.24 : performance.now() / 1000);
		}
		const m = (place.target ? place.target() : run ? run.mark() : null) || { x: p.x, z: p.z, none: true }; ring.visible = beam.visible = arrow.visible = !m.none; ring.position.set(m.x, 0.08, m.z); beam.position.set(m.x, 30, m.z);
		{ const ax = mode === 'foot' ? walker.x : p.x, az = mode === 'foot' ? walker.z : p.z, ay = (mode === 'foot' ? walker.y - 0.2 : p.y) + 3.1; arrow.position.set(ax, ay, az); arrow.scale.setScalar(mode === 'foot' ? 0.45 : 1); arrow.lookAt(m.x, ay, m.z); }
		// the camera sits behind where the car is GOING (so a drift shows the car's side), and pulls back with speed
		const eye = mode === 'drive' && place.eye ? place.eye() : null;
		if (eye) {
			let d = eye.yaw - camYaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; camYaw += d * 0.06;
			camPos.lerp(look.set(eye.x - Math.sin(camYaw) * 4.6, 2.7, eye.z - Math.cos(camYaw) * 4.6), 0.12);
			camera.position.copy(camPos); camera.fov = 60; camera.updateProjectionMatrix();
			camera.lookAt(eye.x + Math.sin(camYaw) * 2, 1.5, eye.z + Math.cos(camYaw) * 2);
		} else if (mode === 'foot') {
			// on foot the camera is close behind him and a little above, looking over his shoulder
			// (it comes round behind him gently, and not at all while he walks straight at it: so sideways is a
			// wide curve, and towards the camera he simply comes back)
			let d = walker.yaw - camYaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; camYaw += d * 0.045 * (1 + Math.cos(d)) / 2;
			camPos.lerp(look.set(walker.x - Math.sin(camYaw) * 4.6, walker.y + 2.7, walker.z - Math.cos(camYaw) * 4.6), 0.2);
			camera.position.copy(camPos); camera.fov = 60; camera.updateProjectionMatrix();
			camera.lookAt(walker.x + Math.sin(camYaw) * 2, walker.y + 1.5, walker.z + Math.cos(camYaw) * 2);
		} else {
		const v = car.body.linvel(), vh = Math.hypot(v.x, v.z), want = vh > 6 && car.speed > 0 ? Math.atan2(v.x, v.z) : car.heading();
		let d = want - camYaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; camYaw += d * 0.09;
		const back = 8.5 + vh * 0.09, high = 3.4 + vh * 0.02;
		camPos.lerp(look.set(p.x - Math.sin(camYaw) * back, p.y + high, p.z - Math.cos(camYaw) * back), 0.22);
		camera.position.copy(camPos); camera.fov = 62 + Math.min(18, vh * 0.42) + (car.st.boost > 0 ? 6 : 0); camera.updateProjectionMatrix();
		camera.lookAt(p.x + Math.sin(camYaw) * 4, p.y + 1.2, p.z + Math.cos(camYaw) * 4);
		}
		renderer.render(scene, camera);
		// the dashboard
		$('b3-mph').textContent = String(Math.round(Math.abs(mode === 'foot' ? walker.moving : car.speed) * 2.237));
		// the buttons say what they do now
		const word = mode === 'foot' ? (nearCar() ? 'Get in' : (place.near && place.near(walker)) || 'Act') : 'Drift', db = document.querySelector('.b3-tb-drift'), ob = $('b3-out-btn');
		if (db.textContent !== word) db.textContent = word;
		// (held with the car stopped, the brake is reverse: the pedal says so then, so that nobody has to be told)
		{ const bb = document.querySelector('.b3-tb-brake'), bw = mode === 'drive' && car.speed < 0.6 ? 'Reverse' : mode === 'foot' ? 'Back up' : 'Brake'; if (bb && bb.textContent !== bw) { bb.textContent = bw; bb.setAttribute('aria-label', bw === 'Brake' ? 'Brake and reverse' : bw); } }
		ob.hidden = mode !== 'drive';
		document.body.classList.toggle('b3-foot', mode === 'foot');   // (on foot: no pedals, no speed, a round stick)
		const meter = $('b3-meter'), boosting = car.st.boost > 0;
		meter.classList.toggle('b3-boost', boosting);
		$('b3-meter-fill').style.width = Math.round(100 * (boosting ? car.st.boost / (car.st.boostOf || 1) : car.st.rev > 0 ? Math.min(1, car.st.rev / T.revMin) : car.st.charge / T.chargeMax)) + '%';
		$('b3-tips').textContent = '$' + tips.toFixed(2);
		const where = place.label ? place.label(mode === 'foot' ? { ...p, x: walker.x, z: walker.z } : p) : '';
		$('b3-task').textContent = (where ? where + ' · ' : '') + (place.task ? place.task() : 'Stop on the green mark · ' + (run.ticks / 60).toFixed(1) + ' s (Speedy under ' + run.par().toFixed(1) + ') · ' + run.done + ' delivered');
	}
	/** A jump or a drift, worth t dollars. The lot pays it at once; a place with orders (place.style) decides what it adds to. */
	function style(what, secs, t) {
		const got = place.style ? place.style(what, t) : (tips += t, t);
		if (got > 0) pop(what + ' ' + secs.toFixed(1) + ' s  +$' + got.toFixed(2));
	}
	let popTimer = 0;
	/** A line in the middle of the screen for a moment. ms: how long (a long one, a text message, is set smaller and may wrap). */
	function pop(text, ms = 1300) { const el = $('b3-pop'); el.textContent = text; el.classList.add('b3-on'); el.classList.toggle('b3-long', ms > 2000); clearTimeout(popTimer); popTimer = setTimeout(() => el.classList.remove('b3-on'), ms); }

	// ---------------------------------------------------------------- the controls: one input a tick
	const touch = { steer: 0, up: 0, gas: false, brake: false, drift: false };
	/** Getting out or in: whatever was held on the glass is let go (the pedals are not there on foot to be let go of). */
	function letGo() { touch.steer = 0; touch.up = 0; touch.gas = touch.brake = false; for (const b of document.querySelectorAll('.b3-tb.b3-down')) b.classList.remove('b3-down'); const n = $('b3-wheel-nub'); if (n) n.style.transform = ''; }
	let tapped = false;
	const keys = new Set();
	let source = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
	const inp = startInput({
		pad: true, own: ['Space'],
		onAction(action, info) {
			source = info && info.source === 'pad' ? 'pad' : 'keys';
			if (!$('b3-panel').hidden) return panelAction(action);
			if (place.action && place.action(action, info)) return true;
			if (action === 'menu') { openPanel(); return true; }
			if (action === 'secondary') { backOnLot(); return true; }
			if (action === 'context') { if (mode === 'drive') getOut(); else getIn(); return true; }
			if (action === 'confirm' && !(info && info.repeat)) tapped = true;   // (a press shorter than a tick still counts once)
			return ['up', 'down', 'left', 'right', 'confirm', 'cancel'].includes(action);
		},
	});
	window.__b333psInput = inp;
	addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); keys.add('Space'); source = 'keys'; } });
	addEventListener('keyup', (e) => { if (e.code === 'Space') keys.delete('Space'); });
	addEventListener('blur', () => keys.clear());
	/** The controller's stick and triggers, as far as they are pushed (site/gamepad.js gives the buttons). */
	function padAnalog() {
		const pads = window.__owFakePads || (navigator.getGamepads ? [...navigator.getGamepads()] : []);
		for (const p of pads) { if (!p || !p.connected) continue; const x = p.axes[0] || 0, y = -(p.axes[1] || 0), gas = p.buttons[7] ? p.buttons[7].value || (p.buttons[7].pressed ? 1 : 0) : 0, brake = p.buttons[6] ? p.buttons[6].value || (p.buttons[6].pressed ? 1 : 0) : 0; if (Math.abs(x) > 0.12 || gas > 0.05 || brake > 0.05) source = 'pad'; return { steer: Math.abs(x) > 0.12 ? x : 0, up: Math.abs(y) > 0.12 ? y : 0, gas, brake }; }
		return { steer: 0, up: 0, gas: 0, brake: 0 };
	}
	function input() {
		if (place.modal && place.modal()) return { steer: 0, gas: 0, brake: 0, drift: false, move: { x: 0, y: 0 } };   // (the place's own screen has the controls: the car coasts)
		const a = padAnalog();
		let steer = a.steer + touch.steer + (inp.held('right') ? 1 : 0) - (inp.held('left') ? 1 : 0);
		// (a stick that is the d-pad's twin: site/gamepad.js already reports it as left / right; it is not counted twice)
		if (a.steer && (inp.held('right') || inp.held('left'))) steer = a.steer;
		// on foot: the way the stick (or the arrows) is pushed, up being away from the camera
		let up = a.up + touch.up + (inp.held('up') ? 1 : 0) - (inp.held('down') ? 1 : 0);
		if (a.up && (inp.held('up') || inp.held('down'))) up = a.up;
		return {
			move: { x: Math.max(-1, Math.min(1, steer)), y: Math.max(-1, Math.min(1, up)) },
			steer: Math.max(-1, Math.min(1, steer)),
			gas: Math.max(a.gas, inp.held('up') || touch.gas ? 1 : 0),
			brake: Math.max(a.brake, inp.held('down') || inp.held('cancel') || touch.brake ? 1 : 0),
			drift: inp.held('confirm') || keys.has('Space') || touch.drift || tapped,
		};
	}
	function backOnLot() { if (mode === 'foot') { walker.away(); mode = 'drive'; beeps.group.visible = false; } car.place(place.start.x, 0.9, place.start.z, place.start.yaw); camYaw = place.start.yaw; free = { x: place.start.x, z: place.start.z, yaw: place.start.yaw }; sfx.play('cancel'); }

	// touch: the wheel and the pedals
	function touchOn() { document.body.classList.add('b3-touch-on'); }
	if (matchMedia('(pointer: coarse)').matches) touchOn();
	{
		const wheel = $('b3-wheel'), nub = $('b3-wheel-nub');
		let id = null;
		// (in the car it is a wheel: left and right. On foot it is a stick: any way)
		const set = (e) => {
			const r = wheel.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), lim = r.width / 2 - 30;
			if (mode !== 'foot') { touch.up = 0; touch.steer = Math.max(-1, Math.min(1, dx / lim)); nub.style.transform = `translateX(${touch.steer * lim}px)`; return; }
			const dy = e.clientY - (r.top + r.height / 2), far = Math.hypot(dx, dy), k = far > lim ? lim / far : 1;
			touch.steer = dx * k / lim; touch.up = -dy * k / lim; nub.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
		};
		wheel.addEventListener('pointerdown', (e) => { e.preventDefault(); source = 'touch'; touchOn(); id = e.pointerId; try { wheel.setPointerCapture(id); } catch (err) { /* older browsers */ } set(e); });
		wheel.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e); });
		const end = (e) => { if (e.pointerId !== id) return; id = null; touch.steer = 0; touch.up = 0; nub.style.transform = ''; };
		wheel.addEventListener('pointerup', end); wheel.addEventListener('pointercancel', end);
		for (const b of document.querySelectorAll('.b3-tb[data-b]')) {
			const name = b.dataset.b;
			const down = (e) => { e.preventDefault(); source = 'touch'; touchOn(); touch[name] = true; if (name === 'drift') tapped = true; b.classList.add('b3-down'); };
			const up = (e) => { e.preventDefault(); touch[name] = false; b.classList.remove('b3-down'); };
			b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
		}
		canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') touchOn(); });
		// a long press is a pedal held, not a request for the browser's menu or a selection (the stylesheet says the same)
		const typing = (e) => e.target && e.target.closest && e.target.closest('input, textarea');
		for (const ev of ['contextmenu', 'selectstart']) document.addEventListener(ev, (e) => { if (!typing(e)) e.preventDefault(); });
		for (const el of [wheel, ...document.querySelectorAll('.b3-tb[data-b]')]) el.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
		$('b3-back-btn').addEventListener('click', backOnLot);
		$('b3-out-btn').addEventListener('click', () => getOut());
	}

	// ---------------------------------------------------------------- the panel: the car's numbers
	const panel = $('b3-panel'), tuneBox = $('b3-tune');
	let focus = 0;
	const panelButtons = () => [...panel.querySelectorAll('.b3-col button')];
	const setFocus = (i) => { const b = panelButtons(); focus = (i + b.length) % b.length; b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); if (b[focus] && b[focus].scrollIntoView) b[focus].scrollIntoView({ block: 'center' }); };
	function buildTune() {
		tuneBox.textContent = '';
		const now = tuneNow();
		for (const k of Object.keys(TUNE)) {
			const label = document.createElement('label'), box = document.createElement('input');
			label.textContent = k; label.classList.toggle('b3-changed', k in mine);
			box.type = 'number'; box.step = 'any'; box.value = String(now[k]); box.dataset.k = k; box.setAttribute('aria-label', k);
			box.addEventListener('change', () => {
				const v = Number(box.value);
				if (!Number.isFinite(v)) { box.value = String(tuneNow()[k]); return; }
				if (v === TUNE[k]) delete mine[k]; else mine[k] = v;
				label.classList.toggle('b3-changed', k in mine);
				apply();
			});
			label.append(box); tuneBox.append(label);
		}
	}
	function apply() { car.retune(tuneWet()); world.gravity = { x: 0, y: -tuneNow().gravity, z: 0 }; lsSet(KEY, JSON.stringify(mine)); }
	function openPanel() { paused = true; buildTune(); panel.hidden = false; $('b3-panel-note').textContent = ''; setFocus(0); sfx.play('button'); }
	function closePanel() { panel.hidden = true; paused = false; last = performance.now(); acc = 0; }
	function panelAction(action) {
		if (action === 'up' || action === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); return true; }
		if (action === 'down' || action === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); return true; }
		if (action === 'confirm') { const b = panelButtons()[focus]; if (b) b.click(); return true; }
		if (action === 'cancel' || action === 'menu') { closePanel(); return true; }
		return true;
	}
	$('b3-menu-btn').addEventListener('click', () => { if (panel.hidden) openPanel(); else closePanel(); });
	$('b3-close').addEventListener('click', closePanel);
	$('b3-copy').addEventListener('click', async () => { const text = JSON.stringify(mine); try { await navigator.clipboard.writeText(text); $('b3-panel-note').textContent = Object.keys(mine).length ? 'Copied: ' + text : 'Copied. (Nothing is changed from my first numbers yet.)'; } catch (e) { $('b3-panel-note').textContent = 'Copy this: ' + text; } });
	let sure = false;
	$('b3-reset').addEventListener('click', () => { const b = $('b3-reset'); if (!sure) { sure = true; b.textContent = 'Throw your numbers away? Press again'; return; } sure = false; b.textContent = 'Back to my first numbers'; mine = {}; apply(); buildTune(); });
	sfx.wire(panel);

	// ---------------------------------------------------------------- the loop
	function tick(inputNow) {
		if (mode === 'foot') {
			// he walks; the car waits with its handbrake on. Act (the button that is Drift in the car), pressed: get in if
			// he is beside the car, else whatever the place makes of it
			car.step({ drift: true }); walker.step(inputNow.move ? { ...inputNow, move: { ...inputNow.move, cam: camYaw } } : inputNow);
			if (inputNow.drift && !actWas) { if (!getIn() && place.act) { const said = place.act(walker); if (said) pop(said); } }
			actWas = !!inputNow.drift;
		} else car.step(inputNow);
		world.step();
		if (place.tick) place.tick(car, inputNow, mode === 'foot' ? walker : null);
		for (const e of car.events) {
			if (e.k === 'boost') { pop(e.why === 'launch' ? 'Launch!' : 'Boost!'); sfx.play('chips1', 1.3, 0.5); }
			else if (e.k === 'land' && e.s > 0.45) style('Air', e.s, Math.round(e.s * 4) / 2);
			else if (e.k === 'driftEnd' && e.s > 0.6) style('Drift', e.s, Math.round(e.s * 3) / 2);
		}
		{
			const p = car.body.translation(), v = car.body.linvel(), going = Math.hypot(v.x, v.z), pedal = (inputNow.gas > 0.3 || inputNow.brake > 0.3) && car.st.rev === 0;
			if (going > 4 && car.st.grounded === 4 && car.st.t % 30 === 0) free = { x: p.x - Math.sin(car.heading()) * 4 * Math.sign(car.speed || 1), z: p.z - Math.cos(car.heading()) * 4 * Math.sign(car.speed || 1), yaw: car.heading() };
			stuckFor = mode === 'drive' && pedal && going < 0.4 ? stuckFor + DT : 0;
			if (stuckFor > 2.5) { stuckFor = 0; rescues++; car.place(free.x, 0.9, free.z, free.yaw); pop('Stuck: put back'); sfx.play('cancel'); }
		}
		const got = mode === 'drive' && run ? run.tick(car) : null;
		if (got) { tips += got.pay; pop(got.rating + '!  ' + got.secs.toFixed(1) + ' s  +$' + got.pay.toFixed(2)); sfx.coin(); }
	}
	let acc = 0, last = performance.now(), frames = 0, slow = 0, drawMs = 0;
	// While the Games switcher is up (site/switcher.js) the game neither runs nor draws. The switcher reads a controller
	// once a frame: a city that takes a tenth of a second to draw would make it miss a quick press of the d-pad.
	let away = false;
	addEventListener('mp-switcher-open', () => { away = true; });
	addEventListener('mp-switcher-close', () => { away = false; last = performance.now(); acc = 0; });
	function frame(now) {
		if (away) { requestAnimationFrame(frame); return; }
		const dt = Math.min(250, now - last); last = now;
		if (!paused) { acc += dt; let n = 0; while (acc >= DT * 1000 && n < 5) { tick(input()); tapped = false; acc -= DT * 1000; n++; } if (n === 5) acc = 0; }
		const t0 = performance.now();
		draw();
		const took = performance.now() - t0; drawMs = drawMs * 0.95 + took * 0.05;
		frames++; if (took > 12) slow++;
		requestAnimationFrame(frame);
	}
	const page = {
		THREE, car, world, place, run, scene, renderer, camera, carMesh, wheelMesh, TUNE, walker, setRide, wet: () => wet, away: () => away, ride: () => ({ id: rideId, look: skin, tune: { ...rideTune }, parts: carMesh.children.length }), beeps, mode: () => mode, getOut, getIn, nearCar, tune: tuneNow, mine: () => ({ ...mine }), input, source: () => source, tips: () => tips, paused: () => paused, openPanel, closePanel,
		frames: () => ({ frames, slow, drawMs, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }), rescues: () => rescues, backOnLot,
		/** Drives n ticks with an input (a test's clock; the page's own loop should be paused). */
		drive(n, inputNow = {}) { for (let i = 0; i < n; i++) tick(inputNow); draw(); },
		lookFrom(yaw) { camYaw = yaw; },   // (a test that puts him somewhere puts the camera behind him too)
		state: () => { const p = car.pose(); return { mode, foot: walker.out ? { x: walker.x, y: walker.y, z: walker.z, yaw: walker.yaw, moving: walker.moving } : null, x: p.x, y: p.y, z: p.z, speed: car.speed, heading: car.heading(), drift: car.st.drift, charge: car.st.charge, boost: car.st.boost, rev: car.st.rev, grounded: car.st.grounded, mark: run ? run.at : -1, done: run ? run.done : (place.done ? place.done() : 0) }; },
		...(place.hook || {}),
	};
	window[hook] = page;
	requestAnimationFrame(frame);
	return page;
}
