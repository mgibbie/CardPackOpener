// flatlands/js/move.js — Flatlands' own controller: generous and floaty (Plans/FLATLANDS_PLAN.md section 7).
//
// Whole numbers only (site/plat/fixed.js): positions and speeds are subpixels (256 to the pixel), one call is one
// tick (60 a second). The same inputs always move the body the same way.
//
// The body is a box 12 x 28 px (it walks through a gap 2 tiles high). (p.x, p.y) is its top-left corner.
//
// What it does: run with a soft start and stop; a tall jump you steer in the air, cut short by letting go; coyote time
// and a jump buffer; SLOPES and half blocks walked up and down without a jump; a STEP of one tile walked over; boards
// stood on from above and dropped through with Down; ropes and vines climbed; water swum in; ice that barely grips.
// The numbers are M below; overworld/tests/flatlands_move_test.mjs measures what they add up to.
import { SUB, fdiv, approach, sign } from '../../site/plat/fixed.js';
import { T, FULL, KINDS, WATER, HONEYSAP, isSolid, isClimb, isPlatform, shapeOf, topAt, liquidKind, liquidLevel } from './tiles.js';

const TS = T * SUB;   // a tile, in subpixels
export const M = Object.freeze({
	W: 12 * SUB, H: 28 * SUB,
	RUN: 500, ACC: 30, DEC: 40, ACC_AIR: 26, DEC_AIR: 8,   // top speed (about 7 tiles a second); speed gained / lost per tick
	JUMP: 1180, GRAV_UP: 34, GRAV_DOWN: 48, FALL_MAX: 1800,
	CUT: 300, MIN_HOLD: 4,       // letting go of Jump while rising cuts the rise to CUT, from the 4th tick on
	COYOTE: 8, BUFFER: 8,        // ticks after a ledge a jump still works; ticks before landing a press is remembered
	STEP: 16, SNAP: 6,           // px: a rise walked up without a jump (a tile); a drop the feet follow down (a slope)
	CLIMB: 300, CLIMB_SIDE: 150, REGRAB: 14,
	SWIM: 250, STROKE: 560, SINK: 300, SINK_G: 16, SAP: 2,   // in water; honeysap halves it all again
	ICE: 6,                      // on ice the feet gain and lose speed this many times slower
	DROP: 10,                    // ticks a Down press ignores boards
	// what accessories add (they stack: env.gear says which are worn)
	SWIFT: [5, 4], SPRING: [23, 20],     // swift boots: run x 5/4; spring anklet: jump x 23/20
	AIR_JUMP: [9, 10],                   // cloud in a jar: one more jump in the air, 9/10 of a jump
	WINGS: 55, WING_LIFT: 70, WING_TOP: 430,   // gilded wings: ticks of flight (back on the ground), the lift a tick, the fastest climb
	FLOAT: 180,                          // floaty cape: Jump held while falling caps the fall at this
	DASH: 1400, DASH_T: 10, DASH_CD: 50, TAP: 14,   // dash boots: the same way twice within 14 ticks
});

/** A new body standing with its feet on the floor of tile (tx, ty) (ty = the tile the feet are in). */
export function makePlayer(tx, ty) {
	return {
		x: tx * TS + ((TS - M.W) >> 1), y: (ty + 1) * TS - M.H, vx: 0, vy: 0, face: 1,
		mode: 'air',     // 'ground' | 'air' | 'climb'
		coyote: 0, buffer: 0, rise: 0,   // rise: ticks since this jump began (0 = not in a jump's rise)
		regrab: 0, drop: 0,
		swim: 0,         // in liquid this tick (its kind)
		lift: 0,         // subpixels a step or a slope raised the feet this tick (drawing eases it; nothing in the rules reads it)
		top: (ty + 1) * TS,   // the highest the feet have been since they last had support (a long fall is measured from it)
		fell: 0,         // on the tick the feet land: how far they fell, in subpixels (else 0)
		jumps: 0,        // air jumps made since the feet last had support
		fuel: 0,         // gilded wings: ticks of flight left (filled when the feet have support)
		dashT: 0, dashCd: 0, tapDir: 0, tapT: 0,   // a dash's ticks left, ticks until the next, the last way tapped and how long ago
	};
}

