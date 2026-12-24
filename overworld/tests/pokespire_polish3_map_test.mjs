// pokespire_polish3_map_test.mjs — Pokespire POLISH ROUND 3, stage 6 (Plans/POKESPIRE_POLISH3_PLAN.md): THE MAP.
// The survey (2026-12-24): every stop was a pale square much like the next (Wild Pokemon and events the same cream, the others
// pastel, and every stop ahead dimmed to half its colour), and on a phone the key took two rows. Now each kind of stop has its own clear colour, kept ahead of you; past stops
// are still faded; on a phone the key is one row of icons (a press still names the kind).
// In Chrome, a desktop and a phone, a run's first map.
//   node overworld/tests/pokespire_polish3_map_test.mjs
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 8813, srv = await guestServer(PORT), br = await launch();
const VPS = { desktop: { width: 1440, height: 900, deviceScaleFactor: 1 }, phone: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const KINDS = ['fight', 'elite', 'rest', 'shop', 'event', 'treasure', 'grass'];
try {
	for (const [name, vp] of Object.entries(VPS)) {
		const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp });
		await t.ready(); await sleep(500);
		await t.page.evaluate(async () => { const P = window.__pokespire; await P.newRun('kanto'); P.act({ t: 'pick', i: 0 }); });
		await sleep(900);
		const m = await t.page.evaluate((KINDS) => {
			const col = {}, ahead = {};
			for (const k of KINDS) {
				const ns = [...document.querySelectorAll('.ps-mapscroll .ps-node.t-' + k)];
				if (!ns.length) continue;
				const plain = ns.find((n) => !n.classList.contains('can') && !n.classList.contains('here') && !n.classList.contains('past'));   // (a stop you can go to next is white, and hops: it stands out on purpose)
				if (!plain) continue;
				col[k] = getComputedStyle(plain).backgroundColor;
				ahead[k] = ns.filter((n) => n.classList.contains('ahead') && !n.classList.contains('can')).map((n) => getComputedStyle(n).backgroundColor);
			}
			const lg = [...document.querySelectorAll('.ps-legend .ps-lg')].map((b) => ({ top: Math.round(b.getBoundingClientRect().top), name: b.querySelector('.ps-lgname') ? getComputedStyle(b.querySelector('.ps-lgname')).display : 'none', title: b.title, w: b.getBoundingClientRect().width }));
			return { col, ahead, lg };
		}, KINDS);
		const kinds = Object.keys(m.col), cols = Object.values(m.col);
		A(kinds.length >= 5 && new Set(cols).size === cols.length, `[${name}] each kind of stop on the map has its own colour (${kinds.join(', ')})`, m.col);
		A(Object.values(m.ahead).flat().length > 0 && Object.entries(m.ahead).every(([k, cs]) => cs.every((c) => c === m.col[k] && c !== 'rgb(207, 214, 216)')), `[${name}] a stop ahead of you keeps its kind's colour (none greyed)`, Object.fromEntries(Object.entries(m.ahead).map(([k, cs]) => [k, [m.col[k], cs.filter((c) => c !== m.col[k])]]).filter(([, v]) => v[1].length)));
		if (name === 'phone') {
			A(m.lg.length >= 5 && new Set(m.lg.map((x) => x.top)).size === 1 && m.lg.every((x) => x.name === 'none' && /Point out every/.test(x.title)), '[phone] the key is one row of icons, each still named when pressed or read', m.lg);
			A(m.lg.every((x) => x.w >= 40), '[phone] each of its buttons is still big enough for a finger (40px or more)', m.lg.map((x) => Math.round(x.w)));
			// a press on one names the kind (as before)
			const b = await t.page.evaluate(() => { const r = document.querySelector('.ps-legend .ps-lg').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
			await t.page.touchscreen.tap(b.x, b.y); await sleep(300);
			A(await t.page.evaluate(() => { const n = document.querySelector('.ps-mapnote, [data-kind][data-all]'); return !!n && !n.hidden && n.textContent.length > 8; }), '[phone] a press on one says what that kind of stop is');
		} else {
			A(m.lg.every((x) => x.name !== 'none'), '[desktop] the key names every kind beside its icon');
		}
		A(!t.errors.length, `[${name}] no page errors`, t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
