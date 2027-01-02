// engine.js — Magepunk web-native overworld engine (Canvas2D, GBA 240x160).
// Faithful port of Magepunk66's Lua Map/Player system:
//   MapLoader.lua   -> tileset name mangling, palette bands, metatile split
//   MapRenderer.lua -> metatile draw (bottom/top/COVERED), borders, connections
//   MapCollision.lua-> grid collision bits, behaviors, ledges
//   Player.lua      -> grid movement @120px/s, 9-frame sprite, walk anim

import { metatileId } from './metatile_labels.js';
import { LOCKED_WARPS } from './locked_warps_data.js';
import { applySinnohMapFix, heightBlocks, sinnohDue } from './sinnoh_mapfix.js';
import { DEAD_WARPS } from './crystal_dead_warps_data.js';
import { forcedMove } from './forced_moves.js';
import { bikeStep } from './bike_ground.js';
import { packReader } from './datapack.js';
import { cellRedrawn, motionOf, moveCells, standStill, tileClock } from './tile_motion.js';
// a script-lockable warp cell's value as its LAYOUT ships it, captured the first
// time the layout object is seen (before any setmetatile reaches it): the bundle
// cache and the shared JSON keep a closed door closed across visits, which the GBA
// never does (it reloads every map from ROM), see World.restoreLockedCells
const LOCKED_PRISTINE = new WeakMap();   // layout object -> Map('x,y' -> value)
function captureLockedPristine(name, layout) {
	const cells = LOCKED_WARPS[name];
	if (!cells || !layout?.map || LOCKED_PRISTINE.has(layout)) return;
	const m = new Map();
	for (const c of cells) { const [x, y] = c.split(',').map(Number); const v = layout.map[y]?.[x]; if (v != null) m.set(c, v); }
	LOCKED_PRISTINE.set(layout, m);
}
// A decomp script boolean -> true / false / null. Scripts write TRUE/FALSE
// (symbolic), 1/0, or real booleans; null/undefined means "not given" (callers
// keep their default). NEVER Boolean(v) / !!v: the string "FALSE" is truthy.
// Anything else is not a boolean the scripts use: warn and treat it as not given.
export function scriptBool(v, what = 'script boolean') {
	if (v == null) return null;
	if (typeof v === 'boolean') return v;
	if (typeof v === 'number') return v !== 0;
	if (typeof v === 'string') {
		const t = v.trim().toUpperCase();
		if (t === 'TRUE' || t === '1') return true;
		if (t === 'FALSE' || t === '0') return false;
	}
	console.warn('[' + what + '] not a boolean:', v);
	return null;
}

export const TILE = 8, META = 16;
// The logical view. 240x160 is the GBA window; portrait phones open the
// vertical view (main.js fitCanvas drives this through setViewSize). These are
// live ESM bindings, so every importer — the culling below, dialog/evolution
// boxes, the camera — reads the current size at draw time.
export let VIEW_W = 240, VIEW_H = 160;
export function setViewSize(w, h) { VIEW_W = w; VIEW_H = h; }

// Overworld Pokémon sprites (data/pokemon_ow/*.png — legendaries, awakenings, walk-up blockers) are
// authored at ~2× the intended overworld size (uniformly 40px tall). Every other actor is size-controlled
// (humans 16×32; the party follower downscales its 32px frame to 26), so drawing these 1:1 makes them
// render twice as big and overhang neighbouring tiles. This helper halves the sprite (preserving each
// mon's relative bulk) and anchors it bottom-centre (feet on the tile) — the shared draw for all three sites.
export function drawOwMon(ctx, img, cx, by, camX, camY) {
	const dw = Math.round(img.width / 2), dh = Math.round(img.height / 2);
	ctx.drawImage(img, Math.round(cx - dw / 2 - camX), Math.round(by - dh - camY), dw, dh);
}
const METATILE_MASK = 0x3FF, COLLISION_MASK = 0x0C00, BEHAVIOR_MASK = 0x1FF;
// A map-grid cell is one u16: metatile id | collision | elevation. The editor
// needs to take it apart and put it back together, so the layout is public.
export const GRID = { METATILE: METATILE_MASK, COLLISION: COLLISION_MASK, ELEVATION: 0xF000, ELEVATION_SHIFT: 12 };
// FRLG/Emerald object ELEVATION (event_object_movement.c). Two objects interact
// (collide, see each other, talk) only at compatible elevations — 0 and 15 (the
// multi-level cells under a bridge) are compatible with anything — and an
// object's draw priority comes from its elevation: 1 (and 0) sit ABOVE the map's
// top layer, 2 below it. Victory Road 1F's trainers stand at elevation 3 UNDER the
// bridge; ignoring this, they walled the bridge deck above them and were drawn
// under its top layer (playtest 2026-10-12, Instinct).
export const elevCompatible = (a, b) => !a || !b || a === 15 || b === 15 || a === b;
const ELEV_PRIORITY = [2, 2, 2, 2, 1, 2, 1, 2, 1, 2, 1, 2, 1, 0, 0, 2];
export const drawsAboveTop = e => (ELEV_PRIORITY[(e | 0) & 15] ?? 2) < 2;
// how many metatiles this tileset pair can address (palette size for the editor)
export const metatileCount = ts =>
	(ts?.primaryMetatileCount || 0) + (ts?.secondary?.metatiles?.length || 0);
const TILE_INDEX_MASK = 0x3FF, FLIP_X = 0x400, FLIP_Y = 0x800, PAL_MASK = 0xF000;
const LAYER_COVERED = 1;
const MB_TALL_GRASS = 0x02;
// Emerald's MB_LONG_GRASS — the waist-high grass on Routes 119/120. It is an
// encounter tile there just like MB_TALL_GRASS, but the engine only knew 0x02,
// so those two maps read as having NO grass at all and fell through to the
// grassless "cave" rule: encounters on every walkable tile of the route instead
// of only in the grass.
const MB_LONG_GRASS = 0x03;
const isGrassBehavior = b => b === MB_TALL_GRASS || b === MB_LONG_GRASS;
// Emerald's TILE_FLAG_HAS_ENCOUNTERS on dry land (metatile_behavior.c; SINNOH's hack keeps the set): the grasses, deep
// sand (ROUTE 111's desert), a cave's floor, an indoor encounter floor, ash grass (ROUTE 113), the footprints tile...
const LAND_ENCOUNTERS = new Set([0x02, 0x03, 0x05, 0x06, 0x08, 0x0B, 0x24, 0x25]);
// ...and the seaweed of the sea bed, which rolls the WATER table
const SEAWEED = new Set([0x22, 0x2A]);
// ...and the water nothing bites in: a waterfall, SOOTOPOLIS's lake, the currents
const CALM = new Set([0x13, 0x14, 0x19, 0x50, 0x51, 0x52, 0x53]);
const OUTDOOR = new Set(['MAP_TYPE_TOWN', 'MAP_TYPE_CITY', 'MAP_TYPE_ROUTE', 'MAP_TYPE_OCEAN_ROUTE']);
// SINNOH's snowy tall grass (ROUTES 216-217, MT. CORONET's slopes) is drawn as grass, but its behavior was never filled in
const GRASS_UNMARKED = { gTileset_Snowpoint: [0x205 - 0x200] };
const MB_CRACKED_FLOOR = 0xD2;
const MB_JUMP = { right: 0x38, left: 0x39, up: 0x3A, down: 0x3B };
const MB_JUMP_CORNER = { 0xEC: 'right', 0xED: 'left' };   // the corner of a ledge (UNOVA's): down it, or off its side
const MB_STAIRS = { 0xE8: ['right', 1], 0xE9: ['left', 1], 0xEA: ['right', -1], 0xEB: ['left', -1] };   // diagonal stairs: the way you walk, and down or up a row

const DATA = 'data';

