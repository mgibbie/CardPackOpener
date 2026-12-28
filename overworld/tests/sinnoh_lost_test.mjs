// sinnoh_lost_test.mjs — the commands SINNOH's importer dropped without a word, back in its scripts
// (tools/sinnoh_transpile.py, sinnoh_lost_data.json, sinnoh_lost.js; Plans/SINNOH_PLAN.md stage 1).
//
// 2026-12-27: the shared transpile knew FireRed's and Emerald's commands and skipped any other. SINNOH's source has
// more, so 325 of its scripts were missing something: its menus asked nothing, its trades took no one, its ferries put
// you on the wrong tile, its two-on-two battles were never fought, its coins cost nothing and its eggs were not given.
//   1. data: every command laid back is one events.js runs; every place, trainer, trade and line it names exists
//   2. the real game, one of each kind: a ferry's menu and landing tile, a trade, an egg (and a full party), a
//      two-on-two battle whose two trainers are then beaten, coins that cost money, a slot machine that hands back to
//      its script, a doll with its price, an item on the ground, a lake door, a counted price
//      LOST=off runs it with the overlay left out, as the game was: the second half must then fail
//   node overworld/tests/sinnoh_lost_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const D = path.join(ROOT, 'overworld/data');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9981, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OFF = process.env.LOST === 'off';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }
const J = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));

