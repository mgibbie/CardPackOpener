// descent/js/creatures.js — what lives in the Rootworks, and what each one wants. (Plans/DESCENT_PLAN.md sections 3-4.)
// All four are Descent's own. A creature is a thing (things.js) with a will: think() is its will for one tick, and
// touch() is what happens where creatures and the adventurer meet.
//
//   cave rat    walks its ledge, turns at walls and edges; turns away from fire ahead; bolts when it burns. Bites: 1.
//   gloomwing   roosts under a roof until you come near, then flies at you; after a bite it climbs away for a moment.
//               Bites: 1. (It flies: no floor needed, but rock stops it.)
//   threadling  hangs on a thread you can see. Walk under it and it drops; on the floor it hops at you. Bites: 1.
//   eel         (the Cisterns) lives in water: it patrols its pool and darts at a swimmer. Bites: 1. Out of water it flops.
//   grasper     (the Cisterns) on a pool's floor. Swim over it and it holds you down for a second and a half: your
//               breath is the price. The sword makes it let go.
//   ember       (the Forge) a living coal. It hops at you; its touch burns (1), and it lights the wood it lands on.
//               Water kills it.
//   armour      (the Vaults) a suit of armour: a statue until you come within 3 tiles (or strike it). It lifts its head
//               for half a second, then walks at you, slowly, and never off a ledge. Strikes: 2 hearts and knocked flat.
//   wisp        (the Hidden Archive) it drifts at you through the rock itself, slowly, and nothing harms it. A touch
//               costs a heart, and that wisp backs away for 3 seconds.
//   maw toad    big and slow. Lunges when you are close: 2 hearts and knocked flat. It EATS a rat or a threadling it
//               touches, and then chews for a while with its guard down.
//
// The adventurer's answers: land on one (a STOMP: 2 damage, 1 to a maw toad, and you bounce), the sword, anything thrown.
import { SUB, fdiv, sign, clamp, sin } from '../../site/plat/fixed.js';
import { T, isSolid } from './tiles.js';
import { M, boxSolid, floorUnder, height } from './move.js';
import { H, hurtPlayer, hurtCreature, stunPlayer, srcBite } from './harm.js';
import { waterAt } from './liquid.js';
import { sitNear } from './team.js';

/** Bigger wills live in their own files and are handed in here (boss.js imports things.js, which imports this). */
export const wills = {};
/** What this file needs from things.js (which imports this file): set by things.js. */
export const hooks = { light: () => {} };

const TS = T * SUB;
export const C = Object.freeze({
	FIRE_FEAR: 3,           // tiles ahead a rat sees fire
	WING_WAKE: 6 * 16,      // pixels: a gloomwing wakes when you are this near (and not above it)
	WING_SPEED: 256, WING_AWAY: 70,
	SPIDER_UNDER: 14,       // pixels either side of its thread
	SPIDER_HOP: 55, SPIDER_SEES: 8 * 16,
	MAW_NEAR: 3 * 16, MAW_REST: 100, MAW_CHEW: 90, MAW_WALK: 90,
	KEEPER_SPEED: 330, PAL_SPEED: 300,
	ARMOUR_WAKE: 3 * 16, ARMOUR_RISE: 30, ARMOUR_SPEED: 120, ARMOUR_SEES: 8 * 16, ARMOUR_REST: 60,
	WISP_SPEED: 110, WISP_REST: 180,
	EEL_SPEED: 180, EEL_DART: 420, EEL_SEES: 5 * 16, GRASP_HOLD: 100, GRASP_REST: 120, GRASP_PULL: 240,
	STOMP_BOUNCE: 720, STOMP_REACH: 7,   // pixels of a creature's top that count as landing on it
	STOMP_AFTER_HIT: 30,    // ticks after being hurt before you can stomp again
});

