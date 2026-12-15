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
const DONE = ['red', 'status'];
/** How many rows had no answer when this was last counted. It may only go down. */
const TODO_AT_MOST = 281;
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
A(SPIRE_CARDS.every((c) => used.has(c.id)), 'every card of the Spire set is the answer to a row (none is there for nothing)', SPIRE_CARDS.filter((c) => !used.has(c.id)).map((c) => c.id));

// ================================================================= the set
const TYPES18 = ['Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'];
const trainers = SPIRE_CARDS.filter((c) => c.trainer), attacks = SPIRE_CARDS.filter((c) => c.kind === 'attack'), junk = SPIRE_CARDS.filter((c) => c.kind === 'status');
A(SPIRE_CARDS.length === 72 && trainers.length === 42 && attacks.length === 25 && junk.length === 5 && new Set(SPIRE_CARDS.map((c) => c.id)).size === 72, 'batch 1: 42 Trainer cards, 25 attacks and the 5 status cards', [trainers.length, attacks.length, junk.length]);
A(trainers.every((c) => /^tr-/.test(c.id) && (c.kind === 'skill' || c.kind === 'power') && 'CUR'.includes(c.r)) && attacks.every((c) => /^sx-/.test(c.id) && TYPES18.includes(c.type) && !c.trainer && 'CUR'.includes(c.r)) && junk.every((c) => /^st-/.test(c.id) && c.r === 'S'), 'a Trainer card is a Skill or a Power for anyone; an attack has a type; a status card is never offered');
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const pocketTrainer = new Set(POCKET.filter((c) => ['item', 'supporter', 'stadium', 'tool'].includes(c.kind)).map((c) => norm(c.name)));
const pocketAttack = new Set(POCKET.filter((c) => c.kind === 'pokemon').flatMap((c) => (c.attacks || []).map((a) => norm(a.name))));
A(trainers.every((c) => pocketTrainer.has(norm(c.name))), 'every Trainer card is named after a Trainer card of Pocket Enhanced', trainers.filter((c) => !pocketTrainer.has(norm(c.name))).map((c) => c.name));
A(attacks.every((c) => pocketAttack.has(norm(c.name))), 'every new attack is named after an attack of Pocket Enhanced', attacks.filter((c) => !pocketAttack.has(norm(c.name))).map((c) => c.name));
const theirs = new Set(MAP.map((r) => norm(r[1]))), moves = new Set(MOVE_CARDS.map((c) => norm(c.name)));
A(SPIRE_CARDS.every((c) => !theirs.has(norm(c.name))), 'no card bears a name of that game', SPIRE_CARDS.filter((c) => theirs.has(norm(c.name))).map((c) => c.name));
A(SPIRE_CARDS.every((c) => !moves.has(norm(c.name))) && new Set(SPIRE_CARDS.map((c) => c.name)).size === SPIRE_CARDS.length, 'nor the name of one of the game\'s own moves, and no two share a name');
A(SPIRE_CARDS.every((c) => c.text && c.text.length > 4 && c.from === 'spire' && c.set === 'spire'), 'each has its words');
const ups = SPIRE_CARDS.filter((c) => c.kind !== 'power').map((c) => [c, CARD.get(c.id + '+')]);
A(ups.every(([c, u]) => u && u.up && u.cost === c.cost && u.text !== c.text && u.id === c.id) && SPIRE_CARDS.filter((c) => c.kind === 'power').every((c) => !CARD.has(c.id + '+')), 'every Skill, attack and status card of the set has an upgraded form that costs the same; a Power has none');
A(CARD.get('tr-barry+').text === 'Gain 4 Strength. At the end of your turn, lose 4 Strength.' && CARD.get('sx-searingflame+').text === 'Deal 20 damage.' && CARD.get('tr-blue+').text === 'Gain 11 Block. Draw 1 card.', 'a card whose upgrade the rule would get wrong carries its own (Barry: 4 and 4, not 3 and 2)');
A(/>Trainer</.test(cardHTML(CARD.get('tr-blue'))) && !/>Trainer</.test(cardHTML(CARD.get('sx-pierce'))) && />Bug</.test(cardHTML(CARD.get('sx-pierce'))), 'drawn, a Trainer card says "Trainer" where a move says its type');

