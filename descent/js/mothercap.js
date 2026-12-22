// descent/js/mothercap.js — MOTHER CAP, act 2's boss (rules 29; the owner's pick 2026-12-22). Below the Clockwork Depths, in
// a grotto at the heart of the mycelium that feeds the Hollows. Whole numbers only.
//
// A great mushroom ROOTED in the middle of her grotto: she never moves, and her touch is 2 hearts and a knock. Her cap is
// tough: the sword, a stomp and thrown things do nothing; only a bomb gets through (for 1). So you wait for her to breathe:
//
//   REST    she broods, and buds a sporeling now and then (two at most).
//   VOLLEY  she heaves and lobs spore balls at you, one after another (three; five once she is below half).
//   BREATHE her gills open under her cap, glowing, for 2.5 s: NOW everything hurts her (the sword 1, a stomp 1, a thrown
//           thing 1, a bomb 3), and she can not bite.
//   ROOTS   the floor rumbles under you (and, below half, either side of you), and roots burst up: 2 hearts, knocked flat.
//           Move.
// When she falls her gold spills and the way out opens. (There is no deeper, yet: she is the end of act 2.)
import { SUB, fdiv, sign } from '../../site/plat/fixed.js';
import { Grid } from '../../site/plat/grid.js';
import { T, EMPTY, ROCK, BORDER, LADDER, PLATFORM } from './tiles.js';
import { M, height } from './move.js';
import { wills } from './creatures.js';
import { KINDS, addThing } from './things.js';
import { spawnGold } from './trade.js';
import { sitNear, eachSeat } from './team.js';
import { hurtPlayer, stunPlayer } from './harm.js';
import { lob } from './fauna.js';

export const MOTHER_REV = 29;
export const MC = Object.freeze({
	HP: 14, RAGE_AT: 7,
	REST: 170, BUD_EVERY: 200, BUDS: 2,
	VOLLEY: 3, VOLLEY_RAGE: 5, SHOT_EVERY: 16,
	BREATHE: 150,
	ROOT_WARN: 40, ROOT_UP: 24, ROOT_TALL: 3, ROOT_HURT: 2, ROOT_SPREAD: 3,
	GOLD: 4000, STARS: 25,
});
export const MS = Object.freeze({ REST: 0, VOLLEY: 1, BREATHE: 2, ROOTS: 3 });
const TS = T * SUB;
export const ROOTS = Object.freeze({ by: 'Mother Cap\'s roots', verb: 'run through by Mother Cap\'s roots' });

const GROTTO = [
	'..............................',
	'..............................',
	'..............................',
	'.....====............====.....',
	'..............................',
	'..H=====............=====H....',
	'..H......................H....',
	'..H......................H....',
	'..H......................H....',
	'.EH...p..r..........r..p.H....',
	'##############################',
	'##############################',
];
/** Mother Cap's grotto (the same every run). Its look is the Hollows'. */
export function grotto() {
	const w = GROTTO[0].length + 2, h = GROTTO.length + 2, front = new Grid(w, h, { fill: EMPTY, outside: BORDER }), back = new Grid(w, h, { fill: ROCK, outside: BORDER });
	const lv = { w, h, front, back, area: 'hollows', entrance: { x: 2, y: 10 }, exit: { x: -9, y: -9 }, doors: [], things: [], traps: [], boss: 2, way: { x: w - 3, y: 10 } };
	for (let x = 0; x < w; x++) { front.set(x, 0, BORDER); front.set(x, h - 1, BORDER); }
	for (let y = 0; y < h; y++) { front.set(0, y, BORDER); front.set(w - 1, y, BORDER); }
	GROTTO.forEach((r, y) => [...r].forEach((c, x) => {
		front.set(x + 1, y + 1, c === '#' ? ROCK : c === 'H' ? LADDER : c === '=' ? PLATFORM : EMPTY);
		if (c === 'E') lv.entrance = { x: x + 1, y: y + 1 };
		if (c === 'p') lv.things.push({ k: 'pot', x: x + 1, y: y + 1, hang: 0, more: { loot: 1 } });
		if (c === 'r') lv.things.push({ k: 'rock', x: x + 1, y: y + 1, hang: 0 });
	}));
	lv.things.push({ k: 'mothercap', x: 16, y: 10, hang: 0, more: { face: -1, cool: MC.REST } });
	return lv;
}

/** Her will for one tick. (Rooted: she moves herself, which is to say not at all.) ax: shots left / the roots' column;
 *  ay: ticks to the next bud. */
