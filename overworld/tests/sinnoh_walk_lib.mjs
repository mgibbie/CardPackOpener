// sinnoh_walk_lib.mjs — a walker for the overworld: it plans a way over the maps and takes it one real key press at a
// time, through the game's own keyboard handlers, reading what is said and fighting what it meets (Plans/SINNOH_PLAN.md
// stage 5). Used by sinnoh_walk_test.mjs and unova_walk_test.mjs.
//
//   planner (here, in node)   the shortest way over (map, x, y, on the water or not): steps, ledges, doors, map edges,
//                             and the obstacles a field move clears once the walker may use it. Maps it has not stood on
//                             come from their files (tools/audit_tile_reach.mjs loadMap); a map it is on, or has been on
//                             since the story last moved, comes from the running game (its people, its shut doors).
//   feet (in the page)        a held arrow key per tile, Z at people, X / Z through menus and dialogs
//   clock (in the page)       the game's clock runs on frames it is given, not on the wall's: 50 ms of game time per frame,
//                             frames one after another. While something is loading it runs at the wall's pace, so the
//                             game's own "this is taking too long" rescues mean what they mean for a player.
//
// Not played: wild grass (its rolls are switched off) and battles, which are won as they begin. What it proves is the
// road: every scene ends, every door opens when it should, and nothing opens early.
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { loadMap, behaviorAt, walkable, heightAfter } from '../../tools/audit_tile_reach.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
export const sleep = ms => new Promise(r => setTimeout(r, ms));
const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const ARROW = { 0x62: 'right', 0x63: 'left', 0x64: 'up', 0x65: 'down' };
const JUMP = { 0x38: 'right', 0x39: 'left', 0x3A: 'up', 0x3B: 'down' }, CORNER = { 0xEC: 'right', 0xED: 'left' };   // (a corner ledge: down, or to its side)
const hops = (b, d) => JUMP[b] === d || !!CORNER[b] && (d === 'down' || d === CORNER[b]);
const STAIR = { 0xE8: ['right', 1], 0xE9: ['left', 1], 0xEA: ['right', -1], 0xEB: ['left', -1] };   // (engine.js MB_STAIRS)
const COUNTER = 0x80;
const SLIDE = b => ({ 0x44: 'right', 0x45: 'left', 0x46: 'up', 0x47: 'down' })[b];   // (forced_moves.js, the kind that carries you its own way)
const ICE = m => m.layout.game === 'firered' ? 0x23 : 0x20;   // (forced_moves.js)
const water = b => b >= 0x10 && b <= 0x1B;
const CUTS = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/cut_blocks.json'), 'utf8')).maps || {}; } catch { return {}; } })();   // the trees that are blocks of the map (CRYSTAL's and UNOVA's)
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };

// ---------- the page side ----------
/** The clock (see above). Runs before any of the page's own code. */
function clockShim() {
	const R = { now: performance.now.bind(performance), date: Date.now.bind(Date), fetch: window.fetch.bind(window) };
	const d0 = R.date(), t0 = R.now();
	let vt = t0, real = t0, id = 1, loads = 0, calm = 0, turbo = false;
	const timers = new Map(), frames = new Map();
	const W = window.__walk = { frames: 0, get loads() { return loads; }, get turbo() { return turbo; }, set turbo(v) { turbo = !!v; real = R.now(); }, now: () => vt };
	performance.now = () => vt;
	Date.now = () => Math.floor(d0 + (vt - t0));
	const add = (fn, ms, every, args) => { const k = id++; timers.set(k, { fn, at: vt + Math.max(0, +ms || 0), every: every ? Math.max(1, +ms || 1) : 0, args }); return k; };
	window.setTimeout = (fn, ms, ...a) => add(fn, ms, false, a);
	window.setInterval = (fn, ms, ...a) => add(fn, ms, true, a);
	window.clearTimeout = window.clearInterval = k => { timers.delete(k); };
	window.requestAnimationFrame = fn => { const k = id++; frames.set(k, fn); return k; };
	window.cancelAnimationFrame = k => { frames.delete(k); };
	const held = p => { loads++; const off = () => { loads--; calm = 0; }; p.then(off, off); return p; };
	window.fetch = (...a) => held(R.fetch(...a).then(r => { held(r.clone().arrayBuffer().catch(() => {})); return r; }));
	const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
	Object.defineProperty(HTMLImageElement.prototype, 'src', { ...src, set(v) {
		let on = true; loads++; const off = () => { if (on) { on = false; loads--; calm = 0; } };
		this.addEventListener('load', off, { once: true }); this.addEventListener('error', off, { once: true });
		src.set.call(this, v); if (this.complete) off();
	} });
	const run = (fn, a) => { try { if (typeof fn === 'function') fn(...a); } catch (e) { window.dispatchEvent(new ErrorEvent('error', { message: String(e && e.message || e), error: e })); } };
	const pump = () => {
		const now = R.now(), gap = now - real;
		const fast = turbo && !loads && ++calm > 3;
		if (fast) vt += 50; else { if (gap < 8) { wait(8 - gap); return; } vt += Math.min(gap, 100); }
		real = now; W.frames++;
		for (const [k, t] of [...timers].filter(([, t]) => t.at <= vt).sort((a, b) => a[1].at - b[1].at)) {
			if (!timers.has(k)) continue;
			if (t.every) t.at = vt + t.every; else timers.delete(k);
			run(t.fn, t.args);
		}
		const due = [...frames]; frames.clear();
		for (const [, fn] of due) run(fn, [vt]);
		next();
	};
	const ch = new MessageChannel(); ch.port1.onmessage = pump;
	const next = () => ch.port2.postMessage(0);
	const w = new MessageChannel(); let until = 0;   // (a short real wait without the page's timers)
	w.port1.onmessage = () => { if (R.now() >= until) pump(); else w.port2.postMessage(0); };
	const wait = ms => { until = R.now() + ms; w.port2.postMessage(0); };

	next();
}

