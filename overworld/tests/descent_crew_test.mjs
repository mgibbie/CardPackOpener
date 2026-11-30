// descent_crew_test.mjs — Descent stage 7, part 2: the playable characters and the crypt. Node, then a real browser.
//   crypt     a run told who lies in its crypt has one, on one of the Rootworks' levels 1, 2 or 4, behind a door, on a
//             floor with room to stand (300 runs); a run told no one has none; nor has a run on older rules
//   open      Door at the crypt opens it once; an adventurer steps out and follows like a companion
//   rescue    reach the exit with them (carried, or near either way down) and the run has rescued them; left behind,
//             it has not; after a rescue no further crypt appears
//   fair      the four play identically: the same inputs give the same run, tick for tick, whoever plays
//   saves     a save keeps who plays, who is sealed and who was rescued; a save from before loads with no one
//   replay    from rules 6 a replay says who played and who lay in the crypt; an older one is read as before
//   page      at camp, "Playing" lists the four (three sealed at first); a rescue unlocks one and pays 5 stars, once;
//             the choice is kept, the next run is played as them, and its crypt holds the next one
//   node overworld/tests/descent_crew_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';
import { E, MV, TL, TH, LQ, M, SUB, TS, J, run, checker } from './descent_lib.mjs';
import { hashJSON, Tape } from '../../site/plat/tape.js';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../');
const imp = (p) => import(pathToFileURL(path.resolve(ROOT, p)).href);
const CW = await imp('descent/js/crew.js'), RP = await imp('descent/js/replay.js'), CP = await imp('descent/js/camp.js');
const A = checker();
const quiet = (s) => { s.things = s.things.filter((t) => t.k === 'crypt' || CW.heroOf(t)); s.traps = []; s.drops = LQ.noDrops(); };
const at = (s, c) => { const hold = s.p.hold; Object.assign(s.p, MV.makePlayer(c.x, c.y), { mode: 'ground', hp: 4, hold }); s.p.fy = s.p.y + M.H; run(s, ''); };
const through = (s, c) => { at(s, c); run(s, 'door'); run(s, '', 2); };
/** A run with someone in its crypt, brought to the crypt's level. */
const toCrypt = (seed, who = 2, rev) => { const s = E.newRun(seed, rev === undefined ? E.RULES_REV : rev, { char: 0, crypt: who }); const L = CW.cryptLevel(seed); while (s.level < L) { quiet(s); through(s, s.lvl.exit); } return s; };
const cryptOf = (s) => s.things.find((t) => t.k === 'crypt');
const standAt = (s, th) => { s.layer = th.layer; s.p.x = th.x; s.p.y = th.y + TH.KINDS[th.k].h * SUB - M.H; s.p.fy = s.p.y + M.H; s.p.mode = 'ground'; s.p.vx = 0; s.p.vy = 0; run(s, ''); };

// ---------- the crypt
{
	const levels = {}; let none = 0, bad = 0, wrongPlace = 0;
	for (let seed = 1; seed <= 300; seed++) {
		const L = CW.cryptLevel(seed); levels[L] = (levels[L] || 0) + 1;
		const s = toCrypt(seed), c = cryptOf(s);
		if (!c) { none++; continue; }
		const tx = Math.floor((c.x + 7 * SUB) / TS), ty = Math.floor((c.y + 18 * SUB - 1) / TS), g = s.grids[1];
		if (c.layer !== 1 || g.get(tx, ty) !== TL.EMPTY || g.get(tx, ty - 1) !== TL.EMPTY || !(TL.isSolid(g.get(tx, ty + 1)) || TL.isLedge(g, tx, ty + 1))) bad++;
		if (s.level !== L || s.lvl.area !== 'roots' || !s.lvl.doors.some((d) => Math.abs(d.y - ty) <= 3 && Math.abs(d.x - tx) <= 8 && !(d.x === tx && d.y === ty))) wrongPlace++;
	}
	A(Object.keys(levels).sort().join() === '1,2,4' && Object.values(levels).every((n) => n > 60), 'crypt: it is on level 1, 2 or 4 of the Rootworks (never the idol\'s level), by the seed', J(levels));
	A(none === 0 && bad === 0 && wrongPlace === 0, 'crypt: 300 runs: it stands behind a door, on a floor with room to stand, near the door, never in the doorway', J({ none, bad, wrongPlace }));
	let plain = 0, old = 0;
	for (let seed = 1; seed <= 40; seed++) {
		const s = E.newRun(seed), L = CW.cryptLevel(seed); while (s.level < L) { quiet(s); through(s, s.lvl.exit); } if (cryptOf(s)) plain++;
		if (cryptOf(toCrypt(seed, 2, 5))) old++;
	}
	A(plain === 0 && old === 0 && E.newRun(3, 5, { char: 2, crypt: 1 }).char === 0, 'crypt: a run told no one is sealed has none; a run on the rules before has none, and no character');
	const c = E.newRun(3, E.RULES_REV, { char: 9, crypt: 7 });
	A(c.char === 0 && c.crypt === 0 && E.newRun(3, E.RULES_REV, { char: 3, crypt: 3 }).char === 3, 'crypt: who plays and who is sealed are 0-3; anything else is no one');
}

