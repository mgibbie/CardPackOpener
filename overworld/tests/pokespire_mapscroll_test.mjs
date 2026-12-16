// pokespire_mapscroll_test.mjs — THE MAP SCROLLS (Plans/POKESPIRE_MAP_PLAN.md, stage 1; owner, 2026-12-16: "Scroll, follows you").
// All 16 rows of a map were squeezed onto one screen: the stops stood on each other and were about 20 px under a finger.
// Now:
//   - a stop is at least 44 px on the device, and no stop touches another;
//   - as many rows are shown as fit at that size; the map is taller than the screen and scrolls;
//   - it opens with where you can go clear of everything that floats, and after a step it follows you;
//   - a finger's drag, the wheel, a mouse's drag, the strip at its left and the Ahead / You buttons (a key or a
//     controller reaches those) look further up the road, as far as the Gym; You comes back;
//   - where you looked is kept while you stand at the same stop.
// On a desktop, a phone upright and a phone on its side. View only.
//
//   node overworld/tests/pokespire_mapscroll_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8707;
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

/** What the map shows right now (in the device's pixels). */
const look = (page) => page.evaluate(() => {
	const P = window.__pokespire, st = document.getElementById('stage'), sr = st.getBoundingClientRect();
	const sc = st.querySelector('.ps-mapscroll'), map = st.querySelector('.ps-map');
	if (!sc || !map) return { none: true, phase: st.dataset.phase };
	const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
	const floats = ['.ps-hud', '.ps-log', '.ps-legend', '.ps-mapside', '.ps-mapstrip'].map((s) => box(st.querySelector(s))).filter(Boolean);
	const over = (a, b) => a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1;
	const nodes = [...map.querySelectorAll('.btn.ps-node')].map((b) => { const r = box(b), x = r.l + r.w / 2, y = r.t + r.h / 2, inView = y > sr.top && y < sr.bottom, e = inView ? document.elementFromPoint(x, y) : null; return { row: +b.dataset.r, col: +b.dataset.c, ...r, x, y, type: [...b.classList].find((k) => k.startsWith('t-')), can: b.classList.contains('can'), here: b.classList.contains('here'), hit: !!e && (e === b || b.contains(e)), clear: inView && !floats.some((f) => over(r, f)) }; });
	let touching = 0;
	for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) if (over(nodes[i], nodes[j])) touching++;
	const win = st.querySelector('.ps-miniwin'), mini = st.querySelector('.ps-mini'), ahead = st.querySelector('.b-mapahead'), you = st.querySelector('.b-mapyou');
	const mid = (e) => { const r = e && e.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : null; };
	return { phase: st.dataset.phase, view: P.mapView(), top: sc.scrollTop, max: sc.scrollHeight - sc.clientHeight, sr: box(st), nodes, touching, small: nodes.filter((n) => n.w < 43.5 || n.h < 41).length, min: Math.min(...nodes.map((n) => Math.min(n.w, n.h))),
		walker: box(st.querySelector('.ps-walker')), mini: mid(mini), winH: win && mini ? win.getBoundingClientRect().height / (mini.getBoundingClientRect().height || 1) : null, winT: win && mini ? (win.getBoundingClientRect().top - mini.getBoundingClientRect().top) / (mini.getBoundingClientRect().height || 1) : null,
		dots: mini ? { all: mini.querySelectorAll('.ps-minidot').length, can: mini.querySelectorAll('.ps-minidot.can').length, here: mini.querySelectorAll('.ps-minidot.here').length } : null, ahead: mid(ahead), you: mid(you), pos: P.view().pos, rows: (P.view().map || []).length };
});
const settle = async (page) => { let last = -1; for (let i = 0; i < 40; i++) { const t = await page.evaluate(() => { const sc = document.querySelector('.ps-mapscroll'); return sc ? sc.scrollTop : -2; }); if (t === last) return t; last = t; await sleep(120); } return last; };

