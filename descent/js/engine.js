// descent/js/engine.js — Descent's rules engine: pure, whole-number, deterministic (Plans/DESCENT_PLAN.md).
//
//   const s = newRun(seed);          a run's state, at the entrance of level 1
//   step(s, mask);                   one tick (60 a second); mask = the buttons held (B.pack)
//   snapshot(s) -> JSON;  restore(json) -> state          (everything step() reads is in the snapshot)
//   view(s), label(s)                what a spectator is shown; one line for a watch list
//
// The same seed and the same masks always give the same state: replays, live watching and exact resume
// (site/plat/tape.js Run) all rest on that. So: no Math.random, no fractions, no clock in here.
//
// So far (stages 1-3): the adventurer moving through generated Rootworks levels, the back layer behind layer doors,
// the exit to the next level; things (things.js): carrying and throwing, the sword, bombs, ropes, fire, stun;
// creatures (creatures.js), traps (traps.js), health, death with its recap, and the Hollowing (harm.js).
// Gold, the guild, shrines and companions arrive in stage 4.
import { SUB, fdiv } from '../../site/plat/fixed.js';
import { Grid } from '../../site/plat/grid.js';
import { buttons } from '../../site/plat/tape.js';
import { follow } from '../../site/plat/canvas.js';
import { T } from './tiles.js';
import { M, BUTTONS, makePlayer, stepPlayer, grounded, height } from './move.js';
import { makeLevel } from './gen.js';
import { P, KINDS, addThing, thingById, stepThings, thingToPick, pickUp, throwHeld, useBomb, useRope, stepSwing } from './things.js';
import { H, SRC, hurtPlayer, stunPlayer, stepHollowing } from './harm.js';
import { landedOnSpikes, stepTraps } from './traps.js';

export const FORMAT = 1;
export const B = buttons(BUTTONS);
export const VIEW_W = 400, VIEW_H = 225;   // the camera is close (plan section 11)
export const LEVELS = 4;                   // the Rootworks: 4 levels (the Gearmaw follows, stage 6)
export const DOOR_TICKS = 18;              // a layer door takes this long; nothing else happens meanwhile
export const AREA = 'The Rootworks';
const TS = T * SUB;

/** Puts the run at the start of a level (lv = what gen.js makeLevel gives; a test may hand-make one). */
function load(s, lv, level) {
	const old = s.p, carried = old ? thingById(s, old.hold) : null;
	s.level = level; s.t = 0;
	s.grids = [lv.front, lv.back];
	s.lvl = { w: lv.w, h: lv.h, entrance: { ...lv.entrance }, exit: { ...lv.exit }, doors: lv.doors.map((d) => ({ x: d.x, y: d.y, kind: d.kind })), crumbly: lv.front.count((v) => v === 10) > 0 ? 1 : 0 };
	s.p = makePlayer(lv.entrance.x, lv.entrance.y); s.p.mode = 'ground';
	if (old) { s.p.run = old.run; s.p.bombs = old.bombs; s.p.ropes = old.ropes; s.p.face = old.face; s.p.hp = old.hp; }
	s.layer = 0; s.lock = 0;
	s.things = []; s.fires = []; s.fx = []; s.cuts = []; s.crumbles = []; s.shade = null;
	s.traps = (lv.traps || []).map((t) => ({ ...t }));
	for (const t of lv.things || []) {
		const K = KINDS[t.k], cx = t.x * TS + (TS >> 1);
		if (t.hang) addThing(s, t.k, cx, t.y * TS + K.h * SUB, t.layer || 0, { hang: 1 });
		else if (t.roof === 1) addThing(s, t.k, cx, t.y * TS + K.h * SUB, t.layer || 0, t.more);   // roosting, its back to the roof
		else if (t.roof === 2) addThing(s, t.k, cx, t.y * TS + K.h * SUB + 6 * SUB, t.layer || 0, { ax: t.x, ay: t.y - 2, ...(t.more || {}) });   // on a thread from the roof 2 tiles up
		else addThing(s, t.k, cx, (t.y + 1) * TS, t.layer || 0, t.more);
	}
	// what was in your hands comes down with you
	if (carried && !carried.gone) { const th = addThing(s, carried.k, s.p.x, s.p.y, 0, { hp: carried.hp, stun: carried.stun, dead: carried.dead, fuse: carried.fuse, fire: carried.fire, held: 1, by: 0 }); s.p.hold = th.id; }
	s.cam = camTarget(s, { x: 0, y: 0 }, 1);
}
const blank = (seed) => ({ v: FORMAT, seed: seed >>> 0, level: 0, t: 0, total: 0, prev: 0, phase: 'play', p: null, layer: 0, lock: 0, cam: { x: 0, y: 0 }, lvl: null, grids: null, things: [], fires: [], fx: [], nextId: 1, cuts: [], crumbles: [], traps: [], shade: null, hist: [], death: null });

