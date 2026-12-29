// forced_moves_test.mjs — ground that moves you (overworld/forced_moves.js): ice, currents, arrow tiles, slides, muddy
// slopes and CYCLING ROAD's hill, in every region. Until 2026-12-28 all of them were plain floor or still water.
//   1. every room built around them can be finished: from each door, the game's own Player is sent every way from every
//      tile it can come to rest on, and must reach every other door the room's walls allow
//   2. with the keys: one push crosses the ice, a current takes a surfer, an arrow spins you to its stop, and a wall
//      gives you back control
//   3. a save loaded onto ice stands still; an open menu holds you; none of it counts as steps
//   4. a slope lets only a BIKE up; CYCLING ROAD rolls you down unless you hold B
//   OLD=1 serves the overworld's code as it is on origin/main: it must then fail (OLD=<ref> for another commit)
//   node overworld/tests/forced_moves_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9995, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OLD = process.env.OLD === '1' ? 'origin/main' : process.env.OLD;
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
const quiet = page => page.evaluate(() => { const ow = window.__ow; ow.encounters.roll = () => null; ow.trainers.checkSight = () => false; for (const t of ow.trainers.list) if ('range' in t) t.range = 0; });
/**
 * Send the game's own Player every way from every tile it comes to rest on, starting at (x, y), with nobody else about.
 * {rest, over: tiles come to rest on / passed over, endless: a push that never stopped}
 */
