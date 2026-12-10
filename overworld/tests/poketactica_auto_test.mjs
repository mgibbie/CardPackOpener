// poketactica_auto_test.mjs — A WATCHED MATCH (owner, 2026-12-09: Shadow Circuit's fights "in a more poketactica
// setting"): a Poketactica battle with the computer on every seat, played one computer phase at a time.
//   The engine (battle.js setup.pvp.step): without the flag nothing changes (a match with only computers is called at
//   once, as before); with it, each { t: 'cpu' } action plays the phase of the computer whose turn it is, the match runs
//   to a real end, and it replays from its recipe.
//   The page (/poketactica/?auto=<packed recipe>): Poketactica's own board plays the match by itself, with no replay
//   bar, and tells the page that framed it when it is ready and when it is over, with the engine's winner.
//   node overworld/tests/poketactica_auto_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { counter, waitFor, guestServer, launch, ROOT } from './solo_game_lib.mjs';
import * as B from '../../poketactica/js/engine/battle.js';
import { arenaById, arenaSetup } from '../../poketactica/js/arenas.js';
import { makeFigurine } from '../../poketactica/js/figurine.js';
import { recipeOf, validRecipe, packRecipe, unpackRecipe, replayTo } from '../../poketactica/js/replay.js';
import { makeRng } from '../../overworld/rules/rng.js';

const PORT = 9911;
const T = counter(), A = T.A;
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const data = { species: J('overworld/data/species_battle.json'), abilities: J('overworld/data/species_abilities.json'), extra: J('overworld/data/species_extra.json'), moves: J('overworld/data/moves_battle.json'), shapes: J('poketactica/data/move_shapes.json'), abilityShapes: J('poketactica/data/ability_shapes.json') };
const fig = (sp, lv, tag) => makeFigurine(sp, lv, makeRng(tag), data, { id: tag, shinyRate: 0 });
const teamA = () => [fig('pikachu', 30, 'a0'), fig('squirtle', 30, 'a1'), fig('geodude', 30, 'a2')];
const teamB = () => [fig('charmander', 30, 'b0'), fig('bulbasaur', 30, 'b1'), fig('abra', 30, 'b2')];
const setupOf = (step, cpuB = true) => { const s = { ...arenaSetup(arenaById('duel-hill'), [{ team: teamA(), cpu: true }, { team: teamB(), cpu: cpuB }]), rev: B.RULES_REV }; if (step) s.pvp.step = true; return s; };

