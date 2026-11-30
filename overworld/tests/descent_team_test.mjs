// descent_team_test.mjs — Descent stage 10, part 1: more than one adventurer in a run (descent/js/team.js). Node only.
//   seats     a team run has 2 to 4 adventurers, each with their own buttons, hearts, gold, bombs, ropes, layer, camera
//   own       nothing is shared: gold goes to who walked into it; the run's score is the sum
//   world     a creature bites the one it reaches, not the other; two swings on one creature both land; one thing is in
//             one pair of hands; a blast reaches everyone near it
//   death     one who dies is out (the run goes on, their buttons do nothing); at the next level they are back on 1
//             heart; when all are out the run is over
//   the exit  the first to open the way down takes everyone
//   question  the bigger offering's question is one adventurer's to answer; the world waits
//   exact     the same buttons give the same run, tick for tick; a save in the middle resumes to the same state; between
//             ticks seat 0 is always the one seated
//   solo      a solo run's save has no team in it, and the kept winning runs still end on their recorded states
//   node overworld/tests/descent_team_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, HM, TH, world, k, wide, floor, TS, SUB, J, Rng } from './descent_lib.mjs';
import { WINS } from './descent_fixtures.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const TM = await imp('descent/js/team.js'), RP = await imp('descent/js/replay.js'), { hashJSON } = await imp('site/plat/tape.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const go = (s, names, n = 1) => { const m = names.map(k); for (let i = 0; i < n; i++) E.step(s, m); };
const P = (s, i) => s.team[i].p;
const hash = (s) => hashJSON(E.snapshot(s));
const room = (mid, n = 2) => world(['B' + wide(30) + 'B', 'B.E' + mid + wide(28 - mid.length) + 'B', 'B' + floor(30) + 'B'], { players: n });
const as = (s, i, fn) => { TM.sit(s, i); const r = fn(); TM.sit(s, 0); return r; };

// ---------- seats
{
	const s = room('');
	A(s.team.length === 2 && P(s, 0) !== P(s, 1) && s.p === P(s, 0) && P(s, 1).hp === 4 && P(s, 1).bombs === P(s, 0).bombs && TM.seats(s) === 2 && TM.standing(s) === 2, 'seats: a team of 2: two adventurers at the entrance, each with their own hearts and kit');
	const x0 = P(s, 0).x, x1 = P(s, 1).x;
	go(s, ['right', ''], 30);
	A(P(s, 0).x > x0 + 20 * SUB && P(s, 1).x === x1 && s.seat === 0, 'seats: each has their own buttons (one runs, the other stands)', J([P(s, 0).x - x0, P(s, 1).x - x1]));
	go(s, ['', '']); go(s, ['', 'jump'], 6);
	A(P(s, 1).mode === 'air' && P(s, 0).mode === 'ground', 'seats: one jumps, the other does not', J([P(s, 0).mode, P(s, 1).mode]));
	const four = E.newRun(12, E.RULES_REV, { players: 9, chars: [1, 2, 3, 0] }), solo = E.newRun(12);
	A(four.team.length === TM.TEAM.MAX && four.team.map((t) => t.char).join('') === '1230' && four.grids[0].hash() === solo.grids[0].hash(), 'seats: at most 4; a team plays the same level a solo run of that seed does');
	as(s, 1, () => { s.layer = 1; });
	const v0 = E.viewOf(s, 0), v1 = E.viewOf(s, 1);
	A(v0.layer === 0 && v1.layer === 1 && v1.p === P(s, 1) && v1.mates.length === 1 && v1.mates[0].seat === 0 && v1.team === null && E.viewOf(solo, 0) === solo, 'seats: each is on their own layer; a seat\'s view is a solo-shaped state with the others as its mates');
}

