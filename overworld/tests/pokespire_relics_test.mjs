// Pokespire, S6: AN EQUIVALENT OF EVERY RELIC (Plans/POKESPIRE_SPIRE_PLAN.md; owner, 2026-12-15: "some equivalent of
// every slay the spire card & relic in this game").
//   - tools/pokespire/spire_relics.json is the checklist: 180 rows, one for each relic of that game; every answer
//     given names a real key item or held item of Pokespire; the tiers that are DONE have no row unanswered, and the
//     number still unanswered may only go down;
//   - the Spire relics (pokespire/js/relics.js SPIRE_KEYS) are key items for the whole team, named after Pocket
//     Enhanced's Tools or items of the overworld game, never with a name of that game or one already in use;
//   - each relic of batch 1 does what its words say, in a fight or on the road;
//   - rules 10: they are found (an elite always drops a key item); a run of rules 9 never finds one, and the six runs
//     recorded under rules 9 play to the very same end.
// Node only.
//
//   node overworld/tests/pokespire_relics_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { CARD, newCombat, act, legal, view } from '../../pokespire/js/combat.js';
import { KEY, KEY_ITEMS, SPIRE_KEYS, SPIRE2_KEYS, KEY_ODDS, runFx } from '../../pokespire/js/relics.js';
import { ITEM, ITEMS } from '../../pokespire/js/items.js';
import { SPIRE_CARDS } from '../../pokespire/js/spirecards.js';
import { MOVE_CARDS } from '../../pokespire/js/cards.js';
import { makeYou, makeFoe } from '../../pokespire/js/monsters.js';
import { chooseRun } from '../../pokespire/js/autoplay.js';
import { CARDS as POCKET } from '../../pocketenhanced/js/data/cards.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
const norm = (s) => String(s).toLowerCase().replace(/é/g, 'e').replace(/[^a-z0-9]/g, '');

// ================================================================= the checklist
const MAP = JSON.parse(fs.readFileSync(path.join(HERE, '../../tools/pokespire/spire_relics.json'), 'utf8')).rows;
/** The tiers that are finished: none of their rows may be unanswered. (A batch adds its tier here.) */
const DONE = ['starter', 'common', 'uncommon', 'rare', 'boss', 'shop', 'event'];
/** How many rows had no answer when this was last counted. It may only go down. */
const TODO_AT_MOST = 0;
const byTier = {}; for (const r of MAP) byTier[r[0]] = (byTier[r[0]] || 0) + 1;
A(MAP.length === 180 && same(byTier, { starter: 4, common: 36, uncommon: 36, rare: 34, boss: 30, shop: 20, event: 20 }), 'the checklist has a row for each of that game\'s 180 relics: 4 a character begins with, 36 common, 36 uncommon, 34 rare, 30 from bosses, 20 from the shop, 20 from events', byTier);
A(MAP.every((r) => r.length === 5 && typeof r[1] === 'string' && ['', 'red', 'green', 'blue', 'purple'].includes(r[2]) && r[3].length > 8 && (r[4] === null || /^(key|item):[a-z0-9]+$/.test(r[4]))) && new Set(MAP.map((r) => r[1])).size === 180, 'every row is whole: its tier, name, whose it is, what it does, and its answer or none yet');
const answerOf = (r) => (!r[4] ? null : r[4].startsWith('key:') ? KEY.get(r[4].slice(4)) || null : ITEM.get(r[4].slice(5)) || null);
A(MAP.filter((r) => r[4] && !answerOf(r)).length === 0, 'every answer names a real key item or held item', MAP.filter((r) => r[4] && !answerOf(r)).map((r) => r[1] + ' > ' + r[4]));
const open = MAP.filter((r) => !r[4]);
A(DONE.every((t) => !open.some((r) => r[0] === t)), `the tiers that are done (${DONE.join(', ')}) have no row unanswered`, open.filter((r) => DONE.includes(r[0])).map((r) => r[1]));
A(open.length <= TODO_AT_MOST, `${MAP.length - open.length} of ${MAP.length} rows are answered; the ${open.length} still open may only go down (it was ${TODO_AT_MOST})`, open.length);
const used = new Set(MAP.filter((r) => r[4] && r[4].startsWith('key:')).map((r) => r[4].slice(4)));
A(SPIRE_KEYS.every((k) => used.has(k.id)), 'every Spire relic is the answer to a row', SPIRE_KEYS.filter((k) => !used.has(k.id)).map((k) => k.id));
A(MAP.filter((r) => r[4] && !SPIRE_KEYS.some((k) => 'key:' + k.id === r[4])).length === 11, '11 rows are answered by a key item or a held item the game already had (Running Shoes, Bicycle, Town Map, Rocky Helmet, ...)', MAP.filter((r) => r[4] && !SPIRE_KEYS.some((k) => 'key:' + k.id === r[4])).map((r) => r[4]));

// ================================================================= the relics
const bagSrc = fs.readFileSync(path.join(HERE, '../bag.js'), 'utf8');
const gameItem = new Set([...bagSrc.slice(bagSrc.indexOf('export const ITEMS = {')).matchAll(/^\t[a-z0-9_]+:\s*\{\s*name:\s*'([^']+)'/gm)].map((m) => norm(m[1])));
const pocketTool = new Set(POCKET.filter((c) => c.kind === 'tool').map((c) => norm(c.name)));
A(SPIRE_KEYS.filter((k) => k.since === 10).length === 33 && new Set(SPIRE_KEYS.map((k) => k.id)).size === SPIRE_KEYS.length && SPIRE_KEYS.every((k) => k.kind === 'key' && [10, 11, 12, 13, 14].includes(k.since) && k.text && k.price >= 180 && ['common', 'uncommon', 'rare', 'boss', 'shop', 'event'].includes(k.tier)), 'batch 1: 33 Spire relics, key items found from rules 10');
A(gameItem.size > 300 && SPIRE_KEYS.every((k) => pocketTool.has(norm(k.name)) || gameItem.has(norm(k.name))) && SPIRE_KEYS.filter((k) => pocketTool.has(norm(k.name))).length >= 14, 'each is named after a Tool of Pocket Enhanced or an item of the overworld game', SPIRE_KEYS.filter((k) => !pocketTool.has(norm(k.name)) && !gameItem.has(norm(k.name))).map((k) => k.name));
const taken = new Set([...SPIRE_CARDS, ...MOVE_CARDS, ...ITEMS, ...KEY_ITEMS].map((x) => norm(x.name))), theirs = new Set(MAP.map((r) => norm(r[1])));
A(SPIRE_KEYS.every((k) => !taken.has(norm(k.name)) && !theirs.has(norm(k.name))) && new Set(SPIRE_KEYS.map((k) => norm(k.name))).size === SPIRE_KEYS.length, 'none bears a name of that game, or one a card, a move, a held item or another key item already has', SPIRE_KEYS.filter((k) => taken.has(norm(k.name)) || theirs.has(norm(k.name))).map((k) => k.name));
A(SPIRE_KEYS.every((k) => k.passive || k.triggers || k.run || k.gain) && KEY.size === KEY_ITEMS.length + SPIRE_KEYS.length + SPIRE2_KEYS.length + 18 /* (rules 31: the crests of evolving) */ && KEY_ODDS.common > KEY_ODDS.uncommon && KEY_ODDS.uncommon > KEY_ODDS.rare, 'each does something: in a fight, on the road, or once when it is picked up');

// ================================================================= in a fight
const T = (id, o) => CARD.set(id, { id, name: id, type: 'Normal', kind: 'skill', cost: 0, target: 'self', fx: [], cat: 'Status', tags: [], text: id, ...o });
T('t:zero', {}); T('t:hit', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 6 }] }); T('t:tap', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 2 }] });
T('t:foehit', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 1, fx: [{ op: 'dmg', n: 6 }] }); T('t:poison', { target: 'enemy', fx: [{ op: 'apply', cond: 'poison', n: 3, to: 'target' }] });
T('t:block', { fx: [{ op: 'block', n: 5 }] });
const K = (...ids) => ids.map((id) => KEY.get(id));
const fight = (deck, relics, o = {}) => newCombat({ seed: o.seed || 7, kind: o.kind || 'normal', rules: Run.RUN_REV, you: [...Array(o.team || 1)].map(() => ({ ...makeYou('bulbasaur', 10, { deck, hp: o.hp, item: o.item || null }), ability: null, relics })), foe: [...Array(o.foes || 1)].map((_, i) => ({ ...makeFoe('snorlax', 10, o.rank || 'normal', 5 + i, { maxHp: o.foeHp || 300 }), ability: null, deck: Array(8).fill(o.foeCard || 't:zero') })) });
const me = (S) => view(S).units.find((u) => u.side === 'you'), foe = (S, i = 0) => view(S).units.filter((u) => u.side === 'foe')[i];
const end = (S) => act(S, { t: 'end' });
const playAny = (S, id, tgt) => { const h = me(S).hand.find((c) => c.id === id); return act(S, legal(S).find((x) => x.t === 'play' && x.h === h.h && (!tgt || x.tgt === tgt))); };
{
	const plain = fight(Array(10).fill('t:hit'), []);
	A(me(plain).block === 0 && me(plain).energy === 3 && me(plain).hand.length === 5 && !me(plain).conds.strength, '(a fight with no relic: 5 cards, 3 energy, no Block)');
	const S = fight(Array(10).fill('t:hit'), K('heavyhelmet', 'luckymittens', 'beastite', 'ovalstone', 'zapplate', 'mindplate', 'futureboosterenergycapsule', 'ancientboosterenergycapsule'));
	const v = me(S);
	A(v.block === 10, 'Heavy Helmet: start each combat with 10 Block', v.block);
	A(v.hand.length === 5 + 2 + 1 && v.hand.some((c) => c.id === 'tr-elixir'), 'Lucky Mittens: 2 more cards on the first turn; Ancient Booster Energy Capsule: an Elixir in the first hand', v.hand.length);
	A(v.conds.strength === 1 && v.conds.dexterity === 1 && v.conds.surge === 1 && v.conds.mantra === 1, 'Beastite: 1 Strength; Oval Stone: 1 Dexterity; Zap Plate: 1 Surge; Mind Plate: 1 Mantra at the start of the turn', v.conds);
	A(same(v.charges.map((c) => c.t), ['Electric']), 'Future Booster Energy Capsule: an Electric charge at the start of the combat');
	const S2 = end(S);
	A(me(S2).hand.length === 5 + 1 && me(S2).hand.filter((c) => c.id === 'tr-elixir').length === 1 && me(S2).conds.mantra === 2 && me(S2).charges.length === 1 && me(S2).block === 0, 'on the second turn: the usual 5 cards (and the Elixir, which is kept), Mantra again, no second charge or Elixir, no Block');
	const L = fight(Array(10).fill('t:hit'), K('lightball')); const h0 = foe(L).hp; let L2 = playAny(L, 't:hit', foe(L).uid); const d1 = h0 - foe(L2).hp; const h1 = foe(L2).hp; L2 = playAny(L2, 't:hit', foe(L2).uid);
	A(d1 === 14 && h1 - foe(L2).hp === 6, 'Light Ball: the first Attack of each combat deals 8 more (6 > 14), the next its own 6');
	const D = fight(Array(10).fill('t:zero'), K('darkpendant', 'berryjuice'), { foes: 2, hp: 20 });
	A([0, 1].every((i) => foe(D, i).conds.vulnerable === 1) && me(D).hp === 22, 'Dark Pendant: 1 Vulnerable to ALL enemies at the start; Berry Juice: 2 HP at the start');
	let N = fight(Array(10).fill('t:zero'), K('deceptiveneedle')); N = playAny(N, 't:zero'); N = end(N);
	let Na = fight(Array(10).fill('t:hit'), K('deceptiveneedle')); Na = playAny(Na, 't:hit', foe(Na).uid); Na = end(Na);
	A(me(N).energy === 4 && me(Na).energy === 3, 'Deceptive Needle: a turn with no Attack gives 1 energy the next turn; a turn with one does not');
	let M = fight(Array(10).fill('t:zero'), K('memorylight'), { foeCard: 't:foehit' }); M = end(M);
	A(me(M).hand.length === 8, 'Memory Light: the first loss of HP in a combat draws 3 cards');
	M = end(M);
	A(me(M).hand.length === 5, 'once a combat');
	let O = fight(Array(10).fill('t:zero'), K('metalcorebarrier'), { foeCard: 't:foehit' }); const oh = me(O).hp; O = end(O);
	const lostPlain = (() => { let Q = fight(Array(10).fill('t:zero'), [], { foeCard: 't:foehit' }); const h = me(Q).hp; Q = end(Q); return h - me(Q).hp; })();
	A(lostPlain === 6 + 0 || lostPlain > 0, '(an enemy hit costs HP)');
	A(oh - me(O).hp === Math.max(0, lostPlain - 6), 'Metal Core Barrier: ending the turn with no Block gives 6 Block, in time for the enemy\'s attack', [lostPlain, oh - me(O).hp]);
	let Ob = fight(Array(10).fill('t:block'), K('metalcorebarrier')); Ob = playAny(Ob, 't:block'); const obv = act(Ob, { t: 'end' });
	A(me(Ob).block === 5, 'with Block already, it gives nothing');
	const Bt = fight(Array(10).fill('t:tap'), K('heavydutyboots')), Bn = fight(Array(10).fill('t:tap'), []);
	const tap = (S0) => { const h = foe(S0).hp; return h - foe(playAny(S0, 't:tap', foe(S0).uid)).hp; };
	A(tap(Bn) === 2 && tap(Bt) === 5, 'Heavy-Duty Boots: an Attack that would deal 4 or less deals 5 (2 > 5)');
	let Tx = fight(Array(10).fill('t:poison'), K('toxicplate')); Tx = playAny(Tx, 't:poison', foe(Tx).uid);
	A(foe(Tx).conds.poison === 4, 'Toxic Plate: Poison applied is 1 more (3 > 4)');
	let E = fight(Array(12).fill('t:hit'), K('electricalcord')); let energyAt = [];
	for (let turn = 0; turn < 4; turn++) { for (let i = 0; i < 3; i++) { E = playAny(E, 't:hit', foe(E).uid); energyAt.push(me(E).energy); } E = end(E); }
	A(energyAt[8] === 3 && energyAt[9] === 4, 'Electrical Cord: the tenth Attack played gives 1 energy (the Attack of this test costs nothing: 3 > 4)', energyAt);
	let Rs = fight(Array(10).fill('t:hit'), K('rescuescarf'), { foeHp: 5, hp: 20 }); Rs = playAny(Rs, 't:hit', foe(Rs).uid);
	A(Rs.phase === 'won' && Rs.units[0].hp === 26, 'Rescue Scarf: 6 HP at the end of each combat');
	let Rd = fight(Array(10).fill('t:zero'), K('redshard'), { foeCard: 't:foehit', hp: 24 }); for (let i = 0; i < 3 && !me(Rd).conds.strength; i++) Rd = end(Rd);
	A(me(Rd).conds.strength === 3 && me(Rd).hp <= me(Rd).maxHp / 2, 'Red Shard: falling to half HP or less gives 3 Strength', [me(Rd).hp, me(Rd).maxHp]);
	const oran = ITEM.get('oranberry');
	let Sb = fight(Array(10).fill('t:zero'), K('smallballoon'), { foeCard: 't:foehit', hp: 24, item: oran }); const before = me(Sb).hp; Sb = end(Sb);
	const plainBerry = (() => { let Q = fight(Array(10).fill('t:zero'), [], { foeCard: 't:foehit', hp: 24, item: oran }); Q = end(Q); return me(Q).hp; })();
	A(me(Sb).hp === plainBerry + 5, 'Small Balloon: a berry eaten heals 5 HP more', [before, plainBerry, me(Sb).hp]);
	const team = fight(Array(10).fill('t:zero'), K('beastite'), { team: 3 });
	A(view(team).units.filter((u) => u.side === 'you').every((u) => u.conds.strength === 1), 'a key item works for the whole team: each of three Pokemon has the Strength');
}
for (const k of [...CARD.keys()]) if (/^t:/.test(k)) CARD.delete(k);

