// rainbowpets_gamestart_test.mjs — RAINBOW PETS RULES REV 19 (the maker, Dan, 2026-12-24, by the owner, on a replay where
// The Scammer, printed black + white, stayed in play the whole match):
//   * GAME START: "an official 'game start' moment with an on-screen announcement, then in-play Pets are checked for
//     blends, then wipe outs, then powers": The Scammer starts alive on the Palette, "Game Start!", "The Scammer is wiped
//     out!", then Blox Fruits Rolex. Without powers he is simply wiped out.
//   * the same check when a Pet comes into play from the Extra Pets.
//   * THE ORDER when a color is thrown: "color is thrown, check for splat, check for new blends, check for activated powers,
//     check for wipe-outs, check for movement": the thrower moves after the splat it threw (also when a Newspaper was asked).
//   * a match recorded on rev 18 replays as it was played.
// Pure: node only.   node overworld/tests/rainbowpets_gamestart_test.mjs
import * as R from '../../rainbowpets/js/rules.js';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null && extra !== '' ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const id = (name) => R.PETS.find((p) => p.name === name).id;
const match = (a, b, powers = true, seed = 'gs', rev) => R.newMatch({ seed, ...(rev ? { rev } : {}), seats: [{ name: 'Ann', pets: a.map(id) }, { name: 'Bo', pets: b.map(id) }], opts: powers ? { powers: true } : {} });
const at = (S, t, uid) => S.log.findIndex((e) => e.t === t && (uid === undefined || e.uid === uid));
/** Make seat `s` the one to act, with these cards in hand (colors), nothing used, and no Newspapers in any hand. */
function turnOf(S, s, hand = []) {
	S.cur = S.players.findIndex((p) => p.seat === s); S.used = {}; S.pending = null; S.phase = 'play';
	for (const Q of S.players) { for (const c of Q.hand.slice()) if (Q === R.playerOf(S, s) || S.cards[c].c === 'N') { Q.hand.splice(Q.hand.indexOf(c), 1); Q.deck.unshift(c); } }
	const P = R.playerOf(S, s);
	for (const col of hand) { const k = P.deck.findIndex((x) => S.cards[x].c === col); if (k < 0) throw new Error('no ' + col + ' in deck'); P.hand.push(P.deck.splice(k, 1)[0]); }
	return P;
}
/** Empty a Palette spot (its Pet wiped out, by hand), so an Extra Pet may come into play there. */
const clear = (S, seat, spot) => { const P = R.playerOf(S, seat), u = P.palette[spot].pop(); if (u) P.wiped.push(u); };
const card = (S, seat, c) => R.playerOf(S, seat).hand.find((x) => S.cards[x].c === c);
const SCAM = ['The Scammer', 'Mia', 'Seven Sisters'], BO = ['Beeza', 'Poppy', 'Palee', 'Furball'];

