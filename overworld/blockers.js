// blockers.js — authentic per-spot progression obstacles, placed programmatically
// per map id (the arcade.js / services.js pattern; map data is read-only so this
// must live in code). Each blocker is a solid sprite on a chokepoint — a guard who
// turns you back, a sleeping SNORLAX, a TEAM ROCKET grunt, SUDOWOODO — present only
// while its AUTHENTIC condition is unmet (a key item not yet held, a story flag
// unset, a badge not earned). Meeting the condition drops the blocker and the road
// opens. GIVERS are talk-to NPCs that hand a key item once (gated by a prereq).
//
// Terrain obstacles (cut trees / Rock Smash rocks / Strength boulders) are NOT here —
// they are seeded via items.js CODE_FIELD_OBJS so they reuse the existing HM clear
// pipeline. Quest.blocked stays as a silent strand-safety backstop behind all this.
import { getImage, META, drawOwMon } from './engine.js';
import * as Badges from './badges.js';
import * as Bag from './bag.js';
import * as Story from './events.js';
import { GYMS, globalTier, laggingRegions, nextGym } from './quest.js';

// The region you are STANDING in. `magepunk_region` is only ever KANTO/JOHTO/
// HOENN, so an HM-gated blocker in Gen-2 Kanto was reading another region's
// badge count and HM table. Set by the Blockers instance on every map load.
let curMapId = null;
export function setBlockerMap(mapId) { curMapId = mapId; }
function region() { return Badges.regionOfMap(curMapId, localStorage.getItem('magepunk_region')); }

// does a condition currently HOLD — i.e. should the obstacle be GONE?
function condMet(cond) {
	if (!cond) return false;
	if (cond.all) return cond.all.every(condMet);
	if (cond.any) return cond.any.some(condMet);
	if (cond.not) return !condMet(cond.not);
	// a tier guard drops only when gym `badge` is cleared in EVERY shared region
	// (globalTier), matching Quest.blocked — otherwise the sprite would vanish while
	// the quest gate still bounced you (the old invisible-wall bug).
	if (cond.badge != null) return globalTier() >= cond.badge;
	// a specific gym's badge, in its own region: a GIVER's promise ("come back once
	// you've beaten WHITNEY") is about that gym, not the shared corridor tier. The
	// florist used { badge: 3 } and so waited on globalTier, which a save with
	// Johto 3 / Hoenn 3 / Kanto 2 badges reads as 2: no SQUIRTBOTTLE, and Sudowoodo
	// blocked Route 36 after Whitney was beaten (playtest 2026-09-25). The region is
	// named, not inferred: region() falls back to the STARTING region off JohKanto.
	if (cond.gymBadge) return Badges.has(cond.gymBadge[0], cond.gymBadge[1]);
	// a region that keeps its own count (SINNOH): N of ITS badges, whichever they are, so an old save that took
	// them out of order always finds a gym open to it
	if (cond.regionBadges) return Badges.count(cond.regionBadges[0]) >= cond.regionBadges[1];
	if (cond.item) return Bag.count(cond.item) > 0;
	if (cond.flag) return Story.getFlag(cond.flag);
	// HM field-move availability stays region-local (an ability, not a tier gate)
	if (cond.hm) return Badges.count(region()) >= Badges.hmReq(region(), cond.hm);
	return false;
}

