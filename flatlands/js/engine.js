// flatlands/js/engine.js — Flatlands' rules: one persistent world you dig and build in. (Plans/FLATLANDS_PLAN.md)
//
//   const s = E.newGame(seed)             a new character at the start of the seed's world
//   E.step(s, word)                       one tick (60 a second) with one input word (IN below)
//   E.snapshot(s) -> JSON, E.restore(j)   everything step() reads. The world is saved as its seed and the chunks
//                                         that changed, so a snapshot stays small; restore() makes the seed's world
//                                         again (kept in memory by seed) and lays the changes over it.
//   E.ENGINE                              { step, snapshot, restore } for site/plat/tape.js Run (exact resume)
//
// An input word is the buttons held, a hotbar slot picked, and where the cursor is, relative to the body:
//   IN.pack({ held: { left: true, use: true }, slot: 0 .. 10, ax, ay })     (ax, ay: pixels from the body's centre)
// Whole numbers only: the same seed and the same words give the same game on every browser.
//
// Stage 1 (this file so far): the body (move.js), the hotbar, mining with a pick, putting blocks down, the hammer's
// slopes and half blocks, trees that come down whole, sand that falls.
import { SUB, fdiv, clamp } from '../../site/plat/fixed.js';
import { Grid } from '../../site/plat/grid.js';
import { buttons } from '../../site/plat/tape.js';
import { T, K, KINDS, FULL, SLOPE_R, SLOPE_L, HALF, kindOf, shapeOf, cell, isSolid } from './tiles.js';
import { M, makePlayer, stepPlayer, grounded } from './move.js';
import { makeWorld, WORLD, layerAt } from './world.js';
import { ITEMS, START_KIT, SLOTS, HOTBAR, give, take } from './items.js';

export const RULES_REV = 1;   // the rules a game is played on (a saved game keeps its own)
export const FORMAT = 1;      // the snapshot's shape
const TS = T * SUB;
export const VIEW_W = 640, VIEW_H = 360;   // the camera is far out (plan section 0)
export const DAY = 24 * 60 * 60;           // ticks in a day and a night (24 minutes)
export const R = Object.freeze({
	REACH: 5 * T + 8,     // px from the body's centre to the middle of a tile the hands can work on
	PLACE_EVERY: 7,       // ticks between blocks while Use is held
	FALL_EVERY: 3,        // ticks between a falling tile's steps
	AIM: 4,               // the cursor is kept to steps of 4 px
});

export const BUTTONS = ['left', 'right', 'up', 'down', 'jump', 'use', 'alt', 'hook', 'prev', 'next', 'heal'];
export const B = buttons(BUTTONS);
/** The input word: buttons (12 bits), a hotbar slot to pick (0 = none, 1 .. 10), the cursor in steps of 4 px (-127 .. 127 each way). */
export const IN = Object.freeze({
	pack({ held = {}, mask, slot = 0, ax = 0, ay = 0 } = {}) {
		const qx = clamp(Math.round(ax / R.AIM), -127, 127) + 128, qy = clamp(Math.round(ay / R.AIM), -127, 127) + 128;
		return (mask === undefined ? B.pack(held) : mask) + clamp(slot, 0, HOTBAR) * 4096 + qx * 65536 + qy * 16777216;
	},
	unpack(word) {
		const mask = word % 4096, slot = fdiv(word, 4096) % 16, qx = fdiv(word, 65536) % 256, qy = fdiv(word, 16777216) % 256;
		return { mask, slot, ax: qx ? (qx - 128) * R.AIM : 0, ay: qy ? (qy - 128) * R.AIM : 0 };   // (a bare mask: the cursor on the body)
	},
});

// ---------------------------------------------------------------- the world of a seed, kept by seed
const bases = new Map();
function baseWorld(seed) {
	let w = bases.get(seed);
	if (!w) { w = makeWorld(seed); bases.set(seed, w); if (bases.size > 2) bases.delete(bases.keys().next().value); }
	return w;
}
const CHUNK = 16;   // tiles a side: small chunks, so a change saves little and redraws little
const gridsOf = (w) => ({
	tiles: Grid.from(w.w, w.h, w.tiles, { outside: K.bedrock, chunk: CHUNK }),
	walls: Grid.from(w.w, w.h, w.walls, { chunk: CHUNK }),
	liquid: Grid.from(w.w, w.h, w.liquid, { chunk: CHUNK }),
});

/**
 * A new game. opts.world: a hand-made world { w, h, tiles, walls, liquid, spawn } instead of the seed's (tests, the
 * training ground); such a game saves every chunk.
 */
