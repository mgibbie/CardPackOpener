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
// Stage 1: the body (move.js), the hotbar, mining with a pick, putting blocks down, the hammer's slopes and half
// blocks, trees that come down whole, sand that falls.
// Stage 3: health, harm, death and the day (vitals.js); creatures, blades and bows (creatures.js); accessories
// that change how the body moves (move.js reads gearOf()) and the grappling hook (hook.js).
// Stage 4: liquids that flow (liquid.js): a tile that changes wakes the liquid beside it.
// Stage 5: rooms that are homes (room.js) and the people who move into them (npc.js).
// The first boss, the Bramble Hart (boss.js): it comes by night, or to an antler charm used from the hand.
// Stage 2: the pack, chests, what is worn and crafting (pack.js: these come in as ACTION WORDS); walls put up and
// taken down; doors; furniture, which a hammer takes up in one blow.
//   Use on a chest or a door works it (a chest opens, a door swings) unless a hammer is in hand. Alt always does.
import { SUB, fdiv, clamp } from '../../site/plat/fixed.js';
import { Grid } from '../../site/plat/grid.js';
import { buttons } from '../../site/plat/tape.js';
import { T, K, KINDS, FULL, SLOPE_R, SLOPE_L, HALF, kindOf, shapeOf, cell, isSolid } from './tiles.js';
import { M, makePlayer, stepPlayer, grounded, boxHits } from './move.js';
import { makeWorld, WORLD, layerAt, moonsilverCells, dawnstoneCells } from './world.js';
import { ITEMS, WALL_ITEM, WORN_SLOTS, START_KIT, SLOTS, HOTBAR, give, take } from './items.js';
import { isAct, apply, openChest, tendChest, chestAt, defence, canCraft, nearStation, act, OPS, SLOT } from './pack.js';
import { RECIPES } from './craft.js';
import { H, newHook, stepHook, hookWorn } from './hook.js';
import { MOBS, C, spawnMob, stepMobs, attack, hitMob, kindFor, redMoon } from './creatures.js';
import { L, stir, setLiquid, stepLiquid, volume } from './liquid.js';
import { N, FOLK, newFolk, stepFolk, folkAt, folkNear, tendTalk, tip, housing, findHome } from './npc.js';
import { STOCK, WORTH, canBuy, trades, talkingTo } from './shop.js';
import { roomAt, WHY, ROOM } from './room.js';
import { HART, BLIGHT, WYRM, newBoss, stepBoss, callHart, hartOf, bossOf, blightOf, callBlight, heartBroken, wyrmOf, callWyrm } from './boss.js';
import { MARKS } from './marks.js';
import { TINKER, COMBOS, comboOf, combosIn } from './tinker.js';
import { F as FISH, CATCH, QUEST_FISH, newFish, useRod, stepFish, openCrate, questFish, questOpen, tableAt } from './fish.js';
import { WX, weather, weatherAt, spellAt, spellOf } from './weather.js';
import { R as RAID, newRaid, startRaid as beginRaid, stepRaid } from './raid.js';
import { W as WITHER, stepWither, purify, witheredIn, looksNow } from './wither.js';
import { PETS, P as PET, newPets, callPet, stepPets, petLimit } from './pets.js';
import { MODS, BASE_CRIT, dmgOf, critOf, cdOf, modName, pickMod } from './mods.js';
import { reforgeCost } from './shop.js';
import { BODY, SEATS_MAX, seatCount, bodyOf, bodies, focus, each, near, turn } from './seats.js';
import { DAY, V, clock, hour, isNight, newVitals, VITAL_KEYS, hurt, note, tickVitals, useBed, consume } from './vitals.js';

export const RULES_REV = 2;   // 2: stage 6 (moonsilver, weapon modifiers, blows that count double)   // the rules a game is played on (a saved game keeps its own)
export const FORMAT = 1;      // the snapshot's shape
const TS = T * SUB;
export const VIEW_W = 640, VIEW_H = 360;   // the camera is far out (plan section 0)
export const R = Object.freeze({
	REACH: 5 * T + 8,     // px from the body's centre to the middle of a tile the hands can work on
	PLACE_EVERY: 7,       // ticks between blocks while Use is held
	FALL_EVERY: 3,        // ticks between a falling tile's steps
	AIM: 4,               // the cursor is kept to steps of 4 px
});

// The milestones a world can reach, each once (marks.js): s.marks[key] is the tick it was reached at. The rules only
// note them; the page pays (stars are not the engine's).
export { MARKS };
/**
 * Moonsilver shows in the Underdeep (the Hart is beaten): the seed's veins (world.js) are laid into whatever of them
 * is still stone. Not marked as changed: a load lays them over the seed's world again before the changed chunks, so
 * an untouched chunk is the same either way and a save stays small.
 */
