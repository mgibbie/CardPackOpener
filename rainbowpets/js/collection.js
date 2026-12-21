// collection.js — RAINBOW PETS, the cards a painter owns (owner, 2026-12-10: "a gallery, collection, deckbuilder, and
// packs bought with 100 stars and 3 cards per pack"). The owner's rulings:
//   * a PACK costs 100 stars and holds 3 cards; a card is one of the game's Pets in a FINISH: Plain, Glossy or Rainbow.
//     A finish is how the card looks, nothing else: a Rainbow Sunset plays as a Plain one does.
//   * EVERY PET IS EVERYONE'S (owner, 2026-12-13: "No cards in rainbow pets should be locked behind the packs we should
//     start with all cards"; this replaces the 2026-12-10 "own it to play it" with 6 starters): a painter, signed in or
//     not, has a Plain card of every Pet in the game from the start (STARTERS = the whole roster), and 1 free pack. A
//     pack gives finishes and extra copies: how a card looks, never whether its Pet can be played.
//   * a second copy counts up; an extra copy can be SOLD for stars; 3 copies of a card FUSE into 1 of the next finish.
//   * OWNERSHIP IS ON THE ACCOUNT ("ownership cant be device only everything like that needs to be account based"):
//     the SERVER opens packs, takes the stars, sells and fuses (server/rpcol.mjs), and keeps the one copy of what a
//     painter owns. A page shows what the server last told it; a guest has every Pet (Plain) and signs in for packs.
// Mine, to make those work: every card of a pack sells for less than a third of a pack, so a pack never pays for
// itself, however lucky and however fused (SELL, test: rainbowpets_collection_test).
//
// THE BOOK is what a painter owns: { g: cards gained, l: cards lost (sold, fused), packs: opened, paid: of them bought,
// free: the free pack taken, sold: stars from sales }. A count: 1 (for the Plain card of a Pet in the game) + gained - lost.
// (A book written before 2026-12-13 is read the same way, unchanged: a Pet it got from a pack while that Pet was locked
// now counts 1 more Plain copy, which can be sold or fused like any extra.)
// The rules of the book are here, pure, so the server and the page read it the same way; only the server changes it.
// Pure: no page, no storage, no randomness of its own (the caller hands in `rnd`).
import { ROSTER } from './pets.js';

// (the owner, 2026-12-21: "I don't like Rainbow & Glossy. Do Foil, Holo, & Polychrome based on the Micatro game": Balatro's
// editions, drawn with Micatro's own shaders: editions.js. Plain stays the base; Polychrome is the rarest.)
export const FINISHES = Object.freeze(['Plain', 'Foil', 'Holo', 'Polychrome']);
/** The book's finish format: 2 = these 4. A book from before (no `fv`) had Plain, Glossy, Rainbow: its Glossy (1) is Foil
 *  (1), and its Rainbow (2) is POLYCHROME (3) (the owner: the rarest stays the rarest). clean() reads either. */
export const FINISH_V = 2;
export const PACK_COST = 100, PACK_SIZE = 3, FUSE = 3;
/** Of 100 cards, how many are of each finish. */
export const ODDS = Object.freeze([75, 17, 6, 2]);
/** What an extra copy sells for, by finish (3 Polychromes, the best pack there is, sell for 120: and that is 1 pack in
 *  125,000; a pack sells for less than its cost on average, and in all but the rarest). */
export const SELL = Object.freeze([3, 10, 20, 40]);
/** The Pets every painter has from the start: every Pet in the game (a Pet added to the roster later is everyone's too). */
export const STARTERS = Object.freeze(ROSTER.map((p) => p.id));
const MAX = 1e6;

export const keyOf = (id, f = 0) => id + ':' + f;
export const partsOf = (key) => { const [id, f] = String(key).split(':'); return { id, f: +f || 0 }; };
const okKey = (k) => /^p\d{1,3}:[0-3]$/.test(k);
/** An old book's key, in today's finishes (Rainbow, 2, is Polychrome, 3). */
const upKey = (k) => (k.endsWith(':2') ? k.slice(0, -1) + '3' : k);
const num = (v) => (Number.isFinite(+v) && +v > 0 ? Math.min(MAX, Math.floor(+v)) : 0);
function row(o, old) { const out = {}; if (o && typeof o === 'object') for (const [k0, v] of Object.entries(o)) { const k = old ? upKey(k0) : k0; if (okKey(k) && num(v)) out[k] = (out[k] || 0) + num(v); } return out; }
/** A book, made safe: only real card keys, whole counts, nothing else. */
export const clean = (B) => { const old = !!B && !(B.fv >= FINISH_V); return { fv: FINISH_V, g: row(B && B.g, old), l: row(B && B.l, old), packs: num(B && B.packs), paid: num(B && B.paid), free: !!(B && B.free), sold: num(B && B.sold) }; };
export const empty = () => clean(null);
export const same = (a, b) => { const c = (B) => { const x = clean(B); return JSON.stringify([Object.entries(x.g).sort(), Object.entries(x.l).sort(), x.packs, x.paid, x.free, x.sold]); }; return c(a) === c(b); };

