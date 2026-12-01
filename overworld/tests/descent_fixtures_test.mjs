// descent_fixtures_test.mjs — Descent stage 6's test: scripted replays that WIN (descent_fixtures.mjs). Node only.
//   wins      each kept run, replayed from its seed by the engine, wins: every level of its route in order, on the tick
//             and at the exact end state it was recorded with; it is only presses (no state is carried in)
//   exact     replayed through a keyframe save and resume in the middle (as a reloaded page does), it ends the same
//   link      each is a ?replay= value the viewer reads, within the size a link may be
//   old runs  the run on the first slice's rules still plays as it did: today's hazards are not in it
//   secret    the run on the secret route does each step where the game asks it: the idol in hand on the Rootworks'
//             third level, washed in the Cisterns, the sealed door on the Vaults' last, then the Archive and its Seal
//   solver    tools/descent_solve.mjs finds the short run again, press for press (the search is exact, not lucky)
//   node overworld/tests/descent_fixtures_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, Run, J, checker } from './descent_lib.mjs';
import { WINS } from './descent_fixtures.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const RP = await imp('descent/js/replay.js'), SV = await imp('tools/descent_solve.mjs'), { hashJSON } = await imp('site/plat/tape.js');
const A = checker();

const ROUTE = {
	first: ['The Rootworks 1 of 4', 'The Rootworks 2 of 4', 'The Rootworks 3 of 4', 'The Rootworks 4 of 4', 'The Gearmaw'],
	secret: ['The Rootworks 1 of 4', 'The Rootworks 2 of 4', 'The Rootworks 3 of 4', 'The Rootworks 4 of 4', 'The Drowned Cisterns 1 of 3', 'The Drowned Cisterns 2 of 3', 'The Drowned Cisterns 3 of 3', 'The Vaults 1 of 3', 'The Vaults 2 of 3', 'The Vaults 3 of 3', 'The Hidden Archive', 'The Gearmaw'],
	full: ['The Rootworks 1 of 4', 'The Rootworks 2 of 4', 'The Rootworks 3 of 4', 'The Rootworks 4 of 4', 'The Drowned Cisterns 1 of 3', 'The Drowned Cisterns 2 of 3', 'The Drowned Cisterns 3 of 3', 'The Vaults 1 of 3', 'The Vaults 2 of 3', 'The Vaults 3 of 3', 'The Gearmaw'],
};

