// bubblebop_ui_test.mjs — BUBBLEBOP ON MICATRO'S TABLE in a real browser, as a GUEST (every account call refused), with
// the MOUSE on a desktop and by TOUCH on a phone held upright and on its side (the keyboard and a controller:
// bubblebop_keys_ui_test.mjs). The owner, 2026-12-11: "make it basically identical" to Micatro. So: Micatro's HUD, its
// blind choice, the board of bubbles (Micatro's card faces) where the hand would be, a path DRAWN and popped with its
// hand in the HUD's hand box, the cards rising into the play row as Micatro scores them, the Magnet and the Bomb,
// Micatro's cash-out and shop scene. Then face-down bubbles, and a lost run: no stars for a guest, its replay kept, and a
// reload resuming a run where it stood.
//   node overworld/tests/bubblebop_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
import * as E from '../../bubblebop/js/solo.js';
import { step } from './bubblebop_lib.mjs';
import { G, view, table, bestPath, xy, keysOf, idle, mouseDrag, touchDrag, tapCell, press, hud } from './bubblebop_ui_lib.mjs';

const PORT = 9866;
const T = counter(), A = T.A;
const openBB = (b, p, id, q, o = {}) => openGame(b, p, id, q, { ...o, storage: { magepunk_bubblebop_mods_v1: JSON.stringify({ pages: false, mods: [], off: {} }), micatro_sfx: '0', ...(o.storage || {}) } });   // (Pages off: these checks are not about Pages)
const server = await guestServer(PORT);
const browser = await launch();

