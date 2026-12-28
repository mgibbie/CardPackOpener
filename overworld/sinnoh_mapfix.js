// sinnoh_mapfix.js — SINNOH's maps, put right where the fan-made source left them broken.
//
// overworld/data/maps and layouts are the source's own, unedited. Some of it cannot be walked: stairs that lead to a
// spot with no stairs on it, a bush with a scientist behind it and no way round, cliffs its author meant for ROCK
// CLIMB and never finished, an island no path reaches. Everything here is laid over the map as it loads
// (engine.js World.loadBundle), and tools/audit_tile_reach.mjs reads the same table, so what the audit says can be
// reached is what a player can reach. All values are absolute: a layout is cached, and may be corrected twice.
//
//   warps   { index: [x, y] }        a warp moved onto the stairs it was drawn for
//   objects [[from x, from y, x, y]] a person, a POKéMON or a hidden item moved
//   add     [object event]           one the source has no place for
//   tiles   [[x, y, value]]          whole grid cells: metatile | collision 0x0C00 | elevation << 12
//   block   [[x, y]]                 cells shut to everyone
//   coords  [[x, y, var, value, script]]  a step that sets off a scene, where the source's own line has a gap
//   items   [[x, y, item]]           what an item ball holds
//   climb   [[x, y]]                 hand-holds in a cliff: ROCK CLIMB goes along the run (items.js, ow_fieldmoves.js)
//   when    [{ flag, tiles }]        cells that change once a story flag is set (a warp on one of them is shut until then: map.shutWarps)
//   doors   [[x, y, map, warp]]      a way in the source has no stairs for, after the map's own warps
//   to      { index: [map, warp] }   a warp led somewhere else
//   signs   [[x, y, script]]         something to read, or to try a key on
const run = (x0, y0, x1, y1) => { const out = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push([x, y]); return out; };
const fill = (x0, y0, x1, y1, v) => run(x0, y0, x1, y1).map(([x, y]) => [x, y, v]);
const GRASS = 0x3001;
const ROCK = 0x0C00;   // a cell's collision bits
const story = (values, at, script) => values.flatMap(v => at.map(([x, y]) => [x, y, 'VAR_SINNOH_STORY', v, script]));
const opened = (flag, ...tiles) => [{ flag, tiles }];
const CHAMPION = 'FLAG_SYS_GAME_CLEAR';   // (in SINNOH: its own crown)
const cutTrees = (id, at) => at.map(([x, y], i) => ({
	local_id: `LOCALID_SN_${id}_TREE_${i + 1}`, graphics_id: 'OBJ_EVENT_GFX_CUTTABLE_TREE_FRLG', x, y, elevation: 3, movement_type: 'MOVEMENT_TYPE_LOOK_AROUND',
	movement_range_x: 1, movement_range_y: 1, trainer_type: 'TRAINER_TYPE_NONE', trainer_sight_or_berry_tree_id: '0', script: 'EventScript_CutTree', flag: 'FLAG_TEMP_1' + (i + 1),
}));
const temple = { warps: { 0: [14, 3], 1: [4, 3] } };   // up on the right, down on the left, as B1F has them

/** SINNOH's maps lean on height, as the GBA games did: a step between two heights is refused (the foot of a cliff drawn from
 *  behind, the side of a bridge), 0 joins any two (stairs), and 15 is a bridge, walked over and under at the height you came.
 *  `e` is your height, `to` the next cell's. Without it one walked round the blackout on the way to SUNYSHORE CITY. */
export const heightBlocks = (e, to) => !!e && e !== 15 && !!to && to !== 15 && to !== e;

// HEIGHTS slipped by one on level ground, or left off a stair, each a wall that cannot be seen: map -> [x0, y0, x1, y1, height]
const HEIGHTS = {
	JUBILIFE_CITY: [[39, 44, 39, 45, 3]],
	ROUTE207: [[48, 13, 50, 16, 4]],
	ROUTE209: [[44, 18, 46, 18, 0], [50, 43, 50, 43, 3], [57, 37, 58, 39, 3], [50, 20, 50, 20, 3]],
	ROUTE210_NORTH: [[15, 7, 15, 7, 5]],
	CELESTIC_TOWN: [[18, 15, 18, 15, 3], [8, 23, 9, 24, 4], [29, 23, 29, 23, 4]],
	MT_CORONET_B1F: [[5, 55, 29, 55, 3], [4, 42, 4, 42, 3], [6, 16, 7, 16, 3]],
	ROUTE228: [[13, 50, 15, 53, 4], [24, 52, 24, 52, 0]],
	ARTISAN_CAVE_B1F: [[26, 7, 27, 7, 3]],
	ROUTE225: [[3, 84, 4, 85, 3], [13, 37, 15, 37, 4]],
	STARK_MOUNTAIN_ROOM2_EAST: [[1, 50, 1, 50, 3]],
	SOLACEON_RUINS_ROOM6_NORTHWEST: [[3, 3, 3, 3, 3]],
	VEILSTONE_CITY: [[12, 33, 12, 34, 3], [17, 45, 18, 45, 3], [5, 36, 6, 36, 4], [10, 36, 11, 36, 4], [53, 43, 54, 44, 3]],
	ROUTE214: [[8, 47, 10, 47, 4]],
	VALOR_LAKEFRONT: [[52, 43, 55, 43, 4], [52, 46, 55, 46, 4]],
	GREAT_MARSH: [[38, 48, 38, 48, 3], [38, 6, 38, 6, 3]],
	ROUTE212_SOUTH: [[44, 11, 45, 11, 4]],
	ROUTE222: [[62, 6, 63, 6, 0], [44, 11, 44, 12, 3]],
	SUNYSHORE_CITY: [[63, 32, 63, 32, 0], [34, 20, 37, 20, 3], [32, 18, 33, 18, 3]],
	POKMON_LEAGUE: [[14, 14, 18, 15, 3], [21, 14, 21, 15, 3], [11, 14, 11, 15, 3]],
	IRON_ISLAND_B1F_RIGHT: [[16, 11, 16, 11, 4]],
};

