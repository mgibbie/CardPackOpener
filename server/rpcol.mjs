// rpcol.mjs — a painter's Rainbow Pets collection, ON THE ACCOUNT (rainbowpets/js/collection.js has its rules).
// Owner, 2026-12-10: "ownership cant be device only everything like that needs to be account based". So the SERVER
// opens packs (it rolls the cards and takes the stars), sells and fuses, and keeps the one copy of what a painter owns.
// A page never tells the server what it owns; it asks, and shows the answer.
//
// One row per account, `rpcol:<user>` = { rev, g, l, packs, paid, free, sold, pend, kit, at } (a BOOK, collection.js, and the
// painter's saved teams). It is never swept: it is a save.
//   rpcol-get                 -> { col, kit, wallet, stars, cards? }   (cards: a pack that was paid for and not yet handed over)
//   rpcol-open { free? }      -> { cards, col, wallet, stars }         the free first pack, or one bought for PACK_COST stars
//   rpcol-sell { id, f }      -> { col, wallet, stars, got }           an extra copy sold
//   rpcol-fuse { id, f }      -> { col }                               3 copies into 1 of the next finish
//   rpcol-kit  { kit }        -> { kit }                               the saved teams and finishes worn: the newer copy, whole
//
// STARS AND CARDS ARE TWO ROWS (`stars:<user>` is the wallet, site/stars.js), and a request can stop between them.
// A device may write its own wallet (stars are earned on devices), so NOTHING IS OWED BECAUSE THE WALLET SAYS SO: only
// this row, which no device writes, can say a pack is on its way.
//   * BUYING. (1) this row is marked `pend: X`, X being the wallet's `s.rpacks0` (stars spent on packs here, a
//     counter that only grows) at that moment, and only if the painter has the stars. (2) the wallet is charged:
//     `s.rpacks0` becomes X + PACK_COST. (3) the pack is rolled and put in the book, and `pend` is cleared.
//     A request that stops after (1): the next one sees `pend` with the wallet still at X, and charges it (or, if the
//     stars are gone, clears the mark: no stars, no pack). After (2): it sees the wallet past X, and hands the pack
//     over. One mark, one pack: a wallet counter pushed far ahead still gets the 1 pack that was marked.
//   * SELLING. The book's `sold` is every star a sale should have paid; the wallet's `e.rpacks0` is every star paid.
//     A card leaves the book FIRST, then the wallet is brought up to `sold`. If it is behind, the next request pays.
// Every write is compare-and-set on the row's `rev`, so two requests at once cannot both win one write.
import { cleanWallet, balance, spent, walletNotes } from '../site/stars.js';
import * as C from '../rainbowpets/js/collection.js';
import { cleanTeams, cleanWear, wearOf } from '../rainbowpets/js/teams.js';
import { ROSTER, playable } from '../rainbowpets/js/rules.js';

export const STAR_DEVICE = 'rpacks0';   // (the wallet's counter for packs bought and cards sold here: site/stars.js)
const FUTURE_MS = 60_000, TRIES = 8;

/** A kit made safe, or null: teams of Pets in the game, a finish per Pet, and when it was last changed. */
export function cleanKit(k, now) {
	if (!k || typeof k !== 'object') return null;
	const at = Number.isFinite(+k.at) && +k.at > 0 ? Math.min(Math.floor(+k.at), now + FUTURE_MS) : 0;
	if (!at) return null;
	return { teams: cleanTeams(k.teams, playable), wear: cleanWear(k.wear, k.fv), fv: C.FINISH_V, at };   // (fv: a kit from before the 4 finishes reads its Rainbow as Polychrome)
}
/** The Pets an account owns: every Pet in the game (owner, 2026-12-13: none is locked behind packs), for the online lobby (server/rpets_pvp.mjs). */
export async function ownedPets(store, username) { return new Set(C.ownedPets(await store.get('rpcol:' + username))); }
/**
 * The finish each of these Pets wears for this account, decided HERE from its own book and kit (the owner, 2026-12-21: "The
 * finish also needs to show in game for all players"): the one chosen if it is owned, else the best owned; Plain is left out.
 * -> { petId: 1 | 2 | 3 } for a match's setup (server/rpets_pvp.mjs), so every painter and watcher sees it.
 */
export async function wornOf(store, username, pets) {
	const row = await store.get('rpcol:' + username), book = C.clean(row), kit = cleanKit(row && row.kit, Date.now() + FUTURE_MS), wear = kit ? kit.wear : {}, out = {};
	for (const id of pets || []) { const f = wearOf(wear, id, C.finishesOf(book, id)); if (f > 0) out[id] = f; }
	return out;
}

