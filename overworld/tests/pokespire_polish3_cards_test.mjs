// pokespire_polish3_cards_test.mjs — Pokespire POLISH ROUND 3, stage 3 (Plans/POKESPIRE_POLISH3_PLAN.md): CARDS.
// The survey (2026-12-24): a Normal card's picture was a grey sketch (its colours olive-grey), and on a phone a card's words are
// tiny (a card pointed at only grows 1.3 times).
//   * Normal has its own warm colours, apart from Ground's and Fighting's
//   * on a phone a finger held still on a card shows it large, with what its words mean, until it lifts; lifting it then plays
//     and picks nothing; a tap still picks; a mouse held down shows nothing large (it has the lift and the word boxes)
//   node overworld/tests/pokespire_polish3_cards_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { TYPE_ART } = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/cardart.js')).href);
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), dist = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
{
	const [r, g, b] = rgb(TYPE_ART.Normal[1]);
	A(r - b >= 50 && r > g, 'Normal\'s colour is warm (more red than blue): no longer olive-grey', TYPE_ART.Normal);
	A(dist(TYPE_ART.Normal[1], TYPE_ART.Ground[1]) > 60 && dist(TYPE_ART.Normal[1], TYPE_ART.Fighting[1]) > 60, 'and still apart from Ground\'s and Fighting\'s', [dist(TYPE_ART.Normal[1], TYPE_ART.Ground[1]), dist(TYPE_ART.Normal[1], TYPE_ART.Fighting[1])]);
}
const PORT = 8799, srv = await guestServer(PORT), br = await launch();
const toFight = async (t) => {
	await t.page.evaluate(async () => { const P = window.__pokespire; await P.newRun('kanto'); P.act({ t: 'pick', i: 0 }); P.act(P.legal().find((a) => a.t === 'go')); });
	await sleep(1500);
};
const cardAt = (t, k = 0) => t.page.evaluate((k) => { const b = [...document.querySelectorAll('.ps-hand .ps-cardbtn')].filter((x) => !x.disabled)[k]; if (!b) return null; const r = b.querySelector('.pc-card').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.4, w: r.width }; }, k);
try {
	// ---------- a phone
	{
		const t = await openGame(br, PORT, 'pokespire', '?seed=p3cards', { vp: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
		await t.ready(); await toFight(t);
		const c = await cardAt(t);
		A(!!c, 'a fight: the hand has a card to play');
		const acts0 = await t.page.evaluate(() => window.__pokespire.record().acts.length);
		await t.page.touchscreen.touchStart(c.x, c.y); await sleep(750);
		const z = await t.page.evaluate(() => { const z = document.querySelector('.ps-cardzoom'); if (!z) return null; const card = z.querySelector('.pc-card').getBoundingClientRect(); return { w: card.width, inView: card.top >= 0 && card.bottom <= innerHeight && card.left >= 0 && card.right <= innerWidth, tips: z.querySelectorAll('.ps-zoomtip').length, id: window.__pokespire.zooms().slice(-1)[0] }; });
		A(!!z && z.w >= 390 * 0.5 && z.w > c.w * 2 && z.inView, 'a finger held still on a card shows it large: over half the screen\'s width, more than twice the hand\'s size, all on the screen', { z, hand: c.w });
		await t.page.touchscreen.touchEnd(); await sleep(400);
		const after = await t.page.evaluate(() => ({ shown: window.__pokespire.zoomShown(), acts: window.__pokespire.record().acts.length, picked: !!document.querySelector('.ps-hand .ps-cardbtn.picked') }));
		A(!after.shown, 'the finger lifts: it goes');
		A(after.acts === acts0 && !after.picked, 'and lifting it played nothing and picked nothing', { acts0, after });
		const tap = await cardAt(t);
		await t.page.touchscreen.tap(tap.x, tap.y); await sleep(300);
		A(await t.page.evaluate(() => !!document.querySelector('.ps-hand .ps-cardbtn.picked') && !document.querySelector('.ps-cardzoom')), 'a tap still picks the card (pick, then play), and shows nothing large');
		A(!t.errors.length, '[phone] no page errors', t.errors);
		await t.close();
	}
	// ---------- what the large card says: every word on the card that means something, as the hand's word boxes say it
	{
		const t = await openGame(br, PORT, 'pokespire', '?seed=p3cards', { vp: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
		await t.ready(); await toFight(t);
		const want = await t.page.evaluate(async () => {
			const W = await import('/pokespire/js/words.js'), { CARD } = await import('/pokespire/js/combat.js');
			return [...document.querySelectorAll('.ps-hand .ps-cardbtn:not(:disabled) .pc-card[data-card]')].map((e) => W.tipsOfCard(CARD.get(e.dataset.card) || {}).map((w) => w.name));
		});
		let checked = 0;
		for (let k = 0; k < want.length; k++) {
			const c = await cardAt(t, k); if (!c) continue;
			await t.page.touchscreen.touchStart(c.x, c.y); await sleep(700);
			const got = await t.page.evaluate(() => [...document.querySelectorAll('.ps-cardzoom .ps-zoomtip b')].map((b) => b.textContent));
			await t.page.touchscreen.touchEnd(); await sleep(250);
			A(JSON.stringify(got) === JSON.stringify(want[k]), `card ${k + 1} shown large lists what its words mean (${want[k].join(', ') || 'none'})`, { got, want: want[k] });
			checked++;
		}
		A(checked >= 3, 'every card of the hand was held and seen large', checked);
		await t.close();
	}
	// ---------- a desktop's mouse: held down, nothing large
	{
		const t = await openGame(br, PORT, 'pokespire', '?seed=p3cards', { vp: { width: 1440, height: 900, deviceScaleFactor: 1 } });
		await t.ready(); await toFight(t);
		const c = await cardAt(t);
		await t.page.mouse.move(c.x, c.y); await t.page.mouse.down(); await sleep(750);
		A(!(await t.page.evaluate(() => window.__pokespire.zoomShown())), 'a mouse held down on a card shows nothing large (a mouse has the lift and the word boxes)');
		await t.page.mouse.up(); await sleep(200);
		A(!t.errors.length, '[desktop] no page errors', t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
