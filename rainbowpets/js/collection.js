// collection.js — RAINBOW PETS, the cards a painter owns (owner, 2026-12-10: "a gallery, collection, deckbuilder, and
// packs bought with 100 stars and 3 cards per pack"). The owner's rulings:
//   * a PACK costs 100 stars and holds 3 cards; a card is one of the game's Pets in a FINISH: Plain, Glossy or Rainbow.
//     A finish is how the card looks, nothing else: a Rainbow Sunset plays as a Plain one does.
//   * OWN IT TO PLAY IT: a painter starts with 6 Pets (STARTERS, a whole team) and 1 free pack; a Pet joins a team only
//     once a card of it is owned.
//   * a second copy counts up; an extra copy can be SOLD for stars; 3 copies of a card FUSE into 1 of the next finish.
// Mine, to make those work: the first card of a pack is a Pet not owned yet, while there is one (a new painter owns all
// the Pets after 6 packs at most); every card of a pack sells for less than a third of a pack, so a pack never pays for
// itself, however lucky and however fused (SELL, test: rainbowpets_collection_test).
//
// THE LEDGER. What is owned is not a list that is overwritten: it is what each device GAINED and what each device LOST,
// counted up and never down (as the star wallet is, site/stars.js). Two copies of it (a phone and a laptop, or a device
// and the account) are joined by keeping the larger of each count, so nothing opened on one device is lost by saving
// on another. A count: the starter's 1 (for a Plain starter) + all gained - all lost.
// Pure: no page, no storage (save.js keeps it), no randomness of its own (the caller hands in `rnd`).

export const FINISHES = Object.freeze(['Plain', 'Glossy', 'Rainbow']);
export const PACK_COST = 100, PACK_SIZE = 3, FUSE = 3;
/** Of 100 cards, how many are of each finish. */
export const ODDS = Object.freeze([80, 17, 3]);
/** What an extra copy sells for, by finish (3 Rainbows, the best pack there is, sell for 90: less than the pack cost). */
export const SELL = Object.freeze([3, 10, 30]);
/** The 6 Pets every painter has from the start: a whole team, and the simplest to play. */
export const STARTERS = Object.freeze(['p1', 'p3', 'p4', 'p5', 'p6', 'p10']);
const MAX = 1e6;

export const keyOf = (id, f = 0) => id + ':' + f;
export const partsOf = (key) => { const [id, f] = String(key).split(':'); return { id, f: +f || 0 }; };
const okKey = (k) => /^p\d{1,3}:[0-2]$/.test(k);
const okDev = (d) => /^[a-z0-9]{4,24}$/.test(d);
const num = (v) => (Number.isFinite(+v) && +v > 0 ? Math.min(MAX, Math.floor(+v)) : 0);
function side(o) { const out = {}; if (o && typeof o === 'object') for (const [d, m] of Object.entries(o)) { if (!okDev(d) || !m || typeof m !== 'object') continue; const row = {}; for (const [k, v] of Object.entries(m)) if (okKey(k) && num(v)) row[k] = num(v); if (Object.keys(row).length) out[d] = row; } return out; }
function flat(o) { const out = {}; if (o && typeof o === 'object') for (const [d, v] of Object.entries(o)) if (okDev(d) && num(v)) out[d] = num(v); return out; }
/** A ledger, made safe: g what each device gained, l what each lost (by card), p packs opened, f free packs taken. */
export const clean = (L) => ({ g: side(L && L.g), l: side(L && L.l), p: flat(L && L.p), f: flat(L && L.f) });
export const empty = () => clean(null);
/** Two copies of a ledger joined: of each count, the larger. */
export function merge(a, b) {
	const A = clean(a), B = clean(b), out = empty();
	for (const s of ['g', 'l']) for (const X of [A, B]) for (const [d, row] of Object.entries(X[s])) { out[s][d] = out[s][d] || {}; for (const [k, v] of Object.entries(row)) out[s][d][k] = Math.max(out[s][d][k] || 0, v); }
	for (const s of ['p', 'f']) for (const X of [A, B]) for (const [d, v] of Object.entries(X[s])) out[s][d] = Math.max(out[s][d] || 0, v);
	return out;
}
export const same = (a, b) => { const c = (L) => JSON.stringify(['g', 'l', 'p', 'f'].map((s) => Object.entries(clean(L)[s]).sort().map(([d, v]) => [d, typeof v === 'object' ? Object.entries(v).sort() : v]))); return c(a) === c(b); };