function layOre(tiles, world, cells, kind) {
	let n = 0;
	for (const c of cells) { const x = c % world.w, y = (c - x) / world.w; if (tiles.get(x, y) === K.stone) { tiles.set(x, y, kind); n++; } }
	return n;
}
const layMoonsilver = (tiles, world) => layOre(tiles, world, moonsilverCells(world), K.moonsilver);
/** The Turning (the Ashen Wyrm slain): dawnstone shows in the stone, the same way. */
const layDawnstone = (tiles, world) => layOre(tiles, world, dawnstoneCells(world), K.dawnstone);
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
 * A new game. opts.calm: no creature comes by itself. opts.world: a hand-made world { w, h, tiles, walls, liquid, spawn } instead of the seed's (tests, the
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
		flow: new Set(),                    // cells of liquid that are awake (liquid.js)
		aim: { x: 0, y: 0, tx: 0, ty: 0, ok: 0 },   // the cursor this tick: px from the body's centre, its tile, and is that in reach
		stats: { mined: 0, placed: 0, crafted: 0, opened: 0, slain: 0 },
		chests: {},                          // cell (y * w + x) -> its 40 slots, once it has been opened or set down
		emptied: {},                         // cells of the world's own chests that were taken up (their loot is not rolled twice)
		open: -1,                            // the cell of the chest that is open (-1: none)
		equip: new Array(WORN_SLOTS.length).fill(null),   // worn: helm, chest, legs, five accessories, the hook
		hook: newHook(),
		used: 0,                             // this press of Use worked a chest or a door: it does nothing more until let go
		...newVitals(),                      // health, mana, death, the bed, the night skipped (vitals.js)
		calm: opts.calm ? 1 : 0,             // 1: no creature comes by itself (the page's tests; a quiet world to build in)
		mobs: [], mobId: 0, rng: (seed ^ 0x9e3779b9) >>> 0,   // the creatures, and the stream they come from (creatures.js)
		shots: [], swing: 0, swingCd: 0, swingSide: 1,
		...newPets(),                        // familiars out (pets.js)
		seen: new Set(),                     // the 16-tile chunks the view has shown: the map (map.js)
		...newFish(),                        // the line in the water, and the day the Wayfarer last had their fish (fish.js)
		...newRaid(),                        // the Raider Warband (raid.js)
		turned: 0, red: 0,                   // the world has turned (the Wyrm slain); tonight's moon is red (creatures.js)
		moon: 0,                             // 1: moonsilver has shown in the Underdeep (the Hart was beaten)
		marks: {},                           // milestones reached: key -> the tick (MARKS)
		...newBoss(),                         // the Hart's thorns in the air, the bosses beaten, the night it last came (boss.js)
		...newFolk(), dawn: 0, talk: -1,                // the people who have come, the conditions met, the herbs gathered (npc.js)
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
	if (isSolid(c) && s.liquid.get(x, y)) setLiquid(s, x, y, 0);   // (rock where liquid was: sand that fell into a pool, a door shut in a stream)
	stir(s, x, y);
}
export function setWall(s, x, y, v) { if (s.walls.inb(x, y) && s.walls.get(x, y) !== v) { s.walls.set(x, y, v); mark(s, 'walls', x, y); } }
const wake = (s, x, y) => { if (!s.tiles.inb(x, y) || !KINDS[kindOf(s.tiles.get(x, y))].falls) return; const c = y * s.w + x; let i = 0; while (i < s.falling.length && s.falling[i] < c) i++; if (s.falling[i] !== c) s.falling.splice(i, 0, c); };

/** What the accessories worn do: { swift, spring, jump2, float, dash, light } (1 for each that is on). */
export function gearOf(s) { const g = {}; for (let i = 3; i < 8; i++) { const st = s.equip[i]; if (st) for (const a of String(ITEMS[st.k].acc).split('+')) g[a] = 1; } return g; }   // (a combined accessory names both: 'swift+dash')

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
/** Is anybody's body on the tile? (With one player: yours.) */
const anyOn = (s, tx, ty) => (s.seats ? bodies(s).some((b) => !b.gone && bodyOn(b.p, tx, ty)) : bodyOn(s.p, tx, ty));
/** Something to build against: a tile beside it, or a wall behind it. */
const anchored = (s, x, y) => s.walls.get(x, y) !== 0 || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => s.tiles.inb(x + dx, y + dy) && kindOf(s.tiles.get(x + dx, y + dy)) !== 0);

const isDoor = (c) => { const k = kindOf(c); return k === K.door || k === K.door_open; };
/** A door swings: every tile of it, open to shut or shut to open (never shut on the body). */
function swing(s, x, y) {
	let y0 = y; while (isDoor(s.tiles.get(x, y0 - 1))) y0--;
	const to = kindOf(s.tiles.get(x, y)) === K.door ? K.door_open : K.door;
	if (to === K.door) for (let yy = y0; isDoor(s.tiles.get(x, yy)); yy++) if (anyOn(s, x, yy)) return false;
	for (let yy = y0; isDoor(s.tiles.get(x, yy)); yy++) setTile(s, x, yy, to);
	return true;
}
/** Works the thing at (x, y), if it is one that is worked: a chest opens (or shuts), a door swings. -> true if it was */
function interact(s, x, y) {
	const c = s.tiles.get(x, y);
	if (kindOf(c) === K.chest) { if (s.open === y * s.w + x) s.open = -1; else openChest(s, x, y); return true; }
	if (kindOf(c) === K.bed) { useBed(s, x, y); return true; }
	if (KINDS[kindOf(c)].herb) { breakTile(s, x, y); return true; }   // a herb is picked
	if (isDoor(c)) { swing(s, x, y); return true; }
	return false;
}

