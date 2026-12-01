// flatlands/js/items.js — what can be carried. (Plans/FLATLANDS_PLAN.md sections 3 and 4)
// Stage 1 holds what digging and building need: the starting tools, and a block for every tile that can be put back.
// (Stage 2 adds the rest: ore bars, better tools, armour, chests' loot and the recipes.)
//
//   ITEMS[key] = { key, name, max: how many stack, and one of:
//                  tool: 'pick', power: work a tick, tier: the hardest rock it breaks
//                  tool: 'hammer'
//                  place: the tile kind it puts down }
import { KINDS, K } from './tiles.js';

const items = {
	pick_worn: { name: 'Worn pick', tool: 'pick', power: 3, tier: 0, max: 1 },
	hammer_worn: { name: 'Worn hammer', tool: 'hammer', max: 1 },
	wood: { name: 'Wood', place: K.plank, max: 999 },
	shard: { name: 'Life shard', max: 99 },
	star: { name: 'Mana star', max: 99 },
};
// a block for each tile that drops itself
for (const k of KINDS) if (k.id && k.drop === k.key && !k.thing && k.tier < 9 && !items[k.key]) items[k.key] = { name: k.name, place: k.id, max: 999 };
for (const key of Object.keys(items)) items[key].key = key;
export const ITEMS = Object.freeze(items);

/** What a new character carries. */
export const START_KIT = Object.freeze([['pick_worn', 1], ['hammer_worn', 1], ['torch', 10], ['platform', 20], ['rope', 10]]);
export const SLOTS = 60, HOTBAR = 10;   // the hotbar is slots 0 .. 9

/** Adds n of an item to an inventory (an array of SLOTS slots: null | { k, n }). -> how many did not fit */
export function give(inv, key, n = 1) {
	const it = ITEMS[key];
	if (!it || n <= 0) return n;
	for (const s of inv) if (s && s.k === key && s.n < it.max) { const add = Math.min(n, it.max - s.n); s.n += add; n -= add; if (!n) return 0; }
	for (let i = 0; i < inv.length && n > 0; i++) if (!inv[i]) { const add = Math.min(n, it.max); inv[i] = { k: key, n: add }; n -= add; }
	return n;
}
/** Takes n of the item in a slot. -> true if it was there */
export function take(inv, slot, n = 1) {
	const s = inv[slot];
	if (!s || s.n < n) return false;
	s.n -= n; if (!s.n) inv[slot] = null;
	return true;
}
export const count = (inv, key) => inv.reduce((n, s) => n + (s && s.k === key ? s.n : 0), 0);
