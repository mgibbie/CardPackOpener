// flatlands_perf.mjs — Flatlands on a phone's profile (plan stage 1: "60 fps on the phone profile with a full screen
// of tiles"): the page in a phone-sized window (844 x 390 at 3x) with the processor slowed, and what a frame (a tick
// of the rules and a draw) costs, in the open and deep underground. A frame is 16.7 ms.
// This is a measurement, not a gate suite: it depends on the machine's graphics (a runner with no graphics card takes
// 30 times longer). overworld/tests/flatlands_page_test.mjs checks what does not: that drawing is cached.
//   node tools/flatlands_perf.mjs [--slow 4]      (4 = a mid phone; 6 = an old one)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), at = process.argv.indexOf('--slow'), RATE = at > 0 ? Number(process.argv[at + 1]) || 4 : 4;
const puppeteer = createRequire(path.join(ROOT, 'overworld/tests/x.cjs'))('puppeteer-core');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(9693, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
await page.goto('http://localhost:9693/flatlands/?seed=7', { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => window.__flatlands && window.__flatlands.state(), { timeout: 20000 });
const cdp = await page.createCDPSession();
await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
const out = await page.evaluate(() => {
	const f = window.__flatlands, s = f.state(), E = f.E; f.pause();
	const bench = (names) => { const ms = []; for (let i = 0; i < 240; i++) { const t0 = performance.now(); f.tick(1, names); f.draw(); ms.push(performance.now() - t0); } ms.sort((a, b) => a - b); return { median: ms[120], p95: ms[228] }; };
	const open = bench('right');
	for (let i = 0; i < 2500; i++) { const ty = Math.floor((s.p.y + E.M.H) / 4096), x0 = Math.floor(s.p.x / 4096), x1 = Math.floor((s.p.x + E.M.W - 1) / 4096); f.tick(1, 'use', { tx: s.tiles.get(x0, ty) ? x0 : x1, ty }); }
	return { scale: f.scale(), open, deep: bench('left'), depth: Math.floor(s.p.y / 4096) - s.spawn.y };
});
console.log(`Flatlands, 844 x 390 at ${out.scale}x, the processor slowed ${RATE} times (a frame is 16.7 ms):`);
console.log(`  in the open        median ${out.open.median.toFixed(1)} ms, 95th percentile ${out.open.p95.toFixed(1)} ms`);
console.log(`  ${out.depth} tiles down     median ${out.deep.median.toFixed(1)} ms, 95th percentile ${out.deep.p95.toFixed(1)} ms`);
await browser.close(); server.close();
