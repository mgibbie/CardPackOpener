// legendaries_postgame.js — HOOPA's rings: the 75 legendaries that belong to no region in the game yet.
//
// The full game ends with SINNOH's League (owner, 2026-12-28). A legendary with a home in one of our regions is met
// there; every other one waits until you are SINNOH's CHAMPION, when HOOPA's rings open at the bottom of 75
// dungeons and let them through. When a region is built its own legendaries move home: their rows leave this table.
// (The 12 of Sinnoh that stood in other regions' caves before Sinnoh was playable have gone: RETIRED below.)
//
// Every square is the DEEPEST REACHABLE one of its dungeon, one legendary to a dungeon, found once by flood-filling from
// that map's own warps with the engine's `isPassable` (tools/survey_dungeons.mjs); legendary_placement_test walks to
// each one. ow_legendaries.js merges this into LEGENDARY_ENCOUNTERS and draws the ring.
//
// No level is written here. You meet them 1 level above the strongest of your team, the mightiest (base stats of 680 and
// up) 2 above, and those also wait until 8 of the others are caught.
import * as Badges from './badges.js';
import * as Story from './events.js';

export const CHAIN_NEED = 8;
export const ringsOpen = () => Badges.isChampion('SINNOH');

// caught (or beaten) before Sinnoh had its own: they still count on the ladder
const RETIRED = ['uxie', 'mesprit', 'azelf', 'dialga', 'palkia', 'heatran', 'regigigas', 'giratina', 'cresselia', 'darkrai', 'shaymin', 'arceus'];

// how many of the placed legendaries a save has already caught
export function legendsCaught() {
	return [...Object.values(POSTGAME_LEGENDS).map(v => v.flag), ...RETIRED.map(s => 'legend_caught_' + s)].filter(f => Story.getFlag(f)).length;
}

const NAMES = { ragingbolt: 'RAGING BOLT', sandyshocks: 'SANDY SHOCKS', ironthorns: 'IRON THORNS', fluttermane: 'FLUTTER MANE', ironhands: 'IRON HANDS', ironleaves: 'IRON LEAVES', roaringmoon: 'ROARING MOON', brutebonnet: 'BRUTE BONNET', ironboulder: 'IRON BOULDER', tapubulu: 'TAPU BULU', walkingwake: 'WALKING WAKE', greattusk: 'GREAT TUSK', ironjugulis: 'IRON JUGULIS', gougingfire: 'GOUGING FIRE', ironmoth: 'IRON MOTH', ironvaliant: 'IRON VALIANT', chienpao: 'CHIEN-PAO', tinglu: 'TING-LU', chiyu: 'CHI-YU', wochien: 'WO-CHIEN', ironcrown: 'IRON CROWN', tapukoko: 'TAPU KOKO', tapulele: 'TAPU LELE', irontreads: 'IRON TREADS', screamtail: 'SCREAM TAIL', ironbundle: 'IRON BUNDLE', tapufini: 'TAPU FINI', slitherwing: 'SLITHER WING' };
function ring(species, dex, x, y, mighty = false) {
	const name = NAMES[species] || species.toUpperCase();
	return { species, dex, x, y, ring: true, over: mighty ? 2 : 1, flag: 'legend_caught_' + species,
		requires: mighty ? () => ringsOpen() && legendsCaught() >= CHAIN_NEED : ringsOpen,
		intro: mighty ? `The golden ring shudders. ${name} fills it from edge to edge, and comes through.`
			: `A golden ring hangs in the air, and there is another sky inside it. ${name} steps through.` };
}

