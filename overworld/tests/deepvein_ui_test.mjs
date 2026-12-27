// deepvein_ui_test.mjs — DEEPVEIN in a real browser, as a GUEST (every account call refused): the menu, the wall with
// its numbers, ore dug in a row, gas, marks, the belt and its tools, the shop, played four ways: with the MOUSE on a desktop, by TOUCH
// on a phone held upright and on its side, with the KEYBOARD only and with a CONTROLLER only. Then a finished run paying
// stars once, its replay kept, a run given up, and a reload resuming a run where it stood.
//   node overworld/tests/deepvein_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
import * as E from '../../deepvein/js/engine.js';
import { step, stuckSave, runAt, bossRun, nextDig } from './deepvein_lib.mjs';

const PORT = 9891;
const T = counter(), A = T.A;
const server = await guestServer(PORT);
const browser = await launch();
const G = (t, fn, ...args) => t.ev(new Function('args', 'return (' + fn.toString() + ')(window.__deepvein, ...args)'), args);
const view = (t) => G(t, (g) => { const v = g.view(); return v && { level: v.level, phase: v.phase, score: v.score, digs: v.digs, lamps: v.lamps, dynamite: v.dynamite, coins: v.coins, streak: v.streak, charms: v.charms, pack: v.pack, n: v.n, open: v.cells.map((c) => (c ? c.k : '#')).join('') }; });
const openOf = (S) => E.view(S).cells.map((c) => (c ? c.k : '#')).join('');
const toShop = async (t) => { for (let i = 0; i < 30; i++) if ((await G(t, step, 'best')) !== 'play') break; return G(t, (g) => g.S.phase); };
/** Dig ore until the target is reached (the level goes on: going up is a choice). */
const reach = async (t) => { for (let i = 0; i < 30 && !(await G(t, (g) => g.S.reached)); i++) await G(t, step, 'best'); return G(t, (g) => g.S.reached && g.S.phase); };
const ups = (t) => t.ev(() => { const b = document.querySelector('.b-up'); return b && !b.disabled ? b.textContent.trim() : null; });
const paying = (t) => G(t, (g) => { const p = g.view().pay; return p && p.all; });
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
		A((await ups(t)) === null, 'under the target there is no Go up');
		// the numbers
		const numbered = E.view(S).cells.map((c, i) => (c && (c.gas || c.ore) ? i : -1)).find((i) => i >= 0);
		const want = E.view(S).cells[numbered];
		A(await t.ev((sel, g, o) => { const e = document.querySelector(sel), a = e.querySelector('.n-gas'), b = e.querySelector('.n-ore'); return (a ? +a.textContent : 0) === g && (b ? +b.textContent : 0) === o; }, cell(numbered), want.gas, want.ore), 'an open tile shows how many tiles beside it hide gas (red) and ore (gold)', [numbered, want]);
		A(await t.ev(() => [...document.querySelectorAll('.b-cell')].filter((e) => e.dataset.k === 'rock').every((e) => e.textContent === '')), 'a covered tile shows nothing');
		// marks
		const g0 = cov(S, (c) => c === '*')[0];
		await t.page.click(cell(g0), { button: 'right' }); await sleep(120);
		A((await G(t, (g) => g.table.marks))[g0] === 'g' && await t.ev((s) => !!document.querySelector(s + ' > .dv-pic.dv-mark-g'), cell(g0)), 'a right click marks a tile as gas');
		await t.click(cell(g0));
		A((await view(t)).n === 0 && (await view(t)).lamps === 3, 'a tile marked as gas is not dug by a click');
		await t.page.click(cell(g0), { button: 'right' }); await sleep(120);
		A((await G(t, (g) => g.table.marks))[g0] === 'o' && await t.ev((s) => !!document.querySelector(s + ' > .dv-pic.dv-mark-o'), cell(g0)), 'a second right click marks it as ore');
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
			if (S.phase === 'play') A(await t.ev(() => !document.querySelector('.b-slot') && document.querySelectorAll('.dv-slot.is-free').length === 4), 'the only dynamite thrown: the belt is empty');
		}
		// digging on, and going up
		A((await reach(t)) === 'play' && /^Go up \+\d+$/.test(await ups(t)) && (await ups(t)) === 'Go up +' + await paying(t), 'reaching the target does not end the level: Go up appears, with the coins it would pay', await ups(t));
		const more = await G(t, (g) => [...g.S.wall].findIndex((c, i) => g.S.open[i] === '0' && 'csgm'.includes(c)));
		await t.click(cell(more));
		const h1 = await G(t, (g) => g.S.haul);
		A(h1 >= 1 && await t.ev((n) => document.getElementById('dv-haul').textContent.includes(String(n)), h1) && (await ups(t)) === 'Go up +' + await paying(t), 'ore dug past the target goes in the haul, and Go up pays more', [h1, await ups(t)]);
		const c0 = (await view(t)).coins, pays = await paying(t);
		await t.click('.b-up');
		A((await view(t)).phase === 'shop' && (await view(t)).coins === c0 + pays && await t.has('.dv-shop') && (await t.ev(() => document.querySelectorAll('.b-offer').length)) === 4 && await t.has('.b-reroll') && await t.has('.b-next'), 'a click on Go up pays, and opens the shop: 4 offers, Reroll, Next level');
		await G(t, SHOP);
		const d0 = (await view(t)).dynamite;
		await t.click('.b-offer[data-i="0"]'); await t.click('.b-offer[data-i="1"]'); await t.click('.b-offer[data-i="2"]');
		const v3 = await view(t);
		A(v3.charms.join() === 'geologist' && v3.dynamite === d0 + 1 && v3.pack === 1 && v3.coins === 26 && await t.ev(() => /Geologist/.test(document.querySelector('.dv-charms').textContent) && /Bigger Pack/.test(document.querySelector('.dv-charms').textContent) && /20 Chips/.test(document.getElementById('dv-legend').textContent) && [...document.querySelectorAll('.dv-charms .dv-pic')].length >= 2), 'a charm, a dynamite and a Bigger Pack are bought and shown');
		await t.click('.b-next');
		const v4 = await view(t);
		A(v4.level === 2 && v4.phase === 'play' && v4.score === 0 && v4.digs === E.DIGS[1] + 1 && v4.lamps === v3.lamps, 'Next level: a new wall, 1 more dig for the pack, the lamps as they were');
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
		await t.press('next', how);
		A((await view(t)).phase === 'play', `${name}: under the target the Go up button does nothing`);
		await reach(t);
		await t.press('next', how);
		A((await view(t)).phase === 'shop', `${name}: past the target it goes up to the shop`);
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
		await reach(t); await t.ev(() => { scrollTo(0, 0); for (const e of document.querySelectorAll('*')) if (e.scrollTop) e.scrollTop = 0; });
		A(await t.inView('.b-up') && await t.inView('.dv-wall') && await t.inView('.b-mode-dig'), `${name}: Go up is on the screen with the wall and the other buttons`);
		await t.click('.b-up');
		A((await view(t)).phase === 'shop', `${name}: a tap on Go up goes to the shop`);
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

	// ================= the belt: every tool, by mouse, keys, a controller and touch =================
	{
		const fresh = (tag, belt) => { for (let k = 0; ; k++) { const S = E.create(tag + k); if (cov(S, isOre).length && cov(S, (c) => c === '*').length) { S.belt = belt.slice(); return [S, tag + k]; } } };
		const give = (t, belt) => G(t, (g, b) => { g.S.belt = b; g.refresh(); }, belt);
		const same = async (t, S) => JSON.stringify(await G(t, (g) => { const { last, ...v } = g.view(); return v; })) === JSON.stringify((({ last, ...v }) => v)(E.view(S)));
		const mode = (t) => G(t, (g) => g.table.mode), says = (t) => t.ev(() => document.querySelector('.dv-say').textContent);
		const lit = (t) => t.ev(() => [...document.querySelectorAll('.b-cell.is-blast')].map((e) => +e.dataset.i));
		{
			const [S, seed] = fresh('ui-belt', ['flare', 'sandbag', 'sifter', 'drill']);
			const t = await openGame(browser, PORT, 'deepvein', '?seed=' + seed);
			await t.ready(); await t.click('.b-new'); await give(t, S.belt);
			A(await t.ev(() => [...document.querySelectorAll('.b-slot')].map((e) => e.dataset.tool + (e.querySelector('.dv-pic') ? '' : '!')).join()) === 'flare,sandbag,sifter,drill', 'the belt under the wall: a button with a picture for each tool');
			const gas = cov(S, (c) => c === '*')[0];
			await t.click('.b-slot[data-tool="flare"]');
			A(await mode(t) === 'flare' && await t.ev((x) => document.querySelector('.dv-tool-text').textContent.includes(x) && document.querySelector('.b-slot[data-tool="flare"]').getAttribute('aria-pressed') === 'true', E.TOOLS.flare.text), 'a click takes the tool in hand, and says what it does');
			await t.click('.b-slot[data-tool="flare"]');
			A(await mode(t) === 'dig', 'a second click puts it away');
			await t.click('.b-slot[data-tool="flare"]'); await t.click(cell(gas)); E.act(S, { t: 'tool', id: 'flare', at: gas });
			A(await same(t, S) && await mode(t) === 'dig' && await t.ev((s) => { const e = document.querySelector(s); return e.classList.contains('is-peek') && !!e.querySelector('.dv-in-gas') && /gas in there/.test(e.getAttribute('aria-label')); }, cell(gas)) && /gas/.test(await says(t)), 'a flare shows the gas in a closed tile, which stays closed');
			await t.click(cell(gas));
			A(await same(t, S), 'a tile a flare showed to be gas is not dug by a click');
			const at = cov(S, (c, i) => c === '*' && i !== gas)[0], under = [at, ...E.NEAR[at]].filter((i) => S.open[i] === '0').sort((a, b) => a - b);
			await t.click('.b-slot[data-tool="sandbag"]'); await t.page.hover(cell(at)); await sleep(150);
			A((await lit(t)).join() === under.join(), 'the tiles the sandbags would cover are outlined under the mouse', [await lit(t), under]);
			await t.click(cell(at)); E.act(S, { t: 'tool', id: 'sandbag', at });
			A(await same(t, S) && await t.ev(() => document.querySelectorAll('.dv-bag').length) === under.length, 'sandbags lie on them');
			await t.click(cell(at)); E.act(S, { t: 'dig', at });
			A(await same(t, S) && S.lamps === 3 && /no lamp lost/.test(await says(t)) && await t.ev(() => !document.querySelector('.dv-lamp-out')), 'gas dug under them costs no lamp');
			const mid = cov(S, () => true).find((i) => i > 27);
			await t.click('.b-slot[data-tool="sifter"]'); await t.click(cell(mid)); E.act(S, { t: 'tool', id: 'sifter', at: mid });
			const v = E.view(S), y = (mid / E.W) | 0, x = mid % E.W;
			A(await same(t, S) && await t.ev((x, y, r, c) => +document.querySelector(`.dv-sift[data-row="${y}"]`).textContent === r && +document.querySelector(`.dv-sift[data-col="${x}"]`).textContent === c && document.querySelectorAll('.dv-sift').length === 2, x, y, v.rows[y], v.cols[x]), 'a sifter writes the ore of the row and of the column on the timbers', [v.rows[y], v.cols[x]]);
			const top = cov(S, (c, i) => i < 27 && c !== '*')[0];
			await t.click('.b-slot[data-tool="drill"]'); await t.page.hover(cell(top)); await sleep(150);
			A((await lit(t)).join() === E.drillLine(top, (i) => S.wall[i] === '#').join(), 'the drill outlines the tiles below');
			await t.click(cell(top)); E.act(S, { t: 'tool', id: 'drill', at: top });
			A(await same(t, S) && await t.ev(() => !document.querySelector('.b-slot')), 'the drill digs down; the belt is used up');
			// timber and coffee are for no tile
			await give(t, ['timber', 'coffee']); S.belt = ['timber', 'coffee'];
			if (S.phase === 'play') {
				await t.click('.b-slot[data-tool="timber"]');
				A(await t.has('.b-use') && !(await t.has('.b-mode-mark')), 'a tool for no tile has a Use button');
				await t.click('.b-use'); E.act(S, { t: 'tool', id: 'timber' });
				A(await same(t, S) && await t.has('[data-prop="timber"]') && await t.has('.b-mode-mark'), 'timber: it stands beside the Mult until an empty dig');
				await t.click('.b-slot[data-tool="coffee"]'); await t.click('.b-use'); E.act(S, { t: 'tool', id: 'coffee' });
				A(await same(t, S) && /\+3 digs/.test(await says(t)), 'coffee: 3 more digs');
			}
			// out of digs, a tool left: it says so
			await G(t, (g) => { g.S.belt = ['dynamite']; g.S.digs = 1; g.S.score = 0; g.S.target = 1e6; g.S.reached = false; g.refresh(); });
			await t.click(cell(cov(S, (c, i) => c !== '*' && S.hard[i] !== '1')[0]));
			A((await view(t)).phase === 'play' && /No digs left: use a tool/.test(await says(t)), 'the last dig dug with dynamite on the belt: the run goes on, and the line says to use it', await says(t));
			A(!t.errors.length, 'the belt by mouse: no page errors', t.errors);
			await t.close();
		}
		{
			// the shop with a full belt
			const t = await openGame(browser, PORT, 'deepvein', '?seed=ui-belt-shop');
			await t.ready(); await t.click('.b-new'); await toShop(t);
			await G(t, (g) => { g.S.coins = 20; g.S.belt = ['flare', 'coffee', 'timber', 'drill']; g.S.offers = [{ t: 'tool', id: 'sifter', price: 2 }, { t: 'good', id: 'assay_c', price: 4 }]; g.refresh(); });
			A(await t.ev(() => { const b = document.querySelector('.b-offer[data-i="0"]'); return b.disabled && /belt is full/.test(b.textContent); }) && await t.ev(() => document.querySelectorAll('.b-drop').length) === 4, 'with a full belt a tool cannot be bought, and the offer says why');
			await t.click('.b-drop[data-tool="drill"]');
			A((await view(t)).coins === 22, 'a tool sells for half its price');
			await t.click('.b-offer[data-i="0"]'); await t.click('.b-offer[data-i="1"]');
			A((await view(t)).coins === 16 && await G(t, (g) => g.S.belt.join()) === 'flare,coffee,timber,sifter' && await t.ev(() => /30 Chips/.test(document.getElementById('dv-legend').textContent) && /Copper Papers/.test(document.querySelector('.dv-charms').textContent)), 'then it can; and with its papers Copper reads 30 Chips');
			A(!t.errors.length, 'the belt in the shop: no page errors', t.errors);
			await t.close();
		}
		for (const how of ['key', 'pad']) {
			const name = how === 'pad' ? 'controller' : 'keyboard', [S, seed] = fresh('ui-belt-' + how, ['flare', 'flare', 'coffee', 'sandbag']);
			const t = await openGame(browser, PORT, 'deepvein', '?seed=' + seed, { pad: how === 'pad' });
			await t.ready(); await sleep(300); await t.press('down', how); await t.press('up', how); await t.press('confirm', how);
			await waitFor(() => t.has('.dv-wall'), 3000); await give(t, S.belt);
			const seq = []; for (let i = 0; i < 4; i++) { await t.press('prev', how); seq.push(await mode(t)); }
			A(seq.join() === 'flare,coffee,sandbag,dig', `${name}: one button goes through the tools and back to the pick`, seq);
			await t.press('prev', how); await t.press('cancel', how);
			A(await mode(t) === 'dig' && !(await t.has('.bal-modal')), `${name}: cancel puts the tool away (no pause menu)`);
			let at = E.ENTRANCE;   // (down to a closed tile)
			for (let i = 0; i < 7 && S.open[at] !== '0'; i++) { await t.press('down', how); at = await G(t, (g) => g.table.cursor); }
			await t.press('prev', how); await t.press('confirm', how); const r = E.act(S, { t: 'tool', id: 'flare', at });
			A(r.ok && await same(t, S), `${name}: confirm uses it on the tile under the cursor`, [at, r]);
			if (how === 'key') { await t.page.keyboard.press('2'); await sleep(120); A(await mode(t) === 'coffee', 'keyboard: 2 takes the second tool in hand'); } else { await t.press('prev', how); await t.press('prev', how); }
			await t.press('confirm', how); E.act(S, { t: 'tool', id: 'coffee' });
			A(await same(t, S), `${name}: confirm drinks the coffee, whatever the cursor is on`);
			A(!t.errors.length, `the belt, ${name}: no page errors`, t.errors);
			await t.close();
		}
		for (const [name, vp] of [['phone upright', PORTRAIT], ['phone on its side', LANDSCAPE]]) {
			const [S, seed] = fresh('ui-belt-touch', ['flare', 'drill', 'coffee', 'sandbag']);
			const t = await openGame(browser, PORT, 'deepvein', '?seed=' + seed, { vp });
			await t.ready(); await t.click('.b-new'); await give(t, S.belt); await G(t, (g) => { g.S.reached = true; g.refresh(); });
			A(await t.inView('.dv-wall') && await t.inView('.b-up') && await t.ev(() => [...document.querySelectorAll('.dv-slot')].every((e) => { const r = e.getBoundingClientRect(); return r.width >= 40 && r.height >= 40 && r.bottom <= innerHeight && r.right <= innerWidth && r.left >= 0; })), `${name}: a full belt, Go up and the wall are on the screen together`);
			// (on a phone on its side they once lay under the panels beside the wall, where a tap did not reach them)
			A(await t.ev(() => [...document.querySelectorAll('.dv-modes button')].every((e) => { const r = e.getBoundingClientRect(); return [[r.left + 3, r.top + 8], [r.right - 3, r.top + 8]].every(([x, y]) => e.contains(document.elementFromPoint(x, y))); })), `${name}: nothing lies over any of the buttons`);
			await G(t, (g) => { g.S.reached = false; g.refresh(); });
			const tap = async (s) => { const p = await t.ev((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, s); await t.page.touchscreen.tap(p[0], p[1]); await sleep(200); };
			const w0 = await t.ev(() => document.querySelector('.dv-wall').getBoundingClientRect().top);
			await tap('.b-slot[data-tool="flare"]');
			A(await t.ev((x) => [...document.querySelectorAll('.dv-tool-text')].filter((e) => e.getClientRects().length).map((e) => e.textContent).join('|').includes(x), E.TOOLS.flare.text) && Math.abs(await t.ev(() => document.querySelector('.dv-wall').getBoundingClientRect().top) - w0) < 1.5, `${name}: a tap takes a tool and says what it does; the wall does not move`);
			const at = cov(S, isOre)[0];
			await tap(cell(at)); E.act(S, { t: 'tool', id: 'flare', at });
			A(await same(t, S), `${name}: a second tap uses it`);
			await tap('.b-slot[data-tool="coffee"]'); await tap('.b-use'); E.act(S, { t: 'tool', id: 'coffee' });
			A(await same(t, S), `${name}: Use drinks the coffee`);
			A(!t.errors.length, `the belt, ${name}: no page errors`, t.errors);
			await t.close();
		}
		// ---- the charms that are used by hand stand beside the belt: the Surveyor's free tile, the Dowsing Rod's one question
		const hand = (S) => { S.belt = []; S.charms = ['rod', 'surveyor']; S.kit.survey = true; const i = cov(S, (c) => c === '.').pop(); S.wall = S.wall.slice(0, i) + 'm' + S.wall.slice(i + 1); return S; };   // (Topsoil has no Gem: one is put there)
		const handed = (t, S) => G(t, (g, wall) => { g.S.wall = wall; g.S.belt = []; g.S.charms = ['rod', 'surveyor']; g.S.kit.survey = true; g.refresh(); }, S.wall);
		const rodSays = (t, i) => t.ev((s) => { const e = document.querySelector(s + ' .n-rod'); return e ? +e.textContent : null; }, cell(i));
		{
			const [S, seed] = fresh('ui-hand', []); hand(S);
			const t = await openGame(browser, PORT, 'deepvein', '?seed=' + seed);
			await t.ready(); await t.click('.b-new'); await handed(t, S);
			A(await t.ev(() => [...document.querySelectorAll('.b-charm')].map((e) => e.dataset.charm + (e.querySelector('.dv-pic') ? '' : '!')).join()) === 'rod,surveyor', 'the Rod and the Surveyor stand beside the belt, each with its picture');
			const gas = cov(S, (c) => c === '*')[0];
			await t.click('.b-mode-survey');
			A(await mode(t) === 'survey' && await t.ev((x) => document.querySelector('.dv-tool-text').textContent.includes(x), E.CHARMS.surveyor.text), 'a click takes the Surveyor in hand, and says what it does');
			await t.page.hover(cell(E.ENTRANCE)); await sleep(150);
			A(!(await lit(t)).length, 'an open tile is not one to survey');
			await t.click(cell(gas)); const r = E.act(S, { t: 'survey', at: gas });
			A(r.ok && await same(t, S) && S.lamps === 3 && S.digs === E.view(E.create(seed)).digs && !(await t.has('.b-mode-survey')) && await mode(t) === 'dig', 'where gas was: it opens, no lamp and no dig spent, and the Surveyor is done for this wall', r);
			const open = [...S.wall].findIndex((c, i) => S.open[i] === '1' && c === '.'), shut = cov(S, () => true)[0];
			await t.click('.b-mode-rod'); await t.click(cell(shut));
			A(await same(t, S) && await mode(t) === 'rod', 'the Rod asks about open tiles: a closed one is refused, and it stays in hand');
			await t.click(cell(open)); E.act(S, { t: 'rod', at: open });
			A(await same(t, S) && S.kit.rod.far > 0 && await rodSays(t, open) === S.kit.rod.far && !(await t.has('.b-charm')), 'the tile says how many steps away the nearest Gold or Gem is; the Rod is done for this wall', [S.kit.rod, await rodSays(t, open)]);
			const dug = cov(S, (c, i) => c === '.' && S.hard[i] !== '1')[0]; await t.click(cell(dug)); E.act(S, { t: 'dig', at: dug });
			A(await same(t, S) && await rodSays(t, open) === S.kit.rod.far, 'and still says it after the next dig');
			A(!t.errors.length, 'the charms by hand: no page errors', t.errors);
			await t.close();
		}
		{
			// what a charm holds or shows, on the page
			const t = await openGame(browser, PORT, 'deepvein', '?seed=ui-kit');
			await t.ready(); await t.click('.b-new');
			await G(t, (g) => { g.S.belt = []; g.S.charms = ['loupe']; g.refresh(); });
			const best = await G(t, (g) => g.view().cells.map((c) => (c && c.best) || ''));
			A(best.some(Boolean) && await t.ev((b) => b.every((c, i) => !!document.querySelector('.b-cell[data-i="' + i + '"] .dv-best') === !!c), best), 'the Loupe: the best ore touching a tile is drawn in its corner, and only there', best.join(''));
			await G(t, (g) => { g.S.charms = ['strongbox', 'wind', 'patience', 'ladder', 'cutter']; Object.assign(g.S.kit, { box: 4, wind: 3, stored: 2, rung: 1, climb: 2, top: 5 }); g.refresh(); });
			const lines = await t.ev(() => Object.fromEntries([...document.querySelectorAll('#dv-props [data-prop]')].map((e) => [e.dataset.prop, e.textContent + ' ' + (e.title || '') + ' ' + (e.getAttribute('aria-label') || '')])));
			A(/4 more/.test(lines.strongbox) && /number 3/.test(lines.wind) && /2 more/.test(lines.patience) && /Silver/.test(lines.ladder) && /x5/.test(lines.cutter), 'what the charms hold for the next ore stands under the Mult', lines);
			await toShop(t);
			await G(t, (g) => { g.S.coins = 5; g.S.charms = ['piggy']; g.S.kit.took = 3; g.S.kit.bosses = 1; g.refresh(); });
			A(await t.ev(() => /13/.test(document.querySelector('.b-sell').textContent) && /In it: 11 coins/.test(document.querySelector('.dv-charms').textContent)), 'the Piggy Bank shows what is in it, and sells for that and its own price', await t.ev(() => document.querySelector('.dv-charms').textContent));
			await t.click('.b-sell');
			A((await view(t)).coins === 18, 'and pays it');
			A(!t.errors.length, 'what charms hold: no page errors', t.errors);
			await t.close();
		}
		for (const how of ['key', 'pad']) {
			const name = how === 'pad' ? 'controller' : 'keyboard', [S, seed] = fresh('ui-hand-' + how, []); hand(S);
			const t = await openGame(browser, PORT, 'deepvein', '?seed=' + seed, { pad: how === 'pad' });
			await t.ready(); await sleep(300); await t.press('down', how); await t.press('up', how); await t.press('confirm', how);
			await waitFor(() => t.has('.dv-wall'), 3000); await handed(t, S);
			let at = await G(t, (g) => g.table.cursor); const asked = at;   // (it starts on the open tile below the entrance)
			await t.press('prev', how); await t.press('confirm', how); E.act(S, { t: 'rod', at });
			A(S.kit.rod.far > 0 && await same(t, S) && await rodSays(t, asked) === S.kit.rod.far, `${name}: the Rod is taken in hand and asked with the same two buttons as a tool`);
			for (let i = 0; i < 7 && S.open[at] !== '0'; i++) { await t.press('down', how); at = await G(t, (g) => g.table.cursor); }
			await t.press('prev', how); await t.press('confirm', how); const r = E.act(S, { t: 'survey', at });
			A(r.ok && await same(t, S), `${name}: and the Surveyor opens the tile under the cursor`, [at, r]);
			A(!t.errors.length, `the charms by hand, ${name}: no page errors`, t.errors);
			await t.close();
		}
		for (const [name, vp] of [['phone upright', PORTRAIT], ['phone on its side', LANDSCAPE]]) {
			const [S, seed] = fresh('ui-hand-touch', []); hand(S);
			const t = await openGame(browser, PORT, 'deepvein', '?seed=' + seed, { vp });
			await t.ready(); await t.click('.b-new'); await handed(t, S);
			await G(t, (g) => { g.S.belt = ['flare', 'drill', 'coffee', 'sandbag']; g.S.reached = true; g.refresh(); });
			const fit = await t.ev(() => [...document.querySelectorAll('.dv-modes button')].map((e) => { const r = e.getBoundingClientRect(), q = document.createRange(); q.selectNodeContents(e); const i = q.getBoundingClientRect(); return { in: i.left >= r.left - 1 && i.right <= r.right + 1,  c: e.className, w: r.width, h: r.height, on: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, top: [[r.left + 3, r.top + 8], [r.right - 3, r.top + 8]].every(([x, y]) => e.contains(document.elementFromPoint(x, y))) }; }));
			A(await t.inView('.dv-wall') && fit.length >= 7 && fit.every((f) => f.on && f.in && f.top && f.w >= 30 && f.h >= 40), `${name}: a full belt and both charms, all on the screen, none under another, their words inside them`, fit);
			await G(t, (g) => { g.S.belt = []; g.S.reached = false; g.refresh(); });
			const tap = async (s) => { const p = await t.ev((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, s); await t.page.touchscreen.tap(p[0], p[1]); await sleep(200); };
			const at = cov(S, (c) => c === '*')[0];
			await tap('.b-mode-survey'); await tap(cell(at)); E.act(S, { t: 'survey', at });
			await tap('.b-mode-rod'); await tap(cell(at)); E.act(S, { t: 'rod', at });
			A(await same(t, S) && await rodSays(t, at) === S.kit.rod.far, `${name}: a tap takes each, a second tap uses it`);
			A(!t.errors.length, `the charms by hand, ${name}: no page errors`, t.errors);
			await t.close();
		}
		{
			// a run begun before there was a belt
			const old = E.create('ui-belt-old', 4);
			const t = await openGame(browser, PORT, 'deepvein');
			await t.ready(); await t.ev((run) => localStorage.setItem('magepunk_deepvein_v1', JSON.stringify({ v: 1, ts: Date.now(), run })), E.serialize(old)); await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready(); await t.click('.b-continue'); await waitFor(() => t.has('.dv-wall'), 3000);
			A(await t.ev(() => !document.querySelector('.dv-belt') && document.getElementById('dv-dyn').textContent === '1' && /Blast 1/.test(document.querySelector('.b-mode-blast').textContent)), 'a run begun before the belt has its Blast button and its count of dynamite');
			await t.click('.b-mode-blast'); await t.click(cell(40)); E.act(old, { t: 'blast', at: 40 });
			A((await view(t)).open === openOf(old) && await t.ev(() => !document.querySelector('.b-mode-blast') || document.querySelector('.b-mode-blast').disabled), 'and blasts as it did');
			A(!t.errors.length, 'before the belt: no page errors', t.errors);
			await t.close();
		}
	}

	// ================= the charms of rules 7 that have a button or a picture, five ways =================
	for (const [name, how, vp] of [['mouse', 'mouse'], ['keyboard', 'key'], ['controller', 'pad'], ['phone upright', 'touch', PORTRAIT], ['phone on its side', 'touch', LANDSCAPE]]) {
		const t = await openGame(browser, PORT, 'deepvein', '?seed=ui-seven', { ...(vp ? { vp } : {}), pad: how === 'pad' }), keys = how === 'key' || how === 'pad';
		const S = () => G(t, (g) => ({ digs: g.S.digs, coins: g.S.coins, phase: g.S.phase, charms: g.S.charms.join(), n: g.S.n, acts: g.S.acts.slice(-1) }));
		const tap = async (s) => { if (how === 'mouse') { await t.click(s); return; } await t.ev((q) => document.querySelector(q).scrollIntoView({ block: 'nearest' }), s); const p = await t.ev((q) => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, s); await t.page.touchscreen.tap(p[0], p[1]); await sleep(200); };
		const on = (s) => t.ev((q) => { const f = document.querySelector('.is-focus'); return !!f && f.matches(q); }, s);
		const press = async (s) => { if (!keys) return tap(s); for (const d of ['down', 'left', 'down', 'up', 'right', 'up', 'down']) for (let i = 0; i < 6; i++) { if (await on(s)) return t.press('confirm', how); await t.press(d, how); } throw new Error(name + ': the focus never came to ' + s); };
		await t.ready();
		if (keys) { await sleep(300); await t.press('down', how); await t.press('up', how); await t.press('confirm', how); } else await t.click('.b-new');
		await waitFor(() => t.has('.dv-wall'), 3000);
		// Night Shift
		await G(t, (g) => { g.act({ t: 'dig', at: [...g.S.wall].findIndex((c, i) => c === '.' && g.S.open[i] === '0') }); g.S.belt = ['flare', 'sandbag', 'sifter', 'timber']; g.S.charms = ['night']; g.S.digs = 0; g.S.coins = 5; g.refresh(); });
		A(await t.has('.b-night') && await t.inView('.b-night') && await t.inView('.dv-wall') && /buy one/.test(await t.ev(() => document.querySelector('.dv-say').textContent)), `${name}: out of digs with Night Shift, a button to buy one is on the screen with the wall and a full belt`);
		if (vp) A(await t.ev(() => [...document.querySelectorAll('.dv-modes button')].every((e) => { const r = e.getBoundingClientRect(); return r.bottom <= innerHeight && r.right <= innerWidth && r.left >= 0 && [[r.left + 3, r.top + 8], [r.right - 3, r.top + 8]].every(([x, y]) => e.contains(document.elementFromPoint(x, y))); })), `${name}: and nothing lies over any of the buttons`);
		// (a long message: the wall and the buttons stay where they are)
		A(await t.ev(() => { const e = document.querySelector('.dv-say'), was = e.innerHTML, at = () => ['.dv-wall', '.b-night'].map((s) => document.querySelector(s).getBoundingClientRect().top).join(), a = at(); e.textContent = 'Gas! The candle burnt 4 digs, and the haul is gone. The water rose. No digs left: buy one'; const b = at(), top = e.getBoundingClientRect().top; e.innerHTML = was; return innerHeight > 520 || (a === b && top >= 0); }), `${name}: a long message moves nothing on a phone on its side`);
		if (keys) await t.press('confirm', how); else await tap('.b-night');
		const s1 = await S(); A(s1.digs === 1 && s1.coins === 3 && s1.acts === 'z' && !(await t.has('.b-night')), `${name}: it buys one dig for 2 coins, and the button is gone while there is a dig`, s1);
		// the fossil on the wall, and what the Mirror tells
		await G(t, (g) => { g.S.digs = 9; g.S.charms = ['fossil', 'mirror']; g.S.kit.bone = 40; g.refresh(); });
		A(await t.ev(() => !!document.querySelector('.b-cell[data-i="40"] .dv-bone')), `${name}: a fossil found is drawn on its tile`);
		// the shop: rarity, the free charm, the Apprentice
		await G(t, (g) => { g.S.charms = []; g.S.belt = []; g.refresh(); }); await toShop(t);
		await G(t, (g) => { g.S.coins = 0; g.S.charms = ['lucky', 'moth', 'apprentice']; g.S.offers = [{ t: 'charm', id: 'mirror', price: 0, gift: true }, { t: 'charm', id: 'boot', price: 4 }, { t: 'charm', id: 'pony', price: 6 }, { t: 'good', id: 'flare', price: 2 }]; g.refresh(); });
		A(await t.ev(() => [...document.querySelectorAll('.b-offer')].map((e) => (e.dataset.rarity || '-') + ':' + ((e.querySelector('.dv-rarity') || {}).textContent || '') + ':' + e.disabled).join()) === 'rare:Rare:false,common:Common:true,uncommon:Uncommon:true,-::true' && await t.ev(() => /Free/.test(document.querySelector('.b-offer .dv-price').textContent)), `${name}: each charm in the shop says how rare it is; the one the fossils paid for is free`);
		await press('.b-offer[data-i="0"]'); const s2 = await S(); A(s2.charms === 'lucky,moth,apprentice,mirror' && s2.coins === 0, `${name}: and is taken for nothing`, s2);
		await press('.b-shift'); const s3 = await S(); A(s3.charms === 'lucky,apprentice,moth,mirror' && s3.acts === 'm', `${name}: the Apprentice is moved up, under another charm`, s3);
		A(await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1) && !t.errors.length, `${name}: nothing off the side, no page errors`, t.errors);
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
	// ================= the layers: pillars, hard rock, the dark. And a run begun under the first rules =================
	{
		const t = await openGame(browser, PORT, 'deepvein');
		await t.ready();
		const open = async (S) => { await t.ev((run) => localStorage.setItem('magepunk_deepvein_v1', JSON.stringify({ v: 1, ts: Date.now(), run })), E.serialize(S)); await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready(); await t.click('.b-continue'); await waitFor(() => t.has('.dv-wall'), 3000); };
		const all = (S, f) => [...S.wall].map((c, i) => (f(c, i) ? i : -1)).filter((i) => i >= 0);
		const L2 = runAt(E, 'ui-layers', 3), pil = all(L2, (c) => c === '#');
		await open(L2);
		A(pil.length >= 7 && await t.ev((p) => p.every((i) => document.querySelector(`.b-cell[data-i="${i}"]`).classList.contains('is-pillar')) && document.querySelectorAll('.is-pillar').length === p.length, pil) && await t.ev(() => /Limestone/.test(document.getElementById('dv-layer').textContent)), 'Limestone: the pillars stand in the wall, and the layer is named', pil.length);
		const n0 = (await view(t)).n; await t.click(cell(pil[0]));
		A((await view(t)).n === n0, 'a click on a pillar does nothing');
		const near = all(L2, (c, i) => c === '.' && L2.open[i] === '0' && E.NEAR[i].some((j) => L2.wall[j] === '#') && E.NEAR[i].some((j) => L2.wall[j] === '*' || isOre(L2.wall[j])))[0];
		await t.click(cell(near));
		const cl = E.clues(L2.wall, L2.open, near);
		A(await t.ev((s, n) => { const e = document.querySelector(s); return e.querySelector('.n-sum') && +e.querySelector('.n-sum').textContent === n && !e.querySelector('.n-gas') && !e.querySelector('.n-ore'); }, cell(near), cl.gas + cl.ore), 'a tile beside one shows a single number, gas and ore together', [near, cl]);

		const L3 = runAt(E, 'ui-layers', 5), hard = all(L3, (c, i) => L3.hard[i] === '1' && L3.open[i] === '0');
		let hg = null, hs = null;
		for (let k = 0; k < 40 && (hg == null || hs == null); k++) { const X = k ? runAt(E, 'ui-layers' + k, 5) : L3, l = all(X, (c, i) => X.hard[i] === '1' && X.open[i] === '0'); if (l.some((i) => X.wall[i] === '*') && l.some((i) => X.wall[i] !== '*')) { hg = l.find((i) => X.wall[i] === '*'); hs = l.find((i) => X.wall[i] !== '*'); await open(X); } }
		A(hard.length === 8 && await t.ev(() => document.querySelectorAll('.b-cell.is-hard').length) === 8 && await t.ev(() => /Basalt/.test(document.getElementById('dv-layer').textContent)), 'Basalt: 8 hard tiles, drawn apart');
		await t.click(cell(hg)); await t.click(cell(hs));
		const v5 = await view(t);
		A(v5.lamps === 3 && v5.open[hg] === '#' && v5.open[hs] === '#' && await t.ev((a, b) => !!document.querySelector(a + '.is-cracked .dv-in-gas') && !!document.querySelector(b + '.is-cracked .dv-in-safe'), cell(hg), cell(hs)), 'a dig cracks one and shows whether gas is inside; no lamp is lost');
		await t.click(cell(hg));
		A((await view(t)).n === v5.n && (await view(t)).lamps === 3, 'a tile known to hold gas is not dug by a click');
		await t.click(cell(hs));
		A((await view(t)).open[hs] !== '#', 'a second dig opens the safe one');

		const L4 = runAt(E, 'ui-layers', 7);
		await open(L4);
		const dk = all(L4, (c, i) => c === '.' && L4.open[i] === '0' && L4.lit[i] !== '1' && E.clues(L4.wall, L4.open, i).gas && E.clues(L4.wall, L4.open, i).ore)[0], dc = E.clues(L4.wall, L4.open, dk);
		await t.click(cell(dk));
		A(await t.ev(() => /Crystal/.test(document.getElementById('dv-layer').textContent)) && await t.ev((s, n) => { const e = document.querySelector(s + ' .n-sum'); return !!e && +e.textContent === n; }, cell(dk), dc.gas + dc.ore), 'Crystal Deep: an open tile shows a single number', dc);

		const old = E.create('ui-old', 1);
		await open(old);
		while (old.phase === 'play') { const at = all(old, (c, i) => isOre(c) && old.open[i] === '0')[0]; E.act(old, { t: 'dig', at }); await t.click(cell(at)); if ((await ups(t)) !== null) break; }
		const vo = await view(t);
		A(vo.phase === 'shop' && old.phase === 'shop' && vo.score === old.score && vo.coins === old.coins, 'a run begun under the first rules goes on under them: its level ends at the target, with no Go up', [vo.phase, vo.score, old.score]);
		A(!t.errors.length, 'layers: no page errors', t.errors);
		await t.close();
	}
	// ================= the bosses: each says what it does, and shows it on its wall =================
	{
		const t = await openGame(browser, PORT, 'deepvein');
		await t.ready();
		const open = async (S) => { await t.ev((run) => localStorage.setItem('magepunk_deepvein_v1', JSON.stringify({ v: 1, ts: Date.now(), run })), E.serialize(S)); await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready(); await t.click('.b-continue'); await waitFor(() => t.has('.dv-wall, .b-next'), 3000); };
		/** the boss panels in sight: [boss, ahead of its wall?, their text] */
		const seen = () => t.ev(() => [...document.querySelectorAll('.dv-boss')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map((e) => [e.dataset.boss, e.classList.contains('is-ahead'), e.textContent]));
		const stands = async () => { const b = await t.ev(() => document.querySelector('.dv-boss.is-now .dv-boss-st')?.textContent.trim() || ''); return b; };
		const toasted = () => t.ev(() => [...document.querySelectorAll('.sr-toast')].map((e) => e.textContent).join('|'));
		const tile = (i) => t.ev((s) => { const e = document.querySelector(s); return { cls: e.className, says: e.getAttribute('aria-label'), ask: !!e.querySelector('.n-ask'), far: e.querySelector('.n-far')?.textContent ?? null, ore: e.querySelector('.n-ore')?.textContent ?? null }; }, cell(i));
		const shut = (S, f) => cov(S, f), run = (id) => bossRun(E, id).S;
		const digs = (S, n, f) => { for (let k = 0; k < n && S.phase === 'play'; k++) E.act(S, { t: 'dig', at: shut(S, f)[0] }); return S; };

		// every boss: its name and its rule, once, on every screen, and nothing sticks out
		const wrong = [];
		const runs = Object.keys(E.BOSSES).map((id) => [id, run(id)]);
		for (const [name, vp] of [['upright', PORTRAIT], ['sideways', LANDSCAPE], ['desktop', { width: 1280, height: 800 }]]) {
			await t.page.setViewport(vp);
			for (const [id, S] of runs) {
				await open(S);
				const l = await seen(), over = await t.ev(() => document.documentElement.scrollWidth - innerWidth);
				if (l.length !== 1 || l[0][0] !== id || l[0][1] || !l[0][2].includes(E.BOSSES[id].name) || !l[0][2].includes(E.BOSSES[id].text) || over > 0) wrong.push([id, name, l, over]);
			}
		}
		A(!wrong.length, 'each boss’s wall says its name and its rule, once, on a desktop and a phone held either way', wrong.slice(0, 3));

		// it is seen coming: on the level before it, and in the shop
		const first = E.create('ui-ahead'), who = E.bossFor('ui-ahead', 2);
		await open(first);
		let l = await seen();
		A(l.length === 1 && l[0][0] === who && l[0][1] && l[0][2].includes('The boss of level 2.') && l[0][2].includes(E.BOSSES[who].text), 'the first level of a layer tells of the boss at its end', l);
		await toShop(t);
		l = await seen();
		A((await view(t)).phase === 'shop' && l.length === 1 && l[0][0] === who && l[0][1], 'and so does the shop before it', l);

		// the Narrow Seam
		let S = run('seam');
		await open(S);
		const reachable = (i) => E.NEAR[i].some((j) => S.open[j] === '1' && S.wall[j] !== '#'), out = shut(S, (c, i) => !reachable(i)), near = shut(S, (c, i) => reachable(i) && c !== '*')[0];
		A(await t.ev((o) => document.querySelectorAll('.is-far').length === o.length && o.every((i) => document.querySelector(`.b-cell[data-i="${i}"]`).classList.contains('is-far')), out) && /, out of reach$/.test((await tile(out[0])).says), 'the Narrow Seam: what is out of reach is dark, and says so', out.length);
		let n = (await view(t)).n; await t.click(cell(out[0]));
		A((await view(t)).n === n && /only dig tiles that touch an open one/.test(await toasted()), 'a click out of reach digs nothing and says why', await toasted());
		await t.click(cell(near));
		A((await view(t)).n === n + 1, 'one beside an open tile is dug');

		// the Company Store
		S = run('store'); await open(S);
		const a0 = await stands(), rock = shut(S, (c) => c !== '*');
		await t.click(cell(rock[0]));
		const v1 = await view(t);
		await G(t, (g) => { g.S.coins = 0; g.refresh(); });
		const a1 = await stands();
		A(a0 === 'The next dig costs 1 coin' && a1 === 'No coins: a dig costs 2 digs' && v1.coins === S.coins - 1 && v1.digs === S.digs - 1, 'the Company Store: a dig takes a coin, and the panel says what the next one costs', [a0, a1, v1.coins, v1.digs]);

		// Fool's Gold
		S = run('fools'); await open(S);
		const f0 = shut(S, (c) => c === 'f')[0], s0 = await stands();
		await t.click(cell(f0));
		const f1 = await tile(f0), s1 = await stands();
		A(/fool’s gold/.test(f1.says) && parseInt(s0) === parseInt(s1) + 1 && (await view(t)).score === S.score, 'Fool’s Gold: one dug is named, worth nothing, and the panel counts what is left', [f1.says, s0, s1]);

		// the Flood
		S = digs(run('flood'), 3, (c) => c === '.' ); const low = [...Array(E.W).keys()].map((x) => (E.H - 1) * E.W + x), dry = low.filter((i) => S.open[i] === '0');
		await open(S);
		const turn = await stands(), tinted = await t.ev((o) => o.every((i) => document.querySelector(`.b-cell[data-i="${i}"]`).classList.contains('is-next')) && document.querySelectorAll('.is-next').length === o.length, dry);
		await t.click(cell(shut(S, (c, i) => c === '.' && !low.includes(i))[0]));
		const wet = await tile(dry[0]);
		A(dry.length && turn === 'The next dig brings the water up' && tinted && /is-lost/.test(wet.cls) && /: under water/.test(wet.says) && await stands() === 'The water rises in 4 digs', 'the Flood: the row it takes next is tinted, then it is under water', [S.dug, turn, tinted, wet.says, await stands()]);

		// the Cave-In
		S = run('cavein'); await open(S);
		const empty = shut(S, (c, i) => c === '.' && E.NEAR[i].some((j) => S.open[j] === '0') && (E.clues(S.wall, S.open, i).gas + E.clues(S.wall, S.open, i).ore) > 0)[0];
		await t.click(cell(empty));
		const fell = await t.ev(() => [...document.querySelectorAll('.is-lost')].map((e) => [+e.dataset.i, e.getAttribute('aria-label')]));
		A(fell.length === 1 && E.NEAR[empty].includes(fell[0][0]) && /: buried/.test(fell[0][1]), 'the Cave-In: an empty dig buries a tile beside it', [empty, fell]);

		// the Blackout
		S = digs(run('blackout'), 6, (c) => isOre(c)); await open(S);
		const marks = await t.ev(() => [document.querySelectorAll('.n-ask').length, document.querySelectorAll('.n-gas, .n-sum').length]);
		A(marks[0] >= 1, 'the Blackout: a number that has gone dark is a question mark', marks);

		// the Fault Line: a bar for each side, and up only with both
		S = run('fault'); const need = E.halfTarget(S);
		for (let at = 0; S.halves[0] < need && at >= 0 && S.phase === 'play';) { at = shut(S, (c, i) => isOre(c) && i % E.W < 4)[0] ?? -1; if (at >= 0) E.act(S, { t: 'dig', at }); }
		await open(S);
		const bars = await t.ev(() => [...document.querySelectorAll('#dv-halves > div')].map((e) => e.textContent));
		await t.key('context');
		A(S.halves[0] >= need && S.phase === 'play' && !S.reached && bars.length === 2 && /^Left/.test(bars[0]) && bars[0].includes(E.fmt(S.halves[0])) && /^Right/.test(bars[1]) && await t.has('.dv-wall.is-fault') && (await view(t)).level === S.level, 'the Fault Line: a bar for each half, and one half is not enough to go up', [S.halves, need, S.phase, bars]);

		// the Creeping Gas and the Sleeper count
		S = digs(run('creep'), 3, (c) => isOre(c)); await open(S);
		A(await stands() === 'Gas moves after the next dig', 'the Creeping Gas: the panel says when the gas moves', await stands());
		S = digs(run('sleeper'), 4, (c) => isOre(c)); await open(S);
		const noisy = await stands();
		await t.click(cell(shut(S, (c) => isOre(c))[0]));
		const woke = await t.ev(() => [...document.querySelectorAll('.is-lost')].map((e) => e.getAttribute('aria-label')));
		A(noisy === 'Noise 4 of 5' && woke.length && woke.every((x) => /: buried/.test(x)) && await stands() === 'Noise 0 of 5', 'the Sleeper: the fifth noise wakes it, a row is buried, and it sleeps again', [noisy, woke.length, await stands()]);

		// the Long Dark
		S = run('longdark'); const both = shut(S, (c, i) => c === '.' && E.clues(S.wall, S.open, i).ore > 0 && E.clues(S.wall, S.open, i).gas > 0)[0];
		await open(S); await t.click(cell(both));
		A((await tile(both)).ore === '+', 'the Long Dark: of ore a tile only says there is some', await tile(both));

		// the Heart of the Mountain
		S = run('heart'); const hrt = S.wall.indexOf('H');
		await open(S);
		const h0 = await stands(), steps = await t.ev(() => [...document.querySelectorAll('.n-far')].map((e) => +e.textContent));
		await t.click(cell(hrt));
		A(h0 === 'The Heart is still hidden' && steps.length && steps.every((x) => x >= 1) && /: the Heart/.test((await tile(hrt)).says) && await stands() === 'The Heart is found' && !(await t.has('.n-far')), 'the Heart: every open tile counts the steps to it until it is found', [h0, steps.slice(0, 5), await stands()]);

		// beating one pays more, and it says so
		S = run('store'); while (!S.reached && S.phase === 'play') E.act(S, { t: 'dig', at: nextDig(E, S) });
		await open(S);
		const pays = await t.ev(() => document.body.textContent.match(/Going up pays[^.]*/)?.[0]);
		A(S.phase === 'play' && pays && pays.includes(E.BOSS_PAY + ' for the boss'), 'what going up pays names the boss’s coins', [S.phase, pays]);

		// a run lost to one says what was missing
		S = run('fault'); while (S.phase === 'play') { const at = shut(S, (c, i) => c === '.' || (isOre(c) && i % E.W < 4))[0]; if (at == null || S.digs === 1) break; E.act(S, { t: 'dig', at }); }
		if (S.phase === 'play') { await open(S); await G(t, (g) => { g.S.belt = []; }); await t.click(cell(shut(S, (c) => c === '.')[0])); await waitFor(() => t.has('.sr-over'), 3000); }
		A(await t.ev(() => /on each side; you reached/.test(document.querySelector('.sr-over')?.textContent || '')), 'a run lost on the Fault Line tells of both sides', [S.phase, S.digs]);
		A(!t.errors.length, 'bosses: no page errors', t.errors);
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