export const SINNOH_MAP_FIX = {
	// SNOWPOINT TEMPLE below B1F: every stair was entered two tiles from where it is drawn, inside the wall
	MAP_SINNOH_SNOWPOINT_TEMPLE_B2F: temple,
	MAP_SINNOH_SNOWPOINT_TEMPLE_B3F: { ...temple, objects: [[11, 9, 14, 6]] },   // a FULL RESTORE hidden in open ice, where nobody can stop beside it
	MAP_SINNOH_SNOWPOINT_TEMPLE_B4F: temple,
	MAP_SINNOH_SNOWPOINT_TEMPLE_B5F: { warps: { 0: [9, 3] }, objects: [[10, 12, 12, 13]],   // REGIGIGAS stood on a pillar of its own ring
		tiles: [[5, 18, 0x338D], [6, 18, 0x077E]] },   // ...which no slide over the ice led to: one rock, a tile along, and there is a way

	// THE CLIFFS: a house or a clearing on a ledge with no stair
	MAP_SINNOH_ROUTE210_NORTH: { climb: [[74, 14], [84, 7], ...run(21, 23, 28, 23)] },
	MAP_SINNOH_ROUTE213: { climb: [[75, 11], [78, 6], [78, 7]], tiles: [[76, 11, GRASS], [78, 8, GRASS]] },
	// BARRY says the rocks before LAKE ACUITY are all lumpy and cannot be climbed without the badge of SNOWPOINT: a plain stair was drawn there
	MAP_SINNOH_ACUITY_LAKEFRONT: { climb: run(22, 48, 22, 51), tiles: fill(22, 48, 22, 51, 0x0623) },
	// the HM the hiker lost by his cabin: SINNOH's eighth is ROCK CLIMB, and the source named it after Hoenn's eighth, DIVE
	MAP_SINNOH_ROUTE217: { items: [[10, 49, 'ITEM_HM_ROCK_CLIMB']] },
	MAP_SINNOH_ROUTE216: { climb: [[57, 18], [78, 19]] },
	// (and DEANNA stood in the one-wide way to the SURVIVAL AREA: she watches it from beside it now)
	MAP_SINNOH_ROUTE225: { climb: [[6, 81]], objects: [[11, 19, 9, 18, 'MOVEMENT_TYPE_FACE_DOWN']] },
	MAP_SINNOH_LAKE_VALOR_DRAINED: { climb: [[41, 35], [42, 35]] },
	MAP_SINNOH_STARK_MOUNTAIN_ROOM2_WEST: { climb: run(37, 33, 37, 37) },
	MAP_SINNOH_STARK_MOUNTAIN_ROOM2_EAST: { climb: run(21, 29, 21, 36) },

	// JUBILIFE's north gate: the line DAWN / LUCAS turns you back at had a hole in the middle, straight on to ROUTE 204
	MAP_SINNOH_JUBILIFE_CITY: { coords: [
		...story([12, 13, 14, 15, 16, 17, 18], [[47, 4]], 'JubilifeCity_EventScript_BlockNorth'),
		...story([19], [[47, 4]], 'JubilifeCity_EventScript_GalacticScene'),
	] },
	// the GRUNTS on ROUTE 205's bridge stay until MARS is beaten: they stopped turning you back as soon as the girl had spoken
	// (and the way round ETERNA FOREST, for those who know CUT, had no trees to cut: it went by CHERYL, BARRY and the statue)
	MAP_SINNOH_ROUTE205_SOUTH: {
		coords: story([21], [[2, 66], [3, 66], [4, 66], [5, 66], [14, 66]], 'Route205_South_EventScript_BridgeBlock'),
		add: cutTrees('ROUTE205', [[22, 9], [23, 9]]),
	},
	// Rocks in the sea that could be walked over: a dry way across ROUTE 218 to CANALAVE, five badges early
	// (TONY and LUC were walled in by the berry patch and could never be met)
	MAP_SINNOH_ROUTE218: { objects: [[4, 18, 9, 14], [5, 18, 7, 18]], block: [
		...run(28, 20, 37, 20), ...run(30, 25, 31, 25), ...run(28, 26, 29, 26), ...run(32, 26, 33, 26), ...run(36, 26, 37, 26), ...run(40, 26, 41, 26), ...run(44, 26, 45, 26),
		...run(34, 27, 35, 27), ...run(38, 27, 39, 27), ...run(42, 27, 43, 27), ...run(46, 27, 47, 27), [49, 27],
	] },
	// ways onto the CYCLING ROAD without a bike: the path beside it (85-86), and the grass between its two lanes (71)
	MAP_SINNOH_ROUTE206: { block: [...run(8, 85, 8, 86), ...run(17, 85, 17, 86), ...run(11, 71, 14, 71)] },
	MAP_SINNOH_ROUTE226: { block: [[56, 18]] },
	MAP_SINNOH_IRON_ISLAND: { block: [[6, 25], [6, 26]] },

	// ERICK fished from the middle of the only walkway to WAKE, whose badge is the one SURF needs: he watches it from the platform now
	MAP_SINNOH_PASTORIA_CITY_GYM: { objects: [[12, 8, 9, 8, 'MOVEMENT_TYPE_FACE_UP']] },

	// BARRY waited at the end of the bridge, where one walked round him: to the boat, which one must, but to the GYM as well.
	// He waits at its door now, and asks for the HM of STRENGTH there (his three lines across the bridge are shut below)
	MAP_SINNOH_CANALAVE_CITY: { objects: [[12, 25, 9, 32, 'MOVEMENT_TYPE_FACE_DOWN']] },

	// the GRUNT with the bomb stood beside the way into the ruins, not in it
	MAP_SINNOH_CELESTIC_TOWN: { objects: [[17, 14, 18, 14]] },

	// a gap in a fence, and two trees grown across the only path
	MAP_SINNOH_ROUTE210_SOUTH: { tiles: [[21, 57, GRASS]] },
	// (and two who stood in a doorway: a hiker on the only plank to an item, KENDAL before a third of the floor)
	MAP_SINNOH_ROUTE212_SOUTH: { tiles: fill(99, 5, 102, 7, GRASS), objects: [[48, 11, 47, 13]] },
	MAP_SINNOH_IRON_ISLAND_B2F_LEFT: { objects: [[37, 19, 38, 19]] },

	// SHAYMIN's island. SEABREAK PATH runs all the way from FLOWER PARADISE to the edge of ROUTE 224 and stops at open
	// sea: once the stone tablet there has its message of thanks, the path reaches the shore, and a stair the cliff.
	MAP_SINNOH_ROUTE224: { when: [{ flag: 'FLAG_SN_ROUTE224_TABLET', tiles: [
		...fill(44, 0, 44, 4, 0x1192), ...fill(45, 0, 49, 4, GRASS), ...fill(50, 0, 50, 4, 0x1190),
		...fill(46, 5, 46, 6, 0x00AF), ...fill(47, 5, 48, 6, 0x00CF),
	] }] },
	MAP_SINNOH_TWINLEAF_TOWN_MAIN_HOUSE_2F: { signs: [[0, 1, 'TwinleafTown_MainHouse_2F_EventScript_SNPC']] },
	MAP_SINNOH_FLOWER_PARADISE: { add: [{
		local_id: 'LOCALID_SN_SHAYMIN_PARADISE', graphics_id: 'OBJ_EVENT_GFX_SINNOH_MON_SHAYMIN', x: 15, y: 14, elevation: 3,
		movement_type: 'MOVEMENT_TYPE_FACE_DOWN', movement_range_x: 0, movement_range_y: 0, trainer_type: 'TRAINER_TYPE_NONE',
		trainer_sight_or_berry_tree_id: '0', script: 'FlowerParadise_EventScript_Shaymin', flag: 'FLAG_SN_DONE_SHAYMIN',
	}] },

	// THE FOUR SEALED PLACES. The source drew their rooms and their POKéMON, and no way in. Each has one now, for a CHAMPION.
	// REGIROCK's and REGICE's ruins lie behind a carved door that asks for a type at the head of the party; REGISTEEL's, on
	// IRON ISLAND, stood open from the sixth badge, and waits for the CHAMPION like the other two.
	MAP_SINNOH_ROUTE228: { doors: [[13, 7, 'MAP_SINNOH_ROCK_PEAK_RUINS', 0]], signs: [[13, 7, 'Route228_EventScript_SNCarvedDoor']], tiles: [[13, 7, 0x0DA0]], when: opened('FLAG_SN_OPEN_ROCK_PEAK', [13, 7, 0x00A7]) },
	MAP_SINNOH_ROCK_PEAK_RUINS: { doors: [[8, 13, 'MAP_SINNOH_ROUTE228', 2]] },
	MAP_SINNOH_MT_CORONET_1F_NORTH_ROOM2: { doors: [[9, 1, 'MAP_SINNOH_ICEBERG_RUINS', 0]], signs: [[9, 1, 'MtCoronet_1F_North_Room2_EventScript_SNCarvedDoor']], tiles: [[9, 1, 0x0DA8]], when: opened('FLAG_SN_OPEN_ICEBERG', [9, 1, 0x02FE]) },
	MAP_SINNOH_ICEBERG_RUINS: { to: { 0: ['MAP_SINNOH_MT_CORONET_1F_NORTH_ROOM2', 2] } },
	MAP_SINNOH_IRON_ISLAND_B3F: { signs: [[15, 2, 'IronIsland_B3F_EventScript_SNCarvedDoor']], tiles: [...fill(14, 1, 16, 2, 0x0619), [15, 2, 0x0DA8]],
		when: opened(CHAMPION, [14, 1, 0x060B], [15, 1, 0x060C], [16, 1, 0x060D], [14, 2, 0x0613], [15, 2, 0x0214], [16, 2, 0x0615]) },
	// the HALL OF ORIGIN: a stair of light at the top of SPEAR PILLAR, for the AZURE FLUTE
	MAP_SINNOH_SPEAR_PILLAR: { doors: [[14, 3, 'MAP_SINNOH_HALL_OF_ORIGIN', 0]], signs: run(13, 4, 15, 4).map(([x, y]) => [x, y, 'SpearPillar_EventScript_SNStairOfLight']),
		when: opened('FLAG_SN_STAIR_OF_LIGHT', ...fill(13, 0, 15, 4, 0x0423), [14, 3, 0x0023], [14, 4, 0x0023]) },
	MAP_SINNOH_HALL_OF_ORIGIN: { to: { 0: ['MAP_SINNOH_SPEAR_PILLAR', 1] } },
	// ROTOM's room: the blank wall between the two stairs of the GALACTIC building, for PROF. ROWAN's SECRET KEY
	MAP_SINNOH_ETERNA_CITY_GALACTIC_BUILDING_1F: { doors: [[7, 1, 'MAP_SINNOH_ETERNA_CITY_GALACTIC_BUILDING_ROTOMS_ROOM', 0]], signs: [[7, 1, 'EternaCity_GalacticBuilding_1F_EventScript_SNBlankWall']],
		when: opened('FLAG_SN_ROTOM_ROOM_OPEN', [6, 0, 0x06C3], [7, 0, 0x06C4], [8, 0, 0x06C5], [6, 1, 0x06CB], [7, 1, 0x02CC], [8, 1, 0x06CD]) },
	MAP_SINNOH_ETERNA_CITY_GALACTIC_BUILDING_ROTOMS_ROOM: { to: { 0: ['MAP_SINNOH_ETERNA_CITY_GALACTIC_BUILDING_1F', 4] } },
};

