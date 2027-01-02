// paldea_story_test.mjs: the story of PALDEA as it is written (tools/regions/PALDEA/region.txt and places/), compiled here and walked.
// paldea_ground_test proves the choke points on the bare ground; this one proves that the STORY really stands on them:
//   - for each of the 64 steps, the choke tiles are shut before the step by something compiled (a person, a turn-back tile, a
//     solid door), somebody or something there says why, the step itself can be played, and nothing that comes later can be done;
//   - after the step they are open and the road beyond is reached;
//   - at every step there is a way back from wherever you can come to;
//   - and it can fail: each choke is opened once by hand, and each time that is caught.
// Then the wares, the page closed at any box, and the wild lists.
//
// It reads committed files only for the region (nothing of PALDEA in overworld/data is needed); the game's own word lists (species,
// items, moves) come from overworld/data like in every other suite.
//
// Standalone (node only, no browser; some minutes). Side by side it is quicker: PART=rest (everything but the walk),
// PART=after (the road is open after each step) and PART=walk with STEPS=1-16, STEPS=17-32, STEPS=33-48, STEPS=49-64 (the slow looks at those steps only):
//   node overworld/tests/paldea_story_test.mjs [--region DIR]      DIR: another folder than tools/regions/PALDEA
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Graph } from '../../tools/regionkit/back.mjs';
import { compile } from '../../tools/regionkit/compile.mjs';
import { WILD_LAND, k, tilesetFile } from '../../tools/regionkit/ground.mjs';
import { dnf } from '../../tools/regionkit/states.mjs';
import { World, near } from '../../tools/regionkit/walk.mjs';
import { ITEMS } from '../bag.js';
import { closings } from './region_close_lib.mjs';
import { bat, isFake, isSpecial } from '../../tools/wilds/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), arg = process.argv.indexOf('--region'), PART = process.env.PART || '', [FROM, TO] = (process.env.STEPS || '1-999').split('-').map(Number), ALL = !process.env.STEPS;
const DIR = arg > 0 ? path.resolve(process.argv[arg + 1]) : path.join(ROOT, 'tools/regions/PALDEA');
const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
let pass = 0, fail = 0;
const A = (ok, what, detail = '') => { if (ok) pass++; else fail++; if (!ok || detail === null) console.log(`${ok ? 'PASS' : 'FAIL'} ${what}${ok || !detail ? '' : `  [${[].concat(detail).slice(0, 24).join(' | ')}]`}`); };
const say = (ok, what, detail) => { A(ok, what, detail); if (ok) console.log(`PASS ${what}`); };
const t0 = Date.now(), clock = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;

// ---------- what PALDEA brings along and the repo does not carry: its tilesets (their behaviours are committed) and people ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'paldea-story-'));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
fs.mkdirSync(path.join(tmp, 'tilesets')); fs.mkdirSync(path.join(tmp, 'people'));
for (const [set, tiles] of Object.entries(json(path.join(DIR, 'ground/tile_behaviours.json')).sets)) {
	const [game, kind, name] = set.split(' '), attributes = Array(tiles.tiles).fill(0);
	for (const [b, list] of Object.entries(tiles)) if (b !== 'tiles') for (const r of list.toString().split(' ')) { const [from, to = from] = r.split('-').map(Number); for (let i = from; i <= to; i++) attributes[i] = +b; }
	fs.writeFileSync(path.join(tmp, 'tilesets', tilesetFile(name, kind === 'primary', game)), JSON.stringify({ attributes }));
}
for (const p of new Set(fs.readFileSync(path.join(DIR, 'region.txt'), 'utf8').match(/\b(?:paldea|kalos)_[a-z0-9_]+/g))) fs.writeFileSync(path.join(tmp, 'people', `${p}.png`), '');
// (and the walking pictures of species that go up with the story: whatever the committed index says there is)
fs.mkdirSync(path.join(tmp, 'pokemon_ow'));
for (const s of json(path.join(ROOT, 'overworld/pokemon_ow_index.json'))) fs.writeFileSync(path.join(tmp, 'pokemon_ow', `${s}.png`), '');

