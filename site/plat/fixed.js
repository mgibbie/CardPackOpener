// site/plat/fixed.js — integer subpixel math for the platformers (Descent, Flatlands).
//
// A position or speed is a whole number of SUBPIXELS: 1 px = 256 sub (SHIFT 8). Everything a game's step() does to
// one is integer math, so the same seed and the same inputs give the same state on every browser: replays,
// spectating and exact resume all rest on that (Plans/DESCENT_PLAN.md section 9, FLATLANDS_PLAN.md section 7).
//
// The rules for engine code:
//   - never Math.sin / cos / sqrt / pow / random, never a fraction literal: use sin() / cos() / isqrt() / mul() here
//     and the streams in rng.js;
//   - divide with fdiv() (it floors, also below zero; `/` makes a fraction and `| 0` rounds towards zero);
//   - products that can pass 2^31 go through mul() / muldiv() (exact up to 2^53).
// Drawing code may use floats freely: it never feeds back into the state.
export const SHIFT = 8;
export const SUB = 1 << SHIFT;   // subpixels in a pixel

/** Pixels -> subpixels. */
export const sub = (px) => px * SUB;
/** Subpixels -> the pixel it is in (floors, also below zero). */
export const px = (s) => s >> SHIFT;
/** Subpixels -> the tile it is in, for tiles of `tilePx` pixels. */
export const tileOf = (s, tilePx) => fdiv(s, tilePx * SUB);

/** Floored division of whole numbers (the remainder takes the divisor's sign). */
export const fdiv = (a, b) => Math.floor(a / b);
/** The remainder that goes with fdiv(): always 0 .. b-1 for b > 0. */
export const fmod = (a, b) => a - b * Math.floor(a / b);
/** a * b where one of them is a fixed-point factor (256 = x1): floors. */
export const mul = (a, b) => Math.floor(a * b / SUB);
/** a * n / d, floored. */
export const muldiv = (a, n, d) => Math.floor(a * n / d);

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const sign = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);
export const abs = (v) => (v < 0 ? -v : v);
/** Move v towards target by at most step (step >= 0); never overshoots. */
export const approach = (v, target, step) => (v < target ? (v + step > target ? target : v + step) : (v - step < target ? target : v - step));

/** The whole square root of a whole number >= 0 (floors). Exact for n < 2^52. */
export function isqrt(n) {
	if (n < 2) return n < 0 ? 0 : n;
	let x = Math.floor(Math.sqrt(n));   // a guess only: the two loops below make it exact whatever the engine's sqrt rounds to
	while (x * x > n) x--;
	while ((x + 1) * (x + 1) <= n) x++;
	return x;
}
/** The length of (dx, dy), floored. */
export const len = (dx, dy) => isqrt(dx * dx + dy * dy);

// Angles are whole steps, 256 to the full turn (0 = right, 64 = down the screen, as y grows downwards).
// The quarter wave is a literal table, so no browser's Math.sin can ever disagree with another's.
export const TURN = 256;
const QUARTER = [0, 6, 13, 19, 25, 31, 38, 44, 50, 56, 62, 68, 74, 80, 86, 92, 98, 104, 109, 115, 121, 126, 132, 137, 142, 147, 152, 157, 162, 167, 172, 177, 181, 185, 190, 194, 198, 202, 206, 209, 213, 216, 220, 223, 226, 229, 231, 234, 237, 239, 241, 243, 245, 247, 248, 250, 251, 252, 253, 254, 255, 255, 256, 256, 256];
/** sin of an angle in 1/256 turns, as a fixed-point factor (-256 .. 256). */
export function sin(a) {
	a &= 255;
	return a <= 64 ? QUARTER[a] : a <= 128 ? QUARTER[128 - a] : a <= 192 ? -QUARTER[a - 128] : -QUARTER[256 - a];
}
export const cos = (a) => sin(a + 64);

/** True for a value an engine may keep: a whole number that a double holds exactly. (For tests and asserts.) */
export const isWhole = (v) => Number.isSafeInteger(v);
