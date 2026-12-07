// trade.mjs — the site's ONE trading system: two friends, a live window, anything collectible for anything collectible.
//
// What can be offered (an offer is a bundle; either side may mix kinds freely):
//   cards    Battlecards cards            { id: n }            account row <user>.collection      (server-kept)
//   packs    Battlecards packs            n                    account row <user>.packs           (server-kept)
//   dust, gold  Battlecards currencies    n                    account row <user>.dust / .gold    (server-kept)
//   stars    the star wallet              n                    stars:<user>                       (server-kept)
//   pk       Pocket Enhanced cards/packs  { prints:{id:n}, packs:n, own:{booster:n} }   pkcol:<user>.col   (server-kept copy)
//   ms       MicaSurvivor coins/tickets   { coins, t1, t10 }   micasurvivor:<user>.save (its ledger) (server-kept)
//   fg       Poketactica figurines        [{ id, species, level, shiny }]   ptfig:<user>.figs   (server-kept copy)
//   pt       Poketactica goods            [{ k: 'item' | 'gem' | 'store', uid, ... }]   ptfig:<user>.figs .items / .gems / .mm.store
//            (owner, 2026-11-25: held items with their levels and gemstones, loose gemstones, evolution items, polish, kits,
//            the Mystery Maze storage. One on a figurine goes with the figurine: it is taken off first.)
//            (a figurine is one of a kind: the offer names it by id; the server fills in what it is from the player's own
//            row, so its worth can't be made up, and the figurine itself (its EXP, moves) travels whole when it is handed over)
//   pokemon  overworld Pokémon            [mon snapshots]      the player's save                  (the game keeps it)
//   items    overworld bag items          [{ id, count }]      the player's save                  (the game keeps it)
//   money, coins  overworld money and Game Corner coins   n    the player's save                  (the game keeps it)
//
// Except KEY and STORY items (owner, 2026-11-19: bikes, HMs, badge and story items stay with their owner): an offer
// holding one is refused (site/values.js itemTradeable). Every trade the windows are shown carries each side's worth in
// stars (`worthA` / `worthB`, site/values.js offerWorth): each thing's value and the total.
//
// The window is the one the overworld always had (request through the challenge inbox, both post offers, both
// accept). What changed is how an accepted trade is carried out. There is no multi-row transaction in this store, so
// the trade is a little state machine whose every step is ONE guarded write on ONE row, and can be run again safely:
//
//   talk ──both accept──▶ hold ──▶ wait ──▶ deliver ──▶ done
//                          │        │
//                          └────────┴──▶ cancelled (everything held goes back to its owner)
//
//   hold     each side's server-kept things are taken out of that player's own row and kept IN THE SAME ROW under this
//            trade's id (account row: `tradeHeld[id]`; pkcol row: `escrow[id]`). One write per row; a row that no longer
//            has what was offered refuses, and the trade is cancelled.
//   wait     a side that offered Pokémon or items must hand them over: its game takes them out of the save and says so
//            (`trade-deposit`). The server never writes a save (owner rule: a live save is only changed by its game).
//            A side that does not within WAIT_MS cancels the trade.
//   deliver  entered by one guarded write on the trade row, after which the trade can no longer be cancelled. Each row
//            then swaps its held bundle for the other side's (one write per row; "is my bundle still held?" says
//            whether it has been done), and Pokémon/items go to the receiver's delivery box (owtrade:<user>), which
//            their game empties: it adds them to the save, notes the delivery's id IN the save, then acknowledges.
//
// A request that dies anywhere leaves things held, never lost or doubled; the next call by either player carries on
// from the trade's phase. `settle()` is that "carry on", and every action runs it.
//
// Rows: xtrade:<id> (rev-guarded; not `trade:`, which the server sweeps after six hours: an unfinished trade must outlive that), tradeptr:<user> -> { id }, owtrade:<user> = { rev, list: [{ id, from, pokemon, items }] }.
import { cleanCollection, newCollection } from '../pocketenhanced/js/collection.js';
import * as PK from '../pocketenhanced/js/trade.js';
import { cleanWallet, balance, walletNotes } from '../site/stars.js';
import { cleanFig, cleanFigs, newFigs, cleanThings, cleanMm, MM_STORE_MAX, MAX_ITEMS, MAX_GEMS } from '../poketactica/js/figcol.js';
import { cleanGear } from '../poketactica/js/gear.js';
import { offerWorth, itemTradeable } from '../site/values.js';
import { b3Items, cleanLocker, has as b3Has, add as b3Add, sub as b3Sub, mapOf as b3Map, listOf as b3List, roomFor as b3Room } from './b3locker.mjs';   // b333ps simulator's things on the account   // what each thing is worth in stars (owner, 2026-11-19), and which items may be traded

export const WAIT_MS = 90_000;          // how long a side has to hand over its Pokémon/items once both accepted
export const COUNTDOWN_MS = 4_000;      // a window that asks for it: how long after both lock in before the trade is carried out (either can still back out)
const STAR_DEVICE = 'trades0', MS_DEVICE = 'trades0';          // the star wallet counts what trades took and gave under this name, as it does a device's
export const TRADE_IDLE_MS = 10 * 60_000;   // a window nobody has touched for this long is cancelled
const LIMITS = { kinds: 60, each: 99, packs: 99, pokemon: 6, items: 20, monChars: 20_000, money: 10_000_000, figs: 6, pt: 20 };