const step = (dir, n) => Array.from({ length: n }, () => ({ dir, mode: 'fast' }));
// A carved door: its line; then nothing before the CHAMPION, and after that it moves aside for a `type` at the head of the party
const go = (cond, label) => ({ op: 'branch', kind: 'goto', cond, label });
const said = (...texts) => [...texts.map(text => ({ op: 'msg', text })), { op: 'release' }, { op: 'end' }];
const carvedDoor = (label, text, type, flag) => ({
	[label]: [
		{ op: 'lock' }, go({ flag, state: true }, label + '_Open'), { op: 'msg', text: text + 'Line' },
		go({ flag: CHAMPION, state: false }, label + '_Still'),
		{ op: 'special', name: 'SinnohLeadIs__' + type, store: 'VAR_RESULT' }, go({ var: 'VAR_RESULT', cmp: 'eq', value: 0 }, label + '_Still'),
		{ op: 'setflag', flag }, { op: 'special', name: 'SinnohMapChanged' }, ...said(text + 'Moves'),
	],
	[label + '_Still']: said(text + 'Still'),
	[label + '_Open']: said(text + 'Open'),
});
const doorWords = (text, line) => ({
	[text + 'Line']: 'A door of stone, with a line carved in it:\n\n' + line, [text + 'Still']: 'It does not move.',
	[text + 'Moves']: 'The carving fills with light...\nThe stone slides back into the rock!', [text + 'Open']: 'The stone door stands open.',
});
// the scripts and words those corrections need, laid over the map's own (sinnoh_lost.js)
const LAKES = ['TRAINER_SINNOH_BENJAMIN_3', 'TRAINER_SINNOH_BENJAMIN_4'];   // SATURN at LAKE VALOR, MARS at LAKE VERITY
// The source asks these questions and stops: beds, a milk counter, a vending machine, the shop's guides. They answer now.
const NO = { var: 'VAR_RESULT', cmp: 'eq', value: 'NO' }, FALSE = { var: 'VAR_RESULT', cmp: 'eq', value: 'FALSE' };
const asks = (label, text, yes) => ({ [label]: [{ op: 'lock' }, { op: 'faceplayer' }, { op: 'msg', text }, { op: 'prompt' }, go(NO, label + '_SNNo'), ...yes], [label + '_SNNo']: [{ op: 'closemsg' }, { op: 'release' }, { op: 'end' }] });
const beds = (place, ...signs) => Object.assign({}, ...signs.map(i => asks(`${place}_EventScript_PtSign${i}`, `${place}_Text_PtSign${i}`, [{ op: 'special', name: 'HealPlayerParty' }, ...said(place + '_Text_SNRested')])));
const buys = (place, item, cost, got) => [{ op: 'checkmoney', amount: cost }, go(FALSE, place + '_EventScript_SNPoor'), { op: 'removemoney', amount: cost }, { op: 'give', item, count: 1 }, ...said(got)];
const RESTED = 'You lay down for a while...\nYour POKéMON are rested and well!';
const DRINKS = [['ITEM_FRESH_WATER', 200, 'FRESH WATER'], ['ITEM_SODA_POP', 300, 'SODA POP'], ['ITEM_LEMONADE', 350, 'LEMONADE']];
const STORE = 'VeilstoneCity_DepartmentStore_', ROOF = STORE + '5F';
const directs = (floor, npc) => ({ [`${STORE}${floor}_EventScript_PtNpc${npc}`]: [{ op: 'lock' }, { op: 'faceplayer' }, ...said(`${STORE}${floor}_Text_PtNpc${npc}`, `${STORE}${floor}_Text_PtSign1`)] });
export const SINNOH_FIX_SCRIPTS = {
	// (the PC in your bedroom was only a picture of one)
	SinnohTwinleafTown_MainHouse_2F: { TwinleafTown_MainHouse_2F_EventScript_SNPC: [{ op: 'lock' }, { op: 'special', name: 'BedroomPC' }, { op: 'waitstate' }, { op: 'release' }, { op: 'end' }] },
	// (its fourth stone offers a leap into the DISTORTION WORLD, by a portal that is not there: that place was never brought over)
	SinnohTurnbackCave_GiratinaRoom: { TurnbackCave_GiratinaRoom_EventScript_PtSign4: said('TurnbackCave_GiratinaRoom_Text_PtSign1') },
	SinnohGalacticHQ_2F: beds('GalacticHQ_2F', 1, 8, 9, 10),
	SinnohPokemonMansion_MaidsRoom: beds('PokemonMansion_MaidsRoom', 1, 2, 3, 4, 5, 6),
	SinnohRoute210_Cafe: {
		...asks('Route210_Cafe_EventScript_PtNpc2', 'Route210_Cafe_Text_PtNpc2', buys('Route210_Cafe', 'ITEM_MOOMOO_MILK', 500, 'Route210_Cafe_Text_SNMilk')),
		Route210_Cafe_EventScript_SNPoor: said('Route210_Cafe_Text_SNPoor'),
	},
	SinnohFightArea_House2: asks('FightArea_House2_EventScript_PtNpc4', 'FightArea_House2_Text_PtNpc4', said('FightArea_House2_Text_SNItems')),
	SinnohEternaCity_House1: {
		EternaCity_House1_EventScript_PtNpc3: scr => (scr || []).flatMap(o => o.op === 'msg' && o.text === 'EternaCity_House1_Text_PtNpc3_Yes'
			? [o, { op: 'prompt' }, go(NO, 'EternaCity_House1_EventScript_PtNpc3_No'), { op: 'msg', text: 'EternaCity_House1_Text_SNSecond' }] : [o]),
	},
	SinnohVeilstoneCity_DepartmentStore_2F: directs('2F', 4),
	SinnohVeilstoneCity_DepartmentStore_3F: directs('3F', 1),
	SinnohVeilstoneCity_DepartmentStore_4F: directs('4F', 3),
	SinnohVeilstoneCity_DepartmentStore_5F: {
		[ROOF + '_EventScript_PtSign1']: [{ op: 'lock' }, { op: 'msg', text: ROOF + '_Text_PtSign1' }, ...DRINKS.map((d, id) => ({ op: 'menupush', text: `${ROOF}_Text_SNDrink${id}`, id })), { op: 'menupush', text: ROOF + '_Text_SNNoDrink', id: 3 }, { op: 'menu', ignoreB: false },
			...DRINKS.map((d, id) => go({ var: 'VAR_RESULT', cmp: 'eq', value: id }, `${ROOF}_EventScript_SNDrink${id}`)), { op: 'closemsg' }, { op: 'release' }, { op: 'end' }],
		...Object.fromEntries(DRINKS.map(([item, cost], id) => [`${ROOF}_EventScript_SNDrink${id}`, buys(ROOF, item, cost, `${ROOF}_Text_SNGot${id}`)])),
		[ROOF + '_EventScript_SNPoor']: said(ROOF + '_Text_SNPoor'),
	},
	// Mr. BACKLOT's book asks whether you would like to read it, and the source stops there. It is the one place in SINNOH to see
	// MANAPHY: without it nobody could see all 210, so PROF. OAK, the National Dex, the three birds and SHAYMIN never came.
	SinnohPokemonMansion_Office: {
		PokemonMansion_Office_EventScript_PtSign2: [
			{ op: 'lock' }, { op: 'msg', text: 'PokemonMansion_Office_Text_PtSign2' }, { op: 'prompt' }, go({ var: 'VAR_RESULT', cmp: 'eq', value: 'NO' }, 'PokemonMansion_Office_EventScript_SNBookShut'),
			{ op: 'special', name: 'SinnohSeen__MANAPHY' }, ...said('PokemonMansion_Office_Text_SNBook'),
		],
		PokemonMansion_Office_EventScript_SNBookShut: [{ op: 'closemsg' }, { op: 'release' }, { op: 'end' }],
	},
	// The source has SHAYMIN stand on ROUTE 224 for ever while OAK asks where it went. It goes now, and waits on its island.
	SinnohRoute224: {
		Route224_EventScript_SNVis_SHAYMIN: [{ op: 'setflag', flag: 'FLAG_SN_HIDE_SHAYMIN' }, { op: 'return' }],
		Route224_EventScript_SNOak: scr => (scr || []).flatMap(o => o.op === 'setflag' && o.flag === 'FLAG_SN_ROUTE224_TABLET' ? [o, { op: 'special', name: 'SinnohMapChanged' }]
			: o.op === 'showobj' && o.who === 'LOCALID_SN_SHAYMIN' ? [o, { op: 'wait', frames: 40 }, { op: 'move', who: 'LOCALID_SN_SHAYMIN', movement: 'SnShayminLeaves', steps: step('right', 9) }, { op: 'waitmove' },
				{ op: 'hideobj', who: 'LOCALID_SN_SHAYMIN' }, { op: 'setflag', flag: 'FLAG_SN_HIDE_SHAYMIN' }]
			: o.op === 'hideobj' && o.who === 'LOCALID_SN_R224_OAK' ? [o, { op: 'msg', text: 'Route224_Text_SeabreakPath' }, { op: 'closemsg' }] : [o]),
	},
	// EMERALD's guards ask for the sixth badge (nobody reaches them with fewer than eight there). They say all eight here, too.
	SinnohPokemonLeague_NorthPokemonCenter_1F: {
		PokemonLeague_NorthPokemonCenter_1F_EventScript_DoorGuard: scr => (scr || []).map(o => o.cond?.flag === 'FLAG_BADGE06_GET' ? { ...o, cond: { ...o.cond, flag: 'FLAG_BADGE08_GET' } } : o),
	},
	// ROWAN sends BARRY to LAKE ACUITY and the player to LAKE VALOR; LAKE VERITY calls for help meanwhile. With the badge of SNOWPOINT
	// the player could go to ACUITY first, take the key there and clear the HQ, and the other two lakes were over unseen. BARRY keeps
	// his lake to himself, at the head of the rocks, until both are seen to.
	SinnohAcuityLakefront: {
		AcuityLakefront_OnTransition: [
			{ op: 'setflag', flag: 'FLAG_SN_HIDE_ACUITYFRONT_BARRY' },
			{ op: 'branch', kind: 'goto', cond: { var: 'VAR_SINNOH_STORY', cmp: 'ne', value: 31 }, label: 'AcuityLakefront_OnTransition_End' },
			...LAKES.map(t => ({ op: 'branch', kind: 'goto', cond: { trainer: t, state: false }, label: 'AcuityLakefront_OnTransition_Barry' })),
			{ op: 'branch', kind: 'goto', cond: { flag: 'FLAG_BADGE07_GET', state: true }, label: 'AcuityLakefront_OnTransition_End' },
			{ op: 'branch', kind: 'goto', cond: { flag: 'FLAG_SN_ACUITYFRONT_BARRY_DONE', state: true }, label: 'AcuityLakefront_OnTransition_End' },
			{ op: 'goto', label: 'AcuityLakefront_OnTransition_Barry' },
		],
		AcuityLakefront_OnTransition_Barry: [{ op: 'clearflag', flag: 'FLAG_SN_HIDE_ACUITYFRONT_BARRY' }, { op: 'end' }],
		AcuityLakefront_EventScript_SNBarryScene: scr => [
			{ op: 'branch', kind: 'goto', cond: { flag: 'FLAG_SN_HIDE_ACUITYFRONT_BARRY', state: true }, label: 'AcuityLakefront_EventScript_SNBarryScene_End' },
			...LAKES.map(t => ({ op: 'branch', kind: 'goto', cond: { trainer: t, state: false }, label: 'AcuityLakefront_EventScript_SNBarryMine' })),
			...(scr || []).slice(1),
		],
		AcuityLakefront_EventScript_SNBarryMine: [
			{ op: 'setvar', var: 'VAR_TEMP_F', value: 1 }, { op: 'lock' },
			{ op: 'move', who: 'LOCALID_SN_ACUITYFRONT_BARRY', movement: 'Common_Movement_ExclamationMark' }, { op: 'waitmove' },
			{ op: 'msg', text: 'AcuityLakefront_Text_SNBarryMine' }, { op: 'closemsg' }, { op: 'release' }, { op: 'end' },
		],
	},
	SinnohRoute228: carvedDoor('Route228_EventScript_SNCarvedDoor', 'Route228_Text_SNCarvedDoor', 'ROCK', 'FLAG_SN_OPEN_ROCK_PEAK'),
	SinnohMtCoronet_1F_North_Room2: carvedDoor('MtCoronet_1F_North_Room2_EventScript_SNCarvedDoor', 'MtCoronet_1F_North_Room2_Text_SNCarvedDoor', 'ICE', 'FLAG_SN_OPEN_ICEBERG'),
	SinnohIronIsland_B3F: { IronIsland_B3F_EventScript_SNCarvedDoor: [{ op: 'lock' }, go({ flag: CHAMPION, state: true }, 'IronIsland_B3F_EventScript_SNCarvedDoor_Open'), ...said('IronIsland_B3F_Text_SNCarvedDoor')],
		IronIsland_B3F_EventScript_SNCarvedDoor_Open: said('IronIsland_B3F_Text_SNCarvedDoorOpen') },
	SinnohSpearPillar: {
		SpearPillar_EventScript_SNStairOfLight: [
			{ op: 'lock' }, go({ flag: 'FLAG_SN_STAIR_OF_LIGHT', state: true }, 'SpearPillar_EventScript_SNStairOfLight_There'), { op: 'hasitem', item: 'ITEM_AZURE_FLUTE', store: 'VAR_RESULT' },
			go({ var: 'VAR_RESULT', cmp: 'eq', value: 0 }, 'SpearPillar_EventScript_SNStairOfLight_Sky'),
			{ op: 'msg', text: 'SpearPillar_Text_SNPlayFlute' }, { op: 'prompt' }, go({ var: 'VAR_RESULT', cmp: 'eq', value: 'NO' }, 'SpearPillar_EventScript_SNStairOfLight_No'),
			{ op: 'msg', text: 'SpearPillar_Text_SNFlutePlayed' }, { op: 'closemsg' }, { op: 'setflag', flag: 'FLAG_SN_STAIR_OF_LIGHT' }, { op: 'special', name: 'SinnohMapChanged' }, { op: 'wait', frames: 40 },
			...said('SpearPillar_Text_SNStairComes'),
		],
		SpearPillar_EventScript_SNStairOfLight_No: [{ op: 'closemsg' }, { op: 'release' }, { op: 'end' }],
		SpearPillar_EventScript_SNStairOfLight_Sky: said('SpearPillar_Text_SNSky'),
		SpearPillar_EventScript_SNStairOfLight_There: said('SpearPillar_Text_SNStairThere'),
	},
	// CELESTIC TOWN's elder keeps the AZURE FLUTE for a CHAMPION who has caught the three of the old pictures
	SinnohCelesticTown_Ruins: {
		CelesticTown_Ruins_EventScript_SNElderDone: scr => [
			go({ flag: CHAMPION, state: false }, 'CelesticTown_Ruins_EventScript_SNElderTalk'),
			go({ flag: 'FLAG_SN_GOT_AZURE_FLUTE', state: true }, 'CelesticTown_Ruins_EventScript_SNElderAfter'),
			{ op: 'special', name: 'SinnohCaughtAll__DIALGA__PALKIA__GIRATINA', store: 'VAR_RESULT' },
			go({ var: 'VAR_RESULT', cmp: 'eq', value: 0 }, 'CelesticTown_Ruins_EventScript_SNElderThree'),
			{ op: 'msg', text: 'CelesticTown_Ruins_Text_SNFlute1' }, { op: 'give', item: 'ITEM_AZURE_FLUTE', count: 1 }, { op: 'setflag', flag: 'FLAG_SN_GOT_AZURE_FLUTE' },
			...said('CelesticTown_Ruins_Text_SNFlute2'),
		],
		CelesticTown_Ruins_EventScript_SNElderTalk: said('CelesticTown_Ruins_Text_PtNpc1_0'),
		CelesticTown_Ruins_EventScript_SNElderThree: said('CelesticTown_Ruins_Text_PtNpc1_0', 'CelesticTown_Ruins_Text_SNFluteThree'),
		CelesticTown_Ruins_EventScript_SNElderAfter: said('CelesticTown_Ruins_Text_SNFlute2'),
	},
	// PROF. ROWAN hands a CHAMPION who shows him a ROTOM the SECRET KEY (once; then he goes on as he did)
	SinnohLittlerootTown_ProfessorBirchsLab: {
		SandgemLab_EventScript_Rowan: scr => (scr || []).flatMap(o => o.op !== 'faceplayer' ? [o] : [o,
			go({ flag: 'FLAG_SN_GOT_ROTOM_KEY', state: true }, 'SandgemLab_EventScript_SNRowanUsual'), go({ flag: CHAMPION, state: false }, 'SandgemLab_EventScript_SNRowanUsual'),
			{ op: 'special', name: 'SinnohPartyHasRotom', store: 'VAR_RESULT' }, go({ var: 'VAR_RESULT', cmp: 'eq', value: 0 }, 'SandgemLab_EventScript_SNRowanUsual'),
			{ op: 'msg', text: 'SandgemLab_Text_SNRotomKey1' }, { op: 'give', item: 'ITEM_ROTOM_KEY', count: 1 }, { op: 'setflag', flag: 'FLAG_SN_GOT_ROTOM_KEY' },
			...said('SandgemLab_Text_SNRotomKey2')]),
		SandgemLab_EventScript_SNRowanUsual: [go({ flag: CHAMPION, state: true }, 'SandgemLab_EventScript_SNRowanDex'), { op: 'goto', label: 'SandgemLab_EventScript_RowanNormal' }],
	},
	SinnohEternaCity_GalacticBuilding_1F: {
		EternaCity_GalacticBuilding_1F_EventScript_SNBlankWall: [
			{ op: 'lock' }, go({ flag: 'FLAG_SN_ROTOM_ROOM_OPEN', state: true }, 'EternaCity_GalacticBuilding_1F_EventScript_SNBlankWall_Open'), { op: 'hasitem', item: 'ITEM_ROTOM_KEY', store: 'VAR_RESULT' },
			go({ var: 'VAR_RESULT', cmp: 'eq', value: 0 }, 'EternaCity_GalacticBuilding_1F_EventScript_SNBlankWall_Blank'),
			{ op: 'msg', text: 'EternaCity_GalacticBuilding_1F_Text_SNWallKey' }, { op: 'setflag', flag: 'FLAG_SN_ROTOM_ROOM_OPEN' }, { op: 'special', name: 'SinnohMapChanged' }, ...said('EternaCity_GalacticBuilding_1F_Text_SNWallOpens'),
		],
		EternaCity_GalacticBuilding_1F_EventScript_SNBlankWall_Blank: said('EternaCity_GalacticBuilding_1F_Text_SNWallBlank'),
		EternaCity_GalacticBuilding_1F_EventScript_SNBlankWall_Open: said('EternaCity_GalacticBuilding_1F_Text_SNWallOpen'),
	},
	SinnohCanalaveCity: Object.fromEntries([0, 1, 2].map(i => ['CanalaveCity_EventScript_SNCANALAVECITYBARRY_T' + i, [{ op: 'end' }]])),
	SinnohFlowerParadise: {
		FlowerParadise_EventScript_Shaymin: [
			{ op: 'lock' }, { op: 'faceplayer' }, { op: 'msg', text: 'FlowerParadise_Text_Shaymin' }, { op: 'closemsg' },
			{ op: 'setflag', flag: 'FLAG_SYS_CTRL_OBJ_DELETE' }, { op: 'special', name: 'SnWild__SHAYMIN__30' }, { op: 'clearflag', flag: 'FLAG_SYS_CTRL_OBJ_DELETE' }, { op: 'special', name: 'GetBattleOutcome', store: 'VAR_RESULT' },
			{ op: 'branch', kind: 'goto', cond: { var: 'VAR_RESULT', cmp: 'eq', value: 'B_OUTCOME_RAN' }, label: 'FlowerParadise_EventScript_ShayminStays' },
			{ op: 'branch', kind: 'goto', cond: { var: 'VAR_RESULT', cmp: 'eq', value: 'B_OUTCOME_PLAYER_TELEPORTED' }, label: 'FlowerParadise_EventScript_ShayminStays' },
			{ op: 'setflag', flag: 'FLAG_SN_DONE_SHAYMIN' },
			{ op: 'goto', label: 'Common_EventScript_RemoveStaticPokemon' },
		],
		FlowerParadise_EventScript_ShayminStays: [{ op: 'msg', text: 'FlowerParadise_Text_ShayminStays' }, { op: 'release' }, { op: 'end' }],
	},
};
export const SINNOH_FIX_STRINGS = {
	SinnohGalacticHQ_2F: { GalacticHQ_2F_Text_SNRested: RESTED },
	SinnohPokemonMansion_MaidsRoom: { PokemonMansion_MaidsRoom_Text_SNRested: RESTED },
	SinnohRoute210_Cafe: { Route210_Cafe_Text_SNMilk: 'Here you go! Fresh from the ranch.\n\n{PLAYER} got a MOOMOO MILK!', Route210_Cafe_Text_SNPoor: 'Oh, dear. That is not enough for\na bottle, hon.' },
	SinnohFightArea_House2: { FightArea_House2_Text_SNItems: 'LEFTOVERS mend a POKéMON a little,\nturn after turn. A FOCUS SASH keeps it up\nwhen one blow would have felled it.\n\nA CHOICE BAND hits hardest of all, but\nthen it can use only the one move!' },
	SinnohEternaCity_House1: { EternaCity_House1_Text_SNSecond: 'That one was about PAL-something.\n“...giver of space... ...a place for all\nthat lives...” The rest was worn away.\nEven I never got to read it!' },
	SinnohVeilstoneCity_DepartmentStore_5F: {
		...Object.fromEntries(DRINKS.flatMap(([, cost, name], id) => [[`${ROOF}_Text_SNDrink${id}`, `${name}  ¥${cost}`], [`${ROOF}_Text_SNGot${id}`, `Clang! A ${name} dropped down!`]])),
		[ROOF + '_Text_SNNoDrink']: 'NOTHING', [ROOF + '_Text_SNPoor']: 'That is not enough money...',
	},
	SinnohPokemonMansion_Office: { PokemonMansion_Office_Text_SNBook: 'The book falls open at a painting of a small\nblue POKéMON, drifting far out at sea.\nBeneath it is one word: MANAPHY.\n\nMANAPHY was entered in the POKéDEX as seen!' },
	SinnohAcuityLakefront: { AcuityLakefront_Text_SNBarryMine: '{RIVAL}: Hey, {PLAYER}! Wrong lake!\nLAKE ACUITY is mine! You take LAKE VALOR,\nand see how the PROF. is at LAKE VERITY.\nNobody gets up these rocks before that!' },
	SinnohRoute228: doorWords('Route228_Text_SNCarvedDoor', '"Sand wears all things down. I open to one\nas hard as I am. Let it walk before you."'),
	SinnohMtCoronet_1F_North_Room2: doorWords('MtCoronet_1F_North_Room2_Text_SNCarvedDoor', '"No fire was ever lit here. I open to one\nas cold as I am. Let it walk before you."'),
	SinnohIronIsland_B3F: {
		IronIsland_B3F_Text_SNCarvedDoor: 'A door of cold metal, with a line cut in it:\n\n"I bend for no one but the CHAMPION\nof this land."',
		IronIsland_B3F_Text_SNCarvedDoorOpen: 'The metal door has drawn aside.',
	},
	SinnohSpearPillar: {
		SpearPillar_Text_SNSky: 'The summit ends here. Above it there is\nnothing but sky.',
		SpearPillar_Text_SNPlayFlute: 'The summit ends here. Above it there is\nnothing but sky.\n\nPlay the AZURE FLUTE?',
		SpearPillar_Text_SNFlutePlayed: '{PLAYER} played the AZURE FLUTE.\n\nThe notes went up, and did not come down...',
		SpearPillar_Text_SNStairComes: 'A stair of light has come down\nto the summit!',
		SpearPillar_Text_SNStairThere: 'The stair of light climbs out of sight.',
	},
	SinnohCelesticTown_Ruins: {
		CelesticTown_Ruins_Text_SNFluteThree: 'ELDER: There are three in our oldest tale.\nOne of time, one of space, and one that\nwas sent away behind the world.\n\nCome to me when you have met all three\nand they have chosen to walk with you.',
		CelesticTown_Ruins_Text_SNFlute1: 'ELDER: DIALGA. PALKIA. And GIRATINA, too...\nAll three walk with you, {PLAYER}?\n\nThen this is yours. My grandmother kept it,\nand hers before her. None of us ever\ngot a note out of it.',
		CelesticTown_Ruins_Text_SNFlute2: 'ELDER: The tale says: stand at the very top\nof SPEAR PILLAR, where the stone ends,\nand play the AZURE FLUTE to the sky.',
	},
	SinnohLittlerootTown_ProfessorBirchsLab: {
		SandgemLab_Text_SNRotomKey1: 'PROF. ROWAN: Hm? That POKéMON...\nA ROTOM! One that can enter a machine!\n\nTEAM GALACTIC meant to use one in ETERNA.\nThe police found this key in their building,\nand no door that it fits.',
		SandgemLab_Text_SNRotomKey2: 'PROF. ROWAN: There is a blank wall on the\nground floor, between the two staircases.\nI have my suspicions about it.\n\nTake your ROTOM and find out!',
	},
	SinnohEternaCity_GalacticBuilding_1F: {
		EternaCity_GalacticBuilding_1F_Text_SNWallBlank: 'A blank wall. Something hums\nfaintly behind it...',
		EternaCity_GalacticBuilding_1F_Text_SNWallKey: 'There is a keyhole, no bigger than a seed.\n\n{PLAYER} used the SECRET KEY!',
		EternaCity_GalacticBuilding_1F_Text_SNWallOpens: 'The wall slid open!',
		EternaCity_GalacticBuilding_1F_Text_SNWallOpen: 'The hidden door stands open.',
	},
	SinnohRoute224: { Route224_Text_SeabreakPath: 'To the north, a path of grass has\nrisen from the sea!' },
	SinnohFlowerParadise: { FlowerParadise_Text_Shaymin: 'SHAYMIN: Kyuuu!', FlowerParadise_Text_ShayminStays: 'SHAYMIN went back to its flowers.' },
};