// ---------- fetch/image caches ----------
const jsonCache = new Map(), imgCache = new Map();
// A map/layout/tileset fetch must never hang a warp forever. 2026-10-05: a
// Pokémon Center exit's request never answered, the warp sat at full black, and
// the stuck-load watchdog cleared `loading` but left the screen black and every
// step rejected as "fading". Every fetch now gives up on a silent server (no
// response headers within FETCH_HEADER_MS) and retries network errors and 5xx
// (a transient 500 that morning) with backoff, so a stall becomes an ordinary
// failure the transition's load-guard already handles. A 404 fails at once —
// optional files (palettes, strings) rely on that.
//
// 2026-10-12 (Instinct, three black maps): a slow link is not a dead one. The
// body timeout was a flat 30 s for the WHOLE download and images had a flat 8 s
// from the moment they were requested — queue time included. Arriving on a map
// starts dozens of fetches at once (its tilesheets, its neighbours' maps,
// layouts and tilesheets, sprites); on a slow connection a 285 KB tilesheet
// that a lone fetch got in 2.6 s waited its turn past 8 s, was abandoned, and
// the map drew black — and a reload started the same race over. Now a download
// is given up only when it STALLS: no response headers for FETCH_HEADER_MS, or
// no new bytes for FETCH_IDLE_MS. One that keeps arriving, however slowly, is
// allowed to finish. Timeouts and network errors retry with backoff; a 404
// (or other definite 4xx) fails at once.
export const FETCH_HEADER_MS = 12000, FETCH_IDLE_MS = 10000, FETCH_RETRY_MS = [400, 1500, 4000];
const sleep = ms => new Promise(r => setTimeout(r, ms));
// how long a map arrival waits for its neighbours before going ahead without the slow ones
export const CONNECTION_WAIT_MS = 6000;
// The fetch layer's last sign of life: a request starting (a retry included),
// headers, a chunk of body, an end. ow_loop's load watchdog measures a load's
// SILENCE from here. It used to count from the load's start, 20 s flat, while one
// stalled request alone costs FETCH_HEADER_MS (12 s) before its retry — so two
// stalls in a row, on a link that then recovered, fired "Loading got stuck" at 20 s
// and the load landed anyway at ~26 s, moving the player after the HUD said they
// had stayed (Sky Pillar 5F -> Top, bug:1792549744340, 2026-10-21).
let netPulseAt = -Infinity;
const netPulse = () => { netPulseAt = typeof performance !== 'undefined' ? performance.now() : Date.now(); };
export const netActivityAt = () => netPulseAt;
// fetch url and read its whole body as bytes, aborting only on silence
async function fetchBytesOnce(url) {
	const ac = typeof AbortController === 'function' ? new AbortController() : null;
	netPulse();
	let timer = setTimeout(() => ac && ac.abort(), FETCH_HEADER_MS);
	const kick = () => { netPulse(); clearTimeout(timer); timer = setTimeout(() => ac && ac.abort(), FETCH_IDLE_MS); };
	try {
		const r = await fetch(url, ac ? { signal: ac.signal } : undefined);
		if (!r.ok) {
			const err = new Error(`${r.status} ${url}`);
			if (r.status < 500 && r.status !== 408 && r.status !== 429) err.fatal = true;
			throw err;
		}
		kick();
		if (!r.body || typeof r.body.getReader !== 'function') return new Uint8Array(await r.arrayBuffer());
		const reader = r.body.getReader(), parts = [];
		let len = 0;
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			parts.push(value); len += value.length;
			kick();   // bytes arrived: the stall clock starts over
		}
		const out = new Uint8Array(len);
		let off = 0;
		for (const p of parts) { out.set(p, off); off += p.length; }
		return { bytes: out, type: r.headers.get('content-type') || '' };
	} catch (e) {
		if (e && e.name === 'AbortError') { const t = new Error(`timed out ${url}`); t.stalled = true; throw t; }
		throw e;
	} finally { clearTimeout(timer); netPulse(); }
}
async function fetchResilient(url, parse) {
	let lastErr = null;
	for (let attempt = 0; attempt <= FETCH_RETRY_MS.length; attempt++) {
		try {
			const got = await fetchBytesOnce(url);
			const bytes = got instanceof Uint8Array ? got : got.bytes;
			return await parse(bytes, got.type || '');
		} catch (e) {
			if (e && e.fatal) throw e;
			lastErr = e;
		}
		if (attempt < FETCH_RETRY_MS.length) await sleep(FETCH_RETRY_MS[attempt]);
	}
	throw lastErr;
}
const parseJSON = bytes => JSON.parse(new TextDecoder().decode(bytes));
const fromPack = packReader(looseJSON);   // (a later region's maps come bundled: datapack.js)
export async function getJSON(url) {
	const packed = await fromPack(url);
	return packed === undefined ? looseJSON(url) : packed;
}
async function looseJSON(url) {
	if (!jsonCache.has(url)) {
		jsonCache.set(url, fetchResilient(url, parseJSON).catch(e => { jsonCache.delete(url); throw e; }));
	}
	return jsonCache.get(url);
}
// images: fetched as bytes under the same stall rule, then decoded from a blob
// URL (same-origin, so the canvas stays untainted; the data project also sends
// Access-Control-Allow-Origin: *). A missing image (404) is a definite answer
// and is not retried — many maps reference a sprite that doesn't exist, and
// retrying those slowed every warp onto such a map (backwarp_test).
function decodeImage(bytes, type) {
	return new Promise((res, rej) => {
		const blobUrl = URL.createObjectURL(new Blob([bytes], type ? { type } : undefined));
		const img = new Image();
		img.onload = () => { URL.revokeObjectURL(blobUrl); res(img); };
		img.onerror = () => { URL.revokeObjectURL(blobUrl); const e = new Error('img undecodable'); e.fatal = true; rej(e); };
		img.src = blobUrl;
	});
}
// without fetch streams (very old browsers): the plain <img> path, with a stall timer
export const IMG_TIMEOUT_MS = 30000;
function loadImageLegacy(url) {
	return new Promise((res, rej) => {
		const img = new Image();
		img.crossOrigin = 'anonymous'; // data (sprites/tiles) is served cross-origin (magepunk-owdata project) — keep the canvas untainted
		const timer = setTimeout(() => { img.onload = img.onerror = null; img.src = ''; const e = new Error('img timed out ' + url); e.stalled = true; rej(e); }, IMG_TIMEOUT_MS);
		img.onload = () => { clearTimeout(timer); res(img); };
		img.onerror = () => { clearTimeout(timer); rej(new Error('img ' + url)); };
		img.src = url;
	});
}
const canStreamImages = () => typeof fetch === 'function' && typeof Blob === 'function' && typeof URL?.createObjectURL === 'function';
export function getImage(url) {
	if (!imgCache.has(url)) {
		const p = (canStreamImages()
			? fetchResilient(url, decodeImage)
			: loadImageLegacy(url).catch(e => { if (!e.stalled) throw e; return sleep(FETCH_RETRY_MS[0]).then(() => loadImageLegacy(url)); }))
			// a blob-decoded image's .src is a revoked blob: URL; keep the asset path on it
			.then(img => { img.dataset.src = url; return img; });
		imgCache.set(url, p.catch(e => { imgCache.delete(url); throw e; }));   // never cache a failure
	}
	return imgCache.get(url);
}

// A few tilesets have their OWN metatiles but BORROW another tileset's tile
// graphics and palettes (src/data/tilesets/headers.h). FireRed's gTileset_SilphCo
// is `.tiles = gTilesetTiles_Condominiums, .palettes = gTilesetPalettes_Condominiums`
// ("// Shared by SilphCo") — there is no silph_co sheet to export, so silph_co_tiles
// .png 404'd and Rocket Hideout B1F-B4F, its elevator, the Celadon store elevator,
// the Five Island warehouse and Silph Co drew a black map under the sprites
// (production, 2026-10-01). Emerald's Building -> InsideBuilding is the only other
// such pair, and its sheet was exported under its own name. Graphics only: the
// metatile JSON keeps the tileset's own name.
const SHARED_GRAPHICS = { firered: { SilphCo: 'Condominiums' } };
// map file -> { warp index: its tile } whose exit the decomp makes MAP_DYNAMIC (see World.load)
const DYNAMIC_EXITS = { TerraCave_Entrance: { 0: { x: 8, y: 18 } } };
const gfxName = (name, game) => {
	const own = String(name || '').replace('gTileset_', '');
	const to = SHARED_GRAPHICS[game] && SHARED_GRAPHICS[game][own];
	return to ? 'gTileset_' + to : name;
};

// Each source game's tilesets are exported under a prefix of their own, because the games reuse each other's tileset NAMES
// with different contents: Emerald's General is not FireRed's, and Sinnoh's (tools/import_sinnoh.py: a Platinum demake built
// on the Emerald decomp) is not Emerald's.
const TS_PREFIX = { emerald: 'emerald_', sinnoh: 'sinnoh_' };
const tsPrefix = game => TS_PREFIX[game] || '';

// ---------- tileset name mangling (MapLoader.getTilesetFileName) ----------
// gTileset_PetalburgWoods -> petalburg_woods, to match the exported asset names.
//
// The old rule put an underscore before EVERY capital, which breaks on a run of
// them: gTileset_SSAnne became s_s_anne while the exported file is ss_anne. The
// secondary tileset then 404'd, side() swallowed the failed image load, and the
// whole S.S. Anne interior rendered black with only sprites visible — no console
// error to go on. Reported from production, where it blocks the Kanto story.
//
// Now a standard camel->snake: split only where a run of capitals ENDS (the last
// capital before a lowercase starts the next word) or where a lowercase meets a
// capital. Checked against all 191 tilesets the layouts reference — 189 are
// byte-identical to the old rule, SSAnne is fixed, and the remaining one is a
// "NULL" placeholder that resolves to nothing either way.
function mangle(tilesetName) {
	let n = tilesetName.replace('gTileset_', '');
	n = n.replace(/([a-z0-9])([A-Z])/g, '$1_$2')      // Petalburg|Woods
		.replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2');   // SS|Anne
	n = n.replace(/([A-Za-z])(\d+)/g, '$1_$2');       // Route1 -> route_1
	return n.toLowerCase().replace(/^_/, '').replace(/__/g, '_');
}
const tilesetPng = (name, game) => `${DATA}/tilesets/${tsPrefix(game)}${mangle(gfxName(name, game))}_tiles.png`;
const metatileJson = (name, isPrimary, game) =>
	`${DATA}/tilesets/${tsPrefix(game)}${isPrimary ? 'primary_' : 'secondary_'}${mangle(isPrimary ? name : baseKind(name) ? 'gTileset_SecretBase' : name)}_metatiles.json`;
// EMERALD's six kinds of SECRET BASE share one set of metatiles, and the export has none of their sheets: every base was a
// black room (2026-12-28). Theirs are tools/gen_secret_base_tiles.py's, already coloured for the pair.
const baseKind = name => (/^gTileset_SecretBase\w/.test(name || '') ? mangle(name).replace('secret_base_', '') : null);

// Tile 0 is the empty tile in the GBA sets, so a block's 0 draws nothing. The Crystal sets have no empty tile: outdoors
// theirs is the plain pavement (forest and park: the grass), and leaving it out paved JOHTO's and JOHKANTO's streets black
// (found 2026-12-29). Indoors it is the dark outside the walls, which stays black.
const TILE0_IS_GROUND = /^gTileset_Cr(Johto|Kanto|Forest|Park|BattleTowerOutside)/;

