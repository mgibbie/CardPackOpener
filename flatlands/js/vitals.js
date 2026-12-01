// flatlands/js/vitals.js — health, harm, death and the day. (Plans/FLATLANDS_PLAN.md sections 3, 4 and 6)
//
//   health      100 to start; each LIFE SHARD used raises the most you can have by 20, up to 300. It comes back
//               slowly once nothing has hurt you for 5 seconds. A healing draught gives 50 at once, then no other
//               for 30 seconds.
//   mana        20 to start; each MANA STAR raises it by 20, up to 200. (Staffs spend it: stage 6.)
//   harm        what is worn takes half its defence off a blow (never below 1). After a blow nothing hurts you for
//               two thirds of a second, and you are thrown.
//               A fall hurts only past 25 tiles: 10 for each tile more. Magma burns. A cactus pricks.
//   death       normal difficulty: half your coins stay where you fell, in a pile that waits for you; everything else
//               stays with you. Three seconds later you wake at your bed (or where the world began) on half health.
//   the day     24 minutes. Night is from 20:00 to 5:00. A bed is where you wake; slept in at night, it is morning.
// Whole numbers only, like everything in step().
import { fdiv } from '../../site/plat/fixed.js';
import { T, K, KINDS, MAGMA, HONEYSAP, kindOf, liquidKind } from './tiles.js';
import { M, makePlayer } from './move.js';
import { ITEMS, give, count, spend } from './items.js';
import { defence } from './pack.js';

const TS = T * 256;
export const DAY = 24 * 60 * 60;   // ticks in a day and a night (24 minutes)
export const V = Object.freeze({
	HP: 100, HP_STEP: 20, HP_CAP: 300, MANA: 20, MANA_STEP: 20, MANA_CAP: 200,
	MANA_EVERY: 20, MANA_STILL: 8,          // ticks a point of mana comes back: on the move, and standing still (the moonsilver set worn whole: 2 points then)
	REGEN_AFTER: 300, REGEN_EVERY: 30,      // ticks unhurt before health comes back; ticks between each point
	SAFE: 40,                               // ticks nothing hurts you after a blow
	FALL_FREE: 25, FALL_PER: 10,            // tiles fallen for nothing; harm for each tile more
	MAGMA: 20, MAGMA_EVERY: 30, CACTUS: 5, SAP_EVERY: 20,   // (standing in honeysap: a point of health every 20 ticks, hurt lately or not)
	DRAUGHT: 50, SICK: 1800,
	DEAD: 180,                              // ticks before you wake
	START_HOUR: 8, NIGHT_FROM: 20, NIGHT_TO: 5, WAKE: 6,
});

/** Ticks into the day (0 = midnight). A new game starts at 8 in the morning; a night slept through is skipped. */
export const clock = (s) => (s.t + s.skip + fdiv(DAY * V.START_HOUR, 24)) % DAY;
export const hour = (s) => fdiv(clock(s) * 24, DAY);
export const isNight = (s) => { const h = hour(s); return h >= V.NIGHT_FROM || h < V.NIGHT_TO; };

/** What a new character's body holds. */
export const newVitals = () => ({ hp: V.HP, hpMax: V.HP, mana: V.MANA, manaMax: V.MANA, safe: 0, unhurt: 0, sick: 0, dead: 0, why: '', deaths: 0, bed: -1, skip: 0, drops: [], fx: [] });
export const VITAL_KEYS = Object.freeze(Object.keys(newVitals()));

/** A number that floats up where something happened (drawing reads it; nothing in the rules does). */
export function note(s, x, y, text, kind) { s.fx.push({ x, y, text: String(text), kind, t: 50 }); if (s.fx.length > 24) s.fx.shift(); }

/**
 * A blow to the body. dmg before armour; why: the words for a death ('fell too far'); push: -1 | 0 | 1 the way it throws.
 * -> the harm done (0 while safe or dead)
 */
export function hurt(s, dmg, why, push = 0, raw = false) {
	if (s.dead > 0 || s.safe > 0 || dmg <= 0) return 0;
	const d = raw ? dmg : Math.max(1, dmg - fdiv(defence(s), 2));
	s.hp -= d; s.safe = V.SAFE; s.unhurt = 0;
	const p = s.p;
	note(s, (p.x + (M.W >> 1)) >> 8, p.y >> 8, d, 'hurt');
	if (push) { p.vx = push * 620; p.vy = -520; if (p.mode === 'climb') p.mode = 'air'; }
	if (s.hp <= 0) die(s, why);
	return d;
}
function die(s, why) {
	s.hp = 0; s.dead = V.DEAD; s.why = why; s.deaths++; s.open = -1;
	const p = s.p, lost = fdiv(count(s.inv, 'coin'), 2);
	if (lost > 0) { spend(s.inv, 'coin', lost); s.drops.push({ x: fdiv(p.x + (M.W >> 1), TS), y: fdiv(p.y + M.H - 1, TS), k: 'coin', n: lost }); }
	p.vx = 0; p.vy = 0;
}
/** Where you wake: your bed if it still stands, else where the world began. */
function wakeAt(s) {
	if (s.bed >= 0) { const x = s.bed % s.w, y = (s.bed - x) / s.w; if (kindOf(s.tiles.get(x, y)) === K.bed) return { x, y }; s.bed = -1; }
	return s.spawn;
}

