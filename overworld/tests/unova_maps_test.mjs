// unova_maps_test.mjs — UNOVA's ground: its maps, sheets and layouts are in the game's data and can be walked
// (tools/import_unova.py; Plans/POSTGAME_PLAN.md stage 2). Its people and scripts: unova_people_test.mjs.
//   * every Unova map has its file, its layout and its sheet, under names of its own
//   * cells name metatiles that exist; metatiles name tiles the sheet has room for
//   * every warp and connection leads to an Unova map and to a warp that exists
//   * from Humilau City you can walk, surf and climb to every map but the eleven that a script opens (listed below), and
//     never out of Unova: nothing of the region is reachable before its boat is
//   * diagonal stairs: each lands on floor (two squares across, one up or down), and its partner brings you back
//   * in a browser, real keys: a stair in Opelucid City, down and up again; a side wall stops you
//   node overworld/tests/unova_maps_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { flood, loadMap, walkable, behaviorAt } from '../../tools/audit_tile_reach.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const D = path.join(ROOT, 'overworld/data');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9211, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 800) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }
const J = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));
const has = f => fs.existsSync(path.join(D, f));
const mangle = name => name.replace('gTileset_', '').replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2').replace(/([A-Za-z])(\d+)/g, '$1_$2').toLowerCase().replace(/^_/, '').replace(/__/g, '_');

// ===== 1. the data =====
const index = J('map_index.json');
const ids = Object.keys(index).filter(k => k.startsWith('MAP_UNOVA_'));
A(ids.length === 290, `${ids.length} Unova maps are in the map index (290)`);
A(ids.every(k => index[k].startsWith('Unova')) && !Object.entries(index).some(([k, v]) => !k.startsWith('MAP_UNOVA_') && /^Unova/.test(v)), 'each under a name of its own (MAP_UNOVA_* -> Unova*)');
const maps = {}, missing = [], badLayout = [], badCell = [], badWarp = [], lifts = [], sheets = new Map();
for (const id of ids) { const f = `maps/${index[id]}_map.json`; if (has(f)) maps[id] = J(f); else missing.push(f); }
for (const [id, m] of Object.entries(maps)) {
	if (m.id !== id || !String(m.layout).startsWith('LAYOUT_UNOVA_') || !has(`layouts/${m.layout}.json`)) { badLayout.push(id); continue; }
	const L = J(`layouts/${m.layout}.json`);
	if (L.map.length !== L.height || L.map.some(r => r.length !== L.width)) badLayout.push(id + ' size');
	const ts = mangle(L.primary_tileset);
	if (!sheets.has(ts)) {
		const png = `tilesets/${ts}_tiles.png`, mf = `tilesets/primary_${ts}_metatiles.json`;
		for (const x of [png, mf]) if (!has(x)) missing.push(x);
		const mts = has(mf) ? J(mf).metatiles : [];
		sheets.set(ts, mts.length);
		if (has(png)) {   // a PNG's size stands in its first chunk: width at byte 16, height at 20
			const b = fs.readFileSync(path.join(D, png)), room = (b.readUInt32BE(16) >> 3) * (b.readUInt32BE(20) >> 3);
			const over = mts.some(t => (t.tiles || []).some(r => ((typeof r === 'number' ? r : r.tile) & 0x3FF) >= room));
			if (over) badCell.push(ts + ' names a tile past its sheet');
		}
	}
	const n = sheets.get(ts);
	if (L.map.some(r => r.some(c => (c & 0x3FF) >= n))) badCell.push(id);
	if ((L.side_walls || []).some(([x, y, e]) => x < 0 || y < 0 || x >= L.width || y >= L.height || !(e > 0 && e < 16))) badLayout.push(id + ' side walls');
	for (const c of m.connections || []) if (!maps[c.map]) badWarp.push(`${id} connects to ${c.map}`);
	for (const w of m.warp_events || []) { const d = maps[w.dest_map]; if (w.dest_map === 'MAP_DYNAMIC') lifts.push(id); else if (!d) badWarp.push(`${id} warps to ${w.dest_map}`); else if (!(+w.dest_warp_id < d.warp_events.length)) badWarp.push(`${id} -> ${w.dest_map} warp ${w.dest_warp_id}`); }
}
A(missing.length === 0, `every map has its file, and each of the ${sheets.size} sheets in use its picture and metatiles`, missing.slice(0, 8));
A(badLayout.length === 0, 'every map has a layout of its own, whose rows match its size', badLayout.slice(0, 6));
A(badCell.length === 0, 'cells name metatiles their sheet has, and metatiles name tiles their picture has', badCell.slice(0, 6));
A(badWarp.length === 0, 'every warp and connection leads to an Unova map, at a warp that exists', badWarp.slice(0, 8));
A(lifts.sort().join() === 'MAP_UNOVA_CASTELIA_PLAZA_ELEVATOR,MAP_UNOVA_CASTELIA_PLAZA_ELEVATOR,MAP_UNOVA_VIRBANK_COMPLEX_ELEVATOR,MAP_UNOVA_VIRBANK_COMPLEX_ELEVATOR', '...but the doors of the two lifts, which lead to the floor you chose', lifts);
const lacking = ['HUMILAU_CITY', 'UNDELLA_TOWN', 'LACUNOSA_TOWN', 'OPELUCID_CITY', 'ICIRRUS_CITY_NORTH', 'MISTRALTON_CITY', 'DRIFTVEIL_CITY', 'NIMBASA_CITY', 'NACRENE_CITY', 'STRIATON_CITY', 'ACCUMULA_TOWN', 'NUVEMA_TOWN', 'ASPERTIA_CITY', 'FLOCCESY_TOWN', 'VIRBANK_CITY', 'LENTIMAS_TOWN'].filter(n => !maps['MAP_UNOVA_' + n]);
A(lacking.length === 0 && maps.MAP_UNOVA_CASTELIA_CITY_NORTH, 'its towns are there', lacking);

