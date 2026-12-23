// geekchess_usurpui_test.mjs — the Usurper-like run's screens (geekchess/js/main.js on urun.js; Plans/GEEK_CHESS_PLAN.md stage 5),
// in Chrome: the picker offers it; a deck of 4; the starter gambits; the next opponent; a match (a card deployed by tapping it
// then a square next to your Ruler; Skip deploying; power shown); a round won, then the draft (add a card, or tap one of yours
// to remove it); the save; its replay link; keyboard only and controller only; a phone held upright.
//   node overworld/tests/geekchess_usurpui_test.mjs
import { guestServer, launch, openGame, counter, sleep, waitFor, DESKTOP, PORTRAIT } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 9819;
const srv = await guestServer(PORT), br = await launch();
const R = (t) => t.ev(() => { const r = window.__geekchess.run(); return r && { mode: r.mode, phase: r.phase, round: r.round, deck: r.deck.map((c) => c.type), gambits: r.gambits.slice(), won: r.won, offer: r.offer && r.offer.kind }; });
const screen = (t) => t.ev(() => window.__geekchess.screen());
try {
	const t = await openGame(br, PORT, 'geekchess', '?level=0&seed=81', { vp: DESKTOP });
	await t.ready(); await sleep(300);
	A(await t.has('[data-pick-ruleset="usurp"]'), 'the picker offers the Usurper-like ruleset');
	await t.click('[data-pick-ruleset="usurp"]'); await sleep(400);
	A((await R(t)).phase === 'deck' && (await t.ev(() => document.querySelectorAll('[data-udeck]').length)) === 4, 'a run starts: choose one of 4 decks');
	await t.click('[data-pick="realm"]'); await sleep(400);
	let r = await R(t);
	A(r.deck.length === 6 && r.offer === 'gambit' && await t.has('[data-take="1"]'), 'the Realm deck; then a gambit of 2');
	await t.click('[data-take="1"]'); await sleep(400);
	r = await R(t);
	A(r.gambits.join() === 'lender' && r.phase === 'next' && await t.has('[data-go]'), 'Easy Credit taken; the next opponent, and Fight!');
	await t.click('[data-go]'); await sleep(700);
	A((await screen(t)) === 'match' && await t.ev(() => document.querySelector('[data-power]').textContent) === '3' && await t.has('[data-hand="0"]') && !(await t.ev(() => document.getElementById('gc-wait').hidden)), 'the match: 3 power, your hand of cards, Skip deploying');
	// (the owner, 2026-12-23: the hand "more like a hand of cards like how it is in Battlecards": a fan under the board)
	const fan = await t.ev(() => { const b = document.getElementById('gc-board').getBoundingClientRect(), cards = [...document.querySelectorAll('#gc-hand .gc-hcard')]; return { n: cards.length, under: cards.every((c) => c.getBoundingClientRect().top > b.bottom - 20), turned: cards.length < 2 || getComputedStyle(cards[0]).transform !== getComputedStyle(cards[cards.length - 1]).transform, parts: cards.every((c) => c.querySelector('.gem') && c.querySelector('.nm') && c.querySelector('canvas') && c.querySelector('.mini') && c.querySelector('.rs')) }; });
	A(fan.n === 3 && fan.under && fan.turned && fan.parts, 'the hand is a fan of 3 cards under the board, each with its cost, name, unit, moves and Reserves', fan);
	// deploy: tap a card that can be played, then a square next to your Ruler
	const h = await t.ev(() => { const l = window.__geekchess.legal(); const d = l.find((a) => a.k === 'deploy'); return d ? d.h : -1; });
	await t.click(`[data-hand="${h}"]`); await sleep(200);
	const to = await t.ev((hh) => window.__geekchess.legal().find((a) => a.k === 'deploy' && a.h === hh).to, h);
	const [x, y] = await t.ev((sq) => window.__geekchess.at(sq), to);
	await t.page.mouse.click(x, y); await sleep(800);
	A(await t.ev((sq) => { const s = window.__geekchess.state(); return !!s.board[sq] && s.phase === 'move' && s.side === 0; }, to), 'tap a card, then a square: it is deployed; now the move phase');
	await t.ev(() => window.__geekchess.autoplay()); await sleep(900);
	await waitFor(() => t.ev(() => window.__geekchess.state().side === 0 && !window.__geekchess.busy()), 10000);
	await t.click('#gc-wait'); await sleep(300);
	A(await t.ev(() => window.__geekchess.state().phase === 'move'), 'Skip deploying: on to the move phase');
	for (let i = 0; i < 600; i++) { if ((await screen(t)) !== 'match') break; await t.ev(() => window.__geekchess.autoplay()); await sleep(110); }
	await waitFor(async () => (await screen(t)) !== 'match', 5000);
	if ((await R(t)).phase === 'offer') {
		await waitFor(async () => (await screen(t)) === 'offer+winnings', 3000);
		A(await t.ev(() => document.querySelector('#gc-win h2').textContent) === 'Round Won', 'a round won: Round Won');
		await t.click('#gc-win-go'); await sleep(300);
		r = await R(t);
		A(r.offer === 'draft' && await t.has('[data-take="2"]') && await t.has('[data-ucard="0"]'), 'the draft: 3 cards to add, and your deck to remove from');
		const n = r.deck.length;
		await t.click('[data-ucard="0"]'); await sleep(400);
		r = await R(t);
		A(r.deck.length === n - 1 && r.phase === 'next' && r.round === 2, 'tap one of your cards: it is removed; round 2 next');
		await t.page.reload(); await t.ready(); await sleep(600);
		const back = await R(t);
		A(back && back.mode === 'usurp' && back.phase === 'next' && back.round === 2 && back.deck.length === n - 1, 'a reload comes back to the run, its ruleset and its screen');
	} else A((await R(t)).phase === 'lost', '(round 1 was lost this time)');
	A(!t.errors.length, 'no page errors', t.errors);
	const param = await t.ev(async () => (await import('/geekchess/js/run.js')).replayParam(window.__geekchess.run()));
	await t.close();
	const rp = await openGame(br, PORT, 'geekchess', '?replay=' + param, { vp: DESKTOP });
	await rp.ready(); await sleep(300); await rp.click('[data-rp="end"]'); await sleep(500);
	A(/\.0u_/.test(param) && await rp.ev(() => window.__geekchess.run().mode === 'usurp'), 'its replay link (…0u_…) plays it back');
	A(!rp.errors.length, 'no errors in the replay', rp.errors);
	await rp.close();
	for (const how of ['keys', 'pad']) {
		const k = await openGame(br, PORT, 'geekchess', `?new=1&mode=usurp&seed=${how === 'pad' ? 82 : 83}&level=0`, { vp: DESKTOP, pad: how === 'pad' });
		await k.ready(); await sleep(400);
		await k.press('confirm', how); await sleep(400);
		A((await R(k)).phase === 'offer', `${how}: confirm takes the deck in focus`);
		await k.press('confirm', how); await sleep(400); await k.press('confirm', how); await sleep(700);
		A((await screen(k)) === 'match', `${how}: then the gambit, then Fight!`);
		if (how === 'keys') { await k.press('context', how); await sleep(300); A(await k.ev(() => window.__geekchess.state().phase === 'move'), 'keys: V skips deploying'); }
		A(!k.errors.length, `${how}: no page errors`, k.errors);
		await k.close();
	}
	const p = await openGame(br, PORT, 'geekchess', '?new=1&mode=usurp&seed=84&level=0', { vp: PORTRAIT });
	await p.ready(); await sleep(400);
	const tapOn = async (sel) => { const c = await p.center(sel); await p.page.touchscreen.tap(c[0], c[1]); await sleep(400); };
	await tapOn('[data-pick="arsenal"]'); await tapOn('[data-take="0"]'); await tapOn('[data-go]'); await sleep(400);
	const fit = await p.ev(() => ({ wide: document.documentElement.scrollWidth <= innerWidth + 1, board: !document.getElementById('gc-board').hidden }));
	A((await screen(p)) === 'match' && fit.wide && fit.board, 'phone: taps through the start into a match; no sideways scroll', fit);
	A(!p.errors.length, 'phone: no page errors', p.errors);
	await p.close();
} finally { await br.close(); srv.close(); }
C.done();
