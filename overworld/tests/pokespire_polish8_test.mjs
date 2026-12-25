// pokespire_polish8_test.mjs — Pokespire POLISH ROUND 8 (the owner, 2026-12-25: "Treat what we have as a first draft & continue to
// improve"): when no card of any of your Pokemon's hands can be played, End turn asks to be pressed (it pulses); while one can, it
// does not. Nothing said so: the player had to look along every hand to see there was nothing left to do.
// In Chrome: a real fight (the page's own act()).
//   node overworld/tests/pokespire_polish8_test.mjs
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 8850, srv = await guestServer(PORT), br = await launch();
try {
	const t = await openGame(br, PORT, 'pokespire', '?seed=p8nudge', { vp: { width: 1440, height: 900, deviceScaleFactor: 1 } });
	await t.ready(); await t.page.evaluate(async () => { const P = window.__pokespire; await P.newRun('kanto'); P.act({ t: 'pick', i: 0 }); P.act(P.legal().find((a) => a.t === 'go')); }); await sleep(1400);
	const look = () => t.page.evaluate(() => { const b = document.querySelector('.b-end'); return { nudge: !!b && b.classList.contains('nudge'), anim: b ? getComputedStyle(b).animationName : '', plays: window.__pokespire.legal().filter((a) => a.t === 'fight' && a.a && a.a.t === 'play').length, round: window.__pokespire.view().combat.round }; });
	const s0 = await look();
	A(s0.plays > 0 && !s0.nudge, 'a turn with cards to play: End turn waits quietly', s0);
	// play until nothing is left that can be played
	for (let i = 0; i < 20; i++) { const a = await t.page.evaluate(() => window.__pokespire.legal().find((x) => x.t === 'fight' && x.a && x.a.t === 'play')); if (!a) break; await t.page.evaluate((a) => window.__pokespire.act(a), a); await sleep(120); if ((await t.page.evaluate(() => window.__pokespire.view().phase)) !== 'combat') break; }
	if ((await t.page.evaluate(() => window.__pokespire.view().phase)) === 'combat') {
		const s1 = await look();
		A(s1.plays === 0 && s1.nudge && /p8-nudge/.test(s1.anim), 'nothing left to play: End turn pulses', s1);
		await t.page.evaluate(() => window.__pokespire.act({ t: 'fight', a: { t: 'end' } })); await sleep(400);
		if ((await t.page.evaluate(() => window.__pokespire.view().phase)) === 'combat') { const s2 = await look(); A(s2.round > s1.round && s2.plays > 0 && !s2.nudge, 'the next turn, with cards to play again: it is quiet again', s2); }
	} else A(false, 'the fight lasted to the end of the hand');
	A(!t.errors.length, 'no page errors', t.errors);
	await t.close();
} finally { await br.close(); srv.close(); }
C.done();