export function newGame(seed, opts = {}) {
	seed >>>= 0;
	const w = opts.world || baseWorld(seed), g = gridsOf(w);
	const s = {
		v: FORMAT, rev: opts.rev || RULES_REV, gen: w.gen || 0, seed, custom: opts.world ? 1 : 0,
		t: 0, prev: 0,
		w: w.w, h: w.h, tiles: g.tiles, walls: g.walls, liquid: g.liquid,
		dirty: { tiles: new Set(), walls: new Set(), liquid: new Set() },
		spawn: { x: w.spawn.x, y: w.spawn.y },
		p: makePlayer(w.spawn.x, w.spawn.y),
		inv: new Array(SLOTS).fill(null), sel: 0,
		mine: { x: -1, y: -1, work: 0 },   // the tile being mined, and the work done on it
		useCd: 0,
		falling: [],                        // cells (y * w + x) of loose tiles that may drop, kept sorted
		aim: { x: 0, y: 0, tx: 0, ty: 0, ok: 0 },   // the cursor this tick: px from the body's centre, its tile, and is that in reach
		stats: { mined: 0, placed: 0 },
		cam: { x: 0, y: 0 },
		world: w,                           // (the generated world's places: not saved, made again from the seed)
	};
	if (opts.world) for (const k of ['tiles', 'walls', 'liquid']) for (let i = 0; i < s[k].chunks.length; i++) s.dirty[k].add(i);
	for (const [key, n] of START_KIT) give(s.inv, key, n);
	s.cam = camTarget(s, s.cam, 1);
	return s;
}

// ---------------------------------------------------------------- the grid, with its changes remembered
const mark = (s, which, x, y) => { const g = s[which]; s.dirty[which].add(fdiv(y, g.cs) * g.cw + fdiv(x, g.cs)); };
export function setTile(s, x, y, c) {
	if (!s.tiles.inb(x, y) || s.tiles.get(x, y) === c) return;
	s.tiles.set(x, y, c); mark(s, 'tiles', x, y);
}
export function setWall(s, x, y, v) { if (s.walls.inb(x, y) && s.walls.get(x, y) !== v) { s.walls.set(x, y, v); mark(s, 'walls', x, y); } }
const wake = (s, x, y) => { if (!s.tiles.inb(x, y) || !KINDS[kindOf(s.tiles.get(x, y))].falls) return; const c = y * s.w + x; let i = 0; while (i < s.falling.length && s.falling[i] < c) i++; if (s.falling[i] !== c) s.falling.splice(i, 0, c); };

export const bodyCentre = (p) => ({ x: (p.x + (M.W >> 1)) >> 8, y: (p.y + (M.H >> 1)) >> 8 });   // px
/** Where the view's top-left corner wants to be (px), eased. */
export function camTarget(s, cam, ease) {
	const c = bodyCentre(s.p), wantX = clamp(c.x - (VIEW_W >> 1), 0, s.w * T - VIEW_W), wantY = clamp(c.y - (VIEW_H >> 1) - 20, 0, s.h * T - VIEW_H);
	const stepTo = (from, to) => { const d = to - from; return ease <= 1 || d === 0 ? to : from + (Math.abs(d) < ease ? Math.sign(d) : Math.trunc(d / ease)); };
	return { x: stepTo(cam.x, wantX), y: stepTo(cam.y, wantY) };
}

// ---------------------------------------------------------------- hands: mining, building, the hammer
/** Does a body's box overlap tile (tx, ty)? */
const bodyOn = (p, tx, ty) => p.x < (tx + 1) * TS && tx * TS < p.x + M.W && p.y < (ty + 1) * TS && ty * TS < p.y + M.H;
/** Something to build against: a tile beside it, or a wall behind it. */
const anchored = (s, x, y) => s.walls.get(x, y) !== 0 || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => s.tiles.inb(x + dx, y + dy) && kindOf(s.tiles.get(x + dx, y + dy)) !== 0);

