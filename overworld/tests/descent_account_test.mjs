// descent_account_test.mjs — Descent: the camp on the account (plan section 13), over the REAL server handler
// (server/mp.mjs, bundled like the dev server, over sqlite), then in two browsers signed in as the same player.
//   merge     two camps become one and nothing either has is lost: what was seen, who is at camp, the tunnels, the
//             bests; the digger's fund is the fuller of two that have dug as far; this device's choice of adventurer stands
//   server    a put is merged into the stored camp and can not take anything from it; the same camp again writes
//             nothing; junk, and a camp of a newer format, are refused; a stored camp of a newer format is never
//             written over; a guest can not put; one player's camp is not another's
//   page      what one device earns (an adventurer freed, a Codex entry) is there on a second device after it opens,
//             and the second device's own finds reach the first; a guest's camp stays on the device
//   node overworld/tests/descent_account_test.mjs
import fs from 'fs';
import os from 'os';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const PORT = 8674;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(150); } return false; }

// ---------- the real handler over sqlite ----------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql), bound = []; const api = { bind(...a) { bound.length = 0; bound.push(...a); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-descent-camp-')), 'mp.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
const { default: handler } = await import(pathToFileURL(bundle).href);
let ipN = 0;
const call = async (action, body = {}, token) => (await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.9.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) }), { MP_DB })).json();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const published = [];
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		try { const b = JSON.parse(raw); if (b.action === 'publish-descent') published.push(b); } catch { /* not JSON */ }
		const request = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.8.0.' + (req.socket.remotePort % 250 + 1), ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}) }, body: raw });
		try { const r = await handler(request, { MP_DB }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); } catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
		return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const tokens = {};
for (const n of ['alice', 'bob', 'carol']) tokens[n] = (await call('register', { username: n, password: 'descent-e2e-pass' })).token;

const CP = await import(pathToFileURL(path.join(ROOT, 'descent/js/camp.js')).href);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox'] });
async function open(url, who, camp) {
	const ctx = await browser.createBrowserContext();
	const page = await ctx.newPage();
	await page.setViewport({ width: 1280, height: 800 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	const st = who ? ((await call('state', {}, tokens[who])).state || { username: who }) : null;
	await page.evaluateOnNewDocument((tok, st, camp) => { try { localStorage.setItem('micatro_sfx', '0'); if (camp && !localStorage.getItem('magepunk_descent_camp_v1')) localStorage.setItem('magepunk_descent_camp_v1', camp); if (tok) { localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); } } catch { /* ignore */ } }, who ? tokens[who] : null, st, camp || '');
	await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__descent, { timeout: 30000 });
	const t = { ctx, page, errors, D: (fn, ...a) => page.evaluate(fn, ...a) };
	t.frames = (n = 3) => page.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
	t.synced = (n = 1) => page.waitForFunction((n) => window.__descent.campSynced() >= n, { timeout: 15000 }, n).then(() => true).catch(() => false);
	return t;
}
const camp = (more) => ({ ...CP.blankCamp(), ...more });

