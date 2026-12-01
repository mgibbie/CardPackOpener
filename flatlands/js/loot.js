// flatlands/js/loot.js — what the world's chests hold. (Plans/FLATLANDS_PLAN.md section 2: "Chests with loot tables by depth")
//
// A chest the generator placed has a table's name. Its contents are rolled the first time it is opened, from the
// chest's own stream of the world's seed, so they are the same whoever opens it and whenever.
//   TABLES[name] = [[item, least, most, chance in 100], ...]     every line is rolled on its own, in order: a new line
//                                                                goes at a table's END, so what a chest already held stays
import { pickMod } from './mods.js';
import { streams } from '../../site/plat/rng.js';
import { ITEMS, CHEST_SLOTS, give } from './items.js';

export const TABLES = Object.freeze({
	cave: [['coin', 10, 40, 100], ['torch', 3, 8, 80], ['rope', 5, 15, 50], ['copper_bar', 2, 6, 50], ['arrow', 10, 25, 40], ['wood', 5, 15, 30], ['sling', 1, 1, 10], ['pebble', 20, 40, 25], ['draught', 1, 2, 50]],
	deep: [['coin', 30, 90, 100], ['iron_bar', 2, 6, 60], ['copper_bar', 4, 10, 50], ['arrow_copper', 10, 25, 40], ['torch', 5, 12, 70], ['lantern', 1, 2, 20], ['bow_copper', 1, 1, 8], ['chain', 4, 10, 25], ['draught', 1, 3, 60]],
	ash: [['coin', 80, 200, 100], ['iron_bar', 5, 12, 80], ['emberite', 2, 6, 40], ['arrow_iron', 15, 30, 50], ['lantern', 1, 3, 40], ['cinderbrick', 10, 25, 30], ['draught', 2, 4, 70]],
	sky: [['coin', 50, 120, 100], ['feather', 2, 5, 100], ['cloud', 10, 20, 70], ['glass', 5, 12, 40], ['bow_wood', 1, 1, 30], ['draught', 1, 2, 50]],
	ruin: [['coin', 40, 100, 100], ['sandbrick', 10, 30, 80], ['glass', 5, 10, 50], ['copper_bar', 3, 8, 50], ['spear_copper', 1, 1, 25], ['candle', 2, 5, 40], ['draught', 1, 2, 50]],
	tower: [['coin', 60, 150, 100], ['old_gear', 1, 1, 100], ['iron_bar', 4, 8, 80], ['chain', 5, 15, 60], ['lantern', 1, 2, 50], ['bookshelf', 1, 2, 30], ['draught', 2, 3, 80]],
});
for (const [name, lines] of Object.entries(TABLES)) for (const [k] of lines) if (!ITEMS[k]) throw new Error('loot: no item ' + k + ' (table ' + name + ')');

/** A chest's contents: CHEST_SLOTS slots, rolled from the seed and the chest's place. */
export function rollChest(seed, cell, table) {
	const slots = new Array(CHEST_SLOTS).fill(null), r = streams(seed)('chest:' + cell);
	for (const [k, lo, hi, chance] of TABLES[table] || []) if (r.chance(chance, 100)) give(slots, k, r.range(lo, hi));
	// (a weapon found has its modifier, from the chest's own stream: rolled after everything else, so what a chest holds is as it was)
	for (const st of slots) if (st && ITEMS[st.k].weapon) { const m = pickMod(r.int(100)); if (m) st.m = m; }
	return slots;
}