wills.mothercap = (s, th, g, w, h) => {
	sitNear(s, th.x, th.y, th.layer);
	const p = s.p, dx = p.x + (M.W >> 1) - (th.x + (w >> 1)), rage = th.hp <= MC.RAGE_AT;
	th.vx = 0; th.vy = 0;
	if (th.tp > 0) th.tp--;
	if (dx) th.face = sign(dx);
	if (th.st === MS.REST) {
		if (++th.ay >= MC.BUD_EVERY) {   // a bud
			th.ay = 0;
			if (s.things.filter((o) => o.k === 'sporeling' && !o.gone && !o.dead).length < MC.BUDS) addThing(s, 'sporeling', th.x + (w >> 1) + th.face * 14 * SUB, th.y + 10 * SUB, th.layer, { vx: th.face * 300, vy: -500 });
		}
		if (--th.cool <= 0) { th.st = MS.VOLLEY; th.ax = rage ? MC.VOLLEY_RAGE : MC.VOLLEY; th.cool = 1; }
		return true;
	}
	if (th.st === MS.VOLLEY) {
		if (--th.cool > 0) return true;
		const aim = lob(dx + (th.ax % 3 - 1) * 12 * SUB, 700, 880);
		addThing(s, 'sporeball', th.x + (w >> 1), th.y + 4 * SUB, th.layer, { vx: aim.vx, vy: aim.vy, by: th.id, why: 'that Mother Cap heaved' });
		s.fx.push({ k: 'twang', x: th.x + (w >> 1), y: th.y, layer: th.layer, t: 10 });
		if (--th.ax > 0) { th.cool = MC.SHOT_EVERY; return true; }
		th.st = MS.BREATHE; th.cool = MC.BREATHE;
		return true;
	}
	if (th.st === MS.BREATHE) {
		if (--th.cool <= 0) {   // her gills close; the roots come for you
			th.st = MS.ROOTS; th.cool = MC.ROOT_WARN + MC.ROOT_UP; th.ax = fdiv(p.x + (M.W >> 1), TS);
			const floorY = (s.lvl.h - 3) * TS;
			for (const c of rage ? [th.ax - MC.ROOT_SPREAD, th.ax, th.ax + MC.ROOT_SPREAD] : [th.ax]) if (c > 1 && c < s.lvl.w - 2) s.fx.push({ k: 'rumble', x: c * TS + (TS >> 1), y: floorY - 2 * TS, layer: th.layer, t: MC.ROOT_WARN });
		}
		return true;
	}
	// ROOTS: a warning, then they burst up for a moment
	th.cool--;
	if (th.cool === MC.ROOT_UP) {
		const cols = rage ? [th.ax - MC.ROOT_SPREAD, th.ax, th.ax + MC.ROOT_SPREAD] : [th.ax], floor = (s.lvl.h - 3) * TS;
		for (const c of cols) if (c > 1 && c < s.lvl.w - 2) s.fx.push({ k: 'roots', x: c * TS + (TS >> 1), y: floor, layer: th.layer, t: MC.ROOT_UP });
	}
	if (th.cool < MC.ROOT_UP && th.cool > 0) {
		const cols = rage ? [th.ax - MC.ROOT_SPREAD, th.ax, th.ax + MC.ROOT_SPREAD] : [th.ax], floor = (s.lvl.h - 3) * TS;
		eachSeat(s, () => {
			const q = s.p;
			if (s.phase !== 'play' || th.layer !== s.layer) return;
			for (const c of cols) if (q.x < (c + 1) * TS && c * TS < q.x + M.W && q.y + height(q) > floor - MC.ROOT_TALL * TS && hurtPlayer(s, MC.ROOT_HURT, ROOTS)) { stunPlayer(s, 50, (sign(q.x + (M.W >> 1) - (c * TS + (TS >> 1))) || 1) * 500, -900, ROOTS); break; }
		});
	}
	if (th.cool <= 0) { th.st = MS.REST; th.cool = MC.REST; }
	return true;
};

/** Her end: her gold spills, and the way out opens. */
export function stepMother(s) {
	if (!s.boss || s.boss.dead) return;
	const th = s.things.find((t) => t.k === 'mothercap');
	if (!th || !th.dead) return;
	s.boss.dead = 1;
	const w = KINDS.mothercap.w * SUB, h = KINDS.mothercap.h * SUB;
	spawnGold(s, th.x + (w >> 1), th.y + (h >> 1), th.layer, MC.GOLD);
	s.fx.push({ k: 'boom', x: th.x + (w >> 1), y: th.y + (h >> 1), layer: th.layer, t: 26 });
	for (const o of s.things) if (o.k === 'sporeling' && !o.dead) { o.dead = 1; o.hp = 0; }   // her brood withers with her
	th.gone = 1;
	s.lvl.exit = { x: s.boss.way.x, y: s.boss.way.y };   // the way out opens
}
