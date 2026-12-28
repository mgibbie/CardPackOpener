// frontier_town_test.mjs — the Battle Frontier outside its halls, in HOENN and SINNOH alike, and SINNOH's halls played to
// their end (Plans/SINNOH_PLAN.md stage 7).
//
// 2026-12-28: none of the functions the Frontier's townspeople call existed. Nothing could be bought with Battle Points
// at the Exchange Service Corner, no move was taught, the Ranking Hall's boards were blank, and SCOTT's shields never came.
//   FUNCS=<commit> runs it on the overworld's code as it was there (FUNCS=92269593c, before this): it must then fail
//   node overworld/tests/frontier_town_test.mjs        (SHOTS=<dir> for screenshots, ONLY=<part>)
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
const PORT = 9987, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OFF = process.env.FUNCS || '';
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
		return { by: g.battleActive ? 'battle' : g.blockedBy, menu: ow.partyPick.open ? { options: [...ow.party.map((m, i) => m.name + ' ' + ow.partyPick.notes[i]), 'CANCEL'], prompt: ow.partyPick.title } : c.open ? { options: c.options, prompt: c.prompt } : null, slots: M.slotsMenu.open, says: ow.dialog.blocking ? (ow.dialog.pages || []).flat().join(' ') : '', map: ow.world.current.map.id, at: [ow.player.tx, ow.player.ty], purse: B.getPurse(), bag: B.getBag(), party: ow.party.map(m => m.speciesId),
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
	const SEVEN = ['tower', 'dome', 'factory', 'palace', 'arena', 'pike', 'pyramid'];

	for (const [region, S, P, V] of [['HOENN', '', '', ''], ['SINNOH', 'Sinnoh', 'Sn_', 'SINNOH_']]) {
		const at = (room, tail) => `${P}BattleFrontier_${room}_EventScript_${tail}`, map = room => `${S}BattleFrontier_${room}`;
		await block('counter ' + region, async () => {
			const page = await open(map('ExchangeServiceCorner'), [mon('snorlax')]);
			const buy = async (clerk, row, bp = 300) => { await setBP(page, bp); const was = await purse(page), r = await play(page, at('ExchangeServiceCorner', clerk), { pick: [row], shot: clerk + region }), is = await purse(page); return { ...r, cost: was.bp - is.bp, got: Object.keys(is.bag).filter(k => is.bag[k] !== was.bag[k]) }; };
			const poster = await buy('DecorClerk1', 0);
			A(poster.cost === 16 && await flag(page, 'own_decor_kiss_poster'), `${region}: a KISS POSTER is bought for 16 BP and is yours`, poster);
			A(/BP/.test(poster.menus[0]?.prompt || '') && !blanks(poster).length && poster.menus[0].options.length === 11, `${region}: the list shows your points over the prices, with nothing left unread`, [poster.menus[0], blanks(poster)]);
			const again = await buy('DecorClerk1', 0);
			A(again.cost === 16, `${region}: a second one is sold too (you may put out as many as you own)`, again);
			await page.evaluate(() => { for (let i = 0; i < 99; i++) window.__ow.HoennDecor.addDecor('kiss_poster'); }); const many = await buy('DecorClerk1', 0);
			A(many.cost === 0 && said(many, /so many/i), `${region}: past 99 it is not sold, and costs nothing`, many);
			const char = await buy('DecorClerk2', 3);
			A(char.cost === 256 && await flag(page, 'own_decor_charizard_doll'), `${region}: a CHARIZARD DOLL is 256`, char);
			const iron = await buy('VitaminClerk', 2), band = await buy('HoldItemClerk', 5), bright = await buy('HoldItemClerk', 4);
			A(iron.cost === 1 && iron.got.join() === 'iron', `${region}: IRON is 1`, iron);
			A(band.cost === 64 && band.got.join() === 'choiceband' && bright.cost === 64 && bright.got.length === 1, `${region}: a CHOICE BAND and a BRIGHTPOWDER are 64`, [band.cost, band.got, bright.cost, bright.got, band.says]);
			const poor = await buy('HoldItemClerk', 0, 47);
			A(poor.cost === 0 && !poor.got.length, `${region}: with 47 BP there are no LEFTOVERS for 48`, poor);
			await done(page, 'at the counter');
		});
		await block('tutors ' + region, async () => {
			const page = await open(map('Lounge7'), [mon('snorlax'), mon('pikachu')]);
			await setBP(page, 100);
			const slide = await play(page, at('Lounge7', 'LeftMoveTutor'), { pick: [4 + 2, 0], shot: 'tutor' + region });
			const moves = () => page.evaluate(() => window.__ow.party.map(m => m.moves.map(x => x.id)));
			A((await moves())[0].includes('rockslide') && (await purse(page)).bp === 52, `${region}: the first tutor teaches SNORLAX ROCK SLIDE for 48 BP`, [await moves(), await purse(page), slide.says, slide.menus]);
			A(said(slide, /ROCK SLIDE/i) && !blanks(slide).length, `${region}: and names the move and its price`, slide.says);
			const wind = await play(page, at('Lounge7', 'RightMoveTutor'), { pick: [4, 0] });
			A((await moves())[0].includes('icywind') && (await purse(page)).bp === 28, `${region}: the second teaches ICY WIND for 24`, [await moves(), await purse(page), wind.says, wind.menus]);
			const no = await play(page, at('Lounge7', 'RightMoveTutor'), { pick: [1, 'x'] });
			A((await purse(page)).bp === 28, `${region}: nothing is paid when no POKeMON is chosen`, [await purse(page), no.says]);
			const poor = await play(page, at('Lounge7', 'RightMoveTutor'), { pick: [9, 'x'] });
			A((await purse(page)).bp === 28 && said(poor, /enough/i), `${region}: 28 BP do not buy a 48 BP move`, poor.says);
			await done(page, 'at the tutors');
		});
		await block('lounges ' + region, async () => {
			const egg = { ...mon('togepi', 5), isEgg: true };
			const page = await open(map('Lounge1'), [{ ...mon('snorlax'), nature: 'Adamant', ivs: { hp: 31, atk: 30, def: 30, spa: 30, spd: 30, spe: 30 } }, egg, { ...mon('pikachu'), nature: 'Quirky' }, { ...mon('eevee'), nature: 'Modest' }]);
			const rate = await play(page, at('Lounge1', 'Breeder'), { pick: [0] });
			A(rate.menus[0]?.options.length === 5 && said(rate, /HP/) && !blanks(rate).length, `${region}: the breeder asks which POKeMON, and names its best side`, rate);
			const eggy = await play(page, at('Lounge1', 'Breeder'), { pick: [1, 'x'] });
			A(eggy.menus.length === 2, `${region}: an EGG he cannot judge, and asks again`, eggy);
			await go(page, map('Lounge5'));
			const ada = await play(page, at('Lounge5', 'NatureGirl'), { pick: [0] }), qui = await play(page, at('Lounge5', 'NatureGirl'), { pick: [2] }), mod = await play(page, at('Lounge5', 'NatureGirl'), { pick: [3] });
			A(ada.menus.length === 1 && [ada, qui].every(r => /likes to battle/.test(r.says.at(-1))) && /looks after itself/.test(mod.says.at(-1)), `${region}: the nature girl tells ADAMANT and QUIRKY from MODEST`, [ada.says, qui.says, mod.says]);
			// the maniac: a hall a day, and more to say the further you are in it
			await go(page, map('Lounge2'));
			const news = async (facility, best, symbols) => { await setv(page, `VAR_${V}FRONTIER_MANIAC_FACILITY`, facility); await put(page, 'magepunk_frontier_streaks', best); await put(page, 'magepunk_frontier_symbols', symbols); return play(page, at('Lounge2', 'FrontierManiac')); };
			const p1 = await news(9, {}, {}), p2 = await news(9, { pyramid: 4 }, {}), p3 = await news(9, { pyramid: 7 }, { pyramid: 'silver' }), dbl = await news(3, {}, {});
			A(new Set([p1, p2, p3].map(r => r.says.at(-1))).size === 3 && /ROCK PEAK/.test(p2.says.join()) && /FREEZE/.test(p3.says.join()), `${region}: the maniac tells of BRANDON, his SILVER team, then his GOLD one`, [p1.says, p2.says, p3.says]);
			A(said(dbl, /DOME/i) && !blanks(dbl).length, `${region}: and never of the TOWER's link rooms, which are closed: the next hall instead`, dbl.says);
			// the gambler: points down, a run in the hall he names, and twice as many back
			await put(page, 'magepunk_frontier_symbols', { tower: 'silver', dome: 'gold', arena: 'silver' });
			await go(page, map('Lounge3')); await setBP(page, 50); await setv(page, `VAR_${V}FRONTIER_GAMBLER_CHALLENGE`, 9);
			const bet = await play(page, at('Lounge3', 'Gambler'), { pick: [1] });
			A((await purse(page)).bp === 40 && said(bet, /ARENA/i) && !blanks(bet).length, `${region}: 10 BP are staked on the BATTLE ARENA`, [await purse(page), bet.says, bet.menus]);
			const wait = await play(page, at('Lounge3', 'Gambler'));
			A((await purse(page)).bp === 40 && said(wait, /ARENA/i), `${region}: he waits for it`, wait.says);
			const end = (id, streak) => page.evaluate(async (id, streak) => (await import('/overworld/ow_frontier_town.js')).settleGambler(id, streak), id, streak);
			await end('dome', 5); const other = await getv(page, `VAR_${V}FRONTIER_GAMBLER_STATE`);
			await end('arena', 3);
			const paid = await play(page, at('Lounge3', 'Gambler')), after = (await purse(page)).bp;
			A(other === 1 && after === 60 && said(paid, /point/i), `${region}: a run in another hall is nothing to him; the ARENA won, he pays 20`, [other, after, paid.says]);
			await play(page, at('Lounge3', 'Gambler'), { pick: [0] }); await end('arena', 2);
			const lost = await play(page, at('Lounge3', 'Gambler'));
			A((await purse(page)).bp === 55 && lost.menus.length === 0, `${region}: lost, the 5 BP stay with him`, [await purse(page), lost.says]);
			await done(page, 'in the lounges');
		});
		await block('records ' + region, async () => {
			const page = await open(map('RankingHall'), [mon('snorlax')]);
			await put(page, 'magepunk_frontier_best', 30); await put(page, 'magepunk_frontier_streaks', { tower: 12, dome: 5 }); await put(page, 'magepunk_frontier_symbols', { tower: 'silver' });
			const read = async tail => (await play(page, at('RankingHall', tail))).says.join(' ');
			const [tower, dome, pike, multi] = [await read('TowerSinglesRecords'), await read('DomeRecords'), await read('PikeRecords'), await read('TowerMultisRecords')];
			A(/BATTLE TOWER/.test(tower) && /\b12 wins/.test(tower) && /ANABEL: SILVER/.test(tower) && /any hall: 30/.test(tower), `${region}: the Ranking Hall's board shows your TOWER streak and symbol`, tower);
			A(/5 of 5 rounds/.test(dome) && /TUCKER: not beaten/.test(dome) && /LUCY/.test(pike) && /No wins/.test(pike) && /TOWER MULTIS/.test(multi) && /No wins/.test(multi) && !/undefined/.test(multi), `${region}: and each other hall its own`, [dome, pike, multi]);
			await done(page, 'at the records');
		});
		await block('trade ' + region, async () => {
			const page = await open(map('Lounge6'), [mon('snorlax'), mon('skitty', 20)]);
			await page.evaluate(l => { window.__ow.runScriptLabel(l, null); }, at('Lounge6', 'Trader')); await sleep(300);
			for (let i = 0; i < 8 && !await page.evaluate(() => window.__ow.tradeMenu.open); i++) { await page.keyboard.press('KeyZ'); await sleep(300); }
			await page.keyboard.press('ArrowDown'); await sleep(150); await page.keyboard.press('KeyZ'); await sleep(300);
			const r = await play(page, null);
			A(r.end.party.join() === 'snorlax,meowth' && !blanks(r).length, `${region}: a SKITTY is traded for a MEOWTH`, [r.end.party, r.menus, r.says]);
			await done(page, 'at the trade');
		});
		await block('scott ' + region, async () => {
			const page = await open(map('ScottsHouse'), [mon('snorlax')]);
			await setBP(page, 0);
			const first = await play(page, at('ScottsHouse', 'Scott')), bp = (await purse(page)).bp;
			A(bp > 0 && !blanks(first).length, `${region}: SCOTT welcomes you with Battle Points`, [bp, first.says]);
			await go(page, map('RankingHall')); await go(page, map('ScottsHouse'));
			await play(page, at('ScottsHouse', 'Scott'));
			A((await purse(page)).bp === bp && !await flag(page, 'own_decor_silver_shield'), `${region}: once`, await purse(page));
			await put(page, 'magepunk_frontier_streaks', { tower: 50 }); await go(page, map('RankingHall')); await go(page, map('ScottsHouse'));
			const silver = await play(page, at('ScottsHouse', 'Scott'));
			A(await flag(page, 'own_decor_silver_shield') && !await flag(page, 'own_decor_gold_shield') && said(silver, /50/), `${region}: 50 in a row in the TOWER are a SILVER SHIELD`, silver.says);
			await put(page, 'magepunk_frontier_streaks', { tower: 100 }); await put(page, 'magepunk_frontier_symbols', Object.fromEntries(SEVEN.map(k => [k, 'silver'])));
			await go(page, map('RankingHall')); await go(page, map('ScottsHouse'));
			const berry = await play(page, at('ScottsHouse', 'Scott')); await go(page, map('RankingHall')); await go(page, map('ScottsHouse'));
			const gold = await play(page, at('ScottsHouse', 'Scott'));
			A(Object.keys((await purse(page)).bag).includes('lansatberry') && await flag(page, 'own_decor_gold_shield'), `${region}: all seven SILVER SYMBOLS are a LANSAT BERRY, and 100 in a row the GOLD SHIELD`, [(await purse(page)).bag, berry.says, gold.says]);
			await done(page, "at SCOTT's");
		});
	}

	await block('guide', async () => {
		const page = await open('SinnohBattleFrontier_ReceptionGate', [mon('snorlax')], { flags: { FLAG_SINNOH_MET_SUDOWOODO: true }, bag: { wailmerpail: 1 } });
		await go(page, 'SinnohBattleFrontier_OutsideEast');
		const tree = await page.evaluate(async () => { const I = await import('/overworld/ow_input.js'), n = window.__ow.npcs.list.find(n => n.ev?.graphics_id === 'OBJ_EVENT_GFX_SUDOWOODO'); return n && I.waterTargetFor(n)?.label; });
		const fight = await play(page, 'Sn_BattleFrontier_OutsideEast_EventScript_WaterSudowoodo');
		A(/^Sn_.*WaterSudowoodo$/.test(tree || '') && fight.battles[0]?.foes?.[0]?.join() === 'sudowoodo,40', 'SINNOH: the odd tree takes water from the WAILMER PAIL, and is a SUDOWOODO', [tree, fight]);
		await done(page, 'at the odd tree');
	});
	await block('days', async () => {
		const page = await open('SinnohBattleFrontier_Lounge3', [mon('snorlax')]);
		const r = await page.evaluate(async () => { const T = await import('/overworld/time_events.js'), E = await import('/overworld/events.js'), V = ['VAR_FRONTIER_GAMBLER_CHALLENGE', 'VAR_SINNOH_FRONTIER_GAMBLER_CHALLENGE', 'VAR_SINNOH_FRONTIER_MANIAC_FACILITY']; for (const v of V) E.setVar(v, 9); T.updateFrontierGambler?.(5); T.updateFrontierManiac(5); return V.map(v => E.getVar(v)); });
		A(r.join() === '2,2,4', 'the gambler and the maniac move on by the day, in both regions', r);
		await done(page, 'over the days');
	});

	// ===== SINNOH's halls to their end: won, lost, left, and come back to =====
	await block('halls', async () => {
		const page = await open('SinnohBattleFrontier_BattleTowerLobby', [mon('snorlax'), mon('pikachu')]);
		const names = await page.evaluate(() => Object.fromEntries(Object.entries(window.__ow.FACILITY_LOBBIES).filter(([k]) => k.startsWith('MAP_SINNOH_')).map(([k, r]) => [r.facility, r.tiles[0]])));
		const run = (id, end) => page.evaluate(async (id, end, tile) => {
			const ow = window.__ow, d = ow.dialog, F = ow.Frontier, Fac = await import('/overworld/ow_factory.js'), wait = ms => new Promise(r => setTimeout(r, ms)), until = async fn => { for (let i = 0; i < 300 && !fn(); i++) await wait(40); return !!fn(); };
			await ow.moveToMap('SinnohBattleFrontier_Battle' + id[0].toUpperCase() + id.slice(1) + 'Lobby', tile[0], tile[1] + 1); await wait(300);
			const p = ow.player; p.facing = 'up'; p.moving = false; const bp = F.getBP(), cfg = F.FACILITIES[id], lost0 = JSON.stringify(ow.party.map(m => m.speciesId));
			ow.interact();
			let fights = 0, brain = null, paid = 0; const goal = Number.isFinite(cfg.rounds) ? cfg.rounds : 7;
			for (let i = 0; i < 2500 && fights < 12; i++) {
				if (ow.battle.active) {
					const a = ow.battle.active; fights++; if (a.info?.boss) brain = [a.info.displayName, a.foes.concat(a.foeParty || []).map(m => m.speciesId)];
					await wait(60); ow.battle.finish(end === 'lose' && fights === 2 ? 'defeat' : 'victory'); await until(() => !ow.battle.active);
				} else if (Fac.factoryScreen.open) Fac.factoryScreenKey('x');   // (no swap)
				else if (d.blocking) { const t = (d.pages || []).flat().join(' '); d.key(/Battle on\?/.test(t) && end !== 'lose' && fights >= goal ? 'x' : /Spend BP/.test(t) ? 'x' : 'z'); }
				else if (!ow.frontier.active && fights) break;
				await wait(25);
			}
			await wait(200); ow.bpShopKey('x'); if (d.blocking) d.key('x');
			return { fights, brain, bp: F.getBP() - bp, over: !ow.frontier.active, best: F.bestStreakOf?.(id), symbol: F.getSymbols()[id] || null, map: ow.world.current.name, free: !ow.gateReport().blockedBy, healthy: ow.party.every(m => m.curHP === m.maxHP), party: JSON.stringify(ow.party.map(m => m.speciesId)) === lost0 };
		}, id, end, names[id]);
		const BRAINS = { tower: ['ANABEL', 'alakazam'], dome: ['TUCKER', 'swampert'], palace: ['SPENSER', 'crobat'], arena: ['GRETA', 'heracross'], pike: ['LUCY', 'seviper'], pyramid: ['BRANDON', 'regirock'], factory: ['NOLAND', null] };
		for (const id of SEVEN) {
			const r = await run(id, 'win'), cfg = await page.evaluate(id => { const c = window.__ow.Frontier.FACILITIES[id]; return { n: Number.isFinite(c.rounds) ? c.rounds : 7, win: c.bpWin, bonus: c.bonus || 0 }; }, id);
			const due = cfg.n * cfg.win + cfg.bonus + 10;
			A(r.over && r.free && r.best === cfg.n && r.symbol === 'silver' && (id === 'pike' ? r.bp >= due : r.bp === due) && r.healthy && r.party && /^Sinnoh.*Lobby$/.test(r.map), `SINNOH's ${id}: won to its Brain, paid ${due} BP once, and you stand in the lobby, healed`, [due, r]);
			A(r.brain?.[0] === BRAINS[id][0] && (!BRAINS[id][1] || r.brain[1].includes(BRAINS[id][1])), `SINNOH's ${id}: the Brain is ${BRAINS[id][0]}, with the team they are known for`, r.brain);
			const l = await run(id, 'lose');
			A(l.over && l.free && l.fights === 2 && l.best === cfg.n && l.healthy && (id === 'pike' ? l.bp >= cfg.win : l.bp === cfg.win), `SINNOH's ${id}: beaten in the second, the run is over, and pays for the first alone`, l);
		}
		// closed in the middle of a run: you come back to the lobby, with what was won, and no run
		await page.evaluate(async tile => { const ow = window.__ow; await ow.moveToMap('SinnohBattleFrontier_BattleDomeLobby', tile[0], tile[1] + 1); ow.startFacility('dome'); }, names.dome);
		await waitFor(async () => { await page.evaluate(() => { const d = window.__ow.dialog; if (d.blocking) d.key('z'); }); return page.evaluate(() => !!window.__ow.battle.active); }, 15000);
		await page.evaluate(() => window.__ow.battle.finish('victory')); await sleep(1500);
		const mid = await purse(page);
		await page.goto(`http://localhost:${PORT}/overworld/index.html`, { waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__ow?.world?.current && window.__ow.battle?.data)), 60000); await sleep(2000);
		const back = await page.evaluate(() => ({ map: window.__ow.world.current.name, run: window.__ow.frontier.active, bp: window.__ow.Frontier.getBP(), by: window.__ow.gateReport().blockedBy }));
		A(back.map === 'SinnohBattleFrontier_BattleDomeLobby' && !back.run && back.bp === mid.bp && !back.by, 'SINNOH: the game closed in the middle of a run, you are back in the lobby with your points, and can start again', [mid.bp, back]);
		const next = await run('dome', 'win');
		A(next.over && next.symbol === 'gold', 'and the next full run is for the GOLD SYMBOL', next);
		await done(page, 'in the halls');
	});
} finally { if (browser) await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
