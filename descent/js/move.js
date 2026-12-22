// descent/js/move.js — Descent's own controller: snappy and weighty (Plans/DESCENT_PLAN.md sections 3 and 9).
//
// Whole numbers only (site/plat/fixed.js): positions and speeds are subpixels (256 to the pixel), one call is one
// tick (60 a second). The same tape of masks always moves the adventurer the same way.
//
// The body is a box: 10 x 22 px standing (taller than a tile, so a 1-tile gap must be crawled), 10 x 10 px crawling.
// (p.x, p.y) is the box's top-left corner.
//
// What it does: run and walk (Run toggles), a variable jump with coyote time and a jump buffer, ledge grab / climb up /
// drop, crawling, ladders and vines, one-way platforms, looking up and down.
// The numbers are M below; overworld/tests/descent_move_test.mjs measures what they add up to:
//   a full jump lifts the feet 36 px: onto a 2-tile step, not a 3-tile one; with a ledge grab, a 3-tile wall, not 4
//   a tap is a 1-tile hop
//   at a run, a jump crosses a 4-tile gap
import { SUB, fdiv, approach } from '../../site/plat/fixed.js';
import { T, CAP, ICE, isSolid, isClimb, isLedge } from './tiles.js';

const TS = T * SUB;   // a tile, in subpixels
export const M = Object.freeze({
	W: 10 * SUB, H: 22 * SUB, HC: 10 * SUB,   // the box: width, height standing, height crawling
	RUN: 448, WALK: 230, CRAWL: 150, CLIMB: 256,   // top speeds, subpixels a tick (448 = 1.75 px)
	ACC: 64, DEC: 96, ACC_AIR: 44,                 // speed gained / lost per tick
	JUMP: 990, GRAV_UP: 56, GRAV_DOWN: 84, FALL_MAX: 1400,
	JUMP_SOLES: 1080, JUMP_RIDE: 1160, RUN_RIDE: 540,   // spring soles; on the strider
	SWIM: 260, STROKE: 560, SINK: 260, SINK_G: 24,       // in water: top speed, a stroke upwards, the sinking speed and its pull
	CUT: 250, MIN_HOLD: 5,       // letting go of Jump while rising cuts the rise to CUT, from the 5th tick on
	COYOTE: 5, BUFFER: 5,        // ticks after a ledge a jump still works; ticks before landing a press is remembered
	GRAB: 4 * SUB,               // a ledge is caught when the box's top is within 4 px of it
	MANTLE: 10,                  // ticks to climb up from a hang
	REGRAB: 12,                  // ticks after letting go before a ledge or ladder is caught again
	DROP: 8,                     // ticks a Down + Jump ignores platforms
	LOOK_AFTER: 30, LOOK: 56,    // hold Up / Down this long, standing still, to look 56 px that way
	ACC_ICE: 18, DEC_ICE: 7,          // on ice (the Frost Deeps): speed gained and lost slowly, so you slide
	BOUNCE: 1400, BOUNCE_HI: 1700,   // a bounce cap (the Fungal Hollows): landing springs you this fast (about 4 tiles; holding Jump, about 6)
});

// the buttons of a mask (site/plat/tape.js buttons()); the engine passes its own B in
export const BUTTONS = ['left', 'right', 'up', 'down', 'jump', 'swing', 'bomb', 'rope', 'run', 'door'];