// ================================================================= on the road
/** A run of the newest rules standing on its first map, holding these key items. */
const runWith = (ids, seed = 31) => { let R = Run.newRun({ seed }); const r = lcg(seed + 1); let n = 0; while (R.phase !== 'map' && n < 50) { R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); n++; } for (const id of ids) R.relics.push({ kind: 'key', id }); return R; };
const step = (R, a) => Run.actRun(JSON.parse(JSON.stringify(R)), a);
/** Make the run stand in a place of this kind, as the run itself would on arriving. */
const arrive = (R, type) => { const Q = JSON.parse(JSON.stringify(R)); const n = Q.map.rows.flat().find((x) => x.type === type) || { ...Q.map.rows[1][0], type }; return Run.arriveForTest(Q, { ...n, type }); };
{
	A(typeof Run.arriveForTest === 'function' && typeof Run.addCurse === 'function', 'the run lets a test stand it in a place, and give a curse');
	// ---- found, and what happens on picking one up
	let R = runWith([]); const hp0 = R.team.map((m) => [m.hp, m.maxHp]);
	R = Run.gainKeyForTest(JSON.parse(JSON.stringify(R)), 'sweetapple');
	A(R.team.every((m, i) => m.maxHp === hp0[i][1] + 7 && m.hp === hp0[i][0] + 7) && R.relics.some((x) => x.id === 'sweetapple'), 'Sweet Apple: each Pokemon gains 7 max HP when it is picked up');
	let Rl = JSON.parse(JSON.stringify(R)); Rl.team[0].level = 5; const lvl = Run.levelUpForTest(Rl, 0);
	A(lvl.team[0].maxHp === Run.hpForTest(lvl.team[0].level) + 7, 'and keeps them through its levels');
	let U = runWith([]); U.team[0].deck = ['tackle', 'tackle', 'tackle', 'growl', 'growl', 'guard', 'guard', 'tackle', 'tackle', 'tackle'];
	const ups = (Q, kind) => Q.team[0].deck.filter((id) => CARD.get(id).up && CARD.get(id).kind === kind).length;
	const U1 = Run.gainKeyForTest(JSON.parse(JSON.stringify(U)), 'powderjar'), U2 = Run.gainKeyForTest(JSON.parse(JSON.stringify(U)), 'dragonscale');
	A(ups(U1, 'skill') === 2 && ups(U1, 'attack') === 0 && ups(U2, 'attack') === 2 && ups(U2, 'skill') === 0, 'Powder Jar upgrades 2 random Skills, Dragon Scale 2 random Attacks, when picked up');
	let C = Run.gainKeyForTest(runWith([]), 'clearveil'); const d0 = C.team[0].deck.length;
	const t1 = Run.addCurse(C, 0, 'cu-ironball'), t2 = Run.addCurse(C, 0, 'cu-ironball'), t3 = Run.addCurse(C, 0, 'cu-ironball');
	A(!t1 && !t2 && t3 && C.team[0].deck.length === d0 + 1 && C.team[0].deck.includes('cu-ironball') && C.curseWards === 0, 'Clear Veil turns the next 2 curses away; the third takes');
	// ---- money
	let P = runWith(['pearl']); const rw = arrive(P, 'fight'); let Q = rw; const r = lcg(5); let n = 0;
	while (Q.phase !== 'reward' && Q.phase !== 'lost' && n < 300) { Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); n++; }
	if (Q.phase === 'reward' && Q.pending.reward.cards.length) { const m0 = Q.money; const Q2 = step(Q, { t: 'take', i: 0 }); A(Q2.money === m0 + 9, 'Pearl: 9 Poké Dollars whenever a Pokemon learns a card'); } else A(false, 'a fight was won to test Pearl', Q.phase);
	let B = runWith(['bigpearl']); const b0 = B.money; const B1 = arrive(B, 'rest');
	A(B1.money === b0 + 12, 'Big Pearl: 12 Poké Dollars at each stop');
	let Bs = arrive(B, 'shop'); const buy = Run.legalRun(Bs).find((a) => a.t === 'buy');
	if (buy) { Bs = step(Bs, buy); const m1 = Bs.money; Bs.phase = 'map'; Bs.pending = null; const Bs2 = arrive(Bs, 'rest'); A(Bs.bankSpent === true && Bs2.money === m1, 'until something is bought at a Poké Mart: then never again'); } else A(false, 'something could be bought', Bs.money);
	let V = runWith(['bikevoucher']); V.removals = 3; const Vs = arrive(V, 'shop'), Vn = arrive(runWith([]), 'shop');
	A(Vs.pending.shop.removePrice === 50 && Vn.pending.shop.removePrice > 50, 'Bike Voucher: removing a card at a Mart always costs 50');
	let G = runWith(['oldgateau']); G.team.forEach((m) => { m.hp = 10; }); const Gs = arrive(G, 'shop');
	A(Gs.team.every((m) => m.hp === 25), 'Old Gateau: entering a Mart heals 15 HP');
	// ---- the road
	let Sr = runWith(['superrepel']); const seenEvents = new Set(); for (let s = 0; s < 60; s++) { const Qe = JSON.parse(JSON.stringify(Sr)); Qe.rng = 1000 + s * 77; seenEvents.add(Run.eventIdForTest(Qe)); }
	const plainEvents = new Set(); for (let s = 0; s < 60; s++) { const Qe = runWith([]); Qe.rng = 1000 + s * 77; plainEvents.add(Run.eventIdForTest(Qe)); }
	A(!seenEvents.has('ambush') && plainEvents.has('ambush') && seenEvents.size >= 4, 'Super Repel: no ambush among the events of the road (without it there are)', [...seenEvents]);
	let Sk = runWith(['storagekey']); let got = []; for (let i = 0; i < 8; i++) { const m0 = Sk.money; Sk = arrive(Sk, 'event'); got.push(Sk.money - m0); Sk.phase = 'map'; Sk.pending = null; }
	A(got.filter((x) => x > 0).length === 2 && got[3] > 0 && got[7] > 0, 'Storage Key: every fourth event also holds treasure', got);
	// ---- Pokemon Centers
	let Tc = runWith(['masterpieceteacup']); Tc = arrive(Tc, 'rest');
	A(Tc.restBoost === 2, 'Masterpiece Teacup: a visit to a Pokémon Center saves up 2 energy');
	Tc = step(Tc, { t: 'leave' }); Tc = arrive(Tc, 'fight');
	const y = view(Tc.combat).units.find((u) => u.side === 'you');
	A(y.energy === 5 && !Tc.restBoost, 'the next combat starts with 2 more energy, once');
	let Lw = runWith(['lunarwing']); Lw = arrive(Lw, 'rest'); Lw = step(Lw, { t: 'heal' });
	A(Lw.phase === 'reward' && Lw.pending.reward.cards.length === 3 && Run.legalRun(Lw).some((a) => a.t === 'take'), 'Lunar Wing: resting at a Pokémon Center also offers a card');
	const Ln = step(arrive(runWith([]), 'rest'), { t: 'heal' });
	A(Ln.phase === 'map', 'without it, a rest goes back to the map');
	// ---- elites
	let Ie = arrive(runWith(['insectplate']), 'elite'), In = arrive(runWith([]), 'elite');
	const eliteHp = (Q) => view(Q.combat).units.filter((u) => u.side === 'foe' && u.maxHp).map((u) => u.maxHp);
	A(eliteHp(Ie)[0] === Math.round(eliteHp(In)[0] * 0.75), 'Insect Plate: an elite has 25% less HP', [eliteHp(In)[0], eliteHp(Ie)[0]]);
	A(runFx(K('insectplate'), 'eliteHpMult') === 0.75 && runFx(K('pearl'), 'cardGold') === 9 && runFx(K('lunarwing'), 'restCards') === true, 'the run reads each key item\'s effect');
}

