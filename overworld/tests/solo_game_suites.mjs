// solo_game_suites.mjs — the two browser suites every game on the run shell (site/solorun.js) needs, written once: a
// finished run WATCHED AGAIN (?replay=, moment links, the replay library) and a run WATCHED LIVE by a friend through the
// real server handler (publish-<id> / <id>-state, the bet report, the hub link, the end of the run). A game's own test
// file calls one of these with its engine and a few things only it knows (how to play a move in the page).
//
//   replaySuite({ id, name, port, E, run: {seed, acts}, sig, refuse })
//   spectateSuite({ id, name, port, E, seed, sig, step, one, shopBuy, lostText })
//     sig(view) -> string      what must match between two tables (runs in node AND in the page: no closures)
//     refuse                   an action a replay / watch page must refuse ({t: ...})
//     step(how)                IN THE PAGE: play one move 'best' | 'worst' with window.__<id>, skipping its animation;
//                              returns the run's phase (no closures: it is sent to the page as text)
//     one()                    IN THE PAGE: play one scoring move and leave its animation running
//     shopBuy()                IN THE PAGE: with the shop open, buy something (may set coins first) and redraw
import { counter, sleep, waitFor, guestServer, realServer, launch, openGame, PORTRAIT } from './solo_game_lib.mjs';