// ---- the authentic gate graph (filled per region) ----
// BLOCKERS[MAP_id] = [{ id, sprite:{kind:'person'|'mon', img}, tx, ty,
//                       solid?:[[x,y]...] (defaults to the sprite tile), cond, msg }]
//   out: 'left'|'right'|'up'|'down'  the way on to the next stretch. Such a guard stops only a step going OUT: from
//        beyond him (or on his own tiles) you always walk home past him, so no save is ever shut in.
//   sprites: [{ img, tx, ty, face? }]  several people of one guard, drawn among the walkers. Facing you by default.
//        { img, patrol: 'water'|'land' } goes along the solid line instead, to stay in front of you.
const line = (x0, y0, x1, y1) => { const l = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) l.push([x, y]); return l; };
const CYCLING_ROAD = 'GATE GUARD: CYCLING ROAD is steep and fast, even for a good BIKE. We ask for the FOREST BADGE these days. Show me 2 badges and off you go!';
const CINNABAR_PATROL = 'COAST GUARD: Turn around, please! The volcano on CINNABAR ISLAND is rumbling, and only trainers with 6 badges may land. SABRINA in SAFFRON CITY has the sixth.';
const MOSSDEEP_PATROL = 'COAST GUARD: Hold it there! The sea around MOSSDEEP CITY is closed for a rocket test. Trainers with 6 badges may pass. Have you beaten WINONA in FORTREE CITY yet?';
export const BLOCKERS = {
	// ---------------- KANTO ----------------
	// Pewter -> Route 3: a GYM GUIDE bars the east road until you beat BROCK
	MAP_ROUTE3: [{ id: 'k_route3', gates: 'Route3', cond: { badge: 1 }, sprite: { kind: 'person', img: 'gym_guy' },
		tx: 0, ty: 11, solid: [[0, 9], [0, 10], [0, 11], [0, 12]],
		msg: 'GYM GUIDE: Whoa there! The road to ROUTE 3 is for trainers who’ve proven themselves.\nCome back with the BOULDER BADGE!' }],
	// the two sleeping SNORLAX (real objects) — need the POKe FLUTE to wake them
	MAP_ROUTE12: [{ id: 'k_snorlax12', gates: 'Route12', cond: { item: 'pokeflute' }, sprite: { kind: 'mon', img: 'snorlax' },
		tx: 14, ty: 70, solid: [[14, 70], [15, 70], [14, 71], [15, 71]],
		msg: 'A colossal SNORLAX sprawls across the road, snoring. It won’t budge without a very particular sound...' }],
	MAP_ROUTE16: [{ id: 'k_snorlax16', gates: 'Route16', cond: { item: 'pokeflute' }, sprite: { kind: 'mon', img: 'snorlax' },
		tx: 31, ty: 13, solid: [[31, 13]],
		msg: 'A SNORLAX blocks the way, fast asleep. Only the POKe FLUTE could rouse it.' }],
	// Saffron: TEAM ROCKET occupies the city — SABRINA’s gym is sealed until SILPH CO. is freed
	MAP_SAFFRON_CITY: [{ id: 'k_saffron', gates: 'SaffronCity_Gym', cond: { flag: 'villain_kanto_silph' }, sprite: { kind: 'person', img: 'rocket_m' },
		tx: 46, ty: 13, solid: [[46, 13]],
		msg: 'ROCKET GRUNT: TEAM ROCKET runs SAFFRON now! The GYM’s closed — boss’s orders. Beat it!' }],
	// Viridian gym stays shut until you’ve earned the VOLCANO BADGE (GIOVANNI’s challenge)
	MAP_VIRIDIAN_CITY: [{ id: 'k_viridian', gates: 'ViridianCity_Gym', cond: { badge: 7 }, sprite: { kind: 'person', img: 'gym_guy' },
		tx: 36, ty: 11, solid: [[36, 11]],
		msg: 'GYM GUIDE: This GYM’s LEADER hasn’t shown in ages... They say only a 7-badge trainer can draw them out.' }],
	// Cinnabar gym guard (Blaine) — needs the VOLCANO-tier standing (6 badges)
	MAP_CINNABAR_ISLAND: [{ id: 'k_cinnabar', gates: 'CinnabarIsland_Gym', cond: { badge: 6 }, sprite: { kind: 'person', img: 'gym_guy' },
		tx: 20, ty: 5, solid: [[20, 5]],
		msg: 'GYM GUIDE: BLAINE only battles trainers with 6 badges. Come back when you’re on fire!' }],
	// Route 22 -> the League gate: the guard checks all 8 badges
	MAP_ROUTE22: [{ id: 'k_league', gates: 'Route23', cond: { badge: 8 }, sprite: { kind: 'person', img: 'policeman' },
		tx: 8, ty: 6, solid: [[8, 6], [9, 6]],
		msg: 'OFFICER: Only trainers with all 8 KANTO badges may pass to the POKeMON LEAGUE. Show me your badges!' }],
	// Cerulean's east road (ROUTE 9): FireRed's own block. Until BILL hands over the
	// S.S. TICKET, CeruleanCity_OnTransition parks the trainee's SLOWBRO and the lass
	// on (26,31)/(27,31), the one corridor to the east edge. Authentic, but the
	// Slowbro's lines ("SLOWBRO ignored orders…") never say what moves it, so a player
	// arriving by portal had no idea (bug:1793176613457). No sprite: the decomp's
	// own objects stand there; this only answers the talk with the way forward.
	MAP_CERULEAN_CITY: [{ id: 'k_cerulean_slowbro', cond: { flag: 'FLAG_GOT_SS_TICKET' }, sprite: null,
		tx: 26, ty: 31, solid: [[26, 31], [27, 31]],
		msg: 'SLOWBRO ignored orders… and won’t budge from the path east to ROUTE 9.\n\nThe trainee is waiting on news from BILL. He lives north of CERULEAN, past NUGGET BRIDGE — once he gives you the S.S. TICKET, the way opens.' }],
	// Vermilion approach from the north (Route 6) — the CASCADE-tier road
	MAP_VERMILION_CITY: [{ id: 'k_vermilion', gates: 'VermilionCity', cond: { badge: 2 }, sprite: { kind: 'person', img: 'gym_guy' },
		tx: 16, ty: 0, solid: [[12, 0], [13, 0], [14, 0], [15, 0], [16, 0], [17, 0], [18, 0], [19, 0], [20, 0], [22, 0], [23, 0], [24, 0]],
		msg: 'GYM GUIDE: VERMILION’s down south. The underground path opens for trainers with the CASCADE BADGE. Beat MISTY first!' }],
	// Celadon approach from Route 7 (east) — the THUNDER-tier road
	MAP_CELADON_CITY: [{ id: 'k_celadon', gates: 'CeladonCity', cond: { badge: 3 }, sprite: { kind: 'person', img: 'gym_guy' },
		tx: 59, ty: 13, solid: [[59, 12], [59, 13], [59, 14], [59, 15]],
		msg: 'GYM GUIDE: The SAFFRON gates are backed up. Take the CELADON road once you’ve earned the THUNDER BADGE.' }],
	// Fuchsia approach from Route 18 (west, Cycling Road) — the RAINBOW-tier road
	MAP_FUCHSIA_CITY: [{ id: 'k_fuchsia', gates: 'FuchsiaCity', cond: { badge: 4 }, sprite: { kind: 'person', img: 'gym_guy' },
		tx: 0, ty: 19, solid: [[0, 18], [0, 19], [0, 20]], out: 'right',
		msg: 'GYM GUIDE: FUCHSIA and its SAFARI ZONE are just past here — for trainers with the RAINBOW BADGE. Come back after ERIKA!' }],
	// ...and from ROUTE 15 (east), where the edge only bounced you back. They stand on ROUTE 15's side, where you see them
	MAP_ROUTE15: [{ id: 'k_fuchsia_east', gates: 'FuchsiaCity', cond: { badge: 4 }, tx: 0, ty: 11, solid: line(0, 10, 0, 12), out: 'left',
		sprites: [{ img: 'policeman', tx: 0, ty: 10 }, { img: 'gym_guy', tx: 0, ty: 11 }, { img: 'policeman', tx: 0, ty: 12 }],
		msg: 'GYM GUIDE: FUCHSIA CITY starts right here! KOGA is a tricky one, so we only let trainers with 4 badges by. Go and see ERIKA in CELADON first.' }],
	// CINNABAR ISLAND waits for SABRINA: a patrol boat on each of the two seas that lead to it (and a SAILOR on ROUTE 21's beach,
	// two rows up from the edge, where the MANSION's roof does not hide them)
	MAP_ROUTE20: [{ id: 'k_cinnabar_east', gates: 'CinnabarIsland', cond: { badge: 6 }, tx: 0, ty: 10, solid: line(0, 0, 0, 19), out: 'left',
		sprites: [{ img: 'mr_brineys_boat', patrol: 'water' }], msg: CINNABAR_PATROL }],
	MAP_ROUTE21_SOUTH: [{ id: 'k_cinnabar_north', gates: 'CinnabarIsland', cond: { badge: 6 }, tx: 12, ty: 47, solid: line(0, 47, 23, 47), out: 'down',
		sprites: [{ img: 'mr_brineys_boat', patrol: 'water' }, { img: 'sailor', patrol: 'land' }], msg: CINNABAR_PATROL }],

	// ---------------- JOHTO ----------------
	// Azalea approach (from Route 33, the EAST edge) — gated by the ZEPHYR BADGE
	MAP_AZALEA_TOWN: [
		{ id: 'j_azalea', gates: 'AzaleaTown', cond: { badge: 1 }, sprite: { kind: 'person', img: 'gym_guy' },
			tx: 39, ty: 14, solid: [[39, 0], [39, 1], [39, 2], [39, 14], [39, 15]],
			msg: 'GYM GUIDE: AZALEA’s just ahead — but the SLOWPOKE trouble has folks on edge. Earn the ZEPHYR BADGE first, kid.' },
		// Team Rocket at the SLOWPOKE WELL seals BUGSY’s gym until PROTON is beaten
		{ id: 'j_azalea_gym', gates: 'AzaleaGym', cond: { flag: 'villain_johto_slowpoke' }, sprite: { kind: 'person', img: 'rocket_m' },
			tx: 10, ty: 16, solid: [[10, 16]],
			msg: 'ROCKET GRUNT: The GYM’s closed while we “harvest” SLOWPOKE tails. Beat it, brat!' },
	],
	// Route 36 SUDOWOODO blocks the road north to Ecruteak until you have the SQUIRTBOTTLE
	MAP_ROUTE_36: [{ id: 'j_sudowoodo', gates: 'EcruteakCity', cond: { item: 'squirtbottle' }, sprite: { kind: 'mon', img: 'sudowoodo' },
		tx: 35, ty: 9, solid: [[35, 9]],
		msg: 'A gnarled tree blocks the path... but something about it looks OFF. Maybe if it were watered?' }],
	// Mahogany approach (west, from Route 42) — the GLACIER-tier road
	MAP_MAHOGANY_TOWN: [
		{ id: 'j_mahogany', gates: 'MahoganyTown', cond: { badge: 6 }, sprite: { kind: 'person', img: 'gym_guy' },
			tx: 0, ty: 9, solid: [[0, 0], [0, 1], [0, 2], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 9], [0, 10], [0, 11], [0, 12], [0, 13], [0, 14], [0, 15], [0, 16], [0, 17]],
			msg: 'GYM GUIDE: MAHOGANY’s a bit... tense right now. Come back once you’ve got 6 badges.' },
		// Rocket HQ under the town seals PRYCE’s gym until ARIANA is beaten
		{ id: 'j_mahogany_gym', gates: 'MahoganyGym', cond: { flag: 'villain_johto_hq' }, sprite: { kind: 'person', img: 'rocket_m' },
			tx: 6, ty: 14, solid: [[6, 14]],
			msg: 'ROCKET GRUNT: Nothing to see here! The GYM’s shut. Now scram!' },
	],
	// Blackthorn approach (west, from Route 44) — the RISING-tier road
	MAP_BLACKTHORN_CITY: [{ id: 'j_blackthorn', gates: 'BlackthornCity', cond: { badge: 7 }, sprite: { kind: 'person', img: 'gym_guy' },
		tx: 0, ty: 26, solid: [[0, 18], [0, 19], [0, 20], [0, 21], [0, 22], [0, 23], [0, 24], [0, 25], [0, 26], [0, 27], [0, 28], [0, 29], [0, 30], [0, 31], [0, 32], [0, 33], [0, 34], [0, 35]],
		msg: 'GYM GUIDE: BLACKTHORN’s DRAGON GYM only opens to trainers with 7 badges. Not yet, rookie.' }],
	// Olivine gym: JASMINE is away tending AMPHAROS — the gym opens once you’ve 5 badges
	MAP_OLIVINE_CITY: [{ id: 'j_olivine', gates: 'OlivineGym', cond: { badge: 5 }, sprite: { kind: 'person', img: 'gym_guy' },
		tx: 10, ty: 12, solid: [[10, 12]],
		msg: 'GYM GUIDE: JASMINE’s at the LIGHTHOUSE caring for a sick POKeMON. She won’t battle ’til you’ve 5 badges anyway.' }],
	// Route 26 -> the League gate: 8-badge check
	MAP_ROUTE_26: [{ id: 'j_league', gates: 'VictoryRoad', cond: { badge: 8 }, sprite: { kind: 'person', img: 'policeman' },
		tx: 7, ty: 6, solid: [[7, 6]],
		msg: 'OFFICER: The POKeMON LEAGUE lies ahead. No entry without all 8 JOHTO badges!' }],

	// ---------------- HOENN ----------------
	// Petalburg gym (your father NORMAN) won’t accept the challenge until you hold 4 badges
	MAP_PETALBURG_CITY: [{ id: 'h_petalburg', gates: 'PetalburgCity_Gym', cond: { badge: 4 }, sprite: { kind: 'person', img: 'gym_guy' },
		tx: 15, ty: 9, solid: [[15, 9]],
		msg: 'GYM GUIDE: NORMAN said he won’t battle his own kid until you’ve earned 4 badges. Go prove yourself!' }],
	// Route 120 KECLEON (invisible) blocks the bridge until the DEVON SCOPE reveals it
	MAP_ROUTE120: [{ id: 'h_kecleon', gates: 'kecleon120', cond: { item: 'devonscope' }, sprite: { kind: 'mon', img: 'kecleon' },
		tx: 12, ty: 16, solid: [[12, 16]],
		msg: 'Something invisible is blocking the bridge! You bump into it, but can’t see a thing...' }],
	// Ever Grande City (reached by SURF): VICTORY ROAD and the LEAGUE doors are sealed
	// until you have 8 badges AND ARCHIE is stopped. Two Victory-Road entrances + the
	// League door each get a guard.
	MAP_EVER_GRANDE_CITY: [
		{ id: 'h_league', gates: 'EverGrandeCity_PokemonLeague_1F', cond: { all: [{ badge: 8 }, { flag: 'villain_hoenn_climax' }] }, sprite: { kind: 'person', img: 'policeman' },
			tx: 18, ty: 6, solid: [[18, 6]],
			msg: 'OFFICER: The POKeMON LEAGUE admits only 8-badge trainers — and not while the sea still rages. Settle things at the SEAFLOOR CAVERN first!' },
		{ id: 'h_victory_a', gates: 'VictoryRoad_1F', cond: { all: [{ badge: 8 }, { flag: 'villain_hoenn_climax' }] }, sprite: { kind: 'person', img: 'cooltrainer_m' },
			tx: 18, ty: 42, solid: [[18, 42]],
			msg: 'OFFICER: VICTORY ROAD is closed. Return with all 8 badges once the SEAFLOOR crisis is over.' },
		{ id: 'h_victory_b', gates: 'VictoryRoad_1Fb', cond: { all: [{ badge: 8 }, { flag: 'villain_hoenn_climax' }] }, sprite: { kind: 'person', img: 'cooltrainer_m' },
			tx: 18, ty: 28, solid: [[18, 28]],
			msg: 'OFFICER: VICTORY ROAD is closed. Return with all 8 badges once the SEAFLOOR crisis is over.' },
	],
	// MOSSDEEP CITY waits for WINONA: a patrol boat on the seas that lead to it, ROUTE 124 (west) and ROUTE 127 (south).
	// None on ROUTE 125 (north): rocks cut its west corner, by ROUTE 124, off from the rest, so MOSSDEEP is the only way in
	// there and a save on it, or in SHOAL CAVE, is on its way home
	MAP_ROUTE124: [{ id: 'h_mossdeep_west', gates: 'MossdeepCity', cond: { badge: 6 }, tx: 79, ty: 58, solid: line(79, 40, 79, 79), out: 'right',
		sprites: [{ img: 'mr_brineys_boat', patrol: 'water' }], msg: MOSSDEEP_PATROL }],
	MAP_ROUTE127: [{ id: 'h_mossdeep_south', gates: 'MossdeepCity', cond: { badge: 6 }, tx: 28, ty: 0, solid: line(0, 0, 79, 0), out: 'up',
		sprites: [{ img: 'mr_brineys_boat', patrol: 'water' }], msg: MOSSDEEP_PATROL }],
	// Mauville approach from the south (Route 110 / Slateport) — the KNUCKLE-tier road
	MAP_MAUVILLE_CITY: [{ id: 'h_mauville', gates: 'MauvilleCity', cond: { badge: 2 }, sprite: { kind: 'person', img: 'gym_guy' },
		tx: 15, ty: 19, solid: [[12, 19], [13, 19], [14, 19], [15, 19], [16, 19], [17, 19], [18, 19]],
		msg: 'GYM GUIDE: MAUVILLE’s just north. WATTSON only takes on trainers with the KNUCKLE BADGE — go see BRAWLY first!' }],
	// Lavaridge approach from the east (Route 112 / Jagged Pass) — the DYNAMO-tier road
	MAP_LAVARIDGE_TOWN: [{ id: 'h_lavaridge', gates: 'LavaridgeTown', cond: { badge: 3 }, sprite: { kind: 'person', img: 'gym_guy' },
		tx: 19, ty: 10, solid: [[19, 7], [19, 8], [19, 9], [19, 10], [19, 11], [19, 12], [19, 13]],
		msg: 'GYM GUIDE: The way down to LAVARIDGE is rough. FLANNERY only battles trainers with the DYNAMO BADGE. Beat WATTSON first!' }],
	// Mossdeep gym (TATE & LIZA) — the MIND-tier challenge (town itself is reached by Surf)
	MAP_MOSSDEEP_CITY: [{ id: 'h_mossdeep', gates: 'MossdeepCity_Gym', cond: { badge: 6 }, sprite: { kind: 'person', img: 'gym_guy' },
		tx: 38, ty: 10, solid: [[38, 10]],
		msg: 'GYM GUIDE: TATE and LIZA battle as a pair — and only trainers with 6 badges may face them. Not yet!' }],
	// Route 104: MR. BRINEY won’t sail you to DEWFORD until you’ve earned the STONE BADGE
	MAP_ROUTE104: [{ id: 'h_dewford', gates: 'DewfordTown', cond: { badge: 1 }, sprite: { kind: 'person', img: 'sailor' },
		tx: 12, ty: 53, solid: [[12, 53], [13, 53], [15, 53]],
		msg: 'MR. BRINEY: Ahoy! I’ll not sail to DEWFORD ’til ye’ve proven yerself — come back with the STONE BADGE, sonny!' }],

	// ---------------- SINNOH ----------------
	// One line from gym to gym (the owner, 2026-12-29). JUBILIFE's story holds the north until ROARK; PSYDUCK, SURF,
	// ROCK CLIMB and WATERFALL hold the rest. These stand where a trainer who came with a BIKE could skip ahead.
	// After ROARK: the two ways south and east out of ETERNA's half, ROUTE 207's cave and CYCLING ROAD, wait for GARDENIA
	MAP_SINNOH_ROUTE207: [{ id: 's_route207', cond: { regionBadges: ['SINNOH', 2] }, tx: 52, ty: 6, solid: [[51, 6], [52, 6]], out: 'up',
		sprites: [{ img: 'breakable_rock_frlg', tx: 51, ty: 6 }, { img: 'sinnoh_hiker', tx: 52, ty: 6 }],
		msg: 'HIKER: Rocks came down inside MT. CORONET! I only let trainers with 2 badges through here. Up north in ETERNA CITY, GARDENIA has the FOREST BADGE.' }],
	MAP_SINNOH_ROUTE206_SOUTH: [{ id: 's_cycling_south', cond: { regionBadges: ['SINNOH', 2] }, tx: 4, ty: 3, solid: line(3, 3, 5, 3), out: 'up',
		sprites: [{ img: 'sinnoh_worker', tx: 3, ty: 3 }, { img: 'sinnoh_policeman', tx: 4, ty: 3 }, { img: 'sinnoh_worker', tx: 5, ty: 3 }], msg: CYCLING_ROAD }],
	// (nobody stands at the north end for a save that rode up here before the guards came and has not beaten ROARK: without
	// ROCK SMASH, which his badge allows, this road may be its only way back to him)
	MAP_SINNOH_ROUTE206_NORTH: [{ id: 's_cycling_north', cond: { any: [{ regionBadges: ['SINNOH', 2] }, { not: { gymBadge: ['SINNOH', 'coal'] } }] }, tx: 4, ty: 7, solid: line(3, 7, 5, 7), out: 'down',
		sprites: [{ img: 'sinnoh_worker', tx: 3, ty: 7 }, { img: 'sinnoh_policeman', tx: 4, ty: 7 }, { img: 'sinnoh_worker', tx: 5, ty: 7 }], msg: CYCLING_ROAD }],
	// After GARDENIA: the gate house east of HEARTHOME waits for FANTINA
	MAP_SINNOH_ROUTE209_ACCESS: [{ id: 's_route209', cond: { regionBadges: ['SINNOH', 3] }, tx: 8, ty: 5, solid: line(8, 4, 8, 6), out: 'right',
		sprites: [{ img: 'sinnoh_policeman', tx: 8, ty: 4 }, { img: 'sinnoh_policeman', tx: 8, ty: 5 }, { img: 'sinnoh_policeman', tx: 8, ty: 6 }],
		msg: 'OFFICER: ROUTE 209 is for trainers with 3 badges. FANTINA’s GYM is right here in HEARTHOME CITY. Win there and we’ll step aside!' }],
	// After FANTINA: both roads to PASTORIA wait for MAYLENE
	MAP_SINNOH_ROUTE212_ACCESS: [{ id: 's_route212', cond: { regionBadges: ['SINNOH', 4] }, tx: 4, ty: 7, solid: line(3, 7, 5, 7), out: 'down',
		sprites: [{ img: 'sinnoh_worker', tx: 3, ty: 7 }, { img: 'sinnoh_policeman', tx: 4, ty: 7 }, { img: 'sinnoh_worker', tx: 5, ty: 7 }],
		msg: 'OFFICER: The rain has turned ROUTE 212 into a swamp. You need 4 badges to go down there. MAYLENE in VEILSTONE CITY could test you!' }],
	MAP_SINNOH_ROUTE214_ACCESS: [{ id: 's_route214', cond: { regionBadges: ['SINNOH', 4] }, tx: 4, ty: 4, solid: line(3, 4, 5, 4), out: 'down',
		sprites: [{ img: 'sinnoh_policeman', tx: 3, ty: 4 }, { img: 'sinnoh_policeman', tx: 4, ty: 4 }, { img: 'sinnoh_policeman', tx: 5, ty: 4 }],
		msg: 'OFFICER: Going south to ROUTE 214? Not before you hold 4 badges. MAYLENE is in the GYM here in VEILSTONE CITY.' }],
	// After MAYLENE: the way round by ETERNA to CELESTIC TOWN waits for WAKE (PSYDUCK shuts the other one)
	MAP_SINNOH_ROUTE211_WEST: [{ id: 's_route211', cond: { regionBadges: ['SINNOH', 5] }, tx: 29, ty: 9, out: 'up',
		sprites: [{ img: 'sinnoh_worker', tx: 29, ty: 9 }],
		msg: 'WORKER: We’re propping up the tunnel to CELESTIC TOWN. It’s no place for a trainer with fewer than 5 badges. Have you met WAKE in PASTORIA CITY?' }],
	// After WAKE: MT. CORONET's way to ROUTE 216 and SNOWPOINT waits for BYRON
	MAP_SINNOH_MT_CORONET_1F_NORTH_ROOM1: [{ id: 's_coronet', cond: { regionBadges: ['SINNOH', 6] }, tx: 12, ty: 4, solid: line(12, 3, 12, 5), out: 'left',
		sprites: [{ img: 'sinnoh_galaxy_grunt_m', tx: 12, ty: 3 }, { img: 'sinnoh_galaxy_grunt_f', tx: 12, ty: 4 }, { img: 'sinnoh_galaxy_grunt_m', tx: 12, ty: 5 }],
		msg: 'GRUNT: TEAM GALACTIC is searching this cave! Nobody with fewer than 6 badges gets past us. Go and bother BYRON in CANALAVE CITY instead!' }],

	// ---------------- JOHKANTO ----------------
	// One line here too: SABRINA, JANINE, LT. SURGE, ERIKA, BROCK, MISTY, BLAINE, BLUE (the owner, 2026-12-29). CUT holds
	// LT. SURGE and ERIKA until 2 badges, SURF the POWER PLANT (and so MISTY) until 5, OAK holds MT. SILVER until 8. The
	// SNORLAX of VERMILION (DIGLETT'S CAVE, ROUTE 11) and the closed UNDERGROUND PATH wait for the POWER PLANT as well.
	// After SABRINA: SAFFRON's east gate house, the one way to LAVENDER and FUCHSIA
	MAP_JOHKANTO_ROUTE_8_SAFFRON_GATE: [{ id: 'x_route8', cond: { regionBadges: ['JOHKANTO', 1] }, tx: 5, ty: 4, solid: line(5, 4, 5, 5), out: 'right',
		sprites: [{ img: 'policeman', tx: 5, ty: 4 }, { img: 'policeman', tx: 5, ty: 5 }],
		msg: 'OFFICER: The trainers out on ROUTE 8 play rough. Show me 1 KANTO BADGE first. SABRINA’s GYM is here in SAFFRON CITY.' }],
	// After LT. SURGE: the two ways to CELADON CITY, SAFFRON's west gate house and CYCLING ROAD
	MAP_JOHKANTO_ROUTE_7_SAFFRON_GATE: [{ id: 'x_route7', cond: { regionBadges: ['JOHKANTO', 3] }, tx: 4, ty: 4, solid: line(4, 4, 4, 5), out: 'left',
		sprites: [{ img: 'policeman', tx: 4, ty: 4 }, { img: 'policeman', tx: 4, ty: 5 }],
		msg: 'OFFICER: You need 3 KANTO BADGES to go on to CELADON CITY. With 2 you can CUT the tree at LT. SURGE’s GYM in VERMILION. Try him!' }],
	MAP_JOHKANTO_ROUTE_18: [{ id: 'x_cycling', cond: { regionBadges: ['JOHKANTO', 3] }, tx: 5, ty: 6, solid: line(5, 6, 5, 7), out: 'left',
		sprites: [{ img: 'policeman', tx: 5, ty: 6 }, { img: 'biker', tx: 5, ty: 7 }],
		msg: 'OFFICER: CYCLING ROAD goes all the way up to CELADON CITY. It’s for trainers with 3 KANTO BADGES. LT. SURGE in VERMILION has one for you, if you can take it.' }],
	// After ERIKA: the ways to CERULEAN CITY, SAFFRON's north gate house, ROCK TUNNEL, and the ridge on both sides
	// of it (from the bend by LAVENDER, and by ROUTE 12, you can climb it and walk round the whole tunnel along the map's edge)
	MAP_JOHKANTO_ROUTE_5_SAFFRON_GATE: [{ id: 'x_route5', cond: { regionBadges: ['JOHKANTO', 4] }, tx: 4, ty: 1, solid: line(4, 1, 5, 1), out: 'up',
		sprites: [{ img: 'policeman', tx: 4, ty: 1 }, { img: 'policeman', tx: 5, ty: 1 }],
		msg: 'OFFICER: Heading north to CERULEAN CITY? That takes 4 KANTO BADGES. ERIKA’s GYM in CELADON CITY is just west of here.' }],
	MAP_JOHKANTO_ROUTE_10_SOUTH: [{ id: 'x_rocktunnel', cond: { regionBadges: ['JOHKANTO', 4] }, tx: 7, ty: 2, solid: line(6, 2, 7, 2), out: 'up',
		sprites: [{ img: 'breakable_rock_frlg', tx: 6, ty: 2 }, { img: 'hiker', tx: 7, ty: 2 }],
		msg: 'HIKER: Rocks fell at the mouth of ROCK TUNNEL! I’ll only take a trainer with 4 KANTO BADGES through. Have you been to see ERIKA in CELADON CITY?' },
	{ id: 'x_ridge', cond: { regionBadges: ['JOHKANTO', 4] }, tx: 0, ty: 11, solid: [[0, 11], [19, 11]], out: 'up',
		sprites: [{ img: 'hiker', tx: 0, ty: 11 }, { img: 'hiker', tx: 19, ty: 11 }],
		msg: 'HIKER: The ridge is loose up here, all the way to ROUTE 9. I only let trainers with 4 KANTO BADGES climb on. ERIKA’s GYM is in CELADON CITY, west of SAFFRON.' }],
	// After MISTY: the two seas to CINNABAR and SEAFOAM, before FUCHSIA's south gate house and from PALLET TOWN
	MAP_JOHKANTO_FUCHSIA_CITY: [{ id: 'x_route19', cond: { regionBadges: ['JOHKANTO', 6] }, tx: 7, ty: 34, solid: line(7, 34, 8, 34), out: 'down',
		sprites: [{ img: 'policeman', tx: 7, ty: 34 }, { img: 'sailor', tx: 8, ty: 34 }],
		msg: 'OFFICER: The sea by the volcano is still wild. Nobody swims out from here with fewer than 6 KANTO BADGES. MISTY in CERULEAN CITY knows all about water!' }],
	MAP_JOHKANTO_PALLET_TOWN: [{ id: 'x_pallet', cond: { regionBadges: ['JOHKANTO', 6] }, tx: 5, ty: 17, solid: line(4, 17, 7, 17), out: 'down',
		sprites: [{ img: 'mr_brineys_boat', patrol: 'water' }],
		msg: 'COAST GUARD: Halt! The sea to CINNABAR ISLAND is rough since the volcano blew. Come back with 6 KANTO BADGES. MISTY in CERULEAN CITY could make a swimmer of you!' }],
	// After BLAINE: BLUE's door
	MAP_JOHKANTO_VIRIDIAN_CITY: [{ id: 'x_viridian', cond: { regionBadges: ['JOHKANTO', 7] }, tx: 32, ty: 8, out: 'up',
		sprites: [{ img: 'gym_guy', tx: 32, ty: 8 }],
		msg: 'GYM GUIDE: Yo! BLUE takes on nobody with fewer than 7 KANTO BADGES. BLAINE moved his GYM to the SEAFOAM ISLANDS, out at sea by CINNABAR. Start there!' }],
};

