// kalos_story_test.mjs: the story of KALOS as it is written (tools/regions/KALOS/region.txt and places/), compiled here and walked.
// kalos_ground_test proves the choke points on the bare ground; this one proves that the STORY really stands on them:
//   - for each of the 23 steps, the choke tiles are shut before the step by something compiled (a person, a turn-back tile, a
//     solid door), somebody or something there says why, the step itself can be played, and nothing that comes later can be done;
//   - after the step they are open and the road beyond is reached;
//   - at every step there is a way back from wherever you can come to;
//   - and it can fail: each choke is opened once by hand, and each time that is caught.
// Then the people and things of the research (Plans/regions/KALOS.md): every trainer by name and team, a sample of the items,
// shops and gifts. Then the wild lists: a fakemon in each, all of KALOS's own species, none of the forbidden kinds.
//
// It reads committed files only for the region (nothing of KALOS in overworld/data is needed); the game's own word lists (species,
// items, moves) come from overworld/data like in every other suite.
//
// Standalone (node only, no browser; about 2 minutes on a slow machine):
//   node overworld/tests/kalos_story_test.mjs [--region DIR]      DIR: another folder than tools/regions/KALOS
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Graph } from '../../tools/regionkit/back.mjs';
import { compile } from '../../tools/regionkit/compile.mjs';
import { k, tilesetFile } from '../../tools/regionkit/ground.mjs';
import { World, near } from '../../tools/regionkit/walk.mjs';
import { ITEMS } from '../bag.js';
import { closings } from './region_close_lib.mjs';
import { bat, isFake, isSpecial } from '../../tools/wilds/lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), arg = process.argv.indexOf('--region');
const DIR = arg > 0 ? path.resolve(process.argv[arg + 1]) : path.join(ROOT, 'tools/regions/KALOS');
const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
let pass = 0, fail = 0;
const A = (ok, what, detail = '') => { if (ok) pass++; else fail++; if (!ok || detail === null) console.log(`${ok ? 'PASS' : 'FAIL'} ${what}${ok || !detail ? '' : `  [${[].concat(detail).slice(0, 8).join(' | ')}]`}`); };
const say = (ok, what, detail) => { A(ok, what, detail); if (ok) console.log(`PASS ${what}`); };
const t0 = Date.now(), clock = () => `${((Date.now() - t0) / 1000).toFixed(0)} s`;

// ---------- what KALOS brings along and the repo does not carry: its tilesets (their behaviours are committed) and people ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kalos-story-'));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
fs.mkdirSync(path.join(tmp, 'tilesets')); fs.mkdirSync(path.join(tmp, 'people'));
for (const [set, tiles] of Object.entries(json(path.join(DIR, 'ground/tile_behaviours.json')).sets)) {
	const [game, kind, name] = set.split(' '), attributes = Array(tiles.tiles).fill(0);
	for (const [b, list] of Object.entries(tiles)) if (b !== 'tiles') for (const r of list.toString().split(' ')) { const [from, to = from] = r.split('-').map(Number); for (let i = from; i <= to; i++) attributes[i] = +b; }
	fs.writeFileSync(path.join(tmp, 'tilesets', tilesetFile(name, kind === 'primary', game)), JSON.stringify({ attributes }));
}
for (const p of new Set(fs.readFileSync(path.join(DIR, 'region.txt'), 'utf8').match(/\bkalos_[a-z_]+/g))) fs.writeFileSync(path.join(tmp, 'people', `${p}.png`), '');

// ---------- the whole region compiles as it would go live ----------
const built = await compile(DIR, { release: true, more: [tmp] }), { ctx } = built, rep = built.report;
say(built.ok, `the region compiles with --release: ${ctx.units.length} maps, ${ctx.trainers.length} trainers, ${ctx.scenes.length} scenes (${clock()})`, rep.errors.map(e => `${e.file}:${e.line} ${e.code} ${e.text ?? e.message ?? ''}`));
if (!built.ok) { console.log(`RESULT: ${pass} passed, ${fail} failed`); process.exit(1); }