// ================================================================= batch 2: the uncommon relics
{
	const T2 = (id, o) => CARD.set(id, { id, name: id, type: 'Normal', kind: 'skill', cost: 0, target: 'self', fx: [], cat: 'Status', tags: [], text: id, ...o });
	T2('t:zero', {}); T2('t:hit', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 6 }] }); T2('t:block', { fx: [{ op: 'block', n: 5 }] }); T2('t:power', { kind: 'power' });
	T2('t:foehit', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 1, fx: [{ op: 'dmg', n: 6 }] }); T2('t:vuln', { target: 'enemy', fx: [{ op: 'apply', cond: 'vulnerable', n: 2, to: 'target' }] });
	T2('t:weak', { target: 'enemy', fx: [{ op: 'apply', cond: 'weak', n: 2, to: 'target' }] }); T2('t:cost2', { cost: 2, fx: [{ op: 'block', n: 5 }] });
	const K2 = (...ids) => ids.map((id) => KEY.get(id));
	const fight2 = (deck, relics, o = {}) => newCombat({ seed: o.seed || 7, kind: o.kind || 'normal', rules: Run.RUN_REV, you: [{ ...makeYou('bulbasaur', 10, { deck, hp: o.hp }), ability: null, relics, ...(o.bottled ? { bottled: o.bottled } : {}) }], foe: [...Array(o.foes || 1)].map((_, i) => ({ ...makeFoe('snorlax', 10, 'normal', 5 + i, { maxHp: o.foeHp || 300 }), ability: null, deck: Array(8).fill(o.foeCard || 't:zero') })) });
	const y = (S) => view(S).units.find((u) => u.side === 'you'), f = (S, i = 0) => view(S).units.filter((u) => u.side === 'foe')[i];
	const pl = (S, id, tgt) => { const h = y(S).hand.find((c) => c.id === id); return act(S, legal(S).find((x) => x.t === 'play' && x.h === h.h && (!tgt || x.tgt === tgt))); };
	const en = (S) => act(S, { t: 'end' });
	const b2 = SPIRE_KEYS.filter((k) => k.since === 11);
	A(b2.length === 34 && b2.every((k) => k.tier === 'uncommon' && k.price === 240), 'batch 2: 34 uncommon Spire relics, found from rules 11, dearer at a Mart than the common ones');
	// ---- in a fight
	let S = fight2(Array(10).fill('t:hit'), K2('deepseascale', 'meteorite', 'deepseatooth', 'maliciousarmor', 'seaincense'), { foes: 2 });
	A(y(S).hand.filter((c) => c.id === 'sx-sting').length === 3 && y(S).stance === 'calm' && same(y(S).charges.map((c) => c.t), ['Dark']) && [0, 1].every((i) => f(S, i).hp === 297), 'Deepseatooth: 3 Stings in the first hand; Sea Incense: Calm; Malicious Armor: a Dark charge; Meteorite: 3 damage to ALL enemies at the start of each turn');
	S = en(S);
	A(y(S).block === 14 && [0, 1].every((i) => f(S, i).hp === 294), 'Deepseascale: 14 Block at the start of the second turn');
	let Sc = fight2(Array(10).fill('t:hit'), K2('bluescarf', 'yellowscarf', 'luckypunch', 'greenscarf')); for (let i = 0; i < 3; i++) Sc = pl(Sc, 't:hit', f(Sc).uid);
	A(y(Sc).conds.dexterity === 1 + 3 && y(Sc).conds.strength === 1 && y(Sc).block === 4 + 0, 'the third Attack of a turn: Blue Scarf 1 Dexterity, Lucky Punch 1 Strength, Yellow Scarf 4 Block; Green Scarf 1 Dexterity for each Attack, for the turn', y(Sc).conds);
	Sc = en(Sc);
	A(y(Sc).conds.dexterity === 1, 'at the end of the turn Green Scarf\'s Dexterity is gone, Blue Scarf\'s stays');
	let Ck = fight2(Array(10).fill('t:zero'), K2('cardkey', 'sootsack'), { foes: 2 }); for (let i = 0; i < 3; i++) Ck = pl(Ck, 't:zero');
	A([0, 1].every((i) => f(Ck, i).hp === 295), 'Card Key: the third Skill of a turn deals 5 to ALL enemies');
	let So = fight2(Array(14).fill('t:zero'), K2('sootsack')); let hands = [];
	for (let turn = 0; turn < 3; turn++) { for (let i = 0; i < 4; i++) { So = pl(So, 't:zero'); hands.push(y(So).hand.length); } So = en(So); }
	A(hands[8] === 4 && hands[9] === 4, 'Soot Sack: the tenth card played draws a card', hands);
	let Rg = fight2(Array(10).fill('t:hit'), K2('ragecandybar'), { foes: 2, foeHp: 6 }); const re = y(Rg).energy, rn = y(Rg).hand.length; Rg = pl(Rg, 't:hit', 'f0');
	A(f(Rg, 0).fainted && y(Rg).energy === re + 1 && y(Rg).hand.length === rn - 1 + 1, 'Ragecandybar: an enemy knocked out gives 1 energy and a card');
	let Bm = fight2(Array(10).fill('t:hit'), K2('bigmushroom'), { foeHp: 6, hp: 20 }), Bh = fight2(Array(10).fill('t:hit'), K2('bigmushroom'), { foeHp: 6, hp: 30 }); Bm = pl(Bm, 't:hit', 'f0'); Bh = pl(Bh, 't:hit', 'f0');
	A(Bm.units[0].hp === 32 && Bh.units[0].hp === 30, 'Big Mushroom: at half HP or less at the end of a combat, heal 12; above half, nothing', [Bm.units[0].hp, Bh.units[0].hp, Bm.units[0].maxHp]);
	let Ac = fight2(['t:power', ...Array(9).fill('t:cost2')].map((id, i) => (i === 0 ? (CARD.set('h:t:power', { ...CARD.get('t:power'), id: 'h:t:power', innate: true }), 'h:t:power') : id)), K2('abilitycapsule')); Ac = pl(Ac, 'h:t:power');
	A(y(Ac).hand.filter((c) => c.cost === 0).length === 1, 'Ability Capsule: a Power played makes a random card of the hand cost 0 this turn');
	const boss = fight2(Array(10).fill('t:zero'), K2('maxrevive'), { kind: 'boss', hp: 10 }), notBoss = fight2(Array(10).fill('t:zero'), K2('maxrevive'), { hp: 10 });
	A(y(boss).hp === 35 && y(notBoss).hp === 10, 'Max Revive: 25 HP at the start of a combat with a Gym Leader or the Champion, and of no other');
	const tap = (rel) => { const S0 = fight2(Array(10).fill('tackle'), rel), h0 = f(S0).hp; return h0 - f(pl(S0, 'tackle', 'f0')).hp; };
	A(tap([]) === 6 && tap(K2('teachytv')) === 9, 'Teachy TV: a plain 1-cost Attack deals 3 more (Tackle 6 > 9)');
	let Tb = fight2(Array(5).fill('t:zero'), K2('timerball')); let e = [];
	for (let i = 0; i < 7; i++) { Tb = en(Tb); e.push(y(Tb).energy); }
	A(e.filter((x) => x === 5).length >= 1 && e.filter((x) => x === 5).length <= 3 && e[0] === 3, 'Timer Ball: every third shuffle of the deck gives 2 energy', e);
	const vul = (rel) => { let S0 = fight2(['t:vuln', ...Array(9).fill('t:hit')].map((id, i) => (i === 0 ? (CARD.set('h:t:vuln', { ...CARD.get('t:vuln'), id: 'h:t:vuln', innate: true }), 'h:t:vuln') : id)), rel); S0 = pl(S0, 'h:t:vuln', 'f0'); const h0 = f(S0).hp; return h0 - f(pl(S0, 't:hit', 'f0')).hp; };
	A(vul([]) === 9 && vul(K2('weaknesspolicy')) === 10, 'Weakness Policy: 75% more to a Vulnerable enemy, not 50% (6: 9 > 10)', [vul([]), vul(K2('weaknesspolicy'))]);
	const wk = (rel) => { let S0 = fight2(['t:weak', ...Array(9).fill('t:zero')].map((id, i) => (i === 0 ? (CARD.set('h:t:weak', { ...CARD.get('t:weak'), id: 'h:t:weak', innate: true }), 'h:t:weak') : id)), rel, { foeCard: 't:foehit' }); S0 = pl(S0, 'h:t:weak', 'f0'); const h0 = y(S0).hp; return h0 - y(en(S0)).hp; };
	const plainHit = (() => { const S0 = fight2(Array(10).fill('t:zero'), [], { foeCard: 't:foehit' }); return y(S0).hp - y(en(S0)).hp; })();
	A(wk([]) === Math.floor(plainHit * 0.75) && wk(K2('pinkscarf')) === Math.floor(plainHit * 0.6) && wk(K2('pinkscarf')) < wk([]), `Pink Scarf: a Weak enemy deals 40% less, not 25% (${plainHit}: ${wk([])} > ${wk(K2('pinkscarf'))})`, [plainHit, wk([]), wk(K2('pinkscarf'))]);
	let Cp = fight2(Array(10).fill('t:zero'), K2('chippedpot'), { foeCard: 't:foehit' }); Cp = en(Cp);
	A(y(Cp).block === 3, 'Chipped Pot: losing HP gives 3 Block at the start of the next turn');
	let Lc = fight2(Array(10).fill('t:zero'), K2('linkingcord', 'futureboosterenergycapsule')); const lh = f(Lc).hp; Lc = en(Lc);
	A(lh - f(Lc).hp === 6, 'Linking Cord: the first charge acts once more at the end of the turn (an Electric charge: 3 and 3)');
	const curse = fight2(['cu-ironball', ...Array(9).fill('t:zero')].map((id, i) => (i === 0 ? (CARD.set('h:cu', { ...CARD.get('cu-ironball'), id: 'h:cu', innate: true }), 'h:cu') : id)), K2('duskstone'), { hp: 30 }), noStone = fight2(['h:cu', ...Array(9).fill('t:zero')], [], { hp: 30 });
	A(y(noStone).hand.find((c) => c.id === 'h:cu').why === 'unplayable' && !y(curse).hand.find((c) => c.id === 'h:cu').why, 'Dusk Stone: a curse can be played');
	const played = pl(curse, 'h:cu');
	A(y(played).hp === 29 && played.units[0].exhaust.some((x) => x.id === 'h:cu') && y(played).energy === 3, 'playing it costs 1 HP and Exhausts it');
	const bot = [...Array(15)].map((_, i) => y(fight2([...Array(11).fill('t:zero'), 't:hit'], [], { seed: i + 1, bottled: ['t:hit'] })).hand.some((c) => c.id === 't:hit'));
	A(bot.every(Boolean), 'a card a Pokemon keeps ready is in its first hand in every one of 15 fights');
	for (const k of [...CARD.keys()]) if (/^(t:|h:)/.test(k)) CARD.delete(k);

	// ---- on the road
	let R = runWith([]); R.team[0].deck = ['tackle', 'tackle', 'growl', 'guard', 'tackle', 'tackle', 'tackle', 'tackle', 'tackle', 'tackle'];
	const Rr = Run.gainKeyForTest(JSON.parse(JSON.stringify(R)), 'ruby'), Rs = Run.gainKeyForTest(JSON.parse(JSON.stringify(R)), 'sapphire'), Rd = Run.gainKeyForTest(JSON.parse(JSON.stringify(R)), 'dawnstone');
	A(same(Rr.team[0].bottled, ['tackle']) && Rs.team[0].bottled.length === 1 && ['growl', 'guard'].includes(Rs.team[0].bottled[0]) && !Rd.team[0].bottled, 'Ruby keeps a random Attack ready, Sapphire a random Skill; Dawn Stone, with no Power in any deck, nothing');
	const kept6 = [1, 2, 3, 4, 5, 6].map((sd) => { const Q0 = JSON.parse(JSON.stringify(Rs)); Q0.rng = 500 + sd * 97; const Qf = arrive(Q0, 'fight'); return view(Qf.combat).units.find((u) => u.side === 'you').hand.some((c) => c.id === Rs.team[0].bottled[0]); });
	A(kept6.every(Boolean), 'in its fights that card is in the first hand, every time (6 fights)', kept6);
	let H = Run.gainKeyForTest(runWith([]), 'heartscale'); const hm = H.team[0].maxHp; Run.addCurse(H, 0, 'cu-ironball');
	A(H.team[0].maxHp === hm + 6 && H.team[0].deck.includes('cu-ironball'), 'Heart Scale: a curse comes with 6 max HP');
	let W = runWith(['whippeddream']); W.team.forEach((m) => { m.hp = 5; }); const W2 = arrive(W, 'rest');
	A(W2.team.every((m) => m.hp === 5 + 3 * Math.floor(m.deck.length / 5)), 'Whipped Dream: on entering a Pokémon Center, 3 HP for every 5 cards in the deck');
	const T10 = runWith(['tartapple']), T0 = runWith([]); const Tg = Run.gainKeyForTest(runWith([]), 'tartapple');
	A(Tg.team[0].maxHp === T0.team[0].maxHp + 10 && T10.team[0].maxHp === T0.team[0].maxHp, 'Tart Apple: 10 max HP when it is picked up');
	// (cards learned upgraded; cards given up for max HP; a berry after each win)
	const winOnce = (ids) => { let Q = arrive(runWith(ids), 'fight'); const r = lcg(8); let n = 0; for (const u of Q.combat.units) if (u.side === 'foe') u.hp = 1; while (Q.phase !== 'reward' && Q.phase !== 'lost' && n < 300) { Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); n++; } return Q; };
	const Q = winOnce(['sunstone', 'moonstone', 'icestone', 'shoalshell', 'wailmerpail']), Qn = winOnce([]);
	A(Q.phase === 'reward' && Q.bag.length === Qn.bag.length + 1, 'Wailmer Pail: a berry after every fight won');
	const takes = Run.legalRun(Q).filter((a) => a.t === 'take');
	A(takes.length >= 3 && Run.legalRun(Q).some((a) => a.t === 'hpForCard') && !Run.legalRun(Qn).some((a) => a.t === 'hpForCard'), 'Shoal Shell: the cards offered may be given up');
	const before = Q.team.map((m) => m.maxHp), Qh = step(Q, { t: 'hpForCard' });
	A(Qh.team.every((m, i) => m.maxHp === before[i] + 2) && Qh.pending.reward.took === true && !Run.legalRun(Qh).some((a) => a.t === 'take'), 'given up: each Pokemon gains 2 max HP, and no card is taken');
	const card = Q.pending.reward.cards[0], Qt = step(Q, { t: 'take', i: 0 }), deck = Qt.team[card.m].deck, want = CARD.has(card.id + '+') && CARD.get(card.id).kind !== 'power' ? card.id + '+' : card.id;
	A(deck[deck.length - 1] === (CARD.has(card.id + '+') ? card.id + '+' : card.id) || deck[deck.length - 1] === want, 'Sun Stone, Moon Stone, Ice Stone: a card learned is learned upgraded', [card.id, deck[deck.length - 1]]);
	const Qp = step(Qn, { t: 'take', i: 0 });
	A(!CARD.get(Qp.team[Qn.pending.reward.cards[0].m].deck.slice(-1)[0]).up, 'without them it is learned as it is');
	// (two key items in one treasure)
	let L = Run.gainKeyForTest(runWith([]), 'luxuryball'); const k0 = L.relics.length; L = arrive(L, 'treasure');
	A(L.relics.length === k0 + 1 && L.pending.reward.key && L.doubleChests === 1, 'Luxury Ball: a treasure holds two key items (one is taken at once, the other waits to be taken)');
	L = step(L, { t: 'takeKey' });
	A(L.relics.length === k0 + 2, 'both are yours');
}

