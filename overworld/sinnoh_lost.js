// sinnoh_lost.js — what SINNOH's importer dropped, laid back over its scripts as they load.
//
// The shared transpile knows FireRed's and Emerald's commands. SINNOH's source uses more of them, and what it
// did not know it left out without a word: menus, coins, trades, eggs, two-trainer battles, "beaten?" branches,
// the tile a ferry lands you on. tools/sinnoh_transpile.py reads those again from the source, and
// `python tools/import_sinnoh_scripts.py --lost` writes only the labels that differ (sinnoh_lost_data.json).
import { SINNOH_FIX_SCRIPTS, SINNOH_FIX_STRINGS } from './sinnoh_mapfix.js';

let DATA = { patches: {}, strings: {} };
export async function loadSinnohLost(getJSON) {
	const d = (await getJSON('sinnoh_lost_data.json').catch(() => null)) || {};
	DATA = { patches: d.patches || {}, strings: d.strings || {} };
}
// a map's labels with their dropped commands back, and the text those labels speak
// (and, over those, what our own corrections to its maps need: a function rewrites the label it is given)
export function sinnohPatches(stem, own = {}) {
	const out = { ...DATA.patches[stem] };
	for (const [k, v] of Object.entries(SINNOH_FIX_SCRIPTS[stem] || {})) out[k] = typeof v === 'function' ? v(out[k] || own[k]) : v;
	return out;
}
export const sinnohStrings = stem => ({ ...DATA.strings[stem], ...SINNOH_FIX_STRINGS[stem] });

// Two rooms' scripts go on into a script of a HOENN map (and one room's are kept with its other half): the scarf judge in Pastoria is Slateport's Fan Club chairman, and
// the director at the Grand Lake gives his diploma as Lilycove's does. Their labels and words are read from that map's own
// files when the room loads. The flags are renamed: a scarf taken in Slateport is not a scarf taken here.
export const BORROWED = {
	SinnohPastoriaCity_House2: { from: 'SlateportCity_PokemonFanClub', own: [[/\bFLAG_RECEIVED_(\w+)_SCARF\b/g, 'FLAG_SINNOH_RECEIVED_$1_SCARF'], [/\bVAR_SLATEPORT_FAN_CLUB_STATE\b/g, 'VAR_SINNOH_SLATEPORT_FAN_CLUB_STATE']] },
	SinnohHotelGrandLake: { from: 'LilycoveCity_CoveLilyMotel_2F', own: [] },
	// (STARK MOUNTAIN's great cavern is one room in two maps, and all sixteen trainers' scripts are in the west half's file: the ten who
	// stand in the east half said nothing, and fought with the SPEAROW and RATTATA of someone who has no team)
	SinnohStarkMountain_Room2_East: { from: 'SinnohStarkMountain_Room2_West', own: [] },
	// (the Battle Frontier's nature girl: her twenty-two answers are in HOENN's file only)
	SinnohBattleFrontier_Lounge5: { from: 'BattleFrontier_Lounge5', own: [] },
};
// (`menus`: choice.js's restored questions for that map, which are part of its scripts)
export async function sinnohBorrowed(stem, getJSON, menus = () => ({})) {
	const b = BORROWED[stem];
	if (!b) return { scr: {}, str: {} };
	const [scr, str] = await Promise.all(['scripts', 'strings'].map(kind => getJSON(`data/${kind}/${b.from}.json`).catch(() => ({}))));
	const { __map__, ...labels } = JSON.parse(b.own.reduce((s, [was, now]) => s.replace(was, now), JSON.stringify({ ...scr, ...menus(b.from) })));
	return { scr: labels, str };
}
