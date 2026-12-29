// sailings_test.mjs — GETTING AROUND: the S.S. ANNE and the fly map, ready for every region past Sinnoh.
// The owner, 2026-12-29: "All the post game regions plus Sinnoh should be reachable by boat from Kanto ... From all the
// post game regions you can sail back to Kanto. You can fly to any city you have been to in any region we will need fly
// maps for every region and a way to shuffle between them"; "Use the SS Anne just add more travel options".
//   * a region is one row in sailings.js: the S.S. ANNE lists it at Vermilion once its `after` is beaten, no other dock
//     does (Sinnoh keeps every dock it had), and its captain sails home to Kanto and nowhere else
//   * a long list keeps finger-sized rows and scrolls: by the keys, a screenful with ◄►, and by tapping its arrows
//   * the fly map's page strip holds seventeen regions: every tab readable and on screen, the open page among them,
//     arrows turning it; the page opened is the region's whose name the map carries
//   * the Sevii Isles have their picture, each marker on that island's red dot
//   * FLY, earned in any region, works from all of them: a Champion new to Sinnoh could not fly home
//   node overworld/tests/sailings_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { FLY, IMG, REGION_ORDER, markerPx, regionPage } from '../flydata.js';
import * as RegionsExtra from '../regions_extra.js';
import { HOME_PORT, SAILINGS, captainAt, isPostgame, offeredFrom } from '../sailings.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const D = path.join(ROOT, 'overworld/data');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9761, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }
const J = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));