// ================================================================= batch 3: the rare relics
{
	const T3 = (id, o) => CARD.set(id, { id, name: id, type: 'Normal', kind: 'skill', cost: 0, target: 'self', fx: [], cat: 'Status', tags: [], text: id, ...o });
	T3('t:zero', {}); T3('t:hit', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 6 }] }); T3('t:block', { fx: [{ op: 'block', n: 5 }] }); T3('t:power', { kind: 'power' });
	T3('t:foehit', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 1, fx: [{ op: 'dmg', n: 6 }] }); T3('t:foetap', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 1, fx: [{ op: 'dmg', n: 2 }] });
	T3('t:foeweak', { target: 'enemy', cost: 1, fx: [{ op: 'apply', cond: 'weak', n: 2, to: 'target' }, { op: 'apply', cond: 'frail', n: 2, to: 'target' }] });
	T3('t:vuln', { target: 'enemy', fx: [{ op: 'apply', cond: 'vulnerable', n: 2, to: 'target' }] }); T3('t:pois', { target: 'enemy', fx: [{ op: 'apply', cond: 'poison', n: 5, to: 'target' }] });
	T3('t:disc', { fx: [{ op: 'choose', from: 'hand', n: 1, random: true, then: 'discard' }] }); T3('t:look', { fx: [{ op: 'choose', from: 'draw', look: 1, n: 1, upTo: true, then: 'discard', scry: true }] });
	T3('t:curse', { ...CARD.get('cu-ironball'), id: 't:curse', hooks: undefined });
	const K3 = (...ids) => ids.map((id) => KEY.get(id));
	const fight3 = (deck, relics, o = {}) => newCombat({ seed: o.seed || 7, kind: 'normal', rules: Run.RUN_REV, you: [{ ...makeYou('bulbasaur', 10, { deck, hp: o.hp }), ability: null, relics }], foe: [...Array(o.foes || 1)].map((_, i) => ({ ...makeFoe('snorlax', 10, 'normal', 5 + i, { maxHp: o.foeHp || 300 }), ability: null, deck: Array(8).fill(o.foeCard || 't:zero') })) });
	const y = (S) => view(S).units.find((u) => u.side === 'you'), f = (S, i = 0) => view(S).units.filter((u) => u.side === 'foe')[i];
	const pl = (S, id, tgt) => { const h = y(S).hand.find((c) => c.id === id); return act(S, legal(S).find((x) => x.t === 'play' && x.h === h.h && (!tgt || x.tgt === tgt))); };
	const en = (S) => act(S, { t: 'end' });
	const zeros = Array(12).fill('t:zero');
	const b3 = SPIRE_KEYS.filter((k) => k.since === 12);
	A(b3.length === 33 && b3.every((k) => k.tier === 'rare' && k.price === 300), 'batch 3: 33 rare Spire relics, found from rules 12, the dearest at a Mart');
	// (what an enemy's hit costs with nothing in the way)
	const lossTo = (rel, foeCard, o = {}) => { const S0 = fight3(zeros, rel, { foeCard, ...o }); return y(S0).hp - y(en(S0)).hp; };
	const hit = lossTo([], 't:foehit'), tap = lossTo([], 't:foetap');
	A(hit > 5 && tap >= 2 && tap <= 5, `(an enemy's plain hit costs ${hit} HP here, its small one ${tap})`);

	let S = fight3(['t:power', ...zeros], K3('hyperpotion'), { hp: 20 }), S2 = fight3(['t:power', ...zeros], K3('hyperpotion', 'leafstone'), { hp: 20 });
	const withPower = (Q) => { let n = 0; while (!y(Q).hand.some((c) => c.id === 't:power') && n++ < 6) Q = en(Q); return pl(Q, 't:power'); };
	A(y(withPower(S)).hp === 22 && y(withPower(S2)).hp === 23, 'Hyper Potion: a Power played heals 2; Leaf Stone: healing in a combat heals 50% more (3)');
	S = fight3(Array(12).fill('t:block'), K3('auspiciousarmor')); for (let i = 0; i < 4; i++) S = pl(S, 't:block');
	A(y(S).block === 20 && y(en(S)).block === 5, 'Auspicious Armor: at the start of the turn 15 Block is lost, not all of it (20 > 5)');
	S = fight3(zeros, K3('oldseamap', 'sachet', 'thunderstone')); S = en(S); const b2 = y(S).block; S = en(S);
	A(b2 === 0 && y(S).block === 18, 'Old Sea Map: 18 Block at the start of the third turn');
	S = en(en(en(S)));
	A(y(S).turns === 6 ? y(S).conds.intangible === 1 : y(S).conds.intangible === 1, 'Sachet: 1 Intangible on the sixth turn', y(S).conds);
	S = en(S); const h7 = f(S).hp; S = en(S);
	A(h7 === 300 && f(S).hp === 248, 'Thunder Stone: 52 damage to ALL enemies at the end of the seventh turn', [h7, f(S).hp]);
	S = fight3(['t:curse', 't:curse', ...zeros], K3('magmaemblem'));
	A(y(S).conds.strength === 2 && !y(fight3(zeros, K3('magmaemblem'))).conds.strength, 'Magma Emblem: 1 Strength for each curse in the deck');
	S = fight3(zeros, K3('revive'), { foeCard: 't:foehit' }); const r0 = y(S).hp; S = en(S); const r1 = y(S).hp; S = en(S);
	A(r1 === r0 && y(S).hp === r0 - hit, 'Revive: the first loss of HP in a combat is none; the next is whole');
	S = fight3(zeros, K3('tripass', 'blueshard', 'greenshard'));
	A(S.pending && S.pending.kind === 'choose' && legal(S).some((a) => a.t === 'done') && legal(S).filter((a) => a.t === 'pick').length === y(S).hand.length, 'Tri-Pass: the combat begins by asking which cards of the hand to discard');
	const n0 = y(S).hand.length; for (let i = 0; i < 2; i++) S = act(S, legal(S).find((a) => a.t === 'pick')); S = act(S, { t: 'done' });
	A(!S.pending && y(S).hand.length === n0 && S.units[0].discard.length === 2, 'two are discarded, two are drawn');
	A(f(S).hp === 300 - 6 && y(S).block === 6, 'Blue Shard: each card discarded deals 3 to a random enemy; Green Shard: and gives 3 Block');
	const cursed = (rel) => y(en(fight3(zeros, rel, { foeCard: 't:foeweak' }))).conds;
	A(cursed([]).weak > 0 && cursed([]).frail > 0 && !cursed(K3('awakening')).weak && cursed(K3('awakening')).frail > 0 && !cursed(K3('secretpotion')).frail && cursed(K3('secretpotion')).weak > 0, 'Awakening: never Weak; Secret Potion: never Frail');
	const e0 = y(fight3(zeros, [])).energy;
	A(y(en(fight3(zeros, K3('unremarkableteacup')))).energy === e0 * 2 && y(en(fight3(zeros, []))).energy === e0, 'Unremarkable Teacup: energy not spent is kept for the next turn');
	const hand2 = (rel, plays) => { let Q = fight3(zeros, rel); for (let i = 0; i < plays; i++) Q = pl(Q, 't:zero'); return y(en(Q)).hand.length; };
	A(hand2(K3('vsseeker'), 3) === hand2([], 3) + 3 && hand2(K3('vsseeker'), 4) === hand2([], 4), 'Vs. Seeker: 3 cards or fewer played in a turn: 3 more cards next turn; 4 played: none');
	S = fight3(zeros, K3('galaricacuff'), { foeCard: 't:foehit' }); const p0 = y(S).conds.plated, g0 = y(S).hp; S = en(S);
	A(p0 === 4 && g0 - y(S).hp === hit - 4 && y(S).conds.plated === 3, 'Galarica Cuff: 4 Plating gives 4 Block at the end of the turn, and an attack that gets through wears 1 off');
	A(lossTo(K3('shinystone'), 't:foetap') === 1 && lossTo(K3('shinystone'), 't:foehit') === hit, `Shiny Stone: an enemy attack that would cost 5 HP or less costs 1 (${tap} > 1), a bigger one its all`);
	A(lossTo(K3('electirizer'), 't:foehit') === hit - 1, 'Electirizer: every loss of HP is 1 less');
	A(lossTo(K3('premierball'), 't:foehit') === Math.max(0, hit - y(fight3(zeros, [])).hand.length), 'Premier Ball: 1 Block for each card in hand at the end of the turn');
	S = fight3(zeros, K3('acrobike')); const hn = y(S).hand.length; for (let i = 0; i < hn; i++) S = pl(S, 't:zero');
	let Sn = fight3(zeros, []); for (let i = 0; i < hn; i++) Sn = pl(Sn, 't:zero');
	A(y(S).hand.length === 1 && y(Sn).hand.length === 0, 'Acro Bike: with no card left in hand, one is drawn');
	const inn = (id) => { CARD.set('h:' + id, { ...CARD.get(id), id: 'h:' + id, innate: true }); return 'h:' + id; };
	S = pl(fight3([inn('t:vuln'), ...zeros], K3('xspecial')), 'h:t:vuln', 'f0');
	A(f(S).conds.vulnerable === 2 && f(S).conds.weak === 1, 'X Special: Vulnerable applied comes with 1 Weak');
	S = fight3([inn('cu-ironball'), ...zeros], K3('duskstone', 'energypowder', 'yellowshard')); const dn = y(S).hand.length; S = pl(S, 'h:cu-ironball');
	A(y(S).hand.length === dn && f(S).hp === 297, 'a card Exhausted: Energy Powder adds a random card to the hand, Yellow Shard deals 3 to ALL enemies');
	S = fight3([inn('t:pois'), inn('t:hit'), ...zeros], K3('devonscope'), { foes: 2, foeHp: 6 }); S = pl(S, 'h:t:pois', 'f0'); S = pl(S, 'h:t:hit', 'f0');
	A(f(S, 0).fainted && f(S, 1).conds.poison === 5, 'Devon Scope: a knocked-out enemy\'s Poison moves to another enemy');
	const charged = (rel) => { const Q = en(fight3(zeros, [...K3('futureboosterenergycapsule'), ...rel], { foeCard: 't:foehit' })); return 300 - f(Q).hp; };
	A(charged([]) === 3 && charged(K3('levelball')) === 6, 'Level Ball: HP lost since the last turn began: every charge acts at the start of the turn (3 > 6)');
	S = fight3([inn('t:look'), ...zeros], K3('gogoggles')); S = pl(S, 'h:t:look');
	const Sg = pl(fight3(['h:t:look', ...zeros], []), 'h:t:look');
	A(S.pending.cands.length === 3 && Sg.pending.cands.length === 1, 'Go-Goggles: looking at the top card of the deck looks at 3');
	for (const k of [...CARD.keys()]) if (/^(t:|h:)/.test(k)) CARD.delete(k);

	// ---- on the road
	const base = runWith([]);
	const ga = Run.gainKeyForTest(runWith([]), 'syrupyapple'), gc = Run.gainKeyForTest(runWith([]), 'dexcrown');
	A(ga.team[0].maxHp === base.team[0].maxHp + 14 && gc.money === base.money + 300, 'Syrupy Apple: 14 max HP on picking it up; Dex Crown: 300 Poké Dollars');
	let M = arrive(runWith(['machbike']), 'rest');
	A(Run.legalRun(M).some((a) => a.t === 'train') && !Run.legalRun(arrive(runWith([]), 'rest')).some((a) => a.t === 'train'), 'Mach Bike: a Pokémon Center offers training');
	M = step(M, { t: 'train' });
	const Mf = arrive(M, 'fight');
	A(M.trained === 1 && M.phase === 'map' && view(Mf.combat).units.filter((u) => u.side === 'you').every((u) => u.conds.strength === 1), 'trained once: the visit is over, and each Pokémon starts a combat with 1 Strength');
	M.trained = 3;
	A(!Run.legalRun(arrive(M, 'rest')).some((a) => a.t === 'train'), 'three times at most');
	let D = arrive(runWith(['scanner']), 'rest'); const dk = D.relics.length;
	A(Run.legalRun(D).some((a) => a.t === 'dig'), 'Scanner: a Pokémon Center offers a search');
	D = step(D, { t: 'dig' });
	A(D.relics.length === dk + 1 && D.phase === 'map', 'the search finds a key item, and the visit is over');
	const fg = (ids) => { const Q = arrive(runWith(ids), 'rest'); return step(Q, Run.legalRun(Q).find((a) => a.t === 'forget')); };
	const F = fg(['contestpass']), Fn = fg([]);
	A(Fn.phase === 'map' && F.phase === 'rest' && F.team.reduce((n, m) => n + m.deck.length, 0) === Fn.team.reduce((n, m) => n + m.deck.length, 0) && Run.legalRun(F).some((a) => a.t === 'heal') && !Run.legalRun(F).some((a) => a.t === 'forget'), 'Contest Pass: a card is forgotten and the visit goes on (a rest is still offered, a second forgetting is not)');
	A(step(F, { t: 'heal' }).phase === 'map', 'then the rest ends it');
	const winOnce = (ids) => { let Q = arrive(runWith(ids), 'fight'); const r = lcg(8); let n = 0; for (const u of Q.combat.units) if (u.side === 'foe') u.hp = 1; while (Q.phase !== 'reward' && Q.phase !== 'lost' && n < 300) { Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); n++; } return Q; };
	let W = winOnce(['friendball']); const decks = () => W.team.reduce((n, m) => n + m.deck.length, 0), d0 = decks();
	W = step(W, { t: 'take', i: 0 });
	A(W.phase === 'reward' && W.pending.reward.took === false && W.pending.reward.cards.length >= 3 && decks() === d0 + 1, 'Friend Ball: a card taken after a fight with wild Pokémon, and a second set is offered');
	W = step(W, { t: 'take', i: 0 });
	A(W.pending.reward.took === true && decks() === d0 + 2 && !Run.legalRun(W).some((a) => a.t === 'take'), 'a second card is taken, and that is all');
	let B = Run.gainKeyForTest(runWith([]), 'fastball'); const from = B.map.rows[0].find((n) => n.next.length < B.map.rows[1].length); B.pos = { r: 0, c: from.c };
	const Bn = runWith([]); Bn.pos = { r: 0, c: from.c };
	const gos = (Q) => Run.legalRun(Q).filter((a) => a.t === 'go').map((a) => a.c);
	A(B.wings === 3 && gos(Bn).length === from.next.length && gos(B).length === B.map.rows[1].length, 'Fast Ball: any stop of the next row may be gone to', [gos(Bn), gos(B)]);
	const off = gos(B).find((c) => !from.next.includes(c)), B2 = step(B, { t: 'go', c: off }), B3 = step(B, { t: 'go', c: from.next[0] });
	A(B2.wings === 2 && B2.pos.r === 1 && B2.pos.c === off && B3.wings === 3, 'going off the path uses one of its three; going by a path uses none');
	let threw = false; try { step(Bn, { t: 'go', c: off }); } catch (e) { threw = true; }
	A(threw, 'without it there is no going off the path');
	// (found from rules 12 only)
	const treasures = (rev) => { const got = new Set(); for (let i = 0; i < 300; i++) { const Q = JSON.parse(JSON.stringify(base)); Q.rev = rev; Q.rng = 1000 + i * 7919; const T = arrive(Q, 'treasure'); const k = T.pending.reward.key; if (k) got.add(k); } return [...got]; };
	const t12 = treasures(12), t11 = treasures(11);
	A(t12.some((id) => b3.some((k) => k.id === id)) && !t11.some((id) => b3.some((k) => k.id === id)), 'treasure of rules 12 holds rare ones now and then; treasure of rules 11 never does', t12.filter((id) => b3.some((k) => k.id === id)));
}

