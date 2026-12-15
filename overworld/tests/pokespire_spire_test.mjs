// Pokespire, S5: AN EQUIVALENT OF EVERY CARD (Plans/POKESPIRE_SPIRE_PLAN.md; owner, 2026-12-15: "some equivalent of
// every slay the spire card ... you can use the items & the moves from pocket enhanced to add this content").
//   - tools/pokespire/spire_map.json is the checklist: 367 rows, one for each card of that game; every answer given
//     names a real card of Pokespire of the same kind and cost; the sets that are DONE have no row unanswered, and
//     the number still unanswered may only go down;
//   - the Spire set (pokespire/js/spirecards.js): Trainer cards any Pokemon may add, attacks learned by type, status
//     cards; every name is one of Pocket Enhanced's and none is a name of that game or of one of the game's own moves;
//   - each card of batch 1 does in a fight what its words say;
//   - rules 5: a run is offered Trainer cards, and new attacks of the Pokemon's own type only; rules 4 never are.
// Node only.
//
//   node overworld/tests/pokespire_spire_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as Run from '../../pokespire/js/run.js';
import { CARD, newCombat, act, legal, view } from '../../pokespire/js/combat.js';
import { SPIRE_CARDS, SPIRE_OFFERED, SPIRE_ODDS } from '../../pokespire/js/spirecards.js';
import { SPECIES } from '../../pokespire/js/species.js';
import { MOVE_CARDS } from '../../pokespire/js/cards.js';
import { makeYou, makeFoe } from '../../pokespire/js/monsters.js';
import { cardHTML } from '../../pokespire/js/cardart.js';
import { chooseRun } from '../../pokespire/js/autoplay.js';
import { CARDS as POCKET } from '../../pocketenhanced/js/data/cards.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
const throws = (fn) => { try { fn(); return false; } catch { return true; } };

// ================================================================= the checklist
const MAP = JSON.parse(fs.readFileSync(path.join(HERE, '../../tools/pokespire/spire_map.json'), 'utf8')).rows;
/** The sets that are finished: none of their rows may be unanswered. (A batch adds its set here.) */
const DONE = ['red', 'green', 'blue', 'purple', 'colorless', 'special', 'status', 'curse'];
/** How many rows had no answer when this was last counted. It may only go down. */
const TODO_AT_MOST = 0;
const bySet = {}; for (const r of MAP) bySet[r[0]] = (bySet[r[0]] || 0) + 1;
A(MAP.length === 367 && same(bySet, { red: 75, green: 75, blue: 75, purple: 75, colorless: 35, special: 13, status: 5, curse: 14 }), 'the checklist has a row for each of that game\'s 367 cards: 75 for each of its four characters, 35 colorless, 13 special, 5 status cards, 14 curses', bySet);
A(MAP.every((r) => r.length === 7 && typeof r[1] === 'string' && 'ASPCT'.includes(r[2]) && (Number.isInteger(r[3]) || r[3] === 'X' || r[3] === '-') && 'BCURS'.includes(r[4]) && r[5].length > 5 && (r[6] === null || /^(move|card):[a-z0-9-]+$/.test(r[6]))), 'every row is whole: its set, name, kind, cost, rarity, what it does, and its answer or none yet');
const answerOf = (r) => (r[6] ? CARD.get(r[6].split(':')[1]) || null : null);
const dangling = MAP.filter((r) => r[6] && !(answerOf(r) && (r[6].startsWith('move:') ? answerOf(r).set !== 'spire' : answerOf(r).set === 'spire')));
A(dangling.length === 0, 'every answer names a real card: "move:" one of the game\'s own moves, "card:" one of the Spire set', dangling.map((r) => r[1] + ' > ' + r[6]));
const KIND = { A: 'attack', S: 'skill', P: 'power', T: 'status', C: 'curse' };
const wrongKind = MAP.filter((r) => answerOf(r) && answerOf(r).kind !== KIND[r[2]]);
A(wrongKind.length === 0, 'an attack is answered by an attack, a skill by a skill, a power by a power', wrongKind.map((r) => r[1]));
const wrongCost = MAP.filter((r) => answerOf(r) && r[6].startsWith('card:') && r[3] !== '-' && answerOf(r).cost !== r[3]);
A(wrongCost.length === 0, 'a card of the Spire set costs what the card it answers costs', wrongCost.map((r) => [r[1], r[3], answerOf(r).cost]));
const open = MAP.filter((r) => !r[6]);
A(DONE.every((s) => !open.some((r) => r[0] === s)), `the sets that are done (${DONE.join(', ')}) have no row unanswered`, open.filter((r) => DONE.includes(r[0])).map((r) => r[1]));
A(open.length <= TODO_AT_MOST, `${MAP.length - open.length} of ${MAP.length} rows are answered; the ${open.length} still open may only go down (it was ${TODO_AT_MOST})`, open.length);
const used = new Set(MAP.filter((r) => r[6] && r[6].startsWith('card:')).map((r) => r[6].slice(5)));
// (three are the options of one "choose one" card, which that game has as options too, not as cards of its list)
const OPTIONS = ['tr-protein', 'tr-iron', 'tr-nugget'];
A(SPIRE_CARDS.every((c) => used.has(c.id) || OPTIONS.includes(c.id)), 'every card of the Spire set is the answer to a row (none is there for nothing)', SPIRE_CARDS.filter((c) => !used.has(c.id) && !OPTIONS.includes(c.id)).map((c) => c.id));

// ================================================================= the set
const TYPES18 = ['Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'];
const trainers = SPIRE_CARDS.filter((c) => c.trainer), attacks = SPIRE_CARDS.filter((c) => c.kind === 'attack'), junk = SPIRE_CARDS.filter((c) => c.kind === 'status'), curses = SPIRE_CARDS.filter((c) => c.kind === 'curse');
const b1 = SPIRE_CARDS.filter((c) => !c.since), b2 = SPIRE_CARDS.filter((c) => c.since === 6);
A(b1.length === 72 && b1.filter((c) => c.trainer).length === 42 && b1.filter((c) => c.kind === 'attack').length === 25 && junk.length === 5 && new Set(SPIRE_CARDS.map((c) => c.id)).size === SPIRE_CARDS.length, 'batch 1: 42 Trainer cards, 25 attacks and the 5 status cards', [trainers.length, attacks.length, junk.length]);
A(b2.length === 70 && b2.filter((c) => c.trainer).length === 45 && b2.filter((c) => c.kind === 'attack').length === 25 && SPIRE_CARDS.every((c) => !c.since || [6, 7, 8, 9].includes(c.since)), 'batch 2 (from rules 6): 45 Trainer cards and 25 attacks, one of them the Sting that other cards make', [b2.length]);
const b3 = SPIRE_CARDS.filter((c) => c.since === 7);
A(b3.length === 73 && b3.filter((c) => c.trainer).length === 50 && b3.filter((c) => c.kind === 'attack').length === 23, 'batch 3 (from rules 7): 50 Trainer cards and 23 attacks', [b3.length]);
const b5 = SPIRE_CARDS.filter((c) => c.since === 9);
A(b5.length === 50 && b5.filter((c) => c.trainer).length === 30 && b5.filter((c) => c.kind === 'attack').length === 6 && curses.length === 14 && b5.filter((c) => c.kind === 'curse').length === 14, 'batch 5 (from rules 9): 30 Trainer cards, 6 attacks and the 14 curses', [b5.length]);
A(SPIRE_CARDS.length === 349 && trainers.length + attacks.length + junk.length + curses.length === 349, 'the whole set: 349 cards');
const b4 = SPIRE_CARDS.filter((c) => c.since === 8);
A(b4.length === 84 && b4.filter((c) => c.trainer).length === 55 && b4.filter((c) => c.kind === 'attack').length === 29 && b4.filter((c) => c.r === 'S').length === 11, 'batch 4 (from rules 8): 55 Trainer cards and 29 attacks, 11 of the 84 being cards that other cards make', [b4.length]);
A(trainers.every((c) => /^tr-/.test(c.id) && (c.kind === 'skill' || c.kind === 'power') && 'CURS'.includes(c.r)) && attacks.every((c) => /^sx-/.test(c.id) && TYPES18.includes(c.type) && !c.trainer && 'CURS'.includes(c.r)) && junk.every((c) => /^st-/.test(c.id) && c.r === 'S') && CARD.get('sx-sting').r === 'S', 'a Trainer card is a Skill or a Power for anyone; an attack has a type; a status card is never offered');
const norm = (s) => String(s).toLowerCase().replace(/é/g, 'e').replace(/[^a-z0-9]/g, '');
// (owner, 2026-12-15: past Pocket Enhanced's names, a Trainer card may bear the name of an item of the overworld game)
const bagSrc = fs.readFileSync(path.join(HERE, '../bag.js'), 'utf8');
const gameItem = new Set([...bagSrc.slice(bagSrc.indexOf('export const ITEMS = {')).matchAll(/^\t[a-z0-9_]+:\s*\{\s*name:\s*'([^']+)'/gm)].map((m) => norm(m[1])));
const pocketTool = new Set(POCKET.filter((c) => c.kind === 'tool').map((c) => norm(c.name)));
const pocketTrainer = new Set(POCKET.filter((c) => ['item', 'supporter', 'stadium', 'tool'].includes(c.kind)).map((c) => norm(c.name)));
const pocketAttack = new Set(POCKET.filter((c) => c.kind === 'pokemon').flatMap((c) => (c.attacks || []).map((a) => norm(a.name))));
A(gameItem.size > 300 && trainers.every((c) => pocketTrainer.has(norm(c.name)) || gameItem.has(norm(c.name))), 'every Trainer card is named after a Trainer card of Pocket Enhanced, or after an item of the overworld game', trainers.filter((c) => !pocketTrainer.has(norm(c.name)) && !gameItem.has(norm(c.name))).map((c) => c.name));
A(trainers.every((c) => !pocketTool.has(norm(c.name))) && trainers.filter((c) => !c.since || c.since < 8).every((c) => pocketTrainer.has(norm(c.name))), 'none is named after a Pocket Enhanced Tool (the owner keeps those for relics), and the first three batches use Pocket Enhanced names only', trainers.filter((c) => pocketTool.has(norm(c.name))).map((c) => c.name));
A(attacks.every((c) => pocketAttack.has(norm(c.name))), 'every new attack is named after an attack of Pocket Enhanced', attacks.filter((c) => !pocketAttack.has(norm(c.name))).map((c) => c.name));
const theirs = new Set(MAP.map((r) => norm(r[1]))), moves = new Set(MOVE_CARDS.map((c) => norm(c.name)));
A(SPIRE_CARDS.every((c) => !theirs.has(norm(c.name))), 'no card bears a name of that game', SPIRE_CARDS.filter((c) => theirs.has(norm(c.name))).map((c) => c.name));
A(SPIRE_CARDS.every((c) => !moves.has(norm(c.name))) && new Set(SPIRE_CARDS.map((c) => c.name)).size === SPIRE_CARDS.length, 'nor the name of one of the game\'s own moves, and no two share a name');
A(SPIRE_CARDS.every((c) => c.text && c.text.length > 4 && c.from === 'spire' && c.set === 'spire'), 'each has its words');
const ups = SPIRE_CARDS.filter((c) => c.kind !== 'power' && c.kind !== 'curse').map((c) => [c, CARD.get(c.id + '+')]);
A(ups.every(([c, u]) => u && u.up && u.cost === c.cost && u.text !== c.text && u.id === c.id) && SPIRE_CARDS.filter((c) => c.kind === 'power' || c.kind === 'curse').every((c) => !CARD.has(c.id + '+')), 'every Skill, attack and status card of the set has an upgraded form that costs the same; a Power has none, nor a curse');
A(curses.every((c) => /^cu-/.test(c.id) && c.r === 'S' && gameItem.has(norm(c.name)) && (c.unplayable || c.id === 'cu-goldteeth')) && curses.filter((c) => c.stuck).length === 3, 'a curse is never offered, cannot be played (but for one), and is named after a thing of the overworld game; three cannot be removed');
A(CARD.get('tr-barry+').text === 'Gain 4 Strength. At the end of your turn, lose 4 Strength.' && CARD.get('sx-searingflame+').text === 'Deal 20 damage.' && CARD.get('tr-blue+').text === 'Gain 11 Block. Draw 1 card.', 'a card whose upgrade the rule would get wrong carries its own (Barry: 4 and 4, not 3 and 2)');
A(/>Trainer</.test(cardHTML(CARD.get('tr-blue'))) && !/>Trainer</.test(cardHTML(CARD.get('sx-pierce'))) && />Bug</.test(cardHTML(CARD.get('sx-pierce'))), 'drawn, a Trainer card says "Trainer" where a move says its type');

// ================================================================= in a fight
const T = (id, o) => CARD.set(id, { id, name: id, type: 'Normal', kind: 'skill', cost: 0, target: 'self', fx: [], cat: 'Status', tags: [], text: id, ...o });
T('t:zero', {}); T('t:hit', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 0, fx: [{ op: 'dmg', n: 6 }] }); T('t:block', { fx: [{ op: 'block', n: 5 }] }); T('t:ex', { exhaust: true });
T('t:foehit', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 6 }] });
T('t:vuln', { target: 'enemy', fx: [{ op: 'apply', cond: 'vulnerable', n: 2, to: 'target' }] });
T('t:str', { fx: [{ op: 'gain', cond: 'strength', n: 2 }] });
T('t:energy', { fx: [{ op: 'energy', n: 9 }] });
const fight = (deck, o = {}) => newCombat({ seed: o.seed || 7, kind: 'normal', rules: o.rules == null ? Run.RUN_REV : o.rules, you: [{ ...makeYou('bulbasaur', 10, { deck, hp: o.hp }), ability: null }], foe: [...Array(o.foes || 1)].map((_, i) => ({ ...makeFoe(o.foe || 'snorlax', 10, 'normal', 5 + i, { maxHp: o.foeHp || 300 }), ability: null, deck: Array(8).fill(o.foeCard || 't:zero') })) });
const me = (S) => view(S).units.find((u) => u.side === 'you'), foe = (S, i = 0) => view(S).units.filter((u) => u.side === 'foe')[i];
const raw = (S) => S.units.find((u) => u.side === 'you');
/** A fight whose first hand is exactly these cards (innate copies of them), over a deck of filler. */
const withHand = (ids, filler = 't:zero', o = {}) => { const made = ids.map((id, i) => { const key = 'h' + i + ':' + id; const c = CARD.get(id); CARD.set(key, { ...c, id: key, innate: true, fx: (c.fx || []).map((f) => (f.op === 'addCard' && f.id === id ? { ...f, id: key } : f)) }); return key; }); return fight([...made, ...Array(o.fill == null ? 8 : o.fill).fill(filler)], o); };
const P = (S, name, tgt) => { const h = me(S).hand.find((c) => c.id.replace(/^h\d+:/, '') === name); if (!h) throw new Error('not in hand: ' + name); const L = legal(S).filter((x) => x.t === 'play' && x.h === h.h), a = L.find((x) => !tgt || x.tgt === tgt) || L.find((x) => !x.tgt); if (!a) throw new Error('cannot play ' + name + ': ' + h.why); return act(S, a); };
const end = (S) => act(S, { t: 'end' });
const pickK = (S, k) => act(S, legal(S).find((a) => a.t === 'pick' && a.k === k));
const whyOf = (S, name) => me(S).hand.find((c) => c.id.replace(/^h\d+:/, '') === name).why;
const dealt = (S, name, i = 0) => { const h0 = foe(S, i).hp; const N = P(S, name, foe(S, i).uid); return [h0 - foe(N, i).hp, N]; };

