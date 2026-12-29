// bike_ground.js — ground only a BIKE gets over: the rails (a plank's width of bridge, end to end or tile by tile) and the
// bumpy slopes of HOENN (bike.c GetBikeCollisionAt / CheckAcroBikeCollision). On the GBA it takes the ACRO BIKE;
// here every bike is one and the same. Until 2026-12-28 all of it was plain floor, so anyone strolled over.
//
//   a rail runs one way: you ride along it, and turn off it only at its ends
//   a rail of one tile (a post) is hopped onto and off from the side as well: that is how you cross a row of them
//   a bumpy slope is hopped up and down
//   (SINNOH's fan-made source lays rails too, but turns them corners no bike could follow: there they stay plain floor)
//   on foot you step onto none of it. One who stands on it already (a save, a scene) may walk off, any way there is floor.
const BUMPY = 0xD1, POST_V = 0xD3, POST_H = 0xD4, RAIL_V = 0xD5, RAIL_H = 0xD6;
const upright = b => b === POST_V || b === RAIL_V, level = b => b === POST_H || b === RAIL_H, post = b => b === POST_V || b === POST_H;

/** What kind of bike ground lies here: 'rail', 'slope' or null. (0xD1 is CYCLING ROAD's hill in FRLG's numbering, and CRYSTAL's maps use that one.) */
export function bikeGround(world, x, y) {
	if (world.current?.layout?.game !== 'emerald' || world.asBefore?.()) return null;
	const b = world.behaviorAt(x, y);
	return b === BUMPY ? 'slope' : b >= POST_V && b <= RAIL_H ? 'rail' : null;
}
/** The step from (x, y) one tile (dx, dy): 'foot' (it takes a bike), 'across' (a rail does not go that way), 'hop', or null: a step like any other. */
export function bikeStep(world, x, y, dx, dy, biking) {
	const from = bikeGround(world, x, y), to = bikeGround(world, x + dx, y + dy);
	if (!from && !to) return null;
	if (!biking) return to && !from ? 'foot' : null;
	const a = from === 'rail' ? world.behaviorAt(x, y) : 0, b = to === 'rail' ? world.behaviorAt(x + dx, y + dy) : 0;
	const across = c => dx ? upright(c) : level(c);
	if (across(a) || across(b)) return post(a) || post(b) ? 'hop' : 'across';
	return from === 'slope' || to === 'slope' ? 'hop' : null;
}
