// pokespire_polish5_test.mjs — Pokespire POLISH ROUND 5 (the owner, 2026-12-25: "Treat what we have now as a first draft & continue to
// improve. Improve all the minor weak spots listed"):
//   * an event's sky was empty: clouds drift across it, and by day birds fly; by night stars come out
//   * a phone's Poke Mart floor stood empty under the goods: a sale table stacked with goods and a red sign, and a potted plant
//   * a trainer's VS card covered the banner and the intents: it stands in the band between the top bar and the plates, and the banner
//     and intents wait while it shows (then they are back)
// In node (the places' rects and life) and Chrome (a real run to the first Gym).
//   node overworld/tests/pokespire_polish5_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const P = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/places.js')).href);
{
	for (const [w, h] of [[1400, 900], [760, 1640]]) {
		const day = P.placeOf('event:berrytree', w, h, 'x', { hour: 'day', top: 110 }), night = P.placeOf('event:berrytree', w, h, 'x', { hour: 'night', top: 110 });
		const kinds = (p) => p.life.map((b) => b.kind);
		A(kinds(day).filter((k) => k === 'cloud').length >= 3 && kinds(day).filter((k) => k === 'bird').length >= 2 && day.life.filter((b) => b.kind === 'bird' || b.kind === 'cloud').every((b) => b.y > 110 && b.y < day.floor), `an event's sky (${w}x${h}), by day: clouds drift and birds fly in it, under the top bar and over the ground`, kinds(day));
		A(!kinds(night).includes('bird') && kinds(night).filter((k) => k === 'blink').length >= 10 && kinds(night).includes('cloud'), `by night: no birds, stars come out (${w}x${h})`);
	}
	const tall = P.placeOf('mart', 760, 1640, 'x', { top: 200 }), wide = P.placeOf('mart', 1400, 900, 'x', { top: 110 });
	const sign = (p) => p.rects.filter((r) => r[4] === '#d4443a' && r[2] === 28 * P.NEAR && r[3] === 13 * P.NEAR).length;
	const plant = (p) => p.rects.filter((r) => r[4] === '#c8703c' && r[1] > p.floor).length;
	A(sign(tall) === 1 && plant(tall) === 1, 'a phone\'s Poke Mart: its tall floor has a sale table under a red sign, and a potted plant', { sign: sign(tall), plant: plant(tall) });
	A(sign(wide) === 0 && plant(wide) === 0, 'a wide screen\'s Mart is as it was (its floor is short)');
}
const PORT = 8823, srv = await guestServer(PORT), br = await launch();
const ov = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
try {
	const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp: { width: 1440, height: 900, deviceScaleFactor: 1 } });
	await t.ready(); await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); });
	let vs = null;
	for (let i = 0; i < 900 && !vs; i++) {
		const ph = await t.page.evaluate(() => window.__pokespire.run().phase);
		if (ph === 'won' || ph === 'lost') break;
		await t.page.evaluate(async () => {
			const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run();
			if (r.phase === 'combat') return P.act({ t: 'fight', a: AP.choose(r.combat) });
			const RUN = await import('/pokespire/js/run.js'); let k = (window.__p5 = (window.__p5 || 7) * 16807 % 2147483647);
			P.act(AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647));
		});
		await sleep(20);
		vs = await t.page.evaluate(() => {
			const v = document.querySelector('.ps-vs.placed'); if (!v) return null;
			const R = (sel) => [...document.querySelectorAll(sel)].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; });
			const r = v.getBoundingClientRect(), vis = (sel) => [...document.querySelectorAll(sel)].map((e) => getComputedStyle(e).visibility);
			return { box: [r.left, r.top, r.right, r.bottom], plates: R('.ps-unit .ps-plate'), sprites: R('.ps-unit .ps-uspr'), who: vis('.ps-who'), intents: vis('.ps-intent') };
		});
	}
	A(!!vs, 'a trainer\'s fight opens with its VS card, placed in its band');
	if (vs) {
		A(!vs.plates.some((p) => ov(vs.box, p)) && !vs.sprites.some((s) => ov(vs.box, s)), 'it covers no plate and no Pokemon', vs);
		A(vs.who.every((x) => x === 'hidden') && vs.intents.every((x) => x === 'hidden'), 'while it shows, the banner and the intents wait (they do not show through it)', { who: vs.who, intents: vs.intents });
		await sleep(2000);
		const after = await t.page.evaluate(() => ({ vs: !!document.querySelector('.ps-vs'), who: [...document.querySelectorAll('.ps-who')].map((e) => getComputedStyle(e).visibility), intents: [...document.querySelectorAll('.ps-intent')].map((e) => getComputedStyle(e).visibility) }));
		A(!after.vs && after.who.every((x) => x === 'visible') && after.intents.length > 0 && after.intents.every((x) => x === 'visible'), 'then it goes, and the banner and the intents are back', after);
	}
	A(!t.errors.length, 'no page errors', t.errors);
	await t.close();
} finally { await br.close(); srv.close(); }
C.done();
