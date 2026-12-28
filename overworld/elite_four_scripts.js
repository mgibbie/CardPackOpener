// elite_four_scripts.js — Emerald's shared Elite Four scripts (data/scripts/elite_four.inc): the way on opens when the
// member is beaten.
//
// Every room of HOENN's and SINNOH's Elite Four calls them, and no map file holds them, so they were never ported: the
// calls did nothing, no tile was ever edited, and the door at the back of each room was a doorway like any other. You could
// walk past all four and only fight the CHAMPION (2026-12-27, the walk through SINNOH). The door is now a wall until the
// win: these edit it, and tools/gen_locked_warps.mjs lists its cell from them, so World.isPassable honours the live tile.
//
// NOT here: WalkInCloseDoor and CloseDoor, which shut the entry behind you. FLY works inside these rooms, and the port has
// no walk-in past a shut entry for EMERALD's rooms (ow_story.js ZERO_IS_START_VARS): coming back in would strand you.
// ResetAdvanceToNextRoom leaves its entry half out for the same reason.
const R = 'METATILE_EliteFour_RightSpotlightOff', L = 'METATILE_EliteFour_LeftSpotlightOff';
const set = (x, y, tile, impassable) => ({ op: 'setmetatile', x, y, tile, impassable });
const OPEN = [
	set(6, 1, 'METATILE_EliteFour_OpenDoor_Frame', 'FALSE'), set(6, 2, 'METATILE_EliteFour_OpenDoor_Opening', 'FALSE'),
	...[[0, R], [1, L], [2, R], [3, L], [4, R], [8, L], [9, R], [10, L], [11, R], [12, L]].map(([x, t]) => set(x, 2, t, 'TRUE')),
];
export const ELITE_FOUR_SCRIPTS = {
	/** beaten just now */
	PokemonLeague_EliteFour_SetAdvanceToNextRoomMetatiles: [{ op: 'wait', frames: 32 }, ...OPEN, { op: 'special', name: 'DrawWholeMapView' }, { op: 'return' }],
	/** back in a room whose member is beaten already */
	PokemonLeague_EliteFour_EventScript_ResetAdvanceToNextRoom: [...OPEN, { op: 'return' }],
};
/** HOENN's four: they fight on the plain trainer path (their class is in the roster), which never runs the rest of their
 *  script. `<room>_Defeated` is that rest: the flag, the door, their line. null = `script` is not one of them. */
export const hoennEliteAfter = script => {
	const m = /^(EverGrandeCity_(Sidney|Phoebe|Glacia|Drake)sRoom)_EventScript_\2$/.exec(script || '');
	return m && { label: `${m[1]}_EventScript_Defeated`, flag: `FLAG_DEFEATED_ELITE_4_${m[2].toUpperCase()}` };
};
