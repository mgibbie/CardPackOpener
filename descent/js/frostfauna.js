// descent/js/frostfauna.js — the Frost Deeps' creatures, first four (rules 22). Their wills are handed to creatures.js; their
// kinds are things.js's; they are placed on a Frost level as it is built (frost.js frostify), from its seed.
//   RIMEWING    a frost bat: it roosts under a roof, wakes when you come near below it, and swoops; its bite CHILLS you
//               (frost.js: no faster than 3/5 of a run for 3 s). After a bite it flies off a moment.
//   SKATE SEAL  it slides at you along its floor, gathering speed, fast on ice, and slow to turn: jump it as it comes.
//   SNOW LURKER hidden under the snow, unseen and harmless, until you come within 3 tiles: then it bursts up and hops at you.
//   FROST BRUTE slow and tough (5 hits, 1 a stomp); it plods toward you and throws snowballs that hurt and chill.
import { SUB, fdiv, clamp, sign, sin, approach } from '../../site/plat/fixed.js';
import { T, ICE, isSolid } from './tiles.js';
import { M, boxSolid, floorUnder, height } from './move.js';
import { wills } from './creatures.js';
import { KINDS, addThing, breakThing } from './things.js';
import { sitNear } from './team.js';
import { hurtPlayer, srcBite } from './harm.js';
import { FR } from './frost.js';
import { lob } from './fauna.js';

export const FROSTFAUNA_REV = 22;
export const FF = Object.freeze({
	WING_WAKE: 6 * 16, WING_SPEED: 240, WING_AWAY: 70,
	SEAL_SEES: 10 * 16, SEAL_MAX_ICE: 640, SEAL_MAX: 220, SEAL_ACC_ICE: 14, SEAL_ACC: 30,
	LURK_NEAR: 3 * 16, LURK_SEES: 7 * 16, LURK_HOP_X: 420, LURK_HOP_Y: 720, LURK_REST: 50,
	BRUTE_WALK: 40, BRUTE_SEES: 8 * 16, BRUTE_THROW_EVERY: 150, BRUTE_VY: -560, BALL_LIFE: 150,
});
const TS = T * SUB;
const onFloor = (th, g, w, h) => th.vy === 0 && floorUnder(g, th.x, th.y + h, w, true);
function toPlayer(s, th, w, h) {
	sitNear(s, th.x, th.y, th.layer);
	const p = s.p;
	return { dx: p.x + (M.W >> 1) - (th.x + (w >> 1)), dy: p.y + (height(p) >> 1) - (th.y + (h >> 1)), here: th.layer === s.layer && s.phase === 'play' };
}
const onIce = (th, g, w, h) => { const row = fdiv(th.y + h, TS), x0 = fdiv(th.x, TS), x1 = fdiv(th.x + w - 1, TS); for (let x = x0; x <= x1; x++) if (g.get(x, row) === ICE) return true; return false; };

wills.rimewing = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	th.vx = 0; th.vy = 0;
	const to = toPlayer(s, th, w, h);
	if (th.st === 0) {   // roosting: it needs its roof; it wakes when you come near below it
		const roof = isSolid(g.get(fdiv(th.x + (w >> 1), TS), fdiv(th.y - 1, TS)));
		if (!roof || (to.here && Math.abs(to.dx) < FF.WING_WAKE * SUB && to.dy > -16 * SUB && to.dy < 7 * 16 * SUB)) th.st = 1;
		return true;
	}
	let vx = 0, vy = 0;
	if (th.cool > 0) { vx = -th.face * 150; vy = -FF.WING_SPEED; }   // after a bite: up and away
	else if (to.here) { vx = clamp(to.dx, -FF.WING_SPEED, FF.WING_SPEED); vy = clamp(to.dy - 4 * SUB, -200, 200) + fdiv(sin(th.age * 9) * 90, 256); if (to.dx) th.face = sign(to.dx); }
	if (vx && !boxSolid(g, th.x + vx, th.y, w, h)) th.x += vx;
	if (vy && !boxSolid(g, th.x, th.y + vy, w, h)) th.y += vy;
	return true;
};