// ---- attacks
{
	let S = withHand(['t:block', 't:block', 'sx-guardpress']); S = P(S, 't:block'); S = P(S, 't:block');
	A(dealt(S, 'sx-guardpress')[0] === 10, 'Guard Press deals damage equal to your Block (10 Block, 10 damage)');
	let C = withHand(['sx-confront', 't:hit', 't:zero'], 't:hit');
	A(/only with a hand of attacks/.test(whyOf(C, 'sx-confront')), 'Confront can\'t be played while another card in the hand is not an Attack', whyOf(C, 'sx-confront'));
	C = P(C, 't:zero');
	A(!whyOf(C, 'sx-confront') && dealt(C, 'sx-confront')[0] === 21, 'and deals its 14 once it can (21 here: it is a Fighting attack, the enemy a Normal-type)');
	const plain = dealt(withHand(['sx-heavyimpact']), 'sx-heavyimpact')[0];
	let H = withHand(['t:str', 'sx-heavyimpact']); H = P(H, 't:str');
	A(plain === 14 && dealt(H, 'sx-heavyimpact')[0] === 14 + 6, 'Heavy Impact counts Strength 3 times (2 Strength: +6)', [plain]);
	let W = withHand(['sx-wildtackle']); W = P(W, 'sx-wildtackle', foe(W).uid);
	A(raw(W).discard.filter((x) => /sx-wildtackle/.test(x.id)).length === 2, 'Wild Tackle adds a copy of itself to the discard pile');
	let I = withHand(['sx-hammerin']); const [d, I2] = dealt(I, 'sx-hammerin');
	A(d === 5 && me(I2).block === 5, 'Hammer In: 5 Block and 5 damage');
	const g = dealt(withHand(['sx-groupbeatdown'], 'tackle', { fill: 5 }), 'sx-groupbeatdown')[0];
	A(g === 6 + 2 * 5, 'Group Beatdown: 6, +2 for each plain 1-cost Attack in the deck (5 Tackles: 16)', g);
	let Sp = withHand(['sx-spinningattack'], 't:zero', { foes: 3 }); const hp0 = [0, 1, 2].map((i) => foe(Sp, i).hp);
	Sp = P(Sp, 'sx-spinningattack');
	A([0, 1, 2].reduce((n, i) => n + hp0[i] - foe(Sp, i).hp, 0) === 9, 'Spinning Attack: 3 damage to a random enemy, 3 times');
	let St = withHand(['sx-staticshock'], 't:zero', { foes: 2 }); St = P(St, 'sx-staticshock');
	A([0, 1].every((i) => foe(St, i).hp === 296 && foe(St, i).conds.vulnerable === 1), 'Static Shock: 4 damage and 1 Vulnerable to ALL enemies');
	let Da = withHand(['sx-dashattack', 'sx-rollingtackle']); Da = P(Da, 'sx-dashattack', foe(Da).uid); Da = P(Da, 'sx-rollingtackle', foe(Da).uid);
	A(raw(Da).draw.some((x) => x.id === 'st-bruise') && raw(Da).draw.some((x) => x.id === 'st-daze') && foe(Da).hp === 300 - 12 - 7, 'Dash Attack shuffles a Bruise into the deck, Rolling Tackle a Daze');
	let B = withHand(['sx-bloodfang', 'tr-teamrocketgrunt', 'tr-teamrocketgrunt']);
	A(me(B).hand.find((c) => /bloodfang/.test(c.id)).cost === 4 && whyOf(B, 'sx-bloodfang') === 'not enough energy', 'Blood Fang costs 4');
	B = P(B, 'tr-teamrocketgrunt'); B = P(B, 'tr-teamrocketgrunt');
	A(me(B).hand.find((c) => /bloodfang/.test(c.id)).cost === 2 && me(B).energy === 7 && dealt(B, 'sx-bloodfang')[0] === 18, 'and 1 less for each time you lost HP this combat (Team Rocket Grunt twice: 6 HP for 4 energy, Blood Fang for 2)');
	let R = withHand(['sx-ragingthunder']); R = end(R);
	A(raw(R).exhaust.some((x) => /ragingthunder/.test(x.id)), 'Raging Thunder is ethereal');
	let K = withHand(['sx-smashkick', 'sx-smashkick', 't:vuln']); const e0 = me(K).energy; K = P(K, 'sx-smashkick', foe(K).uid);
	const e1 = me(K).energy, h1 = me(K).hand.length; K = P(K, 't:vuln', foe(K).uid); K = P(K, 'sx-smashkick', foe(K).uid);
	A(e1 === e0 - 1 && me(K).energy === e1 - 1 + 1 && me(K).hand.length === h1 - 2 + 1, 'Smash Kick: against a Vulnerable target it gives its energy back and draws a card', [e0, e1, me(K).energy]);
	let In = withHand(['sx-infernoonrush']); const ih = me(In).hp; const [idmg, In2] = dealt(In, 'sx-infernoonrush');
	A(idmg === 15 && ih - me(In2).hp === 2, 'Inferno Onrush: lose 2 HP, deal 15');
	A(dealt(withHand(['sx-knucklepunch'], 't:zero', { foe: 'geodude' }), 'sx-knucklepunch')[0] === 12 && dealt(withHand(['sx-knucklepunch']), 'sx-knucklepunch')[0] === 12 && dealt(withHand(['sx-corkscrewpunch'], 't:zero', { foe: 'pidgey' }), 'sx-corkscrewpunch')[0] === 13 && dealt(withHand(['sx-corkscrewpunch']), 'sx-corkscrewpunch')[0] === 19, 'the new attacks have types: Knuckle Punch (Fighting, 2 damage 4 times) hits a Normal or Rock enemy 4 times for 3; Corkscrew Punch deals its 13 to a Normal/Flying enemy and 19 to a Normal one');
	let So = withHand(['sx-soulshot', 't:zero', 't:hit', 't:block'], 't:hit', { foe: 'machop' }); So = P(So, 'sx-soulshot', foe(So).uid);
	A(raw(So).exhaust.length === 2 && me(So).hand.length === 2 && foe(So).hp === 300 - 16, 'Soul Shot Exhausts the cards in hand that are not Attacks, then deals 16');
	let X = withHand(['sx-spinstorm'], 't:zero', { foes: 2 }); X = P(X, 'sx-spinstorm');
	A(me(X).energy === 0 && [0, 1].every((i) => foe(X, i).hp === 300 - 15), 'Spin Storm: with 3 energy, 5 damage to ALL enemies 3 times');
	let Co = withHand(['sx-combustion', 't:zero', 't:hit', 't:block']); Co = P(Co, 'sx-combustion', foe(Co).uid);
	A(foe(Co).hp === 300 - 28 && me(Co).hand.length === 0 && raw(Co).exhaust.length === 5, 'Combustion Exhausts the rest of the hand, 7 damage for each (4 cards: 28), and itself');
	let He = withHand(['sx-heatblast'], 't:zero', { foes: 2 }); He = P(He, 'sx-heatblast');
	A([0, 1].every((i) => foe(He, i).hp === 300 - 21) && raw(He).discard.some((x) => x.id === 'st-singe'), 'Heat Blast: 21 to ALL enemies, and a Singe into the discard pile');
	let Dr = withHand(['sx-spiraldrain'], 't:zero', { foes: 2, hp: 10 }); Dr = P(Dr, 'sx-spiraldrain');
	A(me(Dr).hp === 18, 'Spiral Drain heals for the damage it deals (4 to each of 2 enemies: 8)', me(Dr).hp);
	let G = withHand(['sx-gnaw'], 't:zero', { foeHp: 8 }); const m0 = me(G).maxHp; G = P(G, 'sx-gnaw', foe(G).uid);
	A(raw(G).maxHp === m0 + 3 && raw(G).maxHpAdd === 3, 'Gnaw: knocking its target out raises max HP by 3');
	let G2 = withHand(['sx-gnaw']); G2 = P(G2, 'sx-gnaw', foe(G2).uid);
	A(raw(G2).maxHp === m0 && !raw(G2).maxHpAdd, 'and not otherwise');
}
// ---- Trainer cards
{
	let S = withHand(['tr-barry', 'sx-pierce']); S = P(S, 'tr-barry');
	A(me(S).conds.strength === 2 && dealt(S, 'sx-pierce')[0] === 11, 'Barry: 2 Strength this turn');
	S = end(S);
	A(!me(S).conds.strength && !me(S).conds.flex, 'and it is gone at the end of the turn');
	let Up = withHand(['tr-barry+']); Up = P(Up, 'tr-barry+'); const s4 = me(Up).conds.strength; Up = end(Up);
	A(s4 === 4 && !me(Up).conds.strength, 'upgraded: 4, and all 4 are gone (not a Strength kept for ever)');
	let Pr = withHand(['tr-prankspinner'], 't:block', { fill: 6 }); Pr = P(Pr, 'tr-prankspinner');
	A(me(Pr).block === 5 && raw(Pr).exhaust.some((x) => x.id === 't:block') && !view(Pr).pending, 'Prank Spinner plays the top card of the deck and Exhausts it');
	let Re = withHand(['tr-professorsresearch', 'tr-blue']); const n0 = me(Re).hand.length; Re = P(Re, 'tr-professorsresearch');
	const n1 = me(Re).hand.length; Re = P(Re, 'tr-blue');
	A(n1 === n0 - 1 + 3 && me(Re).hand.length === n1 - 1 && me(Re).block === 8, 'Professor\'s Research draws 3, and no card can be drawn after it that turn (Blue gives its Block but no card)');
	Re = end(Re);
	A(me(Re).hand.length === 5, 'the next turn\'s hand is drawn as usual');
	let Bl = withHand(['tr-blaine'], 't:zero', { foes: 2 }); Bl = P(Bl, 'tr-blaine'); const bh = me(Bl).hp; Bl = end(Bl);
	A(bh - me(Bl).hp === 1 && [0, 1].every((i) => foe(Bl, i).hp === 295), 'Blaine (a Power): at the end of each turn lose 1 HP and deal 5 to ALL enemies');
	let Mo = withHand(['tr-morty', 'tr-acerola', 't:ex', 't:energy']); Mo = P(Mo, 't:energy'); Mo = P(Mo, 'tr-morty'); Mo = P(Mo, 'tr-acerola'); const mh = me(Mo).hand.length; Mo = P(Mo, 't:ex');
	A(me(Mo).hand.length === mh - 1 + 1 && me(Mo).block === 3, 'Morty and Acerola: when a card is Exhausted, draw 1 and gain 3 Block');
	let Na = withHand(['tr-nastynotice'], 't:zero', { foeCard: 't:foehit' }); const base = (() => { let N = withHand(['t:zero'], 't:zero', { foeCard: 't:foehit' }); const h = me(N).hp; N = end(N); return h - me(N).hp; })();
	Na = P(Na, 'tr-nastynotice', foe(Na).uid); const nh = me(Na).hp; Na = end(Na);
	A(foe(Na).conds.strength === -2 && nh - me(Na).hp === base - 2, `Nasty Notice: the target loses 2 Strength (its hit: ${base} > ${base - 2})`, [base, nh - me(Na).hp]);
	let Se = withHand(['tr-serena', 't:hit', 't:zero']); Se = P(Se, 'tr-serena');
	A(!view(Se).pending && me(Se).hand.filter((c) => /t:hit/.test(c.id)).length === 2, 'Serena copies an Attack in the hand (the only one: nothing is asked)');
	let Be = withHand(['t:block', 'tr-beastwall']); Be = P(Be, 't:block'); Be = P(Be, 'tr-beastwall');
	A(me(Be).block === 10, 'Beast Wall doubles Block');
	let Q = withHand(['tr-quickgrowextract', 'tr-kiawe', 't:energy', 'tr-hiker'], 't:zero', { foes: 2 });
	Q = P(Q, 't:energy'); Q = P(Q, 'tr-quickgrowextract'); Q = P(Q, 'tr-kiawe'); Q = P(Q, 'tr-hiker');
	A(me(Q).block === 15 && me(Q).hand.filter((c) => c.id === 'st-bruise').length === 2, 'Hiker: 2 Bruises into the hand, 15 Block');
	Q = end(Q); Q = end(Q); Q = end(Q);
	A(foe(Q, 0).hp < 300 && foe(Q, 0).hp % 6 === 0 && foe(Q, 0).hp === foe(Q, 1).hp, 'Kiawe: each status card drawn after that deals 6 to ALL enemies (and Quick-Grow Extract draws a card for it)', foe(Q, 0).hp);
	let J = withHand(['tr-jasmine'], 't:zero', { foeCard: 't:foehit' }); J = P(J, 'tr-jasmine'); J = end(J);
	A(foe(J).hp === 296 && !me(J).conds.thorns, 'Jasmine: 12 Block, and the enemy that attacks takes 4; it lasts until your next turn');
	let Ju = withHand(['tr-juggler']); Ju = P(Ju, 'tr-juggler'); const got = me(Ju).hand.find((c) => !/^h\d+:|^t:/.test(c.id));
	A(got && CARD.get(got.id).kind === 'attack' && got.cost === 0 && raw(Ju).exhaust.some((x) => /juggler/.test(x.id)), 'Juggler adds a random Attack that costs 0 this turn, and is Exhausted', got);
	let Ha = withHand(['tr-hala', 't:hit', 't:hit', 't:zero']); Ha = P(Ha, 'tr-hala'); Ha = P(Ha, 't:hit', foe(Ha).uid); Ha = P(Ha, 't:zero'); Ha = P(Ha, 't:hit', foe(Ha).uid);
	A(me(Ha).block === 6, 'Hala: 3 Block for each Attack played that turn (2 Attacks, a Skill between: 6)');
	let Si = withHand(['tr-silver', 't:energy', 'tr-teamrocketgrunt', 'sx-infernoonrush']); Si = P(Si, 't:energy'); Si = P(Si, 'tr-silver'); Si = P(Si, 'tr-teamrocketgrunt'); Si = P(Si, 'sx-infernoonrush', foe(Si).uid);
	A(me(Si).conds.strength === 2, 'Silver: 1 Strength each time a card costs you HP');
	let Fb = withHand(['tr-fieldblower', 't:zero', 't:hit', 't:block'], 't:hit'); Fb = P(Fb, 'tr-fieldblower');
	A(me(Fb).block === 10 && me(Fb).hand.length === 2, 'Field Blower Exhausts the cards that are not Attacks, 5 Block for each');
	let Lo = withHand(['tr-looker', 'tr-flamepatch', 't:energy']); Lo = P(Lo, 't:energy'); const le = me(Lo).energy; Lo = P(Lo, 'tr-flamepatch');
	A(view(Lo).pending && view(Lo).pending.title === 'Exhaust 1 card', 'Flame Patch asks which card to Exhaust');
	Lo = pickK(Lo, me(Lo).hand.find((c) => /looker/.test(c.id)).k);
	A(!view(Lo).pending && me(Lo).energy === le - 1 + 2 && raw(Lo).exhaust.some((x) => /looker/.test(x.id)), 'Flame Patch Exhausts a card and draws 2; Looker, Exhausted, gives 2 energy');
	let Cy = withHand(['tr-cyrus', 'tr-guzma'], 't:zero', { foes: 2 }); Cy = P(Cy, 'tr-cyrus'); Cy = P(Cy, 'tr-guzma');
	A([0, 1].every((i) => foe(Cy, i).conds.weak === 4 && foe(Cy, i).conds.vulnerable === 3), 'Cyrus: 3 Weak and 3 Vulnerable to ALL enemies; Guzma: 1 Weak to ALL');
	let Hs = withHand(['tr-handscope'], 't:zero', { foeCard: 't:foehit' }), Hn = withHand(['tr-handscope']);
	Hs = P(Hs, 'tr-handscope', foe(Hs).uid); Hn = P(Hn, 'tr-handscope', foe(Hn).uid);
	A(me(Hs).conds.strength === 3 && !me(Hn).conds.strength, 'Hand Scope: 3 Strength if the target intends to attack, nothing if it does not');
	let Ar = withHand(['tr-arenaofantiquity', 't:energy', 't:block']); Ar = P(Ar, 't:energy'); Ar = P(Ar, 'tr-arenaofantiquity'); Ar = P(Ar, 't:block'); Ar = end(Ar);
	A(me(Ar).block === 5, 'Arena of Antiquity: Block is kept from turn to turn');
	let Pi = withHand(['tr-piers', 'tr-gladion', 'tr-red']); Pi = P(Pi, 'tr-piers'); Pi = P(Pi, 'tr-gladion'); const ph = me(Pi).hp; Pi = end(Pi);
	A(me(Pi).energy === 4 && me(Pi).conds.vulnerable >= 1 && ph - me(Pi).hp === 1 && me(Pi).hand.length === 6, 'Piers: 2 Vulnerable now, 1 more energy each turn; Gladion: lose 1 HP and draw 1 more each turn', [me(Pi).energy, me(Pi).hand.length]);
	let Rd = withHand(['tr-red', 't:energy']); Rd = P(Rd, 't:energy'); Rd = P(Rd, 'tr-red'); Rd = end(Rd); Rd = end(Rd);
	A(me(Rd).conds.strength === 4, 'Red: 2 Strength at the start of each turn');
	let Lu = withHand(['tr-lusamine', 't:energy', 'tr-maxrepel']); Lu = P(Lu, 't:energy'); Lu = P(Lu, 'tr-lusamine');
	A(me(Lu).hand.find((c) => /maxrepel/.test(c.id)).cost === 0, 'Lusamine: Skills cost 0');
	Lu = end(Lu); const anySkill = me(Lu).hand.find((c) => CARD.get(c.id).kind === 'skill' && !c.why); Lu = act(Lu, legal(Lu).find((a) => a.t === 'play' && a.h === anySkill.h));
	A(raw(Lu).exhaust.some((x) => x.k === anySkill.k), 'and a Skill played is Exhausted');
	let Ls = withHand(['tr-ltsurge', 't:hit']); Ls = P(Ls, 'tr-ltsurge');
	A(dealt(Ls, 't:hit')[0] === 12, 'Lt. Surge: the next Attack is played twice');
	let Fn = withHand(['t:ex', 'tr-fishingnet', 't:energy']); Fn = P(Fn, 't:ex'); Fn = P(Fn, 'tr-fishingnet');
	A(!view(Fn).pending && me(Fn).hand.some((c) => /t:ex/.test(c.id)) && raw(Fn).exhaust.some((x) => /fishingnet/.test(x.id)), 'Fishing Net takes a card back from the Exhaust pile, and is Exhausted itself');
	let Wh = withHand(['tr-whitney', 't:energy', 't:block', 't:block']); Wh = P(Wh, 't:energy'); Wh = P(Wh, 'tr-whitney'); Wh = P(Wh, 't:block'); Wh = P(Wh, 't:block');
	A(foe(Wh).hp === 290, 'Whitney: 5 damage to a random enemy whenever you gain Block');
	let Cn = withHand(['t:str', 'tr-cynthia']); Cn = P(Cn, 't:str'); Cn = P(Cn, 'tr-cynthia');
	A(me(Cn).conds.strength === 4, 'Cynthia doubles Strength');
	let Tg = withHand(['tr-teamgalacticgrunt', 'tr-electricgenerator']); const th = me(Tg).hp, te = me(Tg).energy, tn = me(Tg).hand.length; Tg = P(Tg, 'tr-teamgalacticgrunt'); Tg = P(Tg, 'tr-electricgenerator');
	A(th - me(Tg).hp === 6 && me(Tg).energy === te + 2 - 1 + 2 && me(Tg).hand.length === tn - 2 + 3 && raw(Tg).exhaust.length === 2, 'Team Galactic Grunt: 6 HP for 2 energy and 3 cards; Electric Generator: 2 energy; both are Exhausted');
	let Rc = withHand(['tr-rarecandy', 'tr-orderpad', 't:zero'], 'tackle', { fill: 2 }); Rc = P(Rc, 'tr-rarecandy');
	A(me(Rc).block === 5 && view(Rc).pending && view(Rc).pending.title === 'Upgrade 1 card', 'Rare Candy: 5 Block, then it asks which card to upgrade');
	Rc = pickK(Rc, view(Rc).pending.cards[0].k);
	A(me(Rc).hand.some((c) => CARD.get(c.id).up), 'and upgrades it for the combat');
	let Br = withHand(['tr-brock', 'tr-fantina', 't:zero']); Br = P(Br, 'tr-brock');
	A(me(Br).block === 7 && raw(Br).exhaust.length === 1, 'Brock: 7 Block, and a random card of the hand is Exhausted');
}
// ---- the status cards
{
	let S = withHand(['st-bruise', 'st-daze', 'st-singe', 'st-goo', 'st-drained']);
	A(whyOf(S, 'st-bruise') === 'unplayable' && whyOf(S, 'st-daze') === 'unplayable' && whyOf(S, 'st-singe') === 'unplayable' && !whyOf(S, 'st-goo') && me(S).energy === 2, 'Bruise, Daze, Singe and Drained can\'t be played; Goo can (it costs 1); Drained took 1 energy when it was drawn');
	const h0 = me(S).hp; S = P(S, 'st-goo'); S = end(S);
	A(h0 - me(S).hp === 2 && ['st-daze', 'st-drained', 'st-goo'].every((id) => raw(S).exhaust.some((x) => x.id.endsWith(id))) && !raw(S).exhaust.some((x) => x.id.endsWith('st-bruise')), 'at the end of the turn Singe costs 2 HP; Daze and Drained are gone (ethereal), Goo was Exhausted when played, Bruise stays in the deck');
}
// ================================================================= batch 2 in a fight
T('t:poison', { target: 'enemy', fx: [{ op: 'apply', cond: 'poison', n: 3, to: 'target' }] });
T('t:weak', { target: 'enemy', fx: [{ op: 'apply', cond: 'weak', n: 1, to: 'target' }] });
T('t:foestr', { fx: [{ op: 'gain', cond: 'strength', n: 6 }] });
{
	// ---- the Sting, and the cards that make and feed it
	let S = withHand(['tr-koga', 'tr-mars', 't:energy', 'tr-sophocles']); S = P(S, 't:energy'); S = P(S, 'tr-koga'); S = P(S, 'tr-mars');
	A(me(S).hand.filter((c) => c.id === 'sx-sting').length === 4 && me(S).block === 6, 'Koga adds 3 Stings to the hand, Mars 6 Block and 1 more');
	const one = (() => { const h = foe(S).hp, N = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'sx-sting')); return [h - foe(N).hp, N]; })();
	A(one[0] === 4 && raw(one[1]).exhaust.some((x) => x.id === 'sx-sting'), 'a Sting costs 0, deals 4 and is Exhausted');
	S = P(one[1], 'tr-sophocles'); const h2 = foe(S).hp; S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'sx-sting'));
	A(h2 - foe(S).hp === 8, 'Sophocles (a Power): Stings deal 4 more');
	let E = withHand(['tr-eeveebag', 't:zero', 't:hit', 't:block']); E = P(E, 'tr-eeveebag');
	A(me(E).hand.length === 4 && me(E).hand.every((c) => c.id === 'sx-sting') && raw(E).t.discarded === 4, 'Eevee Bag discards the hand and adds a Sting for each card (4)');
	let Tr = withHand(['tr-trainingarea']); Tr = P(Tr, 'tr-trainingarea'); Tr = end(Tr);
	A(me(Tr).hand.length === 6 && me(Tr).hand.some((c) => c.id === 'sx-sting'), 'Training Area (a Power): a Sting at the start of each turn, on top of the hand drawn');
	// ---- discarding
	let D = withHand(['tr-repel', 'tr-luckyicepop', 'tr-bigmalasada', 'sx-ambush', 'tr-pokedex']);
	A(whyOf(D, 'tr-luckyicepop') === 'unplayable' && whyOf(D, 'tr-bigmalasada') === 'unplayable', 'Lucky Ice Pop and Big Malasada can\'t be played');
	D = P(D, 'tr-repel'); D = pickK(D, me(D).hand.find((c) => /luckyicepop/.test(c.id)).k);
	A(me(D).block === 8 && me(D).hand.length === 3 + 2, 'Repel: 8 Block and a discard; Lucky Ice Pop, discarded, draws 2');
	const e0 = me(D).energy; D = P(D, 'tr-pokedex'); D = pickK(D, me(D).hand.find((c) => /bigmalasada/.test(c.id)).k);
	A(me(D).energy === e0 + 1, 'Pokédex: draw 1, discard 1; Big Malasada, discarded, gives 1 energy');
	const e1 = me(D).energy; D = P(D, 'sx-ambush', foe(D).uid);
	A(me(D).energy === e1 - 2 + 2, 'Ambush gives its 2 energy back when a card was discarded this turn');
	let Am = withHand(['sx-ambush']); const a0 = me(Am).energy; Am = P(Am, 'sx-ambush', foe(Am).uid);
	A(me(Am).energy === a0 - 2, 'and not otherwise');
	let Io = withHand(['tr-iono', 't:zero', 't:zero', 't:hit']); Io = P(Io, 'tr-iono');
	A(me(Io).hand.length === 4 && raw(Io).t.discarded === 4 && raw(Io).exhaust.some((x) => /iono/.test(x.id)), 'Iono discards the hand and draws as many cards');
	let Sl = withHand(['sx-slicingblade', 'tr-elementalswitch', 't:zero', 't:zero', 't:zero']);
	A(me(Sl).hand.find((c) => /slicingblade/.test(c.id)).cost === 3, 'Slicing Blade costs 3');
	Sl = P(Sl, 'tr-elementalswitch');
	for (let i = 0; i < 3 && view(Sl).pending; i++) Sl = pickK(Sl, view(Sl).pending.cards.find((c) => !c.picked && /t:zero/.test(c.id)).k);
	A(!view(Sl).pending && me(Sl).energy === 5 && me(Sl).hand.find((c) => /slicingblade/.test(c.id)).cost === 0, 'Elemental Switch: discard 3 for 2 energy; Slicing Blade then costs 3 less');
	let Pb = withHand(['sx-powerblast', 't:zero', 't:hit'], 't:hit'); Pb = P(Pb, 'sx-powerblast', foe(Pb).uid);
	A(raw(Pb).t.discarded === 1 && me(Pb).hand.length === 3, 'Power Blast discards the cards that are not Attacks');
	let Ro = withHand(['tr-rotomdex']); Ro = P(Ro, 'tr-rotomdex'); Ro = end(Ro);
	A(view(Ro).pending && view(Ro).pending.title === 'Discard 1 card' && view(Ro).pending.cards.length === 6, 'Rotom Dex (a Power): at the start of the turn, a card more is drawn and the player is asked which to discard');
	Ro = pickK(Ro, view(Ro).pending.cards[0].k);
	A(!view(Ro).pending && me(Ro).hand.length === 5 && legal(Ro).some((a) => a.t === 'end'), 'answered, the turn begins');
	// ---- poison
	let Po = withHand(['t:poison', 'sx-venomousfang', 'tr-genomeconvertery', 'tr-skullfossil', 't:energy'], 't:zero', { foes: 2 });
	const v0 = dealt(Po, 'sx-venomousfang')[0]; Po = P(Po, 't:energy'); Po = P(Po, 't:poison', foe(Po).uid);
	const v1 = dealt(Po, 'sx-venomousfang')[0];
	A(v0 === 7 && v1 === 14, 'Venomous Fang hits a Poisoned target twice');
	Po = P(Po, 'tr-genomeconvertery', foe(Po).uid);
	A(foe(Po).conds.poison === 6, 'Genome Converter Y doubles the target\'s Poison');
	let Ce = withHand(['tr-skullfossil', 't:hit', 't:energy'], 't:zero', { foes: 2 }); Ce.units.find((u) => u.uid === 'f0').hp = 3; Ce.units.find((u) => u.uid === 'f0').maxHp = 40;
	Ce = P(Ce, 'tr-skullfossil', 'f0'); Ce = P(Ce, 't:hit', 'f0');
	A(foe(Ce, 0).fainted && foe(Ce, 1).hp === 300 - 40, 'Skull Fossil: a marked enemy that is knocked out deals its max HP (40) to the other');
	let Sq = withHand(['tr-squirtbottle', 'tr-goozooka', 't:energy'], 't:zero', { foes: 2 }); Sq = P(Sq, 't:energy'); Sq = P(Sq, 'tr-squirtbottle');
	A((foe(Sq, 0).conds.poison || 0) + (foe(Sq, 1).conds.poison || 0) === 9, 'Squirt Bottle: 3 Poison to a random enemy, 3 times');
	Sq = P(Sq, 'tr-goozooka');
	A([0, 1].every((i) => foe(Sq, i).conds.weak === 2) && (foe(Sq, 0).conds.poison || 0) + (foe(Sq, 1).conds.poison || 0) === 17, 'Goo-zooka: 4 Poison and 2 Weak to ALL enemies');
	let Ff = withHand(['tr-fragrantforest', 'tr-erika', 't:energy', 't:hit'], 't:zero', { foes: 2 }); Ff = P(Ff, 't:energy'); Ff = P(Ff, 'tr-fragrantforest'); Ff = P(Ff, 'tr-erika'); Ff = P(Ff, 't:hit', 'f0');
	A(foe(Ff, 0).conds.poison === 1, 'Erika (a Power): an Attack that deals damage applies 1 Poison');
	Ff = end(Ff);
	A(foe(Ff, 1).conds.poison === 2, 'Fragrant Forest (a Power): 2 Poison to ALL enemies at the start of each turn', [foe(Ff, 0).conds, foe(Ff, 1).conds]);
	{ let Old = withHand(['t:poison', 't:poison'], 't:zero', { rules: 5 }); Old = P(Old, 't:poison', foe(Old).uid); Old = P(Old, 't:poison', foe(Old).uid); let New = withHand(['t:poison', 't:poison']); New = P(New, 't:poison', foe(New).uid); New = P(New, 't:poison', foe(New).uid);
		A(foe(Old).conds.poison === 3 && foe(New).conds.poison === 6, 'from rules 6 Poison ADDS UP on a Poisoned target (3 and 3: 6); in a run of older rules a second dose still does nothing'); }
	// ---- next turn
	let N = withHand(['tr-irida', 'tr-volkner', 'sx-risinglunge']); N = P(N, 'tr-irida'); N = P(N, 'tr-volkner'); N = P(N, 'sx-risinglunge', foe(N).uid); N = end(N);
	A(me(N).block === 4 && me(N).energy === 6 && !me(N).conds.nextEnergy && !me(N).conds.nextBlock, 'Irida: 4 Block now and 4 at the start of the next turn; Volkner and Rising Lunge: 2 and 1 energy next turn', [me(N).block, me(N).energy]);
	let Il = withHand(['tr-ilima']); Il = P(Il, 'tr-ilima'); Il = end(Il);
	A(me(Il).energy === 6 && me(Il).hand.length === 8, 'Ilima (X, with 3 energy): next turn 3 more cards and 3 more energy');
	let Cl = withHand(['tr-clemont', 't:hit']); const c0 = dealt(Cl, 't:hit')[0]; Cl = P(Cl, 'tr-clemont'); Cl = end(Cl);
	const hitId = me(Cl).hand.find((c) => CARD.get(c.id).kind === 'attack');
	A(c0 === 6 && me(Cl).conds.doubleDmg === 1, 'Clemont: next turn, Attacks deal double damage', me(Cl).conds);
	let Mi = withHand(['tr-misty']); Mi = P(Mi, 'tr-misty'); Mi = end(Mi); const kept = me(Mi).block; Mi = end(Mi);
	A(kept === 5 && me(Mi).block === 0, 'Misty: Block is kept through the next turn\'s start, once');
	let Lo = withHand(['sx-lungeout']); Lo = P(Lo, 'sx-lungeout', foe(Lo).uid); Lo = end(Lo);
	A(me(Lo).hand.length === 7, 'Lunge Out: 2 more cards next turn');
	let El = withHand(['tr-celestictownelder', 't:hit', 't:energy']); El = P(El, 't:energy'); El = P(El, 'tr-celestictownelder');
	El = pickK(El, view(El).pending.cards.find((c) => /t:hit/.test(c.id)).k); El = end(El);
	A(me(El).hand.filter((c) => /t:hit/.test(c.id)).length >= 3, 'Celestic Town Elder: 3 copies of the chosen card come to the hand next turn');
	// ---- Strength taken away for a turn; thorns; intangible
	let Fl = withHand(['tr-pokemonflute'], 't:zero', { foeCard: 't:foehit' }); const fb = (() => { let Q = withHand(['t:zero'], 't:zero', { foeCard: 't:foehit' }); const h = me(Q).hp; Q = end(Q); return h - me(Q).hp; })();
	Fl = P(Fl, 'tr-pokemonflute'); const fh = me(Fl).hp; Fl = end(Fl);
	A(fb > 0 && fh - me(Fl).hp === 0 && !foe(Fl).conds.strength, `Pokémon Flute: the enemy's hit (${fb}) does nothing that turn, and its Strength is back afterwards`, [fb, fh - me(Fl).hp, foe(Fl).conds]);
	let Hk = withHand(['tr-hikingtrail'], 't:zero', { foeCard: 't:foehit' }); Hk = P(Hk, 'tr-hikingtrail'); Hk = end(Hk); Hk = end(Hk);
	A(foe(Hk).hp === 294, 'Hiking Trail (a Power): an enemy that attacks takes 3, every turn');
	let Az = withHand(['tr-areazero'], 't:zero', { foeCard: 't:foehit' }); Az = P(Az, 'tr-areazero'); const ah = me(Az).hp; Az = end(Az); const a1 = ah - me(Az).hp; Az = end(Az);
	A(a1 === 1 && ah - me(Az).hp === 2 && !me(Az).conds.intangible && me(Az).conds.dexterity === -2, 'Area Zero (a Power): 2 Intangible cover the next two enemy turns (each hit costs 1 HP); 1 Dexterity is lost each turn', [a1, ah - me(Az).hp, me(Az).conds]);
	{ let Old = withHand(['tr-areazero'], 't:zero', { foeCard: 't:foehit', rules: 8 }); Old = P(Old, 'tr-areazero'); Old = end(Old); A(Old.units[0].c.intangible === 1, 'in a run of rules 8 or older Intangible still runs down at the end of the turn of its holder, as it did'); }
	// ---- the rest
	let Sa = withHand(['tr-sabrina', 'tr-hau', 't:energy']); Sa = P(Sa, 't:energy'); Sa = P(Sa, 'tr-sabrina', foe(Sa).uid); Sa = P(Sa, 'tr-hau', foe(Sa).uid);
	A(foe(Sa).conds.vulnerable === 99 && foe(Sa).conds.weak === 2 && me(Sa).block === 11, 'Sabrina: 99 Vulnerable; Hau: 2 Weak and 11 Block');
	let Tm = withHand(['tr-thievingmachine']); Tm = P(Tm, 'tr-thievingmachine', foe(Tm).uid);
	A(foe(Tm).conds.strength === -3 && foe(Tm).conds.weak === 3 && me(Tm).energy === 0, 'Thieving Machine (X, with 3 energy): the target loses 3 Strength and gets 3 Weak');
	let Bd = withHand(['tr-buddingexpeditioner', 'tr-clemontsbackpack', 'tr-xspeed'], 't:zero', { fill: 8 }); Bd = P(Bd, 'tr-buddingexpeditioner');
	A(me(Bd).block === 3, 'Budding Expeditioner: draws a card, 3 Block because it was a Skill');
	Bd = P(Bd, 'tr-xspeed'); Bd = P(Bd, 'tr-clemontsbackpack');
	A(me(Bd).hand.length === 6 && me(Bd).block === 7, 'X Speed: 4 Block for nothing; Clemont\'s Backpack draws up to 6 cards');
	let Ma = withHand(['tr-maintenance', 'sx-slicingblade']); Ma = P(Ma, 'tr-maintenance'); if (view(Ma).pending) Ma = pickK(Ma, view(Ma).pending.cards.find((c) => /slicingblade/.test(c.id)).k);
	const top = raw(Ma).draw[0];
	A(/slicingblade/.test(top.id) && top.free === true, 'Maintenance puts a card on top of the deck, free until it is played');
	Ma = end(Ma);
	A(me(Ma).hand.find((c) => /slicingblade/.test(c.id)).cost === 0, 'drawn next turn, it still costs 0');
	let Pe = withHand(['tr-penny', 'tr-will', 't:energy', 't:zero', 't:zero'], 't:zero', { foes: 2 }); Pe = P(Pe, 't:energy'); Pe = P(Pe, 'tr-penny'); Pe = P(Pe, 'tr-will'); Pe = P(Pe, 't:zero'); Pe = P(Pe, 't:zero');
	A([0, 1].every((i) => foe(Pe, i).hp === 297) && me(Pe).block === 2, 'Penny and Will (Powers): each card played deals 1 to ALL enemies and gives 1 Block', [foe(Pe, 0).hp, me(Pe).block]);
	let Di = withHand(['tr-diantha', 'sx-slicingblade', 'tr-leaf']); Di = P(Di, 'tr-diantha');
	A(me(Di).hand.every((c) => c.cost === 0), 'Diantha: the cards in hand cost 0 this turn');
	Di = P(Di, 'tr-leaf');
	A(me(Di).block === 5 && me(Di).hand.length === 3, 'and no card can be drawn (Leaf gives its Block only)');
	let My = withHand(['tr-may', 'tr-xspeed']); My = P(My, 'tr-may'); My = P(My, 'tr-xspeed');
	A(me(My).block === 8, 'May: the next Skill is played twice');
	let Da = withHand(['tr-dawn', 'tr-xspeed', 'tr-mallow']); Da = P(Da, 'tr-dawn'); Da = P(Da, 'tr-xspeed'); const de = me(Da).energy, dn = me(Da).hand.length; Da = P(Da, 'tr-mallow');
	A(me(Da).block === 6 && me(Da).energy === de + 1 && me(Da).hand.length === dn - 1 + 2, 'Dawn (a Power): 2 Dexterity; Mallow: 1 energy and 2 cards for nothing');
	let Ly = withHand(['tr-lyra', 't:hit']); Ly = P(Ly, 'tr-lyra'); const keptK = me(Ly).hand[0].k; Ly = end(Ly);
	A(me(Ly).hand.some((c) => c.k === keptK) && me(Ly).hand.length === 6, 'Lyra (a Power): one card of the hand is kept at the end of the turn');
	let Tv = withHand(['tr-travelingmerchant']); Tv = P(Tv, 'tr-travelingmerchant');
	A(!!me(Tv).item, 'Traveling Merchant: a berry to hold');
	// ---- attacks
	A(dealt(withHand(['sx-gentleslap']), 'sx-gentleslap')[0] === 3 && foe(P(withHand(['sx-gentleslap']), 'sx-gentleslap', 'f0')).conds.weak === 1, 'Gentle Slap: 3 damage and 1 Weak for nothing');
	let Cw = withHand(['sx-cuttingwind', 'sx-stampede', 't:zero'], 't:zero', { foes: 2 }); Cw = P(Cw, 'sx-cuttingwind'); Cw = P(Cw, 'sx-stampede');
	A([0, 1].every((i) => foe(Cw, i).hp === 300 - 8 - 10) && raw(Cw).t.discarded === 1, 'Cutting Wind: 4 to ALL enemies twice; Stampede: 10 to ALL and a random discard');
	let Cs = withHand(['sx-clawslash', 'sx-slashingclaw'], 't:zero', { foe: 'machop' }); const [cd, Cs2] = dealt(Cs, 'sx-slashingclaw');
	A(cd === 8 && me(Cs2).hand.length === 5, 'Slashing Claw: 8 damage and a card');
	let Su = fight([...Array(11).fill('t:zero'), 'sx-surpriseattack'], { foe: 'machop' });
	A(me(Su).hand.some((c) => c.id === 'sx-surpriseattack') && me(Su).hand.find((c) => c.id === 'sx-surpriseattack').cost === 0, 'Surprise Attack is innate and costs 0');
	let Ch = withHand(['sx-suffocatinggas', 't:zero', 't:zero'], 't:zero', { foe: 'machop' }); Ch = P(Ch, 'sx-suffocatinggas', foe(Ch).uid); const ch0 = foe(Ch).hp; Ch = P(Ch, 't:zero'); Ch = P(Ch, 't:zero');
	A(ch0 === 300 - 12 && foe(Ch).hp === ch0 - 6, 'Suffocating Gas: 12 damage, then 3 HP for each card played that turn (not for itself)', [ch0, foe(Ch).hp]);
	Ch = end(Ch);
	A(!foe(Ch).conds.choke, 'and it is over with the turn');
	let Ra = withHand(['sx-rollingattack']); const [rd, Ra2] = dealt(Ra, 'sx-rollingattack');
	A(rd === 10 && me(Ra2).block === 10, 'Rolling Attack: 10 Block and 10 damage', rd);
	let Sp = fight(['sx-spookyshot', ...Array(9).fill('t:zero')], { foe: 'machop', seed: 2 }); let turns = 0; while (!me(Sp).hand.some((c) => c.id === 'sx-spookyshot') && turns++ < 6) Sp = end(Sp);
	A(me(Sp).hand.filter((c) => c.id === 'sx-spookyshot').length === 2, 'Spooky Shot: drawn, it adds a copy of itself to the hand');
	let Be = withHand(['sx-beat', 't:hit', 't:hit'], 't:zero', { foe: 'machop' }); const be0 = foe(Be).hp; Be = P(Be, 't:hit', foe(Be).uid); Be = P(Be, 't:hit', foe(Be).uid); const be1 = foe(Be).hp; Be = P(Be, 'sx-beat', foe(Be).uid);
	A(be1 - foe(Be).hp === 12, 'Beat: 6 for each OTHER Attack played this turn (2: 12)', [be0, be1, foe(Be).hp]);
	let Lc = withHand(['sx-leafcutter', 't:zero', 't:block', 't:hit'], 't:hit', { foe: 'machop' });
	A(dealt(Lc, 'sx-leafcutter')[0] === 8, 'Leaf Cutter: 4 for each Skill in the hand (2: 8)');
	let Rk = withHand(['sx-rearkick', 't:weak']); const re0 = me(Rk).energy; Rk = P(Rk, 't:weak', foe(Rk).uid); Rk = P(Rk, 'sx-rearkick', foe(Rk).uid);
	A(me(Rk).energy === re0, 'Rear Kick gives its energy back against a Weak target');
	let Df = withHand(['sx-darknessfang', 'tr-teamrocketgrunt']);
	A(me(Df).hand.find((c) => /darknessfang/.test(c.id)).cost === 0, 'Darkness Fang costs 0');
	Df = P(Df, 'tr-teamrocketgrunt');
	A(me(Df).hand.find((c) => /darknessfang/.test(c.id)).cost === 1, 'and 1 more for each time you lost HP');
	A(dealt(withHand(['sx-randomspark'], 't:zero', { foe: 'machop' }), 'sx-randomspark')[0] === 15, 'Random Spark: 3 damage 5 times');
	let Ts = withHand(['sx-thunderspear'], 't:zero', { foe: 'machop' });
	A(dealt(Ts, 'sx-thunderspear')[0] === 21, 'Thunder Spear (X, with 3 energy): 7 damage 3 times');
	let Ib = withHand(['sx-iceblade', 'sx-iceblade'], 't:zero', { foe: 'machop' }); const [i1, Ib2] = dealt(Ib, 'sx-iceblade');
	A(i1 === 16, 'Ice Blade: 8 damage twice');
	let St = withHand(['sx-stardrop'], 't:zero', { fill: 8 });
	A(whyOf(St, 'sx-stardrop') === 'only with an empty deck', 'Star Drop can\'t be played while cards are left in the deck');
	let St2 = withHand(['sx-stardrop'], 't:zero', { fill: 0, foes: 2, foe: 'machop' });
	A(!whyOf(St2, 'sx-stardrop') && [0, 1].every((i) => foe(P(St2, 'sx-stardrop'), i).hp === 300 - 75), 'with the deck empty it deals its 50 to ALL enemies (75 here: Fairy against Fighting)');
	let Dw = withHand(['sx-dothewave'], 't:zero', { foes: 2, foe: 'machop' }); Dw = P(Dw, 'sx-dothewave');
	A([0, 1].every((i) => foe(Dw, i).hp === 300 - 13) && raw(Dw).exhaust.length === 1, 'Do the Wave: 13 to ALL enemies, and it is Exhausted');
}
// ================================================================= batch 3 in a fight: charges
T('t:power', { kind: 'power' });
{
	const ch = (S) => me(S).charges.map((c) => c.t).join();
	// ---- channelling and bursting
	let S = withHand(['tr-elesa', 'tr-lorelei', 'tr-rika', 'tr-iris', 't:energy'], 't:zero', { foe: 'machop' }); S = P(S, 't:energy'); const n0 = me(S).hand.length; S = P(S, 'tr-elesa'); S = P(S, 'tr-lorelei'); S = P(S, 'tr-rika');
	A(ch(S) === 'Electric,Ice,Dark' && me(S).hand.length === n0 - 3 + 1, 'Elesa, Lorelei and Rika channel an Electric, an Ice (and a card) and a Dark charge');
	const h0 = foe(S).hp; S = P(S, 'tr-iris');
	A(ch(S) === 'Ice,Dark,Psychic' && h0 - foe(S).hp === 8, 'Iris channels a Psychic charge; the fourth pushes the Electric one out, which bursts for 8');
	let W = withHand(['tr-elesa', 'tr-wally', 'tr-calem', 't:energy'], 't:zero', { foe: 'machop' }); W = P(W, 't:energy'); W = P(W, 'tr-elesa'); const w0 = foe(W).hp; W = P(W, 'tr-calem');
	A(w0 - foe(W).hp === 8 && ch(W) === 'Electric', 'Calem bursts the first charge and channels it again');
	const w1 = foe(W).hp; W = P(W, 'tr-wally');
	A(w1 - foe(W).hp === 16 && ch(W) === '', 'Wally bursts the first charge twice');
	let Rf = withHand(['tr-elesa', 'tr-rootfossil', 't:energy'], 't:zero', { foe: 'machop' }); Rf = P(Rf, 'tr-elesa'); const r0 = foe(Rf).hp; Rf = P(Rf, 'tr-rootfossil');
	A(r0 - foe(Rf).hp === 16 && me(Rf).energy === 0, 'Root Fossil (X, with 2 energy left): the first charge bursts twice');
	let Ja = withHand(['tr-jawfossil', 'tr-redcard']); Ja = P(Ja, 'tr-jawfossil'); const je = me(Ja).energy, jn = me(Ja).hand.length;
	A(ch(Ja) === 'Electric,Ice,Dark', 'Jaw Fossil channels one of each of three');
	Ja = P(Ja, 'tr-redcard');
	A(ch(Ja) === '' && me(Ja).energy === je + 3 && me(Ja).hand.length === jn - 1 + 3, 'Red Card removes the charges: 1 energy and 1 card for each');
	let Ma = withHand(['tr-marlon', 'tr-professorturo', 't:energy'], 't:zero', { foe: 'machop' }); Ma = P(Ma, 't:energy'); Ma = P(Ma, 'tr-professorturo'); const me0 = me(Ma).energy; Ma = P(Ma, 'tr-marlon');
	A(me(Ma).slots === 5 && me(Ma).charges.length === 5 && me0 >= 5, 'Professor Turo (a Power): 2 more slots; Marlon (X): that many Electric charges', [me(Ma).slots, me(Ma).charges.length]);
	let La = withHand(['tr-lana', 'tr-teamrocketsresearcher'], 't:zero', { foes: 2 }); La = P(La, 'tr-lana');
	A(ch(La) === 'Ice,Ice', 'Lana channels an Ice charge for each enemy');
	La = P(La, 'tr-teamrocketsresearcher');
	A(me(La).charges.length === 3, 'Team Rocket\'s Researcher channels a random charge');
	// ---- surge, and what charges answer to
	let Su = withHand(['tr-professorsada', 'tr-teamrocketsboss', 'tr-elesa', 't:energy', 'tr-korrina'], 't:zero', { foe: 'machop' }); Su = P(Su, 't:energy'); Su = P(Su, 'tr-professorsada'); Su = P(Su, 'tr-teamrocketsboss');
	A(me(Su).conds.surge === 3 && me(Su).slots === 2, 'Professor Sada: 1 Surge; Team Rocket\'s Boss: 2 Surge and a slot less');
	Su = P(Su, 'tr-korrina'); Su = P(Su, 'tr-elesa'); const s0 = foe(Su).hp; Su = end(Su);
	A(me(Su).conds.surge === 2 && me(Su).conds.strength === 1 && me(Su).conds.dexterity === 1 && s0 - foe(Su).hp === 3 + 2, 'Korrina trades 1 Surge for 1 Strength and 1 Dexterity; with 2 Surge an Electric charge hits for 5 at the end of the turn');
	let Mp = withHand(['tr-teamrocketsmasterplan']); Mp = P(Mp, 'tr-teamrocketsmasterplan'); Mp = end(Mp);
	A(me(Mp).conds.surge === 3, 'Team Rocket\'s Master Plan (a Power): 4 Surge, 1 less at the start of each turn');
	let Pl = withHand(['tr-plumefossil'], 't:zero', { foes: 2, foe: 'machop' }); Pl = P(Pl, 'tr-plumefossil'); Pl = end(Pl);
	A([0, 1].every((i) => foe(Pl, i).hp === 300 - 6), 'Plume Fossil (a Power): 2 Electric charges, and Electric charges hit ALL enemies');
	let Ju = withHand(['tr-juliana', 'tr-elesa', 't:energy'], 't:zero', { foe: 'machop' }); Ju = P(Ju, 't:energy'); Ju = P(Ju, 'tr-juliana'); Ju = P(Ju, 'tr-elesa'); Ju = end(Ju);
	A(foe(Ju).hp === 300 - 6, 'Juliana (a Power): the first charge acts at the start of the turn too');
	let Pg = withHand(['tr-puppylovinggirl', 'tr-parasollady', 't:power', 't:energy'], 't:zero', { foeCard: 't:foehit' }); Pg = P(Pg, 't:energy'); Pg = P(Pg, 'tr-puppylovinggirl'); Pg = P(Pg, 'tr-parasollady'); Pg = P(Pg, 't:power');
	A(ch(Pg) === 'Electric', 'Parasol Lady (a Power): a Power played channels an Electric charge');
	Pg = end(Pg);
	A(me(Pg).charges.length === 2, 'Puppy-Loving Girl (a Power): losing HP to an attack channels one');
	let Ps = withHand(['sx-psyshot', 'tr-elesa'], 't:zero', { foe: 'machop' }); Ps = P(Ps, 'sx-psyshot', foe(Ps).uid); Ps = P(Ps, 'tr-elesa'); const p0 = foe(Ps).hp; Ps = end(Ps);
	A(p0 - foe(Ps).hp === 4, 'Psyshot: a Tracked enemy takes half as much again from charges (3: 4)');
	// ---- attacks
	let Eb = withHand(['sx-electricball', 'sx-frostsmash', 'sx-assaultlaser', 'sx-zapkick', 't:energy'], 't:zero', { foe: 'machop' }); Eb = P(Eb, 't:energy'); Eb = P(Eb, 'sx-electricball', foe(Eb).uid); Eb = P(Eb, 'sx-frostsmash', foe(Eb).uid);
	A(ch(Eb) === 'Electric,Ice' && foe(Eb).hp === 300 - 7 - 6, 'Electric Ball and Frost Smash deal their damage and channel a charge');
	A(dealt(Eb, 'sx-assaultlaser')[0] === 8, 'Assault Laser: 4 for each charge held (2: 8)');
	const zn = me(Eb).hand.length; Eb = P(Eb, 'sx-zapkick', foe(Eb).uid);
	A(me(Eb).hand.length === zn - 1 + 2, 'Zap Kick draws a card for each different kind of charge held');
	let Sn = withHand(['tr-sailfossil', 'sx-snowychilling', 't:energy'], 't:zero', { foes: 2, foe: 'machop' }); Sn = P(Sn, 't:energy'); Sn = P(Sn, 'tr-sailfossil'); Sn = P(Sn, 'sx-snowychilling');
	A(me(Sn).block === 7 && [0, 1].every((i) => foe(Sn, i).hp === 300 - 4), 'Sail Fossil: 7 Block and 2 Ice charges; Snowy Chilling then deals 2 for each to ALL enemies');
	let Lb = withHand(['tr-elesa', 'tr-elesa', 'sx-lightningball', 't:energy'], 't:zero', { foe: 'machop' }); Lb = P(Lb, 't:energy'); Lb = P(Lb, 'tr-elesa'); Lb = P(Lb, 'tr-elesa');
	A(dealt(Lb, 'sx-lightningball')[0] === 14, 'Lightning Ball: 7 for each Electric charge channelled this combat');
	let Pc = withHand(['sx-photonclaw', 'sx-photonclaw', 'sx-beam']); const [c1, Pc1] = dealt(Pc, 'sx-photonclaw');
	A(c1 === 3 && dealt(Pc, 'sx-beam')[0] === 3, 'Photon Claw and Beam: 3 damage for nothing');
	let Mb = withHand(['sx-machbolt', 't:energy'], 'sx-machbolt', { foe: 'geodude', fill: 6 }); Mb = P(Mb, 't:energy'); const m0 = me(Mb).hand.find((c) => /machbolt/.test(c.id)); Mb = act(Mb, legal(Mb).find((a) => a.t === 'play' && a.h === m0.h));
	A(m0.cost === 2, 'Mach Bolt costs 2');
	let Tb = withHand(['sx-tumblingattack', 't:block']); Tb = P(Tb, 'sx-tumblingattack', foe(Tb).uid); Tb = P(Tb, 't:block');
	A(/t:block/.test(raw(Tb).draw[0].id) && !raw(Tb).draw.some((x) => /tumbling/.test(x.id)), 'Tumbling Attack: the next card played goes on top of the deck (not itself)');
	let Sa = withHand(['sx-sandspray'], 't:zero', { foeCard: 't:foehit' }); Sa = P(Sa, 'sx-sandspray', foe(Sa).uid);
	A(foe(Sa).conds.weak === 1, 'Sand Spray: 1 Weak if the target intends to attack');
	let Hb = withHand(['sx-heatbreath']); Hb.units.find((u) => u.side === 'foe').block = 50; const [hd] = dealt(Hb, 'sx-heatbreath');
	A(hd === 10, 'Heat Breath removes the target\'s Block first');
	let Dg = fight(['sx-digclaws', ...Array(5).fill('t:zero'), ...Array(5).fill('t:block')].map((id, i) => (i === 0 ? (CARD.set('h0:sx-digclaws', { ...CARD.get('sx-digclaws'), id: 'h0:sx-digclaws', innate: true }), 'h0:sx-digclaws') : id)), { foe: 'machop' });
	CARD.set('t:cost1', { ...CARD.get('t:block'), id: 't:cost1', cost: 1 });
	let Dg2 = withHand(['sx-digclaws'], 't:cost1', { foe: 'machop', fill: 8 }); const dn = me(Dg2).hand.length; Dg2 = P(Dg2, 'sx-digclaws', foe(Dg2).uid);
	A(me(Dg2).hand.length === dn - 1 && raw(Dg2).t.discarded === 4, 'Dig Claws draws 4 and discards those that cost more than 0');
	let Lc = withHand(['sx-landcrush'], 't:zero', { foes: 2 }); Lc.units.find((u) => u.uid === 'f0').hp = 5; Lc = P(Lc, 'sx-landcrush', 'f0');
	A(me(Lc).energy === 3, 'Land Crush: knocking its target out gives 3 energy back');
	let Js = withHand(['t:zero', 't:zero', 'sx-junkspark', 't:cost1'], 't:cost1', { foe: 'machop' }); Js = P(Js, 't:zero'); Js = P(Js, 't:zero'); Js = P(Js, 't:cost1'); Js = P(Js, 'sx-junkspark', foe(Js).uid);
	A(me(Js).hand.filter((c) => /t:zero/.test(c.id)).length === 2 && raw(Js).discard.some((x) => /t:cost1/.test(x.id)), 'Junk Spark brings the 0-cost cards back from the discard pile, and no others');
	let Ec = withHand(['sx-energycrush'], 't:zero', { foeCard: 't:vuln' }); Ec = P(Ec, 'sx-energycrush', foe(Ec).uid); Ec = end(Ec);
	A(!me(Ec).conds.vulnerable && !me(Ec).conds.ward, 'Energy Crush: a Ward turns the next harmful condition away');
	let Od = withHand(['sx-overdrivesmash', 'sx-darkcutter', 't:energy'], 't:zero', { foes: 2 }); Od = P(Od, 't:energy'); Od = P(Od, 'sx-overdrivesmash'); Od = P(Od, 'sx-darkcutter');
	A([0, 1].every((i) => foe(Od, i).hp === 300 - 26 - 10) && me(Od).conds.surge === -3 && ch(Od) === 'Dark' && me(Od).charges[0].v === 3, 'Overdrive Smash: 26 to ALL enemies and 3 Surge lost; Dark Cutter: 10 to ALL and a Dark charge (which then stores 3 less)', [me(Od).conds, me(Od).charges]);
	// ---- the rest of the Trainer cards
	let Ch = withHand(['tr-cheren', 'tr-skyla', 'tr-armorfossil', 't:energy']); Ch = P(Ch, 't:energy'); Ch = P(Ch, 'tr-armorfossil'); Ch = P(Ch, 'tr-cheren'); Ch = P(Ch, 'tr-skyla');
	A(me(Ch).block === 11 + 7 + 9, 'Armor Fossil: 11 Block with none; Cheren 7; Skyla 9');
	let Af = withHand(['t:block', 'tr-armorfossil']); Af = P(Af, 't:block'); Af = P(Af, 'tr-armorfossil');
	A(me(Af).block === 5, 'with Block already, Armor Fossil gives nothing');
	let Wa = fight(Array(8).fill('tr-wallace')); let blocks = []; for (let i = 0; i < 3; i++) { const b = me(Wa).block; Wa = act(Wa, legal(Wa).find((a) => a.t === 'play')); blocks.push(me(Wa).block - b); }
	A(blocks.join() === '6,5,4', 'Wallace: 6 Block, 1 less each time it is played', blocks);
	let Oa = withHand(['t:zero', 't:zero', 'tr-oldamber']); Oa = P(Oa, 't:zero'); Oa = P(Oa, 't:zero'); Oa = P(Oa, 'tr-oldamber');
	A(me(Oa).block === 2, 'Old Amber: Block equal to the cards in the discard pile');
	let Ts = withHand(['tr-teamstargrunt', 'tr-sweethoney']); Ts = P(Ts, 'tr-teamstargrunt'); Ts = P(Ts, 'tr-sweethoney');
	A(me(Ts).energy === (3 + 2 - 1) * 2 && raw(Ts).discard.some((x) => x.id === 'st-drained'), 'Team Star Grunt: 2 energy and a Drained in the discard pile; Sweet Honey doubles energy');
	let Pm = withHand(['tr-pokemartguy'], 't:zero', { fill: 12 }); const pe = me(Pm).energy; Pm = P(Pm, 'tr-pokemartguy');
	A(me(Pm).energy === pe - 1 + 2, 'Poké Mart Guy: 1 energy for every 4 cards in the deck (8: 2)');
	let Rs = fight([...Array(11).fill('t:zero'), 'tr-risingstar']);
	A(me(Rs).hand.some((c) => c.id === 'tr-risingstar'), 'Rising Star is innate');
	let Dr = withHand(['tr-drayden', 't:hit']); Dr = P(Dr, 'tr-drayden'); const keep = me(Dr).hand.map((c) => c.k); Dr = end(Dr);
	A(keep.every((k) => me(Dr).hand.some((c) => c.k === k)) && me(Dr).hand.length === keep.length + 5, 'Drayden: 13 Block, and the hand is kept at the end of the turn');
	let Df = withHand(['tr-domefossil', 't:power', 't:power']);
	A(me(Df).hand.find((c) => /domefossil/.test(c.id)).cost === 4, 'Dome Fossil costs 4');
	Df = P(Df, 't:power'); Df = P(Df, 't:power');
	A(me(Df).hand.find((c) => /domefossil/.test(c.id)).cost === 2, 'and 1 less for each Power played this combat');
	let Pb = withHand(['tr-pokeball', 'sx-machbolt', 't:zero'], 't:zero', { fill: 0 }); const be = me(Pb).energy; Pb = P(Pb, 'tr-pokeball'); Pb = pickK(Pb, view(Pb).pending.cards.find((c) => /machbolt/.test(c.id)).k);
	A(me(Pb).energy === be - 1 + 2, 'Poké Ball Exhausts a card for energy equal to its cost');
	let Cf = withHand(['tr-coverfossil']); Cf = P(Cf, 'tr-coverfossil');
	A(me(Cf).block === 21, 'Cover Fossil (X, with 3 energy): 7 Block 3 times');
	let Hh = withHand(['tr-hittinghammer', 'tr-lillie'], 't:zero', { fill: 10 }); const hn = me(Hh).hand.length; Hh = P(Hh, 'tr-hittinghammer'); Hh = P(Hh, 'tr-lillie');
	A(me(Hh).hand.length === hn - 2 + 5 && raw(Hh).discard.some((x) => x.id === 'st-singe'), 'Hitting Hammer: 2 cards and a Singe in the discard pile; Lillie: 3 cards');
	let Ar = withHand(['tr-arven', 't:power', 't:energy'], 't:zero', { fill: 8 }); Ar = P(Ar, 't:energy'); Ar = P(Ar, 'tr-arven'); const an = me(Ar).hand.length; Ar = P(Ar, 't:power');
	A(me(Ar).hand.length === an - 1 + 1, 'Arven (a Power): a Power played draws a card');
	let Ne = withHand(['tr-nemona', 'tr-mythicalslab', 't:energy']); Ne = P(Ne, 't:energy'); Ne = P(Ne, 'tr-nemona'); Ne = P(Ne, 'tr-mythicalslab'); Ne = end(Ne);
	const added = me(Ne).hand.filter((c) => !/^(t:|h\d+:)/.test(c.id)).map((c) => CARD.get(c.id));
	A(added.length === 2 && added.some((c) => c.kind === 'power') && added.every((c) => !c.up && c.r !== 'S'), 'Nemona and Mythical Slab (Powers): a random common card and a random Power at the start of each turn', added.map((c) => c.id));
	let Fi = withHand(['tr-fisher']); Fi = P(Fi, 'tr-fisher'); const fp = me(Fi).hand.find((c) => !/^(t:|h\d+:)/.test(c.id));
	A(fp && CARD.get(fp.id).kind === 'power' && fp.cost === 0, 'Fisher adds a random Power that costs 0 this turn');
	let Bp = withHand(['tr-bluesprovocation', 'tr-giovanni', 't:energy']); Bp = P(Bp, 't:energy'); Bp = P(Bp, 'tr-bluesprovocation'); Bp = P(Bp, 'tr-giovanni');
	A(me(Bp).conds.strength === 4, 'Blue\'s Provocation: the next Power\'s own effect happens twice (Giovanni: 4 Strength)');
	let Fh = withHand(['tr-fullheal', 't:energy'], 't:zero', { foeCard: 't:foehit' }); Fh = P(Fh, 't:energy'); Fh = P(Fh, 'tr-fullheal'); const fh = me(Fh).hp; Fh = end(Fh);
	A(me(Fh).hp === fh, 'Full Heal (a Power): the next loss of HP does not happen');
	let Sc = withHand(['tr-serenaschoice', 't:energy'], 't:block'); Sc = P(Sc, 't:energy'); Sc = P(Sc, 'tr-serenaschoice'); Sc = end(Sc); const firstBlock = me(Sc).hand.find((c) => /t:block/.test(c.id)); Sc = act(Sc, legal(Sc).find((a) => a.t === 'play' && a.h === firstBlock.h));
	A(me(Sc).block === 10, 'Serena\'s Choice (a Power): the first card of each turn is played twice');
	let Cl = withHand(['tr-clawfossil']); Cl = P(Cl, 'tr-clawfossil'); Cl = end(Cl);
	A(me(Cl).hand.length === 6, 'Claw Fossil (a Power): a card more each turn');
	let Sp = withHand(['tr-superpotion', 't:zero', 't:zero'], 't:block', { fill: 5 }); Sp = P(Sp, 't:zero'); Sp = P(Sp, 'tr-superpotion');
	A(me(Sp).hand.length === 4 && raw(Sp).discard.length === 0 && raw(Sp).draw.length === 8 - 1 - 4, 'Super Potion shuffles the hand and the discard pile into the deck and draws 4', [me(Sp).hand.length, raw(Sp).draw.length]);
	let Po = withHand(['tr-potion'], 't:block', { fill: 4 }); raw(Po).draw.push({ k: 9002, id: 't:zero' }, { k: 9001, id: 't:hit' }, { k: 9003, id: 't:block' }); Po = P(Po, 'tr-potion');
	const pv = view(Po).pending;
	A(pv && pv.title === 'Take 1 card from your deck' && pv.cards.some((c) => c.k === 9001) && pv.cards.map((c) => c.id).join() === pv.cards.map((c) => c.id).slice().sort().join(), 'Potion shows the whole deck, in an order that does not give away what is on top');
	Po = pickK(Po, 9001);
	A(me(Po).hand.some((c) => c.k === 9001), 'and takes the card picked');
	let Pk = withHand(['t:zero', 'tr-pokemoncommunication']); Pk = P(Pk, 't:zero'); Pk = P(Pk, 'tr-pokemoncommunication');
	A(me(Pk).block === 3 && me(Pk).hand.some((c) => /t:zero/.test(c.id)), 'Pokémon Communication: 3 Block and a card back from the discard pile');
	// ---- at the end of a fight, and across a run
	let Pcl = withHand(['tr-pokemoncenterlady', 't:hit'], 't:hit', { foeHp: 5, hp: 20 }); Pcl = P(Pcl, 'tr-pokemoncenterlady'); Pcl = P(Pcl, 't:hit', foe(Pcl).uid);
	A(Pcl.phase === 'won' && raw(Pcl).hp === 27, 'Pokémon Center Lady (a Power): 7 HP at the end of the combat');
	// REGRESSION (2026-12-15): what an ability does "at the end of each combat" never happened (the fight was marked won
	// before it fired, and nothing runs once a fight is over). Fixed from rules 7; older rules keep the old behaviour.
	{ const reg = (rules) => { let Q = newCombat({ seed: 7, kind: 'normal', rules, you: [{ ...makeYou('bulbasaur', 10, { deck: Array(10).fill('tackle'), hp: 10 }), ability: 'regenerator' }], foe: [{ ...makeFoe('rattata', 3, 'normal', 5, { maxHp: 3 }), ability: null, deck: ['growl'] }] }); const max = Q.units[0].maxHp; Q = act(Q, legal(Q).find((x) => x.t === 'play')); return [Q.phase, Q.units[0].hp, max]; };
		const [ph, hp, max] = reg(Run.RUN_REV), [ph6, hp6] = reg(6);
		A(ph === 'won' && Math.abs(hp - 10 - max * 0.33) < 1, `Regenerator heals a third of max HP at the end of a combat (10 > ${hp} of ${max}): it never did before`, [ph, hp, max]);
		A(ph6 === 'won' && hp6 === 10, 'in a run of rules 6 or older it still does not, so that such a run plays to the same end'); }
	let He = withHand(['tr-helixfossil']); He = P(He, 'tr-helixfossil');
	A(me(He).block === 1 && raw(He).grown['h0:tr-helixfossil'] === 1, 'Helix Fossil: 1 Block the first time');
	const grown = newCombat({ seed: 3, kind: 'normal', rules: Run.RUN_REV, you: [{ ...makeYou('bulbasaur', 10, { deck: Array(10).fill('tr-helixfossil') }), ability: null, grown: { 'tr-helixfossil': 3 } }], foe: [{ ...makeFoe('snorlax', 10, 'normal', 5, { maxHp: 300 }), ability: null, deck: ['t:zero'] }] });
	const g2 = act(grown, legal(grown).find((a) => a.t === 'play'));
	A(view(g2).units[0].block === 7 && g2.units[0].grown['tr-helixfossil'] === 4, 'played for the fourth time in a run, 7');
	{ let R = Run.newRun({ seed: 9, rev: Run.RUN_REV }); const r = lcg(2); let n = 0;
		while (R.phase !== 'map' && n < 50) { R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); n++; }
		R.team[0].deck = Array(10).fill('tr-helixfossil'); const fights = () => R.stats.wins;
		const w0 = fights(); while (fights() < w0 + 2 && R.phase !== 'lost' && n < 900) { R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); n++; }
		A((R.team[0].grown || {})['tr-helixfossil'] >= 1, 'and the run remembers how often it was played, from fight to fight', R.team[0].grown); }
}
// ================================================================= batch 4 in a fight: stances, kept cards, looking at the deck
T('t:skill', {});
{
	const st = (S) => me(S).stance;
	// ---- stances
	let S = withHand(['tr-soothingshore', 'tr-escaperope', 'sx-magmapunch', 'tr-guardspec', 't:energy'], 't:zero', { foe: 'machop' }); S = P(S, 't:energy'); S = P(S, 'tr-soothingshore');
	A(st(S) === 'calm' && me(S).block === 8, 'Soothing Shore: 8 Block, and Calm');
	const e0 = me(S).energy; S = P(S, 'sx-magmapunch', foe(S).uid);
	A(st(S) === 'rage' && me(S).energy === e0 - 2 + 2 && foe(S).hp === 300 - 9, 'Magma Punch: 9 damage, then Rage (leaving Calm gives 2 energy)');
	const b0 = me(S).block; S = P(S, 'tr-guardspec');
	A(me(S).block === b0 + 12, 'Guard Spec.: 3 Block, 9 more in Rage');
	S = P(S, 'tr-escaperope');
	A(st(S) === null && me(S).block === b0 + 12 + 7, 'Escape Rope: 7 Block, and the stance is left');
	let Dh = withHand(['tr-direhit', 'tr-direhit', 'tr-moomoomilk', 'tr-moomoomilk', 't:energy'], 't:zero', { foes: 2 }); Dh = P(Dh, 't:energy'); Dh = P(Dh, 'tr-direhit');
	A(st(Dh) === 'rage' && !foe(Dh).conds.vulnerable, 'Dire Hit: not in Rage, it enters Rage');
	Dh = P(Dh, 'tr-direhit');
	A([0, 1].every((i) => foe(Dh, i).conds.vulnerable === 3), 'in Rage, it applies 3 Vulnerable to ALL enemies');
	Dh = P(Dh, 'tr-moomoomilk'); const dn = me(Dh).hand.length;
	A(st(Dh) === 'calm', 'Moomoo Milk: not in Calm, it enters Calm');
	Dh = P(Dh, 'tr-moomoomilk');
	A(me(Dh).hand.length === dn - 1 + 3, 'in Calm, it draws 3');
	let Xa = withHand(['tr-xattack', 'tr-freshwater', 'tr-xdefend']); Xa = end(Xa);
	A(['xattack', 'freshwater', 'xdefend'].every((n) => me(Xa).hand.some((c) => c.id.endsWith('tr-' + n))) && me(Xa).hand.length === 8, 'X Attack, Fresh Water and X Defend are kept in the hand at the end of the turn');
	Xa = P(Xa, 'tr-xattack'); const xs = st(Xa); Xa = P(Xa, 'tr-freshwater');
	A(xs === 'rage' && st(Xa) === 'calm' && raw(Xa).exhaust.length === 2, 'X Attack enters Rage, Fresh Water Calm; both are Exhausted');
	let Bf = withHand(['tr-boundedfield', 'tr-arcade', 'tr-xattack', 'sx-flap', 't:energy'], 't:zero', { foe: 'machop' }); Bf = P(Bf, 't:energy'); Bf = P(Bf, 'tr-boundedfield'); Bf = P(Bf, 'tr-arcade'); Bf = P(Bf, 'sx-flap', foe(Bf).uid); const bn = me(Bf).hand.length; Bf = P(Bf, 'tr-xattack');
	A(me(Bf).block === 4 && me(Bf).hand.length === bn - 1 + 2 + 1 && me(Bf).hand.some((c) => /sx-flap/.test(c.id)), 'Bounded Field: 4 Block on a change of stance; Arcade: 2 cards on entering Rage; Flap comes back from the discard pile');
	let Sb = withHand(['tr-shellbell', 'tr-freshwater', 't:energy']); Sb = P(Sb, 't:energy'); Sb = P(Sb, 'tr-shellbell'); Sb = P(Sb, 'tr-freshwater'); Sb = end(Sb);
	A(st(Sb) === 'calm', 'Calm lasts from turn to turn');
	let Ic = withHand(['sx-icicle', 'sx-punch'], 't:zero', { foeCard: 't:foehit' }); Ic = P(Ic, 'sx-icicle', foe(Ic).uid);
	A(st(Ic) === 'calm', 'Icicle: Calm if the target intends to attack');
	Ic = P(Ic, 'sx-punch', foe(Ic).uid);
	A(st(Ic) === null, 'Punch: 9 damage, and the stance is left');
	let Er = withHand(['tr-energyroot']); Er = P(Er, 'tr-energyroot'); Er = end(Er);
	A(st(Er) === 'rage' && me(Er).hand.length === 7, 'Energy Root: Rage and 2 more cards at the start of the next turn');
	let Bk = withHand(['tr-blackflute'], 't:zero', { foes: 1 }); const ke = me(Bk).energy; Bk = P(Bk, 'tr-blackflute');
	A(st(Bk) === 'peak' && me(Bk).energy === ke - 1 + 3, 'Black Flute: the Peak (3 energy)');
	Bk = end(Bk);
	A(Bk.phase === 'lost' && raw(Bk).fainted, 'and the Pokemon faints at the start of its next turn');
	let Ru = withHand(['sx-runaround'], 't:zero', { foe: 'geodude' }); Ru = P(Ru, 'sx-runaround', foe(Ru).uid);
	A(st(Ru) === 'rage' && raw(Ru).draw.some((x) => /runaround/.test(x.id)) && !raw(Ru).discard.some((x) => /runaround/.test(x.id)), 'Run Around: Rage, and the card shuffles itself back into the deck');
	// ---- mantra
	let Mn = withHand(['tr-soothebell', 'tr-lavacookie', 'tr-maxether', 'sx-magicalshot', 't:energy'], 't:zero', { foe: 'geodude' }); Mn = P(Mn, 't:energy'); Mn = P(Mn, 'tr-soothebell'); Mn = P(Mn, 'tr-lavacookie');
	A(me(Mn).conds.mantra === 5 && me(Mn).block === 4 && raw(Mn).draw.some((x) => x.id === 'tr-whiteherb'), 'Soothe Bell: 2 Mantra and 4 Block; Lava Cookie: 3 Mantra and a White Herb in the deck');
	Mn = P(Mn, 'tr-maxether');
	A(st(Mn) === 'peak' && !me(Mn).conds.mantra, 'Max Ether: 5 Mantra; at 10 the Pokemon enters its Peak');
	A(dealt(Mn, 'sx-magicalshot')[0] === (12 + 10) * 3, 'Magical Shot: 12, +1 for each Mantra gained this combat (10), tripled at the Peak');
	let Pi = withHand(['tr-pureincense']); Pi = P(Pi, 'tr-pureincense'); Pi = end(Pi);
	A(me(Pi).conds.mantra === 2, 'Pure Incense (a Power): 2 Mantra at the start of each turn');
	// ---- looking at the top of the deck
	let Sc = withHand(['tr-xaccuracy', 'tr-cleansetag', 'sx-mumble', 't:energy'], 't:block', { foe: 'geodude', fill: 6 }); Sc = P(Sc, 't:energy'); Sc = P(Sc, 'tr-cleansetag'); Sc = P(Sc, 'sx-mumble', foe(Sc).uid); Sc = P(Sc, 'tr-xaccuracy');
	const pv = view(Sc).pending;
	A(pv && pv.upTo && pv.cards.length === 3 && me(Sc).block === 7, 'X Accuracy: 7 Block, then the top 3 cards of the deck are shown, any of them to be discarded');
	Sc = pickK(Sc, pv.cards[0].k); Sc = act(Sc, { t: 'done' });
	A(me(Sc).block === 10 && me(Sc).hand.some((c) => /sx-mumble/.test(c.id)), 'looked at: Cleanse Tag gives 3 Block, and Mumble comes back from the discard pile to the hand');
	let Pz = withHand(['tr-peculiarplaza'], 't:block', { fill: 12 }); Pz = P(Pz, 'tr-peculiarplaza'); Pz = end(Pz);
	A(view(Pz).pending && view(Pz).pending.upTo && view(Pz).pending.cards.length === 3 && me(Pz).hand.length === 5, 'Peculiar Plaza (a Power): at the start of each turn the player is shown the top 3 of the deck');
	Pz = act(Pz, { t: 'done' });
	A(!view(Pz).pending && legal(Pz).some((a) => a.t === 'end'), 'and may discard none');
	let Sw = withHand(['sx-sweetsrelay', 'sx-psypunch'], 't:block', { foe: 'geodude', fill: 8 }); Sw = P(Sw, 'sx-sweetsrelay', foe(Sw).uid);
	A(view(Sw).pending && view(Sw).pending.cards.length === 1, 'Sweets Relay shows the top card');
	Sw = act(Sw, { t: 'done' });
	A(me(Sw).block === 2 && foe(Sw).hp === 300 - 3, 'then 2 Block and 3 damage');
	// ---- kept cards
	let Ev = withHand(['tr-everstone', 'sx-speeddive', 'sx-bonebeatdown']); Ev = end(Ev); Ev = end(Ev);
	const bb = me(Ev).hand.find((c) => /bonebeatdown/.test(c.id));
	A(bb && bb.cost === 2, 'Bone Beatdown costs 4, 1 less for each turn it was kept (2 turns: 2)', bb);
	Ev = P(Ev, 'tr-everstone');
	A(me(Ev).block === 5 + 2 * 2, 'Everstone: 5 Block, +2 for each turn kept');
	A(dealt(Ev, 'sx-speeddive')[0] === 7 + 2 * 4, 'Speed Dive: 7 damage, +4 for each turn kept');
	let Pl = withHand(['tr-startingplains', 'sx-bonebeatdown']); Pl = P(Pl, 'tr-startingplains'); Pl = end(Pl);
	A(me(Pl).hand.find((c) => /bonebeatdown/.test(c.id)).cost === 2, 'Starting Plains (a Power): a kept card costs 1 less again for each turn kept (Bone Beatdown after one turn: 2)');
	let Ds = withHand(['sx-doublescratch']); Ds = end(Ds);
	A(me(Ds).hand.some((c) => /doublescratch/.test(c.id)), 'Double Scratch is kept');
	let Te = withHand(['t:hit', 'tr-tea', 't:zero'], 't:zero', { foe: 'geodude' }); Te = P(Te, 't:hit', foe(Te).uid); Te = P(Te, 'tr-tea'); if (view(Te).pending) Te = pickK(Te, view(Te).pending.cards.find((c) => /t:hit/.test(c.id)).k);
	A(st(Te) === 'calm' && me(Te).hand.every((c) => c.why === 'its turn is over') && !legal(Te).some((a) => a.t === 'play'), 'Tea: a card back from the discard pile, Calm, and the Pokemon\'s turn is over: no more cards');
	const keptK = me(Te).hand.find((c) => /t:hit/.test(c.id)).k; Te = end(Te);
	A(me(Te).hand.some((c) => c.k === keptK) && !me(Te).hand.some((c) => c.why === 'its turn is over'), 'the card taken back is kept for the next turn, when cards can be played again');
	// ---- what the last card was
	let Lk = withHand(['t:skill', 'sx-hook', 'sx-tailwhap', 'sx-leafstep', 'tr-lemonade'], 't:skill', { foe: 'geodude' }); Lk = P(Lk, 't:skill'); Lk = P(Lk, 'sx-hook', foe(Lk).uid);
	A(foe(Lk).conds.vulnerable === 1, 'Hook: 1 Vulnerable if the last card played was a Skill');
	const le = me(Lk).energy; Lk = P(Lk, 'sx-tailwhap', foe(Lk).uid);
	A(me(Lk).energy === le, 'Tail Whap gives its energy back if the last card was an Attack');
	Lk = P(Lk, 'sx-leafstep', foe(Lk).uid);
	A(foe(Lk).conds.weak === 1, 'Leaf Step: 1 Weak if the last card was an Attack');
	let Lm = withHand(['t:skill', 'tr-lemonade'], 't:skill'); const ln = me(Lm).hand.length; Lm = P(Lm, 't:skill'); Lm = P(Lm, 'tr-lemonade');
	A(me(Lm).block === 6 && me(Lm).hand.length === ln, 'Lemonade: 6 Block, and 2 cards if the last card was a Skill');
	// ---- the rest
	let Dk = withHand(['tr-destinyknot', 'tr-destinyknot', 't:energy'], 't:zero', { foes: 2 }); Dk = P(Dk, 't:energy'); Dk = P(Dk, 'tr-destinyknot', 'f0'); Dk = P(Dk, 'tr-destinyknot', 'f1');
	A(foe(Dk, 0).hp === 300 - 16 && foe(Dk, 1).hp === 300 - 8, 'Destiny Knot: 8 Mark, then ALL enemies lose HP equal to their Mark (the first: 8 and 8 again)');
	let Wl = withHand(['tr-widelens', 'tr-pokedoll', 'tr-ether']); Wl = P(Wl, 'tr-widelens'); Wl = P(Wl, 'tr-pokedoll');
	A(me(Wl).block === 10 && me(Wl).hand.some((c) => c.id === 'tr-maxpotion') && raw(Wl).draw.some((x) => x.id === 'tr-whiteherb'), 'Wide Lens: 6 Block and a White Herb in the deck; Poké Doll: 4 Block and a Max Potion in the hand');
	let Wf = withHand(['tr-whiteflute', 'sx-razorfin', 't:energy'], 't:zero', { foe: 'geodude' }); Wf = P(Wf, 't:energy'); Wf = P(Wf, 'tr-whiteflute'); Wf = P(Wf, 'sx-razorfin', foe(Wf).uid);
	A(me(Wf).hand.filter((c) => c.id === 'sx-waterarrow').length === 1, 'Razor Fin adds a Water Arrow to the hand');
	Wf = end(Wf);
	A(me(Wf).hand.filter((c) => c.id === 'sx-waterarrow').length === 2, 'White Flute (a Power) adds one each turn; a Water Arrow is kept until it is played');
	let Sd = withHand(['tr-stardust']); Sd = P(Sd, 'tr-stardust'); Sd = end(Sd);
	A(me(Sd).hand.some((c) => c.id === 'tr-elixir+') && me(Sd).conds.collect === 2, 'Stardust (X, with 3 energy): an upgraded Elixir at the start of each of the next 3 turns');
	const se = me(Sd).energy; Sd = P(Sd, 'tr-elixir+');
	A(me(Sd).energy === se + 2, 'an upgraded Elixir gives 2 energy');
	let Mb = withHand(['tr-machobrace']); Mb = P(Mb, 'tr-machobrace'); Mb = end(Mb);
	A(me(Mb).conds.strength === 3 && me(Mb).conds.dexterity === 3 && me(Mb).energy === 2, 'Macho Brace (a Power): 3 Strength, 3 Dexterity, 1 energy less each turn');
	let Mz = withHand(['tr-mesagoza']); Mz = P(Mz, 'tr-mesagoza');
	A(view(Mz).pending && view(Mz).pending.kind === 'discover' && view(Mz).pending.cards.every((c) => CARD.get(c.id).kind === 'attack'), 'Mesagoza offers one of three Attacks');
	let Kr = withHand(['tr-kidsroom', 't:energy']); Kr = P(Kr, 't:energy'); Kr = P(Kr, 'tr-kidsroom'); Kr = end(Kr);
	A([...raw(Kr).draw, ...raw(Kr).hand].some((x) => x.id === 'tr-whiteherb'), 'Kid\'s Room (a Power): a White Herb into the deck at the end of each turn');
	let Sm = withHand(['tr-smokeball', 'sx-magnumpunch', 't:hit'], 't:zero', { foe: 'geodude' });
	A(whyOf(Sm, 'sx-magnumpunch') === 'only as the one Attack in hand', 'Magnum Punch can\'t be played beside another Attack');
	Sm = P(Sm, 't:hit', foe(Sm).uid); Sm = P(Sm, 'tr-smokeball');
	A(me(Sm).hand.find((c) => /magnumpunch/.test(c.id)).cost === 0, 'Smoke Ball: 8 Block, and the next Attack costs 0');
	const sme = me(Sm).energy; Sm = P(Sm, 'sx-magnumpunch', foe(Sm).uid);
	A(me(Sm).energy === sme && !me(Sm).conds.freeAttack, 'once');
	let Bl = withHand(['tr-blueflute', 't:block', 't:block'], 't:zero', { foes: 2 }); Bl = P(Bl, 'tr-blueflute'); Bl = P(Bl, 't:block'); Bl = P(Bl, 't:block');
	A([0, 1].every((i) => foe(Bl, i).conds.weak === 2), 'Blue Flute: each gain of Block that turn applies 1 Weak to ALL enemies');
	let Fs = withHand(['tr-firestone', 't:hit', 't:hit']); Fs = P(Fs, 'tr-firestone'); const [f1, Fs2] = dealt(Fs, 't:hit');
	A(f1 === 11 && dealt(Fs2, 't:hit')[0] === 6, 'Fire Stone: the next Attack deals 5 more, once');
	let Eg = withHand(['tr-mysteryegg']); Eg = P(Eg, 'tr-mysteryegg');
	A(raw(Eg).draw.some((x) => x.id === 'tr-oddkeystone'), 'Mystery Egg shuffles an Odd Keystone into the deck (which makes a Rainbow Wing)');
	let Rw = withHand(['tr-rainbowwing', 't:energy'], 't:zero', { foes: 2 }); Rw = P(Rw, 't:energy'); Rw = P(Rw, 'tr-rainbowwing'); Rw = end(Rw);
	A([0, 1].every((i) => foe(Rw, i).hp === 250), 'Rainbow Wing (a Power): 50 damage to ALL enemies at the end of each turn');
	let Ma = withHand(['tr-metalalloy'], 't:zero', { fill: 0 }); Ma = P(Ma, 'tr-metalalloy');
	const pike = raw(Ma).draw.find((x) => x.id === 'sx-pike');
	A(pike && pike.xv === 3, 'Metal Alloy (X, with 3 energy) shuffles a Pike that hits 3 times into the deck');
	Ma = end(Ma);
	A(dealt(Ma, 'sx-pike')[0] === 27 && me(P(Ma, 'sx-pike', foe(Ma).uid)).energy === 2, 'the Pike costs 1 and hits its 3 times for 9');
	let Sp = fight(['tr-starpiece', ...Array(4).fill('t:zero')]);
	A(me(Sp).hand.filter((c) => c.id === 'tr-elixir').length === 2 && raw(Sp).exhaust.some((x) => x.id === 'tr-starpiece') && me(Sp).hand.length === 6, 'Star Piece: drawn, it becomes 2 Elixirs and is Exhausted');
	let Mx = withHand(['tr-maxelixir', 't:energy']); Mx = P(Mx, 't:energy'); Mx = P(Mx, 'tr-maxelixir'); Mx = end(Mx); const m1 = me(Mx).energy; Mx = end(Mx);
	A(m1 === 4 && me(Mx).energy === 5, 'Max Elixir (a Power): 1 more energy on the next turn, 2 more on the one after', [m1, me(Mx).energy]);
	let Mb2 = withHand(['tr-masterball', 'tr-masterball'], 't:zero', { foes: 2 }); Mb2.units.find((u) => u.uid === 'f0').hp = 30; Mb2 = P(Mb2, 'tr-masterball', 'f0'); Mb2 = P(Mb2, 'tr-masterball', 'f1');
	A(foe(Mb2, 0).fainted && foe(Mb2, 1).hp === 300, 'Master Ball: a target with 30 HP or less faints; one with more is untouched');
	let Lc = withHand(['tr-lightclay', 'tr-pokedoll', 't:energy']); Lc = P(Lc, 't:energy'); Lc = P(Lc, 'tr-lightclay'); Lc = P(Lc, 'tr-pokedoll');
	A(me(Lc).hand.some((c) => c.id === 'tr-maxpotion+'), 'Light Clay (a Power): a card made during combat is made upgraded');
	let Dd = withHand(['tr-dubiousdisc', 't:energy'], 't:block', { fill: 1 }); raw(Dd).draw.push({ k: 9100, id: 't:hit' }, { k: 9101, id: 't:block' }); Dd = P(Dd, 't:energy'); Dd = P(Dd, 'tr-dubiousdisc');
	Dd = pickK(Dd, 9101);
	A(me(Dd).block === 10 && raw(Dd).exhaust.some((x) => x.id === 't:block'), 'Dubious Disc plays a card of the deck twice and Exhausts it', me(Dd).block);
	let Jo = withHand(['tr-journal', 'tr-focusband', 't:energy'], 't:zero', { fill: 12 }); Jo = P(Jo, 't:energy'); Jo = P(Jo, 'tr-journal');
	A(me(Jo).hand.length === 10, 'Journal draws until the hand is full (10)');
	Jo = P(Jo, 'tr-focusband');
	A(me(Jo).block === 27, 'Focus Band: 3 Block for each card in the hand (9: 27)');
	let Cb = withHand(['tr-cabbie', 't:hit'], 't:hit', { foeCard: 't:foehit', foe: 'geodude' }); const ch = me(Cb).hp, cr = Cb.round; Cb = P(Cb, 'tr-cabbie');
	A(me(Cb).hand.every((c) => c.why === 'its turn is over'), 'Cabbie: the Pokemon\'s turn is over');
	Cb = end(Cb);
	A(Cb.phase === 'player' && me(Cb).hp === ch && me(Cb).energy === 3 && me(Cb).hand.length === 5 && legal(Cb).some((a) => a.t === 'play') && foe(Cb).intent, 'and another turn begins at once: the enemy has not acted, and still intends what it did');
	Cb = end(Cb);
	A(me(Cb).hp < ch, 'after that turn the enemy acts as usual');
	let Lg = withHand(['tr-legendcharm', 't:energy']); Lg = P(Lg, 't:energy'); Lg = P(Lg, 'tr-legendcharm');
	const lp = view(Lg).pending;
	A(lp && lp.title === 'Choose one' && lp.cards.map((c) => c.id).join() === 'tr-protein,tr-iron,tr-nugget', 'Legend Charm offers its three choices');
	const L1 = pickK(Lg, 0), L2 = pickK(Lg, 1), L3 = pickK(Lg, 2);
	A(me(L1).conds.strength === 3 && me(L2).conds.plating === 3 && L3.reward.bonus === 25 && !me(L1).hand.some((c) => c.id === 'tr-protein'), 'the one chosen happens at once: 3 Strength, or 3 Plating, or 25 more Poké Dollars');
	const L2e = end(L2);
	A(me(L2e).block === 0 && raw(L2).c.plating === 3, 'Plating gives its Block at the end of each turn (it is there for the enemy\'s attack)');
	// ---- attacks
	let Ws = withHand(['sx-wavesplash', 'sx-dazzledance'], 't:zero', { foes: 3, foe: 'machop' }); Ws = P(Ws, 'sx-wavesplash', 'f0');
	A(foe(Ws, 0).hp === 300 - 21, 'Wave Splash: 7 for each enemy in the combat (3: 21)');
	let Cs = withHand(['sx-cellstorm', 't:hit'], 't:zero', { foes: 2, foe: 'snorlax' }); Cs = P(Cs, 'sx-cellstorm');
	A([0, 1].every((i) => foe(Cs, i).hp === 288) && me(Cs).hand.every((c) => c.why === 'its turn is over'), 'Cell Storm: 12 to ALL enemies, and the Pokemon\'s turn is over');
	let Gl = withHand(['sx-glide'], 't:zero', { foe: 'geodude' }); Gl = P(Gl, 'sx-glide', foe(Gl).uid);
	A(raw(Gl).draw.some((x) => x.id === 'sx-jetheadbutt'), 'Glide shuffles a Jet Headbutt (20 damage for nothing, kept, Exhausted) into the deck');
	let Md = withHand(['sx-meddle', 't:hit', 't:hit', 't:energy']); Md = P(Md, 'sx-meddle', foe(Md).uid); Md = P(Md, 't:hit', foe(Md).uid); Md = P(Md, 't:hit', foe(Md).uid);
	A(me(Md).block === 4, 'Meddle: each Attack on that enemy afterwards gives 2 Block');
	let Sk = withHand(['sx-smack']); Sk = P(Sk, 'sx-smack', foe(Sk).uid);
	A(me(Sk).block === 9, 'Smack: Block equal to the damage it dealt');
	let Ki = withHand(['sx-kick'], 't:zero', { foe: 'geodude' }); const kn = me(Ki).hand.length; Ki = P(Ki, 'sx-kick', foe(Ki).uid);
	A(me(Ki).hand.length === kn - 1 + 2, 'Kick: 15 damage and 2 cards');
	let Zz = withHand(['sx-zzzap'], 't:zero', { foes: 2, foe: 'machop' }); Zz = P(Zz, 'sx-zzzap');
	A(600 - foe(Zz, 0).hp - foe(Zz, 1).hp === 25, 'Zzzap: 5 damage to a random enemy, 5 times');
	// ---- for the run
	let Hy = withHand(['sx-hypnoblast'], 't:zero', { foeHp: 5 }); Hy = P(Hy, 'sx-hypnoblast', foe(Hy).uid);
	A(Hy.phase === 'won' && raw(Hy).runUpgrade === 1, 'Hypnoblast: knocking its target out earns an upgrade for the run');
	{ let R = Run.newRun({ seed: 12, rev: Run.RUN_REV }); const r = lcg(4); let n = 0;
		while (!R.combat && n < 80) { R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); n++; }
		const money0 = R.money, ups0 = R.team[0].deck.filter((k) => CARD.get(k).up).length; const u = R.combat.units.find((x) => x.side === 'you'); u.runUpgrade = 1; R.combat.reward.bonus = 25; for (const x of R.combat.units) if (x.side === 'foe') x.hp = 1;
		while (R.combat && n < 500) { R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); n++; }
		A(!R.combat && R.team[0].deck.filter((k) => CARD.get(k).up).length === ups0 + 1 && R.money >= money0 + 25, 'after the fight the run upgrades a random card of that Pokemon\'s deck, and the 25 Poké Dollars are added to the winnings', [R.money - money0]); }
}
// ================================================================= batch 5 in a fight: cards of no character, and the curses
T('t:cost2', { cost: 2, fx: [{ op: 'block', n: 5 }] });
{
	// ---- Trainer cards
	let S = withHand(['tr-sodapop', 'tr-carbos', 'tr-hpup', 'tr-calcium'], 't:zero', { hp: 20, fill: 8 }); const n0 = me(S).hand.length; S = P(S, 'tr-sodapop'); S = P(S, 'tr-carbos'); S = P(S, 'tr-hpup'); S = P(S, 'tr-calcium');
	A(me(S).hp === 24 && me(S).block === 8 && me(S).hand.length === n0 - 4 + 1 + 3 && me(S).energy === 3, 'Soda Pop: 4 HP; Carbos: 2 Block and a card; HP Up: 6 Block; Calcium: 3 cards; all for nothing');
	let La = withHand(['tr-laxincense'], 't:zero', { foeCard: 't:foehit' }); const base = (() => { let N = withHand(['t:zero'], 't:zero', { foeCard: 't:foehit' }); const h = me(N).hp; N = end(N); return h - me(N).hp; })();
	La = P(La, 'tr-laxincense', foe(La).uid); const lh = me(La).hp; La = end(La);
	A(base > 0 && me(La).hp === lh && !foe(La).conds.strength, 'Lax Incense: the target loses 9 Strength for its turn (its hit does nothing), and has it back afterwards');
	let Hp = withHand(['t:zero', 't:zero', 'tr-healpowder'], 't:zero', { fill: 2 }); Hp = P(Hp, 't:zero'); Hp = P(Hp, 't:zero'); Hp = P(Hp, 'tr-healpowder');
	A(raw(Hp).discard.length === 1 && raw(Hp).draw.length === 1 && me(Hp).hand.length === 3, 'Heal Powder shuffles the discard pile into the deck and draws a card');
	let Or = withHand(['tr-oldrod']); Or = P(Or, 'tr-oldrod');
	A(view(Or).pending && view(Or).pending.cards.length === 3, 'Old Rod offers one of three cards');
	Or = pickK(Or, 1);
	A(me(Or).hand.some((c) => !/^(t:|h\d+:)/.test(c.id) && c.cost === 0), 'the one taken costs 0 this turn');
	let Pu = withHand(['tr-ppup', 't:cost2', 'sx-bonebeatdown']); Pu = P(Pu, 'tr-ppup');
	A(me(Pu).hand.find((c) => /t:cost2/.test(c.id)).cost === 1 && me(Pu).hand.find((c) => /bonebeatdown/.test(c.id)).cost === 1, 'PP Up: the cards in hand cost 1 at most this turn (a 2 and a 4 both cost 1)');
	Pu = end(Pu);
	A(me(Pu).hand.find((c) => /bonebeatdown/.test(c.id)).cost === 3, 'next turn they cost what they did (the kept one 1 less for its turn kept)');
	let Le = withHand(['tr-letter', 't:cost2'], 't:zero', { fill: 0 }); Le = P(Le, 'tr-letter');
	const bottom = raw(Le).draw[raw(Le).draw.length - 1];
	A(/t:cost2/.test(bottom.id) && bottom.free === true, 'Letter puts a card under the deck, free until it is played');
	let Qb = withHand(['tr-quickball', 't:hit'], 't:zero', { fill: 8 }), Qn = withHand(['tr-quickball'], 't:zero', { fill: 8 }); const q0 = me(Qn).hand.length; Qb = P(Qb, 'tr-quickball'); Qn = P(Qn, 'tr-quickball');
	A(me(Qn).hand.length === q0 - 1 + 2 && me(Qb).hand.length === q0 - 1, 'Quick Ball draws 2 with no Attack in hand, and nothing with one');
	let Gr = withHand(['tr-goodrod', 'tr-prismscale']); const had = new Set(me(Gr).hand.map((c) => c.k)); Gr = P(Gr, 'tr-goodrod'); const g1 = me(Gr).hand.filter((c) => !had.has(c.k)); Gr = P(Gr, 'tr-prismscale');
	const g2 = me(Gr).hand.filter((c) => !had.has(c.k));
	A(g1.length === 1 && CARD.get(g1[0].id).trainer && g2.length === 1 + 3 && g2.every((c) => CARD.get(c.id).trainer && CARD.get(c.id).r !== 'S') && g2.filter((c) => c.cost === 0).length >= 3, 'Good Rod adds a random Trainer card; Prism Scale (X, with 3 energy) three, free this turn', g2.map((c) => c.id));
	let Pm = withHand(['tr-ppmax', 't:cost2'], 't:cost2', { fill: 6 }); Pm = P(Pm, 'tr-ppmax');
	const free = raw(Pm).hand.find((x) => x.zero);
	A(!!free && me(Pm).hand.find((c) => c.k === free.k).cost === 0, 'PP Max: a random card of the hand costs 0');
	Pm = end(Pm); Pm = end(Pm); Pm = end(Pm);
	const again = [...raw(Pm).hand, ...raw(Pm).draw, ...raw(Pm).discard].find((x) => x.k === free.k);
	A(again && again.zero === true, 'for the rest of the combat');
	let An = withHand(['tr-antidote'], 't:zero', { foeCard: 't:vuln' }); An = P(An, 'tr-antidote'); An = end(An);
	A(!me(An).conds.vulnerable, 'Antidote: a Ward turns the next harmful condition away');
	let Pr = withHand(['tr-protector', 't:block']); Pr = P(Pr, 'tr-protector'); Pr = P(Pr, 't:block');
	A(me(Pr).block === 30 && me(Pr).conds.noBlockGain === 2, 'Protector: 30 Block, then no Block from cards');
	Pr = end(Pr); Pr = end(Pr); Pr = end(Pr);
	const b0 = me(Pr).block, blk = me(Pr).hand.find((c) => /t:block/.test(c.id)); if (blk) Pr = act(Pr, legal(Pr).find((a) => a.t === 'play' && a.h === blk.h));
	A(!me(Pr).conds.noBlockGain && (!blk || me(Pr).block === b0 + 5), 'for 2 turns; after that a card gives Block again');
	let Bh = withHand(['tr-burnheal', 't:zero', 't:hit', 't:block', 't:zero']); Bh = P(Bh, 'tr-burnheal');
	A(view(Bh).pending && view(Bh).pending.upTo && view(Bh).pending.need === 3, 'Burn Heal asks which cards, up to 3, to Exhaust');
	Bh = pickK(Bh, view(Bh).pending.cards[0].k); Bh = pickK(Bh, view(Bh).pending.cards[1].k); Bh = act(Bh, { t: 'done' });
	A(raw(Bh).exhaust.length === 3 && me(Bh).hand.length === 2, 'two picked, then "done": those two are Exhausted (and the card itself)');
	let Ug = withHand(['tr-upgrade', 't:energy'], 'tackle', { fill: 8 }); Ug = P(Ug, 'tr-upgrade');
	A([...raw(Ug).hand, ...raw(Ug).draw].filter((x) => x.id === 'tackle+').length === 8 && ![...raw(Ug).hand, ...raw(Ug).draw].some((x) => x.id === 'tackle'), 'Up-Grade upgrades every card of the deck for the combat');
	let Nb = withHand(['tr-nestball', 'tr-repeatball', 't:energy']); Nb = P(Nb, 't:energy'); const d0 = raw(Nb).draw.length; Nb = P(Nb, 'tr-nestball'); Nb = P(Nb, 'tr-repeatball');
	const made = raw(Nb).draw.filter((x) => x.zero);
	A(raw(Nb).draw.length === d0 + 6 && made.length === 6 && made.filter((x) => CARD.get(x.id).kind === 'skill').length === 3 && made.filter((x) => CARD.get(x.id).kind === 'attack').length === 3, 'Nest Ball and Repeat Ball shuffle 3 random Skills and 3 random Attacks into the deck, free for the combat');
	let Lu = withHand(['tr-lureball', 't:energy']); Lu = P(Lu, 't:energy'); Lu = P(Lu, 'tr-lureball'); Lu = end(Lu);
	A(me(Lu).hand.filter((c) => !/^(t:|h\d+:)/.test(c.id) && CARD.get(c.id).trainer).length === 1, 'Lure Ball (a Power): a random Trainer card at the start of each turn');
	let Li = withHand(['tr-luckincense', 't:energy'], 't:block', { fill: 12 }); Li = P(Li, 't:energy'); Li = P(Li, 'tr-luckincense'); Li = end(Li);
	A(me(Li).block === 5 && me(Li).hand.length === 5 && !view(Li).pending, 'Luck Incense (a Power): the top card of the deck is played at the start of each turn');
	let Rs = withHand(['tr-redscarf', 't:zero', 't:zero', 't:zero', 't:zero'], 't:zero', { foes: 2 }); Rs = P(Rs, 'tr-redscarf'); for (let i = 0; i < 4; i++) Rs = P(Rs, 't:zero');
	A([0, 1].every((i) => foe(Rs, i).hp === 290), 'Red Scarf (a Power): the fifth card of a turn deals 10 to ALL enemies');
	let Rc = withHand(['tr-razorclaw', 't:vuln', 't:vuln']); Rc = P(Rc, 'tr-razorclaw'); Rc = P(Rc, 't:vuln', foe(Rc).uid); Rc = P(Rc, 't:vuln', foe(Rc).uid);
	A(foe(Rc).hp === 290, 'Razor Claw (a Power): each harmful condition a card applies to an enemy costs it 5 HP');
	let Sr = withHand(['tr-superrod', 'tr-netball'], 't:zero', { fill: 0 }); raw(Sr).draw.push({ k: 9200, id: 't:hit' }, { k: 9201, id: 't:block' }, { k: 9202, id: 't:hit' }, { k: 9203, id: 't:block' }); Sr = P(Sr, 'tr-superrod');
	A(view(Sr).pending && view(Sr).pending.cards.every((c) => c.id === 't:block'), 'Super Rod offers the Skills of the deck');
	Sr = pickK(Sr, 9203); Sr = P(Sr, 'tr-netball');
	A(view(Sr).pending && view(Sr).pending.cards.every((c) => c.id === 't:hit'), 'Net Ball the Attacks');
	Sr = pickK(Sr, 9200);
	A(me(Sr).hand.some((c) => c.k === 9203) && me(Sr).hand.some((c) => c.k === 9200), 'each puts the one picked into the hand');
	let Mg = withHand(['tr-magmarizer'], 't:zero', { foes: 2 }); Mg = P(Mg, 'tr-magmarizer'); Mg = end(Mg); Mg = end(Mg);
	A([0, 1].every((i) => foe(Mg, i).hp === 300), 'Magmarizer: nothing for two turns');
	Mg = end(Mg);
	A([0, 1].every((i) => foe(Mg, i).hp === 260), 'at the end of the third, 40 damage to ALL enemies');
	let Fc = withHand(['tr-famechecker', 't:hit'], 't:zero', { fill: 8 }); Fc = P(Fc, 'tr-famechecker'); Fc = pickK(Fc, view(Fc).pending.cards.find((c) => /t:hit/.test(c.id)).k);
	A(/t:hit/.test(raw(Fc).draw[0].id), 'Fame Checker: 2 cards, then a card of the hand goes on top of the deck');
	let Hb = withHand(['tr-heavyball'], 't:zero', { fill: 0 }); raw(Hb).draw.push(...[0, 1, 2, 3].map((i) => ({ k: 9300 + i, id: 't:hit' })), { k: 9310, id: 't:block' }); Hb = P(Hb, 'tr-heavyball');
	A(me(Hb).hand.filter((c) => c.id === 't:hit').length === 3 && !me(Hb).hand.some((c) => c.id === 't:block'), 'Heavy Ball puts 3 random Attacks from the deck into the hand');
	let Sy = withHand(['tr-spookyplate', 'tr-zinc'], 't:zero', { foeCard: 't:foehit' }); Sy = P(Sy, 'tr-zinc'); const zh = me(Sy).hp; Sy = P(Sy, 'tr-spookyplate'); Sy = end(Sy);
	A(me(Sy).conds.strength === 2 && zh - me(Sy).hp === 1, 'Zinc: 3 HP for 2 Strength; Spooky Plate: Intangible, the enemy\'s hit costs 1 HP');
	// ---- attacks
	let Bt = fight([...Array(11).fill('t:zero'), 'sx-blowthrough'], { foes: 2, foe: 'machop' });
	A(me(Bt).hand.some((c) => c.id === 'sx-blowthrough'), 'Blow Through is innate');
	let Ts = withHand(['sx-tailsmack', 'sx-sharpfang'], 't:zero', { hp: 20, foe: 'machop' }); const tn = me(Ts).hand.length; Ts = P(Ts, 'sx-tailsmack', foe(Ts).uid); Ts = P(Ts, 'sx-sharpfang', foe(Ts).uid);
	A(me(Ts).hand.length === tn - 2 + 1 && me(Ts).hp === 22, 'Tail Smack: 3 damage and a card; Sharp Fang: 7 damage and 2 HP');
	let Sp = withHand(['sx-superpsybolt'], 't:zero', { fill: 9 });
	A(dealt(Sp, 'sx-superpsybolt')[0] === 5, 'Super Psy Bolt deals damage equal to the cards in the deck (5)');
	let Ly = withHand(['sx-lycanfang'], 't:zero', { foeHp: 5 }); Ly = P(Ly, 'sx-lycanfang', foe(Ly).uid);
	A(Ly.phase === 'won' && Ly.reward.bonus === 20, 'Lycanfang: knocking its target out wins 20 more Poké Dollars');
	let F1 = withHand(['sx-fireclaws'], 't:zero', { foe: 'machop' });
	A(dealt(F1, 'sx-fireclaws')[0] === 15 && !(raw(P(F1, 'sx-fireclaws', 'f0')).grown || {})['h0:sx-fireclaws'], 'Fire Claws: 15 damage; it does not grow without a knock-out');
	const grownFight = newCombat({ seed: 3, kind: 'normal', rules: Run.RUN_REV, you: [{ ...makeYou('bulbasaur', 10, { deck: Array(10).fill('sx-fireclaws') }), ability: null, grown: { 'sx-fireclaws': 2 } }], foe: [0, 1].map((i) => ({ ...makeFoe('machop', 10, 'normal', 5 + i, { maxHp: i ? 300 : 10 }), ability: null, deck: ['t:zero'] })) });
	const gf = act(grownFight, legal(grownFight).find((a) => a.t === 'play' && a.tgt === 'f0'));
	A(gf.units.find((u) => u.uid === 'f0').fainted && gf.units[0].grown['sx-fireclaws'] === 3, 'with 2 knock-outs behind it in the run it deals 21, and a knock-out counts one more');
	// ---- curses
	let Cu = withHand(['cu-blacksludge', 'cu-oddincense', 'cu-crackedpot', 'cu-lostitem', 'cu-ironball'], 't:zero', { hp: 30 });
	A(['blacksludge', 'oddincense', 'crackedpot', 'lostitem', 'ironball'].every((n) => whyOf(Cu, 'cu-' + n) === 'unplayable'), 'curses can\'t be played');
	Cu = end(Cu);
	A(raw(Cu).hp === 30 - 2 - 5 && me(Cu).conds.weak === 1 && me(Cu).conds.frail === 1, 'at the end of the turn: Black Sludge costs 2 HP, Lost Item 1 HP for each card in hand (5), Odd Incense gives 1 Weak and Cracked Pot 1 Frail for the next turn', [raw(Cu).hp, me(Cu).conds]);
	let Sl = withHand(['cu-slowpoketail', 't:zero', 't:zero', 't:zero', 't:zero']); Sl = P(Sl, 't:zero'); Sl = P(Sl, 't:zero'); Sl = P(Sl, 't:zero');
	A(whyOf(Sl, 't:zero') === 'no more cards this turn', 'Slowpoketail: no more than 3 cards a turn while it is in the hand');
	let Rz = withHand(['cu-razorfang', 't:zero', 't:zero'], 't:zero', { hp: 30 }); Rz = P(Rz, 't:zero'); Rz = P(Rz, 't:zero');
	A(me(Rz).hp === 28, 'Razor Fang: 1 HP for each card played while it is in the hand');
	let Lt = withHand(['cu-laggingtail', 'cu-riftprism', 'cu-clearbell']); Lt = end(Lt);
	A(['laggingtail', 'riftprism'].every((n) => raw(Lt).exhaust.some((x) => x.id.endsWith('cu-' + n))) && !raw(Lt).exhaust.some((x) => x.id.endsWith('cu-clearbell')), 'Lagging Tail and Rift Prism are ethereal: gone at the end of the turn; Clear Bell stays');
	let Gt = fight(['cu-goldteeth', 'cu-gripclaw', ...Array(10).fill('t:zero')]);
	A(me(Gt).hand.some((c) => c.id === 'cu-goldteeth') && me(Gt).hand.some((c) => c.id === 'cu-gripclaw') && me(Gt).hand.find((c) => c.id === 'cu-goldteeth').cost === 1, 'Gold Teeth and Grip Claw are innate; Gold Teeth can be played, for 1');
	const Gt2 = end(Gt);
	A(raw(Gt2).hand.some((x) => x.id === 'cu-goldteeth') || raw(Gt2).draw[0].id === 'cu-goldteeth' || [...raw(Gt2).hand, ...raw(Gt2).draw].filter((x) => x.id === 'cu-goldteeth').length >= 1, 'left in the hand, Gold Teeth puts a copy of itself on top of the deck');
	const Gt3 = act(Gt, legal(Gt).find((a) => a.t === 'play' && me(Gt).hand[a.h].id === 'cu-goldteeth'));
	A(raw(Gt3).exhaust.some((x) => x.id === 'cu-goldteeth') && me(Gt3).energy === 2, 'played, it is Exhausted');
	let Rp = withHand(['cu-reapercloth', 'tr-fieldblower'], 't:hit'); Rp = P(Rp, 'tr-fieldblower');
	A(me(Rp).hand.some((c) => c.id === 'cu-reapercloth'), 'Reaper Cloth: Exhausted, it is back in the hand');
	// ---- in a run: what can't be removed, and what removal costs
	{ let R = Run.newRun({ seed: 14, rev: Run.RUN_REV }); const r = lcg(6); let n = 0;
		while (R.phase !== 'map' && n < 50) { R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); n++; }
		R.team[0].deck = [...R.team[0].deck, 'cu-clearbell', 'cu-tinymushroom', 'cu-ironball'];
		R.phase = 'rest'; R.pending = { rest: true };   // (a Pokemon Center, as the run makes one)
		const L = Run.legalRun(R), idx = (id) => R.team[0].deck.indexOf(id), can = (id) => L.some((a) => a.t === 'forget' && a.m === 0 && a.k === idx(id));
		A(R.phase === 'rest' && idx('cu-clearbell') >= 0 && !can('cu-clearbell') && can('cu-ironball') && can('cu-tinymushroom') && !L.some((a) => a.t === 'upgrade' && a.m === 0 && /^cu-/.test(R.team[0].deck[a.k])), 'at a Pokemon Center a curse may be forgotten, but not one that can\'t be removed; and no curse can be upgraded', R.phase);
		const before = R.team[0].maxHp, R2 = Run.actRun(JSON.parse(JSON.stringify(R)), { t: 'forget', m: 0, k: idx('cu-tinymushroom') }), R3 = Run.actRun(JSON.parse(JSON.stringify(R)), { t: 'forget', m: 0, k: idx('cu-ironball') });
		A(R2.team[0].maxHp === before - 3 && !R2.team[0].deck.includes('cu-tinymushroom') && R3.team[0].maxHp === before, 'forgetting Tinymushroom costs 3 max HP; forgetting another curse costs nothing');
		A(throws(() => Run.actRun(JSON.parse(JSON.stringify(R)), { t: 'forget', m: 0, k: idx('cu-clearbell') })), 'and an action to remove Clear Bell is refused'); }
}
for (const k of [...CARD.keys()]) if (/^(t:|h\d+:)/.test(k)) CARD.delete(k);

