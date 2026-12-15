// Pokespire, S4: THE ENGINE'S MISSING WORDS (Plans/POKESPIRE_SPIRE_PLAN.md). The fight engine learns what the cards and
// relics of S5 and S6 need. No card of the game uses any of it yet, so:
//   - the runs recorded under rules 2, 3 and 4 before this change still play to the very same end;
// and, with cards made for this test only:
//   - ethereal, innate, X cost, unplayable; what a card does from the hand (curses); a limit on cards a turn;
//   - cards that make cards, into the hand or a pile, for yourself or for an enemy's target;
//   - the player PICKS cards in the middle of a card (discard, Exhaust, look at the deck, upgrade, take one of three),
//     the card waits and then goes on; an enemy, or anything that cannot ask, picks for itself;
//   - charges (Electric, Ice, Dark, Psychic) and stances (calm, rage, peak), the next card twice, Block kept, more energy.
// Node only (the page's part is in pokespire_wordsui_test.mjs).
//
//   node overworld/tests/pokespire_words_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { CARD, newCombat, act, legal, view, cardPool, SLOTS, CHARGE, TRIGGERS, IFS } from '../../pokespire/js/combat.js';
import { makeYou, makeFoe } from '../../pokespire/js/monsters.js';
import { chooseRun, playOut } from '../../pokespire/js/autoplay.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });
const throws = (fn) => { try { fn(); return false; } catch { return true; } };

// ================================================================= nothing that was possible before goes differently
for (const rules of [2, 3, 4]) {
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, `pokespire_rules${rules}_records.json`), 'utf8'));
	const bad = OLD.filter((r) => { const out = Rec.replay(r.seed, r.campaign, r.acts); return !(out && out.done && out.n === Rec.count(r.acts) && out.R.rev === rules && same(digest(out.R), r.end)); });
	A(OLD.length === 6 && bad.length === 0, `the six runs recorded under rules ${rules} still play to the very same end`, bad.map((r) => r.seed));
}
A([...CARD.values()].filter((c) => c.set !== 'spire').every((c) => !c.ethereal && !c.innate && c.cost !== 'X' && !c.unplayable && !c.hooks && c.kind !== 'curse' && c.kind !== 'status'), 'no move of the game itself uses the new words (only the Spire set does, from rules 5)');

