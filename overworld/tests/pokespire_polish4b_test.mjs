// pokespire_polish4b_test.mjs — Pokespire POLISH ROUND 4 (the owner, 2026-12-25: "treat what we have as a first draft & continue to
// iteratively polish it"), PASS 2:
//   * the end of a run: a badge not won is its own pale shape in its place (the row was eight empty boxes)
//   * the map: nothing of it shows above the top bar (a strip of the scrolled map peeked over it)
//   * the starters: a card of a starting deck, pointed at, stands up large enough to read, on the screen; a finger held on one shows
//     it large (they were too small to read)
// In Chrome, a desktop and a phone.
//   node overworld/tests/pokespire_polish4b_test.mjs
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 8817, srv = await guestServer(PORT), br = await launch();
const step = (t) => t.page.evaluate(async () => {
	const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run();
	if (r.phase === 'combat') return P.act({ t: 'fight', a: AP.choose(r.combat) });
	const RUN = await import('/pokespire/js/run.js'); let k = (window.__p4b = (window.__p4b || 7) * 16807 % 2147483647);
	P.act(AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647));
});
try {
	// ---- a desktop: the starters, the map, the end
	{
		const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp: { width: 1440, height: 900, deviceScaleFactor: 1 } });
		await t.ready(); await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); }); await sleep(1000);
		const c = await t.page.evaluate(() => { const r = document.querySelectorAll('.ps-fcard')[1].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width }; });
		await t.page.mouse.move(c.x, c.y); await sleep(450);
		const big = await t.page.evaluate(() => { const card = document.querySelectorAll('.ps-fcard')[1].querySelector('.pc-card'), r = card.getBoundingClientRect(); return { w: r.width, inView: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth }; });
		A(big.w >= c.w * 1.6 && big.inView, '[desktop] a starting deck\'s card, pointed at, stands up large enough to read, all on the screen', { big, was: c.w });
		await t.page.mouse.move(5, 450);
		await t.page.evaluate(() => { const P = window.__pokespire; P.act({ t: 'pick', i: 0 }); }); await sleep(900);
		const top = await t.page.evaluate(() => { const hud = document.querySelector('.ps-hud').getBoundingClientRect(); const out = []; for (let x = 40; x < innerWidth - 40; x += 40) for (let y = 1; y < hud.top; y += 3) { const e = document.elementFromPoint(x, y); if (e && e.closest('.ps-mapscroll')) out.push([x, y]); } return { hudTop: hud.top, through: out.length }; });
		A(top.hudTop > 0 && top.through === 0, '[desktop] the map: nothing of it shows above the top bar', top);
		let end = null;
		for (let i = 0; i < 900 && !end; i++) { const ph = await t.page.evaluate(() => window.__pokespire.run().phase); if (ph === 'won' || ph === 'lost') { end = ph; break; } await step(t); await sleep(30); }
		A(!!end, '[desktop] the run comes to its end');
		await sleep(800);
		const slots = await t.page.evaluate(() => [...document.querySelectorAll('.ps-bslot')].map((s) => { const art = s.querySelector('.ps-badge-art, svg, img'); return { got: s.classList.contains('got'), art: !!art, filter: art ? getComputedStyle(art).filter : '' }; }));
		A(slots.length === 8 && slots.every((s) => s.art), '[desktop] the end of a run: every Gym\'s badge is in its place (8)', slots);
		A(slots.filter((s) => !s.got).length > 0 && slots.filter((s) => !s.got).every((s) => /invert/.test(s.filter) && /opacity/.test(s.filter)), '[desktop] a badge not won is a pale shape of itself, not an empty box', slots.filter((s) => !s.got).slice(0, 2));
		A(!t.errors.length, '[desktop] no page errors', t.errors);
		await t.close();
	}
	// ---- a phone: a finger held on a starting deck's card
	{
		const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
		await t.ready(); await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); }); await sleep(1000);
		const c = await t.page.evaluate(() => { const r = document.querySelectorAll('.ps-fcard')[0].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
		await t.page.touchscreen.touchStart(c.x, c.y); await sleep(750);
		const z = await t.page.evaluate(() => { const z = document.querySelector('.ps-cardzoom .pc-card'); return z ? z.getBoundingClientRect().width : 0; });
		await t.page.touchscreen.touchEnd(); await sleep(300);
		A(z >= 390 * 0.5 && !(await t.page.evaluate(() => window.__pokespire.zoomShown())) && (await t.page.evaluate(() => window.__pokespire.view().phase)) === 'starter', '[phone] a finger held on a starting deck\'s card shows it large; lifted, it goes, and nothing was chosen', z);
		A(!t.errors.length, '[phone] no page errors', t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
