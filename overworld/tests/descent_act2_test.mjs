// descent_act2_test.mjs — ACT 2 (rules 15; the owner, 2026-12-21: "3 acts, Gearmaw ends act 1" and "Choose: cash out or go
// deeper"; the first act-2 area: the Fungal Hollows, descent/levels/hollows.js). Node.
//   * when the Gearmaw falls its hall opens 2 ways: the way out (the run won, paid as before) and a way DEEPER
//   * deeper: act 2's levels, in the Fungal Hollows; the Gearmaw's stars are kept, whatever happens after
//   * through the Hollows' last level: the run is won, with the Hollows' levels and a bonus on top
//   * dying in act 2 pays the Gearmaw and the levels cleared; abandoning pays what was banked, the Gearmaw too
//   * a save keeps the act; a run on rules 14 has only the way out; the Hollows' levels can always be finished
//   node overworld/tests/descent_act2_test.mjs
import { E, MV, SUB, TS, J, run, of, checker } from './descent_lib.mjs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const imp = (p) => import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), p)).href);
const G = await imp('../../descent/js/gen2.js'), G1 = await imp('../../descent/js/gen.js'), HM = await imp('../../descent/js/harm.js');
const A = checker();

/** A real run, walked to the Gearmaw's hall, and the Gearmaw beaten. */
function beaten(seed, rev) {
	const s = E.newRun(seed, rev);
	for (let lvl = 1; lvl <= E.LEVELS; lvl++) through(s);
	const b = of(s, 'gearmaw')[0]; b.hp = 0; b.dead = 1; s.things = [b]; run(s, '', 3);
	return s;
}
/** Through the level's exit (the level's things put away: this test is about where the doors go). */
function through(s, door = s.lvl.exit) { s.things = []; s.traps = []; Object.assign(s.p, MV.makePlayer(door.x, door.y), { mode: 'ground' }); run(s, ''); run(s, 'door'); run(s, '', 2); }