try {
	// ================= the mouse, on a desktop =================
	{
		const S = E.create('ui-mouse');
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=ui-mouse');
		A(await t.ready(), 'the page is ready');
		A(await t.has('.b-new') && await t.has('.b-howto') && await t.has('.b-replays') && !(await t.has('.b-continue')) && await t.ev(() => document.getElementById('sr-stars').textContent === '0'), 'the menu: New Run, Replays, How to Play, the star wallet (no Continue yet)');
		await t.click('.b-howto');
		A(await t.ev(() => { const x = document.querySelector('.bal-modal').textContent; return /poker hand/.test(x) && /diagonally/.test(x) && /gone for the blind/.test(x) && /Magnet/.test(x) && /Bomb/.test(x) && /drag one to move it|Drag one to move it/i.test(x); }), 'How to Play explains the path, the Magnet, the Bomb, and the jokers (drag to move, tap to Sell)');
		await t.click('.bal-modal .bal-back');
		await t.click('.b-new');
		A(await waitFor(() => t.has('#stage .hud .hud-blind'), 3000) && !(await t.has('.sr-bar')) && await waitFor(() => t.ev(() => document.querySelectorAll('.blind-col').length === 3 && !!document.querySelector('.blind-col .b-select') && /Small Blind/.test(document.querySelector('.blind-col').textContent)), 3000), "New Run: Micatro's table with its HUD, and its blind choice (Small, Big, Boss: Select on the Small Blind), with no top bar of the shell's");
		A(await t.ev(() => document.querySelector('.s-discards .stat-l').textContent === 'Bombs' && document.querySelector('.s-discards .stat-v').textContent === '2' && document.querySelector('.s-hands .stat-v').textContent === '4' && document.querySelector('.hud-stats .b-runinfo') && document.querySelector('.hud-stats .b-options')), "the HUD: Hands 4, Bombs 2 (Micatro's discards), Run Info and Options");
		await t.click('.b-select'); E.act(S, { t: 'blind' });
		await idle(t);
		A(await waitFor(() => t.ev(() => document.querySelectorAll('.bb-board .b-bubble').length === 49), 3000) && (await view(t)).keys === keysOf(S) && await t.ev(() => document.querySelectorAll('.bb-board .bb-orb').length === 49 && [...document.querySelectorAll('.bb-board .bb-orb')].every((o) => { const r = o.getBoundingClientRect(); return Math.abs(r.width - r.height) < 2 && getComputedStyle(o).borderRadius === '50%' && /^(A|K|Q|J|10|[2-9])$/.test(o.querySelector('.bb-r').textContent) && /[♠♥♣♦]/.test(o.querySelector('.bb-s').textContent); })), "Select: the board the engine deals for that seed, 49 bubbles, each a round bubble with its rank and suit (owner: 'back to being bubbles')");
		// (owner, 2026-12-12: from a web demo to a triple A game: a glossy sphere in its suit's colour, a soap film at its edge, a shadow on the table, floating)
		A(await t.ev(() => { const col = { h: 'rgb(236, 61, 88)', d: 'rgb(245, 132, 31)', s: 'rgb(74, 91, 224)', c: 'rgb(25, 176, 108)' }; return [...document.querySelectorAll('.bb-board .bb-orb')].every((o) => { const s = (o.className.match(/ s-(\w)/) || [])[1], cs = getComputedStyle(o), cell = o.parentElement; return !!col[s] && cs.backgroundImage.includes(col[s]) && !!o.querySelector(':scope > .bb-film') && /bb-bob/.test(cs.animationName) && getComputedStyle(cell, '::after').content !== 'none' && cs.color === 'rgb(255, 255, 255)'; }); }), 'each bubble is a glossy sphere in its suit\'s colour (hearts red, diamonds orange, spades blue, clubs green), its rank in white, with a soap film at its edge and a shadow on the table, floating');
		A(await t.ev(() => { const w = document.querySelector('.bb-board').getBoundingClientRect(), c = document.querySelector('.b-bubble').getBoundingClientRect(); return w.bottom <= innerHeight && w.right <= innerWidth && c.height >= 44; }) && await t.inView('.b-pop') && await t.inView('.b-bomb') && await t.inView('.b-magnet') && await t.inView('.b-undo'), 'the whole board and its row (Pop Hand, the Inventory box with the Bomb and the Magnet, Undo) fit the window, the bubbles a good size');
		A(await t.ev(() => { const b = document.querySelector('.b-bubble'); return /of (Spades|Hearts|Clubs|Diamonds), column \d, row \d/.test(b.getAttribute('aria-label')); }) && (await hud(t)).target === '300' && await t.ev(() => document.querySelector('.b-bomb .bb-count').textContent === '2' && document.querySelector('.b-magnet .bb-count').textContent === '2' && document.querySelector('.deck-pile .deck-count').textContent === '3/52'), "each bubble says its card; the HUD's blind says 300; 2 Bombs, 2 Magnets; the deck pile counts the 3 cards left to drop in");
		A(await t.ev(() => { const box = document.querySelector('.bb-inv'); return !!box && !!box.querySelector('.b-item.b-bomb') && !!box.querySelector('.b-item.b-magnet') && /Inventory/.test(box.textContent) && !/Items/.test(box.textContent) && document.querySelectorAll('.bb-controls .btn.big').length === 2 && !!document.querySelector('.bb-controls .btn.big.b-undo'); }), "the Bomb and the Magnet are both items, side by side in the box called Inventory (owner, 2026-12-11; not Items, 2026-12-12: the Pokermon mod has an Item type); Pop Hand and Undo are the row's two big buttons");
		await G(t, async () => { const C = await import('/micatro/js/engine/core.js'); C.add_joker('j_joker'); C.E_MANAGER.flush(); window.__bubblebop.refresh(); }); await idle(t);
		A(await t.ev(() => { const B = window.__bubblebop.table.board, j = document.querySelector('.cards-layer .card').getBoundingClientRect(), b = document.querySelector('.bb-board .b-bubble').getBoundingClientRect(); return j.height / B.scale < B.ch * 0.75 && b.height > 40; }), "the jokers row is smaller (its cards at 70%), and the board has the room (owner: 'the joker spot doesn\'t need to be as big')");
		await G(t, async () => { const Eng = await import('/bubblebop/js/engine.js'), g = Eng._G(); const j = g.jokers.cards[0]; j.remove_from_deck(); g.jokers.remove_card(j); window.__bubblebop.refresh(); }); await idle(t);
		// a path drawn with the mouse: a diagonal, then on; nothing is played by drawing
		await mouseDrag(t, [[1, 1], [2, 2], [3, 2], [4, 3]]);
		let tb = await table(t), v0 = await view(t);
		A(JSON.stringify(tb.path) === '[[1,1],[2,2],[3,2],[4,3]]' && tb.hand && v0.hands === 4 && v0.n === 1 && await t.ev(() => document.querySelectorAll('.bb-cell.is-path').length === 4 && document.querySelectorAll('.bb-cell.is-ring').length === 0 && document.querySelector('.bb-cell.is-end').dataset.n === '4'), 'dragging across 4 bubbles (a diagonal step among them) draws the path, numbered; nothing is played yet', tb);
		// (owner, 2026-12-12: "I don't like the bubbles around the selected bubble lighting up": a bubble beside the path looks as one far from it)
		A(await t.ev(() => { const look = (x, y) => { const o = document.querySelector(`.bb-cell[data-x="${x}"][data-y="${y}"] .bb-orb`), cs = getComputedStyle(o); return [o.className.replace(/ s-\w/, ''), cs.boxShadow, cs.filter, cs.transform].join('|'); }; const near = [[0, 0], [0, 1], [0, 2], [1, 0], [2, 1], [3, 3], [5, 3]], far = look(6, 0); return near.every(([x, y]) => look(x, y) === far); }), 'the bubbles round the path are not lit: each beside it looks just as a bubble far from it (owner, 2026-12-12)');
		A((await hud(t)).hand === tb.hand && /^lvl\.1$/.test((await hud(t)).level) && +(await hud(t)).chips > 0 && +(await hud(t)).mult > 0 && !(await t.ev(() => document.querySelector('.b-pop').disabled)), "the HUD's hand box shows its poker hand, level, Chips and Mult, as Micatro's does for the cards picked; Pop Hand is live", await hud(t));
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
		const ids = await G(t, (g, p) => p.map((c) => g.view().board[c[0]][c[1]].id), p5);
		await t.click('.b-pop');
		A(await waitFor(() => t.ev((ids) => ids.every((id) => !!document.querySelector(`.cards-layer .card[data-id="${id}"]`)), ids), 1500), "Pop Hand: the chain's cards rise from the board into Micatro's play row, and are scored there", ids);
		await idle(t);
		let v = await view(t);
		A(r5.ok && v.n === 2 && v.hands === 3 && v.score === E.view(S).score && v.score > 0 && v.keys === keysOf(S) && v.count === 47 && (await table(t)).path.length === 0, "the engine's score, a hand used; 5 bubbles are gone, the 3 spare cards dropped in, and 2 cells stay empty", [v.score, v.count]);
		A(await t.ev((sc) => document.querySelectorAll('.bb-cell.is-empty').length === 2 && document.querySelector('.hs-num').textContent.replace(/,/g, '') === String(sc) && document.querySelector('.s-hands .stat-v').textContent === '3', v.score), "the board shows the 2 gaps; the HUD's round score and hands say so");
		// a tap on the last bubble of a path pops it
		const bp = await bestPath(t);
		for (const c of bp.slice(0, 2)) await tapCell(t, c);
		const two = (await table(t)).path; E.act(S, { t: 'pop', path: two });
		await tapCell(t, two[two.length - 1]);
		A(await t.ev(() => document.querySelectorAll('.bb-burst').length === 2 && document.querySelectorAll('.bb-burst .bb-drop').length === 18), 'each bubble popped bursts where it was: a ring and a spray of drops in its colour');
		await idle(t);
		v = await view(t);
		A(two.length === 2 && v.n === 3 && v.score === E.view(S).score && v.keys === keysOf(S), 'a click on the last bubble of the path pops the chain');
		// the Magnet and the Bomb
		await t.click('.b-magnet');
		A((await table(t)).tool === 'magnet' && await t.ev(() => /Magnet: pick two/.test(document.querySelector('.bb-say').textContent) && document.querySelector('.b-magnet').getAttribute('aria-pressed') === 'true' && document.querySelector('.bb-board').dataset.item === 'magnet' && /magnet|%F0%9F%A7%B2|🧲/i.test(getComputedStyle(document.querySelector('.bb-board')).cursor)), 'Magnet: its button is on, the pointer over the board is the Magnet, and the line under the board says what to do');
		await tapCell(t, [0, 0]); await tapCell(t, [1, 1]); E.act(S, { t: 'magnet', a: [0, 0], b: [1, 1] });
		v = await view(t);
		A(v.keys === keysOf(S) && v.items === 'bomb2,magnet1' && v.hands === E.view(S).hands && (await table(t)).tool === '' && await t.ev(() => document.querySelector('.b-magnet .bb-count').textContent === '1' && !document.querySelector('.bb-board').classList.contains('has-item')), 'two bubbles that touch are swapped for a Magnet (1 left), and the pointer is itself again');
		await t.click('.b-bomb');
		{ const p = await xy(t, [3, 3]); await t.page.mouse.move(p[0], p[1]); await sleep(80); }
		A(await t.ev(() => document.querySelector('.bb-board').dataset.item === 'bomb' && document.querySelectorAll('.bb-cell.is-blast').length === 9 && document.querySelector('.bb-cell[data-x="3"][data-y="3"]').classList.contains('is-blast')), 'Bomb: the pointer is the Bomb, and the 9 bubbles it would clear are shown under it');
		await tapCell(t, [1, 1]); E.act(S, { t: 'bomb', at: [1, 1] }); await idle(t);
		v = await view(t);
		A(v.keys === keysOf(S) && v.items === 'bomb1,magnet1' && await t.ev(() => !document.querySelector('.b-bomb').disabled && document.querySelector('.b-bomb .bb-count').textContent === '1' && document.querySelector('.s-discards .stat-v').textContent === '1'), "Bomb: the bubble clicked and the 8 around it are gone; one Bomb is left (the HUD's Bombs say 1)");
		// the blind beaten, Micatro's cash-out and shop
		for (let i = 0; i < 6 && (await view(t)).phase === 'play'; i++) { const path = await bestPath(t); await mouseDrag(t, path); E.act(S, { t: 'pop', path }); await t.click('.b-pop'); await idle(t); }
		A((await view(t)).phase === 'eval' && await waitFor(() => t.ev(() => !!document.querySelector('.eval-panel .b-cashout') && /Remaining Hands/.test(document.querySelector('.eval-panel').textContent) && !/Discards/.test(document.querySelector('.eval-panel').textContent)), 3000), "the blind beaten: Micatro's cash-out (its rows: the blind, the hands left; Bombs, never discards)");
		await t.click('.b-cashout'); E.act(S, { t: 'cash' }); await idle(t);
		v = await view(t);
		A(v.phase === 'shop' && v.dollars === E.view(S).dollars && await waitFor(() => t.ev(() => !!document.querySelector('.shop-panel .shop-sign') && !!document.querySelector('.shop-panel .b-next') && !!document.querySelector('.shop-panel .b-reroll') && document.querySelectorAll('.cards-layer .card').length >= 4 && document.querySelectorAll('.bb-shopitems .b-offer').length === 3), 3000), "Cash Out: Micatro's shop scene (its sign, Next Round, Reroll, the cards and packs on its shelves), with the inventory's three offers beside it");
		A(t.errors.length === 0, 'no page errors', t.errors.slice(0, 3));
		await t.close();
	}

	// ================= touch: a phone held upright, and on its side =================
	for (const [name, vp] of [['phone upright', PORTRAIT], ['phone on its side', LANDSCAPE]]) {
		const seed = 'ui-touch-' + vp.width, S = E.create(seed);
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=' + seed, { vp });
		await t.ready();
		await t.click('.b-new'); await waitFor(() => t.has('.b-select'), 3000); await press(t, '.b-select'); E.act(S, { t: 'blind' }); await idle(t);
		A(await waitFor(() => t.has('.bb-board .b-bubble'), 3000) && (await view(t)).keys === keysOf(S), `${name}: a run is started and the blind taken by touch (Micatro's Select)`);
		const fit = await t.ev(() => { const b = document.querySelector('.bb-board').getBoundingClientRect(), c = document.querySelector('.b-bubble').getBoundingClientRect(); return { inW: b.left >= 0 && b.right <= innerWidth + 1, inH: b.bottom <= innerHeight + 1, bubble: Math.round(c.height), hscroll: document.documentElement.scrollWidth > innerWidth + 1 }; });
		A(fit.inW && fit.inH && !fit.hscroll && fit.bubble >= (vp.width < 500 ? 36 : 22), `${name}: the board fits the screen with no scrolling; a bubble is ${fit.bubble} px tall`, fit);
		A(await t.inView('.bb-board') && await t.inView('.b-pop') && await t.inView('.b-undo') && await t.inView('.b-magnet') && await t.inView('.b-bomb') && await t.inView('.hud-blind'), `${name}: the HUD, the whole board, Pop Hand, Undo and the items are on the screen together`);
		// a path drawn with a finger, a diagonal in it: the bubbles beside the line are not taken
		await touchDrag(t, [[2, 2], [3, 3], [4, 4], [4, 5]]);
		A(JSON.stringify((await table(t)).path) === '[[2,2],[3,3],[4,4],[4,5]]' && (await view(t)).n === 1, `${name}: a finger dragged along a diagonal and up takes exactly those 4 bubbles, and plays nothing`, (await table(t)).path);
		await touchDrag(t, [[4, 5], [4, 4]]);
		A((await table(t)).path.length === 3, `${name}: dragging back takes the last one off`);
		const tp = (await table(t)).path; E.act(S, { t: 'pop', path: tp });
		await press(t, '.b-pop'); await idle(t);
		A((await view(t)).keys === keysOf(S) && (await view(t)).hands === 3, `${name}: Pop Hand plays the chain`);
		const bp = await bestPath(t);
		for (const c of bp) await tapCell(t, c);
		A(JSON.stringify((await table(t)).path) === JSON.stringify(bp), `${name}: tapping bubbles one at a time builds the same path`);
		await tapCell(t, bp[bp.length - 1]); E.act(S, { t: 'pop', path: bp }); await idle(t);
		A((await view(t)).keys === keysOf(S) && (await view(t)).score === E.view(S).score, `${name}: a tap on its last bubble pops it`);
		if ((await view(t)).phase === 'play') {
			await press(t, '.b-bomb'); await tapCell(t, [5, 1]); E.act(S, { t: 'bomb', at: [5, 1] }); await idle(t);
			A((await view(t)).keys === keysOf(S), `${name}: Bomb, then a tap: that bubble and the ones around it are gone`);
		}
		for (let i = 0; i < 6 && (await view(t)).phase === 'play'; i++) { const path = await bestPath(t); for (const c of path) await tapCell(t, c); await press(t, '.b-pop'); E.act(S, { t: 'pop', path }); await idle(t); }
		A((await view(t)).phase === 'eval' && await waitFor(() => t.inView('.b-cashout'), 3000), `${name}: the blind is beaten by touch; Cash Out is on the screen`);
		await press(t, '.b-cashout'); E.act(S, { t: 'cash' }); await idle(t);
		A((await view(t)).phase === 'shop' && await waitFor(() => t.ev(() => [...document.querySelectorAll('.bb-shopitems .b-offer')].every((b) => { const r = b.getBoundingClientRect(); return r.height >= 34 && r.bottom <= innerHeight + 1; }) && document.querySelectorAll('.bb-shopitems .b-offer').length === 3), 3000) && await t.inView('.shop-panel .b-next'), `${name}: the shop scene is on the screen, its items tall enough to tap`);
		await press(t, '.bb-shopitems .b-offer[data-i="0"]'); E.act(S, { t: 'buy', i: 0 });
		await press(t, '.shop-panel .b-next'); E.act(S, { t: 'next' }); await idle(t);
		A((await view(t)).phase === 'blind' && (await view(t)).dollars === E.view(S).dollars && await waitFor(() => t.ev(() => /Big Blind/.test(document.querySelector('.blind-col.st-select').textContent)), 3000), `${name}: an item bought and Next Round, by touch: the Big Blind is on offer`);
		A(t.errors.length === 0, `${name}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}

	// ================= face-down bubbles (The House), on a phone =================
	{
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=tune-0', { vp: PORTRAIT });
		await t.ready(); await t.click('.b-new');
		await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'); Eng._G().GAME.round_resets.blind_choices.Boss = 'bl_house'; });
		for (let i = 0; i < 60; i++) { const ph = await G(t, (g) => g.S.phase), lv = await G(t, (g) => g.S.level); if (ph === 'blind' && lv === 3) break; if (ph === 'shop') await G(t, (g) => { g.act({ t: 'next' }); }); else await G(t, step, 'best'); }
		await G(t, (g) => { g.act({ t: 'blind' }); }); await idle(t);
		A(await waitFor(() => t.ev(() => document.querySelectorAll('.bb-cell.is-down').length === 49), 4000) && await t.ev(() => /The House/.test(document.querySelector('.hb-name').textContent)), "The House: the 49 bubbles of its first board are drawn face-down (the HUD's blind says The House)");
		A(await t.ev(() => [...document.querySelectorAll('.bb-cell.is-down')].every((b) => /^face-down bubble, column \d, row \d$/.test(b.getAttribute('aria-label')) && !b.dataset.key && +b.dataset.id < 0)), 'a face-down bubble says only where it is: its card is not in the page');
		await touchDrag(t, [[1, 1], [2, 2], [3, 2]]);
		A((await table(t)).path.length === 3 && (await hud(t)).hand === '????' && !(await t.ev(() => document.querySelector('.b-pop').disabled)), "a finger can draw a path through them; the HUD's hand box says ????");
		await press(t, '.b-pop'); await idle(t);
		const v = await view(t);
		A(v.last && v.last.hand && v.last.n === 3 && await t.ev(() => document.querySelectorAll('.bb-cell.is-down').length === 46 && document.querySelectorAll('.b-bubble:not(.is-down)').length === 3), 'popped, the chain is scored as the hand it was (' + (v.last && v.last.hand) + '); the 3 bubbles that drop in are face up', v.last);
		A(t.errors.length === 0, 'no page errors', t.errors.slice(0, 3));
		await t.close();
	}

	// ================= a run that ends; a guest's stars; its replay; a reload =================
	{
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=ui-end');
		await t.ready(); await t.click('.b-new');
		await G(t, (g) => { g.act({ t: 'blind' }); });
		for (let i = 0; i < 12 && (await G(t, step, 'best')) === 'play'; i++) { /* the Small Blind */ }
		await G(t, (g) => { g.act({ t: 'next' }); g.act({ t: 'blind' }); g.act({ t: 'pop', path: [[0, 0]] }); }); await idle(t);
		const mid = await view(t);
		A(mid.phase === 'play' && mid.level === 2 && mid.hands === 3, 'a run on its second blind, one hand played');
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(await t.has('.b-continue'), 'after a reload the menu offers Continue');
		await t.click('.b-continue'); await idle(t);
		const back = await view(t);
		A(JSON.stringify(back) === JSON.stringify(mid) && await waitFor(() => t.ev(() => document.querySelectorAll('.bb-board .b-bubble').length > 40), 3000), 'Continue resumes the run exactly where it stood: the same board, score, hands and items, on the table');
		for (let i = 0; i < 12 && (await G(t, step, 'worst')) === 'play'; i++) { /* out of hands */ }
		A(await waitFor(() => t.has('.sr-over'), 6000) && (await view(t)).phase === 'lost' && await t.ev(() => /Run over/.test(document.querySelector('.sr-over').textContent) && /Big Blind on ante 1 needed 450/.test(document.querySelector('.sr-over').textContent)), 'the hands run out on the Big Blind: the run is over, and the end screen says what it needed');
		A(await t.ev(() => { const e = document.getElementById('sr-over-stars'); return e.dataset.pay === 'practice' || e.dataset.pay === 'guest'; }) && await G(t, (g) => g.wallet()) === 0, 'a guest is paid no stars for it (stars are earned on the account)');
		A(await t.ev(() => JSON.parse(localStorage.getItem('magepunk_bubblebop_replays_v1')).length) === 1 && await t.has('.b-watch-replay'), 'its replay is kept on the device, and offered');
		await t.click('.b-over-menu');
		A(await waitFor(() => t.has('.sr-menu .b-new'), 2000) && await t.ev(() => !document.body.classList.contains('sr-full') && !document.querySelector('#stage')), 'Menu: back on the menu screen; the table is put away');
		A(t.errors.length === 0, 'no page errors', t.errors.slice(0, 3));
		await t.close();
	}
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
