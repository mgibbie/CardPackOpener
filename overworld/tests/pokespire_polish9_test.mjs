// pokespire_polish9_test.mjs — Pokespire POLISH ROUND 9 (the owner, 2026-12-25: "Treat what we have as a first draft & continue to
// improve"): screens the survey seldom reached.
//   * a note at the foot of the screen lay over the choices there (on the tall grass, over the Catch buttons): where it would cover a
//     button or a card it stands under the top bar and the screen's heading instead
//   * a treasure stop was a screen of sky over one button: its chest stands open on the ground, light rising out of it
// In Chrome, a desktop and a phone: a real run (the page's own act()), steered to a treasure stop.
//   node overworld/tests/pokespire_polish9_test.mjs
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 8852, srv = await guestServer(PORT), br = await launch();
const ov = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
try {
	for (const [name, vp] of [['desktop', { width: 1440, height: 900, deviceScaleFactor: 1 }], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const t = await openGame(br, PORT, 'pokespire', '?seed=rare3', { vp });
		await t.ready(); await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); }); await sleep(400);
		let chest = null, note = null;
		for (let i = 0; i < 900 && !(chest && note); i++) {
			const ph = await t.page.evaluate(() => window.__pokespire.run().phase);
			if (ph === 'reward') {
				await sleep(500);
				const m = await t.page.evaluate(() => {
					const R = (sel) => [...document.querySelectorAll(sel)].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; });
					const c = document.querySelector('.ps-chest'), head = document.querySelector('.ps-main > .ps-head');
					return { treasure: /Treasure/.test(head ? head.textContent : ''), chest: c ? R('.ps-chest')[0] : null, svg: !!(c && c.querySelector('svg rect')), btns: R('#stage .ps-acts .btn, #stage .ps-offer .pc-card'), head: head ? R('.ps-main > .ps-head')[0] : null, vw: innerWidth, vh: innerHeight };
				});
				if (m.treasure && !chest) chest = m;
				if (!note) {   // (a note while the reward's choices are up)
					await t.page.evaluate(() => window.__pokespire.toast('A note to read, at the foot of the screen.', 4000)); await sleep(150);
					note = await t.page.evaluate(() => { const n = document.getElementById('ps-toast'), r = n.getBoundingClientRect(), head = document.querySelector('.ps-main > .ps-head'); return { box: [r.left, r.top, r.right, r.bottom], btns: [...document.querySelectorAll('#stage .btn, #stage .pc-card')].filter((e) => e.offsetParent).map((e) => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }), headB: head ? head.getBoundingClientRect().bottom : 0 }; });
				}
			}
			if (ph === 'won' || ph === 'lost') { await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); }); await sleep(300); continue; }   // (it fell before the first chest: another run)
			await t.page.evaluate(async () => {
				const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run();
				if (r.phase === 'combat') return P.act({ t: 'fight', a: AP.choose(r.combat) });
				const RUN = await import('/pokespire/js/run.js'), L = RUN.legalRun(r);
				if (r.phase === 'map') { const v = P.view(), row = v.map && v.pos ? v.map[v.pos.r + 1] : v.map && v.map[0]; const g = L.find((a) => a.t === 'go' && row && row.find((n) => n.c === a.c && n.type === 'treasure')); if (g) return P.act(g); }
				let k = (window.__p9 = (window.__p9 || 7) * 16807 % 2147483647);
				P.act(AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647));
			});
			await sleep(30);
		}
		A(!!note && !note.btns.some((b) => ov(note.box, b)) && note.box[1] >= note.headB, `[${name}] a note over the reward's choices goes up under the heading: it covers no button and no card`, note && { box: note.box, headB: note.headB });
		A(!!chest && chest.svg && !!chest.chest, `[${name}] a treasure stop: its chest stands open on the ground`, chest);
		if (chest && chest.chest) A(chest.chest[0] >= 0 && chest.chest[2] <= chest.vw && !chest.btns.some((b) => ov(chest.chest, b)) && !(chest.head && ov(chest.chest, chest.head)), `[${name}] on the screen, over no button and not over the heading`, chest);
		A(!t.errors.length, `[${name}] no page errors`, t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
