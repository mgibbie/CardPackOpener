// ow_paldea_legends.js — PALDEA's thirty-two at home: KORAIDON and MIRAIDON, the four in their shrines, the three thieves and OGERPON of
// KITAKAMI, TERAPAGOS, PECHARUNT, and the twenty out of another time who walk about in AREA ZERO once the four friends are home.
//
// They are people of their maps, with scripts of their own (tools/regions/PALDEA/places). There are two kinds:
//   stands   it stands there to be met. Caught, it is gone; fainted, it is back after your next HALL OF FAME (as ALOLA's, ow_alola_legends.js)
//   comes    beaten or caught, it comes along, or somebody hands it over (as GALAR's, ow_galar_legends.js). `gifts`: the script's flags for
//            that, so that whoever had one from HOOPA's rings before is not given a second
//
//   legend_caught_X          the ring's own flag, set when X is caught or beaten, here or in a ring
//   EVENT_PALDEA_FAINTED_X   it fainted here
//
// Only modules that import nothing of the overworld belong up here (as in ow_unova_legends.js).
import * as Story from './events.js';
import * as Dex from './pokedex.js';

const flag = f => Story.getFlag(f), ev = f => flag('FLAG_PALDEA_EV_' + f);
const row = (species, dex, name, more) => ({ species, dex, name, home: true, flag: 'legend_caught_' + species, knows: `It sees the ${name} that travels with you. It wants no fight.`, ...more });
/** `after`: the event from which on it stands there. `late`: the script knows it by this name too (it was met before, as a thief) */
const stands = (species, dex, name, place, after, hint, late = '') => row(species, dex, name, { after, hint, ko: 'EVENT_PALDEA_FAINTED_' + species.toUpperCase(), gone: `FLAG_PALDEA_GONE_${place}_${species.toUpperCase()}${late}`, maps: ['MAP_PALDEA_' + place], gifts: [] });
const comes = (species, dex, name, places, scenes, more = {}) => row(species, dex, name, { maps: places.map(p => 'MAP_PALDEA_' + p), gifts: scenes.map(s => `FLAG_PALDEA_GOT_${places[0]}_SCENE_${s}_GIVE_POKEMON_${species.toUpperCase()}`), ...more });
const WAITED = ['SCARLET', 'VIOLET'].map(b => `THE_ONE_WHO_WAITED_${b}_${b}`), HOME = 'FOUR_HOME', LATE = 'TERAPAGOS_CALM', ZERO = n => `${n} walks about in AREA ZERO.`, DEEP = n => `${n} has come up out of the UNDERDEPTHS, or is still down there.`;