const onFloor = (th, g, w, h) => th.vy === 0 && floorUnder(g, th.x, th.y + h, w, true);
/** A step along the floor, turning at walls and edges. */
function walk(th, g, w, h, speed) {
	const ahead = th.face > 0 ? th.x + w : th.x - 1, wall = isSolid(g.get(fdiv(ahead, TS), fdiv(th.y + h - 1, TS)));
	const edge = !floorUnder(g, th.face > 0 ? th.x + w : th.x - SUB, th.y + h, SUB, true);
	if (wall || edge) th.face = -th.face;
	th.x += th.face * speed;
	if (boxSolid(g, th.x, th.y, w, h)) { th.x -= th.face * speed; th.face = -th.face; }
	th.vx = 0;
}
/** Where the adventurer is from this creature, in subpixels (middle to middle), and whether they share a layer. */
function toPlayer(s, th, w, h) {
	sitNear(s, th.x, th.y, th.layer);   // (a team: the nearest of them is the one it minds)
	const p = s.p;
	return { dx: p.x + (M.W >> 1) - (th.x + (w >> 1)), dy: p.y + (height(p) >> 1) - (th.y + (h >> 1)), here: th.layer === s.layer };
}

/** One tick of a living, unstunned creature's will. -> true if it moved itself (so: no falling this tick). */
export function think(s, th, K, g, w, h) {
	if (wills[th.k]) return wills[th.k](s, th, g, w, h);
	if (th.cool > 0) th.cool--;
	if (th.k === 'rat') {
		if (!onFloor(th, g, w, h)) return false;
		if (th.fire === 0 && th.cool === 0) {
			const col = fdiv(th.x + (w >> 1), TS), row = fdiv(th.y + h - 1, TS);
			if (s.fires.some((f) => f.l === th.layer && Math.abs(f.y - row) <= 1 && (f.x - col) * th.face > 0 && (f.x - col) * th.face <= C.FIRE_FEAR)) { th.face = -th.face; th.cool = 30; }
		}
		walk(th, g, w, h, th.fire > 0 ? K.speed * 3 : K.speed);
		return true;
	}
	if (th.k === 'wing') {
		const to = toPlayer(s, th, w, h);
		if (th.st === 0) {   // roosting: it needs its roof, and wakes when you come near under it
			th.vx = 0; th.vy = 0;
			const roof = isSolid(g.get(fdiv(th.x + (w >> 1), TS), fdiv(th.y - 1, TS)));
			if (!roof || (to.here && Math.abs(to.dx) < C.WING_WAKE * SUB && to.dy > -16 * SUB && to.dy < 7 * 16 * SUB)) th.st = 1;
			return true;
		}
		// flying: at you, or (after a bite) up and away
		let vx, vy;
		if (th.cool > 0) { vx = -th.face * 150; vy = -C.WING_SPEED; }
		else if (!to.here) { vx = 0; vy = 0; }
		else { vx = clamp(to.dx, -C.WING_SPEED, C.WING_SPEED); vy = clamp(to.dy - 4 * SUB, -200, 200) + fdiv(sin(th.age * 9) * 90, 256); if (to.dx) th.face = sign(to.dx); }
		if (vx && !boxSolid(g, th.x + vx, th.y, w, h)) th.x += vx;
		if (vy && !boxSolid(g, th.x, th.y + vy, w, h)) th.y += vy;
		th.vx = 0; th.vy = 0;
		return true;
	}
	if (th.k === 'spider') {
		const to = toPlayer(s, th, w, h);
		if (th.st === 0) {   // on its thread: it drops when its roof goes, or when you walk under it
			th.vx = 0; th.vy = 0;
			if (!isSolid(g.get(th.ax, th.ay)) || (to.here && Math.abs(to.dx) < C.SPIDER_UNDER * SUB && to.dy > 0 && to.dy < 7 * 16 * SUB)) th.st = 1;
			return th.st === 0;
		}
		if (!onFloor(th, g, w, h)) return false;
		if (th.cool === 0 && to.here && Math.abs(to.dx) < C.SPIDER_SEES * SUB && Math.abs(to.dy) < 4 * 16 * SUB) { th.face = sign(to.dx) || th.face; th.vx = th.face * 520; th.vy = -820; th.cool = C.SPIDER_HOP; }
		return false;
	}
	if (th.k === 'wisp') {
		th.vx = 0; th.vy = 0;
		const to = toPlayer(s, th, w, h);
		if (!to.here || s.phase !== 'play') return true;
		const dir = th.cool > 0 ? -1 : 1;
		th.x = clamp(th.x + dir * clamp(to.dx, -C.WISP_SPEED, C.WISP_SPEED), TS, (s.lvl.w - 1) * TS - w);
		th.y = clamp(th.y + dir * clamp(to.dy, -C.WISP_SPEED, C.WISP_SPEED), TS, (s.lvl.h - 1) * TS - h);
		if (to.dx) th.face = sign(to.dx);
		return true;
	}
	if (th.k === 'armour') {
		if (!onFloor(th, g, w, h)) return false;
		th.vx = 0;
		const to = toPlayer(s, th, w, h);
		if (th.st === 0) {   // a statue
			if (to.here && s.phase === 'play' && Math.abs(to.dx) < C.ARMOUR_WAKE * SUB && Math.abs(to.dy) < 28 * SUB) { th.st = 1; th.ax = C.ARMOUR_RISE; th.face = sign(to.dx) || th.face; s.fx.push({ k: 'clang', x: th.x + (w >> 1), y: th.y, layer: th.layer, t: 12 }); }
			return true;
		}
		if (th.ax > 0) { th.ax--; return true; }   // lifting its head
		if (th.cool > 0 || !to.here || Math.abs(to.dx) > C.ARMOUR_SEES * SUB || Math.abs(to.dy) > 3 * 16 * SUB) return true;
		if (to.dx) th.face = sign(to.dx);
		if (!floorUnder(g, th.face > 0 ? th.x + w + C.ARMOUR_SPEED - 1 : th.x - C.ARMOUR_SPEED, th.y + h, 1, true)) return true;   // it does not step off a ledge
		th.x += th.face * C.ARMOUR_SPEED;
		if (boxSolid(g, th.x, th.y, w, h)) th.x -= th.face * C.ARMOUR_SPEED;
		return true;
	}
	if (th.k === 'ember') {
		const cx = fdiv(th.x + (w >> 1), TS), cy = fdiv(th.y + (h >> 1), TS);
		if (waterAt(s, th.layer, cx, cy)) { hurtCreature(s, th, 99, 0, 0); return false; }
		if (s.total % 8 === 0) hooks.light(s, th.layer, cx, fdiv(th.y + h, TS));   // the wood under it catches
		if (!onFloor(th, g, w, h)) return false;
		const to = toPlayer(s, th, w, h);
		if (th.cool === 0 && to.here && Math.abs(to.dx) < C.SPIDER_SEES * SUB && Math.abs(to.dy) < 4 * 16 * SUB) { th.face = sign(to.dx) || th.face; th.vx = th.face * 480; th.vy = -760; th.cool = 50; }
		return false;
	}
	if (th.k === 'eel') {
		const cx = fdiv(th.x + (w >> 1), TS), cy = fdiv(th.y + (h >> 1), TS);
		if (!waterAt(s, th.layer, cx, cy)) return false;   // out of water: it only flops about
		const to = toPlayer(s, th, w, h), hunt = to.here && s.p.swim === 1 && Math.abs(to.dx) < C.EEL_SEES * SUB && Math.abs(to.dy) < 40 * SUB;
		if (hunt && to.dx) th.face = sign(to.dx);
		const speed = hunt ? C.EEL_DART : C.EEL_SPEED, ahead = fdiv(th.face > 0 ? th.x + w + speed : th.x - speed, TS);
		if (isSolid(g.get(ahead, cy)) || !waterAt(s, th.layer, ahead, cy)) { if (!hunt) th.face = -th.face; }   // the end of its water
		else th.x += th.face * speed;
		if (hunt) { const vy = clamp(to.dy, -150, 150), ny = fdiv(th.y + vy + (h >> 1), TS); if (waterAt(s, th.layer, cx, ny) && !boxSolid(g, th.x, th.y + vy, w, h)) th.y += vy; }
		th.vx = 0; th.vy = 0;
		return true;
	}
	if (th.k === 'grasp') {
		if (!onFloor(th, g, w, h)) return false;
		th.vx = 0;
		const to = toPlayer(s, th, w, h), p = s.p;
		if (th.st === 2) {   // it has you
			if (--th.val <= 0 || !p.swim || !to.here || s.phase !== 'play') { th.st = 0; th.cool = C.GRASP_REST; return true; }
			p.vy = Math.max(p.vy, C.GRASP_PULL); p.buffer = 0;
			return true;
		}
		if (th.cool === 0 && to.here && p.swim === 1 && Math.abs(to.dx) < 20 * SUB && to.dy < 0 && to.dy > -48 * SUB) { th.st = 2; th.val = C.GRASP_HOLD; s.fx.push({ k: 'twang', x: th.x + (w >> 1), y: th.y, layer: th.layer, t: 10 }); }
		return true;
	}
	if (th.k === 'keeper') {
		if (!onFloor(th, g, w, h)) return false;
		const to = toPlayer(s, th, w, h);
		if (to.dx) th.face = sign(to.dx);
		if (!s.guild.hostile || !to.here) { th.vx = 0; return true; }   // at peace: behind the counter, watching you
		// hostile: it comes for you, and jumps what is in its way
		const ahead = th.face > 0 ? th.x + w : th.x - 1;
		if (isSolid(g.get(fdiv(ahead, TS), fdiv(th.y + h - 1, TS))) && th.cool === 0) { th.vy = -900; th.vx = th.face * C.KEEPER_SPEED; th.cool = 40; return false; }
		th.x += th.face * C.KEEPER_SPEED;
		if (boxSolid(g, th.x, th.y, w, h)) th.x -= th.face * C.KEEPER_SPEED;
		th.vx = 0;
		return true;
	}
	if (th.k === 'pal') {   // a companion: it comes to you when you are near, and hops what it can
		if (!onFloor(th, g, w, h)) return false;
		if (th.st === 2) { th.vx = 0; return true; }   // set down and told to stay (until picked up again)
		const to = toPlayer(s, th, w, h), far = Math.abs(to.dx);
		if (!to.here || far < 20 * SUB || far > 7 * 16 * SUB || Math.abs(to.dy) > 3 * 16 * SUB) { th.vx = 0; return true; }
		th.face = sign(to.dx);
		const ahead = th.face > 0 ? th.x + w : th.x - 1;
		if (isSolid(g.get(fdiv(ahead, TS), fdiv(th.y + h - 1, TS))) && th.cool === 0) { th.vy = -760; th.vx = th.face * C.PAL_SPEED; th.cool = 30; return false; }
		th.x += th.face * C.PAL_SPEED;
		if (boxSolid(g, th.x, th.y, w, h)) th.x -= th.face * C.PAL_SPEED;
		th.vx = 0;
		return true;
	}
	if (th.k === 'strider') {   // wild: it wanders its ledge. (Ridden, it is carried: bonds.js.)
		if (!onFloor(th, g, w, h)) return false;
		if (th.cool > 0) { th.vx = 0; return true; }
		walk(th, g, w, h, K.speed);
		return true;
	}
	if (th.k === 'maw') {
		if (!onFloor(th, g, w, h)) return false;
		if (th.cool > 0) { th.vx = 0; return true; }   // resting after a lunge, or chewing
		const to = toPlayer(s, th, w, h);
		if (to.here && Math.abs(to.dx) < C.MAW_NEAR * SUB && Math.abs(to.dy) < 24 * SUB) { th.face = sign(to.dx) || th.face; th.vx = th.face * 760; th.vy = -520; th.cool = C.MAW_REST; return false; }
		walk(th, g, w, h, C.MAW_WALK);
		return true;
	}
	return false;
}