// ---------- open, follow, rescue
let SEED = 0; for (let seed = 1; seed < 50 && !SEED; seed++) if (cryptOf(toCrypt(seed))) SEED = seed;
{
	const s = toCrypt(SEED, 2); quiet(s);
	const c = cryptOf(s);
	standAt(s, c);
	const ask = E.doorAt(s);
	run(s, 'door'); run(s, '', 3);
	const hero = s.things.find((t) => t.k === 'pal');
	A(ask && ask.kind === 'crypt' && c.var === 1 && hero && hero.var === 4 && CW.heroOf(hero) === 2 && hero.layer === 1, 'open: Door at the crypt opens it, and the adventurer inside steps out', J([ask && ask.kind, c.var, hero && hero.var]));
	const again = E.doorAt(s); run(s, 'door'); run(s, '', 3);
	A((!again || again.kind !== 'crypt') && s.things.filter((t) => t.k === 'pal').length === 1, 'open: an open crypt is only stone: it opens once');
	// they follow: walk away along the floor, and they come
	const x0 = hero.x; s.p.x += 4 * TS * (s.grids[1].get(Math.floor(s.p.x / TS) + 4, Math.floor(s.p.y / TS)) === TL.EMPTY ? 1 : -1); run(s, '', 60);
	A(hero.x !== x0, 'open: they follow you like a companion', J([x0, hero.x]));
	// carried to the exit
	s.layer = 0; hero.layer = 0; s.p.hold = hero.id; hero.held = 1;
	const lvl = s.level; through(s, s.lvl.exit);
	A(s.level === lvl + 1 && s.rescued === 2 && s.p.hp === 5 && !s.things.some((t) => CW.heroOf(t)), 'rescue: carried through the exit, they are rescued (and, like any companion, a heart)', J([s.level, s.rescued, s.p.hp]));
	let later = 0; while (s.level < 5) { quiet(s); if (cryptOf(s)) later++; through(s, s.lvl.exit); }
	A(later === 0, 'rescue: after it, no crypt appears again that run');
}
{
	// near the exit counts; left behind does not
	const near = toCrypt(SEED, 3); quiet(near); const c = cryptOf(near); standAt(near, c); run(near, 'door'); run(near, '', 3);
	const h = near.things.find((t) => t.k === 'pal'); h.layer = 0; h.st = 2; h.x = near.lvl.exit.x * TS; h.y = near.lvl.exit.y * TS + TS - 9 * SUB;
	near.layer = 0; through(near, near.lvl.exit);
	const left = toCrypt(SEED, 3); quiet(left); standAt(left, cryptOf(left)); run(left, 'door'); run(left, '', 3);
	left.things.find((t) => t.k === 'pal').st = 2; left.layer = 0; through(left, left.lvl.exit);
	A(near.rescued === 3 && left.rescued === 0, 'rescue: standing by the exit counts; left behind the door, they are not rescued', J([near.rescued, left.rescued]));
	// the Rootworks' last level has two ways down: by rules 6 either counts
	let two = null; for (let seed = 1; seed < 400 && !two; seed++) if (CW.cryptLevel(seed) === 4) { const s = toCrypt(seed, 1); if (cryptOf(s) && s.lvl.exit2) two = s; }
	quiet(two); standAt(two, cryptOf(two)); run(two, 'door'); run(two, '', 3);
	const h2 = two.things.find((t) => t.k === 'pal'); h2.layer = 0; h2.st = 2; h2.x = two.lvl.exit2.x * TS; h2.y = two.lvl.exit2.y * TS + TS - 9 * SUB;
	two.layer = 0; through(two, two.lvl.exit2);
	A(two.rescued === 1 && two.branch === 'forge', 'rescue: by the second way down counts too', J([two.rescued, two.branch]));
}

