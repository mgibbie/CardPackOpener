// descent_mines_test.mjs — the Crystal Mines' lasers, crystal mirrors and cave-ins (rules 24; descent/js/mines.js). Node.
//   * a laser flickers, fires a beam to the next rock, rests; on a clock
//   * the beam costs a heart (a flicker does not) and stuns a creature in it
//   * a crystal mirror turns the beam 90 degrees; you walk through it; a bomb breaks it and the beam goes on straight
//   * a weak roof rumbles when you go under it, then its rocks come down, once
//   * a save keeps it all; a rules-24 run's Mines have lasers and weak roofs, always finishable; rules 23's do not
//   node overworld/tests/descent_mines_test.mjs
import { E, MV, TH, SUB, TS, J, run, world, of, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const imp = (p) => import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), p)).href);
const TL = await imp('../../descent/js/tiles.js'), MI = await imp('../../descent/js/mines.js'), G = await imp('../../descent/js/gen2.js'), G1 = await imp('../../descent/js/gen.js');
const A = checker();
/** A room 40 x 12 with a laser in the left wall at row 9 firing right, the phase set so its beam is on at tick `onAt`. */
function lab(opts = {}) {
	const s = world(['#'.repeat(40), ...Array.from({ length: 8 }, () => '#' + '.'.repeat(38) + '#'), '#E' + '.'.repeat(37) + '#', '#'.repeat(40)]);
	s.lvl.area = 'crystal';
	s.grids[0].set(0, 9, TL.LASER);
	s.mines = { lasers: [{ x: 0, y: 9, d: 0, ph: 0 }], weak: opts.weak || [] };
	return s;
}
const at = (s, t) => { s.t = t; return MI.beamOf(s, s.mines.lasers[0]); };
A(E.RULES_REV >= 24 && E.MINES_REV === 24 && TL.isSolid(TL.LASER) && !TL.isSolid(TL.MIRROR_UP) && TL.isBreakable(TL.MIRROR_DN), 'rules 24; a laser is solid rock-work, a mirror you walk through, and a bomb breaks either');
{
	const s = lab();
	const w = at(s, 0), on = at(s, MI.MN.WARN + 5), off = at(s, MI.MN.WARN + MI.MN.ON + 5), again = at(s, MI.MN.PERIOD);
	A(w.state === 'warn' && on.state === 'on' && off === null && again.state === 'warn', 'a laser flickers, fires, rests, and again: on a clock');
	A(on.tiles.length === 38 && on.tiles[0].x === 1 && on.tiles[on.tiles.length - 1].x === 38 && on.tiles.every((q) => q.y === 9), 'its beam runs straight to the next rock');
	// a mirror at x 10 turns it down
	s.grids[0].set(10, 9, TL.MIRROR_DN); s.grids[0].set(10, 10, TL.EMPTY); s.grids[0].set(10, 11, TL.BORDER);
	const turned = at(s, MI.MN.WARN + 5);
	A(turned.tiles.some((q) => q.x === 10 && q.y === 9) && turned.tiles.some((q) => q.x === 10 && q.y === 10) && !turned.tiles.some((q) => q.x === 11), 'a crystal mirror turns the beam down a shaft (and no further along the row)', turned.tiles.slice(-3));
	s.grids[0].set(10, 9, TL.MIRROR_UP); const up = at(s, MI.MN.WARN + 5);
	A(up.tiles.some((q) => q.x === 10 && q.y === 8) && up.tiles.every((q) => q.y <= 9), 'the other slant turns it up');
}
{
	// the beam hurts; the flicker does not; a creature in it is stunned
	const s = lab(); Object.assign(s.p, MV.makePlayer(20, 9), { mode: 'ground', hp: 4 }); s.p.inv = 0;
	s.t = 0; s.mines.lasers[0].ph = 0;
	run(s, '', MI.MN.WARN - 6);
	A(s.p.hp === 4, 'its flicker does not hurt');
	run(s, '', 10);
	A(s.p.hp === 3, 'its beam costs a heart (and the blink keeps you safe a moment)', s.p.hp);
	const c = lab(); Object.assign(c.p, MV.makePlayer(35, 3), { mode: 'ground' }); const rat = TH.addThing(c, 'rat', 15 * TS, 10 * TS, 0, {});
	c.t = MI.MN.WARN + 2; run(c, '', 3);
	A(rat.stun > 0 || rat.dead, 'a creature in the beam is hurt and stunned');
	// walk through a mirror
	const m = lab(); m.grids[0].set(10, 9, TL.MIRROR_UP); Object.assign(m.p, MV.makePlayer(6, 9), { mode: 'ground' }); m.mines.lasers[0].ph = 120; run(m, 'right', 60);
	A(m.p.x > 11 * TS, 'you walk through a crystal mirror');
	// a bomb breaks the mirror; the beam goes on straight
	const b = lab(); b.grids[0].set(10, 9, TL.MIRROR_DN); Object.assign(b.p, MV.makePlayer(30, 3), { mode: 'ground' }); TH.addThing(b, 'bomb', 10 * TS + 8 * SUB, 10 * TS, 0, { fuse: 1 }); run(b, '', 3);
	const after = at(b, MI.MN.WARN + 5);
	A(b.grids[0].get(10, 9) === TL.EMPTY && after.tiles.some((q) => q.x === 20 && q.y === 9), 'a bomb breaks the mirror, and the beam goes on straight');
}
{
	// a weak roof: under it, it rumbles; then its rocks fall, once
	const s = lab({ weak: [{ x0: 20, x1: 23, y: 4, t: 0 }] }); s.mines.lasers = [];
	for (let x = 20; x <= 23; x++) s.grids[0].set(x, 4, TL.ROCK);
	Object.assign(s.p, MV.makePlayer(10, 9), { mode: 'ground', hp: 99 }); s.p.inv = 1e6; run(s, '', 10);
	A(s.mines.weak[0].t === 0, 'a weak roof holds while you are not under it');
	Object.assign(s.p, MV.makePlayer(21, 9), { mode: 'ground', hp: 99 }); s.p.inv = 1e6; run(s, '');
	A(s.mines.weak[0].t > 0 && s.fx.some((e) => e.k === 'rumble'), 'go under it and it rumbles');
	const back = E.restore(JSON.parse(J(E.snapshot(s))));
	A(J(back.mines) === J(s.mines), 'a save keeps the lasers and weak roofs, and where each is');
	run(s, '', MI.MN.RUMBLE + 30);
	let gone = 0; for (let x = 20; x <= 23; x++) if (s.grids[0].get(x, 4) === TL.EMPTY) gone++;
	A(gone === 4 && of(s, 'rock').length >= 4 && s.mines.weak[0].t === 999, 'then its rocks come down, one after another, and that is the end of it');
}
{
	// real runs: through the violet door on rules 24, and on rules 23
	const through = (s, door = s.lvl.exit) => { s.things = []; s.traps = []; Object.assign(s.p, MV.makePlayer(door.x, door.y), { mode: 'ground' }); run(s, ''); run(s, 'door'); run(s, '', 2); };
	const toMines = (rev) => { const s = E.newRun(11, rev); for (let l = 1; l <= E.LEVELS; l++) through(s); const b = of(s, 'gearmaw')[0]; b.hp = 0; b.dead = 1; s.things = [b]; run(s, '', 3); through(s, s.lvl.exit2); through(s); through(s); through(s, s.lvl.exit2); return s; };
	const s = toMines(24), old = toMines(23);
	A(s.lvl.area === 'crystal' && s.mines && s.mines.lasers.length >= 1 && !old.mines && old.lvl.area === 'crystal', `a rules-24 run's Crystal Mines have lasers (${s.mines && s.mines.lasers.length}) and weak roofs (${s.mines && s.mines.weak.length}); rules 23's have none`);
	let fin = 0;
	for (let seed = 1; seed <= 120; seed++) { const a = 1 + (seed % 3), lv = MI.minify(G.makeLevel2(seed, 15 + a, 'crystal', { areaLevel: a, areaLevels: 3, rev: 13 }), seed, 15 + a); const hot = new Set(lv.liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y)); if (G1.reach(lv.front, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) fin++; }
	A(fin === 120, `the Mines with their lasers and mirrors are always finishable (${fin} of 120)`);
}
A.done();
