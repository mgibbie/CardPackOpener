// unova_node_boot.mjs — the whole game booted in node on a stand-in page, for the suites on UNOVA's legendaries.
// (No suite itself. The page and the driver are unova_story_test.mjs's.) A battle does not run: `battle.start` is held, and
// ends as `next.result` says, through the ending the game handed over; `realStart` is the real one.
//   OWDATA_OVER=<folder>: files there are used before overworld/data's
import fs from 'fs';
import { resolveObjectURL } from 'buffer';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const OW = path.resolve(HERE, '..'), D = path.join(OW, 'data'), OVER = process.env.OWDATA_OVER || '';
export const count = { pass: 0, fail: 0 };
export const A = (c, m, extra) => { if (c) { count.pass++; console.log('ok  - ' + m); } else { count.fail++; console.log('FAIL: ' + m + (extra !== undefined ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); } };
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const dataFile = f => { const o = OVER && path.join(OVER, f); return o && fs.existsSync(o) ? o : path.join(D, f); };
export const J = f => JSON.parse(fs.readFileSync(dataFile(f), 'utf8'));

// ===== the page that is not there =====
const el = () => new Proxy(function () {}, {
	get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : k in t && k !== 'name' && k !== 'length' ? t[k] : (t[k] = el()),
	set: (t, k, v) => { t[k] = v; return true; }, apply: () => el(), construct: () => el(),
});
/** every state the story was saved in, in order, while `states` is a list */
export const spy = { states: null };
const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => { v = String(v); if (k === 'magepunk_story' && spy.states && spy.states.at(-1) !== v) spy.states.push(v); m.set(k, v); }, removeItem: k => { m.delete(k); }, key: i => [...m.keys()][i] ?? null, get length() { return m.size; }, clear: () => m.clear() }; };
const Quiet = class { observe() {} disconnect() {} };
const fromDisk = async url => {
	const u = String(url).split('?')[0], f = u.startsWith('file:') ? fileURLToPath(u) : u.startsWith('data/') ? dataFile(u.slice(5)) : path.join(OW, u);
	return !/^(https?:|\/)/.test(u) && fs.existsSync(f) && fs.statSync(f).isFile() ? new Response(fs.readFileSync(f)) : new Response('null', { status: 404 });
};
const sizeOf = async url => {
	const b = url.startsWith('blob:') ? Buffer.from(await resolveObjectURL(url)?.arrayBuffer() || []) : Buffer.from(await (await fromDisk(url)).arrayBuffer());
	return b.length > 24 && b.readUInt32BE(12) === 0x49484452 ? [b.readUInt32BE(16), b.readUInt32BE(20)] : [64, 64];
};
const page = {
	window: globalThis, document: el(), history: el(), localStorage: store(), sessionStorage: store(),
	location: { href: 'http://localhost/overworld/', origin: 'http://localhost', protocol: 'http:', host: 'localhost', hostname: 'localhost', pathname: '/overworld/', search: '?map=UnovaNuvemaTown', hash: '', reload() {}, assign() {}, replace() {} },
	addEventListener() {}, removeEventListener() {}, requestAnimationFrame: () => 0, matchMedia: () => ({ matches: false, addEventListener() {} }),
	innerWidth: 800, innerHeight: 600, devicePixelRatio: 1, MutationObserver: Quiet, ResizeObserver: Quiet, IntersectionObserver: Quiet, fetch: fromDisk,
	Image: class { constructor() { this.width = this.height = this.naturalWidth = this.naturalHeight = 64; this.complete = true; this.dataset = {}; } set src(v) { sizeOf(String(v)).then(([w, h]) => { this.width = this.naturalWidth = w; this.height = this.naturalHeight = h; this.onload?.({}); }); } addEventListener(k, f) { if (k === 'load') setTimeout(f, 0); } decode() { return Promise.resolve(); } },
};
for (const [k, value] of Object.entries(page)) Object.defineProperty(globalThis, k, { value, writable: true, configurable: true });
export const odd = [];
process.on('unhandledRejection', e => odd.push(String(e?.stack || e).slice(0, 300)));
localStorage.setItem('magepunk_region', 'kanto');
localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true }, vars: {} }));

