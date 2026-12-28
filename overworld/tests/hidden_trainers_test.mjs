// hidden_trainers_test.mjs — HOENN's trainers who hide (trainer_cover.js): the eight buried in LAVARIDGE GYM's ash, the two
// in ROUTE 113's mounds, and the seven NINJA BOYS behind a painted tree or boulder. All seventeen stood in the open, and the
// buried ones noticed you only from below. Played with the keys:
//   1. nothing of a buried trainer shows, and a NINJA BOY shows his board
//   2. a buried one notices you from every side, comes up through the ash, and battles
//   3. a beaten one is there to be seen, after a reload too
//   4. talking to one from the side brings him out first, and a stuck approach leaves nobody half hidden
//   OLD=1 serves the overworld's code as it is on origin/main: it must then fail (OLD=<ref> for another commit)
//   node overworld/tests/hidden_trainers_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9993, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OLD = process.env.OLD === '1' ? 'origin/main' : process.env.OLD;
const swapped = f => OLD && /^overworld\/(\w+\.js|hoenn_lost_data\.json)$/.test(f);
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

/** the pixels a trainer paints, on a canvas of their own: how many, and how tall the picture is */
const paints = (page, x, y) => page.evaluate((x, y) => {
	const t = window.__ow.trainers.list.find(t => t.ev.x === x && t.ev.y === y);
	if (!t) return null;
	const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), g = c.getContext('2d');
	const ex = t.exclaim; t.exclaim = 0; t.draw(g, t.px - 24, t.py - 32); t.exclaim = ex;
	const d = g.getImageData(0, 0, 64, 64).data; let n = 0, brown = 0;
	for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 40) { n++; if (d[i] > d[i + 1] + 20 && d[i + 1] > d[i + 2]) brown++; }
	return { n, brown };
}, x, y);
const put = (page, map, x, y, facing) => page.evaluate(async (map, x, y, facing) => { const ow = window.__ow; await ow.moveToMap(map, x, y); ow.player.setTile(x, y); ow.player.facing = facing; }, map, x, y, facing).then(() => sleep(900));
/** what the approach goes through until the battle (or the talk) takes over */
const watch = page => page.evaluate(async () => {
	const ow = window.__ow, seen = []; const t0 = performance.now();
	while (performance.now() - t0 < 9000) {
		const p = ow.trainers.engagement?.phase; if (p && seen.at(-1) !== p) seen.push(p);
		if (ow.dialog.blocking || ow.battle.blocking || ow.cutscene.blocking) return { seen, by: 'talk' };
		await new Promise(r => setTimeout(r, 15));
	}
	return { seen, by: null };
});
const intoBattle = page => waitFor(async () => { const b = await page.evaluate(() => window.__ow.battle.blocking); if (!b) await page.keyboard.press('KeyZ'); return b; }, 12000);

