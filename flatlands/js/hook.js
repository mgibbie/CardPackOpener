// flatlands/js/hook.js — the grappling hook. (Plans/FLATLANDS_PLAN.md section 4: "one hook slot. You can fire at any
// solid tile within range and reel in.")
//
// With a hook worn, the Hook button throws it at the cursor. It flies straight, up to its range. If it meets rock it
// bites, and the body is reeled to it: no falling on the way, and it hangs there when it arrives. Jump lets go with a
// leap (and the air jump is fresh again); Hook throws it anew; the rock gone, it lets go.
// Whole numbers only.
import { fdiv, isqrt, sign } from '../../site/plat/fixed.js';
import { T, isSolid } from './tiles.js';
import { M, boxHits } from './move.js';
import { ITEMS } from './items.js';

const TS = T * 256, SUB = 256;
export const H = Object.freeze({ FLY: 4096, REEL: 2300, NEAR: 10 * SUB, LEAP: 1000 });   // subpixels a tick: the hook's flight, the reel; how near "arrived" is; the leap on letting go
export const newHook = () => ({ st: 0, x: 0, y: 0, vx: 0, vy: 0, t: 0, tx: 0, ty: 0 });   // st: 0 put away, 1 flying, 2 bitten

/** The hook worn (its item), or null. */
export const hookWorn = (s) => { const st = s.equip[8]; return st ? ITEMS[st.k] : null; };

/**
 * The hook's tick, before the body's. -> true while the body hangs on it (the body's own step is skipped)
 * gear: what is worn (engine.js gearOf) — letting go refreshes the air jump.
 */
export function stepHook(s, held, hit) {
	const h = s.hook, p = s.p, it = hookWorn(s);
	if (!it) { h.st = 0; return false; }
	const cx = p.x + (M.W >> 1), cy = p.y + (M.H >> 1);
	if (hit('hook')) {
		// thrown at the cursor (straight ahead and up if the cursor is on the body)
		let dx = s.aim.x, dy = s.aim.y;
		if (!dx && !dy) { dx = p.face * 50; dy = -70; }
		const len = Math.max(1, isqrt(dx * dx + dy * dy));
		h.st = 1; h.x = cx; h.y = cy; h.vx = fdiv(dx * H.FLY, len); h.vy = fdiv(dy * H.FLY, len); h.t = fdiv(it.range * TS, H.FLY) + 1;
	}
	if (h.st === 1) {
		for (let i = 0; i < 4 && h.st === 1; i++) {   // (a quarter of the way at a time: it does not skip a tile)
			const nx = h.x + (h.vx >> 2), ny = h.y + (h.vy >> 2), tx = fdiv(nx, TS), ty = fdiv(ny, TS);
			if (!s.tiles.inb(tx, ty)) { h.st = 0; break; }
			if (isSolid(s.tiles.get(tx, ty))) { h.st = 2; h.tx = tx; h.ty = ty; break; }   // it bites: the hook stays just outside the rock
			h.x = nx; h.y = ny;
		}
		if (h.st === 1 && --h.t <= 0) h.st = 0;
	}
	if (h.st !== 2) return false;
	if (!isSolid(s.tiles.get(h.tx, h.ty))) { h.st = 0; return false; }   // the rock is gone
	if (hit('jump')) {   // let go, with a leap
		h.st = 0; p.vy = -H.LEAP; p.rise = 0; p.mode = 'air'; p.jumps = 0; p.top = p.y + M.H; p.buffer = 0;
		return true;   // (this press was the letting go: the body's own step, and its air jump, start on the next tick)
	}
	// reeled in: towards the hook, a step sideways and a step up or down, stopping at rock
	const dx = h.x - cx, dy = h.y - cy, dist = isqrt(dx * dx + dy * dy);
	p.vx = 0; p.vy = 0; p.mode = 'air'; p.rise = 0; p.coyote = 0; p.top = p.y + M.H; p.fell = 0; p.lift = 0;
	if (dx) p.face = sign(dx);
	if (dist > H.NEAR) {
		const step = Math.min(H.REEL, dist - H.NEAR + SUB), mx = fdiv(dx * step, dist), my = fdiv(dy * step, dist);
		if (mx && !boxHits(s.tiles, p.x + mx, p.y, M.W, M.H)) p.x += mx;
		if (my && !boxHits(s.tiles, p.x, p.y + my, M.W, M.H)) p.y += my;
	}
	return true;
}