const { starterMenu } = await import('../main.js');
document.querySelector = document.getElementById = () => null; document.querySelectorAll = () => [];
export const { S } = await import('../ow_state.js');
for (let i = 0; i < 1200 && S.loading !== false; i++) await sleep(25);
await sleep(300);
const { battle, cutscene, dialog, items, npcs, player, trainers, world } = await import('../ow_core.js');
export { battle, cutscene, dialog, items, npcs, player, trainers, world };
export const Story = await import('../events.js'), Dex = await import('../pokedex.js'), Badges = await import('../badges.js');
export const { checkCoordTrigger, checkOnFrame, runMapSetupScripts, runScriptLabel } = await import('../ow_story.js');
export const { canvasMenuOpen, pressKey, setBox } = await import('../ow_menukeys.js');
export const { loadMapScripts, moveToMap } = await import('../ow_transitions.js');
const { fade } = await import('../ow_fade.js');
export const { interact } = await import('../ow_input.js');
export const { repairSaves, returnFaintedLegendaries } = await import('../ow_progression.js');
export const { LEGENDARY_ENCOUNTERS } = await import('../ow_legendaries.js');
export const { POSTGAME_LEGENDS } = await import('../legendaries_postgame.js');
export const Home = await import('../ow_unova_legends.js');
export const { checkLegendaryTrigger, legendariesHere, startLegendaryBattle } = await import('../ow_follower.js');
export const { resumeSavedBattle } = await import('../ow_battleresume.js');
export const Features = await import('../ow_features.js');
export const { postgameLevel } = await import('../ow_rings.js');
export const Postgame = await import('../ow_postgame.js');
export const { buildMon } = await import('../battle.js');
const { safeLoad } = await import('../safestore.js');
export { safeLoad };

starterMenu.open = false;
globalThis.requestAnimationFrame = f => { fade.alpha = fade.target; return setTimeout(f, 0); };   // a fade is over at once
export const mon = (id, level, more = {}) => Object.assign(buildMon(id, level, battle.data), more);
export const team = (level = 90) => ['snorlax', 'gengar', 'dragonite', 'alakazam', 'lapras'].map((id, i) => mon(id, level - i));
export const flag = f => Story.getFlag(f), V = v => Story.getVar(v);
/** all that was said since `said.length = 0`, and all that happened, in order: words, and battles as { fight } */
export const said = [], fights = [];
const reallyOpen = dialog.open.bind(dialog);
dialog.open = (text, ...r) => { said.push(text); return reallyOpen(text, ...r); };
export const realStart = battle.start.bind(battle);
/** how the next battles end: 'victory', 'caught', 'escaped', 'defeat' */
export const next = { result: 'escaped' };
battle.start = (party, species, level, onEnd, _, opts = {}) => {
	const end = battle.endSpec && JSON.parse(JSON.stringify(battle.endSpec));
	fights.push({ species, level, end, opts, state: localStorage.getItem('magepunk_story') });
	setTimeout(() => { battle.lastCaught = next.result === 'caught' ? mon(species, level) : null; battle.lastFoe = { name: species }; battle.endSpec = null; onEnd(next.result); }, 3);
	return true;
};
battle.startTrainer = (party, foes, info, onEnd) => { fights.push({ species: 'trainer' }); setTimeout(() => onEnd('victory'), 3); return true; };

/** Everything that runs, to its end. A yes-or-no question gets the next of `answers` (else yes), a menu too (else X);
 *  a nickname is always declined. */
