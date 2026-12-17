// Pokespire: AN EQUIVALENT OF EVERY CARD AND RELIC OF THE SECOND GAME (Plans/POKESPIRE_SPIRE2_PLAN.md; owner,
// 2026-12-16: "now lets go to slay the spire 2 for new cards and relics. make an equivalent for our game for every one
// that is missing/any that havent been adapted to our game yet").
//   - tools/pokespire/spire2_map.json is the card checklist (595 rows) and tools/pokespire/spire2_relics.json the relic
//     checklist (298 rows), written from a written source this time;
//   - a row with the name (and, for a card, the kind) of a row of the FIRST game's checklist takes that row's answer
//     and says so ('first'): what was made for the first game answers it;
//   - every answer given names a real card, move, key item or held item of Pokespire, of the right kind;
//   - the sets that are DONE have no row unanswered, and the number still unanswered may only go down.
// Each batch adds its own checks of what its cards do. Node only.
//
//   node overworld/tests/pokespire_spire2_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { CARD } from '../../pokespire/js/combat.js';
import { KEY } from '../../pokespire/js/relics.js';
import { ITEM } from '../../pokespire/js/items.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, '../../tools/pokespire/' + f), 'utf8')).rows;
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const count = (a, f) => a.reduce((o, x) => { const k = f(x); o[k] = (o[k] || 0) + 1; return o; }, {});

// ================================================================= the card checklist
const MAP = read('spire2_map.json'), FIRST = read('spire_map.json');
/** The sets that are finished: none of their rows may be unanswered. (A batch adds its set here.) */
const DONE = [];
/** How many rows had no answer when this was last counted. It may only go down. */
const TODO_AT_MOST = 403;
A(MAP.length === 595 && same(count(MAP, (r) => r[0]), { red: 90, green: 91, blue: 91, regent: 91, necro: 91, colorless: 65, event: 28, token: 14, quest: 4, status: 12, curse: 18 }), 'the checklist has a row for each of that game\'s 595 cards: 90 or 91 for each of its five characters, 65 colorless, 28 from events, 14 made by other cards, 4 quests, 12 status cards, 18 curses', count(MAP, (r) => r[0]));
A(MAP.every((r) => r.length === 9 && typeof r[1] === 'string' && r[1].length > 1 && 'ASPCTQ'.includes(r[2]) && (Number.isInteger(r[3]) || r[3] === 'X' || r[3] === '-') && 'BCURNEKQS'.includes(r[4]) && r[5].length > 5 && typeof r[6] === 'string' && (r[7] === null || /^(move|card):[a-z0-9-]+$/.test(r[7])) && (r[8] === '' || r[8] === 'first')), 'every row is [set, name, kind, cost, rarity, what it does, what it does upgraded, answer, how]', MAP.filter((r) => r.length !== 9 || r[5].length <= 5).map((r) => r[1]).slice(0, 5));
A(new Set(MAP.map((r) => r[0] + ':' + norm(r[1]))).size === MAP.length, 'no card is listed twice in a set');
const answerOf = (r) => (r[7] ? CARD.get(r[7].split(':')[1]) || null : null);
const dangling = MAP.filter((r) => r[7] && !(answerOf(r) && (r[7].startsWith('move:') ? !['spire', 'spire2'].includes(answerOf(r).set) : ['spire', 'spire2'].includes(answerOf(r).set))));
A(dangling.length === 0, 'every answer names a real card: "move:" one of the game\'s own moves, "card:" one of the Spire sets', dangling.map((r) => r[1] + ' > ' + r[7]));
const KIND = { A: 'attack', S: 'skill', P: 'power', T: 'status', C: 'curse' };
const wrongKind = MAP.filter((r) => answerOf(r) && KIND[r[2]] && answerOf(r).kind !== KIND[r[2]]);
A(wrongKind.length === 0, 'an attack is answered by an attack, a skill by a skill, a power by a power, a curse by a curse', wrongKind.map((r) => [r[1], r[2], answerOf(r).kind]));
// (a row carried over from the first game: that game's row of the same name and kind, and its answer)
const firstBy = new Map(FIRST.map((r) => [norm(r[1]), r]));
const carried = MAP.filter((r) => r[8] === 'first');
A(carried.length === 192 && carried.every((r) => { const f = firstBy.get(norm(r[1])); return f && f[2] === r[2] && f[6] === r[7]; }), `${carried.length} rows have the name and kind of a row of the first game's checklist and take its answer`, carried.filter((r) => { const f = firstBy.get(norm(r[1])); return !(f && f[2] === r[2] && f[6] === r[7]); }).map((r) => r[1]));
A(MAP.filter((r) => r[8] !== 'first' && r[7] && r[7].startsWith('card:')).every((r) => r[3] === '-' || answerOf(r).cost === r[3]), 'a card made for THIS list costs what the card it answers costs', MAP.filter((r) => r[8] !== 'first' && r[7] && r[7].startsWith('card:') && r[3] !== '-' && answerOf(r).cost !== r[3]).map((r) => [r[1], r[3], answerOf(r).cost]));
const open = MAP.filter((r) => !r[7]);
A(DONE.every((s) => !open.some((r) => r[0] === s)), `the sets that are done (${DONE.join(', ') || 'none yet'}) have no row unanswered`, open.filter((r) => DONE.includes(r[0])).map((r) => r[1]));
A(open.length <= TODO_AT_MOST, `${MAP.length - open.length} of ${MAP.length} card rows are answered; the ${open.length} still open may only go down (it was ${TODO_AT_MOST})`, [open.length, count(open, (r) => r[0])]);

