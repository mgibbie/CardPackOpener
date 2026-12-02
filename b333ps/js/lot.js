// b333ps/js/lot.js — the test lot's page (stage 0 of Plans/B333PS_SIMULATOR_PLAN.md): one car, to find out whether
// the driving feels right. The car is car.js; what stands on the lot is lotmap.js; this reads the controls, draws,
// and has a panel that changes the car's numbers while you drive.
//
//   keyboard     arrows / WASD steer and pedal, Z or Space drift, X brake, C back on the lot, Enter the panel
//   controller   left stick steers (as far as it is pushed), right trigger gas, left trigger brake, A drift, B brake,
//                X (top) back on the lot, Start the panel
//   touch        a wheel under the left thumb, Drift / Brake / Gas under the right
//
// Everything drawn is made here by code (plan section 7). Test hook: window.__b333psLot.
import * as THREE from '/battlecards/vendor/three.module.min.js';
import RAPIER from '../vendor/rapier.mjs';
import { startInput } from '/site/input.js';
import { sfx } from '/site/ui/sfx.js';
import { TUNE, DT, makeWorld, makeCar } from './car.js';
import { LOT, makeLot, makeRun } from './lotmap.js';

const $ = (id) => document.getElementById(id);
const KEY = 'b333ps_lot_tune_v1';
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } };

await RAPIER.init();

// ---------------------------------------------------------------- the numbers (yours, kept on this device)
let mine = {};
try { const j = JSON.parse(lsGet(KEY) || '{}'); for (const k of Object.keys(TUNE)) if (typeof j[k] === 'number' && Number.isFinite(j[k])) mine[k] = j[k]; } catch (e) { mine = {}; }
const tuneNow = () => ({ ...TUNE, ...mine });

// ---------------------------------------------------------------- the world
const world = makeWorld(RAPIER, tuneNow());
const lot = makeLot(RAPIER, world);
const car = makeCar(RAPIER, world, { x: lot.start.x, z: lot.start.z, yaw: lot.start.yaw, y: 0.9 }, tuneNow());
const run = makeRun(lot.marks, lot.start);
let tips = 0, paused = false, driftTip = 0;
// Stuck (a pedal down and going nowhere for a while): the car is put back where it was last driving freely.
let free = { x: lot.start.x, z: lot.start.z, yaw: lot.start.yaw }, stuckFor = 0, rescues = 0;

