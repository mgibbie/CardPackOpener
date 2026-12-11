// bubblebop_ui_lib.mjs — what Bubblebop's browser suites share: reading the page's run and its table, drawing a path
// with each control, pressing a control as a finger does, waiting out an animation on Micatro's table, and moving
// Micatro's reticle (ui/pad.js) to a card or a button with the keys or a controller.
import { sleep, waitFor } from './solo_game_lib.mjs';
import * as E from '../../bubblebop/js/solo.js';
import { step } from './bubblebop_lib.mjs';

/** Run `fn(window.__bubblebop, ...args)` in the page. */
export const G = (t, fn, ...args) => t.ev(new Function('args', 'return (' + fn.toString() + ')(window.__bubblebop, ...args)'), args);
/** The run as the page holds it, in short. */
export const view = (t) => G(t, (g) => { const v = g.view(); return v && { phase: v.phase, level: v.level, score: v.score, hands: v.hands, tools: v.tools, items: (v.items || []).map((i) => i.id + i.left).join(), dollars: v.dollars, n: v.n, count: v.board.flat().filter(Boolean).length, deck: v.deck, discard: v.discard, last: v.last, target: v.blind.chips, shop: v.shop, bonus: v.bonus, slot: v.slot, keys: v.board.map((col) => col.map((c) => (c ? c.key : '.')).join('')).join('|') }; });
/** The board's own state: the path, the cursor, the item in hand, the hand the path makes. */
export const table = (t) => G(t, (g) => ({ path: g.table.path, cursor: g.table.cursor, tool: g.table.tool, padMode: g.table.padMode, hand: g.table.preview && g.table.preview.ok ? g.table.preview.hand : null }));
/** The path the honest bot would pop now (bubblebop_lib step, asked without acting). */
export const bestPath = (t) => G(t, (g, src) => { const f = new Function('return (' + src + ')')(); let rec = null; f({ S: { phase: 'play' }, view: () => g.view(), act: (a) => { rec = a; } }, 'best'); return rec && rec.path; }, step.toString());
export const xy = (t, c) => G(t, (g, c) => g.table.cellXY(c[0], c[1]), c);
export const keysOf = (S) => E.view(S).board.map((col) => col.map((c) => (c ? c.key : '.')).join('')).join('|');
/** Wait until Micatro's table has played the last action's animation. */
export async function idle(t, ms = 15000) { await sleep(60); await waitFor(() => G(t, (g) => !g.busy()), ms); await sleep(40); }
/** The HUD as Micatro draws it. */
export const hud = (t) => t.ev(() => { const q = (s) => (document.querySelector(s) || {}).textContent || ''; return { blind: q('.hb-name'), target: q('.hb-target').replace(/,/g, ''), score: q('.hs-num').replace(/,/g, ''), hand: q('.hh-hand').replace(/ /g, '').trim(), level: q('.hh-lvl'), chips: q('.hh-chips'), mult: q('.hh-mult'), hands: q('.s-hands .stat-v'), bombs: q('.s-discards .stat-v'), dollars: q('.s-dollars .stat-v') }; });

/** Draw a path with the mouse (press on the first bubble, move over each next one, let go). */
export async function mouseDrag(t, path) {
	const p0 = await xy(t, path[0]); await t.page.mouse.move(p0[0], p0[1]); await t.page.mouse.down();
	for (const c of path.slice(1)) { const p = await xy(t, c); await t.page.mouse.move(p[0], p[1], { steps: 6 }); }
	await t.page.mouse.up(); await sleep(80);
}
/** Draw a path with a finger. */
export async function touchDrag(t, path) {
	const cdp = await t.page.createCDPSession(), pt = async (c) => { const p = await xy(t, c); return [{ x: p[0], y: p[1], id: 1 }]; };
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: await pt(path[0]) });
	for (const c of path.slice(1)) { const a = (await pt(c))[0], steps = 5, last = (await pt(path[path.indexOf(c) - 1]))[0]; for (let i = 1; i <= steps; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: last.x + (a.x - last.x) * i / steps, y: last.y + (a.y - last.y) * i / steps, id: 1 }] }); }
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach(); await sleep(120);
}
export async function tapCell(t, c) { const p = await xy(t, c); if (t.vp.hasTouch) await t.page.touchscreen.tap(p[0], p[1]); else await t.page.mouse.click(p[0], p[1]); await sleep(100); }
/** A finger on a control on the screen: a tap where it is, once it has stopped moving. (Off the screen: t.click.) */
export async function press(t, sel) {
	if (!t.vp.hasTouch || !(await t.inView(sel))) return t.click(sel);
	await waitFor(() => t.still(sel), 1500);
	const c = await t.ev((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
	await t.page.touchscreen.tap(c[0], c[1]); await sleep(200); return true;
}
/** A card of Micatro's table, by its id: a click or a tap on it. */
export async function tapCard(t, id) {
	// (once the card has come to rest: a card dealt or bought slides into its place)
	let p = null;
	for (let i = 0; i < 25; i++) { const q = await G(t, (g, id) => g.table.spriteXY(id), id); if (!q) return false; if (p && Math.hypot(q[0] - p[0], q[1] - p[1]) < 1) break; p = q; await sleep(80); }
	if (t.vp.hasTouch) await t.page.touchscreen.tap(p[0], p[1]); else await t.page.mouse.click(p[0], p[1]);
	// (its buttons show: Buy, Use, Sell)
	await waitFor(() => t.ev(() => !!document.querySelector('.card-btns')), 1200);
	await sleep(150); return true;
}
/** The ids of a table area's cards ('jokers', 'consumeables', 'shop_jokers', 'shop_booster', 'shop_vouchers', 'pack_cards'). */
export const area = (t, k) => G(t, (g, k) => g.table.board.areas[k].slice(), k);
/** Move the board's cursor to a cell (keys / a pad). */
export async function walk(t, how, to) {
	for (let i = 0; i < 20; i++) { const c = (await table(t)).cursor; if (c[0] === to[0] && c[1] === to[1]) return true; await t.press(c[0] < to[0] ? 'right' : c[0] > to[0] ? 'left' : c[1] < to[1] ? 'up' : 'down', how); }
	return false;
}
/** Take each bubble of a path with the cursor and confirm. */
export async function drawByKeys(t, how, path) { for (const c of path) { await walk(t, how, c); await t.press('confirm', how); } }
/** Where Micatro's reticle is: { card, area } or { el: its class }. */
export const focus = (t) => t.ev(() => { const f = window.__micatroPad && window.__micatroPad.focus; return f ? (f.card != null ? { card: f.card, area: f.area } : { cls: f.cls }) : null; });
/**
 * Move Micatro's reticle with the arrows until `want(focus)` (run in the page on { card, area, cls }) is true. The
 * reticle moves by where things are on the screen, so the arrows are tried in turn. -> whether it got there.
 */
export async function reticleTo(t, how, want) {
	const ok = () => t.ev((src) => { const f = window.__micatroPad && window.__micatroPad.focus; if (!f) return false; const o = f.card != null ? { card: f.card, area: f.area } : { cls: f.cls || '' }; return new Function('return (' + src + ')')()(o); }, want.toString());
	if (await ok()) return true;
	for (const seq of [['right', 'down', 'left', 'up'], ['down', 'right', 'up', 'left']]) for (const dir of seq) for (let i = 0; i < 8; i++) { if (await ok()) return true; await t.press(dir, how); }
	return ok();
}
