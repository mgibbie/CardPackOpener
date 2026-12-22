// descent_frost_test.mjs — the Frost Deeps' own mechanics (rules 21; descent/js/frost.js, tiles.js ICE, move.js). Node.
//   * on ice you slide: you gather speed slowly and lose it more slowly still; things slide too
//   * an icicle trembles when you pass under, then drops, for 2 hearts
//   * a lid of ice over water holds a step, breaks under a hard landing (into the water), and a bomb breaks it
//   * out of the water you are chilled: slower, for 3 seconds
//   * a rules-21 run's Frost levels have ice, lids and icicles, always finishable; rules 20's do not
//   node overworld/tests/descent_frost_test.mjs
import { E, MV, TH, SUB, TS, J, run, world, of, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const imp = (p) => import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), p)).href);
const TL = await imp('../../descent/js/tiles.js'), FR = await imp('../../descent/js/frost.js'), G = await imp('../../descent/js/gen2.js'), G1 = await imp('../../descent/js/gen.js'), LQ = await imp('../../descent/js/liquid.js');
const A = checker();
const room = (ice) => { const s = world(['#'.repeat(40), ...Array.from({ length: 8 }, () => '#' + '.'.repeat(38) + '#'), '#E' + '.'.repeat(37) + '#', '#'.repeat(40)]); if (ice) for (let x = 1; x < 39; x++) s.grids[0].set(x, 10, TL.ICE); s.lvl.area = 'frost'; return s; };
A(E.RULES_REV >= 21 && E.FROST_REV === 21 && TL.isSolid(TL.ICE) && TL.isBreakable(TL.ICE), 'rules 21; ice is solid floor, and a bomb breaks it');
{
	// sliding: run, let go, and see how far you go before you stop
	const glide = (ice) => { const s = room(ice); Object.assign(s.p, MV.makePlayer(4, 9), { mode: 'ground' }); run(s, '', 2); run(s, 'right', 60); const x0 = s.p.x; let n = 0; while (s.p.vx !== 0 && n < 400) { run(s, ''); n++; } return [(s.p.x - x0) / SUB, n]; };
	const [rock, rn] = glide(false), [ice, iceN] = glide(true);
	A(ice > rock * 4 && iceN > rn * 4, `on ice you slide: ${ice.toFixed(0)} px to stop, against ${rock.toFixed(0)} on rock`);
	const start = (ice) => { const s = room(ice); Object.assign(s.p, MV.makePlayer(4, 9), { mode: 'ground' }); run(s, '', 2); run(s, 'right', 6); return s.p.vx; };
	A(start(true) < start(false), 'and you are slower to get going on it');
	const t = room(true); Object.assign(t.p, MV.makePlayer(30, 9), { mode: 'ground' }); const r = TH.addThing(t, 'rock', 5 * TS, 10 * TS, 0, { vx: 600 }); run(t, '', 60);
	const u = room(false); Object.assign(u.p, MV.makePlayer(30, 9), { mode: 'ground' }); const r2 = TH.addThing(u, 'rock', 5 * TS, 10 * TS, 0, { vx: 600 }); run(u, '', 60);
	A(r.x > r2.x + 3 * TS, 'a thing slides on ice too', [(r.x - r2.x) / TS]);
}
{
	// an icicle
	const s = room(false); Object.assign(s.p, MV.makePlayer(30, 9), { mode: 'ground', hp: 4 }); s.p.inv = 0;
	s.grids[0].set(12, 4, TL.ROCK);
	const ic = TH.addThing(s, 'icicle', 12 * TS + 8 * SUB, 5 * TS + 14 * SUB, 0, { hang: 1 });
	run(s, '', 30);
	A(ic.st === 0 && ic.hang === 1 && ic.y === 5 * TS, 'an icicle hangs from its rock while no one is under it');
	Object.assign(s.p, MV.makePlayer(12, 9), { mode: 'ground', hp: 4 }); s.p.inv = 0;
	run(s, ''); const shook = ic.st === 1;
	run(s, '', FR.FR.ICICLE_SHAKE - 4);
	A(shook && ic.st === 1 && ic.y === 5 * TS, 'pass under it and it trembles a moment first');
	let hit = false; for (let i = 0; i < 60 && !hit; i++) { run(s, ''); if (s.p.hp <= 2) hit = true; }
	A(hit && (ic.gone || ic.st === 2), 'then it drops, for 2 hearts', [s.p.hp]);
	A(J(TH.KINDS.icicle) === J({ w: 6, h: 14, mass: 4, fragile: 1, dmg: 2 }), '(an icicle: 2 hearts, and it shatters where it lands)');
}
{
	// a lid of ice over water
	const pool = () => { const s = room(false); for (let x = 10; x <= 16; x++) { s.grids[0].set(x, 10, TL.ICE); } for (let x = 9; x <= 17; x++) s.grids[0].set(x, 11 > 10 ? 10 : 10, x === 9 || x === 17 ? TL.ROCK : TL.ICE); return s; };
	// (a room with a 1-deep basin under the lid: the floor row 10 is the lid; row 11 is the border, so dig a basin by moving the floor)
	const s = world(['#'.repeat(30), ...Array.from({ length: 6 }, () => '#' + '.'.repeat(28) + '#'), '#E' + '.'.repeat(27) + '#', '#####iiiiii###################', '#####wwwwww###################', '#####wwwwww###################', '#'.repeat(30)]);
	void pool;
	for (let x = 5; x <= 10; x++) s.grids[0].set(x, 8, TL.ICE);
	s.lvl.area = 'frost'; LQ.recount(s);
	A(s.grids[0].get(7, 8) === TL.ICE && !TL.isSolid(s.grids[0].get(7, 9)), 'a lid of ice, water under it');
	Object.assign(s.p, MV.makePlayer(7, 7), { mode: 'ground' }); run(s, '', 30);
	A(s.grids[0].get(7, 8) === TL.ICE && s.p.mode === 'ground', 'it holds you when you step on it');
	Object.assign(s.p, MV.makePlayer(7, 7), { mode: 'air', vy: 0 }); s.p.y -= 5 * TS;
	let shards = false; for (let i = 0; i < 60; i++) { run(s, ''); if (s.fx.some((e) => e.k === 'iceshards')) shards = true; }
	A(s.grids[0].get(7, 8) === TL.EMPTY && shards && s.p.y > 8 * TS, 'a hard landing (a fall of 5 tiles) breaks it, and you go into the water', [s.grids[0].get(7, 8), s.p.y / TS]);
	const b = world(['#'.repeat(20), '#E.................#', '#####iiii##########', '#'.repeat(20)]);
	for (let x = 5; x <= 8; x++) b.grids[0].set(x, 2, TL.ICE);
	Object.assign(b.p, MV.makePlayer(15, 1), { mode: 'ground' }); TH.addThing(b, 'bomb', 6 * TS + 8 * SUB, 2 * TS, 0, { fuse: 1 }); run(b, '', 4);
	A(b.grids[0].get(6, 2) === TL.EMPTY, 'a bomb breaks ice');
}
{
	// the cold
	const s = room(false); Object.assign(s.p, MV.makePlayer(4, 9), { mode: 'ground' }); run(s, '', 2);
	s.p.swim = 1; run(s, ''); s.p.swim = 0;
	A(s.p.chill > 0, 'out of the water you are chilled');
	let top = 0; s.p.run = 1; for (let i = 0; i < 60; i++) { run(s, 'right'); top = Math.max(top, Math.abs(s.p.vx)); }
	A(top <= FR.FR.CHILL_SPEED && top > 0, `chilled you go no faster than ${FR.FR.CHILL_SPEED} (a run is ${MV.M.RUN})`, top);
	run(s, '', FR.FR.CHILL);
	A(!s.p.chill, 'and 3 seconds later it has passed');
	const back = E.restore(JSON.parse(J(E.snapshot(room(false)))));
	A(!('chill' in back.p), '(a save with no chill writes none)');
}
{
	// real runs: through the pale door on rules 21, and on rules 20
	const through = (s, door = s.lvl.exit) => { s.things = []; s.traps = []; Object.assign(s.p, MV.makePlayer(door.x, door.y), { mode: 'ground' }); run(s, ''); run(s, 'door'); run(s, '', 2); };
	const toFrost = (rev) => { const s = E.newRun(11, rev); for (let l = 1; l <= E.LEVELS; l++) through(s); const b = of(s, 'gearmaw')[0]; b.hp = 0; b.dead = 1; s.things = [b]; run(s, '', 3); through(s, s.lvl.exit2); through(s); through(s); through(s); return s; };
	const s = toFrost(21), old = toFrost(20);
	let ice = 0, oldIce = 0; for (let y = 0; y < s.lvl.h; y++) for (let x = 0; x < s.lvl.w; x++) { if (s.grids[0].get(x, y) === TL.ICE) ice++; if (old.grids[0].get(x, y) === TL.ICE) oldIce++; }
	A(s.lvl.area === 'frost' && ice > 20 && s.things.some((t) => t.k === 'icicle') && oldIce === 0 && !old.things.some((t) => t.k === 'icicle'), `a rules-21 run's Frost Deeps have ice (${ice} tiles) and icicles; rules 20's have none`);
	let fin = 0;
	for (let seed = 1; seed <= 120; seed++) { const a = 1 + (seed % 3), lv = FR.frostify(G.makeLevel2(seed, 15 + a, 'frost', { areaLevel: a, areaLevels: 3, rev: 13 }), seed, 15 + a); const hot = new Set(lv.liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y)); if (G1.reach(lv.front, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) fin++; }
	A(fin === 120, `frostified levels are always finishable (${fin} of 120)`);
}
A.done();
