// descent/js/harm.js — health, death, and the story of how it happened (Plans/DESCENT_PLAN.md sections 3, 5 and 9).
//
//   hurtPlayer(s, hearts, src, { kill })   takes health (not while still blinking from the last hit, unless it kills)
//   note(s, 'flat', src)                   the log the death recap is written from: the last few things that happened
//   recap(s)                               "Knocked flat by a pot that fell from a burning rope, then bitten by a cave rat."
//   stepHollowing(s)                       after 3:00 on a level a shade drifts in through the rock and kills on touch
//
// A SOURCE says what did it, two ways: { by: 'a cave rat', verb: 'bitten by a cave rat' }. `by` reads after
// "knocked flat by ...", `verb` stands alone. Both are plain text kept in the state, so a replay tells the same story.
import { SUB, isqrt, muldiv } from '../../site/plat/fixed.js';
import { T } from './tiles.js';
import { M, height } from './move.js';
import { eachSeat, sitNear, isOut, down } from './team.js';

export const H = Object.freeze({
	HEARTS: 4,
	STUN: 72,                // 1.2 s flat
	BLINK: 60,               // ticks safe after a hit
	RECAP_WINDOW: 240,       // a knock-down this long before the death is part of its story
	WARN: 150 * 60, HOLLOW: 180 * 60,   // 2:30 the warning, 3:00 the Hollowing
	SHADE_SPEED: 128, SHADE_R: 12, SHADE_GROW: 300, SHADE_MAX: 44,   // half a pixel a tick; 12 px, a pixel more every 5 s, up to 44
});

export const NAMES = Object.freeze({ cogling: 'a cogling', hopper: 'a spring hopper', turret: 'a brass turret', bolt: 'a brass bolt', roller: 'a roller', sentry: 'a sentry', drone: 'a copper drone', spark: 'a spark', boiler: 'a boiler imp', magnet: 'a magnet bot', mole: 'a rock mole', golem: 'a crystal golem', sapper: 'a kobold sapper', glint: 'a glint fly', miner: 'a lost miner', worm: 'a tunnel worm', ram: 'a quartz ram', slime: 'a geode slime', slimelet: 'a geode slime', wraith: 'an ice wraith', spinner: 'a rime spinner', web: 'a frost web', crab: 'a shardcrab', shard: 'an ice shard', tortoise: 'a glacier tortoise', rimewing: 'a rimewing', seal: 'a skate seal', lurker: 'a snow lurker', brute: 'a frost brute', snowball: 'a snowball', icicle: 'an icicle', puff: 'a puffball', sporeball: 'a spore ball', sporeling: 'a sporeling', moth: 'a glowmoth', slug: 'a mould slug', spitter: 'a puff spitter', shambler: 'a shroom shambler', mycelid: 'a mycelid', beetle: 'a hollow beetle', toad: 'a cap toad', rock: 'a rock', pot: 'a pot', skull: 'a skull', bomb: 'a bomb', arrow: 'an arrow', rat: 'a cave rat', wing: 'a gloomwing', spider: 'a threadling', maw: 'a maw toad',
	gearmaw: 'the Gearmaw', mothercap: 'Mother Cap', gear: 'a gear', eel: 'an eel', grasp: 'a grasper', ember: 'an ember', armour: 'a suit of armour', slab: 'a slab', stone: 'a rolling stone', idol: 'an idol', relic: 'a seal', wisp: 'a wisp',
	keeper: 'a tollkeeper', pal: 'a lost companion', strider: 'a cave strider', gold: 'a nugget', chest: 'a chest', crypt: 'a crypt', key: 'a key', box: 'a lockbox', item: 'a crate' });
