#!/usr/bin/env node
// kit/walk_page.mjs: RANSEI's ground in the running game, before the region is in overworld/data. Run it from the worktree.
//
//   node tools/regions/RANSEI/ground/kit/walk_page.mjs OVER OUT WHAT... [--only Map,Map] [--spots FILE] [--size 640x560] [--hour 12]
//        [--route FILE|none] [--time Map,Map:x:y] [--port 8971]
//
// OVER is a folder of your own (never overworld/data) that is served over overworld/data (OWDATA_OVER does as well). Fill it so:
//   python -m tools.mapkit region RANSEI --so-far --out SOMEWHERE --maps OVER     maps/, layouts/, map_index.json
//   the built tilesets, and over them the films with their anim_index.json       OVER/tilesets/   (its index must hold the live one's rows too)
// The live map index is added to OVER/map_index.json here. OUT takes the pictures and a log for each WHAT (OUT/<what>.json).
//
//   shots    set the player down on each map at a telling spot (--spots: {"Map": [x, y] or [[x, y], ...]}): picture, errors, files not found
//   joins    over each border and through each door between two laid maps, both ways, with key presses; a border's two pictures
//            (the last square before it, the first behind it) are laid over each other: `jump` is the share of the picture that differs
//   ways     on each outdoor map from the fly landing or the first mark to each other mark and opening that the finished story can reach
//   steps    over each ledge and by each stair (ground of height 0 between two heights) of the outdoor maps, one press at a time
//   swim     along the route in --route ([[map, x, y] or [map, mark], ...], a fourth "put" sets the player down there; "none" for no
//            route), by SURF and WATERFALL; then the ROCK CLIMB faces of chokes.json (they need `climb` in the map's JSON)
//   motion   at each place of --spots ({"Map what": [x, y]}): the share of the picture that differs from time 0 at seven times of the
//            film clock, then with reduced motion (must be 0), then running; the first four times as pictures
//   time     milliseconds the game's own work for a frame takes, three rounds over the maps of --time A,B:x:y,... (any map of the game:
//            put one of another region of like size beside yours). One clock for all: compare within one run only
//   puzzles  each castle's battlefield, won with the keys from the gate to the lord's door (the way overworld/tests/lib/castle_solver.mjs
//            finds): after every key the game must stand where the rules say. Half-way the page is loaded anew. Four pictures of each
// The story is not in yet: the player has every field move, nobody asks for a badge, wild grass is off (as in sinnoh_walk_lib.mjs).
// The region's scripts and words are not found: that is known and left out of the log.
import fs from 'node:fs'; import path from 'node:path';
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv.splice(i, 2)[1]; };
const only = opt('only', '').split(',').filter(Boolean), spotFile = opt('spots'), size = opt('size', '640x560').split('x').map(Number), hour = +opt('hour', 12), port = +opt('port', 8971), timed = opt('time', ''), routeFile = opt('route');
const OVER = path.resolve(process.env.OWDATA_OVER || argv.shift() || ''), OUT = path.resolve(argv.shift() || ''), ROOT = process.cwd(), D = path.join(ROOT, 'tools/regions/RANSEI/ground');
if (!argv.length || !fs.existsSync(path.join(OVER, 'maps'))) { console.log('usage: walk_page.mjs OVER OUT shots|joins|ways|steps|swim|motion|time ... (see its head)'); process.exit(2); }
if (OVER === path.resolve('overworld/data')) throw new Error('OVER must be a folder of your own');
process.env.OWDATA_OVER = OVER; fs.mkdirSync(OUT, { recursive: true });
const read = f => JSON.parse(fs.readFileSync(f, 'utf8')), A = read(path.join(D, 'atlas.json')), S = read(path.join(D, 'chokes.json'));
const index = path.join(OVER, 'map_index.json'), own = Object.fromEntries(Object.entries(read(index)).filter(([k]) => k.startsWith('MAP_RANSEI_')));
fs.writeFileSync(index, JSON.stringify({ ...read('overworld/data/map_index.json'), ...own }));
const { startGame, Walker, sleep } = await import('../../../../../overworld/tests/sinnoh_walk_lib.mjs');
const { loadMap, behaviorAt, walkable } = await import('../../../../audit_tile_reach.mjs');

