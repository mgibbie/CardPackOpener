// pokespire_polish7_test.mjs — Pokespire POLISH ROUND 7 (the owner, 2026-12-25: "Treat what we have as a first draft & continue to
// improve"): PACING, measured as a player plays (a press, not a test's instant step). Every fight of a run paid these waits:
//   * after End turn, an enemy's step that plays a card is 1100 ms (was 1300; one with none 450, was 600): one enemy gives the turn back
//     within 1.25 s (it was 1.32), a Gym's three within about 3.3 s (it was 3.9)
//   * a won fight: the blow, the faint, "Victory!", then the reward, within 2.8 s (it was 3.05: the win's wait is 1000 ms, was 1250,
//     and the beat after the last knock-out 450, was 650); any press still skips it
// In Chrome, 1440x900.
//   node overworld/tests/pokespire_polish7_test.mjs
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 8826, srv = await guestServer(PORT), br = await launch();
try {
	const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp: { width: 1440, height: 900, deviceScaleFactor: 1 } });
	await t.ready(); await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); }); await sleep(700);
	const ready = () => t.page.evaluate(() => { const st = document.getElementById('stage'); return !st.classList.contains('ps-foeturn') && !st.classList.contains('ps-outro') && !document.querySelector('.ps-wipe.closing') && [...document.querySelectorAll('.b-end, .b-take, .b-done')].some((b) => !b.disabled); });
	const waitReady = async (max = 12000) => { const t0 = Date.now(); while (Date.now() - t0 < max) { if (await ready()) return Date.now() - t0; await sleep(25); } return -1; };
	A((await t.page.evaluate(() => window.__pokespire.stepMs.played)) === 1100 && (await t.page.evaluate(() => window.__pokespire.koTimes().won)) === 1000, 'the steps of the enemies\' turn and the win\'s wait are the shorter ones (1100 and 1000 ms)');
	await t.page.evaluate(() => { const P = window.__pokespire; P.act({ t: 'pick', i: 0 }); P.act(P.legal().find((a) => a.t === 'go')); }); await sleep(1600);
	const ends = [], wins = [];
	for (let i = 0; i < 60; i++) {
		const ph = await t.page.evaluate(() => window.__pokespire.run().phase);
		if (ph !== 'combat') break;
		const a = await t.page.evaluate(async () => { const AP = await import('/pokespire/js/autoplay.js'); return AP.choose(window.__pokespire.run().combat); });
		const foes = await t.page.evaluate(() => window.__pokespire.run().combat.units.filter((u) => u.side === 'foe' && !u.fainted).length);
		await t.page.evaluate((a) => window.__pokespire.press({ t: 'fight', a }), a);
		const ms = await waitReady();
		if (a.t === 'end' && foes === 1) ends.push(ms);
		if ((await t.page.evaluate(() => window.__pokespire.run().phase)) === 'reward') wins.push(ms);
	}
	A(ends.length >= 1 && ends.every((ms) => ms > 0 && ms <= 1250), `End turn against one enemy: the turn is back within 1.25 s (${ends.join(', ')} ms)`, ends);
	A(wins.length === 1 && wins[0] > 0 && wins[0] <= 2800, `a won fight shows its reward within 2.8 s (${wins[0]} ms)`, wins);
	A(!t.errors.length, 'no page errors', t.errors);
	await t.close();
} finally { await br.close(); srv.close(); }
C.done();