export function newRun(seed) {
	const s = blank(seed);
	load(s, makeLevel(s.seed, 1), 1);
	return s;
}
/** A run on a hand-made level (tests, and later the training course): lv = { w, h, front, back, entrance, exit, doors, things }. */
export function runOn(lv, seed = 1) {
	const s = blank(seed);
	load(s, lv, 1);
	return s;
}

function camTarget(s, cam, ease) {
	const p = s.p, h = height(p);
	const look = p.look > M.LOOK_AFTER ? -M.LOOK : p.look < -M.LOOK_AFTER ? M.LOOK : 0;
	return follow(cam, (p.x + (M.W >> 1)) >> 8, ((p.y + h) >> 8) - 11 + look, VIEW_W, VIEW_H, s.lvl.w * T, s.lvl.h * T, ease);
}

/** What the adventurer is standing at: { kind: 'exit' } | { kind: 'layer', door } | null. */
export function doorAt(s) {
	const p = s.p;
	if (!grounded(p, s.grids[s.layer]) || p.mode !== 'ground') return null;
	const tx = fdiv(p.x + (M.W >> 1), TS), ty = fdiv(p.y + M.H - 1, TS);
	if (s.layer === 0 && tx === s.lvl.exit.x && ty === s.lvl.exit.y) return { kind: 'exit' };
	const door = s.lvl.doors.find((d) => d.x === tx && d.y === ty);
	return door ? { kind: 'layer', door } : null;
}

export function step(s, mask) {
	if (s.phase !== 'play') return;   // over (dead, or won): nothing moves, nothing changes
	const prev = s.prev;
	s.prev = mask;
	s.t++; s.total++;
	const held = (b) => !!(mask & B.bit[b]), hit = (b) => !!(mask & B.bit[b]) && !(prev & B.bit[b]);
	if (s.lock > 0) {
		// stepping through a layer door: half way, the layer changes
		if (--s.lock === DOOR_TICKS >> 1) s.layer ^= 1;
	} else {
		if (hit('door')) {
			const at = doorAt(s);
			if (at && at.kind === 'exit') {
				if (s.level >= LEVELS) { s.phase = 'won'; return; }
				load(s, makeLevel(s.seed, s.level + 1), s.level + 1);
				return;
			}
			if (at) { s.lock = DOOR_TICKS; s.p.vx = 0; s.p.look = 0; }
		}
		if (s.lock === 0) stepAdventurer(s, held, hit);
	}
	stepThings(s, { jump: held('jump') });
	stepTraps(s);
	stepHollowing(s);
	s.cam = camTarget(s, s.cam, 6);
}

