// marblefall_spectate_e2e_test.mjs — a friend watches a live Marblefall run, end to end: the REAL server handler
// (server/mp.mjs over sqlite) behind a static server, headless browsers:
//   alice plays /marblefall/ signed in (publish-marblefall, presence 'marblefall:<label>'),
//   bob watches /marblefall/?spectate=alice (marblefall-state).
// Bob's table converges on alice's after every action, he sees her drops fall (re-simulated from the view, which never
// carries the seed), he can do nothing to her run, the bet report reaches the server, the Live now hub links to the
// watch page, a stranger can't watch, and the end of the run reaches bob with its replay.
//   node overworld/tests/marblefall_spectate_e2e_test.mjs
import { counter, sleep, waitFor, realServer, launch, openGame, PORTRAIT } from './solo_game_lib.mjs';
import * as E from '../../marblefall/js/engine.js';

const PORT = 9863;
const T = counter(), A = T.A;
const { server, call, log, tokens, register } = await realServer(PORT);
for (const n of ['alice', 'bob', 'carol']) await register(n);
await call('add-friend', { username: 'alice' }, tokens.bob);
await call('add-friend', { username: 'bob' }, tokens.alice);
A(tokens.alice && tokens.bob && tokens.carol, 'three real accounts; alice and bob are friends');
const account = async (n) => ({ token: tokens[n], state: (await call('state', {}, tokens[n])).state || { username: n } });

// ---------- the server actions on their own ----------
{
	const pub = await call('publish-marblefall', { seq: 1, label: 'Level 1/8 · 0 / 300', snapshot: { v: 1, level: 1 } }, tokens.carol);
	A(pub.ok, 'publish-marblefall accepts a signed-in runner', pub);
	const strangers = await call('marblefall-state', { username: 'carol' }, tokens.alice);
	A(strangers.error && /friend/.test(strangers.error), "a stranger can't read the run (friends only)", strangers);
	A(!!(await call('publish-marblefall', { seq: 1, label: 'x' })).error, 'publishing needs an account');
	A((await call('pears-state', { username: 'carol' }, tokens.carol)).snapshot == null, 'a Marblefall run is its own row (not a Pair of Pears run)');
	const good = await call('publish-marblefall', { seq: 2, label: 'x', over: true, replay: 'abc.dAdB' }, tokens.carol);
	const bad = await call('publish-marblefall', { seq: 3, label: 'x', over: true, replay: 'abc.d!<script>' }, tokens.carol);
	A(good.ok && (await call('marblefall-state', { username: 'carol' }, tokens.carol)).replay !== 'abc.d!<script>', 'the last push may carry a replay link; one that is not <seed>.<actions> is not kept', [good, bad]);
}