// ================================================================= runs recorded under rules 5 still play to the same end
{
	const Rec = await import('../../pokespire/js/record.js');
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules5_records.json'), 'utf8'));
	const bad = OLD.filter((r) => { const out = Rec.replay(r.seed, r.campaign, r.acts); return !(out && out.done && out.n === Rec.count(r.acts) && out.R.rev === 5 && same(digest(out.R), r.end) && out.R.team.every((m) => m.deck.every((k) => !(CARD.get(k) || {}).since))); });
	A(OLD.length === 6 && OLD.every((r) => Rec.rulesOf(r.acts) === 5) && bad.length === 0, 'the six runs recorded under rules 5 play to the very same end, and hold no card of batch 2', bad.map((r) => r.seed));
	const OLD6 = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules6_records.json'), 'utf8'));
	const bad6 = OLD6.filter((r) => { const out = Rec.replay(r.seed, r.campaign, r.acts); return !(out && out.done && out.n === Rec.count(r.acts) && out.R.rev === 6 && same(digest(out.R), r.end) && out.R.team.every((m) => m.deck.every((k) => ((CARD.get(k) || {}).since || 5) <= 6))); });
	A(OLD6.length === 6 && OLD6.every((r) => Rec.rulesOf(r.acts) === 6) && OLD6.some((r) => r.end.phase === 'won') && bad6.length === 0, 'the six runs recorded under rules 6 play to the very same end, and hold no card of batch 3', bad6.map((r) => r.seed));
	const OLD7 = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules7_records.json'), 'utf8'));
	const bad7 = OLD7.filter((r) => { const out = Rec.replay(r.seed, r.campaign, r.acts); return !(out && out.done && out.n === Rec.count(r.acts) && out.R.rev === 7 && same(digest(out.R), r.end) && out.R.team.every((m) => m.deck.every((k) => ((CARD.get(k) || {}).since || 5) <= 7))); });
	A(OLD7.length === 6 && OLD7.every((r) => Rec.rulesOf(r.acts) === 7) && bad7.length === 0, 'the six runs recorded under rules 7 play to the very same end, and hold no card of batch 4', bad7.map((r) => r.seed));
	const OLD8 = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules8_records.json'), 'utf8'));
	const bad8 = OLD8.filter((r) => { const out = Rec.replay(r.seed, r.campaign, r.acts); return !(out && out.done && out.n === Rec.count(r.acts) && out.R.rev === 8 && same(digest(out.R), r.end) && out.R.team.every((m) => m.deck.every((k) => ((CARD.get(k) || {}).since || 5) <= 8))); });
	A(OLD8.length === 6 && OLD8.every((r) => Rec.rulesOf(r.acts) === 8) && bad8.length === 0, 'the six runs recorded under rules 8 play to the very same end, and hold no card of batch 5', bad8.map((r) => r.seed));
}