// ================================================================= the relic checklist
const RMAP = read('spire2_relics.json'), RFIRST = read('spire_relics.json');
const RDONE = [];
const RTODO_AT_MOST = 197;
A(RMAP.length === 298 && same(count(RMAP, (r) => r[0]), { starter: 10, common: 30, uncommon: 40, rare: 50, shop: 30, event: 35, ancient: 102, none: 1 }), 'the relic checklist has a row for each of that game\'s 298 relics: 10 starter, 30 common, 40 uncommon, 50 rare, 30 from the shop, 35 from events, 102 from its Ancients, and 1 more', count(RMAP, (r) => r[0]));
A(RMAP.every((r) => r.length === 6 && typeof r[1] === 'string' && ['', 'red', 'green', 'blue', 'regent', 'necro'].includes(r[2]) && r[3].length > 5 && (r[4] === null || /^(key|item):[a-z0-9-]+$/.test(r[4])) && (r[5] === '' || r[5] === 'first')), 'every row is [tier, name, whose, what it does, answer, how]');
A(new Set(RMAP.map((r) => r[1])).size === RMAP.length, 'no relic is listed twice (a name ending in ??? is the weaker copy of a relic, from one event: a row of its own)');
const rAnswer = (r) => (!r[4] ? null : r[4].startsWith('key:') ? KEY.get(r[4].slice(4)) || null : ITEM.get(r[4].slice(5)) || null);
A(RMAP.filter((r) => r[4] && !rAnswer(r)).length === 0, 'every answer names a real key item or held item', RMAP.filter((r) => r[4] && !rAnswer(r)).map((r) => r[1] + ' > ' + r[4]));
const rFirstBy = new Map(RFIRST.map((r) => [norm(r[1]), r]));
const rCarried = RMAP.filter((r) => r[5] === 'first');
A(rCarried.length === 101 && rCarried.every((r) => { const f = rFirstBy.get(norm(r[1])); return f && f[4] === r[4]; }), `${rCarried.length} rows have the name of a row of the first game's relic checklist and take its answer`);
const rOpen = RMAP.filter((r) => !r[4]);
A(RDONE.every((s) => !rOpen.some((r) => r[0] === s)), `the tiers that are done (${RDONE.join(', ') || 'none yet'}) have no row unanswered`);
A(rOpen.length <= RTODO_AT_MOST, `${RMAP.length - rOpen.length} of ${RMAP.length} relic rows are answered; the ${rOpen.length} still open may only go down (it was ${RTODO_AT_MOST})`, [rOpen.length, count(rOpen, (r) => r[0])]);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