// ===== 1. who sails where =====
const index = J('map_index.json');
// (the regions past Sinnoh come from a table, as at boot)
for (const row of JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/regions_extra.json'), 'utf8'))) RegionsExtra.addRegion(row, () => false);
{
	const bad = [];
	for (const s of SAILINGS) {
		const file = index[s.map];
		if (file !== s.file) { bad.push(`${s.region}: ${s.map} is ${file}`); continue; }
		const m = J(`maps/${file}_map.json`), L = J(`layouts/${m.layout}.json`);
		for (const [what, [x, y]] of [['landing', [s.x, s.y]], ['captain', s.captain]]) {
			if (!(x >= 0 && y >= 0 && x < L.width && y < L.height)) bad.push(`${s.region}: the ${what} is off the map`);
			else if (!m._crystal_tileset && ((L.map[y][x] >> 10) & 3)) bad.push(`${s.region}: the ${what} is on a wall`);
		}
		if (s.region !== 'SINNOH' && s.after !== 'SINNOH') bad.push(`${s.region}: every region after Sinnoh opens on Sinnoh's Champion, all at once`);
	}
	A(bad.length === 0 && SAILINGS[0].region === 'SINNOH' && SAILINGS[0].after === 'JOHKANTO', `each region's arrival town is a map, its landing and its captain on open ground (${SAILINGS.length})`, bad);
	A(captainAt('MAP_SINNOH_SANDGEM_TOWN') === SAILINGS[0] && !captainAt('MAP_VERMILION_CITY'), 'the captain is found by his town');
	// UNOVA is in both tables (sailings.js and regions_extra.json): the ferry lists it once
	const un = SAILINGS.filter(s => s.region === 'UNOVA'), a = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/regions_extra.json'), 'utf8')).find(r => r.region === 'UNOVA').arrive;
	A(un.length === 1 && un[0].map === 'MAP_UNOVA_HUMILAU_CITY' && un[0].after === 'SINNOH' && captainAt('MAP_UNOVA_HUMILAU_CITY') === un[0], "the S.S. ANNE sails to Humilau City in UNOVA, on Sinnoh's Champion, and its captain waits there", un);
	A(un[0] && [a.map, a.file, a.x, a.y, a.captain.join()].join() === [un[0].map, un[0].file, un[0].x, un[0].y, un[0].captain.join()].join(), 'and both tables put you ashore at the same place', [a, un[0]]);
	const past = SAILINGS.filter(s => s.region !== 'SINNOH').map(s => ' ' + s.file).join('');
	// two regions past Sinnoh, as their rows will look
	const post = ['A', 'B'].map(n => ({ region: n, after: 'SINNOH', label: n, map: 'MAP_' + n, file: n, x: 1, y: 1, captain: [2, 2] }));
	SAILINGS.push(...post);
	const champs = new Set(['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO']);
	const rows = [{ file: HOME_PORT }, { file: 'OlivinePort' }, ...SAILINGS.map(s => ({ file: s.file, sailing: s, requires: () => champs.has(s.after) }))];
	const from = here => offeredFrom(here, rows).map(d => d.file).join(' ');
	A(isPostgame(post[0]) && !isPostgame(SAILINGS[0]), 'Sinnoh is part of the full game; what opens after it is not');
	A(from(HOME_PORT) === 'OlivinePort SinnohSandgemTown', "JohKanto's Champion: the S.S. ANNE sails to Sinnoh and no farther", from(HOME_PORT));
	champs.add('SINNOH');
	A(from(HOME_PORT) === 'OlivinePort SinnohSandgemTown' + past + ' A B', "Sinnoh's Champion: to every region at once", from(HOME_PORT));
	A(from('OlivinePort') === HOME_PORT + ' SinnohSandgemTown', 'they sail from Kanto only (Sinnoh keeps the docks it had)', from('OlivinePort'));
	A(from('A') === HOME_PORT && from('B') === HOME_PORT, 'and each sails home to Kanto', [from('A'), from('B')]);
	A(from('SinnohSandgemTown').startsWith(HOME_PORT), "as does Sandgem's", from('SinnohSandgemTown'));
	SAILINGS.splice(-2);
}

// ===== 2. the page a map opens =====
{
	const got = [['MAP_SINNOH_ROUTE202', 'HOENN'], ['MAP_JOHKANTO_ROUTE1', 'johto'], ['MAP_FIVE_ISLAND_MEADOW', 'kanto'], ['MAP_GRANITE_CAVE_1F', 'hoenn'], ['MAP_ROUTE1', 'KANTO'], ['MAP_ROUTE1', null], ['MAP_LAKE_OF_RAGE', 'kanto']].map(([m, h]) => regionPage(m, h));
	A(got.join() === 'sinnoh,johkanto,sevii,hoenn,kanto,kanto,johto', 'the fly map opens on the region the map is in', got);
	REGION_ORDER.push('kalos'); const u = regionPage('MAP_KALOS_ROUTE_4', 'kanto'); REGION_ORDER.pop();
	A(u === 'kalos' && regionPage('MAP_UNOVA_ROUTE_4', 'kanto') === 'unova', 'and a new region needs nothing but its page', u);
}

// ===== 4. in the game =====
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const STATE = { username: 'smoke', friendCode: 'SMOKEE', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const PARTY = [{ speciesId: 'pidgeot', name: 'PIDGEOT', level: 90, gender: 'M', friend: 70, types: ['Normal', 'Flying'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 300, atk: 200, def: 200, spa: 200, spd: 200, spe: 200 }, maxHP: 300, curHP: 300, exp: 729000, moves: [{ id: 'fly', name: 'Fly', pp: 15, maxPp: 15 }], num: 18 }];
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req) { } res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
	const f = u === '/' ? '/index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--mute-audio'] });
	const open = async (map, visited, region, champions, badges = {}) => {
		const page = await (await browser.createBrowserContext()).newPage(); page.errors = [];
		await page.setViewport({ width: 960, height: 640 });
		page.on('pageerror', e => page.errors.push(e.message));
		await page.evaluateOnNewDocument((st, party, visited, region, champions, badges) => {
			if (localStorage.getItem('magepunk_mp_token_v1')) return;
			localStorage.setItem('magepunk_mp_token_v1', 'smoke-token'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
			localStorage.setItem('magepunk_party_v1', JSON.stringify(party)); localStorage.setItem('magepunk_region', region);
			localStorage.setItem('magepunk_flypoints', JSON.stringify(visited));
			localStorage.setItem('magepunk_badges_v1', JSON.stringify({ badges, champion: Object.fromEntries(champions.map(r => [r, true])) }));
			localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true, sinnoh_starter_given: true }, vars: {} }));
		}, STATE, PARTY, visited, region, champions, badges);
		await page.goto(`http://localhost:${PORT}/overworld/index.html?map=${map}`, { waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__ow && window.__ow.world && window.__ow.world.current && window.__ow.battle && window.__ow.battle.data)), 60000);
		await sleep(2300);
		for (let i = 0; i < 40 && await page.evaluate(() => !!window.__ow.gateReport().blockedBy); i++) { await page.keyboard.press('KeyZ'); await sleep(220); }
		return page;
	};
	const menu = page => page.evaluate(async () => {
		const M = await import('/overworld/ow_menukeys.js'), ow = window.__ow, c = document.querySelector('canvas'), ui = ow.menuUi || [];
		const rows = ui.filter(b => /^sail:/.test(b.id));
		return { open: M.ferryMenu.open, idx: M.ferryMenu.idx, n: M.ferryDests().length, rows: rows.map(b => +b.id.split(':')[1]), labels: rows.map(b => b.label),
			fits: rows.every(b => b.y >= 0 && b.y + b.h <= c.height), h: Math.min(...rows.map(b => b.h)) / (c.height / 640), nav: ui.filter(b => /^sailpage:/.test(b.id)).map(b => b.id) };
	});
	const tap = async (page, id) => {
		const at = await page.evaluate(id => { const c = document.querySelector('canvas'), r = c.getBoundingClientRect(), b = (window.__ow.menuUi || []).find(b => b.id === id); return b && [r.left + (b.x + b.w / 2) * r.width / c.width, r.top + (b.y + b.h / 2) * r.height / c.height]; }, id);
		if (!at) return false;
		await page.mouse.click(at[0], at[1]); await sleep(300); return true;
	};
	const ALL = ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH'];
	const shot = async (page, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); } };

	// --- the S.S. ANNE's list, with ten regions more ---
	{
		const page = await open('SSAnne_Exterior', ['MAP_VERMILION_CITY'], 'kanto', ALL);
		await page.evaluate(async () => {
			const S = await import('/overworld/sailings.js'), M = await import('/overworld/ow_menukeys.js');
			for (const n of ['Unova', 'Kalos', 'Alola', 'Galar', 'Hisui', 'Paldea', 'Ransei']) {
				const s = { region: n.toUpperCase(), after: 'SINNOH', label: `Arrival Town (${n})`, map: 'MAP_SINNOH_SANDGEM_TOWN_' + n, file: 'SinnohSandgemTown', x: 12, y: 11, captain: [28, 11] };
				S.SAILINGS.push(s); M.FERRY_DESTS.splice(3 + S.SAILINGS.length - 1, 0, { label: s.label, file: s.file, x: 12, y: 11, sailing: s, requires: () => true });
			}
			M.ferryMenu.list = null; M.ferryMenu.idx = 0; M.ferryMenu.open = true;
		});
		await sleep(400);
		let m = await menu(page);
		A(m.n >= 15 && m.rows.length >= 6 && m.rows.length < m.n && m.rows[0] === 0 && m.fits && m.h >= 55, `a list of ${m.n} shows ${m.rows.length} at a time, each row a finger high (${Math.round(m.h)} px) and on the screen`, m);
		A(/Sinnoh/.test(m.labels.join()) && /Unova/.test(m.labels.join()), 'the regions come before the islands', m.labels);
		await shot(page, 'anne-top');
		for (let i = 0; i < m.n - 1; i++) { await page.keyboard.press('ArrowDown'); await sleep(50); }
		await sleep(250); m = await menu(page);
		A(m.idx === m.n - 1 && m.rows.includes(m.idx) && !m.rows.includes(0), 'the keys reach the last one, the list following', [m.idx, m.rows]);
		await page.keyboard.press('ArrowLeft'); await sleep(250); const back = await menu(page);
		A(back.idx < m.idx - 3 && back.rows.includes(back.idx), 'left (a pad\'s shoulder) goes back a screenful', [m.idx, back.idx]);
		const t1 = await tap(page, 'sailpage:prev'), a1 = await menu(page), t2 = await tap(page, 'sailpage:next'), a2 = await menu(page);
		A(t1 && t2 && a1.idx < back.idx && a2.idx > a1.idx && a2.open, 'and its arrows turn it by touch', [back.idx, a1.idx, a2.idx]);
		await shot(page, 'anne-mid');
		// tapping a row sails there
		const i = a2.labels.findIndex(l => /Sinnoh\)|Hisui|Galar|Alola/.test(l));
		A(i >= 0 && await tap(page, 'sail:' + a2.rows[i]) && await waitFor(() => page.evaluate(() => window.__ow.world.current.name === 'SinnohSandgemTown'), 20000), 'a tapped row sails', a2.labels);
		const line = () => page.evaluate(() => { const d = window.__ow.dialog; return (d && d.pages ? d.pages.flat().join(' ') : '') + ' | ' + (document.getElementById('hud') || {}).textContent; });
		A(await waitFor(async () => /S\.S\. ANNE sets sail/.test(await line()), 8000), 'on the S.S. ANNE', await line());
		A(page.errors.length === 0, 'no page error', page.errors.slice(0, 3));
		await page.close();
	}

	// --- FLY from Sinnoh with none of its badges, and the strip of seventeen ---
	{
		const kanto3 = { KANTO: { boulder: true, cascade: true, thunder: true } };
		const page = await open('SinnohSandgemTown', ['MAP_SINNOH_SANDGEM_TOWN', 'MAP_PEWTER_CITY'], 'kanto', ALL, kanto3);
		const fly = badges => page.evaluate(async badges => {
			const B = await import('/overworld/badges.js'), F = await import('/overworld/ow_fieldmoves.js'), st = (await import('/overworld/ow_menustate.js')).townMap, ow = window.__ow;
			const real = B.count('KANTO');
			st.open = false; F.useFieldMove('fly', ow.party ? ow.party[0] : null); await new Promise(r => setTimeout(r, 250));
			const d = ow.dialog; const out = { open: st.open, kanto: real, sinnoh: B.count('SINNOH'), said: d && d.pages ? d.pages.flat().join(' ') : '' };
			return out;
		}, badges);
		const f = await fly();
		A(f.kanto === 3 && f.sinnoh === 0 && f.open, "with Kanto's three badges and none of Sinnoh's, FLY opens the map in Sinnoh", f);
		await page.evaluate(async () => { const T = await import('/overworld/ow_menustate.js'), F = await import('/overworld/flydata.js');
			for (let i = F.REGION_ORDER.length; i < 17; i++) { const r = 'new' + i; F.REGION_ORDER.push(r); F.REGION_LABEL[r] = 'REGION ' + i; F.FLY[r] = F.FLY.sinnoh; F.GRID[r] = F.GRID.sinnoh; }
			T.townMap.open = true; });
		await sleep(300);
		const strip = () => page.evaluate(async () => { const st = (await import('/overworld/ow_menustate.js')).townMap, c = document.querySelector('canvas'), ui = window.__ow.menuUi || [], tabs = ui.filter(b => /^townreg:/.test(b.id)), nav = ui.filter(b => /^townpage:/.test(b.id));
			return { region: st.region, tabs: tabs.map(b => +b.id.split(':')[1]), fit: [...tabs, ...nav].every(b => b.x >= 0 && b.x + b.w <= c.width), w: Math.min(...tabs.map(b => b.w)) / (c.height / 480), nav: nav.length,
				clear: [...tabs, ...nav].sort((a, b) => a.x - b.x).every((b, i, l) => !i || l[i - 1].x + l[i - 1].w <= b.x) }; });
		const seen = [];
		for (let i = 0; i < 17; i++) { seen.push(await strip()); await page.keyboard.press('ArrowRight'); await sleep(90); }
		A(new Set(seen.map(s => s.region)).size === 17 && seen.every(s => s.tabs.includes(s.region) && s.fit && s.clear && s.w >= 90 && s.nav === 2), 'seventeen pages: each turned to is on the strip, its tabs readable, clear of each other and on screen', seen.find(s => !(s.tabs.includes(s.region) && s.fit && s.clear && s.w >= 90 && s.nav === 2)) || seen.map(s => s.region));
		const b0 = await strip(); await tap(page, 'townpage:next'); const b1 = await strip(); await tap(page, 'townpage:prev'); await tap(page, 'townpage:prev'); const b2 = await strip();
		A(b1.region === (b0.region + 1) % 17 && b2.region === (b0.region + 16) % 17, 'the arrows turn the page by touch', [b0.region, b1.region, b2.region]);
		await shot(page, 'fly-seventeen');
		// home, from a region away
		await page.evaluate(async () => { const T = await import('/overworld/ow_menustate.js'); T.townMap.region = 0; T.townMap.idx = (await import('/overworld/flydata.js')).FLY.kanto.findIndex(t => t.map === 'MAP_PEWTER_CITY'); });
		await sleep(200); await page.keyboard.press('KeyZ'); await sleep(500);
		for (let i = 0; i < 4 && await page.evaluate(() => !!window.__ow.dialog.blocking); i++) { await page.keyboard.press('KeyZ'); await sleep(350); }
		A(await waitFor(() => page.evaluate(() => window.__ow.world.current.map.id === 'MAP_PEWTER_CITY'), 20000), 'and you fly from Sinnoh to Pewter City');
		A(page.errors.length === 0, 'no page error', page.errors.slice(0, 3));
		await page.close();
		// (no region's badges: still refused)
		const page2 = await open('SinnohSandgemTown', ['MAP_SINNOH_SANDGEM_TOWN'], 'kanto', ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO'], { KANTO: { boulder: true } });
		const g = await page2.evaluate(async () => { const F = await import('/overworld/ow_fieldmoves.js'), st = (await import('/overworld/ow_menustate.js')).townMap; F.useFieldMove('fly', null); await new Promise(r => setTimeout(r, 200)); const d = window.__ow.dialog; return { open: st.open, said: d.pages ? d.pages.flat().join(' ') : '' }; });
		A(!g.open && /prevents using FLY/.test(g.said), 'with it earned nowhere, it is still refused', g);
		// --- the Sevii picture ---
		const pts = FLY.sevii.map(t => [t.name, markerPx('sevii', t.map)]);
		const cols = await page2.evaluate(async (file, pts) => { const im = new Image(); im.src = '/overworld/data/' + file; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); return { size: [im.width, im.height], px: pts.map(([n, p]) => [n, ...(p ? x.getImageData(p[0], p[1], 1, 1).data : [])]) }; }, (IMG.sevii || {}).file || 'townmap/none.png', pts).catch(e => ({ px: [], err: String(e) }));
		A(cols.px.length === 7 && cols.px.every(([, r, g, b]) => r > 200 && g < 130 && b < 130) && cols.size[0] === IMG.sevii.w && cols.size[1] === IMG.sevii.h, "the Sevii Isles' picture: each island's marker sits on its red dot", cols);
		await page2.evaluate(async () => { window.__ow.dialog.close?.(); const T = await import('/overworld/ow_menustate.js'), F = await import('/overworld/flydata.js'); T.townMap.region = F.REGION_ORDER.indexOf('sevii'); T.townMap.idx = 0; T.townMap.open = true; });
		await sleep(700); await shot(page2, 'fly-sevii');
		await page2.close();
	}
} finally { if (browser) await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
