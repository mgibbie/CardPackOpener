// pokespire_foesteps_test.mjs — "Show the enemies' cards one at a time" (owner, 2026-12-16).
// The engine plays the whole enemies' turn as one step, and the page used to show every enemy's card together. Now:
//   - the engine can also say what the fight looked like after each enemy's own turn (actFrames), with the SAME result
//     as act(): no rule changes;
//   - a player's "End turn" is shown one enemy at a time: that enemy is lit, ITS card alone stands by it (polish 3: beside it, never over a Pokemon), what the card
//     did is drawn, then the next enemy; an enemy that cannot move gets a short beat;
//   - any press goes straight to your turn (and does nothing else); a card is never shown twice;
//   - a test's own step, and Still graphics, are drawn at once as before.
// On a desktop, a phone upright and a phone on its side.
//
//   node overworld/tests/pokespire_foesteps_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8706;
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
const fight = (page, type = 'elite') => page.evaluate(async (type) => {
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
	for (const u of R.combat.units) if (u.side === 'you') { u.maxHp = 900; u.hp = 900; }   // (sturdy: no enemies' turn ends this fight)
	P.refresh();
	await wait(300);
	return { team: R.team.length, phase: R.phase, foes: R.combat ? R.combat.units.filter((u) => u.side === 'foe').length : 0 };
}, type);
/** Your team whole again (so no enemies' turn ends the fight). */
const heal = (page) => page.evaluate(() => { const P = window.__pokespire; for (const u of P.run().combat.units) if (u.side === 'you' && !u.fainted) u.hp = u.maxHp; P.refresh(); });
/** What the engine says this "End turn" will be: its result, and each enemy's own turn. */
const foresee = (page) => page.evaluate(async () => {
	const C = await import('/pokespire/js/combat.js');
	const S0 = window.__pokespire.run().combat, keep = JSON.stringify(S0);
	const one = C.act(S0, { t: 'end' }), two = C.actFrames(S0, { t: 'end' }), again = C.act(S0, { t: 'end' });
	const hpOf = (S) => Object.fromEntries(S.units.filter((u) => u.side === 'you').map((u) => [u.uid, u.hp]));
	return {
		same: JSON.stringify(one) === JSON.stringify(two.S), after: JSON.stringify(again) === JSON.stringify(one), untouched: JSON.stringify(S0) === keep,
		result: JSON.stringify(one), phase: one.phase, round0: S0.round, round1: one.round,
		order: S0.units.filter((u) => u.side === 'foe' && !u.fainted && !u.gone).map((u) => u.uid),
		intents: Object.fromEntries(S0.units.filter((u) => u.side === 'foe' && u.intent).map((u) => [u.uid, u.intent.id])),
		frames: two.frames.map((f, i) => ({ by: f.by, id: f.id, played: f.played, last: !!f.last, tgt: f.tgt, phase: f.S.phase, round: f.S.round, hp: hpOf(f.S), acted: f.S.units.find((u) => u.uid === f.by).intent === null, waiting: two.frames.slice(i + 1).every((g) => { const u = f.S.units.find((x) => x.uid === g.by); return !u || u.fainted || !g.id || (u.intent && u.intent.id === g.id); }) })),
	};
});
/** What the page is showing right now. */
const look = (page) => page.evaluate(() => {
	const P = window.__pokespire, st = document.getElementById('stage');
	const acting = [...document.querySelectorAll('.ps-unit.acting')].map((e) => e.dataset.uid);
	const pops = [...document.querySelectorAll('.ps-foeplay')].map((e) => { const r = e.getBoundingClientRect(); return { by: e.dataset.by || (e.closest('.ps-unit') && e.closest('.ps-unit').dataset.uid),   // (polish 3: lifted onto the stage beside its enemy, it carries whose it is)
 in: r.left >= -2 && r.top >= -2 && r.right <= innerWidth + 2 && r.bottom <= innerHeight + 2, w: Math.round(r.width) }; });
	const hp = Object.fromEntries([...document.querySelectorAll('.ps-unit.side-you')].map((e) => [e.dataset.uid, (/(\d+)\s*\/\s*\d+/.exec(e.querySelector('.ps-plate').textContent) || [])[1] | 0]));
	return { stepping: P.stepping(), cls: st.classList.contains('ps-foeturn'), phase: st.dataset.phase, acting, pops, hp, n: P.foeSteps().length, plays: P.foePlays().length, round: P.run().combat ? P.run().combat.round : null, runPhase: P.run().phase,
		endBtn: [...document.querySelectorAll('#stage button')].filter((b) => /end turn/i.test(b.textContent) && !b.disabled).length, cards: document.querySelectorAll('.ps-hand .pc-card').length, lastplays: document.querySelectorAll('.b-lastplay').length, note: (document.querySelector('.ps-foeturnnote') || {}).textContent || '', tabs: document.querySelectorAll('.ps-handtab').length, word: (document.querySelector('.ps-outroword') || {}).textContent || '', outro: P.outro(), idle: document.querySelectorAll('.ps-float.idle').length };
});