/** Breaks the tile at (x, y): it goes to the pack, and what leaned on it comes down. */
export function breakTile(s, x, y) {
	const c = s.tiles.get(x, y), k = KINDS[kindOf(c)];
	if (!k.id || k.tier >= 9) return false;
	if (k.key === 'chest') {   // (only an empty chest is taken up)
		const cell = y * s.w + x;
		if (chestAt(s, cell).some((st) => st)) return false;
		delete s.chests[cell]; if (s.open === cell) s.open = -1;
		if (s.world && s.world.chests && s.world.chests.some((q) => q.y * s.w + q.x === cell)) s.emptied[cell] = 1;
		setTile(s, x, y, 0); s.stats.mined++; give(s.inv, 'chest', 1);
		return true;
	}
	if (isDoor(c)) {   // (a door is one thing, however tall)
		let y0 = y; while (isDoor(s.tiles.get(x, y0 - 1))) y0--;
		for (let yy = y0; isDoor(s.tiles.get(x, yy)); yy++) setTile(s, x, yy, 0);
		s.stats.mined++; give(s.inv, 'door', 1);
		return true;
	}
	setTile(s, x, y, 0); s.stats.mined++;
	if (k.drop) give(s.inv, k.drop, 1);
	if (k.herb) s.herbs[k.key] = 1;   // (a kind gathered: the Herbalist counts them)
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
	if (KINDS[kindOf(s.tiles.get(x, y - 1))].herb) breakTile(s, x, y - 1);   // a herb comes up with its ground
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
	if (!held('use')) s.used = 0;
	const worked = kindOf(here) === K.chest || isDoor(here) || kindOf(here) === K.bed || kind.herb === 1;
	// someone to talk to: Use (or Alt) with the cursor on them (a chest or a door under the cursor comes first)
	if (!(a.ok && worked)) {
		const who = hit('use') || hit('alt') ? folkAt(s, c.x + a.x, c.y + a.y) : -1;
		if (who >= 0 && Math.abs(s.folk[who].x - p.x) <= N.HEAR * TS && Math.abs(s.folk[who].y - p.y) <= N.HEAR * TS) { s.talk = who; s.open = -1; s.used = 1; }
	}
	if (hit('use') && it && it.eat && slot.k !== 'draught' && consume(s, slot.k)) { take(s.inv, s.sel, 1); s.used = 1; }
	if (hit('use') && it && it.fish && !s.used && !(a.ok && worked)) { useRod(s, a.tx, a.ty); s.used = 1; }   // a fishing rod: cast, or land what bit
	if (hit('use') && it && it.crate && !s.used) { openCrate(s); take(s.inv, s.sel, 1); s.used = 1; }
	if (hit('use') && it && it.purify && a.ok && !s.used) {   // purify powder: what is withered round the cursor turns back
		if (purify(s, a.tx, a.ty, setTile)) { take(s.inv, s.sel, 1); s.stats.purified = (s.stats.purified || 0) + 1; }
		else note(s, c.x, c.y - 20, 'Nothing here is withered', 'hurt');
		s.used = 1;
	}
	if (hit('use') && it && it.calls && !s.used) {   // a rod: its familiar comes to your side, for mana
		if (s.mana >= it.mana) { s.mana -= it.mana; callPet(s, it.calls); note(s, c.x, c.y - 20, 'A ' + PETS[it.calls].name + ' comes', 'good'); }
		else note(s, c.x, c.y - 20, 'No mana', 'hurt');
		s.used = 1;
	}
	if (hit('use') && it && it.summon === 'wyrm' && !s.used) {   // the ember idol: the Wyrm rises under you, in the Ashen Depths
		const tx = fdiv(c.x, T), ty = fdiv(c.y, T), deep = !s.world || !s.world.surface || layerAt(s.world, clamp(tx, 0, s.w - 1), ty) === 'ashen';
		if (deep && callWyrm(s, spawnMob, clamp(tx + p.face * 12, 2, s.w - 3), Math.min(s.h - 3, ty + 12))) take(s.inv, s.sel, 1);
		else note(s, c.x, c.y - 20, wyrmOf(s) ? 'It is already here' : 'It stirs only in the Ashen Depths', 'hurt');
		s.used = 1;
	}
	if (hit('use') && it && it.summon === 'blight' && !s.used) {   // the blight censer: the Heart wakes again in its chamber, called from within the Withering
		const tx = fdiv(c.x, T), ty = fdiv(c.y + (M.H >> 9), T), wi = s.world && s.world.wither;
		const at = wi ? (tx >= wi.x0 - 10 && tx <= wi.x1 + 10 ? wi.core : null) : { x: clamp(tx + p.face * 8, 2, s.w - 4), y: fdiv(p.y + M.H - 1, TS) };
		if (at && callBlight(s, spawnMob, at.x, at.y)) take(s.inv, s.sel, 1);
		else note(s, c.x, c.y - 20, blightOf(s) ? 'It is awake already' : 'It wakes only in the Withering', 'hurt');
		s.used = 1;
	}
	if (hit('use') && it && it.summon === 'hart' && !s.used) {   // a charm: the boss comes, if it is not here and has room to stand
		if (callHart(s, spawnMob)) take(s.inv, s.sel, 1);
		else note(s, c.x, c.y - 20, hartOf(s) ? 'It is already here' : 'There is no room for it here', 'hurt');
		s.used = 1;
	}
	if (a.ok && worked && (hit('alt') || (hit('use') && !(it && it.tool === 'hammer')))) { interact(s, a.tx, a.ty); s.used = 1; }
	if (it && it.weapon && !s.used && !(a.ok && worked)) attack(s, it, a.x, a.y, held, hit, slot.m || '');   // (a weapon needs nothing in reach)
	if (held('use') && it && a.ok && !s.used) {
		if (it.tool === 'pick') {
			if (kind.key === 'emberite' && kind.tier <= it.tier && !gearOf(s).magma) { if (hit('use')) note(s, c.x, c.y - 20, 'Too hot to mine without a magma charm', 'hurt'); }   // (plan section 3: emberite needs magma resistance)
			else if (kind.id && kind.tier <= it.tier && !kind.thing && !worked) {
				if (s.mine.x !== a.tx || s.mine.y !== a.ty) s.mine = { x: a.tx, y: a.ty, work: 0 };
				s.mine.work += it.power; mining = true;
				if (s.mine.work >= kind.hard) { breakTile(s, a.tx, a.ty); s.mine = { x: -1, y: -1, work: 0 }; }
			} else if (kind.thing && (kind.key === 'shard' || kind.key === 'star') && hit('use')) breakTile(s, a.tx, a.ty);
			else if (kind.key === 'heart' && it.tier >= 1) {   // a blight heart: a copperleaf pick or better breaks it, slowly
				if (s.mine.x !== a.tx || s.mine.y !== a.ty) s.mine = { x: a.tx, y: a.ty, work: 0 };
				s.mine.work += it.power; mining = true;
				if (s.mine.work >= BLIGHT.HEART_WORK) { setTile(s, a.tx, a.ty, 0); s.mine = { x: -1, y: -1, work: 0 }; heartBroken(s, a.tx, a.ty, spawnMob); }
			}
		} else if (it.tool === 'hammer') {
			if (hit('use') && (kind.furn || worked)) breakTile(s, a.tx, a.ty);   // what was made and set down comes up in one blow
			else if (hit('use') && here === 0 && s.walls.get(a.tx, a.ty)) {   // a wall behind open air comes down
				const wall = s.walls.get(a.tx, a.ty);
				setWall(s, a.tx, a.ty, 0); if (WALL_ITEM[wall]) give(s.inv, WALL_ITEM[wall], 1);
			} else if (hit('use') && isSolid(here) && !kind.ore && kind.tier < 9) {
				const next = [SLOPE_R, SLOPE_L, HALF, FULL][shapeOf(here)];
				// (a cut never closes on the body: cutting only takes rock away, and FULL is refused under your feet)
				if (!(next === FULL && anyOn(s, a.tx, a.ty))) setTile(s, a.tx, a.ty, cell(kindOf(here), next));
			}
		} else if (it.wall && s.useCd === 0) {
			// a wall goes up behind open air or a block, against a wall or a block beside it
			if (s.walls.get(a.tx, a.ty) === 0 && (kindOf(here) !== 0 || anchored(s, a.tx, a.ty) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => s.walls.get(a.tx + dx, a.ty + dy) !== 0)) && take(s.inv, s.sel, 1)) { setWall(s, a.tx, a.ty, it.wall); s.stats.placed++; s.useCd = R.PLACE_EVERY; }
		} else if (it.place === K.door && s.useCd === 0) {
			// a door stands two tiles tall on a floor
			const free = (y) => s.tiles.get(a.tx, y) === 0 && s.liquid.get(a.tx, y) === 0 && !anyOn(s, a.tx, y);
			if (free(a.ty) && free(a.ty - 1) && isSolid(s.tiles.get(a.tx, a.ty + 1)) && take(s.inv, s.sel, 1)) { setTile(s, a.tx, a.ty, K.door); setTile(s, a.tx, a.ty - 1, K.door); s.stats.placed++; s.useCd = R.PLACE_EVERY; }
		} else if (it.place && s.useCd === 0) {
			const put = KINDS[it.place];
			if (here === 0 && s.liquid.get(a.tx, a.ty) === 0 && anchored(s, a.tx, a.ty) && !(put.solid && anyOn(s, a.tx, a.ty)) && take(s.inv, s.sel, 1)) {
				setTile(s, a.tx, a.ty, it.place); s.stats.placed++; s.useCd = R.PLACE_EVERY;
				wake(s, a.tx, a.ty);
			}
		}
	}
	stepFish(s, !!(it && it.fish));
	if (!mining && s.mine.work > 0) s.mine = { x: -1, y: -1, work: 0 };   // (letting go, or looking away, loses the work done)
}