/** A thing as a source: "a pot that fell from a burning rope". */
export function srcThing(th, creature) {
	const name = NAMES[th.k] + (th.why ? ' ' + th.why : '');
	return { by: name, verb: (th.k === 'arrow' ? 'shot by ' : creature ? 'hit by ' : 'struck by ') + name };
}
export const srcBite = (th) => ({ by: NAMES[th.k], verb: (th.k === 'maw' ? 'swallowed by ' : th.k === 'keeper' ? 'struck down by ' : th.k === 'gearmaw' ? 'ground up by ' : th.k === 'armour' ? 'struck down by ' : th.k === 'wisp' ? 'chilled by ' : 'bitten by ') + NAMES[th.k] });
export const srcBlast = (mine, chained) => { const b = 'the blast of ' + (mine ? 'your own bomb' : 'a bomb') + (chained ? ' (set off by another)' : ''); return { by: b, verb: 'caught in ' + b }; };
export const SRC = Object.freeze({
	spikes: { by: 'spikes', verb: 'fell on spikes' },
	fall: { by: 'a long fall', verb: 'killed by a long fall' },
	fire: { by: 'fire', verb: 'burned to death' },
	hollowing: { by: 'the Hollowing', verb: 'taken by the Hollowing' },
});

export function note(s, e, src) {
	s.hist.push({ t: s.total, e, by: src.by, verb: src.verb });
	if (s.hist.length > 8) s.hist.shift();
}

/** The death, told: the blow that did it, and the knock-down that set it up if there was one. */
export function recap(s) {
	const last = s.hist[s.hist.length - 1];
	if (!last) return '';
	const cap = (t) => t[0].toUpperCase() + t.slice(1);
	let flat = null;
	for (let i = s.hist.length - 2; i >= 0 && !flat; i--) { const h = s.hist[i]; if (h.e === 'flat' && last.t - h.t <= H.RECAP_WINDOW && h.by !== last.by) flat = h; }
	return flat ? cap('knocked flat by ' + flat.by + ', then ' + last.verb + '.') : cap(last.verb + '.');
}

/** -> true if it landed. { kill: true } ends the run whatever the health (spikes, the Hollowing). */
export function hurtPlayer(s, hearts, src, opts = {}) {
	const p = s.p;
	if (s.phase !== 'play' || isOut(s)) return false;
	if (p.inv > 0 && !opts.kill && !opts.through) return false;
	const ridden = p.mount ? s.things.find((t) => t.id === p.mount) : null;
	if (p.mount && !opts.kill && !opts.through && !(ridden && ridden.k === 'cart' && s.rev >= 26)) {   // the strider takes the first hit for you, and that is the end of it (from rules 26 a mine cart does not: you take it; on rules 25 it broke)
		const th = ridden;
		p.mount = 0; p.inv = H.BLINK;
		if (th) { th.held = 0; th.dead = 1; th.hp = 0; th.stun = H.STUN; th.vy = -400; }
		return true;
	}
	p.hp = opts.kill ? 0 : Math.max(0, p.hp - hearts);
	if (p.hp <= 0 && p.ward) { p.ward = 0; p.hp = 1; p.inv = H.BLINK * 2; note(s, 'hurt', src); s.fx.push({ k: 'stomp', x: p.x, y: p.y, layer: s.layer, t: 10 }); return true; }   // the Seal of the Archive: once, death passes you by
	if (!opts.through) p.inv = H.BLINK;
	note(s, p.hp <= 0 ? 'dead' : 'hurt', src);
	if (p.hp <= 0) { const d = { level: s.level, t: s.t, total: s.total, text: recap(s) }; if (s.team) down(s, d); else { s.phase = 'dead'; s.death = d; } }
	return true;
}