// ================================================================= batch 4: the boss relics
{
	const T4 = (id, o) => CARD.set(id, { id, name: id, type: 'Normal', kind: 'skill', cost: 0, target: 'self', fx: [], cat: 'Status', tags: [], text: id, ...o });
	T4('t:zero', {}); T4('t:hit', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 6 }] }); T4('t:cost2', { cost: 2 });
	T4('t:foehit', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 1, fx: [{ op: 'dmg', n: 6 }] });
	T4('t:disc', { fx: [{ op: 'choose', from: 'hand', n: 1, random: true, then: 'discard' }] }); T4('t:rage', { fx: [{ op: 'stance', to: 'rage' }] });
	const K4 = (...ids) => ids.map((id) => KEY.get(id));
	const fight4 = (deck, relics, o = {}) => newCombat({ seed: o.seed || 7, kind: o.kind || 'normal', rules: Run.RUN_REV, you: [{ ...makeYou('bulbasaur', 10, { deck, hp: o.hp }), ability: null, relics }], foe: [...Array(o.foes || 1)].map((_, i) => ({ ...makeFoe('snorlax', 10, 'normal', 5 + i, { maxHp: o.foeHp || 300 }), ability: null, deck: Array(8).fill(o.foeCard || 't:zero') })) });
	const y = (S) => view(S).units.find((u) => u.side === 'you'), f = (S, i = 0) => view(S).units.filter((u) => u.side === 'foe')[i];
	const pl = (S, id, tgt) => { const h = y(S).hand.find((c) => c.id === id); return act(S, legal(S).find((x) => x.t === 'play' && x.h === h.h && (!tgt || x.tgt === tgt))); };
	const en = (S) => act(S, { t: 'end' });
	const zeros = Array(14).fill('t:zero');
	const b4 = SPIRE_KEYS.filter((k) => k.since === 13);
	A(b4.length === 30 && b4.every((k) => k.tier === 'boss') && !KEY_ODDS.boss, 'batch 4: 30 boss Spire relics, of rules 13, never found on the road');
	const plain = fight4(zeros, []), e0 = y(plain).energy, h0 = y(plain).hand.length;
	const plus1 = ['alolacharm', 'redapricorn', 'basementkey', 'moonball', 'blkapricorn', 'galarcharm', 'hisuicharm', 'waterstone', 'eviolite', 'pnkapricorn'];
	A(plus1.every((id) => y(fight4(zeros, K4(id))).energy === e0 + 1 && y(en(fight4(zeros, K4(id)))).energy === e0 + 1), 'ten of them give 1 more energy each turn (at a price)', plus1.filter((id) => y(fight4(zeros, K4(id))).energy !== e0 + 1));
	A(f(fight4(zeros, K4('galarcharm'))).conds.strength === 1 && !f(plain).conds.strength, 'Galar Charm: ALL enemies start with 1 Strength');
	const seen = f(fight4(zeros, [], { foeCard: 't:foehit' })).intent, hid = f(fight4(zeros, K4('hisuicharm'), { foeCard: 't:foehit' })).intent;
	A(seen.id === 't:foehit' && seen.dmg && hid.hidden === true && hid.id === null && !hid.dmg && hid.name === '???', 'Hisui Charm: what the enemies intend is not shown');
	A(y(en(fight4(zeros, K4('secretkey')))).hand.length > h0 && y(en(plain)).hand.length === h0, 'Secret Key: the hand is kept at the end of the turn');
	A(KEY.get('revivalherb').passive.some((p) => p.mod === 'berryMult' && p.x === 2), 'Revival Herb: berries do twice as much');
	A(y(fight4(zeros, K4('ssticket'), { kind: 'elite' })).energy === e0 + 1 && y(fight4(zeros, K4('ssticket'))).energy === e0, 'S.S. Ticket: 1 more energy each turn against an elite, none in a plain fight');
	const gb = [1, 2, 3, 4, 5, 6].map((seed) => y(fight4(Array(14).fill('t:cost2'), K4('greatball'), { seed })).hand);
	A(gb.every((h) => h.length === h0 + 2 && h.every((c) => c.cost >= 0 && c.cost <= 3)) && gb.some((h) => h.some((c) => c.cost !== 2)) && y(fight4(Array(14).fill('t:cost2'), [])).hand.every((c) => c.cost === 2), 'Great Ball: 2 more cards each turn, and every card drawn costs 0 to 3');
	let S = fight4(zeros, K4('eviolite', 'luckymittens')); for (let i = 0; i < 6; i++) S = pl(S, 't:zero');
	A(y(S).hand.length >= 1 && y(S).hand.every((c) => c.why === 'card limit') && !legal(S).some((a) => a.t === 'play'), 'Eviolite: after 6 cards in a turn no more can be played');
	S = en(S);
	A(legal(S).some((a) => a.t === 'play'), 'the next turn they can again');
	S = pl(fight4(Array(14).fill('t:hit'), K4('luckyegg'), { foeHp: 6, hp: 20 }), 't:hit', 'f0');
	A(S.phase === 'won' && S.units[0].hp === 32, 'Lucky Egg: 12 HP at the end of each combat');
	S = fight4(zeros, K4('pnkapricorn'));
	A([...S.units[0].draw, ...S.units[0].hand].filter((x) => x.id === 'st-bruise').length === 2, 'Pnk Apricorn: 2 Bruises in the deck at the start of each combat');
	A(y(en(fight4(zeros, K4('bluapricorn'), { foeCard: 't:foehit' }))).hand.length === h0 + 1, 'Blu Apricorn: a card drawn whenever HP is lost');
	A(y(fight4(zeros, K4('ylwapricorn'))).hand.length === h0 + 1 && y(en(fight4(zeros, K4('ylwapricorn')))).hand.length === h0 + 1, 'Ylw Apricorn: 1 more card each turn');
	const zhit = (rel) => { const Q = fight4(Array(14).fill('t:hit'), rel); return 300 - f(pl(Q, 't:hit', 'f0')).hp; };
	A(zhit([]) === 6 && zhit(K4('jollymint')) === 10, 'Jolly Mint: an Attack that costs 0 deals 4 more (6 > 10)');
	S = pl(fight4(Array(14).fill('t:disc'), K4('timidmint')), 't:disc'); const t1 = y(S).energy; S = pl(S, 't:disc');
	A(t1 === e0 + 1 && y(S).energy === e0 + 1, 'Timid Mint: the first discard of a turn gives 1 energy, the second none');
	S = en(fight4(zeros, K4('diveball', 'liftkey')));
	A(same(y(S).charges.map((c) => c.t), ['Ice']) && y(S).slots === y(plain).slots + 1, 'Dive Ball: an empty charge slot at the end of the turn: an Ice charge; Lift Key: a charge slot more every second turn');
	S = fight4(zeros, K4('shoalsalt', 'ultraball'));
	A(same(y(S).charges.map((c) => c.t), ['Psychic']) && y(S).hand.filter((c) => c.id === 'tr-elixir').length === 3, 'Shoal Salt: a Psychic charge at the start of each combat; Ultra Ball: 3 Elixirs in the first hand');
	const leave = (rel) => y(pl(fight4(Array(14).fill('t:rage'), [...K4('seaincense'), ...rel]), 't:rage')).energy;
	A(leave(K4('loveball')) === leave([]) + 1, 'Love Ball: 1 more energy on leaving Calm');
	for (const k of [...CARD.keys()]) if (/^(t:|h:)/.test(k)) CARD.delete(k);

	// ---- on the road
	const base = runWith([]), clone = (Q) => JSON.parse(JSON.stringify(Q)), cards = (Q) => Q.team.reduce((n, m) => n + m.deck.length, 0);
	const weaken = (Q) => { if (Q.combat) for (const u of Q.combat.units) { if (u.side === 'foe' && !u.fainted) { u.hp = 1; u.block = 0; } else if (u.side === 'you' && !u.fainted) u.hp = u.maxHp; } };
	const winAt = (Q0, type) => { let Q = arrive(Q0, type); const hp = Q.team.map((m) => m.hp); const r = lcg(8); let n = 0; while (Q.phase !== 'reward' && Q.phase !== 'lost' && n < 600) { weaken(Q); Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); n++; } return Q; };
	// (one of three after a Gym)
	const G = winAt(clone(base), 'gym'), rw = G.pending.reward;
	A(G.phase === 'reward' && rw.boss.length === 3 && new Set(rw.boss).size === 3 && rw.boss.every((id) => ['boss', 'ancient'].includes(KEY.get(id).tier)) && Run.legalRun(G).filter((a) => a.t === 'takeBoss').length === 3, 'after a Gym, three boss key items are offered (from rules 25, the ancient ones of the second set among them)');
	const G1 = step(G, { t: 'takeBoss', i: 1 });
	A(G1.relics.some((x) => x.id === rw.boss[1]) && G1.pending.reward.tookBoss === true && !Run.legalRun(G1).some((a) => a.t === 'takeBoss') && !G1.relics.some((x) => x.id === rw.boss[0]), 'one is taken, and the other two are gone');
	const old = clone(base); old.rev = 12; const G12 = winAt(old, 'gym');
	A(G12.phase === 'reward' && !G12.pending.reward.boss && !Run.legalRun(G12).some((a) => a.t === 'takeBoss'), 'a run of rules 12 is offered none');
	const got = new Set(); for (let i = 0; i < 300; i++) { const Q = clone(base); Q.rng = 1000 + i * 7919; const k = arrive(Q, 'treasure').pending.reward.key; if (k) got.add(k); }
	A(got.size > 20 && ![...got].some((id) => KEY.get(id).tier === 'boss'), 'no treasure holds one');
	// (what they do to the run)
	const gain = (id, Q0 = base) => Run.gainKeyForTest(clone(Q0), id);
	const am = gain('adamantmint'), changed = am.team.reduce((n, m, i) => n + m.deck.filter((id, k) => id !== base.team[i].deck[k]).length, 0);
	A(cards(am) === cards(base) && changed >= 1 && changed <= 3, 'Adamant Mint: up to 3 cards become other moves', changed);
	const E = winAt(Run.gainKeyForTest(clone(base), 'galaricawreath'), 'elite'), En = winAt(clone(base), 'elite');
	A(E.relics.length === En.relics.length + 2 && E.pending.reward.key && En.pending.reward.key, 'Galarica Wreath: an elite drops 2 key items (one is taken at once, one waits)');
	A(winAt(gain('alolacharm'), 'fight').pending.reward.cards.length === 1 && winAt(clone(base), 'fight').pending.reward.cards.length === 3, 'Alola Charm: card rewards offer 2 fewer cards');
	const rp = gain('rainbowpass');
	A(rp.relics.length === base.relics.length + 4 && rp.team.some((m) => m.deck.some((id) => CARD.get(id).kind === 'curse')), 'Rainbow Pass: a curse and 3 key items');
	const rest = (id) => Run.legalRun(arrive(gain(id), 'rest')).map((a) => a.t);
	A(!rest('redapricorn').includes('heal') && rest('redapricorn').includes('upgrade') && rest('blkapricorn').includes('heal') && !rest('blkapricorn').includes('upgrade'), 'Red Apricorn: no resting at a Pokémon Center; Blk Apricorn: no upgrading there');
	let threw = false; try { step(arrive(gain('redapricorn'), 'rest'), { t: 'heal' }); } catch (e) { threw = true; }
	const botRest = arrive(gain('redapricorn'), 'rest'); botRest.team.forEach((m) => { m.hp = 1; });
	A(threw && Run.legalRun(botRest).some((a) => a.t === chooseRun(botRest, Run.legalRun, lcg(3)).t), 'a rest is refused, and the test player does not ask for one');
	const bk = arrive(gain('basementkey'), 'treasure');
	A(bk.team.some((m) => m.deck.some((id) => CARD.get(id).kind === 'curse')) && !arrive(clone(base), 'treasure').team.some((m) => m.deck.some((id) => CARD.get(id).kind === 'curse')), 'Basement Key: every treasure comes with a curse');
	const mb = gain('moonball'), mw = winAt(mb, 'fight'), mn = winAt(clone(base), 'fight');
	// (a treasure reached by the map, as a player reaches it)
	const toTreasure = (Q0) => { const Q = clone(Q0); const n = Q.map.rows[0][0]; n.type = 'treasure'; Q.pos = null; return step(Q, { t: 'go', c: n.c }); };
	A(mw.money === mb.money && mn.money > base.money && toTreasure(mb).money === mb.money && toTreasure(base).money > base.money, 'Moon Ball: no Poké Dollars come in, from a fight or from treasure', [mb.money, mw.money, toTreasure(mb).money]);
	A(cards(gain('sportball')) === cards(base) - 2, 'Sport Ball: 2 cards are forgotten');
	const basics = (Q) => Q.team.reduce((n, m) => n + m.deck.filter((id) => { const c = CARD.get(id); return c.cost === 1 && (c.fx || []).length === 1 && ((c.kind === 'attack' && c.fx[0].op === 'dmg' && c.target === 'enemy' && !(c.fx[0].hits > 1)) || (c.kind === 'skill' && c.fx[0].op === 'block')); }).length, 0);
	const mm = gain('modestmint');
	A(basics(base) > 0 && basics(mm) < basics(base) && cards(mm) === cards(base), `Modest Mint: the plain 1-cost Attacks and Block cards become other moves (${basics(base)} > ${basics(mm)})`);
	const ws = winAt(Run.gainKeyForTest(Run.gainKeyForTest(clone(base), 'wailmerpail'), 'waterstone'), 'fight'), wp = winAt(Run.gainKeyForTest(clone(base), 'wailmerpail'), 'fight');
	A(wp.bag.length === base.bag.length + 1 && ws.bag.length === base.bag.length, 'Water Stone: no more berries are found (not even with the Wailmer Pail)');
	// BUG FIXED while building this batch: with Water Stone a Mart threw when a berry came up for its stock (the campaign suite caught it)
	let marts = 0, martErr = null; for (let i = 0; i < 60; i++) { const Q = gain('waterstone'); Q.rng = 500 + i * 7919; try { const M = arrive(Q, 'shop'); if (M.pending.shop.stock.every((x) => x.price > 0)) marts++; } catch (e) { martErr = e.message; } }
	A(marts === 60 && !martErr, 'with Water Stone a Poké Mart still opens, 60 times of 60', martErr);
	const dg = gain('devongoods');
	A(dg.money === base.money + 50 && dg.team.every((m, i) => m.maxHp === base.team[i].maxHp + 5) && dg.bag.length === base.bag.length + 1 && cards(dg) === cards(base) + 1 && dg.team.some((m) => m.deck.some((id) => /\+$/.test(id))), 'Devon Goods: a berry, 50 Poké Dollars, 5 max HP each, a new card and an upgraded card');
}

