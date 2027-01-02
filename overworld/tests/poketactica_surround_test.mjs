// poketactica_surround_test.mjs — a battle stands somewhere. Every battle's board hung in a dark void, small on the screen
// (art review, 2026-12-31). Checks: each theme has its own country round the board (surround.js), the same every time;
// nothing in it hides a tile, whichever way the board is turned; the ground's picture joins itself on every side; on the page
// the country fills the screen to its corners, upright and on its side, the board fills more of it than before, and a
// Mystery Maze floor stays in the dark.
//   node overworld/tests/poketactica_surround_test.mjs
import fs from 'fs';
import { counter, sleep, waitFor, guestServer, launch, openGame, DESKTOP, LANDSCAPE, PORTRAIT } from './solo_game_lib.mjs';
import * as S from '../../poketactica/js/surround.js';
import { THEMES } from '../../poketactica/js/themes.js';
import { CELL, PLINTH } from '../../poketactica/js/td/scenery.js';

const T = counter(), A = T.A, themes = Object.keys(THEMES);
A(themes.every((t) => S.SURROUNDS[t]), 'every theme has its own country', themes.filter((t) => !S.SURROUNDS[t]));
const looks = new Set();
for (const t of themes) {
	const things = [[6, 6], [8, 8], [12, 9], [32, 32]].map(([w, h]) => [w, h, S.layout(w, h, t)]);
	A(things.every(([, , l]) => l.length >= 40) && JSON.stringify(things[1][2]) === JSON.stringify(S.layout(8, 8, t)), `${t}: things stand round every size of board, the same each time`, things.map((x) => x[2].length));
	// the camera looks down at 0.62 rad along a diagonal: what a thing's top covers lies (its height over the board) / tan behind it
	let hidden = null; const sea = S.surroundOf(t).sea;
	for (const [w, h, l] of things) for (const p of l) for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
		const P = S.SPRITES[p.k], over = P.h / S.PPU - (sea ? 0.64 : PLINTH); if (over <= 0) continue;
		for (const side of [-0.5, 0, 0.5]) for (let q = 0; q <= 1; q += 0.25) { const back = over * q / Math.tan(0.62) * Math.SQRT1_2, off = side * P.w / S.PPU * 0.8 * Math.SQRT1_2, x = (p.x * CELL + sx * back - sz * off) / CELL, z = (p.z * CELL + sz * back + sx * off) / CELL; if (x > 0 && z > 0 && x < w && z < h) hidden = [p, x, z]; }
	}
	A(!hidden, `${t}: nothing hides a tile, from any of the four sides`, hidden);
	looks.add(S.surroundOf(t).ground + '|' + S.surroundOf(t).things.map((x) => x[0]).join());
	if (sea) continue;
	const g = S.groundPic(S.surroundOf(t).ground), N = g.w, at = (x, y) => { const o = (y * N + x) * 4; return [g.d[o], g.d[o + 1], g.d[o + 2]]; }, far = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
	let seam = 0, mid = 0; for (let i = 0; i < N; i++) { seam += far(at(N - 1, i), at(0, i)) + far(at(i, N - 1), at(i, 0)); for (const c of [63, 127, 191]) mid += (far(at(c, i), at(c + 1, i)) + far(at(i, c), at(i, c + 1))) / 3; }
	A(seam <= mid * 1.8 + 600, `${t}: its ground joins itself on every side`, [seam, mid]);
}
A(looks.size === themes.length, 'no two themes look the same', looks.size);

const mm = fs.readFileSync(new URL('../../poketactica/js/mmmode.js', import.meta.url), 'utf8');
A(/theme: M\.dungeon\.theme \|\| 'cave', bare: true/.test(mm), 'a Mystery Maze floor is bare: it stays in the dark');

