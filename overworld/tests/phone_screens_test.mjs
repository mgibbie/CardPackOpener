// phone_screens_test.mjs — four games on a phone: nothing overlaps or is cut off, the words are large enough to read and
// the buttons large enough to press (the art review of 2026-12-31). Pocket Enhanced, Flatlands, Descent, b333ps simulator;
// each at a small and a large phone, upright and sideways.
//   * the page's own buttons and panels are measured by their boxes; the words Flatlands and Descent draw on their canvas
//     by what they hand to fillText in one frame (two lines of words apart, and clear of every button)
//   * signed in or not: the corner holds the gear, and beside it the bell
//   * Descent is bright enough to see (the far rock), and its pitch dark levels stay dark
//   node overworld/tests/phone_screens_test.mjs [pocket|flatlands|descent|b333ps ...]   (SHOTS=<folder> keeps pictures)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CHROME = process.env.CHROME || ['/opt/chrome/chrome', '/usr/bin/google-chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].find((f) => fs.existsSync(f));
if (!CHROME) { console.log('SKIP: no Chrome'); process.exit(0); }
const SHOTS = process.env.SHOTS || '', ONLY = process.argv.slice(2);
const MIME = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', webp: 'image/webp', jpg: 'image/jpeg', svg: 'image/svg+xml', ttf: 'font/ttf', woff2: 'font/woff2', wasm: 'application/wasm' };
const server = http.createServer((q, r) => {
	let u = decodeURIComponent(q.url.split('?')[0]);
	if (u.startsWith('/api/')) { r.writeHead(200, { 'content-type': 'application/json' }); return r.end('{}'); }
	if (u.endsWith('/')) u += 'index.html';
	const f = path.join(ROOT, u);
	if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
	r.writeHead(200, { 'content-type': MIME[f.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise((r) => server.listen(0, r));
const BASE = `http://localhost:${server.address().port}`;
const SIZES = { 'small upright': [360, 640], 'small sideways': [640, 360], 'large upright': [430, 932], 'large sideways': [932, 430] };
let pass = 0, fail = 0;
const A = (ok, msg, extra = '') => { if (ok) pass++; else { fail++; console.log('FAIL: ' + msg + '  ' + extra); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-first-run', '--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

/** In the page, before anything of its own: what one frame writes on a canvas in the page, in CSS px. */
const HOOK = () => {
	try { localStorage.setItem('micatro_sfx', '0'); } catch { /* */ }
	const P = CanvasRenderingContext2D.prototype, real = P.fillText;
	window.__words = null;
	P.fillText = function (s, x, y, ...rest) {
		const c = this.canvas;
		if (window.__words && c.isConnected && String(s).trim()) {
			const m = this.measureText(s), t = this.getTransform(), r = c.getBoundingClientRect(), k = r.width / c.width;
			const at = (px, py) => [r.left + (t.a * px + t.c * py + t.e) * k, r.top + (t.b * px + t.d * py + t.f) * k];
			const [l, tp] = at(x - m.actualBoundingBoxLeft, y - m.actualBoundingBoxAscent), [rt, b] = at(x + m.actualBoundingBoxRight, y + m.actualBoundingBoxDescent);
			window.__words.push({ n: '"' + s + '"', l, t: tp, r: rt, b, px: parseFloat((/([\d.]+)px/.exec(this.font) || [0, 0])[1]) * t.d * k, a: this.globalAlpha });
		}
		return real.call(this, s, x, y, ...rest);
	};
};
/** What is wrong on the page now. sels: the boxes that must stay apart; words: also the canvas's own. */
async function wrong(page, sels, { words = false, tap = 34, bell = false } = {}) {
	if (bell) await page.evaluate(() => { const bar = document.getElementById('mp-topbar'); if (bar && !document.getElementById('tb-bell')) { const b = document.createElement('button'); b.id = 'tb-bell'; b.style.cssText = 'width:38px;height:38px'; bar.prepend(b); dispatchEvent(new Event('resize')); } });
	return page.evaluate(async (sels, words, tap) => {
		const frame = () => new Promise((r) => requestAnimationFrame(r)), out = [], it = [];
		await frame(); await frame();
		for (const e of new Set(sels.flatMap((s) => [...document.querySelectorAll(s)]))) {
			const r = e.getBoundingClientRect(), c = getComputedStyle(e);
			if (!r.width || !r.height || c.visibility === 'hidden' || +c.opacity === 0) continue;
			if (!e.matches('canvas, button, a') && e.id && !e.textContent.trim() && !e.children.length) continue;   // (a line with nothing in it)
			if (e.closest('[data-scrolls]')) continue;
			const n = e.id || e.className || e.textContent.slice(0, 16);
			it.push({ n, l: r.left, t: r.top, r: r.right, b: r.bottom, e });
			if (e.matches('button, a') && (r.height < tap - 0.5 || r.width < tap - 0.5)) out.push(`small button ${n} ${Math.round(r.width)}x${Math.round(r.height)}`);
		}
		if (words) {
			window.__words = []; await frame(); await frame(); const w = window.__words; window.__words = null;
			const seen = new Map(); for (const x of w) if (x.a > 0.3) seen.set(x.n.replace(/\d/g, '0') + Math.round(x.t / 4), x);   // (a word and its shadow are one, and so is a clock that ticks)
			if (!seen.size) out.push('no words drawn');
			for (const x of seen.values()) { it.push(x); if (x.px < 10.7) out.push(`tiny ${x.n} ${x.px.toFixed(1)}px`); }
		}
		for (const a of it) if (a.l < -1 || a.t < -1 || a.r > innerWidth + 1 || a.b > innerHeight + 1) out.push(`cut off ${a.n} ${[a.l, a.t, a.r, a.b].map(Math.round)}`);
		for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) {
			const a = it[i], b = it[j];
			if (a.n === b.n || (a.e && b.e && (a.e.contains(b.e) || b.e.contains(a.e)))) continue;
			const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
			if (w > 1 && h > 1) out.push(`${a.n} over ${b.n} ${Math.round(w)}x${Math.round(h)}`);
		}
		return out;
	}, sels, words, tap);
}
async function eachSize(game, url, run) {
	if (ONLY.length && !ONLY.includes(game)) return;
	for (const [size, [width, height]] of Object.entries(SIZES)) {
		const ctx = await browser.createBrowserContext(), page = await ctx.newPage(), errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		await page.setViewport({ width, height, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
		await page.evaluateOnNewDocument(HOOK);
		await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 60000 });
		const look = async (what, sels, opts) => {
			const bad = await wrong(page, sels, opts);
			if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${game}_${size}_${what}.png`.replace(/[ ,]+/g, '_')) });
			A(!bad.length, `${game}, ${size}, ${what}: nothing overlaps, is cut off or is too small`, bad.slice(0, 8).join(' | '));
		};
		try { await run({ page, F: (f, ...a) => page.evaluate(f, ...a), look, size, upright: height > width, press: (s) => page.evaluate((s) => document.querySelector(s).click(), s) }); } catch (e) { A(false, `${game}, ${size}: plays through`, e.message); }
		A(!errors.length, `${game}, ${size}: no errors`, errors.slice(0, 2).join(' | '));
		await ctx.close();
	}
}
const BAR = ['#mp-topbar button'];

// ---------------------------------------------------------------- Pocket Enhanced: every menu, and a match
await eachSize('pocket', '/pocketenhanced/?seed=phone', async ({ page, F, look, press, upright }) => {
	await page.waitForFunction(() => window.__pocket && window.__pocket.ready, { timeout: 60000 }); await sleep(800);
	const menu = async (what) => {
		await look(what, [...BAR, '#stage .modal-box'], { bell: true });
		const m = await F(() => { const box = document.querySelector('#stage .modal-box').getBoundingClientRect(), sizes = [], low = []; const w = document.createTreeWalker(document.querySelector('#stage .modal-box'), NodeFilter.SHOW_TEXT);
			for (let t; (t = w.nextNode());) { const e = t.parentElement, r = e.getBoundingClientRect(); if (!t.data.trim() || !r.width || e.closest('.pe-card, .pe-pack, svg, [aria-hidden="true"]')) continue; sizes.push([parseFloat(getComputedStyle(e).fontSize) * (r.width / (e.offsetWidth || r.width)), t.data.trim().slice(0, 20)]); }
			for (const b of document.querySelectorAll('#stage .modal-box button.btn')) { const r = b.getBoundingClientRect(); if (r.width && r.height < 33.5) low.push(b.textContent.trim().slice(0, 16) + ' ' + Math.round(r.height)); }
			return { tiny: sizes.filter(([n]) => n < 10.9).slice(0, 4), low: low.slice(0, 4), on: box.left >= -1 && box.right <= innerWidth + 1, wide: document.documentElement.scrollWidth - innerWidth }; });
		A(!m.tiny.length && !m.low.length && m.on && m.wide <= 0, `pocket, ${what}: its words are 11px or more, its buttons 34px tall or more, nothing wider than the screen`, JSON.stringify(m));
	};
	await menu('menu');
	for (const k of ['new', 'solo', 'packs', 'decks', 'daily', 'options', 'how']) {
		await F(() => window.__pocket.menu()); await sleep(120); await press(`#stage [data-k="${k}"]`); await sleep(400); await menu(k);
	}
	await F(() => { window.__pocket.fast(true); window.__pocket.start({ players: 2, seed: 'touch', easy: true }); }); await sleep(1500);
	await look('match', [...BAR, '.pe-cmd .btn', '.pe-head'], { bell: true });
	const log = await F(() => { const bar = document.getElementById('mp-topbar').getBoundingClientRect(), r = document.createRange(); return [...document.querySelectorAll('.pe-table > .pe-log div')].filter((d) => d.getBoundingClientRect().width).map((d) => { r.selectNodeContents(d); return Math.round(bar.left - r.getBoundingClientRect().right); }); });
	A(upright || (log.length && Math.min(...log) >= 0), 'pocket, match sideways: the words of the log end before the corner buttons', JSON.stringify(log));
});

// ---------------------------------------------------------------- Flatlands: the view, and its panels
const FL = ['#fl-stick', '.fl-tb'];
await eachSize('flatlands', '/flatlands/?seed=7&calm=1', async ({ page, F, look, press, upright }) => {
	await page.waitForFunction(() => window.__flatlands && window.__flatlands.state(), { timeout: 60000 });
	await page.touchscreen.tap(20, 300); await sleep(1500);
	await look('play', [...BAR, ...FL], { words: true }); await look('play, signed in', [...BAR, ...FL], { words: true, bell: true });
	const wide = await F(() => { const r = document.getElementById('fl-canvas').getBoundingClientRect(); return r.width / innerWidth; });
	A(!upright || wide > 0.98, 'flatlands upright: the view is as wide as the screen', String(wide));
	await press('#fl-pack-btn'); await sleep(300); await look('pack', [...BAR, '#fl-pack .fl-panel']);
	await F(() => window.__flatlands.pack.close()); await F(() => window.__flatlands.pause()); await sleep(200); await look('paused', [...BAR, '#fl-pause .fl-panel'], { bell: true });
	await press('#fl-how'); await sleep(200); await look('controls', [...BAR, '#fl-pause .fl-panel'], { bell: true });
	await press('#fl-help-back'); await F(() => window.__flatlands.showMap()); await sleep(300); await look('map', [...BAR, '#fl-map .fl-panel'], { bell: true });
});

// ---------------------------------------------------------------- Descent: the same, and its light
const DS = ['#ds-stick', '.ds-tb'];
await eachSize('descent', '/descent/?seed=7', async ({ page, F, look, press }) => {
	await page.waitForFunction(() => window.__descent && window.__descent.state(), { timeout: 60000 });
	await page.touchscreen.tap(20, 300); await sleep(1200);
	await look('play', [...BAR, ...DS], { words: true }); await look('play, signed in', [...BAR, ...DS], { words: true, bell: true });
	/** How light the middling pixel of the cave is, 0 to 255, away from the words and the lantern. */
	const light = () => F(async () => { await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); const c = document.getElementById('ds-canvas'), h = Math.round(c.width * 9 / 16), d = c.getContext('2d').getImageData(0, Math.round(h * 0.55), c.width, Math.round(h * 0.4)).data, v = []; for (let i = 0; i < d.length; i += 64) v.push(d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11); v.sort((a, b) => a - b); return v[Math.floor(v.length * 0.5)]; });
	const lit = await light(); await F(() => { window.__descent.state().lvl.feature = 'pitch dark'; }); await sleep(150); const dark = await light();
	A(lit > 30 && dark < 12, 'descent: the cave is light enough to see, and a pitch dark level stays dark', JSON.stringify([lit, dark]));
	await F(() => window.__descent.pause()); await sleep(200); await look('paused', [...BAR, '#ds-pause .ds-panel'], { bell: true });
	await press('#ds-how'); await sleep(200); await look('controls', [...BAR, '#ds-pause .ds-panel'], { bell: true });
	await press('#ds-help-back'); await F(() => { window.__descent.resume(); window.__descent.toCamp(); }); await sleep(900); await look('camp', [...BAR, '.ds-overlay:not([hidden]) .ds-panel'], { bell: true });
});

// ---------------------------------------------------------------- b333ps: everything its HUD can say at once
const B3 = ['#b3-hud > *', '#b3-wheel', '.b3-tb', '#b3-tips', '#b3-task', '#b3-sky', '#b3-pop', '#b3-map', '#b3-menu-btn', '#b3-back-btn', '#b3-out-btn', '#b3-phone-btn', '#b3-room-btn'];
await eachSize('b333ps', '/b333ps/city.html', async ({ page, F, look, size }) => {
	await page.waitForFunction(() => window.__b333psCity && window.__b333psCity.frames().frames > 2, { timeout: 120000 });
	await look('menu', [...BAR, '.b3-overlay:not([hidden]) .b3-panel'], { bell: true });
	await F(() => { const C = window.__b333psCity; C.calm(); const b = document.getElementById('b3-close'); if (b && b.offsetWidth) b.click(); document.body.classList.add('b3-touch-on');
		const O = C.orders, q = C.car.pose(), you = { x: q.x, z: q.z }; for (let i = 0; i < 4000 && !O.offers.length; i++) O.tick(you); O.accept(O.offers[0].id ?? O.offers[0]); });
	await sleep(600);
	await F(() => { document.getElementById('b3-room-btn').hidden = false; const pop = document.getElementById('b3-pop');
		setInterval(() => { document.getElementById('b3-sky').textContent = 'Rain · Dinner rush: tips x1.5'; document.getElementById('b3-tips').textContent = '$1,234.50'; pop.textContent = 'Cancelled! You eat it  -$3.50'; pop.classList.add('b3-on'); }, 1); });
	await sleep(500);
	await look('driving', [...BAR, ...B3]); await look('driving, signed in', [...BAR, ...B3], { bell: true });
	// (the order phone, with a fresh offer: what you answer it with is on the screen without scrolling)
	const yes = await F(async () => { const C = window.__b333psCity, O = C.orders, q = C.car.pose(); O.now = null; for (let i = 0; i < 4000 && !O.offers.length; i++) O.tick({ x: q.x, z: q.z }); document.getElementById('b3-phone-btn').click(); await new Promise((r) => setTimeout(r, 500));
		const box = document.getElementById('b3-phone').getBoundingClientRect(), b = [...document.querySelectorAll('#b3-phone button')].find((e) => /^Accept/.test(e.textContent.trim())), r = b && b.getBoundingClientRect(); return { box: [box.left, box.top, box.right, box.bottom].map(Math.round), b: r && [r.top, r.bottom].map(Math.round), ok: !!r && r.top >= box.top && r.bottom <= Math.min(box.bottom, innerHeight) }; });
	A(yes.ok, `b333ps, ${size}: the order phone shows Accept without scrolling`, JSON.stringify(yes));
	await look('order phone', [...BAR, '#b3-phone', '#b3-back-btn', '#b3-phone-btn'], { bell: true });
});

await browser.close(); server.close();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
