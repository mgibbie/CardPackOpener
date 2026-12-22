// descent/js/tiles.js — Descent's terrain: what a cell of the level grid can be. (Plans/DESCENT_PLAN.md)
// Doors, creatures and items are not tiles: they live in the level's own lists.
export const T = 16;            // a tile, in pixels

export const EMPTY = 0;
export const ROCK = 1;          // solid; a bomb can break it (stage 2)
export const BORDER = 2;        // solid; the level's edge, nothing breaks it
export const LADDER = 3;        // climbable; its top tile is a floor you can stand on. Wood: it burns
export const VINE = 4;          // climbable; hangs from rock. It burns, and falls when what holds it is gone
export const PLATFORM = 5;      // a floor from above only: jump up through it, Down + Jump drops through. Wood: it burns
export const ROPE = 6;          // climbable; thrown by the adventurer, hangs from where it caught. It burns
export const SPIKES = 7;        // on a floor, not solid: LANDING on them kills (walking into them does not)
export const ARROW_L = 8;       // a wall block with a face: it shoots one arrow along its row (to the left / to the right)
export const ARROW_R = 9;
export const CRUMBLE = 10;      // a ledge that shakes for 0.4 s when stood on, then falls away
export const GOLD = 11;         // rock with a vein of gold in it: a bomb breaks the gold out
export const VENT = 12;         // a flame vent (the Ember Forge): solid; fire comes out of its top, on and off (forge.js)
export const PRESS = 13;        // a press (the Ember Forge): solid, in a roof; it slams down to the floor, on and off
export const LASER = 17;        // a laser emitter in a rock wall (the Crystal Mines, rules 24): solid; it fires a beam on a clock (mines.js)
export const MIRROR_UP = 18;    // a crystal mirror '/' (rules 24): you walk through it; it turns a beam 90 degrees; a bomb breaks it
export const MIRROR_DN = 19;    // a crystal mirror '\'
export const BELT_L = 20;       // a conveyor belt (the Clockwork Depths, rules 27): solid floor that carries you left (works.js); a bomb breaks it
export const BELT_R = 21;       // a conveyor belt that carries you right
export const GATE = 22;         // a clock gate, shut (rules 27): solid iron; nothing breaks it; it opens on its clock (works.js)
export const GATE_OPEN = 23;    // a clock gate, open: you pass under it
export const ICE = 16;          // ice (the Frost Deeps, rules 21): solid floor that slides (move.js); a bomb breaks it, a lid over water breaks under a hard landing (frost.js)
export const CAP = 15;          // a bounce cap (the Fungal Hollows, rules 16): solid; landing on it springs you up (move.js)
export const SLAB = 14;         // a slab (the Vaults): solid, in a roof; it shakes when a body passes under it, then falls (traps.js)

export const isSolid = (v) => v === ROCK || v === BORDER || v === ARROW_L || v === ARROW_R || v === CRUMBLE || v === GOLD || v === VENT || v === PRESS || v === SLAB || v === CAP || v === ICE || v === LASER || v === BELT_L || v === BELT_R || v === GATE;
/** A bomb breaks it. */
export const isBreakable = (v) => v === ROCK || v === ARROW_L || v === ARROW_R || v === CRUMBLE || v === SPIKES || v === GOLD || v === VENT || v === PRESS || v === SLAB || v === CAP || v === ICE || v === LASER || v === MIRROR_UP || v === MIRROR_DN || v === BELT_L || v === BELT_R;
export const isClimb = (v) => v === LADDER || v === VINE || v === ROPE;
export const isBurnable = (v) => v === LADDER || v === VINE || v === PLATFORM || v === ROPE;
/** Hangs from the tile above it: gone when that is gone. */
export const isHanging = (v) => v === VINE || v === ROPE;

/** A floor only from above at (tx, ty): a platform, or the top tile of a ladder. (A vine or a rope is nothing to stand on.) */
export const isLedge = (g, tx, ty) => {
	const v = g.get(tx, ty);
	if (v === PLATFORM) return true;
	if (v !== LADDER) return false;
	const up = g.get(tx, ty - 1);
	return !isClimb(up) && !isSolid(up);
};