wills.seal = (s, th, g, w, h) => {
	if (!onFloor(th, g, w, h)) { th.ay = 0; return false; }
	th.vx = 0;
	const to = toPlayer(s, th, w, h), ice = onIce(th, g, w, h);
	const want = to.here && Math.abs(to.dx) < FF.SEAL_SEES * SUB && Math.abs(to.dy) < 2 * 16 * SUB ? sign(to.dx) * (ice ? FF.SEAL_MAX_ICE : FF.SEAL_MAX) : 0;
	th.ay = approach(th.ay, want, ice ? FF.SEAL_ACC_ICE : FF.SEAL_ACC);   // (its momentum: slow to gather, slow to turn)
	if (th.ay) th.face = sign(th.ay);
	const nx = th.x + th.ay;
	if (boxSolid(g, nx, th.y, w, h)) th.ay = 0;   // a wall: it stops
	else if (!floorUnder(g, th.ay > 0 ? nx + w - SUB : nx, th.y + h, SUB, true)) th.ay = 0;   // an edge: it stops short
	else th.x = nx;
	return true;
};

wills.lurker = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	const to = toPlayer(s, th, w, h);
	if (th.st === 0) {   // under the snow
		th.vx = 0; th.vy = 0;
		if (to.here && Math.abs(to.dx) < FF.LURK_NEAR * SUB && Math.abs(to.dy) < 2 * 16 * SUB) { th.st = 1; th.vy = -FF.LURK_HOP_Y; th.vx = sign(to.dx) * 200; th.face = sign(to.dx) || 1; th.cool = FF.LURK_REST; s.fx.push({ k: 'snowburst', x: th.x + (w >> 1), y: th.y + h, layer: th.layer, t: 20 }); return false; }
		return true;
	}
	if (!onFloor(th, g, w, h)) return false;
	if (th.cool === 0 && to.here && Math.abs(to.dx) < FF.LURK_SEES * SUB && Math.abs(to.dy) < 4 * 16 * SUB) { th.face = sign(to.dx) || th.face; th.vx = th.face * FF.LURK_HOP_X; th.vy = -FF.LURK_HOP_Y; th.cool = FF.LURK_REST; }
	return false;
};

wills.brute = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const to = toPlayer(s, th, w, h);
	if (!to.here || Math.abs(to.dx) > FF.BRUTE_SEES * SUB || Math.abs(to.dy) > 5 * 16 * SUB) return true;
	if (to.dx) th.face = sign(to.dx);
	if (th.cool === 0) {   // a snowball, on an arc that comes down about where you stand
		const aim = lob(to.dx, -FF.BRUTE_VY, 880);
		addThing(s, 'snowball', th.x + (w >> 1) + th.face * 8 * SUB, th.y + 6 * SUB, th.layer, { vx: aim.vx, vy: aim.vy, by: th.id, why: 'that a frost brute threw' });
		th.cool = FF.BRUTE_THROW_EVERY; th.st = 2; th.ax = 12;   // (st 2, ax: the throw, for the drawing)
		return true;
	}
	if (th.ax > 0) { th.ax--; return true; }
	th.st = 1;
	const nx = th.x + th.face * FF.BRUTE_WALK;
	if (!boxSolid(g, nx, th.y, w, h) && floorUnder(g, th.face > 0 ? nx + w - SUB : nx, th.y + h, SUB, true)) th.x = nx;
	return true;
};

/** A snowball bursts where it lands, at a wall, or on you: a heart, and you are chilled. */
export function stepFrostFauna(s) {
	for (const th of s.things) {
		if (th.gone || th.k !== 'snowball') continue;
		const K = KINDS.snowball, w = K.w * SUB, h = K.h * SUB, g = s.grids[th.layer], p = s.p;
		const touching = th.layer === s.layer && p.x < th.x + w && th.x < p.x + M.W && p.y < th.y + h && th.y < p.y + height(p);
		const landed = th.age > 3 && th.vy === 0 && floorUnder(g, th.x, th.y + h, w, true), walled = boxSolid(g, th.x + sign(th.vx) * SUB, th.y, w, h);
		if (touching && s.phase === 'play') { if (hurtPlayer(s, 1, srcBite(th))) p.chill = FR.CHILL; }
		if (touching || landed || walled || th.age > FF.BALL_LIFE) { s.fx.push({ k: 'snowburst', x: th.x + (w >> 1), y: th.y + h, layer: th.layer, t: 16 }); breakThing(s, th); }
	}
}

