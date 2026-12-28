// gym_ice.js — the ice floor of Sootopolis Gym (HOENN's gym 8) and of Snowpoint Gym (SINNOH's gym 7), which are one
// room twice over (the source's field_tasks.c SootopolisGymIcePerStepCallback; its step commands never came through
// the import, so HOENN's floor was plain ground and you walked straight up to JUAN until 2026-12-28).
//
// Three rooms of THIN ice (MB_THIN_ICE) lie between the door and the LEADER, each closed by an icy stair. Step on a
// square and it CRACKS; step on a cracked one and it BREAKS and drops you to the floor below, to start again.
// The gym's own counter counts the squares you have cracked: when a room's every square is (8, 28 and 67 with
// the count starting at 1), the map's own ON_FRAME script opens the next stair. So each room is one path that
// touches every square once.
//
// The world keeps a map's edited tiles after you leave it, so the ON_LOAD special lays the whole floor back first.
export const MB_THIN_ICE = 0x26, MB_CRACKED_ICE = 0x27, MB_ICY_STAIRS = 0x47;
export const METATILE_CRACKED = 0x20E, METATILE_HOLE = 0x206, METATILE_STAIRS_SHUT = 0x20F;
// the floor -> its counter and the map under it (the rooms are the same squares in all three)
export const ICE_GYMS = {
	SootopolisCity_Gym_1F: { count: 'VAR_ICE_STEP_COUNT', below: 'MAP_SOOTOPOLIS_CITY_GYM_B1F' },
	Hoenn2_SootopolisCity_Gym_1F: { count: 'VAR_ICE_STEP_COUNT', below: 'MAP_HOENN2_SOOTOPOLIS_CITY_GYM_B1F' },
	SinnohSnowpointCity_Gym_1F: { count: 'VAR_SINNOH_ICE_STEP_COUNT', below: 'MAP_SINNOH_SNOWPOINT_CITY_GYM_B1F' },
};
export const iceFloorBelow = world => ICE_GYMS[world.current?.name]?.below || null;
export const underIce = world => Object.values(ICE_GYMS).some(g => g.below === world.current?.map?.id);
export const STAIRS = [[8, 4], [8, 5], [8, 10], [8, 11], [8, 15], [8, 16]];
const floors = new Map();   // gym -> [[x, y, tile]…], read from the layout the first time it loads, before any square is touched

const idAt = (world, x, y) => { const row = world.current?.layout?.map?.[y]; return row ? (row[x] ?? 0) & 0x3FF : 0; };

/** The map's ON_LOAD special (SetSootopolisGymCrackedIceMetatiles): every square whole, every stair shut. */
export function layGymIce(world) {
	const gym = world.current?.name;
	if (!ICE_GYMS[gym]) return;
	let floor = floors.get(gym);
	if (!floor) {
		floors.set(gym, floor = []);
		const { width, height } = world.current.layout;
		for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (world.behaviorAt(x, y) === MB_THIN_ICE) floor.push([x, y, idAt(world, x, y)]);
	}
	for (const [x, y, t] of floor) world.setMetatile(x, y, t, false);
	for (const [x, y] of STAIRS) world.setMetatile(x, y, METATILE_STAIRS_SHUT, false);
}

/** After each finished step. 'crack', 'break' (the caller drops you through) or null. */
export function gymIceStep(world, x, y, story) {
	const gym = ICE_GYMS[world.current?.name];
	if (!gym) return null;
	const b = world.behaviorAt(x, y);
	if (b === MB_THIN_ICE) {
		story.setVar(gym.count, (story.getVar(gym.count) | 0) + 1);
		world.setMetatile(x, y, METATILE_CRACKED, false);
		return 'crack';
	}
	if (b === MB_CRACKED_ICE) { world.setMetatile(x, y, METATILE_HOLE, false); return 'break'; }
	return null;
}

/** An icy stair is too slippery to climb until it opens (the floor below's never do); down is always possible. */
export const icyStairShut = (world, x, y, dir) => dir === 'up' && !!(iceFloorBelow(world) || underIce(world)) && world.behaviorAt(x, y) === MB_ICY_STAIRS;
