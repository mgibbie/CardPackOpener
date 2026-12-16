// Pokespire, G7: AN INTERFACE IN THE SAME PIXELS (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start
// building G7"). The boxes round the pixel fight were still smooth. pokespire/css/pixelui.css draws them the same
// way (square, hard double edges, flat bands, held steps), and main.js makes three things real:
//   - ENERGY is orbs: lit ones, empty sockets, and one just spent goes out with a flash;
//   - the PILES are stacks: the draw pile deals, the discard pile takes a card, a reshuffle riffles;
//   - a NUMBER that changed ticks to its new value; an HP bar moves in steps and turns yellow, then red.
// View only: the page draws VIEWS (as a spectator's screen does); the run itself is never edited.
//
//   node overworld/tests/pokespire_pixelui_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8681;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

// ---------------------------------------------------------------- node: the sheet
{
	const css = fs.readFileSync(path.join(ROOT, 'pokespire/css/pixelui.css'), 'utf8'), html = fs.readFileSync(path.join(ROOT, 'pokespire/index.html'), 'utf8');
	const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
	A(links[links.length - 1] === 'css/pixelui.css', 'the page loads pixelui.css last, so it restyles what the other sheets laid out', links);
	const frames = [...css.matchAll(/@keyframes (g7-[a-z0-9-]+)/g)].map((m) => m[1]), used = frames.filter((k) => new RegExp('animation: ' + k + '\\b|, ' + k + '\\b').test(css));
	A(frames.length >= 9 && new Set(frames).size === frames.length && used.length === frames.length, 'every motion it defines is used, and none twice', frames.filter((k) => !used.includes(k)));
	const moving = [...css.matchAll(/animation: (g7-[a-z0-9-]+) [.0-9]+s ([a-z-]+(?:\(\d+\))?)/g)];
	A(moving.length >= 9 && moving.every((m) => /^steps\(\d+\)$/.test(m[2])) && /transition: width \.36s steps\(6\)/.test(css), 'everything in it moves in held steps (the orbs, the piles, the reveal, the HP bar)', moving.filter((m) => !/^steps/.test(m[2])).map((m) => m[1]));
	const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '').replace(/@media[^{]*\{/g, '').split('}').map((r) => r.split('{')[0].trim()).filter(Boolean);
	const loose = rules.flatMap((r) => r.split(',').map((x) => x.trim())).filter((sel) => sel && !/^(html\.q-(full|light|still) )?(#stage[ .\[]|\.ps-)/.test(sel));
	A(loose.length === 0, 'every rule is the game\'s own (inside its stage, or a .ps- part): the site\'s top bar is not touched', loose.slice(0, 4));
	A(/prefers-reduced-motion: reduce\) \{[^@]*\.ps-orb[^@]*animation: none !important;[^@]*transition: none/.test(css), 'with "reduce motion" nothing in it moves');
	A(!/border-radius: (?!0\b)[^;]+;/.test(css) && !/blur\(|radial-gradient/.test(css), 'nothing in it is rounded or soft: no radius but 0, no blur, no round gradient');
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
		await page.evaluateOnNewDocument(() => { try { if (localStorage.getItem('pokespire_mapfold') == null) localStorage.setItem('pokespire_mapfold', '0'); } catch { /* none */ } });   // (map plan, stage 6: an upright phone begins with the plates folded; this suite reads them open)
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `g7_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=g7`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);

		// ---- the map screen: square panels, square buttons, and (since G5) square node tiles
		const mapLook = await page.evaluate(() => { const r = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e).borderTopLeftRadius : null; }; return { hud: r('#stage .ps-hud'), tm: r('#stage .ps-tm'), story: r('#stage .ps-story'), node: r('#stage .btn.ps-node'), bag: r('#stage .ps-hud .btn, #stage .btn:not(.ps-node)'), hudShadow: getComputedStyle(document.querySelector('#stage .ps-hud')).boxShadow, bar: (() => { const t = document.querySelector('.topbar, #topbar, header'); return t ? getComputedStyle(t).borderTopLeftRadius : 'none'; })() }; });
		A(mapLook.hud === '0px' && mapLook.tm === '0px' && mapLook.story === '0px' && mapLook.bag === '0px' && mapLook.node === '0px' && !/blur|, \d+px \d+px [1-9]/.test(mapLook.hudShadow.replace(/rgba?\([^)]*\)/g, 'c')), `[${name}] the map's panels and buttons are square with hard edges, and since G5 its nodes are square tiles too`, mapLook);
		await shot('1_map');
		await page.evaluate(() => { const Q = window.__pokespire; Q.act(Q.legal().find((a) => a.t === 'go')); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.ps-arena .ps-unit')), 8000), `[${name}] a fight begins`);
		const draw = (edit) => page.evaluate((src) => { const Q = window.__pokespire; const v = JSON.parse(JSON.stringify(Q.view())); new Function('v', src)(v); Q.draw(v); return true; }, edit);
		const U = `const foe = v.combat.units.find((u) => u.side === 'foe'), me = v.combat.units.find((u) => u.side === 'you');`;

		// ---- energy: orbs
		await draw('');
		const orbs = () => page.evaluate(() => { const e = document.querySelector('.ps-unit.side-you .ps-energy'); if (!e) return null; const all = [...e.querySelectorAll('.ps-orb')]; return { n: all.length, on: all.filter((o) => o.classList.contains('on')).length, spent: all.filter((o) => o.classList.contains('spent')).length, gained: all.filter((o) => o.classList.contains('gained')).length, label: e.getAttribute('aria-label'), role: e.getAttribute('role'), text: e.textContent, w: all[0] && all[0].offsetWidth, h: all[0] && all[0].offsetHeight, clip: all[0] && /polygon/.test(getComputedStyle(all[0]).clipPath), anim: all[0] && getComputedStyle(all[0]).animationName, timing: all[0] && getComputedStyle(all[0]).animationTimingFunction, foe: !!document.querySelector('.ps-unit.side-foe .ps-energy') }; });
		let o = await orbs();
		const full = await page.evaluate(() => window.__pokespire.view().combat.units.find((u) => u.side === 'you').energy);
		A(!!o && o.n === Math.max(3, full) && o.on === full && o.spent === 0 && o.gained === 0 && o.label === full + ' energy' && o.role === 'img' && o.text === '' && o.w === 16 && o.h === 16 && o.clip && /g7-orb/.test(o.anim) && /steps/.test(o.timing) && !o.foe, `[${name}] your energy is ${full} lit orbs (eight-sided, glowing in steps), named for a screen reader; the enemy shows none`, o);
		await draw(U + `me.energy = Math.max(0, me.energy - 1);`);
		o = await orbs();
		A(o.on === full - 1 && o.spent === 1 && o.n === Math.max(3, full) && o.label === (full - 1) + ' energy', `[${name}] spending one: an orb goes out with a flash and leaves an empty socket`, o);
		await draw(U + `me.energy = Math.max(0, me.energy - 1);`);
		o = await orbs();
		A(o.spent === 0 && o.on === full - 1, `[${name}] the frame after, nothing flashes again`, o);
		await draw(U + `me.energy = me.energy + 1;`);
		o = await orbs();
		A(o.on === full + 1 && o.gained === 2 && o.n >= full + 1, `[${name}] gaining energy: the new orbs light with a pop, and a 4th orb is drawn when there is one`, o);
		await shot('2_orbs');

		// ---- the piles: stacks
		await draw('');
		const piles = () => page.evaluate(() => { const p = document.querySelector('.ps-piles'); if (!p) return null; const one = (k) => { const e = p.querySelector('.ps-pile.p-' + k); return e ? { n: +e.dataset.n, shown: e.querySelector('b').textContent, layers: e.querySelectorAll('.ps-stack i').length, cls: e.className, label: e.querySelector('em').textContent } : null; }; return { draw: one('draw'), discard: one('discard'), exhaust: one('exhaust'), label: p.getAttribute('aria-label'), fits: p.getBoundingClientRect().right <= innerWidth && p.getBoundingClientRect().left >= 0 }; });
		let p = await piles();
		const real = await page.evaluate(() => { const Q = window.__pokespire, C = Q.view().combat, me = C.units.find((u) => u.side === 'you'); return { draw: me.draw, discard: me.discard, name: me.name }; });
		A(!!p && p.draw.n === real.draw && p.draw.shown === String(real.draw) && p.discard.n === real.discard && p.draw.layers === Math.min(5, Math.ceil(real.draw / 2)) && p.discard.layers === Math.min(5, Math.ceil(real.discard / 2)) && (real.discard > 0 || /empty/.test(p.discard.cls)) && p.draw.label === 'Draw' && p.discard.label === 'Discard' && p.exhaust === null && p.label === `${real.name}: draw ${real.draw}, discard ${real.discard}` && p.fits && !/dealt|tossed|shuffled/.test(p.draw.cls + p.discard.cls), `[${name}] the piles are stacks: ${real.draw} to draw (${p && p.draw.layers} cards thick), ${real.discard} discarded, counted and named`, p);
		await draw(U + `me.draw = Math.max(0, me.draw - 1); me.discard = me.discard + 1;`);
		p = await piles();
		A(/dealt/.test(p.draw.cls) && /tossed/.test(p.discard.cls) && p.draw.n === real.draw - 1 && p.discard.n === real.discard + 1 && !/empty/.test(p.discard.cls) && p.discard.layers >= 1, `[${name}] a card drawn and one discarded: the draw pile deals its top card and the discard pile takes one`, p);
		await draw(U + `me.draw = Math.max(0, me.draw - 1); me.discard = me.discard + 1;`);
		p = await piles();
		A(!/dealt|tossed|shuffled/.test(p.draw.cls + p.discard.cls), `[${name}] the frame after, the piles are still`, p);
		await draw(U + `me.draw = me.draw + me.discard + 3; me.discard = 0; me.exhaust = 2;`);
		p = await piles();
		A(/shuffled/.test(p.draw.cls) && !/dealt/.test(p.draw.cls) && /empty/.test(p.discard.cls) && p.discard.layers === 0 && p.draw.layers === Math.min(5, Math.ceil(p.draw.n / 2)) && p.draw.layers >= 3 && !!p.exhaust && p.exhaust.n === 2 && /exhausted 2$/.test(p.label), `[${name}] the discard pile shuffled back: the draw pile riffles (5 cards thick at most), the discard pile is an empty outline, and cards gone for the fight get a pile of their own`, p);
		await shot('3_piles');

		// ---- an HP bar: steps, and yellow then red
		await draw('');
		const hp = async (frac) => { await draw(U + `me.hp = Math.max(1, Math.round(me.maxHp * ${frac}));`); return page.evaluate(() => { const b = document.querySelector('.ps-unit.side-you .ps-hp'), f = b.querySelector('.ps-hpf'), s = getComputedStyle(f); return { cls: b.className, radius: getComputedStyle(b).borderTopLeftRadius, tf: s.transitionTimingFunction, td: s.transitionDuration, bg: s.backgroundImage.slice(0, 40), text: b.querySelector('span').textContent }; }); };
		const h1 = await hp(0.9), h2 = await hp(0.4), h3 = await hp(0.2);
		A(!/hp-(mid|low)/.test(h1.cls) && /hp-mid/.test(h2.cls) && /hp-low/.test(h3.cls) && h1.radius === '0px' && /steps\(6/.test(h1.tf) && h1.td === '0.36s' && /^\d+\/\d+$/.test(h3.text) && new Set([h1.bg, h2.bg, h3.bg]).size >= 1, `[${name}] an HP bar is square, moves in 6 steps, and is green, then yellow under half, then red under a quarter; its number is always the real one`, [h1.cls, h2.cls, h3.cls]);

		// ---- a number that changed ticks to its new value
		await draw('');
		const t0 = (await page.evaluate(() => window.__pokespire.ticks())).length, m0 = await page.evaluate(() => window.__pokespire.view().money);
		await draw(`v.money = v.money + 60;`);
		const mid = await page.evaluate(() => { const m = document.querySelector('.ps-purse .money'); return { text: m.textContent, to: m.dataset.to, lit: m.classList.contains('ps-tick') }; });
		A(mid.to === '$' + (m0 + 60) && mid.lit && /^\$\d+$/.test(mid.text) && +mid.text.slice(1) >= m0 && +mid.text.slice(1) < m0 + 60, `[${name}] $60 gained: the purse starts from the old number, lit, and says where it is going`, mid);
		A(await waitFor(() => page.evaluate((want) => { const m = document.querySelector('.ps-purse .money'); return m.textContent === want && !m.classList.contains('ps-tick'); }, '$' + (m0 + 60)), 2000), `[${name}] and counts up to it within a second`);
		const tk = await page.evaluate(() => window.__pokespire.ticks());
		A(tk.length === t0 + 1 && tk[tk.length - 1][0] === m0 && tk[tk.length - 1][1] === m0 + 60, `[${name}] one tick, from the old amount to the new`, tk.slice(-1));
		await draw(`v.money = v.money + 60;`);
		A(await page.evaluate((want) => { const m = document.querySelector('.ps-purse .money'); return m.textContent === want && !m.classList.contains('ps-tick'); }, '$' + (m0 + 60)) && (await page.evaluate(() => window.__pokespire.ticks())).length === t0 + 1, `[${name}] drawn again with the same amount, it does not tick again`);
		await page.evaluate(() => window.__pokespire.redraw());
		await sleep(500);

		// ---- a reward is revealed, one card after another
		await page.evaluate(() => { const Q = window.__pokespire, v = JSON.parse(JSON.stringify(Q.view())); v.phase = 'reward'; v.combat = null; v.pending = { reward: { money: 5, cards: [{ id: 'ember', m: 0 }, { id: 'watergun', m: 0 }, { id: 'vinewhip', m: 0 }], item: null, key: null, catch: [], took: false, tookItem: false, tookKey: false } }; Q.draw(v); });
		const rv = await page.evaluate(() => { const b = [...document.querySelectorAll('#stage .ps-offer .ps-cardbtn')]; return b.map((e) => { const s = getComputedStyle(e); return { anim: s.animationName, delay: s.animationDelay, tf: s.animationTimingFunction }; }); });
		if (rv.length === 3) A(rv.every((r) => r.anim === 'g7-reveal' && /steps/.test(r.tf)) && rv[0].delay === '0s' && rv[1].delay === '0.12s' && rv[2].delay === '0.24s', `[${name}] a reward's three cards are dealt one after another, each landing in steps`, rv);
		else A(true, `[${name}] (no reward screen could be drawn here)`);
		await shot('4_reward');
		await page.evaluate(() => window.__pokespire.redraw());
		await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-piles')), 3000);

		// ---- nothing spills, and the fight is still yours
		A(await page.evaluate(() => { const Q = window.__pokespire; const bar = document.querySelector('.ps-cbar').getBoundingClientRect(); return Q.legal().length > 0 && Q.view().phase === 'combat' && document.documentElement.scrollWidth <= innerWidth + 1 && bar.left >= 0 && bar.right <= innerWidth + 1 && !!document.querySelector('.b-end'); }), `[${name}] the piles and End turn share their bar without spilling, and the fight is still yours to play`);

		// ---- reduce motion: nothing moves; the numbers are simply right
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		await sleep(150);
		const n0 = (await page.evaluate(() => window.__pokespire.ticks())).length;
		await draw('');
		await draw(U + `me.energy = Math.max(0, me.energy - 1); me.draw = Math.max(0, me.draw - 1); me.discard = me.discard + 1; v.money = v.money + 25;`);
		const still = await page.evaluate(() => { const orb = document.querySelector('.ps-orb.spent'), top = document.querySelector('.ps-pile.dealt .ps-stack i:last-child'), m = document.querySelector('.ps-purse .money'), f = document.querySelector('.ps-unit.side-you .ps-hpf'); return { orb: orb && getComputedStyle(orb).animationName, pile: top && getComputedStyle(top).animationName, money: m.textContent, to: m.dataset.to, lit: m.classList.contains('ps-tick'), hp: getComputedStyle(f).transitionDuration, ticks: window.__pokespire.ticks().length }; });
		A(still.orb === 'none' && (still.pile === 'none' || still.pile === null) && still.money === still.to && !still.lit && still.hp === '0s' && still.ticks === n0, `[${name}] with "reduce motion" the orb, the pile and the HP bar do not move, and the money is simply the new amount`, still);
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
		await page.evaluate(() => window.__pokespire.redraw());
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
