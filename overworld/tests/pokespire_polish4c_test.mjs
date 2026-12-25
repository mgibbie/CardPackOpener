// pokespire_polish4c_test.mjs — Pokespire POLISH ROUND 4 (the owner, 2026-12-25: "treat what we have as a first draft & continue to
// iteratively polish it"), PASS 3:
//   * the stage fills the screen: its long side stretches to the screen's shape (1400 to 1760). A phone held up showed a band of the
//     page above the game and a black one under it; a wide screen a strip at either side.
//   * the keyboard and pad's ring: Up from a card of the fanned hand leaves the hand (on a wider stage it went to the neighbouring
//     card, a few pixels higher, and Right brought it back: it never left the hand)
// In Chrome.
//   node overworld/tests/pokespire_polish4c_test.mjs
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 8819, srv = await guestServer(PORT), br = await launch();
const SIZES = [['desktop 1440x900', { width: 1440, height: 900, deviceScaleFactor: 1 }], ['wide 1600x900', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['phone 390x844', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['ultra-wide 2560x1080', { width: 2560, height: 1080, deviceScaleFactor: 1 }]];
try {
	for (const [name, vp] of SIZES) {
		const t = await openGame(br, PORT, 'pokespire', '?seed=p4c', { vp });
		await t.ready(); await t.page.evaluate(async () => { const P = window.__pokespire; await P.newRun('kanto'); P.act({ t: 'pick', i: 0 }); P.act(P.legal().find((a) => a.t === 'go')); }); await sleep(1400);
		const f = await t.page.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: innerWidth, h: innerHeight, sw: document.getElementById('stage').offsetWidth, sh: document.getElementById('stage').offsetHeight }; });
		const capped = name.startsWith('ultra');   // (past 1760 the stage stops stretching: the rest is margin, kept even)
		const fills = capped ? Math.abs(f.t) <= 1 && Math.abs(f.b - f.h) <= 1 && Math.abs(f.l - (f.w - f.r)) <= 1 : Math.abs(f.l) <= 1 && Math.abs(f.t) <= 1 && Math.abs(f.r - f.w) <= 2 && Math.abs(f.b - f.h) <= 2;
		A(fills, `[${name}] the stage ${capped ? 'fills the screen\'s height, centred (it stretches no wider than 1760)' : 'fills the whole screen'} (${f.sw}x${f.sh} on the stage)`, f);
		if (!name.startsWith('phone')) {
			// the ring: onto a card of the hand, then Up
			await t.page.keyboard.press('ArrowDown'); await sleep(150);
			for (let i = 0; i < 8 && !(await t.page.evaluate(() => { const x = window.__pokespire.focus(); return !!x && x.matches('.ps-hand .ps-cardbtn'); })); i++) { await t.page.keyboard.press('ArrowDown'); await sleep(80); }
			const onHand = await t.page.evaluate(() => { const x = window.__pokespire.focus(); return !!x && x.matches('.ps-hand .ps-cardbtn'); });
			await t.page.keyboard.press('ArrowRight'); await sleep(80);
			await t.page.keyboard.press('ArrowUp'); await sleep(120);
			const after = await t.page.evaluate(() => { const x = window.__pokespire.focus(); return x ? { hand: !!x.closest('.ps-hand'), cls: x.className } : null; });
			A(onHand && after && !after.hand, `[${name}] Up from a card of the hand leaves the hand`, after);
		}
		A(!t.errors.length, `[${name}] no page errors`, t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