export async function replaySuite(o) {
	const { id, name, port, E } = o;
	const T = counter(), A = T.A;
	const S = E.replay(o.run.seed, o.run.acts), PARAM = o.run.seed + '.' + o.run.acts, TOTAL = E.countActions(o.run.seed, o.run.acts);
	A(S && (S.phase === 'lost' || S.phase === 'won') && TOTAL >= 5, 'a finished run to replay (' + TOTAL + ' actions, ' + (S && S.phase) + ' at level ' + (S && S.level) + ')');
	const server = await guestServer(port);
	const browser = await launch();
	const hook = (t, fn, ...args) => t.ev(new Function('id', 'args', 'return (' + fn.toString() + ')(window["__" + id], ...args)'), id, args);
	const sigOf = (t) => hook(t, new Function('G', 'return (' + o.sig.toString() + ')(G.view())'));
	try {
		const t = await openGame(browser, port, id, '?replay=' + PARAM);
		A(await t.ready() && await t.has('.sr-table') && !(await t.has('.sr-menu .b-new')), 'the replay link opens the table, not the menu');
		A(await t.ev(() => /Replay · action 0 of/.test(document.querySelector('.sr-banner').textContent)) && await hook(t, (G) => G.replayTotal) === TOTAL, 'it says it is a replay, and how long');
		A(await hook(t, (G, a) => !G.act(a).ok && G.replayAt() === 0, o.refuse) && !(await t.has('.b-next')) && !(await t.has('.b-reroll')), 'a replay cannot be played: an action is refused');
		let same = true, where = -1;
		for (let k = 0; k <= TOTAL; k++) { await hook(t, (G, k) => G.replayTo(k), k); if ((await sigOf(t)) !== o.sig(E.view(E.replay(o.run.seed, o.run.acts, k)))) { same = false; where = k; break; } }
		A(same, "at every action the table is the engine's for that seed and those actions", where);
		A(await t.has('.sr-over') && await t.has('.b-rp-again') && !(await t.has('.b-again')), 'at the end: the end screen, with Watch again (no New Run)');
		await t.click('.b-rp-again');
		A(await hook(t, (G) => G.replayAt()) === 0 && !(await t.has('.sr-over')), 'Watch again starts over');
		await t.click('.b-rp-step');
		A(await hook(t, (G) => G.replayAt()) === 1, 'Step shows the next action');
		await hook(t, (G) => G.skip());
		await t.click('.b-rp-step'); await hook(t, (G) => G.skip()); await t.click('.b-rp-back');
		A(await hook(t, (G) => G.replayAt()) === 1, 'Back goes back one');
		await t.click('.b-rp-last');
		A(await hook(t, (G) => G.replayAt()) === TOTAL, 'End jumps to the end');
		await hook(t, (G) => G.replayTo(3));
		await t.click('.b-rp-clip');
		const clip = await t.ev(() => window.__lastClip);
		A(/[?&]t=3\b/.test(clip) && clip.includes('replay=' + PARAM), '"Moment" copies a link to this replay at action 3', clip);
		await t.key('right'); await hook(t, (G) => G.skip()); await t.key('left');
		A(await hook(t, (G) => G.replayAt()) === 3, 'the keyboard steps forward and back');
		await t.key('confirm');
		A(await t.ev(() => /Pause/.test(document.querySelector('.b-rp-play').textContent)), 'confirm plays it by itself');
		A(await waitFor(() => t.has('.sr-over'), 90000) && await hook(t, (G) => G.replayAt()) === TOTAL, 'left alone it plays to the end of the run');
		A(!t.errors.length, 'replay: no page errors', t.errors);
		await t.close();

		const c = await openGame(browser, port, id, '?replay=' + PARAM + '&t=3');
		await c.ready();
		A(await hook(c, (G) => G.replayAt()) === 3 && (await sigOf(c)) === o.sig(E.view(E.replay(o.run.seed, o.run.acts, 3))), 'a moment link opens the replay at that action');
		await c.close();
		const far = await openGame(browser, port, id, '?replay=' + PARAM + '&t=9999');
		await far.ready();
		A(await hook(far, (G) => G.replayAt()) === TOTAL, 'a moment past the end is the end');
		await far.close();

		const ph = await openGame(browser, port, id, '?replay=' + PARAM, { vp: PORTRAIT });
		await ph.ready();
		A(await ph.has('.sr-table') && await ph.has('.b-rp-step') && await ph.has('.b-rp-clip'), 'on a phone the table and the replay buttons are there');
		await ph.click('.b-rp-step');
		A(await hook(ph, (G) => G.replayAt()) === 1, 'a tap steps it');
		await ph.close();

		const bad = await openGame(browser, port, id, '?replay=' + o.run.seed + '.nnnn');
		await bad.ready();
		A(await bad.ev(() => /will not play/.test(document.body.textContent)) && !bad.errors.length, 'a recipe that breaks a rule is refused politely', bad.errors);
		await bad.close();

		const lib = await openGame(browser, port, id, '', { storage: { ['magepunk_' + id + '_replays_v1']: JSON.stringify([{ seed: o.run.seed, actions: o.run.acts, level: S.level, won: S.phase === 'won', total: S.total, stars: E.starsFor(S), when: 1765000000000 }]) } });
		await lib.ready();
		const rows = await lib.ev(async (id) => { const L = await import('/site/replaylib.js'); return L.deviceReplays().filter((r) => r.game === id).map((r) => ({ label: r.label, href: L.replayHref(r.game, r.id), name: L.GAME_NAME[id] })); }, id);
		A(rows.length === 1 && rows[0].href === '/' + id + '/?replay=' + PARAM && rows[0].name === name, 'the replay library lists the run, with a link that plays it', rows);
		await lib.click('.b-replays'); await lib.click('.b-rp-watch');
		A(await waitFor(() => lib.ev((p) => location.search.includes('replay=' + p), PARAM), 5000), "the game's own Replays list opens it too");
		await lib.close();
	} finally {
		await browser.close();
		server.close();
	}
	T.done();
}