// The gyms of the two regions that keep their own count, in the order their guards hold (the owner, 2026-12-29), which in
// JOHKANTO is not the order of the badge case: [leader, town, badge]
export const GYM_LINE = {
	JOHKANTO: [
		['SABRINA', 'SAFFRON CITY', 'marsh'], ['JANINE', 'FUCHSIA CITY', 'soul'], ['LT. SURGE', 'VERMILION CITY', 'thunder'],
		['ERIKA', 'CELADON CITY', 'rainbow'], ['BROCK', 'PEWTER CITY', 'boulder'], ['MISTY', 'CERULEAN CITY', 'cascade'],
		['BLAINE', 'SEAFOAM ISLANDS', 'volcano'], ['BLUE', 'VIRIDIAN CITY', 'earth'],
	],
	SINNOH: [
		['ROARK', 'OREBURGH CITY', 'coal'], ['GARDENIA', 'ETERNA CITY', 'forest'], ['FANTINA', 'HEARTHOME CITY', 'relic'],
		['MAYLENE', 'VEILSTONE CITY', 'cobble'], ['WAKE', 'PASTORIA CITY', 'fen'], ['BYRON', 'CANALAVE CITY', 'mine'],
		['CANDICE', 'SNOWPOINT CITY', 'icicle'], ['VOLKNER', 'SUNYSHORE CITY', 'beacon'],
	],
};

