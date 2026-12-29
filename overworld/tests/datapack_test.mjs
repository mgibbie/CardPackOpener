// datapack_test.mjs — the later regions' maps travel in bundles (overworld/datapack.js), because the host of overworld/data
// holds at most 20,000 files. Loads the REAL Unova maps through the game's own getJSON from a folder that holds only bundles,
// and brings such a folder back to loose files with the real fetch tool.
//   node overworld/tests/datapack_test.mjs
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { packedPath, loosePath, packReader } from '../datapack.js';
import { makePacks, openPacks, PACK_BYTES } from '../../tools/cloud/owdata_packs.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), DATA = path.join(ROOT, 'overworld/data');
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) { pass++; console.log('  ok  ' + name); } else { fail++; console.log('  FAIL ' + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); } };

// 1. what is bundled
ok(packedPath('maps/UnovaRoute1_map.json')?.name === 'UnovaRoute1' && packedPath('layouts/LAYOUT_UNOVA_ROUTE1.json')?.kind === 'layouts' && packedPath('strings/KalosX.json')?.kind === 'strings', 'a later region\'s map, layout and words are bundled');
ok(['maps/LittlerootTown_map.json', 'maps/Hoenn2_Route101_map.json', 'layouts/LAYOUT_ROUTE1.json', 'map_index.json', 'scripts/_common.json', 'tilesets/unova_x.json', 'maps/UnovaRoute1.png'].every(p => !packedPath(p)), 'nothing else is');

// 2. the real maps
const files = new Map();
for (const d of ['maps', 'layouts', 'scripts', 'strings']) for (const f of fs.readdirSync(path.join(DATA, d))) { const p = `${d}/${f}`; if (packedPath(p)) files.set(p, fs.readFileSync(path.join(DATA, p), 'utf8')); }
ok(files.size > 500, 'there are Unova maps to try it on', files.size);
const packs = makePacks(files);
ok(packs.size * 15 < files.size, `${files.size} files travel as ${packs.size}`);
ok([...packs].every(([p, t]) => p === 'packs/index.json' || t.length < PACK_BYTES * 2 || Object.keys(JSON.parse(t)).length === 1), 'no bundle is much over its size unless one place alone is');
const back = openPacks(packs);
ok(back.size === files.size && [...files].every(([p, t]) => back.get(p) === JSON.stringify(JSON.parse(t))), 'opened again, every file is as it was');
ok([...makePacks(new Map([...files].reverse()))].every(([p, t]) => packs.get(p) === t), 'the same maps always make the same bundles');