// ---------- nothing is shared
{
	const s = room('....g');
	const nugget = s.things.find((t) => t.k === 'gold');
	P(s, 1).x = nugget.x;
	go(s, ['', ''], 40);
	A(P(s, 1).gold === 200 && P(s, 0).gold === 0 && TM.goldOf(s) === 200 && !s.things.some((t) => t.k === 'gold'), 'own: gold goes to the one who walked into it', J([P(s, 0).gold, P(s, 1).gold]));
	P(s, 0).gold = 3900;
	s.phase = 'dead';
	A(E.stars(s) === Math.floor(4100 / E.STARS.GOLD_PER), 'own: the run\'s score is the sum (4,100 gold: 2 stars)', String(E.stars(s)));
}

// ---------- the world and each of them
{
	const s = room('..........R');
	const rat = s.things.find((t) => t.k === 'rat');
	P(s, 1).x = rat.x; rat.vx = 0;
	go(s, ['', ''], 8);
	A(P(s, 1).hp === 3 && P(s, 0).hp === 4, 'world: a rat bites the one it reaches, not the other', J([P(s, 0).hp, P(s, 1).hp]));
	const b = room('....R');
	const r2 = b.things.find((t) => t.k === 'rat');
	r2.stun = 600; r2.vx = 0;
	P(b, 0).x = r2.x - 14 * SUB; P(b, 1).x = r2.x - 14 * SUB; P(b, 0).face = 1; P(b, 1).face = 1;
	go(b, ['', '']); go(b, ['swing', 'swing']); go(b, ['', ''], 12);
	A(r2.dead === 1 && r2.hp === 0, 'world: two swings at one rat on one tick both land (it has 2 hearts)', J([r2.hp, r2.dead]));
	const c = room('....r');
	const rock = c.things.find((t) => t.k === 'rock');
	P(c, 0).x = rock.x; P(c, 1).x = rock.x;
	go(c, ['down', 'down'], 3); go(c, ['down swing', 'down swing']); go(c, ['', ''], 2);
	A(P(c, 0).hold === rock.id && P(c, 1).hold === 0 && rock.held === 1, 'world: one thing is in one pair of hands (the lower seat reached first)', J([P(c, 0).hold, P(c, 1).hold]));
	const d = room('');
	P(d, 1).x = P(d, 0).x + 20 * SUB;
	TH.explode(d, P(d, 0).x + 10 * SUB, P(d, 0).y + 8 * SUB, 0, null);
	go(d, ['', '']);
	A(P(d, 0).hp < 4 && P(d, 1).hp < 4 && P(d, 0).mode === 'stun' && P(d, 1).mode === 'stun', 'world: a blast hurts and knocks flat everyone it reaches', J([P(d, 0).hp, P(d, 1).hp]));
}

// ---------- death, and the way down
{
	const s = world(['B' + wide(30) + 'B', 'B.E' + wide(24) + 'X...B', 'B' + floor(30) + 'B'], { players: 3 });
	P(s, 0).gold = 500; P(s, 1).gold = 700; P(s, 1).bombs = 9;
	as(s, 1, () => HM.hurtPlayer(s, 99, { by: 'a test', verb: 'ended by a test' }, { kill: true }));
	const x1 = P(s, 1).x;
	go(s, ['', 'right', ''], 20);
	A(s.team[1].out === 1 && s.phase === 'play' && /test/.test(s.team[1].death.text) && P(s, 1).x === x1 && TM.standing(s) === 2 && E.viewOf(s, 1).out === 1, 'death: one who dies is out; the run goes on, and their buttons do nothing', J([s.team[1].out, s.phase]));
	P(s, 0).x += 120 * SUB; P(s, 2).x += 120 * SUB;
	const rat = TH.addThing(s, 'rat', P(s, 1).x + 6 * SUB, P(s, 1).y + 16 * SUB, 0);
	go(s, ['', '', ''], 30);
	rat.gone = 1;
	A(P(s, 1).hp === 0 && s.team[1].out === 1 && P(s, 0).hp === 4 && P(s, 2).hp === 4 && s.team[1].hist.length === 1, 'death: nothing in the world minds the one who is out');
	P(s, 2).x = s.lvl ? 27 * TS : 0; P(s, 2).hp = 2;
	go(s, ['', '', '']); go(s, ['', '', 'door']);
	A(s.level === 2 && s.team.every((t) => t.out === 0) && P(s, 1).hp === TM.TEAM.BACK_HP && P(s, 0).hp === 4 && P(s, 2).hp === 2, 'the exit: the first to open the way down takes everyone; the one who died is back on 1 heart', J([s.level, s.team.map((t) => t.p.hp)]));
	A(P(s, 0).gold === 500 && P(s, 1).gold === 700 && P(s, 1).bombs === 9 && P(s, 0).x === P(s, 2).x && s.bank.gold === 1200 && s.seat === 0, 'the exit: each keeps their own gold and kit; what is banked is the sum', J([s.bank, P(s, 1).bombs]));
	for (let i = 0; i < 3; i++) as(s, i, () => HM.hurtPlayer(s, 99, { by: 'a test', verb: 'ended by a test' }, { kill: true }));
	const t = s.total; go(s, ['right', 'right', 'right'], 5);
	A(s.phase === 'dead' && s.death && s.total === t && TM.standing(s) === 0, 'death: when all are out, the run is over', J([s.phase, s.total - t]));
}

