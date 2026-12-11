// bubblebop_ui_test.mjs — BUBBLEBOP in a real browser, as a GUEST (every account call refused): the menu, the board,
// a path DRAWN and popped, the Magnet, the Bomb, the blind beaten and the shop, played five ways: with the MOUSE on a
// desktop, by TOUCH on a phone held upright and on its side, with the KEYBOARD only and with a CONTROLLER only (a
// whole blind each, drawing every path with that control alone). Then a lost run: no stars for a guest, its replay
// kept, and a reload resuming a run where it stood.
//   node overworld/tests/bubblebop_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
import * as E from '../../bubblebop/js/solo.js';
import { step } from './bubblebop_lib.mjs';

const PORT = 9866;
const T = counter(), A = T.A;
const server = await guestServer(PORT);
const browser = await launch();
const G = (t, fn, ...args) => t.ev(new Function('args', 'return (' + fn.toString() + ')(window.__bubblebop, ...args)'), args);
const view = (t) => G(t, (g) => { const v = g.view(); return v && { phase: v.phase, level: v.level, score: v.score, hands: v.hands, tools: v.tools, dollars: v.dollars, n: v.n, count: v.board.flat().filter(Boolean).length, deck: v.deck, discard: v.discard, last: v.last, target: v.blind.chips, shop: v.shop, bonus: v.bonus, keys: v.board.map((col) => col.map((c) => (c ? c.key : '.')).join('')).join('|') }; });
const table = (t) => G(t, (g) => ({ path: g.table.path, cursor: g.table.cursor, tool: g.table.tool, hand: g.table.preview && g.table.preview.ok ? g.table.preview.hand : null }));
/** The path the honest bot would pop now (bubblebop_lib step, asked without acting). */
const bestPath = (t) => G(t, (g, src) => { const f = new Function('return (' + src + ')')(); let rec = null; f({ S: { phase: 'play' }, view: () => g.view(), act: (a) => { rec = a; } }, 'best'); return rec && rec.path; }, step.toString());
const xy = (t, c) => G(t, (g, c) => g.table.cellXY(c[0], c[1]), c);
const keysOf = (S) => E.view(S).board.map((col) => col.map((c) => (c ? c.key : '.')).join('')).join('|');

/** Draw a path with the mouse (press on the first bubble, move over each next one, let go). */
async function mouseDrag(t, path) {
	const p0 = await xy(t, path[0]); await t.page.mouse.move(p0[0], p0[1]); await t.page.mouse.down();
	for (const c of path.slice(1)) { const p = await xy(t, c); await t.page.mouse.move(p[0], p[1], { steps: 6 }); }
	await t.page.mouse.up(); await sleep(80);
}
/** Draw a path with a finger. */
async function touchDrag(t, path) {
	const cdp = await t.page.createCDPSession(), pt = async (c) => { const p = await xy(t, c); return [{ x: p[0], y: p[1], id: 1 }]; };
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: await pt(path[0]) });
	for (const c of path.slice(1)) { const a = (await pt(c))[0], steps = 5, last = (await pt(path[path.indexOf(c) - 1]))[0]; for (let i = 1; i <= steps; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: last.x + (a.x - last.x) * i / steps, y: last.y + (a.y - last.y) * i / steps, id: 1 }] }); }
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach(); await sleep(120);
}
async function tapCell(t, c) { const p = await xy(t, c); if (t.vp.hasTouch) await t.page.touchscreen.tap(p[0], p[1]); else await t.page.mouse.click(p[0], p[1]); await sleep(100); }
/**
 * A finger on a control that is already on the screen: a tap where it is, nothing scrolled first. (t.click centres its
 * target in the window before it taps; Chrome drops the click of a tap that comes straight after a scripted scroll that
 * itself follows a finger drag, which no player does. A control that is off the screen still goes through t.click.)
 */