// GIVERS[MAP_id] = [{ id, img, tx, ty, item, name, count?, prereq?, onceFlag,
//                     pre?, give, post? }]  — solid single-tile NPCs (placed on the
// canonical character’s tile) that grant a key item exactly once when talked to.
export const GIVERS = {
	// Kanto: MR. FUJI hands over the POKe FLUTE once TEAM ROCKET’s hideout is cleared
	MAP_LAVENDER_TOWN_VOLUNTEER_POKEMON_HOUSE: [{ id: 'g_flute', tx: 3, ty: 3, img: 'mr_fuji',
		item: 'pokeflute', name: 'POKe FLUTE', prereq: { flag: 'villain_kanto_hideout' }, onceFlag: 'gave_pokeflute',
		pre: 'MR. FUJI: The SNORLAX won’t stir for just anyone... First, deal with those TEAM ROCKET thugs.',
		give: 'MR. FUJI: For your kindness, take this POKe FLUTE. Its song wakes even the sleepiest POKeMON.',
		post: 'MR. FUJI: Play it well, traveler.' }],
	// Johto: the GOLDENROD florist gives the SQUIRTBOTTLE after WHITNEY (her PLAIN BADGE)
	MAP_GOLDENROD_FLOWER_SHOP: [{ id: 'g_squirt', tx: 2, ty: 4, img: 'lass',
		item: 'squirtbottle', name: 'SQUIRTBOTTLE', prereq: { gymBadge: ['JOHTO', 'plain'] }, onceFlag: 'gave_squirtbottle',
		pre: 'FLORIST: Come back once you’ve beaten WHITNEY — I’ll have something for those funny trees!',
		give: 'FLORIST: Here, take this SQUIRTBOTTLE. Try watering that odd “tree” on ROUTE 36!',
		post: 'FLORIST: Did that tree run off? Hee hee.' }],
	// Hoenn: STEVEN gives the DEVON SCOPE on Route 120 (once you can Surf there: NORMAN's
	// BALANCE BADGE, Hoenn's 5th). Same scope fix as the florist: it was the global tier.
	MAP_ROUTE120: [{ id: 'g_scope', tx: 13, ty: 15, img: 'cooltrainer_m',
		item: 'devonscope', name: 'DEVON SCOPE', prereq: { gymBadge: ['HOENN', 'balance'] }, onceFlag: 'gave_devonscope',
		pre: 'STEVEN: There’s something odd on this bridge... give me a moment to prepare a countermeasure.',
		give: 'STEVEN: This DEVON SCOPE reveals hidden POKeMON. That invisible wall ahead? Now you’ll see it.',
		post: 'STEVEN: Good luck out there.' }],
};

