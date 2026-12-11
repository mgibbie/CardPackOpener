// bubblebop_mods_ui_test.mjs — BUBBLEBOP'S MODS MENU AND PAGES in a real browser, with each control (the mouse, a finger
// on a phone, the keyboard only, a controller only), as a player meets them: Pages on by default. The Mods menu lists
// Pages with its switch; a blind taken shows its 3 Pages and one is picked; switched off, the next run has none, and the
// choice is kept. (Plans/BUBBLEBOP_MODS_PLAN.md, stage 1. The mods themselves join this suite.)
//   node overworld/tests/bubblebop_mods_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
import * as E from '../../bubblebop/js/solo.js';
import { step } from './bubblebop_lib.mjs';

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
		await go('.b-new'); await go('.b-blind');
		let v = await G(t, (g) => g.view());
		A(v.phase === 'pages' && v.opts.pages === true && await waitFor(() => t.has('.bb-pages'), 2000) && await t.ev(() => document.querySelectorAll('.b-page').length === 3 && [...document.querySelectorAll('.b-page')].every((b) => b.querySelector('b').textContent.length > 3 && /Required score/.test(b.textContent)) && !document.querySelector('.bb-board')), `${tag}: taking the blind shows its 3 Pages, each with its name and what it does; no board yet`);
		const want = v.pages[1];
		await go('.b-page[data-i="1"]');
		v = await G(t, (g) => g.view());
		A(v.phase === 'play' && v.page.name === want.name && await waitFor(() => t.has('.bb-board'), 2000) && await t.ev((line) => document.getElementById('bb-page').textContent.includes(line), want.lines[0]) && await t.inView('.bb-board'), `${tag}: a Page is picked: the board is dealt, and the panel keeps the Page in force (${want.name})`);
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
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
