// Pokespire, P8: THE MAP FILLS ITS SCREEN (Plans/POKESPIRE_POLISH_PLAN.md; owner, 2026-12-14: "Start building P8").
// The map was a box in the middle of its screen with a panel beside it. Now:
//   - its land runs to the edges of the stage, and no second land is drawn behind it;
//   - the top bar, the place's plates, the key and the log float on it, and every node stands clear of all of them,
//     where a press reaches it;
//   - the plates fold away (the place's name and the button stay), the nodes take the room they leave, the roads and
//     landmarks move with them (painted once, not on every frame), and the choice is kept;
//   - a node pressed is still a road taken.
// REGRESSION (from P3): a rule written for a place's canvas also caught the stop's NAME in the map's panel (both were
//   .ps-place), lifted it out of the panel and laid it over the whole stage behind everything. The name is in its plate.
// View only.
//
//   node overworld/tests/pokespire_fullmap_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8693;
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
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.evaluateOnNewDocument(() => { try { if (localStorage.getItem('pokespire_mapfold') == null) localStorage.setItem('pokespire_mapfold', '0'); } catch { /* none */ } });   // (map plan, stage 6: an upright phone begins with the plates folded; this suite reads them open)
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `p8_${name}_${n}.png`) }); };
		const toMap = async () => {
			await page.goto(`http://localhost:${PORT}/pokespire/?seed=p8`, { waitUntil: 'domcontentloaded' });
			await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
			await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
			await page.evaluate(() => window.__pokespire.newRun('kanto'));
			await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
			await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
			const ok = await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map' && !!document.querySelector('.ps-map canvas.ps-mapscene')), 8000);
			await sleep(900);   // (the wipe is over)
			return ok;
		};
		A(await toMap(), `[${name}] the map is shown`);
		/** The map's screen, measured: the map, what floats on it, and each node (where it is, and what a press at its middle reaches). */
		const look = () => page.evaluate(() => { const st = document.getElementById('stage'), sr = st.getBoundingClientRect(), k = sr.width / st.offsetWidth, map = st.querySelector('.ps-map'), sc = st.querySelector('.ps-mapscroll'), ms = getComputedStyle(sc), mr = sc.getBoundingClientRect(), cv = map.querySelector('canvas.ps-mapscene'); const rect = (sel) => { const e = st.querySelector(sel); if (!e || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }; const side = st.querySelector('.ps-mapside'), place = side.querySelector('.ps-place'), pr = place.getBoundingClientRect(), sd = side.getBoundingClientRect(), fb = side.querySelector('.b-fold'); const nodes = [...map.querySelectorAll('.btn.ps-node')].map((b) => { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, e = document.elementFromPoint(x, y); return { r: +b.dataset.r, c: +b.dataset.c, x, y, l: r.left, t: r.top, rt: r.right, b: r.bottom, can: b.classList.contains('can'), hit: !!e && (e === b || b.contains(e)), under: e && !(e === b || b.contains(e)) ? (e.className && e.className.baseVal != null ? e.className.baseVal : e.className) : '' }; }); const P = window.__pokespire; return { k, sr: { l: sr.left, t: sr.top, r: sr.right, b: sr.bottom }, map: { pos: ms.position, border: ms.borderTopWidth, l: mr.left, t: mr.top, r: mr.right, b: mr.bottom, box: map.dataset.box, rows: +map.dataset.rows }, cv: cv && [cv.width, cv.height, cv.offsetWidth, cv.offsetHeight], sw: st.clientWidth, sh: st.clientHeight, bg: !!st.querySelector('canvas.ps-stagebg'), hud: rect('.ps-hud'), log: rect('.ps-log'), legend: rect('.ps-legend'), side: { l: sd.left, t: sd.top, r: sd.right, b: sd.bottom, folded: side.classList.contains('folded'), body: !!side.querySelector('.ps-sidebody'), story: !!side.querySelector('.ps-story'), region: !!side.querySelector('.ps-regionmap'), boss: !!side.querySelector('.ps-boss') }, place: { text: place.textContent, pos: getComputedStyle(place).position, z: getComputedStyle(place).zIndex, in: pr.left >= sd.left && pr.right <= sd.right && pr.top >= sd.top && pr.bottom <= sd.bottom, h: pr.height / k, w: pr.width / k }, fold: fb && { text: fb.textContent, exp: fb.getAttribute('aria-expanded'), x: fb.getBoundingClientRect().left + fb.getBoundingClientRect().width / 2, y: fb.getBoundingClientRect().top + fb.getBoundingClientRect().height / 2 }, nodes, ms: P.mapScene(), folded: P.mapFold(), walker: rect('.ps-walker') }; });
		const press = async (x, y) => { if (name === 'desktop') await page.mouse.click(x, y); else await page.touchscreen.tap(x, y); await sleep(450); };
		const over = (a, b) => !!a && !!b && a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;
		const nodeBox = (n) => ({ l: n.l, t: n.t, r: n.rt, b: n.b });
		const clear = (L) => L.nodes.some((n) => n.can) && L.nodes.filter((n) => n.can).every((n) => n.hit && !over(nodeBox(n), L.hud) && !over(nodeBox(n), L.log) && !over(nodeBox(n), L.legend) && !over(nodeBox(n), L.side) && n.l >= L.sr.l && n.rt <= L.sr.r);

		// ---- the land runs to the edges
		const open = await look();
		A(open.map.pos === 'absolute' && open.map.border === '0px' && Math.abs(open.map.l - open.sr.l) < 1.5 && Math.abs(open.map.t - open.sr.t) < 1.5 && Math.abs(open.map.r - open.sr.r) < 1.5 && Math.abs(open.map.b - open.sr.b) < 1.5, `[${name}] the map has no box: it is the whole stage, edge to edge`, open.map);
		A(open.cv && Math.abs(open.cv[0] - open.sw / 2) <= 1 && Math.abs(open.cv[1] - open.cv[3] / 2) <= 1 && open.cv[2] === open.sw && open.cv[3] >= open.sh && !open.bg && open.ms.lands.join() === 'forest,meadow', `[${name}] its land is painted over the whole stage and as far as the map scrolls (${open.cv && open.cv.slice(0, 2)}), and no second land is drawn behind it`, { cv: open.cv, bg: open.bg });

		// ---- what floats on it, and the nodes clear of all of it
		A(!!open.hud && !open.log && !!open.legend && !open.folded && open.side.body && open.side.story && open.side.region && open.side.boss && open.fold && open.fold.text === 'Hide' && open.fold.exp === 'true', `[${name}] the top bar, the key and the place's plates (the chapter, the region's map, who waits ahead) float on it, with a Hide button (polish 3, stage 5: the log is a Log button, its strip hidden)`, open.side);
		A(open.nodes.length > 20 && clear(open), `[${name}] of the ${open.nodes.length} nodes, every one you can go to stands clear of the top bar, the plates, the key and the log, where a press reaches it`, open.nodes.filter((n) => n.can && !n.hit).map((n) => [n.r, n.c, n.under]));
		A(!over(open.side, open.hud) && !over(open.side, open.log) && !over(open.side, open.legend) && open.side.l >= open.sr.l && open.side.r <= open.sr.r + 1 && open.side.b <= open.sr.b, `[${name}] and the plates are inside the screen, over none of the others`, open.side);
		// (REGRESSION: the stop's name is IN its plate, not laid over the whole stage behind everything)
		A(open.place.text.length > 2 && open.place.in && open.place.pos === 'static' && open.place.h < 80 && open.place.w < 320 && open.place.z !== '-1', `[${name}] the stop's name ("${open.place.text}") is in its plate`, open.place);
		await shot('1_open');

		// ---- the plates fold away, and the nodes take the room
		const p0 = open.ms.painted;
		await press(open.fold.x, open.fold.y);
		const shut = await look();
		A(shut.folded && shut.side.folded && !shut.side.body && !shut.side.story && !shut.side.region && !shut.side.boss && shut.fold.text === 'Show' && shut.fold.exp === 'false' && shut.place.text === open.place.text && shut.place.in, `[${name}] a real ${name === 'desktop' ? 'click' : 'tap'} on Hide folds the plates away: the place's name and a Show button stay`, shut.side);
		const span = (L) => ({ w: Math.max(...L.nodes.map((n) => n.x)) - Math.min(...L.nodes.map((n) => n.x)), h: Math.max(...L.nodes.map((n) => n.y)) - Math.min(...L.nodes.map((n) => n.y)) });
		const s0 = span(open), s1 = span(shut);
		A((name === 'desktop' ? s1.w > s0.w * 1.2 && Math.abs(s1.h - s0.h) < 8 : shut.map.rows > open.map.rows && Math.abs(s1.w - s0.w) < 8) && shut.map.box !== open.map.box, `[${name}] the nodes take the room: the map ${name === 'desktop' ? 'is wider' : 'shows more rows'} (${name === 'desktop' ? Math.round(s0.w) : open.map.rows} to ${name === 'desktop' ? Math.round(s1.w) : shut.map.rows})`, [s0, s1]);
		A(clear(shut) && shut.nodes.length === open.nodes.length, `[${name}] and every node you can go to is still clear of everything that floats`, shut.nodes.filter((n) => n.can && !n.hit).map((n) => [n.r, n.c, n.under]));
		A(shut.ms.painted === p0 + 1 && shut.ms.roads === open.ms.roads && shut.ms.nodes === open.ms.nodes, `[${name}] the roads and the landmarks moved with the nodes: the land was painted once more, not left where it was`, [p0, shut.ms.painted]);
		await page.evaluate(() => window.__pokespire.redraw()); await sleep(300);
		A((await page.evaluate(() => window.__pokespire.mapScene().painted)) === p0 + 1, `[${name}] and it is not painted again while nothing moves`);
		await shot('2_folded');

		// ---- the choice is kept
		A(await page.evaluate(() => { try { return localStorage.getItem('pokespire_mapfold') === '1'; } catch { return false; } }) && await toMap(), `[${name}] the choice is kept on the device`);
		const kept = await look();
		A(kept.folded && kept.side.folded && !kept.side.body, `[${name}] and the next map opens with its plates folded`, kept.side);
		await press(kept.fold.x, kept.fold.y);
		const again = await look();
		A(!again.folded && again.side.body && again.side.boss && again.fold.text === 'Hide' && again.map.box === open.map.box && clear(again), `[${name}] Show brings them back, and the nodes stand clear of them again`, again.side);

		// ---- a node pressed is still a road taken
		const go = again.nodes.find((n) => n.can);
		const b0 = await page.evaluate(() => window.__pokespire.record().acts.length);
		await press(go.x, go.y);
		if (name !== 'desktop') { await sleep(250); await press(go.x, go.y); }   // (map plan, stage 4: a finger's first tap shows the stop, its second goes)
		A(await waitFor(() => page.evaluate((b) => window.__pokespire.record().acts.length > b && window.__pokespire.view().phase !== 'map' || window.__pokespire.view().pos != null, b0), 5000), `[${name}] a real press on a node you can go to takes that road`, go);
		A(await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(), st = document.getElementById('stage'); return st.dataset.phase === v.phase && (v.phase !== 'combat' || !st.querySelector('.ps-map')); }), 5000), `[${name}] and the map leaves with its screen`);
		await page.evaluate(() => { try { localStorage.removeItem('pokespire_mapfold'); } catch { /* ignore */ } });
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
