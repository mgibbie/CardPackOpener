// wild_tiles_test.mjs — what the ground does when you walk on it, in HOENN and SINNOH (the behaviors of the decomp's
// metatile_behavior.c). Until 2026-12-28 only tall grass counted on an Emerald map, puddles and a beach's shallows were
// deep sea (no walking in without SURF), and a current was not water at all. Played with the keys:
//   1. wild POKeMON live where the decomp puts them: the deep sand of ROUTE 111, ROUTE 113's ash, SINNOH's snow, a cave's
//      floor, the sea bed's weed; and not on the paths beside them
//   2. sand and snow keep your prints
//   3. a step into ash cleans the tile, fills the SOOT SACK by one (only if you have it), and the ash falls again
//   4. puddles and shallows are waded through; the sea, KANTO's too, still wants SURF; a current is water; a SHIP's stair is not
//   OLD=1 serves the overworld's code as it is on origin/main: it must then fail (OLD=<ref> for another commit)
//   node overworld/tests/wild_tiles_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9994, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OLD = process.env.OLD === '1' ? 'origin/main' : process.env.OLD;
const swapped = f => OLD && /^overworld\/(\w+\.js|hoenn_lost_data\.json)$/.test(f);
const before = f => { try { return execFileSync('git', ['show', OLD + ':' + f], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(60); } return false; }

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const STATE = { username: 'smoke', friendCode: 'SMOKEE', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const mon = (speciesId, level = 60) => ({ speciesId, name: speciesId.toUpperCase(), level, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 400, atk: 300, def: 300, spa: 300, spd: 300, spe: 300 }, maxHP: 400, curHP: 400, exp: 0, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's608.png', num: 19 });
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req) { } res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
	if (swapped(u.slice(1))) { const was = before(u.slice(1)); res.writeHead(was ? 200 : 404, { 'content-type': MIME[path.extname(u)] }); res.end(was || 'nf'); return; }
	const f = u === '/' ? '/index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
let browser;
const ready = page => waitFor(() => page.evaluate(() => !!(window.__ow?.world?.current?.layout && window.__ow.battle?.data && !window.__ow.gateReport().loading)), 60000);
const shoot = async (page, name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };

