// flatlands_look_test.mjs — FLATLANDS fills the window and its ground is made of something. The picture was scaled only by
// whole numbers, which left a wide dark border on most screens, and every tile was one flat square (art review, 2026-12-31).
// Checks: the picture fits the window to within a few pixels on five screens and stays sharp (a tile is a whole number of
// pixels); the pointer still lands on the tile under it; trees are crowns of clumps and turf has blades; the patches on the
// ground run on across tiles; drawing never changes the world.
//   node overworld/tests/flatlands_look_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame } from './solo_game_lib.mjs';
import * as X from '../../flatlands/js/texture.js';

const T = counter(), A = T.A;
let jump = 0; for (let y = 0; y < 12; y++) for (let x = 0; x < 40; x += 0.125) jump = Math.max(jump, Math.abs(X.tone(x, y) - X.tone(x + 0.125, y)));
A(jump < 0.12, 'the patches are smooth: no step at a tile\'s edge', jump);
A(X.tone(17, 9) === X.tone(17, 9) && X.tone(17, 9) !== X.tone(18, 9), 'and a place always looks the same');

const PORT = 9969, server = await guestServer(PORT), browser = await launch();
try {
	for (const [w, h, d] of [[1366, 768, 1], [1366, 800, 1], [1536, 864, 1.25], [1920, 1080, 1], [844, 390, 3]]) {
		const t = await openGame(browser, PORT, 'flatlands', '?seed=7&calm=1', { vp: { width: w, height: h, deviceScaleFactor: d } });
		await waitFor(() => t.ev(() => window.__flatlands && window.__flatlands.frames().frames > 3), 8000);
		const r = await t.ev(() => { const c = document.getElementById('fl-canvas').getBoundingClientRect(); return [c.width, c.height, window.__flatlands.scale()]; });
		const gap = Math.min(w - r[0], h - r[1]);
		A(gap >= -0.01 && gap <= 41 / d, `${w} x ${h}: the picture reaches the window's edge (${gap.toFixed(1)} px left)`, r);
		A(Number.isInteger(r[2] * 16), `${w} x ${h}: a tile is a whole number of pixels`, r[2]);
		if (w === 1366 && h === 800) {
			const hit = await t.ev(() => { const s = window.__flatlands.state(), c = document.getElementById('fl-canvas').getBoundingClientRect(), tx = Math.floor(s.p.x / 4096) + 2, ty = Math.floor(s.p.y / 4096) + 1; return { tx, ty, x: c.left + (tx * 16 + 8 - s.cam.x) * c.width / 640, y: c.top + (ty * 16 + 8 - s.cam.y) * c.height / 360 }; });
			await t.page.mouse.move(hit.x, hit.y); await sleep(200);
			const aim = await t.ev(() => { const a = window.__flatlands.state().aim; return [a.tx, a.ty]; });
			A(aim[0] === hit.tx && aim[1] === hit.ty, 'the pointer lands on the tile under it', [aim, hit]);
			const seen = await t.ev(() => {
				const f = window.__flatlands; f.pause && f.pause(); const before = f.hash(); f.draw(); f.draw();
				const c = document.getElementById('fl-canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, n = {};
				for (let i = 0; i < d.length; i += 4) { const k = (d[i] << 16 | d[i + 1] << 8 | d[i + 2]).toString(16); n[k] = (n[k] || 0) + 1; }
				return { same: before === f.hash(), dark: n['3f8f4d'] || 0, mid: n['52a858'] || 0, light: n['72c66b'] || 0, turf: n['6cc04a'] || 0, fringe: n['4b9a3c'] || 0 };
			});
			A(seen.same, 'drawing changes nothing in the world');
			A(seen.dark > 500 && seen.mid > 500 && seen.light > 500, 'a tree is a crown of clumps in light and shade', seen);
			A(seen.turf > 500 && seen.fringe > 200, 'turf has a fringe and blades', seen);
		}
		A(!t.errors.length, `${w} x ${h}: no error on the page`, t.errors);
		await t.close();
	}
} finally { await browser.close(); server.close(); }
T.done();
