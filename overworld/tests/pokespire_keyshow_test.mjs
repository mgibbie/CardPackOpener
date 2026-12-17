// Pokespire, polish round 2, stage 3: KEY ITEMS HAVE A PRESENCE (Plans/POKESPIRE_POLISH2_PLAN.md; owner, 2026-12-17).
//   - a reveal: a key item just got is shown large with its name and its words, for a moment or until a press; several queue;
//     it takes no press from what is under it;
//   - a count on the ones that count: the uses left ("three times off the path", "the next 3 combats") and, in a fight, how
//     many more until an "every Nth" works;
//   - a flash when one works: its icon pulses and its name floats by the Pokemon it worked for;
//   - many of them: the bar shows the newest first with the tier's colour on each, "+N" folds the rest open, and the full list
//     groups them: in a fight, on the road, done.
// The plan's test: a run given twenty key items; each kind of count; a fight where three fire in one turn.
//
//   node overworld/tests/pokespire_keyshow_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { KEY } from '../../pokespire/js/relics.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8737;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(30); } return false; }

// (the twenty: the ones that count, three that work on the third Attack of a turn, one on every Attack, and others of each tier)
const COUNTING = ['fastball', 'inflatableboat', 'luxuryball', 'electricalcord', 'sootsack'];
const WORKERS = ['greenscarf', 'bluescarf', 'yellowscarf', 'luckypunch'];
const REST = [...KEY.values()].filter((k) => !COUNTING.includes(k.id) && !WORKERS.includes(k.id) && !k.gain && !k.run && !(k.triggers || []).length && (k.passive || []).length && !k.curse).map((k) => k.id).slice(0, 11);
const TWENTY = [...COUNTING, ...WORKERS, ...REST];
A(TWENTY.length === 20 && TWENTY.every((id) => KEY.has(id)), 'twenty key items to give a run', TWENTY.length);

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ')));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `keyshow_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=glossary`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('pokespire_words', '["Stitch","Hex","Temper","Shade","Sly"]'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun(''));
		await sleep(400);
		// (the run is played to the map)
		const to = (phase) => page.evaluate(async (phase) => {
			const X = window.__pokespire, { chooseRun } = await import('/pokespire/js/autoplay.js'), { legalRun } = await import('/pokespire/js/run.js');
			let x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
			for (let n = 0; n < 300; n++) { const R = X.run(); if (!R) return 'none'; if (R.phase === phase && (phase !== 'combat' || R.combat.phase === 'player')) return 'ok'; X.act(chooseRun(R, legalRun, r)); }
			return 'none';
		}, phase);
		A((await to('map')) === 'ok', `[${name}] a run stands on the map`);
		await sleep(500);
		const give = (ids) => page.evaluate(async (ids) => { const X = window.__pokespire, { gainKeyForTest } = await import('/pokespire/js/run.js'); for (const id of ids) gainKeyForTest(X.run(), id); X.refresh(); }, ids);
		const reveal = () => page.evaluate(() => { const e = document.querySelector('.ps-reveal'); if (!e) return null; const b = e.getBoundingClientRect(); return { key: e.dataset.key, name: e.querySelector('.ps-revealname').textContent, text: e.querySelector('.ps-revealtext').textContent, top: e.querySelector('.ps-revealtop').textContent, icon: !!e.querySelector('.ps-revealicon .ps-nicon'), big: e.querySelector('.ps-revealicon .ps-nicon') ? e.querySelector('.ps-revealicon .ps-nicon').getBoundingClientRect().width : 0, inside: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight, through: getComputedStyle(e).pointerEvents }; });
		// ---- a reveal
		A((await reveal()) === null && (await page.evaluate(() => window.__pokespire.reveals().length)) === 0, `[${name}] the key item a run starts with is not announced again`);
		await give(['fastball']);
		let rv = await reveal();
		A(rv && rv.key === 'fastball' && rv.name === KEY.get('fastball').name && rv.text === KEY.get('fastball').text && rv.icon && rv.big >= 28 && rv.inside && rv.through === 'none', `[${name}] a key item just got is shown large, with its name and its words, and takes no press`, rv);
		await sleep(450); await shot('1_reveal');
		A(await waitFor(async () => !(await reveal()), (await page.evaluate(() => window.__pokespire.revealMs())) + 800), `[${name}] it goes by itself after a moment`);
		await give(['inflatableboat', 'luxuryball', 'electricalcord']);
		rv = await reveal();
		A(rv && rv.key === 'inflatableboat' && /2 more/.test(rv.top), `[${name}] three got at once: the first is shown, and it says two more wait`, rv);
		await page.mouse.click(4, vp.height - 4); await sleep(150);
		rv = await reveal();
		A(rv && rv.key === 'luxuryball' && /1 more/.test(rv.top), `[${name}] a press goes on to the next`, rv);
		await page.keyboard.press('KeyX'); await sleep(150);
		rv = await reveal();
		A(rv && rv.key === 'electricalcord', `[${name}] and a key does too`, rv);
		await page.mouse.click(4, vp.height - 4); await sleep(150);
		A((await reveal()) === null && (await page.evaluate(() => window.__pokespire.reveals().join())) === 'fastball,inflatableboat,luxuryball,electricalcord', `[${name}] each was shown once, in the order they came`);
		// ---- the bar: newest first, the tier's colour, the number left; "+N" folds the rest open
		await give(TWENTY.filter((id) => !['fastball', 'inflatableboat', 'luxuryball', 'electricalcord'].includes(id)));
		for (let i = 0; i < 20 && (await reveal()); i++) { await page.keyboard.press('KeyX'); await sleep(60); }
		const bar = () => page.evaluate(() => { const icons = [...document.querySelectorAll('.ps-relics .ps-relic')], more = document.querySelector('.ps-relicmore'); return { ids: icons.map((e) => e.dataset.key), tiers: icons.map((e) => [...e.classList].find((c) => c.startsWith('t-')) || ''), counts: Object.fromEntries(icons.filter((e) => e.querySelector('.ps-rcount')).map((e) => [e.dataset.key, e.querySelector('.ps-rcount').textContent])), more: more ? more.textContent : null, isBtn: more ? more.tagName : '', open: document.querySelector('.ps-relics').classList.contains('open') }; });
		let b = await bar();
		const all = await page.evaluate(() => window.__pokespire.view().relics.map((r) => r.id));
		A(all.length >= 20 && b.ids.length === 7 && b.ids.join() === all.slice(-7).reverse().join() && b.more === '+' + (all.length - 7) && b.isBtn === 'BUTTON' && !b.open, `[${name}] ${all.length} key items: the bar shows the 7 newest, newest first, and "+${all.length - 7}"`, b);
		A(b.tiers.filter(Boolean).length >= 5, `[${name}] with the tier's colour on each`, b.tiers);
		await (name === 'phone' ? page.tap('.ps-relicmore') : page.click('.ps-relicmore')); await sleep(200);
		b = await bar();
		A(b.open && b.ids.length === all.length && b.ids[0] === all[all.length - 1] && b.more === 'less', `[${name}] "+N" folds them all open`, { n: b.ids.length, more: b.more });
		A(b.counts.fastball === '3' && b.counts.inflatableboat === '3' && b.counts.luxuryball === '2' && !('electricalcord' in b.counts), `[${name}] the ones that are used up carry the number left (3 times off the path, 3 combats, 2 treasures); an "every Nth" has none outside a fight`, b.counts);
		const fits = await page.evaluate(() => [...document.querySelectorAll('.ps-relics .ps-relic')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }));
		A(fits, `[${name}] and all of them are on the screen`);
		await shot('2_open');
		// ---- the full list, grouped
		await page.evaluate(() => document.querySelector('.b-relics').click()); await sleep(250);
		const list = await page.evaluate(() => { const m = document.querySelector('.ps-modal.ps-keys'); if (!m) return null; return { heads: [...m.querySelectorAll('.ps-keygroup')].map((e) => e.textContent), rows: m.querySelectorAll('.ps-mrow').length, left: [...m.querySelectorAll('.ps-rleft')].map((e) => e.textContent), first: (m.querySelector('.ps-keygroup + .ps-mrow b') || {}).textContent }; });
		A(list && list.rows === all.length && /^In a fight \(\d+\)$/.test(list.heads[0]) && /^On the road \(\d+\)$/.test(list.heads[1]) && list.left.includes('3 left') && list.left.includes('2 left'), `[${name}] "Relics" lists them all, grouped by what they do, with the number left`, list);
		await shot('3_list');
		await page.keyboard.press('KeyX'); await sleep(200);
		await (name === 'phone' ? page.tap('.ps-relicmore') : page.click('.ps-relicmore')); await sleep(200);
		A(!(await bar()).open, `[${name}] "less" folds them away again`);
		// ---- in a fight: the count on an "every Nth", and three that work in one turn
		A((await to('combat')) === 'ok', `[${name}] the run goes on to a fight`);
		await sleep(900);
		for (let i = 0; i < 6 && (await reveal()); i++) { await page.keyboard.press('KeyX'); await sleep(60); }
		const boat = await page.evaluate(() => ({ n: window.__pokespire.keyCount('inflatableboat'), cord: window.__pokespire.keyCount('electricalcord'), soot: window.__pokespire.keyCount('sootsack'), hp: window.__pokespire.run().combat.units.filter((u) => u.side === 'foe').map((u) => u.hp) }));
		A(boat.n === 2 && boat.hp.every((h) => h === 1), `[${name}] the boat worked for this combat: 2 left`, boat);
		A(boat.cord === 10 && boat.soot === 10, `[${name}] in a fight an "every 10th" shows 10 to go`, boat);
		const attack = (k) => page.evaluate(async (k) => {
			const X = window.__pokespire, { CARD } = await import('/pokespire/js/combat.js'), C = X.run().combat, me = C.units.find((u) => u.side === 'you');
			for (const u of C.units) { u.hp = u.maxHp; if (u.side === 'foe') { u.maxHp = 400; u.hp = 400; } }
			const atk = [...me.hand, ...me.draw, ...me.discard].map((x) => x.id).find((id) => CARD.get(id) && CARD.get(id).kind === 'attack' && CARD.get(id).target === 'enemy');
			while (me.hand.length < 2) me.hand.push({ k: ++C.k, id: atk });
			me.hand[0].id = atk; delete me.hand[0].cc; me.energy = 9;
			X.refresh();
			const n0 = X.keyFx().length;
			X.press(X.legal().find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.h === 0));
			return { fx: X.keyFx().slice(n0), floats: [...document.querySelectorAll('.ps-unit.side-you .ps-float.keyname')].map((e) => e.textContent), pulsing: [...document.querySelectorAll('.ps-relics .fx-work')].map((e) => e.dataset.key || 'more'), cord: X.keyCount('electricalcord'), soot: X.keyCount('sootsack'), me: me.uid, k };
		}, k);
		const a1 = await attack(1);
		A(a1.fx.length === 1 && a1.fx[0].id === 'greenscarf' && a1.fx[0].uid === a1.me && a1.floats.join() === KEY.get('greenscarf').name && a1.pulsing.join() === 'more', `[${name}] an Attack is played: the key item that worked pulses (it is folded away, so the "+N" pulses for it), and its name floats by the Pokemon`, a1);
		A(a1.cord === 9 && a1.soot === 9, `[${name}] and the counts go down to 9`, a1);
		await sleep(250);
		await attack(2); await sleep(250);
		const a3 = await attack(3);
		const got = a3.fx.map((f) => f.id).sort().join();
		A(got === ['bluescarf', 'greenscarf', 'luckypunch', 'yellowscarf'].join() && a3.floats.length === 4 && new Set(a3.floats).size === 4 && a3.pulsing.length >= 1, `[${name}] the third Attack of the turn: four work at once, each is named and each pulses`, a3);
		A(a3.cord === 7 && a3.soot === 7, `[${name}] the counts are at 7`, a3);
		await shot('4_work');
		A(await waitFor(() => page.evaluate(() => !document.querySelector('.ps-float.keyname') && !document.querySelector('.ps-relics .fx-work')), 2500), `[${name}] then the names and the pulses are gone`);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
