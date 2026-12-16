// tools/pokespire/record_rules.mjs — records eight runs under the CURRENT rules, BEFORE a rules revision.
//
//   node tools/pokespire/record_rules.mjs
//
// It writes overworld/tests/pokespire_rules<N>_records.json (N = the rules now in force): each run's seed, campaign,
// level, the record of its actions and how it ended. After the revision the same records must play to the same end
// (pokespire_spire2_test.mjs). Run it first; then change the rules. It refuses to overwrite a file that is there.
import fs from 'fs';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { chooseRun } from '../../pokespire/js/autoplay.js';
const N = Run.RUN_REV, out = new URL(`../../overworld/tests/pokespire_rules${N}_records.json`, import.meta.url);
if (fs.existsSync(out)) { console.error(`pokespire_rules${N}_records.json is there already: the rules were recorded`); process.exit(1); }
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
const runs = [];
for (const [tag, campaign, level] of [['a1', '', 0], ['b2', '', 0], ['c3', 'kanto', 0], ['d4', 'johto', 0], ['e5', '', 3], ['f6', 'paldea', 0], ['g7', '', 12], ['h8', '', 20]]) {
	const seed = `r${N}-${tag}`;
	let Q = Rec.startRun(seed, campaign, N, level), acts = Rec.head(N, level), n = 0; const r = lcg(Rec.seedNum(seed));
	while (Q.phase !== 'won' && Q.phase !== 'lost' && n++ < 4000) { const a = chooseRun(Q, Run.legalRun, r); acts += Rec.encode(Q, a); Q = Run.actRun(Q, a); }
	runs.push({ seed, campaign, level, acts, end: digest(Q) });
	console.log(seed, campaign || '-', 'level', level, acts.length / 2, 'actions', Q.phase, 'map', Q.act + 1, 'floor', Q.floor);
}
fs.writeFileSync(out, JSON.stringify(runs, null, '\t') + '\n');
