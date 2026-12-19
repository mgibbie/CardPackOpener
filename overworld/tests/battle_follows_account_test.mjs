// battle_follows_account_test.mjs — an unfinished overworld battle follows the account to another device (the owner, 2026-12-18:
// "Make it follow the account", on a tester's report that a paused Rayquaza battle was gone in a fresh session: "Legendary battle
// snapshot lost across fresh session despite synced revision"). The battle in progress (magepunk_battle_v1) and the id of the
// last battle that ended (magepunk_battle_ended_v1) now ride in the save the server keeps (ow_saves.js OW_KEYS).
//   * device A: a wild battle, the foe hurt and a boost on the lead; the save is pushed
//   * device B, a fresh browser on the same account: the SAME battle resumes from the server's copy, foe HP and boost intact
//   * A runs from the battle and pushes again: the save the server holds has no battle, and names the one that ended
//   * a stale copy of that battle (as if an old push had landed late) is refused on a device that knows it ended
//   node overworld/tests/battle_follows_account_test.mjs
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 8971;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra ? '  ' + extra : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const STATE = { username: 'follow', friendCode: 'FOLLOW', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const PARTY = [{
	speciesId: 'rattata', name: 'LEAD', level: 40, gender: 'M', friend: 70, types: ['Normal'], ability: 'guts',
	ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 },
	stats: { hp: 120, atk: 90, def: 90, spa: 90, spd: 90, spe: 90 }, maxHP: 120, curHP: 120,
	exp: 64000, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's608.png', num: 19,
}];
// the account's save, as the server keeps it (ow-save stores it, ow-load hands it back)
let stored = null;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.webp': 'image/webp' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let b = ''; for await (const c of req) b += c; let body = {}; try { body = JSON.parse(b || '{}'); } catch { /* none */ }
		res.writeHead(200, { 'content-type': 'application/json' });
		if (body.action === 'ow-save') { stored = body.ow; res.end(JSON.stringify({ ok: true, rev: Number(body.ow && body.ow.magepunk_ow_rev) || null })); return; }
		if (body.action === 'ow-load') { res.end(JSON.stringify({ ow: stored ? { ow: stored, updated_at: Date.now() } : null })); return; }
		res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null }));
		return;
	}
	const f = u === '/' ? '/index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });

// a device: its own browser profile (storage), seeded once with the account's sign-in (and, for A, the game)
async function device(seedGame) {
	const page = await (await browser.createBrowserContext()).newPage();
	const errors = []; page.on('pageerror', (e) => errors.push(e.message));
	await page.evaluateOnNewDocument((st, party, seedGame) => {
		if (localStorage.getItem('magepunk_mp_token_v1')) return;
		localStorage.setItem('magepunk_mp_token_v1', 'follow-token');
		localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant', battleAnim: 'off' }));
		localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		if (seedGame) {
			localStorage.setItem('magepunk_party_v1', JSON.stringify(party));
			localStorage.setItem('magepunk_region', 'JOHTO');
			localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_done: true, story_seeded: true, intro_started: true, intro_greeted: true }, vars: {} }));
		}
	}, STATE, PARTY, seedGame);
	const boot = async () => {
		await page.goto(`http://localhost:${PORT}/overworld/index.html?map=NewBarkTown`, { waitUntil: 'domcontentloaded' });
		const t0 = Date.now();
		while (Date.now() - t0 < 40000 && !(await page.evaluate(() => !!window.__ow?.battle?.data).catch(() => false))) await sleep(200);
		await sleep(1500);
	};
	return { page, errors, boot };
}
const settle = (page) => page.evaluate(async () => { const b = window.__ow.battle; for (let i = 0; i < 300; i++) { const a = b.active; if (a && (a.phase === 'choose' || a.phase === 'menu')) return true; await new Promise((r) => setTimeout(r, 80)); } return false; });

try {
	// ---- device A: a battle, hurt foe, a boost; pushed
	const devA = await device(true);
	await devA.boot();
	await devA.page.evaluate(async () => {
		const ow = window.__ow, b = ow.battle;
		ow.startWildBattle({ id: 'sentret', level: 5 });
		for (let i = 0; i < 300; i++) { const a = b.active; if (a && (a.phase === 'choose' || a.phase === 'menu')) break; await new Promise((r) => setTimeout(r, 60)); }
		const a = b.active; a.foe.maxHP = 400; a.foe.curHP = 313; a.foeShownHP = 313; a.meBoosts.atk = 2;
		await new Promise((r) => setTimeout(r, 2200));   // the battle's own snapshot tick
		await ow.pushOwForTest();
	});
	A(stored && stored.magepunk_battle_v1 && JSON.parse(stored.magepunk_battle_v1).snap?.foe?.curHP === 313, 'device A: the battle in progress is in the save the server keeps', stored && Object.keys(stored).length);

	// ---- device B: a fresh browser, same account; the same battle resumes
	const devB = await device(false);
	await devB.boot();
	await devB.boot();   // (a hydration that changes the save reloads once)
	await settle(devB.page);
	const onB = await devB.page.evaluate(() => { const a = window.__ow.battle.active; return a ? { species: a.foe.speciesId, hp: a.foe.curHP, max: a.foe.maxHP, atk: a.meBoosts.atk } : null; });
	A(onB && onB.species === 'sentret' && onB.hp === 313 && onB.max === 400 && onB.atk === 2, 'device B, a fresh session: the SAME battle resumes from the account, foe HP and boost intact', JSON.stringify(onB));

	// ---- A runs from it, and pushes: the server's save has no battle, and names the one that ended
	const endedId = await devA.page.evaluate(async () => {
		const ow = window.__ow, b = ow.battle, a = b.active;
		const id = JSON.parse(localStorage.getItem('magepunk_battle_v1') || 'null')?.id || null;
		a.foe.spe = 1; b.startQueue(() => b.tryRun());
		for (let i = 0; i < 200 && b.active; i++) { if (b.active.queue?.length || b.active.msg) b.key('z'); await new Promise((r) => setTimeout(r, 80)); }
		await new Promise((r) => setTimeout(r, 600));
		await ow.pushOwForTest();
		return id;
	});
	A(endedId && stored && !stored.magepunk_battle_v1 && stored.magepunk_battle_ended_v1 === endedId, 'device A ran from it: the account\'s save holds no battle, and names the one that ended', JSON.stringify({ endedId, battle: !!(stored && stored.magepunk_battle_v1), ended: stored && stored.magepunk_battle_ended_v1 }));

	// ---- a stale copy of that battle (an old push landing late) on a device that knows it ended: refused
	const devC = await device(false);
	await devC.boot(); await devC.boot();
	const stale = await devC.page.evaluate((snap) => { localStorage.setItem('magepunk_battle_v1', snap); return true; }, JSON.stringify({ ...JSON.parse('{}'), id: endedId, end: { kind: 'wild' }, snap: { foe: { speciesId: 'sentret', curHP: 313, maxHP: 400 } } }));
	await devC.page.reload({ waitUntil: 'domcontentloaded' }); await sleep(6000);
	const onC = await devC.page.evaluate(() => !!(window.__ow && window.__ow.battle && window.__ow.battle.active));
	A(stale && !onC, 'a stale copy of a battle that ended is never resumed', JSON.stringify({ onC }));
	A(devA.errors.length === 0 && devB.errors.length === 0, 'no page errors', JSON.stringify([...devA.errors, ...devB.errors].slice(0, 2)));
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
