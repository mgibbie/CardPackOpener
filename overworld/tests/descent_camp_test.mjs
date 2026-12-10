// descent_camp_test.mjs — Descent stage 7, part 1: the camp and the Codex. Node, then a real browser.
//   codex     every entry has a name and a text, ids are unique, and every kind of thing in the game has an entry;
//             observe() marks what is in view on the adventurer's side of the level (not what is off screen, not what
//             is behind a door), only READS the state (hash for hash), and marks a secret only once its step is done;
//             200 levels of play fill the Rootworks' entries
//   camp      the save keeps the one before it; a newer format is refused and left untouched; a broken save is set
//             aside, never thrown away; a save from before a field existed loads with that field's default
//   page      /descent/ with no run opens at camp (no run, nothing published); Start a run starts one; the Codex
//             fills as the run is played (a notice says what is new) and is kept across a reload; the Codex pages
//             work by keyboard; a finished run can go back to camp; the camp counts runs
//   node overworld/tests/descent_camp_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';
import { E, TH, HM, J, run, checker } from './descent_lib.mjs';
import { hashJSON } from '../../site/plat/tape.js';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../');
const imp = (p) => import(pathToFileURL(path.resolve(ROOT, p)).href);
const CX = await imp('descent/js/codex.js'), CP = await imp('descent/js/camp.js'), TD = (await imp('descent/js/trade.js')).TD;
const A = checker();

// ---------- the Codex's entries
{
	const ids = CX.ENTRIES.map((e) => e.id), groups = new Set(CX.GROUPS.map((g) => g[0]));
	A(new Set(ids).size === ids.length && CX.ENTRIES.every((e) => e.name && e.text.length > 10 && groups.has(e.group)) && CX.GROUPS.every(([g]) => CX.ENTRIES.some((e) => e.group === g)), 'codex: every entry has its own id, a name, a text and a group; no group is empty', String(ids.length));
	// every kind of thing the game has is something the Codex can write down (a gear is the Gearmaw's; a relic is the Seal; an idol and a relic are secrets)
	const viaSecret = { idol: 1, relic: 1, gear: 1 }, missing = [];
	for (const k of Object.keys(TH.KINDS)) {
		if (viaSecret[k]) continue;
		const s = E.newRun(1); s.things = []; s.traps = [];
		const more = k === 'pal' ? { var: 1 } : k === 'item' ? { it: 'tonic' } : {};
		TH.addThing(s, k, s.p.x, s.p.y, 0, more);
		if (!CX.observe(s, { roots: 1 }).length) missing.push(k);
	}
	A(missing.length === 0, 'codex: every kind of thing in the game has an entry', J(missing));
	A(Object.keys(TD.ITEMS).every((it) => CX.BY_ID[it]) && Object.keys(E.AREAS).every((a) => CX.BY_ID[a]) && CX.BY_ID.boss, 'codex: every item the guild sells and every area has an entry');
	const c = CX.counts({ rat: 1, roots: 1, nothing: 1 });
	A(c.all[0] === 2 && c.all[1] === ids.length && c.creatures[0] === 1 && c.places[0] === 1 && c.secrets[0] === 0 && c.secrets[1] === 4, 'codex: counts say how many are found out of the total, by group', J(c));
}