// ================================================================= what a run is offered
{
	/** Every card offered after fights and at Marts in a run played by the plain player. */
	const offers = (seed, rev, campaign) => { let R = Run.newRun({ seed, rev, ...(campaign ? { campaign } : {}) }); const r = lcg(seed * 31 + 3), out = []; let n = 0, seenAt = null;
		while (R.phase !== 'won' && R.phase !== 'lost' && n < 4000) {
			const key = R.phase + ':' + R.act + ':' + R.floor;
			if (key !== seenAt) { seenAt = key; if (R.phase === 'reward' && R.pending.reward && R.pending.reward.cards) for (const c of R.pending.reward.cards) out.push({ ...c, types: SPECIES[R.team[c.m].species].t, at: 'reward' }); if (R.phase === 'shop') for (const x of R.pending.shop.stock) if (x.kind === 'card') out.push({ ...x, types: SPECIES[R.team[x.m].species].t, at: 'shop' }); }
			R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); n++;
		}
		return { out, R };
	};
	const all5 = [], all4 = []; let took = 0;
	for (let s = 1; s <= 12; s++) { const o = offers(s, 5, s % 4 === 0 ? 'kanto' : ''); all5.push(...o.out); took += o.R.team.reduce((n, m) => n + m.deck.filter((k) => (CARD.get(k) || {}).set === 'spire').length, 0); all4.push(...offers(s, 4).out); }
	const sp = (c) => CARD.get(c.id).set === 'spire', tr = all5.filter((c) => CARD.get(c.id).trainer), at = all5.filter((c) => sp(c) && !CARD.get(c.id).trainer);
	A(all5.every((c) => !CARD.get(c.id).since), 'rules 5: no card of a later batch is offered');
	A(Run.RUN_REV >= 5 && all5.length > 400 && tr.length / all5.length > 0.12 && tr.length / all5.length < 0.28 && at.length / all5.length > 0.06 && at.length / all5.length < 0.22, `rules 5: of ${all5.length} cards offered, about a fifth are Trainer cards (${tr.length}) and somewhat fewer are new attacks (${at.length})`, [all5.length, tr.length, at.length]);
	A(at.length > 20 && at.every((c) => c.types.includes(CARD.get(c.id).type)), 'a new attack is only ever offered to a Pokemon of its own type', at.filter((c) => !c.types.includes(CARD.get(c.id).type)).slice(0, 3));
	A(all5.every((c) => CARD.get(c.id).kind !== 'status' && !CARD.get(c.id).up), 'a status card is never offered');
	A(new Set(tr.map((c) => c.id)).size >= 25 && tr.filter((c) => CARD.get(c.id).r === 'C').length > tr.filter((c) => CARD.get(c.id).r === 'R').length && SPIRE_ODDS.C === 6 && SPIRE_ODDS.R === 1 && SPIRE_OFFERED.length === SPIRE_CARDS.filter((c) => c.r !== 'S').length && SPIRE_OFFERED.filter((c) => !c.since).length === 67, 'many different Trainer cards come up, the common ones more often than the rare');
	A(all4.length > 400 && !all4.some(sp), 'rules 4: no card of the Spire set is ever offered', all4.filter(sp).length);
	A(took > 0, 'the plain player takes some of them into its decks, and the runs play on to their end', took);
	const shop = all5.filter((c) => c.at === 'shop' && sp(c));
	A(shop.length > 3 && shop.every((c) => c.price > 0 && Number.isFinite(c.price)) && Run.priceTier('sx-spinstorm') === 2 && Run.priceTier('sx-bloodfang') === 3 && Run.priceTier('tr-maxrepel') === 3 && Run.priceTier('tr-barry') === 0 && Run.priceTier('tackle') === 1, 'a Mart prices them: by cost (X as 2, more than 3 as 3), a rare one a step dearer');
	// (max HP raised in a fight stays for the run, from rules 5)
	let R = Run.newRun({ seed: 3, rev: 5 }); const r = lcg(5); let n = 0;
	while (!R.combat && n < 60) { R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); n++; }
	const before = R.team[0].maxHp; R.combat.units.find((u) => u.side === 'you').maxHpAdd = 3; for (const u of R.combat.units) if (u.side === 'foe') u.hp = 1;
	while (R.combat && n < 400) { R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); n++; }
	A(!R.combat && R.team[0].maxHp >= before + 3, 'max HP a card raised in a fight is kept by the run');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