export async function go(answers = [], secs = 8) {
	const left = [...answers], until = Date.now() + secs * 1000;
	for (let still = 0; Date.now() < until && still < 6;) {
		if (S.loading || cutscene.blocking || dialog.blocking || canvasMenuOpen()) still = 0; else { still++; await sleep(4); continue; }
		player.moving = false;
		cutscene.update(0.5); dialog.update(99);
		if (dialog.blocking) pressKey(/^Give a nickname/.test(said.at(-1)) ? 'x' : /^Z = Yes/.test(said.at(-1)) && left.length ? left.shift() : 'z');
		else if (canvasMenuOpen()) pressKey(left.length ? left.shift() : 'x');
		await new Promise(setImmediate);
	}
	const over = !cutscene.blocking && !dialog.blocking && !canvasMenuOpen() && !S.loading;
	if (!over) { odd.push(`stuck on ${world.current.name}: ${S.lastScriptLabel} ${JSON.stringify(cutscene.cur?.sub?.kind)}`); cutscene.stop(); dialog.pages = null; }
	return over;
}

// ===== a save =====
const INDEX = J('map_index.json');
export const FILES = Object.values(INDEX).filter(f => /^Unova/.test(f));
export const SCRIPTS = {};
const KNOWN = { flags: new Set(['UNOVA_BEGUN']), vars: new Set(['VAR_UNOVA_CALL', 'VAR_SCENE_UnovaAshore', 'VAR_UNOVA_HOST_CHAMPION']) };
for (const f of FILES) for (const kind of ['scripts/' + f, `maps/${f}_map`]) {
	try {
		const t = fs.readFileSync(dataFile(kind + '.json'), 'utf8');
		if (kind.startsWith('s')) SCRIPTS[f] = JSON.parse(t);
		for (const m of t.matchAll(/"((?:EVENT|ENGINE)_(?:UNOVA|TEMPORARY)[A-Z0-9_]*)"/g)) KNOWN.flags.add(m[1]);
		for (const m of t.matchAll(/"(VAR_SCENE_Unova\w+)"/g)) KNOWN.vars.add(m[1]);
	} catch { /* a map without scripts */ }
}
for (const e of Home.UNOVA_THIRTEEN) for (const f of [e.flag, e.met, e.ko, e.shown, e.old]) if (f) KNOWN.flags.add(f);
const quietly = fn => { const w = console.warn; console.warn = () => {}; try { return fn(); } finally { console.warn = w; } };
/** the story as it was in this saved state (the game reads it as if the page had just opened) */
export function story(text) { localStorage.setItem('magepunk_story', text); quietly(() => Story.reloadStory()); }
/** A save that has come to UNOVA with these flags; `caught`: in the DEX; `level`: of the strongest of the team. */
export function anew(flags = [], { caught = [], level = 90 } = {}) {
	const st = JSON.parse(localStorage.getItem('magepunk_story') || '{}');
	for (const f of KNOWN.flags) delete st.flags?.[f];
	for (const v of KNOWN.vars) delete st.vars?.[v];
	st.flags = { ...st.flags, UNOVA_BEGUN: true };
	for (const f of flags) st.flags[f] = true;
	story(JSON.stringify(st));
	const dex = safeLoad('magepunk_dex_v1', { seen: [], caught: [] }), others = l => (l || []).filter(s => !Home.unovaLegend(s));
	localStorage.setItem('magepunk_dex_v1', JSON.stringify({ seen: others(dex.seen), caught: others(dex.caught) }));
	Dex.reloadDex();
	for (const s of caught) Dex.markCaught(s);
	localStorage.removeItem('magepunk_roamers_v1');
	S.party = team(level); setBox([]);
	said.length = fights.length = 0; next.result = 'escaped';
}
/** the flags an older save has when it caught (or only drove off) one in a ring of HOOPA's */
export const fromRing = (...species) => species.map(s => 'legend_caught_' + s);

