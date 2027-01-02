// region_kit_test.mjs: tools/regionkit, which turns a region written in words into maps, scripts and tables.
//
//   1. the sample region compiles, twice to the same bytes, and touches nothing of the game's data
//   2. the shared tables are merged by key: other regions' rows stay as they are
//   3. every refusal is raised by a case that breaks its rule, and by nothing in the mended twin
//   4. every example of GUIDE.md compiles
//   5. the sample is PLAYED in the real game, over an overlay (the temp folder first, then overworld/)
//
//   node overworld/tests/region_kit_test.mjs [--node | --play] [--shots DIR]
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { compile } from '../../tools/regionkit/compile.mjs';
import { main } from '../../tools/regionkit/cli.mjs';
import { Ground, isWater, tilesetFile } from '../../tools/regionkit/ground.mjs';
import { elevCompatible } from '../engine.js';
import { parseBallScript } from '../ball_parse.js';
import { ledgerOf, mergeText, prove, writeOut, writeReal } from '../../tools/regionkit/merge.mjs';
import { BASE, CASES, FILE, HUT } from '../../tools/regionkit/refusals.mjs';
import { gateTiles } from '../../tools/regionkit/ways.mjs';
import { playRegion } from './region_play_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../');
const KIT = path.join(ROOT, 'tools/regionkit'), SAMPLE = path.join(KIT, 'sample'), DATA = path.join(ROOT, 'overworld/data');
const argv = process.argv.slice(2), SHOTS = argv.includes('--shots') ? argv[argv.indexOf('--shots') + 1] : null;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'regionkit-test-')), OUT = path.join(TMP, 'out');
const print = b => b.report.print(b.report.errors);
const sleep = ms => new Promise(r => setTimeout(r, ms));

// what the kit must never touch: the shared tables, and the game's data folder
const TABLES = ['data/map_index.json', 'data/music_map.json', 'data/encounters.json', 'data/trainer_teams.json', 'data/scripts/_index.json', 'map_regions.json'];
const untouched = () => JSON.stringify([
	TABLES.filter(f => fs.existsSync(path.join(ROOT, 'overworld', f))).map(f => { const s = fs.statSync(path.join(ROOT, 'overworld', f)); return [f, s.size, s.mtimeMs]; }),
	['maps', 'layouts', 'scripts', 'strings'].flatMap(d => fs.readdirSync(path.join(DATA, d)).filter(f => /^(Sample|Trial|LAYOUT_(SAMPLE|TRIAL)_)/.test(f))),
]);

// ---------- a small region of its own, broken one way at a time ----------
const TRIAL = path.join(TMP, 'trial'), GROUNDS = path.join(SAMPLE, 'ground/layouts');
function lay(c = {}) {
	const o = typeof c === 'string' ? { F: c } : c || {}, files = { ...BASE };
	fs.rmSync(TRIAL, { recursive: true, force: true });
	fs.mkdirSync(path.join(TRIAL, 'places'), { recursive: true });
	fs.cpSync(GROUNDS, path.join(TRIAL, 'ground/layouts'), { recursive: true });
	// two more grounds: Route 1 with a gap walled up, and with its north way out closed
	const route = JSON.parse(fs.readFileSync(path.join(GROUNDS, 'LAYOUT_SAMPLE_ROUTE_1.json'), 'utf8'));
	for (const [id, cells] of [['LAYOUT_TRIAL_SHUT', [[16, 23]]], ['LAYOUT_TRIAL_NORTH', [[10, 1], [11, 1]]]]) {
		const l = structuredClone(route); l.id = id;
		for (const [x, y] of cells) l.map[y][x] = l.map[0][0];
		fs.writeFileSync(path.join(TRIAL, `ground/layouts/${id}.json`), JSON.stringify(l));
	}
	// and one with a second opening in its north side, named in its spots as the ground's writers name them
	const two = structuredClone(route); two.id = 'LAYOUT_TRIAL_TWO';
	for (const y of [0, 1]) for (const x of [4, 5]) two.map[y][x] = two.map[y][10];
	fs.writeFileSync(path.join(TRIAL, 'ground/layouts/LAYOUT_TRIAL_TWO.json'), JSON.stringify(two));
	fs.writeFileSync(path.join(TRIAL, 'ground/layouts/LAYOUT_TRIAL_TWO.spots.json'), JSON.stringify({ spots: {}, doors: {}, areas: {}, edges: { north: { from: 10, to: 11 }, 'north-2': { from: 4, to: 5 } } }));
	for (const [k, [was, is]] of Object.entries(o.sub || {})) {
		if (!files[FILE[k]].includes(was)) throw new Error(`the trial region has no "${was}"`);
		files[FILE[k]] = files[FILE[k]].replace(was, () => is);
	}
	for (const k of 'FYGR') if (o[k]) files[FILE[k]] += o[k];
	files[FILE.Y] += HUT + (o.H || '');
	for (const [n, t] of Object.entries({ ...files, ...o.files })) fs.writeFileSync(path.join(TRIAL, n), t);
	if (o.ledger) fs.writeFileSync(path.join(TRIAL, 'names.json'), JSON.stringify({ region: 'TRIAL', flags: [], vars: [], trainers: [], trades: [], maps: {}, layouts: [], ...o.ledger }));
	return TRIAL;
}

