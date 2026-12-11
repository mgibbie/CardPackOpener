// bubblebop_shop_ui_test.mjs — BUBBLEBOP'S SHOP AND WHAT IT SELLS, in a real browser, with each control (the mouse, a
// finger on a phone, the keyboard only, a controller only): jokers bought, read, moved and sold; a chain longer than 5
// (Juggler); Shortcut's jump; a Stone and a sealed bubble; planets bought and used; booster packs opened, taken from and
// skipped. (Split from bubblebop_ui_test.mjs, which plays the board itself: a suite has 300 s in the gate.)
//   node overworld/tests/bubblebop_shop_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
import * as E from '../../bubblebop/js/solo.js';
import { step } from './bubblebop_lib.mjs';

const PORT = 9868;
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

	// ================= planets and booster packs, with each control =================
	for (const how of ['mouse', 'key', 'pad', 'touch']) {
		const tag = { mouse: 'mouse', key: 'keyboard only', pad: 'controller only', touch: 'touch (a phone)' }[how] + ': planets and packs';
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=pl-0', { pad: how === 'pad', vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		for (let i = 0; i < 30 && (await G(t, step, 'best')) !== 'shop'; i++) { /* the Small Blind */ }
		// (the test's money, and rerolls until the shop holds a planet: the shop is what is being tried)
		await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'), g = window.__bubblebop; for (let n = 0; n < 30 && !g.view().shopJokers.some((j) => j.set === 'Planet'); n++) { Eng._G().GAME.dollars = 99; g.act({ t: 'reroll' }); } Eng._G().GAME.dollars = 99; g.refresh(); });
		const focusOn = async (sel) => { for (const dir of ['down', 'up']) for (let i = 0; i < 16; i++) { if (await t.ev((s) => { const f = document.querySelector('.is-focus'); return !!f && f.matches(s); }, sel)) return true; await t.press(dir, how); } return false; };
		const go = async (sel) => { if (how === 'mouse') return t.click(sel); if (how === 'touch') return press(t, sel); await focusOn(sel); await t.press('confirm', how); };
		let v = await G(t, (g) => g.view());
		const pi = v.shopJokers.findIndex((j) => j.set === 'Planet'), planet = v.shopJokers[pi];
		A(pi >= 0 && await t.ev((i) => { const b = document.querySelector('.b-joker[data-i="' + i + '"]'); return b.dataset.set === 'Planet' && /Planet/.test(b.querySelector('.bb-set').textContent) && /Level up/.test(b.querySelector('small').textContent) && document.querySelectorAll('.b-pack').length === 2 && [...document.querySelectorAll('.b-pack')].every((p) => /Pack/.test(p.textContent) && /Choose/.test(p.textContent) && /\$\d/.test(p.textContent)); }, pi), `${tag}: the shop shows a planet (marked Planet, with the hand it levels up) and 2 booster packs with what they hold and cost`);
		await go('.b-joker[data-i="' + pi + '"]');
		v = await G(t, (g) => g.view());
		A(v.cards.length === 1 && v.cards[0].key === planet.key && await t.ev((n) => document.querySelector('.b-mycard').textContent === n && /Cards\s*1\/2/.test(document.querySelector('.b-jokers').textContent), planet.name), `${tag}: the planet is bought into your cards (${planet.name}); the strip shows it and "Cards 1/2"`);
		// used from the dialog
		const hand = Object.keys(v.handLevels).find((h) => planet.text.includes('Level up ' + h + ' ')), l0 = v.handLevels[hand].level;
		if (how === 'mouse') await t.click('.b-mycard'); else if (how === 'touch') await press(t, '.b-jokers'); else await t.press('prev', how);
		A(await waitFor(() => t.has('.bb-jmodal'), 2000) && await t.ev(() => !!document.querySelector('.bb-jrow.is-card .b-use') && /^Sell \$\d+$/.test(document.querySelector('.bb-jrow.is-card .b-sellc').textContent)), `${tag}: the dialog lists your cards with Use and Sell`);
		await go('.b-use[data-i="0"]');
		v = await G(t, (g) => g.view());
		A(v.cards.length === 0 && v.handLevels[hand].level === l0 + 1 && await t.ev((h) => [...document.querySelectorAll('.bb-handrow')].some((r) => r.textContent.includes(h) && /lv 2/.test(r.textContent)), hand), `${tag}: Use levels ${hand} up (the Poker hands panel shows level 2)`, v.handLevels[hand]);
		if (await t.has('.bb-jmodal')) { if (how === 'mouse' || how === 'touch') await go('.bb-jmodal .bal-back'); else await t.press('cancel', how); }
		// a pack: opened, one taken
		const ci = v.packs.findIndex((p) => /Celestial/.test(p.name)), bi = v.packs.findIndex((p) => /Buffoon/.test(p.name)), pk = ci >= 0 ? ci : bi, cel = ci >= 0;
		await go('.b-pack[data-i="' + pk + '"]');
		v = await G(t, (g) => g.view());
		A(v.phase === 'pack' && await waitFor(() => t.has('.bb-pack'), 2000) && await t.ev((n) => document.querySelectorAll('.b-take').length === n && !!document.querySelector('.b-skip') && /Choose \d of these/.test(document.querySelector('.bb-pack').textContent) && !document.querySelector('.b-next'), v.pack.cards.length), `${tag}: the pack opens: its ${v.pack.cards.length} cards to choose from, and Skip`);
		const lv0 = JSON.stringify(v.handLevels), j0 = v.jokers.length;
		await go('.b-take[data-i="0"]');
		v = await G(t, (g) => g.view());
		A(cel ? JSON.stringify(v.handLevels) !== lv0 : v.jokers.length === j0 + 1, `${tag}: the card chosen is ${cel ? 'used at once (a hand goes up a level)' : 'a joker, and joins yours'}`);
		if (v.phase === 'pack') { await go('.b-skip'); v = await G(t, (g) => g.view()); }
		A(v.phase === 'shop' && await t.has('.b-next') && await t.ev(() => document.querySelectorAll('.b-pack').length === 1), `${tag}: back in the shop with one pack left on its shelf`);
		// the other pack, skipped
		await go('.b-pack[data-i="0"]'); await go('.b-skip');
		v = await G(t, (g) => g.view());
		A(v.phase === 'shop' && v.packs.length === 0, `${tag}: the second pack is opened and skipped`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
