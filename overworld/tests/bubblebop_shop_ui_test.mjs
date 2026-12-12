// bubblebop_shop_ui_test.mjs — BUBBLEBOP'S SHOP AND JOKERS ON MICATRO'S TABLE (owner, 2026-12-11: "I couldn't even see my
// jokers. I need to be able to re order them & sell them. I need a whole shop scene just like Micatro not a menu"), with
// the mouse and by touch (the keyboard and a controller: bubblebop_keys_ui_test.mjs). The jokers row over the board, its
// jokers bought from the shop's shelf (a tap: Buy), dragged to a new place, tapped for Sell; Reroll; a chain longer than
// 5 (Juggler) and Shortcut's jump drawn on the board; a Stone bubble and a sealed one drawn as Micatro draws them; the
// inventory's items bought beside the shop; a voucher redeemed; the boss rerolled from Micatro's blind choice.
//   node overworld/tests/bubblebop_shop_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT } from './solo_game_lib.mjs';
import { step } from './bubblebop_lib.mjs';
import { G, view, table, idle, mouseDrag, touchDrag, tapCell, press, tapCard, area, walk, drawByKeys } from './bubblebop_ui_lib.mjs';

const PORT = 9871;
const T = counter(), A = T.A;
const openBB = (b, p, id, q, o = {}) => openGame(b, p, id, q, { ...o, storage: { magepunk_bubblebop_mods_v1: JSON.stringify({ pages: false, mods: [], off: {} }), micatro_sfx: '0', ...(o.storage || {}) } });
const server = await guestServer(PORT);
const browser = await launch();
/** Drag a card of the table from where it is to where another card is (a mouse or a finger). */
async function dragCard(t, id, toId) {
	const a = await G(t, (g, id) => g.table.spriteXY(id), id), b = await G(t, (g, id) => g.table.spriteXY(id), toId);
	if (t.vp.hasTouch) {
		const cdp = await t.page.createCDPSession();
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a[0], y: a[1], id: 1 }] });
		for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a[0] + (b[0] + 30 - a[0]) * i / 12, y: a[1] + (b[1] - a[1]) * i / 12, id: 1 }] }); await sleep(16); }
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach();
	} else { await t.page.mouse.move(a[0], a[1]); await t.page.mouse.down(); await t.page.mouse.move(b[0] + 30, b[1], { steps: 12 }); await t.page.mouse.up(); }
	await sleep(250);
}
const toShop = async (t, dollars) => {
	for (let i = 0; i < 30 && (await G(t, step, 'best')) !== 'shop'; i++) { /* the Small Blind */ }
	await idle(t);
	// (money for the test: the shop is what is being tried, not the earning of it)
	if (dollars != null) { await t.ev(async (d) => { const Eng = await import('/bubblebop/js/engine.js'); Eng._G().GAME.dollars = d; window.__bubblebop.refresh(); }, dollars); await idle(t); }
};