async function nodePart() {
	const before = untouched();

	// heights are walked as the game walks them: a stair (0) joins any two, a bridge (15) leaves you yours, a cliff stops you
	const slab = (...hs) => { const g = new Ground({ id: 'SLAB', width: 1, height: hs.length, map: hs.map(h => [h << 12]) }, null, [], elevCompatible); return [g.flood([[0, 0]]).size, (g.walk([0, 0], [0, hs.length - 1]) || []).length]; };
	A(`${slab(7, 0, 5)} ${slab(7, 5, 5)} ${slab(7, 15, 5)} ${slab(5, 15, 5)}` === '3,2 1,0 2,0 3,2', 'a stair between two heights is walked, a cliff and the side of a bridge are not', [slab(7, 0, 5), slab(7, 5, 5), slab(7, 15, 5), slab(5, 15, 5)]);
	// SINNOH's snowy tall grass has no behaviour in the shared table: it is read as grass, as the engine reads it, and only there
	const tuft = (secondary_tileset, game = 'sinnoh', table = null) => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rkit-grass-')); fs.mkdirSync(path.join(dir, 'tilesets'));
		if (table) fs.writeFileSync(path.join(dir, 'tilesets', tilesetFile(secondary_tileset, false, game)), JSON.stringify({ attributes: table }));
		const b = new Ground({ id: 'TUFT', game, width: 2, height: 1, map: [[0x204, 0x205]], primary_tileset: '', secondary_tileset }, null, [table ? dir : path.join(ROOT, 'overworld/data')], elevCompatible).beh[0]; fs.rmSync(dir, { recursive: true }); return b.join(); };
	const tufts = [tuft('gTileset_Snowpoint'), tuft('gTileset_Snowpoint', 'sinnoh', [0, 0, 0, 0, 0, 0x21]), tuft('gTileset_Fortree', 'sinnoh', [0]), tuft('gTileset_Snowpoint', 'emerald', [0])];
	A(tufts[0].endsWith(',2') && tufts.slice(1).join(' ') === '0,33 0,0 0,0', 'the snowy tall grass hides POKeMON in its own tileset, and only where the table says nothing', tufts);
	// a door on a mat at the foot of an open floor: you can step onto it from beside, so the ones beside it are guarded too
	const floor = open => { const g = new Ground({ id: 'FLOOR', width: 5, height: 3, map: [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [open ? 0 : 0x400, 0, 1, 1, open ? 0 : 0x400].map((c, x) => (x === 1 && !open ? 0x400 : c))] }, null, [], elevCompatible); g.beh[2][2] = g.beh[2][3] = 0x65; return gateTiles({ ground: g }, { way: { tiles: [[2, 2], [3, 2]], from: 'down' } }).tiles.map(String).sort().join(' '); };
	A(floor(true) === '1,2 2,1 3,1 4,2' && floor(false) === '2,1 3,1', 'nobody walks round a closed way out by stepping onto its mat from the side', [floor(true), floor(false)]);

	// 1. the sample
	const one = await compile(SAMPLE, {}), two = await compile(SAMPLE, {});
	A(one.ok, 'the sample compiles', print(one));
	A([...one.files].every(([f, v]) => JSON.stringify(two.files.get(f)) === JSON.stringify(v)) && one.files.size === two.files.size, 'compiling twice gives the same bytes');
	const files = writeOut(one, OUT, []);
	A(files.length > 20 && fs.existsSync(path.join(OUT, 'data/maps/SampleFernTown_map.json')), `${files.length} files written into a temp folder`);

	// a ball with a script of its own must keep it: ball_parse.js reads an item off some labels, and then the script never runs
	const balls = [...one.files].filter(([f]) => /_map\.json$/.test(f)).flatMap(([, v]) => (typeof v === 'string' ? JSON.parse(v) : v).object_events || []).filter(o => /ITEM_BALL/.test(o.graphics_id) && o.script !== 'Common_EventScript_FindItem');
	A(balls.length > 0 && balls.every(o => !parseBallScript(o.script)), 'a ball with its own script is not taken for a plain one', balls.map(o => o.script));

	// 2. merging
	const kept = [];
	for (const t of TABLES) {
		const was = path.join(ROOT, 'overworld', t), is = path.join(OUT, t);
		if (!fs.existsSync(is) || !fs.existsSync(was)) { if (t !== 'data/scripts/_index.json') kept.push(`${t} missing`); continue; }
		const a = JSON.parse(fs.readFileSync(was, 'utf8')), b = JSON.parse(fs.readFileSync(is, 'utf8'));
		if (Array.isArray(a)) { const s = new Set(b); for (const k of a) if (!s.has(k)) kept.push(`${t} ${k}`); if (b.length <= a.length) kept.push(`${t} gained nothing`); continue; }
		for (const k of Object.keys(a)) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) kept.push(`${t} ${k}`);
		if (Object.keys(b).length <= Object.keys(a).length) kept.push(`${t} gained nothing`);
	}
	A(!kept.length, 'other regions\' rows are the same in every shared table, and ours are there', kept.slice(0, 5));
	const thrown = fn => { try { fn(); return null; } catch (e) { return `${e.code} ${e.message}`; } };
	const led = ledgerOf(SAMPLE);
	const r2 = thrown(() => mergeText('data/map_index.json', JSON.stringify({ MAP_PALLET_TOWN: 'PalletTown' }), { MAP_PALLET_TOWN: 'SampleTown' }, 'SAMPLE', 'Sample', led));
	A(/^R2 /.test(r2 || ''), 'R2: a row that belongs to another region is not taken', r2);
	const old = { MAP_PALLET_TOWN: 'PalletTown', MAP_PEWTER: 'Pewter' };
	const r3 = thrown(() => prove('data/map_index.json', JSON.stringify(old), JSON.stringify({ ...old, MAP_PEWTER: 'Other' }), {}, 'SAMPLE', 'Sample', led));
	A(/^R3 /.test(r3 || ''), 'R3: a merge that would change another row is stopped', r3);
	const r3b = thrown(() => prove('data/map_index.json', JSON.stringify(old), JSON.stringify({ MAP_PALLET_TOWN: 'PalletTown' }), {}, 'SAMPLE', 'Sample', led));
	A(/^R3 /.test(r3b || ''), 'R3: a merge that would lose another row is stopped', r3b);
	const said = [], code = await main([SAMPLE, '--write'], s => said.push(s));
	A(code === 1 && /\[R4\]/.test(said.join('\n')), 'R4: the sample is never written into the game', said.join(' | ').slice(-200));

	// 3. the refusals, one by one
	const base = await compile(lay(), {});
	A(base.ok, 'the trial region is clean before anything is broken', print(base));
	for (const [codeOf, part, bad, good, o = {}] of CASES) {
		const opt = { ...(o.release ? { release: true } : {}), lack: o.lack }, rows = b => [...b.report.errors, ...(o.warn ? b.report.warnings : [])];
		const b = rows(await compile(lay(bad), opt)), hit = b.find(e => e.code === codeOf && e.msg.includes(part));
		const only = o.release || o.warn || b.every(e => e.code === codeOf || [o.also].flat().includes(e.code));
		const g = good === null ? [] : rows(await compile(lay(good), opt)), clean = o.release || o.warn ? !g.some(e => e.code === codeOf) : !g.length;
		A(hit && hit.file && (hit.line > 0) && only && clean, `${codeOf}: "${part}"`, { bad: b.map(e => `${e.code} ${e.file}:${e.line} ${e.msg}`), good: g.map(e => `${e.code} ${e.file}:${e.line} ${e.msg}`) });
	}
	const seen = new Set([...CASES.map(c => c[0]), 'R2', 'R3', 'R4', 'R8']), used = new Set();
	for (const f of fs.readdirSync(KIT).filter(f => f.endsWith('.mjs') && f !== 'refusals.mjs')) for (const m of fs.readFileSync(path.join(KIT, f), 'utf8').matchAll(/'([TWGDPOSR]\d+)'/g)) used.add(m[1]);
	A(used.size > 40 && [...used].every(c => seen.has(c)), `every one of the ${used.size} refusals in the kit has a case`, [...used].filter(c => !seen.has(c)));

	// coming in twice finds the same hour: somebody who is only there by night is no "different map" (S12, ALOLA's cafes)
	const hour = await compile(lay({ F: '\n\tperson lass @5,6, here if night\n\t\t"The moon is out."\n' }), {});
	A(hour.ok, 'a person who is only there by night does not make the map another one', print(hour));

	// a speech that begins with a word of the language is still a speech
	const here = await compile(lay({ F: '\n\tperson lass @5,6\n\t\tonce: "Here." ; give Potion\n\t\tthen: "Bye."\n' }), {});
	A(here.ok, 'a speech beginning "Here." is a speech, not the word', print(here));

	// HISUI: somebody on the water is turned back too, and stays on the water (the river of HORSESHOE PLAINS). Six squares of the route are a pond here
	const route = JSON.parse(fs.readFileSync(path.join(GROUNDS, 'LAYOUT_SAMPLE_ROUTE_1.json'), 'utf8')), attr = JSON.parse(fs.readFileSync(path.join(DATA, 'tilesets', tilesetFile(route.primary_tileset, true, route.game)), 'utf8')).attributes;
	const water = attr.findIndex(t => (t & 0x1FF) === 0x10), pond = structuredClone(route); pond.id = 'LAYOUT_TRIAL_POND';
	for (const y of [4, 5, 6]) for (const x of [4, 5]) pond.map[y][x] = water | 0x1000;
	const wet = at => compile(lay({ sub: { F: ['LAYOUT_SAMPLE_ROUTE_1', 'LAYOUT_TRIAL_POND'] }, files: { 'ground/layouts/LAYOUT_TRIAL_POND.json': JSON.stringify(pond) }, F: `\tshut ${at}, back down, until bell rung "The current is too strong."\n` + 'person BOB man @13,12\n\t\tbefore bell rung: "Ding." ; set bell rung\n\t\tthen: "Rung."\n'.replace(/^/, '\t') }), {});
	const swim = await wet('@4,5..@5,5'), ashore = await wet('@0,5');
	A(water > 0 && swim.ok, 'a closed tile may be water: whoever swims up to it is sent back on the water', print(swim));
	A(ashore.report.errors.some(e => e.code === 'D8'), 'a wall still stops nobody', print(ashore));

	// HISUI: the cliffs for ROCK CLIMB. Between climb-X-foot and climb-X-top lie hand-holds: along them with the move, never on foot, never sideways
	{
		const g = new Ground(route, { spots: { 'climb-one-foot': [10, 10], 'climb-one-top': [10, 7] }, doors: {}, areas: {}, edges: {} }, [DATA], elevCompatible), can = { moves: new Set(['ROCK CLIMB']) };
		const up = (x, y, d, o) => { const r = g.step(x, y, g.height(x, y), d, o); return r ? [r.x, r.y].join() : null; };
		A(JSON.stringify(g.climb) === '[[10,9],[10,8]]', 'the squares between the two spots are its hand-holds', g.climb);
		A(up(10, 10, 'up', can) === '10,9' && up(10, 9, 'up', can) === '10,8' && up(10, 8, 'up', can) === '10,7' && up(10, 7, 'down', can) === '10,8', 'with ROCK CLIMB one goes up and down them');
		A(!up(10, 10, 'up', { moves: new Set() }) && !up(10, 10, 'up', { plain: true }) && !up(11, 9, 'left', can), 'without it nobody does, and nobody gets on from the side');
	}

	await outputs(one);

	// 4. the guide
	const guide = fs.readFileSync(path.join(KIT, 'GUIDE.md'), 'utf8').replace(/\r/g, ''), wrong = [];
	const leader = BASE[FILE.G].slice(BASE[FILE.G].indexOf('	leader'));   // (a gym has one leader: the guide's stands in for the trial's)
	let n = 0;
	for (const m of guide.matchAll(/^```(\w+)(?: assume=(\S+))?\r?\n([\s\S]*?)^```/gm)) {
		const k = { field: 'F', town: 'Y', room: 'H', gym: 'G', region: 'R', leader: 'L' }[m[1]];
		if (!k) continue;
		n++;
		const b = await compile(lay(k === 'L' ? { sub: { G: [leader, m[3]] } } : { [k]: m[3] }), { assume: (m[2] || '').split(',').filter(Boolean) });
		if (!b.ok) wrong.push(`line ${guide.slice(0, m.index).split('\n').length}: ${print(b)}`);
	}
	A(n >= 15 && !wrong.length, `all ${n} examples of GUIDE.md compile`, wrong);
	const shown = [...guide.matchAll(/^```(?:field|town|room|gym|leader)\b.*\r?\n([\s\S]*?)^```/gm)].map(m => m[1]).join(''), top = guide.match(/^\t+arrive .*/m)?.[0] || '';
	A(/^\t\tANNA jumps/m.test(shown) && /[A-Z] \(Simple; Tackle, Growl; holding Oran Berry; shiny\)/.test(shown) && /, captain @/.test(top), 'they show a jump, a whole member of a team and the captain', top);
	A(untouched() === before, 'the game\'s data and shared tables are untouched');
}

