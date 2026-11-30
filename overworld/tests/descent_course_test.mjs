// descent_course_test.mjs — Descent stage 7, part 5: the training course. Node, then a real browser.
//   level     the course is one hand-made level; by the careful model of the controller (gen.js reach) everything up
//             to the wall is reachable without tools, the wall is not passable, and with the wall bombed and a rope
//             thrown the way out is reachable
//   tools     a bomb set at the wall opens it; a rope thrown at the ledge hangs to its top; there are 99 of each
//   safe      nothing comes after 3 minutes; it pays no stars; the way out ends it; spikes still kill (and the page
//             starts the course again)
//   hints     each stretch of the course has its own line
//   page      Training course at camp starts it: nothing is saved, published, paid or kept; a line says what to do;
//             dying starts it again; the way out leads back to camp, with the camp's tallies untouched
//   node overworld/tests/descent_course_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';
import { E, MV, TL, HM, G, M, H, SUB, TS, J, run, checker } from './descent_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../');
const CO = await import(pathToFileURL(path.resolve(ROOT, 'descent/js/course.js')).href);
const A = checker();
const put = (s, tx, ty) => { const { bombs, ropes } = s.p; Object.assign(s.p, MV.makePlayer(tx, ty), { mode: 'ground', bombs, ropes }); s.p.fy = s.p.y + M.H; run(s, ''); };
const FEET = CO.COURSE.FEET;

// ---------- the level
{
	const lv = CO.makeCourse(), g = lv.front;
	const r = G.reach(g, lv.entrance.x, lv.entrance.y);
	const want = [[11, 7, 'the step'], [19, 6, 'the wall (by its ledge)'], [27, 9, 'the low gap'], [38, 9, 'past the spikes'], [44, 4, 'the boards'], [53, 9, 'the pot'], [59, 9, 'the foot of the wall']];
	const missing = want.filter(([x, y]) => !r.on(x, y)).map((w) => w[2]);
	A(TL.isSolid(g.get(lv.entrance.x, FEET + 1)) && g.get(lv.entrance.x, FEET) === TL.EMPTY && missing.length === 0 && !r.on(61, 9) && !r.on(lv.exit.x, lv.exit.y), 'level: everything up to the wall can be reached with bare hands; the wall can not be passed', J(missing));
	g.set(60, 9, TL.EMPTY); g.set(60, 8, TL.EMPTY);
	const r2 = G.reach(g, lv.entrance.x, lv.entrance.y);
	A(r2.on(61, 9) && r2.on(69, 9) && !r2.on(71, 3) && !r2.on(lv.exit.x, lv.exit.y), 'level: with the wall bombed the ledge is next, and it is too high to climb');
	for (let y = 2; y <= 8; y++) g.set(69, y, TL.ROPE);
	const r3 = G.reach(g, lv.entrance.x, lv.entrance.y);
	A(r3.on(71, 3) && r3.on(79, 9) && r3.on(86, 9) && r3.on(lv.exit.x, lv.exit.y) && lv.doors.length === 1 && lv.back.get(88, 9) === TL.EMPTY, 'level: with a rope up the ledge, the rat, the door and the way out are reachable');
}

