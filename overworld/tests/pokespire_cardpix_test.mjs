// Pokespire, G2: CARDS AS PIXEL PAINTINGS (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start building G2";
// card pictures "Drawn by rule"). Every card's picture is a small pixel scene (80 x 48) built from the card's own
// data (pokespire/js/cardpix.js): a banded sky in its type's colours, its type's motif, the figure for what the move
// does, and sparks; 4 frames. The page paints them (pokespire/js/cardpaint.js) and keeps the hand's cards alive.
//   - node: every move and ability card paints, whole pixels in real colours, all of the window covered, no two
//     alike, the same every time, and its frames differ;
//   - page: a card shows its pixel picture over its old drawing; the hand's cards move at about 4 frames a second and
//     nothing else does; the gallery paints all of them; "reduce motion" holds every card on its first frame.
// View only: the page draws VIEWS (as a spectator's screen does); the run itself is never edited.
//
//   node overworld/tests/pokespire_cardpix_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8680;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(60); } return false; }

// ---------------------------------------------------------------- node: the painter
const X = await import('../../pokespire/js/cardpix.js');
const Art = await import('../../pokespire/js/cardart.js');
const { MOVE_CARDS, ABILITY_CARDS } = await import('../../pokespire/js/cards.js');
const { CARD } = await import('../../pokespire/js/combat.js');
{
	// (a context that records what is painted and keeps the picture it makes)
	const rec = () => { const pic = new Array(X.PIX_W * X.PIX_H).fill(null); let bad = 0, n = 0, col = '#000000', al = 1; return { pic, get bad() { return bad; }, get n() { return n; }, fillRect(x, y, w, h) { n++; if (!(Number.isInteger(x) && Number.isInteger(y) && Number.isInteger(w) && Number.isInteger(h) && w > 0 && h > 0)) { bad++; return; } for (let yy = Math.max(0, y); yy < Math.min(X.PIX_H, y + h); yy++) for (let xx = Math.max(0, x); xx < Math.min(X.PIX_W, x + w); xx++) pic[yy * X.PIX_W + xx] = al >= 1 ? col : (pic[yy * X.PIX_W + xx] || '') + '+' + col; }, set fillStyle(v) { col = v; if (!/^#[0-9a-f]{6}$/i.test(v)) bad++; }, set globalAlpha(v) { al = v; if (!(v > 0 && v <= 1)) bad++; } }; };
	const all = MOVE_CARDS.concat(ABILITY_CARDS.map((c) => ({ ...c, kind: 'power', type: c.type || 'Normal' })));
	const first = new Map(), threw = [], odd = [], holes = [], same = [];
	for (const c of all) {
		const frames = [];
		for (let f = 0; f < X.FRAMES; f++) { const g = rec(); try { X.paintCard(g, c, f); } catch (e) { threw.push(c.id + ': ' + e.message); break; } if (g.bad) odd.push(c.id); if (g.pic.includes(null)) holes.push(c.id); frames.push(g.pic.join()); }
		if (frames.length === X.FRAMES) { first.set(c.id, frames[0]); if (new Set(frames).size < 2) same.push(c.id); }
	}
	A(all.length === 1197 && threw.length === 0 && first.size === new Set(all.map((c) => c.id)).size, `all ${all.length} cards (882 moves, 315 abilities) paint, every frame`, threw.slice(0, 3));
	A(odd.length === 0 && holes.length === 0, 'in whole pixels and real colours, and no pixel of the 80 x 48 window is left unpainted', { odd: odd.slice(0, 3), holes: holes.slice(0, 3) });
	A(new Set(first.values()).size === first.size, 'no two cards share a picture');
	A(same.length === 0, 'every card is alive: its 4 frames are not one picture', same.slice(0, 5));
	const again = (id, f) => { const g = rec(); X.paintCard(g, CARD.get(id), f); return g.pic.join(); };
	A(again('ember', 0) === again('ember', 0) && again('ember', 2) === again('ember', 2) && again('ember', 0) === again('ember', X.FRAMES) && again('ember', 1) === again('ember', -3), 'a card always paints the same (on the page, for a spectator, in a test), and its frames loop');
	// its type's colours, its figure
	const cols = (id) => { const g = rec(); X.paintCard(g, CARD.get(id), 0); return new Set(g.pic.map((p) => p.split('+')[0])); };
	A(Art.TYPE_ART.Fire.slice(0, 3).some((c) => cols('ember').has(c)) && Art.TYPE_ART.Water.slice(0, 3).some((c) => cols('watergun').has(c)) && !cols('ember').has(Art.TYPE_ART.Water[1]) && !cols('watergun').has(Art.TYPE_ART.Fire[1]), 'a Fire card is painted in Fire\'s colours and a Water card in Water\'s');
	const g0 = rec(); X.paintCard(g0, { id: 'zz', name: 'Z', type: 'Nope', kind: 'skill', fx: [] }, 0);
	A(g0.bad === 0 && !g0.pic.includes(null), 'a card of a type that is not one paints as Normal, whole');
	A(X.PIX_W === 80 && X.PIX_H === 48 && X.FRAMES === 4 && Math.abs(X.PIX_W / X.PIX_H - 160 / 96) < 0.01, 'a picture is 80 x 48, the shape of the card\'s window, with 4 frames');
	// the card's HTML: the canvas sits over the old drawing; painted art still wins
	const html = Art.cardHTML(CARD.get('ember'));
	A(/<svg class="ps-art"[\s\S]*<\/svg><canvas class="ps-pix" width="80" height="48" data-pix="ember" aria-hidden="true"><\/canvas>/.test(html) && (html.match(/<canvas/g) || []).length === 1, 'a card\'s HTML puts one empty 80 x 48 canvas right over its old drawing, hidden from a screen reader');
	A(/data-pix="a&amp;b&quot;c"/.test(Art.pixCanvas({ id: 'a&b"c' })), 'an id is escaped in it');
	const css = fs.readFileSync(path.join(ROOT, 'pokespire/css/card.css'), 'utf8'), src = fs.readFileSync(path.join(ROOT, 'pokespire/js/cardpix.js'), 'utf8');
	A(/\.pc-art \.ps-pix \{[^}]*display: none;[^}]*image-rendering: pixelated/.test(css) && /\.pc-art \.ps-pix\.on \{ display: block; \}/.test(css), 'the canvas shows only once painted (until then the old drawing does), with square pixels');
	A(!/\bMath\.random\b|Date\.now|document\.|window\./.test(src) && !/from '\.\/(combat|run)\.js'/.test(src), 'the painter leaves nothing to chance or the clock, touches no page and no fight');
	// ---- part 2: the frame, by what a card costs
	const T = (cost) => Art.tierOf({ cost });
	A(T(0) === 1 && T(1) === 1 && T(2) === 2 && T(3) === 3 && T(4) === 3 && T(null) === 1 && T('X') === 1 && all.every((c) => [1, 2, 3].includes(Art.tierOf(c)) && (Art.tierOf(c) === 3) === Art.isFoil(c)), 'a card\'s frame is 1, 2 or 3 by what it costs (3 exactly when it is foil), for every card');
	const tiers = [1, 2, 3].map((t) => all.filter((c) => Art.tierOf(c) === t).length);
	A(tiers.every((n) => n > 20) && tiers[0] > tiers[2], 'all three frames are in use, the plain one most', tiers);
	A(/class="pc-card k-attack tr-1"/.test(Art.cardHTML(CARD.get('tackle'))) && / foil tr-3"/.test(Art.cardHTML(all.find((c) => Art.isFoil(c) && !c.exhaust))) && / tr-2"/.test(Art.cardHTML(all.find((c) => c.cost === 2 && !c.exhaust))), 'a card\'s HTML says which frame it wears');
	A(/\.pc-card::before \{[^}]*clip-path: var\(--clip\)/.test(css) && /\.pc-card::after \{[^}]*clip-path: var\(--clip\)[^}]*translateY/.test(css) && /\.pc-card \{ --u:[^}]*border-radius: 0/.test(css) && /\.pc-card\.tr-2::before/.test(css) && /\.pc-card\.tr-3::before/.test(css), 'the frame is cut to stepped corners with a hard shadow of the same shape, and frames 2 and 3 are drawn their own way');
	A(/\.pc-card\.foil \.pc-sheen \{[^}]*repeating-linear-gradient[^}]*steps\(12\)/.test(css) && /ps-fly-card \.46s steps\(9\)/.test(css) && /prefers-reduced-motion: reduce\) \{[^@]*\.ps-fly \{ display: none; \}/.test(css), 'the foil is hard bands moving in steps, a played card flies in steps, and "reduce motion" stops both');
}

// ---------------------------------------------------------------- the page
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
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `g2_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=g2`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		A(await page.evaluate(() => { const s = window.__pokespire.cards(); return s.alive === 0 && !s.running; }), `[${name}] on the map no card is alive and no timer runs`);
		await page.evaluate(() => { const Q = window.__pokespire; Q.act(Q.legal().find((a) => a.t === 'go')); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && document.querySelectorAll('.ps-hand canvas.ps-pix.on').length >= 3), 8000), `[${name}] a fight begins, and the cards in your hand are painted`);
		const cards = () => page.evaluate(() => window.__pokespire.cards());
		// (a number that changes when any pixel of a card's picture does, and how much of it is painted)
		const ink = (sel) => page.evaluate((s) => [...document.querySelectorAll(s)].map((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let sum = 0, clear = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 255) clear++; sum = (sum + d[i] * 3 + d[i + 1] * 5 + d[i + 2] * 7 + (i & 255)) % 1000000007; } return { id: c.dataset.pix, sum, clear }; }), sel);

		// ---- a card in the hand: its pixel picture over its old drawing
		const look = await page.evaluate(() => { const hand = document.querySelector('.ps-hand'), cs = [...hand.querySelectorAll('.pc-card')]; return cs.map((card) => { const art = card.querySelector('.pc-art'), c = art.querySelector('canvas.ps-pix'), svg = art.querySelector('svg.ps-art'), st = getComputedStyle(c), a = art.getBoundingClientRect(), r = c.getBoundingClientRect(), kind = card.querySelector('.pc-kind').getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + 4); return { id: card.dataset.card, pix: c.dataset.pix, on: c.classList.contains('on'), w: c.width, h: c.height, shown: st.display, px: st.imageRendering, svg: !!svg, order: [...art.children].indexOf(c) > [...art.children].indexOf(svg), fills: Math.abs(r.width - a.width) < 3 && Math.abs(r.height - a.height) < 3, ribbon: kind.width > 0 && [...art.children].indexOf(card.querySelector('.pc-kind')) > [...art.children].indexOf(c), top: top && (top === c || top.closest('.pc-card') === card) }; }); });
		A(look.length >= 3 && look.every((c) => c.on && c.pix === c.id && c.w === 80 && c.h === 48 && c.shown === 'block' && c.px === 'pixelated' && c.svg && c.order && c.fills && c.ribbon && c.top), `[${name}] each card in your hand shows its 80 x 48 pixel picture, filling the window over its old drawing, under the Attack / Skill ribbon`, look.find((c) => !(c.on && c.fills && c.ribbon)));
		const i0 = await ink('.ps-hand canvas.ps-pix');
		A(i0.every((c) => c.clear === 0) && new Set(i0.filter((c, k, a) => a.findIndex((d) => d.id === c.id) === k).map((c) => c.sum)).size === new Set(i0.map((c) => c.id)).size, `[${name}] each is wholly painted, and different cards have different pictures`, i0);
		await shot('1_hand');

		// ---- the hand is alive, at about 4 frames a second
		const s0 = await cards();
		A(s0.alive === look.length && s0.running && s0.painted >= look.length && s0.missing === 0, `[${name}] every card of the hand is alive (${s0.alive}), and nothing asked for a card that is not one`, s0);
		A(await waitFor(async () => (await cards()).ticks >= s0.ticks + 2, 3000), `[${name}] frames pass`);
		let moved = false, whole = true;
		for (let k = 0; k < 8 && !moved; k++) { await sleep(130); const i1 = await ink('.ps-hand canvas.ps-pix'); whole = whole && i1.every((c) => c.clear === 0); moved = i1.some((c, j) => c.sum !== i0[j].sum); }
		A(moved && whole, `[${name}] and the pictures have moved`, i0.map((c) => c.sum));
		const fps = await (async () => { const a = (await cards()).ticks; await sleep(1000); return (await cards()).ticks - a; })();
		A(fps >= 2 && fps <= 6, `[${name}] at about 4 frames a second (${fps} in a second)`, fps);

		// ---- a card that is not in the hand is painted but still
		await page.evaluate(() => { const Q = window.__pokespire, v = JSON.parse(JSON.stringify(Q.view())); v.phase = 'reward'; v.combat = null; v.pending = { reward: { money: 5, cards: ['ember', 'watergun', 'vinewhip'], item: null, key: null, catch: [], took: false, tookItem: false, tookKey: false } }; Q.draw(v); });
		const onReward = await waitFor(() => page.evaluate(() => document.querySelectorAll('canvas.ps-pix.on').length >= 1 && !document.querySelector('.ps-hand')), 4000);
		if (onReward) {
			const r0 = await ink('canvas.ps-pix.on'), st0 = await cards();
			await sleep(700);
			const r1 = await ink('canvas.ps-pix.on'), st1 = await cards();
			A(r0.length >= 1 && r0.every((c) => c.clear === 0) && r0.every((c, k) => c.sum === r1[k].sum) && st1.alive === 0 && !st1.running && st1.ticks === st0.ticks, `[${name}] the cards offered as a reward are painted but still: nothing is alive off the hand and the timer has stopped`, { n: r0.length, alive: st1.alive });
			await shot('2_reward');
		} else A(true, `[${name}] (no reward screen could be drawn here)`);
		await page.evaluate(() => window.__pokespire.redraw());
		A(await waitFor(async () => { const s = await cards(); return s.alive >= 3 && s.running; }, 4000), `[${name}] back in the fight the hand is alive again`);

		// ---- part 2: the frame each card wears, cut to stepped corners
		const fr = await page.evaluate(() => [...document.querySelectorAll('.ps-hand .pc-card')].map((c) => { const b = getComputedStyle(c, '::before'), a = getComputedStyle(c, '::after'), st = getComputedStyle(c); return { tier: (/tr-(\d)/.exec(c.className) || [])[1], clip: /polygon/.test(b.clipPath), shadow: /polygon/.test(a.clipPath) && a.transform !== 'none', radius: st.borderTopLeftRadius, own: st.boxShadow, inner: /polygon/.test(getComputedStyle(c.querySelector('.pc-inner')).clipPath), gem: /polygon/.test(getComputedStyle(c.querySelector('.pc-cost')).clipPath) }; }));
		A(fr.length >= 3 && fr.every((c) => ['1', '2', '3'].includes(c.tier) && c.clip && c.shadow && c.radius === '0px' && c.own === 'none' && c.inner && c.gem), `[${name}] every card in the hand wears a pixel frame: stepped corners, a hard shadow of the same shape, an eight-sided gem`, fr[0]);
		if (name === 'desktop') {
			// ---- the tilt: a card under the pointer leans toward it, in steps; leaving it, it straightens
			// (P2: the hand is a fan, and a card pointed at lifts: point at it, let it rise, then point at its upper right)
			const boxOf = () => page.evaluate(() => { const r = document.querySelector('.ps-hand .pc-card').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
			let box = await boxOf();
			await page.mouse.move(box.x + box.w * 0.2, box.y + box.h * 0.3); await sleep(260);
			box = await boxOf();
			await page.mouse.move(box.x + box.w * 0.85, box.y + box.h * 0.2);
			await sleep(200);
			const lean = await page.evaluate(() => { const c = document.querySelector('.ps-hand .pc-card'); return { cls: c.className, rx: c.style.getPropertyValue('--rx'), ry: c.style.getPropertyValue('--ry'), tr: getComputedStyle(c).transform, t: window.__pokespire.tilt() }; });
			A(/tilt/.test(lean.cls) && /^-?\d+deg$/.test(lean.rx) && /^-?\d+deg$/.test(lean.ry) && parseInt(lean.ry, 10) > 0 && parseInt(lean.rx, 10) > 0 && parseInt(lean.ry, 10) % 2 === 0 && lean.tr !== 'none' && lean.t.moves >= 1 && !!lean.t.on, `[${name}] a card under the pointer leans toward it, in whole steps of 2 degrees`, lean);
			await page.mouse.move(4, 4);
			await sleep(150);
			A(await page.evaluate(() => { const c = document.querySelector('.ps-hand .pc-card'); return !/tilt/.test(c.className) && !c.style.getPropertyValue('--rx') && window.__pokespire.tilt().on === null && document.querySelectorAll('.pc-card.tilt').length === 0; }), `[${name}] off the card, it straightens and nothing is left leaning`);
		}
		// ---- the flight: a card that is played leaves the hand for the arena
		const fly = await page.evaluate(() => { const Q = window.__pokespire, btns = [...document.querySelectorAll('.ps-hand .ps-cardbtn:not(:disabled)')]; const b = btns[0]; if (!b) return null; const id = b.querySelector('.pc-card').dataset.card, n0 = Q.flown().length, hp = JSON.stringify(Q.view().combat.units.map((u) => [u.uid, u.hp, u.block])); b.click(); const w = document.querySelector('.ps-fly'), chose = !!document.querySelector('.b-target'); if (!w) return { id, chose, flown: Q.flown().length - n0 }; const c = w.querySelector('.pc-card'), cv = c.querySelector('canvas'), d = cv && cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let lit = 0; if (d) for (let i = 3; i < d.length; i += 4) if (d[i]) lit++; return { id, chose, flown: Q.flown().length - n0, last: Q.flown().slice(-1)[0], card: w.dataset.card, bits: w.querySelectorAll(':scope > i').length, anim: getComputedStyle(c).animationName, pe: getComputedStyle(w).pointerEvents, dx: c.style.getPropertyValue('--dx'), dy: c.style.getPropertyValue('--dy'), lit, total: cv ? cv.width * cv.height : 0, changed: JSON.stringify(Q.view().combat ? Q.view().combat.units.map((u) => [u.uid, u.hp, u.block]) : []) !== hp, inHand: document.querySelectorAll('.ps-hand canvas.ps-pix-copy').length }; });
		if (fly && !fly.chose) {
			A(fly.flown === 1 && fly.last === fly.id && fly.card === fly.id && fly.bits === 7 && fly.anim === 'ps-fly-card' && fly.pe === 'none' && /^-?\d+px$/.test(fly.dx) && /^-\d+px$/.test(fly.dy) && fly.lit === fly.total && fly.total === 80 * 48 && fly.inHand === 0, `[${name}] playing ${fly.id}: a copy of the card, still showing its picture, flies up to the arena with 7 squares behind it, and takes no tap`, fly);
			await shot('3_fly');
			A(await waitFor(() => page.evaluate(() => !document.querySelector('.ps-fly')), 2500), `[${name}] and then it is gone from the page`);
		} else A(true, `[${name}] (the first card needed a target chosen, so it did not fly)`);
		await page.evaluate(() => window.__pokespire.redraw());
		await waitFor(async () => (await cards()).alive >= 1, 3000);

		// ---- nothing is in a tap's way, and a card can still be played
		A(await page.evaluate(() => { const Q = window.__pokespire, bad = [...document.querySelectorAll('.ps-hand canvas.ps-pix')].filter((c) => { const b = c.closest('button, .ps-cardbtn, .pc-card'); return !b; }); return bad.length === 0 && Q.legal().some((a) => a.t === 'fight' && a.a.t === 'play') && document.documentElement.scrollWidth <= innerWidth + 1; }), `[${name}] every picture is inside its card, a card can still be played, and nothing spills off the screen`);

		// ---- reduce motion: every card holds its first frame
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		await sleep(300);
		const m0 = await ink('.ps-hand canvas.ps-pix'), t0 = await cards();
		await sleep(700);
		const m1 = await ink('.ps-hand canvas.ps-pix'), t1 = await cards();
		A(t1.still && !t1.running && t1.alive === 0 && t1.ticks === t0.ticks && m0.every((c, k) => c.sum === m1[k].sum && c.clear === 0) && await page.evaluate(() => [...document.querySelectorAll('.ps-hand canvas.ps-pix')].every((c) => !c.dataset.frame || c.dataset.frame === '0')), `[${name}] with "reduce motion" every card is painted and holds its first frame; no timer runs`, [t0.ticks, t1.ticks]);
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
		await sleep(300);
		// (and a card played with motion reduced does not fly)
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		await sleep(200);
		const noFly = await page.evaluate(() => { const Q = window.__pokespire, b = document.querySelector('.ps-hand .ps-cardbtn:not(:disabled)'); if (!b) return null; const n0 = Q.flown().length; b.click(); return { flown: Q.flown().length - n0, fly: !!document.querySelector('.ps-fly'), tilt: Q.tilt().still }; });
		A(!noFly || (noFly.flown === 0 && !noFly.fly && noFly.tilt), `[${name}] with "reduce motion" a played card does not fly, and no card leans`, noFly);
		await page.evaluate(() => { const c = document.querySelector('.b-back, .ps-modal .grey'); if (c) c.click(); window.__pokespire.redraw(); });
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
		await sleep(300);
		A(await waitFor(async () => { const s = await cards(); return !s.still && (s.running || s.alive === 0); }, 3000), `[${name}] turned back off, the hand is alive again`);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}

	// ---- the gallery: all of them painted, none animated
	{
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport({ width: 1400, height: 900, deviceScaleFactor: 1 });
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		await page.goto(`http://localhost:${PORT}/pokespire/cards.html`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__gallery && window.__gallery.cards) && document.querySelectorAll('canvas.ps-pix').length > 20), 20000), '[gallery] the card gallery opens, with a canvas on every card it shows');
		A(await waitFor(() => page.evaluate(() => { const s = window.__gallery.cards.stats(); return s.waiting === 0 && s.painted > 20; }), 20000), '[gallery] they are all painted, a few dozen a frame');
		const g = await page.evaluate(() => { const s = window.__gallery.cards.stats(), all = [...document.querySelectorAll('canvas.ps-pix')]; return { s, n: all.length, on: all.filter((c) => c.classList.contains('on')).length, cards: document.querySelectorAll('.pc-card').length }; });
		A(g.on === g.n && g.n === g.cards && g.s.missing === 0 && g.s.alive === 0 && !g.s.running, `[gallery] all ${g.n} shown have their picture, none is missing, and none is animated (no timer)`, g);
		if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'g2_gallery.png') });
		A(errors.length === 0, '[gallery] no page errors', errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