/** A new adventurer standing with their feet on the floor of tile (tx, ty) (ty = the tile their feet are in). */
export function makePlayer(tx, ty) {
	return {
		x: tx * TS + ((TS - M.W) >> 1), y: (ty + 1) * TS - M.H, vx: 0, vy: 0, face: 1,
		mode: 'air',     // 'ground' | 'air' | 'crawl' | 'hang' | 'mantle' | 'climb' | 'stun' (knocked flat: things.js moves the body)
		run: 1,          // 1 = running, 0 = walking (Run toggles)
		coyote: 0, buffer: 0, rise: 0,   // rise: ticks since this jump began (0 = not in a jump's rise)
		regrab: 0, drop: 0,
		hang: 0,         // the side the ledge is on (-1 / 1) while hanging or climbing up
		timer: 0,        // mantle ticks left
		mx: 0, my: 0,    // where the mantle ends
		look: 0,         // ticks Up (> 0) or Down (< 0) has been held standing still
		// (stage 2, things.js)
		hold: 0,         // the id of the thing carried (0 = empty hands)
		swing: 0, swingCd: 0, swingN: 0,   // sword: ticks left of the swing, ticks until the next, how many so far
		bombs: 4, ropes: 4,
		stun: 0,         // ticks left knocked flat (mode 'stun')
		fy: (ty + 1) * TS,   // where the feet last had support (a long fall from there knocks you flat)
		// (stage 3, harm.js)
		hp: 4,           // hearts
		inv: 0,          // ticks safe after a hit (the body blinks)
		// (stage 4, trade.js and bonds.js)
		gold: 0,         // the score
		curse: 0,        // 0 | 1 (gold is worth half) | 2 (heavy: a quarter, and the Hollowing comes sooner)
		poison: 0, poisonT: 0,
		soles: 0,        // spring soles: a higher jump
		mount: 0,        // the id of the strider being ridden
		// (stage 5, liquid.js)
		swim: 0,         // in water this tick: you sink slowly, Jump is a stroke upwards, any time
		air: 600,        // breath: it runs down with your head under water
	};
}

export const height = (p) => (p.mode === 'crawl' || p.mode === 'stun' ? M.HC : M.H);

/** Does the box (x, y, w, h), in subpixels, overlap a solid tile? */
export function boxSolid(g, x, y, w, h) {
	const x0 = fdiv(x, TS), x1 = fdiv(x + w - 1, TS), y0 = fdiv(y, TS), y1 = fdiv(y + h - 1, TS);
	for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (isSolid(g.get(tx, ty))) return true;
	return false;
}
/** Is there a floor right under a box whose bottom edge is at `bottom`? (Solid rock, or a ledge its feet are exactly on.) */
export function floorUnder(g, x, bottom, w, ledges) {
	const x0 = fdiv(x, TS), x1 = fdiv(x + w - 1, TS), ty = fdiv(bottom, TS);
	for (let tx = x0; tx <= x1; tx++) {
		if (isSolid(g.get(tx, ty))) return true;
		if (ledges && bottom === ty * TS && isLedge(g, tx, ty)) return true;
	}
	return false;
}

/** Is the adventurer standing on something? */
export const grounded = (p, g) => p.mode !== 'hang' && p.mode !== 'climb' && p.mode !== 'mantle' && p.mode !== 'stun' && p.vy >= 0 && floorUnder(g, p.x, p.y + height(p), M.W, p.drop === 0);

function moveX(p, g, h) {
	if (!p.vx) return;
	let nx = p.x + p.vx;
	if (boxSolid(g, nx, p.y, M.W, h)) {
		nx = p.vx > 0 ? fdiv(nx + M.W - 1, TS) * TS - M.W : (fdiv(nx, TS) + 1) * TS;
		p.vx = 0;
	}
	p.x = nx;
}
function moveY(p, g, h) {
	if (!p.vy) return;
	let ny = p.y + p.vy;
	if (boxSolid(g, p.x, ny, M.W, h)) {
		ny = p.vy > 0 ? fdiv(ny + h - 1, TS) * TS - h : (fdiv(ny, TS) + 1) * TS;
		p.vy = 0;
	} else if (p.vy > 0 && p.drop === 0) {
		// a ledge: the feet were on or above its top and would end below it
		const b0 = p.y + h, b1 = ny + h, row = fdiv(b1 - 1, TS);
		if (row * TS >= b0) {
			const x0 = fdiv(p.x, TS), x1 = fdiv(p.x + M.W - 1, TS);
			for (let tx = x0; tx <= x1; tx++) if (isLedge(g, tx, row)) { ny = row * TS - h; p.vy = 0; break; }
		}
	}
	p.y = ny;
}