/** Breaks the tile at (x, y): it goes to the pack, and what leaned on it comes down. */
export function breakTile(s, x, y) {
	const c = s.tiles.get(x, y), k = KINDS[kindOf(c)];
	if (!k.id || k.tier >= 9) return false;
	setTile(s, x, y, 0); s.stats.mined++;
	if (k.drop) give(s.inv, k.drop, 1);
	settle(s, x, y);
	return true;
}
/** What stood on, hung from or grew out of the tile that went from (x, y). */
function settle(s, x, y) {
	// a tree comes down whole: the trunk above and its leaves
	if (kindOf(s.tiles.get(x, y - 1)) === K.log) {
		let top = y - 1;
		while (kindOf(s.tiles.get(x, top)) === K.log) { setTile(s, x, top, 0); give(s.inv, 'wood', 1); top--; }
		for (let dy = -5; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (kindOf(s.tiles.get(x + dx, top + 1 + dy)) === K.leaves) setTile(s, x + dx, top + 1 + dy, 0);
	}
	for (let yy = y - 1; kindOf(s.tiles.get(x, yy)) === K.cactus; yy--) { setTile(s, x, yy, 0); give(s.inv, 'cactus', 1); }
	for (let yy = y + 1; kindOf(s.tiles.get(x, yy)) === K.vine; yy++) setTile(s, x, yy, 0);
	wake(s, x, y - 1);
}

function hands(s, held, hit) {
	const p = s.p, c = bodyCentre(p), a = s.aim;
	a.tx = fdiv(c.x + a.x, T); a.ty = fdiv(c.y + a.y, T);
	const dx = a.tx * T + (T >> 1) - c.x, dy = a.ty * T + (T >> 1) - c.y;
	a.ok = dx * dx + dy * dy <= R.REACH * R.REACH && s.tiles.inb(a.tx, a.ty) ? 1 : 0;
	if (s.useCd > 0) s.useCd--;
	const slot = s.inv[s.sel], it = slot ? ITEMS[slot.k] : null, here = s.tiles.get(a.tx, a.ty), kind = KINDS[kindOf(here)];
	let mining = false;
	if (held('use') && it && a.ok) {
		if (it.tool === 'pick') {
			if (kind.id && kind.tier <= it.tier && !kind.thing) {
				if (s.mine.x !== a.tx || s.mine.y !== a.ty) s.mine = { x: a.tx, y: a.ty, work: 0 };
				s.mine.work += it.power; mining = true;
				if (s.mine.work >= kind.hard) { breakTile(s, a.tx, a.ty); s.mine = { x: -1, y: -1, work: 0 }; }
			} else if (kind.thing && (kind.key === 'shard' || kind.key === 'star') && hit('use')) breakTile(s, a.tx, a.ty);
		} else if (it.tool === 'hammer') {
			if (hit('use') && isSolid(here) && !kind.ore && kind.tier < 9) {
				const next = [SLOPE_R, SLOPE_L, HALF, FULL][shapeOf(here)];
				// (a cut never closes on the body: cutting only takes rock away, and FULL is refused under your feet)
				if (!(next === FULL && bodyOn(p, a.tx, a.ty))) setTile(s, a.tx, a.ty, cell(kindOf(here), next));
			}
		} else if (it.place && s.useCd === 0) {
			const put = KINDS[it.place];
			if (here === 0 && s.liquid.get(a.tx, a.ty) === 0 && anchored(s, a.tx, a.ty) && !(put.solid && bodyOn(p, a.tx, a.ty)) && take(s.inv, s.sel, 1)) {
				setTile(s, a.tx, a.ty, it.place); s.stats.placed++; s.useCd = R.PLACE_EVERY;
				wake(s, a.tx, a.ty);
			}
		}
	}
	if (!mining && s.mine.work > 0) s.mine = { x: -1, y: -1, work: 0 };   // (letting go, or looking away, loses the work done)
}

/** Loose tiles (sand, ash) with nothing under them drop a tile at a time; what was on top of them follows. */
function fall(s) {
	if (!s.falling.length || s.t % R.FALL_EVERY) return;
	const next = [];
	for (let i = s.falling.length - 1; i >= 0; i--) {   // (lowest first: a column drops together)
		const c = s.falling[i], x = c % s.w, y = (c - x) / s.w, v = s.tiles.get(x, y);
		if (!KINDS[kindOf(v)].falls) continue;
		if (y + 1 < s.h && s.tiles.get(x, y + 1) === 0 && !bodyOn(s.p, x, y + 1)) {
			setTile(s, x, y, 0); setTile(s, x, y + 1, cell(kindOf(v)));
			next.push(c + s.w);
			if (KINDS[kindOf(s.tiles.get(x, y - 1))].falls) next.push(c - s.w);
		}
	}
	s.falling = [...new Set(next)].sort((a, b) => a - b);
}

// ---------------------------------------------------------------- a tick
export function step(s, word) {
	const inp = IN.unpack(word), m = inp.mask, prev = s.prev % 4096;
	const held = (b) => !!(m & B.bit[b]), hit = (b) => !!(m & B.bit[b]) && !(prev & B.bit[b]);
	s.prev = word; s.t++;
	if (inp.slot) s.sel = inp.slot - 1;
	if (hit('next')) s.sel = (s.sel + 1) % HOTBAR;
	if (hit('prev')) s.sel = (s.sel + HOTBAR - 1) % HOTBAR;
	s.aim.x = inp.ax; s.aim.y = inp.ay;
	stepPlayer(s.p, { g: s.tiles, liquid: (x, y) => s.liquid.get(x, y) }, held, hit);
	// (the world's edge: bedrock all round, and no body past it)
	s.p.x = clamp(s.p.x, 0, s.w * TS - M.W);
	hands(s, held, hit);
	fall(s);
	s.cam = camTarget(s, s.cam, 8);
}

// ---------------------------------------------------------------- saving
export function snapshot(s) {
	const chunks = (which) => { const out = {}; for (const i of [...s.dirty[which]].sort((a, b) => a - b)) out[i] = s[which].chunkSnap(i); return out; };
	return {
		v: s.v, rev: s.rev, gen: s.gen, seed: s.seed, custom: s.custom, t: s.t, prev: s.prev,
		size: s.custom ? { w: s.w, h: s.h } : null, spawn: { ...s.spawn },
		p: { ...s.p }, inv: s.inv.map((x) => (x ? { k: x.k, n: x.n } : null)), sel: s.sel,
		mine: { ...s.mine }, useCd: s.useCd, falling: s.falling.slice(), aim: { ...s.aim }, stats: { ...s.stats }, cam: { ...s.cam },
		tiles: chunks('tiles'), walls: chunks('walls'), liquid: chunks('liquid'),
	};
}
export function restore(j) {
	if (!j || j.v !== FORMAT) throw new Error('flatlands: a save of format ' + (j && j.v) + ', this reads ' + FORMAT);
	if (!j.custom && j.gen !== WORLD.GEN) throw new Error('flatlands: a world of generator ' + j.gen + ', this makes ' + WORLD.GEN);
	const w = j.custom ? null : baseWorld(j.seed);
	const g = w ? gridsOf(w) : { tiles: new Grid(j.size.w, j.size.h, { outside: K.bedrock, chunk: CHUNK }), walls: new Grid(j.size.w, j.size.h, { chunk: CHUNK }), liquid: new Grid(j.size.w, j.size.h, { chunk: CHUNK }) };
	const s = {
		v: j.v, rev: j.rev, gen: j.gen, seed: j.seed, custom: j.custom, t: j.t, prev: j.prev,
		w: g.tiles.w, h: g.tiles.h, tiles: g.tiles, walls: g.walls, liquid: g.liquid,
		dirty: { tiles: new Set(), walls: new Set(), liquid: new Set() },
		spawn: { ...j.spawn }, p: { ...j.p }, inv: j.inv.map((x) => (x ? { k: x.k, n: x.n } : null)), sel: j.sel,
		mine: { ...j.mine }, useCd: j.useCd, falling: j.falling.slice(), aim: { ...j.aim }, stats: { ...j.stats }, cam: { ...j.cam },
		world: w,
	};
	for (const which of ['tiles', 'walls', 'liquid']) for (const k of Object.keys(j[which] || {})) { s[which].chunkLoad(+k, j[which][k]); s.dirty[which].add(+k); }
	return s;
}
export const ENGINE = Object.freeze({ step, snapshot, restore });

// ---------------------------------------------------------------- words for the page
const REGION_NAME = { greenreach: 'The Greenreach', saltdunes: 'Saltdunes', frostmere: 'Frostmere', mirewood: 'The Mirewood' };
/** Where the body is, in words. */
export function place(s) {
	const c = bodyCentre(s.p), tx = fdiv(c.x, T), ty = fdiv(c.y, T);
	if (!s.world) return 'The training ground';
	const layer = layerAt(s.world, tx, ty), wi = s.world.wither;
	if (layer === 'ashen') return 'The Ashen Depths';
	if (layer === 'underdeep') return 'The Underdeep';
	if (layer === 'sky') return 'The sky';
	return tx >= wi.x0 && tx <= wi.x1 ? 'The Withering' : REGION_NAME[s.world.regionAt(tx)];
}
/** The hour of the day, 0 .. 23 (a new game starts at 8 in the morning). */
export const hour = (s) => (fdiv((s.t % DAY) * 24, DAY) + 8) % 24;
export const onGround = (s) => grounded(s.p, s.tiles);
export { ITEMS, HOTBAR, SLOTS, M, T, WORLD };