/** The adventurer's tick: what the hands do (Swing / pick up / throw, Bomb, Rope), then the controller, then a long fall. */
function stepAdventurer(s, held, hit) {
	const p = s.p, g = s.grids[s.layer];
	if (p.mode !== 'stun') {
		if (p.mode !== 'mantle') {
			if (hit('swing')) {
				if (p.hold) throwHeld(s, held);
				else {
					const th = held('down') ? thingToPick(s) : null;   // Down + Swing picks up what is at your feet
					if (th) pickUp(s, th);
					else if (p.swingCd === 0 && p.mode !== 'hang') { p.swing = P.SWING; p.swingCd = P.SWING_CD; p.swingN++; }
				}
			}
			if (hit('bomb')) useBomb(s, held);
			if (hit('rope')) useRope(s, held);
		}
		const vyBefore = p.vy;
		stepPlayer(p, g, held, hit);
		if (landedOnSpikes(s, vyBefore, P.SPIKE_V)) { hurtPlayer(s, 99, SRC.spikes, { kill: true }); return; }
		// a long fall hurts and knocks you flat: 1 heart at 8 tiles, 1 more for every 4 after
		const feet = p.y + height(p), supported = grounded(p, g) || p.mode === 'hang' || p.mode === 'climb' || p.mode === 'mantle';
		if (supported) {
			const fell = feet - p.fy; p.fy = feet;
			if (fell >= P.FALL_STUN * TS && p.mode !== 'hang' && p.mode !== 'climb') { hurtPlayer(s, 1 + fdiv(fell - P.FALL_STUN * TS, 4 * TS), SRC.fall); stunPlayer(s, H.STUN, 0, 0, SRC.fall); }
		} else if (p.vy <= 0) p.fy = feet;
	}
	stepSwing(s);
}

export function snapshot(s) {
	return {
		v: s.v, seed: s.seed, level: s.level, t: s.t, total: s.total, prev: s.prev, phase: s.phase,
		p: { ...s.p }, layer: s.layer, lock: s.lock, cam: { x: s.cam.x, y: s.cam.y },
		lvl: { w: s.lvl.w, h: s.lvl.h, entrance: { ...s.lvl.entrance }, exit: { ...s.lvl.exit }, doors: s.lvl.doors.map((d) => ({ ...d })), crumbly: s.lvl.crumbly },
		grids: s.grids.map((g) => g.snapshot()),
		things: s.things.map((t) => ({ ...t })), fires: s.fires.map((f) => ({ ...f })), fx: s.fx.map((e) => ({ ...e })), nextId: s.nextId,
		cuts: s.cuts.map((c) => ({ ...c })), crumbles: s.crumbles.map((c) => ({ ...c })), traps: s.traps.map((t) => ({ ...t })),
		shade: s.shade ? { ...s.shade } : null, hist: s.hist.map((h) => ({ ...h })), death: s.death ? { ...s.death } : null,
	};
}
export function restore(j) {
	if (!j || j.v !== FORMAT) throw new Error('descent: a save of format ' + (j && j.v) + ', this reads ' + FORMAT);
	return {
		v: j.v, seed: j.seed, level: j.level, t: j.t, total: j.total, prev: j.prev, phase: j.phase,
		p: { ...j.p }, layer: j.layer, lock: j.lock, cam: { x: j.cam.x, y: j.cam.y },
		lvl: { w: j.lvl.w, h: j.lvl.h, entrance: { ...j.lvl.entrance }, exit: { ...j.lvl.exit }, doors: j.lvl.doors.map((d) => ({ ...d })), crumbly: j.lvl.crumbly },
		grids: j.grids.map((g) => Grid.restore(g)),
		things: j.things.map((t) => ({ ...t })), fires: j.fires.map((f) => ({ ...f })), fx: j.fx.map((e) => ({ ...e })), nextId: j.nextId,
		cuts: j.cuts.map((c) => ({ ...c })), crumbles: j.crumbles.map((c) => ({ ...c })), traps: j.traps.map((t) => ({ ...t })),
		shade: j.shade ? { ...j.shade } : null, hist: j.hist.map((h) => ({ ...h })), death: j.death ? { ...j.death } : null,
	};
}

/** What is drawn (and what a spectator is sent): the state itself. Nothing in it is hidden from the player. */
export const view = (s) => s;
/** One line for a watch list. */
export const label = (s) => (s.phase === 'won' ? AREA + ' cleared' : s.phase === 'dead' ? 'Died on ' + AREA + ' ' + s.level : AREA + ' ' + s.level + ' of ' + LEVELS + (s.layer ? ' (behind a door)' : ''));

/** The engine, in the shape site/plat/tape.js Run wants. */
export const ENGINE = { step, snapshot, restore };
