// flatlands/js/live.js — what a watcher of a live world is sent. (Plans/FLATLANDS_PLAN.md section 10)
//
// A world played alone publishes its run's keyframe and tape (main.js). A co-op session's input is a word for each
// seat each tick: Lanes below holds a tape for each, and makeRecorder() starts a recording (where the world stands,
// and every word from now) that the page renews every half minute and publishes.
// Flatlands keeps no replays and takes no bets (owner, 2026-12-01): a recording here is only ever what is being
// watched right now.
import { Tape } from '../../site/plat/tape.js';

/**
 * The input of a world with several players (co-op): a tape for each seat, read and written a tick at a time as an
 * array of words. As text: 'L<n>|<tape>|<tape>...'. It has a Tape's push / at / length / encode, so what a
 * watcher is sent is made and read the same way for both (decodeTape reads either).
 */
export class Lanes {
	constructor(n) { this.tapes = Array.from({ length: n }, () => new Tape()); }
	get length() { return this.tapes[0].length; }
	push(words) { for (let i = 0; i < this.tapes.length; i++) this.tapes[i].push(words[i] || 0); }
	at(t) { return this.tapes.map((x) => x.at(t)); }
	encode() { return 'L' + this.tapes.length + '|' + this.tapes.map((x) => x.encode()).join('|'); }
	static decode(str) {
		const parts = String(str).split('|'), n = Number(parts[0].slice(1));
		if (parts[0][0] !== 'L' || !(n >= 2 && n <= 4) || parts.length !== n + 1) throw new Error('lanes: not a co-op tape');
		const l = new Lanes(n);
		l.tapes = parts.slice(1).map((p) => Tape.decode(p));
		if (l.tapes.some((x) => x.length !== l.tapes[0].length)) throw new Error('lanes: the seats\' tapes differ in length');
		return l;
	}
}
export const decodeTape = (str) => (typeof str === 'string' && str[0] === 'L' ? Lanes.decode(str) : Tape.decode(str));

/** A recording from now. With several players in the world it holds every seat's words, whose eyes it is seen through (state.view) and their names. */
export function makeRecorder(E, state, kind, names = null) {
	const n = E.seatCount ? E.seatCount(state) : 1;
	return { kind, key: JSON.stringify(E.snapshot(state)), tape: n > 1 ? new Lanes(n) : new Tape(), from: state.t, seed: state.seed, rules: E.RULES_REV, ...(n > 1 ? { view: state.view | 0, names: (names || []).slice(0, n).map((x) => String(x).slice(0, 40)) } : {}) };
}