// ---------- the question is one adventurer's
{
	const s = room('');
	s.confirm = { kind: 'offer', id: 0, seat: 1 };
	const t = s.total;
	go(s, ['', '']); go(s, ['jump', '']); go(s, ['swing', '']);
	const waits = !!s.confirm && s.total === t;
	go(s, ['', 'swing']);
	A(waits && s.confirm === null && s.total === t, 'question: only the one it was asked of can answer it; the world waits meanwhile');
}

// ---------- exact
{
	const play = (stopAt) => {
		const s = E.newRun(31, E.RULES_REV, { players: 3 }), r = new Rng(77);
		let mid = null, seatOk = true;
		for (let t = 0; t < 1500 && s.phase === 'play'; t++) {
			if (t === stopAt) mid = JSON.stringify(E.snapshot(s));
			const m = [0, 1, 2].map(() => (r.int(4) ? (r.int(3) ? k('right') : k('left')) : 0) | (r.int(5) === 0 ? k('jump') : 0) | (r.int(40) === 0 ? k('swing') : 0));
			E.step(s, m);
			if (s.seat !== 0 || s.p !== s.team[0].p) seatOk = false;
		}
		return { s, mid, seatOk };
	};
	const a = play(120), b = play(-1);
	A(hash(a.s) === hash(b.s) && a.seatOk && a.s.total > 200, 'exact: the same buttons give the same run (3 adventurers, ' + a.s.total + ' ticks); between ticks seat 0 is seated', J([a.s.total, a.s.phase, a.seatOk]));
	if (a.mid) {
		const s = E.restore(JSON.parse(a.mid)), r = new Rng(77);
		for (let t = 0; t < 1500; t++) {
			const m = [0, 1, 2].map(() => (r.int(4) ? (r.int(3) ? k('right') : k('left')) : 0) | (r.int(5) === 0 ? k('jump') : 0) | (r.int(40) === 0 ? k('swing') : 0));
			if (t >= 120 && s.phase === 'play') E.step(s, m);
		}
		A(hash(s) === hash(a.s) && s.p === s.team[0].p && s.hist === s.team[0].hist, 'exact: saved at tick 120 and restored, it plays on to the same state');
	} else A(false, 'exact: (the run ended before the save point)');
}

// ---------- solo runs are what they were
{
	const solo = E.newRun(9), snap = E.snapshot(solo);
	A(solo.team === null && !('team' in snap) && !('seat' in snap) && E.restore(JSON.parse(J(snap))).team === null, 'solo: a solo run has no team, and its save has none in it');
	const w = WINS.find((x) => x.id === 'full'), r = RP.unpack(w.replay), s = E.newRun(r.seed, r.rev, { char: r.char, crypt: r.crypt });
	for (let t = 0; t < r.tape.length; t++) E.step(s, r.tape.at(t));
	A(s.phase === 'won' && hash(s) === w.hash, 'solo: the kept full winning run still ends on its recorded state');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
