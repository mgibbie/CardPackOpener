// flatlands_turning_test.mjs — Flatlands stage 7, part 1: the Turning (the Ashen Wyrm slain: a new ore, harder
// nights, the demo's end) and the Red Moon (Plans/FLATLANDS_PLAN.md sections 3 and 6). Node only.
import { E, TL, WD, world, run, checker, hashJSON, J, TS } from './flatlands_lib.mjs';

const A = checker(), K = TL.K, { MOBS, C } = E;
const countKind = (s, k) => { let n = 0; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if ((s.tiles.get(x, y) & 255) === k) n++; return n; };
const toNight = (s) => { s.skip += Math.floor(E.DAY * (22 - E.V.START_HOUR) / 24) - (s.t % E.DAY); };   // (on to ten at night of this day)

// ---------------------------------------------------------------- the Turning
{
	const w = WD.makeWorld(1), cells = E.dawnstoneCells(w), moon = new Set(E.moonsilverCells(w));
	A(cells.length >= 400 && J([...cells]) === J([...E.dawnstoneCells(WD.makeWorld(1))]) && [...cells].every((c) => w.tiles[c] === K.stone), 'the seed says where dawnstone will show: ' + cells.length + ' cells of stone, the same every time');
	const s = E.newGame(1, { calm: 1 });
	run(s, '', 5);
	A(s.turned === 0 && countKind(s, K.dawnstone) === 0 && !s.marks.turning, 'before the Wyrm is slain the world has not turned');
	s.beaten.hart = 1; run(s, '', 1);
	const size0 = J(E.snapshot(s)).length;
	s.beaten.wyrm = 1; run(s, '', 1);
	const dawn = countKind(s, K.dawnstone), overlap = [...cells].filter((c) => moon.has(c)).length;
	A(s.turned === 1 && s.marks.turning > 0 && E.MARKS.turning.stars === 60 && s.fx.some((e) => e.text === 'The world turns.'), 'the Wyrm slain, the world turns: a milestone worth 60 stars, and it is told');
	A(dawn === cells.length - overlap && dawn > 300 && countKind(s, K.moonsilver) === moon.size, 'dawnstone shows in its cells of stone (' + dawn + '; ' + overlap + ' were moonsilver already, and stay so)');
	A(J(E.snapshot(s)).length < size0 + 400, 'and the save is no bigger for it');
	const b = E.restore(JSON.parse(J(E.snapshot(s))));
	A(b.turned === 1 && b.tiles.hash() === s.tiles.hash(), 'saved and loaded, the turned world is the same cell for cell');
	run(s, 'right', 200); run(b, 'right', 200);
	A(hashJSON(E.snapshot(s)) === hashJSON(E.snapshot(b)), 'and plays on the same');
	const old = E.snapshot(E.newGame(1, { calm: 1 })); delete old.turned; delete old.red;
	A(E.restore(old).turned === 0, 'a save from before this loads, unturned');
	const sum = Object.values(E.MARKS).reduce((n, m) => n + m.stars, 0);
	A(sum === 210, 'the milestones built so far pay 210 stars in all (the plan\'s 240 has 30 more for the Raider Warband)', String(sum));
	// harder nights
	const day = E.newGame(1), night = E.newGame(1); toNight(night); run(night, '', 2);
	const sx = night.spawn.x + 60, sy = night.world.surface[sx] - 1;
	const before = new Set([0, 1, 2, 3, 4, 5].map((p) => E.kindFor(night, sx, sy, p)));
	night.turned = 1;
	const after = new Set([0, 1, 2, 3, 4, 5].map((p) => E.kindFor(night, sx, sy, p)));
	A(E.isNight(night) && before.has('gloamhound') && J([...after].sort()) === J(['duskstalker', 'nightwing']), 'once it has turned, the surface\'s night belongs to duskstalkers and nightwings (it was ' + [...before].join(', ') + ')');
	day.turned = 1;
	A(!E.isNight(day) && !['duskstalker', 'nightwing'].includes(E.kindFor(day, sx, sy, 1)) && E.kindFor(night, sx, sy + 60, 1) !== 'duskstalker', 'by day, and under the ground, nothing has changed');
	A(MOBS.duskstalker.hp > MOBS.gloamhound.hp * 2 && MOBS.duskstalker.dmg > MOBS.gloamhound.dmg && MOBS.nightwing.hp > MOBS.flitter.hp * 3, 'they are tougher than what they replace: a duskstalker has ' + MOBS.duskstalker.hp + ' health and hits for ' + MOBS.duskstalker.dmg + ' (a gloamhound: ' + MOBS.gloamhound.hp + ' and ' + MOBS.gloamhound.dmg + ')');
}
// ---------------------------------------------------------------- the Red Moon
{
	// which nights are red is the seed's to say: about 1 in 8, never the first
	const nights = (seed, n) => { const s = E.newGame(seed), out = []; toNight(s); for (let i = 0; i < n; i++) { out.push(E.redMoon(s)); s.skip += E.DAY; } return out; };
	const a = nights(1, 400), red = a.filter(Boolean).length;
	A(red >= 30 && red <= 70 && J(a) === J(nights(1, 400)) && J(a) !== J(nights(2, 400)), 'of 400 nights in seed 1, ' + red + ' are red (about 1 in 8), the same every time, and another seed\'s are others');
	const firstRed = a.indexOf(true);
	const s = E.newGame(1); toNight(s); s.skip += firstRed * E.DAY;
	const dayS = E.newGame(1); dayS.skip = s.skip - Math.floor(E.DAY * 10 / 24);   // (the noon before)
	A(E.redMoon(s) && E.isNight(s) && !E.redMoon(dayS), 'night ' + (firstRed + 1) + ' is seed 1\'s first Red Moon; the day before it is not red');
	const calm = E.newGame(1, { calm: 1 }); calm.skip = s.skip;
	A(!E.redMoon(calm), 'a calm world has no Red Moon');
	// it is told as it rises; more come, and sooner
	const count = (g, ticks) => { let most = 0, came = 0, last = g.mobId; for (let i = 0; i < ticks; i++) { g.hp = g.hpMax = 99999; E.step(g, 0); most = Math.max(most, g.mobs.length); } came = g.mobId - last; return { most, came }; };
	run(s, '', 61);
	A(s.red === 1 && s.fx.some((e) => e.text === 'The moon rises red.'), 'as it rises it is told');
	const plain = E.newGame(1); toNight(plain); plain.skip += (a.indexOf(false, 1)) * E.DAY; run(plain, '', 61);
	const onRed = count(s, 3000), onPlain = count(plain, 3000);
	A(plain.red === 0 && onRed.came > onPlain.came && onRed.most > C.CAP_NIGHT && onRed.most <= C.CAP_NIGHT * 2 && onPlain.most <= C.CAP_NIGHT, 'on a Red Moon more creatures come (' + onRed.came + ' in 50 s against ' + onPlain.came + '), and up to twice as many are about at once (' + onRed.most + ' against ' + onPlain.most + ')', J([onRed, onPlain]));
	// the morning after
	let n = 0; while (E.isNight(s) && n < E.DAY) { s.hp = 99999; E.step(s, 0); n++; } run(s, '', 61);
	A(s.red === 0 && !E.redMoon(s), 'in the morning it is over');
	const b = E.restore(JSON.parse(J(E.snapshot(plain))));
	run(plain, '', 300); run(b, '', 300);
	A(hashJSON(E.snapshot(plain)) === hashJSON(E.snapshot(b)), 'a night saved and loaded plays on the same');
}
A.done();