// ================================================================= cards made for this test
const T = (id, o) => CARD.set(id, { id, name: id, type: 'Normal', kind: 'skill', cost: 1, target: 'self', fx: [], cat: 'Status', tags: [], text: id, ...o });
T('t:hit', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'dmg', n: 6 }] });
T('t:block', { fx: [{ op: 'block', n: 5 }] });
T('t:ether', { ethereal: true, fx: [{ op: 'block', n: 3 }] });
T('t:innate', { innate: true });
T('t:x', { kind: 'attack', target: 'enemy', cat: 'Physical', cost: 'X', fx: [{ op: 'x', fx: [{ op: 'dmg', n: 5 }] }] });
T('t:x1', { cost: 'X', fx: [{ op: 'x', plus: 1, fx: [{ op: 'block', n: 2 }] }] });
T('t:wound', { kind: 'status', unplayable: true });
T('t:burn', { kind: 'status', unplayable: true, hooks: { turnEnd: [{ op: 'loseHp', n: 2 }] } });
T('t:void', { kind: 'status', unplayable: true, ethereal: true, hooks: { drawn: [{ op: 'energy', n: -1 }] } });
T('t:pain', { kind: 'curse', unplayable: true, hooks: { cardPlayed: [{ op: 'loseHp', n: 1 }] } });
T('t:three', { kind: 'curse', unplayable: true, hooks: { limit: 3 } });
T('t:reflex', { unplayable: true, hooks: { discarded: [{ op: 'draw', n: 2 }] } });
T('t:ash', { unplayable: true, hooks: { exhausted: [{ op: 'block', n: 4 }] } });
T('t:zero', { cost: 0 });
T('t:make', { cost: 0, fx: [{ op: 'addCard', id: 't:wound', to: 'hand' }, { op: 'addCard', id: 't:hit', to: 'drawTop' }, { op: 'addCard', id: 't:block', to: 'discard', n: 2 }, { op: 'addCard', id: 't:ether', to: 'draw' }] });
T('t:free', { cost: 0, fx: [{ op: 'addCard', id: 'thunderbolt', to: 'hand', cc: 0 }] });
T('t:rand', { cost: 0, fx: [{ op: 'addCard', pool: { kind: 'attack', type: 'Fire', cost: 2 }, to: 'hand', n: 2 }] });
T('t:slime', { kind: 'attack', target: 'enemy', cat: 'Physical', fx: [{ op: 'addCard', id: 't:wound', who: 'target', to: 'discard', n: 2 }] });
T('t:surv', { cost: 0, fx: [{ op: 'block', n: 8 }, { op: 'choose', from: 'hand', n: 1, then: 'discard' }, { op: 'draw', n: 1 }] });
T('t:two', { cost: 0, fx: [{ op: 'choose', from: 'hand', n: 1, then: 'exhaust', per: [{ op: 'block', n: 7 }] }, { op: 'choose', from: 'hand', n: 1, then: 'discard' }, { op: 'block', n: 1 }] });
T('t:scry', { cost: 0, fx: [{ op: 'choose', from: 'draw', look: 3, n: 3, upTo: true, then: 'discard' }] });
T('t:arm', { cost: 0, fx: [{ op: 'choose', from: 'hand', n: 1, then: 'upgrade', filter: { canUp: true } }] });
T('t:armall', { cost: 0, fx: [{ op: 'choose', from: 'hand', all: true, then: 'upgrade' }] });
T('t:head', { cost: 0, fx: [{ op: 'choose', from: 'discard', n: 1, then: 'drawTop' }] });
T('t:wild', { cost: 0, fx: [{ op: 'choose', from: 'hand', n: 2, random: true, then: 'discard' }] });
T('t:wind', { cost: 0, fx: [{ op: 'choose', from: 'hand', all: true, then: 'exhaust', filter: { notKind: 'attack' }, per: [{ op: 'block', n: 5 }] }] });
T('t:disc', { cost: 0, fx: [{ op: 'discover', n: 3, pool: { kind: 'attack', type: 'Water' }, cc: 0 }] });
T('t:deep', { cost: 0, fx: [{ op: 'x', plus: 1, fx: [{ op: 'choose', from: 'hand', n: 1, then: 'discard' }] }, { op: 'energy', n: 1 }] });
for (const t of ['Electric', 'Ice', 'Dark', 'Psychic']) T('t:ch' + t, { cost: 0, fx: [{ op: 'channel', type: t }] });
T('t:evoke', { cost: 0, fx: [{ op: 'evoke', n: 1 }] });
T('t:evokeall', { cost: 0, fx: [{ op: 'evoke', all: true }] });
T('t:surge', { cost: 0, fx: [{ op: 'gain', cond: 'surge', n: 2 }] });
T('t:slot', { cost: 0, fx: [{ op: 'slots', n: -2 }] });
for (const s of ['calm', 'rage', 'peak']) T('t:' + s, { cost: 0, fx: [{ op: 'stance', to: s }] });
T('t:leave', { cost: 0, fx: [{ op: 'stance', to: null }] });
T('t:mantra', { cost: 0, fx: [{ op: 'mantra', n: 5 }] });
T('t:ifrage', { cost: 0, fx: [{ op: 'block', n: 9, if: { stance: 'rage' } }, { op: 'block', n: 1, if: { stance: 'none' } }] });
T('t:dbl', { cost: 0, fx: [{ op: 'gain', cond: 'doubleAttack', n: 1 }] });
T('t:dbls', { cost: 0, fx: [{ op: 'gain', cond: 'doubleSkill', n: 1 }] });
T('t:combo', { cost: 0, fx: [{ op: 'block', n: 4, if: { playedAtLeast: 3 } }, { op: 'block', n: 2, if: { lastKind: 'attack' } }] });

