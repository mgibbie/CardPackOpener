// micasurvivor_fakemon_test.mjs — the fakemon (the overworld's own creatures) you can play in MicaSurvivor (owner 2026-12-31:
// "bring some of the finished creatures into MicaSurvivor first, then Poketactica"). tools/micasurvivor/gen_fakemon.mjs.
//   0. data (node): the committed files are the generator's; each playable fakemon is a G.DEX entry (20000 + its number, gen 10),
//      its line's family and League member; every sheet file is there with the size its row says; an overworld catch maps to it;
//      the server's copy of the families
//   1. the lists drawn from a FIXED seed (Tower, daily, Expedition's plans, Dive's floors) have no fakemon: old replays, saved
//      runs and the week's Dive stay as they were. Survival's own enemies do have them
//   2. the 2D game (a browser): the collection's and the gacha's Fakemon tab, a Survival run AS Baashaun with its own sheet drawn, a
//      fakemon enemy, an Expedition League run that evolves it
//   3. the 3D game: a run as Baashaun, its sheet loaded and drawn, its name on screen
//   node overworld/tests/micasurvivor_fakemon_test.mjs      (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const AROOT = process.env.MAGEPUNK_ASSET_ROOT ? path.resolve(process.env.MAGEPUNK_ASSET_ROOT) : ROOT;
const MS = path.join(ROOT, 'micasurvivor');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9917;
const SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(60); } return false; }

// ======================== 0. data
let gen = '';
try { gen = execFileSync('node', ['tools/micasurvivor/gen_fakemon.mjs', '--check'], { cwd: ROOT, encoding: 'utf8' }); A(true, 'the committed files are what the generator writes (' + gen.trim() + ')'); } catch (e) { A(false, 'the committed files are what the generator writes', String(e.stdout)); }
const ctx = { G: {}, console, performance: { now: () => 0 } };
ctx.window = ctx;
vm.createContext(ctx);
ctx.G.Player = { xpFor: () => 1 };
ctx.G.I18n = { add() {}, t: s => s, f: s => s, lang: 'en' };
for (const f of ['js/core/util.js', 'js/data/pokedex.js', 'js/data/families.js', 'js/data/mega-data.js', 'js/data/forms.js', 'js/data/fakemon.js', 'js/systems/forms.js', 'js/data/sprites-meta.js', 'js/data/fakemon-sheets.js',
	'js/core/sprites.js', 'js/data/ow-species.js', 'js/data/moves.js', 'js/data/enemies.js', 'js/systems/modes.js', 'js/systems/abilities.js', 'js/systems/tower.js', 'js/expedition/terrain.js', 'js/expedition/classic.js', 'js/expedition/league-data.js', 'js/expedition/league.js'])
	vm.runInContext(fs.readFileSync(path.join(MS, f), 'utf8'), ctx, { filename: f });
const G = ctx.G, FK = G.FAKEMON, L = G.ExpLeague;
const battle = JSON.parse(fs.readFileSync(path.join(AROOT, 'overworld/data/species_battle.json'), 'utf8'));
A(FK.length === 153 && FK.every(p => p.dex === 20000 - battle[p.ow].num && p.dex > 20000 && p.dex < 21000 && G.DEX_BY[p.dex] === p && G.DEX.includes(p) && p.gen === 10 && p.fk && p.name === battle[p.ow].name
	&& p.types.join() === battle[p.ow].types.map(t => t.toLowerCase()).join()), `${FK.length} playable fakemon, each a G.DEX entry of its own: 20000 + its number, its overworld name and types, gen 10`);
A(new Set(FK.flatMap(p => p.types)).size === 18 && [1, 2, 3, 4, 5].every(r => FK.some(p => p.rarity === r)), 'every type and every rarity has one (the gacha banner needs the five)');
const ids = FK.map(p => p.dex);
A(ids.every(d => L.FAM[d] === G.Families.rootOf(d) && L.BY[L.FAM[d]] && L.statsOf(d).hp > 70) && FK.filter(p => p.from).every(p => L.BY[L.FAM[p.dex]].evo[p.from].some(([to, lv]) => to === p.dex && lv === p.lv)),
	'each line is a family and a League member; a later stage is reached from the one before, at its level');
