// tower_hill_test.mjs — the TRAINER TOWER on SEVEN ISLAND (trainer_tower.js) and the desk of TRAINER HILL (trainer_hill.js),
// played with the keyboard. Until 2026-12-28 every command of the Tower's own was missing: the reception let you walk past,
// no floor had anybody on it and the owner had nothing to give. The Hill's entrance was switched off altogether.
//   OLD=1 serves the overworld's code as it is on origin/main: it must then fail (OLD=<ref> for another commit)
//   node overworld/tests/tower_hill_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9908, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OLD = process.env.OLD === '1' ? 'origin/main' : process.env.OLD;
const swapped = f => OLD && /^overworld\/(\w+\.js|trainer_tower_data\.json)$/.test(f);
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

const quiet = page => page.evaluate(() => { const ow = window.__ow; ow.encounters.roll = () => null; ow.trainers.checkSight = () => false; for (const t of ow.trainers.list) if ('range' in t) t.range = 0; });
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
	}, STATE, [mon('treecko'), mon('mudkip')]);
	const url = '?map=TrainerTower_Lobby&x=9&y=12';
	/** Every battle is won (or lost) at once: the fights themselves are battle.js's. */
	const wrap = () => page.evaluate(() => {
		const W = window.__ow, B = W.battle; if (B.__w) return; B.__w = true; window.__fights = []; window.__say = ''; window.__lose = false; window.__hold = false;
		const st = B.startTrainer.bind(B);
		B.startTrainer = (party, foes, info, end, ...r) => {
			window.__fights.push({ name: info.displayName, double: !!info.double, foes: foes.map(m => [m.speciesId, m.level]), spec: !!B.endSpec });
			if (window.__hold) return st(party, foes, info, end, ...r);
			B.endSpec = null; setTimeout(() => end(window.__lose ? 'defeat' : 'victory'), 30);
		};
	});
	const boot = async u => { const ok = await go(page, u); await wrap(); await quiet(page); return ok; };
	const put = (map, x, y, facing = 'down') => page.evaluate(async (map, x, y, facing) => { const ow = window.__ow, p = ow.player; if (ow.world.current.name !== map) await ow.moveToMap(map, x, y); p.setTile(x, y); p.facing = facing; }, map, x, y, facing).then(() => sleep(700)).then(() => quiet(page));
	const now = () => page.evaluate(async () => {
		const W = window.__ow, C = (await import('/overworld/choice.js')).choiceMenu;
		if (W.dialog.blocking) { const t = (W.dialog.pages || []).flat().join(' '); if (!window.__say.endsWith(t)) window.__say += ' | ' + t; }
		return { map: W.world.current.name, at: [W.player.tx, W.player.ty], talk: W.dialog.blocking, cut: W.cutscene.blocking, choice: C.open ? C.options.map(o => String(o.label ?? o.text ?? o)) : null, idx: C.idx, battle: W.battle.blocking };
	});
	/** Read on, choosing `picks` in turn from the menus (after the last of them: B), until you can walk again. Everything said comes back. */
	const talk = async (picks = [], ms = 40000) => {
		await page.evaluate(() => { window.__say = ''; }); const menus = []; let idle = 0; picks = [...picks];
		for (const t0 = Date.now(); Date.now() - t0 < ms && idle < 5;) {
			const s = await now();
			if (s.battle) break;
			if (s.choice) {
				idle = 0; menus.push(s.choice.join('/')); const want = picks.shift(), i = want == null ? -1 : s.choice.findIndex(o => o.toUpperCase().startsWith(want));
				if (i < 0) await page.keyboard.press('x'); else { for (let k = s.idx; k !== i; k += k < i ? 1 : -1) { await page.keyboard.press(k < i ? 'ArrowDown' : 'ArrowUp'); await sleep(60); } await page.keyboard.press('z'); }
				await sleep(150); continue;
			}
			if (s.talk) { idle = 0; await page.keyboard.press('z'); await sleep(70); continue; }
			idle = s.cut ? 0 : idle + 1; await sleep(120);
		}
		return { ...(await now()), menus, said: await page.evaluate(() => window.__say) };
	};
	/** Hold a key till the game has taken it: you set off, or twenty frames went by. (Timed in ms, a press fell between two frames of a busy machine.) */
	const hold = async k => {
		await page.keyboard.down(k);
		await page.evaluate(() => new Promise(done => { const p = window.__ow.player, x = p.tx, y = p.ty; let n = 0; const f = () => (p.moving || p.tx !== x || p.ty !== y || ++n > 20 ? done() : requestAnimationFrame(f)); requestAnimationFrame(f); }));
		await page.keyboard.up(k);
	};
	const press = async k => { await hold(k); await sleep(500); };
	const tower = () => page.evaluate(() => { const t = window.__ow.tower?.(); return t ? JSON.parse(JSON.stringify(t)) : null; });
	const people = () => page.evaluate(() => window.__ow.npcs.list.filter(n => !n.hidden).map(n => ({ gfx: decodeURI(n.img?.src || '').split('/').pop().replace(/\W.*/, ''), at: [n.tx, n.ty] })));
	const fights = () => page.evaluate(() => window.__fights.splice(0));

	A(await boot(url), 'the game boots');
	// ===== 1. the reception =====
	await put('TrainerTower_Lobby', 9, 8, 'up'); await press('ArrowUp'); let s = await talk(['NO']);
	A(/YES\/NO\/INFO/i.test(s.menus[0] || ''), 'TRAINER TOWER: the reception stops you and asks', s);
	A(s.at[1] === 8 && !(await tower())?.run, '...and turning it down sends you back a step', s);
	await put('TrainerTower_Lobby', 8, 11, 'up'); await page.keyboard.press('z'); await sleep(200); s = await talk();
	A(/SINGLE: --.*DOUBLE: --.*KNOCKOUT: --.*MIXED: --/s.test(s.said), 'the Time Board has all four ways on it', s.said);
	const climb = async mode => { await put('TrainerTower_Lobby', 9, 8, 'up'); await press('ArrowUp'); return talk(['YES', mode]); };
	s = await climb('SINGLE'); let t = await tower();
	A(/SINGLE\/DOUBLE\/KNOCKOUT\/MIXED/i.test(s.menus[1] || ''), 'four ways to climb it', s.menus);
	A(t?.run?.mode === 0 && t.run.ms > 0, '...and the clock is running', t);
	await shoot(page, 'tower-lobby');

	// ===== 2. the floors =====
	const SPOT = { 0: [10, 13], 2: [10, 13], 1: [9, 13] };
	const DATA = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/trainer_tower_data.json'), 'utf8'));
	const floor = async (mode, n, first) => {
		const team = DATA.teams[mode][n - 1], [x, y] = SPOT[team.type]; await fights();
		await put(`TrainerTower_${n}F`, x + 1, y, 'left');
		const there = await people(); if (first) await shoot(page, `tower-${['single', 'double', 'knockout'][team.type]}`);
		await press('ArrowLeft'); if ((await now()).at[0] === x + 1) await press('ArrowLeft');
		const s = await talk(), f = await fights(), t = await tower();
		return { ok: f.length === (team.type === 2 ? 3 : 1) && t?.run?.cleared === n && f[0].double === (team.type === 1) && f.every(q => q.spec && q.foes.every(m => m[1] === 60)), team, there, f, s, run: t?.run };
	};
	let r = await floor(0, 1, true);
	A(r.ok, 'SINGLE, 1F: one trainer, one battle, their own POKéMON at your level', r);
	const worn = await page.evaluate(async () => (await import('/overworld/npcs.js')).objectGfx({ graphics_id: 'OBJ_EVENT_GFX_VAR_1' }));
	A(r.there.length === 1 && worn === 'OBJ_EVENT_GFX_' + r.team.trainers[0].gfx, '...and they are standing there, looking the part', [r.there, worn]);
	A(r.s.said.replace(/[\s|]/g, '').length > 30, '...with something to say', r.s.said);
	await put('TrainerTower_1F', 11, 13, 'left'); await press('ArrowLeft'); await press('ArrowLeft'); s = await talk();
	A(!(await fights()).length, '...and they fight you once', s);
	// a reload in the middle of a battle
	await put('TrainerTower_2F', 11, 13, 'left'); await page.evaluate(() => { window.__hold = true; }); await press('ArrowLeft'); if ((await now()).at[0] === 11) await press('ArrowLeft'); s = await talk([], 15000);
	A(s.battle, '2F: the battle begins', s);
	await sleep(1500); await boot(''); await sleep(2500); s = await now();
	A(s.battle && s.map === 'TrainerTower_2F', '...a reload brings you back into it', s);
	await page.evaluate(() => { const a = window.__ow.battle.active; if (a) { a.result = 'victory'; a.phase = 'done'; } }); await sleep(1500);
	await sleep(500); s = await talk(); t = await tower();
	A(t?.run?.cleared === 2, '...and winning it clears the floor', { s, t });
	for (let n = 3; n <= 8; n++) { r = await floor(0, n); if (!r.ok) break; }
	A(r.ok && r.run?.cleared === 8, 'all eight floors can be cleared', r);

	// ===== 3. the owner on the roof =====
	const owner = async () => { await put('TrainerTower_Roof', 9, 8, 'up'); await page.keyboard.press('z'); await sleep(250); return talk(); };
	const bag = id => page.evaluate(async id => (await import('/overworld/bag.js')).count(id), id);
	const prize = DATA.teams[0][0].prize, had = await bag(prize); s = await owner(); t = await tower(); await shoot(page, 'tower-roof');
	A(await bag(prize) === had + 1 && t?.prize?.[0], `the owner has a prize for you (${prize})`, s);
	A(t?.best?.[0] > 0 && /record time/i.test(s.said), '...and your time is a record, which goes on the board', { s, t });
	const ms = t?.run?.ms; await sleep(500); A((await tower())?.run?.ms === ms, '...and the clock has stopped');
	s = await owner(); A(await bag(prize) === had + 1, '...one prize, however often you ask', s);

	// ===== 4. the other three ways =====
	for (const [mode, name] of [[1, 'DOUBLE'], [2, 'KNOCKOUT'], [3, 'MIXED']]) {
		await put('SevenIsland_TrainerTower', 58, 9); await climb(name); A((await tower())?.run?.mode === mode && (await tower()).run.cleared === 0, `${name}: a new climb`, await tower());
		for (let n = 1; n <= (mode === 3 ? 8 : 2); n++) { r = await floor(mode, n, n === 1 && mode < 3); if (!r.ok) break; }
		A(r.ok, `${name}: ${mode === 1 ? 'pairs, two against two' : mode === 2 ? 'three in a row on each floor' : 'every floor its own way, all eight of them'}`, r);
		A(r.there.length >= r.team.trainers.length, '...all of them standing there', r.there);
	}
	A(await page.evaluate(() => window.__ow.tower?.().best[0] > 0), 'the best time of another way is kept');

	// ===== 5. losing, and leaving =====
	await put('SevenIsland_TrainerTower', 58, 9); A((await tower())?.run === null, 'out of the building, the climb is over', await tower());
	await climb('SINGLE'); await page.evaluate(() => { window.__lose = true; }); await put('TrainerTower_1F', 11, 13, 'left'); await press('ArrowLeft'); if ((await now()).at[0] === 11) await press('ArrowLeft'); s = await talk();
	A((await fights()).length === 1 && s.map === 'TrainerTower_Lobby', 'a lost battle takes you back to the lobby', s);
	A(!(await tower())?.run && s.said.length > 20, '...where the reception says it is over', { s, t: await tower() });
	await page.evaluate(() => { window.__lose = false; });
	await put('TrainerTower_3F', 9, 14); s = await talk(); A(s.map === 'TrainerTower_Lobby', 'a floor with no climb under way sends you down again', s);

	// ===== 6. everybody has a face, and every team can be built =====
	const all = await page.evaluate(async d => {
		const W = window.__ow, bad = [], N = await import('/overworld/trainer_tower.js').catch(() => null); if (!N) return ['no Tower'];
		for (const g of new Set(['TRAINER_TOWER_DUDE', ...d.teams.flat(2).flatMap(f => f.trainers.map(t => t.gfx))])) if (!(await W.npcs.build({ graphics_id: 'OBJ_EVENT_GFX_' + g, x: 1, y: 1 }))?.img) bad.push('no picture: ' + g);
		for (const fl of d.teams.flat()) for (const t of fl.trainers) {
			if (!N.LINES[t.cls]) bad.push('says nothing: ' + t.cls);
			for (const e of t.mons) { const m = N.towerMon(e, 50); if (!m || m.moves.length !== e.moves.length || m.nature !== e.nature || !(m.stats.hp > 0)) bad.push([t.name, e.s, m?.moves.length].join(' ')); }
		}
		return [...new Set(bad)];
	}, DATA);
	A(await page.evaluate(async () => String((await import('/overworld/trainers.js')).sheetCell?.({ width: 320, height: 32 }))) === '32,32', 'a BIKER is drawn whole, bike and all');
	A(!all.length, 'every one of theirs is built with its own moves and nature', all);

	// ===== 7. TRAINER HILL's desk =====
	await page.evaluate(() => { localStorage.setItem('magepunk_region', 'hoenn'); });
	const desk = async picks => { await put('TrainerHill_Entrance', 9, 7, 'up'); await press('ArrowUp'); if ((await now()).at[1] === 7) await press('ArrowUp'); return talk(picks); };
	const hill = () => page.evaluate(() => { const h = window.__ow.hillRun; return h ? { mode: h.mode, left: Object.keys(h.guards || {}) } : null; });
	s = await desk(['NO']); A(/TRAINER HILL/.test(s.said) && /YES\/NO\/INFO/i.test(s.menus[0] || ''), 'TRAINER HILL: the attendant stops you and asks', s);
	A(!(await hill()) && s.at[1] > 6, '...and turning them down sends you back a step', s);
	s = await desk(['YES', 'EXPERT']); A(/NORMAL.*\/VARIETY.*\/UNIQUE.*\/EXPERT/i.test(s.menus[1] || '') && (await hill())?.mode === 3, 'four ways to climb it, and the climb begins', { s, h: await hill() });
	await shoot(page, 'hill-desk');
	await put('TrainerHill_Entrance', 9, 4); s = await desk([]); A(!s.menus.length && await hill(), '...once you are signed up nobody stops you again', s);
	const guard = () => page.evaluate(async () => { const W = window.__ow; await W.moveToMap('TrainerHill_1F', 2, 3); const g = W.hillRun?.guards['1F']?.[0]; if (g) W.startHillBattle('1F', 0, `HILL GUARD 1F-1`); return !!g; });
	await fights(); await page.evaluate(() => { window.__lose = true; }); await guard(); s = await talk(); const f = await fights();
	A(f[0]?.foes.length === 3 && f[0].double, 'EXPERT: the guards bring three each, two at a time', f);
	A(s.map === 'TrainerHill_Entrance' && !(await hill()) && s.said.length > 20, 'losing upstairs brings you back to the attendant', s);
	await page.evaluate(() => { window.__lose = false; });
	await put('TrainerHill_Entrance', 8, 11, 'up'); await page.keyboard.press('z'); await sleep(250); s = await talk();
	A(/NORMAL: .*VARIETY: .*UNIQUE: .*EXPERT: /s.test(s.said), 'the Time Board is lit', s.said);
	await put('TrainerHill_Entrance', 11, 6 + 3); await page.evaluate(() => window.__ow.moveToMap('TrainerHill_Entrance', 17, 8)); await sleep(600); s = await talk();
	A(s.at[1] > 8, 'the lift lets you out through the counter', s);
	A(!errors.length, 'no page errors', errors);
} catch (e) { A(false, 'harness: ' + e.stack); }
await browser?.close(); server.close();
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