const SIDE = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, BACK = { up: 'down', down: 'up', left: 'right', right: 'left' }, EDGE = { up: 'north', down: 'south', left: 'west', right: 'east' };
const short = n => n.replace(/^Ransei/, ''), id = n => A.maps.find(m => short(m.name) === short(n))?.id;
const maps = A.maps.filter(m => own[m.id] && (!only.length || only.includes(short(m.name)))), laid = new Set(Object.keys(own));
const marks = m => { const f = path.join(D, 'layouts', m.layout + '.spots.json'); return fs.existsSync(f) ? read(f) : { spots: {}, doors: {}, edges: {} }; };
const wet = b => b >= 0x10 && b <= 0x1B, openAt = (M, x, y) => x >= 0 && y >= 0 && x < M.layout.width && y < M.layout.height && walkable(M, x, y) && !M.warps.some(w => w.x === x && w.y === y);
const person = (M, x, y) => (M.map.object_events || []).some(o => +o.x === x && +o.y === y), high = (M, x, y) => M.layout.map[y][x] >> 12;
const outdoors = m => ['MAP_TYPE_TOWN', 'MAP_TYPE_ROUTE', 'MAP_TYPE_CITY'].includes(loadMap(m.id).map.map_type);
/** The free square nearest to x,y (on the same side of the water as `water` says). */
const near = (M, x, y, water = false) => { let best = null; for (let b = 0; b < M.layout.height; b++) for (let a = 0; a < M.layout.width; a++) { const d = Math.abs(a - x) + Math.abs(b - y); if ((!best || d < best[2]) && openAt(M, a, b) && !person(M, a, b) && wet(behaviorAt(M, a, b)) === water) best = [a, b, d]; } return best; };

const mv = id => ({ id, name: id.toUpperCase(), pp: 20, maxPp: 20 }), species = read('overworld/data/species_battle.json');
const mon = (speciesId, moves) => { const s = (species.species || species)[speciesId]; return { speciesId, name: speciesId.toUpperCase(), level: 100, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 400, atk: 300, def: 300, spa: 300, spd: 300, spe: 300 }, maxHP: 400, curHP: 400, exp: 0, moves: moves.map(mv), sprite: s.sprite, num: s.num }; };
const LIVE = ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH'], first = maps.find(m => m.name === 'RanseiCaboPoco') || maps[0], start = near(loadMap(first.id), 30, 20);
const climbs = S.links.filter(l => l.kind === 'climb').map(l => ({ map: l.from.split(' ')[0], foot: l.from.split(' ')[1], top: l.to.split(' ')[1] }));
const serve = u => {
	if (u === '/overworld/regions_extra.json') return JSON.stringify([...read('overworld/regions_extra.json').filter(r => r.region !== 'RANSEI'), { region: 'RANSEI', stem: 'Ransei', after: 'SINNOH', open: true, gates: {}, badges: [], fly: [], first: [], last: [], arrive: { map: first.id, file: first.name, x: start[0], y: start[1], captain: [start[0], start[1]], label: 'RANSEI' } }]);
	if (!u.startsWith('/overworld/data/')) return null;
	const f = path.join(OVER, u.slice(16)); return fs.existsSync(f) && fs.statSync(f).isFile() ? fs.readFileSync(f) : null;
};
const g = await startGame({ port, serve, party: [mon('lapras', ['surf', 'waterfall', 'whirlpool', 'strength']), mon('rhyperior', ['rockclimb', 'rocksmash', 'cut', 'flash'])], region: 'kanto', badges: LIVE, at: { map: first.name, x: start[0], y: start[1] },
	story: { flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true, grand_champion: true, beat_red: true }, vars: {} }, bag: {} });