// ---------- tileset bundle for one layout ----------
// { img, tilesPerBand, bandH } per primary/secondary + metatiles/attributes
async function loadTilesetsFor(layout) {
	const game = layout.game;
	const ts = { game, tile0: TILE0_IS_GROUND.test(layout.primary_tileset || '') };

	const base = baseKind(layout.secondary_tileset);
	async function side(name, isPrimary) {
		if (!name) return null;
		// the PNG and its metatile JSON don't depend on each other — fetch both at
		// once (each request also pays the _redirects hop, so serial hops add up)
		const png = base ? `secretbase_gfx/${base}${isPrimary ? '_primary' : ''}.png` : tilesetPng(name, game);
		let why = '', definite = false;
		const [img, meta] = await Promise.all([
			getImage(png).catch(e => { why = (e && e.message) || String(e); definite = !!(e && e.fatal); return null; }),
			getJSON(metatileJson(name, isPrimary, game)).catch(() => null), // some primaries have none
		]);
		if (!img) {
			// never silently: a missing sheet draws a black map under the sprites
			// (S.S. Anne, then Silph Co). Say which file, which layout, and why. A
			// sheet that timed out (rather than 404'd) marks the bundle INCOMPLETE:
			// it is not kept in the render cache, and World retries it in the
			// background until the map draws (healTilesets).
			if (!definite) ts.incomplete = true;   // a 404 is an answer; a timeout is not
			const msg = `tilesheet missing: ${png} (${isPrimary ? 'primary' : 'secondary'} ${name}, layout ${layout.id || layout.name || '?'})${why ? ' — ' + why : ''}`;
			try { console.error('[tileset] ' + msg); globalThis.reportErr && globalThis.reportErr(msg, 'engine.loadTilesetsFor'); } catch (e) {}
			return null;
		}
		const bandH = img.height / 16;                       // 16 palette bands
		const tilesPerBand = (bandH / TILE) * (img.width / TILE);
		let attributes = meta?.attributes || null;
		const grass = game === 'sinnoh' && attributes && GRASS_UNMARKED[name];
		if (grass) { attributes = attributes.slice(); for (const i of grass) attributes[i] = (attributes[i] & ~BEHAVIOR_MASK) | MB_TALL_GRASS; }
		return { img, bandH, tilesPerBand, metatiles: meta?.metatiles || null, attributes };
	}

	// primary and secondary are independent too
	[ts.primary, ts.secondary] = await Promise.all([
		side(layout.primary_tileset, true),
		side(layout.secondary_tileset, false),
	]);
	// split threshold = primary tile capacity (NOT #primaryMetatiles) — MapShared invariant
	ts.primaryTileCount = ts.primary ? ts.primary.tilesPerBand : 640;
	ts.primaryMetatileCount = ts.primaryTileCount;
	await applySharedPalettes(ts, layout);
	if (!base && !ts.incomplete) addMotion(ts, layout);   // not waited for: the map stands still until it lands
	return ts;
}
// what moves in this pair (tile_motion.js): ts.motion, once its files are here
const tilesetFile = f => getJSON(`${DATA}/tilesets/${f}`);
async function addMotion(ts, layout) {
	const names = [layout.primary_tileset, layout.secondary_tileset];
	const m = await motionOf(`${layout.game}|${names.join('|')}`, ts, names.map(n => n ? palStem(n, layout.game) : null), tilesetFile,
		{ blockOf: metatileOf, drawBlock: drawMetatileTo, palettes: palettesOf });
	if (m) ts.motion = m;
}

// ---------- shared BG palettes ----------
// Each sheet's 16 bands are coloured with that tileset's OWN palettes, but the GBA
// shares BG palettes: primary supplies 0..N-1, secondary N..12 (Emerald N=6, FRLG 7).
// A primary tile drawn with palette 11 must use the SECONDARY's 11 (General's own 11
// is all zeros — Route 115's Fallarbor terrain came out opaque black), and a
// secondary tile drawn with 0..N-1 uses the primary's. Repaint those bands per pair
// from tools/gen_tile_palettes.py's colour indices.
const NUM_PALS_IN_PRIMARY = { emerald: 6, firered: 7, sinnoh: 6 }, NUM_PALS_TOTAL = 13;   // (Sinnoh: the demake keeps Emerald's split, include/fieldmap.h)
const palStem = (name, game) => `${tsPrefix(game)}${mangle(gfxName(name, game))}`;   // palettes travel with the graphics
let palIndex = null;
const tilePalettes = (name, game) => palettesOf(palStem(name, game));
function palettesOf(stem) {
	palIndex ||= getJSON(`${DATA}/tilesets/pal_index.json`).then(a => new Set(a)).catch(() => new Set());
	return palIndex.then(have => have.has(stem) ? getJSON(`${DATA}/tilesets/${stem}_pal.json`).catch(() => null) : null);
}
function repaintBands(img, own, other, from, to) {
	const { w, h } = own;
	if (img.width !== w || img.height !== h * 16) return img;
	const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
	const g = c.getContext('2d');
	g.drawImage(img, 0, 0);
	const raw = atob(own.idx), band = g.createImageData(w, h), d = band.data;
	for (let b = from; b < to; b++) {
		const rgb = other.pals[b].map(hex => [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16)));
		for (let i = 0; i < w * h; i++) {
			const byte = raw.charCodeAt(i >> 1), v = i & 1 ? byte & 15 : byte >> 4, o = i * 4;
			if (v) { const col = rgb[v]; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255; }
			else d[o] = d[o + 1] = d[o + 2] = d[o + 3] = 0;   // colour 0 is transparent
		}
		g.clearRect(0, b * h, w, h);
		g.putImageData(band, 0, b * h);
	}
	return c;
}
const pairCache = new Map();   // "game|primary|secondary" -> { primary, secondary } repainted sheets
async function applySharedPalettes(ts, layout) {
	const game = layout.game, n = NUM_PALS_IN_PRIMARY[game];
	if (!n || !ts.primary || !ts.secondary || baseKind(layout.secondary_tileset)) return;
	const key = `${game}|${layout.primary_tileset}|${layout.secondary_tileset}`;
	if (!pairCache.has(key)) {
		pairCache.set(key, Promise.all([tilePalettes(layout.primary_tileset, game), tilePalettes(layout.secondary_tileset, game)])
			.then(([p, s]) => p && s ? {
				primary: repaintBands(ts.primary.img, p, s, n, NUM_PALS_TOTAL),
				secondary: repaintBands(ts.secondary.img, s, p, 0, n),
			} : null));
		if (pairCache.size > 8) pairCache.delete(pairCache.keys().next().value);
	}
	const sheets = await pairCache.get(key);
	if (!sheets) return;
	if (sheets.primary !== ts.primary.img) ts.primary.lent = [n, NUM_PALS_TOTAL];   // the bands that wear the other's colours
	if (sheets.secondary !== ts.secondary.img) ts.secondary.lent = [0, n];
	ts.primary.img = sheets.primary; ts.secondary.img = sheets.secondary;
}

function metatileOf(ts, metatileId) {
	const index = metatileId & METATILE_MASK;
	if (index >= ts.primaryMetatileCount) {
		const si = index - ts.primaryMetatileCount;
		const m = ts.secondary?.metatiles;
		return m && si < m.length ? { tiles: m[si], attr: ts.secondary.attributes?.[si] ?? 0 } : { tiles: null, attr: 0 };
	}
	const m = ts.primary?.metatiles;
	return m && index < m.length ? { tiles: m[index], attr: ts.primary.attributes?.[index] ?? 0 } : { tiles: null, attr: 0 };
}
const layerTypeOf = attr => (attr & 0x60000000) >>> 29;

// ---------- tile drawing ----------
// swap(side, tile, palette, quarter) (tile_motion.js): another picture for the tile, { img, sx, sy }, or null for the sheet's
function drawTileTo(ctx, ts, tileId, dx, dy, swap, quarter) {
	const index = tileId & TILE_INDEX_MASK;
	const fx = (tileId & FLIP_X) !== 0, fy = (tileId & FLIP_Y) !== 0;
	const pal = (tileId & PAL_MASK) >> 12;

	let side, local;
	if (index < ts.primaryTileCount) { side = ts.primary; local = index; }
	else {
		side = ts.secondary;
		if (!side) return;
		local = index - ts.primaryTileCount;
		const cap = side.tilesPerBand;
		if (cap > 0) local %= cap;
	}
	if (!side) return;
	const perRow = side.img.width / TILE;
	const now = swap?.(side === ts.primary ? 0 : 1, side === ts.primary ? index : index - ts.primaryTileCount, pal, quarter), img = now ? now.img : side.img;
	const sx = now ? now.sx : (local % perRow) * TILE;
	const sy = now ? now.sy : pal * side.bandH + Math.floor(local / perRow) * TILE;

	if (fx || fy) {
		ctx.save();
		ctx.translate(dx + (fx ? TILE : 0), dy + (fy ? TILE : 0));
		ctx.scale(fx ? -1 : 1, fy ? -1 : 1);
		ctx.drawImage(img, sx, sy, TILE, TILE, 0, 0, TILE, TILE);
		ctx.restore();
	} else {
		ctx.drawImage(img, sx, sy, TILE, TILE, dx, dy, TILE, TILE);
	}
}

// draw one metatile's bottom or top tiles (COVERED: top tiles go to bottom pass)
export function drawMetatileTo(ctxBottom, ctxTop, ts, metatileId, dx, dy, swap) {
	const { tiles, attr } = metatileOf(ts, metatileId);
	if (!tiles) return;
	const covered = layerTypeOf(attr) === LAYER_COVERED;
	for (let i = 0; i < 4; i++) {
		if (tiles[i] || ts.tile0) drawTileTo(ctxBottom, ts, tiles[i], dx + (i % 2) * TILE, dy + ((i / 2) | 0) * TILE, swap, i);
	}
	const topCtx = covered ? ctxBottom : ctxTop;
	for (let i = 4; i < 8; i++) {
		if (tiles[i]) drawTileTo(topCtx, ts, tiles[i], dx + ((i - 4) % 2) * TILE, dy + (((i - 4) / 2) | 0) * TILE, swap, i - 4);
	}
}

// ---------- map section: pre-rendered bottom/top canvases ----------
function renderSection(layout, ts) {
	const w = layout.width * META, h = layout.height * META;
	const bottom = document.createElement('canvas'); bottom.width = w; bottom.height = h;
	const top = document.createElement('canvas'); top.width = w; top.height = h;
	const cb = bottom.getContext('2d'), ct = top.getContext('2d');
	for (let row = 0; row < layout.height; row++) {
		const r = layout.map[row];
		if (!r) continue;
		for (let col = 0; col < layout.width; col++) {
			const v = r[col];
			if (v != null) drawMetatileTo(cb, ct, ts, v & METATILE_MASK, col * META, row * META);
		}
	}
	return { bottom, top };
}

// pre-rendered border pattern tile (bw x bh metatiles), bottom+top
function renderBorder(layout, ts) {
	if (!layout.border) return null;
	const bw = layout.border_width > 0 ? layout.border_width : 2;
	const bh = layout.border_height > 0 ? layout.border_height : 2;
	const bottom = document.createElement('canvas'); bottom.width = bw * META; bottom.height = bh * META;
	const top = document.createElement('canvas'); top.width = bw * META; top.height = bh * META;
	const cb = bottom.getContext('2d'), ct = top.getContext('2d');
	for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
		const v = layout.border[y]?.[x];
		if (v != null) drawMetatileTo(cb, ct, ts, v & METATILE_MASK, x * META, y * META);
	}
	return { bottom, top, bw, bh };
}

