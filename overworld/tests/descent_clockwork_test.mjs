// descent_clockwork_test.mjs — the Clockwork Depths (rules 27; descent/levels/clockwork.js, descent/js/works.js). Node.
//   * act 2 runs the Hollows, then the Frost or the Mines, then the Clockwork Depths (3 levels); its last exit wins the run
//   * a conveyor belt carries you (and a thing on it) along; against it you make slow headway
//   * a clock gate opens and shuts on its clock; shut, it is a wall; it never shuts on a body
//   * a saw blade runs back and forth along its track: a heart and a knock; it cuts a creature too
//   * a save keeps the works; Clockwork levels are always finishable; rules 26 ends act 2 after the branch, as it did
//   node overworld/tests/descent_clockwork_test.mjs
import { E, MV, TH, SUB, TS, J, run, world, of, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const imp = (p) => import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), p)).href);
const TL = await imp('../../descent/js/tiles.js'), WK = await imp('../../descent/js/works.js'), G = await imp('../../descent/js/gen2.js'), G1 = await imp('../../descent/js/gen.js');
const A = checker();
const room = () => { const s = world(['#'.repeat(40), ...Array.from({ length: 8 }, () => '#' + '.'.repeat(38) + '#'), '#E' + '.'.repeat(37) + '#', '#'.repeat(40)]); s.lvl.area = 'clockwork'; s.works = { gates: [], saws: [] }; return s; };
const stand = (s, x, hp = 9) => { Object.assign(s.p, MV.makePlayer(x, 9), { mode: 'ground', hp }); s.p.inv = 0; run(s, '', 2); };
A(E.RULES_REV >= 27 && E.WORKS_REV === 27 && E.AREAS.clockwork.levels === 3 && J(E.ACT2(27, 'crystal')) === J(['hollows', 'crystal', 'clockwork']) && J(E.ACT2(26, 'crystal')) === J(['hollows', 'crystal']), 'rules 27: act 2 is the Hollows, the Frost or the Mines, then the Clockwork Depths (3 levels)');
{
	const s = room(); for (let x = 8; x <= 30; x++) s.grids[0].set(x, 10, TL.BELT_R);
	stand(s, 12); const x0 = s.p.x; run(s, '', 30);
	A(s.p.x - x0 >= 29 * WK.WK.BELT_V && s.p.x - x0 <= 33 * WK.WK.BELT_V, 'a conveyor belt carries you along while you stand on it', (s.p.x - x0) / 30);
	const rock = TH.addThing(s, 'rock', 15 * TS, 10 * TS, 0, {}); run(s, '', 5); const r0 = rock.x; run(s, '', 20);
	A(rock.x > r0, 'and what lies on it');
	const against = room(); for (let x = 3; x <= 36; x++) against.grids[0].set(x, 10, TL.BELT_R); stand(against, 30); const a0 = against.p.x; run(against, 'left', 60);
	const plain = room(); stand(plain, 30); const p0 = plain.p.x; run(plain, 'left', 60);
	A(a0 - against.p.x > 0 && a0 - against.p.x < (p0 - plain.p.x) * 3 / 4, `run against it and you make slow headway (${((a0 - against.p.x) / 60) | 0} a tick, against ${((p0 - plain.p.x) / 60) | 0} on rock)`);
	A(TL.isSolid(TL.BELT_L) && TL.isBreakable(TL.BELT_R) && TL.isSolid(TL.GATE) && !TL.isSolid(TL.GATE_OPEN) && !TL.isBreakable(TL.GATE), 'a belt is a floor a bomb breaks; a shut gate is a wall nothing breaks; an open one you pass');
}
{
	const s = room(); for (let x = 1; x < 39; x++) s.grids[0].set(x, 7, TL.ROCK);   // (a roof: a passage 2 high)
	const q = { x: 20, y: 9, ph: 0 }; s.works.gates.push(q); s.grids[0].set(20, 9, TL.GATE_OPEN); s.grids[0].set(20, 8, TL.GATE_OPEN);
	s.t = 0; stand(s, 30); run(s, '', WK.WK.OPEN - 10);
	A(s.grids[0].get(20, 9) === TL.GATE_OPEN, 'a clock gate stands open a while');
	run(s, '', 20);
	A(s.grids[0].get(20, 9) === TL.GATE && s.grids[0].get(20, 8) === TL.GATE, 'then it shuts');
	Object.assign(s.p, MV.makePlayer(23, 9), { mode: 'ground' }); run(s, 'left', 60);
	A(s.p.x >= 21 * TS, 'shut, it is a wall: you can not pass', s.p.x / TS);
	run(s, '', WK.WK.SHUT); run(s, 'left', 60);
	A(s.grids[0].get(20, 9) === TL.GATE_OPEN && s.p.x < 19 * TS, 'then it opens again, and you pass');
	// never on a body
	const b = room(); const q2 = { x: 20, y: 9, ph: 0 }; b.works.gates.push(q2); b.grids[0].set(20, 9, TL.GATE_OPEN); b.grids[0].set(20, 8, TL.GATE_OPEN);
	b.t = 0; Object.assign(b.p, MV.makePlayer(20, 9), { mode: 'ground' }); run(b, '', WK.WK.OPEN + 20);
	A(b.grids[0].get(20, 9) === TL.GATE_OPEN, 'it never shuts on a body: it waits');
	Object.assign(b.p, MV.makePlayer(25, 9), { mode: 'ground' }); run(b, '', 3);
	A(b.grids[0].get(20, 9) === TL.GATE, 'and shuts once you are clear');
	const back = E.restore(JSON.parse(J(E.snapshot(b))));
	A(J(back.works) === J(b.works) && back.grids[0].get(20, 9) === TL.GATE, 'a save keeps the works, and the gate as it stands');
}
{
	const s = room(); const q = { y: 9, x0: 10, x1: 25, ph: 0 }; s.works.saws.push(q);
	let lo = 1e9, hi = 0; for (let t = 0; t < 2000; t++) { s.t = t; const c = WK.sawAt(s, q); lo = Math.min(lo, c.x); hi = Math.max(hi, c.x); }
	A(lo >= 10 * TS + (TS >> 1) && lo < 10 * TS + (TS >> 1) + WK.WK.SAW_V && hi <= 25 * TS + (TS >> 1) && hi > 25 * TS + (TS >> 1) - WK.WK.SAW_V, 'a saw blade runs back and forth along its whole track, and no further');
	s.t = 0; stand(s, 20); let hit = false; for (let i = 0; i < 600 && !hit; i++) { run(s, ''); if (s.p.hp < 9) hit = true; }
	A(hit && s.p.mode === 'stun', 'it meets you: a heart, and a knock');
	const c = room(); c.works.saws.push({ y: 9, x0: 2, x1: 37, ph: 0 }); Object.assign(c.p, MV.makePlayer(20, 4), { mode: 'air' }); c.p.inv = 1e6; c.p.hp = 99; const rat = TH.addThing(c, 'rat', 18 * TS, 10 * TS, 0, {});
	let cut = false; for (let i = 0; i < 2400 && !cut; i++) { run(c, ''); if (rat.hp < TH.KINDS.rat.hp || rat.dead) cut = true; }
	A(cut, 'it cuts a creature too');
}
{
	let fin = 0, belts = 0, gates = 0, saws = 0;
	for (let seed = 1; seed <= 120; seed++) {
		const a = 1 + (seed % 3), lv = WK.worksify(G.makeLevel2(seed, 18 + a, 'clockwork', { areaLevel: a, areaLevels: 3, rev: 13 }), seed, 18 + a);
		const hot = new Set(lv.liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y));
		if (G1.reach(lv.front, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) fin++;
		gates += lv.works.gates.length; saws += lv.works.saws.length;
		for (let y = 0; y < lv.h; y++) for (let x = 0; x < lv.w; x++) { const v = lv.front.get(x, y); if (v === TL.BELT_L || v === TL.BELT_R) belts++; }
	}
	A(fin === 120 && belts > 120 * 6 && gates > 120 && saws > 120, `Clockwork levels: belts (${belts} tiles), gates (${gates}) and saws (${saws}) in 120, always finishable`);
}
{
	// real runs: after the branch, the Clockwork Depths; through it, the run is won. Rules 26: won after the branch, as before
	const through = (s, door = s.lvl.exit) => { s.things = []; s.traps = []; Object.assign(s.p, MV.makePlayer(door.x, door.y), { mode: 'ground' }); run(s, ''); run(s, 'door'); run(s, '', 2); };
	const toBranchEnd = (rev, way) => { const s = E.newRun(11, rev); for (let l = 1; l <= E.LEVELS; l++) through(s); const b = of(s, 'gearmaw')[0]; b.hp = 0; b.dead = 1; s.things = [b]; run(s, '', 3); through(s, s.lvl.exit2); through(s); through(s); through(s, way === 'crystal' ? s.lvl.exit2 : s.lvl.exit); through(s); through(s); return s; };
	const s = toBranchEnd(27, 'crystal'); through(s);
	A(s.phase === 'play' && E.whereIs(s).area === 'clockwork' && E.place(s) === 'The Clockwork Depths 1 of 3' && s.works && s.works.saws.length + s.works.gates.length > 0, "a rules-27 run comes down from the Mines into the Clockwork Depths, its works laid on");
	const f = toBranchEnd(27, 'frost'); through(f);
	A(E.whereIs(f).area === 'clockwork', 'and from the Frost Deeps');
	through(s); through(s); through(s);
	A(s.phase === 'won' && /Clockwork Depths/.test(E.label(s)), 'through the Clockwork Depths, the run is won (until its boss comes)', E.label(s));
	const o = toBranchEnd(26, 'crystal'); through(o);
	A(o.phase === 'won' && !o.works, 'rules 26: act 2 ends after the branch, as it did');
}
A.done();
