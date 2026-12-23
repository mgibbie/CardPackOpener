// geekchess_endless_test.mjs — ENDLESS for all four rulesets (the owner, 2026-12-23: "Yes, for all four", no extra stars):
// a won run offers { k: 'endless' }; it goes on past the last stage / act / round against harder opponents; its stars stay
// what the run had earned when it was won, through more wins and the final loss; a run not won has no Endless.
//   node overworld/tests/geekchess_endless_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const R = await imp('geekchess/js/run.js'), AI = await imp('geekchess/js/ai.js'), UR = await imp('geekchess/js/urun.js');
const { PIECES } = await imp('geekchess/js/content/pieces.js');
let pass = 0, fail = 0;
const A = (ok, msg, info) => { if (ok) { pass++; console.log('ok  - ' + msg); } else { fail++; console.log('FAIL: ' + msg + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 300) : '')); } };
const strength = (m) => Object.values(m.pieces).filter((p) => p.side === 1).reduce((a, p) => a + (PIECES[p.type].royal ? 0 : PIECES[p.type].value), 0);
/** Plays the match / fight out with you far stronger: a win, for the test. */
const playOut = (run) => { let n = 0; while ((run.phase === 'match' || run.phase === 'fight') && n++ < 900) run = R.runAct(run, { k: 'move', a: AI.choose(run.match, { level: run.match.side === 0 ? 3 : 0, seed: R.aiSeed(run) }) }); return run; };

// ---- Passant-like: stage 6 and on, 9 more difficulty a stage
{
	let run = R.newRun({ seed: 5 });
	A(!R.runActions(run).some((a) => a.k === 'endless'), 'a run not won has no Endless');
	Object.assign(run, { phase: 'won', stage: 5, round: 3, won: 15, bosses: 5 });
	const stars = R.starsFor(run);
	A(stars === 15 * 2 + 5 * 5 + 25 && R.runActions(run).some((a) => a.k === 'endless'), `a won run: its stars (${stars}), and Endless`);
	run = R.runAct(run, { k: 'endless' });
	A(run.phase === 'select' && run.stage === 6 && run.round === 1, 'Endless: stage 6, round 1');
	const st6 = RUNSdiff(run);
	A(st6 >= 49 + 9, 'its rounds are 9 harder than stage 5\'s', st6);
	run = R.runAct(run, { k: 'pick', kind: 'standard' });
	run = playOut(run);
	A(R.starsFor(run) === stars, 'more wins: the stars stay those of the run\'s win', [R.starsFor(run), stars, run.won]);
	if (run.phase === 'shop') { run = R.runAct(run, { k: 'next' }); run = R.runAct(run, { k: 'pick', kind: 'standard' }); run = R.runAct(run, { k: 'resign' }); }
	A(run.phase === 'lost' && R.starsFor(run) === stars, 'and the end: the same stars');
	function RUNSdiff(r) { return R.difficulty(r.offers.standard.army); }
}
// ---- Gambonanza-like: stage 6 and on, a quarter stronger each stage
{
	let run = R.newRun({ seed: 6, mode: 'gambit' });
	Object.assign(run, { phase: 'won', stage: 5, game: 5, won: 25, bosses: 5 });
	const stars = R.starsFor(run);
	run = R.runAct(run, { k: 'endless' });
	A(run.phase === 'formation' && run.stage === 6 && run.game === 1 && run.foe.length > 0, 'Gambonanza-like Endless: stage 6, game 1');
	const g = R.runAct(run, R.runActions(run).find((a) => a.k === 'go') || { k: 'go' });
	A(strength(g.match) > 0 && R.starsFor(g) === stars, 'its opponent is there; the stars stay', [strength(g.match), R.starsFor(g)]);
}
// ---- Rookery-like: act 4 and on
{
	let run = R.newRun({ seed: 7, mode: 'rook' });
	run = R.runAct(R.runAct(run, { k: 'starter', i: 0 }), { k: 'take', i: 0 });
	Object.assign(run, { phase: 'won', act: 3, node: 10, won: 15, bosses: 3, count: 12, shop: null });
	const stars = R.starsFor(run);
	run = R.runAct(run, { k: 'endless' });
	A(run.act === 4 && run.node === 0 && run.phase === 'shop', 'Rookery-like Endless: act 4 begins with a shop');
	run = R.runAct(run, { k: 'next' });
	A(run.phase === 'fight' && run.fight.target === 6 + run.count + 4, 'its fights are harder (the target grows with the act)', run.fight);
	A(R.starsFor(run) === stars, 'the stars stay');
}
// ---- Usurper-like: round 11 and on (Lords; every third round a final boss), more Power for them
{
	let run = R.newRun({ seed: 8, mode: 'usurp' });
	run = R.runAct(R.runAct(run, { k: 'deck', key: 'realm' }), { k: 'pick', i: 0 });
	Object.assign(run, { phase: 'won', round: 10, won: 10, bosses: 4 });
	const stars = R.starsFor(run);
	run = R.runAct(run, { k: 'endless' });
	A(run.round === 11 && run.phase === 'offer' && run.offer.kind === 'draft' && run.queue.length >= 11, 'Usurper-like Endless: a draft, then round 11', [run.round, run.phase]);
	run = R.runAct(run, { k: 'add', i: 0 });
	run = R.runAct(run, { k: 'go' });
	A(run.phase === 'match' && run.match.decks[1].start === Math.round(5 * UR.TUNE.foe) + 1 && R.starsFor(run) === stars, 'round 11: a Lord, with more Power (that of the final tier, +1 a round past 10); the stars stay', [run.match.decks[1].start, R.starsFor(run), stars]);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
