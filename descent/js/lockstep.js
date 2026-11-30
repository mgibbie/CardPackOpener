// Descent co-op: lockstep (plan stage 10). The page and the relay both use this file. No DOM, no sockets: pure rules.
//
// Every player runs the whole game. Nothing but BUTTONS crosses the wire: on each tick every seat supplies one mask,
// and a player steps tick T only when they hold every seat's mask for T. The engine is exact, so everyone has the
// same run, tick for tick. A player's own buttons are sent for a tick a little ahead (DELAY), which hides the trip.
//
// Messages (JSON; `s` is a seat):
//   player -> relay   { k: 'in', t, m: [masks] }      my masks for ticks t, t+1, ... (in order, no gaps)
//                     { k: 'key', at, snap }           the run's state before tick `at` (a level's start): for rejoining
//                     { k: 'hash', at, h }             my state's hash before tick `at` (the relay compares them)
//   relay -> player   { k: 'in', s, t, m }             another seat's masks
//                     { k: 'gone', s, from }           seat s left: from that tick on it holds nothing
//                     { k: 'back', s, from }           seat s is here again: its masks resume at that tick
//                     { k: 'desync', at }              two players' hashes differed
//
// REJOIN: the relay keeps the last keyframe and every seat's masks since it (Log below). A player who comes back is
// handed both, replays them (fast, with no drawing) and is level with the others.

export const LS = Object.freeze({
	DELAY: 6,          // ticks ahead that my own buttons are sent for, at least (0.1 s)
	LEAD: 45,          // and at most: on a slow wire the lead grows until no one waits (0.75 s)
	CATCH: 240,        // at most this many ticks stepped in one frame when behind (a rejoin replays at this pace)
	FAR: 60,           // more than this many ticks behind the others, I am replaying to catch up: my buttons do not count
	HASH_EVERY: 120,   // a hash is sent every 2 s
	BATCH: 600,        // the most masks in one message
	SNAP_MAX: 600_000, // characters of a keyframe
	BACK: 60,          // a seat that comes back resumes this many ticks past the furthest tick supplied (no one has stepped that far)
	AHEAD: 1800,       // a seat may not supply more than this many ticks past the slowest present seat
});

const okMask = (m) => Number.isInteger(m) && m >= 0 && m < 0x40000000;

/** One seat's masks from a tick on: { from, m } with m[i] the mask of tick from + i. */
export class Line {
	constructor(from = 0, m = []) { this.from = from; this.m = m; }
	get next() { return this.from + this.m.length; }
	has(t) { return t >= this.from && t < this.next; }
	at(t) { return this.m[t - this.from] | 0; }
	/** Adds masks for ticks t.. : what is already held is skipped; a gap is refused. -> how many were new, or -1 */
	add(t, masks) {
		if (!Number.isInteger(t) || !Array.isArray(masks) || masks.length > LS.BATCH || !masks.every(okMask) || t > this.next) return -1;
		const skip = this.next - t;
		if (skip >= masks.length) return 0;
		for (let i = skip; i < masks.length; i++) this.m.push(masks[i]);
		return masks.length - skip;
	}
	/** Holds nothing (0) up to tick t. */
	pad(t) { while (this.next < t) this.m.push(0); }
	/** Forgets the ticks before t. */
	trim(t) { if (t > this.from) { this.m.splice(0, Math.min(this.m.length, t - this.from)); this.from = t; } }
}

/**
 * One player's side. seat: mine; seats: how many; at: the tick the state I hold is before (0, or a keyframe's);
 * lines / away: what the relay handed a rejoining player ({ seat: { from, m } }, { seat: fromTick }); mine: the tick
 * my own masks resume at (a rejoin).
 */
