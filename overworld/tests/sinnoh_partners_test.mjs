// sinnoh_partners_test.mjs — the people of SINNOH who walk and fight beside you (Plans/SINNOH_PLAN.md stage 4;
// overworld/sinnoh_partners.js, events.js `partner` / `partnerleave` / `haspartner` / `facepartner`).
//
// 2026-12-27: those commands were left out of the import, so Cheryl, Mira, Riley, Marley, Buck, Barry and Dawn / Lucas
// said they would come along and never did, and their battles were fought with two of your own.
//   1. data: every partner a script calls has a team, of real POKeMON and moves, and a walking sheet
//   2. the real game: each of them joins, walks behind you, fights a wild and a trainer battle at your side (one foe or
//      two), is still there after a reload (walking, and in the middle of a battle), and leaves where they should; the
//      party is never cut down and is healed after; no SURF with company
//      FUNCS=<commit> runs it on the overworld's code as it was there (FUNCS=4d64877e2, before this): it must then fail
//   node overworld/tests/sinnoh_partners_test.mjs        (SHOTS=<dir> for screenshots, ONLY=<block>)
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
const PORT = 9992, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OFF = process.env.FUNCS || '';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }
const J = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));

const old = f => { try { return execFileSync('git', ['show', `${OFF}:${f}`], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const text = f => (OFF ? (old(f) || '').toString() : fs.readFileSync(path.join(ROOT, f), 'utf8'));

const J2 = f => { try { return JSON.parse(text(f)); } catch { return {}; } };
// ===== 1. data =====
{
	const events = text('overworld/events.js'), lost = J2('overworld/sinnoh_lost_data.json'), src = text('overworld/sinnoh_partners.js');
	const called = new Set(), ops = {};
	const scan = o => { if (Array.isArray(o)) o.forEach(scan); else if (o && typeof o === 'object') { if (typeof o.op === 'string') ops[o.op] = (ops[o.op] || 0) + 1; if (o.op === 'partner') called.add(o.partner); Object.values(o).forEach(scan); } };
	scan(lost);
	A(called.size === 20 && ops.partnerleave >= 10, 'the scripts of SINNOH call 20 partners, and see them off', [called.size, ops.partnerleave]);
	A(['partner', 'partnerleave', 'haspartner', 'facepartner'].every(o => events.includes(`case '${o}'`)), '...with commands the game knows');
	const poke = J('species_battle.json'), moves = J('moves_battle.json');
	const table = [...src.matchAll(/\['([a-z]+)', (\d+), '([a-z ]+)'\]/g)];
	const bad = table.filter(([, s, , m]) => !poke[s] || m.split(' ').some(x => !moves[x])).map(t => t[0]);
	A(table.length >= 17 && !bad.length, 'their POKeMON and every move of theirs are the game\'s own', bad);
	const sheets = [...new Set([...src.matchAll(/'((?:data\/people|people_extra)\/sinnoh_\w+\.png)'/g)].map(m => m[1])), 'people_extra/sinnoh_dawn.png', 'people_extra/sinnoh_lucas.png'];
	A(sheets.length === 8 && sheets.every(f => fs.existsSync(path.join(ROOT, 'overworld', f))), 'each has a walking sheet', sheets.filter(f => !fs.existsSync(path.join(ROOT, 'overworld', f))));
}

// ===== 2. in the game =====

// ===== 2. in the game =====
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const STATE = { username: 'smoke', friendCode: 'SMOKEE', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const SPECIES = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data/species_battle.json'), 'utf8')), OWN = id => { const s = (SPECIES.species || SPECIES)[id]; return { sprite: s.sprite, num: s.num }; };   // each its own picture
const mon = (speciesId, level = 60) => ({ speciesId, name: speciesId.toUpperCase(), level, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 400, atk: 300, def: 300, spa: 300, spd: 300, spe: 300 }, maxHP: 400, curHP: 400, exp: 0, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], ...OWN(speciesId) });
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
			battle: a ? { name: a.info?.displayName, double: a.double, foes: (a.foes || [a.foe, a.foeAlly].filter(Boolean)).map(m => [m.speciesId, m.level]), partner: a.partner ? [a.partner.name, a.partner.party.map(m => m.speciesId)] : null, ally: a.meAlly?.speciesId || null, mine: a.party.length, trainer: !!a.isTrainer, phase: a.phase } : null, pal: ow.follower?.person || null, palAt: ow.follower ? [ow.follower.tx, ow.follower.ty] : null, party: ow.party.length };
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
		const dirs = await page.evaluate((tx, ty) => {
			const ow = window.__ow, w = ow.world, p = ow.player, D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
			const from = new Map([[p.tx + ',' + p.ty, null]]), q = [[p.tx, p.ty]], warps = new Set((w.warps || []).map(v => v.x + ',' + v.y));
			while (q.length) {
				const [x, y] = q.shift();
				if (x === tx && y === ty) { const out = []; let k = x + ',' + y; while (from.get(k)) { const [pk, d] = from.get(k); out.unshift(d); k = pk; } return out; }
				for (const [d, [dx, dy]] of Object.entries(D)) {
					const a = x + dx, b = y + dy, k = a + ',' + b;
					if (from.has(k) || !w.isPassable(a, b) || ow.npcs.npcBlocks(a, b) || ow.items.fieldObjAt?.(a, b) || (warps.has(k) && !(a === tx && b === ty))) continue;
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

	const FOUR = () => [mon('snorlax'), mon('machamp'), mon('gengar'), mon('starmie')];
	/** Onto a tile from the one beside it, as a step does (what waits there happens), and on to the end of it. */
	const stepOn = async (page, x, y, opts) => {
		const d = await page.evaluate((x, y) => {
			const ow = window.__ow, w = ow.world, trig = new Set((w.current.map.coord_events || []).map(c => c.x + ',' + c.y));
			for (const [dir, dx, dy] of [['down', 0, -1], ['up', 0, 1], ['right', -1, 0], ['left', 1, 0]]) {
				const a = x + dx, b = y + dy;
				if (w.isPassable(a, b) && !ow.npcs.npcBlocks(a, b) && !trig.has(a + ',' + b)) { ow.player.setTile(a, b); return dir; }
			}
			return null;
		}, x, y);
		if (!d) throw new Error(`no way onto ${x},${y}`);
		await sleep(200); await page.evaluate(d => window.__ow.player.tryMove(d), d); await sleep(500);
		return play(page, null, opts);
	};
	/** Beside this person of the map, facing them. */
	const before = (page, who) => page.evaluate(who => {
		const ow = window.__ow, n = ow.npcById(who); if (!n || n.hidden) return false;
		for (const [dir, dx, dy] of [['up', 0, 1], ['down', 0, -1], ['right', -1, 0], ['left', 1, 0]]) if (ow.world.isPassable(n.tx + dx, n.ty + dy) && !ow.npcs.npcBlocks(n.tx + dx, n.ty + dy)) { ow.player.setTile(n.tx + dx, n.ty + dy); ow.player.facing = dir; return true; }
		return false;
	}, who);
	const talk = async (page, who, opts) => { if (!await before(page, who)) return null; await sleep(200); await page.keyboard.press('KeyZ'); await sleep(400); return play(page, null, opts); };
	const shown = (page, who) => page.evaluate(w => { const n = window.__ow.npcById(w); return !!n && !n.hidden; }, who);
	const inBattle = async page => { await waitFor(async () => { const b = (await look(page)).battle; return b?.foes.length; }, 20000); return (await look(page)).battle; };
	const hurt = page => page.evaluate(() => { window.__ow.party[0].curHP = 7; });
	const healthy = page => page.evaluate(() => window.__ow.party.map(m => m.curHP === m.maxHP).join() + ':' + window.__ow.party.length);
	const ALL = 'true,true,true,true:4';
	const end = async (page, how) => { await page.evaluate(h => window.__ow.battle.finish(h), how); await sleep(1200); await play(page, null); };
	const reload = async page => { await page.reload({ waitUntil: 'domcontentloaded' }); await waitFor(() => page.evaluate(() => !!(window.__ow?.world?.current && window.__ow.battle?.data)), 60000); await sleep(2500); await page.evaluate(() => { window.__ow.encounters.roll = () => null; }); };
	const start = async (map, opts) => { const page = await open(map, FOUR(), opts); if (!page) throw new Error('did not open'); await page.evaluate(() => { window.__ow.encounters.roll = () => null; }); return page; };
	const wild = (page, id, level) => page.evaluate((id, level) => { window.__ow.startWildBattle({ id, level }); }, id, level);
	/** With you across a reload, and beside you in a wild battle. */
	const along = async (page, key, name, species) => {
		await reload(page); let l = await look(page);
		A(l.pal === key, `${name}: save, reload, and still with you`, l);
		await wild(page, 'bidoof', 12); const b = await inBattle(page);
		A(b?.double && b.partner?.[0] === name && b.partner[1].join() === species && b.ally === species.split(',')[0] && b.mine === 3 && b.foes.length === 2, `...beside you against two wild POKeMON, with ${species}`, b);
		await end(page, 'victory'); l = await look(page);
		A(l.party === 4 && l.pal === key, '...and your party is whole after', l);
	};

	await block('cheryl', async () => {
		const page = await start('SinnohEternaForest', { vars: { VAR_SINNOH_STORY: 22 } });
		await go(page, 'SinnohEternaForest', [16, 82]).catch(() => { });
		await hurt(page);
		let s = await stepOn(page, 16, 79, { pick: [0, 0] }), l = await look(page);
		A(l.pal === 'PARTNER_CHERYL' && +(await v(page, 'VAR_SINNOH_STORY')) === 23 && !await shown(page, 'LOCALID_FOREST_CHERYL'), 'ETERNA FOREST: CHERYL heals you and comes along', [l, s.says.at(-1)]);
		A(await healthy(page) === ALL, '...your POKeMON healed', await healthy(page));
		await walkTo(page, 16, 74); l = await look(page);
		A(l.palAt && Math.abs(l.palAt[0] - l.at[0]) + Math.abs(l.palAt[1] - l.at[1]) === 1, 'she walks one step behind you', l);
		await shoot(page, 'cheryl-walks');
		await hurt(page);
		await page.evaluate(() => { const ow = window.__ow, f = ow.follower, p = ow.player; p.facing = f.tx > p.tx ? 'right' : f.tx < p.tx ? 'left' : f.ty > p.ty ? 'down' : 'up'; });
		await press(page); s = await play(page, null);
		A(await healthy(page) === ALL && s.says.length > 0, 'talk to her and she heals you', [s.says, await healthy(page)]);
		await along(page, 'PARTNER_CHERYL', 'CHERYL', 'chansey');

		// a whole battle, by the keys: she acts by herself
		await wild(page, 'shuckle', 40); await inBattle(page);   // (a wild SNORLAX could fell her with one BODY SLAM before her turn came)
		await shoot(page, 'cheryl-battle');
		await page.evaluate(() => { const b = window.__ow.battle, was = b.pushMsg; window.__said = []; b.pushMsg = function (t, ...r) { if (t) window.__said.push(t); return was.call(this, t, ...r); }; });
		let lines = [], asked = 0;
		for (let i = 0; i < 160 && !lines.some(t => /CHANSEY used/i.test(t)); i++) {
			const b = (await look(page)).battle; if (!b) break; if (b.phase === 'menu') asked++;
			await page.keyboard.press('KeyZ'); await sleep(150); lines = await page.evaluate(() => window.__said);
		}
		A(lines.some(t => /CHANSEY used/i.test(t)), 'in a battle played with the Z key her CHANSEY takes its own turns', [asked, ...lines].slice(0, 12));
		await end(page, 'escaped');

		// one wild POKeMON alone, and in the middle of it a reload
		await page.evaluate(async () => { const P = await import('/overworld/sinnoh_partners.js'); const pal = P.partnerBattle(), ow = window.__ow; ow.battle.endSpec = { kind: 'wild', ...pal.end }; ow.battle.start(pal.party, 'snorlax', 40, pal.after(() => { }), null, { partner: pal.partner }); });
		let b = await inBattle(page);
		A(b.double && b.foes.length === 1 && b.ally === 'chansey', 'the two of you against one', b);
		await waitFor(async () => { if ((await look(page)).battle?.phase === 'menu') return true; await page.keyboard.press('KeyZ'); await sleep(250); return false; }, 30000); await sleep(3500);
		await reload(page); b = await inBattle(page);
		A(b?.partner?.[0] === 'CHERYL' && b.ally === 'chansey' && b.foes.join() === 'snorlax,40' && b.mine === 3 && b.double, 'reload in the middle of it: she is still at your side', b);
		await hurt(page); await end(page, 'victory');
		A(await healthy(page) === ALL && (await look(page)).pal === 'PARTNER_CHERYL', '...and everyone is healed when it ends', await healthy(page));

		// a trainer of the forest, talked to
		const t = await page.evaluate(() => {
			const ow = window.__ow; for (const t of ow.trainers.list) for (const [dir, dx, dy] of [['up', 0, 1], ['down', 0, -1], ['right', -1, 0], ['left', 1, 0]]) if (!t.defeated && ow.world.isPassable(t.tx + dx, t.ty + dy)) { ow.player.setTile(t.tx + dx, t.ty + dy); ow.player.facing = dir; return t.ev.script; }
			return null;
		});
		await sleep(300); await press(page);
		for (let i = 0; i < 40 && !(await look(page)).battle; i++) { await page.keyboard.press('KeyZ'); await sleep(250); }
		b = await inBattle(page);
		A(b?.trainer && b.double && b.partner?.[0] === 'CHERYL' && b.mine === 3, 'a trainer of the forest faces the two of you', [t, b]);
		await hurt(page); await end(page, 'victory');
		A(await healthy(page) === ALL, '...and everyone is healed after', await healthy(page));

		// no swimming off
		const said = await page.evaluate(() => { const ow = window.__ow; ow.HM_FIELD.surf.use(); const t = (ow.dialog.pages || []).flat().join(' '); return t; });
		A(/leave CHERYL behind/.test(said), 'you cannot SURF away from her', said); await play(page, null);

		// back to the way in she waits; the other way she says goodbye
		await stepOn(page, 16, 79); l = await look(page);
		A(!l.pal && +(await v(page, 'VAR_SINNOH_STORY')) === 22 && await shown(page, 'LOCALID_FOREST_CHERYL'), 'turn back to the way in and she waits there', l);
		await go(page, 'SinnohEternaForest', [16, 82]); await stepOn(page, 16, 79, { pick: [0, 0] });
		A((await look(page)).pal === 'PARTNER_CHERYL', '...and comes along again');
		await stepOn(page, 69, 26); l = await look(page);
		const bell = await page.evaluate(async () => { const b = (await import('/overworld/bag.js')).getBag(); return Object.keys(b).filter(k => /soothe/.test(k)); });
		A(!l.pal && +(await v(page, 'VAR_SINNOH_STORY')) === 24 && bell.length === 1, 'at the far side she thanks you with a SOOTHE BELL and leaves', [l, bell]);
		await walk(page, ['left', 'left']); A((await look(page)).pal === null, '...and nobody walks behind you');
		await done(page, 'with CHERYL');
	});

	await block('sheets', async () => {
		const page = await start('SinnohTwinleafTown');
		const boxed = await page.evaluate(async () => {
			const F = await import('/overworld/ow_follower.js'), P = await import('/overworld/sinnoh_partners.js'), bad = [];
			for (const f of new Set(Object.values(P.PARTNERS).map(p => p.sheet))) {
				let img; for (let i = 0; i < 100 && !(img = F.personSheet(f)); i++) await new Promise(r => setTimeout(r, 50));
				const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
				if (x.getImageData(0, 0, 1, 1).data[3] || x.getImageData(c.width - 1, 0, 1, 1).data[3]) bad.push(f);
			}
			return bad;
		});
		A(boxed.length === 0, 'nobody who walks with you stands in a coloured box', boxed);
		await done(page, 'with the sheets');
	});

	await block('whiteout', async () => {
		const page = await start('SinnohEternaForest', { vars: { VAR_SINNOH_STORY: 22 } });
		await stepOn(page, 16, 79, { pick: [0, 0] }); A((await look(page)).pal === 'PARTNER_CHERYL', 'CHERYL is with you again');
		await wild(page, 'bidoof', 12); await inBattle(page); await end(page, 'defeat');
		A(!(await look(page)).pal, 'white out and she stays behind'); await go(page, 'SinnohEternaForest', [16, 82]); await stepOn(page, 16, 79);
		await go(page, 'SinnohEternaForest', [16, 82]); await stepOn(page, 16, 79, { pick: [0, 0] });
		A((await look(page)).pal === 'PARTNER_CHERYL', '...and is there to come along again', await look(page));
		await done(page, 'after a white-out');
	});

	await block('mira', async () => {
		const page = await start('SinnohWaywardCave_1F', { vars: { VAR_SINNOH_STORY: 40 } });
		const s = await talk(page, 'LOCALID_SN_MIRA', { pick: [0, 0, 0] }), l = await look(page);
		A(l.pal === 'PARTNER_MIRA' && !await shown(page, 'LOCALID_SN_MIRA'), 'WAYWARD CAVE: MIRA comes along', [l, s?.says]);
		await along(page, 'PARTNER_MIRA', 'MIRA', 'kadabra');
		await shoot(page, 'mira');
		await stepOn(page, 42, 54); A(!(await look(page)).pal && (await story(page)).flags.FLAG_SN_MIRA_ESCORTED, 'at the way out she thanks you and leaves', await look(page));
		await go(page, 'SinnohWaywardCave_1F'); A(!await shown(page, 'LOCALID_SN_MIRA'), '...and is not lost there again');
		await done(page, 'with MIRA');
	});

	await block('riley', async () => {
		const page = await start('SinnohIronIsland_B2F_Left', { vars: { VAR_SINNOH_STORY: 60 }, flags: { FLAG_SN_RECEIVED_HM_STRENGTH: true } });
		let s = await stepOn(page, 38, 4, { pick: [0, 0, 0] }), l = await look(page);
		A(l.pal === 'PARTNER_RILEY', 'IRON ISLAND: RILEY comes along', [l, s.says]);
		await along(page, 'PARTNER_RILEY', 'RILEY', 'lucario');
		s = await stepOn(page, 25, 41, { pick: [0, 0, 0], steps: 200, shot: 'riley-grunts' }); l = await look(page);
		A(s.battles.length === 1 && s.battles[0].partner?.[0] === 'RILEY' && s.battles[0].foes.length >= 2, 'the two GRUNTS are fought side by side with him', s.battles);
		A(!l.pal && (await story(page)).flags.FLAG_SN_RECEIVED_RIOLU_EGG && l.party === 4 && (await page.evaluate(async () => JSON.stringify((await import('/overworld/daycare.js')).getEgg?.() || Object.values(localStorage).filter(x => /riolu/i.test(x)).length))) !== '0', '...then he gives you the EGG (it waits at the DAY CARE, as every gift EGG does) and leaves', [l, s.says.slice(-3)]);
		await done(page, 'with RILEY');
	});

	await block('marley', async () => {
		const page = await start('SinnohSinnohVictoryRoad_1F_Room2', { flags: { FLAG_SYS_GAME_CLEAR: true }, vars: { VAR_SINNOH_STORY: 200 } });
		await page.evaluate(async () => { (await import('/overworld/badges.js')).crown('SINNOH'); });
		await go(page, 'SinnohSinnohVictoryRoad_1F_Room2', [4, 57]);
		const s = await stepOn(page, 6, 57, { pick: [0, 0, 0] }), l = await look(page);
		A(l.pal === 'PARTNER_MARLEY', 'VICTORY ROAD: MARLEY comes along', [l, s.says]);
		await along(page, 'PARTNER_MARLEY', 'MARLEY', 'arcanine');
		await shoot(page, 'marley');
		await stepOn(page, 5, 57, { pick: [0] }); A(!(await look(page)).pal, 'turn back and she stays behind', await look(page));
		await go(page, 'SinnohSinnohVictoryRoad_1F_Room2', [4, 57]); A(await shown(page, 'LOCALID_SN_MARLEY'), '...to be found where you met'); await stepOn(page, 6, 57, { pick: [0, 0, 0] });
		await stepOn(page, 53, 11); A(!(await look(page)).pal && (await story(page)).flags.FLAG_SN_MARLEY_ESCORTED, 'at the far end she leaves for good', await look(page));
		await done(page, 'with MARLEY');
	});

	await block('buck', async () => {
		const page = await start('SinnohStarkMountain_Room2_West', { flags: { FLAG_SN_STARK_R1_DONE: true }, vars: { VAR_SINNOH_STORY: 200 } });
		await page.evaluate(async () => { (await import('/overworld/badges.js')).crown('SINNOH'); });
		let s = await stepOn(page, 42, 74, { pick: [0, 0, 0] }), l = await look(page);
		A(l.pal === 'PARTNER_BUCK', 'STARK MOUNTAIN: BUCK comes along', [l, s.says]);
		await along(page, 'PARTNER_BUCK', 'BUCK', 'claydol');
		await stepOn(page, 42, 85); A(!(await look(page)).pal, 'go back out and he stays', await look(page));
		await go(page, 'SinnohStarkMountain_Room2_West', [42, 72]); await stepOn(page, 42, 74, { pick: [0, 0, 0] }); A((await look(page)).pal === 'PARTNER_BUCK', '...and comes along again', await look(page));
		await go(page, 'SinnohStarkMountain_Room3'); await sleep(600); l = await look(page);
		A(l.pal === 'PARTNER_BUCK', '...into the next room', l);
		await shoot(page, 'buck');
		s = await play(page, 'StarkMountain_Room3_EventScript_SNCharon', { pick: [0, 0, 0], steps: 400 }); l = await look(page);
		A(!l.pal && l.map === 'MAP_SINNOH_STARK_MOUNTAIN', 'CHARON arrested, BUCK leaves and you are outside', [l, s.says.slice(-3)]);
		await done(page, 'with BUCK');
	});

	// for one battle each
	for (const [what, file, at, where, label, who, foes, opts] of [
		['jubilife', 'SinnohJubilifeCity', null, 'JUBILIFE CITY', 'JubilifeCity_EventScript_GalacticScene', /^(DAWN|LUCAS):piplup$/, 2, { vars: { VAR_SINNOH_STARTER_MON: 0 } }],
		['veilstone', 'SinnohVeilstoneCity', null, 'VEILSTONE CITY', 'VeilstoneCity_EventScript_SNWHCP', /^(DAWN|LUCAS):clefairy,kadabra,monferno$/, 2, { vars: { VAR_SINNOH_STARTER_MON: 2 } }],
		['pillar', 'SinnohSpearPillar', [14, 31], 'SPEAR PILLAR', 'SpearPillar_EventScript_SNSPCommanders', /^BARRY:staraptor,heracross,torterra$/, 2, { vars: { VAR_SINNOH_STARTER_MON: 1, VAR_SINNOH_STORY: 32 } }],
		['fightarea', 'SinnohFightArea', null, 'FIGHT AREA', 'FightArea_EventScript_SNMulti', /^BARRY:staraptor,heracross,infernape$/, 2, { vars: { VAR_SINNOH_STARTER_MON: 2 } }],
	]) await block(what, async () => {
		const page = await start(file, opts); await go(page, file, at); await hurt(page);
		const s = await play(page, label, { pick: [0, 0, 0], steps: 260, shot: what }), b = s.battles.find(b => b.partner), l = await look(page);
		A(b && who.test(b.partner[0] + ':' + b.partner[1].join()) && b.double && b.foes.length >= foes && b.mine === 3, `${where}: ${String(who).replace(/\W+/g, ' ').trim()} at your side`, s.battles);
		A(!l.pal && l.party === 4 && await healthy(page) === ALL, '...gone after it, your party whole and healed', [l, await healthy(page), s.says.slice(-3)]);
		if (what === 'pillar') {
			const g = (await play(page, 'SpearPillar_EventScript_SNSPGrunts', { steps: 200 })).battles[0];
			A(g?.double && !g.partner && g.foes.length === 4 && g.mine === 4, '...and the two GRUNTS there you fight with two of your own', g);
		}
		await done(page, `at ${where}`);
	});
} finally { if (browser) await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