const was = new WeakMap();   // layout -> what a `when` cell held before its flag
// lay a map's corrections on it. `flagSet(flag)` answers for the story; without it no `when` cell changes.
export function applySinnohMapFix(map, layout, flagSet = () => false) {
	for (const [x0, y0, x1, y1, h] of HEIGHTS[map?.id?.replace('MAP_SINNOH_', '')] || []) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (layout.map[y]?.[x] != null) layout.map[y][x] = layout.map[y][x] & 0x0FFF | h << 12;
	const fix = SINNOH_MAP_FIX[map?.id];
	if (!fix) return;
	const put = ([x, y, v]) => { const row = layout.map[y]; if (row && row[x] != null) row[x] = v; };
	for (const [x, y, dest_map, to] of fix.doors || []) { map.warp_events ||= []; if (!map.warp_events.some(w => +w.x === x && +w.y === y && w.dest_map === dest_map)) map.warp_events.push({ x, y, elevation: 0, dest_map, dest_warp_id: String(to) }); }
	for (const [i, [dest_map, to]] of Object.entries(fix.to || {})) { const w = map.warp_events?.[i]; if (w) { w.dest_map = dest_map; w.dest_warp_id = String(to); } }
	for (const [x, y, script] of fix.signs || []) { map.bg_events ||= []; if (!map.bg_events.some(e => e.script === script && +e.x === x && +e.y === y)) map.bg_events.push({ type: 'sign', x, y, elevation: 0, player_facing_dir: 'BG_EVENT_PLAYER_FACING_ANY', script }); }
	for (const [i, [x, y]] of Object.entries(fix.warps || {})) { const w = map.warp_events?.[i]; if (w) { w.x = x; w.y = y; } }
	for (const [fx, fy, x, y, move] of fix.objects || []) { const at = e => +e.x === fx && +e.y === fy, o = (map.object_events || []).find(at) || (map.bg_events || []).find(at); if (o) { o.x = x; o.y = y; if (move) o.movement_type = move; } }
	for (const [x, y, item] of fix.items || []) { const o = (map.object_events || []).find(e => +e.x === x && +e.y === y); if (o) o.trainer_sight_or_berry_tree_id = item; }
	for (const o of fix.add || []) { map.object_events ||= []; if (!map.object_events.some(e => e.local_id === o.local_id)) map.object_events.push({ ...o }); }
	(fix.tiles || []).forEach(put);
	for (const [x, y] of fix.block || []) if (layout.map[y]?.[x] != null) layout.map[y][x] |= ROCK;
	for (const [x, y, v, value, script] of fix.coords || []) { map.coord_events ||= []; if (!map.coord_events.some(c => +c.x === x && +c.y === y && c.var === v && +c.var_value === value)) map.coord_events.push({ type: 'trigger', x, y, elevation: 3, var: v, var_value: String(value), script }); }
	map.climb = fix.climb || null;
	const cells = (fix.when || []).flatMap(w => w.tiles);
	map.shutWarps = (map.warp_events || []).map(w => w.x + ',' + w.y).filter(k => cells.some(([x, y]) => x + ',' + y === k));
	if (cells.length && !was.has(layout)) was.set(layout, cells.map(([x, y]) => [x, y, layout.map[y][x]]));
	(was.get(layout) || []).forEach(put);
	for (const w of fix.when || []) if (flagSet(w.flag)) w.tiles.forEach(put);
}
// which of a map's `when` flags are set: when the answer changes, a map drawn before it must be drawn again (engine.js _renderedBundle)
export const sinnohDue = (id, flagSet) => (SINNOH_MAP_FIX[id]?.when || []).filter(w => flagSet(w.flag)).map(w => w.flag).join();
// the `when` cells due on the map you are standing on (a flag was just set there)
export const sinnohCellsNow = (id, flagSet) => (SINNOH_MAP_FIX[id]?.when || []).filter(w => flagSet(w.flag)).flatMap(w => w.tiles);
