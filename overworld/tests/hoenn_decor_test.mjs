// hoenn_decor_test.mjs — HOENN's 120 decorations (ow_decor.js, hoenn_decor.js): bought, given, put out and put away.
//
// 2026-12-28: every clerk who sells decorations said nothing and the gifts went nowhere; a base had eight pictures drawn
// in code. Now they are owned, stamped into the room's map, and kept.
//   the rules in node: what fits where, for every one of the 120
//   in a base: placed by keys, by tap, walked on, put away; a reload and a new room lose nothing
//   the bedroom's rug, the shops, the gifts
//   OLD=1 serves the changed files as they are on origin/main: it must then fail
//   node overworld/tests/hoenn_decor_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9978, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OLD = !!process.env.OLD;
const CHANGED = new Set(['engine.js', 'ow_places.js', 'ow_venues.js', 'ow_frontier_town.js', 'sinnoh_mapfix.js', 'events.js', 'main.js', 'ow_cutscenes.js', 'ow_features.js', 'ow_fieldmoves.js', 'ow_input.js', 'ow_loop.js', 'ow_menukeys.js', 'ow_menus.js', 'ow_render.js', 'ow_story.js', 'ow_transitions.js', 'hoenn_lost_data.json', 'sinnoh_lost_data.json', 'hoenn_decor.json'].map(f => 'overworld/' + f));
const atMain = f => { try { return execFileSync('git', ['show', 'origin/main:' + f], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }

// ===== the list, in node =====
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld', f), 'utf8'));
const ROWS = J('hoenn_decor.json'), IDS = ROWS.map(r => r.id), sprite = r => r.on === 'sprite';
{
	A(ROWS.length === 120 && new Set(IDS).size === 120, 'all 120 decorations, each once', ROWS.length);
	A(IDS.every(id => id.length <= 16), 'every id fits what the server keeps of one (16 letters)');
	const src = f => fs.readFileSync(path.join(ROOT, 'overworld', f), 'utf8'), from = new Map(), put = (id, where) => from.set(id, [...(from.get(id) || []), where]), low = d => d.replace(/^DECOR_/, '').toLowerCase();
	for (const f of ['hoenn_lost_data.json', 'sinnoh_lost_data.json']) for (const [stem, labs] of Object.entries(J(f).patches)) for (const ops of Object.values(labs)) for (const o of ops) {
		if (o.op === 'decormart') o.items.forEach(d => put(low(d), stem)); else if (o.op === 'givedecor' && /^DECOR_/.test(o.decor)) put(low(o.decor), stem);
		else if (o.op === 'setvar' && /^DECOR_/.test(o.value)) put(low(o.value), stem);   // (the glass worker's: a var he then gives)
	}
	for (const m of src('ow_frontier_town.js').matchAll(/doll\('(\w+)'\)|'DECOR_(KISS_\w+)'/g)) put(low(m[1] ? m[1] + '_doll' : m[2]), 'Battle Points');
	// the ones Emerald gives by hand (each is taken in the game below)
	for (const [id, f] of [['red_tent', 'ow_venues.js'], ['blue_tent', 'ow_venues.js'], ['glass_ornament', 'ow_places.js']]) if (src(f).includes(`'${id}'`)) put(id, f);
	for (const id of ['seedot', 'regirock', 'regice', 'registeel']) if (/CAUGHT_DOLLS = \[[^\]]*\]/.exec(src('ow_decor.js'))?.[0].includes(`'${id}'`)) put(id + '_doll', 'ow_decor.js');
	A(IDS.every(id => from.has(id)), 'every one of them can be had somewhere', IDS.filter(id => !from.has(id)));
	A([...from.keys()].every(id => IDS.includes(id)), 'and nobody sells or gives one that is not in the list', [...from.keys()].filter(id => !IDS.includes(id)));
}

// ===== in the game =====
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const STATE = { username: 'smoke', friendCode: 'SMOKEE', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const mon = (speciesId, level = 60) => ({ speciesId, name: speciesId.toUpperCase(), level, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 400, atk: 300, def: 300, spa: 300, spd: 300, spe: 300 }, maxHP: 400, curHP: 400, exp: 0, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's608.png', num: 19 });
const SPOT = 'Route111:27,27', FRIEND = [{ id: 'heavy_desk', x: 2, y: 3 }, { id: 'pichu_doll', x: 3, y: 2 }, { id: 'plant', x: 5, y: 5 }];
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let body = ''; for await (const c of req) body += c; let q = {}; try { q = JSON.parse(body); } catch { }
		if (q.action === 'base-get') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ base: { spot: SPOT, deco: FRIEND } })); return; }
		res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
	if (OLD && CHANGED.has(u.slice(1))) { const was = atMain(u.slice(1)); res.writeHead(was ? 200 : 404, { 'content-type': MIME[path.extname(u)] }); res.end(was || 'nf'); return; }
	const f = u === '/' ? '/index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--mute-audio'] });
	const open = async (map, party, { flags = {}, vars = {}, bag = {}, money = 0, coins = 0, badges = [] } = {}) => {
		const page = await (await browser.createBrowserContext()).newPage(); page.errors = [];
		await page.setViewport({ width: 960, height: 640 });
		page.on('pageerror', e => page.errors.push(e.message));
		await page.evaluateOnNewDocument((st, party, flags, vars, badges) => {
			if (localStorage.getItem('magepunk_mp_token_v1')) return;
			localStorage.setItem('magepunk_mp_token_v1', 'smoke-token'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
			localStorage.setItem('magepunk_party_v1', JSON.stringify(party)); localStorage.setItem('magepunk_region', 'hoenn'); localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant', battleAnim: 'off' }));
			localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true, ...flags }, vars: vars }));
				if (badges.length) localStorage.setItem('magepunk_badges_v1', JSON.stringify({ badges: { HOENN: Object.fromEntries(badges.map(b => [b, true])) }, champion: {} }));
		}, STATE, party, flags, vars, badges);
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
	/** `start` something, answer its menus with `pick`, win its battles; what was seen on the way. */
	const play = async (page, start, { pick = [], steps = 90, shot = null } = {}) => {
		const seen = { menus: [], battles: [], slots: 0, says: [] }; let idle = 0;
		await start();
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
	const settle = page => play(page, async () => { });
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
	const count = page => page.evaluate(async () => (await import('/overworld/events.js')).getVar('VAR_ICE_STEP_COUNT'));

	const key = async (page, ...ks) => { for (const k of ks) { await page.keyboard.press(k); await sleep(110); } };
	/** What is up: the decoration menu, the room's list, and what the save holds */
	const deco = page => page.evaluate(() => {
		const ow = window.__ow, m = ow.decoMenu, raw = k => JSON.parse(localStorage.getItem(k) || 'null');
		return { open: m.open, mode: m.mode, idx: m.idx, flash: m.flash, ghost: m.ghost && { ...m.ghost }, script: m.fromScript, base: raw('magepunk_base_v1')?.deco || [], store: raw('magepunk_decor_v1'), at: [ow.player.tx, ow.player.ty], money: raw('magepunk_bag_v1')?.money };
	});
	const stand = (page, x, y, facing) => page.evaluate((x, y, f) => { const p = window.__ow.player; p.tx = x; p.ty = y; p.px = x * 16; p.py = y * 16; p.moving = false; p.facing = f; p.updateElevation?.(); }, x, y, facing);
	const give = (page, ids) => page.evaluate(ids => ids.map(i => window.__ow.HoennDecor.addDecor(i)), ids);
	/** A game with a base of its own, standing in it. deco = what is already in it */
	const inBase = async (own, list = [], behavior = 0x90, spot = SPOT) => {
		const page = await open('Route111', [mon('treecko', 40)]);
		await give(page, own);
		await page.evaluate((spot, behavior, deco) => localStorage.setItem('magepunk_base_v1', JSON.stringify({ spot, behavior, deco })), spot, behavior, list);
		await page.evaluate(async (spot, behavior) => { await (await import('/overworld/ow_features.js')).enterBase(spot, behavior, null); }, spot, behavior);
		await sleep(1500); return page;
	};
	// ===== a base: placed, walked on, put away, never lost =====
	const pack = (page, ids) => page.evaluate(async ids => {
		const ow = window.__ow, w = ow.world, H = ow.HoennDecor, D = await import('/overworld/ow_decor.js'), S = (await import('/overworld/ow_state.js')).S, l = w.current.layout, got = [];
		const at = (x, y) => x >= 0 && y >= 0 && x < l.width && y < l.height, room = { behavior: (x, y) => (at(x, y) ? w.behaviorAt(x, y) : null), tile: id => w.tileAttr(id), open: (x, y) => w.isPassable(x, y), warp: (x, y) => !!w.warpAt(x, y) };
		for (const id of ids) {
			let d = null;
			for (let y = 0; y < l.height && !d; y++) for (let x = 0; x < l.width && !d; x++) if (!H.decorFits(id, x, y, room, S.baseCtx.deco, { player: { x: ow.player.tx, y: ow.player.ty } })) d = { id, x, y };
			if (d) { S.baseCtx.deco = [...S.baseCtx.deco, d]; const b = JSON.parse(localStorage.getItem('magepunk_base_v1')); b.deco = S.baseCtx.deco; localStorage.setItem('magepunk_base_v1', JSON.stringify(b)); D.stampDecor(); }
			got.push(d ? [id, d.x, d.y] : [id, null]);
		}
		return got;
	}, ids);
	const menuRows = page => page.evaluate(() => (window.__ow.menuUi || []).filter(b => /^deco:\d+$/.test(b.id)).map(b => [b.label, b.right || '']));
	const tap = async (page, id) => {
		const p = await page.evaluate(id => { const b = (window.__ow.menuUi || []).find(b => b.id === id), c = document.getElementById('screen'), r = c.getBoundingClientRect(); return b && [r.left + (b.x + b.w / 2) * r.width / c.width, r.top + (b.y + b.h / 2) * r.height / c.height]; }, id);
		if (!p) return false; await page.touchscreen.tap(p[0], p[1]); await sleep(250); return true;
	};
	/** Down to the row whose label starts so, and Z */
	const choose = async (page, label) => {
		for (let i = 0; i < 140; i++) {
			const on = await page.evaluate(() => (window.__ow.menuUi || []).find(b => b.id === 'deco:' + window.__ow.decoMenu.idx)?.label || '');
			if (on.startsWith(label)) { await page.keyboard.press('KeyZ'); await sleep(160); return true; }
			await page.keyboard.press('ArrowDown'); await sleep(70);
		}
		throw new Error('no row ' + label);
	};
	const mapNow = page => page.evaluate(() => window.__ow.world.current.layout.map.map(r => r.join(',')).join('|'));
	const says = async page => (await look(page)).says;
	const readOut = async page => { const said = []; for (let i = 0; i < 40; i++) { const v = await look(page); if (!v.says) break; if (said.at(-1) !== v.says) said.push(v.says); await page.keyboard.press('KeyZ'); await sleep(130); } return said.join(' | '); };

	// ===== what a player saw before: a black room, and a clerk with nothing to sell (no helper of the new code used) =====
	let there = true;
	{
		const page = await open('Route111', [mon('treecko', 40)]);
		await page.evaluate(async spot => { await (await import('/overworld/ow_features.js')).enterBase(spot, 0x90, 'ash'); }, SPOT); await sleep(1500);
		const dark = await page.evaluate(() => { const sc = document.getElementById('screen'), t = document.createElement('canvas'); t.width = sc.width; t.height = sc.height; const g = t.getContext('2d'); g.drawImage(sc, 0, 0); const z = g.getImageData(0, 0, t.width, t.height).data; let n = 0; for (let i = 0; i < z.length; i += 4) if (z[i] + z[i + 1] + z[i + 2] < 30) n++; return n * 4 / z.length; });
		A(dark < 0.35, 'a SECRET BASE is a room you can see', dark);
		there = await page.evaluate(() => !!window.__ow.HoennDecor); await page.close();
		const shop = await open('FortreeCity_DecorationShop', [mon('treecko', 40)], { money: 5000 });
		await stand(shop, 1, 3, 'up'); await key(shop, 'KeyZ'); let up = false;
		for (let i = 0; i < 20 && !up; i++) { await sleep(150); up = await shop.evaluate(() => (window.__ow.menuUi || []).some(b => /SMALL DESK/.test(b.label || ''))); if (!up && (await look(shop)).says) await key(shop, 'KeyZ'); }
		A(up, 'the clerk in FORTREE shows what he sells'); await shop.close();
	}
	if (!there) { console.log(`${pass} passed, ${fail + 1} failed (no decorations in this build)`); await browser.close(); process.exit(1); }

	// ===== a base by keys: placed, walked into, a doll on the desk, put away =====
	{
		const page = await inBase(['heavy_desk', 'pichu_doll', 'pika_cushion', 'ball_poster']);
		const bare = await mapNow(page);
		await stand(page, 1, 3, 'up'); await key(page, 'KeyZ');
		A((await deco(page)).open, 'Z at the PC of your own base opens DECORATE');
		const free = (await menuRows(page)).map(r => r[0]);
		A(['POTTED PLANT', 'BANNER'].every(n => free.includes(n)), 'the eight free ones are still there', free);
		await choose(page, 'DESKS'); await choose(page, 'HEAVY DESK');
		let d = await deco(page);
		A(d.mode === 'place' && d.ghost?.id === 'heavy_desk', 'a desk is carried about before it is put down', d);
		await key(page, 'KeyZ'); d = await deco(page);
		const desk = d.base[0];
		A(d.base.length === 1 && desk.id === 'heavy_desk' && /in place/.test(d.flash), 'and Z puts it there, in the save', d);
		A(/\b0 left/.test(JSON.stringify(await menuRows(page))), 'the list then says 0 left', await menuRows(page));
		await key(page, 'KeyZ'); A(/out already/.test((await deco(page)).flash), 'one desk owned cannot stand twice', (await deco(page)).flash);
		await key(page, 'KeyX'); await choose(page, 'DOLLS'); await choose(page, 'PICHU DOLL'); await key(page, 'KeyZ');
		await key(page, 'KeyX'); await choose(page, 'CUSHIONS'); await choose(page, 'PIKA CUSHION'); await key(page, 'KeyZ'); d = await deco(page);
		const [, doll, pillow] = d.base, onDesk = o => o && o.x >= desk.x && o.x < desk.x + 3 && o.y <= desk.y && o.y > desk.y - 2;
		A(onDesk(doll) && onDesk(pillow), 'a doll and a cushion go on the desk', d.base);
		A(doll && pillow && (doll.x !== pillow.x || doll.y !== pillow.y), 'never both on one spot', d.base);
		await key(page, 'KeyX'); await choose(page, 'POSTERS'); await choose(page, 'BALL POSTER'); await key(page, 'KeyZ', 'KeyX', 'KeyX'); d = await deco(page);
		A(d.base.length === 4 && !d.open, 'a poster goes on the wall, and X leaves', d);
		await stand(page, desk.x, desk.y + 1, 'up'); await shoot(page, 'desk');
		A((await walk(page, ['up'])).took === 0, 'nobody walks through a desk');
		const full = await mapNow(page);
		A(full !== bare, 'the desk is in the room\'s own map');
		// a reload is still your base, and nothing moved
		await sleep(2500); await page.goto(`http://localhost:${PORT}/overworld/index.html`, { waitUntil: 'domcontentloaded' }); await waitFor(() => page.evaluate(() => !!window.__ow?.world?.current && !!window.__ow.battle?.data), 60000); await sleep(2000);
		A((await look(page)).map.startsWith('MAP_SECRET_BASE') && await mapNow(page) === full, 'a reload in the base finds every decoration in its place', (await look(page)).map);
		await stand(page, desk.x, desk.y + 1, 'up'); await key(page, 'KeyZ');
		A(/HEAVY DESK away, and what\s+stands on it/.test(await says(page)), 'Z on the desk asks to put it away with what stands on it', await says(page));
		await readOut(page); await sleep(200); d = await deco(page);
		A(d.base.length === 1 && d.base[0].id === 'ball_poster' && d.store.own.heavy_desk === 1 && d.store.own.pichu_doll === 1, 'yes: desk, doll and cushion are back with your things', d);
		await stand(page, 1, 3, 'up'); await key(page, 'KeyZ'); await choose(page, 'Put everything away');
		A((await deco(page)).base.length === 1, 'putting everything away asks once more first'); await key(page, 'KeyZ'); await key(page, 'KeyX');
		A((await deco(page)).base.length === 0 && await mapNow(page) === bare, 'and then the room is exactly as it was', (await deco(page)).base);
		await done(page, 'in a base by keys');
	}

	// ===== the same by touch =====
	{
		const page = await inBase(['small_desk']);
		await stand(page, 1, 3, 'up'); await key(page, 'KeyZ');
		const at = (await menuRows(page)).findIndex(r => r[0].startsWith('DESKS'));
		await tap(page, 'deco:' + at); await tap(page, 'deco:0'); const a = (await deco(page)).ghost;
		await tap(page, 'deco:right'); await tap(page, 'deco:down'); const b = (await deco(page)).ghost;
		A(a && b && b.x === a.x + 1 && b.y === a.y + 1, 'the place bar\'s arrows move it by touch', { a, b });
		await tap(page, 'deco:put'); const d = await deco(page);
		A(d.base.length === 1 && d.base[0].x === b?.x && d.base[0].y === b?.y, 'and PUT HERE puts it there', d);
		await done(page, 'in a base by touch');
	}

	// ===== underfoot =====
	{
		const list = [{ id: 'slide', x: 10, y: 5 }, { id: 'jump_mat', x: 2, y: 3 }, { id: 'red_balloon', x: 3, y: 3 }, { id: 'spin_mat', x: 4, y: 3 }, { id: 'c_low_note_mat', x: 5, y: 3 }, { id: 'glitter_mat', x: 2, y: 5 }, { id: 'sand_ornament', x: 4, y: 5 }];
		const page = await inBase(list.map(d => d.id), list);
		A((await deco(page)).base.length === list.length, 'all of these fit in the red cave', (await deco(page)).base);
		await stand(page, 2, 4, 'up');
		const up = await walk(page, ['up']); await sleep(700);
		A((await deco(page)).at + '' === '2,3', 'a JUMP MAT hops you up and down on the spot', up);
		const [b0] = await tiles(page, [[3, 3]]); await walk(page, ['right']); await sleep(500); const [b1] = await tiles(page, [[3, 3]]);
		A(b0 === 0x338 && b1 === 0x33B, 'a balloon pops underfoot', [b0, b1]);
		await walk(page, ['right']); await sleep(700); A((await deco(page)).at + '' === '4,3', 'a SPIN MAT turns you round where you stand', (await deco(page)).at);
		await walk(page, ['right']); await shoot(page, 'steps');
		await stand(page, 4, 6, 'up'); await key(page, 'KeyZ'); await sleep(200); const heap = await tiles(page, [[4, 4], [4, 5]]);
		A(heap[0] === 0x284 && heap[1] === 0x28C, 'a SAND ORNAMENT falls to a heap at a touch', heap.map(t => t.toString(16)));
		// up the steps, down the slide
		const G = await page.evaluate(() => { const w = window.__ow.world, o = []; for (let y = 1; y < 7; y++) for (let x = 9; x < 14; x++) o.push([x, y, w.behaviorAt(x, y), w.current.layout.map[y][x] >> 12]); return o; });
		await stand(page, 10, 2, 'down'); await shoot(page, 'slide');
		const slide = G.find(g => g[2] === 0x47);
		A(slide, 'the slide has its slope', G.map(g => g.map(n => n.toString(16)).join(':')).join(' '));
		if (slide) {
			await page.evaluate(([x, y]) => { const p = window.__ow.player; p.tx = x; p.ty = y - 1; p.px = x * 16; p.py = (y - 1) * 16; p.elev = 4; p.facing = 'down'; }, slide);
			const w = await walk(page, ['down']); await sleep(900); const end = await deco(page);
			A(end.at[0] === slide[0] && end.at[1] > slide[1], 'one step onto it and you slide to the bottom', { w, end: end.at, slide });
		}
		await done(page, 'on mats and toys');
	}

	// ===== all six kinds of base, and all 120 =====
	{
		const page = await inBase([]);
		const rooms = await page.evaluate(async () => {
			const ow = window.__ow, w = ow.world, H = ow.HoennDecor, S = (await import('/overworld/ow_state.js')).S, D = await import('/overworld/ow_decor.js'), out = [];
			const fits = (id, placed = []) => { const l = w.current.layout, at = (x, y) => x >= 0 && y >= 0 && x < l.width && y < l.height, room = { behavior: (x, y) => (at(x, y) ? w.behaviorAt(x, y) : null), tile: t => w.tileAttr(t), open: (x, y) => w.isPassable(x, y), warp: (x, y) => !!w.warpAt(x, y) }; let n = 0, first = null; for (let y = 0; y < l.height; y++) for (let x = 0; x < l.width; x++) if (!H.decorFits(id, x, y, room, placed, {})) { n++; first ||= { id, x, y }; } return { n, first }; };
			for (const kind of ['RED_CAVE', 'BROWN_CAVE', 'BLUE_CAVE', 'YELLOW_CAVE', 'TREE', 'SHRUB']) for (let n = 1; n < 5; n++) {
				S.baseCtx = { mine: true, owner: null, deco: [], spot: 'x' };
				await ow.warpTo(`MAP_SECRET_BASE_${kind}${n}`, '0'); await new Promise(r => setTimeout(r, 500));
				const c = document.createElement('canvas'), l = w.current.layout; c.width = l.width * 16; c.height = l.height * 16; const g = c.getContext('2d', { willReadFrequently: true });
				w.draw ? w.draw(g, 0, 0, c.width, c.height) : null;
				const sc = document.getElementById('screen'), t = document.createElement('canvas'); t.width = sc.width; t.height = sc.height; const tg = t.getContext('2d'); tg.drawImage(sc, 0, 0);
				const z = tg.getImageData(sc.width * 0.4 | 0, sc.height * 0.3 | 0, sc.width * 0.2 | 0, sc.height * 0.3 | 0).data; let dark = 0; const hues = new Set(); for (let i = 0; i < z.length; i += 4) { if (z[i] + z[i + 1] + z[i + 2] < 30) dark++; hues.add((z[i] >> 3) + ',' + (z[i + 1] >> 3) + ',' + (z[i + 2] >> 3)); }
				const r = { room: kind + n, map: w.current.map.id, dark: dark / (z.length / 4), hues: hues.size, none: [] };
				for (const d of H.decorRows()) if (d.on !== 'sprite' && !fits(d.id).n) r.none.push(d.id);
				const mat = fits('surf_mat').first || fits('heavy_desk').first;
				if (mat) { S.baseCtx.deco = [mat]; D.stampDecor(); for (const d of H.decorRows()) if (d.on === 'sprite' && !fits(d.id, [mat]).n) r.none.push(d.id); S.baseCtx.deco = []; D.stampDecor(); }
				out.push(r);
			}
			return out;
		});
		A(rooms.length === 24 && rooms.every(r => r.map.endsWith(r.room)), 'all 24 base rooms open', rooms.map(r => r.map));
		A(rooms.every(r => r.dark < 0.35 && r.hues > 6), 'and every one is drawn (they were black)', rooms.map(r => [r.room, +r.dark.toFixed(2), r.hues].join(' ')));
		A(IDS.every(id => rooms.some(r => !r.none.includes(id))), 'each of the 120 fits in some base', IDS.filter(id => rooms.every(r => r.none.includes(id))));
		const stuck = rooms.filter(r => r.none.length); console.log('      rooms where some do not fit: ' + stuck.map(r => r.room + ' (' + r.none.length + ')').join(', '));
		await done(page, 'in the 24 rooms');
	}

	// ===== a friend's base: seen, not touched =====
	{
		const page = await open('Route111', [mon('treecko', 40)]);
		await page.evaluate(async spot => { await (await import('/overworld/ow_features.js')).enterBase(spot, 0x90, 'ash'); }, SPOT); await sleep(1500);
		const [t] = await tiles(page, [[2, 3]]); await stand(page, 3, 4, 'up'); await shoot(page, 'friend');
		A(t >= 512, 'a friend\'s desk stands in their base', t);
		A(!/_/.test(await page.evaluate(() => [...document.body.children].map(e => e.textContent).find(t => /^SECRET BASE.RED/.test(t)) || '_')), 'the sign that slides in names the room without an underscore');
		await key(page, 'KeyZ'); const s1 = await says(page); await readOut(page); await stand(page, 1, 3, 'up'); await key(page, 'KeyZ');
		A(/lovely/i.test(s1) && !/away/.test(s1) && !(await deco(page)).open, 'you may look at it, not put it away or add to it', s1);
		await done(page, 'in a friend\'s base');
	}

	// ===== the bedrooms: dolls and cushions on the rug =====
	for (const [map, region] of [['LittlerootTown_BrendansHouse_2F', 'hoenn'], ['Hoenn2_LittlerootTown_BrendansHouse_2F', 'hoenn2'], ['SinnohTwinleafTown_MainHouse_2F', 'sinnoh']]) {
		const page = await open(map, [mon('treecko', 40)], { vars: { VAR_SINNOH_STORY: 5 } });
		await give(page, ['snorlax_doll', 'pikachu_doll', 'heavy_desk']);
		await stand(page, 0, 2, 'up'); await key(page, 'KeyZ'); for (let i = 0; i < 12 && !(await deco(page)).open; i++) { await sleep(200); if ((await look(page)).says) await key(page, 'KeyZ'); }
		const rows = (await menuRows(page)).map(r => r[0]).join();
		A(/DOLLS/.test(rows) && !/DESKS|POTTED/.test(rows), `${region}: the bedroom PC puts out dolls, not desks`, rows);
		await choose(page, 'DOLLS'); await choose(page, 'SNORLAX DOLL'); await key(page, 'KeyZ'); await key(page, 'KeyX', 'KeyX', 'KeyX'); await sleep(500);
		const d = await deco(page), it = d.store?.rooms?.[region]?.[0];
		A(it?.id === 'snorlax_doll' && !d.open && !(await look(page)).by, `${region}: a big doll sits on the rug, and you walk on`, d);
		if (it) { await stand(page, it.x, it.y + 1, 'up'); await shoot(page, region); A((await walk(page, ['up'])).took === 0, `${region}: it is in the way`); await key(page, 'KeyZ'); A(/SNORLAX DOLL away/.test(await says(page)), `${region}: and Z puts it away`, await says(page)); await readOut(page); await sleep(200); A((await deco(page)).store.rooms[region].length === 0 && (await deco(page)).store.own.snorlax_doll === 1, `${region}: it is yours still`); }
		await done(page, `in the ${region} bedroom`);
	}

	// ===== the shops =====
	const SHOPS = [['FortreeCity_DecorationShop', 1, 3, 'up', 8, 'SMALL DESK'], ['FortreeCity_DecorationShop', 6, 3, 'up', 8], ['SlateportCity', 7, 38, 'left', 14], ['SlateportCity', 5, 52, 'up', 3], ['LilycoveCity_DepartmentStore_5F', 7, 3, 'up', 12], ['LilycoveCity_DepartmentStore_5F', 9, 3, 'up', 9], ['LilycoveCity_DepartmentStore_5F', 14, 6, 'left', 9, null, 'right'], ['LilycoveCity_DepartmentStore_5F', 17, 5, 'down', 10],
		['Route104_PrettyPetalFlowerShop', 1, 3, 'left', 6], ['Hoenn2_FortreeCity_DecorationShop', 1, 3, 'up', 8], ['SinnohVeilstoneCity_DepartmentStore_4F', 3, 5, 'up', 12], ['SinnohVeilstoneCity_DepartmentStore_4F', 6, 5, 'up', 9], ['SinnohVeilstoneCity_DepartmentStore_4F', 12, 7, 'up', 9]];
	for (const [map, x, y, f, n, buy, f2] of SHOPS) {
		const page = await open(map, [mon('treecko', 40)], { money: 5000, flags: { FLAG_RECEIVED_SECRET_POWER: true, FLAG_MET_PRETTY_PETAL_SHOP_OWNER: true }, badges: ['stone', 'knuckle', 'dynamo'] });
		await stand(page, x, y, f2 || f); await key(page, 'KeyZ');
		for (let i = 0; i < 20 && !(await deco(page)).open; i++) { await sleep(150); if ((await look(page)).says) await key(page, 'KeyZ'); }
		const v = await page.evaluate(() => ({ open: window.__ow.decoMenu.open, mode: window.__ow.decoMenu.mode, n: window.__ow.decoMenu.items.length }));
		A(v.open && v.mode === 'shop' && v.n === n, `${map} ${x},${y}: ${n} on the counter`, { v, look: await look(page) });
		if (buy && v.open) {
			await shoot(page, 'shop'); await key(page, 'KeyZ'); A(!(await deco(page)).store?.own?.small_desk, 'one press asks'); await key(page, 'KeyZ');
			let d = await deco(page); A(d.store?.own?.small_desk === 1 && (await look(page)).purse.money === 2000, 'the second buys: $3000 paid', { own: d.store, purse: (await look(page)).purse });
			await key(page, 'KeyZ', 'KeyZ'); d = await deco(page); A(d.store.own.small_desk === 1 && (await look(page)).purse.money === 2000 && /money/.test(d.flash), 'and not without the money', d);
		}
		await key(page, 'KeyX'); await sleep(300); await readOut(page); await sleep(300);
		A(!(await deco(page)).open && !(await look(page)).by, `${map}: and he lets you go`, await look(page));
		await done(page, `in ${map}`);
	}

	// ===== the ones that are given =====
	{
		const page = await open('SlateportCity', [mon('treecko', 40)], { flags: { FLAG_RECEIVED_DOLL_LANETTE: true } });
		const own = id => page.evaluate(id => window.__ow.HoennDecor.decorOwned(id), id);
		A(await own('lotad_doll') === 1 && await own('wailmer_doll') === 0, 'a save that LANETTE gave her doll to has it; nobody else does', [await own('lotad_doll'), await own('wailmer_doll')]);
		const act = (file, fn) => page.evaluate(async (file, fn) => { (await import('/overworld/' + file))[fn](); }, file, fn);
		// the glassblower: the finest he can blow for your ash, once each
		await page.evaluate(async () => { const P = await import('/overworld/ow_places.js'); P.saveMiscEvents({ ...P.miscEvents(), ash: 14100 }); window.__ow.Bag.addItem('sootsack', 1);
			await window.__ow.moveToMap('Route113_GlassWorkshop', 2, 4); window.__ow.player.setTile(2, 4); window.__ow.player.facing = 'up'; }); await sleep(900);
		const listed = () => page.evaluate(async () => (await import('/overworld/choice.js')).choiceMenu.open), g = [];
		for (const down of [6, 5]) {   // the desk, then the chair, from his list
			const said = []; for (let i = 0; i < 40 && !await listed(); i++) { await key(page, 'KeyZ'); await sleep(80); }
			for (let i = 0; i < down; i++) await key(page, 'ArrowDown');
			await key(page, 'KeyZ'); await sleep(250);
			for (let i = 0; i < 60 && (await look(page)).by; i++) { said.push(await says(page)); await key(page, 'KeyZ'); await sleep(80); }
			g.push([...new Set(said)].join(' | '));
		}
		const [g1, g2] = g;
		A(await own('pretty_desk') === 1 && await own('pretty_chair') === 1, 'the glassblower makes the PRETTY DESK and the PRETTY CHAIR', { g1, g2 });
		A(await page.evaluate(async () => (await import('/overworld/ow_places.js')).miscEvents().ash) === 100, 'for 8000 and 6000 ash');
		// the TRICK MASTER: one tent, your choice, asked once
		await page.evaluate(() => localStorage.setItem('magepunk_trickhouse_v1', JSON.stringify({ stage: 8, scroll: false })));
		await act('ow_venues.js', 'trickMasterTalk'); for (let i = 0; i < 12 && !/Which color/.test(await says(page)); i++) await key(page, 'KeyZ');
		for (let i = 0; i < 6 && await page.evaluate(() => { const d = window.__ow.dialog; return d.pages && d.idx < d.pages.length - 1; }); i++) await key(page, 'KeyZ');
		await key(page, 'KeyX'); await sleep(200); const t1 = await readOut(page); await act('ow_venues.js', 'trickMasterTalk'); const t2 = await readOut(page);
		A(await own('blue_tent') === 1 && await own('red_tent') === 0 && /BLUE TENT/.test(t1), 'after the eighth puzzle the TRICK MASTER gives the tent you ask for', { t1, red: await own('red_tent') });
		A(!/TENT/.test(t2), 'and only the one', t2);
		// the museum
		await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('magepunk_contest_v1') || '{}'); c.paintings = {}; for (const k of ['cool', 'beauty', 'cute', 'smart']) c.paintings[k] = { species: 'treecko', name: 'A' }; localStorage.setItem('magepunk_contest_v1', JSON.stringify(c)); });
		await act('ow_places.js', 'museumCuratorTalk'); await readOut(page); const four = await own('glass_ornament');
		await page.evaluate(() => { const c = JSON.parse(localStorage.getItem('magepunk_contest_v1')); c.paintings.tough = { species: 'treecko', name: 'A' }; localStorage.setItem('magepunk_contest_v1', JSON.stringify(c)); });
		await act('ow_places.js', 'museumCuratorTalk'); const c1 = await readOut(page); await act('ow_places.js', 'museumCuratorTalk'); await readOut(page);
		A(four === 0 && await own('glass_ornament') === 1 && /GLASS ORNAMENT/.test(c1), 'five portraits in the museum: the GLASS ORNAMENT, once', c1);
		// the dolls of those you have caught
		const shelf = () => page.evaluate(async () => { const D = await import('/overworld/ow_decor.js'); D.openDecorShop(['DECOR_PICHU_DOLL']); const l = [...D.decoMenu.items]; D.decoMenu.open = false; D.decoMenu.fromScript = false; return l; });
		const s0 = await shelf(); await page.evaluate(async () => { const X = await import('/overworld/pokedex.js'); X.markCaught('seedot'); X.markCaught('regice'); }); const s1 = await shelf();
		A(s0.length === 1 && s1.join() === 'pichu_doll,seedot_doll,regice_doll', 'the department store sells SEEDOT\'s and the REGIS\' dolls to whoever caught them', { s0, s1 });
		await done(page, 'with the gifts');
	}
	// LANETTE and the woman in SOOTOPOLIS, by their own scripts
	for (const [map, label, id] of [['Route114_LanettesHouse', 'Route114_LanettesHouse_EventScript_Lanette', 'lotad_doll'], ['SootopolisCity_House6', 'SootopolisCity_House6_EventScript_Woman', 'wailmer_doll']]) {
		const page = await open(map, [mon('treecko', 40)]);
		const r = await play(page, () => page.evaluate(l => { window.__ow.runScriptLabel(l, null); }, label), { pick: [0, 0, 0] });
		A(await page.evaluate(id => window.__ow.HoennDecor.decorOwned(id), id) === 1, `${map} gives the ${id}`, r.says);
		await done(page, `in ${map}`);
	}
	console.log(`${pass} passed, ${fail} failed`);
} finally { await browser?.close(); server.close(); }
process.exit(fail ? 1 : 0);