// ---------- names ----------
const STORY = json(path.join(DIR, 'ground/chokes.json'));
// rooms and places the ground calls otherwise than the story
const CALLED = {
	LumioseCity_SycamoresLab_3F: 'LumioseCitySouthBoulevardEast_SycamoresLab3F', LumioseCity_CafeSoleil: 'LumioseCitySouthBoulevardEast_CafeSoleil',
	LumioseCity_Route5Gate: 'LumioseCitySouthBoulevardWest_Route5Gate', LumioseCity_Route13Gate: 'LumioseCityMagentaPlaza_Route13Gate',
	LumioseCity_Route14Gate: 'LumioseCityRougePlaza_Route14Gate', LumioseCity_Route16Gate: 'LumioseCityJaunePlaza_Route16Gate',
	DayCare: 'TheDayCare', BerryField: 'TheBerryField', BallFactory: 'PokeBallFactory', BallFactory_Office: 'PokeBallFactory_Office', PowerPlant_Reactor: 'KalosPowerPlant_Reactor',
	FlareHQ_Entrance: 'TeamFlareSecretHq_Entrance', FlareHQ_Basement: 'TeamFlareSecretHq_Basement',
};
const byStem = new Map(ctx.units.map(u => [u.stem, u])), unit = n => { const u = byStem.get(`Kalos${CALLED[n] || n}`); if (!u) throw new Error(`no map ${n}`); return u; };
/** "Map", "Map mark" or "Map x y" */
const spot = s => { const [m, a, b] = s.split(' '), u = unit(m), g = u.ground; if (!a) return { u }; const p = b ? [+a, +b] : g.spots[a] || g.doors[a]?.at[0] || g.areas[a]?.slice(0, 2); if (!p) throw new Error(`no mark ${s}`); return { u, p }; };

// what "done" means for each step: the event of the story (squashed as the kit keeps it) or the badge
const DONE = {
	starter: 'letter read', viola: 1, lab: 'cafe talk', flute: 'snorlax gone', fossil: 'cave free', grant: 2, skater: 'korrina met', tower: 'tower fight won', korrina: 3, ramos: 4,
	plant: 'power back', clemont: 'red cafe talk', valerie: 'factory news', factory: 'factory free', abomasnow: 'abomasnow free', olympia: 'bookcase open', labs: 'weapon risen', hq: 'weapon stopped',
	friends: 'three friends beaten', fetch: 'wulfric met', wulfric: 8, ledge: 'ledge fight won', league: 'kalos champion',
};
const flagOf = d => (typeof d === 'number' ? ctx.region.badges[d - 1].flag : ctx.events.get(d.replace(/[^a-z]/g, ''))?.flag);
const steps = STORY.steps.map(s => ({ ...s, done: DONE[s.id], flag: flagOf(DONE[s.id]) }));
say(steps.length === 23 && steps.every(s => s.flag), 'the 23 steps have their events', steps.filter(s => !s.flag).map(s => s.id));

/** The tiles marked choke-<id> on the maps. */
const marks = id => ctx.units.flatMap(u => {
	const of = n => n === `choke-${id}` || new RegExp(`^choke-${id}-(\\d+|west|vernal)$`).test(n), g = u.ground, out = [];
	for (const [n, p] of Object.entries(g.spots)) if (of(n)) out.push([u, k(...p)]);
	for (const [n, [a, b, c, d]] of Object.entries(g.areas)) if (of(n)) for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) out.push([u, k(x, y)]);
	return out;
});
// The gate hall of VICTORY ROAD is marked beside its west mat (1,7) (2,8) (1,9); the story asks for the badges two steps further in.
const HALL = [3, 4, 5, 7, 8, 9, 10, 11].map(y => k(3, y));
for (const s of steps) {
	s.tiles = marks(s.id).filter(([u]) => u.stem !== 'KalosVictoryRoad_Gate');
	// SERENA does not wait on the tile (9,16) itself: she comes running once you are up, and nobody gets past column 17 before
	if (s.id === 'ledge') s.tiles = [10, 11, 12, 13, 14, 15, 16].map(y => [unit('VictoryRoad_OutsideEast'), k(17, y)]);
	if (s.id === 'wulfric') s.tiles.push(...HALL.map(t => [unit('VictoryRoad_Gate'), t]));
}
say(steps.every(s => s.tiles.length), `each has its choke tiles on the ground (${steps.reduce((n, s) => n + s.tiles.length, 0)})`, steps.filter(s => !s.tiles.length).map(s => s.id));

