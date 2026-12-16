// pokespire_mapcard_test.mjs — KNOW BEFORE YOU GO (Plans/POKESPIRE_MAP_PLAN.md, stage 4; owner, 2026-12-16: on a phone
// "first tap shows, second goes"). Nothing said what a stop was before you went: its name was a hover tooltip, which
// touch never sees. Now a stop that is pointed at shows a card: what it is, what it gives, where it is, and at the Gym
// who waits and their type.
//   - a mouse over a stop shows it, and off every stop the card leaves; a click on a stop you can go to still goes at once;
//   - the keys' ring moving onto a stop shows it; Enter on a stop further on goes nowhere, on one you can go to it goes;
//   - a finger's first tap shows the stop (with a Go button a finger can press) and does not go; a tap on another stop
//     shows that one; the second tap on the same stop, or Go, goes; a tap on the open land puts the card away;
//   - a stop further on has no Go.
// On a desktop, a phone upright and a phone on its side. View only.
//
//   node overworld/tests/pokespire_mapcard_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8711;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(40); } return false; }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });

const NAME = { fight: 'Wild Pokémon', elite: 'Ace Trainer', rest: 'Pokémon Center', shop: 'Poké Mart', event: 'Event', treasure: 'Treasure', grass: 'Tall grass', gym: 'Gym' };
/** The stops on the screen now (clear of what floats), and the card. */
const look = (page) => page.evaluate(() => {
	const P = window.__pokespire, st = document.getElementById('stage'), sr = st.getBoundingClientRect();
	const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
	const nodes = [...st.querySelectorAll('.ps-mapscroll .btn.ps-node')].map((b) => { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, e = y > sr.top && y < sr.bottom ? document.elementFromPoint(x, y) : null; return { row: +b.dataset.r, col: +b.dataset.c, x, y, type: [...b.classList].find((k) => k.startsWith('t-')).slice(2), can: b.classList.contains('can'), ahead: b.classList.contains('ahead'), sel: b.classList.contains('sel'), dead: b.disabled, hit: !!e && (e === b || b.contains(e)) }; });
	const c = st.querySelector('.ps-stopcard'), go = c && c.querySelector('.b-stopgo');
	const V = P.view(), gym = V.region.gyms && V.region.gyms[V.act];
	return { nodes, card: P.stopCard(), cardBox: c && !c.hidden ? box(c) : null, go: go ? box(go) : null, sr: box(st), pos: V.pos, phase: st.dataset.phase, acts: P.record().acts.length, gym: gym ? { leader: gym.leader, type: gym.type } : null, shown: P.stopCards().length,
		land: (() => { for (let x = sr.left + sr.width * 0.12; x < sr.left + sr.width * 0.9; x += 6) for (let y = sr.top + sr.height * 0.2; y < sr.top + sr.height * 0.8; y += 6) { const open = (px, py) => { const e = document.elementFromPoint(px, py); return !!e && !!e.closest('.ps-mapscroll') && !e.closest('button'); }; if ([[0, 0], [18, 0], [-18, 0], [0, 18], [0, -18], [34, 0], [-34, 0], [0, 34], [0, -34], [25, 25], [-25, -25], [25, -25], [-25, 25]]   /* (a finger's tap near a stop is taken for the stop: the land must be well clear of every one) */.every(([dx, dy]) => open(x + dx, y + dy))) return { x, y }; } return null; })() };   // (open land with room about it: a stop you can go to hops)
});
const inside = (b, sr) => b && b.l >= sr.l - 1 && b.r <= sr.r + 1 && b.t >= sr.t - 1 && b.b <= sr.b + 1;
/** Win what the stop holds and come back to the map (the fight is won by the test). */
const finish = (page) => page.evaluate(async () => {
	const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
	let g = 0;
	while (P.run().phase !== 'map' && g++ < 3000) { const R = P.run(); if (R.phase === 'lost' || R.phase === 'won') break; if (R.phase === 'combat') for (const u of R.combat.units) { if (u.fainted) continue; if (u.side === 'foe') { u.hp = 1; u.block = 0; } else u.hp = u.maxHp; } const L = P.legal(); P.act(L.find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.tgt) || L.find((x) => x.t === 'fight' && x.a.t === 'play') || L.find((x) => x.t === 'done' || x.t === 'skip' || x.t === 'leave') || L[L.length - 1]); }
	await wait(1100);
	return P.run().phase;
});

