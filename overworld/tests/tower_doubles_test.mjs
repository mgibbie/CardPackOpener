// tower_doubles_test.mjs — the BATTLE TOWER's DOUBLE BATTLES and its MULTI BATTLES with a partner, in HOENN and SINNOH.
//
// 2026-12-28: all four counters of the lobby started the same SINGLE BATTLES, the maniac and the gambler never spoke of the
// others, and the result boards on the lobby's wall showed nothing.
//   FUNCS=<commit> runs it on the overworld's code as it was there (FUNCS=4552ce5c7, before this): it must then fail
//   node overworld/tests/tower_doubles_test.mjs        (SHOTS=<dir> for screenshots, ONLY=<part>)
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
const PORT = 9244, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OFF = process.env.FUNCS || '';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }
const J = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));

const old = f => { try { return execFileSync('git', ['show', `${OFF}:${f}`], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const text = f => (OFF ? (old(f) || '').toString() : fs.readFileSync(path.join(ROOT, f), 'utf8'));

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
			battle: a ? { name: a.info?.displayName, double: a.double, foes: (a.foes || [a.foe]).map(m => [m.speciesId, m.level]) } : null };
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
	const block = async (what, fn) => { if (process.env.ONLY && !what.includes(process.env.ONLY)) return; try { await fn(); } catch (e) { A(false, what + ': ran to its end', e.message); } };
	const go = async (page, file) => { await page.evaluate(f => window.__ow.moveToMap(f), file); await waitFor(() => page.evaluate(f => window.__ow.world.current.name === f, file), 20000); await sleep(700); };
	/** What the Frontier keeps of you. */
	const purse = page => page.evaluate(async () => { const F = window.__ow.Frontier; return { bp: F.getBP(), bag: (await import('/overworld/bag.js')).getBag() }; });
	const setBP = (page, n) => page.evaluate(n => { const F = window.__ow.Frontier; F.addBP(n - F.getBP()); }, n);
	const flag = (page, f) => page.evaluate(async f => !!(await import('/overworld/events.js')).getFlag(f), f);
	const getv = (page, n) => page.evaluate(async n => (await import('/overworld/events.js')).getVar(n), n);
	const setv = (page, n, x) => page.evaluate(async (n, x) => (await import('/overworld/events.js')).setVar(n, x), n, x);
	const put = (page, key, val) => page.evaluate((k, v) => localStorage.setItem(k, JSON.stringify(v)), key, val);
	const said = (r, re) => r.says.some(t => re.test(t));
	const blanks = r => r.says.concat(r.menus.flatMap(m => m.options)).filter(t => /\{|undefined|STR_VAR|CLEAR_TO/.test(t));

	const said1 = t => new RegExp(t, 'i');
	/** Stand at the counter in column `x` of the lobby you are in and press Z on it. */
	const counter = (page, x) => page.evaluate(async x => { const ow = window.__ow, p = ow.player; Object.assign(p, { tx: x, ty: 6, px: x * 16, py: 96, facing: 'up', moving: false }); ow.interact(); }, x);
	const key = async (page, k, n = 1) => { for (let i = 0; i < n; i++) { await page.keyboard.press(k); await sleep(170); } };
	/** Press Z through what is said until `until(look)` or nothing is open; what was said on the way. */
	const through = async (page, until, n = 40) => { const says = []; for (let i = 0; i < n; i++) { const v = await look(page); if (v.says && says.at(-1) !== v.says) says.push(v.says); if (until(v) || !v.by) return { ...v, all: says }; await key(page, 'KeyZ'); } return { ...await look(page), all: says }; };
	const pickRow = async (page, i) => { await key(page, 'ArrowDown', i); await key(page, 'KeyZ'); await sleep(200); };
	/** Close what is said, and not a press more (one more would speak to the counter again). */
	const shut = async page => { for (let i = 0; i < 8 && (await look(page)).by; i++) await key(page, 'KeyZ'); };
	const inBattle = page => waitFor(() => page.evaluate(() => !!window.__ow.battle.active), 15000);
	/** The bout as it stands: who fights beside whom. */
	const bout = page => page.evaluate(() => { const ow = window.__ow, a = ow.battle.active, F = ow.frontier; return { double: !!a.double, name: a.info.displayName, boss: !!a.info.boss, partner: a.info.partner?.name || null,
		foes: [...new Set([...(a.foes || []), ...(a.foeParty || []), ...(a.foeBench || [])])].length, all: a.info.partner?.party.map(m => m.speciesId) || null, hurt: (a.info.partner?.party || []).some(m => m.curHP < m.maxHP), mine: F.runParty.map(m => m.speciesId), streak: F.streak }; });
	const finish = async (page, how) => { await page.evaluate(h => window.__ow.battle.finish(h), how); await waitFor(() => page.evaluate(() => !window.__ow.battle.active), 10000); await sleep(200); };
	const best = (page, id) => page.evaluate(id => window.__ow.Frontier.bestStreakOf(id), id);
	const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('magepunk_party_v1')).map(m => m.speciesId).join());

	for (const [region, S, P, V] of [['HOENN', '', '', ''], ['SINNOH', 'Sinnoh', 'Sn_', 'SINNOH_']]) {
		const LOBBY = `${S}BattleFrontier_BattleTowerLobby`, SIX = ['snorlax', 'pikachu', 'lapras', 'togepi'];
		await block('doubles ' + region, async () => {
			const page = await open(LOBBY, [mon('snorlax'), mon('pikachu'), mon('lapras')]);
			const bp0 = (await purse(page)).bp;
			await counter(page, 10); const hello = await look(page); await shoot(page, 'doubles_counter' + region);
			A(/DOUBLES/.test(hello.says), `${region}: the second counter holds DOUBLE BATTLES`, hello.says);
			await through(page, v => v.battle); A(await inBattle(page), `${region}: and one begins`);
			await sleep(2500); const b = await bout(page); await shoot(page, 'doubles_battle' + region);
			A(b.double && b.foes === 4 && !b.partner && b.mine.length === 3, `${region}: two against two, with four on their side and your own team on yours`, b);
			let brain = false;
			for (let i = 0; i < 8; i++) { if (i) { await through(page, v => v.battle); await inBattle(page); } const x = await bout(page); brain ||= x.boss || !x.double; await finish(page, 'victory'); }
			const bp = (await purse(page)).bp - bp0;
			A(!brain && bp === 16 && await best(page, 'towerdoubles') === 8 && await best(page, 'tower') === 0, `${region}: eight wins in a row, 2 BP each, no Brain at the seventh, and a record of its own`, [brain, bp]);
			await through(page, v => v.battle); await inBattle(page); await finish(page, 'defeat');
			const end = await through(page, v => /challenge ends/.test(v.says)); A(/DOUBLES/.test(end.says) && /Streak this run: 8/.test(end.says), `${region}: beaten, the run is over`, end.says);
			await done(page, 'in the doubles');
		});
		await block('alone ' + region, async () => {
			const page = await open(LOBBY, [mon('snorlax'), { ...mon('togepi', 5), isEgg: true }, { ...mon('pikachu'), curHP: 0 }]);
			for (const x of [10, 14]) {
				await counter(page, x); await key(page, 'KeyZ', 1); const r = await through(page, v => /need two/.test(v.says) || v.battle || v.menu, 6);
				A(/need two/.test(r.says) && !await page.evaluate(() => window.__ow.frontier.active), `${region}: with one that can fight, the counter at ${x} turns you away (an EGG is no help)`, r);
				await key(page, 'KeyZ', 3);
			}
			await counter(page, 18); const link = await look(page);
			A(/closed/.test(link.says) && !/Take the challenge/.test(link.says), `${region}: the link counter is closed, and says so`, link.says);
			await shut(page); A(!(await look(page)).by, `${region}: and starts nothing`, await look(page));
			await done(page, 'alone');
		});
		await block('multis ' + region, async () => {
			const page = await open(LOBBY, [mon('snorlax'), { ...mon('togepi', 5), isEgg: true }, mon('pikachu'), mon('lapras')]);
			const team = 'snorlax,togepi,pikachu,lapras', bp0 = (await purse(page)).bp;
			await counter(page, 14); const hello = await look(page); A(/MULTIS/.test(hello.says), `${region}: the third counter holds MULTI BATTLES`, hello.says);
			const one = await through(page, v => v.menu || v.battle);
			A(one.menu?.options.length === 4 && !one.menu.options.some(o => /togepi|egg/i.test(o)), `${region}: you are asked which two go in, the EGG left out`, one.menu);
			const stood = one.at; await key(page, 'ArrowDown'); await key(page, 'ArrowUp'); A(String((await look(page)).at) === String(stood), `${region}: and you stand still while you choose`);
			await pickRow(page, 2); const two = await look(page);   // LAPRAS
			A(two.menu?.options.length === 3 && !two.menu.options.some(o => /lapras/i.test(o)), `${region}: the second is another one`, two.menu);
			await pickRow(page, 0); const six = await look(page); await shoot(page, 'multis_partners' + region);
			A(six.menu?.options.length === 7 && new Set(six.menu.options.slice(0, 6).map(o => o.split(':')[0].replace(/ \w+$/, ''))).size === 6 && six.menu.options.slice(0, 6).every(o => /: .+, .+/.test(o)), `${region}: six trainers wait, each of another kind, with two POKeMON`, six.menu);
			await pickRow(page, 1); const meet = await look(page); await sleep(500); await shoot(page, 'multis_meet' + region);
			A(/Team up\?/.test(meet.says) && meet.says.includes(six.menu.options[1].split(':')[0]) && !/undefined/.test(meet.says), `${region}: one of them introduces themself`, meet.says);
			for (let i = 0; i < 4 && (await look(page)).says; i++) await key(page, 'KeyX');
			const again = await look(page); A(String(again.menu?.options) === String(six.menu.options), `${region}: X: the same six again`, again);
			await pickRow(page, 0); await through(page, v => v.battle); A(await inBattle(page), `${region}: Z: and in you go`);
			await sleep(2500); const b = await bout(page), who = six.menu.options[0].split(':')[0]; await shoot(page, 'multis_battle' + region);
			A(b.double && b.partner === who && b.foes === 4 && / & /.test(b.name) && b.mine.join() === 'lapras,snorlax', `${region}: the two you chose and ${who} against two trainers`, b);
			const slot = await page.evaluate(() => { const ow = window.__ow, a = ow.battle.active, p = a.info.partner.party, ally = a.meAlly; for (const m of p) m.curHP = 1; return { ally: ally?.speciesId, mine: a.me.speciesId, theirs: p.includes(ally) }; });
			await finish(page, 'victory'); A(slot.theirs && slot.mine === 'lapras', `${region}: the one beside yours is the partner's`, slot);
			await through(page, v => v.battle); await inBattle(page); const n = await bout(page);
			A(n.partner === who && !n.hurt && n.all.join() === b.all.join() && n.mine.join() === 'lapras,snorlax' && n.name !== '' && n.streak === 1, `${region}: the same partner in the next one, healed`, n);
			A(await saved(page) === team && (await look(page)).party.length === 4, `${region}: your own team is saved whole meanwhile`, await saved(page));
			await finish(page, 'defeat'); const end = await through(page, v => /challenge ends/.test(v.says));
			const after = await page.evaluate(() => ({ active: window.__ow.frontier.active, partner: window.__ow.frontier.partner, party: window.__ow.party.map(m => m.speciesId).join() }));
			A(/MULTIS/.test(end.says) && !after.active && !after.partner && after.party === team && (await purse(page)).bp - bp0 === 2 && await best(page, 'towermultis') === 1, `${region}: beaten in the second: 2 BP for the first, the partner gone, your team as it was`, [end.says, after]);
			for (let i = 0; i < 8 && (await look(page)).by; i++) await key(page, 'KeyX');
			await counter(page, 14); await through(page, v => v.menu); await key(page, 'KeyX'); const bye = await look(page);
			A(/Come back/.test(bye.says) && !await page.evaluate(() => window.__ow.frontier.active), `${region}: X at the first question: no run`, bye);
			await shut(page); A(!(await look(page)).by, `${region}: and you walk on`, await look(page));
			await done(page, 'in the multis');
		});
		await block('lose ' + region, async () => {
			// the real battle, fought to its end: your two are down and the partner's still stand
			const weak = id => ({ ...mon(id), maxHP: 1, curHP: 1, stats: { hp: 1, atk: 1, def: 1, spa: 1, spd: 1, spe: 1 } });
			const page = await open(LOBBY, [weak('snorlax'), weak('pikachu'), mon('lapras')]);
			await counter(page, 14); await through(page, v => v.menu); await pickRow(page, 0); await pickRow(page, 0); await pickRow(page, 0); await through(page, v => v.battle); await inBattle(page);
			await page.evaluate(() => { for (const m of window.__ow.battle.active.info.partner.party) { m.maxHP = m.curHP = 9999; m.stats.def = m.stats.spd = 999; m.stats.atk = m.stats.spa = 1; } });
			let over = false;
			for (let i = 0; i < 700 && !over; i++) { over = await page.evaluate(() => { const b = window.__ow.battle, a = b.active; if (!a) return true; a.msgT = 99; b.key?.('z'); return false; }); await sleep(60); }
			const r = await look(page), up = await page.evaluate(() => window.__ow.frontier.active);
			A(over && !up && /challenge ends/.test(r.says), `${region}: with your two down the run is lost, though LAPRAS waits outside and the partner still stands`, [over, up, r.says]);
			await done(page, 'in a lost multi battle');
		});
		await block('town ' + region, async () => {
			const at = (room, tail) => `${P}BattleFrontier_${room}_EventScript_${tail}`, map = room => `${S}BattleFrontier_${room}`;
			const page = await open(LOBBY, [mon('snorlax'), mon('pikachu')]);
			await put(page, 'magepunk_frontier_streaks', { tower: 3, towerdoubles: 12, towermultis: 5, dome: 2 });
			const board = async x => { await page.evaluate(x => { const ow = window.__ow, p = ow.player; Object.assign(p, { tx: x, ty: 6, px: x * 16, py: 96, facing: 'up', moving: false }); ow.interact(); }, x); await sleep(400); const v = await look(page); await shut(page); return v.says; };
			const wall = [await board(4), await board(8), await board(12), await board(16)];
			A(/\b3 wins/.test(wall[0]) && /ANABEL/.test(wall[0]) && /DOUBLES/.test(wall[1]) && /\b12 wins/.test(wall[1]) && /MULTIS/.test(wall[2]) && /\b5 wins/.test(wall[2]) && /closed/.test(wall[3]) && !/undefined/.test(wall.join()), `${region}: the lobby's four boards show your records`, wall);
			A(!(await look(page)).by, `${region}: and let you go`);
			await go(page, map('BattleDomeLobby')); const dome = await play(page, at('BattleDomeLobby', 'ShowSinglesResults')), two = await play(page, at('BattleDomeLobby', 'ShowDoublesResults'));
			A(said(dome, /2 of 5/) && said(two, /only SINGLE/), `${region}: so do the DOME's`, [dome.says, two.says]);
			await go(page, map('RankingHall')); const hall = await play(page, at('RankingHall', 'TowerDoublesRecords'));
			A(said(hall, /DOUBLES/) && said(hall, /12 wins/) && !blanks(hall).length, `${region}: and the Ranking Hall's`, hall.says);
			await go(page, map('Lounge2'));
			const tip = async (f, n) => { await setv(page, `VAR_${V}FRONTIER_MANIAC_FACILITY`, f); await put(page, 'magepunk_frontier_streaks', { towerdoubles: n }); return play(page, at('Lounge2', 'FrontierManiac')); };
			const tips = [await tip(1, 0), await tip(1, 21), await tip(1, 35), await tip(2, 0)];
			A(new Set(tips.map(t => t.says.at(-1))).size === 4 && !tips.some(t => blanks(t).length || said(t, /ANABEL|DOME/)), `${region}: the maniac has advice for DOUBLES, more of it the further you are, and for MULTIS`, tips.map(t => t.says));
			await put(page, 'magepunk_frontier_symbols', { tower: 'silver', dome: 'gold', arena: 'silver' }); await go(page, map('Lounge3'));
			for (const [n, id, word] of [[1, 'towerdoubles', 'DOUBLE'], [2, 'towermultis', 'MULTI']]) {
				await setBP(page, 50); await setv(page, `VAR_${V}FRONTIER_GAMBLER_CHALLENGE`, n); await setv(page, `VAR_${V}FRONTIER_GAMBLER_STATE`, 0);
				const bet = await play(page, at('Lounge3', 'Gambler'), { pick: [1] });
				await page.evaluate(async id => { const T = await import('/overworld/ow_frontier_town.js'); T.settleGambler('tower', 9); T.settleGambler(id, 7); }, id);
				await play(page, at('Lounge3', 'Gambler')); const bp = (await purse(page)).bp;
				A(said(bet, said1(word)) && bp === 60, `${region}: the gambler bets on the TOWER's ${word} BATTLES too, and pays for seven wins there`, [bet.says, bp]);
			}
			await done(page, 'in the town');
		});
	}

} finally { if (browser) await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