const HIDDEN = {
	LavaridgeTown_Gym_1F: [[3, 14, 'ash'], [2, 15, 'ash'], [3, 10, 'ash'], [5, 2, 'ash']],
	LavaridgeTown_Gym_B1F: [[4, 18, 'ash'], [3, 6, 'ash'], [13, 17, 'ash'], [4, 16, 'ash']],
	Route113: [[29, 6, 'ash'], [71, 2, 'ash']],
	Route115: [[11, 12, 'tree']],
	Route119: [[28, 14, 'tree'], [29, 6, 'tree'], [19, 49, 'rock']],
	Route120: [[19, 28, 'tree'], [10, 72, 'rock']],
	Route123: [[138, 14, 'tree']],
};
const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 400000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--mute-audio'] });
	const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
	await page.setViewport({ width: 960, height: 640 });
	await page.evaluateOnNewDocument((st, party) => {
		if (localStorage.getItem('magepunk_mp_token_v1')) return;
		localStorage.setItem('magepunk_mp_token_v1', 'smoke-token'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_party_v1', JSON.stringify(party)); localStorage.setItem('magepunk_region', 'hoenn'); localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant', battleAnim: 'off' }));
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true }, vars: {} }));
	}, STATE, [mon('rattata')]);
	const boot = async (map, x, y) => {
		await page.goto(`http://localhost:${PORT}/overworld/index.html?map=${map}&x=${x}&y=${y}`, { waitUntil: 'domcontentloaded' });
		if (!await ready(page)) throw new Error('no boot: ' + map);
		await sleep(1800);
		for (let i = 0, idle = 0; i < 60 && idle < 4; i++) { if (await page.evaluate(() => window.__ow.dialog.blocking || window.__ow.cutscene.blocking || window.__ow.gateReport().blockedBy)) { idle = 0; await page.keyboard.press('KeyZ'); } else idle++; await sleep(150); }   // (whoever phones or calls out on arrival)
	};
	await boot('LavaridgeTown_Gym_1F', 14, 20);

	// ===== 1. who is hidden, and as what =====
	for (const [map, list] of Object.entries(HIDDEN)) {
		await page.evaluate(async map => { await window.__ow.moveToMap(map, 1, 1); }, map); await sleep(1200);
		for (const [x, y, kind] of list) {
			const p = await paints(page, x, y);
			if (kind === 'ash') A(p?.n === 0, `${map} (${x},${y}): nothing shows of a trainer buried in the ash`, p);
			else A(await page.evaluate((x, y, kind) => window.__ow.trainers.list.find(t => t.ev.x === x && t.ev.y === y)?.cover === kind, x, y, kind) && p.n > 250, `${map} (${x},${y}): a ${kind} stands where the NINJA BOY is`, p);
		}
	}

	// ===== 2. noticed from every side =====
	await page.evaluate(() => window.__ow.moveToMap('LavaridgeTown_Gym_B1F', 1, 1)); await sleep(1200);
	const sides = await page.evaluate(STEP => {
		const T = window.__ow.trainers, W = window.__ow.world, out = [];
		for (const t of T.list.filter(t => t.ev.trainer_type === 'TRAINER_TYPE_BURIED')) for (const [d, [dx, dy]] of Object.entries(STEP)) {
			if (!W.isPassable(t.tx + dx, t.ty + dy)) continue;
			const others = T.list.filter(o => o !== t).map(o => [o, o.range]); for (const [o] of others) o.range = 0;   // (two of them share a hole's side)
			out.push([t.ev.x, t.ev.y, d, T.checkSight(t.tx + dx, t.ty + dy, 0) && T.engagement.trainer === t && t.facing === d]);
			T.engagement = null; t.exclaim = 0; for (const [o, r] of others) o.range = r;
		}
		return out;
	}, STEP);
	A(sides.length > 8 && sides.every(s => s[3]), `B1F's four notice you from every side there is to stand on (${sides.length})`, sides);

	// ...and with the keys: beside JEFF, from his left
	const beside = sides.find(s => s[0] === 13 && s[1] === 17 && s[2] !== 'down');
	{
		const [dx, dy] = STEP[beside[2]], at = [13 + dx, 17 + dy];
		const from = await page.evaluate((x, y) => { const W = window.__ow.world; return [[0, 1, 'up'], [0, -1, 'down'], [1, 0, 'left'], [-1, 0, 'right']].map(([a, b, f]) => [x + a, y + b, f]).find(([a, b]) => W.isPassable(a, b) && !window.__ow.player.blocked(a, b) && Math.abs(a - 13) + Math.abs(b - 17) > 1); }, ...at);
		await put(page, 'LavaridgeTown_Gym_B1F', ...from);
		await shoot(page, 'ash-hidden');
		await page.keyboard.down({ up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[from[2]]);
		await waitFor(() => page.evaluate(() => window.__ow.trainers.engaging), 4000);
		await page.keyboard.up({ up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }[from[2]]);
		const w = watch(page);
		if (SHOTS) { await waitFor(() => page.evaluate(() => window.__ow.trainers.engagement?.trainer.reveal > 0.35), 4000); await shoot(page, 'ash-out'); }
		const r = await w;
		A(r.seen.join() === 'exclaim,reveal,walk' && r.by, 'step beside JEFF: he notices, comes up through the ash, and speaks', r);
		A((await paints(page, 13, 17))?.n > 60, '...and there he is');
		await shoot(page, 'ash-speaks');
		A(await intoBattle(page), '...and battles');
	}

	// ===== a NINJA BOY =====
	await boot('Route120', 18, 30);
	{
		const board = await paints(page, 19, 28);
		await page.evaluate(() => { const P = window.__ow.player; P.setTile(18, 30); P.facing = 'right'; for (const t of window.__ow.trainers.list) if (t.ev.x !== 19 || t.ev.y !== 28) t.range = 0; });
		await sleep(400); await shoot(page, 'tree-hidden');
		await page.keyboard.down('ArrowRight'); await waitFor(() => page.evaluate(() => window.__ow.trainers.engaging), 4000); await page.keyboard.up('ArrowRight');
		const w = watch(page);
		if (SHOTS) { await waitFor(() => page.evaluate(() => window.__ow.trainers.engagement?.trainer.reveal > 0.55), 4000); await shoot(page, 'tree-falls'); }
		const r = await w, boy = await paints(page, 19, 28);
		A(r.seen.join() === 'exclaim,reveal,walk' && r.by, 'walk into RILEY\'s sight: he notices, lets the tree fall, and walks up', r);
		A(board && boy && boy.n < board.n * 0.8 && boy.n > 60, '...and no tree is left', { board, boy });
		A(await intoBattle(page), '...and battles');
	}

	// ===== talked to from the side =====
	await boot('Route120', 10, 76);
	{
		const side = await page.evaluate(() => { const ow = window.__ow, W = ow.world, P = ow.player; for (const [dx, f] of [[1, 'left'], [-1, 'right']]) if (W.isPassable(10 + dx, 72) && !P.blocked(10 + dx, 72)) { P.setTile(10 + dx, 72); P.facing = f; return f; } return null; });
		await sleep(400); await shoot(page, 'rock-hidden');
		const w = watch(page); await page.keyboard.press('KeyZ');
		const r = await w;
		A(side && r.seen[0] === 'reveal' && r.by, 'press A at KEIGO\'s boulder: out he comes, then he speaks', { side, r });
		await shoot(page, 'rock-speaks');
	}

	// ===== 3. beaten: nothing to hide from =====
	await boot('LavaridgeTown_Gym_1F', 14, 20);
	await page.evaluate(() => { const T = window.__ow.trainers; for (const t of T.list) T.markDefeated(t); });
	await boot('LavaridgeTown_Gym_1F', 14, 20);
	const shown = []; for (const [x, y] of HIDDEN.LavaridgeTown_Gym_1F) shown.push((await paints(page, x, y))?.n);
	A(shown.every(n => n > 60), 'beaten, they stand in the open from then on, after a reload too', shown);

	// ===== 4. an approach that got stuck =====
	await boot('Route115', 11, 20);
	const let_ = await page.evaluate(() => { const T = window.__ow.trainers, t = T.list.find(t => t.ev.x === 11 && t.ev.y === 12); T.checkSight(11, 13, 0); T.letGo?.(); return { engaging: T.engaging, cover: t.cover }; });
	A(!let_.engaging && let_.cover === null, 'a stuck approach that is let go leaves nobody half hidden', let_);
	A(errors.length === 0, 'no page error', errors.slice(0, 3));
} catch (e) { A(false, 'harness: ' + e.message, e.stack); }
finally { await browser?.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
