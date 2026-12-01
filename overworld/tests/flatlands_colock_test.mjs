// flatlands_colock_test.mjs — Flatlands stage 10, part 2: lockstep over the relay's room (flatlands/js/colock.js,
// server/relay/room.mjs: the room the Cloudflare Worker wraps, unchanged from Descent's). Node only: the wires are
// arrays with a delay.
//   words     a Flatlands word is too big for the relay's numbers: it crosses as two, and comes back whole
//   one world three players with different delays on their wires, digging and building: the same world on each
//   actions   a word that is the pack's business (a move, a craft) arrives exactly once, even on a slow wire
//   a drop    one leaves: their body is out of the world and the others play on; back, they are handed a keyframe
//             and the words since, replay them, and are level
//   desync    a player whose world differs is found by the hashes
//   the end   told to all
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, checker, hashJSON, J } from './flatlands_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const { Session, CoopRun, CL, pack, unpack } = await imp('flatlands/js/colock.js'), { LS } = await imp('descent/js/lockstep.js'), { Room } = await imp('server/relay/room.mjs');
const A = checker(), hash = (s) => hashJSON(E.snapshot(s));

// ---------------------------------------------------------------- words
{
	const big = E.act(E.OPS.MOVE, 4095, 4095), aim = E.IN.pack({ held: { left: true, use: true, heal: true }, slot: 10, ax: 500, ay: 500 }) + E.HERE;
	A(big > 2 ** 40 && aim > 2 ** 31, 'a word is bigger than the relay passes (an action: ' + big + ', buttons with a cursor: ' + aim + ')');
	const a = new Session({ seat: 0, seats: 2, isAct: E.isAct }), b = new Session({ seat: 1, seats: 2, isAct: E.isAct });
	a.act(big); a.press(aim); b.press(aim - 1);
	const ma = a.flush(), mb = b.flush();
	A(ma.m.length === 2 * (LS.DELAY + 1) && ma.m.every((x) => Number.isInteger(x) && x >= 0 && x < 2 ** 30) && ma.t === 0, 'it crosses as two numbers the relay will pass, ' + LS.DELAY + ' ticks ahead');
	a.receive({ k: 'in', s: 1, ...mb }); b.receive({ k: 'in', s: 0, ...ma });
	A(a.ready() && b.ready(), 'with every seat\'s words held, the tick can be stepped');
	const wa = a.take(), wb = b.take(), wa2 = a.take();
	A(wa[0] === big && wa[1] === aim - 1 && J(wa) === J(wb) && a.t === 2, 'and comes back whole, the same on both sides');
	A(wa2[0] === aim && a.acts.length === 0, 'the action went out once; the tick after it is the buttons');
}

// ---------------------------------------------------------------- a table of players and a room, wired with delays
function table(n, delays, start) {
	const room = new Room(), queue = [], players = [];
	let now = 0;
	const later = (ms, fn) => queue.push({ at: now + ms, fn });
	const sit = (seat) => {
		const p = { seat, got: [], lobby: null, no: null, open: true, co: null, stepped: [] };
		const toPlayer = (msg) => later(delays[seat], () => {
			if (!p.open) return;
			p.got.push(msg.k);
			if (msg.k === 'lobby') p.lobby = msg; else if (msg.k === 'no') p.no = msg.why;
			else if (msg.k === 'run') p.co.open(msg, msg.take.snap || start()).then(() => { p.from = msg.take.snap ? 'key' : 'start'; if (!msg.take.snap && p.co.first()) p.co.key(); });
			else p.co.receive(msg);
		});
		p.toPlayer = toPlayer;
		p.co = new CoopRun(E, hashJSON, (msg) => { const copy = JSON.parse(JSON.stringify(msg)); later(delays[seat], () => { if (p.open) room.message(seat, copy, now); }); });
		p.say = (msg) => later(delays[seat], () => room.message(seat, msg, now));
		p.close = () => { p.open = false; };
		room.connect(seat, 'p' + seat, 0, toPlayer, p.close, now);
		players[seat] = p;
		return p;
	};
	for (let i = 0; i < n; i++) sit(i);
	const idle = async () => { while (players.some((p) => p && p.co.busy)) await new Promise((r) => setImmediate(r)); };   // (packing is the browser's own work: it is waited for)
	const play = async (frames, words, each) => {
		for (let f = 0; f < frames; f++) {
			now += 1000 / 60;
			queue.sort((a, b) => a.at - b.at);
			while (queue.length && queue[0].at <= now) queue.shift().fn();
			for (const p of players) if (p && p.open && p.co.session) p.co.frame(words ? words(p.seat, f) : E.HERE, 1e9);
			if (each) each(f);
			await idle();
		}
	};
	/** Everyone plays on to the same tick (on different wires they are a tick or two apart at any moment). */
	const level = async () => {
		for (let f = 0; f < 900; f++) {
			const here = players.filter((p) => p && p.open && p.co.session), top = Math.max(...here.map((p) => p.co.session.t));
			if (here.every((p) => p.co.session.t === top)) return true;
			now += 1000 / 60;
			queue.sort((a, b) => a.at - b.at);
			while (queue.length && queue[0].at <= now) queue.shift().fn();
			for (const p of here) if (p.co.session.t < top) p.co.frame(E.HERE, 1e9);
			await idle();
		}
		return false;
	};
	return { room, players, play, sit, level, drop: (seat) => { const p = players[seat]; p.open = false; room.disconnect(seat, p.toPlayer); }, now: () => now };
}
const NAMES = ['left', 'right', 'jump', 'use', 'alt', 'down'];
function hands(seed) {
	let r = seed >>> 0;
	const rnd = () => { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return r >>> 8; }, held = [{}, {}, {}, {}];
	return (seat, f) => { if (rnd() % 15 === 0) held[seat] = Object.fromEntries(NAMES.filter(() => rnd() % 3 === 0).map((k) => [k, true])); return E.IN.pack({ held: held[seat], ax: (rnd() % 120) - 60, ay: (rnd() % 100) - 40 }) + E.HERE; };
}
/** The world the host begins: seed 7, with a body for each player. */
const startOf = (n) => { const s = E.newGame(7); for (let i = 1; i < n; i++) E.join(s); return J(E.snapshot(s)); };

