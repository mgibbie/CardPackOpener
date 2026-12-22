// descent/js/fauna.js — the Fungal Hollows' creatures, first four (rules 18; stage C: "about 8 per area ... each with its own
// behaviour"). Their wills are handed to creatures.js (wills), their kinds are things.js's. Whole numbers only.
//   SPORELING  a little cap on legs: it hops at you; killed (a stomp, the sword, a throw), it bursts into spores, so kill
//              it from afar, or be ready to sleep. The spores do not trouble it (fungus).
//   GLOWMOTH   drawn to your lantern: it hovers a few tiles off you, bobbing, and every few seconds swoops in to bite.
//   MOULD SLUG slow and harmless, but where it crawls it leaves creeping mould (hollows.js), up to a limit.
//   PUFF SPITTER rooted in a floor: it turns to face you and spits a spore ball that bursts where it lands or touches you.
import { SUB, fdiv, clamp, sign, sin } from '../../site/plat/fixed.js';
import { T, isSolid } from './tiles.js';
import { M, boxSolid, floorUnder, height } from './move.js';
import { wills } from './creatures.js';
import { KINDS, addThing, breakThing } from './things.js';
import { sitNear } from './team.js';
import { burst } from './hollows.js';

export const FAUNA_REV = 18;
export const FA = Object.freeze({
	SPORE_SEES: 7 * 16, SPORE_HOP_X: 380, SPORE_HOP_Y: 700, SPORE_REST: 60,
	MOTH_KEEP: 40, MOTH_SPEED: 150, MOTH_SWOOP: 330, MOTH_EVERY: 150, MOTH_SWOOP_FOR: 32, MOTH_SEES: 10 * 16,
	SLUG_SPEED: 40, SLUG_MOULD: 40,
	SPIT_SEES_X: 9 * 16, SPIT_SEES_Y: 4 * 16, SPIT_REST: 180, SPIT_VY: -520, SPIT_MAX_VX: 600, BALL_LIFE: 150,
});
const TS = T * SUB;
const onFloor = (th, g, w, h) => th.vy === 0 && floorUnder(g, th.x, th.y + h, w, true);
function toPlayer(s, th, w, h) {
	sitNear(s, th.x, th.y, th.layer);
	const p = s.p;
	return { dx: p.x + (M.W >> 1) - (th.x + (w >> 1)), dy: p.y + (height(p) >> 1) - (th.y + (h >> 1)), here: th.layer === s.layer && s.phase === 'play' };
}

wills.sporeling = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	if (!onFloor(th, g, w, h)) return false;
	const to = toPlayer(s, th, w, h);
	if (th.cool === 0 && to.here && Math.abs(to.dx) < FA.SPORE_SEES * SUB && Math.abs(to.dy) < 4 * 16 * SUB) {
		th.face = sign(to.dx) || th.face; th.vx = th.face * FA.SPORE_HOP_X; th.vy = -FA.SPORE_HOP_Y; th.cool = FA.SPORE_REST;
	}
	return false;
};

wills.moth = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	th.vx = 0; th.vy = 0;
	const to = toPlayer(s, th, w, h);
	let vx = 0, vy = fdiv(sin(th.age * 7) * 60, 256);
	if (to.here && Math.abs(to.dx) < FA.MOTH_SEES * SUB && Math.abs(to.dy) < FA.MOTH_SEES * SUB) {
		if (to.dx) th.face = sign(to.dx);
		if (th.st === 2) {   // swooping: straight at you, for a moment
			vx = clamp(to.dx, -FA.MOTH_SWOOP, FA.MOTH_SWOOP); vy = clamp(to.dy, -FA.MOTH_SWOOP, FA.MOTH_SWOOP);
			if (++th.ax >= FA.MOTH_SWOOP_FOR) { th.st = 1; th.ax = 0; th.cool = FA.MOTH_EVERY; }
		} else {   // hovering: a few tiles off, above and to the side, drawn to the lantern
			th.st = 1;
			const wantX = to.dx - sign(to.dx || 1) * FA.MOTH_KEEP * SUB, wantY = to.dy + 24 * SUB;
			vx = clamp(wantX, -FA.MOTH_SPEED, FA.MOTH_SPEED); vy += clamp(wantY, -FA.MOTH_SPEED, FA.MOTH_SPEED);
			if (th.cool === 0) { th.st = 2; th.ax = 0; }
		}
	}
	if (vx && !boxSolid(g, th.x + vx, th.y, w, h)) th.x += vx;
	if (vy && !boxSolid(g, th.x, th.y + vy, w, h)) th.y += vy;
	return true;
};

