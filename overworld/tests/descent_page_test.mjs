// descent_page_test.mjs — Descent's page (/descent/), stage 1, in a real browser.
//   - it boots with no errors on the site kit, draws a lit level (not a black screen) at a whole-number scale
//   - keyboard only: the arrows run, Z jumps, Q toggles walking, Enter pauses; the pause menu is worked by the keys
//   - controller only (Nintendo layout: the RIGHT face button jumps): the d-pad runs, A jumps, Start pauses, A resumes
//   - touch only, phone landscape and upright: the thumb pad runs, the Jump button jumps, the gear pauses; upright, the
//     controls sit under the view and nothing is wider than the screen
//   - stage 2: C throws a bomb (the counter drops, it goes off, rock is gone); Down + X picks up; the touch bomb button
//   - stage 3: the hearts are drawn; when the run ends the page says how (the recap), how far and how long, the save
//     is gone, and Z starts a new run
//   - stage 4: the gold counter; at the counter the prompt names the goods and the price; a chest opens to E; the
//     question of the bigger offering is drawn and answered by the keys; the end panel shows the gold
//   - the Gearmaw's hall is drawn (its health in brass), and winning shows the win
//   - the door prompt names the right key for the device in hand, and the touch door button appears at a door
//   - EXACT RESUME: play, reload, and the game opens paused on the very same state (hash for hash); ?seed= starts a
//     new run and keeps the old save one step back
//   - hit-stop: a blow holds the picture; How to play has its switch
//   SHOTS=<dir> writes screenshots.   node overworld/tests/descent_page_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const PORT = 9583;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const BTN = { cancel: 0, confirm: 1, context: 2, secondary: 3, l: 4, r: 5, select: 8, start: 9, up: 12, down: 13, left: 14, right: 15 };

const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });

async function open(url, vp, ctx) {
	ctx = ctx || await browser.createBrowserContext();
	const page = await ctx.newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', e => errors.push(e.message));
	page.on('console', m => { if (m.type() === 'error' && !/favicon|404|Failed to load resource|api\//i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.evaluateOnNewDocument(() => {
		try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ }
		const pad = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
		window.__owFakePads = [pad]; window.__pad = pad;
	});
	await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__descent && window.__descent.state(), { timeout: 20000 });
	// (quiet: nothing that bites or shoots. Those rules are descent_harm_test.mjs's; here a rat wandering in at the
	//  wrong frame must not decide whether the controls work. A resumed page is already quiet: it was saved that way.)
	if (/[?&]seed=/.test(url)) await page.evaluate(async () => { const d = window.__descent, s = d.state(), TH = await import('/descent/js/things.js'); s.things = s.things.filter((t) => !TH.KINDS[t.k].creature); s.traps = []; d.run().keyframe(); });
	const t = { ctx, page, errors };
	t.D = (fn, ...a) => page.evaluate(fn, ...a);
	t.st = () => page.evaluate(() => { const d = window.__descent, s = d.state(); return { x: s.p.x, y: s.p.y, vy: s.p.vy, mode: s.p.mode, run: s.p.run, total: s.total, level: s.level, layer: s.layer, paused: d.paused(), seed: s.seed, phase: s.phase }; });
	t.pad = (b, on) => page.evaluate((b, on) => { window.__pad.buttons[b] = { pressed: on, value: on ? 1 : 0, touched: on }; window.__pad.timestamp++; }, b, on);
	t.frames = (n = 3) => page.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
	t.shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	/** Until the adventurer stands (the entrance is a floor, but give the first frames time). */
	t.settled = () => page.waitForFunction(() => window.__descent.state().p.mode === 'ground' && window.__descent.state().total > 5, { timeout: 8000 }).catch(() => {});
	return t;
}
const centre = (page, sel) => page.evaluate((s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, b.width, b.height, b.y, b.bottom]; }, sel);

