// tile_motion_test.mjs — the ground that moves (overworld/tile_motion.js): water, flowers and waterfalls of KANTO, HOENN and
// SINNOH, and all that moves in JOHTO, JohKanto and UNOVA, change with the clock as in their games, in step with their neighbours and the border, and nothing else ever does.
//   OLD=1 serves the overworld's code as it is on origin/main, OFF=<hook> ours with one hook taken out (see HOOKS): it must then fail
//   node overworld/tests/tile_motion_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const PORT = 9931, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OLD = process.env.OLD === '1' ? 'origin/main' : process.env.OLD, OFF = process.env.OFF;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(60); } return false; }

// each hook of the engine, and what the source is without it
const HOOKS = {
	loop: ['ow_loop.js', /world\.moveTiles\([^;]*\);/],
	files: ['engine.js', /addMotion\(ts, layout\);/],
	edit: ['engine.js', /cellRedrawn\(cur\.canvases, [^;]*\);/g],
	border: ['engine.js', /if \(b && m && \(x0 < 0/],
	neighbours: ['engine.js', /for \(const c of this\.connections\) n \+= move\([^;]*\);/],
	calm: ['engine.js', / \|\| standStill\(\)/],
	rocking: ['ow_menustate.js', / \|\| world\.tileMoves\(tx, ty\)/],
	lent: ['engine.js', /if \(sheets\.\w+ !== [^\n]*/g],
	follow: ['ow_follow.js', /world\.moveTiles\([^;]*\);/],
	sky: ['tile_motion.js', / && !leaves\(m\.g, attr\)/],
	quarters: ['tile_motion.js', /if \(m\.g\.places\)[^;]*;/],
};
const without = (file, text) => { const h = HOOKS[OFF]; if (!h || h[0] !== file) return text; const t = text.replace(h[1], OFF === 'border' ? 'if (false && (x0 < 0' : ''); if (t === text) throw new Error('no such hook in ' + file); return t; };

// ---------- the clock and the files ----------
{
	const M = await import(pathToFileURL(path.join(ROOT, 'overworld/tile_motion.js')));
	const g = { ms: 100, phase: 30, order: [0, 1, 0, 2] };
	A([30, 129, 130, 230, 330, 429, 430].map(t => M.frameAt(g, t)).join() === '0,0,1,0,2,2,0' && M.frameAt(g, 0) === 2, 'a group shows its pictures in order, from its phase on, round and round');
	A([...M.unpack(Buffer.from([0x1f, 0xa0]).toString('base64'))].join() === '1,15,10,0', "two pixels a byte, the left one in the high half");
	M.tileClock.at = 77; A(M.tileClock.now() === 77, 'a test can set the clock by hand'); M.tileClock.at = null;

	const file = { v: 1, groups: [{ name: 'x', at: 0, n: 1, ms: 100, phase: 0, order: [0, 1], frames: ['', ''] }], pals: Array.from({ length: 16 }, () => Array(16).fill('#000000')) };
	const ts = { primaryTileCount: 512, primary: { tilesPerBand: 512 }, secondary: { tilesPerBand: 512 } }, engine = { palettes: async () => null };
	let down = true; const asked = [];
	const read = async f => { asked.push(f); if (f === 'anim_index.json') return ['a']; if (down) throw new Error('offline'); return file; };
	const none = await M.motionOf('k', ts, ['a', 'b'], read, engine); down = false;
	const later = await M.motionOf('k', ts, ['a', 'b'], read, engine);
	A(none === null && later?.movers.length === 1, 'a file that will not download leaves the ground still, and is asked for again at the next map');
	A(!asked.includes('b_anim.json'), 'a set that is not in anim_index.json is never asked for');
	A(await M.motionOf('j', ts, ['b', null], read, engine) === null, 'a pair with nothing that moves has no motion at all');

	// a list that cannot be had is not asked for map after map, but is a minute later; a sheet whose blocks did not come is not kept
	const L = await import(pathToFileURL(path.join(ROOT, 'overworld/tile_motion.js')) + '?again'), real = performance.now; let now = 1000, lists = 0, gone = true;
	performance.now = () => now;
	try {
		const lister = async f => { if (f !== 'anim_index.json') return file; lists++; if (gone) throw new Error('404'); return ['a']; }, whole = () => ({ primaryTileCount: 512, primary: { tilesPerBand: 512, metatiles: [] }, secondary: { tilesPerBand: 512, metatiles: [] } });
		for (const k of ['p', 'q', 'p', 'r']) await L.motionOf(k, whole(), ['a', 'b'], lister, engine);
		A(lists === 1, 'an anim_index.json that is not there is asked for once, not at every map', lists);
		gone = false; now += 61000;
		const kept = await L.motionOf('p', whole(), ['a', 'b'], lister, engine);
		A(lists === 2 && kept?.movers.length === 1 && await L.motionOf('p', whole(), ['a', 'b'], lister, engine) === kept, '...and once more a minute later', lists);
		const half = whole(); half.primary.metatiles = null; const first = await L.motionOf('s', half, ['a', 'b'], lister, engine), next = whole();
		A(first.ts === half && (await L.motionOf('s', next, ['a', 'b'], lister, engine)).ts === next, 'a pair whose blocks did not come is looked at anew at the next map');

		// new looks: as many in a frame as there is time for, and one always
		const pen = { clearRect() { }, drawImage() { }, fillRect() { }, createPattern: () => 1 }; globalThis.document = { createElement: () => ({ getContext: () => pen }) };
		let cost = 0; const made = (t, n) => { const m = new L.TileMotion(whole(), [{ anim: file, pal: null }, null], { drawBlock() { now += cost; } }); now = t; m.tick(t, false); let k = 0; for (let id = 0; id < n; id++) if (m.slotOf({ id }, 0) >= 0) k++; return k; };
		A(made(5000, 60) === 60, 'sixty new blocks are all drawn in the frame they come into sight, when there is time', made(5100, 60));
		cost = 2; A(made(6000, 60) <= 3, 'on a slow phone they are spread over the frames', made(6100, 60));
		cost = 50; A(made(7000, 60) === 1, 'but one is made in each, however slow', made(7100, 60));
	} finally { performance.now = real; delete globalThis.document; }

	// the files themselves, as they are served
	const T = path.join(ROOT, 'overworld/data/tilesets'), J = f => JSON.parse(fs.readFileSync(path.join(T, f), 'utf8'));
	const have = J('anim_index.json'), bad = [];
	for (const s of have) {
		const d = J(s + '_anim.json'), png = fs.readFileSync(path.join(T, s + '_tiles.png')), w = png.readUInt32BE(16), h = png.readUInt32BE(20);
		if (!d.pals && !fs.existsSync(path.join(T, s + '_pal.json'))) bad.push(s + ': no palettes');
		if (h % 128 || !w) bad.push(s + ': its sheet');
		const taken = new Set();
		for (const g of d.groups) {
			if (g.frames.some(f => Buffer.from(f, 'base64').length !== g.n * 32) || g.order.some(o => g.places ? g.places.some(p => !g.frames[p[o]]) : !g.frames[o]) || !(g.ms > 0)) bad.push(`${s} ${g.name}`);
			for (let t = g.at; t < g.at + g.n; t++) { if (taken.has(t)) bad.push(`${s} ${g.name}: tile ${t} moves twice`); taken.add(t); }
		}
		for (const r of d.recolour || []) if (r.frames.some(f => f.length !== 16) || r.order.some(o => !r.frames[o])) bad.push(`${s} palette ${r.pal}`);
	}
	A(have.length >= 42 && !bad.length, `every file in anim_index.json can be played (${have.length})`, bad);
	const want = ['general', 'celadon_city', 'condominiums', 'mt_ember', 'vermilion_gym', 'celadon_gym', 'emerald_general', 'emerald_building', 'emerald_rustboro', 'emerald_cave', 'emerald_battle_dome', 'sinnoh_general', 'sinnoh_eterna_gym', 'sinnoh_cave'];
	A(want.every(s => have.includes(s)), "KANTO's, HOENN's and SINNOH's sets have theirs", want.filter(s => !have.includes(s)));
}

// ---------- in the game ----------
const puppeteer = (await import('puppeteer-core')).default;
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const STATE = { username: 'smoke', friendCode: 'SMOKEE', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const PARTY = [{ speciesId: 'pidgey', name: 'PIDGEY', level: 30, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 90, atk: 60, def: 60, spa: 60, spd: 60, spe: 60 }, maxHP: 90, curHP: 90, exp: 27000, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's608.png', num: 19 }];
const before = f => { try { return execFileSync('git', ['show', OLD + ':' + f], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
let lost = '';   // files the server has none of
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let body = ''; for await (const c of req) body += c;
		const friend = /"world-state"/.test(body) && { ok: true, online: true, seq: 1, watchers: 1, snapshot: { map: 'Route126', x: 10, y: 20, f: 'down', scene: null } };
		res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(friend || { ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return;
	}
	if (lost && u.includes(lost)) { res.writeHead(404); res.end('nf'); return; }
	const type = { 'content-type': MIME[path.extname(u)] || 'application/octet-stream' };
	if (OLD && /^\/overworld\/\w+\.js$/.test(u)) { const was = before(u.slice(1)); res.writeHead(was ? 200 : 404, type); res.end(was || 'nf'); return; }
	fs.readFile(path.join(ROOT, u === '/' ? '/index.html' : u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, type); res.end(OFF && /^\/overworld\/\w+\.js$/.test(u) ? without(path.basename(u), d.toString('utf8')) : d); });
});
await new Promise(r => server.listen(PORT, r));
let browser;

/** In the page: a World of the test's own beside the game's, and what is on its canvases. */
async function tools() {
	const ow = window.__ow, E = await import('/overworld/engine.js'), clock = ow.tileClock || { at: null };
	const w = new E.World(); w.index = ow.world.index;
	const T = window.T = { ow, E, w, clock };
	const until = async (f, ms = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await new Promise(r => setTimeout(r, 30)); } return false; };
	T.load = async name => { await w.load(name); await until(() => [w.current, ...w.connections].every(b => b.ts.motion), 6000); return !!w.current.ts.motion; };
	T.motion = () => w.current.ts.motion;
	T.idAt = (b, x, y) => b.layout.map[y][x] & 0x3FF;
	const read = (cv, x, y, n = 16) => cv.getContext('2d').getImageData(x * 16, y * 16, n, n).data;
	T.cell = (cvs, x, y) => read(cvs.bottom, x, y).join() + '|' + read(cvs.top, x, y).join();
	T.layer = (cvs, l, x, y) => read(cvs[l], x, y).join();
	/** the block as the still sheet draws it */
	T.sheet = (ts, id) => { const c = () => Object.assign(document.createElement('canvas'), { width: 16, height: 16 }), a = c(), b = c(); E.drawMetatileTo(a.getContext('2d'), b.getContext('2d'), ts, id, 0, 0); return T.cell({ bottom: a, top: b }, 0, 0); };
	/** the camera that has a square in its middle; and everything brought up to a time */
	T.look = (x, y) => { const [vw, vh] = ow.viewSize(); T.cam = [x * 16 - (vw >> 1), y * 16 - (vh >> 1)]; };
	T.at = (t, still) => { clock.at = t; return w.moveTiles?.(...T.cam, still); };
	/** every square of the map by what it is: its block, that block's groups */
	T.find = want => {
		const b = w.current, m = T.motion(); if (!m) return null;
		for (let y = 0; y < b.layout.height; y++) for (let x = 0; x < b.layout.width; x++) {
			const id = T.idAt(b, x, y), k = m.block(id); if (!k) continue;
			const beh = w.behaviorAt(x, y), names = k.movers.map(v => v.g.name).join();
			const lent = m.ts.secondary.metatiles[id - m.ts.primaryTileCount]?.some(e => (e & 0x3FF) >= m.ts.primaryTileCount && (e >> 12) < 6);
			const kind = /Pond/.test(names) ? 'pond' : /Lava/.test(names) ? 'pool of lava' : /Current/.test(names) && lent ? 'current (in colours its set borrows)' : beh === 0x13 ? 'waterfall' : w.isSurfable(x, y) ? 'water' : /Flower/.test(names) ? 'flower' : '';
			if (kind === want) return { x, y, id, names };
		}
		return null;
	};
	/** a full round of a block in ms: the least time after which all its groups are where they were */
	T.round = id => { const gcd = (a, b) => b ? gcd(b, a % b) : a; return T.motion().block(id).movers.map(m => Math.round(m.g.ms * m.g.order.length * 59.73 / 1000)).reduce((a, b) => a * b / gcd(a, b)) * 1000 / 59.73; };

	// what a block should look like at a time, from the files alone: no code of the engine's
	const J = async f => (await fetch('/overworld/data/tilesets/' + f)).json().catch(() => null);
	T.files = async stems => Promise.all(stems.map(async s => ({ pal: await J(s + '_pal.json'), anim: await J(s + '_anim.json') })));
	T.paint = (files, lent, count, id, t) => {
		const ts = w.current.ts, si = id < count ? 0 : 1, set = si ? ts.secondary : ts.primary, tiles = set.metatiles[id - si * count], covered = (set.attributes[id - si * count] >>> 29 & 3) === 1;
		const out = [new Uint8ClampedArray(1024), new Uint8ClampedArray(1024)];
		const nib = (text, i) => { const c = text.charCodeAt(i >> 1); return i & 1 ? c & 15 : c >> 4; };
		tiles.forEach((e, i) => {
			if (!e) return;
			const index = e & 0x3FF, s = index < count ? 0 : 1, tile = index - s * count, pal = e >> 12 & 15, f = files[s];
			const borrowed = s ? pal < lent : pal >= lent && pal < 13, cols = (borrowed ? files[1 - s] : f).pal.pals[pal];
			const g = (f.anim?.groups || []).find(g => tile >= g.at && tile < g.at + g.n), per = f.pal.w / 8;
			const step = g && g.order[((Math.floor((t - g.phase) / g.ms) % g.order.length) + g.order.length) % g.order.length], text = atob(g ? g.frames[g.places ? g.places[i & 3][step] : step] : f.pal.idx);
			for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
				const sx = e & 0x400 ? 7 - x : x, sy = e & 0x800 ? 7 - y : y;
				const v = nib(text, g ? (tile - g.at) * 64 + sy * 8 + sx : ((tile / per | 0) * 8 + sy) * f.pal.w + tile % per * 8 + sx); if (!v) continue;
				const o = (((i >> 1 & 1) * 8 + y) * 16 + (i & 1) * 8 + x) * 4, d = out[i < 4 || covered ? 0 : 1];
				for (let k = 0; k < 3; k++) d[o + k] = parseInt(cols[v].slice(1 + k * 2, 3 + k * 2), 16);
				d[o + 3] = 255;
			}
		});
		return out[0].join() + '|' + out[1].join();
	};
}

const REGIONS = [
	{ region: 'KANTO', lent: 7, want: { water: 'CeruleanCity', flower: 'CeruleanCity', waterfall: 'TwoIsland_CapeBrink', pond: 'CeladonCity' } },
	{ region: 'HOENN', lent: 6, want: { water: 'Route114', flower: 'Route114', waterfall: 'Route114', 'pool of lava': 'FieryPath', 'current (in colours its set borrows)': 'Route132', pond: 'Route120' } },
	{ region: 'SINNOH', lent: 6, want: { water: 'SinnohRoute208', flower: 'SinnohPokmonLeague', waterfall: 'SinnohRoute208', pond: 'SinnohLakeVerity_LowWater' } },
];
const mangle = n => n.replace('gTileset_', '').replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2').replace(/([A-Za-z])(\d+)/g, '$1_$2').toLowerCase();

try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
	const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
	await page.setViewport({ width: 960, height: 640 });
	await page.evaluateOnNewDocument((st, party) => {
		localStorage.setItem('magepunk_mp_token_v1', 'smoke-token'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_party_v1', JSON.stringify(party)); localStorage.setItem('magepunk_region', 'KANTO');
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true }, vars: {} }));
	}, STATE, PARTY);
	await page.goto(`http://localhost:${PORT}/overworld/index.html?map=CeruleanCity&x=17&y=9`, { waitUntil: 'domcontentloaded' });
	A(await waitFor(() => page.evaluate(() => !!(window.__ow?.world?.current?.layout && window.__ow.battle?.data && !window.__ow.gateReport().loading)), 60000), 'the game boots');
	await page.evaluate(tools);

	for (const R of REGIONS) for (const [kind, map] of Object.entries(R.want)) {
		const r = await page.evaluate(async (map, kind, lent, src) => {
			const mangle = eval(src), { w } = T;
			if (!(await T.load(map))) return { none: 'no motion on ' + map };
			const lay = w.current.layout, at = T.find(kind); if (!at) return { none: 'no such square' };
			const pre = { emerald: 'emerald_', sinnoh: 'sinnoh_' }[lay.game] || '', files = await T.files([lay.primary_tileset, lay.secondary_tileset].map(n => pre + mangle(n)));
			T.look(at.x, at.y);
			const m = T.motion(), cvs = w.current.canvases, count = w.current.ts.primaryTileCount, round = T.round(at.id), t0 = 40000, steps = Math.round(round / 1000 * 59.73 / 2);
			// the whole of both canvases before anything has moved
			const all = cv => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, was = [all(cvs.bottom), all(cvs.top)];
			const looks = new Set(), wrong = []; let changes = 0, last = null, still = 0;
			for (let i = 0; i <= steps; i++) {
				T.at(t0 + i * round / steps + 1); const p = T.cell(cvs, at.x, at.y);
				looks.add(p); if (last !== null && p !== last) changes++; last = p;
				if (i % 5 === 0 && p !== T.paint(files, lent, count, at.id, t0 + i * round / steps + 1)) wrong.push(i);
			}
			T.at(t0 + 1); const first = T.cell(cvs, at.x, at.y); T.at(t0 + 1 + round); const back = first === T.cell(cvs, at.x, at.y);
			// squares that stand still, all over the map; and those out of sight
			T.at(t0 + round * 0.4); const now = [all(cvs.bottom), all(cvs.top)], [cx, cy] = T.cam, [vw, vh] = T.ow.viewSize(); let strayed = 0, stood = 0;
			for (let y = 0; y < lay.height; y++) for (let x = 0; x < lay.width; x++) {
				const seen = x * 16 + 16 > cx && x * 16 < cx + vw && y * 16 + 16 > cy && y * 16 < cy + vh;
				if (seen && m.block(T.idAt(w.current, x, y))) continue;
				stood++;
				for (let l = 0; l < 2; l++) for (let k = 0; k < 256; k++) { const o = ((y * 16 + (k >> 4)) * lay.width * 16 + x * 16 + (k & 15)) * 4; if (was[l][o] !== now[l][o] || was[l][o + 1] !== now[l][o + 1] || was[l][o + 2] !== now[l][o + 2] || was[l][o + 3] !== now[l][o + 3]) { strayed++; l = 2; break; } }
			}
			// when every group of a block shows the picture the still sheet has, the block is the still one, pixel for pixel
			let equal = 0, off = [];
			const same = v => { const f = files[v.side], g = v.g; if (g.places || g.at + g.n > w.current.ts[v.side ? 'secondary' : 'primary'].tilesPerBand) return -1; const per = f.pal.w / 8, raw = atob(f.pal.idx), nib = i => { const c = raw.charCodeAt(i >> 1); return i & 1 ? c & 15 : c >> 4; };
				return g.frames.findIndex(text => { const px = atob(text); for (let i = 0; i < g.n * 64; i++) { const tile = g.at + (i >> 6), c = px.charCodeAt(i >> 1); if ((i & 1 ? c & 15 : c >> 4) !== nib(((tile / per | 0) * 8 + (i >> 3 & 7)) * f.pal.w + tile % per * 8 + (i & 7))) return false; } return true; }); };
			const stillAt = new Map(m.movers.filter(v => v.g.frames[0].length > 20 && typeof v.g.frames[0] === 'string').map(v => [v, same(v)])), done = new Set();
			for (let i = 0; i < 300; i++) {
				T.at(t0 + i * 1000 / 59.73 * 2 + 1);
				for (let y = Math.max(0, Math.ceil(cy / 16)); y < Math.min(lay.height, (cy + vh) / 16 - 1); y++) for (let x = Math.max(0, Math.ceil(cx / 16)); x < Math.min(lay.width, (cx + vw) / 16 - 1); x++) {
					const id = T.idAt(w.current, x, y), b = m.block(id); if (!b || done.has(id) || !b.movers.every(v => stillAt.get(v) >= 0 && m.frames[v.k] === stillAt.get(v))) continue;
					done.add(id); equal++; if (T.cell(cvs, x, y) !== T.sheet(w.current.ts, id)) off.push(id);
				}
			}
			// and stopped: the whole map is as it was drawn
			T.at(t0, true); const end = [all(cvs.bottom), all(cvs.top)], restored = was.every((d, l) => { for (let i = 0; i < d.length; i++) if (d[i] !== end[l][i]) return false; return true; });
			return { at, looks: looks.size, changes, back, wrong, stood, strayed, equal, off, restored, round };
		}, map, kind, R.lent, mangle.toString()).catch(e => ({ none: e.message }));
		const who = `${R.region}, a ${kind} (${map} ${r.at ? r.at.x + ',' + r.at.y : ''})`;
		A(!r.none && r.looks > 2 && r.back, `${who}: ${r.looks} looks in a round of ${Math.round(r.round)} ms, and round again`, r);
		A(!r.none && !r.wrong.length, `${who}: each look is what the files say, tile for tile, in the pair's colours`, r.wrong || r);
		A(!r.none && r.stood > 50 && r.strayed === 0, `${who}: nothing else changed a pixel (${r.stood} squares)`, r);
		A(!r.none && !r.off.length, `${who}: at the still sheet's own picture a block is the still one, pixel for pixel (${r.equal} blocks)`, r);
		A(!r.none && r.restored, `${who}: stopped, the map is as it was drawn`, r);
		R.equal = (R.equal || 0) + (r.equal || 0);
	}
	for (const R of REGIONS) A(R.equal > 0, `${R.region} had blocks to compare at the still picture`, R.equal);

	// ---------- the regions drawn like a Game Boy Color game: no palettes, the sheet's own pixels, their colours in the motion's file ----------
	for (const [region, want] of Object.entries({
		JOHTO: { Water: 'Route41', Whirlpool: 'Route41', Flower: 'NewBarkTown', 'Stream down': 'TohjoFalls', 'Cave water': 'TohjoFalls', Lava: 'BlackthornGym1F', Fountain: 'NationalPark', Pillar: 'SproutTower1F' },
		JOHKANTO: { Water: 'JohKantoRoute19', Flower: 'JohKantoPalletTown' },
		UNOVA: { Water: 'UnovaUndellaTown', 'Water behind': 'UnovaPledgeGrove', Flower: 'UnovaRoute23East', 'Stream right': 'UnovaRoute17', 'Stream down': 'UnovaRoute23East', Fountain: 'UnovaCasteliaCityNorth', Stars: 'UnovaChampionsRoom', Sky: 'UnovaPlaneLeft' },
	})) for (const [kind, map] of Object.entries(want)) {
		const r = await page.evaluate(async (map, kind, src) => {
			const { w } = T; if (!(await T.load(map))) return { none: 'no motion on ' + map };
			const lay = w.current.layout, ts = w.current.ts, m = T.motion(), cvs = w.current.canvases; let at = null, water = 0, stood = 0, strayed = 0;
			for (let y = 0; y < lay.height; y++) for (let x = 0; x < lay.width; x++) { const id = T.idAt(w.current, x, y), k = m.block(id); if (w.isSurfable(x, y) && !k) water++; if (!at && k?.movers.some(v => v.g.name === kind)) at = { x, y, id }; }
			if (!at) return { none: 'no such square' };
			T.look(at.x, at.y);
			const stem = eval(src)(lay.primary_tileset), anim = await (await fetch(`/overworld/data/tilesets/${stem}_anim.json`)).json(), img = new Image(); img.src = `/overworld/data/tilesets/${stem}_tiles.png`; await img.decode();
			const sheet = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d'); sheet.drawImage(img, 0, 0);
			const paint = t => {
				const out = [new Uint8ClampedArray(1024), new Uint8ClampedArray(1024)], covered = (ts.primary.attributes[at.id] >>> 29 & 3) === 1;
				ts.primary.metatiles[at.id].forEach((e, i) => {
					const tile = e & 0x3FF, pal = e >> 12 & 15, g = anim.groups.find(g => tile >= g.at && tile < g.at + g.n); if (!e && (i > 3 || !ts.tile0)) return;
					const px = g ? atob(g.frames[g.order[((Math.floor((t - g.phase) / g.ms) % g.order.length) + g.order.length) % g.order.length]]) : sheet.getImageData(tile * 8 % img.width, pal * img.height / 16 + Math.floor(tile * 8 / img.width) * 8, 8, 8).data;
					for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
						const k = (e & 0x800 ? 7 - y : y) * 8 + (e & 0x400 ? 7 - x : x), o = (((i >> 1 & 1) * 8 + y) * 16 + (i & 1) * 8 + x) * 4, d = out[i < 4 || covered ? 0 : 1];
						if (!g) { if (px[k * 4 + 3]) for (let c = 0; c < 4; c++) d[o + c] = px[k * 4 + c]; continue; }
						const c = px.charCodeAt((tile - g.at) * 32 + (k >> 1)), v = k & 1 ? c & 15 : c >> 4; if (!v) continue;
						for (let c = 0; c < 3; c++) d[o + c] = parseInt(anim.pals[pal][v].slice(1 + c * 2, 3 + c * 2), 16);
						d[o + 3] = 255;
					}
				});
				return out[0].join() + '|' + out[1].join();
			};
			const all = cv => cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, was = [all(cvs.bottom), all(cvs.top)], round = T.round(at.id), looks = new Set(), wrong = [];
			for (let i = 0; i < 40; i++) { const t = 40000 + i * round / 40 + 1; T.at(t); const p = T.cell(cvs, at.x, at.y); looks.add(p); if (p !== paint(t)) wrong.push(i); }
			T.at(40001); const first = T.cell(cvs, at.x, at.y); T.at(40001 + round); const back = first === T.cell(cvs, at.x, at.y);
			T.at(40000 + round * 0.4); const now = [all(cvs.bottom), all(cvs.top)];
			for (let y = 0; y < lay.height; y++) for (let x = 0; x < lay.width; x++) { if (m.block(T.idAt(w.current, x, y))) continue; stood++; if ([0, 1].some(l => { for (let k = 0; k < 1024; k++) { const o = ((y * 16 + (k >> 6)) * lay.width * 16 + x * 16) * 4 + (k & 63); if (was[l][o] !== now[l][o]) return true; } return false; })) strayed++; }
			T.at(40000, true); const end = [all(cvs.bottom), all(cvs.top)], restored = was.every((d, l) => d.every((v, i) => v === end[l][i]));
			return { at, looks: looks.size, back, wrong, water, stood, strayed, restored, round };
		}, map, kind, mangle.toString()).catch(e => ({ none: e.message }));
		A(r.looks > 1 && r.back && !r.wrong.length && r.stood && !r.strayed && r.restored && !r.water, `${region}, ${kind} (${map} ${r.at ? r.at.x + ',' + r.at.y : ''}): ${r.looks} looks in a round of ${Math.round(r.round)} ms, each as the files say; no other square changes, and stopped it is as drawn`, r);
	}

	// ---------- a pond's one blue tile: another picture in each quarter of a block; and where the tile is the sky, none ----------
	const blue = await page.evaluate(async () => {
		const { w } = T, out = { sky: [], still: [] };
		for (const [map, tile] of [['NavelRock_Top', 286], ['SkyPillar_Top', 286], ['Hoenn2_SkyPillar_Top', 286], ['NavelRock_Summit', 343]]) {
			await T.load(map); const lay = w.current.layout, ts = w.current.ts; let sky = 0, moves = 0;
			for (let y = 0; y < lay.height; y++) for (let x = 0; x < lay.width; x++) { const id = T.idAt(w.current, x, y), n = ts.primaryMetatileCount, s = id < n ? ts.primary : ts.secondary; if (!s.metatiles[id % n]?.some(e => (e & 0x3FF) === tile)) continue; sky++; if (T.motion()?.block(id)) moves++; }
			out.sky.push([map, sky, moves]);
		}
		// every square of a lake or pond you can surf on, but those in a bridge's shadow or on the bottom of the sea
		for (const map of ['SinnohLakeVerity', 'SinnohLakeVerity_LowWater', 'SinnohLakeAcuity', 'SinnohRoute212_South', 'Route17', 'CeladonCity', 'FuchsiaCity', 'Route6', 'SinnohPastoriaCity']) {
			if (!w.index[map] && !(await fetch(`/overworld/data/maps/${map}_map.json`)).ok) { out.still.push([map, 'no such map']); continue; }
			await T.load(map); const lay = w.current.layout; let n = 0; for (let y = 0; y < lay.height; y++) for (let x = 0; x < lay.width; x++) if (w.isSurfable(x, y) && !w.tileMoves(x, y)) n++;
			if (n) out.still.push([map, n]);
		}
		await T.load('CeladonCity'); const lay = w.current.layout, at = {}; for (let y = 0; y < lay.height; y++) for (let x = 0; x < lay.width; x++) if (w.current.ts.primary.metatiles[T.idAt(w.current, x, y)]?.filter(e => (e & 0xFFF) === 343).length === 4) Object.assign(at, { x, y });
		T.look(at.x, at.y); T.at(40000);
		const q = [0, 1, 2, 3].map(k => { const d = w.current.canvases.bottom.getContext('2d').getImageData(at.x * 16 + k % 2 * 8, at.y * 16 + (k >> 1) * 8, 8, 8).data; return d.join(); });
		out.quarters = new Set(q).size; return out;
	}).catch(e => ({ none: e.message, sky: [], still: [] }));
	A(blue.sky.length === 4 && blue.sky.every(([, n, moves]) => n > 80 && !moves), 'the sky round NAVEL ROCK and the SKY PILLAR is the same blue tile and stands still', blue);
	A(blue.sky.length && !blue.still.length, 'no square of a lake or pond stands still (SINNOH, KANTO)', blue);
	A(blue.quarters === 4, 'and the four quarters of a pond block show four pictures', blue);

	// ---------- the seam and the border ----------
	const seam = await page.evaluate(async () => {
		const { w } = T, out = {};
		await T.load('Route129');
		const lay = w.current.layout;
		for (const c of w.connections) {
			if (c.dir !== 'right' && c.dir !== 'left') continue;
			const mx = c.dir === 'right' ? lay.width - 1 : 0, nx = c.dir === 'right' ? 0 : c.layout.width - 1;
			for (let y = 0; y < lay.height && !out.at; y++) { const ny = y - c.offset; if (ny < 0 || ny >= c.layout.height) continue; const id = T.idAt(w.current, mx, y); if (id === T.idAt(c, nx, ny) && T.motion()?.block(id)) out.at = { c, mx, nx, y, ny }; }
			if (out.at) break;
		}
		if (!out.at) return { none: 'no sea over the seam' };
		const { c, mx, nx, y, ny } = out.at; T.look(mx, y);
		const looks = new Set(), n = 24; let apart = 0;
		for (let i = 0; i < n; i++) { T.at(5000 + i * 134); const a = T.cell(w.current.canvases, mx, y), b = T.cell(c.canvases, nx, ny); looks.add(b); if (a !== b) apart++; }
		// the border: the same sea by the map's edge
		const bc = w.current.borderCv; let bx = -1, by = 0; lay.border.forEach((r, j) => r.forEach((v, i) => { if (bx < 0 && T.motion().block(v & 0x3FF)) { bx = i; by = j; } }));
		if (bx < 0) return { none: 'a border that stands still' };
		const id = lay.border[by][bx] & 0x3FF, b = new Set(); let bApart = 0, seen = null;
		const [vw, vh] = T.ow.viewSize(), rx = (vw >> 5) - 2, ry = (vh >> 5) - 2;
		for (let yy = 0; yy < lay.height && !seen; yy++) for (let x = 0; x < lay.width; x++) if ((yy < ry || yy >= lay.height - ry || x < rx || x >= lay.width - rx) && T.idAt(w.current, x, yy) === id) { seen = [x, yy]; break; }
		if (seen) T.look(...seen);
		for (let i = 0; i < n; i++) { T.at(9000 + i * 134); const p = T.cell(bc, bx, by); b.add(p); if (seen && p !== T.cell(w.current.canvases, ...seen)) bApart++; }
		return { looks: looks.size, apart, border: b.size, bApart, seen, to: c.name };
	}).catch(e => ({ none: e.message }));
	A(seam.looks > 2 && seam.apart === 0, `the neighbour's sea over the seam moves, in step with ours (Route129 and ${seam.to})`, seam);
	A(seam.border > 2 && seam.seen && seam.bApart === 0, "the border's sea moves too, in step with the map's", seam);

	// ---------- a bridge ----------
	const bridge = await page.evaluate(async () => {
		const { w } = T;
		for (const map of ['Route110', 'Route119', 'Route24', 'Route12', 'PacifidlogTown', 'SinnohPokmonLeague']) {
			if (!(await T.load(map))) continue;
			const lay = w.current.layout, m = T.motion();
			for (let y = 0; y < lay.height; y++) for (let x = 0; x < lay.width; x++) {
				const b = m.block(T.idAt(w.current, x, y)); if (!b || b.top || !b.bottom || !/[1-9]/.test(T.layer(w.current.canvases, 'top', x, y))) continue;
				T.look(x, y); const top = new Set(), under = new Set();
				for (let i = 0; i < 16; i++) { T.at(3000 + i * 134); top.add(T.layer(w.current.canvases, 'top', x, y)); under.add(T.layer(w.current.canvases, 'bottom', x, y)); }
				return { map, x, y, top: top.size, under: under.size };
			}
		}
		return { none: 'no bridge' };
	}).catch(e => ({ none: e.message }));
	A(bridge.top === 1 && bridge.under > 1, `what stands over the water stands (${bridge.map} ${bridge.x},${bridge.y})`, bridge);

	// ---------- a block changed under our feet, another layout, a map come back to ----------
	const edit = await page.evaluate(async () => {
		const { w } = T, out = {};
		await T.load('Route114'); const cur = w.current, lay = cur.layout, water = T.find('water'), m = T.motion();
		// an unmoving square in sight of the water
		let land = null; for (let d = 1; d < 9 && !land; d++) for (const [x, y] of [[water.x + d, water.y], [water.x - d, water.y], [water.x, water.y + d], [water.x, water.y - d]]) if (lay.map[y]?.[x] != null && !m.block(T.idAt(cur, x, y)) && Math.abs(y - water.y) < 5 && Math.abs(x - water.x) < 7) { land = { x, y, v: lay.map[y][x] }; break; }
		if (!land) return { none: 'no land by the water' };
		T.look(water.x, water.y); const cell = p => T.cell(cur.canvases, p.x, p.y), was = cell(land);
		T.at(7000); w.setMetatile(land.x, land.y, water.id, null); T.at(7000); out.onto = cell(land) === cell(water);
		T.at(7400); out.moves = cell(land) === cell(water);
		w.setMetatile(land.x, land.y, water.id, null); T.at(7400); out.again = cell(land) === cell(water);
		T.at(7800); w.setMetatile(land.x, land.y, land.v & 0x3FF, null); T.at(7800); T.at(8300); out.off = cell(land) === was;
		w.setGridValue(land.x, land.y, water.id); T.at(8300); T.at(8900); out.editor = cell(land) === cell(water);
		w.setGridValue(land.x, land.y, land.v); T.at(9300); out.editorOff = cell(land) === was;
		out.exact = (T.at(9300, true), cell(water) === T.sheet(cur.ts, water.id));
		// back after another map: brought up to the clock as if never left
		T.at(9700); await T.load('CeruleanCity'); await T.load('Route114'); T.look(water.x, water.y); T.at(12345); const p = T.cell(w.current.canvases, water.x, water.y);
		w.setMetatile(land.x, land.y, water.id, null); T.at(12345); out.back = p === T.cell(w.current.canvases, land.x, land.y); w.setMetatile(land.x, land.y, land.v & 0x3FF, null);
		// the decomp's setmaplayoutindex
		await T.load('SeafoamIslands_B3F'); const old = w.current; await w.setLayout('LAYOUT_SEAFOAM_ISLANDS_B3F_CURRENT_STOPPED');
		const f = T.find('waterfall'); T.look(f.x, f.y); const looks = new Set(); for (let i = 0; i < 16; i++) { T.at(2000 + i * 134); looks.add(T.cell(w.current.canvases, f.x, f.y)); }
		out.layout = w.current !== old && looks.size > 2 && T.cell(old.canvases, f.x, f.y) === T.sheet(old.ts, T.idAt(old, f.x, f.y));
		return out;
	}).catch(e => ({ none: e.message }));
	A(edit.onto && edit.moves, 'a block that a script turns into water moves like the rest of it', edit);
	A(edit.again, 'drawn anew in the middle of a step, it is at that step', edit);
	A(edit.off, 'turned back into land it stands still', edit);
	A(edit.editor && edit.editorOff, "the map editor's own write does the same", edit);
	A(edit.exact, 'and in the editor everything is as the sheets have it', edit);
	A(edit.back, 'a map you come back to is at the clock', edit);
	A(edit.layout, "another layout of the map moves, and the one it stands in for is left alone (Seafoam's stopped currents)", edit);

	// ---------- a dome's lights ----------
	const dome = await page.evaluate(async () => {
		const { w } = T; if (!(await T.load('BattleFrontier_BattleDomeBattleRoom'))) return { none: 'no motion' };
		const m = T.motion(), lay = w.current.layout, k = m.movers.find(v => v.g.pal != null); if (!k) return { none: 'no palette moves' };
		for (let y = 0; y < lay.height; y++) for (let x = 0; x < lay.width; x++) {
			const id = T.idAt(w.current, x, y); if (!m.block(id)?.movers.includes(k)) continue;
			T.look(x, y); const looks = new Set(); let still = false;
			for (let i = 0; i < 4; i++) { T.at((i + 0.5) * k.g.ms); const p = T.cell(w.current.canvases, x, y); looks.add(p); if (i === 0) still = p === T.sheet(w.current.ts, id); }
			if (looks.size > 1) return { looks: looks.size, still, x, y };
		}
		return { none: 'no square lit' };
	}).catch(e => ({ none: e.message }));
	A(dome.looks === 4 && dome.still, "the BATTLE DOME's floor lights run through their four colours, the first of them the sheet's own", dome);

	// ---------- sets without, and downloads that fail ----------
	const filled = () => page.evaluate(() => { const { w } = T, d = w.current.canvases.bottom.getContext('2d').getImageData(0, 0, w.current.canvases.bottom.width, w.current.canvases.bottom.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n / (d.length / 4); });
	const none = await page.evaluate(async () => { const { w } = T; await w.load('PalletTown_PlayersHouse_1F'); await new Promise(r => setTimeout(r, 500)); T.look(5, 5); return { motion: !!T.motion(), n: T.at(1000) + T.at(2000), incomplete: !!w.current.ts.incomplete, tile: w.tileMoves(5, 5) }; }).catch(e => ({ none: e.message }));
	A(none.motion === false && none.n === 0 && none.tile === false && await filled() > 0.3, 'a map whose sets have nothing that moves costs nothing and draws', none);
	lost = 'sinnoh_building_anim.json';
	const down = await page.evaluate(async () => { const { w } = T; await w.load('SinnohTwinleafTown_House2'); await new Promise(r => setTimeout(r, 700)); T.look(5, 5); return { motion: !!T.motion(), n: T.at(1000) + T.at(2000), incomplete: !!w.current.ts.incomplete }; }).catch(e => ({ none: e.message }));
	A(down.motion === false && down.n === 0 && !down.incomplete && await filled() > 0.3, 'a file that will not come leaves the map drawn and still', down);
	lost = '';
	A(await page.evaluate(async () => { const { w } = T; await w.load('SinnohTwinleafTown_MainHouse_1F'); const t0 = Date.now(); while (!T.motion() && Date.now() - t0 < 5000) await new Promise(r => setTimeout(r, 30)); return !!T.motion(); }).catch(() => false), 'and it is asked for again at the next map');

	// ---------- the game itself ----------
	const game = () => page.evaluate(async () => {
		const ow = window.__ow, cur = ow.world.current, next = async t => { T.clock.at = t; for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r)); };
		const [cx, cy] = ow.cameraPos(), [vw, vh] = ow.viewSize(), out = { at: [] };
		let p = null; for (let y = Math.ceil(cy / 16); y < (cy + vh) / 16 - 1 && !p; y++) for (let x = Math.ceil(cx / 16); x < (cx + vw) / 16 - 1; x++) if (cur.layout.map[y]?.[x] != null && ow.world.isSurfable(x, y)) { p = [x, y]; break; }
		if (!p) return { none: 'no water in sight' };
		const looks = new Set(); for (let i = 0; i < 6; i++) { await next(20000 + i * 268 + 40); looks.add(T.cell(cur.canvases, ...p)); }
		out.looks = looks.size; out.still = T.cell(cur.canvases, ...p) === T.sheet(cur.ts, T.idAt(cur, ...p));
		return out;
	}).catch(e => ({ none: e.message }));
	await page.evaluate(() => window.__ow.moveToMap('CeruleanCity', 17, 6)); await waitFor(() => page.evaluate(() => !!window.__ow.world.current.ts.motion && !window.__ow.gateReport().loading), 8000);
	const run = await game(); A(run.looks > 2, 'in the game itself the water moves with the clock', run);
	if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); for (const t of [20040, 20310, 20580]) { await page.evaluate(async t => { T.clock.at = t; for (let i = 0; i < 3; i++) await new Promise(r => requestAnimationFrame(r)); }, t); await page.screenshot({ path: path.join(SHOTS, `cerulean_${t}.png`) }); } }
	await page.evaluate(() => { window.__ow.editView.on = true; });
	const ed = await game(); A(ed.looks === 1 && ed.still, 'not while the map editor is open', ed);
	await page.evaluate(() => { window.__ow.editView.on = false; });
	await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
	const calm = await game(); A(calm.looks === 1 && calm.still, 'nor for a player who asked for less motion: it stands as the sheet has it', calm);
	/** does the one-pixel rocking (drawWaterAnim) touch this square? */
	const rocks = () => page.evaluate(() => {
		const ow = window.__ow, w = ow.world, c = Object.assign(document.createElement('canvas'), { width: 48, height: 48 }), g = c.getContext('2d'), lay = w.current.layout, out = {};
		for (let y = 1; y < lay.height - 1; y++) for (let x = 1; x < lay.width - 1; x++) {
			if (!w.isSurfable(x, y)) continue;
			const kind = w.current.ts.motion?.block(T.idAt(w.current, x, y)) ? 'moving' : 'still'; if (out[kind]) continue;
			g.clearRect(0, 0, 48, 48); ow.drawWaterAnim(g, x * 16 - 16, y * 16 - 16, 1); if (/[1-9]/.test(g.getImageData(16, 16, 16, 16).data.join())) out[kind] = 'rocks'; else out[kind] ||= 'stands';
		}
		return out;
	}).catch(e => ({ none: e.message }));
	A((await rocks()).moving === 'stands', 'and the old rocking of the water stands too');
	await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
	const sea = await rocks(); A(sea.moving === 'stands', 'water with pictures of its own no longer rocks by a pixel', sea);
	await page.evaluate(() => window.__ow.moveToMap('Route120', 25, 25)); await waitFor(() => page.evaluate(() => !!window.__ow.world.current.ts.motion && !window.__ow.gateReport().loading), 8000);
	const shade = await rocks(); A(shade.still === 'rocks' && shade.moving === 'stands', "water whose tiles have none (in the shadow of ROUTE 120's bridge) still does, the pond by it does not", shade);

	// ---------- the one who watches ----------
	const seen = await browser.newPage(); seen.on('pageerror', e => errors.push(e.message));
	await seen.evaluateOnNewDocument(st => { localStorage.setItem('magepunk_mp_token_v1', 'smoke-token'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); }, STATE);
	await seen.goto(`http://localhost:${PORT}/overworld/index.html?follow=ash`, { waitUntil: 'domcontentloaded' });
	await waitFor(() => seen.evaluate(() => !!window.__owFollow?.view?.map && !!window.__owFollow.world.current?.ts?.motion), 40000);
	const watched = await seen.evaluate(async () => {
		const w = window.__owFollow.world, g = w.current.canvases.bottom.getContext('2d'), looks = new Set();
		for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 150)); looks.add(g.getImageData(80, 256, 160, 128).data.reduce((h, v) => (h * 31 + v) | 0, 7)); }
		return { map: w.current.name, looks: looks.size };
	}).catch(e => ({ none: e.message }));
	A(watched.map === 'Route126' && watched.looks > 2, 'the sea moves too for a friend who watches (?follow=)', watched);
	await seen.close();
	A(errors.length === 0, 'no uncaught page errors', errors.slice(0, 3).join(' | '));
} catch (e) {
	A(false, 'harness crashed: ' + e.message);
} finally {
	if (browser) await browser.close().catch(() => { });
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
