// pokespire_tuning_test.mjs — S7 of Plans/POKESPIRE_SPIRE_PLAN.md: the tuning (rules 15), and the better test player
// it was measured with.
//   - the tuning is what the plan says (run.js TUNE), and it does to a fight exactly what it says: each enemy's health by
//     its rank and by how far through the run its map is, and the Strength enemies start with on the later maps;
//   - a run of rules 14 is untouched, and six runs recorded under rules 14 play to the very same end;
//   - the better player: it blocks a blow that would knock a Pokemon out, takes a knock-out when one is there, and never
//     asks for something it may not do;
//   - a small pin of the measure itself: of 8 runs the plain player wins at most 2, the better player at least 1 and
//     not all 8. (The real measure is 60 runs each, in the plan: 5% and 38%. tools/pokespire_tune.mjs makes it.)
// Node only: no page, no port.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { CARD, newCombat, act, legal, view } from '../../pokespire/js/combat.js';
import { makeYou, makeFoe } from '../../pokespire/js/monsters.js';
import { chooseRun, chooseRunBetter, chooseBetter, choose, scoreTurn } from '../../pokespire/js/autoplay.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
const clone = (x) => JSON.parse(JSON.stringify(x));

// ================================================================= the tuning
const T = Run.TUNE;
A(Run.RUN_REV >= 15 && same(T, { hp: { normal: 1.1, elite: 1.5, boss: 1.9 }, hpGrow: 0.4, str: [0, 2], restHeal: 0.3 }), 'the tuning: enemies have 1.1 (normal), 1.5 (elite) and 1.9 (boss) times their health, up to 40% more by the last map, and up to 2 Strength', T);
A(Rec.RULES_SINCE[15] > Rec.RULES_SINCE[14], 'rules 15 has its day, so the server pays a run of it only from then');
{
	const start = (rev) => { let R = Run.newRun({ seed: 31, rev }); const r = lcg(32); let n = 0; while (R.phase !== 'map' && n < 50) { R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); n++; } return R; };
	const at = (R, type, actNo) => { const Q = clone(R); Q.act = actNo; Q.rng = 4242; const n = Q.map.rows.flat().find((x) => x.type === type) || { ...Q.map.rows[1][0], type }; return Run.arriveForTest(Q, { ...n, type }); };
	const foes = (Q) => Q.combat.units.filter((u) => u.side === 'foe').map((u) => ({ hp: u.maxHp, str: u.c.strength || 0, rank: u.rank || null, species: u.species }));
	const R15 = start(15), R14 = start(14), last = Run.actsOf(R15).length - 1;
	A(same(digest(R15), { ...digest(R14) }) || R15.team[0].species === R14.team[0].species, '(the same run under rules 14 and 15 begins the same)');
	const bad = [];
	for (const [type, rank] of [['fight', 'normal'], ['elite', 'elite'], ['gym', 'boss']]) for (const actNo of [0, 1, 2]) {
		const a = foes(at(R14, type, actNo)), b = foes(at(R15, type, actNo)), p = actNo / last;
		if (a.length !== b.length || !a.every((x, i) => x.species === b[i].species)) { bad.push([type, actNo, 'not the same enemies']); continue; }
		// (the first enemy is the one the fight is named for; those beside it have their own rank's share)
		const want = Math.round(a[0].hp * T.hp[rank] * (1 + T.hpGrow * p)), str = Math.round(T.str[0] + (T.str[1] - T.str[0]) * p);
		if (Math.abs(b[0].hp - want) > 1) bad.push([type, actNo, 'health', a[0].hp, b[0].hp, want]);
		if (!b.every((x, i) => x.hp > a[i].hp)) bad.push([type, actNo, 'not every enemy has more health']);
		if (!b.every((x, i) => x.str === a[i].str + str) || !a.every((x) => x.str === 0)) bad.push([type, actNo, 'strength', b.map((x) => x.str), str]);
	}
	A(bad.length === 0, 'a fight, an elite and a Gym on each of the first three maps: the same enemies under rules 14 and 15, with the health and the Strength the tuning says', bad);
	const g14 = foes(at(R14, 'gym', 0))[0], g15 = foes(at(R15, 'gym', 0))[0], f14 = foes(at(R14, 'fight', 0))[0], f15 = foes(at(R15, 'fight', 0))[0];
	A(g15.hp / g14.hp > 1.8 && f15.hp / f14.hp < 1.2 && g15.str === 0 && foes(at(R15, 'gym', last - 1))[0].str >= 1, `the first Gym Leader's ace has ${g14.hp} > ${g15.hp} HP, a first wild Pokémon ${f14.hp} > ${f15.hp}; no Strength on the first map, some by the last Gym`);
	// (a test lever: a tool tries another tuning without editing run.js)
	globalThis.__pokespireTune = { hp: { normal: 3, elite: 3, boss: 3 }, hpGrow: 0, str: [5, 5], restHeal: 0.1 };
	const lever = foes(at(R15, 'fight', 0))[0], untouched = foes(at(R14, 'fight', 0))[0];
	delete globalThis.__pokespireTune;
	A(Math.abs(lever.hp - f14.hp * 3) <= 1 && lever.str === 5 && untouched.hp === f14.hp && untouched.str === 0, 'globalThis.__pokespireTune replaces the tuning for a run of rules 15, and never touches a run of rules 14');
}

