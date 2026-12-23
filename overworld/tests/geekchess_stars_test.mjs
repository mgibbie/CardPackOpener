// geekchess_stars_test.mjs — Geek Chess pays stars on the account (Plans/GEEK_CHESS_PLAN.md stage 6; the owner, 2026-12-23: 2 a
// match won, 5 a boss, 25 a run; the server replays the run and spot-checks the opponent). Chrome, over the REAL server
// handler (server/mp.mjs over sqlite).
//   * signed in, a run is begun on the server's seed; when it ends its record is sent, the server replays it and pays; the
//     end card says so and the wallet shows it; a reload does not send it again
//   * a guest's run says what it would be worth and to sign in; a run on a seed typed into the address is practice
//   * the record the page sends is the run's own (it replays to the same run)
//   node overworld/tests/geekchess_stars_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { realServer, guestServer, launch, openGame, counter, sleep, waitFor, DESKTOP } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const GR = await import(pathToFileURL(path.join(ROOT, 'geekchess/js/run.js')).href);
const PORT = 9817, GPORT = 9818;
const srv = await realServer(PORT), guest = await guestServer(GPORT), br = await launch();
/** Wins `wins` matches with the strongest AI for you, then resigns. */
async function play(t, wins) {
	for (let i = 0; i < 1500; i++) {
		const st = await t.ev(() => { const r = window.__geekchess.run(); return { phase: r.phase, won: r.won, scr: window.__geekchess.screen(), side: window.__geekchess.state() && window.__geekchess.state().side, busy: window.__geekchess.busy() }; });
		if (st.phase === 'won' || st.phase === 'lost') return st;
		if (st.phase === 'select') { await t.click(st.scr === 'select' && (await t.has('[data-pick="standard"]')) ? '[data-pick="standard"]' : '[data-pick="boss"]'); await sleep(300); continue; }
		if (st.phase === 'shop') { if (st.scr.includes('winnings')) await t.click('#gc-win-go'); else await t.click('[data-next]'); await sleep(250); continue; }
		if (st.phase === 'match') { if (st.won >= wins && st.side === 0 && !st.busy) { await t.click('#gc-resign'); await sleep(400); continue; } await t.ev(() => window.__geekchess.autoplay()); await sleep(250); }
	}
	return null;
}
try {
	const token = await srv.register('geekpay');
	const state = (await srv.call('state', {}, token)).state || { username: 'geekpay' };
	const t = await openGame(br, PORT, 'geekchess', '?new=1&level=0', { vp: DESKTOP, account: { token, state } });
	A(await t.ready(), 'signed in, the page opens a run');
	const seed = await t.ev(() => window.__geekchess.run().seedStr);
	A(/^[0-9a-z]{7,10}-[0-9a-f]{12}$/.test(seed) && srv.log.some((l) => l.action === 'stars-seed' && l.body.game === 'geekchess'), 'the run is begun on the server\'s seed (stars-seed)', seed);
	const end = await play(t, 1);
	await waitFor(() => t.ev(() => window.__geekchess.pay() && window.__geekchess.pay().state !== 'sending'), 20000);
	const pay = await t.ev(() => ({ pay: window.__geekchess.pay(), text: document.getElementById('gc-end-pay').textContent, wallet: window.__geekchess.wallet(), record: window.__geekchess.record() }));
	const claimed = srv.log.filter((l) => l.action === 'stars-earn' && l.body.game === 'geekchess');
	A(end && end.phase === 'lost' && claimed.length === 1 && pay.pay.state === 'paid' && pay.pay.stars === 2 && /\+2 ★/.test(pay.text), 'one match won, then lost: the record is sent, the server replays and pays 2 stars; the end card says so', pay);
	A(pay.wallet >= 2, `and the wallet shows it (★ ${pay.wallet})`);
	const back = GR.replayRecord(seed, claimed[0].body.acts);
	A(back.phase === 'lost' && back.won === 1 && claimed[0].body.acts === pay.record, 'the record sent is the run\'s own: it replays to the same run');
	await t.page.goto(`http://localhost:${PORT}/geekchess/?level=0`, { waitUntil: 'domcontentloaded' }); await t.ready(); await sleep(800);
	A(srv.log.filter((l) => l.action === 'stars-earn' && l.body.game === 'geekchess').length === 1 && (await t.ev(() => window.__geekchess.pay().state)) === 'paid', 'a reload shows the paid run, and does not send it again');
	A(!t.errors.length, 'no page errors', t.errors);
	await t.close();
	// a guest; a typed-in seed
	const g = await openGame(br, GPORT, 'geekchess', '?new=1&level=0', { vp: DESKTOP });
	await g.ready(); await sleep(300);
	await g.click('[data-pick="standard"]'); await sleep(300); await g.click('#gc-resign'); await sleep(500);
	const gp = await g.ev(() => ({ pay: window.__geekchess.pay(), text: document.getElementById('gc-end-pay').textContent }));
	A(gp.pay.state === 'guest' && /Sign in to earn stars/.test(gp.text), 'a guest\'s run ends asking to sign in to earn stars', gp);
	await g.close();
	const token2 = await srv.register('geektyped');
	const p = await openGame(br, PORT, 'geekchess', '?new=1&seed=12345&level=0', { vp: DESKTOP, account: { token: token2, state: { username: 'geektyped' } } });
	await p.ready(); await sleep(300);
	await p.click('[data-pick="standard"]'); await sleep(300); await p.click('#gc-resign'); await sleep(600);
	const pp = await p.ev(() => window.__geekchess.pay());
	A(pp.state === 'practice' && !srv.log.some((l) => l.action === 'stars-earn' && l.auth.includes(token2)), 'a run on a seed typed into the address is practice: nothing is sent', pp);
	await p.close();
} finally { await br.close(); srv.server.close(); guest.close(); }
C.done();
