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
//   node overworld/tests/pokespire_spire2_givers_test.mjs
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

// (THE GIVERS, rules 27: a suite of its own, so that none of the second set's three outgrows the gate's five minutes.)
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

// ================================================================= rules 27: GIVERS. Elites and Gym Leaders give the status cards; three events (and a fourth) give the quest cards
{
	const { FOE_CARDS } = await import('../../pokespire/js/spire2cards.js');
	const { chooseRun } = await import('../../pokespire/js/autoplay.js');
	const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	const given = new Set(FOE_CARDS.flatMap((c) => c.fx.filter((f) => f.op === 'addCard').map((f) => f.id)));
	const STATUS9 = ['st-crumblingrock', 'st-mindhaze', 'st-slackingyawn', 'st-wastingdrain', 'st-beckoningshadow', 'st-sandescape', 'st-sporeinfection', 'st-toxicsludge', 'st-witheringleaf'];
	A(FOE_CARDS.length === 9 && FOE_CARDS.every((c) => CARD.get(c.id) === c && c.r === 'S' && c.since === 27 && c.foeOnly && c.kind === 'skill' && c.target === 'enemy' && c.text.length > 8) && same([...given].sort(), STATUS9.slice().sort()), '9 enemy cards: each gives one of the 9 status cards that had no giver');
	A(cardPool({ rules: 27 }).every((id) => !/^fo-/.test(id)) && !SPIRE2_OFFERED.some((c) => /^fo-/.test(c.id)), 'an enemy card is never offered and never a "random card"');
	// (an enemy plays one: the status card is in YOUR pile)
	{ const S0 = newCombat({ seed: 7, kind: 'elite', rules: Run.RUN_REV, you: [{ ...makeYou('bulbasaur', 10, { deck: Array(10).fill('t:zero') }), ability: null }], foe: [{ ...makeFoe('snorlax', 10, 'elite', 5, { maxHp: 300 }), ability: null, deck: Array(8).fill('fo-sporeburst') }] });
		const S1 = end(S0); A(raw(S1).discard.filter((x) => x.id === 'st-sporeinfection').length + raw(S1).hand.filter((x) => x.id === 'st-sporeinfection').length + raw(S1).draw.filter((x) => x.id === 'st-sporeinfection').length === 2 && rawFoe(S1).hp === 300, 'an enemy that plays Spore Burst puts 2 Spore Infections in your piles'); }
	{ const S0 = newCombat({ seed: 7, kind: 'boss', rules: Run.RUN_REV, you: [{ ...makeYou('bulbasaur', 10, { deck: Array(10).fill('t:zero') }), ability: null }], foe: [{ ...makeFoe('snorlax', 10, 'boss', 5, { maxHp: 300 }), ability: null, deck: Array(8).fill('fo-sandpit') }] });
		const S1 = end(S0); A(me(S1).conds.hex === 5 && [...raw(S1).discard, ...raw(S1).hand, ...raw(S1).draw].some((x) => x.id === 'st-sandescape'), 'Sand Pit: 5 Hex on you, and a Sand Escape (which takes Hex off) in your piles'); }
	// (in a run: who holds one)
	const held = (rev, type) => { let Q = Run.newRun({ seed: 4242, rev }); const r = lcg(4242); for (let n = 0; n < 300 && !(Q.combat && Q.combat.phase === 'player'); n++) { if (Q.phase === 'map' && type) { const a = chooseRun(Q, Run.legalRun, r); const P = structuredClone(Q); let N = null; try { N = Run.actRun(P, a); } catch (e) { /* not this one */ } if (N && N.combat) { return N; } Q = Run.actRun(Q, a); continue; } Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); } return Q; };
	const foeCards = (Q) => Q.combat.units.filter((u) => u.side === 'foe').map((u) => [...u.draw, ...u.hand, ...u.discard].filter((x) => /^fo-/.test(x.id)).length);
	const fights = (rev) => { const out = { fight: [], elite: [], gym: [] }; for (const seed of [21, 22, 23, 24, 25, 26, 27, 28]) { let Q = Run.newRun({ seed, rev }); const r = lcg(seed); for (let n = 0; n < 1500 && Q.phase !== 'won' && Q.phase !== 'lost'; n++) { const was = Q.combat; Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); if (Q.combat && !was && out[Q.fight.type]) out[Q.fight.type].push(foeCards(Q)); if (Q.combat && Q.combat.phase === 'player' && !was) for (const u of Q.combat.units) if (u.side === 'foe') u.hp = 1; } } return out; };
	const f27 = fights(Run.RUN_REV), f26 = fights(26);
	A(f27.fight.length > 10 && f27.fight.every((x) => x.every((n) => n === 0)), `${f27.fight.length} ordinary fights: no enemy holds one`);
	A(f27.elite.length > 0 && f27.elite.every((x) => x[0] === 1 && x.slice(1).every((n) => n === 0)), `${f27.elite.length} elite fights: the leader holds exactly 1`, f27.elite.slice(0, 4));
	A(f27.gym.length > 0 && f27.gym.every((x) => x[0] === 2 && x.slice(1).every((n) => n === 0)), `${f27.gym.length} Gym fights: the Leader holds exactly 2`, f27.gym.slice(0, 4));
	A([...f26.fight, ...f26.elite, ...f26.gym].every((x) => x.every((n) => n === 0)) && f26.elite.length + f26.gym.length > 0, 'in runs of rules 26 no enemy holds one');
	// (the events)
	A(['nest', 'oldmap', 'lantern', 'divining'].every((e) => Run.EVENTS[e] && Run.EVENTS[e].since === 27 && Run.EVENTS[e].text.length > 20), 'four new events, from rules 27');
	const events = (rev) => { const got = {}; for (let i = 0; i < 40; i++) { let Q = Run.newRun({ seed: 7000 + i * 17, rev }); const r = lcg(7000 + i); for (let n = 0; n < 700 && Q.phase !== 'won' && Q.phase !== 'lost'; n++) { if (Q.phase === 'event' && Q.pending && Q.pending.event && !got[Q.pending.event]) got[Q.pending.event] = structuredClone(Q); if (Q.combat && Q.combat.phase === 'player') for (const u of Q.combat.units) if (u.side === 'foe') u.hp = 1; Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); } } return got; };
	const e27 = events(Run.RUN_REV), e26 = events(26);
	const QUEST = { nest: 'qu-flyingegg', oldmap: 'qu-hiddenmap', lantern: 'qu-lanternlight', divining: 'qu-hiddentreasure' };
	A(Object.keys(QUEST).every((e) => e27[e]) && !Object.keys(QUEST).some((e) => e26[e]), 'runs of these rules come to each of them; runs of rules 26 to none', Object.keys(e27));
	const took = Object.entries(QUEST).map(([e, card]) => { const Q = e27[e]; if (!Q) return false; const i = Q.pending.options.findIndex((o) => o.do === 'learn' && o.card === card); if (i < 0) return false; const m = Q.pending.options[i].m, n = Q.team[m].deck.length; const N = Run.actRun(Q, Run.legalRun(Q).find((a) => a.t === 'choose' && a.i === i)); return N.team[m].deck.length === n + 1 && N.team[m].deck[n] === card && Q.pending.options.some((o) => o.do === 'leave'); });
	A(took.every(Boolean), 'each offers its quest card to a Pokemon (Flying Egg, Hidden Map, Lantern Light, Hidden Treasure), or to leave it', took);
}
// ================================================================= rules 28: THE OWNER'S TUNING (2026-12-17, from the simulator's list). A nerf is +1 cost; a buff never lowers a cost.
{
	const { chooseRun } = await import('../../pokespire/js/autoplay.js');
	const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	const NERF = { 'sx-quellingblow': [0, 1], 'sx-shatteringpunch': [1, 2], 'sx-meteorrain': [1, 2], 'sx-shadowsnare': [1, 2], 'sx-brawlingpunch': [1, 2], 'sx-piercingwhistle': [2, 3] };
	A(Object.entries(NERF).every(([id, [was, now]]) => CARD.get(id).cost === now && CARD.get(id).old.cost === was && CARD.get(id + '+').cost === now), 'the six cards the owner chose cost 1 more: Quelling Blow 1, Shattering Punch 2, Meteor Rain 2, Shadow Snare 2, Brawling Punch 2, Piercing Whistle 3 (and so do their upgraded forms)');
	A(SPIRE2_CARDS.filter((c) => c.old).length === 10 && SPIRE2_CARDS.filter((c) => c.old && c.old.cost != null).every((c) => c.cost === c.old.cost + 1) && SPIRE2_CARDS.filter((c) => c.old && c.old.cost == null).every((c) => c.old.fx && c.old.text && c.text !== c.old.text), 'ten cards are tuned and no more: six cost exactly 1 more, four have bigger numbers at the same cost');
	// (the cards are put into the hand under their own ids: the copies withHand makes have ids of their own, which no rules know)
	const costAt = (id, rules) => { const Q = fight(Array(10).fill('t:zero'), { rules }); raw(Q).hand.push({ k: 9995, id }); return me(Q).hand.find((c) => c.id === id).cost; };
	A(Object.entries(NERF).every(([id, [was, now]]) => costAt(id, 27) === was && costAt(id, 28) === now), 'in a fight of rules 27 each costs what it did; in a fight of rules 28, 1 more', Object.entries(NERF).map(([id]) => [id, costAt(id, 27), costAt(id, 28)]));
	const hit = (id, rules, o = {}) => { let Q = fight(Array(10).fill('t:zero'), { rules, ...o }); raw(Q).energy = 20; raw(Q).hand.push({ k: 9996, id }); const h = foe(Q).hp, b = me(Q).block; Q = playId(Q, new RegExp('^' + id + '$')); return [h - foe(Q).hp, me(Q).block - b]; };
	A(hit('sx-heavystomp', 27)[0] === 12 && hit('sx-heavystomp', 28)[0] === 16, 'Heavy Stomp: 12 damage under rules 27, 16 under rules 28');
	A(hit('sx-pinpointneedle', 27)[0] === 15 && hit('sx-pinpointneedle', 28)[0] === 20, 'Pinpoint Needle: 15, then 20');
	A(hit('sx-trippingkick', 27)[0] === 15 && hit('sx-trippingkick', 28)[0] === 27, 'Tripping Kick: 10, then 18 (a Fighting attack on a Normal-type: 15, then 27)');
	A(hit('tr-whippedputty', 27)[1] === 6 && hit('tr-whippedputty', 28)[1] === 10, 'Whipped Putty: 6 Block, then 10');
	{ const up = (rules) => { let Q = withHand(['t:energy'], 't:zero', { rules }); Q = PL(Q, 't:energy'); raw(Q).hand.push({ k: 9990, id: 'sx-trippingkick+' }, { k: 9991, id: 'sx-heavystomp+' }); const h = foe(Q).hp; Q = playId(Q, /^sx-trippingkick\+$/); const a = h - foe(Q).hp; Q = playId(Q, /^sx-heavystomp\+$/); return [a, h - a - foe(Q).hp]; };
		const u27 = up(27), u28 = up(28); A(u27[0] === 21 && u28[0] === 33 && u28[1] > u27[1] && ['sx-heavystomp', 'tr-whippedputty', 'sx-pinpointneedle', 'sx-trippingkick'].every((id) => CARD.get(id + '+').cost === CARD.get(id).cost), 'their upgraded forms follow: Tripping Kick+ 14 then 22 (21, then 33), Heavy Stomp+ more than it was; a buff changes no cost', [u27, u28]); }
	// (the three key items)
	A(['olivecharm', 'polkadotbow', 'openingshot'].every((id) => KEY.get(id).old && KEY.get(id).old.text !== KEY.get(id).text) && SPIRE2_KEYS.filter((k) => k.old).length === 3, 'three key items are tuned and no more: Olive Charm, Polkadot Bow, Opening Shot');
	const first = (rev, keys) => { let Q = Run.newRun({ seed: 4242, rev }); const r = lcg(4242); Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); Q.relics.push(...keys.map((id) => ({ kind: 'key', id }))); for (let n = 0; n < 300 && !(Q.combat && Q.combat.phase === 'player'); n++) Q = Run.actRun(Q, chooseRun(Q, Run.legalRun, r)); return Q; };
	{ const a = first(27, ['olivecharm', 'polkadotbow']).combat.units.find((u) => u.side === 'you'), b = first(28, ['olivecharm', 'polkadotbow']).combat.units.find((u) => u.side === 'you');
		A(a.block === 7 && a.c.doll === 7 && b.block === 4 && b.c.doll === 6, 'in a run of rules 27 Olive Charm gives 7 Block and Polkadot Bow Stitches 5 and 2; in a run of rules 28, 4 Block and 5 and 1', [a.block, a.c.doll, b.block, b.c.doll]); }
	{ let Q = first(28, ['openingshot']); const u = () => Q.combat.units.find((x) => x.side === 'you'); const c1 = u().hand[u().hand.length - 1].cc; for (const x of Q.combat.units) if (x.side === 'foe') { x.hp = x.maxHp = 9999; } Q = Run.actRun(Q, { t: 'fight', a: { t: 'end' } }); const last = u().hand[u().hand.length - 1];
		let P = first(27, ['openingshot']); for (const x of P.combat.units) if (x.side === 'foe') { x.hp = x.maxHp = 9999; } P = Run.actRun(P, { t: 'fight', a: { t: 'end' } }); const old = P.combat.units.find((x) => x.side === 'you'); const lastOld = old.hand[old.hand.length - 1];
		A(c1 === 0 && CARD.get(last.id).kind === 'attack' && last.cc == null && lastOld.cc === 0, 'Opening Shot: its Attack is free on the first turn only (in a run of rules 27: every turn)', [c1, last.cc, lastOld.cc]); }
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules27_records.json'), 'utf8'));
	const mine = [...CARD.entries()].filter(([k]) => /^(t:|h:|h\d+:)/.test(k)); for (const [k] of mine) CARD.delete(k);
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); return !(o && o.done && o.n === Rec.count(r.acts) && o.R.rev === 27 && same(digest(o.R), r.end)); });
	for (const [k, v] of mine) CARD.set(k, v);
	A(Run.RUN_REV >= 28 && OLD.length === 8 && OLD.every((r) => Rec.rulesOf(r.acts) === 27) && bad.length === 0, 'the eight runs recorded under rules 27 play to the very same end', bad.map((r) => r.seed));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