function tilesOf(b) { return b.solid || [[b.tx, b.ty]]; }

// people/mon PNGs the tables reference (preloaded in init)
function neededImages() {
	const people = new Set(), mons = new Set();
	for (const arr of Object.values(BLOCKERS)) for (const b of arr) {
		if (b.sprite?.kind === 'mon') mons.add(b.sprite.img);
		else if (b.sprite?.img) people.add(b.sprite.img);
		for (const s of b.sprites || []) people.add(s.img);
	}
	for (const arr of Object.values(GIVERS)) for (const g of arr) if (g.img) people.add(g.img);
	return { people: [...people], mons: [...mons] };
}

// Is somebody at (px, py) already past the guard on tile (x, y), out where he does not let you go (or on his own line)?
// Then he is no wall: every step from there leads home.
const AHEAD = { left: (px, py, x) => px < x, right: (px, py, x) => px > x, up: (px, py, x, y) => py < y, down: (px, py, x, y) => py > y };
function isPast(b, px, py, x, y) {
	return !!b.out && (AHEAD[b.out](px, py, x, y) || tilesOf(b).some(([a, c]) => a === px && c === py));
}
const FACING_YOU = { left: 'right', right: 'left', up: 'down', down: 'up' };
const FRAME = { down: 0, up: 1, left: 2, right: 2 };
// the boat's sheet has a painted ground (its corner's colour) where the people's have none: take it out
function cutOut(img) {
	const c = document.createElement('canvas');
	c.width = img.width; c.height = img.height;
	const g = c.getContext('2d');
	g.drawImage(img, 0, 0);
	const d = g.getImageData(0, 0, c.width, c.height), p = d.data, [r, gr, bl, a] = p;
	if (!a) return img;
	for (let i = 0; i < p.length; i += 4) if (p[i] === r && p[i + 1] === gr && p[i + 2] === bl) p[i + 3] = 0;
	g.putImageData(d, 0, 0);
	return c;
}