try {
	// ---------- 1. boot, the look
	{
		const t = await open('/descent/?seed=7', { width: 1280, height: 800 });
		await t.settled(); await t.frames(20);
		const look = await t.D(() => {
			const c = document.getElementById('ds-canvas'), ctx = c.getContext('2d'), d = ctx.getImageData(0, 0, c.width, c.height).data, seen = new Set();
			let bright = 0;
			for (let i = 0; i < d.length; i += 4 * 37) { seen.add((d[i] >> 3) + ',' + (d[i + 1] >> 3) + ',' + (d[i + 2] >> 3)); if (d[i] + d[i + 1] + d[i + 2] > 150) bright++; }
			const r = c.getBoundingClientRect(), cs = getComputedStyle(document.body);
			return { w: c.width, h: c.height, k: window.__descent.scale(), colours: seen.size, bright, cssW: r.width, cssH: r.height, kit: document.body.classList.contains('bal-page'), bg: cs.backgroundImage, font: [...document.fonts].some((f) => /m6x11/.test(f.family)), touchShown: getComputedStyle(document.getElementById('ds-touch')).display, robots: document.querySelector('meta[name=robots]'), canonical: (document.querySelector('link[rel=canonical]') || {}).href };
		});
		await t.shot('desktop');
		A(t.errors.length === 0 && look.kit && look.font && look.bg === 'none', 'boot: no errors, on the site kit (its font; the canvas is not on the felt)', J([t.errors.slice(0, 2), look.kit, look.font, look.bg]));
		A(look.k >= 2 && look.w === 400 * look.k && look.h === 225 * look.k && look.cssW <= 1280 && look.cssH <= 800 && Math.abs(look.cssW / look.cssH - 16 / 9) < 0.01, 'boot: the 400 x 225 view at a whole-number scale, fitted to the window', J(look));
		A(look.colours > 25 && look.bright > 30, 'boot: a lit level is drawn (many colours, bright ones among them), not a black screen', J([look.colours, look.bright]));
		A(look.touchShown === 'none' && look.robots === null && String(look.canonical).endsWith('/descent/'), 'boot: no touch controls with a mouse; the page is listed now (no noindex, a canonical link)');
		// ---------- 2. keyboard only
		const s0 = await t.st();
		await t.page.keyboard.down('ArrowRight'); await sleep(450); await t.page.keyboard.up('ArrowRight');
		const s1 = await t.st();
		await t.page.keyboard.down('KeyZ'); await sleep(120); const air = await t.st(); await t.page.keyboard.up('KeyZ');
		await t.settled();
		await t.page.keyboard.press('KeyQ'); await t.frames(4); const walk = await t.st();
		await t.page.keyboard.press('KeyQ'); await t.frames(4);
		A(s0.seed === 7 && s1.x !== s0.x && s1.total > s0.total && (air.mode === 'air' || air.y < s1.y) && walk.run === 0 && (await t.st()).run === 1, 'keyboard: an arrow runs, Z jumps, Q toggles walking', J([s0.x, s1.x, air.mode, walk.run]));
		await t.page.keyboard.press('Enter'); await t.frames(3);
		const p0 = await t.st(); await sleep(300); const p1 = await t.st();
		const menu = await t.D(() => ({ shown: !document.getElementById('ds-pause').hidden, focus: document.querySelector('.ds-focus') && document.querySelector('.ds-focus').id, title: document.getElementById('ds-pause-title').textContent }));
		await t.shot('desktop_paused');
		await t.page.keyboard.press('ArrowDown'); await t.frames(2);
		const f2 = await t.D(() => document.querySelector('.ds-focus').id);
		await t.page.keyboard.press('KeyZ'); await t.frames(2);
		const helpOpen = await t.D(() => !document.getElementById('ds-help').hidden);
		await t.page.keyboard.press('KeyX'); await t.frames(2);
		const helpShut = await t.D(() => document.getElementById('ds-help').hidden && !document.getElementById('ds-pause').hidden);
		await t.page.keyboard.press('Enter'); await t.frames(3);
		const p2 = await t.st(); await sleep(200); const p3 = await t.st();
		A(p0.paused && p1.total === p0.total && menu.shown && menu.focus === 'ds-resume' && menu.title === 'Paused' && f2 === 'ds-how' && helpOpen && helpShut && !p2.paused && p3.total > p2.total, 'keyboard: Enter pauses (nothing moves); the arrows and Z work the menu, X goes back, Enter resumes', J([p0.paused, p1.total - p0.total, menu, f2, helpOpen, helpShut, p2.paused]));
		// ---------- 3. the door prompt (the adventurer is put at a door: a test's shortcut)
		const pr = await t.D(() => {
			const d = window.__descent, s = d.state(), put = (c) => { s.p.x = c.x * 4096 + 768; s.p.y = (c.y + 1) * 4096 - 5632; s.p.vx = 0; s.p.vy = 0; s.p.mode = 'ground'; s.p.fy = (c.y + 1) * 4096; };
			d.pause();
			put(s.lvl.doors[0]); d.tick(1, ''); const layer = d.E.doorAt(s);
			put(s.lvl.exit); d.tick(1, ''); const exit = d.E.doorAt(s);
			put(s.lvl.entrance); d.tick(1, ''); const none = d.E.doorAt(s);
			put(s.lvl.doors[0]); d.tick(1, '');
			d.run().keyframe();   // (the shortcut is not in the tape: start the tape again from here, as a level's start does)
			return { layer: layer && layer.kind, exit: exit && exit.kind, none };
		});
		await t.D(() => window.__descent.resume()); await t.frames(3);
		await t.shot('desktop_door');
		const doorBtn = await t.D(() => !document.querySelector('[data-b="door"]').hidden);
		await t.page.keyboard.press('KeyE'); await sleep(600);
		const behind = await t.st();
		await t.shot('desktop_behind');
		A(pr.layer === 'layer' && pr.exit === 'exit' && pr.none === null && doorBtn && behind.layer === 1, 'doors: a layer door and the exit are doors, the entrance is not; E at a layer door steps behind the level', J([pr, doorBtn, behind.layer]));
		A(t.errors.length === 0, 'keyboard: still no errors', t.errors.slice(0, 2).join(' | '));
		// ---------- 3d. stage 4: the counter, a chest, the question
		{
			const g = await open('/descent/?seed=31', { width: 1280, height: 800 });
			await g.settled();
			const r = await g.D(async () => {
				const d = window.__descent, s = d.state(), TH = await import('/descent/js/things.js'), TS = 4096, feet = s.p.y + 5632, cx = s.p.x + 1280;
				d.pause(); s.p.gold = 2000;
				s.things = s.things.filter((t) => t.k !== 'item' && t.k !== 'keeper'); s.shop = null;   // (this level's own stall, if it has one, is put away)
				// a stall around the adventurer (a test's hand): a crate in their arms, the tollkeeper 2 tiles off
				const crate = TH.addThing(s, 'item', cx, feet, s.layer, { it: 'ropes', price: 1250, shop: 1 }), keeper = TH.addThing(s, 'keeper', cx + 2 * TS, feet, s.layer);
				s.shop = { layer: s.layer, x0: 0, x1: 99, y0: 0, y1: 99, keeper: keeper.id }; TH.pickUp(s, crate);
				d.tick(2, ''); d.run().keyframe();
				const prompt = d.prompt(), ropes = s.p.ropes;
				d.tick(1, 'door'); d.tick(2, '');
				const bought = { gold: s.p.gold, ropes: s.p.ropes - ropes, hostile: s.guild.hostile };
				s.things = s.things.filter((t) => t !== keeper); s.shop = null;
				const chest = TH.addThing(s, 'chest', cx, feet, s.layer); d.tick(2, '');
				const chestPrompt = d.prompt(); d.tick(1, 'door'); d.tick(90, '');
				s.confirm = { kind: 'offer', id: 0 }; d.run().keyframe();
				d.resume();
				return { prompt, bought, chestPrompt, chestGone: !s.things.includes(chest), gold: s.p.gold };
			});
			await g.frames(4); await g.shot('desktop_question');
			const frozen = await g.D(() => window.__descent.state().total); await sleep(200);
			const stillAsked = await g.D(() => ({ total: window.__descent.state().total, confirm: !!window.__descent.state().confirm }));
			await g.page.keyboard.press('KeyX'); await g.frames(4);   // Swing: no
			const answered = await g.D(() => ({ confirm: !!window.__descent.state().confirm, total: window.__descent.state().total }));
			A(/Buy ropes · 1,250 gold/.test(r.prompt) && r.bought.gold === 750 && r.bought.ropes === 3 && r.bought.hostile === 0, 'guild: at the counter the prompt names the goods and the price, and Door pays', J(r));
			A(/Open/.test(r.chestPrompt) && r.chestGone && r.gold >= 750, 'chest: the prompt says Open, and Door opens it', J([r.chestPrompt, r.chestGone, r.gold]));
			A(stillAsked.confirm && stillAsked.total === frozen && !answered.confirm && g.errors.length === 0, 'question: while the game asks, nothing moves; X answers no and play goes on', J([frozen, stillAsked, answered, g.errors.slice(0, 2)]));
			await g.ctx.close();
		}
		// ---------- 3e. the Gearmaw's hall, and the win
		{
			const b = await open('/descent/?seed=41', { width: 1280, height: 800 });
			await b.settled();
			await b.D(() => { const d = window.__descent, s = d.state(); d.pause(); for (let lvl = 1; lvl <= d.E.LEVELS; lvl++) { s.things = []; s.traps = []; s.drops = { x: [], y: [], vx: [], vy: [], k: [] }; s.p.x = s.lvl.exit.x * 4096 + 768; s.p.y = (s.lvl.exit.y + 1) * 4096 - 5632; s.p.vx = 0; s.p.vy = 0; s.p.mode = 'ground'; s.p.fy = (s.lvl.exit.y + 1) * 4096; d.tick(1, ''); d.tick(1, 'door'); d.tick(2, ''); } d.resume(); });
			await b.frames(8); await b.shot('desktop_gearmaw');
			const hall = await b.D(() => { const d = window.__descent, s = d.state(), c = document.getElementById('ds-canvas'), k = d.scale(), px = c.getContext('2d').getImageData(150 * k, 8 * k, 100 * k, 10 * k).data; let brass = 0; for (let i = 0; i < px.length; i += 4) if (px[i] > 170 && px[i + 1] > 120 && px[i + 1] < 190 && px[i + 2] < 110) brass++; return { level: s.level, boss: s.things.some((t) => t.k === 'gearmaw'), label: d.E.label(s), brass }; });
			await b.D(() => { const d = window.__descent, s = d.state(), g = s.things.find((t) => t.k === 'gearmaw'); d.pause(); g.hp = 0; g.dead = 1; d.tick(3, ''); s.p.x = s.lvl.exit.x * 4096 + 768; s.p.y = (s.lvl.exit.y + 1) * 4096 - 5632; s.p.mode = 'ground'; s.p.vx = 0; s.p.vy = 0; s.p.fy = (s.lvl.exit.y + 1) * 4096; d.tick(1, ''); d.tick(1, 'door'); d.resume(); });
			await b.page.waitForFunction(() => window.__descent.ended(), { timeout: 5000 }).catch(() => {});
			await b.frames(3); await b.shot('desktop_won');
			const won = await b.D(() => ({ phase: window.__descent.state().phase, title: document.getElementById('ds-end-title').textContent, where: document.getElementById('ds-end-level').textContent, shown: !document.getElementById('ds-end').hidden }));
			A(hall.level === 11 && hall.boss && hall.label.startsWith('The Gearmaw') && hall.brass > 60, 'gearmaw: after the last level (the 10th) its hall is drawn, its 12 health in brass at the top', J(hall));
			A(won.phase === 'won' && won.shown && won.title === 'The Gearmaw is beaten' && won.where === 'The Gearmaw' && b.errors.length === 0, 'gearmaw: breaking it and leaving by the way out wins, and the page says so', J([won, b.errors.slice(0, 2)]));
			await b.ctx.close();
		}
		// ---------- 3c. stage 3: the end of a run
		{
			const e = await open('/descent/?seed=21', { width: 1280, height: 800 });
			await e.settled(); await e.frames(6);
			const hearts = await e.D(() => { const c = document.getElementById('ds-canvas'), k = window.__descent.scale(), d = c.getContext('2d').getImageData(0, 18 * k, 70 * k, 14 * k).data; let red = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 130 && d[i + 2] < 130) red++; return { red, hp: window.__descent.state().p.hp, saved: !!localStorage.getItem(window.__descent.KEY) }; });
			await e.D(async () => { const HM = await import('/descent/js/harm.js'); HM.hurtPlayer(window.__descent.state(), 99, HM.SRC.spikes, { kill: true }); });   // (a test's hand: the rules are tested elsewhere)
			await e.page.waitForFunction(() => window.__descent.ended(), { timeout: 5000 }).catch(() => {});
			await e.frames(3); await e.shot('desktop_dead');
			const end = await e.D(() => ({ gold: document.getElementById('ds-end-gold').textContent, shown: !document.getElementById('ds-end').hidden, title: document.getElementById('ds-end-title').textContent, recap: document.getElementById('ds-end-recap').textContent, level: document.getElementById('ds-end-level').textContent, time: document.getElementById('ds-end-time').textContent, saved: !!localStorage.getItem(window.__descent.KEY), total: window.__descent.state().total }));
			await sleep(200);
			const still = await e.D(() => window.__descent.state().total);
			await e.page.keyboard.press('Enter'); await e.frames(2);   // (Enter does not pause a finished run: it starts the next)
			const fresh = await e.D(() => { const d = window.__descent, s = d.state(); return { phase: s.phase, hp: s.p.hp, hidden: document.getElementById('ds-end').hidden, ended: d.ended(), paused: d.paused(), saved: !!localStorage.getItem(d.KEY), seed: s.seed }; });
			A(hearts.red > 40 && hearts.hp === 4 && hearts.saved, 'hearts: 4 hearts are drawn; the run is saved while it lasts', J(hearts));
			A(end.shown && end.title === 'You died' && end.recap === 'Fell on spikes.' && /Rootworks 1 of 4/.test(end.level) && /^\d+:\d\d$/.test(end.time) && end.gold === '0' && !end.saved && still === end.total, 'end: when the run ends the page says how, how far, how long and the gold; nothing moves; there is no run left to resume', J(end));
			A(fresh.phase === 'play' && fresh.hp === 4 && fresh.hidden && !fresh.ended && !fresh.paused && fresh.saved && fresh.seed !== 21 && e.errors.length === 0, 'end: a key starts a new run', J([fresh, e.errors.slice(0, 2)]));
			await e.ctx.close();
		}
		// ---------- 3b. stage 2: a bomb by the keyboard, a pick-up at your feet
		{
			const b = await open('/descent/?seed=11', { width: 1280, height: 800 });
			await b.settled();
			const rock0 = await b.D(() => { const s = window.__descent.state(); return { bombs: s.p.bombs, things: s.things.length, rock: s.grids[0].count((v) => v === 1) }; });
			await b.page.keyboard.down('ArrowDown'); await b.frames(3); await b.page.keyboard.press('KeyC'); await b.frames(3); await b.page.keyboard.up('ArrowDown');
			const lit = await b.D(() => { const s = window.__descent.state(); return { bombs: s.p.bombs, bomb: s.things.filter((t) => t.k === 'bomb').length }; });
			await b.shot('desktop_bomb');
			await b.page.keyboard.down('ArrowLeft'); await sleep(700); await b.page.keyboard.up('ArrowLeft');
			await b.page.waitForFunction(() => window.__descent.state().fx.some((e) => e.k === 'boom'), { timeout: 6000 }).catch(() => {});
			await b.frames(4); await b.shot('desktop_boom');
			const after = await b.D(() => { const s = window.__descent.state(); return { rock: s.grids[0].count((v) => v === 1), bomb: s.things.filter((t) => t.k === 'bomb').length }; });
			// put a rock at the adventurer's feet (a test's hand), and pick it up with Down + X
			await b.page.waitForFunction(() => window.__descent.state().p.mode === 'ground', { timeout: 8000 }).catch(() => {});
			const hint = await b.D(async () => { const d = window.__descent, s = d.state(); d.pause(); const TH = await import('/descent/js/things.js'); TH.addThing(s, 'rock', s.p.x + 1280, s.p.y + 5632, s.layer); d.tick(2, ''); d.run().keyframe(); const p = d.prompt(); d.resume(); return p; });
			await b.frames(3);
			await b.page.keyboard.down('ArrowDown'); await b.frames(3); await b.page.keyboard.press('KeyX'); await b.frames(3); await b.page.keyboard.up('ArrowDown'); await b.frames(3);
			const holding = await b.D(() => { const s = window.__descent.state(); const th = s.things.find((t) => t.id === s.p.hold); return th ? th.k : null; });
			await b.shot('desktop_carry');
			A(rock0.bombs === 4 && rock0.things >= 10 && lit.bombs === 3 && lit.bomb === 1 && after.bomb === 0 && after.rock < rock0.rock, 'bombs: Down + C sets a bomb at your feet (4 -> 3); it goes off and rock is gone', J([rock0, lit, after]));
			A(/Pick up/.test(hint) && holding === 'rock' && b.errors.length === 0, 'carry: with something at your feet the page says how to pick it up; Down + X does', J([hint, holding, b.errors.slice(0, 2)]));
			// a rolling stone (the Vaults; stones.js) is drawn at rest, shuddering and rolling (a test's hand puts one beside you)
			{
				const drawn = [];
				for (const st of [0, 1, 2]) {
					await b.D(async (st) => { const d = window.__descent, s = d.state(); d.pause(); const TH = await import('/descent/js/things.js'); s.things = s.things.filter((t) => t.k !== 'stone'); const th = TH.addThing(s, 'stone', s.p.x + 1280 + 2 * 4096, s.p.y + 5632, s.layer); th.st = st; th.ax = 30; }, st);
					await b.frames(4); if (st === 2) await b.shot('desktop_stone');
					drawn.push(await b.D(() => window.__descent.state().things.filter((t) => t.k === 'stone').length));
				}
				await b.D(() => { const d = window.__descent, s = d.state(); s.things = s.things.filter((t) => t.k !== 'stone'); d.run().keyframe(); d.resume(); });
				A(J(drawn) === '[1,1,1]' && b.errors.length === 0, 'stones: a rolling stone is drawn in each of its states with no page error', J([drawn, b.errors.slice(0, 2)]));
			}
			// a current (the Cisterns; currents.js) is drawn through its water (a test's hand pours a little beside you and says it runs)
			{
				const wet = await b.D(async () => {
					const d = window.__descent, s = d.state(); d.pause();
					const LQ = await import('/descent/js/liquid.js'), tx = Math.floor(s.p.x / 4096), ty = Math.floor((s.p.y + 5632 - 256) / 4096);
					const keep = { drops: s.drops, currents: s.lvl.currents }; window.__keep = keep;
					s.drops = LQ.noDrops(); LQ.addDrops(s, (tx - 3) * 16, (ty - 1) * 16, (tx + 4) * 16, (ty + 1) * 16, 0); LQ.recount(s);
					s.lvl.currents = [{ x0: tx - 3, x1: tx + 3, y0: ty - 1, y1: ty, dir: 1 }];
					let n = 0; for (let x = tx - 3; x <= tx + 3; x++) for (let y = ty - 1; y <= ty; y++) if (s.wetW[y * s.lvl.w + x] >= 5) n++;
					return n;
				});
				await b.frames(6); await b.shot('desktop_current');
				await b.D(async () => { const d = window.__descent, s = d.state(), LQ = await import('/descent/js/liquid.js'); s.drops = window.__keep.drops; s.lvl.currents = window.__keep.currents; LQ.recount(s); d.run().keyframe(); d.resume(); });
				A(wet === 14 && b.errors.length === 0, 'currents: a current is drawn through its water with no page error', J([wet, b.errors.slice(0, 2)]));
			}
			await b.ctx.close();
		}

		// ---------- 4. exact resume: play on the test's own clock, save, reload
		const before = await t.D(() => { const d = window.__descent; d.pause(); d.tick(240, 'right jump'); d.tick(180, 'left'); d.tick(301, 'right'); d.save(); return { hash: d.hash(), total: d.state().total, raw: localStorage.getItem(d.KEY).length }; });
		const t2 = await open('/descent/', { width: 1280, height: 800 }, t.ctx);
		await t2.frames(4);
		const after = await t2.D(() => { const d = window.__descent; return { hash: d.hash(), total: d.state().total, paused: d.paused(), resumed: d.resumed(), title: document.getElementById('ds-pause-title').textContent, note: document.getElementById('ds-pause-note').textContent, seed: d.state().seed, layer: d.state().layer }; });
		await t2.shot('desktop_resumed');
		A(after.hash === before.hash && after.total === before.total && after.seed === 7 && after.layer === 1, 'resume: after a reload the run is on exactly the same state (hash for hash, behind the same door)', J([before, after.hash, after.total]));
		A(after.paused && after.resumed && after.resumed.drift === null && after.title === 'Welcome back' && /Rootworks 1 of 4/.test(after.note) && before.raw < 20000, 'resume: it opens paused and says so; no drift; the save is small', J([after.paused, after.resumed, after.note, before.raw]));
		await t2.page.keyboard.press('KeyZ'); await t2.frames(3);
		const going = await t2.st(); await sleep(150);
		A(!going.paused && (await t2.st()).total > going.total && t2.errors.length === 0, 'resume: Resume carries on from there');
		const t3 = await open('/descent/?seed=99', { width: 1280, height: 800 }, t.ctx);
		const fresh = await t3.D(() => { const d = window.__descent; return { seed: d.state().seed, total: d.state().total, prev: !!localStorage.getItem(d.KEY_PREV), paused: d.paused() }; });
		A(fresh.seed === 99 && fresh.total < 60 && fresh.prev && !fresh.paused, 'resume: ?seed= starts a new run, and the run before is kept one step back', J(fresh));
		await t.ctx.close();
	}

	// ---------- 5. controller only
	{
		const t = await open('/descent/?seed=7', { width: 1280, height: 800 });
		await t.settled();
		const s0 = await t.st();
		await t.pad(BTN.right, true); await sleep(450); await t.pad(BTN.right, false); await t.frames(3);
		const s1 = await t.st();
		await t.pad(BTN.confirm, true); await sleep(120); const air = await t.st(); await t.pad(BTN.confirm, false);
		await t.settled();
		await t.pad(BTN.cancel, true); await sleep(120); const bottom = await t.st(); await t.pad(BTN.cancel, false);   // the BOTTOM face button is not jump
		await t.pad(BTN.start, true); await t.frames(4); await t.pad(BTN.start, false); await t.frames(4);
		const paused = await t.st();
		const src = await t.D(() => window.__descent.source());
		await t.pad(BTN.confirm, true); await t.frames(4); await t.pad(BTN.confirm, false); await t.frames(4);
		const back = await t.st();
		A(s1.x > s0.x && (air.mode === 'air' || air.y < s1.y) && bottom.mode === 'ground' && paused.paused && src === 'pad' && !back.paused && t.errors.length === 0, 'controller: the d-pad runs, the RIGHT face button (A) jumps and the bottom one does not, Start pauses, A resumes', J([s0.x, s1.x, air.mode, bottom.mode, paused.paused, src, back.paused, t.errors.slice(0, 2)]));
		await t.ctx.close();
	}

	// ---------- 6. touch only: phone landscape, then upright
	for (const [name, vp] of [['landscape', { width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }], ['portrait', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
		const t = await open('/descent/?seed=7', vp);
		await t.settled(); await t.frames(10);
		const lay = await t.D(() => {
			const box = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return { x: b.x, y: b.y, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
			return { on: document.body.classList.contains('ds-touch-on'), canvas: box('#ds-canvas'), stick: box('#ds-stick'), jump: box('.ds-tb-jump'), gear: box('#ds-menu-btn'), overflow: document.documentElement.scrollWidth - innerWidth, vw: innerWidth, vh: innerHeight };
		});
		await t.shot('phone_' + name);
		const inView = (b) => b.x >= 0 && b.y >= 0 && b.r <= lay.vw + 1 && b.b <= lay.vh + 1 && b.w >= 40 && b.h >= 40;
		A(lay.on && inView(lay.stick) && inView(lay.jump) && inView(lay.gear) && lay.overflow <= 1 && lay.canvas.w <= lay.vw + 1, `touch ${name}: the thumb pad, Jump and the gear are on screen and big enough to tap; nothing is wider than the screen`, J(lay));
		if (name === 'portrait') A(lay.stick.y >= lay.canvas.b - 1 && lay.jump.y >= lay.canvas.b - 1 && lay.canvas.b <= lay.vh * 0.62, 'touch portrait: the controls sit under the view', J([lay.canvas.b, lay.stick.y, lay.jump.y]));
		const s0 = await t.st();
		const [sx, sy, sw] = await centre(t.page, '#ds-stick');
		await t.page.touchscreen.touchStart(sx + sw * 0.32, sy); await sleep(450); await t.page.touchscreen.touchEnd(); await t.frames(3);
		const s1 = await t.st();
		const [jx, jy] = await centre(t.page, '.ds-tb-jump');
		await t.page.touchscreen.touchStart(jx, jy); await sleep(120); const air = await t.st(); await t.page.touchscreen.touchEnd();
		await t.settled();
		const [gx, gy] = await centre(t.page, '#ds-menu-btn');
		await t.page.touchscreen.tap(gx, gy); await t.frames(4);
		const paused = await t.st();
		const [rx, ry] = await centre(t.page, '#ds-resume');
		await t.page.touchscreen.tap(rx, ry); await t.frames(4);
		const back = await t.st();
		const [bx2, by2] = await centre(t.page, '.ds-tb-bomb');
		await t.page.touchscreen.tap(bx2, by2); await t.frames(4);
		const bombs = await t.D(() => window.__descent.state().p.bombs);
		A(bombs === 3, `touch ${name}: the bomb button throws a bomb`, String(bombs));
		A(s1.x > s0.x && (air.mode === 'air' || air.y < s1.y) && paused.paused && !back.paused && t.errors.length === 0, `touch ${name}: the thumb pad runs, Jump jumps, the pause button pauses, Resume resumes`, J([s0.x, s1.x, air.mode, paused.paused, back.paused, t.errors.slice(0, 2)]));
		await t.ctx.close();
	}
	// ---------- 7. hit-stop: a blow holds the picture for 3 frames; the How to play panel turns it off; it is remembered
	{
		const t = await open('/descent/?seed=7', { width: 1280, height: 800 });
		await t.settled();
		const bite = () => t.D(async () => {
			const d = window.__descent, s = d.state(), TH = await import('/descent/js/things.js'), MV = await import('/descent/js/move.js');
			s.p.inv = 0; s.p.hp = 4;
			const before = d.hitStop().stops, hp = s.p.hp;
			TH.addThing(s, 'rat', s.p.x + (MV.M.W >> 1), s.p.y + MV.height(s.p), s.layer);
			const seen = [];   // each frame: [ticks so far, frames the picture still holds]
			await new Promise((r) => { let k = 0; const f = () => { seen.push([s.total, d.hitStop().hold]); if (++k >= 40) r(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
			s.things = s.things.filter((x) => !TH.KINDS[x.k].creature);
			return { hurt: s.p.hp < hp, stops: d.hitStop().stops - before, seen };
		});
		const on = await bite(), holds = on.seen.filter((f) => f[1] > 0);
		A(on.hurt && on.stops >= 1 && holds.length >= 1 && holds.every((f) => f[0] === holds[0][0] || on.stops > 1) && on.seen[on.seen.length - 1][0] > on.seen[0][0] + 20, 'hit-stop: bitten, the picture holds (no tick passes) and then the game goes on', J([on.hurt, on.stops, holds.slice(0, 4)]));
		await t.page.keyboard.press('Enter'); await t.frames(3);
		await t.page.keyboard.press('ArrowDown'); await t.frames(2); await t.page.keyboard.press('KeyZ'); await t.frames(2);   // How to play
		await t.page.keyboard.press('ArrowDown'); await t.frames(2);
		const at = await t.D(() => document.querySelector('.ds-focus').id);
		await t.page.keyboard.press('KeyZ'); await t.frames(2);
		const off = await t.D(() => ({ label: document.getElementById('ds-stop-btn').textContent, kept: localStorage.getItem('magepunk_descent_hitstop_v1'), on: window.__descent.hitStop().on }));
		A(at === 'ds-stop-btn' && off.label === 'Hit-stop: Off' && off.kept === '0' && off.on === false, 'hit-stop: the keys reach its switch in How to play and turn it off; it is remembered', J([at, off]));
		await t.page.keyboard.press('KeyX'); await t.frames(2); await t.page.keyboard.press('Enter'); await t.frames(3);
		const quiet = await bite();
		A(!(await t.st()).paused && quiet.hurt && quiet.stops === 0 && quiet.seen.every((f) => f[1] === 0), 'hit-stop: off, a bite holds nothing', J([quiet.hurt, quiet.stops]));
		A(t.errors.length === 0, 'hit-stop: no errors', J(t.errors.slice(0, 2)));
		await t.ctx.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