// ---------- somebody walks it ----------
/** A walker who has not done the step of `bar` yet, with the moves a visitor may use by then. */
class Walker extends World {
	constructor(c) { super(c); this.bar = new Set(); this.tried = new Set(); this.moves = new Set(); this.drop = new Set(); this.via = new Map(); }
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
		for (const f of this.bar) if (r.sets.delete(f)) this.tried.add(f);
		for (const f of r.sets) if (!this.via.has(f)) this.via.set(f, u);
		return r;
	}
	/** The same walker at the same point, to try something on. */
	twin() {
		const w = new Walker(this.ctx); w.kept = this.kept; w.can = new Set(this.can); w.done = new Set(this.done); w.reached = new Map(this.reached);
		w.starts = new Map([...this.starts].map(([u, m]) => [u, new Map(m)])); w.bar = new Set(this.bar); w.tried = new Set(this.tried); w.moves = this.moves; w.via = new Map(this.via); return w;
	}
	/** Is it reached: the tile itself, or for `beside` one next to it (or across a counter) too. */
	at({ u, p }, beside = false) { const at = this.reached.get(u); return !!at && (p ? at.has(k(...p)) || (beside && near(u.ground, at, ...p).length > 0) : at.size > 0); }
	standing(u) { return this.shut(u).active; }
}
// CUT, STRENGTH, SURF and WATERFALL ask for a number of KALOS badges (`gates` in overworld/regions_extra.json); ROCK SMASH, the bicycle and
// ROCK CLIMB are in a CHAMPION's bag already
const ROW = json(path.join(ROOT, 'overworld/regions_extra.json')).find(r => r.region === 'KALOS') || {}, GATES = ROW.gates || {};
const badgesBefore = i => steps.slice(0, i).filter(s => typeof s.done === 'number').length;
say(GATES.cut === 1 && GATES.strength === 2 && GATES.surf === 3 && GATES.waterfall === 8, 'the four moves that ask for KALOS badges are in the row of the region', JSON.stringify(GATES));
{
	const kit = JSON.parse(built.files.get('region.json')), at = l => (l || []).map(f => [f.map, f.x, f.y].join(' ')).join(), badge = l => (l || []).map(b => `${b.name} ${b.flag} ${b.leader}`.toUpperCase()).join();
	say(ROW.open === true && JSON.stringify(ROW.arrive) === JSON.stringify(kit.arrive) && at(ROW.fly) === at(kit.fly) && badge(ROW.badges) === badge(kit.badges), `the row is the one the kit writes, and open: the landing, ${kit.badges.length} badges, ${kit.fly.length} places to fly to`);
}
// VOLTAGE, FAIRY and PSYCHIC BADGE are won inside the steps whose event comes just after them
const INSIDE = { clemont: 5, valerie: 6, olympia: 7 };
const moves = i => { const n = badgesBefore(i) + Object.keys(INSIDE).filter(id => steps.findIndex(s => s.id === id) < i).length; return new Set(['ROCK SMASH', 'BIKE', 'ROCK CLIMB', ...[['CUT', 'cut'], ['STRENGTH', 'strength'], ['SURF', 'surf'], ['WATERFALL', 'waterfall']].filter(([, g]) => n >= (GATES[g] ?? 99)).map(m => m[0])]); };

