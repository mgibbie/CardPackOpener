// Pokespire, rules 29: THE CHOOSER (Plans/POKESPIRE_SPIRE2_PLAN.md; owner, 2026-12-17: "Build a chooser").
// A key item that upgraded, changed, copied, kept ready or forgot a RANDOM card now asks which card:
//   - what it asks waits on the run (R.choices); while anything waits, the only moves are { t: 'pickCard', m, k };
//   - a run of rules 28 picks at random, as it always did; runs recorded under rules 28 play to the same end;
//   - a record holds the choice as it holds any move, and plays it again;
//   - the page: a bar says what is asked, the picker opens by itself, and it is answered by mouse, by finger and by keys.
//
//   node overworld/tests/pokespire_chooser_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { CARD } from '../../pokespire/js/combat.js';
import { KEY } from '../../pokespire/js/relics.js';
import { chooseRun } from '../../pokespire/js/autoplay.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8731;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]), relics: R.relics.map((r) => r.id), rng: R.rng });

// ================================================================= the rules
const fresh = (rev = Run.RUN_REV, seed = 5150) => { let Q = Run.newRun({ seed, rev }); Q = Run.actRun(Q, Run.legalRun(Q).find((a) => a.t === 'pick')); return Q; };
const all = (Q) => Q.team.flatMap((m) => m.deck), ups = (Q) => all(Q).filter((id) => /\+$/.test(id)).length;
A(Run.RUN_REV >= 29, 'the rules are 29 or later');
{
	let Q = fresh(); const before = Run.legalRun(Q).map((a) => a.t), u0 = ups(Q);
	Run.gainKey(Q, 'tmxscissor');
	const L = Run.legalRun(Q);
	A(ups(Q) === u0 && Q.choices.length === 1 && Q.choices[0].kind === 'upgrade' && Q.choices[0].n === 3 && Q.choices[0].cardKind === 'attack', 'TM X-Scissor upgrades nothing at once: it asks for 3 Attacks');
	A(L.length > 0 && L.every((a) => a.t === 'pickCard' && CARD.get(Q.team[a.m].deck[a.k]).kind === 'attack' && CARD.has(Q.team[a.m].deck[a.k] + '+')), 'while it asks, the only moves are cards to choose: the Attacks that can be upgraded');
	const v = Run.viewRun(Q).choice;
	A(v && v.kind === 'upgrade' && v.left === 3 && /Upgrade a card/.test(v.title) && v.by === KEY.get('tmxscissor').name, 'the page is told what is asked, how many more, and by which key item', v);
	let threw = false; try { Run.actRun(Q, { t: 'go', c: 0 }); } catch (e) { threw = /choose a card first/.test(e.message); }
	let threw2 = false; try { Run.actRun(Q, { t: 'pickCard', m: 0, k: 99 }); } catch (e) { threw2 = /not a card to choose/.test(e.message); }
	A(threw && threw2, 'nothing else can be done first, and a card that is not on offer can\'t be chosen');
	const a = L[L.length - 1], id = Q.team[a.m].deck[a.k], two = Rec.encode(Q, a);
	A(same(Rec.decode(Q, two), a), 'a record holds the choice as it holds any move');
	Q = Run.actRun(Q, a);
	A(Q.team[a.m].deck[a.k] === id + '+' && ups(Q) === u0 + 1 && Q.choices[0].n === 2, 'the card chosen is the card upgraded; 2 more to choose');
	Q = Run.actRun(Q, Run.legalRun(Q)[0]); Q = Run.actRun(Q, Run.legalRun(Q)[0]);
	A(!Q.choices && ups(Q) === u0 + 3 && same(Run.legalRun(Q).map((x) => x.t), before) && Run.viewRun(Q).choice === null, 'after the third the run goes on as it was');
}
{
	const Q = fresh(28); const u0 = ups(Q); Run.gainKey(Q, 'tmxscissor');
	A(!Q.choices && ups(Q) === u0 + 3 && Run.legalRun(Q).every((a) => a.t !== 'pickCard'), 'a run of rules 28 upgrades 3 Attacks at random, as it always did');
}
{
	// (each kind of choice does what it says to the card chosen)
	const one = (key, prep) => { let Q = fresh(); if (prep) prep(Q); Run.gainKey(Q, key); const c = Q.choices && { ...Q.choices[0] }, L = Run.legalRun(Q), a = L.filter((y) => y.t === 'pickCard').pop(); return { Q0: Q, c, L, a, id: a && Q.team[a.m].deck[a.k], Q: a ? Run.actRun(Q, a) : Q }; };
	const pad = (Q) => { for (const m of Q.team) while (m.deck.length < 8) m.deck.push(m.deck[0]); };
	let x = one('lastthrow', pad);
	A(x.c.kind === 'forget' && x.Q.team[x.a.m].deck.length === x.Q0.team[x.a.m].deck.length - 1 && !x.Q.choices, 'Last Throw: the card chosen is forgotten');
	x = one('lastthrow', (Q) => { Q.team.forEach((m) => { m.deck = m.deck.slice(0, 5); }); });
	A(!x.c && !x.a && x.L.every((a) => a.t !== 'pickCard'), 'with every deck at 5 cards there is nothing to forget, and nothing is asked');
	x = one('eggplantcharm', pad); A(x.c.kind === 'forget' && x.c.n === 4 && x.Q.choices[0].n === 3, 'Eggplant Charm asks for 4 cards to forget, one at a time');
	x = one('pairswell'); A(x.c.kind === 'copy' && x.Q.team[x.a.m].deck.filter((id) => id === x.id).length === x.Q0.team[x.a.m].deck.filter((id) => id === x.id).length + 1, 'Pairs Well: a second copy of the card chosen');
	x = one('manastar'); A(x.c.kind === 'bottle' && x.L.every((a) => CARD.get(x.Q0.team[a.m].deck[a.k]).kind === 'skill') && (x.Q.team[x.a.m].bottled || []).includes(x.id), 'Mana Star: the Skill chosen is kept ready');
	x = one('wyrmscale'); A(x.c.kind === 'become' && x.c.n === 3 && x.Q.team[x.a.m].deck[x.a.k] === 'sx-maulingclaw' && /Mauling Claw/.test(Run.viewRun(x.Q0).choice.title), 'Wyrm Scale: the card chosen becomes a Mauling Claw (3 of them)');
	x = one('skull'); A(x.c.kind === 'into' && x.L.length > 0 && ['tr-luckybounty', 'tr-brightflame', 'sx-maulingclaw', 'sx-ancientfury', 'tr-longrest', 'sx-piercingwhistle', 'sx-dollprotector', 'tr-cursetome'].includes(x.Q.team[x.a.m].deck[x.a.k]), 'Skull: the plain card chosen becomes a card of the Ancients');
	x = one('extrapage'); A(x.c.kind === 'transform' && x.Q.team[x.a.m].deck[x.a.k] !== x.id && x.Q.team[x.a.m].deck.length === x.Q0.team[x.a.m].deck.length, 'Extra Page: the card chosen becomes another move');
	x = one('oldgear', pad); A(x.c.kind === 'stash' && x.c.n === 5 && x.Q.stash.length === 1 && x.Q.stash[0][1] === x.id, 'Old Gear: the card chosen is put aside (5 of them)');
	x = one('lifeshard'); A(x.c.kind === 'upgrade' && x.c.plain && x.L.every((a) => { const c = CARD.get(x.Q0.team[a.m].deck[a.k]); return c.cost === 1 && c.fx.length === 1; }), 'Life Shard: a plain 1-cost card to upgrade');
	x = one('tmsludgebomb'); A(x.c.kind === 'upgrade' && x.c.n === 2 && x.Q0.team.every((m) => m.hp >= 1), 'TM Sludge Bomb: the HP is lost at once; the 2 upgrades are asked');
	x = one('tmdragonclaw'); A(x.Q0.choices.length === 2 && x.Q0.choices[0].kind === 'upgrade' && x.Q0.choices[1].kind === 'bottle' && x.Q.choices.length === 1 && Run.viewRun(x.Q0).choice.more === 1, 'TM Dragon Claw asks twice: a card to upgrade, then a card to keep ready');
}
{
	// (the auto-players answer; a run played by one, with such a key item, is its record)
	let Q = Run.newRun({ seed: 99, rev: Run.RUN_REV }); const r = lcg(99); let acts = Rec.head(Run.RUN_REV, 0), n = 0, asked = 0;
	for (; n < 60 && Q.phase !== 'map'; n++) { const a = chooseRun(Q, Run.legalRun, r); acts += Rec.encode(Q, a); Q = Run.actRun(Q, a); }
	Run.gainKey(Q, 'persimmoncharm'); const start = structuredClone(Q);
	for (n = 0; n < 40 && Q.phase !== 'won' && Q.phase !== 'lost'; n++) { const a = chooseRun(Q, Run.legalRun, r); if (a.t === 'pickCard') asked++; Q = Run.actRun(Q, a); }
	A(asked === 4 && !Q.choices && ups(Q) >= ups(start) + 4, 'the auto-player answers what is asked (4 cards for Persimmon Charm) and plays on', asked);
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules28_records.json'), 'utf8'));
	const bad = OLD.filter((rr) => { const o = Rec.replay(rr.seed, rr.campaign, rr.acts); return !(o && o.done && o.n === Rec.count(rr.acts) && o.R.rev === 28 && same(digest(o.R), rr.end) && !o.R.choices); });
	A(OLD.length === 8 && OLD.every((rr) => Rec.rulesOf(rr.acts) === 28) && bad.length === 0, 'the eight runs recorded under rules 28 play to the very same end, and ask nothing', bad.map((rr) => rr.seed));
}

