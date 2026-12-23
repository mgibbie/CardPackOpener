// geekchess_ladder_ui_test.mjs — the ladder picker on the ruleset cards (geekchess/js/main.js; content/ladders.js), in Chrome
// over the REAL server handler: a guest has the base level only; a signed-in account is offered what the SERVER says it has
// open (stars-earned), no more; the level picked starts the run at it (the run, its stats, its record); a reload keeps it.
//   node overworld/tests/geekchess_ladder_ui_test.mjs
import { realServer, guestServer, launch, openGame, counter, sleep, DESKTOP, PORTRAIT } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 9823, GPORT = 9824;
const srv = await realServer(PORT), guest = await guestServer(GPORT), br = await launch();
const at = (t, mode) => t.ev((m) => { const w = document.querySelector(`[data-ladder="${m}"]`); return w && { n: Number(w.querySelector('[data-ladder-at]').dataset.ladderAt), text: w.textContent, down: w.querySelector('[data-ladder-down]').disabled, up: w.querySelector('[data-ladder-up]').disabled, nav: w.querySelector('[data-ladder-up]').hasAttribute('data-nav') }; }, mode);
try {
	// a guest
	const g = await openGame(br, GPORT, 'geekchess', '?level=0&seed=81', { vp: DESKTOP });
	await g.ready(); await sleep(400);
	const g0 = await at(g, 'passant');
	A(g0 && g0.n === 0 && g0.down && g0.up && /Challenge 0/.test(g0.text) && /win a run to open/.test(g0.text), 'a guest: the base level only, and how to open the next', g0);
	A(g0.nav, 'the ladder buttons are reached by keyboard and controller (data-nav)');
	await g.close();
	// an account the server says has Decree 2 open (and nothing else)
	const token = await srv.register('geekladder');
	srv.sqlite.prepare('INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, ?)').run('starpay:geekladder', JSON.stringify({ rev: 1, total: 0, by: {}, runs: {}, rp: { cleared: [] }, day: {}, once: ['gc:usurp:1', 'gc:usurp:2'] }), Date.now());
	const state = (await srv.call('state', {}, token)).state || { username: 'geekladder' };
	const t = await openGame(br, PORT, 'geekchess', '?level=0', { vp: PORTRAIT, account: { token, state } });
	await t.ready();
	for (let i = 0; i < 40 && ((await at(t, 'usurp')) || { up: true }).up; i++) await sleep(150);   // (until stars-earned has answered)
	await sleep(600);
	const u0 = await at(t, 'usurp'), p0 = await at(t, 'passant');
	A(u0 && u0.n === 0 && !u0.up && u0.down, 'signed in: the Usurper-like card offers a higher Decree', u0);
	A(p0 && p0.up, 'and the Passant-like one, with nothing open, does not', p0);
	await t.click('[data-ladder-up="usurp"]'); await sleep(200);
	await t.click('[data-ladder-up="usurp"]'); await sleep(200);
	const u2 = await at(t, 'usurp');
	A(u2.n === 2 && u2.up && /Decree 2/.test(u2.text), 'tapped up twice: Decree 2, the highest open; no further', u2);
	await t.click('[data-ladder-up="usurp"]'); await sleep(200);
	A((await at(t, 'usurp')).n === 2, 'a third tap does nothing');
	await t.click('[data-pick-ruleset="usurp"]'); await sleep(1200);
	const run = await t.ev(() => { const r = window.__geekchess.run(); return r && { mode: r.mode, ladder: r.ladder }; });
	A(run && run.mode === 'usurp' && run.ladder === 2, 'Play starts the run at Decree 2', run);
	const rec = await t.ev(() => window.__geekchess.record());
	A(/^0u2\|/.test(rec), 'its record says so ("0u2|...")', rec && rec.slice(0, 8));
	await t.page.goto(`http://localhost:${PORT}/geekchess/?level=0`, { waitUntil: 'domcontentloaded' }); await t.ready(); await sleep(800);
	const back = await t.ev(() => { const r = window.__geekchess.run(); return r && { mode: r.mode, ladder: r.ladder }; });
	A(back && back.mode === 'usurp' && back.ladder === 2, 'a reload keeps the run at its level', back);
	A(!t.errors.length, 'no page errors', t.errors);
	await t.close();
} finally {
	await br.close(); srv.server.close(); guest.close();
}
C.done();
