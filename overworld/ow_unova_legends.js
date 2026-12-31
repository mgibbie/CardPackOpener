// ow_unova_legends.js — UNOVA's thirteen legendaries at home: where each one is, when it may be met, what it fights with,
// and the line of the log that leads to it. They stood in HOOPA's rings before (legendaries_postgame.js).
//
// Eleven stand on a square, a row of the tile table (ow_legendaries.js merges UNOVA_LEGENDS); TORNADUS and THUNDURUS roam
// (ow_features.js takes UNOVA_ROAMERS). A scene of the map's scripts only makes one APPEAR: it sets the row's `shown` flag
// before it speaks, so a game closed in the middle of the scene finds the POKeMON on its square. (tools/unova_own.py)
//
// Only modules that import nothing of the overworld belong up here: ow_legendaries.js reads the table while it loads.
import * as Story from './events.js';
import * as Dex from './pokedex.js';
import { safeLoad } from './safestore.js';

const LEAGUE = 'EVENT_UNOVA_BEAT_POKEMON_LEAGUE';
const flag = f => Story.getFlag(f);

/** One of the thirteen. `flag` is the ring's own, so what a save has caught or counted stays as it is; `met` is set when
 *  its battle starts, `ko` when it faints at home, `shown` by the scene that brings it out; `sky`: the weather it brings, which goes when it goes. */
const one = (species, dex, moves, over = 1) => {
	const X = species.toUpperCase();
	return { species, dex, over, moves, home: true, flag: 'legend_caught_' + species, met: 'EVENT_UNOVA_MET_' + X, ko: 'EVENT_UNOVA_FAINTED_' + X };
};
/** ...that stands on a square once its scene has shown it (`shown: false`: it needs none, and always stands there). */
const home = (species, dex, x, y, moves, intro, { over = 1, shown = true, ...more } = {}) => {
	const e = { ...one(species, dex, moves, over), x, y, intro, ...more };
	if (shown) {
		e.shown = 'EVENT_UNOVA_LEGEND_' + species.toUpperCase();
		e.requires = () => flag(e.shown);
	}
	return e;
};

/** COBALION looks at the first of your team that can fight: hurt or ill, and it will not have you */
function cobalionRefuses(team) {
	const lead = (team || []).find(m => m && !m.isEgg && !m.egg && m.curHP > 0);
	return lead && lead.curHP >= lead.maxHP && !lead.status ? '' : "COBALION looks at your POKéMON's wounds, then at you. It will not raise its horn.";
}

export const UNOVA_LEGENDS = {
	MAP_UNOVA_LIBERTY_CELLAR: home('victini', 494, 4, 5, ['vcreate', 'searingshot', 'zenheadbutt', 'flareblitz'],
		'VICTINI bounces on its toes. Again?'),
	MAP_UNOVA_GUIDANCE_CHAMBER: home('cobalion', 638, 7, 3, ['sacredsword', 'ironhead', 'swordsdance', 'retaliate'],
		'It steps forward on the ledge. You have been weighed.', { shown: false, refuse: cobalionRefuses }),
	MAP_UNOVA_TRIAL_CHAMBER: home('terrakion', 639, 5, 3, ['sacredsword', 'stoneedge', 'rockslide', 'swordsdance'],
		'It breaks walls so that others can walk through. Now it lowers its head to see what came.'),
	MAP_UNOVA_RUMINATION_FIELD: home('virizion', 640, 7, 5, ['sacredsword', 'leafblade', 'gigadrain', 'swordsdance'],
		'It has not moved. It was waiting to see if you would run.'),
	MAP_UNOVA_PLEDGE_GROVE: home('keldeo', 647, 8, 7, ['secretsword', 'hydropump', 'aquajet', 'sacredsword'],
		'KELDEO waits at the edge of the ring. It bows.'),
	MAP_UNOVA_ABUNDANT_SHRINE: home('landorus', 645, 9, 6, ['earthquake', 'rockslide', 'sandstorm', 'hammerarm'],
		'It wants to know whether you can hold what it holds back.'),
	MAP_UNOVA_DRAGONSPIRAL_TOWER_ROOF: [
		home('reshiram', 643, 8, 4, ['fusionflare', 'blueflare', 'dragonpulse', 'extrasensory'],
			'RESHIRAM looks down at you. It is only asking whether you meant it.', { over: 2 }),
		home('zekrom', 644, 9, 4, ['fusionbolt', 'boltstrike', 'dragonclaw', 'zenheadbutt'],
			"ZEKROM's tail hums like a wire. It would like to see what should be.", { over: 2, sky: 'RAIN_THUNDERSTORM' }),
	],
	MAP_UNOVA_GIANT_CHASM_ROOMS: home('kyurem', 646, 7, 4, ['glaciate', 'dragonpulse', 'icebeam', 'scaryface'],
		'It does not get up. It looks at you as at something it lost.', { sky: 'SNOW' }),
	MAP_UNOVA_NIMBASA_PARK_RUNWAY: home('meloetta', 648, 4, 3, ['relicsong', 'psychic', 'closecombat', 'teeterdance'],
		'It wants the song danced back.'),
	// (it stood here before the rings went: its old script's flag is `old`, see spent())
	MAP_UNOVA_TWIST_MOUNTAIN_GENESECT_ROOM: home('genesect', 649, 7, 3, ['technoblast', 'magnetbomb', 'signalbeam', 'icebeam'],
		'The light on its cannon stays dark.', { shown: false, old: 'EVENT_UNOVA_TWIST_MOUNTAIN_GENESECT', oldScript: 'Un_TwistMountainGenesectScript', scene: 'Un_TwistMountainGenesectMeet' }),
};

