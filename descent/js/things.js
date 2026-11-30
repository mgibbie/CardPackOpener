// descent/js/things.js — everything in the cave that is not rock: one kind of object, one set of rules.
// (Plans/DESCENT_PLAN.md section 4: "everything interacts". Whole numbers only, like the rest of the engine.)
//
// A THING is { id, k, x, y, vx, vy, layer, hp, stun, fire, fuse, held, hang, by, age, face, dead, gone, hitN, tp }.
// (by: who threw it, 0 = the adventurer, -1 = nobody; age: ticks since; tp: it was touching the adventurer last tick)
// (x, y) is its box's top-left corner in subpixels; KINDS[k] gives the box, the mass and what it can do.
//
// The rules, all in this file:
//   - things fall, bounce a little, slide to a stop, land on platforms
//   - a FAST thing (thrown, falling, blasted) HURTS what it hits: a creature loses health and is stunned, a fragile
//     thing breaks, the adventurer is knocked flat. Nobody is hurt by what they threw for the first third of a second
//   - a fragile thing breaks on a hard landing too
//   - a thing can HANG from a vine or a rope: it falls when that is gone
//   - BOMBS: a fuse, then an explosion that breaks rock (never the border), pushes every thing by its mass, sets fire to
//     what burns, breaks the fragile, sets other bombs off, and knocks the adventurer flat
//   - FIRE: a burning tile (vine, rope, ladder, boards) burns out and spreads to its neighbours; a burning thing
//     lights the tiles it touches; a vine or rope falls when the tile it hangs from is gone
//   - STUN: the adventurer, knocked flat, is moved by these same rules until they get up
import { SUB, fdiv, approach, isqrt, muldiv, clamp } from '../../site/plat/fixed.js';
import { T, EMPTY, ROCK, ROPE, isSolid, isLedge, isClimb, isBurnable, isHanging } from './tiles.js';
import { M, boxSolid, floorUnder, height } from './move.js';

const TS = T * SUB;
export const P = Object.freeze({
	GRAV: 84, FALL_MAX: 1400, SPEED_MAX: 3000,   // (always under a tile a tick, so nothing passes through a wall)
	HURT: 900,            // a thing moving at least this fast (subpixels a tick, on either axis) hurts what it hits
	BREAK: 900,           // a fragile thing landing or hitting a wall at least this fast breaks
	FRICTION: 40, BOUNCE_MIN: 500,
	SAFE: 20,             // ticks a thrown thing can not hurt its thrower
	STUN: 72,             // 1.2 s flat
	FUSE: 132,            // 2.2 s
	BLAST: 5, SCORCH: 10, // squared tile distances: rock breaks within sqrt(5) = 2.2 tiles, fire is lit within 3.2
	PUSH_R: 56,           // pixels: things inside this are pushed, broken, stunned
	FIRE_TILE: 80, SPREAD: 22, FIRE_THING: 120,
	FALL_STUN: 8,         // falling this many tiles knocks you flat
	SWING: 14, SWING_CD: 22, REACH: 16,
});

export const KINDS = Object.freeze({
	rock: { w: 8, h: 8, mass: 3, pick: 1 },
	pot: { w: 10, h: 11, mass: 2, pick: 1, fragile: 1 },
	skull: { w: 8, h: 8, mass: 1, pick: 1, fragile: 1 },
	bomb: { w: 8, h: 8, mass: 2, pick: 1 },
	rat: { w: 12, h: 8, mass: 2, pick: 1, creature: 1, burns: 1, hp: 2, speed: 150 },
});
const kw = (th) => KINDS[th.k].w * SUB, kh = (th) => KINDS[th.k].h * SUB;

/** Adds a thing with its box's bottom-centre at (cx, bottom), in subpixels. -> the thing */
export function addThing(s, k, cx, bottom, layer, more) {
	const K = KINDS[k];
	const th = { id: s.nextId++, k, x: cx - ((K.w * SUB) >> 1), y: bottom - K.h * SUB, vx: 0, vy: 0, layer, hp: K.hp || 0, stun: 0, fire: 0, fuse: 0, held: 0, hang: 0, by: -1, age: 0, face: 1, dead: 0, gone: 0, hitN: 0, tp: 0 };
	if (more) Object.assign(th, more);
	s.things.push(th);
	return th;
}
export const thingById = (s, id) => (id ? s.things.find((t) => t.id === id) || null : null);
const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
const fx = (s, k, x, y, layer, n) => { s.fx.push({ k, x, y, layer, t: n }); };

