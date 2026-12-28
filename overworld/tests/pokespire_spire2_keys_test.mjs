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
//   node overworld/tests/pokespire_spire2_keys_test.mjs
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
import { KEY, KEY_ITEMS, SPIRE_KEYS, SPIRE2_KEYS } from '../../pokespire/js/relics.js';
import { ITEM_ICON } from '../../pokespire/js/itemicons.js';
import { ITEM } from '../../pokespire/js/items.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
const read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, '../../tools/pokespire/' + f), 'utf8')).rows;
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const count = (a, f) => a.reduce((o, x) => { const k = f(x); o[k] = (o[k] || 0) + 1; return o; }, {});

// (THE KEY ITEMS of the second set: split from pokespire_spire2_test.mjs, which had outgrown the gate's five minutes a suite. The cards are there.)
const MAP = read('spire2_map.json'), FIRST = read('spire_map.json');
const DONE = ['red', 'green', 'blue', 'regent', 'necro', 'colorless', 'event', 'token', 'quest', 'status', 'curse'];
const TODO_AT_MOST = 0;
const answerOf = (r) => (r[7] ? CARD.get(r[7].split(':')[1]) || null : null);
const dangling = MAP.filter((r) => r[7] && !(answerOf(r) && (r[7].startsWith('move:') ? !['spire', 'spire2'].includes(answerOf(r).set) : ['spire', 'spire2'].includes(answerOf(r).set))));
const KIND = { A: 'attack', S: 'skill', P: 'power', T: 'status', C: 'curse' };
const wrongKind = MAP.filter((r) => answerOf(r) && KIND[r[2]] && answerOf(r).kind !== KIND[r[2]]);
const firstBy = new Map(FIRST.map((r) => [norm(r[1]), r]));
const carried = MAP.filter((r) => r[8] === 'first');
const wantCost = (r) => { const m = / Costs (\d+|X) Stars?\./.exec(r[5]); return !m ? r[3] : m[1] === 'X' ? 'X' : r[3] + Math.ceil(+m[1] / 2); };
const offCost = MAP.filter((r) => r[8] !== 'first' && r[7] && r[7].startsWith('card:') && r[3] !== '-' && answerOf(r).cost !== wantCost(r));
const open = MAP.filter((r) => !r[7]);

// ================================================================= the relic checklist
const RMAP = read('spire2_relics.json'), RFIRST = read('spire_relics.json');
const RDONE = ['starter', 'common', 'uncommon', 'rare', 'shop', 'event', 'ancient'];
const RTODO_AT_MOST = 0;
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

const norm2 = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const TACTICA = new Set([...Object.values(GOODS.HELD), ...Object.values(GOODS.EVO), ...Object.values(GOODS.CANDY), ...Object.values(GOODS.KIT), ...Object.values(GEMS)].map((x) => norm2(x.name)));
const USED = [...MOVE_CARDS, ...SPIRE_CARDS, ...KEY.values(), ...ITEM.values(), ...POCKET.filter((c) => ['item', 'supporter', 'stadium', 'tool'].includes(c.kind))].map((c) => c.name);
const usedNames = new Set(USED.map(norm2)), usedWords = new Set(USED.flatMap((n) => n.toLowerCase().split(/[^a-z]+/)).filter((w) => w.length >= 4));
const pocketAttack = new Set(POCKET.filter((c) => c.kind === 'pokemon').flatMap((c) => (c.attacks || []).map((a) => norm2(a.name))));
const ids = new Set([...MOVE_CARDS, ...SPIRE_CARDS].map((c) => c.id));
const badName = SPIRE2_CARDS.filter((c) => !TACTICA.has(norm2(c.name)) && !c.name.toLowerCase().split(/[^a-z]+/).some((w) => w.length >= 4 && usedWords.has(w)));
const usedBy = new Set(MAP.filter((r) => r[7] && r[7].startsWith('card:')).map((r) => r[7].slice(5)));
const MADE = ['sx-inksting'];

// ---- the helpers of pokespire_spire2_test.mjs
const TC = (id, o) => CARD.set(id, { id, name: id, type: 'Normal', kind: 'skill', cost: 0, target: 'self', fx: [], cat: 'Status', tags: [], text: id, ...o });
TC('t:zero', {}); TC('t:hit', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 0, fx: [{ op: 'dmg', n: 6 }] }); TC('t:block', { fx: [{ op: 'block', n: 5 }] }); TC('t:ex', { exhaust: true });
TC('t:vuln', { target: 'enemy', fx: [{ op: 'apply', cond: 'vulnerable', n: 2, to: 'target' }] });
TC('t:str', { fx: [{ op: 'gain', cond: 'strength', n: 2 }] }); TC('t:energy', { fx: [{ op: 'energy', n: 20 }] }); TC('t:pay', { fx: [{ op: 'payHp', n: 1 }] });
TC('t:foehit', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 10 }] });
TC('t:basic', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 1, fx: [{ op: 'dmg', n: 6 }] });
const fight = (deck, o = {}) => newCombat({ seed: o.seed || 7, kind: 'normal', rules: o.rules == null ? Run.RUN_REV : o.rules, you: [...Array(o.mine || 1)].map((_, i) => ({ ...makeYou(i ? 'charmander' : 'bulbasaur', 10, { deck: i ? Array(10).fill('t:zero') : deck, hp: o.hp }), ability: null, ...(o.relics ? { relics: o.relics.map((id) => KEY.get(id)) } : {}) })), foe: [...Array(o.foes || 1)].map((_, i) => ({ ...makeFoe(o.foe || 'snorlax', 10, 'normal', 5 + i, { maxHp: o.foeHp || 300 }), ability: null, deck: Array(8).fill(o.foeCard || 't:zero') })) });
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
TC('t:draw', { fx: [{ op: 'draw', n: 1 }] }); TC('t:draw2', { fx: [{ op: 'draw', n: 2 }] }); TC('t:two', { cost: 2 });
const playId = (S, re) => act(S, legal(S).find((a) => a.t === 'play' && re.test(me(S).hand[a.h].id)));

