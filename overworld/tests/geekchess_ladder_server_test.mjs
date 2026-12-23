// geekchess_ladder_server_test.mjs — the LADDER is unlocked on the ACCOUNT, by the server (the owner, 2026-12-10: owned things
// live on the account, server-decided; 2026-12-23: each level opens by winning the level below). The real starpay handler, a
// store in memory, a real run won and sent as its record:
//   * a run WON at level 0 opens level 1 ('stars-earned' says so); a run LOST opens nothing
//   * a run won at a level that is not open yet (a page that lied) opens nothing above what is open
//   * winning at the top level opens nothing past it; the levels are per ruleset
//   node overworld/tests/geekchess_ladder_server_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const R = await imp('geekchess/js/run.js'), AI = await imp('geekchess/js/ai.js');
const SP = await imp('server/starpay.mjs');
let pass = 0, fail = 0;
const A = (ok, msg, info) => { if (ok) { pass++; console.log('ok  - ' + msg); } else { fail++; console.log('FAIL: ' + msg + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 300) : '')); } };

const rows = new Map();
const store = {
	async get(k) { return rows.has(k) ? structuredClone(rows.get(k)) : null; },
	async setIfRev(k, v, rev) { const cur = rows.get(k); if (((cur && cur.rev) || 0) !== rev) return false; rows.set(k, structuredClone(v)); return true; },
};
const sign = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0).toString(16).padStart(8, '0') + 'a1b2c3d4e5f6').slice(0, 16); };
const T0 = Date.UTC(2026, 11, 23, 12);
const call = (action, body, username = 'ladderer', now = T0 + 20 * 60_000) => SP.handleStarpay({ action, body, store, username, now, sign, random: () => 0.5, json: (o, status = 200) => ({ ...o, status }) });

// a run played to its end: you at AI level 3, the opponent at the run's level 0; the opponents weakened (TUNE) so it is won fast
function playRun(seed, ladder, win) {
	let run = R.newRun({ seed, level: 0, mode: 'passant', ladder }), n = 0;
	while (run.phase !== 'won' && run.phase !== 'lost' && n++ < 20000) {
		if (run.phase === 'match') {
			if (!win && run.match.side === 0) { run = R.runAct(run, { k: 'resign' }); break; }
			run = R.runAct(run, { k: 'move', a: AI.choose(run.match, { level: run.match.side === 0 ? 2 : R.foeLevel(run), seed: R.aiSeed(run) }) });
		} else {
			const acts = R.runActions(run);
			run = R.runAct(run, acts.find((a) => a.k === 'pick' && a.kind === 'standard') || acts.find((a) => a.k === 'pick') || acts.find((a) => a.k === 'pack') || acts.find((a) => a.k === 'next'));
		}
	}
	return run;
}
let seedN = 0;
const earn = async (ladder, win, username = 'ladderer') => {
	const seed = SP.seedFor(sign, username, 'geekchess', T0 + 1000 * ++seedN);   // (each run its own seed: a run is paid once)
	const run = playRun(seed, ladder, win);
	return { run, r: await call('stars-earn', { game: 'geekchess', seed, acts: R.encode(run) }, username) };
};
const levels = async (u = 'ladderer') => (await call('stars-earned', {}, u)).levels.geekchess;

const tune = R.TUNE.foe;
R.TUNE.foe = 0.05;   // (the server replays with the same module: the same weak opponents)
try {
	A(JSON.stringify(await levels()) === JSON.stringify({ passant: 0, gambit: 0, rook: 0, usurp: 0 }), 'a new account has only the base level open in every ruleset');
	const lost = await earn(0, false);
	A(lost.run.phase === 'lost' && lost.r.status === 200 && (await levels()).passant === 0, 'a run LOST opens nothing', lost.r);
	const won = await earn(0, true);
	A(won.run.phase === 'won' && won.r.status === 200 && won.r.levels && won.r.levels.geekchess.passant === 1, 'a run WON at level 0 opens level 1 (the payout says so)', { phase: won.run.phase, r: won.r });
	A((await levels()).passant === 1 && (await levels()).gambit === 0, 'and stars-earned says so; the other rulesets are still at 0');
	const skip = await earn(3, true);
	A(skip.run.phase === 'won' && (await levels()).passant === 1, 'a run won at a level that is not open (3) opens nothing past what is open', await levels());
	const next = await earn(1, true);
	A(next.run.phase === 'won' && (await levels()).passant === 2, 'a run won at level 1, which is open, opens level 2');
	// the top: an account with every level open
	rows.set('starpay:top', { rev: 1, total: 0, by: {}, runs: {}, rp: { cleared: [] }, day: {}, once: Array.from({ length: 8 }, (_, i) => 'gc:passant:' + (i + 1)) });
	const top = await earn(8, true, 'top');
	A(top.run.phase === 'won' && (await levels('top')).passant === 8 && !rows.get('starpay:top').once.includes('gc:passant:9'), 'winning at the top level opens nothing past it');
	A(SP.geekchessLevel({ once: ['gc:passant:2'] }, 'passant') === 0, 'levels open in order: level 2 alone, without level 1, is not open');
} finally { R.TUNE.foe = tune; }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
