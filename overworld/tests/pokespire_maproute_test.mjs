// pokespire_maproute_test.mjs — CHOOSING A ROUTE (Plans/POKESPIRE_MAP_PLAN.md, stage 5; owner, 2026-12-16).
// Nothing helped in choosing a road: what a stop leads to, how many Centers or Marts lie on a way. Now, for the stop
// that is pointed at:
//   - every road of every way from where you stand to it, and on from it to the end of the map, is lit pale blue
//     (the gold roads you can take now stay gold, over it); it is drawn at once and the land is not painted again;
//   - its card counts what such a way passes: the fewest and the most Pokemon Centers, Poke Marts, Ace Trainers and
//     Treasures (the stop itself counted, the stop you stand at not);
//   - a stop no road leads to from where you stand says so, and lights nothing;
//   - when the card leaves, so does the route.
// The count and the roads are checked against every way through the stop, walked one by one, for EVERY stop of the map.
// On a desktop, a phone upright and a phone on its side. View only.
//
//   node overworld/tests/pokespire_maproute_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { roadRects, ROUTE, ROUTE_EDGE, LIT } from '../../pokespire/js/mapscene.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8713;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(40); } return false; }

{
	const rs = roadRects({ x: 4, y: 30 }, { x: 20, y: 6 }, 'route', 1);
	A(rs.some((r) => r[4] === ROUTE) && rs.some((r) => r[4] === ROUTE_EDGE) && !rs.some((r) => r[4] === LIT) && Math.max(...rs.map((r) => r[2])) === 5, 'a road of the route is pale blue with a dark edge, as wide as a plain road and narrower than a gold one');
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

/** Every stop of the map: what the page's rule says of the ways through it, against every such way walked one by one. */
const audit = (page) => page.evaluate(() => {
	const P = window.__pokespire, V = P.view(), rows = V.map, pos = V.pos, last = rows.length - 1;
	const at = (r, c) => rows[r].find((x) => x.c === c), KINDS = ['rest', 'shop', 'elite', 'treasure', 'event', 'grass', 'fight'];
	const start = pos ? [at(pos.r, pos.c)] : rows[0];
	const ways = [];   // (every way from the start to the last row, as its list of stops)
	const walk = (x, path) => { const p = path.concat([x]); if (x.r === last) { ways.push(p); return; } for (const c of x.next) walk(at(x.r + 1, c), p); };
	for (const s of start) walk(s, []);
	let bad = [], checked = 0, none = 0, with_ = 0;
	for (const row of rows) for (const nd of row) {
		if (nd.r < (pos ? pos.r + 1 : 0)) { if (P.routeThrough(nd) !== null) bad.push(['behind', nd.r, nd.c]); continue; }
		const through = ways.filter((w) => w.some((x) => x.r === nd.r && x.c === nd.c));
		const got = P.routeThrough(nd); checked++;
		if (!through.length) { none++; if (got !== null) bad.push(['no way but a route', nd.r, nd.c]); continue; }
		with_++;
		if (!got) { bad.push(['a way but no route', nd.r, nd.c]); continue; }
		const roads = new Set(); for (const w of through) for (let i = 0; i + 1 < w.length; i++) roads.add(w[i].r + ',' + w[i].c + '>' + w[i + 1].r + ',' + w[i + 1].c);
		const mine = new Set(got.roads.map(([a, b]) => a.r + ',' + a.c + '>' + b.r + ',' + b.c));
		if (mine.size !== got.roads.length || mine.size !== roads.size || [...roads].some((k) => !mine.has(k))) bad.push(['roads', nd.r, nd.c, mine.size, roads.size]);
		for (const k of KINDS) { const ns = through.map((w) => w.filter((x) => x.type === k && !(pos && x.r === pos.r && x.c === pos.c)).length), lo = Math.min(...ns), hi = Math.max(...ns); if (got.count[k][0] !== lo || got.count[k][1] !== hi) bad.push(['count', k, nd.r, nd.c, got.count[k], [lo, hi]]); }
	}
	return { ways: ways.length, checked, none, with: with_, bad: bad.slice(0, 6), nbad: bad.length };
});
const look = (page) => page.evaluate((ROUTE) => {
	const P = window.__pokespire, st = document.getElementById('stage'), sr = st.getBoundingClientRect(), V = P.view();
	const cv = document.querySelector('canvas.ps-mapscene'), map = document.querySelector('.ps-map'), g = cv.getContext('2d');
	const hex = (x, y) => { const d = g.getImageData(Math.round(x), Math.round(y), 1, 1).data; return '#' + [d[0], d[1], d[2]].map((n) => n.toString(16).padStart(2, '0')).join(''); };
	const px = (r, c) => { const b = map.querySelector(`.ps-node[data-r="${r}"][data-c="${c}"]`); return { x: (parseFloat(b.style.left) / 100) * cv.width, y: (parseFloat(b.style.top) / 100) * cv.height }; };
	const blue = (a, b) => { let n = 0; for (const t of [0.3, 0.36, 0.42, 0.5, 0.58]) { const x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t; for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (hex(x + dx, y + dy) === ROUTE) { n++; break; } } return n; };
	const roads = []; for (const row of V.map) for (const nd of row) for (const c of nd.next) roads.push({ k: nd.r + ',' + nd.c + '>' + (nd.r + 1) + ',' + c, mine: !!V.pos && nd.r === V.pos.r && nd.c === V.pos.c, blue: blue(px(nd.r, nd.c), px(nd.r + 1, c)) });
	const nodes = [...st.querySelectorAll('.ps-mapscroll .btn.ps-node')].map((b) => { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, e = y > sr.top && y < sr.bottom ? document.elementFromPoint(x, y) : null; return { row: +b.dataset.r, col: +b.dataset.c, x, y, can: b.classList.contains('can'), ahead: b.classList.contains('ahead'), hit: !!e && (e === b || b.contains(e)) }; });
	const land = (() => { const open = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && !!e.closest('.ps-mapscroll') && !e.closest('button'); }; for (let x = sr.left + sr.width * 0.12; x < sr.left + sr.width * 0.9; x += 6) for (let y = sr.top + sr.height * 0.2; y < sr.top + sr.height * 0.8; y += 6) if ([[0, 0], [18, 0], [-18, 0], [0, 18], [0, -18], [34, 0], [-34, 0], [0, 34], [0, -34], [25, 25], [-25, -25], [25, -25], [-25, 25]]   /* (a finger's tap near a stop is taken for the stop: the land must be well clear of every one) */.every(([dx, dy]) => open(x + dx, y + dy))) return { x, y }; return null; })();
	return { card: P.stopCard(), scene: P.mapScene(), roads, nodes, land, pos: V.pos, acts: P.record().acts.length };
}, ROUTE);
const routeOf = (page, n) => page.evaluate((n) => { const w = window.__pokespire.routeThrough({ r: n.row, c: n.col }); return w ? { keys: w.roads.map(([a, b]) => a.r + ',' + a.c + '>' + b.r + ',' + b.c), count: w.count } : null; }, n);
const step = (page) => page.evaluate(async () => {
	const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
	P.press(P.legal().filter((y) => y.t === 'go').sort((p, q) => p.c - q.c)[0]);
	let g = 0;
	while (P.run().phase !== 'map' && g++ < 3000) { const R = P.run(); if (R.phase === 'lost' || R.phase === 'won') break; if (R.phase === 'combat') for (const u of R.combat.units) { if (u.fainted) continue; if (u.side === 'foe') { u.hp = 1; u.block = 0; } else u.hp = u.maxHp; } const L = P.legal(); P.act(L.find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.tgt) || L.find((x) => x.t === 'fight' && x.a.t === 'play') || L.find((x) => x.t === 'done' || x.t === 'skip' || x.t === 'leave') || L[L.length - 1]); }
	await wait(1200);
});

