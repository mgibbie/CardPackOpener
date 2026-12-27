// pokespire_polish_test.mjs — the screens S6 and S7 added, LOOKED AT (owner, 2026-12-16: "Continue to polish this up").
// Their rules were tested in the engine; nobody had stood them on the page. Five things were wrong there:
//   - a Mart's "Forget a card" and "Leave" lay BEHIND the log on a wide screen (its goods wrapped onto a second shelf);
//   - after a Gym, the three key items stood under the cards and pushed the cards and "You won!" off the top;
//   - every key item added an icon to the top bar: sixty made a bar 350px tall, over the map;
//   - on the map, the road's plate covered the Relics button;
//   - a treasure said "You won!".
// And two that a finger could not do: read what a key item or an item does before taking it (it was a tooltip), and
// know how much max HP the cards are given up for.
// Each is checked on a desktop, a phone upright and a phone on its side.
//
//   node overworld/tests/pokespire_polish_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8703;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });

/** Stand a fresh run somewhere (in the page): its key items, then the stop it has come to. */
const stand = (page, sc) => page.evaluate(async (sc) => {
	const P = window.__pokespire, E = P.engine, wait = (ms) => new Promise((r) => setTimeout(r, ms));
	P.newRun('');
	for (let i = 0; i < 100 && !(P.view() && P.view().phase === 'starter'); i++) await wait(50);
	P.act({ t: 'pick', i: 0 });
	for (let i = 0; i < 100 && P.view().phase !== 'map'; i++) await wait(50);
	const R = P.run();
	let relics = sc.relics || [];
	if (sc.many) { const mod = await import('/pokespire/js/relics.js'); relics = mod.SPIRE_KEYS.slice(0, sc.many).map((k) => k.id); }
	for (const id of relics) R.relics.push({ kind: 'key', id });
	const node = (type) => { const n = R.map.rows.flat().find((x) => x.type === type) || { ...R.map.rows[1][0], type }; return { ...n, type }; };
	// (a fight won at once: the enemies at 1 HP and the team kept whole and shielded (runs are random, and a Gym's turn can take all a first Pokémon has: 2026-12-26), the first legal attack played until it is over)
	const win = () => { let k = 0; while (R.phase === 'combat' && k++ < 400) { for (const u of R.combat.units) { if (u.fainted) continue; if (u.side === 'foe') { u.hp = 1; u.block = 0; } else { u.hp = u.maxHp; u.block = 999; } } const L = E.legalRun(R); const a = L.find((x) => x.t === 'play' && x.target != null) || L.find((x) => x.t === 'play') || L.find((x) => x.t === 'end') || L[0]; const Q = E.actRun(R, a); for (const key of Object.keys(R)) delete R[key]; Object.assign(R, Q); } };
	if (sc.go === 'winFight') { E.arriveForTest(R, node('fight')); win(); }
	else if (sc.go === 'winGym') { E.arriveForTest(R, node('gym')); win(); }
	else if (sc.go === 'shop') { R.money = 900; E.arriveForTest(R, node('shop')); }
	else if (sc.go === 'treasure') { const n = R.map.rows.flat().find((x) => x.type === 'treasure'); R.pos = { r: n.r, c: n.c }; E.arriveForTest(R, n); }
	if (sc.long) { R.region.towns[R.act] = 'Wynanera Village'; R.money = 1234; }   // (the longest line the top bar's left can hold, beside its widest purse)
	P.refresh();
	await wait(700);
	return { phase: R.phase, relics: R.relics.length };
}, sc);
/** Where things are: boxes on the screen, and whether a press at a button's middle lands on that button. */
const look = (page) => page.evaluate(() => {
	const q = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
	const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) }; };
	const hit = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!at && (at === e || e.contains(at)); };
	const st = q('#stage'), k = st.getBoundingClientRect().width / st.offsetWidth;
	return {
		k, stage: box(st), hud: box(q('.ps-hud')), hudH: q('.ps-hud').offsetHeight, log: (() => { const l = q('.ps-log'); return l && l.offsetParent ? box(l) : { t: box(st).b, b: box(st).b }; })(),   /* (polish 3, stage 5: the log is a button on every screen, its strip hidden: "above the log" is "on the screen") */ head: q('.ps-main > .ps-head') ? { text: q('.ps-main > .ps-head').textContent, hit: hit(q('.ps-main > .ps-head')), ...box(q('.ps-main > .ps-head')) } : null,
		leave: { hit: hit(q('.b-leave')), ...box(q('.b-leave')) }, forget: { hit: hit(q('.b-remove-open')), ...box(q('.b-remove-open')) },
		buys: all('.b-buy').map((e) => ({ hit: hit(e), good: e.classList.contains('ps-itembtn'), ...box(e) })),
		takes: all('.b-take').map((e) => ({ hit: hit(e), ...box(e) })), boss: all('.b-takeboss').map((e) => ({ hit: hit(e), text: e.textContent, ...box(e) })),
		done: { hit: hit(q('.b-done')), ...box(q('.b-done')) },
		icons: all('.ps-hud .ps-relic').length, more: q('.ps-relicmore') ? q('.ps-relicmore').textContent : null,
		relicsBtn: { hit: hit(q('.b-relics')), ...box(q('.b-relics')) }, bagBtn: { hit: hit(q('.b-bag')), ...box(q('.b-bag')) },
		takeKey: q('.b-takekey') ? { text: q('.b-takekey').textContent, hit: hit(q('.b-takekey')), ...box(q('.b-takekey')) } : null,
		takeItem: q('.b-takeitem') ? { text: q('.b-takeitem').textContent, hit: hit(q('.b-takeitem')), ...box(q('.b-takeitem')) } : null,
		hpFor: q('.b-hpforcard') ? { text: q('.b-hpforcard').textContent, hit: hit(q('.b-hpforcard')), ...box(q('.b-hpforcard')) } : null,
		wide: document.documentElement.scrollWidth <= innerWidth + 1,
	};
});
const inside = (b, s) => b && b.l >= s.l - 1 && b.r <= s.r + 1 && b.t >= s.t - 1 && b.b <= s.b + 1;

