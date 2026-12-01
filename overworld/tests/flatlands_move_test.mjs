// flatlands_move_test.mjs — Flatlands stage 1: its own controller (flatlands/js/move.js; Plans/FLATLANDS_PLAN.md
// section 7: "generous and floaty", slopes and half blocks walked without jumping, 1-tile steps walked over). Node only.
//   run        a soft start to about 7 tiles a second, a soft stop
//   jump       a full jump lifts the feet 5 tiles; a tap is a small hop; at a run a jump crosses 7 tiles; the air steers
//   grace      coyote time off a ledge; a press just before landing still jumps
//   slopes     a ramp of slopes is walked up and down with the feet on it all the way, at full speed
//   steps      a 1-tile step is walked up; a 2-tile wall stops you; a step with no headroom stops you; a half block
//   boards     jumped up through, stood on, dropped through with Down
//   climbing   a rope up and down; Jump lets go
//   water      you sink slowly and stroke upwards
//   ice        it takes much longer to stop
//   falls      landing says how far the feet fell
//   exact      whole numbers, and the same inputs move the body the same way
//   node overworld/tests/flatlands_move_test.mjs
import { E, MV, M, SUB, TS, J, game, run, tap, feet, feetPx, checker, Rng, word } from './flatlands_lib.mjs';

const A = checker();
const flat = (extra = []) => game([...extra, '................................................................', '.E..............................................................', '################################################################']);

// ---------- run
{
	const s = flat();
	run(s, '', 2);
	A(s.p.mode === 'ground' && s.p.vx === 0 && feet(s).y === 1, 'a new body stands on the ground');
	let ticks = 0; while (s.p.vx < M.RUN && ticks < 100) { run(s, 'right'); ticks++; }
	const x0 = s.p.x; run(s, 'right', 60); const perSec = (s.p.x - x0) / TS;
	A(ticks === Math.ceil(M.RUN / M.ACC) && perSec > 6.5 && perSec < 8, `a soft start: top speed after ${ticks} ticks, then ${perSec.toFixed(1)} tiles a second`);
	let stop = 0; while (s.p.vx !== 0 && stop < 100) { run(s, ''); stop++; }
	A(stop === Math.ceil(M.RUN / M.DEC), `and a soft stop: ${stop} ticks`);
	run(s, 'left', 5);
	A(s.p.vx < 0 && s.p.face === -1, 'left is left');
}

// ---------- jump
{
	const sky = Array(8).fill('................................................................');
	const peak = (hold) => { const s = flat(sky); run(s, '', 2); const y0 = feetPx(s); let top = y0; run(s, 'jump'); for (let i = 0; i < 120; i++) { run(s, i < hold ? 'jump' : ''); top = Math.min(top, feetPx(s)); } return { rise: y0 - top, s }; };
	const full = peak(120), hop = peak(0);
	A(full.rise >= 76 && full.rise < 88 && full.s.p.mode === 'ground', `a full jump lifts the feet ${Math.round(full.rise)} px: nearly 5 tiles`);
	A(hop.rise >= 12 && hop.rise < 34, `a tap is a hop of ${Math.round(hop.rise)} px`);
	// a gap of 8 tiles, at a run
	const gap = game([...Array(8).fill('......................................'), '.E....................................', '################.......###############', '################.......###############']);
	run(gap, 'right', 30);
	while (feet(gap).x < 15) run(gap, 'right');
	run(gap, 'right jump', 80);
	A(feet(gap).x >= 23 && feet(gap).y === 8 && gap.p.mode === 'ground', 'at a run, a jump crosses a gap of 7 tiles', J(feet(gap)));
	// the air steers
	const st = flat(sky); run(st, '', 2); run(st, 'jump right', 20); const vx = st.p.vx; run(st, 'jump left', 25);
	A(vx > 400 && st.p.vx < -100, 'the air steers: 25 ticks turn a rightward leap back to the left', J([vx, st.p.vx]));
}

