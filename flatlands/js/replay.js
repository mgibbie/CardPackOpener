// flatlands/js/replay.js — Flatlands' replays. (Plans/FLATLANDS_PLAN.md section 10: "a session's start state + its
// input tape, capped at the last 30 minutes. Each boss fight is saved as its own replay. Device list, ?replay=, and
// &t= clips.")
//
// A replay is where the world stood (the engine's snapshot: the seed and the chunks that changed) and every input
// word since. The viewer (watch.js) runs the game's own rules on them, so what is shown is what was played.
//
//   const rec = makeRecorder(E, state, kind)      kind: 'session' | 'hart' | 'blightheart'       rec.tape.push(word) each tick
//   keepReplay(rec, about) -> its id               on this device (LIST_KEY), the newest LIST_MAX kept
//   listReplays()  openReplay(id) -> { key, tape, ... } | null
// A world is not a few bytes, so a replay lives on the device it was played on: its id is `local-<when>`, and
// /flatlands/?replay=<id> opens it there. (site/replaylib.js lists them: DEVICE_LISTS.)
import { Tape } from '../../site/plat/tape.js';

export const LIST_KEY = 'magepunk_flatlands_replays_v1', LIST_MAX = 8;
export const REPLAY_RE = /^local-\d{10,16}$/;
export const SESSION_TICKS = 30 * 60 * 60;   // a session's replay holds the last 15 to 30 minutes (main.js)
export const KEY_MAX = 600000;               // a start state bigger than this is not kept (the device's storage is small)

/**
 * The input of a world with several players (co-op): a tape for each seat, read and written a tick at a time as an
 * array of words. As text: 'L<n>|<tape>|<tape>...'. It has a Tape's push / at / length / encode, so what a
 * watcher is sent is made and read the same way for both (decodeTape reads either). A co-op session is shown live
 * only: it is not kept as a replay, and no bets are taken on it (owner, 2026-12-01).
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
const ls = () => { try { return localStorage; } catch (e) { return null; } };
export function listReplays() {
	try { const j = JSON.parse((ls() && ls().getItem(LIST_KEY)) || '[]'); return Array.isArray(j) ? j.filter((r) => r && REPLAY_RE.test(String(r.id)) && typeof r.key === 'string' && typeof r.tape === 'string') : []; } catch (e) { return []; }
}
/** Keeps a recording on this device. about: { won, text }. -> its id, or '' (nothing recorded, too big, or no room) */
export function keepReplay(rec, about = {}, now = Date.now()) {
	if (!rec || !rec.tape.length || rec.key.length > KEY_MAX || !ls()) return '';
	let list = listReplays();
	let when = Math.floor(now); while (list.some((r) => r.id === 'local-' + when)) when++;
	const entry = { id: 'local-' + when, when, kind: rec.kind, ticks: rec.tape.length, won: about.won ? 1 : 0, rules: rec.rules || 1, text: String(about.text || '').slice(0, 80), key: rec.key, tape: rec.tape.encode() };
	list = [entry, ...list].slice(0, LIST_MAX);
	// (storage full: the oldest go, one at a time, until it fits; the new one is never the one dropped unless it alone will not fit)
	for (; list.length; list.pop()) { try { ls().setItem(LIST_KEY, JSON.stringify(list)); return entry.id; } catch (e) { if (list.length === 1) break; } }
	return '';
}
/** -> { id, kind, ticks, won, text, when, key: the start state's JSON text, tape: a Tape } | null */
export function openReplay(id) {
	const r = listReplays().find((q) => q.id === String(id || ''));
	if (!r) return null;
	try { const tape = Tape.decode(r.tape); JSON.parse(r.key); return { ...r, tape }; } catch (e) { return null; }
}
/** A line for a list: what it is and how long. */
export function replayLabel(r) {
	const sec = Math.floor((r.ticks || 0) / 60), len = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
	return 'Flatlands · ' + (r.kind === 'hart' ? 'the Bramble Hart' + (r.won ? ', beaten' : '') : r.kind === 'blightheart' ? 'the Blight Heart' + (r.won ? ', beaten' : '') : r.kind === 'wyrm' ? 'the Ashen Wyrm' + (r.won ? ', slain' : '') : 'a session') + ' · ' + len;
}
