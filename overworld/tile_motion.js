// tile_motion.js — the ground that moves: water, flowers, lava, torches, a dome's lights.
//
// The GBA and the GBC swap TILES in video memory on a timer, and every block drawn with them moves at once. A map here is
// drawn once into canvases (engine.js renderSection) from the still sheets; before each frame is shown, the squares you can
// see whose block holds a moving tile are drawn again when that tile's picture has changed (World.moveTiles -> moveCells).
//
// One file a tileset: data/tilesets/<stem>_anim.json, listed in anim_index.json (tools/gen_tile_motion.py and its fellows,
// packed by tools/tile_motion_kit.py): groups (tiles that swap pictures) and recolour (palettes that change colour).
// A set without one stands still. One clock for every map, so neighbours stay in step across a seam.

const TILE = 8, META = 16, BLOCK_MASK = 0x3FF, COVERED = 1;
// the store of drawn blocks: pages of 8 x 8, a canvas a layer (small ones: a canvas written and then read is copied whole)
const ROW = 8, PAGE = ROW * ROW, SLOTS = PAGE * 24;
const NEW_MS = 3, NEW_FILLS = 3;   // new looks of blocks are made for so many ms of a frame (one always), and so many fills for a run of one; the rest a frame later
const ASK_AGAIN = 60000;           // ms until a list of the files that could not be had is asked for again

/** The clock of everything that moves, in ms. A test sets `at` to a time and it stands there; null: the real one. */
export const tileClock = { at: null, now() { return this.at ?? performance.now(); } };
const frame = { t: null, until: 0 };   // the time all maps in sight share for their new looks
const calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
/** Has the player asked for less motion? (asked anew each time: it can change while you play) */
export const standStill = () => !!calm?.matches;

/** The picture a group (or a palette) shows at clock time t. */
export function frameAt(g, t) {
	const n = g.order.length;
	return g.order[((Math.floor((t - g.phase) / g.ms) % n) + n) % n];
}
/** base64 -> one colour number a pixel, the left pixel of each byte in its high half (as _pal.json's idx) */
export function unpack(text) {
	const raw = atob(text), out = new Uint8Array(raw.length * 2);
	for (let i = 0; i < raw.length; i++) { const b = raw.charCodeAt(i); out[i * 2] = b >> 4; out[i * 2 + 1] = b & 15; }
	return out;
}
/** `not`: what a block may not do (its behaviour) for the group to move in it: the pond's one blue tile is the sky too. */
const BEHAVIOUR = 0x1FF, leaves = (g, attr) => !!g.not?.includes(attr & BEHAVIOUR);
const rgbOf = hex => [1, 3, 5].map(k => parseInt(hex.slice(k, k + 2), 16));

const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** What moves in one pair of tilesets. `ts` is engine.js's bundle, `files` [primary's, secondary's] { anim, pal } (either may
 *  be null), `engine` { blockOf(ts, id), drawBlock(cb, ct, ts, id, dx, dy, swap) }. */
export class TileMotion {
	constructor(ts, files, engine) {
		this.ts = ts; this.engine = engine;
		this.sides = [ts.primary, ts.secondary].map((sheet, i) => ({ sheet, anim: files[i]?.anim || null, pal: files[i]?.pal || null, groupOf: new Map() }));
		this.movers = [];        // groups first, then palettes
		this.recolour = new Map();   // palette -> its mover's place in the list
		this.sides.forEach((s, side) => {
			s.pals = s.pal?.pals || s.anim?.pals || null;
			for (const g of s.pals && s.sheet && s.anim?.groups || []) {
				// tiles the sheet has no picture of (SOOTOPOLIS GYM's side falls) show the first even when all stands still
				const m = { g, side, k: this.movers.length, rest: g.at + g.n > s.sheet.tilesPerBand ? g.order[0] : -1, px: null, films: new Map() };
				for (let t = g.at; t < g.at + g.n; t++) s.groupOf.set(t, m);
				this.movers.push(m);
			}
		});
		this.sides.forEach((s, side) => {
			for (const g of s.pals && s.sheet && s.anim?.recolour || []) {
				this.recolour.set(g.pal, this.movers.length);
				this.movers.push({ g, side, k: this.movers.length, rest: -1 });
			}
		});
		this.frames = this.movers.map(() => -1);   // -1: as the still sheet has it
		this.v = 0; this.time = null; this.still = null;
		this.blocks = [];        // block -> undefined (not looked at yet), null (stands still), or { movers, bottom, top, v, stamp }
		this.pages = []; this.slots = new Map(); this.fills = new Map(); this.made = 0; this.until = Infinity; this.sew = 0;
		this.now = null;         // the block being drawn
		this.swap = (side, tile, pal, quarter) => this.tile(side, tile, pal, quarter);
	}

