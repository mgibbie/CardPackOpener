// tools/pokespire_tune.mjs — measure a Pokespire tuning with the test players (Plans/POKESPIRE_SPIRE_PLAN.md, S7).
//
//   node tools/pokespire_tune.mjs <from> <to> <plain|better|deep> [tuning JSON | -] [campaign | -] [level 0-20]
//
// Plays runs of seeds from..to (seed = n x 101) with one of the players of pokespire/js/autoplay.js and prints one JSON
// line: how many it won, the fights it won, and where it lost (map:kind of stop). A tuning given here replaces
// run.js's TUNE for this process only (run.js reads globalThis.__pokespireTune), so a setting is tried without an edit.
// It is slow: about 2 s a run for `plain`, 10 s for `better`, a minute or more for `deep`. Split the seeds over several
// processes to use every core.
const [from, to, who, tune, campaign] = [+process.argv[2] || 1, +process.argv[3] || 12, process.argv[4] || 'better', process.argv[5], process.argv[6] && process.argv[6] !== '-' ? process.argv[6] : ''];
const level = +process.argv[7] || 0;
if (tune && tune !== '-') globalThis.__pokespireTune = JSON.parse(tune);
const Run = await import('../pokespire/js/run.js'), AP = await import('../pokespire/js/autoplay.js');
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
const deep = (R, L, r) => (R.phase === 'combat' ? { t: 'fight', a: AP.chooseBetter(R.combat, true) } : AP.chooseRunBetter(R, L, r));
const pick = who === 'deep' ? deep : who === 'better' ? AP.chooseRunBetter : AP.chooseRun;
let won = 0, fights = 0; const died = {};
for (let s = from; s <= to; s++) {
	let Q = Run.newRun({ seed: s * 101, ...(campaign ? { campaign } : {}), ...(level ? { level } : {}) }); const r = lcg(s * 7919 + 1); let n = 0;
	while (Q.phase !== 'won' && Q.phase !== 'lost' && n < 9000) { Q = Run.actRun(Q, pick(Q, Run.legalRun, r)); n++; }
	if (Q.phase === 'won') won++; else { const k = Q.phase !== 'lost' ? 'stuck' : (Q.act + 1) + ':' + ((Q.node || {}).type || '?'); died[k] = (died[k] || 0) + 1; }
	fights += Q.stats.wins;
}
console.log(JSON.stringify({ who, rules: Run.RUN_REV, level, n: to - from + 1, won, fights, died }));