try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['landscape', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `polish_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });

		// ---- the Mart: every good and both buttons can be pressed
		await stand(page, { go: 'shop', relics: ['shoalshell'] });
		const m = await look(page);
		await shot('mart'); if (SHOTS) { await sleep(1000); await shot('mart_settled'); }   // (a headless browser paints first when it is photographed: the second picture is the Mart once its cards have been dealt)
		A(m.buys.length >= 9 && m.buys.filter((b) => b.good).length >= 4, `[${name}] the Mart shows its cards and its goods (${m.buys.length})`);
		A(m.leave.hit && m.forget.hit && m.leave.b <= m.log.t + 1 && m.forget.b <= m.log.t + 1 && inside(m.leave, m.stage), `[${name}] "Forget a card" and "Leave" are above the log and can be pressed`, [m.leave, m.forget, m.log]);
		A(m.buys.every((b) => b.hit && inside(b, m.stage) && b.t >= m.hud.b - 1 && b.b <= m.log.t + 1), `[${name}] every card and good for sale is on the screen, between the bar and the log`, m.buys.filter((b) => !(b.hit && inside(b, m.stage) && b.t >= m.hud.b - 1 && b.b <= m.log.t + 1)));
		A(m.wide, `[${name}] and the page does not scroll sideways`);

		// ---- after a Gym: the cards, the three key items, the item and Skip, all on the screen
		await stand(page, { go: 'winGym' });
		const g = await look(page);
		await shot('gym');
		A(g.takes.length >= 3 && g.boss.length === 3, `[${name}] after a Gym: cards and three key items are offered`, [g.takes.length, g.boss.length]);
		A(g.head && /You won!/.test(g.head.text) && g.head.hit && g.head.t >= g.hud.b - 1, `[${name}] "You won!" is under the bar, not behind it`, [g.head, g.hud]);
		A(g.takes.every((b) => b.hit && b.t >= g.hud.b - 1 && b.b <= g.log.t + 1), `[${name}] every card is clear of the bar and the log`, [g.takes, g.hud]);
		A(g.boss.every((b) => b.hit && inside(b, g.stage) && b.b <= g.log.t + 1 && /: \S/.test(b.text)), `[${name}] each of the three key items can be pressed and says what it does`, g.boss);
		A(g.done.hit && g.done.b <= g.log.t + 1, `[${name}] and so can Skip`);
		if (g.takeItem) A(g.takeItem.hit && g.takeItem.text.replace(/\s+/g, ' ').length > 'Take the '.length + 12 && g.takeItem.b <= g.log.t + 1, `[${name}] the item on offer says what it does, on its button`, g.takeItem);

		// ---- sixty key items: the bar stays a bar
		const one = await (async () => { await stand(page, { relics: ['shoalshell'] }); return look(page); })();
		await stand(page, { many: 60, long: true });
		const r = await look(page);
		await shot('relics');
		A(r.icons === 7 && r.more === '+53', `[${name}] with 60 key items the bar shows 7 icons and "+53"`, [r.icons, r.more]);
		A(one.icons === 1 && one.more === null && r.hudH <= one.hudH + 2, `[${name}] and is no taller than with one, even on the road to a long name (${one.hudH} > ${r.hudH})`, [one.hudH, r.hudH]);
		A(r.relicsBtn.hit && r.bagBtn.hit && inside(r.relicsBtn, r.stage), `[${name}] on the map, Bag and Relics can be pressed (the road's plate is not over them)`, [r.relicsBtn, r.bagBtn]);
		await page.evaluate(() => document.querySelector('.b-relics').click());
		await sleep(250);
		const rows = await page.evaluate(() => document.querySelectorAll('.ps-mrow').length);
		A(rows === 60, `[${name}] "Relics" lists all 60`, rows);
		await page.keyboard.press('Escape');
		await sleep(150);
		await page.evaluate(() => { const b = [...document.querySelectorAll('.ps-modal .btn, .modal .btn')].find((x) => /close|back|ok/i.test(x.textContent)); if (b) b.click(); });
		await sleep(150);

		// ---- a treasure is not a win, and its key item says what it does
		await stand(page, { go: 'treasure' });
		const t = await look(page);
		await shot('treasure');
		A(t.head && /^Treasure!/.test(t.head.text) && !/won/i.test(t.head.text) && /\+\$\d+/.test(t.head.text), `[${name}] a treasure says "Treasure!" and what it held, not "You won!"`, t.head && t.head.text);
		A(t.takeKey && t.takeKey.hit && t.takeKey.text.replace(/\s+/g, ' ').length > 'Take the '.length + 14 && inside(t.takeKey, t.stage), `[${name}] its key item says what it does, on its button`, t.takeKey);

		// ---- a fight won with the Shoal Shell: how much max HP the cards are given up for
		await stand(page, { go: 'winFight', relics: ['shoalshell'] });
		const w = await look(page);
		await shot('shell');
		A(w.head && /You won!/.test(w.head.text), `[${name}] a fight won still says "You won!"`);
		A(w.hpFor && /gains 2 max HP/.test(w.hpFor.text) && w.hpFor.hit && inside(w.hpFor, w.stage) && w.hpFor.w < w.stage.w * 0.9, `[${name}] the cards may be given up for 2 max HP each, and the button says the 2`, w.hpFor);
		A(w.takes.every((b) => b.hit) && w.done.hit, `[${name}] with the cards and Skip still pressable`);

		// ---- the Friend Ball: after a wild fight, taking a card brings a SECOND set of cards
		await stand(page, { go: 'winFight', relics: ['friendball'] });
		const fb0 = await page.evaluate(() => ({ cards: [...document.querySelectorAll('.b-take')].map((e) => e.textContent), second: !!window.__pokespire.run().pending.reward.second }));
		await page.evaluate(() => window.__pokespire.act({ t: 'take', i: 0 }));
		await sleep(500);
		const fb1 = await look(page);
		const fb1c = await page.evaluate(() => ({ cards: [...document.querySelectorAll('.b-take')].map((e) => e.textContent), rw: window.__pokespire.run().pending.reward, deck: window.__pokespire.run().team[0].deck.length }));
		await shot('friendball');
		A(fb0.second && fb0.cards.length >= 3 && fb1c.cards.length >= 3 && !fb1c.rw.took && !fb1c.rw.second, `[${name}] Friend Ball: a card taken, and a second set of cards is on the screen`, [fb0.cards.length, fb1c.cards.length, fb1c.rw.took]);
		A(fb1.takes.every((b) => b.hit && b.t >= fb1.hud.b - 1 && b.b <= fb1.log.t + 1) && fb1.done.hit, `[${name}] every card of the second set can be pressed, and Skip`);
		await page.evaluate(() => window.__pokespire.act({ t: 'take', i: 0 }));
		await sleep(400);
		const fb2 = await page.evaluate(() => ({ cards: document.querySelectorAll('.b-take').length, deck: window.__pokespire.run().team[0].deck.length, done: document.querySelector('.b-done') ? document.querySelector('.b-done').textContent : null }));
		A(fb2.cards === 0 && fb2.deck === fb1c.deck + 1 && /Continue/.test(fb2.done || ''), `[${name}] the second card taken: no third set, and "Continue"`, fb2);

		// ---- the Fast Ball: after the first step, EVERY stop of the next row can be gone to; the others are marked, and counted
		const fly = await page.evaluate(async () => {
			const P = window.__pokespire, E = P.engine, wait = (ms) => new Promise((r) => setTimeout(r, ms));
			P.newRun(''); for (let i = 0; i < 100 && !(P.view() && P.view().phase === 'starter'); i++) await wait(50);
			P.act({ t: 'pick', i: 0 }); for (let i = 0; i < 100 && P.view().phase !== 'map'; i++) await wait(50);
			const R = P.run();
			// (stand on a first-row stop whose paths do not reach the whole second row, as if it had been walked to)
			const start = R.map.rows[0].find((n) => n && n.next.length < R.map.rows[1].filter(Boolean).length) || R.map.rows[0].find(Boolean);
			R.pos = { r: start.r, c: start.c }; R.floor = 1; R.phase = 'map'; R.pending = null;
			P.refresh(); await wait(200);
			const plain = { can: document.querySelectorAll('.ps-node.can').length, fly: document.querySelectorAll('.ps-node.fly').length, note: !!document.querySelector('.ps-flynote') };
			E.gainKeyForTest(R, 'fastball');
			P.refresh(); await wait(200);
			return { plain, row: R.map.rows[1].filter(Boolean).length, paths: start.next.length, wings: R.wings, view: P.view().wings };
		});
		const fl = await page.evaluate((hitSrc) => { const hit = eval(hitSrc), st = document.getElementById('stage').getBoundingClientRect(), n = document.querySelector('.ps-flynote'), r = n ? n.getBoundingClientRect() : null; return { can: document.querySelectorAll('.ps-node.can').length, fly: [...document.querySelectorAll('.ps-node.fly')].map((e) => ({ hit: hit(e), off: e.disabled, title: e.title, col: getComputedStyle(e).borderTopColor })), note: n ? n.textContent : null, noteIn: !!r && r.left >= st.left - 1 && r.right <= st.right + 1 && hit(n), plainCol: (() => { const e = document.querySelector('.ps-node.can:not(.fly)'); return e ? getComputedStyle(e).borderTopColor : null; })() }; }, `(e) => { if (!e) return false; const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!at && (at === e || e.contains(at)); }`);
		await shot('fastball');
		A(fly.plain.can === fly.paths && fly.plain.fly === 0 && !fly.plain.note && fly.paths < fly.row, `[${name}] without the Fast Ball: only the stops a path leads to (${fly.paths} of ${fly.row})`, fly);
		A(fly.wings === 3 && fly.view === 3 && fl.can === fly.row && fl.fly.length === fly.row - fly.paths, `[${name}] with it: every stop of the next row can be gone to (${fl.can}), ${fl.fly.length} of them off the path`, [fl.can, fl.fly.length]);
		A(fl.fly.every((e) => e.hit && !e.off && /off the path/.test(e.title) && e.col !== fl.plainCol), `[${name}] the stops off the path are marked in their own colour and can be pressed`, fl.fly);
		A(/Fast Ball/.test(fl.note || '') && /3 left/.test(fl.note || '') && fl.noteIn, `[${name}] and the map says what the Fast Ball does and that 3 are left`, fl.note);
		const went = await page.evaluate(async () => { const P = window.__pokespire, f = document.querySelector('.ps-node.fly'); const c = +f.dataset.c; f.click(); await new Promise((r) => setTimeout(r, 60)); return { wings: P.run().wings, pos: P.run().pos, c, log: P.run().log.slice(-3) }; });
		A(went.wings === 2 && went.pos && went.pos.c === went.c && went.pos.r === 1, `[${name}] pressing one goes there and uses one up (2 left)`, went);

		A(errors.length === 0, `[${name}] no errors on the page`, errors.slice(0, 3));
		await page.close();
	}
} finally {
	await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
