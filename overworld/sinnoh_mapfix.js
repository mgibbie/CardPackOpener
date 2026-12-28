// sinnoh_mapfix.js — SINNOH's maps, put right where the fan-made source left them broken.
//
// overworld/data/maps and layouts are the source's own, unedited. Some of it cannot be walked: stairs that lead to a
// spot with no stairs on it, a bush with a scientist behind it and no way round, cliffs its author meant for ROCK
// CLIMB and never finished, an island no path reaches. Everything here is laid over the map as it loads
// (engine.js World.loadBundle), and tools/audit_tile_reach.mjs reads the same table, so what the audit says can be
// reached is what a player can reach. All values are absolute: a layout is cached, and may be corrected twice.
//
//   warps   { index: [x, y] }        a warp moved onto the stairs it was drawn for
//   objects [[from x, from y, x, y]] a person or POKéMON moved
//   add     [object event]           one the source has no place for
//   tiles   [[x, y, value]]          whole grid cells: metatile | collision 0x0C00 | elevation << 12
//   block   [[x, y]]                 cells shut to everyone
//   coords  [[x, y, var, value, script]]  a step that sets off a scene, where the source's own line has a gap
//   items   [[x, y, item]]           what an item ball holds
//   climb   [[x, y]]                 hand-holds in a cliff: ROCK CLIMB goes along the run (items.js, ow_fieldmoves.js)
//   when    [{ flag, tiles }]        cells that change once a story flag is set
const run = (x0, y0, x1, y1) => { const out = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push([x, y]); return out; };
const fill = (x0, y0, x1, y1, v) => run(x0, y0, x1, y1).map(([x, y]) => [x, y, v]);
const GRASS = 0x3001;
const ROCK = 0x0C00;   // a cell's collision bits
const story = (values, at, script) => values.flatMap(v => at.map(([x, y]) => [x, y, 'VAR_SINNOH_STORY', v, script]));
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
	MAP_SINNOH_SNOWPOINT_TEMPLE_B3F: temple,
	MAP_SINNOH_SNOWPOINT_TEMPLE_B4F: temple,
	MAP_SINNOH_SNOWPOINT_TEMPLE_B5F: { warps: { 0: [9, 3] }, objects: [[10, 12, 12, 13]] },   // REGIGIGAS stood on a pillar of its own ring

	// THE CLIFFS: a house or a clearing on a ledge with no stair
	MAP_SINNOH_ROUTE210_NORTH: { climb: [[74, 14], [84, 7], ...run(21, 23, 28, 23)] },
	MAP_SINNOH_ROUTE213: { climb: [[75, 11], [78, 6], [78, 7]], tiles: [[76, 11, GRASS], [78, 8, GRASS]] },
	// BARRY says the rocks before LAKE ACUITY are all lumpy and cannot be climbed without the badge of SNOWPOINT: a plain stair was drawn there
	MAP_SINNOH_ACUITY_LAKEFRONT: { climb: run(22, 48, 22, 51), tiles: fill(22, 48, 22, 51, 0x0623) },
	// the HM the hiker lost by his cabin: SINNOH's eighth is ROCK CLIMB, and the source named it after Hoenn's eighth, DIVE
	MAP_SINNOH_ROUTE217: { items: [[10, 49, 'ITEM_HM_ROCK_CLIMB']] },
	MAP_SINNOH_ROUTE216: { climb: [[57, 18], [78, 19]] },
	MAP_SINNOH_ROUTE225: { climb: [[6, 81]] },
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
	MAP_SINNOH_ROUTE218: { block: [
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
	MAP_SINNOH_ROUTE212_SOUTH: { tiles: fill(99, 5, 102, 7, GRASS) },

	// SHAYMIN's island. SEABREAK PATH runs all the way from FLOWER PARADISE to the edge of ROUTE 224 and stops at open
	// sea: once the stone tablet there has its message of thanks, the path reaches the shore, and a stair the cliff.
	MAP_SINNOH_ROUTE224: { when: [{ flag: 'FLAG_SN_ROUTE224_TABLET', tiles: [
		...fill(44, 0, 44, 4, 0x1192), ...fill(45, 0, 49, 4, GRASS), ...fill(50, 0, 50, 4, 0x1190),
		...fill(46, 5, 46, 6, 0x00AF), ...fill(47, 5, 48, 6, 0x00CF),
	] }] },
	MAP_SINNOH_FLOWER_PARADISE: { add: [{
		local_id: 'LOCALID_SN_SHAYMIN_PARADISE', graphics_id: 'OBJ_EVENT_GFX_SINNOH_MON_SHAYMIN', x: 15, y: 14, elevation: 3,
		movement_type: 'MOVEMENT_TYPE_FACE_DOWN', movement_range_x: 0, movement_range_y: 0, trainer_type: 'TRAINER_TYPE_NONE',
		trainer_sight_or_berry_tree_id: '0', script: 'FlowerParadise_EventScript_Shaymin', flag: 'FLAG_SN_DONE_SHAYMIN',
	}] },
};

const step = (dir, n) => Array.from({ length: n }, () => ({ dir, mode: 'fast' }));
// the scripts and words those corrections need, laid over the map's own (sinnoh_lost.js)
const LAKES = ['TRAINER_SINNOH_BENJAMIN_3', 'TRAINER_SINNOH_BENJAMIN_4'];   // SATURN at LAKE VALOR, MARS at LAKE VERITY
export const SINNOH_FIX_SCRIPTS = {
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
	SinnohAcuityLakefront: { AcuityLakefront_Text_SNBarryMine: '{RIVAL}: Hey, {PLAYER}! Wrong lake!\nLAKE ACUITY is mine! You take LAKE VALOR,\nand see how the PROF. is at LAKE VERITY.\nNobody gets up these rocks before that!' },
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
	for (const [i, [x, y]] of Object.entries(fix.warps || {})) { const w = map.warp_events?.[i]; if (w) { w.x = x; w.y = y; } }
	for (const [fx, fy, x, y, move] of fix.objects || []) { const o = (map.object_events || []).find(e => +e.x === fx && +e.y === fy); if (o) { o.x = x; o.y = y; if (move) o.movement_type = move; } }
	for (const [x, y, item] of fix.items || []) { const o = (map.object_events || []).find(e => +e.x === x && +e.y === y); if (o) o.trainer_sight_or_berry_tree_id = item; }
	for (const o of fix.add || []) { map.object_events ||= []; if (!map.object_events.some(e => e.local_id === o.local_id)) map.object_events.push({ ...o }); }
	(fix.tiles || []).forEach(put);
	for (const [x, y] of fix.block || []) if (layout.map[y]?.[x] != null) layout.map[y][x] |= ROCK;
	for (const [x, y, v, value, script] of fix.coords || []) { map.coord_events ||= []; if (!map.coord_events.some(c => +c.x === x && +c.y === y && c.var === v && +c.var_value === value)) map.coord_events.push({ type: 'trigger', x, y, elevation: 3, var: v, var_value: String(value), script }); }
	map.climb = fix.climb || null;
	const cells = (fix.when || []).flatMap(w => w.tiles);
	if (cells.length && !was.has(layout)) was.set(layout, cells.map(([x, y]) => [x, y, layout.map[y][x]]));
	(was.get(layout) || []).forEach(put);
	for (const w of fix.when || []) if (flagSet(w.flag)) w.tiles.forEach(put);
}
// the `when` cells due on the map you are standing on (a flag was just set there)
export const sinnohCellsNow = (id, flagSet) => (SINNOH_MAP_FIX[id]?.when || []).filter(w => flagSet(w.flag)).flatMap(w => w.tiles);
