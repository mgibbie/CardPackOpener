// b333ps_engine_test.mjs — b333ps simulator: THERE IS NO ENGINE SOUND (owner, 2026-12-10: "remove the engine sounds
// from the b333ps simulator"; b333ps/js/engine.js). Driving makes no sound and builds no sound at all; the tyres still
// squeal when they slide; and everything is silent when the site's sounds are off. Node only: no sound is made here.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const E = await import(pathToFileURL(path.resolve(HERE, '../..', 'b333ps/js/engine.js')).href);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;
/** A stand-in for the browser's sound: counts what is built. */
function fakeWin() {
	const made = { ctx: 0, osc: 0, noise: 0, gains: [] };
	const node = () => ({ connect() {}, start() {}, gain: { value: 0, setTargetAtTime(v) { this.value = v; } }, frequency: { value: 0, setTargetAtTime() {} }, Q: { value: 0 } });
	class AudioContext {
		constructor() { made.ctx++; this.sampleRate = 8000; this.currentTime = 0; this.state = 'running'; this.destination = {}; }
		createGain() { const g = node(); made.gains.push(g); return g; }
		createOscillator() { made.osc++; return node(); }
		createBiquadFilter() { return node(); }
		createBuffer(c, len) { return { getChannelData: () => new Float32Array(len) }; }
		createBufferSource() { made.noise++; return node(); }
	}
	return { made, win: { AudioContext, document: { hidden: false } } };
}
const ON = { enabled: () => true, unlocked: () => true };

{
	// every vehicle, at every speed, pedal down, boosting: silent
	const all = [];
	for (const kind of ['car', 'moped', 'bike', 'board', 'tank']) for (const speed of [0, 6, 20, 39, 400]) for (const gas of [0, 1]) for (const boost of [0, 1]) all.push(E.engineOf({ kind, speed, top: 40, gas, boost, on: true }));
	A(all.length === 100 && all.every((e) => e.hz === 0 && e.vol === 0), 'no vehicle has an engine sound: at rest, under the pedal, flat out or boosting, the note and the volume are 0', J(all.filter((e) => e.hz || e.vol).slice(0, 3)));
}
{
	// driving flat out with the site's sounds ON: nothing is heard, and nothing is even built
	const { made, win } = fakeWin(), e = E.makeEngine(ON, win);
	for (let i = 0; i < 50; i++) e.set({ kind: 'car', speed: i, top: 40, gas: 1, boost: i > 40 ? 1 : 0, on: true, skid: false });
	const s = e.state();
	A(made.ctx === 0 && made.osc === 0 && !s.live && !s.muted && s.vol === 0 && s.hz === 0 && s.skid === 0, 'driving, sounds on: no engine is heard, and no sound is built at all', J([made.ctx, made.osc, s]));
	// a slide: the tyres squeal (noise, not a tone), and stop when the slide does
	e.set({ kind: 'car', speed: 30, top: 40, gas: 1, on: true, skid: true });
	const sliding = e.state();
	e.set({ kind: 'car', speed: 30, top: 40, gas: 1, on: true, skid: false });
	const after = e.state();
	A(made.ctx === 1 && made.noise === 1 && made.osc === 0 && sliding.live && sliding.skid === E.ENGINE.SKID && sliding.vol === 0 && sliding.hz === 0 && after.skid === 0, 'a slide still squeals (noise only: no tone is ever made), and stops with the slide', J([made.osc, made.noise, sliding, after]));
}
{
	// the sounds are off (or nothing has been pressed yet): nothing is made at all
	let made = 0; const win = { AudioContext: class { constructor() { made++; throw new Error('no'); } }, document: { hidden: false } };
	const off = E.makeEngine({ enabled: () => false, unlocked: () => true }, win); off.set({ kind: 'car', speed: 20, top: 40, gas: 1, on: true, skid: true });
	const early = E.makeEngine({ enabled: () => true, unlocked: () => false }, win); early.set({ kind: 'car', speed: 20, top: 40, gas: 1, on: true, skid: true });
	const hidden = E.makeEngine(ON, { ...win, document: { hidden: true } }); hidden.set({ kind: 'car', speed: 20, top: 40, gas: 1, on: true, skid: true });
	A(made === 0 && [off, early, hidden].every((e) => { const s = e.state(); return s.muted && s.vol === 0 && s.skid === 0 && !s.live; }), 'with the site\'s sounds off, before the first press, or with the page out of sight: silent, and nothing is even made', J([off.state(), early.state(), hidden.state()]));
	const on = E.makeEngine(ON, win); on.set({ kind: 'car', speed: 20, top: 40, gas: 1, on: true, skid: true }); on.set({ kind: 'car', speed: 20, top: 40, gas: 1, on: true, skid: true });
	A(made === 1 && !on.state().live, 'a browser that cannot make sound is asked once and then left alone; the game goes on', J({ made, state: on.state() }));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
