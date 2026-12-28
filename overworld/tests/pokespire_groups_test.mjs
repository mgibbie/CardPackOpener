// Pokespire, S2: ENEMY GROUPS MATCH YOUR TEAM (Plans/POKESPIRE_SPIRE_PLAN.md; owner, 2026-12-15: "the game way too
// easy if I catch 2 guys and every enemy encounter stays 1 guy", and the answer "Match my team").
//   - from rules 3 every fight has at least as many enemies as you have Pokemon able to fight (a wild fight exactly
//     as many), and the ones added to make up the number have 70% of their rank's health;
//   - a run begun under rules 2 is finished, replayed and paid by rules 2: six runs recorded by the code as it was
//     before this change (pokespire_rules2_records.json) still play to the very same end;
//   - a new record begins with the mark of its rules ("zz03"), which every place a record is kept takes as it is.
// Node only.
//
//   node overworld/tests/pokespire_groups_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { hpFor } from '../../pokespire/js/monsters.js';
import { chooseRun } from '../../pokespire/js/autoplay.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---- the mark of a record's rules
A(Run.RUN_REV >= 3 && Run.RUN_REV_MIN === 2 && Run.newRun({ seed: 1 }).rev === Run.RUN_REV && Run.newRun({ seed: 1, rev: 2 }).rev === 2 && Run.newRun({ seed: 1, rev: 3 }).rev === 3 && Run.newRun({ seed: 1, rev: 1 }).rev === Run.RUN_REV && Run.newRun({ seed: 1, rev: 99 }).rev === Run.RUN_REV, 'a new run is of the newest rules; one may still be begun under rules 2 or 3, and under none the game does not have');
A(Rec.head(3) === 'zz03' && Rec.head() === 'zz' + Run.RUN_REV.toString(36).padStart(2, '0') && Rec.ACTS_RE.test(Rec.head()) && Rec.rulesOf('zz03') === 3 && Rec.rulesOf('zz030a0b') === 3 && Rec.rulesOf('') === 2 && Rec.rulesOf('0a0b') === 2, 'a new record begins with the mark of its rules; a record with no mark is of rules 2');
const NEXT = 'zz' + (Run.RUN_REV + 1).toString(36).padStart(2, '0');   // the first rules there are not yet
A(Rec.rulesOf(NEXT) === null && Rec.replay('abc', '', NEXT) === null && Rec.rulesOf('zz02') === null && Rec.rulesOf('zz') === null && Rec.replay('abc', '', NEXT) === null && Rec.replay('abc', '', NEXT + '0000') === null, 'a mark that names rules this game does not have is refused');
A(Rec.bodyOf('zz030a0b') === '0a0b' && Rec.bodyOf('0a0b') === '0a0b' && Rec.count('zz030a0b') === 2 && Rec.count('0a0b') === 2 && Rec.count('zz03') === 0, 'the mark is not counted as an action');
A(Rec.replay('abc', '', 'zz03').R.rev === 3 && Rec.replay('abc', '', '').R.rev === 2 && Rec.startRun('abc').rev === Run.RUN_REV && Rec.startRun('abc', '', 2).rev === 2, 'a record is played by the rules its mark names');
{
	// ("zz" can never be an action: the place it stands for is refused)
	const R = Run.newRun({ seed: 3 }); let threw = false;
	try { Rec.encode({ ...R }, { t: 'no such move' }); } catch { threw = true; }
	A(threw && Rec.decode(R, 'zz') === null, 'the mark\'s letters are never an action');
}
{
	// (the server's pay: older rules only for a run begun before the newer ones existed)
	const day = Rec.RULES_SINCE[3];
	A(day === Date.UTC(2026, 11, 16) && Rec.rulesInTime(2, day - 1) && !Rec.rulesInTime(2, day) && !Rec.rulesInTime(2, day + 86_400_000) && Rec.rulesInTime(3, day - 1) && Rec.rulesInTime(3, day + 3_600_000) && Rec.rulesInTime(Run.RUN_REV, day + 400 * 86_400_000), 'a record of rules 2 is paid only for a run begun before rules 3 existed; a record of the newest rules always');
}

// ---- runs recorded before the change still play to the very same end
const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules2_records.json'), 'utf8'));
A(OLD.length === 6 && OLD.every((r) => Rec.rulesOf(r.acts) === 2) && OLD.filter((r) => r.end.team.length === 3).length >= 4 && OLD.some((r) => r.campaign), 'six runs recorded under rules 2 are kept, most of them with a team of three, some of them campaigns');
let moved = 0;
for (const r of OLD) {
	const out = Rec.replay(r.seed, r.campaign, r.acts);
	A(!!out && out.done && out.n === Rec.count(r.acts) && out.R.rev === 2 && same(digest(out.R), r.end), `the run "${r.seed}" (${r.campaign || 'random region'}, ${Rec.count(r.acts)} actions) plays to the same end as when it was recorded`, out && { done: out.done, n: out.n, end: digest(out.R), was: r.end });
	// (the same letters under rules 3: this is what a run in progress would have met without its own rules)
	let o3 = null; try { o3 = Rec.replay(r.seed, r.campaign, Rec.head(3) + r.acts); } catch { o3 = null; }
	if (!o3 || !o3.done || !same(digest(o3.R), r.end)) moved++;
}
A(moved >= 4, 'played by rules 3 instead, the same letters go somewhere else (so the rules 2 path is what keeps them)', moved);

