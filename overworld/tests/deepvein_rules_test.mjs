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
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
