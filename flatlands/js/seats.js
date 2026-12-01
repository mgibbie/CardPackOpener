// flatlands/js/seats.js — more than one body in a world (co-op: Plans/FLATLANDS_PLAN.md stage 10).
//
// A game with one player keeps that player's body straight on the state (s.p, s.inv, s.hp ...), as it always has,
// and nothing here does anything: s.seats is not there.
//
// A game with several has s.seats, one place for each player. ONE of them is "in focus": its body is on the state,
// where every rule reads it, and its place in s.seats is null. The others wait in s.seats as plain bags of the same
// keys. focus(s, i) swaps. So a rule written for one body works for each in turn:
//
//   each(s, fn)          fn(i) with each seat that is here in focus, in order
//   near(s, x, y)        the seat nearest a point comes into focus (one that is alive, if any is): what a creature does
//   some(s, fn)          each seat in focus until fn() is true
//   turn(s, every)       a different seat every `every` ticks (what looks at "the player" now and then)
//   bodies(s)            every seat's body, to read (the one in focus is the state itself)
//
// A seat that is not here (its player dropped, or is catching up) is `gone`: it does not move, nothing sees it, and
// nothing hurts it. Which seat is in focus when a tick begins or ends changes nothing: step() says who, every time.
import { fdiv } from '../../site/plat/fixed.js';

/** What a body is: the keys that are one player's own. Everything else on the state is the world's. */
export const BODY = Object.freeze(['p', 'inv', 'sel', 'mine', 'useCd', 'aim', 'open', 'equip', 'hook', 'used', 'prev',
	'hp', 'hpMax', 'mana', 'manaMax', 'safe', 'unhurt', 'sick', 'dead', 'why', 'deaths', 'bed',
	'swing', 'swingCd', 'swingSide', 'pets', 'fish', 'talk', 'cam', 'seen', 'gone']);
export const SEATS_MAX = 4;

export const seatCount = (s) => (s.seats ? s.seats.length : 1);
/** Seat i's body, to read: the state itself if it is in focus. */
export const bodyOf = (s, i) => (!s.seats || i === s.me ? s : s.seats[i]);
export const bodies = (s) => (s.seats ? s.seats.map((b, i) => (i === s.me ? s : b)) : [s]);

export function focus(s, i) {
	if (!s.seats || i === s.me) return;
	const out = {}, b = s.seats[i];
	for (const k of BODY) { out[k] = s[k]; s[k] = b[k]; }
	s.seats[s.me] = out; s.seats[i] = null; s.me = i;
}
export function each(s, fn) {
	if (!s.seats) { fn(0); return; }
	for (let i = 0; i < s.seats.length; i++) { if (bodyOf(s, i).gone) continue; focus(s, i); fn(i); }
}
export function some(s, fn) {
	if (!s.seats) return !!fn(0);
	for (let i = 0; i < s.seats.length; i++) { if (bodyOf(s, i).gone) continue; focus(s, i); if (fn(i)) return true; }
	return false;
}
/** The seat nearest (x, y) (subpixels) comes into focus: a living one before a fallen one; the lower seat on a tie. */
export function near(s, x, y) {
	if (!s.seats) return;
	let best = -1, far = Infinity;
	for (let i = 0; i < s.seats.length; i++) {
		const b = bodyOf(s, i);
		if (b.gone) continue;
		const d = Math.max(Math.abs(b.p.x - x), Math.abs(b.p.y - y)) + (b.dead > 0 ? 2 ** 40 : 0);
		if (d < far) { far = d; best = i; }
	}
	if (best >= 0) focus(s, best);
}
export function turn(s, every) {
	if (!s.seats) return;
	const here = []; for (let i = 0; i < s.seats.length; i++) if (!bodyOf(s, i).gone) here.push(i);
	if (here.length) focus(s, here[fdiv(s.t, every) % here.length]);
}