// ================================================================= the second set's KEY ITEMS, batch 7 (rules 23): starter, common, uncommon, rare
const RL = (ids, cards = [], o = {}, filler = 't:zero') => withHand(cards, filler, { ...o, relics: ids });
// (rules 29: a key item that picked a card at random asks which. Here the first card on offer answers, in place.)
const GK = (Q, id) => { Run.gainKey(Q, id); let P = Q, n = 0; while (n++ < 60 && Run.legalRun(P).some((x) => x.t === 'pickCard')) P = Run.actRun(P, Run.legalRun(P)[0]); if (P !== Q) { for (const k of Object.keys(Q)) delete Q[k]; Object.assign(Q, P); } };
{
	const K7 = SPIRE2_KEYS.filter((k) => k.since === 23), k7 = new Set(K7.map((k) => k.id));
	A(K7.length === 55 && same(count(K7, (k) => k.tier), { common: 9, rare: 24, uncommon: 22 }) && K7.every((k) => k.kind === 'key' && k.from === 'spire2' && k.text.length > 8 && (k.passive || k.triggers || k.run) && k.price >= 180 && KEY.get(k.id) === k), 'batch 7 is 55 key items: 9 common, 22 uncommon, 24 rare; each does something in a fight or on the road', count(K7, (k) => k.tier));
	const bagSrc = fs.readFileSync(path.join(HERE, '../bag.js'), 'utf8');
	const gameItem = new Set([...bagSrc.slice(bagSrc.indexOf('export const ITEMS = {')).matchAll(/^\t[a-z0-9_]+:\s*\{\s*name:\s*'([^']+)'/gm)].map((m) => norm2(m[1])));
	const theirs = new Set([...RMAP, ...MAP].map((r) => norm2(r[1]))), old = new Set([...SPIRE_KEYS, ...KEY_ITEMS, ...ITEM.values(), ...SPIRE_CARDS, ...MOVE_CARDS, ...SPIRE2_CARDS].map((x) => norm2(x.name)));
	A(K7.every((k) => gameItem.has(norm2(k.name))), 'each is named after an item of the overworld game (the owner: its remaining items first)', K7.filter((k) => !gameItem.has(norm2(k.name))).map((k) => k.name));
	A(SPIRE2_KEYS.every((k) => !old.has(norm2(k.name)) && !theirs.has(norm2(k.name)) && !KEY_ITEMS.some((x) => x.id === k.id) && !SPIRE_KEYS.some((x) => x.id === k.id)) && new Set(SPIRE2_KEYS.map((k) => norm2(k.name))).size === SPIRE2_KEYS.length, 'none takes a name or an id in use, or a name of that game', SPIRE2_KEYS.filter((k) => old.has(norm2(k.name)) || theirs.has(norm2(k.name))).map((k) => k.name));
	const used = new Set(RMAP.filter((r) => r[4] && r[5] !== 'first').map((r) => r[4]));
	A(SPIRE2_KEYS.every((k) => used.has('key:' + k.id)) && RMAP.filter((r) => r[4] && r[5] !== 'first' && !SPIRE2_KEYS.some((k) => 'key:' + k.id === r[4])).map((r) => r[4]).sort().join() === 'key:bicycle,key:fastball,key:galaricacuff,key:masterpieceteacup,key:starfberry', 'every one is the answer to a row; 5 more rows are answered by a key item there already was (Bicycle, Fast Ball, Galarica Cuff, Masterpiece Teacup, Starf Berry)');
	A(SPIRE2_KEYS.every((k) => ITEM_ICON[k.id]), 'each has its icon', SPIRE2_KEYS.filter((k) => !ITEM_ICON[k.id]).map((k) => k.id));
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules22_records.json'), 'utf8'));
	const mine = [...CARD.entries()].filter(([k]) => /^(t:|h:|h\d+:)/.test(k)); for (const [k] of mine) CARD.delete(k);
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); return !(o && o.done && o.n === Rec.count(r.acts) && o.R.rev === 22 && same(digest(o.R), r.end) && !o.R.relics.some((x) => k7.has(x.id))); });
	for (const [k, v] of mine) CARD.set(k, v);
	A(Run.RUN_REV >= 23 && OLD.length === 8 && OLD.every((r) => Rec.rulesOf(r.acts) === 22) && bad.length === 0, 'the eight runs recorded under rules 22 play to the very same end, and find no key item of batch 7', bad.map((r) => r.seed));
}
// ---- in a fight
{
	let d, S = RL(['pokedoll']); A(me(S).conds.doll === 1 && me(end(S)).conds.doll === 2, 'Poke Doll: Stitch 1 at the start of each turn');
	S = RL(['polkadotbow']); A(me(S).conds.doll === 6 && me(end(S)).conds.doll === 7, 'Polkadot Bow: Stitch 5 at the start of the combat and 1 each turn');
	S = RL(['adamantorb']); A(me(S).energy === 5 && me(end(S)).energy === 3, 'Adamant Orb: 2 more energy on the first turn');
	S = RL(['machinepart']); A(me(S).charges.length === 3 && me(S).charges.every((c) => c.t === 'Electric'), 'Machine Part: 3 Electric charges at the start of the combat');
	S = RL(['dracoplate']); { const h1 = me(S).hand.length; S = end(S); S = end(S); const h3 = me(S).hand.length; S = end(S); A(h1 === 7 && h3 === 7 && me(S).hand.length === 5, 'Draco Plate: 2 more cards on each of the first 3 turns', [h1, h3, me(S).hand.length]); }
	S = RL(['pinkbow'], ['tr-dollguard', 'sx-dollpoke', 't:hit']); S = PL(S, 'tr-dollguard'); S = PL(S, 't:hit', foe(S).uid); A(me(S).block === 0, 'Pink Bow: nothing for an Attack of your own'); S = PL(S, 'sx-dollpoke', foe(S).uid); A(me(S).block === 2, 'and 2 Block when your Doll attacks');
	S = RL(['ironplate']); A(raw(S).hand.some((x) => x.id === 'sx-sacredblade' && x.bonus === 10), 'Iron Plate: Temper 10 at the start of the combat');
	S = RL(['flameplate'], [], { foes: 2 }); A(foe(S, 0).hp === 291 && foe(S, 1).hp === 291, 'Flame Plate: 9 damage to ALL enemies at the start of the combat');
	S = RL(['vsrecorder']); S = end(S); const v2 = me(S).hand.length; S = end(S); A(v2 === 5 && me(S).hand.length === 6, 'Vs. Recorder: 1 more card every third turn');
	S = RL(['dreadplate'], ['tr-cursescript'], { foes: 2 }); rawFoe(S, 0).hp = 5; raw(S).hp -= 10; { const hp = me(S).hp; S = PL(S, 'tr-cursescript', foe(S, 0).uid); S = end(S); A(rawFoe(S, 0).fainted && me(S).hp === hp + 3, 'Dread Plate: 3 HP healed when Hex takes an enemy', [me(S).hp, hp]); }
	S = RL(['workskey', 'suitekey', 'roseincense']); const e1 = me(S).energy; S = end(S); const e2 = me(S).energy; S = end(S); A(e1 === 3 && e2 === 5 && me(S).energy === 6 && me(S).conds.strength === 1 && me(S).conds.dexterity === 1, 'Works Key: 2 energy on turn 2; Suite Key: 3 energy on turn 3; Rose Incense: 1 Strength and 1 Dexterity on turn 3');
	S = RL(['duskball']); A(raw(S).draw.filter((x) => x.id === 'tr-shade').length + raw(S).hand.filter((x) => x.id === 'tr-shade').length === 3, 'Dusk Ball: 3 Shades into the draw pile at the start of the combat');
	S = RL(['skyplate'], ['t:two', 't:two', 't:two', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 't:two'); S = PL(S, 't:two'); A(me(S).block === 0, 'Sky Plate: nothing for 4 energy spent'); S = PL(S, 't:two'); A(me(S).block === 10, 'and 10 Block at the 5th');
	S = RL(['eonmail'], ['t:ex', 't:ex', 't:ex', 't:ex', 't:ex']); for (let i = 0; i < 4; i++) S = PL(S, 't:ex'); A(me(S).hand.length === 1, 'Eon Mail: nothing for 4 cards Exhausted'); S = PL(S, 't:ex'); A(me(S).hand.length === 1, 'the 5th draws a card');
	S = RL(['fistplate'], ['t:hit', 't:hit', 't:hit']); S = PL(S, 't:hit', foe(S).uid); S = PL(S, 't:hit', foe(S).uid); A(foe(S).hp === 288, 'Fist Plate: two Attacks are two Attacks'); S = PL(S, 't:hit', foe(S).uid); A(foe(S).hp === 276, 'the third in a turn deals 6 more to a random enemy');
	S = RL(['stoneplate'], ['t:zero']); raw(S).hand.push({ k: 9900, id: 'sx-megastrike+' }, { k: 9901, id: 'sx-megastrike' }); raw(S).energy = 5; { const h0 = foe(S).hp; S = playId(S, /^sx-megastrike\+$/); const h1 = foe(S).hp; S = playId(S, /^sx-megastrike$/); A(h0 - h1 === 23 && h1 - foe(S).hp === 14, 'Stone Plate: an upgraded Attack deals 3 more (20 becomes 23); a plain one does not'); }
	S = RL(['shedshell', 'waveincense'], ['tr-megaguard']); S = PL(S, 'tr-megaguard'); S = end(S); A(foe(S).hp === 294, 'Shed Shell: ending the turn with 10 Block or more deals 6 to a random enemy (Wave Incense gave 4 more Block for a turn with no Attack)');
	S = RL(['waveincense'], ['t:hit']); S = PL(S, 't:hit', foe(S).uid); { const Q = raw(S); S = act(S, { t: 'end' }); A(foe(S).hp === 294, 'Wave Incense: nothing in a turn with an Attack'); }
	S = RL(['icicleplate', 'coupon3'], ['tr-doubletraining', 'tr-bonestuffing', 't:energy']); S = PL(S, 't:energy'); { const hn = me(S).hand.length; S = PL(S, 'tr-doubletraining'); S = PL(S, 'tr-bonestuffing'); A(me(S).block === 7 && me(S).hand.length === hn, 'Icicle Plate: 7 Block for the first Power of the combat only; Coupon 3: a card for each Power played'); }
	S = RL(['rockincense']); A(foe(S).hp === 285, 'Rock Incense: 15 damage to a random enemy at the start of the combat');
	S = RL(['parcel'], ['tr-shadowwarden', 'tr-shadowwarden']); S = PL(S, 'tr-shadowwarden'); S = PL(S, 'tr-shadowwarden'); A(me(S).block === 16 + 4, 'Parcel: 4 Block the first time a card of yours makes a card each turn');
	S = RL(['earthplate']); A([...raw(S).draw, ...raw(S).hand].filter((x) => /\+$/.test(x.id)).length <= 2, 'Earth Plate: up to 2 cards of the draw pile are upgraded at the start of the combat');
	{ const Q = fight(['tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tr-megaguard'], { relics: ['earthplate'] }); A([...raw(Q).draw, ...raw(Q).hand].filter((x) => x.id === 'tr-megaguard+').length === 2, 'with cards that can be upgraded: exactly 2'); }
	S = RL(['splashplate'], [], {}, 't:zero'); raw(S).every = raw(S).every || {}; for (let i = 0; i < 5; i++) S = PL(S, 't:zero'); S = end(S); for (let i = 0; i < 4; i++) S = PL(S, 't:zero'); A(me(S).block === 0, 'Splash Plate: nothing for 9 Skills'); S = PL(S, 't:zero'); A(me(S).block === 7, 'the 10th Skill of the combat gives 7 Block');
	S = RL(['fullincense'], ['t:block', 't:block']); S = PL(S, 't:block'); S = PL(S, 't:block'); A(me(S).block === 15, 'Full Incense: the first Block of the combat is doubled (5 and 5, then 5)');
	S = RL(['fullrestore'], [], { foeCard: 't:foehit', foes: 4 }); { const hp = me(S).hp; S = end(S); A(me(S).hp === hp - 20, 'Full Restore: no more than 20 HP lost in a round (four hits of 10)', hp - me(S).hp); const h2 = me(S).hp; S = end(S); A(me(S).hp === Math.max(0, h2 - 20) || S.phase === 'lost', 'and again the round after'); }
	{ const Q = fight(['tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tr-megaguard'], { relics: ['gracidea'] }); A(raw(Q).hand.length === 5 && raw(Q).hand.every((x) => x.id === 'tr-megaguard+') && raw(Q).draw.every((x) => x.id === 'tr-megaguard'), 'Gracidea: the first hand of the combat is upgraded'); }
	S = RL(['oldcharm']); A(raw(S).hand.length === 7 && raw(S).hand.slice(-2).every((x) => CARD.get(x.id).ethereal), 'Old Charm: 2 random Ethereal cards at the start of the combat');
	S = RL(['pass'], ['sx-reapingslash']); S = end(S); A(costIn(S, 'sx-reapingslash') === 2, 'Pass: a card kept in the hand costs 1 less'); S = end(S); A(costIn(S, 'sx-reapingslash') === 1, 'and 1 less again the turn after, until it is played');
	S = RL(['bigroot'], ['t:pay', 't:pay']); raw(S).hp -= 5; { const hp = me(S).hp; S = PL(S, 't:pay'); A(me(S).hp === hp, 'Big Root: the first HP you lose during your turn is healed'); S = PL(S, 't:pay'); A(me(S).hp === hp - 1, 'not the second'); }
	S = RL(['psncureberry'], ['t:block']); raw(S).hand.push({ k: 9902, id: 'sx-sting' }); S = playId(S, /^sx-sting$/); A(me(S).conds.dexterity === 1 && !me(end(S)).conds.dexterity, 'Psncureberry: a Sting played gives 1 Dexterity until the end of the turn');
	TC('t:three', { cost: 3 }); S = RL(['meadowplate', 'galactickey', 'lustrousorb'], ['t:two', 't:two', 't:three', 't:zero', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 't:zero'); A(me(S).block === 0 && !me(S).conds.strength, 'a card that costs 0 does nothing for them');
	S = PL(S, 't:two'); S = PL(S, 't:two'); { const e = me(S).energy; S = PL(S, 't:three'); A(me(S).block === 12 && me(S).conds.strength === 1 && me(S).energy === e - 3 + 1, 'Meadow Plate: 4 Block for a card that costs 2 or more; Lustrous Orb: 1 Strength for the first of them each turn; Galactic Key: 1 energy for one that costs 3'); }
	S = RL(['silverwing']); A(me(S).energy === 3 && me(end(S)).energy === 4, 'Silver Wing: 1 more energy next turn, at the end of each turn');
	S = RL(['gsball'], [], { foes: 2 }); TC('t:chan', { fx: [{ op: 'channel', type: 'Ice' }] }); S = RL(['gsball'], ['t:chan'], { foes: 2 }, 't:chan'); for (let i = 0; i < 5; i++) S = PL(S, 't:chan'); S = end(S); S = PL(S, 't:chan'); A(foe(S, 1).hp > 270 + 0 && rawFoe(S, 1).hp === foe(S, 1).hp, 'GS Ball: 6 charges are 6 charges'); { const h = foe(S, 1).hp; S = PL(S, 't:chan'); A(h - foe(S, 1).hp >= 30, 'the 7th Channelled in a combat deals 30 to ALL enemies', h - foe(S, 1).hp); }
	S = RL(['pokeblockcase']); A(raw(S).hand.length === 7 && raw(S).hand.slice(-2).every((x) => CARD.get(x.id).trainer), 'Pokeblock Case: 2 random Trainer cards at the start of the combat');
	{ const Q = fight(['t:two', 't:two', 't:two', 't:two', 't:two', 't:two', 't:zero', 't:zero', 't:two', 't:two'], { relics: ['przcureberry'], seed: 11 }); A(raw(Q).hand.filter((x) => x.id === 't:zero').length === 2, 'Przcureberry: 2 cards that cost 0 come from the draw pile at the start of the combat', raw(Q).hand.map((x) => x.id)); }
	S = RL(['redscale'], ['t:hit', 't:zero', 'tr-doubletraining', 'tr-bonestuffing', 't:energy']); S = PL(S, 't:energy'); S = PL(S, 't:hit', foe(S).uid); A(!me(S).conds.strength, 'Red Scale: an Attack and a Skill...'); S = PL(S, 'tr-bonestuffing'); S = PL(S, 't:zero'); A(me(S).conds.strength === 1 && me(S).conds.dexterity === 1, '...played in one turn give 1 Strength and 1 Dexterity, once');
	S = RL(['parlyzheal'], ['t:zero']); raw(S).hand.push({ k: 9903, id: 'tr-megaguard' }); S = playId(S, /^tr-megaguard$/); A(me(S).block === 11 && raw(S).discard.some((x) => x.id === 'tr-megaguard+'), 'Parlyz Heal: a Skill played is upgraded for the rest of the combat');
	S = RL(['iceheal'], ['t:str', 't:str']); S = PL(S, 't:str'); S = PL(S, 't:str'); A(me(S).conds.strength === 6, 'Ice Heal: the first Strength gained in a combat is doubled (2 and 2, then 2)');
	S = RL(['healball'], ['tr-megaguard', 't:block']); S = PL(S, 'tr-megaguard'); S = PL(S, 't:block'); S = end(S); A(me(S).block === 10, 'Heal Ball: up to 10 Block is kept (of 16)'); S = end(S); A(me(S).block === 10, 'and kept again');
	S = RL(['dowsingmchn'], ['t:vuln', 't:vuln']); S = PL(S, 't:vuln', foe(S).uid); S = PL(S, 't:vuln', foe(S).uid); A(foe(S).conds.vulnerable === 6, 'Dowsing Mchn: the first debuff of the combat is applied twice (2 and 2, then 2)');
	S = RL(['berry']); A(raw(S).hand.length === 6 && me(S).hand[5].cost === 0, 'Berry: a random card at the start of the combat; it costs 0 this turn');
	S = RL(['bitterberry']); A(KEY.get('bitterberry').triggers[0].on === 'itemUsed' && KEY.get('bitterberry').triggers[0].if.by === 'self', 'Bitter Berry listens for a held item used by the Pokemon itself');
}
// ---- on the road
{
	const { chooseRun } = await import('../../pokespire/js/autoplay.js');
	const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	const K = (id) => ({ kind: 'key', id });
	const win = (keys, prep) => {
		let Q = Run.newRun({ seed: 4242, rev: Run.RUN_REV }); const r = lcg(4242); for (let n = 0; n < 300 && !(Q.combat && Q.combat.phase === 'player'); n++) Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r));
		Q.relics.push(...keys.map(K)); if (prep) prep(Q); for (const u of Q.combat.units) if (u.side === 'foe') u.hp = 1;
		const money = Q.money;
		for (let n = 0; n < 400 && Q.combat && Q.combat.phase !== 'won' && Q.phase !== 'lost'; n++) Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r));
		return [Q, Q.money - money];
	};
	const base = win([])[1], gold = win(['goldberry'])[1], more = win(['coupon1'])[1];
	A(base > 0 && gold === base + 15, 'Gold Berry: a fight won pays 15 more', [base, gold]);
	A(more === Math.round(base * 1.25), 'Coupon 1: fights pay 25% more', [base, more]);
	{ const [Q] = win([]), [P] = win(['mysteryberry'], (q) => { q.stats.wins = 1; }), [O] = win(['mysteryberry']); const n = Q.pending.reward.cards.length, extra = P.pending.reward.cards[P.pending.reward.cards.length - 1];
		A(P.pending.reward.cards.length === n + 1 && CARD.get(extra.id).kind === 'power' && O.pending.reward.cards.length === n, 'Mysteryberry: every other fight won, the card reward has 1 more card, a Power', [n, P.pending.reward.cards.length, O.pending.reward.cards.length]); }
	{ const [E] = win([], (q) => { q.fight.type = 'elite'; }), [P] = win(['pokeball'], (q) => { q.fight.type = 'elite'; }); const extra = P.pending.reward.cards[P.pending.reward.cards.length - 1];
		A(P.pending.reward.cards.length === E.pending.reward.cards.length + 1 && CARD.get(extra.id).r === 'R', 'Poke Ball: an elite\'s card reward has 1 more card, a Rare one'); }
	{ let [Q] = win(['flowermail', 'coupon2'], (q) => { q.cardsAdded = 4; }); for (const m of Q.team) if (m.hp > 0) m.hp = Math.min(m.hp, 2); const money = Q.money, hp = Q.team.map((m) => m.hp); Q = Run.actRun(Q, Run.legalRun(Q).find((a) => a.t === 'take'));
		A(Q.money === money + 15 && Q.team.every((m, i) => hp[i] <= 0 || m.hp === Math.min(m.maxHp, hp[i] + 20)), 'Coupon 2: 15 Poke Dollars for a card learned; Flower Mail: the 5th card learned heals the team 20 HP', [Q.money - money, hp, Q.team.map((m) => m.hp)]); }
	// (an event and a rest, found by playing on)
	const until = (keys, test) => { for (const seed of [11, 12, 13, 14, 15, 16]) { let Q = Run.newRun({ seed, rev: Run.RUN_REV }); const r = lcg(seed); for (let n = 0; n < 900 && Q.phase !== 'won' && Q.phase !== 'lost'; n++) { const a = chooseRun(Q, Run.legalRun, r); const got = test(Q, a, keys); if (got) return got; Q = Run.actRun(Q, a); } } return null; };
	const ev = until(['bluecard'], (Q, a, keys) => { const P = structuredClone(Q); P.relics.push(...keys.map(K)); for (const m of P.team) if (m.hp > 0) m.hp = 1; let N; try { N = Run.actRun(P, a); } catch (e) { return null; } return N.phase === 'event' && Q.phase !== 'event' ? N.team.filter((m) => m.hp > 0).map((m) => m.hp) : null; });
	A(ev && ev.length > 0 && ev.every((hp) => hp === 6), 'Blue Card: coming to an event heals your Pokemon 5 HP', ev);
	const rest = until(['honey'], (Q, a, keys) => { if (a.t !== 'heal') return null; const P = structuredClone(Q); P.relics.push(...keys.map(K)); const n = P.bag.length; const N = Run.actRun(P, a); return [N.bag.length - n, N.bag.slice(-2).every((id) => ITEM.get(id).berry)]; });
	A(rest && rest[0] === 2 && rest[1], 'Honey: a rest at a Pokemon Center finds 2 berries', rest);
}
// ================================================================= the second set's KEY ITEMS, batch 8 (rules 24): the Mart's own and the events'
{
	const K8 = SPIRE2_KEYS.filter((k) => k.since === 24), k8 = new Set(K8.map((k) => k.id));
	A(K8.length === 47 && same(count(K8, (k) => k.tier), { shop: 18, event: 29 }) && K8.every((k) => k.kind === 'key' && k.text.length > 8 && (k.passive || k.triggers || k.run || k.gain) && KEY.get(k.id) === k), 'batch 8 is 47 key items: 18 the Poke Mart sells and 29 that events give', count(K8, (k) => k.tier));
	const bagSrc = fs.readFileSync(path.join(HERE, '../bag.js'), 'utf8');
	const gameItem = new Set([...bagSrc.slice(bagSrc.indexOf('export const ITEMS = {')).matchAll(/^\t[a-z0-9_]+:\s*\{\s*name:\s*'([^']+)'/gm)].map((m) => norm2(m[1])));
	const OTHER = JSON.parse(fs.readFileSync(path.join(HERE, '../../tools/pokespire/item_names.json'), 'utf8')), otherBy = new Map(Object.entries(OTHER).map(([n, f]) => [norm2(n), f]));
	const src = (k) => (gameItem.has(norm2(k.name)) ? 'overworld' : otherBy.get(norm2(k.name)) || null);
	A(SPIRE2_KEYS.every((k) => src(k)) && K8.filter((k) => src(k) === 'overworld').length === 33, 'every key item of the second set is named after an item of the project: the overworld game\'s first (33 of this batch: its last TMs and HMs), then the other games\'', SPIRE2_KEYS.filter((k) => !src(k)).map((k) => k.name));
	A(Object.values(OTHER).every((f) => fs.existsSync(path.join(HERE, '../..', f))) && same(count(K8.filter((k) => src(k) !== 'overworld'), (k) => src(k).split('/')[0]), { micatro: 12, micasurvivor: 1, pairofpears: 1 }), 'the other 14 are items of Micatro\'s Pokermon (12), one of MicaSurvivor\'s and a charm of Pair of Pears', count(K8.filter((k) => src(k) !== 'overworld'), (k) => src(k).split('/')[0]));
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules23_records.json'), 'utf8'));
	const mine = [...CARD.entries()].filter(([k]) => /^(t:|h:|h\d+:)/.test(k)); for (const [k] of mine) CARD.delete(k);
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); return !(o && o.done && o.n === Rec.count(r.acts) && o.R.rev === 23 && same(digest(o.R), r.end) && !o.R.relics.some((x) => k8.has(x.id))); });
	for (const [k, v] of mine) CARD.set(k, v);
	A(Run.RUN_REV >= 24 && OLD.length === 8 && OLD.every((r) => Rec.rulesOf(r.acts) === 23) && bad.length === 0, 'the eight runs recorded under rules 23 play to the very same end, and find no key item of batch 8', bad.map((r) => r.seed));
}
// ---- in a fight
{
	let d, S = RL(['hm04strength']); A(me(S).conds.dexterity === 2, 'HM04 Strength: 2 Dexterity at the start of the combat for a Pokemon that holds no item');
	S = RL(['hm03surf']); A(me(S).energy === 1 && me(end(S)).energy === 4, 'HM03 Surf: 2 less energy on the first turn, 1 more on the others');
	S = RL(['tmflamethrower'], ['t:ex', 't:ex']); S = PL(S, 't:ex'); const n1 = inHand(S, /t:ex/); S = PL(S, 't:ex'); S = PL(S, 't:ex'); A(n1 === 2 && inHand(S, /t:ex/) === 0, 'TM Flamethrower: the first Skill Exhausted each combat comes back as a copy, once');
	S = RL(['tmshadowball'], ['t:basic', 'tr-megaguard', 't:block']); S = end(S); A(raw(S).exhaust.filter((x) => /t:basic|megaguard/.test(x.id)).length === 2 && !raw(S).exhaust.some((x) => /t:block/.test(x.id)), 'TM Shadow Ball: a plain 1-cost Attack and a plain 1-cost Block card left in the hand are Exhausted; other cards are not');
	S = RL(['tmflashcannon'], ['t:zero']); raw(S).hand.push({ k: 9950, id: 'sx-megastrike+' }, { k: 9951, id: 'sx-megastrike+' }); raw(S).energy = 5; { const h0 = foe(S).hp; S = playId(S, /^sx-megastrike\+$/); const h1 = foe(S).hp; S = playId(S, /^sx-megastrike\+$/); A(h0 - h1 === 29 && h1 - foe(S).hp === 20, 'TM Flash Cannon: the first upgraded Attack of the turn deals 9 more (20 becomes 29), the second does not'); }
	S = RL(['hm05flash'], ['t:block']); S = end(S); A(me(S).hand.length === 10, 'HM05 Flash: the hand is kept on the first turn'); S = end(S); A(me(S).hand.length === 5, 'and only then');
	S = RL(['tmearthquake'], ['t:zero'], { fill: 0, foes: 2 }); S = PL(S, 't:zero'); S = end(S); A(foe(S, 0).hp === 280 && foe(S, 1).hp === 280, 'TM Earthquake: ending the turn with an empty hand deals 20 to ALL enemies');
	S = RL(['tmdarkpulse'], ['tr-cursescript'], { foeCard: 't:foehit', foeHp: 300 }); rawFoe(S).c.hex = 400; { const hp = me(S).hp; const Q = end(RL(['tmdarkpulse'], [], { foeCard: 't:foehit' })); A(hp - me(Q).hp === 10, 'an enemy with less Hex than HP hits as it does (10)'); }
	S = fight(Array(10).fill('t:zero'), { foeCard: 't:foehit', relics: ['tmdarkpulse'], foes: 2 }); rawFoe(S, 0).c.hex = 300; rawFoe(S, 0).hp = 300; rawFoe(S, 1).hp = 300; { const hp = me(S).hp; S = end(S); A(hp - me(S).hp === 5 + 10, 'TM Dark Pulse: an enemy with no more HP than Hex deals half damage (5; the other 10)', hp - me(S).hp); }
	S = RL(['thickclub'], ['t:zero']); raw(S).hand.push({ k: 9952, id: 'sx-helpingstrike' }, { k: 9953, id: 'tr-helpingguard' }); { const h0 = foe(S).hp; S = playId(S, /^sx-helpingstrike$/); const dd = h0 - foe(S).hp; const b0 = me(S).block; S = playId(S, /^tr-helpingguard$/); const plain = fight(Array(10).fill('t:zero')); raw(plain).hand.push({ k: 9954, id: 'sx-helpingstrike' }, { k: 9955, id: 'tr-helpingguard' }); let P = playId(plain, /^sx-helpingstrike$/); const pd = 300 - foe(P).hp; P = playId(P, /^tr-helpingguard$/); A(dd === pd * 2 && me(S).block - b0 === me(P).block * 2 && pd > 0, 'Thick Club: Helping Strikes deal double damage and Helping Guards give double Block', [dd, pd, me(S).block, me(P).block]); }
	S = RL(['tmprotect', 'mysteryberryjuice', 'tmtoxic', 'tmswordsdance']); A(me(S).block === 4 && me(S).conds.strength === 3 && me(S).hp === me(S).maxHp - 4, 'TM Protect: 4 Block at the start of the combat; TM Swords Dance: 3 Strength; TM Toxic: 4 HP lost (Mystery Berry Juice heals 1 first, at full HP)', [me(S).block, me(S).hp, me(S).maxHp]);
	S = RL(['mysteryberryjuice'], [], { hp: 20 }); A(me(S).hp === 21, 'Mystery Berry Juice: 1 HP healed at the start of the combat');
	S = RL(['leek']); A(me(S).hand.length === 3 && me(end(S)).hand.length === 5, 'Leek: 2 fewer cards on the first turn');
	S = RL(['tmaerialace'], ['t:hit', 't:hit', 't:block']); S = PL(S, 't:hit', foe(S).uid); S = PL(S, 't:hit', foe(S).uid); A(me(S).block === 2, 'TM Aerial Ace: 1 Block for each Attack played');
	S = RL(['ghostlyberryjuice'], ['t:ex', 't:ex']); S = PL(S, 't:ex'); S = PL(S, 't:ex'); A(foe(S).hp === 298, 'Ghostly Berry Juice: 1 damage to a random enemy for each card Exhausted');
	S = RL(['tmenergyball', 'tmwaterpulse']); for (let i = 0; i < 3; i++) S = end(S); const t4 = [me(S).hand.length, me(S).energy]; S = end(S); A(t4[0] === 7 && t4[1] === 3 && me(S).energy === 4 && me(S).hand.length === 5, 'TM Water Pulse: 2 more cards on every 4th turn; TM Energy Ball: 1 energy on every 5th', [t4, me(S).hand.length, me(S).energy]);
	S = RL(['occultberryjuice'], ['t:hit']); S = PL(S, 't:hit', foe(S).uid); S = end(S); A(foe(S).hp === 288, 'Occult Berry Juice: at the start of your turn the last Attack you played happens again'); S = end(S); A(foe(S).hp === 282, 'and again the turn after');
	S = RL(['tmwillowisp'], ['tr-doubletraining'], { foes: 2 }); S = PL(S, 'tr-doubletraining'); A(foe(S, 0).hp === 292 && foe(S, 1).hp === 292, 'TM Will-O-Wisp: a Power played deals 8 to ALL enemies');
	S = RL(['tmstealthrock'], [], { foes: 2 }); const s1 = foe(S, 1).hp; S = end(S); const s2 = foe(S, 1).hp; S = end(S); A(s1 === 299 && s2 === 297 && foe(S, 1).hp === 294, 'TM Stealth Rock: the number of the turn as damage to ALL enemies at the start of each turn (1, 2, 3)');
	S = RL(['hm06rocksmash'], [], { foeCard: 't:foehit' }); { const hp = me(S).hp; S = end(S); A(hp - me(S).hp === 7, 'HM06 Rock Smash: 3 Block at the end of a turn with none (a hit of 10: 7)'); }
	S = RL(['tmthunderwave']); A(me(S).conds.confusion > 0, 'TM Thunder Wave: you start each combat Confused');
	S = RL(['tmbrickbreak'], ['t:basic', 't:hit']); A(dealt(S, 't:basic')[0] === 7 && dealt(S, 't:hit')[0] === 6, 'TM Brick Break: a plain 1-cost Attack deals 1 more');
	A(['fan', 'fridge'].every((id) => same(KEY.get(id).run, {}) && !KEY.get(id).triggers && !KEY.get(id).passive && !KEY.get(id).gain), 'Fan and Fridge do nothing at all');
}
// ---- on the road
{
	const { chooseRun } = await import('../../pokespire/js/autoplay.js');
	const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	const K = (id) => ({ kind: 'key', id });
	const fresh = (seed = 5150) => { let Q = Run.newRun({ seed, rev: Run.RUN_REV }); Q = Run.actRun(Q, Run.legalRun(Q).find((a) => a.t === 'pick')); return Q; };
	const win = (keys, prep, seed = 4242) => {
		let Q = Run.newRun({ seed, rev: Run.RUN_REV }); const r = lcg(seed); for (let n = 0; n < 300 && !(Q.combat && Q.combat.phase === 'player'); n++) Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r));
		Q.relics.push(...keys.map(K)); if (prep) prep(Q); for (const u of Q.combat.units) if (u.side === 'foe') u.hp = 1;
		for (let n = 0; n < 400 && Q.combat && Q.combat.phase !== 'won' && Q.phase !== 'lost'; n++) Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r));
		return Q;
	};
	const ups = (Q) => Q.team.reduce((n, m) => n + m.deck.filter((id) => /\+$/.test(id)).length, 0);
	{ const Q = fresh(); const u0 = ups(Q); GK(Q, 'tmxscissor'); const u1 = ups(Q); GK(Q, 'tmcalmmind'); A(u1 - u0 === 3 && Q.team.flatMap((m) => m.deck).filter((id) => /\+$/.test(id) && CARD.get(id).kind === 'attack').length === 3 && ups(Q) > u1, 'TM X-Scissor: 3 random Attacks are upgraded when you get it; TM Calm Mind: Skills', [u0, u1, ups(Q)]); }
	{ const Q = fresh(); GK(Q, 'tmdragonclaw'); GK(Q, 'tmnastyplot'); const kept = Q.team.flatMap((m) => m.bottled || []); A(ups(Q) >= 1 && kept.length >= 1 && kept.some((id) => CARD.get(id).kind === 'attack'), 'TM Dragon Claw and TM Nasty Plot: a card is upgraded and one is kept ready', [ups(Q), kept]); }
	{ const Q = fresh(); const mh = Q.team.map((m) => m.maxHp); GK(Q, 'leek'); GK(Q, 'mangocharm'); A(Q.team.every((m, i) => m.maxHp === mh[i] + 13), 'Leek: 10 max HP for each Pokemon when you get it; Mango Charm: 3'); }
	{ const Q = fresh(); const n = Q.team.reduce((a, m) => a + m.deck.filter((id) => id === 'sx-swoopingdive').length, 0); GK(Q, 'hm02fly'); A(Q.team.reduce((a, m) => a + m.deck.filter((id) => id === 'sx-swoopingdive').length, 0) === n + 1, 'HM02 Fly: a Pokemon learns Swooping Dive'); }
	{ const Q = fresh(); for (const m of Q.team) m.hp = Math.min(m.hp, 20); const hp = Q.team.map((m) => m.hp); const u0 = ups(Q); GK(Q, 'tmsludgebomb'); const mid = Q.team.map((m) => m.hp); GK(Q, 'starryberryjuice');
		A(Q.team.every((m, i) => mid[i] === Math.max(1, hp[i] - 15) && m.hp === Math.min(m.maxHp, mid[i] + Math.ceil(m.maxHp * 0.1))) && ups(Q) === u0 + 2, 'TM Sludge Bomb: each Pokemon loses 15 HP (never its last) and 2 random cards are upgraded; Starry Berry Juice: each heals 10% of its max HP', [hp, mid, Q.team.map((m) => m.hp)]); }
	{ const Q = fresh(); GK(Q, 'energizedberryjuice'); GK(Q, 'tmbulkup'); GK(Q, 'hm08dive'); A(same(Q.teas, { up: 1, str: 5, daze: 1 }), 'the three that work for the next combats are noted on the run'); }
	{ const Q = win([], (q) => { q.teas = { up: 1, str: 5, daze: 1 }; }); A(same(Q.teas, { up: 1, str: 5, daze: 1 }), 'a fight that had begun before them is not counted'); }
	{ let Q = Run.newRun({ seed: 4242, rev: Run.RUN_REV }); const r = lcg(4242); Q.teas = { up: 1, str: 2, daze: 1 }; for (let n = 0; n < 300 && !(Q.combat && Q.combat.phase === 'player'); n++) Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r));
		const u = Q.combat.units.filter((x) => x.side === 'you')[0]; A(same(Q.teas, { up: 0, str: 1, daze: 0 }) && u.c.strength === 2 && u.hand.every((x) => /\+$/.test(x.id) || !CARD.has(x.id + '+')) && [...u.draw, ...u.hand, ...u.discard].filter((x) => /^st-daze/.test(x.id)).length === 2, 'in the next combat: 2 Strength (TM Bulk Up, 5 combats), the first hand upgraded (Energized Berry Juice, once), 2 Daze in the draw pile (HM08 Dive, once)', [Q.teas, u.c.strength, u.hand.map((x) => x.id)]); }
	{ const A0 = win([]), B0 = win(['bottlecap']); const extra = B0.pending.reward.cards[B0.pending.reward.cards.length - 1]; A(B0.pending.reward.cards.length === A0.pending.reward.cards.length + 1 && CARD.get(extra.id).trainer, 'Bottle Cap: every card reward has 1 more card, a Trainer card'); }
	{ const A0 = win([]), B0 = win(['megastone']); A(B0.team.every((m, i) => m.maxHp === A0.team[i].maxHp + 1), 'Mega Stone: a fight that pays gives each Pokemon 1 max HP'); }
	{ const B0 = win(['tmicebeam']), C0 = win(['tmicebeam'], (q) => { q.combat.units.filter((u) => u.side === 'you')[0].ctr.hpLost = 3; }); A(B0.pending.reward.cards.every((c) => /\+$/.test(c.id) || !CARD.has(c.id + '+')) && C0.pending.reward.cards.some((c) => !/\+$/.test(c.id)), 'TM Ice Beam: after a combat with no HP lost the cards of the reward are upgraded; not after one with HP lost'); }
	{ const A0 = win([]), B0 = win(['tmdazzlinggleam']); A(A0.pending.reward.cards.filter((c) => /\+$/.test(c.id)).length === 0 && B0.pending.reward.cards.filter((c) => /\+$/.test(c.id)).length === 1, 'TM Dazzling Gleam: a random card of each card reward is upgraded'); }
	{ let Q = win(['tmsubstitute']); const a = Run.legalRun(Q).find((x) => x.t === 'take'), c = Q.pending.reward.cards[a.i], n = Q.team[c.m].deck.length; Q = Run.actRun(Q, a); A(Q.team[c.m].deck.length === n + 2 && Q.team[c.m].deck.slice(-2).every((id) => id === c.id), 'TM Substitute: a card taken from a reward is learned twice'); }
	{ let Q = win(['teraorb'], null); const cards = Q.pending.reward.cards; cards[0].id = 'tr-megaguard'; const a = Run.legalRun(Q).find((x) => x.t === 'take' && x.i === 0), m = cards[0].m; Q = Run.actRun(Q, a); A(Q.team[m].deck[Q.team[m].deck.length - 1] === 'tr-megaguard+', 'Tera Orb: a card that gives Block is upgraded when it is learned'); }
	{ const Q = win(['tmrockslide'], (q) => { q.fight.type = 'elite'; q.evolve = { tmrockslide: 4 }; }), P = win(['tmrockslide'], (q) => { q.evolve = { tmrockslide: 4 }; }); A(Q.relics.some((r) => r.id === 'tmswordsdance') && !Q.relics.some((r) => r.id === 'tmrockslide') && P.relics.some((r) => r.id === 'tmrockslide'), 'TM Rock Slide: the 5th elite beaten turns it into the TM Swords Dance; a fight that is no elite does not count'); }
	{ const Q = win(['itemizedberryjuice'], (q) => { q.evolve = { itemizedberryjuice: 4 }; }), P = win(['itemizedberryjuice']); A(Q.relics.length === P.relics.length + 3 && Q.evolve.itemizedberryjuice === 'done', 'Itemized Berry Juice: after 5 combats won it gives 3 random key items, once'); }
	{ const Q = fresh(); A(Run.runFxOf(Q, 'afterRestEnergy') == null, 'no rest energy with no key item'); Q.relics.push(K('hm07waterfall')); A(Run.runFxOf(Q, 'afterRestEnergy') === 1, 'HM07 Waterfall: 1 more energy in the combat after a rest'); }
	const until = (keys, test) => { for (const seed of [11, 12, 13, 14, 15, 16]) { let Q = Run.newRun({ seed, rev: Run.RUN_REV }); const r = lcg(seed); for (let n = 0; n < 900 && Q.phase !== 'won' && Q.phase !== 'lost'; n++) { const a = chooseRun(Q, Run.legalRun, r); const got = test(Q, a, keys); if (got) return got; Q = Run.actRun(Q, a); } } return null; };
	const rest = until(['tmroost'], (Q, a, keys) => { if (a.t !== 'heal') return null; const P = structuredClone(Q); P.relics.push(...keys.map(K)); const n = ups(P); return [ups(Run.actRun(P, a)) - n]; });
	A(rest && rest[0] === 1, 'TM Roost: a rest at a Pokemon Center upgrades a random card too', rest);
	const offered = (rev) => { const shop = new Set(), ev = new Set(); for (let i = 0; i < 30; i++) { let Q = Run.newRun({ seed: 3000 + i * 53, rev }); const r = lcg(3000 + i); for (let n = 0; n < 500 && Q.phase !== 'won' && Q.phase !== 'lost'; n++) { if (Q.phase === 'shop' && Q.pending && Q.pending.shop) for (const x of Q.pending.shop.stock) if (x.kind === 'key') shop.add(x.id); if (Q.phase === 'event' && Q.pending && Q.pending.options) for (const o of Q.pending.options) if (o.key) ev.add(o.key); Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); } } return [shop, ev]; };
	const [shop24, ev24] = offered(Run.RUN_REV), [shop23, ev23] = offered(23);
	const K8 = SPIRE2_KEYS.filter((k) => k.since === 24);
	A([...shop24].some((id) => K8.some((k) => k.id === id && k.tier === 'shop')) && [...ev24].some((id) => K8.some((k) => k.id === id && k.tier === 'event')), 'in runs of these rules a Poke Mart sells one of the 18 and an event offers one of the 29', [[...shop24].length, [...ev24].length]);
	A(![...shop23, ...ev23].some((id) => K8.some((k) => k.id === id)), 'in runs of rules 23 none of them is seen');
}
// ================================================================= the second set's KEY ITEMS, batch 9 (rules 25): that game's Ancients', the first 45
{
	const K9 = SPIRE2_KEYS.filter((k) => k.since === 25), k9 = new Set(K9.map((k) => k.id));
	A(K9.length === 45 && K9.every((k) => k.tier === 'ancient' && k.kind === 'key' && k.text.length > 8 && (k.passive || k.triggers || k.run || k.gain) && KEY.get(k.id) === k), 'batch 9 is 45 key items of the new tier "ancient"');
	const OTHER = JSON.parse(fs.readFileSync(path.join(HERE, '../../tools/pokespire/item_names.json'), 'utf8')), otherBy = new Map(Object.entries(OTHER).map(([n, f]) => [norm2(n), f]));
	A(same(count(K9, (k) => (otherBy.get(norm2(k.name)) || 'none').split('/')[0]), { deepvein: 13, pairofpears: 14, marblefall: 11, loaded: 7 }), 'they are named after the charms of Pair of Pears (14), Marblefall (11), Deepvein (13) and Loaded (7)', count(K9, (k) => (otherBy.get(norm2(k.name)) || 'none').split('/')[0]));
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules24_records.json'), 'utf8'));
	const mine = [...CARD.entries()].filter(([k]) => /^(t:|h:|h\d+:)/.test(k)); for (const [k] of mine) CARD.delete(k);
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); return !(o && o.done && o.n === Rec.count(r.acts) && o.R.rev === 24 && same(digest(o.R), r.end) && !o.R.relics.some((x) => k9.has(x.id))); });
	for (const [k, v] of mine) CARD.set(k, v);
	A(Run.RUN_REV >= 25 && OLD.length === 8 && OLD.every((r) => Rec.rulesOf(r.acts) === 24) && bad.length === 0, 'the eight runs recorded under rules 24 play to the very same end, and find no key item of batch 9', bad.map((r) => r.seed));
}
// ---- in a fight
{
	let d, S = RL(['canary']); A(me(S).energy === 4 && [...raw(S).draw, ...raw(S).hand].filter((x) => /^st-daze/.test(x.id)).length === 3, 'Canary: 1 more energy each turn; 3 Daze in the draw pile at the start of the combat');
	S = RL(['blaster']); A(me(S).energy === 3 && me(S).hand.length === 5, 'Blaster: nothing in a combat that is no elite\'s');
	{ const Q = newCombat({ seed: 7, kind: 'elite', rules: Run.RUN_REV, you: [{ ...makeYou('bulbasaur', 10, { deck: Array(12).fill('t:zero') }), ability: null, relics: [KEY.get('blaster')] }], foe: [{ ...makeFoe('snorlax', 10, 'normal', 5, { maxHp: 300 }), ability: null, deck: Array(8).fill('t:zero') }] }); A(me(Q).energy === 4 && me(Q).hand.length === 7, 'against an elite: 2 more cards and 1 energy at the start'); }
	S = RL(['hotstreak'], ['t:two'], {}, 't:zero'); for (let i = 0; i < 4; i++) S = PL(S, 't:zero'); A(costIn(S, 't:two') === 0, 'Hot Streak: the 5th card of the turn costs 0'); { const Q = RL(['hotstreak'], ['t:two']); A(costIn(Q, 't:two') === 2, 'the 1st does not'); }
	S = RL(['oddjob']); A(S.pending && S.pending.kind === 'discover' && S.pending.offers.length === 5, 'Odd Job: 1 of 5 random cards to choose at the start of the combat'); S = act(S, legal(S).find((a) => a.t === 'pick')); A(raw(S).hand.length === 6 && raw(S).hand[5].ret === true, 'the card taken gains Retain');
	S = RL(['openingshot']); A(raw(S).hand.length === 6 && CARD.get(raw(S).hand[5].id).kind === 'attack' && me(S).hand[5].cost === 0, 'Opening Shot: a random Attack each turn, free on the first turn'); S = end(S); A(raw(S).hand.length === 6 && raw(S).hand[5].cc == null, 'and one each turn after, at its own cost');
	S = RL(['gemcutter'], [], { foeCard: 't:foehit' }); A(me(S).block === 20, 'Gem Cutter: 20 Block at the start of the combat'); S = end(S); A(me(S).block === 10, 'and the Block is kept at the start of the 2nd turn (20, a hit of 10)'); S = end(S); A(me(S).block === 0, 'not at the 3rd');
	S = RL(['steadyhands'], ['t:draw']); A(me(S).hand.length === 7, 'Steady Hands: 2 more cards each turn'); S = PL(S, 't:draw'); A(me(S).hand.length === 6, 'and no card drawn during the turn');
	S = RL(['rubbermarbles'], [], {}, 't:zero'); for (let i = 0; i < 3; i++) S = PL(S, 't:zero'); A(me(S).hand.length === 2, 'Rubber Marbles: 3 cards played are 3 cards played'); S = PL(S, 't:zero'); A(me(S).hand.length === 2, 'the 4th draws a card');
	{ let Q = null; for (let sd = 1; sd < 12 && !(Q && raw(Q).hand.length === 6); sd++) Q = fight([...Array(15).fill('t:zero'), 'tr-heavyarmor'], { relics: ['prospector'], seed: sd }); const p = raw(Q).hand.find((x) => x.id === 'tr-heavyarmor'); A(raw(Q).hand.length === 6 && p && me(Q).hand.find((c) => c.id === 'tr-heavyarmor').cost === 0 && CARD.get('tr-heavyarmor').cost === 3, 'Prospector: a Power comes from the draw pile to the hand at the start of the combat, free until it is played', raw(Q).hand.map((x) => x.id)); }
	S = RL(['echo'], ['t:hit', 't:hit']); S = PL(S, 't:hit', foe(S).uid); A(raw(S).hand.filter((x) => x.eth).length === 1, 'Echo: the first Attack of the turn leaves an Ethereal copy in the hand'); S = PL(S, 't:hit', foe(S).uid); A(raw(S).hand.filter((x) => x.eth).length <= 1, 'the second does not');
	S = RL(['sparemarble']); A(me(S).hand.length === 6 && me(end(S)).hand.length === 6, 'Spare Marble: 1 more card each turn');
	S = RL(['lastcall'], [], { foeCard: 't:foehit' }); { const hp = me(S).hp; S = end(S); A(me(S).hp === hp && S.phase === 'player' && raw(S).exhaust.length === 5, 'Last Call: a turn ended with no card played: the hand is Exhausted and you take another turn before the enemies'); S = end(S); A(me(S).hp === hp - 10, 'once each combat'); }
	S = RL(['longfall']); const lf1 = me(S).energy; S = end(S); const lf2 = me(S).energy; S = end(S); A(lf1 === 3 && lf2 === 3 && me(S).energy === 4, 'Long Fall: 1 more energy from the 3rd turn on');
	S = RL(['coconutcharm'], ['t:block', 't:block'], {}, 't:block'); S = PL(S, 't:block'); S = PL(S, 't:block'); A(me(S).block === 15, 'Coconut Charm: the Block of a card is doubled (5 becomes 10), and not the next (5)'); S = end(S); S = PL(S, 't:block'); S = end(S); S = PL(S, 't:block'); const cc = me(S).block; S = end(S); S = PL(S, 't:block'); A(cc === 5 && me(S).block === 10, 'it rests for 2 turns, then doubles again', [cc, me(S).block]);
	S = RL(['evenmoney'], ['t:two']); A(me(end(S)).energy === 5, 'Even Money: energy left at the end of the turn gives 2 more next turn'); S = RL(['evenmoney'], ['t:three']); S = PL(S, 't:three'); A(me(end(S)).energy === 3, 'none left: none more');
	S = RL(['lastlight']); A(inHand(S, /^tr-lightspark$/) === 1, 'Last Light: a Light Spark in the hand at the start of the combat');
	S = RL(['olivecharm']); A(me(S).block === 4 && me(end(S)).block === 4, 'Olive Charm: 4 Block at the start of each turn');
	S = RL(['boxcars'], ['t:block', 't:block']); S = PL(S, 't:block'); S = PL(S, 't:block'); A(me(S).block === 15, 'Boxcars: the first card of the combat happens twice (5 and 5), the second once');
	S = RL(['dynamite']); A(S.pending && S.pending.kind === 'choose' && me(S).conds.strength === 1, 'Dynamite: 1 Strength at the start of the turn, and it asks which card to Exhaust'); S = pickK(S); A(raw(S).exhaust.length === 1 && raw(S).hand.length === 4, 'the card is Exhausted');
	S = RL(['coppertop']); A(me(S).energy === 7 && me(end(S)).energy === 3, 'Copper Top: 4 more energy on the first turn');
	S = RL(['mule'], ['t:hit', 't:block'], {}, 't:two'); A(foe(S).hp === 294 && me(S).block === 5 && me(S).energy === 0 && /turn is over/.test(whyOf(S, 't:two') || me(S).hand[0].why), 'Mule: 1 more energy; the first turn is played for you (a hit, a Block card and two cards of 2 energy), and then it is over', [foe(S).hp, me(S).block, me(S).energy, me(S).hand.map((c) => c.why)]);
	S = end(S); A(me(S).energy === 4 && !me(S).hand[0].why, 'the second turn is yours');
	// (2026-12-28, a player: "quite confusing to read ... I think I get it, but idk for sure?")
	{ const t = KEY.get('mule').text; A(!/as far as|:/.test(t) && /first turn of each combat is played for you\. Random cards from your hand/.test(t) && /random targets until your energy is spent/.test(t), 'Mule: its words say whose cards, at whom, and until when, with no colon to trip on', t); }
	S = RL(['crabapplecharm'], ['tr-doubletraining', 't:two']); A(me(S).energy === 4 && costIn(S, 'tr-doubletraining') === 2 && costIn(S, 't:two') === 2, 'Crabapple Charm: 1 more energy; Powers cost 1 more');
	S = RL(['grapecharm']); A(me(S).energy === 4 && KEY.get('grapecharm').run.anyType === true, 'Grape Charm: 1 more energy; new Attacks may be of any type');
	S = RL(['goldrush']); A(me(S).energy === 4 && S.reward.debt === 3, 'Gold Rush: 1 energy at the start of each turn; the fight pays 3 less each time'); S = end(S); A(S.reward.debt === 6, 'again the turn after');
	S = RL(['eggplantcharm'], ['t:draw'], { fill: 0 }); raw(S).discard.push({ k: 9960, id: 't:zero' }); S = PL(S, 't:draw'); A([...raw(S).hand, ...raw(S).draw].some((x) => x.id === 'st-sootysmog'), 'Eggplant Charm: a Sooty Smog is added to the draw pile whenever it is shuffled');
}
// ---- on the road
{
	const { chooseRun } = await import('../../pokespire/js/autoplay.js');
	const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	const K = (id) => ({ kind: 'key', id });
	const fresh = (seed = 5150) => { let Q = Run.newRun({ seed, rev: Run.RUN_REV }); Q = Run.actRun(Q, Run.legalRun(Q).find((a) => a.t === 'pick')); return Q; };
	const toFight = (prep, seed = 4242) => { let Q = Run.newRun({ seed, rev: Run.RUN_REV }); const r = lcg(seed); Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); if (prep) prep(Q); for (let n = 0; n < 300 && !(Q.combat && Q.combat.phase === 'player'); n++) Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); return [Q, r]; };
	const ups = (Q) => Q.team.reduce((n, m) => n + m.deck.filter((id) => /\+$/.test(id)).length, 0), cards = (Q) => Q.team.reduce((n, m) => n + m.deck.length, 0);
	{ const Q = fresh(); const money = Q.money; GK(Q, 'piggybank'); GK(Q, 'luckystrike'); A(Q.money === money + 150 + 888, 'Piggy Bank: 150 Poke Dollars; Lucky Strike: 888'); }
	{ const Q = fresh(); const mh = Q.team.map((m) => m.maxHp); GK(Q, 'pineapplecharm'); GK(Q, 'plumcharm'); A(Q.team.every((m, i) => m.maxHp === mh[i] + 22), 'Pineapple Charm: 16 max HP for each Pokemon; Plum Charm: 6'); }
	{ const Q = fresh(); const money = Q.money; GK(Q, 'snakeeyes'); GK(Q, 'rhubarbcharm'); GK(Q, 'geologist'); const all = Q.team.flatMap((m) => m.deck); A(Q.money === money + 333 && all.includes('cu-covetstone') && all.includes('cu-captivatingsong') && all.includes('qu-hiddentreasure'), 'Snake Eyes: 333 Poke Dollars and a Covet Stone; Rhubarb Charm: a Captivating Song; Geologist: a Hidden Treasure (a quest card has a giver)'); }
	{ const Q = fresh(); GK(Q, 'plainsailing'); const bag = Q.bag.length; GK(Q, 'biggerpack'); GK(Q, 'manzanacharm'); A(Q.weakFoes === 8 && Q.bag.length === bag + 7, 'Plain Sailing: the enemies of the next 8 combats have 1 HP; Bigger Pack: 4 berries; Manzana Charm: 3'); }
	{ const Q = fresh(); const u0 = ups(Q); GK(Q, 'onioncharm'); const u1 = ups(Q); GK(Q, 'persimmoncharm'); const u2 = ups(Q); GK(Q, 'edgework'); const u3 = ups(Q); GK(Q, 'steadyhand'); A(u1 === u0 + 1 && u2 === u1 + 4 && u3 > u2 && ups(Q) >= u3, 'Onion Charm: 1 random card upgraded; Persimmon Charm: 4; Edge Work: 6 (as many as there are); Steady Hand: 4 Skills', [u0, u1, u2, u3, ups(Q)]); }
	{ const Q = fresh(); for (const m of Q.team) while (m.deck.length < 8) m.deck.push(m.deck[0]); const n = cards(Q); GK(Q, 'lastthrow'); const n1 = cards(Q); GK(Q, 'eggplantcharm'); A(n1 === n - 1 && cards(Q) === n1 - 4, 'Last Throw: a card is forgotten; Eggplant Charm: 4'); }
	{ let Q = Run.newRun({ seed: 5150, rev: 28 }); Q = Run.actRun(Q, Run.legalRun(Q).find((x) => x.t === 'pick')); Q.team[0].deck = ['tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tr-megaguard', 'tackle']; const had = Q.team.slice(1).map((m) => m.deck.length); Q.team.slice(1).forEach((m) => { m.deck = m.deck.slice(0, 5); }); GK(Q, 'lastthrow'); A(!Q.team[0].deck.includes('tackle') || Q.team[0].deck.length === 5, 'in a run of rules 28 (no chooser) a plain card is forgotten first; a deck of 5 loses none', Q.team[0].deck); }
	{ const Q = fresh(); const k = Q.relics.length; GK(Q, 'straightshooter'); const k1 = Q.relics.length; const curses = Q.team.flatMap((m) => m.deck).filter((id) => /^cu-/.test(id)).length; GK(Q, 'lampoil'); A(k1 === k + 2 && Q.relics.length === k1 + 3 && Q.team.flatMap((m) => m.deck).filter((id) => /^cu-/.test(id)).length === curses + 1, 'Straight Shooter: another random key item; Lamp Oil: 2 more, and a curse'); }
	{ const Q = fresh(); const n = cards(Q); GK(Q, 'eggcharm'); A(cards(Q) === n + 5, 'Egg Charm: 5 cards learned'); }
	{ const Q = fresh(); GK(Q, 'pumpkincharm'); A(Q.teas.candle === 5, 'Pumpkin Charm burns for 5 combats'); }
	{ const [Q] = toFight((q) => { q.relics.push(K('pumpkincharm')); q.teas = { candle: 1 }; }); const u = Q.combat.units.filter((x) => x.side === 'you')[0]; A(u.energy === 4 && Q.teas.candle === 0, 'a combat with it lit: 1 more energy, and 1 combat less to burn'); }
	{ const [Q] = toFight((q) => { q.relics.push(K('pumpkincharm')); q.teas = { candle: 0 }; }); A(Q.combat.units.filter((x) => x.side === 'you')[0].energy === 3, 'burnt out: nothing'); }
	{ const [Q] = toFight((q) => { q.relics.push(K('limecharm')); for (const m of q.team) m.item = null; }); A(Q.inCombat.every((i) => Q.team[i].item && Q.team[i].item.berry), 'Lime Charm: a Pokemon that holds no item is given a berry at the start of each combat'); }
	const until = (keys, test) => { for (const seed of [11, 12, 13, 14, 15, 16]) { let Q = Run.newRun({ seed, rev: Run.RUN_REV }); const r = lcg(seed); for (let n = 0; n < 900 && Q.phase !== 'won' && Q.phase !== 'lost'; n++) { const a = chooseRun(Q, Run.legalRun, r); const got = test(Q, a, keys); if (got) return got; Q = Run.actRun(Q, a); } } return null; };
	const rest = until(['pumpkincharm'], (Q, a, keys) => { if (a.t !== 'heal') return null; const P = structuredClone(Q); P.relics.push(...keys.map(K)); P.teas = { candle: 0 }; return [Run.actRun(P, a).teas.candle]; });
	A(rest && rest[0] === 5, 'a rest at a Pokemon Center lights the Pumpkin Charm again', rest);
	// (the new tier is offered with the boss key items, after a Gym)
	const bossOffers = (rev) => { const got = new Set(); for (let i = 0; i < 12; i++) { let [Q, r] = [Run.newRun({ seed: 6000 + i * 31, rev }), lcg(6000 + i)]; for (let n = 0; n < 300 && !(Q.combat && Q.combat.phase === 'player'); n++) Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); if (!Q.combat) continue; Q.fight.type = 'gym'; for (const u of Q.combat.units) if (u.side === 'foe') u.hp = 1; for (let n = 0; n < 300 && Q.combat && Q.combat.phase !== 'won' && Q.phase !== 'lost'; n++) Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); for (const id of (Q.pending && Q.pending.reward && Q.pending.reward.boss) || []) got.add(id); } return got; };
	const b25 = bossOffers(Run.RUN_REV), b24 = bossOffers(24);
	A([...b25].some((id) => KEY.get(id).tier === 'ancient') && [...b25].some((id) => KEY.get(id).tier === 'boss') && [...b24].every((id) => KEY.get(id).tier === 'boss') && b24.size > 0, 'after a Gym, a run of these rules is offered the ancient ones among the boss key items; a run of rules 24 only boss ones', [[...b25].filter((id) => KEY.get(id).tier === 'ancient').length, b25.size, b24.size]);
}
// ================================================================= the second set's KEY ITEMS, batch 10 (rules 26): that game's Ancients', the last 45. EVERY RELIC ROW IS ANSWERED.
{
	const K10 = SPIRE2_KEYS.filter((k) => k.since === 26), k10 = new Set(K10.map((k) => k.id));
	A(K10.length === 45 && K10.every((k) => k.tier === 'ancient' && k.kind === 'key' && k.text.length > 8 && (k.gain || Object.keys(k.run).length) && KEY.get(k.id) === k) && SPIRE2_KEYS.length === 192, 'batch 10 is 45 key items of the tier "ancient"; the second set has 192 key items');
	A(RMAP.every((r) => r[4]), 'EVERY relic row of the checklist is answered');
	const OTHER = JSON.parse(fs.readFileSync(path.join(HERE, '../../tools/pokespire/item_names.json'), 'utf8')), otherBy = new Map(Object.entries(OTHER).map(([n, f]) => [norm2(n), f]));
	A(K10.every((k) => otherBy.get(norm2(k.name))) && same(Object.keys(count(K10, (k) => otherBy.get(norm2(k.name)).split('/')[0])).sort(), ['descent', 'flatlands', 'inkwell', 'loaded', 'micasurvivor', 'micatro']), 'they are named after items of Inkwell, Loaded, Descent, Flatlands, Micatro\'s Pokermon and MicaSurvivor', count(K10, (k) => (otherBy.get(norm2(k.name)) || 'none').split('/')[0]));
	const gives = new Set(SPIRE2_KEYS.flatMap((k) => [...[].concat((k.gain && k.gain.card) || []), ...((k.gain && k.gain.cardOf) || []), ...((k.gain && k.gain.basicInto) || []), k.gain && k.gain.curseId, k.gain && k.gain.become && k.gain.become.id, ...(k.triggers || []).flatMap((t) => t.fx.filter((f) => f.op === 'addCard' && f.id).map((f) => f.id))].filter(Boolean)));
	A([...gives].every((id) => CARD.has(id)) && ['tr-lightspark', 'qu-hiddentreasure', 'st-sootysmog', 'cu-captivatingsong', 'cu-covetstone', 'cu-guiltygrudge', 'cu-foolstrick', 'sx-ancientfury', 'tr-brightflame', 'sx-piercingwhistle', 'tr-longrest', 'sx-maulingclaw'].every((id) => gives.has(id)), 'every card a key item hands out is a real card; among them the made card, a quest card, a status card, four of the new curses and the cards of that game\'s events');
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules25_records.json'), 'utf8'));
	const mine = [...CARD.entries()].filter(([k]) => /^(t:|h:|h\d+:)/.test(k)); for (const [k] of mine) CARD.delete(k);
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); return !(o && o.done && o.n === Rec.count(r.acts) && o.R.rev === 25 && same(digest(o.R), r.end) && !o.R.relics.some((x) => k10.has(x.id))); });
	for (const [k, v] of mine) CARD.set(k, v);
	A(Run.RUN_REV >= 26 && OLD.length === 8 && OLD.every((r) => Rec.rulesOf(r.acts) === 25) && bad.length === 0, 'the eight runs recorded under rules 25 play to the very same end, and find no key item of batch 10', bad.map((r) => r.seed));
}
{
	const { chooseRun } = await import('../../pokespire/js/autoplay.js');
	const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	const K = (id) => ({ kind: 'key', id });
	const fresh = (seed = 5150) => { let Q = Run.newRun({ seed, rev: Run.RUN_REV }); Q = Run.actRun(Q, Run.legalRun(Q).find((a) => a.t === 'pick')); return Q; };
	const win = (keys, prep, seed = 4242) => {
		let Q = Run.newRun({ seed, rev: Run.RUN_REV }); const r = lcg(seed); for (let n = 0; n < 300 && !(Q.combat && Q.combat.phase === 'player'); n++) Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r));
		Q.relics.push(...keys.map(K)); if (prep) prep(Q); for (const u of Q.combat.units) if (u.side === 'foe') u.hp = 1;
		for (let n = 0; n < 400 && Q.combat && Q.combat.phase !== 'won' && Q.phase !== 'lost'; n++) Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r));
		return Q;
	};
	const all = (Q) => Q.team.flatMap((m) => m.deck), ups = (Q) => all(Q).filter((id) => /\+$/.test(id)).length, cnt = (Q, id) => all(Q).filter((x) => x === id).length;
	const plainOf = (Q) => all(Q).filter((id) => { const c = CARD.get(id); return c.cost === 1 && (c.fx || []).length === 1 && ((c.kind === 'attack' && c.fx[0].op === 'dmg' && !(c.fx[0].hits > 1) && c.target === 'enemy') || (c.kind === 'skill' && c.fx[0].op === 'block')); }).length;
	const ANC = ['tr-luckybounty', 'tr-brightflame', 'sx-maulingclaw', 'sx-ancientfury', 'tr-longrest', 'sx-piercingwhistle', 'sx-dollprotector', 'tr-cursetome'];
	{ const Q = fresh(); const n = all(Q).length; GK(Q, 'shortstory'); const got = all(Q).filter((id) => CARD.get(id).r === 'R' && CARD.get(id).trainer); GK(Q, 'spareink'); A(got.length === 1 && all(Q).length === n + 2 && all(Q).filter((id) => CARD.get(id).trainer).length === 2, 'Short Story: a random Rare Trainer card is learned; Spare Ink: a random Trainer card'); }
	{ const Q = fresh(); const p = plainOf(Q), n = all(Q).length; GK(Q, 'skull'); A(plainOf(Q) === p - 1 && all(Q).length === n && all(Q).filter((id) => ANC.includes(id)).length === 1, 'Skull: a plain 1-cost card becomes a card of the Ancients'); GK(Q, 'bookends'); A(all(Q).length === n + 1 && all(Q).filter((id) => ANC.includes(id)).length === 2, 'Bookends: a card of the Ancients is learned'); }
	{ const Q = fresh(); const n = all(Q).length; GK(Q, 'wyrmscale'); A(cnt(Q, 'sx-maulingclaw') === 3 && all(Q).length === n, 'Wyrm Scale: 3 cards become Mauling Claws'); }
	{ const Q = fresh(); const c0 = all(Q).filter((id) => /^cu-/.test(id)).length; GK(Q, 'floatycape'); A(all(Q).filter((id) => /^cu-/.test(id)).length === c0 + 2 && cnt(Q, 'tr-spookyplate') === 3, 'Floaty Cape: 2 curses and 3 Spooky Plates'); }
	{ const Q = fresh(); GK(Q, 'manastar'); GK(Q, 'rock'); GK(Q, 'lockbox'); A(Q.team.flatMap((m) => m.bottled || []).length === 1 && cnt(Q, 'cu-ironball') === 1 && cnt(Q, 'tr-upgrade') === 1 && all(Q).filter((id) => CARD.get(id).r === 'R' && CARD.get(id).trainer && id !== 'tr-upgrade').length >= 1, 'Mana Star: a Skill is kept ready; Rock: a Rare Trainer card and an Iron Ball; Lockbox: the card Upgrade'); }
	{ const Q = fresh(); const n = all(Q).length; GK(Q, 'doubletake'); const n1 = all(Q).length; GK(Q, 'openvowels'); const n2 = all(Q).length; GK(Q, 'lastword'); const n3 = all(Q).length; const bag = Q.bag.length; GK(Q, 'crateofbombs'); A(n1 === n + 2 && n2 === n1 + 3 && n3 === n2 + 4 && all(Q).length === n3 + 1 && Q.bag.length === bag + 1, 'Double Take: 2 cards learned; Open Vowels: 3; Last Word: 4; Crate of Bombs: 1 and a berry'); }
	{ const Q = fresh(); const k = Q.relics.length, n = all(Q).length; GK(Q, 'crateofropes'); A(Q.relics.length === k + 3 && all(Q).length >= n + 1 && all(Q).length <= n + 2 + 5, 'Crate of Ropes: 2 more key items, and another plain Attack and plain Block card for a Pokemon', [Q.relics.length - k, all(Q).length - n]); }
	{ const Q = fresh(); const p = plainOf(Q), mh = Q.team.map((m) => m.maxHp); GK(Q, 'healingdraught'); A(plainOf(Q) <= p - 1 && Q.team.every((m, i) => m.maxHp === mh[i] - 6 && m.hp <= m.maxHp), 'Healing Draught: 2 plain cards become better moves, and each Pokemon loses 6 max HP', [p, plainOf(Q)]); }
	{ const Q = fresh(); GK(Q, 'longhand'); GK(Q, 'hearttonic'); GK(Q, 'emberidol'); GK(Q, 'plural'); GK(Q, 'openingline'); GK(Q, 'cloudinajar'); A(all(Q).some((id) => ['tr-helpingcheer', 'tr-helpingsignal', 'tr-helpinglift', 'tr-teamhuddle', 'tr-teamrally', 'sx-tagtackle', 'sx-passingball', 'tr-mirrorguard'].includes(id)) && cnt(Q, 'cu-guiltygrudge') === 1 && cnt(Q, 'sx-ancientfury') === 1 && cnt(Q, 'tr-brightflame') === 1 && cnt(Q, 'sx-piercingwhistle') === 1 && cnt(Q, 'tr-longrest') === 2, 'Long Hand: a card that helps team-mates; Heart Tonic: a berry and a Guilty Grudge; Ember Idol, Plural, Opening Line and Cloud In A Jar: the cards they name'); }
	{ const Q = fresh(); const u0 = ups(Q); GK(Q, 'lifeshard'); const u1 = ups(Q); GK(Q, 'bighand'); GK(Q, 'hardedges'); const plainUp = all(Q).filter((id) => /\+$/.test(id)).length; A(u1 === u0 + 2 && plainUp >= u1 && plainOf(Q) > 0 && all(Q).every((id) => { const c = CARD.get(id); return !(c.cost === 1 && (c.fx || []).length === 1 && (c.fx[0].op === 'block' || (c.fx[0].op === 'dmg' && c.kind === 'attack' && c.target === 'enemy' && !(c.fx[0].hits > 1))) && !/\+$/.test(id) && CARD.has(id + '+')); }), 'Life Shard: 2 plain cards upgraded; Big Hand and Hard Edges: every plain Attack and every plain Block card is upgraded', [u0, u1, plainUp]); }
	{ const Q = fresh(); const n = all(Q).length; GK(Q, 'extrapage'); GK(Q, 'pairswell'); A(all(Q).length === n + 1, 'Extra Page: a card becomes another move; Pairs Well: a second copy of a card'); }
	{ const Q = fresh(); for (const m of Q.team) while (m.deck.length < 9) m.deck.push(m.deck[0]); const n = all(Q).length; GK(Q, 'oldgear'); A(all(Q).length === n - 5 && Q.stash.length === 5, 'Old Gear: 5 cards are forgotten and kept aside'); }
	{ const Q = win(['oldgear'], (q) => { q.stash = [[0, 'tackle'], [0, 'tackle']]; }); A(Q.stash.length === 1 && Q.team[0].deck[Q.team[0].deck.length - 1] === 'tackle+', 'after a combat won, one of them comes back upgraded'); }
	{ const Q = fresh(); for (const m of Q.team) while (m.deck.length < 9) m.deck.push(m.deck[0]); for (const m of Q.team) m.hp = Math.min(m.hp, 20); const n = all(Q).length, hp = Q.team.map((m) => m.hp); GK(Q, 'bomb'); const n1 = all(Q).length; GK(Q, 'wingdust'); A(n1 === n - 2 && Q.team.every((m, i) => m.hp === Math.max(1, hp[i] - 16)) && all(Q).length === n1 - 3 + 1 && cnt(Q, 'cu-foolstrick') === 1, 'Bomb: 2 cards forgotten and 16 HP lost; Wing Dust: 3 forgotten and a Fool\'s Trick'); }
	{ const Q = fresh(); const mh = Q.team.map((m) => m.maxHp); GK(Q, 'antlercharm'); A(Q.team.every((m, i) => m.maxHp === mh[i] - 5) && cnt(Q, 'tr-legendcharm') === 3, 'Antler Charm: 5 max HP less for each Pokemon, and 3 Legend Charms'); }
	{ const Q = fresh(); const u0 = ups(Q); GK(Q, 'oncemore'); A(ups(Q) >= u0 + 1 && Q.team.flatMap((m) => m.bottled || []).some((id) => CARD.get(id).kind === 'attack'), 'Once More: Attacks are upgraded and one is kept ready'); }
	{ const Q = fresh(); Q.money = 77; GK(Q, 'lanternpendant'); GK(Q, 'springanklet'); GK(Q, 'reliccrown'); GK(Q, 'microwave'); A(Q.wings === 5 && Q.money === 0 && Q.rewardUp === 4 && Q.emptyChests === 1 && Q.gymBonus === 2, 'Lantern Pendant: 5 times off the path; Spring Anklet: all Poke Dollars lost, the next card reward upgraded; Relic Crown: the next 3, and an empty treasure; Microwave: 2 more key items from the next Gym'); }
	{ const Q = fresh(); const k = Q.relics.length; GK(Q, 'skyfeather'); const got = Q.relics[Q.relics.length - 1]; GK(Q, 'lowball'); A(Q.relics.length === k + 2 + 6 && KEY.get(got.id).tier === 'rare' && Q.wax.length === 5, 'Sky Feather: a random Rare key item; Lowball: 5 random key items'); }
	{ const Q = win(['lowball'], (q) => { q.relics.push(K('rescuescarf')); q.wax = ['rescuescarf']; q.waxWins = 2; }); A(!Q.relics.some((r) => r.id === 'rescuescarf') && Q.wax.length === 0, 'after every 3 combats won, the first of Lowball\'s key items left is lost'); }
	{ const A0 = win([]), B0 = win(['extraturn']); A(B0.pending.reward.cards.length === A0.pending.reward.cards.length + 2, 'Extra Turn: card rewards offer 2 more cards'); }
	{ const B0 = win(['washingmachine']), C0 = win([], (q) => { q.rewardUp = 1; }), D0 = win([]); const allUp = (Q) => Q.pending.reward.cards.every((c) => /\+$/.test(c.id) || !CARD.has(c.id + '+')); A(allUp(B0) && allUp(C0) && C0.rewardUp === 0 && !allUp(D0), 'Washing Machine: the cards of every card reward are upgraded; Spring Anklet\'s and Relic Crown\'s: of the next ones, counted down'); }
	{ const Q = win(['vinehook'], (q) => { q.fightWins = 2; q.fight.type = 'fight'; }), P = win(['vinehook'], (q) => { q.fight.type = 'fight'; }); A(ups(Q) === ups(P) + 1, 'Vine Hook: every 3rd fight won upgrades a random card'); }
	{ const Q = win(['rope'], (q) => { q.fight.type = 'elite'; }), P = win([], (q) => { q.fight.type = 'elite'; }); A(ups(Q) === ups(P) + 4, 'Rope: an elite beaten upgrades 4 random cards', [ups(Q), ups(P)]); }
	{ const Q = win([], (q) => { q.fight.type = 'gym'; q.gymBonus = 2; }), P = win([], (q) => { q.fight.type = 'gym'; }); A(Q.relics.length === P.relics.length + 2 && Q.gymBonus === 0, 'Microwave: the Gym beaten gives 2 more key items, once'); }
	{ let Q = win(['swiftboots'], (q) => { q.skips = 1; }); const k = Q.relics.length; Q = Run.actRun(Q, Run.legalRun(Q).find((a) => a.t === 'done')); let P = win(['swiftboots']); const k2 = P.relics.length; P = Run.actRun(P, Run.legalRun(P).find((a) => a.t === 'done')); A(Q.relics.length === k + 1 && P.relics.length === k2 && P.skips === 1, 'Swift Boots: every 2nd card reward left without a card taken gives a random key item'); }
	const until = (keys, test) => { for (const seed of [11, 12, 13, 14, 15, 16]) { let Q = Run.newRun({ seed, rev: Run.RUN_REV }); const r = lcg(seed); for (let n = 0; n < 900 && Q.phase !== 'won' && Q.phase !== 'lost'; n++) { const a = chooseRun(Q, Run.legalRun, r); const got = test(Q, a, keys); if (got) return got; Q = Run.actRun(Q, a); } } return null; };
	const rest = until(['springsoles', 'lawnmower'], (Q, a, keys) => { if (a.t !== 'heal') return null; const P = structuredClone(Q); P.relics.push(...keys.map(K)); for (const m of P.team) while (m.deck.length < 8) m.deck.push(m.deck[0]); const mh = P.team.map((m) => m.maxHp), n = P.team.reduce((x, m) => x + m.deck.length, 0); const N = Run.actRun(P, a); return [N.team.map((m, i) => m.maxHp - mh[i]).sort((x, y) => x - y), n - N.team.reduce((x, m) => x + m.deck.length, 0)]; });
	A(rest && rest[1] === 1 && rest[0][rest[0].length - 1] === 7 && rest[0].slice(0, -1).every((x) => x === 3), 'Spring Soles: a rest gives each Pokemon 3 max HP; Lawn Mower: one forgets a plain card and gains 4 more', rest);
	const shop = until(['dashboots'], (Q, a, keys) => { const P = structuredClone(Q); P.relics.push(...keys.map(K)); let N; try { N = Run.actRun(P, a); } catch (e) { return null; } return N.phase === 'shop' && Q.phase !== 'shop' ? [N.pending.shop.stock.length, N.pending.shop.stock.every((x) => x.sold), N.money === P.money] : null; });
	A(shop && shop[0] > 0 && shop[1] && shop[2], 'Dash Boots: coming to a Poke Mart gives you everything it sells, for nothing', shop);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
