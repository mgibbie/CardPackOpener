// ow_galar_legends.js — GALAR's seven at home: ETERNATUS and ZACIAN of its story, ZARUDE of the ISLE OF ARMOR, and REGIELEKI, REGIDRAGO,
// GLASTRIER and SPECTRIER of the CROWN TUNDRA. (ZAMAZENTA goes with HOP: whoever wants one finds it in HOOPA's rings.)
//
// Like ALOLA's (ow_alola_legends.js) they are people of their maps, with scripts of their own (tools/regions/GALAR/places). One thing is
// different: beaten or caught, it comes along. So none of them ever faints for good, and none has to come back after a HALL OF FAME.
// What the scripts do not know is who was caught in a ring before:
//
//   legend_caught_X    the ring's own flag, set when X is caught or beaten, here or in a ring. Beaten in a ring does not count: it is met here
//   gift               the script's: X has been handed over. Set for whoever has one already, so that the scene never gives a second
//   gone               the script's: X does not stand there any more. Only for those that nothing in the story waits for
//
// Only modules that import nothing of the overworld belong up here (as in ow_unova_legends.js).
import * as Story from './events.js';
import * as Dex from './pokedex.js';

const flag = f => Story.getFlag(f), ev = f => flag('FLAG_GALAR_EV_' + f);
const one = (species, dex, map, scene, more = {}) => {
	const X = species.toUpperCase();
	return { species, dex, name: X, home: true, flag: 'legend_caught_' + species, maps: ['MAP_GALAR_' + map], gift: `FLAG_GALAR_GOT_${map}_SCENE_${scene}_GIVE_POKEMON_${X}`,
		knows: `It sees the ${X} that travels with you. It wants no fight.`, ...more };
};
export const GALAR_HOME = [
	one('zacian', 888, 'TOWER_SUMMIT', 'THE_WOLF_ON_THE_ROOF', { knows: 'The wolf stops in the middle of its leap. It has seen the ZACIAN that travels with you.\n\nAll the anger goes out of it.' }),
	one('eternatus', 890, 'TOWER_SUMMIT', 'THE_DARKEST_DAY', { knows: 'The hand hangs in the sky and does not strike. It has seen the ETERNATUS that travels with you.\n\nSomebody has slept well with you. It would like that too.' }),
	one('zarude', 893, 'FOREST_OF_FOCUS', 'THE_ONE_IN_THE_VINES', { gone: 'ZARUDE_MET' }),
	// (one of these two opens the way to REGIGIGAS, so they stay on their plates and say that they know yours)
	one('regieleki', 894, 'SPLIT_DECISION_RUINS', 'THE_YELLOW_PATTERN'),
	one('regidrago', 895, 'SPLIT_DECISION_RUINS', 'THE_RED_PATTERN'),
	one('glastrier', 896, 'SNOWSLIDE_SLOPE', 'THE_ICE_HAS_HOOVES', { gone: 'ICE_HORSE' }),
	one('spectrier', 897, 'OLD_CEMETERY', 'THE_NIGHT_HAS_HOOVES', { gone: 'SHADE_HORSE' }),
];
export const galarLegend = species => GALAR_HOME.find(e => e.species === String(species || '').toLowerCase().replace(/^species_/, '')) || null;
/** the row a script's battle on this map belongs to, or null */
export const galarLegendAt = (mapId, species) => GALAR_HOME.find(e => e.species === species && e.maps.includes(mapId)) || null;

/** On every map entry and at boot, before the map puts its people out (ow_story.js runMapSetupScripts). It only ever adds a flag. */
export function joinGalarLegends() {
	if (!flag('GALAR_BEGUN')) return;
	for (const e of GALAR_HOME) if (flag(e.flag) && Dex.isCaught(e.species)) for (const f of [e.gift, e.gone && 'FLAG_GALAR_EV_' + e.gone]) if (f && !flag(f)) Story.setFlag(f);
}

// ---------- how a player finds them ----------
// one line for each; '' while its way is not open
const HINTS = {
	eternatus: () => '',   // (the story leads there)
	zacian: () => ev('SKY_CLEAR') && ev('PLANT_CLEARED') && !ev('ROOF_CALM') ? 'A wolf with a scar over its eye stands on the roof of the HAMMERLOCKE tower.' : '',
	zarude: () => ev('UNIFORMS_BACK') ? 'Two eyes hang in the vines of the FOREST OF FOCUS, high up. They do not blink.' : '',
	regieleki: () => ev('ICE_STILL') ? 'Yellow plates wait for feet in the SPLIT-DECISION RUINS.' : '',
	regidrago: () => ev('ICE_STILL') ? 'Red plates wait for feet in the SPLIT-DECISION RUINS.' : '',
	glastrier: () => ev('KING_RIDES') ? 'A white horse stands in the driven snow of SNOWSLIDE SLOPE.' : '',
	spectrier: () => ev('KING_RIDES') ? 'A black horse grazes in the OLD CEMETERY, where nothing grows.' : '',
};
/** the log's line for one of them: '' when you have it, or when its way is not open yet */
export const galarHint = species => { const e = galarLegend(species); return e && !Dex.isCaught(e.species) ? HINTS[e.species]() : ''; };
export const galarHints = () => Object.keys(HINTS).map(galarHint).filter(Boolean);
export const galarLegendsCaught = () => GALAR_HOME.filter(e => Dex.isCaught(e.species)).length;