// ================================================================= the page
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
	for (const [name, how, vp] of [['mouse', 'mouse', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['finger', 'touch', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['keys', 'key', { width: 1600, height: 900, deviceScaleFactor: 1 }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ')));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `chooser_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=chooser`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun(''));
		await sleep(400);
		// (real actions to the map; then the key item is picked up, as a reward or a Mart would give it)
		const met = await page.evaluate(async () => {
			const X = window.__pokespire, { chooseRun } = await import('/pokespire/js/autoplay.js'), { legalRun } = await import('/pokespire/js/run.js');
			let x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
			for (let n = 0; n < 200; n++) { const R = X.run(); if (!R) return 'none'; if (R.phase === 'map') return 'ok'; X.act(chooseRun(R, legalRun, r)); }
			return 'none';
		});
		A(met === 'ok', `[${name}] a run stands on the map`, met);
		await sleep(600);
		const before = await page.evaluate(() => { const X = window.__pokespire, R = X.run(); X.engine.gainKey(R, 'tmcalmmind'); X.refresh(); return { ups: R.team.flatMap((m) => m.deck).filter((id) => /\+$/.test(id)).length, team: R.team.length, acts: X.record().acts.length }; });
		const KEYS = { confirm: 'KeyZ', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
		const pick = async (sel) => {
			const at = () => page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getBoundingClientRect().width > 4); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + Math.min(b.height / 2, 40) }; }, sel);
			if (how !== 'key') { const p = await at(); if (!p) return false; if (how === 'mouse') await page.mouse.click(p.x, p.y); else await page.touchscreen.tap(p.x, p.y); await sleep(80); return true; }
			const onIt = () => page.evaluate((s) => { const f = window.__pokespire.focus(); return !!(f && f.matches(s)); }, sel);
			await waitFor(() => page.evaluate(() => !!window.__pokespire.focus()), 400);
			if (!(await page.evaluate(() => !!window.__pokespire.focus()))) { await page.keyboard.press(KEYS.down); await waitFor(() => page.evaluate(() => !!window.__pokespire.focus()), 1000); }
			for (let i = 0; i < 60 && !(await onIt()); i++) {
				const dir = await page.evaluate((s) => { const f = window.__pokespire.focus(), t = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getBoundingClientRect().width > 4); if (!f || !t) return null; const a = f.getBoundingClientRect(), b = t.getBoundingClientRect(); const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2); return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }, sel);
				if (!dir) return false;
				const was = await page.evaluate(() => { const r = window.__pokespire.focus().getBoundingClientRect(); return r.left + ',' + r.top; });
				await page.keyboard.press(KEYS[dir]); await sleep(60);
				const now = await page.evaluate(() => { const f = window.__pokespire.focus(); if (!f) return ''; const r = f.getBoundingClientRect(); return r.left + ',' + r.top; });
				if (now === was) { await page.keyboard.press(KEYS[dir === 'left' || dir === 'right' ? 'down' : 'right']); await sleep(60); }
			}
			if (!(await onIt())) return false;
			await page.keyboard.press(KEYS.confirm); await sleep(80);
			return true;
		};
		A(await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-choicebar') && !!document.querySelector('.ps-modal')), 3000), `[${name}] a bar says what is asked, and the picker opens by itself`);
		const bar = await page.evaluate(() => { const b = document.querySelector('.ps-choicewhat'), v = window.__pokespire.view().choice, L = window.__pokespire.legal(); return { text: b ? b.textContent : '', v, onlyPick: L.length > 0 && L.every((a) => a.t === 'pickCard') }; });
		A(/TM Calm Mind/.test(bar.text) && /Upgrade a card/.test(bar.text) && /3 to choose/.test(bar.text) && bar.v.left === 3 && bar.onlyPick, `[${name}] "TM Calm Mind: Upgrade a card (3 to choose)"; no other move is on offer`, bar);
		await shot('1_asked');
		for (let i = 0; i < 3; i++) {
			if (!(await page.evaluate(() => !!document.querySelector('.ps-modal')))) { A(await pick('.b-choice-open'), `[${name}] the bar's button opens the picker again`); await sleep(300); }
			if (!(await page.evaluate(() => !!document.querySelector('.ps-deckgrid')))) { const ok = await pick('.ps-modal .modal-box .ps-mlist .btn'); if (!ok) A(false, `[${name}] a Pokemon is chosen (${i + 1})`); await sleep(300); }
			const grid = await page.evaluate(() => [...document.querySelectorAll('.ps-deckgrid .b-choice')].map((b) => { const c = b.querySelector('.pc-card'); return { id: c.dataset.card, up: c.classList.contains('up') }; }));
			if (i === 0) { A(grid.length >= 1 && grid.every((g) => g.up), `[${name}] the cards on offer are Skills, each shown as it WILL be`, grid.slice(0, 3)); await shot('2_picker'); }
			const left = 3 - i;
			A(await pick('.ps-deckgrid .b-choice'), `[${name}] a card is chosen (${i + 1} of 3)`);
			A(await waitFor(() => page.evaluate((n) => { const v = window.__pokespire.view().choice; return n > 1 ? !!v && v.left === n - 1 : !v; }, left), 3000), `[${name}] ${left > 1 ? (left - 1) + ' more to choose' : 'nothing more is asked'}`);
			await sleep(350);
		}
		const after = await page.evaluate(() => { const X = window.__pokespire, R = X.run(); return { ups: R.team.flatMap((m) => m.deck).filter((id) => /\+$/.test(id)).length, bar: !!document.querySelector('.ps-choicebar'), modal: !!document.querySelector('.ps-modal'), phase: X.view().phase, legal: X.legal().map((a) => a.t), acts: X.record().acts.length }; });
		A(after.ups === before.ups + 3 && !after.bar && !after.modal && after.phase === 'map' && after.legal.includes('go') && after.acts === before.acts + 6, `[${name}] 3 Skills are upgraded, the bar is gone, the map is back, and 3 moves are recorded`, after);
		await shot('3_done');
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
