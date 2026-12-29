// pokespire_fightfeel_test.mjs — the owner's three notes on a fight (2026-12-16):
//   "I can't really tell what cards my opponents are playing."
//       -> the card an enemy has just played stands over it for two seconds; what it played last stays written on its
//          plate; its intent can be pressed to read the whole card.
//   "I need to be able to use my mons in whatever order I would like no forced order."
//       -> (the engine never had an order: the page showed one hand, behind a small button.) A tab for each of your
//          Pokemon, over the hand; pressing the Pokemon itself opens its hand too; any of them can play first.
//   "When my enemy faints the transition to the next scene is very abrupt. Add polish to all of the scene transitions."
//       -> the fight's last moment stays up for a second (the blow, the faint, "Victory!"), any press skips it; and at
//          every change of screen the bars CLOSE over the screen that is leaving before they open on the new one.
// On a desktop, a phone upright and a phone on its side.
//
//   node overworld/tests/pokespire_fightfeel_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8704;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(40); } return false; }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });

/** A fresh run with a team of three (two wild Pokemon caught), standing in a fight of `type`. */
const fight = (page, type) => page.evaluate(async (type) => {
	const P = window.__pokespire, E = P.engine, wait = (ms) => new Promise((r) => setTimeout(r, ms));
	if (!P.run() || P.run().team.length < 3 || P.run().phase === 'lost' || P.run().phase === 'won') {
		P.newRun('');
		for (let i = 0; i < 100 && !(P.view() && P.view().phase === 'starter'); i++) await wait(50);
		P.press({ t: 'pick', i: 0 });
		for (let i = 0; i < 100 && P.run().phase !== 'map'; i++) await wait(50);
	}
	const R = P.run();
	const put = (Q) => { for (const key of Object.keys(R)) delete R[key]; Object.assign(R, Q); };
	const node = (t) => { const n = R.map.rows.flat().find((x) => x.type === t) || { ...R.map.rows[1][0], type: t }; return { ...n, type: t }; };
	let guard = 0;
	while (R.team.length < 3 && guard++ < 8) {
		R.phase = 'map'; R.pending = null;
		E.arriveForTest(R, node('fight'));
		let g = 0;
		while (R.phase === 'combat' && g++ < 400) { for (const u of R.combat.units) { if (u.fainted) continue; if (u.side === 'foe') { u.hp = 1; u.block = 0; } else u.hp = u.maxHp; } const L = E.legalRun(R); put(E.actRun(R, L.find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.tgt) || L.find((x) => x.t === 'fight' && x.a.t === 'play') || L[0])); }
		const c = E.legalRun(R).find((x) => x.t === 'catch'); if (c) put(E.actRun(R, c));
		const d = E.legalRun(R).find((x) => x.t === 'done'); if (d) put(E.actRun(R, d));
	}
	R.phase = 'map'; R.pending = null;
	for (const m of R.team) m.hp = m.maxHp;
	E.arriveForTest(R, node(type));
	// (rules 27: an elite's or a Gym Leader's card that gives a status card is taken out: these checks are about how a fight looks, and count energy and cards)
	// (it is CHANGED for another card of that enemy's, in its piles and in what it means to play first: taken out only, an enemy that meant to play it would play nothing)
	if (R.combat) for (const u of R.combat.units) if (u.side === 'foe') { const all = [...u.draw, ...u.hand, ...u.discard], sub = (all.find((x) => !/^fo-/.test(x.id)) || {}).id; if (!sub) continue; for (const x of all) if (/^fo-/.test(x.id)) x.id = sub; if (u.intent && /^fo-/.test(u.intent.id || '')) u.intent.id = sub; }
	P.refresh();
	await wait(300);
	return { team: R.team.length, phase: R.phase, foes: R.combat ? R.combat.units.filter((u) => u.side === 'foe').length : 0 };
}, type);
/** Every enemy at 1 HP and unguarded, every Pokemon of yours whole (in the page's own run). */
const weaken = (page) => page.evaluate(() => { const R = window.__pokespire.run(); for (const u of R.combat.units) { if (u.fainted) continue; if (u.side === 'foe') { u.hp = 1; u.block = 0; } else u.hp = u.maxHp; } });
/** Attack until the fight is over (each blow is the page's own action), and say how the page stood the moment it ended. */
const finish = (page) => page.evaluate(async () => {
	const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
	let g = 0;
	while (P.run().phase === 'combat' && g++ < 80) {
		const R = P.run(); for (const u of R.combat.units) { if (u.fainted) continue; if (u.side === 'foe') { u.hp = 1; u.block = 0; u.c.identified = 1; for (const k of ['endure', 'buffer', 'substitute', 'intangible', 'doll', 'wideguard', 'quickguard']) delete u.c[k]; } else u.hp = u.maxHp; }   // (identified: no type keeps it from being hit)
		const L = P.legal(); P.press(L.find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.tgt) || L.find((x) => x.t === 'fight' && x.a.t === 'pick') || L.find((x) => x.t === 'fight' && x.a.t === 'done') || L.find((x) => x.t === 'fight' && x.a.t === 'end'));
		if (P.run().phase === 'combat') await wait(20);
	}
	// (the levels won may give a key item that asks for a card first now and then: a Ruby, a Dragon Scale. The reward
	//  cannot be left until it is answered; these checks are about how a fight ends, so the question is put aside)
	delete P.run().choices;
	const st = document.getElementById('stage'), w = document.querySelector('.ps-outroword');
	// (if the fight is still on, what was left says why)
	const stuck = P.run().phase === 'combat' ? { loops: g, foes: P.run().combat.units.filter((u) => u.side === 'foe' && !u.fainted).map((u) => [u.name, u.hp, u.types, Object.keys(u.c)]), hands: P.run().combat.units.filter((u) => u.side === 'you').map((u) => [u.name, u.fainted, u.energy, u.hand.map((x) => x.id)]), legal: P.legal().map((x) => x.a && x.a.t).join() } : null;
	return { stuck, run: P.run().phase, view: P.view().phase, dom: st.dataset.phase, outro: P.outro(), word: w ? w.textContent : null, fainted: document.querySelectorAll('.ps-unit.side-foe.fainted').length, arena: !!document.querySelector('.ps-arena'), cls: st.classList.contains('ps-outro') };
});
const hitOf = `(e) => { if (!e) return false; const r = e.getBoundingClientRect(); const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!at && (at === e || e.contains(at)); }`;