// ---------- observe
{
	const s = E.newRun(7); s.things = []; s.traps = [];
	const seen = {}, h0 = hashJSON(E.snapshot(s));
	const first = CX.observe(s, seen);
	A(first.includes('roots') && hashJSON(E.snapshot(s)) === h0, 'observe: the area is written down at once, and looking changes nothing in the run', J(first));
	const rat = TH.addThing(s, 'rat', s.p.x + 40 * 256, s.p.y, 0), far = TH.addThing(s, 'maw', s.p.x + 900 * 256, s.p.y, 0), behind = TH.addThing(s, 'wing', s.p.x, s.p.y, 1);
	const got = CX.observe(s, seen);
	A(got.includes('rat') && !seen.maw && !seen.wing && rat && far && behind, 'observe: a creature in view is met; one off screen, or behind the level, is not', J(got));
	A(CX.observe(s, seen).length === 0, 'observe: nothing is new the second time');
	TH.addThing(s, 'pal', s.p.x, s.p.y, 0, { var: 2 }); TH.addThing(s, 'item', s.p.x, s.p.y, 0, { it: 'soles' }); TH.addThing(s, 'keeper', s.p.x, s.p.y, 0);
	const more = CX.observe(s, seen);
	A(more.includes('cat') && more.includes('soles') && more.includes('enforcer') && !seen.keeper && !seen.hound, 'observe: a companion is met by its kind, a crate by its goods, and a tollkeeper away from a stall is an enforcer', J(more));
	// the secret route: only what has been done
	const before = ['idol', 'restored', 'door', 'seal'].filter((id) => seen[id]).length;
	s.secret = 2; const sec = CX.observe(s, seen);
	A(before === 0 && sec.join() === 'idol,restored' && !seen.door && !seen.seal, 'observe: a secret is written down only once its step is done', J(sec));
	TH.addThing(s, 'idol', s.p.x, s.p.y, 0); const s2 = E.newRun(7); s2.things = []; TH.addThing(s2, 'idol', s2.p.x, s2.p.y, 0);
	A(!CX.observe(s2, {}).includes('idol'), 'observe: seeing the idol is not finding it');
}
{
	// the Hollowing, water and magma, tiles
	const s = E.newRun(9); s.things = []; s.traps = [];
	const seen = {};
	s.shade = { x: s.p.x, y: s.p.y, r: 12 };
	s.drops.x.push(s.p.x, s.p.x); s.drops.y.push(s.p.y, s.p.y); s.drops.vx.push(0, 0); s.drops.vy.push(0, 0); s.drops.k.push(0, 1);
	const tx = Math.floor(s.p.x / 256 / 16), ty = Math.floor(s.p.y / 256 / 16);
	s.grids[0].set(tx + 2, ty, 7); s.grids[0].set(tx + 3, ty, 12);
	const got = CX.observe(s, seen);
	A(['shade', 'water', 'magma', 'spikes', 'vent'].every((id) => got.includes(id)), 'observe: the Hollowing, water, magma and the traps in view are written down', J(got));
}
{
	// play: 200 first levels, standing at the entrance, see most of the Rootworks' common things
	const seen = {};
	for (let seed = 1; seed <= 200; seed++) { const s = E.newRun(seed); run(s, '', 2); CX.observe(s, seen); }
	A(seen.roots && seen.rock && seen.pot && seen.gold && Object.keys(seen).length >= 8, 'observe: the Codex fills from play (200 entrances)', J(Object.keys(seen)));
}

// ---------- the camp's save
{
	const mem = () => { const m = {}; return { m, get: (k) => (k in m ? m[k] : null), set: (k, v) => { m[k] = v; return true; } }; };
	const st = mem(), a = CP.loadCamp(st);
	A(!a.frozen && a.camp.v === CP.CAMP_FORMAT && a.camp.runs === 0 && Object.keys(a.camp.seen).length === 0, 'camp: with nothing saved it is a blank camp');
	a.camp.seen.rat = 1; CP.countRun(a.camp, { won: false, gold: 3200, level: 3 }); CP.saveCamp(st, a.camp);
	const first = st.m[CP.CAMP_KEY];
	CP.countRun(a.camp, { won: true, gold: 900, level: 11 }); CP.saveCamp(st, a.camp);
	const b = CP.loadCamp(st).camp;
	A(st.m[CP.CAMP_PREV] === first && b.runs === 2 && b.wins === 1 && b.best.gold === 3200 && b.best.level === 11 && b.seen.rat === 1, 'camp: a save keeps the one before it; runs, wins and the bests are counted', J(b));
	// a newer format: refused, untouched
	const st2 = mem(); st2.m[CP.CAMP_KEY] = J({ v: CP.CAMP_FORMAT + 1, seen: { rat: 1 }, future: true });
	const n = CP.loadCamp(st2);
	A(n.frozen && st2.m[CP.CAMP_KEY] === J({ v: CP.CAMP_FORMAT + 1, seen: { rat: 1 }, future: true }) && !(CP.CAMP_PREV in st2.m), 'camp: a save from a newer format is refused and left exactly as it is');
	// a broken one: set aside
	const st3 = mem(); st3.m[CP.CAMP_KEY] = '{not json';
	const br = CP.loadCamp(st3);
	A(!br.frozen && st3.m[CP.CAMP_PREV] === '{not json' && br.camp.runs === 0, 'camp: a save that can not be read is set aside, never thrown away');
	// an older shape: defaults
	const st4 = mem(); st4.m[CP.CAMP_KEY] = J({ v: 1, seen: { maw: 1 } });
	const old = CP.loadCamp(st4).camp;
	A(old.seen.maw === 1 && old.runs === 0 && old.best.gold === 0 && old.best.level === 0, 'camp: a save from before a field existed loads with that field\'s default', J(old));
}

