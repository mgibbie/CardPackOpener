// legendaries_postgame.js — HOOPA's rings: the 4 legendaries that belong to no region in the game.
//
// The full game ends with SINNOH's League (owner, 2026-12-28). A legendary with a home in one of our regions is met
// there; every other one waits until you are SINNOH's CHAMPION, when HOOPA's rings open at the bottom of 4
// dungeons and let them through. When a region is built its own legendaries move home: their rows leave this table.
// (The 12 of Sinnoh that stood in other regions' caves before Sinnoh was playable have gone, and so have UNOVA's 13,
// KALOS's 5, ALOLA's 18, 7 of GALAR's, HISUI's 1 and PALDEA's 27, who live there now, ow_unova_legends.js, ow_kalos_legends.js, ow_alola_legends.js,
// ow_galar_legends.js, ow_hisui_legends.js, ow_paldea_legends.js: RETIRED below.)
//
// Every square is the DEEPEST REACHABLE one of its dungeon, one legendary to a dungeon, found once by flood-filling from
// that map's own warps with the engine's `isPassable` (tools/survey_dungeons.mjs); legendary_placement_test walks to
// each one. ow_legendaries.js merges this into LEGENDARY_ENCOUNTERS and draws the ring.
//
// No level is written here. You meet them 1 level above the strongest of your team, the mightiest (base stats of 680 and
// up) 2 above, and those also wait until 8 of the others are caught. (None is left in a ring since ETERNATUS went home to GALAR.)
import * as Badges from './badges.js';
import * as Story from './events.js';

export const CHAIN_NEED = 8;
export const ringsOpen = () => Badges.isChampion('SINNOH');

// caught (or beaten) in a ring or a cave before their own region had them: they still count on the ladder, and so do the
// ones caught at home since (same flag)
const RETIRED = ['uxie', 'mesprit', 'azelf', 'dialga', 'palkia', 'heatran', 'regigigas', 'giratina', 'cresselia', 'darkrai', 'shaymin', 'arceus',
	'victini', 'cobalion', 'terrakion', 'virizion', 'tornadus', 'thundurus', 'reshiram', 'zekrom', 'landorus', 'kyurem', 'keldeo', 'meloetta', 'genesect',
	'xerneas', 'yveltal', 'zygarde', 'diancie', 'volcanion',
	'tapukoko', 'tapulele', 'tapubulu', 'tapufini', 'nihilego', 'buzzwole', 'pheromosa', 'xurkitree', 'celesteela', 'kartana', 'guzzlord', 'necrozma', 'magearna', 'marshadow', 'stakataka', 'blacephalon', 'zeraora', 'melmetal',
	'zacian', 'eternatus', 'zarude', 'regieleki', 'regidrago', 'glastrier', 'spectrier',
	'enamorus',
	'greattusk', 'screamtail', 'brutebonnet', 'fluttermane', 'slitherwing', 'sandyshocks', 'irontreads', 'ironbundle', 'ironhands', 'ironjugulis', 'ironmoth', 'ironthorns', 'wochien', 'chienpao', 'tinglu', 'chiyu', 'roaringmoon', 'ironvaliant', 'koraidon', 'miraidon', 'walkingwake', 'ironleaves', 'gougingfire', 'ragingbolt', 'ironboulder', 'ironcrown', 'pecharunt'];

// how many of the placed legendaries a save has already caught
export function legendsCaught() {
	return [...Object.values(POSTGAME_LEGENDS).map(v => v.flag), ...RETIRED.map(s => 'legend_caught_' + s)].filter(f => Story.getFlag(f)).length;
}

function ring(species, dex, x, y, mighty = false) {
	const name = species.toUpperCase();
	return { species, dex, x, y, ring: true, over: mighty ? 2 : 1, flag: 'legend_caught_' + species,
		requires: mighty ? () => ringsOpen() && legendsCaught() >= CHAIN_NEED : ringsOpen,
		intro: mighty ? `The golden ring shudders. ${name} fills it from edge to edge, and comes through.`
			: `A golden ring hangs in the air, and there is another sky inside it. ${name} steps through.` };
}

export const POSTGAME_LEGENDS = {
	// no region here has them (2)
	MAP_MOUNT_MORTAR_2F_INSIDE: ring('jirachi', 385, 23, 0),
	MAP_MOUNT_MORTAR_1F_INSIDE: ring('manaphy', 490, 35, 38),
	// Kalos (1): no place in KALOS is HOOPA's; its other five are at home there
	MAP_SEVEN_ISLAND_SEVAULT_CANYON: ring('hoopa', 720, 0, 8),
	// Galar (1): there ZAMAZENTA goes with HOP, and nobody can get one; its other seven are at home there
	MAP_SILVER_CAVE_ROOM_2: ring('zamazenta', 889, 0, 26),
};