/**
 * One tick. `held` and `hit` are functions of a button name: held now / pressed on this tick.
 * `g` is the grid of the layer the adventurer is in.
 */
const jumpSpeed = (p) => (p.mount ? M.JUMP_RIDE : p.soles ? M.JUMP_SOLES : M.JUMP);
/** Is ice under the feet? (only the Frost Deeps of rules 21 have it) */
export const iceUnder = (p, g) => { const ty = fdiv(p.y + height(p), TS), x0 = fdiv(p.x, TS), x1 = fdiv(p.x + M.W - 1, TS); for (let tx = x0; tx <= x1; tx++) if (g.get(tx, ty) === ICE) return true; return false; };
/** Is a bounce cap under the feet? (only the Hollows' levels of rules 16 have them) */
export const capUnder = (p, g) => { const ty = fdiv(p.y + height(p), TS), x0 = fdiv(p.x, TS), x1 = fdiv(p.x + M.W - 1, TS); for (let tx = x0; tx <= x1; tx++) if (g.get(tx, ty) === CAP) return true; return false; };

export function stepPlayer(p, g, held, hit) {
	const riding = p.mount > 0;   // no crawling, climbing or ledges from the saddle
	if (p.regrab > 0) p.regrab--;
	if (p.drop > 0) p.drop--;
	if (p.buffer > 0) p.buffer--;
	if (hit('jump')) p.buffer = M.BUFFER;
	if (hit('run')) p.run ^= 1;
	const dir = (held('right') ? 1 : 0) - (held('left') ? 1 : 0);

	if (p.mode === 'mantle') {
		if (--p.timer <= 0) {
			p.x = p.mx; p.y = p.my; p.vx = 0; p.vy = 0;
			if (canStand(p, g)) { p.mode = 'ground'; p.y -= M.H - M.HC; } else p.mode = 'crawl';
		}
		return;
	}
	if (p.mode === 'hang') return stepHang(p, g, held, hit, dir);
	if (dir) p.face = dir;
	if (p.mode === 'climb') return stepClimb(p, g, held, dir);

	let onFloor = grounded(p, g);
	// ---- a bounce cap: coming down onto one springs you up again (Down held: you land, and stand on it)
	if (onFloor && p.mode === 'air' && !riding && !held('down') && capUnder(p, g)) { p.vy = -(held('jump') ? M.BOUNCE_HI : M.BOUNCE); p.rise = 0; p.coyote = 0; p.buffer = 0; onFloor = false; }
	if (onFloor) {
		// Down on a ladder's top goes down the ladder
		const cx = fdiv(p.x + (M.W >> 1), TS), footRow = fdiv(p.y + height(p), TS);
		if (held('down') && !riding && p.mode !== 'crawl' && p.regrab === 0 && isClimb(g.get(cx, footRow)) && isLedge(g, cx, footRow)) {
			p.x = cx * TS + ((TS - M.W) >> 1); p.y += M.CLIMB; p.vx = 0; p.vy = 0; p.mode = 'climb'; p.look = 0; p.rise = 0;
			return;
		}
		// crawl: Down on the floor; and you stay down while there is no room to stand
		if (p.mode !== 'crawl') { p.mode = 'ground'; if (held('down') && !riding) { p.mode = 'crawl'; p.y += M.H - M.HC; } }
		else if (!held('down') && canStand(p, g)) { p.mode = 'ground'; p.y -= M.H - M.HC; }
		p.coyote = M.COYOTE; p.rise = 0;
	} else {
		if (p.mode === 'crawl') { if (canStand(p, g)) { p.mode = 'air'; p.y -= M.H - M.HC; } }   // (no head room: fall small)
		else p.mode = 'air';
	}

	// ---- a ladder or vine: Up catches it (also in the air)
	if (held('up') && !riding && p.regrab === 0 && p.mode !== 'crawl') {
		const cx = fdiv(p.x + (M.W >> 1), TS), cy = fdiv(p.y + (M.H >> 1), TS);
		if (isClimb(g.get(cx, cy))) { p.x = cx * TS + ((TS - M.W) >> 1); p.vx = 0; p.vy = 0; p.mode = 'climb'; p.look = 0; p.rise = 0; return; }
	}

	// ---- looking: Up or Down held, standing still
	if (onFloor && p.vx === 0 && !dir && (held('up') || held('down'))) p.look = held('up') ? Math.max(1, p.look + 1) : Math.min(-1, p.look - 1);
	else p.look = 0;

	// ---- left and right
	const top = p.mode === 'crawl' ? M.CRAWL : p.swim ? M.SWIM : riding ? (p.run ? M.RUN_RIDE : M.WALK) : p.run ? M.RUN : M.WALK;
	const ice = onFloor && iceUnder(p, g);   // (on ice: slow to speed up, slower to stop)
	if (dir) p.vx = approach(p.vx, dir * top, onFloor ? (p.vx * dir < 0 || p.vx * dir > top ? (ice ? M.DEC_ICE : M.DEC) : (ice ? M.ACC_ICE : M.ACC)) : M.ACC_AIR);
	else if (onFloor) p.vx = approach(p.vx, 0, ice ? M.DEC_ICE : M.DEC);

	// ---- in water, Jump is a stroke upwards: from anywhere, as often as you like
	if (p.swim && p.buffer > 0 && !onFloor && p.mode !== 'crawl') { p.vy = -M.STROKE; p.buffer = 0; p.rise = 0; }
	// ---- jump (Down + Jump on a platform drops through it)
	if (p.buffer > 0 && (onFloor || p.coyote > 0)) {
		if (onFloor && p.mode === 'crawl' && held('down') && onlyLedgesUnder(p, g)) { p.drop = M.DROP; p.buffer = 0; p.coyote = 0; onFloor = false; }
		else if (p.mode !== 'crawl' || canStand(p, g)) {
			if (p.mode === 'crawl') p.y -= M.H - M.HC;
			p.mode = 'air'; p.vy = onFloor && !riding && capUnder(p, g) ? -M.BOUNCE_HI : -jumpSpeed(p); p.rise = 1; p.buffer = 0; p.coyote = 0;   // (off a bounce cap: high)
			moveX(p, g, M.H); moveY(p, g, M.H);
			return;
		}
	}
	if (!onFloor && p.coyote > 0) p.coyote--;
	// ---- gravity, and the short hop
	if (!onFloor) {
		if (p.rise > 0) {
			p.rise++;
			if (p.vy >= 0) p.rise = 0;
			else if (!held('jump') && p.rise > M.MIN_HOLD && p.vy < -M.CUT) { p.vy = -M.CUT; p.rise = 0; }
		}
		if (p.swim) p.vy = p.vy < 0 ? p.vy + M.GRAV_UP : Math.min(M.SINK, p.vy + M.SINK_G);   // water holds you up
		else p.vy = Math.min(M.FALL_MAX, p.vy + (p.vy < 0 ? M.GRAV_UP : M.GRAV_DOWN));
	} else p.vy = 0;

	const h = height(p);
	moveX(p, g, h); moveY(p, g, h);

	// ---- ledge grab: falling, pushing into a wall, the box's top within 4 px of the wall's top edge
	if (p.mode === 'air' && !riding && p.vy >= 0 && dir && p.regrab === 0 && !grounded(p, g)) {
		const wallTx = dir > 0 ? fdiv(p.x + M.W, TS) : fdiv(p.x - 1, TS);
		const flush = dir > 0 ? p.x + M.W === wallTx * TS : p.x === (wallTx + 1) * TS;
		const ty = fdiv(p.y + M.GRAB, TS), ledgeTop = ty * TS;
		if (flush && ledgeTop >= p.y - M.GRAB && isSolid(g.get(wallTx, ty)) && !isSolid(g.get(wallTx, ty - 1)) && !boxSolid(g, p.x, ledgeTop, M.W, M.H)) {
			p.y = ledgeTop; p.vx = 0; p.vy = 0; p.mode = 'hang'; p.hang = dir; p.face = dir; p.rise = 0;
		}
	}
}

