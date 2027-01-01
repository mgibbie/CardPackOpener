// hisui_ground_test.mjs: the ground of Hisui (tools/regions/HISUI/ground), before it is served: 168 places on 148 maps laid from plans.
//
// Runs in node alone and reads only committed files, so it needs neither overworld/data nor a browser nor Python.
// HISUI IS DRAWN ON TWO COMPUTERS. JUBILIFE VILLAGE and the OBSIDIAN FIELDLANDS are demanded whole: 50 places on 42 maps, one of them the tent
// that every camp of the region shares. Of the other lands whatever is laid is checked just as strictly, and what is not laid yet is only
// counted, in one line. As soon as every map of the atlas is laid, all 168 are demanded by themselves and the whole region is walked: no edit.
//   - every laid place has a layout of its size, a plan and its names, and nothing lies about that no place uses
//   - every layout has full rows, its own id and the tilesets the atlas gives it; what the plans name stands where the layouts have it
//   - every join and every door is there from both sides, the roads meet, open and level, and there is no second way over a border on foot
//   - atlas and story (chokes.json, and its source tools/regions/HISUI/chokes.json) tell the same: joins, doors, necks, the order of the steps, the step after which a map opens
//   - the borders between the two computers' lands: the two crossings exactly where Plans/regions/HISUI.md ("Where a PC map meets a MAC map")
//     agrees on them, the two shut borders shut, and no fifth one
//   - every neck the story speaks of is on its map, as wide as it says; ships and climbs leave from marks that are there
//   - the choke points hold, map by map (kit/neck.mjs) and over all laid maps step by step (kit/flood_part2.mjs), and every item, hidden item,
//     person, sign and mark is reached sooner or later, also round the people who stand about; and at no step is there a place with no way back
//   - weather.json: each land has the chances of HISUI.md, word for word, in words the engine knows, over maps that exist
// A fault of a map that is known and not mended yet stands in KNOWN below and is told at every run. Once it is mended the test asks for its line to go.
// Changed the ground?   python -B tools/mapkit region HISUI     (tools/mapkit/README.md, "A whole region")
// A road leaks?         node tools/regions/HISUI/ground/kit/flood_part2.mjs --why <step> <Map>
//
//   node overworld/tests/hisui_ground_test.mjs [another ground folder]
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawnSync } from 'child_process';
import { faults, loadGround } from '../../tools/regions/flood.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), HISUI = path.join(ROOT, 'tools/regions/HISUI/ground'), GROUND = path.resolve(process.argv[2] || HISUI);
const text = (...f) => fs.readFileSync(path.join(...f), 'utf8'), json = f => read(GROUND, f);
const read = (...f) => { try { return JSON.parse(text(...f)); } catch (e) { throw new Error(`${path.relative(ROOT, path.join(...f)).replace(/\\/g, '/')} cannot be read: ${e.message.split('\n')[0]}`); } };
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra ? '  ' + extra : '')); } };
const none = (list, m) => A(!list.length, m, list.slice(0, 6).join('; ') + (list.length > 6 ? ` (+${list.length - 6})` : ''));
const end = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };
process.on('uncaughtException', e => { A(false, 'the test could be run to its end; it stopped here:', `${e.message} (${/hisui_ground_test\.mjs:\d+/.exec(e.stack)?.[0] || 'in a tool it calls'})`); end(); });          // a file without a key it must have, or one that is no JSON

// ---------- faults of the maps that are known ----------
const KNOWN = {
}, seenKnown = new Set();
const unknownOnly = list => list.filter(f => { const k = Object.keys(KNOWN).find(k => f.startsWith(k)); if (k) seenKnown.add(k); return !k; });