// ---------- grace
{
	const s = game(['..........', '..........', '..........', '.E........', '#####.....', '#####.....', '#####.....', '#####.....', '##########']);
	run(s, 'right', 6); while ((s.p.x) / TS < 5) run(s, 'right');   // past the edge
	const mode = s.p.mode; run(s, 'right', 3); run(s, 'right jump');
	A(mode !== 'climb' && s.p.vy < 0, 'coyote time: a jump a few ticks after walking off a ledge still jumps', J([mode, s.p.vy]));
	const b = flat(Array(9).fill('................................................................'));
	run(b, '', 2); run(b, 'jump'); run(b, '', 3);
	let pressed = false, again = false;
	for (let i = 0; i < 200 && !pressed; i++) { if (b.p.vy > 0 && 11 * 16 - feetPx(b) <= 8) pressed = true; else run(b, ''); }
	for (let i = 0; i < 12; i++) { run(b, 'jump'); if (b.p.mode === 'ground') again = false; if (b.p.vy < 0) again = true; }
	A(pressed && again, 'a press just before landing is remembered: the body jumps again as it lands', J([pressed, b.p.vy, b.p.mode]));
}

// ---------- slopes
{
	const s = game([
		'..........................',
		'..........................',
		'..........................',
		'........../####\\..........',
		'........./######\\.........',
		'......../########\\........',
		'.E...../##########\\.......',
		'##########################']);
	run(s, '', 2);
	let air = 0, top = 99, peakSpeed = 0, ticks = 0;
	while (feet(s).x < 22 && ticks < 600) { run(s, 'right'); ticks++; if (s.p.mode !== 'ground') air++; top = Math.min(top, feetPx(s)); if (feet(s).x > 9 && feet(s).x < 13) peakSpeed = Math.max(peakSpeed, s.p.vx); }
	A(feet(s).x >= 22 && top === 3 * 16 && air === 0, 'a ramp of slopes is walked up, over and down the far side with the feet on it all the way', J([feet(s), top, air]));
	A(peakSpeed === M.RUN && feetPx(s) === 7 * 16, 'at full speed, and back on the level at the bottom', J([peakSpeed, feetPx(s)]));
	const back = feet(s).x; while (feet(s).x > 3 && ticks < 1400) { run(s, 'left'); ticks++; if (s.p.mode !== 'ground') air++; }
	A(back >= 22 && feet(s).x <= 3 && air === 0, 'and back again the other way', J([feet(s), air]));
}

// ---------- steps
{
	const s = game(['....................', '....................', '....................', '.E....##############', '....################', '####################']);
	let lifted = 0; for (let i = 0; i < 90; i++) { run(s, 'right'); lifted += s.p.lift; }
	A(feet(s).x > 7 && feetPx(s) === 3 * 16 && lifted === 2 * TS && s.p.vx === M.RUN, 'two 1-tile steps are walked up without a jump', J([feet(s), feetPx(s)]));
	const wall = game(['....................', '....................', '......#.............', '.E....#.............', '......#.............', '####################'].slice(1));
	run(wall, 'right', 60);
	A(feet(wall).x === 5 && wall.p.vx === 0, 'a wall 2 tiles high stops you', J(feet(wall)));
	const low = game(['....................', '.....####...........', '.E...#..............'.replace('#', '.'), '.....#..............', '####################']);
	run(low, 'right', 60);
	A(feet(low).x === 4, 'a step with no room over it for the head stops you too', J(feet(low)));
	const half = game(['....................', '....................', '.E...._#############', '####################']);
	run(half, 'right', 90);
	A(feet(half).x >= 7 && feetPx(half) === 2 * 16, 'a half block, then the block behind it, are walked up', J([feet(half), feetPx(half)]));
}

