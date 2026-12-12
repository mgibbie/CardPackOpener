// micatro_sell_button_test.mjs — A PICKED JOKER'S SELL BUTTON CAN BE PRESSED, whichever joker of the row it is, on a desktop
// and on a phone. The bug: on a desktop (landscape) the Sell button hung at the joker's right side, under the next joker,
// which is drawn over it; only a sliver showed, a click there picked the next joker, and only the last joker of the row
// could be sold with the mouse. The buttons now hang under the card, as on a phone. Also: the card slots' Use and Sell;
// a click on another joker while one is picked picks that one (sells nothing); the tooltip never covers the buttons.
//   node overworld/tests/micatro_sell_button_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT } from './solo_game_lib.mjs';

const PORT = 9876;
const T = counter(), A = T.A;
const server = await guestServer(PORT);
const browser = await launch();

try {
	for (const [vp, tag] of [[undefined, 'desktop'], [PORTRAIT, 'phone']]) {
		const t = await openGame(browser, PORT, 'micatro', '', { vp });
		const page = t.page;
		// (the main menu up first: on a slow machine it would come up after the run began, over the table, and take the clicks)
		await page.waitForFunction(() => window.__micatro && window.__micatro.newRun && !!document.querySelector('.menu-modal'), { timeout: 60000 });
		await page.evaluate(async () => {
			await window.__micatro.newRun({ seed: 'SELL1', back: 'b_red' });
			const C = await import('/micatro/js/engine/core.js');
			for (const k of ['j_joker', 'j_greedy_joker', 'j_juggler', 'j_banner']) C.add_joker(k);
			for (const k of ['c_pluto', 'c_mercury']) { const c = C.create_card('Planet', C.G.consumeables, null, null, null, null, k); c.add_to_deck(); C.G.consumeables.emplace(c); }
			C.G.E_MANAGER.flush();
			await window.__micatro.selectBlind();
		});
		await page.waitForFunction(() => window.__micatro.idle() && !document.querySelector('.menu-modal'), { timeout: 30000 });
		// (the deal over and every card at rest)
		await waitFor(() => page.evaluate(() => [...window.__micatro.board.sprites.values()].every((sp) => sp.leaving || (Math.abs(sp.T.x - sp.tgt.x) < 0.5 && Math.abs(sp.T.y - sp.tgt.y) < 0.5))), 10000);
		await sleep(300);
		const ids = (area) => page.evaluate(async (area) => { const C = await import('/micatro/js/engine/core.js'); return C.G[area].cards.map((c) => c.sort_id); }, area);
		const center = (id) => page.evaluate((id) => { const r = document.querySelector(`.card[data-id="${id}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id);
		const tap = async (p) => { if (vp) await page.touchscreen.tap(p[0], p[1]); else await page.mouse.click(p[0], p[1]); await sleep(450); };
		/** The picked card's button `sel`: is its middle on the screen, uncovered (no other card, no tooltip over it)? */
		const reach = async (id, sel) => { await waitFor(() => page.evaluate((id, sel) => !!document.querySelector(`.card[data-id="${id}"] .card-btns ${sel}`), id, sel), 2500); await sleep(150); return reachNow(id, sel); };
		const reachNow = (id, sel) => page.evaluate((id, sel) => {
			const b = document.querySelector(`.card[data-id="${id}"] .card-btns ${sel}`); if (!b) return { why: 'no button' };
			const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
			const e = document.elementFromPoint(x, y);
			return { ok: !!e && b.contains(e), at: e && String(e.className).slice(0, 30), x, y, inView: r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth };
		}, id, sel);

		// every joker of the row: picked, its Sell reachable
		const row = await ids('jokers'), bad = [];
		for (const id of row) {
			await tap(await center(id));
			const r = await reach(id, '.sell');
			if (!r.ok || !r.inView) bad.push({ id, ...r });
			await tap(await center(id));   // (let it go)
		}
		A(row.length === 4 && bad.length === 0, `${tag}: each of the 4 jokers, picked, shows its Sell button uncovered and on the screen (the first three were under the next joker on a desktop)`, bad);
		// a click on the next joker while the first is picked picks it, and sells nothing
		await tap(await center(row[0]));
		await tap(await center(row[1]));
		A((await ids('jokers')).length === 4 && await page.evaluate((id) => window.__micatro.board.sel === id, row[1]), `${tag}: with the first joker picked, a click on the second picks the second (nothing sold)`);
		await tap(await center(row[1]));
		// the first joker sold with its own button
		const d0 = await page.evaluate(async () => (await import('/micatro/js/engine/core.js')).G.GAME.dollars);
		await tap(await center(row[0]));
		const r0 = await reach(row[0], '.sell');
		await tap([r0.x, r0.y]);
		await page.waitForFunction(() => window.__micatro.idle(), { timeout: 15000 });
		const after = await ids('jokers'), d1 = await page.evaluate(async () => (await import('/micatro/js/engine/core.js')).G.GAME.dollars);
		A(!after.includes(row[0]) && after.length === 3 && d1 > d0, `${tag}: the first joker of the row is sold with its Sell button`, [after, d0, d1]);
		// the card slots: Use and Sell, both reachable
		const cs = await ids('consumeables'), cbad = [];
		for (const id of cs) {
			await tap(await center(id));
			for (const sel of ['.sell', '.use']) { const r = await reach(id, sel); if (!r.ok || !r.inView) cbad.push({ id, sel, ...r }); }
			await tap(await center(id));
		}
		A(cs.length === 2 && cbad.length === 0, `${tag}: each card of the slots, picked, shows Use and Sell uncovered and on the screen`, cbad);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
