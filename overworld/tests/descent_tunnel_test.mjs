// descent_tunnel_test.mjs — Descent stage 7, part 3: the digger and tunnel runs (shortcuts). Node, then a real browser.
//   digger    every ended run's gold goes into the fund; a tunnel opens when the fund covers its cost AND a pot has
//             been carried down into its area; the second area's first (15,000), then the Vaults' (30,000)
//   the pot   an unbroken pot in your hands as you come down into the second area, or the Vaults, is noted by the run
//             (not a rock; not on a tunnel run)
//   tunnel    a tunnel run starts on the first level of its area (the very level a full run of that seed would
//             find there), with 4 hearts, 6 bombs and 6 ropes; it can be won; older rules have no tunnels
//   stars     a tunnel run pays half, and the levels it skipped pay nothing
//   replay    a tunnel run's replay says where it began and plays back to the same state; saves keep it
//   page      the digger at camp says what is still needed; with a tunnel open, its button starts a run there;
//             the end panel says a tunnel run pays half; a run that completes the fund opens the tunnel
//   node overworld/tests/descent_tunnel_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';
import { E, MV, TH, HM, LQ, M, J, run, checker } from './descent_lib.mjs';
import { hashJSON, Tape } from '../../site/plat/tape.js';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../');
const imp = (p) => import(pathToFileURL(path.resolve(ROOT, p)).href);
const RP = await imp('descent/js/replay.js'), CP = await imp('descent/js/camp.js'), CX = await imp('descent/js/codex.js');
const A = checker();
const quiet = (s) => { const held = s.things.find((t) => t.id === s.p.hold); s.things = held ? [held] : []; s.traps = []; s.drops = LQ.noDrops(); };
const at = (s, c) => { quiet(s); const { hold, gold } = s.p; Object.assign(s.p, MV.makePlayer(c.x, c.y), { mode: 'ground', hp: 4, hold, gold }); s.p.fy = s.p.y + M.H; run(s, ''); };
const through = (s, c) => { at(s, c); run(s, 'door'); run(s, '', 2); };
const hold = (s, kind) => { const th = TH.addThing(s, kind, s.p.x, s.p.y, 0, { held: 1 }); s.p.hold = th.id; return th; };
const gridsOf = (s) => hashJSON(s.grids.map((g) => g.snapshot()));

// ---------- the digger's fund
{
	const c = CP.blankCamp();
	const n0 = CP.digNext(c);
	A(n0.n === 1 && n0.gold === 0 && n0.cost === 15000 && !n0.pot && J(CP.DIG.COST) === '[15000,30000]', 'digger: the first tunnel is to the second area: 15,000 gold and a pot', J(n0));
	const a = CP.digWith(c, { gold: 9000, brought: 0 }), b = CP.digWith(c, { gold: 9000, brought: 0 });
	A(a.length === 0 && b.length === 0 && c.dig.gold === 18000 && c.dig.open === 0 && CP.digNext(c).gold === 15000, 'digger: gold alone opens nothing (it is kept)', J(c.dig));
	const d = CP.digWith(c, { gold: 500, brought: 1 });
	A(J(d) === '[1]' && c.dig.open === 1 && c.dig.gold === 3500 && CP.digNext(c).n === 2 && CP.digNext(c).cost === 30000, 'digger: with the pot brought down, the tunnel opens and its cost is taken from the fund', J([d, c.dig]));
	const c2 = CP.blankCamp(); const e = CP.digWith(c2, { gold: 100, brought: 3 }), f = CP.digWith(c2, { gold: 50000, brought: 0 });
	A(e.length === 0 && J(f) === '[1,2]' && c2.dig.open === 3 && c2.dig.gold === 5100 && CP.digNext(c2) === null, 'digger: a pot can come before the gold; one rich run can open both; then there is nothing more to dig', J([f, c2.dig]));
	const c3 = CP.blankCamp(); CP.digWith(c3, { gold: 99999, brought: 2 });
	A(c3.dig.open === 0, 'digger: the Vaults\' tunnel is not dug before the second area\'s');
	CP.countRun(c3, { won: false, gold: 7000, level: 6, short: true }); CP.countRun(c3, { won: false, gold: 3000, level: 2 });
	A(c3.best.short === 7000 && c3.best.gold === 3000 && c3.best.level === 2 && c3.runs === 2, 'digger: a tunnel run has its own best; the full run\'s best is not touched by it', J(c3.best));
	const mem = { m: {}, get(k) { return k in this.m ? this.m[k] : null; }, set(k, v) { this.m[k] = v; return true; } };
	mem.m[CP.CAMP_KEY] = J({ v: 1, seen: {}, runs: 3 });
	const old = CP.loadCamp(mem).camp;
	A(J(old.dig) === J({ gold: 0, pots: 0, open: 0 }) && old.best.short === 0 && old.runs === 3, 'digger: a camp saved before the digger loads with an empty fund');
}

