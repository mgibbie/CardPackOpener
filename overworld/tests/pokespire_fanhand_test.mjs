// Pokespire, P2: THE HAND IS A FAN (Plans/POKESPIRE_POLISH_PLAN.md; owner, 2026-12-14: "Fan, select then play", then
// "Start building P2"). The hand was a flat row of small cards. It is a fan along the bottom edge now:
//   - larger cards that overlap and lean outward from the middle, standing below the Pokemon's feet;
//   - a hand of ten still fits the screen (the cards overlap more);
//   - a card pointed at stands up straight, lifts over the rest and stays lifted while the pointer is on it;
//   - with a FINGER the first tap picks a card (nothing is played), a tap elsewhere puts it back, a tap on another
//     card picks that one instead, and a second tap on the picked card plays it;
//   - a mouse click, a key or a pad plays at once, also after a finger was used earlier;
//   - the piles sit at the bottom left and Log and End turn at the bottom right, all still pressable.
// View only: the engine is not touched; a card played is the same action as before.
//
//   node overworld/tests/pokespire_fanhand_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8686;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `p2_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=p2`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		await page.evaluate(() => { const P = window.__pokespire; P.act(P.legal().find((a) => a.t === 'go')); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && document.querySelectorAll('.ps-hand .ps-cardbtn').length === 5), 8000), `[${name}] a fight begins with a hand of 5`);
		await sleep(900);

		// ---- the fan's shape
		const fan = () => page.evaluate(() => { const hand = document.querySelector('.ps-hand'), st = document.getElementById('stage'), sr = st.getBoundingClientRect(), k = sr.width / st.offsetWidth; const cards = [...hand.querySelectorAll('.ps-cardbtn')].map((b) => { const r = b.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(b).transform); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: b.offsetWidth, rot: Math.round(Math.atan2(m.b, m.a) * 1800 / Math.PI) / 10, z: +getComputedStyle(b).zIndex, o: +b.style.getPropertyValue('--o') }; }); const feet = Math.max(...[...document.querySelectorAll('.ps-arena .ps-uspr')].map((s) => s.getBoundingClientRect().bottom)); return { fan: hand.classList.contains('fan'), n: +hand.dataset.n, ov: +hand.style.getPropertyValue('--ov'), cards, feet, stage: { l: sr.left, r: sr.right, b: sr.bottom }, k }; });
		const f5 = await fan(), c5 = f5.cards, wide = name === 'desktop' ? 190 : 150;
		A(f5.fan && f5.n === 5 && c5.every((c) => c.w === wide), `[${name}] the hand is a fan of larger cards (${wide} across; they were ${name === 'desktop' ? 148 : 136})`, c5.map((c) => c.w));
		A(c5.every((c, i) => i === 0 || (c.l < c5[i - 1].r && c.l > c5[i - 1].l && c.z > c5[i - 1].z)), `[${name}] its cards overlap, each over the one on its left`, c5.map((c) => [Math.round(c.l), Math.round(c.r), c.z]));
		A(c5[0].rot < -4 && c5[4].rot > 4 && c5[2].rot === 0 && c5[1].rot < 0 && c5[3].rot > 0 && c5[0].o === -2 && c5[4].o === 2, `[${name}] they lean outward from the middle, which stands straight`, c5.map((c) => c.rot));
		A(Math.min(...c5.map((c) => c.l)) >= f5.stage.l - 1 && Math.max(...c5.map((c) => c.r)) <= f5.stage.r + 1 && c5.every((c) => c.t >= f5.feet - 8 * f5.k), `[${name}] the fan lies inside the screen and below the Pokémon's feet`, { feet: Math.round(f5.feet), tops: c5.map((c) => Math.round(c.t)) });

		// ---- what sits round it can still be pressed
		const taps = await page.evaluate(() => { const hit = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (t === e || e.contains(t)); }; const cards = [...document.querySelectorAll('.ps-hand .ps-cardbtn')].map((b) => { const r = b.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width * 0.3, r.top + r.height * 0.4); return !!t && b.contains(t); }); const p = document.querySelector('.ps-piles').getBoundingClientRect(), e = document.querySelector('.b-end').getBoundingClientRect(), s = document.getElementById('stage').getBoundingClientRect(); return { end: hit('.b-end'), log: hit('.b-log'), pile: hit('.ps-pile'), cards, pilesLeft: p.left + p.width / 2 < s.left + s.width * 0.3, endRight: e.left + e.width / 2 > s.left + s.width * 0.7 }; });
		A(taps.end && taps.log && taps.pile && taps.cards.every(Boolean), `[${name}] End turn, Log, the piles and every card of the fan take a press`, taps);
		A(taps.pilesLeft && taps.endRight, `[${name}] the piles sit at the bottom left and End turn at the bottom right, with the fan between`, taps);
		await shot('1_fan');

		// ---- a hand of ten still fits (drawn as a view: the run is not touched)
		await page.evaluate(() => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())), u = v.combat.units.find((x) => x.side === 'you' && x.hand); u.hand = [...u.hand, ...u.hand].map((c, i) => ({ ...c, h: i })); P.draw(v); });
		await sleep(250);
		const f10 = await fan();
		A(f10.n === 10 && f10.cards.length === 10 && f10.ov > f5.ov && Math.min(...f10.cards.map((c) => c.l)) >= f10.stage.l - 1 && Math.max(...f10.cards.map((c) => c.r)) <= f10.stage.r + 1 && f10.cards.every((c, i) => i === 0 || c.l - f10.cards[i - 1].l > 30 * f10.k), `[${name}] a hand of ten still fits: its cards overlap more (${f5.ov} to ${f10.ov}), and each still shows a strip to press`, f10.cards.map((c) => Math.round(c.l)));
		await shot('2_ten');
		await page.evaluate(() => window.__pokespire.redraw());
		await sleep(250);

		const acts = () => page.evaluate(() => window.__pokespire.record().acts.length);
		/** A point that is really card i's (its neighbours overlap it, and a lifted one more), and where its face is. */
		const mid = (i) => page.evaluate((k) => { const b = document.querySelectorAll('.ps-hand .ps-cardbtn')[k]; if (!b) return null; const r = b.getBoundingClientRect(), f = b.querySelector('.pc-card').getBoundingClientRect(); let at = null; for (const fy of [0.4, 0.6, 0.25, 0.8]) { for (let fx = 0.08; fx < 0.95 && !at; fx += 0.06) { const x = r.left + r.width * fx, y = r.top + r.height * fy, t = document.elementFromPoint(x, y); if (t && b.contains(t)) at = { x, y }; } if (at) break; } return { ...(at || { x: r.left + 10, y: r.top + r.height * 0.4 }), found: !!at, picked: b.classList.contains('picked'), top: f.top, bottom: f.bottom, btnTop: r.top }; }, i);
		const playable = await page.evaluate(() => [...document.querySelectorAll('.ps-hand .ps-cardbtn')].map((b, i) => (b.disabled ? -1 : i)).filter((i) => i >= 0));
		const [i1, i2] = playable;
		if (name === 'desktop') {
			// ---- pointed at, a card stands up, lifts over the rest, and stays up (it grows to 1.32 since 2026-12-18: a tester on a
			//      Steam Deck found the cards hard to read at 1.2, pokespire_cardtips_test)
			const at0 = await mid(i1);
			await page.mouse.move(at0.x, at0.y); await sleep(320);
			const up = await page.evaluate((k) => { const b = document.querySelectorAll('.ps-hand .ps-cardbtn')[k], c = b.querySelector('.pc-card'), r = c.getBoundingClientRect(), st = getComputedStyle(c), m = new DOMMatrix(getComputedStyle(b).transform); return { top: r.top, btnTop: b.getBoundingClientRect().top, w: r.width, h: r.height, lean: Math.round(Math.atan2(m.b, m.a) * 1800 / Math.PI) / 10, back: parseFloat(st.rotate), scale: parseFloat(st.scale), z: +getComputedStyle(b).zIndex, hover: b.matches(':hover'), bottom: r.bottom, vh: innerHeight }; }, i1);
			A(up.hover && up.top < at0.top - 60 && Math.abs(up.lean + up.back) < 0.11 && up.scale === 1.32 && up.z === 40 && Math.abs(up.btnTop - at0.btnTop) < 0.5, `[${name}] a card pointed at stands up straight, grows and lifts over the rest`, { before: Math.round(at0.top), up });
			// (it must STAY up: sampled over half a second with the pointer still, at the fan's outer edge where it used to slide away)
			const held = []; for (let q = 0; q < 8; q++) { await sleep(60); held.push(await page.evaluate((k) => { const b = document.querySelectorAll('.ps-hand .ps-cardbtn')[k]; return b.matches(':hover') && Math.round(b.querySelector('.pc-card').getBoundingClientRect().top); }, i1)); }
			A(held.every((t) => t !== false && t === held[0]), `[${name}] and it stays up with the pointer still (it does not drop and rise, over and over)`, held);
			const b0 = await acts();
			await page.mouse.click(at0.x, at0.y);
			if (await page.evaluate(() => !!document.querySelector('.b-target'))) await page.evaluate(() => document.querySelector('.b-target').click());
			A(await waitFor(async () => (await acts()) > b0, 3000) && (await page.evaluate(() => window.__pokespire.picks().length)) === 0, `[${name}] a mouse click plays it at once: nothing is picked first`);
		} else {
			// ---- a finger: the first tap picks, a tap elsewhere puts it back, another card takes the pick, a second tap plays
			const b0 = await acts();
			const a1 = await mid(i1);
			await page.touchscreen.tap(a1.x, a1.y); await sleep(260);
			const p1 = await mid(i1);
			A(a1.found && p1.picked && p1.top < a1.top - 20 && (await acts()) === b0 && (await page.evaluate(() => window.__pokespire.picks().length)) === 1, `[${name}] a finger's first tap PICKS the card: it lifts to be read, and nothing is played`, { before: Math.round(a1.top), after: Math.round(p1.top) });
			await shot('3_picked');
			const sz = await page.evaluate(() => ({ w: innerWidth, h: innerHeight }));
			await page.touchscreen.tap(sz.w / 2, sz.h * 0.42); await sleep(200);
			A(!(await mid(i1)).picked && (await acts()) === b0, `[${name}] a tap elsewhere puts it back, and still nothing is played`);
			const a1b = await mid(i1);
			await page.touchscreen.tap(a1b.x, a1b.y); await sleep(260);
			const a2 = await mid(i2);
			await page.touchscreen.tap(a2.x, a2.y); await sleep(260);
			const sw = [await mid(i1), await mid(i2)];
			A(!sw[0].picked && sw[1].picked && (await acts()) === b0 && (await page.evaluate(() => document.querySelectorAll('.ps-hand .ps-cardbtn.picked').length)) === 1, `[${name}] a tap on another card picks that one instead: one card is picked at a time`);
			const again = await page.evaluate(() => { const r = document.querySelector('.ps-hand .ps-cardbtn.picked .pc-card').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.3 }; });
			await page.touchscreen.tap(again.x, again.y); await sleep(200);
			if (await page.evaluate(() => !!document.querySelector('.b-target'))) { const t = await page.evaluate(() => { const r = document.querySelector('.b-target').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); await page.touchscreen.tap(t.x, t.y); }
			A(await waitFor(async () => (await acts()) > b0, 3000), `[${name}] a second tap on the picked card plays it`);
			// ---- a key or a pad used after a finger plays at once
			await sleep(1700);
			if (await page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.ps-hand .ps-cardbtn:not(:disabled)'))) {
				const b1 = await acts();
				await page.evaluate(() => { document.querySelector('.ps-hand .ps-cardbtn:not(:disabled)').click(); const t = document.querySelector('.b-target'); if (t) t.click(); });
				A(await waitFor(async () => (await acts()) > b1, 3000), `[${name}] a key or a pad pressed after the finger plays its card at once (no pick first)`);
			} else A(true, `[${name}] (no card left to play by key here)`);
		}
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