try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['landscape', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `foesteps_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		const f0 = await fight(page);
		A(f0.phase === 'combat' && f0.foes >= 2, `[${name}] a fight against ${f0.foes} enemies`, f0);

		// ================================================= THE ENGINE: the same turn, and each enemy's part of it
		const fs0 = await foresee(page);
		A(fs0.same && fs0.after && fs0.untouched, `[${name}] actFrames ends the turn exactly as act does, and leaves nothing behind`, { same: fs0.same, after: fs0.after, untouched: fs0.untouched });
		A(fs0.phase === 'player' && fs0.frames.length === fs0.order.length && fs0.frames.every((f, i) => f.by === fs0.order[i]), `[${name}] one frame for each enemy, in the order they move`, { order: fs0.order, frames: fs0.frames.map((f) => f.by) });
		A(fs0.frames.every((f) => f.phase === 'enemy' && f.round === fs0.round0 && f.acted && f.waiting && f.id === fs0.intents[f.by]), `[${name}] each frame: that enemy has played what it intended, the ones after it still wait`, fs0.frames.map((f) => [f.by, f.id, f.acted, f.waiting]));
		A(fs0.frames.some((f) => f.played), `[${name}] (an enemy plays a card this turn)`);

		// ================================================= THE PAGE: one enemy at a time
		const before = await look(page);
		const t0 = Date.now();
		await page.evaluate(() => window.__pokespire.press({ t: 'fight', a: { t: 'end' } }));
		const seen = [];   // (one entry for each enemy's turn seen on the page)
		let together = 0, strays = 0, out = 0, pressable = 0, hpWrong = 0, unsaid = 0;
		while (Date.now() - t0 < 12000) {
			const s = await look(page);
			if (!s.stepping) break;
			if (s.acting.length !== 1 || !s.cls) strays++;
			if (s.pops.length > 1) together++;
			if (s.pops.some((p) => p.by !== s.acting[0])) strays++;
			if (s.pops.some((p) => !p.in)) out++;
			if (s.endBtn || s.cards) pressable++;
			if (!/Enemies' turn/.test(s.note) || !/skip/.test(s.note) || /No cards in hand/.test(s.hand || '') || s.tabs) unsaid++;
			const k = s.n - before.n - 1, fr = fs0.frames[k];
			if (fr && Object.entries(fr.hp).some(([uid, hp]) => s.hp[uid] != null && s.hp[uid] !== hp)) hpWrong++;
			if (!seen.length || seen[seen.length - 1].by !== s.acting[0]) { seen.push({ by: s.acting[0], pop: s.pops.length, idle: s.idle }); if (seen.length === 1) await shot('1_first'); if (seen.length === 2) await shot('2_second'); }
			else { const last = seen[seen.length - 1]; last.pop = Math.max(last.pop, s.pops.length); last.idle = Math.max(last.idle, s.idle); }
			await sleep(60);
		}
		const took = Date.now() - t0;
		A(seen.length === fs0.frames.length && seen.every((x, i) => x.by === fs0.frames[i].by), `[${name}] the page shows each enemy's turn in order, one after another`, { seen: seen.map((x) => x.by), want: fs0.frames.map((f) => f.by) });
		A(together === 0 && strays === 0, `[${name}] never two cards up together; the card is the lit enemy's own`, { together, strays });
		A(seen.every((x, i) => (fs0.frames[i].played ? x.pop === 1 && !x.idle : x.pop === 0 && x.idle === 1)), `[${name}] an enemy that plays shows its card; one that cannot move says so`, seen);
		A(out === 0, `[${name}] the card shown is whole on the screen`, out);
		A(pressable === 0, `[${name}] nothing of yours can be played while the enemies move`, pressable);
		A(unsaid === 0, `[${name}] where your hand was, it says it is the enemies' turn and that a press skips it (no "nothing to play" tabs)`, unsaid);
		A(hpWrong === 0, `[${name}] your HP falls as each enemy's card lands, not all at once`, hpWrong);
		const stepMs = await page.evaluate(() => window.__pokespire.stepMs);
		const least = fs0.frames.slice(0, -1).reduce((n, f) => n + (f.played ? stepMs.played : stepMs.idle), 0);
		A(took >= least - 200, `[${name}] each enemy has its moment (${took}ms for ${fs0.frames.length} enemies)`, { took, least });
		const after = await look(page);
		await shot('3_yourturn');
		A(!after.stepping && !after.cls && after.acting.length === 0 && after.phase === 'combat' && after.round === fs0.round1 && after.endBtn >= 1 && !after.note && after.tabs >= 2, `[${name}] then it is your turn again`, after);
		A(after.pops.length === 0 && after.plays - before.plays === fs0.frames.filter((f) => f.played).length, `[${name}] no card is shown a second time when your turn begins`, { pops: after.pops.length, plays: after.plays - before.plays });
		A(after.lastplays >= Math.min(1, fs0.frames.filter((f) => f.played).length), `[${name}] what each played stays written on its plate`, after.lastplays);
		A((await page.evaluate(() => JSON.stringify(window.__pokespire.run().combat))) === fs0.result, `[${name}] the fight itself is exactly what the engine's one step made it`);

		// ================================================= ANY PRESS GOES TO YOUR TURN (and does nothing else)
		await heal(page);
		const fs1 = await foresee(page);
		await page.evaluate(() => window.__pokespire.press({ t: 'fight', a: { t: 'end' } }));
		const mid = await look(page);
		await page.mouse.click(Math.round(vp.width / 2), Math.round(vp.height / 2));
		const skipped = await look(page);
		A(mid.stepping && !skipped.stepping && !skipped.cls && skipped.round === fs1.round1 && skipped.phase === 'combat', `[${name}] a press during the enemies' turn goes straight to your turn`, { mid: mid.stepping, skipped });
		A((await page.evaluate(() => JSON.stringify(window.__pokespire.run().combat))) === fs1.result, `[${name}] ...and plays nothing`);
		if (name === 'desktop') {
			await heal(page);
			const fs2 = await foresee(page);
			await page.evaluate(() => window.__pokespire.press({ t: 'fight', a: { t: 'end' } }));
			await page.keyboard.press('e');
			await sleep(150);
			const k = await look(page);
			A(!k.stepping && k.round === fs2.round1 && (await page.evaluate(() => JSON.stringify(window.__pokespire.run().combat))) === fs2.result, `[${name}] a key does the same: your turn, and the key is not also a move`, k);

			// ---- a test's own step is drawn at once
			await heal(page);
			const n0 = (await look(page)).n;
			await page.evaluate(() => window.__pokespire.act({ t: 'fight', a: { t: 'end' } }));
			const inst = await look(page);
			A(!inst.stepping && inst.n === n0 && inst.endBtn >= 1, `[${name}] a test's own step (__pokespire.act) is drawn at once`, inst);

			// ---- Still graphics: no sequence
			await page.evaluate(() => window.__pokespire.setQuality('still'));
			await sleep(200);
			await heal(page);
			await page.evaluate(() => window.__pokespire.press({ t: 'fight', a: { t: 'end' } }));
			const still = await look(page);
			A(!still.stepping && still.n === n0 && still.endBtn >= 1, `[${name}] on Still graphics the enemies' turn is drawn at once`, still);
			await page.evaluate(() => window.__pokespire.setQuality('full'));
		}
		// ================================================= THE CARD THAT ENDS THE FIGHT IS SHOWN TOO
		await fight(page);
		// A move like Dig lands at the start of a later turn, before that enemy plays its card, so a fight it ends has no last card: it
		// failed this check by chance (2027-01-02). So one always waits here, and the setup below must take it away.
		await page.evaluate(() => { const U = window.__pokespire.run().combat.units, you = U.filter((u) => u.side === 'you' && !u.fainted).map((u) => u.uid); for (const u of U) if (u.side === 'foe' && !u.fainted) u.delayed = [{ due: (u.turns || 0) + 1, id: 'dig', fx: [{ op: 'dmg', n: 99 }], tgt: you }]; });
		let fl = null;
		for (let g = 0; g < 30; g++) {
			await page.evaluate(() => { const P = window.__pokespire; for (const u of P.run().combat.units) { if (u.fainted) continue; if (u.side === 'you') { u.hp = 1; u.block = 0; u.c = {}; } else { u.hp = u.maxHp; u.delayed = []; delete u.c.sleep; delete u.c.freeze; delete u.c.flinch; delete u.c.confusion; } } const F = P.run().combat.field; F.weather = null; P.refresh(); });   // (only an enemy's card may end it: nothing the Pokemon carries, no weather, no move still to land)
			fl = await foresee(page);
			if (fl.phase !== 'player') break;
			await page.evaluate(() => window.__pokespire.act({ t: 'fight', a: { t: 'end' } }));
		}
		const lastFrame = fl.frames[fl.frames.length - 1];
		A(fl.phase === 'lost' && lastFrame && lastFrame.last && lastFrame.played && lastFrame.phase === 'lost', `[${name}] the engine gives the card that ends the fight as the last frame`, { phase: fl.phase, frames: fl.frames.map((x) => [x.by, x.id, x.last]), log: await page.evaluate(() => (window.__pokespire.run().combat || { log: [] }).log.slice(-6)) });
		await page.evaluate(() => window.__pokespire.press({ t: 'fight', a: { t: 'end' } }));
		let killer = null, early = 0;
		const t1 = Date.now();
		while (Date.now() - t1 < 12000) {
			const s2 = await look(page);
			if (!s2.stepping) break;
			if (s2.word) early++;
			killer = { by: s2.acting[0], pops: s2.pops, n: s2.n };
			await sleep(60);
		}
		await shot('4_lastblow');
		A(killer && killer.by === lastFrame.by && killer.pops.length === 1 && killer.pops[0].by === lastFrame.by && killer.pops[0].in, `[${name}] the enemy that ends the fight is lit and its card stands by it`, { killer, want: lastFrame.by });
		const end = await look(page);
		A(early === 0 && end.outro && /fainted/.test(end.word) && end.phase === 'combat' && end.runPhase === 'lost', `[${name}] and only then does the fight say your team fainted`, { early, word: end.word, outro: end.outro, phase: end.phase, run: end.runPhase });
		A(await waitFor(() => page.evaluate(() => document.getElementById('stage').dataset.phase === 'lost'), 4000), `[${name}] then the end of the run`);
		// ================================================= THE RUN LEFT WHILE THE ENEMIES STILL MOVE
		// (REGRESSION, main's gate 49911107462: the steps went on after the run was gone, drew a fight over the menu and
		//  threw "Cannot read properties of null (reading 'phase')".)
		if (name === 'desktop') {
			await fight(page);
			await page.evaluate(() => window.__pokespire.press({ t: 'fight', a: { t: 'end' } }));
			const was = await page.evaluate(() => window.__pokespire.stepping());
			await page.evaluate(() => window.__pokespire.menu());
			await sleep(4500);
			const left = await page.evaluate(() => ({ stepping: window.__pokespire.stepping(), phase: document.getElementById('stage').dataset.phase, units: document.querySelectorAll('.ps-unit').length, cls: document.getElementById('stage').classList.contains('ps-foeturn'), run: !!window.__pokespire.run() }));
			A(was && !left.stepping && !left.run && left.units === 0 && !left.cls && errors.length === 0, `[${name}] the run left for the menu while the enemies still move: they stop, the menu stays, and nothing throws`, [was, left, errors.slice(0, 2)]);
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
