// deepvein_rules_test.mjs — a Deepvein run keeps the rules it began with (Plans/DEEPVEIN_PLAN.md, section 9).
// deepvein_records.json holds runs as they ended on the live site on 2026-12-26, before rules had numbers: each must end
// the same for ever, whatever the newest rules are, or a player's old replay and the stars it is owed would change.
//   node overworld/tests/deepvein_rules_test.mjs
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import * as E from '../../deepvein/js/engine.js';
import * as R1 from '../../deepvein/js/rules1.js';
import { playRun, move, stream } from '../../tools/deepvein_sim.mjs';
import { STUCK, stuckSave } from './deepvein_lib.mjs';

let pass = 0, fail = 0;
const A = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL: ' + m); } };
const J = JSON.stringify, RECORDS = JSON.parse(fs.readFileSync(new URL('./deepvein_records.json', import.meta.url), 'utf8'));
const viewHash = (S) => { const v = E.view(S); delete v.rev; return createHash('sha256').update(J(v)).digest('hex').slice(0, 16); };
const ends = (S, r) => !!S && S.phase === r.phase && S.level === r.level && S.total === r.total && S.coins === r.coins && S.steps === r.steps && E.starsFor(S) === r.stars && viewHash(S) === r.view;

// 1. The records of before
{
	A(RECORDS.length === 26 && RECORDS.some((r) => r.phase === 'won') && RECORDS.some((r) => r.phase === 'lost') && RECORDS.some((r) => r.phase === 'play') && RECORDS.every((r) => r.acts[0] !== 'v'), 'the pinned runs: won, lost and left part way, with no head');
	for (const r of RECORDS) {
		const S = E.replay(r.seed, r.acts);
		A(ends(S, r) && S.rev === 1 && S.acts === r.acts, `${r.seed} (${r.by}) ends as it did: ${r.phase}, level ${r.level}, ${r.total}`);
	}
	A(E.replay(STUCK.seed, STUCK.acts).last.why === 'wall' && E.restore(stuckSave(E)).phase === 'lost', 'the stuck wall: the one run of rules 1 that ends otherwise than it did');
}
// 2. A kept run from before goes on by its own rules, and its record grows with no head
{
	const r = RECORDS.find((x) => x.phase === 'play'), kept = JSON.parse(J(R1.serialize(R1.replay(r.seed, r.acts))));
	const S = E.restore(kept), at = E.view(S).cells.findIndex((c) => !c);
	A(S && S.rev === 1 && E.act(S, { t: 'dig', at }).ok && S.acts.startsWith(r.acts) && S.acts.length === r.acts.length + 2, 'a run kept from before: taken up, dug, still of rules 1');
	A(J(E.serialize(E.restore(JSON.parse(J(E.serialize(S)))))) === J(E.serialize(E.replay(S.seed, S.acts))), 'and kept again');
}
// 3. A new run says its rules in its record
{
	const S = E.create('rules-1');
	A(S.rev === E.RULES_REV && S.acts[0] === 'v' && S.acts.length === 2 && E.view(S).rev === E.RULES_REV, 'a new run: the newest rules, written at the head of its record');
	for (let rev = 1; rev <= E.RULES_REV; rev++) {
		const T = playRun('rules-' + rev, { bot: 'middling', rev }), B = E.replay(T.seed, T.acts);
		A(T.rev === rev && B.rev === rev && B.acts === T.acts && J(E.view(B)) === J(E.view(T)) && J(E.view(E.restore(E.serialize(T)))) === J(E.view(T)), `rules ${rev}: a whole run replays and is restored to where it ended`);
		A(E.countActions(T.seed, T.acts) === B.steps && E.replay(T.seed, T.acts, 5).steps === 5 && E.replay(T.seed, T.acts, 0).rev === rev, `rules ${rev}: the head is not an action`);
	}
	A([['v', 'cut'], ['v_d0', 'newer'], ['vB', 'rules 1 with a head'], ['vA', 'none'], ['v?', 'no letter'], ['vCvC', 'twice']].every(([a]) => E.replay('rules-1', a) === null) && E.create('rules-1', E.RULES_REV + 1) === null && E.create('rules-1', 0) === null && E.create('bad seed!') === null && E.replay('rules-1', null) === null && E.restore(null) === null, 'a record of rules nobody has, or with a broken head, is no run');
}
// 3b. Runs of rules 3 as they ended when it began (deepvein_records3.json): they too must end the same for ever
{
	const R3 = JSON.parse(fs.readFileSync(new URL('./deepvein_records3.json', import.meta.url), 'utf8'));
	A(R3.length === 16 && R3.every((r) => r.acts.startsWith('vD')) && ['won', 'lost', 'play'].every((p) => R3.some((r) => r.phase === p)) && R3.some((r) => /u/.test(r.acts)), 'the pinned runs of rules 3: won, lost and left part way');
	for (const r of R3) A(ends(E.replay(r.seed, r.acts), r), `${r.seed} (${r.by}) ends as it did: ${r.phase}, level ${r.level}, ${r.total}`);
}
// 3c. And of rules 4 (deepvein_records4.json), past every boss
{
	const R4 = JSON.parse(fs.readFileSync(new URL('./deepvein_records4.json', import.meta.url), 'utf8'));
	A(R4.length === 18 && R4.every((r) => r.acts.startsWith('vE')) && ['won', 'lost', 'play'].every((p) => R4.some((r) => r.phase === p)) && new Set(R4.flatMap((r) => [2, 4, 6, 8].filter((l) => l <= r.level).map((l) => E.bossFor(r.seed, l)))).size === 11, 'the pinned runs of rules 4: won, lost and left part way, every boss among them');
	for (const r of R4) A(ends(E.replay(r.seed, r.acts), r), `${r.seed} (${r.by}) ends as it did: ${r.phase}, level ${r.level}, ${r.total}`);
}
// 3d. And of rules 5 (deepvein_records5.json), with its belt and its charms as they were
{
	const R5 = JSON.parse(fs.readFileSync(new URL('./deepvein_records5.json', import.meta.url), 'utf8'));
	A(R5.length === 18 && R5.every((r) => r.acts.startsWith('vF')) && ['won', 'lost', 'play'].every((p) => R5.some((r) => r.phase === p)) && new Set(R5.flatMap((r) => [2, 4, 6, 8].filter((l) => l <= r.level).map((l) => E.bossFor(r.seed, l)))).size === 11 && R5.some((r) => /t[B-G]/.test(r.acts)), 'the pinned runs of rules 5: won, lost and left part way, every boss and the belt among them');
	for (const r of R5) A(ends(E.replay(r.seed, r.acts), r), `${r.seed} (${r.by}) ends as it did: ${r.phase}, level ${r.level}, ${r.total}`);
	const old = E.create('old-charms', 5), was = (id) => { const S = JSON.parse(J(old)); S.charms = [id]; return S; };
	A(E.oreChips(was('copper'), 'c') === 40 && E.oreChips(was('geologist'), 's') === 55 && E.oreChips(was('cutter'), 'g') === 160 && E.digsFor(was('pack')) === E.digsFor(old) + 3 && Object.keys(E.charmsOf(5)).length === 11 && E.view(old).kit === undefined, 'the six charms of rules 5 do what they did');
}
// 3e. And of rules 6 (deepvein_records6.json), with its 24 charms and its targets
{
	const R6 = JSON.parse(fs.readFileSync(new URL('./deepvein_records6.json', import.meta.url), 'utf8'));
	A(R6.length === 18 && R6.every((r) => r.acts.startsWith('vG')) && ['won', 'lost', 'play'].every((p) => R6.some((r) => r.phase === p)) && new Set(R6.flatMap((r) => [2, 4, 6, 8].filter((l) => l <= r.level).map((l) => E.bossFor(r.seed, l)))).size === 11, 'the pinned runs of rules 6: won, lost and left part way, every boss among them');
	for (const r of R6) A(ends(E.replay(r.seed, r.acts), r), `${r.seed} (${r.by}) ends as it did: ${r.phase}, level ${r.level}, ${r.total}`);
	const plain = '.........' + '.*......c' + '..cs..*..' + '*..g.c...' + '...*.m.s.' + '.c...*..c' + '*..s...*.';
	const on = (rev, charms, o = {}, kit = {}) => { const S = E.create('old-six', rev); Object.assign(S, { wall: plain, hard: '0'.repeat(63), open: '0'.repeat(63), lit: '0'.repeat(63), digs: 20, charms, ...o }); Object.assign(S.kit, kit); return S; };
	const got = (S, ...at) => at.map((i) => (E.act(S, { t: 'dig', at: i }), S.last.gained)).join(), c = 20, s = 21, g = 30, c2 = 32, c3 = 17, c4 = 53;
	const both = (charms, o, kit, ...at) => [6, 7].map((rev) => got(on(rev, charms.slice(), o, kit), ...at)).join(' | ');
	const was = [both(['lucky'], {}, {}, c), both(['geologist'], {}, {}, c), both(['prospector'], { streak: 1 }, {}, c), both(['ladder'], {}, {}, c, s, 43, g), both(['echopick'], {}, {}, c, c2, c3, c4), both(['patience'], {}, {}, 0, 18, c)];
	A(J(was) === J(['60 | 40', '35 | 30', '60 | 40', '20,160,200,640 | 20,160,120,480', '20,40,60,160 | 20,40,120,80', '0,0,60 | 0,0,40']), 'the charms of rules 6 do what they did, and those of rules 7 what they do now: ' + was.join(' / '));
	const box = [6, 7].map((rev) => { const S = on(rev, ['strongbox'], { reached: true, streak: 5 }, { run: 5 }); E.act(S, { t: 'up' }); E.act(S, { t: 'next' }); return S.kit.box; });
	A(box.join() === '5,2' && Object.keys(E.charmsOf(6)).length === 24 && E.view(E.create('old-six', 6)).kit.left === undefined && E.charmsOf(6).lucky.text !== E.charmsOf(7).lucky.text, 'and the Strongbox the whole run, among 24 charms');
	A([1, 2, 3, 4, 5, 6, 7, 8].map((l) => E.targetOf(l, '', 6)).join() === '130,190,200,250,660,850,860,1080' && [2, 4, 6, 8].map((l) => E.targetOf(l, l < 8 ? 'store' : 'sleeper', 6)).join() === '200,220,1060,1000', 'its targets too');
}
// 3f. And of rules 7 (deepvein_records7.json), with its digs, its targets and the seven charms that rules 8 changed
{
	const R7 = JSON.parse(fs.readFileSync(new URL('./deepvein_records7.json', import.meta.url), 'utf8'));
	A(R7.length === 18 && R7.every((r) => r.acts.startsWith('vH')) && ['won', 'lost', 'play'].every((p) => R7.some((r) => r.phase === p)) && new Set(R7.flatMap((r) => [2, 4, 6, 8].filter((l) => l <= r.level).map((l) => E.bossFor(r.seed, l)))).size === 11, 'the pinned runs of rules 7: won, lost and left part way, every boss among them');
	for (const r of R7) A(ends(E.replay(r.seed, r.acts), r), `${r.seed} (${r.by}) ends as it did: ${r.phase}, level ${r.level}, ${r.total}`);
	const plain = '.........' + '.*......c' + '..cs..*..' + '*..g.c...' + '...*.m.s.' + '.c...*..c' + '*..s...*.';
	const on = (rev, charms, o = {}, kit = {}) => { const S = E.create('old-seven', rev); Object.assign(S, { wall: plain, hard: '0'.repeat(63), open: '0'.repeat(63), lit: '0'.repeat(63), peek: '0'.repeat(63), digs: 20, charms, ...o }); Object.assign(S.kit, kit); return S; };
	const each = (f) => J([7, 8].map(f)), dig = (S, ...at) => { at.forEach((i) => E.act(S, { t: 'dig', at: i })); return S; }, c = 20, s = 21, g = 30, m = 41;
	const next = (S) => { S.reached = true; E.act(S, { t: 'up' }); E.act(S, { t: 'next' }); return S; };
	const did = {
		piggy: each((rev) => E.sellPrice(on(rev, ['piggy'], {}, { took: 3, bosses: 1 }), 'piggy')),
		rod: each((rev) => { const S = dig(on(rev, ['rod']), 22); E.act(S, { t: 'rod', at: 22 }); return [S.last.far, E.view(S).peek.replace(/ /g, '')]; }),
		echo: each((rev) => { const S = on(rev, ['echo']); return [2, 3, 4].map(() => E.view(next(S)).peek.trim().length); }),   // (walls 2 and 4 are bosses')
		wind: each((rev) => [2, 3, 5].map((n) => dig(on(rev, ['wind'], { streak: n }), 0, c).last.gained)),
		blaster: each((rev) => { const S = on(rev, [], { phase: 'shop', coins: 20, belt: [] }); S.offers = [{ t: 'charm', id: 'blaster', price: 6 }, null, null, null]; E.act(S, { t: 'buy', i: 0 }); return S.belt.length; }),
		fossil: each((rev) => { const S = on(rev, ['fossil'], { coins: 0 }, { fossil: 36 }); return dig(S, 45).coins + S.kit.bones; }),
		shaft: each((rev) => { const S = on(rev, ['shaft'], { wall: 'c' + '.'.repeat(17) + 'c' + '.'.repeat(8) + 'c' + '.'.repeat(35) }); return dig(S, 0, 18, 27).digs; }),
	};
	const want = { piggy: '[9,13]', rod: '[[1,""],[1,"gm"]]', echo: '[[0,0,0],[1,0,1]]', wind: '[[20,20,40],[40,40,60]]', blaster: '[0,1]', fossil: '[1,3]', shaft: '[18,19]' };
	A(Object.keys(want).every((k) => did[k] === want[k] && E.charmsOf(7)[k].text !== E.charmsOf(8)[k].text), 'the seven charms of rules 7 do what they did, and those of rules 8 what they do now: ' + J(did));
	A(J(Object.keys(E.charmsOf(7)).filter((k) => E.charmsOf(7)[k] !== E.charmsOf(8)[k])) === J(Object.keys(E.charmsOf(7)).filter((k) => want[k])) && Object.keys(want).every((k) => E.charmsOf(7)[k].price === E.charmsOf(8)[k].price), 'no other charm changed, and no price');
	const digs = (rev) => [1, 2, 3, 4, 5, 6, 7, 8].map((level) => E.digsFor({ ...E.create('old-seven', rev), level })).join();
	A(digs(7) === '11,11,9,9,12,12,9,9' && digs(8) === '11,11,7,9,12,12,8,9' && [1, 3, 5, 7].map((l) => E.targetOf(l, '', 7)).join() === '130,170,640,850' && [1, 3, 5, 7].map((l) => E.targetOf(l, '')).join() === '130,150,600,940' && [2, 4, 6, 8].map((l) => E.targetOf(l, l < 8 ? 'store' : 'sleeper', 7)).join() === '160,180,980,1020', 'its digs and its targets too');
}
// 4. Rules 2 are rules 1
for (const r of RECORDS) A(ends(E.replay(r.seed, 'vC' + r.acts), r), `${r.seed}: the same under rules 2`);
// 5. The bots: the same run twice, by the view alone, and as far apart as they should be
{
	const won = (bot, n, rev) => { let w = 0; for (let i = 0; i < n; i++) if (playRun('bot' + i, { bot, sweeps: 200, rev }).phase === 'won') w++; return w; };
	A(playRun('bot-a', { sweeps: 200 }).acts === playRun('bot-a', { sweeps: 200 }).acts, 'a bot plays the same run twice');
	const S = E.create('bot-b'), v = JSON.parse(J(E.view(S)));
	A(!J(v).includes(S.wall) && move(v, { sweeps: 200, rnd: stream(1) }).a.t === 'dig', 'a bot needs no more than the view, which has no wall in it');
	const c = won('careful', 20, 1), m = won('middling', 60, 1), x = won('random', 20, 1);
	A(c >= 17 && m >= 28 && m <= 50 && x === 0, `rules 1, as measured (97%, 69%, 0%): careful ${c}/20, middling ${m}/60, random ${x}/20`);
	// (wide, for so few runs: they catch a rule that makes the game a walk or a wall. The numbers come from long runs of the tool)
	const c3 = won('careful', 40, 3), m3 = won('middling', 100, 3), x3 = won('random', 40, 3);
	A(c3 >= 14 && c3 <= 32 && m3 >= 2 && m3 <= 20 && x3 === 0, `rules 3, as measured (60%, 9%, 0%): careful ${c3}/40, middling ${m3}/100, random ${x3}/40`);
	const c4 = won('careful', 40, 4), m4 = won('middling', 100, 4), x4 = won('random', 40, 4);
	A(c4 >= 12 && c4 <= 31 && m4 >= 3 && m4 <= 23 && x4 === 0, `rules 4, as measured (54%, 11%, 0%): careful ${c4}/40, middling ${m4}/100, random ${x4}/40`);
	const c5 = won('careful', 40, 5), m5 = won('middling', 100, 5), x5 = won('random', 40, 5);
	A(c5 >= 13 && c5 <= 31 && m5 >= 3 && m5 <= 22 && x5 === 0, `rules 5, as measured (54%, 10%, 0%): careful ${c5}/40, middling ${m5}/100, random ${x5}/40`);
	const c6 = won('careful', 40, 6), m6 = won('middling', 100, 6), x6 = won('random', 40, 6);
	A(c6 >= 11 && c6 <= 30 && m6 >= 4 && m6 <= 26 && x6 === 0, `rules 6, as measured (45%, 14%, 0%): careful ${c6}/40, middling ${m6}/100, random ${x6}/40`);
	const c7 = won('careful', 40, 7), m7 = won('middling', 100, 7), x7 = won('random', 40, 7);
	A(c7 >= 11 && c7 <= 30 && m7 >= 3 && m7 <= 24 && x7 === 0, `rules 7, as measured (47%, 11%, 0%): careful ${c7}/40, middling ${m7}/100, random ${x7}/40`);
	const c8 = won('careful', 40, 8), m8 = won('middling', 100, 8), x8 = won('random', 40, 8);
	A(c8 >= 12 && c8 <= 31 && m8 >= 3 && m8 <= 24 && x8 === 0, `rules 8, as measured (52%, 12%, 0%): careful ${c8}/40, middling ${m8}/100, random ${x8}/40`);
	console.log(`rules 8: careful ${c8}/40, middling ${m8}/100, random ${x8}/40`);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
