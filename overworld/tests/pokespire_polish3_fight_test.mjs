// pokespire_polish3_fight_test.mjs — Pokespire POLISH ROUND 3, stage 1 (Plans/POKESPIRE_POLISH3_PLAN.md; the owner, 2026-12-24:
// "All 8, in this order"): the faults a survey of the fight found.
//   * an enemy's played card is a small card at the bottom right of that enemy's own sprite (the owner, 2026-12-24); it stood big
//     over that very enemy, so a Gym leader's three Pokemon could not be seen while they played
//   * six to a row, each plate keeps inside its own Pokemon's place (each was 10px wider and lay on its neighbour)
//   * the site's gear button does not sit on the purse ("$63" read "$6")
//   * the Gym's great screen says VS (its V was two bars joined at the foot, which read "US")
// In Chrome, a desktop and a phone: a real run (the page's own act()) to Brock, then a turn ended AS A PLAYER (press), and the
// enemies' turn measured while it is shown.
//   node overworld/tests/pokespire_polish3_fight_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const S = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/scenery.js')).href);
const PORT = 8797, srv = await guestServer(PORT), br = await launch();
const ov = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

// ---------- the Gym's screen: a V with a point
{
	const all = JSON.stringify(S.sceneOf('arena', 'test', 684, 181, { tint: '#a08050' }));
	A(!/,2,10,"#ffffff"/.test(all) && (all.match(/,2,4,"#ffffff"/g) || []).length === 2 && /,2,1,"#ffffff"/.test(all), 'the Gym\'s great screen: VS, the V two arms meeting in a point (no longer two bars joined at the foot, a U)');
}
const VPS = { desktop: { width: 1440, height: 900, deviceScaleFactor: 1 }, phone: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
try {
	for (const [name, vp] of Object.entries(VPS)) {
		const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp });
		await t.ready(); await sleep(600);
		await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); });
		// (to the Gym: the game's own plain players, through the page's own act(); the run is never edited)
		let at = null;
		for (let step = 0; step < 900 && !at; step++) {
			const st = await t.page.evaluate(() => { const r = window.__pokespire.run(); return { phase: r.phase, kind: r.combat && r.combat.kind }; });
			if (st.phase === 'combat' && st.kind === 'boss') { at = st; break; }
			if (st.phase === 'won' || st.phase === 'lost') break;
			await t.page.evaluate(async () => {
				const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run();
				if (r.phase === 'combat') return P.act({ t: 'fight', a: AP.choose(r.combat) });
				const RUN = await import('/pokespire/js/run.js'); let k = (window.__p3k = (window.__p3k || 7) * 16807 % 2147483647);
				P.act(AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647));
			});
			await sleep(st.phase === 'combat' ? 40 : 200);
		}
		A(!!at, `[${name}] the run reaches the Gym (Brock: three Pokemon against three)`);
		if (!at) { await t.close(); continue; }
		await sleep(2400);   // (the VS card has gone)
		const still = await t.page.evaluate(() => {
			const R = (sel) => [...document.querySelectorAll(sel)].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; });
			const g = document.querySelector('.tb-mini'), gr = g ? g.getBoundingClientRect() : null;
			return { plates: R('.ps-arena .ps-unit .ps-plate'), crowd: !!document.querySelector('.ps-arena.crowd'), purse: R('.ps-purse')[0], gear: gr ? [gr.left, gr.top, gr.right, gr.bottom] : null };
		});
		let o = 0; for (let i = 0; i < still.plates.length; i++) for (let j = i + 1; j < still.plates.length; j++) if (ov(still.plates[i], still.plates[j])) o++;
		A(still.plates.length === 6 && o === 0, `[${name}] six Pokemon${still.crowd ? ' in one row' : ''}: no plate lies on another`, { o, plates: still.plates.map((p) => p.map(Math.round)) });
		A(!!still.purse && (!still.gear || !ov(still.purse, still.gear)), `[${name}] the gear button does not sit on the purse`, { purse: still.purse, gear: still.gear });
		// the enemies' turn, as a player sees it
		await t.page.evaluate(() => window.__pokespire.press({ t: 'fight', a: { t: 'end' } }));
		let m = null;
		for (let i = 0; i < 80 && !m; i++) {
			await sleep(80);
			m = await t.page.evaluate(() => {
				if (!document.querySelector('#stage.ps-foeturn') || !document.querySelector('.ps-foeplay')) return null;
				const R = (sel) => [...document.querySelectorAll(sel)].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; });
				const own = (e) => { const u = e.closest('.ps-unit'), sp = u && u.querySelector('.ps-uspr'), r = sp && sp.getBoundingClientRect(); return r ? [r.left, r.top, r.right, r.bottom] : null; };
				return { cards: R('.ps-foeplay .pc-card'), owns: [...document.querySelectorAll('.ps-foeplay')].map(own), by: [...document.querySelectorAll('.ps-foeplay')].map((e) => e.dataset.by), units: [...document.querySelectorAll('.ps-foeplay')].map((e) => (e.closest('.ps-unit') || {}).dataset ? e.closest('.ps-unit').dataset.uid : null), sprites: R('.ps-unit .ps-uspr'), plates: R('.ps-unit .ps-plate'), vw: innerWidth, vh: innerHeight };
			});
		}
		A(!!m, `[${name}] the enemies take their turn, and the card one has played is shown`);
		if (m) {
			// (the owner, 2026-12-24: "it needs to be a small card in the bottom right of the opponent sprite")
			A(m.cards.length >= 1 && m.units.every((u, k) => u && u === m.by[k]), `[${name}] the card an enemy played stands in that enemy's own place`, { by: m.by, units: m.units });
			A(m.cards.every((c, k) => { const o = m.owns[k]; return o && c[2] - c[0] <= (o[2] - o[0]) * 0.5 && (c[0] + c[2]) / 2 > (o[0] + o[2]) / 2 && (c[1] + c[3]) / 2 > (o[1] + o[3]) / 2 && c[2] <= o[2] + 12 && c[3] <= o[3] + 12; }), `[${name}] it is a small card at the bottom right of that enemy's sprite`, { cards: m.cards, owns: m.owns });
			A(!m.cards.some((c, k) => m.sprites.some((s) => ov(c, s) && JSON.stringify(s) !== JSON.stringify(m.owns[k]))), `[${name}] it covers no other Pokemon`);
			A(!m.cards.some((c) => m.plates.some((s) => ov(c, s))), `[${name}] it covers no plate (every HP bar can be read)`);
			A(m.cards.every((c) => c[0] >= 0 && c[1] >= 0 && c[2] <= m.vw && c[3] <= m.vh), `[${name}] and it is all on the screen`);
		}
		A(!t.errors.length, `[${name}] no page errors`, t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
