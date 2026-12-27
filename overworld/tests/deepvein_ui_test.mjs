// deepvein_ui_test.mjs — DEEPVEIN in a real browser, as a GUEST (every account call refused): the menu, the wall with
// its numbers, ore dug in a row, gas, marks, dynamite, the shop, played four ways: with the MOUSE on a desktop, by TOUCH
// on a phone held upright and on its side, with the KEYBOARD only and with a CONTROLLER only. Then a finished run paying
// stars once, its replay kept, a run given up, and a reload resuming a run where it stood.
//   node overworld/tests/deepvein_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
import * as E from '../../deepvein/js/engine.js';
import { step, stuckSave } from './deepvein_lib.mjs';

const PORT = 9891;
const T = counter(), A = T.A;
const server = await guestServer(PORT);
const browser = await launch();
const G = (t, fn, ...args) => t.ev(new Function('args', 'return (' + fn.toString() + ')(window.__deepvein, ...args)'), args);
const view = (t) => G(t, (g) => { const v = g.view(); return v && { level: v.level, phase: v.phase, score: v.score, digs: v.digs, lamps: v.lamps, dynamite: v.dynamite, coins: v.coins, streak: v.streak, charms: v.charms, pack: v.pack, n: v.n, open: v.cells.map((c) => (c ? c.k : '#')).join('') }; });
const openOf = (S) => E.view(S).cells.map((c) => (c ? c.k : '#')).join('');
const toShop = async (t) => { for (let i = 0; i < 30; i++) if ((await G(t, step, 'best')) !== 'play') break; return G(t, (g) => g.S.phase); };
const SHOP = (g) => { g.S.coins = 40; g.S.offers = [{ t: 'charm', id: 'geologist', price: 5 }, { t: 'good', id: 'dynamite', price: 4 }, { t: 'good', id: 'bigpack', price: 5 }]; g.refresh(); };
const isOre = (c) => 'csgm'.includes(c);
const cov = (S, f) => [...S.wall].map((c, i) => (S.open[i] === '0' && f(c, i) ? i : -1)).filter((i) => i >= 0);
const lone = (S) => cov(S, (c) => c === '.').find((i) => { const c = E.clues(S.wall, S.open, i); return c.gas + c.ore > 0; });
const cell = (i) => `.b-cell[data-i="${i}"]`;

