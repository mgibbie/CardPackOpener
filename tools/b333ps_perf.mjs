// tools/b333ps_perf.mjs — how long a tick and a frame of the city take on a phone-sized screen with the processor
// slowed (Plans/B333PS_SIMULATOR_PLAN.md stage 1: "Drive the whole region at 30 fps on a phone").
//   node tools/b333ps_perf.mjs [slowdown=4]
// A TICK is the rules: the car, the physics of the whole city, the traffic (1/60 s of game). It is all processor, so
// slowing the processor is a fair stand-in for a phone. A FRAME's drawing has two halves: the page's (getting the frame
// ready and handing it over), which is timed here, and the graphics chip's, which CAN NOT be measured in a headless
// test (there is no chip: Chrome draws in software, on another thread). So this does not prove a frame rate on a real
// phone. What it gives for the chip's half is what the chip is asked for, exactly: the draw calls and the triangles.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import puppeteer from 'puppeteer-core';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), SLOW = Number(process.argv[2]) || 4;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); if (u.startsWith('/api/')) { res.writeHead(200); res.end('{}'); return; } fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'application/octet-stream' }); res.end(d); }); });
await new Promise((r) => server.listen(9699, r));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p)), headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const t0 = Date.now();
await page.goto('http://localhost:9699/b333ps/city.html');
await page.waitForFunction(() => window.__b333psCity && window.__b333psCity.frames().frames > 3, { timeout: 90000 });
const loadMs = Date.now() - t0;
const cdp = await page.createCDPSession(); await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
const r = await page.evaluate(() => {
	const C = window.__b333psCity; C.openPanel();   // (the page's own loop waits; this is the clock)
	const ticks = [], draws = [];
	for (let i = 0; i < 600; i++) { const a = performance.now(); C.drive(1, { gas: 1, steer: Math.sin(i / 40) * 0.6 }); const b = performance.now(); ticks.push(b - a); }
	// (drive() draws once after its ticks: timed apart, by drawing with no tick)
	for (let i = 0; i < 60; i++) { const a = performance.now(); C.drive(0); draws.push(performance.now() - a); }
	const tickOnly = ticks.map((t, i) => Math.max(0, t - draws[i % draws.length]));
	const stat = (l) => { const s = [...l].sort((a, b) => a - b); return { median: s[Math.floor(s.length / 2)], p95: s[Math.floor(s.length * 0.95)], worst: s[s.length - 1] }; };
	return { tick: stat(tickOnly), draw: stat(draws), f: C.frames(), colliders: C.colliders, cars: C.traffic.cars.length, buildings: C.plan.buildings.length, speed: C.state().speed };
});
const f = (n) => n.toFixed(1);
console.log(`Pawtucket, 844 x 390 at 2x, the processor ${SLOW} times slower:`);
console.log(`  a tick (car + ${r.colliders} solid things + ${r.cars} other cars): median ${f(r.tick.median)} ms, 95th ${f(r.tick.p95)} ms, worst ${f(r.tick.worst)} ms   (a frame at 30 fps has 33.3 ms, and holds 2 ticks)`);
console.log(`  the page's half of drawing a frame: median ${f(r.draw.median)} ms, 95th ${f(r.draw.p95)} ms
  what the graphics chip is asked for (not timed here): ${r.f.calls} draw calls, ${r.f.triangles} triangles, for ${r.buildings} buildings`);
console.log(`  the page was ready ${loadMs} ms after it was asked for (unslowed)`);
await browser.close(); server.close();
