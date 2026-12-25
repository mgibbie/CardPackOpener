// Pokespire, polish round 2, stage 4: KNOCK-OUTS LAND (Plans/POKESPIRE_POLISH2_PLAN.md; owner, 2026-12-17).
//   - the fight holds still for a few frames on the hit that knocks a Pokemon out (longer for the last enemy), then the fall;
//   - the Pokemon is heard by its OWN cry, lower and slower; the kit's sound where it has none; nothing with sound off;
//   - a beat before the reward: the last enemy lies there, "Victory!" comes in after the fall, and only then the reward;
//   - on Still graphics none of it waits.
// By the page's own clock.
//
//   node overworld/tests/pokespire_ko_test.mjs
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 8735;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(30); } return false; }

const asked = [];   // (the cries the page asked the server for)
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	if (/\/sounds\/cries\//.test(u)) asked.push(u);
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
// (to a fight; then the blow that knocks the last enemy out, with the page's clock read at once and as it goes on)
const toFight = (page) => page.evaluate(async () => {
	const X = window.__pokespire, { chooseRun } = await import('/pokespire/js/autoplay.js'), { legalRun } = await import('/pokespire/js/run.js');
	let x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	for (let n = 0; n < 300; n++) { const R = X.run(); if (!R) return 'none'; if (R.phase === 'combat' && R.combat.phase === 'player') return 'ok'; X.act(chooseRun(R, legalRun, r)); }
	return 'none';
});
const blow = (page) => page.evaluate(async () => {
	const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
	let g = 0;
	while (P.run().phase === 'combat' && g++ < 80) {
		const R = P.run(); for (const u of R.combat.units) { if (u.fainted) continue; if (u.side === 'foe') { u.hp = 1; u.block = 0; } else u.hp = u.maxHp; }
		const L = P.legal(); P.press(L.find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.tgt) || L.find((x) => x.t === 'fight' && x.a.t === 'pick') || L.find((x) => x.t === 'fight' && x.a.t === 'done') || L.find((x) => x.t === 'fight' && x.a.t === 'end'));
		if (P.run().phase === 'combat') await wait(20);
	}
	const t0 = performance.now(), arena = document.querySelector('.ps-arena'), spr = document.querySelector('.ps-unit.fx-faint .ps-uspr'), st = document.getElementById('stage');
	const pose = () => (spr ? getComputedStyle(spr).transform : '');
	const at0 = { hold: !!arena && arena.classList.contains('ko-hold'), paused: spr ? getComputedStyle(spr).animationPlayState : '', white: spr ? getComputedStyle(spr).filter : '', pose: pose(), outro: P.outro(), beat: st.classList.contains('ko-beat') };
	const ko = P.kos().slice(-1)[0] || {};
	await wait(Math.max(40, ko.hold - 60)); const mid = { hold: !!arena && arena.classList.contains('ko-hold'), pose: pose() };
	let freed = null; for (let i = 0; i < 100 && freed == null; i++) { if (!arena || !arena.classList.contains('ko-hold')) freed = performance.now() - t0; else await wait(10); }
	await wait(260); const after = { pose: pose() };
	return { at0, mid, freed, after, ko, cry: P.cries().slice(-1)[0], heard: P.heard().filter((h) => h[0] === 'faint').length, ms: P.outroMs().slice(-1)[0], times: P.koTimes(), run: P.run().phase, word: document.querySelector('.ps-outroword') ? getComputedStyle(document.querySelector('.ps-outroword')).animationDelay : '' };
});
try {
	for (const [name, vp, quality, sound] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }, 'full', true], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 'full', false], ['Still graphics', { width: 1600, height: 900, deviceScaleFactor: 1 }, 'still', false]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ')));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=glossary`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate((on) => { try { localStorage.setItem('micatro_sfx', on ? '1' : '0'); localStorage.setItem('pokespire_words', '["Stitch","Hex","Temper","Shade","Sly"]'); } catch { /* ignore */ } }, sound);
		if (sound) { await page.mouse.click(5, 5); await sleep(100); }   // (the first press: sound may be heard from here on)
		await page.evaluate((q) => { window.__pokespire.setQuality(q); window.__pokespire.newRun(''); }, quality);
		await sleep(400);
		A((await toFight(page)) === 'ok', `[${name}] a run stands in a fight`);
		await sleep(900);
		const n0 = asked.length;
		const b = await blow(page);
		const T = b.times;
		A(b.run === 'reward' && (quality === 'still' || (b.ko.last === true && b.ko.uids.length >= 1)), `[${name}] the blow knocks the last enemy out`, b.ko);
		if (quality !== 'still') {
			A(b.ko.hold === T.last && T.last > T.hold && T.hold >= 80 && T.last <= 300, `[${name}] the fight holds on it: ${T.last} ms for the last enemy, more than the ${T.hold} of any other`, [b.ko, T]);
			A(b.at0.hold && b.at0.paused === 'paused' && /brightness\(4\)/.test(b.at0.white), `[${name}] while it holds nothing moves, and the one knocked out is white`, b.at0);
			A(b.mid.hold && b.mid.pose === b.at0.pose, `[${name}] it has not moved a pixel by the hold's last frames`, [b.at0.pose, b.mid]);
			A(b.freed != null && b.freed >= T.last - 70 && b.freed <= T.last + 160, `[${name}] the hold ends when it should (${Math.round(b.freed)} ms)`, b.freed);
			A(b.after.pose !== b.at0.pose, `[${name}] and then it falls`, [b.at0.pose, b.after.pose]);
			A(b.at0.outro && b.at0.beat && b.ms === T.won + T.beat + T.last && parseFloat(b.word) >= 1, `[${name}] a beat before the reward: the wait is ${T.won + T.beat + T.last} ms, and "Victory!" comes in after the fall`, [b.ms, b.word, b.at0]);
			const tEnd = Date.now();
			A(await page.evaluate(() => document.getElementById('stage').dataset.phase === 'combat' && !document.querySelector('.b-take')), `[${name}] the enemy still lies there a moment later`);
			A(await waitFor(() => page.evaluate(() => document.getElementById('stage').dataset.phase === 'reward'), 4000), `[${name}] then the reward comes`, Date.now() - tEnd);
			A(!(await page.evaluate(() => document.getElementById('stage').classList.contains('ko-beat'))), `[${name}] and the beat is over`);
		} else {
			A(!b.ko.hold && !b.at0.hold && !b.at0.beat && !b.at0.outro && (await page.evaluate(() => document.getElementById('stage').dataset.phase)) === 'reward', `[${name}] nothing waits: no hold, no beat, the reward at once`, [b.ko, b.at0]);
		}
		// ---- the cry (on Still graphics the reward is drawn at once: the fall is not shown, and is not heard)
		if (quality === 'still') { A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3)); await page.close(); continue; }
		A(b.heard >= 1 && b.cry && /^\/overworld\/data\/sounds\/cries\/[a-z0-9_-]+\.ogg$/.test(b.cry.url) && b.cry.rate < 1 && fs.existsSync(path.join(ROOT, b.cry.url)), `[${name}] it is heard by its own cry (${b.cry && b.cry.species}), lower and slower`, b.cry);
		await sleep(300);
		if (sound) A(b.cry.how === 'cry' && asked.slice(n0).includes(b.cry.url), `[${name}] with sound on, the cry's file is played`, [b.cry, asked.slice(n0)]);
		else A(b.cry.how === 'off' && !asked.slice(n0).includes(b.cry.url), `[${name}] with sound off, nothing is asked for`, [b.cry, asked.slice(n0)]);
		// (a press skips the wait, as before)
		if (quality !== 'still') {
			await page.evaluate(() => { window.__pokespire.menu(); window.__pokespire.newRun(''); });
			await sleep(400);
			await toFight(page); await sleep(600);
			await blow(page);
			await page.mouse.click(8, 8); await sleep(120);
			A(await page.evaluate(() => !window.__pokespire.outro() && document.getElementById('stage').dataset.phase === 'reward' && !document.getElementById('stage').classList.contains('ko-beat')), `[${name}] a press skips the wait`);
		}
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
	// ---- a Pokemon with no cry of its own: the kit's sound, as before
	const src = fs.readFileSync(path.join(ROOT, 'pokespire/js/main.js'), 'utf8');
	A(/a\.addEventListener\('error', fall/.test(src) && /p\.catch\(fall\)/.test(src) && /!url \? 'kit'/.test(src), 'a cry that is missing or will not play falls back to the kit\'s faint sound');
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