// ---------- the tools, and the rules of the course
{
	const s = E.newCourse();
	A(s.train === 1 && s.p.bombs === 99 && s.p.ropes === 99 && s.p.hp === 4 && E.place(s) === 'The training course' && s.things.some((t) => t.k === 'rat') && s.things.some((t) => t.k === 'chest' && t.layer === 1), 'course: it starts with 4 hearts and 99 bombs and ropes, a rat to stomp and a chest behind the door', J([s.p.bombs, E.place(s)]));
	put(s, 59, FEET); s.p.face = 1; run(s, 'down'); run(s, 'down bomb'); run(s, 'down');
	const lit = s.things.some((t) => t.k === 'bomb');
	put(s, 52, FEET); run(s, '', 200);
	A(lit && s.p.bombs === 98 && s.grids[0].get(60, 9) === TL.EMPTY && s.p.hp === 4, 'tools: a bomb set at the foot of the wall opens it', J([lit, s.p.bombs, s.grids[0].get(60, 9), s.grids[0].get(60, 8)]));
	put(s, 69, FEET); run(s, 'rope'); run(s, '', 3);
	const col = []; for (let y = 2; y <= 8; y++) col.push(s.grids[0].get(69, y));
	A(col.every((v) => v === TL.ROPE) && s.p.ropes === 98, 'tools: a rope thrown beside the ledge hangs from above its top to the floor', J(col));
	// climb it and step across
	run(s, 'up jump', 6); run(s, 'up', 150); const high = Math.floor((s.p.y + M.H - 1) / TS);
	run(s, 'right jump', 4); run(s, 'right', 10); run(s, '', 40);
	const tx = Math.floor((s.p.x + M.W / 2) / TS), ty = Math.floor((s.p.y + M.H - 1) / TS);
	A(high <= 3 && tx >= 70 && tx <= 73 && ty === 3, 'tools: climbed, a jump across lands on the ledge', J([high, tx, ty, s.p.mode]));
	// safe: no Hollowing
	const q = E.newCourse(); q.t = H.HOLLOW + 50; run(q, '', 5);
	const real = E.newRun(9); real.t = H.HOLLOW + 50; run(real, '', 5);
	A(!q.shade && !!real.shade, 'safe: nothing comes for you on the course after 3 minutes (in a run it does)');
	// the way out
	const w = E.newCourse(); w.p.gold = 9000; put(w, w.lvl.exit.x, FEET); w.p.gold = 9000; run(w, 'door'); run(w, '', 2);
	A(w.phase === 'won' && w.level === 1 && E.stars(w) === 0 && E.starsBanked(w) === 0, 'safe: the way out ends the course, and it pays no stars whatever was picked up', J([w.phase, E.stars(w)]));
	const d = E.newCourse(); HM.hurtPlayer(d, 99, HM.SRC.spikes, { kill: true });
	A(d.phase === 'dead' && E.stars(d) === 0, 'safe: you can still die on it (the page starts it again)');
	const j = JSON.parse(J(E.snapshot(s))), old = JSON.parse(J(j)); delete old.train;
	A(E.restore(j).train === 1 && E.restore(old).train === 0, 'saves: the state says it is the course; a save from before is a run');
	const lines = new Set(); for (let x = 0; x < CO.COURSE.W; x++) lines.add(CO.hintAt(x));
	A(lines.size === 11 && /crawl/.test(CO.hintAt(26)) && /Bomb/.test(CO.hintAt(58)) && /Rope/.test(CO.hintAt(68)) && /way out/.test(CO.hintAt(92)) && /Left and Right/.test(CO.hintAt(-3)), 'hints: each stretch of the course has its own line', String(lines.size));
}