const browser = await launch();
const sig = (t) => t.ev(() => { const v = window.__marblefall.view(); return v && JSON.stringify({ l: v.level, p: v.phase, s: v.score, c: v.coins, b: v.board, ch: v.charms, n: v.n, left: v.left, o: v.offers }); });
const auto = (t, how) => t.ev((how) => {
	const G = window.__marblefall, E = G.E, S = G.S;
	G.skip();
	if (!S || S.phase !== 'play') return S && S.phase;
	let pick = 0, val = how === 'best' ? -1 : Infinity;
	for (let s = 0; s < E.SLOTS; s++) { const d = E.simulate(S.board, S.charms, s, E.hash(S.seed + ':' + S.level + ':' + S.drops), { first: S.drops === 0, last: S.left === 1 }); if (how === 'best' ? d.score > val : d.score < val) { val = d.score; pick = s; } }
	G.act({ t: 'drop', slot: pick }); G.skip();
	return G.S ? G.S.phase : 'gone';
}, how);
try {
	const alice = await openGame(browser, PORT, 'marblefall', '?seed=watch-1', { account: await account('alice') });
	A(await alice.ready(), 'alice: the game is ready (signed in)');
	await alice.click('.b-new');
	A(await waitFor(async () => ((await call('live-friends', {}, tokens.bob)).live || []).some((f) => f.username === 'alice' && f.kind === 'marblefall' && f.label === 'Level 1/8 · 0 / 300'), 12000), "bob's live list shows alice playing Marblefall, with her level and score");
	const fr = ((await call('friends', {}, tokens.bob)).friends || []).find((f) => f.username === 'alice');
	A(fr && fr.status === 'marblefall:Level 1/8 · 0 / 300', "alice's presence is 'marblefall:<her label>'", fr);
	A(!((await call('live-friends', {}, tokens.carol)).live || []).some((f) => f.username === 'alice'), "a stranger's live list doesn't show her");

	const bob = await openGame(browser, PORT, 'marblefall', '?spectate=alice', { account: await account('bob') });
	A(await bob.ready(), 'bob: the watch page is ready');
	const conv = async (label, ms = 15000) => { const target = await sig(alice); const ok = await waitFor(async () => (await sig(bob)) === target, ms); A(ok, "bob's table converges on alice's: " + label, ok ? null : [target, await sig(bob)]); };
	await conv('the start of the run');
	A(await bob.ev(() => /Watching alice/.test(document.querySelector('.mf-banner').textContent)) && !(await bob.has('.mf-menu .b-new')), 'bob sees "Watching alice", not the menu');
	A(!(await bob.has('.b-drop')) && await bob.ev(() => !window.__marblefall.act({ t: 'drop', slot: 4 }).ok), 'the watch page has no Drop, and takes no action');
	{
		const c = await bob.ev(() => { const r = document.querySelector('.mf-board canvas').getBoundingClientRect(); return [r.x + r.width / 2, r.y + 30]; });
		await bob.page.mouse.click(c[0], c[1]); await sleep(500);
		A((await sig(bob)) === (await sig(alice)) && await alice.ev(() => window.__marblefall.view().n) === 0, "a watcher's click drops nothing (on either side)");
	}
	// a drop
	const seen0 = await bob.ev(() => window.__marblefall.stats.drops);
	await alice.ev(() => { window.__marblefall.act({ t: 'drop', slot: 12 }); });
	await conv('after a drop');
	A(await bob.ev(() => window.__marblefall.stats.drops) === seen0 + 1, 'bob is shown the marble falling (the same fall, from what the view says was on the table)');
	const bv = await bob.ev(() => window.__marblefall.view());
	const d = E.simulate(bv.last.board, bv.last.charms, bv.last.slot, bv.last.ds, { first: bv.last.first, last: bv.last.last });
	A(d.score === bv.last.score && bv.score === d.score && !JSON.stringify(bv).includes('watch-1') && bv.rs === undefined, "the view he is sent re-simulates to alice's score, and carries neither her seed nor the shop's dice");
	A(await waitFor(() => bob.ev(() => !window.__marblefall.anim() && document.getElementById('mf-score').textContent.replace(/,/g, '') === String(window.__marblefall.view().score)), 12000), "when the marble lands bob's score shows it");
	// the bet report
	const bets = () => log.filter((h) => h.action === 'publish-marblefall' && h.auth === 'Bearer ' + tokens.alice && h.body.bet).map((h) => h.body.bet);
	A(bets().length && bets().every((b) => b.run === bv.run && b.prog === 1 && !b.res), 'the run reports its bet state: its run id and level 1 as progress', bets().slice(-1));
	// the shop
	for (let i = 0; i < 6 && (await auto(alice, 'best')) === 'play'; i++) { /* to the shop */ }
	await alice.ev(() => { const G = window.__marblefall; G.S.coins = 40; G.refresh(); const i = G.view().offers.findIndex((o) => o && o.t === 'peg'); if (i >= 0) G.act({ t: 'buy', i, at: 30 }); });
	await conv('in the shop, a peg bought');
	await waitFor(() => bob.ev(() => !window.__marblefall.anim()), 12000);   // (the last marble lands on his screen first)
	A(await bob.has('.mf-shop') && !(await bob.has('.b-next')) && !(await bob.has('.b-reroll')) && await bob.ev(() => [...document.querySelectorAll('.b-offer')].every((b) => b.disabled)), "bob sees alice's shop, read-only");
	await alice.ev(() => window.__marblefall.act({ t: 'next' }));
	await conv('level 2');
	A(await waitFor(async () => ((await call('live-friends', {}, tokens.bob)).live || []).some((f) => f.username === 'alice' && /^Level 2\/8/.test(f.label)), 12000), "the live list follows her to level 2");
	A(await waitFor(() => bets().some((b) => b.prog === 2), 12000), 'and so does the bet report (level 2: betting closes there, server/bets.mjs MARK)');

	// the hub's Live now list routes Watch to the watch page
	const hub = await openGame(browser, PORT, 'battlecards', 'start.html', { account: await account('bob') });
	A(await waitFor(() => hub.ev(() => [...document.querySelectorAll('a,button')].some((el) => (el.getAttribute('href') || el.dataset.href || '').includes('/marblefall/?spectate=alice'))), 15000), "bob's Live now hub has a Watch link to /marblefall/?spectate=alice");
	A(await hub.ev(() => /Playing Marblefall/.test(document.body.innerText)), 'the hub says "Playing Marblefall"');
	await hub.close();

	// a phone watcher
	const phone = await openGame(browser, PORT, 'marblefall', '?spectate=alice', { account: await account('bob'), vp: PORTRAIT });
	await phone.ready();
	A(await waitFor(async () => (await sig(phone)) === (await sig(alice)), 15000) && await phone.inView('.mf-board canvas'), 'a phone watcher converges too, the board on its screen');
	await phone.close();

	// the end of the run
	let ph = 'play';
	for (let i = 0; i < 8 && ph === 'play'; i++) { ph = await auto(alice, 'worst'); await sleep(200); }
	A(ph === 'lost', 'alice runs out of marbles on level 2', ph);
	A(await waitFor(() => bob.has('.mf-over'), 20000) && await bob.ev(() => /Out of marbles/.test(document.querySelector('.mf-over').textContent)), 'bob sees the run end');
	A(await waitFor(() => bob.has('.b-watch-replay'), 8000) && !(await bob.has('.b-again')), 'his end screen offers "Watch the full run" (the last push carried the replay), not New Run');
	const last = log.filter((h) => h.action === 'publish-marblefall' && h.auth === 'Bearer ' + tokens.alice && h.body.over).pop();
	const R = last && last.body.replay && E.replay(last.body.replay.split('.')[0], last.body.replay.split('.')[1]);
	A(last && last.body.bet && last.body.bet.res === 'lose' && R && R.phase === 'lost' && R.level === 2, 'the last push: the bet result (lose) and a replay that plays to the same end', last && last.body.bet);
	// (stars are earned on the account, owner 2026-12-10: a run that pays is begun with the server's seed. This run's seed came by
	// a link, ?seed=watch-1, so it is practice: the server is asked, and says so. A paid run: starpay_solo_page_test.)
	A(await waitFor(() => alice.ev(() => { const e = document.getElementById('mf-over-stars'); return !!e && e.dataset.pay === 'practice' && e.textContent === 'practice run: no stars'; }), 10000) && await alice.ev(() => window.__marblefall.wallet()) === 0, 'alice\'s run was on a seed from a link: the server calls it practice, and she is paid no stars for it');
	A(await waitFor(async () => !((await call('live-friends', {}, tokens.bob)).live || []).some((f) => f.username === 'alice'), 15000), "a finished run drops off bob's live list");
	for (const [n, p] of [['alice', alice], ['bob', bob]]) A(!p.errors.length, n + ': no page errors', p.errors);
} finally {
	await browser.close();
	server.close();
}
T.done();