/** Loose tiles (sand, ash) with nothing under them drop a tile at a time; what was on top of them follows. */
function fall(s) {
	if (!s.falling.length || s.t % R.FALL_EVERY) return;
	const next = [];
	for (let i = s.falling.length - 1; i >= 0; i--) {   // (lowest first: a column drops together)
		const c = s.falling[i], x = c % s.w, y = (c - x) / s.w, v = s.tiles.get(x, y);
		if (!KINDS[kindOf(v)].falls) continue;
		if (y + 1 < s.h && s.tiles.get(x, y + 1) === 0 && !anyOn(s, x, y + 1)) {
			setTile(s, x, y, 0); setTile(s, x, y + 1, cell(kindOf(v)));
			next.push(c + s.w);
			if (KINDS[kindOf(s.tiles.get(x, y - 1))].falls) next.push(c - s.w);
		}
	}
	s.falling = [...new Set(next)].sort((a, b) => a - b);
}

// ---------------------------------------------------------------- a tick
/** The word of a seat whose player is here has this bit (co-op: a seat with a bare 0 is away). One player: unused. */
export const HERE = 2048;
export function step(s, word) {
	if (s.seats) { stepAll(s, Array.isArray(word) ? word : [word]); return; }
	bodyTick(s, word, true);
	worldTick(s);
}
/** A tick with several players: words[i] is seat i's. */
function stepAll(s, words) {
	for (const e of s.fx) e.t--;
	if (s.fx.length && s.fx[0].t <= 0) s.fx = s.fx.filter((e) => e.t > 0);
	for (let i = 0; i < s.seats.length; i++) {
		focus(s, i);
		const w = words[i] || 0, here = isAct(w) || w % 4096 >= HERE;
		if (i === 0) s.t++;
		if (!here) {   // away: the body waits, out of the world
			if (!s.gone) { s.gone = 1; s.open = -1; s.talk = -1; s.hook = newHook(); s.pets = []; s.fish = newFish().fish; s.mine = { x: -1, y: -1, work: 0 }; }
			s.prev = 0;
			continue;
		}
		if (s.gone) {   // back: where it stood, or where it wakes if that is rock now
			s.gone = 0; s.safe = V.SAFE * 3;
			const p = s.p;
			if (boxHits(s.tiles, p.x, p.y, M.W, M.H)) { const at = s.bed >= 0 && kindOf(s.tiles.get(s.bed % s.w, fdiv(s.bed, s.w))) === K.bed ? { x: s.bed % s.w, y: fdiv(s.bed, s.w) } : s.spawn; s.p = makePlayer(at.x, at.y); }
		}
		bodyTick(s, w, false);
	}
	worldTick(s);
	focus(s, s.view | 0);   // (the page's own seat, to draw: not part of the game)
}
function bodyTick(s, word, tick) {
	// (an action word: the pack's business this tick, and no button held)
	const doing = isAct(word);
	if (doing) apply(s, word);
	const inp = doing ? { mask: 0, slot: 0, ax: s.aim.x, ay: s.aim.y } : IN.unpack(word), m = inp.mask, prev = isAct(s.prev) ? 0 : s.prev % 4096;
	const held = (b) => !!(m & B.bit[b]), hit = (b) => !!(m & B.bit[b]) && !(prev & B.bit[b]);
	s.prev = word; if (tick) s.t++;
	if (inp.slot) s.sel = inp.slot - 1;
	if (hit('next')) s.sel = (s.sel + 1) % HOTBAR;
	if (hit('prev')) s.sel = (s.sel + HOTBAR - 1) % HOTBAR;
	s.aim.x = inp.ax; s.aim.y = inp.ay;
	const wasDead = s.dead > 0;
	if (wasDead) s.hook.st = 0;
	else if (!stepHook(s, held, hit)) stepPlayer(s.p, { g: s.tiles, liquid: (x, y) => s.liquid.get(x, y), gear: gearOf(s) }, held, hit);
	// (the world's edge: bedrock all round, and no body past it)
	s.p.x = clamp(s.p.x, 0, s.w * TS - M.W);
	if (!tickVitals(s, hit) && !wasDead) hands(s, held, hit);
}
function worldTick(s) {
	stepMobs(s);
	stepBoss(s, spawnMob);
	stepRaid(s, { MOBS, spawnMob });
	each(s, () => stepPets(s, { MOBS, hitMob }));
	turn(s, N.LOOK);
	stepFolk(s);
	fall(s);
	stepWither(s, setTile);
	stepLiquid(s);
	each(s, () => { tendChest(s); tendTalk(s); });
	if (s.beaten.wyrm && !s.turned) {   // the Turning: a new ore in the stone, harder nights (creatures.js kindFor), and a milestone
		s.turned = 1; s.marks.turning = s.marks.turning || s.t || 1;
		if (s.world && s.world.surface) layDawnstone(s.tiles, s.world);
		note(s, bodyCentre(s.p).x, bodyCentre(s.p).y - 48, 'The world turns.', 'good');
	}
	if (s.beaten.hart && !s.moon) { s.moon = 1; if (s.world && s.world.surface) { layMoonsilver(s.tiles, s.world); note(s, bodyCentre(s.p).x, bodyCentre(s.p).y - 34, 'Moonsilver glints in the Underdeep.', 'good'); } }
	if (s.seats) { each(s, () => eyes(s)); return; }
	eyes(s);
}
/** What a body's being somewhere does: the deep reached, the view, and what the view has shown. */
function eyes(s) {
	if (!s.marks.ashen && s.t % 30 === 0 && s.world && s.world.surface && s.dead === 0 && layerAt(s.world, clamp(fdiv(s.p.x, TS), 0, s.w - 1), fdiv(s.p.y, TS)) === 'ashen') s.marks.ashen = s.t;
	s.cam = camTarget(s, s.cam, 8);
	// what the view shows is seen, for the map (looked at twice a second)
	if (s.t % 30 === 1) { const cs = s.tiles.cs, cw = s.tiles.cw, x0 = Math.max(0, fdiv(s.cam.x, T * cs)), x1 = Math.min(cw - 1, fdiv(s.cam.x + VIEW_W - 1, T * cs)), y0 = Math.max(0, fdiv(s.cam.y, T * cs)), y1 = Math.min(s.tiles.ch - 1, fdiv(s.cam.y + VIEW_H - 1, T * cs)); for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) s.seen.add(cy * cw + cx); }
}