/** A creature takes damage: stunned, pushed, and dead at 0 (its body stays: it can be carried). */
export function hurtCreature(s, th, n, kx, ky) {
	if (th.dead || th.k === 'wisp') return;   // (nothing harms a wisp)
	if (th.k === 'gearmaw' || th.k === 'mothercap') {   // armoured unless it hangs open (the Gearmaw: st 3; Mother Cap breathing: st 2): then everything bites; else only a bomb does, for 1
		if (th.st !== (th.k === 'gearmaw' ? 3 : 2)) { if (n < 3) { s.fx.push({ k: 'clang', x: th.x + 15 * SUB, y: th.y + 6 * SUB, layer: th.layer, t: 12 }); return; } n = 1; }
		th.hp -= n; th.tp = 12;   // (tp: ticks it flashes for, on the page)
		if (th.hp <= 0) { th.hp = 0; th.dead = 1; }
		return;
	}
	th.hp -= n; th.stun = H.STUN; th.vx += kx; th.vy += ky; th.st = 1;   // (st 1: a roosting gloomwing wakes, a threadling lets go, a companion stops staying)
	if (th.k === 'keeper') s.guild.hostile = 1;   // harm a tollkeeper and the whole guild knows
	if (th.hp <= 0) {
		th.dead = 1; th.hp = 0; th.fire = Math.min(th.fire, 30);
		if (th.k === 'pal') eachSeat(s, () => { s.p.curse = Math.max(s.p.curse, 1); });   // your companion died: you are cursed
		eachSeat(s, () => { if (s.p.mount === th.id) { s.p.mount = 0; th.held = 0; } });
	}
}

/** Knocks the adventurer flat: things.js moves the body until they get up. src (optional) goes in the death log. */
export function stunPlayer(s, ticks, kx, ky, src) {
	const p = s.p;
	if (s.phase !== 'play' || isOut(s)) return;
	if (p.mode !== 'crawl' && p.mode !== 'stun') p.y += M.H - M.HC;   // the box drops to its low shape, feet where they were
	p.mode = 'stun'; p.stun = Math.max(p.stun, ticks); p.vx = kx; p.vy = ky;
	p.rise = 0; p.look = 0; p.swing = 0; p.buffer = 0; p.coyote = 0;
	if (p.hold) { const th = s.things.find((t) => t.id === p.hold); if (th) { th.held = 0; th.by = -1; th.vx = kx >> 1; th.vy = -200; } p.hold = 0; }
	if (src) note(s, 'flat', src);
}

/** The Hollowing: our own time pressure. A dark mass that comes through the rock for anyone who stays too long. */
/** When the Hollowing comes on this level (a heavy curse brings it a minute sooner). */
export const hollowAt = (s) => { let heavy = false; eachSeat(s, () => { if (s.p.curse === 2) heavy = true; }); return H.HOLLOW - (heavy ? 3600 : 0); };
export function stepHollowing(s) {
	if (s.t < hollowAt(s)) return;
	if (s.team && !sitNear(s, s.shade ? s.shade.x : 0, s.shade ? s.shade.y : 0, -1)) return;   // it comes for whoever is nearest
	const p = s.p, px = p.x + (M.W >> 1), py = p.y + (height(p) >> 1);
	if (!s.shade) {
		// it enters from the level's edge furthest from the adventurer, at their height
		const W = s.lvl.w * T * SUB, fromLeft = px > (W >> 1);
		s.shade = { x: fromLeft ? 0 : W, y: py, r: H.SHADE_R, t: 0 };
	}
	const sh = s.shade;
	sh.t++;
	if (sh.t % H.SHADE_GROW === 0 && sh.r < H.SHADE_MAX) sh.r++;
	const dx = px - sh.x, dy = py - sh.y, d = isqrt(dx * dx + dy * dy);
	if (d > H.SHADE_SPEED) { sh.x += muldiv(dx, H.SHADE_SPEED, d); sh.y += muldiv(dy, H.SHADE_SPEED, d); } else { sh.x = px; sh.y = py; }
	// touch: the mass against the adventurer's box
	const nx = Math.max(p.x, Math.min(sh.x, p.x + M.W)), ny = Math.max(p.y, Math.min(sh.y, p.y + height(p))), ex = sh.x - nx, ey = sh.y - ny, r = sh.r * SUB;
	if (ex * ex + ey * ey <= r * r) hurtPlayer(s, 99, SRC.hollowing, { kill: true });
}
