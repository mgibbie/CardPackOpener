// hoenn_bugs_1008_test.mjs — Instinct's 2026-10-08 Hoenn reports.
//
//   1. bug:1791420638753 Sky Pillar sealed after Wallace: ON_LOAD (which opens the
//      door) never ran, and #664's LOCKED_WARPS made the shut door real. ON_LOAD now
//      runs on every map with a script-lockable door; Mt. Ember / Ruin Valley too.
//
//   node overworld/tests/hoenn_bugs_1008_test.mjs
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const DATA = path.join(ROOT, 'overworld', 'data');
const CHROME = process.env.CHROME || [
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].find(p => fs.existsSync(p));
const PORT = 9300;
const STATE = { username: 'hoenn1008', friendCode: 'HOE108', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const PARTY = [{
	speciesId: 'venomoth', name: 'VENOMOTH', level: 72, gender: 'F', friend: 70, types: ['Bug', 'Poison'],
	ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 },
	evs: { hp: 37, atk: 89, def: 108, spa: 56, spd: 48, spe: 172 },
	stats: { hp: 200, atk: 120, def: 120, spa: 150, spd: 130, spe: 160 }, maxHP: 200, curHP: 200,
	exp: 400000, moves: [{ id: 'surf', name: 'Surf', pp: 15, maxPp: 15 }], sprite: 's49.png', num: 49,
}];
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		res.writeHead(200, { 'content-type': 'application/json' });
		let b = {}; try { b = JSON.parse(raw || '{}'); } catch (e) {}
		if (b.action === 'ow-load') return res.end(JSON.stringify({ ow: null }));
		if (b.action === 'ow-save') return res.end(JSON.stringify({ ok: true }));
		return res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [] }));
	}
	// the ferry attendant's picture comes in last: people are kept in the map's order all the same (3.)
	if (u.endsWith('/data/people/beauty.png')) await sleep(500);
	fs.readFile(path.join(ROOT, u), (e, d) => {
		if (e) { res.writeHead(404); res.end('nf'); return; }
		const t = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' }[path.extname(u)] || 'application/octet-stream';
		res.writeHead(200, { 'content-type': t }); res.end(d);
	});
});
await new Promise(r => server.listen(PORT, r));

let browser;
const errors = [];
// a fresh page booted on `map` with this story; every scenario gets its own
async function open(map, x, y, { flags = {}, vars = {}, region = 'HOENN', extra = {} } = {}) {
	const page = await browser.newPage();
	page.on('pageerror', e => errors.push(String(e.message)));
	await page.evaluateOnNewDocument((st, party, flags, vars, region, extra) => {
		if (sessionStorage.getItem('seeded')) return;
		sessionStorage.setItem('seeded', '1');
		localStorage.clear();
		localStorage.setItem('magepunk_mp_token_v1', 't');
		localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_region', region);
		localStorage.setItem('magepunk_name', 'MAY');
		localStorage.setItem('magepunk_party_v1', JSON.stringify(party));
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_done: true, story_seeded: true, intro_started: true, intro_greeted: true, ...flags }, vars }));
		localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant' }));
		for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
	}, STATE, PARTY, flags, vars, region, extra);
	await page.goto(`http://localhost:${PORT}/overworld/index.html?map=${map}&x=${x}&y=${y}`, { waitUntil: 'domcontentloaded' });
	for (let i = 0; i < 300 && !(await page.evaluate(m => !!(window.__ow && window.__ow.battle && window.__ow.battle.data && window.__ow.world.current && window.__ow.world.current.name === m), map).catch(() => false)); i++) await sleep(100);
	await sleep(1200);
	return page;
}
const passable = (page, x, y) => page.evaluate((x, y) => window.__ow.world.isPassable(x, y), x, y);