A(WINS.length === 3 && WINS.every((w) => ROUTE[w.id]), 'fixtures: a win on the first slice\'s rules, a win of the whole game, and a win by the secret route', J(WINS.map((w) => w.id)));
for (const w of WINS) {
	const r = RP.unpack(w.replay);
	A(r && r.seed === w.seed && r.rev === w.rev && r.tape.length === w.ticks && w.replay.length <= RP.REPLAY_CAP && RP.REPLAY_RE.test(w.replay), `${w.id}: a ?replay= link the viewer reads (${w.replay.length} characters; a link may be ${RP.REPLAY_CAP})`);
	// ---- played from the seed
	const s = E.newRun(r.seed, r.rev, { char: r.char, crypt: r.crypt }), places = [];
	let lvl = 0, wonAt = -1, least = 99, stones = 0, currents = 0;
	const steps = {};   // the secret route: where each step was first done
	for (let t = 0; t < r.tape.length; t++) {
		if (s.level !== lvl) { lvl = s.level; places.push(E.place(s)); stones += s.things.filter((x) => x.k === 'stone').length; currents += (s.lvl.currents || []).length; }
		const before = s.secret, was = E.place(s);
		E.step(s, r.tape.at(t));
		if (s.secret !== before) steps[s.secret] = was;
		least = Math.min(least, s.p.hp);
		if (wonAt < 0 && s.phase === 'won') wonAt = t;
	}
	A(s.phase === 'won' && J(places) === J(ROUTE[w.id]) && s.boss && s.boss.dead === 1, `${w.id}: replayed from seed ${w.seed} on rules ${w.rev}, it wins: ${places.length - 1} levels, then the Gearmaw`, J([s.phase, places.length, s.death]));
	A(wonAt === w.ticks - 1 && s.p.hp === w.hp && s.p.gold === w.gold && hashJSON(E.snapshot(s)) === w.hash && least >= 1, `${w.id}: on the tick it was recorded with (${w.ticks}: ${Math.floor(w.ticks / 3600)} min ${Math.round(w.ticks % 3600 / 60)} s), ${w.hp} hearts and ${w.gold.toLocaleString('en')} gold, the same end state`, J([wonAt, s.p.hp, s.p.gold, hashJSON(E.snapshot(s))]));
	if (w.id === 'first') A(stones === 0 && currents === 0 && E.levelsOf(s) === 4, 'first: a run on the first slice\'s rules has 4 levels and none of today\'s hazards');
	else if (w.id === 'secret') {
		A(J(steps) === J({ 1: 'The Rootworks 3 of 4', 2: 'The Drowned Cisterns 1 of 3', 3: 'The Vaults 3 of 3', 4: 'The Hidden Archive' }), 'secret: the idol is taken on the Rootworks\' third level, washed in the Cisterns, and opens the sealed door on the Vaults\' last; the Seal is taken in the Archive', J(steps));
		const plain = E.restore(E.snapshot(s)); plain.archive = 0;
		A(s.archive === 1 && s.secret === 4 && E.levelsOf(s) === 11 && s.p.ward === 1 && E.stars(s) - E.stars(plain) === E.STARS.ARCHIVE + 1, `secret: the run is one level longer, wears the Seal's ward, and pays ${E.STARS.ARCHIVE} stars for the Archive (and 1 for its level): ${E.stars(s)} in all`, J([s.archive, s.secret, E.levelsOf(s), s.p.ward, E.stars(s), E.stars(plain)]));
	} else A(stones >= 3 && E.levelsOf(s) === 10 && w.rev >= 9, 'full: the whole game as it is today: 10 levels, the Vaults\' stones on the way', J([stones, currents]));
	// ---- through a save and a resume, as a reloaded page plays it
	const run = new Run(E.ENGINE, E.newRun(r.seed, r.rev, { char: r.char, crypt: r.crypt })), half = Math.floor(w.ticks / 2);
	let last = 0;
	for (let t = 0; t < half; t++) { run.tick(r.tape.at(t)); if (run.state.level !== last) { last = run.state.level; run.keyframe(); } }
	const res = Run.resume(E.ENGINE, JSON.parse(J(run.save())));
	for (let t = half; t < w.ticks; t++) res.run.tick(r.tape.at(t));
	A(!res.drift && res.run.total === w.ticks && res.run.state.phase === 'won' && hashJSON(E.snapshot(res.run.state)) === w.hash, `${w.id}: saved at its half and resumed, it ends on the same state`, J([res.drift, res.run.state.phase]));
}

// ---------- the solver finds the short one again
{
	const first = WINS.find((w) => w.id === 'first'), t0 = Date.now(), out = SV.solve(first.seed, { rev: first.rev, budget: 20000, quiet: true });
	A(!out.failed && out.replay === first.replay && out.ticks === first.ticks, `solver: tools/descent_solve.mjs finds that run again, press for press (${Date.now() - t0} ms)`, out.failed || String(out.ticks));
	const other = SV.solve(23, { rev: 1, budget: 20000, quiet: true }), back = other.replay && RP.unpack(other.replay);
	const s = back ? E.newRun(back.seed, back.rev) : null; if (s) for (let t = 0; t < back.tape.length; t++) E.step(s, back.tape.at(t));
	A(!other.failed && s && s.phase === 'won' && s.seed === 23, 'solver: and wins another seed it was never shown', other.failed || (s && s.phase));
}

A.done();