// ---------------------------------------------------------------- moving a body (a thing, or the stunned adventurer)
/** Gravity, walls, floors, platforms. -> the speed of the hardest hit this tick (0 if none) */
function physics(b, g, w, h) {
	let hit = 0;
	const onFloor = b.vy >= 0 && floorUnder(g, b.x, b.y + h, w, true);
	if (onFloor) { b.vy = 0; b.vx = approach(b.vx, 0, P.FRICTION); }
	else b.vy = Math.min(P.FALL_MAX, b.vy + P.GRAV);
	b.vx = clamp(b.vx, -P.SPEED_MAX, P.SPEED_MAX); b.vy = Math.max(-P.SPEED_MAX, b.vy);
	if (b.vx) {
		let nx = b.x + b.vx;
		if (boxSolid(g, nx, b.y, w, h)) {
			nx = b.vx > 0 ? fdiv(nx + w - 1, TS) * TS - w : (fdiv(nx, TS) + 1) * TS;
			hit = Math.abs(b.vx);
			b.vx = Math.abs(b.vx) >= P.BOUNCE_MIN ? -fdiv(b.vx, 3) : 0;
		}
		b.x = nx;
	}
	if (b.vy) {
		let ny = b.y + b.vy, landed = false;
		if (boxSolid(g, b.x, ny, w, h)) { ny = b.vy > 0 ? fdiv(ny + h - 1, TS) * TS - h : (fdiv(ny, TS) + 1) * TS; landed = true; }
		else if (b.vy > 0) {
			const b0 = b.y + h, b1 = ny + h, row = fdiv(b1 - 1, TS);
			if (row * TS >= b0) { const x0 = fdiv(b.x, TS), x1 = fdiv(b.x + w - 1, TS); for (let tx = x0; tx <= x1; tx++) if (isLedge(g, tx, row)) { ny = row * TS - h; landed = true; break; } }
		}
		if (landed) { hit = Math.max(hit, Math.abs(b.vy)); b.vy = b.vy >= P.BOUNCE_MIN ? -fdiv(b.vy, 4) : 0; }
		b.y = ny;
	}
	return hit;
}
const fast = (th) => Math.abs(th.vx) >= P.HURT || Math.abs(th.vy) >= P.HURT;

function breakThing(s, th) {
	if (th.gone) return;
	th.gone = 1; th.held = 0;
	if (s.p.hold === th.id) s.p.hold = 0;
	fx(s, 'shards', th.x + (kw(th) >> 1), th.y + (kh(th) >> 1), th.layer, 18);
}
function hurtCreature(s, th, n, kx, ky) {
	if (th.dead) return;
	th.hp -= n; th.stun = P.STUN; th.vx += kx; th.vy += ky;
	if (th.hp <= 0) { th.dead = 1; th.hp = 0; th.fire = Math.min(th.fire, 30); }
}

// ---------------------------------------------------------------- the adventurer, knocked flat
export function stunPlayer(s, ticks, kx, ky) {
	const p = s.p;
	if (p.mode !== 'crawl' && p.mode !== 'stun') p.y += M.H - M.HC;   // the box drops to its low shape, feet where they were
	p.mode = 'stun'; p.stun = Math.max(p.stun, ticks); p.vx = kx; p.vy = ky;
	p.rise = 0; p.look = 0; p.swing = 0; p.buffer = 0; p.coyote = 0;
	if (p.hold) { const th = thingById(s, p.hold); if (th) { th.held = 0; th.by = -1; th.vx = fdiv(kx, 2); th.vy = -200; } p.hold = 0; }
}
function stepStunned(s) {
	const p = s.p, g = s.grids[s.layer];
	physics(p, g, M.W, M.HC);
	if (p.stun > 0) p.stun--;
	if (p.stun === 0 && p.vy >= 0 && floorUnder(g, p.x, p.y + M.HC, M.W, true)) { p.mode = 'crawl'; p.vx = 0; p.regrab = 0; p.fy = p.y + M.HC; }   // up again (move.js stands you up if there is room)
}

