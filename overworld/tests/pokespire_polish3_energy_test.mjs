// pokespire_polish3_energy_test.mjs — Pokespire POLISH ROUND 3, stage 4 (Plans/POKESPIRE_POLISH3_PLAN.md): ENERGY AND WHOSE TURN.
// The survey (2026-12-24): energy was three small coins inside each plate, easy to miss. Now the energy of the Pokemon whose hand
// is open stands large by the hand, "what it has / the most it had this round", and goes down as a card is played (with a
// shake); and that Pokemon stands lit (its platform glows, a marker hops over its plate).
// In Chrome, a desktop (a team of two: the hand tabs are up) and a phone: real fights, cards played through the page's act().
//   node overworld/tests/pokespire_polish3_energy_test.mjs
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 8803, srv = await guestServer(PORT), br = await launch();
const ov = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const R = (sel) => `[...document.querySelectorAll('${sel}')].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })`;
const look = (t) => t.page.evaluate(new Function(`const P = window.__pokespire, v = P.view(), C = v.combat, sel = document.querySelector('.ps-unit.side-you.sel'), u = C && C.units.find((x) => x.uid === (sel && sel.dataset.uid));
	const orb = document.querySelector('.ps-bigenergy .ps-beorb'), r = orb && orb.getBoundingClientRect();
	return { shown: P.energyShown(), engine: u ? u.energy : null, sel: sel && sel.dataset.uid, orb: r ? [r.left, r.top, r.right, r.bottom] : null, cards: ${R('.ps-hand .pc-card')}, tabs: ${R('.ps-handtabs .btn')},
		lit: sel ? getComputedStyle(sel.querySelector('.ps-platform')).filter : '', marker: sel ? getComputedStyle(sel.querySelector('.ps-plate'), '::before').content : '', tabsUp: !!document.querySelector('.ps-handtabs'), btns: ${R('.ps-cbar .btn')}.map((r) => r.map(Math.round)) };`));
const step = (t) => t.page.evaluate(async () => {
	const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run();
	if (r.phase === 'combat') return P.act({ t: 'fight', a: AP.choose(r.combat) });
	const RUN = await import('/pokespire/js/run.js'), L = RUN.legalRun(r), c = L.find((a) => a.t === 'catch' && a.release == null);
	if (c) return P.act(c);   // (catch the first wild one there is: a team of two)
	let k = (window.__p3e = (window.__p3e || 11) * 16807 % 2147483647);
	P.act(AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647));
});
const playOne = (t) => t.page.evaluate(() => { const P = window.__pokespire, L = P.legal(), sel = document.querySelector('.ps-unit.side-you.sel'); const a = L.find((x) => x.t === 'fight' && x.a.t === 'play' && (!sel || x.a.u === sel.dataset.uid)); if (!a) return false; P.act(a); return true; });
try {
	for (const [name, vp, team] of [['desktop', { width: 1440, height: 900, deviceScaleFactor: 1 }, 2], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 1]]) {
		const t = await openGame(br, PORT, 'pokespire', '?seed=p3energy', { vp });
		await t.ready(); await sleep(500);
		await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); });
		let ok = false;
		for (let i = 0; i < 900 && !ok; i++) {
			const st = await t.page.evaluate(() => { const v = window.__pokespire.view(); return { phase: v.phase, team: v.team.length, round: v.combat && v.combat.round }; });
			if (st.phase === 'combat' && st.team >= team && st.round === 1) { ok = true; break; }
			if (st.phase === 'won' || st.phase === 'lost') break;
			await step(t); await sleep(30);
		}
		A(ok, `[${name}] a fight with a team of ${team}`);
		if (!ok) { await t.close(); continue; }
		await sleep(900);
		const a = await look(t);
		A(!!a.shown && a.shown.n === a.engine && a.shown.of >= a.shown.n && a.shown.of >= 3, `[${name}] the energy of the Pokemon whose hand is open stands large by the hand: ${a.shown && a.shown.n}/${a.shown && a.shown.of}, as the engine has it`, a);
		A(!!a.orb && a.orb[0] >= 0 && a.orb[1] >= 0 && a.orb[2] <= vp.width && a.orb[3] <= vp.height, `[${name}] all of it on the screen`, a.orb);
		A(!a.cards.some((c) => ov(a.orb, c)) && !a.tabs.some((c) => ov(a.orb, c)), `[${name}] it covers no card of the hand${a.tabsUp ? ' and no hand tab' : ''}`, { orb: a.orb, tabs: a.tabs.map((r) => r.map(Math.round)), first: a.cards[0] && a.cards[0].map(Math.round), last: a.cards[a.cards.length - 1] && a.cards[a.cards.length - 1].map(Math.round), btns: a.btns });
		if (name === 'desktop') A(a.tabsUp, '[desktop] two Pokemon: the hand tabs are up, and the energy keeps clear of them');
		A(/brightness/.test(a.lit) && a.marker && a.marker !== 'none', `[${name}] the Pokemon whose hand is open stands lit: its platform glows, a marker over its plate`, { lit: a.lit, marker: a.marker });
		const played = await playOne(t); await sleep(250);
		const b = await look(t);
		A(played && b.shown && b.shown.n === b.engine && b.shown.n < a.shown.n && b.shown.of === a.shown.of && b.shown.fx === 'spent', `[${name}] a card played: it goes down (${a.shown.n} -> ${b.shown && b.shown.n} of ${b.shown && b.shown.of}) and shakes`, b.shown);
		A(!t.errors.length, `[${name}] no page errors`, t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