// ---------- the pot
{
	const s = E.newRun(31); for (let i = 0; i < 3; i++) through(s, s.lvl.exit);
	hold(s, 'pot'); through(s, s.lvl.exit);
	const two = { level: s.level, brought: s.brought, area: s.lvl.area, held: (s.things.find((t) => t.id === s.p.hold) || {}).k };
	through(s, s.lvl.exit); through(s, s.lvl.exit);
	const mid = s.brought; through(s, s.lvl.exit);
	A(two.level === 5 && two.brought === 1 && two.held === 'pot' && mid === 1 && s.level === 8 && s.lvl.area === 'vaults' && s.brought === 3, 'the pot: carried down into the second area it is noted, and carried on into the Vaults it is noted again', J([two, mid, s.brought]));
	const r = E.newRun(31); for (let i = 0; i < 3; i++) through(r, r.lvl.exit); hold(r, 'rock'); through(r, r.lvl.exit);
	const e = E.newRun(31); for (let i = 0; i < 4; i++) through(e, e.lvl.exit);
	const early = E.newRun(31); hold(early, 'pot'); through(early, early.lvl.exit);
	A(r.brought === 0 && e.brought === 0 && early.brought === 0 && early.level === 2, 'the pot: a rock is not a pot; empty hands bring nothing; a pot carried between other levels is not noted');
}

// ---------- a tunnel run
{
	const t = E.newRun(31, E.RULES_REV, { start: 2, branch: 'forge' }), v = E.newRun(31, E.RULES_REV, { start: 3, branch: 'cisterns' }), c = E.newRun(31, E.RULES_REV, { start: 2 });
	A(t.level === 5 && t.lvl.area === 'forge' && t.branch === 'forge' && t.start === 2 && t.p.hp === 4 && t.p.bombs === 6 && t.p.ropes === 6 && t.p.gold === 0 && v.level === 8 && v.lvl.area === 'vaults' && c.level === 5 && c.lvl.area === 'cisterns', 'tunnel: it starts on the first level of its area with 4 hearts, 6 bombs and 6 ropes', J([t.level, t.lvl.area, t.p.bombs, v.level, v.lvl.area, c.lvl.area]));
	const full = E.newRun(31); for (let i = 0; i < 3; i++) through(full, full.lvl.exit); through(full, full.lvl.exit2);
	const f5 = gridsOf(full), fresh = E.newRun(31, E.RULES_REV, { start: 2, branch: 'forge' });
	for (let i = 0; i < 3; i++) through(full, full.lvl.exit);
	A(full.level === 8 && f5 === gridsOf(fresh) && gridsOf(full) === gridsOf(E.newRun(31, E.RULES_REV, { start: 3, branch: 'forge' })), 'tunnel: its first level is the very level a full run of that seed finds there');
	const old = E.newRun(31, 6, { start: 2, branch: 'forge' }), odd = E.newRun(31, E.RULES_REV, { start: 5 });
	A(old.level === 1 && old.start === 0 && odd.level === 1 && odd.start === 0, 'tunnel: the rules before have no tunnels, and only the two tunnels exist');
	// it can be played to the end
	const w = E.newRun(31, E.RULES_REV, { start: 3, branch: 'cisterns' }); let guard = 0;
	while (w.phase === 'play' && guard++ < 8) { if (w.boss) { const g = w.things.find((t) => t.k === 'gearmaw'); g.hp = 0; g.dead = 1; run(w, '', 3); at(w, w.lvl.exit); run(w, 'door'); run(w, '', 2); } else through(w, w.lvl.exit); }
	const tp = E.newRun(31, E.RULES_REV, { start: 3 }); hold(tp, 'pot'); through(tp, tp.lvl.exit);
	A(w.phase === 'won' && tp.brought === 0, 'tunnel: a tunnel run can be won; a pot carried on a tunnel run is not the digger\'s pot', J([w.phase, w.level, tp.brought]));
	// ---------- stars
	const dead = (start, level, gold) => { const s = E.newRun(31, E.RULES_REV, start ? { start } : null); while (s.level < level) through(s, s.lvl.exit); s.p.gold = gold; HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true }); return s; };
	const a = dead(2, 5, 0), b = dead(2, 7, 4000), n = dead(0, 7, 4000), d = dead(3, 8, 6000);
	A(E.stars(a) === 0 && E.stars(b) === 2 && E.stars(n) === 8 && E.stars(d) === 1, 'stars: a tunnel run pays half, and the levels it skipped pay nothing (2 levels + 4,000 gold: 2 stars; the full run there: 8)', J([E.stars(a), E.stars(b), E.stars(n), E.stars(d)]));
	const levels = E.levelsOf(w);
	A(E.stars(w) === Math.floor(((levels + 1 - 7) + Math.floor(w.p.gold / 2000) + 25) / 2), 'stars: a won tunnel run pays half of its levels, its gold and the Gearmaw', J([E.stars(w), levels, w.p.gold]));
	const ab = E.newRun(31, E.RULES_REV, { start: 2 }); const b0 = E.starsBanked(ab); through(ab, ab.lvl.exit); ab.bank.gold = 6000;
	A(b0 === 0 && E.starsBanked(ab) === 2, 'stars: abandoned, a tunnel run pays half of what it banked since the tunnel', J([b0, E.starsBanked(ab)]));
}

