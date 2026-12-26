// inventory_b333ps_test.mjs — b333ps simulator's things on the site's Inventory page (inventory/), two players in two
// browsers, through the REAL trade, sell and star handlers over an in-memory row store. Owner, 2026-12-07: "i want all of
// the items synced with the overall inventory of the game and made to be tradeable and bettable"; asked which should be
// worth stars: "Only what he grew".
//   1. the section: what is on the account (each with its worth, or "trade only" for what a shop sold), what is held, and
//      what is still in the game on this device; a guest sees the device's, and is told to sign in
//   2. a trade through the window: the b333ps tab lists what is on the account; bags and soil one way, honey the other;
//      the window values what was grown; afterwards each account has the other's, and each page shows it
//   3. selling: a bag's ribbon sells it for its stars; soil's says it can only be traded; a stake's picker offers what
//      was grown and not the soil
//   node overworld/tests/inventory_b333ps_test.mjs
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import * as C from '../../pocketenhanced/js/collection.js';
import { handleTrade } from '../../server/trade.mjs';
import { handleSell } from '../../server/sell.mjs';
import { handlePkcol } from '../../server/pocket_collection.mjs';
import { handleStars } from '../../server/stars.mjs';
import { cleanLocker, lockerView } from '../../server/b3locker.mjs';
import { b3Value } from '../../site/values.js';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9593, SHOTS = process.env.INVENTORY_SHOTS || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const J = JSON.stringify, A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : J(extra)).slice(0, 900) : '')); } };
const waitFor = async (fn, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(100); } return false; };
if (!fs.existsSync(path.join(ROOT, 'overworld/data/pokemon'))) { console.log('skip - overworld/data not present'); process.exit(0); }

const BAG = 'bag:ogkush:2', MIXED = 'bag:gdp:2:ak';
const rows = new Map(); let seq = 0;
const store = {
	get: async k => (rows.has(k) ? JSON.parse(rows.get(k)) : null),
	setJSON: async (k, v) => { if (v === null) rows.delete(k); else rows.set(k, J(v)); },
	delete: async k => { rows.delete(k); },
	setIfRev: async (k, v, expect) => { const cur = rows.has(k) ? JSON.parse(rows.get(k)) : null; if (((cur && cur.rev) || 0) !== expect) return false; rows.set(k, J(v)); return true; },
	getWithLength: async k => (rows.has(k) ? { value: JSON.parse(rows.get(k)), n: rows.get(k).length } : { value: null, n: null }),
	setIfLength: async (k, v, n) => { const cur = rows.has(k) ? rows.get(k).length : null; if (cur !== n) return false; rows.set(k, J(v)); return true; },
};
const TOK = { ta: 'ann', tb: 'bob' };
for (const [u, f] of [['ann', 'bob'], ['bob', 'ann']]) { rows.set(u, J({ username: u, friendCode: u.toUpperCase() + '001', decks: [], collection: {}, packs: 0, dust: 0, gold: 0, packInbox: 0, stats: { runs: 0, wins: 0 }, friends: [f] })); rows.set('pkcol:' + u, J({ rev: 1, col: C.newCollection(), at: 1, ids: [] })); rows.set('stars:' + u, J({ rev: 1, e: { ['dev' + u]: 100 }, s: {}, at: 1 })); }
rows.set('b3:ann:save', J({ rev: 3, save: null, locker: { hold: { [BAG]: 10, [MIXED]: 3, soil: 4 }, esc: { 'sell:old': { [BAG]: 2 } }, out: {}, sent: [] } }));
rows.set('b3:bob:save', J({ rev: 1, save: null, locker: { hold: { honey: 6 }, esc: {}, out: {}, sent: [] } }));
const lockerOf = u => cleanLocker((JSON.parse(rows.get('b3:' + u + ':save') || '{}')).locker), wal = u => { const r = JSON.parse(rows.get('stars:' + u)), t = o => Object.values(o || {}).reduce((x, y) => x + y, 0); return t(r.e) - t(r.s); };
const acct = u => JSON.parse(rows.get(u)), json = (o, status) => ({ ...o, status: status || 200 });
async function api(b) {
	const user = TOK[b.token] || null, action = b.action, now = Date.now();
	if (/^inv-(sell|sell-undo|sale)$/.test(action)) return handleSell({ action, body: b, store, username: user, json, now, maxOwned: 999, randCode: () => 'S' + String(++seq).padStart(5, '0') });
	if (/^trade-(open|mine|poll|update|lock|cancel|deposit|box|box-ack)$/.test(action)) return handleTrade({ action, body: b, store, username: user, json, now, maxOwned: 999, randCode: () => 'V' + String(++seq).padStart(5, '0'), challengeMs: 60_000 });
	if (action === 'pkcol-get' || action === 'ptfig-get') return handlePkcol({ action, body: b, store, username: user, json, now });
	if (action === 'stars-sync') return handleStars({ action, body: b, store, username: user, json, now });
	if (action === 'b333ps-save-get') { const r = user ? await store.get('b3:' + user + ':save') : null; return { rev: (r && r.rev) || 0, save: null, locker: lockerView(cleanLocker(r && r.locker)) }; }
	if (action === 'micasurvivor-save-get') return { rev: 0, save: null };
	if (action === 'challenge') { const l = (await store.get('challenge:' + b.to)) || []; await store.setJSON('challenge:' + b.to, [...l.filter(c => c.from !== user), { from: user, type: b.battleType, ts: now }]); return { ok: true }; }
	if (action === 'challenges') return { challenges: (await store.get('challenge:' + user)) || [] };
	if (action === 'friends') return { friends: user ? (acct(user).friends || []).map(f => ({ username: f, online: true })) : [] };
	return { ok: true, state: user ? acct(user) : null, friends: [], challenges: [], live: [] };
}
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		let b = {}; try { b = JSON.parse(raw || '{}'); } catch (e) { /* not JSON */ }
		b.token = String(req.headers.authorization || '').replace(/^Bearer /, '') || b.token;
		try { const r = await api(b); res.writeHead(r.status || 200, { 'content-type': 'application/json' }); res.end(J(r)); } catch (e) { res.destroy(); }
		return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => {
		if (e) { res.writeHead(404); res.end('nf'); return; }
		const t = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' }[path.extname(f)] || 'application/octet-stream';
		res.writeHead(200, { 'content-type': t }); res.end(d);
	});
});
await new Promise(r => server.listen(PORT, r));

