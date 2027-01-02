// region_motion_test.mjs — the motion of the regions whose tilesets we draw ourselves (tools/<region>_tiles/moving.py, played by
// overworld/tile_motion.js): every water, fall, flame and belt a map of the region uses is either moved or listed as still with a reason.
//
// Runs in node alone. From committed files, always, before the region is live too:
//   - every line of a region's table still fits a set and a thing of tools/mapkit/sheets (a renamed stamp would stop without a word)
//   - what the laid maps use and what is called water, fall, lava, fire .. has a line in MOVES or in STILL, or is the source game's own
// And where the region's tilesets lie (overworld/data/tilesets, or the folders of DATA, parted by ';'), its films:
//   - each is whole, begins with the sheet's own picture and changes; no tile is in two groups; the index lists every file
//   - what is copied from Emerald's General has Emerald's own frames; its foam lies at water only, and in the colours of water
//   - what a person who looked at the films found (FOUND below) stays mended
//
// New maps or a new stamp?   python -B -m tools.mapkit.moving KALOS --data <folder with tilesets> --out <folder>   (tools/mapkit/README.md, "What moves")
//   node overworld/tests/region_motion_test.mjs        (REGION=KALOS for one, TREE=<checkout> for a region drawn there)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const TREE = process.env.TREE || ROOT;      // another checkout, where a region is still being drawn
const FOLDERS = [...(process.env.DATA || '').split(';').filter(Boolean), path.join(ROOT, 'overworld/data/tilesets')];
const read = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const find = f => FOLDERS.map(d => path.join(d, f)).find(p => fs.existsSync(p));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra ? '  ' + extra : '')); } };
const none = (list, m) => A(!list.length, m, list.slice(0, +process.env.ALL || 6).join('; ') + (list.length > 6 ? ` (${list.length})` : ''));

// the words moving.py goes by (MUST there)
const kit = fs.readFileSync(path.join(ROOT, 'tools/mapkit/moving.py'), 'utf8');
const MUST = new RegExp(kit.match(/^MUST = re\.compile\(r'(.+)', re\.I\)/m)?.[1] || '^never$', 'i');
A(MUST.test('waterfall') && MUST.test('L:w sea') && !MUST.test('steps'), 'the words for what must move are read from the kit');

// General's sea, shallows and falls move by themselves wherever they are copied to, and so do the planks and rocks that stand in them
const GAMES = /^L:(w sea|~ shallow sea|p .* over (the )?(water|sea))|^(waterfall|sea rocks|rock in the water)/;