// ---------- fair: whoever plays, the run is the same
{
	const play = (char) => { const s = E.newRun(909, E.RULES_REV, { char, crypt: 1 }); let x = 7, m = 0; for (let t = 0; t < 2500; t++) { x = (x * 1103515245 + 12345) >>> 0; if (x % 9 === 0) m = (x >>> 8) & 1023; E.step(s, m); } const j = E.snapshot(s); const who = j.char; delete j.char; return { h: hashJSON(j), who }; };
	const r = [0, 1, 2, 3].map(play);
	A(r.every((v, i) => v.who === i && v.h === r[0].h), 'fair: the four play identically: 2,500 ticks of the same inputs give the same run, whoever plays', J(r.map((v) => v.h)));
}

// ---------- saves and replays
{
	const s = toCrypt(SEED, 2); s.char = 3; s.rescued = 2;
	const j = JSON.parse(J(E.snapshot(s))), back = E.restore(j);
	const old = JSON.parse(J(j)); delete old.char; delete old.crypt; delete old.rescued; const o = E.restore(old);
	A(back.char === 3 && back.crypt === 2 && back.rescued === 2 && hashJSON(E.snapshot(back)) === hashJSON(j) && o.char === 0 && o.crypt === 0 && o.rescued === 0, 'saves: a save keeps who plays, who is sealed and who was rescued; one from before loads with no one');
	const tape = new Tape(); for (let i = 0; i < 40; i++) tape.push(i % 3);
	const now = RP.unpack(RP.pack(77, tape, E.RULES_REV, { char: 3, crypt: 2 })), plain = RP.unpack(RP.pack(77, tape)), then = RP.unpack(RP.pack(77, tape, 5, { char: 3, crypt: 2 }));
	A(now.char === 3 && now.crypt === 2 && now.rev === E.RULES_REV && now.tape.length === 40 && plain.char === 0 && plain.crypt === 0 && then.rev === 5 && then.char === 0 && then.crypt === 0 && then.tape.length === 40 && RP.pack(77, tape, 5).length < RP.pack(77, tape).length, 'replay: from rules 6 a replay says who played and who lay in the crypt; an older replay is read as before', J([now.char, now.crypt, then.rev]));
	// a replay of a run with a crypt plays back to the same state
	const live = E.newRun(SEED, E.RULES_REV, { char: 1, crypt: 2 }), t2 = new Tape(); let x = 3, m = 0;
	for (let t = 0; t < 900; t++) { x = (x * 1103515245 + 12345) >>> 0; if (x % 7 === 0) m = (x >>> 8) & 1023; t2.push(m); E.step(live, m); }
	const rec = RP.unpack(RP.pack(SEED, t2, live.rev, { char: live.char, crypt: live.crypt })), again = E.newRun(rec.seed, rec.rev, rec);
	for (let t = 0; t < rec.tape.length; t++) E.step(again, rec.tape.at(t));
	A(hashJSON(E.snapshot(again)) === hashJSON(E.snapshot(live)), 'replay: played back from its text, the run ends on the same state');
	// the camp's save
	const mem = { m: {}, get(k) { return k in this.m ? this.m[k] : null; }, set(k, v) { this.m[k] = v; return true; } };
	mem.m[CP.CAMP_KEY] = J({ v: 1, seen: {}, chars: [2, 2, 9, 'x', 0], char: 3 });
	const c = CP.loadCamp(mem).camp, d = CP.blankCamp();
	A(J(c.chars) === '[0,2]' && c.char === 0 && J(d.chars) === '[0]' && d.char === 0, 'camp: the Delver is always at camp; the save keeps who else is, and a choice of someone who is not there falls back to the Delver', J([c.chars, c.char]));
}

