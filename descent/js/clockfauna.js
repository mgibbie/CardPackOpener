// descent/js/clockfauna.js — the Clockwork Depths' creatures (rules 28): the works' own automata. Their wills are handed to
// creatures.js; their kinds are things.js's; they are laid on a Clockwork level as it is built (placeClockFauna), from its
// seed, after its belts, gates and saws (so those are where they were on rules 27). Whole numbers only.
//   COGLING        a little wind-up walker: it potters along its floor; with you on its row near, it runs at you.
//   SPRING HOPPER  it bounds at you, high and far, on a spring.
//   BRASS TURRET   bolted to its floor; it turns to you and fires a bolt along its row (a knock-down). Three hits.
//   ROLLER         a wheel with a will: it rolls its floor fast, faster still with you on its row. Jump it.
//   SENTRY         an armoured automaton with a shield: the sword glances off its front. It turns slowly (3/4 s): get behind
//                  it and strike its back, or stomp it, or bomb it. Its blow knocks you flat.
//   COPPER DRONE   it flies above you and drops sparks.
//   BOILER IMP     it waddles at you, and close by it hisses, then bursts in a scald of steam (a heart and a knock). Kill
//                  it while it hisses and it does not.
//   MAGNET BOT     with you on its row it draws you in toward it, a step at a time; then it bites.
import { streams } from '../../site/plat/rng.js';
import { SUB, fdiv, clamp, sign, sin } from '../../site/plat/fixed.js';
import { T, EMPTY, isSolid } from './tiles.js';
import { M, boxSolid, floorUnder, height } from './move.js';
import { wills } from './creatures.js';
import { KINDS, addThing, breakThing, hooks as thingHooks } from './things.js';
import { sitNear, eachSeat } from './team.js';
import { hurtPlayer, hurtCreature, stunPlayer, srcBite } from './harm.js';

export const CLOCKFAUNA_REV = 28;
export const CF = Object.freeze({
	COG_WALK: 60, COG_RUN: 260, COG_SEES: 6 * 16,
	HOP_SEES: 8 * 16, HOP_X: 380, HOP_Y: 1300, HOP_REST: 70,
	TUR_SEES: 10 * 16, TUR_EVERY: 120, BOLT_V: 900,
	ROLL_V: 300, ROLL_RUSH: 520, ROLL_SEES: 9 * 16,
	SENTRY_WALK: 50, SENTRY_RUSH: 80, SENTRY_SEES: 8 * 16, SENTRY_TURN: 45,
	DRONE_SPEED: 140, DRONE_UP: 4 * 16, DRONE_SEES: 10 * 16, DRONE_EVERY: 90, SPARK_LIFE: 120,
	BOIL_WALK: 90, BOIL_SEES: 8 * 16, BOIL_NEAR: 2 * 16, BOIL_HISS: 45, BOIL_REACH: 40,
	MAG_WALK: 30, MAG_SEES: 7 * 16, MAG_PULL: 70,
});
const TS = T * SUB;
const onFloor = (th, g, w, h) => th.vy === 0 && floorUnder(g, th.x, th.y + h, w, true);
function toPlayer(s, th, w, h) {
	sitNear(s, th.x, th.y, th.layer);
	const p = s.p;
	return { dx: p.x + (M.W >> 1) - (th.x + (w >> 1)), dy: p.y + (height(p) >> 1) - (th.y + (h >> 1)), here: th.layer === s.layer && s.phase === 'play' };
}
const onRow = (to, n) => to.here && Math.abs(to.dy) < 12 * SUB && Math.abs(to.dx) < n * SUB;
/** Walk its floor at v; turn at a wall or an edge. */
function pace(th, g, w, h, v) {
	const nx = th.x + th.face * v;
	if (boxSolid(g, nx, th.y, w, h) || !floorUnder(g, th.face > 0 ? nx + w - SUB : nx, th.y + h, SUB, true)) { th.face = -th.face; return false; }
	th.x = nx; return true;
}

wills.cogling = (s, th, g, w, h) => {
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const to = toPlayer(s, th, w, h), sees = onRow(to, CF.COG_SEES) && to.dx;
	if (sees) th.face = sign(to.dx);
	th.st = sees ? 2 : 1;
	pace(th, g, w, h, sees ? CF.COG_RUN : CF.COG_WALK);
	return true;
};

wills.hopper = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const to = toPlayer(s, th, w, h);
	if (th.cool === 0 && to.here && Math.abs(to.dx) < CF.HOP_SEES * SUB && Math.abs(to.dy) < 6 * TS) { th.face = sign(to.dx) || th.face; th.vx = th.face * CF.HOP_X; th.vy = -CF.HOP_Y; th.cool = CF.HOP_REST; }
	return false;
};