// ---------- the page
const PORT = 9597;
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
	const menu = () => { const vis = (id) => { const e = document.getElementById(id); return !!e && !e.hidden && e.offsetParent !== null; }; const f = document.querySelector('#ds-pause .ds-focus'); return { title: document.getElementById('ds-pause-title').textContent, shown: !document.getElementById('ds-pause').hidden, resume: vis('ds-resume'), toCamp: vis('ds-to-camp'), start: document.getElementById('ds-new').textContent, focus: f && (f.id || f.dataset.group || f.textContent), codex: document.getElementById('ds-codex-btn').textContent, note: document.getElementById('ds-pause-note').textContent }; };

	const t = await open('/descent/');
	await t.frames(3);
	const camp = await t.D(menu), d0 = await t.D(() => { const d = window.__descent; return { atCamp: d.atCamp(), state: d.state(), live: d.live(), saved: localStorage.getItem(d.KEY) }; });
	if (SHOTS) await t.page.screenshot({ path: path.join(SHOTS, 'camp.png') });
	A(d0.atCamp && d0.state === null && !d0.live && d0.saved === null && camp.shown && camp.title === 'Camp' && !camp.resume && !camp.toCamp && camp.start === 'Start a run' && camp.focus === 'ds-new' && /Codex · 0 of \d+/.test(camp.codex), 'page: with no run to resume, Descent opens at camp: no run, nothing published, and Start a run comes first', J([d0, camp]));
	await t.page.keyboard.press('Enter'); await t.page.keyboard.press('KeyX'); await t.frames(2);
	A((await t.D(menu)).shown && (await t.D(() => window.__descent.atCamp())), 'page: at camp, Pause and Back do not close the menu');
	// the Codex by keyboard: down to it, in, into Creatures, back twice
	{ const ids = await t.D(() => [...document.querySelectorAll('#ds-pause-main button:not([hidden])')].map((b) => b.id)); for (let i = 0; i < ids.indexOf('ds-codex-btn'); i++) await t.page.keyboard.press('ArrowDown'); }
	await t.frames(2);
	const onCodex = (await t.D(menu)).focus;
	await t.page.keyboard.press('KeyZ'); await t.frames(2);
	const groups = await t.D(() => ({ open: !document.getElementById('ds-codex').hidden, rows: [...document.querySelectorAll('#ds-codex-rows button')].map((b) => b.textContent), focus: (document.querySelector('#ds-codex .ds-focus') || {}).textContent }));
	await t.page.keyboard.press('KeyZ'); await t.frames(2);
	const page1 = await t.D(() => ({ title: document.getElementById('ds-codex-title').textContent, rows: document.querySelectorAll('#ds-codex-rows .ds-entry').length, unknown: document.querySelectorAll('#ds-codex-rows .ds-unknown').length, names: [...document.querySelectorAll('.ds-entry-name')].slice(0, 2).map((e) => e.textContent) }));
	await t.page.keyboard.press('KeyX'); await t.frames(2);
	const backGroups = await t.D(() => document.querySelectorAll('#ds-codex-rows button').length);
	await t.page.keyboard.press('KeyX'); await t.frames(2);
	const backMain = await t.D(menu);
	A(onCodex === 'ds-codex-btn' && groups.open && groups.rows.length === 6 && /^Creatures · 0 of \d+/.test(groups.rows[0]) && /^Creatures/.test(groups.focus) && /^Creatures · 0 of/.test(page1.title) && page1.rows >= 10 && page1.unknown === page1.rows && page1.names[0] === '???' && backGroups === 6 && backMain.focus === 'ds-codex-btn', 'page: the Codex by keyboard: six groups, a group\'s page (all unknown at first), and Back returns to where you were', J([onCodex, groups, page1, backGroups, backMain.focus]));

	// start a run from camp
	await t.D(() => document.getElementById('ds-new').click()); await t.frames(4);
	const started = await t.D(() => { const d = window.__descent; return { atCamp: d.atCamp(), paused: d.paused(), phase: d.state() && d.state().phase, shown: !document.getElementById('ds-pause').hidden }; });
	A(!started.atCamp && !started.paused && started.phase === 'play' && !started.shown, 'page: Start a run starts one', J(started));
	// the Codex fills as it is played
	const learned = await t.D(async () => { const d = window.__descent, s = d.state(), TH = await import('/descent/js/things.js'); d.pause(); TH.addThing(s, 'maw', s.p.x + 30 * 256, s.p.y, 0); d.tick(20, ''); const toast = document.getElementById('ds-toast'); return { seen: Object.keys(d.camp().seen), toast: toast.textContent, toastShown: !toast.hidden, saved: JSON.parse(localStorage.getItem('magepunk_descent_camp_v1')).seen }; });
	A(learned.seen.includes('maw') && learned.seen.includes('roots') && /Maw toad/.test(learned.toast) && learned.toastShown && learned.saved.maw === 1, 'page: the Codex fills from play: a notice names what is new, and it is saved', J(learned));
	await t.D(() => { const d = window.__descent; d.resume(); d.pause(); });   // (the menu is drawn when it opens)
	const paused = await t.D(menu);
	A(paused.title === 'Paused' && paused.resume && paused.toCamp && paused.start === 'New run' && paused.focus === 'ds-resume' && !/· 0 of/.test(paused.codex), 'page: in a run the same menu is the pause menu (Resume first, Back to camp last), and the Codex button counts', J(paused));
	// die, and go back to camp
	const ended = await t.D(async () => { const d = window.__descent, s = d.state(), HM = await import('/descent/js/harm.js'); s.p.gold = 2600; HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true }); d.resume(); await new Promise((r) => setTimeout(r, 300)); return { ended: d.ended(), focus: (document.querySelector('#ds-end .ds-focus') || {}).id }; });
	await t.page.keyboard.press('ArrowDown'); await t.frames(2);
	const endFocus = await t.D(() => (document.querySelector('#ds-end .ds-focus') || {}).id);
	await t.page.keyboard.press('KeyZ'); await t.frames(3);
	const home = await t.D(menu), tally = await t.D(() => { const d = window.__descent; return { atCamp: d.atCamp(), ended: d.ended(), endShown: !document.getElementById('ds-end').hidden, runs: d.camp().runs, best: d.camp().best.gold }; });
	A(ended.ended && ended.focus === 'ds-again' && endFocus === 'ds-end-camp' && tally.atCamp && !tally.ended && !tally.endShown && tally.runs === 1 && tally.best === 2600 && home.title === 'Camp' && /1 run · 0 wins · best 2,600 gold/.test(home.note), 'page: when a run ends, Back to camp (by keyboard) returns to camp, and the camp has counted the run', J([ended, endFocus, tally, home.note]));
	// a reload: still at camp, the Codex kept
	const t2 = await open('/descent/'); await t2.frames(3);
	const again = await t2.D(menu), kept = await t2.D(() => Object.keys(window.__descent.camp().seen));
	A(again.title === 'Camp' && kept.includes('maw') && !/· 0 of/.test(again.codex), 'page: after a reload the Codex is as it was', J([again.codex, kept]));
	// leaving a run for camp asks first, pays what was banked, and leaves nothing to resume
	await t2.D(() => document.getElementById('ds-new').click()); await t2.frames(3);
	const left = await t2.D(() => { const d = window.__descent, s = d.state(), w0 = d.wallet(); s.bank = { levels: 3, gold: 2100 }; d.pause(); const b = document.getElementById('ds-to-camp'); b.click(); const asked = b.textContent, still = !d.atCamp(); b.click(); return { asked, still, atCamp: d.atCamp(), paid: d.pay().worth, saved: localStorage.getItem(d.KEY), runs: d.camp().runs }; });
	A(/Press again/.test(left.asked) && left.still && left.atCamp && left.paid === 4 && left.saved === null && left.runs === 2, 'page: Back to camp from a run asks once, reports what the run had banked (4 stars: the server pays an account), and leaves no run to resume', J(left));
	A(t.errors.length === 0 && t2.errors.length === 0, 'page: no errors', J([t.errors.slice(0, 2), t2.errors.slice(0, 2)]));
	await ctx.close();
} catch (e) { A(false, 'threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
A.done();
void HM;