{
	const s = beaten(11);
	const out = s.lvl.exit, deep = s.lvl.exit2;
	A(s.rev >= 15 && s.boss.dead === 1 && out.x === s.boss.way.x && deep && deep.to === 'deeper' && deep.y === out.y && Math.abs(deep.x - out.x) >= 4, 'the Gearmaw falls: its hall opens the way out, and beside it a way deeper', [out, deep]);
	Object.assign(s.p, MV.makePlayer(deep.x, deep.y), { mode: 'ground' }); run(s, '', 2);
	A(J(E.doorAt(s)) === J({ kind: 'exit', to: 'deeper' }), 'standing at it, the door says it goes deeper');
	Object.assign(s.p, MV.makePlayer(out.x, out.y), { mode: 'ground' }); run(s, '', 2);
	A(J(E.doorAt(s)) === J({ kind: 'exit', to: '' }), 'and the way out is the way out');
}
// ---------- cashing out: as before
{
	const s = beaten(11); through(s);
	const want = (E.LEVELS + 1) * E.STARS.LEVEL + Math.floor(s.p.gold / E.STARS.GOLD_PER) + E.STARS.BOSS;
	A(s.phase === 'won' && !s.act && E.stars(s) === want && E.label(s).startsWith('The Gearmaw is beaten') && E.progress(s) === E.LEVELS + 1, 'the way out: the run is won and paid as it always was', [E.stars(s), want, E.label(s)]);
}
// ---------- deeper
{
	const s = beaten(11, 19), hall = s.level, gold0 = s.p.gold;   // (rules 19: act 2 ends with the Hollows; from rules 20 it goes on: descent_branch_test)
	through(s, s.lvl.exit2);
	const w = E.whereIs(s);
	A(s.phase === 'play' && s.act === 2 && s.level === hall + 1 && w.area === 'hollows' && w.n === 1 && w.of === 3 && s.lvl.area === 'hollows' && E.place(s) === 'The Fungal Hollows 1 of 3', 'deeper: act 2, the Fungal Hollows, level 1 of 3', [s.level, w]);
	A(E.stars(s) >= (E.LEVELS + 1) * E.STARS.LEVEL + E.STARS.BOSS && E.progress(s) === E.LEVELS + 1, "the Gearmaw's stars are kept (and the hall counts as cleared)", E.stars(s));
	// a save keeps the act
	const back = E.restore(JSON.parse(J(E.snapshot(s))));
	A(back.act === 2 && E.place(back) === E.place(s) && J(E.snapshot(back)) === J(E.snapshot(s)), 'a save keeps the act');
	// abandoning now pays what was banked, the Gearmaw too
	A(E.starsBanked(s) >= E.STARS.BOSS + (E.LEVELS + 1) * E.STARS.LEVEL, 'abandoned in act 2: what was banked, the Gearmaw too', E.starsBanked(s));
	// dying in act 2
	const d = E.restore(JSON.parse(J(E.snapshot(s)))); HM.hurtPlayer(d, 99, 'a test', { kill: true });
	A(d.phase === 'dead' && E.stars(d) === (E.LEVELS + 1) * E.STARS.LEVEL + Math.floor(d.p.gold / E.STARS.GOLD_PER) + E.STARS.BOSS && /Fungal Hollows/.test(E.label(d)), 'dying in the Hollows pays the Gearmaw and the levels cleared', [E.stars(d), E.label(d)]);
	// through the Hollows
	through(s); A(E.place(s) === 'The Fungal Hollows 2 of 3', 'level 2 of 3', E.place(s));
	through(s); A(E.place(s) === 'The Fungal Hollows 3 of 3', 'level 3 of 3');
	through(s);
	const want = (E.LEVELS + 1 + 3) * E.STARS.LEVEL + Math.floor(s.p.gold / E.STARS.GOLD_PER) + E.STARS.BOSS + E.STARS.DEEP;
	A(s.phase === 'won' && E.stars(s) === want && E.progress(s) === E.LEVELS + 4 && E.label(s).startsWith('Through the Fungal Hollows'), "out of the Hollows' last level: the run is won, with the Hollows' levels and the deep bonus", [E.stars(s), want, E.label(s)]);
	A(gold0 >= 0 && E.stars(s) > (E.LEVELS + 1) * E.STARS.LEVEL + E.STARS.BOSS, 'going deeper paid more than cashing out would have');
	A(E.stars(s) <= 150, "within the server's cap for a run (150)", E.stars(s));
}
// ---------- rules 14: only the way out
{
	const s = beaten(11, 14);
	A(s.rev === 14 && !s.lvl.exit2 && s.lvl.exit.x === s.boss.way.x, 'a run on rules 14: the hall opens only the way out');
	through(s); A(s.phase === 'won' && !s.act, 'and leaving wins it, as it did');
	A(J(E.whereIs(s, E.LEVELS + 2)) === J({ area: 'boss', n: 1, of: 1 }), 'rules 14 has no act 2');
}
// ---------- the Hollows' levels: always built, always finishable without bombs or rope
{
	let fin = 0, n = 0;
	for (let seed = 1; seed <= 300; seed++) {
		const a = 1 + (seed % 3), lv = G.makeLevel2(seed, E.LEVELS + 1 + a, 'hollows', { areaLevel: a, areaLevels: 3, rev: 13 });
		const hot = new Set(lv.liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y));
		n++; if (lv.area === 'hollows' && G1.reach(lv.front, lv.entrance.x, lv.entrance.y, hot).on(lv.exit.x, lv.exit.y)) fin++;
	}
	A(fin === n && n === 300, `the Hollows' levels: always built and finishable (${fin} of ${n})`);
	const set = G.setOf('hollows');
	A(G.checkSet(set).length === 0 && G.KINDS.every((k) => (set.templates[k] || []).length >= 2), "the Hollows' own templates: sound, at least 2 of each kind of room");
}
A.done();
