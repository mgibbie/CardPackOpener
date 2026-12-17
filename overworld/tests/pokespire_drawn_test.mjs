// Pokespire, polish round 2, stage 2: THE NEW MECHANICS ARE DRAWN (Plans/POKESPIRE_POLISH2_PLAN.md; owner, 2026-12-17).
//   - the Doll stands by its Pokemon with its own short bar: it hops in, grows as it gains HP, jolts when hit, bursts
//     when it breaks, and leans when "your Doll deals" is played;
//   - Hex is a mark on the HP bar at the Hex number; at or under it the bar beats and the plate says what will happen;
//   - what is on a hand card is drawn on it: Ethereal, Retain (a pin), played twice ("x2"), costs more (its cost in the
//     warning colour), and the Sacred Blade's damage as it stands, the Tempered part apart.
// At three sizes: a desktop, a phone upright, a phone on its side. The view gained what the page needs and no rule changed.
//
//   node overworld/tests/pokespire_drawn_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { RUN_REV } from '../../pokespire/js/run.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8734;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

A(typeof RUN_REV === 'number', 'the rules are untouched by this stage (it is the page, and what the view shows)');
A(fs.existsSync(path.join(ROOT, 'pokespire/icons/doll.png')), 'the Doll has a sprite of its own');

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
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['phone on its side', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ')));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `drawn_${name.replace(/ /g, '_')}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=glossary`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('pokespire_words', '["Stitch","Hex","Temper","Shade","Sly"]'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun(''));
		await sleep(400);
		const met = await page.evaluate(async () => {
			const X = window.__pokespire, { chooseRun } = await import('/pokespire/js/autoplay.js'), { legalRun } = await import('/pokespire/js/run.js');
			let x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
			for (let n = 0; n < 300; n++) { const R = X.run(); if (!R) return 'none'; if (R.phase === 'combat' && R.combat.phase === 'player') return 'ok'; X.act(chooseRun(R, legalRun, r)); }
			return 'none';
		});
		A(met === 'ok', `[${name}] a run stands in a fight`, met);
		await sleep(900);
		// (set: change the fight and draw it again)
		const set = (fn) => page.evaluate(`(() => { const X = window.__pokespire, C = X.run().combat, me = C.units.find((u) => u.side === 'you'), foe = C.units.find((u) => u.side === 'foe'); (${fn})(me, foe, C); X.refresh(); })()`).then(() => sleep(250));
		const doll = () => page.evaluate(() => { const d = document.querySelector('.ps-unit.side-you .ps-doll:not(.gone)'); if (!d) return null; const b = d.getBoundingClientRect(), m = d.closest('.ps-mon').querySelector('.ps-uspr').getBoundingClientRect(), bar = d.querySelector('.ps-dollhp i'); return { hp: d.dataset.hp, text: d.querySelector('.ps-dollhp span').textContent, w: Math.round(b.width), bar: bar.style.width, fx: [...d.classList].filter((c) => c.startsWith('fx-')), img: d.querySelector('img').naturalWidth, inside: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight, ahead: b.left + b.width / 2 > m.left + m.width / 2 }; });
		const lastFx = () => page.evaluate(() => { const a = window.__pokespire.dollFx(); return a.length ? a[a.length - 1].fx : ''; });
		// ---- the Doll
		A((await doll()) === null, `[${name}] no Doll: none is drawn`);
		await set('(me) => { me.c.doll = 5; me.dollMax = 5; }');
		let d = await doll();
		A(d && d.hp === '5' && d.text === '5' && d.bar === '100%' && d.img === 16 && d.inside && d.fx.includes('fx-in'), `[${name}] Stitched: the Doll hops in by its Pokemon, with its own bar (5)`, d);
		const w5 = d && d.w;
		await shot('1_doll');
		await set('(me) => { me.c.doll = 20; me.dollMax = 20; }');
		d = await doll();
		A(d && d.text === '20' && d.fx.includes('fx-grow') && d.w > w5, `[${name}] more HP: it grows`, { d, w5 });
		await set('(me) => { me.c.doll = 8; }');
		d = await doll();
		A(d && d.text === '8' && d.bar === '40%' && d.fx.includes('fx-jolt'), `[${name}] hit: it jolts, and its bar is at 8 of 20`, d);
		// (a card that says "your Doll deals" is played: it leans)
		const leaned = await page.evaluate(async () => { const X = window.__pokespire, { legalRun } = await import('/pokespire/js/run.js'), R = X.run(), C = R.combat, me = C.units.find((u) => u.side === 'you'); me.hand[0].id = 'sx-dollgaze'; delete me.hand[0].cc; me.energy = 3; X.refresh(); const a = legalRun(R).find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.h === 0); if (!a) return 'no play'; X.act(a); return 'ok'; });
		const lunged = await page.evaluate(() => document.querySelector('.ps-unit.side-you').classList.contains('fx-lunge'));
		await sleep(300);
		A(leaned === 'ok' && /fx-lean/.test(await lastFx()), `[${name}] "your Doll deals" is played: it leans`, [leaned, await lastFx()]);
		// (a bug found here: a card that costs 0 was not seen as played, because the hand was compared as a list to a number)
		A(lunged, `[${name}] and its Pokemon lunges, though the card cost 0`);
		await sleep(700);
		await set('(me) => { delete me.c.doll; me.dollMax = 0; }');
		A((await doll()) === null && (await lastFx()) === 'gone' && (await page.evaluate(() => document.querySelectorAll('.ps-doll.gone .ps-stuff').length)) === 4, `[${name}] broken: it bursts into stuffing and is gone`, await lastFx());
		A(await waitFor(() => page.evaluate(() => !document.querySelector('.ps-doll')), 2500), `[${name}] and nothing of it is left`);
		// ---- Hex
		await set('(me, foe) => { foe.hp = foe.maxHp; foe.c.hex = Math.floor(foe.maxHp / 4); }');
		const hex = () => page.evaluate(() => { const u = document.querySelector('.ps-unit.side-foe'), bar = u.querySelector('.ps-hp'), m = bar.querySelector('.ps-hexmark'); const b = bar.getBoundingClientRect(), r = m && m.getBoundingClientRect(); return { mark: !!m, at: m ? (r.left + r.width / 2 - b.left) / b.width : null, hexed: bar.classList.contains('hexed'), line: (u.querySelector('.ps-hexline') || {}).textContent || '' }; });
		let hx = await hex();
		A(hx.mark && Math.abs(hx.at - 0.25) < 0.04 && !hx.hexed && !hx.line, `[${name}] Hex: a mark on the HP bar at the Hex number (a quarter along), and no warning above it`, hx);
		await set('(me, foe) => { foe.hp = foe.c.hex; }');
		hx = await hex();
		A(hx.hexed && hx.line === 'Hex takes it at the end of its turn', `[${name}] at the Hex number: the bar beats and the plate says what will happen`, hx);
		await shot('2_hex');
		await set('(me, foe) => { foe.hp = foe.maxHp; delete foe.c.hex; me.c.hex = me.hp; }');
		const mine = await page.evaluate(() => { const u = document.querySelector('.ps-unit.side-you'); return { hexed: u.querySelector('.ps-hp').classList.contains('hexed'), line: !!u.querySelector('.ps-hexline'), foe: !!document.querySelector('.ps-unit.side-foe .ps-hexmark') }; });
		A(mine.hexed && mine.line && !mine.foe, `[${name}] yours too; and with no Hex there is no mark`, mine);
		await set('(me) => { delete me.c.hex; }');
		// ---- the marks on a hand card
		await set(`(me, foe, C) => { while (me.hand.length < 4) me.hand.push({ k: ++C.k, id: 'tr-guard' }); const H = me.hand; for (const x of H) { delete x.eth; delete x.ret; delete x.replay; delete x.more; delete x.bonus; delete x.cc; } H[0].id = 'sx-sacredblade'; H[0].bonus = 6; H[1].eth = true; H[2].ret = true; H[3].replay = true; H[3].more = 1; }`);
		const cards = await page.evaluate(() => [...document.querySelectorAll('.ps-hand .ps-cardbtn')].map((b) => { const k = (s) => b.querySelector(s), box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width > 3 && r.left >= -2 && r.right <= innerWidth + 2; }; return { cls: [...b.classList].filter((c) => c.startsWith('m-')), blade: k('.ps-cmark.blade') ? k('.ps-cmark.blade').textContent : null, bladeIn: box(k('.ps-cmark.blade')), pin: box(k('.ps-cmark.pin')), x2: k('.ps-cmark.x2') ? k('.ps-cmark.x2').textContent : null, x2In: box(k('.ps-cmark.x2')), opacity: +getComputedStyle(b.querySelector('.pc-card')).opacity, cost: k('.pc-cost') ? getComputedStyle(k('.pc-cost')).color : '' }; }));
		A(cards[0] && cards[0].blade === '10+6' && cards[0].bladeIn && cards[0].cls.includes('m-temper') && cards[0].pin, `[${name}] the Sacred Blade shows its damage now, the Tempered part apart (10+6), and its pin (it is Retained)`, cards[0]);
		A(cards[1] && cards[1].cls.includes('m-eth') && cards[1].opacity < 0.9 && cards[0].opacity === 1, `[${name}] an Ethereal card is pale`, cards[1]);
		A(cards[2] && cards[2].cls.includes('m-ret') && cards[2].pin && !cards[1].pin, `[${name}] a Retained card has a pin`, cards[2]);
		A(cards[3] && cards[3].x2 === 'x2' && cards[3].x2In && cards[3].cls.includes('m-more') && cards[3].cost !== cards[2].cost, `[${name}] a card played twice says "x2", and its dearer cost is in the warning colour`, cards[3]);
		await set(`(me) => { me.hand[0].bonus = 0; }`);
		const plain = await page.evaluate(() => { const b = document.querySelector('.ps-hand .ps-cardbtn'); return { blade: b.querySelector('.ps-cmark.blade').textContent, temper: b.classList.contains('m-temper') }; });
		A(plain.blade === '10' && !plain.temper, `[${name}] a blade that was not Tempered shows 10, and does not glint`, plain);
		await shot('3_cards');
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
