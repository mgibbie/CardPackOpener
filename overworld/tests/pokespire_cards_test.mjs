// pokespire_cards_test.mjs — POKESPIRE'S CARDS (owner, 2026-12-12: "We should make a card for every Pokémon move & ability before we
// start developing the game more"; "Use the data from my actual game"). Plans/POKESPIRE_PLAN.md, tools/pokespire/CURATING.md.
//   - every move of the game (overworld/data/moves_battle.json) and every ability (species_abilities.json) has a card
//   - the owner's scale: 3 energy a turn, Tackle 1 energy for 6 (the same whoever uses it), costs 0 to 3, damage by power
//   - cards always hit, PP is never shown; an ability is an innate Power
//   - pokespire/js/cards.js is what the generator makes (tools/pokespire_gen_cards.mjs)
//   node overworld/tests/pokespire_cards_test.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
try {
	const before = fs.readFileSync('pokespire/js/cards.js', 'utf8');
	execFileSync(process.execPath, ['tools/pokespire_gen_cards.mjs'], { stdio: 'pipe' });
	const after = fs.readFileSync('pokespire/js/cards.js', 'utf8');
	A(before.replace(/\r\n/g, '\n') === after.replace(/\r\n/g, '\n'), 'pokespire/js/cards.js is what tools/pokespire_gen_cards.mjs makes (run it after changing a card)');
	const { MOVE_CARDS, ABILITY_CARDS } = await import('../../pokespire/js/cards.js?' + Date.now());
	const MOVES = JSON.parse(fs.readFileSync('overworld/data/moves_battle.json', 'utf8')), AB = JSON.parse(fs.readFileSync('overworld/data/species_abilities.json', 'utf8'));
	const mv = new Map(MOVE_CARDS.map((c) => [c.id, c])), ab = new Map(ABILITY_CARDS.map((c) => [c.id, c]));
	const noMove = Object.keys(MOVES).filter((k) => !mv.has(k)), noAb = Object.keys(AB._names || {}).filter((k) => !ab.has(k));
	A(noMove.length === 0, `every one of the game's ${Object.keys(MOVES).length} moves has a card`, noMove.slice(0, 20));
	A(noAb.length === 0, `every one of the game's ${Object.keys(AB._names || {}).length} abilities has a card`, noAb.slice(0, 20));
	const c = (id) => mv.get(id) || {};
	A(c('tackle').cost === 1 && c('tackle').fx[0].n === 6 && c('tackle').kind === 'attack', 'Tackle: an Attack, 1 energy for 6 damage (the owner\'s scale)', c('tackle'));
	A(c('thunderbolt').cost === 2 && c('thunderbolt').fx[0].n === 15, 'Thunderbolt: 2 energy for 15', c('thunderbolt'));
	A(c('hyperbeam').cost === 3 && Math.abs(c('hyperbeam').fx[0].n - 30) <= 3, 'Hyper Beam: 3 energy for about 30', c('hyperbeam').fx);
	A(c('quickattack').cost === 0, 'a priority move of little power costs 0 (Quick Attack)', c('quickattack'));
	A(c('earthquake').target === 'allEnemies', 'a spread move hits ALL enemies (Earthquake)', c('earthquake'));
	A(c('swordsdance').kind === 'skill' && c('swordsdance').fx.some((f) => f.op === 'gain' && f.cond === 'strength' && f.n === 2), 'a stat move is a Skill that gains the matching condition (Swords Dance: 2 Strength)', c('swordsdance'));
	const all = [...MOVE_CARDS, ...ABILITY_CARDS];
	A(MOVE_CARDS.every((k) => Number.isInteger(k.cost) && k.cost >= 0 && k.cost <= 3 && ['attack', 'skill', 'power'].includes(k.kind) && typeof k.text === 'string' && k.text.length > 3), 'every move card has a cost of 0 to 3, a kind and words', MOVE_CARDS.filter((k) => !(Number.isInteger(k.cost) && k.cost >= 0 && k.cost <= 3 && ['attack', 'skill', 'power'].includes(k.kind) && k.text)).map((k) => k.id).slice(0, 10));
	A(ABILITY_CARDS.every((k) => k.kind === 'power' && k.innate === true && typeof k.text === 'string' && k.text.length > 3), 'every ability card is an innate Power with words (the owner: its own ability starts every combat in play)');
	A(!all.some((k) => /\bPP\b|power points/i.test(k.text)), 'no card speaks of PP (the owner: "don\'t even show it")', all.filter((k) => /\bPP\b/.test(k.text)).map((k) => k.id));
	A(!MOVE_CARDS.some((k) => /accuracy|\bmiss(es)?\b|chance to hit/i.test(k.text)), 'no card can miss (the owner: cards always hit)', MOVE_CARDS.filter((k) => /accuracy|\bmiss/i.test(k.text)).map((k) => k.id));
	A(!MOVE_CARDS.some((k) => /user's (attack|sp\. ?atk|stat)/i.test(k.text)), 'no card scales with its user\'s stats (a Tackle is the same whoever uses it)');
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