// ===== 1. data =====
const { patches, strings } = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/sinnoh_lost_data.json'), 'utf8'));
const index = J('map_index.json'), teams = J('trainer_teams.json');
const all = [];   // [map, label, op]
for (const [stem, labels] of Object.entries(patches)) for (const [label, ops] of Object.entries(labels)) for (const op of ops) all.push([stem, label, op]);
A(Object.keys(patches).length >= 75 && Object.keys(patches).every(s => /^Sinnoh/.test(s) && Object.values(index).includes(s)), `the overlay covers ${Object.keys(patches).length} maps, all SINNOH's`);
const known = new Set([...fs.readFileSync(path.join(ROOT, 'overworld/events.js'), 'utf8').matchAll(/case '(\w+)':/g)].map(m => m[1]));
const strange = [...new Set(all.filter(([, , o]) => !known.has(o.op)).map(([, , o]) => o.cmd || o.op))];
A(strange.length === 0, 'every command in it is one the game runs (a skipped one would be named here)', strange);
const own = {}, said = {};
const scriptsOf = s => own[s] ||= { ...J(`scripts/${s}.json`), ...patches[s] };
const saysOf = s => said[s] ||= { ...(fs.existsSync(path.join(D, `strings/${s}.json`)) ? J(`strings/${s}.json`) : {}), ...(strings[s] || {}) };
const mute = all.filter(([s, , o]) => o.op === 'menupush' && !saysOf(s)[o.text]).map(x => x[2].text);
A(all.some(x => x[2].op === 'menupush') && mute.length === 0, 'every line of every menu has its words', [...new Set(mute)].slice(0, 8));
const pairs = all.filter(x => x[2].op === 'battle2').flatMap(x => [x[2].a, x[2].b]);
A(pairs.length === 30 && pairs.every(t => teams[t.replace(/^TRAINER_/, '')]?.party.length), 'the 15 two-on-two battles: both trainers have a team', pairs.filter(t => !teams[t.replace(/^TRAINER_/, '')]));
const warps = all.filter(x => ['warp', 'setdynamicwarp'].includes(x[2].op) && x[2].map !== 'NONE' && !/^MAP_DYNAMIC/.test(x[2].map));
const badWarp = warps.filter(([, , o]) => { const s = index[o.map]; if (!s) return true; const m = J(`maps/${s}_map.json`), l = J(`layouts/${m.layout}.json`); return o.coord ? !(o.x >= 0 && o.y >= 0 && o.x < l.width && o.y < l.height) : !(m.warp_events || [])[+o.warp || 0]; });
A(warps.length > 20 && badWarp.length === 0, `${warps.length} ways to another map: each lands inside a map that exists`, badWarp.slice(0, 6));
A(all.every(([, , o]) => !(o.op === 'warp' && o.map === 'NONE' && o.coord)), 'a way to a map we do not have stays shut (it does not reload the map you are on)');
const trades = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/trades.json'), 'utf8'));
const mine = Object.entries(trades.npcs).filter(([k]) => k.startsWith('Sinnoh'));
// someone on a map whose own files do not hold their script, though another SINNOH map's do, says nothing and fights with a stock team
{
	const { sinnohBorrowed } = await import('../sinnoh_lost.js');
	const there = f => fs.existsSync(path.join(D, f)) ? J(f) : {}, get = async p => there(p.replace(/^data\//, ''));
	const stems = Object.values(index).filter(s => /^Sinnoh/.test(s)), home = {}, lone = [], teamless = [];
	const held = {}; for (const s of stems) { held[s] = { ...there(`scripts/${s}.json`), ...patches[s] }; for (const k of Object.keys(held[s])) home[k] ||= s; }
	const shared = new Set([...Object.keys(J('shared_scripts.json').scripts), ...Object.keys(JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/missing_labels_data.json'), 'utf8')).scripts)]);
	let people = 0;
	for (const s of stems) {
		const lent = OFF ? { scr: {}, str: {} } : await sinnohBorrowed(s, get), scr = { ...lent.scr, ...held[s] }, str = { ...lent.str, ...saysOf(s) };
		for (const o of there(`maps/${s}_map.json`).object_events || []) {
			const ops = scr[o.script]; people++;
			if (!ops) { if (home[o.script] && !shared.has(o.script)) lone.push(`${s} ${o.script} (in ${home[o.script]})`); continue; }
			for (const b of ops.filter(p => p.op === 'trainerbattle')) if (!teams[b.args[0].replace(/^TRAINER_/, '')]?.party.length || (s === 'SinnohStarkMountain_Room2_East' && !str[b.args[1]])) teamless.push([s, ...b.args]);
		}
	}
	A(people > 1500 && !lone.length && !teamless.length, `each of the ${people} people and things on SINNOH's maps has their script, and each trainer a team (STARK MOUNTAIN's ten in the east half had neither)`, [lone.slice(0, 6), teamless.slice(0, 6)]);
}
// a question that offers you something and then stops: the beds, the milk counter, the drinks machine, the book that shows MANAPHY
{
	const { loadSinnohLost, sinnohPatches, sinnohStrings } = await import('../sinnoh_lost.js');
	await loadSinnohLost(async () => ({ patches, strings }));
	const there = f => fs.existsSync(path.join(D, f)) ? J(f) : {}, dead = []; let asked = 0;
	const OFFERS = /(would you (like|care)|do you want|want to|care to|may I help|which \w+ (would you like|do you want))[^.!?]*\?["”]?\s*$/i;
	const TALK = /_SNOak$|_Meghan$/;   // (they ask, and go on talking or fight you)
	const ANSWERS = /^(prompt|menu|menupush|multichoice|branch|goto|call|openmart|special|setvar|hasitem|trade)/;
	for (const s of Object.values(index).filter(s => /^Sinnoh/.test(s) && !/BattleFrontier/.test(s))) {
		const raw = there(`scripts/${s}.json`), scr = { ...raw, ...(OFF ? {} : sinnohPatches(s, raw)) }, str = { ...there(`strings/${s}.json`), ...(OFF ? {} : sinnohStrings(s)) }, m = there(`maps/${s}_map.json`);
		const todo = [...(m.object_events || []), ...(m.bg_events || [])].map(e => e.script).filter(Boolean), seen = new Set();
		while (todo.length) {
			const l = todo.pop(); if (seen.has(l) || !Array.isArray(scr[l])) continue; seen.add(l);
			scr[l].forEach((o, i) => {
				if (o.label) todo.push(o.label);
				if (o.op !== 'msg' || TALK.test(l) || !OFFERS.test(str[o.text] || '')) return;
				asked++;
				const next = scr[l].slice(i + 1).find(p => !['waitmsg', 'closemsg', 'lock', 'faceplayer'].includes(p.op));
				if (!next || !(ANSWERS.test(next.op) || next.op === 'msg')) dead.push(`${s} ${l}: ${str[o.text].slice(-60).replace(/\n/g, ' ')}`);
			});
		}
	}
	A(asked > 20 && !dead.length, `each of the ${asked} offers someone or something in SINNOH makes can be answered`, dead);
}
A(mine.length === 4 && mine.every(([k, v]) => trades.trades[v] && scriptsOf(k.split(':')[0])[k.split(':')[1]]), "SINNOH's four traders are in the trade list, each a script its map has", mine);

// ===== 2. in the game =====
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const STATE = { username: 'smoke', friendCode: 'SMOKEE', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const mon = (speciesId, level = 60) => ({ speciesId, name: speciesId.toUpperCase(), level, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 400, atk: 300, def: 300, spa: 300, spd: 300, spe: 300 }, maxHP: 400, curHP: 400, exp: 0, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's608.png', num: 19 });
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req) { } res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
	if (OFF && u.endsWith('/sinnoh_lost_data.json')) { res.writeHead(404); res.end('nf'); return; }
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

	// --- Canalave's sailor ---
	{
		const page = await open('SinnohCanalaveCity', [mon('rattata')], { flags: { FLAG_SYS_GAME_CLEAR: true } });
		const label = Object.keys(patches.SinnohCanalaveCity).find(l => patches.SinnohCanalaveCity[l].some(o => o.op === 'menupush' && +o.id === 0)) || 'CanalaveCity_EventScript_SailorMenu';
		const r = await play(page, label, { pick: [0], shot: 'sailor' });
		A(r.menus.length === 1 && r.menus[0].options.length >= 2 && r.menus[0].options.every(o => o && !/_/.test(o)), `the Canalave sailor asks where to sail (${(r.menus[0]?.options || []).join(', ')})`, r.menus);
		await sleep(1500); const v = await look(page);
		A(v.map === 'MAP_SINNOH_IRON_ISLAND' && v.at.join() === '4,22', 'IRON ISLAND lands you on its pier (4,22)', [v.map, v.at]);
		await done(page, 'on the ferry');
	}
	// --- a trade ---
	{
		const page = await open('SinnohOreburghCity_Flat2_F1', [mon('rattata'), mon('machop', 30)]);
		await page.evaluate(() => { window.__ow.runScriptLabel('OreburghCity_Flat2_F1_EventScript_SNTradeKazza', null); });
		for (let i = 0; i < 40; i++) {
			const v = await look(page); if (v.party.includes('abra')) break;
			if (!v.says && v.by) { await page.keyboard.press('ArrowDown'); await sleep(120); }   // (which POKeMON: the second)
			await page.keyboard.press('KeyZ'); await sleep(250);
		}
		const v = await look(page), st = await story(page), got = await page.evaluate(() => (window.__ow.party.find(m => m.speciesId === 'abra') || {}).name);
		A(v.party.join() === 'rattata,abra' && got === 'KAZZA' && st.flags.trade_done_ingame_trade_sn_kazza, 'HILARY of Oreburgh takes a MACHOP for KAZZA the ABRA', [v.party, got]);
		await done(page, 'at the trade');
	}
	// --- Cynthia's egg ---
	{
		const eggOf = page => page.evaluate(async () => { const e = (await import('/overworld/daycare.js')).get().egg; return e && (e.speciesId || e.species || e.s || JSON.stringify(e)); });
		const page = await open('SinnohEternaCity', [mon('rattata')]);
		await play(page, 'EternaCity_EventScript_SNCynthiaEgg_Main');
		const egg = await eggOf(page), st = await story(page);
		A(/togepi/.test(egg || '') && st.flags.FLAG_SN_RECEIVED_TOGEPI_EGG, "CYNTHIA's egg is a TOGEPI's, and you have it", egg);
		await done(page, 'in Eterna');
		const full = await open('SinnohEternaCity', Array.from({ length: 6 }, () => mon('rattata')));
		const f = await play(full, 'EternaCity_EventScript_SNCynthiaEgg_Main');
		A(f.says.some(t => /six/.test(t)) && !(await eggOf(full)) && !(await story(full)).flags.FLAG_SN_RECEIVED_TOGEPI_EGG, '…with six POKéMON she keeps it for later');
		await done(full, 'with a full party');
	}
	// --- two against two ---
	{
		const page = await open('SinnohJubilifeCity', [mon('rattata', 90), mon('machop', 90)]);
		const r = await play(page, 'JubilifeCity_EventScript_SNMulti_Battle', { shot: 'two' });
		const b = r.battles[0], a = teams.SINNOH_GRUNT_PETALBURG_WOODS.party, c = teams.SINNOH_GRUNT_RUSTURF_TUNNEL.party;
		A(!!b && b.double && / & /.test(b.name) && b.foes[0][0] === a[0].s && b.foes[1][0] === c[0].s && b.foes.length === a.length + c.length, `Jubilife's two GRUNTS fight side by side: ${b?.name}, ${b?.foes.map(f => f.join(' Lv')).join(', ')}`, r.battles);
		A(!!b && Math.min(...b.foes.map(f => f[1])) > 60 && Math.max(...b.foes.map(f => f[1])) <= 90, '…at levels set by your team, as every SINNOH trainer is', b?.foes);
		const beat = await page.evaluate(async () => { const m = await import('/overworld/ow_story.js'); return ['TRAINER_SINNOH_GRUNT_PETALBURG_WOODS', 'TRAINER_SINNOH_GRUNT_RUSTURF_TUNNEL'].map(m.trainerBeaten); });
		A(beat.every(x => x === true) && (await story(page)).vars.VAR_SINNOH_STORY === 20 && !r.end.by, 'both are beaten, the scene runs to its end (20), and you can walk', beat);
		await done(page, 'in Jubilife');
		const lone = await open('SinnohJubilifeCity', [mon('rattata', 60)]);
		const l = await play(lone, 'JubilifeCity_EventScript_SNMulti_Battle');
		A(l.battles.length > 0 && !l.battles[0].double && l.battles[0].foes.length === b?.foes.length && !l.end.by, 'with one POKéMON you fight them one at a time, and it still ends', l.battles[0]);
		await done(lone, 'alone');
	}
	// --- a battle carried over a reload marks its trainers too ---
	{
		const page = await open('SinnohJubilifeCity', [mon('rattata', 90), mon('machop', 90)]);
		await page.evaluate(() => { window.__ow.runScriptLabel('JubilifeCity_EventScript_SNMulti_Battle', null); });
		await waitFor(async () => (await look(page)).by === 'battle', 8000);
		const spec = await page.evaluate(() => window.__ow.battle.endSpec);
		A(JSON.stringify(spec?.beat) === JSON.stringify(['TRAINER_SINNOH_GRUNT_PETALBURG_WOODS', 'TRAINER_SINNOH_GRUNT_RUSTURF_TUNNEL']), 'the battle remembers both trainers', spec?.beat);
		await waitFor(() => page.evaluate(() => !!localStorage.getItem('magepunk_battle_v1') || Object.keys(localStorage).some(k => /battle/.test(k) && /RUSTURF_TUNNEL/.test(localStorage.getItem(k)))), 8000);
		await page.reload({ waitUntil: 'domcontentloaded' });
		const back = await waitFor(() => page.evaluate(() => !!window.__ow?.battle?.active), 60000);
		A(back, '…it is still on after a reload');
		await sleep(800); await page.evaluate(() => window.__ow.battle.active && window.__ow.battle.finish('victory')); await sleep(800);
		for (let i = 0; i < 60 && (await look(page)).by; i++) { await page.keyboard.press('KeyZ'); await sleep(200); }
		const beat = await page.evaluate(async () => { const m = await import('/overworld/ow_story.js'); return m.trainerBeaten('TRAINER_SINNOH_GRUNT_RUSTURF_TUNNEL'); });
		A(beat === true && (await story(page)).vars.VAR_SINNOH_STORY === 20, '…and won then, it beats both and its scene goes on', beat);
		await done(page, 'after the reload');
	}
	// --- Veilstone's Game Corner ---
	{
		const page = await open('SinnohVeilstoneCity_GameCorner', [mon('rattata')], { money: 1500, bag: { coincase: 1 } });
		const G = 'VeilstoneCity_GameCorner_EventScript_';
		await play(page, G + 'Buy50Coins'); let v = await look(page);
		A(v.purse.coins === 50 && v.purse.money === 500, 'fifty coins cost ¥1000', v.purse);
		await play(page, G + 'Buy50Coins'); v = await look(page);
		A(v.purse.coins === 50 && v.purse.money === 500, '…and with ¥500 you get none', v.purse);
		const s = await play(page, G + 'SlotMachine0', { shot: 'slots' });
		A(s.slots > 0 && !s.end.by, 'a slot machine opens, and leaving it gives you back your feet', [s.slots, s.end.by]);
		await play(page, G + 'BuyTreeckoDoll', { pick: [0], steps: 40 });
		A(!(await story(page)).flags.own_decor_pikachu_doll && (await look(page)).purse.coins === 50, 'a doll is not for fifty coins');
		await page.evaluate(async () => { (await import('/overworld/bag.js')).setPurse({ money: 0, coins: 1200 }); });
		await play(page, G + 'BuyTreeckoDoll', { pick: [0], steps: 40 });
		const st = await story(page); v = await look(page);
		A(st.flags.own_decor_pikachu_doll && v.purse.coins === 200, 'with 1200 the PIKACHU DOLL is yours for 1000', v.purse);
		await done(page, 'in the Game Corner');
	}
	// --- the Suite Key and the lake door ---
	{
		const page = await open('SinnohValorLakefront', [mon('rattata')]);
		await play(page, 'ValorLakefront_EventScript_SNSuiteKey');
		A((await look(page)).bag.suitekey === 1, 'the SUITE KEY lying at the lakefront is picked up', (await look(page)).bag);
		const dyn = async n => { await page.evaluate(async n => { (await import('/overworld/events.js')).setVar('VAR_SINNOH_STORY', n); }, n); await play(page, 'ValorLakefront_EventScript_SNLakeWarp', { steps: 10 }); return page.evaluate(async () => { const S = (await import('/overworld/ow_state.js')).S; return S.dynamicWarp && [S.dynamicWarp.map, S.dynamicWarp.warp]; }); };
		A(JSON.stringify(await dyn(25)) === '["MAP_SINNOH_LAKE_VALOR",0]' && JSON.stringify(await dyn(31)) === '["MAP_SINNOH_LAKE_VALOR_DRAINED",2]', "Lake Valor's door leads to the lake, and to the drained one after the bomb");
		await done(page, 'at the lakefront');
	}
	// --- offers the source never finished ---
	{
		const page = await open('SinnohRoute210_Cafe', [mon('rattata')], { money: 800 }), L = 'Route210_Cafe_EventScript_PtNpc2';
		await play(page, L); let v = await look(page);
		A(v.bag.moomoomilk === 1 && v.purse.money === 300 && !v.by, 'the CAFE CABIN sells its MOOMOO MILK for ¥500', [v.bag, v.purse]);
		const r = await play(page, L); v = await look(page);
		A(v.bag.moomoomilk === 1 && v.purse.money === 300 && /not enough/.test(r.says.at(-1)), '...and not for ¥300', [v.bag, v.purse, r.says.at(-1)]);
		await done(page, 'in the cafe');
	}
	{
		const page = await open('SinnohVeilstoneCity_DepartmentStore_5F', [mon('rattata')], { money: 700 }), L = 'VeilstoneCity_DepartmentStore_5F_EventScript_PtSign1';
		const r = await play(page, L, { pick: [2], shot: 'drinks' }); let v = await look(page);
		A(r.menus[0]?.options.length === 4 && v.bag.lemonade === 1 && v.purse.money === 350, 'the VENDING MACHINE drops the LEMONADE you pick', [r.menus, v.bag, v.purse]);
		await play(page, L, { pick: ['x'] }); v = await look(page);
		A(v.purse.money === 350 && !v.by, '...and lets you walk away', [v.purse, v.by]);
		await done(page, 'at the machine');
	}
	{
		const page = await open('SinnohPokemonMansion_MaidsRoom', [{ ...mon('rattata'), curHP: 1 }]);
		const r = await play(page, 'PokemonMansion_MaidsRoom_EventScript_PtSign1'), hp = await page.evaluate(() => { const m = window.__ow.party[0]; return [m.curHP, m.maxHP]; });
		A(hp[0] === hp[1] && hp[0] > 1 && r.says.some(t => /rested/.test(t)), 'a bed you lie down on rests your POKéMON', [hp, r.says]);
		await done(page, 'in the bedroom');
	}
	// --- a counted price ---
	{
		const page = await open('SinnohRoute212_House', [mon('rattata')], { bag: { redshard: 1 } });
		const r = await play(page, 'Route212_House_EventScript_SNShardTutor_Menu', { pick: ['x'], shot: 'shards' });
		A(r.menus.length === 1 && r.menus[0].options.length === 14 && !r.end.by, 'the shard tutor lists thirteen moves and a way out, and B leaves', r.menus[0]);
		const n = await page.evaluate(async () => { const B = await import('/overworld/bag.js'), c = window.__ow.cutsceneCtxForTest(); B.addItem('redshard', 7); const has = [c.hasItem('redshard', 8), c.hasItem('redshard', 9)]; c.takeItem('redshard', 6); return [has, B.count('redshard')]; });
		A(JSON.stringify(n) === '[[true,false],2]', 'a price of several is asked for, and taken, in full', n);
		await done(page, "at the tutor's");
	}
} finally { if (browser) await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
