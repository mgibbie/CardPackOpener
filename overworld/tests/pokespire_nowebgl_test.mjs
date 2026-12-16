// pokespire_nowebgl_test.mjs — A DEVICE WITH NO WEBGL (owner: "new look cant need a graphics card").
// REGRESSION (gate runs 49806905289 and 49842772705): on a runner whose Chrome had no WebGL, the page asked the 3D
// library for a picture anyway; the library wrote "A WebGL context could not be created" to the console as an error,
// and every Pokespire suite that reads the console failed ("no page errors"). The page fell back to its 2D canvas
// all along. Now it asks the browser first, says why it stays on the 2D canvas, and writes no error.
// Here Chrome is started with WebGL switched off.
//
//   node overworld/tests/pokespire_nowebgl_test.mjs
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 8708;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(40); } return false; }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-3d-apis', '--disable-gpu'] });
try {
	const page = await browser.newPage();
	await page.setViewport({ width: 1400, height: 900 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
	A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), 'the page is ready');
	const gl = await page.evaluate(() => { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); });
	A(gl === false, '(this Chrome has no WebGL)', gl);
	const up = await page.evaluate(() => Promise.race([window.__pokespire.stageReady(), new Promise((r) => setTimeout(() => r('late'), 8000))]));
	A(up === false, 'the fight\'s scene stays on its 2D canvas', up);
	const again = await page.evaluate(() => window.__pokespire.stageUp());
	A(again === false, 'and asked again, it says no again', again);
	// (a fight is drawn, on the 2D canvas)
	const drawn = await page.evaluate(async () => {
		const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
		P.newRun(''); for (let i = 0; i < 100 && !(P.view() && P.view().phase === 'starter'); i++) await wait(50);
		P.act({ t: 'pick', i: 0 }); await wait(300);
		const map = !!document.querySelector('.ps-node');
		P.act(P.legal().find((x) => x.t === 'go')); await wait(600);
		return { map, phase: P.run().phase, units: document.querySelectorAll('.ps-unit').length, three: !!document.querySelector('canvas[data-renderer="3d"]') };
	});
	A(drawn.map && drawn.units >= 2 && !drawn.three, 'the map and a fight are drawn without it', drawn);
	await sleep(500);
	A(errors.length === 0, 'and the page writes no error about it', errors.slice(0, 3).map((e) => e.slice(0, 160)));
} finally {
	await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