// ---------------------------------------------------------------- one world
{
	const snap = startOf(3), t = table(3, [10, 60, 140], () => snap);
	await await t.play(20);
	t.players[1].say({ k: 'start', seed: 1, rev: 1 }); await t.play(20);
	A(t.players[1].no === 'host', 'only the host starts the session');
	t.players[0].say({ k: 'start', seed: 4242, rev: E.RULES_REV }); await t.play(30);
	const [a, b, c] = t.players.map((p) => p.co);
	A(a.state && b.state && c.state && a.seat === 0 && b.seat === 1 && c.seat === 2 && E.seatCount(b.state) === 3 && b.state.view === 1, 'the host starts: each has the world, a seat of their own, and looks from it');
	await await t.play(1500, hands(99));
	await t.level();
	A(a.session.t > 1300 && a.session.t === b.session.t && b.session.t === c.session.t, 'on wires of 10, 60 and 140 ms all three are on the same tick (' + a.session.t + ' of 1560 frames)');
	A(hash(a.state) === hash(b.state) && hash(b.state) === hash(c.state), 'and in the same world');
	const moved = E.bodies(a.state).filter((q) => q.p.x !== E.bodies(E.restore(JSON.parse(snap)))[0].p.x).length;
	A(moved === 3 && a.state.stats.mined + a.state.stats.placed > 0, 'in which all three have moved, and dug or built (' + a.state.stats.mined + ' mined, ' + a.state.stats.placed + ' placed)');
	A(a.session.desync < 0 && t.players.every((p) => !p.got.includes('desync')), 'the hashes they send agree');

	// an action, on the slowest wire, while buttons are held
	const count = (st, i, k) => E.bodyOf(st, i).inv.reduce((n, x) => n + (x && x.k === k ? x.n : 0), 0);
	const torch = E.bodyOf(c.state, 2).inv.findIndex((x) => x && x.k === 'torch'), free = E.bodyOf(c.state, 2).inv.findIndex((x, i) => !x && i > 12);
	const seen = [0, 0, 0], real = E.step, word = E.act(E.OPS.MOVE, torch, free);
	const spy = { ...E, step: (st, words) => { if (words[2] === word) seen[st.view]++; real(st, words); } };
	for (const p of t.players) p.co.E = spy;
	c.act(word);
	await await t.play(200, hands(5)); await t.level();
	for (const p of t.players) p.co.E = E;
	A(J(seen) === '[1,1,1]' && E.bodyOf(a.state, 2).inv[free] && E.bodyOf(a.state, 2).inv[free].k === 'torch' && !E.bodyOf(a.state, 2).inv[torch], 'an action word reaches every browser exactly once (the third player moved their torches: seen ' + J(seen) + ')');
	A(count(a.state, 2, 'torch') === count(c.state, 2, 'torch') && hash(a.state) === hash(c.state), 'and the worlds still agree');

	// ---------------------------------------------------------------- a drop, and back
	t.drop(1);
	await await t.play(200, hands(7));
	A(E.bodyOf(a.state, 1).gone === 1 && a.session.away[1] >= 0 && a.session.t > 1800, 'one leaves: their body is out of the world, and the others play on (tick ' + a.session.t + ')');
	const stood = { ...E.bodyOf(a.state, 1).p };
	await await t.play(CL.KEY_EVERY - a.session.t + 300, hands(8));
	A(a.session.t > CL.KEY_EVERY && t.room.run.log.key && t.room.run.log.key.at === 2 * CL.KEY_EVERY, 'a minute in, the first player here sends a keyframe: the relay keeps it');
	A(E.bodyOf(a.state, 1).p.x === stood.x && E.bodyOf(a.state, 1).hp === E.bodyOf(a.state, 1).hpMax, 'the one who is away has stood where they were, unhurt');
	const back = t.sit(1);
	await await t.play(240, hands(9)); await t.level();
	A(back.from === 'key' && back.co.session.t === a.session.t && hash(back.co.state) === hash(a.state), 'back: handed the keyframe and the words since, they replay them and are level, in the same world');
	await await t.play(120, (seat) => (seat === 1 ? E.IN.pack({ held: { right: true } }) + E.HERE : E.HERE)); await t.level();
	A(E.bodyOf(a.state, 1).gone === 0 && E.bodyOf(a.state, 1).p.x > stood.x && hash(back.co.state) === hash(c.state), 'and their buttons count again: everyone sees them walk');

	// ---------------------------------------------------------------- desync, and the end
	E.bodyOf(c.state, 2).hp -= 1;
	await await t.play(CL.HASH_EVERY + 120);
	A(t.players.every((p) => p.co.session.desync >= 0), 'a world that differs is found by the hashes: everyone is told');
	t.players[2].say({ k: 'end' }); await t.play(40);
	A(t.players.every((p) => p.co.ended) && t.players[0].lobby.run === false, 'the end is told to all, and the room is a room again');
}