const w = new Walker(ctx); w.come(ctx.arriveUnit, ...ctx.region.arrive.at);
const OPEN = Object.entries(STORY.opens), first = new Map();
/** A closed way has its line; a person stands there; a wall of snow or a shutter is there to be seen. */
const speaks = b => !b.gate || b.gate.line?.length > 0;
// SHAUNA, TIERNO and TREVOR stand one behind the other: her plank is shut when you come, and free once hers is fought
const PARTS = { friends: ['shauna on the bridge', 'tierno on the bridge'] };
/** What is wrong while step `i` is still to be done, for a walker at the end of his rounds. */
function leaks(at, i) {
	const s = steps[i], out = [];
	for (const later of steps.slice(i + 1)) if (at.can.has(later.flag)) out.push(`${later.id} is done already: ${at.road(at.via.get(later.flag))}`);
	for (const b of s.beyond) if (at.at(spot(b))) out.push(`${b} is reached: ${at.road(spot(b).u)}`);
	return out;
}
// two ladders and lifts stand free on the floor: each must be shut on all its sides (they were not)
steps.at(-1).beyond.push('TerminusCave_B3F');
const LIFTS = [['FINNIAN', '3F'], ['ESTEL', '4F'], ['RICO', '5F'], ['LYDIE', 'Top']];
const caught = [], shutAt = [];
for (let i = 0; i < steps.length; i++) {
	const s = steps[i], n = i + 1, name = `step ${n} ${s.id}`;
	w.bar = new Set([s.flag]); w.moves = moves(i);
	if (s.id === 'clemont') for (const [who, floor] of LIFTS) {
		const q = w.twin(), t = ctx.trainers.find(x => x.id?.includes(`PRISM_TOWER`) && x.id.includes(who)); q.bar.add(t?.id); q.rounds();
		A(t && q.tried.has(t.id) && !q.at(spot(`PrismTower_${floor}`)), `the lift of PRISM TOWER to ${floor} waits for ${who}`, t ? 'there is a way round' : 'no such trainer');
	}
	const parts = PARTS[s.id] ? w.twin() : null; if (parts) { for (const p of PARTS[s.id]) parts.bar.add(flagOf(p)); parts.rounds(); }
	w.rounds();
	for (const [m] of OPEN) if (!first.has(m) && w.at(spot(m))) first.set(m, i);
	A(w.tried.has(s.flag), `${name}: it can be played`, `nothing you can come to sets ${typeof s.done === 'number' ? ctx.region.badges[s.done - 1].name : s.done}`);
	const far = s.goal.filter(g => !w.at(spot(g), true)); A(!far.length, `${name}: its places are reached`, far);
	// a tile counts as shut when somebody or something stands on it or turns you back there, and when it lies behind such a one
	const over = new Set(), bare = s.tiles.filter(([u, t]) => { const l = [...w.standing(u), ...(parts?.standing(u) || [])].filter(b => b.tiles.includes(t)); for (const b of l) over.add(b); return !l.length && (parts || w).reached.get(u)?.has(t); });
	const next = (a, b) => { const [[x, y], [p, q]] = [a, b].map(t => t.split(',').map(Number)); return Math.abs(x - p) + Math.abs(y - q) === 1; };
	for (const [u, t] of s.tiles) for (const b of [...w.standing(u), ...(parts?.standing(u) || [])]) if (b.gate && (parts || b.tiles.some(q => next(q, t)))) over.add(b);
	A(!bare.length && over.size > 0, `${name}: every choke tile is shut before it`, bare.length ? bare.map(([u, t]) => `(${t}) of ${u.path}`) : 'nothing shuts it');
	const mute = [...over].filter(b => !speaks(b)); A(!mute.length, `${name}: something stands there and says why`, mute.map(b => b.name));
	const l = leaks(w, i); A(!l.length, `${name}: nothing beyond it is reached, nothing later can be done`, l);
	// the way back, with this step and all later ones undone
	const known = new Map(steps.map((q, j) => [q.flag, j < i])), g = new Graph(w, known), home = g.home(); g.forward(home);
	const lost = g.stuck(g.near(home)); A(!lost.length, `${name}: there is a way back from everywhere`, [...new Set(lost.map(id => g.say(id)))]);
	// and with that choke open the same questions must find the leak
	const q = w.twin(); q.drop = over; q.rounds(); const found = leaks(q, i); if (found.length) caught.push(s.id); else shutAt.push(s.id);
	s.over = over; w.bar = new Set(); w.can.add(s.flag);
	console.log(`     ${name}: shut by ${[...new Set([...over].map(b => b.name))].join(', ')}; ${found.length ? `opened by hand: ${found[0]}` : 'opened by hand: NOT caught'} (${clock()})`);
}
w.moves = moves(steps.length); w.rounds();
say(caught.length === steps.length, 'each choke, opened by hand, is caught', shutAt);
// and after each step its road is open: judged at the end of the next step's walk would be too kind, so step by step again below
{
	const v = new Walker(ctx); v.come(ctx.arriveUnit, ...ctx.region.arrive.at);
	const shut = [], still = [];
	for (let i = 0; i < steps.length; i++) {
		// everything up to step i done, the next one not
		v.bar = new Set(steps.slice(i + 1).map(s => s.flag)); v.moves = moves(i + 1); v.rounds();
		for (const b of steps[i].beyond) if (!v.at(spot(b), true)) still.push(`${steps[i].id}: ${b}`);
		for (const [u, t] of steps[i].tiles) if (v.standing(u).some(b => b.tiles.includes(t) && steps[i].over.has(b))) shut.push(`${steps[i].id}: (${t}) of ${u.path}`);
	}
	say(!shut.length, 'after each step its choke tiles are free', shut);
	say(!still.length, 'and the road beyond is reached', still);
	const never = ctx.units.filter(u => !v.reached.get(u)?.size); say(!never.length, `in the end every one of the ${ctx.units.length} maps is reached (${clock()})`, never.map(u => u.path));
}
const early = OPEN.filter(([m, n]) => first.has(m) && first.get(m) < n).map(([m, n]) => `${m} open during step ${first.get(m) + 1}, meant from ${n}`);
say(!early.length, `the ${OPEN.length} side places open no earlier than they should`, early);

