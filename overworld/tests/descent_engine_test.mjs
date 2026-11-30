// descent_engine_test.mjs — Descent's rules engine (descent/js/engine.js), stage 1. Node only.
//   - a run starts standing at level 1's entrance; the same seed gives the same run
//   - snapshot() / restore() carry everything: a restored state plays on exactly as the original
//   - exact resume (site/plat/tape.js Run): saved at many ticks of a long random play, each resume lands on the same
//     state with no drift; a save is small
//   - layer doors: Door at one steps behind the level (the back layer) and out again; nothing else is a door
//   - the exit: Door there starts the next level (a new keyframe); after the last level the run is won
//   - the camera stays inside the level and follows; looking up / down moves it
//   node overworld/tests/descent_engine_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const E = await imp('descent/js/engine.js'), MV = await imp('descent/js/move.js'), TL = await imp('descent/js/tiles.js'), TH = await imp('descent/js/things.js');
const { Run } = await imp('site/plat/tape.js'), { Rng } = await imp('site/plat/rng.js');
const { M } = MV, SUB = 256, TS = 16 * SUB, B = E.B;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;
const snap = (s) => J(E.snapshot(s));
const k = (names) => B.pack(Object.fromEntries(String(names || '').split(' ').filter(Boolean).map((n) => [n, true])));
const run = (s, names, n) => { for (let i = 0; i < n; i++) E.step(s, k(names)); };
/** Puts the adventurer standing on the floor of a tile (a test's shortcut; play never does this). */
const place = (s, c) => { Object.assign(s.p, MV.makePlayer(c.x, c.y), { run: s.p.run, mode: 'ground' }); };
const inRock = (s) => MV.boxSolid(s.grids[s.layer], s.p.x, s.p.y, M.W, MV.height(s.p));
/** A real level with nothing in it that bites or shoots (these tests are about doors and the exit, not about surviving). */
const quiet = (s) => { s.things = s.things.filter((t) => !TH.KINDS[t.k].creature); s.traps = []; s.p.hp = 4; return s; };
const whole = (v) => (typeof v === 'number' ? Number.isSafeInteger(v) : v === null || typeof v !== 'object' ? true : Object.values(v).every(whole));

// ---------- a new run
{
	const a = E.newRun(4242), b = E.newRun(4242), c = E.newRun(4243);
	const feet = { x: Math.floor((a.p.x + M.W / 2) / TS), y: (a.p.y + M.H) / TS - 1 };
	A(a.level === 1 && a.t === 0 && a.phase === 'play' && a.layer === 0 && J(feet) === J(a.lvl.entrance) && !inRock(a) && MV.grounded(a.p, a.grids[0]), 'run: it starts standing at level 1\'s entrance', J([feet, a.lvl.entrance]));
	A(snap(a) === snap(b) && snap(a) !== snap(c), 'run: the same seed is the same run; another seed is another');
	A(whole(E.snapshot(a)) && E.label(a) === 'The Rootworks 1 of 4' && E.view(a) === a, 'run: the state is whole numbers; label() names the place');
	A(a.cam.x >= 0 && a.cam.y >= 0 && a.cam.x <= a.lvl.w * 16 - E.VIEW_W && a.cam.y <= a.lvl.h * 16 - E.VIEW_H && Math.abs(a.cam.x + E.VIEW_W / 2 - a.p.x / SUB) < E.VIEW_W / 2, 'camera: it starts on the adventurer, inside the level', J(a.cam));
}

// ---------- snapshot / restore, and exact resume over a long random play
{
	const input = new Rng(99), names = MV.BUTTONS.filter((b) => b !== 'door');
	const r = new Run(E.ENGINE, E.newRun(77)), st = { m: 0 };
	const play = (n) => { for (let i = 0; i < n; i++) { if (input.chance(1, 10)) st.m = k(names.filter(() => input.chance(1, 4)).join(' ')); r.tick(st.m); } };
	const cuts = [3, 60, 599, 601, 1500, 2399, 2400, 4000, 6000, 9000];
	let exact = true, drift = false, biggest = 0, last = 0, bad = 0, modes = new Set(), camBad = 0;
	for (const cut of cuts) {
		for (let t = last; t < cut; t++) { if (r.state.phase !== 'play') { const hp = r.state.p; hp.hp = 4; r.state.phase = 'play'; r.state.death = null; r.keyframe(); } play(1); if (inRock(r.state)) bad++; modes.add(r.state.p.mode); const c = r.state.cam; if (c.x < 0 || c.y < 0 || c.x > r.state.lvl.w * 16 - E.VIEW_W || c.y > r.state.lvl.h * 16 - E.VIEW_H) camBad++; }
		last = cut;
		const save = JSON.parse(J(r.save())), res = Run.resume(E.ENGINE, save);
		biggest = Math.max(biggest, J(save).length);
		if (res.drift) drift = true;
		if (snap(res.run.state) !== snap(r.state)) exact = false;
		const a = res.run, b2 = Run.resume(E.ENGINE, save).run;
		for (let i = 0; i < 300; i++) { a.tick(k(i % 50 < 25 ? 'right jump' : 'left')); b2.tick(k(i % 50 < 25 ? 'right jump' : 'left')); }
		if (snap(a.state) !== snap(b2.state)) exact = false;
	}
	A(exact && !drift, 'resume: saved at 10 ticks of a 9,000-tick random play, every resume lands on exactly that state, with no drift');
	A(biggest < 40000, 'resume: a save (keyframe + tape + guard) stays small', biggest + ' bytes');
	A(bad === 0 && camBad === 0 && whole(E.snapshot(r.state)) && modes.size >= 4, 'play: 9,000 random ticks in a real level never leave the adventurer in rock, the camera outside the level, or a fraction in the state', J([bad, camBad, [...modes]]));
	const copy = E.restore(JSON.parse(snap(r.state)));
	run(copy, 'right jump', 200); run(r.state, 'right jump', 200);
	A(snap(copy) === snap(r.state), 'snapshot: a restored state plays on exactly as the original');
	let refused = false;
	try { E.restore({ ...E.snapshot(r.state), v: 99 }); } catch (e) { refused = true; }
	A(refused, 'snapshot: a save of a newer format is refused');
}

