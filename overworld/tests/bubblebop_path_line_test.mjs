// bubblebop_path_line_test.mjs — THE PATH'S LINE AND THE SHOP'S ITEMS, on a desktop and a phone. A path drawn on the board
// is joined bubble to bubble by a line (table.js drawLink), which shows in the gaps between them; it follows the path as it
// grows and shrinks, and is gone with an item in hand or once the chain is popped. On a desktop the shop's Inventory column
// stops above the deck's pile (it covered the pile's top).
//   node overworld/tests/bubblebop_path_line_test.mjs
import { counter, sleep, guestServer, launch, openGame, PORTRAIT } from './solo_game_lib.mjs';
import { step } from './bubblebop_lib.mjs';
import { G, idle, mouseDrag, touchDrag, bestPath } from './bubblebop_ui_lib.mjs';

const PORT = 9877;
const T = counter(), A = T.A;
const server = await guestServer(PORT);
const browser = await launch();
/** The line as drawn: its points (in cells), and, for each step of the path, what is under the middle of the gap between the two bubbles. */
const line = (t) => t.ev(() => {
	const svg = document.querySelector('.bb-board > .bb-link'), pl = svg && svg.querySelector('.bb-link-i');
	const pts = pl ? pl.getAttribute('points').trim().split(/\s+/).map((p) => p.split(',').map(Number)) : [];
	const b = document.querySelector('.bb-board').getBoundingClientRect(), cw = b.width / 7, ch = b.height / 7;
	const hits = [];
	// (the line takes no presses: for the look, it is made to answer elementFromPoint for a moment)
	if (svg) svg.style.pointerEvents = 'visiblePainted';
	for (let i = 1; i < pts.length; i++) {
		const x = b.left + (pts[i - 1][0] + pts[i][0]) / 2 * cw, y = b.top + (pts[i - 1][1] + pts[i][1]) / 2 * ch, e = document.elementFromPoint(x, y);
		hits.push(!!e && !!e.closest('.bb-link'));
	}
	if (svg) svg.style.pointerEvents = '';
	return { pts, hits };
});

try {
	for (const [vp, tag] of [[undefined, 'desktop'], [PORTRAIT, 'phone']]) {
		const t = await openGame(browser, PORT, 'bubblebop', '?seed=line-1', { vp, storage: { magepunk_bubblebop_mods_v1: JSON.stringify({ pages: false, mods: [], off: {} }), micatro_sfx: '0' } });
		await t.ready(); await t.click('.b-new'); await idle(t);
		await G(t, (g) => g.act({ t: 'blind' })); await idle(t);
		const p = await bestPath(t);
		await (vp ? touchDrag(t, p) : mouseDrag(t, p));
		const want = p.map((c) => [c[0] + 0.5, 7 - 1 - c[1] + 0.5].join()).join(' ');
		let L = await line(t);
		A(L.pts.length === p.length && L.pts.map((q) => q.join()).join(' ') === want && L.hits.length === p.length - 1 && L.hits.every(Boolean), `${tag}: a path of ${p.length} drawn: a line joins its bubbles in order, and shows in every gap between two of them`, [L, p]);
		await t.click('.b-undo'); L = await line(t);
		A(L.pts.length === p.length - 1, `${tag}: Undo: the line loses its last step`, L.pts.length);
		await t.click('.b-item.b-magnet'); L = await line(t);
		A(L.pts.length === 0, `${tag}: an item in hand: no line`);
		await t.click('.b-item.b-magnet');
		await (vp ? touchDrag(t, p) : mouseDrag(t, p));
		A((await line(t)).pts.length === p.length, `${tag}: the path drawn again: its line again`);
		await t.click('.b-pop'); await idle(t);
		A((await line(t)).pts.length === 0, `${tag}: the chain popped: no line`);
		// the shop: its Inventory beside the panel, clear of the deck's pile
		for (let i = 0; i < 30 && (await G(t, step, 'best')) !== 'shop'; i++) { /* the Small Blind */ }
		await idle(t); await sleep(300);
		const r = await t.ev(() => { const a = document.querySelector('.bb-shopitems').getBoundingClientRect(), d = document.querySelector('.deck-pile'); const q = d && d.getBoundingClientRect(); return { items: [a.left, a.top, a.right, a.bottom], deck: q && [q.left, q.top, q.right, q.bottom], inView: a.top >= 0 && a.bottom <= innerHeight }; });
		const clear = !r.deck || r.items[3] <= r.deck[1] + 1 || r.items[2] <= r.deck[0] || r.items[0] >= r.deck[2] || r.items[1] >= r.deck[3];
		// (on a phone the shop's panel itself is over the pile, as in Micatro: the row only has to be on the screen)
		A(!!r.deck && (vp || clear) && r.inView, vp ? `${tag}: the shop's Inventory are on the screen` : `${tag}: the shop's Inventory are on the screen and clear of the deck's pile`, r);
		A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
		await t.close();
	}
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
