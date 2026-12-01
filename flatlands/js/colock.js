// flatlands/js/colock.js — Flatlands co-op: lockstep, over the relay Descent already has (server/relay/, which runs
// descent/js/lockstep.js's Log). Pure rules: no DOM, no socket. (Plans/FLATLANDS_PLAN.md stage 10)
//
// Every browser runs the whole world; only each player's input WORD for each tick crosses the wire, and a tick is
// stepped when every seat's word for it is held. The engine is exact, so everyone has the same world.
//
// The relay passes numbers below 2^30 and knows nothing of what they mean. A Flatlands word is bigger than that
// (an input word is 32 bits, an action word more), so a word goes as TWO of the relay's ticks: the low 30 bits, then
// the rest. Everything the relay counts (t, from, at) is therefore in HALF TICKS, always even here; a game tick is
// two of them. A seat that is away holds 0 and 0: the word 0, which the engine reads as "not here" (engine.js HERE).
//
// What differs from Descent's Session besides that: ACTION words (the pack's business: a craft, a purchase) are never
// repeated and never dropped. They wait in a queue and go out one to a tick, in place of that tick's buttons.
import { LS, Line } from '../../descent/js/lockstep.js';

const P = 2 ** 30;
export const CL = Object.freeze({ HASH_EVERY: 600, KEY_EVERY: 3600 });   // game ticks: a hash every 10 s, a keyframe every minute
const lo = (w) => w % P, hi = (w) => Math.floor(w / P);

// A world, packed to cross the wire: gzip, as base64 text behind 'z1:'. The relay and the site's API hold at most
// 600,000 characters, and a world that has been dug and built in for long is more than that as plain JSON; packed, it
// is several times smaller. (Text with no 'z1:' is taken as it is: a browser with no CompressionStream sends it plain.)
const Z = 'z1:';
export async function pack(text) {
	if (typeof CompressionStream === 'undefined') return text;
	const bytes = new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
	let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
	return Z + btoa(bin);
}
export async function unpack(text) {
	if (typeof text !== 'string' || !text.startsWith(Z)) return text;
	const bin = atob(text.slice(Z.length)), bytes = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
	return await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
}

export class Session {
	/** seat, seats; at / lines / away / mine: the relay's hand-over (half ticks), as descent/js/lockstep.js. isAct(word). */
	constructor({ seat, seats, at = 0, lines = null, away = null, mine = null, isAct = () => false }) {
		this.seat = seat; this.n = seats; this.h = at; this.isAct = isAct;
		this.line = Array.from({ length: seats }, (_, s) => { const l = lines && lines[s]; const line = new Line(l ? l.from : at, l ? l.m.slice() : []); line.trim(at); return line; });
		this.away = Array.from({ length: seats }, (_, s) => (away && away[s] != null ? away[s] : -1));
		this.away[seat] = -1;
		if (mine != null) this.line[seat].pad(mine + (mine & 1));
		this.unsent = this.line[seat].next;
		this.broken = ''; this.idle = 0; this.frames = 0; this.desync = -1;
		this.acts = [];   // action words waiting to go out
	}
	/** The game tick the state I hold is before. */
	get t() { return this.h / 2; }
	has(s, h) { return this.line[s].has(h) || (this.away[s] >= 0 && h >= this.away[s]); }
	ready() { if (this.broken) return false; for (let s = 0; s < this.n; s++) if (!this.has(s, this.h) || !this.has(s, this.h + 1)) return false; return true; }
	/** How many game ticks could be stepped right now. */
	slack() { let n = Infinity; for (let s = 0; s < this.n; s++) if (!(this.away[s] >= 0 && this.h >= this.away[s])) n = Math.min(n, this.line[s].next - this.h); return n === Infinity ? LS.CATCH : Math.max(0, n >> 1); }
	lead() { let top = this.h; for (let s = 0; s < this.n; s++) if (s !== this.seat && this.away[s] < 0) top = Math.max(top, this.line[s].next); return top; }
	level() { return this.lead() - this.h <= 2 * LS.FAR; }
	/** An action word: it goes out on a tick of its own, once. */
	act(word) { if (this.acts.length < 64) this.acts.push(word); }
	/**
	 * My buttons, once a frame (see lockstep.js Session.press: set down at least DELAY ticks ahead, the lead growing
	 * to LEAD on a slow wire). While I am far behind (catching up), I hold nothing: I am away, and no one waits for me.
	 */
	press(word) {
		const mine = this.line[this.seat], stalled = this.idle > 0;
		this.idle++; this.frames++;
		if (!this.level()) { let upTo = this.lead() + 2 * LS.DELAY; upTo += upTo & 1; while (mine.next < upTo) mine.m.push(0); return; }
		const put = (w) => mine.m.push(lo(w), hi(w)), one = () => put(this.acts.length ? this.acts.shift() : word);
		const lead = (mine.next - this.h) >> 1;
		if (lead < LS.DELAY + 1) { while (mine.next < this.h + 2 * (LS.DELAY + 1)) one(); }
		else if (lead < LS.LEAD && (stalled || this.frames % 32 !== 0)) one();
	}
	flush() {
		const mine = this.line[this.seat];
		if (this.unsent >= mine.next) return null;
		const from = Math.max(this.unsent, mine.from), m = mine.m.slice(from - mine.from, from - mine.from + LS.BATCH);
		this.unsent = from + m.length;
		return { k: 'in', t: from, m };
	}
	/** The words of the tick (one for each seat), and on to the next. Only when ready(). */
	take() {
		const out = new Array(this.n);
		for (let s = 0; s < this.n; s++) { const l = this.line[s]; out[s] = l.has(this.h) ? l.at(this.h) + (l.has(this.h + 1) ? l.at(this.h + 1) : 0) * P : 0; }
		this.h += 2; this.idle = 0;
		if (this.h % 1200 === 0) for (const l of this.line) l.trim(this.h - 2);
		return out;
	}
	receive(msg) {
		if (!msg || typeof msg !== 'object') return;
		const s = msg.s;
		if (msg.k === 'desync') { this.desync = msg.at | 0; return; }
		if (!Number.isInteger(s) || s < 0 || s >= this.n || s === this.seat) return;
		if (msg.k === 'in') { if (this.line[s].add(msg.t, msg.m) < 0) this.broken = 'a gap in seat ' + s + '\'s buttons'; }
		else if (msg.k === 'gone') { this.line[s].pad(msg.from); this.away[s] = msg.from; }
		else if (msg.k === 'back') { if (msg.from < this.h) this.broken = 'seat ' + s + ' came back at a tick already played'; this.line[s].pad(msg.from); this.away[s] = -1; }
	}
}

