// ow_hisui_legends.js — HISUI's own: ENAMORUS, the fourth wind, in the red mud of the SCARLET BOG.
//
// Every other legendary of HISUI's story has a home in SINNOH or UNOVA. In the old land you only meet them: no ball holds them there,
// and they have no rows anywhere. ENAMORUS is like GALAR's (ow_galar_legends.js): beaten or caught, she comes along. What her script does
// not know is who caught one in HOOPA's ring before:
//
//   legend_caught_enamorus   the ring's own flag, set when she is caught or beaten, here or in a ring
//   gift, gone               the script's: she has been handed over; she does not sit there any more
//
// Only modules that import nothing of the overworld belong up here (as in ow_unova_legends.js).
import * as Story from './events.js';
import * as Dex from './pokedex.js';

const flag = f => Story.getFlag(f), ev = f => flag('FLAG_HISUI_EV_' + f);
export const HISUI_HOME = [
	{ species: 'enamorus', dex: 905, name: 'ENAMORUS', home: true, flag: 'legend_caught_enamorus', maps: ['MAP_HISUI_SCARLET_BOG'],
		gift: 'FLAG_HISUI_GOT_SCARLET_BOG_SCENE_THE_FOURTH_WIND_GIVE_POKEMON_ENAMORUS', gone: 'ENAMORUS_MET',
		knows: 'She sees the ENAMORUS that travels with you, and claps her hands. She wants no fight.' },
];
export const hisuiLegend = species => HISUI_HOME.find(e => e.species === String(species || '').toLowerCase().replace(/^species_/, '')) || null;
/** the row a script's battle on this map belongs to, or null */
export const hisuiLegendAt = (mapId, species) => HISUI_HOME.find(e => e.species === species && e.maps.includes(mapId)) || null;

/** On every map entry and at boot, before the map puts its people out (ow_story.js runMapSetupScripts). It only ever adds a flag. */
export function joinHisuiLegends() {
	if (!flag('HISUI_BEGUN')) return;
	// (`gone` waits for the other three winds: COGITA counts all four, and asks for her last)
	const winds = ev('TORNADUS_SEEN') && ev('THUNDURUS_SEEN') && ev('LANDORUS_SEEN');
	for (const e of HISUI_HOME) if (flag(e.flag) && Dex.isCaught(e.species)) for (const f of [e.gift, winds && 'FLAG_HISUI_EV_' + e.gone]) if (f && !flag(f)) Story.setFlag(f);
}

// ---------- how a player finds her ----------
/** the log's line: '' when you have her, or when her way is not open yet */
export const hisuiHints = () => (ev('GENIES_TOLD') && !Dex.isCaught('enamorus') ? ['COGITA says that a fourth wind blows over the SCARLET BOG, once you have met the other three.'] : []);
export const hisuiLegendsCaught = () => HISUI_HOME.filter(e => Dex.isCaught(e.species)).length;
