// loaded_engine_test.mjs — Loaded's rules (loaded/js/engine.js; owner, 2026-12-09: a single-player dice run). The best
// combo 5 dice make is found; it scores its Chips and Mult plus the pips of the dice in it; every charm, training and
// loaded die does what its text says; rolls and turns are counted; a run replays from its seed and actions; a view never
// tells the rolls to come.
// Pure: node only.   node overworld/tests/loaded_engine_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const E = await import(pathToFileURL(path.join(ROOT, 'loaded/js/engine.js')).href);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify;
const D = (vals, kinds = {}) => vals.map((v, i) => ({ k: kinds[i] || 'plain', v }));
const sc = (vals, ctx = {}, kinds) => E.scoreDice(D(vals, kinds), { charms: [], train: {}, ...ctx });

// ---------- the combos ----------
{
	const id = (v) => E.findCombo(v).id, used = (v) => E.findCombo(v).used.slice().sort().join('');
	A(id([4, 4, 4, 4, 4]) === 'five' && id([2, 5, 5, 5, 5]) === 'four' && used([2, 5, 5, 5, 5]) === '1234', 'Five of a Kind; Four of a Kind (the 4 that match are the combo)');
	A(id([3, 3, 6, 6, 6]) === 'house' && used([3, 3, 6, 6, 6]) === '01234', 'Full House: three and two, all 5 dice');
	A(id([1, 2, 3, 4, 5]) === 'straight' && id([6, 2, 4, 3, 5]) === 'straight' && id([1, 2, 3, 4, 6]) === 'run4' && used([1, 2, 3, 4, 6]) === '0123' && id([3, 4, 5, 6, 6]) === 'run4', 'Straight: 5 in a row in any order; Short Straight: 4 in a row');
	A(id([2, 2, 2, 5, 6]) === 'three' && used([2, 2, 2, 5, 6]) === '012' && id([1, 1, 4, 4, 6]) === 'twopair' && used([1, 1, 4, 4, 6]) === '0123' && id([1, 3, 3, 5, 6]) === 'pair' && used([1, 3, 3, 5, 6]) === '12', 'Three of a Kind, Two Pair, Pair: only the matching dice are the combo');
	A(id([1, 2, 3, 5, 6]) === 'none' && used([1, 2, 3, 5, 6]) === '01234', 'Scatter: nothing made, all 5 dice count');
	A(id([2, 2, 3, 4, 5]) === 'run4' && id([2, 2, 2, 3, 4]) === 'three', 'a Short Straight beats a Pair; Three of a Kind does not hide in a run of 3');
	const O = E.COMBO_ORDER.map((c) => E.COMBOS[c]);
	A(O.length === 9 && O.every((c, i) => !i || c.chips * c.mult <= O[i - 1].chips * O[i - 1].mult), 'the 9 combos are listed best first');
}
// ---------- scoring ----------
{
	const p = sc([1, 3, 3, 5, 6]);
	A(p.name === 'Pair' && p.chips === 10 + 6 * 5 && p.mult === 2 && p.score === 80, 'a Pair of 3s: 10 Chips + 30 for its pips, x 2 Mult = 80');
	const f = sc([6, 6, 6, 6, 6]);
	A(f.chips === 100 + 150 && f.mult === 12 && f.score === 3000, 'five 6s: 250 Chips x 12 Mult');
	A(sc([1, 2, 3, 5, 6]).score === 85 && sc([1, 2, 3, 5, 6]).mult === 1, 'Scatter: only the pips, x 1');
	const t = sc([1, 3, 3, 5, 6], { train: { pair: 2 } });
	A(t.chips === 40 + 2 * E.TRAIN.chips && t.mult === 2 + 2 * E.TRAIN.mult && sc([2, 2, 2, 5, 6], { train: { pair: 2 } }).mult === 3, 'training: +15 Chips and +1 Mult a level, for its combo only');
	const ch = (id, v, ctx = {}, kinds) => sc(v, { charms: [id], ...ctx }, kinds);
	A(ch('snake', [1, 1, 4, 5, 6]).mult === 2 + 6 && ch('snake', [1, 3, 3, 5, 6]).mult === 2, 'Snake Eyes: +3 Mult for every 1 IN THE COMBO (a 1 outside it gives nothing)');
	A(ch('boxcars', [6, 6, 6, 2, 3]).chips === sc([6, 6, 6, 2, 3]).chips + 75, 'Boxcars: +25 Chips for every 6 in the combo');
	A(ch('evens', [2, 2, 4, 6, 6]).mult === 4 && ch('evens', [2, 2, 4, 6, 5]).mult === 2 && ch('odds', [1, 1, 3, 5, 5]).mult === 4 && ch('odds', [1, 1, 3, 5, 6]).mult === 2, 'Even Money / Odd Job: x2 only when all 5 dice are even / odd');
	A(ch('steady', [1, 3, 3, 5, 6], { steady: true }).mult === 4 && ch('steady', [1, 3, 3, 5, 6], { steady: false }).mult === 2, 'Steady Hand: x2 when no die was rolled again');
	A(ch('lastturn', [1, 3, 3, 5, 6], { last: true }).mult === 6 && ch('lastturn', [1, 3, 3, 5, 6], {}).mult === 2, 'Last Throw: x3 on the last turn');
	A(ch('shooter', [1, 2, 3, 4, 5]).mult === 10 && ch('shooter', [1, 2, 3, 4, 6]).mult === 8 && ch('shooter', [2, 2, 2, 5, 6]).mult === 3, 'Straight Shooter: +5 Mult for either straight');
	A(ch('pairs', [1, 3, 3, 5, 6]).chips === 80 && ch('pairs', [1, 1, 4, 4, 6]).chips === sc([1, 1, 4, 4, 6]).chips + 40 && ch('pairs', [2, 2, 2, 5, 6]).chips === sc([2, 2, 2, 5, 6]).chips, 'Pairs Well: +40 Chips for a Pair or Two Pair');
	A(ch('lowball', [1, 1, 2, 3, 5]).mult === 6 && ch('lowball', [1, 1, 2, 3, 6]).mult === 2, 'Lowball: x3 when the 5 dice add up to 12 or less');
	// loaded dice
	A(sc([3, 3, 1, 5, 6], {}, { 0: 'hot' }).mult === 5 && sc([3, 3, 1, 5, 6], {}, { 2: 'hot' }).mult === 2, 'Hot Die: +3 Mult when it is part of the combo (nothing outside it)');
	A(sc([3, 3, 1, 5, 6], {}, { 0: 'glass', 1: 'glass' }).mult === 4.5 && sc([3, 3, 1, 5, 6], {}, { 0: 'gold' }).coins === 1 && sc([3, 3, 1, 5, 6], {}, { 3: 'gold' }).coins === 0, 'Glass Die: x1.5 Mult each; Gold Die: +1 coin, in the combo');
	const K = E.DICE_KINDS;
	A(Object.values(K).every((k) => k.faces.length === 6 && k.text) && K.high.faces.every((f) => f >= 4) && K.low.faces.every((f) => f <= 3) && K.even.faces.every((f) => f % 2 === 0) && K.odd.faces.every((f) => f % 2 === 1) && K.sixer.faces.filter((f) => f === 6).length === 3, 'every die has 6 faces; the loaded ones have the faces their text says');
	A(sc([1, 3, 3, 5, 6]).lines.length === 1 && ch('pairs', [1, 3, 3, 5, 6]).lines.some((l) => /Pairs Well/.test(l)) && Object.values(E.CHARMS).every((c) => c.text && c.price >= 5), 'a score says how it added up; every charm says what it does');
}
// ---------- a run ----------
// keep the most common value, roll the rest; score when nothing is left to roll
function turn(S, smart = true) {
	while (S.phase === 'play' && S.rolls > 0 && smart) {
		const cnt = {}; S.shown.forEach((x) => cnt[x] = (cnt[x] || 0) + 1);
		const top = +Object.entries(cnt).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0];
		const c = E.findCombo(S.shown);
		if (c.id === 'straight' || c.id === 'house' || c.id === 'five') break;
		const again = [0, 1, 2, 3, 4].filter((i) => S.shown[i] !== top);
		if (!again.length) break;
		E.act(S, { t: 'roll', dice: again });
	}
	return E.act(S, { t: 'score' });
}
{
	const S = E.create('engine-1');
	A(S.level === 1 && S.phase === 'play' && S.shown.length === 5 && S.shown.every((v) => v >= 1 && v <= 6) && S.turns === E.TURNS && S.rolls === E.ROLLS && S.dice.every((k) => k === 'plain') && E.create('bad seed!') === null, 'a new run: level 1, 5 plain dice rolled, 4 turns, 2 more rolls');
	A(J(E.create('engine-1').shown) === J(S.shown) && E.preview(S).score === E.scoreDice(E.diceOf(S), { charms: [], train: {}, steady: true }).score, 'the same seed rolls the same dice; the preview is what they would score now');
	A(!E.act(S, { t: 'roll', dice: [] }).ok && !E.act(S, { t: 'roll', dice: [0, 0] }).ok && !E.act(S, { t: 'roll', dice: [5] }).ok && !E.act(S, { t: 'next' }).ok && !E.act(S, { t: 'buy', i: 0 }).ok && S.acts === '', 'a roll names 1 to 5 dice, each once; no shopping during a level');
	const before = S.shown.slice();
	const r = E.act(S, { t: 'roll', dice: [4, 1] });
	A(r.ok && J(r.rolled) === '[1,4]' && S.shown[0] === before[0] && S.shown[2] === before[2] && S.shown[3] === before[3] && S.rolls === E.ROLLS - 1 && S.rolled === 1 && S.turns === E.TURNS, 'rolling again changes only the dice named; it costs a roll, not a turn');
	E.act(S, { t: 'roll', dice: [0] });
	A(S.rolls === 0 && !E.act(S, { t: 'roll', dice: [0] }).ok, 'no rolls left: score');
	const p = E.preview(S), shown = S.shown.slice();
	const r2 = E.act(S, { t: 'score' });
	A(r2.ok && r2.turn.score === p.score && S.score === p.score && S.last.n === 1 && J(S.last.dice.map((d) => d.v)) === J(shown) && S.turns === E.TURNS - 1 && (S.phase !== 'play' || (S.rolls === E.ROLLS && S.rolled === 0)), 'scoring ends the turn: the dice are scored as they lie, and the next turn is rolled');
	const v = E.view(S);
	A(v.rs === undefined && v.seed === undefined && !J(v).includes(S.seed) && v.shown.length === 5 && v.last.lines.length >= 1 && (v.phase !== 'play' || v.now.score === E.preview(S).score), 'the view: the dice as they lie, what they would score, the last turn; not the seed, nor the rolls to come');
}
{
	const S = E.create('engine-shop');
	while (S.phase === 'play') turn(S);
	if (S.phase === 'lost') { S.phase = 'shop'; S.offers = []; }   // (this seed clears; the guard keeps the block honest if targets move)
	A(S.phase === 'shop' && S.score >= E.TARGETS[0], 'reaching the target opens the shop', [S.phase, S.score]);
	A(S.last.pay === 4 + 2 * S.turns && !E.act(S, { t: 'score' }).ok && !E.act(S, { t: 'roll', dice: [0] }).ok, 'it pays 4 coins + 2 for each turn not needed; no dice in the shop');
	S.coins = 40; S.offers = [{ t: 'charm', id: 'extra', price: 7 }, { t: 'train', id: 'pair', price: 4 }, { t: 'die', id: 'sixer', price: 5 }];
	A(E.act(S, { t: 'buy', i: 0 }).ok && S.charms.join() === 'extra' && E.act(S, { t: 'buy', i: 1 }).ok && S.train.pair === 1 && S.coins === 29, 'a charm and a level of training are bought');
	A(!E.act(S, { t: 'buy', i: 2 }).ok && !E.act(S, { t: 'buy', i: 2, at: 5 }).ok && E.act(S, { t: 'buy', i: 2, at: 3 }).ok && S.dice[3] === 'sixer' && S.dice.filter((k) => k === 'plain').length === 4 && S.coins === 24, 'a loaded die needs the die it replaces, and takes its place for the run');
	S.coins = 1; S.offers = [{ t: 'train', id: 'three', price: 4 }, null, null];
	A(!E.act(S, { t: 'buy', i: 0 }).ok && !E.act(S, { t: 'reroll' }).ok, 'no buying or rerolling without the coins');
	S.coins = 10;
	A(E.act(S, { t: 'reroll' }).ok && S.coins === 8 && E.rerollCost(S) === 3 && S.offers.every((o) => o && !(o.t === 'charm' && o.id === 'extra')), 'a reroll costs 2, then 1 more each time, and never offers a charm you hold');
	S.charms = ['extra', 'again'];
	A(E.act(S, { t: 'next' }).ok && S.level === 2 && S.score === 0 && S.turns === E.TURNS + 1 && S.rolls === E.ROLLS + 1 && S.dice[3] === 'sixer' && [1, 6].includes(S.shown[3]), 'the next level: Extra Turn and Once More each add 1; the Sixer shows a 1 or a 6');
	let only = true; for (let i = 0; i < 40 && S.phase === 'play'; i++) { if (S.rolls) E.act(S, { t: 'roll', dice: [3] }); else E.act(S, { t: 'score' }); if (![1, 6].includes(S.shown[3])) only = false; }
	A(only, 'a Sixer only ever rolls 1 or 6');
	const R = E.create('engine-sell'); while (R.phase === 'play') turn(R);
	if (R.phase === 'shop') { R.charms = ['snake']; const c0 = R.coins; A(E.act(R, { t: 'sell', i: 0 }).ok && R.coins === c0 + 2 && !E.act(R, { t: 'sell', i: 0 }).ok, 'selling a charm pays half its price'); }
	R.phase = 'shop'; R.charms = ['snake', 'boxcars', 'evens', 'odds', 'steady']; R.coins = 50; R.offers = [{ t: 'charm', id: 'pairs', price: 5 }];
	A(!E.act(R, { t: 'buy', i: 0 }).ok, 'no more than 5 charms');
}
{
	const L = E.create('engine-lose'); L.level = 8;
	while (L.phase === 'play') E.act(L, { t: 'score' });
	A(L.phase === 'lost' && L.acts === 'cccc' && E.starsFor(L) === 7 * E.STARS.PER_LEVEL, 'out of turns under the target: the run is lost (it pays the levels cleared before)');
	const W = E.create('engine-win'); W.level = 8; W.score = E.TARGETS[7] - 1; E.act(W, { t: 'score' });
	A(W.phase === 'won' && E.starsFor(W) === 8 * E.STARS.PER_LEVEL + E.STARS.WIN && E.label(W) === 'Cleared all 8 levels', 'clearing level 8 wins the run: 5 stars a level and 20 more');
	const P = E.create('engine-piggy'); P.charms = ['piggy']; P.coins = 23; P.score = E.TARGETS[0] - 1; E.act(P, { t: 'score' });
	A(P.last.pay === 4 + 2 * P.turns + 4, 'Piggy Bank: +1 coin for every 5 held');
	A(E.label(E.create('x')) === 'Level 1/8 · 0 / ' + E.TARGETS[0] && E.TARGETS.every((t, i, a) => !i || t > a[i - 1]), 'the label a friend sees; the 8 targets rise');
}
// ---------- replays ----------
{
	let rnd = 3; const r = () => { rnd = (Math.imul(rnd, 1103515245) + 12345) >>> 0; return rnd / 4294967296; };
	let checked = 0, shops = 0;
	for (let g = 0; g < 30; g++) {
		const S = E.create('rp' + g);
		while (S.phase === 'play' || S.phase === 'shop') {
			if (S.phase === 'play') turn(S, g % 3 !== 0);
			else { shops++; S.offers.forEach((o, i) => { if (o && S.coins >= o.price) E.act(S, o.t === 'die' ? { t: 'buy', i, at: Math.floor(r() * 5) } : { t: 'buy', i }); }); if (r() < 0.4) E.act(S, { t: 'reroll' }); if (S.charms.length && r() < 0.2) E.act(S, { t: 'sell', i: 0 }); E.act(S, { t: 'next' }); }
		}
		const R = E.replay(S.seed, S.acts);
		if (R && J(E.view(R)) === J(E.view(S)) && /^[A-Za-z0-9_-]+$/.test(S.acts) && S.acts.length < 6000) checked++;
		if (g === 1) {
			const n = E.countActions(S.seed, S.acts), half = E.replay(S.seed, S.acts, n >> 1);
			A(n > 4 && half.steps === n >> 1 && S.acts.startsWith(half.acts), 'a replay can stop at any action');
			const o = E.serialize(E.replay(S.seed, S.acts, 3));
			A(J(E.view(E.restore(JSON.parse(J(o))))) === J(E.view(E.replay(S.seed, S.acts, 3))), 'a saved run is restored as it was');
			A(E.restore({ ...o, score: o.score + 5000 }) === null && E.restore({ ...o, acts: o.acts + 'zz' }) === null && E.restore(null) === null, 'a save that does not replay to what it claims is not restored');
		}
	}
	A(checked === 30 && shops > 30, '30 runs, rolled and bought through, replay to the same table from seed + actions', [checked, shops]);
	A(E.replay('rp1', 'q') === null && E.replay('rp1', 'n') === null && E.replay('rp1', 'rA') === null && E.replay('bad seed', '') === null, 'a recipe that breaks a rule does not replay');
}
{
	const src = fs.readFileSync(path.join(ROOT, 'loaded/js/engine.js'), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
	A(!/Math\.random|Date\.|performance\.|document\.|window\./.test(src), 'the engine uses no clock, no Math.random and no page (a run replays the same everywhere)');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
