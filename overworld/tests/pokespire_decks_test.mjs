// Pokespire: YOUR TEAM'S DECKS, FROM THE MAP (a tester, 2026-12-28: "Is there any way to look at my team's decks in the overworld
// map?" There was not: only a count under the mouse). A Decks button in the bar, and a press on a Pokemon up there, open them:
// a tab for each Pokemon, its ability and item, and every card it has, the same ones together; a card pressed is shown large
// with what its words mean. By mouse, touch, keys (V, then Q / E) or a controller; in a fight and at a reward too.
//
//   node overworld/tests/pokespire_decks_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import path from 'path';
import { guestServer, launch, openGame, sleep, DESKTOP, PORTRAIT } from './solo_game_lib.mjs';

const SHOTS = process.env.POKESPIRE_SHOTS || null, PORT = 9979;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const DECKS = [['reflect', 'tackle', 'tackle', 'tackle', 'protect'], ['ember+', 'ember', 'growl'], ['gravity', 'surf', 'surf', 'raindance', 'tackle', 'bite', 'bite', 'bite', 'swift', 'earthquake', 'protect', 'growl', 'absorb', 'acid', 'agility', 'aerialace', 'airslash', 'acrobatics', 'aircutter', 'aeroblast', 'acidspray', 'accelerock', 'morningsun', 'ember', 'reflect', 'aquajet', 'aquatail', 'bodyslam', 'crunch', 'dig']];