/** A fight of one Bulbasaur (level 10, the deck given) against sturdy enemies that only do `foeCard`. */
const fight = (deck, o = {}) => newCombat({ seed: o.seed || 7, kind: 'normal', you: [{ ...makeYou('bulbasaur', 10, { deck }), relics: o.relics || [] }], foe: [...Array(o.foes || 1)].map((_, i) => ({ ...makeFoe('snorlax', 10, 'normal', 5 + i, { maxHp: o.foeHp || 300 }), ability: null, deck: Array(8).fill(o.foeCard || 't:zero') })) });
const me = (S) => view(S).units.find((u) => u.side === 'you'), foe = (S, i = 0) => view(S).units.filter((u) => u.side === 'foe')[i];
const raw = (S) => S.units.find((u) => u.side === 'you');
const play = (S, id, tgt) => { const h = me(S).hand.find((c) => c.id === id); if (!h) throw new Error('not in hand: ' + id); const a = legal(S).find((x) => x.t === 'play' && x.h === h.h && (!tgt || x.tgt === tgt)); if (!a) throw new Error('cannot play ' + id + ': ' + h.why); return act(S, a); };
const end = (S) => act(S, { t: 'end' });
const pickK = (S, k) => act(S, legal(S).find((a) => a.t === 'pick' && a.k === k));
/** A fight whose first hand is exactly these cards (innate copies of them), over a deck of filler. */
const withHand = (ids, filler = 't:block', o = {}) => { const made = ids.map((id, i) => { const key = 'h' + i + ':' + id; CARD.set(key, { ...CARD.get(id), id: key, innate: true }); return key; }); return fight([...made, ...Array(o.fill == null ? 8 : o.fill).fill(filler)], o); };
const idOf = (S, name) => me(S).hand.find((c) => c.id.replace(/^h\d+:/, '') === name).id;
const P = (S, name, tgt) => play(S, idOf(S, name), tgt);
const kOf = (S, re) => me(S).hand.find((c) => re.test(c.id)).k;

