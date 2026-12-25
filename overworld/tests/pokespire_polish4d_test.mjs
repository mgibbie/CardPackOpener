// pokespire_polish4d_test.mjs — Pokespire POLISH ROUND 4 (the owner, 2026-12-25: "treat what we have as a first draft & continue to
// iteratively polish it"), PASS 4:
//   * a trainer's VS card, as a fight opens on a wide screen, stands up in the sky over the plates, not across your Pokemon
//   * a phone's starters: the cards of each starting deck are larger (the screen is taller now)
// In Chrome: a real run to the first Gym (the page's own act()).
//   node overworld/tests/pokespire_polish4d_test.mjs
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 8820, srv = await guestServer(PORT), br = await launch();
const ov = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
try {
	{
		const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp: { width: 1440, height: 900, deviceScaleFactor: 1 } });
		await t.ready(); await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); });
		let vs = null;
		for (let i = 0; i < 900 && !vs; i++) {
			const st = await t.page.evaluate(() => { const r = window.__pokespire.run(); return { phase: r.phase, kind: r.combat && r.combat.kind }; });
			if (st.phase === 'won' || st.phase === 'lost') break;
			await t.page.evaluate(async () => {
				const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run();
				if (r.phase === 'combat') return P.act({ t: 'fight', a: AP.choose(r.combat) });
				const RUN = await import('/pokespire/js/run.js'); let k = (window.__p4d = (window.__p4d || 7) * 16807 % 2147483647);
				P.act(AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647));
			});
			vs = await t.page.evaluate(() => { const v = document.querySelector('.ps-vs'); if (!v) return null; const R = (sel) => [...document.querySelectorAll(sel)].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }); const r = v.getBoundingClientRect(); return { box: [r.left, r.top, r.right, r.bottom], sprites: R('.ps-unit .ps-uspr') }; });
			await sleep(30);
		}
		A(!!vs, '[desktop] a trainer\'s fight opens with its VS card');
		if (vs) A(vs.sprites.length >= 2 && !vs.sprites.some((s) => ov(vs.box, s)), '[desktop] the VS card stands over no Pokemon (up in the sky over the plates)', vs);
		A(!t.errors.length, '[desktop] no page errors', t.errors);
		await t.close();
	}
	{
		const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
		await t.ready(); await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); }); await sleep(800);
		const w = await t.page.evaluate(() => document.querySelector('.ps-fcard .pc-card').offsetWidth);
		A(w >= 92, `[phone] a starting deck's cards are larger (${w} on the stage, were 72)`);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
