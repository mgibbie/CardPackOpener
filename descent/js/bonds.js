// descent/js/bonds.js — shrines, curses and poison; companions; the mount. (Plans/DESCENT_PLAN.md sections 5 and 6.)
//
//   SHRINES    an old altar. Lay a DEAD creature on it for favour (a rat, gloomwing or threadling 1; a maw toad 3; a
//              tollkeeper 4). Every 3 favour is a BOON: a curse lifted, or poison cured, or a heart, or bombs or ropes.
//              THE BIGGER OFFERING: lay a living companion on it and the game asks, once. Yes: 2 hearts, 3 bombs, 3
//              ropes, and a HEAVY CURSE.
//   CURSES     a curse halves what gold is worth to you until a boon lifts it (you are cursed if your companion dies).
//              A heavy curse quarters it, and brings the Hollowing a minute sooner.
//   POISON     a threadling's bite. It takes a heart every 12 s until cured: a boon, or an antidote from the guild.
//   COMPANIONS a lost hound, owl or cat, hidden in most levels. It follows you, and can be carried. Bring it to the
//              exit: +1 heart. It can be hurt, thrown, offered, or left behind.
//   THE MOUNT  the cave strider. Door at one rides it: faster, a higher jump, a kick for a sword, and it takes the first
//              hit for you. Door again (or Down + Jump) gets off. You can not crawl, climb or catch ledges while riding.
import { SUB, fdiv } from '../../site/plat/fixed.js';
import { T } from './tiles.js';
import { M, height, grounded } from './move.js';
import { H, hurtPlayer } from './harm.js';
import { KINDS, thingById } from './things.js';
import { TD, roll } from './trade.js';
import { CW, heroOf } from './crew.js';
import { eachSeat, sitNear, unhold } from './team.js';

const TS = T * SUB;
export const BD = Object.freeze({
	FAVOUR: { rat: 1, wing: 1, spider: 1, maw: 3, keeper: 4, strider: 2 },
	BOON_AT: 3,
	POISON_EVERY: 12 * 60,
	HEAVY_HOLLOW: 60 * 60,     // a heavy curse brings the Hollowing this much sooner
	EXIT_NEAR: 3 * 16,         // pixels from the exit a companion counts as brought there
});
const SRC_POISON = { by: 'poison', verb: 'poisoned by a threadling' };
const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;

/** The plain boon: the first thing you need. -> its name (for the page) */
export function boon(s) {
	const p = s.p;
	let got;
	if (p.curse) { p.curse = 0; got = 'curse'; }
	else if (p.poison) { p.poison = 0; p.poisonT = 0; got = 'cure'; }
	else if (p.hp < H.HEARTS) { p.hp++; got = 'heart'; }
	else if (roll(s, 2)) { p.bombs += 2; got = 'bombs'; } else { p.ropes += 2; got = 'ropes'; }
	s.fx.push({ k: 'boon', x: p.x, y: p.y, layer: s.layer, t: 60, it: got });
	return got;
}
/** The bigger offering's price and prize. */
function greatBoon(s) {
	const p = s.p;
	p.hp = Math.min(TD.MAX_HP, p.hp + 2); p.bombs += 3; p.ropes += 3; p.curse = 2;
	s.fx.push({ k: 'boon', x: p.x, y: p.y, layer: s.layer, t: 90, it: 'great' });
}

/** The question on the screen is answered: Jump = yes, Swing = no. */
export function answer(s, yes) {
	const c = s.confirm;
	s.confirm = null;
	if (!c) return;
	const th = thingById(s, c.id);
	if (!yes || !th || th.gone) { s.asked = c.id; return; }   // (it is not asked again for this one)
	th.gone = 1;
	s.fx.push({ k: 'offer', x: th.x, y: th.y, layer: th.layer, t: 40 });
	greatBoon(s);
}

