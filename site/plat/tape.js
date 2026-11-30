// site/plat/tape.js — input tapes, and exact resume, for the platformers.
//
// A platformer's whole input on one tick is a MASK: one bit per button (buttons() below names them). A TAPE is the
// mask of every tick, run-length coded, so a replay is "the seed + the tape" and a 20-minute run is a few tens of KB.
//
//   const B = buttons(['left', 'right', 'up', 'down', 'jump', 'swing']);
//   const mask = B.pack({ left: true, jump: true });     B.has(mask, 'jump')     B.hit(prev, mask, 'jump')
//
//   const tape = new Tape();   tape.push(mask) each tick;   tape.at(t);   tape.length
//   tape.encode() -> 't1;0*40,g,h*12,...'   Tape.decode(str)   tape.slice(from)   tape.append(otherTape)
//
// EXACT RESUME (Plans/DESCENT_PLAN.md section 13): a Run holds a KEYFRAME (the engine's snapshot at a chosen tick,
// e.g. a level's start), the tape since it, and a GUARD (a full snapshot about every 10 s).
//
//   const run = new Run(engine, state);    // engine = { step(state, mask), snapshot(state) -> JSON, restore(json) -> state }
//   run.tick(mask)                         // records the mask and steps the state
//   run.keyframe()                         // "the level starts here": a new keyframe, an empty tape
//   const save = run.save()                // plain JSON, small: write it about once a second and on pagehide
//   const { run, drift } = Run.resume(engine, save)
//       loads the keyframe and fast-forwards the tape with no drawing, to the exact tick the save was made on. On the
//       way it passes the guard's tick: the state there must equal the guard's snapshot. If it does not, that is a
//       determinism bug: `drift` says where, and the run carries on FROM THE GUARD's snapshot, so the player still
//       gets their run back.
const VERSION = 't1';

/** Names for the bits of a mask (up to 30 buttons). */
export function buttons(names) {
	if (names.length > 30) throw new Error('tape: at most 30 buttons');
	const bit = {};
	names.forEach((n, i) => { bit[n] = 1 << i; });
	return {
		names: names.slice(), bit,
		pack: (held) => { let m = 0; for (const n of names) if (held[n]) m |= bit[n]; return m; },
		unpack: (mask) => { const o = {}; for (const n of names) o[n] = !!(mask & bit[n]); return o; },
		has: (mask, name) => !!(mask & bit[name]),
		/** Pressed on this tick: held now, not held on the tick before. */
		hit: (prev, mask, name) => !!(mask & bit[name]) && !(prev & bit[name]),
		/** Let go on this tick. */
		let: (prev, mask, name) => !(mask & bit[name]) && !!(prev & bit[name]),
	};
}

export class Tape {
	constructor() { this.runs = []; this.length = 0; this._i = 0; this._t0 = 0; }   // runs: [mask, count, mask, count, ...]; (_i, _t0): the reading place
	push(mask) {
		const r = this.runs, n = r.length;
		if (n && r[n - 2] === mask) r[n - 1]++; else r.push(mask, 1);
		this.length++;
	}
	/** The mask of tick t (0 past the end: nothing held). Reading ticks in order is O(1) each. */
	at(t) {
		if (t < 0 || t >= this.length) return 0;
		const r = this.runs;
		if (t < this._t0) { this._i = 0; this._t0 = 0; }
		while (t >= this._t0 + r[this._i + 1]) { this._t0 += r[this._i + 1]; this._i += 2; }
		return r[this._i];
	}
	/** A new tape of the ticks from..end. */
	slice(from) {
		const out = new Tape();
		let t0 = 0;
		for (let i = 0; i < this.runs.length; i += 2) {
			const n = this.runs[i + 1], skip = Math.max(0, from - t0);
			if (skip < n) { const m = this.runs[i], k = n - skip, o = out.runs, q = o.length; if (q && o[q - 2] === m) o[q - 1] += k; else o.push(m, k); out.length += k; }
			t0 += n;
		}
		return out;
	}
	/** Adds another tape's ticks to the end of this one. */
	append(other) {
		for (let i = 0; i < other.runs.length; i += 2) {
			const m = other.runs[i], k = other.runs[i + 1], r = this.runs, n = r.length;
			if (n && r[n - 2] === m) r[n - 1] += k; else r.push(m, k);
			this.length += k;
		}
		return this;
	}
	/** A compact string: masks and counts in base 36, a count of 1 left out. */
	encode() {
		const parts = [];
		for (let i = 0; i < this.runs.length; i += 2) parts.push(this.runs[i].toString(36) + (this.runs[i + 1] > 1 ? '*' + this.runs[i + 1].toString(36) : ''));
		return VERSION + ';' + parts.join(',');
	}
	static decode(str) {
		const tape = new Tape();
		if (typeof str !== 'string' || str.slice(0, VERSION.length + 1) !== VERSION + ';') throw new Error('tape: not a ' + VERSION + ' tape');
		const body = str.slice(VERSION.length + 1);
		if (!body) return tape;
		for (const p of body.split(',')) {
			const [m, c] = p.split('*'), mask = parseInt(m, 36), n = c === undefined ? 1 : parseInt(c, 36);
			if (!Number.isSafeInteger(mask) || !Number.isSafeInteger(n) || mask < 0 || n < 1) throw new Error('tape: a bad run "' + p + '"');
			const r = tape.runs, q = r.length;
			if (q && r[q - 2] === mask) r[q - 1] += n; else r.push(mask, n);
			tape.length += n;
		}
		return tape;
	}
}

