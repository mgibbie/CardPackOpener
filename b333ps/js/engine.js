// b333ps/js/engine.js — what the car sounds like: its engine, and its tyres when they slide. (Owner, 2026-12-04: "keep
// improving the game".) Sound effects only, made here from plain tones and noise: no file, no music. Nothing in the
// rules reads it.
//
// It obeys the site's one sound setting (site/ui/sfx.js: off there is off here) and, like every sound on the site,
// makes nothing before the first press or key.
//
//   engineOf({ kind, speed, top, gas, boost, on }) -> { hz, vol }     no DOM: what the engine should be doing now
//       kind   'car' | 'moped' (a bike and a skateboard have no engine: vol 0)      on: someone is driving it
//       The note climbs through four gears, dropping back at each change, as a car's does.
//   makeEngine(sfx) -> { set({ ...the same, skid }), state() -> { live, hz, vol, skid, muted } }
//       set() once a tick. The sound follows a little behind (it does not click or jump).
// Every number here is a first guess: nobody has listened to any of it on a phone.
export const ENGINE = Object.freeze({
	GEARS: 4, IDLE: 46, SPAN: 96,          // the note at rest (Hz), and how far it climbs in a gear
	GEAR_UP: 9,                            // each gear starts this much higher than the last
	MOPED: 2.1,                            // a moped's little engine: this many times higher
	QUIET: 0.16, LOUD: 0.5,                // how loud at rest, and flat out with the pedal down (of this engine's own volume)
	BOOST: 1.18,                           // a boost lifts the note
	MASTER: 0.2,                           // all of it, under the site's other sounds
	SKID: 0.3, SKID_HZ: 1500,
	FOLLOW: 0.06,                          // seconds the sound takes to follow
});

export function engineOf({ kind = 'car', speed = 0, top = 38, gas = 0, boost = 0, on = true } = {}) {
	if (!on || (kind !== 'car' && kind !== 'moped')) return { hz: 0, vol: 0 };
	const r = Math.max(0, Math.min(0.9999, Math.abs(speed) / Math.max(1, top))), g = Math.min(ENGINE.GEARS - 1, Math.floor(r * ENGINE.GEARS)), within = r * ENGINE.GEARS - g;
	// (in first the note starts from rest; in the others from part way up, where the change left it)
	const rev = g === 0 ? within : 0.3 + 0.7 * within, pedal = Math.max(0, Math.min(1, gas));
	const hz = (ENGINE.IDLE + rev * ENGINE.SPAN + g * ENGINE.GEAR_UP) * (kind === 'moped' ? ENGINE.MOPED : 1) * (boost > 0 ? ENGINE.BOOST : 1);
	const vol = Math.min(1, ENGINE.QUIET + (ENGINE.LOUD - ENGINE.QUIET) * (0.6 * pedal + 0.4 * rev) + (boost > 0 ? 0.15 : 0));
	return { hz, vol };
}

export function makeEngine(sfx, win = globalThis) {
	let ctx = null, a = null, b = null, tone = null, gain = null, hiss = null, hissGain = null, broken = false;
	const now = { live: false, hz: 0, vol: 0, skid: 0, muted: true };
	function begin() {
		if (ctx || broken) return;
		try {
			const AC = win.AudioContext || win.webkitAudioContext; if (!AC) { broken = true; return; }
			ctx = new AC();
			const out = ctx.createGain(); out.gain.value = ENGINE.MASTER; out.connect(ctx.destination);
			// the engine: two rough tones a little apart (they beat, as cylinders do), softened
			tone = ctx.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 420; tone.Q.value = 0.7;
			gain = ctx.createGain(); gain.gain.value = 0; tone.connect(gain); gain.connect(out);
			a = ctx.createOscillator(); a.type = 'sawtooth'; b = ctx.createOscillator(); b.type = 'square';
			const half = ctx.createGain(); half.gain.value = 0.45; a.connect(tone); b.connect(half); half.connect(tone);
			a.frequency.value = ENGINE.IDLE; b.frequency.value = ENGINE.IDLE / 2; a.start(); b.start();
			// the tyres: a hiss, narrowed to a squeal
			const len = ctx.sampleRate, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0); let s = 22222;
			for (let i = 0; i < len; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; }
			hiss = ctx.createBufferSource(); hiss.buffer = buf; hiss.loop = true;
			const band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = ENGINE.SKID_HZ; band.Q.value = 2.2;
			hissGain = ctx.createGain(); hissGain.gain.value = 0; hiss.connect(band); band.connect(hissGain); hissGain.connect(out); hiss.start();
			now.live = true;
		} catch { broken = true; ctx = null; }
	}
	return {
		set(st) {
			const want = engineOf(st), muted = !sfx.enabled() || !sfx.unlocked() || !!(win.document && win.document.hidden);
			now.hz = want.hz; now.vol = muted ? 0 : want.vol; now.skid = muted || !st.skid ? 0 : ENGINE.SKID; now.muted = muted;
			if (!ctx && !muted && (want.vol > 0 || st.skid)) begin();
			if (!ctx) return;
			if (ctx.state === 'suspended' && !muted) ctx.resume().catch(() => {});
			const t = ctx.currentTime, k = ENGINE.FOLLOW;
			if (want.hz > 0) { a.frequency.setTargetAtTime(want.hz, t, k); b.frequency.setTargetAtTime(want.hz / 2 * 1.012, t, k); tone.frequency.setTargetAtTime(260 + want.hz * 3.2, t, k); }
			gain.gain.setTargetAtTime(now.vol, t, k); hissGain.gain.setTargetAtTime(now.skid, t, 0.04);
		},
		state: () => ({ ...now, running: !!ctx && ctx.state === 'running' }),
	};
}
