// forced_moves.js — ground that moves you: ice, the sea's currents, the arrow tiles that spin you, a slide, a muddy
// slope, CYCLING ROAD's hill (field_player_avatar.c sForcedMovementFuncs, FRLG + Emerald + the SINNOH source; Crystal's
// ice likewise). Until 2026-12-28 every one of them was plain floor or still water in the port.
//
// The GBA's rules, kept:
//   - the ground takes hold once you have MOVED: a save loaded (or a warp taken) onto ice leaves you standing
//   - while it can carry you it does, whatever you press; when it cannot (a wall, a rock, a person), you have control
//   - ice carries you on the way you were going; an arrow tile spins you its way over plain floor, until a stop tile,
//     another arrow or a wall; a current, a slide and a slope have a way of their own
//   - a step onto such ground is no step: no wild POKeMON, no REPEL used up, no egg closer to hatching
const SIDE = ['right', 'left', 'up', 'down'];       // the order every one of the behavior runs is in: E W N S
const FAST = 2, SLOW = 1;                           // PlayerWalkFast / PlayerWalkNormal
const BLOWN = 0x54, STOP = 0x58, WATERFALL = 0x13;

/** The game whose behavior numbers a map uses. A CRYSTAL map's tiles were given FRLG's. */
const gameOf = world => world.current?.layout?.game || 'firered';
/** The HALL OF FAME's floor is "ice" only so that it shines: nobody ever walks there under their own power on the GBA. */
const shines = world => /HallOfFame/.test(world.current?.name || '');

/** Ground of this kind? {kind, dir?, pace, lock?} — `lock`: you keep facing the way you were. */
export function groundAt(world, x, y) {
	const b = world.behaviorAt(x, y), game = gameOf(world), frlg = game === 'firered';
	if (b === (frlg ? 0x23 : 0x20)) return shines(world) ? null : { kind: 'ice', pace: FAST };
	if (b === 0x48) return { kind: 'ice', pace: FAST };                                                    // the TRICK HOUSE's last floor
	if (b >= 0x40 && b <= 0x43) return { kind: 'walk', dir: SIDE[b - 0x40], pace: SLOW };
	if (b >= 0x44 && b <= 0x47) return { kind: 'slide', dir: SIDE[b - 0x44], pace: FAST, lock: true };
	if (b >= 0x50 && b <= 0x53) return { kind: 'current', dir: SIDE[b - 0x50], pace: FAST };
	if (b >= BLOWN && b < STOP && game !== 'emerald') return { kind: 'spin', dir: SIDE[b - BLOWN], pace: FAST };
	if (b === WATERFALL) return { kind: 'current', dir: 'down', pace: FAST };
	if (b === 0xD0 && !frlg) return { kind: 'slope', dir: 'down', pace: FAST, lock: true };
	if ((b === 0xD0 || b === 0xD1) && frlg) return { kind: 'hill', dir: 'down', pace: FAST };
	return null;
}
/** A hole in the floor (MB_FALL_WARP), and SEAFOAM's water beneath two of them (MetatileBehavior_IsSurfableInSeafoamIslands). */
export const isHole = (world, x, y) => gameOf(world) === 'firered' && world.behaviorAt(x, y) === 0x66;
/** Water nobody can SURF out onto (MB_FAST_WATER): SEAFOAM B4F's landing, until the boulders stop the current. */
export const tooFast = (world, x, y) => gameOf(world) === 'firered' && world.behaviorAt(x, y) === 0x11;
/**
 * FallWarpEffect_7: a fall that ends in SEAFOAM's water. The current has you, and the floor's own scene (its ON_FRAME
 * on VAR_TEMP_1) carries you down to B4F and leaves you ashore there, unless the boulders have stopped it.
 */
export function fellInSeafoam(world, player, Story) {
	if (!/^SeafoamIslands_B[34]F$/.test(world.current?.name || '') || !world.isSurfable(player.tx, player.ty)) return;
	player.surfing = true;
	Story.setVar('VAR_TEMP_1', 1);
	Story.setVar('VAR_0x8008', player.tx); Story.setVar('VAR_0x8009', player.ty);   // (getplayerxy, which the transpile leaves out)
}
/** MetatileBehavior_IsForcedMovementTile: arriving here does not count as a step. (CYCLING ROAD's hill does.) */
export const noStepAt = (world, x, y) => { const g = groundAt(world, x, y); return !!g && g.kind !== 'hill'; };

/**
 * Where the ground takes a player standing still now, or null: {dir, pace, lock, spin}. `p.swept` is the hold it has
 * (set by any step, cleared by setTile), `p.spin` the way an arrow last sent you.
 */
export function forcedMove(p, held) {
	const world = p.world;
	if (!world?.current || !p.swept) return null;
	const g = groundAt(world, p.tx, p.ty);
	if (g?.kind === 'spin') { p.spin = g.dir; return { ...g, spin: true, fresh: true }; }
	if (g || world.behaviorAt(p.tx, p.ty) === STOP || world.warpAt?.(p.tx, p.ty)) p.spin = null;
	if (p.spin) return { dir: p.spin, pace: FAST, spin: true };
	if (!g) return null;
	if (g.kind === 'ice') return { ...g, dir: p.facing };
	if (g.kind === 'current') return p.surfing ? g : null;
	if (g.kind === 'slope') return p.biking && held === 'up' ? null : g;                      // a BIKE climbs it, while you keep at it
	if (g.kind === 'hill') return p.biking && !held && !p.brake ? g : null;                   // freewheeling: hold B to stand still
	return g;
}