/** The feet: window.__feet, once the game is up. */
function feetShim() {
	const F = window.__feet = {}, KEY = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', z: 'KeyZ', x: 'KeyX', shift: 'ShiftLeft', v: 'KeyV' };
	const VAL = { KeyZ: 'z', KeyX: 'x', ShiftLeft: 'Shift', KeyV: 'v' };
	const key = (type, k) => { const code = KEY[k] || k; window.dispatchEvent(new KeyboardEvent(type, { code, key: VAL[code] || code, shiftKey: false, bubbles: true, cancelable: true })); };
	const frame = (n = 1) => new Promise(r => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
	F.frame = frame;
	const tap = async (k, n = 3) => { key('keydown', k); await frame(1); key('keyup', k); await frame(n); };
	F.tap = tap;
	const ow = () => window.__ow, busy = () => ow().gateReport().blockedBy;
	F.busy = busy;
	let mods = null;
	const M = async () => (mods ||= { choice: (await import('/overworld/choice.js')).choiceMenu, ev: await import('/overworld/events.js'), badges: await import('/overworld/badges.js'), S: (await import('/overworld/ow_state.js')).S, keys: await import('/overworld/ow_menukeys.js'), options: (await import('/overworld/ow_menustate.js')).optionsMenu });
	F.where = () => { const p = ow().player, m = ow().world.current; return { map: m.map.id, name: m.name, x: p.tx, y: p.ty, surf: !!p.surfing, elev: p.elev, facing: p.facing }; };
	/** What the running game says of this map: what can be stood on, who stands where. */
	F.snap = async () => {
		const { S } = await M();
		const { world, player, npcs, items } = ow(), L = world.current.layout, rows = [];
		const wander = new Set(npcs.list.filter(n => !n.hidden && (n.axis || n.moving || /WANDER|WALK/.test(n.ev?.movement_type || ''))).map(n => n.tx + ',' + n.ty));
		for (let y = 0; y < L.height; y++) {
			const row = [];
			for (let x = 0; x < L.width; x++) {
				const o = items.fieldObjAt(x, y) || (items.balls.some(b => b.tx === x && b.ty === y && !b.hidden && !b.scripted) ? { kind: 'ball' } : null), here = x === player.tx && y === player.ty;
				// a: open floor (or water, for a surfer); o: what stands on it that a field move clears; n: someone who stays there
				row.push([world.isPassable(x, y) ? 1 : 0, world.behaviorAt(x, y) || 0, o ? o.kind : 0, !here && !o && !wander.has(x + ',' + y) && player.blocked(x, y) ? 1 : 0]);
			}
			rows.push(row);
		}
		return { map: world.current.map.id, w: L.width, h: L.height, rows, walls: [...(world.current.map.sideWalls || [])],
			warps: world.warps.map(w => ({ x: w.x, y: w.y, dest_map: w.dest_map, dest_warp_id: w.dest_warp_id, inert: !!w.inert || !world.warpAt(w.x, w.y), ...(w.dest_map === 'MAP_DYNAMIC' && S.dynamicWarp ? { to: S.dynamicWarp } : {}) })) };
	};
	F.state = async (region = 'SINNOH') => {
		const { ev, badges } = await M(), Bag = await import('/overworld/bag.js'), st = JSON.parse(localStorage.getItem('magepunk_story') || '{}');
		const vars = Object.entries(st.vars || {}).filter(([k]) => !/^VAR_(TEMP|0x|RESULT|OBJ_GFX|FACING)/.test(k)).sort();
		return { ...F.where(), bike: ['bicycle', 'machbike', 'acrobike'].some(b => Bag.count(b) > 0), story: +ev.getVar('VAR_SINNOH_STORY') || 0, badges: badges.count(region), own: badges.list(region).filter(b => b.earned).map(b => b.id), sign: JSON.stringify([vars, Object.keys(st.flags || {}).filter(k => st.flags[k]).sort(), badges.count(region)]) };
	};
	/** Let whatever is on go on to its end: read, answer, fight. `pick`: [[words of the question, row]], else the first row. */
	const menuUp = () => mods.keys.canvasMenuOpen() && (mods.options.open && mods.options.mode || 'menu');   // (asked without a wait: a line that opened meanwhile would be read past, unheard)
	F.settle = async ({ pick = [], max = 6000, win = 'victory' } = {}) => {
		const { choice } = await M(), g = ow(), log = { says: [], menus: [], battles: [], waited: {}, stuck: null };
		let idle = 0, same = 0, was = '', fought = null;
		for (let i = 0; i < max; i++) {
			while (window.__hold) await frame(1);   // (a picture is being taken)
			const by = busy();
			if (!by && !g.player.moving) { if (++idle > 6) return log; await frame(1); continue; }
			idle = 0; log.waited[by || 'moving'] = (log.waited[by || 'moving'] || 0) + 1;
			const text = g.dialog.blocking ? (g.dialog.pages || []).flat().join(' ') : '';
			const now = [by, text, choice.open && choice.prompt, g.battle.active && g.battle.active.foe?.speciesId, g.player.px, g.player.py, g.world.current.name].join('|');
			same = now === was ? same + 1 : 0; was = now;
			if (same > 900) { log.stuck = { by, text, where: F.where(), cutscene: String(g.cutscene.label || '') }; return log; }
			if (g.battle.active) {
				const a = g.battle.active; await frame(12);
				if (g.battle.active !== a) continue;
				if (a === fought) { g.battle.finish(win); await frame(4); continue; }   // (it takes a while to close)
				fought = a; const foes = (a.foeParty || a.foes || [a.foe, a.foeAlly]).filter(Boolean).map(m => [m.speciesId, m.level]);
				log.battles.push({ name: a.info?.displayName || null, kind: a.info?.kind || null, trainer: !!a.isTrainer, double: !!a.double, foes, lead: Math.max(...g.party.map(m => m.level)), partner: a.partner?.name || null });
				g.battle.finish(win); await frame(4); continue;
			}
			if (choice.open) {
				const row = (pick.find(([re]) => new RegExp(re, 'i').test(choice.prompt || '') || choice.options.some(o => new RegExp(re, 'i').test(String(o?.text ?? o)))) || [])[1];
				const to = row === 'x' ? -1 : typeof row === 'string' ? choice.options.findIndex(o => new RegExp(row, 'i').test(String(o?.text ?? o))) : row ?? choice.idx;
				log.menus.push([choice.prompt, choice.options.map(o => o?.text ?? o), to]);
				if (to < 0) { await tap('x'); continue; }
				for (let k = 0; k < 30 && choice.idx !== to; k++) await tap(choice.idx < to ? 'down' : 'up', 1);
				await tap('z'); continue;
			}
			if (text && log.says.at(-1) !== text) log.says.push(text);
			if (by === 'cutscene' && same > 6 && menuUp()) { await tap(menuUp() === 'credits' ? 'z' : 'x'); continue; }   // (a menu of the game its script waits for; the credits are read to the end)
			if (/canvasMenu/.test(by || '') && !g.starterMenu.open) { log.menus.push([by]); await tap('x'); continue; }
			if (by === 'dialog' && /X = No/.test(text) && pick.some(([re, row]) => row === 'x' && new RegExp(re, 'i').test(log.says.slice(-3).join(' ')))) { await tap('x', 1); continue; }   // (a yes or no: X says no)
			if (by === 'dialog' || by === 'evolution' || g.dialog.blocking || g.starterMenu.open) { await tap('z', 1); continue; }
			await frame(1);
		}
		log.stuck = { by: busy(), where: F.where(), why: 'no end' };
		return log;
	};
	/** One field move at what is ahead, from the POKéMON that knows it, as the party menu does it. */
	const MOVES = { cut: 'cut', rock: 'rocksmash', climb: 'rockclimb', surf: 'surf', waterfall: 'waterfall', boulder: 'strength' };
	F.use = async kind => {
		if (kind === 'ball') { await tap('z', 2); return F.settle({}); }   // (an item in the way: picked up)
		const id = MOVES[kind], g = ow(), mon = g.party.find(m => (m.moves || []).some(v => v.id === id));
		if (!mon) return { says: ['nobody knows ' + id] };
		g.useFieldMove(id, mon); await frame(1);
		return F.settle({});
	};
	/** A field move that opens a menu, as the party menu does it: the menu is the caller's to answer. */
	F.move = async id => { const g = ow(), mon = g.party.find(m => (m.moves || []).some(v => v.id === id)); g.useFieldMove(id, mon); await frame(4); };
	/** Turn to face a side without stepping if it is shut; a step if it is open. */
	F.turn = async d => { if (ow().player.facing !== d) await tap(d, 2); };
	/** Take these steps. -> how many were taken, and why it stopped */
	const STEEP = s => s.d === 'up' && ow().world.behaviorAt(s.x, s.y) === 0xD0;
	F.go = async steps => {
		let rode = false;
		const g = ow(), p = g.player, out = { took: 0, stop: null, log: [] };
		key('keydown', 'shift');
		try {
			for (let n = 0; n < steps.length; n++) {
				const s = steps[n];
				for (let i = 0; i < 40 && p.moving; i++) await frame(1);
				if (busy()) { out.stop = 'busy'; return out; }
				if (s.use) {
					key('keyup', 'shift');
					await F.turn(s.d);
					const l = await F.use(s.use); out.log.push(l); key('keydown', 'shift');
					if (l.stuck) { out.stop = 'stuck'; return out; }
					if (!['cut', 'rock', 'ball', 'boulder'].includes(s.use)) { out.took++; if (p.tx !== s.x || p.ty !== s.y) { out.stop = 'elsewhere'; return out; } continue; }
					for (let i = 0; i < 40 && p.moving; i++) await frame(1);
					if (s.push && p.tx === s.x && p.ty === s.y) { out.took++; continue; }   // (to turn to it was to shove it)
				}
				if (s.slide && s.use) {   // (the item was all that held you there: you slide on by yourself)
					for (let i = 0; i < 900 && (p.moving || i < 10); i++) await frame(1);
					if (p.tx === s.x && p.ty === s.y) { out.took++; continue; }
				}
				if (STEEP(s) && !p.biking) { key('keyup', 'shift'); await F.ride(true); key('keydown', 'shift'); rode = true; } else if (rode && !STEEP(s)) { rode = false; await F.ride(false); }
				const at = p.tx + ',' + p.ty, map = g.world.current.name; let moved = false;
				if (STEEP(s)) {   // a slope: Up is held till you are over the top of it, for letting go has you back at the bottom
					while (n + 1 < steps.length && STEEP(steps[n])) n++;
					const over = steps[n]; out.took++;
					key('keydown', 'up'); for (let i = 0; i < 600 && p.ty > over.y && !busy() && g.world.current.name === map; i++) await frame(1); key('keyup', 'up');
					for (let i = 0; i < 200 && p.moving; i++) await frame(1);
					if (p.tx !== over.x || p.ty !== over.y) { out.stop = 'elsewhere'; return out; }
					continue;
				}
				for (let tries = 0; tries < 12 && !moved; tries++) {
					key('keydown', s.d);
					for (let i = 0; i < 5 && !moved; i++) { await frame(1); moved = p.moving || p.tx + ',' + p.ty !== at || g.world.current.name !== map || !!busy(); }
					key('keyup', s.d);
					if (moved) break;
					const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[s.d];
					if (!g.npcs.list.some(n => !n.hidden && (n.covers(p.tx + dx, p.ty + dy) || n.covers(s.x, s.y)))) break;
					await frame(20);   // (someone is walking about there: let them pass)
				}
				if (!moved) { out.stop = 'refused'; out.why = p.moveOutcome; out.at = [p.tx, p.ty]; return out; }
				for (let i = 0; i < 40 && p.moving; i++) await frame(1);
				if (s.slide) for (let i = 0; i < 900 && (p.moving || p.tx !== s.x || p.ty !== s.y) && !busy() && g.world.current.name === map; i++) await frame(1);
				if (p.tx + ',' + p.ty !== at) out.took++;
				if (busy()) { out.stop = 'busy'; return out; }
				if (g.world.current.name !== map) { out.stop = 'map'; return out; }
				if (p.tx !== s.x || p.ty !== s.y) { out.stop = 'elsewhere'; return out; }
			}
			out.stop = 'done'; return out;
		} finally { key('keyup', 'shift'); }
	};
	/** Where someone stands now: by the script they run, or their number on the map. */
	F.find = who => { const n = [...ow().npcs.list, ...ow().trainers.list, ...ow().items.scriptedBalls()].find(n => !n.hidden && (typeof who === 'number' ? +n.ev?.local_id === who || n.localId === who : new RegExp(who).test(n.ev?.script || ''))); return n ? [n.tx, n.ty] : null; };
	F.talk = async (d, opts) => { const g = ow(), was = [g.player.tx, g.player.ty].join(); await F.turn(d); for (let i = 0; i < 40 && g.player.moving; i++) await frame(1); if ([g.player.tx, g.player.ty].join() !== was) return { says: [], menus: [], battles: [], silent: true, onto: true }; await tap('z', 2); if (!busy() && !g.dialog.blocking) return { says: [], menus: [], battles: [], silent: true }; return F.settle(opts || {}); };
	/** On the bike, or off it: the bike key. -> whether it is as asked */
	F.ride = async on => { const p = ow().player; if (!!p.biking !== on) { await tap('v', 4); } return !!p.biking === on; };
	F.press = async (k, opts) => { await tap(k, 2); return F.settle(opts || {}); };
}

// ---------- the browser ----------
export async function startGame({ port, party, story, bag = {}, at, region = 'johkanto', badges = null, shots = null, serve = null, saved = null }) {
	const STATE = { username: 'walker', friendCode: 'WALKER', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
	const server = http.createServer(async (req, res) => {
		const u = decodeURIComponent(req.url.split('?')[0]);
		if (u === '/api/mp') { for await (const _ of req) { } res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
		const own = serve && serve(u); if (own != null) { res.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'text/plain' }); res.end(own); return; }
		const f = u === '/' ? '/index.html' : u;
		fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'max-age=600' }); res.end(d); });
	});
	await new Promise(r => server.listen(port, r));
	const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 600000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--mute-audio'] });
	const page = await browser.newPage(); page.errors = [];
	await page.setViewport({ width: 480, height: 320 });
	page.on('pageerror', e => page.errors.push(e.message));
	await page.evaluateOnNewDocument(clockShim);
	await page.evaluateOnNewDocument((st, party, story, region, at, saved) => {
		if (localStorage.getItem('magepunk_mp_token_v1')) return;
		if (saved) { for (const [k, v] of Object.entries(saved)) localStorage.setItem(k, v); if (saved.magepunk_mp_token_v1) return; }
		const set = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
		set('magepunk_mp_token_v1', 'walker-token'); set('magepunk_mp_state_v1', st); if (saved) return;   // (a save kept without its sign-in)
		set('magepunk_party_v1', party); set('magepunk_region', region);
		set('magepunk_settings', { textSpeed: 'instant', battleAnim: 'off' }); set('magepunk_story', story); set('magepunk_pos_v1', at);
	}, STATE, party, story, region, at, saved);
	const up = async url => {
		if (url) await page.goto(url, { waitUntil: 'domcontentloaded' }); else await page.reload({ waitUntil: 'domcontentloaded' });
		const t0 = Date.now(); let ok = false;
		while (!ok && Date.now() - t0 < 90000) { ok = await page.evaluate(() => !!(window.__ow && window.__ow.world?.current && window.__ow.battle?.data)).catch(() => false); if (!ok) await sleep(150); }
		if (!ok) throw new Error('the game did not start');
		await sleep(1500);
		await page.evaluate(feetShim);
		await page.evaluate(() => { window.__ow.encounters.roll = () => null; window.__walk.turbo = true; });
	};
	await up(`http://localhost:${port}/overworld/index.html`);
	if (!saved) await page.evaluate(async (bag, badges) => { const B = await import('/overworld/bag.js'); for (const [k, n] of Object.entries(bag)) if (!B.count(k)) B.addItem(k, n); if (badges) { const b = await import('/overworld/badges.js'); for (const r of badges) { for (const x of b.list(r)) b.earn(r, x.id); b.crown(r); } } }, bag, badges);
	return { page, browser, port, shots, reload: () => up(null), save: () => page.evaluate(() => ({ ...localStorage })), close: async () => { await browser.close(); server.close(); } };
}

