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
//   climb   [[x, y]]                 hand-holds in a cliff: ROCK CLIMB goes along the run (items.js, ow_fieldmoves.js)
//   when    [{ flag, tiles }]        cells that change once a story flag is set
const run = (x0, y0, x1, y1) => { const out = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push([x, y]); return out; };
const fill = (x0, y0, x1, y1, v) => run(x0, y0, x1, y1).map(([x, y]) => [x, y, v]);
const GRASS = 0x3001;
const temple = { warps: { 0: [14, 3], 1: [4, 3] } };   // up on the right, down on the left, as B1F has them

export const SINNOH_MAP_FIX = {
	// SNOWPOINT TEMPLE below B1F: every stair was entered two tiles from where it is drawn, inside the wall
	MAP_SINNOH_SNOWPOINT_TEMPLE_B2F: temple,
	MAP_SINNOH_SNOWPOINT_TEMPLE_B3F: temple,
	MAP_SINNOH_SNOWPOINT_TEMPLE_B4F: temple,
	MAP_SINNOH_SNOWPOINT_TEMPLE_B5F: { warps: { 0: [9, 3] }, objects: [[10, 12, 12, 13]] },   // REGIGIGAS stood on a pillar of its own ring

	// THE CLIFFS: a house or a clearing on a ledge with no stair
	MAP_SINNOH_ROUTE210_NORTH: { climb: [[74, 14], [84, 7], ...run(21, 23, 28, 23)] },
	MAP_SINNOH_ROUTE213: { climb: [[75, 11], [78, 6], [78, 7]], tiles: [[76, 11, GRASS], [78, 8, GRASS]] },
	MAP_SINNOH_ROUTE216: { climb: [[57, 18], [78, 19]] },
	MAP_SINNOH_ROUTE225: { climb: [[6, 81]] },
	MAP_SINNOH_LAKE_VALOR_DRAINED: { climb: [[41, 35], [42, 35]] },
	MAP_SINNOH_STARK_MOUNTAIN_ROOM2_WEST: { climb: run(37, 33, 37, 37) },
	MAP_SINNOH_STARK_MOUNTAIN_ROOM2_EAST: { climb: run(21, 29, 21, 36) },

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
export const SINNOH_FIX_SCRIPTS = {
	// The source has SHAYMIN stand on ROUTE 224 for ever while OAK asks where it went. It goes now, and waits on its island.
	SinnohRoute224: {
		Route224_EventScript_SNVis_SHAYMIN: [{ op: 'setflag', flag: 'FLAG_SN_HIDE_SHAYMIN' }, { op: 'return' }],
		Route224_EventScript_SNOak: scr => (scr || []).flatMap(o => o.op === 'setflag' && o.flag === 'FLAG_SN_ROUTE224_TABLET' ? [o, { op: 'special', name: 'SinnohMapChanged' }]
			: o.op === 'showobj' && o.who === 'LOCALID_SN_SHAYMIN' ? [o, { op: 'wait', frames: 40 }, { op: 'move', who: 'LOCALID_SN_SHAYMIN', movement: 'SnShayminLeaves', steps: step('right', 9) }, { op: 'waitmove' },
				{ op: 'hideobj', who: 'LOCALID_SN_SHAYMIN' }, { op: 'setflag', flag: 'FLAG_SN_HIDE_SHAYMIN' }]
			: o.op === 'hideobj' && o.who === 'LOCALID_SN_R224_OAK' ? [o, { op: 'msg', text: 'Route224_Text_SeabreakPath' }, { op: 'closemsg' }] : [o]),
	},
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
	SinnohRoute224: { Route224_Text_SeabreakPath: 'To the north, a path of grass has\nrisen from the sea!' },
	SinnohFlowerParadise: { FlowerParadise_Text_Shaymin: 'SHAYMIN: Kyuuu!', FlowerParadise_Text_ShayminStays: 'SHAYMIN went back to its flowers.' },
};

const was = new WeakMap();   // layout -> what a `when` cell held before its flag
// lay a map's corrections on it. `flagSet(flag)` answers for the story; without it no `when` cell changes.
export function applySinnohMapFix(map, layout, flagSet = () => false) {
	const fix = SINNOH_MAP_FIX[map?.id];
	if (!fix) return;
	const put = ([x, y, v]) => { const row = layout.map[y]; if (row && row[x] != null) row[x] = v; };
	for (const [i, [x, y]] of Object.entries(fix.warps || {})) { const w = map.warp_events?.[i]; if (w) { w.x = x; w.y = y; } }
	for (const [fx, fy, x, y] of fix.objects || []) { const o = (map.object_events || []).find(e => +e.x === fx && +e.y === fy); if (o) { o.x = x; o.y = y; } }
	for (const o of fix.add || []) { map.object_events ||= []; if (!map.object_events.some(e => e.local_id === o.local_id)) map.object_events.push({ ...o }); }
	(fix.tiles || []).forEach(put);
	map.climb = fix.climb || null;
	const cells = (fix.when || []).flatMap(w => w.tiles);
	if (cells.length && !was.has(layout)) was.set(layout, cells.map(([x, y]) => [x, y, layout.map[y][x]]));
	(was.get(layout) || []).forEach(put);
	for (const w of fix.when || []) if (flagSet(w.flag)) w.tiles.forEach(put);
}
// the `when` cells due on the map you are standing on (a flag was just set there)
export const sinnohCellsNow = (id, flagSet) => (SINNOH_MAP_FIX[id]?.when || []).filter(w => flagSet(w.flag)).flatMap(w => w.tiles);