// ---------------------------------------------------------------- terrain: breaking, burning
/** Empties a tile; a vine or rope that hung from it falls away with it. */
export function clearTile(s, layer, x, y) {
	const g = s.grids[layer];
	if (!g.inb(x, y) || !g.set(x, y, EMPTY)) return;
	for (let yy = y + 1; isHanging(g.get(x, yy)); yy++) g.set(x, yy, EMPTY);
}
export function ignite(s, layer, x, y) {
	if (!isBurnable(s.grids[layer].get(x, y))) return;
	if (s.fires.some((f) => f.x === x && f.y === y && f.l === layer)) return;
	s.fires.push({ x, y, l: layer, t: P.FIRE_TILE });
}
function stepFires(s) {
	const n = s.fires.length;   // the ones burning when the tick began; what they light now starts next tick
	if (!n) return;
	for (let i = 0; i < n; i++) {
		const f = s.fires[i];
		if (!isBurnable(s.grids[f.l].get(f.x, f.y))) { f.t = 0; continue; }   // gone some other way
		f.t--;
		if (f.t === P.FIRE_TILE - P.SPREAD) { ignite(s, f.l, f.x, f.y - 1); ignite(s, f.l, f.x + 1, f.y); ignite(s, f.l, f.x, f.y + 1); ignite(s, f.l, f.x - 1, f.y); }
		if (f.t <= 0) clearTile(s, f.l, f.x, f.y);
	}
	s.fires = s.fires.filter((f) => f.t > 0);
}
export const burning = (s, layer, x, y) => s.fires.some((f) => f.x === x && f.y === y && f.l === layer);

export function explode(s, cx, cy, layer) {
	const tx = fdiv(cx, TS), ty = fdiv(cy, TS), g = s.grids[layer];
	for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
		const d2 = dx * dx + dy * dy, v = g.get(tx + dx, ty + dy);
		if (d2 <= P.BLAST && (v === ROCK || isClimb(v) || isBurnable(v))) clearTile(s, layer, tx + dx, ty + dy);
	}
	for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= P.SCORCH) ignite(s, layer, tx + dx, ty + dy);
	const R = P.PUSH_R * SUB;
	const push = (b, w, h, mass) => {
		const dx = b.x + (w >> 1) - cx, dy = b.y + (h >> 1) - cy, d = isqrt(dx * dx + dy * dy);
		if (d >= R) return false;
		const force = muldiv(R - d, 7800, R);   // strongest at the centre; shared out by mass (and capped by SPEED_MAX)
		b.vx += muldiv(d ? dx : 0, force, Math.max(1, d) * mass); b.vy += muldiv(d ? dy : -1, force, Math.max(1, d) * mass) - 260;
		return true;
	};
	for (const th of s.things) {
		if (th.gone || th.layer !== layer) continue;
		const K = KINDS[th.k];
		if (!push(th, kw(th), kh(th), K.mass)) continue;
		if (th.held) { th.held = 0; if (s.p.hold === th.id) s.p.hold = 0; }
		th.hang = 0; th.by = -1; th.age = P.SAFE;
		if (K.fragile) breakThing(s, th);
		else if (th.k === 'bomb') th.fuse = Math.min(th.fuse, 4);
		if (K.creature) hurtCreature(s, th, 2, 0, 0);
		if (K.burns) th.fire = Math.max(th.fire, P.FIRE_THING);
	}
	if (s.layer === layer) {
		const p = s.p, h = height(p), probe = { x: p.x, y: p.y, vx: 0, vy: 0 };
		if (push(probe, M.W, h, 4)) stunPlayer(s, P.STUN, probe.vx, probe.vy);
	}
	fx(s, 'boom', cx, cy, layer, 26);
	fx(s, 'thud', cx, cy, layer ^ 1, 26);   // through the wall, faintly: the other layer only hears it
}