try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['landscape', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `fightfeel_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });

		// ================================================= ANY ORDER
		const f0 = await fight(page, 'elite');
		A(f0.team === 3 && f0.phase === 'combat', `[${name}] a team of three stands in a fight`, f0);
		await sleep(1900);   // (the trainer's card leaves by itself)
		const tabs = () => page.evaluate((hitSrc) => { const hit = eval(hitSrc), st = document.getElementById('stage').getBoundingClientRect(); return { sel: window.__pokespire.hand(), tabs: [...document.querySelectorAll('.ps-handtab')].map((t) => { const r = t.getBoundingClientRect(); return { uid: (/b-tab-(\S+)/.exec(t.className) || [])[1], on: t.classList.contains('on'), ready: t.classList.contains('ready'), text: t.textContent, hit: hit(t), inside: r.left >= st.left - 1 && r.right <= st.right + 1 && r.bottom <= st.bottom + 1, w: r.width, h: r.height }; }), cards: [...document.querySelectorAll('.b-hand')].map((c) => hit(c)).length, end: hit(document.querySelector('.b-end')), log: hit(document.querySelector('.b-log')) }; }, hitOf);
		const t0 = await tabs();
		await shot('tabs');
		A(t0.tabs.length === 3 && t0.tabs.filter((t) => t.on).length === 1 && t0.tabs[0].on && t0.sel === t0.tabs[0].uid, `[${name}] a tab for each of your three Pokémon, the first one's hand open`, t0.tabs.map((t) => [t.uid, t.on]));
		A(t0.tabs.every((t) => t.hit && t.inside && t.w >= 24 / 1 && t.h >= 20) && t0.end && t0.log, `[${name}] every tab can be pressed, and End turn and Log still can`, t0);
		A(t0.tabs.every((t) => t.ready && /\d/.test(t.text) && /cards?/.test(t.text)), `[${name}] each tab says its energy and how many cards it can play`, t0.tabs.map((t) => t.text));
		// (the THIRD Pokemon plays first: by its tab, a tap or a click)
		const third = t0.tabs[2].uid;
		if (name === 'desktop') await page.click('.b-tab-' + third);
		else { const b = await page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, '.b-tab-' + third); await page.touchscreen.tap(b.x, b.y); }
		await sleep(250);
		const t1 = await tabs();
		A(t1.sel === third && t1.tabs[2].on && !t1.tabs[0].on, `[${name}] pressing the third tab opens the third Pokémon's hand`, [t1.sel, third]);
		const order = await page.evaluate(async (third) => {
			const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
			// (who has played is read from the fight's own count of cards played, not from energy: a hand may hold only cards that cost 0)
			const en = () => Object.fromEntries(P.run().combat.units.filter((u) => u.side === 'you').map((u) => [u.uid, (u.ctr && u.ctr.played) || 0]));
			const e0 = en(), first = P.view().combat.units.find((u) => u.side === 'you').uid;
			const play = (uid) => { const a = P.legal().find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.u === uid && P.engine); if (a) P.press(a); return !!a; };
			// (a card with a cost, so that the energy shows who played)
			const costly = (uid) => { const u = P.view().combat.units.find((x) => x.uid === uid); const L = P.legal().filter((x) => x.t === 'fight' && x.a.t === 'play' && x.a.u === uid); return L.find((x) => { const c = u.hand.find((hc) => hc.h === x.a.h); return c && c.cost > 0; }) || L[0]; };
			P.press(costly(third)); await wait(60);
			while (P.view().combat.pending) { const L = P.legal(); P.press(L.find((x) => x.a.t === 'pick') || L.find((x) => x.a.t === 'done')); await wait(30); }
			const e1 = en();
			P.press(costly(first)); await wait(60);
			while (P.view().combat.pending) { const L = P.legal(); P.press(L.find((x) => x.a.t === 'pick') || L.find((x) => x.a.t === 'done')); await wait(30); }
			const e2 = en();
			return { first, third, e0, e1, e2, phase: P.run().phase, play: typeof play };
		}, third);
		A(order.e1[order.third] > order.e0[order.third] && order.e1[order.first] === order.e0[order.first] && order.e2[order.first] > order.e1[order.first], `[${name}] the third Pokémon played first, then the first one: no order is forced`, order);
		// (pressing the Pokemon itself opens its hand)
		const mid = t0.tabs[1].uid;
		await page.evaluate((uid) => { const m = document.querySelector('.ps-unit[data-uid="' + uid + '"] .ps-mon'); m.click(); }, mid);
		await sleep(200);
		A((await tabs()).sel === mid, `[${name}] pressing a Pokémon of yours opens its hand`);
		// (when the open hand has nothing left to play, the next Pokemon that can play opens: nothing has to be pressed)
		const adv = await page.evaluate(async (mid) => {
			const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
			let g = 0;
			while (g++ < 12 && P.run().phase === 'combat') {
				const R = P.run(); for (const u of R.combat.units) if (u.side === 'foe' && !u.fainted) { u.hp = u.maxHp; u.block = 99; }   // (nobody faints: this is about the hands)
				const L = P.legal(); const a = L.find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.u === mid) || (P.view().combat.pending ? L.find((x) => x.a.t === 'pick') || L.find((x) => x.a.t === 'done') : null);
				if (!a) break;
				P.press(a); await wait(40);
			}
			const tab = document.querySelector('.b-tab-' + mid);
			return { sel: P.hand(), left: P.legal().filter((x) => x.t === 'fight' && x.a.t === 'play' && x.a.u === mid).length, others: P.legal().filter((x) => x.t === 'fight' && x.a.t === 'play' && x.a.u !== mid).length, tab: tab ? tab.textContent : null, spent: tab ? tab.classList.contains('spent') : null, phase: P.run().phase, down: !P.view().combat.units.some((u) => u.uid === mid && !u.fainted && !u.gone) };   // (down: a card of its own made it faint; then it has no tab)
		}, mid);
		A(adv.phase === 'combat' && adv.left === 0 && adv.others > 0 && adv.sel !== mid, `[${name}] a hand with nothing left to play hands over to a Pokémon that can still play`, adv);
		A(adv.down || (adv.spent && /nothing to play/.test(adv.tab)), `[${name}] and its tab says "nothing to play"`, adv);
		// (and it can be opened again all the same: looking at a spent hand is not undone)
		await page.evaluate((uid) => { const t = document.querySelector('.b-tab-' + uid); if (t) t.click(); }, mid);
		await sleep(150);
		A(adv.down || (await tabs()).sel === mid, `[${name}] a spent hand can still be opened and looked at`);

		// ================================================= WHAT THE ENEMIES PLAY
		// (FLAKE FIXED, 2026-12-17: the enemies are woken and thawed BEFORE the ones that will play are listed. An enemy asleep at
		//  this moment used to be left off the list, then woken below, then play: one card more than the list had.)
		await page.evaluate(() => { const P = window.__pokespire, R = P.run(); for (const u of R.combat.units) { if (u.side === 'foe') { u.block = 0; delete u.c.sleep; delete u.c.freeze; delete u.c.flinch; delete u.c.confusion; if (u.intent) { u.intent.asleep = false; u.intent.frozen = false; } } else if (!u.fainted) u.hp = u.maxHp; } P.refresh(); });
		await sleep(150);
		const before = await page.evaluate(() => { const P = window.__pokespire; return { intents: P.view().combat.units.filter((u) => u.side === 'foe' && !u.fainted && u.intent && u.intent.id && !u.intent.asleep && !u.intent.frozen).map((u) => ({ uid: u.uid, name: u.name, card: u.intent.name })), shown: P.foePlays().length }; });
		// (the intent can be pressed: the whole card)
		const chip = await page.evaluate(() => { const c = document.querySelector('.ps-intent.can'); if (!c) return null; c.click(); return c.textContent; });
		await sleep(250);
		const pop = await page.evaluate(() => { const c = document.querySelector('.ps-foecard .pc-card'); return c ? { text: c.textContent, w: c.getBoundingClientRect().width } : null; });
		await shot('intent');
		A(chip && pop && before.intents.some((i) => pop.text.includes(i.card)) && pop.w > 80, `[${name}] pressing an enemy's intent opens the whole card`, [chip, pop]);
		await page.keyboard.press('Escape');
		await sleep(250);
		await page.evaluate(() => window.__pokespire.press({ t: 'fight', a: { t: 'end' } }));
		const played = await page.evaluate(async (hitSrc) => { const hit = eval(hitSrc), P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms)); const pops = []; let most = 0;
			// (the enemies move one at a time: each one's card is gathered while it is up)
			for (let g = 0; g < 200; g++) { const now = [...document.querySelectorAll('.ps-foeplay')]; most = Math.max(most, now.length); for (const p of now) { const who = p.querySelector('.ps-foeplayname').textContent, op = +getComputedStyle(p).opacity, had = pops.find((x) => x.who === who); if (had) { had.op = Math.max(had.op, op); had.w = Math.max(had.w, p.getBoundingClientRect().width); }   /* (its size once it has popped in: it starts at half) */ else pops.push({ who, card: p.querySelector('.pc-card') ? p.querySelector('.pc-card').textContent : '', w: p.getBoundingClientRect().width, sw: (() => { const sp = p.closest('.ps-unit') && p.closest('.ps-unit').querySelector('.ps-uspr'); return sp ? sp.getBoundingClientRect().width : 0; })(), op, pe: getComputedStyle(p).pointerEvents }); } if (!P.stepping()) break; await wait(50); }
			return { phase: P.run().phase, shown: P.foePlays(), most, pops, last: [...document.querySelectorAll('.b-lastplay')].map((b) => b.textContent), up: P.view().combat.units.filter((u) => u.side === 'foe' && !u.fainted && !u.gone).map((u) => u.uid), end: hit(document.querySelector('.b-end')) }; }, hitOf);
		await shot('foeplay');
		// (the cards are gathered by the enemy's NAME: two enemies of one species are one name)
		A(played.phase === 'combat' && played.pops.length === new Set(before.intents.map((i) => i.name)).size && played.pops.length >= 1 && played.most === 1, `[${name}] as the enemies act, the card each one played stands over it, one at a time (${played.pops.length})`, [played.pops.length, before.intents]);
		A(played.pops.every((p) => before.intents.some((i) => p.who.includes(i.name) && p.card.includes(i.card)) && p.sw > 0 && p.w >= p.sw * 0.3 && p.pe === 'none'), `[${name}] each says who played it and is the very card it intended (a small card at its sprite's corner, the owner 2026-12-24: at least 30% of the sprite's width); it takes no press`, played.pops.map((p) => [p.who, p.card.slice(0, 30), Math.round(p.w), Math.round(p.sw), p.pe]));
		A(played.pops.some((p) => p.op > 0.9), `[${name}] and can be seen`, played.pops.map((p) => p.op));
		A(before.intents.filter((i) => played.up.includes(i.uid)).every((i) => played.last.includes('Played: ' + i.card)) && played.last.length >= 1, `[${name}] what each enemy played last stays written on its plate`, played.last);
		A(await waitFor(() => page.evaluate(() => !document.querySelector('.ps-foeplay')), 5000), `[${name}] the cards leave by themselves`);
		// (the written line opens the card too)
		await page.evaluate(() => document.querySelector('.b-lastplay').click());
		await sleep(250);
		A(await page.evaluate(() => !!document.querySelector('.ps-foecard .pc-card')), `[${name}] pressing "Played: …" opens that card`);
		await page.keyboard.press('Escape');
		await sleep(250);

		// ================================================= THE END OF A FIGHT
		const w0 = await page.evaluate(() => ({ wipes: window.__pokespire.wipes().length, outros: window.__pokespire.outros().length }));
		const end = await finish(page);
		await sleep(650);
		await shot('outro');
		A(end.run === 'reward' && end.view === 'reward', `[${name}] the last blow: the run has moved on to the reward`, end);
		A(end.dom === 'combat' && end.arena && end.outro && end.cls && /Victory!/.test(end.word || ''), `[${name}] but the fight stays on the screen, with "Victory!"`, end);
		A(end.fainted >= 1, `[${name}] and the enemy is seen fainting`, end.fainted);
		const held = await page.evaluate(() => ({ dom: document.getElementById('stage').dataset.phase, takes: document.querySelectorAll('.b-take').length }));
		A(held.dom === 'combat' && held.takes === 0, `[${name}] it is still up two thirds of a second later`, held);
		A(await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-wipe.closing')), 2600), `[${name}] then the bars close over it`);   // (polish 2, stage 4: the last enemy's knock-out adds a beat)
		A(await waitFor(() => page.evaluate(() => document.getElementById('stage').dataset.phase === 'reward' && !!document.querySelector('.b-done')), 2000), `[${name}] and open on the reward`);
		const w1 = await page.evaluate(() => { const P = window.__pokespire; return { wipes: P.wipes(), outros: P.outros(), closes: P.closes(), outro: P.outro(), word: !!document.querySelector('.ps-outroword') }; });
		A(w1.wipes.slice(-1)[0] === 'combat>reward' && w1.outros.length === w0.outros + 1 && w1.outros.slice(-1)[0] === 'won' && w1.closes.slice(-1)[0] === 'combat' && !w1.outro && !w1.word, `[${name}] one wipe from the fight to the reward; the word is gone`, w1);
		// (leaving the reward: the bars close over the screen that is leaving, and nothing under them can be pressed)
		const lv = await page.evaluate(() => { const P = window.__pokespire; P.press({ t: 'done' }); const w = document.querySelector('.ps-wipe.closing'); return { view: P.view().phase, dom: document.getElementById('stage').dataset.phase, closing: P.closing(), bars: w ? w.querySelectorAll('i').length : 0, pe: w ? getComputedStyle(w).pointerEvents : null, anim: w ? getComputedStyle(w.querySelector('i')).animationName : null }; });
		A(lv.view === 'map' && lv.dom === 'reward' && lv.closing && lv.bars === 8 && lv.pe === 'auto' && lv.anim === 'g5-close', `[${name}] every change of screen: 8 bars close over the screen that is leaving`, lv);
		A(await waitFor(() => page.evaluate(() => document.getElementById('stage').dataset.phase === 'map' && !window.__pokespire.closing()), 1500) && (await page.evaluate(() => window.__pokespire.wipes().slice(-1)[0])) === 'reward>map', `[${name}] and open on the new one within a second`);
		A(await waitFor(() => page.evaluate(() => !document.querySelector('.ps-wipe')), 2000), `[${name}] and are gone`);

		// ---- a press skips the wait
		await fight(page, 'fight');
		await sleep(400);
		const end2 = await finish(page);
		A(end2.outro && end2.dom === 'combat', `[${name}] another fight ends: the wait is on`, end2);
		if (name === 'desktop') await page.mouse.click(300, 300); else await page.touchscreen.tap(120, 300);
		A(await waitFor(() => page.evaluate(() => document.getElementById('stage').dataset.phase === 'reward' && !window.__pokespire.outro()), 400), `[${name}] a press anywhere skips it: the reward is up at once`);
		// ---- so does the next action (a test, a pad, a fast player): nothing is lost
		await page.evaluate(() => window.__pokespire.press({ t: 'done' }));
		await waitFor(() => page.evaluate(() => document.getElementById('stage').dataset.phase === 'map'), 1500);
		await fight(page, 'fight');
		await sleep(300);
		const end3 = await finish(page);
		const quick = await page.evaluate(() => { const P = window.__pokespire; P.press({ t: 'done' }); return { run: P.run().phase, outro: P.outro() }; });
		A(end3.outro && quick.run === 'map' && !quick.outro && await waitFor(() => page.evaluate(() => document.getElementById('stage').dataset.phase === 'map'), 1500), `[${name}] an action taken during the wait goes through, and the wait is over`, [end3.outro, quick]);

		// ---- a fight LOST says so too
		await fight(page, 'elite');
		await sleep(300);
		const lost = await page.evaluate(async () => {
			const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
			let g = 0;
			while (P.run().phase === 'combat' && g++ < 30) { const R = P.run(); for (const u of R.combat.units) { if (u.fainted) continue; if (u.side === 'you') { u.hp = 1; u.block = 0; } else { u.hp = u.maxHp; delete u.c.sleep; delete u.c.freeze; delete u.c.flinch; } } const L = P.legal(); P.press(L.find((x) => x.t === 'fight' && x.a.t === 'end') || L[0]); if (P.run().phase === 'combat') await wait(20); }
			for (let k = 0; k < 200 && P.stepping(); k++) await wait(30);   // (the enemies that moved before the last blow are shown first)
			const w = document.querySelector('.ps-outroword');
			return { run: P.run().phase, dom: document.getElementById('stage').dataset.phase, outro: P.outro(), word: w ? w.textContent : null, how: P.outros().slice(-1)[0] };
		});
		await sleep(500);
		await shot('lost');
		A(lost.run === 'lost' && lost.dom === 'combat' && lost.outro && lost.how === 'lost' && /fainted/.test(lost.word || ''), `[${name}] a fight lost: the fight stays up and says your team fainted`, lost);
		A(await waitFor(() => page.evaluate(() => document.getElementById('stage').dataset.phase === 'lost'), 3500), `[${name}] then the end of the run is shown`);

		// ---- "Lighter" graphics: no wait and no bars (the screens change at once, as they did)
		if (name === 'desktop') {
			await page.evaluate(() => { window.__pokespire.menu(); window.__pokespire.setQuality('light'); });
			await sleep(300);
			await fight(page, 'fight');
			const n0 = await page.evaluate(() => window.__pokespire.outros().length);
			const end4 = await finish(page);
			A(!end4.outro && end4.dom === 'reward' && (await page.evaluate(() => window.__pokespire.outros().length)) === n0 && !(await page.evaluate(() => !!document.querySelector('.ps-wipe'))), `[${name}] on Lighter graphics the reward comes at once, with no bars`, end4);
			await page.evaluate(() => window.__pokespire.setQuality('full'));
		}
		A(errors.length === 0, `[${name}] no errors on the page`, errors.slice(0, 3));
		await page.close();
	}
} finally {
	await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