// ================================================================= in a fight
const T = (id, o) => CARD.set(id, { id, name: id, type: 'Normal', kind: 'skill', cost: 0, target: 'self', fx: [], cat: 'Status', tags: [], text: id, ...o });
T('t:zero', {}); T('t:hit', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 0, fx: [{ op: 'dmg', n: 6 }] }); T('t:block', { fx: [{ op: 'block', n: 5 }] }); T('t:ex', { exhaust: true });
T('t:foehit', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 6 }] });
T('t:vuln', { target: 'enemy', fx: [{ op: 'apply', cond: 'vulnerable', n: 2, to: 'target' }] });
T('t:str', { fx: [{ op: 'gain', cond: 'strength', n: 2 }] });
T('t:energy', { fx: [{ op: 'energy', n: 9 }] });
const fight = (deck, o = {}) => newCombat({ seed: o.seed || 7, kind: 'normal', you: [{ ...makeYou('bulbasaur', 10, { deck, hp: o.hp }), ability: null }], foe: [...Array(o.foes || 1)].map((_, i) => ({ ...makeFoe(o.foe || 'snorlax', 10, 'normal', 5 + i, { maxHp: o.foeHp || 300 }), ability: null, deck: Array(8).fill(o.foeCard || 't:zero') })) });
const me = (S) => view(S).units.find((u) => u.side === 'you'), foe = (S, i = 0) => view(S).units.filter((u) => u.side === 'foe')[i];
const raw = (S) => S.units.find((u) => u.side === 'you');
/** A fight whose first hand is exactly these cards (innate copies of them), over a deck of filler. */
const withHand = (ids, filler = 't:zero', o = {}) => { const made = ids.map((id, i) => { const key = 'h' + i + ':' + id; const c = CARD.get(id); CARD.set(key, { ...c, id: key, innate: true, fx: (c.fx || []).map((f) => (f.op === 'addCard' && f.id === id ? { ...f, id: key } : f)) }); return key; }); return fight([...made, ...Array(o.fill == null ? 8 : o.fill).fill(filler)], o); };
const P = (S, name, tgt) => { const h = me(S).hand.find((c) => c.id.replace(/^h\d+:/, '') === name); if (!h) throw new Error('not in hand: ' + name); const a = legal(S).find((x) => x.t === 'play' && x.h === h.h && (!tgt || x.tgt === tgt)); if (!a) throw new Error('cannot play ' + name + ': ' + h.why); return act(S, a); };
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
for (const k of [...CARD.keys()]) if (/^(t:|h\d+:)/.test(k)) CARD.delete(k);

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
	A(Run.RUN_REV >= 5 && all5.length > 400 && tr.length / all5.length > 0.12 && tr.length / all5.length < 0.28 && at.length / all5.length > 0.06 && at.length / all5.length < 0.22, `rules 5: of ${all5.length} cards offered, about a fifth are Trainer cards (${tr.length}) and somewhat fewer are new attacks (${at.length})`, [all5.length, tr.length, at.length]);
	A(at.length > 20 && at.every((c) => c.types.includes(CARD.get(c.id).type)), 'a new attack is only ever offered to a Pokemon of its own type', at.filter((c) => !c.types.includes(CARD.get(c.id).type)).slice(0, 3));
	A(all5.every((c) => CARD.get(c.id).kind !== 'status' && !CARD.get(c.id).up), 'a status card is never offered');
	A(new Set(tr.map((c) => c.id)).size >= 25 && tr.filter((c) => CARD.get(c.id).r === 'C').length > tr.filter((c) => CARD.get(c.id).r === 'R').length && SPIRE_ODDS.C === 6 && SPIRE_ODDS.R === 1 && SPIRE_OFFERED.length === 67, 'many different Trainer cards come up, the common ones more often than the rare');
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
