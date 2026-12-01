// flatlands/js/pack.js — the pack, chests, what is worn, and crafting. (Plans/FLATLANDS_PLAN.md sections 4 and 8)
//
// Moving a stack, crafting, closing a chest: these are part of the game, so they go through the input tape like a
// button does. Such a tick's input word is an ACTION WORD instead of buttons (act() below); the engine hands it to
// apply(). A replay, a spectator and an exact resume then see the same pack as the player did.
//
//   act(OPS.MOVE, from, to)      a stack to another slot: into an empty one, onto its own kind (as many as fit), or a swap
//   act(OPS.HALF, from, to)      half of it (rounded up) to an empty slot or onto its own kind
//   act(OPS.CRAFT, recipe, n)    a recipe n times (n 1 .. 999): the station must be near, the makings in the pack, room for it
//   act(OPS.CLOSE)               shuts the open chest
//   act(OPS.STACK)               "quick stack": what the pack holds (not the hotbar) goes into nearby chests that hold its kind
//   act(OPS.TRASH, slot)         throws a stack away
//   act(OPS.SORT)                tidies the pack (not the hotbar): stacks joined, in the items' own order
//   act(OPS.BUY, line, n)        n of a line of someone's stock (shop.js), while you are talking to them
//   act(OPS.SELL, slot, n)       n from a slot of the pack, to whoever you are talking to
//   act(OPS.COMBINE, slotA, slotB)   the Tinkerer makes one accessory of the two in those slots of the pack (tinker.js)
//   act(OPS.QUEST)               gives the Wayfarer the fish they want today (fish.js), for coins
//   act(OPS.REFORGE, slot)       the Smith rolls the modifier of the weapon in a slot of the pack again, for coins
//   (CLOSE also ends a talk)
// Slots are numbered: 0 .. 59 the pack (0 .. 9 the hotbar), 60 .. 68 worn (helm, chest, legs, five accessories, the
// hook), 100 .. 139 the open chest.
import { fdiv } from '../../site/plat/fixed.js';
import { T, KINDS, kindOf } from './tiles.js';
import { M } from './move.js';
import { ITEMS, ARMOUR_SLOTS, WORN_SLOTS, SET_BONUS, SLOTS, HOTBAR, CHEST_SLOTS, give, fits, spend, count } from './items.js';
import { RECIPES } from './craft.js';
import { rollChest } from './loot.js';
import { buy, sell, reforge } from './shop.js';
import { rollMod } from './mods.js';
import { giveQuest } from './fish.js';
import { combine } from './tinker.js';

export const ACT = 2 ** 40;
export const OPS = Object.freeze({ MOVE: 1, HALF: 2, CRAFT: 3, CLOSE: 4, STACK: 5, TRASH: 6, SORT: 7, BUY: 8, SELL: 9, REFORGE: 10, QUEST: 11, COMBINE: 12 });
export const SLOT = Object.freeze({ EQUIP: 60, CHEST: 100 });
export const P = Object.freeze({ STATION: 4, STACK: 8, CHEST: 6 });   // tiles: a station's reach, quick stack's, how far a chest stays open
export const act = (op, a = 0, b = 0) => ACT + op * 16777216 + a * 4096 + b;
export const isAct = (word) => word >= ACT;
export const readAct = (word) => ({ op: fdiv(word - ACT, 16777216) % 256, a: fdiv(word, 4096) % 4096, b: word % 4096 });