export async function handleRpcol({ action, body, store, username, json, now, rnd }) {
	if (!username) return json({ error: 'sign in to keep a collection' }, 401);
	const colKey = 'rpcol:' + username, starKey = 'stars:' + username;
	const revOf = (r) => (r && Number.isInteger(r.rev) && r.rev > 0 ? r.rev : 0);
	const rowOf = (cur, book, kit) => ({ rev: revOf(cur) + 1, ...book, kit: kit === undefined ? (cur && cur.kit) || null : kit, at: now });
	const putBook = (cur, book) => store.setIfRev(colKey, { ...rowOf(cur, book), pend: cur && Number.isInteger(cur.pend) ? cur.pend : null }, revOf(cur));
	const putWallet = (cur, w) => store.setIfRev(starKey, { rev: revOf(cur) + 1, e: w.e, s: w.s, at: now, ...walletNotes(cur) }, revOf(cur));
	const spentHere = (w) => cleanWallet(w).s[STAR_DEVICE] || 0;
	const pendOf = (cur) => (cur && Number.isInteger(cur.pend) && cur.pend >= 0 ? cur.pend : null);
	const putRow = (cur, book, pend) => store.setIfRev(colKey, { ...rowOf(cur, book), pend }, revOf(cur));

	/** Bring the two rows into step: a pack marked and paid for is handed over (-> its cards), a sale owed is paid. */
	async function settle() {
		let cards = null;
		for (let i = 0; i < TRIES; i++) {
			const cur = await store.get(colKey), book = C.clean(cur), wr = await store.get(starKey), w = cleanWallet(wr), pend = pendOf(cur);
			if (pend !== null) {
				if (spentHere(w) >= pend + C.PACK_COST) {   // (marked and paid: the pack is handed over)
					const got = C.rollPack(book, ROSTER, rnd);
					if (await putRow(cur, C.addPack(book, got, false), null)) cards = (cards || []).concat(got);
					continue;
				}
				const w2 = spent(w, STAR_DEVICE, C.PACK_COST);   // (marked, not paid yet)
				if (w2) await putWallet(wr, w2); else await putRow(cur, book, null);   // (the stars are gone: no pack)
				continue;
			}
			if ((w.e[STAR_DEVICE] || 0) < book.sold) {   // (a sale was not paid)
				await putWallet(wr, { e: { ...w.e, [STAR_DEVICE]: book.sold }, s: w.s });
				continue;
			}
			return { cur, book, wr, w, cards };
		}
		return null;
	}
	const answer = (s, more = {}) => json({ col: s.book, kit: cleanKit(s.cur && s.cur.kit, now), wallet: s.w, stars: balance(s.w), ...(s.cards ? { cards: s.cards } : {}), ...more });

	if (action === 'rpcol-get') { const s = await settle(); return s ? answer(s) : json({ error: 'busy: try again' }, 409); }

	if (action === 'rpcol-open') {
		for (let i = 0; i < TRIES; i++) {
			const s = await settle(); if (!s) break;
			if (s.cards) return answer(s);   // (a pack already paid for is the pack this request opens: no more stars are taken)
			if (body && body.free) {
				if (s.book.free) return json({ error: 'your free pack is already opened' }, 400);
				const cards = C.rollPack(s.book, ROSTER, rnd), book = C.addPack(s.book, cards, true);
				if (await putBook(s.cur, book)) return answer({ ...s, book, cards });
				continue;
			}
			if (balance(s.w) < C.PACK_COST) return json({ error: `a pack is ${C.PACK_COST} stars: you have ${balance(s.w)}`, stars: balance(s.w), wallet: s.w }, 402);
			await putRow(s.cur, s.book, spentHere(s.w));   // (marked: settle() charges the wallet and hands the pack over)
		}
		return json({ error: 'busy: try again' }, 409);
	}

	if (action === 'rpcol-sell' || action === 'rpcol-fuse') {
		const id = String((body && body.id) || ''), f = Number(body && body.f);
		if (!playable(id) || !C.FIN_IDS.includes(f)) return json({ error: 'no such card' }, 400);
		for (let i = 0; i < TRIES; i++) {
			const s = await settle(); if (!s) break;
			if (action === 'rpcol-sell') {
				const r = C.sell(s.book, id, f);
				if (!r) return json({ error: 'there is no extra copy to sell' }, 400);
				if (!(await putBook(s.cur, r.book))) continue;
				const done = await settle();   // (the card has left the book: the wallet is paid up to `sold`)
				return done ? answer(done, { got: r.stars }) : json({ error: 'busy: try again' }, 409);
			}
			const book = C.fuse(s.book, id, f);
			if (!book) return json({ error: `it takes ${C.FUSE} copies to fuse` }, 400);
			if (await putBook(s.cur, book)) return answer({ ...s, book });
		}
		return json({ error: 'busy: try again' }, 409);
	}

	if (action === 'rpcol-kit') {
		const sent = cleanKit(body && body.kit, now);
		for (let i = 0; i < TRIES; i++) {
			const cur = await store.get(colKey), had = cleanKit(cur && cur.kit, now);
			if (!sent || (had && had.at >= sent.at)) return json({ kit: had });
			if (await store.setIfRev(colKey, { ...rowOf(cur, C.clean(cur), sent), pend: cur && Number.isInteger(cur.pend) ? cur.pend : null }, revOf(cur))) return json({ kit: sent });
		}
		return json({ error: 'busy: try again' }, 409);
	}
	return json({ error: 'unknown action' }, 400);
}
