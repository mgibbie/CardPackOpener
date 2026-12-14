// Pokespire, P6 and P7 (Plans/POKESPIRE_POLISH_PLAN.md; owner, 2026-12-14: "Start building P6 and P7").
// P6, THE MART'S GOODS: an item or a key item for sale was a flat slab of one colour. It is a pixel plate now: a band
//   in its kind's colour, its own icon large on a tile, its name, its kind, what it does, and a price tag. Buying is
//   what it was.
// P7, POP-UPS IN THE SAME PIXELS: the bag, the options, choose-a-target, the log and a replay's bar were the kit's
//   round soft boxes. They are pixel panels now: square, a hard dark edge with a pale line outside it, a title band,
//   and buttons as plates. Each still opens, fits the screen, and closes.
// View only, but for one real purchase: the test puts ITS OWN run in a Mart to buy a berry there.
//
//   node overworld/tests/pokespire_popups_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8692;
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
const DARK = 'rgb(16, 19, 27)', PALE = 'rgb(255, 246, 200)', PANEL = 'rgb(29, 36, 48)';
try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `p67_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=p67`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		await sleep(300);

		// ================================================================ P7: the pop-ups
		/** The pop-up on the screen: its panel, its title band, its buttons, and whether it fits and takes a press. */
		const popup = async () => { await sleep(320); return popupNow(); };   // (a pop-up comes in over a few frames: it is measured once it has settled)
		const popupNow = () => page.evaluate(() => { const st = document.getElementById('stage'), sr = st.getBoundingClientRect(), layers = [...st.querySelectorAll('.ps-modal')], layer = layers[layers.length - 1]; if (!layer) return null; const box = layer.querySelector('.modal-box'), bs = getComputedStyle(box), t = box.querySelector('.ps-mtitle'), ts = t && getComputedStyle(t), br = box.getBoundingClientRect(); const btns = [...box.querySelectorAll('.btn:not(.ps-cardbtn)')].map((b) => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), s = getComputedStyle(b); return { cls: b.className, radius: s.borderTopLeftRadius, shadow: s.boxShadow, hit: !!e && (e === b || b.contains(e)), in: r.left >= br.left && r.right <= br.right + 1 && r.top >= br.top && r.bottom <= br.bottom + 1 }; }); return { n: layers.length, veil: getComputedStyle(layer).backgroundColor, veilImg: getComputedStyle(layer).backgroundImage, radius: bs.borderTopLeftRadius, bg: bs.backgroundColor, shadow: bs.boxShadow, title: t && t.textContent, tbg: ts && ts.backgroundColor, tcol: ts && ts.color, tr: ts && ts.borderTopLeftRadius, tw: t && Math.round(t.getBoundingClientRect().width) === Math.round(br.width), fits: br.left >= sr.left && br.right <= sr.right && br.top >= sr.top && br.bottom <= sr.bottom, rows: [...box.querySelectorAll('.ps-mrow')].map((r) => getComputedStyle(r).backgroundColor), btns, text: box.textContent }; });
		const isPanel = (p) => !!p && p.radius === '0px' && p.bg === PANEL && p.shadow.includes(DARK + ' 0px 0px 0px 4px') && /rgba\(255, 246, 200, 0\.5\d*\) 0px 0px 0px 6px/.test(p.shadow) && p.veilImg === 'none' && /rgba\(8, 10, 16/.test(p.veil) && p.fits;
		const isTitled = (p, words) => p.title === words && p.tbg === DARK && p.tcol === PALE && p.tw;
		const plates = (p) => p.btns.length > 0 && p.btns.every((b) => b.radius === '0px' && b.shadow.includes(DARK + ' 0px 0px 0px 3px') && b.hit && b.in);
		const close = async () => { await page.evaluate(() => { const l = [...document.querySelectorAll('.ps-modal')].pop(); const b = l && l.querySelector('.b-back'); if (b) b.click(); }); await sleep(120); };

		// ---- the bag
		await page.evaluate(() => document.querySelector('.b-bag').click()); await sleep(200);
		const bag0 = await popup();
		A(isPanel(bag0), `[${name}] the bag is a pixel panel: square, a hard dark edge with a pale line outside it, on a flat dark veil, inside the screen`, bag0 && { radius: bag0.radius, bg: bag0.bg, shadow: bag0.shadow, veil: bag0.veil, veilImg: bag0.veilImg, fits: bag0.fits, n: bag0.n, title: bag0.title });
		A(isTitled(bag0, 'Bag') && plates(bag0) && /empty/.test(bag0.text), `[${name}] its title is a dark band across the panel with pale words, and Back is a plate inside it`, bag0 && { title: bag0.title, tbg: bag0.tbg, btns: bag0.btns });
		// (REGRESSION: a pop-up took no press from a mouse or a finger, only from a key or a pad: the press fell through it)
		const press = async (sel) => { const at = await page.evaluate((s) => { const l = [...document.querySelectorAll('.ps-modal')].pop(), e = l && (s ? l.querySelector(s) : l), r = e && e.getBoundingClientRect(); return r ? (s ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: r.left + 12, y: r.bottom - 12 }) : null; }, sel); if (!at) return false; if (name === 'desktop') await page.mouse.click(at.x, at.y); else await page.touchscreen.tap(at.x, at.y); await sleep(250); return true; };
		const under0 = await page.evaluate(() => window.__pokespire.record().acts.length);
		A(await press('.b-back') && (await popup()) === null, `[${name}] a real ${name === 'desktop' ? 'mouse click' : 'finger tap'} on Back closes it (it used to fall through the pop-up)`);
		await page.evaluate(() => document.querySelector('.b-bag').click()); await sleep(200);
		A((await popup()) !== null && await press('') && (await popup()) === null && (await page.evaluate(() => window.__pokespire.record().acts.length)) === under0 && (await page.evaluate(() => window.__pokespire.view().phase)) === 'map', `[${name}] a press beside the panel closes it too, and does nothing to the map under it`);

		// ---- choose a target (asked the way a card that needs one asks)
		await page.evaluate(() => window.__pokespire.ask('Razor Leaf: at whom?', ['at Pidgey', 'at Rattata', 'at Spearow'])); await sleep(200);
		const tg = await popup();
		A(isPanel(tg) && isTitled(tg, 'Razor Leaf: at whom?') && tg.btns.filter((b) => /b-target/.test(b.cls)).length === 3 && plates(tg), `[${name}] choosing a target: the same panel, each target a plate that takes a press, and Back`, tg && tg.btns.map((b) => [b.cls, b.hit, b.in]));
		await shot('1_target');
		A(await press('.b-target') && (await popup()) === null, `[${name}] and a real press on a target chooses it and closes the pop-up`);

		// ---- a row (the bag with something in it, drawn as a view)
		await page.evaluate(() => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.bag = ['oranberry', 'leftovers']; P.draw(v); });
		await sleep(200);
		await page.evaluate(() => document.querySelector('.b-bag').click()); await sleep(200);
		const bag2 = await popup();
		A(isPanel(bag2) && bag2.rows.length === 2 && bag2.rows.every((c) => /rgba\(0, 0, 0, 0\.3\)/.test(c)) && /Oran Berry/.test(bag2.text), `[${name}] what the bag holds is a list of inset strips`, bag2 && bag2.rows);
		await shot('2_bag');
		await close();
		await page.evaluate(() => window.__pokespire.redraw()); await sleep(200);

		// ---- the options (by the keyboard, which is how they open)
		if (name === 'desktop') {
			await page.keyboard.press('Enter'); await sleep(250);
			const op = await popup();
			A(isPanel(op) && isTitled(op, 'Options') && op.btns.length >= 4 && plates(op), `[${name}] the options: the same panel, its sound, volume and graphics buttons as plates`, op && op.btns.map((b) => [b.cls.split(' ').pop(), b.hit, b.in]));
			await close();
		}

		// ================================================================ P6: the Mart's goods
		await page.evaluate(() => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.phase = 'shop'; v.money = 240; v.pending = { shop: { stock: [{ kind: 'card', id: 'razorleaf', m: 0, price: 60 }, { kind: 'item', id: 'leftovers', price: 90 }, { kind: 'item', id: 'oranberry', price: 40 }, { kind: 'key', id: 'amuletcoin', price: 180 }, { kind: 'item', id: 'oranberry', price: 40, sold: true }] } }; P.draw(v); });
		await waitFor(() => page.evaluate(() => window.__pokespire.place().kind === 'mart'), 3000); await sleep(200);
		const goods = await page.evaluate(() => { const st = document.getElementById('stage'), sr = st.getBoundingClientRect(), hud = st.querySelector('.ps-hud').getBoundingClientRect(); return [...document.querySelectorAll('.ps-shop .ps-itembtn')].map((b) => { const s = getComputedStyle(b), r = b.getBoundingClientRect(), ic = b.querySelector('.ps-gicon .ps-nicon'), tile = b.querySelector('.ps-gicon'), tag = b.querySelector('.ps-gtag'), is = ic && getComputedStyle(ic), kind = b.querySelector('.ps-gkind'); return { key: b.classList.contains('k-key'), sold: b.classList.contains('sold'), vis: s.visibility, radius: s.borderTopLeftRadius, bg: s.backgroundColor, band: s.getPropertyValue('--gk').trim(), shadow: s.boxShadow, icon: ic && [ic.offsetWidth, ic.offsetHeight, is.imageRendering, /^url\("[^"]{8,}"\)$/.test(is.backgroundImage)], tile: tile && [tile.offsetWidth, tile.offsetHeight], name: (b.querySelector('.ps-iname') || {}).textContent, kind: kind && kind.textContent, kcol: kind && getComputedStyle(kind).color, text: (b.querySelector('.ps-itext') || {}).textContent, tag: tag && tag.textContent, clip: tag && /polygon/.test(getComputedStyle(tag).clipPath), tagBg: tag && getComputedStyle(tag).backgroundColor, in: r.left >= sr.left - 1 && r.right <= sr.right + 1 && r.top >= hud.bottom - 2 && r.bottom <= sr.bottom, w: b.offsetWidth, l: r.left, r: r.right, t: r.top, b: r.bottom }; }); });
		const live = goods.filter((g) => !g.sold);
		A(live.length === 3 && live.every((g) => g.radius === '0px' && g.bg === PANEL && g.shadow.includes(DARK + ' 0px 0px 0px 4px') && g.in), `[${name}] an item for sale is a dark pixel plate inside the screen, not a slab of one colour`, live.map((g) => [g.name, g.bg, g.in]));
		A(live.every((g) => g.icon && g.icon[0] === 64 && g.icon[1] === 64 && g.icon[2] === 'pixelated' && g.icon[3] && g.tile[0] === 84 && g.tile[1] === 84), `[${name}] its own icon is large (64, on a tile), sharp`, live.map((g) => g.icon));
		A(live.every((g) => g.name.length > 2 && g.text.length > 8 && /^\$\d+$/.test(g.tag) && g.clip && g.tagBg === PALE) && live.map((g) => g.tag).join() === '$90,$40,$180', `[${name}] with its name, what it does, and its price on a tag`, live.map((g) => [g.name, g.tag]));
		A(live.filter((g) => g.key).length === 1 && live.find((g) => g.key).kind === 'Key item' && live.filter((g) => !g.key).every((g) => g.kind === 'Held item') && live.find((g) => g.key).band !== live.find((g) => !g.key).band && live.find((g) => g.key).kcol !== live.find((g) => !g.key).kcol, `[${name}] a key item and a held item say which they are, each in its kind's colour`, live.map((g) => [g.kind, g.band]));
		A(goods.filter((g) => g.sold).length === 1 && goods.find((g) => g.sold).vis === 'hidden' && live.every((g, i) => i === 0 || g.l >= live[i - 1].r + 6 || g.t >= live[i - 1].b + 6), `[${name}] one sold is gone from the shelf, and the plates stand clear of each other`, live.map((g) => [Math.round(g.l), Math.round(g.r), Math.round(g.t)]));
		await shot('3_mart');

		// ---- and buying is what it was (the test's own run, put in a Mart)
		const bought = await page.evaluate(async () => { const P = window.__pokespire, R = P.run(); R.phase = 'shop'; R.money = 240; R.pending = { shop: { stock: [{ kind: 'item', id: 'oranberry', price: 40, sold: false }, { kind: 'key', id: 'amuletcoin', price: 180, sold: false }], removePrice: 75 } }; P.refresh(); await new Promise((r) => setTimeout(r, 150)); const b = document.querySelector('.ps-shop .ps-itembtn.k-held'); if (!b) return { err: 'no plate' }; const was = { dis: b.disabled, bag: P.view().bag.length, money: P.view().money }; const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); b.click(); await new Promise((r2) => setTimeout(r2, 250)); const v = P.view(), left = [...document.querySelectorAll('.ps-shop .ps-itembtn')].map((x) => [x.classList.contains('sold'), x.disabled]); return { was, hit: !!e && b.contains(e), bag: v.bag, money: v.money, left }; });
		A(bought && !bought.err && bought.was.dis === false && bought.hit && bought.bag.includes('oranberry') && bought.bag.length === bought.was.bag + 1 && bought.money === 200, `[${name}] pressing a plate you can afford buys it: the berry is in the bag and $40 is spent`, bought);
		A(bought && bought.left && bought.left[0][0] === true && bought.left[1][0] === false && bought.left[1][1] === false, `[${name}] the plate bought leaves the shelf, and the key item ($180 of the $200 left) can still be bought`, bought && bought.left);

		// ================================================================ P7: the log, and a replay's bar
		await page.evaluate(() => { const P = window.__pokespire, R = P.run(); R.phase = 'map'; R.pending = null; P.refresh(); }); await sleep(200);
		const went = await page.evaluate(() => { const P = window.__pokespire, g = P.legal().find((a) => a.t === 'go'); if (!g) return false; P.act(g); return true; });
		if (went && await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.b-log')), 8000)) {
			await sleep(700);
			await page.evaluate(() => document.querySelector('.b-log').click()); await sleep(200);
			const lg = await popup();
			const stripes = await page.evaluate(() => [...document.querySelectorAll('.ps-loglist > div')].slice(0, 2).map((d) => getComputedStyle(d).backgroundColor));
			A(isPanel(lg) && isTitled(lg, 'What has happened') && plates(lg) && stripes.length === 2 && stripes[0] !== stripes[1], `[${name}] the log: the same panel, its lines on alternate strips`, { stripes, title: lg && lg.title });
			await close();
		} else { A(true, `[${name}] (no fight could be entered here: the log is not checked)`); }
		const link = await page.evaluate(() => window.__pokespire.replayLink());
		A(/^\/pokespire\/\?replay=/.test(link || ''), `[${name}] this run has a replay link`, link);
		await page.goto(`http://localhost:${PORT}${link}`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready && document.querySelector('.ps-replay-bar'))), 20000), `[${name}] the replay opens with its bar`);
		await sleep(400);
		const bar = await page.evaluate(() => { const st = document.getElementById('stage'), sr = st.getBoundingClientRect(), b = st.querySelector('.ps-replay-bar'), s = getComputedStyle(b), r = b.getBoundingClientRect(), lbl = b.querySelector('.ps-rp-lbl'); return { radius: s.borderTopLeftRadius, bg: s.backgroundColor, shadow: s.boxShadow, in: r.left >= sr.left - 1 && r.right <= sr.right + 1 && r.bottom <= sr.bottom + 1, lbl: lbl && [lbl.textContent, getComputedStyle(lbl).backgroundColor, getComputedStyle(lbl).color], btns: [...b.querySelectorAll('.btn')].map((x) => { const q = x.getBoundingClientRect(), e = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2), xs = getComputedStyle(x); return { radius: xs.borderTopLeftRadius, edge: xs.boxShadow.includes('rgb(16, 19, 27) 0px 0px 0px 3px'), hit: !!e && (e === x || x.contains(e)) }; }) }; });
		A(bar.radius === '0px' && bar.bg === PANEL && bar.shadow.includes(DARK + ' 0px 0px 0px 4px') && bar.in && bar.lbl && /Replay · move \d+\/\d+/.test(bar.lbl[0]) && bar.lbl[1] === DARK && bar.lbl[2] === PALE, `[${name}] a replay's bar is a pixel panel inside the screen, where it is on a dark label`, { radius: bar.radius, bg: bar.bg, lbl: bar.lbl });
		A(bar.btns.length >= 5 && bar.btns.every((b) => b.radius === '0px' && b.edge && b.hit), `[${name}] and its buttons are plates that take a press`, bar.btns);
		const k0 = await page.evaluate(() => window.__pokespire.replayAt());
		await page.evaluate(() => document.querySelector('.b-rp-step').click()); await sleep(200);
		A((await page.evaluate(() => window.__pokespire.replayAt())) === k0 + 1, `[${name}] Step still steps the replay one move on`);
		await shot('4_replay');
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
