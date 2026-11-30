// descent/js/trade.js — gold, and what it buys or costs: loot, chests, keys and lockboxes, and the Tollkeepers' Guild.
// (Plans/DESCENT_PLAN.md section 5: risk and greed. Gold is the score.)
//
//   GOLD      nuggets and gems are things you walk into. It lies on floors, sits in pots and chests, and runs in veins
//             through the rock (a bomb breaks it out). A curse cuts what a pick-up is worth (bonds.js).
//   CHESTS    Door at one (or the sword) opens it. A KEY carried to a LOCKBOX opens that: the level's richest prize.
//   THE GUILD a tollkeeper's stall behind a layer door. Carry an item to the counter and press Door to pay for it.
//             ROBBERY: take an unpaid item out of the stall, break one, or harm a tollkeeper, and every guild member is
//             hostile for the rest of the run, and an enforcer waits at the exit of every level after.
//
// Items become yours when paid for, or stolen: bombs (+3), ropes (+3), a heart tonic (+1 heart, up to 6), spring soles
// (a higher jump), an antidote.
import { SUB, fdiv } from '../../site/plat/fixed.js';
import { Rng } from '../../site/plat/rng.js';
import { T, GOLD } from './tiles.js';
import { M, height } from './move.js';
import { KINDS, hooks, addThing, thingById } from './things.js';
import { sitWho, unhold } from './team.js';

const TS = T * SUB;
export const TD = Object.freeze({
	NUGGET: 200, GEM: 800, VEIN: 300, CHEST: 900, LOCKBOX: 2400,
	GRAB_AFTER: 14,          // ticks before fresh gold can be picked up (so you see it fly)
	COUNTER: 3 * 16,         // pixels from the tollkeeper that count as "at the counter"
	MAX_HP: 6,
	ITEMS: { bombs: { name: 'bombs', price: 1500 }, ropes: { name: 'ropes', price: 1000 }, tonic: { name: 'a heart tonic', price: 2500 }, soles: { name: 'spring soles', price: 4000 }, antidote: { name: 'an antidote', price: 800 } },
});
const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
const box = (th) => [th.x, th.y, KINDS[th.k].w * SUB, KINDS[th.k].h * SUB];

/** The run's own dice, for what is rolled during play (kept in the state, so a replay rolls the same). */
export function roll(s, n) { const r = new Rng(0).restore(s.rs), v = r.int(n); s.rs = r.state; return v; }

/** Scatters gold worth `total` from a point: nuggets and gems that hop out and can then be walked into. */
export function spawnGold(s, cx, bottom, layer, total) {
	let left = total, i = 0;
	while (left > 0 && i < 8) {
		const val = left >= TD.GEM && (i % 2 === 0 || left > 1600) ? TD.GEM : Math.min(left, TD.NUGGET);
		const dir = i % 2 ? 1 : -1, th = addThing(s, 'gold', cx, bottom, layer, { val, vx: dir * (120 + roll(s, 260)), vy: -(500 + roll(s, 400)) });
		th.face = dir; left -= val; i++;
	}
	if (left > 0) addThing(s, 'gold', cx, bottom, layer, { val: left, vy: -500 });
}
/** What one pick-up is worth to this adventurer (a curse halves it; a heavy curse quarters it). */
export const worth = (s, val) => (s.p.curse === 2 ? val >> 2 : s.p.curse === 1 ? val >> 1 : val);

export function applyItem(s, th) {
	const p = s.p;
	if (th.it === 'bombs') p.bombs += 3; else if (th.it === 'ropes') p.ropes += 3;
	else if (th.it === 'tonic') p.hp = Math.min(TD.MAX_HP, p.hp + 1);
	else if (th.it === 'soles') p.soles = 1;
	else if (th.it === 'antidote') { p.poison = 0; p.poisonT = 0; }
	th.gone = 1; th.held = 0;
	if (p.hold === th.id) p.hold = 0;
	s.fx.push({ k: 'got', x: th.x, y: th.y, layer: th.layer, t: 30, it: th.it });
}

/** Robbery: the guild turns on you, for the rest of the run. */
export function rob(s) {
	if (s.guild.hostile) return;
	s.guild.hostile = 1;
	s.fx.push({ k: 'alarm', x: s.p.x, y: s.p.y, layer: s.layer, t: 90 });
}

