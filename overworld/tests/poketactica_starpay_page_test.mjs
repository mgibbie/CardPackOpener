// poketactica_starpay_page_test.mjs — STARS ARE EARNED ON THE ACCOUNT, in a real browser, for Poketactica battles
// (poketactica/js/starpay.js, server/starpay.mjs tacticaBattle; owner, 2026-12-10). Against the REAL server handler over
// sqlite:
//   * a signed-in player wins the first Story map for real: the result sends the battle's own record, the server builds
//     that map's battle again, replays the record, and pays exactly what the page worked out;
//   * a guest wins the same map: no stars, and the battle's record is kept on the device; the same browser then signs
//     in, the record is sent, refereed, and its first clear paid ("Pay on sign-in").
// (These two were in poketactica_td_live_test, and made it too long for the gate's 300 s a suite: split out, 2026-12-11.)
//   node overworld/tests/poketactica_starpay_page_test.mjs
import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';
import puppeteer from 'puppeteer-core';
import * as TD from '../../poketactica/js/td/sim.js';
import { tdRecipe, validTdRecipe, tdDriver, tdRunTo } from '../../poketactica/js/td/replay.js';
import { tdRewards, applyTdRewards, startWaves, TD_STAR_RATE } from '../../poketactica/js/td/rewards.js';
import { tdMapById } from '../../poketactica/js/td/maps.js';
import { packRecipe, unpackRecipe, validRecipe, slimFig } from '../../poketactica/js/replay.js';
import * as FC from '../../poketactica/js/figcol.js';
import { makeFigurine, equip } from '../../poketactica/js/figurine.js';
import { makeRng } from '../rules/rng.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 8975;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null && extra !== '' ? '  ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 400) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(150); } return false; }
const J = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const data = { species: J('overworld/data/species_battle.json'), abilities: J('overworld/data/species_abilities.json'), extra: J('overworld/data/species_extra.json'),
	moves: J('overworld/data/moves_battle.json'), shapes: J('poketactica/data/move_shapes.json'), abilityShapes: J('poketactica/data/ability_shapes.json') };
const fig = (sp, lv, moves, id) => { let f = makeFigurine(sp, lv, makeRng(sp + lv), data, { id: id || sp + '-tdl', shinyRate: 0 }); const pool = [...f.pool, ...moves.filter((m) => !f.pool.some((p) => p.id === m)).map((x) => ({ id: x, lv: 1, xp: 0 }))]; return equip({ ...f, pool }, moves); };

