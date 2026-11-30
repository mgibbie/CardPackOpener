// descent/js/tiles.js — Descent's terrain: what a cell of the level grid can be. (Plans/DESCENT_PLAN.md)
// Doors, creatures and items are not tiles: they live in the level's own lists.
export const T = 16;            // a tile, in pixels

export const EMPTY = 0;
export const ROCK = 1;          // solid; a bomb can break it (stage 2)
export const BORDER = 2;        // solid; the level's edge, nothing breaks it
export const LADDER = 3;        // climbable; its top tile is a floor you can stand on
export const VINE = 4;          // climbable like a ladder (it burns, stage 2)
export const PLATFORM = 5;      // a floor from above only: jump up through it, Down + Jump drops through

export const isSolid = (v) => v === ROCK || v === BORDER;
export const isClimb = (v) => v === LADDER || v === VINE;

/** A floor only from above at (tx, ty): a platform, or the top tile of a ladder or vine. */
export const isLedge = (g, tx, ty) => {
	const v = g.get(tx, ty);
	if (v === PLATFORM) return true;
	if (!isClimb(v)) return false;
	const up = g.get(tx, ty - 1);
	return !isClimb(up) && !isSolid(up);
};