// ---------- replays and saves
{
	const live = E.newRun(88, E.RULES_REV, { char: 2, start: 2, branch: 'forge' }), tape = new Tape(); let x = 5, m = 0;
	for (let t = 0; t < 900; t++) { x = (x * 1103515245 + 12345) >>> 0; if (x % 7 === 0) m = (x >>> 8) & 1023; tape.push(m); E.step(live, m); }
	const rec = RP.unpack(RP.pack(88, tape, live.rev, { char: live.char, crypt: live.crypt, start: live.start, branch: live.branch }));
	const again = E.newRun(rec.seed, rec.rev, rec); for (let t = 0; t < rec.tape.length; t++) E.step(again, rec.tape.at(t));
	const plain = RP.unpack(RP.pack(88, tape)), six = RP.unpack(RP.pack(88, tape, 6, { char: 1, crypt: 2 }));
	A(rec.start === 2 && rec.branch === 'forge' && rec.char === 2 && hashJSON(E.snapshot(again)) === hashJSON(E.snapshot(live)) && plain.start === 0 && six.start === 0 && six.char === 1 && six.crypt === 2, 'replay: a tunnel run\'s replay says where it began, and plays back to the same state; other replays begin at the top', J([rec.start, rec.branch, plain.start]));
	const v = RP.unpack(RP.pack(88, tape, E.RULES_REV, { start: 3, branch: 'cisterns' }));
	A(v.start === 3 && v.branch === 'cisterns', 'replay: the Vaults\' tunnel too');
	const j = JSON.parse(J(E.snapshot(live))), back = E.restore(j), old = JSON.parse(J(j)); delete old.start; delete old.brought;
	A(back.start === 2 && hashJSON(E.snapshot(back)) === hashJSON(j) && E.restore(old).start === 0 && E.restore(old).brought === 0, 'saves: a save keeps where the run began; one from before loads as a full run');
	A(CX.BY_ID.digger && CX.BY_ID.digger.group === 'people', 'codex: the digger has an entry');
}