// ---------- world ----------
const DIR_OFFSET = (dir, cur, conn) => {
	if (dir === 'up') return [conn.offset, -conn.layout.height];
	if (dir === 'down') return [conn.offset, cur.height];
	if (dir === 'left') return [-conn.layout.width, conn.offset];
	return [cur.width, conn.offset]; // right
};
const normDir = d => ({ north: 'up', south: 'down', east: 'right', west: 'left' })[d] || d;

export class World {
	constructor() {
		this.index = null;
		this.current = null;    // { map, layout, ts, canvases, border }
		// [{ dir, map, layout, ts, canvases, offset, name }] — a LIST, not keyed by
		// direction: a map can have two connections on one side (Route 111's west edge
		// meets Route 113 at offset 0 AND Route 112 at offset 20)
		this.connections = [];
		this.warps = [];
		this.lastWarpSource = null; // for Crystal -1 back-warps
		// fully-fetched-and-rendered bundles by map name (LRU). Crossing a route
		// edge used to refetch + re-render the very map you were just standing on
		// (a multi-second frozen screen on phones); with this, walking back and
		// forth between maps is instant after the first visit.
		this._rendered = new Map();
	}

	async init() {
		this.index = await getJSON(`${DATA}/map_index.json`);
	}

	// Some ported warps name their destination without the MAP_ prefix
	// (VERMILION_PORT rather than MAP_VERMILION_PORT), which used to read as an
	// unknown map and silently cancel the warp — that is what stranded the Fast
	// Ship gangways and Ecruteak's closed-gym bounce. Accept either spelling.
	fileFor(mapId) {
		if (typeof mapId !== 'string') return null;
		return this.index[mapId] || this.index['MAP_' + mapId] || null;
	}

	async loadBundle(name) {
		const map = await getJSON(`${DATA}/maps/${name}_map.json`);
		const layout = await getJSON(`${DATA}/layouts/${map.layout}.json`);
		// Crystal cells whose converted collision bits are wrong (the Celadon Mansion:
		// a solid roof whose house door couldn't be reached) — set from pokecrystal's
		// own collision (tools/gen_crystal_collision_fix.mjs). Absolute, so applying it
		// again to the cached layout changes nothing.
		const fix = (await getJSON('crystal_collision_fix.json').catch(() => null))?.maps?.[map.id];
		for (const [x, y, open] of fix || []) {
			const row = layout.map[y];
			if (row && row[x] != null) row[x] = open ? row[x] & ~COLLISION_MASK : row[x] | COLLISION_MASK;
		}
		// Crystal's side walls (tools/gen_crystal_collision_fix.mjs): floor with a wall along an edge. 'x,y' -> edges
		// (1 right, 2 left, 4 up, 8 down). A map with none (every FRLG / Emerald map) has no table.
		const sw = (await getJSON('crystal_side_walls.json').catch(() => null))?.maps?.[map.id];
		const walls = [...(sw || []), ...(layout.side_walls || [])];   // (UNOVA's come with its layouts: tools/import_unova.py)
		map.sideWalls = walls.length ? new Map(walls.map(([x, y, e]) => [x + ',' + y, e])) : null;
		applySinnohMapFix(map, layout, this.flagSet);   // SINNOH's broken stairs, sealed ledges and SHAYMIN's path (sinnoh_mapfix.js)
		captureLockedPristine(name, layout);
		const ts = await loadTilesetsFor(layout);
		return { name, map, layout, ts };
	}

	// fetch + render one map, through the LRU cache (8 maps ≈ the current map,
	// its neighbours, and where you just came from; canvases are read-only so
	// sharing them between `current` and `connections` entries is safe)
	async _renderedBundle(name) {
		let b = this._rendered.get(name);
		if (b?.due != null && b.due !== sinnohDue(b.map.id, this.flagSet)) b = null;   // (SINNOH: a door the story has opened since this was drawn)
		if (b) {
			this._rendered.delete(name); // refresh recency
		} else {
			b = await this.loadBundle(name);
			b.canvases = renderSection(b.layout, b.ts);
			b.borderCv = renderBorder(b.layout, b.ts);
			if (b.map.id?.startsWith('MAP_SINNOH_')) b.due = sinnohDue(b.map.id, this.flagSet);
		}
		// a bundle whose tilesheet failed draws black — never cache it, or the map
		// stays black for the rest of the session even once the sheet is reachable
		if (!b.ts?.incomplete) {
			this._rendered.set(name, b);
			while (this._rendered.size > 8) this._rendered.delete(this._rendered.keys().next().value);
		} else this._healSoon(b);
		return b;
	}

	// Background repair for a bundle drawn without its tilesheet(s): refetch the
	// tilesets with growing pauses and, once they load, repaint IN PLACE — the
	// bundle object is the very one `current` (or a connection) holds, and its
	// layout keeps any tile edits a script has made since. Gives up only after
	// a long while; a new map load starts a fresh attempt anyway.
	_healSoon(b) {
		if (!b || b._healing) return;
		b._healing = true;
		const delays = [1500, 4000, 8000, 15000, 30000, 60000];
		const step = async i => {
			if (i >= delays.length) { b._healing = false; return; }
			await sleep(delays[i]);
			let ts = null;
			try { ts = await loadTilesetsFor(b.layout); } catch (e) { ts = null; }
			if (!ts || ts.incomplete) return step(i + 1);
			b.ts = ts;
			b.canvases = renderSection(b.layout, ts);
			b.borderCv = renderBorder(b.layout, ts);
			b._healing = false;
			// the current neighbours hold COPIES of a bundle ({...bundle, dir, offset})
			for (const c of this.connections) if (c !== b && c.name === b.name && c.layout === b.layout) Object.assign(c, { ts, canvases: b.canvases, borderCv: b.borderCv });
			this._rendered.set(b.name, b);
			while (this._rendered.size > 8) this._rendered.delete(this._rendered.keys().next().value);
			try { globalThis.reportErr && globalThis.reportErr(`tilesheets recovered for ${b.name} after ${i + 1} retr${i ? 'ies' : 'y'}`, 'engine.healTilesets'); } catch (e) {}
		};
		step(0);
	}

	// the current map (or a neighbour) is drawn without its tilesheets: try again now
	healTilesets() {
		for (const b of [this.current, ...this.connections]) if (b?.ts?.incomplete) this._healSoon(b);
	}

	async load(name) {
		const b = await this._renderedBundle(name);
		this.current = b;
		if (this.oldPlace && this.oldPlace !== name) this.oldPlace = null;
		this.warps = (b.map.warp_events || []).map(w => ({ ...w, x: +w.x, y: +w.y }));
		// Crystal warp_events on a square that is not a warp tile (a landing, a G/S
		// leftover): the GBC never fires them underfoot, so neither do we. Burned Tower
		// B1F's (10,8) bounced you back to 1F before the beasts (tools/gen_crystal_dead_warps.mjs).
		// They keep their place in the list: still the arrival square of the warp naming them.
		const dead = DEAD_WARPS[name];
		if (dead) for (const w of this.warps) if (dead.includes(w.x + ',' + w.y)) w.inert = true;
		// Exits the decomp sends to MAP_DYNAMIC ("back where you came in") that the
		// exported data hardwired to one route. Terra Cave's exit went to Route 114
		// warp 4 — a Surf-only pocket — so a player who walked in from Route 116 came
		// out sealed in it (2026-10-02, Muse). The only such warp of the 64 MAP_DYNAMIC
		// warps in pokeemerald/pokefirered.
		for (const [i, w] of this.warps.entries()) {
			const fix = DYNAMIC_EXITS[name]?.[i];
			if (fix && w.x === fix.x && w.y === fix.y) { w.dest_map = 'MAP_DYNAMIC'; w.dest_warp_id = 'WARP_ID_DYNAMIC'; }
		}
		// Keyed by direction, this kept ONE connection per side, and the two on
		// Route 111's west edge loaded concurrently: whichever finished last
		// overwrote the other. When Route 113 won, Route 112 could not be entered
		// from Route 111 at all (the playtester's hard block on the Hoenn story);
		// when Route 112 won, Route 113 was cut off instead. Keep every one, in
		// the map's own order.
		this.connections = [];   // the previous map's must not outlive its layout while these load
		const conns = (b.map.connections || []).filter(c => ['up', 'down', 'left', 'right', 'north', 'south', 'east', 'west'].includes(c.direction));
		// A neighbour is scenery until you walk onto it, so a slow one must not hold
		// the warp: wait for them all up to CONNECTION_WAIT_MS, then let the arrival
		// finish and add the stragglers as they land (2026-10-12: Route 23's map JSON
		// timing out kept Indigo Plateau "loading" until the 20 s watchdog gave up).
		// A neighbour that fails is retried a few times in the background.
		const one = async (c, tries = 0) => {
			const file = this.fileFor(c.map);
			if (!file) return null;
			try {
				const cb = await this._renderedBundle(file);
				return { ...cb, dir: normDir(c.direction), offset: c.offset || 0 };
			} catch (e) {
				console.warn('connection failed', c.map, e);
				try { globalThis.reportErr && globalThis.reportErr(`connection failed ${c.map} from ${name}: ${(e && e.message) || e}`, 'engine.World.load'); } catch (e2) {}
				if (tries >= 3) return null;
				await sleep([3000, 8000, 20000][tries]);
				return this.current === b ? one(c, tries + 1) : null;
			}
		};
		const pending = conns.map(c => one(c).then(conn => {
			// a late arrival joins only if the player is still on this map
			if (conn && this.current === b && !this.connections.some(x => x.name === conn.name && x.dir === conn.dir)) {
				// keep the map's own connection order, whatever order they land in
				const order = c2 => conns.findIndex(cc => this.fileFor(cc.map) === c2.name && normDir(cc.direction) === c2.dir);
				this.connections = [...this.connections, conn].sort((p, q) => order(p) - order(q));
			}
			return conn;
		}));
		await Promise.race([Promise.all(pending), sleep(CONNECTION_WAIT_MS)]);
	}

