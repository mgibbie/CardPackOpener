// pokespire_polish11_test.mjs — Pokespire POLISH ROUND 11 (the owner, 2026-12-26, yes to "the treasure stop, the tall grass, the
// campaigns and the pop-ups").
//   * a stop's icon on the map was never given its size (the line that sets it had fallen into a comment)
//   * a treasure's chest was small and did not show what was in it: it is larger, and what it holds floats in its light
//   * the wild Pokemon in the tall grass stood on the bottoms of their PICTURES, so some hung above it: their feet are in it now, a
//     flying one is over it, and each shows the cards it would bring (the very cards it brings when caught)
//   * the campaigns were nine bars of words: each has its region's map and its three starters, at one size
//   * pop-ups (the bag, key items, the log, "your team is full"): a picture in a column of its own beside the words
// In Chrome, a desktop and a phone, on screens drawn from a run's view; the catch is a real one.
//   node overworld/tests/pokespire_polish11_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import path from 'path';
import { guestServer, launch, openGame, counter, sleep } from './solo_game_lib.mjs';
const C = counter(), A = C.A, SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8854, srv = await guestServer(PORT), br = await launch();
const ov = (a, b) => a[0] < b[2] - 1 && a[2] > b[0] + 1 && a[1] < b[3] - 1 && a[3] > b[1] + 1;
const draw = async (t, src) => { await t.page.evaluate((s) => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); new Function('v', s)(v); P.draw(v); }, src); await sleep(900); };
const boxes = (t, sel) => t.page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map((n) => Math.round(n * 10) / 10); }), sel);
/** What is DRAWN on each picture, on the screen: [left, top, right, bottom] of its visible pixels. */
const drawn = (t, sel) => t.page.evaluate((s) => [...document.querySelectorAll(s)].map((im) => {
	const w = im.naturalWidth, h = im.naturalHeight; if (!w) return null;
	const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, w, h).data;
	let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
	const r = im.getBoundingClientRect(), k = Math.min(r.width / w, r.height / h), ox = r.left + (r.width - w * k) / 2, oy = r.top + (r.height - h * k) / 2;
	return [ox + x0 * k, oy + y0 * k, ox + x1 * k, oy + y1 * k];
}), sel);
const shut = async (t) => { await t.page.keyboard.press('Escape'); await sleep(300); };
try {
	for (const [name, vp] of [['desktop', { width: 1440, height: 900, deviceScaleFactor: 1 }], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const t = await openGame(br, PORT, 'pokespire', '?seed=survey7', { vp }), p = t.page;
		const shot = async (n) => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `p11_${name}_${n}.png`) }); };
		const click = (q) => p.evaluate((s) => { const b = document.querySelector(s); if (b) b.click(); return !!b; }, q);
		await t.ready(); await sleep(500);

		// ---- the campaigns
		await click('.b-campaigns'); await sleep(900);
		const camps = await p.evaluate(() => [...document.querySelectorAll('.ps-campbtn')].map((b) => ({ map: !!b.querySelector('svg.ps-regionmap, .ps-regionmap svg, svg'), mons: b.querySelectorAll('.ps-campmons img').length, cut: [...b.querySelectorAll('.ps-campwords > b, .ps-campsub')].some((e) => { const q = document.createRange(); q.selectNodeContents(e); const r = q.getBoundingClientRect(), o = b.getBoundingClientRect(); return r.left < o.left || r.right > o.right || r.top < o.top || r.bottom > o.bottom; }) })));
		A(camps.length === 9 && camps.every((c) => c.map && c.mons === 3 && !c.cut), `[${name}] each of the 9 campaigns shows its region's map and its three starters, nothing cut`, camps);
		const mons = await drawn(t, '.ps-campmons img'), size = mons.map((m) => m && Math.max(m[2] - m[0], m[3] - m[1])), box = (await boxes(t, '.ps-campmons'))[0];
		A(mons.length === 27 && size.every((s) => s >= Math.max(...size) * 0.85), `[${name}] the 27 starters are of one size, however much of its picture each fills`, size.map((s) => Math.round(s)));
		A(!!box && mons.every((m, i) => i % 3 === 0 || m[0] >= mons[i - 1][2] - 1), `[${name}] and stand clear of one another`);
		await shot('campaigns'); await click('.b-back'); await sleep(200);

		await p.evaluate(async () => { await window.__pokespire.newRun('kanto'); }); await sleep(500);
		await p.evaluate(async () => { const P = window.__pokespire, RUN = await import('/pokespire/js/run.js'); for (let i = 0; i < 6 && P.run().phase !== 'map'; i++) P.act(RUN.legalRun(P.run())[0]); }); await sleep(900);

		// ---- the map's icons
		const ni = await p.evaluate(() => { const m = [...document.querySelectorAll('*')].find((e) => e.style && e.style.getPropertyValue('--ni')); return m ? parseFloat(m.style.getPropertyValue('--ni')) : null; });
		A(ni >= 32 && ni % 16 === 0, `[${name}] a stop's icon on the map has its size: a whole multiple of its 16 pixels (${ni})`);

		// ---- the treasure
		await draw(t, `const at = v.map.flatMap((row, r) => row.filter((n) => n.type === 'treasure').map((n) => ({ r, c: n.c })))[0]; v.pos = at; v.phase = 'reward'; v.pending = { reward: { money: 28, treasure: true, cards: [], catch: [], key: 'lunarwing' } };`);
		const chest = (await boxes(t, '.ps-chest'))[0], prize = (await boxes(t, '.ps-prize'))[0], acts = await boxes(t, '#stage .ps-acts .btn, #stage .btn.b-log'), head = (await boxes(t, '.ps-main > .ps-head'))[0];
		const k = await p.evaluate(() => { const s = document.getElementById('stage'); return s.getBoundingClientRect().width / s.offsetWidth; });
		A(!!chest && chest[2] - chest[0] >= 340 * k && !acts.some((b) => ov(chest, b)) && !ov(chest, head), `[${name}] the chest is large, over no button and not over the heading`, { chest, acts, head, k });
		A(!!prize && !ov(prize, head) && prize[0] > chest[0] && prize[2] < chest[2] && prize[1] < chest[1] + 20, `[${name}] what is in it floats in its light, under the heading`, { prize, chest, head });
		await shot('chest');

		// ---- the tall grass
		await draw(t, `v.phase = 'grass'; v.floor = 3; v.pending = { grass: [{ species: 'pidgey', level: 5 }, { species: 'rattata', level: 5 }, { species: 'caterpie', level: 5 }] };`);
		const feet = await drawn(t, '.ps-wild .ps-bigspr'), tuft = await boxes(t, '.ps-wild .ps-tuft');
		A(feet.length === 3 && [1, 2].every((i) => feet[i][3] > tuft[i][1] && feet[i][3] <= tuft[i][3] + 1), `[${name}] Rattata's and Caterpie's feet are in the grass`, { feet, tuft });
		A(feet[0][3] < feet[1][3] - 12 * k, `[${name}] and Pidgey is in the air over it`, feet.map((f) => f[3]));
		await shot('grass'); A(await click('.b-itscards'), `[${name}] a wild Pokémon's cards can be looked at`); await sleep(500);
		const its = await p.evaluate(async () => { const M = await import('/pokespire/js/monsters.js'); return { shown: document.querySelectorAll('.ps-itscards .pc-card').length, kinds: new Set(M.starterDeck('pidgey', 5)).size, title: document.querySelector('.ps-itscards').textContent.includes("Pidgey's cards") }; });
		A(its.shown === its.kinds && its.shown > 0 && its.title, `[${name}] every kind of card it brings is there, under its name`, its);
		const cb = await boxes(t, '.ps-itscards .pc-card'), mb = (await boxes(t, '.ps-itscards .modal-box'))[0];
		A(cb.every((c, i) => c[0] >= mb[0] && c[2] <= mb[2] && cb.every((d, j) => j >= i || !ov(c, d))), `[${name}] inside the box and clear of one another`, { cb, mb }); await shot('itscards'); await shut(t);

		// ---- the bag, the log
		await p.evaluate(() => { const P = window.__pokespire, R = P.run(); R.phase = 'map'; R.pending = null; R.bag = ['oranberry', 'leftovers']; R.log = ['Bulbasaur reached level 7!', 'Your Pokémon rested at the Pokémon Center.', 'Walked on.']; P.refresh(); }); await sleep(900);
		await click('.b-bag'); await sleep(500);
		const rows = await p.evaluate(() => [...document.querySelectorAll('.ps-bagbox .ps-itemrow')].filter((r) => r.querySelector('.ps-itemgive')).map((r) => { const q = (s) => { const b = r.querySelector(s).getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }; return { pic: q('.ps-nicon'), words: q('.ps-itemwords'), give: q('.ps-itemgive .btn'), face: !!r.querySelector('.ps-itemgive .btn img') }; }));
		A(rows.length === 2 && rows.every((r) => r.pic[2] <= r.words[0] + 1 && r.pic[0] === rows[0].pic[0] && r.words[0] === rows[0].words[0] && r.give[1] >= r.words[3] - 1 && r.face), `[${name}] the bag: each item's picture in one column, its words beside it, who to give it to under them (with faces)`, rows);
		await shot('bag'); await shut(t);
		await click('.b-log'); await sleep(500);
		const log = await p.evaluate(() => [...document.querySelectorAll('.ps-loglist > div')].map((d) => ({ pic: !!d.querySelector('.ps-logpic > *'), x: Math.round(d.querySelector('.ps-logpic + span').getBoundingClientRect().left) })));
		A(log.length === 3 && new Set(log.map((l) => l.x)).size === 1 && log.filter((l) => l.pic).length === 2, `[${name}] the log: a picture where a line is about something, and every line's words start in one column`, log);
		await shot('log'); await shut(t);
		A(!t.errors.length, `[${name}] no page errors`, t.errors);

		// ---- a real catch in the grass, by presses: with a full team it asks who leaves, with their pictures
		if (name === 'desktop') {
			const set = (n) => p.evaluate(async (n) => { const P = window.__pokespire, R = P.run(), M = await import('/pokespire/js/monsters.js'); while (R.team.length < n) R.team.push({ ...JSON.parse(JSON.stringify(R.team[0])) }); R.phase = 'grass'; R.pending = { grass: [{ species: 'pidgey', level: 5 }, { species: 'rattata', level: 5 }] }; P.refresh(); return M.starterDeck('pidgey', 5); }, n);
			const want = await set(1); await sleep(700); await click('.b-catch'); await sleep(900);
			const got = await p.evaluate(() => { const m = window.__pokespire.run().team.find((x) => x.species === 'pidgey'); return m && m.deck.map((c) => (typeof c === 'string' ? c : c.id)); });
			A(!!got && JSON.stringify([...got].sort()) === JSON.stringify([...want].sort()), `the cards shown are the cards a caught Pokémon brings`, { got, want });
			await set(3); await sleep(700); await click('.b-catch'); await sleep(500);
			const rel = await p.evaluate(() => [...document.querySelectorAll('.ps-release .b-release')].map((b) => ({ pic: !!b.querySelector('img'), hp: !!b.querySelector('.ps-hp'), cards: /\d+ cards/.test(b.textContent) })));
			A(rel.length === 3 && rel.every((r) => r.pic && r.hp && r.cards), 'a full team: each Pokémon that could leave shows its picture, its HP and its cards', rel);
			await shot('release');
		}
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