const centre = (s) => ({ x: fdiv(s.p.x + (M.W >> 1), T * 256), y: fdiv(s.p.y + (M.H >> 1), T * 256) });
/** The slots a number names: { arr, i, worn } | null. */
function ref(s, id) {
	if (id >= 0 && id < SLOTS) return { arr: s.inv, i: id, worn: '' };
	if (id >= SLOT.EQUIP && id < SLOT.EQUIP + WORN_SLOTS.length) return { arr: s.equip, i: id - SLOT.EQUIP, worn: WORN_SLOTS[id - SLOT.EQUIP] };
	if (id >= SLOT.CHEST && id < SLOT.CHEST + CHEST_SLOTS && s.open >= 0 && s.chests[s.open]) return { arr: s.chests[s.open], i: id - SLOT.CHEST, worn: '' };
	return null;
}
/** May this stack lie there? (Only the right kind of thing is worn, one of it; never two of the same accessory.) */
const takes = (r, st) => { if (!st || !r.worn) return true; const it = ITEMS[st.k]; if (st.n !== 1) return false; return r.worn === 'acc' ? !!it.acc && !r.arr.some((o, i) => o && i !== r.i && o.k === st.k) : r.worn === 'hook' ? !!it.hook : it.armour === r.worn; };

function move(s, from, to, half) {
	const a = ref(s, from), b = ref(s, to);
	if (!a || !b || from === to) return false;
	const src = a.arr[a.i], dst = b.arr[b.i];
	if (!src) return false;
	const n = half ? Math.ceil(src.n / 2) : src.n;
	if (dst && dst.k === src.k && !b.worn && !(ITEMS[src.k].max === 1 && !half)) {   // (two of a thing that does not stack change places below: two swords, each with its own modifier)
		const put = Math.min(n, ITEMS[src.k].max - dst.n);
		if (put <= 0) return false;
		dst.n += put; src.n -= put; if (!src.n) a.arr[a.i] = null;
		return true;
	}
	if (!dst) {
		if (!takes(b, { k: src.k, n })) return false;
		if (n === src.n) { b.arr[b.i] = src; a.arr[a.i] = null; return true; }   // (the whole stack: itself, with whatever it carries)
		b.arr[b.i] = { k: src.k, n }; src.n -= n; if (!src.n) a.arr[a.i] = null;
		return true;
	}
	if (half || !takes(b, src) || !takes(a, dst)) return false;
	a.arr[a.i] = dst; b.arr[b.i] = src;   // a swap
	return true;
}

/** Is a station of this kind within reach of the body? ('' = by hand: always) */
export function nearStation(s, name) {
	if (!name) return true;
	const c = centre(s);
	for (let y = c.y - P.STATION; y <= c.y + P.STATION; y++) for (let x = c.x - P.STATION; x <= c.x + P.STATION; x++) if (KINDS[kindOf(s.tiles.get(x, y))].station === name) return true;
	return false;
}
/** How many times a recipe can be made right now (0: something is missing, or its station is not near). */
export function canCraft(s, i) {
	const r = RECIPES[i];
	if (!r || !nearStation(s, r.at)) return 0;
	let n = 999;
	for (const [k, need] of r.need) n = Math.min(n, fdiv(count(s.inv, k), need));
	return n;
}
function craft(s, i, times) {
	const r = RECIPES[i], n = Math.min(Math.max(1, times), canCraft(s, i));
	if (!r || n < 1 || !fits(s.inv, r.out, r.n * n)) return false;
	for (const [k, need] of r.need) spend(s.inv, k, need * n);
	if (ITEMS[r.out].weapon) for (let q = 0; q < r.n * n; q++) { const at = s.inv.indexOf(null), m = rollMod(s); s.inv[at] = m ? { k: r.out, n: 1, m } : { k: r.out, n: 1 }; }   // a weapon made: its modifier is rolled
	else give(s.inv, r.out, r.n * n);
	s.stats.crafted += r.n * n;
	return true;
}

