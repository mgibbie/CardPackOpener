// flatlands/js/tinker.js — the Tinkerer's work. (Plans/FLATLANDS_PLAN.md section 4: "the Tinkerer combines two
// accessories into one (for example dash boots + swift boots = stormstriders). This frees slots.")
//
//   COMBOS     which two make which: [{ a, b, out }]. The list only grows at its END.
//   combine(s, slotA, slotB)    while you are talking to the Tinkerer: the two accessories in those slots of the pack
//                               become the one they make, in the first slot, for TINKER.COST coins
// A combined accessory does what both did (its `acc` names both: engine.js gearOf).
import { ITEMS, SLOTS, spend, count } from './items.js';

export const TINKER = Object.freeze({ COST: 60 });
export const COMBOS = Object.freeze([
	Object.freeze({ a: 'swift_boots', b: 'dash_boots', out: 'stormstriders' }),
	Object.freeze({ a: 'cloud_jar', b: 'spring_anklet', out: 'skyhoppers' }),
	Object.freeze({ a: 'floaty_cape', b: 'lantern_pendant', out: 'glowcape' }),
]);
for (const c of COMBOS) for (const k of [c.a, c.b, c.out]) if (!ITEMS[k]) throw new Error('tinker: no item ' + k);

/** The combination two items make (in either order): its index in COMBOS, or -1. */
export const comboOf = (ka, kb) => COMBOS.findIndex((c) => (c.a === ka && c.b === kb) || (c.a === kb && c.b === ka));
/** The combinations that can be made from the pack now: [{ i, slotA, slotB }]. */
export function combosIn(s) {
	const out = [];
	COMBOS.forEach((c, i) => { const a = s.inv.findIndex((st) => st && st.k === c.a), b = s.inv.findIndex((st) => st && st.k === c.b); if (a >= 0 && b >= 0) out.push({ i, slotA: a, slotB: b }); });
	return out;
}
export function combine(s, slotA, slotB) {
	const who = s.talk >= 0 && s.folk[s.talk] && !s.folk[s.talk].away ? s.folk[s.talk].k : '';
	const a = slotA >= 0 && slotA < SLOTS ? s.inv[slotA] : null, b = slotB >= 0 && slotB < SLOTS ? s.inv[slotB] : null;
	if (who !== 'tinkerer' || !a || !b || slotA === slotB) return false;
	const i = comboOf(a.k, b.k);
	if (i < 0 || count(s.inv, 'coin') < TINKER.COST) return false;
	spend(s.inv, 'coin', TINKER.COST);
	s.inv[slotA] = { k: COMBOS[i].out, n: 1 }; s.inv[slotB] = null;
	s.stats.combined = (s.stats.combined || 0) + 1;
	return true;
}