	// the decomp's `setmaplayoutindex`: the CURRENT map, drawn and walked with
	// another of its layouts (Route 131's Sky Pillar approach, the Sky Pillar's
	// clean floors, Shoal Cave's tides, Seafoam's stopped currents). The cached
	// bundle keeps its own layout — the swap lives on a copy — so a condition that
	// flips back (the tide, the Sky Pillar crumbling) loads the original again.
	// A Hoenn2_ map prefers its own LAYOUT_HOENN2_ copy when there is one.
	async setLayout(layoutId) {
		const cur = this.current;
		if (!cur || !layoutId || cur.layout.id === layoutId) return false;
		const ids = /^LAYOUT_HOENN2_/.test(cur.map.layout || '') ? [layoutId.replace(/^LAYOUT_/, 'LAYOUT_HOENN2_'), layoutId] : [layoutId];
		let layout = null;
		for (const id of ids) {
			if (cur.layout.id === id) return false;
			layout = await getJSON(`${DATA}/layouts/${id}.json`).catch(() => null);
			if (layout) break;
		}
		if (!layout) { console.warn('[setmaplayoutindex] no layout', layoutId); return false; }
		layout = { ...layout, map: layout.map.map(r => r.slice()) };   // tile edits must not reach the shared copy
		captureLockedPristine(cur.name, layout);
		const same = layout.primary_tileset === cur.layout.primary_tileset && layout.secondary_tileset === cur.layout.secondary_tileset;
		const ts = same ? cur.ts : await loadTilesetsFor(layout);
		const b = { ...cur, layout, ts, canvases: renderSection(layout, ts), borderCv: renderBorder(layout, ts) };
		delete b._hasGrass; delete b._hasLandEnc;
		if (this.current !== cur) return false;   // the player left while it loaded
		this.current = b;
		return true;
	}

	// world-tile -> grid value (main map or connections); null = outside every map.
	// 0 is a REAL cell — metatile 0, no collision. The Crystal tilesets put a
	// plain ground tile there, and treating 0 as "outside" walled off 1,012
	// walkable cells on 38 Johto/Kanto maps (Route 34's grass, the Day Care's
	// front door, Pewter and Viridian streets; 2026-10-07).
	gridAt(tx, ty) {
		const lay = this.current.layout;
		if (tx >= 0 && tx < lay.width && ty >= 0 && ty < lay.height) {
			return lay.map[ty]?.[tx] ?? null;
		}
		for (const conn of this.connections) {
			const dir = conn.dir;
			const [ox, oy] = DIR_OFFSET(dir, lay, conn);
			const lx = tx - ox, ly = ty - oy;
			if (lx >= 0 && lx < conn.layout.width && ly >= 0 && ly < conn.layout.height) {
				return conn.layout.map[ly]?.[lx] ?? null;
			}
		}
		return null;
	}

	// which connection (if any) contains this world tile; returns {dir, conn, lx, ly}
	connectionAt(tx, ty) {
		const lay = this.current.layout;
		for (const conn of this.connections) {
			const dir = conn.dir;
			const [ox, oy] = DIR_OFFSET(dir, lay, conn);
			const lx = tx - ox, ly = ty - oy;
			if (lx >= 0 && lx < conn.layout.width && ly >= 0 && ly < conn.layout.height) {
				return { dir, conn, lx, ly };
			}
		}
		return null;
	}

	warpAt(tx, ty) {
		// (`on`, UNOVA's: the values of its square that are a warp. A hole a boulder filled is floor, a door a script
		// has yet to build is a wall: the source asks the block under your feet, tools/import_unova.py)
		return this.warps.find(w => w.x === tx && w.y === ty && !w.inert && (!w.on || w.on.includes(this.gridAt(tx, ty) & (METATILE_MASK | COLLISION_MASK)))) || null;
	}

	// Put this map's script-lockable warp cells back the way the LAYOUT ships them,
	// where that is OPEN, before its setup scripts run: ON_LOAD / the Crystal
	// callbacks then shut whatever the story still has shut. The GBA reloads a map
	// from ROM on every entry; this port reuses the edited layout, so a door a script
	// closed stayed closed after the story opened it (Sootopolis's gym after Archie
	// and Maxie leave: ON_LOAD stops locking it, but nothing ever unlocked it).
	// Only cells the layout ships open are touched, so a door a native fix-up opened
	// (the Trick House, the Sky Pillar) is never closed again here. Returns the count.
	restoreLockedCells() {
		const cur = this.current, lay = cur?.layout;
		const pr = lay && LOCKED_PRISTINE.get(lay);
		if (!pr) return 0;
		let n = 0;
		for (const [c, v] of pr) {
			const [x, y] = c.split(',').map(Number);
			if (lay.map[y]?.[x] === v) continue;
			const { attr } = metatileOf(cur.ts, v & METATILE_MASK);
			const b = attr & BEHAVIOR_MASK;
			if ((v & COLLISION_MASK) !== 0 && !(b >= 0x60 && b <= 0x6e)) continue;   // ships shut: leave it
			lay.map[y][x] = v;
			this.setMetatile(x, y, v, null);   // repaint (keeps the collision just restored)
			n++;
		}
		return n;
	}

	/** A place saved before HOENN had cliffs, walls and rails (2026-12-28) may be one there is no way off now: until you
	 *  leave that map it is as it was. (ow_input.js savePos marks every place saved since; main.js reads the mark.) */
	asBefore() { return !!this.oldPlace && this.oldPlace === this.current?.name; }
	/** Is the step from (tx, ty) one tile `dir` barred by a wall the tiles themselves have along an edge (MB_IMPASSABLE_EAST
	 *  and the rest: 0x30 E, W, N, S, NE, NW, SE, SW; 0xC0 N and S, 0xC1 E and W)? The LILYCOVE CONTEST HALL's stands are full of them. */
	wallBetween(tx, ty, dir) {
		const E = { right: [1, 2], left: [2, 1], up: [4, 8], down: [8, 4] }[dir]; if (!E || this.asBefore()) return false;
		const own = this.current?.layout?.game !== 'firered', of = (x, y) => { const b = this.behaviorAt(x, y); return b >= 0x30 && b <= 0x37 ? [1, 2, 4, 8, 5, 6, 9, 10][b - 0x30] : own && b === 0xC0 ? 12 : own && b === 0xC1 ? 3 : 0; };
		return !!(of(tx, ty) & E[0]) || !!(of(tx + DIRS[dir][0], ty + DIRS[dir][1]) & E[1]);
	}
	/** Is the step from (tx, ty) one tile `dir` barred by a side wall? The tile you stand on may have a wall along the
	 *  edge you would cross, or the tile you would enter one along its facing edge (pokecrystal GetMovementPermissions). */
	edgeBlocked(tx, ty, dir) {
		const sw = this.current?.map?.sideWalls; if (!sw) return false;
		const E = { right: [1, 2, 1, 0], left: [2, 1, -1, 0], up: [4, 8, 0, -1], down: [8, 4, 0, 1] }[dir]; if (!E) return false;
		return !!((sw.get(tx + ',' + ty) || 0) & E[0]) || !!((sw.get((tx + E[2]) + ',' + (ty + E[3])) || 0) & E[1]);
	}
	/** Is the step from (tx, ty) one tile `dir`, for one at height `elev`, up or down a cliff? (Water and doors aside. CRYSTAL's maps are flat, all of height 0.) */
	heightBlocked(tx, ty, dir, elev) {
		if (this.asBefore()) return false;
		const nx = tx + DIRS[dir][0], ny = ty + DIRS[dir][1];
		return heightBlocks(elev, this.elevationAt(nx, ny)) && !this.isSurfable(tx, ty) && !this.isSurfable(nx, ny) && !this.warpAt(nx, ny) && !this.dry?.(tx, ty) && !this.dry?.(nx, ny);
	}
	/** A slope (HOENN's and SINNOH's) too slippery to climb on foot (MB_MUDDY_SLOPE): only the BIKE gets up it, anyone slides down (forced_moves.js) */
	tooSteep(nx, ny, dir) { return dir === 'up' && this.behaviorAt(nx, ny) === 0xD0 && ['emerald', 'sinnoh'].includes(this.current?.layout?.game); }
	isPassable(tx, ty) {
		if (this.warpAt(tx, ty)) {
			// doors are always enterable — FRLG/Emerald walk INTO a wall-collision door —
			// except a warp a script locks (tools/gen_locked_warps.mjs: the Basement Key
			// door, the Storage Key doors, the sealed tombs): it follows its live cell,
			// open when clear or a door/warp behavior, shut otherwise
			if (!LOCKED_WARPS[this.current?.name]?.includes(tx + ',' + ty) && !this.current?.map?.shutWarps?.includes(tx + ',' + ty)) return true;
			const w = this.gridAt(tx, ty);
			if (w != null && (w & COLLISION_MASK) === 0) return true;
			const b = this.behaviorAt(tx, ty);
			return b >= 0x60 && b <= 0x6e;
		}
		const v = this.gridAt(tx, ty);
		if (v == null) return false;
		return (v & COLLISION_MASK) === 0;
	}

	// live tile edit (the decomp `setmetatile` op): swap the metatile at (tx,ty) on
	// the CURRENT section and repaint just that cell into the cached bottom/top
	// canvases so plot scenes can open a passage / drop an object mid-cutscene.
	// impassable toggles the collision bits; pass null to keep the tile's current
	// passability. It arrives straight from the decomp scripts, which spell it
	// TRUE/FALSE (957 ops) or 1/0, so it goes through scriptBool: the string
	// "FALSE" is TRUTHY in JS, and every one of 502 FALSE ops used to wall its
	// tile off (Trick House puzzle 3's buttons and open doors, 2026-09-30).
	// Returns true if a tile was changed.
	setMetatile(tx, ty, tile, impassable) {
		impassable = scriptBool(impassable, 'setmetatile impassable');
		const cur = this.current;
		const lay = cur?.layout;
		if (!lay || tx < 0 || ty < 0 || tx >= lay.width || ty >= lay.height) return false;
		if (!lay.map[ty]) return false;
		// The scripts name tiles the decomp way ("METATILE_VermilionGym_Floor").
		// `tile & METATILE_MASK` on a string is 0, the "outside the map" metatile, so
		// every scripted tile edit used to wall the tile off (the Vermilion Gym beams
		// stayed shut after both switches; 1,098 ops across 95 maps). Resolve the
		// name; if it can't be resolved, leave the tile alone rather than write void.
		if (typeof tile === 'string') {
			const id = metatileId(tile, cur.name);
			if (id == null) { console.warn('[setmetatile] unknown tile name', tile, 'on', cur.name); return false; }
			tile = id;
		}
		const prev = lay.map[ty][tx] ?? 0;
		let v = tile & METATILE_MASK;
		if (impassable === null) v |= (prev & COLLISION_MASK); // keep existing collision
		else if (impassable) v |= COLLISION_MASK;
		lay.map[ty][tx] = v;
		// repaint the single cell: clear the old pixels, redraw the new metatile
		const cb = cur.canvases?.bottom?.getContext('2d');
		const ct = cur.canvases?.top?.getContext('2d');
		if (cb && ct) {
			const dx = tx * META, dy = ty * META;
			cb.clearRect(dx, dy, META, META);
			ct.clearRect(dx, dy, META, META);
			drawMetatileTo(cb, ct, cur.ts, v & METATILE_MASK, dx, dy);
			cellRedrawn(cur.canvases, ty * lay.width + tx);
		}
		return true;
	}