try {
	// ---------- merging
	{
		const a = camp({ seen: { rat: 1, roots: 1 }, runs: 5, wins: 0, best: { gold: 9000, level: 4, short: 0 }, chars: [0, 2], char: 2, dig: { gold: 4000, pots: 1, open: 0 } });
		const b = camp({ seen: { maw: 1, roots: 1 }, runs: 3, wins: 1, best: { gold: 2000, level: 11, short: 7000 }, chars: [0, 1], char: 1, dig: { gold: 500, pots: 2, open: 1 } });
		const m = CP.mergeCamp(a, b), m2 = CP.mergeCamp(b, a);
		A(J(Object.keys(m.seen).sort()) === '["maw","rat","roots"]' && J(m.chars) === '[0,1,2]' && m.runs === 5 && m.wins === 1 && J(m.best) === J({ gold: 9000, level: 11, short: 7000 }) && m.dig.open === 1 && m.dig.pots === 3, 'merge: what either camp has seen, freed, dug or scored is kept', J(m));
		A(m.char === 2 && m2.char === 1 && m.dig.gold === 500 && m2.dig.gold === 500, 'merge: this device\'s choice of adventurer stands; the fund is that of the camp that has dug as far (it has paid for it)', J([m.char, m2.char, m.dig.gold]));
		const c = camp({ dig: { gold: 8000, pots: 0, open: 0 } }), d = camp({ dig: { gold: 6000, pots: 0, open: 0 } });
		A(CP.mergeCamp(c, d).dig.gold === 8000 && J(CP.mergeCamp(m, m)) === J(m) && J(CP.mergeCamp(m, CP.blankCamp())) === J(m), 'merge: of two that have dug as far, the fuller fund; merging a camp with itself or with nothing changes nothing');
		A(CP.cleanCamp(null) === null && CP.cleanCamp([]) === null && CP.cleanCamp({ seen: {} }) === null && CP.cleanCamp({ v: CP.CAMP_FORMAT + 1 }) === null && J(CP.cleanCamp({ v: 1, seen: { rat: 1, 'BAD KEY': 1, x: 1 }, chars: [3, 9], char: 9, runs: -4, dig: { gold: 1e30, open: 7 } })) === J(camp({ seen: { rat: 1 }, chars: [0, 3], dig: { gold: 1e9, pots: 0, open: 3 } })), 'clean: junk and a newer format are not camps; odd fields are dropped or bounded', J(CP.cleanCamp({ v: 1, seen: { rat: 1, 'BAD KEY': 1, x: 1 }, chars: [3, 9], char: 9, runs: -4, dig: { gold: 1e30, open: 7 } })));
	}

	// ---------- the server
	{
		const none = await call('descent-camp-get', {}, tokens.alice);
		const p1 = await call('descent-camp-put', { camp: camp({ seen: { rat: 1 }, chars: [0, 1], runs: 2, best: { gold: 5000, level: 3, short: 0 } }) }, tokens.alice);
		const p2 = await call('descent-camp-put', { camp: camp({ seen: { maw: 1 }, runs: 1 }) }, tokens.alice);   // a second, emptier device
		const got = await call('descent-camp-get', {}, tokens.alice);
		A(none.camp === null && none.rev === 0 && p1.ok && p1.rev === 1 && p2.ok && p2.rev === 2 && J(p2.camp.chars) === '[0,1]' && p2.camp.seen.rat === 1 && p2.camp.seen.maw === 1 && p2.camp.runs === 2 && p2.camp.best.gold === 5000 && J(got.camp) === J(p2.camp) && got.rev === 2, 'server: a put is merged into the stored camp: an emptier device adds what it has and takes nothing away', J([p1.rev, p2.camp]));
		const p3 = await call('descent-camp-put', { camp: camp({ seen: { maw: 1 } }) }, tokens.alice);
		A(p3.ok && p3.rev === 2 && J(p3.camp) === J(p2.camp), 'server: a camp with nothing new writes nothing (the same rev)', J([p3.rev]));
		const bad = [await call('descent-camp-put', { camp: 'x' }, tokens.alice), await call('descent-camp-put', {}, tokens.alice), await call('descent-camp-put', { camp: { v: CP.CAMP_FORMAT + 1, seen: {} } }, tokens.alice), await call('descent-camp-put', { camp: camp({}) })];
		const after = await call('descent-camp-get', {}, tokens.alice), bobs = await call('descent-camp-get', {}, tokens.bob);
		A(bad.every((r) => r.error) && J(after.camp) === J(p2.camp) && after.rev === 2 && bobs.camp === null, 'server: junk, a newer format and a guest are refused, and nothing is written; another player has their own camp', J(bad.map((r) => r.error)));
		// a stored camp of a newer format is never written over
		const future = J({ rev: 7, camp: { v: CP.CAMP_FORMAT + 1, seen: { rat: 1 }, more: 'from the future' }, updated_at: 1 });
		sqlite.prepare('INSERT OR REPLACE INTO mp_store (key, value, updated_at) VALUES (?, ?, ?)').run('ds:carol:camp', future, 1);
		const blocked = await call('descent-camp-put', { camp: camp({ seen: { rat: 1 } }) }, tokens.carol);
		const still = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get('ds:carol:camp').value;
		A(blocked.error && !blocked.ok && still === future, 'server: a stored camp of a newer format is never written over', J([blocked, still === future]));
	}

	// ---------- two devices, one player
	{
		tokens.erin = (await call('register', { username: 'erin', password: 'descent-e2e-pass' })).token;
		const one = await open('/descent/?seed=7', 'erin');
		const s0 = await one.synced(1);
		const freed = await one.D(async () => { const d = window.__descent, s = d.state(), HM = await import('/descent/js/harm.js'), TH = await import('/descent/js/things.js'); d.pause(); TH.addThing(s, 'maw', s.p.x + 30 * 256, s.p.y, 0); d.tick(20, ''); s.rescued = 1; s.p.gold = 6000; HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true }); d.resume(); await new Promise((r) => setTimeout(r, 400)); return { chars: d.camp().chars, maw: d.camp().seen.maw }; });
		const up = await waitFor(async () => { const r = await call('descent-camp-get', {}, tokens.erin); return r.camp && r.camp.chars.includes(1) && r.camp.seen.maw === 1 && r.camp.dig.gold === 6000; }, 10000);
		A(s0 && J(freed.chars) === '[0,1]' && freed.maw === 1 && up, 'page: signed in, what a run earned (an adventurer freed, a Codex entry, gold for the digger) reaches the account', J([s0, freed, up]));
		// a second device: an empty camp of its own, with one find of its own
		const two = await open('/descent/', 'erin', J(camp({ seen: { eel: 1 } })));
		const s2 = await two.synced(1);
		const there = await two.D(() => { const d = window.__descent, c = d.camp(); return { chars: c.chars, maw: c.seen.maw, eel: c.seen.eel, gold: c.dig.gold, runs: c.runs, saved: JSON.parse(localStorage.getItem('magepunk_descent_camp_v1')).chars, btn: document.getElementById('ds-codex-btn').textContent }; });
		await two.D(() => document.getElementById('ds-char-btn').click()); await two.frames(2);
		const rows = await two.D(() => [...document.querySelectorAll('#ds-list-rows button')].map((b) => b.textContent));
		A(s2 && J(there.chars) === '[0,1]' && there.maw === 1 && there.eel === 1 && there.gold === 6000 && there.runs === 1 && J(there.saved) === '[0,1]' && /The Lamplighter/.test(rows[1]) && !/· 0 of/.test(there.btn), 'page: on a second device the camp is there after it opens (the Lamplighter can be picked), with that device\'s own finds kept', J([there, rows]));
		// and the second device's find reaches the first, after a reload
		const again = await open('/descent/', 'erin');
		// (a new context: an empty device again. What it shows is the account's)
		const s3 = await again.synced(1);
		const both = await again.D(() => { const c = window.__descent.camp(); return { eel: c.seen.eel, maw: c.seen.maw, chars: c.chars }; });
		A(s3 && both.eel === 1 && both.maw === 1 && J(both.chars) === '[0,1]', 'page: and what the second device found is on the account for the next', J(both));
		// a guest: nothing is sent
		const g = await open('/descent/', null, J(camp({ seen: { rat: 1 } })));
		await g.frames(6); await sleep(600);
		const guest = await g.D(() => ({ synced: window.__descent.campSynced(), seen: Object.keys(window.__descent.camp().seen) }));
		A(guest.synced === 0 && J(guest.seen) === '["rat"]' && one.errors.length === 0 && two.errors.length === 0 && again.errors.length === 0 && g.errors.length === 0, 'page: a guest\'s camp stays on the device; no errors', J([guest, one.errors.slice(0, 2), two.errors.slice(0, 2)]));
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
