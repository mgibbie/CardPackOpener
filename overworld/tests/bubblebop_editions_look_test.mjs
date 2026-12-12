// bubblebop_editions_look_test.mjs — A BUBBLE'S EDITION CAN BE SEEN (owner, 2026-12-12: "The holo/foil/polychrome effects don't
// seem to be noticeable"). The same bubble is photographed plain and then with each edition, every animation stopped at the
// same moment, and the two pictures are compared pixel by pixel (decoded on a canvas in the page): an edition must change
// the bubble a lot, not tint its rim. And it is Micatro's own shader (owner, 2026-12-12: "Can you use the same shaders on them
// from Micatro?"): CardFX's foil, holo or polychrome pass, drawn into a canvas over the bubble's body, frame after frame.
//   node overworld/tests/bubblebop_editions_look_test.mjs
import { counter, sleep, guestServer, launch, openGame } from './solo_game_lib.mjs';
import { G, idle } from './bubblebop_ui_lib.mjs';

const PORT = 9873;
const T = counter(), A = T.A;
const server = await guestServer(PORT);
const browser = await launch();
// (how much an edition must change its bubble: the mean difference, 0 to 255 a channel, over the bubble's square)
const MIN = 30;   // (the old rim-only sheens changed a bubble by 14 to 24; these by about 37)

try {
	const t = await openGame(browser, PORT, 'bubblebop', '?seed=ed-1', { storage: { magepunk_bubblebop_mods_v1: JSON.stringify({ pages: false, mods: [], off: {} }), micatro_sfx: '0' } });
	await t.ready(); await t.click('.b-new'); await idle(t);
	await G(t, (g) => g.act({ t: 'blind' })); await idle(t);
	const setEd = (x, ed) => t.ev(async (x, ed) => { const Eng = await import('/bubblebop/js/engine.js'), R = Eng._R(), c = R.byId.get(R.board[x][3]); c.set_edition(ed ? { [ed]: true } : null, true, true); window.__bubblebop.refresh(); }, x, ed);
	/** The bubble at (x, 3), every animation stopped at its start: a picture of it, as pixels. */
	const photo = async (x) => {
		await idle(t); await sleep(250);
		const clip = await t.ev((x) => { document.getAnimations().forEach((a) => { a.pause(); a.currentTime = 0; }); const r = document.querySelector(`.bb-cell[data-x="${x}"][data-y="3"]`).getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }, x);
		await sleep(60);
		return t.page.screenshot({ clip, encoding: 'base64' });
	};
	const diff = (a, b) => t.ev(async (a, b) => {
		const px = async (s) => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
		const p = await px(a), q = await px(b); let d = 0; const n = Math.min(p.length, q.length);
		for (let i = 0; i < n; i += 4) d += (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2])) / 3;
		return d / (n / 4);
	}, a, b);
	for (const [x, ed] of [[1, 'foil'], [3, 'holo'], [5, 'polychrome']]) {
		const plain = await photo(x);
		await setEd(x, ed);
		const shiny = await photo(x);
		const d = await diff(plain, shiny);
		// (it is Micatro's own shader: a canvas over the body that CardFX draws, frame after frame)
		const parts = await t.ev(async (x) => { const o = document.querySelector(`.bb-cell[data-x="${x}"][data-y="3"] .bb-orb`), cv = o.querySelector(':scope > canvas.bb-glfx'); if (!cv) return { gl: false }; const snap = () => cv.toDataURL(); const a = snap(); await new Promise((r) => setTimeout(r, 300)); return { gl: o.classList.contains('gl'), moves: snap() !== a, film: getComputedStyle(o.querySelector(':scope > .bb-film')).display === 'none' }; }, x);
		A(d >= MIN && parts.gl && parts.moves && parts.film, `${ed}: the bubble changes plainly with it (${d.toFixed(1)} of 255 a pixel, at least ${MIN}), drawn by Micatro's own ${ed} shader (CardFX), moving`, { d, ...parts });
		await setEd(x, null);
	}
	A(t.errors.length === 0, 'no page errors', t.errors.slice(0, 3));
	await t.close();
} catch (e) { A(false, 'the suite threw', e && e.stack); }
finally { await browser.close(); server.close(); }
T.done();