// ---------------------------------------------------------------- saving
const slots = (arr) => arr.map((x) => (x ? (x.m ? { k: x.k, n: x.n, m: x.m } : { k: x.k, n: x.n }) : null));   // (m: a weapon's modifier, mods.js)
/** A body that is not in focus, as JSON (and back: bagFrom). */
const bagSnap = (b) => ({ ...b, p: { ...b.p }, inv: slots(b.inv), mine: { ...b.mine }, aim: { ...b.aim }, equip: slots(b.equip), hook: { ...b.hook }, pets: b.pets.map((q) => ({ ...q })), fish: { ...b.fish }, cam: { ...b.cam }, seen: [...b.seen].sort((x, y) => x - y) });
const bagFrom = (j) => ({ ...j, p: { ...makePlayer(0, 0), ...j.p }, inv: slots(j.inv), mine: { ...j.mine }, aim: { ...j.aim }, equip: slots(j.equip), hook: { ...newHook(), ...j.hook }, pets: j.pets.map((q) => ({ ...q })), fish: { ...j.fish }, cam: { ...j.cam }, seen: new Set(j.seen) });
/** A new body at the world's start, with the starting kit. */
function newBody(s) {
	const v = newVitals(), inv = new Array(SLOTS).fill(null), b = {
		p: makePlayer(s.spawn.x, s.spawn.y), inv, sel: 0, mine: { x: -1, y: -1, work: 0 }, useCd: 0, aim: { x: 0, y: 0, tx: 0, ty: 0, ok: 0 }, open: -1,
		equip: new Array(WORN_SLOTS.length).fill(null), hook: newHook(), used: 0, prev: 0, swing: 0, swingCd: 0, swingSide: 1, pets: [], fish: newFish().fish, talk: -1, cam: { x: 0, y: 0 }, seen: new Set(), gone: 0,
	};
	for (const k of BODY) if (b[k] === undefined) b[k] = v[k];
	for (const [key, n] of START_KIT) give(inv, key, n);
	return b;
}
/**
 * What of a body is the player's own to carry from world to world: a CHARACTER (plan section 11).
 * charOf(s, seat) -> JSON.   join(s, char) gives the world one more body (at its start), holding that character.
 */
