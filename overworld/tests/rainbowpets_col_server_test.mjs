// rainbowpets_col_server_test.mjs — a painter's Rainbow Pets collection ON THE ACCOUNT, on the REAL server handler
// (server/mp.mjs over sqlite; server/rpcol.mjs). Owner, 2026-12-10: packs, finishes, own it to play it.
//   * `rpcol-sync` needs a signed-in painter; each account has its own row (`rpcol:<user>`);
//   * the device's ledger is JOINED with the account's (the larger of each count): a phone and a laptop that each opened
//     packs both end with everything, in whichever order they sync, and syncing again changes nothing (no new write);
//   * a sale made on one device reaches the other; nothing is doubled by a device syncing an old copy of itself;
//   * what a stranger sends is made safe (only real cards, whole capped counts), and a row too large is refused;
//   * the saved teams and finishes (the "kit") are choices: the NEWER one is kept whole, an older one changes nothing,
//     and one dated in the future is not believed.
//   node overworld/tests/rainbowpets_col_server_test.mjs
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';
import * as C from '../../rainbowpets/js/collection.js';
import { RPCOL_MAX, cleanKit } from '../../server/rpcol.mjs';

process.env.MP_GC_RATE = '0';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const J = JSON.stringify;

try {
	const sqlite = new DatabaseSync(':memory:');
	sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
	const MP_DB = { prepare(sql) { const st = sqlite.prepare(sql); const b = []; const api = { bind(...a) { b.length = 0; b.push(...a); return api; }, async first() { return st.get(...b) ?? null; }, async run() { const r = st.run(...b); return { meta: { changes: r.changes } }; }, async all() { return { results: st.all(...b) }; } }; return api; } };
	const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-rpcol-')), 'mp.bundle.mjs');
	buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
	const { default: handler } = await import(pathToFileURL(bundle).href);
	let ipN = 0;
	const api = async (action, body = {}, token) => {
		const res = await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.9.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) }), { MP_DB });
		return { status: res.status, ...(await res.json()) };
	};
	const row = (k) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get(k); return r ? JSON.parse(r.value) : null; };
	const ann = (await api('register', { username: 'colann', password: 'col-pass-ann' })).token, bob = (await api('register', { username: 'colbob', password: 'col-pass-bob' })).token;
	A(!!ann && !!bob, 'two accounts');

	// ---------- signed in, and each their own
	const guest = await api('rpcol-sync', { col: C.empty() });
	A(guest.status === 401 && !row('rpcol:undefined') && !row('rpcol:null'), 'a guest has no collection on the server (401, nothing written)', guest);
	const phone = C.addPack(C.empty(), 'phone1', [{ id: 'p11', f: 0 }, { id: 'p12', f: 1 }, { id: 'p12', f: 1 }], true);
	const r1 = await api('rpcol-sync', { col: phone }, ann);
	A(r1.status === 200 && C.same(r1.col, phone) && r1.kit === null && row('rpcol:colann').rev === 1 && C.same(row('rpcol:colann'), phone), 'a painter\'s first sync writes their ledger to their own row', r1);
	A(!row('rpcol:colbob') && C.same((await api('rpcol-sync', { col: C.empty() }, bob)).col, C.empty()) && C.count(row('rpcol:colbob'), 'p11', 0) === 0, 'another painter\'s collection is their own: bob has none of ann\'s cards');

	// ---------- two devices
	let laptop = C.addPack(C.empty(), 'laptop', [{ id: 'p13', f: 2 }, { id: 'p11', f: 0 }, { id: 'p10', f: 0 }]);
	const r2 = await api('rpcol-sync', { col: laptop }, ann);
	const n2 = C.counts(r2.col);
	A(n2['p11:0'] === 2 && n2['p12:1'] === 2 && n2['p13:2'] === 1 && n2['p10:0'] === 2 && C.packsOpened(r2.col) === 2 && !C.freePack(r2.col) && row('rpcol:colann').rev === 2, 'the laptop syncs its own pack: the account now holds the phone\'s cards and the laptop\'s (2 packs, the free one taken)', n2);
	const r3 = await api('rpcol-sync', { col: phone }, ann);
	A(C.same(r3.col, r2.col) && row('rpcol:colann').rev === 2, 'the phone syncs again with its old copy: it is handed everything, and the account is not written again (nothing new)', row('rpcol:colann').rev);
	const r4 = await api('rpcol-sync', { col: r2.col }, ann);
	A(C.same(r4.col, r2.col) && row('rpcol:colann').rev === 2 && Object.values(C.counts(r4.col)).reduce((a, v) => a + v, 0) === 6 + 6, 'a device syncing what the account already has doubles nothing (12 cards: the 6 starters + 2 packs)');
	// a sale and a fuse on the laptop reach the phone
	laptop = C.merge(laptop, r2.col);
	laptop = C.sell(laptop, 'laptop', 'p11', 0).ledger;
	for (let i = 0; i < 1; i++) laptop = C.addPack(laptop, 'laptop', [{ id: 'p12', f: 1 }, { id: 'p1', f: 0 }, { id: 'p1', f: 0 }]);
	laptop = C.fuse(laptop, 'laptop', 'p12', 1);
	const r5 = await api('rpcol-sync', { col: laptop }, ann), r6 = await api('rpcol-sync', { col: phone }, ann), n6 = C.counts(r6.col);
	A(C.same(r5.col, laptop) && n6['p11:0'] === 1 && !n6['p12:1'] && n6['p12:2'] === 1 && n6['p1:0'] === 3 && row('rpcol:colann').rev === 3, 'a sale and a fuse made on the laptop are what the phone is handed next (1 Narbubble left, the 3 Glossy Palee now 1 Rainbow)', n6);
	// both at once
	const a1 = C.addPack(r6.col, 'phone1', [{ id: 'p18', f: 0 }, { id: 'p18', f: 0 }, { id: 'p3', f: 0 }]), a2 = C.addPack(r6.col, 'laptop', [{ id: 'p26', f: 1 }, { id: 'p3', f: 0 }, { id: 'p3', f: 0 }]);
	const [x, y] = await Promise.all([api('rpcol-sync', { col: a1 }, ann), api('rpcol-sync', { col: a2 }, ann)]);
	const end = C.counts(row('rpcol:colann'));
	A(x.status === 200 && y.status === 200 && end['p18:0'] === 2 && end['p26:1'] === 1 && end['p3:0'] === 4 && C.packsOpened(row('rpcol:colann')) === 5, 'both devices syncing at the same moment: the account ends with both packs, whichever write was first', end);

	// ---------- made safe; too large
	const dirty = await api('rpcol-sync', { col: { g: { 'BAD DEVICE!': { 'p10:0': 9 }, phone1: { 'p10:0': -5, 'p999999:0': 3, 'p11:9': 2, 'p41:2': 1.9, junk: 1 } }, l: 'no', p: { phone1: -3 }, extra: { a: 1 } } }, bob);
	A(dirty.status === 200 && J(dirty.col.g) === J({ phone1: { 'p41:2': 1 } }) && J(Object.keys(row('rpcol:colbob')).sort()) === J(['at', 'f', 'g', 'kit', 'l', 'p', 'rev']), 'what a stranger sends is made safe before it is kept: only real cards and whole counts; no other field is stored', dirty.col);
	const huge = { g: {} }; for (let d = 0; d < 400; d++) { huge.g['dev' + String(d).padStart(5, '0')] = Object.fromEntries(C.STARTERS.flatMap((id) => [0, 1, 2].map((f) => [id + ':' + f, 5]))); }
	const big = await api('rpcol-sync', { col: huge }, bob);
	A(big.status === 413 && J(row('rpcol:colbob')).length < RPCOL_MAX && C.count(row('rpcol:colbob'), 'p1', 2) === 0, 'a collection too large to be real is refused, and the row is left as it was', big.status);
	A((await api('rpcol-sync', {}, bob)).status === 200 && (await api('rpcol-sync', { col: null, kit: 'x' }, bob)).status === 200, 'a sync with nothing in it is not an error (it hands back what the account has)');

	// ---------- the kit: the newer one, whole
	const now = Date.now(), kit1 = { teams: [{ name: 'Sky high', pets: ['p10', 'p11', 'p12', 'p1', 'p3', 'p4'] }], wear: { p11: 1 }, at: now - 5000 };
	const k1 = await api('rpcol-sync', { col: C.empty(), kit: kit1 }, ann);
	A(k1.kit && k1.kit.at === kit1.at && k1.kit.teams[0].name === 'Sky high' && J(k1.kit.wear) === J({ p11: 1 }) && row('rpcol:colann').kit.teams.length === 1, 'the teams and finishes are kept on the account with the moment they were last changed');
	const k2 = await api('rpcol-sync', { col: C.empty(), kit: { teams: [], wear: {}, at: now - 60000 } }, ann);
	A(k2.kit.at === kit1.at && k2.kit.teams.length === 1, 'an older copy (a device that was away) changes nothing: it is handed the newer one');
	const k3 = await api('rpcol-sync', { col: C.empty(), kit: { teams: [{ name: '<b>Two</b>', pets: ['p1', 'p1', 'nope', 'p3'] }, { name: '', pets: [] }], wear: { p11: 0, p3: 9 }, at: now - 1000 } }, ann);
	A(k3.kit.at === now - 1000 && k3.kit.teams.length === 2 && k3.kit.teams[0].name === 'bTwo/b' && J(k3.kit.teams[0].pets) === J(['p1', 'p3']) && k3.kit.teams[1].name === 'Team 2' && J(k3.kit.wear) === J({ p11: 0 }), 'a newer one replaces it whole, made safe (names plain, Pets of the game once each, real finishes)', k3.kit);
	const k4 = await api('rpcol-sync', { col: C.empty(), kit: { teams: [], wear: {}, at: now + 86400000 } }, ann);
	A(k4.kit.at <= Date.now() + 61000 && k4.kit.at > now, 'a kit dated in the future is not believed past a minute from now (it cannot lock the others out for good)', k4.kit.at - now);
	const k5 = await api('rpcol-sync', { col: C.empty() }, ann);
	A(k5.kit && k5.kit.at === k4.kit.at && C.count(k5.col, 'p18', 0) === 2, 'a sync that sends no kit is handed the account\'s; the cards are untouched by all of it');
	A(cleanKit(null, now) === null && cleanKit({ teams: [], wear: {} }, now) === null && cleanKit({ at: -4 }, now) === null, 'a kit with no time is no kit');
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