	// Raw grid write, for the map editor. setMetatile() above masks its argument
	// down to a metatile id plus a pass/block flag, which silently drops the
	// elevation nibble — fine for a cutscene opening a door, wrong for an editor
	// that owns the whole u16 (metatile 0x03FF | collision 0x0C00 | elevation
	// 0xF000). Repaints the one cell, same as setMetatile.
	setGridValue(tx, ty, value) {
		const cur = this.current;
		const lay = cur?.layout;
		if (!lay || tx < 0 || ty < 0 || tx >= lay.width || ty >= lay.height) return false;
		if (!lay.map[ty]) return false;
		lay.map[ty][tx] = value & 0xFFFF;
		const cb = cur.canvases?.bottom?.getContext('2d');
		const ct = cur.canvases?.top?.getContext('2d');
		if (cb && ct) {
			const dx = tx * META, dy = ty * META;
			cb.clearRect(dx, dy, META, META);
			ct.clearRect(dx, dy, META, META);
			drawMetatileTo(cb, ct, cur.ts, value & METATILE_MASK, dx, dy);
			cellRedrawn(cur.canvases, ty * lay.width + tx);
		}
		return true;
	}

	/** The walls along one tile's edges (edgeBlocked's bits) from now on: 0 takes them away. */
	setSideWall(tx, ty, edges) {
		const map = this.current?.map; if (!map) return;
		if (!edges) { map.sideWalls?.delete(tx + ',' + ty); return; }
		(map.sideWalls ||= new Map()).set(tx + ',' + ty, edges);
	}

	behaviorAt(tx, ty) {
		const v = this.gridAt(tx, ty);
		if (v == null) return 0;
		const id = v & METATILE_MASK;
		// behavior must come from the owning section's tilesets
		const owner = this.connectionAt(tx, ty)?.conn || this.current;
		const { attr } = metatileOf(owner.ts, id);
		return attr & BEHAVIOR_MASK;
	}

	/** What a metatile of this map's tilesets does, wherever it is or is not yet: { behavior, layer } */
	tileAttr(id) { const { attr } = metatileOf(this.current.ts, id); return { behavior: attr & BEHAVIOR_MASK, layer: layerTypeOf(attr) }; }
	isLedge(tx, ty, dir) { const b = this.behaviorAt(tx, ty), side = MB_JUMP_CORNER[b]; return b === MB_JUMP[dir] || !!side && (dir === side || dir === 'down'); }
	/** Diagonal stairs (UNOVA's): the tile a step `dir` off the stair at (tx, ty) lands on, two across AND one up or down (its other end); null on other ground */
	stairStep(tx, ty, dir) { const s = MB_STAIRS[this.behaviorAt(tx, ty)]; return s && s[0] === dir ? [tx + DIRS[dir][0] * 2, ty + s[1]] : null; }
	isTallGrass(tx, ty) { return isGrassBehavior(this.behaviorAt(tx, ty)); }
	// Does THIS map have any grass to encounter in? Caves and interiors have none
	// — their land table is meant to fire on the floor itself (gen 3 does the
	// same). Encounters.roll uses this to decide which rule applies, so it must
	// describe the current map only: cached per load, never across maps.
	hasTallGrass() { return this._anyTile('_hasGrass', isGrassBehavior); }
	hasLandEncounters() { return this._anyTile('_hasLandEnc', b => LAND_ENCOUNTERS.has(b)); }
	_anyTile(memo, is) {
		const cur = this.current;
		if (cur[memo] == null) {
			const lay = cur.layout;
			let found = false;
			for (let y = 0; y < lay.height && !found; y++) {
				for (let x = 0; x < lay.width; x++) {
					const v = lay.map[y]?.[x];
					if (v == null) continue;
					const { attr } = metatileOf(cur.ts, v & METATILE_MASK);
					if (is(attr & BEHAVIOR_MASK)) { found = true; break; }
				}
			}
			cur[memo] = found;
		}
		return cur[memo];
	}
	// FRLG metatiles carry the decomp's own encounter type (attribute bits 24-26:
	// TILE_ENCOUNTER_LAND = 1, _WATER = 2), which is what pokefirered's
	// wild_encounter.c checks — not the behavior. Answers 'land' / 'water' / 'none'
	// for an FRLG map, and null where nothing says (Crystal tilesets), so Encounters.roll
	// keeps its behavior rule. Emerald's and SINNOH's go by the behavior's own encounter
	// flag ('underwater' = seaweed, 'calm' = water with nothing in it). Until 2026-12-28 they went by tall grass alone: the
	// whole of ROUTE 111 and 113 rolled, the paths too, and JAGGED PASS's ash grass, ROUTE
	// 228's sand and the sea bed never did.
	encounterTypeAt(tx, ty) {
		const cur = this.current, game = cur.layout?.game;
		if (cur.map?._crystal_tileset) return null;
		if (game === 'emerald' || game === 'sinnoh') {
			const b = this.behaviorAt(tx, ty);
			if (cur.map.map_type === 'MAP_TYPE_UNDERWATER') return SEAWEED.has(b) ? 'underwater' : 'none';
			if (CALM.has(b)) return 'calm';
			// (OREBURGH MINE B1F, whose floor SINNOH never marked: a cave with no such tile anywhere is one all over)
			return LAND_ENCOUNTERS.has(b) || (!OUTDOOR.has(cur.map.map_type) && !this.hasLandEncounters()) ? 'land' : 'none';
		}
		if (game !== 'firered') return null;
		const v = this.gridAt(tx, ty);
		if (v == null) return 'none';
		const owner = this.connectionAt(tx, ty)?.conn || cur;
		const t = (metatileOf(owner.ts, v & METATILE_MASK).attr >>> 24) & 7;
		return t === 1 ? 'land' : t === 2 ? 'water' : 'none';
	}
	isCrackedFloor(tx, ty) { return this.behaviorAt(tx, ty) === MB_CRACKED_FLOOR; }
	// a map whose sea can be dived into (offers a 'dive' overlay); its deep water
	// gets a distinct tint so DIVE spots are readable
	isDiveMap() { return (this.current.map.connections || []).some(c => c.direction === 'dive'); }

	// surfable water: the sea, ponds, rivers, waterfalls and currents. These
	// tiles block walking (you need a Water-type to Surf) but are open once
	// you're riding the waves.
	// a cell's elevation nibble (0 on Crystal maps, whose grid has none)
	elevationAt(tx, ty) {
		const v = this.gridAt(tx, ty);
		if (v == null) return 0;
		const owner = this.connectionAt(tx, ty)?.conn || this.current;
		if (owner?.map?._crystal_tileset) return 0;
		return (v >> GRID.ELEVATION_SHIFT) & 15;
	}
	get underwater() { return this.current?.map?.map_type === 'MAP_TYPE_UNDERWATER'; }
	isSurfable(tx, ty) {
		if (this.gridAt(tx, ty) == null) return false;
		if (this.dry?.(tx, ty)) return false;   // a river one wades, while its dams are open (castle_field.js)
		// UNDERWATER the diver swims freely over every open cell: Emerald blocks a
		// walker from water by ELEVATION, and an underwater map's cells all share the
		// diver's. Underwater_SootopolisCity's whole floor is MB_DEEP_WATER (0x12), so
		// treating it as water froze the diver on its one other cell — a warp tile —
		// with every direction a bump (playtest 2026-10-12, Instinct)
		const owner = this.connectionAt(tx, ty)?.conn || this.current;
		if (owner?.map?.map_type === 'MAP_TYPE_UNDERWATER') return false;
		const b = this.behaviorAt(tx, ty);
		if (b === 0x16 || b === 0x17) return this.elevationAt(tx, ty) === 1;   // a puddle, a beach's shallows: waded through, unless they lie at the sea's own height
		if (b === 0x1A || b === 0x1B) return owner?.layout?.game === 'firered';   // the water under CYCLING ROAD (HOENN's 0x1B is a stair)
		return (b >= 0x10 && b <= 0x19) || (b >= 0x50 && b <= 0x53);   // ...and a current is water too (MetatileBehavior_IsSurfableWaterOrUnderwater)
	}

	/** Bring what moves on the ground (water, flowers, torches: tile_motion.js) up to the clock, in the squares about to be drawn:
	 *  this map's, its neighbours' and the border's. `still`: as the sheets have it (the map editor). Returns the squares redrawn. */
	moveTiles(camX, camY, still) {
		const cur = this.current, lay = cur.layout, t = tileClock.now(); still = !!still || standStill();
		const x0 = Math.floor(camX / META), y0 = Math.floor(camY / META), x1 = Math.floor((camX + VIEW_W - 1) / META), y1 = Math.floor((camY + VIEW_H - 1) / META);
		const move = (b, ox, oy) => {
			const m = b.ts?.motion; if (!m) return 0;
			m.tick(t, still);
			return moveCells(m, b.canvases, b.layout.map, b.layout.width, b.layout.height, x0 - ox, y0 - oy, x1 - ox, y1 - oy);
		};
		let n = move(cur, 0, 0);
		for (const c of this.connections) n += move(c, ...DIR_OFFSET(c.dir, lay, c));
		const b = cur.borderCv, m = cur.ts?.motion;
		if (b && m && (x0 < 0 || y0 < 0 || x1 >= lay.width || y1 >= lay.height)) { m.tick(t, still); n += moveCells(m, b, lay.border, b.bw, b.bh, 0, 0, b.bw - 1, b.bh - 1); }
		return n;
	}
	/** Has this square of the current map a tile that moves? */
	tileMoves(tx, ty) {
		const m = this.current?.ts?.motion, v = m && this.current.layout.map[ty]?.[tx];
		return v != null && !!m.block(v & METATILE_MASK);
	}