// ---------- the atlas and its files ----------
const HERE = ['JUBILIFE VILLAGE', 'OBSIDIAN FIELDLANDS'];          // the two lands that are finished, and demanded
const atlas = json('atlas.json'), story = json('chokes.json'), places = atlas.maps, short = n => n.startsWith(story.prefix) ? n.slice(story.prefix.length) : n;
const layoutFiles = new Set(fs.readdirSync(path.join(GROUND, 'layouts'))), planFiles = fs.readdirSync(path.join(GROUND, 'plans')).filter(f => f.endsWith('.json'));
const drawings = list => new Set(list.map(m => m.layout)), files = id => [`${id}.json`, `${id}.spots.json`].filter(f => layoutFiles.has(f)).length;
const wanted = drawings(places), mine = places.filter(m => HERE.includes(m.place)), laid = places.filter(m => files(m.layout) === 2), whole = laid.length === places.length;
A(places.length === 168 && wanted.size === 148, 'the atlas has its 168 places on 148 maps', `${places.length} places, ${wanted.size} maps`);
A(new Set(places.map(m => m.name)).size === places.length && new Set(places.map(m => m.id)).size === places.length, 'names and ids are given once');
A(mine.length === 50 && drawings(mine).size === 42, `${HERE.join(' and ')} have their 50 places on 42 maps`, `${mine.length} places, ${drawings(mine).size} maps`);
none([...drawings(mine)].filter(l => files(l) < 2).map(l => `${l}${files(l) ? ': one of its two files' : ''} is missing (${mine.filter(m => m.layout === l).map(m => short(m.name)).join(', ')})`), 'every one of them has a layout and its names');
none([...wanted].filter(l => files(l) === 1), 'no map of the other lands is laid by half: a layout and its names come together');
none([...layoutFiles].filter(f => !wanted.has(f.replace(/(\.spots)?\.json$/, ''))), 'no layout that no place uses');
const squash = s => s.toUpperCase().replace(/^LAYOUT_/, '').replace(/[^A-Z0-9]/g, ''), planned = new Map(), strange = [];
for (const f of planFiles) {
	const p = json(`plans/${f}`), of = squash(p.of || p.name), layout = places.find(m => squash(m.name) === of || squash(m.layout) === of)?.layout;
	if (f !== p.name + '.json') strange.push(`${f}: its name is ${p.name}, and kit/neck.mjs looks for a plan by the name of its file`);
	if (!layout) strange.push(`${f}: no place of the atlas is called ${p.of || p.name}`);
	else if (files(layout) < 2) strange.push(`${f}: a plan that was never laid`);
	else if (!p.of) { if (planned.has(layout)) strange.push(`${f}: a second plan for ${layout}`); planned.set(layout, f); }
}
none(strange, `every plan is the plan of a laid map (${planFiles.length})`);
none([...drawings(laid)].filter(l => !planned.has(l)), 'and every laid map has its plan');
// The Mac's maps first shut their edges with one small boulder after another: 1,550 of them on 66 maps, up to 37 in a row, a dotted line in the game.
// An edge is shut by trees, deep water, a cliff or a group of stones of mixed size (Plans/regions/HISUI.md, "How an edge is shut"). Four in a row may stand.
const ruled = [];
for (const f of planFiles) {
	const { plan, stamps = [] } = json(`plans/${f}`), h = plan.length, w = Math.max(...plan.map(r => r.length)), stones = new Set(stamps.filter(s => s.what.startsWith('small boulder')).map(s => `${s.x},${s.y}`));
	const line = (n, at) => { for (let i = 0, run = 0; i < n; i++) if (stones.has(at(i).join())) { if (++run === 5) ruled.push(`${f.slice(0, -5)}: five or more from ${at(i - 4).join()}`); } else run = 0; };
	for (const y of [0, 1, h - 2, h - 1]) line(w, x => [x, y]);
	for (const x of [0, 1, w - 2, w - 1]) line(h, y => [x, y]);
}
none(ruled, 'no edge of a map is shut by a ruled row of small boulders');
const later = places.filter(m => !laid.includes(m)), by = {};
for (const m of later) (by[m.place] ??= []).push(m);
console.log(whole ? '      every map of the region is laid' : `      not laid yet: ${later.length} places on ${drawings(later).size} maps (${Object.entries(by).map(([p, l]) => `${p} ${l.length}`).join(', ')}). They are checked as they come`);
const torn = [];          // (a short row or a wrong tileset still loads: it would be read as open floor of height 0, or as other ground)
for (const l of drawings(laid)) {
	const L = json(`layouts/${l}.json`), m = places.find(m => m.layout === l), [, second, first = 'General'] = m.sheet, rows = L.map.filter(r => r.length !== L.width).length;
	if (L.id !== l || json(`layouts/${l}.spots.json`).layout !== l) torn.push(`${l} calls itself ${L.id}, its names ${json(`layouts/${l}.spots.json`).layout}`);
	if (L.map.length !== L.height || rows) torn.push(`${l}: ${L.map.length} rows for a height of ${L.height}, ${rows} of them not ${L.width} long`);
	if (L.map.some(r => r.some(v => !Number.isInteger(v) || v < 0 || v > 0xFFFF))) torn.push(`${l}: a tile that is no number from 0 to 65535`);
	if (L.primary_tileset !== 'gTileset_' + first || L.secondary_tileset !== 'gTileset_' + second) torn.push(`${l} is laid with ${L.primary_tileset} and ${L.secondary_tileset}, the atlas says ${first} and ${second}`);
}
none(torn, 'every layout is whole, has its own name and is laid with the tilesets the atlas gives');
const served = read(ROOT, 'overworld/regions_extra.json').find(r => r.region === 'HISUI')?.open;
none(served ? [...drawings(later)] : [], served ? 'HISUI is open to players, so every map of it is there' : 'HISUI is not open to players yet (overworld/regions_extra.json), so maps may still be missing');

// ---------- atlas and story ----------
const inWords = read(ROOT, 'tools/regions/HISUI/chokes.json').steps.map(s => s.id), ids = story.steps.map(s => s.id), names = new Set(places.map(m => short(m.name))), apart = [];
if (String(ids) !== String(inWords)) { const i = inWords.findIndex((s, i) => s !== ids[i]); apart.push(i < 0 ? `${ids.length} steps, not ${inWords.length}` : `step ${i + 1} is ${ids[i] ?? 'missing'}, in tools/regions/HISUI/chokes.json it is ${inWords[i]}`); }
for (const m of places) if ((story.opens[short(m.name)] ?? 0) !== m.opens) apart.push(`${short(m.name)} opens after step ${m.opens} in the atlas, after ${story.opens[short(m.name)] ?? 0} in chokes.json`);
for (const n of Object.keys(story.opens)) if (!names.has(n)) apart.push(`opens: no map ${n}`);
for (const s of story.steps) for (const n of [...s.goal, ...s.beyond]) if (!names.has(n.split(' ')[0])) apart.push(`step ${s.id}: no map ${n}`);
const count = { joins: places.reduce((n, m) => n + (m.joins || []).length, 0) / 2, doors: places.reduce((n, m) => n + (m.doors || []).length, 0) / 2, necks: story.steps.reduce((n, s) => n + (s.necks || []).length, 0), chokes: story.steps.filter(s => s.necks?.length).length };
for (const [k, n] of Object.entries(count)) if (n !== atlas.counts[k]) apart.push(`${n} ${k}, the atlas counts ${atlas.counts[k]}`);
none(apart, `atlas and story tell the same: ${ids.length} steps in their order, ${count.necks} necks for ${count.chokes} of them, when each map opens, ${count.joins} joins and ${count.doors} doors`);
if (fail) end();          // the rest cannot be read

