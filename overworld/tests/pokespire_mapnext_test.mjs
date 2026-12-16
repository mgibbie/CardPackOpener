// pokespire_mapnext_test.mjs — THE NEXT STEP IS OBVIOUS (Plans/POKESPIRE_MAP_PLAN.md, stage 2; owner, 2026-12-16).
// Where you could go had only a thin coloured border, and your Pokemon stood ON the stop you were at. Now:
//   - a stop you can go to is bright, ringed (the ring moves), and larger where its column has room;
//   - the stops further on are quiet, the ones behind you dim, the one you stand at ringed red;
//   - your Pokemon stands BESIDE its stop (at its left; at its right in the first column), not on it;
//   - the road you walked stays drawn, also after the page is opened again (it was forgotten).
// On a desktop, a phone upright and a phone on its side. View only.
//
//   node overworld/tests/pokespire_mapnext_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8709;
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

const look = (page) => page.evaluate(() => {
	const P = window.__pokespire, st = document.getElementById('stage'), sr = st.getBoundingClientRect();
	const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
	const nodes = [...st.querySelectorAll('.ps-mapscroll .btn.ps-node')].map((b) => { const cs = getComputedStyle(b), af = getComputedStyle(b, '::after'); return { row: +b.dataset.r, col: +b.dataset.c, box: box(b), can: b.classList.contains('can'), ahead: b.classList.contains('ahead'), past: b.classList.contains('past'), here: b.classList.contains('here'), big: b.classList.contains('t-gym') || b.classList.contains('t-champion'), filter: cs.filter, opacity: +cs.opacity, bg: cs.backgroundColor, shadow: cs.boxShadow, ring: af.content !== 'none' && af.borderTopWidth, ringMoves: af.animationName }; });
	const w = st.querySelector('.ps-walker');
	return { phase: st.dataset.phase, nodes, walker: box(w), wcls: w ? w.className : '', sr: box(st), pos: P.view().pos, scene: P.mapScene(), k: sr.width / st.offsetWidth };
});
/** Go to a stop and come back to the map. Every move is a legal one of the game's own test player (no state is
 *  touched), so the record plays again after a reload. */
const step = (page) => page.evaluate(async () => {
	const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
	const { chooseRunBetter } = await import('/pokespire/js/autoplay.js');
	let x = 12345; const rnd = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 4294967296; };
	const gos = P.legal().filter((y) => y.t === 'go').sort((p, q) => p.c - q.c);
	P.press(gos[0]);
	let g = 0;
	while (P.run().phase !== 'map' && g++ < 3000) { const R = P.run(); if (R.phase === 'lost' || R.phase === 'won') break; P.act(chooseRunBetter(R, P.engine.legalRun, rnd)); }
	await wait(900);
	return P.run().phase;
});

