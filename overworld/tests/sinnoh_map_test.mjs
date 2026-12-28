// sinnoh_map_test.mjs — every map of SINNOH can be walked to, or is on a short list with the reason
// (Plans/SINNOH_PLAN.md stage 3; the corrections are overworld/sinnoh_mapfix.js).
//
// 2026-12-27: Snowpoint Temple's stairs below B1F were entered inside the wall, so REGIGIGAS could not be met; SHAYMIN's
// island had no path to it; two houses and a dozen ledges stood behind cliffs meant for ROCK CLIMB.
//   1. data: tools/audit_tile_reach.mjs floods all 438 maps from TWINLEAF TOWN
//   2. the real game: the temple walked stair by stair to REGIGIGAS; ROCK CLIMB found, refused below 7 badges, used;
//      the tablet on ROUTE 224, SHAYMIN gone, and the path walked to FLOWER PARADISE
//      FUNCS=<commit> runs it on the overworld's code as it was there (FUNCS=9808ce35e, before this): it must then fail
//   node overworld/tests/sinnoh_map_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const D = path.join(ROOT, 'overworld/data');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9988, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OFF = process.env.FUNCS || '';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }
const J = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));

const old = f => { try { return execFileSync('git', ['show', `${OFF}:${f}`], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const text = f => (OFF ? (old(f) || '').toString() : fs.readFileSync(path.join(ROOT, f), 'utf8'));

// ===== 1. data =====
// what nothing leads to, and why
const NO_WAY = {
	LAKE_VERITY_LOW_WATER: "a version of the lake the source's story never shows", LAKE_ACUITY_LOW_WATER: "a version of the lake the source's story never shows",
	ROUTE226_ACCESS: 'the source gives this gatehouse no door, and nothing is in it', UNION_ROOM: 'the site has no link cable', TRADE_CENTER: 'the site has no link cable',
};
const audit = execFileSync(process.execPath, ['tools/audit_tile_reach.mjs', '--region=SINNOH'], { cwd: ROOT, env: { ...process.env, ...(OFF ? { NO_MAP_FIX: '1' } : {}) }, maxBuffer: 1 << 28 }).toString().split('\n');
const unreached = audit.filter(l => l.startsWith('no way into ')).map(l => l.slice('no way into MAP_SINNOH_'.length).trim());
A(audit.some(l => /^SINNOH: \d+ maps reached/.test(l)) && unreached.join() === Object.keys(NO_WAY).sort().join(), `every map of SINNOH is walked to but ${Object.keys(NO_WAY).length}, each with its reason`, unreached.filter(m => !NO_WAY[m]).concat(Object.keys(NO_WAY).filter(m => !unreached.includes(m))));
// people are solid: DEANNA stood in the one-wide way north on ROUTE 225, and nobody could reach the SURVIVAL AREA or STARK MOUNTAIN
const shut = execFileSync(process.execPath, ['tools/audit_tile_reach.mjs', '--shut'], { cwd: ROOT, env: { ...process.env, ...(OFF ? { NO_MAP_FIX: '1' } : {}) }, maxBuffer: 1 << 28 }).toString().split('\n')
	.filter(l => l && !l.includes('MAP_SINNOH_BATTLE_FRONTIER_') && (!l.includes(':') || / (door|ITEM_|Common_EventScript_FindItem)/.test(l)));
A(shut.length === 0, 'nobody who never moves stands in the only way to a map, a door or an item', shut.join(' | '));
const doors = audit.filter(l => /: \(\d/.test(l) && !/UNION_ROOM|TRADE_CENTER/.test(l));
A(doors.length === 0, 'every door and stair you can see can be walked to', doors);

// ===== 2. in the game =====
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const STATE = { username: 'smoke', friendCode: 'SMOKEE', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const mon = (speciesId, level = 60) => ({ speciesId, name: speciesId.toUpperCase(), level, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 400, atk: 300, def: 300, spa: 300, spd: 300, spe: 300 }, maxHP: 400, curHP: 400, exp: 0, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's608.png', num: 19 });
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req) { } res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
	if (OFF && /^\/overworld\/[\w-]+\.(js|json)$/.test(u)) { const was = old(u.slice(1)); if (was == null) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(u)] }); res.end(was); return; }
	const f = u === '/' ? '/index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--mute-audio'] });
	const open = async (map, party, { flags = {}, vars = {}, bag = {}, money = 0, coins = 0 } = {}) => {
		const page = await (await browser.createBrowserContext()).newPage(); page.errors = [];
		await page.setViewport({ width: 960, height: 640 });
		page.on('pageerror', e => page.errors.push(e.message));
		await page.evaluateOnNewDocument((st, party, flags, vars) => {
			if (localStorage.getItem('magepunk_mp_token_v1')) return;
			localStorage.setItem('magepunk_mp_token_v1', 'smoke-token'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
			localStorage.setItem('magepunk_party_v1', JSON.stringify(party)); localStorage.setItem('magepunk_region', 'kanto'); localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant', battleAnim: 'off' }));
			localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true, sinnoh_seeded: true, sinnoh_starter_given: true, ...flags }, vars: { VAR_SINNOH_STORY: 25, ...vars } }));
		}, STATE, party, flags, vars);
		await page.goto(`http://localhost:${PORT}/overworld/index.html?map=${map}`, { waitUntil: 'domcontentloaded' });
		if (!await waitFor(() => page.evaluate(() => !!(window.__ow && window.__ow.world && window.__ow.world.current && window.__ow.battle && window.__ow.battle.data)), 60000)) return null;
		await sleep(1800);
		await page.evaluate(async (bag, money, coins) => {
			const B = await import('/overworld/bag.js'); for (const [k, n] of Object.entries(bag)) B.addItem(k, n);
			B.setPurse({ money, coins });
		}, bag, money, coins);
		// (a town may greet you with a scene of its own: let it end)
		for (let i = 0, idle = 0; i < 90 && idle < 4; i++) { if ((await look(page)).by) { idle = 0; await page.keyboard.press('KeyZ'); } else idle++; await sleep(200); }
		return page;
	};
	const look = page => page.evaluate(async () => {
		const ow = window.__ow, g = ow.gateReport(), c = (await import('/overworld/choice.js')).choiceMenu, B = await import('/overworld/bag.js'), M = await import('/overworld/ow_minigames.js'), a = ow.battle.active;
		return { by: g.battleActive ? 'battle' : g.blockedBy, menu: c.open ? { options: c.options, prompt: c.prompt } : null, slots: M.slotsMenu.open, says: ow.dialog.blocking ? (ow.dialog.pages || []).flat().join(' ') : '', map: ow.world.current.map.id, at: [ow.player.tx, ow.player.ty], purse: B.getPurse(), bag: B.getBag(), party: ow.party.map(m => m.speciesId),
			battle: a ? { name: a.info?.displayName, double: a.double, foes: (a.foes || [a.foe].filter(Boolean)).map(m => [m.speciesId, m.level]) } : null };
	});
	const story = page => page.evaluate(() => JSON.parse(localStorage.getItem('magepunk_story') || '{}'));
	/** Run a script as pressing Z on its person would, answer its menus with `pick`, win its battles; what was seen on the way. */
	const play = async (page, label, { pick = [], steps = 90, shot = null } = {}) => {
		const seen = { menus: [], battles: [], slots: 0, says: [] }; let idle = 0;
		await page.evaluate(l => { window.__ow.runScriptLabel(l, null); }, label);
		for (let i = 0; i < steps; i++) {
			const v = await look(page);
			if (!v.by) { if (++idle > 5) break; await sleep(150); continue; } idle = 0;
			if (v.menu) {
				seen.menus.push(v.menu); if (shot && SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await sleep(300); await page.screenshot({ path: path.join(SHOTS, shot + seen.menus.length + '.png') }); }
				const p = pick.shift() ?? 'x'; if (p !== 'x') for (let k = 0; k < p; k++) { await page.keyboard.press('ArrowDown'); await sleep(90); }
				await page.keyboard.press(p === 'x' ? 'KeyX' : 'KeyZ'); await sleep(250); continue;
			}
			if (v.slots) { seen.slots++; if (shot && SHOTS && seen.slots === 1) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, shot + '.png') }); } await page.keyboard.press('KeyX'); await sleep(250); continue; }
			if (v.by === 'battle') { if (v.battle) seen.battles.push(v.battle); await sleep(900); if (shot && SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await sleep(2500); await page.screenshot({ path: path.join(SHOTS, shot + '.png') }); } await page.evaluate(() => window.__ow.battle.finish('victory')); await sleep(900); continue; }
			if (v.says && seen.says.at(-1) !== v.says) seen.says.push(v.says);
			await page.keyboard.press('KeyZ'); await sleep(200);
		}
		return { ...seen, end: await look(page) };
	};
	const done = async (page, what) => { A(page.errors.length === 0, `no page error ${what}`, page.errors.slice(0, 3)); await page.close(); };

	const shoot = async (page, name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await sleep(400); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	/** Whatever is on goes on to its end (a scene that began by itself). */
	const settle = (page, opts) => play(page, null, opts);
	/** Take these steps as a held direction key would; stops when one is refused, or the map changes. -> where you are */
	const walk = (page, dirs) => page.evaluate(async dirs => {
		const ow = window.__ow, tick = () => new Promise(r => setTimeout(r, 15)), map = ow.world.current.map.id, idle = async () => { for (let i = 0; i < 400 && (ow.player.moving || ow.gateReport().blockedBy); i++) await tick(); };
		let took = 0;
		await idle();
		for (const d of dirs) {
			const at = ow.player.tx + ',' + ow.player.ty;
			ow.player.tryMove(d); await tick(); await idle();
			if (ow.world.current.map.id !== map) break;
			if (ow.player.tx + ',' + ow.player.ty === at) break;
			took++;
		}
		return { took, map: ow.world.current.map.id, at: [ow.player.tx, ow.player.ty] };
	}, dirs);
	const tiles = (page, list) => page.evaluate(list => list.map(([x, y]) => window.__ow.world.current.layout.map[y][x] & 0x3FF), list);
	const v = (page, name) => page.evaluate(async n => (await import('/overworld/events.js')).getVar(n), name);
	const go = async (page, file, at) => { await page.evaluate(async (file, at) => { const ow = window.__ow; await ow.moveToMap(file); if (at) ow.player.setTile(at[0], at[1]); }, file, at); await waitFor(async () => page.evaluate(f => window.__ow.world.current.name === f, file), 20000); await sleep(900); };
	const block = async (what, fn) => { if (process.env.ONLY && process.env.ONLY !== what) return; try { await fn(); } catch (e) { A(false, what + ': ran to its end', e.message); } };
	const LEAD = { FLAG_SYS_GAME_CLEAR: true };

	/** Walk to a tile by the shortest way there is, as held keys would. */
	const walkTo = async (page, tx, ty) => {
		await walk(page, []);   // (the ice may have you still)
		const dirs = await page.evaluate(async (tx, ty) => {
			const { groundAt } = await import('/overworld/forced_moves.js');
			const ow = window.__ow, w = ow.world, p = ow.player, D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
			const from = new Map([[p.tx + ',' + p.ty, null]]), q = [[p.tx, p.ty]], warps = new Set((w.warps || []).map(v => v.x + ',' + v.y));
			while (q.length) {
				const [x, y] = q.shift();
				if (x === tx && y === ty) { const out = []; let k = x + ',' + y; while (from.get(k)) { const [pk, d] = from.get(k); out.unshift(d); k = pk; } return out; }
				for (const [d, [dx, dy]] of Object.entries(D)) {
					const open = (a, b) => w.isPassable(a, b) && !ow.npcs.npcBlocks(a, b) && !ow.items.occupied(a, b);
					let a = x + dx, b = y + dy;
					if (!open(a, b)) continue;
					while (groundAt(w, a, b)?.kind === 'ice' && !warps.has(a + ',' + b) && open(a + dx, b + dy)) { a += dx; b += dy; }   // over ice you go on to the end
					const k = a + ',' + b;
					if (from.has(k) || (warps.has(k) && !(a === tx && b === ty))) continue;
					from.set(k, [x + ',' + y, d]); q.push([a, b]);
				}
			}
			return null;
		}, tx, ty);
		if (!dirs) return { took: -1, none: [tx, ty], ...(await page.evaluate(() => ({ map: window.__ow.world.current.map.id, at: [window.__ow.player.tx, window.__ow.player.ty] }))) };
		const r = await walk(page, dirs); await sleep(1300);
		return { ...r, ...(await page.evaluate(() => ({ map: window.__ow.world.current.map.id, at: [window.__ow.player.tx, window.__ow.player.ty] }))) };
	};
	const noWild = page => page.evaluate(() => { window.__ow.encounters.roll = () => null; });
	const face = (page, dir) => page.evaluate(d => { window.__ow.player.facing = d; }, dir);
	const press = async (page, key = 'KeyZ') => { await page.keyboard.press(key); await sleep(400); };
	const badges = (page, n) => page.evaluate(async n => { const B = await import('/overworld/badges.js'); for (const b of B.list('SINNOH').slice(0, n)) B.earn('SINNOH', b.id); return B.count('SINNOH'); }, n);

	const whole = async (page, who) => {
		const r = await page.evaluate(async who => {
			const o = window.__ow, count = (c, w, h) => { const d = c.getContext('2d').getImageData(0, 0, w, h).data; let n = 0, low = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) { n++; low = Math.floor(i / 4 / w); } return [n, low]; };
			let n = [...o.npcs.list, ...o.trainers.list].find(v => v.ev.graphics_id.includes(who));
			if (!n) return `no ${who} here`;
			const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
			const c = cv(96, 96), hid = n.hidden; n.hidden = false; n.facing = 'down'; n.draw(c.getContext('2d'), n.px - 40, n.py - 64); n.hidden = hid;   // (its tile: x 40-55, y 64-79)
			const w = who === 'LITTLE_BOY' ? 16 : n.img.height, h = n.img.height, f = cv(w, h); f.getContext('2d').drawImage(n.img, 0, 0, w, h, 0, 0, w, h);
			const [got, low] = count(c, 96, 96), [want] = count(f, w, h);
			return { got, want, low };
		}, who);
		A(r.want > 40 && r.got === r.want && r.low >= 72 && r.low <= 79, `${who} is drawn whole, feet on the tile`, r);
	};

	// --- Snowpoint Temple, down to REGIGIGAS ---
	await block('Temple', async () => {
		const page = await open('SinnohSnowpointTemple_B1F', [mon('garchomp', 80)], { flags: LEAD }); await noWild(page);
		// (REGIGIGAS wakes for SINNOH's own Champion: another region's League does not count)
		await page.evaluate(async () => { (await import('/overworld/badges.js')).crown('SINNOH'); });
		const down = [['B1F', 1], ['B2F', 1], ['B3F', 1], ['B4F', 1]], next = { B1F: 'B2F', B2F: 'B3F', B3F: 'B4F', B4F: 'B5F' };
		const stairOf = (page, to) => page.evaluate(to => { const w = window.__ow.world.warps.find(v => v.dest_map === to); return w && [w.x, w.y]; }, to);
		// (in by the stair from 1F)
		const top = await stairOf(page, 'MAP_SINNOH_SNOWPOINT_TEMPLE_1F'); await page.evaluate(([x, y]) => window.__ow.player.setTile(x, y + 1), top);
		for (const [f] of down) {
			if (f === 'B4F') {   // the FULL HEAL lies in the one way over the ice: taken, you slide on past where it lay
				await walkTo(page, 13, 19); await face(page, 'left'); await press(page);
				A(await waitFor(async () => { if (await page.evaluate(() => !window.__ow.gateReport().blockedBy && !window.__ow.items.occupied(12, 19))) return true; await press(page); return false; }, 10000), 'the FULL HEAL on the ice of B4F is picked up');
			}
			const to = 'MAP_SINNOH_SNOWPOINT_TEMPLE_' + next[f], s = await stairOf(page, to), r = await walkTo(page, ...s);
			A(r.map === to, `the stair on ${f} leads down to ${next[f]}`, r);
			if (r.map !== to) return done(page, 'in the temple');
		}
		await walkTo(page, 12, 16); await shoot(page, 'regigigas-far'); let r = await walkTo(page, 12, 14); await face(page, 'up'); await shoot(page, 'regigigas');
		A(r.at.join() === '12,14', 'REGIGIGAS can be walked up to', r); await whole(page, 'REGIGIGAS');
		await press(page); const m = await settle(page, { steps: 40 });
		A(m.battles[0]?.foes?.[0]?.[0] === 'regigigas', '...and battled', m);
		for (const [f, up] of [['B5F', 'B4F'], ['B4F', 'B3F']]) { const to = 'MAP_SINNOH_SNOWPOINT_TEMPLE_' + up; r = await walkTo(page, ...(await stairOf(page, to))); A(r.map === to, `and back up from ${f}`, r); }
		await done(page, 'in the temple');
	});

	// --- everyone drawn whole: sheets of 32- and 64-wide frames were cut at 16, and the 16-tall children floated a tile up ---
	await block('Sheets', async () => {
		for (const [map, who] of [['SinnohVeilstoneCity_Gym', 'MAYLENE'], ['CeladonCity_Hotel', 'LITTLE_BOY']]) {
			const page = await open(map, [mon('garchomp', 80)]);
			await whole(page, who);
			await done(page, `with ${who}`);
		}
	});

	// --- ROCK CLIMB ---
	await block('RockClimb', async () => {
		const page = await open('SinnohRoute217&x=10&y=50', [mon('garchomp', 80)]); await noWild(page);
		await face(page, 'up'); await shoot(page, 'hm-ball'); await press(page);
		A((await look(page)).bag.hmrockclimb === 1, 'the HM the hiker lost lies by the cabins of ROUTE 217, and it is not DIVE', await look(page).then(l => l.says)); await settle(page);
		A(await page.evaluate(async () => (await import('/overworld/tmhm.js').catch(() => ({}))).x ?? window.__ow.tmMoveId('hmrockclimb')) === 'rockclimb', 'it teaches ROCK CLIMB');
		await page.evaluate(() => { const m = window.__ow.party[0]; m.moves.push({ id: 'rockclimb', name: 'Rock Climb', pp: 20, maxPp: 20 }); });
		// a house above a cliff on ROUTE 213
		await go(page, 'SinnohRoute213', [78, 8]); await noWild(page); await face(page, 'up');
		await shoot(page, 'cliff');
		await badges(page, 6); await press(page);
		A(/Hand-holds/.test((await look(page)).says), 'the hand-holds say what they are', (await look(page)).says); await settle(page);
		const climb = async () => { await page.evaluate(() => window.__ow.useFieldMove('rockclimb', window.__ow.party[0])); const s = (await look(page)).says; await settle(page); return { says: s, at: (await look(page)).at }; };
		let c = await climb();
		A(c.at.join() === '78,8' && /until you have/.test(c.says), 'with six badges it is refused', c);
		await badges(page, 7); c = await climb();
		A(c.at.join() === '78,5', 'with the seventh you climb to the ledge', c);
		let r = await walkTo(page, 74, 4); A(r.map === 'MAP_SINNOH_ROUTE213_HOUSE2', 'and the house up there opens', r);
		await go(page, 'SinnohRoute213', [78, 5]); await face(page, 'down'); c = await climb();
		A(c.at.join() === '78,8', 'and you climb back down', c);
		await page.evaluate(() => { window.__ow.player.setTile(78, 9); }); await face(page, 'down'); c = await climb();
		A(c.at.join() === '78,9' && /can't use/.test(c.says), 'where there are no hand-holds it does nothing', c);
		// every other climb: from one side to the other and back
		const both = await page.evaluate(async () => {
			const { SINNOH_MAP_FIX } = await import('/overworld/sinnoh_mapfix.js'), idx = await (await fetch('/overworld/data/map_index.json')).json(), w = window.__ow.world, D = [[0, 1], [1, 0]], bad = [];
			for (const [id, f] of Object.entries(SINNOH_MAP_FIX)) if (f.climb) {
				await w.load(idx[id]); const at = new Set(f.climb.map(c => c.join())), left = new Set(at);
				for (const [x, y] of f.climb) for (const [dx, dy] of D) {
					if (at.has([x - dx, y - dy].join())) continue; let n = 0; while (at.has([x + n * dx, y + n * dy].join())) n++;
					if (w.isPassable(x - dx, y - dy) && w.isPassable(x + n * dx, y + n * dy)) for (let i = 0; i < n; i++) left.delete([x + i * dx, y + i * dy].join());
				}
				if (left.size) bad.push([id, ...left]);
			}
			return bad;
		});
		A(both.length === 0, 'every climb has ground at both ends', both);
		await done(page, 'on the cliffs');
	});
	await block('Cliffs', async () => {
		if (!SHOTS) return;
		for (const [f, x, y] of [['SinnohRoute210_North', 29, 23], ['SinnohRoute210_North', 84, 8], ['SinnohRoute216', 57, 19], ['SinnohStarkMountain_Room2_West', 37, 38], ['SinnohStarkMountain_Room2_East', 21, 37], ['SinnohLakeValor_Drained', 40, 35], ['SinnohRoute225', 6, 82]]) {
			const page = await open(`${f}&x=${x}&y=${y}`, [mon('garchomp', 80)]); await shoot(page, `cliff-${f}-${x}`); await page.close();
		}
	});

	// --- SHAYMIN ---
	await block('Shaymin', async () => {
		const page = await open('SinnohRoute224&x=37&y=14', [mon('garchomp', 80)], { flags: LEAD }); await noWild(page);
		const shore = [[47, 0], [47, 4], [47, 5], [47, 6]], open4 = () => page.evaluate(l => l.map(([x, y]) => window.__ow.world.isPassable(x, y) && !window.__ow.world.isSurfable(x, y)), shore);
		A((await open4()).every(x => !x), 'before the tablet, nothing leads down to the sea');
		const s = await play(page, 'Route224_EventScript_SNOak', { steps: 260 });
		A(s.says.some(t => /path of grass/.test(t)), 'OAK, MARLEY and the tablet: a path rises from the sea', s.says.at(-1));
		A((await open4()).every(Boolean), '...and there it is, at once', await open4());
		A(await page.evaluate(() => { const n = window.__ow.npcById('LOCALID_SN_SHAYMIN'); return !n || n.hidden; }), '...and SHAYMIN has run off');
		await shoot(page, 'tablet-done');
		let r = await walkTo(page, 47, 7); A(r.at.join() === '47,7', 'the plateau reaches the stair', r);
		await shoot(page, 'causeway');
		r = await walk(page, Array(8).fill('up')); await sleep(1500);
		A(r.map === 'MAP_SINNOH_SEABREAK_PATH_SOUTH', 'walk down it and out along SEABREAK PATH', r);
		r = await walk(page, Array(400).fill('up')); await sleep(1500); let at = await look(page);
		for (let i = 0; i < 6 && at.map !== 'MAP_SINNOH_FLOWER_PARADISE'; i++) { await walk(page, Array(200).fill('up')); await sleep(1200); at = await look(page); }
		A(at.map === 'MAP_SINNOH_FLOWER_PARADISE', 'all the way to FLOWER PARADISE', [at.map, at.at]);
		await walkTo(page, 15, 15); await face(page, 'up'); await shoot(page, 'shaymin'); await whole(page, 'SHAYMIN');
		A((await look(page)).at.join() === '15,15', 'SHAYMIN stands among the flowers', await look(page).then(l => l.at));
		const meet = async how => { await press(page); let foes = null; for (let i = 0; i < 40; i++) { const v = await look(page); if (v.battle?.foes.length) { foes = v.battle.foes; await sleep(700); await page.evaluate(h => window.__ow.battle.finish(h), how); await sleep(900); break; } await press(page); } await settle(page, { steps: 40 }); return { foes, there: await page.evaluate(() => { const n = window.__ow.npcById('LOCALID_SN_SHAYMIN_PARADISE'); return !!n && !n.hidden; }) }; };
		let b = await meet('escaped'); A(b.foes?.[0]?.[0] === 'shaymin' && b.there, 'run from it and it stays', b);
		await face(page, 'up'); b = await meet('victory'); A(b.foes?.[0]?.[0] === 'shaymin' && !b.there, 'beat it and it is gone', b);
		await go(page, 'SinnohRoute224', [47, 7]); A((await open4()).every(Boolean), 'the path is still there when you come back');
		await go(page, 'SinnohFlowerParadise', [15, 16]); A(await page.evaluate(() => { const n = window.__ow.npcById('LOCALID_SN_SHAYMIN_PARADISE'); return !n || n.hidden; }), 'and SHAYMIN does not come twice');
		await done(page, 'on the way to SHAYMIN');
	});
} finally { if (browser) await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
