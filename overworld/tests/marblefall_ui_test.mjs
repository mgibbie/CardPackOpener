// marblefall_ui_test.mjs — MARBLEFALL in a real browser, as a GUEST (every account call refused): the menu, a drop that
// falls and scores what the engine says, the shop (a peg bought and put on the board, a charm, the next level), played
// four ways: with the MOUSE on a desktop, by TOUCH on a phone held upright and on its side, with the KEYBOARD only
// (arrows + Z / X / Enter) and with a CONTROLLER only. Then a finished run paying stars once, its replay kept, a run
// given up, and a reload resuming a run where it stood.
//   node overworld/tests/marblefall_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, DESKTOP, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
import * as E from '../../marblefall/js/engine.js';

const PORT = 9861;
const T = counter(), A = T.A;
const server = await guestServer(PORT);
const browser = await launch();
const M = (t, fn, ...args) => t.ev(fn, ...args);
// in the page: drop with the best (or the worst) slot for the marble in hand, without waiting for the fall to be shown
const auto = (t, how) => M(t, (how) => {
	const G = window.__marblefall, E = G.E, S = G.S;
	G.skip();
	if (!S || S.phase !== 'play') return S && S.phase;
	let pick = 0, val = how === 'best' ? -1 : Infinity;
	for (let s = 0; s < E.SLOTS; s++) { const d = E.simulate(S.board, S.charms, s, E.hash(S.seed + ':' + S.level + ':' + S.drops), { first: S.drops === 0, last: S.left === 1 }); if (how === 'best' ? d.score > val : d.score < val) { val = d.score; pick = s; } }
	G.act({ t: 'drop', slot: pick }); G.skip();
	return G.S ? G.S.phase : 'gone';
}, how);
const toShop = async (t) => { for (let i = 0; i < 8; i++) if ((await auto(t, 'best')) !== 'play') break; return M(t, () => window.__marblefall.S.phase); };
const view = (t) => M(t, () => { const v = window.__marblefall.view(); return v && { level: v.level, phase: v.phase, score: v.score, left: v.left, coins: v.coins, board: v.board, charms: v.charms, n: v.n, offers: v.offers }; });
const pegPoint = (t, i) => M(t, (i) => { const c = document.querySelector('.mf-board canvas'), r = c.getBoundingClientRect(), p = window.__marblefall.E.PEGS[i]; return [r.left + (p.x / 400) * r.width, r.top + (p.y / 520) * r.height]; }, i);

