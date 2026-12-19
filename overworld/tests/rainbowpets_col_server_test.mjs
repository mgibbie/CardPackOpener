// rainbowpets_col_server_test.mjs — a painter's Rainbow Pets collection ON THE ACCOUNT, on the REAL server handler
// (server/mp.mjs over sqlite; server/rpcol.mjs). Owner, 2026-12-10: "ownership cant be device only everything like that
// needs to be account based". The server opens packs (rolls, takes the stars), sells, fuses, and is the only one to
// change what a painter owns:
//   * nothing without signing in; each account its own row; a new account has the starters and a free pack, once;
//   * a pack costs 100 stars OF THE ACCOUNT'S WALLET, and is refused without them; its cards are rolled by the server;
//   * a painter cannot tell the server what they own: no action takes a collection, and pushing the wallet's own
//     "spent on packs" counter far ahead buys nothing;
//   * STARS AND CARDS ARE TWO ROWS: a request that stops after marking, or after paying, is finished by the next one,
//     with 1 pack for 100 stars, never 2 and never none; 5 requests at once give 5 packs for 500 stars;
//   * a sale takes the card first and pays once; the last copy is kept; a fuse takes 3 and gives 1;
//   * THE CENSUS: after everything, stars spent here = 100 x packs paid for, and stars paid here = the sales' sum;
//   * online, a team with a Pet the ACCOUNT does not own is refused (server/rpets_pvp.mjs);
//   * the saved teams and finishes: the newer copy, whole.
//   node overworld/tests/rainbowpets_col_server_test.mjs
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';
import * as C from '../../rainbowpets/js/collection.js';
import { ROSTER } from '../../rainbowpets/js/pets.js';
import * as W from '../../site/stars.js';
import { STAR_DEVICE, cleanKit } from '../../server/rpcol.mjs';
import { RPVP_PROTOCOL } from '../../server/rpets_pvp.mjs';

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
	const put = (k, v) => sqlite.prepare('INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(k, JSON.stringify(v), Date.now());
	const tok = {}; for (const n of ['colann', 'colbob', 'colcyd']) tok[n] = (await api('register', { username: n, password: 'col-pass-' + n })).token;
	// (the wallet is locked, owner 2026-12-10: a device cannot say it earned stars. The test puts them on the account itself, as a
	// payment by the server would: the counter 'tests0' brought up to n)
	const earn = async (user, n) => { const cur = row('stars:' + user) || { rev: 0, e: {}, s: {} }; put('stars:' + user, { ...cur, rev: (cur.rev || 0) + 1, e: { ...(cur.e || {}), tests0: Math.max((cur.e || {}).tests0 || 0, n) }, s: cur.s || {}, at: Date.now() }); };
	const spentHere = (user) => (W.cleanWallet(row('stars:' + user)).s[STAR_DEVICE] || 0), paidHere = (user) => (W.cleanWallet(row('stars:' + user)).e[STAR_DEVICE] || 0);
	const total = (book) => Object.values(C.counts(book)).reduce((a, v) => a + v, 0);
	// (the server's dice: the test hands them in, so a pack is known)
	const dice = (seq) => { let i = 0; globalThis.__rpcolRnd = () => seq[i++ % seq.length]; };
	const NEWPACK = [0.1, 0.9, 0.2, 0.85, 0.5, 0.99];   // 3 Pets: a Glossy, a Glossy, a Rainbow
	// (owner, 2026-12-13: "No cards in rainbow pets should be locked behind the packs we should start with all cards": an
	// account has a Plain card of each of the 12 Pets before any pack; it was the 6 starters before)
	const BASE = C.STARTERS.length;

	// ---------- signed in; a new account
	for (const a of ['rpcol-get', 'rpcol-open', 'rpcol-sell', 'rpcol-fuse', 'rpcol-kit']) { const r = await api(a, { free: true, id: 'p1', f: 0 }); if (r.status !== 401) A(false, a + ' without signing in', r); }
	A(!row('rpcol:undefined') && !row('rpcol:null'), 'nothing is done for a guest (401 from all 5 actions, nothing written)');
	const g0 = await api('rpcol-get', {}, tok.colann);
	A(g0.status === 200 && C.same(g0.col, C.empty()) && BASE === ROSTER.length && BASE >= 12 && C.ownedPets(g0.col).length === BASE && ['p11', 'p12', 'p13', 'p18', 'p26', 'p41'].every((id) => C.count(g0.col, id, 0) === 1) && C.freePack(g0.col) && g0.stars === 0 && g0.kit === null && !row('rpcol:colann'), 'a new account owns every Pet (a Plain card of each one in the game, with no pack opened and nothing written), a free pack waiting, no stars', g0);

	// ---------- the free pack, once
	dice(NEWPACK);
	const f1 = await api('rpcol-open', { free: true }, tok.colann);
	A(f1.status === 200 && f1.cards.length === 3 && f1.cards.every((c) => C.owns(f1.col, c.id)) && !C.freePack(f1.col) && C.packsOpened(f1.col) === 1 && f1.col.paid === 0 && f1.stars === 0 && total(f1.col) === BASE + 3, 'the free pack: the server rolls 3 cards, puts them in the book, and takes no stars', f1.cards);
	A(f1.cards[0].f === 1 && f1.cards[1].f === 1 && f1.cards[2].f === 2 && C.ownedPets(f1.col).length === BASE, 'its cards are the dice of the server, not of the page (Glossy, Glossy, Rainbow): finishes of Pets she could already play', f1.cards);
	const f2 = await api('rpcol-open', { free: true }, tok.colann);
	A(f2.status === 400 && /already/.test(f2.error) && total(row('rpcol:colann')) === BASE + 3, 'the free pack is not opened twice', f2);

	// ---------- a pack costs the account's stars
	const p0 = await api('rpcol-open', {}, tok.colann);
	A(p0.status === 402 && /100 stars: you have 0/.test(p0.error) && total(row('rpcol:colann')) === BASE + 3 && row('rpcol:colann').pend == null, 'with no stars a pack is refused (402): no card, nothing marked', p0);
	await earn('colann', 250);
	const p1 = await api('rpcol-open', {}, tok.colann);
	A(p1.status === 200 && p1.cards.length === 3 && p1.stars === 150 && W.balance(row('stars:colann')) === 150 && spentHere('colann') === 100 && p1.col.paid === 1 && C.packsOpened(p1.col) === 2 && total(p1.col) === BASE + 6 && row('rpcol:colann').pend === null, 'with 250 stars: a pack is opened, 100 stars leave the ACCOUNT\'s wallet (150 left), 3 more cards', { stars: p1.stars, cards: p1.cards });
	const p2 = await api('rpcol-open', {}, tok.colann), p3 = await api('rpcol-open', {}, tok.colann);
	A(p2.status === 200 && p2.stars === 50 && p3.status === 402 && spentHere('colann') === 200 && row('rpcol:colann').paid === 2 && total(row('rpcol:colann')) === BASE + 9, 'a second one (50 left); a third is refused: 50 stars are not a pack', [p2.stars, p3.status]);

	// ---------- a painter cannot tell the server what they own
	const lie = await api('rpcol-get', { col: { g: { 'p41:2': 50 }, packs: 99 }, cards: [{ id: 'p41', f: 2 }] }, tok.colbob);
	const lie2 = await api('rpcol-open', { free: true, cards: [{ id: 'p41', f: 2 }, { id: 'p41', f: 2 }, { id: 'p41', f: 2 }], col: { g: { 'p41:2': 9 } } }, tok.colbob);
	A(C.same(lie.col, C.empty()) && lie2.cards.length === 3 && total(lie2.col) === BASE + 3 && C.count(row('rpcol:colbob'), 'p41', 2) <= 3 && C.packsOpened(row('rpcol:colbob')) === 1, 'a collection or cards sent with a request are not read: bob has what the server rolled him, no more', lie2.cards);
	// the wallet's own "spent on packs" counter, pushed far ahead by a device: it buys nothing
	const before = total(row('rpcol:colbob'));
	await api('stars-sync', { wallet: { e: {}, s: { [STAR_DEVICE]: 1e6 } } }, tok.colbob);
	const cheat = await api('rpcol-get', {}, tok.colbob), cheat2 = await api('rpcol-open', {}, tok.colbob);
	A(spentHere('colbob') === 1e6 && !cheat.cards && total(cheat.col) === before && cheat2.status === 402 && total(row('rpcol:colbob')) === before && row('rpcol:colbob').paid === 0, 'a device that writes "a million stars spent on packs" into its wallet is owed no pack: only the server\'s own mark means one is', { cards: cheat.cards, status: cheat2.status });

	// ---------- stopped half way: the next request finishes it, 1 pack for 100 stars
	await earn('colcyd', 300);
	// (a) marked, not paid: as if the request died after its first write
	const c0 = row('rpcol:colcyd');
	put('rpcol:colcyd', { rev: (c0 ? c0.rev : 0) + 1, ...C.clean(c0), pend: 0, kit: null, at: Date.now() });
	const h1 = await api('rpcol-get', {}, tok.colcyd);
	A(h1.cards && h1.cards.length === 3 && h1.stars === 200 && spentHere('colcyd') === 100 && h1.col.paid === 1 && row('rpcol:colcyd').pend === null && total(h1.col) === BASE + 3, 'a pack marked and not paid for: the next request takes the 100 stars and hands the pack over (said in its answer)', { stars: h1.stars, cards: h1.cards });
	const h2 = await api('rpcol-get', {}, tok.colcyd);
	A(!h2.cards && h2.stars === 200 && total(h2.col) === BASE + 3, 'and it is handed over once: asking again gives nothing more');
	// (b) marked and paid, not handed over: as if the request died after its second write
	const c1 = row('rpcol:colcyd'), w1 = row('stars:colcyd');
	put('rpcol:colcyd', { ...c1, rev: c1.rev + 1, pend: 100 });
	put('stars:colcyd', { ...w1, rev: w1.rev + 1, s: { ...w1.s, [STAR_DEVICE]: 200 } });
	const h3 = await api('rpcol-open', {}, tok.colcyd);
	A(h3.status === 200 && h3.cards.length === 3 && h3.stars === 100 && spentHere('colcyd') === 200 && h3.col.paid === 2 && total(h3.col) === BASE + 6 && row('rpcol:colcyd').pend === null, 'a pack paid for and not handed over: the next "open" hands THAT pack over and takes no more stars (100 left, not 0)', { stars: h3.stars, paid: h3.col.paid });
	// (c) marked, and the stars are gone
	const c2 = row('rpcol:colcyd'), w2 = row('stars:colcyd');
	put('stars:colcyd', { ...w2, rev: w2.rev + 1, s: { ...w2.s, phonecolcyd: 100 } });   // (she spent her last 100 elsewhere)
	put('rpcol:colcyd', { ...c2, rev: c2.rev + 1, pend: 200 });
	const h4 = await api('rpcol-get', {}, tok.colcyd);
	A(!h4.cards && h4.stars === 0 && total(h4.col) === BASE + 6 && row('rpcol:colcyd').pend === null && spentHere('colcyd') === 200 && h4.col.paid === 2, 'a pack marked whose stars were spent elsewhere meanwhile: the mark is cleared, no stars, no pack', { stars: h4.stars });

	// ---------- 5 at once
	await earn('colbob', 1e6 + 520);   // (bob's balance: 520 past the million he wrote off above)
	const many = await Promise.all(Array.from({ length: 5 }, () => api('rpcol-open', {}, tok.colbob)));
	const okN = many.filter((r) => r.status === 200 && r.cards && r.cards.length === 3).length;
	const settled = await api('rpcol-get', {}, tok.colbob);
	A(row('rpcol:colbob').paid === okN && spentHere('colbob') === 1e6 + okN * 100 && settled.stars === 520 - okN * 100 && total(settled.col) === BASE + 3 + okN * 3 && row('rpcol:colbob').pend === null && okN >= 1, `5 "open" requests at the same moment: ${okN} packs handed over, ${okN * 100} stars taken, ${okN * 3} cards: each pack paid for once`, { okN, statuses: many.map((r) => r.status) });
	const sixth = []; for (let i = 0; i < 6; i++) sixth.push((await api('rpcol-open', {}, tok.colbob)).status);
	A(row('rpcol:colbob').paid === 5 && (await api('rpcol-get', {}, tok.colbob)).stars === 20 && sixth.filter((s) => s === 402).length >= 1, 'opened one by one until the stars run out: 5 packs in all for the 520 stars, 20 left, the next refused', sixth);

	// ---------- selling and fusing
	put('rpcol:colann', { ...row('rpcol:colann'), rev: row('rpcol:colann').rev + 1, g: { 'p11:0': 2, 'p13:1': 3, 'p4:1': 1 }, l: {} });   // (with the Plain card every account has: 3 Plain Narbubbles)
	const starsBefore = (await api('rpcol-get', {}, tok.colann)).stars;
	const s1 = await api('rpcol-sell', { id: 'p11', f: 0 }, tok.colann);
	A(s1.status === 200 && s1.got === 3 && s1.stars === starsBefore + 3 && C.count(s1.col, 'p11', 0) === 2 && paidHere('colann') === 3 && s1.col.sold === 3, 'an extra Plain Narbubble sold: the card leaves the book and 3 stars are paid into the account\'s wallet', { got: s1.got, stars: s1.stars });
	const s2 = await api('rpcol-sell', { id: 'p11', f: 0 }, tok.colann), s3 = await api('rpcol-sell', { id: 'p11', f: 0 }, tok.colann);
	A(s2.status === 200 && s3.status === 400 && /no extra/.test(s3.error) && C.count(row('rpcol:colann'), 'p11', 0) === 1 && paidHere('colann') === 6, 'sold again; the last copy is kept (the third sale is refused, and pays nothing)', [s2.status, s3.status]);
	A((await api('rpcol-sell', { id: 'p41', f: 0 }, tok.colann)).status === 400 && (await api('rpcol-sell', { id: 'nope', f: 0 }, tok.colann)).status === 400 && (await api('rpcol-sell', { id: 'p11', f: 7 }, tok.colann)).status === 400 && paidHere('colann') === 6, 'the only copy of a card (Crinkle, never opened in a pack), a card that is none, a finish that is none: refused, nothing paid');
	// a sale whose payment did not happen: the next request pays it, once
	const ca = row('rpcol:colann'); put('rpcol:colann', { ...ca, rev: ca.rev + 1, sold: ca.sold + 10 });
	const s4 = await api('rpcol-get', {}, tok.colann), s5 = await api('rpcol-get', {}, tok.colann);
	A(paidHere('colann') === 16 && s4.stars === starsBefore + 16 && s5.stars === s4.stars, 'a sale that took the card and stopped before paying: the next request pays the 10 stars, and only once', [s4.stars, s5.stars]);
	const sellRace = await Promise.all([api('rpcol-sell', { id: 'p13', f: 1 }, tok.colann), api('rpcol-sell', { id: 'p13', f: 1 }, tok.colann), api('rpcol-sell', { id: 'p13', f: 1 }, tok.colann)]);
	const soldN = sellRace.filter((r) => r.status === 200).length;
	A(soldN === 2 && C.count(row('rpcol:colann'), 'p13', 1) === 1 && paidHere('colann') === 16 + 2 * 10, '3 sales of the same card at once (3 copies): 2 are sold for 20 stars, the last copy is kept', sellRace.map((r) => r.status));
	put('rpcol:colann', { ...row('rpcol:colann'), rev: row('rpcol:colann').rev + 1, g: { 'p13:1': 3 }, l: {} });
	const u1 = await api('rpcol-fuse', { id: 'p13', f: 1 }, tok.colann), u2 = await api('rpcol-fuse', { id: 'p13', f: 1 }, tok.colann), u3 = await api('rpcol-fuse', { id: 'p13', f: 2 }, tok.colann);
	A(u1.status === 200 && C.count(u1.col, 'p13', 2) === 1 && C.count(u1.col, 'p13', 1) === 0 && u2.status === 400 && u3.status === 400 && C.owns(row('rpcol:colann'), 'p13') && paidHere('colann') === 36, '3 Glossy Cosmo fused into 1 Rainbow by the server; not twice; a Rainbow does not fuse; no stars come of it', [u1.status, u2.status, u3.status]);

	// ---------- the census
	for (const u of ['colann', 'colbob', 'colcyd']) {
		await api('rpcol-get', {}, tok[u]);
		const b = C.clean(row('rpcol:' + u)), own = u === 'colbob' ? 1e6 : 0;   // (bob wrote a million into the counter himself)
		A(spentHere(u) - own === b.paid * C.PACK_COST && paidHere(u) === b.sold && row('rpcol:' + u).pend === null && b.packs === b.paid + (b.free ? 1 : 0), `the census, ${u}: stars spent on packs = 100 x the ${b.paid} packs paid for; stars paid for sales = the ${b.sold} the sales came to; nothing pending`, { spent: spentHere(u), paid: b.paid, sold: b.sold, got: paidHere(u) });
	}

	// ---------- online: every Pet in the game is every account's
	const pv = (a, b, t) => api(a, { pv: RPVP_PROTOCOL, ...b }, t);
	// (before 2026-12-13 a team with a Pet the account had not opened was refused with a 403, here and on rpvp-update)
	await api('register', { username: 'coldee', password: 'col-pass-coldee' }).then((r) => { tok.coldee = r.token; });
	const late = ['p11', 'p12', 'p13', 'p18', 'p26', 'p41'];
	const good = await pv('rpvp-create', { size: 2, cpus: 1, team: late.slice(0, 3) }, tok.coldee);
	A(!row('rpcol:coldee') && good.status === 200 && good.lobby && good.lobby.id && !good.error, 'an account that has never opened a pack makes an online match with Narbubble, Palee and Cosmo: no Pet is locked behind packs', good.error);
	if (good.lobby) { const up = await pv('rpvp-update', { id: good.lobby.id, team: late.slice() }, tok.coldee); A(up.status === 200 && !up.error, 'and changes its team in the lobby to the 6 Pets that came only from packs before', up); }
	{ const bad = await pv('rpvp-create', { size: 2, cpus: 1, team: ['p1', 'p3', 'p2'] }, tok.colcyd); A(bad.status !== 200, 'a Pet that is not in the game at all is still refused', bad); }

	// ---------- the saved teams and finishes: the newer copy, whole
	const now = Date.now(), kit1 = { teams: [{ name: 'Sky high', pets: ['p10', 'p11', 'p12', 'p1', 'p3', 'p4'] }], wear: { p11: 1 }, at: now - 5000 };
	const k1 = await api('rpcol-kit', { kit: kit1 }, tok.colann);
	A(k1.kit && k1.kit.at === kit1.at && k1.kit.teams[0].name === 'Sky high' && J(k1.kit.wear) === J({ p11: 1 }) && row('rpcol:colann').kit.teams.length === 1 && C.count(row('rpcol:colann'), 'p13', 2) === 1, 'the teams and finishes are kept on the account with the moment they were last changed (the cards are untouched by it)');
	const k2 = await api('rpcol-kit', { kit: { teams: [], wear: {}, at: now - 60000 } }, tok.colann);
	A(k2.kit.at === kit1.at && k2.kit.teams.length === 1, 'an older copy (a device that was away) changes nothing: it is handed the newer one');
	const k3 = await api('rpcol-kit', { kit: { teams: [{ name: '<b>Two</b>', pets: ['p1', 'p1', 'nope', 'p3'] }, { name: '', pets: [] }], wear: { p11: 0, p3: 9 }, at: now - 1000 } }, tok.colann);
	A(k3.kit.at === now - 1000 && k3.kit.teams.length === 2 && k3.kit.teams[0].name === 'bTwo/b' && J(k3.kit.teams[0].pets) === J(['p1', 'p3']) && k3.kit.teams[1].name === 'Team 2' && J(k3.kit.wear) === J({ p11: 0 }), 'a newer one replaces it whole, made safe (names plain, Pets of the game once each, real finishes)', k3.kit);
	const k4 = await api('rpcol-kit', { kit: { teams: [], wear: {}, at: now + 86400000 } }, tok.colann);
	A(k4.kit.at <= Date.now() + 61000 && k4.kit.at > now, 'a kit dated in the future is not believed past a minute from now', k4.kit.at - now);
	const k5 = await api('rpcol-get', {}, tok.colann);
	A(k5.kit && k5.kit.at === k4.kit.at && cleanKit(null, now) === null && cleanKit({ teams: [] }, now) === null, 'the account\'s kit comes with every look at the collection; a kit with no time is no kit');
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
