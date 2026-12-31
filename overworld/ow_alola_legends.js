// ow_alola_legends.js — ALOLA's eighteen at home: the four guardians, the nine ULTRA BEASTS, NECROZMA, MAGEARNA, MARSHADOW, ZERAORA
// and MELMETAL. They stood in HOOPA's rings before (legendaries_postgame.js). (SOLGALEO or LUNALA is a friend's gift, not a meeting.)
//
// Like KALOS's (ow_kalos_legends.js) they are people of their maps, with scripts of their own: tools/regions/ALOLA/places says where
// each stands and what it says. This file is what those scripts do not know: who was caught in a ring before.
//
//   legend_caught_X                the ring's own flag, and the one everything counts by. Set when X is caught or faints, here or in a ring
//   EVENT_ALOLA_FAINTED_X          ...and it was here that it fainted. A faint in a ring does not count: that player still meets it here
//   FLAG_ALOLA_GONE_<map>_X        the script's: X does not stand on that map any more
//
// Two kinds:
//   - one of a kind: met once a save, wherever it was caught. Two of them stand in the way of the story (NECROZMA in the crater,
//     TAPU KOKO on the night of the feast): whoever has them already hears a word instead of a battle, and the story goes on
//   - the ULTRA BEASTS (`many`): there is a whole world of each, so one caught in a ring takes nothing away from the hunt with ANABEL
//
// Only modules that import nothing of the overworld belong up here (as in ow_unova_legends.js).
import * as Story from './events.js';
import * as Dex from './pokedex.js';

const flag = f => Story.getFlag(f), ev = f => flag('FLAG_ALOLA_EV_' + f), GONE = 'FLAG_ALOLA_GONE_';
const row = (species, dex, name, more) => ({ species, dex, name, home: true, flag: 'legend_caught_' + species, ko: 'EVENT_ALOLA_FAINTED_' + species.toUpperCase(), ...more });
/** One of a kind. `place`: the map it stands on. `story`: the story waits for its battle there, so it stands there until that is over. */
const one = (species, dex, name, place, more = {}) => row(species, dex, name, {
	maps: ['MAP_ALOLA_' + place], gone: [`${GONE}${place}_${species.toUpperCase()}`], knows: `It knows the ${name} that travels with you. It wants no fight.`, ...more });
/** A beast: `hunt`, where the story meets it, and `world`, its own, where another stands. `met`: the event of the hunt */
const beast = (species, dex, name, hunt, world, met = null) => row(species, dex, name, {
	many: true, knows: 'It has never seen you before.', maps: [hunt, world].filter(Boolean).map(m => 'MAP_ALOLA_' + m), gone: world ? [`${GONE}${world}_${species.toUpperCase()}`] : [`${GONE}${hunt}_${species.toUpperCase()}`, 'FLAG_ALOLA_EV_' + met] });

