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
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { CARD, newCombat, act, legal, view, cardPool } from '../../pokespire/js/combat.js';
import { SPIRE_CARDS } from '../../pokespire/js/spirecards.js';
import { SPIRE2_CARDS, SPIRE2_OFFERED } from '../../pokespire/js/spire2cards.js';
import { MOVE_CARDS } from '../../pokespire/js/cards.js';
import { makeYou, makeFoe } from '../../pokespire/js/monsters.js';
import { chooseRun } from '../../pokespire/js/autoplay.js';
import { CARDS as POCKET } from '../../pocketenhanced/js/data/cards.js';
import * as GOODS from '../../poketactica/js/goods.js';
import { GEMS } from '../../poketactica/js/gear.js';
import { KEY } from '../../pokespire/js/relics.js';
import { ITEM } from '../../pokespire/js/items.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
const read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, '../../tools/pokespire/' + f), 'utf8')).rows;
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const count = (a, f) => a.reduce((o, x) => { const k = f(x); o[k] = (o[k] || 0) + 1; return o; }, {});

// ================================================================= the card checklist
const MAP = read('spire2_map.json'), FIRST = read('spire_map.json');
/** The sets that are finished: none of their rows may be unanswered. (A batch adds its set here.) */
const DONE = ['red'];
/** How many rows had no answer when this was last counted. It may only go down. */
const TODO_AT_MOST = 352;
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

// ================================================================= the second set
const norm2 = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const TACTICA = new Set([...Object.values(GOODS.HELD), ...Object.values(GOODS.EVO), ...Object.values(GOODS.CANDY), ...Object.values(GOODS.KIT), ...Object.values(GEMS)].map((x) => norm2(x.name)));
// (the names already used before this set: the game's moves, the first set, key items, held items, Pocket Enhanced's trainers)
const USED = [...MOVE_CARDS, ...SPIRE_CARDS, ...KEY.values(), ...ITEM.values(), ...POCKET.filter((c) => ['item', 'supporter', 'stadium', 'tool'].includes(c.kind))].map((c) => c.name);
const usedNames = new Set(USED.map(norm2)), usedWords = new Set(USED.flatMap((n) => n.toLowerCase().split(/[^a-z]+/)).filter((w) => w.length >= 4));
const pocketAttack = new Set(POCKET.filter((c) => c.kind === 'pokemon').flatMap((c) => (c.attacks || []).map((a) => norm2(a.name))));
const ids = new Set([...MOVE_CARDS, ...SPIRE_CARDS].map((c) => c.id));
A(SPIRE2_CARDS.length === 50 && SPIRE2_CARDS.every((c) => !ids.has(c.id) && !usedNames.has(norm2(c.name))) && new Set(SPIRE2_CARDS.map((c) => c.id)).size === SPIRE2_CARDS.length && new Set(SPIRE2_CARDS.map((c) => norm2(c.name))).size === SPIRE2_CARDS.length, `the second set has ${SPIRE2_CARDS.length} cards; none takes the id or the name of a card, move, key item or held item there already was, and no two share one`, SPIRE2_CARDS.filter((c) => ids.has(c.id) || usedNames.has(norm2(c.name))).map((c) => c.name));
const badName = SPIRE2_CARDS.filter((c) => !TACTICA.has(norm2(c.name)) && !c.name.toLowerCase().split(/[^a-z]+/).some((w) => w.length >= 4 && usedWords.has(w)));
A(badName.length === 0, 'every name is a Poketactica item\'s, or a variation on a name already used (it shares a word with one)', badName.map((c) => c.name));
A(SPIRE2_CARDS.every((c) => !pocketAttack.has(norm2(c.name))), 'none is the name of a Pocket Enhanced attack (owner: "those will eventually become real moves")', SPIRE2_CARDS.filter((c) => pocketAttack.has(norm2(c.name))).map((c) => c.name));
A(SPIRE2_CARDS.every((c) => c.text && c.text.length > 4 && c.from === 'spire2' && c.set === 'spire' && c.since >= 17 && (c.trainer ? /^tr-/.test(c.id) && c.type === 'Normal' : /^sx-/.test(c.id) && c.kind === 'attack')), 'each has its words, is of the Spire kind, and belongs to rules 17 or later; a Trainer card is a Skill or a Power any Pokemon may add, the rest are attacks with a type');
const usedBy = new Set(MAP.filter((r) => r[7] && r[7].startsWith('card:')).map((r) => r[7].slice(5)));
A(SPIRE2_CARDS.every((c) => usedBy.has(c.id)), 'every card of the second set is the answer to a row (none is there for nothing)', SPIRE2_CARDS.filter((c) => !usedBy.has(c.id)).map((c) => c.id));
A(SPIRE2_CARDS.filter((c) => c.kind !== 'power').every((c) => { const u = CARD.get(c.id + '+'); return u && u.up && u.cost === c.cost && u.text !== c.text; }) && SPIRE2_CARDS.filter((c) => c.kind === 'power' && !c.upgrade).every((c) => !CARD.has(c.id + '+')), 'every Skill and attack has an upgraded form that costs the same');