wills.slug = (s, th, g, w, h) => {
	if (!onFloor(th, g, w, h)) return false;
	const ahead = th.face > 0 ? th.x + w : th.x - 1, wall = isSolid(g.get(fdiv(ahead, TS), fdiv(th.y + h - 1, TS)));
	const edge = !floorUnder(g, th.face > 0 ? th.x + w : th.x - SUB, th.y + h, SUB, true);
	if (wall || edge) th.face = -th.face;
	th.x += th.face * FA.SLUG_SPEED;
	if (boxSolid(g, th.x, th.y, w, h)) { th.x -= th.face * FA.SLUG_SPEED; th.face = -th.face; }
	// its trail: mould on the tile it crawls over (the level's mould, hollows.js), up to a limit
	if (!th.layer && s.rev >= FAUNA_REV) {
		const tx = fdiv(th.x + (w >> 1), TS), ty = fdiv(th.y + h - 1, TS), k = tx + ',' + ty;
		if (!s.mould) s.mould = { at: [], max: 0 };
		if ((s.mould.trail || 0) < FA.SLUG_MOULD && !s.mould.at.includes(k) && !isSolid(g.get(tx, ty)) && isSolid(g.get(tx, ty + 1))) { s.mould.at.push(k); s.mould.trail = (s.mould.trail || 0) + 1; }
	}
	return true;
};

wills.spitter = (s, th, g, w, h) => {
	if (th.cool > 0) th.cool--;
	th.vx = 0;
	if (!onFloor(th, g, w, h)) return false;
	const to = toPlayer(s, th, w, h);
	if (!to.here || Math.abs(to.dx) > FA.SPIT_SEES_X * SUB || Math.abs(to.dy) > FA.SPIT_SEES_Y * SUB) return true;
	if (to.dx) th.face = sign(to.dx);
	if (th.cool === 0) {
		// an arc that comes down about where you stand: the time aloft is the rise and the fall of SPIT_VY
		const flight = fdiv(2 * -FA.SPIT_VY, 84);   // (things.js P.GRAV)
		const vx = clamp(fdiv(to.dx, Math.max(1, flight)), -FA.SPIT_MAX_VX, FA.SPIT_MAX_VX);
		addThing(s, 'sporeball', th.x + (w >> 1) + th.face * 6 * SUB, th.y + 4 * SUB, th.layer, { vx, vy: FA.SPIT_VY, by: th.id, why: 'a puff spitter\'s spore ball' });
		s.fx.push({ k: 'spit', x: th.x + (w >> 1), y: th.y, layer: th.layer, t: 10 });
		th.cool = FA.SPIT_REST;
	}
	return true;
};

/** One tick of what the wills can't do alone: a sporeling killed bursts; a spore ball bursts where it lands or touches. */
export function stepFauna(s) {
	for (const th of s.things) {
		if (th.gone) continue;
		const K = KINDS[th.k];
		if (th.k === 'sporeling' && th.dead && th.st !== 9) { th.st = 9; burst(s, th.x + ((K.w * SUB) >> 1), th.y + ((K.h * SUB) >> 1), th.layer); }
		else if (th.k === 'sporeball') {
			const w = K.w * SUB, h = K.h * SUB, g = s.grids[th.layer], p = s.p;
			const touching = th.layer === s.layer && p.x < th.x + w && th.x < p.x + M.W && p.y < th.y + h && th.y < p.y + height(p);
			const landed = th.age > 3 && th.vy === 0 && floorUnder(g, th.x, th.y + h, w, true);
			const walled = boxSolid(g, th.x + sign(th.vx) * SUB, th.y, w, h);
			if (touching || landed || walled || th.age > FA.BALL_LIFE) breakThing(s, th);
		}
	}
}
