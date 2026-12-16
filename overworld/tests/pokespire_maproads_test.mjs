// pokespire_maproads_test.mjs — ROADS YOU CAN READ (Plans/POKESPIRE_MAP_PLAN.md, stage 3; owner, 2026-12-16).
// Every road on the map looked the same, so which ones left your stop had to be traced by eye. Now the roads you can
// take from where you stand are drawn wider and gold, over everything; the rest stay as they were; the road you
// walked keeps its own look.
//   - the scene's own rule (mapscene.js roadRects 'lit'): wider than a plain road, in gold;
//   - on the page: one lit road for each stop you can walk to, its middle painted gold; a road you cannot take is not;
//     before the first step none is lit; after a step the lit roads are the new ones.
// On a desktop, a phone upright and a phone on its side. View only.
//
//   node overworld/tests/pokespire_maproads_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { roadRects, LIT, LIT_EDGE } from '../../pokespire/js/mapscene.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8710;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(40); } return false; }

// ================================================= THE SCENE'S OWN RULE
{
	const a = { x: 10, y: 40 }, b = { x: 30, y: 10 };
	const plain = roadRects(a, b, false, 1), walked = roadRects(a, b, true, 1), lit = roadRects(a, b, 'lit', 1);
	const wide = (rs) => Math.max(...rs.map((r) => r[2]));
	A(wide(lit) === 7 && wide(plain) === 5 && lit.some((r) => r[4] === LIT) && lit.some((r) => r[4] === LIT_EDGE) && !plain.some((r) => r[4] === LIT) && !walked.some((r) => r[4] === LIT), 'a lit road is wider than a plain one (7 to 5 pixels) and gold; a plain or a walked road has no gold', [wide(lit), wide(plain)]);
	A(lit.length === plain.length && lit[0][0] + 3 === a.x && lit[0][1] + 2 === a.y, 'and it runs the whole way between the same two stops', [lit.length, plain.length]);
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });

/** The map's roads as the page drew them: for each road out of the next row's way, the colour at a third of its length. */
const look = (page) => page.evaluate((LIT) => {
	const P = window.__pokespire, V = P.view(), cv = document.querySelector('canvas.ps-mapscene'), map = document.querySelector('.ps-map');
	if (!cv || !map) return null;
	const g = cv.getContext('2d'), hex = (x, y) => { const d = g.getImageData(Math.round(x), Math.round(y), 1, 1).data; return '#' + [d[0], d[1], d[2]].map((n) => n.toString(16).padStart(2, '0')).join(''); };
	const at = (r, c) => { const b = map.querySelector(`.ps-node[data-r="${r}"][data-c="${c}"]`); return { x: (parseFloat(b.style.left) / 100) * cv.width, y: (parseFloat(b.style.top) / 100) * cv.height }; };
	const gold = (a, b) => { let n = 0; for (const t of [0.3, 0.36, 0.42, 0.5, 0.58]) { const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t; for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (hex(x + dx, y + dy) === LIT) { n++; break; } } return n; };
	const rows = V.map, pos = V.pos, roads = [];
	for (const row of rows) for (const nd of row) for (const c of nd.next) roads.push({ from: [nd.r, nd.c], to: [nd.r + 1, c], mine: !!pos && nd.r === pos.r && nd.c === pos.c, gold: gold(at(nd.r, nd.c), at(nd.r + 1, c)) });
	return { pos, next: V.next || [], scene: P.mapScene(), roads, can: document.querySelectorAll('.ps-node.can').length };
}, LIT);
const step = (page) => page.evaluate(async () => {
	const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
	P.press(P.legal().filter((y) => y.t === 'go').sort((p, q) => p.c - q.c)[0]);
	let g = 0;
	while (P.run().phase !== 'map' && g++ < 3000) { const R = P.run(); if (R.phase === 'lost' || R.phase === 'won') break; if (R.phase === 'combat') for (const u of R.combat.units) { if (u.fainted) continue; if (u.side === 'foe') { u.hp = 1; u.block = 0; } else u.hp = u.maxHp; } const L = P.legal(); P.act(L.find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.tgt) || L.find((x) => x.t === 'fight' && x.a.t === 'play') || L.find((x) => x.t === 'done' || x.t === 'skip' || x.t === 'leave') || L[L.length - 1]); }
	await wait(1200);
});

try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['landscape', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(async () => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms)); P.newRun(''); for (let i = 0; i < 100 && !(P.view() && P.view().phase === 'starter'); i++) await wait(50); P.act({ t: 'pick', i: 0 }); });
		await waitFor(() => page.evaluate(() => !!document.querySelector('canvas.ps-mapscene')), 8000);
		await sleep(700);
		const a = await look(page);
		A(a && a.scene.lit === 0 && a.roads.length > 20 && a.roads.every((r) => r.gold === 0), `[${name}] before the first step no road is lit (${a && a.roads.length} roads, none gold)`, a && [a.scene.lit, a.roads.filter((r) => r.gold).length]);
		let b = null;
		for (let i = 0; i < 2; i++) {
			await step(page);
			await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-node.here')), 6000);
			await sleep(400);
			b = await look(page);
			const mine = b.roads.filter((r) => r.mine), rest = b.roads.filter((r) => !r.mine);
			A(mine.length >= 1 && mine.length === b.next.length && b.scene.lit === mine.length && b.can >= mine.length, `[${name}] stop ${i + 1}: one lit road for each stop you can walk to (${mine.length})`, { next: b.next, lit: b.scene.lit, mine: mine.length });
			A(mine.every((r) => r.gold >= 3), `[${name}] stop ${i + 1}: each is painted gold along its length`, mine.map((r) => r.gold));
			A(rest.filter((r) => r.gold > 1).length === 0, `[${name}] stop ${i + 1}: and no other road is (${rest.length} others)`, rest.filter((r) => r.gold > 1).map((r) => [r.from, r.to, r.gold]));
		}
		if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `maproads_${name}.png`) });
		A(b.scene.walked === 1 && b.scene.painted <= 3, `[${name}] the road you walked keeps its own look, and the land is not painted again for the lit roads`, [b.scene.walked, b.scene.painted]);
		A(errors.length === 0, `[${name}] no errors on the page`, errors.slice(0, 3));
		await page.close();
	}
} finally {
	await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