wills.turret = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const to = toPlayer(s, th, w, h);
	if (onRow(to, CF.TUR_SEES) && to.dx) {
		th.face = sign(to.dx);
		if (th.cool === 0) { addThing(s, 'bolt', th.x + (w >> 1) + th.face * 8 * SUB, th.y + 6 * SUB, th.layer, { vx: th.face * CF.BOLT_V, by: th.id, why: 'that a brass turret fired' }); th.cool = CF.TUR_EVERY; }
	}
	return true;
};

wills.roller = (s, th, g, w, h) => {
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const to = toPlayer(s, th, w, h), rush = onRow(to, CF.ROLL_SEES) && sign(to.dx) === th.face;
	th.st = rush ? 2 : 1;
	pace(th, g, w, h, rush ? CF.ROLL_RUSH : CF.ROLL_V);
	return true;
};

wills.sentry = (s, th, g, w, h) => {
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const to = toPlayer(s, th, w, h), sees = to.here && Math.abs(to.dx) < CF.SENTRY_SEES * SUB && Math.abs(to.dy) < 2 * TS;
	if (sees && to.dx && sign(to.dx) !== th.face) {   // you are behind it: it turns, slowly (its back is open a moment)
		if (++th.ax >= CF.SENTRY_TURN) { th.face = sign(to.dx); th.ax = 0; }
		return true;
	}
	th.ax = 0;
	if (sees && to.dx) { th.st = 2; const nx = th.x + th.face * CF.SENTRY_RUSH; if (!boxSolid(g, nx, th.y, w, h) && floorUnder(g, th.face > 0 ? nx + w - SUB : nx, th.y + h, SUB, true)) th.x = nx; return true; }
	th.st = 1;
	pace(th, g, w, h, CF.SENTRY_WALK);
	return true;
};
// the sentry's shield: a sword stroke at its front glances off
thingHooks.guard = (s, th) => {
	if (th.k === 'sentry' && !th.dead && th.stun === 0 && s.rev >= CLOCKFAUNA_REV) {
		const p = s.p, front = sign(p.x + (M.W >> 1) - (th.x + ((KINDS.sentry.w * SUB) >> 1))) === th.face;
		if (front) { s.fx.push({ k: 'clang', x: th.x + (th.face > 0 ? KINDS.sentry.w * SUB : 0), y: th.y + 8 * SUB, layer: th.layer, t: 12 }); p.vx = -p.face * 300; return true; }
	}
	return false;
};

wills.drone = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	th.vx = 0; th.vy = 0;
	const to = toPlayer(s, th, w, h);
	if (!to.here || Math.abs(to.dx) > CF.DRONE_SEES * SUB || Math.abs(to.dy) > CF.DRONE_SEES * SUB) return true;
	const vx = clamp(to.dx, -CF.DRONE_SPEED, CF.DRONE_SPEED), vy = clamp(to.dy - CF.DRONE_UP * SUB, -CF.DRONE_SPEED, CF.DRONE_SPEED) + fdiv(sin(th.age * 11 + th.id * 50) * 60, 256);
	if (!boxSolid(g, th.x + vx, th.y, w, h)) th.x += vx;
	if (!boxSolid(g, th.x, th.y + vy, w, h)) th.y += vy;
	if (to.dx) th.face = sign(to.dx);
	if (th.cool === 0 && Math.abs(to.dx) < 6 * SUB && to.dy > 0) { addThing(s, 'spark', th.x + (w >> 1), th.y + h + 4 * SUB, th.layer, { vy: 200, by: th.id, why: 'that a copper drone dropped' }); th.cool = CF.DRONE_EVERY; }
	return true;
};

wills.boiler = (s, th, g, w, h) => {
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const to = toPlayer(s, th, w, h);
	if (th.st === 2) {   // hissing: then it bursts
		if (--th.ax > 0) return true;
		burst(s, th, w, h);
		return true;
	}
	if (!to.here || Math.abs(to.dx) > CF.BOIL_SEES * SUB || Math.abs(to.dy) > 3 * TS) return true;
	if (to.dx) th.face = sign(to.dx);
	if (Math.abs(to.dx) < CF.BOIL_NEAR * SUB && Math.abs(to.dy) < 2 * TS) { th.st = 2; th.ax = CF.BOIL_HISS; return true; }
	const nx = th.x + th.face * CF.BOIL_WALK;
	if (!boxSolid(g, nx, th.y, w, h) && floorUnder(g, th.face > 0 ? nx + w - SUB : nx, th.y + h, SUB, true)) th.x = nx;
	return true;
};
function burst(s, th, w, h) {
	const cx = th.x + (w >> 1), cy = th.y + (h >> 1), R = CF.BOIL_REACH * SUB, src = { by: 'a boiler imp', verb: 'scalded by a boiler imp' };
	th.gone = 1; th.dead = 1;
	s.fx.push({ k: 'steam', x: cx, y: cy, layer: th.layer, t: 30 });
	eachSeat(s, () => {
		const p = s.p, px = p.x + (M.W >> 1), py = p.y + (height(p) >> 1);
		if (th.layer === s.layer && Math.abs(px - cx) < R && Math.abs(py - cy) < R && hurtPlayer(s, 1, src)) stunPlayer(s, 40, (sign(px - cx) || 1) * 700, -500, src);
	});
	for (const o of s.things) if (o !== th && !o.gone && !o.dead && o.layer === th.layer && KINDS[o.k].creature && !KINDS[o.k].boss && Math.abs(o.x + ((KINDS[o.k].w * SUB) >> 1) - cx) < R && Math.abs(o.y + ((KINDS[o.k].h * SUB) >> 1) - cy) < R) hurtCreature(s, o, 1, sign(o.x - cx) * 500, -400);
}

