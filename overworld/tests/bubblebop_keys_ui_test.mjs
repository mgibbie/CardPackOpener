// bubblebop_keys_ui_test.mjs — BUBBLEBOP ON MICATRO'S TABLE with the KEYBOARD only and with a CONTROLLER only (Nintendo
// layout, site/input.js). During a blind the keys drive the board's cursor (arrows, confirm takes a bubble, cancel takes
// one off, secondary pops, context picks an item); PREV hands them to Micatro's reticle over the jokers and the cards and
// back. Outside a blind they are Micatro's reticle throughout (ui/pad.js): its shoulder buttons press the screen's two
// main buttons (Select / Skip Blind, Cash Out, Next Round / Reroll), confirm buys or picks, secondary sells, held
// confirm with the arrows moves a joker. A whole blind, the cash-out, the shop (an item, a joker), the jokers moved and
// sold, Next Round, a skipped blind, and the pause menu, with each.
//   node overworld/tests/bubblebop_keys_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame } from './solo_game_lib.mjs';
import * as E from '../../bubblebop/js/solo.js';
import { G, view, table, bestPath, keysOf, idle, walk, drawByKeys, focus, reticleTo, area } from './bubblebop_ui_lib.mjs';

const PORT = 9874;
const PAD_CONFIRM = 1;   // (the right face button: confirm, on the Nintendo layout: solo_game_lib.mjs PAD)
const T = counter(), A = T.A;
const openBB = (b, p, id, q, o = {}) => openGame(b, p, id, q, { ...o, storage: { magepunk_bubblebop_mods_v1: JSON.stringify({ pages: false, mods: [], off: {} }), micatro_sfx: '0', ...(o.storage || {}) } });
const server = await guestServer(PORT);
const browser = await launch();

