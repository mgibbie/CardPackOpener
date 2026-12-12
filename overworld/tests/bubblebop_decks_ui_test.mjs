// bubblebop_decks_ui_test.mjs — BUBBLEBOP'S DECK PICKER in a real browser, with each control (the mouse, a finger on a
// phone, the keyboard only, a controller only). Owner, 2026-12-11: "add a deck picker"; every deck open from the start;
// the Red Deck is the default. The menu's Deck button says the deck; the picker lists Balatro's fifteen, 4 to a page,
// each with its picture and its words for the board; a deck picked is kept, the next run is played on it, and its
// Jokers dialog names it. With a mod on, the mod's decks join the list.
//   node overworld/tests/bubblebop_decks_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT } from './solo_game_lib.mjs';
import { RULES_REV } from '../../bubblebop/js/solo.js';
// (the record head's letter for the rules now in force: a new revision moves it)
const REV = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[RULES_REV];

const PORT = 9873;
const T = counter(), A = T.A;
const server = await guestServer(PORT);
const browser = await launch();
const G = (t, fn, ...args) => t.ev(new Function('args', 'return (' + fn.toString() + ')(window.__bubblebop, ...args)'), args);
/** A finger on a control that is on the screen: a tap where it is, once it has stopped moving (a dialog rises into place). */
async function press(t, sel) {
	if (!t.vp.hasTouch || !(await t.inView(sel))) return t.click(sel);
	await waitFor(() => t.still(sel), 1500);
	const c = await t.ev((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
	await t.page.touchscreen.tap(c[0], c[1]); await sleep(200); return true;
}

try {
	for (const how of ['mouse', 'key', 'pad', 'touch']) {
		const tag = { mouse: 'mouse', key: 'keyboard only', pad: 'controller only', touch: 'touch (a phone)' }[how];
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=deck-ui', { pad: how === 'pad', vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready();
		const focusOn = async (sel) => { for (const dir of ['down', 'up']) for (let i = 0; i < 24; i++) { if (await t.ev((s) => { const f = document.querySelector('.is-focus'); return !!f && f.matches(s); }, sel)) return true; await t.press(dir, how); } return false; };
		const go = async (sel) => { if (how === 'mouse') return t.click(sel); if (how === 'touch') return press(t, sel); await focusOn(sel); await t.press('confirm', how); };
		const prefs = () => t.ev(() => JSON.parse(localStorage.getItem('magepunk_bubblebop_mods_v1') || '{}'));
		const pageIs = (s) => waitFor(() => t.ev((s) => { const p = document.querySelector('.bb-deckspageno'); return !!p && p.textContent === s; }, s), 3000);

		A(await t.ev(() => document.querySelector('.b-deck').textContent === 'Deck: Red Deck'), `${tag}: the menu's Deck button says the Red Deck`);
		await go('.b-deck');
		A(await waitFor(() => t.has('.bb-decksmodal'), 2000) && await pageIs('1 / 4') && await t.ev(() => [...document.querySelectorAll('.b-deck-row')].map((r) => r.querySelector('b').textContent + ':' + r.querySelector('.b-deck-pick').textContent).join('|') === 'Red Deck:Picked|Blue Deck:Pick|Yellow Deck:Pick|Green Deck:Pick' && document.querySelector('.b-deck-row small').textContent === '+1 Bomb every round' && document.querySelector('.b-decks-prev').disabled), `${tag}: Deck lists Balatro's decks 4 to a page, the Red Deck picked, each in the board's words (+1 Bomb every round)`);
		A(await waitFor(() => t.ev(() => [...document.querySelectorAll('.b-deck-row')].every((r) => { const c = r.querySelector('canvas.bb-cardart[data-art="ok"]'); if (!c) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n > 2000; })), 15000), `${tag}: each deck has its picture`);
		await go('.b-decks-next'); await pageIs('2 / 4'); await go('.b-decks-next');
		A(await pageIs('3 / 4') && await t.ev(() => !!document.querySelector('.b-deck-pick[data-deck="b_painted"]')), `${tag}: ▶ twice shows the third page (the Painted Deck)`);
		await go('.b-deck-pick[data-deck="b_painted"]');
		A(await waitFor(() => t.ev(() => { const b = document.querySelector('.b-deck-pick[data-deck="b_painted"]'); return !!b && b.textContent === 'Picked' && b.getAttribute('aria-pressed') === 'true' && document.querySelectorAll('.b-deck-pick[aria-pressed="true"]').length === 1; }), 3000) && (await prefs()).deck === 'b_painted' && await pageIs('3 / 4'), `${tag}: the Painted Deck is picked (the only one), the choice is kept, and the list stays on its page`, await prefs());
		if (how === 'mouse' || how === 'touch') await go('.bb-decksmodal .bal-back'); else await t.press('cancel', how);
		A(await waitFor(() => t.ev(() => !document.querySelector('.bb-decksmodal') && document.querySelector('.b-deck').textContent === 'Deck: Painted Deck'), 3000), `${tag}: Back: the menu's Deck button now says the Painted Deck`);
		// a run on it
		await go('.b-new');
		const v = await G(t, (g) => g.view()), acts = await G(t, (g) => g.S.acts);
		A(v.runDeck && v.runDeck.key === 'b_painted' && v.jokerSlots === 4 && new RegExp('^v' + REV + '[EF]AL').test(acts), `${tag}: New Run is played on the Painted Deck (4 joker slots); the run's record says so`, [v.runDeck, v.jokerSlots, acts]);
		A(await waitFor(() => G(t, (g) => g.table.board.backKey === 'b_painted'), 3000) && await t.ev(() => document.querySelector('.area-lbl').textContent === '0/4'), `${tag}: on the table the deck pile is the Painted Deck's back, and the jokers row holds 4 (0/4)`);
		// the picker opens on the page of the deck picked
		await G(t, (g) => g.toMenu()); await go('.b-deck');
		A(await waitFor(() => t.has('.bb-decksmodal'), 2000) && await pageIs('3 / 4'), `${tag}: Deck opens again on the page of the deck picked`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
	// ---- with a mod on, its decks join the list; a mod's deck picked with its mod then turned off is the Red Deck again
	for (const how of ['mouse', 'touch']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)' }[how] + ': a mod\'s decks';
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=deck-mod', { vp: how === 'touch' ? PORTRAIT : undefined, storage: { magepunk_bubblebop_mods_v1: JSON.stringify({ pages: false, mods: ['mikas'], off: {}, deck: 'b_mmc_prime' }) } });
		await t.ready();
		const go = async (sel) => (how === 'mouse' ? t.click(sel) : press(t, sel));
		A(await t.ev(() => document.querySelector('.b-deck').textContent === 'Deck: Prime Deck'), `${tag}: with Mika's on and its Prime Deck picked, the menu says so`);
		await go('.b-deck');
		A(await waitFor(() => t.has('.bb-decksmodal'), 2000) && await t.ev(() => /^\d \/ 6$/.test(document.querySelector('.bb-deckspageno').textContent) && !!document.querySelector('.b-deck-pick[data-deck="b_mmc_prime"][aria-pressed="true"]') && /practice/.test(document.querySelector('.bb-decks').textContent)), `${tag}: the list has Mika's 7 decks after Balatro's (6 pages), opens on the Prime Deck, and says a mod's deck is practice`);
		await go('.bb-decksmodal .bal-back'); await go('.b-new');
		const v = await G(t, (g) => g.view());
		A(v.runDeck.key === 'b_mmc_prime' && v.opts.mods.join() === 'mikas' && v.jokers.some((j) => /Prime Time/.test(j.name)), `${tag}: New Run is played on the Prime Deck with Mika's on (it starts with Prime Time)`, [v.runDeck, v.jokers.map((j) => j.name)]);
		// Mika's turned off: its deck cannot be played on
		await G(t, (g) => g.toMenu()); await go('.b-mods'); await waitFor(() => t.has('.bb-modsmodal'), 2000);
		for (let i = 0; i < 3 && !(await t.has('.b-mod[data-mod="mikas"]')); i++) await go('.b-mods-next');
		await go('.b-mod[data-mod="mikas"]'); await waitFor(() => t.ev(() => document.querySelector('.b-mod[data-mod="mikas"]').textContent === 'Off'), 5000);
		await go('.bb-modsmodal .bal-back');
		A(await waitFor(() => t.ev(() => document.querySelector('.b-deck').textContent === 'Deck: Red Deck'), 3000), `${tag}: Mika's turned off: the menu's deck is the Red Deck again`);
		await t.ev(() => { const b = document.querySelector('.b-new-yes'); if (b) b.click(); }); await go('.b-new'); if (await t.has('.b-new-yes')) await go('.b-new-yes');
		const w = await G(t, (g) => g.view());
		A(w.runDeck.key === 'b_red' && w.opts.mods.length === 0, `${tag}: and the next run is played on it, with no mod`, [w.runDeck, w.opts]);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