// ---------- the whole region compiles as it would go live ----------
const built = await compile(DIR, { release: true, more: [tmp] }), { ctx } = built, rep = built.report;
say(built.ok, `the region compiles with --release: ${ctx.units.length} maps, ${ctx.trainers.length} trainers, ${ctx.scenes.length} scenes (${clock()})`, rep.errors.map(e => `${e.file}:${e.line} ${e.code} ${e.text ?? e.message ?? ''}`));
if (!built.ok) { console.log(`RESULT: ${pass} passed, ${fail} failed`); process.exit(1); }

// ---------- names ----------
const STORY = json(path.join(DIR, 'ground/chokes.json'));
const ALSO = {};
const flat = n => (ALSO[n] || n).replace('PokemonCenter', 'Center').replace(/_/g, ''), byStem = new Map(ctx.units.map(u => [flat(u.stem), u])), unit = n => { const u = byStem.get(flat(`Paldea${n}`)); if (!u) throw new Error(`no map ${n}`); return u; };
/** "Map", "Map mark" or "Map x y" */
const spot = s => { const [m, a, b] = s.split(' '), u = unit(m), g = u.ground; if (!a) return { u }; const p = b ? [+a, +b] : g.spots[a] || g.doors[a]?.at[0] || g.areas[a]?.slice(0, 2); if (!p) throw new Error(`no mark ${s}`); return { u, p }; };