/** FNV-1a of a value's JSON: two snapshots are the same state exactly when their JSON is the same text. */
export function hashJSON(v) {
	const s = typeof v === 'string' ? v : JSON.stringify(v);
	let h = 0x811c9dc5;
	for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
	return h >>> 0;
}

export const RUN_FORMAT = 1;

export class Run {
	/** opts.guardEvery: ticks between guard snapshots (600 = 10 s at 60 ticks a second). */
	constructor(engine, state, opts = {}) {
		this.engine = engine; this.state = state;
		this.guardEvery = opts.guardEvery || 600;
		this.t = 0;                         // ticks since the keyframe
		this.total = opts.total || 0;       // ticks since the run began (the keyframes before this one included)
		this.key = JSON.stringify(engine.snapshot(state));
		this.tape = new Tape();
		this.guard = null;                  // { t, snap } (snap = the JSON text)
	}
	tick(mask) {
		this.tape.push(mask);
		this.engine.step(this.state, mask);
		this.t++; this.total++;
		if (this.t % this.guardEvery === 0) this.guard = { t: this.t, snap: JSON.stringify(this.engine.snapshot(this.state)) };
	}
	/** Makes this tick the new keyframe (a level's start): the tape and the guard start again. */
	keyframe() {
		this.key = JSON.stringify(this.engine.snapshot(this.state));
		this.tape = new Tape(); this.t = 0; this.guard = null;
	}
	save() { return { v: RUN_FORMAT, key: this.key, tape: this.tape.encode(), t: this.t, total: this.total, guard: this.guard, guardEvery: this.guardEvery }; }
	/** -> { run, drift }: drift is null, or { t, want, got } (hashes) when the fast-forward did not reach the guard's state. */
	static resume(engine, save) {
		if (!save || save.v !== RUN_FORMAT) throw new Error('run: a save of format ' + (save && save.v) + ', this reads ' + RUN_FORMAT);
		const tape = Tape.decode(save.tape);
		if (tape.length !== save.t) throw new Error('run: the tape holds ' + tape.length + ' ticks, the save says ' + save.t);
		const run = new Run(engine, engine.restore(JSON.parse(save.key)), { guardEvery: save.guardEvery, total: save.total - save.t });
		run.key = save.key;
		const g = save.guard && save.guard.t <= save.t ? save.guard : null;
		let drift = null;
		for (let t = 0; t < tape.length; t++) {
			engine.step(run.state, tape.at(t));
			if (g && t + 1 === g.t) {
				const got = JSON.stringify(engine.snapshot(run.state));
				if (got !== g.snap) { drift = { t: g.t, want: hashJSON(g.snap), got: hashJSON(got) }; run.state = engine.restore(JSON.parse(g.snap)); }
			}
		}
		run.tape = tape; run.t = save.t; run.total = save.total; run.guard = g;
		return { run, drift };
	}
}