// ================================================================= rules 17: what a run is offered, and the runs of rules 16
{
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules16_records.json'), 'utf8'));
	const second = new Set(SPIRE2_CARDS.flatMap((c) => [c.id, c.id + '+']));
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); return !(o && o.done && o.n === Rec.count(r.acts) && o.R.rev === 16 && same(digest(o.R), r.end) && !o.R.team.some((m) => m.deck.some((id) => second.has(id)))); });
	A(Run.RUN_REV >= 17 && OLD.length === 8 && OLD.every((r) => Rec.rulesOf(r.acts) === 16) && OLD.some((r) => r.level > 0 && Rec.levelOf(r.acts) === r.level) && bad.length === 0, 'the eight runs recorded under rules 16 (three of them at a harder level) play to the very same end, and hold no card of the second set', bad.map((r) => r.seed));
	// (what is offered: many rewards under each rules number)
	const offered = (rev) => { const got = new Set(); for (let i = 0; i < 40; i++) { let Q = Run.newRun({ seed: 1000 + i * 37, rev }); Q = Run.actRun(Q, Run.legalRun(Q).find((a) => a.t === 'pick')); const r = lcg(i + 1); for (let n = 0; n < 260 && Q.phase !== 'won' && Q.phase !== 'lost'; n++) { if (Q.pending && Q.pending.reward) for (const c of Q.pending.reward.cards || []) got.add(c.id); Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); } } return got; };
	const o16 = offered(16), o17 = offered(17);
	A(![...o16].some((id) => second.has(id)) && [...o17].filter((id) => second.has(id)).length >= 8, `a run of rules 16 is never offered a card of the second set; a run of rules 17 is (${[...o17].filter((id) => second.has(id)).length} different ones in 40 runs)`, [...o16].filter((id) => second.has(id)));
	A(cardPool({ rules: 16 }).every((id) => !second.has(id)) && cardPool({}).every((id) => !second.has(id)) && cardPool({ rules: 17 }).some((id) => second.has(id)), 'a "random card" in a fight of older rules is never one of the second set');
}