// ---------- the planner ----------
// the two doors whose far side the story sets (their maps' SNLakeWarp and SNExitWarp): LAKE VALOR lies dry at story 31
const DYNAMIC = {
	MAP_SINNOH_VALOR_LAKEFRONT: story => (story === 31 ? ['MAP_SINNOH_LAKE_VALOR_DRAINED', 2] : ['MAP_SINNOH_LAKE_VALOR', 0]),
	MAP_SINNOH_LAKE_VALOR_CAVERN: story => (story === 31 ? ['MAP_SINNOH_LAKE_VALOR_DRAINED', 1] : ['MAP_SINNOH_LAKE_VALOR', 2]),
};
export class Walker {
	constructor(game, { log = () => { }, moves = {}, region = 'SINNOH' } = {}) {
		this.g = game; this.region = region; this.page = game.page; this.log = log;
		this.moves = moves;            // field moves the party knows -> badges its use takes
		this.snaps = new Map();        // map id -> what the running game said of it
		this.shut = new Map();         // "map:x,y,dir" / "map:x,y" -> why, since the story last moved
		this.sign = null; this.battles = []; this.says = []; this.stats = { steps: 0, plans: 0, maps: new Set() };
	}
	feet(name, ...args) { return this.page.evaluate((n, a) => window.__feet[n](...a), name, args); }
	async state() {
		const s = await this.feet('state', this.region);
		if (s.sign !== this.sign) { if (this.sign) { const [a, b] = [this.sign, s.sign].map(t => { const [v, f, n] = JSON.parse(t); return new Set([...v.map(x => x.join('=')), ...f, 'badges ' + n]); }); this.log('  now: ' + [...b].filter(x => !a.has(x)).concat([...a].filter(x => !b.has(x)).map(x => '-' + x)).join(' ').slice(0, 300)); } const kept = t => (t || '').replace(/"FLAG_TEMP_[^"]*",?/g, ''), moved = kept(s.sign) !== kept(this.sign);   // (who stands where on THIS map, forgotten as one leaves it, opens no shut way)
			this.sign = s.sign; if (moved) { this.snaps.clear(); this.shut.clear(); } else this.snaps.delete(s.map); }
		this.stats.maps.add(s.map);
		return this.at = s;
	}
	note(l) { if (!l) return; for (const x of Array.isArray(l) ? l : [l]) { this.battles.push(...(x.battles || []).map(b => ({ ...b, map: this.at?.map, badges: this.at?.badges }))); this.says.push(...(x.says || [])); for (const s of x.says || []) this.log('  “' + s.replace(/\s+/g, ' ').slice(0, 150) + '”'); for (const b of x.battles || []) this.log('  battle: ' + (b.name || 'wild') + ' ' + JSON.stringify(b.foes)); for (const m of x.menus || []) this.log('  menu: ' + JSON.stringify(m).slice(0, 160)); if (x.stuck) this.log('  STUCK ' + JSON.stringify(x.stuck)); } }
	async settle(opts) { const l = await this.feet('settle', opts || {}); this.note(l); return l; }
	/** [open, behaviour, obstacle, someone there] of a cell, or null off the map */
	cell(m, x, y) {
		const s = this.snaps.get(m.id);
		if (s) return x >= 0 && y >= 0 && x < s.w && y < s.h ? s.rows[y][x] : null;
		if (x < 0 || y < 0 || x >= m.layout.width || y >= m.layout.height) return null;
		let c = m.cells ||= new Map(); const k = x + ',' + y; if (c.has(k)) return c.get(k);
		if (!m.objs) {
			m.objs = new Map((m.map.climb || []).map(([x, y]) => [x + ',' + y, 'climb']));
			for (const o of m.map.object_events || []) { const g = o.graphics_id || ''; const kind = /CUTTABLE_TREE/.test(g) ? 'cut' : /BREAKABLE_ROCK/.test(g) ? 'rock' : /PUSHABLE_BOULDER|_BOULDER$/.test(g) ? 'boulder' : null; if (kind) m.objs.set(+o.x + ',' + +o.y, kind); }
			for (const [cx, cy] of CUTS[m.id] || []) m.objs.set(cx + ',' + cy, 'cut');
		}
		const v = [walkable(m, x, y) ? 1 : 0, behaviorAt(m, x, y), m.objs.get(k) || 0, 0]; c.set(k, v); return v;
	}
	/** What the running game says of the map it stands on, kept until the story moves. */
	async lookRound() { const s = await this.feet('snap'), m = loadMap(s.map); this.snaps.set(s.map, s); if (m && s.walls.length + (m.layout.side_walls || []).length) { m.layout.side_walls ||= []; m.walls = new Map(s.walls); } return s; }
	/** (a door only while its square is a certain block, `on`: engine.js warpAt) */
	warps(m) { return this.snaps.get(m.id)?.warps || (m.doors ||= m.warps.map(w => (w.on && !w.on.includes(m.layout.map[w.y]?.[w.x] & 0xFFF) ? { ...w, inert: true } : w))); }
	can(move) { if (move === 'ball') return true; if (move === 'boulder' && this.noShove) return false; const need = this.moves[move]; return need != null && (this.at?.badges || 0) >= need; }
	/** The cheapest way from here to `goal(map, x, y)`: its steps, or null. */
	plan(goal, { limit = null } = {}) {
		this.stats.plans++;
		const start = this.at, m0 = loadMap(start.map), buckets = [[]], seen = new Map();
		const K = (m, x, y, s, e, p) => m.id + ':' + x + ',' + y + (s ? 's' : '') + '^' + e + (p ? '>' + p : '');
		const push = (cost, st) => { (buckets[cost] ||= []).push(st); };
		push(0, { m: m0, x: start.x, y: start.y, s: start.surf, e: start.elev || 0, from: null, step: null });
		for (let c = 0; c < buckets.length; c++) {
			const b = buckets[c]; if (!b) continue;
			for (const st of b) {
				const k = K(st.m, st.x, st.y, st.s, st.e, st.p); if (seen.has(k)) continue; seen.set(k, st);
				if (goal(st.m.id, st.x, st.y) && !st.passing) { const way = []; for (let s = st; s.step; s = s.from) way.push(s.step); return way.reverse(); }
				const { m, x, y, s, e } = st, here = this.cell(m, x, y), wps = this.warps(m);
				const land = (d, nx, ny, extra = {}, cost = 1) => {
					if (this.avoid?.has(m.id + ':' + nx + ',' + ny)) return;
					const up = s && m.layout.side_walls ? e : heightAfter(m, x, y, e, m, nx, ny); if (up == null) return;   // (a surfer goes by CRYSTAL's side walls: engine.js tryMove)
					if (this.shut.has(m.id + ':' + nx + ',' + ny) || this.shut.has(m.id + ':' + x + ',' + y + ',' + d)) return;
					const w = wps.find(w => w.x === nx && w.y === ny && !w.inert), nb = this.cell(m, nx, ny)?.[1];
					const step = { d, x: nx, y: ny, map: m.id, ...extra };
					if (w && !(ARROW[nb] && ARROW[nb] !== d)) { go(d, w, step, cost); return; }
					push(c + cost, { m, x: nx, y: ny, s: extra.s ?? s, e: up, from: st, step });
				};
				const go = (d, w, step, cost) => {
					if (goal(m.id, w.x, w.y)) { push(c + cost, { m, x: w.x, y: w.y, s: false, e, from: st, step: { ...step, door: true } }); return; }
					if (limit && !limit(w.dest_map)) return;
					const [dest, num] = w.dest_map === 'MAP_DYNAMIC' ? (w.to ? [w.to.map, w.to.warp ?? w.to] : DYNAMIC[m.id]?.(this.at.story) || []) : [w.dest_map, parseInt(w.dest_warp_id, 10)];
					const to = /^MAP_/.test(dest || '') ? loadMap(dest) : null, dw = typeof num === 'object' ? num : to?.warps[num];
					if (dw) push(c + cost + 1, { m: to, x: dw.x, y: dw.y, s: false, e: 0, from: st, step: { ...step, leaves: true } });
				};
				if (!here && !wps.some(w => w.x === x && w.y === y)) continue;
				// standing on an arrow: pushing its way takes it
				const on = here && ARROW[here[1]] && wps.find(w => w.x === x && w.y === y && !w.inert);
				if (on) { const d = ARROW[here[1]]; if (!this.shut.has(m.id + ':' + x + ',' + y + ',' + d)) go(d, on, { d, x, y, map: m.id }, 1); }
				for (const d of ['up', 'down', 'left', 'right']) {
					const [dx, dy] = DIR[d], nx = x + dx, ny = y + dy, n = this.cell(m, nx, ny);
					if (this.shut.has(m.id + ':' + x + ',' + y + ',' + d)) continue;
					if (!n) {   // off the edge: a door past the last row, or the map that joins here
						if (wps.some(w => w.x === nx && w.y === ny && !w.inert)) { land(d, nx, ny); continue; }
						const a = this.across(m, nx, ny); if (!a || (limit && !limit(a[0].id))) continue;
						const q = this.cell(a[0], a[1], a[2]); if (!q || !q[0] || q[3] || q[2]) continue;
						if (water(q[1]) && !s) continue;
						if (this.shut.has(a[0].id + ':' + a[1] + ',' + a[2])) continue;
						const up = heightAfter(m, x, y, e, a[0], a[1], a[2], d); if (up == null) continue;
						push(c + 1, { m: a[0], x: a[1], y: a[2], s: s && water(q[1]), e: up, from: st, step: { d, x: a[1], y: a[2], map: m.id, leaves: true } });
						continue;
					}
					if (here && hops(here[1], d) || hops(n[1], d)) {
						const l = this.cell(m, x + dx * 2, y + dy * 2);
						if (l && l[0] && !l[3] && !l[2]) { land(d, x + dx * 2, y + dy * 2, { s: s && water(l[1]) }); continue; }
					}
					// diagonal stairs, where the way straight on is shut: two across and one up or down
					const stair = !s && here && STAIR[here[1]];
					if (stair && stair[0] === d && (!n[0] || heightAfter(m, x, y, e, m, nx, ny) == null)) {
						const l = this.cell(m, x + dx * 2, y + stair[1]);
						if (l && l[0] && !l[3] && !l[2]) land(d, x + dx * 2, y + stair[1]);
						continue;
					}
					if (n[3]) continue;
					const door = (x, y) => wps.some(w => w.x === x && w.y === y && !w.inert);
					if (n[0] && n[1] === ICE(m) && (!n[2] || n[2] === 'ball') && !door(nx, ny)) {   // ice: on to where something stops you
						let ex = nx, ey = ny, q = n;
						while (q[1] === ICE(m) && !door(ex, ey)) { const o = this.cell(m, ex + dx, ey + dy); if (!o || !o[0] || o[2] || o[3]) break; ex += dx; ey += dy; q = o; }
						land(d, ex, ey, { slide: true, ...(n[2] ? { use: n[2] } : {}) }, n[2] ? 6 : 1);
						continue;
					}
					if (n[2] === 'climb') {
						if (s || !this.can('climb')) continue;
						let ex = nx, ey = ny, q = n; while (q && q[2] === 'climb') { ex += dx; ey += dy; q = this.cell(m, ex, ey); }
						if (q && q[0] && !q[3]) land(d, ex, ey, { use: 'climb' }, 6);
						continue;
					}
					// a boulder: shoved one cell ahead, and again for as long as the way behind it is clear
					// (st.p: the way the boulder just shoved lies, one cell on)
					const rolls = st.p === d || (n[2] === 'boulder' && this.can('boulder'));
					if (rolls || n[2] === 'boulder') {
						const q = this.cell(m, nx + dx, ny + dy);
						if (!rolls || s || !n[0] || !q || !q[0] || q[2] || q[3] || wps.some(w => w.x === nx + dx && w.y === ny + dy)) continue;
						const up = heightAfter(m, x, y, e, m, nx, ny); if (up == null || this.shut.has(m.id + ':' + nx + ',' + ny)) continue;
						push(c + (st.p === d ? 1 : 6), { m, x: nx, y: ny, s, e: up, p: d, from: st, step: { d, x: nx, y: ny, map: m.id, rolls: true, ...(st.p === d ? {} : { use: 'boulder' }) } });
						continue;
					}
					if (n[2] && (s || !this.can(n[2]))) continue;
					const wet = water(n[1]);
					if (wet && !s) { if (n[0] && this.can('surf')) land(d, nx, ny, { use: 'surf', s: true }, 8); continue; }
					if (wet && n[1] === 0x13 && d !== 'down') {
						if (!this.can('waterfall') || (here && here[1] === 0x13)) continue;
						let ex = nx, ey = ny; while (this.cell(m, ex + dx, ey + dy)?.[1] === 0x13) { ex += dx; ey += dy; }
						const q = this.cell(m, ex + dx, ey + dy); if (q && q[0]) land(d, ex + dx, ey + dy, { use: 'waterfall', s: water(q[1]) }, 8);
						continue;
					}
					if (!n[0] && n[2] !== 'cut' && !wps.some(w => w.x === nx && w.y === ny && !w.inert)) continue;   // (a tree that is a block of the map is a wall till it is cut)
					if (d === 'up' && n[1] === 0xD0 && !this.at.bike) continue;   // (a slope only a bike gets up)
					if (SLIDE(n[1]) && !s && !n[2]) {   // a slide, a rope, a rail: it carries you to where it ends
						let ex = nx, ey = ny, q = n, k = 0;
						while (q && SLIDE(q[1]) && k++ < 99) { const [sx, sy] = DIR[SLIDE(q[1])], o = this.cell(m, ex + sx, ey + sy); if (!o || !o[0] || o[2] || o[3]) break; ex += sx; ey += sy; q = o; }
						if (ex !== x || ey !== y) land(d, ex, ey, { slide: true });
						continue;
					}
					land(d, nx, ny, { s: s && wet, ...(n[2] ? { use: n[2] } : {}) }, n[2] ? 6 : 1);
				}
			}
		}
		return null;
	}
	across(m, x, y) {
		const W = m.layout.width, H = m.layout.height, dir = y < 0 ? 'up' : y >= H ? 'down' : x < 0 ? 'left' : 'right';
		const norm = d => ({ north: 'up', south: 'down', east: 'right', west: 'left' })[d] || d;
		for (const c of m.map.connections || []) {
			if (norm(c.direction) !== dir) continue;
			const n = loadMap(c.map); if (!n) continue;
			const nx = dir === 'left' ? x + n.layout.width : dir === 'right' ? x - W : x - c.offset, ny = dir === 'up' ? y + n.layout.height : dir === 'down' ? y - H : y - c.offset;
			if (nx >= 0 && ny >= 0 && nx < n.layout.width && ny < n.layout.height) return [n, nx, ny];
		}
		return null;
	}
	/** Walk to a goal. {map} anywhere on it; {map, x, y}; {map, x, y, next: true} beside it. `until`: stop as soon as it holds.
	 *  -> { ok, why, said } ; why 'no way' means every way there is shut. */
	async to(goal, { until = null, max = 400, settle = {}, limit = null } = {}) {
		const said = this.says.length, end = (ok, why) => ({ ok, why, at: this.at, said: this.says.slice(said) });
		const near = goal.next ? (id, x, y) => id === goal.map && Math.abs(x - goal.x) + Math.abs(y - goal.y) === 1 : (id, x, y) => id === goal.map && (goal.x == null || (Array.isArray(goal.x) ? x >= goal.x[0] && x <= goal.x[1] : x === goal.x)) && (goal.y == null || (Array.isArray(goal.y) ? y >= goal.y[0] && y <= goal.y[1] : y === goal.y));
		const back = new Map();
		for (let turn = 0; turn < max; turn++) {
			await this.settle(settle).then(l => { if (l.stuck) throw new Error('stuck: ' + JSON.stringify(l.stuck)); });
			const s = await this.state();
			if (until && until(s)) return end(true, 'until');
			if (near(s.map, s.x, s.y)) return end(true, 'there');
			if (!this.snaps.has(s.map)) await this.lookRound();
			const way = this.plan(near, { limit });
			if (!way) return end(false, 'no way');
			if (process.env.WAY) {   // (WAY=1 with LOG: say by which maps it means to go)
				const v = way.filter(x => x.leaves || x.door).map(x => x.map.replace(/^MAP_[A-Z]+_/, '') + ' ' + x.x + ',' + x.y).join(' > '); if (v !== this.lastWay) this.log(`  way from ${s.map.replace(/^MAP_/, '')} ${s.x},${s.y} to ${goal.map.replace(/^MAP_/, '')} ${goal.x},${goal.y}: ${v || 'on foot'}`); this.lastWay = v; }
			const cut = way.findIndex(x => x.leaves), leg = cut < 0 ? way : way.slice(0, cut + 1);
			const r = await this.feet('go', leg); this.stats.steps += r.took; this.note(r.log);
			if (leg.some(x => x.rolls) || (leg.some(x => x.leaves || x.door) && (await this.feet('settle', settle).then(l => { this.note(l); return this.feet('where'); })).map === s.map)) this.snaps.delete(s.map);   // (a door may lead back into this very map, laid anew)
			if (r.stop === 'done' || r.stop === 'map') continue;
			const meant = leg[Math.min(r.stop === 'refused' ? r.took : Math.max(0, r.took - 1), leg.length - 1)];
			if (r.stop === 'refused') {
				this.log(`  refused at ${s.map} ${r.at} ${meant.d} (${r.why})`);
				this.snaps.delete(s.map);
				const k = s.map + ':' + r.at[0] + ',' + r.at[1] + ',' + meant.d, n = (back.get(k) || 0) + 1; back.set(k, n);
				if (n >= 2) { this.shut.set(k, r.why); back.delete(k); }
				continue;
			}
			// something began: let it end, and see whether it sent us back
			const last = this.says.length; const l = await this.settle(settle); if (l.stuck) throw new Error('stuck: ' + JSON.stringify(l.stuck));
			const a = await this.state(); this.snaps.delete(a.map);
			if (until && until(a)) return end(true, 'until');
			const left = meant.leaves && a.map === s.map, turned = a.map === s.map && a.sign === s.sign && (a.x !== meant.x || a.y !== meant.y);
			if (left || turned) {
				const k = left ? s.map + ':' + a.x + ',' + a.y + ',' + meant.d : s.map + ':' + meant.x + ',' + meant.y, n = (back.get(k) || 0) + 1; back.set(k, n);
				if (n >= 2) { this.shut.set(k, this.says.slice(last).at(-1) || 'turned back'); this.log('  shut: ' + k); }
			}
			if (a.sign !== s.sign) back.clear();
		}
		return end(false, 'too long');
	}
	/** The steps that shove a boulder from `b` onto `hole`, for someone at `me`: round it as often as it takes, or null. */
	shoves(m, me, b, hole) {
		const wps = this.warps(m).filter(w => !w.inert), door = (x, y) => wps.some(w => w.x === x && w.y === y), K = (x, y, p, q) => x + ',' + y + ',' + p + ',' + q;
		const open = (x, y) => { const c = this.cell(m, x, y); return c && c[0] && (!c[2] || (x === b[0] && y === b[1] && c[2] === 'boulder')) && !c[3] && !water(c[1]) && !door(x, y); };
		const all = [{ x: me[0], y: me[1], p: b[0], q: b[1], from: null, step: null }], seen = new Set([K(me[0], me[1], b[0], b[1])]);
		for (const st of all) {
			const { x, y, p, q } = st, here = this.cell(m, x, y);
			for (const d of ['up', 'down', 'left', 'right']) {
				const [dx, dy] = DIR[d], nx = x + dx, ny = y + dy, n = this.cell(m, nx, ny); if (!n) continue;
				const push = nx === p && ny === q; let to = [nx, ny, p, q];
				if (!push && (here && hops(here[1], d) || hops(n[1], d)) && !(nx + dx === p && ny + dy === q) && open(nx + dx, ny + dy)) to = [nx + dx, ny + dy, p, q]; else if (heightAfter(m, x, y, 0, m, nx, ny) == null) continue;
				if (push) { to = [nx, ny, p + dx, q + dy]; if (!(to[2] === hole[0] && to[3] === hole[1]) && !open(to[2], to[3])) continue; }
				if (!open(to[0], to[1]) && !push) continue;
				if (seen.has(K(...to))) continue; seen.add(K(...to));
				const next = { x: to[0], y: to[1], p: to[2], q: to[3], from: st, step: { d, x: to[0], y: to[1], map: m.id, ...(push ? { push: true } : {}) } };
				if (to[2] === hole[0] && to[3] === hole[1]) { const way = []; for (let s = next; s.step; s = s.from) way.unshift(s.step); way.find(s => s.push).use = 'boulder'; return way; }
				all.push(next);
			}
		}
		return null;
	}
	/** Shove the boulder `who` of this map (its name in the map's `_boulders`) into its hole; `by`: squares it has to be
	 *  brought to first, where you must walk round by another floor to get at its other side. */
	async drop(map, who, { by = [], ...opts } = {}) {
		const m = loadMap(map), pit = m.map._boulders.find(b => b.who === who), gone = () => this.at.sign.includes('"' + pit.flag + '"'), left = by.map(([x, y]) => ({ x, y }));
		for (let i = 0; i < 12 + 4 * by.length; i++) {
			await this.settle(); await this.state(); if (gone()) return { ok: true, why: 'fell', at: this.at };
			let b = null;
			if (this.at.map === map) { this.snaps.delete(map); await this.lookRound(); b = await this.page.evaluate(w => { const o = window.__ow.items.fieldObjs.find(o => o.who === w); return o && [o.tx, o.ty]; }, who); if (!b) return { ok: false, why: 'no such boulder here', at: this.at }; }
			if (b && left.length && b[0] === left[0].x && b[1] === left[0].y) left.shift();
			const hole = left[0] || pit, way = b && this.shoves(m, [this.at.x, this.at.y], b, [hole.x, hole.y]);
			if (way) { const r = await this.feet('go', way); this.stats.steps += r.took; this.note(r.log); this.snaps.delete(map); if (r.stop === 'refused') this.log('  refused at ' + r.at + ' ' + r.why); continue; }
			// from the side of it that it can be done from, by whatever way leads there without a shove
			b ||= (o => [+o.x, +o.y])(m.map.object_events.find(o => o.local_id === who)); let came = false; this.noShove = true;
			this.avoid = by.length > left.length ? new Set(m.map._boulders.filter(h => !this.at.sign.includes('"' + h.flag + '"')).map(h => map + ':' + h.x + ',' + h.y)) : null;   // (to fall is to come in again, and puts a boulder half way back where it was)
			for (const [dx, dy] of Object.values(DIR)) { const x = b[0] + dx, y = b[1] + dy; if (!this.cell(m, x, y)?.[0] || !this.shoves(m, [x, y], b, [hole.x, hole.y])) continue; if ((await this.to({ map, x, y }, opts)).ok) { came = true; break; } }
			this.noShove = false; this.avoid = null; if (!came) return { ok: false, why: 'no way to shove it', at: this.at };
		}
		return { ok: false, why: 'too long', at: this.at };
	}
	/** Walk up to someone (by their script, or their number) and press Z. */
	async talk(map, who, { settle = {}, at = null, ...opts } = {}) {
		let spot = at;
		if (!spot) { const o = (loadMap(map)?.map.object_events || []).find((o, i) => (typeof who === 'number' ? i + 1 === who : new RegExp(who).test(o.script || ''))); if (o) spot = [+o.x, +o.y]; }
		for (let i = 0; i < 6; i++) {
			if (this.at?.map === map) spot = await this.feet('find', who) || spot;
			if (!spot) return { ok: false, why: 'nobody there' };
			let r = await this.to({ map, x: spot[0], y: spot[1], next: true }, opts);
			// (over a counter)
			let over = false;
			if (!r.ok && this.at.map === map) for (const d of Object.keys(DIR)) { const c = this.cell(loadMap(map), spot[0] + DIR[d][0], spot[1] + DIR[d][1]); if (c && c[1] === COUNTER) { r = await this.to({ map, x: spot[0] + 2 * DIR[d][0], y: spot[1] + 2 * DIR[d][1] }, opts); if (r.ok) { over = true; break; } } }
			if (!r.ok || r.why === 'until') return r;
			const now = await this.feet('find', who) || spot, p = this.at = await this.feet('where').then(w => ({ ...this.at, ...w }));
			const dist = Math.abs(now[0] - p.x) + Math.abs(now[1] - p.y);
			if (dist !== (over ? 2 : 1)) { spot = now; continue; }
			const d = Object.keys(DIR).find(k => Math.sign(now[0] - p.x) === DIR[k][0] && Math.sign(now[1] - p.y) === DIR[k][1]);
			const l = await this.feet('talk', d, settle); this.note(l);
			if (l.stuck) throw new Error('stuck: ' + JSON.stringify(l.stuck));
			if (l.onto) {   // (a beaten trainer stands in nobody's way: to turn to one is to step onto them. So come up to them in a line, facing them)
				for (const [i, j] of Object.values(DIR)) if ((await this.to({ map, x: now[0] - 2 * i, y: now[1] - 2 * j }, opts)).ok && (await this.to({ map, x: now[0] - i, y: now[1] - j }, opts)).ok && DIR[this.at.facing]?.join() === [i, j].join()) break;
			}
			// (from the water nobody on the shore answers: they stand higher. So speak to them from the land)
			if (l.silent && p.surf) for (const [i, j] of Object.values(DIR)) { const c = this.cell(loadMap(map), now[0] - i, now[1] - j); if (!c?.[0] || water(c[1]) || !(await this.to({ map, x: now[0] - i, y: now[1] - j }, opts)).ok) continue; const l = await this.feet('talk', Object.keys(DIR).find(k => DIR[k][0] === i && DIR[k][1] === j), settle); this.note(l); if (l.silent) continue; await this.state(); return { ok: true, why: 'talked', said: l.says, log: l }; }
			if (l.silent) { await this.feet('frame', 10); continue; }
			await this.state(); return { ok: true, why: 'talked', said: l.says, log: l };
		}
		return { ok: false, why: 'no answer' };
	}
	/** Get on the bike (or off it). */
	async ride(on = true) { return this.feet('ride', on); }
	/** Close the game and open it again, where it was. */
	async again() { const was = await this.state(); await this.g.reload(); this.snaps.clear(); await this.settle(); const now = await this.state(); return { was, now, same: was.map === now.map && was.story === now.story && was.badges === now.badges }; }
	async shot(name) { if (!this.g.shots) return; fs.mkdirSync(this.g.shots, { recursive: true }); await this.page.screenshot({ path: path.join(this.g.shots, name + '.png') }); }
}
void OPP;