// ---------- compiled: the files that go live really carry them ----------
{
	const file = u => JSON.parse(built.files.get(`data/maps/${u.stem}_map.json`)), none = [];
	let count = 0;
	for (const s of steps) for (const u of new Set(s.tiles.map(([m]) => m))) for (const b of s.over) if (w.blockers(u).includes(b)) for (const t of b.tiles) {
		const [x, y] = t.split(',').map(Number), m = file(u), here = l => (l || []).some(e => e.x === x && e.y === y); count++;
		const snow = (m.deepSnow?.areas || []).some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
		if (!here(m.object_events) && !here(m.coord_events) && !snow && u.ground.open(x, y) && !(built.files.get(`data/scripts/${u.stem}.json`) || '').includes(`"x":${x},"y":${y}`)) none.push(`${s.id}: (${t}) of ${u.path}`);
	}
	say(count >= 60 && !none.length, `each of the ${count} shut tiles has its person, its turn-back row, its snow or its solid door in the compiled map`, none);
}

// whoever is carried off out of the dark stays in it until he is there: the light given back just before shows the old place for a wink
{
	const wink = []; let n = 0;
	for (const [f, t] of built.files) if (/^data\/scripts\/Kalos.*\.json$/.test(f)) for (const [l, ops] of Object.entries(JSON.parse(t))) if (Array.isArray(ops)) {
		let lit = false;
		for (const o of ops) { if (o.op === 'black') lit = !o.on; else if (/^(msg|move|wait|yesno|multi)/.test(o.op)) lit = false; else if (/^warp/.test(o.op)) { n++; if (lit) wink.push(l); } }
	}
	say(n > 90 && !wink.length, `none of the ${n} rides and falls lights up the place it leaves`, wink);
}

// the ice floors of SNOWBELLE's gym turn back when their switch is pressed again: whatever you press, in whatever order, there is a
// way out, and one up to WULFRIC (the rounds above only ever turn them once)
{
	const u = unit('SnowbelleCity_Gym'), text = fs.readFileSync(path.join(DIR, 'places/SnowbelleCity.txt'), 'utf8'), COLOURS = ['blue', 'gold', 'pink', 'green'];
	const { spots, doors } = json(path.join(DIR, 'ground/layouts/LAYOUT_KALOS_SNOWBELLE_CITY_GYM.spots.json'));
	const turns = new Map([...text.matchAll(/opens @(\d+,\d+) when (not )?(\w+) floor turned/g)].map(m => [m[1], [COLOURS.indexOf(m[3]), !m[2]]]));
	const stands = new Set(Object.values(spots).map(String)), round = ([x, y]) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
	const free = (s, t) => !stands.has(`${t}`) && (turns.has(`${t}`) ? !!(s >> turns.get(`${t}`)[0] & 1) === turns.get(`${t}`)[1] : u.ground.open(...t));
	const all = new Map(), next = [{ s: 0, at: doors.mat.at[0] }];
	while (next.length) {
		const { s, at, from } = next.pop(), seen = new Set([`${at}`]);
		for (const q = [at]; q.length;) for (const t of round(q.pop())) if (!seen.has(`${t}`) && free(s, t)) { seen.add(`${t}`); q.push(t); }
		const id = `${s} ${[...seen].sort()[0]}`; from?.to.add(id); if (all.has(id)) continue;
		const n = { s, out: seen.has(`${doors.mat.at[0]}`), up: round(spots.wulfric).some(t => seen.has(`${t}`)), to: new Set() }; all.set(id, n);
		COLOURS.forEach((c, i) => { for (const t of round(spots[`${c}-switch`])) if (seen.has(`${t}`)) next.push({ s: s ^ (1 << i), at: t, from: n }); });
	}
	const never = what => { const good = new Set([...all.values()].filter(n => n[what])); for (let n = -1; n !== good.size;) { n = good.size; for (const a of all.values()) if ([...a.to].some(id => good.has(all.get(id)))) good.add(a); } return [...all.values()].filter(n => !good.has(n)).map(n => `${COLOURS.filter((_, i) => n.s >> i & 1).join('+') || 'none'} turned`); };
	const shut = never('out'), low = never('up'), once = [...all.values()].some(n => !n.s && !n.up);
	say(turns.size === 56 && all.size >= 16 && once && !shut.length && !low.length, `the floors of SNOWBELLE's gym lock nobody in: ${all.size} ways they can lie, out of each a way to the door and to WULFRIC`, [`${turns.size} tiles, ${all.size} ways`, ...shut.map(t => `no way out: ${t}`), ...low.map(t => `no way up: ${t}`)]);
}

