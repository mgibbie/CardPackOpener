// inkwell_ui_test.mjs — INKWELL in a real browser, as a GUEST (every account call refused): the menu, a word spelled
// and played, letters that are not a word, a redraw, the shop, played four ways: with the MOUSE on a desktop, by TOUCH
// on a phone held upright and on its side, with the KEYBOARD only and with a CONTROLLER only. Then a finished run
// paying stars once, its replay kept, a run given up, and a reload resuming a run where it stood.
//   node overworld/tests/inkwell_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
import { E, best, step } from './inkwell_lib.mjs';

const PORT = 9871;
const T = counter(), A = T.A;
const server = await guestServer(PORT);
const browser = await launch();
const G = (t, fn, ...args) => t.ev(new Function('args', 'return (' + fn.toString() + ')(window.__inkwell, ...args)'), args);
const view = (t) => G(t, (g) => { const v = g.view(); return v && { level: v.level, phase: v.phase, score: v.score, plays: v.plays, swaps: v.swaps, coins: v.coins, hand: v.hand.map((x) => x.l).join(''), charms: v.charms, quills: v.quills, n: v.n, tiles: v.tiles }; });
const toShop = async (t) => { for (let i = 0; i < 12; i++) if ((await G(t, step, 'best')) !== 'play') break; return G(t, (g) => g.S.phase); };
const SHOP = (g) => { g.S.coins = 40; g.S.offers = [{ t: 'charm', id: 'vowels', price: 5 }, { t: 'quill', len: 5, price: 4 }, { t: 'tile', l: 'Q', k: 'g', price: 4 }]; g.refresh(); };
// two hand positions that do not spell a word
const notWord = (S) => { for (let i = 0; i < S.hand.length; i++) for (let j = 0; j < S.hand.length; j++) if (i !== j && !E.isWord(S.tiles[S.hand[i]].l + S.tiles[S.hand[j]].l)) return [i, j]; };