/** Crawling: is there room to stand up here? */
const canStand = (p, g) => !boxSolid(g, p.x, p.y + M.HC - M.H, M.W, M.H);

function onlyLedgesUnder(p, g) {
	const ty = fdiv(p.y + height(p), TS), x0 = fdiv(p.x, TS), x1 = fdiv(p.x + M.W - 1, TS);
	for (let tx = x0; tx <= x1; tx++) if (isSolid(g.get(tx, ty))) return false;
	return true;
}

function stepHang(p, g, held, hit, dir) {
	const wallTx = p.hang > 0 ? fdiv(p.x + M.W, TS) : fdiv(p.x - 1, TS), ty = fdiv(p.y, TS);
	if (!isSolid(g.get(wallTx, ty))) { p.mode = 'air'; p.regrab = M.REGRAB; return; }   // the ledge is gone (a bomb)
	if (p.buffer > 0) {   // Jump: up off the ledge (Down + Jump just lets go)
		p.buffer = 0; p.mode = 'air'; p.regrab = M.REGRAB;
		if (!held('down')) { p.vy = -jumpSpeed(p); p.rise = 1; if (dir) p.face = dir; moveY(p, g, M.H); }
		return;
	}
	if (hit('down')) { p.mode = 'air'; p.regrab = M.REGRAB; return; }
	if (held('up') || hit(p.hang > 0 ? 'right' : 'left')) {
		// climb up onto the ledge: standing if there is room, else into a crawl
		const mx = wallTx * TS + ((TS - M.W) >> 1), top = ty * TS;
		if (!boxSolid(g, mx, top - M.HC, M.W, M.HC)) { p.mode = 'mantle'; p.timer = M.MANTLE; p.mx = mx; p.my = top - M.HC; }
	}
}