try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });

	// ===== 1. Sky Pillar / other ON_LOAD-opened locked doors =====
	{
		let p = await open('SkyPillar_Outside', 14, 6, { flags: { FLAG_WALLACE_GOES_TO_SKY_PILLAR: true }, vars: { VAR_SOOTOPOLIS_CITY_STATE: 4 } });
		A(await passable(p, 14, 5), '1. Sky Pillar: with FLAG_WALLACE_GOES_TO_SKY_PILLAR the door (14,5) is open');
		await p.close();
		p = await open('SkyPillar_Outside', 14, 6, {});
		A(!(await passable(p, 14, 5)), '1. Sky Pillar: before Wallace the door stays sealed');
		await p.close();
		p = await open('MtEmber_Exterior', 42, 41, { vars: { VAR_MAP_SCENE_ONE_ISLAND_POKEMON_CENTER_1F: 4 } });
		A(await passable(p, 42, 39), "1. Mt. Ember: the cave (42,39) opens once Celio's scene has advanced", JSON.stringify(await p.evaluate(() => window.__ow.world.current.name)));
		await p.close();
	}
	// ===== 2. Trainer Hill: the reception is talked to across its counter =====
	{
		const p = await open('TrainerHill_Entrance', 9, 6);
		const r = await p.evaluate(async () => {
			const O = window.__ow, P = O.player;
			P.facing = 'right';
			const counter = O.world.behaviorAt(10, 6);
			O.interact();
			await new Promise(r => setTimeout(r, 200));
			const text = O.dialog.pages ? O.dialog.pages.flat().join(' ') : '';
			return { counter, text };
		});
		A(r.counter === 0x80, '2. (10,6) in front of the attendant is a counter', JSON.stringify(r.counter));
		A(/TRAINER HILL/.test(r.text), '2. facing the counter from the corridor opens the Trainer Hill sign-up', r.text.slice(0, 80));
		for (let i = 0; i < 60 && await p.evaluate(() => window.__ow.dialog.blocking || window.__ow.cutscene.blocking); i++) { await p.keyboard.press('z'); await sleep(150); }
		A(await p.evaluate(() => !!window.__ow.hillRun), '2. ...and Z starts the challenge');
		await p.close();
	}
	// ===== 3. Slateport Harbor: Captain Stern isn't swallowed by the ferry =====
	{
		const p = await open('SlateportCity_Harbor', 6, 14, { flags: { FLAG_BADGE07_GET: true }, extra: { magepunk_bag_v1: { scanner: 1 } } });
		const r = await p.evaluate(async () => {
			const O = window.__ow; O.player.facing = 'up';
			O.interact();
			await new Promise(r => setTimeout(r, 300));
			return { ferry: O.openCanvasMenus ? JSON.stringify(O.openCanvasMenus()) : '', cut: !!O.cutscene.blocking, text: O.dialog.pages ? O.dialog.pages.flat().join(' ') : '' };
		});
		A(!/ferry/i.test(r.ferry) && (r.cut || r.text), '3. facing Captain Stern runs his own script, not the FERRY menu', JSON.stringify(r).slice(0, 160));
		// the attendant still runs the ferry
		const two = await p.evaluate(() => window.__ow.npcs.list.filter(n => n.tx === 8 && n.ty === 10).map(n => n.ev.script));
		A(two.length === 2 && /FerryAttendant/.test(two[0]), '3. of the two on her tile the attendant comes first, as on the map, though her picture is the last in', JSON.stringify(two));
		const f = await p.evaluate(async () => {
			const O = window.__ow; O.player.tx = 8; O.player.ty = 11; O.player.x = 128; O.player.y = 176; O.player.facing = 'up';
			for (let i = 0; i < 20 && (O.dialog.blocking || O.cutscene.blocking); i++) { O.cutscene.stop?.(); O.dialog.close?.(); await new Promise(r => setTimeout(r, 50)); }
			// ARCHIE (no script) shares the attendant's tile while his hide flag is clear; whose picture came first was chance
			O.npcs.list.sort((a, b) => (b.ev?.script === '0x0') - (a.ev?.script === '0x0'));
			O.interact();
			await new Promise(r => setTimeout(r, 200));
			return JSON.stringify(O.openCanvasMenus ? O.openCanvasMenus() : '');
		});
		A(/ferry/i.test(f), '3. ...while the ferry attendant still opens the FERRY menu', f);
		await p.close();
	}
	// ===== 4. the ferry menu's highlighted row is where you sail =====
	{
		const p = await open('SlateportCity_Harbor', 8, 11);
		const r = await p.evaluate(async () => {
			const O = window.__ow, MK = await import('./ow_menukeys.js');
			O.player.facing = 'up'; O.interact();
			await new Promise(r => setTimeout(r, 200));
			MK.pressKey('ArrowDown'); MK.pressKey('ArrowDown');
			await new Promise(r => setTimeout(r, 300));   // a frame draws the rows
			const sel = (O.menuUi || []).find(b => /^sail:/.test(b.id) && b.kbSel);
			const rows = (O.menuUi || []).filter(b => /^sail:/.test(b.id)).map(b => b.label);
			MK.pressKey('z');
			for (let i = 0; i < 60 && O.world.current.name === 'SlateportCity_Harbor'; i++) await new Promise(r => setTimeout(r, 100));
			const dest = MK.FERRY_DESTS.find(d => d.label === sel?.label);
			return { label: sel?.label, rows, want: dest?.file, got: O.world.current.name };
		});
		A(r.label && r.want === r.got, '4. the highlighted ferry row is the port you arrive at', JSON.stringify(r));
		A(!r.rows.some(l => /Battle Frontier|Faraway|Birth Island|Southern Island/.test(l)), '4. locked destinations are not drawn before they unlock', JSON.stringify(r.rows));
		await p.close();
	}
	// ===== 5. Slateport's EFFORT RIBBON =====
	{
		const talk = async p => p.evaluate(async () => {
			const O = window.__ow; O.player.facing = 'down';
			const pages = [];
			O.interact();
			for (let i = 0; i < 80; i++) {
				await new Promise(r => setTimeout(r, 60));
				if (O.dialog.blocking) { const t = O.dialog.pages ? O.dialog.pages.flat().join(' ') : ''; if (pages[pages.length - 1] !== t) pages.push(t); O.dialog.key('z'); }
				else if (!O.cutscene.blocking) break;
			}
			return { pages: pages.join(' | '), ribbons: O.party[0].ribbons || [] };
		});
		let p = await open('SlateportCity', 4, 46);   // Venomoth's EVs total 510
		const r = await talk(p);
		A(/Your VENOMOTH/.test(r.pages), '5. "Oh? Your VENOMOTH…" names the lead (bufferleadmonspeciesname)', r.pages.slice(0, 120));
		A(r.ribbons.includes('effort'), '5. a lead with 510 EVs receives the EFFORT RIBBON', JSON.stringify(r));
		await p.close();
		p = await open('SlateportCity', 4, 46, { extra: { magepunk_party_v1: [{ ...PARTY[0], evs: { hp: 10, atk: 10, def: 10, spa: 10, spd: 10, spe: 10 } }] } });
		const r2 = await talk(p);
		A(!r2.ribbons.includes('effort'), '5. ...a lead with 60 EVs does not', JSON.stringify(r2));
		await p.close();
	}
	// ===== 6. a game resumed in Shoal Cave's high-tide Inner Room keeps its exits =====
	{
		const p = await open('ShoalCave_HighTideInnerRoom', 33, 29);
		const w = await p.evaluate(() => window.__ow.world.warps.map(w => w.x + ',' + w.y));
		A(w.length >= 8 && w.includes('34,29'), '6. booting into the high-tide Inner Room keeps all 8 exits (34,29 included)', JSON.stringify(w));
		await p.close();
	}
	// ===== 7. Rusturf Tunnel: ROCK SMASH plays the reunion and gives HM STRENGTH =====
	{
		const p = await open('RusturfTunnel', 24, 6, { flags: { FLAG_BADGE03_GET: true }, vars: { VAR_TEMP_1: 3 } });
		const r = await p.evaluate(async () => {
			const O = window.__ow, FM = await import('./ow_fieldmoves.js'), E = await import('./events.js');
			O.player.facing = 'up';
			const before = O.items.fieldObjs.filter(f => f.kind === 'rock').length;
			FM.HM_FIELD.rocksmash.use();
			for (let i = 0; i < 200; i++) {
				await new Promise(r => setTimeout(r, 50));
				if (O.dialog.blocking) O.dialog.key('z');
				else if (!O.cutscene.blocking && i > 40) break;
			}
			return { before, after: O.items.fieldObjs.filter(f => f.kind === 'rock').length, rock1: E.getFlag('FLAG_HIDE_RUSTURF_TUNNEL_ROCK_1'),
				hm: O.Bag.count('hmstrength') || O.Bag.count('hm04'), got: E.getFlag('FLAG_RECEIVED_HM_STRENGTH'), opened: E.getFlag('FLAG_RUSTURF_TUNNEL_OPENED'), wild: !!O.battle.active };
		});
		A(r.rock1, '7. the smashed rock\'s hide flag is set (removeobject)', JSON.stringify(r));
		A(r.got && r.hm > 0, '7. the reunion scene runs and gives HM STRENGTH', JSON.stringify(r));
		A(!r.wild, '7. ...and no wild encounter interrupts it', JSON.stringify(r));
		await p.close();
		// the smashed rock stays smashed on the next visit
		const q = await open('RusturfTunnel', 24, 6, { flags: { FLAG_HIDE_RUSTURF_TUNNEL_ROCK_1: true, FLAG_RUSTURF_TUNNEL_OPENED: true } });
		A(!(await q.evaluate(() => window.__ow.items.fieldObjs.some(f => f.kind === 'rock' && f.tx === 24 && f.ty === 5))), '7. a flagged rock stays smashed after a reload');
		await q.close();
	}
	// ===== 8. the contest MC's text stays inside its box =====
	{
		const p = await open('LilycoveCity_ContestLobby', 14, 5);
		const r = await p.evaluate(async () => {
			const calls = [];
			const orig = CanvasRenderingContext2D.prototype.fillText;
			CanvasRenderingContext2D.prototype.fillText = function (s, x, y, maxW) {
				calls.push({ s: String(s), x, w: this.measureText(String(s)).width, maxW: maxW ?? null, px: parseFloat(this.font) });
				return orig.apply(this, arguments);
			};
			const C = await import('./contest_ui.js');
			let err = null; C.contestMenu.fast = true; C.runContest(window.__ow.party[0], 3, 0).catch(e => { err = String(e && e.stack || e).slice(0, 300); });
			for (let i = 0; i < 100 && !/Hello/.test(C.contestView().text || ''); i++) await new Promise(r => setTimeout(r, 50));
			calls.length = 0;
			await new Promise(r => setTimeout(r, 300));   // a few frames draw it
			CanvasRenderingContext2D.prototype.fillText = orig;
			const line = calls.find(c => /Hello/.test(c.s));
			if (!line) return { none: true, text: C.contestView().text, err, phase: C.contestView().phase };
			const k = line.px / 11, drawn = line.maxW != null ? Math.min(line.w, line.maxW) : line.w;
			return { s: line.s, over: Math.round(line.x + drawn - (line.x + 132 * k)), maxW: line.maxW };
		});
		A(!r.none && r.over <= 1, '8. "MC: Hello! We\'re just getting started" stays left of the contestant panels', JSON.stringify(r));
		await p.close();
	}
	A(errors.length === 0, 'no page errors', JSON.stringify(errors.slice(0, 3)));
} catch (e) {
	A(false, 'harness crashed: ' + e.message, String(e.stack).split(String.fromCharCode(10)).slice(1, 3).join(' <- '));
} finally {
	if (browser) await browser.close().catch(() => {});
	server.close();
}
console.log(`
${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