	/** Set the clock. `v` goes up only when some picture has changed. */
	tick(t, still) {
		if (this.time === t && this.still === still) return;
		if (frame.t !== t) { frame.t = t; frame.until = performance.now() + NEW_MS; }
		this.time = t; this.still = still; this.made = 0; this.until = still || tileClock.at !== null ? Infinity : frame.until; this.sew = NEW_FILLS;
		let changed = false;
		for (const m of this.movers) {
			const f = still ? m.rest : frameAt(m.g, t);
			if (this.frames[m.k] !== f) { this.frames[m.k] = f; changed = true; }
		}
		if (changed) this.v++;
	}

	/** The colours of a side's tiles in palette `pal`, as the pair shares them (engine.js applySharedPalettes sets `lent`). */
	colours(side, pal) {
		const s = this.sides[side], [a, b] = s.sheet.lent || [0, 0];
		return (pal >= a && pal < b ? this.sides[1 - side].pals : s.pals)?.[pal]?.map(rgbOf);
	}
	recolourOf(side, pal) {
		const k = this.recolour.get(pal); if (k === undefined) return null;
		const m = this.movers[k], [a, b] = this.sides[side].sheet.lent || [0, 0];
		return m.side === side || (pal >= a && pal < b) ? m : null;   // (a pair that shares no palettes: only the set's own tiles)
	}

	/** The moving parts of a block, or null. */
	block(id) {
		let b = this.blocks[id];
		if (b !== undefined) return b;
		b = null;
		const { tiles, attr } = this.engine.blockOf(this.ts, id);
		const covered = ((attr & 0x60000000) >>> 29) === COVERED, count = this.ts.primaryTileCount;
		for (let i = 0; tiles && i < 8; i++) {
			if (!tiles[i] && !(i < 4 && this.ts.tile0)) continue;
			const index = tiles[i] & 0x3FF, side = index < count ? 0 : 1; if (!this.sides[side].sheet) continue;
			const has = [this.sides[side].groupOf.get(index - side * count), this.recolourOf(side, tiles[i] >> 12 & 15)].filter(m => m && !leaves(m.g, attr)); if (!has.length) continue;
			b ||= { id, movers: [], bottom: false, top: false, v: -1, stamp: 0 };
			for (const m of has) if (!b.movers.includes(m)) b.movers.push(m);
			if (i < 4 || covered) b.bottom = true; else b.top = true;
		}
		return this.blocks[id] = b;
	}
	/** Which pictures a block shows now, as one number. 0: the still sheet's. */
	stampOf(b) {
		if (b.v !== this.v) {
			b.v = this.v; b.stamp = 0;
			for (const m of b.movers) b.stamp = b.stamp * ((m.g.places?.[0] || m.g.frames).length + 1) + this.frames[m.k] + 1;
		}
		return b.stamp;
	}