// ================================================================= batch 5: the Mart's relics and the events' relics
{
	const T5 = (id, o) => CARD.set(id, { id, name: id, type: 'Normal', kind: 'skill', cost: 0, target: 'self', fx: [], cat: 'Status', tags: [], text: id, ...o });
	T5('t:zero', {}); T5('t:hit', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 6 }] }); T5('t:power', { kind: 'power' });
	T5('t:big', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 2, fx: [{ op: 'dmg', n: 6 }] });
	T5('t:x', { cost: 'X', fx: [{ op: 'x', fx: [{ op: 'block', n: 1 }] }] });
	T5('t:foehit', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 1, fx: [{ op: 'dmg', n: 6 }] }); T5('t:foeblock', { cost: 1, fx: [{ op: 'block', n: 4 }] });
	T5('t:foevuln', { target: 'enemy', cost: 1, fx: [{ op: 'apply', cond: 'vulnerable', n: 3, to: 'target' }, { op: 'apply', cond: 'weak', n: 3, to: 'target' }] });
	T5('t:heal', { fx: [{ op: 'heal', n: 5 }] }); T5('t:ex', { exhaust: true });
	const K5 = (...ids) => ids.map((id) => KEY.get(id));
	const fight5 = (deck, relics, o = {}) => newCombat({ seed: o.seed || 7, kind: o.kind || 'normal', rules: Run.RUN_REV, you: [{ ...makeYou('bulbasaur', 10, { deck, hp: o.hp }), ability: null, relics }], foe: [...Array(o.foes || 1)].map((_, i) => ({ ...makeFoe('snorlax', 10, 'normal', 5 + i, { maxHp: o.foeHp || 300 }), ability: null, deck: Array(8).fill(o.foeCard || 't:zero') })) });
	const y = (S) => view(S).units.find((u) => u.side === 'you'), f = (S, i = 0) => view(S).units.filter((u) => u.side === 'foe')[i];
	const pl = (S, id, tgt) => { const h = y(S).hand.find((c) => c.id === id); return act(S, legal(S).find((x) => x.t === 'play' && x.h === h.h && (!tgt || x.tgt === tgt))); };
	const en = (S) => act(S, { t: 'end' });
	const inn = (id) => { CARD.set('h:' + id, { ...CARD.get(id), id: 'h:' + id, innate: true }); return 'h:' + id; };
	const zeros = Array(14).fill('t:zero');
	const sh = SPIRE_KEYS.filter((k) => k.tier === 'shop'), ev = SPIRE_KEYS.filter((k) => k.tier === 'event');
	A(sh.length === 20 && ev.length === 18 && [...sh, ...ev].every((k) => k.since === 14) && !KEY_ODDS.shop && !KEY_ODDS.event, 'batch 5: 20 relics only a Mart sells and 18 only an event gives, of rules 14');
	const plain = fight5(zeros, []), e0 = y(plain).energy, h0 = y(plain).hand.length;
	// ---- the Mart's, in a fight
	const xb = (rel) => y(pl(fight5(Array(14).fill('t:x'), rel), 't:x')).block;
	A(xb([]) === e0 && xb(K5('carefulmint')) === e0 + 2, `Careful Mint: a card that costs X counts 2 more (${e0} > ${e0 + 2})`);
	A(y(fight5(zeros, K5('protectiveponcho'))).conds.ward === 1 && !y(en(fight5(zeros, K5('protectiveponcho'), { foeCard: 't:foevuln' }))).conds.vulnerable && y(en(fight5(zeros, [], { foeCard: 't:foevuln' }))).conds.vulnerable > 0, 'Protective Poncho: 1 Ward at the start of each combat turns the next harmful condition away');
	const sd = fight5(zeros.map((_, i) => (i % 2 ? 't:zero' : 't:hit')), K5('harbormail'));
	A(y(sd).next.length === 3 && same(y(sd).next, sd.units[0].draw.slice(0, 3).map((x) => x.id)) && y(plain).next === undefined, 'Harbor Mail: the next 3 cards of the deck are shown');
	let S = en(fight5(Array(14).fill('t:hit'), K5('hm1'), { foeCard: 't:foeblock' })); const blk = f(S).block; S = pl(S, 't:hit', 'f0');
	const Sn = pl(en(fight5(Array(14).fill('t:hit'), [], { foeCard: 't:foeblock' })), 't:hit', 'f0');
	A(blk > 0 && blk <= 6 && f(S).block === 0 && f(S).conds.vulnerable === 2 && !f(Sn).conds.vulnerable, 'HM01 Cut: breaking an enemy\'s Block applies 2 Vulnerable');
	S = fight5([inn('st-bruise'), ...zeros], K5('persimberry')); const n0 = y(S).hand.length;
	A(y(fight5(['h:st-bruise', ...zeros], [])).hand.find((c) => c.id === 'h:st-bruise').why === 'unplayable' && !y(S).hand.find((c) => c.id === 'h:st-bruise').why, 'Persim Berry: a status card can be played');
	S = pl(S, 'h:st-bruise');
	A(y(S).hand.length === n0 - 1 && S.units[0].exhaust.some((x) => x.id === 'h:st-bruise'), 'playing it Exhausts it');
	S = en(fight5(['t:power', 't:power', 't:hit', 't:hit', 't:zero'], K5('iapapaberry'), { foeCard: 't:foevuln' }));   // (a deck of 5: every hand is all of it)
	const had = y(S).conds.vulnerable > 0; S = pl(S, 't:zero'); S = pl(S, 't:hit', 'f0'); const mid = y(S).conds.vulnerable > 0; S = pl(S, 't:power');
	A(had && mid && !y(S).conds.vulnerable && !y(S).conds.weak, 'Iapapa Berry: an Attack, a Skill and a Power in one turn: every debuff is lost');
	A(y(fight5(zeros, K5('elegantcape'), { kind: 'elite' })).conds.strength === 2 && !y(fight5(zeros, K5('elegantcape'))).conds.strength, 'Elegant Cape: 2 Strength at the start of a combat with an elite, and of no other');
	const spoon = [...Array(40)].map((_, i) => { const Q = pl(fight5(Array(14).fill('t:ex'), K5('woodmail'), { seed: i + 1 }), 't:ex'); return Q.units[0].exhaust.length; });
	A(spoon.filter((n) => n === 0).length >= 10 && spoon.filter((n) => n === 1).length >= 10 && pl(fight5(Array(14).fill('t:ex'), []), 't:ex').units[0].exhaust.length === 1, 'Wood Mail: a card that would be Exhausted is discarded instead about half the time', spoon.filter((n) => n === 0).length);
	S = fight5(Array(7).fill('t:zero'), K5('steelapron', 'wavemail')); S = en(S);   // (7 cards: the second hand shuffles, and leaves 2 in the deck)
	A(y(S).block === 6 && S.pending && S.pending.kind === 'choose' && S.pending.cands.length === 2 && S.units[0].draw.length === 2, 'Steel Apron: 6 Block when the deck is shuffled; Wave Mail: and once the hand is drawn, the top cards of the deck are looked at', [y(S).block, S.pending && S.pending.cands]);
	S = act(S, { t: 'done' });
	A(!S.pending && !y(S).conds.scryDue, '(looked at once, not again until the next shuffle)');
	S = fight5(zeros, K5('mechmail'));
	A(S.pending && S.pending.kind === 'discover' && S.pending.offers.length === 3 && S.pending.offers.every((id) => CARD.get(id).trainer), 'Mech Mail: the combat begins with a choice of 3 Trainer cards');
	const pickd = S.pending.offers[0]; S = act(S, legal(S).find((a) => a.t === 'pick'));
	A(y(S).hand.some((c) => c.id === pickd) && y(S).hand.length === h0 + 1, 'the one chosen is in the hand');
	S = fight5(zeros, K5('spelonberry', 'shadowmail', 'bigairballoon'));
	A(y(S).conds.strength === 2 && f(S).conds.strength === 1 && f(S).conds.poison === 4 && y(S).slots === y(plain).slots + 3, 'Spelon Berry: 2 Strength each turn, and 1 for ALL enemies; Shadow Mail: 4 Poison on ALL enemies; Big Air Balloon: 3 more charge slots');
	S = en(S);
	A(y(S).conds.strength === 4 && f(S).conds.strength === 2, '(Spelon Berry again on the second turn)');
	// ---- the events', in a fight
	S = fight5(zeros, K5('tropicmail'));
	const pw = y(S).hand.find((c) => CARD.get(c.id).kind === 'power');
	A(y(S).hand.length === h0 + 1 && pw && pw.cost === 0, 'Tropic Mail: a random Power in the first hand, at no cost this turn');
	A(y(fight5(zeros, K5('durinberry'))).conds.weak === 1, 'Durin Berry: 1 Weak at the start of each combat');
	A(y(pl(fight5(Array(14).fill('t:heal'), K5('belueberry'), { hp: 10 }), 't:heal')).hp === 10 && y(pl(fight5(Array(14).fill('t:heal'), [], { hp: 10 }), 't:heal')).hp === 15, 'Belue Berry: no healing in a combat');
	S = fight5(zeros, K5('lansatberry'));
	A(y(S).conds.strength === 3 && !y(en(S)).conds.strength, 'Lansat Berry: 3 Strength for the first turn only');
	const big = (rel) => { let Q = fight5(Array(14).fill('t:big'), rel); Q = pl(Q, 't:big', 'f0'); return 300 - f(Q).hp; };
	A(big([]) === 6 && big(K5('enigmaberry')) === 12, 'Enigma Berry: the first Attack costing 2 or more each turn happens twice');
	S = fight5(zeros, K5('room4key'));
	A(S.pending && S.pending.kind === 'discover' && S.pending.offers.length === 3, 'Room 4 Key: each turn begins with a choice of 3 cards');
	const d0 = S.units[0].draw.length; S = act(S, legal(S).find((a) => a.t === 'pick'));
	A(S.units[0].draw.length === d0 + 1 && y(S).hand.length === h0, 'the one chosen goes into the deck');
	const vl = (rel) => { const Q = en(fight5(zeros, rel, { foeCard: 't:foevuln' })); const foe = Q.units.find((u) => u.side === 'foe'); foe.draw = foe.draw.map((x) => ({ ...x, id: 't:foehit' })); foe.intent = null; const Q2 = en(Q); return [y(Q2).hp, y(en(Q2)).hp]; };
	const lossV = (rel) => { const [a, b] = vl(rel); return a - b; };
	A(lossV(K5('pamtreberry')) < lossV([]) && lossV([]) > 0, `Pamtre Berry: Vulnerable costs 25% more, not 50% (${lossV([])} > ${lossV(K5('pamtreberry'))})`, [lossV([]), lossV(K5('pamtreberry'))]);
	A(f(fight5(zeros, K5('leafcape'))).conds.weak === 1, 'Leaf Cape: 1 Weak on ALL enemies at the start of each combat');
	S = fight5(Array(14).fill('tackle'), K5('room6key'));
	A(y(S).hand.filter((c) => /\+$/.test(c.id)).length === 1 && y(en(S)).hand.filter((c) => /\+$/.test(c.id)).length >= 1, 'Room 6 Key: each turn a random card of the hand is upgraded for the rest of the combat');
	for (const k of [...CARD.keys()]) if (/^(t:|h:)/.test(k)) CARD.delete(k);

	// ---- on the road
	const base = runWith([]), clone = (Q) => JSON.parse(JSON.stringify(Q)), cards = (Q) => Q.team.reduce((n, m) => n + m.deck.length, 0);
	const gain = (id, Q0 = base) => Run.gainKeyForTest(clone(Q0), id);
	const weaken = (Q) => { if (Q.combat) for (const u of Q.combat.units) { if (u.side === 'foe' && !u.fainted) { u.hp = 1; u.block = 0; } else if (u.side === 'you' && !u.fainted) u.hp = u.maxHp; } };
	const winAt = (Q0, type) => { let Q = arrive(Q0, type); const r = lcg(8); let n = 0; while (Q.phase !== 'reward' && Q.phase !== 'lost' && n < 600) { weaken(Q); Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); n++; } return Q; };
	// (a place reached by the map, as a player reaches it: through actRun)
	const goTo = (Q0, type) => { const Q = clone(Q0); const n = Q.map.rows[0][0]; n.type = type; Q.pos = null; return step(Q, { t: 'go', c: n.c }); };
	// (where they are found)
	const marts = [...Array(40)].map((_, i) => { const Q = clone(base); Q.rng = 900 + i * 7919; return arrive(Q, 'shop').pending.shop.stock.filter((x) => x.kind === 'key'); });
	A(marts.every((k) => k.length === 2 && KEY.get(k[1].id).tier === 'shop' && k[1].price === 240 && !['shop', 'event', 'boss'].includes(KEY.get(k[0].id).tier)) && new Set(marts.map((k) => k[1].id)).size >= 10, 'every Mart sells one of its own key items, beside the one it always sold');
	const old = [...Array(20)].map((_, i) => { const Q = clone(base); Q.rev = 13; Q.rng = 900 + i * 7919; return arrive(Q, 'shop').pending.shop.stock.filter((x) => x.kind === 'key').length; });
	A(old.every((n) => n === 1), 'a Mart of rules 13 sells none');
	const evs = (rev) => { const seen = {}; for (let i = 0; i < 400; i++) { const Q = clone(base); Q.rev = rev; Q.rng = 77 + i * 7919; const E = arrive(Q, 'event'); seen[E.pending.event] = (seen[E.pending.event] || 0) + 1; } return seen; };
	const e14 = evs(14), e13 = evs(13);
	A(e14.stranger > 20 && !e13.stranger && Object.keys(e14).length === Object.keys(e13).length + 1, 'rules 14: a stranger is met on the road now and then; a run of rules 13 never meets one', e14);
	let st = null; for (let i = 0; i < 200 && !st; i++) { const Q = clone(base); Q.rng = 77 + i * 7919; const E = arrive(Q, 'event'); if (E.pending.event === 'stranger') st = E; }
	const offer = st.pending.options[0];
	A(offer.do === 'key' && KEY.get(offer.key).tier === 'event' && st.pending.options.length === 2 && st.pending.options[1].do === 'leave', 'the stranger offers one event key item: take it or leave');
	const took = step(st, { t: 'choose', i: 0 });
	A(took.relics.some((x) => x.id === offer.key) && took.phase === 'map' && step(st, { t: 'choose', i: 1 }).relics.length === st.relics.length, 'taken, it is yours; left, it is not');
	// BUG FIXED (rules 14): three choices of the road's events never did anything (an `else` bound to the wrong `if`)
	const evWith = (rev, opts) => { const Q = clone(base); Q.rev = rev; const E = arrive(Q, 'event'); E.pending = { event: 'lostitem', text: 'x', options: [...opts, { label: 'Leave', do: 'leave' }] }; return E; };
	const pay = (rev) => { const E = evWith(rev, [{ label: 'm', do: 'money', n: 40 }]); return step(E, { t: 'choose', i: 0 }).money - E.money; };
	const sneak = (rev) => { const E = evWith(rev, [{ label: 'h', do: 'hurt', n: 4 }]); return E.team[0].hp - step(E, { t: 'choose', i: 0 }).team[0].hp; };
	const look = (rev) => step(evWith(rev, [{ label: 'f', do: 'fight' }]), { t: 'choose', i: 0 }).phase;
	A(pay(14) === 40 && sneak(14) === 4 && look(14) === 'combat', 'rules 14: giving the lost item back pays 40, sneaking past costs 4 HP, looking starts a fight');
	A(pay(13) === 0 && sneak(13) === 0 && look(13) === 'map', 'a run of rules 13 keeps the old way (nothing happens), so that its record plays the same');
	const got = new Set(); for (let i = 0; i < 300; i++) { const Q = clone(base); Q.rng = 1000 + i * 7919; const k = arrive(Q, 'treasure').pending.reward.key; if (k) got.add(k); }
	A(![...got].some((id) => ['shop', 'event', 'boss'].includes(KEY.get(id).tier)), 'no treasure holds a Mart\'s, an event\'s or a boss key item');
	// (what the Mart's do to the run)
	A(gain('leppaberry').bag.length === base.bag.length + 5, 'Leppa Berry: 5 berries');
	A(cards(gain('glittermail')) === cards(base) + 1, 'Glitter Mail: a card of the team is copied');
	const hurt = clone(base); hurt.team.forEach((m) => { m.hp = 3; }); const fb = gain('figyberry', hurt);
	A(fb.team.every((m, i) => m.maxHp === base.team[i].maxHp + 7 && m.hp === m.maxHp), 'Figy Berry: 7 max HP and a full heal');
	const price = (ids) => { const Q = clone(base); for (const id of ids) Q.relics.push({ kind: 'key', id }); Q.rng = 4242; return arrive(Q, 'shop').pending.shop.stock.map((x) => x.price); };
	A(price(['orangemail']).every((p, i) => p === Math.round(price([])[i] * 0.5)), 'Orange Mail: everything at a Mart costs half');
	A(cards(gain('tmthunderbolt')) === cards(base) + 5, 'TM Thunderbolt: the team learns 5 cards');
	const types = (Q, c) => (Run.viewRun(Q).team[c.m] || {}).types || [];
	const foreign = (ids) => { let n = 0; for (let i = 0; i < 60; i++) { const Q = clone(base); for (const id of ids) Q.relics.push({ kind: 'key', id }); Q.rng = 31 + i * 7919; const W = arrive(Q, 'shop'); for (const x of W.pending.shop.stock) if (x.kind === 'card') { const card = CARD.get(x.id); if (card.kind === 'attack' && card.set === 'spire' && !card.trainer && !types(W, x).includes(card.type)) n++; } } return n; };
	A(foreign([]) === 0 && foreign(['beadmail']) > 5, `Bead Mail: new Attacks of any type are offered (${foreign(['beadmail'])} of another type in 60 Marts; none without it)`, [foreign([]), foreign(['beadmail'])]);
	// (what the events' do to the run)
	const gh = gain('grnapricorn', hurt), ghF = goTo(gh, 'treasure');
	A(ghF.money > gh.money && ghF.team.every((m) => m.hp === 8), 'Grn Apricorn: Poké Dollars gained: each Pokémon heals 5 HP');
	const sf = winAt(gain('starfberry'), 'fight'), sn = winAt(clone(base), 'fight');
	A(sf.team.every((m, i) => m.maxHp === sn.team[i].maxHp + 1), 'Starf Berry: 1 max HP after each combat won');
	const bb = gain('belueberry', hurt), rested = step(goTo(bb, 'rest'), { t: 'heal' }), restedN = step(goTo(hurt, 'rest'), { t: 'heal' });
	A(rested.team.every((m) => m.hp === 3) && restedN.team.every((m) => m.hp > 3), 'Belue Berry: a rest at a Pokémon Center heals nothing');
	const rare = (ids) => { let n = 0; for (let i = 0; i < 80; i++) { const Q = clone(base); for (const id of ids) Q.relics.push({ kind: 'key', id }); Q.rng = 31 + i * 7919; for (const x of arrive(Q, 'shop').pending.shop.stock) if (x.kind === 'card' && CARD.get(x.id).r === 'R') n++; } return n; };
	A(rare(['room1key']) > rare([]) * 1.5 && rare([]) > 0, `Room 1 Key: rare cards are offered far more often (${rare([])} > ${rare(['room1key'])} in 80 Marts)`);
	const r2 = gain('room2key'), chest = arrive(r2, 'treasure'), chest2 = arrive(chest, 'treasure');
	A(r2.emptyChests === 1 && !chest.pending.reward.key && !chest.pending.reward.item && chest.emptyChests === 0 && (chest2.pending.reward.key || chest2.pending.reward.item), 'Room 2 Key: the next treasure is empty, the one after is not');
	A(gain('enigmaberry').team.some((m) => m.deck.some((id) => CARD.get(id).kind === 'curse')), 'Enigma Berry comes with a curse');
	const pb = gain('inflatableboat'); let Q = arrive(pb, 'fight');
	A(pb.weakFoes === 3 && Q.weakFoes === 2 && Q.combat.units.filter((u) => u.side === 'foe').every((u) => u.hp === 1) && arrive(clone(base), 'fight').combat.units.filter((u) => u.side === 'foe').every((u) => u.hp > 1), 'Inflatable Boat: the enemies of the next 3 combats have 1 HP');
	Q.weakFoes = 0;
	A(arrive(Q, 'fight').combat.units.filter((u) => u.side === 'foe').every((u) => u.hp > 1), 'and after the third they are whole again');
	const wa = gain('whtapricorn');
	A(arrive(wa, 'event').money === wa.money + 50, 'Wht Apricorn: 50 Poké Dollars on coming to an event');
	A(['giantcape', 'razzberry', 'watmelberry'].every((id) => same(digest(gain(id)), { ...digest(base), relics: [...digest(base).relics, id] })), 'Giant Cape, Razz Berry and Watmel Berry do nothing at all');
	A(MAP.every((r) => r[4]) && MAP.length === 180, 'EVERY relic of that game has its answer: 180 of 180 rows');
}