// ---- a run in progress on the day of the change: picked up where it was, it goes on by rules 2 (what the page's Continue does)
{
	const r = OLD.find((x) => x.end.team.length === 3 && Rec.count(x.acts) > 200), part = r.acts.slice(0, 2 * 120);
	const mid = Rec.replay(r.seed, r.campaign, part);
	let Q = mid.R, acts = part, n = 0; const rr = lcg(77); const sizes = [];
	while (Q.phase !== 'won' && Q.phase !== 'lost' && n < 4000) {
		const was = !!Q.combat, alive = Q.team.filter((m) => m.hp > 0).length, b = chooseRun(Q, Run.legalRun, rr);
		acts += Rec.encode(Q, b); Q = Run.actRun(Q, b); n++;
		if (Q.combat && !was && Q.combat.kind === 'normal') sizes.push([alive, Q.fight.foes.length]);
	}
	const again = Rec.replay(r.seed, r.campaign, acts);
	A(mid.done && mid.R.rev === 2 && Q.rev === 2 && Rec.rulesOf(acts) === 2 && n > 20 && again.done && same(digest(again.R), digest(Q)), 'a run of rules 2 picked up in its middle goes on, and is recorded and replayed, by rules 2', { n, rev: Q.rev });
	A(sizes.length >= 3 && sizes.some(([al, f]) => f < al) && sizes.every(([, f]) => f <= 2), 'its wild fights are still the old ones: one Pokemon, sometimes two, even against a larger team', sizes.slice(0, 8));
}

// ---- rules 3: the group matches the team
/** Play a run with the plain player; at each fight's start note { type, alive, foes: [{ rank, level, hp, full }] }. */
function fights(seed, campaign, rev, max = 5000) {
	let Q = Run.newRun({ seed, rev, ...(campaign ? { campaign } : {}) }); const r = lcg(seed * 7919 + 1), seen = []; let n = 0, inFight = false;
	while (Q.phase !== 'won' && Q.phase !== 'lost' && n < max) {
		const a = chooseRun(Q, Run.legalRun, r), before = Q.team.filter((m) => m.hp > 0).length;
		Q = Run.actRun(Q, a); n++;
		if (Q.combat && !inFight) seen.push({ type: (Q.node && Q.node.type) || (Q.fight && Q.fight.type) || '?', kind: Q.combat.kind, alive: before, foes: Q.combat.units.filter((u) => u.side === 'foe').map((u, i) => ({ rank: u.rank, level: Q.fight.foes[i].level, hp: u.maxHp, full: hpFor(Q.fight.foes[i].level, u.rank) })) });
		inFight = !!Q.combat;
	}
	return seen;
}
const all3 = [], all2 = [];
for (let s = 1; s <= 14; s++) { all3.push(...fights(s, s % 4 === 0 ? 'kanto' : '', 3)); all2.push(...fights(s, s % 4 === 0 ? 'kanto' : '', 2)); }
const want = (f) => Math.max(1, Math.min(3, f.alive));
A(all3.length > 150 && [1, 2, 3].every((k) => all3.filter((f) => f.alive === k).length >= 10), 'the plain player meets many fights with one, two and three Pokemon standing', [1, 2, 3].map((k) => all3.filter((f) => f.alive === k).length));
A(all3.every((f) => f.foes.length >= want(f)), 'rules 3: no fight has fewer enemies than you have Pokemon able to fight', all3.filter((f) => f.foes.length < want(f)).slice(0, 3));
const wild3 = all3.filter((f) => f.kind === 'normal');
A(wild3.length > 80 && wild3.every((f) => f.foes.length === want(f)) && [1, 2, 3].every((k) => wild3.some((f) => f.foes.length === k)), 'a wild fight has exactly as many: one, two or three', wild3.filter((f) => f.foes.length !== want(f)).slice(0, 3));
A(all3.every((f) => f.foes.length <= 3), 'and never more than three');
const el3 = all3.filter((f) => f.kind === 'elite' && f.alive === 3);
A(el3.length >= 3 && el3.every((f) => f.foes.length === 3 && f.foes.some((x) => x.rank === 'elite')), 'an elite fight against a team of three is a group of three with an elite in it', el3.length);
const boss3 = all3.filter((f) => f.kind === 'boss' && f.alive === 3);
A(boss3.length >= 2 && boss3.every((f) => f.foes.length === 3 && f.foes[0].rank === 'boss'), 'a Gym Leader meets a team of three with three, the ace first', boss3.length);
// (the ones added have 70% of their rank's health; the fight's own enemies have all of theirs)
const lead = all3.map((f) => f.foes[0]), added = wild3.filter((f) => f.foes.length > 1).flatMap((f) => f.foes.slice(1));
A(lead.every((x) => x.hp === x.full) && added.length > 40 && added.every((x) => x.hp === Math.max(1, Math.round(x.full * Run.GROUP.follower))) && Run.GROUP.follower === 0.7, 'the enemies added to make up the number have 70% of their rank\'s health; the first has all of its own', added.filter((x) => x.hp !== Math.round(x.full * 0.7)).slice(0, 3));
A(wild3.filter((f) => f.foes.length > 1).every((f) => f.foes.slice(1).every((x) => x.level === Math.max(1, f.foes[0].level - 1))), 'and stand one level under the first');
// ---- rules 2 are as they were: a team of three mostly meets one
const wild2 = all2.filter((f) => f.kind === 'normal' && f.alive === 3);
A(wild2.length > 20 && wild2.every((f) => f.foes.length <= 2) && wild2.filter((f) => f.foes.length === 1).length > wild2.length / 2 && all2.every((f) => f.foes.every((x) => x.hp === x.full)), 'rules 2 are as they were: a team of three mostly meets one wild Pokemon, at most two, all at full health', [wild2.length, wild2.filter((f) => f.foes.length === 1).length]);
// ---- the same run twice is the same run
A(same(fights(5, '', 3, 400), fights(5, '', 3, 400)), 'the same seed under the same rules is the same run');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