/** The chest at a cell: its slots, made (and for a chest of the world, filled) the first time it is asked for. */
export function chestAt(s, cell) {
	if (!s.chests[cell]) {
		const mine = s.world && s.world.chests ? s.world.chests.find((c) => c.y * s.w + c.x === cell) : null;
		s.chests[cell] = mine && !s.emptied[cell] ? rollChest(s.seed, cell, mine.table) : new Array(CHEST_SLOTS).fill(null);
	}
	return s.chests[cell];
}
export function openChest(s, x, y) { chestAt(s, y * s.w + x); s.open = y * s.w + x; s.talk = -1; s.stats.opened++; }
/** Each tick: a chest shuts when you walk away from it, or it is gone. */
export function tendChest(s) {
	if (s.open < 0) return;
	const x = s.open % s.w, y = (s.open - x) / s.w, c = centre(s);
	if (KINDS[kindOf(s.tiles.get(x, y))].key !== 'chest' || Math.abs(c.x - x) > P.CHEST || Math.abs(c.y - y) > P.CHEST) s.open = -1;
}
function quickStack(s) {
	const c = centre(s);
	let moved = 0;
	for (const cell of Object.keys(s.chests).map(Number).sort((p, q) => p - q)) {
		const x = cell % s.w, y = (cell - x) / s.w, chest = s.chests[cell];
		if (Math.abs(c.x - x) > P.STACK || Math.abs(c.y - y) > P.STACK || KINDS[kindOf(s.tiles.get(x, y))].key !== 'chest') continue;
		for (let i = HOTBAR; i < SLOTS; i++) {
			const st = s.inv[i];
			if (!st || ITEMS[st.k].weapon || !chest.some((q) => q && q.k === st.k)) continue;   // (weapons stay: each is its own, with its modifier)
			const left = give(chest, st.k, st.n);
			moved += st.n - left;
			if (left) st.n = left; else s.inv[i] = null;
		}
	}
	return moved > 0;
}
function sort(s) {
	const order = Object.keys(ITEMS), all = {}, own = [];   // own: stacks that carry something of their own (a modifier) stay whole
	for (let i = HOTBAR; i < SLOTS; i++) { const st = s.inv[i]; if (st && st.m) own.push(st); else if (st) all[st.k] = (all[st.k] || 0) + st.n; s.inv[i] = null; }
	const rest = s.inv.slice(HOTBAR);
	for (const k of Object.keys(all).sort((p, q) => order.indexOf(p) - order.indexOf(q))) give(rest, k, all[k]);
	for (const st of own.sort((p, q) => order.indexOf(p.k) - order.indexOf(q.k) || (p.m < q.m ? -1 : p.m > q.m ? 1 : 0))) rest[rest.indexOf(null)] = st;
	for (let i = HOTBAR; i < SLOTS; i++) s.inv[i] = rest[i - HOTBAR];
	return true;
}

/** Does what an action word asks. -> true if anything changed */
export function apply(s, word) {
	const { op, a, b } = readAct(word);
	if (op === OPS.MOVE) return move(s, a, b, false);
	if (op === OPS.HALF) return move(s, a, b, true);
	if (op === OPS.CRAFT) return craft(s, a, b);
	if (op === OPS.CLOSE) { const was = s.open >= 0 || s.talk >= 0; s.open = -1; s.talk = -1; return was; }
	if (op === OPS.BUY) return buy(s, a, b);
	if (op === OPS.SELL) return sell(s, a, b);
	if (op === OPS.REFORGE) return reforge(s, a);
	if (op === OPS.QUEST) return giveQuest(s);
	if (op === OPS.COMBINE) return combine(s, a, b);
	if (op === OPS.STACK) return quickStack(s);
	if (op === OPS.TRASH) { const r = ref(s, a); if (!r || !r.arr[r.i]) return false; r.arr[r.i] = null; return true; }
	if (op === OPS.SORT) return sort(s);
	return false;
}

/** Defence from what is worn: each piece's, and a set's bonus when all three are of one set. */
export function defence(s) {
	let d = 0; const sets = new Set();
	for (let i = 0; i < ARMOUR_SLOTS.length; i++) { const st = s.equip[i]; if (!st) { sets.add(''); continue; } d += ITEMS[st.k].def; sets.add(ITEMS[st.k].set); }
	const only = sets.size === 1 ? [...sets][0] : '';
	return d + (only ? SET_BONUS[only] : 0);
}
