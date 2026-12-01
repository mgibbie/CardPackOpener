// flatlands/js/shop.js — what people sell, and what things are worth. (Plans/FLATLANDS_PLAN.md section 5: the
// Trader "sells torches, rope, basic potions"; the Herbalist "sells potions and plant seeds; brews".)
//
//   STOCK      what is for sale: { who, k, price } in coins. The list only grows at its END: a line's number is in
//              the input tape (pack.js OPS.BUY).
//   WORTH[k]   what one of an item sells for, to anyone who trades (0: nobody buys it)
//   buy(s, i, n) / sell(s, slot, n)     the rules (through pack.js's action words, while you are talking to them)
//
// Worth: what is dug or found has its worth written here; what is made is worth what went into it (the cheapest
// recipe, rounded down). A price is always more than the worth, so nothing bought can be sold back for gain, and
// nothing made from bought things can either (flatlands_shop_test checks both).
import { ITEMS, give, fits, spend, count, SLOTS } from './items.js';
import { RECIPES } from './craft.js';
import { pickMod, roll } from './mods.js';

const RAW = {
	wood: 1, copperleaf: 3, ironbark: 6, moonsilver: 12, emberite: 20, crystal: 4, glassrock: 3,
	hide: 2, wing_dust: 2, feather: 5, blightsteel: 30, hart_antler: 15, dawnstone: 25, wyrm_scale: 40, crossbow: 110, arrow_barbed: 1, minnow: 3, silverfin: 7, glowfish: 6, crate: 10,
	sunpetal: 2, dunebloom: 2, frostcap: 2, mirebell: 2, glowmoss: 3, emberroot: 4,
	coin: 0, shard: 0, star: 0, old_gear: 0, pick_worn: 0, hammer_worn: 0, chest: 4,
};
function worths() {
	const w = { ...RAW }, made = new Set(RECIPES.map((r) => r.out));
	for (const k of Object.keys(ITEMS)) if (w[k] === undefined && !made.has(k) && (ITEMS[k].place || ITEMS[k].wall)) w[k] = 1;   // a block of the ground
	for (let grew = true; grew;) {
		grew = false;
		for (const r of RECIPES) {
			if (RAW[r.out] !== undefined || r.need.some(([k]) => w[k] === undefined)) continue;
			const v = Math.floor(r.need.reduce((n, [k, q]) => n + w[k] * q, 0) / r.n);
			if (w[r.out] === undefined || v < w[r.out]) { w[r.out] = v; grew = true; }
		}
	}
	for (const k of Object.keys(ITEMS)) if (w[k] === undefined) w[k] = 0;
	return w;
}
export const WORTH = Object.freeze(worths());

export const STOCK = Object.freeze([
	{ who: 'trader', k: 'torch', price: 3 },
	{ who: 'trader', k: 'rope', price: 4 },
	{ who: 'trader', k: 'platform', price: 2 },
	{ who: 'trader', k: 'arrow', price: 2 },
	{ who: 'trader', k: 'chain', price: 12 },
	{ who: 'trader', k: 'lantern', price: 40 },
	{ who: 'trader', k: 'draught', price: 40 },
	{ who: 'herbalist', k: 'draught', price: 25 },
	{ who: 'herbalist', k: 'pot', price: 60 },
	{ who: 'herbalist', k: 'sunpetal', price: 8 },
	{ who: 'herbalist', k: 'dunebloom', price: 8 },
	{ who: 'herbalist', k: 'frostcap', price: 8 },
	{ who: 'herbalist', k: 'mirebell', price: 8 },
	{ who: 'herbalist', k: 'glowmoss', price: 10 },
	{ who: 'smith', k: 'arrow_copper', price: 4 },
	{ who: 'smith', k: 'arrow_iron', price: 8 },
	{ who: 'smith', k: 'pebble', price: 1 },
	{ who: 'smith', k: 'chain', price: 10 },
	{ who: 'herbalist', k: 'purify_powder', price: 12 },
	{ who: 'mercenary', k: 'crossbow', price: 450 },
	{ who: 'mercenary', k: 'arrow_barbed', price: 6 },
	{ who: 'mercenary', k: 'arrow_iron', price: 7 },
	{ who: 'trader', k: 'fishing_rod', price: 30 },
	{ who: 'trader', k: 'bait', price: 2 },
].map((q) => Object.freeze(q)));
for (const q of STOCK) if (!ITEMS[q.k]) throw new Error('shop: no item ' + q.k);

/** Does this person trade? (who: a key of npc.js FOLK, or '') */
export const trades = (who) => STOCK.some((q) => q.who === who);
/** Who you are talking to: their key, or ''. */
export const talkingTo = (s) => (s.talk >= 0 && s.folk[s.talk] && !s.folk[s.talk].away ? s.folk[s.talk].k : '');
/** How many of a line of stock can be bought now (coins, and room in the pack). */
export function canBuy(s, i) {
	const q = STOCK[i];
	if (!q || talkingTo(s) !== q.who) return 0;
	let n = Math.min(999, Math.floor(count(s.inv, 'coin') / q.price));
	while (n > 0 && !fits(s.inv, q.k, n)) n--;
	return n;
}
export function buy(s, i, n) {
	n = Math.min(Math.max(1, n), canBuy(s, i));
	if (n < 1) return false;
	const q = STOCK[i];
	spend(s.inv, 'coin', q.price * n); give(s.inv, q.k, n);
	s.stats.bought = (s.stats.bought || 0) + n;
	return true;
}
/** What the Smith asks to roll a weapon's modifier again. */
export const reforgeCost = (key) => Math.max(5, Math.floor(WORTH[key] / 4));
/** The Smith rolls the modifier of the weapon in a slot of the pack again (never the one it had). */
export function reforge(s, slot) {
	const st = slot >= 0 && slot < SLOTS ? s.inv[slot] : null;
	if (!st || !ITEMS[st.k].weapon || talkingTo(s) !== 'smith' || !spend(s.inv, 'coin', reforgeCost(st.k))) return false;
	let m = st.m || '';
	for (let i = 0; i < 12 && m === (st.m || ''); i++) m = pickMod(roll(s, 100));
	if (m) st.m = m; else delete st.m;
	s.stats.reforged = (s.stats.reforged || 0) + 1;
	return true;
}
/** Sells n from a slot of the pack to whoever you are talking to, if they trade and it is worth anything. */
export function sell(s, slot, n) {
	const st = slot >= 0 && slot < SLOTS ? s.inv[slot] : null;
	if (!st || !trades(talkingTo(s)) || !WORTH[st.k]) return false;
	n = Math.min(Math.max(1, n), st.n);
	if (!fits(s.inv, 'coin', WORTH[st.k] * n)) return false;
	st.n -= n; if (!st.n) s.inv[slot] = null;
	give(s.inv, 'coin', WORTH[st.k] * n);
	s.stats.sold = (s.stats.sold || 0) + n;
	return true;
}