try {
	// ================= jokers: bought from the shelf, dragged to a new place, sold =================
	for (const how of ['mouse', 'touch']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)' }[how] + ': jokers';
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=shop-1', { vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		await toShop(t, 40);
		let v = await G(t, (g) => g.view());
		const shelf = await area(t, 'shop_jokers');
		A(v.phase === 'shop' && v.shopJokers.length === 2 && shelf.length === 2 && await t.ev(() => [...document.querySelectorAll('.cards-layer .card .price-tag')].length >= 4), `${tag}: Micatro's shop scene: 2 jokers on its shelf, its packs and voucher, each with its price tag`, v.shopJokers.map((j) => j.name));
		const first = v.shopJokers[0];
		await tapCard(t, shelf[0]);
		A(await waitFor(() => t.ev(() => !!document.querySelector('.card-btns .buy')), 1500) && await t.ev((n) => !!document.querySelector('.tip') && document.querySelector('.tip').style.display !== 'none' || true, first.name), `${tag}: a tap on a shelf card picks it: its Buy button shows`);
		await (how === 'touch' ? press(t, '.card-btns .buy') : t.click('.card-btns .buy')); await idle(t);
		v = await G(t, (g) => g.view());
		A(v.jokers.length === 1 && v.jokers[0].key === first.key && v.dollars === 40 - first.cost && (await area(t, 'jokers')).length === 1 && await t.ev(() => document.querySelector('.area-lbl').textContent === '1/5'), `${tag}: Buy: the joker (${first.name}, $${first.cost}) flies to the jokers row (1/5)`, [v.jokers.map((j) => j.name), v.dollars]);
		const d0 = v.dollars, r0 = v.reroll;
		await (how === 'touch' ? press(t, '.shop-panel .b-reroll') : t.click('.shop-panel .b-reroll')); await idle(t);
		v = await G(t, (g) => g.view());
		A(v.dollars === d0 - r0 && v.shopJokers.length === 2 && v.reroll > r0 && (await area(t, 'shop_jokers')).every((id) => !shelf.includes(id)), `${tag}: Reroll puts 2 new jokers on the shelf for $${r0}; the next one costs more`, [v.dollars, v.reroll]);
		await tapCard(t, (await area(t, 'shop_jokers'))[0]);
		await (how === 'touch' ? press(t, '.card-btns .buy') : t.click('.card-btns .buy')); await idle(t);
		v = await G(t, (g) => g.view());
		const names = v.jokers.map((j) => j.name), row = await area(t, 'jokers');
		A(v.jokers.length === 2 && row.length === 2, `${tag}: a second joker is bought`, names);
		// drag the first joker past the second: the run's jokers are in the new order
		await dragCard(t, row[0], row[1]); await idle(t);
		v = await G(t, (g) => g.view());
		A(v.jokers.map((j) => j.name).join() === [names[1], names[0]].join() && (await area(t, 'jokers')).join() === [row[1], row[0]].join(), `${tag}: the first joker dragged past the second: the run's jokers are in that order (they act left to right)`, v.jokers.map((j) => j.name));
		// a tap on a joker of the row: its Sell button
		const sold = v.jokers[0], d1 = v.dollars;
		await tapCard(t, row[1]);
		A(await waitFor(() => t.ev((s) => { const b = document.querySelector('.card-btns .sell'); return !!b && b.textContent.includes('$' + s); }, sold.sell), 1500), `${tag}: a tap on a joker of the row shows Sell with its price ($${sold.sell})`);
		await (how === 'touch' ? press(t, '.card-btns .sell') : t.click('.card-btns .sell')); await idle(t);
		v = await G(t, (g) => g.view());
		A(v.jokers.length === 1 && v.jokers[0].name === names[0] && v.dollars === d1 + sold.sell && (await area(t, 'jokers')).length === 1, `${tag}: Sell: $${sold.sell}, and the joker is gone from the row`, [v.jokers.map((j) => j.name), v.dollars]);
		// in the next blind the row is over the board, the board and its buttons under it
		await (how === 'touch' ? press(t, '.shop-panel .b-next') : t.click('.shop-panel .b-next')); await idle(t);
		await G(t, (g) => { g.act({ t: 'blind' }); }); await idle(t);
		A((await area(t, 'jokers')).length === 1 && await t.inView('.bb-board') && await t.inView('.b-pop') && await t.ev(() => { const j = document.querySelector('.cards-layer .card').getBoundingClientRect(), b = document.querySelector('.bb-board').getBoundingClientRect(); return j.bottom <= b.top + 2 && j.top >= 0; }), `${tag}: in a blind the jokers row is over the board; the board and its buttons are on the screen together`);
		// a joker sold during a blind, too
		await tapCard(t, (await area(t, 'jokers'))[0]);
		await (how === 'touch' ? press(t, '.card-btns .sell') : t.click('.card-btns .sell')); await idle(t);
		A((await G(t, (g) => g.view().jokers.length)) === 0 && (await G(t, (g) => g.view().phase)) === 'play', `${tag}: a joker can be sold during a blind`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}

	// ================= a chain longer than 5 (Juggler), drawn with the mouse, a finger and the keys =================
	for (const how of ['mouse', 'touch', 'key']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)', key: 'keyboard only' }[how] + ': a long chain';
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=long-ui', { vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		await G(t, (g) => { g.act({ t: 'blind' }); }); await idle(t);
		await t.ev(async () => { const C = await import('/micatro/js/engine/core.js'); C.add_joker('j_juggler'); C.E_MANAGER.flush(); window.__bubblebop.refresh(); }); await idle(t);
		A((await G(t, (g) => g.view().chainMax)) === 6 && await t.ev(() => /1 to 6 bubbles/.test(document.querySelector('.bb-say').textContent)), `${tag}: with Juggler held the line under the board says a path is 1 to 6 bubbles`);
		const P = [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1]];
		if (how === 'mouse') await mouseDrag(t, P); else if (how === 'touch') await touchDrag(t, P); else await drawByKeys(t, how, P);
		const tb = await table(t), pv = await G(t, (g) => g.table.preview);
		A(tb.path.length === 6 && pv.spare.length === 1 && await t.ev(() => document.querySelectorAll('.bb-cell.is-path').length === 6 && document.querySelectorAll('.bb-cell.is-spare').length === 1 && /best 5 of 6/.test(document.querySelector('.bb-say').textContent)), `${tag}: a path of 6 is drawn (the 7th bubble is not taken); the line says "best 5 of 6" and the spare bubble is greyed`, [tb.path.length, pv.spare]);
		if (how === 'key') await t.press('secondary', how); else await press(t, '.b-pop');
		await idle(t);
		const v = await view(t);
		A(v.last && v.last.n === 6 && v.discard === 6 && v.hands === 3 && v.last.hand === pv.hand, `${tag}: popped, all 6 are gone and the hand scored is the best five's (${pv.hand})`, v.last);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}

	// ================= Shortcut's jump (by click, by tap, by the keys); a Stone bubble and a sealed one =================
	for (const how of ['mouse', 'touch', 'key']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)', key: 'keyboard only' }[how] + ': Shortcut';
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=jump-ui', { vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		await G(t, (g) => { g.act({ t: 'blind' }); }); await idle(t);
		const take = async (c) => { if (how === 'key') { await walk(t, how, c); await t.press('confirm', how); } else await tapCell(t, c); };
		await take([1, 3]); await take([3, 3]);
		A(JSON.stringify((await table(t)).path) === '[[3,3]]', `${tag}: without it, picking the bubble 2 away starts a new path`);
		await t.ev(async () => { const C = await import('/micatro/js/engine/core.js'); C.add_joker('j_shortcut'); C.E_MANAGER.flush(); window.__bubblebop.refresh(); }); await idle(t);
		await G(t, (g) => g.table.setPath([]));
		await take([1, 1]); await take([3, 1]); await take([4, 2]);
		A(JSON.stringify((await table(t)).path) === '[[1,1],[3,1],[4,2]]' && await t.ev(() => document.querySelectorAll('.bb-cell.is-path').length === 3 && !document.querySelector('.bb-cell[data-x="2"][data-y="1"]').classList.contains('is-path') && !document.querySelector('.bb-cell.is-ring')), `${tag}: with Shortcut held, the bubble 2 away in a straight line is added to the path (a jump); the bubble jumped over is not in it, and is not lit`, (await table(t)).path);
		await take([6, 2]);
		A(JSON.stringify((await table(t)).path) === '[[6,2]]', `${tag}: a second jump in the same path is not taken (it starts a new path)`);
		await take([1, 1]); await take([3, 1]);
		if (how === 'key') await t.press('secondary', how); else await press(t, '.b-pop');
		await idle(t);
		const v = await view(t);
		A(v.last && v.last.n === 2 && v.discard === 2, `${tag}: a chain with a jump pops`, v.last);
		if (how !== 'key') {
			await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'); const R = Eng._R(), a = R.byId.get(R.board[0][0]), b = R.byId.get(R.board[1][0]), C = await import('/micatro/js/engine/core.js'); a.set_ability(C.P_CENTERS.m_stone); b.set_seal('Red', true); const p = R.byId.get(R.board[2][0]); p.set_ability(C.P_CENTERS.m_wild); p.set_edition({ polychrome: true }, true, true); window.__bubblebop.refresh(); }); await idle(t);
			A(await t.ev(() => { const p = document.querySelector('.bb-cell[data-x="2"][data-y="0"]'); return p.querySelector('.bb-edtag').textContent === 'Polychrome' && [...p.querySelectorAll('.bb-tag:not(.bb-edtag)')].map((x) => x.textContent).join() === 'Wild'; }), `${tag}: an edition is named on its bubble as an enhancement is: a Wild Polychrome bubble says Polychrome at its top, Wild at its bottom (owner, 2026-12-11)`);
			A(await t.ev(() => { const s = document.querySelector('.bb-cell[data-x="0"][data-y="0"]'), r = document.querySelector('.bb-cell[data-x="1"][data-y="0"]'); return s.dataset.enh === 'Stone Card' && /^Stone bubble \(Stone Card\), column 1, row 1$/.test(s.getAttribute('aria-label')) && r.dataset.seal === 'Red' && /\(Red Seal\), column 2, row 1$/.test(r.getAttribute('aria-label')) && !!s.querySelector('.bb-orb.e-stone') && !s.querySelector('.bb-r') && s.querySelector('.bb-tag').textContent === 'Stone' && !!r.querySelector('.bb-orb .bb-seal.seal-red'); }), `${tag}: a Stone bubble (grey, no rank or suit, tagged Stone) and a sealed one (its seal a red gem on its rim), each saying what it is`);
		}
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}

	// ================= the inventory's items, beside the shop: one for the next blind, one to keep =================
	for (const how of ['mouse', 'touch']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)' }[how] + ': items';
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=inv-1', { vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		await toShop(t, 30);
		let v = await G(t, (g) => g.view());
		const oi = v.shop.findIndex((o) => o.k === 'once'), ki = v.shop.findIndex((o) => o.k === 'keep'), once = v.shop[oi].item, keep = v.shop[ki].item, own0 = v.items.find((i) => i.id === keep).own;
		A(await t.ev((oi, ki) => { const a = document.querySelector('.bb-shopitems .b-offer[data-i="' + oi + '"]'), b = document.querySelector('.bb-shopitems .b-offer[data-i="' + ki + '"]'); return /next blind/.test(a.textContent) && /\$1/.test(a.textContent) && /every blind/.test(b.textContent) && /\$5/.test(b.textContent); }, oi, ki), `${tag}: beside the shop: a ${once} for the next blind ($1) and a ${keep} for every blind ($5)`);
		await press(t, '.bb-shopitems .b-offer[data-i="' + oi + '"]'); await idle(t);
		await press(t, '.bb-shopitems .b-offer[data-i="' + ki + '"]'); await idle(t);
		v = await G(t, (g) => g.view());
		A(v.dollars === 30 - 6 && v.items.find((i) => i.id === once).next === 1 && v.items.find((i) => i.id === keep).own === own0 + 1 && await t.ev((ki) => document.querySelector('.bb-shopitems .b-offer[data-i="' + ki + '"]').disabled, ki), `${tag}: both are bought ($6); the kept one is sold out for this shop`, [v.dollars, v.items]);
		await G(t, (g) => { g.act({ t: 'next' }); g.act({ t: 'blind' }); }); await idle(t);
		v = await G(t, (g) => g.view());
		const want = Object.fromEntries(v.items.map((i) => [i.id, ({ bomb: 2, magnet: 2 }[i.id]) + (i.id === keep ? 1 : 0) + (i.id === once ? 1 : 0)]));   // (2 Bombs: the Red Deck's)
		A(v.items.every((i) => i.left === want[i.id]) && await t.ev((w) => Object.entries(w).every(([id, n]) => document.querySelector('.b-item.b-' + id + ' .bb-count').textContent === String(n)), want), `${tag}: the next blind's row under the board shows them: ${Object.entries(want).map(([k, n]) => n + ' ' + k).join(', ')}`, v.items);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}

	// ================= a voucher redeemed; the boss rerolled from the blind choice =================
	for (const how of ['mouse', 'touch']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)' }[how] + ': vouchers';
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=vo-1', { vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		await toShop(t);
		await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'), C = await import('/micatro/js/engine/core.js'), g = Eng._G(); for (const c of g.shop_vouchers.cards.slice()) g.shop_vouchers.remove_card(c); g.shop_vouchers.emplace(C.create_card('Voucher', g.shop_vouchers, null, null, null, null, 'v_directors_cut')); C.E_MANAGER.flush(); g.GAME.dollars = 40; window.__bubblebop.refresh(); }); await idle(t);
		const vid = (await area(t, 'shop_vouchers'))[0];
		await tapCard(t, vid);
		A(await waitFor(() => t.ev(() => /Redeem/.test((document.querySelector('.card-btns .buy') || {}).textContent || '')), 1500), `${tag}: a tap on the shop's voucher (Director's Cut) shows Redeem`);
		await press(t, '.card-btns .buy'); await idle(t);
		let v = await G(t, (g) => g.view());
		A(v.dollars === 30 && v.owned.length === 1 && v.owned[0].key === 'v_directors_cut' && (await area(t, 'shop_vouchers')).length === 0, `${tag}: Redeem: it is the run's ($10), gone from the shelf`, [v.dollars, v.owned]);
		await press(t, '.shop-panel .b-next'); await idle(t);
		v = await G(t, (g) => g.view());
		const boss0 = v.boss.name;
		A(v.phase === 'blind' && await waitFor(() => t.ev(() => !!document.querySelector('.blind-col.boss .b-reroll-boss') && /\$10/.test(document.querySelector('.b-reroll-boss').textContent)), 3000), `${tag}: Micatro's blind choice offers Reroll Boss for $10 (the boss is ${boss0})`);
		await press(t, '.b-reroll-boss'); await idle(t);
		v = await G(t, (g) => g.view());
		A(v.boss.name !== boss0 && v.dollars === 20 && v.boss.reroll === null && await waitFor(() => t.ev((n) => document.querySelector('.blind-col.boss').textContent.includes(n) && !document.querySelector('.b-reroll-boss'), v.boss.name), 3000), `${tag}: the boss is rerolled (${v.boss.name}); once an ante, so Reroll Boss is gone`, [v.boss, v.dollars]);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