// ---------------------------------------------------------------- a world too big to send plain
{
	// a hand-made world saves every chunk: 900 by 600 tiles of mixed ground (as a world much dug and built in is) is more than the relay holds as plain text
	const w = 900, h = 600, tiles = new Uint16Array(w * h);
	for (let y = 150; y < h; y++) for (let x = 0; x < w; x++) tiles[y * w + x] = 1 + (Math.imul(x * 7919 + y * 104729, 2654435761) >>> 28) % 3;
	const big = E.newGame(3, { calm: 1, world: { w, h, tiles, walls: new Uint8Array(w * h), liquid: new Uint8Array(w * h), spawn: { x: 350, y: 149 }, gen: 0 } });
	E.join(big);
	const plain = J(E.snapshot(big)), packed = await pack(plain);
	A(plain.length > LS.SNAP_MAX && packed.length < LS.SNAP_MAX && (await unpack(packed)) === plain && (await unpack(plain)) === plain, 'a world of ' + plain.length + ' characters (the relay holds ' + LS.SNAP_MAX + ') packs to ' + packed.length + ', and unpacks to itself');
	const t = table(2, [10, 30], () => packed);
	await t.play(10);
	t.players[0].say({ k: 'start', seed: 5, rev: E.RULES_REV }); await t.play(40);
	await t.play(300, (seat) => E.IN.pack({ held: seat ? { left: true } : { right: true } }) + E.HERE); await t.level();
	const [a, b] = t.players.map((p) => p.co);
	A(a.state && b.state && a.session.t > 250 && hash(a.state) === hash(b.state) && t.room.run.log.key && t.room.run.log.key.snap.startsWith('z1:') && !a.tooBig, 'two players begin in it and hold the same world; the relay has its keyframe, packed');
	t.drop(1); await t.play(60);
	const back = t.sit(1);
	await t.play(200); await t.level();
	A(back.from === 'key' && hash(back.co.state) === hash(a.state), 'one drops and comes back from that packed keyframe, level');
}

// ---------------------------------------------------------------- a start nobody could send as a keyframe
{
	const s = E.newGame(7); E.join(s);
	const co = new CoopRun(E, hashJSON, () => {});
	let threw = false; try { co.begin({ seed: 1, order: [0, 1, 2], you: 1, take: { at: 0, snap: null, lines: {}, away: {}, mine: 0 } }, J(E.snapshot(s))); } catch (e) { threw = true; }
	A(threw, 'a world with a body for two is not begun in a room of three');
}
A.done();
