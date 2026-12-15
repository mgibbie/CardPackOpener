// Pokespire, S1: DRAG A CARD TO ITS TARGET (Plans/POKESPIRE_SPIRE_PLAN.md; owner, 2026-12-15: "I should be able to
// drag the card to the target"). With a mouse or a finger:
//   - a press that barely moves is still a click (or a finger's pick), as before;
//   - dragged away, the card stands up, an arrow of squares runs from it to the pointer, and the Pokemon it may be
//     played on are ringed; over one, the arrow and its ring turn bright; let go there and it is played on it;
//   - let go anywhere else and the card goes back: nothing is played, nothing is picked, no question is asked;
//   - a card that needs no target is played by letting go above the hand;
//   - a click, and a finger's pick-then-play, work as they did;
//   - S2 (enemy groups match your team): three against three all stand inside the screen, and a card dragged onto
//     the LAST of three enemies is played on that one.
// Every press here is a REAL mouse or finger press, never a scripted click. View only: the engine is not touched.
//
//   node overworld/tests/pokespire_drag_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8699;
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
try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const touch = name !== 'desktop';
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `s1_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=s1`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		await page.evaluate(() => { const P = window.__pokespire; P.act(P.legal().find((a) => a.t === 'go')); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && document.querySelectorAll('.ps-hand .ps-cardbtn').length === 5), 8000), `[${name}] a fight begins`);
		await sleep(900);

		const acts = () => page.evaluate(() => window.__pokespire.record().acts.length);
		const P = (fn, ...a) => page.evaluate(fn, ...a);
		/** The hand as the page shows it: for each card its place, whether it is aimed, its targets, and a point that is really its own. */
		const hand = () => P(() => {
			const X = window.__pokespire, v = X.view(), L = X.legal().filter((a) => a.t === 'fight' && a.a.t === 'play');
			const me = v.combat.units.find((u) => u.side === 'you' && u.hand);
			return [...document.querySelectorAll('.ps-hand .ps-cardbtn')].map((b, i) => {
				const c = me.hand[i], plays = L.filter((a) => a.a.u === me.uid && a.a.h === c.h), r = b.getBoundingClientRect();
				let at = null;
				for (const fy of [0.3, 0.5, 0.7, 0.15]) for (let fx = 0.1; fx < 0.95 && !at; fx += 0.05) { const x = r.left + r.width * fx, y = Math.min(innerHeight - 3, r.top + r.height * fy), t = document.elementFromPoint(x, y); if (t && t.closest('.ps-cardbtn') === b) at = { x, y }; }
				return { i, id: c.id, n: plays.length, aimed: plays.some((a) => a.a.tgt), tgts: [...new Set(plays.map((a) => a.a.tgt).filter(Boolean))], at, top: b.querySelector('.pc-card').getBoundingClientRect().top };
			});
		});
		const unitAt = (uid) => P((id) => { const e = document.querySelector('.ps-arena .ps-unit[data-uid="' + id + '"]'), r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, ok: e.classList.contains('drop-ok'), on: e.classList.contains('drop-on') }; }, uid);
		const state = () => P(() => ({ d: window.__pokespire.dragging(), arrow: document.querySelectorAll('.ps-dragarrow').length, dots: document.querySelectorAll('.ps-dragarrow i').length, onArrow: !!document.querySelector('.ps-dragarrow.on'), lit: document.querySelectorAll('.ps-unit.drop-ok').length, free: !!document.querySelector('.ps-dropframe.on'), aim: !!document.querySelector('.ps-dropframe'), dragging: document.querySelectorAll('.ps-cardbtn.dragging').length, picked: document.querySelectorAll('.ps-cardbtn.picked').length, modal: !!document.querySelector('.b-target'), last: window.__pokespire.drags().slice(-1)[0] || null, n: window.__pokespire.drags().length }));
		// (a real pointer: the mouse, or one finger)
		const down = async (p) => { if (touch) await page.touchscreen.touchStart(p.x, p.y); else { await page.mouse.move(p.x, p.y); await page.mouse.down(); } };
		const move = async (p) => { if (touch) await page.touchscreen.touchMove(p.x, p.y); else await page.mouse.move(p.x, p.y); await sleep(30); };
		const up = async () => { if (touch) await page.touchscreen.touchEnd(); else await page.mouse.up(); await sleep(120); };
		const glide = async (a, b, n = 6) => { for (let k = 1; k <= n; k++) await move({ x: a.x + (b.x - a.x) * k / n, y: a.y + (b.y - a.y) * k / n }); };
		/** Play real turns until the hand holds a card of the kind wanted that can be played. */
		const want = async (aimed) => { for (let k = 0; k < 12; k++) { const h = (await hand()).find((c) => c.n > 0 && c.aimed === aimed && c.at); if (h) return h; await P(() => { const X = window.__pokespire; X.act(X.legal().find((a) => a.t === 'fight' && a.a.t === 'end')); }); await sleep(700); if ((await P(() => window.__pokespire.view().phase)) !== 'combat') return null; } return null; };

		// ---- an aimed card, dragged onto the enemy
		let c = await want(true);
		A(!!c && c.tgts.length >= 1, `[${name}] the hand holds a card that needs a target`, c);
		let b0 = await acts(), n0 = (await state()).n;
		const foe = await unitAt(c.tgts[0]);
		await down(c.at);
		await move({ x: c.at.x + 4, y: c.at.y - 4 });
		let s = await state();
		A(!s.d && s.arrow === 0, `[${name}] a press that barely moves is not a drag`, s);
		await glide(c.at, { x: (c.at.x + foe.x) / 2, y: (c.at.y + foe.y) / 2 + 40 });
		s = await state();
		const lifted = (await hand()).find((x) => x.i === c.i);
		A(!!s.d && s.d.id === c.id && s.d.aimed && s.arrow === 1 && s.dots === 12 && s.dragging === 1, `[${name}] dragged away, the card is held up and an arrow of squares runs to the pointer`, s);
		A(s.lit === c.tgts.length && s.d.lit.sort().join() === c.tgts.slice().sort().join() && (await unitAt(c.tgts[0])).ok && !s.onArrow && !s.d.over, `[${name}] the Pokemon it may be played on are ringed, and only those`, s);
		A(lifted.top < c.top - 20, `[${name}] the card stands up out of the fan while it is dragged`, { before: Math.round(c.top), now: Math.round(lifted.top) });
		const tip = await P(() => { const h = document.querySelector('.ps-dragarrow i.head').getBoundingClientRect(); return { x: h.left + h.width / 2, y: h.top + h.height / 2 }; });
		A(Math.abs(tip.x - (c.at.x + foe.x) / 2) < 6 && Math.abs(tip.y - ((c.at.y + foe.y) / 2 + 40)) < 6, `[${name}] the arrow's head is under the pointer`, tip);
		await glide({ x: (c.at.x + foe.x) / 2, y: (c.at.y + foe.y) / 2 + 40 }, foe);
		s = await state();
		A(s.d && s.d.over && s.d.over.uid === c.tgts[0] && s.onArrow && (await unitAt(c.tgts[0])).on, `[${name}] over a target the arrow and that Pokemon's ring turn bright`, s);
		await shot('1_aimed');
		await up();
		s = await state();
		A(await waitFor(async () => (await acts()) > b0, 3000) && s.n === n0 + 1 && s.last.played && s.last.tgt === c.tgts[0] && s.last.id === c.id && s.last.by === (touch ? 'touch' : 'mouse'), `[${name}] let go there, the card is played on that Pokemon`, s.last);
		A(!s.modal && s.arrow === 0 && s.lit === 0 && s.dragging === 0 && !s.d, `[${name}] with no question asked, and the arrow and rings are gone`, s);
		await sleep(700);

		// ---- an aimed card let go on nothing
		c = await want(true);
		if (c) {
			b0 = await acts(); n0 = (await state()).n;
			const nowhere = { x: touch ? 30 : 60, y: (await unitAt(c.tgts[0])).y + (touch ? 150 : 0) };
			const far = await P((p, id) => { const r = document.querySelector('.ps-arena .ps-unit[data-uid="' + id + '"]').getBoundingClientRect(); return p.x < r.left - 12 || p.x > r.right + 12 || p.y < r.top - 12 || p.y > r.bottom + 12; }, nowhere, c.tgts[0]);
			await down(c.at); await glide(c.at, nowhere);
			s = await state();
			A(far && s.d && !s.d.over && !s.onArrow, `[${name}] away from every target the arrow stays plain`, s);
			await up(); await sleep(300);
			s = await state();
			A((await acts()) === b0 && s.n === n0 + 1 && !s.last.played && s.arrow === 0 && s.lit === 0 && s.dragging === 0 && s.picked === 0 && !s.modal, `[${name}] let go on nothing, the card goes back to the hand: nothing is played or picked`, s);
			// (dragged out and brought back onto itself: the click a browser sends then is not a press)
			c = (await hand()).find((x) => x.id === c.id && x.n > 0 && x.at) || c;
			await down(c.at); await glide(c.at, { x: c.at.x, y: c.at.y - 120 }); await glide({ x: c.at.x, y: c.at.y - 120 }, c.at); await up(); await sleep(350);
			s = await state();
			A((await acts()) === b0 && !s.modal && s.picked === 0, `[${name}] dragged out and back onto itself, it is not played either`, s);
		} else A(false, `[${name}] a second aimed card was found`);
		await sleep(400);

		// ---- the old ways still work after a drag
		c = await want(true);
		b0 = await acts();
		if (touch) {
			await page.touchscreen.tap(c.at.x, c.at.y); await sleep(260);
			A((await state()).picked === 1 && (await acts()) === b0, `[${name}] a finger's tap still picks first`);
			const c2 = (await hand()).find((x) => x.i === c.i);
			await page.touchscreen.tap(c2.at.x, c2.at.y); await sleep(200);
		} else await page.mouse.click(c.at.x, c.at.y);
		await sleep(200);
		if (await P(() => !!document.querySelector('.b-target'))) { const r = await P(() => { const q = document.querySelector('.b-target').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }); if (touch) await page.touchscreen.tap(r.x, r.y); else await page.mouse.click(r.x, r.y); }
		A(await waitFor(async () => (await acts()) > b0, 3000), `[${name}] and a ${touch ? 'second tap' : 'click'} still plays the card`);
		await sleep(700);

		// ---- a card that needs no target: let go above the hand
		c = await want(false);
		A(!!c, `[${name}] the hand holds a card that needs no target`, c);
		if (c) {
			b0 = await acts();
			await down(c.at); await glide(c.at, { x: c.at.x + 40, y: c.at.y + 2 });
			s = await state();
			A(s.d && !s.d.aimed && s.aim && !s.free && s.lit === 0 && !s.d.over, `[${name}] dragged sideways inside the hand it is not yet played: the field is outlined, waiting`, s);
			await up(); await sleep(300);
			A((await acts()) === b0, `[${name}] let go there, nothing is played`);
			c = (await hand()).find((x) => x.id === c.id && x.n > 0 && !x.aimed && x.at);
			const above = { x: c.at.x, y: c.top - 140 };
			await down(c.at); await glide(c.at, above);
			s = await state();
			A(s.d && s.d.over && s.d.over.free && s.free && s.onArrow, `[${name}] dragged up out of the hand, the field lights up`, s);
			await shot('2_free');
			await up();
			s = await state();
			A(await waitFor(async () => (await acts()) > b0, 3000) && s.last.played && s.last.tgt === null && s.last.id === c.id && !s.free && !s.aim && s.arrow === 0, `[${name}] let go there, it is played`, s.last);
		}
		await sleep(500);

		// ---- S2: three against three (a new run played by the game's plain player until such a fight begins)
		await P(() => window.__pokespire.newRun(''));
		await sleep(400);
		const met = await P(async () => {
			const X = window.__pokespire, { chooseRun } = await import('/pokespire/js/autoplay.js'), { legalRun } = await import('/pokespire/js/run.js');
			let x = 7; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
			for (let n = 0; n < 3000; n++) {
				const R = X.run(); if (!R || R.phase === 'won' || R.phase === 'lost') return 'ended';
				if (R.combat && R.combat.round <= 1 && R.combat.units.filter((u) => u.side === 'foe').length === 3 && R.team.filter((m) => m.hp > 0).length === 3) return 'ok';
				X.act(chooseRun(R, legalRun, r));
			}
			return 'none';
		});
		A(met === 'ok', `[${name}] a team of three meets three enemies`, met);
		await sleep(1200);
		const six = await P(() => { const st = document.getElementById('stage').getBoundingClientRect(); return [...document.querySelectorAll('.ps-arena .ps-unit')].map((e) => { const r = e.getBoundingClientRect(), p = e.querySelector('.ps-plate').getBoundingClientRect(); return { uid: e.dataset.uid, foe: e.classList.contains('side-foe'), in: r.left >= st.left - 1 && r.right <= st.right + 1 && p.left >= st.left - 1 && p.right <= st.right + 1, x: Math.round(r.left) }; }); });
		A(six.length === 6 && six.every((u) => u.in) && six.filter((u) => u.foe).length === 3, `[${name}] all six stand inside the screen, name plates too`, six);
		c = (await hand()).find((x) => x.n > 0 && x.aimed && x.tgts.length === 3 && x.at);
		A(!!c, `[${name}] a card in the hand may be played on any of the three`, await hand());
		if (c) {
			const lastFoe = six.filter((u) => u.foe).sort((a, b) => a.x - b.x)[2].uid, hp0 = await P((id) => window.__pokespire.view().combat.units.find((u) => u.uid === id).hp, lastFoe), others0 = await P((id) => window.__pokespire.view().combat.units.filter((u) => u.side === 'foe' && u.uid !== id).map((u) => u.hp), lastFoe);
			b0 = await acts();
			const to = await unitAt(lastFoe);
			await down(c.at); await glide(c.at, to, 8);
			s = await state();
			A(s.lit === 3 && s.d && s.d.over && s.d.over.uid === lastFoe && (await unitAt(lastFoe)).on && six.filter((u) => u.foe && u.uid !== lastFoe).length === 2, `[${name}] dragged over the last of the three, all three are ringed and that one brightly`, s);
			await shot('3_three');
			await up();
			s = await state();
			const after = await P((id) => { const us = window.__pokespire.view().combat.units; return { hp: us.find((u) => u.uid === id).hp, others: us.filter((u) => u.side === 'foe' && u.uid !== id).map((u) => u.hp) }; }, lastFoe);
			A(await waitFor(async () => (await acts()) > b0, 3000) && s.last.played && s.last.tgt === lastFoe && !s.modal, `[${name}] let go there, it is played on THAT one, with no question asked`, s.last);
			A(JSON.stringify(after.others) === JSON.stringify(others0), `[${name}] and the other two are untouched`, { hp0, after, others0 });
		}
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
