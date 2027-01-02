// poketactica_fakemon_test.mjs — fakemon in Poketactica (owner 2026-12-31: "bring some of the finished creatures into MicaSurvivor
// first, then Poketactica").
//   1. data (node): Training's "Wild fakemon" (demo.js WILD_FAKEMON = the first stages of the playable lines): four different ones,
//      by the seed, each with moves; the book's Fakemon page (its own count: the National Dex's is unchanged) and where to find one
//      (never the Dungeon: its floors are drawn from the National Dex alone, and stars replay them)
//   2. the page (a browser): REGRESSION a fakemon on the board was not drawn at all (no sheet under its negative number): now one with a
//      finished sheet walks on it, one without stands as its battle picture; "Wild fakemon" plays from the camp; the book's page
//   node overworld/tests/poketactica_fakemon_test.mjs      (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { trainingSetup, WILD_FAKEMON } from '../../poketactica/js/demo.js';
import * as Bk from '../../poketactica/js/book.js';
import { genFloor } from '../../poketactica/js/dungeon.js';
import { FAKEMON_EVOS } from '../fakemon_evos.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 9919, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 500) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const data = { species: J('overworld/data/species_battle.json'), abilities: J('overworld/data/species_abilities.json'), extra: J('overworld/data/species_extra.json'), moves: J('overworld/data/moves_battle.json'), shapes: J('poketactica/data/move_shapes.json') };