/** One tick of the altar, poison, and a companion's part at the exit. */
export function stepBonds(s) {
	const altar = s.lvl.shrine;
	// ---- the altar: what lies still on it is offered (a team: its boons go to whoever stands nearest)
	if (altar) {
		sitNear(s, altar.x * TS + (TS >> 1), altar.y * TS, 0);
		for (const th of s.things) {
			const K = KINDS[th.k];
			if (th.gone || th.held || th.layer !== 0 || !K.creature || th.vx !== 0 || th.vy !== 0) continue;
			const tx = fdiv(th.x + (K.w * SUB >> 1), TS), ty = fdiv(th.y + K.h * SUB - 1, TS);
			if (ty !== altar.y || Math.abs(tx - altar.x) > 0) continue;
			if (th.dead && BD.FAVOUR[th.k]) {
				th.gone = 1; s.favour += BD.FAVOUR[th.k];
				s.fx.push({ k: 'offer', x: th.x, y: th.y, layer: 0, t: 40 });
				while (s.favour >= BD.BOON_AT) { s.favour -= BD.BOON_AT; boon(s); }
			} else if (th.k === 'pal' && !th.dead && s.asked !== th.id && !s.confirm) s.confirm = s.team ? { kind: 'offer', id: th.id, seat: s.seat } : { kind: 'offer', id: th.id };
		}
	}
	// ---- poison
	eachSeat(s, () => {
		const p = s.p;
		if (p.poison && s.phase === 'play' && --p.poisonT <= 0) { p.poisonT = BD.POISON_EVERY; hurtPlayer(s, 1, SRC_POISON, { through: true }); }
	});
}

/** A companion at the exit when you leave: each one brought there gives a heart. -> how many */
export function companionsHome(s) {
	const p = s.p, ex = s.lvl.exit;
	let n = 0;
	for (const th of s.things) {
		if (th.k !== 'pal' || th.gone || th.dead) continue;
		const at = (e) => !!e && th.layer === 0 && Math.abs(th.x + 5 * SUB - (e.x * TS + (TS >> 1))) <= BD.EXIT_NEAR * SUB && Math.abs(th.y - e.y * TS) <= 2 * TS;
		const near = at(ex) || (s.rev >= CW.REV && at(s.lvl.exit2));   // (either way down, where there are two)
		if (th.held || near) { n++; th.gone = 1; unhold(s, th.id); if (heroOf(th)) s.rescued = heroOf(th); }   // (an adventurer out of a crypt: crew.js)
	}
	if (n) { p.hp = Math.min(TD.MAX_HP, p.hp + n); s.saved += n; }
	return n;
}

// ---------------------------------------------------------------- the mount
/** A strider the adventurer could get on. */
export function mountAt(s) {
	const p = s.p;
	if (p.mount || p.hold || p.mode !== 'ground' || !grounded(p, s.grids[s.layer])) return null;
	return s.things.find((t) => (t.k === 'strider' || t.k === 'cart') && !t.gone && !t.dead && t.stun === 0 && t.layer === s.layer && overlap(p.x - 4 * SUB, p.y, M.W + 8 * SUB, height(p), t.x, t.y, KINDS[t.k].w * SUB, KINDS[t.k].h * SUB)) || null;
}
export function ride(s, th) { s.p.mount = th.id; th.held = 2; th.vx = 0; th.vy = 0; }
export function dismount(s) {
	const p = s.p, th = thingById(s, p.mount);
	p.mount = 0;
	if (th) { th.held = 0; th.vx = 0; th.vy = 0; th.cool = 60; }
}
/** While ridden, the strider is under you. */
export function stepMount(s) {
	const p = s.p;
	if (!p.mount) return;
	const th = thingById(s, p.mount);
	if (!th || th.gone || th.dead) { p.mount = 0; if (th) th.held = 0; return; }
	if (p.mode === 'stun' || p.mode === 'crawl' || p.mode === 'climb' || p.mode === 'hang' || p.mode === 'mantle') { dismount(s); return; }
	th.layer = s.layer; th.face = p.face; th.vx = 0; th.vy = 0;
	th.x = p.x + ((M.W - KINDS[th.k].w * SUB) >> 1); th.y = p.y + height(p) - KINDS[th.k].h * SUB;   // (a strider, or a mine cart: mines.js)
}