// ---------------------------------------------------------------- drawing
const canvas = $('b3-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const scene = new THREE.Scene();
scene.background = new THREE.Color('#8fd3ff');
scene.fog = new THREE.Fog('#8fd3ff', 120, 420);
const camera = new THREE.PerspectiveCamera(62, 1, 0.3, 600);
scene.add(new THREE.HemisphereLight('#ffffff', '#6b7a5a', 1.15));
const sun = new THREE.DirectionalLight('#fff3d6', 1.5); sun.position.set(60, 120, 30); scene.add(sun);
const flat = (color) => new THREE.MeshLambertMaterial({ color, flatShading: true });

// the ground: tarmac with painted bays, drawn into a texture
{
	const c = document.createElement('canvas'); c.width = c.height = 512;
	const g = c.getContext('2d');
	g.fillStyle = '#4a4f57'; g.fillRect(0, 0, 512, 512);
	for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},0.035)`; g.fillRect((i * 97) % 512, (i * 211) % 512, 3 + (i % 5), 3 + (i % 3)); }
	g.strokeStyle = 'rgba(245, 240, 215, 0.75)'; g.lineWidth = 5;
	for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 216); g.stroke(); g.beginPath(); g.moveTo(x, 296); g.lineTo(x, 472); g.stroke(); }
	g.beginPath(); g.moveTo(0, 256); g.lineTo(512, 256); g.stroke();
	const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(LOT.HALF / 10, LOT.HALF / 10); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
	const ground = new THREE.Mesh(new THREE.PlaneGeometry(LOT.HALF * 2, LOT.HALF * 2), new THREE.MeshLambertMaterial({ map: tex }));
	ground.rotation.x = -Math.PI / 2; scene.add(ground);
	const grass = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), flat('#6fae54')); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.05; scene.add(grass);
	const wallMat = flat('#c9463c');
	for (const [x, z, sx, sz] of [[LOT.HALF, 0, 2, LOT.HALF * 2], [-LOT.HALF, 0, 2, LOT.HALF * 2], [0, LOT.HALF, LOT.HALF * 2, 2], [0, -LOT.HALF, LOT.HALF * 2, 2]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, 1.4, sz), wallMat); m.position.set(x, 0.7, z); scene.add(m); }
}
// what stands on the lot: each solid is a box where its collider is
const SOLID_COL = { ramp: '#f2b134', block: '#d9cbb0', wall: '#8892a0' };
for (const s of lot.solids) {
	if (s.collider.prism) {   // a ramp: a wedge, solid to the ground
		const { x, z, yaw, run, wide, h } = s.collider.prism, w = wide / 2, g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute([-w, 0, 0, w, 0, 0, -w, 0, run, w, 0, run, -w, h, run, w, h, run], 3));
		g.setIndex([0, 4, 5, 0, 5, 1, 2, 3, 5, 2, 5, 4, 0, 2, 4, 1, 5, 3]);   // the slope, the back, and the two sides
		g.computeVertexNormals();
		const mat = flat(SOLID_COL.ramp); mat.side = THREE.DoubleSide;
		const m = new THREE.Mesh(g, mat); m.position.set(x, 0, z); m.rotation.y = yaw; scene.add(m);
		continue;
	}
	const h = s.collider.halfExtents(), p = s.collider.translation(), q = s.collider.rotation();
	const m = new THREE.Mesh(new THREE.BoxGeometry(h.x * 2, h.y * 2, h.z * 2), flat(SOLID_COL[s.kind]));
	m.position.set(p.x, p.y, p.z); m.quaternion.set(q.x, q.y, q.z, q.w); scene.add(m);
	if (s.kind === 'block') { const roof = new THREE.Mesh(new THREE.BoxGeometry(h.x * 2 + 0.8, 0.5, h.z * 2 + 0.8), flat('#7a5c4a')); roof.position.set(p.x, h.y * 2 + 0.25, p.z); scene.add(roof); }
}
const looseMesh = lot.loose.map((o) => {
	const m = o.kind === 'cone' ? new THREE.Mesh(new THREE.ConeGeometry(o.hx * 1.3, o.hy * 2, 8), flat('#ff7a1a')) : new THREE.Mesh(new THREE.BoxGeometry(o.hx * 2, o.hy * 2, o.hz * 2), flat('#b98b52'));
	scene.add(m); return m;
});
// the marks: a ring on the ground and a beam of light over the one to stop on
const ring = new THREE.Mesh(new THREE.RingGeometry(LOT.MARK_R - 0.5, LOT.MARK_R, 40), new THREE.MeshBasicMaterial({ color: '#39ff88', transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; scene.add(ring);
const beam = new THREE.Mesh(new THREE.CylinderGeometry(LOT.MARK_R - 0.3, LOT.MARK_R - 0.3, 60, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#39ff88', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
beam.position.y = 30; scene.add(beam);
// the arrow over the car that points at the mark (Crazy Taxi's)
const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.5, 4), new THREE.MeshBasicMaterial({ color: '#39ff88' }));
arrow.geometry.rotateX(Math.PI / 2); scene.add(arrow);

// the car: a small hatchback, from boxes
const carMesh = new THREE.Group(); scene.add(carMesh);
{
	const T = tuneNow(), body = flat('#18b6a6'), dark = flat('#1c2430'), glass = flat('#9fd8ff');
	const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); carMesh.add(m); return m; };
	add(new THREE.BoxGeometry(T.hx * 2, 0.5, T.hz * 2), body, 0, -0.02, 0);                       // the tub
	add(new THREE.BoxGeometry(T.hx * 2 - 0.1, 0.3, T.hz * 2 - 0.5), body, 0, 0.36, -0.1);        // the shoulders
	add(new THREE.BoxGeometry(T.hx * 2 - 0.3, 0.55, 1.9), glass, 0, 0.78, -0.35);                 // the cabin's glass
	add(new THREE.BoxGeometry(T.hx * 2 - 0.24, 0.1, 2.0), body, 0, 1.1, -0.35);                   // the roof
	add(new THREE.BoxGeometry(T.hx * 2 + 0.06, 0.16, 0.3), dark, 0, -0.2, T.hz - 0.05);           // bumpers
	add(new THREE.BoxGeometry(T.hx * 2 + 0.06, 0.16, 0.3), dark, 0, -0.2, -T.hz + 0.05);
	for (const sx of [-1, 1]) { add(new THREE.BoxGeometry(0.36, 0.16, 0.08), new THREE.MeshBasicMaterial({ color: '#fff7c2' }), sx * 0.55, 0.08, T.hz + 0.01); add(new THREE.BoxGeometry(0.36, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: '#ff3b30' }), sx * 0.55, 0.12, -T.hz - 0.01); }
	add(new THREE.BoxGeometry(0.7, 0.42, 0.7), flat('#2ecc71'), 0, 1.36, -0.4);                   // the delivery bag on the roof
}
const wheelGeo = new THREE.CylinderGeometry(1, 1, 0.3, 14); wheelGeo.rotateZ(Math.PI / 2);
const wheelMesh = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(wheelGeo, flat('#15181d')); scene.add(m); return m; });
const qCar = new THREE.Quaternion(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);

function fit() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', fit); fit();

let camYaw = lot.start.yaw; const camPos = new THREE.Vector3(0, 6, -30), look = new THREE.Vector3();
function draw() {
	const p = car.pose(), T = car.tune;
	carMesh.position.set(p.x, p.y, p.z); qCar.set(p.qx, p.qy, p.qz, p.qw); carMesh.quaternion.copy(qCar);
	car.wheels().forEach((w, i) => { const m = wheelMesh[i]; m.position.set(w.x, w.y, w.z); m.scale.set(1, T.radius, T.radius); qA.setFromAxisAngle(Y, w.steer); qB.setFromAxisAngle(X, w.spin); m.quaternion.copy(qCar).multiply(qA).multiply(qB); });
	lot.loose.forEach((o, i) => { const t = o.body.translation(), q = o.body.rotation(); looseMesh[i].position.set(t.x, t.y, t.z); looseMesh[i].quaternion.set(q.x, q.y, q.z, q.w); });
	const m = run.mark(); ring.position.set(m.x, 0.06, m.z); beam.position.set(m.x, 30, m.z);
	arrow.position.set(p.x, p.y + 3.1, p.z); arrow.lookAt(m.x, p.y + 3.1, m.z);
	// the camera sits behind where the car is GOING (so a drift shows the car's side), and pulls back with speed
	const v = car.body.linvel(), vh = Math.hypot(v.x, v.z), want = vh > 6 && car.speed > 0 ? Math.atan2(v.x, v.z) : car.heading();
	let d = want - camYaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; camYaw += d * 0.09;
	const back = 8.5 + vh * 0.09, high = 3.4 + vh * 0.02;
	camPos.lerp(look.set(p.x - Math.sin(camYaw) * back, p.y + high, p.z - Math.cos(camYaw) * back), 0.22);
	camera.position.copy(camPos); camera.fov = 62 + Math.min(18, vh * 0.42) + (car.st.boost > 0 ? 6 : 0); camera.updateProjectionMatrix();
	camera.lookAt(p.x + Math.sin(camYaw) * 4, p.y + 1.2, p.z + Math.cos(camYaw) * 4);
	renderer.render(scene, camera);
	// the dashboard
	$('b3-mph').textContent = String(Math.round(Math.abs(car.speed) * 2.237));
	const meter = $('b3-meter'), boosting = car.st.boost > 0;
	meter.classList.toggle('b3-boost', boosting);
	$('b3-meter-fill').style.width = Math.round(100 * (boosting ? car.st.boost / (car.st.boostOf || 1) : car.st.rev > 0 ? Math.min(1, car.st.rev / T.revMin) : car.st.charge / T.chargeMax)) + '%';
	$('b3-tips').textContent = '$' + tips.toFixed(2);
	$('b3-task').textContent = 'Stop on the green mark · ' + (run.ticks / 60).toFixed(1) + ' s (Speedy under ' + run.par().toFixed(1) + ') · ' + run.done + ' delivered';
}
let popTimer = 0;
function pop(text) { const el = $('b3-pop'); el.textContent = text; el.classList.add('b3-on'); clearTimeout(popTimer); popTimer = setTimeout(() => el.classList.remove('b3-on'), 1300); }

// ---------------------------------------------------------------- the controls: one input a tick
const touch = { steer: 0, gas: false, brake: false, drift: false };
const keys = new Set();
let source = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
const inp = startInput({
	pad: true, own: ['Space'],
	onAction(action, info) {
		source = info && info.source === 'pad' ? 'pad' : 'keys';
		if (!$('b3-panel').hidden) return panelAction(action);
		if (action === 'menu') { openPanel(); return true; }
		if (action === 'secondary') { backOnLot(); return true; }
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
	for (const p of pads) { if (!p || !p.connected) continue; const x = p.axes[0] || 0, gas = p.buttons[7] ? p.buttons[7].value || (p.buttons[7].pressed ? 1 : 0) : 0, brake = p.buttons[6] ? p.buttons[6].value || (p.buttons[6].pressed ? 1 : 0) : 0; if (Math.abs(x) > 0.12 || gas > 0.05 || brake > 0.05) source = 'pad'; return { steer: Math.abs(x) > 0.12 ? x : 0, gas, brake }; }
	return { steer: 0, gas: 0, brake: 0 };
}
function input() {
	const a = padAnalog();
	let steer = a.steer + touch.steer + (inp.held('right') ? 1 : 0) - (inp.held('left') ? 1 : 0);
	// (a stick that is the d-pad's twin: site/gamepad.js already reports it as left / right; it is not counted twice)
	if (a.steer && (inp.held('right') || inp.held('left'))) steer = a.steer;
	return {
		steer: Math.max(-1, Math.min(1, steer)),
		gas: Math.max(a.gas, inp.held('up') || touch.gas ? 1 : 0),
		brake: Math.max(a.brake, inp.held('down') || inp.held('cancel') || touch.brake ? 1 : 0),
		drift: inp.held('confirm') || keys.has('Space') || touch.drift,
	};
}
function backOnLot() { car.place(lot.start.x, 0.9, lot.start.z, lot.start.yaw); camYaw = lot.start.yaw; sfx.play('cancel'); }

// touch: the wheel and the pedals
function touchOn() { document.body.classList.add('b3-touch-on'); }
if (matchMedia('(pointer: coarse)').matches) touchOn();
{
	const wheel = $('b3-wheel'), nub = $('b3-wheel-nub');
	let id = null;
	const set = (e) => { const r = wheel.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), lim = r.width / 2 - 30; touch.steer = Math.max(-1, Math.min(1, dx / lim)); nub.style.transform = `translateX(${touch.steer * lim}px)`; };
	wheel.addEventListener('pointerdown', (e) => { e.preventDefault(); source = 'touch'; touchOn(); id = e.pointerId; try { wheel.setPointerCapture(id); } catch (err) { /* older browsers */ } set(e); });
	wheel.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e); });
	const end = (e) => { if (e.pointerId !== id) return; id = null; touch.steer = 0; nub.style.transform = ''; };
	wheel.addEventListener('pointerup', end); wheel.addEventListener('pointercancel', end);
	for (const b of document.querySelectorAll('.b3-tb[data-b]')) {
		const name = b.dataset.b;
		const down = (e) => { e.preventDefault(); source = 'touch'; touchOn(); touch[name] = true; b.classList.add('b3-down'); };
		const up = (e) => { e.preventDefault(); touch[name] = false; b.classList.remove('b3-down'); };
		b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
	}
	canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') touchOn(); });
	$('b3-back-btn').addEventListener('click', backOnLot);
}

// ---------------------------------------------------------------- the panel: the car's numbers
const panel = $('b3-panel'), tuneBox = $('b3-tune');
let focus = 0;
const panelButtons = () => [...panel.querySelectorAll('.b3-col button')];
const setFocus = (i) => { const b = panelButtons(); focus = (i + b.length) % b.length; b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); };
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
function apply() { car.retune(tuneNow()); world.gravity = { x: 0, y: -tuneNow().gravity, z: 0 }; lsSet(KEY, JSON.stringify(mine)); }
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
	car.step(inputNow); world.step();
	for (const e of car.events) {
		if (e.k === 'boost') { pop(e.why === 'launch' ? 'Launch!' : 'Boost!'); sfx.play('chips1', 1.3, 0.5); }
		else if (e.k === 'land' && e.s > 0.45) { const t = Math.round(e.s * 4) / 2; tips += t; pop('Air ' + e.s.toFixed(1) + ' s  +$' + t.toFixed(2)); }
		else if (e.k === 'driftEnd' && e.s > 0.6) { const t = Math.round(e.s * 3) / 2; tips += t; pop('Drift ' + e.s.toFixed(1) + ' s  +$' + t.toFixed(2)); }
	}
	if (car.st.drift) driftTip += DT;
	{
		const p = car.body.translation(), v = car.body.linvel(), going = Math.hypot(v.x, v.z), pedal = (inputNow.gas > 0.3 || inputNow.brake > 0.3) && car.st.rev === 0;
		if (going > 4 && car.st.grounded === 4 && car.st.t % 30 === 0) free = { x: p.x - Math.sin(car.heading()) * 4 * Math.sign(car.speed || 1), z: p.z - Math.cos(car.heading()) * 4 * Math.sign(car.speed || 1), yaw: car.heading() };
		stuckFor = pedal && going < 0.4 ? stuckFor + DT : 0;
		if (stuckFor > 2.5) { stuckFor = 0; rescues++; car.place(free.x, 0.9, free.z, free.yaw); pop('Stuck: put back'); sfx.play('cancel'); }
	}
	const got = run.tick(car);
	if (got) { tips += got.pay; pop(got.rating + '!  ' + got.secs.toFixed(1) + ' s  +$' + got.pay.toFixed(2)); sfx.coin(); }
}
let acc = 0, last = performance.now(), frames = 0, slow = 0;
function frame(now) {
	const dt = Math.min(250, now - last); last = now;
	if (!paused) { acc += dt; let n = 0; while (acc >= DT * 1000 && n < 5) { tick(input()); acc -= DT * 1000; n++; } if (n === 5) acc = 0; }
	const t0 = performance.now();
	draw();
	frames++; if (performance.now() - t0 > 12) slow++;
	requestAnimationFrame(frame);
}
window.__b333psLot = {
	car, world, lot, run, TUNE, tune: tuneNow, mine: () => ({ ...mine }), input, source: () => source, tips: () => tips, paused: () => paused, openPanel, closePanel,
	frames: () => ({ frames, slow }), rescues: () => rescues, backOnLot,
	/** Drives n ticks with an input (a test's clock; the page's own loop should be paused). */
	drive(n, inputNow = {}) { for (let i = 0; i < n; i++) tick(inputNow); draw(); },
	state: () => { const p = car.pose(); return { x: p.x, y: p.y, z: p.z, speed: car.speed, heading: car.heading(), drift: car.st.drift, charge: car.st.charge, boost: car.st.boost, rev: car.st.rev, grounded: car.st.grounded, mark: run.at, done: run.done }; },
};
requestAnimationFrame(frame);