A(R.RP_RULES_REV >= 19 && R.mix('K', 'W').wipe && R.PETS.find((p) => p.name === 'The Scammer').c.join('') === 'KW', 'The Scammer is printed black + white, and black + white wipes a Pet out');
// ---------- Game Start, with powers: he is wiped out at the start, and his Blox Fruits Rolex goes off
{
	const S = match(SCAM, BO);
	const g = at(S, 'gamestart'), sc = at(S, 'scam', 'a0'), tn = at(S, 'turn'), pw = S.log.findIndex((e) => e.t === 'power' && e.name === 'Blox Fruits Rolex');
	A(g === 0, '"Game Start!" is the first thing in the match', S.log.map((e) => e.t));
	A(sc > g && pw > sc, 'then The Scammer is wiped out, then Blox Fruits Rolex goes off (the maker\'s order: blends, wipe-outs, powers)', S.log.map((e) => e.t));
	A(tn > sc, 'his wipe-out comes at Game Start, before the first turn', S.log.map((e) => e.t));
	A(S.pets.a0.owner === 'b' && R.playerOf(S, 'b').extra.includes('a0') && S.pets.b3.owner === 'a' && R.playerOf(S, 'a').palette[0].includes('b3') && S.log.some((e) => e.t === 'scammed'), 'the trade is made: Bo\'s Extra Pet (Furball) takes his spot on Ann\'s Palette; he goes to Bo\'s Extra Pets');
}
// ---------- the same match on rules 18 (a replay made before): no Game Start, he stays
{
	const S = match(SCAM, BO, true, 'gs', 18);
	A(at(S, 'gamestart') < 0 && at(S, 'scam') < 0 && R.playerOf(S, 'a').palette[0].includes('a0') && S.pets.a0.owner === 'a', 'rules 18: no Game Start; The Scammer stays on the Palette (a recorded match replays as played)');
}
// ---------- without powers: he is just wiped out at the start
{
	const S = match(SCAM, BO, false);
	A(at(S, 'gamestart') === 0 && at(S, 'wipe', 'a0') > 0 && R.playerOf(S, 'a').wiped.includes('a0') && !R.inPlay(S, 'a0'), 'without powers: "Game Start!", then The Scammer is wiped out');
	const N = match(['Mia', 'Seven Sisters', 'Beeza'], ['Poppy', 'Palee', 'Furball'], false);
	A(at(N, 'gamestart') === 0 && !N.log.some((e) => e.t === 'wipe'), 'a match with no such Pet: Game Start, and nobody is wiped out');
}
// ---------- coming into play from the Extra Pets
{
	const S = match(['Mia', 'Seven Sisters', 'Beeza', 'The Scammer'], ['Poppy', 'Palee', 'Furball'], true);   // (Bo has no Extra Pets: his power does nothing)
	A(R.playerOf(S, 'a').extra.includes('a3') && !S.log.some((e) => e.t === 'wipe'), 'The Scammer waiting among the Extra Pets is not wiped out');
	turnOf(S, 'a'); clear(S, 'a', 0);
	A(R.act(S, 'a', { t: 'extra', pet: 'a3', spot: 0 }) === null && at(S, 'wipe', 'a3') > at(S, 'extra', 'a3') && R.playerOf(S, 'a').wiped.includes('a3'), 'he comes into play from the Extra Pets: wiped out at once (no Rival has an Extra Pet, so no trade)');
	const T = match(['Mia', 'Seven Sisters', 'Beeza', 'The Scammer'], ['Poppy', 'Palee', 'Furball', 'Cosmo'], true);
	turnOf(T, 'a'); clear(T, 'a', 1); R.act(T, 'a', { t: 'extra', pet: 'a3', spot: 1 });
	A(T.pets.a3.owner === 'b' && T.pets.b3.owner === 'a' && R.playerOf(T, 'a').palette[1].includes('b3'), 'with a Rival\'s Extra Pet to trade for: Blox Fruits Rolex trades him at once');
	const O = match(['Mia', 'Seven Sisters', 'Beeza', 'The Scammer'], ['Poppy', 'Palee', 'Furball'], true, 'gs', 18);
	turnOf(O, 'a'); clear(O, 'a', 0); R.act(O, 'a', { t: 'extra', pet: 'a3', spot: 0 });
	A(R.inPlay(O, 'a3'), 'rules 18: he came into play and stayed');
}
// ---------- the order when a color is thrown: the thrower moves AFTER its splat
// (Beeza, red + blue: painted blue over her red she is Blue and moves to the Canvas's blue spot; throwing that blue away makes
// her Purple again, and she shifts to the purple spot. The thrown blue splats Bo's Pet.)
const throwing = (rev, paper) => {
	const S = match(['Beeza', 'Mia', 'Seven Sisters'], ['Poppy', 'Palee', 'Furball'], false, 'gs', rev);
	turnOf(S, 'a', ['B']);
	R.act(S, 'a', { t: 'paint', pet: 'a0', slot: 0, card: card(S, 'a', 'B') });
	R.act(S, 'a', { t: 'move', pet: 'a0' });
	if (paper) { const Q = R.playerOf(S, 'b'), k = Q.deck.findIndex((x) => S.cards[x].c === 'N'); Q.hand.push(Q.deck.splice(k, 1)[0]); }
	const n0 = S.log.length;
	R.act(S, 'a', { t: 'throw', from: 'a0', slot: 0, to: 'b0', toSlot: 0 });
	const waiting = !!S.pending, where = R.whereIs(S, 'a0');
	if (paper) R.act(S, 'b', { t: 'let' });
	const evs = S.log.slice(n0).map((e) => e.t);
	return { S, evs, waiting, where, moved: evs.findIndex((t) => t === 'shift' || t === 'back'), splat: evs.indexOf('splat') };
};
{
	const n = throwing(19, false), o = throwing(18, false);
	A(n.moved > n.splat && n.splat > 0 && R.whereIs(n.S, 'a0').spot === 'P', 'rules 19: Beeza\'s blue splats Bo\'s Pet, THEN she shifts to the purple spot (the maker\'s order)', n.evs);
	A(o.moved >= 0 && o.moved < o.splat, 'rules 18 (a replay made before): she moved first, then the splat', o.evs);
	const p = throwing(19, true);
	A(p.waiting && p.where.zone === 'canvas' && p.where.spot === 'B', 'while Bo is asked about a Newspaper, Beeza stays where she is');
	A(p.moved > p.splat && p.splat > 0 && R.whereIs(p.S, 'a0').spot === 'P', 'Bo lets it land: the splat, then Beeza moves', p.evs);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