export class Blockers {
	constructor(world) {
		this.world = world;
		this.player = null;   // (main.js hands it over: a guard with an `out` asks where you stand)
		this.list = [];    // active blockers on the current map (condition still unmet)
		this.givers = [];  // givers on the current map
		this.people = {};
		this.mons = {};
	}

	async init(player = null) {
		this.player = player;
		const { people, mons } = neededImages();
		await Promise.all(people.map(async n => { this.people[n] = await getImage(`data/people/${n}.png`).catch(() => null); }));
		await Promise.all(mons.map(async n => { this.mons[n] = await getImage(`data/pokemon_ow/${n}.png`).catch(() => null); }));
		if (this.people.mr_brineys_boat) this.people.mr_brineys_boat = cutOut(this.people.mr_brineys_boat);
	}

	loadForMap() {
		const id = this.world.current.map.id;
		setBlockerMap(id);   // HM gates read the region of the map you are on
		this.list = (BLOCKERS[id] || []).filter(b => !condMet(b.cond)); // present only while unmet
		this.givers = (GIVERS[id] || []).slice();
		this.shown = new Map();    // a guard with an `out`: how much of him is to be seen (he steps aside as you come home)
		this.patrols = new Map();  // a patrol: where along its line it is
	}

	// A guard on the EDGE of the next map over (Mahogany's GYM GUIDE stands on its
	// west column, the tiles you arrive on from Route 42). Off the current map a
	// tile belongs to a connection, so look the guard up there: otherwise you
	// walked straight through the connection and were set down ON his solid tile,
	// boxed in, with Fly the only way out (2026-10-02, Instinct). Only the quest
	// backstop gated connections, and it reads the region you STARTED in — a
	// Kanto starter walking in Johto never met it.
	farBlocker(tx, ty) {
		const lay = this.world.current?.layout;
		if (!lay || (tx >= 0 && tx < lay.width && ty >= 0 && ty < lay.height)) return null;
		const hit = this.world.connectionAt?.(tx, ty);
		const id = hit?.conn?.map?.id;
		if (!id || !BLOCKERS[id]) return null;
		const here = curMapId;
		setBlockerMap(id);   // its conditions read the region of the map it stands on
		try {
			const p = this.player, px = p ? hit.lx - (tx - p.tx) : null, py = p ? hit.ly - (ty - p.ty) : null;   // you, as that map counts
			return BLOCKERS[id].find(b => !condMet(b.cond) && tilesOf(b).some(([x, y]) => x === hit.lx && y === hit.ly)
				&& !(p && isPast(b, px, py, hit.lx, hit.ly))) || null;
		} finally { setBlockerMap(here); }
	}