	// draw one layer ('bottom'|'top') of world around camera
	drawLayer(ctx, layer, camX, camY) {
		const lay = this.current.layout;
		// border fill (pattern or black void)
		const b = this.current.borderCv;
		const startX = Math.floor(camX / META) - 1, startY = Math.floor(camY / META) - 1;
		const endX = startX + Math.ceil(VIEW_W / META) + 2, endY = startY + Math.ceil(VIEW_H / META) + 2;
		for (let ty = startY; ty <= endY; ty++) {
			for (let tx = startX; tx <= endX; tx++) {
				const inside = (tx >= 0 && tx < lay.width && ty >= 0 && ty < lay.height) || this.connectionAt(tx, ty);
				if (inside) continue;
				const dx = tx * META - camX, dy = ty * META - camY;
				if (b) {
					let bx = tx % b.bw; if (bx < 0) bx += b.bw;
					let by = ty % b.bh; if (by < 0) by += b.bh;
					ctx.drawImage(layer === 'bottom' ? b.bottom : b.top, bx * META, by * META, META, META, dx, dy, META, META);
				} else if (layer === 'bottom') {
					ctx.fillStyle = '#000';
					ctx.fillRect(dx, dy, META, META);
				}
			}
		}
		// main map — blit only the visible 240x160 window instead of submitting the
		// whole (possibly 640x1920+) map canvas and letting the driver clip it;
		// with 4 connections that was up to 10 full-size texture binds per frame
		const cv = layer === 'bottom' ? this.current.canvases.bottom : this.current.canvases.top;
		blitVisible(ctx, cv, -camX, -camY);
		// deep water you can DIVE beneath reads a touch darker + shimmers, so the
		// dive-able sea is visually distinct from ordinary water (see isDiveMap)
		if (layer === 'bottom' && this.isDiveMap()) {
			const t = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
			for (let ty = startY; ty <= endY; ty++) {
				for (let tx = startX; tx <= endX; tx++) {
					if (tx < 0 || ty < 0 || tx >= lay.width || ty >= lay.height) continue;
					if (!this.isSurfable(tx, ty)) continue;
					// quantized alpha from a lookup table: the old per-tile template
					// literal parsed ~200 fresh fillStyle strings every frame
					const a = 0.15 + 0.035 * Math.sin(t * 1.3 + (tx + ty) * 0.35);
					ctx.fillStyle = DIVE_TINTS[Math.max(0, Math.min(DIVE_TINTS.length - 1, Math.round((a - 0.115) / 0.07 * (DIVE_TINTS.length - 1))))];
					ctx.fillRect(tx * META - camX, ty * META - camY, META, META);
				}
			}
		}
		// connections
		for (const conn of this.connections) {
			const dir = conn.dir;
			const [ox, oy] = DIR_OFFSET(dir, lay, conn);
			const ccv = layer === 'bottom' ? conn.canvases.bottom : conn.canvases.top;
			blitVisible(ctx, ccv, ox * META - camX, oy * META - camY);
		}
	}
}

// draw only the part of `cv` that overlaps the 240x160 viewport (cv's top-left
// sits at screen-space offX/offY)
const DIVE_TINTS = Array.from({ length: 13 }, (_, i) => `rgba(6, 22, 66, ${(0.115 + i * 0.07 / 12).toFixed(3)})`);
function blitVisible(ctx, cv, offX, offY) {
	const sx = Math.max(0, -offX), sy = Math.max(0, -offY);
	const dx = Math.max(0, offX), dy = Math.max(0, offY);
	const w = Math.min(cv.width - sx, VIEW_W - dx), h = Math.min(cv.height - sy, VIEW_H - dy);
	if (w > 0 && h > 0) ctx.drawImage(cv, sx, sy, w, h, dx, dy, w, h);
}

// ---------- player ----------
const SPEED = 120; // px/s
const FRAMES = { DOWN_STILL: 0, UP_STILL: 1, LEFT_STILL: 2, DOWN_W1: 3, DOWN_W2: 4, UP_W1: 5, UP_W2: 6, LEFT_W1: 7, LEFT_W2: 8 };
const STILL = { down: FRAMES.DOWN_STILL, up: FRAMES.UP_STILL, left: FRAMES.LEFT_STILL, right: FRAMES.LEFT_STILL };
const TURNING = ['down', 'left', 'up', 'right'], STILL_SPIN = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const WALKS = { down: [FRAMES.DOWN_W1, FRAMES.DOWN_W2], up: [FRAMES.UP_W1, FRAMES.UP_W2], left: [FRAMES.LEFT_W1, FRAMES.LEFT_W2], right: [FRAMES.LEFT_W1, FRAMES.LEFT_W2] };
// mounts: which way a surf or dive sheet's frames look; `n` beats of `s` seconds; and the rise and fall of a diver
// (field_effect_helpers.c SpriteCB_UnderwaterSurfBlob: a pixel every four frames, four down and four up)
const MOUNT = { down: 0, up: 1, left: 2, right: 2 };
const rideBeat = (n, s) => STILL_SPIN ? 0 : Math.floor(performance.now() / 1000 / s) % n;
export const diveBob = () => { const t = rideBeat(8, 4 / 60); return t < 5 ? t : 8 - t; };
const DIRS = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
const JUMP_Y = [0, -2, -4, -6, -8, -9, -10, -10, -10, -9, -8, -7, -6, -4, -2, 0];

export class Player {
	constructor(world) {
		this.world = world;
		this.img = null;
		this.tx = 0; this.ty = 0;          // grid position (tiles)
		this.px = 0; this.py = 0;          // pixel position (top-left of tile)
		this.facing = 'down';
		this.elev = 0;                     // object elevation (FRLG/Emerald; see elevCompatible)
		this.moving = false;
		this.jumping = false;
		this.moveFrom = null; this.moveTo = null; this.moveT = 0; this.moveDist = META;
		this.moveOutcome = null;   // why the last step attempt did/didn't start
		this.canStep = null;       // set by main.js: may a NEW step begin right now?
		this.animT = 0; this.stepParity = 0;
		this.surfing = false; this.biking = false;
		// ground that moves you (forced_moves.js): has it hold of you, the way an arrow tile sent you, is this step its doing
		this.swept = false; this.spin = null; this.forced = null; this.brake = false;
	}

	async init() {
		this.img = await getImage(`${DATA}/sprites/red_normal.png`);
		// the real ride sheets (decomp; nine frames like the walk sheet, but 32 wide, not 16):
		// wired in draw() so biking and surfing show a proper mount instead of a
		// speed change and a plain blue ellipse. Best-effort — a missing sheet
		// falls back to the walk sprite (+ the drawn ellipse for surf).
		this.bikeImg = await getImage(`${DATA}/people/red_bike.png`).catch(() => null);
		this.surfImg = await getImage(`${DATA}/people/red_surf.png`).catch(() => null);
		this.diveImg = await getImage('fx/red_dive.png').catch(() => null);   // under water (tools/gen_diver.py)
	}

	setTile(tx, ty) {
		this.tx = tx; this.ty = ty;
		this.elev = 0;   // set down on a bridge you are at no height yet: you may walk off it either way
		this.px = tx * META; this.py = ty * META;
		this.moving = false; this.jumping = false;
		this.swept = false; this.spin = null; this.forced = null;   // set down here: you stand until you take a step
		// Landing on water means you are surfing, whatever you were doing before.
		// Johto and JohKanto shipped with no water behaviors at all, so their sea
		// routes were walkable floor; a save from before that fix can restore onto
		// open ocean, and without this the player is frozen there — every direction
		// out is water, and you cannot walk onto water.
		if (this.world?.isSurfable?.(tx, ty)) this.surfing = true;
		this.updateElevation();
	}
	// ObjectEventUpdateElevation: a multi-level cell (15) keeps the elevation you
	// arrived with — under a bridge or on top of it
	updateElevation() {
		const e = this.world?.elevationAt?.(this.tx, this.ty) ?? 0;
		if (e !== 15) this.elev = e;
	}

	/** Is this the water beneath a bridge? Its cell is the bridge's own (15), so only the height you came at tells. */
	underBridge() { return this.elev === 1 && this.world.elevationAt?.(this.tx, this.ty) === 15; }

