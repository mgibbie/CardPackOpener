// sinnoh_outbreak.js — SINNOH's swarm of the day (the source's mass_outbreak.c).
//
// The girl in the rival's house in Sandgem Town hears about one a day once you have the National Dex. That day, half
// of what jumps out of that place's grass is the species she names, at its own level.
import * as Story from './events.js';

const R = (species, level, n) => ({ species, level, map: 'MAP_SINNOH_ROUTE' + n, place: 'ROUTE ' + n });
export const OUTBREAKS = [
	R('doduo', 4, 201), R('zigzagoon', 5, 202), R('cubone', 6, 203), R('larvitar', 18, 206), R('phanpy', 9, 207), R('dunsparce', 20, 208),
	R('snubbull', 21, 209), R('spoink', 25, 214), R('drowzee', 21, 215), R('delibird', 34, 217), R('voltorb', 30, 218), R('farfetchd', 31, 221),
	R('skitty', 41, 222), R('natu', 52, 224), R('makuhita', 50, 225), R('krabby', 50, 226), R('spinda', 55, 227), R('beldum', 53, 228),
	R('pinsir', 50, 229), R('corsola', 50, 230),
	{ species: 'electrike', level: 11, map: 'MAP_SINNOH_VALLEY_WINDWORKS', place: 'VALLEY WINDWORKS' },
	{ species: 'slakoth', level: 13, map: 'MAP_SINNOH_ETERNA_FOREST', place: 'ETERNA FOREST' },
];
const WHICH = 'VAR_SN_OUTBREAK', DAY = 'VAR_SN_OUTBREAK_DAY', TOLD = 'FLAG_DAILY_SN_SWARM';
const today = () => (Story.getVar('VAR_DAYS') | 0) + 1;   // (+ 1: day 0 is not "never")

/** The swarm on now, or null. */
export const outbreakNow = () => (Story.getVar(DAY) === today() && OUTBREAKS[(Story.getVar(WHICH) | 0) - 1]) || null;
/** Today's swarm: the one already on, else a new one begins. */
export function dailyOutbreak(rnd = Math.random) {
	const on = outbreakNow();
	if (on) return on;
	const k = Math.min(OUTBREAKS.length - 1, Math.floor(rnd() * OUTBREAKS.length));
	Story.setVar(WHICH, k + 1); Story.setVar(DAY, today()); Story.setFlag(TOLD);
	return OUTBREAKS[k];
}
/** What the swarm puts in a wild roll's place: {id, level}, or null (no swarm here, or this one is the place's own). */
export function outbreakPick(mapId, kind, rnd = Math.random) {
	if (kind !== 'land' || !/^MAP_SINNOH_/.test(mapId || '')) return null;
	const o = outbreakNow();
	return o && o.map === mapId && rnd() < 0.5 ? { id: o.species, level: o.level } : null;
}