try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['landscape', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const touch = name !== 'desktop';
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `mapcard_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(async () => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms)); P.newRun(''); for (let i = 0; i < 100 && !(P.view() && P.view().phase === 'starter'); i++) await wait(50); P.act({ t: 'pick', i: 0 }); });
		A(await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-mapscroll .ps-node')), 8000), `[${name}] the map is shown`);
		await sleep(900);
		const a = await look(page);
		A(!a.card && a.nodes.filter((n) => n.ahead).every((n) => !n.dead) && a.nodes.filter((n) => n.can).length >= 1, `[${name}] no card at first; the stops further on can be pointed at`, a.card);
		const far = a.nodes.find((n) => n.ahead && n.hit && n.row >= 1), near = a.nodes.filter((n) => n.can && n.hit);

		if (!touch) {
			// ================================================= A MOUSE
			await page.mouse.move(far.x, far.y); await sleep(150);
			const h1 = await look(page);
			await shot('1_hover');
			A(h1.card && h1.card.r === far.row && h1.card.c === far.col && h1.card.by === 'hover' && h1.card.text.includes(NAME[far.type]) && !h1.card.go && /stops ahead|No road/.test(h1.card.text) && h1.card.text.includes(`Row ${far.row + 1} of`), `[${name}] a mouse over a stop further on shows its card: its name, its row, how far it is, and no Go`, h1.card);
			A(h1.card.text.length > NAME[far.type].length + 40 && inside(h1.cardBox, h1.sr), `[${name}] the card says what the stop gives, and is whole on the screen`, [h1.card.text, h1.cardBox]);
			A(h1.acts === a.acts, `[${name}] and nothing was played`);
			await page.mouse.click(far.x, far.y); await sleep(150);
			const h2 = await look(page);
			A(h2.acts === a.acts && !h2.pos && h2.card && h2.card.r === far.row, `[${name}] a click on a stop further on goes nowhere: its card stays`, [h2.pos, h2.card && h2.card.by]);
			await page.mouse.click(a.land.x, a.land.y); await sleep(150);
			A(!(await look(page)).card, `[${name}] a click on the open land puts the card away`);
			await page.mouse.move(near[0].x, near[0].y); await sleep(150);
			const h3 = await look(page);
			A(h3.card && h3.card.go && /You can go here now/.test(h3.card.text) && h3.card.by === 'hover', `[${name}] over a stop you can go to, the card says so and has a Go`, h3.card);
			await page.mouse.move(a.land.x, a.land.y); await sleep(150);
			A(!(await look(page)).card, `[${name}] off every stop, the card the mouse brought leaves`);
			// ---- the keys' ring
			await page.keyboard.press('ArrowUp'); await sleep(120);
			let k = await look(page), walked = [k.card && [k.card.r, k.card.c, k.card.by]];
			A(k.card && k.card.by === 'ring' && k.card.go, `[${name}] the keys' ring on a stop shows its card`, k.card);
			const stuck = new Set();   // (stops from which ArrowUp left the stops: go along the row first)
			for (let i = 0; i < 14 && !(k.card && !k.card.go); i++) { const here = k.card && k.card.r + ',' + k.card.c, key = !k.card || stuck.has(here) ? 'ArrowRight' : 'ArrowUp', was = here; await page.keyboard.press(key); if (key === 'ArrowUp') stuck.add(was);   /* (from the first column ArrowUp may reach the strip's buttons: ArrowRight comes back to the stops) */ await sleep(120); k = await look(page); walked.push(k.card && [k.card.r, k.card.c, k.card.go]); }
			A(k.card && !k.card.go && k.card.r >= 1 && k.card.by === 'ring', `[${name}] ArrowUp moves the ring to a stop further on, and its card follows`, walked);
			await page.keyboard.press('Enter'); await sleep(200);
			const k2 = await look(page);
			A(k2.acts === a.acts && !k2.pos && k2.card && k2.card.r === k.card.r, `[${name}] Enter on a stop further on goes nowhere`, [k2.acts, a.acts]);
			for (let i = 0; i < 8 && !(k.card && k.card.go); i++) { await page.keyboard.press('ArrowDown'); await sleep(120); k = await look(page); }
			A(k.card && k.card.go, `[${name}] ArrowDown comes back to a stop you can go to`, k.card);
			const want = k.card;
			await page.keyboard.press('Enter');
			A(await waitFor(() => page.evaluate((c) => { const p = window.__pokespire.run().pos; return !!p && p.r === 0 && p.c === c; }, want.c), 5000), `[${name}] and Enter there takes that road`);
			await finish(page);
			await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-mapscroll .ps-node.can')), 6000);
			await sleep(600);
			// ---- a click still goes at once
			const b = await look(page), go1 = b.nodes.find((n) => n.can && n.hit);
			await page.mouse.click(go1.x, go1.y);
			A(await waitFor(() => page.evaluate((c) => { const p = window.__pokespire.run().pos; return !!p && p.r === 1 && p.c === c; }, go1.col), 5000), `[${name}] a mouse's click on a stop you can go to still goes at once`);
			await finish(page);
			await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-mapscroll .ps-node.can')), 6000);
			// ---- the Gym: who waits
			for (let i = 0; i < 8; i++) { await page.evaluate(() => document.querySelector('.b-mapahead').click()); await sleep(350); }
			await sleep(500);
			const top = await look(page), gymN = top.nodes.find((n) => n.type === 'gym');
			await page.mouse.move(gymN.x, gymN.y); await sleep(150);
			const g = await look(page);
			await shot('2_gym');
			A(g.card && g.card.type === 'gym' && g.gym && g.card.text.includes(g.gym.leader) && g.card.text.includes(g.gym.type) && inside(g.cardBox, g.sr), `[${name}] the Gym's card names its Leader (${g.gym && g.gym.leader}) and their type (${g.gym && g.gym.type})`, g.card);
			await page.evaluate(() => { const sc = document.querySelector('.ps-mapscroll'); sc.scrollTop = sc.scrollHeight; });
			await sleep(300);
			const gone = await look(page);
			A(!gone.card || gone.card.away, `[${name}] a card whose stop has scrolled away is not left hanging`, gone.card);
		} else {
			// ================================================= A FINGER
			const n0 = near[0];
			await page.touchscreen.tap(n0.x, n0.y); await sleep(250);
			const t1 = await look(page);
			await shot('1_first_tap');
			A(t1.card && t1.card.r === n0.row && t1.card.c === n0.col && t1.card.go && t1.card.by === 'tap' && t1.card.text.includes(NAME[n0.type]) && /You can go here now/.test(t1.card.text), `[${name}] a finger's first tap on a stop you can go to shows its card, with a Go`, t1.card);
			A(t1.acts === a.acts && !t1.pos && t1.phase === 'map', `[${name}] and does not go`, [t1.acts, t1.pos]);
			A(inside(t1.cardBox, t1.sr) && t1.go && t1.go.h >= 40 && t1.go.w >= 44, `[${name}] the card is whole on the screen and its Go is big enough for a finger (${t1.go && Math.round(t1.go.h)} px)`, [t1.cardBox, t1.go]);
			if (near.length > 1) {
				await page.touchscreen.tap(near[1].x, near[1].y); await sleep(250);
				const t2 = await look(page);
				A(t2.card && t2.card.c === near[1].col && t2.acts === a.acts && !t2.pos, `[${name}] a tap on another stop shows that one, and still does not go`, t2.card);
			} else A(true, `[${name}] (only one stop to go to here)`);
			await page.touchscreen.tap(far.x, far.y); await sleep(250);
			const t3 = await look(page);
			A(t3.card && t3.card.r === far.row && t3.card.c === far.col && !t3.card.go && t3.acts === a.acts, `[${name}] a tap on a stop further on shows it, with no Go`, t3.card);
			await page.touchscreen.tap(far.x, far.y); await sleep(250);
			A((await look(page)).acts === a.acts, `[${name}] and a second tap on it goes nowhere`);
			await sleep(600);   // (let the last tap finish: a phone may hold a tap's click back a moment)
			const open = (await look(page)).land;
			await page.touchscreen.tap(open.x, open.y); await sleep(250);
			const put = await look(page);
			A(!put.card, `[${name}] a tap on the open land puts the card away`, [open, put.card && put.card.by, put.phase, await page.evaluate((p) => { const e = document.elementFromPoint(p.x, p.y); return e && e.className; }, open)]);
			// ---- the second tap on the same stop goes
			await page.touchscreen.tap(n0.x, n0.y); await sleep(300);
			A((await look(page)).acts === a.acts, `[${name}] (the first tap again: shown, not gone)`);
			await page.touchscreen.tap(n0.x, n0.y);
			A(await waitFor(() => page.evaluate((c) => { const p = window.__pokespire.run().pos; return !!p && p.r === 0 && p.c === c; }, n0.col), 5000), `[${name}] the second tap on the same stop takes that road`);
			await finish(page);
			await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-mapscroll .ps-node.can')), 6000);
			await sleep(700);
			// ---- or its Go
			const b = await look(page), n1 = b.nodes.find((n) => n.can && n.hit);
			A(!b.card, `[${name}] (on the next map screen no card is up)`, b.card);
			await page.touchscreen.tap(n1.x, n1.y); await sleep(300);
			const t5 = await look(page);
			await page.touchscreen.tap(t5.go.l + t5.go.w / 2, t5.go.t + t5.go.h / 2);
			A(await waitFor(() => page.evaluate((c) => { const p = window.__pokespire.run().pos; return !!p && p.r === 1 && p.c === c; }, n1.col), 5000), `[${name}] a tap on the card's Go takes that road`);
			await finish(page);
		}
		A(errors.length === 0, `[${name}] no errors on the page`, errors.slice(0, 3));
		await page.close();
	}
} finally {
	await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
