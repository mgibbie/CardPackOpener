// tools/geekchess-sim.mjs — Geek Chess's BALANCE SIMULATOR (Plans/GEEK_CHESS_PLAN.md stage 7). Plays whole runs of a ruleset
// with the AI on both sides (your side at Club by default, the opponent at the run's level) and a simple buying policy per
// ruleset, in parallel worker threads, and prints the full-run win rate and where runs end. The owner's target (2026-12-23):
// about 1 run in 3 won.
//   node tools/geekchess-sim.mjs --rule=passant|gambit|rook|usurp [--runs=12] [--workers=4] [--foe=1.0] [--mine=2] [--level=1]
// --foe sets the ruleset's TUNE.foe (its opponent's strength) for a trial; nothing is written.
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { fileURLToPath, pathToFileURL } from 'url';
import path from 'path';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..');
const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.split('=')[1] : d; };

async function playRun({ rule, seed, foe, mine, level }) {
	const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
	const R = await imp('geekchess/js/run.js'), AI = await imp('geekchess/js/ai.js');
	const mod = await imp({ passant: 'geekchess/js/run.js', gambit: 'geekchess/js/grun.js', rook: 'geekchess/js/rrun.js', usurp: 'geekchess/js/urun.js' }[rule]);
	const { PIECES } = await imp('geekchess/js/content/pieces.js');
	if (foe !== null) mod.TUNE.foe = foe;   // (no --foe: the ruleset's own setting)
	let run = R.newRun({ seed: 'sim-' + seed, level, mode: rule }), n = 0;
	const t0 = Date.now(), val = (t) => (PIECES[t] ? PIECES[t].value : 0);
	while (!['won', 'lost'].includes(run.phase) && n++ < 30000) {
		if (run.match && (run.phase === 'match' || run.phase === 'fight')) {
			const a = AI.choose(run.match, { level: run.match.side === 0 ? mine : R.foeLevel(run), seed: R.aiSeed(run) });
			run = R.runAct(run, { k: 'move', a }); continue;
		}
		const acts = R.runActions(run), find = (f) => acts.find(f);
		let a = null;
		if (rule === 'passant') {
			if (run.phase === 'select') a = find((x) => x.kind === 'boss') || find((x) => x.kind === 'standard');
			else if (run.phase === 'shop') { const buys = acts.filter((x) => x.k === 'buy').map((x) => [x, run.shop.offers[x.i]]).sort((p, q) => (q[1].what === 'piece' ? val(q[1].type) * 2 : q[1].price) - (p[1].what === 'piece' ? val(p[1].type) * 2 : p[1].price)); a = buys.length ? buys[0][0] : find((x) => x.k === 'next'); }
			else a = acts[0];
		} else if (rule === 'gambit') {
			if (run.phase === 'formation') { a = find((x) => x.k === 'place' && !run.roster[x.i].at && !run.roster.some((q) => q.at && q.at[0] === x.at[0] && q.at[1] === x.at[1])) || find((x) => x.k === 'go'); }
			else if (run.phase === 'shop') { const full = run.roster.filter((q) => q.at).length >= run.cap; a = (full && find((x) => x.k === 'upgrade')) || acts.filter((x) => x.k === 'buy' && run.shop.items[x.i].what === 'piece').sort((p, q) => val(run.shop.items[q.i].type) - val(run.shop.items[p.i].type))[0] || find((x) => x.k === 'buy') || find((x) => x.k === 'token' && run.shop.tokens[x.i].key.startsWith('piece')) || find((x) => x.k === 'next'); }
			else a = acts[0];
		} else if (rule === 'rook') {
			if (run.phase === 'shop') { const buys = acts.filter((x) => x.k === 'buy').sort((p, q) => run.shop.items[q.i].price - run.shop.items[p.i].price); a = buys[0] || find((x) => x.k === 'next'); }
			else if (run.phase === 'reward' || run.phase === 'boost0') a = acts.find((x) => x.k === 'take' && x.i >= 0 && run.reward.offers[x.i].what !== 'gold') || acts[0];
			else if (run.phase === 'event') a = acts[acts.length - 1];
			else a = acts[0];
		} else {
			if (run.phase === 'offer' && run.offer.kind === 'draft') { const adds = acts.filter((x) => x.k === 'add'); a = adds.sort((p, q) => val(run.offer.options[q.i]) - val(run.offer.options[p.i]))[0]; }
			else a = acts[0];
		}
		run = R.runAct(run, a);
	}
	const where = rule === 'passant' ? run.stage : rule === 'gambit' ? run.stage : rule === 'rook' ? run.act : run.round;
	return { seed, won: run.phase === 'won', at: where, wins: run.won, secs: Math.round((Date.now() - t0) / 1000) };
}

if (!isMainThread) {
	parentPort.on('message', async (job) => { try { parentPort.postMessage(await playRun(job)); } catch (e) { parentPort.postMessage({ seed: job.seed, error: String(e && e.stack || e) }); } });
} else {
	const rule = arg('rule', 'passant'), runs = Number(arg('runs', 12)), workers = Math.min(Number(arg('workers', 4)), runs), foe = arg('foe', null) === null ? null : Number(arg('foe')), mine = Number(arg('mine', 2)), level = Number(arg('level', 1));
	const jobs = [...Array(runs).keys()].map((i) => ({ rule, seed: i + 1, foe, mine, level })), out = [];
	const t0 = Date.now();
	// (every worker is shut down at the end, and one that dies is counted and replaced: before, the worker that sent the last
	// result was left running, so the process never exited)
	const pool = new Set();
	await new Promise((done) => {
		let left = jobs.length;
		const finish = (r) => {
			out.push(r);
			process.stdout.write(r.error ? `seed ${r.seed}: ERROR ${r.error.split('\n')[0]}\n` : `seed ${r.seed}: ${r.won ? 'WON' : 'lost at ' + r.at} (${r.wins} won, ${r.secs}s)\n`);
			if (--left > 0) return false;
			for (const w of pool) w.terminate();
			done();
			return true;
		};
		const spawn = () => {
			const wk = new Worker(fileURLToPath(import.meta.url), { workerData: {} });
			pool.add(wk);
			let job = null;
			const next = () => { job = jobs.shift() || null; if (job) wk.postMessage(job); else { pool.delete(wk); wk.terminate(); } };
			wk.on('message', (r) => { job = null; if (!finish(r)) next(); });
			wk.on('error', (e) => { pool.delete(wk); if (job && !finish({ seed: job.seed, error: 'worker died: ' + (e && e.message) })) spawn(); });
			next();
		};
		for (let w = 0; w < workers; w++) spawn();
	});
	const ok = out.filter((r) => !r.error), won = ok.filter((r) => r.won).length, at = {};
	for (const r of ok) if (!r.won) at[r.at] = (at[r.at] || 0) + 1;
	console.log(`\n${rule} (foe ${foe ?? 'as set'}, you at level ${mine}, them at ${level}): ${won}/${ok.length} runs won (${Math.round((100 * won) / Math.max(1, ok.length))}%), average ${(ok.reduce((a, r) => a + r.wins, 0) / Math.max(1, ok.length)).toFixed(1)} matches won; lost at ${JSON.stringify(at)}; ${Math.round((Date.now() - t0) / 1000)}s`);
	void workerData;
}