export class Session {
	constructor({ seat, seats, at = 0, lines = null, away = null, mine = null }) {
		this.seat = seat; this.n = seats; this.t = at;
		this.line = Array.from({ length: seats }, (_, s) => { const l = lines && lines[s]; const line = new Line(l ? l.from : at, l ? l.m.slice() : []); line.trim(at); return line; });
		this.away = Array.from({ length: seats }, (_, s) => (away && away[s] != null ? away[s] : -1));
		this.away[seat] = -1;
		if (mine != null) this.line[seat].pad(mine);
		this.unsent = this.line[seat].next;   // my first tick the relay has not been sent
		this.broken = '';                     // why this session can not go on ('' = it can)
		this.idle = 0; this.frames = 0;       // frames since a tick was last stepped; frames in all
		this.desync = -1;
	}
	has(s, t) { return this.line[s].has(t) || (this.away[s] >= 0 && t >= this.away[s]); }
	/** Can tick this.t be stepped now? */
	ready() { if (this.broken) return false; for (let s = 0; s < this.n; s++) if (!this.has(s, this.t)) return false; return true; }
	/** How many ticks could be stepped right now. */
	slack() { let n = Infinity; for (let s = 0; s < this.n; s++) if (!(this.away[s] >= 0 && this.t >= this.away[s])) n = Math.min(n, this.line[s].next - this.t); return n === Infinity ? LS.CATCH : Math.max(0, n); }
	/** The furthest tick any other present seat has supplied. */
	lead() { let hi = this.t; for (let s = 0; s < this.n; s++) if (s !== this.seat && this.away[s] < 0) hi = Math.max(hi, this.line[s].next); return hi; }
	/** Am I level with the others (not replaying to catch up)? */
	level() { return this.lead() - this.t <= LS.FAR; }
	/**
	 * My buttons, once a frame. They are set down for a tick at least DELAY ahead of the one I am on. One mask goes
	 * down each frame, so on a slow wire (where ticks wait for the others' buttons) the lead grows, up to LEAD, until
	 * no one waits; when nothing has waited for a while it shrinks again, a tick every half second.
	 * While I am far behind (a rejoin), nothing is held, and my line is kept up with the others so no one waits for me.
	 */
	press(mask) {
		const mine = this.line[this.seat], stalled = this.idle > 0;
		this.idle++; this.frames++;
		if (!this.level()) { const upTo = this.lead() + LS.DELAY; while (mine.next < upTo) mine.m.push(0); return; }
		const lead = mine.next - this.t;
		if (lead < LS.DELAY + 1) { while (mine.next < this.t + LS.DELAY + 1) mine.m.push(mask | 0); }
		else if (lead < LS.LEAD && (stalled || this.frames % 32 !== 0)) mine.m.push(mask | 0);
	}
	/** The message for the relay (my masks it has not been sent), or null. */
	flush() {
		const mine = this.line[this.seat];
		if (this.unsent >= mine.next) return null;
		const from = Math.max(this.unsent, mine.from), m = mine.m.slice(from - mine.from, from - mine.from + LS.BATCH);
		this.unsent = from + m.length;
		return { k: 'in', t: from, m };
	}
	/** The masks of tick this.t (one for each seat), and on to the next tick. Only when ready(). */
	take() {
		const out = new Array(this.n);
		for (let s = 0; s < this.n; s++) out[s] = this.line[s].has(this.t) ? this.line[s].at(this.t) : 0;
		this.t++; this.idle = 0;
		if (this.t % 600 === 0) for (const l of this.line) l.trim(this.t - 1);
		return out;
	}
	/** A message from the relay. */
	receive(msg) {
		if (!msg || typeof msg !== 'object') return;
		const s = msg.s;
		if (msg.k === 'desync') { this.desync = msg.at | 0; return; }
		if (!Number.isInteger(s) || s < 0 || s >= this.n || s === this.seat) return;
		if (msg.k === 'in') { if (this.line[s].add(msg.t, msg.m) < 0) this.broken = 'a gap in seat ' + s + '\'s buttons'; }
		else if (msg.k === 'gone') { this.line[s].pad(msg.from); this.away[s] = msg.from; }
		else if (msg.k === 'back') { if (msg.from < this.t) this.broken = 'seat ' + s + ' came back at a tick already played'; this.line[s].pad(msg.from); this.away[s] = -1; }
	}
}