// ---------- the people of the research ----------
const research = fs.readFileSync(path.join(ROOT, 'Plans/regions/KALOS.md'), 'utf8').split('\n').map(l => l.trimEnd());
const plain = s => s.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase();
{
	const teams = Object.entries(built.rows['data/trainer_teams.json']).filter(([id]) => id.startsWith('KALOS_')).map(([, t]) => ({ name: plain(t.name), has: t.party.map(p => plain(p.s)) }));
	let on = false, n = 0; const gone = [], other = [], spare = [];
	for (const l of research) {
		if (/^ *- Trainers/.test(l)) { on = true; continue; }
		if (/^\S/.test(l)) on = false;
		const m = on && /^\s+- (.+?): (.+)$/.exec(l.replace(/ \[.*?\]/g, '')); if (!m) continue; n++;
		const names = m[1].replace(/\(.*?\)/g, '').trim().split(/ (?:&|and) /).map(p => plain(p.split(' ').at(-1)));
		const team = m[2].replace(/\(.*?\)/g, '').split(',').map(p => plain(p.replace(/[\d;].*$/, ''))).filter(Boolean);
		// the research calls the four with the coloured glasses ADMIN; their names are in the story
		const c = teams.filter(t => names.some(x => t.name.includes(x) || (x === 'ADMIN' && /ALIANA|BRYONY|CELOSIA|MABLE/.test(t.name))));
		if (/Inver: (Golurk|Bisharp|Skuntank)/.test(l.replace(/ \[.*?\]/g, ''))) { spare.push(l); continue; }
		if (!c.length) gone.push(l.trim().slice(2)); else if (!c.some(t => team.some(s => t.has.some(h => h.startsWith(s) || s.startsWith(h))))) other.push(l.trim().slice(2));
	}
	console.log(`# ${n} lines of trainers in the research, ${teams.length} trainers of KALOS compiled`);
	say(n > 400 && !gone.length, `every trainer of the research is there by name`, gone);
	say(!other.length, 'and has a POKéMON of the team the research gives', other);
	say(spare.length === 3, 'but for three of the five teams of INVER, who has one fight and one again each day');
	say(ctx.trainers.every(t => t.level == null), 'no trainer has a level written: they follow the player');
}