export const PALDEA_HOME = [
	stands('greattusk', 984, 'GREAT TUSK', 'AREA_ZERO_TOP', HOME, ZERO('GREAT TUSK')),
	stands('screamtail', 985, 'SCREAM TAIL', 'AREA_ZERO_TOP', HOME, ZERO('SCREAM TAIL')),
	stands('brutebonnet', 986, 'BRUTE BONNET', 'AREA_ZERO_MIDDLE', HOME, ZERO('BRUTE BONNET')),
	stands('fluttermane', 987, 'FLUTTER MANE', 'AREA_ZERO_MIDDLE', HOME, ZERO('FLUTTER MANE')),
	stands('slitherwing', 988, 'SLITHER WING', 'AREA_ZERO_LOW', HOME, ZERO('SLITHER WING')),
	stands('sandyshocks', 989, 'SANDY SHOCKS', 'AREA_ZERO_LOW', HOME, ZERO('SANDY SHOCKS')),
	stands('irontreads', 990, 'IRON TREADS', 'AREA_ZERO_TOP', HOME, ZERO('IRON TREADS')),
	stands('ironbundle', 991, 'IRON BUNDLE', 'AREA_ZERO_MIDDLE', HOME, ZERO('IRON BUNDLE')),
	stands('ironhands', 992, 'IRON HANDS', 'AREA_ZERO_MIDDLE', HOME, ZERO('IRON HANDS')),
	stands('ironjugulis', 993, 'IRON JUGULIS', 'AREA_ZERO_LOW', HOME, ZERO('IRON JUGULIS')),
	stands('ironmoth', 994, 'IRON MOTH', 'AREA_ZERO_LOW', HOME, ZERO('IRON MOTH')),
	stands('ironthorns', 995, 'IRON THORNS', 'CRYSTAL_CAVERN', HOME, 'IRON THORNS stands among the crystals of AREA ZERO.'),
	stands('wochien', 1001, 'WO-CHIEN', 'VALLEY_RUINS_GRASSWITHER_SHRINE', 'PURPLE_OPEN', 'The door with the purple stakes, in SOUTH PROVINCE AREA ONE, is open.'),
	stands('chienpao', 1002, 'CHIEN-PAO', 'WEST_COAST_ICEREND_SHRINE', 'YELLOW_OPEN', 'The door with the yellow stakes, on the west coast, is open.'),
	stands('tinglu', 1003, 'TING-LU', 'SOCARRAT_GROUNDBLIGHT_SHRINE', 'GREEN_OPEN', 'The door with the green stakes, on the SOCARRAT TRAIL, is open.'),
	stands('chiyu', 1004, 'CHI-YU', 'BAMBOO_GROVE_FIRESCOURGE_SHRINE', 'BLUE_OPEN', 'The door with the blue stakes, in the bamboo of the north, is open.'),
	stands('roaringmoon', 1005, 'ROARING MOON', 'CRYSTAL_CAVERN', LATE, 'ROARING MOON sleeps standing up in the crystal cavern of AREA ZERO.'),
	stands('ironvaliant', 1006, 'IRON VALIANT', 'CRYSTAL_CAVERN', LATE, 'IRON VALIANT waits in the crystal cavern of AREA ZERO, very politely.'),
	comes('koraidon', 1007, 'KORAIDON', ['ZERO_LAB_MACHINE'], WAITED),
	comes('miraidon', 1008, 'MIRAIDON', ['ZERO_LAB_MACHINE'], WAITED),
	stands('walkingwake', 1009, 'WALKING WAKE', 'UNDERDEPTHS', LATE, 'Something in the UNDERDEPTHS makes the puddles boil.'),
	stands('ironleaves', 1010, 'IRON LEAVES', 'UNDERDEPTHS', LATE, 'Something green hangs a hand above the ground in the UNDERDEPTHS.'),
	stands('okidogi', 1014, 'OKIDOGI', 'BARRENS_PIT', 'OGERPON_WON', 'OKIDOGI is back in its pit in the PARADISE BARRENS.', '_LATE'),
	stands('munkidori', 1015, 'MUNKIDORI', 'WISTERIA_POND', 'OGERPON_WON', 'MUNKIDORI is back at the WISTERIA POND, and laughs.', '_LATE'),
	stands('fezandipiti', 1016, 'FEZANDIPITI', 'FEZANDIPITI_CAVE', 'OGERPON_WON', 'FEZANDIPITI is back in its cave in the FELLHORN GORGE.', '_LATE'),
	comes('ogerpon', 1017, 'OGERPON', ['OGRE_CAVE'], ['FOUR_FACES']),
	stands('gougingfire', 1020, 'GOUGING FIRE', 'UNDERDEPTHS', LATE, 'Somebody sits by his own fire in the UNDERDEPTHS.'),
	stands('ragingbolt', 1021, 'RAGING BOLT', 'UNDERDEPTHS', LATE, 'A very long neck goes round a corner in the UNDERDEPTHS.'),
	stands('ironboulder', 1022, 'IRON BOULDER', 'UNDERDEPTHS', LATE, 'A block without a speck of dust stands in the UNDERDEPTHS.'),
	stands('ironcrown', 1023, 'IRON CROWN', 'UNDERDEPTHS', LATE, 'Somebody with a sharpened crown stands in the UNDERDEPTHS.'),
	comes('terapagos', 1024, 'TERAPAGOS', ['UNDERDEPTHS'], ['SIDE_BY_SIDE_WITH_KIERAN']),
	// (it alone is met after everything: for whoever caught it in a ring the scene gives no second)
	comes('pecharunt', 1025, 'PECHARUNT', ['LOYALTY_PLAZA'], ['SOMEBODY_SMALL']),
];
export const paldeaLegend = species => PALDEA_HOME.find(e => e.species === String(species || '').toLowerCase().replace(/^species_/, '')) || null;
/** the row a script's battle on this map belongs to, or null (the same ones fight in the story elsewhere, where nobody can catch them) */
export const paldeaLegendAt = (mapId, species) => PALDEA_HOME.find(e => e.species === species && e.maps.includes(mapId)) || null;
const settled = e => flag(e.flag) && (Dex.isCaught(e.species) || flag(e.ko));

/** On every map entry and at boot, before the map puts its people out (ow_story.js runMapSetupScripts). It only ever adds a flag. */
export function joinPaldeaLegends() {
	if (!flag('PALDEA_BEGUN')) return;
	for (const e of PALDEA_HOME) {
		if (e.gone ? settled(e) : flag(e.flag) && Dex.isCaught(e.species)) for (const f of e.gone ? [e.gone] : e.gifts) if (!flag(f)) Story.setFlag(f);
	}
}
/** A HALL OF FAME: the ones that fainted and were never caught are back (ow_progression.js returnFaintedLegendaries). -> their species */
export function returnFaintedPaldea() {
	const back = PALDEA_HOME.filter(e => e.ko && flag(e.ko) && flag(e.flag) && !Dex.isCaught(e.species));
	for (const e of back) for (const f of [e.flag, e.ko, e.gone]) Story.clearFlag(f);
	return back.map(e => e.species);
}

// ---------- how a player finds them ----------
/** the log's line for one of them: '' when you have it, when it is over, when the story leads there, or when its way is not open yet */
export const paldeaHint = species => { const e = paldeaLegend(species); return e?.hint && ev(e.after) && !Dex.isCaught(e.species) && !settled(e) ? e.hint : ''; };
export const paldeaHints = () => PALDEA_HOME.map(e => paldeaHint(e.species)).filter(Boolean);
export const paldeaLegendsCaught = () => PALDEA_HOME.filter(e => Dex.isCaught(e.species)).length;
