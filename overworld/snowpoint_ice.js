// snowpoint_ice.js — Snowpoint Gym's ice floor (SINNOH's gym 7; the source's field_tasks.c
// SootopolisGymIcePerStepCallback, whose step commands never came through the import).
//
// Three rooms of THIN ice (MB_THIN_ICE) lie between the door and CANDICE, each closed by an icy stair. Step on a
// square and it CRACKS; step on a cracked one and it BREAKS and drops you to the floor below, to start again.
// VAR_SINNOH_ICE_STEP_COUNT counts the squares you have cracked: when a room's every square is (8, 28 and 67 with
// the count starting at 1), the map's own ON_FRAME script opens the next stair. So each room is one path that
// touches every square once.
//
// The world keeps a map's edited tiles after you leave it, so the ON_LOAD special lays the whole floor back first.
export const MB_THIN_ICE = 0x26, MB_CRACKED_ICE = 0x27, MB_ICY_STAIRS = 0x47;
export const METATILE_CRACKED = 0x20E, METATILE_HOLE = 0x206, METATILE_STAIRS_SHUT = 0x20F;
export const STEP_COUNT = 'VAR_SINNOH_ICE_STEP_COUNT';
const GYM_1F = 'SinnohSnowpointCity_Gym_1F', GYM = new Set([GYM_1F, 'SinnohSnowpointCity_Gym_B1F']);
export const FLOOR_BELOW = 'MAP_SINNOH_SNOWPOINT_CITY_GYM_B1F';
// the three rooms' ice, as the layout has it: rows of tiles from x (0x20D plain, 0x215 in the wall's shadow)
export const STAIRS = [[8, 4], [8, 5], [8, 10], [8, 11], [8, 15], [8, 16]];
let floor = null;   // [[x, y, tile]…], read from the layout the first time the gym loads, before any square is touched

const idAt = (world, x, y) => { const row = world.current?.layout?.map?.[y]; return row ? (row[x] ?? 0) & 0x3FF : 0; };

/** The map's ON_LOAD special (SetSootopolisGymCrackedIceMetatiles): every square whole, every stair shut. */
export function laySnowpointIce(world) {
	if (world.current?.name !== GYM_1F) return;
	if (!floor) {
		floor = [];
		const { width, height } = world.current.layout;
		for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (world.behaviorAt(x, y) === MB_THIN_ICE) floor.push([x, y, idAt(world, x, y)]);
	}
	for (const [x, y, t] of floor) world.setMetatile(x, y, t, false);
	for (const [x, y] of STAIRS) world.setMetatile(x, y, METATILE_STAIRS_SHUT, false);
}

/** After each finished step. 'crack', 'break' (the caller drops you through) or null. */
export function snowpointIceStep(world, x, y, story) {
	if (world.current?.name !== GYM_1F) return null;
	const b = world.behaviorAt(x, y);
	if (b === MB_THIN_ICE) {
		story.setVar(STEP_COUNT, (story.getVar(STEP_COUNT) | 0) + 1);
		world.setMetatile(x, y, METATILE_CRACKED, false);
		return 'crack';
	}
	if (b === MB_CRACKED_ICE) { world.setMetatile(x, y, METATILE_HOLE, false); return 'break'; }
	return null;
}

/** An icy stair is too slippery to climb until it opens; down is always possible. */
export const icyStairShut = (world, x, y, dir) => dir === 'up' && GYM.has(world.current?.name) && world.behaviorAt(x, y) === MB_ICY_STAIRS;
