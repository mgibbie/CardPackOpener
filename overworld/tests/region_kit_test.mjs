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
import http from 'http';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { compile } from '../../tools/regionkit/compile.mjs';
import { main } from '../../tools/regionkit/cli.mjs';
import { parseBallScript } from '../ball_parse.js';
import { ledgerOf, mergeText, prove, writeOut, writeReal } from '../../tools/regionkit/merge.mjs';
import { BASE, CASES, FILE, HUT } from '../../tools/regionkit/refusals.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../');
const KIT = path.join(ROOT, 'tools/regionkit'), SAMPLE = path.join(KIT, 'sample'), DATA = path.join(ROOT, 'overworld/data');
const argv = process.argv.slice(2), SHOTS = argv.includes('--shots') ? argv[argv.indexOf('--shots') + 1] : null;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'regionkit-test-')), OUT = path.join(TMP, 'out');
const print = b => b.report.print(b.report.errors);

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

	// a speech that begins with a word of the language is still a speech
	const here = await compile(lay({ F: '\n\tperson lass @5,6\n\t\tonce: "Here." ; give Potion\n\t\tthen: "Bye."\n' }), {});
	A(here.ok, 'a speech beginning "Here." is a speech, not the word', print(here));

	await outputs(one);

	// 4. the guide
	const guide = fs.readFileSync(path.join(KIT, 'GUIDE.md'), 'utf8'), wrong = [];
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
	A(untouched() === before, 'the game\'s data and shared tables are untouched');
}

