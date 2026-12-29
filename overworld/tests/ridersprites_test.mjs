// ridersprites_test.mjs — Upscale 5 Batch 7: rider sprites. Biking used to only
// change speed and Surf drew a generic blue ellipse. The real decomp bike/surf
// player sheets (already in data/people) are now wired: the player rides a proper
// bike and a proper surf mount, with the plain ellipse kept only as a fallback.
// Standalone (headless Chrome + local overworld/data):
//   node overworld/tests/ridersprites_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
const PORT = 8888;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const STATE = { username: 'rs', friendCode: 'RSRSRS', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await new Promise(r => setTimeout(r, 150)); } return false; }

(async () => {
	const server = http.createServer((req, res) => {
		const u = decodeURIComponent(req.url.split('?')[0]);
		if (u === '/api/mp') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
		const f = u === '/' ? '/index.html' : u;
		fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
	});
	await new Promise(r => server.listen(PORT, r));
	const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
	const errors = [];
	try {
		const page = await browser.newPage();
		page.on('pageerror', e => errors.push(e.message));
		await page.evaluateOnNewDocument(st => {
			localStorage.setItem('magepunk_mp_token_v1', 'rs');
			localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
			localStorage.setItem('magepunk_region', 'kanto');
			localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_done: true, intro_started: true, story_seeded: true, FLAG_ADVENTURE_STARTED: true, FLAG_GOT_FIRST_POKEMON: true, FLAG_SYS_POKEDEX_GET: true }, vars: {} }));
			localStorage.setItem('magepunk_party_v1', JSON.stringify([{ speciesId: 'charmander', name: 'CHARMANDER', level: 10, gender: 'M', ability: 'blaze', types: ['Fire'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 30, atk: 18, def: 16, spa: 20, spd: 16, spe: 20 }, maxHP: 30, curHP: 30, exp: 1000, num: 4, sprite: 's128.png', moves: [{ id: 'ember', name: 'Ember', pp: 25, maxPp: 25 }] }]));
		}, STATE);
		await page.goto(`http://localhost:${PORT}/overworld/index.html?map=PalletTown`, { waitUntil: 'domcontentloaded' });
		const ready = await waitFor(() => page.evaluate(() => !!(window.__ow?.player && window.__ow.player.img && window.__ow.player.rideImg)), 30000);
		A(ready, 'overworld ready');
		if (!ready) throw new Error('no overworld');
		// give the ride sheets a moment to load
		await waitFor(() => page.evaluate(() => !!(window.__ow.player.bikeImg && window.__ow.player.surfImg)), 8000);

		const out = await page.evaluate(async () => {
			const p = window.__ow.player, o = {};
			o.bikeLoaded = !!p.bikeImg && p.bikeImg.width === 288;   // 9 frames of 32x32
			o.surfLoaded = !!p.surfImg && p.surfImg.width === 288;
			o.walkFrames = p.img.width === 144;                       // 9-frame walk sheet
			// mode → sheet selection
			p.surfing = false; p.biking = false; o.walkSheet = p.rideImg() === p.img;
			p.biking = true; o.bikeSheet = p.rideImg() === p.bikeImg;
			p.biking = false; p.surfing = true; o.surfSheet = p.rideImg() === p.surfImg;
			p.surfing = true; p.biking = true; o.surfWins = p.rideImg() === p.surfImg; // surf outranks bike
			p.surfing = false; p.biking = false;
			return o;
		});
		// let the render loop paint each mode (no page errors)
		await page.evaluate(() => { window.__ow.player.biking = true; });
		await new Promise(r => setTimeout(r, 250));
		await page.evaluate(() => { window.__ow.player.biking = false; window.__ow.player.surfing = true; });
		await new Promise(r => setTimeout(r, 250));
		await page.evaluate(() => { window.__ow.player.surfing = false; });

		A(out.walkFrames, 'the walk sheet is the 9-frame red_normal (unchanged)');
		A(out.bikeLoaded, 'the real bike sheet loads (data/people/red_bike.png)');
		A(out.surfLoaded, 'the real surf sheet loads (data/people/red_surf.png)');
		A(out.walkSheet, 'on foot → the walk sheet');
		A(out.bikeSheet, 'biking → the bike sheet (not just faster walking)');
		A(out.surfSheet, 'surfing → the surf-mount sheet (not the blue ellipse)');
		A(out.surfWins, 'surfing outranks biking for the sprite');
		// ---- what is DRAWN: until 2026-12-28 the 32-wide mounts were cut 16 wide, so you saw half of RED on the bike and half
		// a mount without him on the water; and under water he walked. Each way he can look, the picture must be one whole frame.
		const drawn = await page.evaluate(() => {
			const p = window.__ow.player, cv = () => { const c = document.createElement('canvas'); c.width = 48; c.height = 48; return c.getContext('2d', { willReadFrequently: true }); };
			const bits = g => [...g.getImageData(0, 0, 48, 48).data].map((v, i, d) => d[i - i % 4 + 3] ? v : 0).join();
			const look = (name, frames) => ['down', 'up', 'left', 'right'].filter(f => {
				p.facing = f; const a = cv(); p.draw(a, p.px - 16, p.py - 16);
				const got = bits(a), img = p.rideImg(), w = name === 'walk' ? 16 : 32;
				return !frames[f === 'right' ? 'left' : f].some(n => [0, 1, 2, 3, 4].some(dy => {
					if (dy && name !== 'dive') return false;
					const b = cv(); if (f === 'right') { b.translate(48, 0); b.scale(-1, 1); } b.drawImage(img, n * w, 0, w, 32, 24 - w / 2, dy, w, 32); return bits(b) === got;
				}));
			}).join();
			const std = { down: [0], up: [1], left: [2] }, o = {};
			p.moving = false; o.walk = look('walk', std);
			p.biking = true; o.bike = look('bike', std); p.biking = false;
			p.surfing = true; o.surf = look('surf', { down: [0, 1], up: [2, 3], left: [4, 5] }); p.surfing = false;
			return o;
		});
		A(drawn.walk === '', 'on foot: a whole frame, each way', drawn.walk);
		A(drawn.bike === '', 'on the bike: the whole of RED and the bike, each way', drawn.bike);
		A(drawn.surf === '', 'surfing: RED on his mount, each way', drawn.surf);

		await page.evaluate(() => window.__ow.moveToMap('Underwater_Route124', 20, 20));
		await waitFor(() => page.evaluate(() => window.__ow.world.current.name === 'Underwater_Route124' && !window.__ow.gateReport().loading), 15000);
		await waitFor(() => page.evaluate(() => !!window.__ow.player.diveImg), 8000);
		const dive = await page.evaluate(() => {
			const p = window.__ow.player, img = p.rideImg(), W = 48;
			const px = f => { p.facing = f; const c = document.createElement('canvas'); c.width = W; c.height = 48; const g = c.getContext('2d'); p.draw(g, p.px - 16, p.py - 16); const d = g.getImageData(0, 0, W, 48).data; let l = W, r = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { const x = (i >> 2) % W; l = Math.min(l, x); r = Math.max(r, x); } return [l, r]; };
			const o = { sheet: !!p.diveImg && img === p.diveImg, size: img.width + 'x' + img.height, wide: ['down', 'up', 'left', 'right'].map(px), mounted: p.mounted, surfing: p.surfing };
			window.__ow.toggleBike?.(); o.biking = p.biking; return o;
		});
		A(dive.sheet && dive.size === '96x32' && !dive.surfing, 'under water you ride the POKeMON that dives, not your own two feet', JSON.stringify(dive));
		A(dive.wide.every(([l, r]) => r - l >= 17 && l >= 8 && r < 40), 'the diver is drawn whole, each way', JSON.stringify(dive.wide));
		A(dive.mounted, 'nobody walks behind you down there');
		const friend = await page.evaluate(async () => {
			const { drawFriendGhosts, ghosts } = await import('/overworld/ow_pvp.js'), p = window.__ow.player; ghosts.clear();
			ghosts.set('pal', { px: p.px, py: p.py, path: [], facing: 'down', facingReported: 'down', missed: 0 });
			const c = document.createElement('canvas'); c.width = 48; c.height = 60; const g = c.getContext('2d'); drawFriendGhosts(g, p.px - 16, p.py - 28); ghosts.clear();
			const d = g.getImageData(0, 26, 48, 34).data; let l = 48, r = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { const x = (i >> 2) % 48; l = Math.min(l, x); r = Math.max(r, x); } return [l, r];
		});
		A(friend[1] - friend[0] >= 17, 'a friend down there with you is a diver too', JSON.stringify(friend));
		await page.evaluate(() => window.__ow.moveToMap('PalletTown', 6, 8));
		await waitFor(() => page.evaluate(() => window.__ow.world.current.name === 'PalletTown' && !window.__ow.gateReport().loading), 15000);
		A(await page.evaluate(() => window.__ow.player.rideImg() === window.__ow.player.img && !window.__ow.player.mounted), 'back on land: on foot again');
		A(errors.length === 0, 'no page errors while drawing biking + surfing', errors[0]);
		await page.close();
	} catch (e) { A(false, 'harness crashed: ' + e.message); console.error(e); }
	finally { await browser.close(); server.close(); }
	console.log(`\n${pass} passed, ${fail} failed`);
	process.exit(fail ? 1 : 0);
})();