const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;

/** Where creatures meet the adventurer (a stomp or a bite) and each other (the maw toad's dinner). input.jump: Jump is held. */
export function touch(s, KINDS, input) {
	const p = s.p;
	for (const th of s.things) {
		const K = KINDS[th.k];
		if (!K.creature || th.gone || th.dead || th.held) continue;
		if (K.friend) continue;                                   // a companion or a strider: neither stomped nor biting
		const w = K.w * SUB, h = K.h * SUB;
		// the maw toad eats what it reaches
		if (th.k === 'maw' && th.stun === 0 && th.cool === 0) {
			const prey = s.things.find((o) => o !== th && !o.gone && !o.held && o.layer === th.layer && KINDS[o.k].prey && overlap(th.x, th.y, w, h, o.x, o.y, KINDS[o.k].w * SUB, KINDS[o.k].h * SUB));
			if (prey) { prey.gone = 1; th.cool = C.MAW_CHEW; th.vx = 0; s.fx.push({ k: 'gulp', x: th.x + (w >> 1), y: th.y, layer: th.layer, t: 20 }); }
		}
		if (th.layer !== s.layer || s.phase !== 'play') continue;
		const ph = height(p);
		if (!overlap(th.x, th.y, w, h, p.x, p.y, M.W, ph)) continue;
		if (th.k === 'wisp') { if (th.cool === 0 && hurtPlayer(s, 1, srcBite(th))) th.cool = C.WISP_REST; continue; }   // no stomping a wisp
		if (th.k === 'lurker' && th.st === 0) continue;   // (rules 22) under the snow: unseen, it neither bites nor is stomped
		// landing on it: a stomp (also on a stunned one). Not in the moment after a hit: being knocked up by a bite and
		// coming down on the biter is not a stomp
		if (p.mode === 'air' && p.vy > 0 && p.inv <= H.BLINK - C.STOMP_AFTER_HIT && p.y + ph - th.y <= C.STOMP_REACH * SUB + p.vy) {
			hurtCreature(s, th, K.tough ? 1 : 2, 0, 0);
			p.vy = input && input.jump ? -M.JUMP : -C.STOMP_BOUNCE; p.rise = input && input.jump ? 1 : 0; p.fy = p.y + ph;
			s.fx.push({ k: 'stomp', x: th.x + (w >> 1), y: th.y, layer: th.layer, t: 10 });
			continue;
		}
		if (th.stun > 0 || !K.bite) continue;                     // (a grasper does not bite: it holds)
		if (th.k === 'gearmaw' && th.st === 3) continue;          // hanging open, it can not bite
		if (th.k === 'mothercap' && th.st === 2) continue;        // (rules 29) breathing, her gills open, she can not
		if (th.k === 'keeper' && !s.guild.hostile) continue;      // a tollkeeper at peace does you no harm
		if (th.k === 'armour' && (th.st === 0 || th.ax > 0)) continue;   // a statue, or one still lifting its head
		if (!hurtPlayer(s, K.bite, srcBite(th))) continue;
		if (th.k === 'spider' && s.phase === 'play' && !p.poison) { p.poison = 1; p.poisonT = 12 * 60; }   // its bite is poison (bonds.js)
		const dir = sign(p.x + (M.W >> 1) - (th.x + (w >> 1))) || 1;
		if (K.bite >= 2) stunPlayer(s, H.STUN, dir * 700, -500, srcBite(th));
		else if (p.mode !== 'stun') { if (p.mode === 'hang' || p.mode === 'climb' || p.mode === 'mantle') p.mode = 'air'; p.vx = dir * 520; p.vy = -380; }
		if (th.k === 'wing' || th.k === 'rimewing' || th.k === 'glint') th.cool = C.WING_AWAY;   // (a bat, or a glint fly: off a moment after a bite)
		if (K.cold) p.chill = 180;   // (rules 22) a cold bite: chilled (frost.js)
		if (th.k === 'maw') th.cool = C.MAW_REST;
		if (th.k === 'armour') th.cool = C.ARMOUR_REST;
	}
}
