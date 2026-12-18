// mart_extras_test.mjs — a clerk's own goods (a playtester's blocker, 2026-11-19: "Poké Doll missing from Celadon Dept Store stock —
// Copycat's Mimic tutor unreachable").
// Every script-run shop opened the one standard shop: the transpile dropped the clerk's list. tools/gen_mart_extras.mjs reads the
// decomps' lists and overworld/mart_extras.js keeps, by clerk label, the goods the standard shop lacks; the counter adds them.
//   * the generated table: Celadon 4F's clerk adds the POKé DOLL; every id is a real item for sale (no price 0, the bag's
//     "not for sale"); none duplicates the standard shop
//   * in the game: the Celadon 4F clerk's counter sells the POKé DOLL, it can be bought, and it is in the bag
//   * an ordinary Mart's clerk (the shop opened without a script) carries its own goods, and not Celadon 4F's
//   node overworld/tests/mart_extras_test.mjs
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
const PORT = 9137;
const STATE = { username: 'martextras', friendCode: 'MXTRA0', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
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


const { MART_EXTRAS } = await import('../mart_extras.js');
const Bag0 = await import('../bag.js');
A(JSON.stringify(MART_EXTRAS.CeladonCity_DepartmentStore_4F_EventScript_Clerk) === '["pokedoll"]', "the table: Celadon 4F's clerk adds the POKé DOLL (its decomp list: POKé DOLL, RETRO MAIL, the four stones)");
const all = Object.values(MART_EXTRAS).flat();
A(Object.keys(MART_EXTRAS).length >= 40 && all.every((id) => Bag0.ITEMS[id] && Bag0.ITEMS[id].price > 0), `${Object.keys(MART_EXTRAS).length} clerks; every item real and for sale (none at price 0)`, all.filter((id) => !(Bag0.ITEMS[id] && Bag0.ITEMS[id].price > 0)).join(','));
A(all.every((id) => !Bag0.SHOP_STOCK.includes(id)) && !all.includes('paralyzeheal'), 'none already in the standard shop, by id or by name (PARALYZE HEAL is the stocked PARLYZ HEAL)');
A(!all.includes('fullrestore') && !all.includes('escaperope') && !all.includes('masterball'), 'FULL RESTORE and ESCAPE ROPE stay off sale');

let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
	const ctx = await browser.createBrowserContext();
	const page = await ctx.newPage();
	const errors = []; page.on('pageerror', e => errors.push(String(e.message)));
	await page.evaluateOnNewDocument((st, lead) => {
		if (sessionStorage.getItem('seeded')) return; sessionStorage.setItem('seeded', '1');
		localStorage.setItem('magepunk_mp_token_v1', 'martextras-token');
		localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_region', 'KANTO');
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_done: true, story_seeded: true, intro_started: true, intro_greeted: true }, vars: {} }));
		localStorage.setItem('magepunk_party_v1', JSON.stringify([lead]));
		localStorage.setItem('magepunk_badges_v1', JSON.stringify({ badges: { KANTO: { boulder: true, cascade: true, thunder: true, rainbow: true } }, champion: {} }));
		localStorage.setItem('magepunk_money', '5000');
		localStorage.setItem('magepunk_repel_v1', '99999');
	}, STATE, LEAD);
	const boot = async (map, x, y) => {
		await page.goto(`http://localhost:${PORT}/overworld/index.html?map=${map}&x=${x}&y=${y}`, { waitUntil: 'domcontentloaded' });
		for (let i = 0; i < 200 && !(await page.evaluate(() => !!(window.__ow?.world?.current?.layout && window.__ow.battle?.data)).catch(() => false)); i++) await sleep(200);
		await sleep(1800);
	};
	// stand by a clerk, face it, talk
	const openShop = (x, y, facing) => page.evaluate(async (x, y, facing) => {
		const W = window.__ow, p = W.player;
		p.tx = x; p.ty = y; p.px = x * 16; p.py = y * 16; p.facing = facing; p.moving = false;
		W.interact();
		for (let i = 0; i < 40 && !W.shopMenu.open; i++) {
			if (W.dialog.blocking) { W.dialog.revealed = 1e9; W.dialog.key('z'); }
			await new Promise(r => setTimeout(r, 80));
		}
		return { open: W.shopMenu.open, mode: W.shopMenu.mode, stock: W.shopStockNow() };
	}, x, y, facing);
	const key = async k => { await page.keyboard.press(k); await sleep(60); };

	// 1. Celadon 4F: the clerk (3,13) faces up; the player stands above, facing down
	await boot('CeladonCity_DepartmentStore_4F', 3, 12);
	let s = await openShop(3, 12, 'down');
	A(s.open && s.mode === 'buy', 'Celadon 4F: talking to the clerk opens the BUY list', JSON.stringify({ open: s.open, mode: s.mode }));
	A(s.stock.includes('pokedoll'), 'Celadon 4F: it sells the POKé DOLL', s.stock.slice(-5).join(','));
	A(Bag0.SHOP_STOCK.every((id) => s.stock.includes(id)), '...and all the standard stock is still there');
	const at = s.stock.indexOf('pokedoll'), money0 = await page.evaluate(() => window.__ow.Bag.getMoney());
	for (let i = 0; i < at; i++) await key('ArrowDown');
	await key('z'); await key('z');
	const bought = await page.evaluate(() => ({ money: window.__ow.Bag.getMoney(), dolls: window.__ow.Bag.count('pokedoll') }));
	A(bought.dolls >= 1 && bought.money === money0 - 1000 * bought.dolls, 'POKé DOLLS are bought at $1000 each and are in the bag', JSON.stringify(bought));
	await key('x'); await sleep(400);
	A(await page.evaluate(() => window.__ow.shopStockNow().includes('pokedoll')) === false, 'once the counter closes, no clerk\'s goods linger');

	// 2. another clerk: Fuchsia Mart (2,3) faces right; the player stands to its right, facing left
	await boot('FuchsiaCity_Mart', 3, 3);
	s = await openShop(3, 3, 'left');
	A(s.open && !s.stock.includes('pokedoll'), "Fuchsia Mart's counter does not carry Celadon 4F's POKé DOLL");
	A((MART_EXTRAS.FuchsiaCity_Mart_EventScript_Clerk || []).every((id) => s.stock.includes(id)), "...but does carry Fuchsia's own goods", (MART_EXTRAS.FuchsiaCity_Mart_EventScript_Clerk || []).join(','));
	A(errors.length === 0, 'no uncaught page error', JSON.stringify(errors.slice(0, 2)));
} catch (e) {
	A(false, 'harness crashed: ' + e.message, String(e.stack).split('\n').slice(1, 4).join(' <- '));
} finally {
	if (browser) await browser.close();
	server.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
