// descent_lockstep_test.mjs — Descent stage 10, part 2: lockstep over the relay's room. Node only: the wires are arrays
// with a delay, so the same rules run here as in the browser and on the relay (lockstep.js, coop.js, server/relay/room.mjs).
//   lines     a seat's masks are kept in order: repeats are skipped, a gap is refused
//   lobby     the room tells everyone who is here; only the host starts a run, and not alone
//   same run  three players with different delays on their wires play the same run, tick for tick (hash for hash)
//   stall     a player whose buttons stop arriving holds the others (no one runs ahead)
//   rejoin    one drops: their adventurer stands still and the others play on; back, they are handed the keyframe and
//             the buttons since, replay them, and are level: the same state as the others, and their buttons count again
//   silent    a wire that goes quiet without closing is dropped after 4 s
//   desync    a player whose state differs is found by the hashes
//   over      the run's end is told to all; the host can start another
//   node overworld/tests/descent_lockstep_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, k, J, Rng } from './descent_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const { LS, Line, Session } = await imp('descent/js/lockstep.js'), { CoopRun } = await imp('descent/js/coop.js'), { Room, ROOM } = await imp('server/relay/room.mjs'), { hashJSON } = await imp('site/plat/tape.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const hash = (s) => hashJSON(E.snapshot(s));

// ---------- lines
{
	const l = new Line(10);
	A(l.add(10, [1, 2, 3]) === 3 && l.add(11, [2, 3, 4]) === 1 && l.next === 14 && l.at(13) === 4 && l.add(15, [9]) === -1 && l.add(14, [1.5]) === -1 && l.add(14, new Array(LS.BATCH + 1).fill(0)) === -1, 'lines: masks are kept in order: what is already held is skipped; a gap, a bad mask or too many are refused');
	l.pad(20); l.trim(18);
	A(l.next === 20 && l.from === 18 && l.at(19) === 0 && !l.has(17), 'lines: a line can be padded with nothing and trimmed');
	const s = new Session({ seat: 0, seats: 2 });
	s.press(5);
	A(!s.ready() && s.flush().m.length === LS.DELAY + 1 && s.flush() === null, 'lines: my buttons are set down ' + LS.DELAY + ' ticks ahead; no tick is stepped until every seat has supplied it');
	s.receive({ k: 'in', s: 1, t: 0, m: [7, 7] });
	A(s.ready() && J(s.take()) === '[5,7]' && s.t === 1, 'lines: a tick is the mask of each seat');
	const slow = new Session({ seat: 0, seats: 2 });
	for (let f = 0; f < 200; f++) slow.press(1);
	A(slow.line[0].next === LS.LEAD && slow.t === 0, 'lines: while ticks wait for the others, my lead grows, to ' + LS.LEAD + ' ticks and no further', String(slow.line[0].next));
}

// ---------- a table of players and a room, wired with delays
function table(n, delays) {
	const room = new Room(), queue = [], players = [];
	let now = 0;
	const later = (ms, fn) => queue.push({ at: now + ms, fn });
	const sit = (seat) => {
		const p = { seat, got: [], lobby: null, no: null, open: true, co: null };
		const toPlayer = (msg) => later(delays[seat], () => { if (!p.open) return; p.got.push(msg.k); if (msg.k === 'lobby') p.lobby = msg; else if (msg.k === 'no') p.no = msg.why; else if (msg.k === 'run') p.co.begin(msg); else p.co.receive(msg); });
		p.toPlayer = toPlayer;
		p.co = new CoopRun(E, hashJSON, (msg) => { const copy = JSON.parse(JSON.stringify(msg)); later(delays[seat], () => { if (p.open) room.message(seat, copy, now); }); });
		p.say = (msg) => later(delays[seat], () => room.message(seat, msg, now));
		p.close = () => { p.open = false; };
		room.connect(seat, 'p' + seat, seat, toPlayer, p.close, now);
		players[seat] = p;
		return p;
	};
	for (let i = 0; i < n; i++) sit(i);
	/** Time passes: `frames` sixtieths of a second. masks(seat, frame) -> that player's buttons. */
	const play = (frames, masks, each) => {
		for (let f = 0; f < frames; f++) {
			now += 1000 / 60;
			queue.sort((a, b) => a.at - b.at);
			while (queue.length && queue[0].at <= now) queue.shift().fn();
			for (const p of players) if (p && p.open && p.co.session) p.co.frame(masks ? masks(p.seat, f) : 0);
			if (each) each(f);
		}
	};
	return { room, players, play, sit, drop: (seat) => { const p = players[seat]; p.open = false; room.disconnect(seat, p.toPlayer); }, now: () => now };
}
const buttons = (seed) => { const r = [0, 1, 2, 3].map((i) => new Rng(seed + i)), held = [0, 0, 0, 0]; return (seat, f) => { if (f % 7 === 0) held[seat] = (r[seat].int(4) ? (r[seat].int(3) ? k('right') : k('left')) : 0) | (r[seat].int(4) === 0 ? k('jump') : 0); return held[seat]; }; };

