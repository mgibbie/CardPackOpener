// marblefall_board_art_test.mjs — MARBLEFALL's board is a drawn place, and it stays easy to read. It was flat circles on
// one flat colour (art review, 2026-12-31). Checks: every level has its own painted scene, and no scene is light enough to
// hide a peg; every kind of peg stands out from every scene; on the page the scene is really behind the pegs, it changes
// with the level, a touched peg glows until its drop is over, and the art never changes what a drop scores.
//   node overworld/tests/marblefall_board_art_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, DESKTOP } from './solo_game_lib.mjs';
import * as B from '../../marblefall/js/board.js';
import * as E from '../../marblefall/js/engine.js';

const T = counter(), A = T.A, F = E.FIELD;
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const seen = [];
for (let l = 1; l <= E.LEVELS; l++) {
	const P = B.scene(l), colors = new Map(); let top = 0, clear = true;
	for (let i = 0; i < P.d.length; i += 4) { const c = [P.d[i], P.d[i + 1], P.d[i + 2]]; top = Math.max(top, B.light(c)); if (P.d[i + 3] !== 255) clear = false; const k = c.join(); colors.set(k, (colors.get(k) || 0) + 1); }
	const most = Math.max(...colors.values()) / (F.W * F.H), name = B.sceneOf(l).name;
	A(clear && colors.size >= 8 && most < 0.5, `level ${l} (${name}) is a painted scene, not one flat colour`, [colors.size, most]);
	A(top <= B.TOP_LIGHT, `level ${l}: nothing in it is bright (${Math.round(top)})`, top);
	let worst = 999, who = '';
	for (const p of E.PEGS) for (const kd of Object.keys(E.KINDS)) {   // the peg's face (the bomb: its red edge) against the scene round it
		const s = B.peg(kd), face = s.at(10 + (kd === 'o' ? 8 : 4), 10).slice(0, 3), px = Math.round(p.x), py = Math.round(p.y);
		const faceC = kd === 'o' ? face : s.at(6, 12).slice(0, 3);
		for (const [dx, dy] of [[-10, 0], [10, -6], [0, -10]]) { const d = far(faceC, P.at(px + dx, py + dy).slice(0, 3)); if (d < worst) { worst = d; who = kd + ' at ' + p.i; } }
	}
	A(worst >= 70, `level ${l}: every kind of peg stands out from it (the closest is ${Math.round(worst)} away)`, [worst, who]);
	seen.push(Buffer.from(P.d).toString('base64'));
}
A(new Set(seen).size === E.LEVELS, 'the eight levels are eight different scenes');
A(Buffer.from(B.scene(3).d).equals(Buffer.from(B.scene(3).d)), 'a scene is the same every time it is drawn');
A(new Set(Object.keys(E.KINDS).map((k) => Buffer.from(B.peg(k).d).toString('base64'))).size === 8, 'the eight kinds of peg are eight pictures');

const PORT = 9968, server = await guestServer(PORT), browser = await launch();
try {
	const t = await openGame(browser, PORT, 'marblefall', '?seed=art');
	await t.ready(); await t.click('.b-new'); await waitFor(() => t.has('.mf-board canvas'), 3000); await sleep(250);
	const strip = () => t.ev(() => { const c = document.querySelector('.mf-board canvas'), g = c.getContext('2d'), k = c.width / 400, out = new Set(); for (let y = 60; y < 480; y += 4) { const d = g.getImageData(Math.round(23 * k), Math.round(y * k), 1, 1).data; out.add([d[0], d[1], d[2]].join()); } return [...out]; });
	const one = await strip();
	A(one.length >= 5, 'on the page the scene is behind the pegs', one.length);
	await t.ev(() => { window.__marblefall.S.level = 4; window.__marblefall.act({ t: 'drop', slot: 16 }); }); await sleep(900);
	const four = await strip();
	A(four.length >= 4 && four.filter((c) => one.includes(c)).length <= 1, 'another level, another scene', [one.length, four.length]);
	const lit = await t.ev(() => { const f = window.__marblefall.touched; return f ? f() : []; });
	const glow = lit.length ? await t.ev((i) => { const G = window.__marblefall, p = G.E.PEGS[i], c = document.querySelector('.mf-board canvas'), g = c.getContext('2d'), k = c.width / 400; const near = (q) => { let m = 0; for (let x = -7; x <= 7; x++) { const d = g.getImageData(Math.round((q.x + x) * k), Math.round((q.y + 6) * k), 1, 1).data; m += d[0] + d[1] + d[2]; } return m; }; const dark = G.E.PEGS.find((q) => q.r === p.r && !G.touched().includes(q.i)); return [near(p), near(dark)]; }, lit[0]) : [0, 0];
	A(glow[0] > glow[1] * 1.15, 'a peg touched in this drop glows', [lit, glow]);
	const S = E.create('art'); S.level = 4; const d = E.act(S, { t: 'drop', slot: 16 }).drop;
	await t.ev(() => window.__marblefall.skip());
	A((await t.ev(() => window.__marblefall.view().score)) === S.score && S.score === d.score, 'the drop scores what the engine says');
	A((await t.ev(() => window.__marblefall.touched().length)) === 0, 'and the glow ends with the drop');
	A(!t.errors.length, 'no error on the page', t.errors);
} finally { await browser.close(); server.close(); }
T.done();
