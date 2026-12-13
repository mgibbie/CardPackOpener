// battle_grass_pelt_test.mjs — GRASS PELT WORKS in the overworld's Pokémon battles (found by Pokespire's card audit, owner
// 2026-12-12: "fix it"). rules/tables.js listed it ("its Defense boost lives in statOf") but nothing applied it: a Pokémon
// with Grass Pelt took full physical damage in Grassy Terrain. Now: in Grassy Terrain its Defense is x1.5 (as Marvel
// Scale's is while statused); out of the terrain, and against special moves, nothing changes.
//
// Standalone (needs headless Chrome/Edge + local overworld/data assets):
//   node overworld/tests/battle_grass_pelt_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || [
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
	'/opt/chrome/chrome',
].find(p => fs.existsSync(p));
const PORT = 8918;

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra ? '  ' + extra : '')); } };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const STATE = { username: 'smoke', friendCode: 'SMOKEE', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const mon = (speciesId, name, sprite, num) => ({
	speciesId, name, level: 50, gender: 'M', friend: 70, types: ['Normal'],
	ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 },
	stats: { hp: 200, atk: 100, def: 100, spa: 100, spd: 100, spe: 100 }, maxHP: 200, curHP: 200,
	exp: 125000, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite, num,
});
const PARTY = [mon('rattata', 'LEAD', 's608.png', 19), mon('pidgey', 'BENCH', 's16.png', 16)];
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch {} await new Promise(r => setTimeout(r, 150)); } return false; }

(async () => {
	const server = http.createServer(async (req, res) => {
		const u = decodeURIComponent(req.url.split('?')[0]);
		if (u === '/api/mp') { for await (const _ of req) {} res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
		const f = u === '/' ? '/index.html' : u;
		fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
	});
	await new Promise(r => server.listen(PORT, r));
	let browser;
	try {
		browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
		const page = await browser.newPage();
		const errors = [];
		page.on('pageerror', e => errors.push('pageerr: ' + e.message));
		await page.evaluateOnNewDocument((st, party) => {
			localStorage.setItem('magepunk_mp_token_v1', 'smoke-token');
			localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
			localStorage.setItem('magepunk_party_v1', JSON.stringify(party));
			localStorage.setItem('magepunk_region', 'KANTO');
			localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_done: true, intro_started: true, story_seeded: true, FLAG_ADVENTURE_STARTED: true, FLAG_GOT_FIRST_POKEMON: true, FLAG_SYS_POKEDEX_GET: true }, vars: {} }));
		}, STATE, PARTY);
		await page.goto(`http://localhost:${PORT}/overworld/index.html?map=PalletTown`, { waitUntil: 'domcontentloaded' });
		const ready = await waitFor(() => page.evaluate(() => !!(window.__ow?.battle?.data)), 30000);
		A(ready, 'the overworld boots');
		if (!ready) throw new Error('boot failed');
		const r = await page.evaluate(async () => {
			const ow = window.__ow, b = ow.battle;
			const single = async () => {
				const p = ow.party.map(m => ({ ...m, stats: { ...m.stats }, ivs: { ...m.ivs }, curHP: m.maxHP, heldItem: null, ability: null }));
				b.start(p, 'pikachu', 30, () => {});
				const t0 = Date.now();
				while (!b.active && Date.now() - t0 < 15000) await new Promise(res => setTimeout(res, 100));
				const a = b.active;
				for (let i = 0; i < 300 && a.queue && a.queue.length; i++) { a.foeShownHP = a.foe.curHP; a.meShownHP = a.me.curHP; a.msgT = 99; b.update(0.05); }
				a.foe.types = ['Normal']; a.foe.ability = null; a.foe.heldItem = null;
				a.foe.stats = { hp: 200, atk: 100, def: 100, spa: 100, spd: 100, spe: 100 };
				return a;
			};
			const pump = (n = 300) => { for (let i = 0; i < n && b.active && b.active.phase !== 'done'; i++) { const x = b.active; x.foeShownHP = x.foe.curHP; x.meShownHP = x.me.curHP; x.msgT = 99; b.update(0.05); } };
			const M = (id) => ({ id, name: id, pp: 99, maxPp: 99 });
			// one hit from ME on the foe (with the foe's ability, and Grassy Terrain or none), a fixed roll
			const hit = async (foeAb, id, grassy) => {
				const a = await single();
				a.foe.ability = foeAb; a.foe.curHP = a.foe.maxHP = 999999;
				a.terrain = grassy ? { kind: 'grassy', turns: 5 } : null;
				const real = Math.random; Math.random = () => 0.5;
				try {
					b.useMove(a.me, a.meBoosts, a.foe, a.foeBoosts, M(id), false);
					for (let i = 0; i < 400 && a.foe.curHP === a.foe.maxHP && b.active; i++) pump(1);
					pump(200);
				} finally { Math.random = real; }
				const dmg = a.foe.maxHP - a.foe.curHP;
				b.active = null;
				return dmg;
			};
			return {
				peltGrassy: await hit('grasspelt', 'tackle', true), noneGrassy: await hit(null, 'tackle', true),
				peltPlain: await hit('grasspelt', 'tackle', false), nonePlain: await hit(null, 'tackle', false),
				peltSpecial: await hit('grasspelt', 'swift', true), noneSpecial: await hit(null, 'swift', true),
			};
		});
		const ratio = r.peltGrassy / Math.max(1, r.noneGrassy);
		A(r.noneGrassy > 0 && ratio > 0.55 && ratio < 0.8, `Grass Pelt in Grassy Terrain: a physical hit does about 2/3 of the damage (Defense x1.5): ${r.peltGrassy} against ${r.noneGrassy}`, JSON.stringify(r));
		A(r.peltPlain === r.nonePlain, `out of Grassy Terrain it changes nothing (${r.peltPlain} = ${r.nonePlain})`, JSON.stringify(r));
		A(r.peltSpecial === r.noneSpecial, `against a special move it changes nothing (${r.peltSpecial} = ${r.noneSpecial})`, JSON.stringify(r));
		A(errors.length === 0, 'no page errors', errors.slice(0, 3).join(' | '));
	} catch (e) { A(false, 'the suite threw', e && e.stack); }
	finally { if (browser) await browser.close(); server.close(); }
	console.log(`\n${pass} passed, ${fail} failed`);
	process.exit(fail ? 1 : 0);
})();
