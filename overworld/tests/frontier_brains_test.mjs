// frontier_brains_test.mjs — every Frontier Brain has a picture (overworld/ow_brains.js), and it is shown where the Brain
// is met: over the text box when one blocks your path and when one is beaten, and on the Battle Factory's own screens (the
// wait before the Factory Head's battle, the road to the next one, the win and the loss). On a wide page and a phone's.
//   node overworld/tests/frontier_brains_test.mjs      (SHOTS=<folder> keeps a screenshot of each)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.wav': 'audio/wav' };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	fs.readFile(path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(u) || '.html'] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(0, r));
const BASE = `http://localhost:${server.address().port}/overworld/index.html`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const MON = { speciesId: 'metagross', name: 'METAGROSS', level: 60, gender: 'M', ability: 'Clear Body', types: ['Steel', 'Psychic'], ivs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }, stats: { hp: 210, atk: 200, def: 180, spa: 150, spd: 150, spe: 130 }, maxHP: 210, curHP: 210, moves: [{ id: 'psychic', name: 'Psychic', pp: 10, maxpp: 10 }], exp: 200000 };
const SAVE = { magepunk_party_v1: JSON.stringify([MON]), magepunk_region: 'HOENN', magepunk_mp_token_v1: 'guest-nouser-token' };

/** Before the page: its save, and a note of every Brain picture drawn: { id: { x, y, w, h, cw, ch } }, the last of each. */
const before = save => {
	try { for (const k in save) localStorage.setItem(k, save[k]); } catch { }
	const seen = window.__brains = {}, draw = CanvasRenderingContext2D.prototype.drawImage;
	CanvasRenderingContext2D.prototype.drawImage = function (img, ...a) {
		const m = /people_extra\/brain_(\w+)\.png/.exec(img?.src || '');
		if (m) (seen[m[1]] ||= []).push({ x: a[4], y: a[5], w: a[6], h: a[7], cw: this.canvas.width, ch: this.canvas.height });
		return draw.call(this, img, ...a);
	};
};
const errors = [];
let browser;
const shot = async (p, name) => { if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, `brain_${name}.png`) }); };
const clear = p => p.evaluate(() => { for (const k in window.__brains) delete window.__brains[k]; });
/** The pictures drawn over the next moments: { id: the last box }, only those wholly on the canvas. */
async function drawn(p) {
	await clear(p); await sleep(250);
	return p.evaluate(() => Object.fromEntries(Object.entries(window.__brains).map(([k, l]) => [k, l[l.length - 1]]).filter(([, b]) => b.x >= 0 && b.y >= 0 && b.x + b.w <= b.cw && b.y + b.h <= b.ch)));
}
async function open(viewport, query) {
	const ctx = await browser.createBrowserContext(), p = await ctx.newPage();
	await p.setViewport(viewport);
	p.on('pageerror', e => errors.push('pageerr: ' + e.message));
	await p.evaluateOnNewDocument(before, SAVE);
	await p.goto(BASE + query, { waitUntil: 'domcontentloaded' });
	await p.waitForFunction(() => window.__ow?.Frontier && window.__ow.battle?.data && window.__ow.startFacility, { timeout: 60000 });
	return { ctx, p };
}
const WIDE = { width: 1280, height: 860 }, PHONE = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };

try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'], protocolTimeout: 300000 });

	// ---------- in the overworld: each Brain, as it blocks the path ----------
	for (const [size, view] of [['wide', WIDE], ['phone', PHONE]]) {
		const { ctx, p } = await open(view, '?map=LittlerootTown');
		const brains = await p.evaluate(() => { window.__ow.Badges.crown('HOENN'); return window.__ow.Frontier.BRAINS; });
		const ids = Object.keys(brains);
		if (size === 'wide') A(ids.length === 7 && ids.every(id => { const f = path.join(ROOT, 'overworld/people_extra', `brain_${id}.png`); if (!fs.existsSync(f)) return false; const b = fs.readFileSync(f); return b.readUInt32BE(16) === 16 && b.readUInt32BE(20) === 32 && b.includes('tRNS'); }), 'each of the seven Brains has a 16 x 32 sheet with a clear background');
		for (const id of size === 'wide' ? ids : ['pyramid']) {
			await p.waitForFunction(() => window.__ow.world.current && !window.__ow.battle.active, { timeout: 60000 });
			// up to the Brain: the rounds before are won, the talk on the way is read
			const said = await p.evaluate(async id => {
				const ow = window.__ow, d = ow.dialog, wait = ms => new Promise(r => setTimeout(r, ms));
				ow.frontier.active = false; if (d.blocking) d.open('');   // (dropped, not closed: closing the challenge starts its battle)
				ow.startFacility(id);
				const cfg = ow.frontier.cfg; ow.frontier.streak = Number.isFinite(cfg.rounds) ? cfg.rounds - 1 : 6;
				for (let i = 0; i < 200; i++) { const t = d.pages ? d.pages.flat().join(' ') : ''; if (/BRAIN/.test(t)) { d.revealed = 999; return t; } if (d.blocking) d.key('z'); await wait(40); }
				return '';
			}, id);
			const see = await drawn(p);
			A(said.includes(brains[id].name) && Object.keys(see).join() === id && see[id].h > 60, `${size}: ${brains[id].name} of the ${id} stands over the challenge`, JSON.stringify([said, see]));
			await shot(p, `${size}_${id}`);
			if (id !== 'tower' && size === 'wide') continue;
			// beaten: there again for the symbol, gone with the next text
			await p.evaluate(async () => {
				const ow = window.__ow, d = ow.dialog, wait = ms => new Promise(r => setTimeout(r, ms));
				for (let i = 0; i < 200 && !ow.battle.active; i++) { if (d.blocking) d.key('z'); await wait(40); }
				ow.battle.finish('victory');
				for (let i = 0; i < 200; i++) { if (d.pages && /you defeated/.test(d.pages.flat().join(' '))) return; await wait(40); }
			});
			const won = await drawn(p); await shot(p, `${size}_${id}_won`);
			A(Object.keys(won).join() === id, `${size}: and stands there beaten`, JSON.stringify(won));
			await p.evaluate(async () => { const d = window.__ow.dialog; for (let i = 0; i < 20 && d.pages && /defeated|SYMBOL/.test(d.pages.flat().join(' ')); i++) { d.key('z'); await new Promise(r => setTimeout(r, 40)); } });
			const next = await drawn(p);
			A(await p.evaluate(() => window.__ow.dialog.blocking) && !Object.keys(next).length, `${size}: the next text has no picture`, JSON.stringify(next));
		}
		await ctx.close();
	}

	// ---------- the standalone Battle Factory ----------
	for (const [size, view] of [['wide', WIDE], ['phone', PHONE]]) {
		const { ctx, p } = await open(view, '?factory=1');
		const inBattle = () => p.waitForFunction(() => window.__ow.battle.active && window.__ow.battle.active.phase !== 'flash', { timeout: 60000 });
		const finish = async r => { await inBattle(); await sleep(200); await p.evaluate(r => window.__ow.battle.finish(r), r); await p.waitForFunction(() => window.__ow.factoryScreen.open && !window.__ow.battle.blocking, { timeout: 15000 }); await sleep(150); };
		await inBattle(); await p.evaluate(() => { window.__ow.frontier.streak = 5; });
		await finish('victory');
		let see = await drawn(p); await shot(p, `${size}_road`);
		A(see.factory, `${size}: the Factory Head waits at the end of the road to the symbol`, JSON.stringify(see));
		// the wait before the battle: held open by hand (it is only up while the sprites load)
		await p.evaluate(async () => { const W = await import('./ow_factory.js'), c = document.getElementById('screen'); window.__brains.factory = []; window.__ow.factoryScreen.open = false; W.drawFactoryWait(c.width, c.height); window.__wait = [window.__brains.factory.slice(), c.toDataURL()]; window.__ow.factoryScreen.open = true; });
		const wait = await p.evaluate(() => window.__wait);
		if (process.env.SHOTS) fs.writeFileSync(path.join(process.env.SHOTS, `brain_${size}_wait.png`), Buffer.from(wait[1].split(',')[1], 'base64'));
		A(wait[0].length === 1 && wait[0][0].h > 60, `${size}: and on the screen before the battle`, JSON.stringify(wait[0]));
		await p.evaluate(() => { window.__ow.frontierNext?.() ?? window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z' })); });
		await finish('victory');
		await clear(p); await sleep(250); await shot(p, `${size}_symbol`);
		const n = await p.evaluate(() => [window.__ow.factoryScreen.symbol, new Set((window.__brains.factory || []).map(b => Math.round(b.x) + ',' + Math.round(b.y))).size]);
		A(n[0] === 'silver' && n[1] === 2, `${size}: beaten, with the symbol, and again at the end of the next road`, JSON.stringify(n));
		await ctx.close();
	}
	A(errors.length === 0, 'no uncaught client errors', errors.slice(0, 4).join(' | '));
} catch (e) {
	A(false, 'harness crashed: ' + e.message); console.error(e);
}
await browser?.close(); server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