const emptyOffer = () => ({ cards: {}, packs: 0, dust: 0, gold: 0, stars: 0, pk: { prints: {}, packs: 0, own: {} }, ms: { coins: 0, t1: 0, t10: 0 }, fg: [], pt: [], b3: [], pokemon: [], items: [], money: 0, coins: 0 });
const int = (v, max) => Math.max(0, Math.min(max, Math.floor(+v) || 0));
const bag = (o, max) => { const out = {}; let n = 0; for (const [id, c] of Object.entries(o && typeof o === 'object' ? o : {})) { const k = int(c, max); if (k > 0 && n < LIMITS.kinds && typeof id === 'string' && id.length <= 64) { out[id] = k; n++; } } return out; };
const FIG_ID = /^[a-z0-9_-]{3,60}$/;
/** The figurines an offer names: ids (a page may send the summary; only the id is believed), each once, bounded. */
const figIds = a => [...new Set((Array.isArray(a) ? a : []).map(f => String((f && typeof f === 'object' ? f.id : f) || '')).filter(id => FIG_ID.test(id)))].slice(0, LIMITS.figs);
const PT_KINDS = ['item', 'gem', 'store'], PT_UID = /^[a-z0-9]{1,30}-[a-z0-9]{4,20}$/;
/** The Poketactica goods an offer names: its kind and its uid (only those are believed), each once, bounded. */
const ptIds = a => { const seen = new Set(), out = []; for (const x of Array.isArray(a) ? a : []) { const k = String((x && x.k) || ''), uid = String((x && x.uid) || ''); if (!PT_KINDS.includes(k) || !PT_UID.test(uid) || seen.has(k + ':' + uid) || out.length >= LIMITS.pt) continue; seen.add(k + ':' + uid); out.push({ k, uid }); } return out; };
/** What one of them is, as an offer shows it (and values.js prices it), read from its owner's collection; null: not theirs. */
export function ptSummary(c, x) {
	if (x.k === 'item') { const id = (c.items || {})[x.uid]; if (!id) return null; const g = cleanGear((c.gear || {})[x.uid]); return { k: 'item', uid: x.uid, id, ...(g ? { lv: g.lv, gems: g.gems } : {}) }; }
	if (x.k === 'gem') { const s = (c.gems || {})[x.uid]; return s ? { k: 'gem', uid: x.uid, gem: s } : null; }
	if (x.k === 'store') { const id = ((c.mm && c.mm.store) || {})[x.uid]; return id ? { k: 'store', uid: x.uid, id } : null; }
	return null;
}
/** What a figurine is, as an offer shows it (and values.js prices it). */
export const figSummary = f => ({ id: f.id, species: f.species, level: f.level, ...(f.shiny ? { shiny: true } : {}) });
/** Read an offer defensively: only the shapes above, bounded. */
export function sanitizeOffer(o) {
	o = o && typeof o === 'object' ? o : {};
	const pokemon = (Array.isArray(o.pokemon) ? o.pokemon : []).filter(m => m && typeof m === 'object' && JSON.stringify(m).length <= LIMITS.monChars).slice(0, LIMITS.pokemon);
	const items = (Array.isArray(o.items) ? o.items : []).map(it => ({ id: String((it && it.id) || '').slice(0, 64), count: int(it && it.count, 999) })).filter(it => it.id && it.count > 0).slice(0, LIMITS.items);
	return { cards: bag(o.cards, LIMITS.each), packs: int(o.packs, LIMITS.packs), dust: int(o.dust, LIMITS.money), gold: int(o.gold, LIMITS.money), stars: int(o.stars, LIMITS.money),
		pk: { prints: bag(o.pk && o.pk.prints, LIMITS.each), packs: int(o.pk && o.pk.packs, LIMITS.packs), own: bag(o.pk && o.pk.own, LIMITS.packs) },
		ms: { coins: int(o.ms && o.ms.coins, LIMITS.money), t1: int(o.ms && o.ms.t1, 9999), t10: int(o.ms && o.ms.t10, 9999) }, fg: figIds(o.fg).map(id => ({ id })), pt: ptIds(o.pt), b3: b3Items(o.b3), pokemon, items, money: int(o.money, LIMITS.money), coins: int(o.coins, 9999) };
}
export const hasBc = o => o.packs > 0 || o.dust > 0 || o.gold > 0 || Object.keys(o.cards).length > 0;
export const hasPk = o => o.pk.packs > 0 || Object.keys(o.pk.prints).length > 0 || Object.keys(o.pk.own || {}).length > 0;
const hasSt = o => o.stars > 0;
export const hasMs = o => !!o.ms && (o.ms.coins > 0 || o.ms.t1 > 0 || o.ms.t10 > 0);
export const hasFg = o => !!o.fg && o.fg.length > 0;
export const hasPt = o => !!o.pt && o.pt.length > 0;
export const hasB3 = o => !!o.b3 && o.b3.length > 0;   // (b333ps simulator's things: [{ id, n }], held in the locker beside its save, server/b3locker.mjs)
export const hasOw = o => o.pokemon.length > 0 || o.items.length > 0 || o.money > 0 || o.coins > 0;
export const offerEmpty = o => !hasBc(o) && !hasPk(o) && !hasSt(o) && !hasMs(o) && !hasFg(o) && !hasPt(o) && !hasB3(o) && !hasOw(o);

/** The hold / give-back paths of the kinds the server keeps, each on the player's OWN row and under any holder id: a
 *  trade's id, or a spectator bet's ('bet:<bid>', server/bets.mjs: a staked thing is held the same way until the bet lands,
 *  then sold to the bank). Each is one guarded write on one row and safe to run again ('done' when nothing is left to do).
 *    bc  the account row's `tradeHeld[id]` (Battlecards cards, packs, dust, gold)      bcHold(user, id, {cards,packs,dust,gold})
 *    pk  the Pocket collection's `escrow[id]`                                            pkHold(user, id, {prints,packs,own})
 *    st  the star wallet's `th[id]`                                                       stHold(user, id, n)
 *    ms  the MicaSurvivor save's ledger (device trades0), `th[id]` beside the save        msHold(user, id, {coins,t1,t10})
 *    fg  the Poketactica figurine collection's `escrow[id]` = { ids, at, figs }           fgHold(user, id, [figId])
 *        (the figurines themselves move into the hold, whole; fgHeld(user, id) reads them back for the other side)
 *  xOut(user, id, get): what is held comes back (get null), or is swapped for `get` (an empty `get`: it is gone, as a
 *  bet's goods are once they have been sold). deliver(user, entry): a bundle into the overworld's delivery box. */
