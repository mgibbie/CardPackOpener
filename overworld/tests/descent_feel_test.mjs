// descent_feel_test.mjs — Descent stage 9: the feel pass and the phone's frame budget. Node only.
//   numbers   the plan's feel numbers (section 9) are the ones in the code: coyote, buffer, ledge grab, the crumble's
//             shake, hit-stop
//   hit-stop  feel.js sees a blow (you hurt, your mount hit, a creature near you hurt) and nothing else (far away, the
//             other layer, a new level, a quiet tick); it is on the page only: a winning run watched for blows ends on
//             the hash it was recorded with
//   liquids   the liquid step's table of solid tiles follows the grid: rock broken under a pool lets the water through,
//             and new stone holds it (the table is a faster way to ask, never a different answer)
//   budget    a tick of the heaviest kept level (the Cisterns, in the winning run) fits a phone's frame many times over
//   node overworld/tests/descent_feel_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, MV, TL, TP, HM, LQ, world, run, wide, floor, TS, SUB, J } from './descent_lib.mjs';
import { WINS } from './descent_fixtures.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const { FEEL, Blows } = await imp('descent/js/feel.js'), RP = await imp('descent/js/replay.js'), { hashJSON } = await imp('site/plat/tape.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

// ---------- the numbers
A(MV.M.COYOTE === 5 && MV.M.BUFFER === 5 && MV.M.GRAB === 4 * SUB && FEEL.HIT_STOP === 3, 'numbers: 5 ticks of coyote time, a 5-tick jump buffer, a ledge caught within 4 px, 3 frames of hit-stop', J([MV.M.COYOTE, MV.M.BUFFER, MV.M.GRAB / SUB, FEEL.HIT_STOP]));
{
	const C = TP.TR, shake = C.CRUMBLE_TICKS;
	A(shake === 24, 'numbers: a crumbling ledge shakes for 0.4 s (24 ticks) before it goes', J(C));
}

// ---------- hit-stop
{
	const room = ['B' + wide(40) + 'B', 'B.E' + wide(4) + 'R' + wide(28) + 'R' + wide(4) + 'B', 'B' + floor(40) + 'B'];
	const s = world(room), b = new Blows(), rats = s.things.filter((t) => t.k === 'rat').sort((x, y) => x.x - y.x);
	const tick = (fn) => { b.mark(s); if (fn) fn(); E.step(s, 0); return b.landed(s); };
	A(rats.length === 2 && tick() === false, 'hit-stop: a quiet tick is not a blow');
	A(tick(() => { rats[0].hp--; }) === true, 'hit-stop: a creature near you is hurt: a blow');
	A(Math.abs(rats[1].x - s.p.x) > FEEL.NEAR * SUB && tick(() => { rats[1].hp--; }) === false, 'hit-stop: one hurt far off the screen is not');
	rats[0].hp = 2; rats[0].layer = 1;
	A(tick(() => { rats[0].hp--; }) === false, 'hit-stop: nor one behind the wall (the other layer)');
	const hp = s.p.hp; b.mark(s); const hurt = HM.hurtPlayer(s, 1, { k: 'test' });
	A(hurt && s.p.hp === hp - 1 && b.landed(s) === true, 'hit-stop: you are hurt: a blow', J([hurt, s.p.hp]));
	b.mark(s); s.level++; s.p.hp--;
	A(b.landed(s) === false, 'hit-stop: nothing carries over a new level');
}
{
	// a real run, watched: blows are seen, and the run is the run it was
	const w = WINS.find((x) => x.id === 'first'), r = RP.unpack(w.replay), s = E.newRun(r.seed, r.rev, { char: r.char, crypt: r.crypt }), b = new Blows();
	let blows = 0, wrong = 0;
	for (let t = 0; t < r.tape.length; t++) {
		const me = s.p.hp, sum = s.things.reduce((n, th) => n + (th.hp > 0 ? th.hp : 0), 0), lvl = s.level;
		b.mark(s); E.step(s, r.tape.at(t));
		if (b.landed(s)) { blows++; if (s.level === lvl && !(s.p.hp < me) && !(s.things.reduce((n, th) => n + (th.hp > 0 ? th.hp : 0), 0) < sum)) wrong++; }
	}
	A(blows >= 3 && wrong === 0 && s.phase === 'won' && hashJSON(E.snapshot(s)) === w.hash, `hit-stop: the kept winning run has ${blows} blows, each one a heart really lost; watched for them, it ends on its recorded state`, J([blows, wrong]));
}

// ---------- liquids: the table of solid tiles follows the grid
{
	const rows = ['B' + wide(12) + 'B', 'B.E' + wide(10) + 'B', 'B###' + wide(9) + 'B', 'B###wwww#####B', 'B###wwww#####B', 'B' + floor(12) + 'B', 'B###....#####B', 'B###....#####B', 'B' + floor(12) + 'B'];
	const s = world(rows), under = () => { let n = 0; for (let i = 0; i < s.drops.x.length; i++) if (s.drops.y[i] > 6 * TS) n++; return n; };
	run(s, '', 300);
	const held = under(), all = s.drops.x.length;
	s.grids[0].set(5, 5, TL.EMPTY);
	run(s, '', 600);
	const fell = under();
	A(all === 128 && held === 0 && fell > 100, 'liquids: rock broken under a settled pool lets the water down', J([all, held, fell]));
	s.grids[0].set(5, 5, TL.ROCK); for (let x = 4; x <= 7; x++) s.grids[0].set(x, 7, TL.ROCK);
	run(s, '', 60);
	let inRock = 0; for (let i = 0; i < s.drops.x.length; i++) if (TL.isSolid(s.grids[0].get(Math.floor(s.drops.x[i] / TS), Math.floor(s.drops.y[i] / TS)))) inRock++;
	A(inRock === 0 && s.drops.x.length < all && !LQ.waterAt(s, 0, 5, 7), 'liquids: and rock set where water lay holds none of it', J([inRock, s.drops.x.length]));
}

// ---------- the budget: the heaviest kept level
{
	const w = WINS.find((x) => x.id === 'full'), r = RP.unpack(w.replay), s = E.newRun(r.seed, r.rev, { char: r.char, crypt: r.crypt });
	let t = 0, most = 0;
	while (t < r.tape.length && !/Cisterns 3/.test(E.place(s))) E.step(s, r.tape.at(t++));
	const from = t, t0 = performance.now();
	while (t < r.tape.length && /Cisterns 3/.test(E.place(s))) { most = Math.max(most, s.drops.x.length); E.step(s, r.tape.at(t++)); }
	const per = (performance.now() - t0) / Math.max(1, t - from);
	A(t - from > 300 && most > 500 && per < 4, `budget: a tick of the third Cisterns level (${most.toLocaleString('en')} drops) takes ${per.toFixed(2)} ms here; a frame is 16.7 ms and a phone is about 4 times slower`, J([t - from, most, per]));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