// ================================================================= batch 1 in a fight: each card does what its words say
const TC = (id, o) => CARD.set(id, { id, name: id, type: 'Normal', kind: 'skill', cost: 0, target: 'self', fx: [], cat: 'Status', tags: [], text: id, ...o });
TC('t:zero', {}); TC('t:hit', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 0, fx: [{ op: 'dmg', n: 6 }] }); TC('t:block', { fx: [{ op: 'block', n: 5 }] }); TC('t:ex', { exhaust: true });
TC('t:vuln', { target: 'enemy', fx: [{ op: 'apply', cond: 'vulnerable', n: 2, to: 'target' }] });
TC('t:str', { fx: [{ op: 'gain', cond: 'strength', n: 2 }] }); TC('t:energy', { fx: [{ op: 'energy', n: 20 }] }); TC('t:pay', { fx: [{ op: 'payHp', n: 1 }] });
TC('t:foehit', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 10 }] });
TC('t:basic', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 1, fx: [{ op: 'dmg', n: 6 }] });
const fight = (deck, o = {}) => newCombat({ seed: o.seed || 7, kind: 'normal', rules: o.rules == null ? Run.RUN_REV : o.rules, you: [...Array(o.mine || 1)].map((_, i) => ({ ...makeYou(i ? 'charmander' : 'bulbasaur', 10, { deck: i ? Array(10).fill('t:zero') : deck, hp: o.hp }), ability: null })), foe: [...Array(o.foes || 1)].map((_, i) => ({ ...makeFoe(o.foe || 'snorlax', 10, 'normal', 5 + i, { maxHp: o.foeHp || 300 }), ability: null, deck: Array(8).fill(o.foeCard || 't:zero') })) });
const me = (S, i = 0) => view(S).units.filter((u) => u.side === 'you')[i], foe = (S, i = 0) => view(S).units.filter((u) => u.side === 'foe')[i];
const raw = (S, i = 0) => S.units.filter((u) => u.side === 'you')[i], rawFoe = (S, i = 0) => S.units.filter((u) => u.side === 'foe')[i];
const withHand = (cards, filler = 't:zero', o = {}) => { const made = cards.map((id, i) => { const key = 'h' + i + ':' + id; const c = CARD.get(id); CARD.set(key, { ...c, id: key, innate: true, fx: (c.fx || []).map((f) => (f.op === 'addCard' && f.id === id ? { ...f, id: key } : f)) }); return key; }); return fight([...made, ...Array(o.fill == null ? 12 : o.fill).fill(filler)], o); };
const PL = (S, name, tgt) => { const h = me(S).hand.find((c) => c.id.replace(/^h\d+:/, '') === name); if (!h) throw new Error('not in hand: ' + name + ' (' + me(S).hand.map((c) => c.id).join(' ') + ')'); const L = legal(S).filter((x) => x.t === 'play' && x.h === h.h), a = L.find((x) => !tgt || x.tgt === tgt || x.ally === tgt) || L.find((x) => !x.tgt) || L[0]; if (!a) throw new Error('cannot play ' + name + ': ' + h.why); return act(S, a); };
const end = (S) => act(S, { t: 'end' });
const pickK = (S, k) => act(S, legal(S).find((a) => a.t === 'pick' && (k == null || a.k === k)));
const whyOf = (S, name) => me(S).hand.find((c) => c.id.replace(/^h\d+:/, '') === name).why;
const costIn = (S, name) => me(S).hand.find((c) => c.id.replace(/^h\d+:/, '') === name).cost;
const dealt = (S, name, i = 0) => { const h0 = foe(S, i).hp; const N = PL(S, name, foe(S, i).uid); return [h0 - foe(N, i).hp, N]; };
const inHand = (S, re) => raw(S).hand.filter((x) => re.test(x.id)).length;