try {
	// ================= the mouse, on a desktop =================
	{
		const S = E.create('ui-mouse'), b = best(S, 5);
		const t = await openGame(browser, PORT, 'inkwell', '?seed=ui-mouse');
		A(await t.ready(), 'the page is ready (the dictionary loaded)');
		A(await t.has('.b-new') && await t.has('.b-howto') && await t.has('.b-replays') && !(await t.has('.b-continue')) && await t.ev(() => document.getElementById('sr-stars').textContent === '0'), 'the menu: New Run, Replays, How to Play, the star wallet (no Continue yet)');
		A(await t.ev(() => getComputedStyle(document.querySelector('.b-new')).fontFamily.includes('m6x11') && document.body.classList.contains('bal-page')), 'it is drawn with the Balatro kit');
		await t.click('.b-howto');
		A(await t.ev(() => /Chips/.test(document.querySelector('.bal-modal').textContent) && /redraws/.test(document.querySelector('.bal-modal').textContent)), 'How to Play explains words, Chips x Mult and redraws');
		await t.click('.bal-modal .bal-back');
		await t.click('.b-new');
		A(await waitFor(() => t.has('.iw-hand'), 3000) && (await view(t)).hand === S.hand.map((id) => S.tiles[id].l).join('') && (await t.ev(() => document.querySelectorAll('.b-tile').length)) === 8, 'New Run deals the hand the engine deals for that seed: 8 tiles');
		A(await t.ev(() => document.querySelector('.b-play').disabled && document.querySelector('.b-swap').disabled), 'with nothing picked, Play and Redraw wait');
		// letters that are not a word
		const nw = notWord(S);
		await t.click(`.b-tile[data-p="${nw[0]}"]`); await t.click(`.b-tile[data-p="${nw[1]}"]`);
		A(await t.has('#iw-bad') && await t.ev(() => document.querySelector('.b-play').disabled) && await t.ev(() => document.querySelectorAll('.b-picked').length) === 2, 'letters that are not a word: it says so, and Play stays off');
		await t.click('.b-clear');
		A(await G(t, (g) => g.table.sel.length) === 0 && !(await t.has('.b-picked')), 'Clear puts the tiles back');
		// a word
		for (const p of b.at) await t.click(`.b-tile[data-p="${p}"]`);
		A(await t.ev((w) => document.getElementById('iw-ok') && document.getElementById('iw-ok').textContent === w, b.p.word) && await t.ev((c, m) => document.getElementById('iw-chips').textContent === String(c) && document.getElementById('iw-mult').textContent === String(m), b.p.chips, b.p.mult), `picking ${b.p.word}: it is a word, and its Chips x Mult are shown before it is played`);
		await t.click('.b-picked');   // a click on a picked tile takes it back
		A(await G(t, (g) => g.table.sel.length) === b.at.length - 1, 'a click on a picked tile takes it back');
		await t.click('.b-clear'); for (const p of b.at) await t.click(`.b-tile[data-p="${p}"]`);
		await t.click('.b-play');
		A(await G(t, (g) => g.busy()) && await t.ev((s) => document.getElementById('iw-flash-score').textContent.replace(/,/g, '') === String(s), b.p.score), 'Play: the word is shown big with what it scored');
		A(await waitFor(() => G(t, (g) => !g.busy()), 4000), 'the moment passes by itself');
		const v1 = await view(t);
		A(v1.score === b.p.score && v1.plays === E.PLAYS - 1 && v1.n === 1 && v1.hand.length === 8 && await t.ev((s) => document.getElementById('iw-score').textContent.replace(/,/g, '') === String(s), b.p.score), 'it scores exactly what the engine says, a word is spent, the hand is filled again', [v1.score, b.p.score]);
		A(await t.ev((w) => document.querySelector('.iw-lines').textContent.includes(w), b.p.word), 'how the word added up is listed beside the table');
		// a redraw (when the level is still on)
		if (v1.phase === 'play') {
			await t.click('.b-tile[data-p="0"]'); await t.click('.b-tile[data-p="1"]'); await t.click('.b-swap');
			const v2 = await view(t);
			A(v2.swaps === E.SWAPS - 1 && v2.plays === v1.plays && v2.hand.length === 8 && v2.hand.slice(0, 6) === v1.hand.slice(2), 'Redraw swaps the picked tiles for new ones: a redraw is spent, not a word', [v1.hand, v2.hand]);
			await t.click('.b-skip');
			A(await t.has('.b-skip-yes'), 'Skip a word asks first');
			await t.click('.bal-modal .bal-back');
		}
		A((await toShop(t)) === 'shop' && await t.has('.iw-shop') && (await t.ev(() => document.querySelectorAll('.b-offer').length)) === 3 && await t.has('.b-reroll') && await t.has('.b-next'), 'reaching the target opens the shop: 3 offers, Reroll, Next level');
		await G(t, SHOP);
		A(await t.ev(() => /Open Vowels/.test(document.querySelector('.b-offer[data-i="0"]').textContent) && /Quill of 5/.test(document.querySelector('.b-offer[data-i="1"]').textContent) && /Gilded Q/.test(document.querySelector('.b-offer[data-i="2"]').textContent)), 'the offers name what they sell: a charm, a quill, a special tile');
		await t.click('.b-offer[data-i="0"]'); await t.click('.b-offer[data-i="1"]'); await t.click('.b-offer[data-i="2"]');
		const v3 = await view(t);
		A(v3.charms.join() === 'vowels' && v3.quills[5] === 1 && v3.tiles === 73 && v3.coins === 27 && await t.ev(() => /Open Vowels/.test(document.querySelector('.iw-charms').textContent) && /Quill of 5/.test(document.querySelector('.iw-charms').textContent) && !!document.querySelector('.b-sell')), 'all three are bought and listed (a charm can be sold back)');
		await t.click('.b-next');
		const v4 = await view(t);
		A(v4.level === 2 && v4.phase === 'play' && v4.score === 0 && v4.hand.length === 8 && await t.ev(() => /5: x7/.test(document.body.textContent)), 'Next level: level 2, a new hand, the quill in the Mult table');
		A(!t.errors.length, 'mouse: no page errors', t.errors);
		await t.close();
	}

	// ================= the keyboard only, then a controller only =================
	for (const how of ['key', 'pad']) {
		const name = how === 'pad' ? 'controller' : 'keyboard';
		const S = E.create('ui-' + how), b = best(S, 4);
		const t = await openGame(browser, PORT, 'inkwell', '?seed=ui-' + how, { pad: how === 'pad' });
		await t.ready(); await sleep(300);
		await t.press('down', how); await t.press('up', how);
		A(await t.ev(() => document.querySelector('.is-focus') && document.querySelector('.is-focus').classList.contains('b-new')), `${name}: the menu has a focus ring, on New Run`);
		await t.press('confirm', how);
		A(await waitFor(() => t.has('.iw-hand'), 3000), `${name}: confirm starts a run`);
		await t.press('right', how); await t.press('right', how); await t.press('left', how);
		A(await G(t, (g) => g.table.cursor) === 1 && await t.ev(() => document.querySelector('.b-tile[data-p="1"]').classList.contains('is-cursor')), `${name}: left and right move along the hand`);
		// spell the word: walk to each tile and pick it
		let cur = 1;
		for (const p of b.at) { while (cur !== p) { await t.press(cur < p ? 'right' : 'left', how); cur += cur < p ? 1 : -1; } await t.press('confirm', how); }
		A(await G(t, (g) => g.table.sel.join()) === b.at.join() && await t.has('#iw-ok'), `${name}: confirm picks the tile under the cursor (${b.p.word})`);
		await t.press('cancel', how);
		A(await G(t, (g) => g.table.sel.length) === b.at.length - 1, `${name}: cancel takes the last letter back`);
		await t.press('confirm', how);
		await t.press('secondary', how);
		A(await G(t, (g) => g.view().n === 1 && g.busy()), `${name}: the play button plays the word`);
		await t.press('confirm', how);
		A(await G(t, (g) => !g.busy() && g.view().n === 1) && (await view(t)).score === b.p.score, `${name}: confirm skips the moment (and plays nothing more)`);
		if ((await view(t)).phase === 'play') {
			const sw = (await view(t)).swaps;
			await t.press('confirm', how); await t.press('context', how);
			A((await view(t)).swaps === sw - 1 && await G(t, (g) => g.table.sel.length) === 0, `${name}: the redraw button redraws the picked tile`);
		}
		await t.press('menu', how);
		A(await t.has('.bal-modal .b-resume'), `${name}: menu pauses`);
		await t.press('cancel', how);
		A(!(await t.has('.bal-modal')), `${name}: cancel closes it`);
		A((await toShop(t)) === 'shop', `${name}: (to the shop)`);
		await G(t, SHOP);
		await t.press('down', how); await t.press('up', how);
		A(await t.ev(() => { const f = document.querySelector('.is-focus'); return f && f.dataset.i === '0'; }), `${name}: the shop has a focus ring, on the first offer`);
		await t.press('down', how); await t.press('confirm', how);
		A((await view(t)).quills[5] === 1, `${name}: confirm buys the offer under the ring`);
		let on = false;
		for (let i = 0; i < 8 && !on; i++) { on = await t.ev(() => { const f = document.querySelector('.is-focus'); return !!f && f.classList.contains('b-next'); }); if (!on) await t.press('down', how); }
		await t.press('confirm', how);
		A(on && (await view(t)).level === 2, `${name}: the ring reaches Next level, and confirm goes on`);
		A(!t.errors.length, `${name}: no page errors`, t.errors);
		await t.close();
	}

	// ================= touch: a phone upright, and on its side =================
	for (const [name, vp] of [['phone upright', PORTRAIT], ['phone on its side', LANDSCAPE]]) {
		const S = E.create('ui-touch'), b = best(S, 5);
		const t = await openGame(browser, PORT, 'inkwell', '?seed=ui-touch', { vp });
		await t.ready();
		A(await t.inView('.b-new'), `${name}: the menu fits`);
		await t.click('.b-new'); await sleep(300);
		A(await t.inView('.iw-hand') && await t.inView('.b-play') && await t.inView('.b-swap') && await t.inView('.b-menu') && await t.ev(() => [...document.querySelectorAll('.b-tile')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.width >= 28; })), `${name}: the whole hand, Play and Redraw are on the screen without scrolling, the tiles big enough to tap`);
		for (const p of b.at) await t.click(`.b-tile[data-p="${p}"]`);
		A(await t.has('#iw-ok') && await t.inView('.b-picked'), `${name}: taps spell the word`);
		await t.click('.b-play');
		A(await G(t, (g) => g.view().n === 1), `${name}: Play plays it`);
		await G(t, (g) => g.skip());
		A((await toShop(t)) === 'shop', `${name}: (to the shop)`);
		await G(t, SHOP);
		// (the shop on an upright phone was squeezed over the panels above it: site/solorun.css, the table is as tall as what is in it)
		A(await t.ev((pre) => { const boxes = [...document.querySelectorAll('.' + pre + '-left > *, .' + pre + '-right > *, .' + pre + '-mid')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 2 && r.height > 2); const apart = (p, q) => p.bottom <= q.top + 1 || q.bottom <= p.top + 1 || p.right <= q.left + 1 || q.right <= p.left + 1; return boxes.length >= 4 && boxes.every((p, i) => boxes.every((q, j) => j <= i || apart(p, q))); }, 'iw'), `${name}: in the shop no panel lies over another`);
		await t.click('.b-offer[data-i="1"]'); await t.click('.b-next');
		const v = await view(t);
		A(v.level === 2 && v.quills[5] === 1, `${name}: a quill bought and the next level started by touch`);
		A(await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name}: nothing spills off the side`);
		A(!t.errors.length, `${name}: no page errors`, t.errors);
		await t.close();
	}

	// ================= a finished run: stars once, a replay, no run left over =================
	{
		const t = await openGame(browser, PORT, 'inkwell', '?seed=ui-end');
		await t.ready(); await t.click('.b-new');
		await toShop(t);
		await G(t, (g) => g.act({ t: 'next' }));
		const before = await view(t);
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(await t.has('.b-continue') && await t.ev(() => /Level 2/.test(document.querySelector('.b-continue').textContent)), 'after a reload the menu offers Continue, at level 2');
		await t.click('.b-continue');
		A(JSON.stringify(await view(t)) === JSON.stringify(before), 'Continue puts the run back exactly as it was');
		let ph = 'play';
		for (let i = 0; i < 8 && ph === 'play'; i++) ph = await G(t, step, 'worst');
		A(ph === 'lost' && await waitFor(() => t.has('.sr-over'), 3000) && await t.ev(() => /Out of words/.test(document.querySelector('.sr-over').textContent)), 'out of words under the target: the end screen', ph);
		A(await G(t, (g) => g.wallet()) === 0 && await t.ev(() => { const e = document.getElementById('sr-over-stars'); return e.dataset.pay === 'guest' && e.textContent === 'sign in to earn (worth 5 ★)' && document.getElementById('sr-over-wallet').textContent === '0'; }), 'a guest\'s run pays no stars (they are earned on the account): the end says it was worth 5, and to sign in');
		A(await t.has('.b-watch-replay') && await t.has('.b-copy') && await t.has('.b-again'), 'the end screen offers New Run, Watch replay, Copy replay link');
		const list = await t.ev(() => JSON.parse(localStorage.getItem('magepunk_inkwell_replays_v1')));
		const R = list && list[0] && E.replay(list[0].seed, list[0].actions);
		A(list.length === 1 && R && R.phase === 'lost' && R.level === 2 && list[0].stars === 5, 'its replay is kept on this device, and replays to the same end');
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(!(await t.has('.b-continue')) && await G(t, (g) => g.wallet()) === 0 && await t.ev(() => /Runs 1/.test(document.querySelector('.sr-stats').textContent) && /Best word [1-9]/.test(document.querySelector('.sr-stats').textContent)), 'a finished run is not offered again and is counted (a guest: still no stars)');
		await t.click('.b-new'); await toShop(t);
		await G(t, (g) => g.act({ t: 'next' }));
		await G(t, (g) => g.toMenu());
		await t.click('.b-new');
		A(await t.has('.b-new-yes'), 'New Run over a run in progress asks first');
		await t.click('.b-new-yes');
		A(await G(t, (g) => g.wallet()) === 0 && (await view(t)).level === 1 && await t.ev(() => JSON.parse(localStorage.getItem('magepunk_inkwell_replays_v1')).length) === 2, 'giving a run up ends it and keeps its replay (a guest: no stars)');
		A(!t.errors.length, 'end of run: no page errors', t.errors);
		await t.close();
	}
} finally {
	await browser.close();
	server.close();
}
T.done();