// ---- ethereal
{
	let S = fight(Array(10).fill('t:ether'));
	S = play(S, 't:ether');
	A(raw(S).discard.length === 1 && raw(S).exhaust.length === 0, 'an ethereal card that is played goes to the discard pile like any other');
	S = end(S);
	A(raw(S).exhaust.length === 4 && raw(S).discard.length + raw(S).hand.length + raw(S).draw.length === 6, 'ethereal: the four left in the hand at the end of the turn are Exhausted, not discarded', [raw(S).exhaust.length, raw(S).discard.length]);
	let N = fight(Array(10).fill('t:block')); N = end(N);
	A(raw(N).exhaust.length === 0, 'a card that is not ethereal is not Exhausted, as before');
}
// ---- innate
{
	const firsts = [...Array(20)].map((_, i) => me(fight([...Array(11).fill('t:block'), 't:innate'], { seed: i + 1 })).hand.some((c) => c.id === 't:innate'));
	CARD.get('t:innate').innate = false;
	const without = [...Array(20)].map((_, i) => me(fight([...Array(11).fill('t:block'), 't:innate'], { seed: i + 1 })).hand.some((c) => c.id === 't:innate'));
	CARD.get('t:innate').innate = true;
	A(firsts.every(Boolean) && !without.every(Boolean), 'innate: the card is in the first hand in every one of 20 fights (without the word, in some only)', without.filter(Boolean).length);
}
// ---- X cost
{
	let S = withHand(['t:x', 't:x1', 't:zero']);
	const h = me(S).hand.find((c) => /t:x$/.test(c.id)), hp0 = foe(S).hp;
	A(h.cost === 3 && h.x === true && !h.why, 'X: the card costs all the energy there is, and the page is told it is an X card');
	S = P(S, 't:x', foe(S).uid);
	A(me(S).energy === 0 && hp0 - foe(S).hp === 15, 'played with 3 energy its effect happens 3 times (3 hits of 5), and no energy is left', [me(S).energy, hp0 - foe(S).hp]);
	const b0 = me(S).block; S = P(S, 't:x1');
	A(me(S).block - b0 === 2 && me(S).energy === 0, 'with no energy an X card can still be played: "X + 1" happens once', me(S).block - b0);
}
// ---- unplayable, and what a card does from the hand
{
	let S = withHand(['t:wound', 't:burn', 't:burn', 't:zero', 't:hit']);
	const w = me(S).hand.find((c) => /t:wound/.test(c.id));
	A(w.why === 'unplayable' && !legal(S).some((a) => a.t === 'play' && a.h === w.h) && throws(() => act(S, { t: 'play', u: me(S).uid, h: w.h })), 'unplayable: the card can\'t be played, and says why');
	const hp0 = me(S).hp; S = end(S);
	A(hp0 - me(S).hp === 4, 'a card that burns from the hand: 2 HP for each copy held at the end of the turn', hp0 - me(S).hp);
	let V = withHand(['t:void', 't:zero'], 't:block', { fill: 3 });
	A(me(V).energy === 2 && me(V).hand.length === 5, 'a card that costs energy when it is drawn: 2 energy that turn', me(V).energy);
	V = end(V);
	A(raw(V).exhaust.some((x) => /t:void/.test(x.id)), 'and, being ethereal, it is gone at the end of the turn');
	let Q = withHand(['t:pain', 't:zero', 't:zero']);
	const q0 = me(Q).hp; Q = P(Q, 't:zero'); Q = P(Q, 't:zero');
	A(q0 - me(Q).hp === 2, 'a curse that hurts whenever another card is played: 1 HP a card', q0 - me(Q).hp);
	let L = withHand(['t:three', 't:zero', 't:zero', 't:zero', 't:zero']);
	L = P(L, 't:zero'); L = P(L, 't:zero'); L = P(L, 't:zero');
	const left = me(L).hand.find((c) => /t:zero/.test(c.id));
	A(left.why === 'no more cards this turn' && !legal(L).some((a) => a.t === 'play'), 'a curse that allows 3 cards a turn: the fourth can\'t be played', left.why);
	// an enemy whose deck is unplayable cards does nothing, and the fight goes on
	let E = fight(Array(10).fill('t:block'), { foeCard: 't:wound' }); E = end(E); E = end(E);
	A(E.phase === 'player' && foe(E).intent === null, 'an enemy that holds only unplayable cards plans nothing, and the fight goes on');
}
// ---- cards that make cards
{
	let S = withHand(['t:make', 't:free', 't:rand']);
	const d0 = raw(S).draw.length;
	S = P(S, 't:make');
	const r = raw(S);
	A(r.hand.some((x) => x.id === 't:wound') && r.draw.some((x) => x.id === 't:hit') && r.draw.some((x) => x.id === 't:ether') && r.draw.length === d0 + 2 && r.discard.filter((x) => x.id === 't:block').length === 2, 'a card makes cards: one into the hand, one on top of the deck, one somewhere in it, two into the discard pile', { hand: r.hand.map((x) => x.id), top: r.draw[0].id });
	const all = [...r.hand, ...r.draw, ...r.discard];
	A(new Set(all.map((x) => x.k)).size === all.length, 'each new card is its own card (no two share a number)');
	S = P(S, 't:free');
	const tb = me(S).hand.find((c) => c.id === 'thunderbolt');
	A(tb && tb.cost === 0, 'a card made "free this turn" costs 0', tb);
	S = P(S, 't:rand');
	const fire2 = me(S).hand.filter((c) => { const k = CARD.get(c.id); return k.type === 'Fire' && k.kind === 'attack' && k.cost === 2 && !k.up; });
	A(fire2.length === 2, 'a card makes two RANDOM cards of a kind asked for (Fire attacks that cost 2), never an upgraded one', me(S).hand.map((c) => c.id));
	S = end(S);
	const kept = [...raw(S).hand, ...raw(S).draw, ...raw(S).discard].find((x) => x.id === 'thunderbolt');
	A(kept && kept.cc == null, '"free this turn" ends with the turn');
	A(cardPool({ kind: 'attack', type: 'Fire', cost: 2 }).length > 5 && cardPool({}).every((id) => !CARD.get(id).up && CARD.get(id).kind !== 'status' && CARD.get(id).kind !== 'curse' && !CARD.get(id).unplayable) && same(cardPool({ type: 'Water' }), cardPool({ type: 'Water' })), 'the cards an effect may make at random leave out upgraded forms, curses, statuses and unplayable cards');
	let E = fight(Array(10).fill('t:block'), { foeCard: 't:slime' });
	E = end(E);
	const mine = raw(E);
	A([...mine.discard, ...mine.hand, ...mine.draw].filter((x) => x.id === 't:wound').length === 2, 'an enemy\'s card puts 2 status cards into its target\'s piles');
}
// ---- the player picks
{
	let S = withHand(['t:surv', 't:reflex', 't:hit', 't:zero', 't:block']);
	const d0 = raw(S).draw.length;
	S = P(S, 't:surv');
	const pv = view(S).pending, L = legal(S);
	A(me(S).block === 8 && pv && pv.kind === 'choose' && pv.title === 'Discard 1 card' && pv.cards.length === 4 && pv.need === 1 && !pv.upTo && L.length === 4 && L.every((a) => a.t === 'pick') && raw(S).draw.length === d0, 'a card that says "discard a card" does its first part, then WAITS: the only moves are to pick one of the 4 other cards', { pv, L });
	A(me(S).hand.every((c) => c.why === 'pick a card first') && throws(() => act(S, { t: 'end' })) && throws(() => act(S, { t: 'pick', u: 'y0', k: 99999 })) && throws(() => act(S, { t: 'done' })), 'while it waits no card can be played, the turn can\'t be ended, and "done" is not an answer when a card must be picked');
	S = pickK(S, kOf(S, /t:reflex/));
	const r = raw(S);
	A(!view(S).pending && r.discard.some((x) => /t:reflex/.test(x.id)) && r.discard.some((x) => /t:surv/.test(x.id)) && r.hand.length === 3 + 2 + 1 && r.t.discarded === 1, 'picked, that card is discarded (what it does when discarded happens: draw 2), then the rest of the card (draw 1), and the card goes to its pile', { hand: r.hand.length, discard: r.discard.map((x) => x.id) });
	A(legal(S).some((a) => a.t === 'end'), 'and the turn goes on');
	// two questions in one card, and effects for each card chosen
	let W = withHand(['t:two', 't:ash', 't:zero', 't:hit']);
	W = P(W, 't:two');
	A(view(W).pending.title === 'Exhaust 1 card', 'a card with two questions asks the first');
	W = pickK(W, kOf(W, /t:ash/));
	A(view(W).pending && view(W).pending.title === 'Discard 1 card' && me(W).block === 7 + 4 && raw(W).exhaust.some((x) => /t:ash/.test(x.id)), 'then, the first answered (Exhausted: its Block for the card, and what the card does when Exhausted), the second', me(W).block);
	W = pickK(W, kOf(W, /t:zero/));
	A(!view(W).pending && me(W).block === 12 && raw(W).discard.some((x) => /t:two/.test(x.id)), 'and then finishes');
	// when there is nothing to choose between, nothing is asked
	let O = withHand(['t:surv', 't:zero'], 't:block', { fill: 0 });
	O = P(O, 't:surv');
	A(!view(O).pending && raw(O).t.discarded === 1, 'with only one card to pick, it is taken without asking');
	let Z = withHand(['t:surv'], 't:block', { fill: 0 });
	Z = P(Z, 't:surv');
	A(!view(Z).pending && me(Z).block === 8, 'with none, the card simply goes on');
	// looking at the top of the deck
	let Y = withHand(['t:scry'], 't:hit', { fill: 8 });
	const top = raw(Y).draw.slice(0, 3).map((x) => x.k);
	Y = P(Y, 't:scry');
	const py = view(Y).pending;
	A(py && py.upTo && same(py.cards.map((c) => c.k), top) && legal(Y).some((a) => a.t === 'done') && py.title === 'Discard up to 3 cards', 'looking at the top 3 of the deck: any of them may be discarded, or none', py);
	Y = pickK(Y, top[1]);
	A(view(Y).pending && view(Y).pending.cards.find((c) => c.k === top[1]).picked, 'one picked, it still waits for more or for "done"');
	Y = act(Y, { t: 'done' });
	A(!view(Y).pending && raw(Y).discard.some((x) => x.k === top[1]) && raw(Y).draw[0].k === top[0] && raw(Y).draw[1].k === top[2], 'done: that one is in the discard pile, the other two stay on top in their order');
	// upgrading for the fight, taking a card back, random picks, all of a kind
	let U = withHand(['t:arm', 't:armall'], 'tackle', { fill: 8 });
	U = P(U, 't:arm');
	const pu = view(U).pending;
	A(pu && pu.cards.length === 3 && pu.cards.every((c) => c.id === 'tackle'), 'only cards that CAN be upgraded are offered (the three Tackles, not the card beside them)', pu && pu.cards);
	U = pickK(U, pu.cards[1].k);
	A(!view(U).pending && me(U).hand.filter((c) => c.id === 'tackle+').length === 1 && me(U).hand.find((c) => c.id === 'tackle+').k === pu.cards[1].k, 'the one picked is upgraded for this fight', me(U).hand.map((c) => c.id));
	U = P(U, 't:armall');
	A(!view(U).pending && me(U).hand.filter((c) => c.id === 'tackle+').length === 3, '"upgrade every card in the hand" asks nothing', me(U).hand.map((c) => c.id));
	let H = withHand(['t:zero', 't:head', 't:hit']);
	H = P(H, 't:zero'); H = P(H, 't:hit', foe(H).uid); H = P(H, 't:head');
	const want = raw(H).discard.find((x) => /t:hit/.test(x.id)).k;
	H = pickK(H, want);
	A(raw(H).draw[0].k === want, 'a card from the discard pile is put on top of the deck');
	let R1 = withHand(['t:wild', 't:zero', 't:hit', 't:block']);
	R1 = P(R1, 't:wild');
	A(!view(R1).pending && raw(R1).t.discarded === 2, 'a RANDOM discard asks nothing');
	let W2 = withHand(['t:wind', 't:zero', 't:hit', 't:block', 't:hit']);
	W2 = P(W2, 't:wind');
	A(!view(W2).pending && me(W2).block === 10 && me(W2).hand.length === 2 && raw(W2).exhaust.length === 2, '"Exhaust every card that is not an attack, Block for each" asks nothing', [me(W2).block, me(W2).hand.length]);
	let D = withHand(['t:deep', 't:zero', 't:hit', 't:block']);
	D = P(D, 't:deep');
	A(!view(D).pending && raw(D).t.discarded === 1, 'a pick inside a repeated effect picks for itself (only a card\'s own list can wait)');
	// one of three
	let G = withHand(['t:disc']);
	G = P(G, 't:disc');
	const pg = view(G).pending;
	A(pg && pg.kind === 'discover' && pg.cards.length === 3 && new Set(pg.cards.map((c) => c.id)).size === 3 && pg.cards.every((c) => CARD.get(c.id).type === 'Water' && CARD.get(c.id).kind === 'attack'), 'one of three: three different cards of the kind asked for are offered', pg);
	const wantId = pg.cards[2].id; G = pickK(G, 2);
	const got = me(G).hand.find((c) => c.id === wantId);
	A(got && got.cost === 0 && !view(G).pending, 'the one picked comes to the hand, free this turn');
}
// ---- a whole run with such cards in the deck: the plain player answers, and the recorded actions play again
{
	let R = Run.newRun({ seed: 21 }); const r = lcg(3); let acts = '', n = 0, asked = 0;
	const stepR = () => { const a = chooseRun(R, Run.legalRun, r); acts += Rec.encode(R, a); R = Run.actRun(R, a); n++; };
	while (R.phase !== 'map' && n < 50) stepR();
	R.team[0].deck = [...R.team[0].deck.slice(0, 4), 't:surv', 't:surv', 't:two', 't:scry', 't:disc', 't:chElectric'];
	const start = JSON.parse(JSON.stringify(R)), from = acts.length;
	while (R.phase !== 'won' && R.phase !== 'lost' && n < 500) { if (R.combat && R.combat.pending) asked++; stepR(); }
	let R2 = start; const body = acts.slice(from); for (let k = 0; k + 2 <= body.length; k += 2) R2 = Run.actRun(R2, Rec.decode(R2, body.slice(k, k + 2)));
	A(asked >= 3 && same(digest(R2), digest(R)), `in a run the plain player answers each question (${asked} of them), and the recorded actions play again to the same place`, asked);
}
// ---- charges
{
	let S = withHand(['t:chElectric', 't:chIce', 't:chDark', 't:chPsychic', 't:evoke'], 't:zero');
	A(me(S).slots === SLOTS && SLOTS === 3 && me(S).charges.length === 0, 'a Pokemon can hold 3 charges');
	const hp0 = foe(S).hp; S = P(S, 't:chElectric'); S = P(S, 't:chIce'); S = P(S, 't:chDark');
	A(same(me(S).charges, [{ t: 'Electric', v: 0 }, { t: 'Ice', v: 0 }, { t: 'Dark', v: 6 }]) && foe(S).hp === hp0 && me(S).block === 0, 'three are channelled; they do nothing yet', me(S).charges);
	S = end(S);
	A(hp0 - foe(S).hp === CHARGE.Electric.passive && me(S).charges[2].v === 12, 'at the end of the turn each acts: Electric hits an enemy for 3, Dark grows by 6', [hp0 - foe(S).hp, me(S).charges]);
	// a fourth pushes the first out, which bursts
	let X = withHand(['t:chElectric', 't:chIce', 't:chDark', 't:chPsychic', 't:evoke'], 't:zero');
	X = P(X, 't:chElectric'); X = P(X, 't:chIce'); X = P(X, 't:chDark');
	const x0 = foe(X).hp; X = P(X, 't:chPsychic');
	A(x0 - foe(X).hp === CHARGE.Electric.evoke && same(me(X).charges.map((c) => c.t), ['Ice', 'Dark', 'Psychic']), 'a fourth pushes the first out, and it bursts: Electric for 8', [x0 - foe(X).hp, me(X).charges]);
	const xb = me(X).block; X = P(X, 't:evoke');
	A(me(X).block - xb === CHARGE.Ice.evoke && me(X).charges.length === 2, 'evoked, Ice gives 5 Block and is gone');
	X = end(X);
	A(me(X).energy === 4, 'Psychic gives 1 energy at the start of each turn', me(X).energy);
	// Dark hits the weakest enemy for all it stored; a surge makes every charge stronger
	let K = withHand(['t:chDark', 't:evoke', 't:surge', 't:chElectric', 't:evokeall'], 't:zero', { foes: 2 });
	K.units.find((u) => u.uid === 'f1').hp = 100;
	K = P(K, 't:chDark'); K = P(K, 't:evoke');
	A(foe(K, 1).hp === 94 && foe(K, 0).hp === 300, 'Dark, evoked, hits the enemy with the least HP for what it stored', [foe(K, 0).hp, foe(K, 1).hp]);
	K = P(K, 't:surge'); K = P(K, 't:chElectric');
	const k0 = foe(K, 0).hp + foe(K, 1).hp; K = P(K, 't:evokeall');
	A(k0 - foe(K, 0).hp - foe(K, 1).hp === CHARGE.Electric.evoke + 2 && me(K).charges.length === 0, 'with a surge of 2 every charge does 2 more; "evoke all" empties the slots', k0 - foe(K, 0).hp - foe(K, 1).hp);
	let Sl = withHand(['t:slot', 't:chIce', 't:chIce'], 't:zero'); Sl = P(Sl, 't:slot'); Sl = P(Sl, 't:chIce'); const sb = me(Sl).block; Sl = P(Sl, 't:chIce');
	A(me(Sl).slots === 1 && me(Sl).charges.length === 1 && me(Sl).block - sb === CHARGE.Ice.evoke, 'with fewer slots a charge is pushed out sooner');
	let I = withHand(['t:chIce'], 't:zero', { foeCard: 't:hit' }); I = P(I, 't:chIce');
	const plain = (() => { let N = withHand(['t:zero'], 't:zero', { foeCard: 't:hit' }); const h = me(N).hp; N = end(N); return h - me(N).hp; })();
	const ih = me(I).hp; I = end(I);
	A(plain > 2 && ih - me(I).hp === plain - CHARGE.Ice.passive, `Ice gives its 2 Block at the end of the turn, in time for the enemy's attack (${plain} > ${plain - 2})`, [plain, ih - me(I).hp]);
}
// ---- stances
{
	const hit = (S) => { const h0 = foe(S).hp; const N = P(S, 't:hit', foe(S).uid); return h0 - foe(N).hp; };
	const base = hit(withHand(['t:hit']));
	let S = withHand(['t:rage', 't:hit', 't:ifrage', 't:leave', 't:calm']);
	S = P(S, 't:rage');
	A(me(S).stance === 'rage' && hit(S) === base * 2, `rage: attacks deal double (${base} > ${base * 2})`, [me(S).stance, hit(S)]);
	S = P(S, 't:ifrage');
	A(me(S).block === 9, 'a card can ask which stance its Pokemon is in');
	let T1 = fight(Array(10).fill('t:zero'), { foeCard: 't:hit' }), T2 = withHand(['t:rage'], 't:zero', { foeCard: 't:hit' });
	const h1 = me(T1).hp; T1 = end(T1); const took = h1 - me(T1).hp;
	T2 = P(T2, 't:rage'); const h2 = me(T2).hp; T2 = end(T2);
	A(took > 0 && h2 - me(T2).hp === took * 2, `and takes double (${took} > ${took * 2})`, [took, h2 - me(T2).hp]);
	let C = withHand(['t:calm', 't:leave', 't:peak', 't:hit']);
	C = P(C, 't:calm'); const e0 = me(C).energy; C = P(C, 't:leave');
	A(me(C).stance === null && me(C).energy === e0 + 2, 'calm: 2 energy on leaving it');
	const e1 = me(C).energy; C = P(C, 't:peak');
	A(me(C).stance === 'peak' && me(C).energy === e1 + 3 && hit(C) === base * 3, 'peak: 3 energy on entering, attacks deal triple');
	C = end(C);
	A(me(C).stance === null, 'and it ends when the next turn begins');
	let M = withHand(['t:mantra', 't:mantra']);
	M = P(M, 't:mantra');
	A(me(M).stance === null && me(M).conds.mantra === 5, 'mantra gathers');
	M = P(M, 't:mantra');
	A(me(M).stance === 'peak' && !me(M).conds.mantra, 'at 10 the Pokemon enters its peak');
	A(view(withHand(['t:hit'])).units.every((u) => u.stance === null && Array.isArray(u.charges) && u.charges.length === 0), 'a Pokemon in no stance, with no charges, says so in the view');
}
// ---- twice, Block kept, more energy, counting
{
	let S = withHand(['t:dbl', 't:hit', 't:hit']);
	const h0 = foe(S).hp; S = P(S, 't:hit', foe(S).uid); const one = h0 - foe(S).hp;
	S = P(S, 't:dbl'); const h1 = foe(S).hp; S = P(S, 't:hit', foe(S).uid);
	A(h1 - foe(S).hp === one * 2 && !me(S).conds.doubleAttack && raw(S).discard.filter((x) => /t:hit/.test(x.id)).length === 2, 'the next attack happens twice (once only, and the card is still one card)', [one, h1 - foe(S).hp]);
	let B = withHand(['t:dbls', 't:block', 't:block']);
	B = P(B, 't:dbls'); B = P(B, 't:block'); const b1 = me(B).block; B = P(B, 't:block');
	A(b1 === 10 && me(B).block === 15, 'the next skill happens twice', [b1, me(B).block]);
	const relics = [{ id: 'keep', name: 'Keep', passive: [{ mod: 'keepBlock' }, { mod: 'energyMod', n: 1 }] }];
	let K = withHand(['t:block'], 't:zero', { relics });
	A(me(K).energy === 4, 'a relic gives 1 more energy each turn');
	K = P(K, 't:block'); K = end(K);
	A(me(K).block === 5 && me(K).energy === 4, 'and Block is kept from turn to turn', me(K).block);
	let N0 = withHand(['t:block'], 't:zero'); N0 = P(N0, 't:block'); N0 = end(N0);
	A(me(N0).block === 0 && me(N0).energy === 3, 'without it, Block goes at the start of the turn as before');
	let Cb = withHand(['t:combo', 't:zero', 't:hit', 't:combo']);
	Cb = P(Cb, 't:combo'); const c1 = me(Cb).block; Cb = P(Cb, 't:hit', foe(Cb).uid); Cb = P(Cb, 't:combo');
	A(c1 === 0 && me(Cb).block === 6, 'a card can ask how many cards were played this turn, and what kind the last one was', [c1, me(Cb).block]);
}
A(['discard', 'stanceChange', 'channel', 'evoke'].every((t) => TRIGGERS.has(t)) && ['stance', 'playedAtLeast', 'lastKind', 'chargesAtLeast'].every((k) => typeof IFS[k] === 'function'), 'abilities and relics can answer to a discard, a change of stance, a charge channelled or evoked');
// ---- the plain player plays a fight with all of it to its end
{
	const deck = ['t:hit', 't:hit', 't:hit', 't:x', 't:surv', 't:scry', 't:chElectric', 't:rage', 't:disc', 't:burn', 't:ether', 't:make'];
	const { S } = playOut(newCombat({ seed: 3, kind: 'normal', you: [makeYou('bulbasaur', 10, { deck })], foe: [makeFoe('rattata', 8, 'normal', 4)] }));
	A(S.phase === 'won' || S.phase === 'lost', 'a fight with every new word in the deck is played to its end', S.phase);
}
for (const k of [...CARD.keys()]) if (/^(t:|h\d+:)/.test(k)) CARD.delete(k);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
