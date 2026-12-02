// b333ps/js/beepsview.js — a turntable for the character model (b333ps/beeps.html), so the owner can look Beeps over.
// Drag (or Left / Right) turns him, the wheel or a pinch (or Up / Down) comes closer, the buttons (or Q / E) change
// what they are doing, Z stops and starts the spin, C or V (or the button) swaps Beeps and Maggie.
// Test hook: window.__b333psBeeps.
import * as THREE from '/battlecards/vendor/three.module.min.js';
import { startInput } from '/site/input.js';
import { sfx } from '/site/ui/sfx.js';
import { makeBeeps } from './beeps.js';
import { makeMaggie } from './maggie.js';

const canvas = document.getElementById('bp-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const scene = new THREE.Scene(); scene.background = new THREE.Color('#8fd3ff');
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
scene.add(new THREE.HemisphereLight('#ffffff', '#7a8a6a', 1.2));
const sun = new THREE.DirectionalLight('#fff3d6', 1.4); sun.position.set(2, 4, 3); scene.add(sun);
const ground = new THREE.Mesh(new THREE.CircleGeometry(1.6, 28), new THREE.MeshLambertMaterial({ color: '#4a4f57' })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
const ring = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.6, 28), new THREE.MeshBasicMaterial({ color: '#f5f0d7' })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.002; scene.add(ring);
// (when he drives: a seat to sit on, so the pose reads)
const seat = new THREE.Group(); scene.add(seat);
{ const m = new THREE.MeshLambertMaterial({ color: '#2a3340', flatShading: true }); const a = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), m); a.position.set(0, 0.36, -0.02); const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.1), m); b.position.set(0, 0.72, -0.3); b.rotation.x = -0.12; seat.add(a, b); }

// who is on the turntable: Beeps, or Maggie (?who=maggie, or the button)
const PEOPLE = { beeps: makeBeeps(THREE), maggie: makeMaggie(THREE) }, NAMES = { beeps: 'Beeps', maggie: 'Maggie' };
let who = new URLSearchParams(location.search).get('who') === 'maggie' ? 'maggie' : 'beeps', beeps = PEOPLE[who];
for (const k of Object.keys(PEOPLE)) { scene.add(PEOPLE[k].group); PEOPLE[k].group.visible = k === who; }
const whoBtn = document.getElementById('bp-who'), note = document.getElementById('bp-note');
function setWho(k) { who = k; beeps = PEOPLE[k]; for (const q of Object.keys(PEOPLE)) PEOPLE[q].group.visible = q === k; whoBtn.textContent = 'Show ' + NAMES[k === 'beeps' ? 'maggie' : 'beeps']; note.textContent = NAMES[k] + '. Drag to turn; pinch or wheel to come closer.'; }
whoBtn.addEventListener('click', () => setWho(who === 'beeps' ? 'maggie' : 'beeps'));
setWho(who);

const POSES = ['stand', 'walk', 'drive'];
let kind = 'stand', yaw = 0.5, dist = 4.6, spin = true, t0 = performance.now();
const buttons = [...document.querySelectorAll('[data-pose]')], spinBtn = document.getElementById('bp-spin');
function setPose(k) { kind = k; buttons.forEach((b) => b.classList.toggle('bp-on', b.dataset.pose === k)); seat.visible = k === 'drive'; }
function setSpin(on) { spin = on; spinBtn.textContent = 'Spin: ' + (on ? 'on' : 'off'); }
buttons.forEach((b) => b.addEventListener('click', () => setPose(b.dataset.pose)));
spinBtn.addEventListener('click', () => setSpin(!spin));
sfx.wire(document.getElementById('bp-bar'));
setPose('stand');

// drag to turn, wheel or pinch to come closer
{
	const down = new Map(); let pinch = 0;
	canvas.addEventListener('pointerdown', (e) => { down.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ } setSpin(false); });
	canvas.addEventListener('pointermove', (e) => {
		const p = down.get(e.pointerId); if (!p) return;
		if (down.size === 1) yaw += (e.clientX - p.x) * 0.012;
		p.x = e.clientX; p.y = e.clientY;
		if (down.size === 2) { const [a, b] = [...down.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) dist = Math.max(1.6, Math.min(8, dist * pinch / d)); pinch = d; }
	});
	const up = (e) => { down.delete(e.pointerId); pinch = 0; };
	canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
	canvas.addEventListener('wheel', (e) => { e.preventDefault(); dist = Math.max(1.6, Math.min(8, dist * (e.deltaY > 0 ? 1.1 : 0.9))); }, { passive: false });
}
const inp = startInput({
	pad: true,
	onAction(action) {
		if (action === 'left') { yaw -= 0.25; setSpin(false); } else if (action === 'right') { yaw += 0.25; setSpin(false); }
		else if (action === 'up') dist = Math.max(1.6, dist * 0.9); else if (action === 'down') dist = Math.min(8, dist * 1.1);
		else if (action === 'next') setPose(POSES[(POSES.indexOf(kind) + 1) % POSES.length]);
		else if (action === 'prev') setPose(POSES[(POSES.indexOf(kind) + POSES.length - 1) % POSES.length]);
		else if (action === 'confirm') setSpin(!spin);
		else if (action === 'context' || action === 'secondary') setWho(who === 'beeps' ? 'maggie' : 'beeps');
		else return false;
		sfx.play('button', 1.2, 0.5);
		return true;
	},
});
window.__b333psBeepsInput = inp;

function fit() { renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1)); renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', fit); fit();
let frames = 0;
function frame(now) {
	const t = (now - t0) / 1000;
	if (spin) yaw += 0.008;
	beeps.pose(kind, t);
	const h = (kind === 'drive' ? 0.85 : 1.05) + (dist < 2.6 ? (2.6 - dist) * 0.75 : 0);   // (up close, it is his face you are looking at)
	camera.position.set(Math.sin(yaw) * dist, h + 0.35, Math.cos(yaw) * dist); camera.lookAt(0, h, 0);
	renderer.render(scene, camera);
	frames++;
	requestAnimationFrame(frame);
}
window.__b333psBeeps = { get beeps() { return PEOPLE.beeps; }, people: PEOPLE, who: () => who, setWho, frames: () => frames, pose: () => kind, setPose, spin: () => spin, setSpin, view: () => ({ yaw, dist }), look: (y, d) => { yaw = y; if (d) dist = d; setSpin(false); } };
requestAnimationFrame(frame);