/** What the kit writes, where a wrong word would only show in the game. */
async function outputs(sample) {
	const json = v => (typeof v === 'string' ? JSON.parse(v) : v), get = (b, f) => json(b.files.get(f) ?? '{}'), all = (b, dir) => [...b.files].filter(([f]) => f.startsWith(`data/${dir}/`)).map(([, v]) => json(v));
	const ops = b => all(b, 'scripts').flatMap(s => Object.values(s).filter(Array.isArray).flat()), row = (b, map, id) => get(b, `data/maps/${map}_map.json`).object_events.find(o => o.local_id.endsWith(id));
	const strings = Object.assign({}, ...all(sample, 'strings')), menus = ops(sample).filter(o => o.op === 'multichoice');
	A(menus.length >= 4 && menus.every(m => strings[m.prompt]), 'every menu points at the words it asks', menus.map(m => m.prompt || 'no prompt'));
	A(row(sample, 'SampleFernTown_Mart', 'CLERK').movement_type.endsWith('FACE_RIGHT'), 'the clerk looks over the counter', row(sample, 'SampleFernTown_Mart', 'CLERK').movement_type);

	{
		const yard = BASE[FILE.Y], b = await compile(lay({ sub: { Y: [yard.split('\n')[0], yard.split('\n')[0] + ', title South Meadow Two'] } }), {});
		A(b.ok && get(b, 'data/maps/TrialYard_map.json').title === 'South Meadow Two', '`title` is what the banner says of a place whose own name is only ours', print(b));
	}
	const person = '\tperson ANNA lass @13,12\n', bell = '\tperson BOB man @4,3\n\t\tbefore bell rung: "Ding." ; set bell rung\n\t\tthen: "Rung."\n';
	const nell = '\ttrainer NELL lass @4,5, faces down\n\t\tSHINX\n\t\tmeet "Hi."\n\t\tbeaten "Oh."\n\t\ttalk "Bye."\n';
	let b = await compile(lay({ sub: { R: ['\tplaces\n', '\tmart ground LAYOUT_SINNOH_SANDGEM_TOWN_MART clerk @1,3, faces up\n\tplaces\n'] }, Y: '\tuse mart @door4\n' }), {});
	A(b.ok && row(b, 'TrialYard_Mart', 'CLERK').movement_type.endsWith('FACE_UP'), 'or where region.txt says', print(b));
	// what Kalos asked of the ground
	const route2 = { sub: { F: ['LAYOUT_SAMPLE_ROUTE_1', 'LAYOUT_TRIAL_TWO'], R: ['\t\tYard\n', '\t\tYard\n\t\tLake\n'] }, files: { 'places/Lake.txt': 'place Lake   kind route, ground LAYOUT_SAMPLE_FERN_TOWN\n\tsouth -> Field\n' } };
	b = await compile(lay({ ...route2, F: '\tnorth-2 -> Lake\n' }), {});
	const field = x => get(x, 'data/maps/TrialField_map.json'), joins = (field(b).connections || []).map(c => `${c.map} ${c.direction} ${c.offset}`).sort().join();
	A(b.ok && joins === 'MAP_TRIAL_LAKE up -6,MAP_TRIAL_YARD up 0', 'a side with two openings leads to two places, each over its own', print(b) || joins);
	b = await compile(lay(`\tdeep snow @2,16..@4,18, @14,16..@19,18 until bell rung\n${bell}`), {});
	A(b.ok && JSON.stringify(field(b).deepSnow) === JSON.stringify({ areas: [[2, 16, 4, 18], [14, 16, 19, 18]], ride: 'FLAG_TRIAL_EV_BELL_RUNG' }), 'deep snow is written into the map with the event that treads a way', print(b) || field(b).deepSnow);
	b = await compile(lay({ F: `\tdeep snow @2,13..@21,13 until bell rung\n${bell.replace('@4,3', '@4,27')}`, sub: { R: ['Field@start', 'Yard@square'] } }), {});
	A(!b.ok && /bell rung|nobody|reach/.test(print(b)), 'and the walker does not go through it', print(b));
	b = await compile(lay(`\topens @9,1 when bell rung, open like @10,1\n\tdoor @9,1 -> room Den\n\troom Den   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1\n${bell}`), {});
	const tiles = JSON.parse(fs.readFileSync(path.join(TRIAL, 'ground/layouts/LAYOUT_SAMPLE_ROUTE_1.json'), 'utf8')).map, set = ops(b).filter(o => /setmetatile/i.test(o.op) && o.x === 9 && o.y === 1);
	A(b.ok && set.some(o => JSON.stringify(o).includes(String(tiles[1][10] & 0x3FF))) && field(b).coord_events.some(c => c.x === 9 && c.y === 1) && ops(b).some(o => o.op === 'warp' && o.map === 'MAP_TRIAL_FIELD_DEN'), 'a door drawn as a wall opens, and leads on', print(b) || set.length ? { e: print(b), set } : ops(b).map(o => o.op).filter((o, i, l) => l.indexOf(o) === i));
	// on the map's other grounds too: what an `opens` line draws open is shut by design there; a door walled up with no such line is a fault
	b = await compile(lay(`\topens @9,1 when bell rung, open like @10,1\n\tdoor @9,1 -> room Den\n\troom Den   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1\n${bell}\tstate after bell rung:\n\t\tground LAYOUT_TRIAL_SHUT\n`), {});
	A(b.ok, 'a door drawn as a wall may be one on another ground of its map as well', print(b));
	const yard = JSON.parse(fs.readFileSync(path.join(GROUNDS, 'LAYOUT_SAMPLE_FERN_TOWN.json'), 'utf8')), wall = new Ground(yard, null, [DATA], elevCompatible).doors.door1.at;
	yard.id = 'LAYOUT_TRIAL_WALLED'; for (const [x, y] of wall) yard.map[y][x] = yard.map[3][5];
	for (const line of ['', '\topens @door1 when bell rung, shut like @5,3\n', '\topens @door2 when bell rung, open like @door2\n']) {
		b = await compile(lay({ F: bell, Y: `${line}\tstate after bell rung:\n\t\tground LAYOUT_TRIAL_WALLED\n`, files: { 'ground/layouts/LAYOUT_TRIAL_WALLED.json': JSON.stringify(yard) } }), {});
		A(b.report.errors.length === 1 && b.report.errors[0].code === 'D5' && /@door1 is not a door tile on LAYOUT_TRIAL_WALLED/.test(print(b)), `a door walled up on another ground is refused (${line.trim() || 'no opens line'})`, print(b) || 'compiled');
	}
	// a swimmer in the water, and nobody else
	const pond = JSON.parse(fs.readFileSync(path.join(GROUNDS, 'LAYOUT_SAMPLE_ROUTE_1.json'), 'utf8')), wet = Array.from({ length: 1024 }, (_, i) => i).find(i => isWater(new Ground({ ...pond, width: 1, height: 1, map: [[i]] }, null, [DATA], elevCompatible).at(0, 0)));
	pond.id = 'LAYOUT_TRIAL_POND'; pond.map[12][13] = pond.map[12][14] = 1 << 12 | wet;
	const swim = pic => compile(lay({ sub: { F: ['LAYOUT_SAMPLE_ROUTE_1', 'LAYOUT_TRIAL_POND'] }, F: `\ttrainer CORAL ${pic} @13,12, faces right, sees 1\n\t\tSHINX\n\t\tmeet "A"\n\t\tbeaten "B"\n\t\ttalk "C"\n`, files: { 'ground/layouts/LAYOUT_TRIAL_POND.json': JSON.stringify(pond) } }), {});
	b = await swim('SWIMMER_F_WATER'); const dry = await swim('SWIMMER_F_LAND');
	A(wet && b.ok && field(b).object_events.some(o => o.x === 13 && o.y === 12 && o.elevation === 1) && dry.report.errors.map(e => e.code).join() === 'G1', 'a swimmer drawn in the water stands in the water; nobody else does', [wet, print(b), print(dry)]);
	b = await compile(lay(`\tshut @10,2..@11,2, back down, until bell rung by BOB "Not yet."\n${bell}`), {});
	const rows2 = field(b).coord_events.filter(c => c.y === 2 && (c.x === 10 || c.x === 11));
	A(b.ok && rows2.length === 2, 'one person shuts a whole row of tiles', print(b) || field(b).coord_events);
	b = await compile(lay({ F: bell, sub: { Y: ['-> room Hut', '-> room Hut   closed until bell rung "The door is locked."'] } }), {});
	A(b.ok && Object.values(get(b, 'data/strings/TrialYard.json')).some(s => /locked/.test(s)), 'a door may be locked with nobody at it', print(b));
	b = await compile(lay({ F: bell, Y: '\topens @door1 when bell rung, shut like @5,3\n' }), {});
	A(b.ok && ops(b).some(o => o.op === 'setmetatile' && o.x === 5 && o.y === 5 && o.impassable) && get(b, 'data/maps/TrialYard_map.json').shutWarps?.join() === '5,5', 'a real door stays shut until a script opens it', print(b));
	const tower = CASES.find(c => c[0] === 'W6' && /only of floors/.test(c[1]))[3];
	b = await compile(lay(tower), {});
	A(b.ok && b.files.has('data/maps/TrialTower_1F_map.json') && b.files.has('data/maps/TrialTower_2F_map.json') && !b.files.has('data/maps/TrialTower_map.json') && get(b, 'data/maps/TrialTower_2F_map.json').warp_events.length === 1, 'a tower may be made only of floors, and is no map itself', print(b) || [...b.files.keys()]);
	b = await compile(lay({ H: '\t\tdrop @5,2 -> @5,6\n' }), {});
	A(b.ok, 'a rope lets you down inside one room', print(b));
	// a writer looks at his own places while others write theirs
	const far = { sub: { R: ['\tplaces\n', '\tevent bridge mended "in the Yard"\n\tplaces\n'] }, F: '\tperson ANNA lass @13,12\n\t\tafter bridge mended: "It holds."\n\t\tthen: "It is broken."\n', files: { 'places/Gym.txt': 'place Gym   rubbish\n' } };
	b = await compile(lay(far), { mine: ['Field', 'Yard'] });
	A(b.ok && [...b.files.keys()].every(f => !/Gym/.test(f)) && b.report.warnings.some(e => /bridge mended/.test(e.msg)), '--mine reads only the places named, and takes the events of region.txt on trust', print(b) || b.report.warnings.map(e => e.msg));
	b = await compile(lay({ ...far, files: {} }), {});
	A(!b.ok && /bridge mended/.test(print(b)), '...but the whole region does not', print(b));
	const more = path.join(TMP, 'more'); fs.mkdirSync(path.join(more, 'layouts'), { recursive: true }); fs.mkdirSync(path.join(more, 'people'), { recursive: true });
	const trial = lay('\tperson ANNA trial_lady @13,12, "Hi."\n'); fs.renameSync(path.join(trial, 'ground/layouts/LAYOUT_SAMPLE_ROUTE_1.json'), path.join(more, 'layouts/LAYOUT_SAMPLE_ROUTE_1.json'));
	fs.copyFileSync(path.join(DATA, 'people/lass.png'), path.join(more, 'people/trial_lady.png'));
	const without = await compile(trial, {}); b = await compile(trial, { more: [more] });
	A(!without.ok && b.ok, '--more takes layouts and people from another folder too', print(b) || print(without));

	b = await compile(lay(`${person}\t\tonce: give TM Infestation ; give TM Hidden Power\n\t\tthen: "Bye."\n`), {});
	const given = ops(b).filter(o => o.op === 'give').map(o => o.item), said = Object.values(get(b, 'data/strings/TrialField.json'));
	A(given.join() === 'ITEM_TM_INFESTATION,ITEM_TM_HIDDEN_POWER' && said.some(s => /received one/i.test(s)), 'a TM goes by the name of its move, and somebody gives it', { given, said, e: print(b) });
	b = await compile(lay('\tberry Oran @18,13\n\tberry Oran @20,13\n'), {});
	const c = await compile(lay('\tberry Oran @3,19\n\tberry Oran @18,13\n\tberry Oran @20,13\n'), {}), tree = (k, x) => get(k, 'data/maps/TrialField_map.json').object_events.find(o => o.x === x && o.script === 'BerryTreeScript')?.trainer_sight_or_berry_tree_id;
	A(b.ok && c.ok && tree(b, 18) && [18, 20].every(x => tree(b, x) === tree(c, x)), 'a tree keeps its name when another is planted before it', [tree(b, 18), tree(c, 18)]);
	b = await compile(lay(`\twild cave: ZUBAT 100\n${nell}`), {});
	A(!b.report.errors.some(e => e.code !== 'G10'), 'a cave\'s list is a floor\'s list', print(b));
	const lv = r => r.filter(e => e.code === 'R5' && /levels/.test(e.msg)).length, old = { lack: ['levels'] }, was = await compile(lay(nell), old), rel = await compile(lay(nell), { ...old, release: true });
	A(lv(b.report.warnings) === 0 && lv(was.report.warnings) === 1 && lv(rel.report.errors) === 1, 'no word about levels, for they follow the player; an engine without that gets one, and a release refuses it');
	await parts(ops, get, row);
	// three teams for one rival: one scene each, on the same tiles
	const start = ['ANNA', 'BOB'].map((n, i) => `\tperson ${n} lass @${13 + i * 2},${12 + i * 3}\n\t\tbefore ${n} chosen: "Me?" ; set ${n} chosen\n\t\tthen: "Me."\n`).join('');
	const rival = (n, mon) => `\tscene Rival ${n}   once, step on @10,8..@11,8, ${n}\n\t\tPIP enters from north to @10,6\n\t\tbattle PIP#${n.split(' ').at(-2).toLowerCase()} (${mon})\n\t\t\tbeaten "Oh."\n\t\tPIP leaves north\n`;
	b = await compile(lay(`${start}${rival('after ANNA chosen', 'SHINX')}${rival('if BOB chosen and not ANNA chosen', 'BIDOOF').replace('#anna', '#bob')}`), {});
	A(b.ok && Object.keys(b.ctx.teams).filter(t => /PIP/.test(t)).length === 2, 'a rival has a team for each start, on the same tiles', { e: print(b), t: Object.keys(b.ctx.teams) });

	// names that are in saves already
	const gymFlag = k => ops({ files: [...k.files].filter(([f]) => /scripts\/TrialGym/.test(f)) }).find(o => o.op === 'setflag' && /BADGE/.test(o.flag))?.flag;
	b = await compile(lay({ ledger: { badges: { 'STONE BADGE': 1 } }, sub: { R: ['badges STONE BADGE', 'badges WATER BADGE, STONE BADGE'] }, F: nell + '\t\twon: badge WATER BADGE\n' }), {});
	A(b.ok && gymFlag(b) === 'FLAG_TRIAL_BADGE_1' && ops(b).some(o => o.flag === 'FLAG_TRIAL_BADGE_2'), 'a badge put in front of the others leaves their flags as they are', { gym: gymFlag(b), e: print(b) });
	b = await compile(lay({ ledger: { flags: ['FLAG_TRIAL_EV_OLD_BELL', 'FLAG_TRIAL_SCENE_FIELD_OLD', 'FLAG_TRIAL_FIELD_CY_ONCE'], vars: ['VAR_TRIAL_SCENE_FIELD_OLD'], trainers: ['TRAINER_TRIAL_FIELD_NELLY'], maps: { MAP_TRIAL_YARD_SHED: 'TrialYard_Shed' } },
		R: '\trenamed FLAG_TRIAL_EV_OLD_BELL -> FLAG_TRIAL_EV_BELL_RUNG\n\trenamed FLAG_TRIAL_SCENE_FIELD_OLD -> FLAG_TRIAL_SCENE_FIELD_TEST\n\trenamed VAR_TRIAL_SCENE_FIELD_OLD -> VAR_TRIAL_SCENE_FIELD_TEST\n\trenamed FLAG_TRIAL_FIELD_CY_ONCE -> FLAG_TRIAL_FIELD_ANNA_ONCE\n\trenamed TRAINER_TRIAL_FIELD_NELLY -> TRAINER_TRIAL_FIELD_NELL\n\trenamed MAP_TRIAL_YARD_SHED -> MAP_TRIAL_YARD_HUT\n',
		F: `${bell}${nell}${person}\t\tonce: "Hi."\n\t\tthen: "Ho."\n\tscene Test   once, step on @10,8..@11,8\n\t\t"One."\n` }), {});
	const text = JSON.stringify([...b.files]);
	A(b.ok && ['EV_OLD_BELL', 'SCENE_FIELD_OLD', 'FIELD_CY_ONCE', 'FIELD_NELLY', 'MAP_TRIAL_YARD_SHED'].every(n => text.includes(n)) && !/EV_BELL_RUNG|SCENE_FIELD_TEST|FIELD_ANNA_ONCE|TRAINER_TRIAL_FIELD_NELL\b|MAP_TRIAL_YARD_HUT/.test(text) && b.ctx.teams.TRIAL_FIELD_NELLY, 'a renamed event, scene, state, trainer and map stay what they are in a save', { e: print(b), teams: Object.keys(b.ctx.teams) });

	// writing a part, into a copy of the shared tables
	const game = path.join(TMP, 'game'), tables = Object.keys(b.rows || {}).concat('data/music_map.json', 'data/encounters.json');
	for (const t of new Set(tables)) { fs.mkdirSync(path.dirname(path.join(game, t)), { recursive: true }); fs.copyFileSync(path.join(ROOT, 'overworld', t), path.join(game, t)); }
	for (const d of ['maps', 'strings', 'layouts']) fs.mkdirSync(path.join(game, 'data', d), { recursive: true });
	const dir = lay(nell), aim = async () => { const k = await compile(dir, {}); Object.assign(k.ctx, { engineDir: game, dataDir: path.join(game, 'data') }); return k; };
	const refused = fn => { try { fn(); return ''; } catch (e) { return `${e.code} ${e.message}`; } }, index = () => Object.keys(JSON.parse(fs.readFileSync(path.join(game, 'data/map_index.json'), 'utf8'))).filter(k => /^MAP_TRIAL_/.test(k));
	let w = refused(() => writeOut(sample, path.join(game, 'data'), []));
	A(!/^R4/.test(w), 'a folder of its own may be anywhere', w);
	Object.assign(sample.ctx, { engineDir: game, dataDir: path.join(game, 'data') });
	w = [game, path.join(game, 'data'), path.join(game, 'data/new/place')].map(d => refused(() => writeOut(sample, d, [])));
	A(w.every(x => /^R4 /.test(x)), 'R4: --out into the game\'s own folder is refused', w);
	b = await aim(); w = refused(() => writeReal(b, ['Field']));
	A(/^R8 .*Yard/.test(w) && !index().length && !fs.existsSync(path.join(dir, 'names.json')), 'R8: a part that leads to places the game has not got is refused, and names them', { w, index: index() });
	A(/^W6 /.test(refused(() => writeReal(b, ['Feild']))), 'a place that is not there is refused, not left out');
	writeReal(b); const full = index().length;
	fs.appendFileSync(path.join(dir, FILE.F), '\titem Potion @20,3\n\ttrainer BRAM man @20,15, faces up\n\t\tBIDOOF\n\t\tmeet "Hi."\n\t\tbeaten "Oh."\n\t\ttalk "Bye."\n');
	fs.appendFileSync(path.join(dir, FILE.Y), '\troom Attic   ground LAYOUT_SINNOH_ETERNA_CITY_HOUSE1\n\t\thole @4,6 -> Yard@square\n\ton Hut:\n\t\tsign @5,4 "New."\n');
	b = await aim(); w = refused(() => writeReal(b, ['Field']));
	const led = ledgerOf(dir), teams = JSON.parse(fs.readFileSync(path.join(game, 'data/trainer_teams.json'), 'utf8'));
	A(!w && full >= 4 && index().length === full && !index().includes('MAP_TRIAL_YARD_ATTIC') && !led.maps.MAP_TRIAL_YARD_ATTIC && teams.TRIAL_FIELD_BRAM && teams.TRIAL_GYM_ROCCO && led.trainers.includes('TRAINER_TRIAL_FIELD_BRAM'), 'a part writes its own rows; the others keep theirs, and nothing unwritten is listed', { w, full, now: index() });

	// the word lists
	const out = [], code = await main(['words', 'items', 'infest'], s => out.push(s));
	A(code === 0 && /tminfestation/.test(out.join('\n')) && (await main(['words', 'nothing'], () => {})) === 1, 'words looks a name up', out.join().slice(0, 200));
}

