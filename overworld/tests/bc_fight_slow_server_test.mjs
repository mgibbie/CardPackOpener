// bc_fight_slow_server_test.mjs — Lorequest's Fight! boots the next fight promptly whatever the server does (instinctgauntlet,
// 2026-11-15..23: "clicking Fight on the pre-fight screen freezes the tab (4 occurrences)", "intermittent blank transition after
// New Run / Fight", each with the "Having trouble reaching the server" banner about).
// Fight! reloads the page. Its boot waited for classes.json, fetched late, behind the top bar's server calls: with a slow server
// those held every connection for their 20 s time-out. Then it waited for the server's copy of the run (run-load), up to 20 s
// more. A blank "Shuffling the card library" for 40 s and more. Now classes.json is preloaded with cards.json, and a Fight! boot
// waits FIGHT_LOAD_WAIT_MS (4 s) for run-load before going on with its own copy, the one this tab saved a moment before.
//   For a server that answers, one that answers 503 to everything, and one that never answers (each call stalls 30 s):
//   * a run is started, its first fight won, a loot taken; on the pre-fight screen, the server turns; Fight!
//   * the next fight is on the screen within 10 s, and the page answers all the while
//   node overworld/tests/bc_fight_slow_server_test.mjs
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 8879;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const STATE = { username: 'lqf', friendCode: 'LQF000', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 }, gold: 0 };
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const waitFor = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = await fn(); if (v) return v; } catch { /* retry */ } await sleep(250); } return false; };

let trouble = null;   // null: the server answers; '503': it fails every call; 'stall': no call ever answers
const server = http.createServer(async (q, r) => {
	const u = decodeURIComponent(q.url.split('?')[0]);
	if (u === '/api/mp') {
		let b = ''; for await (const c of q) b += c; let body = {}; try { body = JSON.parse(b || '{}'); } catch { /* none */ }
		if (trouble === '503') { r.writeHead(503, { 'content-type': 'text/html' }); r.end('<html>busy</html>'); return; }
		if (trouble === 'stall') { await sleep(30000); }
		r.writeHead(200, { 'content-type': 'application/json' });
		if (body.action === 'run-load') { r.end(JSON.stringify({ runs: {} })); return; }
		r.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [] })); return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); });
});
await new Promise((ok) => server.listen(PORT, ok));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 90000, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });

async function scenario(mode) {
	trouble = null;
	const p = await (await browser.createBrowserContext()).newPage(); await p.setViewport({ width: 1440, height: 900 });
	const errs = []; p.on('pageerror', (e) => errs.push(e.message));
	await p.evaluateOnNewDocument((st) => { if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1'); localStorage.setItem('magepunk_mp_token_v1', 'tok'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); localStorage.setItem('mp_onboarded_v1', '1'); localStorage.setItem('mp_rotate_dismissed', '1'); localStorage.setItem('micatro_sfx', '0'); }, STATE);
	const buttons = () => p.evaluate(() => [...document.querySelectorAll('button')].filter((x) => x.offsetParent).map((x) => x.textContent.trim().slice(0, 40)));
	const click = (re) => p.evaluate((src) => { const rx = new RegExp(src, 'i'); const x = [...document.querySelectorAll('button')].find((b) => b.offsetParent && rx.test(b.textContent)); if (!x) return null; x.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); x.click(); return x.textContent.trim().slice(0, 40); }, re.source);
	const inFight = () => p.evaluate(() => !!(window.__game && window.__game.state && window.__game.state.players && window.__game.state.players.length && window.__game.state.turnNumber >= 1 && !window.__game.state.over));
	await p.goto(`http://localhost:${PORT}/battlecards/index.html?lorequest=1`, { waitUntil: 'domcontentloaded' });
	await waitFor(() => p.evaluate(() => { const o = document.querySelector('.bc-runscreen'); return !!o && o.querySelectorAll('button').length > 2; }), 45000);
	await click(/Play this deck/);
	await sleep(3000);
	for (let i = 0; i < 3 && !(await inFight()); i++) { await click(/No anomaly|Take it on|^Fight/); await sleep(5000); }
	await waitFor(inFight, 45000);
	await sleep(2500); await click(/keep hand/); await sleep(800);
	// the first fight, won
	await p.evaluate(() => { const g = window.__game, s = g.state; s.players[1 - g.HUMAN].life = 0; if (g.E.checkGameOver) g.E.checkGameOver(s); g.pump(); });
	await waitFor(async () => (await buttons()).some((t) => /Take these/.test(t)), 15000);
	await click(/Take these/);
	const pre = await waitFor(async () => (await buttons()).some((t) => /^Fight/.test(t)), 15000);
	A(pre, `[${mode}] a run, its first fight won, a loot taken: the pre-fight screen`, JSON.stringify(await buttons()));
	trouble = mode === 'fine' ? null : mode;
	const t0 = Date.now();
	await click(/^Fight/);
	let booted = false, deaf = 0;
	while (Date.now() - t0 < 10000 && !booted) {
		await sleep(500);
		const ok = await Promise.race([inFight().catch(() => false), sleep(3000).then(() => 'deaf')]);
		if (ok === 'deaf') deaf++; else if (ok) booted = true;
	}
	const secs = ((Date.now() - t0) / 1000).toFixed(1);
	A(booted, `[${mode}] Fight!: the next fight is on the screen within 10 s (${secs} s)`);
	A(deaf === 0, `[${mode}] and the page answers all the while`, deaf);
	A(errs.length === 0, `[${mode}] no page errors`, errs.slice(0, 2).join(' | '));
	trouble = null;
	await p.close();
}
try {
	for (const mode of ['fine', '503', 'stall']) await scenario(mode);
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
