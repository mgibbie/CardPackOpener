// pokespire_polish10_test.mjs — Pokespire POLISH ROUND 10: new pictures of every screen (2026-12-26), and what was cut, hidden or
// crooked on them.
//   * the fan overlapped even where there was room, and a card's words were cut off by the card lying over it
//   * a phone with two or three Pokemon: the hand tabs lay over the large energy, and were tiny
//   * a phone's top bar: a name's level fell to a second line, and the bar grew over the scene's heading
//   * the Pokemon Center was an empty room, its choices' icons against their words; "1 badges"; the Mart cut a Pokemon's name
//   * key items and badges in the top bar were of several sizes and lay over one another
// In Chrome, a desktop and a phone: a real run to a fight with two Pokemon, then screens drawn from its view.
//   node overworld/tests/pokespire_polish10_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import path from 'path';
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A, SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8853, srv = await guestServer(PORT), br = await launch();
const ov = (a, b) => a[0] < b[2] - 1 && a[2] > b[0] + 1 && a[1] < b[3] - 1 && a[3] > b[1] + 1;
const step = (t) => t.page.evaluate(async () => {
	const P = window.__pokespire, AP = await import('/pokespire/js/autoplay.js'), r = P.run();
	if (r.phase === 'combat') return P.act({ t: 'fight', a: AP.choose(r.combat) });
	const RUN = await import('/pokespire/js/run.js'), L = RUN.legalRun(r), c = L.find((a) => a.t === 'catch' && a.release == null);
	if (c) return P.act(c);
	let k = (window.__p10 = (window.__p10 || 11) * 16807 % 2147483647);
	P.act(AP.chooseRun(r, RUN.legalRun, () => (k = k * 16807 % 2147483647) / 2147483647));
});
/** Draw the run's own view with something changed; the run itself is not touched. */
const draw = async (t, src) => { await t.page.evaluate((s) => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); new Function('v', s)(v); P.draw(v); }, src); await sleep(700); };
const boxes = (t, sel) => t.page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map((n) => Math.round(n * 10) / 10); }), sel);
/** Each card of the hand: does every line of its words show from end to end (what is on top there is the card itself)? */
const words = (t) => t.page.evaluate(() => [...document.querySelectorAll('.ps-hand.fan .ps-cardbtn')].map((c) => {
	const x = c.querySelector('.pc-text'), g = document.createRange(); g.selectNodeContents(x);
	const lines = [...g.getClientRects()].filter((r) => r.width > 2), under = lines.filter((r) => [r.left + 2, r.right - 2].some((px) => { const y = Math.min(innerHeight - 2, r.top + r.height / 2), e = document.elementFromPoint(px, y); return !e || !c.contains(e); }));
	return { text: x.textContent, lines: lines.length, under: under.length, over: x.scrollHeight > x.clientHeight + 1, px: parseFloat(getComputedStyle(x).fontSize) };
}));
const LONG = `const c = v.combat; for (const w of c.units) if (w.side === 'you') w.hand = ['icywind', 'tailwhip', 'icywind', 'growl', 'tailwhip'].map((id, i) => ({ ...w.hand[0], id, uid: 'x' + w.uid + i }));`;
try {
	for (const [name, vp] of [['desktop', { width: 1440, height: 900, deviceScaleFactor: 1 }], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const t = await openGame(br, PORT, 'pokespire', '?seed=p3energy', { vp }), phone = name === 'phone';
		const shot = async (n) => { if (SHOTS) await t.page.screenshot({ path: path.join(SHOTS, `p10_${name}_${n}.png`) }); };
		await t.ready(); await sleep(400); await t.page.evaluate(async () => { await window.__pokespire.newRun('kanto'); });
		let ok = false;
		for (let i = 0; i < 900 && !ok; i++) {
			const st = await t.page.evaluate(() => { const v = window.__pokespire.view(); return { phase: v.phase, team: v.team.length, round: v.combat && v.combat.round }; });
			if (st.phase === 'combat' && st.team >= 2 && st.round === 1) { ok = true; break; }
			if (st.phase === 'won' || st.phase === 'lost') break;
			await step(t); await sleep(30);
		}
		A(ok, `[${name}] a fight with a team of two`); if (!ok) { await t.close(); continue; }
		await sleep(900);

		// ---- the fan
		const n = await t.page.evaluate(() => { const h = document.querySelector('.ps-hand.fan'); return { n: +h.dataset.n, ov: +h.style.getPropertyValue('--ov') }; });
		A(n.n === 5 && n.ov > 0 && n.ov < 0.3, `[${name}] a hand of five overlaps only as much as it must (${n.ov})`, n);
		await draw(t, LONG); await t.page.mouse.move(2, 2); await sleep(250);
		const w = await words(t);
		A(w.length === 5 && w.every((c) => c.lines > 0 && c.under === 0 && !c.over), `[${name}] every card's words show from end to end, clear of the card lying over it`, w);
		A(w.every((c) => c.px >= 9), `[${name}] and are not made too small to read`, w.map((c) => c.px));
		await shot('fan');

		// ---- the hand tabs and the energy
		const tabs = await boxes(t, '.ps-handtabs .ps-handtab'), orb = (await boxes(t, '.ps-bigenergy .ps-beorb'))[0], cards = await boxes(t, '.ps-hand .ps-cardbtn'), bar = await boxes(t, '.ps-cbar .btn:not(.ps-handtab), .ps-cbar .ps-pile');
		A(tabs.length === 2 && !!orb && !tabs.some((b) => ov(orb, b)) && !tabs.some((b) => bar.some((x) => ov(b, x))), `[${name}] the hand tabs lie over neither the energy nor the buttons`, { tabs, orb, bar });
		if (phone) {
			A(tabs.every((b) => b[2] - b[0] > 120 && b[3] - b[1] >= 24), '[phone] the tabs are a row across the screen, wide enough to read', tabs);
			A(!tabs.some((b) => cards.some((c) => c[3] - 6 > b[1])), '[phone] and the fan stands above them', { tabs, foot: Math.max(...cards.map((c) => c[3])) });
			const feet = Math.max(...(await boxes(t, '.ps-arena .ps-uspr')).map((b) => b[3])); A(Math.min(...cards.map((c) => c[1])) > feet - 14, '[phone] clear of the Pokemon', { feet, top: Math.min(...cards.map((c) => c[1])) });
		}

		// ---- the top bar
		await draw(t, `v.team = [0, 1, 2].map((i) => ({ ...v.team[i % v.team.length], name: ['Crabominable', 'Charmander', 'Fletchinder'][i], level: 37 })); v.relics = ['amuletcoin', 'oldrod'].concat(v.relics || []).slice(0, 2); v.badges = 1;`);
		const names = await t.page.evaluate(() => [...document.querySelectorAll('.ps-team .ps-tname')].map((e) => { const l = e.querySelector('.muted'), a = e.getBoundingClientRect(), b = l.getBoundingClientRect(); return { h: e.offsetHeight, fs: parseFloat(getComputedStyle(e).fontSize), lv: l.textContent, inside: b.right <= a.right + 1 && b.width > 5 }; }));
		A(names.length === 3 && names.every((x) => x.h < x.fs * 1.9 && x.lv === 'Lv 37' && x.inside), `[${name}] three long names: each on one line with its level beside it`, names);
		const rel = await boxes(t, '.ps-hud .ps-relics .ps-relic');
		A(rel.length === 0 || (rel.every((b) => Math.abs((b[2] - b[0]) - (rel[0][2] - rel[0][0])) < 1) && !rel.some((a, i) => rel.some((b, j) => j > i && ov(a, b)))), `[${name}] ${rel.length} key items and badges in the bar: one size, none over another`, rel);
		await shot('bar');

		// ---- the Pokemon Center
		await draw(t, `v.phase = 'rest'; v.pending = { rest: true }; v.combat = null; v.team = [v.team[0], { ...v.team[1], hp: 0 }];`);
		const inn = await t.page.evaluate(() => { const T = document.querySelector('.ps-restteam'); if (!T) return null; return { n: T.children.length, hidden: T.getAttribute('aria-hidden'), faint: [...T.children].map((e) => e.classList.contains('fainted')), feet: [...T.children].map((e) => { const i = e.querySelector('img'), s = e.querySelector('.ps-shadow').getBoundingClientRect(); return { b: parseFloat(i.style.bottom), loaded: i.naturalWidth > 0, sh: s.height }; }) }; });
		A(!!inn && inn.n === 2 && inn.hidden === 'true' && !inn.faint[0] && inn.faint[1], `[${name}] your Pokemon stand in the Pokemon Center, the fainted one shown as such`, inn);
		A(!!inn && inn.feet.every((f) => f.loaded && Number.isFinite(f.b)), `[${name}] each with its feet set down on its shadow`, inn && inn.feet);
		const mons = await boxes(t, '.ps-restteam .ps-restmon'), acts = await boxes(t, '.ps-acts.col .btn');
		A(mons.length === 2 && acts.length >= 3 && !mons.some((m) => acts.some((b) => ov(m, b))), `[${name}] and stand clear of the choices`, { mons, acts });
		const icons = await t.page.evaluate(() => [...document.querySelectorAll('.ps-acts.col .btn')].filter((b) => b.querySelector('.ps-chicon')).map((b) => { const i = b.querySelector('.ps-chicon').getBoundingClientRect(), r = b.getBoundingClientRect(), g = document.createRange(); g.setStartAfter(b.querySelector('.ps-chicon')); g.setEndAfter(b.lastChild); const x = [...g.getClientRects()].filter((q) => q.width > 2); return { mid: Math.abs((i.top + i.bottom) / 2 - (r.top + r.bottom) / 2), gap: Math.min(...x.map((q) => q.left)) - i.right }; }));
		A(icons.length >= 2 && icons.every((i) => i.mid < 4 && i.gap >= 3), `[${name}] each choice's icon is level with its words and clear of them`, icons);
		await shot('center');

		// ---- the Mart, and a single badge
		await draw(t, `v.phase = 'shop'; v.money = 240; v.combat = null; v.team = [{ ...v.team[0], name: 'Charmander' }, v.team[1]]; v.pending = { shop: { stock: [{ kind: 'card', id: 'tackle', m: 0, price: 120 }, { kind: 'card', id: 'growl', m: 0, price: 75 }, { kind: 'item', id: 'leftovers', price: 90 }] } };`);
		const fors = await t.page.evaluate(() => [...document.querySelectorAll('.ps-shop .ps-for')].map((f) => { const b = f.querySelector('b').getBoundingClientRect(), r = f.getBoundingClientRect(); return { text: f.textContent.trim(), name: b.right <= r.right + 1 && b.width > 10 }; }));
		A(fors.length === 2 && fors.every((f) => f.name && /Charmander/.test(f.text)), `[${name}] the Mart shows the whole of "Charmander" beside a card's price`, fors);
		await shot('mart');
		A(!t.errors.length, `[${name}] no page errors`, t.errors);
		await t.close();
	}
	const fs = await import('fs'), src = fs.readFileSync(new URL('../../pokespire/js/main.js', import.meta.url), 'utf8');
	A(!/badges\} badges/.test(src), 'nowhere is a count of badges written with a fixed "badges" ("1 badges")');
} finally { await br.close(); srv.close(); }
C.done();
