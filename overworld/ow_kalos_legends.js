// ow_kalos_legends.js — KALOS's five legendaries at home: XERNEAS, YVELTAL, ZYGARDE, DIANCIE and VOLCANION. They stood in
// HOOPA's rings before (legendaries_postgame.js). HOOPA itself has no place in KALOS and keeps its ring.
//
// Unlike UNOVA's (ow_unova_legends.js) they are people of their maps, with scripts of their own: tools/regions/KALOS/places
// says where each stands, what it says, and which flag says it is gone. This file is what those scripts do not know: that a
// legendary is met once a save, wherever it was caught. The two sets of flags are joined in ONE place, joinKalosLegends().
//
//   legend_caught_X               the ring's own flag, and the one everything counts by. Set when X is caught or faints, here or in a ring
//   EVENT_KALOS_FAINTED_X         ...and it was here that it fainted. A faint in a ring does not count: that player still meets it here
//   FLAG_KALOS_GONE_<map>_X       the script's: X does not stand on that map any more
//   FLAG_KALOS_EV_X_WOKEN         the script's, XERNEAS and YVELTAL only: X woke in the base under GEOSENGE, for the climax.
//                                 Only one of the two does; the other stands in GEOSENGE TOWN once DIANTHA is beaten
//
// Only modules that import nothing of the overworld belong up here (as in ow_unova_legends.js).
import * as Story from './events.js';
import * as Dex from './pokedex.js';

const flag = f => Story.getFlag(f), ev = f => flag('FLAG_KALOS_EV_' + f);
const BASE = 'MAP_KALOS_TEAM_FLARE_SECRET_HQ_BASEMENT', TOWN = 'MAP_KALOS_GEOSENGE_TOWN';

/** One of the five. `maps`: where a script fights it. `gone`: what the scripts set when it has left the place where it stands. */
const one = (species, dex, maps, gone, more = {}) => {
	const X = species.toUpperCase();
	return { species, dex, maps, gone, home: true, flag: 'legend_caught_' + species, ko: 'EVENT_KALOS_FAINTED_' + X,
		knows: `It knows the ${X} that travels with you. It wants no fight.`, ...more };
};
/** ...the two of the climax: `woken` its own, `other` its brother's */
const pair = (species, dex, other, knows) => one(species, dex, [BASE, TOWN], ['FLAG_KALOS_GONE_GEOSENGE_TOWN_' + species.toUpperCase()],
	{ woken: `FLAG_KALOS_EV_${species.toUpperCase()}_WOKEN`, other: `FLAG_KALOS_EV_${other}_WOKEN`, knows });

export const KALOS_FIVE = [
	pair('xerneas', 716, 'YVELTAL', 'It knows the scent of another XERNEAS on you, and lowers its antlers.\n\nIt wants no fight. It has slept for a long time, and it wants to be out under the trees. It goes past you, and is gone.'),
	pair('yveltal', 717, 'XERNEAS', 'It knows the scent of another YVELTAL on you, and folds its wings.\n\nIt wants no fight. It has slept for a long time, and it wants the open sky. It goes over your head, and is gone.'),
	// (CORALIE holds the lamp over ZYGARDE, and asks about EV_ZYGARDE_GONE)
	one('zygarde', 718, ['MAP_KALOS_TERMINUS_CAVE_B3F'], ['FLAG_KALOS_GONE_TERMINUS_CAVE_B3F_ZYGARDE', 'FLAG_KALOS_EV_ZYGARDE_GONE'],
		{ told: 'FLAG_KALOS_TERMINUS_CAVE_B2F_CORALIE_ONCE' }),   // (...and once, before that, she says "It lies right under us": not to who has it)
	one('diancie', 719, ['MAP_KALOS_REFLECTION_CAVE_B3F'], ['FLAG_KALOS_GONE_REFLECTION_CAVE_B3F_DIANCIE']),
	one('volcanion', 721, ['MAP_KALOS_KALOS_POWER_PLANT_REACTOR'], ['FLAG_KALOS_GONE_KALOS_POWER_PLANT_REACTOR_VOLCANION']),
];
export const kalosLegend = species => KALOS_FIVE.find(e => e.species === String(species || '').toLowerCase().replace(/^species_/, '')) || null;
/** the row a script's battle on this map belongs to, or null */
export const kalosLegendAt = (mapId, species) => KALOS_FIVE.find(e => e.species === species && e.maps.includes(mapId)) || null;

