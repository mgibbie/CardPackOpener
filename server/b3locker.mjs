// server/b3locker.mjs — b333ps simulator's things on the account: THE LOCKER. (Owner, 2026-12-07: "i want all of the
// items synced with the overall inventory of the game and made to be tradeable and bettable".)
//
// The game's save is the DEVICE's (b333ps/js/day.js: written to the account only when a day is slept on), so the server
// never takes a thing out of a save. What the account itself holds is the locker, kept beside the save on the same row
// (`b3:<user>:save` = { rev, save, prev, locker }), so that a save and what left it are ONE guarded write:
//
//   locker { hold { itemId: n }          what is on the account now: traded, bet and sold from here (server/trade.mjs b3Hold)
//            esc  { holdId: { id: n } }  held for a trade, a bet or a sale, under that one's id
//            out  { takeId: { id: n } }  asked for by the game (b333ps-locker-take), on its way to the box at his door; gone
//                                        once a save that says it took them (`took`) is accepted
//            sent [postId, ...]          the parcels already put in the locker (a save's `posted.id`): never twice }
//
// In: a save put with `posted { id, hold }` (what he sent from the phone, leaving with the day) adds it to hold, once.
// Out: `b333ps-locker-take { id, items }` moves it hold -> out[id]; asked again with the same id it answers the same.
// No DOM, no D1: the shapes and the moves. server/mp.mjs and server/trade.mjs do the guarded writes.
import { itemOf } from '../b333ps/js/items.js';

export const B3 = Object.freeze({ KINDS: 20, EACH: 9999, HELD: 400, SENT: 40, OUT: 40 });
export const B3_ID = /^[A-Za-z0-9]{8,24}$/;
const whole = (v, max) => Math.max(0, Math.min(max, Math.floor(+v) || 0));

/** A list an offer or a request names: [{ id, n }], only things there are, each id once (added up), bounded. */
export function b3Items(a, kinds = B3.KINDS) {
	const map = new Map();
	for (const x of Array.isArray(a) ? a : []) { const id = String((x && x.id) || ''), n = whole(x && x.n, B3.EACH); if (!n || !itemOf(id)) continue; if (!map.has(id) && map.size >= kinds) continue; map.set(id, Math.min(B3.EACH, (map.get(id) || 0) + n)); }
	return [...map].map(([id, n]) => ({ id, n }));
}
/** A map { id: n } read back: only things there are, whole and above nothing. */
const cleanMap = (m, max = 1e9) => { const out = {}; for (const [id, n] of Object.entries(m && typeof m === 'object' && !Array.isArray(m) ? m : {})) { const k = whole(n, max); if (k > 0 && itemOf(id)) out[id] = k; } return out; };
export const mapOf = (list) => { const out = {}; for (const x of b3Items(list, 1e6)) out[x.id] = (out[x.id] || 0) + x.n; return out; };
export const listOf = (map) => Object.entries(map || {}).map(([id, n]) => ({ id, n }));

export function cleanLocker(l) {
	l = l && typeof l === 'object' && !Array.isArray(l) ? l : {};
	const group = (g) => { const out = {}; for (const [k, v] of Object.entries(g && typeof g === 'object' && !Array.isArray(g) ? g : {})) if (typeof k === 'string' && k.length <= 80) out[k] = cleanMap(v); return out; };
	return { hold: cleanMap(l.hold), esc: group(l.esc), out: group(l.out), sent: (Array.isArray(l.sent) ? l.sent : []).filter((s) => typeof s === 'string' && B3_ID.test(s)).slice(-B3.SENT) };
}
export const lockerEmpty = (l) => !Object.keys(l.hold).length && !Object.keys(l.esc).length && !Object.keys(l.out).length && !l.sent.length;
export const has = (l, list) => list.every((x) => (l.hold[x.id] || 0) >= x.n);
export function add(l, list) { for (const x of list) l.hold[x.id] = Math.min(1e9, (l.hold[x.id] || 0) + x.n); return l; }
export function sub(l, list) { for (const x of list) { const n = (l.hold[x.id] || 0) - x.n; if (n > 0) l.hold[x.id] = n; else delete l.hold[x.id]; } return l; }
/** Room for more kinds of thing: the locker is bounded (B3.HELD kinds), so a row cannot be grown without end. */
export const roomFor = (l, list) => new Set([...Object.keys(l.hold), ...list.map((x) => x.id)]).size <= B3.HELD;

/** A save's parcel (`posted`), put in the locker once. -> true when it was added now. */
export function post(l, posted) {
	if (!posted || typeof posted !== 'object' || !B3_ID.test(String(posted.id || ''))) return false;
	if (l.sent.includes(posted.id)) return false;
	const list = b3Items((posted.hold || []).map((s) => ({ id: s && s.id, n: s && s.n })), 64);
	add(l, list); l.sent = [...l.sent, posted.id].slice(-B3.SENT);
	return true;
}
/** The game asks for things to be brought to his door: hold -> out[id]. -> { ok, why, items } (the same again for the same id). */
export function take(l, id, items) {
	if (!B3_ID.test(String(id || ''))) return { ok: false, why: 'bad request', items: [] };
	if (l.out[id]) return { ok: true, why: '', items: listOf(l.out[id]) };
	const list = b3Items(items, 64);
	if (!list.length) return { ok: false, why: 'nothing asked for', items: [] };
	if (Object.keys(l.out).length >= B3.OUT) return { ok: false, why: 'too much is already on its way: sleep on it first', items: [] };
	if (!has(l, list)) return { ok: false, why: 'that is not in your Inventory any more', items: [] };
	sub(l, list); l.out[id] = mapOf(list);
	return { ok: true, why: '', items: list };
}
/** A save that says it took these parcels in has been accepted: they are his now, and off the account. */
export function took(l, ids) { for (const id of Array.isArray(ids) ? ids : []) if (typeof id === 'string') delete l.out[id]; return l; }
/** What the game and the Inventory page are shown. */
export const lockerView = (l) => ({ hold: listOf(l.hold), out: Object.fromEntries(Object.entries(l.out).map(([k, v]) => [k, listOf(v)])), sent: l.sent.slice(), held: Object.values(l.esc).reduce((n, m) => n + Object.values(m).reduce((a, b) => a + b, 0), 0) });