/** The unpaid item in the adventurer's hands, if they are at the counter of a peaceful stall. */
export function atCounter(s) {
	const p = s.p, th = thingById(s, p.hold);
	if (!th || th.k !== 'item' || th.paid || !s.shop || s.guild.hostile) return null;
	const keeper = thingById(s, s.shop.keeper);
	if (!keeper || keeper.dead || keeper.layer !== s.layer) return null;
	const dx = keeper.x + (KINDS.keeper.w * SUB >> 1) - (p.x + (M.W >> 1)), dy = keeper.y - p.y;
	return Math.abs(dx) <= TD.COUNTER * SUB && Math.abs(dy) <= 24 * SUB ? th : null;
}
/** Door at the counter: pay for what you hold. -> true if it was bought */
export function buy(s, th) {
	const p = s.p;
	if (p.gold < th.price) { s.fx.push({ k: 'cant', x: p.x, y: p.y, layer: s.layer, t: 40 }); return false; }
	p.gold -= th.price; th.paid = 1;
	applyItem(s, th);
	return true;
}
/** A chest the adventurer stands at (Door opens it). */
export function chestAt(s) {
	const p = s.p;
	return s.things.find((t) => t.k === 'chest' && !t.gone && t.layer === s.layer && overlap(p.x, p.y, M.W, height(p), ...box(t))) || null;
}
export function openChest(s, th) {
	if (th.gone) return;
	th.gone = 1;
	spawnGold(s, th.x + (KINDS.chest.w * SUB >> 1), th.y + 4 * SUB, th.layer, TD.CHEST);
	if (roll(s, 4) === 0) addThing(s, 'item', th.x + (KINDS.chest.w * SUB >> 1), th.y, th.layer, { it: 'bombs', paid: 1, vy: -600 });
	s.fx.push({ k: 'shards', x: th.x + 7 * SUB, y: th.y + 5 * SUB, layer: th.layer, t: 18 });
}

/** One tick of gold, keys and the guild's watch over its stall. */
export function stepTrade(s) {
	for (const th of s.things) {
		if (th.gone) continue;
		// gold: walked into
		if (th.k === 'gold' && !th.held && th.age >= TD.GRAB_AFTER && s.phase === 'play' && sitWho(s, () => th.layer === s.layer && s.p.mode !== 'stun' && overlap(s.p.x, s.p.y, M.W, height(s.p), ...box(th)))) {
			s.p.gold += worth(s, th.val); th.gone = 1;
			s.fx.push({ k: 'coin', x: th.x, y: th.y, layer: th.layer, t: 16 });
			continue;
		}
		// a key that touches the lockbox (in your hands or thrown at it) opens it
		if (th.k === 'key') {
			const lock = s.things.find((b) => b.k === 'box' && !b.gone && b.layer === th.layer && overlap(...box(th), ...box(b)));
			if (lock) {
				th.gone = 1; lock.gone = 1; unhold(s, th.id);
				spawnGold(s, lock.x + (KINDS.box.w * SUB >> 1), lock.y + 4 * SUB, lock.layer, TD.LOCKBOX);
				s.fx.push({ k: 'shards', x: lock.x + 7 * SUB, y: lock.y + 6 * SUB, layer: lock.layer, t: 18 });
			}
		}
		// the stall: an unpaid item that leaves it is stolen
		if (th.k === 'item' && th.shop && !th.paid && s.shop) {
			const tx = fdiv(th.x + 5 * SUB, TS), ty = fdiv(th.y + 5 * SUB, TS), b = s.shop;
			if (th.layer !== b.layer || tx < b.x0 || tx > b.x1 || ty < b.y0 || ty > b.y1) { th.paid = 1; if (th.held) sitWho(s, () => s.p.hold === th.id); rob(s); if (th.held) applyItem(s, th); }
		}
	}
}

// what things.js asks of this file (it can not import it: this file imports that one)
hooks.onBreak = (s, th) => {
	const cx = th.x + (KINDS[th.k].w * SUB >> 1), bottom = th.y + KINDS[th.k].h * SUB;
	if (th.k === 'pot') {
		if (th.loot === 1) spawnGold(s, cx, bottom, th.layer, TD.NUGGET);
		else if (th.loot === 2) spawnGold(s, cx, bottom, th.layer, TD.GEM);
		else if (th.loot === 3) addThing(s, 'spider', cx, bottom, th.layer, { st: 1, vy: -400 });   // something was living in it
	}
	if (th.k === 'item' && th.shop && !th.paid) rob(s);   // you broke it, you bought the guild's anger
};
hooks.onClear = (s, layer, x, y, was) => { if (was === GOLD) spawnGold(s, x * TS + (TS >> 1), (y + 1) * TS, layer, TD.VEIN); };
hooks.onPick = (s, th) => { if (th.k === 'item' && th.paid) applyItem(s, th); };
hooks.onSwing = (s, th) => { if (th.k === 'chest') { openChest(s, th); return true; } return false; };
