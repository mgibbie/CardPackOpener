// solo_game_lib.mjs — what the solo run games' browser suites share (Marblefall and the games made after it): a static
// server for a GUEST (every account call refused), the REAL account handler (server/mp.mjs, bundled, over sqlite) for
// two friends, and a page opened as a desktop, a phone, a keyboard or a controller player. The game is named by its
// folder: its page is /<id>/ and its test hook window.__<id>.
import fs from 'fs';
import os from 'os';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(100); } return false; }
export function counter() {
	const c = { pass: 0, fail: 0 };
	c.A = (ok, m, extra) => { if (ok) { c.pass++; console.log('ok  - ' + m); } else { c.fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 700) : '')); } };
	c.done = () => { console.log(`\n${c.pass} passed, ${c.fail} failed`); process.exit(c.fail ? 1 : 0); };
	return c;
}
export const DESKTOP = { width: 1366, height: 860, deviceScaleFactor: 1 };
export const PORTRAIT = { width: 390, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
export const LANDSCAPE = { width: 820, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
// the owner's Nintendo layout (site/gamepad.js): the right face button confirms
export const PAD = { confirm: 1, cancel: 0, secondary: 3, context: 2, prev: 4, next: 5, menu: 9, up: 12, down: 13, left: 14, right: 15 };
export const KEY = { confirm: 'KeyZ', cancel: 'KeyX', secondary: 'KeyC', context: 'KeyV', prev: 'KeyQ', next: 'KeyE', menu: 'Enter', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.txt': 'text/plain' };
function serveFile(u, res) {
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
}
/** A static server where nobody is signed in: every /api/ call is refused. */
export async function guestServer(port) {
	const server = http.createServer(async (req, res) => {
		const u = decodeURIComponent(req.url.split('?')[0]);
		if (u.startsWith('/api/')) { for await (const _ of req) { /* drain */ } res.writeHead(401, { 'content-type': 'application/json' }); res.end('{"error":"not logged in"}'); return; }
		serveFile(u, res);
	});
	await new Promise((r) => server.listen(port, r));
	return server;
}
/** The real handler over sqlite behind a static server. -> {server, call(action, body, token), log: [{action, body, auth, at}], register(name)} */
export async function realServer(port) {
	const { DatabaseSync } = await import('node:sqlite');
	const { buildSync } = await import('esbuild');
	const sqlite = new DatabaseSync(':memory:');
	sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
	const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql); const bound = []; const api = { bind(...a) { bound.length = 0; bound.push(...a); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; } };
	const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-solo-e2e-')), 'mp.bundle.mjs');
	buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
	const { default: handler } = await import(pathToFileURL(bundle).href);
	let ipN = 0;
	const call = async (action, body = {}, token) => {
		const req = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.9.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) });
		return (await handler(req, { MP_DB })).json();
	};
	const log = [];
	const server = http.createServer(async (req, res) => {
		const u = decodeURIComponent(req.url.split('?')[0]);
		if (u === '/api/mp') {
			let raw = ''; for await (const c of req) raw += c;
			try { const b = JSON.parse(raw); log.push({ action: String(b.action), body: b, auth: String(req.headers.authorization || ''), at: Date.now() }); } catch { /* not JSON */ }
			const request = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.8.0.' + (req.socket.remotePort % 250 + 1), ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}) }, body: raw });
			try { const r = await handler(request, { MP_DB }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); } catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
			return;
		}
		serveFile(u, res);
	});
	await new Promise((r) => server.listen(port, r));
	const tokens = {};
	const register = async (name) => { tokens[name] = (await call('register', { username: name, password: 'solo-e2e-pass' })).token; return tokens[name]; };
	return { server, call, log, tokens, register, sqlite };   // (sqlite: a test may set a row up)
}
export const launch = () => puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });   // (the software renderer: a runner without a GPU still has WebGL; poketactica_auto_test failed on one that had none)

/**
 * Open /<id>/<query> in its own browser context. opts: {vp, pad, storage: {key: value}, account: {token, state}}.
 * -> {page, errors, ready(), ev(fn, ...args), has(sel), inView(sel), click(sel), key(action), tap(action), press(action, how)}
 */
export async function openGame(browser, port, id, query = '', opts = {}) {
	const vp = opts.vp || DESKTOP;
	const ctx = await browser.createBrowserContext();
	const page = await ctx.newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.evaluateOnNewDocument((pad, storage, account) => {
		try {
			localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('micatro_music', '0');
			for (const [k, v] of Object.entries(storage || {})) if (localStorage.getItem(k) == null || !sessionStorage.getItem('__seeded')) localStorage.setItem(k, v);
			sessionStorage.setItem('__seeded', '1');
			if (account) { localStorage.setItem('magepunk_mp_token_v1', account.token); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(account.state)); }
		} catch { /* ignore */ }
		const p = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
		window.__owFakePads = pad ? [p] : []; window.__pad = p;
	}, !!opts.pad, opts.storage || null, opts.account || null);
	await page.goto(`http://localhost:${port}/${id}/${query}`, { waitUntil: 'domcontentloaded' });
	const t = { ctx, page, errors, vp };
	t.ready = () => waitFor(() => page.evaluate((id) => !!(window['__' + id] && window['__' + id].ready), id), 25000);
	t.ev = (fn, ...args) => page.evaluate(fn, ...args);
	t.has = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }, sel);
	// wholly inside the window, as it stands (nothing scrolled for it)
	t.inView = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; }, sel);
	t.center = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'center', inline: 'center' }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, sel);
	// (a dialog rises into place: the click waits until the control has stopped moving)
	t.still = (sel) => page.evaluate((s) => { for (let e = document.querySelector(s); e && e.getAnimations; e = e.parentElement) if (e.getAnimations().some((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity)) return false; return true; }, sel);
	t.click = async (sel) => { await waitFor(() => t.still(sel), 1500); let c = await t.center(sel); if (!c) return false; let c2 = c; for (let i = 0; i < 15; i++) { await sleep(60); c2 = await t.center(sel); if (!c2) return false; if (Math.abs(c2[0] - c[0]) < 0.5 && Math.abs(c2[1] - c[1]) < 0.5) break; c = c2; } if (vp.hasTouch) await page.touchscreen.tap(c2[0], c2[1]); else await page.mouse.click(c2[0], c2[1]); await sleep(200); return true; };
	t.key = async (action, ms = 110) => { await page.keyboard.press(KEY[action] || action); await sleep(ms); };
	t.hold = (b, on) => page.evaluate((b, on) => { window.__pad.buttons[b] = { pressed: on, value: on ? 1 : 0, touched: on }; window.__pad.timestamp++; }, b, on);
	t.frames = () => page.evaluate(() => Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), new Promise((r) => setTimeout(r, 1000))])).catch(() => {});
	t.tap = async (action) => { const b = PAD[action]; await t.hold(b, true); await sleep(90); await t.frames(); await t.hold(b, false); await t.frames(); await sleep(140); };
	t.press = (action, how) => (how === 'pad' ? t.tap(action) : t.key(action));
	t.close = () => ctx.close();
	return t;
}