async function press(t, sel) {
	if (!t.vp.hasTouch || !(await t.inView(sel))) return t.click(sel);
	const c = await t.ev((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
	await t.page.touchscreen.tap(c[0], c[1]); await sleep(200); return true;
}
/** Move the key / pad cursor to a cell. */
async function walk(t, how, to) {
	for (let i = 0; i < 20; i++) { const c = (await table(t)).cursor; if (c[0] === to[0] && c[1] === to[1]) return true; await t.press(c[0] < to[0] ? 'right' : c[0] > to[0] ? 'left' : c[1] < to[1] ? 'up' : 'down', how); }
	return false;
}
/** Take each bubble of a path with the cursor and confirm, then pop with secondary. */
async function drawByKeys(t, how, path) { for (const c of path) { await walk(t, how, c); await t.press('confirm', how); } }

try {
	// ================= the mouse, on a desktop =================
	{
		const S = E.create('ui-mouse');
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=ui-mouse');
		A(await t.ready(), 'the page is ready');
		A(await t.has('.b-new') && await t.has('.b-howto') && await t.has('.b-replays') && !(await t.has('.b-continue')) && await t.ev(() => document.getElementById('sr-stars').textContent === '0'), 'the menu: New Run, Replays, How to Play, the star wallet (no Continue yet)');
		A(await t.ev(() => getComputedStyle(document.querySelector('.b-new')).fontFamily.includes('m6x11') && document.body.classList.contains('bal-page')), 'it is drawn with the Balatro kit');
		await t.click('.b-howto');
		A(await t.ev(() => { const x = document.querySelector('.bal-modal').textContent; return /poker hand/.test(x) && /diagonally/.test(x) && /gone for the blind/.test(x) && /Magnet/.test(x) && /Bomb/.test(x) && /8 around it/.test(x); }), 'How to Play explains the path, that popped bubbles are gone for the blind, the Magnet and the Bomb');
		await t.click('.bal-modal .bal-back');
		await t.click('.b-new');
		A(await waitFor(() => t.has('.b-blind'), 3000) && (await view(t)).phase === 'blind' && await t.ev(() => /Small Blind/.test(document.querySelector('.bb-card').textContent)), 'New Run offers the first blind: the Small Blind of ante 1');
		await t.click('.b-blind'); E.act(S, { t: 'blind' });
		A(await waitFor(() => t.has('.bb-board'), 3000) && await t.ev(() => document.querySelectorAll('.b-bubble').length) === 49 && (await view(t)).keys === keysOf(S), 'Play this blind: the board the engine deals for that seed, 49 bubbles');
		A(await t.ev(() => { const w = document.querySelector('.bb-board').getBoundingClientRect(); return w.bottom <= innerHeight && w.right <= innerWidth && w.width > 380 && document.querySelector('.b-bubble').getBoundingClientRect().width >= 50; }) && await t.inView('.b-pop') && await t.inView('.b-bomb'), 'the whole board and its buttons fit the window, the bubbles a good size');
		A(await t.ev(() => { const b = document.querySelector('.b-bubble'); return /of (Spades|Hearts|Clubs|Diamonds), column \d, row \d/.test(b.getAttribute('aria-label')) && /[♠♥♣♦]/.test(b.textContent); }) && await t.ev(() => document.getElementById('bb-target').textContent === '300' && document.getElementById('bb-hands').textContent === '4' && document.getElementById('bb-tools').textContent === '3' && document.getElementById('bb-deck').textContent === '3'), 'each bubble shows its rank and suit (and says them); the panel shows the target 300, 4 hands, 3 tool charges, 3 cards in the draw pile');
		// a path drawn with the mouse: a diagonal, then on; nothing is played by drawing
		await mouseDrag(t, [[1, 1], [2, 2], [3, 2], [4, 3]]);
		let tb = await table(t), v0 = await view(t);
		A(JSON.stringify(tb.path) === '[[1,1],[2,2],[3,2],[4,3]]' && tb.hand && v0.hands === 4 && v0.n === 1 && await t.ev(() => document.querySelectorAll('.bb-cell.is-path').length === 4 && document.querySelectorAll('.bb-cell.is-ring').length > 8 && document.querySelector('.bb-cell.is-end').dataset.n === '4'), 'dragging across 4 bubbles (a diagonal step among them) draws the path, numbered, with its ring lit; nothing is played yet', tb);
		A(await t.ev((hand) => document.querySelector('.bb-say').textContent.includes(hand) && document.querySelector('.b-pop').textContent.includes(hand) && !document.querySelector('.b-pop').disabled, tb.hand), 'the line above the board and the Pop button name the poker hand it makes');
		await mouseDrag(t, [[4, 3], [3, 2]]);
		A(JSON.stringify((await table(t)).path) === '[[1,1],[2,2],[3,2]]', 'dragging back from the end onto the bubble before takes the last one off');
		await t.click('.b-undo');
		A((await table(t)).path.length === 2, 'Undo takes one more off');
		await tapCell(t, [2, 3]);
		A(JSON.stringify((await table(t)).path) === '[[1,1],[2,2],[2,3]]', 'a click on a bubble touching the end adds it');
		await tapCell(t, [6, 6]);
		A(JSON.stringify((await table(t)).path) === '[[6,6]]', 'a click somewhere else starts a new path there');
		await mouseDrag(t, [[6, 6], [5, 5], [4, 4], [3, 3], [2, 2], [1, 1]]);
		A((await table(t)).path.length === 5, 'a path stops at 5 bubbles');
		const p5 = (await table(t)).path, r5 = E.act(S, { t: 'pop', path: p5 });
		await t.click('.b-pop');
		let v = await view(t);
		A(r5.ok && v.n === 2 && v.hands === 3 && v.score === E.view(S).score && v.score > 0 && v.keys === keysOf(S) && v.count === 47 && v.deck === 0 && v.discard === 5 && (await table(t)).path.length === 0, 'Pop plays it: the engine\'s score, a hand used; 5 bubbles are gone, the 3 spare cards dropped in, and 2 cells stay empty', [v.score, v.count]);
		A(await t.ev(() => document.querySelectorAll('.bb-cell.is-empty').length === 2 && document.getElementById('bb-count').textContent === '47' && document.getElementById('bb-gone').textContent === '5'), 'the board shows the 2 gaps; the panel counts 47 on the board and 5 popped');
		// a tap on the last bubble of a path pops it
		const bp = await bestPath(t);
		for (const c of bp.slice(0, 2)) await tapCell(t, c);
		const two = (await table(t)).path; E.act(S, { t: 'pop', path: two });
		await tapCell(t, two[two.length - 1]);
		v = await view(t);
		A(two.length === 2 && v.n === 3 && v.score === E.view(S).score && v.keys === keysOf(S), 'a click on the last bubble of the path pops the chain');
		// the Magnet and the Bomb
		await t.click('.b-magnet');
		A((await table(t)).tool === 'magnet' && await t.ev(() => /Magnet: pick two/.test(document.querySelector('.bb-say').textContent) && document.querySelector('.b-magnet').getAttribute('aria-pressed') === 'true'), 'Magnet: the button is on and the line says what to do');
		await tapCell(t, [0, 0]); await tapCell(t, [1, 1]); E.act(S, { t: 'magnet', a: [0, 0], b: [1, 1] });
		v = await view(t);
		A(v.keys === keysOf(S) && v.tools === 2 && v.hands === E.view(S).hands && (await table(t)).tool === '', 'two bubbles that touch are swapped for a tool charge, and the tool is put away');
		await t.click('.b-bomb'); await tapCell(t, [1, 1]); E.act(S, { t: 'bomb', at: [1, 1] });
		v = await view(t);
		A(v.keys === keysOf(S) && v.tools === 1 && v.count === E.view(S).board.flat().filter(Boolean).length && v.discard === E.view(S).discard, 'Bomb: the bubble clicked and the 8 around it are gone for a tool charge (the board is the engine\'s)', [v.count, v.discard]);
		A(t.errors.length === 0, 'no page errors', t.errors.slice(0, 3));
		await t.close();
	}

	// ================= a whole blind, and the shop: keyboard only, controller only =================
	for (const how of ['key', 'pad']) {
		const tag = how === 'key' ? 'keyboard only' : 'controller only', seed = 'ui-' + how;
		const S = E.create(seed);
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=' + seed, { pad: how === 'pad' });
		await t.ready();
		await t.press('confirm', how);
		A(await waitFor(() => t.has('.b-blind'), 3000), `${tag}: confirm on the menu starts a run`);
		await t.press('confirm', how); E.act(S, { t: 'blind' });
		A(await waitFor(() => t.has('.bb-board'), 3000) && (await view(t)).keys === keysOf(S), `${tag}: confirm takes the blind`);
		await t.press('right', how); await t.press('up', how);
		A(JSON.stringify((await table(t)).cursor) === '[4,4]' && await t.ev(() => !!document.querySelector('.bb-cell.is-cursor')), `${tag}: the arrows move a cursor over the board`);
		// a path of 3, one taken back, then a tool cycled and put away
		await drawByKeys(t, how, [[4, 4], [5, 5], [5, 6]]);
		A(JSON.stringify((await table(t)).path) === '[[4,4],[5,5],[5,6]]', `${tag}: confirm takes the bubble under the cursor (the second one diagonally)`);
		await t.press('cancel', how);
		A(JSON.stringify((await table(t)).path) === '[[4,4],[5,5]]', `${tag}: cancel takes the last one off`);
		await t.press('context', how);
		A((await table(t)).tool === 'magnet', `${tag}: context switches to the Magnet`);
		await walk(t, how, [0, 6]); await t.press('confirm', how); await walk(t, how, [1, 5]); await t.press('confirm', how); E.act(S, { t: 'magnet', a: [0, 6], b: [1, 5] });
		A((await view(t)).keys === keysOf(S) && (await view(t)).tools === 2, `${tag}: two confirms swap two touching bubbles`);
		await t.press('context', how); await t.press('context', how);
		A((await table(t)).tool === 'bomb', `${tag}: context again goes on to the Bomb`);
		await walk(t, how, [5, 1]); await t.press('confirm', how); E.act(S, { t: 'bomb', at: [5, 1] });
		A((await view(t)).keys === keysOf(S) && (await view(t)).tools === 1, `${tag}: confirm drops the Bomb on the cursor`);
		// the blind, beaten by paths drawn with this control alone
		let pops = 0;
		for (let i = 0; i < 6 && (await view(t)).phase === 'play'; i++) {
			const path = await bestPath(t); await drawByKeys(t, how, path);
			const hand = (await table(t)).hand; await t.press('secondary', how); E.act(S, { t: 'pop', path }); pops++;
			if (!hand) break;
		}
		let v = await view(t);
		A(pops >= 1 && v.phase === 'eval' && v.score === E.view(S).score && v.score >= 300 && await t.has('.b-cash'), `${tag}: the blind is beaten by chains drawn with it alone (${pops} of them): ${v.score} of 300`, [v.phase, v.score]);
		await t.press('confirm', how); E.act(S, { t: 'cash' });
		v = await view(t);
		A(v.phase === 'shop' && v.dollars === E.view(S).dollars && await t.ev(() => document.querySelectorAll('.b-offer').length === 5 && !!document.querySelector('.b-next')), `${tag}: confirm cashes out; the shop shows 3 level-ups, a hand and a tool charge`);
		// the focus ring walks the shop: buy the first offer, then Next blind
		const d0 = v.dollars;
		for (let i = 0; i < 8 && !(await t.ev(() => { const f = document.querySelector('.is-focus'); return !!f && f.classList.contains('b-offer') && f.dataset.i === '0'; })); i++) await t.press('up', how);
		await t.press('confirm', how); E.act(S, { t: 'buy', i: 0 });
		v = await view(t);
		A(v.dollars === d0 - E.view(S).shop[0].price && v.shop[0].sold && v.dollars === E.view(S).dollars, `${tag}: the focus ring reaches an offer and confirm buys it (a hand level-up, $3)`, [d0, v.dollars]);
		for (let i = 0; i < 8 && !(await t.ev(() => { const f = document.querySelector('.is-focus'); return !!f && f.classList.contains('b-next'); })); i++) await t.press('down', how);
		await t.press('confirm', how); E.act(S, { t: 'next' });
		A(await waitFor(async () => (await view(t)).phase === 'blind', 3000) && await t.ev(() => /Big Blind/.test(document.querySelector('.bb-card').textContent)), `${tag}: Next blind: the Big Blind is on offer`);
		await t.press('menu', how);
		A(await waitFor(() => t.has('.bal-modal'), 2000), `${tag}: menu opens the pause menu`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}

	// ================= touch: a phone held upright, and on its side =================
	for (const [name, vp] of [['phone upright', PORTRAIT], ['phone on its side', LANDSCAPE]]) {
		const seed = 'ui-touch-' + vp.width, S = E.create(seed);
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=' + seed, { vp });
		await t.ready();
		await t.click('.b-new'); await t.click('.b-blind'); E.act(S, { t: 'blind' });
		A(await waitFor(() => t.has('.bb-board'), 3000) && (await view(t)).keys === keysOf(S), `${name}: a run is started and the blind taken by touch`);
		const fit = await t.ev(() => { const b = document.querySelector('.bb-board').getBoundingClientRect(), c = document.querySelector('.b-bubble').getBoundingClientRect(); return { inW: b.left >= 0 && b.right <= innerWidth + 1, bubble: Math.round(c.width), hscroll: document.documentElement.scrollWidth > innerWidth + 1 }; });
		A(fit.inW && !fit.hscroll && fit.bubble >= (vp.width < 500 ? 40 : 30), `${name}: the board fits across the screen with no sideways scroll; a bubble is ${fit.bubble} px`, fit);
		A(await t.inView('.bb-board') && await t.inView('.b-pop') && await t.inView('.b-undo') && await t.inView('.b-magnet') && await t.inView('.b-bomb'), `${name}: the whole board and the four buttons (Pop, Undo, Magnet, Bomb) are on the screen together`);
		A(await t.ev(() => [...document.querySelectorAll('.bb-acts .bal-btn')].every((b) => b.getBoundingClientRect().height >= 34 && b.getBoundingClientRect().width >= 60)), `${name}: every button is big enough to press`);
		// a path drawn with a finger, a diagonal in it: the bubbles beside the line are not taken
		await touchDrag(t, [[2, 2], [3, 3], [4, 4], [4, 5]]);
		A(JSON.stringify((await table(t)).path) === '[[2,2],[3,3],[4,4],[4,5]]' && (await view(t)).n === 1, `${name}: a finger dragged along a diagonal and up takes exactly those 4 bubbles (not the ones beside the line), and plays nothing`, (await table(t)).path);
		await touchDrag(t, [[4, 5], [4, 4]]);
		A((await table(t)).path.length === 3, `${name}: dragging back takes the last one off`);
		const tp = (await table(t)).path; E.act(S, { t: 'pop', path: tp });
		await press(t, '.b-pop');
		A((await view(t)).keys === keysOf(S) && (await view(t)).hands === 3, `${name}: Pop plays the chain`);
		// tap by tap, then a tap on the last bubble
		const bp = await bestPath(t);
		for (const c of bp) await tapCell(t, c);
		A(JSON.stringify((await table(t)).path) === JSON.stringify(bp), `${name}: tapping bubbles one at a time builds the same path`);
		await tapCell(t, bp[bp.length - 1]); E.act(S, { t: 'pop', path: bp });
		A((await view(t)).keys === keysOf(S) && (await view(t)).score === E.view(S).score, `${name}: a tap on its last bubble pops it`);
		if ((await view(t)).phase === 'play') {
			await press(t, '.b-bomb'); await tapCell(t, [5, 1]); E.act(S, { t: 'bomb', at: [5, 1] });
			A((await view(t)).keys === keysOf(S), `${name}: Bomb, then a tap: that bubble and the ones around it are gone`);
		}
		for (let i = 0; i < 6 && (await view(t)).phase === 'play'; i++) { const path = await bestPath(t); for (const c of path) await tapCell(t, c); await press(t, '.b-pop'); E.act(S, { t: 'pop', path }); }
		A((await view(t)).phase === 'eval' && await t.inView('.b-cash'), `${name}: the blind is beaten by touch; Cash out is on the screen`);
		await press(t, '.b-cash'); E.act(S, { t: 'cash' });
		A((await view(t)).phase === 'shop' && await t.ev(() => [...document.querySelectorAll('.b-offer')].every((b) => b.getBoundingClientRect().height >= 44)), `${name}: the shop's offers are tall enough to tap`);
		await press(t, '.b-offer[data-i="0"]'); await press(t, '.b-next'); E.act(S, { t: 'buy', i: 0 }); E.act(S, { t: 'next' });
		A((await view(t)).phase === 'blind' && (await view(t)).dollars === E.view(S).dollars, `${name}: an offer bought and Next blind, by touch`);
		A(t.errors.length === 0, `${name}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}

	// ================= face-down bubbles (The House), on a phone =================
	{
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=tune-0', { vp: PORTRAIT });
		await t.ready(); await t.click('.b-new');
		// (the test puts The House at the end of ante 1, then plays there honestly)
		await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'); Eng._G().GAME.round_resets.blind_choices.Boss = 'bl_house'; });
		for (let i = 0; i < 60; i++) { const ph = await G(t, (g) => g.S.phase), lv = await G(t, (g) => g.S.level); if (ph === 'blind' && lv === 3) break; if (ph === 'shop') await G(t, (g) => { g.act({ t: 'next' }); }); else await G(t, step, 'best'); }
		await G(t, (g) => { g.act({ t: 'blind' }); });
		A(await waitFor(() => t.ev(() => document.querySelectorAll('.bb-cell.is-down').length === 49), 4000) && await t.ev(() => /The House/.test(document.querySelector('.bb-blind').textContent)), 'The House: the 49 bubbles of its first board are drawn face-down');
		A(await t.ev(() => [...document.querySelectorAll('.bb-cell.is-down')].every((b) => b.textContent === '?' && /^face-down bubble, column \d, row \d$/.test(b.getAttribute('aria-label')) && !b.dataset.key && +b.dataset.id < 0) && !/[♠♥♣♦]/.test(document.querySelector('.bb-board').textContent)), 'a face-down bubble shows a ? and says only where it is: no rank or suit is anywhere in the board');
		await touchDrag(t, [[1, 1], [2, 2], [3, 2]]);
		A((await table(t)).path.length === 3 && await t.ev(() => /\?\?\?\?\?/.test(document.querySelector('.bb-say').textContent) && !document.querySelector('.b-pop').disabled), 'a finger can draw a path through them; the line above the board says ????? for its hand');
		await press(t, '.b-pop');
		const v = await view(t);
		A(v.last && v.last.hand && v.last.n === 3 && await t.ev(() => document.querySelectorAll('.bb-cell.is-down').length === 46 && document.querySelectorAll('.b-bubble:not(.is-down)').length === 3), 'popped, the chain is scored as the hand it was (' + (v.last && v.last.hand) + '); the 3 bubbles that drop in are face up', v.last);
		A(t.errors.length === 0, 'no page errors', t.errors.slice(0, 3));
		await t.close();
	}

	// ================= jokers: bought in the shop, read, moved and sold, with each control =================
	for (const how of ['mouse', 'key', 'pad', 'touch']) {
		const tag = { mouse: 'mouse', key: 'keyboard only', pad: 'controller only', touch: 'touch (a phone)' }[how] + ': jokers';
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=shop-1', { pad: how === 'pad', vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		for (let i = 0; i < 30 && (await G(t, step, 'best')) !== 'shop'; i++) { /* the Small Blind */ }
		// (money for the test: the shop is what is being tried, not the earning of it)
		await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'); Eng._G().GAME.dollars = 40; window.__bubblebop.refresh(); });
		let v = await G(t, (g) => g.view());
		A(v.phase === 'shop' && v.shopJokers.length === 2 && await t.ev(() => document.querySelectorAll('.b-joker').length === 2 && [...document.querySelectorAll('.b-joker')].every((b) => !b.disabled && b.querySelector('small').textContent.length > 8 && /\$\d/.test(b.textContent)) && !!document.querySelector('.b-reroll')), `${tag}: the shop shows 2 jokers, each with what it does and its price, and a reroll`, v.shopJokers);
		const first = v.shopJokers[0];
		const focusOn = async (sel) => { for (let i = 0; i < 12; i++) { if (await t.ev((s) => { const f = document.querySelector('.is-focus'); return !!f && f.matches(s); }, sel)) return true; await t.press('down', how); } for (let i = 0; i < 12; i++) { if (await t.ev((s) => { const f = document.querySelector('.is-focus'); return !!f && f.matches(s); }, sel)) return true; await t.press('up', how); } return false; };
		const go = async (sel) => { if (how === 'mouse') return t.click(sel); if (how === 'touch') return press(t, sel); await focusOn(sel); await t.press('confirm', how); };
		await go('.b-joker[data-i="0"]');
		v = await G(t, (g) => g.view());
		A(v.jokers.length === 1 && v.jokers[0].key === first.key && v.dollars === 40 - first.cost && await t.ev((n) => document.querySelectorAll('.b-myjoker').length === 1 && document.querySelector('.b-myjoker').textContent === n, first.name), `${tag}: a joker is bought (${first.name}, $${first.cost}); it is on the strip over the board`, [v.jokers, v.dollars]);
		const d0 = v.dollars, r0 = v.reroll;
		await go('.b-reroll');
		v = await G(t, (g) => g.view());
		A(v.dollars === d0 - r0 && v.shopJokers.length === 2 && v.reroll > r0, `${tag}: Reroll puts 2 new jokers in the shop for $${r0}; the next one costs more`, [v.dollars, v.reroll]);
		await go('.b-joker[data-i="0"]');
		v = await G(t, (g) => g.view());
		A(v.jokers.length === 2, `${tag}: a second joker is bought`, v.jokers.map((j) => j.name));
		const names = v.jokers.map((j) => j.name);
		// the dialog: read, move, sell
		if (how === 'mouse') await t.click('.b-myjoker[data-i="1"]'); else if (how === 'touch') await press(t, '.b-jokers'); else await t.press('prev', how);
		A(await waitFor(() => t.has('.bb-jmodal'), 2000) && await t.ev((names) => { const rows = [...document.querySelectorAll('.bb-jrow')]; return rows.length === 2 && rows.every((r, i) => r.querySelector('b').textContent === (i + 1) + '. ' + names[i] && r.querySelector('small').textContent.length > 8 && /^Sell \$\d+$/.test(r.querySelector('.b-sell').textContent)); }, names), `${tag}: the Jokers dialog lists both in order, with what each does and what it sells for`);
		await go('.bb-jrow:nth-of-type(1) .b-jright');
		v = await G(t, (g) => g.view());
		A(v.jokers.map((j) => j.name).join() === [names[1], names[0]].join() && await t.has('.bb-jmodal'), `${tag}: ▶ moves the first joker to the right (jokers act left to right); the dialog stays open`, v.jokers.map((j) => j.name));
		const sold = v.jokers[0], d1 = v.dollars;
		await go('.b-sell[data-i="0"]');
		v = await G(t, (g) => g.view());
		A(v.jokers.length === 1 && v.jokers[0].name === names[0] && v.dollars === d1 + sold.sell, `${tag}: Sell gives its sell price ($${sold.sell}) and the joker is gone`, [v.jokers.map((j) => j.name), v.dollars]);
		if (how === 'mouse' || how === 'touch') await go('.bb-jmodal .bal-back'); else await t.press('cancel', how);
		A(!(await t.has('.bb-jmodal')) && await t.ev(() => document.querySelectorAll('.b-myjoker').length === 1), `${tag}: the dialog closes; the strip shows the one joker left`);
		// the joker is at work in the next blind, and the dialog opens there too
		await G(t, (g) => { g.act({ t: 'next' }); g.act({ t: 'blind' }); });
		if (how === 'key' || how === 'pad') { await t.press('prev', how); A(await waitFor(() => t.has('.bb-jmodal'), 2000), `${tag}: during a blind, the Jokers button of the keys or pad opens the dialog over the board`); await t.press('cancel', how); }
		A(await t.inView('.bb-jokers') && await t.inView('.bb-board') && await t.inView('.b-pop'), `${tag}: in a blind the joker strip, the whole board and the buttons are on the screen together`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}

	// ================= a chain longer than 5 (Juggler), drawn with the mouse, a finger and the keys =================
	for (const how of ['mouse', 'touch', 'key']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)', key: 'keyboard only' }[how] + ': a long chain';
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=long-ui', { vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		await G(t, (g) => { g.act({ t: 'blind' }); });
		// (the test hands the run a Juggler: +1 chain length)
		await t.ev(async () => { const C = await import('/micatro/js/engine/core.js'); C.add_joker('j_juggler'); C.E_MANAGER.flush(); window.__bubblebop.refresh(); });
		A((await G(t, (g) => g.view().chainMax)) === 6 && await t.ev(() => /1 to 6 bubbles/.test(document.querySelector('.bb-say').textContent) && document.querySelector('.b-myjoker').textContent === 'Juggler'), `${tag}: with Juggler held the line over the board says a path is 1 to 6 bubbles`);
		const P = [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1]];
		if (how === 'mouse') await mouseDrag(t, P); else if (how === 'touch') await touchDrag(t, P); else await drawByKeys(t, how, P);
		const tb = await table(t), pv = await G(t, (g) => g.table.preview);
		A(tb.path.length === 6 && pv.spare.length === 1 && await t.ev(() => document.querySelectorAll('.bb-cell.is-path').length === 6 && document.querySelectorAll('.bb-cell.is-spare').length === 1 && /best 5 of 6/.test(document.querySelector('.bb-say').textContent)), `${tag}: a path of 6 is drawn (the 7th bubble is not taken); the line says "best 5 of 6" and the spare bubble is greyed`, [tb.path.length, pv.spare]);
		if (how === 'key') await t.press('secondary', how); else await press(t, '.b-pop');
		const v = await view(t);
		A(v.last && v.last.n === 6 && v.discard === 6 && v.hands === 3 && v.last.hand === pv.hand, `${tag}: popped, all 6 are gone and the hand scored is the best five's (${pv.hand})`, v.last);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}

	// ================= Shortcut's jump (by click, by tap, by the keys), and a Stone bubble =================
	for (const how of ['mouse', 'touch', 'key']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)', key: 'keyboard only' }[how] + ': Shortcut';
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=jump-ui', { vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		await G(t, (g) => { g.act({ t: 'blind' }); });
		const take = async (c) => { if (how === 'key') { await walk(t, how, c); await t.press('confirm', how); } else await tapCell(t, c); };
		await take([1, 3]); await take([3, 3]);
		A(JSON.stringify((await table(t)).path) === '[[3,3]]', `${tag}: without it, picking the bubble 2 away starts a new path`);
		await t.ev(async () => { const C = await import('/micatro/js/engine/core.js'); C.add_joker('j_shortcut'); C.E_MANAGER.flush(); window.__bubblebop.refresh(); });
		await G(t, (g) => g.table.setPath([]));   // (a clean start: from [3,3] the next pick would itself be a jump)
		await take([1, 1]); await take([3, 1]); await take([4, 2]);
		A(JSON.stringify((await table(t)).path) === '[[1,1],[3,1],[4,2]]' && await t.ev(() => document.querySelectorAll('.bb-cell.is-path').length === 3 && document.querySelector('.bb-cell[data-x="2"][data-y="1"]').classList.contains('is-ring')), `${tag}: with Shortcut held, the bubble 2 away in a straight line is added to the path (a jump); the bubble jumped over is in the ring`, (await table(t)).path);
		await take([6, 2]);
		A(JSON.stringify((await table(t)).path) === '[[6,2]]', `${tag}: a second jump in the same path is not taken (it starts a new path)`);
		await take([1, 1]); await take([3, 1]);
		if (how === 'key') await t.press('secondary', how); else await press(t, '.b-pop');
		const v = await view(t);
		A(v.last && v.last.n === 2 && v.discard === 2, `${tag}: a chain with a jump pops`, v.last);
		if (how !== 'key') {
			// a Stone bubble and a sealed one, as the page draws them
			await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'); const R = Eng._R(), a = R.byId.get(R.board[0][0]), b = R.byId.get(R.board[1][0]), C = await import('/micatro/js/engine/core.js'); a.set_ability(C.P_CENTERS.m_stone); b.set_seal('Red', true); window.__bubblebop.refresh(); });
			A(await t.ev(() => { const s = document.querySelector('.bb-cell[data-x="0"][data-y="0"]'), r = document.querySelector('.bb-cell[data-x="1"][data-y="0"]'); return s.classList.contains('is-stone') && s.textContent === 'Stone' && /^Stone bubble, column 1, row 1$/.test(s.getAttribute('aria-label')) && !!r.querySelector('.bb-seal.seal-red') && /\(Red Seal\), column 2, row 1$/.test(r.getAttribute('aria-label')); }), `${tag}: a Stone bubble shows no rank or suit and says "Stone"; a sealed bubble shows its seal as a dot and says it`);
		}
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}

	// ================= a run that ends; a guest's stars; its replay; a reload =================
	{
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=ui-end');
		await t.ready(); await t.click('.b-new');
		await G(t, (g) => { g.act({ t: 'blind' }); });
		for (let i = 0; i < 12 && (await G(t, step, 'best')) === 'play'; i++) { /* the Small Blind */ }
		await G(t, (g) => { g.act({ t: 'next' }); g.act({ t: 'blind' }); g.act({ t: 'pop', path: [[0, 0]] }); });
		const mid = await view(t);
		A(mid.phase === 'play' && mid.level === 2 && mid.hands === 3, 'a run on its second blind, one hand played');
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(await t.has('.b-continue'), 'after a reload the menu offers Continue');
		await t.click('.b-continue');
		const back = await view(t);
		A(JSON.stringify(back) === JSON.stringify(mid), 'Continue resumes the run exactly where it stood: the same board, score, hands and tool charges');
		for (let i = 0; i < 12 && (await G(t, step, 'worst')) === 'play'; i++) { /* out of hands */ }
		A(await waitFor(() => t.has('.sr-over'), 4000) && (await view(t)).phase === 'lost' && await t.ev(() => /Run over/.test(document.querySelector('.sr-over').textContent) && /Big Blind on ante 1 needed 450/.test(document.querySelector('.sr-over').textContent)), 'the hands run out on the Big Blind: the run is over, and the end screen says what it needed');
		A(await t.ev(() => { const e = document.getElementById('sr-over-stars'); return e.dataset.pay === 'practice' || e.dataset.pay === 'guest'; }) && await G(t, (g) => g.wallet()) === 0, 'a guest is paid no stars for it (stars are earned on the account)');
		A(await t.ev(() => JSON.parse(localStorage.getItem('magepunk_bubblebop_replays_v1')).length) === 1 && await t.has('.b-watch-replay'), 'its replay is kept on the device, and offered');
		A(t.errors.length === 0, 'no page errors', t.errors.slice(0, 3));
		await t.close();
	}
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