// ---------- the lobby
{
	const t = table(3, [20, 60, 110]);
	t.play(20);
	A(t.players.every((p) => p.lobby && p.lobby.who.length === 3 && p.lobby.you === p.seat && !p.lobby.run), 'lobby: everyone is told who is here');
	t.players[1].say({ k: 'start', seed: 5, rev: E.RULES_REV });
	t.play(20);
	A(t.players[1].no === 'host' && !t.players[0].co.session, 'lobby: only the host starts a run');
	const alone = table(1, [10]);
	alone.players[0].say({ k: 'start', seed: 5, rev: E.RULES_REV }); alone.play(10);
	A(alone.players[0].no === 'alone', 'lobby: and not alone');

	// ---------- the same run
	t.players[0].say({ k: 'start', seed: 41, rev: E.RULES_REV });
	const seen = [new Map(), new Map(), new Map()];
	t.play(900, buttons(3), () => { for (const p of t.players) { const s = p.co.session; if (s && s.t % 5 === 0 && !seen[p.seat].has(s.t)) seen[p.seat].set(s.t, hash(p.co.state)); } });
	const ticks = t.players.map((p) => p.co.session.t), common = [...seen[0].keys()].filter((x) => seen[1].has(x) && seen[2].has(x));
	A(t.players.every((p) => p.co.state.team.length === 3 && p.co.seat === p.seat) && Math.min(...ticks) > 600 && Math.max(...ticks) - Math.min(...ticks) <= LS.LEAD, 'same run: three players (wires of 20, 60 and 110 ms) play on together', J(ticks));
	A(common.length > 20 && common.every((x) => seen[0].get(x) === seen[1].get(x) && seen[1].get(x) === seen[2].get(x)), 'same run: at every tick compared (' + common.length + ' of them) all three hold the same state', J(common.length));
	const moved = t.players[0].co.state.team.map((m) => m.p.x);
	A(new Set(moved).size === 3 && !t.players.some((p) => p.co.session.broken || p.co.session.desync >= 0), 'same run: each adventurer went their own way (each seat\'s buttons are its own); no one is out of step', J(moved));

	// ---------- a stall
	const before = t.players.map((p) => p.co.session.t);
	const held = t.players[2].co.frame; t.players[2].co.frame = () => 0;   // (their page has stopped: nothing is pressed or sent)
	t.play(120, buttons(3));
	const during = t.players.map((p) => p.co.session.t);
	A(during[0] - before[0] <= LS.LEAD + 8 && during[1] - before[1] <= LS.LEAD + 8 && t.players[0].co.waiting > 60, 'stall: when one player\'s buttons stop arriving, the others wait (no one runs ahead)', J([before, during]));
	t.players[2].co.frame = held;
	t.play(240, buttons(3));
	const after = t.players.map((p) => p.co.session.t);
	A(Math.min(...after) > during[0] + 150 && hash(t.players[0].co.state) !== 0 && Math.max(...after) - Math.min(...after) <= LS.LEAD, 'stall: and play on when they return', J(after));

	// ---------- a drop and a rejoin
	t.drop(1);
	const x1 = t.players[0].co.state.team[1].p.x;
	t.play(300, buttons(9));
	const on = t.players[0].co.session;
	A(on.away[1] >= 0 && t.players[0].co.session.t > after[0] + 250 && t.players[2].co.session.away[1] === on.away[1], 'rejoin: one drops; the others are told from which tick, and play on', J([on.away, on.t]));
	const still = t.players[0].co.state.team[1];
	A(still.out === 1 || Math.abs(still.p.x - x1) < 40 * 256, 'rejoin: their adventurer holds nothing while they are gone');
	const back = t.sit(1);
	t.play(30);
	const handed = back.co.session, behind = t.players[0].co.session.t - (handed ? handed.t : 0);
	t.play(400, buttons(11));
	const all = t.players.map((p) => p.co.session.t);
	A(!!handed && back.got.includes('run') && Math.max(...all) - Math.min(...all) <= LS.LEAD && t.players[0].co.session.away[1] === -1, 'rejoin: back, they are handed the run, replay it and are level with the others', J([behind, all]));
	t.play(60);   // (no buttons: everyone settles on the same tick's inputs)
	const cmp = new Map(); let same = 0, total = 0;
	t.play(200, buttons(13), () => { for (const p of t.players) { const s = p.co.session; { const key = s.t + ':' + p.seat; if (!cmp.has(key)) cmp.set(key, hash(p.co.state)); } } });
	for (const [key, h] of cmp) { const [tick, seat] = key.split(':'); if (seat !== '0') continue; for (const o of ['1', '2']) if (cmp.has(tick + ':' + o)) { total++; if (cmp.get(tick + ':' + o) === h) same++; } }
	A(total > 10 && same === total && !t.players.some((p) => p.co.session.broken || p.co.session.desync >= 0), 'rejoin: and hold the same state as the others, tick for tick (' + total + ' comparisons)', J([same, total]));
	const xr = back.co.state.team[1].p.x; let pressed = false;
	t.play(120, (seat) => (seat === 1 ? k('right') : 0));   // (right, then left: a wall may stand on one side)
	pressed = back.co.state.team[1].out === 1 || t.players[0].co.state.team[1].p.x !== xr;
	if (!pressed) { t.play(120, (seat) => (seat === 1 ? k('left') : 0)); pressed = back.co.state.team[1].out === 1 || t.players[0].co.state.team[1].p.x !== xr; }
	A(pressed, 'rejoin: their buttons count again (the others see them move)');
	A(t.room.run.log.key !== null && t.room.run.log.line.every((l) => l.from === t.room.run.log.key.at), 'rejoin: the relay keeps the last keyframe and only the buttons since it', J(t.room.run.log.key && t.room.run.log.key.at));

	// ---------- a wire that goes quiet
	const quiet = t.players[2]; quiet.co.frame = () => 0; quiet.co.send = () => {};
	t.play(Math.ceil(ROOM.SILENT_MS / (1000 / 60)) + 90, buttons(15));
	A(!quiet.open && t.players[0].co.session.away[2] >= 0 && t.players[0].co.waiting < 10, 'silent: a wire that says nothing for 4 s is dropped, and the others play on', J([quiet.open, t.players[0].co.session.away]));

	// ---------- a desync is found
	t.players[1].co.state.team[0].p.gold += 1;
	t.play(LS.HASH_EVERY * 2 + 40, buttons(17));
	A(t.players[0].co.session.desync >= 0 && t.players[1].co.session.desync >= 0 && t.room.run.log.desync >= 0, 'desync: a player whose state differs is found by the hashes, and both are told', J(t.room.run.log.desync));

	// ---------- over
	t.players[0].co.state.phase = 'dead'; t.players[1].co.state.phase = 'dead';
	t.play(40);
	A(t.room.run.over && t.players[0].co.over && t.players[1].co.ended && t.players[0].lobby && t.players[0].lobby.run === false, 'over: the run\'s end is told to all');
	t.players[0].say({ k: 'start', seed: 77, rev: E.RULES_REV });
	t.play(60, buttons(19));
	A(t.players[0].co.info.seed === 77 && t.players[0].co.state.team.length === 2 && t.players[0].co.session.t > 20 && hash(t.players[0].co.state) !== 0, 'over: the host can start another (with those who are here: 2)', J([t.players[0].co.info, t.players[0].co.session.t]));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
