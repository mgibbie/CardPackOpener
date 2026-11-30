// descent_perf.mjs — Descent on a phone's profile (plan stage 9): the viewer plays the kept full winning run in a
// phone-sized window (844 x 390 at 3x) with the processor slowed, and each level's frame cost is printed.
//   script ms   time spent in the page's own code per frame (the game's ticks + the drawing calls); a frame is 16.7 ms
//   frame gap   time between frames as the browser delivered them (16.7 = 60 a second)
// This is a measurement, not a gate suite: timings on a shared runner would flake. The node budget check is
// overworld/tests/descent_feel_test.mjs.
//   node tools/descent_perf.mjs [--slow 4]      (4 = a mid phone; 6 = an old one)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { pathToFileURL, fileURLToPath } from 'url';
import { createRequire } from 'module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), at = process.argv.indexOf('--slow'), RATE = at > 0 ? Number(process.argv[at + 1]) || 4 : 4;
const puppeteer = createRequire(path.join(ROOT, 'overworld/tests/x.cjs'))('puppeteer-core');
const { WINS } = await import(pathToFileURL(path.join(ROOT, 'overworld/tests/descent_fixtures.mjs')).href);
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(9677, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await page.evaluateOnNewDocument(() => {
	const raf = window.requestAnimationFrame.bind(window);
	window.__cost = []; window.__gap = []; let last = 0;
	window.requestAnimationFrame = (fn) => raf((now) => { const a = performance.now(); fn(now); const b = performance.now(); if (now !== last) { window.__cost.push(b - a); if (last) window.__gap.push(now - last); last = now; } else window.__cost[window.__cost.length - 1] += b - a; });
});
const full = WINS.find((w) => w.id === 'full');
await page.goto('http://localhost:9677/descent/?replay=' + full.replay, { waitUntil: 'load' });
await page.waitForFunction(() => window.__descent && window.__descent.mode === 'replay', { timeout: 30000 });
const cdp = await page.createCDPSession();
await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
console.log('scale', await page.evaluate(() => document.querySelector('canvas').width), 'throttle', RATE);
const q = (a, f) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * f))] : 0; };
let worst = 0;
for (let at = 120; at < full.ticks; at += 560) {
	await page.evaluate((t) => { window.__descent.seek(t); }, at);
	await page.evaluate(() => { document.querySelector('.ds-bar-btn').click(); window.__cost.length = 0; window.__gap.length = 0; });
	await new Promise((r) => setTimeout(r, 2500));
	const r = await page.evaluate(() => { const s = window.__descent.state(); return { cost: window.__cost.slice(5), gap: window.__gap.slice(5), place: window.__descent.E.place(s), playing: window.__descent.playing(), drops: s.drops ? s.drops.length : (s.liquid ? 1 : 0), things: s.things.length }; });
	worst = Math.max(worst, q(r.cost, 0.95));
	const mean = r.cost.reduce((a, b) => a + b, 0) / (r.cost.length || 1);
	console.log(String(at).padStart(5), r.place.padEnd(30), 'script ms mean', mean.toFixed(1), 'p95', q(r.cost, 0.95).toFixed(1), 'max', q(r.cost, 1).toFixed(1), '| frame gap p50', q(r.gap, 0.5).toFixed(1), 'p95', q(r.gap, 0.95).toFixed(1), 'frames', r.cost.length, 'things', r.things, r.playing ? '' : '(stopped)');
}
console.log('worst level, 95th percentile: ' + worst.toFixed(1) + ' ms of a 16.7 ms frame');
await browser.close(); server.close();