/** The creatures laid on a Frost level as it is built (frost.js frostify, rules 22). */
export function placeFrostFauna(lv, rng, level) {
	const g = lv.front, things = (lv.things = lv.things || []), near = (x, y, d) => Math.abs(x - lv.entrance.x) + Math.abs(y - lv.entrance.y) < d;
	const taken = new Set(things.map((t) => t.x + ',' + t.y)), put = (k, x, y, more) => { taken.add(x + ',' + y); things.push({ k, x, y, hang: 0, ...(more || {}) }); };
	const floors = [], roofs = [];
	for (let y = 2; y < lv.h - 2; y++) for (let x = 2; x < lv.w - 2; x++) {
		if (taken.has(x + ',' + y) || near(x, y, 8)) continue;
		if (g.get(x, y) === 0 && g.get(x, y - 1) === 0 && isSolid(g.get(x, y + 1))) floors.push({ x, y, ice: g.get(x, y + 1) === ICE });
		if (g.get(x, y) === 0 && isSolid(g.get(x, y - 1)) && g.get(x, y + 1) === 0 && g.get(x, y + 2) === 0 && g.get(x, y + 3) === 0) roofs.push({ x, y });
	}
	rng.shuffle(floors); rng.shuffle(roofs);
	const pick = (list, n, ok = () => true) => { const out = []; for (const p of list) { if (out.length >= n) break; if (!taken.has(p.x + ',' + p.y) && ok(p) && out.every((q) => Math.abs(q.x - p.x) + Math.abs(q.y - p.y) > 4)) out.push(p); } return out; };
	for (const p of pick(roofs, 3)) put('rimewing', p.x, p.y);
	for (const p of pick(floors, 2, (q) => q.ice)) put('seal', p.x, p.y);
	for (const p of pick(floors, 2)) put('lurker', p.x, p.y);
	if (level % 3 !== 1 || rng.chance(1, 2)) for (const p of pick(floors, 1)) put('brute', p.x, p.y);
	return lv;
}

// ---------------------------------------------------------------- the second four (rules 23)
//   ICE WRAITH      a pale spirit: it drifts slowly through rock straight toward you; its touch chills (1 hit kills it).
//   RIME SPINNER    it hangs under a roof and spits frost webs down at you: a web that hits roots you a moment, and chills.
//   SHARDCRAB       it scuttles its floor; with you on its row it fires an ice shard straight along it (a knock-down).
//   GLACIER TORTOISE slow and tough; the floor it walks on freezes to ice behind it (a slide for you), up to a limit.
import { stunPlayer } from './harm.js';
export const FROSTFAUNA2_REV = 23;
export const FG = Object.freeze({
	WRAITH_SPEED: 70, WRAITH_SEES: 12 * 16,
	SPIN_SEES: 7 * 16, SPIN_EVERY: 120, SPIN_ROOT: 40, WEB_LIFE: 120,
	CRAB_WALK: 90, CRAB_SEES: 8 * 16, CRAB_EVERY: 120, SHARD_V: 900,
	TORT_WALK: 30, TORT_ICE: 30,
});

wills.wraith = (s, th, g, w, h) => {
	th.vx = 0; th.vy = 0;
	const to = toPlayer(s, th, w, h);
	if (!to.here || Math.abs(to.dx) > FG.WRAITH_SEES * SUB || Math.abs(to.dy) > FG.WRAITH_SEES * SUB) return true;
	th.x = clamp(th.x + clamp(to.dx, -FG.WRAITH_SPEED, FG.WRAITH_SPEED), TS, (s.lvl.w - 1) * TS - w);
	th.y = clamp(th.y + clamp(to.dy, -FG.WRAITH_SPEED, FG.WRAITH_SPEED), TS, (s.lvl.h - 1) * TS - h);
	if (to.dx) th.face = sign(to.dx);
	return true;
};

wills.spinner = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	th.vx = 0; th.vy = 0;
	const roof = isSolid(g.get(fdiv(th.x + (w >> 1), TS), fdiv(th.y - 1, TS)));
	if (!roof) return false;   // its roof gone: it falls
	const to = toPlayer(s, th, w, h);
	if (th.cool === 0 && to.here && to.dy > 0 && to.dy < FG.SPIN_SEES * SUB && Math.abs(to.dx) < 5 * 16 * SUB) {
		const ticks = Math.max(8, fdiv(to.dy, 500)), vx = clamp(fdiv(to.dx, ticks), -600, 600);
		addThing(s, 'web', th.x + (w >> 1), th.y + h + 6 * SUB, th.layer, { vx, vy: 260, by: th.id, why: 'a rime spinner\'s web' });
		th.cool = FG.SPIN_EVERY;
	}
	return true;
};