// ---------- the two that roam ----------
export const STORM_SEEN = 'EVENT_UNOVA_STORM_SEEN';
const roamer = (species, dex, sky, moves) => ({ ...one(species, dex, moves), region: 'UNOVA', let: STORM_SEEN, sky });
export const UNOVA_ROAMERS = {
	tornadus: roamer('tornadus', 641, 'RAIN', ['hurricane', 'extrasensory', 'raindance', 'agility']),
	thundurus: roamer('thundurus', 642, 'RAIN_THUNDERSTORM', ['thunder', 'shockwave', 'raindance', 'agility']),
};
const ROADS = ['UnovaRoute6', 'UnovaRoute7', 'UnovaRoute7North', 'UnovaRoute12', 'UnovaRoute14'];
const ROADS_LATER = ['UnovaRoute8', 'UnovaRoute9', 'UnovaRoute11'];   // the road goes there only after DRAGONSPIRAL TOWER
export const UNOVA_ROADS = [...ROADS, ...ROADS_LATER];
export const unovaRoads = () => flag('EVENT_UNOVA_FINISHED_DRAGONSPIRAL_TOWER') ? UNOVA_ROADS : ROADS;
export const isUnovaRoad = name => UNOVA_ROADS.includes(name);

/** every row: the eleven of the squares, then the two that roam */
export const UNOVA_THIRTEEN = [...Object.values(UNOVA_LEGENDS).flat(), ...Object.values(UNOVA_ROAMERS)];
export const unovaLegend = species => UNOVA_THIRTEEN.find(e => e.species === String(species || '').toLowerCase().replace(/^species_/, ''));

/** Is this legendary (a row of the table, or a roamer's) over for good, or until the next HALL OF FAME?
 *  Everywhere else its flag says so. At home the flag alone does not: one that FAINTED in a ring left its flag and nothing
 *  caught, and that player still meets it here. It takes the DEX, or the flag of its faint at home. */
export function spent(e) {
	if (!e.home) return flag(e.flag);
	return (flag(e.flag) || !!e.old && flag(e.old)) && (Dex.isCaught(e.species) || flag(e.ko));
}
/** GENESECT's meeting from before the rings went, saved in mid-battle: its script ended by taking GENESECT's object away,
 *  which set the row's `old` flag. That object is not on the map any more (the square is the row's), so the reload sets it. */
export const oldMeeting = end => UNOVA_THIRTEEN.find(e => e.old && e.oldScript === end?.frames?.[0]?.label);
/** Has the player met it (at home or in a ring)? What opens the next of a chain. */
export function metLegend(species) {
	const e = unovaLegend(species);
	return !!e && (flag(e.met) || flag(e.flag) || Dex.isCaught(species));
}

/** `UnovaRoute7North`, `SinnohRoute205_South`, `Route32` -> ROUTE n: where a roamer is, as people say it */
export const roadName = map => String(map || '').replace(/^(?:Sinnoh|Unova)?Route(\d+).*$/, 'ROUTE $1');

