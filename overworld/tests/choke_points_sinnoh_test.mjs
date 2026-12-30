// choke_points_sinnoh_test.mjs — SINNOH is one line from gym to gym (the owner, 2026-12-29: "There needs to be a choke
// point defined after each gym that is unable to be moved past until beating the gym").
//
// It walks SINNOH's real map tiles with what a player from the older regions really brings: a BIKE from the first step, and
// each HM as soon as SINNOH's own badges allow it. The guards are the live ones (blockers.js, asked step by step). For every
// badge count 0..8:
//   1. the next gym can be reached, and none after it
//      (and with GARDENIA's badge alone, CYCLING ROAD still leads back to ROARK)
//   2. the guards take the way home from nobody: wherever a save may stand (it may have gone anywhere before the guards were
//      put there), if a way back to SANDGEM TOWN led from that tile without them, one still does with them
// and every guard stands on open floor, in front of you, with a picture that is there.
// Then the two islands of the older regions, which wait for a 6th badge: by sea CINNABAR and MOSSDEEP are shut at 5 and open
// at 6, and who is on them already comes home from every house and every shore.
// No browser.  node overworld/tests/choke_points_sinnoh_test.mjs
import { RULES, flood, loadMap, walkable } from '../../tools/audit_tile_reach.mjs';
import * as Badges from '../badges.js';
import * as Quest from '../quest.js';
import { A, done, guards, guardsStand, guardsTruthful, lostHomes, reach, setBadges, shutFor, storyStands } from './choke_points_lib.mjs';

const S = 'MAP_SINNOH_', HOME = [S + 'SANDGEM_TOWN', 12, 11];
const GYMS = ['OREBURGH_CITY_GYM', 'ETERNA_CITY_GYM', 'HEARTHOME_CITY_GYM', 'VEILSTONE_CITY_GYM', 'PASTORIA_CITY_GYM', 'CANALAVE_CITY_GYM', 'SNOWPOINT_CITY_GYM_1F', 'SUNYSHORE_CITY_GYM'].map(g => S + g);
const NAMES = ['ROARK', 'GARDENIA', 'FANTINA', 'MAYLENE', 'WAKE', 'BYRON', 'CANDICE', 'VOLKNER'];

// What the story itself holds shut, until which badge: [badges, map, tiles, what stands there]
const STORY = [
	[1, S + 'JUBILIFE_CITY', [[46, 5], [47, 4], [48, 4], [49, 4], [50, 4], [51, 4], [52, 4]], /JubilifeCity_EventScript_BlockNorth/],
	[5, S + 'ROUTE210_SOUTH', [[24, 42], [25, 42], [24, 41], [25, 40]], /SNPsyduck/],                  // the SECRETPOTION, after WAKE
	[7, S + 'VALOR_LAKEFRONT', [[52, 57], [52, 58], [52, 59], [52, 60], [52, 61]], /SNCollectorBlock/],  // SPEAR PILLAR, after CANDICE
	[9, S + 'SNOWPOINT_CITY', [[4, 58]], /FerrySailor/],                                                  // the boat to the post game
];
storyStands(STORY);

for (let n = 0; n <= 8; n++) {
	// 1. the line
	const seen = reach('SINNOH', HOME, n, STORY), open = GYMS.map(g => seen.has(g)), want = GYMS.map((g, i) => i <= n);
	A(open.join() === want.join(), n < 8 ? `${n} badges: the way leads to ${NAMES[n]}, and to no later gym` : '8 badges: every gym is open, and the road to the LEAGUE',
		GYMS.map((g, i) => open[i] === want[i] ? '' : `${NAMES[i]} is ${open[i] ? 'open too early' : 'out of reach'}`).filter(Boolean).join(', '));
	if (n === 8) A(seen.has(S + 'VICTORY_ROAD_1F') || [...seen.keys()].some(k => /VICTORY_ROAD/.test(k)), '8 badges: VICTORY ROAD is reached');

	// 2. the way home
	const { before, lost } = lostHomes('SINNOH', HOME, n);
	A(before > 1000 && !lost.length, `${n} badges: from each of ${before} places a save may stand, the guards leave the way home open`, `${lost.length} lost: ${lost.slice(0, 6).join(' ').replaceAll(S, '')}`);
}