wills.magnet = (s, th, g, w, h) => {
	if (!onFloor(th, g, w, h)) return false;
	th.vx = 0;
	const to = toPlayer(s, th, w, h), p = s.p;
	if (onRow(to, CF.MAG_SEES) && to.dx) {
		th.face = sign(to.dx); th.st = 2;
		const pull = -sign(to.dx) * Math.min(CF.MAG_PULL, Math.abs(to.dx));
		if (p.mode !== 'climb' && p.mode !== 'hang' && !boxSolid(s.grids[s.layer], p.x + pull, p.y, M.W, height(p))) p.x += pull;   // (drawn in)
		return true;
	}
	th.st = 1;
	pace(th, g, w, h, CF.MAG_WALK);
	return true;
};

/** The automata's part each tick: a spark burns you where it touches, and is gone where it lands. */
export function stepClockFauna(s) {
	for (const th of s.things) {
		if (th.gone || th.k !== 'spark') continue;
		const K = KINDS.spark, w = K.w * SUB, h = K.h * SUB, g = s.grids[th.layer];
		let hit = false;
		eachSeat(s, () => { const p = s.p; if (!hit && th.layer === s.layer && p.x < th.x + w && th.x < p.x + M.W && p.y < th.y + h && th.y < p.y + height(p)) { hit = true; if (s.phase === 'play') hurtPlayer(s, 1, srcBite(th)); } });
		const landed = th.age > 2 && th.vy === 0 && floorUnder(g, th.x, th.y + h, w, true);
		if (hit || landed || th.age > CF.SPARK_LIFE) { s.fx.push({ k: 'chip', x: th.x + (w >> 1), y: th.y + h, layer: th.layer, t: 8 }); breakThing(s, th); }
	}
}

/** The automata laid on a Clockwork level as it is built (rules 28), on their own stream. */
export function placeClockFauna(lv, seed, level) {
	const g = lv.front, rng = streams(seed)('clockfauna:' + level), things = (lv.things = lv.things || []);
	const near = (x, y, d) => Math.abs(x - lv.entrance.x) + Math.abs(y - lv.entrance.y) < d;
	const taken = new Set(things.map((t) => t.x + ',' + t.y)), put = (k, x, y) => { taken.add(x + ',' + y); things.push({ k, x, y, hang: 0 }); };
	const floors = [], open = [];
	for (let y = 2; y < lv.h - 2; y++) for (let x = 2; x < lv.w - 2; x++) {
		if (taken.has(x + ',' + y) || near(x, y, 9) || g.get(x, y) !== EMPTY) continue;
		if (g.get(x, y - 1) === EMPTY && isSolid(g.get(x, y + 1))) floors.push({ x, y });
		if (g.get(x, y + 1) === EMPTY && g.get(x, y - 1) === EMPTY && g.get(x + 1, y) === EMPTY && g.get(x - 1, y) === EMPTY) open.push({ x, y });
	}
	rng.shuffle(floors); rng.shuffle(open);
	const pick = (list, n) => { const out = []; for (const q of list) { if (out.length >= n) break; if (!taken.has(q.x + ',' + q.y) && out.every((o) => Math.abs(o.x - q.x) + Math.abs(o.y - q.y) > 5)) { out.push(q); taken.add(q.x + ',' + q.y); } } return out; };
	for (const q of pick(floors, 3)) put('cogling', q.x, q.y);
	for (const q of pick(floors, 1)) put('hopper', q.x, q.y);
	for (const q of pick(floors, 1)) put('turret', q.x, q.y);
	for (const q of pick(floors, 1)) put('roller', q.x, q.y);
	if (level % 3 !== 1 || rng.chance(1, 2)) for (const q of pick(floors, 1)) put('sentry', q.x, q.y);
	for (const q of pick(open, 1)) put('drone', q.x, q.y);
	for (const q of pick(floors, 1)) put('boiler', q.x, q.y);
	for (const q of pick(floors, 1)) put('magnet', q.x, q.y);
	return lv;
}