// ---------- boards
{
	const s = game(['..........', '..........', '..........', '.====.....', '..........', '..........', '.E........', '##########']);
	run(s, '', 2); run(s, 'jump', 40); run(s, '', 40);
	A(feetPx(s) === 3 * 16 && s.p.mode === 'ground', 'boards are jumped up through and stood on', J(feetPx(s)));
	run(s, 'down', 3); run(s, '', 40);
	A(feetPx(s) === 7 * 16, 'Down drops through them');
}

// ---------- climbing
{
	const s = game(['...|......', '...|......', '...|......', '...|......', '...|......', '...|......', '.E.|......', '##########']);
	while (feet(s).x < 3) run(s, 'right'); run(s, '', 20); run(s, 'up', 40);
	const up = feetPx(s);
	A(s.p.mode === 'climb' && up < 5 * 16, 'Up on a rope climbs it', J([s.p.mode, up]));
	run(s, '', 30);
	A(feetPx(s) === up && s.p.vy === 0, 'letting go of Up holds on');
	run(s, 'down', 10);
	A(feetPx(s) > up, 'Down climbs down');
	tap(s, 'jump', 'right'); run(s, 'right', 6);
	A(s.p.mode === 'air' && s.p.vx > 0, 'Jump lets go, with a leap');
}

// ---------- water, ice
{
	const s = game(['..........', '..........', '#E.......#', '#wwwwwwww#', '#wwwwwwww#', '#wwwwwwww#', '#wwwwwwww#', '#wwwwwwww#', '##########']);
	run(s, '', 30);
	const sink = s.p.vy, deep = feetPx(s);
	A(s.p.swim > 0 && sink > 0 && sink <= M.SINK, `in water you sink slowly (${sink} a tick, a fall is up to ${M.FALL_MAX})`, J([s.p.swim, sink]));
	run(s, '', 3); tap(s, 'jump'); run(s, '', 8);
	A(feetPx(s) < deep + 6 && s.p.vy < M.SINK, 'Jump is a stroke upwards, any time');
	const ice = game(['................................................................', '.E..............................................................', 'iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii']);
	run(ice, 'right', 150); const v = ice.p.vx; let n = 0; while (ice.p.vx > 0 && n < 400) { run(ice, ''); n++; }
	A(v === M.RUN && n >= Math.ceil(M.RUN / M.DEC) * 5, `ice barely grips: ${n} ticks to stop, not ${Math.ceil(M.RUN / M.DEC)}`);
}

// ---------- falls
{
	const s = game(['..........', '..........', '.E........', '###.......', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '..........', '##########']);
	run(s, '', 2);
	let fell = 0; for (let i = 0; i < 200; i++) { run(s, 'right'); if (s.p.fell) fell = s.p.fell; }
	A(fell === 11 * TS && s.p.mode === 'ground', 'landing says how far the feet fell: 11 tiles', String(fell / TS));
}

// ---------- exact
{
	const rows = ['........................................', '.....=====...........|..................', '.....................|.......###........', '.E......../##\\.......|......####..www...', '#########################################'.slice(0, 40)];
	const play = (seed) => { const s = game(rows), r = new Rng(seed); let whole = true; for (let i = 0; i < 1500; i++) { const names = ['left', 'right', 'up', 'down', 'jump'].filter(() => r.chance(1, 3)).join(' '); for (let k = r.range(1, 12); k > 0; k--) E.step(s, word(s, names)); for (const v of Object.values(s.p)) if (typeof v === 'number' && !Number.isSafeInteger(v)) whole = false; if (MV.boxHits(s.tiles, s.p.x, s.p.y, M.W, M.H)) whole = false; } return { s, whole }; };
	const a = play(5), b = play(5), c = play(6);
	A(a.whole && c.whole, 'through 1,500 random holds the body\'s numbers stay whole, and it is never inside rock');
	A(J(a.s.p) === J(b.s.p) && J(a.s.p) !== J(c.s.p), 'the same inputs move the body the same way');
}

A.done();