export const ALOLA_HOME = [
	one('tapukoko', 785, 'TAPU KOKO', 'RUINS_OF_CONFLICT_ALTAR', { story: 'KOKO_DONE' }),
	one('tapulele', 786, 'TAPU LELE', 'RUINS_OF_LIFE_ALTAR'),
	one('tapubulu', 787, 'TAPU BULU', 'RUINS_OF_ABUNDANCE_ALTAR'),
	one('tapufini', 788, 'TAPU FINI', 'RUINS_OF_HOPE_ALTAR'),
	beast('nihilego', 793, 'NIHILEGO', 'DIGLETTS_TUNNEL', 'ULTRA_DEEP_SEA'),
	beast('buzzwole', 794, 'BUZZWOLE', 'MELEMELE_MEADOW', 'ULTRA_JUNGLE'),
	beast('pheromosa', 795, 'PHEROMOSA', 'VERDANT_CAVERN', 'ULTRA_DESERT'),
	beast('xurkitree', 796, 'XURKITREE', 'LUSH_JUNGLE_EAST', 'ULTRA_PLANT'),
	beast('celesteela', 797, 'CELESTEELA', 'MALIE_GARDEN', 'ULTRA_CRATER'),
	beast('kartana', 798, 'KARTANA', 'ROUTE_17', 'ULTRA_FOREST'),
	beast('guzzlord', 799, 'GUZZLORD', 'RESOLUTION_CAVE_DEN', 'ULTRA_RUIN'),
	// (it wakes twice: `story` is the crater before the League. If it fainted there it lies there again afterwards, NECROZMA#again)
	one('necrozma', 800, 'NECROZMA', 'MOUNT_LANAKILA_CRATER', { story: 'CRATER_FREE', gone: [GONE + 'MOUNT_LANAKILA_CRATER_NECROZMA_AGAIN'],
		knows: 'It lifts its head, and sees the NECROZMA that travels with you.\n\nSomebody has come out of the dark before it. That seems to be enough.' }),
	one('magearna', 801, 'MAGEARNA', 'SEAFOLK_VILLAGE_BOAT_BUILDERS_WORKSHOP'),
	one('marshadow', 802, 'MARSHADOW', 'THRIFTY_MEGAMART_BACK_ROOM'),
	beast('stakataka', 805, 'STAKATAKA', 'PONI_GROVE', null, 'STAKATAKA_CAUGHT_UP'),
	beast('blacephalon', 806, 'BLACEPHALON', 'PONI_GROVE', null, 'BLACEPHALON_CAUGHT_UP'),
	one('zeraora', 807, 'ZERAORA', 'BLUSH_MOUNTAIN_POWER_STATION'),
	one('melmetal', 809, 'MELMETAL', 'OUTER_CAPE_RECYCLING_PLANT'),
];
export const alolaLegend = species => ALOLA_HOME.find(e => e.species === String(species || '').toLowerCase().replace(/^species_/, '')) || null;
/** the row a script's battle on this map belongs to, or null */
export const alolaLegendAt = (mapId, species) => ALOLA_HOME.find(e => e.species === species && e.maps.includes(mapId)) || null;
/** a word instead of a battle: it is one of a kind, and you have it already (KALOS's five are asked too) */
export const knowsYours = e => !!e?.knows && !e.many && flag(e.flag) && Dex.isCaught(e.species);
const settled = e => flag(e.flag) && (Dex.isCaught(e.species) || flag(e.ko));

/** The rings' flags and ALOLA's own joined, on every map entry and at boot, before the map puts its people out (ow_story.js
 *  runMapSetupScripts): one of a kind that you have, or that fainted here, does not stand there. It only ever adds a flag.
 *  (Not before the story is through with it: until then it stands there, and says that it knows yours.) */
export function joinAlolaLegends() {
	if (!flag('ALOLA_BEGUN')) return;
	for (const e of ALOLA_HOME) if (!e.many && settled(e) && (!e.story || ev(e.story))) for (const f of e.gone) if (!flag(f)) Story.setFlag(f);
}
/** A HALL OF FAME: the ones that fainted and were never caught are back (ow_progression.js returnFaintedLegendaries). -> their names.
 *  The beasts of the hunt come back in their own world, for nobody hunts them twice. */
export function returnFaintedAlola() {
	const back = [];
	for (const e of ALOLA_HOME) {
		if (!flag(e.flag) || Dex.isCaught(e.species)) continue;
		for (const f of [e.flag, e.ko, ...e.gone]) Story.clearFlag(f);
		back.push(e.species);
	}
	return back;
}

