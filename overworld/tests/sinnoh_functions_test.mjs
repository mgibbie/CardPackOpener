// sinnoh_functions_test.mjs — the functions and shared lines SINNOH's scripts call, and its two gym puzzles
// (Plans/SINNOH_PLAN.md stage 2).
//
// 2026-12-27: 45 of the functions its scripts call did nothing, 40 of the shared scripts they jump to were not there,
// Snowpoint Gym's ice never cracked, and Veilstone Gym was never dark.
//   1. data: every label and function a SINNOH script names is one the game has, or is listed here with the reason
//   2. the real game: the ice walked to the end, and fallen through; the dark room lit trainer by trainer; Sunyshore's
//      barriers; the restaurant; DAWN and LUCAS; ROTOM; the National Dex; the swarm; the gate for bikes; the League
//      FUNCS=<commit> runs it on the overworld's code as it was there (FUNCS=f4b3d452a, before this): it must then fail
//   node overworld/tests/sinnoh_functions_test.mjs        (SHOTS=<dir> for screenshots)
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
const PORT = 9986, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OFF = process.env.FUNCS || '';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }
const J = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));

const old = f => { try { return execFileSync('git', ['show', `${OFF}:${f}`], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const text = f => (OFF ? (old(f) || '').toString() : fs.readFileSync(path.join(ROOT, f), 'utf8'));

// ===== 1. data =====
const patches = JSON.parse(text('overworld/sinnoh_lost_data.json')).patches;
const index = J('map_index.json');
const stems = [...new Set(Object.entries(index).filter(([k]) => k.startsWith('MAP_SINNOH_')).map(x => x[1]))];
// what stays unanswered, and why
const NOT_YET = [
	[/^SinnohBattleFrontier_/, /^(BattleFrontier_BattleTowerLobby_|CableClub_|Common_EventScript_FerryDepartIsland)/, "the Battle Frontier is the plan's last stage; the site has no link cable"],
	[/^SinnohLilycoveCity_ContestLobby$/, /^LilycoveCity_ContestLobby_/, 'link contests: the site has no link cable'],
	[/^SinnohLittlerootTown_ProfessorBirchsLab$/, /^(Common_EventScript_(GetGiftMonPartySlot|NameReceivedBoxMon|NoMoreRoomForPokemon|TransferredToPC)|ProfBirch_EventScript_UpdateLocation)$/, "leftovers of Hoenn's opening: nothing in the lab leads to them"],
	[/^SinnohPokemonLeague_(Aaron|Bertha|Flint|Lucian)Room$/, /^PokemonLeague_EliteFour_/, "the Elite Four's doors are the game's own, as Hoenn's are"],
	[/^SinnohPastoriaCity_House4$|^SinnohCanalaveCity_House2$/, /MoveRelearnersHouse_EventScript_|MoveDeletersHouse_EventScript_/, "the move tutor and deleter open the game's own menu (ow_input.js)"],
];
const labels = JSON.parse(execFileSync(process.execPath, ['tools/audit_missing_labels.mjs', '--json'], { cwd: ROOT, maxBuffer: 1 << 28 }).toString()).unresolved;
const lost = labels.flatMap(r => r.maps.filter(m => m.startsWith('Sinnoh')).map(m => [m, r.label])).filter(([m, l]) => !NOT_YET.some(([where, what]) => where.test(m) && what.test(l)));
A(labels.length > 0 && lost.length === 0, "every script a SINNOH script jumps to is there (or listed above with the reason)", lost.slice(0, 12));
const NO_FUNCTION = new Set([
	'ChooseStarter',   // SINNOH's opening is not played: you arrive a Champion
	// link contests and the link cable
	'SaveMuseumContestPainting', 'GiveMonArtistRibbon', 'BufferContestWinnerMonName', 'CountPlayerMuseumPaintings', 'ClearLinkContestFlags', 'IsContestDebugActive', 'SetContestTrainerGfxIds', 'DoContestHallWarp', 'IsWirelessAdapterConnected', 'CloseLink', 'TryEnterContestMon', 'TryContestEModeLinkup', 'TryContestGModeLinkup', 'GetContestPlayerId', 'SetLinkContestPlayerGfx', 'TryBecomeLinkLeader', 'TryJoinLinkGroup', 'RunUnionRoom',
	// the Battle Frontier, the plan's last stage
	'DoWateringBerryTreeAnim', 'ChoosePartyForBattleFrontier', 'CloseBattlePikeCurtain', 'ShowFrontierManiacMessage', 'GiveFrontierBattlePoints', 'GetFrontierBattlePoints', 'TakeFrontierBattlePoints', 'ShowBattlePointsWindow', 'UpdateBattlePointsWindow', 'CloseBattlePointsWindow', 'CloseBattleFrontierTutorWindow', 'BufferBattleFrontierTutorMoveName', 'TryHideBattleTowerReporter', 'CallFrontierUtilFunc', 'TryBattleLinkup', 'SaveForBattleTowerLink', 'TrySetBattleTowerLinkType', 'DoBattlePyramidMonsHaveHeldItem', 'GetBattlePyramidHint', 'TryStoreHeldItemsInPyramidBag', 'ChooseItemsToTossFromPyramidBag', 'BattlePyramidChooseMonHeldItems', 'ShowRankingHallRecordsWindow', 'ScrollRankingHallRecordsWindow', 'BufferVarsForIVRater', 'ShowFrontierExchangeCornerItemIconWindow', 'CloseFrontierExchangeCornerItemIconWindow', 'ShowNatureGirlMessage', 'ShowFrontierGamblerLookingMessage', 'ShowFrontierGamblerGoMessage',
]);
const code = fs.readdirSync(path.join(ROOT, 'overworld')).filter(f => /^(ow_.*|events)\.js$/.test(f)).map(f => text('overworld/' + f)).join('\n'), dumb = {};
for (const s of stems) {
	if (!fs.existsSync(path.join(D, `scripts/${s}.json`))) continue;
	for (const [label, ops] of Object.entries({ ...J(`scripts/${s}.json`), ...patches[s] })) if (Array.isArray(ops)) for (const o of ops) {
		if (o.op === 'special' && o.name && !code.includes(`'${o.name}'`) && !NO_FUNCTION.has(o.name) && !/^SnWild|^SinnohAddRoamer/.test(o.name)) (dumb[o.name] ??= []).push(label);
	}
}
A(Object.keys(dumb).length === 0, 'every function a SINNOH script calls is one the game has (or listed above with the reason)', dumb);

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
		await page.evaluateOnNewDocument(() => { Date.prototype.getHours = () => 14; });   // (the restaurant shuts at 23:00: this suite failed by night)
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
			battle: a ? { name: a.info?.displayName, double: a.double, foes: a.foes.map(m => [m.speciesId, m.level]) } : null };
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

	// --- Snowpoint Gym: the ice ---
	await block('Snowpoint', async () => {
		const L = J(`layouts/${J('maps/SinnohSnowpointCity_Gym_1F_map.json').layout}.json`).map, id = (x, y) => L[y][x] & 0x3FF, ice = (x, y) => id(x, y) === 0x20D || id(x, y) === 0x215;
		const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
		// a room solved: one walk from the stair below that touches every square once and ends under the next stair
		const solve = (from, top) => {
			const room = new Set(); const flood = [[from[0], from[1] - 1]];
			while (flood.length) { const [x, y] = flood.pop(), k = x + ',' + y; if (room.has(k) || !ice(x, y) || (y < top)) continue; room.add(k); for (const [dx, dy] of Object.values(DIR)) flood.push([x + dx, y + dy]); }
			const been = new Set(), out = [], nb = (x, y) => Object.entries(DIR).map(([d, [dx, dy]]) => [d, x + dx, y + dy]).filter(([, a, b]) => room.has(a + ',' + b) && !been.has(a + ',' + b));
			const step = (x, y) => {
				been.add(x + ',' + y);
				if (been.size === room.size && x === 8 && y === top) return true;
				for (const [d, a, b] of nb(x, y).sort((p, q) => nb(p[1], p[2]).length - nb(q[1], q[2]).length)) { out.push(d); if (step(a, b)) return true; out.pop(); }
				been.delete(x + ',' + y); return false;
			};
			return step(from[0], from[1] - 1) ? { n: room.size, dirs: ['up', ...out] } : null;
		};
		const rooms = [solve([8, 20], 17), solve([8, 15], 12), solve([8, 10], 6)];
		A(rooms.every(Boolean) && rooms.map(r => r.n).join() === '7,19,38', 'each of the three rooms can be walked with every square touched once (7, 19 and 38 squares)', rooms.map(r => r && r.n));
		const page = await open('SinnohSnowpointCity_Gym_1F&x=8&y=22', [mon('rattata')]);
		A(await v(page, 'VAR_SINNOH_ICE_STEP_COUNT') === 1 && (await tiles(page, [[8, 15], [8, 10], [8, 4]])).every(t => t === 0x20F), 'you begin with no ice cracked and the three stairs frozen');
		// failing first: straight up the middle, the stair refuses, and the way back breaks
		let r = await walk(page, ['up', 'up', 'up', 'up', 'up', 'up']);
		A(r.at.join() === '8,17' && (await tiles(page, [[8, 19], [8, 18], [8, 17]])).every(t => t === 0x20E), 'the squares crack underfoot, and a stair still frozen cannot be climbed', r);
		await shoot(page, 'ice-cracked');
		r = await walk(page, ['down']); await sleep(1500); await settle(page);
		let at = await look(page);
		A(at.map === 'MAP_SINNOH_SNOWPOINT_CITY_GYM_B1F', 'a cracked square breaks and drops you to the floor below', [at.map, at.at]);
		await shoot(page, 'ice-below');
		await go(page, 'SinnohSnowpointCity_Gym_1F', [8, 20]);
		A(await v(page, 'VAR_SINNOH_ICE_STEP_COUNT') === 1 && (await tiles(page, [[8, 19], [8, 18], [8, 17]])).every(t => t === 0x20D), 'back upstairs the ice is whole again');
		// ...and solved
		for (const [i, room] of rooms.entries()) {
			r = await walk(page, room.dirs); await sleep(1200); await settle(page);
			const top = [[8, 17], [8, 12], [8, 6]][i], stair = [[[8, 15], [8, 16]], [[8, 10], [8, 11]], [[8, 4], [8, 5]]][i];
			A(r.at.join() === top.join() && (await tiles(page, stair)).every(t => t === 0x207), `room ${i + 1}: every square cracked once, and its stair opens`, [r, await v(page, 'VAR_SINNOH_ICE_STEP_COUNT'), await tiles(page, stair)]);
			if (i === 2) await shoot(page, 'ice-solved');
			r = await walk(page, ['up', 'up']);
			A(r.took === 2, `...and can be climbed`, r);
		}
		at = await look(page);
		A(at.at.join() === '8,4', "the last stair leads up to CANDICE's floor", at.at);
		await done(page, 'on the ice');
	});

	// --- Veilstone Gym: the dark ---
	await block('Veilstone', async () => {
		const sight = page => page.evaluate(async () => { const R = await import('/overworld/ow_render.js'); return R.sightRadius ? R.sightRadius() : 'no dark'; });
		const page = await open('SinnohVeilstoneCity_Gym&x=5&y=26', [mon('rattata')]);
		const lit = [await sight(page)]; await shoot(page, 'dark-0');
		for (const who of ['Jeffery', 'Colby', 'Rafael', 'Darren']) { const r = await play(page, 'VeilstoneCity_Gym_EventScript_' + who); if (!r.battles.length) A(false, who + ' battles'); await sleep(1200); lit.push(await sight(page)); if (lit.length === 3) await shoot(page, 'dark-2'); }
		A(typeof lit[0] === 'number' && lit.every((x, i) => !i || x > lit[i - 1]) && lit[4] < 100, `VEILSTONE GYM is dark, and each trainer beaten lets you see further (${lit.join(', ')})`, lit);
		await go(page, 'SinnohVeilstoneCity'); A(await sight(page) === null, 'outside it is light');
		await go(page, 'SinnohVeilstoneCity_Gym', [5, 26]); A(await sight(page) === lit[4], 'come back and it is as light as you left it', await sight(page));
		const r = await play(page, 'VeilstoneCity_Gym_EventScript_Leader', { steps: 140 }); await sleep(3500);
		A(r.battles.length === 1 && await sight(page) === null, 'MAYLENE beaten: the lights come on', [r.battles, await sight(page)]);
		await go(page, 'SinnohVeilstoneCity_Gym', [5, 26]); A(await sight(page) === null, '...and stay on'); await shoot(page, 'dark-over');
		await done(page, 'in the dark');
	});

	// --- Sunyshore Gym: the barriers ---
	await block('Sunyshore', async () => {
		const page = await open('SinnohSunyshoreCity_Gym', [mon('rattata')]);
		const all = () => page.evaluate(() => { const w = window.__ow.world, l = w.current.layout; let s = ''; for (let y = 0; y < l.height; y++) for (let x = 0; x < l.width; x++) s += w.isPassable(x, y) ? '.' : '#'; return s; });
		const seen = [await all()];
		for (const n of [1, 2, 1]) { await play(page, 'SunyshoreCity_Gym_EventScript_Switch' + n); seen.push(await all()); }
		A(seen[1] !== seen[0] && seen[2] !== seen[1] && seen[2] !== seen[3], "SUNYSHORE GYM's floor switches move its barriers", seen.map((s, i) => i && [...s].filter((c, k) => c !== seen[i - 1][k]).length));
		await shoot(page, 'barriers');
		await done(page, 'at the switches');
	});

	// --- Roark's trainers ---
	await block('Oreburgh', async () => {
		const page = await open('SinnohOreburghCity_Gym', [mon('rattata')]);
		await play(page, 'OreburghCity_Gym_EventScript_RoarkDefeated', { steps: 140 });
		const beat = await page.evaluate(async () => { const S = await import('/overworld/ow_story.js'); return ['JOSH', 'TOMMY', 'MARC'].map(t => S.trainerBeaten('TRAINER_SINNOH_' + t)); });
		A(beat.every(Boolean), "ROARK beaten, his gym's trainers stand down", beat);
		await done(page, 'in Oreburgh Gym');
	});

	// --- the restaurant, and people whose look a script picks ---
	const dressed = page => page.evaluate(() => window.__ow.npcs.list.concat(window.__ow.trainers.list).filter(n => /GFX_VAR_/.test(n.ev?.graphics_id || '')).map(n => [n.tx, n.ty, !!(n.img && n.img.width)]));
	await block('the restaurant', async () => {
		const page = await open('SinnohValorLakefront_Restaurant&x=7&y=7', [mon('rattata'), mon('machop', 30)]);
		const at = await dressed(page); await shoot(page, 'restaurant');
		const box = await page.evaluate(() => window.__ow.npcs.list.concat(window.__ow.trainers.list).filter(n => n.img && n.img.width).filter(n => { const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(n.img, 0, 0); return x.getImageData(0, 0, 1, 1).data[3] > 0; }).map(n => n.ev?.graphics_id));
		A(!box.length, 'nobody there stands in front of a coloured box', box);
		A(at.length === 10 && at.every(x => x[2]), "SEVEN STARS RESTAURANT: ten diners at five tables, all drawn", at);
		const r = await play(page, 'ValorLakefront_Restaurant_EventScript_SNC0');
		A(r.battles.some(b => b.double && b.foes.length === 2), 'a couple there battles you two on two', r.battles);
		await page.evaluate(() => { window.__ow.party[1].curHP = 0; });
		const one = await play(page, 'ValorLakefront_Restaurant_EventScript_SNC1');
		A(one.battles.length === 0 && one.says.length > 0, '...but not with a single POKéMON standing', one);
		await done(page, 'in the restaurant');
	});
	await block('Dawn and Lucas', async () => {
		const page = await open('SinnohLittlerootTown_ProfessorBirchsLab', [mon('rattata')], { flags: { FLAG_SN_HIDE_LAB_CP_SAFE: true } });
		const at = await dressed(page);
		A(at.some(x => x[0] === 8 && x[1] === 4 && x[2]), "the professor's assistant stands in the lab", at);
		await shoot(page, 'lab');
		await done(page, 'in the lab');
	});

	// --- the National Dex ---
	await block('the National Dex', async () => {
		const page = await open('SinnohLittlerootTown_ProfessorBirchsLab&x=6&y=4', [mon('rattata')]);
		await page.evaluate(async () => { (await import('/overworld/badges.js')).crown('SINNOH'); });
		const few = await play(page, 'SandgemLab_EventScript_Rowan');
		A(few.says.some(s => /\d/.test(s)) && !few.says.some(s => /OAK/.test(s) && /National/i.test(s)), 'ROWAN counts the POKéMON you have seen', few.says);
		const n = await page.evaluate(async () => { const { SINNOH_DEX, sinnohDexCounts } = await import('/overworld/sinnoh_dex.js'), Dex = await import('/overworld/pokedex.js'), sp = window.__ow.battle.data.species; for (const [id, s] of Object.entries(sp)) if (SINNOH_DEX.has(s.num)) Dex.markSeen(id); return [SINNOH_DEX.size, sinnohDexCounts(sp).seen]; });
		A(n[0] === 210 && n[1] === 210, "SINNOH's POKéDEX is 210 long, and the game has them all", n);
		const F = () => page.evaluate(async () => { const S = await import('/overworld/events.js'); return S.getFlag('FLAG_SYS_NATIONAL_DEX'); });
		const before = await F(), oak = await play(page, 'SandgemLab_EventScript_Rowan', { steps: 160 });
		A(!before && await F(), 'all 210 seen: PROF. OAK comes in with the National Dex', [before, oak.says.length]);
		await go(page, 'SinnohSandgemTown_RivalHouse_F1');
		const say = await play(page, 'SandgemTown_RivalHouse_F1_EventScript_PtNpc2');
		const o = await page.evaluate(async () => (await import('/overworld/sinnoh_outbreak.js')).outbreakNow());
		const odd = await page.evaluate(() => { const sp = window.__ow.battle.data.species; return [sp.farfetchd.name, sp.sirfetchd.name, sp.flabebe.name, Object.values(sp).filter(s => (s.name || '').includes(String.fromCharCode(92))).length]; });
		A(odd.join() === "Farfetch'd,Sirfetch'd,Flabébé,0", "no species' name holds an escape spelled out (the swarm's news said FARFETCH, a backslash and U2019D)", odd);
		A(o && say.says.join(' ').replace(/[^a-z0-9]/gi, '').toUpperCase().includes(o.species.toUpperCase()) && say.says.join(' ').toUpperCase().includes(o.place), 'the girl in SANDGEM TOWN tells of the swarm of the day', [o, say.says]);
		const share = await page.evaluate(async () => { const O = await import('/overworld/sinnoh_outbreak.js'), o = O.outbreakNow(); let n = 0; for (let i = 0; i < 1000; i++) { const p = window.__ow.encounters.roll ? O.outbreakPick(o.map, 'land') : O.outbreakPick(o.map, 'land'); if (p) { if (p.id !== o.species || p.level !== o.level) return -1; n++; } } return [n / 1000, O.outbreakPick('MAP_SINNOH_OREBURGH_MINE_B1F', 'land'), O.outbreakPick(o.map, 'water')]; });
		A(share[0] > 0.4 && share[0] < 0.6 && !share[1] && !share[2], 'half of what is in that grass is the swarm, and nowhere else', share);
		await done(page, 'with the National Dex');
	});

	// --- ROTOM's room; SHAYMIN's flower; the hotel's designer; the scarf judge ---
	await block('ROTOM', async () => {
		const page = await open('SinnohEternaCity_GalacticBuilding_RotomsRoom', [mon('rattata'), mon('rotom')]);
		const set = n => page.evaluate(async n => { (await import('/overworld/events.js')).setVar('VAR_0x8004', n); }, n), who = () => page.evaluate(() => { const m = window.__ow.party[1]; return [m.speciesId, m.types.join('/').toUpperCase(), m.moves.map(x => x.id).join('+')]; });
		await set(1); await play(page, 'EternaCity_GalacticBuilding_RotomsRoom_EventScript_SNTryRotom'); const heat = await who();
		await set(2); await play(page, 'EternaCity_GalacticBuilding_RotomsRoom_EventScript_SNTryRotom'); const wash = await who();
		await play(page, 'EternaCity_GalacticBuilding_RotomsRoom_EventScript_SNNormal'); const back = await who();
		A(heat.join() === 'rotom_heat,ELECTRIC/FIRE,tackle+overheat' && wash.join() === 'rotom_wash,ELECTRIC/WATER,tackle+hydropump' && back[0] === 'rotom' && !/overheat|hydropump/.test(back[2]), 'ROTOM goes into the oven and the washer, takes the move of each, and comes back out', [heat, wash, back]);
		await done(page, "in ROTOM's room");
	});
	await block('Floaroma', async () => {
		const page = await open('SinnohFloaromaTown', [mon('rattata')]);
		await play(page, 'FloaromaTown_EventScript_PtNpc4'); const without = (await look(page)).bag.gracidea;
		await page.evaluate(m => { window.__ow.party.push(m); }, mon('shaymin', 30));
		await play(page, 'FloaromaTown_EventScript_PtNpc4');
		A(!without && (await look(page)).bag.gracidea === 1, 'the GRACIDEA is for one who shows a SHAYMIN', [without, (await look(page)).bag.gracidea]);
		await done(page, 'in Floaroma');
	});
	await block('the hotel', async () => {
		const page = await open('SinnohHotelGrandLake', [mon('rattata')]);
		const few = await play(page, 'HotelGrandLake_EventScript_SNGameDirector');
		await page.evaluate(async () => { const { SINNOH_DEX } = await import('/overworld/sinnoh_dex.js'), Dex = await import('/overworld/pokedex.js'); for (const [id, s] of Object.entries(window.__ow.battle.data.species)) if (SINNOH_DEX.has(s.num) && s.num !== 490) Dex.markCaught(id); });
		const all = await play(page, 'HotelGrandLake_EventScript_SNGameDirector');
		A(few.says.length > 0 && all.says.length > few.says.length, 'the GAME DIRECTOR has more to say to one who has caught them all', [few.says, all.says]);
		await done(page, 'at the hotel');
	});
	await block('the scarf judge', async () => {
		const page = await open('SinnohPastoriaCity_House2', [mon('rattata')]);
		const r = await play(page, 'PastoriaCity_House2_EventScript_SNScarfGuy');
		A(r.says.length >= 2 && !r.says.some(s => /_|\{/.test(s)), 'the scarf judge of PASTORIA looks your POKéMON over', r.says);
		await done(page, "at the judge's");
	});

	// --- the CYCLING ROAD gate ---
	await block('the gate', async () => {
		const page = await open('SinnohRoute206_North&x=4&y=6', [mon('rattata')]);
		await walk(page, ['down']); const r = await settle(page); let at = (await look(page)).at.join();
		A(at === '4,6' && r.says.length > 0, 'on foot, the CYCLING ROAD guard turns you back', [at, r.says]);
		await page.evaluate(() => { window.__ow.player.biking = true; });
		await walk(page, ['down', 'down']); const b = await settle(page), l = await look(page);
		A(b.says.length === 0 && (l.at.join() === '4,8' || l.map === 'MAP_SINNOH_ROUTE206'), 'on a bike you ride through', [l.map, l.at, b.says]);
		await done(page, 'at the gate');
	});

	// --- the League ---
	await block('the League', async () => {
		const page = await open('SinnohPokemonLeague_LucianRoom', [mon('rattata')], { flags: LEAD });
		await page.evaluate(async () => { const B = await import('/overworld/badges.js'); for (const b of B.BADGES.SINNOH) B.earn('SINNOH', b.id); });
		await go(page, 'SinnohPokemonLeague_ChampionRoom', [6, 12]);
		await page.evaluate(() => { window.__ow.player.setTile(6, 12); });
		const r = await settle(page, { steps: 260 }); await sleep(1500);
		const more = await settle(page, { steps: 200 });
		const crowned = await page.evaluate(async () => (await import('/overworld/badges.js')).isChampion('SINNOH')), at = await look(page);
		A(r.battles.concat(more.battles).length === 1, 'CYNTHIA meets you as you walk in, and battles once', [r.battles, more.battles]);
		A(crowned && r.says.concat(more.says).length > 5, 'the HALL OF FAME takes your name: SINNOH CHAMPION', [crowned, r.says.concat(more.says)]);
		A(at.map === 'MAP_SINNOH_TWINLEAF_TOWN', 'and you wake at home in TWINLEAF TOWN', [at.map, at.by]);
		await shoot(page, 'home');
		await done(page, 'at the League');
	});
} finally { if (browser) await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
