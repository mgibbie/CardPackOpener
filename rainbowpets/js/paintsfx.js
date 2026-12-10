// paintsfx.js — RAINBOW PETS, the sound of paint (owner, 2026-12-10: polish step 4, "squelch, splat, drip, brush").
// No sound files: each sound is a short RECIPE of layers (filtered noise for the wet part, a sliding tone for the
// "bloop"), played through the kit's own audio (micatro/js/ui/sound.js: the same 🔊 switch, the same volume, nothing
// before the first tap). Every swatch has its own pitch, low for black and high for white, so a splat of blue does not
// sound like a splat of red.
// Sound only: nothing here is read by the rules, and a match plays the same with it off.

/** A swatch's pitch (a factor on every frequency of a recipe): black lowest, white highest, the wheel in between. */
export const PITCH = Object.freeze({ K: 0.7, R: 0.84, O: 0.94, Y: 1, G: 1.12, B: 1.26, P: 1.41, W: 1.6 });

// A layer: k 'noise' | 'tone'; f: the frequencies it slides through (Hz, evenly over its time); type + q: the noise's
// filter; a: attack (s), d: how long it rings (s), g: how loud (0..1), at: when it starts (s), wob: a wobble (Hz).
const n = (f, d, g, o = {}) => ({ k: 'noise', f, d, g, a: 0.004, type: 'lowpass', q: 1, at: 0, ...o });
const t = (f, d, g, o = {}) => ({ k: 'tone', f, d, g, a: 0.003, at: 0, ...o });
export const RECIPES = Object.freeze({
	// paint landing: a wet slap, a low bloop under it, a spray of fine drops after it
	splat: [n([2200, 320], 0.24, 0.85), t([230, 72], 0.17, 0.6), n([3400, 1100], 0.08, 0.3, { type: 'bandpass', q: 3, at: 0.035 })],
	// a brush stroke: a soft swish that opens and closes
	brush: [n([700, 2400, 1300], 0.3, 0.4, { type: 'bandpass', q: 0.8, a: 0.06 })],
	// thick paint moving: a squelch
	squelch: [n([450, 1500, 380], 0.3, 0.6, { type: 'bandpass', q: 6, a: 0.02 }), t([140, 270, 110], 0.26, 0.3, { a: 0.01 })],
	// one drop
	drip: [t([520, 1250], 0.09, 0.45)],
	// a Pet set down on a spot: a soft plop
	plop: [t([430, 160], 0.13, 0.55), n([900, 300], 0.06, 0.22)],
	// a card drawn, a small thing done: a pop
	pop: [t([300, 900], 0.07, 0.5)],
	// paint gathering to be thrown: it bubbles
	gather: [t([150, 230, 170, 260, 190], 0.7, 0.22, { a: 0.05, wob: 11 }), n([300, 700, 400], 0.7, 0.2, { type: 'bandpass', q: 5, a: 0.08 })],
	// the throw itself: a rising rush of air
	fling: [n([380, 3200], 0.3, 0.5, { type: 'bandpass', q: 1.4, a: 0.14 })],
	// a wipe-out: two splats at once and something breaking under them
	wipe: [n([2600, 240], 0.4, 0.9), t([190, 48], 0.36, 0.7), n([1500, 260], 0.3, 0.6, { at: 0.07 }), n([4200, 1800], 0.12, 0.3, { type: 'bandpass', q: 2, at: 0.1 })],
	// a power: four bright notes going up
	sparkle: [t([880, 900], 0.12, 0.3), t([1108, 1130], 0.12, 0.28, { at: 0.07 }), t([1318, 1340], 0.12, 0.26, { at: 0.14 }), t([1760, 1800], 0.2, 0.24, { at: 0.21 })],
	// a throw stopped by a Newspaper: a dull thud and a flap
	thud: [t([150, 60], 0.14, 0.7), n([1200, 500], 0.09, 0.4, { type: 'bandpass', q: 1 })],
});

const asked = [];
/** What has been asked for (name, swatch), newest last, for the tests: it is kept whether or not the sound is on. */
export const paintLog = () => asked.slice();

let noiseBuf = null, lastAt = {};
function noise(ctx) {
	if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
	noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
	const d = noiseBuf.getChannelData(0); let s = 22222;
	for (let i = 0; i < d.length; i++) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; d[i] = s / 2147483648 - 1; }
	return noiseBuf;
}
function ramp(param, f, t0, d, k) {
	param.setValueAtTime(Math.max(20, f[0] * k), t0);
	for (let i = 1; i < f.length; i++) param.exponentialRampToValueAtTime(Math.max(20, f[i] * k), t0 + d * (i / (f.length - 1)));
}
/**
 * Plays a recipe. sound: the kit's Sound (its ctx and master, its 🔊 switch). o.c: a swatch letter (its pitch);
 * o.vol: 0..1.5; o.pitch: a further factor. -> true if it was played.
 */
export function paintSfx(sound, name, o = {}) {
	const layers = RECIPES[name];
	if (!layers) return false;
	asked.push([name, o.c || null]); if (asked.length > 60) asked.shift();
	const ctx = sound && sound.sfx ? sound.ctx : null;
	if (!ctx || !sound.master) return false;
	const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
	if (lastAt[name] != null && nowMs - lastAt[name] < 40) return false;   // (a burst of the same sound is one sound)
	lastAt[name] = nowMs;
	const k = (PITCH[o.c] || 1) * (o.pitch || 1), vol = Math.max(0, Math.min(1.5, o.vol == null ? 1 : o.vol));
	try {
		for (const L of layers) {
			const t0 = ctx.currentTime + 0.005 + (L.at || 0), g = ctx.createGain();
			g.gain.setValueAtTime(0.0001, t0);
			g.gain.exponentialRampToValueAtTime(Math.max(0.0002, L.g * vol), t0 + L.a);
			g.gain.exponentialRampToValueAtTime(0.0001, t0 + L.a + L.d);
			g.connect(sound.master);
			let src;
			if (L.k === 'noise') {
				src = ctx.createBufferSource(); src.buffer = noise(ctx); src.loop = true;
				const flt = ctx.createBiquadFilter(); flt.type = L.type; flt.Q.value = L.q; ramp(flt.frequency, L.f, t0, L.a + L.d, k);
				src.connect(flt); flt.connect(g);
			} else {
				src = ctx.createOscillator(); src.type = 'sine'; ramp(src.frequency, L.f, t0, L.a + L.d, k);
				if (L.wob) { const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = L.wob; lg.gain.value = 30 * k; lfo.connect(lg); lg.connect(src.frequency); lfo.start(t0); lfo.stop(t0 + L.a + L.d + 0.05); }
				src.connect(g);
			}
			src.start(t0); src.stop(t0 + L.a + L.d + 0.05);
		}
	} catch (e) { return false; }
	return true;
}