	/** Where drawTileTo finds a tile's picture now: { img, sx, sy }, or null for the sheet's own. */
	tile(side, tile, pal, quarter) {
		const s = this.sides[side], m = s.groupOf.get(tile), r = this.recolourOf(side, pal);
		let f = m && this.now.movers.includes(m) ? this.frames[m.k] : -1; const c = r ? this.frames[r.k] : -1;
		if (f < 0 && c < 0) return null;
		if (f < 0) {
			const per = s.sheet.img.width / TILE, at = tile % s.sheet.tilesPerBand;
			return { img: this.band(r, side, pal, c), sx: at % per * TILE, sy: Math.floor(at / per) * TILE };
		}
		if (m.g.places) f = m.g.places[quarter][f];   // the same tile four times in a block, and not the same picture
		const film = this.film(m, side, pal, r, c);
		return film && { img: film, sx: (tile - m.g.at) * TILE, sy: f * TILE };
	}
	/** Every picture of a group in one palette: a tile a column, a picture a row. */
	film(m, side, pal, r, c) {
		const key = pal + (c < 0 ? 0 : (c + 1) * 16);
		if (!m.films.has(key)) {
			const cols = c < 0 ? this.colours(side, pal) : r.g.frames[c].map(rgbOf);
			m.px ||= m.g.frames.map(unpack);
			const n = m.g.n, w = n * TILE;
			m.films.set(key, cols ? paint(w, m.px.length * TILE, cols, (x, y) => m.px[y >> 3][(x >> 3) * 64 + (y & 7) * 8 + (x & 7)]) : null);
		}
		return m.films.get(key);
	}
	/** A whole band of a sheet in a palette's changed colours. */
	band(r, side, pal, c) {
		r.bands ||= new Map();
		const key = side * 64 + c;
		if (!r.bands.has(key)) {
			const s = this.sides[side], w = s.sheet.img.width, h = s.sheet.bandH;
			const px = s.pal?.w === w && s.pal.h === h ? unpack(s.pal.idx) : byColour(s.sheet.img, pal * h, w, h, this.colours(side, pal));
			r.bands.set(key, paint(w, h, r.g.frames[c].map(rgbOf), (x, y) => px[y * w + x]));
		}
		return r.bands.get(key);
	}

	/** The place in the store of a block as it is now, put together the first time; -1: not in this frame any more. */
	slotOf(b, stamp) {
		const key = b.id + stamp * 1024;
		let slot = this.slots.get(key); if (slot !== undefined) return slot;
		if ((this.made && performance.now() > this.until) || this.slots.size >= SLOTS) return -1;
		this.made++;
		slot = this.slots.size; this.slots.set(key, slot);
		const [x, y] = placeOf(slot), page = this.pages[Math.floor(slot / PAGE)] ||= newPage();
		this.now = b;
		this.engine.drawBlock(page.cb, page.ct, this.ts, b.id, x, y, this.swap);
		return slot;
	}
	/** Before a section is looked at: start the store anew when it could run full. */
	makeRoom(squares) {
		if (!this.slots.size || this.slots.size + squares <= SLOTS) return;
		this.slots.clear(); this.fills.clear(); this.pages = [];
	}
	/** Draw a block as it is now on `run` squares from (dx, dy) on, only in the layers that move. */
	draw(slot, b, cb, ct, dx, dy, run) {
		if (b.bottom) this.lay('bottom', slot, cb, dx, dy, run);
		if (b.top) this.lay('top', slot, ct, dx, dy, run);
	}
	lay(layer, slot, ctx, dx, dy, run) {
		const from = this.pages[Math.floor(slot / PAGE)][layer], [sx, sy] = placeOf(slot), key = layer + slot;
		ctx.clearRect(dx, dy, run * META, META);
		// open sea: one fill for the whole run (a pattern starts at the canvas' corner, and so do the squares)
		let fill = run > 3 && this.fills.get(key);
		if (run > 3 && !fill && this.sew-- > 0) {
			const c = canvasOf(META, META); c.getContext('2d').drawImage(from, sx, sy, META, META, 0, 0, META, META);
			this.fills.set(key, fill = ctx.createPattern(c, 'repeat'));
		}
		if (fill) { ctx.fillStyle = fill; ctx.fillRect(dx, dy, run * META, META); return; }
		for (let i = 0; i < run; i++) ctx.drawImage(from, sx, sy, META, META, dx + i * META, dy, META, META);
	}
}
const placeOf = slot => [slot % ROW * META, Math.floor(slot % PAGE / ROW) * META];
function newPage() {
	const bottom = canvasOf(ROW * META, ROW * META), top = canvasOf(ROW * META, ROW * META);
	return { bottom, top, cb: bottom.getContext('2d'), ct: top.getContext('2d') };
}
function paint(w, h, cols, at) {
	const c = canvasOf(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
	for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) {
		const v = at(x, y); if (!v) continue;   // colour 0 is transparent
		const col = cols[v]; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
	}
	g.putImageData(im, 0, 0);
	return c;
}
// a set without _pal.json (Crystal's): the colour numbers of a band, read back from its picture
function byColour(img, y0, w, h, cols) {
	const c = canvasOf(w, h), g = c.getContext('2d'); g.drawImage(img, 0, y0, w, h, 0, 0, w, h);
	const d = g.getImageData(0, 0, w, h).data, out = new Uint8Array(w * h);
	for (let i = 0; i < out.length; i++) if (d[i * 4 + 3]) out[i] = Math.max(0, (cols || []).findIndex((k, n) => n && k[0] === d[i * 4] && k[1] === d[i * 4 + 1] && k[2] === d[i * 4 + 2]));
	return out;
}

