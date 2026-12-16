// pokespire_maptidy_test.mjs — TIDY (Plans/POKESPIRE_MAP_PLAN.md, stage 6; owner, 2026-12-16).
//   - On an upright phone the place's plates lay over half the map. With no choice made they begin folded there (a
//     desktop and a phone on its side begin with them shown); a choice made by hand is kept, as before.
//   - The key was a line of small text. Each kind is a button now (big enough for a finger on a phone, and the key
//     still fits its screen): pressed, every stop of that kind is pointed out on the map and on the strip, the others
//     go quiet, and a line says what the kind gives, how many there are and how many are still ahead. Pressed again,
//     or another kind, lets it go. It stays while the screen is drawn again.
//   - Before the first step your Pokemon waited ON the first row's stops; it waits clear of them.
//   - The Gym has a row of its own (no stop under its tile).
// On a desktop, a phone upright and a phone on its side. View only.
//
//   node overworld/tests/pokespire_maptidy_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8715;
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
	const P = window.__pokespire, st = document.getElementById('stage'), sr = st.getBoundingClientRect(), V = P.view();
	const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
	const over = (a, b) => a.l < b.r - 1 && a.r > b.l + 1 && a.t < b.b - 1 && a.b > b.t + 1;
	const nodes = [...st.querySelectorAll('.ps-mapscroll .btn.ps-node')].map((b) => ({ row: +b.dataset.r, col: +b.dataset.c, box: box(b), type: [...b.classList].find((k) => k.startsWith('t-')).slice(2), kind: b.classList.contains('kind'), can: b.classList.contains('can'), opacity: +getComputedStyle(b).opacity, outline: getComputedStyle(b).outlineStyle }));
	const lg = st.querySelector('.ps-legend'), keys = [...st.querySelectorAll('.ps-legend .ps-lg')].map((b) => { const r = b.getBoundingClientRect(); return { kind: b.dataset.kind, text: b.textContent.trim(), w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2, on: b.classList.contains('on'), pressed: b.getAttribute('aria-pressed'), in: r.left >= sr.left - 1 && r.right <= sr.right + 1 && r.top >= sr.top && r.bottom <= sr.bottom + 1, icon: !!b.querySelector('.ps-nicon') }; });
	const side = st.querySelector('.ps-mapside'), W = box(st.querySelector('.ps-walker')), note = st.querySelector('.ps-kindnote');
	const count = {}; for (const row of V.map) for (const nd of row) count[nd.type] = (count[nd.type] || 0) + 1;
	const ahead = {}; for (const row of V.map) for (const nd of row) if (nd.r >= (V.pos ? V.pos.r + 1 : 0)) ahead[nd.type] = (ahead[nd.type] || 0) + 1;
	return { folded: P.mapFold(), side: side && { folded: side.classList.contains('folded'), body: !!side.querySelector('.ps-sidebody') }, stored: localStorage.getItem('pokespire_mapfold'), rows: P.mapView().rows, nodes, keys, fits: lg.scrollWidth <= lg.clientWidth + 1, kind: P.mapKind(), note: note && !note.hidden ? box(note) : null, sr: box(st),
		walkerOn: W ? nodes.filter((n) => over(W, n.box)).length : -1, walker: W, count, ahead, dots: document.querySelectorAll('.ps-minidot.kind').length, map: document.querySelector('.ps-map').dataset.kind || null,
		gymClear: (() => { const g = nodes.find((n) => n.type === 'gym'); return !!g && !nodes.some((n) => n !== g && over(g.box, n.box)); })() };
});
const open = async (page, name) => {
	await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
	await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
	await page.evaluate(async () => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms)); P.newRun(''); for (let i = 0; i < 100 && !(P.view() && P.view().phase === 'starter'); i++) await wait(50); P.act({ t: 'pick', i: 0 }); });
	const ok = await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-mapscroll .ps-node')), 8000);
	await sleep(800);
	return ok;
};