export async function enter(file, x, y) { said.length = 0; await moveToMap(file, x, y); }
export const person = id => [...npcs.list, ...items.balls].find(n => n.ev?.local_id === id && !n.hidden);
const D4 = [[0, 1, 'up'], [1, 0, 'left'], [-1, 0, 'right'], [0, -1, 'down']];
/** stand beside (x, y) and press A */
export async function press(x, y, answers = [], from = D4) {
	const at = from.find(([dx, dy]) => world.isPassable(x + dx, y + dy) && !npcs.list.some(n => !n.hidden && n.tx === x + dx && n.ty === y + dy)) || from[0];
	player.moving = false; player.setTile(x + at[0], y + at[1]); player.facing = at[2];
	interact(); await sleep(3);
	return go(answers);
}
export const talk = (id, answers) => { const n = person(id); if (!n) { odd.push('nobody called ' + id + ' on ' + world.current.name); return false; } return press(n.tx, n.ty, answers); };
/** step on a square: its scene, and a legendary that stands on it */
export async function step(x, y, answers) {
	player.moving = false; player.setTile(x, y);
	if (!checkCoordTrigger()) checkLegendaryTrigger();
	await sleep(3);
	return go(answers);
}
export const standing = () => legendariesHere().map(e => e.species);

/** The page closes here and is opened again: what the save holds, taken up in the order of main.js's boot. */
export async function reload(then = () => {}) {
	cutscene.stop(); dialog.pages = null; battle.endSpec = null;
	for (let i = 0; i < 200 && S.loading; i++) await sleep(5);
	quietly(() => Story.reloadStory());
	const at = safeLoad('magepunk_pos_v1', null);
	await world.load(at.map); player.hidden = false; player.moving = false; player.setTile(at.x, at.y);
	repairSaves(); Story.clearTempFlags();
	await npcs.loadForMap(); await trainers.loadForMap(); npcs.list = npcs.list.filter(n => !trainers.list.some(t => t.ev === n.ev)); items.loadForMap();
	await loadMapScripts(world.current.name); await runMapSetupScripts(true); checkOnFrame();
	await then();
}

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
/** One step of the player from (x, y), at height `elev`, as Player.tryMove (engine.js) takes it: where it ends, or null. On foot; nobody is in the way. */
export function walk(x, y, dir, elev = world.elevationAt(x, y)) {
	const [dx, dy] = DIRS[dir], x1 = x + dx, y1 = y + dy;
	if ((world.isLedge(x1, y1, dir) || world.isLedge(x, y, dir)) && world.isPassable(x1 + dx, y1 + dy)) return [x1 + dx, y1 + dy];
	const stair = world.stairStep(x, y, dir);
	if (stair && (!world.isPassable(x1, y1) || world.edgeBlocked(x, y, dir))) return world.isPassable(...stair) ? stair : null;
	if (!world.isPassable(x1, y1) || world.isSurfable(x1, y1) || world.edgeBlocked(x, y, dir) || world.wallBetween(x, y, dir)) return null;
	return world.heightBlocked(x, y, dir, elev) || world.tooSteep(x1, y1, dir) ? null : [x1, y1];
}
/** Every square that can be walked to from here, without going through a door. */
export function reach(x0, y0, shut = () => false) {
	const seen = new Set([x0 + ',' + y0]), at = new Set(), todo = [[x0, y0, world.elevationAt(x0, y0)]], { width: w, height: h } = world.current.layout;
	while (todo.length) {
		const [x, y, elev] = todo.pop();
		for (const dir of Object.keys(DIRS)) {
			const to = walk(x, y, dir, elev);
			if (!to || to[0] < 0 || to[1] < 0 || to[0] >= w || to[1] >= h || shut(...to)) continue;
			const e = world.elevationAt(...to), up = e === 15 ? elev : e, k = [...to, up].join();   // (a bridge keeps the height you came at)
			if (at.has(k)) continue;
			at.add(k); seen.add(to.join()); if (!world.warpAt(...to)) todo.push([...to, up]);
		}
	}
	return seen;
}
export function finish(name) {
	A(!odd.length, 'nothing broke on the way', odd);
	console.log(`\n${name}: ${count.pass} passed, ${count.fail} failed`);
	process.exit(count.fail ? 1 : 0);
}