/**
 * Does the box (x, y, w, h), in subpixels, overlap something solid? A cut block (a slope, a half) is solid from its
 * line down, so the box overlaps it when its bottom edge is below that line somewhere over the box's width.
 */
export function boxHits(g, x, y, w, h) {
	const x0 = fdiv(x, TS), x1 = fdiv(x + w - 1, TS), y0 = fdiv(y, TS), y1 = fdiv(y + h - 1, TS), bottom = y + h;
	for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
		const c = g.get(tx, ty);
		if (!isSolid(c)) continue;
		if (shapeOf(c) === FULL) return true;
		const lx0 = Math.max(0, fdiv(x, SUB) - tx * T), lx1 = Math.min(T - 1, fdiv(x + w - 1, SUB) - tx * T);
		if (bottom > (ty * T + Math.min(topAt(c, lx0), topAt(c, lx1))) * SUB) return true;
	}
	return false;
}
/** Boards right under a box whose bottom edge is exactly on a tile's top. */
function boardsUnder(g, x, bottom, w) {
	if (bottom % TS) return false;
	const x0 = fdiv(x, TS), x1 = fdiv(x + w - 1, TS), ty = fdiv(bottom, TS);
	for (let tx = x0; tx <= x1; tx++) if (isPlatform(g.get(tx, ty))) return true;
	return false;
}
/** Is the body standing on something? */
export const grounded = (p, g) => p.mode !== 'climb' && p.vy >= 0 && (boxHits(g, p.x, p.y + SUB, M.W, M.H) || (p.drop === 0 && boardsUnder(g, p.x, p.y + M.H, M.W)));
const centreTile = (p) => ({ x: fdiv(p.x + (M.W >> 1), TS), y: fdiv(p.y + (M.H >> 1), TS) });
const climbAt = (p, g) => { const c = centreTile(p); return isClimb(g.get(c.x, c.y)) || isClimb(g.get(c.x, fdiv(p.y + M.H - SUB, TS))); };

/** Sideways. On the ground a rise of up to a tile is walked up (a slope a pixel at a time, a step all at once). */
function moveX(p, g, canStep) {
	if (!p.vx) return;
	const nx = p.x + p.vx;
	if (!boxHits(g, nx, p.y, M.W, M.H)) { p.x = nx; return; }
	if (canStep) {
		for (let up = SUB; up <= M.STEP * SUB; up += SUB) if (!boxHits(g, nx, p.y - up, M.W, M.H)) {
			if (boxHits(g, p.x, p.y - up, M.W, M.H)) break;   // (no room over the head to rise here)
			p.x = nx; p.y -= up; p.lift += up; return;
		}
	}
	// up to the wall, a pixel at a time
	const d = sign(p.vx);
	let cx = p.x;
	while (cx !== nx) { const nxt = d > 0 ? Math.min(nx, cx + SUB) : Math.max(nx, cx - SUB); if (boxHits(g, nxt, p.y, M.W, M.H)) break; cx = nxt; }
	p.x = cx; p.vx = 0;
}
/** Up or down. -> true if the feet landed */
function moveY(p, g) {
	if (!p.vy) return false;
	const ny = p.y + p.vy;
	if (!boxHits(g, p.x, ny, M.W, M.H)) {
		if (p.vy > 0 && p.drop === 0) {
			// boards: the feet were on or above their top and would end below it
			const b0 = p.y + M.H, row = fdiv(ny + M.H - 1, TS);
			if (row * TS >= b0) {
				const x0 = fdiv(p.x, TS), x1 = fdiv(p.x + M.W - 1, TS);
				for (let tx = x0; tx <= x1; tx++) if (isPlatform(g.get(tx, row))) { p.y = row * TS - M.H; p.vy = 0; return true; }
			}
		}
		p.y = ny; return false;
	}
	const d = sign(p.vy);
	let cy = p.y;
	while (cy !== ny) { const nxt = d > 0 ? Math.min(ny, cy + SUB) : Math.max(ny, cy - SUB); if (boxHits(g, p.x, nxt, M.W, M.H)) break; cy = nxt; }
	if (d > 0) { const down = -fdiv(-(cy + M.H), SUB) * SUB - M.H; cy = boxHits(g, p.x, down, M.W, M.H) ? fdiv(cy + M.H, SUB) * SUB - M.H : down; }   // (the feet rest on a whole pixel: the ground's)
	p.y = cy; p.vy = 0;
	return d > 0;
}

