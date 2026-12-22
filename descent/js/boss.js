// descent/js/boss.js — the Gearmaw: what waits under the Rootworks. (Plans/DESCENT_PLAN.md sections 2 and 14; ours.)
//
// A jaw of gears on a floor it owns, in a hall made by hand (arena() below). It is ARMOURED: the sword, a stomp and
// thrown things ring off it, and only a bomb gets through (for 1). So you make it open itself:
//
//   PROWL   it rolls toward you. Touch it: 2 hearts, knocked flat.
//   WARN    it stops and shakes for two thirds of a second: it is about to
//   CHARGE  straight across the hall, fast, until it hits the wall. Be above it (the boards, the ledges) or behind it.
//   OPEN    it has crashed: its casing hangs open for nearly 3 s. NOW everything hurts it (the sword 1, a stomp 1, a
//           thrown thing 1, a bomb 3). The crash shakes rocks out of the roof: one over you (dust shows where), and
//           what falls stays, to throw.
//   below half its health it also SPITS gears at you while it prowls.
// When it breaks, its gold spills and the way out opens.
import { SUB, fdiv, sign } from '../../site/plat/fixed.js';
import { Grid } from '../../site/plat/grid.js';
import { T, EMPTY, ROCK, BORDER, LADDER, PLATFORM } from './tiles.js';
import { M, boxSolid } from './move.js';
import { KINDS, addThing } from './things.js';
import { spawnGold, roll } from './trade.js';
import { sitNear } from './team.js';

const TS = T * SUB;
export const BOSS = Object.freeze({
	HP: 12, RAGE_AT: 6,
	PROWL: 140, PROWL_TICKS: 210,   // subpixels a tick; how long before it charges
	WARN: 40, CHARGE: 920, OPEN: 170,
	SPIT_EVERY: 130, SPIT_FLIGHT: 21, ROCKS: 3, QUAKE: 34,   // a gear is in the air about 21 ticks; ticks of dust before a rock drops
	GOLD: 3000,
});
export const ST = Object.freeze({ PROWL: 0, WARN: 1, CHARGE: 2, OPEN: 3 });

const HALL = [
	'..............................',
	'..............................',
	'..............................',
	'..............................',
	'..............................',
	'..H===..................===H..',
	'..H........................H..',
	'..H........................H..',
	'..H..........====..........H..',
	'.EH....p.....r....r....p...H..',
	'##############################',
	'##############################',
];
/** The Gearmaw's hall (the same every run: a place to learn). */
export function arena() {
	const w = HALL[0].length + 2, h = HALL.length + 2, front = new Grid(w, h, { fill: EMPTY, outside: BORDER }), back = new Grid(w, h, { fill: ROCK, outside: BORDER });
	const lv = { w, h, front, back, entrance: { x: 2, y: 10 }, exit: { x: -9, y: -9 }, doors: [], things: [], traps: [], boss: 1, way: { x: w - 3, y: 10 } };
	for (let x = 0; x < w; x++) { front.set(x, 0, BORDER); front.set(x, h - 1, BORDER); }
	for (let y = 0; y < h; y++) { front.set(0, y, BORDER); front.set(w - 1, y, BORDER); }
	HALL.forEach((r, y) => [...r].forEach((c, x) => {
		front.set(x + 1, y + 1, c === '#' ? ROCK : c === 'H' ? LADDER : c === '=' ? PLATFORM : EMPTY);
		if (c === 'E') lv.entrance = { x: x + 1, y: y + 1 };
		if (c === 'p') lv.things.push({ k: 'pot', x: x + 1, y: y + 1, hang: 0, more: { loot: 1 } });
		if (c === 'r') lv.things.push({ k: 'rock', x: x + 1, y: y + 1, hang: 0 });
	}));
	lv.things.push({ k: 'gearmaw', x: w - 6, y: 10, hang: 0, more: { face: -1, cool: BOSS.PROWL_TICKS } });
	return lv;
}

