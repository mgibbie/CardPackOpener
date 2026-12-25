// pokespire_polish3_mart_test.mjs — Pokespire POLISH ROUND 3, stage 7 (Plans/POKESPIRE_POLISH3_PLAN.md): THE POKE MART.
// The survey (2026-12-24): the goods hung in front of the shelves; a card for sale had no price tag like the items'; and the till
// and the baskets showed as two plain blocks under the goods (the goods hid their tops). Now:
//   * the till (with its register) and the baskets stand at the front of the floor, seen whole (places.js)
//   * each row of goods stands on a shelf board; a card's price is the items' tag; "For <Pokemon>" still reads whole
// In node (the room's rects) and Chrome, a desktop and a phone (a real run to its first Mart).
//   node overworld/tests/pokespire_polish3_mart_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const P = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/places.js')).href);
{
	for (const [w, h] of [[1400, 800], [780, 1500]]) {
		const p = P.placeOf('mart', w, h, 'test', { top: 100 }), till = p.rects.filter((r) => r[4] === '#3a78c8' && r[1] > p.floor)[0];
		const baskets = p.rects.filter((r) => (r[4] === '#e0503c' || r[4] === '#f06a50') && r[1] > p.floor && r[2] >= 40);
		A(!!till && till[1] + till[3] >= h - 2 * P.NEAR * 6 && baskets.length === 3 && baskets.every((b) => b[1] >= h - 2 * P.NEAR * 30), `the Mart's till and baskets stand at the front of its floor (${w}x${h}), where no goods hide them`, { till, baskets: baskets.map((b) => b[1]), h });
	}
}
const PORT = 8814, srv = await guestServer(PORT), br = await launch();
const VPS = { desktop: { width: 1440, height: 900, deviceScaleFactor: 1 }, phone: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
try {
	for (const [name, vp] of Object.entries(VPS)) {
		const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp });
		await t.ready(); await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); });
		let at = false;
		for (let i = 0; i < 900 && !at; i++) {
			const ph = await t.page.evaluate(() => window.__pokespire.run().phase); if (ph === 'shop') { at = true; break; } if (ph === 'won' || ph === 'lost') break;
			await t.page.evaluate(async () => { const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run(); if (r.phase === 'combat') return P.act({ t: 'fight', a: AP.choose(r.combat) }); const RUN = await import('/pokespire/js/run.js'); let k = (window.__p3m = (window.__p3m || 7) * 16807 % 2147483647); P.act(AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647)); });
			await sleep(30);
		}
		A(at, `[${name}] the run comes to a Poke Mart`);
		if (!at) { await t.close(); continue; }
		await sleep(700);
		const m = await t.page.evaluate(() => {
			const rows = [...document.querySelectorAll('#stage .ps-offer.ps-shop')].map((r) => getComputedStyle(r, '::after').content);
			const card = document.querySelector('.ps-shop .ps-ctag'), item = document.querySelector('.ps-shop .ps-gtag');
			const fors = [...document.querySelectorAll('.ps-shop .ps-for')].map((f) => { const s = f.querySelector('span'); return { text: f.textContent.trim(), cut: !!s && s.scrollWidth > s.clientWidth + 1 }; });
			return { rows, cardTag: card && getComputedStyle(card).backgroundColor, itemTag: item && getComputedStyle(item).backgroundColor, clip: card && getComputedStyle(card).clipPath, fors };
		});
		A(m.rows.length >= 1 && m.rows.every((c) => c && c !== 'none'), `[${name}] each row of goods stands on a shelf board`, m.rows);
		A(!!m.cardTag && m.cardTag === m.itemTag && /polygon/.test(m.clip || ''), `[${name}] a card's price is the same tag as an item's (${m.cardTag})`, m);
		A(m.fors.length >= 1 && m.fors.every((f) => !f.cut && /^For \S/.test(f.text)), `[${name}] "For <Pokemon>" on every card still reads whole beside the tag`, m.fors);
		A(!t.errors.length, `[${name}] no page errors`, t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