try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['landscape', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const touch = name !== 'desktop';
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		const press = async (p) => { if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); await sleep(250); };
		A(await open(page, name), `[${name}] the map is shown`);
		const a = await look(page);
		if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `maptidy_${name}_1.png`) });

		// ================================================= THE PLATES
		if (name === 'portrait') {
			A(a.stored == null && a.folded && a.side.folded && !a.side.body, `[${name}] with no choice made, an upright phone begins with the plates folded`, [a.stored, a.folded, a.side]);
			A(a.rows >= 5, `[${name}] and ${a.rows} rows of the map are in sight`, a.rows);
			await page.evaluate(() => document.querySelector('.b-fold').click()); await sleep(400);
			const s1 = await look(page);
			A(!s1.folded && s1.side.body && s1.stored === '0' && s1.rows < a.rows, `[${name}] Show brings them out (fewer rows: ${s1.rows}), and the choice is kept`, [s1.folded, s1.stored, s1.rows]);
			A(await open(page, name), `[${name}] (the page is opened again)`);
			const s2 = await look(page);
			A(!s2.folded && s2.side.body, `[${name}] a choice made by hand is kept: the plates are still out`, [s2.folded, s2.stored]);
			await page.evaluate(() => document.querySelector('.b-fold').click()); await sleep(400);
		} else {
			A(a.stored == null && !a.folded && a.side.body, `[${name}] with no choice made, the plates are shown here`, [a.stored, a.folded]);
		}

		// ================================================= THE KEY
		const b = await look(page);
		A(b.keys.length >= 6 && b.keys.every((k) => k.icon && k.text.length > 2 && k.in && k.pressed === 'false') && b.fits, `[${name}] the key is ${b.keys.length} buttons, each an icon and its name, whole on the screen`, b.keys.filter((k) => !k.in).map((k) => k.kind));
		if (touch) A(b.keys.every((k) => k.h >= (name === 'portrait' ? 40 : 30) && k.w >= 40), `[${name}] each is ${Math.round(b.keys[0].h)} px tall under a finger`, b.keys.map((k) => [Math.round(k.w), Math.round(k.h)]));
		A(!b.kind && !b.note && !b.map && b.nodes.every((n) => !n.kind), `[${name}] nothing is pointed out at first`, b.kind);
		const k1 = b.keys.find((k) => k.kind === 'rest') || b.keys[0];
		await press(k1);
		const c = await look(page);
		if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `maptidy_${name}_2_kind.png`) });
		const mine = c.nodes.filter((n) => n.type === k1.kind), rest = c.nodes.filter((n) => n.type !== k1.kind && !n.can);
		A(c.kind && c.kind.kind === k1.kind && c.kind.all === c.count[k1.kind] && c.kind.ahead === c.ahead[k1.kind] && c.kind.text.includes(k1.text) && c.kind.text.includes(c.count[k1.kind] + ' on this map'), `[${name}] a real ${touch ? 'tap' : 'click'} on "${k1.text}": a line says what it gives, ${c.count[k1.kind]} on this map, ${c.ahead[k1.kind]} still ahead`, c.kind);
		A(mine.length === c.count[k1.kind] && mine.every((n) => n.kind && n.outline === 'solid' && n.opacity === 1) && c.nodes.filter((n) => n.kind).length === mine.length, `[${name}] every one of them is outlined on the map, and nothing else`, [mine.length, c.nodes.filter((n) => n.kind).length]);
		A(rest.length > 10 && rest.every((n) => n.opacity < 0.5) && c.nodes.filter((n) => n.can).every((n) => n.opacity === 1), `[${name}] the other stops go quiet (the ones you can go to stay bright)`, rest.filter((n) => n.opacity >= 0.5).length);
		A(c.dots === mine.length && c.map === k1.kind, `[${name}] and they are marked on the strip, the whole map long (${c.dots})`, c.dots);
		A(c.keys.find((k) => k.kind === k1.kind).on && c.keys.find((k) => k.kind === k1.kind).pressed === 'true' && c.note && c.note.l >= c.sr.l - 1 && c.note.r <= c.sr.r + 1, `[${name}] its button is held down, and the line is whole on the screen`, c.note);
		await page.evaluate(() => window.__pokespire.refresh()); await sleep(300);
		const d = await look(page);
		A(d.kind && d.kind.kind === k1.kind && d.nodes.filter((n) => n.kind).length === mine.length, `[${name}] it stays when the screen is drawn again`, d.kind);
		const k2 = d.keys.find((k) => k.kind === 'fight');
		await press(k2);
		const e = await look(page);
		A(e.kind && e.kind.kind === 'fight' && e.nodes.filter((n) => n.kind).every((n) => n.type === 'fight') && e.keys.filter((k) => k.on).length === 1, `[${name}] another kind pressed takes its place`, e.kind);
		await press(e.keys.find((k) => k.kind === 'fight'));
		const f = await look(page);
		A(!f.kind && !f.note && !f.map && f.nodes.every((n) => !n.kind) && f.dots === 0 && f.keys.every((k) => !k.on), `[${name}] pressed again, it is let go`, f.kind);

		// ================================================= YOUR POKEMON BEFORE THE FIRST STEP; THE GYM'S ROW
		A(f.walker && f.walkerOn === 0 && f.walker.b <= f.sr.b && f.walker.t >= f.sr.t, `[${name}] before the first step your Pokemon waits clear of every stop, on the screen`, [f.walkerOn, f.walker]);
		A(f.gymClear, `[${name}] the Gym has a row of its own: no stop under its tile`);
		A(errors.length === 0, `[${name}] no errors on the page`, errors.slice(0, 3));
		await page.close();
	}
} finally {
	await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