// ---------- the page
const PORT = 9601;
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
	const ctx = await browser.createBrowserContext(), page = await ctx.newPage(); await page.setViewport({ width: 1280, height: 800 });
	const errors = []; page.on('pageerror', (e) => errors.push(e.message));
	await page.evaluateOnNewDocument(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ } });
	await page.goto(`http://localhost:${PORT}/descent/`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__descent, { timeout: 20000 });
	const D = (fn, ...a) => page.evaluate(fn, ...a), frames = (n = 3) => page.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
	await frames(3);
	const ids = await D(() => [...document.querySelectorAll('#ds-pause-main button:not([hidden])')].map((b) => b.id));
	for (let i = 0; i < ids.indexOf('ds-train-btn'); i++) await page.keyboard.press('ArrowDown');
	await page.keyboard.press('KeyZ'); await frames(6);
	const on = await D(() => { const d = window.__descent, s = d.state(), h = document.getElementById('ds-hint'); return { training: d.training(), atCamp: d.atCamp(), paused: d.paused(), train: s && s.train, bombs: s && s.p.bombs, saved: localStorage.getItem(d.KEY), live: d.live(), hint: h.textContent, hintShown: !h.hidden }; });
	if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'course.png') });
	A(ids.includes('ds-train-btn') && on.training && !on.atCamp && !on.paused && on.train === 1 && on.bombs === 99 && on.saved === null && !on.live && on.hintShown && /Left and Right to move/.test(on.hint), 'page: Training course at camp (by keyboard) starts the course: nothing saved or published, and a line says what to do', J(on));
	// the line follows you; pausing hides it
	const moved = await D(async () => { const d = window.__descent, s = d.state(); d.pause(); s.p.x = 58 * 16 * 256; d.resume(); await new Promise((r) => setTimeout(r, 200)); const a = document.getElementById('ds-hint').textContent; d.pause(); await new Promise((r) => setTimeout(r, 200)); const hid = document.getElementById('ds-hint').hidden, menu = [...document.querySelectorAll('#ds-pause-main button:not([hidden])')].map((b) => b.id); d.resume(); return { a, hid, menu }; });
	A(/Bomb throws a bomb/.test(moved.a) && moved.hid && moved.menu[0] === 'ds-resume' && moved.menu.includes('ds-to-camp'), 'page: the line follows where you are, and the pause menu works on the course', J(moved));
	// dying starts it again
	const died = await D(async () => { const d = window.__descent, s = d.state(), HM = await import('/descent/js/harm.js'); const w0 = d.wallet(), n0 = d.replays().length; d.pause(); d.tick(120, 'right'); const before = d.state().total; HM.hurtPlayer(d.state(), 99, HM.SRC.spikes, { kill: true }); d.resume(); await new Promise((r) => setTimeout(r, 400)); const s2 = d.state(); return { before, total: s2.total, phase: s2.phase, training: d.training(), ended: d.ended(), endShown: !document.getElementById('ds-end').hidden, paid: d.wallet() - w0, kept: d.replays().length - n0, runs: d.camp().runs }; });
	A(died.before >= 120 && died.total < 60 && died.phase === 'play' && died.training && !died.ended && !died.endShown && died.paid === 0 && died.kept === 0 && died.runs === 0, 'page: dying on the course starts it again: no end panel, no stars, no replay, no run counted', J(died));
	// the way out: back to camp
	const out = await D(async () => { const d = window.__descent, s = d.state(), MV = await import('/descent/js/move.js'); d.pause(); s.things = []; Object.assign(s.p, MV.makePlayer(s.lvl.exit.x, s.lvl.exit.y), { mode: 'ground' }); s.p.fy = s.p.y + MV.M.H; d.tick(2, ''); d.tick(1, 'door'); d.resume(); await new Promise((r) => setTimeout(r, 400)); return { atCamp: d.atCamp(), training: d.training(), title: document.getElementById('ds-pause-title').textContent, note: document.getElementById('ds-pause-note').textContent, hintHidden: document.getElementById('ds-hint').hidden, runs: d.camp().runs, wallet: d.wallet(), focus: (document.querySelector('#ds-pause .ds-focus') || {}).id }; });
	A(out.atCamp && !out.training && out.title === 'Camp' && /The course is done/.test(out.note) && out.hintHidden && out.runs === 0 && out.wallet === 0 && out.focus === 'ds-new', 'page: the way out leads back to camp; the camp\'s tallies and the wallet are untouched', J(out));
	// a real run after it is a real run
	await D(() => document.getElementById('ds-new').click()); await frames(4);
	const real = await D(() => { const d = window.__descent, s = d.state(); return { training: d.training(), train: s.train, saved: !!localStorage.getItem(d.KEY), hint: document.getElementById('ds-hint').hidden }; });
	A(!real.training && real.train === 0 && real.saved && real.hint && errors.length === 0, 'page: a run started after the course is a run (saved, no line); no errors', J([real, errors.slice(0, 2)]));
	await ctx.close();
} catch (e) { A(false, 'threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
A.done();
void SUB;
