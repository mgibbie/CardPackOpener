// pocketenhanced_spectate_e2e_test.mjs — a friend watches a live Pocket Enhanced match, end to end, the way Micatro /
// Scoundrel / Pair of Pears spectating works: the REAL server handler (server/mp.mjs, bundled like the dev server, over
// sqlite) behind a static server, headless browsers:
//   alice plays /pocketenhanced/ signed in (publisher: publish-pocket, presence 'pocket:<label>'),
//   bob watches /pocketenhanced/?spectate=alice (pocket-state).
// Asserts bob's table converges on alice's after her turns and the computer players', bob is never sent anybody's
// hand or any deck (not in the page, not in the server's row), a spectator can read a card and change nothing, the
// watcher count reaches alice, bob's Live now hub routes Watch here, a stranger can't watch, and the end of the match
// reaches bob and drops alice off the live list.
//   node overworld/tests/pocketenhanced_spectate_e2e_test.mjs      (screenshots: POCKET_SHOTS=<dir>)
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
const SHOTS = process.env.POCKET_SHOTS || null;
const PORT = 8672;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(150); } return false; }
// every /api/mp call the pages make, by action (the publisher is a BEACON while nobody watches: the site pays per request)
const apiLog = [];
const noteApi = (raw, auth) => { try { apiLog.push({ action: String(JSON.parse(raw).action), auth: String(auth || ''), at: Date.now() }); } catch { /* not JSON */ } };
const callsSince = (action, t0, token) => apiLog.filter((h) => h.action === action && h.at >= t0 && (!token || h.auth === 'Bearer ' + token)).length;

// ---------- the real handler over sqlite ----------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = {
	prepare(sql) {
		const stmt = sqlite.prepare(sql);
		const bound = [];
		const api = {
			bind(...args) { bound.length = 0; bound.push(...args); return api; },
			async first() { return stmt.get(...bound) ?? null; },
			async run() { return stmt.run(...bound); },
			async all() { return { results: stmt.all(...bound) }; },
		};
		return api;
	},
};
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-pocket-e2e-')), 'mp.bundle.mjs');
buildSync({
	entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle,
	banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent',
});
const { default: handler } = await import(pathToFileURL(bundle).href);
let ipN = 0;
const call = async (action, body = {}, token) => {
	const req = new Request('http://localhost/api/mp', {
		method: 'POST',
		headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.9.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) },
		body: JSON.stringify({ action, ...body }),
	});
	const res = await handler(req, { MP_DB });
	return res.json();
};

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg', '.ttf': 'font/ttf', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		noteApi(raw, req.headers.authorization);
		const ip = req.headers['x-test-ip'] || ('10.8.0.' + (req.socket.remotePort % 250 + 1));
		const request = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip, ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}) }, body: raw });
		try {
			const r = await handler(request, { MP_DB });
			res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text());
		} catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
		return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));

// ---------- accounts ----------
const tokens = {};
for (const n of ['alice', 'bob', 'carol', 'dave']) tokens[n] = (await call('register', { username: n, password: 'pocket-e2e-pass' })).token;
await call('add-friend', { username: 'alice' }, tokens.bob);
await call('add-friend', { username: 'bob' }, tokens.alice);
A(tokens.alice && tokens.bob && tokens.carol, 'three real accounts; alice and bob are friends');
const stateOf = async (n) => (await call('state', {}, tokens[n])).state || { username: n };

// ---------- the server actions on their own ----------
{
	const pub = await call('publish-pocket', { seq: 1, label: 'Pocket Enhanced · Turn 1 · 0–0', snapshot: { game: 'pocket', n: 0, you: 0, view: { players: [] } } }, tokens.carol);
	A(pub.ok, 'publish-pocket accepts a signed-in player');
	const strangers = await call('pocket-state', { username: 'carol' }, tokens.alice);
	A(strangers.error && /friend/.test(strangers.error), "a stranger can't read the match (friends only)", JSON.stringify(strangers));
	const anon = await call('publish-pocket', { seq: 1, label: 'x' });
	A(!!anon.error, 'publishing needs an account', JSON.stringify(anon));
	A((await call('micatro-state', { username: 'carol' }, tokens.carol)).snapshot == null && (await call('pears-state', { username: 'carol' }, tokens.carol)).snapshot == null && !!sqlite.prepare("SELECT key FROM mp_store WHERE key = 'pocketstate:carol'").get(), 'a Pocket Enhanced match has its own row (not a Micatro or Pair of Pears run)');
	await call('publish-pocket', { seq: 2, label: 'x', over: true }, tokens.carol);
	// a finished match's replay on the account (owner, 2026-11-19: "every single mode of every game has spectation and replays")
	const { packString } = await import(pathToFileURL(path.join(ROOT, 'battlecards/codec.js')).href);
	const good = await packString(JSON.stringify({ v: 1, config: { seed: 's', players: [{ name: 'carol' }, { name: 'Blue' }] }, actions: [{ t: 'execute' }] }));
	const put = await call('pocket-replay-put', { code: good, meta: { kind: 'Match', players: [{ name: 'carol', points: 3 }, { name: 'Blue<b>', points: 1 }], winner: 'carol', turns: 9 } }, tokens.carol);
	const got = /^[a-f0-9]{8}$/.test(put.id || '') ? await call('pocket-replay-get', { id: put.id }) : {};
	A(got.code === good && got.by === 'carol' && got.meta.players[1].name === 'Blueb' && got.meta.turns === 9, 'pocket-replay-put keeps a match replay on the account; pocket-replay-get reads it back, signed in or not', JSON.stringify({ put, meta: got.meta }));
	const junk = [await call('pocket-replay-put', { code: 'nope' }, tokens.carol), await call('pocket-replay-put', { code: await packString('{"v":1,"config":{"players":[]},"actions":[]}') }, tokens.carol), await call('pocket-replay-put', { code: good }), await call('pocket-replay-get', { id: 'ZZ' })];
	A(junk.every(r => r.error), 'junk is refused: not a code, not a match, no account, a bad id', JSON.stringify(junk));
}