const NO_GEAR = Object.freeze({});
/**
 * One tick. `held` and `hit` are functions of a button name: held now / pressed on this tick.
 * env: { g: the tile grid, liquid(tx, ty) -> a liquid cell (tiles.js), gear: { swift, spring, jump2, float, dash, wings } what is worn }.
 */
export function stepPlayer(p, env, held, hit) {
	const g = env.g, gear = env.gear || NO_GEAR;
	const RUN = gear.swift ? fdiv(M.RUN * M.SWIFT[0], M.SWIFT[1]) : M.RUN, JUMP = gear.spring ? fdiv(M.JUMP * M.SPRING[0], M.SPRING[1]) : M.JUMP;
	if (p.dashCd > 0) p.dashCd--;
	if (p.tapT > 0) p.tapT--;
	if (p.regrab > 0) p.regrab--;
	if (p.drop > 0) p.drop--;
	if (p.buffer > 0) p.buffer--;
	if (hit('jump')) p.buffer = M.BUFFER;
	p.lift = 0; p.fell = 0;
	const dir = (held('right') ? 1 : 0) - (held('left') ? 1 : 0);
	if (dir) p.face = dir;
	const c = centreTile(p), lq = env.liquid(c.x, c.y), wet = liquidLevel(lq) >= 4 ? liquidKind(lq) : 0;   // (half a tile deep at the body's middle: a film on the floor is walked through)
	p.swim = wet === WATER || wet === HONEYSAP ? wet : 0;
	const slow = p.swim === HONEYSAP ? M.SAP * 2 : p.swim ? 2 : 1;

	// ---- on a rope or a vine
	if (p.mode === 'climb') {
		if (!climbAt(p, g)) p.mode = 'air';
		else if (hit('jump')) { p.mode = 'air'; p.regrab = M.REGRAB; p.buffer = 0; p.vy = held('down') ? 0 : -JUMP; p.rise = held('down') ? 0 : 1; p.vx = dir * RUN; }
		else {
			p.vx = dir * M.CLIMB_SIDE; p.vy = ((held('down') ? 1 : 0) - (held('up') ? 1 : 0)) * M.CLIMB;
			moveX(p, g, false); moveY(p, g);
			p.vy = 0; p.top = p.y + M.H; p.jumps = 0;
			if (grounded(p, g) && held('down')) p.mode = 'ground';
			return;
		}
	} else if ((held('up') || (held('down') && p.mode === 'air')) && p.regrab === 0 && climbAt(p, g)) {
		p.mode = 'climb'; p.vx = 0; p.vy = 0; p.rise = 0;
		return;
	}

	const on = grounded(p, g);
	if (on) { p.coyote = M.COYOTE; p.jumps = 0; } else if (p.coyote > 0) p.coyote--;

	// ---- dash boots: the same way tapped twice. A dash is level and fast, and nothing else happens during it.
	for (const d of [-1, 1]) if (hit(d < 0 ? 'left' : 'right')) {
		if (gear.dash && p.tapDir === d && p.tapT > 0 && p.dashCd === 0 && !p.swim) { p.dashT = M.DASH_T; p.dashCd = M.DASH_CD; p.face = d; }
		p.tapDir = d; p.tapT = M.TAP;
	}
	if (p.dashT > 0) {
		p.dashT--; p.vx = p.face * M.DASH; p.vy = 0; p.rise = 0;
		moveX(p, g, on);
		if (p.vx === 0) p.dashT = 0;   // (a wall ends it)
		if (p.dashT === 0) p.vx = p.face * RUN;
		p.mode = grounded(p, g) ? 'ground' : 'air'; if (p.mode === 'ground') p.top = p.y + M.H;
		return;
	}

	// ---- sideways: a soft start and stop; ice barely grips; the air steers nearly as well as the ground
	{
		const under = on ? g.get(c.x, fdiv(p.y + M.H, TS)) : 0, ice = on && KINDS[under & 255].slip ? M.ICE : 1;
		const acc = Math.max(1, fdiv(on ? M.ACC : M.ACC_AIR, ice * slow)), dec = Math.max(1, fdiv(on ? M.DEC : M.DEC_AIR, ice));
		const want = dir * fdiv(p.swim ? M.SWIM * 2 : RUN, slow);
		p.vx = dir ? approach(p.vx, want, sign(p.vx) === -dir ? acc + dec : acc) : approach(p.vx, 0, dec);
	}
	// ---- boards: Down lets go of them
	if (held('down') && on && boardsUnder(g, p.x, p.y + M.H, M.W) && !boxHits(g, p.x, p.y + SUB, M.W, M.H)) p.drop = M.DROP;

	// ---- up and down
	let jumped = false;
	if (p.swim) {
		if (hit('jump')) { p.vy = -fdiv(M.STROKE, slow); p.buffer = 0; }
		p.vy = Math.min(p.vy + M.SINK_G, fdiv(M.SINK, slow));
		p.rise = 0; p.top = p.y + M.H; p.jumps = 0;
	} else {
		if (p.buffer > 0 && p.coyote > 0) { p.vy = -JUMP; p.rise = 1; p.buffer = 0; p.coyote = 0; jumped = true; }
		// (cloud in a jar: one more jump from the air; a fall is measured from there)
		else if (gear.jump2 && hit('jump') && !on && p.jumps < 1) { p.vy = -fdiv(JUMP * M.AIR_JUMP[0], M.AIR_JUMP[1]); p.rise = 1; p.buffer = 0; p.jumps++; p.top = p.y + M.H; jumped = true; }
		else if (p.rise > 0) { p.rise++; if (p.vy >= 0) p.rise = 0; else if (!held('jump') && p.rise > M.MIN_HOLD && p.vy < -M.CUT) { p.vy = -M.CUT; p.rise = 0; } }
		if (!(on && !jumped && p.vy >= 0)) p.vy = Math.min(p.vy + (p.vy < 0 ? M.GRAV_UP : M.GRAV_DOWN), M.FALL_MAX);
		// (gilded wings: Jump held in the air, once the jump's own rise is spent, lifts you while the wings last; a fall is measured from there)
		if (gear.wings) { if (on) p.fuel = M.WINGS; else if (held('jump') && !jumped && p.rise === 0 && p.fuel > 0) { p.fuel--; p.vy = Math.max(p.vy - M.WING_LIFT - M.GRAV_DOWN, -M.WING_TOP); p.top = p.y + M.H; } }
		// (floaty cape: Jump held as you fall is a slow fall, and a slow fall does no harm)
		if (gear.float && held('jump') && p.vy > M.FLOAT) { p.vy = M.FLOAT; p.top = p.y + M.H; }
	}

	moveX(p, g, on && !jumped && p.vy >= 0);
	// (down a slope or off a low lip: the feet follow the ground)
	if (on && !jumped && p.vy >= 0 && !p.swim && p.drop === 0 && !boxHits(g, p.x, p.y + SUB, M.W, M.H) && !boardsUnder(g, p.x, p.y + M.H, M.W)) {
		for (let d = 2; d <= M.SNAP + 1; d++) if (boxHits(g, p.x, p.y + d * SUB, M.W, M.H)) { p.y += (d - 1) * SUB; p.lift -= (d - 1) * SUB; break; }
	}
	const landed = moveY(p, g);
	const now = grounded(p, g);
	if (now) {
		if (p.mode === 'air' && (landed || p.vy >= 0)) p.fell = Math.max(0, p.y + M.H - p.top);
		p.mode = 'ground'; p.top = p.y + M.H; if (p.vy > 0) p.vy = 0;
	} else {
		p.mode = 'air';
		if (p.y + M.H < p.top) p.top = p.y + M.H;
	}
}