// ---------- the ground as far as it is laid ----------
// The tools read a whole ground folder. So a folder of our own: the atlas without what is not laid, the plans with their signs among the
// items (kit/flood_part2.mjs asks for every item whether one can stand beside it, and does not know signs), the rest as it is.
const TEMP = fs.mkdtempSync(path.join(os.tmpdir(), 'hisui-ground-')), PART = path.join(TEMP, 'part'), FULL = path.join(TEMP, 'tools/regions/HISUI/ground');
process.on('exit', () => { for (const d of [PART, FULL]) try { fs.unlinkSync(path.join(d, 'layouts')); } catch { } fs.rmSync(TEMP, { recursive: true, force: true }); });          // (the link first: what it leads to must stay)
const isLaid = new Set(laid.map(m => m.id)), signs = [];
for (const [dir, maps] of [[PART, laid.map(m => ({ ...m, joins: (m.joins || []).filter(j => isLaid.has(j.map)), doors: (m.doors || []).filter(d => isLaid.has(d.map)) }))], [FULL, places]]) {
	fs.mkdirSync(path.join(dir, 'plans'), { recursive: true });
	fs.writeFileSync(path.join(dir, 'atlas.json'), JSON.stringify({ ...atlas, maps }));
	for (const f of ['chokes.json', 'tile_behaviours.json']) fs.copyFileSync(path.join(GROUND, f), path.join(dir, f));
	fs.symlinkSync(path.join(GROUND, 'layouts'), path.join(dir, 'layouts'), 'junction');
	for (const f of planFiles) {
		const p = json(`plans/${f}`); if (dir === FULL) signs.push(...p.signs || []);
		fs.writeFileSync(path.join(dir, 'plans', f), JSON.stringify(dir === FULL ? { ...p, items: [...p.items || [], ...(p.signs || []).map(s => ({ x: s.x, y: s.y, item: 'the sign ' + (s.name || '') }))] } : p));
	}
}
let ground;
try { ground = loadGround('HISUI', PART); } catch (e) { A(false, 'the laid maps can be read', e.message); end(); }
const { maps, placeOfId } = ground, OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' }, all = new Map(places.map(m => [m.id, m]));
const aside = f => !whole && story.links.some(l => f.includes(`${l.from} - ${l.to}`) && [l.from, l.to].some(e => later.some(m => short(m.name) === e.split(' ')[0])));          // a link to a map not laid yet
none(ground.groundFaults.filter(f => !aside(f)), 'every tile is in its tilesets, every door and link has its far end, every choke mark is a step of the story');
none(maps.filter(m => m.w !== m.atlas.size[0] || m.h !== m.atlas.size[1]).map(m => `${short(m.name)} is ${m.w} x ${m.h}, the atlas says ${m.atlas.size.join(' x ')}`), 'every layout has the size the atlas gives');
const walk = p => ground.open(p) || ground.water(p), strayed = [], once = [...new Map(maps.filter(m => m.plan).map(m => [m.L, m])).values()];          // (each layout once, by a place that finds its plan)
for (const m of once) {
	if (m.plan.plan.length !== m.h || m.plan.plan.some(r => [...r].length !== m.w)) strayed.push(short(m.name) + ': its size');
	const marks = { ...Object.fromEntries((m.plan.signs || []).filter(s => s.name).map(s => [s.name, [s.x, s.y]])), ...m.plan.marks };          // a sign with a name is a mark too
	// wood that is planned and not laid: T and C are trees and cliffs on every sheet. (A bridge or a cave mouth may lie over a few of them)
	let wood = 0, open = 0; m.plan.plan.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'T' || c === 'C') { wood++; if (walk([m, x, y])) open++; } }));
	if (open > 3 && open > wood / 20) strayed.push(`${short(m.name)}: ${open} of ${wood} tiles planned as trees or cliff are open ground: lay it again`);
	for (const [plan, is] of [[marks, m.L.spots], [m.plan.areas, m.L.areas]]) for (const n of new Set([...Object.keys(plan || {}), ...Object.keys(is)])) if (String(is[n]) !== String(plan?.[n])) strayed.push(`${short(m.name)}: ${n} is planned at ${plan?.[n] ?? 'no tile'} and laid at ${is[n] ?? 'no tile'}`);
}
none(strayed, 'the plans agree with what is laid: sizes, marks, areas and woods');
none(maps.flatMap(m => (m.atlas.spots || []).filter(s => !m.L.spots[s] && !m.L.areas[s]).map(s => `${short(m.name)} ${s}`)), 'every mark the atlas asks for is on its map');

// ---------- what the plans set down ----------
const KEYS = ['items', 'hidden', 'berries', 'people', 'trainers', 'signs'], things = m => KEYS.flatMap(k => (m.plan?.[k] || []).map(s => ({ k, x: s.x, y: s.y, what: s.item || s.who || s.name || (k === 'berries' ? 'berry' : '') }))), onTop = [], bare = [];
for (const m of once) {
	const at = new Map(), n = short(m.name);
	for (const t of things(m)) {
		const key = `${t.x},${t.y}`, door = Object.entries(m.L.doors).find(([, d]) => d.at.some(p => String(p) === key));
		if (!(t.x >= 0 && t.y >= 0 && t.x < m.w && t.y < m.h)) onTop.push(`${n}: ${t.what || t.k} at ${key} is off the map`);
		if (!t.what && t.k !== 'signs') onTop.push(`${n}: one of ${t.k} at ${key} has no name`);
		if (at.has(key)) onTop.push(`${n}: ${at.get(key)} and ${t.what || t.k} are both at ${key}`); at.set(key, t.what || t.k);
		if (door) onTop.push(`${n}: ${t.what || t.k} at ${key} stands on ${door[0]}`);
	}
	// (engine.js LAND_ENCOUNTERS; under a roof the whole floor counts)
	if (m.atlas.kind === 'field' && m.atlas.holds?.some(h => h.startsWith('wild:')) && !m.L.beh.some(b => [0x02, 0x03, 0x05, 0x06, 0x08, 0x0B, 0x24, 0x25].includes(b) || (b >= 0x10 && b <= 0x15))) bare.push(n);
}
none(onTop, 'each thing and person has a name and a tile of its own, and nobody stands on a door');
none(bare, 'where the atlas has wild POKéMON there is grass or water for them');

