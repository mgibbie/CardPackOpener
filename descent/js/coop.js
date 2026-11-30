// Descent co-op: one player's run, driven by the relay's messages (lockstep.js). No DOM and no socket of its own: the
// page hands it a `send` and feeds it what arrives, and a node test does the same with wires made of arrays.
//
//   const co = new CoopRun(E, hashJSON, send);
//   co.begin(msg)            the relay's { k: 'run', ... }: a new run, or my place in one that is under way (a rejoin)
//   co.receive(msg)          every other message of the run
//   co.frame(mask)           once per 1/60 s: my buttons; steps the ticks that can be stepped. -> how many
//   co.state  co.seat  co.session  co.over  co.waiting (frames since a tick could last be stepped)
import { LS, Session } from './lockstep.js';

export const KEY_EVERY = 1800;   // a keyframe at least every 30 s (and at each level's start): what a rejoin replays from

export class CoopRun {
	constructor(E, hashJSON, send) {
		this.E = E; this.hashJSON = hashJSON; this.send = send;
		this.state = null; this.session = null; this.seat = 0; this.info = null; this.over = false; this.waiting = 0; this.ended = false;
	}
	begin(msg) {
		const take = msg.take, n = msg.order.length;
		this.info = { seed: msg.seed, rev: msg.rev, order: msg.order.slice(), chars: msg.chars.slice(), names: (msg.names || []).slice() };
		this.seat = msg.you;
		this.state = take.snap ? this.E.restore(JSON.parse(take.snap)) : this.E.newRun(msg.seed, msg.rev, { players: n, chars: msg.chars });
		this.session = new Session({ seat: msg.you, seats: n, at: take.at, lines: take.lines, away: take.away, mine: take.mine });
		this.over = false; this.ended = false; this.waiting = 0;
	}
	receive(msg) {
		if (!this.session) return;
		if (msg.k === 'over') { this.ended = true; return; }
		this.session.receive(msg);
	}
	/** Am I the lowest seat that is here? (That one sends the keyframes.) */
	first() { const s = this.session; for (let i = 0; i < s.seat; i++) if (s.away[i] < 0) return false; return true; }
	frame(mask, budgetMs = 8) {
		const s = this.session, E = this.E;
		if (!s || this.over || s.broken) return 0;
		s.press(mask);
		let said = false;
		for (let out = s.flush(); out; out = s.flush()) { this.send(out); said = true; }
		// (waiting on someone, I have nothing to send: a word a second tells the relay I am still here, and lets it see who is not)
		this.quiet = said ? 0 : (this.quiet || 0) + 1;
		if (this.quiet >= 60) { this.quiet = 0; this.send({ k: 'ping' }); }
		// (level with the others: a tick a frame, or two while I am behind them. Far behind: as many as fit.)
		const level = s.level(), behind = s.lead() - s.line[s.seat].next, most = level ? (behind > 2 && s.slack() > 1 ? 2 : 1) : LS.CATCH, t0 = level ? 0 : Date.now();
		let n = 0;
		while (n < most && this.state.phase === 'play' && s.ready()) {
			if (s.t % LS.HASH_EVERY === 0) this.send({ k: 'hash', at: s.t, h: this.hashJSON(E.snapshot(this.state)) });
			const was = this.state.level;
			E.step(this.state, s.take());
			n++;
			if ((this.state.level !== was || s.t % KEY_EVERY === 0) && this.state.phase === 'play' && this.first()) this.send({ k: 'key', at: s.t, snap: JSON.stringify(E.snapshot(this.state)) });
			if (!level && (n & 15) === 0 && Date.now() - t0 > budgetMs) break;
		}
		this.waiting = n ? 0 : this.waiting + 1;
		if (this.state.phase !== 'play') { this.over = true; this.send({ k: 'end' }); }
		return n;
	}
}