/** How many of each card are owned: { 'p10:0': 1, ... } (only cards with 1 or more). */
export function counts(L) {
	const c = clean(L), n = {};
	for (const id of STARTERS) n[keyOf(id, 0)] = 1;
	for (const row of Object.values(c.g)) for (const [k, v] of Object.entries(row)) n[k] = (n[k] || 0) + v;
	for (const row of Object.values(c.l)) for (const [k, v] of Object.entries(row)) n[k] = (n[k] || 0) - v;
	for (const k of Object.keys(n)) if (!(n[k] > 0)) delete n[k];
	return n;
}
export const count = (L, id, f = 0) => counts(L)[keyOf(id, f)] || 0;
/** The Pets a painter owns a card of (any finish). */
export const ownedPets = (L) => [...new Set(Object.keys(counts(L)).map((k) => partsOf(k).id))];
export const owns = (L, id) => ownedPets(L).includes(id);
/** The finishes of a Pet a painter owns, lowest first ([] if none). */
export const finishesOf = (L, id) => [0, 1, 2].filter((f) => count(L, id, f) > 0);
export const packsOpened = (L) => Object.values(clean(L).p).reduce((a, v) => a + v, 0);
/** Is the free first pack still to be taken? */
export const freePack = (L) => Object.values(clean(L).f).reduce((a, v) => a + v, 0) === 0;
/** How far the collection is: Pets owned, cards (Pet + finish) owned, of how many. */
export function progress(L, roster) { const n = counts(L), ids = roster.map((p) => p.id || p); return { pets: ids.filter((id) => [0, 1, 2].some((f) => n[keyOf(id, f)])).length, ofPets: ids.length, cards: ids.reduce((a, id) => a + [0, 1, 2].filter((f) => n[keyOf(id, f)]).length, 0), ofCards: ids.length * 3 }; }

const bump = (L, s, dev, key, k = 1) => { const c = clean(L); c[s][dev] = { ...(c[s][dev] || {}) }; c[s][dev][key] = Math.min(MAX, (c[s][dev][key] || 0) + k); return c; };

/** A finish, by the odds: rnd() is 0..1. */
export function rollFinish(rnd) { let r = rnd() * 100; for (let f = 0; f < ODDS.length; f++) { if (r < ODDS[f]) return f; r -= ODDS[f]; } return 0; }
/**
 * The 3 cards of a pack: [{ id, f }]. roster: the Pets in the game (ids). The first card is a Pet this painter has no
 * card of, while there is one; the others are any Pet. Each card's finish is by the odds.
 */
export function rollPack(L, roster, rnd) {
	const ids = roster.map((p) => p.id || p), have = new Set(ownedPets(L)), out = [];
	const any = (pool) => pool[Math.min(pool.length - 1, Math.floor(rnd() * pool.length))];
	for (let i = 0; i < PACK_SIZE; i++) {
		const fresh = ids.filter((id) => !have.has(id) && !out.some((c) => c.id === id));
		out.push({ id: i === 0 && fresh.length ? any(fresh) : any(ids), f: rollFinish(rnd) });
	}
	return out;
}
/** A pack opened on this device: its cards are gained. free: it is the free first pack. -> the new ledger. */
export function addPack(L, dev, cards, free = false) {
	let c = clean(L);
	for (const card of cards) c = bump(c, 'g', dev, keyOf(card.id, card.f));
	c.p[dev] = Math.min(MAX, (c.p[dev] || 0) + 1);
	if (free) c.f[dev] = Math.min(MAX, (c.f[dev] || 0) + 1);
	return c;
}
/** Can an extra copy of this card be sold: there are 2 or more of it. */
export const canSell = (L, id, f) => count(L, id, f) > 1;
/** An extra copy sold -> { ledger, stars }, or null (there is no extra: the last copy of a card is kept). */
export function sell(L, dev, id, f) {
	if (!canSell(L, id, f)) return null;
	return { ledger: bump(L, 'l', dev, keyOf(id, f)), stars: SELL[f] };
}
/** Can 3 copies of this card be fused into the next finish. */
export const canFuse = (L, id, f) => f < FINISHES.length - 1 && count(L, id, f) >= FUSE;
/** 3 copies fused into 1 of the next finish -> the new ledger, or null. */
export function fuse(L, dev, id, f) {
	if (!canFuse(L, id, f)) return null;
	return bump(bump(L, 'l', dev, keyOf(id, f), FUSE), 'g', dev, keyOf(id, f + 1));
}
/** The most stars a set of cards could ever be sold for, fused the best way (for the tests: a pack never pays for itself). */
export const worth = (cards) => cards.reduce((a, c) => a + Math.max(SELL[c.f], ...[1, 2].filter((up) => c.f + up <= 2).map((up) => SELL[c.f + up] / FUSE ** up)), 0);