// ---------- joins ----------
const lie = (m, side, i) => ({ up: [i, 0], down: [i, m.size[1] - 1], left: [0, i], right: [m.size[0] - 1, i] })[side];          // the i-th tile of a map's edge
const on = m => placeOfId.get(m.id), level = (a, b) => a === b || [0, 15].includes(a) || [0, 15].includes(b);
// Does the water at the border lead on into the map, to one of its openings or doors? (A water gate or rapids inside the map stop it)
const leadsIn = ([m, x, y]) => {
	const seen = new Set([y * m.w + x]), goal = new Set([...m.warp?.keys() || [], ...(m.atlas.joins || []).flatMap(j => { const a = []; for (let i = j.from; i <= j.to; i++) { const [x, y] = lie(m.atlas, j.side, i); a.push(y * m.w + x); } return a; })]);
	for (const c of seen) { if (goal.has(c)) return true; const x = c % m.w, y = (c - x) / m.w; for (const [u, v] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (u >= 0 && v >= 0 && u < m.w && v < m.h && walk([m, u, v]) && (ground.water([m, x, y]) || ground.water([m, u, v]) || level(ground.height([m, x, y]), ground.height([m, u, v])))) seen.add(v * m.w + u); }
	return false;
};
const oneSided = [], shut = [], exits = [], beside = [], swims = [];          // (heights count on land only: the engine never asks them of water)
let joins = 0;
for (const m of places) for (const j of m.joins || []) {
	const o = all.get(j.map), back = o?.joins.find(b => b.map === m.id && b.side === OPPOSITE[j.side]), here = on(m), there = o && on(o), name = `${short(m.name)} ${j.side}`;
	joins++;
	if (!back || back.offset !== -j.offset || back.from !== j.from - j.offset || back.to !== j.to - j.offset) { oneSided.push(name); continue; }
	if (!here) continue;
	if (!(here.plan.exits || []).some(e => e.side === j.side && e.from === j.from && e.to === j.to)) exits.push(`${name}: the atlas opens ${j.from} to ${j.to}, the plan ${(here.plan.exits || []).filter(e => e.side === j.side).map(e => `${e.from} to ${e.to}`).join(', ') || 'nothing there'}`);
	for (let i = j.from; i <= j.to; i++) {
		const a = [here, ...lie(m, j.side, i)], b = there && [there, ...lie(o, back.side, i - j.offset)];
		if (!walk(a)) shut.push(`${name} at ${i}: a wall`);
		else if (b && walk(b) && ground.water(a) !== ground.water(b)) shut.push(`${name} at ${i}: water on one side, land on the other`);
		else if (b && walk(b) && !ground.water(a) && !level(ground.height(a), ground.height(b))) shut.push(`${name} at ${i}: height ${ground.height(a)} against ${ground.height(b)}`);
	}
	// a join joins the whole border, not only its opening: two open tiles against each other anywhere else are a way as well
	if (there) for (let i = Math.max(0, j.offset), last = Math.min(m.size[+(j.side === 'left' || j.side === 'right')], j.offset + o.size[+(j.side === 'left' || j.side === 'right')]); i < last; i++) {
		const a = [here, ...lie(m, j.side, i)], b = [there, ...lie(o, back.side, i - j.offset)], river = (m.rivers || []).find(r => r.side === j.side && r.map === o.id && i >= r.from && i <= r.to);
		if ((i >= j.from && i <= j.to) || (m.widens || []).some(w => w.side === j.side && w.map === o.id && i >= w.from && i <= w.to) || !walk(a) || !walk(b)) continue;
		if (!ground.water(a) && !ground.water(b)) { if (level(ground.height(a), ground.height(b))) beside.push(`${name} at ${i}: open to ${short(o.name)}`); }
		else if (river?.never) { if (leadsIn(a) && leadsIn(b)) beside.push(`${name} at ${i}: one can swim to ${short(o.name)}, where the atlas says never`); }
		else if (!river) swims.push(`${name} at ${i}`);
	}
}
for (const m of maps) for (const e of m.plan?.exits || []) if (!(all.get(m.id).joins || []).some(j => j.side === e.side && j.from === e.from && j.to === e.to)) exits.push(`${short(m.name)} ${e.side}: the plan opens ${e.from} to ${e.to}, the atlas does not`);
none(oneSided, `every join is there from both sides, at the same offset and opening (${joins})`);
none(exits, 'the plans open their edges where the atlas does, and nowhere else');
none(shut, 'at every join the road or the water goes on over the border, open and level');
none(beside, 'and there is no second way over a border beside its opening');
if (swims.length) console.log(`      to know: the water also touches beside the opening, outside the rivers of the atlas: ${swims.join('; ')}`);

// ---------- where the two computers' lands meet: the table in Plans/regions/HISUI.md ----------
// `shift`: the far map's row or column is this one's plus shift. `may`: rows of lawn along the road that need not be solid
const MEET = [
	{ map: 'HorseshoePlains', side: 'up', from: 0, to: 47, shift: 0, far: 'FabledSpring', open: [24, 26], water: true, neck: 'choke-electrode-river', farSolid: true },
	{ map: 'GruelingGrove', side: 'right', from: 7, to: 39, shift: -7, far: 'GoldenLowlands', open: [19, 21], water: false, neck: 'choke-kleavor', solid: true, farSolid: true, may: [18, 22] },
	{ map: 'FieldlandsCamp', side: 'right', from: 0, to: 29, shift: 18, far: 'FabledSpring', farSolid: true },
	{ map: 'WornBridge', side: 'right', from: 0, to: 2, shift: 33, far: 'GoldenLowlands', solid: true, farSolid: true },
];
const place = n => places.find(m => short(m.name) === n), touching = [], crossed = [], leaky = [], half = m => HERE.includes(m.place);
for (const a of mine.filter(m => m.at)) for (const b of places.filter(m => m.at && !half(m))) {
	const [ax, ay, aw, ah] = [...a.at, ...a.size], [bx, by_, bw, bh] = [...b.at, ...b.size], row = (s, p, l, q, k) => { const from = Math.max(p, q) - p, to = Math.min(p + l, q + k) - p - 1; if (to >= from) touching.push(`${short(a.name)} ${s} ${from}-${to} ${short(b.name)} ${p - q}`); };
	if (by_ + bh === ay) row('up', ax, aw, bx, bw); if (ay + ah === by_) row('down', ax, aw, bx, bw);
	if (bx + bw === ax) row('left', ay, ah, by_, bh); if (ax + aw === bx) row('right', ay, ah, by_, bh);
}
const agreed = MEET.map(k => `${k.map} ${k.side} ${k.from}-${k.to} ${k.far} ${k.shift}`);
none([...touching.filter(t => !agreed.includes(t)).map(t => 'not agreed: ' + t), ...agreed.filter(t => !touching.includes(t)).map(t => 'gone from the atlas: ' + t)], 'the finished lands touch the others along the four borders of HISUI.md, and no fifth');
none(mine.flatMap(m => [...(m.joins || []), ...(m.doors || [])].filter(j => !half(all.get(j.map)) && !MEET.some(k => k.open && place(k.map) === m && place(k.far).id === j.map)).map(j => `${short(m.name)} to ${short(all.get(j.map).name)}`)), 'nothing else leads from the one half to the other');
for (const k of MEET) {
	const m = place(k.map), f = place(k.far), j = (m.joins || []).filter(j => j.side === k.side && j.map === f.id), name = `${k.map} ${k.side} to ${k.far}`;
	if (!k.open && j.length) crossed.push(`${name}: a way across, where the border is shut`);
	if (k.open && (j.length !== 1 || j[0].from !== k.open[0] || j[0].to !== k.open[1] || j[0].offset !== -k.shift)) crossed.push(`${name}: the atlas opens ${j.map(j => `${j.from} to ${j.to}, offset ${j.offset}`).join(' and ') || 'nothing'}, agreed are ${k.open.join(' to ')}, offset ${-k.shift}`);
	// (the two rows behind the border are as the border itself: no waterfall, no shelf and no tree in them)
	for (const [here, side, shift] of [[on(m), k.side, 0], [on(f), OPPOSITE[k.side], k.shift]]) if (here && k.open) for (let i = k.open[0]; i <= k.open[1]; i++) {
		const [x, y] = lie(here.atlas, side, i + shift), p = [here, x + { left: 1, right: -1 }[side] || x, y + { up: 1, down: -1 }[side] || y], b = here.L.beh[p[2] * here.w + p[1]];
		if (!walk(p) || ground.water(p) !== k.water || b === 0x13 || ground.height(p) !== (k.water ? ground.height(p) : 3)) leaky.push(`${short(here.name)} ${p[1]},${p[2]}, one tile behind the border, should be open ${k.water ? 'plain water' : 'road on height 3'}`);
	}
	for (const [here, side, shift, solid] of [[on(m), k.side, 0, k.solid], [on(f), OPPOSITE[k.side], k.shift, k.farSolid]]) if (here) for (let i = k.from; i <= k.to; i++) {
		const p = [here, ...lie(here.atlas, side, i + shift)], where = `${short(here.name)} ${p[1]},${p[2]}`, way = k.open && i >= k.open[0] && i <= k.open[1];
		if (way && (!walk(p) || ground.water(p) !== k.water)) leaky.push(`${where} should be open ${k.water ? 'water' : 'road'}`);
		if (way && !k.water && ground.height(p) !== 3) leaky.push(`${where} lies on height ${ground.height(p)}, not 3`);
		if (!way && solid && !k.may?.includes(i) && walk(p)) leaky.push(`${where} should be solid`);
	}
	if (k.neck && !on(m)?.L.areas[k.neck] && !on(m)?.L.spots[k.neck]) leaky.push(`${k.map} has no ${k.neck}`);
}
none(crossed, 'the two crossings between them are where HISUI.md agrees: columns 24 to 26 of the river, rows 19 to 21 of the road; the other two borders have none');
none(leaky, 'and the ground there is as agreed: open and level in the crossings, solid beside them and along the shut borders');

// ---------- doors ----------
const lost = [], twice = [], walled = [];
let doors = 0;
for (const m of places) {
	const L = on(m)?.L;
	if (new Set((m.doors || []).map(d => d.door)).size !== (m.doors || []).length) twice.push(short(m.name));
	for (const d of m.doors || []) {
		const back = all.get(d.map)?.doors.find(b => b.door === d.to); doors++;
		if (!back || back.map !== m.id || back.to !== d.door) lost.push(`${short(m.name)} ${d.door}`);
		else if (L && !L.doors[d.door]?.at.length) lost.push(`${short(m.name)} ${d.door} has no tile`);
	}
	if (!L) continue;
	const tiles = (m.doors || []).flatMap(d => L.doors[d.door]?.at.map(String) || []);
	if (new Set(tiles).size !== tiles.length) twice.push(short(m.name));
	for (const n of Object.keys(L.doors)) if (!(m.doors || []).some(d => d.door === n)) lost.push(`${short(m.name)} ${n} is laid, but the atlas knows no such door`);
	// (a door tile may be a wall only if it is a door you walk into: behaviour 96 or 105)
	for (const [n, { at }] of Object.entries(L.doors)) for (const [x, y] of at) if (L.sol[y * L.w + x] && ![96, 105].includes(L.beh[y * L.w + x])) walled.push(`${short(m.name)} ${n} ${x},${y}`);
}
none(lost, `every door leads to a door that leads back to it (${doors})`);
none(twice, 'no tile is two doors');
none(walled, 'no door is a wall');

// ---------- where FLY sets you down ----------
const landings = maps.filter(m => m.atlas.fly);
none(landings.filter(m => !m.L.spots['fly-landing'] || !ground.open([m, ...m.L.spots['fly-landing']]) || ground.water([m, ...m.L.spots['fly-landing']])).map(m => `${short(m.name)}: ${m.L.spots['fly-landing'] ? 'a wall or water' : 'no mark'}`), `FLY sets you down on open ground (${landings.length} places)`);
A(places.filter(m => m.fly).length === 15 && landings.filter(m => half(m.atlas)).length === 3, 'there are 15 places to fly to, 3 of them in the finished lands', `${places.filter(m => m.fly).length}, ${landings.filter(m => half(m.atlas)).length}`);

// ---------- the necks and the links the story names ----------
const astray = [], unmarked = [], known = new Set();
let necks = 0;
for (const s of story.steps) for (const k of s.necks || []) {
	const at = place(k.map), m = at && on(at), spot = m?.L.spots[k.spot], area = m?.L.areas[k.spot]; known.add(`${k.map} ${k.spot}`);
	if (!at) astray.push(`${s.id}: no map ${k.map}`); if (!m) continue; necks++;
	const width = area ? Math.max(area[2] - area[0], area[3] - area[1]) + 1 : spot ? 1 : 0;
	if (!width) astray.push(`${s.id}: no ${k.spot} on ${k.map}`);
	else if (width !== k.width) astray.push(`${s.id}: ${k.spot} on ${k.map} is ${width} wide, not ${k.width}`);
}
for (const m of maps) for (const n of [...Object.keys(m.L.spots), ...Object.keys(m.L.areas)]) if (n.startsWith('choke-') && !known.has(`${short(m.name)} ${n}`)) astray.push(`${short(m.name)} has a ${n} that the story does not know`);
none(astray, `every neck stands on its map, as wide as the story says (${necks})`);
none(story.steps.filter(s => !s.open && !s.necks?.length).map(s => s.id), 'every step has a neck or shuts nothing');
for (const e of story.links.flatMap(l => [l.from, l.to])) {
	const [n, mark] = e.split(' '), at = place(n), m = at && on(at);
	if (at ? m && !m.L.spots[mark] && !m.L.doors[mark] : n !== n.toUpperCase()) unmarked.push(e);          // another region is written in capitals
}
none(unmarked, 'ships and climbs leave from marks and land on marks');

// ---------- the story's shut roads ----------
const tool = (f, args, cwd = ROOT) => { const r = spawnSync(process.execPath, [path.join(HISUI, 'kit', f), ...args], { cwd, encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, FLOOD: path.join(ROOT, 'tools/regions/flood.mjs') } }); return { ok: r.status === 0, lines: `${r.stdout || ''}${r.stderr || ''}${r.status === null ? `\n${f} was stopped: ${r.error?.message || r.signal}` : ''}`.trim().split(/\r?\n/) }; };
const told = r => { const bad = r.lines.filter(l => l.startsWith('FAIL')); return bad.length ? bad.slice(0, 4).map(l => l.slice(5)).join('; ') + (bad.length > 4 ? ` (+${bad.length - 4})` : '') : r.lines.slice(-3).join(' | '); };
const alone = tool('neck.mjs', ['--ground', GROUND]);
A(alone.ok && alone.lines.at(-1).startsWith(`${laid.length} maps looked at`) && / 0 faults$/.test(alone.lines.at(-1)), `each map by itself: every way in leads to every other, but for what the story shuts (${laid.length})`, told(alone));
// As long as maps are missing, one of the other lands may be reached later than the story says, or not at all, only because the road to it is not
// laid yet: that is told and no fault. Reached too soon is always one, and so is everything about the finished lands
const together = tool('flood_part2.mjs', [], TEMP), waits = new Set(), foreign = n => !whole && place(n) && !half(place(n));
together.lines = together.lines.filter(l => { const [, n, is, want] = /^FAIL (\w+).* after step (\w+), the story says (\d+)$/.exec(l) || [], late = n && foreign(n) && (is === 'NEVER' || +is > +want); if (late) waits.add(n); return !late; });
for (const m of laid) if (foreign(short(m.name)) && [...m.joins || [], ...m.doors || []].some(j => !isLaid.has(j.map))) waits.add(short(m.name));
A(together.lines.at(-1).startsWith(`${laid.length} maps laid`) && !together.lines.some(l => l.startsWith('FAIL')), 'all laid maps together, walked step by step: each opens when the story says, and so do the borders to what is not laid', told(together));
const finds = tool('flood_part2.mjs', ['--finds'], TEMP), row = finds.lines.map(l => /^(\S+) \(opens after \d+\) (NEVER|after \d+): (.*)$/.exec(l)), found = new Set(row.filter(Boolean).map(r => r[1]));
A(finds.ok && row.every(Boolean) && maps.every(m => found.has(short(m.name)) || !Object.keys(m.L.spots).length), 'it says of every laid map what one finds there', [...finds.lines.filter((l, i) => !row[i]), ...maps.filter(m => !found.has(short(m.name)) && Object.keys(m.L.spots).length).map(m => 'nothing of ' + short(m.name))].map((l, i, a) => i < 3 ? l : i === 3 ? `(+${a.length - 3})` : '').filter(Boolean).join(' | '));
const asked = row.reduce((n, r) => n + (r ? r[3].split('; ').length : 0), 0), set = maps.reduce((n, m) => n + things(m).length + Object.keys(m.L.spots).length, 0);
A(asked === set, 'and it asked for everything the plans set down and the layouts mark', `${asked} of ${set}`);
const never = row.filter(r => r?.[2] === 'NEVER'), pending = never.filter(r => waits.has(r[1]));
if (pending.length) console.log(`      not reached yet, perhaps because the road there is not laid: ${pending.map(r => r[1]).join(', ')}`);
none(never.filter(r => !pending.includes(r)).map(r => `${r[1]}: ${r[3]}`), `every item, hidden item, person, sign and mark can be reached (${asked}, ${signs.length} signs among them)`);
// The same again, harder: one starts on every way to a map not laid as well, with every step done. What is out of reach even so is out of reach for good.
// And the people are in the way, as in the game (but for those who stand in a neck: they leave when their step is done)
const N = story.steps.length, chokes = new Set(ground.steps.flatMap(s => s.fill)), waysOut = [];
for (const m of maps) {
	const a = all.get(m.id), put = p => { if (p && walk([m, ...p])) waysOut.push([m, ...p]); };
	for (const j of a.joins || []) if (!isLaid.has(j.map)) for (let i = j.from; i <= j.to; i++) put(lie(a, j.side, i));
	for (const d of a.doors || []) if (!isLaid.has(d.map)) for (const p of m.L.doors[d.door]?.at || []) { put(p); for (const [x, y] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (p[0] + x >= 0 && p[1] + y >= 0 && p[0] + x < m.w && p[1] + y < m.h) put([p[0] + x, p[1] + y]); }
	for (const l of story.links) for (const [here, far] of [[l.from, l.to], [l.to, l.from]]) if (here.split(' ')[0] === short(m.name) && later.some(o => short(o.name) === far.split(' ')[0])) put(m.L.spots[here.split(' ')[1]]);
}
const done = ground.world(N + 1), stand = new Set(), guards = [], behind = [], cut = [], starts = [...ground.start(), ...waysOut];
for (const m of maps) for (const t of things(m)) if (['people', 'trainers'].includes(t.k) && ground.open([m, t.x, t.y]) && !m.warp.has(t.y * m.w + t.x)) (chokes.has(ground.cell(m, t.x, t.y)) ? guards.push(`${t.what} on ${short(m.name)} ${t.x},${t.y}`) : stand.add(ground.cell(m, t.x, t.y)));
const empty = ground.flood(done, starts), full = ground.flood({ ...done, shut: new Set([...done.shut, ...stand]) }, starts.filter(p => !stand.has(ground.cell(...p))));
for (const m of maps) {
	const n = short(m.name); if (!ground.got(empty, n)) { cut.push(`${n}: the whole map`); continue; }
	if (!ground.got(full, n)) { behind.push(`${n}: the whole map`); continue; }
	for (const t of [...things(m), ...Object.entries(m.L.spots).map(([what, [x, y]]) => ({ what, x, y }))]) {
		const e = `${n} ${t.x} ${t.y}`, is = `${n}: ${t.what || t.k} ${t.x},${t.y}`;
		if (!ground.got(empty, e, true)) cut.push(is); else if (!ground.got(full, e, true)) behind.push(is);
	}
}
if (guards.length) console.log(`      to know: in a neck, so to be gone when its step is done: ${guards.join('; ')}`);
const late = new Map();          // (a second road may open later: so the maps one comes to are asked at every step)
for (let n = 1; n <= N + 1; n++) {
	const w = ground.world(n), free = ground.flood(w, ground.start()), held = ground.flood({ ...w, shut: new Set([...w.shut, ...stand]) }, ground.start().filter(p => !stand.has(ground.cell(...p))));
	for (const m of maps) if (ground.got(free, short(m.name)) && !ground.got(held, short(m.name))) late.set(short(m.name), [late.get(short(m.name))?.[0] ?? n, n]);
}
for (const [m, [from, to]] of late) behind.push(`${m}: the whole map, while step ${from} to ${to} is played`);
// (and the ways in and out of each map, which a second road would hide: kit/neck.mjs once more, with a wall where each of them stands)
const CROWD = path.join(TEMP, 'crowd'); fs.mkdirSync(path.join(CROWD, 'layouts'), { recursive: true }); fs.cpSync(path.join(FULL, 'plans'), path.join(CROWD, 'plans'), { recursive: true });
for (const f of ['atlas.json', 'chokes.json', 'tile_behaviours.json']) fs.copyFileSync(path.join(FULL, f), path.join(CROWD, f));
for (const l of drawings(laid)) {
	const L = json(`layouts/${l}.json`), on = maps.filter(m => m.atlas.layout === l);
	for (let y = 0; y < L.height; y++) for (let x = 0; x < L.width; x++) if (on.some(m => stand.has(ground.cell(m, x, y)))) L.map[y][x] |= 0xC00;
	fs.writeFileSync(path.join(CROWD, 'layouts', l + '.json'), JSON.stringify(L)); fs.copyFileSync(path.join(GROUND, 'layouts', l + '.spots.json'), path.join(CROWD, 'layouts', l + '.spots.json'));
}
const crowd = tool('neck.mjs', ['--ground', CROWD]);
if (alone.ok && !crowd.ok) behind.push(...crowd.lines.filter(l => l.startsWith('FAIL')).map(l => l.slice(5).trim()));
A(crowd.ok || crowd.lines.some(l => l.startsWith('FAIL')), 'the same can be asked with the people as walls', crowd.lines.slice(-3).join(' | '));
none(cut, 'nothing is walled in, whatever may come beyond the laid maps');
none(unknownOnly(behind), 'nobody stands so that something lies shut in behind him');
// No way back: a ledge down into a pit, a slide into a corner. Asked at every step, for what one can leave only with a later ride is a trap before it
const traps = new Map(), exitsToo = new Set(waysOut.map(p => ground.cell(...p)));
for (let n = 1; n <= N + 1; n++) {
	const e = [], back = new Map(); ground.flood(ground.world(n), ground.start(), { edges: e });          // pairs: from, to; each a tile * 32 + how one stands there
	for (let i = 2; i < e.length; i += 2) if (e[i] >= 0) { const l = back.get(e[i + 1]); if (l) l.push(e[i]); else back.set(e[i + 1], [e[i]]); }
	const home = new Set([e[1]]); for (let i = 1; i < e.length; i += 2) if (exitsToo.has(e[i] >> 5)) home.add(e[i]);
	for (const c of home) for (const b of back.get(c) || []) home.add(b);
	const ok = new Set([...home].map(c => c >> 5)), here = new Map();
	for (let i = 1; i < e.length; i += 2) if (!ok.has(e[i] >> 5)) { const [m, t] = ground.tileName(e[i] >> 5).split(' '); if (!here.has(m)) here.set(m, new Set()); here.get(m).add(t); }
	for (const [m, t] of here) if (!story.letsOut?.[m]) { const was = traps.get(m); if (!was) traps.set(m, { from: n, to: n, tiles: t }); else { was.to = n; for (const x of t) was.tiles.add(x); } }
}
none(unknownOnly([...traps].map(([m, t]) => `${m}: no way back from ${t.tiles.size} tiles while step ${t.from} to ${t.to} is played, first ${[...t.tiles].slice(0, 3).join(' ')}`)), 'there is a way back from everywhere, at every step');
for (const k of seenKnown) console.log(`      KNOWN FAULT, still to be mended: ${k}: ${KNOWN[k]}`);
none(Object.keys(KNOWN).filter(k => !seenKnown.has(k)).map(k => `${k}: is mended, take it out of KNOWN in this test`), 'the known faults are still there, or their lines are gone');

if (whole) {
	const r = ground.check();
	A(r.rows.length === 41 && r.rows.filter(s => s.fill).length === 31, 'the story has its 41 steps, 31 of them with a neck', `${r.rows.length}, ${r.rows.filter(s => s.fill).length}`);
	// (flood.mjs asks of a neck's tile whether it keeps one out of the lands of its own step, or of those the tile stands in. The lightning over the river of
	// HORSESHOE PLAINS keeps one out of the land BEHIND it, which opens by another road before step 19: open alone, that tile lets one in too early.)
	const early = (s, name) => {
		const c = s.fill.find(o => ground.tileName(o) === name), to = (s.necks || []).filter(k => k.map === name.split(' ')[0]).map(k => k.to);
		for (let n = 1; n < s.n; n++) for (const m of to) {
			if (ground.got(ground.flood(ground.world(n), ground.start()), m)) continue;
			const w = ground.world(n); w.shut.delete(c);
			if (ground.got(ground.flood(w, ground.start()), m)) return true;
		}
		return false;
	};
	for (const s of r.rows) s.needless = s.needless.filter(name => !early(ground.steps[s.n - 1], name));
	none(faults(ground, r), 'the whole region walked step by step: every goal can be reached, nothing beyond it can before its time, and there is a way back from everywhere');
}

// ---------- the weather ----------
const file = fs.existsSync(path.join(GROUND, 'weather.json')) && json('weather.json');
A(file, 'there is a weather.json');
if (file) {
	const src = fs.readFileSync(path.join(ROOT, 'overworld/ow_weather.js'), 'utf8'), words = new Set(['SUNNY', 'NONE']), sums = [], unknown = [], misplaced = [], given = new Map();
	for (const table of ['CYCLE', 'LOOK']) for (const w of src.match(new RegExp(`const ${table} = \\{([^}]*)\\}`))?.[1].matchAll(/\b([A-Z][A-Z0-9_]+):/g) || []) words.add(w[1]);
	// the words of HISUI.md and the engine's for them; its tables, by land ("## 3. Obsidian Fieldlands", then "- **Weather** (chance): sunny 60, ...")
	const WORDS = { sunny: 'SUNNY', cloudy: 'SHADE', rain: 'RAIN', 'harsh sun': 'SUNNY', fog: 'FOG_HORIZONTAL', 'thunder rain': 'RAIN_THUNDERSTORM', snow: 'SNOW', snowstorm: 'HAIL' }, tables = {};
	for (const part of text(ROOT, 'Plans/regions/HISUI.md').split(/^## /m)) { const land = /^\d+\w*\. (?:The )?(.+?)\s*$/m.exec(part.split('\n')[0])?.[1].toUpperCase(), w = /^- \*\*Weather\*\* \(chance\): (.+?)\.?\s*$/m.exec(part)?.[1]; if (land && w) tables[land] = w; }
	A(Object.keys(tables).length === 5 && Object.keys(tables).every(l => file.lands[l]), 'HISUI.md has its five tables of weather, each of a land', Object.keys(tables).join(', '));
	const knows = w => /^WEATHER_/.test(w) && words.has(w.slice(8)), sky = m => ['village', 'field', 'roof'].includes(m.kind);
	for (const [land, { chances, maps: list, note }] of Object.entries(file.lands)) {
		if (!Array.isArray(chances) || !Array.isArray(list)) { sums.push(`${land}: no ${Array.isArray(chances) ? 'maps' : 'chances'}`); continue; }
		const is = chances.map(c => `${c.says} ${c.chance}`).join(', '), want = tables[land] || 'sunny 100';
		if (is !== want) sums.push(`${land}: ${is}; HISUI.md has ${tables[land] || 'no table, so it is sunny 100'}`);
		if (!tables[land] && !note) sums.push(`${land}: HISUI.md has no table, and no note says so`);
		for (const c of chances) if (c.weather !== 'WEATHER_' + WORDS[c.says]) unknown.push(`${land}: "${c.says}" is ${c.weather}, not ${WORDS[c.says] ? 'WEATHER_' + WORDS[c.says] : 'a word of HISUI.md'}`);
		const sum = chances.reduce((n, c) => n + c.chance, 0);
		if (sum !== 100 || chances.some(c => !(c.chance > 0))) sums.push(`${land}: ${sum}`);
		for (const c of chances) if (!knows(c.weather)) unknown.push(`${land}: ${c.weather}`);
		for (const n of list) { const m = places.find(m => m.name === n); if (!m) misplaced.push(`${land}: no map ${n}`); else if (m.place !== land) misplaced.push(`${n} lies in ${m.place}, not in ${land}`); else if (!sky(m)) misplaced.push(`${n} is a ${m.kind}`); given.set(n, (given.get(n) || 0) + 1); }
	}
	for (const [n, why] of Object.entries(file.without || {})) { if (!why) misplaced.push(`${n} has no weather, and no reason is given`); if (!places.some(m => m.name === n)) misplaced.push(`without: no map ${n}`); given.set(n, (given.get(n) || 0) + 1); }
	for (const m of places) if (sky(m) && given.get(m.name) !== 1) misplaced.push(`${m.name} is given ${given.get(m.name) || 0} times`);
	for (const m of once) if (m.plan.map?.weather && !knows(m.plan.map.weather)) unknown.push(`the plan of ${short(m.name)}: ${m.plan.map.weather}`);
	A(words.has('RAIN') && words.has('SNOW'), 'the engine\'s weather words can be read from ow_weather.js', [...words].join(' '));
	none([...new Set(places.map(m => m.place))].filter(p => !file.lands[p]).concat(Object.keys(file.lands).filter(l => !places.some(m => m.place === l)).map(l => l + ' is no land')), 'every land of the atlas has its weather');
	none(sums, 'the chances of each land are those of HISUI.md and add up to 100');
	none(unknown, 'each word of HISUI.md is always the same word of the engine, and the engine knows it');
	none(misplaced, 'each map under the open sky has its weather once, and no room or cave has any');
	if (Object.keys(file.without || {}).length) console.log(`      without weather, under the open sky: ${Object.entries(file.without).map(([n, why]) => `${n} (${why})`).join('; ')}`);
}
end();