const CHAR = ['sel', 'hp', 'hpMax', 'mana', 'manaMax'];
export function charOf(s, i = 0) { const b = bodyOf(s, i), c = { inv: slots(b.inv), equip: slots(b.equip) }; for (const k of CHAR) c[k] = b[k]; return c; }
const okStack = (x) => x === null || (x && typeof x === 'object' && typeof x.k === "string" && Object.hasOwn(ITEMS, x.k) && Number.isInteger(x.n) && x.n > 0 && x.n <= 9999 && (x.m === undefined || (typeof x.m === 'string' && Object.hasOwn(MODS, x.m))));
/** Is this a character this engine can hold? (What comes from another browser is checked before it is let in.) */
export function okChar(c) {
	if (!c || typeof c !== 'object' || !Array.isArray(c.inv) || c.inv.length !== SLOTS || !Array.isArray(c.equip) || c.equip.length !== WORN_SLOTS.length) return false;
	if (!c.inv.every(okStack) || !c.equip.every(okStack)) return false;
	const whole = (n, lo, hi) => Number.isInteger(n) && n >= lo && n <= hi;
	return whole(c.sel, 0, HOTBAR - 1) && whole(c.hpMax, V.HP, V.HP_CAP) && whole(c.manaMax, V.MANA, V.MANA_CAP) && whole(c.hp, 1, c.hpMax) && whole(c.mana, 0, c.manaMax);
}
/** Puts a character into seat i's body (its pack, what it wears, its health and mana). */
export function setChar(s, i, c) {
	if (!okChar(c)) throw new Error('flatlands: not a character');
	const b = bodyOf(s, i);
	b.inv = slots(c.inv); b.equip = slots(c.equip);
	for (const k of CHAR) b[k] = c[k];
}
/** One more player in the world: a body at its start. char: theirs (none: a new one, with the starting kit). -> their seat */
export function join(s, char) {
	if (seatCount(s) >= SEATS_MAX) throw new Error('flatlands: a world holds ' + SEATS_MAX);
	if (char && !okChar(char)) throw new Error('flatlands: not a character');
	if (!s.seats) { s.seats = [null]; s.me = 0; s.gone = 0; }
	const b = newBody(s);
	b.cam = { ...s.cam };
	s.seats.push(b);
	if (char) setChar(s, s.seats.length - 1, char);
	return s.seats.length - 1;
}
/**
 * The same world with other players in it (someone joins a session that is under way, or has left it): new seat i
 * holds old seat from[i]'s body, where it stands; where from[i] is -1, a new body at the world's start, holding
 * chars[i] (none: a new character). from[0] is 0: the first player stays the first.
 */
