// pokespire_polish3_buttons_test.mjs — Pokespire POLISH ROUND 3, stage 2 (Plans/POKESPIRE_POLISH3_PLAN.md): ONE KIND OF BUTTON.
// The survey (2026-12-24): the reward screen, the Mart and the end of a run had the site kit's buttons, the rest of the game
// square pixel plates; the reward row's buttons were three heights. Now every choice is the same plate (a hard dark frame and
// a drop under it), a row of choices is one height, and the Center's choices each have an icon.
// In Chrome, a desktop and a phone: a real run (the page's own act()), each screen with choices checked the first time it is seen.
//   node overworld/tests/pokespire_polish3_buttons_test.mjs
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 8798, srv = await guestServer(PORT), br = await launch();
const VPS = { desktop: { width: 1440, height: 900, deviceScaleFactor: 1 }, phone: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const WANT = ['reward', 'event', 'rest', 'shop', 'lost'];
try {
	for (const [name, vp] of Object.entries(VPS)) {
		const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp });
		await t.ready(); await sleep(600);
		await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); });
		const seen = {};
		for (let step = 0; step < 900; step++) {
			const ph = await t.page.evaluate(() => window.__pokespire.run().phase);
			if (WANT.includes(ph) && !seen[ph]) {
				await sleep(500);
				seen[ph] = await t.page.evaluate(() => {
					const btns = [...document.querySelectorAll('#stage .ps-acts .btn:not(.ps-cardbtn)')].filter((b) => b.offsetParent);
					const framed = btns.filter((b) => /rgb\(16, 19, 27\) 0px 0px 0px 4px/.test(getComputedStyle(b).boxShadow)).length;
					const rows = [...document.querySelectorAll('#stage .ps-acts:not(.col)')].map((r) => [...r.children].filter((b) => b.matches('.btn:not(.ps-cardbtn)') && b.offsetParent).map((b) => Math.round(b.getBoundingClientRect().height)));
					const uneven = rows.filter((hs) => hs.length > 1 && Math.max(...hs) - Math.min(...hs) > 1);
					const center = [...document.querySelectorAll('#stage[data-phase="rest"] .ps-acts .btn')].filter((b) => b.offsetParent && !b.classList.contains('b-leave')).map((b) => !!b.querySelector('.ps-chicon'));
					return { n: btns.length, framed, rows, uneven: uneven.length, center };
				});
			}
			if (ph === 'won' || ph === 'lost') break;
			await t.page.evaluate(async () => {
				const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run();
				if (r.phase === 'combat') return P.act({ t: 'fight', a: AP.choose(r.combat) });
				const RUN = await import('/pokespire/js/run.js'); let k = (window.__p3k = (window.__p3k || 7) * 16807 % 2147483647);
				P.act(AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647));
			});
			await sleep(40);
		}
		for (const ph of WANT) {
			const s = seen[ph];
			A(!!s, `[${name}] the run comes to the ${ph} screen`);
			if (!s) continue;
			A(s.n > 0 && s.framed === s.n, `[${name}] ${ph}: every choice is a pixel plate (${s.framed} of ${s.n})`, s);
			A(s.uneven === 0, `[${name}] ${ph}: each row of choices is one height`, s.rows);
			if (ph === 'rest') A(s.center.length >= 2 && s.center.every(Boolean), `[${name}] the Center: each choice but Leave has its icon`, s.center);
		}
		A(!t.errors.length, `[${name}] no page errors`, t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