// ---------- a sample of the items, shops and gifts ----------
{
	const ofUnit = stem => { const u = byStem.get(`Kalos${stem}`); return u ? { ops: Object.values(u.scripts).flat(), map: JSON.parse(built.files.get(`data/maps/${u.stem}_map.json`)) } : { ops: [], map: {} }; };
	const FOUND = `SantaluneForest PINSIRITE, SantaluneForest HERACRONITE, GlitteringCave_Passages KANGASKHANITE, FossilLab AERODACTYLITE, ShabboneauCastle_2F MAWILITE, CyllageCity_Gym TYRANITARITE,
		CyllageCity_Gym AGGRONITE, AzureBay AMPHAROSITE, ReflectionCave_B2F ALAKAZITE, LaverreCity MEDICHAMITE, LaverreCity GENGARITE, Route16 HOUNDOOMINITE, Route16 MANECTITE, FrostCavern_3F ABOMASITE,
		CouriwayTown GYARADOSITE, ChamberOfEmptiness BANETTITE, VictoryRoad_OutsideEast GARCHOMPITE, UnknownDungeon MEWTWONITE_X, UnknownDungeon MEWTWONITE_Y, KiloudeCity ABSOLITE, FrostCavern_1FRoom2 ICE_STONE`;
	const HIDDEN = `Route4 HONEY, Route11 THUNDERSTONE, Route12 NET_BALL, Route13 FIRE_STONE, Route16 MAX_REVIVE, Route19 DAMP_ROCK, Route22 FULL_RESTORE, AnistarCity SUN_STONE, SnowbelleCity ICY_ROCK,
		TerminusCave_1F MOON_STONE, TerminusCave_B3F NUGGET, UnknownDungeon OVAL_STONE, KiloudeCity MAX_REVIVE, LaverreCity LEAF_STONE, CouriwayTown PRISM_SCALE`;
	const GIVEN = `CyllageCity HM_STRENGTH, Route12_ShalourGate HM_SURF, SeasideStation HM_FLY, Route19 HM_WATERFALL, AmbretteTown TM_ROCK_SMASH, AmbretteAquarium_B1F OLD_ROD, CoumarineCity GOOD_ROD, Route16_FishingHut SUPER_ROD,
		SantaluneCity EXP_SHARE, SantaluneCity_GymWebHall TM_INFESTATION, CyllageCity_Gym TM_ROCK_TOMB, ShalourCity_Gym TM_POWER_UP_PUNCH, CoumarineCityCliff_Gym TM_GRASS_KNOT, PrismTower_Top TM_THUNDERBOLT, LaverreCity_Gym TM_DAZZLING_GLEAM,
		AnistarCity_GymStars TM_CALM_MIND, SnowbelleCity_Gym TM_ICE_BEAM, ParfumPalace_2F POKE_FLUTE, TowerOfMastery_Roof KEY_STONE, PokeBallFactory_Office MASTER_BALL, LysandreLabs_Cafe KINGS_ROCK, CyllageCity_BicycleShop BICYCLE,
		VanivilleTown_GracesHouse TOWN_MAP, ShalourCity_EastHouse EVIOLITE, GeosengeTown_WestCabin EVERSTONE, CoumarineCity_HotelCoumarine LUCKY_EGG`;
	const SOLD = `AquacordeTown_BallShop POKE_BALL, AquacordeTown_PotionShop POTION, SantaluneCity_Center X_ATTACK, LumioseCitySouthBoulevardEast_Center TM_SWORDS_DANCE, LumioseCityVernalAvenue_StoneEmporium FIRE_STONE, LumioseCityVernalAvenue_StoneEmporium CHARIZARDITE_Y,
		LumioseCityVernalAvenue_Herboriste REVIVAL_HERB, LumioseCityAutumnalAvenue_PokeBallBoutique LUXURY_BALL, CyllageCity_Center DUSK_BALL, ShalourCity_Center TM_DIG, CoumarineCity LUCK_INCENSE, LaverreCity_Center PROTEIN, AnistarCity_Center TM_BLIZZARD,
		SnowbelleCity_Center QUICK_BALL, KiloudeCity_Center TM_OVERHEAT, BaaDeMerRanch MOOMOO_MILK`;
	const MON = 'AquacordeTown CHESPIN, AquacordeTown FENNEKIN, AquacordeTown FROAKIE, LumioseCitySouthBoulevardEast_SycamoresLab3F BULBASAUR, LumioseCitySouthBoulevardEast_SycamoresLab3F CHARMANDER, LumioseCitySouthBoulevardEast_SycamoresLab3F SQUIRTLE, TowerOfMastery_Roof LUCARIO, Route12 LAPRAS, FossilLab TYRUNT, FossilLab AMAURA';
	const list = s => s.split(',').map(x => x.trim().split(' '));
	const check = (what, all, has) => { const miss = all.filter(([m, i]) => !has(ofUnit(m), i)); say(!miss.length, `${all.length} ${what} are where the research has them`, miss.map(x => x.join(' '))); };
	const gives = ({ ops }, i) => ops.some(o => ['give', 'finditem', 'giveitem'].includes(o.op) && o.item === `ITEM_${i}`);
	check('items on the ground and Mega Stones', list(FOUND), gives);
	check('hidden items', list(HIDDEN), ({ map }, i) => (map.bg_events || []).some(e => e.item === `ITEM_${i}`));
	check('gifts', list(GIVEN), gives);
	check('wares', list(SOLD), ({ ops }, i) => ops.some(o => o.op === 'openmart' && o.items?.includes(`ITEM_${i}`)));
	// a counter shows nothing it has no name and no price for (overworld/ow_pvp.js shopStockNow)
	const idOf = i => i.replace(/^ITEM_/, '').toLowerCase().replace(/_/g, ''), counters = ctx.units.flatMap(u => Object.values(u.scripts).flat().filter(o => o.op === 'openmart').map(o => [u, o.items || []]));
	const nameless = counters.flatMap(([u, l]) => l.filter(i => !(ITEMS[idOf(i)]?.name && ITEMS[idOf(i)].price > 0)).map(i => `${u.path} ${i}`));
	say(counters.length >= 30 && !nameless.length, `all the wares of the ${counters.length} counters have a name and a price in the bag`, nameless);
	check('gift POKéMON', list(MON), ({ ops }, i) => ops.some(o => o.op === 'givemon' && o.species === `SPECIES_${i}`));
	const centers = ctx.units.filter(u => u.ground.id === 'LAYOUT_KALOS_ROOM_CENTER'), dry = centers.filter(u => !Object.values(u.scripts).flat().some(o => o.op === 'openmart'));
	say(centers.length >= 16 && !dry.length, `${centers.length} CENTERs, each with its shop`, dry.map(u => u.path));
}

