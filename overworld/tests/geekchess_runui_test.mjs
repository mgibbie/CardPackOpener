// geekchess_runui_test.mjs — the Passant-like run's screens (geekchess/js/main.js; Plans/GEEK_CHESS_PLAN.md stage 4). Chrome.
//   * a won match shows its Round Winnings (the reward lines and the total), then the shop
//   * the shop by mouse: buy a badge (it fills a slot), reroll (its price goes up), an emergency pawn (it joins the setup
//     board), sell a piece and a badge (chosen, then Sell); swap two squares of the setup board
//   * the shop by keyboard only and by controller only: move to a Buy and press it, then Next Round
//   * a coin bought in the shop is used in the next match: tap it, then a piece
//   * skip a round: the pack screen; take one
//   * the run is saved: a reload comes back to the same screen, money and army
//   * a lost match ends the run; New run starts another
//   * on a phone held upright the shop and the setup board fit on screen
//   node overworld/tests/geekchess_runui_test.mjs
import { guestServer, launch, openGame, counter, sleep, waitFor, DESKTOP, PORTRAIT } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 9815;
const srv = await guestServer(PORT), br = await launch();
const R = (t) => t.ev(() => { const r = window.__geekchess.run(); return { phase: r.phase, stage: r.stage, round: r.round, money: r.money, badges: r.badges.slice(), coins: r.coins.slice(), roster: r.roster.map((p) => p.type + p.x + p.y).sort().join(), screen: window.__geekchess.screen() }; });
/** Plays your side with the strongest AI until the match is over. */
async function winMatch(t) {
	for (let i = 0; i < 400; i++) {
		const s = await t.ev(() => window.__geekchess.screen());
		if (!s.startsWith('match')) { await waitFor(() => t.ev(() => !document.getElementById('gc-win').hidden || !document.getElementById('gc-end').hidden), 4000); return t.ev(() => window.__geekchess.screen()); }   // (its card comes a moment after the last move)
		await t.ev(() => window.__geekchess.autoplay());
		await sleep(250);
	}
	return t.ev(() => window.__geekchess.screen());
}
try {
	const t = await openGame(br, PORT, 'geekchess', '?seed=31&new=1&level=0', { vp: DESKTOP });
	await t.ready(); await sleep(300);
	await t.click('[data-pick="standard"]'); await sleep(300);
	const after = await winMatch(t);
	const win = await t.ev(() => ({ open: !document.getElementById('gc-win').hidden, lines: [...document.querySelectorAll('#gc-win-lines .gc-stat')].map((e) => e.textContent) }));
	A(after === 'shop+winnings' && win.open && /Standard reward\s*\$4/.test(win.lines[0]) && /Total reward/.test(win.lines[win.lines.length - 1]), 'a won match shows its Round Winnings: the reward lines and the total', win);
	await t.click('#gc-win-go'); await sleep(300);
	let r = await R(t);
	A(r.screen === 'shop' && await t.has('[data-buy]') && await t.has('[data-reroll]') && await t.has('[data-next]') && await t.has('.gc-cell'), 'then the shop: offers with Buy, Re-roll, Next Round, and your setup board');
	// buy a badge
	const bi = await t.ev(() => window.__geekchess.run().shop.offers.findIndex((o) => o && o.what === 'badge' && o.price <= window.__geekchess.run().money));
	const m0 = r.money;
	await t.click(`[data-buy="${bi}"]`); await sleep(250);
	r = await R(t);
	A(r.badges.length === 1 && r.money < m0 && await t.has('#gc-badges .gc-slot'), 'buying a badge: the money goes down, a badge slot fills', r);
	// reroll
	const re0 = await t.ev(() => document.querySelector('[data-reroll]').textContent);
	if (r.money >= 2) { await t.click('[data-reroll]'); await sleep(250); }
	const re1 = await t.ev(() => document.querySelector('[data-reroll]').textContent);
	A(/\$2/.test(re0) && /\$3/.test(re1), `a reroll: ${re0} then ${re1}`);
	// emergency pawn
	r = await R(t);
	const pawns0 = r.roster.split(',').filter((x) => x[0] === 'P').length;
	if (r.money >= 2) { await t.click('[data-pawn]'); await sleep(250); }
	r = await R(t);
	A(r.roster.split(',').filter((x) => x[0] === 'P').length === pawns0 + 1, 'an emergency pawn joins the setup board');
	// sell a pawn: choose it on the setup board, then Sell
	const pawnCell = await t.ev(() => { const p = window.__geekchess.run().roster.find((q) => q.type === 'B'); return p.x + ',' + p.y; });
	await t.click(`[data-cell="${pawnCell}"]`); await sleep(150);
	const sellText = await t.ev(() => document.getElementById('gc-resign').textContent);
	const m1 = (await R(t)).money;
	await t.click('#gc-resign'); await sleep(250);
	r = await R(t);
	A(/Sell \$1/.test(sellText) && r.money === m1 + 1 && !r.roster.includes('B'), 'choose a piece on the setup board, then Sell: half its value (a bishop, $1)', [sellText, r.money - m1]);
	// sell the badge
	await t.click('#gc-badges .gc-slot'); await sleep(150);
	const m2 = (await R(t)).money;
	await t.click('#gc-resign'); await sleep(250);
	r = await R(t);
	A(r.badges.length === 0 && r.money > m2, 'choose a badge, then Sell: the slot empties');
	// swap two squares
	const king = await t.ev(() => { const p = window.__geekchess.run().roster.find((q) => q.type === 'K'); return p.x + ',' + p.y; });
	await t.click(`[data-cell="${king}"]`); await sleep(120); await t.click('[data-cell="0,0"]'); await sleep(250);
	A(await t.ev(() => { const p = window.__geekchess.run().roster.find((q) => q.type === 'K'); return p.x === 0 && p.y === 0; }), 'tap a piece and a square on the setup board: they swap');
	// buy a coin, if one can be bought, for the next match
	const ci = await t.ev(() => window.__geekchess.run().shop.offers.findIndex((o) => o && o.what === 'coin' && o.price <= window.__geekchess.run().money));
	if (ci >= 0) { await t.click(`[data-buy="${ci}"]`); await sleep(250); }
	// saved: a reload comes back to the same place
	const before = await R(t);
	await t.page.goto(`http://localhost:${PORT}/geekchess/?level=0`, { waitUntil: 'domcontentloaded' }); await t.ready(); await sleep(500);   // (the address without new=1: the saved run)
	const back = await R(t);
	A(JSON.stringify({ ...back, screen: 0 }) === JSON.stringify({ ...before, screen: 0 }) && back.screen === 'shop', 'the run is saved: a reload comes back to the same shop, money and army', [before, back]);
	await t.click('[data-next]'); await sleep(300);
	r = await R(t);
	A(r.phase === 'select' && r.round === 2, 'Next Round: round 2\'s select');
	// the coin in the next match
	if (r.coins.length) {
		await t.click('[data-pick="standard"]'); await sleep(400);
		await t.click('#gc-coins .gc-slot'); await sleep(150);
		const targets = await t.ev(() => window.__geekchess.legal().filter((a) => a.k === 'use').map((a) => a.target));
		const [x, y] = await t.ev((q) => window.__geekchess.at(q), targets[0]);
		await t.page.mouse.click(x, y); await sleep(500);
		const used = await t.ev(() => window.__geekchess.state().log.some((a) => a.k === 'use'));
		A(targets.length && used, 'a coin bought in the shop: in the next match tap it, then a piece, to use it');
		await t.click('#gc-resign'); await sleep(400);
	} else {
		await t.click('[data-pick="skip"]'); await sleep(300);
		const pk = await R(t);
		A(pk.screen === 'pack' && await t.has('[data-take="0"]'), 'skip a round: the pack screen');
		await t.click('[data-take="0"]'); await sleep(300);
		A((await R(t)).phase === 'select', 'take one, and on to the next round');
		await t.click('[data-pick="boss"]'); await sleep(400);
		await t.click('#gc-resign'); await sleep(400);
	}
	r = await R(t);
	const endCard = await t.ev(() => ({ open: !document.getElementById('gc-end').hidden, title: document.getElementById('gc-end-title').textContent, btn: document.getElementById('gc-again').textContent }));
	A(r.phase === 'lost' && endCard.open && endCard.title === 'Run over' && endCard.btn === 'New run', 'resigning a match loses the run: Run over', endCard);
	await t.click('#gc-again'); await sleep(400);
	r = await R(t);
	A(r.phase === 'select' && r.stage === 1 && r.round === 1 && r.money === 6, 'New run starts another, at stage 1 with $6');
	A(!t.errors.length, 'no page errors', t.errors);
	await t.close();
	// ---------- the shop by keyboard only, and by controller only
	for (const how of ['keyboard', 'controller']) {
		const k = await openGame(br, PORT, 'geekchess', `?seed=${how === 'pad' ? 41 : 42}&new=1&level=0`, { vp: DESKTOP, pad: how === 'controller' });
		await k.ready(); await sleep(300);
		const press = (a) => k.press(a, how === 'controller' ? 'pad' : 'key');
		await press('confirm'); await sleep(300);   // (Standard, in focus)
		await winMatch(k);
		await press('confirm'); await sleep(300);   // (Proceed to shop, in focus)
		let f = await k.ev(() => window.__geekchess.focus());
		for (let i = 0; i < 8 && !/^Buy$/.test(f || ''); i++) { await press('up'); f = await k.ev(() => window.__geekchess.focus()); }
		const money0 = (await R(k)).money;
		await press('confirm'); await sleep(300);
		const bought = (await R(k)).money < money0;
		const stay = await k.ev(() => window.__geekchess.focus());
		A(stay === 'Buy' || /Sold/.test(stay || ''), `after a buy by ${how}, the focus stays in the shop's offers (${stay})`);
		f = stay;
		for (let i = 0; i < 12 && f !== 'Next Round →'; i++) { await press('right'); f = await k.ev(() => window.__geekchess.focus()); if (f !== 'Next Round →') { await press('down'); f = await k.ev(() => window.__geekchess.focus()); } }
		await press('confirm'); await sleep(300);
		const s = await R(k);
		A(bought && s.phase === 'select' && s.round === 2, `the shop by ${how} only: move to a Buy and press it, then Next Round`, { bought, s });
		await k.close();
	}
	// ---------- a phone held upright: the shop fits
	{
		const p = await openGame(br, PORT, 'geekchess', '?seed=31&new=1&level=0', { vp: PORTRAIT });
		await p.ready(); await sleep(300);
		await p.ev(() => window.__geekchess.act({ k: 'pick', kind: 'standard' })); await sleep(300);
		await winMatch(p);
		await p.ev(() => document.getElementById('gc-win-go').click()); await sleep(300);
		const fit = await p.ev(() => ['[data-next]', '[data-reroll]', '.gc-cell', '[data-buy="6"]'].every((s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth; }));
		A(fit && await p.ev(() => document.documentElement.scrollWidth <= innerWidth + 1), 'a phone held upright: the shop, its buttons and the setup board all on screen');
		await p.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
