// sinnoh_lost.js — what SINNOH's importer dropped, laid back over its scripts as they load.
//
// The shared transpile knows FireRed's and Emerald's commands. SINNOH's source uses more of them, and what it
// did not know it left out without a word: menus, coins, trades, eggs, two-trainer battles, "beaten?" branches,
// the tile a ferry lands you on. tools/sinnoh_transpile.py reads those again from the source, and
// `python tools/import_sinnoh_scripts.py --lost` writes only the labels that differ (sinnoh_lost_data.json).
let DATA = { patches: {}, strings: {} };
export async function loadSinnohLost(getJSON) {
	const d = (await getJSON('sinnoh_lost_data.json').catch(() => null)) || {};
	DATA = { patches: d.patches || {}, strings: d.strings || {} };
}
// a map's labels with their dropped commands back, and the text those labels speak
export const sinnohPatches = stem => DATA.patches[stem] || {};
export const sinnohStrings = stem => DATA.strings[stem] || {};
