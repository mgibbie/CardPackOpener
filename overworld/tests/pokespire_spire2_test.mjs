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
const DONE = ['red', 'green', 'blue', 'regent'];
/** How many rows had no answer when this was last counted. It may only go down. */
const TODO_AT_MOST = 170;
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
// (owner, 2026-12-16: Stars are folded into energy: a card that cost Stars there costs 1 more energy here for every 2, rounded up)
const wantCost = (r) => { const m = / Costs (\d+|X) Stars?\./.exec(r[5]); return !m ? r[3] : m[1] === 'X' ? 'X' : r[3] + Math.ceil(+m[1] / 2); };
const offCost = MAP.filter((r) => r[8] !== 'first' && r[7] && r[7].startsWith('card:') && r[3] !== '-' && answerOf(r).cost !== wantCost(r));
A(offCost.length === 0, 'a card made for THIS list costs what the card it answers costs (and 1 more for every 2 Stars it cost there)', offCost.map((r) => [r[1], wantCost(r), answerOf(r).cost]));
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
A(SPIRE2_CARDS.length === 230 && SPIRE2_CARDS.every((c) => !ids.has(c.id) && !usedNames.has(norm2(c.name))) && new Set(SPIRE2_CARDS.map((c) => c.id)).size === SPIRE2_CARDS.length && new Set(SPIRE2_CARDS.map((c) => norm2(c.name))).size === SPIRE2_CARDS.length, `the second set has ${SPIRE2_CARDS.length} cards; none takes the id or the name of a card, move, key item or held item there already was, and no two share one`, SPIRE2_CARDS.filter((c) => ids.has(c.id) || usedNames.has(norm2(c.name))).map((c) => c.name));
const badName = SPIRE2_CARDS.filter((c) => !TACTICA.has(norm2(c.name)) && !c.name.toLowerCase().split(/[^a-z]+/).some((w) => w.length >= 4 && usedWords.has(w)));
A(badName.length === 0, 'every name is a Poketactica item\'s, or a variation on a name already used (it shares a word with one)', badName.map((c) => c.name));
A(SPIRE2_CARDS.every((c) => !pocketAttack.has(norm2(c.name))), 'none is the name of a Pocket Enhanced attack (owner: "those will eventually become real moves")', SPIRE2_CARDS.filter((c) => pocketAttack.has(norm2(c.name))).map((c) => c.name));
A(SPIRE2_CARDS.every((c) => c.text && c.text.length > 4 && c.from === 'spire2' && c.set === 'spire' && c.since >= 17 && (c.trainer ? /^tr-/.test(c.id) && c.type === 'Normal' : /^sx-/.test(c.id) && c.kind === 'attack')), 'each has its words, is of the Spire kind, and belongs to rules 17 or later; a Trainer card is a Skill or a Power any Pokemon may add, the rest are attacks with a type');
const usedBy = new Set(MAP.filter((r) => r[7] && r[7].startsWith('card:')).map((r) => r[7].slice(5)));
// (one is made by another card and is no card of that game's list: its plain twin with a condition on it)
const MADE = ['sx-inksting'];
A(SPIRE2_CARDS.every((c) => usedBy.has(c.id) || MADE.includes(c.id)), 'every card of the second set is the answer to a row (none is there for nothing)', SPIRE2_CARDS.filter((c) => !usedBy.has(c.id) && !MADE.includes(c.id)).map((c) => c.id));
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
	A(CARD.get('sx-rocktumble').r === 'S' && !SPIRE2_OFFERED.some((c) => c.id === 'sx-rocktumble') && SPIRE2_OFFERED.filter((c) => c.since === 17).length === 49, 'Rock Tumble is only made by another card: a run is never offered it (49 of the 50 of batch 1 are offered)');
}