/** The Gearmaw's will for one tick. (It moves itself: it never falls, and nothing pushes it.) */
export function thinkBoss(s, th, g, w, h) {
	sitNear(s, th.x, th.y, th.layer);   // (a team: it goes for the nearest)
	const p = s.p, dx = p.x + (M.W >> 1) - (th.x + (w >> 1));
	th.vx = 0; th.vy = 0;
	if (th.tp > 0) th.tp--;
	if (th.st === ST.OPEN) { if (--th.cool <= 0) { th.st = ST.PROWL; th.cool = BOSS.PROWL_TICKS; } return true; }
	if (th.st === ST.WARN) { if (--th.cool <= 0) th.st = ST.CHARGE; return true; }
	if (th.st === ST.CHARGE) {
		th.x += th.face * BOSS.CHARGE;
		if (boxSolid(g, th.x, th.y, w, h)) {
			// the wall: back out of it, hang open, and shake the roof
			th.x = th.face > 0 ? fdiv(th.x + w - 1, TS) * TS - w : (fdiv(th.x, TS) + 1) * TS;
			th.st = ST.OPEN; th.cool = BOSS.OPEN;
			s.fx.push({ k: 'thud', x: th.x + (w >> 1), y: th.y + (h >> 1), layer: th.layer, t: 26 });
			const cols = [fdiv(p.x + (M.W >> 1), TS)];   // one over you; the rest where the dice say
			while (cols.length < BOSS.ROCKS) cols.push(3 + roll(s, s.lvl.w - 6));
			for (const x of cols) s.quakes.push({ x: Math.max(2, Math.min(s.lvl.w - 3, x)), t: BOSS.QUAKE });
		}
		return true;
	}
	// prowling: toward you; then it stops and shakes
	if (dx) th.face = sign(dx);
	if (Math.abs(dx) > 6 * SUB) { th.x += th.face * BOSS.PROWL; if (boxSolid(g, th.x, th.y, w, h)) th.x -= th.face * BOSS.PROWL; }
	if (th.hp <= BOSS.RAGE_AT && th.cool % BOSS.SPIT_EVERY === BOSS.SPIT_EVERY - 1) {   // enraged: a gear, lobbed at you
		const gear = addThing(s, 'gear', th.x + (w >> 1) + th.face * 12 * SUB, th.y + 12 * SUB, th.layer, { vx: th.face * Math.max(300, Math.min(1400, fdiv(Math.abs(dx), BOSS.SPIT_FLIGHT))), vy: -700, by: th.id, why: 'spat by the Gearmaw' });   // aimed to come down where you stand (7 tiles at most)
		gear.face = th.face;
		s.fx.push({ k: 'twang', x: gear.x, y: gear.y, layer: th.layer, t: 10 });
	}
	if (--th.cool <= 0) { th.st = ST.WARN; th.cool = BOSS.WARN; }
	return true;
}

/** Around the Gearmaw: the rocks its crash shakes loose; its end. */
export function stepBoss(s) {
	if (!s.boss) return;
	if (s.quakes.length) {
		for (const q of s.quakes) if (--q.t <= 0) addThing(s, 'rock', q.x * TS + (TS >> 1), 2 * TS + 8 * SUB, 0, { vy: 200, why: 'shaken loose by the Gearmaw' });
		s.quakes = s.quakes.filter((q) => q.t > 0);
	}
	if (s.boss.dead) return;
	const th = s.things.find((t) => t.k === 'gearmaw');
	if (!th || !th.dead) return;
	s.boss.dead = 1;
	const w = KINDS.gearmaw.w * SUB, h = KINDS.gearmaw.h * SUB;
	spawnGold(s, th.x + (w >> 1), th.y + (h >> 1), th.layer, BOSS.GOLD);
	s.fx.push({ k: 'boom', x: th.x + (w >> 1), y: th.y + (h >> 1), layer: th.layer, t: 26 });
	th.gone = 1;
	s.lvl.exit = { x: s.boss.way.x, y: s.boss.way.y };   // the way out opens
	// (rules 15, the owner: cash out or go deeper) and beside it, the way DEEPER, into act 2
	if (s.rev >= 15) s.lvl.exit2 = { x: s.boss.way.x - 7, y: s.boss.way.y, to: 'deeper' };
}