try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['landscape', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const touch = name !== 'desktop';
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `mapscroll_${name}_${n}.png`) }); };
		const press = async (p) => { if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); };
		await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(async () => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms)); P.newRun(''); for (let i = 0; i < 100 && !(P.view() && P.view().phase === 'starter'); i++) await wait(50); P.act({ t: 'pick', i: 0 }); });
		A(await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-mapscroll .ps-node')), 8000), `[${name}] the map is shown`);
		await settle(page);
		await sleep(400);
		const a = await look(page);
		await shot('1_open');

		// ================================================= ROOM FOR EVERY STOP
		A(a.small === 0 && a.nodes.length > 20, `[${name}] every stop is at least 44 px on the device (the smallest: ${Math.round(a.min)})`, a.min);
		A(a.touching === 0, `[${name}] no stop touches another`, a.touching);
		A(a.view.rows >= 3 && a.view.rows < a.rows && a.max > 50, `[${name}] ${a.view.rows} of the ${a.rows} rows are shown, and the map scrolls`, { rows: a.view.rows, max: a.max });
		const can = a.nodes.filter((n) => n.can);
		A(can.length >= 1 && can.every((n) => n.hit && n.clear), `[${name}] it opens with every stop you can go to clear of all that floats, where a press reaches it`, can.map((n) => [n.row, n.col, n.hit, n.clear]));
		A(a.walker && a.walker.t > a.sr.t && a.walker.b < a.sr.b, `[${name}] your Pokemon is on the screen`, a.walker);
		A(a.dots && a.dots.all === a.nodes.length && a.dots.can === can.length && a.winH > 0.1 && a.winH < 0.9 && a.ahead && a.you && a.ahead.h >= 40 / (touch ? 1 : 2), `[${name}] the strip shows the whole map small, the part on the screen framed, with Ahead and You under it`, { dots: a.dots, winH: a.winH, ahead: a.ahead });

		// ================================================= LOOKING UP THE ROAD
		const gym = a.nodes.find((n) => n.row === a.rows - 1);
		A(gym && gym.b < a.sr.t + 1, `[${name}] (the Gym is off the top of the screen at first)`, gym && gym.b);
		let tops = [a.top];
		for (let i = 0; i < 8; i++) { await press(a.ahead); tops.push(await settle(page)); if (tops[tops.length - 1] === 0) break; }
		const up = await look(page);
		await shot('2_ahead');
		const gym2 = up.nodes.find((n) => n.row === a.rows - 1);
		A(tops[1] < tops[0] && up.top === 0 && gym2.t >= up.sr.t && gym2.clear, `[${name}] Ahead looks up the road, a few rows a press, as far as the Gym`, { tops, gym: gym2 && [gym2.t, gym2.clear] });
		A(up.winT < a.winT && up.winT < 0.05, `[${name}] and the strip's frame moves with it`, [a.winT, up.winT]);
		// (where you looked is kept while you stand at the same stop)
		await page.evaluate(() => window.__pokespire.refresh());
		await sleep(250);
		A((await look(page)).top === 0, `[${name}] where you looked is kept when the screen is drawn again`);
		await press(a.you);
		await settle(page);
		const back = await look(page);
		A(Math.abs(back.top - a.top) <= 2 && back.nodes.filter((n) => n.can).every((n) => n.hit && n.clear), `[${name}] You comes back to where you are`, [a.top, back.top]);

		// ---- a key reaches the two buttons
		const ringOn = () => page.evaluate(() => { const r = document.querySelector('.pad-reticle'); if (!r || r.style.display === 'none') return null; const b = r.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; let best = null, bd = 16; for (const e of document.querySelectorAll('#stage .btn')) { const q = e.getBoundingClientRect(), d = Math.hypot(q.left + q.width / 2 - x, q.top + q.height / 2 - y); if (d < bd) { bd = d; best = e; } } return best ? best.className : '?'; });   // (a stop you can go to hops: the nearest button)
		await page.keyboard.press('ArrowLeft');
		let ring = await ringOn(), walked = [ring];
		for (let i = 0; i < 14 && !/b-mapahead/.test(ring || ''); i++) { await page.keyboard.press(/b-mapyou/.test(ring || '') ? 'ArrowUp' : 'ArrowLeft'); ring = await ringOn(); walked.push(ring); }
		A(/b-mapahead/.test(ring || ''), `[${name}] the arrow keys reach Ahead`, walked.map((w) => (w || '').replace('btn ', '').slice(0, 30)));
		await page.keyboard.press('Enter');
		const keyed = await settle(page);
		A(keyed < back.top - 40, `[${name}] and Enter looks up the road; the ring stays on the button`, [back.top, keyed, await ringOn()]);
		await page.evaluate(() => document.querySelector('.b-mapyou').click());
		await settle(page);

		// ---- the strip itself
		await press({ x: a.mini.x, y: a.mini.y - a.mini.h * 0.45 });
		const viaStrip = await settle(page);
		A(viaStrip < back.top * 0.5, `[${name}] a press on the top of the strip goes to the top of the map`, [back.top, viaStrip, await page.evaluate((x, y) => { const e = document.elementFromPoint(x, y); return e ? e.className : null; }, a.mini.x, a.mini.y - a.mini.h * 0.45)]);
		await page.evaluate(() => document.querySelector('.b-mapyou').click());
		await settle(page);

		// ---- a drag (a finger, or a mouse), and the wheel
		const cx = a.sr.l + a.sr.w * 0.52, cy = a.sr.t + a.sr.h * 0.5, land = await page.evaluate((x, y) => { for (let dx = 0; dx < 400; dx += 14) { const e = document.elementFromPoint(x + dx, y); if (e && !e.closest('button') && e.closest('.ps-mapscroll')) return x + dx; } return null; }, cx, cy);
		A(land != null, `[${name}] (there is open land to drag)`);
		const before = await settle(page);
		if (touch) {
			await page.touchscreen.touchStart(land, cy);
			for (let i = 1; i <= 10; i++) { await page.touchscreen.touchMove(land, cy + i * 16); await sleep(16); }
			await page.touchscreen.touchEnd();
			const dragged = await settle(page);
			A(dragged < before - 40, `[${name}] a finger's drag down the screen brings the road ahead into view`, [before, dragged]);
		} else {
			await page.mouse.move(land, cy); await page.mouse.down(); await page.mouse.move(land, cy + 60, { steps: 4 }); await page.mouse.move(land, cy + 160, { steps: 6 }); await page.mouse.up();
			const dragged = await settle(page);
			A(dragged < before - 100, `[${name}] a mouse's drag down the screen brings the road ahead into view`, [before, dragged]);
			await page.mouse.move(land, cy);
			await page.mouse.wheel({ deltaY: 240 });
			const wheeled = await settle(page);
			A(wheeled > dragged + 50, `[${name}] and the wheel scrolls it`, [dragged, wheeled]);
		}
		await page.evaluate(() => document.querySelector('.b-mapyou').click());
		await settle(page);

		// ================================================= A STEP: THE MAP FOLLOWS YOU
		const f0 = (await look(page)).view.follows;
		const goTo = (await look(page)).nodes.find((n) => n.can);
		await press({ x: goTo.x, y: goTo.y });
		if (touch) { await sleep(250); await press({ x: goTo.x, y: goTo.y }); }   // (stage 4: a finger's first tap shows the stop, its second goes)
		A(await waitFor(() => page.evaluate(() => window.__pokespire.run().pos != null), 6000), `[${name}] a real ${touch ? 'tap' : 'click'} on a stop you can go to takes that road`);
		for (let step = 0; step < 3; step++) {
			await page.evaluate(async () => {
				const P = window.__pokespire; let g = 0;
				while (P.run().phase !== 'map' && g++ < 3000) { const R = P.run(); if (R.phase === 'lost' || R.phase === 'won') break; if (R.phase === 'combat') for (const u of R.combat.units) { if (u.fainted) continue; if (u.side === 'foe') { u.hp = 1; u.block = 0; } else u.hp = u.maxHp; } const L = P.legal(); P.act(L.find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.tgt) || L.find((x) => x.t === 'fight' && x.a.t === 'play') || L.find((x) => x.t === 'done' || x.t === 'skip' || x.t === 'leave') || L[L.length - 1]); }
			});
			if (step < 2) await page.evaluate(() => { const P = window.__pokespire; P.act(P.legal().find((x) => x.t === 'go')); });
		}
		await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-mapscroll .ps-node')), 6000);
		await settle(page);
		await sleep(700);
		await settle(page);
		const c = await look(page);
		await shot('3_followed');
		const can2 = c.nodes.filter((n) => n.can), here = c.nodes.find((n) => n.here);
		A(c.pos && c.pos.r === 2 && c.view.follows > f0 && c.top < a.top - 20, `[${name}] three stops on, the map has followed you up the road`, { pos: c.pos, follows: [f0, c.view.follows], top: [a.top, c.top] });
		A(can2.length >= 1 && can2.every((n) => n.hit && n.clear) && here && here.clear && c.walker && c.walker.t > c.sr.t && c.walker.b < c.sr.b, `[${name}] where you are and where you can go are clear, where a press reaches them`, can2.map((n) => [n.row, n.col, n.hit, n.clear]));
		A(c.touching === 0 && c.small === 0 && c.dots.here === 1, `[${name}] and still no stop touches another`, [c.touching, c.small, c.dots]);
		A(errors.length === 0, `[${name}] no errors on the page`, errors.slice(0, 3));
		await page.close();
	}
} finally {
	await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