// (a stage with no finished sheet is left out and the line goes on without it: gen_fakemon.mjs)
{
	const at = k => FK.find(p => p.ow === k), next = k => L.nextOf(L.BY[L.FAM[at(k).dex]], at(k).dex).map(e => e[0]);
	A(next('cupra').join() === String(at('aurumoth').dex) && at('aurumoth').from === at('cupra').dex && !at('argalis') && !next('sheebit').includes(20248) && !next('terrabbit').length && !at('voltasu').from && L.BY[at('voltasu').dex] && next('voltasu').join() === String(at('yatagaryu').dex),
		'a line with a stage not drawn yet: Cupra evolves past Argalis, Terrabbit stops before Laissure, Voltasu starts its line');
	A(Object.keys(G.SPRITE_META).map(Number).filter(d => d > 20000 && d < 21000).every(d => G.DEX_BY[d]), 'every fakemon with a finished sheet is playable');
}
A(G.FAKEMON_LEAGUE.every(m => m.kit.length === 4 && new Set(m.kit).size === 4 && m.kit.every(k => G.Moves.BY_ID[k]) && G.Moves.BY_ID[m.kit[0]].type === G.DEX_BY[m.dex].types[0]), 'each member\'s kit is four real moves, the first of its own type');
A(ids.every(d => G.Abilities.FX[G.DEX_BY[d].ab] && G.Abilities.of(d) === G.DEX_BY[d].ab), 'each has an ability the game knows');
A(FK.every(p => G.OW_SPECIES[p.ow] === p.dex), 'catching one in the overworld unlocks it (G.OW_SPECIES)');
{
	const bad = [];
	const rows = Object.keys(G.SPRITE_META).map(Number).filter(d => d > 20000 && d < 21000);
	for (const d of rows) for (const [an, a] of Object.entries(G.SPRITE_META[d].a)) {
		const url = G.sheetUrl(G.SPRITE_META[d], d, an, false, 'assets/'), f = path.join(ROOT, url.split('?')[0]);
		if (!/^\/spritelab\/sets\/lively\/-\d+\/[A-Z][a-z]+\.png\?v=/.test(url) || !fs.existsSync(f)) { bad.push(url); continue; }
		const b = fs.readFileSync(f); if (b.readUInt32BE(16) !== a.w * a.n || b.readUInt32BE(20) !== a.h * a.r) bad.push(url + ' size');
	}
	A(!bad.length && rows.length >= 150 && ids.every(d => ['Idle', 'Walk', 'Attack', 'Shoot', 'Charge', 'Hurt', 'Faint'].every(k => G.SPRITE_META[d] && G.SPRITE_META[d].a[k])), `all ${rows.length} finished fakemon sheets are where their rows say, at the size they say; a playable one has all 7 animations`, bad.slice(0, 5));
	A(G.sheetUrl(G.SPRITE_META[25], 25, 'Idle', true, 'assets/') === 'assets/pokemon/25/s/Idle.png' && G.sheetUrl(G.SPRITE_META[931], 931, 'Walk', false, '../assets/') === '../assets/pokemon/931/battle/Walk.png', 'the other species\' sheets are asked for where they were');
}
{
	const src = fs.readFileSync(path.join(ROOT, 'server/mp.mjs'), 'utf8');
	const m = /const MSURV_FAKEMON_FAMILY = new Map\('([\d:,]+)'/.exec(src), ok = /const msurvDexOk = (dex => [^;]+);/.exec(src), okFn = ok ? eval(ok[1]) : () => false;
	A(m && m[1] === FK.map(p => p.dex + ':' + G.Families.rootOf(p.dex)).join(','), 'server/mp.mjs has the same families (node tools/micasurvivor/gen_fakemon.mjs --server prints them)');
	A(ids.every(okFn) && !okFn(20000) && !okFn(21000), 'the server takes a fakemon\'s id on a run');
}

// ======================== 1. the fixed-seed lists
{
	const fkIn = list => list.filter(d => d > 20000), C = G.ExpClassic, bad = [];
	for (let s = 1; s <= 150; s++) for (const map of C.MAP_IDS) for (let z = 1; z <= 3; z++) { const p = C.plan(s * 7919, map, z, 'normal'); if (fkIn(p.cards.concat(p.wander || [], p.events.flatMap(e => e.dex))).length) bad.push([s, map, z]); }
	A(!bad.length, 'Expedition: a plan from a seed has no fakemon foe (saved runs and replays stay the same)', bad.slice(0, 3));
	for (let f = 1; f <= 30; f++) if (G.Tower.def(f).dex > 20000) bad.push(f);
	for (let d = 20270101; d < 20270401; d++) if (G.Modes.dailyDex(d) > 20000) bad.push(d);
	A(!bad.length, 'nor has the Tower\'s fixed boss list, nor the Pokémon of the day', bad.slice(0, 5));
	const EN = G.Enemies, cand = new Set(EN.TIERS.flatMap(t => EN.candidates(t).map(p => p.dex)));
	A(FK.filter(p => p.rarity < 5).every(p => cand.has(p.dex)), 'Survival\'s own enemies include every fakemon below 5 stars');
}

// ======================== 2-3. the browser
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { req.resume(); res.writeHead(401, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u, base = /^\/(micasurvivor\/assets|overworld\/data)\//.test(f) ? AROOT : ROOT;
	fs.readFile(path.join(base, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
const own = {}; for (const p of FK) own[p.dex] = { at: 1, from: 'overworld' };
delete own[20148];
const SAVE = { v: 3, name: 'Trainer', created: 1, updated: 1, coins: 500, owned: { 1: { at: 1, from: 'starter' }, ...own }, shiny: {}, partner: 20146, partnerShiny: false, starter: 1, personality: { trait: 'brave', scores: {} },
	upgrades: {}, ptm: {}, pz: {}, zmis: {}, tickets: { t1: 50, t10: 0 }, pity: {}, legends: {}, arenas: {}, itemsFound: {}, evoMoves: {}, ach: {}, missions: {}, profile: { favs: [], title: '' }, modes: {}, pupgDone: true, pupg: {}, stats: {} };
let browser;
const errors = [];
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
	const page = await browser.newPage();
	await page.setViewport({ width: 1100, height: 680, deviceScaleFactor: SHOTS ? 2 : 1 });
	page.on('pageerror', e => errors.push('pageerr: ' + e.message));
	page.on('requestfailed', r => { if (/spritelab/.test(r.url())) errors.push('failed: ' + r.url()); });
	page.on('response', r => { if (r.status() === 404 && /spritelab|pokemon\/2\d{4}/.test(r.url())) errors.push('404: ' + r.url()); });
	const E = (f, ...a) => page.evaluate(f, ...a);
	const shot = async name => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await sleep(500); await page.screenshot({ path: path.join(SHOTS, name) }); };
	await page.evaluateOnNewDocument(save => {
		try {
			localStorage.setItem('micasurvivor_dev', 'dfake1'); localStorage.setItem('micasurvivor_unlocks_off', '1');
			localStorage.setItem('micasurvivor_accounts', JSON.stringify({ guest: { name: 'Trainer', guest: true, created: 1 } }));
			localStorage.setItem('micasurvivor_session', JSON.stringify('guest'));
			if (!localStorage.getItem('micasurvivor_save.guest')) localStorage.setItem('micasurvivor_save.guest', JSON.stringify(save));
		} catch (e) { /* */ }
	}, SAVE);
	await page.goto(`http://localhost:${PORT}/micasurvivor/`, { waitUntil: 'domcontentloaded' });
	// (a page that may not sound yet asks for a tap first, G.Flow.tapToStart: whether it does is the browser's timing, so tap it when it is there)
	A(await waitFor(() => E(() => { const t = document.getElementById('tap-start'); if (t && !t.classList.contains('hidden')) t.click(); return !!(window.G && G.DB && G.DB.save && G.UI.isOpen('scr-menu')); }), 60000), 'the game opens on a save whose partner is a fakemon');
	const col = await E(() => { G.MenuUI.openDex(); const t = [...document.querySelectorAll('#dex-gens .gen-tab')].pop(); return { partner: G.DB.save.partner, tab: t.textContent, on: t.classList.contains('on'), cells: [...document.querySelectorAll('#dex-grid .cell')].length, name: document.querySelector('#dex-detail h3').textContent }; });
	A(col.partner === 20146 && /^Fakemon/.test(col.tab) && col.on && col.cells === FK.length && col.name === 'Baashaun', 'the save keeps it; the collection has a Fakemon tab with all of them', col);
	if (SHOTS) await sleep(6000);   // (a guest's first toasts go)
	await shot('2d-collection.png');
	const gc = await E(() => {
		G.UI.show('scr-gacha', true); G.GachaUI.open();
		const t = [...document.querySelectorAll('#gacha-gens .gen-tab')].pop(); t.click();
		const got = G.Gacha.pull(JSON.parse(JSON.stringify(G.DB.save)), 10, 10, 't1');
		return { tab: t.textContent, got: got && got.map(r => r.dex), desc: document.getElementById('banner-desc').textContent };
	});
	A(/^Fakemon/.test(gc.tab) && gc.got && gc.got.length === 10 && gc.got.every(d => d > 20000), 'the gacha has a Fakemon banner that pulls only fakemon', gc);
	if (SHOTS) await sleep(4000);
	await shot('2d-gacha.png');

	const run = await E(async () => {
		G.UI.hideAll(); G.Flow.goMenu();
		await G.Flow.play('normal');
		const pl = G.Game.player; pl.hurt = function () {};
		return { dex: pl.dex, types: pl.mon.types.join(), ability: G.Abilities.of(pl.dex) };
	});
	const drawn = await waitFor(() => E(() => { const s = G.Sprites.sheet(20146, 'Walk'); return s.ready && /spritelab\/sets\/lively\/-146\/Walk/.test(s.img.src) && s.img.naturalWidth > 0; }), 10000);
	A(run.dex === 20146 && run.types === 'dark,fighting' && run.ability === 'furcoat' && drawn, 'Survival: a run as Baashaun, its own sheet loaded', run);
	const foe = await E(async () => {
		const pl = G.Game.player, T = G.Enemies.TIERS[0]; let n = 0;
		const made = [];
		for (const d of [20104, 20197, 20141, 20033, 20246, 20169, 20162, 20067]) { const a = n++ / 8 * 6.283, e = new G.Enemy({ ...G.Enemies.defFor(G.DEX_BY[d], T, 0), hp: 1e6 }, pl.x + Math.cos(a) * 190, pl.y + Math.sin(a) * 130, { hp: 1, spd: 1, dmg: 1 }); G.EnemyMgr.add(e); made.push(e.dex); }
		return { made };
	});
	A(foe.made.includes(20104) && await waitFor(() => E(() => [20104, 20197, 20141, 20033, 20246, 20169, 20162, 20067].every(d => G.Sprites.sheet(d, 'Walk').ready)), 15000), 'Survival: fakemon enemies, drawn from their sheets', foe);
	await shot('2d-survival.png');

	const ex = await E(async () => {
		G.Game.quit(); G.Game.toUI(); G.UI.hideAll(); G.Flow.goMenu();
		await G.Expedition.load();
		const L = G.ExpLeague; const open = [L.formOpen(20146), L.formOpen(20148)];
		L.setPick(20146); L.setForm(20146);
		const ok = await G.Flow.play('exp-classic');
		const pl = G.Game.player; pl.hurt = function () {};
		return { open, ok, dex: pl.dex, member: L.run && L.run.member, kit: L.BY[20146].kit, next: L.nextOf(L.BY[20146], 20146) };
	});
	A(ex.ok && ex.dex === 20146 && ex.member === 20146 && ex.open[0] && !ex.open[1] && ex.next[0][0] === 20147, 'Expedition: a League run as Baashaun; Baariette (not caught) is not an open start', ex);

	// ---- 3D
	await page.goto(`http://localhost:${PORT}/micasurvivor/m3d/?exp=8&map=viridian&dex=20146&weather=0`, { waitUntil: 'domcontentloaded' });
	const up = await waitFor(() => E(() => !!(window.__m3d && window.__m3d.ready)), 40000);
	const lead = await waitFor(() => E(() => { const s = window.__m3d.sheets.get('20146/Walk') || window.__m3d.sheets.get('20146/Idle'); return !!(s && s.img && s.img.width > 0); }), 20000);
	await waitFor(() => E(() => !!document.getElementById('rx-name').textContent), 15000);   // (the HUD writes the name with its next frame, which may come after the sheet)
	const f = await E(() => ({ form: window.__m3d.run.lg.form, name: document.getElementById('rx-name').textContent, types: window.__m3d.world.pl.mon.types.join() }));
	A(up && lead && f.form === 20146 && f.name === 'Baashaun' && f.types === 'dark,fighting', '3D: a run as Baashaun, its sheet loaded, its name on screen', f);
	await E(() => { const m = window.__m3d, s = m.state; m.run.plan.events = []; m.run.acc = -1e9; m.world.enemies.length = 0; m.world.pl.maxHp = m.world.pl.hp = 1e9; [20254, 20134, 20127, 20068].forEach((d, i) => m.addEnemy(d, s.x - 4 + i * 2.6, s.z + 4, { dummy: true, hp: 1e5 })); });
	A(await waitFor(() => E(() => [20254, 20134, 20127, 20068].every(d => { const s = window.__m3d.sheets.get(d + '/Walk'); return s && s.img && s.batch.geometry.instanceCount >= 1; })), 20000), '3D: fakemon foes are drawn');
	await shot('3d-expedition.png');
	A(!errors.length, 'no page errors, no missing sheet', errors.slice(0, 5).join(' | '));
} catch (e) {
	fail++; console.log('FAIL: crashed: ' + (e && e.stack || e));
} finally {
	if (browser) await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