/** What the engine's newer parts are given: a word that is wrong here is a scene that quietly does nothing. */
async function parts(ops, get, row) {
	const scene = (...l) => `\tperson ANNA lass @13,12\n\t\t"Hi."\n\tscene Test   once, step on @10,8..@11,8\n${l.map(x => `\t\t${x}\n`).join('')}`, of = (b, op) => ops(b).filter(o => o.op === op);
	let b = await compile(lay({ F: scene('PIP enters from north to @10,6', 'PIP !', 'PIP ?', 'PIP ...', 'PIP heart', 'ANNA and PIP walk to @14,11, @12,7', 'battle PIP (SHINX) with ANNA (STARLY)', '\tbeaten "Oh."', 'PIP leaves north', 'ANNA goes home') }), {});
	A(b.ok && of(b, 'emote').map(o => o.kind).join(' ') === '! ? ... heart', 'the four marks over a head', { e: print(b), got: of(b, 'emote') });
	const both = of(b, 'move').filter(o => o.also), n = s => s.filter(x => x.dir).length;
	A(both.length === 1 && both[0].also.length === 1 && n(both[0].steps) > 0 && n(both[0].also[0].steps) > 0 && both[0].who !== both[0].also[0].who, 'two walk in one deed', of(b, 'move'));
	const fight = of(b, 'trainerbattle').find(o => o.partner);
	A(fight && b.ctx.teams[fight.partner.replace(/^TRAINER_/, '')] && fight.partner !== fight.args[0], 'a friend at your side has a team of her own', { fight, t: Object.keys(b.ctx.teams) });
	b = await compile(lay({ F: '\ttrainer IDA & UWE lass & camper @9,17 & @10,17, faces up, sees 2\n\t\tSHINX & STARLY\n\t\tmeet "A" & "B"\n\t\tbeaten "C" & "D"\n\t\ttalk "E" & "F"\n\t\twon: give Potion\n\tcut @16,23, stays\n' }), {});
	const pair = of(b, 'battle2'), eyes = ['IDA', 'UWE'].map(x => row(b, 'TrialField', x));
	A(b.ok && pair.length === 2 && pair.every(o => eyes.every(e => [o.whoA, o.whoB].includes(e.local_id))) && eyes.every(e => e.trainer_type === 'TRAINER_TYPE_NORMAL' && String(e.trainer_sight_or_berry_tree_id) === '2'), 'both of a pair see you, and either one\'s fight names both', { e: print(b), pair, eyes });
	const tree = get(b, 'data/maps/TrialField_map.json').object_events.find(o => /CUTTABLE_TREE/.test(o.graphics_id));
	A(/^FLAG_TRIAL_TREE_/.test(tree?.flag), 'a tree that stays gone has a flag', tree);
	b = await compile(lay('\tperson CLIFF hiker @15,15\n\t\ttrade BIDOOF for BUNEARY\n\t\t\task "Mine for yours?"\n\t\t\tno "Pity."\n\t\t\tdone "Fine."\n\tstanding SHINX @18,19\n\t\tfight, boss, no catching\n\t\t\tgone: "Gone."\n'), {});
	const t = Object.values(b.rows['trades.json']).flatMap(x => (x.ask ? [x] : Object.values(x))).find(x => x?.ask);
	A(b.ok && t?.ask === 'Mine for yours?' && t.no === 'Pity.' && t.done === 'Fine.', 'a trader\'s own words are in his row', { e: print(b), t });
	const wild = of(b, 'wildbattle')[0];
	A(wild?.boss === true && wild.noCatch === true, 'one of a kind says so', wild);
	const rowOfB = b;
	// caught and beaten part, where the writer says so; without it both go on as "gone"
	const boss = more => compile(lay(`	standing SHINX @18,19\n		fight, boss\n			gone: "It is gone."\n${more}			ran: "It looks after you."\n`), {}), seven = k => ops(k).filter(o => (o.op === 'branch' || o.op === 'if') && JSON.stringify(o).includes('"value":7'));
	b = await boss('			caught: "It is yours."\n'); const plain = await boss('');
	A(b.ok && plain.ok && seven(b).length === 1 && !seven(plain).length && /It is yours/.test(JSON.stringify([...b.files])), 'one of a kind that was caught has words of its own', { e: print(b) + print(plain), seven: seven(b) });
	// a rematch may draw one of several teams
	const again = teams => compile(lay(`	trainer IDA lass @9,17, faces up, sees 2\n		SHINX\n		meet "A"\n		beaten "B"\n		talk "C"\n		rematch daily, team ${teams}\n`), {}), bouts = k => ops(k).filter(o => o.op === 'trainerbattle' && /REMATCH/.test(o.args[0])).map(o => o.args[0]);
	b = await again('SHINX or STARLY, BIDOOF or BUNEARY'); const one = await again('SHINX');
	A(b.ok && of(b, 'random').map(o => o.max).join() === '3' && new Set(bouts(b)).size === 3 && bouts(b).every(t => b.ctx.teams[t.replace(/^TRAINER_/, '')]) && b.ctx.teams[bouts(b)[1].replace(/^TRAINER_/, '')].party.length === 2, 'a rematch draws one of its teams', { e: print(b), t: bouts(b), r: of(b, 'random') });
	A(one.ok && bouts(one).length === 1 && bouts(one)[0] === bouts(b)[0] && !of(one, 'random').length, 'one team needs no lot, and keeps its name when more join it', { e: print(one), t: bouts(one) });
	// the League's last room: whose region it is goes along
	b = await compile(lay({ F: scene('ANNA "Come in."', 'hall of fame') }), {});
	A(b.ok && of(b, 'special').some(o => o.name === 'UnovaHallOfFame' && o.region === 'TRIAL'), 'the HALL OF FAME is told whose it is', { e: print(b), s: of(b, 'special') });
	const r = get(rowOfB, 'region.json');
	A(r.open === false, 'the region\'s row is shut', r);
	A(JSON.stringify([r.arrive.x, r.arrive.y, r.arrive.captain]) === '[10,12,[19,7]]' && r.arrive.label === 'Field (Trial)', 'it says where the captain stands, and the list of sailings names the region with the town', r.arrive);
	b = await compile(lay('\tperson CLIFF hiker @15,15\n\t\ttrade BIDOOF for BUNEARY\n\t\t\task "Well, {player}?"\n'), {});
	const words = Object.values(b.rows['trades.json'] || {}).flatMap(x => (x.ask ? [x] : Object.values(x))).find(x => x?.ask)?.ask, E = await import('../events.js');
	A(b.ok && E.normalizeText(words || '', { playerName: 'MAY' }) === 'Well, MAY?', 'a trader calls you by your name', { e: print(b), words });
	// events of which never two are set: a rival for each starter needs no "and not the others"
	const pick = { Y: `	person BOB man @4,2
		before wet chosen or hot chosen:
			choose "Which?" Wet, Hot
				Wet: set wet chosen
				Hot: set hot chosen
		then: "Yours."
	scene Wet one   once, step on @10,8..@11,8, if wet chosen
		"Drip."
	scene Hot one   once, step on @10,8..@11,8, if hot chosen
		"Hiss."
` };
	b = await compile(lay(pick), {});
	const alone = await compile(lay({ ...pick, sub: { R: ['	places\n', '	only one of wet chosen, hot chosen\n	places\n'] } }), {});
	A(!b.ok && /S8/.test(print(b)) && alone.ok, 'events that shut each other out need no "and not"', { b: print(b), alone: print(alone) });
	// a cry is a sound of its own, and a scene may start on tiles that do not lie in one block
	b = await compile(lay('\tscene Howl   once, step on @10,8, @11,8\n\t\tcry SHINX\n\t\t"It howls."\n'), {});
	const howl = ops(b).find(o => o.op === 'sound'), played = [], Snd = await import('../sound.js');
	globalThis.Audio = class { constructor(u) { this.u = u; } cloneNode() { return this; } play() { played.push(this.u); return Promise.resolve(); } };
	Snd.byName(howl?.id); Snd.byName('door'); delete globalThis.Audio;
	A(b.ok && howl?.id === 'cry:shinx' && played.join() === 'data/sounds/cries/shinx.ogg,data/sounds/sfx/door.ogg', 'a scene can let a POKeMON cry', { e: print(b), howl, played });
	A(b.ok && Object.values(b.files.size ? get(b, 'data/maps/TrialField_map.json').coord_events : []).length === 2, 'a scene may start on tiles named one by one', print(b));
	// whoever is brought somewhere by a talk or by a scene stands on no door there: the scene that waits must know that tile too
	b = await compile(lay({ F: '\tperson GUS man @15,15\n\t\t"Hop on." ; warp to Yard@12,10\n\tscene Ride   once, step on @10,8\n\t\t"Off we go." ; warp to Yard@square\n', Y: '\tscene Welcome   once, on enter\n\t\tyou walk to @11,9\n\t\tyou face up\n' }), {});
	const yard = b.ok ? get(b, 'data/scripts/TrialYard.json') : {}, first = Object.entries(yard).flatMap(([l, o]) => (l.includes('SceneWelcome') ? o : [])), wrong = [], known = [];
	for (let i = 0; i + 2 < first.length; i++) if (first[i].cond?.var === 'VAR_0x8004' && first[i + 1].cond?.var === 'VAR_0x8005') {
		let x = first[i].cond.value, y = first[i + 1].cond.value; known.push(`${x},${y}`);
		for (const o of yard[first[i + 2].label]) if (o.op === 'move') for (const { dir } of o.steps) { x += (dir === 'right') - (dir === 'left'); y += (dir === 'down') - (dir === 'up'); }
		if (x !== 11 || y !== 9) wrong.push([known.at(-1), x, y]);
	}
	A(b.ok && known.includes('12,10') && known.includes('10,8') && !wrong.length, 'a scene on entering leads you to its mark from wherever you are put down', { e: print(b), known, wrong, first: first.slice(0, 6) });
	b = await compile(lay('\tperson ELENA lass @15,15\n\t\ttrade anything for EEVEE\n'), {});
	const free = Object.values(b.rows['trades.json']?.trades || {}).find(x => x.give === 'eevee'), Tr = await import('../trades.js');
	A(b.ok && Tr.accepts(free, { speciesId: 'bidoof' }) && Tr.accepts(free, { speciesId: 'onix' }) && !Tr.accepts({ want: 'onix' }, { speciesId: 'bidoof' }), 'a trader may take anything', { e: print(b), free });

	// closed in the middle: at each line that is said, the game is shut and the whole thing starts over
	const cutOff = (k, label) => {
		const program = get(k, 'data/scripts/TrialField.json'), strings = get(k, 'data/strings/TrialField.json'), bad = []; let lines = 1;
		for (let cut = 1; cut <= lines; cut++) {
			E.resetStory(); const had = []; let n = 0, all = false;
			const put = (id, c = 1) => had.push(`${id} ${c}`), actor = { tx: 0, ty: 0, facing: 'down' };
			const ctx = { dialog: { open() { n++; if (!all && n === cut) throw new Error('shut'); if (all) lines = Math.max(lines, n); }, blocking: false }, player: { tx: 10, ty: 8, facing: 'down' }, npcById: () => actor, strings, common: {}, playerName: 'MAY', rivalName: 'BLUE', giveItem: put, takeItem: (id, c) => put('-' + id, c), giveMon: s => put(s), giveEgg: s => put(s), giveMoney: c => put('money', c), spendMoney: c => put('-money', c), hasItem: () => true, money: () => 9000, prompt() { E.setVar('VAR_RESULT', 1); }, partyCount: () => 1, healParty() {}, special() {}, showObj() {}, hideObj() {}, setObjXy() {} };
			const play = () => { const cs = new E.Cutscene(); cs.run(program, label, ctx, () => {}); for (let i = 0; cs.cur && i < 9000; i++) cs.update(1); };
			let shut = false; try { play(); } catch (e) { if (e.message !== 'shut') throw e; shut = true; }
			n = 0; all = true; play();
			const twice = had.filter((x, i) => had.indexOf(x) !== i);
			if (!shut || twice.length || had.length !== k.gifts) bad.push({ cut, shut, had });
		}
		E.resetStory(); return { bad, lines };
	};
	const label = (k, w) => Object.keys(get(k, 'data/scripts/TrialField.json')).find(l => l.endsWith(w));
	b = await compile(lay({ F: scene('ANNA "One."', 'give Potion', 'give pokemon EEVEE', 'ANNA "Two."', 'give one of Oran Berry, Pecha Berry', 'give Potion 2 "For the road."', 'give egg TOGEPI', 'if money 500:', '\ttake money 500', '\tANNA "Three."', 'ANNA "Four."') }), {});
	b.gifts = 6; let c = b.ok && cutOff(b, label(b, 'Test'));
	A(b.ok && !c.bad.length && c.lines >= 8, 'a scene shut off in the middle gives and takes each thing once, however often it starts over', { e: print(b), ...c });
	b = await compile(lay('\tperson CY lass @13,12\n\t\tonce: "Here." ; give Potion ; "And here." ; give Oran Berry 2 "Eat well."\n\t\tthen: "Bye."\n'), {});
	b.gifts = 2; c = b.ok && cutOff(b, label(b, '_Cy'));
	A(b.ok && !c.bad.length && c.lines >= 5, 'and so does somebody with a present', { e: print(b), ...c });
	b = await compile(lay({ F: scene('give Potion', 'ANNA "One."', 'give Potion', 'if money 500:', '\tgive Oran Berry', 'else:', '\tgive Oran Berry') }), {});
	const got = new Set(ops(b).filter(o => o.op === 'setflag' && /_GOT_/.test(o.flag)).map(o => o.flag));
	A(b.ok && got.size === 4 && [...got].every(f => b.ctx.names.flags.includes(f)), 'two of the same are two things to remember, and the region\'s names list them', { e: print(b), got: [...got] });
	b = await compile(lay({ F: scene('PIP enters from north to @10,6', 'PIP runs beside you', 'give Potion', 'PIP leaves north') }), {});
	A(b.ok && new Set(ops(b).filter(o => o.op === 'setflag' && /_GOT_/.test(o.flag)).map(o => o.flag)).size === 1 && of(b, 'give').length === 2, 'one gift has one name, wherever you stand', { e: print(b), gives: of(b, 'give').length });
}