try {
	for (const how of ['key', 'pad']) {
		const tag = how === 'key' ? 'keyboard only' : 'controller only', seed = 'ui-' + how;
		const S = E.create(seed);
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=' + seed, { pad: how === 'pad' });
		await t.ready();
		await t.press('confirm', how);
		A(await waitFor(() => t.ev(() => !!document.querySelector('.blind-col .b-select')), 3000), `${tag}: confirm on the menu starts a run: Micatro's blind choice`);
		// (a FLAKE on a slow machine, 2026-12-12: the press came the moment the blind choice was drawn, before Micatro's reticle
		// had come to it (ui/pad.js: its focus is null until its next frame), and was lost; and idle() then passed at once, so
		// the board was read with the blind choice still up. A player sees the reticle before pressing: wait for it, and for
		// the blind to be in play.)
		await waitFor(() => t.ev(() => !!(window.__micatroPad && window.__micatroPad.focus)), 10000);
		await t.press('prev', how); E.act(S, { t: 'blind' }); await waitFor(async () => (await view(t)).phase === 'play', 15000); await idle(t);
		A((await view(t)).phase === 'play' && (await view(t)).keys === keysOf(S), `${tag}: the first shoulder button presses Select: the blind is taken`, [(await view(t)).phase]);
		await t.press('right', how); await t.press('up', how);
		A(JSON.stringify((await table(t)).cursor) === '[4,4]' && await t.ev(() => !!document.querySelector('.bb-cell.is-cursor')), `${tag}: the arrows move a cursor over the board`);
		await drawByKeys(t, how, [[4, 4], [5, 5], [5, 6]]);
		A(JSON.stringify((await table(t)).path) === '[[4,4],[5,5],[5,6]]', `${tag}: confirm takes the bubble under the cursor (the second one diagonally)`);
		await t.press('cancel', how);
		A(JSON.stringify((await table(t)).path) === '[[4,4],[5,5]]', `${tag}: cancel takes the last one off`);
		await t.press('context', how); const first = (await table(t)).tool; await t.press('context', how);
		A(first === 'bomb' && (await table(t)).tool === 'magnet', `${tag}: context steps through the items: the Bomb, then the Magnet`);
		await walk(t, how, [0, 6]); await t.press('confirm', how); await walk(t, how, [1, 5]); await t.press('confirm', how); E.act(S, { t: 'magnet', a: [0, 6], b: [1, 5] }); await idle(t);
		A((await view(t)).keys === keysOf(S) && (await view(t)).items === 'bomb2,magnet1', `${tag}: two confirms swap two touching bubbles (a Magnet is used)`);
		await t.press('context', how);
		A((await table(t)).tool === 'bomb', `${tag}: context again: the Bomb`);
		await walk(t, how, [5, 1]); await t.press('confirm', how); E.act(S, { t: 'bomb', at: [5, 1] }); await idle(t);
		A((await view(t)).keys === keysOf(S) && (await view(t)).items === 'bomb1,magnet1', `${tag}: confirm drops the Bomb on the cursor`);
		// PREV: the keys to the reticle, and back
		await G(t, async () => { const C = await import('/micatro/js/engine/core.js'); C.add_joker('j_joker'); C.E_MANAGER.flush(); window.__bubblebop.refresh(); }); await idle(t);
		const jid = (await area(t, 'jokers'))[0];
		await t.press('prev', how); await sleep(200);
		A((await table(t)).padMode && (await focus(t)) && (await focus(t)).card === jid, `${tag}: the first shoulder button hands the keys to Micatro's reticle, on the first joker`, await focus(t));
		await t.press('right', how); await t.press('left', how);
		A(JSON.stringify((await table(t)).cursor) === '[5,1]', `${tag}: meanwhile the arrows move the reticle, not the board's cursor`);
		await t.press('prev', how); await sleep(150);
		A(!(await table(t)).padMode, `${tag}: the shoulder button again: the keys are the board's`);
		// the blind, beaten by paths drawn with this control alone
		let pops = 0;
		for (let i = 0; i < 6 && (await view(t)).phase === 'play'; i++) {
			const path = await bestPath(t); await drawByKeys(t, how, path);
			const hand = (await table(t)).hand; await t.press('secondary', how); pops++; await idle(t);
			if (!hand) break;
		}
		let v = await view(t);
		A(pops >= 1 && v.phase === 'eval' && v.score >= 300 && await waitFor(() => t.has('.b-cashout'), 3000), `${tag}: the blind is beaten by chains drawn with it alone (${pops} of them): ${v.score} of 300`, [v.phase, v.score]);
		await t.press('prev', how); await idle(t);
		v = await view(t);
		A(v.phase === 'shop' && await waitFor(() => t.has('.shop-panel .b-next'), 3000), `${tag}: the first shoulder button cashes out: Micatro's shop`);
		// an item of the inventory's, by the reticle
		const d0 = v.dollars;
		A(await reticleTo(t, how, (f) => /b-offer/.test(f.cls || '') && /\bbb-offer\b/.test(f.cls)), `${tag}: the reticle reaches the shop's items`);
		const offer = await G(t, (g) => g.view().shop);
		const iFocused = await t.ev(() => { const f = window.__micatroPad.focus; return f && f.el ? +f.el.dataset.i : -1; });
		await t.press('confirm', how); await idle(t);
		v = await view(t);
		A(iFocused >= 0 && v.dollars === d0 - offer[iFocused].price, `${tag}: confirm buys the item under the reticle ($${offer[Math.max(0, iFocused)].price})`, [iFocused, d0, v.dollars]);
		// a joker of the shop's, by the reticle: confirm picks it (Buy shows), confirm again buys it
		await G(t, async () => { const Eng = await import('/bubblebop/js/engine.js'); Eng._G().GAME.dollars = 60; window.__bubblebop.refresh(); }); await idle(t);
		const sj = (await area(t, 'shop_jokers'))[0];
		A(await reticleTo(t, how, new Function('f', `return f.card === ${sj};`)), `${tag}: the reticle reaches the shop's first card`);
		const nJ = (await area(t, 'jokers')).length;
		for (let i = 0; i < 3 && (await area(t, 'jokers')).length === nJ; i++) { await t.press('confirm', how); await sleep(250); }
		await idle(t);
		A((await area(t, 'jokers')).length === nJ + 1 && (await area(t, 'jokers')).includes(sj), `${tag}: confirm on it buys it: it joins the jokers row`);
		// the jokers row: hold confirm + an arrow moves a joker; secondary sells
		const row0 = await area(t, 'jokers');
		A(await reticleTo(t, how, new Function('f', `return f.card === ${row0[0]};`)), `${tag}: the reticle reaches the first joker`);
		if (how === 'key') { await t.page.keyboard.down('KeyZ'); await sleep(120); await t.page.keyboard.press('ArrowRight'); await sleep(120); await t.page.keyboard.up('KeyZ'); await sleep(120); }
		else { await t.hold(PAD_CONFIRM, true); await sleep(90); await t.frames(); await t.press('right', how); await t.hold(PAD_CONFIRM, false); await t.frames(); await sleep(140); }
		await idle(t);
		const row1 = await area(t, 'jokers'), vj = await G(t, (g) => g.view().jokers.map((j) => j.key));
		A(row1[0] === row0[1] && row1[1] === row0[0] && vj.length === 2, `${tag}: held confirm and right moves the first joker to the second place (the run's jokers are in that order)`, [row0, row1]);
		const dS = (await view(t)).dollars;
		await reticleTo(t, how, new Function('f', `return f.card === ${row1[1]};`));
		await t.press('secondary', how); await idle(t);
		A((await area(t, 'jokers')).length === 1 && (await view(t)).dollars > dS, `${tag}: secondary sells the joker under the reticle`);
		await t.press('prev', how); await idle(t);
		A((await view(t)).phase === 'blind' && (await view(t)).slot === 'Big' && await waitFor(() => t.ev(() => /Big Blind/.test(document.querySelector('.blind-col.st-select').textContent)), 3000), `${tag}: the first shoulder button presses Next Round: the Big Blind is on offer`);
		await sleep(700);   // (the blind choice slides in: a shoulder button presses a button once it is on the screen, as in Micatro)
		await t.press('next', how); await idle(t);
		A((await G(t, (g) => g.view().passed)) === 1, `${tag}: the second shoulder button skips the Big Blind for its tag`);
		if ((await view(t)).phase === 'pack') { await t.press('next', how); await idle(t); }   // (a tag that opens a pack: its Skip is the second shoulder button too)
		await t.press('menu', how); await sleep(300);
		A(await waitFor(() => t.has('.pause-modal'), 2000) && await t.ev(() => /Run Info/.test(document.querySelector('.pause-modal').textContent) && /Options/.test(document.querySelector('.pause-modal').textContent)), `${tag}: menu opens Micatro's pause menu (Run Info, Deck, Options, Main Menu)`);
		await t.press('menu', how); await sleep(300);
		A(!(await t.has('.pause-modal')), `${tag}: menu again closes it`);
		// during a blind, too
		await t.press('prev', how); await idle(t);
		await t.press('menu', how); await sleep(300);
		A((await view(t)).phase === 'play' && await waitFor(() => t.has('.pause-modal'), 2000), `${tag}: during a blind, menu opens the pause menu (it is not closed by the same press)`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