// ---- Trainer cards
{
	let S = withHand(['tr-assaultpadding'], 't:zero', {}); const hp0 = me(S).hp; S = PL(S, 'tr-assaultpadding');
	A(me(S).hp === hp0 - 2 && me(S).block === 16, 'Assault Padding: lose 2 HP, gain 16 Block');
	S = withHand(['tr-blackvisor', 'tr-sharpnib']); S = PL(S, 'tr-blackvisor', foe(S).uid);
	A(me(S).block === 6 && foe(S).conds.vulnerable === 1, 'Black Visor: 6 Block and 1 Vulnerable on the target');
	S = PL(S, 'tr-sharpnib', foe(S).uid);
	A(foe(S).conds.vulnerable === 4 && raw(S).exhaust.some((x) => /sharpnib/.test(x.id)), 'Sharp Nib: 3 Vulnerable, and it is Exhausted');
	S = withHand(['tr-musclewrap'], 't:zero', { mine: 2 }); S = PL(S, 'tr-musclewrap', me(S, 1).uid);
	A(me(S, 1).conds.strength === 5 && !me(S, 0).conds.strength, 'Muscle Wrap: another of your Pokemon gains 5 Strength');
	S = withHand(['tr-musclewrap']); S = PL(S, 'tr-musclewrap');
	A(me(S).conds.strength === 5, 'alone, the Pokemon that plays it gains them');
	// Protector Shell: half damage from an attacker that is Vulnerable, until your next turn
	const taken = (cards, play) => { let Q = withHand(cards, 't:zero', { foeCard: 't:foehit' }); for (const [n, t] of play) Q = PL(Q, n, t ? foe(Q).uid : undefined); const h = me(Q).hp, b = me(Q).block; Q = end(Q); return [h + b - me(Q).hp - 0, Q]; };
	const plain = taken(['t:block'], [['t:block']])[0], shell = taken(['tr-protectorshell', 't:vuln'], [['t:vuln', 1], ['tr-protectorshell']])[0], noVuln = taken(['tr-protectorshell'], [['tr-protectorshell']])[0];
	A(plain === 10 && noVuln === 10 && shell === 5, 'Protector Shell: 4 Block, and half damage from a Vulnerable enemy (10 becomes 5); a full 10 from one that is not', [plain, noVuln, shell]);
	S = taken(['tr-protectorshell', 't:vuln'], [['t:vuln', 1], ['tr-protectorshell']])[1];
	A(!raw(S).c.colossus, 'and it is over when your next turn begins');
	const base = dealt(PL(withHand(['t:vuln', 't:foehit', 't:energy']), 't:vuln', undefined), 't:foehit')[0];
	let Bs = withHand(['tr-blacksash', 't:vuln', 't:foehit', 't:energy']); Bs = PL(Bs, 't:energy'); Bs = PL(Bs, 'tr-blacksash'); Bs = PL(Bs, 't:vuln', foe(Bs).uid);
	A(base === 15 && dealt(Bs, 't:foehit')[0] === 17, 'Black Sash: a Vulnerable enemy takes 25% more again from you (10: 15 becomes 17)', [base]);
	S = withHand(['t:block', 't:block', 'tr-shellchime'], 't:zero', { mine: 2 }); S = PL(S, 't:block'); S = PL(S, 't:block'); const h1 = me(S).hp; S = PL(S, 'tr-shellchime', me(S, 1).uid);
	A(me(S, 1).block === 10 && me(S).block === 10 && me(S).hp === h1 - 1 && raw(S).exhaust.some((x) => /shellchime/.test(x.id)), 'Shell Chime: lose 1 HP, another of your Pokemon gains Block equal to yours (10), Exhaust');
	S = withHand(['tr-spellsticker', 'tr-charcoalstick']); const e0 = me(S).energy, hs = me(S).hand.length; S = PL(S, 'tr-spellsticker');
	A(me(S).hand.length === hs - 1 + 2 && me(S).energy === e0 - 1, 'Spell Sticker: draw 2 cards');
	S = withHand(['tr-spellsticker', 'tr-charcoalstick'], 't:zero', { fill: 0 }); const e1 = me(S).energy, hp1 = me(S).hp; S = PL(S, 'tr-charcoalstick');
	A(me(S).energy === e1 + 2 && me(S).conds.strength === 1 && me(S).hp === hp1 - 1 && raw(S).exhaust.some((x) => /spellsticker/.test(x.id)), 'Charcoal Stick: lose 1 HP, Exhaust a card, gain 1 Strength; and Spell Sticker Exhausted gives 2 energy');
	S = withHand(['tr-scopesight']); S = PL(S, 'tr-scopesight');
	let S2 = withHand(['t:ex', 'tr-scopesight']); S2 = PL(S2, 't:ex'); S2 = PL(S2, 'tr-scopesight');
	A(me(S).block === 8 && me(S2).block === 16, 'Scope Sight: 8 Block, 16 if you Exhausted a card this turn');
	S = withHand(['t:str', 'tr-rockycap', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 't:str'); S = PL(S, 'tr-rockycap');
	A(me(S).block === 15 + 10, 'Rocky Cap: 15 Block, +5 for each Strength (2 Strength: 25)', me(S).block);
	A(CARD.get('tr-rockycap+').text === 'Gain 16 Block, +8 for each Strength you have.', 'its upgrade is its own: 16, +8 each');
	S = withHand(['tr-leppabead']); const e2 = me(S).energy; S = PL(S, 'tr-leppabead');
	A(me(S).energy === e2 - 1 + 3 && raw(S).exhaust.length === 1, 'Leppa Bead: 3 energy, Exhaust');
	S = withHand(['tr-firepaint', 't:pay'], 't:zero', { foes: 2 }); S = PL(S, 'tr-firepaint'); S = PL(S, 't:pay');
	A(foe(S, 0).hp === 294 && foe(S, 1).hp === 294, 'Fire Paint: HP a card costs you deals 6 damage to ALL enemies');
	const hpA = me(S).hp; S = end(S);
	A(me(S).hp === hpA - 1 && foe(S, 0).hp === 288, 'and at the start of your turn it costs 1 HP itself (6 more to all)', [me(S).hp, hpA, foe(S, 0).hp]);
	S = withHand(['tr-linkingstring', 't:hit', 't:hit', 't:hit', 't:hit']); S = PL(S, 'tr-linkingstring'); S = PL(S, 't:hit', foe(S).uid); S = PL(S, 't:hit', foe(S).uid);
	const before3 = me(S).hand.length; S = PL(S, 't:hit', foe(S).uid);
	A(me(S).hand.length === before3 && inHand(S, /t:hit/) >= 2, 'Linking String: the third Attack of the turn comes back as a copy');
	const before4 = me(S).hand.length; S = PL(S, 't:hit', foe(S).uid);
	A(me(S).hand.length === before4 - 1, 'the fourth does not');
	S = withHand(['tr-dragoncharm', 't:hit', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-dragoncharm'); S = end(S);
	A(foe(S).hp === 294, 'Dragon Charm: at the end of your turn a random Attack in your hand is played');
	S = withHand(['tr-hardpebble']); S = PL(S, 'tr-hardpebble'); A(me(S).conds.plated === 4, 'Hard Pebble: 4 Plating');
	S = withHand(['tr-twistedwire', 't:vuln', 't:str']); S = PL(S, 'tr-twistedwire'); const hn = me(S).hand.length; S = PL(S, 't:vuln', foe(S).uid);
	A(me(S).hand.length === hn - 1 + 1, 'Twisted Wire: applying Vulnerable draws a card');
	const hn2 = me(S).hand.length; S = PL(S, 't:str');
	A(me(S).hand.length === hn2 - 1, 'another condition draws none');
	S = withHand(['tr-expertstrap', 't:basic', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-expertstrap'); S = PL(S, 't:basic', foe(S).uid); S = end(S);
	A(raw(S).hand.some((x) => /t:basic\+$/.test(x.id)) || raw(S).hand.some((x) => /basic/.test(x.id)), 'Expert Strap: at the start of your turn an Attack comes back from the discard pile to your hand', raw(S).hand.map((x) => x.id));
	S = fight(['h:x', ...Array(9).fill('t:hit')].map((id) => id), {}); CARD.set('h:x', { ...CARD.get('tr-pullcord'), id: 'h:x', innate: true }); S = fight(['h:x', ...Array(9).fill('t:hit')]);
	const en = me(S).energy; S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'h:x'));
	A(foe(S).hp === 300 - 6 * en && me(S).energy === 0, `Pull Cord: X energy plays the top X cards of your deck (${en} of them)`, [foe(S).hp, en]);
	S = withHand(['tr-silkribbon']); S = PL(S, 'tr-silkribbon'); const hpS = me(S).hp; S = end(S);
	A(me(S).hp === hpS - 1 && me(S).block === 7, 'Silk Ribbon: at the start of your turn, lose 1 HP and gain 7 Block');
	S = withHand(['t:vuln', 'tr-choicebandana']); S = PL(S, 't:vuln', foe(S).uid); S = PL(S, 'tr-choicebandana', foe(S).uid);
	A(foe(S).conds.vulnerable === 3 && me(S).conds.strength === 3, 'Choice Bandana: 1 Vulnerable, then 1 Strength for each Vulnerable on the target (3)');
	CARD.set('h:mk', { ...CARD.get('tr-magmakit'), id: 'h:mk', innate: true, cost: 0 });
	S = fight(['h:mk', ...Array(12).fill('t:basic')], { seed: 3 });
	{ const h = me(S).hand.find((c) => c.id === 'h:mk'); S = act(S, legal(S).find((a) => a.t === 'play' && a.h === h.h)); const hp = foe(S).hp, basics = () => raw(S).hand.filter((x) => x.id === 't:basic').length + raw(S).draw.filter((x) => x.id === 't:basic').length, b0 = basics(); S = end(S); A(foe(S).hp === hp - 30 && b0 > 0 && !raw(S).hand.some((x) => x.id === 't:basic'), 'Magma Kit: a plain 1-cost Attack that is drawn is played at once against a random enemy', [hp, foe(S).hp, raw(S).hand.map((x) => x.id)]); }
	S = withHand(['tr-sitrusbead'], 't:zero', { hp: 20 }); S = PL(S, 'tr-sitrusbead'); A(me(S).hp === 30, 'Sitrus Bead: heal 10 HP');
	S = withHand(['tr-kingsbase', 't:hit', 't:hit', 't:block']); S = PL(S, 'tr-kingsbase');
	A(inHand(S, /^sx-rocktumble$/) === 2 && inHand(S, /t:block/) === 1 && dealt(S, 'sx-rocktumble')[0] === 20, 'King\'s Base: every Attack in your hand becomes a Rock Tumble (20 damage); the others stay');
	S = withHand(['tr-sunpaint', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-sunpaint'); S = end(S);
	A(me(S).energy === 4, 'Sun Paint: 1 more energy each turn');
	S = withHand(['tr-dubiouskit', 't:hit', 't:block', 't:zero']); S = PL(S, 'tr-dubiouskit');
	A(me(S).hand.length === 4 && raw(S).exhaust.length === 4 && !raw(S).hand.some((x) => /t:/.test(x.id)), 'Dubious Kit: your hand is Exhausted and a random card comes for each', raw(S).hand.map((x) => x.id));
	const hurt = (i) => { let Q = withHand(['tr-metalingot', 't:energy'], 't:zero', { mine: 2, foeCard: 't:foehit', seed: 11 }); Q = PL(Q, 't:energy'); Q = PL(Q, 'tr-metalingot'); const a = [me(Q, 0).hp, me(Q, 1).hp]; Q = end(Q); return [a[0] - me(Q, 0).hp, a[1] - me(Q, 1).hp][i]; };
	A([0, 15].includes(hurt(0)) && [0, 5].includes(hurt(1)) && hurt(0) + hurt(1) > 0, 'Metal Ingot: its holder takes 50% more from enemies (10 becomes 15), your other Pokemon 50% less (5)', [hurt(0), hurt(1)]);
	S = withHand(['tr-eviolitechip', 't:block', 't:block', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-eviolitechip'); S = PL(S, 't:block');
	A(me(S).block === 10, 'Eviolite Chip: the first Block a card gives each turn is doubled (5 becomes 10)');
	S = PL(S, 't:block'); A(me(S).block === 15, 'the second is not');
}
// ---- attacks
{
	let S = withHand(['sx-bloodswipe'], 't:zero', { foes: 2 }); const hp = me(S).hp; S = PL(S, 'sx-bloodswipe');
	A(me(S).hp === hp - 1 && foe(S, 0).hp === 291 && foe(S, 1).hp === 291, 'Blood Swipe: lose 1 HP, 9 damage to ALL enemies');
	S = withHand(['sx-scorchingfang', 't:zero']); const [d1, S1] = dealt(S, 'sx-scorchingfang');
	A(d1 === 18 && raw(S1).exhaust.length === 1, 'Scorching Fang: 18 damage, and a random card in your hand is Exhausted');
	S = withHand(['t:vuln', 'sx-moltenpunch']); S = PL(S, 't:vuln', foe(S).uid); const [d2, S3] = dealt(S, 'sx-moltenpunch');
	A(d2 === 15 && foe(S3).conds.vulnerable === 4 && raw(S3).exhaust.some((x) => /moltenpunch/.test(x.id)), 'Molten Punch: 10 damage (15 on a Vulnerable target), its Vulnerable doubled, Exhaust');
	S = withHand(['sx-powerupkick']); const [d3, S4] = dealt(S, 'sx-powerupkick');
	A(d3 === Math.floor(7 * 1.5) && me(S4).conds.strength === 3 && !me(end(S4)).conds.strength, 'Power-Up Kick: 7 damage (a Fighting attack: 10 on a Normal-type), 3 Strength for the turn', [d3]);
	S = withHand(['t:ex', 't:ex', 'sx-emberclaw']); S = PL(S, 't:ex'); S = PL(S, 't:ex');
	A(dealt(S, 'sx-emberclaw')[0] === 12 && dealt(withHand(['sx-emberclaw']), 'sx-emberclaw')[0] === 6, 'Ember Claw: 6 damage, +3 for each card in your Exhaust pile (2: 12)');
	S = withHand(['t:vuln', 'sx-suckerjab']); S = PL(S, 't:vuln', foe(S).uid);
	A(dealt(S, 'sx-suckerjab')[0] === Math.floor((4 + 4) * 1.5) && dealt(withHand(['sx-suckerjab']), 'sx-suckerjab')[0] === 4, 'Sucker Jab: 4 damage, +2 for each Vulnerable on the target');
	S = withHand(['t:vuln', 'sx-crossslash']); S = PL(S, 't:vuln', foe(S).uid);
	A(dealt(S, 'sx-crossslash')[0] === 24 && dealt(withHand(['sx-crossslash']), 'sx-crossslash')[0] === 8, 'Cross Slash: 8 damage, and 8 again on a Vulnerable target (12 and 12)');
	S = withHand(['sx-tauntingpunch']); const [d5, S5] = dealt(S, 'sx-tauntingpunch');
	A(d5 === 2 * Math.floor(5 * 1.5) && me(S5).conds.strength === 3 && foe(S5).conds.strength === 1, 'Taunting Punch: 5 damage twice, you gain 3 Strength, the target gains 1', [d5]);
	S = withHand(['sx-echoinghowl', 't:energy'], 't:zero', { foes: 2, foe: 'pikachu' }); S = PL(S, 't:energy'); S = PL(S, 'sx-echoinghowl');
	A(foe(S, 0).hp === 282 && foe(S, 1).hp === 282, 'Echoing Howl: 18 damage to ALL enemies');
	S = end(S);
	A(foe(S, 0).hp === 282, 'in the discard pile it does nothing at the end of the turn');
	CARD.set('h:eh', { ...CARD.get('sx-echoinghowl'), id: 'h:eh', innate: true, exhaust: true, cost: 0 });
	S = fight(['h:eh', ...Array(9).fill('t:zero')], { foe: 'pikachu' }); S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'h:eh')); S = end(S);
	A(foe(S).hp === 300 - 36, 'from the Exhaust pile it happens again at the end of the turn', foe(S).hp);
	S = withHand(['sx-rallyingtackle'], 't:zero', { mine: 2 }); S = PL(S, 'sx-rallyingtackle', foe(S).uid);
	A(foe(S).hp === 291 && raw(S, 1).discard.some((x) => /rallyingtackle/.test(x.id)) && raw(S, 0).discard.filter((x) => /rallyingtackle/.test(x.id)).length === 2, 'Rallying Tackle: 9 damage, and a copy goes to the discard pile of each of your Pokemon');
	S = fight(['h:pc', 't:hit', 't:hit', 't:block', 't:hit', 't:hit', 't:hit', 't:hit', 't:hit']); CARD.set('h:pc', { ...CARD.get('sx-pilferingclaw'), id: 'h:pc', innate: true });
	S = fight(['h:pc', ...Array(4).fill('t:block'), ...Array(8).fill('t:hit')], { seed: 5 });
	{ const n0 = me(S).hand.length; S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'h:pc')); const drawn = raw(S).hand.slice(n0 - 1).map((x) => x.id); A(drawn.length >= 1 && drawn[drawn.length - 1] === 't:block' && drawn.slice(0, -1).every((id) => id === 't:hit') && foe(S).hp === 294, 'Pilfering Claw: 6 damage, then cards are drawn until one is not an Attack', drawn); }
	S = withHand(['t:pay', 'sx-vengefulfang'], 't:zero', { foe: 'pikachu' }); S = PL(S, 't:pay');
	A(dealt(S, 'sx-vengefulfang')[0] === 10 && dealt(withHand(['sx-vengefulfang'], 't:zero', { foe: 'pikachu' }), 'sx-vengefulfang')[0] === 5, 'Vengeful Fang: 5 damage, and 5 again if you lost HP this turn');
	S = withHand(['sx-heavystomp', 't:hit', 't:hit'], 't:zero', { foes: 2 });
	A(costIn(S, 'sx-heavystomp') === 3, 'Heavy Stomp costs 3');
	S = PL(S, 't:hit', foe(S).uid); S = PL(S, 't:hit', foe(S).uid);
	A(costIn(S, 'sx-heavystomp') === 1, 'and 1 less for each Attack played this turn');
	S = PL(S, 'sx-heavystomp'); A(foe(S, 1).hp === 288, 'it deals 12 to ALL enemies');
	S = withHand(['sx-relentlessslam', 't:foehit', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'sx-relentlessslam', foe(S).uid);
	A(foe(S).hp === 286 && costIn(S, 't:foehit') === 0, 'Relentless Slam: 14 damage, and your next Attack costs 0');
	S = withHand(['sx-blazingwave'], 't:zero', { foes: 2 }); S = PL(S, 'sx-blazingwave');
	A(foe(S, 0).hp === 292 && foe(S, 1).hp === 292 && /5 times/.test(CARD.get('sx-blazingwave+').text), 'Blazing Wave: 2 damage to ALL enemies 4 times (5 times upgraded)');
	S = withHand(['t:energy', 'sx-crushingbite'], 't:zero', { foeCard: 't:foehit' }); S = PL(S, 't:energy'); rawFoe(S).c.strength = 4; const [d7, S7] = dealt(S, 'sx-crushingbite');
	const hpB = me(S7).hp, S8 = end(S7);
	A(d7 === 20 && rawFoe(S7).c.strength === -6 && hpB - me(S8).hp === 4 && rawFoe(S8).c.strength === 4, 'Crushing Bite: 20 damage, and the target loses 10 Strength until the end of its turn (its 10 hits for 4, then it has its 4 back)', [d7, rawFoe(S7).c.strength, hpB - me(S8).hp, rawFoe(S8).c.strength]);
	S = withHand(['sx-midnightslash', 't:ex', 't:ex', 't:ex'], 't:zero', { mine: 2 });
	A(costIn(S, 'sx-midnightslash') === 12, 'Midnight Slash costs 12');
	S = PL(S, 't:ex'); S = PL(S, 't:ex'); S = PL(S, 't:ex'); raw(S, 1).ctr.exhausted = 7;
	A(costIn(S, 'sx-midnightslash') === 2 && dealt(S, 'sx-midnightslash')[0] === 60, 'and 1 less for each card Exhausted this combat by any of your Pokemon (3 and 7: it costs 2); 60 damage');
	S = withHand(['sx-lastreckoning', 't:ex', 't:ex', 't:ex'], 't:zero', { foes: 2, foe: 'pikachu' });
	A(/3 cards Exhausted/.test(whyOf(S, 'sx-lastreckoning')), 'Last Reckoning cannot be played with fewer than 3 cards in the Exhaust pile', whyOf(S, 'sx-lastreckoning'));
	S = PL(S, 't:ex'); S = PL(S, 't:ex'); S = PL(S, 't:ex'); S = PL(S, 'sx-lastreckoning');
	A(foe(S, 0).hp === 282 && foe(S, 1).hp === 282, 'with 3 it deals 18 to ALL enemies');
	S = withHand(['t:pay', 't:pay', 'sx-rendingclaw']);
	A(dealt(S, 'sx-rendingclaw')[0] === 5, 'Rending Claw: 5 damage once');
	S = PL(S, 't:pay'); S = PL(S, 't:pay');
	A(dealt(S, 'sx-rendingclaw')[0] === 15, 'and once more for each time you lost HP this combat (2: three hits)');
	S = withHand(['sx-thrashingtail', 't:foehit', 't:block', 't:energy']); S = PL(S, 't:energy'); const [d9, S9] = dealt(S, 'sx-thrashingtail');
	A(d9 === 8 && raw(S9).exhaust.some((x) => /t:foehit/.test(x.id)) && inHand(S9, /t:block/) === 1, 'Thrashing Tail: 4 damage twice, and a random Attack in your hand is Exhausted');
	{ const x = raw(S9).discard.find((y) => /thrashingtail/.test(y.id)); A(x && x.bonus === 10, 'its damage (10) is added to this card for the combat', x && x.bonus); }
	S = withHand(['sx-shatteringpunch']); const [d10, S10] = dealt(S, 'sx-shatteringpunch');
	A(d10 === 30 && foe(S10).conds.vulnerable === 5, 'Shattering Punch: 20 damage (a Fighting attack: 30 on a Normal-type) and 5 Vulnerable');
	A(CARD.get('sx-rocktumble').r === 'S' && !SPIRE2_OFFERED.some((c) => c.id === 'sx-rocktumble') && SPIRE2_OFFERED.length === 49, 'Rock Tumble is only made by another card: a run is never offered it (49 of the 50 are offered)');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
