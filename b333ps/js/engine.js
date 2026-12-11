// b333ps/js/engine.js — what the car sounds like: its tyres when they slide. Sound effects only, made here from noise:
// no file, no music. Nothing in the rules reads it.
//
// THERE IS NO ENGINE SOUND (owner, 2026-12-10: "remove the engine sounds from the b333ps simulator"). The car used to
// hum a note that climbed through four gears; that is gone, for every vehicle. The file and makeEngine keep their names
// because the page (shell.js) and its test hook already call them; engineOf stays to say so: it is always silent.
//
// It obeys the site's one sound setting (site/ui/sfx.js: off there is off here) and, like every sound on the site,
// makes nothing before the first press or key.
//
//   engineOf(...) -> { hz: 0, vol: 0 }                                 always: no vehicle has an engine sound
//   makeEngine(sfx) -> { set({ skid }), state() -> { live, hz, vol, skid, muted } }
//       set() once a tick. hz and vol are always 0. The squeal follows a little behind (it does not click).
export const ENGINE = Object.freeze({
	MASTER: 0.2,                           // all of it, under the site's other sounds
	SKID: 0.3, SKID_HZ: 1500,
});

export function engineOf() { return { hz: 0, vol: 0 }; }

export function makeEngine(sfx, win = globalThis) {
	let ctx = null, hiss = null, hissGain = null, broken = false;
	const now = { live: false, hz: 0, vol: 0, skid: 0, muted: true };
	function begin() {
		if (ctx || broken) return;
		try {
			const AC = win.AudioContext || win.webkitAudioContext; if (!AC) { broken = true; return; }
			ctx = new AC();
			const out = ctx.createGain(); out.gain.value = ENGINE.MASTER; out.connect(ctx.destination);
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
			const muted = !sfx.enabled() || !sfx.unlocked() || !!(win.document && win.document.hidden);
			now.skid = muted || !(st && st.skid) ? 0 : ENGINE.SKID; now.muted = muted;
			if (!ctx && !muted && st && st.skid) begin();   // (nothing is made until a tyre first slides)
			if (!ctx) return;
			if (ctx.state === 'suspended' && !muted) ctx.resume().catch(() => {});
			hissGain.gain.setTargetAtTime(now.skid, ctx.currentTime, 0.04);
		},
		state: () => ({ ...now, running: !!ctx && ctx.state === 'running' }),
	};
}
