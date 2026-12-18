// bc_back_button_test.mjs — Battlecards' "← Back" goes back one level (a Lorequest report, 2026-11-23: "Lorequest result Back
// button sends the player to Overworld instead of Lorequest menu").
// Signed in, nav.js sent every page's Back to the overworld, so leaving a Lorequest fight left Lorequest altogether. Now a run
// mode's page (?lorequest, ?dungeon, ... ) goes back to the Battlecards home, where the modes are; any other page signed in still
// goes to the overworld, as before.
//   node overworld/tests/bc_back_button_test.mjs
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 8885;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf' };
const STATE = { username: 'bk', friendCode: 'BK0000', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));

const server = http.createServer((q, r) => {
	const u = decodeURIComponent(q.url.split('?')[0]);
	if (u === '/api/mp') { r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify({ ok: true, state: STATE, runs: {} })); return; }
	if (u.startsWith('/overworld/')) { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<!doctype html><title>overworld</title>'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
await new Promise((ok) => server.listen(PORT, ok));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });

async function backFrom(url, signedIn) {
	const p = await (await browser.createBrowserContext()).newPage(); await p.setViewport({ width: 1280, height: 800 });
	await p.evaluateOnNewDocument((st, on) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); if (on) { localStorage.setItem('magepunk_mp_token_v1', 'tok'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); } localStorage.setItem('mp_onboarded_v1', '1'); }, STATE, signedIn);
	await p.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	for (let i = 0; i < 100 && !(await p.evaluate(() => !!document.getElementById('mp-back')).catch(() => false)); i++) await sleep(150);
	const title = await p.evaluate(() => document.getElementById('mp-back') && document.getElementById('mp-back').title);
	await Promise.all([p.waitForNavigation({ timeout: 15000 }).catch(() => null), p.evaluate(() => document.getElementById('mp-back').click())]);
	await sleep(300);
	const to = new URL(p.url()).pathname;
	await p.close();
	return { to, title };
}
try {
	for (const mode of ['lorequest', 'dungeon']) {
		const r = await backFrom(`/battlecards/index.html?${mode}=1`, true);
		A(r.to === '/battlecards/start.html' && /Battlecards/.test(r.title), `signed in, Back from a ${mode} page goes to the Battlecards home, not the overworld (${r.to})`, JSON.stringify(r));
	}
	const m = await backFrom('/battlecards/index.html?players=2', true);
	A(m.to.startsWith('/overworld/') && /overworld/.test(m.title), `signed in, Back from an ordinary match still goes to the overworld (${m.to})`, JSON.stringify(m));
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