// ---------- the real game ----------
async function playPart() {
	const { overlaid, errors } = await playRegion({ out: OUT, shots: SHOTS, steps });
	A([...overlaid].some(f => /SampleRoute2_map/.test(f)) && overlaid.has('/overworld/data/map_index.json'), "the game read the kit's files, not copies in its own data");
	A(!errors.length, 'no page error the whole way', errors.slice(0, 5));
}

async function steps(g) {
	const { page, boot, URL_, at, shot, flag, count, bag, gained, settle, step, go, way, press, use, person, talk, through, is, fought, arrive } = g;
	const has = (r, ...w) => w.every(x => r.said.includes(x));
	let r, a, b;

	// ---- Fern Town ----
	A(await boot(`${URL_}?map=SampleRoute1&x=10&y=5`) && (await at()).map === 'SampleRoute1', 'the game boots on ROUTE 1', await at());
	await settle();
	r = await through(10, 0, 'up', 'SampleFernTown');
	A(r.ok && r.at.y >= 16 && !r.said, 'north off the route into Fern Town; nobody has anything to thank you for yet', r);
	await go(9, 8);
	await shot('town');
	A((await person('MILA')) && (await person('OTTO')) && (await person('CLIFF')), 'the people of the town are there');
	await go(8, 12);
	r = await use('up');
	A(has(r, 'Green all year.', 'Someone is waiting at the GYM.') && !has(r, 'champion'), 'the town sign reads as it should before the badge', r.said);
	r = await talk('OTTO');
	A(has(r, 'nobody falls off the bridge'), 'OTTO talks', r.said);
	r = await go(10, 1, { stop: true });
	A(has(r, 'only for people with the FERN BADGE') && (await at()).map === 'SampleFernTown' && (await at()).y === 2, 'the way north is closed, and OTTO says why', { said: r.said, at: await at() });
	a = await bag();
	r = await talk('LITTLE_BOY'); b = await bag();
	A(has(r, 'my pockets are full') && gained(a, b).greatball === 1, 'the little boy gives a GREAT BALL', { said: r.said, gained: gained(a, b) });
	r = await talk('LITTLE_BOY');
	A(has(r, 'Is it still round?') && !Object.keys(gained(b, await bag())).length, '...once, and then has something else to say', r.said);
	r = await talk('AROMA_LADY'); a = await bag();
	A(has(r, 'gave too much again') && Object.values(gained(b, a)).join() === '1', 'the daily berry', { said: r.said, gained: gained(b, a) });
	r = await talk('AROMA_LADY');
	A(has(r, 'Come back tomorrow') && !Object.keys(gained(a, await bag())).length, '...is daily', r.said);
	await go(3, 15); r = await use('left'); b = await bag();
	A(gained(a, b).antidote === 1, 'the hidden ANTIDOTE is found', { said: r.said, at: await at(), gained: gained(a, b) });
	r = await use('left');
	A(!Object.keys(gained(b, await bag())).length, '...once', r.said);
	r = await talk('MILA');
	A(has(r, 'The wind was faster') && !has(r, 'three times'), 'MILA, before the letter', r.said);
	r = await talk('CLIFF', { down: 1 });
	a = await page.evaluate(() => window.__ow.party.map(m => m.speciesId + ':' + (m.nickname || m.name) + ':' + (m.item || m.heldItem || '')));
	A(a.some(m => /^buneary:CLOVER/.test(m)) && !a.some(m => /^bidoof/.test(m)), 'CLIFF trades a BIDOOF for his BUNEARY', { party: a, said: r.said });
	r = await talk('CLIFF');
	A(!r.stuck && r.said.length > 5, '...and only once', r.said);

	// ---- every building, in and out ----
	r = await through(5, 5, 'up', 'SampleFernTown_House');
	A(is(r, 3, 7) || is(r, 4, 7), 'into the house', r);
	r = await talk('MOM');
	A(has(r, 'looking under every leaf'), 'the mother talks about PIP', r.said);
	await go(4, 4); r = await use('right');
	await shot('house');
	A(has(r, 'Two cups of tea'), 'the table is read', { said: r.said, at: await at() });
	const asked = () => page.evaluate(async () => { const c = (await import('./choice.js')).choiceMenu; return `${c.prompt} ${c.options.join(',')}`.replace(/\s+/g, ' '); });
	await go(9, 2); r = await use('up', { down: 1 }); await arrive('SampleFernTown_Attic'); r = await at();
	A(r.map === 'SampleFernTown_Attic' && r.x === 9 && r.y === 2 && /^Which floor\? House,Attic/.test(await asked()), 'the lift asks for the floor, and goes there', { r, asked: await asked() });
	await go(7, 4); r = await use('left', { down: 1 });
	A(has(r, 'Tick. That is right.') && /^The clock says: how many leaves has a lucky clover\? Three,/.test(await asked()), 'the quiz asks its question, and knows the answer', { said: r.said, asked: await asked() });
	r = await use('left');
	A(has(r, 'Tock. Count again.'), '...and the wrong one', r.said);
	r = await talk('OLD_MAN_1', { down: 1 }); a = await asked();
	await shot('attic');
	A(has(r, 'warm cup') && /^Which tea shall it be, \w+\? Nettle,/.test(a), 'a menu says what it is about, with your name in it', { said: r.said, asked: a });
	r = await talk('OLD_MAN_1');
	A(has(r, 'while it is hot'), '...and remembers it', r.said);
	await go(9, 2); await use('up'); await arrive('SampleFernTown_House');
	A((await at()).map === 'SampleFernTown_House', 'down again', await at());
	r = await through(3, 7, 'down', 'SampleFernTown');
	A(r.ok && r.at.x === 5 && Math.abs(r.at.y - 5) <= 1, 'and out again before its door', r);

	await page.evaluate(() => { const m = window.__ow.party[0]; m.curHP = 7; m.moves[0].pp = 1; });
	r = await through(4, 11, 'up', 'SampleFernTown_Center');
	A(is(r, 6, 8) || is(r, 7, 8), 'into the CENTER', r);
	await go(7, 4); r = await use('up');
	await shot('center');
	a = await page.evaluate(() => { const m = window.__ow.party[0]; return [m.curHP, m.maxHP, m.moves[0].pp]; });
	A(a[0] === a[1] && a[2] === 35, 'the nurse heals the party', { a, said: r.said });
	r = await through(7, 8, 'down', 'SampleFernTown');
	A(r.ok && r.at.x === 4 && Math.abs(r.at.y - 11) <= 1, 'and out again before its door', r);

	r = await through(15, 12, 'up', 'SampleFernTown_Mart');
	A(is(r, 3, 7) || is(r, 4, 7), 'into the MART', r);
	await go(3, 3); a = await bag();
	const purse = () => page.evaluate(async () => (await import('./bag.js')).getMoney()), before = await purse();
	await page.evaluate(() => { window.__ow.player.facing = 'left'; }); await press('z');
	let shop = false;
	for (let i = 0; i < 60 && !shop; i++) {
		await sleep(150);
		shop = await page.evaluate(async () => { const W = window.__ow, M = await import('./ow_menukeys.js'); if (M.shopMenu.open) return true; if (W.dialog.blocking) { W.dialog.revealed = 1e9; W.dialog.key('z'); } return false; });
	}
	await shot('mart');
	await press('z'); await sleep(300); await press('x'); await sleep(300);
	r = await settle(); b = await bag();
	A(shop && Object.values(gained(a, b)).join() === '1' && await purse() < before, 'the clerk opens the shop, and something is bought', { shop, gained: gained(a, b), before, after: await purse(), said: r.said });
	r = await through(3, 7, 'down', 'SampleFernTown');
	A(r.ok && r.at.x === 15 && Math.abs(r.at.y - 12) <= 1, 'and out again before its door', r);

	// ---- Route 1 ----
	r = await through(10, 17, 'down', 'SampleRoute1');
	A(r.ok && r.at.y <= 1, 'south off the town onto ROUTE 1', r);
	await shot('route');
	A(!(await person('PIP')) && !(await person([20, 15])), 'PIP and the later POTION are not there yet');
	await go(13, 4); r = await use('up');
	A(has(r, 'FERN TOWN is to the north'), 'the route sign', r.said);
	a = await bag(); await go(20, 4); r = await use('up'); b = await bag();
	A(gained(a, b).pokeball === 1 && !(await person([20, 3])), 'the POKe BALL is picked up, and gone', { said: r.said, gained: gained(a, b) });
	r = await go(7, 5);
	A(r.fights.some(f => /NELL/.test(f.by)) && has(r, 'You looked at me', 'I should have looked away'), 'NELL sees you, and fights', r);
	A(await flag('trainer_beaten_SAMPLE_ROUTE_1_NELL'), '...and is beaten');
	r = await talk('NELL');
	A(has(r, 'I practise not looking') && !r.fights.length, '...and talks afterwards', r);
	await boot(URL_); await settle();
	A((await at()).map === 'SampleRoute1', 'the save comes back on ROUTE 1', await at());
	A(!(await person([20, 3])), '...the POKe BALL is still gone');
	r = await talk('NELL');
	A(has(r, 'I practise not looking') && !r.fights.length, '...and NELL still talks', r);

	// the scene, lost once and then won
	const team = weak => page.evaluate(w => { const p = window.__ow.party; if (w) { window.__team = p.slice(); const m = structuredClone(p[0]); m.level = 1; m.curHP = 1; m.maxHP = 5; m.stats = { hp: 5, atk: 1, def: 1, spa: 1, spd: 1, spe: 1 }; p.splice(0, p.length, m); } else p.splice(0, p.length, ...window.__team); }, weak);
	await team(true);
	r = await go(10, 8, { no: true });
	await team(false);
	A(has(r, 'Do not move your feet', 'let me look under you') && !has(r, 'left leaf') && r.fights.length === 1, 'the scene plays, with the answer NO', r);
	A(!(await flag('FLAG_SAMPLE_EV_LETTER_FOUND')) && !(await flag('FLAG_SAMPLE_SCENE_ROUTE_1_THE_LOST_LETTER')), '...a lost battle leaves nothing behind', { at: await at(), said: r.said });
	console.log('      after the loss:', JSON.stringify(await at()));
	if ((await at()).map !== 'SampleRoute1') { await page.evaluate(() => window.__ow.warpTo('MAP_SAMPLE_ROUTE_1', null, 10, 2)); await sleep(2500); await settle(); }
	else await go(10, 5);
	console.log('      back at:', JSON.stringify(await at()));
	A(!(await person('PIP')), '...and PIP is gone again');
	a = await bag();
	r = await go(11, 8); b = await bag();
	A(has(r, 'left leaf', 'The letter won', 'not tearing it') && r.fights.length === 1 && r.fights[0].foe && gained(a, b).oranberry === 3, 'the scene again, answered YES and won', { r, gained: gained(a, b) });
	A(await flag('FLAG_SAMPLE_EV_LETTER_FOUND') && await flag('FLAG_SAMPLE_SCENE_ROUTE_1_THE_LOST_LETTER'), '...the event is set, and the scene done');
	A(!!(await person([20, 15])), '...what waits for the event is there without leaving the map');
	r = await go(11, 6); const again = await go(11, 8);
	A(!r.said && !again.said, '...and it does not play twice', r.said + again.said);
	await shot('pip');
	r = await talk('PIP');
	A(has(r, 'I know it by heart'), 'PIP stands on the route now', r.said);
	r = await go(16, 11);
	A(r.fights.some(f => /BRAM/.test(f.by)), 'BRAM sees you, and fights', r);
	a = await bag(); r = await talk([18, 13]); b = await bag();
	A(gained(a, b).oranberry > 0, 'the ORAN tree is picked', { said: r.said, gained: gained(a, b) });
	r = await talk([20, 15]); a = await bag();
	A(gained(b, a).potion === 2, 'the later ball holds 2 POTIONS', { said: r.said, gained: gained(b, a) });
	r = await go(10, 19); if (!fought.some(f => /IDA & /.test(f.by))) await talk('UWE');   // (they may have seen you on the way to the ball)
	b = fought.filter(f => /IDA & /.test(f.by));
	A(b.length === 1 && b[0].double, 'IDA and UWE fight side by side, once', { fought, r });
	for (const n of ['IDA', 'UWE']) { r = await talk(n); A(!r.fights.length && has(r, 'We are'), `...and ${n} talks afterwards`, r); }
	await go(4, 19); a = await bag(); r = await use('left'); b = await bag();
	A(gained(a, b).repel === 1, 'the hidden REPEL', { said: r.said, at: await at(), gained: gained(a, b) });
	A(!!(await person([7, 23])) && !!(await person([16, 23])) && !(await way(4, 22)) && !(await way(20, 23)), 'the boulder and the tree close their pockets');

	// ---- back north: the scene on arrival ----
	a = await bag();
	r = await through(10, 0, 'up', 'SampleFernTown'); b = await bag();
	A(has(r, 'You found it!') && gained(a, b).superpotion === 2, 'MILA thanks you on arrival', { r, gained: gained(a, b) });
	b = await person('MILA');
	A(b && b.x === 13 && b.y === 14, '...and goes home', b);
	r = await talk('MILA');
	A(has(r, 'three times already'), '...and has something new to say', r.said);
	await boot(URL_); r = await settle();
	A((await at()).map === 'SampleFernTown' && !has(r, 'You found it!'), '...and does not thank you again after a reload', r.said);

	// ---- the gym ----
	r = await through(15, 6, 'up', 'SampleFernGym');
	A(is(r, 6, 14), 'into the GYM', r);
	await shot('gym');
	r = await talk('GYM_GUY');
	A(has(r, 'opens when you have beaten everyone'), 'the guide', r.said);
	A(!(await way(6, 4)), 'the fence keeps you from the leader');
	r = await go(5, 11); if (!r.fights.length) r = await go(4, 11);
	A(r.fights.some(f => /NORA/.test(f.by)), 'NORA sees you, and fights', r);
	A(!!(await way(6, 4)), 'the fence opens when all are beaten');
	await go(6, 4); a = await bag(); r = await use('up'); b = await bag();
	A(r.fights.some(f => /BRACKEN/.test(f.by)) && has(r, 'Forests are patient', 'waited for the right moment', 'out of the sun'), 'BRACKEN fights, and loses', r);
	A(await flag('FLAG_SAMPLE_BADGE_1'), 'the FERN BADGE');
	A(Object.entries(gained(a, b)).some(([k, n]) => /^tm|gigadrain|megadrain/.test(k) && n === 1), 'the TM', gained(a, b));
	r = await use('up');
	A(has(r, 'open to you now') && !r.fights.length, 'BRACKEN talks afterwards', r);
	r = await talk('GYM_GUY');
	A(has(r, 'What a day!'), 'the guide, after the badge', r.said);
	await boot(URL_); await settle();
	A((await at()).map === 'SampleFernGym' && !!(await way(6, 4)), 'the fence is still open after a reload', await at());
	r = await through(6, 14, 'down', 'SampleFernTown');
	A(r.ok && r.at.x === 15 && Math.abs(r.at.y - 6) <= 1, 'and out again before its door', r);

	// ---- north ----
	await go(8, 12); r = await use('up');
	A(has(r, 'champion of ferns'), 'the town sign, after the badge', r.said);
	r = await talk('OTTO');
	A(has(r, 'you know how to fall'), 'OTTO, after the badge', r.said);
	r = await through(10, 0, 'up', 'SampleRoute2');
	A(r.ok && !has(r, 'only for people'), 'the way north is open', r);
	r = await talk('HIKER');
	A(has(r, 'a very short road'), 'the hiker', r.said);
	a = await bag(); r = await talk([18, 3]); b = await bag();
	A(gained(a, b).rarecandy === 1, 'the RARE CANDY', { said: r.said, gained: gained(a, b) });
	await page.evaluate(async () => { (await import('./ow_input.js')).setRepel(0); });
	await go(5, 5); let wild = null;
	for (let i = 0; i < 200 && !wild; i++) { await step(i % 4 < 2 ? 'left' : 'right'); wild = await page.evaluate(() => { const a = window.__ow.battle.active; return a && { id: a.foe?.speciesId, level: a.foe?.level }; }); }
	await shot('wild');
	A(wild && ['budew', 'kricketot'].includes(wild.id), 'the grass holds what the region says', wild);
}

if (!argv.includes('--play')) await nodePart(); else writeOut(await compile(SAMPLE, {}), OUT, []);
if (!argv.includes('--node')) await playPart();
fs.rmSync(TMP, { recursive: true, force: true });
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
