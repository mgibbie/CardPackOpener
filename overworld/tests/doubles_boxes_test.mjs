// doubles_boxes_test.mjs — in a double battle no box may cover a Pokémon, on any screen.
//
// Owner, 2026-12-27, from a phone picture of a partner battle: "clefairy's stat box is covering its sprite". The
// second box of your side was laid beside yours, across the middle, where the partner's Pokémon stands. The battle
// is drawn at every screen shape with small and with the very largest species; every box and every sprite drawn is
// recorded (the boxes by a line the test's server adds to battleui.js, the sprites by their visible pixels), and:
//   1. no box covers a sprite, no box covers another box, and all of them are on the screen above the bar
//   2. each side's boxes run in the order its Pokémon stand
//   3. every Pokémon is drawn with its own species' picture
//   4. a single battle is laid out as it always was
//   node overworld/tests/doubles_boxes_test.mjs      (SHOTS=<dir> keeps the pictures)
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || [
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].find(p => fs.existsSync(p));
const PORT = 9956, SHOTS = process.env.SHOTS || null;
const STATE = { username: 'dblbox', friendCode: 'DBLBOX', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		let b = {}; try { b = JSON.parse(raw || '{}'); } catch (e) {}
		res.writeHead(200, { 'content-type': 'application/json' });
		if (b.action === 'ow-load') return res.end(JSON.stringify({ ow: null }));
		return res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [] }));
	}
	fs.readFile(path.join(ROOT, u), (e, d) => {
		if (e) { res.writeHead(404); res.end('nf'); return; }
		const t = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' }[path.extname(u)] || 'application/octet-stream';
		if (u.endsWith('/overworld/battleui.js')) {
			d = String(d).replace(/export function monPanel\(ctx, mon, x, y, w, u, opts = \{\}\) \{/, m => m + ' (globalThis.__boxes ||= []).push({ n: mon.name, x, y, w, h: (opts.showXP ? 96 : 78) * u });')
				.replace(/export function duoPanel\(ctx, mon, b, u, opts = \{\}\) \{/, m => m + ' (globalThis.__boxes ||= []).push({ n: mon.name, x: b.x, y: b.y, w: b.w, h: b.h });');
		}
		res.writeHead(200, { 'content-type': t }); res.end(d);
	});
});
await new Promise(r => server.listen(PORT, r));

