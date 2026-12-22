// designwiki_descent_test.mjs — Descent on the design wiki (designwiki/app.js descentView, #/descent) and on Learn
// Magepunk (learnmagepunk/index.html, #descent). Stage 9 of Plans/DESCENT_PLAN.md: "the tuned numbers recorded".
//   1. The wiki page is built from the game's own modules, so it is held against them: the route, the stars, the four
//      adventurers, the digger's costs, the numbers (speeds, the jump, the Hollowing), gold, and every Codex entry
//      EXCEPT the secret route, which the page must not tell; the sidebar link; no errors; no sideways scroll at 390 px.
//   2. The Learn section is hand-written HTML: its numbers are held against the engine, and its links reach the game
//      and the wiki page.
//   node overworld/tests/designwiki_descent_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9602;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const J = JSON.stringify;
const imp = (f) => import(pathToFileURL(path.join(ROOT, 'descent/js', f)).href);
const E = await imp('engine.js'), CX = await imp('codex.js'), MV = await imp('move.js'), HM = await imp('harm.js'), TR = await imp('trade.js'), CW = await imp('crew.js'), CP = await imp('camp.js');
const M = MV.M, H = HM.H, n = (v) => Number(v).toLocaleString('en');
let jump = 0; for (let v = M.JUMP; v > 0; v -= M.GRAV_UP) jump += v; jump = (jump / 256).toFixed(0);
const open_ = CX.ENTRIES.filter((e) => e.group !== 'secrets'), secrets = CX.ENTRIES.filter((e) => e.group === 'secrets');

