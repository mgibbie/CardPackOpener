// bc_table_look_test.mjs — BATTLECARDS is played on a table you can see. It was a dark oval on black, with land slots too
// faint to make out (art review, 2026-12-31). Checks, on the real page: the cloth is lit and green, the ring is wood, the
// empty land slots stand out from the mat they are on; a land slot can still be clicked; two and four players each get
// their seats, at one table.
//   node overworld/tests/bc_table_look_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame } from './solo_game_lib.mjs';

const ME = { username: 'tablelook', friendCode: 'TABLEL', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const T = counter(), A = T.A, PORT = 9970, server = await guestServer(PORT), browser = await launch();
const lum = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
async function look(t, n) {
	A(await waitFor(() => t.ev(() => !!(window.__game && window.__game.state && [...document.querySelectorAll('button')].some((b) => /keep hand/i.test(b.textContent)))), 30000), `${n} players: a game starts`);
	const k = await t.ev(() => { const r = [...document.querySelectorAll('button')].find((b) => /keep hand/i.test(b.textContent)).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
	await t.page.mouse.click(...k); await sleep(2500);
	const png = Buffer.from(await t.page.screenshot({ type: 'png' })).toString('base64');
	return t.ev(async (png) => {
		const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode();
		const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
		const mean = (x, y, r = 6) => { const d = g.getImageData(x - r, y - r, 2 * r, 2 * r).data, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let q = 0; q < 3; q++) s[q] += d[i + q]; return s.map((v) => v / (d.length / 4)); };
		const row = g.getImageData(495, 575, 375, 24).data, L = []; for (let i = 0; i < row.length; i += 4) L.push(0.299 * row[i] + 0.587 * row[i + 1] + 0.114 * row[i + 2]); L.sort((a, b) => a - b);
		return { cloth: mean(444, 253), wood: mean(150, 411, 4), room: mean(60, 130), slots: L[Math.floor(L.length * 0.97)] - L[Math.floor(L.length * 0.1)] };
	}, png);
}
try {
	for (const n of [2, 4]) {
		const t = await openGame(browser, PORT, 'battlecards', 'theme.css', { vp: { width: 1366, height: 800 }, account: { token: 'tablelook', state: ME }, storage: { magepunk_class_v1: 'druid' } });
		await t.page.setRequestInterception(true);
		t.page.on('request', (r) => (/\/api\/mp/.test(r.url()) ? r.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, state: ME, friends: [], challenges: [], match: null }) }) : r.continue()));
		await t.page.goto(`http://localhost:${PORT}/battlecards/index.html?players=${n}`, { waitUntil: 'domcontentloaded' });
		const r = await look(t, n);
		if (n === 2) {
			A(lum(r.cloth) > 55 && r.cloth[1] > r.cloth[0] + 20 && r.cloth[1] > r.cloth[2], 'the cloth is green and lit', r.cloth);
			A(lum(r.cloth) > lum(r.room) + 30, 'the table stands out from the room', [r.cloth, r.room]);
			A(r.slots > 70, `your empty land slots can be made out (${Math.round(r.slots)})`, r.slots);
			A(r.wood[0] > r.wood[2] + 15, 'the ring is wood', r.wood);
			await t.page.mouse.click(683, 600); await sleep(300);
			A(await t.ev(() => /Develop a land/.test(document.getElementById('walker-menu').textContent) && getComputedStyle(document.getElementById('walker-menu')).display !== 'none'), 'a click on an empty land slot still opens the land shop');
		}
		const info = await t.ev(() => window.__game.tableInfo ? window.__game.tableInfo() : null);
		A(info && info.seats === n && info.tables === 1, `${n} players: one table, with ${n} seats`, info);
		A(!t.errors.length, `${n} players: no error on the page`, t.errors);
		await t.close();
	}
} finally { await browser.close(); server.close(); }
T.done();