try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['landscape', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const touch = name !== 'desktop';
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		const point = async (n) => { if (touch) await page.touchscreen.tap(n.x, n.y); else await page.mouse.move(n.x, n.y); await sleep(250); };
		const away = async (p) => { if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.move(p.x, p.y); await sleep(250); };
		await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(async () => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms)); P.newRun(''); for (let i = 0; i < 100 && !(P.view() && P.view().phase === 'starter'); i++) await wait(50); P.act({ t: 'pick', i: 0 }); });
		await waitFor(() => page.evaluate(() => !!document.querySelector('canvas.ps-mapscene')), 8000);
		await sleep(900);

		// ================================================= THE RULE, FOR EVERY STOP (before the first step, and two stops on)
		const au0 = await audit(page);
		A(au0.nbad === 0 && au0.with > 20 && au0.ways > 10, `[${name}] before the first step: for all ${au0.checked} stops, the roads and the counts are those of every way through the stop (${au0.ways} ways walked)`, au0);

		// ================================================= ON THE PAGE
		const a = await look(page);
		A(a.scene.route === 0 && a.roads.every((r) => r.blue === 0) && !a.card, `[${name}] with no stop pointed at, no route is drawn`, [a.scene.route, a.roads.filter((r) => r.blue).length]);
		const n1 = a.nodes.find((n) => n.ahead && n.hit && n.row >= 1) || a.nodes.find((n) => n.can && n.hit);
		const want = await routeOf(page, n1), painted0 = a.scene.painted;
		await point(n1);
		const b = await look(page);
		if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `maproute_${name}_1.png`) });
		A(want && b.card && b.card.r === n1.row && b.card.route === want.keys.length && b.scene.route === want.keys.length && want.keys.length >= 3, `[${name}] a stop pointed at: every road of the ways through it is given to the map (${want && want.keys.length} roads)`, [b.card && b.card.route, b.scene.route]);
		const on = b.roads.filter((r) => want.keys.includes(r.k) && !r.mine), off = b.roads.filter((r) => !want.keys.includes(r.k));
		A(on.length >= 3 && on.every((r) => r.blue >= 3), `[${name}] each is painted pale blue along its length`, on.filter((r) => r.blue < 3).map((r) => [r.k, r.blue]));
		A(off.filter((r) => r.blue > 1).length === 0 && off.length > 5, `[${name}] and no other road is (${off.length} others)`, off.filter((r) => r.blue > 1).map((r) => [r.k, r.blue]));
		A(b.scene.painted === painted0, `[${name}] the land is not painted again for it`, [painted0, b.scene.painted]);
		A(['rest', 'shop', 'elite', 'treasure'].every((k) => b.card.way[k] && b.card.way[k][0] === want.count[k][0] && b.card.way[k][1] === want.count[k][1]) && /Through here to the Gym|On the way there/.test(b.card.text), `[${name}] its card counts the Centers, Marts, Ace Trainers and Treasures such a way passes: ${JSON.stringify(b.card.way)}`, [b.card.way, want.count]);
		A(b.acts === a.acts, `[${name}] and nothing was played`);
		await away(a.land);
		const c = await look(page);
		A(!c.card && c.scene.route === 0 && c.roads.every((r) => r.blue === 0), `[${name}] when the card leaves, so does the route`, [c.card, c.scene.route]);

		// ---- two stops on: the rule again, a stop no road leads to, and gold over blue
		await step(page); await step(page);
		await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-mapscroll .ps-node.here')), 6000);
		await sleep(700);
		const au1 = await audit(page);
		A(au1.nbad === 0 && au1.with >= 5, `[${name}] two stops on: the same for all ${au1.checked} stops ahead (${au1.none} of them no road leads to)`, au1);
		const d = await look(page);
		const cut = [];
		for (const n of d.nodes.filter((x) => x.ahead && x.hit)) if (!(await routeOf(page, n))) { cut.push(n); break; }
		if (cut.length) {
			await point(cut[0]);
			const e = await look(page);
			A(e.card && e.card.r === cut[0].row && /No road leads here/.test(e.card.text) && e.card.route === 0 && e.scene.route === 0 && !e.card.way.rest, `[${name}] a stop no road leads to from where you stand says so and lights nothing`, e.card);
			await away(d.land);
		} else A(true, `[${name}] (every stop on the screen can still be reached here)`);
		const f0 = (await look(page)).nodes.find((n) => n.can && n.hit);
		await point(f0);
		const f = await look(page), wantF = await routeOf(page, f0);
		const mine = f.roads.filter((r) => r.mine);
		A(f.card && f.card.go && f.scene.route === wantF.keys.length && f.scene.lit === mine.length && mine.every((r) => r.blue === 0), `[${name}] on a stop you can go to, the roads from where you stand stay gold over the blue`, [f.scene.route, f.scene.lit, mine.map((r) => r.blue)]);
		A(f.acts === d.acts, `[${name}] and pointing at it did not go`);
		A(errors.length === 0, `[${name}] no errors on the page`, errors.slice(0, 3));
		await page.close();
	}
} finally {
	await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
