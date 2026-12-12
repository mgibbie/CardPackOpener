// bubblebop_mods_ui_test.mjs — BUBBLEBOP'S MODS MENU AND PAGES in a real browser, with each control (the mouse, a finger
// on a phone, the keyboard only, a controller only), as a player meets them: Pages on by default. The Mods menu lists
// Pages with its switch; a blind taken shows its 3 Pages and one is picked; switched off, the next run has none, and the
// choice is kept. (Plans/BUBBLEBOP_MODS_PLAN.md, stage 1. The mods themselves join this suite.)
//   node overworld/tests/bubblebop_mods_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
import * as E from '../../bubblebop/js/solo.js';
import { step } from './bubblebop_lib.mjs';
import { idle, area, tapCard } from './bubblebop_ui_lib.mjs';
import fs from 'node:fs';
const HAS_ART = fs.existsSync(new URL('../../micatro/mods/pokermon/assets/2x', import.meta.url));   // (gitignored: fetched by tools/cloud/fetch-assets.mjs)

const PORT = 9870;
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
	// ================= Pages, and the Mods menu, with each control (a player's own page: Pages are on by default) =================
	// (a seed whose first blind offers Pages)
	let pgSeed = null; for (let k = 0; k < 60 && !pgSeed; k++) { const S = E.create('pg-' + k, undefined, { pages: true }); E.act(S, { t: 'blind' }); if (S.phase === 'pages') pgSeed = 'pg-' + k; }
	A(!!pgSeed, 'a seed whose first blind offers Pages', pgSeed);
	for (const how of ['mouse', 'key', 'pad', 'touch']) {
		const tag = { mouse: 'mouse', key: 'keyboard only', pad: 'controller only', touch: 'touch (a phone)' }[how] + ': Pages';
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=' + pgSeed, { pad: how === 'pad', vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready();
		const focusOn = async (sel) => { for (const dir of ['down', 'up']) for (let i = 0; i < 12; i++) { if (await t.ev((s) => { const f = document.querySelector('.is-focus'); return !!f && f.matches(s); }, sel)) return true; await t.press(dir, how); } return false; };
		const go = async (sel) => { if (how === 'mouse') return t.click(sel); if (how === 'touch') return press(t, sel); await focusOn(sel); await t.press('confirm', how); };
		// the Mods menu: Pages, on by default
		A(await t.has('.b-mods'), `${tag}: the main menu has Mods`);
		await go('.b-mods');
		A(await waitFor(() => t.has('.bb-modsmodal'), 2000) && await t.ev(() => { const b = document.querySelector('.b-mod-pages'); return b.textContent === 'On' && b.getAttribute('aria-checked') === 'true' && /Pages/.test(document.querySelector('.bb-modrow').textContent) && /pick 1 of 3 Pages/.test(document.querySelector('.bb-modrow').textContent); }), `${tag}: Mods lists Pages with what they are, switched On (the default)`);
		if (how === 'mouse' || how === 'touch') await go('.bb-modsmodal .bal-back'); else await t.press('cancel', how);
		// a run: the blind taken, a Page picked
		await go('.b-new'); await waitFor(() => t.has('.b-select'), 3000); await sleep(600);
		if (how === 'mouse' || how === 'touch') await go('.b-select'); else await t.press('prev', how);
		await idle(t);
		let v = await G(t, (g) => g.view());
		A(v.phase === 'pages' && v.opts.pages === true && await waitFor(() => t.ev(() => document.querySelectorAll('.page-card').length === 3 && [...document.querySelectorAll('.page-card')].every((b) => b.querySelector('.pg-name').textContent.length > 3) && !!document.querySelector('.b-pick-page')), 3000) && await t.ev(() => document.querySelector('.bb-board').hidden), `${tag}: taking the blind shows Micatro's Pages screen: its 3 Pages, each with its name and what it does, and Choose; no board yet`);
		const want = v.pages[1];
		if (how === 'mouse' || how === 'touch') { await go('.page-card[data-page="1"]'); await go('.b-pick-page'); }
		else {
			// (the reticle to the second Page: confirm raises it, the second shoulder button chooses it)
			const onP1 = () => t.ev(() => { const f = window.__micatroPad.focus; return !!f && !!f.el && f.el.dataset.page === '1'; });
			for (let i = 0; i < 5 && !(await onP1()); i++) await t.press('right', how);
			await t.press('confirm', how); await t.press('next', how);
		}
		await idle(t);
		v = await G(t, (g) => g.view());
		A(v.phase === 'play' && v.page && v.page.name === want.name && await waitFor(() => t.ev(() => document.querySelectorAll('.bb-board .b-bubble').length === 49), 3000) && await t.ev(() => { const b = document.querySelector('.hb-page'); return !!b && !b.hidden && /Page/.test(b.textContent); }) && await t.inView('.bb-board'), `${tag}: the second Page is raised and chosen: the board is dealt, and the HUD keeps the Page in force under the blind (${want.name})`, v.page);
		// Pages switched off: the next run has none
		await G(t, (g) => g.toMenu());
		await go('.b-mods'); await waitFor(() => t.has('.bb-modsmodal'), 2000); await go('.b-mod-pages');
		A(await t.ev(() => document.querySelector('.b-mod-pages').textContent === 'Off' && document.querySelector('.b-mod-pages').getAttribute('aria-checked') === 'false' && JSON.parse(localStorage.getItem('magepunk_bubblebop_mods_v1')).pages === false), `${tag}: the switch turns Pages Off, and the choice is kept`);
		if (how === 'mouse' || how === 'touch') await go('.bb-modsmodal .bal-back'); else await t.press('cancel', how);
		await G(t, (g, seed) => { g.newRun(seed); g.act({ t: 'blind' }); }, pgSeed);
		v = await G(t, (g) => g.view());
		A(v.phase === 'play' && v.opts.pages === false && v.page === null, `${tag}: a new run on the same seed takes its blind with no Pages`);
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		await go('.b-mods'); await waitFor(() => t.has('.bb-modsmodal'), 2000);
		A(await t.ev(() => document.querySelector('.b-mod-pages').textContent === 'Off'), `${tag}: after a reload the Mods menu still says Off`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
	// ================= the mods: turned on, their cards switched, a run begun with them (each control) =================
	for (const how of ['mouse', 'key', 'pad', 'touch']) {
		const tag = { mouse: 'mouse', key: 'keyboard only', pad: 'controller only', touch: 'touch (a phone)' }[how] + ': mods';
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=mods-ui', { pad: how === 'pad', vp: how === 'touch' ? PORTRAIT : undefined });
		await t.ready();
		const focusOn = async (sel) => { for (const dir of ['down', 'up']) for (let i = 0; i < 24; i++) { if (await t.ev((s) => { const f = document.querySelector('.is-focus'); return !!f && f.matches(s); }, sel)) return true; await t.press(dir, how); } return false; };
		const go = async (sel) => { if (how === 'mouse') return t.click(sel); if (how === 'touch') return press(t, sel); await focusOn(sel); await t.press('confirm', how); };
		const prefs = () => t.ev(() => JSON.parse(localStorage.getItem('magepunk_bubblebop_mods_v1') || '{}'));
		const swIs = (id, word) => waitFor(() => t.ev((id, word) => { const b = document.querySelector('.b-mod[data-mod="' + id + '"]'); return !!b && b.textContent === word; }, id, word), 30000);
		await go('.b-mods');
		A(await waitFor(() => t.has('.bb-modsmodal'), 2000) && await t.ev(() => ['pokermon', 'nacho', 'pokermonplus'].every((id) => { const b = document.querySelector('.b-mod[data-mod="' + id + '"]'); return b && b.textContent === 'Off' && b.closest('.bb-modrow').querySelector('small').textContent.length > 20; }) && /practice/.test(document.querySelector('.bb-mods').textContent)), `${tag}: Mods lists Pokermon, Nacho's and Pokermon+ with what each adds, all Off; it says a modded run is practice`);
		await go('.b-mod[data-mod="nacho"]');
		A(await swIs('nacho', 'On') && await swIs('pokermon', 'On') && (await prefs()).mods.join() === 'pokermon,nacho' && await t.ev(() => !!document.querySelector('.b-mod-cards[data-mod="pokermon"]')), `${tag}: Nacho's is turned on: it loads, and turns on Pokermon, which it needs; each now has Cards`, await prefs());
		// inside Pokermon: its cards, a kind and a page at a time, each with a switch
		await go('.b-mod-cards[data-mod="pokermon"]');
		A(await waitFor(() => t.has('.bb-cardsmodal'), 5000) && await t.ev(() => document.querySelectorAll('.b-card-row').length === 8 && [...document.querySelectorAll('.b-kind')].map((b) => b.dataset.kind).includes('Joker') && [...document.querySelectorAll('.b-kind')].map((b) => b.dataset.kind).includes('Item') && [...document.querySelectorAll('.b-card-row')].every((r) => r.querySelector('b').textContent.length > 1 && r.querySelector('.b-card-sw').textContent === 'On') && /^1 \/ \d+$/.test(document.querySelector('.bb-pageno').textContent)), `${tag}: Cards shows Pokermon's cards by kind (Joker, Item, ...), 8 to a page, each with its words and an On switch`);
		// each card's picture, drawn by Micatro's painter (owner, 2026-12-11: "add card pictures to the Mods menu")
		{
			const painted = () => t.ev(() => [...document.querySelectorAll('.b-card-row')].map((r) => { const c = r.querySelector('canvas.bb-cardart'); if (!c) return -1; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; }));
			const drawn = await waitFor(async () => (await painted()).every((n) => n > 2000), 8000);
			// (where the mod's own sheets are on this machine, the real art must arrive, not the stand-in face)
			const real = !HAS_ART || await waitFor(() => t.ev(() => document.querySelectorAll('.bb-cardart[data-art="ok"]').length === 8), 15000);
			A(drawn && real && await t.ev(() => { const r = document.querySelector('.b-card-row'), c = r.querySelector('.bb-cardart').getBoundingClientRect(), x = r.querySelector('.bb-jtext').getBoundingClientRect(); return c.width >= 24 && c.right <= x.left + 1; }), `${tag}: each of the 8 cards has its picture, left of its name${HAS_ART ? " (the mod's own art)" : ''}`, await painted());
		}
		const key = await t.ev(() => document.querySelector('.b-card-sw').dataset.key);
		await go('.b-card-sw[data-key="' + key + '"]');
		A(await t.ev((key) => document.querySelector('.b-card-sw[data-key="' + key + '"]').textContent === 'Off' && document.querySelector('.b-card-sw[data-key="' + key + '"]').getAttribute('aria-checked') === 'false', key) && ((await prefs()).off.pokermon || []).join() === key, `${tag}: one card is switched Off (${key}), and the choice is kept`);
		await go('.b-cards-next');
		A(await t.ev(() => /^2 \//.test(document.querySelector('.bb-pageno').textContent) && document.querySelectorAll('.b-card-row').length === 8), `${tag}: ▶ shows the next page of cards`);
		await go('.bb-cardsmodal .bal-back');
		A(await waitFor(() => t.ev(() => /1 switched off/.test(document.querySelector('.b-mod[data-mod="pokermon"]').closest('.bb-modrow').textContent)), 3000), `${tag}: back in Mods, Pokermon says 1 switched off`);
		if (how === 'mouse' || how === 'touch') await go('.bb-modsmodal .bal-back'); else await t.press('cancel', how);
		// the other mods are on the menu's later pages (4 rows a page); one with no card of its own to switch has no Cards
		await go('.b-mods'); await waitFor(() => t.has('.bb-modsmodal'), 2000);
		A(await t.ev(() => document.querySelectorAll('.bb-modsmodal .bb-modrow').length === 4 && /^1 \/ 4$/.test(document.querySelector('.bb-modspageno').textContent) && document.querySelector('.b-mods-prev').disabled), `${tag}: Mods shows 4 rows a page, page 1 of 4`);
		await go('.b-mods-next');
		A(await waitFor(() => t.ev(() => /^2 \/ 4$/.test(document.querySelector('.bb-modspageno').textContent) && ['riskofjesters', 'sylviesilly', 'milatro', 'mikas'].every((id) => !!document.querySelector('.b-mod[data-mod="' + id + '"]'))), 3000), `${tag}: ▶ turns to the next mods (Risk of Jesters, Sylvie's, Milatro, Mika's)`);
		await go('.b-mod[data-mod="milatro"]');
		A(await swIs('milatro', 'On') && (await prefs()).mods.join() === 'pokermon,nacho,milatro' && await t.ev(() => /^2 \/ 4$/.test(document.querySelector('.bb-modspageno').textContent) && !!document.querySelector('.b-mod-cards[data-mod="milatro"]')), `${tag}: Milatro is turned on, and the menu stays on its page`, await prefs());
		await go('.b-mod-cards[data-mod="milatro"]');
		A(await waitFor(() => t.has('.bb-cardsmodal'), 5000) && await t.ev(() => document.querySelectorAll('.b-card-row').length === 8 && document.querySelector('.bal-modal-title').textContent === 'Milatro'), `${tag}: its Cards lists Milatro's jokers`);
		await go('.bb-cardsmodal .bal-back');
		A(await waitFor(() => t.ev(() => !!document.querySelector('.bb-modspageno') && /^2 \/ 4$/.test(document.querySelector('.bb-modspageno').textContent)), 3000), `${tag}: Back returns to the page of the menu it was opened from`);
		await go('.b-mod[data-mod="milatro"]'); await swIs('milatro', 'Off');
		if (how === 'mouse' || how === 'touch') await go('.bb-modsmodal .bal-back'); else await t.press('cancel', how);
		// a run begun with them
		await go('.b-new');
		const v = await G(t, (g) => g.view()), acts = await G(t, (g) => g.S.acts);
		A(v.opts.mods.join() === 'pokermon,nacho' && (v.opts.off.pokermon || []).join() === key && /^v.[CD]/.test(acts) && acts.length > 8, `${tag}: New Run begins with Pokermon and Nacho's on and that card off; the run's record says so`, [v.opts, acts]);
		// turning Pokermon off turns off Nacho's, which needs it
		await G(t, (g) => g.toMenu()); await go('.b-mods'); await waitFor(() => t.has('.bb-modsmodal'), 2000); await go('.b-mod[data-mod="pokermon"]');
		A(await swIs('pokermon', 'Off') && await swIs('nacho', 'Off') && (await prefs()).mods.length === 0, `${tag}: Pokermon turned Off turns Nacho's Off with it`);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
	// ================= a mod's card used on the joker chosen (mouse, touch) =================
	for (const how of ['mouse', 'touch']) {
		const tag = { mouse: 'mouse', touch: 'touch (a phone)' }[how] + ': a card on a joker';
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=mods-j', { vp: how === 'touch' ? PORTRAIT : undefined, storage: { magepunk_bubblebop_mods_v1: JSON.stringify({ pages: false, mods: ['pokermon'], off: {} }) } });
		await t.ready();
		const go = async (sel) => (how === 'mouse' ? t.click(sel) : press(t, sel));
		await go('.b-new'); await idle(t);
		await t.ev(async () => { const C = await import('/micatro/js/engine/core.js'), Eng = await import('/bubblebop/js/engine.js'), g = Eng._G(); C.add_joker('j_poke_pikachu'); C.add_joker('j_poke_raichu'); C.E_MANAGER.flush(); const c = C.create_card('Energy', g.consumeables, null, null, null, null, 'c_poke_lightning_energy'); c.add_to_deck(); g.consumeables.emplace(c); C.E_MANAGER.flush(); window.__bubblebop.refresh(); });
		await idle(t);
		const js = await area(t, 'jokers'), cs = await area(t, 'consumeables');
		A((await G(t, (g) => g.view().opts.mods.join())) === 'pokermon' && js.length === 2 && cs.length === 1 && await t.ev((id) => window.__bubblebop.table.board.data.get(id).desc.name === 'Lightning Energy', cs[0]), `${tag}: a run with Pokermon on (the page loaded it at its start): two Lightning jokers in the row, a Lightning Energy in the slots`);
		// (Micatro's way: the joker picked first, then the card's Use)
		await tapCard(t, js[1]);
		A(await G(t, (g, id) => g.table.board.jsel === id, js[1]), `${tag}: a tap on Raichu picks it`);
		await tapCard(t, cs[0]);
		await go('.card-btns .use'); await idle(t);
		const en = await t.ev(async () => { const Eng = await import('/bubblebop/js/engine.js'); return Eng._G().jokers.cards.map((j) => ((j.ability.extra && j.ability.extra.energy_count) | 0) || (j.ability.energy_count | 0)); });
		A(en.join() === '0,1' && (await G(t, (g) => g.view().cards.length)) === 0, `${tag}: the Energy goes to the joker chosen (Raichu), not the leftmost`, en);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
