// The relay's room: who is here, the lobby, and one co-op run's wire (descent/js/lockstep.js Log). Pure: no sockets,
// no clock of its own, no storage. The Cloudflare Durable Object (worker.mjs) and the local dev relay (dev.mjs) both
// wrap this, so what is tested is what is deployed.
//
// A member is a SEAT of the room (0-3, given by the site's API when they joined; seat 0 is the host). When the host
// starts, the seats that are here become the run's adventurers in seat order (`order`); a seat that was not here then
// is not in that run. Whoever of them drops is "gone" (their adventurer stands still) until they are back.
//
// Messages
//   member -> relay   { k: 'start', seed, rev }   the host, in the lobby (or after a run is over): begin a run
//                     { k: 'char', char }         who I play (a look): in the lobby
//                     { k: 'end' }                the run is over (anyone in it may say so)
//                     { k: 'ping' }               I am here (sent when there is nothing else to say)
//                     { k: 'say', d }             passed on AS IT IS to every other member here, in the lobby or in a run
//                                                 (b333ps simulator: each browser runs its own car and says where it is).
//                                                 d is an object of at most SAY_MAX characters; at most SAY_PER_S a second each
//                     in / key / hash             lockstep.js
//   relay -> member   { k: 'lobby', you, who: [{ seat, name, char, here }], run: bool }
//                     { k: 'run', seed, rev, order, chars, names, you, take }   a run begins, or you are back in one
//                         (you: your place in `order`; take: lockstep.js Log.join's hand-over)
//                     { k: 'over' }               the run was ended
//                     { k: 'no', why }            refused: 'alone', 'host', 'playing', 'full'
//                     { k: 'say', from, d }       what the member in seat `from` said
//                     in / gone / back / desync   lockstep.js
import { Log } from '../../descent/js/lockstep.js';

export const ROOM = Object.freeze({ SEATS: 4, SILENT_MS: 4000, SAY_MAX: 6000, SAY_PER_S: 60 });

const int = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;

export class Room {
	constructor() {
		this.who = new Map();   // seat -> { name, char, send, close, seen }
		this.run = null;        // { seed, rev, order, chars, names, log, over }
	}
	lobby() {
		const who = [...this.who.entries()].sort((a, b) => a[0] - b[0]).map(([seat, m]) => ({ seat, name: m.name, char: m.char, here: true }));
		for (const [seat, m] of this.who) m.send({ k: 'lobby', you: seat, who, run: !!this.run && !this.run.over });
	}
	place(seat) { return this.run ? this.run.order.indexOf(seat) : -1; }
	/** A member's wire opens (they have been checked). A second wire for a seat replaces the first. */
	connect(seat, name, char, send, close, now) {
		if (!int(seat, 0, ROOM.SEATS - 1)) { close(); return; }
		const old = this.who.get(seat);
		if (old) { this.drop(seat); old.close(); }
		this.who.set(seat, { name: String(name || '').slice(0, 40), char: int(char, 0, 3) ? char : 0, send, close, seen: now });
		const at = this.place(seat);
		if (this.run && !this.run.over && at >= 0) {
			const r = this.run;
			send({ k: 'run', seed: r.seed, rev: r.rev, order: r.order, chars: r.chars, names: r.names, you: at, take: r.log.join(at) });
		}
		this.lobby();
	}
	/** The wire is gone from the room's books (the caller closes it). */
	drop(seat) {
		if (!this.who.has(seat)) return;
		this.who.delete(seat);
		const at = this.place(seat);
		if (this.run && !this.run.over && at >= 0) this.run.log.leave(at);
	}
	/** A member's wire closed. `send` says which wire (one that was replaced is not the seat's any more). */
	disconnect(seat, send) {
		const m = this.who.get(seat);
		if (!m || (send && m.send !== send)) return;
		this.drop(seat);
		this.lobby();
	}
	message(seat, msg, now) {
		const m = this.who.get(seat);
		if (!m || !msg || typeof msg !== 'object') return;
		m.seen = now;
		// a member in the run who has said nothing for a while is taken as gone, so the others are not held
		if (this.run && !this.run.over) for (const [s, o] of [...this.who]) if (s !== seat && now - o.seen > ROOM.SILENT_MS && this.place(s) >= 0) { this.drop(s); o.close(); }
		const playing = !!this.run && !this.run.over;
		if (msg.k === 'ping') return;
		if (msg.k === 'say') {
			// (the relay does not read it: it only keeps one member from flooding the others)
			if (!msg.d || typeof msg.d !== 'object') return;
			if (now - (m.sayAt || 0) >= 1000) { m.sayAt = now; m.said = 0; }
			if (++m.said > ROOM.SAY_PER_S) return;
			let text; try { text = JSON.stringify(msg.d); } catch (e) { return; }
			if (text.length > ROOM.SAY_MAX) return;
			for (const [s, o] of this.who) if (s !== seat) o.send({ k: 'say', from: seat, d: msg.d });
			return;
		}
		if (msg.k === 'char') { if (!playing && int(msg.char, 0, 3)) { m.char = msg.char; this.lobby(); } return; }
		if (msg.k === 'start') {
			if (playing) { m.send({ k: 'no', why: 'playing' }); return; }
			if (seat !== Math.min(...this.who.keys())) { m.send({ k: 'no', why: 'host' }); return; }   // (the lowest seat here is the host)
			if (this.who.size < 2) { m.send({ k: 'no', why: 'alone' }); return; }
			if (!int(msg.seed, 0, 0xffffffff) || !int(msg.rev, 1, 9999)) return;
			const order = [...this.who.keys()].sort((a, b) => a - b);
			const run = { seed: msg.seed, rev: msg.rev, order, chars: order.map((s) => this.who.get(s).char), names: order.map((s) => this.who.get(s).name), over: false, log: null };
			run.log = new Log(order.length, (at, out) => { const o = this.who.get(order[at]); if (o) o.send(out); });
			this.run = run;
			run.log.open();
			order.forEach((s, at) => this.who.get(s).send({ k: 'run', seed: run.seed, rev: run.rev, order, chars: run.chars, names: run.names, you: at, take: run.log.hand(at) }));
			return;
		}
		const at = this.place(seat);
		if (!playing || at < 0) return;
		if (msg.k === 'end') { this.run.over = true; for (const s of this.run.order) { const o = this.who.get(s); if (o) o.send({ k: 'over' }); } this.lobby(); return; }
		this.run.log.message(at, msg);
	}
}