let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
	const open = async (who, url, vp = { width: 1600, height: 900, deviceScaleFactor: 1 }) => {
		const ctx = await browser.createBrowserContext();
		const page = await ctx.newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push('pageerr: ' + e.message));
		const st = await stateOf(who);
		await page.evaluateOnNewDocument((tok, st) => {
			try {
				localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('micatro_music', '0');
				localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
			} catch { /* ignore */ }
		}, tokens[who], st);
		await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
		return { page, errors };
	};
	const ready = (page) => waitFor(() => page.evaluate(() => !!(window.__pocket && window.__pocket.ready)), 30000);
	// what both tables must agree on: every Pokémon in play, the points, whose turn, the counts, the last log line
	const sig = (page) => page.evaluate(() => {
		const v = window.__pocket.view(); if (!v) return null;
		const k = (x) => (x ? [x.id, x.dmg, x.energy.join(''), x.status.join('')] : 0);
		return JSON.stringify({ ph: v.phase, t: v.turn, c: v.current, o: v.over && v.over.winner, p: v.players.map((p) => [p.points, p.eliminated, p.handCount, p.deck, p.discard.length, p.active.map(k), p.bench.map(k)]), l: v.log.length ? v.log[v.log.length - 1].n : -1 });
	});
	const drawn = (page) => page.evaluate(() => [...document.querySelectorAll('.pe-table .pe-poke:not(.empty)')].map((e) => e.dataset.k + '=' + e.querySelector('.hpn').textContent).sort().join(','));

	// alice starts a 3-player match (signed in) and sets up
	const alice = await open('alice', '/pocketenhanced/?seed=live-a');
	A(await ready(alice.page), 'alice: game ready (signed in)');
	await alice.page.evaluate(async () => {
		const P = window.__pocket; P.fast(); P.start({ players: 3, starter: 'charizard' });
		const { nextAction } = await import('/pocketenhanced/js/ai.js');
		P.act(nextAction(P.engine.view(P.state(), 0)));
	});
	A(await alice.page.evaluate(() => window.__pocket.live().publishing), 'a signed-in player\'s match is broadcast');
	const live = await waitFor(async () => { const r = await call('live-friends', {}, tokens.bob); return (r.live || []).some((f) => f.username === 'alice' && f.kind === 'pocket' && /^Pocket Enhanced · /.test(f.label)); }, 12000);
	A(live, "bob's live-friends lists alice with kind 'pocket' and her progress label", JSON.stringify(await call('live-friends', {}, tokens.bob)).slice(0, 300));
	const af = ((await call('friends', {}, tokens.bob)).friends || []).find((f) => f.username === 'alice');
	A(af && /^pocket:Pocket Enhanced · /.test(af.status), "alice's presence status is 'pocket:<label>' (the top bar's Friends tab)", JSON.stringify(af));
	A(!((await call('live-friends', {}, tokens.carol)).live || []).some((f) => f.username === 'alice'), "a stranger's live list doesn't show alice");

	// what the server holds for spectators has nobody's hand and no deck
	const raw = await call('pocket-state', { username: 'alice' }, tokens.bob);
	A(raw.snapshot && raw.snapshot.view.players.length === 3 && raw.snapshot.view.players.every((p) => p.hand === null && typeof p.deck === 'number' && p.handCount >= 0), 'the published view has no hand (not even the player\'s own) and only the SIZE of each deck');

	// bob watches
	const bob = await open('bob', '/pocketenhanced/?spectate=alice');
	A(await ready(bob.page), 'bob: spectator ready');
	const conv = async (label) => {
		let target = null;
		const ok = await waitFor(async () => { target = await sig(alice.page); return (await sig(bob.page)) === target; }, 20000);
		A(ok, `bob converges on alice's table: ${label}`, ok ? '' : `\n   alice ${target}\n   bob   ${await sig(bob.page)}`);
		const same = await waitFor(async () => (await drawn(bob.page)) === (await drawn(alice.page)), 8000);
		A(same, `bob's table draws the same Pokémon and HP as alice's: ${label}`, same ? '' : (await drawn(alice.page)) + '\n vs ' + (await drawn(bob.page)));
		A(await bob.page.evaluate(() => window.__pocket.view().players.every((p) => p.hand === null) && !document.querySelector('.pe-hand .pe-card')), `bob has nobody's hand: ${label}`);
	};
	// (alice's turn: the computer players have stopped, so the table is still)
	const aliceTurn = () => waitFor(() => alice.page.evaluate(() => { const S = window.__pocket.state(); return S.over || (window.__pocket.idle() && ((S.pending && S.pending.seat === 0) || (!S.pending && S.current === 0))); }), 20000);
	await aliceTurn();
	await conv('the opening');
	A(await bob.page.evaluate(() => /Watching alice/.test(document.querySelector('.pe-cmd h3').textContent) && !document.querySelector('.modal') && !document.querySelector('[data-k="exec"]') && !document.querySelector('[data-k="ready"]')), 'the spectator shows "Watching alice": no menu, no Execute');
	A(await bob.page.evaluate(() => { const b = document.querySelector('.pe-me .pe-head .nm').textContent; return /alice/.test(b); }), "alice's seat is at the bottom of bob's table, as on hers");
	{
		// a spectator can read a card, and can do nothing else
		const before = await sig(alice.page);
		await bob.page.evaluate(() => { const e = document.querySelector('.pe-table .pe-poke:not(.empty)'); e.click(); });
		const insp = await bob.page.evaluate(() => ({ text: document.querySelector('.pe-insp')?.textContent || '', acts: document.querySelectorAll('.modal .pe-opt').length, acted: window.__pocket.act({ t: 'execute', seat: 0, commands: [null, null] }) }));
		await bob.page.keyboard.press('Escape'); await sleep(800);
		A(/Combat Type/.test(insp.text) && insp.acts === 0 && insp.acted === false && (await sig(alice.page)) === before, 'a spectator can read a card; nothing they press or send changes the match', JSON.stringify(insp).slice(0, 200));
	}
	if (SHOTS) { await sleep(600); await bob.page.screenshot({ path: path.join(SHOTS, 'spectator_desktop.png') }); }

	// alice plays turns (her seat by the computer player's rules, through the page's own action entry)
	const aliceTurns = (n) => alice.page.evaluate(async (turns) => {
		const { nextAction } = await import('/pocketenhanced/js/ai.js');
		const P = window.__pocket, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
		let done = 0;
		for (let i = 0; i < 20000 && done < turns; i++) {
			const S = P.state(); if (!S || S.over) return 'over';
			const mine = (S.pending && S.pending.seat === 0) || (!S.pending && S.phase === 'main' && S.current === 0);
			if (!mine || S.players[0].eliminated) { await sleep(5); continue; }
			const banned = new Set(); let ok = false, a = null;
			for (let t = 0; t < 40 && !ok; t++) { a = nextAction(P.engine.view(P.state(), 0), banned) || { t: 'execute', seat: 0, commands: [null, null] }; ok = P.act(a); if (!ok) banned.add(JSON.stringify(a)); }
			if (!ok) return 'stuck';
			if (a.t === 'execute') done++;
		}
		return done;
	}, n);
	await aliceTurns(1); await aliceTurn();
	await conv('after alice\'s turn and the computer players\' replies');
	A(await bob.page.evaluate(() => /Resolved in order: A, then B/.test(document.querySelector('.pe-log').textContent)), "bob's battle log has the Execute lines");
	const badge = await waitFor(() => alice.page.evaluate(() => /1 watching/.test((document.querySelector('.pe-watch') || {}).textContent || '')), 15000);
	A(badge, "alice's table shows 1 watching");
	await aliceTurns(2); await aliceTurn();
	await conv('two turns later');
	A(await waitFor(async () => ((await call('live-friends', {}, tokens.bob)).live || []).some((f) => f.username === 'alice' && /Turn [4-9]|Turn \d\d/.test(f.label)), 12000), "the live list follows alice's progress (the turn number)");

	// the hub's Live now list routes Watch to this game's spectator
	const hub = await open('bob', '/battlecards/start.html');
	const link = await waitFor(() => hub.page.evaluate(() => [...document.querySelectorAll('a,button')].some((el) => (el.getAttribute('href') || el.dataset.href || '').includes('/pocketenhanced/?spectate=alice'))), 15000);
	A(link, "bob's Live now hub has a Watch link to /pocketenhanced/?spectate=alice");
	A(await hub.page.evaluate(() => /Playing Pocket Enhanced/.test(document.body.innerText)), 'the hub says "Playing Pocket Enhanced"');

	// a phone spectator sees the table too
	const bobPhone = await open('bob', '/pocketenhanced/?spectate=alice', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
	await ready(bobPhone.page);
	A(await waitFor(async () => (await sig(bobPhone.page)) === (await sig(alice.page)), 20000), 'a phone spectator converges too');
	if (SHOTS) { await sleep(900); await bobPhone.page.screenshot({ path: path.join(SHOTS, 'spectator_phone.png') }); }

	// a stranger is told why they see nothing
	const carol = await open('carol', '/pocketenhanced/?spectate=alice');
	await ready(carol.page);
	A(await waitFor(() => carol.page.evaluate(() => /Only friends can watch/.test(document.body.innerText) && !window.__pocket.view()), 10000), 'a stranger opening the link sees "Only friends can watch" and no table');

	// the match ends for everyone
	const end = await aliceTurns(400);
	A(end === 'over' && await alice.page.evaluate(() => !!window.__pocket.state().over), 'alice: the match plays to its end', String(end));
	// STARS ARE EARNED ON THE ACCOUNT (owner, 2026-12-10; server/starpay.mjs): alice is signed in, so the match's stars went to
	// the server as a claim; the server paid her account and her page took in the wallet. The device counted none itself.
	{
		const sent = await waitFor(async () => (await alice.page.evaluate(() => window.__pocket.starClaims().length)) === 0 && !!sqlite.prepare("SELECT key FROM mp_store WHERE key = 'starpay:alice'").get(), 10000);
		const spRow = sqlite.prepare("SELECT value FROM mp_store WHERE key = 'starpay:alice'").get(), sp = spRow ? JSON.parse(spRow.value) : null;
		const swRow = sqlite.prepare("SELECT value FROM mp_store WHERE key = 'stars:alice'").get(), sw = swRow ? JSON.parse(swRow.value) : null;
		const mine = await alice.page.evaluate(() => window.__pocket.stars());
		A(sent && sp && [100, 200].includes(sp.by.pocket) && sw && sw.e.games0 === sp.by.pocket && mine >= sp.by.pocket, 'stars: the match\'s stars (100, or 200 for a win) were paid by the server to alice\'s account under its own counter, and her wallet shows them', JSON.stringify([sp && sp.by, sw && sw.e, mine]));
	}
	const bobOver = await waitFor(() => bob.page.evaluate(() => { const v = window.__pocket.view(); return !!(v && v.over) && /wins|No winner/.test(document.querySelector('.pe-cmd .q').textContent); }), 20000);
	A(bobOver, 'bob sees the match end and who won');
	if (SHOTS) await bob.page.screenshot({ path: path.join(SHOTS, 'spectator_desktop_over.png') });
	// ...and the replay of it: alice's is on her account, and bob's screen offers it once the match is over
	const rid = await waitFor(() => alice.page.evaluate(() => /^[a-f0-9]{8}$/.test(window.__pocket.replayId() || '')), 15000) && await alice.page.evaluate(() => window.__pocket.replayId());
	A(!!rid && (await call('pocket-replay-get', { id: rid })).code, "the finished match's replay is kept on alice's account", String(rid));
	A(await waitFor(() => bob.page.evaluate(() => !!document.querySelector('[data-k="specreplay"]')), 15000), 'the spectator is offered "Watch the replay" when the match is over');
	{
		const won = await alice.page.evaluate(() => { const v = window.__pocket.view(); return v.over.winner != null ? v.players[v.over.winner].name : null; });
		const anon = await browser.createBrowserContext(), ap = await anon.newPage(); await ap.setViewport({ width: 1600, height: 900 });
		await ap.goto(`http://localhost:${PORT}/pocketenhanced/?replay=${rid}`, { waitUntil: 'domcontentloaded' }); await ready(ap);
		const rp = await waitFor(() => ap.evaluate(() => window.__pocket.mode === 'replay' && !!window.__pocket.view()), 15000);
		await ap.evaluate(() => { const b = document.querySelector('[data-k="rb4"]'); if (b) b.click(); });   // (to the end)
		const endOf = await waitFor(() => ap.evaluate(() => { const v = window.__pocket.view(); return !!(v && v.over); }), 60000) && await ap.evaluate(() => { const v = window.__pocket.view(); return v.over.winner != null ? v.players[v.over.winner].name : null; });
		A(rp && endOf === won, `the short link plays the replay for anyone (not signed in) to the same end: ${won} wins`, JSON.stringify({ rp, endOf, won }));
		await anon.close();
	}
	const gone = await waitFor(async () => !((await call('live-friends', {}, tokens.bob)).live || []).some((f) => f.username === 'alice'), 15000);
	A(gone, "a finished match drops off bob's live list");
	const presOff = await waitFor(async () => { const f = ((await call('friends', {}, tokens.bob)).friends || []).find((x) => x.username === 'alice'); return f && !String(f.status || '').startsWith('pocket:'); }, 10000);
	A(presOff, "alice's presence goes back to plain online");
	// ---------- a singles match (one Active slot, a Bench of three, an easy computer player) is watched the same way ----------
	{
		await alice.page.evaluate(async () => { const P = window.__pocket; P.fast(); P.start({ players: 2, starter: 'charizard', singles: true, easy: true, seed: 'live-singles' }); const { nextAction } = await import('/pocketenhanced/js/ai.js'); P.act(nextAction(P.engine.view(P.state(), 0))); });
		const back = await waitFor(async () => ((await call('live-friends', {}, tokens.bob)).live || []).some((f) => f.username === 'alice'), 15000);
		A(back, "alice's next match is on bob's live list again");
		await bob.page.reload({ waitUntil: 'domcontentloaded' }); await ready(bob.page);
		const ok = await waitFor(() => bob.page.evaluate(() => { const v = window.__pocket.view(); return !!v && v.singles === true && v.players.length === 2 && v.players.every((p) => p.active.length === 1 && p.bench.length === 3 && p.hand === null); }), 20000);
		const drawn1 = await bob.page.evaluate(() => ({ mine: [document.querySelectorAll('.pe-me .pe-row.act .pe-poke').length, document.querySelectorAll('.pe-me .pe-row.ben .pe-poke').length], theirs: [document.querySelectorAll('.pe-opps .pe-row.act .pe-poke').length, document.querySelectorAll('.pe-opps .pe-row.ben .pe-poke').length], mat: document.querySelector('.pe-mat')?.className || '', exec: !!document.querySelector('[data-k="exec"]') }));
		A(ok && drawn1.mine.join() === '1,3' && drawn1.theirs.join() === '1,3' && /singles/.test(drawn1.mat) && !drawn1.exec, "bob watches a singles match: one Active slot and a Bench of three for each player, nobody's hand, nothing to press", JSON.stringify(drawn1));
		const end2 = await aliceTurns(400);
		const same2 = await waitFor(async () => (await sig(bob.page)) === (await sig(alice.page)), 20000);
		A(end2 === 'over' && same2 && await bob.page.evaluate(() => !!window.__pocket.view().over), 'it plays to its end (inside its turn limit) and bob sees the same end', String(end2));
	}
	// ---------- nobody watching: the publisher is a beacon (the site pays per request) ----------
	// erin, bob's friend, plays a match nobody watches, a turn every ~2 s. Until the game's betting mark (turn 3) each new
	// turn is reported at once (spectator bets close on it); past it, one publish every ~10 s, not one per change (the old
	// publisher: one per turn and per computer move)
	{
		tokens.erin = (await call('register', { username: 'erin', password: 'pocket-e2e-pass' })).token;
		await call('add-friend', { username: 'erin' }, tokens.bob);
		await call('add-friend', { username: 'bob' }, tokens.erin);
		const erin = await open('erin', '/pocketenhanced/?seed=live-d');
		A(await ready(erin.page), 'erin: game ready (signed in)');
		const newMatch = (seed) => erin.page.evaluate(async (seed) => {
			const P = window.__pocket; P.fast(); P.start({ players: 3, starter: 'charizard', seed });
			const { nextAction } = await import('/pocketenhanced/js/ai.js');
			P.act(nextAction(P.engine.view(P.state(), 0)));
		}, seed);
		await newMatch('live-d');
		// one of erin's turns, then the computer players' (the same rules as alice's above)
		const erinTurn = () => erin.page.evaluate(async () => {
			const { nextAction } = await import('/pocketenhanced/js/ai.js');
			const P = window.__pocket, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
			for (let i = 0; i < 20000; i++) {
				const S = P.state(); if (!S || S.over) return 'over';
				const mine = (S.pending && S.pending.seat === 0) || (!S.pending && S.phase === 'main' && S.current === 0);
				if (!mine || S.players[0].eliminated || !P.idle()) { await sleep(5); continue; }
				const banned = new Set(); let ok = false, a = null;
				for (let t = 0; t < 40 && !ok; t++) { a = nextAction(P.engine.view(P.state(), 0), banned) || { t: 'execute', seat: 0, commands: [null, null] }; ok = P.act(a); if (!ok) banned.add(JSON.stringify(a)); }
				if (!ok) return 'stuck';
				if (a.t === 'execute') return 'ok';
			}
			return 'slow';
		});
		const turnNo = () => erin.page.evaluate(() => (window.__pocket.view() || {}).turn || 0);
		// (the window needs a match that lasts at least 3 of erin's turns in it. Which computer opponents a seed draws depends on
		//  how many decks there are to draw from, so a seed's match can end sooner when decks are added: Legend of the Silver
		//  Ocean's three starters made 'live-d' end after 2. A match that ends too soon is set aside and the next seed is tried.)
		let t0 = 0, played = 0, n = 0, secs = 0;
		for (const seed of ['live-d', 'live-d2', 'live-d3', 'live-d4']) {
			if (seed !== 'live-d') await newMatch(seed);
			for (let i = 0; i < 6 && (await turnNo()) < 4; i++) await erinTurn();
			await sleep(2500);
			t0 = Date.now(); played = 0;
			// (an 18 s window, a turn every ~2 s while the match lasts; its end is one more publish, the final one)
			let over = false;
			while (Date.now() - t0 < 18000) { if (!over && (await erinTurn()) === 'ok') played++; else over = true; await sleep(2000); }
			n = callsSince('publish-pocket', t0, tokens.erin); secs = (Date.now() - t0) / 1000;
			if (played >= 3) break;
			console.log(`      (${seed}: the match ended after ${played} turns in the window; the next seed)`);
		}
		A(played >= 3 && n <= 3, `unwatched: a match past its betting mark publishes ~6/min at most, not on every change (${n} in ${secs.toFixed(0)} s = ${(n * 60 / secs).toFixed(1)}/min, ${played} turns)`);
		// a new match (the last one may have ended), still unwatched; then bob arrives: a table at once (the last
		// beacon's), and he follows erin's turns once her publisher has heard him
		await newMatch('live-e');
		await sleep(2500);
		const bob3 = await open('bob', '/pocketenhanced/?spectate=erin');
		A(await ready(bob3.page), 'bob: spectator of erin ready');
		A(await waitFor(async () => (await sig(bob3.page)) != null, 2000), 'bob sees a table within 2 s of arriving');
		A(await waitFor(() => erin.page.evaluate(() => window.__pocket.live().watchers >= 1), 13000), "erin's publisher hears bob on its next beacon");
		if ((await erinTurn()) === 'ok') {
			let target = null;
			A(await waitFor(async () => { target = await sig(erin.page); return (await sig(bob3.page)) === target; }, 6000), "watched: bob follows erin's next turn within seconds", `\n   erin ${target}\n   bob  ${await sig(bob3.page)}`);
		}
		for (const [nm, p] of [['erin', erin], ['bob (watching erin)', bob3]]) A(!p.errors.length, `${nm}: no page errors`, p.errors.slice(0, 3).join(' | '));
		await erin.page.close(); await bob3.page.close();
	}
	// ---------- two friends trade cards and packs from this game's own Trade screen, through the real server ----------
	{
		const pk = (u) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get('pkcol:' + u); return r ? JSON.parse(r.value).col : null; };
		const a2 = await open('alice', '/pocketenhanced/'), b2 = await open('bob', '/pocketenhanced/');
		await ready(a2.page); await ready(b2.page);
		A(await waitFor(() => !!pk('alice') && !!pk('bob') && Promise.all([a2, b2].map((p) => p.page.evaluate(() => window.__pocket.sync() === 'saved'))).then((r) => r.every(Boolean)), 20000), "both players' collections are on their accounts");
		const a0 = pk('alice'), b0 = pk('bob');
		const tapK = (p, k) => p.page.evaluate((k) => { const e = [...document.querySelectorAll(`[data-k="${k}"]`)].pop(); if (!e || e.disabled) return false; e.click(); return true; }, k);
		const has = (p, k) => p.page.evaluate((k) => !!document.querySelector(`[data-k="${k}"]`), k);
		const tr = (p) => p.page.evaluate(() => window.__pocket.trade());
		await a2.page.evaluate(() => window.__pocket.menu()); await tapK(a2, 'trade');
		A(await waitFor(() => has(a2, 'task:bob'), 12000), "alice's Trade screen lists her friend bob");
		await tapK(a2, 'task:bob');
		await b2.page.evaluate(() => window.__pocket.menu()); await tapK(b2, 'trade');
		A(await waitFor(() => has(b2, 'tacc:alice'), 12000), "bob's Trade screen shows that alice asks to trade");
		await tapK(b2, 'tacc:alice');
		A(await waitFor(async () => { const x = await tr(a2), y = await tr(b2); return !!x.id && x.id === y.id && x.role === 'a' && y.role === 'b' && x.col && y.col; }, 20000), 'he accepts: the same trade window opens for both, each with their own collection read from the account', [await tr(a2), await tr(b2)].map((t) => [t.id, t.role, t.col]));
		// alice offers two packs; bob offers one of his starter Trainers
		// (a new player has no packs: alice offers her two Bulbasaur, bob one of his Poké Balls)
		await tapK(a2, 'tp:A1-001'); await tapK(a2, 'tp:A1-001'); await tapK(b2, 'tp:P-A-005');
		const seen = await waitFor(async () => { const x = await tr(a2), y = await tr(b2); return x.t && y.t && x.t.offerA.pk.prints['A1-001'] === 2 && y.t.offerA.pk.prints['A1-001'] === 2 && x.t.offerB.pk.prints['P-A-005'] === 1 && y.t.offerB.pk.prints['P-A-005'] === 1; }, 15000);
		const texts = await a2.page.evaluate(() => [document.querySelector('[data-k="tmine"]')?.textContent || '', document.querySelector('[data-k="ttheirs"]')?.textContent || '']);
		A(seen && /Bulbasaur.*×2/.test(texts[0]) && /Poké Ball/.test(texts[1]) && pk('alice').prints['A1-001'] === a0.prints['A1-001'] && !pk('alice').escrow, "each sees the other's offer by name; nothing has moved while they are talking", texts);
		// (owner, 2026-11-19: everything has a value in stars; a card is its break-down dust x20, a ◆ 5 dust = 100 ★)
		const worthOf = p => p.page.evaluate(() => ['tmine', 'ttheirs'].map(k => { const c = document.querySelector(`[data-k="${k}"]`); return c ? { total: +((c.querySelector('.pe-ttot') || {}).dataset || {}).total, each: [...c.querySelectorAll('.pe-tval')].map(e => +e.dataset.v) } : null; }));
		const wv = await worthOf(a2), wbv = await worthOf(b2);
		A(wv[0].total === 200 && JSON.stringify(wv[0].each) === '[200]' && wv[1].total === 100 && wbv[0].total === 100 && wbv[1].total === 200, "each side shows what it is worth in stars: alice's two ◆ Bulbasaur 200 ★, bob's Poké Ball (a promo, valued as a ◆) 100 ★, on both screens", [wv, wbv]);
		// (owner's improvement list, 2026-11-18: this screen works as the site's other trade windows do)
		const ui = p => p.page.evaluate(() => ({ lock: (document.querySelector('[data-k="tlock"]') || {}).textContent || '', locked: [...document.querySelectorAll('.pe-tcol.ok')].map(e => e.dataset.k), lk: document.querySelectorAll('.pe-lk').length, count: !!document.querySelector('.pe-tcount'), line: !!document.querySelector('.pe-tcols') && getComputedStyle(document.querySelector('.pe-tcols'), '::before').content !== 'none', scene: !!document.querySelector('.pe-tscene .pe-cable'), done: (document.querySelector('.pe-tdone') || {}).textContent || '' }));
		const u0 = await ui(a2);
		A(/^Lock in$/.test(u0.lock) && u0.line && !u0.count, 'the button says Lock in, and a line divides my offer from theirs', u0);
		await tapK(a2, 'tlock'); await waitFor(async () => (await tr(b2)).t.acceptA, 10000);
		const u1 = await ui(b2);
		A(u1.locked.join() === 'ttheirs' && u1.lk === 1 && !u1.count, "alice locks in: on bob's screen her side is outlined and says LOCKED IN; no countdown yet", u1);
		await tapK(b2, 'tlock');
		A(await waitFor(async () => (await ui(a2)).count && (await ui(b2)).count, 6000) && (await tr(a2)).t.phase === 'talk', 'bob locks in: a countdown on both screens, and nothing has moved yet');
		// (each device sees it when its own poll hears the trade carried out: a hidden tab polls less often, so each is waited for on its own)
		await a2.page.bringToFront();
		A(await waitFor(async () => (await ui(a2)).scene, 12000), 'it runs out: the link-cable scene on her screen');
		await b2.page.bringToFront();
		A(await waitFor(async () => (await ui(b2)).scene, 20000), '...and on his');
		const done = await waitFor(async () => (await tr(a2)).t.phase === 'done' && (await tr(b2)).t.phase === 'done', 20000);
		A(await waitFor(async () => /Trade complete!/.test((await ui(a2)).done) && /You received.*Poké Ball/.test((await ui(a2)).done) && /You received.*Bulbasaur/.test((await ui(b2)).done), 12000), '"Trade complete!" on both, with what each received', [(await ui(a2)).done, (await ui(b2)).done]);
		const a1 = pk('alice'), b1 = pk('bob');
		A(done && (a1.prints['A1-001'] || 0) === a0.prints['A1-001'] - 2 && (a1.prints['P-A-005'] || 0) === (a0.prints['P-A-005'] || 0) + 1 && !a1.escrow && b1.prints['A1-001'] === b0.prints['A1-001'] + 2 && (b1.prints['P-A-005'] || 0) === (b0.prints['P-A-005'] || 0) - 1 && !b1.escrow, 'both accept: on the server alice has the Poké Ball and her two Bulbasaur are gone, bob has them and one Poké Ball fewer; nothing is left held', { a: [a0.prints['A1-001'], a1.prints['A1-001'], a1.prints['P-A-005']], b: [b0.prints['A1-001'], b1.prints['A1-001'], b1.prints['P-A-005']] });
		A(await waitFor(async () => { const x = await a2.page.evaluate(() => window.__pocket.collection()), y = await b2.page.evaluate(() => window.__pocket.collection()); return (x.prints['A1-001'] || 0) === (a1.prints['A1-001'] || 0) && (x.prints['P-A-005'] || 0) === (a1.prints['P-A-005'] || 0) && y.prints['A1-001'] === b1.prints['A1-001'] && (y.prints['P-A-005'] || 0) === (b1.prints['P-A-005'] || 0); }, 15000), "and each device's collection follows its account");
		// a trade that is cancelled gives everything back
		await tapK(a2, 'tclose'); await tapK(b2, 'tclose');
		await a2.page.evaluate(() => window.__pocket.menu()); await tapK(a2, 'trade'); await waitFor(() => has(a2, 'task:bob'), 12000); await tapK(a2, 'task:bob');
		await b2.page.evaluate(() => window.__pocket.menu()); await tapK(b2, 'trade'); await waitFor(() => has(b2, 'tacc:alice'), 12000); await tapK(b2, 'tacc:alice');
		await waitFor(async () => !!(await tr(a2)).id && (await tr(a2)).col && !!(await tr(b2)).id, 20000);
		await tapK(a2, 'tp:P-A-005'); await waitFor(async () => (await tr(b2)).t && (await tr(b2)).t.offerA.pk.prints['P-A-005'] === 1, 10000);
		await tapK(b2, 'tcancel');
		A(await waitFor(async () => (await tr(a2)).t && (await tr(a2)).t.phase === 'cancelled', 15000) && pk('alice').prints['P-A-005'] === a1.prints['P-A-005'] && !pk('alice').escrow && pk('bob').prints['A1-001'] === b1.prints['A1-001'], 'bob cancels: alice sees it, and nothing has moved');
		// Battlecards packs can be offered from this game's Trade screen too
		await tapK(a2, 'tclose'); await tapK(b2, 'tclose');
		const bcPacks = async (u) => (await call('state', {}, tokens[u])).state.packs;
		const ap0 = await bcPacks('alice'), bp0 = await bcPacks('bob');
		await a2.page.evaluate(() => window.__pocket.menu()); await tapK(a2, 'trade'); await waitFor(() => has(a2, 'task:bob'), 12000); await tapK(a2, 'task:bob');
		await b2.page.evaluate(() => window.__pocket.menu()); await tapK(b2, 'trade'); await waitFor(() => has(b2, 'tacc:alice'), 12000); await tapK(b2, 'tacc:alice');
		await waitFor(async () => !!(await tr(a2)).id && (await tr(a2)).col && !!(await tr(b2)).id && (await tr(b2)).col, 20000);
		if (ap0 > 0) {
			await waitFor(() => has(a2, 'tp:bc:packs'), 10000); await tapK(a2, 'tp:bc:packs'); await tapK(b2, 'tp:A1-001');
			await waitFor(async () => { const y = await tr(b2); return y.t && y.t.offerA.packs === 1 && y.t.offerB.pk.prints['A1-001'] === 1; }, 12000);
			const txt = await b2.page.evaluate(() => document.querySelector('[data-k="ttheirs"]')?.textContent || '');
			await tapK(a2, 'tlock'); await waitFor(async () => (await tr(b2)).t.acceptA, 10000); await tapK(b2, 'tlock');
			const ok = await waitFor(async () => (await tr(a2)).t.phase === 'done' && (await tr(b2)).t.phase === 'done', 20000);
			A(ok && /Battlecards pack/.test(txt) && (await bcPacks('alice')) === ap0 - 1 && (await bcPacks('bob')) === bp0 + 1 && (pk('alice').prints['A1-001'] || 0) === (a1.prints['A1-001'] || 0) + 1 && pk('bob').prints['A1-001'] === b1.prints['A1-001'] - 1, "alice offers a Battlecards pack for one of bob's cards of this game: both accounts end with the other's", { txt, bc: [ap0, await bcPacks('alice'), bp0, await bcPacks('bob')] });
		} else A(true, '(alice has no Battlecards pack to offer in this run)');
		await tapK(a2, 'tclose'); await tapK(b2, 'tclose'); await tapK(a2, 'tcancel');
		// a host invites a friend to a match: it shows on the friend's Play online screen, and joins them
		await a2.page.evaluate(() => window.__pocket.menu()); await tapK(a2, 'online'); await waitFor(() => has(a2, 'host'), 8000); await tapK(a2, 'host');
		A(await waitFor(() => has(a2, 'oinvite'), 10000), "alice hosts a match: her lobby has Invite a friend");
		await tapK(a2, 'oinvite'); await waitFor(() => has(a2, 'inv:bob'), 10000); await tapK(a2, 'inv:bob');
		await b2.page.evaluate(() => window.__pocket.menu()); await tapK(b2, 'online');
		A(await waitFor(() => has(b2, 'ojoin:alice'), 15000), "bob's Play online screen shows alice's invitation");
		await tapK(b2, 'ojoin:alice');
		A(await waitFor(() => b2.page.evaluate(() => !!document.querySelector('[data-code]') && /alice/.test(document.querySelector('.modal').textContent) && /bob/.test(document.querySelector('.modal').textContent)), 12000), 'he presses it and is in her lobby, with no code typed');
		for (const [n, p] of [['alice (trade)', a2], ['bob (trade)', b2]]) A(!p.errors.length, `${n}: no page errors`, p.errors.slice(0, 3).join(' | '));
	}
	// ---------- the collection is on the account: the same cards on every device ----------
	{
		const col = (p) => p.page.evaluate(() => { const c = window.__pocket.collection(); return { packs: c.packs, opened: c.opened, n: Object.values(c.prints).reduce((x, y) => x + y, 0), sync: window.__pocket.sync() }; });
		const acct = (u) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get('pkcol:' + u); return r ? JSON.parse(r.value).col : null; };
		const sum = (c) => (c ? Object.values(c.prints).reduce((x, y) => x + y, 0) : -1);
		// (press a button where it has come to rest and is under the pointer; a press that did nothing is pressed again)
		const press = async (p, sel, done) => {
			for (let i = 0; i < 4; i++) {
				let prev = null, same = 0, b = null;
				for (let k = 0; k < 60; k++) {
					const e = await p.page.$(sel); b = e && await e.boundingBox();
					same = b && prev && Math.abs(b.x - prev.x) < 0.5 && Math.abs(b.y - prev.y) < 0.5 ? same + 1 : 0;
					if (same >= 2 && await p.page.evaluate((q, x, y) => { const el = document.querySelector(q), t = document.elementFromPoint(x, y); return !!el && !!t && (t === el || el.contains(t)); }, sel, b.x + b.width / 2, b.y + b.height / 2)) break;
					prev = b; await sleep(40);
				}
				if (b) await p.page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
				if (await waitFor(() => p.page.evaluate(done), 2500)) return true;
			}
			return false;
		};
		const openPack = async (p, k) => {   // through the page's own buttons
			await p.page.evaluate(() => { window.__pocket.menu(); });
			await press(p, '.modal:last-child [data-k="packs"]', () => document.querySelectorAll('.pe-pack').length === 36);
			await press(p, '.modal:last-child [data-k="pack' + k + '"]', () => !!document.querySelector('.modal:last-child .pe-sealed'));
			await press(p, '.modal:last-child [data-k="open"]', () => document.querySelectorAll('.pe-pull.down').length === 5);
			await press(p, '.modal:last-child [data-k="flipall"]', () => !document.querySelector('.pe-pull.down'));
		};
		const wallet = (u) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get('stars:' + u); if (!r) return null; const w = JSON.parse(r.value), t = (o) => Object.values(o || {}).reduce((x, y) => x + y, 0); return t(w.e) - t(w.s); };
		const own = a => Object.values((a && a.own) || {}).reduce((x, y) => x + y, 0);
		const dave1 = await open('dave', '/pocketenhanced/?seed=col-1'); await ready(dave1.page);
		A(await waitFor(async () => (await col(dave1)).sync === 'saved' && !!acct('dave'), 10000) && (await col(dave1)).n === 80 && (await col(dave1)).packs === 0 && own(acct('dave')) === 180, "a signed-in player's new collection (the four decks, five packs of each booster) is saved to the account", await col(dave1));
		// (her five Charizard packs are opened first, on the server's copy, so that the packs below are bought ones)
		for (let i = 0; i < 5; i++) await openPack(dave1, 'C');
		A(await waitFor(() => { const a = acct('dave'); return !!a && a.opened === 5 && sum(a) === 105 && own(a) === 175 && !(a.own || {}).C; }, 15000), 'five packs in hand opened on one device reach the account: twenty-five cards, 175 packs left, none of them Charizard', acct('dave') && [acct('dave').opened, own(acct('dave'))]);
		// packs are bought with stars: she has three packs' worth (as a few matches would pay), and they reach her account
		// (the wallet is locked, owner 2026-12-10: a device cannot say it earned stars. The SERVER holds them: the test pays the account
		// as the server would, and her page takes them in at its next sync)
		{ const cur = sqlite.prepare("SELECT value FROM mp_store WHERE key = 'stars:dave'").get(), w = cur ? JSON.parse(cur.value) : { rev: 0, e: {}, s: {} };
			sqlite.prepare('INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run('stars:dave', JSON.stringify({ ...w, rev: (w.rev || 0) + 1, e: { ...(w.e || {}), tests0: 300 }, s: w.s || {} }), Date.now()); }
		await dave1.page.evaluate(async () => { const S = await import('/site/stars.js'), N = await import('/pocketenhanced/js/net.js'); await S.sync((a, b) => N.call(a, b)); });
		A(wallet('dave') === 300 && await waitFor(() => dave1.page.evaluate(() => window.__pocket.stars() === 300), 10000), 'her stars are on her account, and her page has them', String(wallet('dave')));
		await openPack(dave1, 'C');
		A(await waitFor(() => { const a = acct('dave'); return !!a && a.opened === 6 && sum(a) === 110 && a.packs === 0 && own(a) === 175 && wallet('dave') === 200; }, 10000), 'a pack bought and opened on one device reaches the account: five cards more, a hundred stars fewer', [acct('dave') && sum(acct('dave')), wallet('dave')]);
		const dave2 = await open('dave', '/pocketenhanced/?seed=col-2'); await ready(dave2.page);
		A(await waitFor(async () => { const c = await col(dave2); return c.opened === 6 && c.n === 110 && c.packs === 0 && c.sync === 'saved'; }, 10000) && await waitFor(() => dave2.page.evaluate(() => window.__pocket.stars() === 200), 10000), 'a second device signed in as the same player has the same cards and the same stars (not a second new-player grant)', await col(dave2));
		// both devices open a pack, neither having seen the other's
		await openPack(dave2, 'C'); await openPack(dave1, 'C');   // (Charizard: her five in hand are gone, so both are bought)
		A(await waitFor(() => { const a = acct('dave'); return !!a && a.opened === 8 && sum(a) === 120 && a.packs === 0 && own(a) === 175 && wallet('dave') === 0; }, 15000), 'a pack bought and opened on each device: the account has both, and both were paid for (neither device overwrote the other)', [acct('dave') && sum(acct('dave')), wallet('dave')]);
		await dave1.page.reload({ waitUntil: 'domcontentloaded' }); await ready(dave1.page);
		A(await waitFor(async () => { const c = await col(dave1); return c.opened === 8 && c.n === 120 && c.packs === 0; }, 10000) && await waitFor(() => dave1.page.evaluate(() => window.__pocket.stars() === 0), 10000), 'after a reload the first device shows all eight packs opened and no stars left', await col(dave1));
		A(await dave1.page.evaluate(() => { window.__pocket.menu(); return true; }) && await press(dave1, '.modal:last-child [data-k="collection"]', () => /Saved to your account/.test(document.querySelector('.pe-sync')?.textContent || '')), 'the Collection says it is saved to the account');
		// her decks follow her too (saved through the function the deck builder's Save button calls)
		const starter = await dave1.page.evaluate(async () => { const m = await import('/pocketenhanced/js/decks.js'); return m.starterDeck(m.STARTERS[0].id); });
		const saved = await dave1.page.evaluate((d) => window.__pocket.saveDeck({ name: 'Road deck', ...d }), starter);
		const drow = () => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get('pkdeck:dave'); return r ? JSON.parse(r.value).decks : null; };
		A(saved === null && await waitFor(() => { const d = drow(); return !!d && d.length === 1 && d[0].name === 'Road deck'; }, 10000), 'a deck saved on one device reaches the account', drow());
		await dave2.page.reload({ waitUntil: 'domcontentloaded' }); await ready(dave2.page);
		A(await waitFor(() => dave2.page.evaluate(() => window.__pocket.decks().some((d) => d.name === 'Road deck') && window.__pocket.deckSync() === 'saved'), 10000), 'the other device has that deck after a reload');
		await dave2.page.evaluate(() => { window.__pocket.menu(); });
		A(await press(dave2, '.modal:last-child [data-k="new"]', () => !!document.querySelector('[data-k="dmy:Road deck"]')), 'and it can be chosen there for a new match');
		const guestPage = { page: await (await browser.createBrowserContext()).newPage(), errors: [] };
		guestPage.page.on('pageerror', (e) => guestPage.errors.push('pageerr: ' + e.message));
		await guestPage.page.goto(`http://localhost:${PORT}/pocketenhanced/?seed=col-g`, { waitUntil: 'domcontentloaded' }); await ready(guestPage.page);
		await sleep(1500);
		A((await col(guestPage)).sync === 'guest' && (await col(guestPage)).n === 80 && (await col(guestPage)).packs === 0, 'a guest still has a collection (the four decks), kept on the device', await col(guestPage));
		for (const [n, p] of [['dave', dave1], ['dave 2', dave2], ['guest', guestPage]]) A(!p.errors.length, `${n}: no page errors`, p.errors.slice(0, 3).join(' | '));
	}
	for (const [n, p] of [['alice', alice], ['bob', bob], ['bob phone', bobPhone], ['carol', carol]]) A(!p.errors.length, `${n}: no page errors`, p.errors.slice(0, 3).join(' | '));
} finally {
	if (browser) await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