const { page } = g, said = [], KNOWN = /\/(scripts|strings|packs)\/|favicon/;
page.on('console', m => { if (['error', 'warn', 'warning'].includes(m.type()) && !/404|willReadFrequently/.test(m.text())) said.push(m.text().slice(0, 240)); });
page.on('response', r => { const u = new URL(r.url()).pathname; if (r.status() >= 400 && !(KNOWN.test(u) && /Ransei|index|favicon/i.test(u))) said.push(r.status() + ' ' + u); });
await page.setViewport({ width: size[0], height: size[1] });
await page.evaluate(async h => { (await import('/overworld/clock.js')).setHour(h); const s = document.createElement('style'); s.textContent = 'body > :not(#screen):not(#bar) { visibility: hidden !important; }'; document.head.append(s); }, hour);   // (only the game's own picture is wanted)
const news = () => [...page.errors.splice(0), ...said.splice(0)];
const turbo = on => page.evaluate(v => { window.__walk.turbo = v; }, on);
const where = () => page.evaluate(() => window.__feet.where());
const w = new Walker(g, { log: process.env.LOG ? console.log : () => { }, moves: { surf: 0, waterfall: 0, climb: 0, cut: 0, rock: 0, boulder: 0 }, region: 'RANSEI' });
/** The player on a square of a map, the fade over and every picture in. */
const put = async (map, x, y, facing = null) => {
	await page.evaluate(async (m, x, y, f) => { await window.__ow.warpTo(m, null, x, y); const p = window.__ow.player; p.surfing = window.__ow.world.isSurfable(x, y); if (f) p.facing = f; await window.__feet.settle({}); await window.__feet.frame(90); }, map, x, y, facing);
	for (let i = 0; i < 80; i++) { if (await page.evaluate(() => !window.__walk.loads)) break; await sleep(50); }
	await page.evaluate(() => window.__feet.frame(6)); w.snaps.delete(map); await w.state(); return where();
};
const shot = async name => { await turbo(false); await page.evaluate(() => { window.__hold = true; }); await sleep(120); const f = path.join(OUT, name + '.png'); await (await page.$('#screen')).screenshot({ path: f }); await page.evaluate(() => { window.__hold = false; window.__walk.turbo = true; }); return f; };
/** What stands on the game's canvas now, kept in the page under a name. */
const keep = name => page.evaluate(async n => { await window.__feet.frame(2); const c = document.getElementById('screen'), k = document.createElement('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); (window.__kept ||= {})[n] = k; return [k.width, k.height]; }, name);
/** How much of two kept pictures differs when the second is moved by dx,dy squares; the middle (the player) is left out. */
const differs = (a, b, dx, dy, fine = false) => page.evaluate((a, b, dx, dy, fine) => {
	const A = window.__kept[a], B = window.__kept[b], W = A.width, H = A.height, z = window.__ow.camera?.zoom || window.__zoom || 0, p = [A, B].map(c => c.getContext('2d').getImageData(0, 0, W, H).data); let best = null;
	for (const t of z ? [z * 16] : [16, 24, 32, 48, 64]) { let n = 0, bad = 0, cells = {}; for (let y = 0; y < H; y += fine ? 1 : 2) for (let x = 0; x < W; x += fine ? 1 : 2) { const X = x - dx * t, Y = y - dy * t; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; if (Math.abs(x - W / 2) < t * (fine ? 1 : 2.2) && Math.abs(y - H / 2) < t * (fine ? 1.5 : 2.6)) continue; const i = (y * W + x) * 4, j = (Y * W + X) * 4; n++; if (Math.abs(p[0][i] - p[1][j]) + Math.abs(p[0][i + 1] - p[1][j + 1]) + Math.abs(p[0][i + 2] - p[1][j + 2]) > 24) { bad++; const k = Math.floor((x - W / 2) / t) + ',' + Math.floor((y - H / 2) / t); cells[k] = (cells[k] || 0) + 1; } } const r = { tile: t, share: +(bad / n).toFixed(fine ? 6 : 4), cells: Object.entries(cells).sort((a, b) => b[1] - a[1]).slice(0, 6).map(c => c[0]) }; if (!best || r.share < best.share) best = r; }
	return best;
}, a, b, dx, dy, fine);
const still = t => page.evaluate(t => { window.__ow.tileClock.at = t; }, t);
const quiet = on => page.evaluate(v => { const o = window.__ow; for (const n of o.npcs.list) n.hiddenWas ??= n.hidden; for (const n of o.npcs.list) n.hidden = v || n.hiddenWas; }, on);

// over the four seas, from the land to every island and on to the next coast
const RIVER = [['PortoMarinada', 20, 20, 'put'], ['WestSeaPort', 30, 20], ['WestSeaBay', 30, 15], ['WestSeaStrait', 30, 30], ['CasseroyaHeadlands', 20, 37], ['WestCoast', 30, 16, 'put'], ['WestSeaSand', 30, 16], ['WestSeaIslets', 30, 22], ['SixCoast', 25, 20], ['Levincia', 30, 35, 'put'], ['EastSeaPier', 25, 35], ['EastSeaCape', 30, 25], ['SkylineCoast', 25, 25], ['EastBeach', 20, 25, 'put'], ['EastSeaBeach', 30, 25], ['EastSeaPier', 25, 35], ['SecludedBeach', 15, 14, 'put'], ['EastSeaSand', 30, 22], ['BloomBay', 30, 30, 'put'], ['NorthSeaWest', 30, 20], ['NorthSeaFloes', 50, 20], ['NorthSeaEast', 40, 20], ['NorthLedge', 20, 30], ['CaboPoco', 22, 20, 'put'], ['SouthSeaPalms', 30, 22], ['SouthSeaReef', 30, 25], ['AreaFourBeach', 30, 20], ['ValleyRuins', 25, 15, 'put'], ['SouthSeaMouth', 27, 33], ['SouthSeaPoint', 30, 22]];
const DO = {
	async shots() {
		const spots = spotFile ? read(spotFile) : {}, log = [];
		for (const m of maps.filter(m => !spotFile || spots[short(m.name)])) {
			const M = loadMap(m.id), L = marks(m), list = spots[short(m.name)] ? (Array.isArray(spots[short(m.name)][0]) ? spots[short(m.name)] : [spots[short(m.name)]]) : [Object.values(L.spots).find(([x, y]) => near(M, x, y)?.[2] < 3) || [M.layout.width >> 1, M.layout.height >> 1]];
			for (const [i, s] of list.entries()) {
				const at = near(M, ...s, wet(behaviorAt(M, ...s))) || s; news();
				const a = await put(m.id, at[0], at[1], 'down'), dark = await page.evaluate(() => { const c = document.getElementById('screen'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, k = 0; for (let j = 0; j < d.length; j += 64) { n++; if (d[j] + d[j + 1] + d[j + 2] < 12) k++; } return +(k / n).toFixed(3); });
				const e = news(); log.push({ map: short(m.name), want: [at[0], at[1]], at: [a.x, a.y], ok: a.map === m.id && a.x === at[0] && a.y === at[1], dark, errors: e });
				await shot(short(m.name) + (i ? '_' + i : '')); console.log(short(m.name), at.slice(0, 2).join(), log.at(-1).ok ? 'ok' : 'WRONG PLACE ' + JSON.stringify(a), 'black ' + dark, e.join(' | '));
			}
		}
		return log;
	},
	async joins() {
		const log = [];
		for (const m of maps) {
			const M = loadMap(m.id);
			for (const c of M.map.connections || []) {
				if (!laid.has(c.map)) continue;
				const d = c.direction, [dx, dy] = SIDE[d], along = d === 'up' || d === 'down', n = along ? M.layout.width : M.layout.height, runs = []; let run = null;
				for (let k = 0; k < n; k++) {
					const x = along ? k : d === 'left' ? 0 : M.layout.width - 1, y = along ? (d === 'up' ? 0 : M.layout.height - 1) : k, a = openAt(M, x, y) && w.across(M, x + dx, y + dy), ok = a && openAt(a[0], a[1], a[2]) && a[0].id === c.map;
					const kind = ok ? (wet(behaviorAt(M, x, y)) && wet(behaviorAt(a[0], a[1], a[2])) ? 'water' : wet(behaviorAt(M, x, y)) || wet(behaviorAt(a[0], a[1], a[2])) ? 'shore' : 'ground') : null;
					if (kind && kind !== 'shore' && run?.kind === kind) run.at.push([x, y, a[1], a[2]]); else { run = kind && kind !== 'shore' ? { kind, at: [[x, y, a[1], a[2]]] } : null; if (run) runs.push(run); }
				}
				if (!runs.length) { log.push({ from: short(m.name), to: short(own[c.map]), d, kind: 'none' }); console.log(short(m.name), d, short(own[c.map]), 'no opening'); }
				for (const r of runs) {
					const [x, y, X, Y] = r.at[r.at.length >> 1], [sx, sy] = [x - dx * 2, y - dy * 2], from = openAt(M, sx, sy) && openAt(M, x - dx, y - dy) && wet(behaviorAt(M, sx, sy)) === (r.kind === 'water') && wet(behaviorAt(M, x - dx, y - dy)) === (r.kind === 'water') ? [sx, sy] : [x, y]; news();
					await put(m.id, ...from, d); await still(0);
					const go = (x, y, map) => w.feet('go', [{ d, x, y, map }]);
					let why = null;
					for (let s = from[0] === x && from[1] === y ? 0 : 1; s >= 0 && !why; s--) { const q = [x - dx * s, y - dy * s]; if (from[0] === q[0] && from[1] === q[1]) continue; const t = await go(...q, m.id); if (t.stop !== 'done') why = t; }
					const name = `${short(m.name)}-${short(own[c.map])}${r.kind === 'water' ? '-water' : ''}-${x}_${y}`.replace(/\//g, '');
					await quiet(true); await keep('a'); await quiet(false); const over = await go(X, Y, c.map); for (let i = 0; i < 40; i++) if (await page.evaluate(() => !window.__walk.loads)) break; else await sleep(50);
					await page.evaluate(() => window.__feet.frame(8)); await quiet(true); await keep('b'); const end = await where(), jump = await differs('a', 'b', dx, dy); await quiet(false); await shot('join_' + name); await still(null);
					const ok = end.map === c.map && end.x === X && end.y === Y, e = news(); log.push({ from: short(m.name), to: short(own[c.map]), d, kind: r.kind, squares: r.at.length, at: [x, y], lands: [end.x, end.y], ok, why: why || (ok ? null : over), jump, errors: e });
					console.log(ok ? 'ok  ' : 'FAIL', name, d, r.kind, `${x},${y} > ${end.name} ${end.x},${end.y}`, 'jump', jump.share, jump.cells.join(' '), ok ? '' : JSON.stringify(over), e.join(' | '));
				}
			}
			for (const [i, o] of M.warps.entries()) {
				if (!laid.has(o.dest_map)) continue;
				const T = loadMap(o.dest_map), t = T.warps[+o.dest_warp_id], f = ['down', 'up', 'left', 'right'].map(k => [o.x + SIDE[k][0], o.y + SIDE[k][1], k]).find(([x, y]) => openAt(M, x, y) && !person(M, x, y)); news();
				if (!f) { log.push({ door: short(m.name), i, ok: false, why: 'nothing open beside it' }); console.log('FAIL', short(m.name), 'door', i, 'nothing open beside it'); continue; }
				await put(m.id, f[0], f[1]); const before = await where();
				const r = await w.to({ map: o.dest_map }, { max: 12, limit: k => k === o.dest_map }).catch(e => ({ ok: false, why: e.message })); await w.settle(); const end = await where();
				const ok = r.ok && end.map === o.dest_map && Math.abs(end.x - t.x) + Math.abs(end.y - t.y) <= 1, e = news(); log.push({ door: short(m.name), i, at: [o.x, o.y], to: short(own[o.dest_map]), lands: [end.x, end.y], beside: [t.x, t.y], ok, why: r.why, errors: e });
				await shot(`door_${short(m.name)}-${short(own[o.dest_map])}_${i}`); console.log(ok ? 'ok  ' : 'FAIL', short(m.name), `door ${i} ${o.x},${o.y} from ${before.x},${before.y} > ${short(end.name)} ${end.x},${end.y} (door at ${t.x},${t.y})`, ok ? '' : r.why, e.join(' | '));
			}
		}
		return log;
	},
	async ways() {
		const log = [];
		for (const m of maps.filter(outdoors)) {
			const M = loadMap(m.id), L = marks(m), s = Object.entries(L.spots), f = near(M, ...(L.spots['fly-landing'] || s.find(([, [x, y]]) => near(M, x, y)?.[2] < 2)?.[1] || [M.layout.width >> 1, M.layout.height >> 1]));
			await put(m.id, f[0], f[1]); const limit = k => k === m.id; let n = 0;
			const goals = s.map(([k, [x, y]]) => [k, { map: m.id, x, y, next: !openAt(M, x, y) || person(M, x, y) }]);
			for (const [k, goal] of goals) {
				const r = await w.to(goal, { limit, max: 60 }).catch(e => ({ ok: false, why: e.message, at: w.at })); news(); n += r.ok;
				if (!r.ok) { const a = await where(); log.push({ map: short(m.name), to: k, goal: [goal.x, goal.y], at: [a.x, a.y], why: r.why }); console.log('  no ', short(m.name), k, goal.x + ',' + goal.y, 'from', a.x + ',' + a.y, r.why); await put(m.id, f[0], f[1]); }
			}
			console.log(short(m.name), `${n} of ${goals.length} marks walked to, ${w.stats.steps} steps so far`); log.push({ map: short(m.name), reached: n, of: goals.length });
		}
		return log;
	},
	async steps() {
		const log = [], HOP = { 0x38: 'right', 0x39: 'left', 0x3A: 'up', 0x3B: 'down' };
		for (const m of maps.filter(outdoors)) {
			const M = loadMap(m.id), W = M.layout.width, H = M.layout.height, done = new Set(); let hops = 0, stairs = 0, bad = 0;
			for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
				const d = HOP[behaviorAt(M, x, y)]; if (!d) continue; const [dx, dy] = SIDE[d];
				if (!openAt(M, x - dx, y - dy) || person(M, x - dx, y - dy)) continue;
				const prev = d === 'up' || d === 'down' ? x - 1 + ',' + y : x + ',' + (y - 1); if (done.has(prev) || done.has('!' + prev)) { done.add('!' + x + ',' + y); if (!((x + y) % 5 === 0)) continue; } done.add(x + ',' + y);
				await put(m.id, x - dx, y - dy, d); const r = await w.feet('go', [{ d, x: x + dx, y: y + dy, map: m.id }]), a = await where(), ok = a.map === m.id && a.x === x + dx && a.y === y + dy; hops++;
				// and not back over it
				let back = null; if (ok) { await w.feet('go', [{ d: BACK[d], x: x - dx, y: y - dy, map: m.id }]); const b = await where(); back = b.x === x - dx && b.y === y - dy; }
				if (!ok || back || a.surf) { bad++; log.push({ map: short(m.name), ledge: [x, y], d, ok, back, at: [a.x, a.y], surf: a.surf, why: r.why || r.stop }); console.log('  ledge', short(m.name), x, y, d, ok ? (back ? 'can be climbed back' : 'hops onto water') : 'REFUSED ' + JSON.stringify(r)); }
			}
			const seen = new Set(), zero = (x, y) => openAt(M, x, y) && high(M, x, y) === 0 && !wet(behaviorAt(M, x, y));
			for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
				if (!zero(x, y) || seen.has(x + ',' + y)) continue; const group = [[x, y]], ends = new Map(); seen.add(x + ',' + y);
				for (const [a, b] of group) for (const [p, q] of Object.values(SIDE)) { const X = a + p, Y = b + q; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; if (zero(X, Y)) { if (!seen.has(X + ',' + Y)) { seen.add(X + ',' + Y); group.push([X, Y]); } } else if (openAt(M, X, Y) && !person(M, X, Y) && !wet(behaviorAt(M, X, Y)) && !ends.has(high(M, X, Y))) ends.set(high(M, X, Y), [X, Y]); }
				const e = [...ends]; if (e.length < 2) continue;
				for (let i = 0; i < e.length; i++) for (let j = 0; j < e.length; j++) {
					if (i === j) continue; await put(m.id, ...e[i][1]); const r = await w.to({ map: m.id, x: e[j][1][0], y: e[j][1][1] }, { limit: k => k === m.id, max: 20 }).catch(x => ({ ok: false, why: x.message })); stairs++;
					if (!r.ok) { bad++; log.push({ map: short(m.name), stair: e[i][1], to: e[j][1], heights: [e[i][0], e[j][0]], why: r.why }); console.log('  stair', short(m.name), e[i][1].join(), '>', e[j][1].join(), 'heights', e[i][0], e[j][0], r.why); }
				}
			}
			console.log(short(m.name), `${hops} ledges hopped, ${stairs} stairs walked, ${bad} wrong`); log.push({ map: short(m.name), hops, stairs, bad }); news();
		}
		return log;
	},
	async swim() {
		const log = [], route = routeFile === 'none' ? [] : routeFile ? read(routeFile) : RIVER;
		for (const [i, [name, x, y, how]] of route.entries()) {
			const m = A.maps.find(m => short(m.name) === name), M = loadMap(m.id), L = marks(m), at = typeof x === 'string' ? L.spots[x] || Object.values(L.spots)[0] : [x, y ?? 4], isWet = wet(behaviorAt(M, at[0], at[1])), p = near(M, at[0], at[1], isWet);
			if (!i || how === 'put') { await put(m.id, p[0], p[1], 'down'); await shot(`swim_${i}_${name}`); continue; }
			const from = await where(), r = await w.to({ map: m.id, x: p[0], y: p[1] }, { max: 80 }).catch(e => ({ ok: false, why: e.message })), a = await where(), e = news();
			log.push({ from: [short(from.name), from.x, from.y], to: [name, p[0], p[1]], ok: r.ok, why: r.why, at: [short(a.name), a.x, a.y, a.surf], maps: [...w.stats.maps].map(k => short(own[k] || k)), errors: e }); await shot(`swim_${i}_${name}`);
			console.log(r.ok ? 'ok  ' : 'FAIL', `${short(from.name)} ${from.x},${from.y} > ${name} ${p[0]},${p[1]}`, r.why, `${short(a.name)} ${a.x},${a.y}${a.surf ? ' swimming' : ''}`, 'over', w.stats.maps.size, 'maps', e.join(' | ')); w.stats.maps.clear();
		}
		for (const c of climbs.filter(c => laid.has(id(c.map)))) {
			const m = A.maps.find(m => short(m.name) === c.map), M = loadMap(m.id), L = marks(m), a = L.spots[c.foot], b = L.spots[c.top]; await put(m.id, ...a, b[1] < a[1] ? 'up' : 'down'); await shot(`climb_${c.map}`);
			const t = await w.feet('use', 'climb'), e = await where(), ok = e.x === b[0] && e.y === b[1]; log.push({ climb: c.map, foot: a, top: b, at: [e.x, e.y], ok, marked: !!M.map.climb, said: t.says }); console.log(ok ? 'ok  ' : 'FAIL', 'climb', c.map, a.join(), '>', b.join(), 'at', e.x, e.y, M.map.climb ? '' : '(the map has no `climb` list)', (t.says || []).join(' ')); await shot(`climb_${c.map}_end`);
		}
		return log;
	},
	async motion() {
		const spots = read(spotFile), log = [], T = [0, 268, 536, 804, 1072, 1340, 1608, 2144];
		for (const [key, [x, y]] of Object.entries(spots)) {
			const name = key.split(' ')[0]; if (only.length && !only.includes(name)) continue;
			const m = maps.find(m => short(m.name) === name); if (!m) { console.log('no map', name); log.push({ at: key, ok: false, why: 'no such map' }); continue; } await put(m.id, x, y, 'down'); await quiet(true); const tag = key.replace(/ /g, '_'), moved = [];
			for (const [i, t] of T.entries()) { await still(t); await page.evaluate(() => window.__feet.frame(4)); await keep('t' + i); if (i) moved.push((await differs('t0', 't' + i, 0, 0, true)).share); if (i < 4) await shot(`motion_${tag}_${i}`); }
			await still(null); await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]); await page.evaluate(() => window.__feet.frame(4)); await keep('r0'); const rest = []; for (let i = 0; i < 4; i++) { await page.evaluate(() => window.__feet.frame(13)); await keep('r1'); rest.push((await differs('r0', 'r1', 0, 0, true)).share); }
			await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]); await page.evaluate(() => window.__feet.frame(4)); const run = []; await keep('r0'); for (let i = 0; i < 4; i++) { await page.evaluate(() => window.__feet.frame(13)); await keep('r1'); run.push((await differs('r0', 'r1', 0, 0, true)).share); }
			await quiet(false); log.push({ at: key, ok: moved.some(v => v > 0) && run.some(v => v > 0) && rest.every(v => v === 0), moved, reduced: rest, running: run, errors: news() }); console.log(key, 'moves', moved.join(' '), '| reduced motion', rest.join(' '), '| running', run.join(' '));
		}
		return log;
	},
	async puzzles() {
		const { wayOf } = await import('../../../../../overworld/tests/lib/castle_solver.mjs'), { PUZZLES, entryOf } = await import('../../../../../overworld/castle_puzzles.js'), log = [];
		for (const m of maps.filter(m => PUZZLES[m.name])) {
			const name = short(m.name), way = wayOf(name.slice(0, -12), { gate: true }), at = entryOf(m.name); news();
			await put(m.id, at[0], at[1], 'up'); await shot(name + '_0');
			const stands = () => page.evaluate(async () => { const { S } = await import('/overworld/ow_state.js'), p = window.__ow.player; return { x: p.tx, y: p.ty, surf: p.surfing, s: S.castle?.s || null }; });
			const key = how => page.evaluate(async how => {
				const F = window.__feet, p = window.__ow.player, { S } = await import('/overworld/ow_state.js'), d = how.split(' ').at(-1), busy = () => p.moving || S.loading;
				const send = (t, c) => window.dispatchEvent(new KeyboardEvent(t, { code: c, key: c === 'KeyZ' ? 'z' : c, bubbles: true, cancelable: true })), arrow = 'Arrow' + d[0].toUpperCase() + d.slice(1);
				await F.frame(30);   // (a push counts again after a while)
				if (how.startsWith('press')) { p.facing = d; await F.tap('z', 2); } else { const was = p.tx + ',' + p.ty, st = JSON.stringify(S.castle); send('keydown', arrow); for (let i = 0; i < 12 && !busy() && p.tx + ',' + p.ty === was && JSON.stringify(S.castle) === st; i++) await F.frame(1); send('keyup', arrow); }
				for (let i = 0, calm = 0; i < 900 && calm < 4; i++) { calm = busy() ? 0 : calm + 1; await F.frame(1); }
			}, how);
			let why = null; const steps = way.slice(1);
			for (const [i, n] of steps.entries()) {
				if (why) break;
				await key(n.how); const s = await stands();
				if (s.x !== n.x || s.y !== n.y || s.surf) why = `key ${i + 1} of ${steps.length} (${n.how}): at ${s.x},${s.y}${s.surf ? ' SURFING' : ''} and not at ${n.x},${n.y}`;
				if (i === steps.length >> 2 || i === steps.length - 1) await shot(name + (i === steps.length - 1 ? '_3' : '_1'));
				if (i === steps.length >> 1) { await shot(name + '_2'); await g.reload(); const t = await stands(); if (!why && (t.x !== s.x || t.y !== s.y || JSON.stringify(t.s) !== JSON.stringify(s.s))) why = `loaded anew: at ${t.x},${t.y} ${JSON.stringify(t.s)} and not ${s.x},${s.y} ${JSON.stringify(s.s)}`; }
			}
			log.push({ map: name, ok: !why, keys: steps.length, why, errors: news() }); console.log(name, why || `won with ${steps.length} keys`, log.at(-1).errors.join(' | '));
		}
		return log;
	},
	async time() {
		const log = [], list = timed.split(',').map(s => s.split(':')), ids = { ...read('overworld/data/map_index.json'), ...own };
		for (let round = 0; round < 3; round++) for (const [name, x, y] of list) {
			const k = Object.keys(ids).find(k => ids[k] === name || short(ids[k]) === name), M = loadMap(k), p = near(M, +(x ?? M.layout.width >> 1), +(y ?? M.layout.height >> 1)); await put(k, p[0], p[1]); await turbo(false); await sleep(600);
			// the cost of the game's own frames: real time inside each frame callback (performance.timeOrigin's clock is the page's virtual one, so the stamp comes from an Event; one pixel read back
			// makes the canvas draw what it was told at once, else only the script's own time would be seen)
			const r = await page.evaluate(async () => { const t = () => new Event('x').timeStamp, was = window.requestAnimationFrame, cost = [], own = [], ink = document.querySelector('#screen').getContext('2d'); window.requestAnimationFrame = fn => was(v => { const a = t(); fn(v); const b = t(); ink.getImageData(0, 0, 1, 1); own.push(b - a); cost.push(t() - a); }); await new Promise(r => setTimeout(r, 4000)); window.requestAnimationFrame = was; cost.sort((a, b) => a - b); return { frames: cost.length, script: +(own.reduce((a, b) => a + b, 0) / own.length).toFixed(2), mean: +(cost.reduce((a, b) => a + b, 0) / cost.length).toFixed(2), middle: +cost[cost.length >> 1].toFixed(2), p95: +cost[Math.floor(cost.length * 0.95)].toFixed(2), p99: +cost[Math.floor(cost.length * 0.99)].toFixed(2) }; });
			await turbo(true); log.push({ map: name, size: [M.layout.width, M.layout.height], round, ...r }); console.log(name, `${M.layout.width}x${M.layout.height}`, JSON.stringify(r));
		}
		return log;
	},
};
let failed = 0;
// (the first steps bring what the game has to tell a player with every badge; it must not fall into the walks)
try { for (const d of ['left', 'right', 'left', 'right']) { await w.settle(); const p = await where(); await w.feet('go', [{ d, x: p.x + SIDE[d][0], y: p.y, map: p.map }]); } await w.settle(); for (const what of argv) { if (!DO[what]) throw new Error('what is ' + what + '?'); const log = await DO[what](); fs.writeFileSync(path.join(OUT, what + '.json'), JSON.stringify(log, null, '\t')); const bad = log.filter(l => l.ok === false || l.bad).length; failed += bad; console.log(`${what}: ${log.length} looked at, ${bad} wrong`); } } finally { await g.close(); }
process.exitCode = failed ? 1 : 0;
