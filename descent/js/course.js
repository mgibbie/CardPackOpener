// descent/js/course.js — the training course: one safe, hand-made level that asks for every move in turn.
// (Plans/DESCENT_PLAN.md section 7: "Practise on a training course (movement and every interaction, in a safe level)".)
//
// It is reached from camp. It is not a run: it pays nothing, keeps no replay, is not published, and nothing comes for
// you after 3 minutes (engine.js s.train). You have 99 bombs and ropes. Dying starts the course again (main.js).
//
//   makeCourse()   -> a level for engine.js load() (the same shape gen.js makeLevel gives)
//   hintAt(tx)     -> the line to show while the adventurer's tile column is tx
//
// Left to right, feet on row 9:
//   run and jump (a step 2 high)   a wall 3 high (catch its ledge)   a low gap (crawl)   spikes (walk through, or jump)
//   a ladder to boards (drop through them)   a rock and a pot (carry, throw)   a wall across the way (a bomb)
//   a ledge 6 high (a rope)   a cave rat (stomp it)   a blue door (a chest behind it)   the way out
import { Grid } from '../../site/plat/grid.js';
import { ROCK, BORDER, EMPTY, LADDER, PLATFORM, SPIKES } from './tiles.js';

export const COURSE = Object.freeze({ W: 96, H: 14, FEET: 9, BOMBS: 99, ROPES: 99 });
const HINTS = [
	[0, 'Left and Right to move. Jump, and hold it to jump higher.'],
	[14, 'A wall too high to jump: push into it as you fall to catch its ledge, then Up.'],
	[23, 'Hold Down to crawl through a low gap.'],
	[31, 'Landing on spikes kills. Walking through them does not.'],
	[38, 'Up climbs a ladder. On boards, Down + Jump drops through.'],
	[48, 'Down + Swing picks a thing up. Swing throws it: Up held throws high, Down sets it down.'],
	[56, 'Bomb throws a bomb. With Down held it is set at your feet. Stand back.'],
	[62, 'Rope throws a rope up. Jump to it and hold Up to climb, then jump across to the ledge.'],
	[75, 'Land on a creature to stomp it, or swing at it.'],
	[83, 'Door at a blue door steps behind the level. Door opens a chest.'],
	[90, 'Door at the bright door is the way out.'],
];
export function hintAt(tx) { let t = HINTS[0][1]; for (const [x, text] of HINTS) if (tx >= x) t = text; return t; }

export function makeCourse() {
	const { W, H, FEET } = COURSE;
	const front = new Grid(W, H, { outside: BORDER }), back = new Grid(W, H, { fill: ROCK, outside: BORDER });
	const fill = (g, x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g.set(x, y, v); };
	fill(front, 0, FEET + 1, W - 1, H - 1, ROCK);
	for (const g of [front, back]) { fill(g, 0, 0, W - 1, 0, BORDER); fill(g, 0, H - 1, W - 1, H - 1, BORDER); fill(g, 0, 0, 0, H - 1, BORDER); fill(g, W - 1, 0, W - 1, H - 1, BORDER); }
	const things = [];
	fill(front, 10, 8, 13, 9, ROCK);                        // a step 2 high
	fill(front, 18, 7, 21, 9, ROCK);                        // a wall 3 high: its ledge must be caught
	fill(front, 26, 1, 29, 8, ROCK);                        // a low gap: one tile of air
	fill(front, 34, 9, 36, 9, SPIKES);
	fill(front, 42, 5, 42, 9, LADDER); fill(front, 43, 5, 46, 5, PLATFORM);
	things.push({ k: 'gold', x: 44, y: 4, hang: 0, more: { val: 200 } }, { k: 'gold', x: 45, y: 4, hang: 0, more: { val: 200 } });
	things.push({ k: 'rock', x: 50, y: FEET, hang: 0 }, { k: 'pot', x: 53, y: FEET, hang: 0 });
	fill(front, 60, 1, 60, 9, ROCK);                        // a wall across the way: only a bomb opens it
	fill(front, 70, 4, 73, 9, ROCK);                        // a ledge 6 high: a rope
	things.push({ k: 'gold', x: 71, y: 3, hang: 0, more: { val: 800 } }, { k: 'gold', x: 72, y: 3, hang: 0, more: { val: 800 } });
	fill(front, 76, 9, 76, 9, ROCK); fill(front, 82, 9, 82, 9, ROCK);   // two kerbs: the rat stays between them
	things.push({ k: 'rat', x: 79, y: FEET, hang: 0 });
	const door = { x: 86, y: FEET, kind: '' };
	fill(back, 84, 7, 89, 9, EMPTY);
	things.push({ k: 'chest', x: 88, y: FEET, hang: 0, layer: 1 });
	return { w: W, h: H, front, back, entrance: { x: 2, y: FEET }, exit: { x: 92, y: FEET }, doors: [door], things, traps: [], liquids: [], area: 'roots' };
}