export function makeHolds({ store, now, maxOwned = 999, setWhy = () => {} }) {
	// ---------- one row, one guarded write ----------
	/** The account row (Battlecards): read, change, write only if nobody wrote in between. fn(user) -> true to write, false to stop, 'done' if there is nothing to do. */
	const account = async (user, fn) => {
		for (let i = 0; i < 6; i++) {
			const cur = await store.getWithLength(user); if (!cur.value) return false;
			const u = cur.value, r = fn(u); if (r === 'done') return true; if (!r) return false;
			if (await store.setIfLength(user, u, cur.n)) return true;
		}
		return false;
	};
	/** The Pocket collection row: the same, on its `rev`. fn(col) -> the new collection, null to stop, 'done'. */
	const pocket = async (user, fn) => {
		for (let i = 0; i < 6; i++) {
			// (a player who has never opened Pocket Enhanced signed in has no collection there yet: a trade gives them a new player's)
			const row = (await store.get('pkcol:' + user)) || { rev: 0, col: newCollection(), ids: [] }, col = cleanCollection(row.col); if (!col) return false;
			const next = fn(col); if (next === 'done') return true; if (!next) return false;
			if (await store.setIfRev('pkcol:' + user, { ...row, rev: (row.rev || 0) + 1, col: next, at: now }, row.rev || 0)) return true;
		}
		return false;
	};
	/** The delivery box of a player's game. */
	const deliver = async (user, entry) => {
		for (let i = 0; i < 6; i++) {
			const row = (await store.get('owtrade:' + user)) || { rev: 0, list: [] };
			if (row.list.some(e => e.id === entry.id)) return true;   // (already there: this step ran before)
			if (await store.setIfRev('owtrade:' + user, { rev: row.rev + 1, list: [...row.list, entry].slice(-40) }, row.rev)) return true;
		}
		return false;
	};

	// ---------- the kinds, as hold / give back / swap on a player's own row ----------
	const bcHold = (user, id, o) => account(user, u => {
		u.tradeHeld = u.tradeHeld || {}; if (u.tradeHeld[id]) return 'done'; if ((u.packs || 0) < o.packs || (u.dust || 0) < o.dust || (u.gold || 0) < o.gold) return false;
		for (const [cid, n] of Object.entries(o.cards)) if (((u.collection || {})[cid] || 0) < n) return false;
		u.collection = u.collection || {};
		for (const [cid, n] of Object.entries(o.cards)) { u.collection[cid] -= n; if (!u.collection[cid]) delete u.collection[cid]; }
		u.packs = (u.packs || 0) - o.packs; if (o.dust) u.dust = (u.dust || 0) - o.dust; if (o.gold) u.gold = (u.gold || 0) - o.gold;
		u.tradeHeld[id] = { cards: o.cards, packs: o.packs, dust: o.dust, gold: o.gold }; return true;
	});
	const bcOut = (user, id, get) => account(user, u => {
		const held = u.tradeHeld && u.tradeHeld[id]; if (!held) return 'done';
		const add = get || held; u.collection = u.collection || {};
		for (const [cid, n] of Object.entries(add.cards || {})) u.collection[cid] = Math.min(maxOwned, (u.collection[cid] || 0) + n);
		u.packs = (u.packs || 0) + (add.packs || 0); if (add.dust) u.dust = (u.dust || 0) + add.dust; if (add.gold) u.gold = (u.gold || 0) + add.gold; delete u.tradeHeld[id]; if (!Object.keys(u.tradeHeld).length) delete u.tradeHeld; return true;
	});
	// (a side that offered nothing of a kind still receives through a hold of nothing, so "is it still held?" answers for every row alike)
	const pkHold = (user, id, pk) => pocket(user, c => ((c.escrow || {})[id] ? 'done' : PK.holdBundle(c, id, pk, now)));
	const pkOut = (user, id, get) => pocket(user, c => (!(c.escrow || {})[id] ? 'done' : get ? PK.receiveBundle(c, id, get) : PK.releaseBundle(c, id)));
	// stars: the wallet's counters only grow (site/stars.js), so a trade is counted as one more device, STAR_DEVICE: what
	// trades took is added to its "spent", what they gave to its "earned". `th` on the row says which trades hold how
	// many, so each step runs once however often it is called. One guarded write on the one row, like the others.
	const starRow = async (user, fn) => {
		for (let i = 0; i < 6; i++) {
			const cur = await store.get('stars:' + user), rev = (cur && Number.isInteger(cur.rev) && cur.rev > 0) ? cur.rev : 0, w = cleanWallet(cur), th = { ...((cur && cur.th) || {}) };
			const r = fn(w, th); if (r === 'done') return true; if (!r) return false;
			const notes = walletNotes(cur); delete notes.th; if (Object.keys(th).length) notes.th = th;   // (its own note as it now is; the others kept)
			if (await store.setIfRev('stars:' + user, { rev: rev + 1, e: w.e, s: w.s, at: now, ...notes }, rev)) return true;
		}
		return false;
	};
	const stHold = (user, id, n) => starRow(user, (w, th) => { if (id in th) return 'done'; if (balance(w) < n) return false; if (n) w.s[STAR_DEVICE] = (w.s[STAR_DEVICE] || 0) + n; th[id] = n; return true; });
	const stOut = (user, id, get) => starRow(user, (w, th) => { if (!(id in th)) return 'done'; const n = get != null ? get : th[id]; if (n) w.e[STAR_DEVICE] = (w.e[STAR_DEVICE] || 0) + n; delete th[id]; return true; });
	// MicaSurvivor coins and tickets: its save keeps a ledger like the star wallet's (micasurvivor/js/core/db.js: save.led[device]
	// = { c|t1|t10: [earned, spent] }, counters that only grow; the balance is the sum, and the game's own merge takes
	// the larger of each counter). So a trade is one more device in that ledger, MS_DEVICE, and a game with an older copy
	// open merges it in instead of writing over it. `th` on the row (beside the save) says which trades hold how much.
	// A player with no MicaSurvivor save has no ledger to count in: a trade with coins or tickets in it is refused.
	const MS_CUR = { c: [sv => sv.coins, (sv, v) => { sv.coins = v; }, 'coins'], t1: [sv => (sv.tickets || {}).t1, (sv, v) => { sv.tickets.t1 = v; }, 't1'], t10: [sv => (sv.tickets || {}).t10, (sv, v) => { sv.tickets.t10 = v; }, 't10'] };
	const msNum = v => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0);
	const msSum = (led, k) => { let n = 0; for (const d in led) { const e = led[d] && led[d][k]; if (e) n += msNum(e[0]) - msNum(e[1]); } return n; };
	const msAdd = (led, dev, k, d) => { if (!d) return; const e = (led[dev] = led[dev] || {}), p = (e[k] = e[k] || [0, 0]); if (d > 0) p[0] = msNum(p[0]) + d; else p[1] = msNum(p[1]) - d; };
	const msRow = async (user, fn) => {
		for (let i = 0; i < 6; i++) {
			const row = await store.get('micasurvivor:' + user); if (!row || !row.save || typeof row.save !== 'object') { setWhy(`${user} has not played MicaSurvivor yet, so cannot trade its coins or tickets`); return false; }
			const sv = JSON.parse(JSON.stringify(row.save)), th = { ...(row.th || {}) }; sv.tickets = sv.tickets && typeof sv.tickets === 'object' ? sv.tickets : { t1: 0, t10: 0 };
			// the ledger as the game reads it: none yet = the balance is its base; one that does not add up to the balance = the difference is an older version's
			let led = sv.led && typeof sv.led === 'object' && !Array.isArray(sv.led) ? sv.led : null;
			if (!led) { led = { base: {} }; for (const k in MS_CUR) led.base[k] = [msNum(MS_CUR[k][0](sv)), 0]; }
			else for (const k in MS_CUR) msAdd(led, 'old', k, msNum(MS_CUR[k][0](sv)) - Math.max(0, msSum(led, k)));
			sv.led = led;
			const r = fn(led, th); if (r === 'done') return true; if (!r) return false;
			for (const k in MS_CUR) MS_CUR[k][1](sv, Math.max(0, msSum(led, k)));
			const next = { ...row, rev: (row.rev || 0) + 1, save: sv, updated_at: now }; if (Object.keys(th).length) next.th = th; else delete next.th;
			if (await store.setIfRev('micasurvivor:' + user, next, row.rev || 0)) return true;
		}
		return false;
	};
	const msHold = (user, id, o) => msRow(user, (led, th) => { if (id in th) return 'done'; const held = {}; for (const k in MS_CUR) { const n = o[MS_CUR[k][2]] || 0; if (Math.max(0, msSum(led, k)) < n) return false; held[k] = n; } for (const k in held) msAdd(led, MS_DEVICE, k, -held[k]); th[id] = held; return true; });
	const msOut = (user, id, get) => msRow(user, (led, th) => { if (!(id in th)) return 'done'; const add = get ? { c: get.coins || 0, t1: get.t1 || 0, t10: get.t10 || 0 } : th[id]; for (const k in MS_CUR) msAdd(led, MS_DEVICE, k, msNum(add[k])); delete th[id]; return true; });
	// Poketactica figurines: one of a kind, so a hold moves the figurines themselves (whole: EXP, move pool, equipped
	// four) out of `figs` into `escrow[id].figs`, on the ptfig row's rev. The page's sync (poketactica/js/figcol.js
	// merge3Figs) takes the account's escrow as it is and lets a figurine the account let go stay gone.
	const figRow = async (user, fn) => {
		for (let i = 0; i < 6; i++) {
			const row = (await store.get('ptfig:' + user)) || { rev: 0, figs: newFigs(), ids: [] }, col = cleanFigs(row.figs); if (!col) return false;
			const next = fn(col); if (next === 'done') return true; if (!next) return false;
			if (await store.setIfRev('ptfig:' + user, { ...row, rev: (row.rev || 0) + 1, figs: next, at: now }, row.rev || 0)) return true;
		}
		return false;
	};
	// Poketactica GOODS ride the same hold (owner, 2026-11-25): `pt` names them by kind and uid, and they move, whole (a
	// held item with its level and gemstones), into `escrow[id].things`. `room`: how many of each kind are coming the
	// other way; a side with no room for them is refused before anything is swapped, so nothing is ever dropped.
	const fgHold = (user, id, ids, pt = [], room = null) => figRow(user, c => {
		if ((c.escrow || {})[id]) return 'done';
		ids = (ids || []).map(f => (typeof f === 'object' ? f.id : f));
		if (ids.some(fid => !c.figs[fid])) { setWhy(`${user} no longer has a figurine they offered`); return false; }
		const figs = { ...c.figs }, held = ids.map(fid => figs[fid]); for (const fid of ids) delete figs[fid];
		const items = { ...(c.items || {}) }, gear = { ...(c.gear || {}) }, gems = { ...(c.gems || {}) }, mm = cleanMm(c.mm), store = { ...mm.store };
		const things = { items: {}, gear: {}, gems: {}, store: {} };
		for (const x of pt || []) {
			const from = x.k === 'item' ? items : x.k === 'gem' ? gems : x.k === 'store' ? store : null;
			if (!from || from[x.uid] == null) { setWhy(`${user} no longer has an item they offered`); return false; }
			things[x.k === 'item' ? 'items' : x.k === 'gem' ? 'gems' : 'store'][x.uid] = from[x.uid]; delete from[x.uid];
			if (x.k === 'item' && gear[x.uid]) { things.gear[x.uid] = gear[x.uid]; delete gear[x.uid]; }
		}
		if (room && (Object.keys(items).length + (room.items | 0) > MAX_ITEMS || Object.keys(gems).length + (room.gems | 0) > MAX_GEMS || Object.keys(store).length + (room.store | 0) > MM_STORE_MAX)) {
			setWhy(`${user} has no room for what they would receive${Object.keys(store).length + (room.store | 0) > MM_STORE_MAX ? ' (the Mystery Maze storage holds ' + MM_STORE_MAX + ')' : ''}`); return false;
		}
		const any = (pt || []).length > 0;
		return { ...c, figs, ...(any ? { items, gear, gems, mm: { ...mm, store } } : {}), escrow: { ...(c.escrow || {}), [id]: { ids, at: now, figs: held, ...(any ? { things } : {}) } } };
	});
	// get: null (what was held comes back), a list of figurines (the old form: a bet's), or { figs, things } (a swap)
	const fgOut = (user, id, get) => figRow(user, c => {
		const held = (c.escrow || {})[id]; if (!held) return 'done';
		const figs = { ...c.figs }, inFigs = get == null ? held.figs || [] : Array.isArray(get) ? get : get.figs || [];
		for (const f of inFigs.map(cleanFig).filter(Boolean)) figs[f.id] = f;
		const th = cleanThings(get == null ? held.things : Array.isArray(get) ? null : get.things);
		const escrow = { ...c.escrow }; delete escrow[id];
		const next = { ...c, figs };
		if (th) {
			// (each arrives under its own uid; one this collection already uses gets a letter more, and an item's level goes with it)
			const items = { ...(c.items || {}) }, gear = { ...(c.gear || {}) }, gems = { ...(c.gems || {}) }, mm = cleanMm(c.mm), store = { ...mm.store };
			const put = (map, uid, v) => { let u = uid; for (let i = 0; map[u] != null && i < 8; i++) u += 'x'; map[u] = v; return u; };
			for (const [uid, gid] of Object.entries(th.items)) { const u = put(items, uid, gid); if (th.gear[uid]) gear[u] = th.gear[uid]; }
			for (const [uid, s] of Object.entries(th.gems)) put(gems, uid, s);
			for (const [uid, mid] of Object.entries(th.store)) put(store, uid, mid);
			Object.assign(next, { items, gear, gems, mm: { ...mm, store } });
		}
		if (Object.keys(escrow).length) next.escrow = escrow; else delete next.escrow;
		return next;
	});
	const fgHeld = async (user, id) => { const row = await store.get('ptfig:' + user), c = row && cleanFigs(row.figs), h = c && c.escrow && c.escrow[id]; return h ? h.figs || [] : null; };
	const ptHeld = async (user, id) => { const row = await store.get('ptfig:' + user), c = row && cleanFigs(row.figs), h = c && c.escrow && c.escrow[id]; return (h && h.things) || null; };
	/** The goods a player names, as their own row says they are: [summary], or null when one is not theirs (or is held). */
	const ptOf = async (user, list) => {
		if (!(list || []).length) return [];
		const row = await store.get('ptfig:' + user), c = row && cleanFigs(row.figs); if (!c) return null;
		const out = list.map(x => ptSummary(c, x));
		return out.every(Boolean) ? out : null;
	};
	/** The figurines a player names, as their own row says they are: [summary], or null when one is not theirs (or held). */
	const figsOf = async (user, list) => {
		const ids = (list || []).map(f => f.id); if (!ids.length) return [];
		const row = await store.get('ptfig:' + user), c = row && cleanFigs(row.figs); if (!c) return null;
		return ids.every(fid => c.figs[fid]) ? ids.map(fid => figSummary(c.figs[fid])) : null;
	};
	// b333ps simulator's things (owner, 2026-12-07): they are in the LOCKER on the save's row (server/b3locker.mjs), and a
	// hold moves them from its `hold` to its `esc[id]`, on the row's rev. The save beside it is never touched: the game
	// puts things in the locker itself (a parcel, with a day slept on), and asks for them back. A player who has never
	// played may still receive: the row is made, with no save on it.
	const b3Row = async (user, fn) => {
		for (let i = 0; i < 6; i++) {
			const key = 'b3:' + user + ':save', row = await store.get(key), L = cleanLocker(row && row.locker);
			const r = fn(L); if (r === 'done') return true; if (!r) return false;
			if (await store.setIfRev(key, { ...(row || { save: null, prev: null }), rev: ((row && row.rev) || 0) + 1, locker: L, updated_at: now }, (row && row.rev) || 0)) return true;
		}
		return false;
	};
	const b3Hold = (user, id, list) => b3Row(user, L => { if (L.esc[id]) return 'done'; list = b3Items(list); if (!b3Has(L, list)) { setWhy(`${user} no longer has a b333ps thing they offered`); return false; } b3Sub(L, list); L.esc[id] = b3Map(list); return true; });
	// get: null (what was held comes back), or a list (it is swapped for that: an empty one, and it is gone)
	const b3Out = (user, id, get) => b3Row(user, L => { if (!L.esc[id]) return 'done'; b3Add(L, get == null ? b3List(L.esc[id]) : b3Items(get)); delete L.esc[id]; return true; });
	/** The things a player names, if their locker has them all: the list, cleaned; or null. */
	const b3Of = async (user, list) => { list = b3Items(list); if (!list.length) return []; const row = await store.get('b3:' + user + ':save'), L = cleanLocker(row && row.locker); return b3Has(L, list) ? list : null; };
	/** Has this player's locker room for these kinds of thing? (It is bounded.) */
	const b3Fits = async (user, list) => { const row = await store.get('b3:' + user + ':save'); return b3Room(cleanLocker(row && row.locker), b3Items(list)); };
	return { account, pocket, starRow, msRow, figRow, deliver, bcHold, bcOut, pkHold, pkOut, stHold, stOut, msHold, msOut, fgHold, fgOut, fgHeld, figsOf, ptHeld, ptOf, b3Hold, b3Out, b3Of, b3Fits };
}

