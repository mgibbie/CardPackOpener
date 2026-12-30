// crystal_pavement_test.mjs: JOHTO's and JOHKANTO's streets are paved.
//
// Found 2026-12-29 in pictures of the new guards: the plain pavement of VIRIDIAN, FUCHSIA, PALLET and ROUTE 18 was black.
// The Crystal sets keep it in tile 0, and engine.js left every tile 0 out as the GBA sets' empty tile.
//   1. no JOHTO or JOHKANTO map under the sky has a hole in its ground
//   2. the dark round a room or a roof (the Crystal indoor sets' tile 0) stays the black it was
//
//   node overworld/tests/crystal_pavement_test.mjs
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
const PORT = 9731;
const STATE = { username: 'silph', friendCode: 'SILPH1', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

// every map drawn with a Crystal set, straight from the data
const DATA = path.join(ROOT, 'overworld/data'), read = p => JSON.parse(fs.readFileSync(path.join(DATA, p), 'utf8'));
const sets = new Map(fs.readdirSync(path.join(DATA, 'layouts')).map(f => [f.replace(/\.json$/, ''), /"primary_tileset": ?"gTileset_(Cr\w+)"/.exec(fs.readFileSync(path.join(DATA, 'layouts', f), 'utf8'))?.[1]]).filter(([, s]) => s));
const maps = fs.readdirSync(path.join(DATA, 'maps')).filter(f => f.endsWith('_map.json')).map(f => { const m = read('maps/' + f); return { name: f.replace(/_map\.json$/, ''), set: sets.get(m.layout), type: m.map_type }; }).filter(m => m.set);
const outside = maps.filter(m => /TOWN|CITY|ROUTE/.test(m.type) && m.name !== 'TinTowerRoof');   // (the roof is a tower's: black sky round it)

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
	A(outside.length >= 60, `setup: ${outside.length} maps of JOHTO and JOHKANTO lie under the sky`);
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
	const page = await browser.newPage();
	const errors = [];
	page.on('pageerror', e => errors.push(String(e.message)));
	await page.evaluateOnNewDocument(st => {
		if (sessionStorage.getItem('seeded')) return;
		sessionStorage.setItem('seeded', '1');
		localStorage.clear();
		localStorage.setItem('magepunk_mp_token_v1', 't');
		localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_region', 'KANTO');
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_done: true, story_seeded: true, intro_started: true, intro_greeted: true }, vars: {} }));
	}, STATE);
	await page.goto(`http://localhost:${PORT}/overworld/index.html?map=CeladonCity`, { waitUntil: 'domcontentloaded' });
	for (let i = 0; i < 300 && !(await page.evaluate(() => !!(window.__ow && window.__ow.battle && window.__ow.battle.data && window.__ow.world.current)).catch(() => false)); i++) await sleep(100);
	await sleep(1000);

	// how much of a map's ground is not drawn, and on which cells
	const holes = map => page.evaluate(async map => {
		const O = window.__ow;
		await O.moveToMap(map);
		const cur = O.world.current, cv = cur.canvases.bottom, w = cv.width;
		const d = cv.getContext('2d').getImageData(0, 0, w, cv.height).data, cells = new Set();
		let n = 0;
		for (let i = 3; i < d.length; i += 4) if (d[i] < 200) { n++; const p = i >> 2; cells.add(((p % w) >> 4) + ',' + ((p / w | 0) >> 4)); }
		return { map: cur.name, n, cells: cells.size, some: [...cells].slice(0, 4) };
	}, map);

	// 1. under the sky
	for (const m of outside) {
		const r = await holes(m.name);
		A(r.map === m.name && r.n === 0, `[${m.name}] all its ground is drawn (${m.set})`, JSON.stringify(r));
	}
	// 2. the dark round a roof or a room
	for (const m of ['TinTowerRoof', 'JohKantoViridianGym']) {
		const r = await holes(m);
		if (m === 'TinTowerRoof') A(r.map === m && r.n > 0, `[${m}] the dark round the roof stays black`, JSON.stringify(r));
		else A(r.map === m && r.cells < 40, `[${m}] a room is drawn`, JSON.stringify(r));
	}
	A(errors.length === 0, 'no page errors', JSON.stringify(errors.slice(0, 3)));
} catch (e) {
	A(false, 'harness crashed: ' + e.message, String(e.stack).split('\n').slice(1, 4).join(' <- '));
} finally {
	if (browser) await browser.close().catch(() => {});
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
