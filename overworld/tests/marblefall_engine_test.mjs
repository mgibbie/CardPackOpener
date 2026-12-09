// marblefall_engine_test.mjs — Marblefall's rules (marblefall/js/engine.js; owner, 2026-12-09: a single-player peg-board
// run). The fall is the same every time it is asked for, every peg kind, bin and charm scores what its text says, the
// shop sells and places, a run replays from its seed and actions, and a view tells a watcher nothing of shops to come.
// Pure: node only.   node overworld/tests/marblefall_engine_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import fs from 'fs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const E = await import(pathToFileURL(path.join(ROOT, 'marblefall/js/engine.js')).href);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify;
const PLAIN = 'p'.repeat(60);
const put = (board, i, k) => board.slice(0, i) + k + board.slice(i + 1);

// ---------- the board and the fall ----------
{
	A(E.PEGS.length === 60 && E.PEGS.filter((p) => p.r % 2 === 0).length === 32 && E.PEGS.every((p) => p.x > 30 && p.x < 370 && p.y >= 90 && p.y < 440), 'the board is 60 pegs: 8 rows of 8 and 7, staggered');
	const a = E.simulate(PLAIN, [], 16, 777), b = E.simulate(PLAIN, [], 16, 777), c = E.simulate(PLAIN, [], 16, 778);
	A(J(a) === J(b), 'the same drop falls the same way every time');
	A(J(a.balls[0].path) !== J(c.balls[0].path), 'another drop number nudges it another way');
	let ok = true, minHits = 99, maxSteps = 0, inside = true;
	for (let slot = 0; slot < E.SLOTS; slot++) for (let ds = 1; ds <= 12; ds++) {
		const d = E.simulate(PLAIN, [], slot, ds * 7919);
		const p = d.balls[0].path, n = p.length / 2;
		if (d.balls[0].bin < 0 || d.balls[0].bin > 4 || p[p.length - 1] <= E.FIELD.BIN_Y) ok = false;
		for (let i = 0; i < n; i++) if (p[i * 2] < E.FIELD.BALL_R - 0.01 || p[i * 2] > E.FIELD.W - E.FIELD.BALL_R + 0.01) inside = false;
		minHits = Math.min(minHits, d.hits); maxSteps = Math.max(maxSteps, n);
		if (d.chips !== d.steps[d.steps.length - 1].chips || d.score !== Math.floor(d.chips * d.mult)) ok = false;
	}
	A(ok && inside, 'every marble from every slot stays between the walls and lands in a bin; a drop scores Chips x Mult');
	A(minHits >= 1 && maxSteps < 1500, 'a marble touches pegs on its way down, and never hangs', [minHits, maxSteps]);
}
// ---------- what each peg, bin and charm is worth ----------
{
	const d0 = E.simulate(PLAIN, [], 16, 5);
	const touched = d0.steps.filter((s) => s.peg != null).map((s) => s.peg), first = touched[0];
	const binStep = d0.steps.find((s) => s.bin != null), B = E.BINS[binStep.bin];
	const want = touched.length * 10 + (B.k === 'chips' ? 50 : 0);
	A(d0.chips === want && d0.hits === touched.length, 'plain pegs: +10 Chips a touch (and a Chips bin +50)', [d0.chips, want]);
	const kind = (k) => E.simulate(put(PLAIN, first, k), [], 16, 5);
	const n1 = touched.filter((p) => p === first).length;   // (the first peg, touched n1 times; the fall is the same: a kind changes no bounce but the Bumper's)
	A(kind('c').chips === d0.chips + 20 * n1, 'Chip Peg: +30 Chips');
	A(kind('m').steps[0].mult === 3 && kind('m').steps[0].chips === 0, 'Mult Peg: +2 Mult');
	A(kind('g').steps[0].coins === 1 && kind('g').coins >= 1, 'Gold Peg: +1 coin');
	A(kind('x').steps[0].mult === 1.5, 'Times Peg: x1.5 Mult');
	A(kind('u').steps[0].chips === 15 && J(kind('u').balls[0].path) !== J(d0.balls[0].path), 'Bumper: +15 Chips, and the marble is kicked another way');
	const sp = kind('s');
	A(sp.balls.length === 2 && sp.balls[1].t0 === sp.steps[0].t && sp.steps.filter((s) => s.bin != null).length === 2, 'Splitter: its first touch sets a second marble falling, and both land');
	const bo = kind('o'), blast = bo.steps.filter((s) => s.blast);
	A(blast.length === E.neighbours(first).length && blast.every((s) => E.neighbours(first).includes(s.peg)) && bo.hits === d0.hits, 'Bomb Peg: its first touch scores every peg next to it, once (they are not touches)', [blast.length, E.neighbours(first).length]);
	// bins
	const land = {};
	for (let slot = 0; slot < E.SLOTS; slot++) for (let ds = 1; ds < 30 && Object.keys(land).length < 5; ds++) { const d = E.simulate(PLAIN, [], slot, ds); land[d.balls[0].bin] = land[d.balls[0].bin] || [slot, ds, d]; }
	A(Object.keys(land).length === 5, 'every bin can be reached');
	const [es, eds, ed] = land[0], [cs, cds, cd] = land[2];
	A(ed.mult === 2 && E.simulate(PLAIN, ['edge'], es, eds).mult === 3, 'a side bin: x2 Mult (Edge Work: x3)');
	A(cd.coins === 2 && cd.mult === 1 && E.simulate(PLAIN, ['bullseye'], cs, cds).mult === 4, 'the middle bin: +2 coins (Bullseye: +3 Mult too)');
	// charms
	A(E.simulate(PLAIN, ['plain'], 16, 5).chips === d0.chips + 10 * touched.length, 'Plain Sailing: a Plain Peg gives +20');
	A(E.simulate(PLAIN, ['echo'], 16, 5).chips === d0.chips + 10, 'Echo: the first peg scores twice');
	A(E.simulate(PLAIN, ['opening'], 16, 5, { first: true }).mult === d0.mult * 2 && E.simulate(PLAIN, ['opening'], 16, 5, { first: false }).mult === d0.mult, 'Opening Shot: x2 on the first drop of a level only');
	A(E.simulate(PLAIN, ['lastcall'], 16, 5, { last: true }).mult === d0.mult * 3 && E.simulate(PLAIN, ['lastcall'], 16, 5, {}).mult === d0.mult, 'Last Call: x3 on the last marble only');
	A(E.simulate(PLAIN, ['streak'], 16, 5).mult === d0.mult + Math.floor(d0.hits / 5) * (B.k === 'mult' ? 2 : 1), 'Hot Streak: +1 Mult for every 5 touches', [d0.hits, d0.mult]);
	let long = null; for (let ds = 1; ds < 400 && !long; ds++) { const d = E.simulate(PLAIN, [], 16, ds); if (d.hits > 12) long = [ds, d]; }
	A(long && E.simulate(PLAIN, ['longfall'], 16, long[0]).chips === long[1].chips + 5 * (long[1].hits - 10), 'Long Fall: +5 Chips for every touch after the 10th');
	A(E.simulate(put(PLAIN, first, 'g'), ['goldrush'], 16, 5).steps[0].chips === 20, 'Gold Rush: a Gold Peg also gives +20 Chips');
	A(J(E.simulate(PLAIN, ['rubber'], 16, 5).balls[0].path) !== J(d0.balls[0].path), 'Rubber Marbles: the marble bounces another way');
	A(Object.values(E.CHARMS).every((c) => c.text && c.price >= 5) && Object.values(E.KINDS).every((k) => k.text && /^#/.test(k.color)), 'every peg and charm says what it does');
}
// ---------- a run ----------
const bestSlot = (S) => { let best = -1, slot = 0; for (let s = 0; s < E.SLOTS; s++) { const d = E.simulate(S.board, S.charms, s, E.hash(S.seed + ':' + S.level + ':' + S.drops), { first: S.drops === 0, last: S.left === 1 }); if (d.score > best) { best = d.score; slot = s; } } return slot; };
{
	const S = E.create('engine-1');
	A(S.level === 1 && S.phase === 'play' && S.left === E.MARBLES && S.board === PLAIN && E.target(S) === E.TARGETS[0] && E.create('bad seed!') === null, 'a new run: level 1, 4 marbles, a plain board (and a seed must be letters and digits)');
	A(!E.act(S, { t: 'next' }).ok && !E.act(S, { t: 'buy', i: 0 }).ok && !E.act(S, { t: 'drop', slot: 99 }).ok && !E.act(S, { t: 'drop', slot: 1.5 }).ok && S.acts === '', 'no shopping during a level, and no drop from a slot that is not there');
	while (S.phase === 'play') E.act(S, { t: 'drop', slot: bestSlot(S) });
	A(S.phase === 'shop' && S.score >= E.TARGETS[0] && S.offers.length === E.OFFERS && S.last.pay === 4 + 2 * S.left, 'reaching the target opens the shop and pays 4 coins + 2 for each marble not needed', [S.phase, S.score, S.last && S.last.pay]);
	A(!E.act(S, { t: 'drop', slot: 3 }).ok, 'no drops in the shop');
	const v = E.view(S);
	A(v.rs === undefined && v.seed === undefined && !J(v).includes(S.seed) && v.run && v.offers.length === 3 && v.last.board === PLAIN, 'the view: the table, the last drop, a run id; not the seed, nor the shop dice');
	// buying
	S.coins = 40;
	S.offers = [{ t: 'peg', id: 'm', price: 4 }, { t: 'charm', id: 'echo', price: 7 }, { t: 'peg', id: 'x', price: 7 }];
	A(!E.act(S, { t: 'buy', i: 0 }).ok && !E.act(S, { t: 'buy', i: 0, at: 60 }).ok, 'a peg needs a spot on the board');
	A(E.act(S, { t: 'buy', i: 0, at: 27 }).ok && S.board[27] === 'm' && S.coins === 36 && S.offers[0] === null && !E.act(S, { t: 'buy', i: 0, at: 3 }).ok, 'a bought peg takes that spot for the run; an offer sells once');
	A(E.act(S, { t: 'buy', i: 1 }).ok && S.charms.join() === 'echo' && S.coins === 29, 'a charm is bought');
	S.coins = 3; A(!E.act(S, { t: 'buy', i: 2, at: 5 }).ok && S.board[5] === 'p', 'no buying without the coins');
	S.coins = 10; const r0 = E.rerollCost(S);
	A(E.act(S, { t: 'reroll' }).ok && S.coins === 10 - r0 && E.rerollCost(S) === r0 + 1 && S.offers.every((o) => o && o.id !== 'echo'), 'a reroll costs 2, then 1 more each time, and never offers a charm you hold');
	A(E.act(S, { t: 'sell', i: 0 }).ok && S.charms.length === 0 && S.coins === 10 - r0 + 3, 'selling a charm pays half its price');
	S.charms = ['echo', 'edge', 'plain', 'streak', 'piggy']; S.coins = 50; S.offers[0] = { t: 'charm', id: 'heavy', price: 7 };
	A(!E.act(S, { t: 'buy', i: 0 }).ok, 'no more than 5 charms');
	S.charms = ['heavy'];
	A(E.act(S, { t: 'next' }).ok && S.level === 2 && S.phase === 'play' && S.score === 0 && S.left === E.MARBLES + 1 && S.board[27] === 'm', 'the next level: the score starts over, the board is kept (Spare Marble: 5 marbles)');
}
{
	// losing, winning, stars
	const S = E.create('engine-lose');
	S.board = PLAIN; let n = 0;
	const T = E.TARGETS; A(T.length === E.LEVELS && T.every((t, i) => !i || t > T[i - 1]), 'the 8 targets rise');
	const R = E.create('engine-lose'); R.level = 8;
	while (R.phase === 'play') { E.act(R, { t: 'drop', slot: 16 }); n++; }
	A(R.phase === 'lost' && n === E.MARBLES && R.score < E.TARGETS[7] && E.starsFor(R) === 7 * E.STARS.PER_LEVEL, 'out of marbles under the target: the run is lost (it pays the levels cleared before)', [R.phase, n]);
	const W = E.create('engine-win'); W.level = 8; W.score = E.TARGETS[7] - 1;
	E.act(W, { t: 'drop', slot: 16 });
	A(W.phase === 'won' && E.starsFor(W) === 8 * E.STARS.PER_LEVEL + E.STARS.WIN && E.label(W) === 'Cleared all 8 levels', 'clearing level 8 wins the run: every level, and the bonus');
	const P = E.create('engine-piggy'); P.charms = ['piggy']; P.coins = 23; P.score = E.TARGETS[0] - 1; E.act(P, { t: 'drop', slot: 16 });
	A(P.last.pay === 4 + 2 * P.left + Math.min(5, Math.floor((23 + P.last.coins) / 5)), 'Piggy Bank: +1 coin for every 5 held');
	A(E.label(E.create('x')) === 'Level 1/8 · 0 / 300' && E.fmt(1234567) === '1,234,567', 'the label a friend sees: the level and the score');
}
// ---------- replays ----------
{
	let rnd = 99; const r = () => { rnd = (Math.imul(rnd, 1103515245) + 12345) >>> 0; return rnd / 4294967296; };
	let checked = 0, shops = 0;
	for (let g = 0; g < 25; g++) {
		const S = E.create('rp' + g);
		while (S.phase === 'play' || S.phase === 'shop') {
			if (S.phase === 'play') E.act(S, { t: 'drop', slot: g % 2 ? bestSlot(S) : Math.floor(r() * E.SLOTS) });
			else { shops++; S.offers.forEach((o, i) => { if (o && S.coins >= o.price) E.act(S, o.t === 'peg' ? { t: 'buy', i, at: Math.floor(r() * 60) } : { t: 'buy', i }); }); if (r() < 0.4) E.act(S, { t: 'reroll' }); if (S.charms.length && r() < 0.2) E.act(S, { t: 'sell', i: 0 }); E.act(S, { t: 'next' }); }
		}
		const R = E.replay(S.seed, S.acts);
		if (R && J(E.view(R)) === J(E.view(S)) && /^[A-Za-z0-9_-]+$/.test(S.acts) && S.acts.length < 6000) checked++;
		if (g === 3) {
			const n = E.countActions(S.seed, S.acts), half = E.replay(S.seed, S.acts, n >> 1);
			A(n > 4 && half.steps === n >> 1 && half.acts.length < S.acts.length && S.acts.startsWith(half.acts), 'a replay can stop at any action');
			const o = E.serialize(E.replay(S.seed, S.acts, 3));
			A(J(E.view(E.restore(JSON.parse(J(o))))) === J(E.view(E.replay(S.seed, S.acts, 3))), 'a saved run is restored as it was');
			A(E.restore({ ...o, score: o.score + 5000 }) === null && E.restore({ ...o, acts: o.acts + 'zz' }) === null && E.restore(null) === null, 'a save that does not replay to what it claims is not restored');
		}
	}
	A(checked === 25 && shops > 20, '25 runs, bought and rerolled and sold through, replay to the same table from seed + actions', [checked, shops]);
	A(E.replay('rp1', 'q') === null && E.replay('rp1', 'n') === null && E.replay('rp1', 'd!') === null && E.replay('bad seed', '') === null, 'a recipe that breaks a rule does not replay');
}
{
	// no clocks, no dice of the machine's own, no functions an engine may round its own way
	const src = fs.readFileSync(path.join(ROOT, 'marblefall/js/engine.js'), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
	A(!/Math\.(random|sin|cos|tan|pow|exp|log|atan|hypot)|Date\.|performance\.|document\.|window\./.test(src), 'the engine uses no clock, no Math.random and only + - * / sqrt (a run replays the same everywhere)');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