const explore = (page, map, starts, bikes) => page.evaluate(async (map, starts, bikes) => {
	const ow = window.__ow, p = ow.player, w = ow.world; await ow.moveToMap(map, ...starts[0]);
	const keep = {}; for (const k of ['onArrive', 'canStep', 'onBump', 'pushBoulder', 'onHop', 'onSpin', 'onTooSteep', 'onNeedsBike', 'gateBlocks', 'stepRefused']) { keep[k] = p[k]; p[k] = null; }
	const lay = w.current.layout, out = {}; let endless = null;
	const balls = ow.items.balls.slice();
	try {
		for (const [sx, sy] of starts) {
			ow.items.balls = balls.slice();
			const rest = new Set([sx + ',' + sy]), over = new Set(rest), todo = [[sx, sy]];
			while (todo.length) {
				const [x, y] = todo.pop();
				for (const d of ['up', 'down', 'left', 'right', 'BIKE up', 'BIKE down', 'BIKE left', 'BIKE right']) {
					const bike = d.startsWith('BIKE'); if (bike && !bikes) continue;
					p.surfing = false; p.biking = bike; p.setTile(x, y); p.facing = d.replace('BIKE ', '');
					const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[p.facing]; if (w.isSurfable(x + dx, y + dy)) p.surfing = true;   // (SURF, wherever there is water ahead)
					p.update(1e-6, p.facing); let n = 0;
					while (p.moving && n++ < 400) { p.update(1, d === 'BIKE up' && w.behaviorAt(p.tx, p.ty) === 0xD0 ? 'up' : null); if (p.tx < 0 || p.ty < 0 || p.tx >= lay.width || p.ty >= lay.height) break; over.add(p.tx + ',' + p.ty); }
					if (n >= 400) endless = [map, x, y, d];
					const k = p.tx + ',' + p.ty;
					if (p.tx >= 0 && p.ty >= 0 && p.tx < lay.width && p.ty < lay.height && !rest.has(k)) { rest.add(k); todo.push([p.tx, p.ty]); }
					// an item beside a resting place is picked up, and the way it lay in is open: begin again
					const got = ow.items.balls.filter(b => Math.abs(b.tx - p.tx) + Math.abs(b.ty - p.ty) === 1);
					if (got.length) { ow.items.balls = ow.items.balls.filter(b => !got.includes(b)); todo.push(...[...rest].map(q => q.split(',').map(Number))); }
				}
			}
			out[sx + ',' + sy] = { rest: [...rest], over: [...over] };
		}
	} finally { Object.assign(p, keep); p.surfing = p.biking = false; ow.items.balls = balls; }
	const things = [...ow.npcs.list.map(n => ['person', n.tx, n.ty]), ...ow.trainers.list.map(n => ['trainer', n.tx, n.ty]), ...ow.items.balls.map(n => ['item ' + (n.key || n.id), n.tx, n.ty])];
	for (const n of w.current.map.object_events || []) if (/_SN[A-Z]+$/.test(n.script || '') && !things.some(t => t[1] === n.x && t[2] === n.y)) things.push(['away for now: ' + n.script, n.x, n.y]);   // (REGIGIGAS waits for a Champion)
	return { out, endless, things: things.map(t => [...t, Object.keys(out).filter(k => out[k].rest.some(q => { const [a, b] = q.split(',').map(Number); return Math.abs(a - t[1]) + Math.abs(b - t[2]) <= 1; })).length]) };
}, map, starts, bikes);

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
	const boot = async () => { await page.goto(`http://localhost:${PORT}/overworld/index.html?map=ShoalCave_LowTideIceRoom&x=2&y=2`, { waitUntil: 'domcontentloaded' }); return ready(page); };
	A(await boot(), 'the game boots');

	await quiet(page);

	// ===== 1. every room can be finished =====
	// [map, tiles carried over, never rested on: at least, doors one cannot get to from another (as in the original: a hole's landing, a way out), things needing CUT, a leap or ROCK CLIMB]
	await page.evaluate(() => window.__ow.moveToMap('Route20', 60, 10));   // (which sets SEAFOAM's boulders out, so its currents run)
	const ROOMS = [
		['RocketHideout_B2F', 30], ['RocketHideout_B3F', 12], ['FiveIsland_RocketWarehouse', 80], ['ShoalCave_LowTideIceRoom', 70], ['MahoganyGym', 60],
		['FourIsland_IcefallCave_B1F', 25, '12,12>* 12,3>* *>12,12 *>15,16'], ['IcePath1F', 120, '4,19>36,27 4,19>37,13 37,5>36,27 37,5>37,13 36,27>4,19 36,27>37,5 37,13>4,19 37,13>37,5'], ['IcePathB1F', 14, '*>*'],
		['IcePathB2FMahoganySide', 180, '17,1>* *>9,11 *>11,4 *>4,6 *>4,12 *>12,12'], ['IcePathB2FBlackthornSide', 45], ['SinnohSnowpointTemple_B1F', 45], ['SinnohSnowpointTemple_B2F', 40], ['SinnohSnowpointTemple_B3F', 40],
		['SinnohSnowpointTemple_B4F', 70], ['SinnohSnowpointTemple_B5F', 100], ['Route110_TrickHousePuzzle8', 110],
		['SeafloorCavern_Room6', 90, '4,1>11,21 14,8>*'], ['SeafloorCavern_Room7', 100], // (few tiles: the ledges have a wall along the water, so from most of them you cannot SURF into the current)
		['SeafoamIslands_B3F', 18, '*>31,4 *>29,5 31,4>* 29,5>* *>31,16 31,16>* *>23,9 *>24,9 23,9>* 24,9>*'], ['SeafoamIslands_B4F', 9, '*>8,17 *>9,17'], ['ViridianCity_Gym', 0], ['SinnohCanalaveCity_Gym', 0],
		['Route132', 30], ['Route133', 180], ['Route134', 200], ['GraniteCave_B1F', 1, '*>*'], ['Route111', 1], ['SafariZone_Southwest', 0], ['SinnohRoute209', 1], ['SinnohRoute227', 3], ['SinnohRoute228', 3, '', 1],
	];
	for (const [map, carried, oneWay = '', beyond = 0] of ROOMS.filter(r => !process.env.ROOMS || process.env.ROOMS.split(' ').includes(r[0]))) {
		// its doors; the holes of the ice above ICEFALL CAVE; and on a route, one tile of every way in over its edge (all of them where a current runs)
		const [doors, more] = await page.evaluate(async map => {
			const ow = window.__ow; await ow.moveToMap(map, 1, 1); const w = ow.world, L = w.current.layout, out = [];
			if (map === 'FourIsland_IcefallCave_B1F') out.push([8, 3], [10, 5], [15, 5], [8, 9], [9, 9], [16, 9], [8, 10], [9, 10], [8, 14]);
			const edge = cells => { let on = false; for (const [x, y] of cells) { const free = w.isPassable(x, y) || w.isSurfable(x, y); if (free && (!on || /^Route13[234]$/.test(map))) out.push([x, y]); on = free; } };
			const xs = [...Array(L.width).keys()], ys = [...Array(L.height).keys()];
			if ((w.current.map.connections || []).length) { edge(xs.map(x => [x, 0])); edge(xs.map(x => [x, L.height - 1])); edge(ys.map(y => [0, y])); edge(ys.map(y => [L.width - 1, y])); }
			return [w.warps.map(v => [v.x, v.y]), out];
		}, map);
		const r = await explore(page, map, [...doors, ...more], !/^(Route13|Seafo)/.test(map)), room = !more.length || /Icefall/.test(map);
		const ok = (a, b) => oneWay.split(' ').some(w => { const [f, t] = w.split('>'); return t && (f === '*' || f === a) && (t === '*' || t === b); });
		const cut = room ? doors.flatMap(a => doors.filter(b => a !== b && !r.out[a].over.includes(b.join())).map(b => [a.join(), b.join()])).filter(([a, b]) => !ok(a, b)).map(q => q.join('>')) : [];
		const lost = r.things.filter(t => !t[3]).map(t => t.slice(0, 3).join(' ')), most = Math.max(...Object.values(r.out).map(v => v.over.length - v.rest.length));
		A(!r.endless && !cut.length && lost.length <= beyond && most >= carried, `${map}: every door, person and item can be got to${carried ? `, over ${most} tiles nobody can stop on` : ''}`, { endless: r.endless, cut, lost, most });
	}

	// ===== 2. with the keys =====
	await boot();   // (walking every room leaves its windows up: the SAFARI GAME's welcome)
	const put = (map, x, y, o = {}) => page.evaluate(async (map, x, y, o) => { const ow = window.__ow, p = ow.player; if (ow.world.current.name !== map) await ow.moveToMap(map, x, y); p.surfing = !!o.surf; p.biking = !!o.bike; p.setTile(x, y); p.facing = o.facing || 'down'; }, map, x, y, o).then(() => sleep(900));
	const still = async page => { for (let i = 0; i < 60; i++) { const a = await where(page); await sleep(180); const b = await where(page); if (same(a, b) && !b.moving) return b; } return where(page); };
	const push = async (k, hold) => { await step(page, k, 60); if (hold) await sleep(hold); return still(page); };
	await put('SinnohSnowpointTemple_B3F', 15, 7); await quiet(page);
	await page.evaluate(() => { const ow = window.__ow, p = ow.player; window.__n = { bump: 0, roll: 0 }; const b = p.onBump; p.onBump = (...a) => { window.__n.bump++; return b?.(...a); }; ow.encounters.roll = () => { window.__n.roll++; return null; }; });
	let at = await push('ArrowDown');
	A(same(at.at, [15, 14]), 'ice: one push down and you are at the far wall', at);
	await shoot(page, 'ice');
	at = await push('ArrowLeft'); A(same(at.at, [3, 14]) && at.facing === 'left', '...and one push left takes you to the corner', at);
	let n = await page.evaluate(() => window.__n); A(!n.bump && !n.roll, 'no bump into the wall that stopped you, and nothing leaps out while you slide', n);
	at = await push('ArrowUp'); A(at.at[0] === 3 && at.at[1] <= 7, 'up the other side, and off the ice', at);

	// ===== 3. interruptions =====
	await put('SinnohSnowpointTemple_B3F', 9, 11); await sleep(700); at = await where(page); A(same(at.at, [9, 11]), 'set down on ice (a save loaded, a hole fallen through): you stand', at);
	await put('SinnohSnowpointTemple_B3F', 15, 7); await sleep(200);
	const held = await page.evaluate(async () => { const p = window.__ow.player, can = p.canStep; p.tryMove('down'); while (p.ty < 9 || p.moving && p.ty < 10) await new Promise(requestAnimationFrame); p.canStep = () => false; await new Promise(r => setTimeout(r, 600)); const a = [p.tx, p.ty, p.moving]; p.canStep = can; return a; });
	at = await still(page); A(held[1] < 14 && !held[2] && same(at.at, [15, 14]), 'a window opened on the way holds you, and the ice goes on with you when it shuts', { held, at });
	const fx = await page.evaluate(async () => { await window.__ow.moveToMap('SinnohSnowpointTemple_B3F', 14, 5); return window.__ow.world.current.map.bg_events.filter(b => b.type === 'hidden_item').map(b => [+b.x, +b.y]); });
	A(same(fx, [[14, 6]]), 'the FULL RESTORE that lay in open ice is on the landing', fx);

	// arrows
	await put('RocketHideout_B2F', 9, 11); await quiet(page); await sleep(300);
	const spun = page.evaluate(async () => { const p = window.__ow.player, seen = new Set(); let snd = 0; const f = p.onSpin; p.onSpin = () => { snd++; f?.(); }; const t = performance.now(); while (performance.now() - t < 2500) { if (p.forced?.spin) seen.add(p.tx + ',' + p.ty); await new Promise(requestAnimationFrame); } p.onSpin = f; return { tiles: seen.size, snd }; });
	at = await push('ArrowRight'); n = await spun;
	A(same(at.at, [14, 13]) && n.tiles >= 4 && n.snd >= 3, 'arrow tiles: spun right, right again and down, to the stop', { at, n });
	await shoot(page, 'spin');

	// a current, over the edge of the map
	await put('Route133', 5, 5, { surf: true }); await quiet(page);
	const row = await page.evaluate(() => { const w = window.__ow.world; for (let y = 0; y < w.current.layout.height; y++) if ([0, 1, 2, 3].every(x => w.behaviorAt(x, y) === 0x51)) return y; return null; });
	await put('Route133', 4, row, { surf: true, facing: 'left' }); await sleep(300);
	await step(page, 'ArrowLeft', 200); for (let i = 0; i < 30 && (await where(page)).map !== 'Route134'; i++) await sleep(200);
	at = await still(page); const far = await page.evaluate(() => window.__ow.world.current.layout.width - 1 - window.__ow.player.tx);
	A(at.map === 'Route134' && at.surfing && far >= 2, `a current takes a surfer out of ROUTE 133 and ${far} tiles on into ROUTE 134`, { at, row, far });

	// SEAFOAM: a fall into its current carries you down two floors and puts you ashore; the boulders stop it
	const seaFlags = await page.evaluate(async () => { const { Story, moveToMap } = window.__ow; await moveToMap('Route20', 60, 10); return ['1F_BOULDER_1', 'B3F_BOULDER_1', 'B3F_BOULDER_3', 'B4F_BOULDER_1'].map(k => !!Story.getFlag('FLAG_HIDE_SEAFOAM_' + k)); });
	A(same(seaFlags, [false, true, false, true]), 'ROUTE 20 sets the boulders out: up top there, below not yet', seaFlags);
	const settle = async map => { await waitFor(async () => (await where(page)).map === map, 15000); await sleep(800); await waitFor(() => page.evaluate(() => !window.__ow.cutscene.blocking && !window.__ow.gateReport().loading), 15000); return still(page); };
	for (const hole of [24, 27]) {
		await put('SeafoamIslands_B2F', hole, 9, { facing: 'up' }); await quiet(page);
		await step(page, 'ArrowUp', 100); at = await settle('SeafoamIslands_B4F');
		A(at.map === 'SeafoamIslands_B4F' && at.surfing && same(at.at, [27, 18]), `SEAFOAM: down the hole at ${hole} and the current has you, through B3F and out on the calm water of B4F`, at);
	}
	at = await push('ArrowDown'); A(at.map === 'SeafoamIslands_B4F' && at.at[1] <= 18, '...where it will not let you back the way you came', at);
	for (const [hole, from] of [[6, 'ArrowDown'], [9, 'ArrowDown']]) {
		await put('SeafoamIslands_B3F', hole, 17, { facing: 'down' }); await quiet(page); await page.evaluate(() => { window.__ow.items.fieldObjs = []; });
		await step(page, from, 100); at = await settle('SeafoamIslands_B4F');
		A(!at.surfing && same(at.at, [12, 12]) && at.map === 'SeafoamIslands_B4F', `...and down B3F's hole at ${hole}, it puts you ashore`, at);
	}
	await page.evaluate(() => { window.__ow.player.facing = 'down'; window.__ow.HM_FIELD.surf.use(); }); await sleep(300);
	A(await page.evaluate(() => /too fast/.test(JSON.stringify(window.__ow.dialog.pages)) && !window.__ow.player.surfing), 'nobody can SURF out onto it');
	for (let i = 0; i < 8 && await page.evaluate(() => window.__ow.dialog.blocking); i++) { await page.keyboard.press('z'); await sleep(150); }
	await page.evaluate(() => { for (const k of ['B4F_BOULDER_1', 'B4F_BOULDER_2']) window.__ow.Story.clearFlag('FLAG_HIDE_SEAFOAM_' + k); });
	await put('SeafoamIslands_B3F', 12, 11); await page.evaluate(() => window.__ow.moveToMap('SeafoamIslands_B4F', 12, 12)); await put('SeafoamIslands_B4F', 12, 12, { surf: true, facing: 'down' }); await quiet(page);
	at = await push('ArrowDown'); A(at.surfing && same(at.at, [12, 13]), '...until both boulders lie in it: then the water is still', at);
	await page.evaluate(() => { for (const k of ['B4F_BOULDER_1', 'B4F_BOULDER_2']) window.__ow.Story.setFlag('FLAG_HIDE_SEAFOAM_' + k); window.__ow.Story.clearFlag('FLAG_STOPPED_SEAFOAM_B4F_CURRENT'); });

	// ===== 4. slopes =====
	const hill = await page.evaluate(async () => { const ow = window.__ow; await ow.moveToMap('Route111', 29, 9); const w = ow.world; let y = 6; while (w.behaviorAt(29, y - 1) === 0xD0) y--; let to = y; while (w.behaviorAt(29, to + 1) === 0xD0) to++; return [y, to]; });
	await quiet(page); await put('Route111', 29, hill[1] + 1, { facing: 'up' }); await sleep(200);
	at = await push('ArrowUp'); A(at.at[1] === hill[1] + 1, 'a muddy slope: nobody climbs it on foot', at);
	await put('Route111', 29, hill[0] - 1); await sleep(200); at = await push('ArrowDown'); A(at.at[1] === hill[1] + 1, '...from the top you slide to its foot', { at, hill });
	await put('Route111', 29, hill[1] + 1, { bike: true, facing: 'up' }); await sleep(200);
	await page.keyboard.down('ArrowUp'); await page.waitForFunction(y => window.__ow.player.ty < y, { timeout: 5000 }, hill[0]).catch(() => {}); at = await where(page); await page.keyboard.up('ArrowUp'); await still(page);
	A(at.at[1] < hill[0], '...and a BIKE that keeps at it gets to the top', { at, hill });

	// CYCLING ROAD
	const top = await page.evaluate(async () => { const ow = window.__ow; await ow.moveToMap('Route17', 10, 20); const w = ow.world; for (let y = 5; y < 100; y++) for (let x = 2; x < 20; x++) if ([...Array(14).keys()].every(i => w.behaviorAt(x, y + i) === 0xD0 && w.isPassable(x, y + i) && !ow.npcs.list.some(q => q.tx === x && Math.abs(q.ty - y - i) < 2) && !ow.trainers.list.some(q => q.tx === x && Math.abs(q.ty - y - i) < 2))) return [x, y]; });
	await quiet(page); await put('Route17', ...top, { bike: true }); await sleep(300);
	await step(page, 'ArrowDown', 900); at = await where(page); A(at.at[1] >= top[1] + 4, 'CYCLING ROAD: the BIKE rolls on down with no key held', { at, top });
	await page.keyboard.down('KeyX'); await sleep(400); at = await where(page); await sleep(500); const on = await where(page); await page.keyboard.up('KeyX');
	A(same(at.at, on.at), '...until you hold B', { at, on });
	await put('Route17', ...top); await sleep(200); at = await push('ArrowDown'); A(at.at[1] === top[1] + 1, '...and on foot it is only a road', at);
	A(!errors.length, 'no page errors', errors);
} catch (e) { A(false, 'harness: ' + e.stack); }
await browser?.close(); server.close();
console.log(`
${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
