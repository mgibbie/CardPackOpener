// trade_b333ps_test.mjs — b333ps simulator's things on the account, in the site's one trading system. Owner, 2026-12-07:
// "i want all of the items synced with the overall inventory of the game and made to be tradeable and bettable"; and,
// asked which should be worth stars (the Operation makes money without limit): "Only what he grew".
//
// The REAL server (server/mp.mjs over an in-memory D1):
//   1. the locker: a save slept on with a parcel (`posted`) puts it on the account in the same write, once; the save is
//      stored without it; the same put again adds nothing
//   2. a whole trade: bags and soil one way, things to mix in and stars the other; nothing is left held
//   3. a trade cancelled: everything put up comes back. More than there is: refused. Gone before the hold: cancelled
//   4. a player who has never played receives, and has a locker with no save
//   5. bringing things to his door: locker-take moves them out (the same id again: the same answer); a save that says it
//      took them clears them; one that does not, leaves them waiting
//   6. selling: what he grew sells for its star value and can be taken back; a thing from a shop is refused
//   7. betting: what he grew is staked at its star value and sold to the bank; a thing from a shop is refused
//   8. nothing is made or lost across all of it
//   node overworld/tests/trade_b333ps_test.mjs (needs esbuild, so it lives in the overworld gate)
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';

process.env.MP_GC_RATE = '0';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../');
let pass = 0, fail = 0;
const J = JSON.stringify, A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + J(extra).slice(0, 900) : '')); } };
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const W = await imp('site/stars.js'), DY = await imp('b333ps/js/day.js'), V = await imp('site/values.js'), LK = await imp('server/b3locker.mjs');