let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
	const page = await browser.newPage();
	const errors = []; page.on('pageerror', e => errors.push(String(e.message)));
	await page.evaluateOnNewDocument(st => {
		if (sessionStorage.getItem('seeded')) return;
		sessionStorage.setItem('seeded', '1');
		localStorage.clear();
		localStorage.setItem('magepunk_mp_token_v1', 't');
		localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_region', 'HOENN');
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_done: true, story_seeded: true, intro_started: true, intro_greeted: true }, vars: {} }));
		localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant', battleAnim: 'off' }));
	}, STATE);
	await page.goto(`http://localhost:${PORT}/overworld/index.html?map=Route116`, { waitUntil: 'domcontentloaded' });
	for (let i = 0; i < 300 && !(await page.evaluate(() => !!(window.__ow?.battle?.data && window.__ow.world?.current?.name === 'Route116')).catch(() => false)); i++) await sleep(100);
	await sleep(1200);


	// draw the battle that is on at W x H, and give back what was drawn where
	const drawn = (W, H, name) => page.evaluate(async (W, H, name) => {
		const b = window.__ow.battle, a = b.active, c = document.createElement('canvas'); c.width = W; c.height = H;
		const ctx = c.getContext('2d'), real = ctx.drawImage.bind(ctx), sprites = [];
		const seen = window.__seen ||= new Map();
		const visible = img => { if (seen.has(img)) return seen.get(img); const k = document.createElement('canvas'); k.width = img.width; k.height = img.height; const x = k.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, k.width, k.height).data; let l = 1e9, t = 1e9, r = 0, m = 0; for (let j = 0; j < k.height; j++) for (let i = 0; i < k.width; i++) if (d[(j * k.width + i) * 4 + 3] > 40) { l = Math.min(l, i); r = Math.max(r, i + 1); t = Math.min(t, j); m = Math.max(m, j + 1); } const v = [l / k.width, t / k.height, (r - l) / k.width, (m - t) / k.height]; seen.set(img, v); return v; };
		ctx.drawImage = (img, ...r) => { const who = Object.entries({ foe: a.foeImg, me: a.meImg, foeAlly: a.foeAllyImg, meAlly: a.meAllyImg }).filter(([k, v]) => v === img).map(([k]) => k); if (who.length && r.length === 4) { const v = visible(img); sprites.push({ who, x: r[0] + v[0] * r[2], y: r[1] + v[1] * r[3], w: v[2] * r[2], h: v[3] * r[3] }); } return real(img, ...r); };
		Object.assign(a, { phase: 'menu', msg: 'What will you do?', introT: 9, fx: null, flash: null, shakeT: 0, foeHidden: false, meHidden: false, foeAllyHidden: false, floaters: [], particles: [] });
		const UI = await import('./battleui.js'), out = [];
		for (const t of [0, 0.75, 2.2, 3.0]) {      // the idle bob, up and down
			a.t = t; globalThis.__boxes = []; sprites.length = 0; b.draw(ctx, W, H);
			out.push({ boxes: globalThis.__boxes, sprites: sprites.map(s => ({ ...s })) });
		}
		return { frames: out, barY: UI.layout(W, H).barY, png: name ? c.toDataURL() : null };
	}, W, H, name);
	const over = (p, q) => { const w = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), h = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y); return w > 1 && h > 1 ? Math.round(w) + 'x' + Math.round(h) : null; };
	const SCREENS = { 'phone landscape': [844, 390], 'phone landscape at 2x': [1866, 860], 'just wide': [822, 480], 'desktop 3:2': [720, 480], 'desktop 3:2 large': [1440, 960], 'phone portrait': [390, 844], 'small phone portrait': [360, 640], 'tablet portrait': [768, 1000] };
	const fight = async (mine, foes, partner) => {
		await page.evaluate(async (mine, foes, partner) => {
			const B = await import('./battle.js'), S = (await import('./ow_state.js')).S, O = window.__ow, mk = ([id, lv]) => B.buildMon(id, lv, O.battle.data);
			S.party = mine.map(mk);
			O.battle.startTrainer(S.party, foes.map(mk), { displayName: 'GRUNT', double: true, ...(partner ? { partner: { name: 'DAWN', party: partner.map(mk) } } : {}) }, () => {});
		}, mine, foes, partner);
		for (let i = 0; i < 150 && !(await page.evaluate(() => { const a = window.__ow.battle.active; return !!(a && a.meImg && (!a.double || (a.meAllyImg && a.foeAllyImg && a.foeImg))); })); i++) await sleep(100);
	};
	const sprite = await page.evaluate(() => Object.fromEntries(['snorlax', 'clefairy', 'zubat', 'wailord', 'steelix', 'rayquaza', 'onix'].map(k => [k, window.__ow.battle.data.species[k].sprite])));
	const FIGHTS = [
		['the picture: SNORLAX with DAWN\'S CLEFAIRY against two ZUBAT', [['snorlax', 60]], [['zubat', 24], ['zubat', 24]], [['clefairy', 25]], { me: 'snorlax', meAlly: 'clefairy', foe: 'zubat', foeAlly: 'zubat' }],
		['the largest of all', [['wailord', 100], ['steelix', 100], ['clefairy', 5]], [['rayquaza', 100], ['wailord', 100], ['onix', 9]], null, { me: 'wailord', meAlly: 'steelix', foe: 'rayquaza', foeAlly: 'wailord' }],
	];
	for (const [what, mine, foes, partner, want] of FIGHTS) {
		await fight(mine, foes, partner);
		for (const [screen, [W, H]] of Object.entries(SCREENS)) {
			const r = await drawn(W, H, SHOTS), bad = new Set();
			for (const f of r.frames) {
				if (f.boxes.length !== 4 || f.sprites.length !== 4) bad.add(`${f.boxes.length} boxes, ${f.sprites.length} sprites`);
				for (const b of f.boxes) {
					for (const s of f.sprites) { const o = over(b, s); if (o) bad.add(`${b.n}'s box covers ${s.who} by ${o}`); }
					for (const c of f.boxes) if (c !== b && over(b, c)) bad.add(`${b.n}'s box covers ${c.n}'s`);
					if (b.x < 0 || b.y < 0 || b.x + b.w > W + 0.5 || b.y + b.h > r.barY + 0.5) bad.add(`${b.n}'s box is off the scene`);
				}
				for (const s of f.sprites) if (s.x < -1 || s.y < -1 || s.x + s.w > W + 1 || s.y + s.h > r.barY + 1) bad.add(`${s.who} is off the scene`);
			}
			A(!bad.size, `${what}, ${screen}: no box covers a Pokémon or another box`, [...bad].join('; '));
			const f = r.frames[0], at = k => f.sprites.find(s => s.who.includes(k)), box = (side, i) => f.boxes.filter(b => side === 'foe' ? b.y < r.barY / 2 : b.y >= r.barY / 2).sort((p, q) => p.y - q.y || p.x - q.x)[i];
			const nm = k => want[k].toUpperCase();
			if (want.me !== want.foe) A(at('me').x < at('meAlly').x && box('me', 0)?.n === nm('me') && box('me', 1)?.n === nm('meAlly') && box('foe', 0)?.n === nm('foe') && box('foe', 1)?.n === nm('foeAlly'), `...and the boxes run in the order the Pokémon stand`, f.boxes.map(b => b.n).join(' '));
			if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, (partner ? 'partner ' : 'large ') + screen.replace(/\W+/g, '-') + '.png'), Buffer.from(r.png.split(',')[1], 'base64')); }
		}
		// (the loaded pictures are blobs, so they are held against the files pixel by pixel)
		const wrong = await page.evaluate(async files => {
			const a = window.__ow.battle.active, px = img => { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0); return c.toDataURL(); }, out = [];
			for (const [k, file] of Object.entries(files)) { const i = new Image(); i.src = '/overworld/data/pokemon/' + file; await i.decode(); if (px(i) !== px(a[k + 'Img'])) out.push(k + ' is not ' + file); }
			return out;
		}, Object.fromEntries(Object.entries(want).map(([k, id]) => [k, k.startsWith('me') ? sprite[id].replace(/\.png$/, '-b.png') : sprite[id]])));
		A(!wrong.length, `${what}: each is drawn with its own species' picture`, wrong.join('; '));
		await page.evaluate(async () => { const b = window.__ow.battle; b.finish('escaped'); for (let i = 0; i < 200 && b.active; i++) { b.update(0.1); await new Promise(r => setTimeout(r, 10)); } });
	}

	// ===== a single battle: the boxes where they always were =====
	await page.evaluate(async () => { const B = await import('./battle.js'), S = (await import('./ow_state.js')).S, O = window.__ow; S.party = [B.buildMon('snorlax', 60, O.battle.data)]; O.battle.startTrainer(S.party, [B.buildMon('zubat', 24, O.battle.data)], { displayName: 'GRUNT' }, () => {}); });
	for (let i = 0; i < 100 && !(await page.evaluate(() => !!(window.__ow.battle.active?.meImg && !window.__ow.battle.active.double))); i++) await sleep(100);
	const one = (await drawn(720, 480)).frames[0].boxes.map(b => [b.n, b.x, b.y, b.w].join(' ')).sort();
	A(JSON.stringify(one) === JSON.stringify(['SNORLAX 406 244 300', 'ZUBAT 14 14 272']), 'a single battle keeps its two boxes where they were', JSON.stringify(one));

	A(errors.length === 0, 'no page errors', JSON.stringify(errors.slice(0, 3)));
} catch (e) {
	A(false, 'harness crashed: ' + e.message, String(e.stack).split('\n').slice(1, 4).join(' <- '));
} finally {
	if (browser) await browser.close().catch(() => {});
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