export async function spectateSuite(o) {
	const { id, name, port, E } = o;
	const T = counter(), A = T.A;
	const PUB = 'publish-' + id, STATE = id + '-state';
	const { server, call, log, tokens, register } = await realServer(port);
	for (const n of ['alice', 'bob', 'carol']) await register(n);
	await call('add-friend', { username: 'alice' }, tokens.bob);
	await call('add-friend', { username: 'bob' }, tokens.alice);
	A(tokens.alice && tokens.bob && tokens.carol, 'three real accounts; alice and bob are friends');
	const account = async (n) => ({ token: tokens[n], state: (await call('state', {}, tokens[n])).state || { username: n } });
	{
		const pub = await call(PUB, { seq: 1, label: 'Level 1/8', snapshot: { v: 1, level: 1, phase: 'play' } }, tokens.carol);
		A(pub.ok, PUB + ' accepts a signed-in runner', pub);
		const strangers = await call(STATE, { username: 'carol' }, tokens.alice);
		A(strangers.error && /friend/.test(strangers.error), "a stranger can't read the run (friends only)", strangers);
		A(!!(await call(PUB, { seq: 1, label: 'x' })).error, 'publishing needs an account');
		A((await call('pears-state', { username: 'carol' }, tokens.carol)).snapshot == null, 'the run is its own row (not a Pair of Pears run)');
		await call(PUB, { seq: 3, label: 'x', over: true, replay: 'abc.d!<script>' }, tokens.carol);
		A((await call(STATE, { username: 'carol' }, tokens.carol)).replay !== 'abc.d!<script>', 'a replay link that is not <seed>.<actions> is not kept');
	}
	const browser = await launch();
	const hook = (t, fn, ...args) => t.ev(new Function('id', 'args', 'return (' + fn.toString() + ')(window["__" + id], ...args)'), id, args);
	const sig = (t) => hook(t, new Function('G', 'const v = G.view(); return v ? (' + o.sig.toString() + ')(v) : null'));
	const step = (t, how) => hook(t, o.step, how);
	try {
		const alice = await openGame(browser, port, id, '?seed=' + o.seed, { account: await account('alice') });
		A(await alice.ready(), 'alice: the game is ready (signed in)');
		await alice.click('.b-new');
		const label0 = E.label(E.create(o.seed));
		A(await waitFor(async () => ((await call('live-friends', {}, tokens.bob)).live || []).some((f) => f.username === 'alice' && f.kind === id && f.label === label0), 12000), `bob's live list shows alice playing ${name}: "${label0}"`);
		const fr = ((await call('friends', {}, tokens.bob)).friends || []).find((f) => f.username === 'alice');
		A(fr && fr.status === id + ':' + label0, `alice's presence is '${id}:<her label>'`, fr);
		A(!((await call('live-friends', {}, tokens.carol)).live || []).some((f) => f.username === 'alice'), "a stranger's live list doesn't show her");

		const bob = await openGame(browser, port, id, '?spectate=alice', { account: await account('bob') });
		A(await bob.ready(), 'bob: the watch page is ready');
		const conv = async (label, ms = 15000) => { const target = await sig(alice); const ok = await waitFor(async () => (await sig(bob)) === target, ms); A(ok, "bob's table converges on alice's: " + label, ok ? null : [target, await sig(bob)]); };
		await conv('the start of the run');
		A(await bob.ev(() => /Watching alice/.test(document.querySelector('.sr-banner').textContent)) && !(await bob.has('.sr-menu .b-new')), 'bob sees "Watching alice", not the menu');
		A(await hook(bob, (G, a) => !G.act(a).ok, o.refuse), 'the watch page takes no action');
		const bv0 = await hook(bob, (G) => G.view());
		A(!JSON.stringify(bv0).includes(o.seed) && bv0.rs === undefined && bv0.seed === undefined, "the view he is sent carries neither alice's seed nor the dice to come");
		await hook(alice, o.one);
		await conv('after a move');
		await waitFor(() => hook(bob, (G) => !G.busy()), 12000);
		const bets = () => log.filter((h) => h.action === PUB && h.auth === 'Bearer ' + tokens.alice && h.body.bet).map((h) => h.body.bet);
		A(bets().length && bets().every((b) => b.run === bv0.run && b.prog === 1 && !b.res), 'the run reports its bet state: its run id and level 1 as progress', bets().slice(-1));
		for (let i = 0; i < 40 && (await step(alice, 'best')) === 'play'; i++) { /* to the shop */ }
		A(await hook(alice, (G) => G.S.phase) === 'shop', 'alice clears level 1');
		await hook(alice, o.shopBuy);
		await conv('in the shop, something bought');
		await hook(bob, (G) => G.skip());   // (what bob is being shown of the last move may run long: a whole battle, in Shadow Circuit)
		await waitFor(() => hook(bob, (G) => !G.busy()), 12000);
		// (o.watchShop: a game whose shop is drawn its own way says how a watcher's read-only shop looks: Bubblebop, on Micatro's table)
		A(o.watchShop ? await bob.ev(o.watchShop) : !(await bob.has('.b-next')) && !(await bob.has('.b-reroll')) && await bob.ev(() => !!document.querySelector('.bal-panel[class*="-shop"]') && [...document.querySelectorAll('.b-offer')].every((b) => b.disabled)), "bob sees alice's shop, read-only (what is left on its shelves cannot be bought from his page)");
		await hook(alice, (G) => G.act({ t: 'next' }));
		await conv('level 2');
		A(await waitFor(async () => ((await call('live-friends', {}, tokens.bob)).live || []).some((f) => f.username === 'alice' && f.label.startsWith('Level 2/' + E.LEVELS + ' ')), 12000), 'the live list follows her to level 2');
		A(await waitFor(() => bets().some((b) => b.prog === 2), 12000), 'and so does the bet report (level 2: betting closes there, server/bets.mjs MARK)');

		const hub = await openGame(browser, port, 'battlecards', 'start.html', { account: await account('bob') });
		A(await waitFor(() => hub.ev((id) => [...document.querySelectorAll('a,button')].some((el) => (el.getAttribute('href') || el.dataset.href || '').includes('/' + id + '/?spectate=alice')), id), 15000), `bob's Live now hub has a Watch link to /${id}/?spectate=alice`);
		A(await hub.ev((n) => document.body.innerText.includes('Playing ' + n), name), `the hub says "Playing ${name}"`);
		await hub.close();

		const phone = await openGame(browser, port, id, '?spectate=alice', { account: await account('bob'), vp: PORTRAIT });
		await phone.ready();
		A(await waitFor(async () => (await sig(phone)) === (await sig(alice)), 15000), 'a phone watcher converges too');
		await phone.close();

		let ph = 'play';
		for (let i = 0; i < 60 && ph === 'play'; i++) { ph = await step(alice, 'worst'); await sleep(120); }
		A(ph === 'lost', 'alice loses on level 2', ph);
		A(await waitFor(() => bob.has('.sr-over'), 20000) && await bob.ev((re) => new RegExp(re).test(document.querySelector('.sr-over').textContent), o.lostText), 'bob sees the run end');
		A(await waitFor(() => bob.has('.b-watch-replay'), 8000) && !(await bob.has('.b-again')), 'his end screen offers "Watch the full run" (the last push carried the replay), not New Run');
		const last = log.filter((h) => h.action === PUB && h.auth === 'Bearer ' + tokens.alice && h.body.over).pop();
		const R = last && last.body.replay && E.replay(last.body.replay.split('.')[0], last.body.replay.split('.')[1]);
		A(last && last.body.bet && last.body.bet.res === 'lose' && R && R.phase === 'lost' && R.level === 2, 'the last push: the bet result (lose) and a replay that plays to the same end', last && last.body.bet);
		// (stars are earned on the account, owner 2026-12-10: a run that pays is begun with the server's seed. This run's seed came
		// by a link, ?seed=..., so it is practice: the server is asked, and says so. A paid run: starpay_solo_page_test.)
		A(await waitFor(() => alice.ev(() => { const e = document.getElementById('sr-over-stars'); return !!e && e.dataset.pay === 'practice' && e.textContent === 'practice run: no stars'; }), 10000) && await hook(alice, (G) => G.wallet()) === 0, 'alice\'s run was on a seed from a link: the server calls it practice, and she is paid no stars for it');
		A(await waitFor(async () => !((await call('live-friends', {}, tokens.bob)).live || []).some((f) => f.username === 'alice'), 15000), "a finished run drops off bob's live list");
		for (const [n, p] of [['alice', alice], ['bob', bob]]) A(!p.errors.length, n + ': no page errors', p.errors);
	} finally {
		await browser.close();
		server.close();
	}
	T.done();
}
