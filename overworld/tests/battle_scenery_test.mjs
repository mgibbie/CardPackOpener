// battle_scenery_test.mjs: every battle has a painted place behind it, and everybody stands on its ground.
//
// The art review of 2026-12-31 put this first: each fight stood before a gradient and one flat band whose horizon (64% of the
// height) lay BELOW the foe's feet (42%), so every foe stood in the sky. overworld/battle_scenery.js paints seven places.
//   1. in Node: each place at each screen shape, day and night, one or two a side: the horizon is above the farthest feet, the
//      ground under the feet is calm, the picture is solid, few colours, no static, and the same every time
//   2. in the game: a battle and a link battle draw it, at every screen shape, and keep it from frame to frame
//   node overworld/tests/battle_scenery_test.mjs      (SHOTS=<dir> keeps the pictures)
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { paintStage, TERRAINS } from '../battle_scenery.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || [
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].find(p => fs.existsSync(p));
const PORT = 9957, SHOTS = process.env.SHOTS || null;
const STATE = { username: 'bgscene', friendCode: 'BGSCEN', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

// ===== 1. the pictures themselves =====
{
	const SHAPES = {
		'3:2': { w: 240, h: 160, floor: 121, spots: [{ x: 168, y: 67, rx: 43 }, { x: 56, y: 113, rx: 50 }] },
		'portrait': { w: 195, h: 422, floor: 319, spots: [{ x: 133, y: 128, rx: 49 }, { x: 51, y: 310, rx: 57 }] },
		'wide': { w: 422, h: 195, floor: 123, spots: [{ x: 262, y: 82, rx: 52 }, { x: 127, y: 117, rx: 61 }] },
		'double': { w: 240, h: 160, floor: 121, spots: [{ x: 129, y: 70, rx: 28 }, { x: 201, y: 70, rx: 28 }, { x: 34, y: 112, rx: 28 }, { x: 98, y: 112, rx: 28 }] },
	};
	A(TERRAINS.length === 7, 'seven places');
	for (const terrain of TERRAINS) {
		const bad = [], hash = d => { let h = 0; for (let i = 0; i < d.length; i++) h = Math.imul(h ^ d[i], 16777619); return h; };
		for (const [shape, o] of Object.entries(SHAPES)) for (const night of [false, true]) {
			const p = paintStage({ ...o, terrain, night }), at = (x, y) => { const i = (y * p.w + x) * 4; return x < 0 || y < 0 || x >= p.w || y >= p.h ? -1 : p.data[i] << 16 | p.data[i + 1] << 8 | p.data[i + 2]; };
			const say = t => bad.push(`${shape}${night ? ' at night' : ''}: ${t}`), feet = Math.min(...o.spots.map(s => s.y));
			if (p.horizon >= feet - 8) say(`horizon ${p.horizon}, feet ${feet}`);
			for (let i = 3; i < p.data.length; i += 4) if (p.data[i] !== 255) { say('a hole'); break; }
			const cols = new Set(); let lone = 0;
			for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
				const c = at(x, y); cols.add(c);
				if (![[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([a, b]) => at(x + a, y + b) === c)) lone++;
			}
			if (cols.size > 42) say(`${cols.size} colours`);                              // (the overworld's maps: 42 at most, 90th percentile)
			if (lone / (p.w * p.h) > 0.016) say(`${(100 * lone / (p.w * p.h)).toFixed(1)}% lone pixels`);   // (their median)
			for (const s of o.spots) { const c = new Set(); for (let x = -8; x <= 8; x++) c.add(at(s.x + x, s.y)); if (c.size > 2) say(`busy ground under the feet at ${s.x},${s.y}`); }
			if (hash(paintStage({ ...o, terrain, night }).data) !== hash(p.data)) say('not the same twice');
		}
		A(!bad.length, `${terrain}: horizon above the feet, solid, calm, few colours, always the same`, bad.join('; '));
	}
}

// ===== 2. in the game =====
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

	const SCREENS = { 'desktop': [720, 480], 'desktop large': [1440, 960], 'phone landscape': [844, 390], 'phone portrait': [390, 844], 'tablet portrait': [768, 1000] };
	const fight = double => page.evaluate(async double => {
		const B = await import('./battle.js'), S = (await import('./ow_state.js')).S, O = window.__ow, mk = ([id, lv]) => B.buildMon(id, lv, O.battle.data);
		if (O.battle.active) { O.battle.finish('escaped'); for (let i = 0; i < 200 && O.battle.active; i++) { O.battle.update(0.1); await new Promise(r => setTimeout(r, 10)); } }
		S.party = [['snorlax', 60], ['clefairy', 25]].map(mk);
		O.battle.startTrainer(S.party, [['bulbasaur', 24], ['pikachu', 24]].map(mk), { displayName: 'GRUNT', double }, () => {});
		for (let i = 0; i < 150; i++) { const a = O.battle.active; if (a?.meImg && a.foeImg && (!double || (a.meAllyImg && a.foeAllyImg))) return true; await new Promise(r => setTimeout(r, 100)); }
		return false;
	}, double);
	const look = (terrain, night, W, H, png) => page.evaluate((terrain, night, W, H, png) => {
		const b = window.__ow.battle, a = b.active, c = document.createElement('canvas'); c.width = W; c.height = H;
		Object.assign(a, { stage: { terrain, night }, phase: 'menu', msg: 'What will you do?', introT: 9, t: 0, fx: null, flash: null, shakeT: 0, foeHidden: false, meHidden: false, foeAllyHidden: false, floaters: [], particles: [] });
		const ctx = c.getContext('2d'); b.draw(ctx, W, H); const kept = b._stage?.cv; b.draw(ctx, W, H);
		const feet = [['foe', 0], ['me', 0], ...(a.double ? [['foe', 1], ['me', 1]] : [])].map(([s, i]) => b.spritePose(a, s, W, H, H > W ? W / 512 : H / 480, i).y);
		return { horizon: b._stage?.horizon, feet: Math.min(...feet), kept: !!kept && b._stage.cv === kept, png: png ? c.toDataURL() : null };
	}, terrain, night, W, H, png);
	const keep = (r, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); fs.writeFileSync(path.join(SHOTS, name.replace(/\W+/g, '-') + '.png'), Buffer.from(r.png.split(',')[1], 'base64')); } };
	for (const double of [false, true]) {
		A(await fight(double), `a ${double ? 'double' : 'single'} battle begins`);
		const bad = [];
		for (const [screen, [W, H]] of Object.entries(SCREENS)) for (const terrain of TERRAINS) {
			if (double && !['grass', 'indoor'].includes(terrain)) continue;
			const r = await look(terrain, false, W, H, !!SHOTS);
			if (!(r.horizon < r.feet - 10 * (H > W ? W / 512 : H / 480)) || !r.kept) bad.push(`${terrain}, ${screen}: horizon ${r.horizon}, feet ${r.feet}, kept ${r.kept}`);
			keep(r, `${double ? 'double' : 'single'} ${terrain} ${screen}`);
			if (SHOTS && !double && screen === 'desktop') keep(await look(terrain, true, W, H, true), `night ${terrain}`);
		}
		A(!bad.length, `${double ? 'double' : 'single'}: every foe stands on the ground, and the scene is painted once`, bad.join('; '));
	}

	// a link battle
	const link = await page.evaluate(async png => {
		const O = window.__ow, P = Object.values(await import('./pvp.js')).find(v => typeof v === 'function' && v.prototype?.drawMon), W = 720, H = 480;
		const a = O.battle.active, p = Object.create(P.prototype), mons = [a.foe, a.me];
		p.sprites = new Map([[a.foe.sprite, a.foeImg], [a.me.sprite, a.meImg], [a.me.sprite.replace(/\.(png|gif)$/, '-b.$1'), a.meImg]]);
		p.active = { t: 0, phase: 'wait', msg: 'Waiting', shown: mons.map(m => m.curHP), match: { sides: mons.map(m => ({ party: [m], active: 0 })) }, ui: [] };
		p.monAt = s => mons[s]; p.bottomSide = () => 1;
		const c = document.createElement('canvas'); c.width = W; c.height = H; p.draw(c.getContext('2d'), W, H);
		return { horizon: p._bg?.horizon, feet: H * 0.42, png: png ? c.toDataURL() : null };
	}, !!SHOTS);
	A(link.horizon < link.feet - 10, 'a link battle has the same meadow', JSON.stringify([link.horizon, link.feet])); keep(link, 'link battle');

	A(errors.length === 0, 'no page errors', JSON.stringify(errors.slice(0, 3)));
} catch (e) {
	A(false, 'harness crashed: ' + e.message, String(e.stack).split('\n').slice(1, 4).join(' <- '));
} finally {
	if (browser) await browser.close().catch(() => {});
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