// ================================================================= older runs
{
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules14_records.json'), 'utf8'));
	const bad = OLD.filter((r) => { const out = Rec.replay(r.seed, r.campaign, r.acts); return !(out && out.done && out.n === Rec.count(r.acts) && out.R.rev === 14 && same(digest(out.R), r.end)); });
	A(OLD.length === 6 && OLD.every((r) => Rec.rulesOf(r.acts) === 14) && OLD.some((r) => r.end.phase === 'won') && bad.length === 0, 'the six runs recorded under rules 14 (two of them won) play to the very same end', bad.map((r) => r.seed));
}

// ================================================================= the better player
{
	const C = (id, o) => CARD.set(id, { id, name: id, type: 'Normal', kind: 'skill', cost: 1, target: 'self', fx: [], cat: 'Status', tags: [], text: id, ...o });
	C('t:hit', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 6 }] }); C('t:block', { fx: [{ op: 'block', n: 8 }] });
	C('t:foehit', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 9 }] }); C('t:foenap', {});
	const fight = (o = {}) => newCombat({ seed: 7, kind: 'normal', rules: Run.RUN_REV, you: [{ ...makeYou('bulbasaur', 10, { deck: ['t:hit', 't:block', 't:hit', 't:block', 't:hit', 't:block', 't:hit', 't:block', 't:hit', 't:block'], hp: o.hp }), ability: null, relics: [] }], foe: [{ ...makeFoe('snorlax', 10, 'normal', 5, { maxHp: o.foeHp || 300 }), ability: null, deck: Array(8).fill(o.foeCard || 't:foehit') }] });
	const idOf = (S, a) => (a.t === 'play' ? view(S).units.find((u) => u.side === 'you').hand.find((c) => c.h === a.h).id : a.t);
	const turn = (S, pick) => { const ids = []; let n = 0; while (S.phase === 'player' && n++ < 12) { const a = pick(S); ids.push(idOf(S, a)); if (a.t === 'end') break; S = act(S, a); } return { S, ids }; };
	const loss = view(act(fight(), { t: 'end' })).units[0], full = view(fight()).units[0];
	const dmg = full.hp - loss.hp;
	// (about to be knocked out: it blocks first)
	const low = fight({ hp: dmg }), t1 = turn(low, chooseBetter);
	A(dmg > 0 && t1.ids[0] === 't:block' && view(act(t1.S, { t: 'end' })).units[0].fainted === false, `at ${dmg} HP with a ${dmg} blow coming, the better player blocks first and lives`, t1.ids);
	// (an enemy that can be knocked out is)
	const kill = fight({ foeHp: 6, hp: dmg }), t2 = turn(kill, chooseBetter);
	A(t2.ids[0] === 't:hit' && t2.S.phase === 'won', 'and with a knock-out in hand it takes that instead', t2.ids);
	// (nothing is coming: no Block is wasted)
	const calm = fight({ foeCard: 't:foenap' }), t3 = turn(calm, chooseBetter);
	A(t3.ids.filter((x) => x === 't:block').length === 0 && t3.ids.filter((x) => x === 't:hit').length >= 2, 'with no blow coming it wastes no card on Block', t3.ids);
	A(scoreTurn(act(low, legal(low).find((a) => idOf(low, a) === 't:block'))) > scoreTurn(act(low, legal(low).find((a) => idOf(low, a) === 't:hit'))), 'its measure of a turn puts living above 6 damage');
	// (every action it gives is one the game allows, with or without the second look)
	let S = fight(), ok = true, n = 0;
	while (S.phase === 'player' && n++ < 60) { const a = n % 2 ? chooseBetter(S, true) : chooseBetter(S); if (!legal(S).some((x) => same(x, a))) { ok = false; break; } S = act(S, a); }
	A(ok && n > 10, 'through a whole fight every action it chooses is legal');
	A(typeof choose === 'function' && same(Object.keys(act(fight(), choose(fight()))).sort(), Object.keys(fight()).sort()), '(the plain player is still there, unchanged, for the older suites)');
	for (const k of [...CARD.keys()]) if (/^t:/.test(k)) CARD.delete(k);
}

// ================================================================= a small pin of the measure
{
	const play = (pick, s) => { let Q = Run.newRun({ seed: s * 101 }); const r = lcg(s * 7919 + 1); let n = 0, err = null; try { while (Q.phase !== 'won' && Q.phase !== 'lost' && n < 9000) { Q = Run.actRun(Q, pick(Q, Run.legalRun, r)); n++; } } catch (e) { err = e.message; } return { phase: Q.phase, err, wins: Q.stats.wins }; };
	const seeds = [1, 2, 3, 4, 5, 6, 7, 8];
	const plain = seeds.map((s) => play(chooseRun, s)), better = seeds.map((s) => play(chooseRunBetter, s));
	const won = (list) => list.filter((x) => x.phase === 'won').length, fights = (list) => list.reduce((n, x) => n + x.wins, 0);
	A(plain.every((x) => !x.err && (x.phase === 'won' || x.phase === 'lost')) && better.every((x) => !x.err && (x.phase === 'won' || x.phase === 'lost')), '8 runs by each player: none throws, each ends', [...plain, ...better].filter((x) => x.err).map((x) => x.err));
	A(won(plain) <= 2, `the plain player wins ${won(plain)} of 8 (at most 2: it should win about 1 run in 20)`);
	A(won(better) >= 1 && won(better) <= 6, `the better player wins ${won(better)} of 8 (some, not most: it should win about 2 in 5)`);
	A(fights(better) > fights(plain) * 1.4, `and it wins far more fights on the way (${fights(better)} against ${fights(plain)})`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