try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['landscape', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `mapnext_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=mapnext1`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(async () => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms)); P.newRun(''); for (let i = 0; i < 100 && !(P.view() && P.view().phase === 'starter'); i++) await wait(50); P.act({ t: 'pick', i: 0 }); });
		A(await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-mapscroll .ps-node')), 8000), `[${name}] the map is shown`);
		await sleep(700);

		// ================================================= WHERE YOU CAN GO, AND THE REST
		const a = await look(page);
		const can = a.nodes.filter((n) => n.can), ahead = a.nodes.filter((n) => n.ahead && !n.big), plain = ahead[0];
		A(can.length >= 1 && can.every((n) => n.ring === '4px' && n.ringMoves === 'map-ring' && n.filter === 'none' && n.bg === 'rgb(255, 255, 255)'), `[${name}] every stop you can go to is bright and wears a ring that moves`, can.map((n) => [n.ring, n.ringMoves, n.filter, n.bg]));
		A(ahead.length > 15 && ahead.every((n) => !n.ring && /saturate/.test(n.filter) && /brightness/.test(n.filter)), `[${name}] the ${ahead.length} stops further on are quiet, with no ring`, ahead.filter((n) => n.ring || !/saturate/.test(n.filter)).length);
		if (name === 'portrait') A(can.every((n) => n.box.w >= plain.box.w - 0.5), `[${name}] (its columns have no room for a larger stop: the same size, never smaller)`, [can[0].box.w, plain.box.w]);
		else A(can.every((n) => n.box.w > plain.box.w * 1.06), `[${name}] and it is larger than the others (${Math.round(can[0].box.w)} to ${Math.round(plain.box.w)} px)`, [can[0].box.w, plain.box.w]);
		A(!/beside/.test(a.wcls) && a.walker && a.walker.b <= a.sr.b, `[${name}] before the first step your Pokemon waits by the first row, beside no stop yet`, [a.wcls, a.walker]);
		await shot('1_open');

		// ================================================= YOU, BESIDE YOUR STOP
		for (let i = 0; i < 3; i++) await step(page);
		A(await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-mapscroll .ps-node.here')), 6000), `[${name}] three stops on, the map again`);
		await sleep(900);
		const b = await look(page);
		await shot('2_three_on');
		const here = b.nodes.find((n) => n.here), W = b.walker;
		const over = here && W && W.l < here.box.r - 1 && W.r > here.box.l + 1 && W.t < here.box.b - 1 && W.b > here.box.t + 1;
		const gap = here && W ? (b.pos.c === 0 ? W.l - here.box.r : here.box.l - W.r) : 99;
		A(here && W && !over && gap > -3 && gap < 8 && W.b > here.box.t && W.t < here.box.b, `[${name}] your Pokemon stands beside its stop, at its ${b.pos.c === 0 ? 'right (the first column)' : 'left'}, touching it and not on it`, { over, gap, W, here: here && here.box });
		A(W.w >= 30 && W.t >= b.sr.t && W.b <= b.sr.b && W.l >= b.sr.l && W.r <= b.sr.r, `[${name}] and is on the screen, ${Math.round(W.w)} px wide`, W);
		A(here.opacity === 1 && /rgb\(255, 90, 74\)/.test(here.shadow) && !here.ring, `[${name}] the stop you stand at is ringed red and not dimmed`, [here.opacity, here.shadow.slice(0, 80)]);
		const past = b.nodes.filter((n) => n.past && !n.here);
		A(past.length >= 3 && past.every((n) => n.opacity < 0.7) && b.nodes.filter((n) => n.can).every((n) => n.ring === '4px'), `[${name}] the stops behind you are dim, and the next ones ringed`, past.map((n) => n.opacity));

		// ================================================= THE ROAD WALKED STAYS
		A(b.pos.r === 2 && b.scene.walked === 2, `[${name}] the two roads you walked are drawn`, [b.pos, b.scene.walked]);
		await page.reload({ waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		A(await waitFor(() => page.evaluate(() => { const c = document.querySelector('.b-continue'); if (c) { c.click(); return true; } return false; }), 8000), `[${name}] (the page is opened again: Continue)`);
		A(await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-mapscroll .ps-node.here')), 8000), `[${name}] the map comes back`);
		await sleep(700);
		const c = await look(page);
		await shot('3_again');
		A(c.pos && c.pos.r === 2 && c.scene.walked === 2, `[${name}] and the road you walked is still drawn`, [c.pos, c.scene.walked]);
		// (a trail that does not end where you stand is not believed)
		const lied = await page.evaluate(async () => { const P = window.__pokespire, k = JSON.parse(localStorage.getItem('pokespire_trail')); k.at = { r: k.at.r, c: k.at.c + 1 }; localStorage.setItem('pokespire_trail', JSON.stringify(k)); return !!k.roads.length; });
		await page.reload({ waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		await waitFor(() => page.evaluate(() => { const c2 = document.querySelector('.b-continue'); if (c2) { c2.click(); return true; } return false; }), 8000);
		await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-mapscroll .ps-node.here')), 8000);
		await sleep(500);
		const d = await look(page);
		A(lied && d.scene.walked === 0, `[${name}] a kept trail that ends somewhere else is not drawn`, d.scene.walked);

		// ---- Still graphics: the ring holds still
		if (name === 'desktop') {
			await page.evaluate(() => window.__pokespire.setQuality('still'));
			await sleep(300);
			const s = await look(page);
			A(s.nodes.filter((n) => n.can).every((n) => n.ring === '4px' && n.ringMoves === 'none'), `[${name}] on Still graphics the ring is there and holds still`, s.nodes.filter((n) => n.can).map((n) => n.ringMoves));
			await page.evaluate(() => window.__pokespire.setQuality('full'));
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
