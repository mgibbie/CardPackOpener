// choke_points_johkanto_test.mjs — JOHKANTO is one line from gym to gym, in the order the owner chose on 2026-12-29: SABRINA,
// JANINE, LT. SURGE, ERIKA, BROCK, MISTY, BLAINE, BLUE ("There needs to be a choke point defined after each gym that is unable
// to be moved past until beating the gym").
//
// It walks the region's real map tiles from the port of VERMILION with each HM as soon as JOHKANTO's own badges allow it. The
// guards are the live ones (blockers.js), and they count badges, never names. For every badge count 0..8:
//   1. the next gym can be reached, and none after it: so a save with ANY N badges, taken in any order, has N + 1 gyms open to
//      it and always one it has not beaten
//   2. the guards take the way home from nobody, wherever a save may stand
//   3. what the story asks for next is on the open side: the POWER PLANT before MISTY, CINNABAR before BLUE
// Then the wild POKeMON along the line, which must not grow weaker on the way, and the guards themselves.
// No browser.  node overworld/tests/choke_points_johkanto_test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadMap } from '../../tools/audit_tile_reach.mjs';
import { POSTGAME, WILD_BASE } from '../encounters_postgame.js';
import { A, done, guardsStand, guardsTruthful, lostHomes, reach, storyStands } from './choke_points_lib.mjs';

const J = 'MAP_JOHKANTO_', HOME = [J + 'VERMILION_CITY', 20, 30];   // the port's door, where the S.S. AQUA lands
// each gym with the place its story needs first: MISTY stays away until the POWER PLANT runs, BLUE is met on CINNABAR
const GYMS = [['SABRINA', 'SAFFRON_GYM'], ['JANINE', 'FUCHSIA_GYM'], ['LT. SURGE', 'VERMILION_GYM'], ['ERIKA', 'CELADON_GYM'], ['BROCK', 'PEWTER_GYM'],
	['MISTY', 'CERULEAN_GYM', 'POWER_PLANT'], ['BLAINE', 'SEAFOAM_GYM'], ['BLUE', 'VIRIDIAN_GYM', 'CINNABAR_ISLAND']];

// What the story holds shut, until which badge: [badges, map, tiles, what stands there]. The first three wait for the MACHINE
// PART, which only a trainer who can SURF brings back, so 5 is the earliest
const STORY = [
	[5, J + 'VERMILION_CITY', [[34, 8], [35, 8], [34, 9], [35, 9]], /VermilionSnorlax/],  // DIGLETT'S CAVE and ROUTE 11
	[5, J + 'ROUTE_6', [[17, 4]], /Route6PokefanMScript/],                    // the UNDERGROUND PATH
	[5, J + 'ROUTE_5', [[17, 16]], /Route5PokefanMScript/],                   // ...and its other end
	[8, J + 'VICTORY_ROAD_GATE', [[7, 5]], /VictoryRoadGateLeftBlackBeltScript/],   // MT. SILVER, after OAK
	[5, J + 'VICTORY_ROAD_GATE', [[12, 5]], /VictoryRoadGateRightBlackBeltScript/],   // from JOHTO on foot, until the SNORLAX is gone
];
storyStands(STORY);

const enc = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '../data/encounters.json'), 'utf8'));
const rowsOf = t => Object.values(t || {}).flatMap(k => Array.isArray(k) ? k : k?.slots || Object.values(k || {}).flat()).filter(s => s?.min);
const names = l => l.map(k => k.replace(J, '')).join(' ');
// the region itself: JOHTO beyond the boat and the train is another road, with guards of its own
const HERE = { has: id => id.startsWith(J) || !!WILD_BASE[id] || /^MAP_(MOUNT_MOON|UNDERGROUND_PATH|VERMILION_PORT|SAFARI_ZONE_)/.test(id) };
const known = new Set();
let floor = 0, top = 0;
for (let n = 0; n <= 8; n++) {
	// 1. the line, and 3. what the story asks for: a gym is open when its own story is too
	const seen = reach('JOHKANTO', HOME, n, STORY), open = GYMS.map(([, ...places]) => places.every(p => seen.has(J + p)));
	A(open.every((o, i) => o === i <= n), n < 8 ? `${n} badges: the way leads to ${GYMS[n][0]}, and to no later gym` : '8 badges: every gym is open',
		GYMS.map(([who], i) => open[i] === i <= n ? '' : `${who} is ${open[i] ? 'open too early' : 'out of reach'}`).filter(Boolean).join(', '));
	if (n === 8) A(seen.has('MAP_ROUTE_28'), '8 badges: the road to MT. SILVER is reached');

	// 2. the way home
	const { before, lost } = lostHomes('JOHKANTO', HOME, n, HERE);
	A(before > 1000 && !lost.length, `${n} badges: from each of ${before} places a save may stand, the guards leave the way home open`, `${lost.length} lost: ${names(lost.slice(0, 6))}`);

	// the wild POKeMON: what a new stretch starts at is never below the one before it, nor is its strongest
	// (four tiles of ROUTE 19 stick out behind FUCHSIA's fence: no water and no grass, so not a place yet)
	const fresh = [...seen.keys()].filter(k => !known.has(k) && seen.get(k).size > 8 && (k.startsWith(J) || WILD_BASE[k]) && (enc[k] || POSTGAME[k]));
	fresh.forEach(k => known.add(k));
	if (!fresh.length) continue;
	A(fresh.every(k => WILD_BASE[k]), `${n} badges: each of the ${fresh.length} new places with wild POKeMON has its level`, names(fresh.filter(k => !WILD_BASE[k])));
	const under = fresh.filter(k => rowsOf(POSTGAME[k]).some(s => s.min < WILD_BASE[k]) || WILD_BASE[k] < floor), highs = fresh.flatMap(k => rowsOf(POSTGAME[k]).map(s => s.max));
	A(!under.length, `${n} badges: nothing wild there is weaker than on the way before (Lv${Math.min(...fresh.map(k => WILD_BASE[k]))}, it was ${floor})`, names(under));
	floor = Math.max(floor, ...fresh.map(k => WILD_BASE[k]));
	if (highs.length) { const h = Math.max(...highs); A(h >= top, `${n} badges: and the strongest are no weaker either (Lv${h}, it was ${top})`); top = Math.max(top, h); }
}
A(Object.keys(WILD_BASE).filter(k => enc[k] || POSTGAME[k]).every(k => known.has(k)), 'every wild place of the region lies on the line', names(Object.keys(WILD_BASE).filter(k => (enc[k] || POSTGAME[k]) && !known.has(k))));

// The other way in, on foot from JOHTO: the gate house below VICTORY ROAD lets nobody past before the SNORLAX is gone
const gate = loadMap(J + 'VICTORY_ROAD_GATE'), east = gate.warps.find(w => /ROUTE_26/.test(w.dest_map));
for (const n of [0, 4]) { const seen = reach('JOHKANTO', [gate.id, east.x, east.y], n, STORY); A(!seen.has(J + 'VIRIDIAN_CITY') && !seen.has(J + 'ROUTE_22'), `${n} badges: from JOHTO on foot the gate house leads to no city of the region`, names([...seen.keys()].filter(k => k.startsWith(J)))); }

guardsStand('JOHKANTO', J, 9);
guardsTruthful('JOHKANTO');
done();