const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
const open = async (url, vp) => {
	const page = await browser.newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', e => errors.push(e.message));
	page.on('console', m => { if (m.type() === 'error' && !/favicon|404|Failed to load resource|api\//i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	return { page, errors };
};
try {
	// ---------- 1. the wiki page
	for (const [name, vp] of [['desktop', { width: 1280, height: 900 }], ['phone', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
		const { page, errors } = await open('/designwiki/#/descent', vp);
		await page.waitForFunction(() => document.querySelectorAll('[data-entry]').length > 0, { timeout: 20000 }).catch(() => {});
		const W = await page.evaluate(() => {
			const txt = (sel) => [...document.querySelectorAll(sel)].map((e) => e.textContent);
			const c = document.getElementById('content');
			return { h1: c.querySelector('h1') && c.querySelector('h1').textContent, text: c.textContent, areas: txt('[data-area]'), stars: txt('[data-star]'), crew: txt('[data-crew]'), move: txt('[data-move]'), world: txt('[data-world]'), gold: txt('[data-gold]'),
				entries: [...document.querySelectorAll('[data-entry]')].map((e) => [e.dataset.entry, e.dataset.shut || '', e.textContent]), groups: [...document.querySelectorAll('[data-group]')].map((e) => e.dataset.group),
				nav: !!document.querySelector('nav a[href="#/descent"]'), play: !!c.querySelector('a[href="../descent/"]'), learn: !!c.querySelector('a[href="../learnmagepunk/#descent"]'), wide: document.documentElement.scrollWidth > innerWidth + 1, jumps: c.querySelectorAll('a[href^="#ds-"]').length, sections: [...c.querySelectorAll('section[id^="ds-"]')].map((s) => s.id) };
		});
		A(W.h1 === 'Descent' && W.nav && W.play && W.learn && W.jumps === W.sections.length && W.sections.length === 7, `wiki ${name}: the page opens from the sidebar, links to the game and to Learn, and jumps to each of its sections`, J([W.h1, W.nav, W.jumps, W.sections]));
		A(W.areas.length === 8 && W.areas[6].includes(E.AREAS.clockwork.name) && W.areas[7].includes(E.MOTHER_NAME) && W.areas[4].includes(E.AREAS.hollows.name) && /deeper/.test(W.areas[4]) && W.areas[5].includes(E.AREAS.frost.name) && W.areas[5].includes(E.AREAS.crystal.name) && /deeper/.test(W.areas[3]) && W.areas[0].includes(E.AREAS.roots.name) && W.areas[0].includes(String(E.AREAS.roots.levels)) && W.areas[1].includes(E.AREAS.cisterns.name) && W.areas[1].includes(E.AREAS.forge.name) && W.areas[2].includes(E.AREAS.vaults.name) && W.areas[3].includes(E.BOSS_NAME) && W.text.includes(E.LEVELS + ' levels, then the Gearmaw') && W.text.includes('Rules ' + E.RULES_REV), `wiki ${name}: the route is the engine's (${E.LEVELS} levels, the two ways down, the Gearmaw, and act 2 through the way deeper)`, J(W.areas));
		A(W.stars.length === 7 && W.stars[5] === 'Beating ' + E.MOTHER_NAME + E.STARS.MOTHER && W.stars[0].endsWith(String(E.STARS.LEVEL)) && W.stars[1].includes(n(E.STARS.GOLD_PER)) && W.stars[2].endsWith(String(E.STARS.BOSS)) && W.stars[3] === 'A secret' + E.STARS.ARCHIVE && W.stars[4].startsWith('Coming through act 2') && W.stars[4].endsWith(String(E.STARS.DEEP)) && W.stars[6].endsWith(String(CW.CW.STARS)), `wiki ${name}: the stars table is the engine's`, J(W.stars));
		A(W.crew.length === 4 && CW.CREW.every((c, i) => W.crew[i].startsWith(c.name)) && W.text.includes(n(CP.DIG.COST[0]) + ' gold') && W.text.includes(n(CP.DIG.COST[1]) + ' gold') && W.text.includes(E.SHORT.BOMBS + ' bombs and ' + E.SHORT.ROPES + ' ropes'), `wiki ${name}: the four adventurers, the digger's costs and the tunnel kit`, J(W.crew.map((c) => c.slice(0, 16))));
		A(W.move[0].includes(Math.round(M.RUN / 256 * 60) + ' px/s') && W.move[4].includes(jump + ' px') && W.world[0].startsWith('Hearts' + H.HEARTS) && W.world.some((r) => r.includes('The Hollowing3:00')) && W.world.some((r) => r.includes('The warning2:30')), `wiki ${name}: the numbers are read from the game (run ${Math.round(M.RUN / 256 * 60)} px/s, a jump of ${jump} px, the Hollowing at 3:00)`, J([W.move[0], W.move[4], W.world[0]]));
		A(W.gold[0].endsWith(n(TR.TD.NUGGET)) && W.gold[4].endsWith(n(TR.TD.LOCKBOX)) && Object.values(TR.TD.ITEMS).every((it) => W.gold.some((r) => r.includes(it.name) && r.endsWith(n(it.price)))), `wiki ${name}: gold and the guild's prices`, J(W.gold.slice(0, 5)));
		const shut = W.entries.filter((e) => e[1]), shown = W.entries.filter((e) => !e[1]);
		A(W.entries.length === open_.length && W.groups.join() === CX.GROUPS.filter((g) => g[0] !== 'secrets').map((g) => g[0]).join() && shown.every(([id, , t]) => t === CX.BY_ID[id].name + CX.BY_ID[id].text), `wiki ${name}: every Codex entry outside the secrets is there, with the game's own words (${shown.length})`, J([W.entries.length, open_.length]));
		const told = [...secrets.map((e) => e.name), ...secrets.map((e) => e.text), 'Hidden Archive', 'Wisp', 'idol', 'sealed door'].filter((t) => W.text.includes(t));
		A(shut.length === 2 && shut.every((e) => e[2].startsWith('???')) && told.length === 0 && W.text.includes(secrets.length + ' are secrets'), `wiki ${name}: the secret route is not told: its entries stay shut, and none of its words are on the page`, J(told));
		A(!W.wide && errors.length === 0, `wiki ${name}: no sideways scroll, no errors`, J([W.wide, errors.slice(0, 2)]));
		await page.close();
	}

	// ---------- 2. Learn Magepunk
	{
		const { page, errors } = await open('/learnmagepunk/#descent', { width: 1280, height: 900 });
		const Lr = await page.evaluate(() => { const s = document.getElementById('descent'); const d = (k) => (s.querySelector('[data-ds="' + k + '"]') || {}).textContent; return { there: !!s, h2: s && s.querySelector('h2').textContent, hearts: d('hearts'), levels: d('levels'), hollow: d('hollow'), boss: d('boss'), text: s.textContent, nav: !!document.querySelector('nav a[href="#descent"]'), play: !!s.querySelector('a[href="/descent/"]'), wiki: !!s.querySelector('a[href="/designwiki/#/descent"]'), rows: s.querySelectorAll('table tr').length }; });
		A(Lr.there && Lr.h2 === 'Descent' && Lr.nav && Lr.play && Lr.wiki, 'learn: the section is in the contents, and links to the game and to the wiki page', J([Lr.h2, Lr.nav, Lr.play, Lr.wiki]));
		A(Lr.hearts === String(H.HEARTS) && Lr.levels === String(E.LEVELS) && Lr.hollow === '3:00' && H.HOLLOW === 180 * 60 && Lr.boss === String(E.STARS.BOSS) && Lr.text.includes('1 for every ' + n(E.STARS.GOLD_PER) + ' gold') && Lr.text.includes(E.AREAS.roots.name) && Lr.text.includes(E.AREAS.vaults.name), 'learn: its numbers are the engine\'s (hearts, levels, the Hollowing, the stars)', J([Lr.hearts, Lr.levels, Lr.hollow, Lr.boss]));
		const told = ['Hidden Archive', 'idol', 'sealed door', 'Wisp'].filter((t) => Lr.text.includes(t));
		A(told.length === 0 && Lr.rows >= 15 && errors.length === 0, 'learn: it does not tell the secret route; no errors', J([told, Lr.rows, errors.slice(0, 2)]));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
