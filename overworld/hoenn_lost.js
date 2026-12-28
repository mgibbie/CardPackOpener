// hoenn_lost.js — what HOENN's importer dropped, laid back over its scripts as they load.
//
// MAUVILLE's Game Corner is why: its slot machines said nothing, its prize clerks took no coins and gave no doll, and
// the coins and the doll people hand you there never came. The commands were dropped without a word when the scripts were
// read. `python tools/import_hoenn_lost.py` reads them again and writes the labels that differ (hoenn_lost_data.json).
let PATCHES = {};
export async function loadHoennLost(getJSON) {
	PATCHES = (await getJSON('hoenn_lost_data.json').catch(() => null))?.patches || {};
}
// (a Hoenn2_ map runs the same labels as its HOENN twin)
export const hoennPatches = stem => PATCHES[String(stem).replace(/^Hoenn2_/, '')] || {};