// ================================================================= how they are found
{
	/** Play a run with the plain player; note each key item found and each elite fight's reward. */
	const play = (seed, rev) => { let R = Run.newRun({ seed, rev }); const r = lcg(seed * 17 + 3); let n = 0, elites = 0, eliteKeys = 0, at = null; const found = new Set();
		while (R.phase !== 'won' && R.phase !== 'lost' && n < 5000) {
			const key = R.phase + ':' + R.act + ':' + R.floor;
			if (key !== at) { at = key; if (R.phase === 'reward' && R.node && R.node.type === 'elite' && R.pending.reward) { elites++; if (R.pending.reward.key) eliteKeys++; } }
			R = Run.actRun(R, chooseRun(R, Run.legalRun, r)); n++;
			for (const x of R.relics) if (x.kind === 'key') found.add(x.id);
		}
		return { found, elites, eliteKeys };
	};
	const all10 = [], all9 = []; let e10 = 0, k10 = 0, e9 = 0, k9 = 0;
	const found11 = new Set(); for (let s = 1; s <= 8; s++) for (const id of play(s, 11).found) found11.add(id);
	A([...found11].some((id) => SPIRE_KEYS.find((k) => k.id === id && k.since === 11)), 'rules 11: the uncommon ones are found too', [...found11]);
	for (let s = 1; s <= 14; s++) { const a = play(s, 10), b = play(s, 9); all10.push(...a.found); all9.push(...b.found); e10 += a.elites; k10 += a.eliteKeys; e9 += b.elites; k9 += b.eliteKeys; }
	const spire = new Set(SPIRE_KEYS.map((k) => k.id));
	A(all10.every((id) => !SPIRE_KEYS.some((k) => k.id === id && k.since > 10)), 'rules 10: none of a later batch is found');
	A(all10.filter((id) => spire.has(id)).length >= 8 && new Set(all10.filter((id) => spire.has(id))).size >= 6, 'rules 10: runs find Spire relics, different ones', [...new Set(all10.filter((id) => spire.has(id)))]);
	A(all9.every((id) => !spire.has(id)), 'rules 9: no run ever finds one');
	A(e10 >= 5 && k10 === e10, `rules 10: every elite beaten drops a key item (${k10} of ${e10})`, [e10, k10]);
	A(e9 >= 5 && k9 < e9, `rules 9: an elite drops one about a third of the time, as before (${k9} of ${e9})`, [e9, k9]);
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules9_records.json'), 'utf8'));
	const bad = OLD.filter((r) => { const out = Rec.replay(r.seed, r.campaign, r.acts); return !(out && out.done && out.n === Rec.count(r.acts) && out.R.rev === 9 && same(digest(out.R), r.end) && out.R.relics.every((x) => !spire.has(x.id))); });
	A(OLD.length === 6 && OLD.every((r) => Rec.rulesOf(r.acts) === 9) && bad.length === 0, 'the six runs recorded under rules 9 play to the very same end, with no Spire relic', bad.map((r) => r.seed));
	const OLD13 = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules13_records.json'), 'utf8'));
	const bad13 = OLD13.filter((r) => { const out = Rec.replay(r.seed, r.campaign, r.acts); return !(out && out.done && out.n === Rec.count(r.acts) && out.R.rev === 13 && same(digest(out.R), r.end) && out.R.relics.every((x) => !SPIRE_KEYS.some((k) => k.id === x.id && k.since > 13))); });
	A(OLD13.length === 6 && OLD13.every((r) => Rec.rulesOf(r.acts) === 13) && OLD13.filter((r) => r.end.phase === 'won').length === 5 && bad13.length === 0, 'the six runs recorded under rules 13 (five of them won) play to the very same end, with no relic of batch 5', bad13.map((r) => r.seed));
	const OLD12 = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules12_records.json'), 'utf8'));
	const bad12 = OLD12.filter((r) => { const out = Rec.replay(r.seed, r.campaign, r.acts); return !(out && out.done && out.n === Rec.count(r.acts) && out.R.rev === 12 && same(digest(out.R), r.end) && out.R.relics.every((x) => !SPIRE_KEYS.some((k) => k.id === x.id && k.since > 12))); });
	A(OLD12.length === 6 && OLD12.every((r) => Rec.rulesOf(r.acts) === 12) && bad12.length === 0, 'the six runs recorded under rules 12 play to the very same end, with no relic of batch 4', bad12.map((r) => r.seed));
	const OLD11 = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules11_records.json'), 'utf8'));
	const bad11 = OLD11.filter((r) => { const out = Rec.replay(r.seed, r.campaign, r.acts); return !(out && out.done && out.n === Rec.count(r.acts) && out.R.rev === 11 && same(digest(out.R), r.end) && out.R.relics.every((x) => !SPIRE_KEYS.some((k) => k.id === x.id && k.since > 11))); });
	A(OLD11.length === 6 && OLD11.every((r) => Rec.rulesOf(r.acts) === 11) && bad11.length === 0, 'the six runs recorded under rules 11 play to the very same end, with no relic of batch 3', bad11.map((r) => r.seed));
	const OLD10 = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules10_records.json'), 'utf8'));
	const bad10 = OLD10.filter((r) => { const out = Rec.replay(r.seed, r.campaign, r.acts); return !(out && out.done && out.n === Rec.count(r.acts) && out.R.rev === 10 && same(digest(out.R), r.end) && out.R.relics.every((x) => !SPIRE_KEYS.some((k) => k.id === x.id && k.since > 10))); });
	A(OLD10.length === 6 && OLD10.every((r) => Rec.rulesOf(r.acts) === 10) && OLD10.some((r) => r.end.phase === 'won') && bad10.length === 0, 'the six runs recorded under rules 10 play to the very same end, with no relic of batch 2', bad10.map((r) => r.seed));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
