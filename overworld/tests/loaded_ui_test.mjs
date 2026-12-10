// loaded_ui_test.mjs — LOADED in a real browser, as a GUEST (every account call refused): the menu, dice kept and rolled
// again, a turn scored, the shop (a loaded die swapped in for one of yours), played four ways: with the MOUSE on a
// desktop, by TOUCH on a phone held upright and on its side, with the KEYBOARD only and with a CONTROLLER only. Then a
// finished run paying stars once, its replay kept, a run given up, and a reload resuming a run where it stood.
//   node overworld/tests/loaded_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
import * as E from '../../loaded/js/engine.js';
import { step } from './loaded_lib.mjs';

const PORT = 9881;
const T = counter(), A = T.A;
const server = await guestServer(PORT);
const browser = await launch();
const G = (t, fn, ...args) => t.ev(new Function('args', 'return (' + fn.toString() + ')(window.__loaded, ...args)'), args);
const view = (t) => G(t, (g) => { const v = g.view(); return v && { level: v.level, phase: v.phase, score: v.score, turns: v.turns, rolls: v.rolls, coins: v.coins, shown: v.shown.join(''), dice: v.dice.join(), charms: v.charms, train: v.train, n: v.n, throws: v.throws }; });
const toShop = async (t) => { for (let i = 0; i < 40; i++) if ((await G(t, step, 'best')) !== 'play') break; return G(t, (g) => g.S.phase); };
const SHOP = (g) => { g.S.coins = 40; g.S.offers = [{ t: 'charm', id: 'snake', price: 5 }, { t: 'train', id: 'pair', price: 4 }, { t: 'die', id: 'hot', price: 5 }]; g.refresh(); };
// a seed whose run, played the page's 'best' way from a given opening, clears level 1
function clears(seed, open) {
	const S = E.create(seed);
	for (const a of open) if (!E.act(S, a).ok) return false;
	for (let i = 0; i < 40 && S.phase === 'play'; i++) { const cnt = {}; S.shown.forEach((x) => { cnt[x] = (cnt[x] || 0) + 1; }); const top = +Object.entries(cnt).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0], c = E.findCombo(S.shown).id, again = [0, 1, 2, 3, 4].filter((i) => S.shown[i] !== top); if (S.rolls > 0 && again.length && c !== 'straight' && c !== 'house') E.act(S, { t: 'roll', dice: again }); else E.act(S, { t: 'score' }); }
	return S.phase === 'shop';
}
const seedFor = (tag, open) => { for (let g = 0; g < 400; g++) if (clears(tag + g, open)) return tag + g; };