/**
 * One player's side of a session: the world, stepped as the words arrive.
 *   const co = new CoopRun(E, hashJSON, send);
 *   await co.open(msg, snap) the relay's { k: 'run' }, and the world to begin from (packed or plain): the start the host
 *                            made, or the keyframe the relay handed a player who is back (msg.take.snap). What the relay
 *                            sends meanwhile is held (co.hold() holds from sooner: while the start is being fetched)
 *   co.begin(msg, text)      the same, at once, from plain JSON text
 *   co.receive(msg)          every other message of the run
 *   co.frame(word)           once per 1/60 s: my input word. -> ticks stepped
 *   co.act(word)             an action word (the pack's)
 *   co.state  co.seat  co.session  co.ended  co.waiting
 */
export class CoopRun {
	constructor(E, hashJSON, send) {
		this.E = E; this.hashJSON = hashJSON; this.send = send;
		this.state = null; this.session = null; this.seat = 0; this.info = null; this.ended = false; this.waiting = 0; this.quiet = 0; this.tooBig = false;
		this.held = null;      // messages of a run that has not begun yet
		this.busy = 0;         // packing or unpacking under way (a test waits on it)
		this.before = null; this.after = null;   // the page's: (words) before a tick is stepped, () after
	}
	hold() { if (!this.held) this.held = []; }
	async open(msg, snap) {
		this.hold(); this.busy++;
		try { const text = await unpack(snap); this.begin(msg, text); } finally { this.busy--; }
	}
	begin(msg, snap) {
		const take = msg.take, n = msg.order.length, E = this.E;
		const state = E.restore(JSON.parse(snap));
		if (E.seatCount(state) !== n) throw new Error('flatlands co-op: a world for ' + E.seatCount(state) + ', a room of ' + n);
		this.info = { id: msg.seed, order: msg.order.slice(), names: (msg.names || []).slice() };
		this.seat = msg.you; state.view = msg.you; E.focus(state, msg.you);
		this.state = state;
		this.session = new Session({ seat: msg.you, seats: n, at: take.at, lines: take.lines, away: take.away, mine: take.mine, isAct: E.isAct });
		this.ended = false; this.waiting = 0;
		const held = this.held || []; this.held = null;
		for (const m of held) this.receive(m);
	}
	receive(msg) {
		if (this.held) { this.held.push(msg); return; }
		if (!this.session) return;
		if (msg.k === 'over') { this.ended = true; return; }
		this.session.receive(msg);
	}
	act(word) { if (this.session) this.session.act(word); }
	/** Am I the lowest seat that is here? (That one sends the keyframes.) */
	first() { const s = this.session; for (let i = 0; i < s.seat; i++) if (s.away[i] < 0) return false; return true; }
	/** The world as it stands, for the relay to hand to whoever comes back (packed: it goes a moment later). -> a promise: false if it is too big to send even so */
	key() {
		const snap = JSON.stringify(this.E.snapshot(this.state)), at = this.session.h, session = this.session;
		this.busy++;
		return pack(snap).then((z) => { this.tooBig = z.length > LS.SNAP_MAX; if (!this.tooBig && this.session === session) this.send({ k: 'key', at, snap: z }); return !this.tooBig; }).finally(() => { this.busy--; });
	}
	frame(word, budgetMs = 8) {
		const s = this.session, E = this.E;
		if (!s || this.ended || s.broken) return 0;
		s.press(word);
		let said = false;
		for (let out = s.flush(); out; out = s.flush()) { this.send(out); said = true; }
		this.quiet = said ? 0 : this.quiet + 1;
		if (this.quiet >= 60) { this.quiet = 0; this.send({ k: 'ping' }); }
		const level = s.level(), behind = (s.lead() - s.line[s.seat].next) >> 1, most = level ? (behind > 2 && s.slack() > 1 ? 2 : 1) : LS.CATCH, t0 = level ? 0 : Date.now();
		let n = 0;
		while (n < most && s.ready()) {
			if (s.t % CL.HASH_EVERY === 0) this.send({ k: 'hash', at: s.h, h: this.hashJSON(E.digest(this.state)) });
			const words = s.take();
			if (this.before) this.before(words);
			E.step(this.state, words);
			if (this.after) this.after();
			n++;
			if (s.t % CL.KEY_EVERY === 0 && this.first()) this.key();
			if (!level && (n & 15) === 0 && Date.now() - t0 > budgetMs) break;
		}
		this.waiting = n ? 0 : this.waiting + 1;
		return n;
	}
}
