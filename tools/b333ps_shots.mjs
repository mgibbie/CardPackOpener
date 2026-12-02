// tools/b333ps_shots.mjs — screenshots of Beeps (b333ps/beeps.html) from several sides, to look at while shaping the
// model.   node tools/b333ps_shots.mjs <out dir> [maggie]
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import puppeteer from 'puppeteer-core';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = process.argv[2] || 'b333ps-shots';
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.png': 'image/png' };
const server = http.createServer((req, res) => { const u = decodeURIComponent(req.url.split('?')[0]); fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'application/octet-stream' }); res.end(d); }); });
await new Promise((r) => server.listen(9694, r));
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p)), headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); await page.setViewport({ width: 700, height: 800 });
const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const WHO = process.argv[3] === 'maggie' ? 'maggie' : 'beeps';
await page.goto('http://localhost:9694/b333ps/beeps.html?who=' + WHO); await page.waitForFunction(() => window.__b333psBeeps && window.__b333psBeeps.frames() > 3, { timeout: 30000 });
for (const [name, yaw, dist, pose] of [['front', 0, 3.6, 'stand'], ['three', 0.7, 3.6, 'stand'], ['side', 1.57, 3.6, 'stand'], ['back', 3.14, 3.6, 'stand'], ['face', 0.25, 1.9, 'stand'], ['walk', 0.9, 3.8, 'walk'], ['drive', 0.9, 3.4, 'drive']]) {
	await page.evaluate((yaw, dist, pose) => { window.__b333psBeeps.setPose(pose); window.__b333psBeeps.look(yaw, dist); }, yaw, dist, pose);
	await new Promise((r) => setTimeout(r, 350));
	await page.screenshot({ path: path.join(OUT, WHO + '_' + name + '.png') });
}
console.log('errors:', errors.slice(0, 3));
await browser.close(); server.close();