// ---------- the page
const PORT = 9598;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
try {
	const ctx = await browser.createBrowserContext();
	const open = async (url) => {
		const page = await ctx.newPage(); await page.setViewport({ width: 1280, height: 800 });
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		await page.evaluateOnNewDocument(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ } });
		await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
		await page.waitForFunction(() => window.__descent, { timeout: 20000 });
		return { page, errors, D: (fn, ...a) => page.evaluate(fn, ...a), frames: (n = 3) => page.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n) };
	};
	const list = () => ({ shown: !document.getElementById('ds-list').hidden, rows: [...document.querySelectorAll('#ds-list-rows button')].map((b) => b.textContent), focus: (document.querySelector('#ds-list .ds-focus') || {}).textContent, btn: document.getElementById('ds-char-btn').textContent, btnShown: !document.getElementById('ds-char-btn').hidden });

	const t = await open('/descent/'); await t.frames(3);
	{ const ids = await t.D(() => [...document.querySelectorAll('#ds-pause-main button:not([hidden])')].map((b) => b.id)); for (let i = 0; i < ids.indexOf('ds-char-btn'); i++) await t.page.keyboard.press('ArrowDown'); }
	await t.page.keyboard.press('KeyZ'); await t.frames(2);
	const first = await t.D(list);
	await t.page.keyboard.press('ArrowDown'); await t.page.keyboard.press('KeyZ'); await t.frames(2);   // a sealed one: nothing happens
	const stillOpen = await t.D(list), char0 = await t.D(() => window.__descent.camp().char);
	if (SHOTS) await t.page.screenshot({ path: path.join(SHOTS, 'crew.png') });
	await t.page.keyboard.press('KeyX'); await t.frames(2);
	A(first.btnShown && first.btn === 'Playing: The Delver' && first.shown && first.rows.length === 4 && /The Delver · playing/.test(first.rows[0]) && first.rows.slice(1).every((r) => /^\?\?\? · sealed/.test(r)) && /Delver/.test(first.focus) && stillOpen.shown && char0 === 0, 'page: at camp, Playing lists the four: the Delver, and three sealed away; a sealed one can not be picked', J([first, char0]));
	// a run: its crypt holds the first one not at camp; rescue them, die
	await t.D(() => document.getElementById('ds-new').click()); await t.frames(3);
	const run1 = await t.D(async () => { const d = window.__descent, s = d.state(), HM = await import('/descent/js/harm.js'); d.pause(); const who = { char: s.char, crypt: s.crypt, btn: !document.getElementById('ds-char-btn').hidden }; const w0 = d.wallet(); s.rescued = s.crypt; s.p.gold = 0; const base = d.E.stars(s); HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true }); d.resume(); await new Promise((r) => setTimeout(r, 300)); return { who, paid: d.wallet() - w0, base, chars: d.camp().chars, freed: document.getElementById('ds-end-freed').textContent, freedShown: !document.getElementById('ds-end-freed').hidden, replay: d.lastReplay() }; });
	A(run1.who.char === 0 && run1.who.crypt === 1 && !run1.who.btn && run1.paid === run1.base + 5 && J(run1.chars) === '[0,1]' && run1.freedShown && /The Lamplighter waits at camp/.test(run1.freed), 'page: a run that brought the Lamplighter to an exit unlocks them and pays 5 stars more; the end panel says so', J(run1));
	// back to camp, pick them by keyboard, play as them
	await t.D(() => document.getElementById('ds-end-camp').click()); await t.frames(2);
	{ const ids = await t.D(() => [...document.querySelectorAll('#ds-pause-main button:not([hidden])')].map((b) => b.id)); for (let i = 0; i < ids.indexOf('ds-char-btn'); i++) await t.page.keyboard.press('ArrowDown'); }
	await t.page.keyboard.press('KeyZ'); await t.frames(2);
	await t.page.keyboard.press('ArrowDown'); await t.page.keyboard.press('KeyZ'); await t.frames(2);
	const picked = await t.D(list), saved = await t.D(() => JSON.parse(localStorage.getItem('magepunk_descent_camp_v1')));
	A(!picked.shown && picked.btn === 'Playing: The Lamplighter' && saved.char === 1 && J(saved.chars) === '[0,1]', 'page: now they can be picked (by keyboard), and the choice is saved', J([picked.btn, saved.char, saved.chars]));
	await t.D(() => document.getElementById('ds-new').click()); await t.frames(3);
	const run2 = await t.D(async () => { const d = window.__descent, s = d.state(), HM = await import('/descent/js/harm.js'), RP = await import('/descent/js/replay.js'); d.pause(); d.tick(30, 'right'); const who = { char: s.char, crypt: s.crypt }; const w0 = d.wallet(); s.rescued = 1; s.p.gold = 0; const base = d.E.stars(s); HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true }); d.resume(); await new Promise((r) => setTimeout(r, 300)); const rec = RP.openReplay(d.lastReplay()); return { who, paid: d.wallet() - w0, base, chars: d.camp().chars, freedShown: !document.getElementById('ds-end-freed').hidden, rec: rec && { char: rec.char, crypt: rec.crypt, rev: rec.rev } }; });
	A(run2.who.char === 1 && run2.who.crypt === 2 && run2.paid === run2.base && J(run2.chars) === '[0,1]' && !run2.freedShown && run2.rec && run2.rec.char === 1 && run2.rec.crypt === 2, 'page: the next run is played as them, its crypt holds the next one, its replay remembers both, and someone already at camp pays nothing more', J(run2));
	// a reload keeps it
	const t2 = await open('/descent/'); await t2.frames(3);
	const kept = await t2.D(list);
	A(kept.btn === 'Playing: The Lamplighter' && t.errors.length === 0 && t2.errors.length === 0, 'page: after a reload the choice is as it was; no errors', J([kept.btn, t.errors.slice(0, 2), t2.errors.slice(0, 2)]));
	await ctx.close();
} catch (e) { A(false, 'threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
A.done();