/** What the kit writes, where a wrong word would only show in the game. */
async function outputs(sample) {
	const json = v => (typeof v === 'string' ? JSON.parse(v) : v), get = (b, f) => json(b.files.get(f) ?? '{}'), all = (b, dir) => [...b.files].filter(([f]) => f.startsWith(`data/${dir}/`)).map(([, v]) => json(v));
	const ops = b => all(b, 'scripts').flatMap(s => Object.values(s).filter(Array.isArray).flat()), row = (b, map, id) => get(b, `data/maps/${map}_map.json`).object_events.find(o => o.local_id.endsWith(id));
	const strings = Object.assign({}, ...all(sample, 'strings')), menus = ops(sample).filter(o => o.op === 'multichoice');
	A(menus.length >= 4 && menus.every(m => strings[m.prompt]), 'every menu points at the words it asks', menus.map(m => m.prompt || 'no prompt'));
	A(row(sample, 'SampleFernTown_Mart', 'CLERK').movement_type.endsWith('FACE_RIGHT'), 'the clerk looks over the counter', row(sample, 'SampleFernTown_Mart', 'CLERK').movement_type);

	const person = '\tperson ANNA lass @13,12\n', bell = '\tperson BOB man @4,3\n\t\tbefore bell rung: "Ding." ; set bell rung\n\t\tthen: "Rung."\n';
	const nell = '\ttrainer NELL lass @4,5, faces down\n\t\tSHINX\n\t\tmeet "Hi."\n\t\tbeaten "Oh."\n\t\ttalk "Bye."\n';
	let b = await compile(lay({ sub: { R: ['\tplaces\n', '\tmart ground LAYOUT_SINNOH_SANDGEM_TOWN_MART clerk @1,3, faces up\n\tplaces\n'] }, Y: '\tuse mart @door4\n' }), {});
	A(b.ok && row(b, 'TrialYard_Mart', 'CLERK').movement_type.endsWith('FACE_UP'), 'or where region.txt says', print(b));
	b = await compile(lay(`${person}\t\tonce: give TM Infestation ; give TM Hidden Power\n\t\tthen: "Bye."\n`), {});
	const given = ops(b).filter(o => o.op === 'give').map(o => o.item), said = Object.values(get(b, 'data/strings/TrialField.json'));
	A(given.join() === 'ITEM_TM_INFESTATION,ITEM_TM_HIDDEN_POWER' && said.some(s => /received one/i.test(s)), 'a TM goes by the name of its move, and somebody gives it', { given, said, e: print(b) });
	b = await compile(lay('\tberry Oran @18,13\n\tberry Oran @20,13\n'), {});
	const c = await compile(lay('\tberry Oran @3,19\n\tberry Oran @18,13\n\tberry Oran @20,13\n'), {}), tree = (k, x) => get(k, 'data/maps/TrialField_map.json').object_events.find(o => o.x === x && o.script === 'BerryTreeScript')?.trainer_sight_or_berry_tree_id;
	A(b.ok && c.ok && tree(b, 18) && [18, 20].every(x => tree(b, x) === tree(c, x)), 'a tree keeps its name when another is planted before it', [tree(b, 18), tree(c, 18)]);
	b = await compile(lay(`\twild cave: ZUBAT 100\n${nell}`), {});
	A(!b.report.errors.some(e => e.code !== 'G10'), 'a cave\'s list is a floor\'s list', print(b));
	const lv = r => r.filter(e => e.code === 'R5' && /levels/.test(e.msg)).length, rel = await compile(lay(nell), { release: true });
	A((b.ctx.F.has('levels') || (lv(b.report.warnings) === 1 && lv(rel.report.errors) === 1)), 'one word about levels that do not follow the player yet; a release refuses it');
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
	const refused = fn => { try { fn(); return ''; } catch (e) { return `${e.code} ${e.message}`; } }, index = () => Object.keys(JSON.parse(fs.readFileSync(path.join(game, 'data/map_index.json'), 'utf8'))).filter(k => /_TRIAL_/.test(k));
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

// ---------- the real game ----------
const STATE = { username: 'kit', friendCode: 'KIT000', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const LEAD = { speciesId: 'lapras', name: 'LAPRAS', level: 50, gender: 'M', friend: 70, types: ['Water', 'Ice'], ability: 'waterabsorb',
	ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 190, atk: 105, def: 95, spa: 105, spd: 115, spe: 75 },
	maxHP: 190, curHP: 190, exp: 125000, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's131.png', num: 131 };
const MATE = { ...LEAD, speciesId: 'bidoof', name: 'BIDOOF', level: 5, types: ['Normal'], ability: 'simple', stats: { hp: 22, atk: 10, def: 10, spa: 9, spd: 10, spe: 9 }, maxHP: 22, curHP: 22, exp: 125, sprite: 's399.png', num: 399 };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

async function playPart() {
	const CHROME = process.env.CHROME || ['/opt/chrome/chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
	const puppeteer = (await import('puppeteer-core')).default;
	const overlaid = new Set();
	const server = http.createServer(async (req, res) => {
		const u = decodeURIComponent(req.url.split('?')[0]);
		if (u === '/api/mp') {
			let raw = ''; for await (const c of req) raw += c;
			let b = {}; try { b = JSON.parse(raw); } catch (e) {}
			res.writeHead(200, { 'content-type': 'application/json' });
			if (b.action === 'ow-load') return res.end(JSON.stringify({ ow: null }));
			return res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null, gifts: [], messages: [], rows: [] }));
		}
		// the overlay: what the kit wrote first, the game after it
		const mine = u.startsWith('/overworld/') ? path.join(OUT, u.slice('/overworld/'.length)) : null;
		const over = mine && fs.existsSync(mine) && fs.statSync(mine).isFile();
		if (over) overlaid.add(u);
		fs.readFile(over ? mine : path.join(ROOT, u === '/' ? '/index.html' : u), (e, d) => {
			if (e) { res.writeHead(404); res.end('nf'); return; }
			res.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'application/octet-stream' });
			res.end(d);
		});
	});
	await new Promise(r => server.listen(0, '127.0.0.1', r));
	const URL_ = `http://localhost:${server.address().port}/overworld/index.html`;
	const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
	const errors = [];
	try {
		const page = await browser.newPage();
		page.on('pageerror', e => errors.push(String(e.message)));
		await page.evaluateOnNewDocument((st, party) => {
			if (sessionStorage.getItem('seeded')) return;
			sessionStorage.setItem('seeded', '1');
			const put = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
			put('magepunk_mp_token_v1', 'kit-token'); put('magepunk_mp_state_v1', st); put('magepunk_region', 'HOENN');
			put('magepunk_story', { flags: { intro_done: true, story_seeded: true, intro_started: true, intro_greeted: true }, vars: {} });
			put('magepunk_party_v1', party); put('magepunk_repel_v1', '99999'); put('magepunk_rival', 'BLUE'); put('magepunk_money', '9000');
		}, STATE, [LEAD, MATE]);

		const boot = async url => {
			await page.goto(url, { waitUntil: 'domcontentloaded' });
			let up = false;
			for (let i = 0; i < 250 && !up; i++) { up = await page.evaluate(() => !!(window.__ow?.world?.current?.layout && window.__ow.battle?.data)).catch(() => false); if (!up) await sleep(200); }
			await sleep(2000);
			await page.evaluate(async () => { (await import('./clock.js')).setHour(12); });   // (at night the engine mixes night dwellers into every grass)
			await page.evaluate(() => { const d = window.__ow.dialog, o = d.open.bind(d); window.__said = []; d.open = (t, ...r) => { window.__said.push(String(t).replace(/\s+/g, ' ')); return o(t, ...r); }; });
			return up;
		};
		const at = () => page.evaluate(() => { const W = window.__ow, p = W.player; return { map: W.world.current.name, x: p.tx, y: p.ty }; });
		const shot = async n => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${n}.png`) }); } };
		const flag = f => page.evaluate(k => !!JSON.parse(localStorage.getItem('magepunk_story') || '{}').flags?.[k], f);
		const count = id => page.evaluate(async i => { const B = await import('./bag.js'); return B.count(i); }, id);
		const bag = () => page.evaluate(async () => (await import('./bag.js')).getBag());
		const gained = (a, b) => Object.fromEntries(Object.entries(b).filter(([k, v]) => v !== (a[k] || 0)).map(([k, v]) => [k, v - (a[k] || 0)]));

		const press = k => page.keyboard.press(k, { delay: 40 });
		/** Presses A (or B on a question, for 'no') until the player is free. Returns what was said and who was fought. */
		const fought = [];   // every fight there was, whichever step it came from
		const settle = async (o = {}) => {
			const t = Date.now(), fights = [];
			let quiet = 0, down = o.down || 0;   // (down: how far down the menu the answer is)
			while (Date.now() - t < (o.ms || 90000)) {
				const st = await page.evaluate(no => {
					const W = window.__ow, b = W.battle, a = b.active, d = W.dialog;
					const g = W.gateReport();
					if (!g.menuBlocking && !g.trainersEngaging && g.tickMoveGate && !g.fading && !g.loading && !W.player.moving) return { free: true };
					const who = a ? { by: a.info?.displayName || null, foe: [a.foe?.speciesId, a.foe2?.speciesId || a.foes?.[1]?.speciesId].filter(Boolean).join('+'), lv: a.foe?.level, double: !!(a.double && a.foeAlly) } : null;
					if (b.blocking && a) {
						if (a.phase === 'menu') a.menuIdx = 0;
						if (a.phase === 'moves') a.moveIdx = 0;
						b.key(['bag', 'switch'].includes(a.phase) ? 'x' : 'z');
						return { who };
					}
					if (g.canvasMenus.length && !d.blocking) return { menu: true };
					if (d.blocking) { d.revealed = 1e9; const last = d.idx === d.pages.length - 1; d.key(no && last && /X = No/.test(d.pages[d.idx].join(' ')) ? 'x' : 'z'); }
					return {};
				}, !!o.no);
				if (st.menu) { for (; down > 0; down--) { await press('ArrowDown'); await sleep(80); } await press(o.no ? 'x' : 'z'); await sleep(150); }
				if (st.who?.by && fights.at(-1)?.by !== st.who.by) { fights.push(st.who); fought.push(st.who); }
				if (st.free) { if (++quiet >= 3) break; } else quiet = 0;
				await sleep(st.free ? 60 : 70);
			}
			const said = await page.evaluate(() => window.__said.splice(0));
			return { said: said.join(' | '), fights, stuck: quiet < 3 };
		};
		/** One real step. */
		const step = async dir => { await page.evaluate(d => { window.__ow.pumpPlayer(d, 0.6); }, dir); for (let i = 0; i < 25; i++) { await sleep(35); if (await page.evaluate(() => !window.__ow.player.moving && !window.__ow.world.loading)) return; } };
		/** The way to a cell, round people and doors, as a list of directions. */
		const way = (x, y) => page.evaluate((X, Y, D) => {
			const W = window.__ow, w = W.world, p = W.player, L = w.current.layout, I = W.items, taken = new Set([...W.npcs.list, ...W.trainers.list, ...I.balls, ...I.trees, ...I.fieldObjs].filter(n => !n.hidden).map(n => `${n.tx},${n.ty}`));
			const from = new Map([[`${p.tx},${p.ty}`, null]]), q = [[p.tx, p.ty]];
			while (q.length) {
				const [a, b] = q.shift();
				if (a === X && b === Y) { const out = []; let k = `${a},${b}`; while (from.get(k)) { out.unshift(from.get(k)[1]); k = from.get(k)[0]; } return out; }
				for (const [d, [dx, dy]] of Object.entries(D)) {
					const nx = a + dx, ny = b + dy, k = `${nx},${ny}`;
					if (from.has(k) || nx < 0 || ny < 0 || nx >= L.width || ny >= L.height || taken.has(k) || !w.isPassable(nx, ny)) continue;
					if (w.warpAt(nx, ny) && !(nx === X && ny === Y)) continue;
					from.set(k, [`${a},${b}`, d]); q.push([nx, ny]);
				}
			}
			return null;
		}, x, y, DIRS);
		/** Walks there; whatever stops the player on the way is played through and handed back. */
		const go = async (x, y, o = {}) => {
			const all = { said: '', fights: [] }, start = (await at()).map;
			for (let n = 0; n < 160; n++) {
				const p = await at();
				if (p.map !== start || (p.x === x && p.y === y)) break;
				const w = await way(x, y);
				if (!w) { all.noWay = true; break; }
				await step(w[0]);
				const busy = await page.evaluate(() => { const W = window.__ow; const G = W.gateReport(); return G.menuBlocking || G.trainersEngaging || !G.tickMoveGate; });
				if (busy || (w.length === 1 && !o.stop)) { const s = await settle(o); all.said += s.said; all.fights.push(...s.fights); if (s.stuck) { all.stuck = true; break; } if (o.stop) break; }
			}
			return all;
		};
		/** Turns that way (into something solid) and presses A. */
		const use = async (dir, o) => { await page.evaluate(d => { const p = window.__ow.player; p.facing = d; }, dir); await press('z'); await sleep(250); return settle(o); };
		const person = id => page.evaluate(s => { const W = window.__ow, n = Array.isArray(s) ? [...W.items.balls, ...W.items.trees, ...W.items.fieldObjs].find(n => !n.hidden && n.tx === s[0] && n.ty === s[1]) : [...W.npcs.list, ...W.trainers.list].find(n => !n.hidden && String(n.ev?.local_id || '').endsWith('_' + s)); return n ? { x: n.tx, y: n.ty } : null; }, id);
		/** Goes to the side of somebody (by name) or of a thing (by its cell) and talks. */
		const talk = async (id, o) => {
			const n = await person(id);
			if (!n) return { said: `(nobody: ${id})`, fights: [] };
			for (const [dir, [dx, dy]] of Object.entries(DIRS)) {
				const w = await way(n.x - dx, n.y - dy);
				if (!w) continue;
				const g = await go(n.x - dx, n.y - dy), m = await person(id);
				if (!m) return g;
				const p = await at(), face = Object.entries(DIRS).find(([, [ax, ay]]) => p.x + ax === m.x && p.y + ay === m.y);
				if (!face) return talk(id, o);   // they moved
				return use(face[0], o);
			}
			return { said: `(no way to ${id})`, fights: [] };
		};
		const arrive = async map => { for (let i = 0; i < 60; i++) { if ((await at()).map === map) { await sleep(700); return true; } await sleep(100); } return false; };
		/** Through a door (or off the map's edge) and out on the other side. */
		const through = async (x, y, dir, map) => { const g = await go(x, y); if ((await at()).map !== map) await step(dir); const ok = await arrive(map); const s = await settle(); return { ok, said: g.said + s.said, fights: s.fights, at: await at() }; };
		const is = (r, x, y) => r.ok && r.at.x === x && r.at.y === y;

		await steps({ page, boot, URL_, at, shot, flag, count, bag, gained, settle, step, go, way, press, use, person, talk, through, is, fought, arrive });
		A([...overlaid].some(f => /SampleRoute2_map/.test(f)) && overlaid.has('/overworld/data/map_index.json'), 'the game read the kit\'s files, not copies in its own data');
		A(!errors.length, 'no page error the whole way', errors.slice(0, 5));
	} finally { await browser.close(); server.close(); }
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
