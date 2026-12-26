// Pokespire, P4: A TITLE SCREEN (Plans/POKESPIRE_POLISH_PLAN.md; owner, 2026-12-14: "Start building P4"). The first
// screen was a line of text and a stack of buttons on a flat colour. Now:
//   - a pixel land lies behind it at full strength, a different one each visit (out of doors), and it drifts;
//   - the name is drawn in pixel lettering of its own (pokespire/js/titleart.js): nine letters stepping up to the
//     middle, with a shine that crosses and then rests; its words stay in the page for a reader;
//   - the buttons are a column of pixel plates, with a marker beside the one pointed at;
//   - everything still fits the screen, the campaigns' list too, and every button still does what it did;
//   - the Still setting holds the shine.
// View only.
//
//   node overworld/tests/pokespire_title_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8688;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

// ---- the lettering itself (no page)
{
	const T = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/titleart.js')).href);
	const letters = [...new Set(T.TITLE)];
	A(T.TITLE === 'POKESPIRE' && letters.every((l) => T.GLYPHS[l] && T.GLYPHS[l].length === 9 && T.GLYPHS[l].every((r) => r.length === T.GLYPHS[l][0].length && /^[#.]+$/.test(r))), 'every letter of the name is cut on its own grid, 9 rows tall');
	const g = T.titleGrid();
	const topOf = (i) => Math.min(...g.cells.filter((c) => c.i === i).map((c) => c.y));
	A(g.w === 82 && g.h === 19 && g.cells.every((c) => c.x >= 2 && c.x < g.w - 2 && c.y >= 2 && c.y < g.h - 4), 'the name is 82 by 19 pixels, with room round it for its edge and its shadow', [g.w, g.h]);
	A(topOf(4) < topOf(3) && topOf(3) < topOf(2) && topOf(2) < topOf(1) && topOf(1) < topOf(0) && topOf(8) === topOf(0) && topOf(5) === topOf(3), 'its letters step up to the middle one: a spire', [0, 1, 2, 3, 4, 5, 6, 7, 8].map(topOf));
	const fake = () => { const ops = []; return { ops, clearRect() {}, fillRect(x, y, w, h) { ops.push([this.fillStyle, x, y, w, h]); }, fillStyle: '' }; };
	const rest = fake(), lit = fake();
	const r0 = T.paintTitle(rest, -1), r1 = T.paintTitle(lit, Math.floor(T.SHINE.cross / 2));
	A(r0.lit === 0 && r0.shine === null && r1.lit > 4 && lit.ops.length === rest.ops.length + r1.lit && rest.ops.every((o, i) => o.join() === lit.ops[i].join()), 'at rest no pixel is lit; mid-pass the shine lights some, on top of the same drawing', { rest: r0, lit: r1 });
	const xs = []; for (let f = 0; f < T.SHINE.loop; f++) xs.push(T.shineAt(f, g.w));
	const pass1 = xs.slice(0, T.SHINE.cross);
	A(pass1.every((x, i) => x !== null && (i === 0 || x > pass1[i - 1])) && pass1[0] < 0 && pass1[pass1.length - 1] > g.w && xs.slice(T.SHINE.cross).every((x) => x === null) && T.SHINE.loop > T.SHINE.cross * 3 && T.shineAt(T.SHINE.loop, g.w) === pass1[0], 'the shine crosses from off the left to off the right, rests for longer than it took, and comes again', pass1);
	const again = fake(); T.paintTitle(again, -1);
	A(again.ops.map(String).join('|') === rest.ops.map(String).join('|'), 'the same drawing every time (nothing random in it)');
}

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
	const OUT = ['meadow', 'forest', 'coast', 'mountain', 'desert', 'autumn', 'rainforest', 'tropical', 'marsh', 'snow', 'lake', 'volcano'];
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `p4_${name}_${n}.png`) }); };
		const open = async (q) => { await page.goto(`http://localhost:${PORT}/pokespire/${q}`, { waitUntil: 'domcontentloaded' }); return waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready && document.querySelector('.ps-menu') && window.__pokespire.backdrop().land)), 20000); };

		// ---- a different land each visit, out of doors
		const seen = [];
		for (let i = 0; i < 4; i++) { await open('?seed=p4'); seen.push(await page.evaluate(() => { const t = window.__pokespire.title(); return [t.land, t.hour, window.__pokespire.backdrop().land]; })); }
		A(seen.every(([l, hr, b]) => OUT.includes(l) && b === l && ['day', 'dusk', 'night', 'dawn'].includes(hr)) && (name !== 'desktop' || new Set(seen.map((s) => s[0])).size > 1), `[${name}] each visit shows an outdoor land of its own, and the land painted is the one chosen`, seen);

		A(await open('?seed=p4&titleland=forest:dusk'), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await sleep(300);
		// ---- the land behind, at full strength
		const bg = await page.evaluate(() => { const s = document.getElementById('stage'), c = document.querySelector('canvas.ps-stagebg'), st = c && getComputedStyle(c), t = window.__pokespire.title(), b = window.__pokespire.backdrop(); return { phase: s.dataset.phase, land: t.land, hour: t.hour, painted: b.land, opacity: st && st.opacity, w: c && c.offsetWidth, h: c && c.offsetHeight, sw: s.clientWidth, sh: s.clientHeight, rects: b.rects }; });
		A(bg.phase === 'menu' && bg.land === 'forest' && bg.hour === 'dusk' && bg.painted === 'forest' && bg.opacity === '1' && bg.w === bg.sw && bg.h === bg.sh && bg.rects > 50, `[${name}] the land asked for (a forest at dusk) lies behind the whole screen at full strength`, bg);

		// ---- the name, drawn
		const ttl = await page.evaluate(() => { const t = document.querySelector('.ps-title'), c = t.querySelector('canvas'), st = getComputedStyle(c), g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let gold = 0, edge = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] === 255 && d[i] > 200 && d[i + 1] > 100 && d[i + 2] < 210) gold++; else if (d[i + 3] === 255 && d[i] < 60) edge++; } const r = c.getBoundingClientRect(), sr = document.getElementById('stage').getBoundingClientRect(); return { text: t.textContent, label: t.getAttribute('aria-label'), role: t.getAttribute('role'), hidden: c.getAttribute('aria-hidden'), cw: c.width, ch: c.height, px: st.imageRendering, k: c.offsetWidth / c.width, kh: c.offsetHeight / c.height, gold, edge, inside: r.left >= sr.left - 1 && r.right <= sr.right + 1, font: getComputedStyle(t).fontSize }; });
		A(ttl.cw === 82 && ttl.ch === 19 && ttl.px === 'pixelated' && Number.isInteger(ttl.k) && ttl.k === ttl.kh && ttl.k >= 8 && ttl.gold > 200 && ttl.edge > 150 && ttl.inside, `[${name}] the name is drawn: 82 by 19 pixels of gold on a dark edge, shown sharp at a whole ${ttl.k} for 1, inside the screen`, ttl);
		A(ttl.text === 'Pokespire' && ttl.label === 'Pokespire' && ttl.role === 'img' && ttl.hidden === 'true', `[${name}] and its words are still in the page for a reader`, ttl);

		// ---- its shine crosses, then rests
		let litSeen = 0, restSeen = 0; const t0 = Date.now();
		while (Date.now() - t0 < 9000 && !(litSeen && restSeen > 2)) { const a = await page.evaluate(() => window.__pokespire.title().art); if (a.lit > 0) litSeen++; else if (litSeen) restSeen++; await sleep(70); }
		const ticks1 = await page.evaluate(() => window.__pokespire.title().art.ticks);
		A(litSeen > 0 && restSeen > 2 && ticks1 > 5, `[${name}] a shine crosses the name, and then it rests`, { litSeen, restSeen, ticks1 });
		const asleep = [await page.evaluate(() => window.__pokespire.title().art)]; await sleep(500); asleep.push(await page.evaluate(() => window.__pokespire.title().art));
		A(asleep[0].lit > 0 || asleep[1].lit > 0 || asleep[1].ticks === asleep[0].ticks, `[${name}] while it rests nothing is painted (it sleeps)`, asleep);

		// ---- the buttons: a column of pixel plates, a marker beside the one pointed at
		const plates = await page.evaluate(() => { const sr = document.getElementById('stage').getBoundingClientRect(); const bs = [...document.querySelectorAll('.ps-menu .ps-mlist .btn')].map((b) => { const r = b.getBoundingClientRect(), st = getComputedStyle(b); return { cls: b.className, l: Math.round(r.left), r: Math.round(r.right), t: r.top, b: r.bottom, radius: st.borderTopLeftRadius, shadow: st.boxShadow, mark: getComputedStyle(b, '::before').opacity }; }); const last = [...document.querySelector('.ps-menu').children].pop().getBoundingClientRect(), first = document.querySelector('.ps-title').getBoundingClientRect(); return { bs, fits: first.top >= sr.top - 1 && last.bottom <= sr.bottom + 1, k: sr.width / document.getElementById('stage').offsetWidth }; });
		// (polish 3, stage 5: Sound, Volume and Graphics are one Options plate now: New run, Story campaigns, Options)
		A(plates.bs.length >= 3 && plates.bs.some((b) => /b-options/.test(b.cls)) && plates.bs.every((b, i) => b.radius === '0px' && /rgb\(16, 19, 27\) 0px 0px 0px 4px/.test(b.shadow) && b.mark === '0' && b.l === plates.bs[0].l && b.r === plates.bs[0].r && (i === 0 || b.t - plates.bs[i - 1].b >= 14 * plates.k)), `[${name}] the buttons are one column of pixel plates: square, a hard dark edge, clear of each other, no marker until pointed at`, plates.bs.map((b) => [b.l, b.r, Math.round(b.t), Math.round(b.b)]));
		A(plates.fits, `[${name}] the whole menu fits the screen`);
		if (name === 'desktop') {
			const at = await page.evaluate(() => { const r = document.querySelector('.b-new').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
			await page.mouse.move(at.x, at.y); await sleep(200);
			const hov = await page.evaluate(() => { const b = document.querySelector('.b-new'), m = getComputedStyle(b, '::before'); return { shadow: getComputedStyle(b).boxShadow, mark: m.opacity, anim: m.animationName, left: m.left }; });
			A(/rgb\(255, 246, 200\) 0px 0px 0px 4px/.test(hov.shadow) && hov.mark === '1' && hov.anim === 'p4-hop' && parseFloat(hov.left) < 0, `[${name}] pointed at, a plate's edge turns pale and a marker hops beside it`, hov);
			await page.mouse.move(4, 4);
		}
		await shot('1_title');

		// ---- Still: the shine is held
		await page.evaluate(() => window.__pokespire.setQuality('still')); await sleep(400);
		const s1 = await page.evaluate(() => window.__pokespire.title().art); await sleep(900); const s2 = await page.evaluate(() => window.__pokespire.title().art);
		A(s2.still && s2.lit === 0 && s2.ticks === s1.ticks && s2.frame === s1.frame, `[${name}] on the Still setting the shine is held: the name stands at rest`, [s1, s2]);
		await page.evaluate(() => window.__pokespire.setQuality('full')); await sleep(200);

		// ---- the campaigns' list: a smaller name, every campaign and Back on the screen
		await page.evaluate(() => document.querySelector('.b-campaigns').click()); await sleep(300);
		const camps = await page.evaluate(() => { const sr = document.getElementById('stage').getBoundingClientRect(), bs = [...document.querySelectorAll('.ps-menu .ps-mlist .btn')].map((b) => b.getBoundingClientRect()), c = document.querySelector('.ps-title canvas'); return { n: bs.length, sub: document.querySelector('.ps-menu').classList.contains('sub'), k: c.offsetWidth / c.width, top: document.querySelector('.ps-title').getBoundingClientRect().top >= sr.top - 1, bottom: Math.max(...bs.map((r) => r.bottom), [...document.querySelector('.ps-menu').children].pop().getBoundingClientRect().bottom) <= sr.bottom + 1, sides: bs.every((r) => r.left >= sr.left - 1 && r.right <= sr.right + 1), apart: bs.every((r, i) => bs.every((q, j) => j >= i || r.top >= q.bottom + 4 || r.left >= q.right + 4)), back: !!document.querySelector('.b-back'), art: !!window.__pokespire.title().art }; });
		A(camps.n === 10 && camps.sub && camps.k === 4 && camps.top && camps.bottom && camps.sides && camps.apart && camps.back, `[${name}] the campaigns' list: a smaller name over 9 campaigns and Back, with the lines under them, all on the screen and clear of each other`, camps);
		await shot('2_campaigns');
		await page.evaluate(() => document.querySelector('.b-back').click()); await sleep(200);

		// ---- and a button still does what it did
		await page.evaluate(() => document.querySelector('.b-new').click());
		A(await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter' && document.getElementById('stage').dataset.phase === 'starter' && !document.querySelector('.ps-title'); }), 8000), `[${name}] "New run" still starts a run, and the title leaves`);
		// (P5: the starters stand on their land at full strength too; it is on the map that the land behind is faint)
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map' && document.getElementById('stage').dataset.phase === 'map'), 8000); await sleep(200);
		A(await page.evaluate(() => !document.querySelector('canvas.ps-stagebg') && !!document.querySelector('.ps-map canvas.ps-mapscene')), `[${name}] on the map the title's land is gone: the map is its own land (P8)`);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
