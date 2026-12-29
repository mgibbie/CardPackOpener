// hoenn_heights_test.mjs — HOENN's cliffs, bridges, walls along the edge of a tile, and the rails and bumpy slopes that
// take a BIKE (engine.js heightBlocked / wallBetween, overworld/bike_ground.js). Until 2026-12-28 anyone strolled up a
// cliff, off the side of a bridge and along a rail, and a surfer passing under a bridge came out of the water.
//   OLD=1 serves the overworld's code as it is on origin/main: it must then fail (OLD=<ref> for another commit)
//   node overworld/tests/hoenn_heights_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9907, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OLD = process.env.OLD === '1' ? 'origin/main' : process.env.OLD;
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

const step = async (page, k, wait = 500) => { await page.keyboard.down(k); await sleep(90); await page.keyboard.up(k); await sleep(wait); };
const where = page => page.evaluate(() => { const p = window.__ow.player; return { at: [p.tx, p.ty], facing: p.facing, surfing: p.surfing, moving: p.moving, map: window.__ow.world.current.name }; });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const quiet = page => page.evaluate(() => { const ow = window.__ow; ow.encounters.roll = () => null; ow.trainers.checkSight = () => false; for (const t of ow.trainers.list) if ('range' in t) t.range = 0; for (const n of ow.npcs.list) if (n.wander) { n.wander = false; n.tx = n.ty = -99; } });   // (and nobody strolls into the way: ROUTE 110's bridge has a man who does)
const say = page => page.evaluate(() => document.querySelector('#hud')?.textContent || '');
const go = (page, url) => page.goto(`http://localhost:${PORT}/overworld/index.html${url}`, { waitUntil: 'domcontentloaded' }).then(() => ready(page));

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
	A(await go(page, '?map=Route119&x=13&y=82'), 'the game boots');
	await quiet(page); await page.evaluate(async () => { const B = await import('/overworld/bag.js'); if (!B.count('acrobike')) B.addItem('acrobike', 1); });
	const put = (map, x, y, o = {}) => page.evaluate(async (map, x, y, o) => { const ow = window.__ow, p = ow.player; if (ow.world.current.name !== map) await ow.moveToMap(map, x, y); p.surfing = !!o.surf; p.biking = !!o.bike; p.setTile(x, y); if (o.h) p.elev = o.h; p.facing = o.facing || 'down'; }, map, x, y, o).then(() => sleep(700)).then(() => quiet(page));
	const still = async () => { for (let i = 0; i < 60; i++) { const a = await where(page); await sleep(150); const b = await where(page); if (same(a, b) && !b.moving) return b; } return where(page); };
	const K = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
	/** Hold a key till the game has taken it: you set off, or twenty frames went by. (Timed in ms, a press fell between two frames of a busy machine.) */
	const hold = async k => {
		await page.keyboard.down(k);
		await page.evaluate(() => new Promise(done => { const p = window.__ow.player, x = p.tx, y = p.ty; let n = 0; const f = () => (p.moving || p.tx !== x || p.ty !== y || ++n > 20 ? done() : requestAnimationFrame(f)); requestAnimationFrame(f); }));
		await page.keyboard.up(k);
	};
	/** Press a way until you stand on a new tile, or are plainly refused (the first press may only turn you). */
	const walk = async ways => { let at = await still(); for (const w of ways.split(' ')) for (let i = 0; i < 3; i++) { const was = at; await hold(K[w]); at = await still(); if (!same(at.at, was.at) || at.map !== was.map) break; } return at; };

	// ===== 1. cliffs =====
	await put('Route114', 14, 52); let at = await walk('down');
	A(same(at.at, [14, 52]), 'ROUTE 114: nobody walks off the cliff', at);
	await put('Route114', 14, 53); at = await walk('up'); A(same(at.at, [14, 53]), '...nor up it', at);
	at = await walk('right'); A(same(at.at, [15, 53]), '...along its foot is open ground', at);

	// ===== 2. a bridge, over and under =====
	await put('Route119', 13, 83); at = await walk('down down down'); A(same(at.at, [13, 86]), 'ROUTE 119: the path runs on under the bridge', at);
	await put('Route119', 13, 83); at = await walk('down left'); A(same(at.at, [13, 84]), '...and under it you cannot step up onto the bridge', at);
	at = await walk('right'); A(same(at.at, [13, 84]), '...on either side', at);
	const stroll = await page.evaluate(() => { const ow = window.__ow, n = Object.assign(Object.create(ow.npcs.list[0]), { tx: 13, ty: 84, homeX: 13, homeY: 84, rangeX: 3, rangeY: 3, ev: { elevation: ow.player.elev } }), c = { world: ow.world, occupied: () => false }; return [n.canStep(12, 84, c, 'left'), n.canStep(14, 84, c, 'right'), n.canStep(13, 85, c, 'down')]; });
	A(same(stroll, [false, false, true]), '...nor does anybody who strolls about there', stroll);
	await put('Route119', 11, 84); at = await walk('right right right right'); A(same(at.at, [15, 84]), 'the bridge itself is walked straight over', at);
	at = await walk('left left up'); A(same(at.at, [13, 84]), '...and nobody drops off its side', at);

	// ===== 3. walls along the edge of a tile =====
	await put('LilycoveCity_ContestHall', 12, 10); at = await walk('left'); A(same(at.at, [12, 10]), "the CONTEST HALL's stands: a wall along the seat's edge", at);
	await put('LilycoveCity_ContestHall', 11, 10); at = await walk('right'); A(same(at.at, [11, 10]), '...from the other side too', at);
	at = await walk('down down down right up'); A(same(at.at, [12, 12]) || same(at.at, [12, 11]), '...and round by the end of it there is a way', at);

	// ===== 4. rails =====
	await put('Route119', 19, 7, { facing: 'left' }); at = await walk('left'); let hud = await say(page);
	A(same(at.at, [19, 7]) && /too narrow to walk/.test(hud) && /BIKE/.test(hud), 'a rail: nobody walks along it, and the game says what would', { at, hud });
	await shoot(page, 'rail_foot');
	await page.keyboard.press('v'); await sleep(200); at = await walk('left left left'); A(at.at[0] < 18 && at.at[0] > 10 && at.at[1] === 7, '...a BIKE rides it', at);
	await shoot(page, 'rail_bike');
	await page.keyboard.press('v'); await sleep(200); hud = await say(page);
	A(await page.evaluate(() => window.__ow.player.biking) && /no room to get off/.test(hud), '...and there is no getting off half way', hud);
	const ride = async (x, y, w = 'left') => { await page.keyboard.down(K[w]); await waitFor(async () => { const a = (await where(page)).at; return a[0] === x && a[1] === y; }, 8000); await page.keyboard.up(K[w]); at = await still(); return null; };
	const hops = page.evaluate(async () => { const p = window.__ow.player, h = p.onHop; window.__hop = 0; p.onHop = () => { window.__hop++; h?.(); }; });
	await hops; await ride(10, 7) || await ride(10, 5, 'up') || await ride(7, 5); const hopped = await page.evaluate(() => window.__hop);
	A(at.at[0] <= 7 && at.at[1] === 5 && hopped === 2, '...over the one post between the two rails it hops, to the far bank', { at, hopped });
	await page.keyboard.press('v'); await sleep(200); A(!await page.evaluate(() => window.__ow.player.biking), '...where you get off');
	await put('Route119', 16, 7, { facing: 'right' }); at = await walk('right right right'); A(same(at.at, [19, 7]), 'one who stands on a rail on foot already (an old save) may walk off it', at);

	// ===== 5. a bumpy slope =====
	await put('JaggedPass', 21, 30, { facing: 'up' }); await put('JaggedPass', 21, 31, { facing: 'up' }); at = await walk('up'); hud = await say(page);
	A(same(at.at, [21, 31]) && /bumps are too steep/.test(hud), 'JAGGED PASS: nobody climbs the bumps on foot', { at, hud });
	await put('JaggedPass', 21, 31, { bike: true, facing: 'up' }); at = await walk('up up up up up'); A(at.at[1] <= 26, '...a BIKE hops up them', at);

	// ===== 6. SURF, under a bridge =====
	await put('Route110', 24, 24, { surf: true, facing: 'right' }); at = await walk('right right'); A(same(at.at, [26, 24]) && at.surfing, 'ROUTE 110: a surfer passes in under CYCLING ROAD, still on the water', at);
	await shoot(page, 'under_bridge');
	at = await walk('right right right right'); A(same(at.at, [30, 24]) && at.surfing, '...and out at the other side', at);
	await put('Route110', 27, 21); at = await walk('down down down'); A(same(at.at, [27, 24]) && !at.surfing, '...while overhead one walks the bridge', at);
	at = await walk('left left'); A(same(at.at, [26, 24]) && !at.surfing, '...and stays on it', at);

	// ===== 7. saves =====
	const resume = async pos => { await page.goto(`http://localhost:${PORT}/overworld/bike_ground.js`); await page.evaluate(p => localStorage.setItem('magepunk_pos_v1', JSON.stringify(p)), pos); await go(page, ''); await quiet(page); await sleep(700); return still(); };
	const kept = async () => { const read = () => page.evaluate(() => { const s = JSON.parse(localStorage.getItem('magepunk_pos_v1') || '{}'), p = window.__ow.player; return { s, now: s.x === p.tx && s.y === p.ty }; }); await waitFor(async () => (await read()).now, 8000); return (await read()).s; };
	await put('Route110', 24, 24, { surf: true, facing: 'right' }); await walk('right right right'); const under = await kept();
	at = await resume(under); A(same(at.at, [27, 24]) && at.surfing, 'a game closed under the bridge opens on the water under it', { under, at });
	at = await walk('right right'); A(same(at.at, [29, 24]) && at.surfing, '...and SURFs on', at);
	await put('Route110', 27, 21); await walk('down down down'); const over = await kept();
	at = await resume(over); A(same(at.at, [27, 24]) && !at.surfing, '...one closed on the bridge opens on the bridge', { over, at });
	at = await resume({ map: 'Route119', x: 12, y: 7, facing: 'down' }); A(at.map === 'Route119' && same(at.at, [12, 7]), 'a save from before all this, out on a rail', at);
	at = await walk('left right right right'); A(same(at.at, [14, 7]), '...walks about there as it did', at);
	await put('Route119', 14, 84); at = await walk('up'); A(same(at.at, [14, 83]), '...on all of that map', at);
	const early = await kept(); A(early.map === 'Route119' && early.h == null, '...and is saved so until it leaves', early);
	await page.evaluate(async () => { await window.__ow.moveToMap('Route114', 14, 53); await window.__ow.moveToMap('Route119', 14, 84); }); await quiet(page); await sleep(700);
	at = await walk('up'); A(same(at.at, [14, 84]) && (await kept()).h === 4, '...but not once it has been away', { at, kept: await kept() });

	// ===== 8. nothing and nobody is out of reach =====
	const reach = await page.evaluate(async () => {
		const ow = window.__ow, p = ow.player, w = ow.world, keep = {}, out = {};
		for (const k of ['onArrive', 'canStep', 'onBump', 'pushBoulder', 'onHop', 'onSpin', 'onTooSteep', 'onNeedsBike', 'gateBlocks', 'stepRefused']) { keep[k] = p[k]; p[k] = null; }
		for (const [map, starts] of [['Route119', [[19, 7], [13, 86]]], ['SafariZone_South', [[16, 6]]]]) {
			await ow.moveToMap(map, ...starts[0]); const L = w.current.layout, seen = new Map(), todo = starts.map(s => [...s, w.elevationAt(...s), false]);
			while (todo.length) {
				const [x, y, h, surf] = todo.pop(), key = [x, y, h, surf].join(); if (seen.has(key)) continue; seen.set(key, 1);
				for (const [d, dx, dy] of [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]]) {
					p.setTile(x, y); p.elev = h; p.facing = d; p.biking = true; p.surfing = surf || w.isSurfable(x + dx, y + dy);
					p.tryMove(d); for (let i = 0; i < 60 && p.moving; i++) p.update(1, null);
					if (p.tx >= 0 && p.ty >= 0 && p.tx < L.width && p.ty < L.height) todo.push([p.tx, p.ty, p.elev, p.surfing]);
				}
			}
			const got = new Set([...seen.keys()].map(k => k.split(',').slice(0, 2).join()));
			out[map] = [got.size, w.current.map.object_events.filter(o => /ITEM_BALL|TRAINER/.test((o.graphics_id || '') + (o.trainer_type || '')) || o.script).filter(o => ![[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => got.has((+o.x + a) + ',' + (+o.y + b)))).map(o => [o.graphics_id, o.x, o.y].join(' '))];
		}
		Object.assign(p, keep); p.surfing = p.biking = false; return out;
	});
	for (const [map, [n, lost]] of Object.entries(reach)) A(n > 300 && !lost.length, `${map}: with SURF and a BIKE, everybody and every item can still be got to (${n} tiles)`, lost);
	A(!errors.length, 'no page errors', errors);
} catch (e) { A(false, 'harness: ' + e.stack); }
await browser?.close(); server.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
