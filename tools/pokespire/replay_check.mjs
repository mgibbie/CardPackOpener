// tools/pokespire/replay_check.mjs — do the recorded runs still play to the same end? A quick check while changing the
// engine (the tests do the same, slower): node tools/pokespire/replay_check.mjs [first rules number, default 15]
import fs from 'fs';
import * as Rec from '../../pokespire/js/record.js';
const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
let bad = 0, n = 0;
for (let v = +(process.argv[2] || 15); v < 99; v++) {
	const f = new URL(`../../overworld/tests/pokespire_rules${v}_records.json`, import.meta.url);
	if (!fs.existsSync(f)) break;
	for (const r of JSON.parse(fs.readFileSync(f, 'utf8'))) { n++; const o = Rec.replay(r.seed, r.campaign, r.acts); if (!(o && o.done && JSON.stringify(digest(o.R)) === JSON.stringify(r.end))) { bad++; console.log('DIVERGES', r.seed, 'at action', o ? o.n : null); } }
}
console.log(bad ? `BAD: ${bad} of ${n} runs no longer play to their end` : `all ${n} recorded runs play to the same end`);
process.exit(bad ? 1 : 0);