	// Why the last attempted step did or did not start. A refusal that reports
	// nothing is indistinguishable from "no input arrived", which is exactly how a
	// frozen player can look healthy from outside: `moveOutcome` makes the
	// distinction observable (see gateReport/WATCHDOG 3 in main.js).
	tryMove(dir) {
		if (this.moving) { this.moveOutcome = 'busy'; return; }
		if (!this.forced?.lock) this.facing = dir;
		const [dx, dy] = DIRS[dir];
		const nx = this.tx + dx, ny = this.ty + dy;
		// ledge hop: entered tile OR current tile has a matching JUMP behavior; land 2 tiles out
		const hop = this.world.isLedge(nx, ny, dir) || this.world.isLedge(this.tx, this.ty, dir);
		if (hop) {
			const lx = this.tx + dx * 2, ly = this.ty + dy * 2;
			if (this.world.isPassable(lx, ly) && !(this.blocked && this.blocked(lx, ly))) {
				this.beginMove(lx, ly, META * 2, true);
				this.moveOutcome = 'hop';
				this.onHop?.();
				return;
			}
		}
		// diagonal stairs: where the way straight on is shut, the stair you stand on carries you up or down as you cross
		const stair = !this.surfing && this.world.stairStep?.(this.tx, this.ty, dir);
		if (stair && (!this.world.isPassable(nx, ny) || this.world.edgeBlocked(this.tx, this.ty, dir))) {
			if (!this.world.isPassable(...stair) || this.blocked?.(...stair)) { this.moveOutcome = 'bump'; this.onBump?.(...stair); return; }
			this.beginMove(...stair, META * 2, false);
			this.moveOutcome = 'stairs';
			return;
		}
		// while surfing, water is open sea; stepping ashore ends the ride
		const open = this.surfing
			? (this.world.isSurfable(nx, ny) || this.world.isPassable(nx, ny))
			: this.world.isPassable(nx, ny) && !this.world.isSurfable(nx, ny);
		if (!open) { this.moveOutcome = 'bump'; this.onBump?.(nx, ny); return; }   // walls thud too, not just blockers
		// a side wall along the edge between the two tiles (Crystal's ledge tops and sides): on foot only
		if (!this.surfing && this.world.edgeBlocked?.(this.tx, this.ty, dir)) { this.moveOutcome = 'bump'; this.onBump?.(nx, ny); return; }
		if (this.world.wallBetween?.(this.tx, this.ty, dir)) { this.moveOutcome = 'bump'; this.onBump?.(nx, ny); return; }
		// a cliff, or the side of a bridge. (A surfer lands wherever there is floor, and passes under a bridge.)
		if (!this.surfing && this.world.heightBlocked?.(this.tx, this.ty, dir, this.elev)) { this.moveOutcome = 'bump'; this.onBump?.(nx, ny); return; }
		if (!this.biking && this.world.tooSteep?.(nx, ny, dir)) { this.moveOutcome = 'slope'; this.onTooSteep?.(); return; }
		// a rail, or a bumpy slope: by BIKE only, and along it (bike_ground.js)
		const ride = this.surfing ? null : bikeStep(this.world, this.tx, this.ty, dx, dy, this.biking);
		if (ride === 'foot') { this.moveOutcome = 'rail'; this.onNeedsBike?.(nx, ny); return; }
		if (ride === 'across') { this.moveOutcome = 'bump'; this.onBump?.(nx, ny); return; }
		// a step the map itself refuses (Snowpoint Gym's icy stairs, until its ice is all cracked)
		if (this.stepRefused?.(nx, ny, dir)) { this.moveOutcome = 'bump'; this.onBump?.(nx, ny); return; }
		// a WATERFALL (MB_WATERFALL 0x13) is a current that pushes the surfer south
		// (ForcedMovement_PushedSouthByCurrent, FRLG + Emerald): you can ride it
		// down, never up or across it. Climbing is the WATERFALL field move's job,
		// with its badge check. Before this, holding UP surfed straight up Meteor
		// Falls without the Rain Badge.
		if (this.surfing && dir !== 'down' && this.world.behaviorAt(nx, ny) === 0x13) { this.moveOutcome = 'bump'; this.onBump?.(nx, ny); return; }
		// Sky Pillar's cracked floors give way underfoot — only the bike carries you
		// across. Where the map has a floor below (setholewarp, holes.js) you may
		// walk on and fall through, as on the GBA; anywhere else they stay a wall.
		if (this.world.isCrackedFloor(nx, ny) && !this.biking && !this.canFall?.()) { this.moveOutcome = 'cracked'; this.onBlockedCracked?.(); return; }
		if (this.blocked && this.blocked(nx, ny)) {
			// a Strength boulder in the way may be shoved one tile ahead; if it
			// moves, the player steps into the vacated tile
			if (this.pushBoulder && this.pushBoulder(nx, ny, dx, dy)) {
				this.beginMove(nx, ny, META, false);
				this.moveOutcome = 'push';
				return;
			}
			this.moveOutcome = 'blocked';
			this.onBump?.(nx, ny);
			return;
		}
		// a rotating gate's arm across the step (CheckForObjectEventCollision asks only
		// once nothing else is in the way): it turns and lets you through, or it can't
		if (this.gateBlocks && this.gateBlocks(dir, nx, ny)) { this.moveOutcome = 'gate'; this.onBump?.(nx, ny); return; }
		this.beginMove(nx, ny, META, ride === 'hop');
		this.moveOutcome = 'moved';
		if (ride === 'hop') this.onHop?.();
	}

	/** The ground's own move, before any key's: true if it carried the player a step (forced_moves.js). */
	sweep(held) {
		if (this.moving || (this.canStep && !this.canStep())) return false;
		const f = forcedMove(this, held);
		if (!f) return false;
		const bump = this.onBump, steep = this.onTooSteep;
		const needs = this.onNeedsBike; this.onNeedsBike = null;
		this.onBump = this.onTooSteep = null;   // (a wall ahead only gives you back control; it says nothing)
		this.forced = f;
		try { this.tryMove(f.dir); } finally { this.onBump = bump; this.onTooSteep = steep; this.onNeedsBike = needs; }
		if (!this.moving) { this.forced = null; this.spin = null; return false; }
		if (f.fresh) this.onSpin?.();
		return true;
	}

	beginMove(nx, ny, dist, jump) {
		this.moveFrom = [this.px, this.py];
		this.moveTo = [nx * META, ny * META];
		this.moveDist = dist;
		this.moveT = 0;
		this.moving = true; this.swept = true;
		this.jumping = jump;
		this.tx = nx; this.ty = ny;
		this.stepParity ^= 1;
	}

	update(dt, held) {
		this.animT += dt;
		if (this.moving) {
			// scripts move the PLAYER too (LOCALID_PLAYER), through the same cutscene
			// driver that borrows `moving` without setting moveFrom/moveTo — so an
			// interrupted scene can strand the player here exactly as it strands an NPC.
			// See the twin guard in npcs.js.
			if (!this.moveTo || !this.moveFrom) {
				this.px = this.tx * META; this.py = this.ty * META;
				this.moving = false; this.jumping = false; this.moveT = 0; this.forced = null;
				return;
			}
			// the bike is fastest; hold B / Shift to run at nearly double speed
			const pace = this.forced ? this.forced.pace : this.biking ? 2.2 : this.run ? 1.85 : 1;
			this.moveT += (SPEED * pace * dt) / this.moveDist;
			if (this.moveT >= 1) {
				// carry the sub-frame overshoot into the next tile: discarding it made
				// walk speed display-Hz dependent (a 120Hz phone walked ~3% faster)
				const spill = Math.min(this.moveT - 1, 0.5);
				const prevDist = this.moveDist;
				this.px = this.moveTo[0]; this.py = this.moveTo[1];
				this.moving = false; this.jumping = false; this.forced = null;
				this.updateElevation();
				// (under a bridge the sea goes on: ROUTE 110's, 119's, 120's. You came at the water's height, 1.)
				if (this.surfing && !this.world.isSurfable(this.tx, this.ty) && !this.underBridge()) this.surfing = false;
				// ...and the inverse, which is a rescue rather than a rule: Johto and
				// JohKanto shipped with no water behaviors at all, so their sea routes
				// were walkable floor and a save could be sitting in the middle of one.
				// Now that those tiles are water, standing on them without surfing is a
				// position you can never move out of.
				else if (!this.surfing && this.world.isSurfable(this.tx, this.ty)) this.surfing = true;
				this.onArrive?.();
				// keep walking if a key is held — but ONLY if arriving here did not
				// just start something. onArrive is where the wild-encounter roll, the
				// trainer sight line, warps and item pickups fire, so by the time it
				// returns a battle may already be up. Committing another step against
				// the stale `held` began a move that then froze mid-flight for the whole
				// battle (the tick stops updating the player while battle.blocking), and
				// completed the instant the battle ended — the player sliding one square
				// forward after every encounter. Flushing held keys on battle end cannot
				// fix that: the step is already begun, not key-driven.
				if (this.sweep(held) || (held && (!this.canStep || this.canStep()))) {
					if (!this.moving) this.tryMove(held);
					if (this.moving && spill > 0) {
						this.moveT = spill * prevDist / this.moveDist;
						this.px = this.moveFrom[0] + (this.moveTo[0] - this.moveFrom[0]) * this.moveT;
						this.py = this.moveFrom[1] + (this.moveTo[1] - this.moveFrom[1]) * this.moveT;
					}
				}
			} else {
				this.px = this.moveFrom[0] + (this.moveTo[0] - this.moveFrom[0]) * this.moveT;
				this.py = this.moveFrom[1] + (this.moveTo[1] - this.moveFrom[1]) * this.moveT;
			}
		} else if (!this.sweep(held) && held) {
			this.tryMove(held);
		}
	}

	// on the sea bed: you ride the POKeMON that took you down, wherever you go there
	get diving() { return !!this.world?.underwater; }
	// on a POKeMON's back, in the water or under it: nobody walks behind you
	get mounted() { return this.surfing || this.diving; }

	// the sprite sheet for the current mode: surf mount / bike / walk. Each ride
	// sheet draws the character ON the mount, so it replaces the walk sprite.
	rideImg() {
		return this.diving && this.diveImg ? this.diveImg
			: this.surfing ? (this.surfImg || this.img)
			: this.biking ? (this.bikeImg || this.img)
			: this.img;
	}

	draw(ctx, camX, camY) {
		if (!this.img || this.falling) return; // dropping through a cracked floor (holes.js)
		const sheet = this.rideImg();
		// only draw the fallback water ellipse when the real surf sheet is missing
		if (this.surfing && !this.surfImg) {
			const bob = Math.sin(this.animT * 4) * 1.2;
			ctx.fillStyle = 'rgba(40,90,160,0.85)';
			ctx.beginPath();
			ctx.ellipse(this.px - camX + 8, this.py - camY + 13 + bob, 9, 5, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = 'rgba(220,240,255,0.5)';
			ctx.beginPath();
			ctx.ellipse(this.px - camX + 8, this.py - camY + 15 + bob, 11, 3, 0, 0, Math.PI * 2);
			ctx.fill();
		}
		let frame;
		const facing = this.forced?.spin && !STILL_SPIN ? TURNING[Math.floor(this.animT * 15) % 4] : this.facing;   // round and round over the arrows' floor
		if (this.moving && !this.forced?.lock && !this.forced?.spin) {
			const seq = WALKS[facing];
			frame = this.moveT < 0.5 ? seq[this.stepParity] : STILL[facing];
		} else {
			frame = STILL[facing];
		}
		let y = this.py - 16 - camY;
		if (sheet === this.surfImg) frame = MOUNT[facing] * 2 + rideBeat(2, 0.4);   // two frames each way, by the clock: it rides the swell standing still too
		else if (sheet === this.diveImg) { frame = MOUNT[facing]; y += diveBob(); }
		if (this.jumping) y += JUMP_Y[Math.min(15, Math.floor(this.moveT * 16))];
		const x = this.px - camX;
		const mirror = facing === 'right';
		ctx.save();
		const fw = sheet === this.img ? 16 : 32, side = (fw - 16) / 2;   // a mount is two tiles wide, half a tile over each side of yours
		if (mirror) { ctx.translate(x + 16 + side, y); ctx.scale(-1, 1); }
		else ctx.translate(x - side, y);
		ctx.drawImage(sheet, frame * fw, 0, fw, 32, 0, 0, fw, 32);
		ctx.restore();
	}
}
