// pokespire_polish6_test.mjs — Pokespire POLISH ROUND 6 (the owner, 2026-12-25: "continue to improve"): THE POP-UPS. They were small
// boxes of small words in the middle of a large screen.
//   * on a wide screen a pop-up is at least 560 wide (on the stage) and its words 22, and it fits the screen
//   * choosing one of your Pokemon (Forget, Upgrade): each shows itself and how many cards it has (they were plain names)
//   * an empty Bag says what goes in it, beside its icon (it was one small grey line)
// In Chrome, a desktop and a phone: a real run (the page's own act()).
//   node overworld/tests/pokespire_polish6_test.mjs
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 8824, srv = await guestServer(PORT), br = await launch();
const step = (t) => t.page.evaluate(async () => { const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run(); if (r.phase === 'combat') return P.act({ t: 'fight', a: AP.choose(r.combat) }); const RUN = await import('/pokespire/js/run.js'); let k = (window.__p6 = (window.__p6 || 7) * 16807 % 2147483647); P.act(AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647)); });
const box = (t) => t.page.evaluate(() => { const b = document.querySelector('.ps-modal .modal-box'); if (!b) return null; const r = b.getBoundingClientRect(), k = document.getElementById('stage').getBoundingClientRect().width / document.getElementById('stage').offsetWidth; return { w: b.offsetWidth, font: parseFloat(getComputedStyle(b).fontSize), inView: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, k }; });
const shut = (t) => t.page.evaluate(() => { for (const m of document.querySelectorAll('.ps-modal')) m.remove(); });
try {
	for (const [name, vp] of [['desktop', { width: 1440, height: 900, deviceScaleFactor: 1 }], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp });
		await t.ready(); await sleep(500);
		await t.page.evaluate(() => document.querySelector('.b-options').click()); await sleep(300);
		const o = await box(t);
		if (name === 'desktop') A(o && o.w >= 560 && o.font >= 22 && o.inView, '[desktop] a pop-up (Options) is wide and its words large, and it fits the screen', o);
		else A(o && o.inView, '[phone] a pop-up (Options) fits the screen', o);
		await shut(t);
		await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); });
		let bag = null, pick = null;
		for (let i = 0; i < 700 && !(bag && pick); i++) {
			const v = await t.page.evaluate(() => { const v = window.__pokespire.view(); return { phase: v.phase, bag: (v.bag || []).length, team: v.team.length }; });
			if (!bag && v.phase === 'reward' && v.bag === 0 && (await t.page.evaluate(() => !!document.querySelector('.b-bag')))) {
				await sleep(400); await t.page.evaluate(() => document.querySelector('.b-bag').click()); await sleep(300);
				bag = await t.page.evaluate(() => { const e = document.querySelector('.ps-modal .ps-emptybag'); if (!e) return null; const r = e.getBoundingClientRect(); return { icon: !!e.querySelector('.ps-nicon'), text: e.textContent.trim(), inView: r.left >= 0 && r.right <= innerWidth }; });
				await shut(t);
			}
			if (!pick && v.phase === 'rest' && v.team >= 2) {
				await sleep(400); await t.page.evaluate(() => document.querySelector('.b-forget-open').click()); await sleep(300);
				pick = await t.page.evaluate(() => { const team = window.__pokespire.view().team; return [...document.querySelectorAll('.ps-modal .ps-pickmon')].map((b, i) => ({ spr: !!(b.querySelector('.ps-ispr') && b.querySelector('.ps-ispr').naturalWidth > 0), name: b.textContent, n: (team[i].deck || []).length })); });
				await shut(t);
			}
			if (v.phase === 'won' || v.phase === 'lost') break;
			await step(t); await sleep(30);
		}
		A(!!bag && bag.icon && /held item/.test(bag.text) && bag.inView, `[${name}] an empty Bag says what goes in it, beside its icon, on the screen`, bag);
		A(!!pick && pick.length >= 2 && pick.every((p) => p.spr && p.name.includes(p.n + ' cards')), `[${name}] choosing a Pokemon to forget a card of: each shows itself and how many cards it has`, pick);
		A(!t.errors.length, `[${name}] no page errors`, t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