try {
	// ================= the mouse, on a desktop =================
	{
		const S = E.create('ui-mouse');
		const t = await openGame(browser, PORT, 'deepvein', '?seed=ui-mouse');
		A(await t.ready(), 'the page is ready');
		A(await t.has('.b-new') && await t.has('.b-howto') && await t.has('.b-replays') && !(await t.has('.b-continue')) && await t.ev(() => document.getElementById('sr-stars').textContent === '0'), 'the menu: New Run, Replays, How to Play, the star wallet (no Continue yet)');
		A(await t.ev(() => getComputedStyle(document.querySelector('.b-new')).fontFamily.includes('m6x11') && document.body.classList.contains('bal-page')), 'it is drawn with the Balatro kit');
		await t.click('.b-howto');
		A(await t.ev(() => /gas/.test(document.querySelector('.bal-modal').textContent) && /ore/.test(document.querySelector('.bal-modal').textContent) && /lamp/.test(document.querySelector('.bal-modal').textContent)), 'How to Play explains the two numbers, ore in a row and lamps');
		await t.click('.bal-modal .bal-back');
		await t.click('.b-new');
		A(await waitFor(() => t.has('.dv-wall'), 3000) && await t.ev(() => document.querySelectorAll('.b-cell').length) === 63 && (await view(t)).open === openOf(S), 'New Run shows the wall the engine makes for that seed: 63 tiles, the entrance open');
		A(await t.ev(() => { const w = document.querySelector('.dv-wall').getBoundingClientRect(); return w.bottom <= innerHeight && w.right <= innerWidth && w.width > 400; }), 'the whole wall fits the window');
		// the numbers
		const numbered = E.view(S).cells.map((c, i) => (c && (c.gas || c.ore) ? i : -1)).find((i) => i >= 0);
		const want = E.view(S).cells[numbered];
		A(await t.ev((sel, g, o) => { const e = document.querySelector(sel), a = e.querySelector('.n-gas'), b = e.querySelector('.n-ore'); return (a ? +a.textContent : 0) === g && (b ? +b.textContent : 0) === o; }, cell(numbered), want.gas, want.ore), 'an open tile shows how many tiles beside it hide gas (red) and ore (gold)', [numbered, want]);
		A(await t.ev(() => [...document.querySelectorAll('.b-cell')].filter((e) => e.dataset.k === 'rock').every((e) => e.textContent === '')), 'a covered tile shows nothing');
		// marks
		const g0 = cov(S, (c) => c === '*')[0];
		await t.page.click(cell(g0), { button: 'right' }); await sleep(120);
		A((await G(t, (g) => g.table.marks))[g0] === 'g' && await t.ev((s) => document.querySelector(s).textContent === '✖', cell(g0)), 'a right click marks a tile as gas');
		await t.click(cell(g0));
		A((await view(t)).n === 0 && (await view(t)).lamps === 3, 'a tile marked as gas is not dug by a click');
		await t.page.click(cell(g0), { button: 'right' }); await sleep(120);
		A((await G(t, (g) => g.table.marks))[g0] === 'o' && await t.ev((s) => document.querySelector(s).textContent === '◆', cell(g0)), 'a second right click marks it as ore');
		await t.page.click(cell(g0), { button: 'right' }); await sleep(120);
		A((await G(t, (g) => g.table.marks))[g0] === undefined, 'a third clears the mark');
		await t.click('.b-mode-mark'); await t.click(cell(g0));
		A((await G(t, (g) => g.table.marks))[g0] === 'g' && (await view(t)).n === 0, 'with Mark on, a plain click marks');
		await t.click('.b-mode-dig');
		// ore in a row
		const [o1, o2] = cov(S, isOre);
		await t.click(cell(o1)); E.act(S, { t: 'dig', at: o1 });
		await t.click(cell(o2)); E.act(S, { t: 'dig', at: o2 });
		const v1 = await view(t);
		A(v1.score === S.score && v1.streak === 2 && v1.open === openOf(S) && await t.ev((sc) => document.getElementById('dv-score').textContent.replace(/,/g, '') === String(sc) && document.getElementById('dv-mult').textContent === 'x3', S.score), 'two ores dug in a row: the engine\'s score, and the next ore would be x3', [v1.score, S.score]);
		A(await t.ev((s) => !!document.querySelector(s + ' .dv-gem') && document.querySelector(s).classList.contains('is-ore'), cell(o2)) && await t.ev(() => /x/.test(document.querySelector('.dv-say').textContent) && /=/.test(document.querySelector('.dv-say').textContent)), 'the ore is shown in the wall, and the line above says how it scored');
		// gas (if the level is still on)
		if (S.phase === 'play') {
			const g1 = cov(S, (c) => c === '*').find((i) => i !== g0);
			await t.click(cell(g1)); E.act(S, { t: 'dig', at: g1 });
			A((await view(t)).lamps === 2 && await t.ev((s) => document.querySelector(s).classList.contains('is-gas') && document.getElementById('dv-lamps').dataset.n === '2' && document.getElementById('dv-mult').textContent === 'x1', cell(g1)), 'gas: a lamp goes out, the count starts again');
			// dynamite
			const b0 = cov(S, () => true).find((i) => [i, ...E.NEAR[i]].filter((j) => S.open[j] === '0').length >= 6);
			await t.click('.b-mode-blast');
			await t.page.hover(cell(b0)); await sleep(150);
			A(await t.ev(() => document.querySelectorAll('.b-cell.is-blast').length) === 1 + E.NEAR[b0].length, 'with Blast on, the tiles it would open are outlined under the mouse');
			await t.click(cell(b0)); E.act(S, { t: 'blast', at: b0 });
			const v2 = await view(t);
			A(v2.open === openOf(S) && v2.dynamite === 0 && v2.lamps === 2 && v2.score === S.score && (S.phase !== 'play' || (await G(t, (g) => g.table.mode)) === 'dig'), 'a click blasts: the tiles are open, no lamp lost, the dynamite is spent, and clicks dig again', [v2.open === openOf(S), v2.score, S.score]);
			if (S.phase === 'play') A(await t.ev(() => document.querySelector('.b-mode-blast').disabled), 'with no dynamite left, Blast waits');
		}
		A((await toShop(t)) === 'shop' && await t.has('.dv-shop') && (await t.ev(() => document.querySelectorAll('.b-offer').length)) === 3 && await t.has('.b-reroll') && await t.has('.b-next'), 'reaching the target opens the shop: 3 offers, Reroll, Next level');
		await G(t, SHOP);
		const d0 = (await view(t)).dynamite;
		await t.click('.b-offer[data-i="0"]'); await t.click('.b-offer[data-i="1"]'); await t.click('.b-offer[data-i="2"]');
		const v3 = await view(t);
		A(v3.charms.join() === 'geologist' && v3.dynamite === d0 + 1 && v3.pack === 1 && v3.coins === 26 && await t.ev(() => /Geologist/.test(document.querySelector('.dv-charms').textContent) && /Bigger Pack/.test(document.querySelector('.dv-charms').textContent) && /35 Chips/.test(document.getElementById('dv-legend').textContent)), 'a charm, a dynamite and a Bigger Pack are bought and shown (Copper now reads 35 Chips)');
		await t.click('.b-next');
		const v4 = await view(t);
		A(v4.level === 2 && v4.phase === 'play' && v4.score === 0 && v4.digs === E.DIGS + 1 && v4.lamps === v3.lamps, 'Next level: a new wall, 1 more dig for the pack, the lamps as they were');
		A(!t.errors.length, 'mouse: no page errors', t.errors);
		await t.close();
	}

	// ================= the keyboard only, then a controller only =================
	for (const how of ['key', 'pad']) {
		const name = how === 'pad' ? 'controller' : 'keyboard';
		const S = E.create('ui-' + how);
		const t = await openGame(browser, PORT, 'deepvein', '?seed=ui-' + how, { pad: how === 'pad' });
		await t.ready(); await sleep(300);
		await t.press('down', how); await t.press('up', how);
		A(await t.ev(() => document.querySelector('.is-focus') && document.querySelector('.is-focus').classList.contains('b-new')), `${name}: the menu has a focus ring, on New Run`);
		await t.press('confirm', how);
		A(await waitFor(() => t.has('.dv-wall'), 3000), `${name}: confirm starts a run`);
		const c0 = await G(t, (g) => g.table.cursor);
		await t.press('right', how); await t.press('down', how); await t.press('left', how); await t.press('left', how);
		A(c0 === 13 && await G(t, (g) => g.table.cursor) === 13 + 1 + 9 - 2 && await t.ev(() => document.querySelector('.b-cell[data-i="21"]').classList.contains('is-cursor')), `${name}: the arrows move over the wall`);
		// walk to a hidden ore and dig it
		const walk = async (to) => { let cur = await G(t, (g) => g.table.cursor); for (let i = 0; i < 20 && (cur / 9 | 0) !== (to / 9 | 0); i++) { await t.press((cur / 9 | 0) < (to / 9 | 0) ? 'down' : 'up', how); cur = await G(t, (g) => g.table.cursor); } for (let i = 0; i < 20 && cur !== to; i++) { await t.press(cur < to ? 'right' : 'left', how); cur = await G(t, (g) => g.table.cursor); } return cur === to; };
		const o1 = cov(S, isOre)[0];
		A(await walk(o1), `${name}: the cursor can be walked to any tile`);
		await t.press('confirm', how); E.act(S, { t: 'dig', at: o1 });
		A((await view(t)).score === S.score && (await view(t)).n === 1 && (await view(t)).open === openOf(S), `${name}: confirm digs the tile under the cursor`);
		const m1 = cov(S, (c) => c === '*')[0];
		await walk(m1); await t.press('context', how);
		A((await G(t, (g) => g.table.marks))[m1] === 'g', `${name}: the mark button marks it`);
		await t.press('confirm', how);
		A((await view(t)).n === 1, `${name}: a tile marked as gas is not dug`);
		await t.press('context', how); await t.press('context', how);
		A((await G(t, (g) => g.table.marks))[m1] === undefined, `${name}: marking twice more clears it`);
		const b0 = cov(S, () => true).find((i) => [i, ...E.NEAR[i]].filter((j) => S.open[j] === '0').length >= 6 && !isOre(S.wall[i]));
		await walk(b0); await t.press('secondary', how); E.act(S, { t: 'blast', at: b0 });
		A((await view(t)).dynamite === 0 && (await view(t)).open === openOf(S) && (await view(t)).lamps === 3, `${name}: the blast button blasts at the cursor`);
		if (S.phase === 'play') {
			await t.press('menu', how);
			A(await t.has('.bal-modal .b-resume'), `${name}: menu pauses`);
			await t.press('cancel', how);
			A(!(await t.has('.bal-modal')), `${name}: cancel closes it`);
		}
		A((await toShop(t)) === 'shop', `${name}: (to the shop)`);
		await G(t, SHOP);
		await t.press('down', how); await t.press('up', how);
		A(await t.ev(() => { const f = document.querySelector('.is-focus'); return f && f.dataset.i === '0'; }), `${name}: the shop has a focus ring, on the first offer`);
		await t.press('down', how); await t.press('confirm', how);
		A((await view(t)).dynamite === 1 && (await view(t)).coins === 36, `${name}: confirm buys the offer under the ring`);
		let on = false;
		for (let i = 0; i < 8 && !on; i++) { on = await t.ev(() => { const f = document.querySelector('.is-focus'); return !!f && f.classList.contains('b-next'); }); if (!on) await t.press('down', how); }
		await t.press('confirm', how);
		A(on && (await view(t)).level === 2, `${name}: the ring reaches Next level, and confirm goes on`);
		A(!t.errors.length, `${name}: no page errors`, t.errors);
		await t.close();
	}

	// ================= touch: a phone upright, and on its side =================
	for (const [name, vp] of [['phone upright', PORTRAIT], ['phone on its side', LANDSCAPE]]) {
		const S = E.create('ui-touch');
		const t = await openGame(browser, PORT, 'deepvein', '?seed=ui-touch', { vp });
		await t.ready();
		A(await t.inView('.b-new'), `${name}: the menu fits`);
		await t.click('.b-new'); await sleep(300);
		A(await t.inView('.dv-wall') && await t.inView('.b-mode-dig') && await t.inView('.b-mode-mark') && await t.inView('.b-mode-blast') && await t.inView('.b-menu') && await t.ev(() => [...document.querySelectorAll('.b-cell')].every((e) => { const r = e.getBoundingClientRect(); return r.width >= 30 && r.height >= 30; })), `${name}: the whole wall and Dig / Mark / Blast are on the screen without scrolling, every tile big enough to tap`);
		const o1 = cov(S, isOre)[0];
		const pt = await t.ev((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, cell(o1));
		await t.page.touchscreen.tap(pt[0], pt[1]); await sleep(200); E.act(S, { t: 'dig', at: o1 });
		A((await view(t)).n === 1 && (await view(t)).score === S.score, `${name}: a tap digs`);
		const m1 = cov(S, (c) => c === '*')[0];
		await t.click('.b-mode-mark');
		const pm = await t.ev((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, cell(m1));
		await t.page.touchscreen.tap(pm[0], pm[1]); await sleep(200);
		A((await G(t, (g) => g.table.marks))[m1] === 'g' && (await view(t)).n === 1, `${name}: with Mark on, a tap marks`);
		await t.click('.b-mode-blast');
		const b0 = cov(S, () => true).find((i) => [i, ...E.NEAR[i]].filter((j) => S.open[j] === '0').length >= 6 && !isOre(S.wall[i]));
		const pb = await t.ev((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, cell(b0));
		await t.page.touchscreen.tap(pb[0], pb[1]); await sleep(200); E.act(S, { t: 'blast', at: b0 });
		A((await view(t)).dynamite === 0 && (await view(t)).open === openOf(S), `${name}: with Blast on, a tap blasts`);
		A((await toShop(t)) === 'shop', `${name}: (to the shop)`);
		await G(t, SHOP);
		// (the shop on an upright phone was squeezed over the panels above it: site/solorun.css, the table is as tall as what is in it)
		A(await t.ev((pre) => { const boxes = [...document.querySelectorAll('.' + pre + '-left > *, .' + pre + '-right > *, .' + pre + '-mid')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 2 && r.height > 2); const apart = (p, q) => p.bottom <= q.top + 1 || q.bottom <= p.top + 1 || p.right <= q.left + 1 || q.right <= p.left + 1; return boxes.length >= 4 && boxes.every((p, i) => boxes.every((q, j) => j <= i || apart(p, q))); }, 'dv'), `${name}: in the shop no panel lies over another`);
		await t.click('.b-offer[data-i="1"]'); await t.click('.b-next');
		const v = await view(t);
		A(v.level === 2 && v.dynamite === 1, `${name}: a dynamite bought and the next level started by touch`);
		A(await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name}: nothing spills off the side`);
		A(!t.errors.length, `${name}: no page errors`, t.errors);
		await t.close();
	}

	// ================= a finished run: stars once, a replay, no run left over =================
	{
		const t = await openGame(browser, PORT, 'deepvein', '?seed=ui-end');
		await t.ready(); await t.click('.b-new');
		await toShop(t);
		await G(t, (g) => g.act({ t: 'next' }));
		const before = await view(t);
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(await t.has('.b-continue') && await t.ev(() => /Level 2/.test(document.querySelector('.b-continue').textContent)), 'after a reload the menu offers Continue, at level 2');
		await t.click('.b-continue');
		A(JSON.stringify(await view(t)) === JSON.stringify(before), 'Continue puts the run back exactly as it was');
		let ph = 'play';
		for (let i = 0; i < 40 && ph === 'play'; i++) ph = await G(t, step, 'worst');
		A(ph === 'lost' && await waitFor(() => t.has('.sr-over'), 3000) && await t.ev(() => /Run over/.test(document.querySelector('.sr-over').textContent) && /needed/.test(document.querySelector('.sr-over').textContent)), 'out of digs under the target: the end screen', ph);
		A(await t.ev(() => document.querySelectorAll('.b-cell.is-hid').length > 10 && document.querySelectorAll('.b-cell.is-gas').length >= 9), 'behind it the whole wall is shown: where the gas and the ore were');
		A(await G(t, (g) => g.wallet()) === 0 && await t.ev(() => { const e = document.getElementById('sr-over-stars'); return e.dataset.pay === 'guest' && e.textContent === 'sign in to earn (worth 5 ★)' && document.getElementById('sr-over-wallet').textContent === '0'; }), 'a guest\'s run pays no stars (they are earned on the account): the end says it was worth 5, and to sign in');
		A(await t.has('.b-watch-replay') && await t.has('.b-copy') && await t.has('.b-again'), 'the end screen offers New Run, Watch replay, Copy replay link');
		const list = await t.ev(() => JSON.parse(localStorage.getItem('magepunk_deepvein_replays_v1')));
		const R = list && list[0] && E.replay(list[0].seed, list[0].actions);
		A(list.length === 1 && R && R.phase === 'lost' && R.level === 2 && list[0].stars === 5, 'its replay is kept on this device, and replays to the same end');
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(!(await t.has('.b-continue')) && await G(t, (g) => g.wallet()) === 0 && await t.ev(() => /Runs 1/.test(document.querySelector('.sr-stats').textContent) && /Best dig [1-9]/.test(document.querySelector('.sr-stats').textContent)), 'a finished run is not offered again and is counted (a guest: still no stars)');
		await t.click('.b-new'); await toShop(t);
		await G(t, (g) => g.act({ t: 'next' }));
		await G(t, (g) => g.toMenu());
		await t.click('.b-new');
		A(await t.has('.b-new-yes'), 'New Run over a run in progress asks first');
		await t.click('.b-new-yes');
		A(await G(t, (g) => g.wallet()) === 0 && (await view(t)).level === 1 && await t.ev(() => JSON.parse(localStorage.getItem('magepunk_deepvein_replays_v1')).length) === 2, 'giving a run up ends it and keeps its replay (a guest: no stars)');
		// a lamp-less end
		await G(t, (g) => { const S = g.S; const gs = [...S.wall].map((c, i) => (c === '*' ? i : -1)).filter((i) => i >= 0); g.act({ t: 'dig', at: gs[0] }); g.act({ t: 'dig', at: gs[1] }); g.act({ t: 'dig', at: gs[2] }); });
		A(await waitFor(() => t.has('.sr-over'), 3000) && await t.ev(() => /last lamp went out/.test(document.querySelector('.sr-over').textContent)), 'three gas tiles: the last lamp goes out, and the end screen says so');
		A(!t.errors.length, 'end of run: no page errors', t.errors);
		await t.close();
	}
	// ================= a run saved with nothing left to dig (before 2026-12-26 it never ended) =================
	{
		const t = await openGame(browser, PORT, 'deepvein');
		await t.ready();
		const put = async () => { await t.ev((run) => { const k = 'magepunk_deepvein_v1', o = JSON.parse(localStorage.getItem(k) || '{}'); localStorage.setItem(k, JSON.stringify({ v: 1, ...o, ts: Date.now(), run })); }, stuckSave(E)); await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready(); };
		const kept = () => t.ev(() => (JSON.parse(localStorage.getItem('magepunk_deepvein_replays_v1')) || []).map((r) => r.stars));
		await put();
		A(await t.has('.b-continue'), 'a run saved while stuck is still offered');
		await t.click('.b-continue');
		A(await waitFor(() => t.has('.sr-over'), 3000) && await t.ev(() => /Nothing is left to dig/.test(document.querySelector('.sr-over').textContent) && /worth 35/.test(document.getElementById('sr-over-stars').textContent)), 'opening it ends it: the end screen says why, and what the run is worth');
		A(JSON.stringify(await kept()) === '[35]', 'its replay is kept, once', await kept());
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(!(await t.has('.b-continue')), 'and it is not offered again');
		await put();
		await t.click('.b-new'); await t.click('.b-new-yes');
		const runs = await t.ev(() => JSON.parse(localStorage.getItem('magepunk_deepvein_v1')).stats.runs);
		A((await view(t)).level === 1 && runs === 2, 'New Run over one gives it up as any run: it is counted', runs);
		A(!t.errors.length, 'a stuck run: no page errors', t.errors);
		await t.close();
	}
} finally {
	await browser.close();
	server.close();
}
T.done();