// what "done" means for each step: the event region.txt calls "<number> DONE."
const STAMPS = {};
// (six steps open their road with the fight won there, or the ride woken; the last word of the step, its DONE, comes a little later: neither is there before it)
const WON = { grotto: 'ride woken', bombirdier: 'bombirdier bested', klawf: 'klawf bested', orthworm: 'orthworm bested', quaking: 'quaking bested', dondozo: 'dondozo bested' };
const DONE = new Map([...fs.readFileSync(path.join(DIR, 'region.txt'), 'utf8').matchAll(/^\tevent (.+?) "(\d+) DONE\./gm)].map(m => [+m[2], m[1]]));
const flagOf = d => (typeof d === 'number' ? ctx.region.badges[d - 1].flag : ctx.events.get(d.replace(/[^a-z]/g, ''))?.flag);
const steps = STORY.steps.map((s, i) => { const done = STAMPS[s.id] || DONE.get(i + 1) || ''; return { ...s, done, flag: done ? flagOf(done) : null, flags: [done, WON[s.id]].filter(Boolean).map(flagOf) }; });
say(steps.length === 64 && steps.every(s => s.flag), 'the 64 steps have their events', steps.filter(s => !s.flag).map(s => s.id));
/** The tiles marked choke-<id> on the maps, as the ground's own list names them (`necks`; the ticket desks have none). */
const tilesOf = list => list.filter(n => n.kind !== 'list' && n.width).flatMap(n => {
	const u = unit(n.map), g = u.ground, a = g.areas[n.spot], p = g.spots[n.spot] || g.doors[n.spot]?.at[0], out = [];
	if (a) for (let y = a[1]; y <= a[3]; y++) for (let x = a[0]; x <= a[2]; x++) out.push([u, k(x, y)]); else if (p) out.push([u, k(...p)]);
	return out;
});
// a neck with `again` was open before, is shut from the step it names on, and opens with its own
for (const s of steps) { s.tiles = tilesOf(s.necks.filter(n => !n.again)); s.again = tilesOf(s.necks.filter(n => n.again)); }
{ const lost = new Set(); for (const s of steps) for (const n of [...s.goal, ...s.beyond]) try { spot(n); } catch (e) { lost.add(e.message); } for (const n of Object.keys(STORY.opens)) try { spot(n); } catch (e) { lost.add(e.message); }
say(!lost.size, 'every place the ground names is a map of the story', [...lost]); if (lost.size) process.exit(1); }
const barred = steps.filter(s => s.beyond.length && s.necks.length);
say(barred.every(s => s.tiles.length), `each that shuts something has its choke tiles on the ground (${steps.reduce((n, s) => n + s.tiles.length, 0)})`, barred.filter(s => !s.tiles.length).map(s => s.id));

// ---------- somebody walks it ----------
/** A walker who has not done the step of `bar` yet, with the moves a visitor may use by then. */
class Walker extends World {
	constructor(c) { super(c); this.bar = new Set(); this.tried = new Set(); this.moves = new Set(); this.drop = new Set(); this.ahead = new Set(); this.via = new Map(); }
	/** From which map you first come to each, and where a flag is set: for the message when something leaks. */
	walk(u, ...a) { this.cur = u; return super.walk(u, ...a); }
	come(u, x, y) { const fresh = super.come(u, x, y); if (fresh && this.cur && this.cur !== u && !this.via.has(u)) this.via.set(u, this.cur); return fresh; }
	road(u) { const l = [u.path]; for (let q = this.via.get(u); q && l.length < 6 && !l.includes(q.path); q = this.via.get(q)) l.push(q.path); return l.reverse().join(' > '); }
	shut(u, o = {}) {
		const c = super.shut(u, { ...o, moves: this.moves }); if (!this.drop.size) return c;
		const active = c.active.filter(b => !this.drop.has(b)), gone = c.active.filter(b => this.drop.has(b)), still = new Set(active.flatMap(b => b.tiles));
		for (const b of gone) for (const t of b.tiles) if (!still.has(t)) { c.shut.delete(t); c.stop.delete(t); if (!u.ground.open(...t.split(',').map(Number))) c.doors.add(t); }
		return { ...c, active };
	}
	run(u, label, known) {
		const r = super.run(u, label, known);
		let won = false; for (const f of this.bar) if (r.sets.delete(f)) { this.tried.add(f); won = true; }
		if (won) r.warps = [...r.warps].filter(([to]) => !this.ahead.has(to));   // (the scene that does the step may carry you on itself: the ride jumps the cleft with you)
		for (const f of r.sets) if (!this.via.has(f)) this.via.set(f, u);
		return r;
	}
	/** The same walker at the same point, to try something on. */
	twin() {
		const w = new Walker(this.ctx); w.kept = this.kept; w.can = new Set(this.can); w.done = new Set(this.done); w.reached = new Map(this.reached);
		w.starts = new Map([...this.starts].map(([u, m]) => [u, new Map(m)])); w.bar = new Set(this.bar); w.tried = new Set(this.tried); w.moves = this.moves; w.ahead = this.ahead; w.via = new Map(this.via); return w;
	}
	/** Is it reached: the tile itself, or for `beside` one next to it (or across a counter) too. */
	at({ u, p }, beside = false) { const at = this.reached.get(u); return !!at && (p ? at.has(k(...p)) || (beside && near(u.ground, at, ...p).length > 0) : at.size > 0); }
	standing(u) { return this.shut(u).active; }
	/** What stands on a tile once exactly `flags` are set: for what is shut only for a while. */
	during(u, t, flags) { return this.blockers(u).filter(b => b.tiles.includes(t) && dnf(b.when).some(l => l.every(a => !this.own(a.key) || a.on === flags.has(a.key)))); }
}
// eight field moves, each with the step that gives it (`gates` in overworld/regions_extra.json); every one of them is somebody's thanks
const ROW = json(path.join(ROOT, 'overworld/regions_extra.json')).find(r => r.region === 'PALDEA') || {}, GATES = ROW.gates || {};
const HAND = { fly: 'hunt begun', cut: 'katy bested', surf: 'bombirdier bested', rocksmash: 'klawf bested', strength: 'brassius bested', flash: 'iono bested', dive: 'kofu bested', rockclimb: 'dondozo bested', waterfall: 'dondozo bested' };
say(Object.keys(GATES).length === 9 && Object.entries(HAND).every(([m, e]) => GATES[m]?.flag && GATES[m].flag === flagOf(e)), 'each field move waits for the one who gives it, in the row of the region', JSON.stringify(GATES));
{
	const kit = JSON.parse(built.files.get('region.json')), at = l => (l || []).map(f => [f.map, f.x, f.y].join(' ')).sort().join(), badge = l => (l || []).map(b => `${b.name} ${b.flag}`.toUpperCase()).join();
	say(JSON.stringify(ROW.arrive) === JSON.stringify(kit.arrive) && at(ROW.fly) === at(kit.fly) && badge(ROW.badges) === badge(kit.badges), `the row is the one the kit writes: the landing, ${kit.badges.length} badges, ${kit.fly.length} places to fly to`);
}
const WORD = { cut: 'CUT', surf: 'SURF', rocksmash: 'ROCK SMASH', strength: 'STRENGTH', dive: 'DIVE', rockclimb: 'ROCK CLIMB', waterfall: 'WATERFALL' };
/** the step in which an event comes about: its own, or the first whose end it has to stand before */
const stepOf = e => { const t = fs.readFileSync(path.join(DIR, 'region.txt'), 'utf8'), n = t.indexOf(`event ${e} "`), m = /^.*?"(\d+)/.exec(t.slice(n)); return +m[1] - 1; };
const LATE = Object.entries(WORD).map(([m, word]) => [word, stepOf(HAND[m])]);
const moves = i => new Set(LATE.filter(([, n]) => i > n).map(([m]) => m));

const w = new Walker(ctx); w.come(ctx.arriveUnit, ...ctx.region.arrive.at);
const OPEN = Object.entries(STORY.opens), first = new Map();
/** A closed way has its line; a person stands there; a wall of snow or a shutter is there to be seen. */
const speaks = b => !b.gate || b.gate.line?.length > 0;
/** What is wrong while step `i` is still to be done, for a walker at the end of his rounds. */
function leaks(at, i) {
	const s = steps[i], out = [];
	for (const later of steps.slice(i + 1)) if (at.can.has(later.flag)) out.push(`${later.id} is done already: ${at.road(at.via.get(later.flag))}`);
	for (const b of s.beyond) if (at.at(spot(b))) out.push(`${b} is reached: ${at.road(spot(b).u)}`);
	return out;
}
// locked twice: at the boat, the lift or the hole itself

const LIFTS = new Set([]), caught = [], shutAt = [], twice = [];
if (PART !== 'rest') {
if (!ALL) console.log(`only steps ${FROM} to ${TO} are looked at closely`);
for (let i = 0; i < steps.length; i++) {
	const s = steps[i], n = i + 1, name = `step ${n} ${s.id}`, close = PART !== 'after' && n >= FROM && n <= TO;
	w.bar = new Set(s.flags); w.ahead = new Set(s.beyond.map(b => spot(b).u)); w.moves = moves(i);
	w.rounds();
	for (const [m] of OPEN) if (!first.has(m) && w.at(spot(m))) first.set(m, i);
	A(s.flags.some(f => w.tried.has(f)), `${name}: it can be played`, `nothing you can come to sets ${typeof s.done === 'number' ? ctx.region.badges[s.done - 1].name : s.done}`);
	const far = s.goal.filter(g => !w.at(spot(g), true)); A(!far.length, `${name}: its places are reached`, far);
	const l = leaks(w, i); A(!l.length, `${name}: nothing beyond it is reached, nothing later can be done`, l);
	s.over = new Set();
	if (s.tiles.length) {
		// a tile counts as shut when somebody or something stands on it or turns you back there, and when it lies behind such a one
		const over = s.over, bare = s.tiles.filter(([u, t]) => { const l = w.standing(u).filter(b => b.tiles.includes(t)); for (const b of l) over.add(b); return !l.length && w.reached.get(u)?.has(t); });
		const next = (a, b) => { const [[x, y], [p, q]] = [a, b].map(t => t.split(',').map(Number)); return Math.abs(x - p) + Math.abs(y - q) === 1; };
		for (const [u, t] of s.tiles) for (const b of w.standing(u)) if (b.gate && b.tiles.some(q => next(q, t))) over.add(b);
		// (a boat, a hole or a lift that asks for the event itself: the tile before it may be free, the way is not; `leaks` proves it)
		const link = s.necks.every(n => /^(a link|the list)/.test(n.at)) || LIFTS.has(s.id);
		A((link || !bare.length) && (link || over.size > 0), `${name}: every choke tile is shut before it`, bare.length ? bare.map(([u, t]) => `(${t}) of ${u.path}`) : 'nothing shuts it');
		const mute = [...over].filter(b => !speaks(b)); A(!mute.length, `${name}: something stands there and says why`, mute.map(b => b.name));
		// and with that choke open the same questions must find the leak
		if (close) {
		const q = w.twin(); q.drop = over; q.rounds(); const found = leaks(q, i); if (found.length) caught.push(s.id); else if (!link && s.beyond.length) shutAt.push(s.id); else twice.push(s.id);
		console.log(`     ${name}: shut by ${[...new Set([...over].map(b => b.name))].join(', ')}; ${found.length ? `opened by hand: ${found[0]}` : 'opened by hand: NOT caught'} (${clock()})`);
		}
	} else if (close && !s.again.length) console.log(`     ${name}: shuts nothing (${clock()})`);
	if (s.again.length) {
		const before = new Set(w.can), after = new Set([...w.can, s.flag]); before.delete(s.flag);
		const free = s.again.filter(([u, t]) => !w.during(u, t, before).length), stuck = s.again.filter(([u, t]) => w.during(u, t, after).length), say = l => l.map(([u, t]) => `(${t}) of ${u.path}`);
		A(!free.length, `${name}: what was open once is shut again`, say(free)); A(!stuck.length, `${name}: and opens with it`, say(stuck));
	}
	// the way back, with this step and all later ones undone
	if (close) { const known = new Map(steps.flatMap((q, j) => q.flags.map(f => [f, j < i]))), g = new Graph(w, known), home = g.home(); g.forward(home);
	const lost = g.stuck(g.near(home)).filter(id => { const q = g.of(id); return w.reached.get(q.u)?.has(k(q.x, q.y)); });   // (the graph has every field move at once; only where somebody at this step can stand counts)
	 A(!lost.length, `${name}: there is a way back from everywhere`, [...new Set(lost.map(id => g.say(id)))]); }
	w.bar = new Set(); for (const f of s.flags) w.can.add(f);
}
w.moves = moves(steps.length); w.rounds();
if (PART !== 'after') say(!shutAt.length && (!ALL || caught.length >= 28), `each of the ${caught.length} chokes, opened by hand, is caught`, shutAt);
if (PART !== 'after') say(twice.length <= 3, `${twice.length} more are locked twice, at the tile and at the boat or lift itself: ${twice.join(', ')}`);
// and after each step its road is open: judged at the end of the next step's walk would be too kind, so step by step again below
if (ALL) {
	const v = new Walker(ctx); v.come(ctx.arriveUnit, ...ctx.region.arrive.at);
	// where our story keeps a place shut a little longer than the ground asks, and says so at the gate
	const LATER = {};
	const shut = [], still = [], due = steps.map((s, i) => steps.flatMap((t, j) => t.beyond.filter(b => (LATER[b] ? steps.findIndex(q => q.id === LATER[b]) : j) === i)));
	for (let i = 0; i < steps.length; i++) {
		// everything up to step i done, the next one not
		v.bar = new Set(steps.slice(i + 1).flatMap(s => s.flags)); v.moves = moves(i + 1); v.rounds();
		for (const b of due[i]) if (!v.at(spot(b), true)) still.push(`${steps[i].id}: ${b}`);
		for (const [u, t] of steps[i].tiles) if (v.standing(u).some(b => b.tiles.includes(t) && steps[i].over.has(b))) shut.push(`${steps[i].id}: (${t}) of ${u.path}`);
	}
	say(!shut.length, 'after each step its choke tiles are free', shut);
	say(!still.length, 'and the road beyond is reached', still);
	const never = ctx.units.filter(u => !v.reached.get(u)?.size); say(!never.length, `in the end every one of the ${ctx.units.length} maps is reached (${clock()})`, never.map(u => u.path));
}
const early = OPEN.filter(([m, n]) => first.has(m) && first.get(m) < n).map(([m, n]) => `${m} open during step ${first.get(m) + 1}, meant from ${n}`);
say(!early.length, `the ${OPEN.length} side places open no earlier than they should`, early);

}

if (!PART || PART === 'rest') {
// whoever is carried off out of the dark stays in it until he is there: the light given back just before shows the old place for a wink
{
	const wink = []; let n = 0;
	for (const [f, t] of built.files) if (/^data\/scripts\/Paldea.*\.json$/.test(f)) for (const [l, ops] of Object.entries(JSON.parse(t))) if (Array.isArray(ops)) {
		let lit = false;
		for (const o of ops) { if (o.op === 'black') lit = !o.on; else if (/^(msg|move|wait|yesno|multi)/.test(o.op)) lit = false; else if (/^warp/.test(o.op)) { n++; if (lit) wink.push(l); } }
	}
	say(n >= 15 && !wink.length, `none of the ${n} rides and falls lights up the place it leaves`, wink);
}

// ---------- the people ----------
say(ctx.trainers.length > 170 && ctx.trainers.every(t => t.level == null), `no level is written for the ${ctx.trainers.length} trainers: they follow the player`);

// ---------- the counters ----------
{
	// a counter shows nothing it has no name and no price for (overworld/ow_pvp.js shopStockNow)
	const idOf = i => i.replace(/^ITEM_/, '').toLowerCase().replace(/_/g, ''), counters = ctx.units.flatMap(u => Object.values(u.scripts).flat().filter(o => o.op === 'openmart').map(o => [u, o.items || [], o.prices || {}]));
	const nameless = counters.flatMap(([u, l, own]) => l.filter(i => !(ITEMS[idOf(i)]?.name && (ITEMS[idOf(i)].price > 0 || Object.entries(own).some(([k, p]) => idOf(k) === idOf(i) && p > 0)))).map(i => `${u.path} ${i}`));
	say(counters.length >= 30 && !nameless.length, `all the wares of the ${counters.length} counters have a name and a price in the bag`, nameless);
	const healers = ctx.units.filter(u => Object.values(u.scripts).flat().some(o => o.op === 'special' && /heal/i.test(o.name)));
	say(healers.length >= 40, `somebody heals in ${healers.length} places`, healers.map(u => u.path));
}

// ---------- the page closed at any box ----------
{
	const file = f => { const d = JSON.parse(built.files.get(f)); return d.scripts || d; };       // as they are written, with the map's own opening script
	const r = closings(Object.fromEntries(ctx.units.map(u => [u.stem, { scripts: file(`data/scripts/${u.stem}.json`), map: file(`data/maps/${u.stem}_map.json`) }])));
	say(r.entries > 1500 && !r.faults.length, `whoever closes the page at a box loses nothing and gets nothing twice (${r.ways} ways through ${r.entries} scripts)`, r.faults);
}

// ---------- nobody who stays stands in the only lane: no strong one you may run from, no den, no ordinary person ----------
// (as in GALAR, where whoever ran from a strong MIMIKYU was shut in, 2026-12-31)
{
	const inLane = [], AWAY = [[1, 0], [-1, 0], [0, 1], [0, -1]]; let n = 0;
	for (const u of ctx.units) {
		for (const o of u.map.object_events || []) {
			if (!/_STRONG_/.test(o.local_id || '') && !(o.flag === '0' && !/WANDER|WALK/.test(o.movement_type))) continue; n++;
			const g = u.ground, level = (a, b) => { const [p, q] = [g.height(...a), g.height(...b)]; return p === q || !p || !q || p === 15 || q === 15; };
			const round = ([x, y]) => AWAY.map(([a, b]) => [x + a, y + b]).filter(t => (t[0] !== o.x || t[1] !== o.y) && g.open(...t) && level([x, y], t));
			const field = from => { const seen = new Set([k(...from)]), list = [from]; for (const t of list) for (const q of round(t)) if (!seen.has(k(...q))) { seen.add(k(...q)); list.push(q); } return seen; };
			const sides = []; for (const t of round([o.x, o.y])) if (!sides.some(f => f.has(k(...t)))) sides.push(field(t));
			if (sides.filter(f => f.size > 40).length > 1) inLane.push(`${u.path}: ${o.local_id} (${o.x},${o.y}) between ${sides.map(f => f.size).join(' and ')} squares`);
		}
	}
	say(n > 300 && !inLane.length, `none of the ${n} who stay where they are stands in the only lane of a map`, inLane);
	// the NEXT line: every step of the road up to the crown in its order, then the plates, and the three long errands last
	const told = l => (l || []).map(e => steps.findIndex(s => s.flag === e.until)), road = told(ROW.story), after = told(ROW.last), inOrder = l => { const n = l.filter(i => i >= 0); return n.every((i, j) => !j || i > n[j - 1]); };
	const known = new Set([...ctx.events.values()].map(e => e.flag)), odd = [...(ROW.story || []), ...(ROW.last || [])].filter(e => !known.has(e.until)).map(e => e.until);
	const mute = steps.filter(s => ![...(ROW.story || []), ...(ROW.last || [])].some(e => e.until === s.flag)).map(s => s.id);
	say(!odd.length && !mute.length && inOrder(road) && inOrder(after) && Math.max(...road) < Math.min(...after.filter(i => i >= 0)), 'the NEXT line follows all the steps of the story in their order', [...odd, ...mute]);
}

// ---------- the wild lists ----------
{
	const wild = Object.entries(built.rows['data/encounters.json']).filter(([m]) => m.startsWith('MAP_PALDEA_')), rows = wild.flatMap(([m, t]) => Object.entries(t).flatMap(([kind, g]) => (g.slots || []).map(s => ({ m, kind, ...s }))));
	const dull = wild.filter(([, t]) => !Object.values(t).some(g => (g.slots || []).some(s => isFake(s.id)))).map(([m]) => m);
	// (a place whose scene says "battle wild" is no place with a list of its own: fourteen lost theirs to that, all of AREA ZERO among them)
	const listed = new Set(wild.map(([m]) => m)), bare = ctx.units.filter(u => u.outdoor && !listed.has(u.id) && !u.wild.length).map(u => { let n = 0; for (let y = 0; y < u.ground.h; y++) for (let x = 0; x < u.ground.w; x++) if (WILD_LAND.has(u.ground.at(x, y))) n++; return [u.path, n]; }).filter(([, n]) => n > 8);
	say(!bare.length, 'tall grass has something in it, everywhere', bare.map(b => b.join(' ')));
	say(wild.length >= 40 && !dull.length, `each of the ${wild.length} maps with wild POKéMON has a fakemon`, dull);
	const unknown = rows.filter(s => !bat[s.id]); say(!unknown.length, 'every one of them is a species the game knows', unknown.map(s => `${s.m} ${s.id}`));
	const grand = rows.filter(s => bat[s.id] && isSpecial(s.id)); say(!grand.length, 'no legendary, mythical, Ultra Beast or Paradox POKéMON is among them', grand.map(s => `${s.m} ${s.id}`));
	const own = Object.keys(bat).filter(id => bat[id].num >= 906 && bat[id].num <= 1025 && !/_/.test(id) && !isSpecial(id)), here = new Set(rows.map(s => s.id)),
		stands = new Set(ctx.units.flatMap(u => Object.values(u.scripts).flat()).filter(o => /wild|givemon/.test(o.op) && o.species).map(o => o.species.replace(/^SPECIES_/, '').toLowerCase())), more = json(path.join(ROOT, 'overworld/data/species_extra.json')), into = more.species || more;
	const got = new Set([...here, ...stands]); for (const id of got) for (const e of into[id]?.evos || []) got.add(e.target);   // (and whatever they grow into)
	const away = own.filter(id => !got.has(id));
	say(own.length >= 88 && !away.length, `all ${own.length} of PALDEA's own that are no legends can be had there: wild, standing somewhere, given, or grown from one of those`, away);
	console.log(`# ${new Set(rows.map(s => s.id)).size} species wild in PALDEA, ${new Set(rows.filter(s => isFake(s.id)).map(s => s.id)).size} of them fakemon`);
}
}

console.log(`RESULT: ${pass} passed, ${fail} failed (${clock()})`);
process.exit(fail ? 1 : 0);