// ---------- the drawn maps ----------
const drawn = new WeakMap();   // a section's canvases -> { stamps (a square's stamp; 0: the still sheet's), v, box }
/** Bring the squares x0..x1, y0..y1 of a drawn section up to date. `rows` is its live grid. */
export function moveCells(motion, canvases, rows, w, h, x0, y0, x1, y1) {
	x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(w - 1, x1); y1 = Math.min(h - 1, y1);
	if (x0 > x1 || y0 > y1) return 0;
	let d = drawn.get(canvases);
	if (!d) drawn.set(canvases, d = { stamps: new Float64Array(w * h), v: -1, box: null, cb: canvases.bottom.getContext('2d'), ct: canvases.top.getContext('2d') });
	if (d.v === motion.v && d.box && d.box[0] === x0 && d.box[1] === y0 && d.box[2] === x1 && d.box[3] === y1) return 0;
	d.v = motion.v; d.box = [x0, y0, x1, y1];
	motion.makeRoom((x1 - x0 + 1) * (y1 - y0 + 1));
	let n = 0; const runs = [];   // drawn only once all new looks are in the store: see its pages
	for (let y = y0; y <= y1; y++) {
		const row = rows[y]; if (!row) continue;
		for (let x = x0; x <= x1; x++) {
			if (row[x] == null) continue;
			const id = row[x] & BLOCK_MASK, b = motion.block(id); if (!b) continue;
			const s = motion.stampOf(b); if (d.stamps[y * w + x] === s) continue;
			const slot = motion.slotOf(b, s); if (slot < 0) { d.box = null; continue; }   // next frame
			const from = x;
			do { d.stamps[y * w + x] = s; x++; } while (x <= x1 && row[x] != null && (row[x] & BLOCK_MASK) === id && d.stamps[y * w + x] !== s);
			n += x - from;
			runs.push([slot, b, from * META, y * META, x - from]); x--;
		}
	}
	for (const [slot, b, x, y, run] of runs) motion.draw(slot, b, d.cb, d.ct, x, y, run);
	return n;
}
/** A square has just been drawn anew from the still sheet (World.setMetatile). */
export function cellRedrawn(canvases, i) {
	const d = drawn.get(canvases);
	if (d) { d.stamps[i] = 0; d.box = null; }
}

// ---------- the files ----------
let index = null, lostAt = 0;   // the list of the sets that move, and when it last could not be had (0: it is here)
const pairs = new Map();   // "game|primary|secondary" -> what moves in it (or null), for the last few pairs
/** What moves in a pair of tilesets, or null. Never throws: a file that cannot be had leaves the ground still.
 *  `read(file)` gives a parsed file of data/tilesets, `stems` are the two sets' names there. */
export function motionOf(key, ts, stems, read, engine) {
	if (!pairs.has(key)) {
		const quiet = p => p.catch(() => { pairs.delete(key); return null; });   // asked for again at the next map
		if (lostAt && performance.now() - lostAt > ASK_AGAIN) { index = null; lostAt = 0; }
		index ||= read('anim_index.json').then(a => new Set(a)).catch(() => { lostAt = performance.now() || 1; return new Set(); });
		pairs.set(key, index.then(async have => {
			if (lostAt || [ts.primary, ts.secondary].some(s => s && !s.metatiles)) pairs.delete(key);   // (blocks that did not come: not kept for the next map)
			if (!stems.some(s => s && have.has(s))) return null;
			const files = await Promise.all(stems.map(async s => s ? { anim: have.has(s) ? await quiet(read(s + '_anim.json')) : null, pal: await engine.palettes(s) } : null));
			const m = new TileMotion(ts, files, engine);
			return m.movers.length ? m : null;
		}).catch(e => { pairs.delete(key); console.warn('[tile_motion]', key, e); return null; }));
		if (pairs.size > 8) pairs.delete(pairs.keys().next().value);
	}
	return pairs.get(key);
}