export const POSTGAME_LEGENDS = {
	// no region here has them (2)
	MAP_MOUNT_MORTAR_2F_INSIDE: ring('jirachi', 385, 23, 0),
	MAP_MOUNT_MORTAR_1F_INSIDE: ring('manaphy', 490, 35, 38),
	// Unova (13)
	MAP_TIN_TOWER_6F: ring('victini', 494, 2, 4),
	MAP_SILVER_CAVE_OUTSIDE: ring('cobalion', 638, 10, 24),
	MAP_POKEMON_MANSION_2F: ring('terrakion', 639, 36, 9),
	MAP_SLOWPOKE_WELL_B1F: ring('virizion', 640, 2, 11),
	MAP_VICTORY_ROAD_B2F: ring('tornadus', 641, 6, 6),
	MAP_MT_PYRE_SUMMIT: ring('thundurus', 642, 8, 4),
	MAP_MT_EMBER_EXTERIOR: ring('reshiram', 643, 48, 20, true),
	MAP_DRAGONS_DEN_B1F: ring('zekrom', 644, 19, 0, true),
	MAP_FIVE_ISLAND_MEADOW: ring('landorus', 645, 0, 12),
	MAP_ICE_PATH_1F: ring('kyurem', 646, 24, 0),
	MAP_SOUTHERN_ISLAND_EXTERIOR: ring('keldeo', 647, 11, 22),
	MAP_FIERY_PATH: ring('meloetta', 648, 10, 34),
	MAP_SAFARI_ZONE_SOUTH: ring('genesect', 649, 36, 6),
	// Kalos (6)
	MAP_ROCK_TUNNEL_B1F: ring('xerneas', 716, 1, 38, true),
	MAP_ROCK_TUNNEL_1F: ring('yveltal', 717, 34, 19, true),
	MAP_POKEMON_MANSION_1F: ring('zygarde', 718, 24, 23),
	MAP_GOLDENROD_GYM: ring('diancie', 719, 11, 3),
	MAP_SEVEN_ISLAND_SEVAULT_CANYON: ring('hoopa', 720, 0, 8),
	MAP_MT_MOON_B2F: ring('volcanion', 721, 24, 38),
	// Alola (18)
	MAP_THREE_ISLAND_BERRY_FOREST: ring('tapukoko', 785, 8, 5),
	MAP_THREE_ISLAND_BOND_BRIDGE: ring('tapulele', 786, 95, 13),
	MAP_ONE_ISLAND_KINDLE_ROAD: ring('tapubulu', 787, 15, 120),
	MAP_WHIRL_ISLAND_B1F: ring('tapufini', 788, 19, 2),
	MAP_UNDERGROUND_PATH_EAST_WEST_TUNNEL: ring('nihilego', 793, 39, 2),
	MAP_TWO_ISLAND_CAPE_BRINK: ring('buzzwole', 794, 16, 39),
	MAP_VICTORY_ROAD_1F: ring('pheromosa', 795, 41, 26),
	MAP_VICTORY_ROAD_B1F: ring('xurkitree', 796, 27, 5),
	MAP_ROCKET_HIDEOUT_B2F: ring('celesteela', 797, 0, 21),
	MAP_KANTO_VICTORY_ROAD_1F: ring('kartana', 798, 22, 6),
	MAP_MT_MOON_1F: ring('guzzlord', 799, 45, 37),
	MAP_MIRAGE_TOWER_4F: ring('necrozma', 800, 11, 2),
	MAP_SEVEN_ISLAND_TANOBY_RUINS_VIAPOIS_CHAMBER: ring('magearna', 801, 16, 8),
	MAP_JOHKANTO_LAV_RADIO_TOWER_1F: ring('marshadow', 802, 19, 5),
	MAP_VICTORY_ROAD: ring('stakataka', 805, 8, 21),
	MAP_SHOAL_CAVE_LOW_TIDE_ICE_ROOM: ring('blacephalon', 806, 2, 2),
	MAP_JOHKANTO_ROCK_TUNNEL_B1F: ring('zeraora', 807, 4, 0),
	MAP_JOHKANTO_ROCK_TUNNEL_1F: ring('melmetal', 809, 10, 8),
	// Galar (8)
	MAP_SILVER_CAVE_ROOM_1: ring('zacian', 888, 0, 14),
	MAP_SILVER_CAVE_ROOM_2: ring('zamazenta', 889, 0, 26),
	MAP_METEOR_FALLS_STEVENS_CAVE: ring('eternatus', 890, 25, 8, true),
	MAP_MAGMA_HIDEOUT_1F: ring('zarude', 893, 3, 20),
	MAP_SAFARI_ZONE_EAST: ring('regieleki', 894, 12, 19),
	MAP_MAGMA_HIDEOUT_2F_1R: ring('regidrago', 895, 5, 11),
	MAP_POKEMON_TOWER_5F: ring('glastrier', 896, 19, 14),
	MAP_BURNED_TOWER_B1F: ring('spectrier', 897, 9, 0),
	// Hisui (1)
	MAP_MAGMA_HIDEOUT_2F_2R: ring('enamorus', 905, 21, 7),
	// Paldea (27)
	MAP_POKEMON_MANSION_3F: ring('greattusk', 984, 36, 9),
	MAP_UNION_CAVE_1F: ring('screamtail', 985, 0, 4),
	MAP_MT_EMBER_SUMMIT_PATH_2F: ring('brutebonnet', 986, 18, 16),
	MAP_KANTO_SAFARI_ZONE_NORTH: ring('fluttermane', 987, 15, 5),
	MAP_WHIRL_ISLAND_NE: ring('slitherwing', 988, 14, 0),
	MAP_GRANITE_CAVE_B2F: ring('sandyshocks', 989, 2, 18),
	MAP_UNDERGROUND_PATH_NORTH_SOUTH_TUNNEL: ring('irontreads', 990, 1, 31),
	MAP_UNION_CAVE_B1F: ring('ironbundle', 991, 19, 4),
	MAP_KANTO_VICTORY_ROAD_2F: ring('ironhands', 992, 40, 1),
	MAP_ROCKET_HIDEOUT_B1F: ring('ironjugulis', 993, 4, 18),
	MAP_SAFARI_ZONE_WEST: ring('ironmoth', 994, 27, 30),
	MAP_ICE_PATH_B1F: ring('ironthorns', 995, 5, 35),
	MAP_SEVEN_ISLAND_TANOBY_RUINS_WEEPTH_CHAMBER: ring('wochien', 1001, 16, 8),
	MAP_SEVEN_ISLAND_TANOBY_RUINS_LIPTOO_CHAMBER: ring('chienpao', 1002, 15, 2),
	MAP_SEVEN_ISLAND_TANOBY_RUINS_RIXY_CHAMBER: ring('tinglu', 1003, 17, 2),
	MAP_SEVEN_ISLAND_TANOBY_RUINS_SCUFIB_CHAMBER: ring('chiyu', 1004, 17, 2),
	MAP_MOUNT_MORTAR_B1F: ring('roaringmoon', 1005, 39, 6),
	MAP_SEAFLOOR_CAVERN_ROOM7: ring('ironvaliant', 1006, 7, 23),
	MAP_ALTERING_CAVE: ring('koraidon', 1007, 4, 6),
	MAP_SIX_ISLAND_ALTERING_CAVE: ring('miraidon', 1008, 4, 6),
	MAP_ONE_ISLAND_KINDLE_ROAD_EMBER_SPA: ring('walkingwake', 1009, 5, 10),
	MAP_MAGMA_HIDEOUT_4F: ring('ironleaves', 1010, 24, 9),
	MAP_SAFARI_ZONE_SOUTHWEST: ring('gougingfire', 1020, 16, 12),
	MAP_AQUA_HIDEOUT_1F: ring('ragingbolt', 1021, 10, 26),
	MAP_MT_PYRE_EXTERIOR: ring('ironboulder', 1022, 21, 40),
	MAP_SIX_ISLAND_PATTERN_BUSH: ring('ironcrown', 1023, 30, 4),
	MAP_POKEMON_MANSION_B1F: ring('pecharunt', 1025, 1, 31),
};