// ---------- 1. data
{
	const G = { DEX: [], DEX_BY: {}, FAMILY: [], SPRITE_META: {} };
	new Function('G', fs.readFileSync(path.join(ROOT, 'micasurvivor/js/data/fakemon.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'micasurvivor/js/data/fakemon-sheets.js'), 'utf8'))(G);
	const firsts = new Set(G.FAKEMON.filter((p) => !p.from).map((p) => p.ow));
	A(WILD_FAKEMON.every((id) => firsts.has(id)) && WILD_FAKEMON.every((id) => G.SPRITE_META[20000 - data.species[id].num]), 'the wild fakemon are first stages of lines MicaSurvivor has, each with a finished sheet');
	const seen = new Set(), bad = [];
	for (let i = 0; i < 60; i++) {
		const s = trainingSetup([], 12, data, 'fk' + i, 'fakemon'), ids = s.enemy.map((e) => e.fig.species);
		ids.forEach((x) => seen.add(x));
		if (new Set(ids).size !== 4 || s.enemy.some((e) => !e.fig.equipped.length || e.fig.level !== 12)) bad.push(ids);
	}
	A(!bad.length && seen.size === WILD_FAKEMON.length && JSON.stringify(trainingSetup([], 12, data, 'a', 'fakemon')) === JSON.stringify(trainingSetup([], 12, data, 'a', 'fakemon')), 'four different ones with moves, the same for the same seed; every one comes up', bad[0]);
	const page = Bk.fakemonList(data), fig = (species, level) => ({ species, level });
	const st = Bk.bookState({ figs: { a: fig('baashaun', 9), b: fig('baashaun', 14), c: fig('pikachu', 5) } }, data);
	A(page.length > 600 && page.every((d) => d.num < 0) && new Set(page.map((d) => d.num)).size === page.length && st.fake.get(-146).n === 2 && st.fake.get(-146).best === 14 && st.count === 1 && !st.other.length && Bk.dexList(data).length === 1025, `the book's Fakemon page has all ${page.length}; the National Dex's count is as it was`, [page.length, st.count, st.other]);
	const ways = Bk.whereToFind('baashaun', data, null), evo = Bk.whereToFind(FAKEMON_EVOS.baashaun ? FAKEMON_EVOS.baashaun[0].target : 'dewolla', data, null);
	A(ways.some((w) => w.k === 'training' && /Wild fakemon/.test(w.text)) && !page.some((d) => Bk.whereToFind(d.id, data, null).some((w) => w.k === 'dungeon')), 'where to find one: Training; never the Dungeon', [ways, evo]);
	let inDungeon = 0; for (let f = 1; f <= 60; f++) inDungeon += genFloor('fk', f, data).foes.filter((x) => data.species[x.sp].num < 1).length;
	A(inDungeon === 0, 'the Dungeon\'s floors have none (a run\'s stars are paid by replaying its floors)');
}

// ---------- 2. the page
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf' };
const missing = [];
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { req.resume(); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{"ok":false}'); return; }
	let f = path.join(ROOT, u); if (u.endsWith('/')) f = path.join(f, 'index.html');
	fs.readFile(f, (e, d) => { if (e) { if (/spritelab|data\/pokemon/.test(u)) missing.push(u); res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
// (shox -77 has no finished sheet)
const TEAM = ['baashaun', 'jungore', 'shox', 'pikachu'];
const FIGS = JSON.stringify({ v: 1, starters: true, figs: Object.fromEntries(TEAM.map((sp, i) => [sp + '-seed' + i, { v: 1, id: sp + '-seed' + i, species: sp, level: 12, exp: 0, ability: null, shiny: false, nature: 'Hardy', ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, pool: [{ id: 'tackle', lv: 1, xp: 0 }], equipped: ['tackle'] }])) });
try {
	const page = await browser.newPage(), errors = [];
	await page.setViewport({ width: 1280, height: 760, deviceScaleFactor: SHOTS ? 2 : 1 });
	page.on('pageerror', (e) => errors.push(e.message));
	await page.evaluateOnNewDocument((figs) => { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('magepunk_poketactica_perma_v1', '1'); localStorage.setItem('magepunk_poketactica_figs_v1', figs); }, FIGS);
	const shot = (n) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, n + '.png') }) : null);
	const wait = async (fn, ms = 30000, ...a) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await page.evaluate(fn, ...a).catch(() => false)) return true; await sleep(120); } return false; };
	await page.goto(`http://localhost:${PORT}/poketactica/`, { waitUntil: 'domcontentloaded' });
	A(await wait(() => !!(window.__poketactica && window.__poketactica.ready), 60000), 'the page boots');
	await page.evaluate(() => window.__poketactica.start({ kind: 'training', drill: 'fakemon' }));
	await page.evaluate(() => { const T = window.__poketactica; for (let i = 0; i < 4; i++) T.act({ t: 'deploy', uid: 'p' + i }); });
	const drawnAll = await wait(() => { const P = window.__poketactica.P, up = P.S.units.filter((u) => u.x != null && u.hp > 0); return up.length >= 5 && (P.drawn || []).length === up.length; }, 20000);
	const who = await page.evaluate(() => { const P = window.__poketactica.P; return { up: P.S.units.filter((u) => u.x != null).map((u) => u.species), drawn: P.drawn.map((o) => o.u.species), wild: P.wild }; });
	A(drawnAll && who.wild.length === 4, 'REGRESSION: every fakemon on the board is drawn (none was before)', who);
	await page.keyboard.press('e'); await sleep(500);   // (the tip closes)
	for (const [sp, what] of [['baashaun', 'one with a finished sheet'], ['shox', 'one with no sheet yet stands as its battle picture']]) {
		await page.evaluate((sp) => { const P = window.__poketactica.P, u = P.S.units.find((x) => x.side === 'e'); u.species = sp; }, sp);
		A(await wait((sp) => (window.__poketactica.P.drawn || []).some((o) => o.u.species === sp), 15000, sp), what, sp);
		if (sp === 'baashaun') await shot('poketactica-board'); else await shot('poketactica-stand-in');
	}
	await page.evaluate(() => { document.getElementById('hub').hidden = false; window.__poketactica.hub.book(9); });
	await sleep(600);
	const bk = await page.evaluate(() => ({ tab: document.querySelector('#hub .ph-booktabs .is-on').textContent.trim(), n: document.querySelectorAll('#hub .ph-grid .ph-card').length, owned: [...document.querySelectorAll('#hub .ph-book-owned .ph-card-name')].map((e) => e.textContent), no: document.querySelector('#hub .ph-book-owned .ph-dexno').textContent, wallet: document.querySelector('#hub .ph-wallet').textContent }));
	A(/^Fakemon 3\/623$/.test(bk.tab) && bk.n === 623 && bk.owned.length === 3 && /^F\d{3}/.test(bk.no) && /^1 \/ 1025$/.test(bk.wallet), 'the book has a Fakemon page: 3 of 623 owned, the Dex count beside it unchanged', bk);
	await page.evaluate(() => document.querySelector('#hub .ph-book-owned').scrollIntoView({ block: 'center' }));
	await sleep(700); await shot('poketactica-book');
	A(!missing.length, 'no picture is missing', missing);
	A(!errors.length, 'no page errors', errors);
} catch (e) { A(false, 'exception', e.stack); }
await browser.close(); server.close();
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