// ===== 2. walked end to end =====
// what only a script opens, by the source's own files:
const SCRIPTED = ['SEASIDE_CAVE_B1F', 'SEASIDE_CAVE_B2F', 'SEASIDE_CAVE_CHAMBER',               // the bridge you pass under, boulders in pits
	'CHAMPIONS_ROOM_ENTRANCE', 'CHAMPIONS_ROOM', 'HALL_OF_FAME',                   // the League's own warps
	// the legendaries' rooms (ours; walked in unova_legends_walk_test.mjs): two ways over a map's edge, and an island the
	// boat goes to. (The three behind a door that a script lays count as open here, like every door that comes and goes.)
	'PLEDGE_GROVE', 'ABUNDANT_SHRINE', 'LIBERTY_GARDEN', 'LIBERTY_LIGHTHOUSE', 'LIBERTY_CELLAR'];
const seen = flood('MAP_UNOVA_HUMILAU_CITY', 9, 33);
const cut = ids.filter(i => !seen.has(i)).map(i => i.slice(10)).sort();
A(JSON.stringify(cut) === JSON.stringify([...SCRIPTED].sort()), `from Humilau City you reach ${ids.length - cut.length} of ${ids.length} maps; the rest wait for a script`, cut);
const out = [...seen.keys()].filter(i => !i.startsWith('MAP_UNOVA_'));
A(out.length === 0, 'and nothing outside Unova', out.slice(0, 5));
const into = Object.entries(index).filter(([k, v]) => !k.startsWith('MAP_UNOVA_') && has(`maps/${v}_map.json`) && /"MAP_UNOVA_/.test(fs.readFileSync(path.join(D, `maps/${v}_map.json`), 'utf8'))).map(([k]) => k);
A(into.length === 0, 'no other map leads into Unova yet', into);

const STAIR = { 0xE8: [2, 1], 0xE9: [-2, 1], 0xEA: [2, -1], 0xEB: [-2, -1] };
let stairs = 0; const lost = [], oneWay = [];
for (const id of ids) {
	const m = loadMap(id);
	for (let y = 0; y < m.layout.height; y++) for (let x = 0; x < m.layout.width; x++) {
		const s = STAIR[behaviorAt(m, x, y)]; if (!s) continue;
		stairs++;
		const X = x + s[0], Y = y + s[1], b = STAIR[behaviorAt(m, X, Y)];
		if (!walkable(m, X, Y) && !walkable(m, x + s[0] / 2, y)) lost.push(`${id} ${x},${y}`);
		if (!walkable(m, x + s[0] / 2, y) && !(b && b[0] === -s[0] && b[1] === -s[1])) oneWay.push(`${id} ${x},${y}`);
	}
}
A(stairs === 488 && lost.length === 0, `${stairs} diagonal stairs, each landing on floor`, lost.slice(0, 6));
A(oneWay.length === 0, 'and each has its partner at the other end', oneWay.slice(0, 6));

// ===== 3. in a browser, real keys =====
const op = loadMap('MAP_UNOVA_OPELUCID_CITY');
const wall = (op.layout.side_walls || []).find(([x, y, e]) => e === 4 && walkable(op, x, y) && walkable(op, x, y - 1));
A(!!wall, 'Opelucid City has a ledge rim to try', wall);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' };
const STATE = { username: 'smoke', friendCode: 'SMOKEE', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const PARTY = [{ speciesId: 'rattata', name: 'LEAD', level: 40, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 120, atk: 90, def: 90, spa: 90, spd: 90, spe: 90 }, maxHP: 120, curHP: 120, exp: 64000, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's608.png', num: 19 }];
const notFound = [];
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req) { } res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
	fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { notFound.push(u); res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--mute-audio'] });
	const page = await browser.newPage(), errors = [];
	await page.setViewport({ width: 960, height: 640 });
	page.on('pageerror', e => errors.push(e.message));
	await page.evaluateOnNewDocument((st, party) => {
		localStorage.setItem('magepunk_mp_token_v1', 'smoke-token'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_party_v1', JSON.stringify(party)); localStorage.setItem('magepunk_region', 'JOHTO');
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, rival_tier0_done: true }, vars: {} }));
		localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant' }));
	}, STATE, PARTY);
	await page.goto(`http://localhost:${PORT}/overworld/index.html?map=UnovaOpelucidCity&x=20&y=8`, { waitUntil: 'domcontentloaded' });
	A(await waitFor(() => page.evaluate(() => !!(window.__ow && window.__ow.world && window.__ow.world.current && window.__ow.battle && window.__ow.battle.data)), 60000), 'the game boots in Opelucid City');
	await sleep(2500);
	const M = (f, ...a) => page.evaluate(f, ...a);
	for (let i = 0; i < 12 && await M(() => !!window.__ow.gateReport().blockedBy); i++) { await page.keyboard.press('KeyZ'); await sleep(150); }
	const look = await M(() => { const c = document.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, cols = new Set(); let dark = 0, n = 0; for (let i = 0; i < d.length; i += 4 * 97) { n++; cols.add((d[i] >> 3) + ',' + (d[i + 1] >> 3) + ',' + (d[i + 2] >> 3)); if (d[i] + d[i + 1] + d[i + 2] < 24) dark++; } return { id: window.__ow.world.current.map.id, colours: cols.size, dark: dark / n }; });
	A(look.id === 'MAP_UNOVA_OPELUCID_CITY' && look.colours >= 12 && look.dark < 0.3, `it draws: ${look.colours} colours, ${Math.round(look.dark * 100)}% dark`, look);
	if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, 'unova-opelucid.png') }); }
	const pos = () => M(() => [window.__ow.player.tx, window.__ow.player.ty]);
	const put = async (x, y, f) => { await M((x, y, f) => { const P = window.__ow.player; P.tx = x; P.ty = y; P.x = x * 16; P.y = y * 16; P.facing = f; P.moving = false; }, x, y, f); await sleep(200); };
	const step = async (k, ms = 130) => { await page.keyboard.down(k); await sleep(ms); await page.keyboard.up(k); await waitFor(() => M(() => !window.__ow.player.moving), 4000); await sleep(200); };
	await put(20, 8, 'right'); await step('ArrowRight');
	let p = await pos();
	A(p[0] === 22 && p[1] === 9, 'right on the stair at (20,8) takes you down it, to (22,9)', p);
	await put(22, 9, 'left'); await step('ArrowLeft');
	p = await pos();
	A(p[0] === 20 && p[1] === 8, 'left from (22,9) takes you back up, to (20,8)', p);
	if (wall) {
		await put(wall[0], wall[1] - 1, 'down'); await step('ArrowDown', 400);
		p = await pos();
		A(p[0] === wall[0] && p[1] === wall[1] - 1, `a side wall holds: down from (${wall[0]},${wall[1] - 1}) bumps`, p);
	}
	const lost404 = notFound.filter(u => /\/tilesets\/|\/layouts\/|\/maps\//.test(u));
	A(lost404.length === 0, 'no map, layout or sheet was missing', lost404.slice(0, 6));
	A(errors.length === 0, 'the page raised no error', errors.slice(0, 3));
} finally {
	if (browser) await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
