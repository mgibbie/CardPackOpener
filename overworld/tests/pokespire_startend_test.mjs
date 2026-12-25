// Pokespire, P5: A BEGINNING AND AN END (Plans/POKESPIRE_POLISH_PLAN.md; owner, 2026-12-14: "Start building P5").
// Choosing a first Pokemon was three panels with a small sprite and a list; a run ended on a line of names. Now:
//   - each starter stands at the size it fights at on a platform in its type's colours, its first cards fanned
//     beside it (one of each card, the number of copies on it), and the list of them still written under its name;
//   - a run won ends on its team lined up the same way under the campaign's last words, its badges set in a row;
//   - a run lost ends on the same line-up in grey, on a grey land, with how far it got;
//   - everything fits the screen, and Choose still chooses.
// View only: the end screens are drawn as VIEWS (as a spectator's screen is); the run is not touched.
//
//   node overworld/tests/pokespire_startend_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8691;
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
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `p5_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=p5`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		A(await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter' && document.querySelectorAll('.ps-starter .ps-bigspr').length === 3 && [...document.querySelectorAll('.ps-starter .ps-bigspr')].every((i) => i.complete && i.naturalWidth > 0); }), 8000), `[${name}] the three starters are shown`);
		await sleep(500);
		/** Whether the screen's parts are inside the stage, under the top bar, and clear of each other from top to bottom. */
		const fits = () => page.evaluate(() => { const st = document.getElementById('stage'), sr = st.getBoundingClientRect(), hud = st.querySelector('.ps-hud').getBoundingClientRect(), log = st.querySelector('.ps-log'), lr = log && getComputedStyle(log).display !== 'none' ? log.getBoundingClientRect() : null; const kids = [...st.querySelector('.ps-main').children].filter((e) => e.offsetHeight > 0).map((e) => { const r = e.getBoundingClientRect(); return { cls: e.className.split(' ').slice(0, 2).join('.'), t: r.top, b: r.bottom, l: r.left, r: r.right }; }); return { kids, inside: kids.every((k) => k.t >= hud.bottom - 2 && k.b <= (lr ? lr.top : sr.bottom) + 1 && k.l >= sr.left - 1 && k.r <= sr.right + 1), apart: kids.every((k, i) => i === 0 || k.t >= kids[i - 1].b - 1), k: sr.width / st.offsetWidth }; });

		// ---- the starters
		const st = await page.evaluate(() => { const v = window.__pokespire.view(), bg = document.querySelector('canvas.ps-stagebg'); return { bg: bg && getComputedStyle(bg).opacity, cols: [...document.querySelectorAll('.ps-starter')].map((c, i) => { const s = c.querySelector('.ps-bigspr'), m = c.querySelector('.ps-mon5'), p = c.querySelector('.ps-plinth'), sr = s.getBoundingClientRect(), pr = p.getBoundingClientRect(), cr = c.getBoundingClientRect(), deck = v.starters[i].deck, kinds = [...new Set(deck)]; const fan = [...c.querySelectorAll('.ps-fcard')].map((f) => ({ rot: getComputedStyle(f).rotate, n: f.querySelector('.ps-fcount') ? +f.querySelector('.ps-fcount').textContent.replace('×', '') : 1, name: (f.querySelector('.pc-name') || {}).textContent || '', w: f.querySelector('.pc-card').offsetWidth, art: !!f.querySelector('.pc-art canvas, .pc-art svg, .pc-art img') })); return { w: s.offsetWidth, h: s.offsetHeight, px: getComputedStyle(s).imageRendering, pf: m.style.getPropertyValue('--pf'), pf2: m.style.getPropertyValue('--pf2'), clip: /polygon/.test(getComputedStyle(p).clipPath), on: pr.top < sr.bottom && pr.bottom >= sr.bottom - 1 && pr.left <= sr.left && pr.right >= sr.right, fan, kinds: kinds.length, deck: deck.length, types: v.starters[i].types.length, list: c.querySelector('.ps-deckmini').textContent, name: c.querySelector('.ps-sname').textContent, btn: (() => { const b = c.querySelector('.b-pick'), r = b.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !b.disabled && !!t && b.contains(t) && r.bottom <= cr.bottom + 1; })(), l: cr.left, r: cr.right }; }) }; });
		A(st.bg === '1' && st.cols.length === 3 && st.cols.every((c) => c.w === 192 && c.h === 192 && c.px === 'pixelated'), `[${name}] each starter stands at the size it fights at (192, it was 150), on the land at full strength`, st.cols.map((c) => [c.w, c.h]));
		A(st.cols.every((c) => /^#[0-9a-f]{6}$/i.test(c.pf) && /^#[0-9a-f]{6}$/i.test(c.pf2) && c.clip && c.on && (c.types > 1) === (c.pf !== c.pf2)) && new Set(st.cols.map((c) => c.pf)).size === 3, `[${name}] on a stepped platform in its own type's colour (a second type is the platform's rim), under its feet`, st.cols.map((c) => [c.name, c.pf, c.pf2, c.on]));
		A(st.cols.every((c) => c.fan.length === Math.min(5, c.kinds) && c.fan.reduce((n, f) => n + f.n, 0) === c.deck && c.fan.every((f) => f.name.length > 1 && f.art && f.w === 92)   /* (polish 4: a phone's are 92 too now, were 72) */ && new Set(c.fan.map((f) => f.rot)).size === c.fan.length && c.fan.some((f) => f.n > 1)), `[${name}] its first cards are fanned beside it: one of each, with the number of copies on it, adding up to its whole deck`, st.cols.map((c) => c.fan.map((f) => [f.name, f.n, f.rot])));
		A(st.cols.every((c) => c.fan.every((f) => c.list.includes(f.name)) && /\d+× /.test(c.list)), `[${name}] and the list of them is still written under its name`, st.cols[0].list);
		const sf = await fits();
		A(sf.inside && sf.apart && st.cols.every((c, i) => c.btn && (i === 0 || c.l >= st.cols[i - 1].r - 1)), `[${name}] the three stand side by side inside the screen, each with its Choose button where a press reaches it`, sf.kids);
		if (name === 'desktop') {
			const at = await page.evaluate(() => { const f = document.querySelector('.ps-starter .ps-fcard:last-child'), r = f.getBoundingClientRect(); return { x: r.left + r.width * 0.7, y: r.top + r.height * 0.5 }; });
			await page.mouse.move(at.x, at.y); await sleep(260);
			const up = await page.evaluate(() => { const f = document.querySelector('.ps-starter .ps-fcard:last-child'), s = getComputedStyle(f); return { scale: s.scale, rot: s.rotate, z: s.zIndex, hover: f.matches(':hover') }; });
			A(up.hover && up.scale === '1.9' && up.rot === '0deg' && up.z === '30', `[${name}] a fanned card pointed at stands straight and grows, to be read`, up);
			await page.mouse.move(4, 4);
		}
		await shot('1_starters');
		await page.evaluate(() => document.querySelector('.ps-starter .b-pick').click());
		A(await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return v.phase === 'map' && v.team.length === 1; }), 8000), `[${name}] and Choose still chooses: the run begins with that Pokémon`);
		await sleep(300);

		// ---- a run won
		const draw = async (src) => { await page.evaluate((s) => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); new Function('v', s)(v); P.draw(v); }, src); await sleep(500); };
		const TEAM = `v.team = [v.team[0], { species: 'pidgeot', name: 'Pidgeot', types: ['Normal', 'Flying'], level: 52, hp: 90, maxHp: 120, deck: [] }, { species: 'gyarados', name: 'Gyarados', types: ['Water', 'Flying'], level: 55, hp: 40, maxHp: 140, deck: [] }]; v.combat = null; v.fight = null;`;
		const over = () => page.evaluate(() => { const st = document.getElementById('stage'), bg = document.querySelector('canvas.ps-stagebg'), line = document.querySelector('.ps-lineup'), row = document.querySelector('.ps-badgerow'); return { phase: st.dataset.phase, bg: bg && [getComputedStyle(bg).opacity, getComputedStyle(bg).filter], fainted: line.classList.contains('fainted'), mons: [...line.querySelectorAll('.ps-lmon')].map((m) => { const s = m.querySelector('.ps-bigspr'), f = m.querySelector('.ps-mon5'); return { w: s.offsetWidth, name: m.querySelector('.ps-sname').textContent, pf: f.style.getPropertyValue('--pf'), filter: getComputedStyle(f).filter, plinth: !!m.querySelector('.ps-plinth') }; }), slots: row ? [...row.querySelectorAll('.ps-bslot')].map((s) => [s.classList.contains('got'), !!s.querySelector('img, svg')]) : null, far: (document.querySelector('.ps-far') || {}).textContent || '', story: (document.querySelector('.ps-story') || {}).textContent || '', head: document.querySelector('.ps-main > .ps-head').textContent, pay: !!document.querySelector('.ps-pay'), wallet: !!document.querySelector('.ps-wallet') }; });
		await draw(TEAM + `v.phase = 'won'; v.act = 8; v.badges = 9;`);
		const won = await over(), wf = await fits();
		A(won.phase === 'won' && !won.fainted && won.mons.length === 3 && won.mons.every((m) => m.w === 192 && m.plinth && /^#[0-9a-f]{6}$/i.test(m.pf) && !/grayscale/.test(m.filter)) && /Pidgeot\s+Lv 52/.test(won.mons[1].name) && won.bg[0] === '1' && !/grayscale/.test(won.bg[1]), `[${name}] a run won: the team is lined up at fight size, in colour, each on its type's platform with its name and level`, won.mons);
		A(/Champion/.test(won.head) && won.story.length > 30 && won.slots.length === 8 && won.slots.every(([got, art]) => got && art) && /9 badges/.test(won.far) && won.pay && won.wallet, `[${name}] under the campaign's last words, with all 8 Gym badges set in a row (the Champion's win is not a ninth place)`, { slots: won.slots.length, far: won.far });
		A(wf.inside && wf.apart, `[${name}] and all of it fits the screen, nothing over anything else`, wf.kids.map((k) => [k.cls, Math.round(k.t), Math.round(k.b)]));
		await shot('2_won');

		// ---- a run lost
		await draw(TEAM + `v.phase = 'lost'; v.act = 3; v.badges = 3;`);
		const lost = await over(), lf = await fits();
		A(lost.phase === 'lost' && lost.fainted && lost.mons.length === 3 && lost.mons.every((m) => m.w === 192 && /grayscale\(1\)/.test(m.filter)) && lost.bg[0] === '1' && /grayscale\(1\)/.test(lost.bg[1]) && lost.story === '', `[${name}] a run lost: the same line-up, grey, on a grey land`, { bg: lost.bg, mons: lost.mons.map((m) => m.filter) });
		A(/^Reached map 4 of 8, the road to \S.+ · 3 badges$/.test(lost.far) && lost.slots.length === 8 && lost.slots.filter(([got]) => got).length === 3 && lost.slots.slice(0, 3).every(([got, art]) => got && art) && lost.slots.slice(3).every(([got, art]) => !got && art), `[${name}] with how far it got: the map reached, and 3 badges won beside 5 not won (polish 4: each a pale shape of itself)`, lost.far);
		A(lf.inside && lf.apart, `[${name}] and it fits the screen`, lf.kids.map((k) => [k.cls, Math.round(k.t), Math.round(k.b)]));
		await shot('3_lost');
		await draw(`v.phase = 'lost'; v.act = (v.acts || 9) - 1; v.badges = 8; v.combat = null; v.fight = null;`);
		const league = await over();
		A(/^Reached the Pokémon League · 8 badges$/.test(league.far) && league.mons.length === 1 && league.slots.every(([got]) => got), `[${name}] a run lost at the League says so, and a team of one is a line of one`, league.far);

		// ---- back to the run
		await page.evaluate(() => window.__pokespire.redraw()); await sleep(300);
		A(await page.evaluate(() => document.getElementById('stage').dataset.phase === 'map' && !document.querySelector('.ps-lineup') && !document.querySelector('canvas.ps-stagebg') && getComputedStyle(document.querySelector('.ps-map canvas.ps-mapscene')).filter === 'none'), `[${name}] back on the map the end's grey land is gone, and the map is in colour`);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
