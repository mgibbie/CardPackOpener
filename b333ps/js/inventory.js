// b333ps/js/inventory.js — what Beeps has on him, and what is in the car's boot. (Plans/B333PS_HUSTLE_PLAN.md section 3.)
// No DOM, no three.js: the rules of carrying. city.js shows them (the Backpack screen) and keeps them with the day.
//
//   INV { SLOTS (on him), BOOT (in the car), BOX (the box at his door: what he bought on the phone, store.js) }
//   readHold(list, slots) -> a hold: [{ id, n }]      cleaned: only things there are (items.js), no more than a stack in
//       a slot, no more slots than there is room for. What a save holds, and what is read back from one.
//   count(hold, id) -> how many      room(hold, slots, id) -> how many more of it would fit
//   add(hold, slots, id, n) -> { hold, left }         into stacks of it that have room, then into empty slots; `left` did not fit
//   take(hold, id, n) -> { hold, got }                from the last stack of it first
//   move(from, to, toSlots, i, n?) -> { from, to, moved }       slot i of one into the other, as many as fit (all, or n)
//   drop(hold, i) -> { hold, dropped { id, n } | null }
//   makeBag(save) -> { inv, boot, box, send, posted, took, out() -> the same, copied }      a save's holds, to be changed in
//       play (box: store.js; send / posted / took: the parcels to and from his Inventory on the account, locker.js)
// A hold is never changed in place: each of these gives a new one (a save is not touched until the day is slept on).
import { itemOf } from './items.js';

export const INV = Object.freeze({ SLOTS: 8, BOOT: 12, BOX: 24, SEND: 24 });   // (SEND: the parcel for his Inventory on the account, locker.js)

export function readHold(list, slots) {
	const out = [];
	if (!Array.isArray(list)) return out;
	for (const it of list.slice(0, 64)) {
		if (out.length >= slots) break;
		const item = it && typeof it === 'object' ? itemOf(it.id) : null;
		if (!item || !Number.isInteger(it.n) || it.n < 1) continue;
		out.push({ id: item.id, n: Math.min(item.stack, it.n) });
	}
	return out;
}
export const count = (hold, id) => hold.reduce((n, s) => n + (s.id === id ? s.n : 0), 0);
export function room(hold, slots, id) {
	const item = itemOf(id); if (!item) return 0;
	return hold.reduce((n, s) => n + (s.id === id ? item.stack - s.n : 0), 0) + Math.max(0, slots - hold.length) * item.stack;
}
export function add(hold, slots, id, n) {
	const item = itemOf(id), out = hold.map((s) => ({ ...s }));
	let left = Number.isInteger(n) && n > 0 ? n : 0;
	if (!item) return { hold: out, left };
	for (const s of out) { if (!left) break; if (s.id !== id) continue; const fit = Math.min(left, item.stack - s.n); s.n += fit; left -= fit; }
	while (left > 0 && out.length < slots) { const fit = Math.min(left, item.stack); out.push({ id, n: fit }); left -= fit; }
	return { hold: out, left };
}
export function take(hold, id, n) {
	const out = hold.map((s) => ({ ...s }));
	let want = Number.isInteger(n) && n > 0 ? n : 0, got = 0;
	for (let i = out.length - 1; i >= 0 && want > 0; i--) { if (out[i].id !== id) continue; const t = Math.min(want, out[i].n); out[i].n -= t; want -= t; got += t; }
	return { hold: out.filter((s) => s.n > 0), got };
}
export function move(from, to, toSlots, i, n) {
	const s = from[i];
	if (!s) return { from: from.map((q) => ({ ...q })), to: to.map((q) => ({ ...q })), moved: 0 };
	const want = Number.isInteger(n) && n > 0 ? Math.min(n, s.n) : s.n, put = add(to, toSlots, s.id, want), moved = want - put.left;
	const left = from.map((q, k) => (k === i ? { ...q, n: q.n - moved } : { ...q })).filter((q) => q.n > 0);
	return { from: left, to: put.hold, moved };
}
export function drop(hold, i) {
	if (!hold[i]) return { hold: hold.map((q) => ({ ...q })), dropped: null };
	return { hold: hold.filter((q, k) => k !== i).map((q) => ({ ...q })), dropped: { ...hold[i] } };
}
export function makeBag(save) {
	const bag = { inv: readHold(save && save.inv, INV.SLOTS), boot: readHold(save && save.boot, INV.BOOT), box: readHold(save && save.box, INV.BOX), send: readHold(save && save.send, INV.SEND),
		posted: { id: (save && save.posted && typeof save.posted.id === 'string' && save.posted.id) || '', hold: readHold(save && save.posted && save.posted.hold, INV.SEND) }, took: (save && Array.isArray(save.took) ? save.took : []).filter((s) => typeof s === 'string'),
		out: () => ({ inv: bag.inv.map((s) => ({ ...s })), boot: bag.boot.map((s) => ({ ...s })), box: bag.box.map((s) => ({ ...s })), send: bag.send.map((s) => ({ ...s })), posted: { id: bag.posted.id, hold: bag.posted.hold.map((s) => ({ ...s })) }, took: bag.took.slice() }) };
	return bag;
}
