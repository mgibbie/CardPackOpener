// descent_relay_test.mjs — Descent stage 10, part 2: co-op rooms on the real API handler, and the relay over real
// WebSockets (server/relay/dev.mjs: the same room.mjs the Cloudflare Worker wraps). Node only, no browser.
//   rooms     a signed-in player makes a room (a 5-letter code) and is its host on seat 0; others join by the code and
//             get the next seat and their own ticket; joining again gives the same seat; a fifth is refused; a guest can not
//   tickets   the relay's check (no login) accepts only a seat's own ticket
//   the wire  a socket must join first with its ticket; a wrong one is refused and closed
//   a run     two players on real sockets are told who is here, the host starts, and both play the same run
//   rejoin    one socket drops; the other is told and plays on; a new socket for that seat is handed the run and catches up
//   node overworld/tests/descent_relay_test.mjs
import fs from 'fs';
import os from 'os';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const E = await imp('descent/js/engine.js'), { CoopRun } = await imp('descent/js/coop.js'), { LS } = await imp('descent/js/lockstep.js'), { hashJSON } = await imp('site/plat/tape.js'), { startRelay } = await imp('server/relay/dev.mjs');
const PORT = 8683, RELAY = 8684;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(30); } return false; }

// ---------- the real handler over sqlite ----------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql), bound = []; const api = { bind(...a) { bound.length = 0; bound.push(...a); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-descent-relay-')), 'mp.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
const { default: handler } = await import(pathToFileURL(bundle).href);
let ipN = 0;
const raw = (body, token) => handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.7.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) }), { MP_DB });
const call = async (action, body = {}, token) => (await raw({ action, ...body }, token)).json();
const server = http.createServer(async (req, res) => {
	let text = ''; for await (const c of req) text += c;
	try { const r = await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.6.0.1' }, body: text }), { MP_DB }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); } catch (e) { res.writeHead(500); res.end('{}'); }
});
await new Promise((r) => server.listen(PORT, r));
const relay = await startRelay({ port: RELAY, site: 'http://localhost:' + PORT });
const tokens = {};
for (const n of ['alice', 'bob', 'cara', 'dan', 'eve']) tokens[n] = (await call('register', { username: n, password: 'descent-coop-pass' })).token;

/** A player on a real socket: p.co is their run; p.got the kinds of message that arrived. */
function player(code, seat, key) {
	const ws = new WebSocket('ws://localhost:' + RELAY + '/room/' + code), p = { ws, got: [], lobby: null, no: null, closed: false, co: null };
	p.co = new CoopRun(E, hashJSON, (msg) => { if (ws.readyState === 1) ws.send(JSON.stringify(msg)); });
	ws.addEventListener('open', () => ws.send(JSON.stringify({ k: 'join', seat, key })));
	ws.addEventListener('message', (ev) => { const msg = JSON.parse(ev.data); p.got.push(msg.k); if (msg.k === 'lobby') p.lobby = msg; else if (msg.k === 'no') p.no = msg.why; else if (msg.k === 'run') p.co.begin(msg); else p.co.receive(msg); });
	ws.addEventListener('close', () => { p.closed = true; });
	p.say = (msg) => ws.send(JSON.stringify(msg));
	return p;
}

try {
	// ---------- rooms
	const made = await call('descent-coop-create', { char: 2 }, tokens.alice);
	A(made.ok && /^[A-HJKMNP-Z2-9]{5}$/.test(made.code) && made.seat === 0 && typeof made.key === 'string' && made.key.length === 24 && made.host === 'alice', 'rooms: a signed-in player makes a room: a 5-letter code, seat 0, a ticket', J([made.code, made.seat]));
	const b = await call('descent-coop-join', { code: made.code.toLowerCase(), char: 1 }, tokens.bob), again = await call('descent-coop-join', { code: made.code }, tokens.alice), b2 = await call('descent-coop-join', { code: made.code }, tokens.bob);
	A(b.ok && b.seat === 1 && b.key !== made.key && b.host === 'alice' && again.seat === 0 && again.key === made.key && b2.seat === 1 && b2.key === b.key, 'rooms: another joins by the code (any case): the next seat, their own ticket; joining again gives the same seat and ticket');
	const c = await call('descent-coop-join', { code: made.code }, tokens.cara), d = await call('descent-coop-join', { code: made.code }, tokens.dan), e = await raw({ action: 'descent-coop-join', code: made.code }, tokens.eve);
	const none = await raw({ action: 'descent-coop-join', code: 'ZZZZZ' }, tokens.eve), guest = await raw({ action: 'descent-coop-create' });
	A(c.seat === 2 && d.seat === 3 && e.status === 409 && none.status === 404 && guest.status === 401, 'rooms: four seats; a fifth is refused; no such room; a guest can not make one', J([c.seat, d.seat, e.status, none.status, guest.status]));
	const stored = JSON.parse(sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get('dscoop:' + made.code).value);
	A(stored.members.length === 4 && stored.members.map((m) => m.u).join() === 'alice,bob,cara,dan' && stored.members[0].char === 2 && sqlite.prepare("SELECT COUNT(*) AS n FROM mp_store WHERE key LIKE 'dscoop:%'").get().n === 1, 'rooms: one row, dscoop:<CODE>, holds the seats in order');

	// ---------- tickets
	const good = await call('descent-coop-check', { code: made.code, seat: 1, key: b.key }), wrong = await call('descent-coop-check', { code: made.code, seat: 1, key: made.key }), bad = await call('descent-coop-check', { code: made.code, seat: 7, key: b.key }), gone = await call('descent-coop-check', { code: 'ZZZZZ', seat: 0, key: made.key });
	A(good.ok === true && good.name === 'bob' && good.char === 1 && wrong.ok === false && bad.ok === false && gone.ok === false && !('key' in good), 'tickets: the relay\'s check (no login) accepts only a seat\'s own ticket, and says who sits there', J([good, wrong, bad]));

	// ---------- the wire
	const thief = player(made.code, 1, made.key);
	await waitFor(() => thief.closed, 4000);
	A(thief.no === 'key' && thief.closed && !thief.lobby, 'the wire: a socket with the wrong ticket is refused and closed');
	const mute = new WebSocket('ws://localhost:' + RELAY + '/room/' + made.code); let muteClosed = false;
	mute.addEventListener('close', () => { muteClosed = true; });
	mute.addEventListener('open', () => mute.send(JSON.stringify({ k: 'start', seed: 1, rev: 1 })));
	await waitFor(() => muteClosed, 4000);
	A(muteClosed, 'the wire: a socket that does not join first is closed');

	// ---------- a run on real sockets
	const alice = player(made.code, 0, made.key), bob = player(made.code, 1, b.key);
	await waitFor(() => alice.lobby && alice.lobby.who.length === 2 && bob.lobby && bob.lobby.who.length === 2, 5000);
	A(alice.lobby && J(alice.lobby.who.map((w) => [w.seat, w.name, w.char])) === '[[0,"alice",2],[1,"bob",1]]' && bob.lobby.you === 1, 'a run: both are told who is here (their names and looks come from the room, not from the socket)', J(alice.lobby && alice.lobby.who));
	alice.say({ k: 'start', seed: 41, rev: E.RULES_REV });
	await waitFor(() => alice.co.session && bob.co.session, 4000);
	const seen = [new Map(), new Map()], players = [alice, bob];
	const drive = (ms, masks) => new Promise((done) => {
		const t0 = Date.now(); let f = 0;
		const iv = setInterval(() => {
			f++;
			players.forEach((p, i) => { if (!p || p.closed || !p.co.session) return; p.co.frame(masks(i, f)); const s = p.co.session; if (s.t % 10 === 0 && !seen[i].has(s.t)) seen[i].set(s.t, hashJSON(E.snapshot(p.co.state))); });
			if (Date.now() - t0 >= ms) { clearInterval(iv); done(f); }
		}, 16);
	});
	const R = E.B.bit.right, L = E.B.bit.left, JUMP = E.B.bit.jump;
	const walk = (i, f) => (i === 0 ? (f % 90 < 60 ? R : 0) : (f % 120 < 30 ? R | (f % 40 === 0 ? JUMP : 0) : f % 120 < 50 ? L : 0));
	const frames = await drive(3000, walk);
	const common = () => [...seen[0].keys()].filter((t) => seen[1].has(t));
	A(alice.co.session.t > 100 && bob.co.session.t > 100 && Math.abs(alice.co.session.t - bob.co.session.t) <= LS.LEAD && alice.co.state.team.length === 2 && alice.co.info.names.join() === 'alice,bob' && J(alice.co.info.chars) === '[2,1]', 'a run: the host starts, and both play on (' + alice.co.session.t + ' ticks in ' + frames + ' frames)', J([alice.co.session.t, bob.co.session.t]));
	A(alice.co.session.t >= frames - 20, 'a run: on a fast wire a tick is stepped on nearly every frame (no waiting)', J([alice.co.session.t, frames]));
	A(common().length > 8 && common().every((t) => seen[0].get(t) === seen[1].get(t)) && alice.co.state.team[0].p.x !== alice.co.state.team[1].p.x, 'a run: at every tick compared (' + common().length + ') both hold the same state', J(common().length));

	// ---------- a drop and a rejoin
	bob.ws.close();
	await waitFor(() => bob.closed, 3000);
	players[1] = null;
	await drive(1500, walk);
	const at = alice.co.session.t;
	A(alice.co.session.away[1] >= 0 && alice.got.includes('gone') && alice.co.waiting < 5, 'rejoin: one socket drops; the other is told and plays on', J([alice.co.session.away, at]));
	const bob2 = player(made.code, 1, b.key);
	players[1] = bob2; seen[0].clear(); seen[1].clear();
	await waitFor(() => bob2.co.session, 4000);
	const from = bob2.co.session ? bob2.co.session.t : -1;
	await drive(3500, walk);
	A(from >= 0 && from < at && bob2.got[0] === 'run' && Math.abs(alice.co.session.t - bob2.co.session.t) <= LS.LEAD && alice.co.session.away[1] === -1 && alice.got.includes('back'), 'rejoin: a new socket for that seat is handed the run from its keyframe (tick ' + from + ') and catches up', J([from, alice.co.session.t, bob2.co.session.t]));
	A(common().length > 8 && common().every((t) => seen[0].get(t) === seen[1].get(t)) && !alice.co.session.broken && !bob2.co.session.broken && alice.co.session.desync < 0, 'rejoin: and both hold the same state again (' + common().length + ' ticks compared)', J([common().length, alice.co.session.broken, bob2.co.session.broken, alice.co.session.desync]));
	alice.ws.close(); bob2.ws.close();
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await relay.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