try {
	// ================= the mouse, on a desktop =================
	{
		const t = await openGame(browser, PORT, 'marblefall', '?seed=ui-mouse');
		A(await t.ready(), 'the page is ready');
		A(await t.has('.b-new') && await t.has('.b-howto') && await t.has('.b-replays') && !(await t.has('.b-continue')) && await M(t, () => /0/.test(document.getElementById('mf-stars').textContent)), 'the menu: New Run, Replays, How to Play, the star wallet (no Continue yet)');
		A(await M(t, () => getComputedStyle(document.querySelector('.b-new')).fontFamily.includes('m6x11') && document.body.classList.contains('bal-page')), 'it is drawn with the Balatro kit');
		await t.click('.b-howto');
		A(await M(t, () => /Chips/.test(document.querySelector('.bal-modal').textContent) && /Mult/.test(document.querySelector('.bal-modal').textContent)), 'How to Play explains Chips x Mult');
		await t.click('.bal-modal .bal-back');
		await t.click('.b-new');
		A(await waitFor(() => t.has('.mf-board canvas'), 3000) && (await view(t)).level === 1, 'New Run opens the board at level 1');
		A(await M(t, () => { const c = document.querySelector('.mf-board canvas'), r = c.getBoundingClientRect(); return r.width > 300 && r.bottom <= innerHeight && Math.abs(r.width / r.height - 400 / 520) < 0.02; }), 'the whole board fits the window, at its own shape');
		await sleep(200);
		A(await M(t, () => { const c = document.querySelector('.mf-board canvas'), g = c.getContext('2d'), p = window.__marblefall.E.PEGS[20], k = c.width / 400; const d = g.getImageData(Math.round(p.x * k), Math.round(p.y * k - 3 * k), 1, 1).data; return d[0] > 150 && d[1] > 150 && d[2] > 180; }), 'the pegs are drawn on the canvas');
		// aim with the mouse, click to drop
		const [px, py] = await pegPoint(t, 3);
		await t.page.mouse.move(px, py - 40);
		const aim = await M(t, () => window.__marblefall.ui.aim);
		A(aim === Math.round((E.PEGS[3].x - 34) / 10.375), 'the marble follows the mouse along the top', aim);
		await t.page.mouse.click(px, py - 40);
		A(await M(t, () => window.__marblefall.anim() && window.__marblefall.hud().score === 0 && window.__marblefall.hud().left === 4), 'a click drops it: while it falls the score waits');
		const S0 = E.create('ui-mouse'), d = E.act(S0, { t: 'drop', slot: aim }).drop;
		A(await waitFor(() => M(t, () => +document.getElementById('mf-chips').textContent.replace(/,/g, '') > 0), 4000), 'the Chips count up as pegs are touched');
		await t.page.mouse.click(px, py - 40);   // a click skips the rest of the fall
		const v1 = await view(t);
		A(v1.score === d.score && v1.left === 3 && v1.n === 1 && !(await M(t, () => window.__marblefall.anim())), 'it scores exactly what the engine says for that seed and slot', [v1.score, d.score]);
		A(await M(t, (s) => document.getElementById('mf-score').textContent.replace(/,/g, '') === String(s) && document.getElementById('mf-marbles').dataset.left === '3', d.score), 'the score and the marbles left are shown');
		// the fall, watched to its end at 4x
		await t.click('.b-speed'); await t.click('.b-speed');
		A(await M(t, () => /4x/.test(document.querySelector('.b-speed').textContent)), 'the Speed button steps 1x, 2x, 4x');
		await t.page.mouse.click(px + 60, py - 40);
		A(await waitFor(() => M(t, () => !window.__marblefall.anim() && window.__marblefall.view().n === 2), 9000), 'a fall left alone ends by itself');
		// to the shop
		A((await toShop(t)) === 'shop' && await t.has('.mf-shop') && (await M(t, () => document.querySelectorAll('.b-offer').length)) === 3 && await t.has('.b-reroll') && await t.has('.b-next'), 'reaching the target opens the shop: 3 offers, Reroll, Next level');
		await M(t, () => { const G = window.__marblefall; G.S.coins = 40; G.S.offers = [{ t: 'peg', id: 'm', price: 4 }, { t: 'charm', id: 'echo', price: 7 }, { t: 'peg', id: 'x', price: 7 }]; G.refresh(); });
		A(await M(t, () => /Mult Peg/.test(document.querySelector('.b-offer[data-i="0"]').textContent) && /Echo/.test(document.querySelector('.b-offer[data-i="1"]').textContent)), 'the offers name what they sell and what it does');
		await t.click('.b-offer[data-i="0"]');
		A(await M(t, () => !!window.__marblefall.ui.place && /Pick a spot/.test(document.querySelector('.mf-shop').textContent)) && await t.has('.b-place'), 'buying a peg asks for a spot on the board');
		const [qx, qy] = await pegPoint(t, 41);
		await t.page.mouse.click(qx, qy); await sleep(200);
		const v2 = await view(t);
		A(v2.board[41] === 'm' && v2.coins === 36 && v2.offers[0] === null, 'a click on a spot puts the peg there and takes its price', [v2.board[41], v2.coins]);
		await t.click('.b-offer[data-i="1"]');
		A((await view(t)).charms.join() === 'echo' && await M(t, () => /Echo/.test(document.querySelector('.mf-charms').textContent) && !!document.querySelector('.b-sell')), 'a charm is bought and listed (it can be sold back)');
		await t.click('.b-next');
		const v3 = await view(t);
		A(v3.level === 2 && v3.phase === 'play' && v3.score === 0 && v3.board[41] === 'm' && await M(t, () => /Mult Peg/.test(document.querySelector('.mf-legend').textContent)), 'Next level: level 2, the board kept, the new peg explained beside it');
		A(!t.errors.length, 'mouse: no page errors', t.errors);
		await t.close();
	}

	// ================= the keyboard only, then a controller only =================
	for (const how of ['key', 'pad']) {
		const name = how === 'pad' ? 'controller' : 'keyboard';
		const t = await openGame(browser, PORT, 'marblefall', '?seed=ui-' + how, { pad: how === 'pad' });
		await t.ready(); await sleep(300);
		await t.press('down', how); await t.press('up', how);
		A(await M(t, () => document.querySelector('.is-focus') && document.querySelector('.is-focus').classList.contains('b-new')), `${name}: the menu has a focus ring, on New Run`);
		await t.press('confirm', how);
		A(await waitFor(() => t.has('.mf-board canvas'), 3000), `${name}: confirm starts a run`);
		for (let i = 0; i < 3; i++) await t.press('right', how);
		await t.press('left', how); await t.press('next', how);
		A(await M(t, () => window.__marblefall.ui.aim) === 16 + 3 - 1 + 4, `${name}: left and right aim; the shoulder keys aim faster`);
		await t.press('confirm', how);
		A(await M(t, () => window.__marblefall.anim() && window.__marblefall.view().n === 1), `${name}: confirm drops the marble`);
		await t.press('confirm', how);
		A(await M(t, () => !window.__marblefall.anim() && window.__marblefall.view().n === 1 && window.__marblefall.view().left === 3), `${name}: confirm again skips the fall (it does not drop another)`);
		await t.press('menu', how);
		A(await t.has('.bal-modal .b-resume'), `${name}: menu pauses`);
		await t.press('cancel', how);
		A(!(await t.has('.bal-modal')), `${name}: cancel closes it`);
		A((await toShop(t)) === 'shop', `${name}: (to the shop)`);
		await M(t, () => { const G = window.__marblefall; G.S.coins = 40; G.S.offers = [{ t: 'charm', id: 'echo', price: 7 }, { t: 'peg', id: 'c', price: 3 }, { t: 'peg', id: 'x', price: 7 }]; G.refresh(); });
		await t.press('down', how); await t.press('up', how);
		A(await M(t, () => { const f = document.querySelector('.is-focus'); return f && f.dataset.i === '0'; }), `${name}: the shop has a focus ring, on the first offer`);
		await t.press('down', how); await t.press('confirm', how);
		A(await M(t, () => window.__marblefall.ui.place && window.__marblefall.ui.place.i === 1), `${name}: confirm on a peg asks for its spot`);
		const at0 = await M(t, () => window.__marblefall.ui.place.at);
		await t.press('right', how); await t.press('down', how);
		const at1 = await M(t, () => window.__marblefall.ui.place.at);
		A(E.PEGS[at1].r === E.PEGS[at0].r + 1 && E.PEGS[at1].x > E.PEGS[at0].x, `${name}: the arrows move the spot across the board`, [at0, at1]);
		await t.press('cancel', how);
		A(await M(t, () => !window.__marblefall.ui.place && window.__marblefall.view().coins === 40), `${name}: cancel backs out, nothing bought`);
		await t.press('confirm', how); await t.press('up', how); await t.press('confirm', how);
		const v = await view(t);
		const at2 = E.PEGS.find((p) => p.r === 2 && Math.abs(p.x - E.PEGS[at0].x - 1) < 23).i;
		A(v.board.split('').filter((k) => k === 'c').length === 1 && v.board[at2] === 'c' && v.coins === 37, `${name}: confirm puts the peg on the chosen spot`, [v.board.indexOf('c'), at2]);
		// to Next level: the ring walks to it
		let on = false;
		for (let i = 0; i < 8 && !on; i++) { on = await M(t, () => { const f = document.querySelector('.is-focus'); return !!f && f.classList.contains('b-next'); }); if (!on) await t.press('down', how); }
		await t.press('confirm', how);
		A(on && (await view(t)).level === 2, `${name}: the ring reaches Next level, and confirm goes on`);
		A(!t.errors.length, `${name}: no page errors`, t.errors);
		await t.close();
	}

	// ================= touch: a phone upright, and on its side =================
	for (const [name, vp] of [['phone upright', PORTRAIT], ['phone on its side', LANDSCAPE]]) {
		const t = await openGame(browser, PORT, 'marblefall', '?seed=ui-touch', { vp });
		await t.ready();
		A(await t.inView('.b-new'), `${name}: the menu fits`);
		await t.click('.b-new'); await sleep(300);
		A(await t.inView('.mf-board canvas') && await t.inView('.b-drop') && await t.inView('.b-aim-l') && await t.inView('.b-aim-r') && await t.inView('.b-menu'), `${name}: the whole board, the aim buttons and Drop are on the screen without scrolling`);
		A(await M(t, () => { const r = document.querySelector('.b-drop').getBoundingClientRect(); return r.height >= 32 && r.width >= 80; }), `${name}: Drop is big enough for a thumb`);
		await t.click('.b-aim-r'); await t.click('.b-aim-r'); await t.click('.b-aim-l');
		A(await M(t, () => window.__marblefall.ui.aim) === 17, `${name}: the aim buttons move the marble`);
		const [px, py] = await pegPoint(t, 4);   // (a peg whose x is not half way between 2 slots)
		await t.page.touchscreen.tap(px, py - 20); await sleep(150);
		A(await M(t, () => window.__marblefall.ui.aim) === Math.round((E.PEGS[4].x - 34) / 10.375) && (await view(t)).n === 0, `${name}: a tap on the board aims there (it does not drop)`, [await M(t, () => window.__marblefall.ui.aim), px, py, (await view(t)).n]);
		await t.click('.b-drop');
		A(await M(t, () => window.__marblefall.view().n === 1), `${name}: Drop drops`);
		await M(t, () => window.__marblefall.skip());
		A((await toShop(t)) === 'shop', `${name}: (to the shop)`);
		await M(t, () => { const G = window.__marblefall; G.S.coins = 40; G.S.offers = [{ t: 'peg', id: 'g', price: 4 }, { t: 'charm', id: 'echo', price: 7 }, { t: 'peg', id: 'x', price: 7 }]; G.refresh(); });
		await t.click('.b-offer[data-i="0"]');
		A(await M(t, () => !!window.__marblefall.ui.place), `${name}: a tap on a peg offer asks for its spot`);
		await M(t, () => document.querySelector('.mf-board canvas').scrollIntoView({ block: 'center' }));
		const [qx, qy] = await pegPoint(t, 33);
		await t.page.touchscreen.tap(qx, qy); await sleep(200);
		A(await M(t, () => window.__marblefall.ui.place && window.__marblefall.ui.place.at === 33 && window.__marblefall.view().board[33] === 'p'), `${name}: a tap on the board chooses the spot (nothing is bought yet)`);
		await t.click('.b-place');
		A((await view(t)).board[33] === 'g', `${name}: "Put it here" buys it`);
		await t.click('.b-offer[data-i="1"]'); await t.click('.b-next');
		const v = await view(t);
		A(v.level === 2 && v.charms.join() === 'echo', `${name}: a charm bought and the next level started by touch`);
		A(await M(t, () => document.documentElement.scrollWidth <= innerWidth + 1), `${name}: nothing spills off the side`);
		A(!t.errors.length, `${name}: no page errors`, t.errors);
		await t.close();
	}

	// ================= a finished run: stars once, a replay, no run left over =================
	{
		const t = await openGame(browser, PORT, 'marblefall', '?seed=ui-end');
		await t.ready(); await t.click('.b-new');
		await toShop(t);
		await M(t, () => window.__marblefall.act({ t: 'next' }));
		// a reload in the middle of a run: Continue, exactly where it stood
		const before = await view(t);
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(await t.has('.b-continue') && await M(t, () => /Level 2/.test(document.querySelector('.b-continue').textContent)), 'after a reload the menu offers Continue, at level 2');
		await t.click('.b-continue');
		A(JSON.stringify(await view(t)) === JSON.stringify(before), 'Continue puts the run back exactly as it was');
		let ph = 'play';
		for (let i = 0; i < 8 && ph === 'play'; i++) ph = await auto(t, 'worst');
		A(ph === 'lost' && await waitFor(() => t.has('.mf-over'), 3000), 'out of marbles under the target: the end screen', ph);
		A(await M(t, () => window.__marblefall.wallet()) === 0 && await M(t, () => { const e = document.getElementById('mf-over-stars'); return e.dataset.pay === 'guest' && e.textContent === 'sign in to earn (worth 5 ★)' && document.getElementById('mf-over-wallet').textContent === '0'; }), 'a guest\'s run pays no stars (they are earned on the account): the end says it was worth 5, and to sign in');
		A(await t.has('.b-watch-replay') && await t.has('.b-copy') && await t.has('.b-again'), 'the end screen offers New Run, Watch replay, Copy replay link');
		const list = await M(t, () => JSON.parse(localStorage.getItem('magepunk_marblefall_replays_v1')));
		const R = list && list[0] && E.replay(list[0].seed, list[0].actions);
		A(list.length === 1 && R && R.phase === 'lost' && R.level === 2 && list[0].stars === 5, 'its replay is kept on this device, and replays to the same end');
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(!(await t.has('.b-continue')) && await M(t, () => window.__marblefall.wallet()) === 0 && await M(t, () => /Runs 1/.test(document.querySelector('.mf-menu').textContent)), 'a finished run is not offered again and is counted (a guest: still no stars)');
		await t.click('.b-replays');
		A(await t.has('.b-rp-watch') && await M(t, () => /Level 2/.test(document.querySelector('.bal-modal').textContent)), 'Replays lists it');
		await t.click('.bal-modal .bal-back');
		// giving a run up pays what it had cleared
		await t.click('.b-new'); await toShop(t);
		await M(t, () => window.__marblefall.act({ t: 'next' }));
		await M(t, () => window.__marblefall.toMenu());
		await t.click('.b-new');
		A(await t.has('.b-new-yes'), 'New Run over a run in progress asks first');
		await t.click('.b-new-yes');
		A(await M(t, () => window.__marblefall.wallet()) === 0 && (await view(t)).level === 1 && await M(t, () => JSON.parse(localStorage.getItem('magepunk_marblefall_replays_v1')).length) === 2, 'giving a run up ends it and keeps its replay (a guest: no stars)');
		A(!t.errors.length, 'end of run: no page errors', t.errors);
		await t.close();
	}
} finally {
	await browser.close();
	server.close();
}
T.done();
