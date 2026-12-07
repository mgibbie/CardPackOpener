// b333ps/js/locker.js — his Inventory on the account, from the game's side. (Owner, 2026-12-07: "i want all of the items
// synced with the overall inventory of the game and made to be tradeable and bettable".) No DOM, no network: the rules.
// The account's side is server/b3locker.mjs; the screen is lockerbox.js; city.js makes the calls.
//
// The save is this device's, and reaches the account when a day is slept on. So:
//   OUT of the game   he puts things in a parcel on the phone (`send`); it leaves with the day he sleeps on (`posted`, with
//                     an id: day.js parcels), and the account puts it in his Inventory once, in the same write as the save.
//                     Until the account says it has it, the parcel stays `posted` and is sent again with each save.
//   INTO the game     he asks for things from his Inventory; the account sets them aside (`out[id]`) and they are put in
//                     the box at his door. `took` remembers which of those parcels are in his box, and the next save slept
//                     on tells the account, which lets them go. A parcel set aside that `took` does not know (the answer
//                     was lost, or the day was) is simply put in the box when the game next looks: nothing is lost.
//
//   newId(r = Math.random) -> a parcel's id
//   fitsBox(box, items [{ id, n }]) -> the box with them in it | null (no room for all of it)
//   settle({ box, posted, took }, view) -> { box, posted, took, arrived (things put in the box), landed (the posted
//       parcel reached the account), waiting (parcels there was no room for) }       view: what the account says
//       ({ hold [{ id, n }], out { id: [{ id, n }] }, sent [id] }), or null (nothing is known: nothing changes)
//   grown(id) -> is it something he grew (buds, a bag, a jar)? Those are worth stars: they can be bet and sold.
//       Everything else can only be traded (owner, asked: "Only what he grew").
import { INV, add } from './inventory.js';
import { itemOf } from './items.js';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
export const newId = (r = Math.random) => { let s = ''; for (let i = 0; i < 14; i++) s += LETTERS[Math.floor(r() * LETTERS.length)]; return s; };
export const grown = (id) => { const it = itemOf(id); return !!it && (it.kind === 'bud' || it.kind === 'product'); };

export function fitsBox(box, items) {
	let hold = box;
	for (const x of items || []) { if (!itemOf(x.id) || !(x.n > 0)) continue; const put = add(hold, INV.BOX, x.id, x.n); if (put.left) return null; hold = put.hold; }
	return hold;
}

export function settle(state, view) {
	let box = state.box, posted = state.posted, took = state.took.slice(), arrived = 0, landed = false, waiting = 0;
	if (!view || typeof view !== 'object') return { box, posted, took, arrived, landed, waiting };
	if (posted && posted.id && (view.sent || []).includes(posted.id)) { posted = { id: '', hold: [] }; landed = true; }
	const out = view.out && typeof view.out === 'object' ? view.out : {};
	for (const id of Object.keys(out)) {
		if (took.includes(id)) continue;
		const b = fitsBox(box, out[id]);
		if (!b) { waiting++; continue; }
		box = b; took.push(id); arrived += out[id].reduce((n, x) => n + (x.n > 0 ? x.n : 0), 0);
	}
	took = took.filter((id) => out[id]);   // (one the account no longer has set aside has been let go: the save that took it was kept)
	return { box, posted, took, arrived, landed, waiting };
}