wills.crab = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const to = toPlayer(s, th, w, h);
	if (to.here && Math.abs(to.dy) < 12 * SUB && Math.abs(to.dx) < FG.CRAB_SEES * SUB && to.dx) {
		th.face = sign(to.dx);
		if (th.cool === 0) { addThing(s, 'shard', th.x + (w >> 1) + th.face * 8 * SUB, th.y + h - 2 * SUB, th.layer, { vx: th.face * FG.SHARD_V, by: th.id, why: 'that a shardcrab shot', age: 0 }); th.cool = FG.CRAB_EVERY; }
		return true;
	}
	const nx = th.x + th.face * FG.CRAB_WALK;
	if (boxSolid(g, nx, th.y, w, h) || !floorUnder(g, th.face > 0 ? nx + w - SUB : nx, th.y + h, SUB, true)) th.face = -th.face; else th.x = nx;
	return true;
};

wills.tortoise = (s, th, g, w, h) => {
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const nx = th.x + th.face * FG.TORT_WALK;
	if (boxSolid(g, nx, th.y, w, h) || !floorUnder(g, th.face > 0 ? nx + w - SUB : nx, th.y + h, SUB, true)) th.face = -th.face; else th.x = nx;
	if (th.val < FG.TORT_ICE && s.rev >= FROSTFAUNA2_REV) {   // the floor under it freezes
		const row = fdiv(th.y + h, TS), x = fdiv(th.x + (w >> 1), TS);
		if (g.get(x, row) === 1) { g.set(x, row, ICE); th.val++; }   // (rock only: tiles.js ROCK)
	}
	return true;
};

/** The second four's part: a web bursts where it lands or on you (rooted, and chilled). */
export function stepFrostFauna2(s) {
	for (const th of s.things) {
		if (th.gone || th.k !== 'web') continue;
		const K = KINDS.web, w = K.w * SUB, h = K.h * SUB, g = s.grids[th.layer], p = s.p;
		const touching = th.layer === s.layer && p.x < th.x + w && th.x < p.x + M.W && p.y < th.y + h && th.y < p.y + height(p);
		const landed = th.age > 2 && th.vy === 0 && floorUnder(g, th.x, th.y + h, w, true), walled = boxSolid(g, th.x + sign(th.vx) * SUB, th.y, w, h);
		if (touching && s.phase === 'play' && p.mode !== 'stun') { stunPlayer(s, FG.SPIN_ROOT, 0, 0, srcBite(th)); p.chill = FR.CHILL; s.fx.push({ k: 'tangle', x: p.x, y: p.y, layer: s.layer, t: FG.SPIN_ROOT }); }
		if (touching || landed || walled || th.age > FG.WEB_LIFE) breakThing(s, th);
	}
}

/** The second four laid on a rules-23 Frost level, after the first four (so those are where they were). */
export function placeFrostFauna2(lv, rng) {
	const g = lv.front, things = lv.things, near = (x, y, d) => Math.abs(x - lv.entrance.x) + Math.abs(y - lv.entrance.y) < d;
	const taken = new Set(things.map((t) => t.x + ',' + t.y)), put = (k, x, y) => { taken.add(x + ',' + y); things.push({ k, x, y, hang: 0 }); };
	const floors = [], roofs = [], open = [];
	for (let y = 2; y < lv.h - 2; y++) for (let x = 2; x < lv.w - 2; x++) {
		if (taken.has(x + ',' + y) || near(x, y, 9) || g.get(x, y) !== 0) continue;
		if (g.get(x, y - 1) === 0 && isSolid(g.get(x, y + 1))) floors.push({ x, y });
		if (isSolid(g.get(x, y - 1)) && g.get(x, y + 1) === 0 && g.get(x, y + 2) === 0 && g.get(x, y + 3) === 0) roofs.push({ x, y });
		if (g.get(x, y + 1) === 0 && g.get(x, y - 1) === 0) open.push({ x, y });
	}
	rng.shuffle(floors); rng.shuffle(roofs); rng.shuffle(open);
	const pick = (list, n) => { const out = []; for (const p of list) { if (out.length >= n) break; if (!taken.has(p.x + ',' + p.y) && out.every((q) => Math.abs(q.x - p.x) + Math.abs(q.y - p.y) > 5)) { out.push(p); taken.add(p.x + ',' + p.y); } } return out; };
	for (const p of pick(open, 2)) put('wraith', p.x, p.y);
	for (const p of pick(roofs, 2)) put('spinner', p.x, p.y);
	for (const p of pick(floors, 2)) put('crab', p.x, p.y);
	for (const p of pick(floors, 1)) put('tortoise', p.x, p.y);
	return lv;
}