function stepClimb(p, g, held, dir) {
	p.look = 0;
	if (p.buffer > 0) {   // Jump: off the ladder (Down + Jump just lets go)
		p.buffer = 0; p.mode = 'air'; p.regrab = M.REGRAB;
		if (!held('down')) { p.vy = -jumpSpeed(p); p.rise = 1; p.vx = dir * M.WALK; moveX(p, g, M.H); moveY(p, g, M.H); }
		return;
	}
	const v = (held('down') ? 1 : 0) - (held('up') ? 1 : 0);
	if (!v) return;
	const cx = fdiv(p.x + (M.W >> 1), TS);
	const onIt = (y) => isClimb(g.get(cx, fdiv(y + (M.H >> 1), TS))) || isClimb(g.get(cx, fdiv(y + M.H - 1, TS)));
	const ny = p.y + v * M.CLIMB;
	if (boxSolid(g, p.x, ny, M.W, M.H)) {
		if (v > 0) { p.y = fdiv(ny + M.H - 1, TS) * TS - M.H; p.mode = 'ground'; }   // the floor at the ladder's foot
		else p.y = (fdiv(ny, TS) + 1) * TS;   // a roof: right up against it
		return;
	}
	if (onIt(ny)) { p.y = ny; return; }
	if (v > 0) { p.y = ny; p.mode = 'air'; p.regrab = M.REGRAB; return; }   // off the bottom (a vine that ends in the air)
	// off the top: stand on the ladder's top tile. (A vine under a roof has no top to stand on: stay on its last tile.)
	const row = fdiv(p.y + M.H - 1, TS);
	if (isLedge(g, cx, row) && !boxSolid(g, p.x, row * TS - M.H, M.W, M.H)) { p.y = row * TS - M.H; p.mode = 'ground'; }
}