// A save that won GARDENIA's badge first and has nobody who can ROCK SMASH: CYCLING ROAD is its only way back to ROARK
setBadges('SINNOH', 0); Badges.earn('SINNOH', 'forest');
{ const may = guards(); RULES.shut = shutFor('SINNOH', 0, STORY.slice(1)); RULES.step = (a, b) => may(a, b); }
A(flood(S + 'ETERNA_CITY', 16, 18).has(GYMS[0]), 'the FOREST BADGE alone, without ROCK SMASH: from ETERNA CITY the way back to ROARK is open');
RULES.shut = RULES.step = null;
for (const r of ['SINNOH', 'KANTO', 'HOENN']) guardsTruthful(r);

// CINNABAR (KANTO) and MOSSDEEP (HOENN), with SURF: [region, the open sea, the island, its name for quest.js, a spot only it leads to]
const tier = n => { Badges._reset(); for (const r of ['KANTO', 'JOHTO', 'HOENN']) for (const b of Badges.list(r).slice(0, n)) Badges.earn(r, b.id); };
for (const [region, sea, isle, name, seas, behind] of [
	['KANTO', ['MAP_ROUTE19', 12, 30], 'MAP_CINNABAR_ISLAND', 'CinnabarIsland', ['MAP_ROUTE20', 'MAP_ROUTE21_SOUTH', 'MAP_ROUTE21_NORTH', 'MAP_ROUTE19', ...['1F', 'B1F', 'B2F', 'B3F', 'B4F'].map(f => 'MAP_SEAFOAM_ISLANDS_' + f)], null],
	['HOENN', ['MAP_ROUTE124', 60, 60], 'MAP_MOSSDEEP_CITY', 'MossdeepCity', ['MAP_ROUTE124', 'MAP_ROUTE125', 'MAP_ROUTE126', 'MAP_ROUTE127', 'MAP_ROUTE128'], ['MAP_ROUTE125', 40, 20]],
]) {
	const maps = new Set([...seas, isle]), dry = m => m.id === 'MAP_SOOTOPOLIS_CITY';
	const from = (n, at, limit = maps) => { tier(n); const may = guards(); RULES.shut = dry; RULES.step = (a, b) => may(a, b) && (a[0] === b[0] || !Quest.blocked(region, b[0].map.name, a[0].map.name)); return flood(...at, { maps: limit }); };
	const starts = region === 'KANTO' ? [sea, ['MAP_ROUTE21_NORTH', 10, 20]] : [sea, ['MAP_ROUTE128', 30, 20]];
	for (const at of starts) {
		A(walkable(loadMap(at[0]), at[1], at[2]), `${name}: ${at} is open water`);
		const five = from(5, at);
		A(!five.has(isle) && !(behind && five.get(behind[0])?.has(behind[1] + ',' + behind[2])), `${name}: at 5 badges it is not reached by sea from ${at[0]}`, [...five.keys()].join());
		A(from(6, at).has(isle), `${name}: at 6 badges it is, from ${at[0]}`);
	}
	// the guards alone, as if quest.js did not ask: somebody is to be seen wherever you are turned back
	tier(5); const may = guards(); RULES.step = (a, b) => may(a, b);
	A(starts.every(at => !flood(...at, { maps }).has(isle)), `${name}: at 5 badges it is the patrol that turns you back, at every tile of the sea's edge`);
	const warp = loadMap(isle).warps[0], shore = [isle, warp.x, warp.y + 1], out = from(5, shore);
	A(seas.every(id => out.has(id)), `${name}: who stands there with 5 badges leaves by every sea`, seas.filter(id => !out.has(id)).join());
	if (behind) { const back = from(5, behind); A(back.has(isle) && back.has(sea[0]), `${name}: ...and from ${behind[0]} comes home through it`); }
	tier(5);
	const inside = [...new Set(loadMap(isle).warps.map(w => loadMap(w.dest_map)?.map.name).filter(Boolean))];
	A(inside.length > 3 && inside.every(f => !Quest.blocked(region, name, f)), `${name}: at 5 badges every house lets you out (${inside.length} doors)`, inside.filter(f => Quest.blocked(region, name, f)).join());
	A(!!Quest.blocked(region, name, seas[0] === 'MAP_ROUTE20' ? 'Route20' : 'Route124'), `${name}: at 5 badges quest.js shuts it from the sea as well`);
}

// 3. the guards themselves
guardsStand('SINNOH', S, 8);
done();