// ---------------------------------------------------------------- the real handler over sqlite
// (what the server reads from the site itself to referee a battle: here, this checkout's files)
const MP_STATIC = async (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const st = sqlite.prepare(sql); const b = []; const api = { bind(...a) { b.length = 0; b.push(...a); return api; }, async first() { return st.get(...b) ?? null; }, async run() { return st.run(...b); }, async all() { return { results: st.all(...b) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-pttd-')), 'mp.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
const { default: handler } = await import(pathToFileURL(bundle).href);
let ipN = 0;
const call = async (action, body = {}, token) => {
	const res = await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.7.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) }), { MP_DB, MP_STATIC });
	return res.json();
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		const request = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.8.0.' + (req.socket.remotePort % 250 + 1), ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}) }, body: raw });
		try { const r = await handler(request, { MP_DB, MP_STATIC }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); } catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
		return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const tokens = {};
for (const n of ['alice', 'bob']) tokens[n] = (await call('register', { username: n, password: 'poketactica-td-pass' })).token;
await call('add-friend', { username: 'alice' }, tokens.bob);
await call('add-friend', { username: 'bob' }, tokens.alice);
const stateOf = async (n) => (await call('state', {}, tokens[n])).state || { username: n };
const mk = (sp, lv, moves) => ({ v: 1, id: sp + '-e2e', species: sp, level: lv, exp: 0, ability: null, shiny: false, pool: moves.map((id) => ({ id, lv: 1, xp: 0 })), equipped: moves });
const FIGS = JSON.stringify({ v: 1, starters: true, figs: Object.fromEntries([mk('pikachu', 40, ['thunderbolt']), mk('charizard', 40, ['flamethrower']), mk('blastoise', 40, ['surf'])].map((f) => [f.id, f])) });

let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
	const open = async (who, url, figs = null) => {
		const ctx = await browser.createBrowserContext();
		const page = await ctx.newPage();
		await page.setViewport({ width: 1280, height: 800 });
		const errors = []; page.on('pageerror', (e) => errors.push(e.message));
		const st = who ? await stateOf(who) : null;
		await page.evaluateOnNewDocument((tok, st, figs) => {
			try {
				localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('magepunk_poketactica_perma_v1', '1'); localStorage.setItem('magepunk_poketactica_tdcoach_v1', 'done');
				if (tok) { localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); }
				if (figs && !sessionStorage.getItem('seeded')) { localStorage.setItem('magepunk_poketactica_figs_v1', figs); sessionStorage.setItem('seeded', '1'); }
			} catch { /* ignore */ }
		}, who ? tokens[who] : null, st, figs);
		const load = async (u = url) => { await page.goto(`http://localhost:${PORT}${u}`, { waitUntil: 'domcontentloaded' }); await waitFor(() => page.evaluate(() => !!(window.__poketactica && window.__poketactica.ready)), 60000); await sleep(400); };
		await load();
		const E = (fn, ...a) => page.evaluate(fn, ...a);
		const key = async (k, ms = 250) => { await page.keyboard.press(k); await sleep(ms); };
		const focus = () => E(() => window.__poketactica.hub.focusLabel());
		const keyTo = async (re) => { for (let i = 0; i < 30; i++) { const f = await focus(); if (f && re.test(f)) { await key('KeyZ', 500); return true; } await key(i < 15 ? 'ArrowDown' : 'ArrowUp', 70); } return false; };
		const td = () => E(() => { const T = window.__poketactica; if (!T.td.T.S) return null; const v = T.td.view(); return { tick: v.tick, wave: v.wave, cleared: v.cleared, towers: v.towers.length, over: v.over, hash: T.td.hash(), mode: T.td.T.mode, paused: T.td.T.paused, speed: T.td.T.speed, ended: !!T.td.T.ended, resyncs: T.td.T.resyncs || 0, target: T.td.T.target }; });
		return { page, errors, E, key, keyTo, focus, td, load };
	};

	// ---- alice: the camp's Tower Defense screens, by keyboard
	const alice = await open('alice', '/poketactica/', FIGS);
	// ---------------------------------------------------------------- A BATTLE IS REFEREED (owner, 2026-12-10: "Replay to confirm")
	// alice (signed in) plays the first Story map for real; its results send the battle's own record, the server builds that
	// map's battle again, plays the record and pays what it works out
	{
		const before = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get('starpay:alice'), by0 = before ? (JSON.parse(before.value).by.tactica || 0) : 0;
		const winMap = async (mapId) => {
			const T = window.__poketactica, P = T.P, B = T.B;
			const idle = () => new Promise((r) => { const k = () => (!P.busy ? r() : setTimeout(k, 30)); k(); });
			T.start({ kind: 'map', id: mapId }); await idle();
			const go = async (a) => { const r = T.act(a); await idle(); return r && r.ok; };
			for (let turn = 0; turn < 40 && !P.S.over; turn++) {
				for (const u of P.S.units.filter((x) => x.side === 'p' && x.hp > 0 && x.x == null)) if (!B.unitAt(P.S, P.S.map.base.x, P.S.map.base.y)) await go({ t: 'deploy', uid: u.uid });
				for (const u of B.onMap(P.S, 'p')) {
					if (P.S.over) break;
					const foes = B.onMap(P.S, 'e'); if (!foes.length) break;
					const near = (x, y) => Math.min(...foes.map((f) => Math.abs(f.x - x) + Math.abs(f.y - y)));
					if (!u.moved) { const tiles = [...B.moveTiles(P.S, u).values()].sort((x, y) => near(x.x, x.y) - near(y.x, y.y)); if (tiles[0] && (tiles[0].x !== u.x || tiles[0].y !== u.y)) await go({ t: 'move', uid: u.uid, x: tiles[0].x, y: tiles[0].y }); }
					if (!u.acted) { let done = false; for (const mid of u.fig.equipped) { for (const f of foes) if (await go({ t: 'attack', uid: u.uid, move: mid, x: f.x, y: f.y })) { done = true; break; } if (done) break; } }
				}
				if (P.S.queue.length) await go({ t: 'execute' });
				if (!P.S.over) await go({ t: 'end' });
			}
			return { over: P.S.over, acts: P.actions.length };
		};
		const fought = await alice.E(winMap, 'c1-1');
		A(fought.over === 'won' && fought.acts > 3, 'alice wins the first Story map, played for real (' + fought.acts + ' actions)', JSON.stringify(fought));
		const got = await waitFor(() => alice.E(() => { const p = window.__poketactica.pay(); return !!p && p.report === window.__poketactica.P.report && p.state === 'paid'; }), 15000);
		const pd = await alice.E(() => { const p = window.__poketactica.pay() || {}; return { worth: p.worth, paid: p.paid, state: p.state, why: p.why, first: !!(window.__poketactica.P.report && window.__poketactica.P.report.first) }; });
		const after = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get('starpay:alice'), sp = after ? JSON.parse(after.value) : null;
		A(got && pd.first && pd.worth >= 20 && pd.paid === pd.worth && sp && sp.by.tactica - by0 === pd.paid && (sp.once || []).includes('tactica:map:c1-1') && !sp.unv, 'stars: the server refereed it (the map\'s battle built again, the record replayed) and paid the same ' + pd.worth + ' stars the page worked out: the first clear and the Bonus Gauge; the account remembers the first clear', JSON.stringify([pd, sp && sp.by, sp && sp.once, sp && sp.unv]));
		// A GUEST'S FIRST CLEAR WAITS FOR THE ACCOUNT (owner, 2026-12-10: "Pay on sign-in"). A guest wins the first Story map: no stars,
		// and the battle's record is kept on the device. The same browser then signs in as bob: the record is sent, the server
		// referees it, and the first clear is paid (the Bonus Gauge of a guest's battle is not)
		const g = await open(null, '/poketactica/', FIGS);
		const gw = await g.E(winMap, 'c1-1');
		const kept = await waitFor(() => g.E(() => window.__poketactica.owed().length === 1), 8000);
		const owed = await g.E(() => ({ n: window.__poketactica.owed().length, stars: (window.__poketactica.owed()[0] || {}).stars, what: (window.__poketactica.owed()[0] || {}).what, wallet: window.__poketactica.wallet(), pay: (window.__poketactica.pay() || {}).state, toast: document.getElementById('toast').textContent }));
		A(gw.over === 'won' && kept && owed.stars >= 20 && owed.what.t === 'map' && owed.what.id === 'c1-1' && owed.wallet === 0 && owed.pay === 'guest' && /This first clear is kept: sign in and its \d+ ★ are paid/.test(owed.toast), 'a guest wins the first Story map: no stars, and its first clear (' + owed.stars + ' ★) is kept on the device with the battle\'s record, and the guest is told', JSON.stringify(owed));
		const bobState = await stateOf('bob');
		await g.page.evaluate((tok, st) => { localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); }, tokens.bob, bobState);
		await g.page.reload({ waitUntil: 'domcontentloaded' }); await waitFor(() => g.page.evaluate(() => !!(window.__poketactica && window.__poketactica.ready)), 60000);
		const sent = await waitFor(() => g.E(() => window.__poketactica.owed().length === 0), 15000);
		const bobRow = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get('starpay:bob'), bp = bobRow ? JSON.parse(bobRow.value) : null;
		A(sent && bp && bp.by.tactica === owed.stars && (bp.once || []).includes('tactica:map:c1-1') && await g.E(() => window.__poketactica.wallet()) >= owed.stars, 'signed in on that browser as bob: the kept record is sent, the server referees it and pays the first clear (' + owed.stars + ' ★) to his account, once; nothing is left waiting', JSON.stringify([bp && bp.by, bp && bp.once]));
		A(!g.errors.length, 'the guest page: no errors', JSON.stringify(g.errors.slice(0, 2)));
	}
} catch (e) { A(false, 'the run threw', e && e.stack); } finally { if (browser) await browser.close(); server.close(); }
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