// ---------- the page
const PORT = 9599;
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
	const open = async (ctx, url, camp) => {
		const page = await ctx.newPage(); await page.setViewport({ width: 1280, height: 800 });
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		await page.evaluateOnNewDocument((camp) => { try { localStorage.setItem('micatro_sfx', '0'); if (camp && !localStorage.getItem('magepunk_descent_camp_v1')) localStorage.setItem('magepunk_descent_camp_v1', camp); } catch (e) { /* ignore */ } }, camp || '');
		await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
		await page.waitForFunction(() => window.__descent, { timeout: 20000 });
		return { page, errors, D: (fn, ...a) => page.evaluate(fn, ...a), frames: (n = 3) => page.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n) };
	};
	const list = () => ({ shown: !document.getElementById('ds-list').hidden, buttons: [...document.querySelectorAll('#ds-list-rows button')].map((b) => b.textContent), notes: [...document.querySelectorAll('#ds-list-rows p')].map((b) => b.textContent).join(' | '), focus: (document.querySelector('#ds-list .ds-focus') || {}).textContent });

	// a new camp: the digger says what is needed
	const c1 = await browser.createBrowserContext(), t = await open(c1, '/descent/'); await t.frames(3);
	{ const ids = await t.D(() => [...document.querySelectorAll('#ds-pause-main button:not([hidden])')].map((b) => b.id)); for (let i = 0; i < ids.indexOf('ds-dig-btn'); i++) await t.page.keyboard.press('ArrowDown'); }
	await t.frames(2);
	const onDig = await t.D(() => (document.querySelector('#ds-pause .ds-focus') || {}).id);
	await t.page.keyboard.press('KeyZ'); await t.frames(2);
	const first = await t.D(list), seen = await t.D(() => window.__descent.camp().seen.digger);
	if (SHOTS) await t.page.screenshot({ path: path.join(SHOTS, 'digger.png') });
	await t.page.keyboard.press('KeyX'); await t.frames(2);
	const backAt = await t.D(() => (document.querySelector('#ds-pause .ds-focus') || {}).id);
	A(onDig === 'ds-dig-btn' && first.shown && first.buttons.length === 0 && /second area/.test(first.notes) && /Gold: 0 of 15,000/.test(first.notes) && /not yet/.test(first.notes) && seen === 1 && backAt === 'ds-dig-btn', 'page: the digger at camp (by keyboard) says what the first tunnel needs, and is written in the Codex', J([onDig, first, seen, backAt]));
	// a full run that brings the pot and the gold: the tunnel opens
	await t.D(() => document.getElementById('ds-new').click()); await t.frames(3);
	const opened = await t.D(async () => { const d = window.__descent, s = d.state(), HM = await import('/descent/js/harm.js'); d.pause(); s.brought = 1; s.p.gold = 16000; HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true }); d.resume(); await new Promise((r) => setTimeout(r, 300)); return { dig: d.camp().dig, text: document.getElementById('ds-end-dig').textContent, shown: !document.getElementById('ds-end-dig').hidden }; });
	A(opened.dig.open === 1 && opened.dig.gold === 1000 && opened.shown && /opened a tunnel to the second area/.test(opened.text) && !/half/.test(opened.text), 'page: a run that ends with the gold and the pot opens the tunnel, and the end panel says so', J(opened));
	await t.D(() => document.getElementById('ds-end-camp').click()); await t.frames(2);
	await t.D(() => document.getElementById('ds-dig-btn').click()); await t.frames(2);
	const second = await t.D(list);
	A(second.buttons.length === 2 && /Drowned Cisterns/.test(second.buttons[0]) && /Ember Forge/.test(second.buttons[1]) && /half stars/.test(second.notes) && /the Vaults/.test(second.notes) && /Gold: 1,000 of 30,000/.test(second.notes) && /Cisterns/.test(second.focus), 'page: now the digger offers both ways into the second area, and names the next tunnel', J(second));
	// take the Forge tunnel by keyboard, die with gold
	await t.page.keyboard.press('ArrowDown'); await t.page.keyboard.press('KeyZ'); await t.frames(4);
	const tun = await t.D(async () => { const d = window.__descent, s = d.state(), HM = await import('/descent/js/harm.js'), RP = await import('/descent/js/replay.js'); const st = { atCamp: d.atCamp(), paused: d.paused(), level: s.level, area: s.lvl.area, start: s.start, bombs: s.p.bombs, crypt: s.crypt }; d.pause(); d.tick(30, 'right'); const w0 = d.wallet(); s.p.gold = 4000; const due = d.E.stars(s); HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true }); d.resume(); await new Promise((r) => setTimeout(r, 300)); const rec = RP.openReplay(d.lastReplay()); return { st, paid: d.wallet() - w0, due, text: document.getElementById('ds-end-dig').textContent, best: d.camp().best, fund: d.camp().dig.gold, rec: rec && { start: rec.start, branch: rec.branch } }; });
	A(!tun.st.atCamp && !tun.st.paused && tun.st.level === 5 && tun.st.area === 'forge' && tun.st.start === 2 && tun.st.bombs === 6 && tun.st.crypt === 0 && tun.due === 1 && tun.paid === 1 && /A tunnel run pays half stars/.test(tun.text) && tun.best.short === 4000 && tun.best.gold === 16000 && tun.fund === 5000 && tun.rec && tun.rec.start === 2 && tun.rec.branch === 'forge', 'page: the Forge tunnel (by keyboard) starts a run there; it pays half, keeps its own best, feeds the fund, and its replay knows where it began', J(tun));
	// both open: the Vaults' tunnel
	const c2 = await browser.createBrowserContext(), v = await open(c2, '/descent/', J({ v: 1, seen: {}, dig: { gold: 0, pots: 3, open: 3 } })); await v.frames(3);
	await v.D(() => document.getElementById('ds-dig-btn').click()); await v.frames(2);
	const third = await v.D(list);
	await v.D(() => document.querySelector('#ds-list-rows button[data-tunnel="3cisterns"]').click()); await v.frames(4);
	const vr = await v.D(() => { const s = window.__descent.state(); return { level: s.level, area: s.lvl.area, start: s.start }; });
	A(third.buttons.length === 3 && /as deep as I dig/.test(third.notes) && vr.level === 8 && vr.area === 'vaults' && vr.start === 3, 'page: with both dug, the Vaults\' tunnel starts a run on the Vaults\' first level', J([third.buttons, vr]));
	A(t.errors.length === 0 && v.errors.length === 0, 'page: no errors', J([t.errors.slice(0, 2), v.errors.slice(0, 2)]));
	await c1.close(); await c2.close();
} catch (e) { A(false, 'threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
A.done();
