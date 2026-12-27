// sinnoh_dex.js — SINNOH's own POKéDEX: 210 species, by national number (two numbers: from, to).
//
// Professor Rowan asks how many of them you have seen (all 210 bring Professor Oak in with the National Dex), and
// the Hotel Grand Lake's designer how many you have caught (all but MANAPHY, which no one can count on meeting).
import * as Dex from './pokedex.js';

const RUNS = [[25, 26], [35, 36], [41, 42], [54, 55], [63, 68], [72, 78], [81, 82], [92, 95], [108], [111, 114], [118, 119], [122, 123],
	[125, 126], [129, 130], [133, 137], [143], [163, 164], [169], [172, 173], [175, 176], [183, 185], [190], [193, 198], [200, 201], [203],
	[207, 208], [212], [214, 215], [220, 221], [223, 224], [226], [228, 229], [233], [239, 240], [242], [265, 269], [278, 282], [298, 299],
	[307, 308], [315], [333, 334], [339, 340], [349, 350], [355, 359], [361, 362], [387, 484], [487], [490]];
export const SINNOH_DEX = new Set(RUNS.flatMap(([a, b = a]) => Array.from({ length: b - a + 1 }, (_, i) => a + i)));
const MANAPHY = 490;

/** How many of SINNOH's 210 you have seen and caught. A species counts once, whatever its form (ROTOM's five, WORMADAM's cloaks). */
export function sinnohDexCounts(species) {
	const seen = new Set(), caught = new Set();
	for (const id in species || {}) {
		const n = species[id]?.num;
		if (!SINNOH_DEX.has(n)) continue;
		if (Dex.isSeen(id)) seen.add(n);
		if (Dex.isCaught(id)) { seen.add(n); caught.add(n); }
	}
	return { seen: seen.size, caught: caught.size, complete: [...SINNOH_DEX].every(n => n === MANAPHY || caught.has(n)) };
}