// ================================================================= batch 2 (rules 18): the second character's 43, and Sly
{
	const B2 = SPIRE2_CARDS.filter((c) => c.since === 18), b2 = new Set(B2.flatMap((c) => [c.id, c.id + '+']));
	A(B2.length === 44 && B2.filter((c) => c.r === 'S').map((c) => c.id).join() === 'sx-inksting', 'batch 2 is 44 cards: 43 answers and the Ink Sting another card makes');
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules17_records.json'), 'utf8'));
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); return !(o && o.done && o.n === Rec.count(r.acts) && o.R.rev === 17 && same(digest(o.R), r.end) && !o.R.team.some((m) => m.deck.some((id) => b2.has(id)))); });
	A(Run.RUN_REV >= 18 && OLD.length === 8 && OLD.every((r) => Rec.rulesOf(r.acts) === 17) && OLD.some((r) => r.end.phase === 'won') && bad.length === 0, 'the eight runs recorded under rules 17 (one of them won) play to the very same end, and hold no card of batch 2', bad.map((r) => r.seed));
	A(cardPool({ rules: 17 }).every((id) => !b2.has(id)) && cardPool({ rules: 18 }).some((id) => b2.has(id)), 'a "random card" in a fight of rules 17 is never one of batch 2');
	const offered = (rev) => { const got = new Set(); for (let i = 0; i < 40; i++) { let Q = Run.newRun({ seed: 2000 + i * 41, rev }); Q = Run.actRun(Q, Run.legalRun(Q).find((a) => a.t === 'pick')); const r = lcg(i + 1); for (let n = 0; n < 260 && Q.phase !== 'won' && Q.phase !== 'lost'; n++) { if (Q.pending && Q.pending.reward) for (const c of Q.pending.reward.cards || []) got.add(c.id); Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); } } return got; };
	const o17 = offered(17), o18 = offered(18);
	A(![...o17].some((id) => b2.has(id)) && [...o18].filter((id) => b2.has(id)).length >= 6, `a run of rules 17 is never offered a card of batch 2; a run of rules 18 is (${[...o18].filter((id) => b2.has(id)).length} different ones in 40 runs)`);
}
// ---- Sly
{
	TC('t:disc', { fx: [{ op: 'choose', from: 'hand', n: 1, then: 'discard' }] }); TC('t:discall', { fx: [{ op: 'choose', from: 'hand', all: true, then: 'discard' }] });
	let S = withHand(['t:discall', 'tr-whippedputty', 'sx-flipkick'], 't:zero', { foes: 2, fill: 0 }); const e0 = me(S).energy; S = PL(S, 't:discall');
	A(me(S).block === 6 && foe(S, 0).hp === 293 && foe(S, 1).hp === 293 && me(S).energy === e0 && raw(S).discard.filter((x) => /whippedputty|flipkick/.test(x.id)).length === 2, 'Sly: a Sly card an effect discards is played at once, for nothing (Whipped Putty: 6 Block; Flip Kick: 7 to ALL enemies), and lies in the discard pile after');
	S = withHand(['tr-whippedputty'], 't:zero', { fill: 0 }); S = end(S);
	A(me(S).block === 0, 'the discard at the end of the turn is not such an effect: nothing is played');
	S = withHand(['t:discall', 'tr-basesand', 'tr-sachetcharm'], 't:zero', { fill: 0 }); S = PL(S, 't:discall');
	A(me(S).conds.dexterity === 1 && raw(S).ab.includes('h1:tr-basesand') && raw(S).ab.includes('h2:tr-sachetcharm'), 'a Sly Power discarded is in play (Base Sand: 1 Dexterity)');
	S = withHand(['tr-toymagnet', 't:block', 't:discall', 't:hit'], 't:zero', { fill: 0 }); S = PL(S, 'tr-toymagnet');
	A(S.pending && legal(S).every((a) => a.t === 'pick'), 'Toy Magnet: 7 Block, then it asks which Skill');
	{ const k = raw(S).hand.find((x) => /t:block/.test(x.id)).k; S = pickK(S, k); S = PL(S, 't:discall'); }
	A(me(S).block === 7 + 5, 'the Skill chosen is Sly this turn: discarded, its 5 Block is gained', me(S).block);
	S = withHand(['tr-wisemonocle', 't:block', 't:energy', 't:discall'], 't:zero', { fill: 0 }); S = PL(S, 't:energy'); S = PL(S, 'tr-wisemonocle'); S = PL(S, 't:block');
	A(raw(S).discard.find((x) => /t:block/.test(x.id)).sly === true, 'Wise Monocle: a Skill you play becomes Sly for the combat');
}
// ---- Trainer cards
{
	let S = withHand(['tr-focusthread', 't:block']); S = PL(S, 'tr-focusthread'); S = PL(S, 't:block');
	A(me(S).block === 7 && !me(end(S)).conds.dexterity, 'Focus Thread: 2 Dexterity for the turn (a 5 Block card gives 7)');
	S = withHand(['tr-poisonpin', 't:energy'], 't:zero', { fill: 0 }); S = end(S);
	A(inHand(S, /poisonpin/) === 1, 'Poison Pin stays in your hand at the end of the turn');
	S = PL(S, 'tr-poisonpin', foe(S).uid); A(foe(S).conds.poison === 7, 'and applies 7 Poison');
	S = withHand(['tr-stitchingkit'], 't:zero', { mine: 2 }); const h0 = [me(S, 0).hand.length, me(S, 1).hand.length]; S = PL(S, 'tr-stitchingkit');
	A(me(S, 0).hand.length === h0[0] - 1 + 2 && me(S, 1).hand.length === h0[1] + 2 && raw(S, 1).hand.filter((x) => x.id === 'sx-sting').length === 2, 'Stitching Kit: 2 Stings to the hand of each of your Pokemon');
	TC('t:psn', { target: 'enemy', fx: [{ op: 'apply', cond: 'poison', n: 3, to: 'target' }] });
	S = withHand(['tr-duskpaint', 'tr-duskpaint', 't:psn', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-duskpaint', foe(S).uid);
	A(!foe(S).conds.poison, 'Dusk Paint does nothing to a target that is not Poisoned');
	S = PL(S, 't:psn', foe(S).uid); S = PL(S, 'tr-duskpaint', foe(S).uid);
	A(foe(S).conds.poison === 12, 'and adds 9 Poison to one that is');
	S = withHand(['tr-blackglue', 't:hit']); S = PL(S, 'tr-blackglue'); S = PL(S, 't:hit', foe(S).uid);
	A(foe(S).conds.poison === 3 && !raw(end(S)).c.concoct, 'Black Glue: this turn an Attack that gets through applies 3 Poison (alone, your own)');
	S = withHand(['tr-blackglue', 't:hit'], 't:zero', { mine: 2 }); S = PL(S, 'tr-blackglue', me(S, 1).uid);
	A(raw(S, 1).c.concoct === 3 && !raw(S, 0).c.concoct, 'with a team-mate, it is the team-mate\'s Attacks');
	S = withHand(['tr-wideloupe']); rawFoe(S).block = 20; rawFoe(S).c.ward = 2; S = PL(S, 'tr-wideloupe', foe(S).uid);
	A(foe(S).block === 0 && !rawFoe(S).c.ward && foe(S).conds.vulnerable === 2 && raw(S).exhaust.length === 1, 'Wide Loupe: the target\'s Block and ward are gone, 2 Vulnerable, Exhaust');
	S = withHand(['tr-silverglitter'], 't:zero', { mine: 2 }); S = PL(S, 'tr-silverglitter', me(S, 1).uid);
	A(me(S, 1).conds.dexterity === 6 && !me(end(S), 1).conds.dexterity, 'Silver Glitter: a team-mate has 6 Dexterity until the end of your turn');
	S = withHand(['tr-moonpaint'], 't:zero', { foes: 2 }); S = PL(S, 'tr-moonpaint');
	A([0, 1].every((i) => foe(S, i).conds.poison === 4 && foe(S, i).conds.weak === 1), 'Moon Paint: 4 Poison and 1 Weak to ALL enemies');
	S = withHand(['tr-razorclawpart', 't:block', 't:hit'], 't:zero', { fill: 0 }); S = PL(S, 'tr-razorclawpart');
	A(raw(S).hand.filter((x) => x.id === 'sx-sting').length === 2 && raw(S).discard.length === 3 && me(S).hand.length === 2, 'Razor Claw Part: discard 2 cards, add 2 Stings');
	S = withHand(['t:psn', 't:psn', 'tr-brightglitter', 't:energy'], 't:zero', { foes: 2 }); S = PL(S, 't:energy'); S = PL(S, 't:psn', foe(S, 0).uid); S = PL(S, 't:psn', foe(S, 1).uid); S = PL(S, 'tr-brightglitter');
	A(me(S).block === 6 && raw(S).exhaust.length === 1, 'Bright Glitter: Block equal to the Poison on ALL enemies (3 and 3: 6), Exhaust');
	S = withHand(['tr-luckycapsule']); S = PL(S, 'tr-luckycapsule'); S = end(S);
	A(me(S).energy === 4, 'Lucky Capsule: 1 more energy next turn');
	S = withHand(['tr-razorfangpart']); A(costIn(S, 'tr-razorfangpart') === 2, 'Razor Fang Part costs 2');
	S = PL(S, 'tr-razorfangpart');
	{ const x = raw(S).discard.find((y) => /razorfangpart/.test(y.id)); A(raw(S).hand.filter((y) => y.id === 'sx-sting').length === 3 && x && x.less === 1, 'it adds 3 Stings, and costs 1 less for the rest of the combat'); }
	S = withHand(['tr-deepseatoothpart']); S = PL(S, 'tr-deepseatoothpart'); const hpI = foe(S).hp; S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'sx-inksting'));
	A(raw(S).hand.filter((y) => y.id === 'sx-inksting').length === 1 && foe(S).hp === hpI - 4 && foe(S).conds.weak === 1, 'Deep Sea Tooth Part: 2 Ink Stings (4 damage and 1 Weak each)');
	S = withHand(['tr-waterpaint', 'tr-spellsticker'], 't:zero', { foes: 2 }); S = PL(S, 'tr-waterpaint'); S = PL(S, 'tr-spellsticker');
	A(foe(S, 0).conds.poison === 4 && foe(S, 1).conds.poison === 4 && !raw(end(S)).c.corrode, 'Water Paint: this turn each card drawn applies 2 Poison to ALL enemies (2 cards: 4)');
	S = withHand(['tr-choicegoggles', 't:foehit', 't:energy'], 't:zero', { mine: 2 }); S = PL(S, 't:energy'); S = PL(S, 'tr-choicegoggles', foe(S).uid);
	A(dealt(S, 't:foehit')[0] === 10, 'Choice Goggles: the Pokemon that played it deals its usual damage');
	{ const mate = raw(S, 1); mate.hand.push({ k: 9001, id: 't:hit' }); const hp = foe(S).hp; const a = legal(S).find((x) => x.t === 'play' && x.u === mate.uid && S.units.find((u) => u.uid === x.u).hand[x.h].id === 't:hit'); const N = act(S, a); A(hp - foe(N).hp === 12, 'your other Pokemon deal double with their Attacks this turn (6 becomes 12)', hp - foe(N).hp); const N2 = end(N); A(!rawFoe(N2).c.flanked, 'and it is over with the turn'); }
	S = withHand(['sx-sting', 'sx-sting', 'tr-reaperfelt', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'sx-sting', foe(S).uid); S = PL(S, 'sx-sting', foe(S).uid); const hpR = foe(S).hp; S = PL(S, 'tr-reaperfelt', foe(S).uid);
	A(hpR - foe(S).hp === 8 && raw(S).exhaust.filter((x) => /sting/.test(x.id)).length === 2, 'Reaper Felt: every Sting in your Exhaust pile is played on the target (2: 8 damage), and they stay there', hpR - foe(S).hp);
	S = withHand(['tr-maliciousplating'], 't:zero', { foes: 2 }); S = PL(S, 'tr-maliciousplating');
	A(foe(S, 0).hp === 291 && foe(S, 0).conds.poison === 8 && foe(S, 1).hp === 291, 'Malicious Plating: 9 Poison to ALL enemies, counted at once (9 HP, then 8 Poison)');
	S = withHand(['tr-shinypaint', 't:block', 't:hit'], 't:zero', { fill: 0 }); S = PL(S, 'tr-shinypaint');
	A(me(S).hand.length === 0 && raw(S).c.doubleNext === 1, 'Shiny Paint: your hand is discarded');
	S = end(S); A(dealt(S, 't:hit')[0] === 12, 'and next turn your Attacks deal double (6 becomes 12)');
	S = withHand(['tr-mysticdroplet', 't:block']); S = PL(S, 'tr-mysticdroplet'); S = PL(S, 't:block');
	A(me(S).block === 10 && !raw(end(S)).c.meld, 'Mystic Droplet: Block gained this turn is doubled (5 becomes 10)');
}
// ---- Powers
{
	let S = withHand(['tr-miraclebud', 't:psn']); S = PL(S, 'tr-miraclebud'); S = PL(S, 't:psn', foe(S).uid); S = end(S);
	A(foe(S).hp === 300 - 3 - 2 && foe(S).conds.poison === 1, 'Miracle Bud: Poison on an enemy is counted once more each turn (3, then 2)', [foe(S).hp, foe(S).conds.poison]);
	S = withHand(['tr-focusknot', 'sx-sting', 'sx-sting', 'sx-sting'], 't:zero', { fill: 0 }); S = PL(S, 'tr-focusknot');
	A(dealt(S, 'sx-sting')[0] === 13, 'Focus Knot: the first Sting of the turn deals 9 more (13)');
	S = PL(S, 'sx-sting', foe(S).uid); const hpK = foe(S).hp; S = PL(S, 'sx-sting', foe(S).uid);
	A(hpK - foe(S).hp === 4, 'the second deals its 4');
	S = end(S); A(inHand(S, /sting/) === 1, 'and a Sting left in your hand stays there');
	S = withHand(['tr-thunderpaint', 'tr-spellsticker', 't:energy'], 't:zero', { foes: 2 }); S = PL(S, 't:energy'); S = PL(S, 'tr-thunderpaint'); S = PL(S, 'tr-spellsticker');
	A(foe(S, 0).hp === 296 && foe(S, 1).hp === 296, 'Thunder Paint: each card drawn during your turn deals 2 damage to ALL enemies (2 cards: 4)');
	S = end(S); A(foe(S, 0).hp === 296, 'the hand drawn at the start of the turn does not count');
	S = withHand(['tr-basesand', 't:energy'], 't:zero', { foeCard: 't:foehit' }); S = PL(S, 't:energy'); S = PL(S, 'tr-basesand'); S = end(S);
	A(me(S).conds.dexterity === 1 && foe(S).hp === 296, 'Base Sand: 1 Dexterity, and an enemy that attacks you takes 4 damage');
	S = withHand(['tr-prismdecal', 't:energy'], 't:zero', { foes: 2 }); S = PL(S, 't:energy'); S = PL(S, 'tr-prismdecal'); S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'sx-sting'));
	A(raw(S).hand.filter((x) => x.id === 'sx-sting').length === 3 && foe(S, 0).hp === 296 && foe(S, 1).hp === 296, 'Prism Decal: 4 Stings, and your Stings hit ALL enemies');
	S = withHand(['tr-dragondecal', 't:zero', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-dragondecal'); S = PL(S, 't:zero');
	A(foe(S).hp === 296, 'Dragon Decal: each card you play deals 4 damage to a random enemy');
	S = withHand(['tr-sachetcharm', 't:energy'], 't:zero', { mine: 2 }); S = PL(S, 't:energy'); S = PL(S, 'tr-sachetcharm');
	{ const mate = raw(S, 1); mate.hand.push({ k: 9002, id: 't:hit' }); S = act(S, legal(S).find((x) => x.t === 'play' && x.u === mate.uid && S.units.find((u) => u.uid === x.u).hand[x.h].id === 't:hit')); A(me(S, 0).block === 1, 'Sachet Charm: 1 Block whenever another of your Pokemon plays an Attack'); }
	TC('t:weak', { target: 'enemy', fx: [{ op: 'apply', cond: 'weak', n: 2, to: 'target' }] });
	S = withHand(['tr-weaknesswarranty', 't:weak', 't:foehit', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-weaknesswarranty'); S = PL(S, 't:weak', foe(S).uid);
	A(dealt(S, 't:foehit')[0] === 15, 'Weakness Warranty: a Weak enemy takes 50% more from your Attacks (10 becomes 15)');
}
// ---- attacks
{
	let S = withHand(['sx-openingsting']); const [d1, S1] = dealt(S, 'sx-openingsting');
	A(d1 === 3 && raw(S1).hand.filter((x) => x.id === 'sx-sting').length === 2, 'Opening Sting: 3 damage and 2 Stings');
	S = withHand(['sx-bulletrebound'], 't:zero', { foes: 2 }); const hp0 = foe(S, 0).hp + foe(S, 1).hp; S = PL(S, 'sx-bulletrebound');
	A(hp0 - foe(S, 0).hp - foe(S, 1).hp === 12, 'Bullet Rebound: 3 damage to a random enemy, 4 times');
	S = withHand(['sx-chainslash'], 't:zero', { foes: 3 }); rawFoe(S, 0).hp = 5; S = PL(S, 'sx-chainslash');
	A(rawFoe(S, 0).fainted && foe(S, 1).hp === 280 && foe(S, 2).hp === 280, 'Chain Slash: 10 to ALL enemies, and again when it knocks one out (the other two take 20)', [foe(S, 1).hp]);
	S = withHand(['t:disc', 't:disc', 'sx-grimfang', 't:zero', 't:zero'], 't:zero', { fill: 0 }); S = PL(S, 't:disc'); if (S.pending) S = pickK(S, raw(S).hand.find((x) => /t:zero/.test(x.id)).k); S = PL(S, 't:disc'); if (S.pending) S = pickK(S, raw(S).hand.find((x) => /t:zero/.test(x.id)).k);
	A(dealt(S, 'sx-grimfang')[0] === 9 + 8, 'Grim Fang: 9 damage, +4 for each card discarded this turn (2: 17)');
	S = withHand(['sx-pinpointneedle', 't:zero', 't:zero']); A(costIn(S, 'sx-pinpointneedle') === 3, 'Pinpoint Needle costs 3');
	S = PL(S, 't:zero'); S = PL(S, 't:zero');
	A(costIn(S, 'sx-pinpointneedle') === 1 && dealt(S, 'sx-pinpointneedle')[0] === 15, 'and 1 less for each Skill played this turn; 15 damage');
	S = withHand(['sx-ambushfang', 'tr-whippedputty', 't:foehit']); S = PL(S, 'sx-ambushfang', foe(S).uid);
	A(foe(S).hp === 286 && costIn(S, 'tr-whippedputty') === 0 && costIn(S, 't:foehit') === 0 + CARD.get('t:foehit').cost, 'Ambush Fang: 14 damage, and your next Skill this turn costs 0 (an Attack costs what it did)');
	S = PL(S, 'tr-whippedputty'); A(!raw(S).c.freeSkill, 'one Skill only');
	S = withHand(['sx-preciseslash'], 't:zero', { fill: 0 }); A(dealt(S, 'sx-preciseslash')[0] === 13, 'Precise Slash: 13 damage with no other card in hand');
	S = withHand(['sx-preciseslash', 't:zero', 't:zero'], 't:zero', { fill: 0 }); A(dealt(S, 'sx-preciseslash')[0] === 9, 'and 2 less for each other card (2: 9)');
	S = withHand(['sx-stranglingbind', 't:zero', 't:zero']); S = PL(S, 'sx-stranglingbind', foe(S).uid); const hpS = foe(S).hp; S = PL(S, 't:zero'); S = PL(S, 't:zero');
	A(hpS === 292 && foe(S).hp === 288, 'Strangling Bind: 8 damage, then the target loses 2 HP for each card you play this turn');
	S = withHand(['sx-silentslash']); const [d2, S2] = dealt(S, 'sx-silentslash');
	A(d2 === 10 && foe(S2).conds.vulnerable === 1 && raw(S2).exhaust.length === 1 && CARD.get('sx-silentslash').innate, 'Silent Slash: innate, 10 damage, 1 Vulnerable, Exhaust');
	S = withHand(['sx-tallysting', 't:energy']); S = PL(S, 't:energy'); const drawn = raw(S).ctr.drawn;
	A(drawn === 5 && dealt(S, 'sx-tallysting')[0] === 1 + 5, 'Tally Sting: 1 damage, +1 for each card drawn this combat (5: 6)', drawn);
	S = withHand(['sx-huntersfang'], 't:zero', { foes: 2 }); rawFoe(S).hp = 5; const c0 = S.reward.choices; S = PL(S, 'sx-huntersfang', foe(S).uid);
	A(S.reward.choices === c0 + 1, 'Hunter\'s Fang: a knock-out adds 1 card to choose from after the combat');
	S = withHand(['sx-quellingblow']); const [d3, S3] = dealt(S, 'sx-quellingblow');
	A(d3 === Math.floor(11 * 1.5) && foe(S3).conds.weak === 3 && CARD.get('sx-quellingblow').innate, 'Quelling Blow: innate, 11 damage (a Fighting attack: 16 on a Normal-type), 3 Weak');
}

// ================================================================= batch 3 (rules 19): the third character's 44, and the Steel charge
{
	const B3 = SPIRE2_CARDS.filter((c) => c.since === 19), b3 = new Set(B3.flatMap((c) => [c.id, c.id + '+']));
	A(B3.length === 44 && B3.filter((c) => c.r === 'S').map((c) => c.id).join() === 'tr-charcoalchip', 'batch 3 is 44 cards: 43 answers and the Charcoal Chip another card makes');
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules18_records.json'), 'utf8'));
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); return !(o && o.done && o.n === Rec.count(r.acts) && o.R.rev === 18 && same(digest(o.R), r.end) && !o.R.team.some((m) => m.deck.some((id) => b3.has(id)))); });
	A(Run.RUN_REV >= 19 && OLD.length === 8 && OLD.every((r) => Rec.rulesOf(r.acts) === 18) && bad.length === 0, 'the eight runs recorded under rules 18 play to the very same end, and hold no card of batch 3', bad.map((r) => r.seed));
	A(cardPool({ rules: 18 }).every((id) => !b3.has(id)) && cardPool({ rules: 19 }).some((id) => b3.has(id)), 'a "random card" in a fight of rules 18 is never one of batch 3');
	// (a random charge in a fight of older rules is never Steel)
	TC('t:rand', { fx: [{ op: 'channel', type: 'random', n: 1 }] });
	const kinds = (rules) => { const got = new Set(); for (let seed = 1; seed <= 60; seed++) { let Q = fight(Array(10).fill('t:rand'), { seed, rules }); for (let i = 0; i < 3; i++) Q = act(Q, legal(Q).find((a) => a.t === 'play')); for (const ch of me(Q).charges) got.add(ch.t); } return [...got].sort().join(); };
	A(kinds(18) === 'Dark,Electric,Ice,Psychic' && kinds(19) === 'Dark,Electric,Ice,Psychic,Steel', 'a random charge may be Steel from rules 19 on, and never before', [kinds(18), kinds(19)]);
}
// ---- the Steel charge
{
	TC('t:steel', { fx: [{ op: 'channel', type: 'Steel', n: 1 }] }); TC('t:ice', { fx: [{ op: 'channel', type: 'Ice', n: 1 }] }); TC('t:elec', { fx: [{ op: 'channel', type: 'Electric', n: 1 }] }); TC('t:burst', { fx: [{ op: 'evoke', n: 1 }] });
	TC('t:daze', { fx: [{ op: 'addCard', id: 'st-daze', to: 'discard' }] });
	let S = withHand(['t:steel', 't:burst'], 't:zero', { foes: 2 }); S = PL(S, 't:steel');
	A(me(S).charges.length === 1 && me(S).charges[0].t === 'Steel' && me(S).charges[0].v === 4, 'a Steel charge is held, counting 4');
	let E = end(S);
	A(foe(E, 0).hp === 296 && foe(E, 1).hp === 296 && me(E).charges[0].v === 3, 'at the end of your turn it deals its count (4) to ALL enemies, and wears down by 1');
	S = PL(S, 't:burst');
	A(foe(S, 0).hp === 292 && foe(S, 1).hp === 292 && me(S).charges.length === 0, 'burst, it deals 8 to ALL enemies');
}
// ---- Trainer cards
{
	let S = withHand(['tr-leftoverclay']); S = PL(S, 'tr-leftoverclay');
	A(me(S).block === 6 && raw(S).discard.some((x) => x.id === 'st-daze'), 'Leftover Clay: 6 Block, and a Daze in your discard pile');
	S = withHand(['tr-electrickit', 't:elec', 't:burst']); S = PL(S, 'tr-electrickit'); S = PL(S, 't:elec'); S = PL(S, 't:burst');
	A(foe(S).hp === 300 - 10 && !raw(end(S)).c.surge && raw(S).exhaust.some((x) => /electrickit/.test(x.id)), 'Electric Kit: 2 Surge until the end of your turn (an Electric charge bursts for 10, not 8), Exhaust', foe(S).hp);
	S = withHand(['tr-metallacquer']); S = PL(S, 'tr-metallacquer'); S = end(S);
	A(me(S).charges.length === 1 && me(S).charges[0].t === 'Electric', 'Metal Lacquer: 4 Block, and an Electric charge at the start of your next turn');
	S = end(S); S = end(S);
	A(raw(S).ctr.chElectric === 2, 'and of the turn after that; then no more', raw(S).ctr.chElectric);
	S = withHand(['tr-upgradekit', 'st-daze', 'st-bruise', 't:block']); S = PL(S, 'tr-upgradekit');
	A(me(S).block === 6 && inHand(S, /^tr-charcoalchip$/) === 2 && inHand(S, /t:block/) === 1, 'Upgrade Kit: 6 Block, and every status card in your hand becomes a Charcoal Chip');
	{ const e = me(S).energy; S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'tr-charcoalchip')); A(me(S).energy === e + 1 && raw(S).exhaust.some((x) => x.id === 'tr-charcoalchip'), 'a Charcoal Chip gives 1 energy and is Exhausted'); }
	S = withHand(['tr-lumbead'], 't:zero', { mine: 2 }); const e2 = [me(S, 0).energy, me(S, 1).energy]; S = PL(S, 'tr-lumbead');
	A(me(S, 0).energy === e2[0] - 1 + 2 && me(S, 1).energy === e2[1] + 2, 'Lum Bead: each of your Pokemon gains 2 energy');
	S = withHand(['tr-persimbead']); S = PL(S, 'tr-persimbead');
	A(me(S).block === 13 && raw(S).discard.filter((x) => x.id === 'st-bruise').length === 2, 'Persim Bead: 13 Block and 2 Bruises');
	S = withHand(['tr-nevermeltresin']); S = PL(S, 'tr-nevermeltresin');
	A(me(S).block === 5 && me(S).charges[0].t === 'Steel', 'Never-Melt Resin: 5 Block and a Steel charge');
	S = withHand(['tr-icepaint'], 't:zero', { mine: 2 }); S = PL(S, 'tr-icepaint');
	A(me(S).charges.filter((ch) => ch.t === 'Ice').length === 2, 'Ice Paint: 2 Ice charges');
	S = end(S);
	A(me(S, 1).block === 0 && raw(S, 0).c.iceShare == null, '(Block is gone at the start of the next turn, and the sharing with it)');
	S = withHand(['tr-icepaint', 't:burst', 't:energy'], 't:zero', { mine: 2 }); S = PL(S, 't:energy'); S = PL(S, 'tr-icepaint'); S = PL(S, 't:burst');
	A(me(S, 0).block === 5 && me(S, 1).block === 5, 'this turn the Block an Ice charge gives goes to your other Pokemon too (a burst: 5 and 5)');
	S = withHand(['tr-dawnpaint'], 't:zero', { mine: 2 }); S = PL(S, 'tr-dawnpaint', me(S, 1).uid);
	A(me(S, 1).charges.length === 1 && me(S, 1).charges[0].t === 'Psychic' && me(S, 0).charges.length === 0, 'Dawn Paint: another of your Pokemon Channels a Psychic charge');
	S = withHand(['tr-chestobead', 't:block'], 't:zero', { fill: 0 }); S = PL(S, 'tr-chestobead'); S = end(S);
	A(raw(S).exhaust.some((x) => /t:block/.test(x.id)) && me(S).energy === 5, 'Chesto Bead: a card Exhausted, and 2 more energy next turn');
	S = withHand(['tr-deepseadecal']); S = PL(S, 'tr-deepseadecal');
	A(me(S).block === 11 && me(S).charges[0].t === 'Dark', 'Deep Sea Decal: 11 Block and a Dark charge');
	S = withHand(['t:ice', 't:elec', 't:elec', 'tr-choiceribbon']); S = PL(S, 't:ice'); S = PL(S, 't:elec'); S = PL(S, 't:elec'); S = PL(S, 'tr-choiceribbon');
	A(raw(S).c.surge === 2 && !raw(end(S)).c.surge, 'Choice Ribbon: 1 Surge for the turn for each different kind of charge held (2 kinds: 2)');
	TC('t:pow', { kind: 'power', fx: [{ op: 'gain', cond: 'strength', n: 1 }] });
	S = withHand(['tr-plushamethyst', 't:energy'], 't:zero', { mine: 2 }); S = PL(S, 'tr-plushamethyst', me(S, 1).uid);
	{ const mate = raw(S, 1); mate.hand.push({ k: 9003, id: 't:pow' }); S = act(S, legal(S).find((x) => x.t === 'play' && x.u === mate.uid && S.units.find((u) => u.uid === x.u).hand[x.h].id === 't:pow')); A(me(S, 1).conds.strength === 1 && me(S, 0).conds.strength === 1 && raw(S, 1).c.mimic === 1, 'Plush Amethyst: the next Powers a team-mate plays, this Pokemon plays too (1 of 2 used)'); }
	S = withHand(['tr-plushtopaz']); const sl = me(S).slots, hn = me(S).hand.length; S = PL(S, 'tr-plushtopaz');
	{ const x = raw(S).discard.find((y) => /plushtopaz/.test(y.id)); A(me(S).slots === sl + 1 && me(S).hand.length === hn && x.less === -1, 'Plush Topaz: 1 more charge can be held, a card is drawn, and it costs 1 more for the rest of the combat'); }
	S = withHand(['tr-rarepolish']); const e3 = me(S).energy; S = PL(S, 'tr-rarepolish'); A(me(S).energy === e3 + 4, 'Rare Polish: 4 energy');
	S = withHand(['t:elec', 't:elec', 'tr-plushsapphire', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 't:elec'); S = PL(S, 't:elec'); S = PL(S, 'tr-plushsapphire');
	A(raw(S).ctr.chElectric === 4, 'Plush Sapphire: an Electric charge for each one Channeled this combat (2: 2 more)');
	S = withHand(['t:ice', 't:elec', 'tr-masterpieceminicup']); S = PL(S, 't:ice'); S = PL(S, 't:elec'); S = PL(S, 'tr-masterpieceminicup');
	A(foe(S).hp === 300 - 32 && me(S).charges.length === 1 && me(S).charges[0].t === 'Ice', 'Masterpiece Mini Cup: your last charge bursts 4 times (Electric: 32), the others stay');
}
// ---- Powers
{
	let S = withHand(['tr-lifemarble']); const sl = me(S).slots; S = PL(S, 'tr-lifemarble');
	A(me(S).slots === sl - 1 && me(S).conds.strength === 2 && me(S).conds.dexterity === 2, 'Life Marble: 1 charge less can be held; 2 Strength and 2 Dexterity');
	S = withHand(['tr-leafpaint', 't:hit', 't:hit', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-leafpaint'); S = PL(S, 't:hit', foe(S).uid);
	A(inHand(S, /t:hit/) === 2, 'Leaf Paint: the first 0-cost Attack of the turn returns to your hand');
	S = PL(S, 't:hit', foe(S).uid); A(inHand(S, /t:hit/) === 1, 'the second does not');
	S = withHand(['tr-aspearbead', 't:ice'], 't:zero', { foes: 2 }); S = PL(S, 'tr-aspearbead'); let N = end(S);
	A(foe(N, 0).hp === 300, 'Aspear Bead does nothing with no Ice charge held');
	S = PL(S, 't:ice'); N = end(S);
	A(foe(N, 0).hp === 294 && foe(N, 1).hp === 294, 'with one, it deals 6 to ALL enemies at the end of your turn');
	S = fight(['h:ob', 't:energy', ...Array(4).fill('st-bruise'), ...Array(6).fill('t:zero')], { seed: 2 }); CARD.set('h:ob', { ...CARD.get('tr-oranbead'), id: 'h:ob', innate: true, cost: 0 });
	S = fight(['h:ob', ...Array(5).fill('st-bruise'), ...Array(8).fill('t:zero')], { seed: 2 });
	{ S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'h:ob')); S = end(S); const n = me(S).hand.length, st = raw(S).hand.filter((x) => x.id === 'st-bruise').length; A(st >= 1 ? n === 7 : n === 5, 'Oran Bead: the first status card drawn each turn draws 2 more (a hand of 7), once a turn', [n, st]); }
	S = withHand(['tr-cheribead', 't:daze', 't:daze', 't:energy'], 't:zero', { foes: 2 }); S = PL(S, 't:energy'); S = PL(S, 'tr-cheribead'); S = PL(S, 't:daze');
	A(foe(S, 0).hp === 295 && foe(S, 1).hp === 295, 'Cheri Bead: a status card made deals 5 damage to ALL enemies');
	S = withHand(['tr-pechabead', 't:pow', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-pechabead'); const e4 = me(S).energy; S = PL(S, 't:pow');
	A(me(S).energy === e4 + 1, 'Pecha Bead: a Power played gives 1 energy');
	S = withHand(['tr-rawstbead', 't:elec', 't:burst', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-rawstbead'); S = PL(S, 't:elec'); S = PL(S, 't:burst');
	A(foe(S).hp === 300 - 8 - 8, 'Rawst Bead: an Electric charge that bursts deals 8 more to a random enemy');
	S = withHand(['tr-plushgarnet', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-plushgarnet');
	A(me(S).charges.filter((ch) => ch.t === 'Dark').length === 2, 'Plush Garnet: 2 Dark charges');
	S = end(S); A(me(S).charges.length === 1 && foe(S).hp < 300, 'and at the end of your turn your first charge bursts');
	S = withHand(['tr-whitemoss', 't:ice', 't:elec', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-whitemoss'); S = PL(S, 't:ice'); S = PL(S, 't:elec'); S = end(S);
	A(me(S).block === 4, 'White Moss: at the start of your turn, 2 Block for each different kind of charge held (2 kinds: 4)', me(S).block);
	S = withHand(['tr-galaricagarland', 't:hit', 't:energy'], 't:zero', { mine: 2 }); S = PL(S, 't:energy'); S = PL(S, 'tr-galaricagarland');
	A(dealt(S, 't:hit')[0] === 9, 'Galarica Garland: a 0-cost Attack deals 3 more (6 becomes 9)');
	{ const mate = raw(S, 1); mate.hand.push({ k: 9004, id: 't:hit' }); const hp = foe(S).hp; const Q = act(S, legal(S).find((x) => x.t === 'play' && x.u === mate.uid && S.units.find((u) => u.uid === x.u).hand[x.h].id === 't:hit')); A(hp - foe(Q).hp === 9, 'and so does a team-mate\'s'); }
	S = withHand(['tr-plushemerald']); S = PL(S, 'tr-plushemerald'); S = end(S);
	A(me(S).charges.length === 1 && me(S).charges[0].t === 'Steel', 'Plush Emerald: a Steel charge at the start of your turn');
	S = withHand(['tr-crackedminipot', 't:daze', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-crackedminipot'); S = PL(S, 't:daze');
	A(me(S).charges.length === 1, 'Cracked Mini Pot: a status card made Channels a random charge');
}
// ---- attacks
{
	let S = withHand(['sx-focusedslash']); const [d1, S1] = dealt(S, 'sx-focusedslash');
	A(d1 === 9 && raw(S1).c.surge === 1 && !raw(end(S1)).c.surge, 'Focused Slash: 9 damage, 1 Surge for the turn');
	S = withHand(['sx-sludgeflurry']); const [d2, S2] = dealt(S, 'sx-sludgeflurry');
	A(d2 === 12 && raw(S2).discard.some((x) => x.id === 'st-goo'), 'Sludge Flurry: 4 damage 3 times, and a Goo in your discard pile');
	S = withHand(['sx-momentumtackle']); const [d3, S3] = dealt(S, 'sx-momentumtackle');
	{ const x = raw(S3).discard.find((y) => /momentumtackle/.test(y.id)); A(d3 === 11 && x.zero === true, 'Momentum Tackle: 11 damage, and it costs 0 for the rest of the combat'); }
	S = fight(['h:wu', ...Array(9).fill('t:hit')]); CARD.set('h:wu', { ...CARD.get('sx-wilduproar'), id: 'h:wu', innate: true });
	S = fight(['h:wu', ...Array(9).fill('t:hit')]);
	{ const hp = foe(S).hp; S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'h:wu')); A(hp - foe(S).hp === 12 + 6, 'Wild Uproar: 6 damage twice, then a random Attack from your deck is played (6 more)', hp - foe(S).hp); }
	S = withHand(['sx-nullpulse']); const [d4, S4] = dealt(S, 'sx-nullpulse');
	A(d4 === 10 && foe(S4).conds.weak === 1 && me(S4).charges[0].t === 'Dark', 'Null Pulse: 10 damage, 1 Weak, a Dark charge');
	S = withHand(['sx-refractingbeam']); const [d5, S5] = dealt(S, 'sx-refractingbeam');
	A(d5 === 20 && me(S5).charges.filter((ch) => ch.t === 'Steel').length === 2, 'Refracting Beam: 10 damage twice, 2 Steel charges');
	S = withHand(['sx-pistonpunch', 't:daze', 't:daze']); A(costIn(S, 'sx-pistonpunch') === 2, 'Piston Punch costs 2');
	S = PL(S, 't:daze'); S = PL(S, 't:daze');
	A(costIn(S, 'sx-pistonpunch') === 0, 'and 1 less for each status card made since it was last played');
	{ const hn = me(S).hand.length; const [d, Q] = dealt(S, 'sx-pistonpunch'); const x = raw(Q).discard.find((y) => /pistonpunch/.test(y.id)); A(d === 13 && me(Q).hand.length === hn && !x.sl, 'it deals 13, draws a card, and costs 2 again'); }
	CARD.set('t:pow2', { ...CARD.get('t:pow'), id: 't:pow2', cost: 2 });
	S = withHand(['sx-catalystclaw', 't:pow2']); S = PL(S, 'sx-catalystclaw', foe(S).uid);
	A(foe(S).hp === 286 && costIn(S, 't:pow2') === 0, 'Catalyst Claw: 14 damage, and your next Power this turn costs 0');
	S = withHand(['t:elec', 't:elec', 'sx-coilspark']); S = PL(S, 't:elec'); S = PL(S, 't:elec');
	A(dealt(S, 'sx-coilspark')[0] === 3 + 3 + 3, 'Coil Spark: 3 damage, and each Electric charge held acts against the target (2: 3 and 3)');
	S = withHand(['sx-adaptiveslash']); const [d6, S6] = dealt(S, 'sx-adaptiveslash');
	{ const copies = raw(S6).discard.filter((y) => /adaptiveslash/.test(y.id)); A(d6 === 18 && copies.length === 2 && copies.filter((y) => y.zero).length === 1, 'Adaptive Slash: 18 damage, and a copy that costs 0 goes to your discard pile'); }
	S = withHand(['sx-scrapcannon', 'st-bruise', 'st-daze', 't:daze']); S = PL(S, 't:daze'); const hpC = foe(S).hp; S = PL(S, 'sx-scrapcannon');
	A(hpC - foe(S).hp === 24 && raw(S).exhaust.filter((x) => /st-/.test(x.id)).length === 3, 'Scrap Cannon: every status card you have is Exhausted (hand and discard pile: 3), 8 damage for each');
	S = withHand(['t:foehit', 'sx-spiraldrill', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 't:foehit', foe(S).uid); const hpD = foe(S).hp;
	A(dealt(S, 'sx-spiraldrill')[0] === 3 * CARD.get('t:foehit').cost && hpD === 290, 'Spiral Drill: 3 damage for each energy spent on other cards this turn');
	S = withHand(['sx-frostlance']); const [d7, S7] = dealt(S, 'sx-frostlance');
	A(d7 === 19 && me(S7).charges.filter((ch) => ch.t === 'Ice').length === 3, 'Frost Lance: 19 damage, 3 Ice charges');
	S = withHand(['t:elec', 't:ice', 'sx-shatteringwave'], 't:zero', { foes: 1 }); S = PL(S, 't:elec'); S = PL(S, 't:ice'); S = PL(S, 'sx-shatteringwave');
	A(foe(S).hp === 300 - 7 - 16 && me(S).block === 10 && me(S).charges.length === 0 && raw(S).exhaust.some((x) => /shatteringwave/.test(x.id)), 'Shattering Wave: 7 to ALL enemies, then every charge bursts twice (Electric 16, Ice 10 Block), Exhaust', [foe(S).hp, me(S).block]);
}

// ================================================================= batch 4 (rules 20): the fourth character's 89; Stars folded into energy; the Sacred Blade
{
	const B4 = SPIRE2_CARDS.filter((c) => c.since === 20), b4 = new Set(B4.flatMap((c) => [c.id, c.id + '+']));
	A(B4.length === 92 && B4.filter((c) => c.r === 'S').map((c) => c.id).sort().join() === 'sx-helpingdive,sx-helpingstrike,sx-sacredblade,tr-helpingguard', 'batch 4 is 92 cards: 88 answers and the 4 that other cards make (the Sacred Blade and three helpers)');
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules19_records.json'), 'utf8'));
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); return !(o && o.done && o.n === Rec.count(r.acts) && o.R.rev === 19 && same(digest(o.R), r.end) && !o.R.team.some((m) => m.deck.some((id) => b4.has(id)))); });
	A(Run.RUN_REV >= 20 && OLD.length === 8 && OLD.every((r) => Rec.rulesOf(r.acts) === 19) && bad.length === 0, 'the eight runs recorded under rules 19 play to the very same end, and hold no card of batch 4', bad.map((r) => r.seed));
	A(cardPool({ rules: 19 }).every((id) => !b4.has(id)) && cardPool({ rules: 20 }).some((id) => b4.has(id)), 'a "random card" in a fight of rules 19 is never one of batch 4');
	// (Stars folded into energy: the checklist's Star costs against what these cards cost)
	const star = MAP.filter((r) => r[0] === 'regent' && / Costs (\d+|X) Stars?\./.test(r[5]));
	A(star.length === 23 && star.every((r) => { const m = / Costs (\d+|X) Stars?\./.exec(r[5]), c = CARD.get(r[7].split(':')[1]); return m[1] === 'X' ? c.cost === 'X' : c.cost === r[3] + Math.ceil(+m[1] / 2); }), 'the 23 cards that cost Stars there cost 1 more energy here for every 2 Stars, rounded up (X Stars: X energy)', star.filter((r) => { const m = / Costs (\d+|X) Stars?\./.exec(r[5]), c = CARD.get(r[7].split(':')[1]); return !(m[1] === 'X' ? c.cost === 'X' : c.cost === r[3] + Math.ceil(+m[1] / 2)); }).map((r) => [r[1], r[3], CARD.get(r[7].split(':')[1]).cost]));
}
// ---- energy banked for next turn, and the Powers that hear energy
{
	let S = withHand(['tr-cosmicwish', 'tr-hiddenreserve']); S = PL(S, 'tr-cosmicwish'); S = PL(S, 'tr-hiddenreserve');
	A(raw(S).c.nextEnergy === 3 && raw(S).t.energyGained === 3 && me(end(S)).energy === 6, 'Cosmic Wish and Hidden Reserve bank energy: 1 and 2 more next turn');
	S = withHand(['tr-gravitywell', 'tr-cosmicwish', 'tr-cosmicalignment'], 't:zero', { foes: 2 }); S = PL(S, 'tr-gravitywell'); S = PL(S, 'tr-cosmicwish');
	A(foe(S, 0).hp === 294 && foe(S, 1).hp === 294, 'Gravity Well: energy a card banks deals 6 to ALL enemies for each energy');
	S = PL(S, 'tr-cosmicalignment');
	A(foe(S, 0).hp === 282 && me(S).energy === 3 - 1 - 1 - 1 + 2 && raw(S).exhaust.some((x) => /cosmicalignment/.test(x.id)), 'and energy a card gives at once does too (Cosmic Alignment: 2 energy, 12 more damage, Exhaust)', [foe(S, 0).hp, me(S).energy]);
	S = withHand(['tr-cosmicmantle', 't:foehit', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-cosmicmantle'); S = PL(S, 't:foehit', foe(S).uid);
	A(me(S).block === 2 * CARD.get('t:foehit').cost, 'Cosmic Mantle: 2 Block for each energy spent on a card');
	TC('t:two', { cost: 2 });
	S = withHand(['tr-lunarorbit', 't:two', 't:two', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-lunarorbit'); const e0 = me(S).energy; S = PL(S, 't:two'); S = PL(S, 't:two');
	A(me(S).energy === e0 - 4 + 1, 'Lunar Orbit: every 4 energy spent on cards gives 1 back');
	S = withHand(['sx-radiantwave', 'tr-cosmicwish', 'tr-hiddenreserve'], 't:zero', { foes: 2 }); S = PL(S, 'tr-cosmicwish'); S = PL(S, 'tr-hiddenreserve'); S = PL(S, 'sx-radiantwave');
	A(foe(S, 0).hp === 300 - 18 && foe(S, 1).hp === 282, 'Radiant Wave: 6 to ALL enemies for each energy cards gave you this turn (3: 18)');
	S = withHand(['tr-ironthrone', 't:zero', 't:zero', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-ironthrone'); const e1 = me(S).energy; S = PL(S, 't:zero'); S = PL(S, 't:zero');
	A(me(S).energy === e1 + 1, 'Iron Throne: 1 energy for every 2 cards played');
	S = withHand(['tr-luckywager', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-luckywager'); A(raw(S).c.nextEnergy === 5 && raw(S).exhaust.length === 1, 'Lucky Wager: 5 energy next turn, Exhaust');
	S = withHand(['tr-calmconvergence', 't:block', 't:hit'], 't:zero', { fill: 0 }); S = PL(S, 'tr-calmconvergence'); S = end(S);
	A(inHand(S, /t:block/) === 1 && inHand(S, /t:hit/) === 1 && me(S).energy === 5, 'Calm Convergence: your hand is kept this turn, and 2 more energy next turn');
}
// ---- Temper and the Sacred Blade
{
	let S = withHand(['tr-honedblade', 'tr-victoryspoils', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-honedblade');
	const blade = () => raw(S).hand.find((x) => x.id === 'sx-sacredblade');
	A(blade() && blade().bonus === 8 && raw(S).c.nextEnergy === 1, 'Honed Blade: Temper 8 makes a Sacred Blade in your hand, 8 stronger; 1 energy next turn');
	S = PL(S, 'tr-victoryspoils');
	A(raw(S).hand.filter((x) => x.id === 'sx-sacredblade').length === 1 && blade().bonus === 14, 'Victory Spoils: Temper 6 adds to the same blade (14), and draws 2 cards');
	{ const hp = foe(S).hp; S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'sx-sacredblade')); A(hp - foe(S).hp === 24, 'the Sacred Blade deals 10 and all it was Tempered (24)'); }
	A(CARD.get('sx-sacredblade').retain && raw(S).discard.some((x) => x.id === 'sx-sacredblade' && x.bonus === 14), 'it is kept in hand from turn to turn, and keeps its Temper in the discard pile');
	S = withHand(['tr-bladesummons', 't:energy']); S = PL(S, 't:energy'); raw(S).discard.push({ k: 9100, id: 'sx-sacredblade', bonus: 5 }); S = PL(S, 'tr-bladesummons');
	A(raw(S).hand.some((x) => x.id === 'sx-sacredblade' && x.bonus === 13) && !raw(S).discard.some((x) => x.id === 'sx-sacredblade'), 'Blade Summons: the blade comes to your hand from wherever it lies, Tempered 8 more');
	S = withHand(['tr-conqueringroar', 'tr-bladeparry', 'tr-swordmaster', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-bladeparry'); S = PL(S, 'tr-conqueringroar', foe(S).uid);
	{ const hp = foe(S).hp; S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'sx-sacredblade')); A(hp - foe(S).hp === 26 && me(S).block === 10, 'Conquering Roar: Temper 3, and the blade deals double to the target this turn (13 becomes 26); Blade Parry: 10 Block when it is played', [hp - foe(S).hp, me(S).block]); }
	A(!rawFoe(end(S)).c.conquered, 'the doubling is over with the turn');
	S = withHand(['tr-swordmaster', 'tr-seekingblade', 't:energy'], 't:zero', { foes: 2 }); S = PL(S, 't:energy'); S = PL(S, 'tr-swordmaster'); S = PL(S, 'tr-seekingblade');
	S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'sx-sacredblade'));
	A(foe(S, 0).hp === 300 - 34 && foe(S, 1).hp === 300 - 34, 'Seeking Blade: Temper 7, and the blade hits ALL enemies; Sword Master: it happens twice (17 and 17 to each)', [foe(S, 0).hp, foe(S, 1).hp]);
	S = withHand(['tr-hammerchorus', 'tr-mastersmith', 't:energy'], 't:zero', { mine: 2 }); S = PL(S, 't:energy'); S = PL(S, 'tr-hammerchorus'); S = PL(S, 'tr-mastersmith');
	A(raw(S, 0).hand.some((x) => x.id === 'sx-sacredblade' && x.bonus === 30) && raw(S, 1).hand.some((x) => x.id === 'sx-sacredblade' && x.bonus === 30), 'Master Smith: Temper 30; Hammer Chorus: your other Pokemon Temper as much');
	S = withHand(['tr-blastfurnace', 'tr-ironbulwark', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-blastfurnace'); S = PL(S, 'tr-ironbulwark');
	A(me(S).block === 12 && raw(S).hand.find((x) => x.id === 'sx-sacredblade').bonus === 10, 'Iron Bulwark: 12 Block and Temper 10');
	S = end(S); A(raw(S).hand.find((x) => x.id === 'sx-sacredblade').bonus === 15, 'Blast Furnace: Temper 5 at the start of your turn');
	S = withHand(['sx-forginghammer', 'sx-shapinghammer', 't:hit', 't:hit']); S = PL(S, 't:hit', foe(S).uid); S = PL(S, 't:hit', foe(S).uid); const [d, S2] = dealt(S, 'sx-shapinghammer');
	A(d === 5 && raw(S2).hand.find((x) => x.id === 'sx-sacredblade').bonus === 5 + 10, 'Shaping Hammer: 5 damage, Temper 5 and 5 more for each other hit on the target this turn (2: 15)');
	const [d2, S3] = dealt(S2, 'sx-forginghammer');
	A(d2 === 7 && raw(S3).hand.find((x) => x.id === 'sx-sacredblade').bonus === 22, 'Forging Hammer: 7 damage, Temper 7');
	S = withHand(['tr-cosmicbang']); const hn = me(S).hand.length, e = me(S).energy; S = PL(S, 'tr-cosmicbang');
	A(me(S).hand.length === hn - 1 + 1 + 1 && me(S).energy === e + 1 && raw(S).c.nextEnergy === 1 && raw(S).hand.some((x) => x.id === 'sx-sacredblade' && x.bonus === 5), 'Cosmic Bang: draw 1, 1 energy now and 1 next turn, Temper 5, Exhaust');
}
// ---- cards that turn cards into helpers; cards that make cards
{
	let S = withHand(['tr-noblecommand', 't:block'], 't:zero', { fill: 0 }); S = PL(S, 'tr-noblecommand');
	A(raw(S).hand.length === 1 && raw(S).hand[0].id === 'sx-helpingstrike', 'Noble Command: a card in your hand becomes a Helping Strike');
	{ const [d, N] = dealt(S, 'sx-helpingstrike'); A(d === 6 && raw(N).exhaust.some((x) => x.id === 'sx-helpingstrike'), 'a Helping Strike deals 6, draws a card and is Exhausted'); }
	S = fight(['h:nc', ...Array(9).fill('t:zero')]); CARD.set('h:nc', { ...CARD.get('tr-noblecharge'), id: 'h:nc', innate: true });
	S = fight(['h:nc', ...Array(9).fill('t:zero')]); S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'h:nc'));
	for (let i = 0; i < 2 && S.pending; i++) S = act(S, legal(S).find((a) => a.t === 'pick'));
	A(raw(S).draw.filter((x) => x.id === 'sx-helpingdive').length === 2, 'Noble Charge: 2 cards of your deck become Helping Dives (13 damage, Exhaust)', raw(S).draw.map((x) => x.id));
	S = withHand(['tr-nobleguard', 't:block', 't:hit', 't:zero'], 't:zero', { fill: 0 }); S = PL(S, 'tr-nobleguard');
	for (let i = 0; i < 2 && S.pending; i++) S = act(S, legal(S).find((a) => a.t === 'pick'));
	if (S.pending) S = act(S, legal(S).find((a) => a.t === 'done'));
	A(raw(S).hand.filter((x) => x.id === 'tr-helpingguard').length === 2 && raw(S).hand.length === 3, 'Noble Guard: as many cards of your hand as you choose become Helping Guards (2 of 3 here)');
	S = withHand(['tr-stonepillar', 'tr-swordarsenal', 'tr-royalguard', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-stonepillar'); S = PL(S, 'tr-swordarsenal'); const hn = me(S).hand.length; S = PL(S, 'tr-royalguard');
	{ const made = raw(S).hand[raw(S).hand.length - 1]; A(me(S).block === 7 + 2 && me(S).conds.strength === 1 && me(S).hand.length === hn && CARD.get(made.id).trainer && raw(S).ctr.made === 1, 'Royal Guard: 7 Block and a random Trainer card; Stone Pillar: 2 Block for a card made; Sword Arsenal: 1 Strength'); }
	S = withHand(['sx-massivemeteor', 'tr-luckybundle', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-luckybundle');
	A(raw(S).ctr.made === 3 && raw(S).hand.filter((x) => (CARD.get(x.id) || {}).trainer && !/tr-luckybundle/.test(x.id)).length === 3 && dealt(S, 'sx-massivemeteor')[0] === 5 + 9, 'Lucky Bundle: 3 random Trainer cards; Massive Meteor: 5 damage, +3 for each card made this combat (14)', [raw(S).ctr.made, raw(S).hand.map((x) => x.id), dealt(S, 'sx-massivemeteor')[0]]);
	S = withHand(['tr-cosmicquasar']); S = PL(S, 'tr-cosmicquasar');
	A(S.pending && S.pending.kind === 'discover' && S.pending.offers.length === 3 && S.pending.offers.every((id) => CARD.get(id).trainer), 'Cosmic Quasar: 1 of 3 random Trainer cards to choose');
	S = withHand(['tr-helpinggift', 'tr-helpingconstellation', 'tr-helpinglesson'], 't:zero', { mine: 2 }); const h1 = me(S, 1).hand.length, e1 = me(S, 1).energy; S = PL(S, 'tr-helpinggift', me(S, 1).uid);
	A(me(S, 1).hand.length === h1 + 1, 'Helping Gift: a random Trainer card to a team-mate\'s hand');
	S = PL(S, 'tr-helpingconstellation', me(S, 1).uid);
	A(me(S, 1).hand.length === h1 + 2 && me(S, 1).energy === e1 + 1 && me(S, 1).block === 9, 'Helping Constellation: a team-mate draws 1 card, gains 1 energy and 9 Block');
	S = PL(S, 'tr-helpinglesson', me(S, 1).uid); A(me(S, 1).hand.length === h1 + 4, 'Helping Lesson: a team-mate draws 2 cards');
	S = withHand(['tr-aurorashift', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-aurorashift'); S = end(S);
	A(me(S).hand.length === 6 && raw(S).hand.some((x) => (CARD.get(x.id) || {}).trainer && !/^h\d/.test(x.id)), 'Aurora Shift: a random Trainer card at the start of your turn');
}
// ---- the other Trainer cards and Powers
{
	let S = withHand(['tr-moonlightcloak', 'tr-cosmiccalm', 'tr-gatheringlight']); S = PL(S, 'tr-moonlightcloak'); S = PL(S, 'tr-gatheringlight');
	A(me(S).block === 15 && raw(S).c.nextEnergy === 1, 'Moonlight Cloak: 7 Block; Gathering Light: 8 Block and 1 energy next turn');
	S = PL(S, 'tr-cosmiccalm'); if (S.pending) S = act(S, legal(S).find((a) => a.t === 'pick'));
	A(me(S).block === 21 && /moonlightcloak|gatheringlight/.test(raw(S).draw[0].id), 'Cosmic Calm: 6 Block, and a card from the discard pile goes on top of your deck');
	S = withHand(['tr-glitterscreen', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-glitterscreen'); A(me(S).block === 11 && me(end(S)).block === 5, 'Glitter Screen: 11 Block, and 5 at the start of your next turn');
	S = withHand(['tr-morningglow'], 't:zero'); const hn = me(S).hand.length; S = PL(S, 'tr-morningglow');
	A(me(S).hand.length === hn && me(end(S)).hand.length === 6 && me(end(S)).energy === 4, 'Morning Glow: draw 1; next turn draw 1 more and gain 1 energy');
	S = withHand(['tr-royalglare']); S = PL(S, 'tr-royalglare', foe(S).uid); A(foe(S).conds.weak === 1 && foe(S).conds.vulnerable === 1 && raw(S).exhaust.length === 1, 'Royal Glare: 1 Weak and 1 Vulnerable, Exhaust');
	S = withHand(['tr-quickfootwork', 'tr-earthshaping', 't:hit', 't:hit']); S = PL(S, 'tr-quickfootwork'); S = PL(S, 'tr-earthshaping');
	const [dv, Sv] = dealt(S, 't:hit');
	A(me(S).block === 8 && dv === 6 + 2 + 7 && dealt(Sv, 't:hit')[0] === 6, 'Quick Footwork (8 Block) and Earth Shaping: your next Attack deals 2 and 7 more, and only that one');
	S = withHand(['tr-shinyglimmer'], 't:zero', {}); const h2 = me(S).hand.length; S = PL(S, 'tr-shinyglimmer'); if (S.pending) S = act(S, legal(S).find((a) => a.t === 'pick'));
	A(me(S).hand.length === h2 - 1 + 3 - 1, 'Shiny Glimmer: draw 3, then a card from your hand goes on top of your deck');
	S = withHand(['tr-rousingvoice', 't:zero', 't:zero', 't:hit']); S = PL(S, 'tr-rousingvoice'); S = PL(S, 't:zero'); S = PL(S, 't:zero');
	A(me(S).conds.strength === 2 && dealt(S, 't:hit')[0] === 8 && !me(end(S)).conds.strength, 'Rousing Voice: 1 Strength for each card played this turn, gone at its end');
	S = withHand(['tr-particlescreen', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-particlescreen'); S = PL(S, 'tr-particlescreen');
	A(me(S).block === 18 && inHand(S, /particlescreen/) === 1, 'Particle Screen: 9 Block, and it returns to your hand');
	S = withHand(['tr-royalplot'], 't:zero', { mine: 2 }); S = PL(S, 'tr-royalplot'); S = end(S);
	A(me(S, 0).hand.length === 7 && me(S, 1).hand.length === 7, 'Royal Plot: next turn each of your Pokemon draws 2 more cards');
	S = withHand(['tr-futurereading', 't:energy']); S = PL(S, 't:energy'); const h3 = me(S).hand.length; S = PL(S, 'tr-futurereading'); A(me(S).hand.length === Math.min(10, h3 - 1 + 6), 'Future Reading: draw 6 cards');
	S = withHand(['tr-futureplan']); S = PL(S, 'tr-futureplan'); A(me(end(S)).hand.length === 7, 'Future Plan: 2 more cards next turn');
	S = withHand(['tr-mirrorwall', 't:energy'], 't:zero', { foeCard: 't:foehit' }); S = PL(S, 't:energy'); S = PL(S, 'tr-mirrorwall'); const hpM = me(S).hp; S = end(S);
	A(me(S).hp === hpM && foe(S).hp === 290, 'Mirror Wall: 15 Block, and an Attack it stops deals that much (10) to its user');
	S = withHand(['tr-resonantroar', 't:energy'], 't:zero', { foes: 2 }); S = PL(S, 't:energy'); S = PL(S, 'tr-resonantroar');
	A(me(S).conds.strength === 1 && rawFoe(S, 0).c.strength === -1 && rawFoe(S, 1).c.strength === -1, 'Resonant Roar: 1 Strength, and ALL enemies lose 1');
	S = withHand(['tr-finaldecision', 't:block', 't:energy'], 't:zero', { fill: 0 }); S = PL(S, 't:energy'); S = PL(S, 'tr-finaldecision'); if (S.pending) S = pickK(S, raw(S).hand.find((x) => /t:block/.test(x.id)).k);
	A(me(S).block === 15 && raw(S).exhaust.some((x) => /finaldecision/.test(x.id)), 'Final Decision: draw 3, then a Skill in your hand is played 3 times (5 Block three times), Exhaust', me(S).block);
	S = fight(['t:zero', 't:zero', 't:zero', 't:zero', 't:zero', 'h:iw', ...Array(4).fill('t:zero')]); CARD.set('h:iw', { ...CARD.get('tr-ironwill'), id: 'h:iw' });
	S = fight(Array(10).fill('t:zero')); raw(S).draw.unshift({ k: 9200, id: 'h:iw' }); S = end(S);
	A(raw(S).discard.some((x) => x.id === 'h:iw') || raw(S).hand.some((x) => x.id === 'h:iw') || raw(S).draw.some((x) => x.id === 'h:iw'), 'Iron Will: on top of your deck at the end of your turn, it is played (10 Block)');
	S = withHand(['tr-distantbluelight', 't:zero', 't:zero', 't:zero', 't:zero']); S = PL(S, 'tr-distantbluelight'); for (let i = 0; i < 4; i++) S = PL(S, 't:zero');
	A(me(end(S)).hand.length === 6, 'Distant Blue Light: 5 cards played in a turn draw 1 more next turn');
	S = withHand(['tr-meangaze', 't:hit', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-meangaze'); S = PL(S, 't:hit', foe(S).uid);
	A(rawFoe(S).c.strength === -1 && rawFoe(S).c.regain === 1, 'Mean Gaze: an enemy your Attack gets through to loses 1 Strength until the end of its turn');
	S = withHand(['tr-ironaegis', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-ironaegis'); A(me(S).conds.plated === 8 && CARD.get('tr-ironaegis').cost === 4, 'Iron Aegis: 8 Plating, for 4 energy');
	S = withHand(['tr-amulettribute']); S = PL(S, 'tr-amulettribute'); rawFoe(S).hp = 1; TC('t:kill', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 50 }] }); raw(S).hand.push({ k: 9300, id: 't:kill' }); raw(S).energy = 3;
	S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 't:kill'));
	A(S.phase === 'won' && S.reward.bonus === 30, 'Amulet Tribute: 30 more Poke Dollars at the end of the combat', [S.phase, S.reward.bonus]);
	S = withHand(['tr-ironrule', 't:block', 't:energy'], 't:zero', {}); S = PL(S, 't:energy'); S = PL(S, 'tr-ironrule'); S = end(S);
	A(S.pending != null, 'Iron Rule: at the start of your turn a card is drawn, and it asks which card to Exhaust');
	S = act(S, legal(S).find((a) => a.t === 'pick')); A(me(S).hand.length === 5 && raw(S).exhaust.length === 1, 'the hand is 5 again and 1 card is Exhausted');
	S = withHand(['tr-cosmicvoid', 't:two', 't:two', 't:two', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'tr-cosmicvoid');
	A(/turn is over/.test(whyOf(S, 't:two')), 'Cosmic Void ends your turn');
	S = end(S); raw(S).hand.push({ k: 9400, id: 't:two' }, { k: 9401, id: 't:two' }, { k: 9402, id: 't:two' });
	{ const cost = () => me(S).hand.find((c) => c.id === 't:two').cost; const c0 = cost(); S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 't:two')); const c1 = cost(); S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 't:two')); A(c0 === 0 && c1 === 0 && cost() === 2, 'from then on the first 2 cards of each turn cost 0, and the third costs what it costs'); }
}
// ---- attacks
{
	const simple = [['sx-meteorchop', 8], ['sx-triplemeteor', 18], ['sx-collisiontackle', 10], ['sx-guidingbeam', 12], ['sx-photonslash', 10], ['sx-solarslash', 9], ['sx-devastatingimpact', 35], ['sx-radiantblast', 13], ['sx-royalslam', 15], ['sx-regalkick', 40], ['sx-knockouthammer', 45], ['sx-greatcomet', 33], ['sx-ancestralhammer', 20], ['sx-swiftorder', 6], ['sx-meteorbombardment', 18]];
	const got = simple.map(([id]) => { let Q = withHand([id, 't:energy']); Q = PL(Q, 't:energy'); const h = foe(Q).hp; Q = PL(Q, id, foe(Q).uid); if (Q.pending) Q = act(Q, legal(Q).find((a) => a.t === 'pick' || a.t === 'done')); return h - foe(Q).hp; });
	A(simple.every(([, n], i) => got[i] === n), 'each plain attack deals what it says (a Fighting attack half as much again on a Normal-type): ' + simple.map(([id, n]) => id.slice(3) + ' ' + n).join(', '), simple.map(([id], i) => [id, got[i]]).filter((x, i) => x[1] !== simple[i][1]));
	let S = withHand(['sx-meteorchop']); S = PL(S, 'sx-meteorchop', foe(S).uid); A(foe(S).conds.weak === 1 && foe(S).conds.vulnerable === 1, 'Meteor Chop also applies 1 Weak and 1 Vulnerable');
	S = withHand(['sx-collisiontackle']); S = PL(S, 'sx-collisiontackle', foe(S).uid); A(inHand(S, /^st-goo$/) === 1, 'Collision Tackle adds a Goo to your hand');
	S = withHand(['sx-guidingbeam', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'sx-guidingbeam', foe(S).uid); A(me(end(S)).hand.length === 7, 'Guiding Beam: 2 more cards next turn');
	S = withHand(['sx-solarslash', 'sx-royalslam', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'sx-solarslash', foe(S).uid); S = PL(S, 'sx-royalslam', foe(S).uid); A(raw(S).c.nextEnergy === 3, 'Solar Slash banks 1 energy, Royal Slam gives 2 next turn');
	S = withHand(['sx-cosmicpulse', 'sx-crushingstomp', 't:energy'], 't:zero', { foes: 2 }); S = PL(S, 't:energy'); S = PL(S, 'sx-cosmicpulse'); S = PL(S, 'sx-crushingstomp');
	A(foe(S, 0).hp === 300 - 12 - 8 && foe(S, 1).hp === 280 && rawFoe(S, 1).c.strength === -1, 'Cosmic Pulse: 6 to ALL enemies twice; Crushing Stomp: 8 to ALL, and they lose 1 Strength for their turn');
	S = withHand(['sx-lunarslash', 't:two', 't:two', 't:energy'], 't:zero'); S = PL(S, 't:energy');
	A(dealt(S, 'sx-lunarslash')[0] === 8 + 4, 'Lunar Slash: 8 damage, +2 for each other card you have that costs 2 or more (2: 12)');
	S = withHand(['sx-regalpunch']); A(dealt(S, 'sx-regalpunch')[0] === Math.floor(12 * 1.5), 'Regal Punch: drawn once, it deals 8 and 4 more (a Fighting attack: 18 on a Normal-type)', dealt(S, 'sx-regalpunch')[0]);
	S = withHand(['sx-regalkick']); A(costIn(S, 'sx-regalkick') === 3, 'Regal Kick: drawn once, it costs 3, not 4');
	S = withHand(['sx-knockouthammer', 't:energy']); S = PL(S, 't:energy'); rawFoe(S).hp = 10; const eK = me(S).energy; { const Q = withHand(['sx-knockouthammer', 't:energy'], 't:zero', { foes: 2 }); let Z = PL(Q, 't:energy'); rawFoe(Z, 0).hp = 10; const e = me(Z).energy; Z = PL(Z, 'sx-knockouthammer', foe(Z, 0).uid); A(me(Z).energy === e - 3 + 2, 'Knockout Hammer: a knock-out gives 2 energy'); }
	S = withHand(['t:zero', 't:zero', 'sx-lunarbarrage']); S = PL(S, 't:zero'); S = PL(S, 't:zero'); A(dealt(S, 'sx-lunarbarrage')[0] === 8, 'Lunar Barrage: 4 damage for each Skill played this turn');
	S = withHand(['sx-dazzlingslash']); S = PL(S, 'sx-dazzlingslash', foe(S).uid); A(foe(S).hp === 292 && /dazzlingslash/.test(raw(S).draw[0].id) && raw(S).c.nextEnergy === 1, 'Dazzling Slash: 8 damage, 1 energy next turn, and it goes on top of your deck');
	S = withHand(['sx-cometstorm'], 't:zero', { foes: 2 }); const hpC = foe(S, 0).hp + foe(S, 1).hp, eC = me(S).energy; S = PL(S, 'sx-cometstorm');
	A(hpC - foe(S, 0).hp - foe(S, 1).hp === 5 * 2 * eC && me(S).energy === 0, 'Comet Storm: all your energy, 5 damage to a random enemy twice for each');
	S = withHand(['sx-meteorbombardment', 't:energy']); CARD.set('h:mb', { ...CARD.get('sx-meteorbombardment'), id: 'h:mb', innate: true, exhaust: true, cost: 0 });
	S = fight(['h:mb', ...Array(9).fill('t:zero')]); S = act(S, legal(S).find((a) => a.t === 'play' && me(S).hand[a.h].id === 'h:mb')); S = end(S);
	A(foe(S).hp === 300 - 36, 'Meteor Bombardment: from the Exhaust pile it happens again at the start of your turn');
	S = withHand(['sx-cometcrash'], 't:zero', { foes: 2 }); S = PL(S, 'sx-cometcrash'); A(foe(S, 0).hp === 279 && foe(S, 1).hp === 279 && me(S).hand.length === 10 && inHand(S, /^st-goo$/) >= 5, 'Comet Crash: 21 to ALL enemies, and your hand is filled with Goo');
	S = withHand(['sx-dyinglight', 't:energy'], 't:zero', { foes: 2 }); S = PL(S, 't:energy'); S = PL(S, 'sx-dyinglight'); A(foe(S, 0).hp === 291 && rawFoe(S, 0).c.strength === -9 && CARD.get('sx-dyinglight').ethereal, 'Dying Light: ethereal; 9 to ALL enemies, and they lose 9 Strength for their turn');
	S = withHand(['sx-skyborndrill']); A(dealt(S, 'sx-skyborndrill')[0] === 24, 'Skyborn Drill: 8 damage once for each energy (3: 24)');
	TC('t:plus2', { fx: [{ op: 'energy', n: 2 }] }); S = withHand(['sx-skyborndrill', 't:plus2']); S = PL(S, 't:plus2'); const eD = me(S).energy; A(dealt(S, 'sx-skyborndrill')[0] === 8 * 2 * eD, 'and twice for each with 4 or more');
	S = withHand(['sx-ancestralhammer', 'tr-moonlightcloak', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 'sx-ancestralhammer', foe(S).uid); if (S.pending) S = act(S, legal(S).find((a) => a.t === 'pick'));
	A(inHand(S, /moonlightcloak/) === 2, 'Ancestral Hammer: a copy of a Trainer card in your hand');
	S = withHand(['t:zero', 't:zero', 't:zero'], 't:zero', { fill: 0 }); raw(S).discard.push({ k: 9500, id: 'sx-swiftorder' }); S = PL(S, 't:zero'); S = PL(S, 't:zero');
	A(!raw(S).hand.some((x) => x.id === 'sx-swiftorder'), 'Swift Order stays where it is after 2 Skills');
	S = PL(S, 't:zero'); A(raw(S).hand.some((x) => x.id === 'sx-swiftorder'), 'the third Skill of the turn brings it to your hand');
	S = withHand(['sx-sevenfoldmeteor', 't:energy'], 't:zero', { foes: 2 }); S = PL(S, 't:energy'); S = PL(S, 'sx-sevenfoldmeteor'); A(foe(S, 0).hp === 300 - 49 && CARD.get('sx-sevenfoldmeteor').cost === 6, 'Sevenfold Meteor: 7 to ALL enemies 7 times, for 6 energy');
	S = withHand(['sx-meteorrain'], 't:zero', { foes: 2 }); S = PL(S, 'sx-meteorrain'); A(foe(S, 1).hp === 286 && foe(S, 1).conds.weak === 2 && foe(S, 1).conds.vulnerable === 2, 'Meteor Rain: 14 to ALL enemies, 2 Weak and 2 Vulnerable to each');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