// ---------- how a player finds them ----------
// one line for each; '' while its way is not open
const champion = line => () => ev('ALOLA_CHAMPION') ? line : '';
const hunt = (from, met, line, world) => () => ev(from) && !ev(met) ? line : ev(met) && ev('LIGHT_BACK') ? `Another ${world}` : '';
const HINTS = {
	tapukoko: () => ev('KOKO_MET') && ev('ALOLA_CHAMPION') ? 'TAPU KOKO is waiting at the altar of the RUINS OF CONFLICT.' : '',
	tapulele: champion('Butterflies sit in the altar room of the RUINS OF LIFE. They belong to somebody.'),
	tapubulu: champion('The altar room of the RUINS OF ABUNDANCE smells of cut grass.'),
	tapufini: champion('There is fog in the altar room of the RUINS OF HOPE.'),
	nihilego: hunt('ANABEL_TRIED', 'NIHILEGO_CAUGHT_UP', "ANABEL's first beast hangs in the upper half of DIGLETT'S TUNNEL.", 'NIHILEGO drifts at the bottom of the ULTRA DEEP SEA.'),
	buzzwole: hunt('SECOND_CALL', 'BUZZWOLE_CAUGHT_UP', 'The strong one is in MELEMELE MEADOW.', 'BUZZWOLE shows its muscles in the ULTRA JUNGLE.'),
	pheromosa: hunt('BUZZWOLE_CAUGHT_UP', 'PHEROMOSA_CAUGHT_UP', 'The fast one ran into VERDANT CAVERN.', 'PHEROMOSA runs in the ULTRA DESERT.'),
	xurkitree: hunt('THIRD_CALL', 'XURKITREE_CAUGHT_UP', 'In the eastern clearing of LUSH JUNGLE stands a tree with fairy lights.', 'XURKITREE stands in the ULTRA PLANT.'),
	kartana: hunt('FOURTH_CALL', 'KARTANA_CAUGHT_UP', 'Something as thin as paper is cutting up ROUTE 17.', 'KARTANA folds itself in the ULTRA FOREST.'),
	celesteela: hunt('KARTANA_CAUGHT_UP', 'CELESTEELA_CAUGHT_UP', 'A tower with a skirt has come down in MALIE GARDEN.', 'CELESTEELA stands in the ULTRA CRATER.'),
	guzzlord: hunt('CELESTEELA_CAUGHT_UP', 'GUZZLORD_CAUGHT_UP', 'LOOKER is waiting before RESOLUTION CAVE. The last one is down there.', 'GUZZLORD eats what is left of the ULTRA RUIN.'),
	necrozma: () => ev('GLADION_WAVED') && !ev('CRATER_FREE') ? 'Something dark lies in the crater of MOUNT LANAKILA.' : ev('CRATER_FREE') && ev('ALOLA_CHAMPION') ? 'It is dark again in the crater of MOUNT LANAKILA.' : '',
	magearna: champion("In the boat workshop of SEAFOLK VILLAGE a sheet has been folded. Somebody has woken up."),
	marshadow: () => ev('ALOLA_CHAMPION') && ev('ACEROLA_TRIAL') ? 'At night, in the back room of the old MEGAMART, one has two shadows.' : '',
	stakataka: () => ev('FEAST_OVER') && !ev('STAKATAKA_CAUGHT_UP') ? 'A wall with eyes stands in PONI GROVE.' : '',
	blacephalon: () => ev('FEAST_OVER') && !ev('BLACEPHALON_CAUGHT_UP') ? 'Somebody is juggling its own head in PONI GROVE.' : '',
	zeraora: champion('Somebody is turning the wheel in the power station on BLUSH MOUNTAIN.'),
	melmetal: () => ev('MELTAN_MET') ? 'The scrap heap at the RECYCLING PLANT of OUTER CAPE has stood up, they say.' : '',
};
/** the log's line for one of them: '' when you have it, when it is over, or when its way is not open yet */
export const alolaHint = species => {
	const e = alolaLegend(species);
	return e && !Dex.isCaught(e.species) && !(settled(e) && !e.many) ? HINTS[e.species]() : '';
};
export const alolaHints = () => Object.keys(HINTS).map(alolaHint).filter(Boolean);
export const alolaLegendsCaught = () => ALOLA_HOME.filter(e => Dex.isCaught(e.species)).length;