/** The player has it: caught here or in a ring. It is not met again. */
export const owned = e => flag(e.flag) && Dex.isCaught(e.species);
/** Over, for good or until the next HALL OF FAME: caught, or it fainted here (the rule of UNOVA's: spent() there). */
export const settled = e => flag(e.flag) && (Dex.isCaught(e.species) || flag(e.ko));
/** The scripts say it has been fought to an end: it left its place, or it was the one that woke for the climax (once the
 *  other counts as woken too, both are at home in the town: returnFaintedKalos) */
const over = e => flag(e.gone[0]) || !!e.woken && flag(e.woken) && !flag(e.other);

/** THE ONE PLACE where the rings' flags and KALOS's own are joined, both ways: on every map entry and at boot, before the map
 *  puts its people out (ow_story.js runMapSetupScripts). It only ever adds a flag, and finds nothing to do the second time.
 *   - fought to an end by the scripts, and the legend's flag does not know it (a save from before they left the rings): now it does
 *   - over by the legend's flag, and the scripts do not know it (caught in a ring): it does not stand there */
export function joinKalosLegends() {
	if (!flag('KALOS_BEGUN')) return;
	const set = f => { if (!flag(f)) Story.setFlag(f); };
	for (const e of KALOS_FIVE) {
		if (over(e)) { set(e.flag); if (!Dex.isCaught(e.species)) set(e.ko); }
		if (settled(e)) e.gone.forEach(set);
		if (e.told && owned(e)) set(e.told);
	}
}

/** A HALL OF FAME: the ones that fainted and were never caught are back (ow_progression.js returnFaintedLegendaries). -> their names.
 *  One that fainted at the climax cannot wake there twice: it stands in GEOSENGE TOWN from now on, beside the other or alone. */
export function returnFaintedKalos() {
	const back = [];
	for (const e of KALOS_FIVE) {
		if (!flag(e.flag) || Dex.isCaught(e.species)) continue;
		if (e.woken && flag(e.woken)) Story.setFlag(e.other);
		for (const f of [e.flag, e.ko, ...e.gone]) Story.clearFlag(f);
		back.push(e.species);
	}
	return back;
}