// ---------------------------------------------------------------- one tick of every thing
export function stepThings(s) {
	const p = s.p;
	if (p.mode === 'stun') stepStunned(s);
	// ---- what the adventurer holds rides in their hands
	const carried = thingById(s, p.hold);
	if (carried) {
		carried.layer = s.layer; carried.vx = 0; carried.vy = 0; carried.hang = 0;
		carried.x = p.x + ((M.W - kw(carried)) >> 1) + p.face * 5 * SUB; carried.y = p.y + (p.mode === 'crawl' ? -2 : 8) * SUB;
	}
	// ---- move
	for (const th of s.things) {
		if (th.gone) continue;
		const K = KINDS[th.k], g = s.grids[th.layer], w = kw(th), h = kh(th);
		th.age++;
		if (th.stun > 0) th.stun--;
		if (th.k === 'bomb' && th.fuse > 0 && --th.fuse === 0) { th.gone = 1; if (p.hold === th.id) p.hold = 0; explode(s, th.x + (w >> 1), th.y + (h >> 1), th.layer); continue; }
		if (th.held) continue;
		if (th.hang) {   // hanging from the vine or rope right above it
			if (isHanging(g.get(fdiv(th.x + (w >> 1), TS), fdiv(th.y - 1, TS)))) continue;
			th.hang = 0;
		}
		// a creature on its feet walks: the rat turns at walls and at edges (stage 3 gives creatures more to do)
		if (K.creature && !th.dead && th.stun === 0 && th.vy === 0 && floorUnder(g, th.x, th.y + h, w, true)) {
			const ahead = th.face > 0 ? th.x + w : th.x - 1, wall = isSolid(g.get(fdiv(ahead, TS), fdiv(th.y + h - 1, TS)));
			const edge = !floorUnder(g, th.face > 0 ? th.x + w : th.x - SUB, th.y + h, SUB, true);
			if (wall || edge) th.face = -th.face;
			th.vx = th.face * (th.fire > 0 ? K.speed * 3 : K.speed);   // on fire: it bolts
			th.x += th.vx;
			if (boxSolid(g, th.x, th.y, w, h)) { th.x -= th.vx; th.face = -th.face; }
			th.vx = 0;
		} else {
			const hit = physics(th, g, w, h);
			if (K.fragile && hit >= P.BREAK) { breakThing(s, th); continue; }
		}
		// fire: a burning thing lights what it touches, and burns out
		if (th.fire > 0) {
			const cx = fdiv(th.x + (w >> 1), TS), cy = fdiv(th.y + (h >> 1), TS);
			ignite(s, th.layer, cx, cy); ignite(s, th.layer, cx, cy - 1);
			if (--th.fire === 0 && K.creature && !th.dead) hurtCreature(s, th, 99, 0, 0);
		} else if (K.burns && !th.dead) {
			const cx = fdiv(th.x + (w >> 1), TS), cy = fdiv(th.y + (h >> 1), TS);
			if (burning(s, th.layer, cx, cy)) th.fire = P.FIRE_THING;
		}
	}
	// ---- fast things hurt what they hit (in id order, so the same every time)
	for (const a of s.things) {
		if (a.gone || a.held || a.hang || !fast(a)) continue;
		const aw = kw(a), ah = kh(a);
		for (const b of s.things) {
			if (b === a || b.gone || b.held || b.layer !== a.layer) continue;
			if (a.by === b.id && a.age < P.SAFE) continue;
			if (!overlap(a.x, a.y, aw, ah, b.x, b.y, kw(b), kh(b))) continue;
			const KB = KINDS[b.k];
			if (KB.creature) hurtCreature(s, b, 1, fdiv(a.vx, 2), -300);
			else if (KB.fragile) breakThing(s, b);
			else { b.vx += fdiv(a.vx * KINDS[a.k].mass, KB.mass * 2); b.hang = 0; }
			if (KINDS[a.k].fragile) { breakThing(s, a); break; }
			a.vx = -fdiv(a.vx, 4); a.vy = -fdiv(Math.abs(a.vy), 4);
			break;
		}
	}
	// ---- and the adventurer: a fast thing knocks them flat at the moment it first touches them
	for (const a of s.things) {
		if (a.gone || a.held) { a.tp = 0; continue; }
		const touching = a.layer === s.layer && overlap(a.x, a.y, kw(a), kh(a), p.x, p.y, M.W, height(p)) ? 1 : 0, first = touching && !a.tp;
		a.tp = touching;
		if (!first || a.hang || !fast(a) || p.mode === 'stun' || (a.by === 0 && a.age < P.SAFE)) continue;
		stunPlayer(s, P.STUN, fdiv(a.vx, 2), -350);
		if (KINDS[a.k].fragile) breakThing(s, a); else { a.vx = -fdiv(a.vx, 4); a.vy = -fdiv(Math.abs(a.vy), 4); }
	}
	stepFires(s);
	// ---- tidy: broken things go; passing effects fade
	if (s.things.some((t) => t.gone)) s.things = s.things.filter((t) => !t.gone);
	if (s.fx.length) { for (const e of s.fx) e.t--; s.fx = s.fx.filter((e) => e.t > 0); }
}