const put = (page, map, x, y, facing = 'down') => page.evaluate(async (map, x, y, facing) => { const ow = window.__ow; await ow.moveToMap(map, x, y); ow.player.setTile(x, y); ow.player.facing = facing; }, map, x, y, facing).then(() => sleep(600));
/** every tile of a map a wild POKeMON would come out on (the roll itself, with its dice always kind), by behavior */
const wild = (page, map, id, surfing = false) => page.evaluate(async (map, id, surfing) => {
	const ow = window.__ow; await ow.moveToMap(map, 1, 1);
	const w = ow.world, lay = w.current.layout, out = {}, dice = Math.random; let n = 0;
	Math.random = () => 0;
	try { for (let y = 0; y < lay.height; y++) for (let x = 0; x < lay.width; x++) if (w.isPassable(x, y) && ow.encounters.roll(id, w, x, y, surfing)) { n++; const b = w.behaviorAt(x, y).toString(16); out[b] = (out[b] || 0) + 1; } } finally { Math.random = dice; }
	return { n, out };
}, map, id, surfing);
/** a tile with this behavior you can step onto from beside it: where to stand and which key */
const beside = (page, behaviors, from = [0]) => page.evaluate((bs, from) => {
	const ow = window.__ow, w = ow.world, lay = w.current.layout, D = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [1, 0], ArrowRight: [-1, 0] };
	const plain = (x, y) => w.isPassable(x, y) && from.includes(w.behaviorAt(x, y)) && !ow.npcs.list.some(n => n.tx === x && n.ty === y) && !ow.trainers.list.some(n => n.tx === x && n.ty === y);
	for (let y = 1; y < lay.height - 1; y++) for (let x = 1; x < lay.width - 1; x++) if (bs.includes(w.behaviorAt(x, y)) && w.isPassable(x, y) && !ow.items.balls.some(o => o.tx === x && o.ty === y))
		for (const k in D) { const [dx, dy] = D[k]; if (plain(x + dx, y + dy) && (from.length > 1 || w.elevationAt(x, y) === w.elevationAt(x + dx, y + dy))) return { at: [x + dx, y + dy], on: [x, y], k }; }
	return null;
}, behaviors, from);
const step = async (page, k) => { await page.keyboard.down(k); await sleep(90); await page.keyboard.up(k); await sleep(500); };
const where = page => page.evaluate(() => { const p = window.__ow.player; return { at: [p.tx, p.ty], surfing: p.surfing }; });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
	const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
	await page.setViewport({ width: 960, height: 640 });
	await page.evaluateOnNewDocument((st, party) => {
		if (localStorage.getItem('magepunk_mp_token_v1')) return;
		localStorage.setItem('magepunk_mp_token_v1', 'smoke-token'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_party_v1', JSON.stringify(party)); localStorage.setItem('magepunk_region', 'hoenn'); localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant', battleAnim: 'off' }));
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true }, vars: {} }));
	}, STATE, [mon('treecko')]);
	await page.goto(`http://localhost:${PORT}/overworld/index.html?map=Route111&x=20&y=100`, { waitUntil: 'domcontentloaded' });
	A(await ready(page), 'the game boots');

	// ===== 1. where they live =====
	const WANT = [
		['Route111', 'MAP_ROUTE111', { 6: 687 }, "ROUTE 111: all of the desert's deep sand, and nothing beside it"],
		['Route113', 'MAP_ROUTE113', { 24: 270 }, 'ROUTE 113: the ash grass, not the path'],
		['JaggedPass', 'MAP_JAGGED_PASS', { 2: 18, 24: 17 }, "JAGGED PASS: its grass and its ash grass"],
		['Route130', 'MAP_ROUTE130', {}, 'ROUTE 130: nothing on foot while MIRAGE ISLAND is away'],
		['SinnohRoute216', 'MAP_SINNOH_ROUTE216', { 2: 146 }, 'SINNOH ROUTE 216: the snowy grass'],
		['SinnohRoute217', 'MAP_SINNOH_ROUTE217', { 2: 271 }, 'SINNOH ROUTE 217: the snowy grass'],
	];
	for (const [map, id, want, what] of WANT) {
		const got = await wild(page, map, id), g = got.out;
		A(same(Object.keys(g).sort(), Object.keys(want).sort()) && Object.entries(want).every(([b, n]) => Math.abs(g[b] - n) <= 3), what, got);
	}
	const mine = await wild(page, 'SinnohOreburghMine_B1F', 'MAP_SINNOH_OREBURGH_MINE_B1F'); A(mine.n > 100, 'OREBURGH MINE: a cave is one all over', mine);
	const bed = await wild(page, 'Underwater_Route124', 'MAP_UNDERWATER_ROUTE124'); A(bed.n > 50 && Object.keys(bed.out).every(b => b === '22' || b === '2a'), 'the sea bed: in the weed', bed);
	const drift = await wild(page, 'Route134', 'MAP_ROUTE134', true); A(drift.n > 0 && !Object.keys(drift.out).some(b => /^5[0-3]$/.test(b)), 'nothing bites in a current', drift);

	// ===== 2. prints =====
	await put(page, 'Route111', 20, 100);
	const quiet = () => page.evaluate(() => { const ow = window.__ow; ow.encounters.roll = () => null; ow.trainers.checkSight = () => false; for (const t of ow.trainers.list) if ('range' in t) t.range = 0; });
	const walkOnto = async (map, bs, name, from) => {
		await put(page, map, 1, 1); await quiet();
		const s = await beside(page, bs, from); if (!s) return { none: map };
		await put(page, map, ...s.at); await quiet(); await page.evaluate(() => { const f = window.__ow.stepFx; window.__fx = []; if (f) f.push = function (e) { window.__fx.push(e.kind); return Array.prototype.push.call(this, e); }; });
		await step(page, s.k); if (name) await shoot(page, name);
		return { ...s, ...await where(page), stood: s.at, fx: await page.evaluate(() => window.__fx) };
	};
	const sand = await walkOnto('Route111', [6], 'sand'); A(sand.on && same(sand.at, sand.on) && sand.fx.includes('print'), 'a step into deep sand leaves a print', sand);

	// ===== 3. ash =====
	const ash = async sack => {
		await page.evaluate(sack => { const B = window.__ow.Bag; if (B.count('sootsack') !== sack) sack ? B.addItem('sootsack', 1) : B.useItem?.('sootsack'); }, sack);
		const held = () => page.evaluate(() => JSON.parse(localStorage.getItem('magepunk_events_v1') || '{}').ash || 0), was = await held();
		const s = await walkOnto('Route113', [0x24], sack ? 'ash' : null), now = await held();
		return { ...s, got: now - was, left: await page.evaluate(([x, y]) => window.__ow.world.behaviorAt(x, y), s.on) };
	};
	const bare = await ash(0); A(bare.on && same(bare.at, bare.on) && bare.got === 0 && bare.left !== 0x24, 'a step into ash cleans the grass; with no SOOT SACK there is nothing to hold it', bare);
	const full = await ash(1); A(full.got === 1 && full.left !== 0x24 && full.fx.includes('ash'), 'with the SOOT SACK it takes one in, and a puff goes up', full);
	await put(page, 'Route111', 20, 100); await put(page, 'Route113', ...full.stood);
	A(await page.evaluate(([x, y]) => window.__ow.world.behaviorAt(x, y), full.on) === 0x24, 'come back and the ash has fallen again');

	// ===== 4. water =====
	for (const [map, b, what] of [['Route120', 0x16, 'a puddle on ROUTE 120'], ['SinnohRoute212_South', 0x16, 'a puddle on SINNOH ROUTE 212'], ['LilycoveCity', 0x17, 'the shallows at LILYCOVE'], ['Route23', 0x17, 'the shallows on ROUTE 23']]) {
		const w = await walkOnto(map, [b], map, b === 0x17 ? [0, 0x21] : undefined); A(w.on && same(w.at, w.on) && !w.surfing, 'you walk into ' + what, w);
	}
	const sea = async map => page.evaluate(async map => {
		const ow = window.__ow; await ow.moveToMap(map, 1, 1); const w = ow.world, lay = w.current.layout, n = {};
		for (let y = 0; y < lay.height; y++) for (let x = 0; x < lay.width; x++) if (w.isPassable(x, y)) { const b = w.behaviorAt(x, y).toString(16); const r = n[b] ||= [0, 0]; r[w.isSurfable(x, y) ? 0 : 1]++; }
		return n;
	}, map);
	const r134 = await sea('Route134'); A(['50', '51', '52', '53'].some(b => r134[b]) && ['50', '51', '52', '53', '15'].every(b => !r134[b] || !r134[b][1]) && r134['17'][0] === 0, 'ROUTE 134: sea and currents are water, its shallows are not', r134);
	const r21 = await sea('Route21_North'); A(r21['15']?.[0] > 100 && !r21['15'][1] && !r21['17']?.[0], 'KANTO ROUTE 21: the sea is water, its shallows are not', r21);
	const seaf = await sea('SeafoamIslands_B4F'); A(!seaf['17']?.[1], 'SEAFOAM ISLANDS B4F: shallows at the sea\'s own height stay water', seaf);
	const ship = await sea('AbandonedShip_Rooms_1F').then(async a => ({ ...a, ...await sea('AbandonedShip_Deck') })); A(!ship['1b']?.[0], 'the ABANDONED SHIP\'s stair is not water', ship['1b']);
	const wet = await walkOnto('Route134', [0x15], 'sea', [0x17, 0x21]); A(wet.on && (same(wet.at, wet.stood) && !wet.surfing), 'and nobody walks into the sea', wet);
	// riding in: the wave leaves you standing in the shallows, on ROUTE 124 and SINNOH's ROUTE 213
	for (const map of ['Route124', 'SinnohRoute213']) {
		await put(page, map, 1, 1); await quiet();
		const s = await beside(page, [0x17], [0x15, 0x15]); await put(page, map, ...s.at); await page.evaluate(() => { window.__ow.player.surfing = true; }); await quiet();
		await step(page, s.k); const w = await where(page); A(same(w.at, s.on) && !w.surfing, `${map}: the surf ends in the shallows`, { s, w });
	}
	A(!errors.length, 'no page errors', errors);
} catch (e) { A(false, 'harness: ' + e.stack); }
await browser?.close(); server.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
