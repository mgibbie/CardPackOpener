// pokespire_polish3_quiet_test.mjs — Pokespire POLISH ROUND 3, stage 5 (Plans/POKESPIRE_POLISH3_PLAN.md): THE QUIET SCREENS.
// The survey (2026-12-24): Sound, Volume and Graphics were three full-size plates on the title; a log strip took the foot of every
// screen outside a fight (an empty one on the starters' screen); an event was mostly empty sky. The owner: "Log button everywhere".
//   * the title has one Options plate; Sound, Volume and Graphics are in the pop-up it opens
//   * on every screen the log strip is hidden and a Log button, in the corner, opens it (none while nothing has happened)
//   * an event has your lead Pokemon on the road, clear of the choices
// In Chrome, a desktop and a phone: a real run (the page's own act()).
//   node overworld/tests/pokespire_polish3_quiet_test.mjs
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 8812, srv = await guestServer(PORT), br = await launch();
const ov = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const WANT = ['map', 'reward', 'event', 'rest', 'shop', 'lost'];
const VPS = { desktop: { width: 1440, height: 900, deviceScaleFactor: 1 }, phone: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
try {
	for (const [name, vp] of Object.entries(VPS)) {
		const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp });
		await t.ready(); await sleep(700);
		// ---- the title
		const title = await t.page.evaluate(() => ({ opts: !!document.querySelector('.ps-menu .b-options'), loose: ['.b-sfx', '.b-vol', '.b-quality'].filter((s) => document.querySelector(s)).length }));
		A(title.opts && title.loose === 0, `[${name}] the title has one Options plate, and no Sound, Volume or Graphics plates of its own`, title);
		await t.page.evaluate(() => document.querySelector('.b-options').click()); await sleep(250);
		A(await t.page.evaluate(() => ['.b-sfx', '.b-vol', '.b-quality'].every((s) => document.querySelector('.ps-modal ' + s))), `[${name}] Options opens a pop-up with Sound, Volume and Graphics`);
		await t.page.keyboard.press('Escape'); await t.page.evaluate(() => { for (const m of document.querySelectorAll('.ps-modal')) m.closest('.modal-layer, .ps-modal') && m.remove(); }); await sleep(150);
		await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); }); await sleep(400);
		A(await t.page.evaluate(() => !document.querySelector('.ps-logcorner')), `[${name}] the starters' screen: nothing has happened yet, so no Log button (and no empty strip)`);
		const seen = {};
		for (let step = 0; step < 900; step++) {
			const ph = await t.page.evaluate(() => window.__pokespire.run().phase);
			if (WANT.includes(ph) && !seen[ph]) {
				await sleep(500);
				seen[ph] = await t.page.evaluate(() => {
					const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
					const ov = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
					const log = document.querySelector('.ps-log'), b = document.querySelector('.ps-logcorner'), br = box(b);
					const choices = [...document.querySelectorAll('#stage .ps-acts .btn, #stage .ps-node')].filter((e) => e.offsetParent).map(box);
					const mon = document.querySelector('.ps-evmon .ps-evspr'), mr = box(mon);
					return { stripHidden: !log || getComputedStyle(log).display === 'none', btn: br, inView: !!br && br[0] >= 0 && br[1] >= 0 && br[2] <= innerWidth && br[3] <= innerHeight, covers: br ? choices.filter((c) => c && ov(br, c)).length : 0,
						mon: mr, monOk: !!mr && mr[0] >= 0 && mr[2] <= innerWidth && mr[1] >= 0 && mr[3] <= innerHeight && mon.naturalWidth > 0, monCovers: mr ? choices.filter((c) => c && ov(mr, c)).length : 0 };
				});
				if (ph === 'reward' && !seen.opened) {   // (the button opens what has happened)
					await t.page.evaluate(() => document.querySelector('.ps-logcorner').click()); await sleep(250);
					seen.opened = await t.page.evaluate(() => document.querySelectorAll('.ps-modal .ps-loglist > div').length);
					await t.page.evaluate(() => { const m = document.querySelector('.ps-modal .b-close, .ps-modal .btn.close, .ps-modal [data-close]'); if (m) m.click(); });
					await t.page.keyboard.press('Escape'); await sleep(200);
				}
			}
			if (ph === 'won' || ph === 'lost') break;
			await t.page.evaluate(async () => {
				const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run();
				if (r.phase === 'combat') return P.act({ t: 'fight', a: AP.choose(r.combat) });
				const RUN = await import('/pokespire/js/run.js'); let k = (window.__p3q = (window.__p3q || 7) * 16807 % 2147483647);
				P.act(AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647));
			});
			await sleep(40);
		}
		for (const ph of WANT) {
			const s = seen[ph];
			A(!!s, `[${name}] the run comes to the ${ph} screen`);
			if (!s) continue;
			A(s.stripHidden && !!s.btn && s.inView && s.covers === 0, `[${name}] ${ph}: no log strip; a Log button on the screen, over no choice`, s);
		}
		A(seen.opened >= 2, `[${name}] the Log button opens what has happened`, seen.opened);
		if (seen.event) A(seen.event.monOk && seen.event.monCovers === 0, `[${name}] an event: your lead Pokemon stands in it, on the screen, clear of the choices`, seen.event);
		A(!t.errors.length, `[${name}] no page errors`, t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