// ---------------------------------------------------------------- what the adventurer does to things
/** The pickable thing at the adventurer's feet, if any (the lowest id, so the same every time). */
export function thingToPick(s) {
	const p = s.p, pad = 4 * SUB, h = height(p);
	for (const th of s.things) {
		const K = KINDS[th.k];
		if (th.gone || th.held || th.hang || th.layer !== s.layer || !K.pick) continue;
		if (K.creature && !th.dead && th.stun === 0) continue;   // a creature on its feet will not be carried
		if (overlap(p.x - pad, p.y, M.W + 2 * pad, h, th.x, th.y, kw(th), kh(th))) return th;
	}
	return null;
}
export function pickUp(s, th) { s.p.hold = th.id; th.held = 1; th.hang = 0; th.vx = 0; th.vy = 0; }

/** Lets go of the held thing: thrown ahead, thrown high (Up), or set down (Down). */
export function throwHeld(s, held) {
	const p = s.p, th = thingById(s, p.hold);
	p.hold = 0;
	if (!th) return;
	th.held = 0; th.by = 0; th.age = 0;
	launch(s, th, held);
}
function launch(s, th, held) {
	const p = s.p, g = s.grids[s.layer], w = kw(th), h = kh(th);
	if (held('down')) { th.vx = p.face * 120; th.vy = 0; }
	else if (held('up')) { th.vx = p.face * 380 + fdiv(p.vx, 2); th.vy = -1550; }
	else { th.vx = p.face * 1350 + fdiv(p.vx, 2); th.vy = -300; }   // a flat throw: low enough to hit a rat, all the way
	// out of the hands, in front (waist high); if rock is there, from the middle of the body
	th.x = p.x + ((M.W - w) >> 1) + p.face * 7 * SUB; th.y = p.y + (p.mode === 'crawl' ? 0 : 10 * SUB);
	if (boxSolid(g, th.x, th.y, w, h)) th.x = p.x + ((M.W - w) >> 1);
	if (boxSolid(g, th.x, th.y, w, h)) th.y = p.y + height(p) - h;
}
/** Lights a bomb and throws it (Down: sets it at your feet). -> false if there is none left */
export function useBomb(s, held) {
	const p = s.p;
	if (p.bombs <= 0) return false;
	p.bombs--;
	const th = addThing(s, 'bomb', p.x + (M.W >> 1), p.y + height(p), s.layer, { fuse: P.FUSE, by: 0 });
	launch(s, th, held);
	if (held('down')) th.vx = 0;
	return true;
}
/**
 * Throws a rope. Up (the default): it flies up to 7 tiles, catches where it stops, and hangs down 7 tiles from there.
 * Down: it is hung over the edge you face. -> false if there is none left, or no room for one
 */
export function useRope(s, held) {
	const p = s.p, g = s.grids[s.layer];
	if (p.ropes <= 0) return false;
	const cx = fdiv(p.x + (M.W >> 1), TS), feet = fdiv(p.y + height(p) - 1, TS);
	let x = cx, top = feet;
	if (held('down')) {
		x = cx + p.face;
		if (g.get(x, feet) !== EMPTY || g.get(x, feet + 1) !== EMPTY) return false;   // no drop to hang it over
	} else {
		for (let k = 1; k <= 7 && !isSolid(g.get(x, feet - k)); k++) top = feet - k;
	}
	let n = 0;
	for (let y = top; n < 7 && g.get(x, y) === EMPTY; y++) n++;
	if (n < 2) return false;
	for (let y = top; y < top + n; y++) g.set(x, y, ROPE);
	p.ropes--;
	return true;
}
/** The sword: for a few ticks of the swing, what is in front is hit once. */
export function stepSwing(s) {
	const p = s.p;
	if (p.swingCd > 0) p.swingCd--;
	if (p.swing <= 0) return;
	p.swing--;
	if (p.swing > P.SWING - 3 || p.swing < 4) return;   // the wind-up and the follow-through hit nothing
	const h = height(p), bx = p.face > 0 ? p.x + M.W : p.x - P.REACH * SUB, by = p.y - 2 * SUB, bw = P.REACH * SUB, bh = h + 2 * SUB;
	for (const th of s.things) {
		if (th.gone || th.held || th.layer !== s.layer || th.hitN === p.swingN) continue;
		if (!overlap(bx, by, bw, bh, th.x, th.y, kw(th), kh(th))) continue;
		th.hitN = p.swingN;
		const K = KINDS[th.k];
		if (K.fragile) breakThing(s, th);
		else if (K.creature) hurtCreature(s, th, 1, p.face * 500, -350);
		else { th.vx = p.face * 800; th.vy = -450; th.hang = 0; th.by = 0; th.age = 0; }
	}
}
