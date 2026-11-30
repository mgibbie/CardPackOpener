// descent/js/crew.js — the playable characters, and the crypt one is found in. (Plans/DESCENT_PLAN.md section 6.)
//
// Four adventurers. They PLAY IDENTICALLY: the same moves, the same numbers. Only the look differs (draw.js).
// You start with the Delver. Each of the others is found SEALED IN A CRYPT behind a door somewhere in the Rootworks:
// Door opens it, and they follow you like a lost companion (they can be carried, hurt, or left behind). Reach the
// exit with them, and they wait at camp from then on (the page: main.js, camp.js). Unlocking one pays 5 stars, once.
//
// A run is told who plays it and who lies in its crypt when it begins (newRun's opts: { char, crypt }, kept in the
// state and in the replay's header). crypt 0: there is none (everyone is already at camp).
//
//   s.char      0-3: who you play. Looks only.
//   s.crypt     0, or 1-3: who lies in this run's crypt
//   s.rescued   0, or 1-3: they have reached an exit with you this run
// The freed adventurer is a companion ('pal') whose var is 2 + their number (3, 4, 5).
import { SUB } from '../../site/plat/fixed.js';
import { streams } from '../../site/plat/rng.js';
import { T, EMPTY, isSolid, isLedge } from './tiles.js';
import { M, height } from './move.js';
import { KINDS, addThing } from './things.js';

const TS = T * SUB;
export const CW = Object.freeze({ REV: 6, LEVELS: [1, 2, 4], STARS: 5, HERO_VAR: 2 });
export const CREW = Object.freeze([
	{ id: 'delver', name: 'The Delver', text: 'Went down first, and keeps going down.' },
	{ id: 'lamplighter', name: 'The Lamplighter', text: 'Kept the lamps of the upper works until they all went out.' },
	{ id: 'tinker', name: 'The Tinker', text: 'Came to see how the Gearmaw was made.' },
	{ id: 'wanderer', name: 'The Wanderer', text: 'Does not say what they are looking for.' },
]);
export const heroOf = (th) => (th && th.k === 'pal' && th.var > CW.HERO_VAR ? th.var - CW.HERO_VAR : 0);

/** The level this run's crypt is on (one of the Rootworks' levels that the idol is not on). */
export const cryptLevel = (seed) => CW.LEVELS[streams(seed)('crypt').int(CW.LEVELS.length)];

/** Puts the crypt behind one of a level's doors (not in a stall when there is another; clear of the door). -> the thing | null */
export function placeCrypt(s, lv) {
	const back = lv.back, floor = (x, y) => back.get(x, y) === EMPTY && back.get(x, y - 1) === EMPTY && (isSolid(back.get(x, y + 1)) || isLedge(back, x, y + 1));
	const doors = lv.doors.filter((d) => d.kind !== 'stall').concat(lv.doors.filter((d) => d.kind === 'stall'));
	for (const d of doors) for (const dx of [3, -3, 2, -2, 4, -4]) {
		let clear = true; for (let x = Math.min(d.x, d.x + dx); x <= Math.max(d.x, d.x + dx); x++) if (!floor(x, d.y)) clear = false;   // (walkable from the door)
		if (clear) return addThing(s, 'crypt', (d.x + dx) * TS + (TS >> 1), (d.y + 1) * TS, 1);
	}
	// (a cramped room: the floor behind the level that is nearest a door, but not in the doorway)
	let best = null, bd = 1e9;
	for (let y = 1; y < lv.h - 1; y++) for (let x = 1; x < lv.w - 1; x++) {
		if (!floor(x, y)) continue;
		for (const d of doors) { const n = Math.abs(d.x - x) + 3 * Math.abs(d.y - y); if (n >= 1 && n < bd) { bd = n; best = { x, y }; } }
	}
	return best ? addThing(s, 'crypt', best.x * TS + (TS >> 1), (best.y + 1) * TS, 1) : null;
}

const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
/** A shut crypt the adventurer stands at (Door opens it). */
export function cryptAt(s) {
	const p = s.p, K = KINDS.crypt;
	return s.things.find((t) => t.k === 'crypt' && !t.gone && t.var === 0 && t.layer === s.layer && overlap(p.x, p.y, M.W, height(p), t.x, t.y, K.w * SUB, K.h * SUB)) || null;
}
/** Opens it: whoever was inside steps out, and follows. */
export function openCrypt(s, th) {
	if (th.var !== 0 || !s.crypt) return null;
	th.var = 1;
	s.fx.push({ k: 'stomp', x: th.x + ((KINDS.crypt.w * SUB) >> 1), y: th.y, layer: th.layer, t: 10 });
	const hero = addThing(s, 'pal', th.x + ((KINDS.crypt.w * SUB) >> 1), th.y + KINDS.crypt.h * SUB, th.layer, { var: CW.HERO_VAR + s.crypt });
	hero.face = s.p.x < th.x ? -1 : 1;
	return hero;
}