	// the active blocker of this map that holds a tile against you
	nearBlocker(tx, ty) {
		const p = this.player;
		return this.list.find(b => tilesOf(b).some(([x, y]) => x === tx && y === ty) && !(p && isPast(b, p.tx, p.ty, tx, ty))) || null;
	}

	// solid if an active blocker (or a giver) covers the tile
	blocks(tx, ty) {
		return !!this.nearBlocker(tx, ty)
			|| this.givers.some(g => g.tx === tx && g.ty === ty)
			|| !!this.farBlocker(tx, ty);
	}

	// the blocker occupying a tile (for the face+A / bump message)
	kindAt(tx, ty) {
		return this.nearBlocker(tx, ty) || this.farBlocker(tx, ty);
	}

	messageAt(tx, ty) { const b = this.kindAt(tx, ty); return b ? refusal(b) : null; }

	giverAt(tx, ty) { return this.givers.some(g => g.tx === tx && g.ty === ty); }

	// talk to a giver: grant its item once, gated by prereq. Returns a message or null.
	grantAt(tx, ty) {
		const g = this.givers.find(g => g.tx === tx && g.ty === ty);
		if (!g) return null;
		if (Story.getFlag(g.onceFlag)) return g.post || g.give;
		if (g.prereq && !condMet(g.prereq)) return g.pre || null;
		Bag.addItem(g.item, g.count || 1);
		Bag.registerName(g.item, g.name || String(g.item).toUpperCase());
		Story.setFlag(g.onceFlag);
		return g.give;
	}

