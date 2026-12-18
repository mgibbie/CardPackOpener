// rusturf_grunt_test.mjs — a beaten trainer whose script stopped after the battle still takes the story step (a playtester,
// 2026-11-18, remytest: "Rusturf Tunnel Aqua Grunt never battles — Devon Goods chain uncompletable").
// The grunt was on the save's beaten list (a battle resumed after a reload records the win and goes no further), but the rest of
// his script never ran: no DEVON GOODS, no FLAG_RECOVERED_DEVON_GOODS. Talking to a beaten trainer only quoted the line after
// the battle, so every talk said "Tch! You want it back that badly, take it!" and gave nothing, forever.
// Now: if what follows that line has a story step not yet taken (a flag still clear, someone still here who leaves), it runs.
//   * the grunt, beaten, the goods not yet back: talking runs it: the DEVON GOODS, the flag, the grunt gone
//   * the step already taken (the flag set): the line alone, nothing handed over twice
//   node overworld/tests/rusturf_grunt_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

const puppeteer = (await import('puppeteer-core')).default;
const http = await import('http');
const CHROME = process.env.CHROME || [
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].find(p => fs.existsSync(p));
const PORT = 9141;
const STATE = { username: 'rgrunt', friendCode: 'MCURE0', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		for await (const _ of req) {}
		res.writeHead(200, { 'content-type': 'application/json' });
		return res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null, gifts: [], messages: [], rows: [], ow: null }));
	}
	fs.readFile(path.join(ROOT, u === '/' ? '/index.html' : u), (e, d) => {
		if (e) { res.writeHead(404); res.end('nf'); return; }
		res.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'application/octet-stream' });
		res.end(d);
	});
});
await new Promise(r => server.listen(PORT, r));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const LEAD = { speciesId: 'lapras', name: 'LAPRAS', level: 50, gender: 'M', friend: 70, types: ['Water', 'Ice'], ability: 'waterabsorb',
	ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 190, atk: 105, def: 95, spa: 105, spd: 115, spe: 75 },
	maxHP: 190, curHP: 190, exp: 125000, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's131.png', num: 131 };
const B = ids => Object.fromEntries(ids.map(i => [i, true]));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
async function run(recovered) {
	const page = await (await browser.createBrowserContext()).newPage();
	const errors = []; page.on('pageerror', (e) => errors.push(String(e.message)));
	await page.evaluateOnNewDocument((st, lead, recovered) => {
		if (sessionStorage.getItem('s')) return; sessionStorage.setItem('s', '1');
		localStorage.setItem('magepunk_mp_token_v1', 'x'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_region', 'HOENN');
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_done: true, story_seeded: true, intro_started: true, intro_greeted: true, FLAG_DEFEATED_RUSTBORO_GYM: true, FLAG_DEVON_GOODS_STOLEN: true, FLAG_INTERACTED_WITH_DEVON_EMPLOYEE_GOODS_STOLEN: true, FLAG_RUSTURF_TUNNEL_OPENED: true, ...(recovered ? { FLAG_RECOVERED_DEVON_GOODS: true, FLAG_HIDE_ROUTE_116_MR_BRINEY: true } : {}) }, vars: { VAR_RUSTBORO_CITY_STATE: 3 } }));
		localStorage.setItem('magepunk_party_v1', JSON.stringify([lead]));
		localStorage.setItem('magepunk_defeated_v1', JSON.stringify(['MAP_RUSTURF_TUNNEL:LOCALID_RUSTURF_TUNNEL_GRUNT']));
		localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant' }));
	}, STATE, LEAD, recovered);
	await page.goto(`http://localhost:${PORT}/overworld/index.html?map=RusturfTunnel&x=14&y=7`, { waitUntil: 'domcontentloaded' });
	for (let i = 0; i < 200 && !(await page.evaluate(() => !!(window.__ow?.world?.current?.layout && window.__ow.battle?.data)).catch(() => false)); i++) await sleep(200);
	await sleep(1800);
	const before = await page.evaluate(() => { const T = window.__ow.trainers, g = T.list.find((t) => /Grunt/.test(t.ev.script)); return { here: !!g && !g.hidden, beaten: !!g && T.isDefeated(g) }; });
	const said = await page.evaluate(async () => {
		const O = window.__ow, p = O.player, C = await import('/overworld/choice.js');
		p.tx = 14; p.ty = 6; p.x = 224; p.y = 96; p.facing = 'up'; p.moving = false; O.interact();
		const out = []; let calm = 0;
		for (let i = 0; i < 150 && calm < 15; i++) {
			if (C.choiceMenu.open) dispatchEvent(new KeyboardEvent('keydown', { key: 'z', bubbles: true }));
			if (O.dialog.blocking) { const t = (O.dialog.pages ? O.dialog.pages[O.dialog.idx] : []).join(' '); if (out[out.length - 1] !== t) out.push(t); O.dialog.revealed = 1e9; O.dialog.key('z'); calm = 0; }
			else if (O.cutscene.blocking) calm = 0; else calm++;
			await new Promise((r) => setTimeout(r, 100));
		}
		return out;
	});
	const after = await page.evaluate(() => { const O = window.__ow, g = O.trainers.list.find((t) => /Grunt/.test(t.ev.script)); return { goods: O.Bag.count('devongoods'), recovered: !!O.Story.getFlag('FLAG_RECOVERED_DEVON_GOODS'), here: !!g && !g.hidden }; });
	await page.close();
	return { before, said, after, errors };
}
try {
	const a = await run(false);
	A(a.before.here && a.before.beaten, 'setup: the grunt stands in the tunnel, on the beaten list, the goods not yet back', JSON.stringify(a.before));
	A(a.said.some((t) => /take it!/.test(t)), 'talking to him: his line', JSON.stringify(a.said.slice(0, 3)));
	A(a.after.goods === 1 && a.after.recovered, 'and the rest of his script runs: the DEVON GOODS are handed back and FLAG_RECOVERED_DEVON_GOODS is set', JSON.stringify(a.after));
	A(!a.after.here, 'and he leaves the tunnel', JSON.stringify(a.after));
	const b = await run(true);
	A(b.said.some((t) => /take it!/.test(t)) && b.after.goods === 0, 'with that step already taken (its flags set): his line alone, nothing handed over twice', JSON.stringify(b.after));
	A(a.errors.length === 0 && b.errors.length === 0, 'no page errors', JSON.stringify([...a.errors, ...b.errors].slice(0, 2)));
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`
${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