/** How many of each card are owned: { 'p10:0': 1, ... } (only cards with 1 or more). */
export function counts(B) {
	const c = clean(B), n = {};
	for (const id of STARTERS) n[keyOf(id, 0)] = 1;
	for (const [k, v] of Object.entries(c.g)) n[k] = (n[k] || 0) + v;
	for (const [k, v] of Object.entries(c.l)) n[k] = (n[k] || 0) - v;
	for (const k of Object.keys(n)) if (!(n[k] > 0)) delete n[k];
	return n;
}
export const count = (B, id, f = 0) => counts(B)[keyOf(id, f)] || 0;
/** The Pets a painter owns a card of (any finish). */
export const ownedPets = (B) => [...new Set(Object.keys(counts(B)).map((k) => partsOf(k).id))];
export const owns = (B, id) => ownedPets(B).includes(id);
/** The finishes of a Pet a painter owns, lowest first ([] if none). */
export const FIN_IDS = Object.freeze(FINISHES.map((_, f) => f));
export const finishesOf = (B, id) => FIN_IDS.filter((f) => count(B, id, f) > 0);
export const packsOpened = (B) => clean(B).packs;
/** Is the free first pack still to be taken? */
export const freePack = (B) => !clean(B).free;
/** How far the collection is: Pets owned, cards (Pet + finish) owned, of how many. */
export function progress(B, roster) { const n = counts(B), ids = roster.map((p) => p.id || p); return { pets: ids.filter((id) => FIN_IDS.some((f) => n[keyOf(id, f)])).length, ofPets: ids.length, cards: ids.reduce((a, id) => a + FIN_IDS.filter((f) => n[keyOf(id, f)]).length, 0), ofCards: ids.length * FINISHES.length }; }

const bump = (B, s, key, k = 1) => { const c = clean(B); c[s] = { ...c[s], [key]: Math.min(MAX, (c[s][key] || 0) + k) }; return c; };

/** A finish, by the odds: rnd() is 0..1. */
export function rollFinish(rnd) { let r = rnd() * 100; for (let f = 0; f < ODDS.length; f++) { if (r < ODDS[f]) return f; r -= ODDS[f]; } return 0; }
/**
 * The 3 cards of a pack: [{ id, f }]. roster: the Pets in the game (ids). Each card is any Pet, its finish by the odds.
 * (Were a painter ever without a card of a Pet, the first card would be one of those: no painter is, now.)
 */
export function rollPack(B, roster, rnd) {
	const ids = roster.map((p) => p.id || p), have = new Set(ownedPets(B)), out = [];
	const any = (pool) => pool[Math.min(pool.length - 1, Math.floor(rnd() * pool.length))];
	for (let i = 0; i < PACK_SIZE; i++) {
		const fresh = ids.filter((id) => !have.has(id) && !out.some((c) => c.id === id));
		out.push({ id: i === 0 && fresh.length ? any(fresh) : any(ids), f: rollFinish(rnd) });
	}
	return out;
}
/** A pack's cards put in the book. free: it is the free first pack; else it is one that was paid for. -> the new book. */
export function addPack(B, cards, free = false) {
	let c = clean(B);
	for (const card of cards) c = bump(c, 'g', keyOf(card.id, card.f));
	c.packs = Math.min(MAX, c.packs + 1);
	if (free) c.free = true; else c.paid = Math.min(MAX, c.paid + 1);
	return c;
}
/** Can an extra copy of this card be sold: there are 2 or more of it. */
export const canSell = (B, id, f) => count(B, id, f) > 1;
/** An extra copy sold -> { book, stars }, or null (there is no extra: the last copy of a card is kept). */
export function sell(B, id, f) {
	if (!canSell(B, id, f)) return null;
	const c = bump(B, 'l', keyOf(id, f)); c.sold = Math.min(MAX * 100, c.sold + SELL[f]);
	return { book: c, stars: SELL[f] };
}
/** Can 3 copies of this card be fused into the next finish. */
export const canFuse = (B, id, f) => f < FINISHES.length - 1 && count(B, id, f) >= FUSE;
/** 3 copies fused into 1 of the next finish -> the new book, or null. */
export function fuse(B, id, f) {
	if (!canFuse(B, id, f)) return null;
	return bump(bump(B, 'l', keyOf(id, f), FUSE), 'g', keyOf(id, f + 1));
}
/** The most stars a set of cards could ever be sold for, fused the best way (for the tests: a pack never pays for itself). */
export const worth = (cards) => cards.reduce((a, c) => a + Math.max(SELL[c.f], ...FIN_IDS.slice(1).filter((up) => c.f + up <= FINISHES.length - 1).map((up) => SELL[c.f + up] / FUSE ** up)), 0);