let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox'] });
	const open = async (tok, user, game) => {
		const ctx = await browser.createBrowserContext(), page = await ctx.newPage(); await page.setViewport({ width: 1280, height: 900 });
		const errors = []; page.on('pageerror', e => errors.push(String(e.message)));
		await page.evaluateOnNewDocument((tok2, st, game2) => {
			if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1');
			if (tok2) { localStorage.setItem('magepunk_mp_token_v1', tok2); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); }
			if (game2) { localStorage.setItem('b333ps_save_v1', JSON.stringify(game2.save)); if (game2.stay) localStorage.setItem('b333ps_day_v1', JSON.stringify(game2.stay)); }
		}, tok, user ? acct(user) : null, game || null);
		await page.goto(`http://localhost:${PORT}/inventory/`, { waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__inventory && window.__inventory.ready)), 30000);
		const q = (fn, ...a) => page.evaluate(fn, ...a);
		const click = async sel => { const r = await page.evaluate(s2 => { const e = document.querySelector(s2); if (!e) return 'no ' + s2 + ': ' + ((document.querySelector('.tw') || document.querySelector('[data-k=b333ps]') || document.body).innerText || '').slice(0, 300); e.scrollIntoView({ block: 'center' }); e.click(); return null; }, sel); if (r) throw new Error(r); await sleep(250); };
		const sec = () => page.evaluate(() => { const s = document.querySelector('section[data-k=b333ps]'); if (!s) return null; const t = e => e.textContent.replace(/\s+/g, ' ').trim(); return { where: t(s.querySelector('.section-label small')), labels: [...s.querySelectorAll('.pocket-label')].map(t), acct: [...s.querySelectorAll('[data-b3]')].map(e => t(e.querySelector('.nm')) + ' | ' + t(e.querySelector('.ct')) + (e.dataset.sell ? ' | ' + e.dataset.sell : '')), dev: [...s.querySelectorAll('[data-b3dev]')].map(e => t(e.querySelector('.nm')) + ' | ' + t(e.querySelector('.ct')) + (e.dataset.sell ? ' | sells' : '')), notes: [...s.querySelectorAll('.note')].map(t) }; });
		const win = () => page.evaluate(() => { const side = k => { const hh = document.querySelector('.tw .half.' + k); return hh ? [...hh.querySelectorAll('.slot')].map(s2 => s2.querySelector('.sn').childNodes[0].textContent + ' ' + s2.querySelector('.sc').textContent + ' ' + ((s2.querySelector('.sv') || {}).textContent || '')).map(x => x.replace(/\s+/g, ' ').trim()) : null; }; const tw = document.querySelector('.tw'); return { cls: tw ? tw.className : '', mine: side('mine'), theirs: side('theirs'), have: [...document.querySelectorAll('#tpick .hv')].map(b => b.textContent.replace(/\s+/g, ' ').trim()) }; });
		// the pictures of the game's things inside a part of the page: [id, how much of it is drawn (0-1), how wide it is shown]
		const pics = (within, row) => page.evaluate(async (w2, r2) => {
			const out = [];
			for (const e of document.querySelectorAll(w2 + ' ' + r2)) {
				const i = e.querySelector('img.b3-ico'); if (!i) { out.push([null, 0, 0]); continue; }
				await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const x = c.getContext('2d'); x.drawImage(i, 0, 0);
				const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let k = 3; k < d.length; k += 4) if (d[k] > 40) n++;
				out.push([i.dataset.b3ico, n / (d.length / 4), Math.round(i.getBoundingClientRect().width)]);
			}
			return out;
		}, within, row);
		return { ctx, page, errors, q, click, sec, win, pics };
	};

	// ===== 1. the section =====
	const game = { save: { v: 1, day: 3, cash: 5, xp: 40, delivered: 2, stars: [5], owned: ['hatch'], ride: 'hatch', gear: [], inv: [{ id: 'honey', n: 1 }], boot: [{ id: BAG, n: 99 }], box: [] }, stay: { v: 1, r: 'pawtucket', day: 3, cash: 9, at: [0, 0, 0], carried: { bag: { inv: [{ id: 'honey', n: 2 }], boot: [{ id: 'jar:gg4:3', n: 1 }], box: [{ id: 'honey', n: 1 }], send: [{ id: 'soil', n: 2 }], posted: { id: 'parcel000001', hold: [{ id: 'seed:ogkush', n: 1 }] } } } } };
	const ann = await open('ta', 'ann', game), bob = await open('tb', 'bob');
	const s0 = await ann.sec(), vBag = b3Value(BAG, 10), vMix = b3Value(MIXED, 3);
	A(s0 && s0.where === 'on your account' && s0.labels[0] === 'On your account · 3' && J(s0.acct) === J([`OG Kush, a bag (Good) | ×10 · ${vBag} ★ | b3:${BAG}`, `Granddaddy Purple, a bag (Good) · Mellow, Dreamy | ×3 · ${vMix} ★ | b3:${MIXED}`, 'Bag of soil | ×4 · trade only | b3:soil']) && s0.notes.some(n => /^2 more held for a trade, a bet or a sale/.test(n)), 'the Inventory has a b333ps section: what is on the account, each with its worth (soil is "trade only"), and what is held', s0);
	A(s0.labels[1] === 'Still in the game on this device · 4' && J(s0.dev) === J(['Bag of soil | ×2 · in the game', 'GG4, a jar (Top) | ×1 · in the game', 'Honey | ×3 · in the game', 'OG Kush seed | ×1 · in the game']) && s0.notes.some(n => /send them from the phone's Inventory in the game, then sleep/.test(n)), 'and what is still in the game on this device (the day in hand, not the save under it): shown, with how to send it', s0);
	const pa = await ann.pics('section[data-k=b333ps]', '[data-b3]'), pd = await ann.pics('section[data-k=b333ps]', '[data-b3dev]');
	A(J(pa.map(p => p[0])) === J([BAG, MIXED, 'soil']) && J(pd.map(p => p[0])) === J(['soil', 'jar:gg4:3', 'honey', 'seed:ogkush']) && [...pa, ...pd].every(p => p[1] > 0.05 && p[2] === 36), 'each thing has its own picture, the one the game draws, in both lists', [pa, pd]);
	if (SHOTS) { await ann.q(() => document.querySelector('section[data-k=b333ps]').scrollIntoView()); await ann.page.screenshot({ path: path.join(SHOTS, 'inventory_b3_section.png') }); }
	A(vBag >= 1 && vMix >= 1 && await ann.q(() => { const w = window.__inventory.inv(); return w.b3.length === 3 && w.b3held === 2; }), 'what he grew is worth stars: ten bags ' + vBag + ', three mixed ' + vMix);
	const guest = await open(null, null, game), sg = await guest.sec();
	A(sg === null && await guest.q(() => !!document.getElementById('inv-signin')), 'a guest is asked to sign in, as for everything on the Inventory (it is all kept on the account)', sg);
	await guest.ctx.close();
	const sb = await bob.sec();
	A(sb && J(sb.acct) === J(['Honey | ×6 · trade only | b3:honey']) && sb.dev.length === 0, 'bob, who has not played on this device, sees the honey on his account', sb);

	// ===== 2. a trade =====
	await ann.click('#open-trade'); await bob.click('#open-trade');
	await waitFor(() => ann.q(() => !!document.querySelector('[data-k="ask:bob"]')), 8000); await ann.click('[data-k="ask:bob"]');
	await waitFor(() => bob.q(() => !!document.querySelector('[data-k="accept:ann"]')), 8000); await bob.click('[data-k="accept:ann"]');
	await waitFor(async () => /win/.test((await ann.win()).cls) && /win/.test((await bob.win()).cls), 10000);
	await ann.click('[data-tab="b3"]');
	const pick = await ann.win();
	A(pick.have.length === 3 && pick.have.includes('OG Kush, a bag (Good)10') && pick.have.includes('Bag of soiltrade only4') && pick.have.some(h => /^Granddaddy Purple.*3$/.test(h)), 'the window has a b333ps tab: the three things on her account, and how many of each', pick.have);
	for (let i = 0; i < 4; i++) await ann.click(`[data-add="b3:${BAG}"]`);
	await ann.click('[data-add="b3:soil"]');
	await bob.click('[data-tab="b3"]'); await bob.click('[data-add="b3:honey"]'); await bob.click('[data-add="b3:honey"]');
	A(await waitFor(async () => (await bob.win()).theirs.length === 2 && (await ann.win()).theirs.length === 1, 8000), 'each sees the other\'s offer across the line');
	const wa = await ann.win(), wb = await bob.win();
	A(wb.theirs[0] === `OG Kush, a bag (Good)b333ps simulator ×4 ${b3Value(BAG, 4)} ★`.replace('(Good)b333ps simulator', '(Good)') && /^Bag of soil ×1/.test(wb.theirs[1]) && !/[1-9]\d* ★/.test(wb.theirs[1]) && /^Honey ×2/.test(wa.theirs[0]) && lockerOf('ann').hold[BAG] === 10 && lockerOf('bob').hold.honey === 6, 'bob sees four bags with their worth and a bag of soil with none; ann sees two honey; nothing has moved yet', [wa, wb]);
	const po = await ann.pics('.tw .half.mine', '.slot'), pt = await ann.pics('.tw .half.theirs', '.slot');
	A(J(po.map(p => p[0])) === J([BAG, 'soil']) && J(pt.map(p => p[0])) === J(['honey']) && [...po, ...pt].every(p => p[1] > 0.05 && p[2] === 22), 'and in the trade window, on both sides of the line', [po, pt]);
	if (SHOTS) await ann.page.screenshot({ path: path.join(SHOTS, 'inventory_b3_window.png') });
	await ann.click('#tlock'); await bob.click('#tlock');
	A(await waitFor(async () => /end ok/.test((await ann.win()).cls) && /end ok/.test((await bob.win()).cls), 25000), 'both lock in; the countdown runs out; "Trade complete!" on both');
	const la = lockerOf('ann'), lb = lockerOf('bob');
	A(la.hold[BAG] === 6 && la.hold.soil === 3 && la.hold.honey === 2 && lb.hold[BAG] === 4 && lb.hold.soil === 1 && lb.hold.honey === 4 && Object.keys(la.esc).join() === 'sell:old' && !Object.keys(lb.esc).length, 'the accounts hold exactly the swap, and nothing of the trade\'s is left held', [la, lb]);
	await ann.click('#tdone'); await bob.click('#tdone');
	A(await waitFor(async () => { const x = await ann.sec(), y = await bob.sec(); return x && y && x.acct.some(r => /^Honey \| ×2/.test(r)) && x.acct.some(r => /a bag \(Good\) \| ×6/.test(r)) && y.acct.some(r => /^OG Kush, a bag \(Good\) \| ×4/.test(r)) && y.acct.some(r => /^Honey \| ×4/.test(r)); }, 10000), 'and each Inventory shows what it now has');

	// ===== 3. selling, and what a stake may hold =====
	const stars0 = wal('bob');
	await bob.click(`[data-sell="b3:${BAG}"]`);
	await waitFor(() => bob.q(() => !!document.querySelector('.sell-ribbon')), 5000);
	const ribbons = await bob.q(() => [...document.querySelectorAll('.sell-ribbon')].map(b => b.textContent.replace(/\s+/g, ' ').trim() + '|' + b.dataset.count));
	const open1 = () => bob.q(() => [...document.querySelectorAll('.sell-ribbon')].map(b => b.closest('[data-sell]').dataset.sell + (b === document.activeElement ? ' focus' : '')));
	await bob.q(() => window.__inventory.reload()); const again = await open1();
	await sleep(400); await bob.click(`[data-sell="b3:${BAG}"]`); const shut = await open1(); await sleep(400); await bob.click(`[data-sell="b3:${BAG}"]`); const back = await open1();
	A(J(again) === J(['b3:' + BAG + ' focus', 'b3:' + BAG]) && shut.length === 0 && J(back) === J(again), 'the page drawn again under an open ribbon keeps it, with the focus; the next press closes it, and the next opens it', [again, shut, back]);
	await bob.click('.sell-ribbon[data-count="4"]');
	await waitFor(() => bob.q(() => !!document.getElementById('sell-yes')), 5000);
	const asks = await bob.q(() => document.getElementById('sell-stars').textContent);
	await bob.click('#sell-yes');
	A(await waitFor(() => wal('bob') === stars0 + b3Value(BAG, 4) && !lockerOf('bob').hold[BAG], 10000) && asks === b3Value(BAG, 4) + ' ★', 'bob sells the four bags from their ribbon: ' + b3Value(BAG, 4) + ' stars, and they are gone from his account', [ribbons, asks, wal('bob'), lockerOf('bob')]);
	await waitFor(async () => { const y = await bob.sec(); return y && !y.acct.some(r => /OG Kush/.test(r)); }, 10000);
	await bob.click('[data-sell="b3:soil"]');
	await waitFor(() => bob.q(() => !!document.querySelector('.sell-why, .sell-ribbon')), 5000);
	const soil = await bob.q(() => ({ why: (document.querySelector('.sell-why') || {}).textContent || '', can: window.__inventory.sellableOf('b3:soil'), bag: window.__inventory.sellableOf('b3:bag:ogkush:2') }));
	A(/bought in a shop: it can be traded, not sold/.test(soil.can.why) && soil.can.n === 1 && /not on your account/.test(soil.bag.why) && lockerOf('bob').hold.soil === 1 && wal('bob') === stars0 + b3Value(BAG, 4), 'soil has no price: its ribbon says it can only be traded, and nothing is sold', soil);
	const picks = await ann.q(async () => { const M = await import('/inventory/inventory.js'); return { can: M.pickables().filter(p => p.tab === 'b3').map(p => p.key + ' ' + p.have), offer: M.offerOf({ 'b3:bag:ogkush:2': 99, 'b3:soil': 1 }).b3, text: M.goodsText([{ k: 'b3', id: 'bag:ogkush:2', n: 3, v: 1 }]) }; });
	A(J(picks.can.slice().sort()) === J([`b3:${MIXED} 3`, `b3:${BAG} 6`].sort()) && J(picks.offer) === J([{ id: BAG, n: 6 }, { id: 'soil', n: 1 }]) && picks.text[0] === 'OG Kush, a bag (Good) ×3 (1 ★)', 'a stake\'s picker offers what she grew (not the soil or the honey), no more than she has, and names it', picks);
	A(ann.errors.length === 0 && bob.errors.length === 0, 'no page errors', [ann.errors, bob.errors]);
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
if (browser) await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