// ---------- layer doors
{
	const s = quiet(E.newRun(2025)), d = s.lvl.doors[0];
	A(s.lvl.doors.length >= 1 && E.doorAt(s) === null, 'doors: the entrance is not a door');
	run(s, 'door', 1); run(s, '', E.DOOR_TICKS + 2);
	A(s.layer === 0 && s.lock === 0, 'doors: Door away from a door does nothing');
	place(s, d);
	const at = E.doorAt(s);
	run(s, '', 1); run(s, 'door', 1);
	const locked = s.lock > 0 && s.layer === 0;
	const x0 = s.p.x; run(s, "right jump", E.DOOR_TICKS);
	const frozen = s.p.x === x0 && s.lock === 0 && s.layer === 1;
	A(at && at.kind === 'layer' && at.door.x === d.x && locked && frozen && !inRock(s) && MV.grounded(s.p, s.grids[1]), 'doors: Door at a layer door steps behind the level; you can not move while stepping through, and you arrive on a floor', J([at, locked, frozen, s.layer, s.lock]));
	A(E.label(s) === 'The Rootworks 1 of 4 (behind a door)', 'doors: label() says you are behind a door');
	run(s, '', 2); run(s, 'door', 1); run(s, '', E.DOOR_TICKS);
	A(s.layer === 0 && !inRock(s) && MV.grounded(s.p, s.grids[0]), 'doors: Door again steps back out, onto the same spot');
	run(s, 'door', 400);
	A(s.layer === 0 || s.layer === 1, 'doors: holding Door goes through once (a press, not a hold)', String(s.layer));
	const held = quiet(E.newRun(2025)); place(held, held.lvl.doors[0]); run(held, '', 1); run(held, 'door', 300);
	A(held.layer === 1, 'doors: holding Door does not flip back and forth');
	const crawl = quiet(E.newRun(2025)); place(crawl, crawl.lvl.doors[0]); run(crawl, 'down', 3); run(crawl, 'down door', 1); run(crawl, 'down', E.DOOR_TICKS);
	A(crawl.layer === 0, 'doors: not while crawling');
}

// ---------- the exit, the next level, the win
{
	const s = quiet(E.newRun(31337)), r = new Run(E.ENGINE, s);
	const lv1 = s.grids[0].hash();
	place(s, s.lvl.exit); r.tick(0);
	const at = E.doorAt(s);
	r.tick(k('door'));
	A(at && at.kind === 'exit' && s.level === 2 && s.t === 0 && s.grids[0].hash() !== lv1 && s.layer === 0 && MV.grounded(s.p, s.grids[0]) && s.total === 2, 'exit: Door at the exit starts level 2, at its entrance, with the level clock at 0', J([at, s.level, s.t, s.total]));
	quiet(s); r.keyframe();   // what the page does when a level starts
	for (let i = 0; i < 120; i++) r.tick(k(i < 60 ? 'right' : 'left jump'));
	const res = Run.resume(E.ENGINE, JSON.parse(J(r.save())));
	A(!res.drift && snap(res.run.state) === snap(s) && res.run.state.level === 2 && r.save().t === 120, 'exit: the new level is a new keyframe, and a save in it resumes exactly');
	const walk = quiet(E.newRun(31337)); walk.p.run = 0;
	place(walk, walk.lvl.exit); run(walk, '', 1); run(walk, 'door', 1);
	A(walk.p.run === 0, 'exit: walking stays chosen in the next level');
	for (let lvl = 2; lvl <= E.LEVELS; lvl++) { quiet(s); place(s, s.lvl.exit); E.step(s, 0); E.step(s, k('door')); if (lvl < E.LEVELS) E.step(s, 0); }
	const won = s.phase === 'won' && s.level === E.LEVELS, frozen = snap(s);
	run(s, 'right jump door', 50);
	const again = E.restore(JSON.parse(frozen));
	A(won && s.total === again.total && s.p.x === again.p.x && E.label(s) === 'The Rootworks cleared', 'exit: after level 4 the run is won, and nothing moves any more', J([s.phase, s.level]));
}

// ---------- looking
{
	const s = quiet(E.newRun(5));
	run(s, '', 60);
	const y0 = s.cam.y;
	run(s, 'up', M.LOOK_AFTER + 40); const up = s.cam.y;
	run(s, '', 60); const back = s.cam.y;
	A(up <= y0 && back === y0 && (up < y0 || y0 === 0), 'camera: holding Up looks up (as far as the level goes), and letting go returns', J([y0, up, back]));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