// 3. the game reads them (its own getJSON, over http)
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'datapack-')), site = path.join(dir, 'site'), asked = [];
for (const [p, t] of packs) { const f = path.join(site, 'data', p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t); }
fs.mkdirSync(path.join(site, 'data/maps')); fs.writeFileSync(path.join(site, 'data/maps/LittlerootTown_map.json'), '{"id":"loose"}');
const server = http.createServer((q, r) => {
	const p = decodeURIComponent(q.url.split('?')[0]); asked.push(q.url);
	const f = path.join(site, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
	r.writeHead(200, { 'content-type': 'application/json' }); r.end(fs.readFileSync(f));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;
try {
	const { getJSON } = await import('../engine.js');
	let bad = [];
	await Promise.all([...files].map(async ([p, t]) => { const j = await getJSON(base + 'data/' + p).catch(e => String(e)); if (JSON.stringify(j) !== JSON.stringify(JSON.parse(t))) bad.push(p); }));
	ok(!bad.length, 'the game loads every one of them', bad.slice(0, 3));
	ok(asked.length === packs.size, 'each bundle is fetched once, and nothing loose is asked for', [asked.length, packs.size]);
	const map = [...files.keys()].find(p => p.startsWith('maps/'));
	ok(await getJSON(base + 'data/' + map) === await getJSON(base + 'data/' + map), 'asked twice, it is the same object (as a loose file is)');
	ok((await getJSON(base + 'data/maps/LittlerootTown_map.json')).id === 'loose', 'an old region\'s map is read loose, as before');
	const e = await getJSON(base + 'data/maps/UnovaNoSuchPlace_map.json').catch(e => e);
	ok(e instanceof Error && e.fatal && /404/.test(e.message), 'a place that does not exist is a plain 404', String(e));

	// 4. a browser that kept yesterday's index
	const mk = async (over) => { const got = []; const open = packReader(async u => { got.push(u); const a = over(u); if (a !== undefined) return a; const e = new Error('404'); e.fatal = true; throw e; }); return { open, got }; };
	const oldIx = { packs: { 'Unova_01.json': { v: 'a', names: ['UnovaA'] } } }, newIx = { packs: { 'Unova_01.json': { v: 'b', names: ['UnovaB'] }, 'Unova_02.json': { v: 'c', names: ['UnovaA'] } } };
	const now = { 'data/packs/index.json': oldIx, 'data/packs/Unova_01.json?v=a': { UnovaB: { maps: 1 } }, 'data/packs/Unova_01.json?v=b': { UnovaB: { maps: 1 } }, 'data/packs/Unova_02.json?v=c': { UnovaA: { maps: 2 } } };
	let r = await mk(u => u.includes('index.json?r=') ? newIx : now[u]);
	ok((await Promise.all([r.open('data/maps/UnovaB_map.json'), r.open('data/maps/UnovaA_map.json')])).join() === '1,2' && r.got.filter(u => u.includes('?r=')).length === 1, 'an index that is a day old is read again, once', r.got);
	r = await mk(() => undefined);
	ok(await r.open('data/maps/UnovaA_map.json') === undefined && await r.open('data/scripts/UnovaA.json') === undefined && r.got.length === 1, 'a folder with no bundles is read loose, after one look');
	let down = true; r = await mk(u => { if (down) throw new Error('network'); return u.includes('index') ? newIx : now[u]; });
	const first = await r.open('data/maps/UnovaA_map.json').catch(e => e.message); down = false;
	ok(first === 'network' && await r.open('data/maps/UnovaA_map.json') === 2, 'a connection lost while asking is not taken for "no bundles"', first);
	r = await mk(u => u.includes('index') ? newIx : now[u]);
	ok((await r.open('data/strings/UnovaA.json').catch(e => e)).fatal === true, 'a place with no words of its own is a 404 for its words');

	// 5. the fetch tool opens them (a small site: the bundles and one loose file)
	const tool = path.join(dir, 'tree'), cp = p => { fs.mkdirSync(path.dirname(path.join(tool, p)), { recursive: true }); fs.copyFileSync(path.join(ROOT, p), path.join(tool, p)); };
	for (const p of ['tools/cloud/fetch-owdata.mjs', 'tools/cloud/owdata_packs.mjs', 'overworld/datapack.js']) cp(p);
	fs.writeFileSync(path.join(tool, 'package.json'), '{"type":"module"}');
	const man = path.join(tool, 'tools/cloud/owdata_manifest.txt'), list = ['maps/LittlerootTown_map.json', ...packs.keys()].join('\n') + '\n'; fs.writeFileSync(man, list);
	const run = (...a) => new Promise(r => { const c = spawn(process.execPath, [path.join(tool, 'tools/cloud/fetch-owdata.mjs'), ...a], { env: { ...process.env, OWDATA_BASE: base + 'data/' } }); let out = ''; c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d); c.on('close', code => r({ code, out })); });
	const f = await run(), at = p => path.join(tool, 'overworld/data', p);
	ok(f.code === 0 && fs.existsSync(at('maps/LittlerootTown_map.json')) && [...files].every(([p, t]) => fs.existsSync(at(p)) && fs.readFileSync(at(p), 'utf8') === JSON.stringify(JSON.parse(t))), 'fetch-owdata.mjs opens the bundles into loose files, for the tools and tests', f.out.slice(-400));
	ok(!fs.existsSync(at('packs')), 'and keeps no bundle in the folder (the game there reads the loose files)');
	const w = await run('--write-manifest');
	ok(w.code === 2 && fs.readFileSync(man, 'utf8') === list, 'it will not write a list of loose files over a list of bundles', w.out);
} finally { server.close(); fs.rmSync(dir, { recursive: true, force: true }); }

// 6. the list that is live
const live = fs.readFileSync(path.join(ROOT, 'tools/cloud/owdata_manifest.txt'), 'utf8').split(/\r?\n/).filter(Boolean);
ok(live.length <= 20000, 'the host has room for what is live', live.length);
ok(!live.includes('packs/index.json') || !live.some(p => packedPath(p)), 'and no map is there both bundled and loose');
ok(loosePath('maps', 'UnovaA') === 'maps/UnovaA_map.json' && loosePath('strings', 'UnovaA') === 'strings/UnovaA.json', 'an entry\'s loose name');

console.log(`\ndatapack: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
