// descent_branch_test.mjs — act 2's BRANCH below the Fungal Hollows (rules 20; the owner 2026-12-22: "Frost Deeps / Crystal
// Mines", "Two doors, like the Rootworks"). Node.
//   * the Hollows' last level has two ways down: its exit to the Frost Deeps, a second door to the Crystal Mines
//   * each door says where it goes; the way taken is kept (in a save too); its 3 levels follow
//   * through the branch's last level the run is won (until the Clockwork Depths and Mother Cap exist), deep bonus and all
//   * rules 19: one way out of the Hollows' last level, and the run ends there; both areas' levels always finishable
//   node overworld/tests/descent_branch_test.mjs
import { E, MV, J, run, of, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const imp = (p) => import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), p)).href);
const G = await imp('../../descent/js/gen2.js'), G1 = await imp('../../descent/js/gen.js');
const A = checker();
function through(s, door = s.lvl.exit) { s.things = []; s.traps = []; Object.assign(s.p, MV.makePlayer(door.x, door.y), { mode: 'ground' }); run(s, ''); run(s, 'door'); run(s, '', 2); }
/** A real run walked to the Hollows' last level. */
function hollowsEnd(rev, seed = 11) {
	const s = E.newRun(seed, rev);
	for (let lvl = 1; lvl <= E.LEVELS; lvl++) through(s);
	const b = of(s, 'gearmaw')[0]; b.hp = 0; b.dead = 1; s.things = [b]; run(s, '', 3);
	through(s, s.lvl.exit2);   // deeper
	through(s); through(s);    // Hollows 1 -> 2 -> 3
	return s;
}
{
	const s = hollowsEnd();
	A(s.rev === 20 && E.BRANCH_REV === 20 && E.place(s) === 'The Fungal Hollows 3 of 3', 'a rules-20 run, on the Hollows\' last level', E.place(s));
	const e2 = s.lvl.exit2;
	A(e2 && e2.to === 'crystal' && e2.main === 'frost' && (e2.x !== s.lvl.exit.x || e2.y !== s.lvl.exit.y), 'it has two ways down: its exit, and a second door', e2);
	Object.assign(s.p, MV.makePlayer(s.lvl.exit.x, s.lvl.exit.y), { mode: 'ground' }); run(s, '', 2);
	const a = E.doorAt(s);
	Object.assign(s.p, MV.makePlayer(e2.x, e2.y), { mode: 'ground' }); run(s, '', 2);
	const b = E.doorAt(s);
	A(a.kind === 'exit' && a.to === 'frost' && b.kind === 'exit' && b.to === 'crystal', 'each door says where it goes: the exit to the Frost Deeps, the second to the Crystal Mines', [a, b]);
	const back = E.restore(JSON.parse(J(E.snapshot(s))));
	A(J(back.lvl.exit2) === J(e2), 'a save keeps both doors');
}
for (const [way, door, name] of [['frost', 'exit', 'The Frost Deeps'], ['crystal', 'exit2', 'The Crystal Mines']]) {
	const s = hollowsEnd(); through(s, s.lvl[door]);
	A(s.branch2 === way && s.lvl.area === way && E.place(s) === name + ' 1 of 3' && !s.lvl.exit2, `through the ${door === 'exit' ? 'exit' : 'second door'}: ${name} 1 of 3, the way kept`, [s.branch2, E.place(s)]);
	const back = E.restore(JSON.parse(J(E.snapshot(s))));
	A(back.branch2 === way && E.place(back) === E.place(s), 'a save keeps the way taken');
	through(s); through(s);
	A(E.place(s) === name + ' 3 of 3', `${name} 3 of 3`);
	through(s);
	A(s.phase === 'won' && E.label(s).startsWith('Through ' + name.replace(/^The /, 'the ')) && E.progress(s) === E.LEVELS + 1 + 6 && E.stars(s) >= (E.LEVELS + 7) * E.STARS.LEVEL + E.STARS.BOSS + E.STARS.DEEP, `out of its last level: won (for now), "${E.label(s)}"`, [E.label(s), E.stars(s)]);
	A(E.stars(s) <= 150, "within the server's cap for a run", E.stars(s));
}
{
	// the two ways down are two different caves (they share level numbers: each has its own seed)
	const f = hollowsEnd(); through(f, f.lvl.exit); const c = hollowsEnd(); through(c, c.lvl.exit2);
	A(f.level === c.level && f.grids[0].hash() !== c.grids[0].hash(), 'the Frost Deeps and the Crystal Mines are different caves, not one cave in two looks');
}
{
	const s = hollowsEnd(19);
	A(!s.lvl.exit2, 'rules 19: the Hollows\' last level has one way out');
	through(s);
	A(s.phase === 'won' && !s.branch2, 'and the run ends there, won, as it did');
}
{
	for (const area of ['frost', 'crystal']) {
		let fin = 0;
		for (let seed = 1; seed <= 150; seed++) {
			const a = 1 + (seed % 3), lv = G.makeLevel2(seed, 15 + a, area, { areaLevel: a, areaLevels: 3, rev: 13 });
			const hot = new Set(lv.liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y));
			if (lv.area === area && G1.reach(lv.front, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) fin++;
		}
		A(fin === 150 && G.checkSet(G.setOf(area)).length === 0, `${area}: its templates are sound, and its levels always finishable (${fin} of 150)`);
	}
}
A.done();