export function reseat(s, from, chars = []) {
	if (!Array.isArray(from) || from[0] !== 0 || from.length > SEATS_MAX) throw new Error('flatlands: seats ' + JSON.stringify(from));
	for (let i = 1; i < from.length; i++) if (from[i] < 0 && chars[i] && !okChar(chars[i])) throw new Error('flatlands: not a character');
	focus(s, 0);
	const old = s.seats || [null], next = [null];
	for (let i = 1; i < from.length; i++) {
		const o = from[i];
		if (o > 0 && old[o] && !next.includes(old[o])) { next.push(old[o]); continue; }
		const b = newBody(s); b.cam = { ...s.cam };
		next.push(b);
	}
	s.seats = next; s.me = 0; s.gone = s.gone | 0;
	for (let i = 1; i < from.length; i++) if (!(from[i] > 0) && chars[i]) setChar(s, i, chars[i]);
}
/** A snapshot with several players, as the first one's game alone (the host's world to keep). */
export function soloOf(j) { const o = { ...j }; delete o.seats; delete o.gone; return o; }
export function snapshot(s) {
	if (s.seats && s.me !== 0) { const was = s.me; focus(s, 0); const j = snapshot(s); focus(s, was); return j; }
	const chunks = (which) => { const out = {}; for (const i of [...s.dirty[which]].sort((a, b) => a - b)) out[i] = s[which].chunkSnap(i); return out; };
	return {
		v: s.v, rev: s.rev, gen: s.gen, seed: s.seed, custom: s.custom, t: s.t, prev: s.prev,
		size: s.custom ? { w: s.w, h: s.h } : null, spawn: { ...s.spawn },
		p: { ...s.p }, inv: slots(s.inv), sel: s.sel,
		mine: { ...s.mine }, useCd: s.useCd, falling: s.falling.slice(), flow: [...s.flow].sort((a, b) => a - b), aim: { ...s.aim }, stats: { ...s.stats }, cam: { ...s.cam },
		chests: Object.fromEntries(Object.keys(s.chests).map(Number).sort((a, b) => a - b).map((c) => [c, slots(s.chests[c])])), emptied: Object.fromEntries(Object.keys(s.emptied).map(Number).sort((a, b) => a - b).map((c) => [c, 1])),
		open: s.open, equip: slots(s.equip), used: s.used, hook: { ...s.hook },
		...Object.fromEntries(VITAL_KEYS.map((k) => [k, k === 'drops' || k === 'fx' ? s[k].map((d) => ({ ...d })) : s[k]])),
		calm: s.calm, mobs: s.mobs.map((m) => (m.trail ? { ...m, trail: m.trail.slice() } : { ...m })), mobId: s.mobId, rng: s.rng, shots: s.shots.map((a) => ({ ...a })), swing: s.swing, swingCd: s.swingCd, swingSide: s.swingSide,
		folk: s.folk.map((f) => ({ ...f })), met: { ...s.met }, herbs: { ...s.herbs }, dawn: s.dawn, talk: s.talk,
		thorns: s.thorns.map((a) => ({ ...a })), beaten: { ...s.beaten }, hartDay: s.hartDay, hearts: s.hearts, marks: { ...s.marks }, moon: s.moon, turned: s.turned, red: s.red, raid: { ...s.raid }, fish: { ...s.fish }, questDay: s.questDay, seen: [...s.seen].sort((a, b) => a - b), pets: s.pets.map((q) => ({ ...q })),
		tiles: chunks('tiles'), walls: chunks('walls'), liquid: chunks('liquid'),
		...(s.seats ? { gone: s.gone, seats: s.seats.slice(1).map(bagSnap) } : {}),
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
		// (a body saved before a stage has that stage's new parts at rest)
		spawn: { ...j.spawn }, p: { ...makePlayer(0, 0), ...j.p }, inv: slots(j.inv), sel: j.sel,
		mine: { ...j.mine }, useCd: j.useCd, falling: j.falling.slice(), flow: new Set(j.flow || []), aim: { ...j.aim }, stats: { mined: 0, placed: 0, crafted: 0, opened: 0, slain: 0, ...j.stats }, cam: { ...j.cam },
		// (a save from before stage 2 has no chests and nothing worn)
		chests: Object.fromEntries(Object.entries(j.chests || {}).map(([c, arr]) => [c, slots(arr)])), emptied: { ...(j.emptied || {}) },
		open: j.open === undefined ? -1 : j.open, equip: slots([...(j.equip || []), ...new Array(WORN_SLOTS.length).fill(null)].slice(0, WORN_SLOTS.length)), used: j.used || 0, hook: { ...newHook(), ...(j.hook || {}) },
		// (a save from before stage 3 wakes in full health, in an empty world)
		calm: j.calm || 0, mobs: (j.mobs || []).map((m) => (m.trail ? { ...m, trail: m.trail.slice() } : { ...m })), mobId: j.mobId || 0, rng: j.rng === undefined ? (j.seed ^ 0x9e3779b9) >>> 0 : j.rng, shots: (j.shots || []).map((a) => ({ ...a })), swing: j.swing || 0, swingCd: j.swingCd || 0, swingSide: j.swingSide || 1,
		...Object.fromEntries(Object.entries(newVitals()).map(([k, v]) => [k, j[k] === undefined ? v : Array.isArray(v) ? j[k].map((d) => ({ ...d })) : j[k]])),
		// (a save from before stage 5 has nobody in it yet)
		folk: (j.folk || []).map((f) => ({ ...f })), met: { ...(j.met || {}) }, herbs: { ...(j.herbs || {}) }, dawn: j.dawn || 0, talk: j.talk === undefined ? -1 : j.talk,
		// (a save from before the Hart: it has not come yet)
		thorns: (j.thorns || []).map((a) => ({ ...a })), beaten: { ...(j.beaten || {}) }, hartDay: j.hartDay === undefined ? -1 : j.hartDay, hearts: j.hearts || 0, marks: { ...(j.marks || {}) }, moon: j.moon || 0, turned: j.turned || 0, red: j.red || 0, raid: { ...newRaid().raid, ...(j.raid || {}) }, fish: { ...newFish().fish, ...(j.fish || {}) }, questDay: j.questDay === undefined ? -1 : j.questDay, seen: new Set(j.seen || []), pets: (j.pets || []).map((q) => ({ ...q })),
		world: w,
	};
	if (j.seats) { s.seats = [null, ...j.seats.map(bagFrom)]; s.me = 0; s.gone = j.gone || 0; }
	if (s.moon && w && w.surface) layMoonsilver(s.tiles, w);   // (under the changed chunks: they hold their own)
	if (s.turned && w && w.surface) layDawnstone(s.tiles, w);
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
export const onGround = (s) => grounded(s.p, s.tiles);
export { BODY, SEATS_MAX, seatCount, bodyOf, bodies, focus };
export { isAct };
/** A little of everything, cheap to make: two browsers in one co-op world compare its hash now and then (colock.js). */
export function digest(s) {
	return { t: s.t, rng: s.rng, skip: s.skip, b: bodies(s).map((b) => [b.p.x, b.p.y, b.hp, b.mana, b.dead, b.sel, b.gone | 0, b.inv.reduce((n, x) => n + (x ? x.n : 0), 0)]), m: s.mobs.map((m) => [m.id, m.x, m.y, m.hp]),
		d: [s.dirty.tiles.size, s.dirty.walls.size, s.dirty.liquid.size], f: s.flow.size, c: Object.keys(s.chests).length, st: { ...s.stats }, k: s.folk.length };
}
export { H, hookWorn, WORN_SLOTS };
export { L, stir, setLiquid, volume };
export { WYRM, wyrmOf, callWyrm, dawnstoneCells, redMoon };
export { TINKER, COMBOS, comboOf, combosIn };
export { FISH, CATCH, QUEST_FISH, questFish, questOpen, tableAt };
export { RAID, WX, weather, weatherAt, spellAt, spellOf };
/** Begins the Raider Warband now (a test's hand; the game's own beginning is raid.js stepRaid). */
export const startRaid = (s, side) => beginRaid(s, { MOBS, spawnMob }, side);
export { WITHER, stepWither, purify, witheredIn, looksNow };
export { HART, BLIGHT, callHart, hartOf, bossOf, blightOf, callBlight, heartBroken, moonsilverCells };
export { PETS, PET, callPet, petLimit };
export { MODS, BASE_CRIT, dmgOf, critOf, cdOf, modName, pickMod, reforgeCost };
export { N, FOLK, folkAt, folkNear, tip, housing, findHome, roomAt, WHY, ROOM, STOCK, WORTH, canBuy, trades, talkingTo };
export { DAY, V, clock, hour, isNight, hurt, MOBS, C, spawnMob, hitMob, kindFor };
export { ITEMS, HOTBAR, SLOTS, M, T, WORLD, RECIPES, act, OPS, SLOT, defence, canCraft, nearStation, chestAt };