// ---------- the engine ----------
{
	// without the flag: as it always was
	const S0 = B.newBattle('auto-1', setupOf(false), data);
	A(S0.over === 'done' && !S0.pvp.step && !S0.log.some((e) => e.t === 'hit'), 'without the flag nothing changes: a match with only computers is called at once, before a blow is struck');
	const H = B.newBattle('auto-1', setupOf(false, false), data);
	A(!H.over && B.curSide(H) === 'b' && !B.act(H, { t: 'cpu' }, data).ok, 'and a computer in the first seat still plays at once, then waits for the player (who cannot ask for a computer phase)');
	// with it
	const S = B.newBattle('auto-1', setupOf(true), data);
	A(!S.over && S.pvp.step === 1 && B.curSide(S) === 'a' && S.units.every((u) => u.x == null) && S.log.length === 0, 'a watched match starts with nobody on the board: nothing is played until it is asked for');
	const r1 = B.act(S, { t: 'cpu' }, data);
	A(r1.ok && B.curSide(S) === 'b' && r1.events.some((e) => e.t === 'deploy') && S.units.some((u) => u.side === 'a' && u.x != null) && S.units.filter((u) => u.side === 'b').every((u) => u.x == null), 'one { t: "cpu" }: seat a\'s computer deploys and plays its phase, and the turn passes to seat b');
	const logLen = S.log.length;
	A(!B.act(S, { t: 'end', by: 'b' }, data).ok && !B.act(S, { t: 'deploy', uid: S.units.find((u) => u.side === 'b').uid, by: 'b' }, data).ok && S.log.length === logLen && B.curSide(S) === 'b', 'nobody plays the phase of a computer by hand: an action for its seat is refused');
	let n = 1;
	while (!S.over && n < 200) { if (!B.act(S, { t: 'cpu' }, data).ok) break; n++; }
	A(S.over === 'done' && ['a', 'b'].includes(S.pvp.winner) && n >= 4 && n <= 62 && S.log.some((e) => e.t === 'hit') && S.log.some((e) => e.t === 'ko') && S.log.some((e) => e.t === 'move'), 'phase by phase the match is really fought (figurines walk, strike and faint) to a winner', [n, S.pvp.winner, S.turn]);
	A(!B.act(S, { t: 'cpu' }, data).ok, 'when it is over nothing more is played');
	const R = B.replay('auto-1', setupOf(true), Array.from({ length: n }, () => ({ t: 'cpu' })), data);
	A(R.over && R.pvp.winner === S.pvp.winner && R.log.length === S.log.length && R.turn === S.turn, 'the same seed, setup and number of phases: the same match');
	const O = B.replay('auto-2', setupOf(true), Array.from({ length: 80 }, () => ({ t: 'cpu' })), data);
	A(O.over && JSON.stringify(O.log) !== JSON.stringify(S.log), 'another seed plays another match, to an end');
	// a match that is never decided is called on HP at the round cap
	let capped = 0, all = 0;
	for (let g = 0; g < 30; g++) { const X = B.newBattle('cap' + g, setupOf(true), data); let k = 0; while (!X.over && k < 200) { B.act(X, { t: 'cpu' }, data); k++; } all += X.over ? 1 : 0; if (X.turn > B.PVP_ROUNDS) capped++; }
	A(all === 30, '30 watched matches all end (after ' + B.PVP_ROUNDS + ' rounds a match is called on the HP left)', [all, capped]);
	// a team of up to 10 (Shadow Circuit, owner 2026-12-09: "up to 10 pokemon"): all of it is in a watched match, 6 on the map at a time
	{
		const sp = ['pikachu', 'squirtle', 'geodude', 'charmander', 'bulbasaur', 'abra', 'machop', 'gastly', 'eevee', 'oddish', 'onix', 'cubone'];
		const big = (tag, n) => sp.slice(0, n).map((x, i) => fig(x, 25, tag + i));
		const mk = (step) => { const st = { ...arenaSetup(arenaById('duel-moat'), [{ team: big('a', 12), cpu: true }, { team: big('b', 10), cpu: true }]), rev: B.RULES_REV }; if (step) st.pvp.step = true; return st; };
		const W = B.newBattle('ten', mk(true), data);
		A(W.units.filter((u) => u.side === 'a').length === B.STEP_TEAM && B.STEP_TEAM === 10 && W.units.filter((u) => u.side === 'b').length === 10, 'a watched match takes up to 10 figurines a seat (an 11th and 12th are left out)');
		let most = 0, k = 0, fielded = new Set();
		while (!W.over && k < 200) { B.act(W, { t: 'cpu' }, data); k++; const on = W.units.filter((u) => u.side === 'a' && u.hp > 0 && u.x != null); most = Math.max(most, on.length); for (const u of W.units) if (u.side === 'a' && u.x != null) fielded.add(u.uid); }
		A(W.over && most <= B.MAX_DEPLOYED && most >= 4 && fielded.size > B.MAX_DEPLOYED, 'no more than 6 of a seat are on the map at once; the rest come on as room is made (' + fielded.size + ' of 10 took the field)', [most, fielded.size]);
		A(B.newBattle('ten', mk(false), data).units.filter((u) => u.side === 'a').length === B.MAX_DEPLOYED, 'an ordinary match still takes 6 a seat');
		const r10 = recipeOf('ten', mk(true), []), r6 = recipeOf('ten', mk(false), []);
		r10.setup.pvp.seats[0].team = r10.setup.pvp.seats[0].team.slice(0, 10);
		A(validRecipe(r10) && !validRecipe(r6) && r10.setup.pvp.seats[1].team.length === 10, 'and so its recipe may hold 10 a seat (an ordinary one, 6)');
	}
	// the recipe
	const rec = recipeOf('auto-1', setupOf(true), Array.from({ length: n }, () => ({ t: 'cpu' })), { label: 'A watched match', names: { a: 'Your team', b: "bob's team", z: 'nobody', c: 7 } });
	A(validRecipe(rec) && rec.setup.pvp.step === true && rec.setup.pvp.seats.every((s) => s.cpu) && !recipeOf('x', setupOf(false), []).setup.pvp.step, 'its recipe keeps the flag (and a match without it has none)');
	const half = replayTo(rec, n >> 1, data);
	A(!half.over && half.pvp.step === 1, 'the recipe can be played to any phase');
	const code = await packRecipe(rec), back = await unpackRecipe(code);
	A(/^[A-Za-z0-9._-]+$/.test(code) && code.length < 8000 && JSON.stringify(back) === JSON.stringify(rec), 'packed, it fits a link (' + code.length + ' characters)');

	// ---------- the page ----------
	const server = await guestServer(PORT);
	const browser = await launch();
	try {
		const open = async (query, framed) => {
			const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
			await page.setViewport({ width: 1100, height: 720, deviceScaleFactor: 1 });
			const errors = []; page.on('pageerror', (e) => errors.push(e.message));
			await page.evaluateOnNewDocument(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
			if (framed) {
				await page.goto(`http://localhost:${PORT}/site/ui/`, { waitUntil: 'domcontentloaded' });
				await page.evaluate((src) => { window.__told = []; addEventListener('message', (e) => { if (e.data && e.data.t === 'poketactica-auto') window.__told.push({ ...e.data, origin: e.origin, mine: e.source === document.querySelector('iframe').contentWindow }); }); const f = document.createElement('iframe'); f.src = src; f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999'; document.body.appendChild(f); }, '/poketactica/' + query);
				await waitFor(() => page.frames().some((x) => /\/poketactica\/\?auto=/.test(x.url())), 10000);
				return { page, errors, pt: page.frames().find((x) => /\/poketactica\/\?auto=/.test(x.url())), ctx };
			}
			await page.goto(`http://localhost:${PORT}/poketactica/${query}`, { waitUntil: 'domcontentloaded' });
			return { page, errors, pt: page.mainFrame(), ctx };
		};
		const t = await open('?auto=' + encodeURIComponent(code) + '&speed=4', true);
		A(await waitFor(() => t.pt.evaluate(() => !!(window.__poketactica && window.__poketactica.auto && window.__poketactica.auto.ready)), 45000), 'the link opens the match on Poketactica\'s board');
		A(await t.pt.evaluate((n) => { const P = window.__poketactica.P; return window.__poketactica.mode === 'replay' && document.body.classList.contains('pt-auto') && document.body.classList.contains('pt-watch') && document.getElementById('rp-bar').hidden && document.getElementById('hub').hidden !== false && window.__poketactica.replayTotal === n && P.S.pvp.step === 1 && P.auto === 4; }, n), 'it is watch-only: no camp, no replay bar, the speed the link asked for');
		A(JSON.stringify(rec.names) === JSON.stringify({ a: 'Your team', b: "bob's team" }) && await t.pt.evaluate(() => { const P = window.__poketactica.P; return P.autoNames.a === 'Your team' && P.autoNames.b === "bob's team" && /^(Your team|bob's team)'s turn/.test(document.getElementById('turn').textContent); }), 'the seats are called what the recipe calls them, not "Seat 1"', await t.pt.evaluate(() => document.getElementById('turn').textContent));
		A(await waitFor(() => t.page.evaluate(() => window.__told.some((m) => m.ready && m.mine && m.origin === location.origin)), 5000), 'it tells the page that framed it that it is ready');
		A(await waitFor(() => t.pt.evaluate(() => window.__poketactica.replayAt() >= 2), 60000), 'and plays by itself, a phase after a phase');
		await t.pt.evaluate(() => window.postMessage({ t: 'poketactica-auto-speed', speed: 8 }, location.origin));
		A(await waitFor(() => t.pt.evaluate(() => window.__poketactica.P.auto === 8), 3000), 'the framing page can change its speed');
		A(await waitFor(() => t.page.evaluate(() => window.__told.some((m) => m.done)), 240000), 'when the last phase has been shown it says the match is over');
		const told = await t.page.evaluate(() => window.__told.find((m) => m.done));
		A(told.winner === S.pvp.winner && told.turn === S.turn && await t.pt.evaluate(() => window.__poketactica.P.S.over === 'done' && window.__poketactica.replayAt() === window.__poketactica.replayTotal), 'with the winner the engine names: ' + S.pvp.winner, told);
		A(await t.page.evaluate(() => window.__told.filter((m) => m.done).length === 1), 'it says so once');
		A(!t.errors.length, 'no page errors', t.errors);
		await t.ctx.close();
		// a link that is not a watched match
		const plain = await packRecipe(recipeOf('auto-1', setupOf(false, false), []));
		for (const [what, q] of [['a recipe without the flag', '?auto=' + encodeURIComponent(plain)], ['a link that is not a recipe', '?auto=zzzz']]) {
			const bad = await open(q, false);
			A(await waitFor(() => bad.pt.evaluate(() => /could not be read|could not be opened/.test(document.body.textContent)), 30000) && await bad.pt.evaluate(() => !(window.__poketactica.auto && window.__poketactica.auto.ready)), what + ' is refused politely');
			await bad.ctx.close();
		}
	} finally {
		await browser.close();
		server.close();
	}
}
T.done();