const PORT = 9971, server = await guestServer(PORT), browser = await launch();
const storage = { magepunk_poketactica_perma_v1: '1', magepunk_poketactica_coach_v1: 'done' };
const FIGS = JSON.stringify({ v: 1, starters: true, figs: Object.fromEntries([['pikachu', 'thundershock'], ['machamp', 'karatechop'], ['charmander', 'ember']].map(([sp, m], i) => [sp + '-seed' + i, { v: 1, id: sp + '-seed' + i, species: sp, level: 10, exp: 0, ability: null, shiny: false, pool: [{ id: m, lv: 1, xp: 0 }], equipped: [m] }])) });
try {
	for (const [name, vp, least] of [['a wide screen', DESKTOP, 0.55], ['a phone upright', PORTRAIT, 0.9]]) {
		const t = await openGame(browser, PORT, 'poketactica', '', { vp, storage });
		A(await waitFor(() => t.ev(() => window.__poketactica && window.__poketactica.ready), 60000), `${name}: the page boots`);
		await t.ev(() => window.__poketactica.hub.close()); await sleep(1200);
		const sc = await t.ev(() => window.__poketactica.P.scenery);
		A(sc && sc.count > 100 && themes.includes(sc.kind), `${name}: the battle has a country round it`, sc);
		await t.ev(() => { for (const e of document.body.children) if (!e.querySelector('#c') && e.id !== 'c') e.style.visibility = 'hidden'; });
		const shot = await t.page.screenshot({ encoding: 'base64' });
		const look = await t.ev(async (b64) => {
			const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
			const s = Math.round(im.width / 8), out = []; for (const [x, y] of [[0, 0], [im.width - s, 0], [0, im.height - s], [im.width - s, im.height - s]]) { const d = g.getImageData(x, y, s, s).data, seen = new Set(); let dark = 0; for (let i = 0; i < d.length; i += 4) { seen.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); if (Math.abs(d[i] - 0x16) + Math.abs(d[i + 1] - 0x24) + Math.abs(d[i + 2] - 0x2a) < 8) dark++; } out.push([seen.size, dark / (s * s)]); } return out;
		}, shot);
		A(look.every(([n, dark]) => n >= 12 && dark < 0.1), `${name}: the country reaches all four corners`, look);
		const wide = await t.ev(() => { const G = window.__poketactica, m = G.P.S.map, xs = [], ys = []; for (const x of [0, m.w - 1]) for (const y of [0, m.h - 1]) { const q = G.screenOf(x, y); xs.push(q[0]); ys.push(q[1]); } const k = (m.w + m.h) / (m.w + m.h - 2); return [(Math.max(...xs) - Math.min(...xs)) * k / innerWidth, (Math.max(...ys) - Math.min(...ys)) * k / innerHeight]; });
		A(wide[0] >= least && wide[0] <= 1 && wide[1] <= 1, `${name}: the board fills the screen and still fits it`, wide);
		A(!t.errors.length, `${name}: no error on the page`, t.errors);
	}
	// REGRESSION: a tap on a tile near the right edge opened the list under the finger, and the same tap pressed it
	{
		const t = await openGame(browser, PORT, 'poketactica', '', { vp: LANDSCAPE, storage: { ...storage, magepunk_poketactica_figs_v1: FIGS } }), p = t.page, G = (f, ...a) => t.ev(f, ...a);
		await waitFor(() => G(() => window.__poketactica && window.__poketactica.ready), 60000); await sleep(600);
		await G(() => [...document.querySelectorAll('#hub [data-nav]')][0].click()); await sleep(900);
		await G(() => { const c = document.getElementById('coach-skip'); if (c) c.click(); });
		const at = () => G(() => { const P = window.__poketactica.P, b = P.S.map.base; return window.__poketactica.screenOf(b.x, b.y); }), mode = () => G(() => [window.__poketactica.P.mode, window.__poketactica.P.S.units.filter((u) => u.side === 'p' && u.x != null).length].join());
		let b = await at(); await p.touchscreen.tap(b[0], b[1]); await sleep(300);
		const row = await G(() => { const r = document.querySelector('#menu-items [data-i="1"]').getBoundingClientRect(); return [r.x + 40, r.y + r.height / 2]; });
		await G(() => document.getElementById('b-back').click()); await sleep(200);
		for (let i = 0; i < 2; i++) { b = await at(); await p.touchscreen.touchStart(b[0], b[1]); for (let k = 1; k <= 5; k++) await p.touchscreen.touchMove(b[0] + (row[0] - b[0]) * k / 5, b[1] + (row[1] - b[1]) * k / 5); await p.touchscreen.touchEnd(); await sleep(200); }
		b = await at(); await p.touchscreen.tap(b[0], b[1]); await sleep(300);
		const on = await G((x, y) => !!(document.elementFromPoint(x, y) || document.body).closest('#menu-items [data-i]'), b[0], b[1]), after = await mode();
		A(on && after === 'deploy,0', 'a tap on the base opens the list under the finger and does not press it', [on, after, b, row]);
		await p.touchscreen.tap(b[0], b[1]); await sleep(500);
		A((await mode()).endsWith(',1'), 'and the next tap there does press it', await mode());
	}
} finally { await browser.close(); server.close(); }
T.done();