	// The guards made of several people, and the patrols, for the loop to draw among everybody else in y order
	sprites(now = performance.now()) {
		const dt = Math.min(0.1, Math.max(0, (now - (this.drawnAt ?? now)) / 1000)), p = this.player, out = [];
		this.drawnAt = now;
		for (const b of this.list) {
			if (!b.sprites) continue;
			// coming home you walk through his line: he is gone by the time you get to it, and back behind you
			const near = !!p && !!b.out && tilesOf(b).some(([x, y]) => isPast(b, p.tx, p.ty, x, y) && Math.max(Math.abs(p.tx - x), Math.abs(p.ty - y)) <= 2);
			const was = this.shown.get(b.id), alpha = was == null ? (near ? 0 : 1) : Math.max(0, Math.min(1, was + (near ? -dt : dt) * 6));
			this.shown.set(b.id, alpha);
			b.sprites.forEach((s, i) => {
				const img = this.people[s.img];
				if (!img) return;
				const at = s.patrol ? this.patrolAt(b, s, i, dt) : { x: s.tx, y: s.ty };
				if (!at || !alpha) return;
				const face = s.face || FACING_YOU[b.out] || 'down', small = img.height === 16, w = small ? 16 : s.img === 'mr_brineys_boat' ? 32 : 16, h = small ? 16 : 32;
				const frame = small ? 0 : FRAME[face];
				// (the boat is two tiles wide and lies half a tile further out than the line it guards)
				const [ox, oy] = w === 32 ? { left: [-8, 0], right: [8, 0], up: [0, -8], down: [0, 8] }[b.out] : [0, 0];
				const x = Math.round(at.x * META + (META - w) / 2 + ox), y = Math.round(at.y * META + META - h + oy + (w === 32 ? 8 : 0));
				out.push({ py: at.y * META, draw: (ctx, camX, camY) => {
					ctx.save();
					ctx.globalAlpha *= alpha;
					ctx.translate(x - camX, y - camY);
					if (face === 'right' && !small) { ctx.translate(w, 0); ctx.scale(-1, 1); }
					ctx.drawImage(img, frame * w, 0, w, h, 0, 0, w, h);
					ctx.restore();
				} });
			});
		}
		return out;
	}

	// a patrol keeps abreast of you along its line, on the tiles it can be on
	patrolAt(b, s, i, dt) {
		const along = b.out === 'left' || b.out === 'right' ? 1 : 0, key = b.id + ':' + i, you = this.player ? [this.player.tx, this.player.ty][along] : 0;
		let st = this.patrols.get(key);
		if (!st) this.patrols.set(key, st = { tiles: tilesOf(b).filter(([x, y]) => s.patrol === 'water' ? this.world.isSurfable(x, y) : this.world.isPassable(x, y) && !this.world.isSurfable(x, y)), pos: null });
		if (!st.tiles.length) return null;
		const goal = st.tiles.reduce((best, t) => Math.abs(t[along] - you) < Math.abs(best[along] - you) ? t : best)[along];
		st.pos = st.pos == null ? goal : st.pos + Math.max(-dt * 9, Math.min(dt * 9, goal - st.pos));
		const [x, y] = st.tiles[0];
		return along ? { x, y: st.pos } : { x: st.pos, y };
	}

	draw(ctx, camX, camY) {
		for (const b of this.list) {
			const s = b.sprite || {};
			if (s.kind === 'mon') {
				const img = this.mons[s.img];
				if (!img) continue; // invisible blocker (e.g. Kecleon) still blocks via solid
				const cx = b.tx * META + META / 2, by = b.ty * META + META;
				drawOwMon(ctx, img, cx, by, camX, camY);
			} else if (s.img) {
				const img = this.people[s.img];
				if (!img) continue;
				ctx.drawImage(img, 0, 0, 16, 32, b.tx * META - camX, b.ty * META - 16 - camY, 16, 32);
			}
		}
		for (const g of this.givers) {
			const img = this.people[g.img];
			if (!img) continue;
			ctx.drawImage(img, 0, 0, 16, 32, g.tx * META - camX, g.ty * META - 16 - camY, 16, 32);
		}
	}
}

// THE REFUSAL A GUARD SPEAKS. A `badge: N` guard waits on the shared TIER (gym N
// cleared in all three regions, condMet above) — that is the design. But each line
// names its own region's badges ("Only trainers with all 8 KANTO badges may pass"),
// so a player who HOLDS them and is held back by another region was told something
// false and could not tell why (bug:1794357919392: Kanto 8, Johto 8, Hoenn 7 at the
// Route 22 officer). When the guard's own region is already there and only the
// other regions lag, the guard says what is really required, in his own voice.
// The guard's region is the table's (k_/j_/h_/s_, x_ for JOHKANTO), never `magepunk_region`.
const REGION_OF_ID = { k: 'KANTO', j: 'JOHTO', h: 'HOENN', s: 'SINNOH', x: 'JOHKANTO' };
export function blockerRegion(b) { return REGION_OF_ID[String(b && b.id || '').split('_')[0]] || null; }
// the tier a cond waits on (0 = none), and whether everything else in it already holds
function tierNeed(cond) {
	if (!cond) return 0;
	if (cond.badge != null) return cond.badge;
	if (cond.all) return Math.max(0, ...cond.all.map(tierNeed));
	return 0;
}
function restMet(cond) { return !cond.all || cond.all.every(c => c.badge != null || condMet(c)); }
// A guard with an `out` sends you to the gym his count stands for. A save that took its gyms out of turn may have won
// that one already and still be short: then he names the first it has not won.
const countNeed = cond => cond.badge ?? cond.regionBadges?.[1] ?? Math.max(0, ...(cond.any || []).map(countNeed));
function wonAlready(b, rk) {
	const need = b.out && rk ? countNeed(b.cond) : 0, held = need ? Badges.count(rk) : 0;
	const gyms = need ? GYM_LINE[rk] || GYMS[rk].map((g, i) => [g.leader, g.town, Badges.list(rk)[i].id]) : [];
	if (held >= need || !Badges.has(rk, gyms[need - 1][2])) return null;
	const [leader, town] = gyms.find(([, , id]) => !Badges.has(rk, id)), badges = rk === 'JOHKANTO' ? 'KANTO BADGES' : 'badges';
	return `${b.msg.split(':')[0]}: You need ${need} ${badges} to pass here, and you hold ${held}. ${leader}’s GYM in ${town} is still waiting for you!`;
}
export function refusal(b) {
	if (!b) return null;
	const need = tierNeed(b.cond), rk = blockerRegion(b), other = wonAlready(b, rk);
	if (other) return other;
	if (!need || !rk || globalTier() >= need || Badges.count(rk) < need || !restMet(b.cond)) return b.msg;
	const towns = laggingRegions().filter(r => r !== rk).map(r => nextGym(r)?.town).filter(Boolean);
	const who = /^([A-Z][A-Z .’']*):/.exec(b.msg || '');
	const held = need >= 8 ? `all 8 ${rk} badges` : `${need} ${rk} badge${need > 1 ? 's' : ''}`;
	return `${who ? who[1] + ': ' : ''}You hold ${held} — but this way opens only once EVERY region has cleared GYM ${need}.`
		+ `\nClear GYM ${need} in ${towns.length ? towns.join(' and ') : 'the other regions'} first!`;
}

// exported for the strand-safety test (blockers_test.mjs)
export { condMet };