/**
 * The relay's side: one room's run. It checks and passes on masks, says who is gone and who is back, keeps what a
 * rejoining player needs, and compares hashes. It never runs the game.
 * send(seat, msg): the relay's wire to a seat (the caller provides it; a seat with no wire is not sent to).
 */
export class Log {
	constructor(seats, send) {
		this.n = seats; this.send = send;
		this.line = Array.from({ length: seats }, () => new Line(0));
		this.here = new Array(seats).fill(false);
		this.away = new Array(seats).fill(0);      // (no one is here yet: every seat is away from tick 0)
		this.key = null;                           // { at, snap }
		this.hash = new Map();                     // tick -> hash (the first one given)
		this.desync = -1;
	}
	others(seat, msg) { for (let s = 0; s < this.n; s++) if (s !== seat && this.here[s]) this.send(s, msg); }
	/** The furthest tick any present seat has supplied. */
	lead() { let hi = 0; for (let s = 0; s < this.n; s++) if (this.here[s]) hi = Math.max(hi, this.line[s].next); return hi; }
	/** The run begins: every seat is here, from tick 0. */
	open() { this.here.fill(true); this.away.fill(-1); }
	/** A seat's wire opens again. -> what that player needs to take up the run (hand) */
	join(seat) {
		const lead = this.lead(), from = Math.max(lead ? lead + LS.BACK : 0, this.line[seat].next);
		this.line[seat].pad(from);
		this.here[seat] = true; this.away[seat] = -1;
		this.others(seat, { k: 'back', s: seat, from });
		return this.hand(seat);
	}
	/** What a seat needs to take up the run: { at, snap, lines, away, mine } (a Session's arguments). */
	hand(seat) {
		const from = this.line[seat].next, lines = {}, away = {};
		for (let s = 0; s < this.n; s++) { lines[s] = { from: this.line[s].from, m: this.line[s].m.slice() }; if (!this.here[s]) away[s] = this.away[s]; }
		return { at: this.key ? this.key.at : 0, snap: this.key ? this.key.snap : null, lines, away, mine: from };
	}
	/** A seat's wire closes. */
	leave(seat) {
		if (!this.here[seat]) return;
		this.here[seat] = false; this.away[seat] = this.line[seat].next;
		this.others(seat, { k: 'gone', s: seat, from: this.away[seat] });
	}
	/** A message from a seat. -> false if it was refused */
	message(seat, msg) {
		if (!msg || typeof msg !== 'object' || !this.here[seat]) return false;
		if (msg.k === 'in') {
			let slow = Infinity; for (let s = 0; s < this.n; s++) if (this.here[s]) slow = Math.min(slow, this.line[s].next);
			if (Array.isArray(msg.m) && this.line[seat].next + msg.m.length - slow > LS.AHEAD) return false;
			const before = this.line[seat].next, n = this.line[seat].add(msg.t, msg.m);
			if (n < 0) return false;
			if (n > 0) this.others(seat, { k: 'in', s: seat, t: before, m: this.line[seat].m.slice(before - this.line[seat].from) });
			return true;
		}
		if (msg.k === 'key') {
			if (!Number.isInteger(msg.at) || typeof msg.snap !== 'string' || msg.snap.length > LS.SNAP_MAX) return false;
			if (this.key && msg.at <= this.key.at) return true;                     // an older one, or the same from another seat
			if (this.line.some((l, s) => this.here[s] && msg.at > l.next)) return false;   // (no one can have stepped past what every present seat supplied)
			this.key = { at: msg.at, snap: msg.snap };
			for (const l of this.line) l.trim(msg.at);
			for (const t of this.hash.keys()) if (t < msg.at) this.hash.delete(t);
			return true;
		}
		if (msg.k === 'hash') {
			if (!Number.isInteger(msg.at) || !Number.isInteger(msg.h)) return false;
			if (!this.hash.has(msg.at)) { if (this.hash.size < 64) this.hash.set(msg.at, msg.h); return true; }
			if (this.hash.get(msg.at) !== msg.h && this.desync < 0) { this.desync = msg.at; for (let s = 0; s < this.n; s++) if (this.here[s]) this.send(s, { k: 'desync', at: msg.at }); }
			return true;
		}
		return false;
	}
}