// ---------- the page closed at any box ----------
{
	const file = f => { const d = JSON.parse(built.files.get(f)); return d.scripts || d; };       // as they are written, with the map's own opening script
	const r = closings(Object.fromEntries(ctx.units.map(u => [u.stem, { scripts: file(`data/scripts/${u.stem}.json`), map: file(`data/maps/${u.stem}_map.json`) }])));
	say(r.entries > 2500 && !r.faults.length, `whoever closes the page at a box loses nothing and gets nothing twice (${r.ways} ways through ${r.entries} scripts)`, r.faults);
}

// ---------- the wild lists ----------
{
	const wild = Object.entries(built.rows['data/encounters.json']).filter(([m]) => m.startsWith('MAP_KALOS_')), rows = wild.flatMap(([m, t]) => Object.entries(t).flatMap(([kind, g]) => (g.slots || []).map(s => ({ m, kind, ...s }))));
	const dull = wild.filter(([, t]) => !Object.values(t).some(g => (g.slots || []).some(s => isFake(s.id)))).map(([m]) => m);
	say(wild.length >= 40 && !dull.length, `each of the ${wild.length} maps with wild POKéMON has a fakemon`, dull);
	const unknown = rows.filter(s => !bat[s.id]); say(!unknown.length, 'every one of them is a species the game knows', unknown.map(s => `${s.m} ${s.id}`));
	const grand = rows.filter(s => bat[s.id] && isSpecial(s.id)); say(!grand.length, 'no legendary, mythical, Ultra Beast or Paradox POKéMON is among them', grand.map(s => `${s.m} ${s.id}`));
	const own = Object.keys(bat).filter(id => bat[id].num >= 650 && bat[id].num <= 721 && !id.includes('_') && !isSpecial(id)), here = new Set(rows.map(s => bat[s.id]?.num)), away = own.filter(id => !here.has(bat[id].num));
	say(own.length >= 66 && !away.length, `all ${own.length} of KALOS's own that are no legends are caught there`, away);
	// where section 14 puts its fakemon: the places of the table and the first name of each
	const places = []; let on = false;
	for (const l of research) { if (/^### /.test(l)) on = /^### Fakemon, place by place/.test(l); const c = on && /^\| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/.exec(l); if (c && !/^(Place|Friend Safari|-+)/.test(c[1])) places.push([c[1], c[3].split(/[,;] ?/).map(s => s.trim().toLowerCase())]); }
	const inPlace = p => new Set(rows.filter(s => { const u = ctx.units.find(q => q.mapId === s.m); return u && (plain(u.path) + String(u.path).replace(/\D/g, '')).startsWith(plain(p) + p.replace(/\D/g, '')); }).map(s => s.id));
	const lone = places.filter(([p, ids]) => { if (p === 'Route 17') return false; const has = inPlace(p); return !ids.some(id => has.has(id)); }).map(([p, ids]) => `${p}: ${ids.join(' ')}`);
	say(places.length >= 36 && !lone.length, `and the ${places.length} places of the research's table have the ones it names`, lone);
	// ROUTE 17 is one deep field of snow without a tile of grass: there its two are met once each, on their own feet
	const snow = Object.values(byStem.get('KalosRoute17').scripts).flat(); say(['FAFURR', 'ARBLIZEN'].every(s => snow.some(o => JSON.stringify(o).toUpperCase().includes(s))), 'and the two of Route 17 are met there');
	console.log(`# ${new Set(rows.map(s => s.id)).size} species wild in KALOS, ${new Set(rows.filter(s => isFake(s.id)).map(s => s.id)).size} of them fakemon`);
}

console.log(`RESULT: ${pass} passed, ${fail} failed (${clock()})`);
process.exit(fail ? 1 : 0);
