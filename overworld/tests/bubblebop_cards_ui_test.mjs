// bubblebop_cards_ui_test.mjs — BUBBLEBOP'S PLANETS, PACKS AND TAROTS in a real browser, with each control (the mouse,
// a finger on a phone, the keyboard only, a controller only): a planet bought and used; booster packs opened, taken
// from and skipped; a tarot used on bubbles picked on the board, during a blind and in an open Arcana pack.
// (The jokers, long chains and the jump are in bubblebop_shop_ui_test.mjs: a suite has 300 s in the gate.)
//   node overworld/tests/bubblebop_cards_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
import * as E from '../../bubblebop/js/solo.js';
import { step } from './bubblebop_lib.mjs';

const PORT = 9869;
const T = counter(), A = T.A;
const openBB = (b, p, id, q, o = {}) => openGame(b, p, id, q, { ...o, storage: { magepunk_bubblebop_mods_v1: JSON.stringify({ pages: false, mods: [], off: {} }), ...(o.storage || {}) } });   // (these checks were written before Pages: they play with the Mods menu's Pages switch off)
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
	await waitFor(() => t.still(sel), 1500);   // (a dialog rises into place: the tap waits until the control has stopped moving)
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
	// ================= planets and booster packs, with each control =================
	for (const how of ['mouse', 'key', 'pad', 'touch']) {
		const tag = { mouse: 'mouse', key: 'keyboard only', pad: 'controller only', touch: 'touch (a phone)' }[how] + ': planets and packs';
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=pl-0', { pad: how === 'pad', vp: how === 'touch' ? PORTRAIT : undefined });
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
	// ================= tarots: bubbles picked for a card, with each control =================
	// (a seed whose first shop has an Arcana pack holding a tarot that changes cards: found here, played the same on the page)
	let arc = null;
	for (let k = 0; k < 60 && !arc; k++) {
		const S = E.create('ta-' + k), H = { E, S, view: () => E.view(S), act: (a) => E.act(S, a) };
		for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind */ }
		const pi = E.view(S).packs.findIndex((x) => /Arcana/.test(x.name)); if (pi < 0) continue;
		const Eng = await import('../../bubblebop/js/engine.js'); Eng._G().GAME.dollars = 99;
		if (!E.act(S, { t: 'pack', i: pi }).ok) continue;
		const ti = E.view(S).pack.cards.findIndex((c) => c.pick && c.pick.max >= 2 && c.key !== 'c_death' && c.key !== 'c_hanged_man' && c.key !== 'c_strength');
		if (ti >= 0) arc = { seed: 'ta-' + k, pi, ti, card: E.view(S).pack.cards[ti] };
	}
	A(!!arc, 'a seed whose first shop sells an Arcana pack with a tarot that changes cards', arc);
	for (const how of ['mouse', 'key', 'pad', 'touch']) {
		const tag = { mouse: 'mouse', key: 'keyboard only', pad: 'controller only', touch: 'touch (a phone)' }[how] + ': tarots';
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=' + arc.seed, { pad: how === 'pad', vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		await G(t, (g) => { g.act({ t: 'blind' }); });
		// (the test hands the run The Magician and Death)
		await t.ev(async () => { const C = await import('/micatro/js/engine/core.js'), Eng = await import('/bubblebop/js/engine.js'), g = Eng._G(); for (const k of ['c_magician', 'c_death']) { const c = C.create_card('Tarot', g.consumeables, null, null, null, null, k); c.add_to_deck(); g.consumeables.emplace(c); } C.E_MANAGER.flush(); window.__bubblebop.refresh(); });
		const focusOn = async (sel) => { for (const dir of ['down', 'up']) for (let i = 0; i < 16; i++) { if (await t.ev((s) => { const f = document.querySelector('.is-focus'); return !!f && f.matches(s); }, sel)) return true; await t.press(dir, how); } return false; };
		const go = async (sel) => { if (how === 'mouse') return t.click(sel); if (how === 'touch') return press(t, sel); await focusOn(sel); await t.press('confirm', how); };
		const take = async (c) => { if (how === 'key' || how === 'pad') { await walk(t, how, c); await t.press('confirm', how); } else await tapCell(t, c); };
		const pk = () => G(t, (g) => ({ picks: g.table.picks, card: g.table.cardPick, tool: g.table.tool }));
		if (how === 'mouse') await t.click('.b-mycard'); else if (how === 'touch') await press(t, '.b-jokers'); else await t.press('prev', how);
		A(await waitFor(() => t.has('.bb-jmodal'), 2000) && await t.ev(() => { const rows = [...document.querySelectorAll('.bb-jrow.is-card')]; return rows.length === 2 && /picked bubbles to Lucky bubbles/.test(rows[0].textContent) && rows[0].querySelector('.b-use').textContent === 'Use on bubbles' && /1st becomes a copy of the 2nd/.test(rows[1].textContent); }), `${tag}: the dialog shows The Magician and Death in the board's words, each with "Use on bubbles"`);
		await go('.b-use[data-i="0"]');
		let p = await pk();
		A(!(await t.has('.bb-jmodal')) && p.tool === 'card' && p.card.name === 'The Magician' && p.card.max === 2 && await t.ev(() => /The Magician/.test(document.querySelector('.bb-say').textContent) && /pick 1 to 2 bubbles/.test(document.querySelector('.bb-say').textContent) && document.querySelector('.b-usepick').disabled && !!document.querySelector('.b-cancelpick') && !document.querySelector('.b-pop')), `${tag}: "Use on bubbles" closes the dialog and the board asks for 1 to 2 bubbles (Use waits, Cancel is there)`, p);
		await take([1, 1]); await take([5, 4]);
		p = await pk();
		A(JSON.stringify(p.picks) === '[[1,1],[5,4]]' && await t.ev(() => { const a = document.querySelector('.bb-cell[data-x="1"][data-y="1"]'), b = document.querySelector('.bb-cell[data-x="5"][data-y="4"]'); return a.classList.contains('is-pick') && a.dataset.pick === '1' && b.classList.contains('is-pick') && b.dataset.pick === '2' && !document.querySelector('.b-usepick').disabled && /2 picked/.test(document.querySelector('.bb-say').textContent); }), `${tag}: two bubbles that do not touch are picked, numbered in the order picked; Use is ready`, p.picks);
		await take([3, 6]);
		A((await pk()).picks.length === 2, `${tag}: a third is not taken (The Magician takes 2 at the most)`);
		await take([5, 4]); await take([6, 0]);
		A(JSON.stringify((await pk()).picks) === '[[1,1],[6,0]]', `${tag}: picking a picked bubble again lets it go; another takes its place`);
		if (how === 'key' || how === 'pad') await t.press('secondary', how); else await press(t, '.b-usepick');
		let v = await G(t, (g) => g.view());
		A(v.board[1][1].enh === 'Lucky Card' && v.board[6][0].enh === 'Lucky Card' && !v.board[5][4].enh && v.cards.length === 1 && (await pk()).tool === '' && await t.ev(() => /Lucky/.test(document.querySelector('.bb-cell[data-x="1"][data-y="1"] .bb-tag').textContent) && !!document.querySelector('.b-pop') && !document.querySelector('.b-usepick')), `${tag}: Use makes those two bubbles Lucky (they show it), the card is spent, and the board is back to chains`);
		// Death, begun and cancelled
		if (how === 'mouse') await t.click('.b-mycard'); else if (how === 'touch') await press(t, '.b-jokers'); else await t.press('prev', how);
		await waitFor(() => t.has('.bb-jmodal'), 2000); await go('.b-use[data-i="0"]');
		await take([2, 2]);
		A((await pk()).card.name === 'Death' && await t.ev(() => document.querySelector('.b-usepick').disabled && /pick 2 bubbles/.test(document.querySelector('.bb-say').textContent)), `${tag}: Death asks for 2 bubbles; with 1 picked, Use still waits`);
		if (how === 'key' || how === 'pad') await t.press('cancel', how); else await press(t, '.b-cancelpick');
		v = await G(t, (g) => g.view());
		A((await pk()).tool === '' && v.cards.length === 1 && v.cards[0].key === 'c_death' && await t.has('.b-pop'), `${tag}: Cancel puts the card back unused`);
		// an Arcana pack: its board, and a tarot of it used on picked bubbles
		for (let i = 0; i < 30 && (await G(t, step, 'best')) !== 'shop'; i++) { /* the Small Blind */ }
		await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'); Eng._G().GAME.dollars = 99; window.__bubblebop.refresh(); });
		await go('.b-pack[data-i="' + arc.pi + '"]');
		v = await G(t, (g) => g.view());
		A(v.phase === 'pack' && await waitFor(() => t.has('.bb-board'), 2000) && await t.ev(() => document.querySelectorAll('.b-bubble').length === 7 && document.querySelectorAll('.bb-cell').length === 7 && document.querySelector('.bb-board').classList.contains('is-row') && !!document.querySelector('.bb-pack') && !document.querySelector('.b-pop') && !document.querySelector('.b-bomb')), `${tag}: an Arcana pack opens with its cards and one row of 7 bubbles to pick from (no Pop, no items)`);
		A(await t.ev((i) => /Pick/.test(document.querySelector('.b-take[data-i="' + i + '"] .bb-price').textContent), arc.ti), `${tag}: a tarot of the pack that changes cards is marked Pick`);
		await go('.b-take[data-i="' + arc.ti + '"]');
		p = await pk();
		A(p.tool === 'card' && p.card.src === 'pack' && p.card.name === arc.card.name && !(await t.has('.bb-pack')) && await t.has('.b-usepick'), `${tag}: choosing it turns to the board: pick bubbles for ${arc.card.name}`, p);
		const before = [v.board[2][0], v.board[4][0]];
		await take([2, 0]); await take([4, 0]);
		if (how === 'key' || how === 'pad') await t.press('secondary', how); else await press(t, '.b-usepick');
		v = await G(t, (g) => g.view());
		const Eng = await t.ev(async (ids) => { const Eng = await import('/bubblebop/js/engine.js'); return Eng._G().playing_cards.filter((c) => ids.includes(c.sort_id)).map((c) => ({ enh: c.ability.name, suit: c.base.suit })); }, before.map((c) => c.id));
		A((v.phase === 'shop' || v.phase === 'pack') && Eng.length === 2 && Eng.every((c, i) => c.enh !== 'Default Base' || c.suit !== before[i].suit), `${tag}: Use changes the two bubbles picked (${arc.card.name}); the pack moves on`, [v.phase, Eng, before.map((c) => c.suit)]);
		if (v.phase === 'pack') { await go('.b-skip'); v = await G(t, (g) => g.view()); }
		A(v.phase === 'shop' && !(await t.has('.bb-board')) && await t.has('.b-next'), `${tag}: with the pack closed the board is gone and the shop is back`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
	// ================= spectrals: one bubble picked; a random 3 x 3 of the board =================
	for (const how of ['mouse', 'touch', 'key']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)', key: 'keyboard only' }[how] + ': spectrals';
		const t = await openBB(browser, PORT, 'bubblebop', '?seed=sp-1', { vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready(); await t.click('.b-new');
		await G(t, (g) => { g.act({ t: 'blind' }); });
		await t.ev(async () => { const C = await import('/micatro/js/engine/core.js'), Eng = await import('/bubblebop/js/engine.js'), g = Eng._G(); for (const k of ['c_deja_vu', 'c_sigil']) { const c = C.create_card('Spectral', g.consumeables, null, null, null, null, k); c.add_to_deck(); g.consumeables.emplace(c); } C.E_MANAGER.flush(); window.__bubblebop.refresh(); });
		const focusOn = async (sel) => { for (const dir of ['down', 'up']) for (let i = 0; i < 16; i++) { if (await t.ev((s) => { const f = document.querySelector('.is-focus'); return !!f && f.matches(s); }, sel)) return true; await t.press(dir, how); } return false; };
		const go = async (sel) => { if (how === 'mouse') return t.click(sel); if (how === 'touch') return press(t, sel); await focusOn(sel); await t.press('confirm', how); };
		const open = async () => { if (how === 'mouse') await t.click('.b-mycard'); else if (how === 'touch') await press(t, '.b-jokers'); else await t.press('prev', how); return waitFor(() => t.has('.bb-jmodal'), 2000); };
		A(await open() && await t.ev(() => { const rows = [...document.querySelectorAll('.bb-jrow.is-card')]; return rows.length === 2 && /Red Seal to 1 picked bubble$/.test(rows[0].querySelector('small').textContent) && rows[0].querySelector('.b-use').textContent === 'Use on bubbles' && /random 3 x 3 of the board/.test(rows[1].textContent) && rows[1].querySelector('.b-use').textContent === 'Use'; }), `${tag}: Deja Vu asks for a picked bubble ("Use on bubbles"); Sigil, which acts on a random 3 x 3, has a plain Use`);
		await go('.b-use[data-i="1"]');
		let v = await G(t, (g) => g.view());
		const suits = {}; v.board.flat().forEach((c) => { suits[c.suit] = (suits[c.suit] || 0) + 1; });
		A(v.cards.length === 1 && v.cards[0].key === 'c_deja_vu' && !(await t.has('.bb-jmodal')) && Math.max(...Object.values(suits)) >= 15, `${tag}: Sigil is used at once: a 3 x 3 of the board is one suit now, and the dialog closes onto the board`, suits);
		await open(); await go('.b-use[data-i="0"]');
		if (how === 'key') { await walk(t, how, [4, 2]); await t.press('confirm', how); await t.press('secondary', how); } else { await tapCell(t, [4, 2]); await press(t, '.b-usepick'); }
		v = await G(t, (g) => g.view());
		A(v.board[4][2].seal === 'Red' && v.cards.length === 0 && await t.ev(() => !!document.querySelector('.bb-cell[data-x="4"][data-y="2"] .bb-seal.seal-red')), `${tag}: Deja Vu puts a Red Seal on the bubble picked, and the bubble shows it`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