try {
	// ================= the mouse, on a desktop =================
	{
		const OPEN = [{ t: 'roll', dice: [1, 3, 4] }, { t: 'score' }];
		const seed = seedFor('ui-mouse-', OPEN), S = E.create(seed);
		const t = await openGame(browser, PORT, 'loaded', '?seed=' + seed);
		A(await t.ready(), 'the page is ready');
		A(await t.has('.b-new') && await t.has('.b-howto') && await t.has('.b-replays') && !(await t.has('.b-continue')) && await t.ev(() => document.getElementById('sr-stars').textContent === '0'), 'the menu: New Run, Replays, How to Play, the star wallet (no Continue yet)');
		A(await t.ev(() => getComputedStyle(document.querySelector('.b-new')).fontFamily.includes('m6x11') && document.body.classList.contains('bal-page')), 'it is drawn with the Balatro kit');
		await t.click('.b-howto');
		A(await t.ev(() => /combo/.test(document.querySelector('.bal-modal').textContent) && /Chips/.test(document.querySelector('.bal-modal').textContent)), 'How to Play explains keeping, rolling and combos');
		await t.click('.bal-modal .bal-back');
		await t.click('.b-new');
		A(await waitFor(() => t.has('.ld-dice'), 3000) && (await view(t)).shown === S.shown.join('') && await t.ev(() => document.querySelectorAll('.b-die').length) === 5, 'New Run rolls the 5 dice the engine rolls for that seed');
		A(await t.ev((s) => [...document.querySelectorAll('.b-die')].map((d) => d.querySelectorAll('i:not(.off)').length).join('') === s, S.shown.join('')), 'each die shows its number in pips');
		const p0 = E.preview(S);
		A(await t.ev((n, s) => document.getElementById('ld-now').textContent === n && document.getElementById('ld-would').textContent.replace(/,/g, '') === String(s), p0.name, p0.score) && await t.ev((n) => document.querySelector('#ld-combos .is-now').textContent.startsWith(n), p0.name), 'the combo the dice make and what it would score are shown, and lit in the table of combos');
		await waitFor(() => G(t, (g) => !g.busy()), 2000);
		await t.click('.b-die[data-i="0"]'); await t.click('.b-die[data-i="2"]');
		A((await G(t, (g) => g.table.keep.join())) === '0,2' && await t.ev(() => document.querySelector('.b-die[data-i="0"]').classList.contains('is-kept') && /KEPT/.test(document.querySelectorAll('.ld-tag')[2].textContent)), 'a click keeps a die: it is raised and marked KEPT');
		await t.click('.b-roll');
		E.act(S, OPEN[0]);
		A(await G(t, (g) => g.table.anim === 'roll') && await t.ev(() => [...document.querySelectorAll('.b-die.is-rolling')].map((d) => d.dataset.i).join('') === '134'), 'Roll tumbles only the dice not kept');
		await waitFor(() => G(t, (g) => !g.busy()), 3000);
		const v1 = await view(t);
		A(v1.shown === S.shown.join('') && v1.rolls === E.ROLLS - 1 && v1.turns === E.TURNS && (await G(t, (g) => g.table.keep.join())) === '0,2', 'the kept dice stay, the others are the engine\'s roll; a roll is spent, the keeps stay on', [v1.shown, S.shown.join('')]);
		const p1 = E.preview(S);
		await t.click('.b-score');
		E.act(S, OPEN[1]);
		A(await G(t, (g) => g.table.anim === 'score') && await t.ev((n, s) => document.getElementById('ld-flash').textContent === n && document.getElementById('ld-flash-score').textContent.replace(/,/g, '') === String(s), p1.name, p1.score) && await t.ev((u) => [...document.querySelectorAll('.b-die.is-in')].map((d) => d.dataset.i).join('') === u, p1.used.join('')), 'Score: the combo is named with its score, the dice in it lit');
		A(await waitFor(() => G(t, (g) => !g.busy()), 5000), 'the moment passes, and the next turn\'s dice tumble in');
		const v2 = await view(t);
		A(v2.score === p1.score && v2.turns === E.TURNS - 1 && v2.n === 1 && v2.shown === S.shown.join('') && (await G(t, (g) => g.table.keep.length)) === 0, 'it scores exactly what the engine says; a turn is spent; nothing is kept any more', [v2.score, p1.score]);
		A(await t.ev((n) => document.querySelector('.ld-lines').textContent.includes(n), p1.name), 'how the turn added up is listed beside the table');
		// every die kept: nothing to roll
		for (let i = 0; i < 5; i++) await t.click(`.b-die[data-i="${i}"]`);
		A(await t.ev(() => document.querySelector('.b-roll').disabled), 'with every die kept, Roll waits');
		for (let i = 0; i < 5; i++) await t.click(`.b-die[data-i="${i}"]`);
		A((await toShop(t)) === 'shop' && await t.has('.ld-shop') && (await t.ev(() => document.querySelectorAll('.b-offer').length)) === 3 && await t.has('.b-reroll') && await t.has('.b-next'), 'reaching the target opens the shop: 3 offers, Reroll, Next level');
		await G(t, SHOP);
		A(await t.ev(() => /Snake Eyes/.test(document.querySelector('.b-offer[data-i="0"]').textContent) && /Pair: \+15 Chips/.test(document.querySelector('.b-offer[data-i="1"]').textContent) && /Hot Die/.test(document.querySelector('.b-offer[data-i="2"]').textContent)), 'the offers name what they sell: a charm, training, a loaded die');
		await t.click('.b-offer[data-i="0"]'); await t.click('.b-offer[data-i="1"]');
		await t.click('.b-offer[data-i="2"]');
		A((await G(t, (g) => g.table.place && g.table.place.i)) === 2 && await t.ev(() => /Pick the die it replaces/.test(document.querySelector('.ld-combo').textContent)) && await t.has('.b-place'), 'a loaded die asks which of your dice it replaces');
		await t.click('.b-die[data-i="3"]');
		const v3 = await view(t);
		A(v3.dice === 'plain,plain,plain,hot,plain' && v3.charms.join() === 'snake' && v3.train.pair === 1 && v3.coins === 26 && await t.ev(() => document.querySelector('.b-die[data-i="3"]').classList.contains('k-hot') && /Hot Die/.test(document.querySelectorAll('.ld-tag')[3].textContent)), 'a click on a die swaps the Hot Die in; the charm and the training are bought', v3);
		await t.click('.b-next');
		const v4 = await view(t);
		A(v4.level === 2 && v4.phase === 'play' && v4.score === 0 && v4.turns === E.TURNS && await t.ev(() => /Pair lv 2/.test(document.getElementById('ld-combos').textContent.replace(/\s+/g, ' ')) && /25 x 3/.test(document.getElementById('ld-combos').textContent)), 'Next level: level 2, new dice, the trained Pair in the table of combos');
		A(!t.errors.length, 'mouse: no page errors', t.errors);
		await t.close();
	}

	// ================= the keyboard only, then a controller only =================
	for (const how of ['key', 'pad']) {
		const name = how === 'pad' ? 'controller' : 'keyboard';
		const OPEN = [{ t: 'roll', dice: [0, 2, 3, 4] }, { t: 'score' }];
		const seed = seedFor('ui-' + how + '-', OPEN), S = E.create(seed);
		const t = await openGame(browser, PORT, 'loaded', '?seed=' + seed, { pad: how === 'pad' });
		await t.ready(); await sleep(300);
		await t.press('down', how); await t.press('up', how);
		A(await t.ev(() => document.querySelector('.is-focus') && document.querySelector('.is-focus').classList.contains('b-new')), `${name}: the menu has a focus ring, on New Run`);
		await t.press('confirm', how);
		A(await waitFor(() => t.has('.ld-dice'), 3000), `${name}: confirm starts a run`);
		await waitFor(() => G(t, (g) => !g.busy()), 2000);
		await t.press('right', how);
		A(await G(t, (g) => g.table.cursor) === 1 && await t.ev(() => document.querySelector('.b-die[data-i="1"]').classList.contains('is-cursor')), `${name}: left and right move along the dice`);
		await t.press('confirm', how);
		A((await G(t, (g) => g.table.keep.join())) === '1', `${name}: confirm keeps the die under the cursor`);
		await t.press('confirm', how); await t.press('confirm', how);
		A((await G(t, (g) => g.table.keep.join())) === '1', `${name}: confirm again lets it go (and again keeps it)`);
		await t.press('secondary', how);
		E.act(S, OPEN[0]);
		await waitFor(() => G(t, (g) => !g.busy()), 3000);
		A((await view(t)).shown === S.shown.join('') && (await view(t)).rolls === E.ROLLS - 1, `${name}: the roll button rolls the rest again`);
		const p = E.preview(S);
		await t.press('context', how);
		A(await G(t, (g) => g.view().n === 1 && g.busy()), `${name}: the score button scores the dice`);
		await t.press('confirm', how);
		A(await G(t, (g) => !g.busy() && g.view().n === 1) && (await view(t)).score === p.score, `${name}: confirm skips the moment (and scores nothing more)`);
		await t.press('menu', how);
		A(await t.has('.bal-modal .b-resume'), `${name}: menu pauses`);
		await t.press('cancel', how);
		A(!(await t.has('.bal-modal')), `${name}: cancel closes it`);
		A((await toShop(t)) === 'shop', `${name}: (to the shop)`);
		await G(t, SHOP);
		await t.press('down', how); await t.press('up', how);
		A(await t.ev(() => { const f = document.querySelector('.is-focus'); return f && f.dataset.i === '0'; }), `${name}: the shop has a focus ring, on the first offer`);
		await t.press('down', how); await t.press('down', how); await t.press('confirm', how);
		A((await G(t, (g) => g.table.place && g.table.place.i)) === 2, `${name}: confirm on a loaded die asks which die it replaces`);
		await t.press('right', how); await t.press('right', how);
		A((await G(t, (g) => g.table.place.at)) === 2 && await t.ev(() => document.querySelector('.b-die[data-i="2"]').classList.contains('is-target')), `${name}: left and right choose the die`);
		await t.press('cancel', how);
		A((await G(t, (g) => g.table.place)) === null && (await view(t)).coins === 40, `${name}: cancel backs out, nothing bought`);
		await t.press('confirm', how); await t.press('left', how); await t.press('confirm', how);
		A((await view(t)).dice === 'plain,plain,plain,plain,hot' && (await view(t)).coins === 35, `${name}: confirm swaps it in for the chosen die`, await view(t));
		let on = false;
		for (let i = 0; i < 8 && !on; i++) { on = await t.ev(() => { const f = document.querySelector('.is-focus'); return !!f && f.classList.contains('b-next'); }); if (!on) await t.press('down', how); }
		await t.press('confirm', how);
		A(on && (await view(t)).level === 2, `${name}: the ring reaches Next level, and confirm goes on`);
		A(!t.errors.length, `${name}: no page errors`, t.errors);
		await t.close();
	}

	// ================= touch: a phone upright, and on its side =================
	for (const [name, vp] of [['phone upright', PORTRAIT], ['phone on its side', LANDSCAPE]]) {
		const OPEN = [{ t: 'roll', dice: [0, 1, 2, 4] }, { t: 'score' }];
		const seed = seedFor('ui-touch-', OPEN), S = E.create(seed);
		const t = await openGame(browser, PORT, 'loaded', '?seed=' + seed, { vp });
		await t.ready();
		A(await t.inView('.b-new'), `${name}: the menu fits`);
		await t.click('.b-new'); await sleep(700);
		A(await t.inView('.ld-dice') && await t.inView('.b-roll') && await t.inView('.b-score') && await t.inView('.b-menu') && await t.ev(() => [...document.querySelectorAll('.b-die')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.width >= 40; })), `${name}: all 5 dice, Roll and Score are on the screen without scrolling, the dice big enough to tap`);
		await t.click('.b-die[data-i="3"]');
		A((await G(t, (g) => g.table.keep.join())) === '3', `${name}: a tap keeps a die`);
		await t.click('.b-roll'); E.act(S, OPEN[0]);
		await waitFor(() => G(t, (g) => !g.busy()), 3000);
		A((await view(t)).shown === S.shown.join(''), `${name}: Roll rolls the rest`);
		await t.click('.b-score');
		A(await G(t, (g) => g.view().n === 1), `${name}: Score scores`);
		await G(t, (g) => g.skip());
		A((await toShop(t)) === 'shop', `${name}: (to the shop)`);
		await G(t, SHOP);
		// (the shop on an upright phone was squeezed over the panels above it: site/solorun.css, the table is as tall as what is in it)
		A(await t.ev((pre) => { const boxes = [...document.querySelectorAll('.' + pre + '-left > *, .' + pre + '-right > *, .' + pre + '-mid')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 2 && r.height > 2); const apart = (p, q) => p.bottom <= q.top + 1 || q.bottom <= p.top + 1 || p.right <= q.left + 1 || q.right <= p.left + 1; return boxes.length >= 4 && boxes.every((p, i) => boxes.every((q, j) => j <= i || apart(p, q))); }, 'ld'), `${name}: in the shop no panel lies over another`);
		await t.click('.b-offer[data-i="2"]');
		await t.click('.b-die[data-i="1"]');
		A((await G(t, (g) => g.table.place && g.table.place.at)) === 1 && (await view(t)).dice === 'plain,plain,plain,plain,plain', `${name}: a tap on a die chooses it (nothing is bought yet)`);
		await t.click('.b-place');
		A((await view(t)).dice === 'plain,hot,plain,plain,plain', `${name}: "Swap it in" buys it`);
		await t.click('.b-offer[data-i="1"]'); await t.click('.b-next');
		const v = await view(t);
		A(v.level === 2 && v.train.pair === 1, `${name}: training bought and the next level started by touch`);
		A(await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name}: nothing spills off the side`);
		A(!t.errors.length, `${name}: no page errors`, t.errors);
		await t.close();
	}

	// ================= a finished run: stars once, a replay, no run left over =================
	{
		// a seed that clears level 1 the 'best' way and loses level 2 the 'worst' way
		const seed = (() => { for (let g = 0; g < 400; g++) { const s = 'ui-end-' + g; if (!clears(s, [])) continue; const S = E.create(s); for (let i = 0; i < 40 && S.phase === 'play'; i++) { const cnt = {}; S.shown.forEach((x) => { cnt[x] = (cnt[x] || 0) + 1; }); const top = +Object.entries(cnt).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0], c = E.findCombo(S.shown).id, again = [0, 1, 2, 3, 4].filter((i) => S.shown[i] !== top); if (S.rolls > 0 && again.length && c !== 'straight' && c !== 'house') E.act(S, { t: 'roll', dice: again }); else E.act(S, { t: 'score' }); } E.act(S, { t: 'next' }); while (S.phase === 'play') { while (S.rolls > 0 && E.findCombo(S.shown).id !== 'none') { const c = E.findCombo(S.shown); E.act(S, { t: 'roll', dice: c.used.slice(0, Math.max(1, c.used.length - 1)) }); } E.act(S, { t: 'score' }); } if (S.phase === 'lost') return s; } })();
		const t = await openGame(browser, PORT, 'loaded', '?seed=' + seed);
		await t.ready(); await t.click('.b-new');
		await toShop(t);
		await G(t, (g) => g.act({ t: 'next' }));
		await G(t, (g) => g.skip());
		const before = await view(t);
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(await t.has('.b-continue') && await t.ev(() => /Level 2/.test(document.querySelector('.b-continue').textContent)), 'after a reload the menu offers Continue, at level 2');
		await t.click('.b-continue');
		A(JSON.stringify(await view(t)) === JSON.stringify(before), 'Continue puts the run back exactly as it was (the same dice on the table)');
		let ph = 'play';
		for (let i = 0; i < 12 && ph === 'play'; i++) ph = await G(t, step, 'worst');
		A(ph === 'lost' && await waitFor(() => t.has('.sr-over'), 3000) && await t.ev(() => /Out of turns/.test(document.querySelector('.sr-over').textContent)), 'out of turns under the target: the end screen', ph);
		A(await G(t, (g) => g.wallet()) === 0 && await t.ev(() => { const e = document.getElementById('sr-over-stars'); return e.dataset.pay === 'guest' && e.textContent === 'sign in to earn (worth 5 ★)' && document.getElementById('sr-over-wallet').textContent === '0'; }), 'a guest\'s run pays no stars (they are earned on the account): the end says it was worth 5, and to sign in');
		A(await t.has('.b-watch-replay') && await t.has('.b-copy') && await t.has('.b-again'), 'the end screen offers New Run, Watch replay, Copy replay link');
		const list = await t.ev(() => JSON.parse(localStorage.getItem('magepunk_loaded_replays_v1')));
		const R = list && list[0] && E.replay(list[0].seed, list[0].actions);
		A(list.length === 1 && R && R.phase === 'lost' && R.level === 2 && list[0].stars === 5, 'its replay is kept on this device, and replays to the same end');
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(!(await t.has('.b-continue')) && await G(t, (g) => g.wallet()) === 0 && await t.ev(() => /Runs 1/.test(document.querySelector('.sr-stats').textContent) && /Best turn [1-9]/.test(document.querySelector('.sr-stats').textContent)), 'a finished run is not offered again and is counted (a guest: still no stars)');
		await t.click('.b-new'); await toShop(t);
		await G(t, (g) => g.act({ t: 'next' }));
		await G(t, (g) => g.toMenu());
		await t.click('.b-new');
		A(await t.has('.b-new-yes'), 'New Run over a run in progress asks first');
		await t.click('.b-new-yes');
		A(await G(t, (g) => g.wallet()) === 0 && (await view(t)).level === 1 && await t.ev(() => JSON.parse(localStorage.getItem('magepunk_loaded_replays_v1')).length) === 2, 'giving a run up ends it and keeps its replay (a guest: no stars)');
		A(!t.errors.length, 'end of run: no page errors', t.errors);
		await t.close();
	}
} finally {
	await browser.close();
	server.close();
}
T.done();