const srv = await guestServer(PORT), browser = await launch();
try {
	for (const [name, vp] of [['desktop', DESKTOP], ['phone', PORTRAIT]]) {
		const t = await openGame(browser, PORT, 'pokespire', '?seed=decks', { vp }), page = t.page;
		await t.ready();
		const until = async (fn, ms = 10000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await page.evaluate(fn)) return true; } catch { /* again */ } await sleep(60); } return false; };
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `decks_${name}_${n}.png`) }); };
		const at = (sel, i = 0) => page.evaluate((s, k) => { const e = document.querySelectorAll(s)[k]; if (!e) return null; const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2, top = document.elementFromPoint(x, y); return { x, y, hit: !!top && (top === e || e.contains(top)) }; }, sel, i);
		const press = async (sel, i = 0) => { const p = await at(sel, i); if (!p || !p.hit) return false; if (name === 'phone') await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); await sleep(350); return true; };
		const open = () => page.evaluate(() => { const l = document.querySelector('.ps-decks'); if (!l) return null; const box = l.querySelector('.modal-box').getBoundingClientRect(); return { on: +l.querySelector('.ps-deckbody').dataset.m, tabs: l.querySelectorAll('.b-decktab').length, about: l.querySelector('.ps-deckabout').textContent, n: Object.fromEntries([...l.querySelectorAll('.ps-onecard')].map((e) => [e.dataset.id, +((e.querySelector('.ps-fcount') || { textContent: '×1' }).textContent.slice(1))])), fits: box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight, wide: l.querySelector('.modal-box').scrollWidth <= l.querySelector('.modal-box').clientWidth + 1 }; });
		const shut = () => page.evaluate(() => { for (let b; (b = [...document.querySelectorAll('.ps-modal .b-back')].pop());) b.click(); });
		const count = (d) => { const n = {}; for (const id of d) n[id] = (n[id] || 0) + 1; return n; };
		const same = (a, b) => !!a && JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

		await page.evaluate(() => window.__pokespire.newRun(''));
		await until(() => window.__pokespire.view().phase === 'starter');
		A(!(await at('.b-decks')), `[${name}] no Decks button before there is a team`);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await until(() => window.__pokespire.view().phase === 'map');
		await page.evaluate((D) => {
			const X = window.__pokespire, R = X.run(), one = R.team[0];
			for (const [species, nm, types, ability] of [['charmander', 'Charmander', ['Fire'], 'blaze'], ['squirtle', 'Squirtle', ['Water'], 'torrent']]) R.team.push({ ...JSON.parse(JSON.stringify(one)), species, name: nm, types, ability });
			R.team.forEach((m, i) => { m.deck = D[i].slice(); }); X.refresh();
		}, DECKS);
		await sleep(500); await shot('map');
		const before = await page.evaluate(() => JSON.stringify(window.__pokespire.run()));

		A(await press('.b-decks'), `[${name}] on the map, a Decks button that can be pressed`);
		let o = await open(); await shot('open');
		A(!!o && o.tabs === 3 && o.on === 0 && same(o.n, count(DECKS[0])), `[${name}] it shows the first Pokémon's whole deck, the same cards together`, o);
		A(!!o && o.fits && o.wide && /5 cards/.test(o.about), `[${name}] and it fits the screen`, o);
		// (2026-12-28, the owner's phone: Back lay across the top of the cards. It was `sticky` in the box that scrolled, which an iPhone
		//  puts in the wrong place; it stands under the part that scrolls now, whatever the deck)
		const back = () => page.evaluate(() => { const l = document.querySelector('.ps-decks'), r = (s) => l.querySelector(s).getBoundingClientRect(), b = r('.b-back'), d = r('.ps-deckbody'), x = r('.modal-box'); return { under: b.top >= d.bottom - 1, inside: b.bottom <= x.bottom + 1, gap: Math.round(b.top - d.bottom), pos: getComputedStyle(l.querySelector('.b-back')).position, scrolls: l.querySelector('.ps-deckbody').scrollHeight - l.querySelector('.ps-deckbody').clientHeight }; });
		const clear = (k) => k.under && k.inside && k.gap < 40 && !/sticky|fixed|absolute/.test(k.pos);
		let bk = await back(); A(clear(bk), `[${name}] Back stands right under the cards, over none of them`, bk);
		await press('.b-decktab', 2); o = await open(); await shot('third');
		bk = await back(); A(clear(bk), `[${name}] and with a long deck too`, bk);
		A(bk.scrolls > 0, `[${name}] (that deck is longer than the screen)`, bk);
		{ await page.evaluate(() => { const d = document.querySelector('.ps-deckbody'); d.scrollTop = d.scrollHeight; }); await sleep(150); const end = await back(), last = await page.evaluate(() => { const c = [...document.querySelectorAll('.ps-deckbody .ps-onecard')].pop().getBoundingClientRect(), d = document.querySelector('.ps-deckbody').getBoundingClientRect(); return c.bottom <= d.bottom + 1; }); await shot('bottom'); A(clear(end) && last, `[${name}] the cards scroll to the last one, and Back stays`, end); await page.evaluate(() => { document.querySelector('.ps-deckbody').scrollTop = 0; }); }
		A(!!o && o.on === 2 && same(o.n, count(DECKS[2])) && /Squirtle/.test(o.about) && /Torrent/.test(o.about), `[${name}] a tab shows another's, with its ability`, o);
		A(await press('.ps-onecard[data-id="surf"] .b-deckcard') || await press('.ps-onecard .b-deckcard'), `[${name}] a card can be pressed`);
		A(await page.evaluate(() => !!document.querySelector('.ps-cardbox .ps-onelarge .ps-card, .ps-cardbox .ps-onelarge > *')), `[${name}] and is shown large`); await shot('card');
		await shut();
		A(!(await open()), `[${name}] Back closes it`);
		A(await press('.ps-team .ps-tm', 1), `[${name}] a Pokémon in the bar can be pressed`);
		o = await open();
		A(!!o && o.on === 1 && same(o.n, count(DECKS[1])), `[${name}] and shows its own deck (a better card is not put with the plain one)`, o);
		await shut();
		if (name === 'desktop') {
			await page.keyboard.press('KeyV'); await sleep(250); o = await open();
			A(!!o && o.on === 0, 'V opens the decks', o);
			A(/Pokémon/.test(await page.evaluate(() => (document.querySelector('.ps-hints') || document.body).textContent)), 'and the hint says Q and E go between Pokémon');
			await page.keyboard.press('KeyE'); await sleep(150); const a = await open(); await page.keyboard.press('KeyQ'); await sleep(150); await page.keyboard.press('KeyQ'); await sleep(150); const b = await open();
			A(!!a && a.on === 1 && !!b && b.on === 2, 'E is the next Pokémon, Q the one before, around the end', [a && a.on, b && b.on]);
			await page.keyboard.press('KeyX'); await sleep(200); A(!(await open()), 'X closes them');
		}
		A((await page.evaluate(() => JSON.stringify(window.__pokespire.run()))) === before, `[${name}] looking changed nothing in the run`);
		await page.evaluate(() => { const X = window.__pokespire; X.act(X.legal().find((a) => a.t === 'go')); });
		await until(() => window.__pokespire.view().phase === 'combat' && document.querySelectorAll('.ps-hand .ps-cardbtn').length > 0); await sleep(700);
		A(await press('.b-decks') && !!(await open()), `[${name}] and they can be seen in a fight`); await shut(); await shot('fight');
		A(!t.errors || t.errors.length === 0, `[${name}] no errors on the page`, t.errors);
		await page.close();
	}
} finally { await browser.close(); if (srv && srv.close) srv.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
