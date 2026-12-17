// Pokespire, polish round 2, stage 6: EVENTS (Plans/POKESPIRE_POLISH2_PLAN.md; owner, 2026-12-17).
//   - a choice shows what it gives as an icon beside its words;
//   - a choice is followed by a short scene, not a jump to the map: the choice taken stays lit, something happens at the
//     prop, one line says what happened, and what was gained flies to where it goes (a card or levels to the Pokemon, a
//     key item to the bar, an item to the Bag, money to the purse); then the next screen. Any press skips it.
// Each of the 12 events' choices; by keys and by finger.
//
//   node overworld/tests/pokespire_eventscene_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { EVENTS } from '../../pokespire/js/run.js';
import { EVENT_PROPS } from '../../pokespire/js/places.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8738;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(30); } return false; }

const IDS = Object.keys(EVENTS);
A(IDS.length === 12 && IDS.every((e) => EVENT_PROPS.includes(e)), 'the game has 12 events, each with a prop of its own', IDS);
// (what a choice of each kind must show, and where its gain must go)
const ICON = { key: 'key', items: 'item', learn: 'card', money: 'money', heal: 'heal', levels: 'levels', fight: 'fight', hurt: 'hurt' };
const GOES = { key: /^relics$/, items: /^bag$/, money: /^purse$/, learn: /^team:\d$/, levels: /^team:\d$/, heal: /^team:\d$/, hurt: /^team:0$/ };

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
	for (const [name, how, vp] of [['finger', 'touch', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['keys', 'key', { width: 1600, height: 900, deviceScaleFactor: 1 }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ')));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=glossary`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('pokespire_words', '["Stitch","Hex","Temper","Shade","Sly"]'); } catch { /* ignore */ } });
		const fresh = async () => {
			await page.evaluate(() => { window.__pokespire.menu(); window.__pokespire.newRun(''); });
			await sleep(300);
			const ok = await page.evaluate(async () => {
				const X = window.__pokespire, { chooseRun } = await import('/pokespire/js/autoplay.js'), { legalRun } = await import('/pokespire/js/run.js');
				let x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
				for (let n = 0; n < 300; n++) { const R = X.run(); if (!R) return false; if (R.phase === 'map') return true; X.act(chooseRun(R, legalRun, r)); }
				return false;
			});
			await sleep(500);
			return ok;
		};
		A(await fresh(), `[${name}] a run stands on the map`);
		const KEYS = { confirm: 'KeyZ', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
		const press = async (sel) => {
			if (how !== 'key') { const p = await page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getBoundingClientRect().width > 4); if (!e) return null; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, sel); if (!p) return false; await page.touchscreen.tap(p.x, p.y); await sleep(60); return true; }
			const onIt = () => page.evaluate((s) => { const f = window.__pokespire.focus(); return !!(f && f.matches(s)); }, sel);
			if (!(await page.evaluate(() => !!window.__pokespire.focus()))) { await page.keyboard.press(KEYS.down); await waitFor(() => page.evaluate(() => !!window.__pokespire.focus()), 1000); }
			for (let i = 0; i < 60 && !(await onIt()); i++) {
				const dir = await page.evaluate((s) => { const f = window.__pokespire.focus(), t = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getBoundingClientRect().width > 4); if (!f || !t) return null; const a = f.getBoundingClientRect(), b = t.getBoundingClientRect(); const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2); return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }, sel);
				if (!dir) return false;
				const was = await page.evaluate(() => { const r = window.__pokespire.focus().getBoundingClientRect(); return r.left + ',' + r.top; });
				await page.keyboard.press(KEYS[dir]); await sleep(50);
				const now = await page.evaluate(() => { const f = window.__pokespire.focus(); if (!f) return ''; const r = f.getBoundingClientRect(); return r.left + ',' + r.top; });
				if (now === was) { await page.keyboard.press(KEYS[dir === 'left' || dir === 'right' ? 'down' : 'right']); await sleep(50); }
			}
			if (!(await onIt())) return false;
			await page.keyboard.press(KEYS.confirm); await sleep(60);
			return true;
		};
		// (the run is put at the event `id`; what its choices show is read)
		const put = (id) => page.evaluate(async (id) => {
			const X = window.__pokespire, { eventForTest } = await import('/pokespire/js/run.js'), R = X.run();
			for (const m of R.team) m.hp = Math.max(1, m.maxHp - 12);
			eventForTest(R, id); X.refresh();
			return { opts: R.pending.options.map((o) => ({ do: o.do, hurt: o.hurt || 0 })), money: R.money, btns: [...document.querySelectorAll('.b-choose')].map((b) => ({ i: b.dataset.i, kind: (b.querySelector('.ps-chicon') || { dataset: {} }).dataset.kind || '', drawn: !!b.querySelector('.ps-chicon .ps-nicon, .ps-chicon b, .ps-chicon u'), text: b.textContent.trim().length })) };
		}, id);
		let natural = false, shotDone = false;
		for (const id of IDS) {
			const first = await put(id);
			await sleep(250);
			const want = first.opts.map((o) => ICON[o.do] || '');
			A(first.btns.length === first.opts.length && first.btns.every((b, i) => b.kind === want[i] && (want[i] ? b.drawn : true) && b.text > 3), `[${name}] ${id}: each choice shows what it gives (${want.filter(Boolean).join(', ')})`, first.btns);
			for (let i = 0; i < first.opts.length; i++) {
				const o = first.opts[i];
				if (o.do === 'leave') continue;
				if (i > 0) { await put(id); await sleep(200); }
				const n0 = await page.evaluate(() => window.__pokespire.evScenes().length);
				A(await press(`.b-choose[data-i="${i}"]`), `[${name}] ${id}: choice ${i + 1} is taken`);
				if (o.do === 'fight') {
					A(await waitFor(() => page.evaluate(() => window.__pokespire.run().phase === 'combat' && document.getElementById('stage').dataset.phase === 'combat'), 4000) && (await page.evaluate(() => window.__pokespire.evScenes().length)) === n0, `[${name}] ${id}: a choice that starts a fight goes to the fight, with no scene`);
					A(await fresh(), `[${name}] (a new run for the next event)`);
					continue;
				}
				const sc = await page.evaluate((n0) => { const X = window.__pokespire, s = X.evScenes().slice(n0)[0], st = document.getElementById('stage'), line = document.querySelector('.ps-evline'), b = line && line.getBoundingClientRect(); return { s, on: X.evScene(), outro: X.outro(), dom: st.dataset.phase, run: X.run().phase, cls: st.classList.contains('ps-evdone'), chosen: [...document.querySelectorAll('.b-choose.chosen')].map((b) => b.dataset.i), disabled: [...document.querySelectorAll('.b-choose')].every((b) => b.disabled), line: line ? line.textContent : '', lineIn: !!b && b.left >= 0 && b.right <= innerWidth + 1, fx: document.querySelectorAll('.ps-evfx').length, fly: [...document.querySelectorAll('.ps-flycard.how-gain')].map((e) => ({ text: e.textContent, warn: e.classList.contains('warn') })) }; }, n0);
				A(sc.s && sc.on && sc.outro && sc.dom === 'event' && sc.run !== 'event' && sc.cls && sc.chosen.join() === String(i) && sc.disabled, `[${name}] ${id}/${o.do}: the event stays on the screen with the choice taken lit, though the run has moved on`, sc);
				A(sc.s && sc.s.event === id && sc.s.do === o.do && sc.s.line.length > 8 && sc.line === sc.s.line && sc.lineIn && /\.$/.test(sc.line), `[${name}] ${id}/${o.do}: one line says what happened ("${sc.line}")`, sc);
				A(sc.s && sc.s.prop && sc.fx === 1, `[${name}] ${id}/${o.do}: something happens at the prop`, { prop: sc.s && sc.s.prop, fx: sc.fx });
				const flew = (sc.s && sc.s.flew) || [];
				A(flew.length >= 1 && flew.filter((f) => !/HP$/.test(f.what) || o.do === 'heal' || o.do === 'hurt').every((f) => GOES[o.do].test(f.to)) && sc.fly.length === flew.length && (!(o.hurt || o.do === 'hurt') || sc.fly.some((f) => f.warn)), `[${name}] ${id}/${o.do}: what was gained flies to where it goes (${flew.map((f) => f.what + ' > ' + f.to).join('; ')})`, { flew, fly: sc.fly });
				if (SHOTS && !shotDone && o.do === 'key') { await sleep(350); await page.screenshot({ path: path.join(SHOTS, `eventscene_${name}.png`) }); shotDone = true; }
				if (!natural) {
					// (once: it ends by itself, in its own time)
					const ms = await page.evaluate(() => window.__pokespire.evSceneMs());
					await sleep(ms - 500);
					const still = await page.evaluate(() => window.__pokespire.evScene());
					A(still && await waitFor(() => page.evaluate(() => !window.__pokespire.evScene() && !window.__pokespire.closing() && document.getElementById('stage').dataset.phase !== 'event'), 2500), `[${name}] the scene lasts ${ms} ms, then the next screen comes`);
					natural = true;
				} else {
					// (a press skips it)
					if (how === 'key') await page.keyboard.press('KeyZ'); else await page.touchscreen.tap(6, vp.height - 6);
					await sleep(120);
					const after = await page.evaluate(() => ({ on: window.__pokespire.evScene(), dom: document.getElementById('stage').dataset.phase, left: document.querySelectorAll('.ps-evfx, .ps-flycard.how-gain, .ps-evline').length }));
					A(!after.on && after.dom !== 'event' && after.left === 0, `[${name}] ${id}/${o.do}: a press skips the scene, and nothing of it is left`, after);
				}
				for (let k = 0; k < 6 && (await page.evaluate(() => window.__pokespire.revealing())); k++) { await page.keyboard.press('KeyX'); await sleep(60); }
			}
		}
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
