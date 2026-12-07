// b333ps/js/store.js — buying from the phone. (Owner, 2026-12-07: "be able to buy anything from my phone and it
// arrives in a box instantly outside beeps house for him to go pick up. the phone needs to be able to access all buying
// of things".) No DOM, no three.js: what the phone's Shop lists, the box, and emptying it.
//
// Everything a shop sells is here at the shop's own price (shops.js SHOP.PRICE, seedPrice; garage.js for the vehicles
// and the gear). Things he carries (items.js) go into THE BOX: a hold of its own (inventory.js INV.BOX slots, the
// save's `box`), outside his door on the home map, wherever he was when he bought. A vehicle or a piece of gear is not
// boxed: it is his at once (a vehicle is in the garage that night; gear works straight away).
//
//   shelves(save, wallet) -> [{ id, title, rows: [ROW] }]
//       ROW { id, kind: 'item' | 'garage', name, says, n (how many a buy gives), price, state: 'buy' | 'poor' | 'owned' | 'locked', needs (a rank's name, when locked) }
//       'grow' gear to grow with · 'pack' bags and jars · 'mix' things to mix in · 'seeds' the strains his rank has
//       opened · 'rides' the vehicles · 'gear' the delivery gear
//   rowOf(save, wallet, id) -> ROW | null
//   orderIn(box, id, n) -> { ok, why, box }        into the box (a new hold; the one given is not changed)
//   collect(box, inv, slots) -> { box, inv, took, left }      out of the box into his hands: as much as he can carry
//   countIn(box) -> how many things are in it
import { SHOP, seedPrice } from './shops.js';
import { STRAINS, itemOf } from './items.js';
import { shopFor } from './garage.js';
import { INV, add } from './inventory.js';
import { rankOf } from './day.js';

const F = Object.freeze;
const SHELF = F([['grow', 'Growing gear', ['soil', 'pot', 'can']], ['pack', 'Bags and jars', ['baggie', 'jar']], ['mix', 'To mix in', ['syrup', 'hotsauce', 'clamcake', 'lemonade', 'honey', 'johnny']]]);

export function shelves(save, wallet) {
	const cash = Number.isFinite(wallet) ? wallet : 0, step = rankOf(save.xp).step;
	const row = (id, price, n = 1) => { const it = itemOf(id); return F({ id, kind: 'item', name: (n > 1 ? n + ' ' : '') + it.name, says: it.says, n, price, state: cash < price ? 'poor' : 'buy', needs: '' }); };
	const out = SHELF.map(([id, title, ids]) => F({ id, title, rows: F(ids.map((q) => { const n = SHOP.LOT[q] || 1; return row(q, Math.round(SHOP.PRICE[q] * n * 100) / 100, n); })) }));
	out.push(F({ id: 'seeds', title: 'Seeds', rows: F(STRAINS.filter((s) => s.step <= step).map((s) => row('seed:' + s.id, seedPrice(s)))) }));
	const garage = shopFor({ ...save, cash }).map((r) => F({ id: r.item.id, kind: 'garage', sort: r.kind, name: r.item.name, says: r.item.says || '', n: 1, price: r.item.price, state: r.state === 'riding' ? 'owned' : r.state, needs: r.needs }));
	out.push(F({ id: 'rides', title: 'Vehicles', rows: F(garage.filter((r) => r.sort === 'vehicle')) }), F({ id: 'gear', title: 'Delivery gear', rows: F(garage.filter((r) => r.sort === 'gear')) }));
	return out;
}
export const rowOf = (save, wallet, id) => { for (const s of shelves(save, wallet)) { const r = s.rows.find((q) => q.id === id); if (r) return r; } return null; };

export function orderIn(box, id, n) {
	if (!itemOf(id) || !Number.isInteger(n) || n < 1) return { ok: false, why: 'No such thing', box };
	const put = add(box, INV.BOX, id, n);
	if (put.left) return { ok: false, why: 'The box at home is full. Empty it first', box };
	return { ok: true, why: '', box: put.hold };
}
export const countIn = (box) => box.reduce((n, s) => n + s.n, 0);

export function collect(box, inv, slots) {
	let hold = inv, took = 0; const rest = [];
	for (const s of box) { const put = add(hold, slots, s.id, s.n); hold = put.hold; took += s.n - put.left; if (put.left) rest.push({ id: s.id, n: put.left }); }
	return { box: rest, inv: hold, took, left: countIn(rest) };
}