export async function handleTrade(ctx) {
	const { action, body, store, username, json, now, maxOwned = 999 } = ctx;
	const bcRarity = typeof ctx.bcRarity === 'function' ? ctx.bcRarity : () => null;   // (a Battlecards card's rarity: server/pool-rarity.json, from mp.mjs)
	if (!username) return json({ error: 'not logged in' }, 401);
	let why = '';   // (why a hold was refused, when the step can say)
	const TKEY = id => 'xtrade:' + id, sideOf = (t, u) => (t.a === u ? 'A' : t.b === u ? 'B' : null), other = s => (s === 'A' ? 'B' : 'A'), who = (t, s) => (s === 'A' ? t.a : t.b);

	const H = makeHolds({ store, now, maxOwned, setWhy: w => { why = w; } }), deliver = H.deliver;
	/** Change the trade row only if it is still as read. -> the trade as written, or null. */
	const step = async (t, patch) => { const next = { ...t, ...patch, rev: t.rev + 1, lastActive: now }; return (await store.setIfRev(TKEY(t.id), next, t.rev)) ? next : null; };
	// (the kinds, as hold / give back / swap on each side's own row: makeHolds above)
	const bcHold = (t, s) => H.bcHold(who(t, s), t.id, t['offer' + s]), bcOut = (t, s, get) => H.bcOut(who(t, s), t.id, get);
	const pkHold = (t, s) => H.pkHold(who(t, s), t.id, t['offer' + s].pk), pkOut = (t, s, get) => H.pkOut(who(t, s), t.id, get);
	const stHold = (t, s) => H.stHold(who(t, s), t.id, t['offer' + s].stars), stOut = (t, s, get) => H.stOut(who(t, s), t.id, get);
	const msHold = (t, s) => H.msHold(who(t, s), t.id, t['offer' + s].ms), msOut = (t, s, get) => H.msOut(who(t, s), t.id, get);
	const anyMs = t => hasMs(t.offerA) || hasMs(t.offerB);
	const anyB3 = t => hasB3(t.offerA) || hasB3(t.offerB);
	const b3Hold = (t, s) => H.b3Hold(who(t, s), t.id, t['offer' + s].b3 || []), b3Out = (t, s, get) => H.b3Out(who(t, s), t.id, get);
	const anyFg = t => hasFg(t.offerA) || hasFg(t.offerB) || hasPt(t.offerA) || hasPt(t.offerB);   // (figurines or goods: one hold on the collection's row)
	const ptCount = o => { const n = { items: 0, gems: 0, store: 0 }; for (const x of o.pt || []) n[x.k === 'item' ? 'items' : x.k === 'gem' ? 'gems' : 'store']++; return n; };
	const fgHold = (t, s) => H.fgHold(who(t, s), t.id, t['offer' + s].fg, t['offer' + s].pt || [], ptCount(t['offer' + other(s)])), fgOut = (t, s, get) => H.fgOut(who(t, s), t.id, get);
	const touches = (t, s, kind) => (kind === 'bc' ? hasBc(t.offerA) || hasBc(t.offerB) : kind === 'st' ? hasSt(t.offerA) || hasSt(t.offerB) : hasPk(t.offerA) || hasPk(t.offerB));

	/** Carry a trade on from wherever it stands. Safe to call any number of times, by either player. */
	const settle = async t => {
		for (let guard = 0; guard < 8 && t; guard++) {
			if (t.phase === 'talk' && t.goAt && t.acceptA && t.acceptB && now >= t.goAt) { t = await step(t, { phase: 'hold' }) || await store.get(TKEY(t.id)); continue; }   // (the countdown ran out with both still locked in)
			if (t.phase === 'hold') {
				let ok = true;
				for (const s of ['A', 'B']) {
					if (ok && touches(t, s, 'bc')) ok = await bcHold(t, s);
					if (ok && touches(t, s, 'pk')) ok = await pkHold(t, s);
					if (ok && touches(t, s, 'st')) ok = await stHold(t, s);
					if (ok && anyMs(t)) ok = await msHold(t, s);
					if (ok && anyFg(t)) ok = await fgHold(t, s);
					if (ok && anyB3(t)) ok = await b3Hold(t, s);
				}
				// (the figurines held, whole, noted on the trade: each side receives the other's, and a row swapped first no longer has them)
				const figs = {}; if (ok && anyFg(t)) for (const s of ['A', 'B']) { figs['fgHeld' + s] = (await H.fgHeld(who(t, s), t.id)) || []; const th = await H.ptHeld(who(t, s), t.id); if (th) figs['ptHeld' + s] = th; }
				t = await step(t, ok ? { phase: 'wait', waitAt: now, ...figs } : { phase: 'cancelled', why: why || 'an offer is no longer valid' }) || await store.get(TKEY(t.id));
			} else if (t.phase === 'wait') {
				const need = s => hasOw(t['offer' + s]) && !t['depo' + s];
				if (!need('A') && !need('B')) t = await step(t, { phase: 'deliver' }) || await store.get(TKEY(t.id));
				else if (now - (t.waitAt || 0) > WAIT_MS) t = await step(t, { phase: 'cancelled', why: 'a player did not hand over in time' }) || await store.get(TKEY(t.id));
				else return t;
			} else if (t.phase === 'deliver') {
				let ok = true;
				for (const s of ['A', 'B']) {
					const got = t['offer' + other(s)];
					if (ok && touches(t, s, 'bc')) ok = await bcOut(t, s, { cards: got.cards, packs: got.packs, dust: got.dust, gold: got.gold });
					if (ok && touches(t, s, 'pk')) ok = await pkOut(t, s, got.pk);
					if (ok && touches(t, s, 'st')) ok = await stOut(t, s, got.stars);
					if (ok && anyMs(t)) ok = await msOut(t, s, got.ms);
					if (ok && anyFg(t)) ok = await fgOut(t, s, { figs: t['fgHeld' + other(s)] || [], things: t['ptHeld' + other(s)] || null });
					if (ok && anyB3(t)) ok = await b3Out(t, s, got.b3 || []);
					if (ok && hasOw(got)) ok = await deliver(who(t, s), { id: t.id, from: who(t, other(s)), pokemon: got.pokemon, items: got.items, ...(got.money ? { money: got.money } : {}), ...(got.coins ? { coins: got.coins } : {}), at: now });
				}
				if (!ok) return t;   // (a row was busy: the next call carries on)
				t = await step(t, { phase: 'done', done: true }) || await store.get(TKEY(t.id));
			} else if (t.phase === 'cancelled' && !t.released) {
				let ok = true;
				for (const s of ['A', 'B']) {
					if (ok) ok = await bcOut(t, s, null);
					if (ok) ok = await pkOut(t, s, null);
					if (ok) ok = await stOut(t, s, null);
					if (ok && anyMs(t)) ok = (await store.get('micasurvivor:' + who(t, s))) ? await msOut(t, s, null) : true;   // (no save: nothing of theirs was ever held)
					if (ok && anyFg(t)) ok = await fgOut(t, s, null);
					if (ok && anyB3(t)) ok = await b3Out(t, s, null);
					// Pokémon and items a side had already handed over come back to that side's own delivery box
					if (ok && t['depo' + s] && hasOw(t['offer' + s])) ok = await deliver(who(t, s), { id: t.id + ':back', from: who(t, s), back: true, pokemon: t['offer' + s].pokemon, items: t['offer' + s].items, ...(t['offer' + s].money ? { money: t['offer' + s].money } : {}), ...(t['offer' + s].coins ? { coins: t['offer' + s].coins } : {}), at: now });
				}
				if (!ok) return t;
				t = await step(t, { released: true, cancelled: true }) || await store.get(TKEY(t.id));
			} else return t;
		}
		return t;
	};
	const view = t => (t ? { id: t.id, a: t.a, b: t.b, offerA: t.offerA, offerB: t.offerB, acceptA: !!t.acceptA, acceptB: !!t.acceptB, goIn: t.phase === 'talk' && t.goAt && t.acceptA && t.acceptB ? Math.max(0, t.goAt - now) : null, phase: t.phase, done: t.phase === 'done', cancelled: t.phase === 'cancelled', why: t.why || null, depoA: !!t.depoA, depoB: !!t.depoB, waitLeft: t.phase === 'wait' ? Math.max(0, WAIT_MS - (now - (t.waitAt || 0))) : null, worthA: offerWorth(t.offerA, bcRarity), worthB: offerWorth(t.offerB, bcRarity) } : null);
	const load = async id => { const t = /^[A-Za-z0-9]{6,40}$/.test(String(id || '')) ? await store.get(TKEY(id)) : null; if (!t || !t.rev) return null; for (const k of ['offerA', 'offerB']) { const o = t[k] || {}; o.dust = o.dust || 0; o.gold = o.gold || 0; o.stars = o.stars || 0; o.pk = o.pk || { prints: {}, packs: 0 }; o.pk.own = o.pk.own || {}; o.ms = o.ms || { coins: 0, t1: 0, t10: 0 }; o.fg = o.fg || []; o.pt = o.pt || []; o.b3 = o.b3 || []; o.money = o.money || 0; o.coins = o.coins || 0; t[k] = o; } return t; };   // (a window opened before dust, gold, stars and booster packs could be offered has none)
	const closePtr = async t => { for (const u of [t.a, t.b]) { const p = await store.get('tradeptr:' + u); if (p && p.id === t.id) await store.delete('tradeptr:' + u); } };

	// ---------- the delivery box (the overworld game empties it) ----------
	if (action === 'trade-box') { const row = await store.get('owtrade:' + username); return json({ deliveries: (row && row.list) || [] }); }
	if (action === 'trade-box-ack') {
		const ids = new Set((Array.isArray(body.ids) ? body.ids : []).map(String).slice(0, 60));
		for (let i = 0; i < 6; i++) {
			const row = await store.get('owtrade:' + username); if (!row || !row.list.some(e => ids.has(e.id))) return json({ ok: true });
			if (await store.setIfRev('owtrade:' + username, { rev: row.rev + 1, list: row.list.filter(e => !ids.has(e.id)) }, row.rev)) return json({ ok: true });
		}
		return json({ error: 'busy: try again' }, 409);
	}

	// ---------- opening a window ----------
	if (action === 'trade-open') {
		const from = String(body.from || ''), list = (await store.get('challenge:' + username)) || [];
		const ch = list.find(c => c.from === from && c.type === 'trade' && now - c.ts < ctx.challengeMs);
		if (!ch) return json({ error: 'that trade request expired' }, 404);
		await store.setJSON('challenge:' + username, list.filter(c => !(c.from === from && c.type === 'trade')));
		const id = ctx.randCode() + ctx.randCode();
		const t = { rev: 1, id, a: from, b: username, offerA: emptyOffer(), offerB: emptyOffer(), acceptA: false, acceptB: false, phase: 'talk', createdAt: now, lastActive: now };
		await store.setJSON(TKEY(id), t);
		await store.setJSON('tradeptr:' + from, { id, ts: now }); await store.setJSON('tradeptr:' + username, { id, ts: now });
		return json({ tradeId: id, trade: view(t) });
	}
	// the requester polls this to find the window the other player opened; and a player who reloads finds a trade still owed to them
	if (action === 'trade-mine') {
		// anything still held for a trade in my own rows is carried on first (a trade whose pointer has gone, or that was
		// swept: with no trade left to belong to, what I put up comes back to me)
		const acct = await store.get(username), pkrow = await store.get('pkcol:' + username), pkc = pkrow ? cleanCollection(pkrow.col) : null;
		const strow = await store.get('stars:' + username), msrow = await store.get('micasurvivor:' + username), fgrow = await store.get('ptfig:' + username), fgc = fgrow ? cleanFigs(fgrow.figs) : null;
		const b3row = await store.get('b3:' + username + ':save'), b3l = cleanLocker(b3row && b3row.locker);
		for (const tid of new Set([...Object.keys((acct && acct.tradeHeld) || {}), ...Object.keys((pkc && pkc.escrow) || {}), ...Object.keys((strow && strow.th) || {}), ...Object.keys((msrow && msrow.th) || {}), ...Object.keys((fgc && fgc.escrow) || {}), ...Object.keys(b3l.esc)].filter(id => !id.startsWith('bet:') && !id.startsWith('sell:') && !id.startsWith('sellback:')))) {   // (a spectator bet's holds are the bet's to finish: server/bets.mjs)
			const lt = await load(tid);
			if (lt) await settle(lt);
			else { const ghost = { id: tid, a: username, b: username }; await bcOut(ghost, 'A', null); await pkOut(ghost, 'A', null); await stOut(ghost, 'A', null); if (msrow) await msOut(ghost, 'A', null); if (fgc) await fgOut(ghost, 'A', null); await b3Out(ghost, 'A', null); }
		}
		const ptr = await store.get('tradeptr:' + username); if (!ptr) return json({ tradeId: null });
		let t = await load(ptr.id);
		if (t) t = await settle(t);
		if (!t || t.phase === 'done' || (t.phase === 'cancelled' && t.released)) { await store.delete('tradeptr:' + username); return json({ tradeId: null, last: view(t) }); }
		return json({ tradeId: t.id, trade: view(t), role: sideOf(t, username) === 'A' ? 'a' : 'b' });
	}

	let t = await load(body.id);
	if (action === 'trade-poll') {
		if (!t) return json({ gone: true });
		if (!sideOf(t, username)) return json({ error: 'not your trade' }, 403);
		if (t.phase === 'talk' && now - (t.lastActive || 0) > TRADE_IDLE_MS) t = await step(t, { phase: 'cancelled', why: 'nobody was there' }) || t;
		t = await settle(t);
		if (t.phase === 'done' || (t.phase === 'cancelled' && t.released)) await closePtr(t);
		return json({ trade: view(t) });
	}
	if (action === 'trade-cancel') {
		if (!t || !sideOf(t, username)) return json({ ok: true });
		// (once delivery has begun there is nothing to cancel: the trade is carried through)
		if (t.phase === 'talk' || t.phase === 'hold' || t.phase === 'wait') t = await step(t, { phase: 'cancelled', why: `${username} cancelled` }) || await load(t.id);
		t = await settle(t);
		if (t.phase === 'done' || (t.phase === 'cancelled' && t.released)) await closePtr(t);
		return json({ ok: true, trade: view(t) });
	}
	if (!t || t.phase === 'done' || t.phase === 'cancelled') return json({ error: 'trade closed', closed: true, trade: view(t) }, 409);
	const side = sideOf(t, username); if (!side) return json({ error: 'not your trade' }, 403);

	if (action === 'trade-update') {
		if (t.phase !== 'talk') return json({ error: 'the trade is being carried out', trade: view(t) }, 409);
		// (any change unlocks both, and stops a countdown. Both players may change their offers in the same moment: the
		// write that lost the race is made again on the trade as it now stands, so neither change is dropped.)
		const offer = sanitizeOffer(body.offer); let next = null;
		// (a key or story item cannot be put up: the whole change is refused, so the window shows the offer as it was)
		const keyItems = offer.items.filter(it => !itemTradeable(it.id)).map(it => it.id);
		if (keyItems.length) return json({ error: `key items cannot be traded: ${keyItems.join(', ')}`, untradeable: keyItems, trade: view(t) }, 400);
		// (figurines: only my own, as my row says they are)
		if (hasFg(offer)) { const fg = await H.figsOf(username, offer.fg); if (!fg) return json({ error: 'that figurine is not yours to trade', trade: view(t) }, 400); offer.fg = fg; }
		// (Poketactica goods: only my own, in my bag: one a figurine wears is not in it)
		if (hasPt(offer)) { const pt = await H.ptOf(username, offer.pt); if (!pt) return json({ error: 'that item is not yours to trade (one a figurine is wearing comes off first)', trade: view(t) }, 400); offer.pt = pt; }
		// (b333ps things: only what my locker has; and only what the other's has room for is the hold's to say)
		if (hasB3(offer)) { const b3 = await H.b3Of(username, offer.b3); if (!b3) return json({ error: 'that is not in your b333ps Inventory (send it from the phone in the game first)', trade: view(t) }, 400); offer.b3 = b3; }
		for (let i = 0; i < 5 && !next; i++) {
			if (i) { t = await load(t.id); if (!t || t.phase !== 'talk') return json({ error: 'the trade is being carried out', trade: view(t) }, 409); }
			next = await step(t, { ['offer' + side]: offer, acceptA: false, acceptB: false, goAt: 0 });
		}
		return json({ trade: view(next || await load(t.id)) });
	}
	if (action === 'trade-lock') {
		if (t.phase !== 'talk') return json({ trade: view(await settle(t)) });
		const mine = body.accepted !== false, both = mine && t['accept' + other(side)];
		if (both && offerEmpty(t.offerA) && offerEmpty(t.offerB)) return json({ trade: view(t), error: 'there is nothing in this trade' });
		// (count: this window shows a countdown. Both locked in then starts it instead of the trade; backing out stops it.)
		const wait = both && (body.count === true || t.count === true);
		let next = await step(t, { ['accept' + side]: mine, ...(body.count === true ? { count: true } : {}), ...(both ? (wait ? { goAt: now + COUNTDOWN_MS } : { phase: 'hold' }) : { goAt: 0 }) });
		if (!next) {
			// the trade was written in between. If only the other player's lock changed (both pressed at once), the offers I
			// looked at are the offers still: lock in on the trade as it stands. If an offer changed, I must look again.
			const cur = await load(t.id), same = cur && cur.phase === 'talk' && JSON.stringify([cur.offerA, cur.offerB]) === JSON.stringify([t.offerA, t.offerB]);
			if (!same) return json({ trade: view(cur), error: 'the offer changed: look again' });
			const both2 = mine && cur['accept' + other(side)], wait2 = both2 && (body.count === true || cur.count === true);
			if (both2 && offerEmpty(cur.offerA) && offerEmpty(cur.offerB)) return json({ trade: view(cur), error: 'there is nothing in this trade' });
			next = await step(cur, { ['accept' + side]: mine, ...(body.count === true ? { count: true } : {}), ...(both2 ? (wait2 ? { goAt: now + COUNTDOWN_MS } : { phase: 'hold' }) : { goAt: 0 }) });
			if (!next) return json({ trade: view(await load(t.id)), error: 'the offer changed: look again' });
		}
		next = await settle(next);
		if (next.phase === 'done' || (next.phase === 'cancelled' && next.released)) await closePtr(next);
		return json({ trade: view(next), ...(next.phase === 'cancelled' ? { error: next.why } : {}) });
	}
	// my game has taken my Pokémon and items out of my save: they are the trade's now
	if (action === 'trade-deposit') {
		if (t.phase !== 'wait') return json({ error: 'the trade is not waiting for that', trade: view(t) }, 409);
		let next = t['depo' + side] ? t : await step(t, { ['depo' + side]: true });
		if (!next) next = await load(t.id);
		next = await settle(next);
		if (next.phase === 'done') await closePtr(next);
		return json({ trade: view(next), deposited: !!next['depo' + side] });
	}
	return json({ error: 'unknown action' }, 400);
}