// a table is plain data, one line for each entry: its two expressions are the same in JavaScript
function table(file) {
	const text = fs.readFileSync(file, 'utf8').replace(/\r/g, ''), cut = text.indexOf('\nSTILL = [');
	const foam = text.match(/^FOAM = (.*)$/m)?.[1];
	const lines = part => [...part.matchAll(/^ {4}\((r?)'((?:[^'\\]|\\.)*)', (r?)'((?:[^'\\]|\\.)*)', (.*)$/gm)].map(m => ({ set: new RegExp(m[2]), thing: new RegExp(m[4]), rest: m[5], text: `${m[2]} ${m[4]}` }));
	const heads = part => (part.match(/^ {4}\(/gm) || []).length;
	const moves = text.slice(text.indexOf('\nMOVES = ['), cut), still = text.slice(cut);
	return { foam: foam ? JSON.parse(foam.replace(/'/g, '"').replace(/(\d+):/g, '"$1":')) : {}, moves: lines(moves), still: lines(still), whole: cut > 0 && lines(moves).length === heads(moves) && lines(still).length === heads(still) };
}
const stemOf = set => 'emerald_' + set.replace(/^gTileset_/, '').replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();   // engine.js palStem()
// what stood still or jumped when the films were first looked at: the set, the letter or thing, the film it must have, and the pixels
// (at most, of a tile's 64) that may change from one turn to the next
const FOUND = {
	ALOLA: [
		[/_(beachfront|shore|falls|canyon|cape|marina|konikoni|seafolk)$/, /^L:~ .*\bsea/, /^(shelf|cave_water)$/, 'the band between the deep sea and the shallows'],
		[/_cave_(sand|rib)$/, /^L:u /, /^deep_water$/, 'the rim of a pool in a cave', '#409cdc'],
		[/_marina/, /^L:w /, /^quay_foam$/, 'the foam under a quay'],
		[/_falls$/, /^(low|tall) fall/, /^fall$/, 'the lip of a fall', 'top'],
		[/_ice_cave$/, /^frozen/, /^light_in_the_ice$/, 'the lights in the ice', 12],
	],
	KALOS: [
		[/_routes$/, /^high waterfall/, /^fall$/, 'the lip of a fall', 'top'],
		[/_gymrock$/, /^L:u /, /^fall$/, 'the falls of the gym, whose white foam does not run down with the water', 8],
		[/_forest$/, /light shaft/, /^light_shaft$/, 'the light between the trees', 12],
	],
	HISUI: [
		[/_village$/, /^water wheel/, /^wheel$/, 'the water wheel in the river (moving_wheel.py, after the table)'],
		[/_(heartwood|fieldshore)$/, /^fire ore/, /^ore$/, 'the ores, whose lights sparkle and whose stone keeps still', 3.5],
	],
	PALDEA: [
		[/_teraplaza$/, /^TERA CORE/, /^sparks$/, 'the TERA CORE, whose mirrored halves broke into squares when a gleam went over them'],
		[/_(chargestone|zerocave|zerodeep)$/, /^great crystals/, /^crystal$/, 'the great crystals, whose gleam broke into teeth'],
		[/_mossui$/, /^paper lantern/, /^lantern$/, 'the paper lantern, which hung still'],
	],
};
const tilesOf = v => typeof v === 'number' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(tilesOf) : [];

const regions = fs.readdirSync(path.join(TREE, 'tools')).filter(d => /_tiles$/.test(d) && fs.existsSync(path.join(TREE, 'tools', d, 'moving.py'))).map(d => d.slice(0, -6).toUpperCase())
	.filter(r => !process.env.REGION || r === process.env.REGION);
A(regions.length > 0, 'regions of our own with a table: ' + regions.join(', '));

for (const region of regions) {
	console.log(`\n# ${region}`);
	const low = region.toLowerCase(), t = table(path.join(TREE, `tools/${low}_tiles/moving.py`));
	A(t.whole && t.moves.length > 0, `the table is read whole: ${t.moves.length} lines that move, ${t.still.length} that stand still`);

	// ---------- the drawing tables: which things a set has ----------
	const dir = path.join(TREE, 'tools/mapkit/sheets'), sheets = new Map();
	for (const f of fs.readdirSync(dir)) if (f.startsWith(low + '_')) { const d = read(path.join(dir, f)); if (d.set) sheets.set(d.set, d); }
	for (const d of sheets.values()) if (d.like) { const of = sheets.get(d.like); d.letters = of.letters; d.things = { ...of.things, ...d.things }; d.mix ||= of.mix; }
	const things = d => [...Object.entries(d.letters || {}).map(([k, l]) => [`L:${k} ${l.name || ''}`, tilesOf({ ...l, name: 0, solid: 0, level: 0 })]), ...Object.entries(d.things || {}).map(([k, v]) => [k, tilesOf(v.ids).filter(i => i >= 0)])];
	const line = (rows, set, what) => rows.find(r => r.set.test(stemOf(set)) && r.thing.test(what));
	const names = new Map([...sheets].map(([set, d]) => [set, things(d)]));
	const fits = r => [...names].some(([set, list]) => r.set.test(stemOf(set)) && (/block/.test(r.text) || list.some(([what]) => r.thing.test(what))));
	none([...t.moves, ...t.still].filter(r => !fits(r)).map(r => r.text), 'every line fits a set and something that stands in it');
	none(t.still.filter(r => !/['"][^'"]{5,}/.test(r.rest)).map(r => r.text), 'what stands still has its reason');

	// ---------- the maps: what they use ----------
	const ground = path.join(TREE, 'tools/regions', region, 'ground/layouts');
	const used = new Map();
	for (const f of fs.existsSync(ground) ? fs.readdirSync(ground) : []) if (!f.endsWith('.spots.json')) {
		const l = read(path.join(ground, f)), have = used.get(l.secondary_tileset) || used.set(l.secondary_tileset, new Set()).get(l.secondary_tileset);
		for (const row of l.map) for (const v of row) have.add(v & 0x3ff);
	}
	const bare = [];
	let must = 0;
	for (const [set, blocks] of used) for (const [what, ids] of names.get(set) || []) {
		if (!MUST.test(what.replace(/ on .*/, '')) || !ids.some(i => i >= 512 && blocks.has(i))) continue;
		must++;
		if (!line(t.moves, set, what) && !line(t.still, set, what) && !GAMES.test(what)) bare.push(`${stemOf(set)} "${what}"`);
	}
	none([...new Set(bare)], `what the maps use and has to move is in the table (${used.size} sets in use, ${must} such things)`);

	// ---------- the films, where the region's sheets are ----------
	const stems = [...sheets.keys()].map(stemOf).filter(s => find(s + '_pal.json'));
	if (!stems.length) { console.log(`      (${region} has no tilesets in the data yet: its films are not looked at)`); continue; }
	const unpack = b => [...Buffer.from(b, 'base64')].flatMap(v => [v >> 4, v & 15]);
	const sheetTiles = p => { const px = unpack(p.idx), out = []; for (let y = 0; y < p.h; y += 8) for (let x = 0; x < p.w; x += 8) out.push(Array.from({ length: 64 }, (_, i) => px[(y + (i >> 3)) * p.w + x + (i & 7)]).join()); return out; };
	const tilesIn = b => { const px = unpack(b), out = []; for (let i = 0; i < px.length; i += 64) out.push(px.slice(i, i + 64).join()); return out; };
	const listed = new Set(FOLDERS.map(d => path.join(d, 'anim_index.json')).filter(f => fs.existsSync(f)).flatMap(read));
	const greens = [...new Set(FOLDERS.filter(d => fs.existsSync(d)).flatMap(d => fs.readdirSync(d)).filter(f => new RegExp(`^emerald_primary_${low}_.*_metatiles\\.json$`).test(f)).map(f => 'emerald_' + f.slice(16, -15)))];
	const general = find('emerald_general_anim.json') && read(find('emerald_general_anim.json'));
	const blocksOf = f => { const m = read(find(f)); return { tiles: m.metatiles, attr: m.attributes }; };
	const WATER = new Set([...kit.match(/^WATER = \{(.*?)\}/m)[1].matchAll(/0x\w+/g)].map(m => +m[0]));
	const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), brown = c => { const [r, , b] = rgb(c); return r > b; };
	const dry = [], muddy = [], petals = [];
	const gone = [], broken = [], still = [], twice = [], first = [], unlisted = [], foreign = [];
	// water painted with the first set's own moving tiles needs no film of the set beside it
	const lent = new Set([general, ...greens.map(g => find(g + '_anim.json')).filter(Boolean).map(read)].flatMap(d => d ? d.groups : []).flatMap(g => Array.from({ length: g.n }, (_, i) => g.at + i)));
	const byFirst = (stem, ids) => { const m = blocksOf(`emerald_secondary_${stem.slice(8)}_metatiles.json`).tiles; return ids.some(i => m[i - 512]?.some(e => e && lent.has(e & 0x3ff))); };
	let groups = 0;
	for (const stem of [...stems, ...greens]) {
		const file = find(stem + '_anim.json'), set = [...sheets.keys()].find(s => stemOf(s) === stem);
		if (!file) { if (listed.has(stem) || greens.includes(stem) || used.has(set) && names.get(set).some(([w, ids]) => line(t.moves, set, w) && ids.some(i => used.get(set).has(i)) && !byFirst(stem, ids.filter(i => used.get(set).has(i))))) gone.push(stem); continue; }
		if (!listed.has(stem)) unlisted.push(stem);
		const doc = read(file), own = sheetTiles(read(find(stem + '_pal.json'))), taken = new Set();
		for (const g of doc.groups) {
			const who = `${stem} ${g.name} ${g.at}`, frames = g.frames.map(tilesIn), shown = g.places ? g.places.flatMap(p => g.order.map(o => p[o])) : g.order;   // a frame for each quarter of a block
			groups++;
			if (!(g.ms > 0) || !g.order.length || shown.some(o => !frames[o]) || frames.some(f => f.length !== g.n) || g.at < 0 || g.at + g.n > own.length) { broken.push(who); continue; }
			if (new Set(shown.map(o => frames[o].join())).size < 2) still.push(who);
			for (let i = g.at; i < g.at + g.n; i++) { if (taken.has(i)) twice.push(`${who}: tile ${i}`); taken.add(i); }
			const is = f => frames[f].every((x, i) => x === own[g.at + i]);
			const src = general?.groups.find(o => o.name === g.name);
			if (/^General_/.test(g.name) || /^(Cave|Building)_/.test(g.name) || src) {
				const to = greens.includes(stem) && t.foam[g.name] || {}, lent = x => x.split(',').map(v => to[v] ?? v).join();
				if (src && !frames.every((f, k) => { const of = tilesIn(src.frames[k]).map(lent); return f.every(x => of.includes(x)); })) foreign.push(who);
				if (greens.includes(stem) && src && src.at !== g.at) foreign.push(who + ': not at its number');
			} else if (!/^sea_round/.test(g.name) && !is(g.order[0])) first.push(who);
			if (set && g.name === 'General_SandWaterEdge') {
				const b = blocksOf(`emerald_secondary_${stem.slice(8)}_metatiles.json`);
				for (let i = g.at; i < g.at + g.n; i++) if (!b.tiles.some((es, k) => WATER.has(b.attr[k] & 255) && es?.some(e => (e & 0x3ff) === i + 512))) dry.push(`${who}: tile ${i}`);
			}
		}
		// Emerald's foam in our own first set takes its colours from the palettes of the set beside it
		if (set) for (const green of greens) {
			const file = find(green + '_anim.json'), g = file && read(file).groups.find(x => x.name === 'General_SandWaterEdge');
			if (!g || !find(`emerald_secondary_${stem.slice(8)}_metatiles.json`)) continue;
			const pals = read(find(stem + '_pal.json')).pals, was = sheetTiles(read(find(green + '_pal.json')));
			const at = new Set(blocksOf(`emerald_secondary_${stem.slice(8)}_metatiles.json`).tiles.flatMap(es => es || []).filter(e => (e & 0x3ff) >= g.at && (e & 0x3ff) < g.at + g.n).map(e => (e & 0x3ff) + ' ' + (e >> 12)));
			const own = new Set(was.slice(g.at, g.at + g.n).flatMap(x => x.split(',')));   // the sand itself
			for (const a of at) {
				const [i, p] = a.split(' ').map(Number);
				if (p < 6) continue;
				for (const v of new Set(g.frames.flatMap(f => tilesIn(f)[i - g.at].split(',')))) if (v !== '0' && !own.has(v) && brown(pals[p][v])) muddy.push(`${stem} on ${green}: tile ${i} palette ${p} ${pals[p][v]}`);
			}
		}
		// grass between two fields of flowers takes no petal of either
		if (/_ultra_forest$/.test(stem)) for (const g of doc.groups.filter(g => g.name === 'flowers')) for (let i = 0; i < g.n; i++) {
			const was = new Set(own[g.at + i].split(',')), fields = [...names.get(set)].filter(([w]) => /^L:[yia] /.test(w)).filter(([, ids]) => blocksOf(`emerald_secondary_${stem.slice(8)}_metatiles.json`).tiles.some((es, k) => ids.includes(k + 512) && es?.some(e => (e & 0x3ff) === g.at + i + 512)));
			if (fields.length > 1 && g.frames.some(f => tilesIn(f)[i].split(',').some(v => !was.has(v)))) petals.push(`${stem} tile ${g.at + i}`);
		}
	}
	none(gone, `every set with something that moves on a map has its film (${stems.length} sets, ${greens.length} first sets)`);
	none(unlisted, 'every film is in anim_index.json');
	none(broken, `every group is whole (${groups})`);
	none(still, 'every group changes');
	none(twice, 'no tile is in two groups');
	none(first, "every film begins with the sheet's own picture");
	none(dry, "Emerald's foam is lent to tiles at the water only, not to dry sand");
	none(muddy, 'and no wave of it is brown where our own first sets draw it');
	if (names.size && [...names.keys()].some(s => /UltraForest/.test(s))) none(petals, 'grass between flowers of two colours takes a petal of neither');
	for (const [sets, thing, film, what, more] of FOUND[region] || []) {
		const bad = [];
		let seen = 0;
		for (const [set, list] of names) {
			const stem = stemOf(set), rows = list.filter(([w]) => sets.test(stem) && thing.test(w));
			if (!rows.length || !stems.includes(stem)) continue;
			const groups = (find(stem + '_anim.json') ? read(find(stem + '_anim.json')).groups : []).filter(g => film.test(g.name)), moved = new Set(groups.flatMap(g => Array.from({ length: g.n }, (_, i) => g.at + i)));
			seen++;
			if (!groups.length) { bad.push(stem); continue; }
			if (typeof more === 'number') {
				const f = groups.map(g => g.frames.map(unpack)), turns = groups[0].order.length, n = groups.reduce((s, g) => s + g.n, 0);
				const jump = Math.max(...Array.from({ length: turns }, (_, k) => groups.reduce((s, g, j) => { const [a, b] = [f[j][g.order[k]], f[j][g.order[(k || turns) - 1]]]; return s + a.filter((v, i) => v !== b[i]).length; }, 0) / n));
				if (jump > more) bad.push(`${stem}: ${jump.toFixed(1)} of 64 at once`);
			} else if (more) {
				const b = blocksOf(`emerald_secondary_${stem.slice(8)}_metatiles.json`), p = read(find(stem + '_pal.json')), px = sheetTiles(p).map(x => x.split(','));
				const ids = more === 'top' ? rows.flatMap(([w]) => sheets.get(set).things[w].ids[0]) : rows[0][1], look = new Set();
				for (const i of ids) for (const [n, e] of (b.tiles[i - 512] || []).entries()) {
					const tile = (e & 0x3ff) - 512;
					if (tile < 0) continue;
					if (more === 'top' ? n % 4 < 2 && px[tile].filter(v => v !== '0' && !brown(p.pals[e >> 12][v])).length > 40 : px[tile].filter(v => p.pals[e >> 12][v] === more).length > 20) look.add(tile);
				}
				const still = [...look].filter(i => !moved.has(i));
				if (!look.size || still.length > look.size / 5) bad.push(`${stem}: ${still.length} of ${look.size} tiles`);
			}
		}
		if (seen) none(bad, `${typeof more === 'number' ? 'no jump' : 'moving'}: ${what} (${seen} set${seen > 1 ? 's' : ''})`);
	}
	if (general) none(foreign, "what is copied from Emerald's General has Emerald's frames");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
