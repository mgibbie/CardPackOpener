// Pokespire, polish round 2, stage 7: THE END OF A RUN (Plans/POKESPIRE_POLISH2_PLAN.md; owner, 2026-12-17).
// The screen that says how a run ended also says how it went: the numbers (fights won, turns, cards played, the card played
// most, the hardest hit dealt and taken, how long it took), what beat you, each Pokemon's deck by a press, the key items and
// the road taken; and "New run" and "The same seed again" beside the replay link.
// The numbers are counted BESIDE the run, by playing its record again: nothing is kept in the run.
// The plan's test: a won run and a lost run played by the auto-player; every number against the record played again.
//
//   node overworld/tests/pokespire_runend_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { CARD } from '../../pokespire/js/combat.js';
import { chooseRunBetter } from '../../pokespire/js/autoplay.js';
import { runStats, timeWords } from '../../pokespire/js/runstats.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8739;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(40); } return false; }

// ================================================================= two runs by the auto-player (rules 29, so that they stay the same)
// and, as each is played, the numbers counted the plain way: by this test, not by the module.
function playRun(seed, x) {
	let R = Rec.startRun(seed, '', 29, 0), acts = Rec.head(29, 0), n = 0;
	const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	const own = { cards: 0, turns: 0, tally: new Map(), stops: 0, last: null };
	while (R.phase !== 'won' && R.phase !== 'lost' && n < 5000) {
		const a = chooseRunBetter(R, Run.legalRun, r);
		if (R.phase === 'combat' && a.t === 'fight' && a.a.t === 'play') { own.cards++; const u = R.combat.units.find((q) => q.uid === a.a.u), id = u.hand[a.a.h].id.replace(/\+$/, ''); if (!own.tally.has(id)) own.tally.set(id, 0); own.tally.set(id, own.tally.get(id) + 1); }
		if (R.phase === 'combat' && a.t === 'fight' && a.a.t === 'end') own.turns++;
		const p0 = R.pos ? R.act + ':' + R.pos.r + ':' + R.pos.c : '';
		acts += Rec.encode(R, a); R = Run.actRun(R, a); n++;
		if (R.pos && R.act + ':' + R.pos.r + ':' + R.pos.c !== p0) own.stops++;
	}
	return { seed, acts, R, own };
}
const WON = playRun('over4', 11), LOST = playRun('over3', 10);
A(WON.R.phase === 'won' && LOST.R.phase === 'lost', 'the auto-player wins one run and loses another', [WON.R.phase, LOST.R.phase]);
for (const [name, P] of [['won', WON], ['lost', LOST]]) {
	const before = P.acts, s = runStats(P.seed, '', P.acts), o = P.own;
	const top = [...o.tally].sort((a, b) => b[1] - a[1])[0];
	A(s && s.done && s.phase === P.R.phase && s.actions === Rec.count(P.acts) && P.acts === before, `[${name}] the record is played again to its end, and is left as it was`, s && [s.phase, s.actions]);
	A(s.cards === o.cards && s.turns === o.turns && s.fights === P.R.stats.fights && s.wins === P.R.stats.wins && s.road.length === o.stops, `[${name}] cards played (${o.cards}), turns (${o.turns}), fights (${P.R.stats.wins} of ${P.R.stats.fights}) and stops (${o.stops}) are what the play counted`, [s.cards, s.turns, s.fights, s.wins, s.road.length]);
	A(s.most && s.most.n === top[1] && o.tally.get(s.most.id) === top[1] && s.most.name === CARD.get(s.most.id).name, `[${name}] the card played most: ${s.most && s.most.name}, ${top[1]} times`, s.most);
	A(s.dealt && s.dealt.n > 0 && s.dealt.card && s.dealt.to && s.taken && s.taken.n > 0 && s.taken.by && s.taken.who, `[${name}] the hardest hit dealt (${s.dealt && s.dealt.n}, ${s.dealt && s.dealt.card}) and taken (${s.taken && s.taken.n}, by ${s.taken && s.taken.by})`, [s.dealt, s.taken]);
	A(s.team.length === P.R.team.length && s.team.every((m, i) => m.name === P.R.team[i].name && m.level === P.R.team[i].level && m.deck.join() === P.R.team[i].deck.join()) && s.relics.join() === P.R.relics.filter((r) => r.kind === 'key').map((r) => r.id).join(), `[${name}] the team, its decks and the key items are the run's`);
	A(name === 'won' ? s.beat === null : !!(s.beat && s.beat.fight && s.beat.turn > 0), `[${name}] ${name === 'won' ? 'nothing beat you' : 'what beat you: ' + JSON.stringify(s.beat)}`, s.beat);
	P.s = s;
}
A(JSON.stringify(Rec.replay(WON.seed, '', WON.acts).R) === JSON.stringify(WON.R), 'counting changed nothing: the record still plays to the same run');
A(runStats('bad seed!', '', WON.acts) === null && runStats(WON.seed, '', 'zz') === null && runStats(WON.seed, '', WON.acts.slice(0, 40) + 'zx').done === false, 'what is not a record has no numbers; a record that stops short says so');
A(timeWords(9000) === '9 s' && timeWords(260000) === '4 min 20 s' && timeWords(3900000) === '1 h 5 min', 'a time is said in words');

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
	for (const [name, P, how, vp, ms] of [['won, by keys', WON, 'key', { width: 1600, height: 900, deviceScaleFactor: 1 }, 260000], ['lost, by finger', LOST, 'touch', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 0]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ')));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		// (the run is kept on the device one action short of its end, taken up again, and its last action is played on the page)
		const s = P.s, won = P.R.phase === 'won';
		const ended = await page.evaluate(async (seed, acts, ms) => {
			try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('pokespire_words', '["Stitch","Hex","Temper","Shade","Sly"]'); } catch { /* ignore */ }
			const X = window.__pokespire, SV = await import('/pokespire/js/save.js'), Rec = await import('/pokespire/js/record.js');
			SV.saveRun({ seed, campaign: '', acts: acts.slice(0, -2), ...(ms ? { ms } : {}) });
			if (!X.resume()) return 'no resume';
			const a = Rec.decode(X.run(), acts.slice(-2)); if (!a) return 'no last action';
			const ms0 = X.recMs();
			X.act(a);
			return { phase: X.view().phase, ms0, ms1: X.recMs() };
		}, P.seed, P.acts, ms);
		A(ended.phase === P.R.phase, `[${name}] the run is taken up one action from its end and ends on the page`, ended);
		A(await waitFor(() => page.evaluate(() => !!document.querySelector('.b-went') && !window.__pokespire.outro() && !window.__pokespire.closing()), 15000), `[${name}] the end screen has "How it went"`);
		const onScreen = await page.evaluate(() => { const st = document.getElementById('stage').getBoundingClientRect(), b = document.querySelector('.b-went').getBoundingClientRect(), l = document.querySelector('.ps-wentline'); return { line: l ? l.textContent : '', inRow: !!document.querySelector('.ps-acts .b-went'), seen: b.width > 20 && b.left >= st.left - 1 && b.right <= st.right + 1 }; });
		A(onScreen.inRow && onScreen.seen && (won ? !onScreen.line : onScreen.line.includes(s.beat.by) && onScreen.line.includes('on turn ' + s.beat.turn)), `[${name}] it stands with the screen's buttons${won ? '' : '; and the screen says what beat you: "' + onScreen.line + '"'}`, onScreen);
		await page.evaluate(() => document.querySelector('.b-went').click());
		A(await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-modal.ps-wentall .ps-nums')), 3000), `[${name}] it opens how the run went`);
		await sleep(300);
		const went = await page.evaluate(() => { const q = (l) => { const e = document.querySelector('.ps-num[data-num="' + l + '"]'); return e ? { b: e.querySelector('b').textContent, em: (e.querySelector('em') || {}).textContent || '' } : null; }; const box = document.querySelector('.ps-modal.ps-wentall .modal-box').getBoundingClientRect(); return { won: q('Fights won'), turns: q('Turns'), cards: q('Cards played'), most: q('Played most'), dealt: q('Hardest hit dealt'), taken: q('Hardest hit taken'), time: q('Time'), beat: (document.querySelector('.ps-beat') || {}).textContent || '', roads: [...document.querySelectorAll('.ps-road1')].map((r) => r.querySelectorAll('.ps-nicon').length), keys: [...document.querySelectorAll('.ps-wentkeys .ps-relic')].map((e) => e.dataset.key), decks: [...document.querySelectorAll('.b-wentdeck')].map((b) => b.textContent), same: window.__pokespire.runStats(), btns: ['.b-newrun', '.b-sameseed', '.b-watch-replay', '.b-menu'].map((x) => !!document.querySelector(x)), inside: box.left >= -1 && box.right <= innerWidth + 1, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
		A(went.won && went.won.b === String(s.wins) && went.won.em === 'of ' + s.fights && went.turns.b === String(s.turns) && went.cards.b === String(s.cards), `[${name}] fights won ${s.wins} of ${s.fights}, ${s.turns} turns, ${s.cards} cards played`, went);
		A(went.most && went.most.b === s.most.name && went.most.em === s.most.n + ' times', `[${name}] played most: ${s.most.name}, ${s.most.n} times`, went.most);
		A(went.dealt && went.dealt.b === String(s.dealt.n) && went.dealt.em === s.dealt.card + ' on ' + s.dealt.to && went.taken && went.taken.b === String(s.taken.n) && went.taken.em.includes(s.taken.by) && went.taken.em.includes(s.taken.who), `[${name}] the hardest hit dealt and taken, with the card and the names`, [went.dealt, went.taken]);
		A(JSON.stringify(went.same) === JSON.stringify(s), `[${name}] every number is the one the record gives, played again here`);
		const maps = []; for (const st of s.road) maps[st.act] = (maps[st.act] || 0) + 1;
		A(went.roads.join() === maps.filter((x) => x).join() && went.roads.length >= 1, `[${name}] the road taken: ${went.roads.length} map(s), ${s.road.length} stops`, went.roads);
		A(went.keys.join() === s.relics.join() && went.decks.length === s.team.length && went.decks.every((t, i) => t === `${s.team[i].name} Lv ${s.team[i].level}: ${s.team[i].deck.length} cards`), `[${name}] the key items (${s.relics.length}) and a deck button for each Pokemon`, [went.keys, went.decks]);
		if (won) A(!went.beat, `[${name}] a run that was won has no "beaten by"`, went.beat);
		else A(went.beat.includes(s.beat.by) && (!s.beat.card || went.beat.includes(s.beat.card)) && went.beat.includes('on turn ' + s.beat.turn), `[${name}] what beat you: "${went.beat}"`, [went.beat, s.beat]);
		if (ms) A(went.time && went.time.b === timeWords(ended.ms1) && ended.ms1 >= ms && ended.ms0 === ms, `[${name}] how long it took: kept beside the record (${went.time && went.time.b})`, [went.time, ended]);
		else A(!went.time, `[${name}] a run with no time kept shows the numbers it has`, went.time);
		A(went.btns.every(Boolean), `[${name}] "New run" and "The same seed again" stand beside the replay link and the menu`, went.btns);
		A(went.inside && went.wide, `[${name}] and it all fits the screen's width`);
		if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `runend_${won ? 'won' : 'lost'}.png`), fullPage: true });
		// ---- a deck, by a press
		if (how === 'key') {
			const onIt = () => page.evaluate(() => { const f = window.__pokespire.focus(); return !!(f && f.matches('.b-wentdeck')); });
			await page.keyboard.press('ArrowDown'); await sleep(80);
			for (let i = 0; i < 40 && !(await onIt()); i++) { await page.keyboard.press(i % 9 === 8 ? 'ArrowRight' : 'ArrowUp'); await sleep(50); }
			A(await onIt(), `[${name}] a deck button is reached by the arrow keys`);
			await page.keyboard.press('KeyZ');
		} else { const p = await page.evaluate(() => { const e = document.querySelector('.b-wentdeck'); e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }); await page.touchscreen.tap(p.x, p.y); }
		await sleep(300);
		const deck = await page.evaluate(() => { const m = document.querySelector('.ps-modal.ps-wentmodal'); return m ? { title: m.querySelector('.ps-mtitle').textContent, cards: m.querySelectorAll('.pc-card').length } : null; });
		const which = deck ? s.team.find((m) => deck.title === m.name + '\'s deck') : null;
		A(deck && which && deck.cards === which.deck.length, `[${name}] it opens that Pokemon's deck: ${deck && deck.cards} cards`, deck);
		await page.keyboard.press('KeyX'); await sleep(200);
		await page.keyboard.press('KeyX'); await sleep(200);   // (the deck, then "How it went")
		A(!(await page.evaluate(() => !!document.querySelector('.ps-modal'))), `[${name}] X closes the deck and then the panel`);
		// ---- the same seed again
		await page.evaluate(() => document.querySelector('.b-sameseed').click());
		A(await waitFor(() => page.evaluate((seed) => { const X = window.__pokespire, R = X.run(); return !!R && R.phase !== 'won' && R.phase !== 'lost' && X.record().seed === seed && X.record().acts.length <= 8; }, P.seed), 5000), `[${name}] "The same seed again" starts a new run on that seed`);
		const again = await page.evaluate(async () => { const X = window.__pokespire, Rec = await import('/pokespire/js/record.js'); return { level: Rec.levelOf(X.record().acts), went: !!document.querySelector('.b-went') }; });
		A(again.level === 0 && !again.went, `[${name}] at the plain level, from its first screen`, again);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