const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const st = sqlite.prepare(sql); const b = []; const api = { bind(...a) { b.length = 0; b.push(...a); return api; }, async first() { return st.get(...b) ?? null; }, async run() { return st.run(...b); }, async all() { return { results: st.all(...b) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-b3trade-')), 'mp.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
const { default: handler } = await import(pathToFileURL(bundle).href);
let ipN = 0;
const api = async (action, body = {}, token) => {
	const res = await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.9.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: J({ action, ...body }) }), { MP_DB });
	return { status: res.status, ...(await res.json()) };
};
const row = (k) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get(k); return r ? JSON.parse(r.value) : null; };
const setRow = (k, v) => sqlite.prepare('INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(k, J(v), Date.now());

const reg = async (name) => (await api('register', { username: name, password: 'trade-pass-1' })).token;
const TA = await reg('b3ann'), TB = await reg('b3bob'), TC = await reg('b3cy');
const tok = { b3ann: TA, b3bob: TB, b3cy: TC };
const lockerOf = (u) => LK.cleanLocker((row('b3:' + u + ':save') || {}).locker);
const has = (u, id) => lockerOf(u).hold[id] || 0;
const heldIn = (u, id) => Object.values(lockerOf(u).esc).reduce((n, m) => n + (m[id] || 0), 0) + Object.values(lockerOf(u).out).reduce((n, m) => n + (m[id] || 0), 0);
const stars = (u) => { const w = row('stars:' + u); return w ? W.balance(w) : 0; };
// (every one of a thing there is, wherever it is: in a locker, held for a trade / bet / sale, or on its way to a door)
const census = (id) => ['b3ann', 'b3bob', 'b3cy'].reduce((n, u) => n + has(u, id) + heldIn(u, id), 0);
const BAG = 'bag:ogkush:2', MIXED = 'bag:gdp:2:ak', JAR = 'jar:gg4:3';

// ---------- 0. what they are worth (site/values.js b3Value): only what he grew
{
	const IT = await imp('b333ps/js/items.js'), ST = await imp('b333ps/js/store.js'), DL = await imp('b333ps/js/deals.js'), GA = await imp('b333ps/js/garage.js');
	const grown = IT.STRAINS.flatMap((st) => [0, 1, 2, 3].flatMap((q) => ['bud:' + st.id + ':' + q, 'bag:' + st.id + ':' + q, 'jar:' + st.id + ':' + q]));
	A(grown.every((id) => { const v = V.b3Value(id, 1), many = V.b3Value(id, 40); return Number.isInteger(v) && v >= 1 && Number.isInteger(many) && many >= v && V.starValue({ kind: 'b3', id, n: 40 }) === many; }) && V.b3Value(BAG, 0) === 0, 'every bud, bag and jar of every strain and quality (' + grown.length + ') has a whole star value, at least 1');
	A(V.B3_DOLLARS_PER_STAR === 100 && V.b3Value('bag:gg4:3', 100) === Math.round(100 * DL.priceOf('gg4', 3) / 100) && V.b3Value('jar:gg4:3', 20) === V.b3Value('bag:gg4:3', 100) && V.b3Value('bud:gg4:3', 100) === V.b3Value('bag:gg4:3', 100) && V.b3Value(MIXED, 100) > V.b3Value('bag:gdp:2', 100) && V.b3Value('bag:gg4:3', 100) > V.b3Value('bag:ogkush:0', 100), '$100 of what a bag sells for is one star: a jar is five bags, a mixed bag is worth its mix on top, a dearer strain more', [V.b3Value('bag:gg4:3', 100), V.b3Value(MIXED, 100), V.b3Value('bag:gdp:2', 100)]);
	// (the hole this closes: Operation money has no limit, so nothing money buys may become stars)
	const shop = ST.shelves({ ...DY.freshSave(), xp: 1e6 }, 1e9).flatMap((sh) => sh.rows), items = shop.filter((q) => q.kind === 'item');
	A(items.length >= 30 && items.every((q) => V.b3Value(q.id, 9999) === null && V.b3Tradeable(q.id)) && shop.filter((q) => q.kind === 'garage').every((q) => V.b3Value(q.id, 1) === null && !V.b3Tradeable(q.id)) && V.b3Value('nothing', 1) === null && V.offerWorth({ b3: items.map((q) => ({ id: q.id, n: 9999 })) }).total === 0, 'nothing a shop or the phone sells (' + items.length + ' things) has a star value, however many: it can be traded, not sold or bet. A vehicle is not a thing to trade at all', items.filter((q) => V.b3Value(q.id, 1) !== null).map((q) => q.id));
	A(GA.VEHICLES.length > 0 && LK.b3Items([{ id: 'soil', n: 2 }, { id: 'soil', n: 3 }, { id: 'hatch', n: 1 }, { id: BAG, n: 0 }, { id: BAG, n: 1e9 }]).map((x) => x.id + '×' + x.n).join() === 'soil×5,' + BAG + '×9999', 'a list of things is read back cleaned: only things there are, each once, a bounded number');
}

// ---------- 1. the locker: a parcel leaves with a save, once
const day = (n, extra = {}) => ({ ...DY.freshSave(), day: n, xp: n * 10, ...extra });
let r = await api('b333ps-save-put', { save: day(2, { inv: [{ id: 'soil', n: 1 }], posted: { id: 'parcelAnn001', hold: [{ id: BAG, n: 12 }, { id: 'soil', n: 4 }, { id: MIXED, n: 3 }, { id: JAR, n: 2 }] } }) }, TA);
A(r.ok && r.kept === 'write' && has('b3ann', BAG) === 12 && has('b3ann', 'soil') === 4 && has('b3ann', MIXED) === 3 && has('b3ann', JAR) === 2 && r.locker.sent.includes('parcelAnn001') && r.locker.hold.length === 4, 'ann sleeps on a day with a parcel: it is in her locker on the account', r);
const stored = row('b3:b3ann:save');
A(stored.save.posted.id === '' && stored.save.posted.hold.length === 0 && J(stored.save.inv) === J([{ id: 'soil', n: 1 }]) && stored.save.day === 2, 'the save is stored without the parcel (it is in the locker now), and with what she kept', stored.save);
r = await api('b333ps-save-put', { save: day(2, { inv: [{ id: 'soil', n: 1 }], posted: { id: 'parcelAnn001', hold: [{ id: BAG, n: 12 }, { id: 'soil', n: 4 }, { id: MIXED, n: 3 }, { id: JAR, n: 2 }] } }) }, TA);
A(r.ok && r.kept === 'further' && has('b3ann', BAG) === 12 && r.locker.sent.includes('parcelAnn001'), 'the same save again (its answer was lost): it is the one stored, nothing is added twice, and she is told the parcel arrived', [r.ok, r.kept, has('b3ann', BAG)]);
r = await api('b333ps-save-put', { save: day(3, { posted: { id: 'parcelAnn001', hold: [{ id: BAG, n: 12 }] } }) }, TA);
A(r.ok && r.kept === 'write' && has('b3ann', BAG) === 12, 'a later save that still carries that parcel: not put in twice', has('b3ann', BAG));
r = await api('b333ps-save-put', { save: day(1, { posted: { id: 'parcelAnn002', hold: [{ id: BAG, n: 50 }] } }) }, TA);
A(!r.ok && r.kept === 'further' && has('b3ann', BAG) === 12 && !r.locker.sent.includes('parcelAnn002'), 'an older save is not kept, and its parcel is not taken', [r.ok, r.kept]);
r = await api('b333ps-save-put', { save: day(2, { posted: { id: 'parcelBob001', hold: [{ id: 'honey', n: 6 }, { id: 'syrup', n: 2 }, { id: 'nothing', n: 9 }] } }) }, TB);
const g = await api('b333ps-save-get', {}, TB);
A(r.ok && has('b3bob', 'honey') === 6 && has('b3bob', 'syrup') === 2 && Object.keys(lockerOf('b3bob').hold).length === 2 && g.save.day === 2 && J(g.locker.hold) === J([{ id: 'honey', n: 6 }, { id: 'syrup', n: 2 }]), 'bob\'s parcel too (a thing there is not is not in it); the game is shown the locker with the save', g.locker);
setRow('stars:b3bob', { rev: 1, e: { seedbob: 500 }, s: {}, at: 1 }); setRow('stars:b3ann', { rev: 1, e: { seedann: 100 }, s: {}, at: 1 });
await api('add-friend', { username: 'b3bob' }, TA);
const T0 = { bag: census(BAG), soil: census('soil'), honey: census('honey'), mixed: census(MIXED), jar: census(JAR), syrup: census('syrup') };

// ---------- 2. a whole trade
const open = async (fromName, toName, toTok) => { setRow('challenge:' + toName, [{ from: fromName, type: 'trade', ts: Date.now() }]); return (await api('trade-open', { from: fromName }, toTok)).tradeId; };
let id = await open('b3ann', 'b3bob', TB);
r = await api('trade-update', { id, offer: { b3: [{ id: BAG, n: 5 }, { id: 'soil', n: 2 }] } }, TA);
const worthA = r.trade && r.trade.worthA;
await api('trade-update', { id, offer: { b3: [{ id: 'honey', n: 4 }], stars: 30 } }, TB);
await api('trade-lock', { id, accepted: true }, TA); r = await api('trade-lock', { id, accepted: true }, TB);
A(!!id && r.trade && r.trade.done, 'ann puts up five bags and two soil, bob four honey and 30 stars; both lock in and it is carried out', r.trade && [r.trade.phase, r.trade.why]);
A(worthA && worthA.total === V.b3Value(BAG, 5) && J(worthA.b3) === J([V.b3Value(BAG, 5), 0]), 'the window values what she grew (five bags: ' + V.b3Value(BAG, 5) + ' stars); soil counts for nothing', worthA);
A(has('b3ann', BAG) === 7 && has('b3ann', 'soil') === 2 && has('b3ann', 'honey') === 4 && has('b3bob', BAG) === 5 && has('b3bob', 'soil') === 2 && has('b3bob', 'honey') === 2 && stars('b3ann') === 130 && stars('b3bob') === 470 && !Object.keys(lockerOf('b3ann').esc).length && !Object.keys(lockerOf('b3bob').esc).length, 'each has what the other put up, and nothing is left held', [lockerOf('b3ann'), lockerOf('b3bob')]);
A(row('b3:b3ann:save').save.day === 3 && row('b3:b3bob:save').save.day === 2, 'neither save was touched by it');

// ---------- 3. cancelled; more than there is; gone before the hold
id = await open('b3ann', 'b3bob', TB);
await api('trade-update', { id, offer: { b3: [{ id: MIXED, n: 3 }] } }, TA); await api('trade-update', { id, offer: { b3: [{ id: 'syrup', n: 2 }] } }, TB);
r = await api('trade-cancel', { id }, TA);
A(r.trade && r.trade.cancelled && has('b3ann', MIXED) === 3 && has('b3bob', 'syrup') === 2 && !Object.keys(lockerOf('b3ann').esc).length, 'a trade cancelled in the talking: nothing moved', r.trade && r.trade.phase);
id = await open('b3ann', 'b3bob', TB);
r = await api('trade-update', { id, offer: { b3: [{ id: MIXED, n: 4 }] } }, TA);
A(r.status === 400 && /not in your b333ps Inventory/.test(r.error) && r.trade.offerA.b3.length === 0, 'more than her locker has: the offer is refused', r.error);
await api('trade-update', { id, offer: { b3: [{ id: MIXED, n: 3 }] } }, TA); await api('trade-update', { id, offer: { b3: [{ id: 'syrup', n: 1 }] } }, TB);
r = await api('b333ps-locker-take', { id: 'takeAnn0001', items: [{ id: MIXED, n: 2 }] }, TA);   // (she has them brought to her door before the trade is carried out)
await api('trade-lock', { id, accepted: true }, TA); const lk = await api('trade-lock', { id, accepted: true }, TB);
A(r.ok && lk.trade && lk.trade.cancelled && has('b3ann', MIXED) === 1 && heldIn('b3ann', MIXED) === 2 && has('b3bob', 'syrup') === 2 && !Object.keys(lockerOf('b3bob').esc).length && !Object.keys(lockerOf('b3ann').esc).length, 'two of them were on their way to her door when it came to be carried out: cancelled, and bob\'s syrup is his again', [lk.trade && lk.trade.why, lockerOf('b3ann'), lockerOf('b3bob')]);

// ---------- 4. someone who has never played
id = await open('b3ann', 'b3cy', TC);
await api('trade-update', { id, offer: { b3: [{ id: JAR, n: 1 }] } }, TA);
await api('trade-lock', { id, accepted: true }, TA); r = await api('trade-lock', { id, accepted: true }, TC);
const cyGet = await api('b333ps-save-get', {}, TC);
A(r.trade && r.trade.done && has('b3cy', JAR) === 1 && has('b3ann', JAR) === 1 && cyGet.save === null && J(cyGet.locker.hold) === J([{ id: JAR, n: 1 }]), 'cy has never played: the jar is in a locker made for them, with no save beside it', cyGet);
r = await api('b333ps-save-put', { save: day(1) }, TC);
A(r.ok && has('b3cy', JAR) === 1 && row('b3:b3cy:save').save.day === 1, 'and when cy first sleeps on a day, the jar is still there', r);

// ---------- 5. to his door
r = await api('b333ps-locker-take', { id: 'takeAnn0001', items: [{ id: MIXED, n: 99 }] }, TA);
A(r.ok && J(r.items) === J([{ id: MIXED, n: 2 }]) && has('b3ann', MIXED) === 1 && heldIn('b3ann', MIXED) === 2, 'the same request again: the same two, and no more are taken', r.items);
r = await api('b333ps-locker-take', { id: 'takeAnn0002', items: [{ id: BAG, n: 8 }] }, TA);
A(r.status === 400 && /not in your Inventory/.test(r.error) && has('b3ann', BAG) === 7, 'more than there is: refused, nothing moves', r.error);
r = await api('b333ps-save-put', { save: day(4) }, TA);
A(r.ok && heldIn('b3ann', MIXED) === 2 && J(r.locker.out.takeAnn0001) === J([{ id: MIXED, n: 2 }]), 'a save that does not say it took them in: they still wait (the game will put them in his box when it next looks)', r.locker.out);
r = await api('b333ps-save-put', { save: day(5, { box: [{ id: MIXED, n: 2 }], took: ['takeAnn0001'] }) }, TA);
A(r.ok && heldIn('b3ann', MIXED) === 0 && !r.locker.out.takeAnn0001 && J(row('b3:b3ann:save').save.box) === J([{ id: MIXED, n: 2 }]) && row('b3:b3ann:save').save.took.length === 0, 'a save that says it took them in: they are in its box, and off the account', r.locker);
T0.mixed -= 2;   // (those two are in her save now, the device's to keep)

// ---------- 6. selling
const s0 = stars('b3ann'), worth = V.b3Value(BAG, 4);
r = await api('inv-sell', { offer: { b3: [{ id: BAG, n: 4 }] } }, TA);
A(r.ok && r.stars === worth && stars('b3ann') === s0 + worth && has('b3ann', BAG) === 3 && !Object.keys(lockerOf('b3ann').esc).length, 'four bags sold: ' + worth + ' stars, and they are gone from her locker', r);
r = await api('inv-sell-undo', {}, TA);
A(r.ok && stars('b3ann') === s0 && has('b3ann', BAG) === 7 && !Object.keys(lockerOf('b3ann').esc).length, 'taken back: the stars go, the bags are hers again', r);
r = await api('inv-sell', { offer: { b3: [{ id: 'soil', n: 2 }] } }, TA);
const r2 = await api('inv-sell', { offer: { b3: [{ id: BAG, n: 1 }, { id: 'honey', n: 1 }] } }, TA), r3 = await api('inv-sell', { offer: { b3: [{ id: BAG, n: 70 }] } }, TA);
A(r.status === 400 && /only what he grew/.test(r.error) && r2.status === 400 && r3.status === 400 && /not in your b333ps Inventory/.test(r3.error) && has('b3ann', 'soil') === 2 && has('b3ann', BAG) === 7 && stars('b3ann') === s0, 'soil is not sold for stars (it was bought in a shop), with a bag or without; nor are bags she does not have', [r.error, r2.error, r3.error]);

// ---------- 7. betting
await api('publish-cardstate', { snapshot: { v: 1 }, mode: 'battle', label: 'x', seq: 1, bet: { run: 'qm1', prog: 1 } }, TB);
const M = (await api('bet-get', { game: 'cards', runner: 'b3bob' }, TA)).markets[0];
r = await api('bet-place', { id: M.id, o: 'win', bid: 'bidb000001', goods: { b3: [{ id: BAG, n: 3 }] } }, TA);
const stake = (row('betm:' + M.id).stakes || {}).b3ann;
A(M && M.open && r.ok && has('b3ann', BAG) === 4 && !Object.keys(lockerOf('b3ann').esc).length && row('betm:' + M.id).pool === V.b3Value(BAG, 3) && stake && stake.goods[0].k === 'b3' && stake.goods[0].id === BAG && stake.goods[0].n === 3 && stake.goods[0].v === V.b3Value(BAG, 3), 'three bags bet on bob\'s match: sold to the bank at their star value (' + V.b3Value(BAG, 3) + '), which is the stake', [r, stake]);
r = await api('bet-place', { id: M.id, o: 'win', bid: 'bidb000001', goods: { b3: [{ id: BAG, n: 3 }] } }, TA);
A(r.ok && has('b3ann', BAG) === 4 && row('betm:' + M.id).pool === V.b3Value(BAG, 3), 'the same bet again: nothing more is taken');
r = await api('bet-place', { id: M.id, o: 'win', bid: 'bidb000002', goods: { b3: [{ id: 'soil', n: 1 }] } }, TA);
A(r.status === 400 && /only what he grew/.test(r.error) && has('b3ann', 'soil') === 2, 'soil cannot be bet', r.error);
T0.bag -= 3;   // (sold to the bank: they are stars in the pool now)

// ---------- 8. nothing made or lost
const T1 = { bag: census(BAG), soil: census('soil'), honey: census('honey'), mixed: census(MIXED), jar: census(JAR), syrup: census('syrup') };
A(J(T1) === J(T0) && stars('b3ann') + stars('b3bob') === 600, 'across all of it, every thing is where it should be: none made, none lost (but the three bags bet, and the two brought home)', [T0, T1, stars('b3ann'), stars('b3bob')]);
r = await api('trade-mine', {}, TA);
A(!Object.keys(lockerOf('b3ann').esc).length && !Object.keys(lockerOf('b3bob').esc).length && !Object.keys(lockerOf('b3cy').esc).length, 'and nothing is left held for anyone');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