/** the brother who is on this road now, or nobody */
export const brotherOn = map => {
	const at = safeLoad('magepunk_roamers_v1', {});
	return Object.values(UNOVA_ROAMERS).find(e => at[e.species]?.map === map && !at[e.species].down && !spent(e)) || null;
};

// ---------- how a player finds them ----------
const SONGS = [['EVENT_UNOVA_SONG_1', 'STRIATON'], ['EVENT_UNOVA_SONG_2', 'CASTELIA'], ['EVENT_UNOVA_SONG_3', 'NIMBASA']];
const wander = species => {
	if (!flag(STORM_SEEN)) return flag('EVENT_UNOVA_SKYLA_RETURNED') ? 'A storm hangs over ROUTE 7.' : '';
	const at = safeLoad('magepunk_roamers_v1', {})[species];
	return at?.map && !at.down ? `${species.toUpperCase()} is over ${roadName(at.map)}. Go anywhere else, and it moves on.` : '';
};
const stones = () => !flag(LEAGUE) ? '' : flag('EVENT_UNOVA_GOT_DRAGON_STONES') ? 'Take the stones up DRAGONSPIRAL TOWER.' : "LENORA in NACRENE's MUSEUM has two warm stones for you.";
const both = (a, b) => metLegend(a) && metLegend(b);
// one line for each, in the order of the road; '' while its way is not open. (A catch in one of HOOPA's rings can come long
// before the road does: LANDORUS and KELDEO wait for the flag that opens the way to ROUTE 14 and to FLOCCESY, chokes.json)
const HINTS = {
	victini: () => flag('ENGINE_UNOVA_INSECTBADGE') ? "A SAILOR on CASTELIA's east pier wants somebody to look in at LIBERTY GARDEN." : '',
	meloetta: () => {
		if (!flag('ENGINE_UNOVA_BASICBADGE')) return '';
		if (flag('EVENT_UNOVA_SONG_WHOLE')) return 'Somebody sings under NIMBASA PARK.';
		if (!flag('EVENT_UNOVA_SONG_ASKED')) return 'The GUITARIST in NACRENE CAFE lacks three bars of a song.';
		const left = SONGS.filter(([f]) => !flag(f)).map(([, town]) => town);
		return left.length ? `Bars of the old song are still hummed in ${left.join(' and ')}.` : 'The song is whole. Hum it to the GUITARIST in NACRENE CAFE.';
	},
	tornadus: () => wander('tornadus'),
	thundurus: () => wander('thundurus'),
	landorus: () => flag('ENGINE_UNOVA_POKEDEX') && both('tornadus', 'thundurus') ? 'The shrine west of ROUTE 14 has an empty place between two clouds.' : '',
	cobalion: () => flag('EVENT_UNOVA_SKYLA_RETURNED') ? 'An OLD MAN sits in a chamber at the top of MISTRALTON CAVE.' : '',
	virizion: () => metLegend('cobalion') && flag('ENGINE_UNOVA_BASICBADGE') ? 'The trees have moved over in the north of PINWHEEL FOREST.' : '',
	terrakion: () => metLegend('cobalion') && flag('ENGINE_UNOVA_LEGENDBADGE') ? 'Something knocks behind a wall on the third floor of VICTORY ROAD.' : '',
	keldeo: () => flag('EVENT_UNOVA_GIVEN_NIMBASA_PARK_OUTSIDE_PASS') && metLegend('cobalion') && both('terrakion', 'virizion') ? 'Somebody practises in the trees north of FLOCCESY TOWN.' : '',
	reshiram: stones,
	zekrom: stones,
	kyurem: () => flag(LEAGUE) ? 'It is cold in LACUNOSA. The wind comes from GIANT CHASM.' : '',
	genesect: () => flag('EVENT_UNOVA_OPENED_TWIST_MOUNTAIN') ? 'N opened TWIST MOUNTAIN. Something waits inside.' : '',
};
/** the log's line for one of them: '' when you have it (by a trade too: the log counts by the POKeDEX), when it is spent, or when its way is not open yet */
export const legendHint = species => {
	const e = unovaLegend(species);
	return e && !Dex.isCaught(e.species) && !spent(e) ? HINTS[e.species]() : '';
};
/** every line that is open, in the order of the road, each said once (two brothers under one storm, two stones) */
export const openHints = () => [...new Set(Object.keys(HINTS).map(legendHint).filter(Boolean))];
export const unovaLegendsCaught = () => UNOVA_THIRTEEN.filter(e => Dex.isCaught(e.species)).length;
