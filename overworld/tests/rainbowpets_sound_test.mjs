// rainbowpets_sound_test.mjs — the sound of paint (rainbowpets/js/paintsfx.js). Owner, 2026-12-10 (polish step 4):
// "squelch, splat, drip, brush". The sounds are made, not recorded: each is a recipe of layers. Here, without a page:
// the recipes are sane (short, not too loud, every frequency one a speaker can play), each swatch has its own pitch,
// a recipe played on a (stand-in) audio context builds its layers at that pitch through the kit's master volume, the
// kit's 🔊 switch turns it off, and with no audio at all nothing throws. On a page: rainbowpets_ui_test.
// Pure: node only.   node overworld/tests/rainbowpets_sound_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const P = await import(pathToFileURL(path.join(ROOT, 'rainbowpets/js/paintsfx.js')).href);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 400) : '')); } };

// ---------- the recipes
{
	const names = Object.keys(P.RECIPES);
	A(['splat', 'brush', 'squelch', 'drip', 'plop', 'pop', 'gather', 'fling', 'wipe', 'sparkle', 'thud'].every((n) => names.includes(n)), 'there is a sound for a splat, a brush stroke, a squelch, a drip, a plop, a pop, paint gathering, a throw, a wipe-out, a power and a stopped throw', names);
	const bad = [];
	for (const [name, layers] of Object.entries(P.RECIPES)) for (const L of layers) {
		const end = (L.at || 0) + L.a + L.d;
		if (!(L.k === 'noise' || L.k === 'tone') || !(L.g > 0 && L.g <= 1) || !(L.a > 0 && L.d > 0) || end > 1.2 || !L.f.length || L.f.some((f) => !(f >= 30 && f <= 6000)) || (L.k === 'noise' && !['lowpass', 'bandpass'].includes(L.type))) bad.push(name);
	}
	A(bad.length === 0, 'every layer of every recipe is short (over within 1.2 s), no louder than full, and slides through frequencies a speaker can play', bad);
	const len = (n) => Math.max(...P.RECIPES[n].map((L) => (L.at || 0) + L.a + L.d));
	A(len('drip') < 0.15 && len('pop') < 0.15 && len('wipe') > len('splat') && len('gather') > 0.5, 'a drip and a pop are a blink; a wipe-out rings longer than a splat; paint gathers for a while', [len('drip'), len('splat'), len('wipe'), len('gather')]);
}
// ---------- each swatch its own pitch
{
	const order = ['K', 'R', 'O', 'Y', 'G', 'B', 'P', 'W'], v = order.map((c) => P.PITCH[c]);
	A(v.every((x, i) => x > 0.5 && x < 2 && (!i || x > v[i - 1] * 1.05)) && P.PITCH.Y === 1, 'each of the 8 swatches has its own pitch: black lowest, then round the wheel, white highest (each a clear step from the last)', v);
}
// ---------- played on a stand-in audio context
{
	const made = [];
	const param = (kind) => ({ kind, value: 0, set: [], setValueAtTime(v) { this.set.push(v); }, exponentialRampToValueAtTime(v) { this.set.push(v); } });
	const node = (type) => { const o = { type0: type, connected: [], started: false, stopped: false, frequency: param('f'), gain: param('g'), Q: param('q'), connect(x) { this.connected.push(x); }, start() { this.started = true; }, stop() { this.stopped = true; } }; made.push(o); return o; };
	const master = { name: 'master' };
	const ctx = { sampleRate: 8000, currentTime: 1, createGain: () => node('gain'), createOscillator: () => node('osc'), createBiquadFilter: () => node('filter'), createBufferSource: () => node('noise'), createBuffer: (ch, n) => ({ sampleRate: 8000, getChannelData: () => new Float32Array(n) }) };
	const kit = { sfx: true, ctx, master };
	const before = P.paintLog().length;
	A(P.paintSfx(kit, 'splat', { c: 'B' }) === true, 'a splat of blue is played');
	const gains = made.filter((x) => x.type0 === 'gain'), srcs = made.filter((x) => x.type0 === 'osc' || x.type0 === 'noise');
	A(gains.length === P.RECIPES.splat.length && gains.every((g) => g.connected.includes(master)) && srcs.length === P.RECIPES.splat.length && srcs.every((s) => s.started && s.stopped), 'one voice for each layer of its recipe, each through the kit\'s master volume, each started and stopped', { gains: gains.length, srcs: srcs.length });
	const tone = made.find((x) => x.type0 === 'osc'), want = P.RECIPES.splat.find((L) => L.k === 'tone').f.map((f) => f * P.PITCH.B);
	A(tone && tone.frequency.set.length === want.length && tone.frequency.set.every((f, i) => Math.abs(f - want[i]) < 0.01), 'its tone is at blue\'s pitch', tone && tone.frequency.set);
	made.length = 0;
	A(P.paintSfx(kit, 'splat', { c: 'B' }) === false && made.length === 0, 'the same sound asked again at once is not played twice (a burst is one sound)');
	A(P.paintSfx(kit, 'drip', { c: 'W' }) === true && P.paintSfx(kit, 'no-such-sound') === false, 'another sound plays; a name that is no sound is nothing');
	made.length = 0;
	A(P.paintSfx({ sfx: false, ctx, master }, 'brush') === false && made.length === 0, 'the kit\'s 🔊 switch turns the paint off too');
	A(P.paintSfx({ sfx: true, ctx: null }, 'squelch') === false && P.paintSfx(null, 'plop') === false, 'with no audio (nothing tapped yet, a test) nothing is played and nothing throws');
	const log = P.paintLog().slice(before);
	A(JSON.stringify(log) === JSON.stringify([['splat', 'B'], ['splat', 'B'], ['drip', 'W'], ['brush', null], ['squelch', null], ['plop', null]]), 'what was asked for is kept (for the tests), played or not', log);
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
