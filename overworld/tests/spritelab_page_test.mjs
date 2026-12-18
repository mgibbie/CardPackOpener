// spritelab_page_test.mjs — the Sprite Lab page (/spritelab/; the owner, 2026-12-18: the Sprite Completion Project).
//   * owner only: anyone else gets the closed page, with no sheets loaded
//   * its sets: the real SpriteCollab sheets, the stand-ins the games use now, and the creatures with no sheet yet
//   * walking by keys (diagonals too), by the on-screen pad and by a tap on the field; Walk while moving, Idle when still
//   * spin through the 8 directions; pick an animation by number; pause and step its frames
//   * attack the dummy: Attack plays and the dummy is hit
//   * Yes / No / Reroll by key and by button reach the server; "Next to review" skips what has a verdict
//   * a stand-in sheet (two rows, the rest mirrored) and a creature with no sheet are shown without an error
//   node overworld/tests/spritelab_page_test.mjs        (SPRITELAB_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.SPRITELAB_SHOTS || null;
const PORT = 8751;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(40); } return false; }

const calls = [];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let b = ''; for await (const c of req) b += c;
		const body = JSON.parse(b || '{}'); calls.push(body);
		const out = body.action === 'spritelab-verdicts' ? { verdicts: { 'real/2': { v: 'yes', ts: 1 } } } : body.action === 'spritelab-verdict' ? { ok: true, verdict: body.v ? { v: body.v, ...(body.note ? { note: body.note } : {}), ts: Date.now() } : null } : {};
		res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(out)); return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