// ---------- what KALOS's people say of them ----------
// Three of them speak of a legendary that the place file (tools/regions/KALOS/places) takes to be there. For whoever has it already, or has
// beaten it, they get words of their own as the map's scripts load (ow_transitions.js): a branch before the old words, which stay as they are.
const POWER = 'KalosKalosPowerPlant_Reactor_EventScript_ScientistRound_State3', CORALIE = 'KalosTerminusCave_B2F_EventScript_Coralie', MOM = 'KalosGeosengeTown_EventScript_MomMiddle_State4';
const when = (f, state, label) => ({ op: 'branch', kind: 'goto', cond: { flag: f, state }, label });
const says = label => [{ op: 'msg', text: label + '_Text' }, { op: 'end' }];
const WORDS = {
	KalosTerminusCave_B2F: {
		first: CORALIE, more: [when('FLAG_KALOS_EV_ZYGARDE_GONE', true, CORALIE + '_Still')],   // (she looks for the CHAMPION first: he gets the place file's words)
		labels: { [CORALIE + '_Still']: 'This is where they stopped digging, and I see why.\n\nSomething breathed down there. Put your hand on the floor. It is still now.\n\nBut it is deep, and it is dark. Come back when nobody in KALOS can beat you. Then I step aside.' },
	},
	KalosKalosPowerPlant_Reactor: {
		first: POWER, more: [when('FLAG_KALOS_GONE_KALOS_POWER_PLANT_REACTOR_VOLCANION', true, POWER + '_Alone')],
		labels: { [POWER + '_Alone']: 'The reactor runs at its proper heat, to the degree.\n\nThere is nobody on the bridge. I looked twice.' },
	},
	// (each stands on the planks when the other woke for the climax, and has not gone)
	KalosGeosengeTown: {
		first: MOM, more: [{ op: 'goto', label: MOM + '_Look' }],
		labels: { [MOM + '_Empty']: 'The planks lie empty.\n\nI hang my washing over them again. It dries best there.' },
		scripts: own => ({
			[MOM + '_Look']: [when('FLAG_KALOS_EV_YVELTAL_WOKEN', false, MOM + '_Look2'), when('FLAG_KALOS_GONE_GEOSENGE_TOWN_XERNEAS', false, MOM + '_Stands'), { op: 'goto', label: MOM + '_Look2' }],
			[MOM + '_Look2']: [when('FLAG_KALOS_EV_XERNEAS_WOKEN', false, MOM + '_Empty'), when('FLAG_KALOS_GONE_GEOSENGE_TOWN_YVELTAL', false, MOM + '_Stands'), { op: 'goto', label: MOM + '_Empty' }],
			[MOM + '_Stands']: own,
		}),
	},
};
/** the scripts of these three with their other words; `own`: the map's scripts as they were loaded */
export function kalosPatches(stem, own = {}) {
	const w = WORDS[stem], was = w && own[w.first];
	if (!was) return {};
	const at = Math.max(0, was.findIndex(o => o.op === 'msg'));
	return {
		...Object.fromEntries(Object.keys(w.labels).map(l => [l, says(l)])), ...w.scripts?.(was),
		[w.first]: [...was.slice(0, at), ...w.more, ...was.slice(at)],
	};
}
export const kalosStrings = stem => Object.fromEntries(Object.entries(WORDS[stem]?.labels || {}).map(([l, text]) => [l + '_Text', text]));

// ---------- how a player finds them ----------
const champion = line => () => ev('KALOS_CHAMPION') ? line : '';
// one line for each; '' while its way is not open. The first two share theirs: under the town both sleep, and one of them wakes
const inTown = other => {
	if (!ev('XERNEAS_WOKEN') && !ev('YVELTAL_WOKEN')) return ev('WEAPON_RISEN') ? 'Two old things sleep in the base under GEOSENGE TOWN. Go to one, and it wakes.' : '';
	return ev(other + '_WOKEN') && ev('WEAPON_STOPPED') && ev('KALOS_CHAMPION') ? 'Something stands on the new planks in GEOSENGE TOWN some mornings.' : '';
};
const HINTS = {
	xerneas: () => inTown('YVELTAL'),
	yveltal: () => inTown('XERNEAS'),
	zygarde: champion('CORALIE lets a CHAMPION go down to the floor under TERMINUS CAVE.'),
	diancie: champion('A small queen sits in the deepest hall of REFLECTION CAVE.'),
	volcanion: champion('Somebody stands on the reactor bridge of the KALOS POWER PLANT.'),
};
/** the log's line for one of them: '' when you have it (by a trade too: the log and the NEXT line count by the POKeDEX), when it is
 *  over, or when its way is not open yet */
export const kalosHint = species => {
	const e = kalosLegend(species);
	return e && !Dex.isCaught(e.species) && !settled(e) ? HINTS[e.species]() : '';
};
/** every line that is open, each said once */
export const kalosHints = () => [...new Set(Object.keys(HINTS).map(kalosHint).filter(Boolean))];
export const kalosLegendsCaught = () => KALOS_FIVE.filter(e => Dex.isCaught(e.species)).length;