/** Use on a bed: it is where you wake from now on, and at night you sleep till morning. */
export function useBed(s, x, y) {
	s.bed = y * s.w + x;
	if (isNight(s)) { const to = fdiv(DAY * V.WAKE, 24), now = clock(s); s.skip += (to - now + DAY) % DAY; note(s, x * T + 8, y * T, 'Morning', 'good'); }
	else note(s, x * T + 8, y * T, 'You will wake here', 'good');
}
/** Use with a life shard or a mana star in hand. -> true if it was used up */
export function consume(s, key) {
	if (key === 'shard' && s.hpMax < V.HP_CAP) { s.hpMax += V.HP_STEP; s.hp = Math.min(s.hpMax, s.hp + V.HP_STEP); return true; }
	if (ITEMS[key].food) { if (s.hp >= s.hpMax) return false; s.hp = Math.min(s.hpMax, s.hp + ITEMS[key].food); return true; }   // a fish, eaten
	if (key === 'star' && s.manaMax < V.MANA_CAP) { s.manaMax += V.MANA_STEP; s.mana = Math.min(s.manaMax, s.mana + V.MANA_STEP); return true; }
	return false;
}
/** The Heal button: the first healing draught in the pack, if you are hurt and not still sick from the last. */
function draught(s) {
	if (s.sick > 0 || s.hp >= s.hpMax || !spend(s.inv, 'draught', 1)) return false;
	const got = Math.min(V.DRAUGHT, s.hpMax - s.hp);
	s.hp += got; s.sick = V.SICK;
	note(s, (s.p.x + (M.W >> 1)) >> 8, s.p.y >> 8, '+' + got, 'good');
	return true;
}

/**
 * The body's lot this tick, after it has moved. -> true while dead (the hands do nothing)
 * (On the tick you wake, the body is a new one at your bed.)
 */
export function tickVitals(s, hit) {
	if (!s.seats) { for (const e of s.fx) e.t--; if (s.fx.length && s.fx[0].t <= 0) s.fx = s.fx.filter((e) => e.t > 0); }
	if (s.dead > 0) {
		if (--s.dead === 0) {
			const at = wakeAt(s);
			s.p = makePlayer(at.x, at.y); s.hp = Math.max(1, fdiv(s.hpMax, 2)); s.mana = s.manaMax; s.safe = V.SAFE * 3; s.unhurt = 0; s.why = '';
		}
		return s.dead > 0;
	}
	const p = s.p;
	if (s.safe > 0) s.safe--;
	if (s.sick > 0) s.sick--;
	// a long fall
	if (p.fell > V.FALL_FREE * TS) hurt(s, -fdiv(-(p.fell - V.FALL_FREE * TS), TS) * V.FALL_PER, 'fell too far', 0, true);
	// magma, and what pricks
	const x0 = fdiv(p.x, TS), x1 = fdiv(p.x + M.W - 1, TS), y0 = fdiv(p.y, TS), y1 = fdiv(p.y + M.H - 1, TS);
	let burn = false, prick = false;
	for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (liquidKind(s.liquid.get(x, y)) === MAGMA) burn = true; if (kindOf(s.tiles.get(x, y)) === K.cactus) prick = true; }
	if (burn && s.t % V.MAGMA_EVERY === 0) { const charm = s.equip.some((st, i) => st && i >= 3 && i < 8 && String(ITEMS[st.k].acc || '').split('+').includes('magma')); s.safe = 0; hurt(s, charm ? fdiv(V.MAGMA, 4) : V.MAGMA, 'burned in magma', 0, true); s.safe = 0; }   // (a magma charm: a quarter of the burn)
	if (prick) hurt(s, V.CACTUS, 'walked into a cactus', -p.face);
	if (s.dead > 0) return true;
	// coins left where you fell
	if (s.drops.length) s.drops = s.drops.filter((d) => { if (d.x < x0 || d.x > x1 || d.y < y0 || d.y > y1) return true; const left = give(s.inv, d.k, d.n); if (left) { d.n = left; return true; } note(s, d.x * T + 8, d.y * T, '+' + d.n + ' ' + ITEMS[d.k].name.toLowerCase() + (d.n > 1 ? 's' : ''), 'good'); return false; });
	// health comes back
	if (s.unhurt < V.REGEN_AFTER) s.unhurt++;
	else if (s.hp < s.hpMax && s.t % V.REGEN_EVERY === 0) s.hp++;
	if (p.swim === HONEYSAP && s.hp < s.hpMax && s.t % V.SAP_EVERY === 0) s.hp++;
	// mana comes back, sooner standing still
	if (s.mana < s.manaMax) { const still = p.mode === 'ground' && p.vx === 0; if (s.t % (still ? V.MANA_STILL : V.MANA_EVERY) === 0) s.mana = Math.min(s.manaMax, s.mana + (still && [0, 1, 2].every((i) => s.equip[i] && ITEMS[s.equip[i].k].set === 'moon') ? 2 : 1)); }
	if (hit('heal')) draught(s);
	return false;
}