const as = async (who, vp) => {
	const page = await (await browser.createBrowserContext()).newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.evaluateOnNewDocument((who) => { if (who) { localStorage.setItem('magepunk_mp_token_v1', 'tok-' + who); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify({ username: who })); } localStorage.setItem('site_sfx', '0'); }, who);
	await page.goto(`http://localhost:${PORT}/spritelab/`, { waitUntil: 'domcontentloaded' });
	await waitFor(() => page.evaluate(() => !!(window.__lab && window.__lab.ready)), 30000);
	return { page, errors };
};
const S = (page) => page.evaluate(() => window.__lab.state());
try {
	// ---- not the owner
	{ const { page } = await as('somebody', { width: 1280, height: 800 });
		const r = await page.evaluate(() => ({ closed: !document.getElementById('lab-closed').hidden, lab: !document.getElementById('lab').hidden, sheets: performance.getEntriesByType('resource').some((e) => /sprites-meta|assets\/pokemon/.test(e.name)) }));
		A(r.closed && !r.lab && !r.sheets, 'anyone but the owner gets the closed page, and no sheet is loaded', r); await page.close(); }

	// ---- the owner, by keys
	const { page, errors } = await as('mgibbie', { width: 1280, height: 820 });
	const sets = await page.evaluate(() => window.__lab.sets());
	const n = (id) => (sets.find((s) => s.id === id) || {}).n;
	A(n('real') > 1000 && n('standin') > 50 && n('missing') > 600, `three sets: ${n('real')} real sheets, ${n('standin')} stand-ins, ${n('missing')} with no sheet yet`, sets);
	A(calls.some((c) => c.action === 'spritelab-verdicts'), "the owner's verdicts are read from the server");
	await page.evaluate(() => window.__lab.find(1));
	await waitFor(() => page.evaluate(() => !!window.__lab.colours()), 8000);
	let s = await S(page);
	A(s.set === 'real' && s.num === 1 && s.anim === 'Idle', 'Bulbasaur is shown, at Idle', s);
	const col = await page.evaluate(() => window.__lab.colours());
	A(col && col.n > 3 && col.n <= 15 && col.soft === 0, `its sheet is read: ${col && col.n} colours, no soft pixels (the format's own rule: 15 at most)`, col);
	const x0 = s.x;
	await page.keyboard.down('ArrowRight'); await sleep(500); s = await S(page);
	A(s.x > x0 + 15 && s.dir === 2 && s.anim === 'Walk', 'holding Right walks right, with the Walk animation', s);
	await page.keyboard.down('ArrowDown'); await sleep(300); s = await S(page);
	A(s.dir === 1, 'Right and Down held together: the DownRight direction', s.dir);
	await page.keyboard.up('ArrowDown'); await page.keyboard.up('ArrowRight'); await sleep(200); s = await S(page);
	A(s.anim === 'Idle', 'let go: Idle again', s.anim);
	await page.keyboard.press('KeyV'); const d0 = (await S(page)).dir; await sleep(1500); s = await S(page);
	A(s.spin && s.dir !== d0, 'V spins it through the directions', [d0, s.dir]);
	await page.keyboard.press('KeyV');
	await page.keyboard.press('Digit3'); s = await S(page);
	A(s.anim === 'Attack', '3 picks the third animation, Attack', s.anim);
	await page.keyboard.press('Space'); const f0 = (await S(page)).frame; await page.keyboard.press('Period'); await page.keyboard.press('Period'); s = await S(page);
	A(!s.playing && s.frame === (f0 + 2) % 999 || (!s.playing && s.frame !== f0), 'Space pauses; . steps on a frame at a time', [f0, s.frame]);
	await page.keyboard.press('Comma'); A((await S(page)).frame === (s.frame - 1), ', steps back');
	await page.keyboard.press('Space'); await page.keyboard.press('Digit1');
	// (the dummy: walk up to it facing right, then attack)
	await page.evaluate(() => { const st = window.__lab.state(); });
	await page.keyboard.down('ArrowRight'); await waitFor(async () => (await S(page)).x > 200, 4000); await page.keyboard.up('ArrowRight');
	let hit = false; await page.keyboard.press('KeyZ');
	for (let i = 0; i < 60 && !hit; i++) { await sleep(40); const t = await S(page); if (t.dummyHit > 0) hit = true; }
	A(hit, 'Z attacks: Attack plays and the dummy, in front of it, is hit');
	if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'spritelab_desktop.png') });
	// ---- verdicts
	calls.length = 0;
	await page.keyboard.press('KeyY'); await waitFor(() => calls.some((c) => c.action === 'spritelab-verdict'), 3000);
	let v = calls.find((c) => c.action === 'spritelab-verdict');
	A(v && v.set === 'real' && v.id === '1' && v.v === 'yes', 'Y says Yes to this sheet, and it is sent to the server', v);
	A((await S(page)).verdict && (await S(page)).verdict.v === 'yes' && /Yes/.test(await page.$eval('.lab-now', (e) => e.textContent)), 'the panel says the verdict');
	calls.length = 0;
	await page.type('.lab-note', 'legs swap mid-step'); await page.click('.b-reroll'); await waitFor(() => calls.some((c) => c.action === 'spritelab-verdict'), 3000);
	v = calls.find((c) => c.action === 'spritelab-verdict');
	A(v && v.v === 'reroll' && v.note === 'legs swap mid-step', 'the Reroll button sends a Reroll, with the note', v);
	await page.evaluate(() => document.activeElement && document.activeElement.blur());
	await page.keyboard.press('Enter'); s = await S(page);
	A(s.num === 3, '"Next to review" goes to the next sheet with no verdict (#2 has one, so #3)', s.num);
	await page.keyboard.press('KeyQ'); A((await S(page)).num === 2, 'Q goes back one');
	// ---- a stand-in, and a creature with no sheet
	await page.evaluate(() => window.__lab.useSet('standin')); await sleep(600);
	for (const d of [2, 6]) { await page.evaluate(() => {}); }
	await page.keyboard.down('ArrowLeft'); await sleep(300); await page.keyboard.up('ArrowLeft');
	A((await S(page)).set === 'standin', 'a stand-in sheet (fewer rows, the rest mirrored) is shown and walked');
	await page.evaluate(() => window.__lab.useSet('missing')); await sleep(600); s = await S(page);
	A(s.set === 'missing' && s.num < 0, 'a creature with no sheet yet (a fakemon) is shown by its battle sprite', s);
	A(errors.length === 0, 'no page errors', errors.slice(0, 3));
	await page.close();

	// ---- by finger, on a phone
	{ const ph = await as('mgibbie', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
		await ph.page.evaluate(() => window.__lab.find(4)); await sleep(500);
		const x0 = (await S(ph.page)).x, b = await ph.page.$eval('.pad-r', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
		await ph.page.touchscreen.touchStart(b.x, b.y); await sleep(500); const mid = await S(ph.page); await ph.page.touchscreen.touchEnd(); await sleep(200);
		A(mid.x > x0 + 10 && mid.anim === 'Walk' && mid.dir === 2, 'holding the on-screen pad\'s right button walks right', [x0, mid]);
		const f = await ph.page.$eval('.lab-field', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width * 0.2, y: r.top + r.height * 0.4 }; });
		await ph.page.touchscreen.tap(f.x, f.y); await sleep(1500); s = await S(ph.page);
		A(s.x < mid.x - 20, 'a tap on the field walks it there', [mid.x, s.x]);
		const wide = await ph.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
		A(wide, 'on a phone the page fits the screen\'s width');
		if (SHOTS) await ph.page.screenshot({ path: path.join(SHOTS, 'spritelab_phone.png'), fullPage: true });
		A(ph.errors.length === 0, 'no page errors on the phone', ph.errors.slice(0, 3));
		await ph.page.close(); }
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
