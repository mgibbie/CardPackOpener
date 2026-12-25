// pokespire_polish4_test.mjs — Pokespire POLISH ROUND 4 (the owner, 2026-12-25: "treat what we have as a first draft & continue to
// iteratively polish it"). Each pass looks at every screen again (tools/pokespire-survey.mjs) and fixes what still looks unfinished.
// PASS 1:
//   * the reward: the cards are larger on a wide screen; the wild Pokemon that may be caught stands on the grass by them (the sky
//     over the cards was empty, and "Catch Charmander" had no Charmander to be seen); it covers no card and no button
//   * a fight with few to a side (four Pokemon or fewer) on a wide screen: they stand larger (240px), and still clear of the hand
//     and of every plate
// In Chrome, a desktop and a phone: a real run (the page's own act()).
//   node overworld/tests/pokespire_polish4_test.mjs
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 8816, srv = await guestServer(PORT), br = await launch();
const ov = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const VPS = { desktop: { width: 1440, height: 900, deviceScaleFactor: 1 }, phone: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
const step = (t) => t.page.evaluate(async () => {
	const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run();
	if (r.phase === 'combat') return P.act({ t: 'fight', a: AP.choose(r.combat) });
	const RUN = await import('/pokespire/js/run.js'); let k = (window.__p4 = (window.__p4 || 7) * 16807 % 2147483647);
	P.act(AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647));
});
try {
	for (const [name, vp] of Object.entries(VPS)) {
		const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp });
		await t.ready(); await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); });
		let fight = null, reward = null;
		for (let i = 0; i < 900 && !(fight && reward); i++) {
			const st = await t.page.evaluate(() => { const v = window.__pokespire.view(); return { phase: v.phase, n: v.combat && v.combat.units.length, round: v.combat && v.combat.round, catch: !!(v.pending && v.pending.reward && (v.pending.reward.catch || []).length) }; });
			if (!fight && st.phase === 'combat' && st.n <= 4 && st.round === 1) {
				await sleep(1200);
				fight = await t.page.evaluate(() => {
					const R = (sel) => [...document.querySelectorAll(sel)].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; });
					const k = document.getElementById('stage').getBoundingClientRect().width / document.getElementById('stage').offsetWidth;
					return { roomy: !!document.querySelector('.ps-arena.roomy'), side: document.querySelector('.ps-unit .ps-uspr').offsetWidth,   /* (its laid-out size: it breathes) */ sprites: R('.ps-unit .ps-uspr'), plates: R('.ps-unit .ps-plate'), hand: R('.ps-hand .pc-card') };
				});
			}
			if (!reward && st.phase === 'reward' && st.catch) {
				await sleep(800);
				reward = await t.page.evaluate(() => {
					const R = (sel) => [...document.querySelectorAll(sel)].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; });
					const k = document.getElementById('stage').getBoundingClientRect().width / document.getElementById('stage').offsetWidth;
					const v = window.__pokespire.view(), want = v.pending.reward.catch.map((w) => w.species), spr = document.querySelector('.ps-rwwild .ps-rwspr');
					return { want, got: [...document.querySelectorAll('.ps-rwwild')].map((e) => e.dataset.species), loaded: !!spr && spr.naturalWidth > 0, wild: R('.ps-rwwild .ps-rwspr'), cards: R('.ps-offer .pc-card'), btns: R('#stage .ps-acts .btn'), cw: document.querySelector('.ps-offer .pc-card').getBoundingClientRect().width / k, vw: innerWidth, vh: innerHeight };
				});
			}
			if (st.phase === 'won' || st.phase === 'lost') break;
			await step(t); await sleep(30);
		}
		// ---- the reward
		A(!!reward, `[${name}] the run comes to a reward with a wild Pokemon to catch`);
		if (reward) {
			A(JSON.stringify(reward.got) === JSON.stringify(reward.want) && reward.loaded, `[${name}] the wild Pokemon that may be caught (${reward.want.join(', ')}) stands on the field`, reward);
			A(reward.wild.every((w) => w[0] >= 0 && w[2] <= reward.vw && w[1] >= 0 && w[3] <= reward.vh && !reward.cards.some((c) => ov(w, c)) && !reward.btns.some((b) => ov(w, b))), `[${name}] it is on the screen, over no card and no button`, { wild: reward.wild });
			if (name === 'desktop') A(reward.cw >= 210, `[desktop] the reward's cards are larger (${Math.round(reward.cw)} on the stage, were 176)`);
		}
		// ---- a fight with few to a side
		A(!!fight, `[${name}] a fight with four Pokemon or fewer`);
		if (fight && name === 'desktop') {
			A(fight.roomy && Math.round(fight.side) === 240, `[desktop] few to a side: they stand larger (${Math.round(fight.side)} on the stage, were 192)`, fight.side);
			A(!fight.sprites.some((s) => fight.hand.some((c) => ov(s, c))) && !fight.sprites.some((s) => fight.plates.some((p) => ov(s, p))), '[desktop] and still clear of the hand and of every plate', fight);
		}
		if (fight && name === 'phone') A(!fight.roomy, '[phone] a phone keeps its own sizes');
		A(!t.errors.length, `[${name}] no page errors`, t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
