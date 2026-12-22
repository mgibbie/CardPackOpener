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
// And (stage 4) gold, chests, keys and lockboxes, the Tollkeepers' Guild (trade.js); shrines, curses, poison,
// companions and the mount (bonds.js). The Gearmaw is next.
import { SUB, fdiv } from '../../site/plat/fixed.js';
import { Grid } from '../../site/plat/grid.js';
import { buttons } from '../../site/plat/tape.js';
import { follow } from '../../site/plat/canvas.js';
import { T } from './tiles.js';
import { M, BUTTONS, makePlayer, stepPlayer, grounded, height } from './move.js';
import { TEAM, makeSeat, sit, goldOf, viewOf } from './team.js';
import { makeLevel as makeLevel1 } from './gen.js';
import { makeLevel2 } from './gen2.js';
import { P, KINDS, addThing, thingById, stepThings, thingToPick, pickUp, throwHeld, useBomb, useRope, stepSwing, packThing, unpackThing } from './things.js';
import { H, SRC, hurtPlayer, stunPlayer, stepHollowing } from './harm.js';
import { landedOnSpikes, stepTraps } from './traps.js';
import { streams } from '../../site/plat/rng.js';
import { stepTrade, atCounter, buy, chestAt, openChest } from './trade.js';
import { stepBonds, stepMount, answer, companionsHome, mountAt, ride, dismount } from './bonds.js';
import { arena, thinkBoss, stepBoss } from './boss.js';
import { wills } from './creatures.js';
import { CW, cryptLevel, placeCrypt, cryptAt, openCrypt } from './crew.js';
import { COURSE, makeCourse } from './course.js';
import { noDrops, addDrops, recount, stepLiquids } from './liquid.js';
import { findMachines, stepForge } from './forge.js';
import { SE, placeIdol, stepSecret, hasRestoredIdol } from './secret.js';
import { ST, placeStones, stepStones } from './stones.js';
import { CU, findCurrents, stepCurrents } from './currents.js';
import { HOLLOW_REV, MOULD_REV, stepSpores, placeMould, stepMould, stick } from './hollows.js';
import { FAUNA_REV, FAUNA2_REV, stepFauna, stepFauna2 } from './fauna.js';
import { FROST_REV, frostify, stepIcicles, afterMove, hooks as frostHooks } from './frost.js';
import { FROSTFAUNA_REV, FROSTFAUNA2_REV, placeFrostFauna, placeFrostFauna2, stepFrostFauna, stepFrostFauna2 } from './frostfauna.js';
frostHooks.fauna = placeFrostFauna; frostHooks.fauna2 = placeFrostFauna2;
import { MINESFAUNA_REV, placeMinesFauna, stepMinesFauna } from './minesfauna.js';
import { WORKS_REV, worksify, stepWorks } from './works.js';
import { CLOCKFAUNA_REV, placeClockFauna, stepClockFauna } from './clockfauna.js';
import { MOTHER_REV, MC as MOTHER, grotto, stepMother } from './mothercap.js';
import { MINES_REV, MINES2_REV, minify, railify, stepMines, cartPre, cartPost, dig } from './mines.js';

wills.gearmaw = thinkBoss;

export const FORMAT = 1;
// The rules a run plays by. A run keeps the rules it began on (s.rev), so a replay made before a change still plays:
//   1  the Rootworks (4 levels), then the Gearmaw
//   2  the Rootworks, the Drowned Cisterns (3 levels), then the Gearmaw
//   3  the Rootworks' last level has two ways down: the Drowned Cisterns or the Ember Forge (3 levels each)
//   4  then the Vaults (3 levels), before the Gearmaw
//   5  the secret route (secret.js): the idol, the sealed door, the Hidden Archive
export const RULES_REV = 29;
/** Rules 10 (Plans/DESCENT_2_PLAN.md stage A): the Rootworks are built by gen2.js (the genre's rules; rooms of 10 x 8). */
export const GEN2_REV = 10;
/** Rules 11 (stage A3): gen2's machine rooms (2 x 1, 1 x 2, 2 x 2) and feelings (pitch dark: torches, the light low;
 *  echoing: a 6 x 6 level). The run's rev goes to gen2, so a rules-10 run keeps the very levels it had. */
export const FEEL_REV = 11;
/** Rules 12 (stage A4): the Drowned Cisterns are built by gen2 too (descent/levels/cisterns.js); spikes only on flat floor. */
export const CIST_REV = 12;
/** Which of gen2's areas this run's rules build with it. */
/** Rules 13 (stage A4): the Ember Forge by gen2 (descent/levels/forge.js): magma, flame vents and presses from its templates. */
export const FORGE_REV = 13;
/** Rules 14 (stage A4): the Vaults and the Hidden Archive by gen2 too (vaults.js, archive.js): every area. And each area's gold
 *  as it was before gen2 (the owner, 2026-12-21: "Match the old gold"): the templates' treasure trimmed to a budget. */
export const VAULT_REV = 14;
/** Rules 15 (stage C, the owner 2026-12-21: "3 acts, Gearmaw ends act 1"; "Choose: cash out or go deeper"): the Gearmaw's
 *  hall opens 2 ways when it falls. Its way out ends the run, won, as before; the other goes DEEPER, into act 2 (the Fungal
 *  Hollows first, descent/levels/hollows.js). Going deeper keeps the Gearmaw's stars; act 2's levels add theirs. */
export const DEEP_REV = 15;
/** Rules 16 (stage C, the owner's pick: the Fungal Hollows' own mechanics): bounce caps, puffballs and their sleeping
 *  spores (hollows.js), from the Hollows' rules-16 templates (descent/levels/hollows2.js; rules 15's are kept as they were). */
export { HOLLOW_REV };
/** Rules 17 (stage C, the owner's pick): the Hollows' CREEPING MOULD (hollows.js): sticky patches on its floors that creep,
 *  and burn. Placed when a level is entered, from its seed: rules 16's levels are built as they were. */
export { MOULD_REV };
/** Rules 18 (stage C): the Hollows' own creatures, the first four (fauna.js): sporelings, glowmoths, mould slugs, puff
 *  spitters, from the Hollows' rules-18 templates (hollows3.js; rules 16-17 keep hollows2.js). */
export { FAUNA_REV };
/** Rules 19 (stage C): the Hollows' second four creatures (fauna.js): shroom shamblers, mycelids, hollow beetles, cap
 *  toads, from hollows4.js (rules 18 keeps hollows3.js). */
export { FAUNA2_REV };
/** Rules 20 (stage C, the owner 2026-12-22): act 2's BRANCH below the Hollows: the Frost Deeps or the Crystal Mines
 *  (descent/levels/frost.js, crystal.js), by two doors on the Hollows' last level as the Rootworks' (s.branch2). */
export const BRANCH_REV = 20;
/** Rules 21 (stage C, the owner's pick): the Frost Deeps' own mechanics (frost.js): ice floors that slide, icicles that drop,
 *  frozen pools, the cold. Laid on a Frost level as it is built, from its seed: rules 20's levels are as they were. */
export { FROST_REV };
/** Rules 22 (stage C): the Frost Deeps' creatures, the first four (frostfauna.js): rimewings, skate seals, snow lurkers,
 *  frost brutes, placed as the level is built (frost.js). */
export { FROSTFAUNA_REV };
/** Rules 23 (stage C): the Frost Deeps' second four creatures (frostfauna.js): ice wraiths, rime spinners, shardcrabs,
 *  glacier tortoises, placed after the first four as the level is built. */
export { FROSTFAUNA2_REV };
/** Rules 24 (stage C, the owner's pick): the Crystal Mines' lasers, crystal mirrors and cave-ins (mines.js), laid on as the
 *  level is built: rules 23's levels are as they were. */
export { MINES_REV };
/** Rules 25 (stage C): the Crystal Mines' carts on their rails and digging gems from the veins (mines.js part 2). */
export { MINES2_REV };
/** Rules 26 (stage C): the Crystal Mines' eight creatures (minesfauna.js): rock moles, crystal golems, kobold sappers, glint flies,
 *  lost miners, tunnel worms, quartz rams and geode slimes, laid on after the lasers, roofs and rails. And a hit taken in a
 *  mine cart is yours (on rules 25 the cart took it, as a strider does, and broke). */
export { MINESFAUNA_REV };
/** Rules 27 (stage C, the owner's pick): the CLOCKWORK DEPTHS (descent/levels/clockwork.js), act 2's last area, 3 levels below
 *  the Frost or the Mines: dry Forge-like works, presses and vents oftener, and its own works laid on as each level is built
 *  (works.js): conveyor belts, gates on a clock, saw blades on their tracks. Until its boss comes, its last exit wins the run. */
export { WORKS_REV };
/** Rules 28 (stage C): the Clockwork Depths' eight automata (clockfauna.js): coglings, spring hoppers, brass turrets, rollers,
 *  sentries, copper drones, boiler imps and magnet bots, laid on after the belts, gates and saws. */
export { CLOCKFAUNA_REV };
/** Rules 29 (stage C, the owner's pick): MOTHER CAP, act 2's boss, in her grotto below the Clockwork Depths (mothercap.js).
 *  Beaten, her grotto's way out wins the run (and pays her stars). */
export { MOTHER_REV };
export const MOTHER_NAME = 'Mother Cap';
/** Act 2's areas, in order (more come, then its boss; until then the last act-2 level's exit wins the run). */
export const ACT2 = (rev, branch2 = '') => (rev >= 27 ? ['hollows', branch2 || 'frost', 'clockwork'] : rev >= 20 ? ['hollows', branch2 || 'frost'] : rev >= DEEP_REV ? ['hollows'] : []);   // (rules 20: the branch below the Hollows)
const GEN2_AREAS = (rev) => (rev >= 27 ? ['roots', 'cisterns', 'forge', 'vaults', 'archive', 'hollows', 'frost', 'crystal', 'clockwork'] : rev >= 20 ? ['roots', 'cisterns', 'forge', 'vaults', 'archive', 'hollows', 'frost', 'crystal'] : rev >= DEEP_REV ? ['roots', 'cisterns', 'forge', 'vaults', 'archive', 'hollows'] : rev >= VAULT_REV ? ['roots', 'cisterns', 'forge', 'vaults', 'archive'] : rev >= FORGE_REV ? ['roots', 'cisterns', 'forge'] : rev >= CIST_REV ? ['roots', 'cisterns'] : rev >= GEN2_REV ? ['roots'] : []);
/** The level `level` of this run, by the generator its rules use. */
function makeLevel(s, level) {
	const here = whereIs(s, level);
	if (here.area === 'hollows' && s.rev >= HOLLOW_REV) { const lv = makeLevel2(s.seed, level, s.rev >= FAUNA2_REV ? 'hollows4' : s.rev >= FAUNA_REV ? 'hollows3' : 'hollows2', { areaLevel: here.n, areaLevels: here.of, rev: 13 }); lv.area = 'hollows'; return lv; }   // (rules 16: its own templates)
	// (the branch's two areas share their level numbers: each its own seed, or both ways down would be the same cave)
	const seed = here.area === 'frost' ? (s.seed ^ 0x5f3d1) >>> 0 : here.area === 'crystal' ? (s.seed ^ 0xc4a7b) >>> 0 : here.area === 'clockwork' ? (s.seed ^ 0x2b9e7) >>> 0 : s.seed;
	if (here.area === 'clockwork') { const lv = worksify(makeLevel2(seed, level, 'clockwork', { areaLevel: here.n, areaLevels: here.of, rev: 13 }), seed, level); return s.rev >= CLOCKFAUNA_REV ? placeClockFauna(lv, seed, level) : lv; }   // (rules 27: its belts, gates and saws; rules 28: its automata)
	if (here.area === 'crystal' && s.rev >= MINES_REV) { const lv = minify(makeLevel2(seed, level, 'crystal', { areaLevel: here.n, areaLevels: here.of, rev: 13 }), seed, level); if (s.rev < MINES2_REV) return lv; railify(lv, seed, level); return s.rev >= MINESFAUNA_REV ? placeMinesFauna(lv, seed, level) : lv; }   // (rules 24: the mines' lasers and weak roofs)
	if (here.area === 'frost' && s.rev >= FROST_REV) return frostify(makeLevel2(seed, level, 'frost', { areaLevel: here.n, areaLevels: here.of, rev: 13 }), seed, level, s.rev);   // (rules 21: the ice laid on)
	return GEN2_AREAS(s.rev).includes(here.area) ? makeLevel2(seed, level, here.area, { areaLevel: here.n, areaLevels: here.of, rev: s.rev >= VAULT_REV ? 13 : s.rev >= CIST_REV ? 12 : s.rev >= FEEL_REV ? 11 : 10 }) : makeLevel1(s.seed, level, here.area);
}
/** Tunnel runs (plan section 7): a run that starts at the second or third area, with a fixed kit, for half stars. */
export const SHORT = Object.freeze({ REV: 7, BOMBS: 6, ROPES: 6, ITEM: 'pot' });
export const AREAS = Object.freeze({ roots: { name: 'The Rootworks', levels: 4 }, cisterns: { name: 'The Drowned Cisterns', levels: 3 }, forge: { name: 'The Ember Forge', levels: 3 }, vaults: { name: 'The Vaults', levels: 3 }, archive: { name: 'The Hidden Archive', levels: 1 }, hollows: { name: 'The Fungal Hollows', levels: 3 }, frost: { name: 'The Frost Deeps', levels: 3 }, crystal: { name: 'The Crystal Mines', levels: 3 }, clockwork: { name: 'The Clockwork Depths', levels: 3 } });
/** The areas a run goes through, in order (branch: the way taken down from the Rootworks, once it is taken; archive: the sealed door was opened). */
export const route = (rev, branch, archive) => (rev >= 4 ? (archive ? ['roots', branch || 'cisterns', 'vaults', 'archive'] : ['roots', branch || 'cisterns', 'vaults']) : rev >= 2 ? ['roots', rev >= 3 && branch ? branch : 'cisterns'] : ['roots']);
/** How many generated levels a run has before the Gearmaw. */
export const levelsOf = (s) => route(s.rev, s.branch, s.archive).reduce((n, a) => n + AREAS[a].levels, 0);
/** Where level n of a run is: { area, n (in the area), of } (the Gearmaw's hall: area 'boss'). */
export function whereIs(s, level = s.level) {
	let left = level;
	for (const a of route(s.rev, s.branch, s.archive)) { if (left <= AREAS[a].levels) return { area: a, n: left, of: AREAS[a].levels }; left -= AREAS[a].levels; }
	if (left === 1) return { area: 'boss', n: 1, of: 1 };
	left -= 1;   // (past the Gearmaw's hall: act 2, rules 15)
	for (const a of ACT2(s.rev, s.branch2)) { if (left <= AREAS[a].levels) return { area: a, n: left, of: AREAS[a].levels, act: 2 }; left -= AREAS[a].levels; }
	if (s.rev >= MOTHER_REV) return { area: 'boss2', n: 1, of: 1, act: 2 };   // (rules 29: Mother Cap's grotto)
	return { area: 'boss', n: 1, of: 1 };
}
/** Act 2's levels (0 before rules 15). */
export const deepLevels = (s) => ACT2(s.rev, s.branch2).reduce((n, a) => n + AREAS[a].levels, 0);
/** Levels cleared: the whole of act 1 and the hall once the Gearmaw is beaten and left; then act 2's. */
export const cleared = (s) => (s.phase === 'won' ? (s.act === 2 ? s.level : levelsOf(s) + 1) : s.level - 1);
export const B = buttons(BUTTONS);
export const VIEW_W = 400, VIEW_H = 225;   // the camera is close (plan section 11)
export const LEVELS = 10;                  // a run by today's rules: 4 + 3 + 3 levels, then the Gearmaw's hall (levelsOf(s) for a given run)
export const BOSS_NAME = 'The Gearmaw';
// stars are paid once, when a run ends (plan section 12): 1 a level cleared, 1 per 2,000 gold, 25 for the Gearmaw
export const STARS = Object.freeze({ LEVEL: 1, GOLD_PER: 2000, BOSS: 25, ARCHIVE: 15, DEEP: 10, MOTHER: MOTHER.STARS });   // (MOTHER: Mother Cap beaten, rules 29)   // (DEEP: act 2 come through, rules 15)
export const DOOR_TICKS = 18;              // a layer door takes this long; nothing else happens meanwhile
export const AREA = 'The Rootworks';
const TS = T * SUB;

/** Puts the run at the start of a level (lv = what gen.js makeLevel gives; a test may hand-make one). */
function load(s, lv, level) {
	sit(s, 0);
	const olds = s.team ? s.team.map((m) => m.p) : [s.p];   // (a team: one for each seat)
	const hands = olds.map((old) => ({ carried: old ? thingById(s, old.hold) : null, ridden: old && old.mount ? thingById(s, old.mount) : null }));
	s.level = level; s.t = 0;
	s.grids = [lv.front, lv.back];
	const here = whereIs(s, level);
	s.lvl = { seal: s.rev >= SE.REV && here.area === 'vaults' && here.n === here.of && lv.area === 'vaults' && lv.exit2 ? { x: lv.exit2.x, y: lv.exit2.y } : null, exit2: s.rev >= 3 && level === AREAS.roots.levels && lv.exit2 ? { x: lv.exit2.x, y: lv.exit2.y } : null, machines: findMachines(lv.front), area: lv.area || (lv.boss ? 'boss' : 'roots'), feature: lv.feature || '', ...(lv.torches && lv.torches.length ? { torches: lv.torches.map((t) => ({ x: t.x, y: t.y })) } : {}), spring: lv.spring ? { x: lv.spring.x, y: lv.spring.y } : null, w: lv.w, h: lv.h, entrance: { ...lv.entrance }, exit: { ...lv.exit }, doors: lv.doors.map((d) => ({ x: d.x, y: d.y, kind: d.kind })), crumbly: lv.front.count((v) => v === 10) > 0 ? 1 : 0, shrine: lv.shrine ? { x: lv.shrine.x, y: lv.shrine.y } : null };
	if (s.rev >= BRANCH_REV && here.area === 'hollows' && here.n === here.of && lv.exit2) s.lvl.exit2 = { x: lv.exit2.x, y: lv.exit2.y, to: 'crystal', main: 'frost' };   // (rules 20: the Hollows' last level opens 2 ways down)
	s.lvl.currents = s.rev >= CU.REV && lv.area === 'cisterns' ? findCurrents(s.seed, lv, level) : [];
	const fresh = olds.map((old, i) => {
		const p = makePlayer(lv.entrance.x, lv.entrance.y); p.mode = 'ground';
		if (old) for (const f of ['run', 'bombs', 'ropes', 'face', 'hp', 'gold', 'curse', 'poison', 'poisonT', 'soles']) p[f] = old[f];
		p.air = 600; p.swim = 0; p.ward = old ? old.ward || 0 : 0;
		if (s.team && s.team[i].out) { p.hp = TEAM.BACK_HP; p.poison = 0; p.poisonT = 0; }   // one who died is back, on 1 heart
		return p;
	});
	if (s.team) s.team.forEach((m, i) => { m.p = fresh[i]; m.out = 0; m.layer = 0; m.lock = 0; });
	s.p = fresh[0];
	s.rs = streams(s.seed)('rolls:' + level).state; s.confirm = null; s.asked = 0; s.shop = null;
	s.boss = lv.boss ? { way: { x: lv.way.x, y: lv.way.y }, dead: 0 } : null; s.quakes = [];
	if (s.rev >= WORKS_REV) s.works = lv.works ? JSON.parse(JSON.stringify(lv.works)) : null;   // (rules 27)
	if (s.rev >= MINES_REV) s.mines = lv.mines ? JSON.parse(JSON.stringify(lv.mines)) : null;   // (rules 24)
	s.drops = noDrops(); s.wetW = null; s.wetM = null;
	for (const q of lv.liquids || []) addDrops(s, q.x * T, q.y * T, (q.x + 1) * T, (q.y + 1) * T, q.k);   // a tile of water (0) or magma (1)
	recount(s);
	s.layer = 0; s.lock = 0;
	s.things = []; s.fires = []; s.fx = []; s.cuts = []; s.crumbles = []; s.shade = null;
	s.traps = (lv.traps || []).map((t) => ({ ...t }));
	for (const t of lv.things || []) {
		const K = KINDS[t.k], cx = t.x * TS + (TS >> 1);
		if (t.hang) addThing(s, t.k, cx, t.y * TS + K.h * SUB, t.layer || 0, { ...(t.more || {}), hang: 1 });
		else if (t.roof === 1) addThing(s, t.k, cx, t.y * TS + K.h * SUB, t.layer || 0, t.more);   // roosting, its back to the roof
		else if (t.roof === 2) addThing(s, t.k, cx, t.y * TS + K.h * SUB + 6 * SUB, t.layer || 0, { ax: t.x, ay: t.y - 2, ...(t.more || {}) });   // on a thread from the roof 2 tiles up
		else addThing(s, t.k, cx, (t.y + 1) * TS, t.layer || 0, t.more);
	}
	if (s.rev >= SE.REV && level === SE.IDOL_LEVEL && lv.area === 'roots' && lv.doors.length) placeIdol(s, lv);
	if (s.rev >= CW.REV && s.crypt && !s.rescued && level === cryptLevel(s.seed) && lv.area === 'roots' && lv.doors && lv.doors.length) placeCrypt(s, lv);
	if (s.rev >= ST.REV && lv.area === 'vaults' && !lv.boss) placeStones(s, lv, level);
	if (s.rev >= MOULD_REV) { s.mould = null; if (lv.area === 'hollows' && !lv.boss) placeMould(s, lv, level); }
	if (lv.shop) { const keeper = s.things.find((t) => t.k === 'keeper'); s.shop = { layer: lv.shop.layer === undefined ? 1 : lv.shop.layer, x0: lv.shop.x0, x1: lv.shop.x1, y0: lv.shop.y0, y1: lv.shop.y1, keeper: keeper ? keeper.id : 0 }; }
	// the guild remembers a robbery: an enforcer stands at the exit of every level after it
	if (s.guild.hostile) addThing(s, 'keeper', lv.exit.x * TS + (TS >> 1), (lv.exit.y + 1) * TS, 0);
	// what was in your hands, and what you were riding, comes down with you (a companion goes home instead)
	fresh.forEach((p, i) => {
		const { carried, ridden } = hands[i];
		if (ridden && !ridden.gone && !ridden.dead && ridden.k !== 'cart') { const th = addThing(s, 'strider', p.x, p.y + M.H, 0, { hp: ridden.hp, held: 2 }); p.mount = th.id; }
		if (carried && !carried.gone && carried.k !== 'pal') { const th = addThing(s, carried.k, p.x, p.y, 0, { hp: carried.hp, stun: carried.stun, dead: carried.dead, fuse: carried.fuse, fire: carried.fire, held: 1, by: 0, val: carried.val, it: carried.it, price: carried.price, paid: carried.paid, var: carried.var }); p.hold = th.id; }
	});
	const carried = s.team ? null : hands[0].carried;
	// what the digger asks for (camp.js): an unbroken pot, carried down into the second area, and into the third
	if (carried && !carried.gone && carried.k === SHORT.ITEM && here.n === 1 && !s.start) s.brought |= here.area === 'cisterns' || here.area === 'forge' ? 1 : here.area === 'vaults' ? 2 : 0;
	s.cam = camTarget(s, { x: 0, y: 0 }, 1);
	if (s.team) s.team.forEach((m, i) => { m.cam = i ? camOf(s, m.p, { x: 0, y: 0 }, 1) : s.cam; });
}
const blank = (seed, rev = RULES_REV) => ({ v: FORMAT, rev, branch: '', archive: 0, secret: 0, char: 0, crypt: 0, rescued: 0, start: 0, brought: 0, train: 0, seed: seed >>> 0, level: 0, t: 0, total: 0, prev: 0, phase: 'play', team: null, seat: 0, p: null, layer: 0, lock: 0, cam: { x: 0, y: 0 }, lvl: null, grids: null, things: [], fires: [], fx: [], nextId: 1, cuts: [], crumbles: [], traps: [], shade: null, hist: [], death: null,
	guild: { hostile: 0 }, shop: null, favour: 0, confirm: null, asked: 0, saved: 0, rs: 0, boss: null, quakes: [], bank: { levels: 0, gold: 0 }, drops: noDrops(), wetW: null, wetM: null });

/** Makes a run a team's: n seats (chars: who each plays, a look only). */
function seat(s, n, chars) {
	s.team = Array.from({ length: Math.max(2, Math.min(TEAM.MAX, n | 0)) }, (_, i) => makeSeat(chars && chars[i] >= 0 && chars[i] <= 3 ? chars[i] : 0));
	s.hist = s.team[0].hist; s.cam = s.team[0].cam; s.char = s.team[0].char;
}
/** opts (crew.js): { char: 0-3 who plays (a look only), crypt: 0-3 who lies in this run's crypt (0: no crypt) }. */
export function newRun(seed, rev = RULES_REV, opts = null) {
	const s = blank(seed, rev);
	if (opts && rev >= CW.REV) { s.char = opts.char >= 0 && opts.char <= 3 ? opts.char | 0 : 0; s.crypt = opts.crypt >= 1 && opts.crypt <= 3 ? opts.crypt | 0 : 0; }
	if (opts && opts.players >= 2) {   // a team (team.js): 2 to 4 adventurers, each on their own seat. No crypt, no tunnel start.
		seat(s, opts.players, opts.chars); s.crypt = 0;
	}
	if (opts && !s.team && rev >= SHORT.REV && (opts.start === 2 || opts.start === 3)) {   // a tunnel run: it begins in the second or third area, with the kit
		s.start = opts.start; s.branch = opts.branch === 'forge' ? 'forge' : 'cisterns';
		const level = skipped(s) + 1;
		load(s, makeLevel(s, level), level);
		s.p.bombs = SHORT.BOMBS; s.p.ropes = SHORT.ROPES; s.bank = { levels: level - 1, gold: 0 };
		return s;
	}
	load(s, makeLevel(s, 1), 1);
	return s;
}
/** The training course (course.js): one safe level. Not a run: it pays nothing, and nothing comes for you. */
export function newCourse() {
	const s = blank(1);
	s.train = 1;
	load(s, makeCourse(), 1);
	s.p.bombs = COURSE.BOMBS; s.p.ropes = COURSE.ROPES;
	return s;
}
/** The levels a tunnel run did not play. */
export const skipped = (s) => (s.start === 2 ? AREAS.roots.levels : s.start === 3 ? AREAS.roots.levels + AREAS[s.branch || 'cisterns'].levels : 0);
/** A run on a hand-made level (tests, and later the training course): lv = { w, h, front, back, entrance, exit, doors, things }. */
export function runOn(lv, seed = 1, players = 0) {
	const s = blank(seed);
	if (players >= 2) seat(s, players);
	load(s, lv, 1);
	return s;
}

const camTarget = (s, cam, ease) => camOf(s, s.p, cam, ease);
function camOf(s, p, cam, ease) {
	const h = height(p);
	const look = p.look > M.LOOK_AFTER ? -M.LOOK : p.look < -M.LOOK_AFTER ? M.LOOK : 0;
	return follow(cam, (p.x + (M.W >> 1)) >> 8, ((p.y + h) >> 8) - 11 + look, VIEW_W, VIEW_H, s.lvl.w * T, s.lvl.h * T, ease);
}

/** What Door would do where the adventurer stands: { kind: 'buy' | 'exit' | 'layer' | 'chest' | 'ride' | 'off', ... } | null. */
export function doorAt(s) {
	const p = s.p;
	if (!grounded(p, s.grids[s.layer]) || p.mode !== 'ground') return null;
	const tx = fdiv(p.x + (M.W >> 1), TS), ty = fdiv(p.y + M.H - 1, TS);
	const paying = atCounter(s);
	if (paying) return { kind: 'buy', th: paying };
	// (the Rootworks' last level has two ways down: each door says where it goes)
	if (s.layer === 0 && tx === s.lvl.exit.x && ty === s.lvl.exit.y) return { kind: 'exit', to: s.lvl.exit2 ? s.lvl.exit2.main || (s.lvl.exit2.to !== 'deeper' ? 'cisterns' : '') : '' };   // (exit2.main: where the first door goes, rules 20)
	if (s.layer === 0 && s.lvl.exit2 && tx === s.lvl.exit2.x && ty === s.lvl.exit2.y) return { kind: 'exit', to: s.lvl.exit2.to || 'forge' };   // (the Rootworks' second way: the Forge; the Gearmaw's hall's: deeper)
	// (the sealed door, secret.js: it opens only to the restored idol)
	if (s.layer === 0 && s.lvl.seal && tx === s.lvl.seal.x && ty === s.lvl.seal.y) return hasRestoredIdol(s) ? { kind: 'exit', to: 'archive' } : { kind: 'sealed' };
	const door = s.lvl.doors.find((d) => d.x === tx && d.y === ty);
	if (door) return { kind: 'layer', door };
	const crypt = cryptAt(s);
	if (crypt) return { kind: 'crypt', th: crypt };
	const chest = chestAt(s);
	if (chest) return { kind: 'chest', th: chest };
	const strider = mountAt(s);
	if (strider) return { kind: 'ride', th: strider };
	return p.mount ? { kind: 'off' } : null;
}

/** The seated adventurer's part of a tick: a door's passage, or the Door button and then their own step. -> true if the level (or the run) ended */
function act(s, held, hit) {
	if (s.lock > 0) { if (--s.lock === DOOR_TICKS >> 1) s.layer ^= 1; return false; }   // stepping through a layer door: half way, the layer changes
	if (hit('door')) {
		const at = doorAt(s);
		if (at && at.kind === 'exit') {
			if (s.train) { s.phase = 'won'; return true; }   // the course is done
			companionsHome(s);
			if (at.to === 'archive') { s.archive = 1; s.secret = Math.max(s.secret, 3); const idol = thingById(s, s.p.hold); if (idol) { idol.gone = 1; s.p.hold = 0; } }   // the door keeps the idol
				else if (at.to === 'deeper') s.act = 2;   // (rules 15) past the Gearmaw, into act 2: its stars are kept
				else if (at.to === 'frost' || at.to === 'crystal') s.branch2 = at.to;   // (rules 20) the way down from the Hollows
				else if (at.to) s.branch = at.to;   // the way down is chosen
			s.bank = { levels: s.level, gold: goldOf(s) };   // what an abandoned run still pays: what you had at the last exit
			if (s.act !== 2 && s.level > levelsOf(s)) { s.phase = 'won'; return true; }   // out of the Gearmaw's hall: the run is won
			if (s.act === 2 && s.level >= levelsOf(s) + 1 + deepLevels(s) + (s.rev >= MOTHER_REV ? 1 : 0)) { s.phase = 'won'; return true; }   // (rules 29: out of Mother Cap's grotto)   // (act 2's last level, for now: up and out, won)
			load(s, s.level === levelsOf(s) ? arena() : s.rev >= MOTHER_REV && s.act === 2 && s.level === levelsOf(s) + 1 + deepLevels(s) ? grotto() : makeLevel(s, s.level + 1), s.level + 1);
			return true;
		}
		if (at && at.kind === 'sealed') s.fx.push({ k: 'twang', x: s.p.x, y: s.p.y, layer: 0, t: 10 });
			else if (at && at.kind === 'buy') buy(s, at.th);
		else if (at && at.kind === 'chest') openChest(s, at.th);
		else if (at && at.kind === 'crypt') openCrypt(s, at.th);
		else if (at && at.kind === 'ride') ride(s, at.th);
		else if (at && at.kind === 'off') dismount(s);
		else if (at) { s.lock = DOOR_TICKS; s.p.vx = 0; s.p.look = 0; }
	}
	const was = { air: s.p.mode === 'air', vy: s.p.vy }, x0 = s.p.x;
	if (s.rev >= MINES2_REV && s.p.mount && s.lock === 0) cartPre(s, hit, dismount);   // (rules 25: Jump gets you out of a cart)
	if (s.lock === 0) stepAdventurer(s, held, hit);
	if (s.rev >= MINES2_REV && s.p.mount && s.lock === 0) cartPost(s, held, x0);   // (in a cart, its rail decides where you go)
	if (s.rev >= MINES2_REV && s.lvl.area === 'crystal') dig(s);   // (the sword at a gem vein)
	if (s.rev >= FROST_REV && s.lvl.area === 'frost') afterMove(s, was);   // (rules 21: a hard landing on a lid of ice; the cold)
	if (s.rev >= MOULD_REV && s.mould) stick(s);   // (on mould: no faster than half a walk)
	return false;
}
/** The world's part of a tick. */
function world(s) {
	stepStones(s);
	stepThings(s, { get jump() { return !!(s.prev & B.bit.jump); } });   // (is the seated adventurer holding Jump: a stomp's bounce)
	if (s.rev >= HOLLOW_REV) stepSpores(s);   // (the puffballs' clouds)
	if (s.rev >= FAUNA_REV) stepFauna(s);   // (a sporeling's death, a spore ball's burst)
	if (s.rev >= FROST_REV) stepIcicles(s);
	if (s.rev >= FROSTFAUNA_REV) stepFrostFauna(s);   // (a brute's snowballs)
	if (s.rev >= FROSTFAUNA2_REV) stepFrostFauna2(s);   // (a spinner's webs)
	if (s.rev >= MINES_REV) stepMines(s);   // (the mines' lasers and cave-ins)
	if (s.rev >= MINESFAUNA_REV) stepMinesFauna(s);
	if (s.rev >= WORKS_REV) stepWorks(s);
	if (s.rev >= CLOCKFAUNA_REV) stepClockFauna(s);   // (a drone's sparks)   // (the Clockwork Depths' gates, blades and belts)   // (a lost miner's theft, a slime's split)   // (the Frost's icicles: they shake, then drop)
	if (s.rev >= FAUNA2_REV) stepFauna2(s);   // (a shambler's spores when hit, a mycelid's tangle)
	if (s.rev >= MOULD_REV) stepMould(s);   // (the Hollows' mould: burnt, and creeping)
	stepTrade(s);
	stepBonds(s);
	if (s.lvl.spring && s.t % 4 === 0 && s.drops.x.length < 1200) { const d = s.drops; d.x.push(s.lvl.spring.x * TS + (TS >> 1) + ((s.t >> 2) % 5 - 2) * 2 * SUB); d.y.push(s.lvl.spring.y * TS + 3 * SUB); d.vx.push(0); d.vy.push(0); d.k.push(0); }   // a flooding level's spring
	stepLiquids(s);
	stepCurrents(s);
	stepTraps(s);
	stepForge(s);
	stepSecret(s);
	stepBoss(s);
	if (s.rev >= MOTHER_REV) stepMother(s);   // (Mother Cap's end)
	if (!s.train) stepHollowing(s);
}

/** One tick. mask: the buttons held (a team: an array, one mask for each seat). */
export function step(s, mask) {
	if (s.phase !== 'play') return;   // over (dead, or won): nothing moves, nothing changes
	if (s.team) { stepTeam(s, mask); return; }
	const prev = s.prev;
	s.prev = mask;
	const held = (b) => !!(mask & B.bit[b]), hit = (b) => !!(mask & B.bit[b]) && !(prev & B.bit[b]);
	if (s.confirm) {   // a question is on the screen: the world waits for Yes (Jump) or No (Swing)
		if (hit('jump')) answer(s, true); else if (hit('swing')) answer(s, false);
		return;
	}
	s.t++; s.total++;
	if (act(s, held, hit)) return;
	stepMount(s);
	world(s);
	s.cam = camTarget(s, s.cam, 6);
}
/** A team's tick: each living adventurer acts in seat order, then the world moves once. */
function stepTeam(s, masks) {
	const n = s.team.length, of = (i) => (Array.isArray(masks) ? masks[i] | 0 : i === 0 ? masks | 0 : 0);
	if (s.confirm) {   // the question is one adventurer's to answer; the world waits for them
		const who = s.confirm.seat | 0;
		let yes = false, no = false;
		for (let i = 0; i < n; i++) {
			sit(s, i);
			const prev = s.prev, m = of(i);
			s.prev = m;
			if (i === who) { yes = !!(m & B.bit.jump) && !(prev & B.bit.jump); no = !!(m & B.bit.swing) && !(prev & B.bit.swing); }
		}
		sit(s, who);
		if (s.team[who].out) answer(s, false); else if (yes) answer(s, true); else if (no) answer(s, false);
		sit(s, 0);
		return;
	}
	s.t++; s.total++;
	for (let i = 0; i < n; i++) {
		sit(s, i);
		const prev = s.prev, m = of(i);
		s.prev = m;
		if (s.team[i].out) continue;
		const held = (b) => !!(m & B.bit[b]), hit = (b) => !!(m & B.bit[b]) && !(prev & B.bit[b]);
		if (act(s, held, hit)) { sit(s, 0); return; }   // (the first to open the way down takes everyone)
		stepMount(s);
	}
	if (s.phase === 'play') {
		world(s);
		for (let i = 0; i < n; i++) if (!s.team[i].out) { sit(s, i); s.cam = camTarget(s, s.cam, 6); }
	}
	sit(s, 0);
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
		// in the saddle, Down + Jump gets off (and is not a jump)
		const off = p.mount && held('down') && hit('jump');
		if (off) dismount(s);
		stepPlayer(p, g, held, off ? (b) => b !== 'jump' && hit(b) : hit);
		if (landedOnSpikes(s, vyBefore, P.SPIKE_V)) { hurtPlayer(s, 99, SRC.spikes, { kill: true }); return; }
		// a long fall hurts and knocks you flat: 1 heart at 8 tiles, 1 more for every 4 after
		const feet = p.y + height(p), supported = grounded(p, g) || p.mode === 'hang' || p.mode === 'climb' || p.mode === 'mantle';
		if (p.swim) p.fy = feet;   // water breaks a fall
		else if (supported) {
			const fell = feet - p.fy; p.fy = feet;
			if (fell >= P.FALL_STUN * TS && p.mode !== 'hang' && p.mode !== 'climb') { hurtPlayer(s, 1 + fdiv(fell - P.FALL_STUN * TS, 4 * TS), SRC.fall); stunPlayer(s, H.STUN, 0, 0, SRC.fall); }
		} else if (p.vy <= 0) p.fy = feet;
	}
	stepSwing(s);
}

export function snapshot(s) {
	sit(s, 0);
	const j = {
		v: s.v, rev: s.rev, branch: s.branch, archive: s.archive, secret: s.secret, char: s.char, crypt: s.crypt, rescued: s.rescued, start: s.start, brought: s.brought, train: s.train, seed: s.seed, level: s.level, t: s.t, total: s.total, prev: s.prev, phase: s.phase,
		p: { ...s.p }, layer: s.layer, lock: s.lock, cam: { x: s.cam.x, y: s.cam.y },
		lvl: { seal: s.lvl.seal ? { ...s.lvl.seal } : null, exit2: s.lvl.exit2 ? { ...s.lvl.exit2 } : null, machines: { vents: s.lvl.machines.vents.map((v) => ({ ...v })), presses: s.lvl.machines.presses.map((v) => ({ ...v })), slabs: s.lvl.machines.slabs.map((v) => ({ ...v })) }, area: s.lvl.area, feature: s.lvl.feature, ...(s.lvl.torches ? { torches: s.lvl.torches.map((t) => ({ ...t })) } : {}), currents: s.lvl.currents.map((c) => ({ ...c })), spring: s.lvl.spring ? { ...s.lvl.spring } : null, w: s.lvl.w, h: s.lvl.h, entrance: { ...s.lvl.entrance }, exit: { ...s.lvl.exit }, doors: s.lvl.doors.map((d) => ({ ...d })), crumbly: s.lvl.crumbly, shrine: s.lvl.shrine ? { ...s.lvl.shrine } : null },
		grids: s.grids.map((g) => g.snapshot()),
		things: s.things.map(packThing), fires: s.fires.map((f) => ({ ...f })), fx: s.fx.map((e) => ({ ...e })), nextId: s.nextId,
		cuts: s.cuts.map((c) => ({ ...c })), crumbles: s.crumbles.map((c) => ({ ...c })), traps: s.traps.map((t) => ({ ...t })),
		shade: s.shade ? { ...s.shade } : null, hist: s.hist.map((h) => ({ ...h })), death: s.death ? { ...s.death } : null,
		guild: { ...s.guild }, shop: s.shop ? { ...s.shop } : null, favour: s.favour, confirm: s.confirm ? { ...s.confirm } : null, asked: s.asked, saved: s.saved, rs: s.rs,
		boss: s.boss ? { way: { ...s.boss.way }, dead: s.boss.dead } : null, quakes: s.quakes.map((q) => ({ ...q })), bank: { ...s.bank },
		drops: { x: s.drops.x.slice(), y: s.drops.y.slice(), vx: s.drops.vx.slice(), vy: s.drops.vy.slice(), k: s.drops.k.slice() },
	};
	if (s.team) j.team = s.team.map((m, i) => ({ p: { ...m.p }, layer: i ? m.layer : s.layer, lock: i ? m.lock : s.lock, prev: i ? m.prev : s.prev, cam: i ? { x: m.cam.x, y: m.cam.y } : { x: s.cam.x, y: s.cam.y }, hist: (i ? m.hist : s.hist).map((h) => ({ ...h })), out: m.out, death: m.death ? { ...m.death } : null, char: m.char }));
	if (s.act) j.act = s.act;   // (rules 15: in act 2; only then, so older snapshots are as they were)
	if (s.branch2) j.branch2 = s.branch2;   // (rules 20: the way taken below the Hollows)
	if (s.works) j.works = JSON.parse(JSON.stringify(s.works));   // (rules 27: the works' gates and saws, on their levels only)
	if (s.mines) j.mines = JSON.parse(JSON.stringify(s.mines));   // (rules 24: the mines' lasers and weak roofs, on their levels only)
	if (s.spores && s.spores.length) j.spores = s.spores.map((c) => ({ ...c }));   // (rules 16: spore clouds, only while there are any)
	if (s.mould) j.mould = { at: [...s.mould.at], max: s.mould.max };   // (rules 17: the mould, only while there is any)
	return j;
}
/** The adventurer from a save: fields a run saved by an older build lacks take their starting values. */
function older(p) { const o = { ...p }; if (o.swim === undefined) o.swim = 0; if (o.air === undefined) o.air = 600; if (o.ward === undefined) o.ward = 0; return o; }
export function restore(j) {
	if (!j || j.v !== FORMAT) throw new Error('descent: a save of format ' + (j && j.v) + ', this reads ' + FORMAT);
	const s = {
		// (a run saved before the Cisterns has no rev: it keeps the route it began on)
		v: j.v, rev: j.rev || 1, branch: j.branch || '', archive: j.archive || 0, secret: j.secret || 0, char: j.char || 0, crypt: j.crypt || 0, rescued: j.rescued || 0, start: j.start || 0, brought: j.brought || 0, train: j.train || 0, seed: j.seed, level: j.level, t: j.t, total: j.total, prev: j.prev, phase: j.phase,
		p: older(j.p), layer: j.layer, lock: j.lock, cam: { x: j.cam.x, y: j.cam.y },   // (fields a run saved by an older build lacks take their starting values)
		lvl: { seal: j.lvl.seal ? { ...j.lvl.seal } : null, exit2: j.lvl.exit2 ? { ...j.lvl.exit2 } : null, machines: j.lvl.machines ? { vents: j.lvl.machines.vents.map((v) => ({ ...v })), presses: j.lvl.machines.presses.map((v) => ({ ...v })), slabs: (j.lvl.machines.slabs || []).map((v) => ({ ...v })) } : { vents: [], presses: [], slabs: [] }, area: j.lvl.area || (j.boss ? 'boss' : 'roots'), feature: j.lvl.feature || '', ...(j.lvl.torches ? { torches: j.lvl.torches.map((t) => ({ ...t })) } : {}), currents: (j.lvl.currents || []).map((c) => ({ ...c })), spring: j.lvl.spring ? { ...j.lvl.spring } : null, w: j.lvl.w, h: j.lvl.h, entrance: { ...j.lvl.entrance }, exit: { ...j.lvl.exit }, doors: j.lvl.doors.map((d) => ({ ...d })), crumbly: j.lvl.crumbly, shrine: j.lvl.shrine ? { ...j.lvl.shrine } : null },
		grids: j.grids.map((g) => Grid.restore(g)),
		things: j.things.map(unpackThing), fires: j.fires.map((f) => ({ ...f })), fx: j.fx.map((e) => ({ ...e })), nextId: j.nextId,
		cuts: j.cuts.map((c) => ({ ...c })), crumbles: j.crumbles.map((c) => ({ ...c })), traps: j.traps.map((t) => ({ ...t })),
		shade: j.shade ? { ...j.shade } : null, hist: j.hist.map((h) => ({ ...h })), death: j.death ? { ...j.death } : null,
		guild: { ...j.guild }, shop: j.shop ? { ...j.shop } : null, favour: j.favour, confirm: j.confirm ? { ...j.confirm } : null, asked: j.asked, saved: j.saved, rs: j.rs,
		boss: j.boss ? { way: { ...j.boss.way }, dead: j.boss.dead } : null, quakes: j.quakes.map((q) => ({ ...q })), bank: j.bank ? { ...j.bank } : { levels: j.level - 1, gold: 0 },
		// (a run saved before liquids has no drops: it is taken as a dry level, not refused)
		drops: j.drops ? { x: j.drops.x.slice(), y: j.drops.y.slice(), vx: j.drops.vx.slice(), vy: j.drops.vy.slice(), k: j.drops.k.slice() } : noDrops(), wetW: null, wetM: null,
	};
	s.team = null; s.seat = 0;
	if (j.team) {   // (seat 0's adventurer, camera and history are the run's own)
		s.team = j.team.map((m) => ({ p: older(m.p), layer: m.layer, lock: m.lock, prev: m.prev, cam: { x: m.cam.x, y: m.cam.y }, hist: m.hist.map((h) => ({ ...h })), out: m.out, death: m.death ? { ...m.death } : null, char: m.char | 0 }));
		const first = s.team[0]; s.p = first.p; s.cam = first.cam; s.hist = first.hist;
	}
	if (j.act) s.act = j.act;
	if (j.branch2) s.branch2 = j.branch2;
	if (j.works) s.works = JSON.parse(JSON.stringify(j.works)); else if (s.rev >= WORKS_REV) s.works = null;
	if (j.mines) s.mines = JSON.parse(JSON.stringify(j.mines)); else if (s.rev >= MINES_REV) s.mines = null;
	if (j.spores) s.spores = j.spores.map((c) => ({ ...c }));
	if (j.mould) s.mould = { at: [...j.mould.at], max: j.mould.max }; else if (s.rev >= MOULD_REV) s.mould = null;
	recount(s);
	return s;
}

/** What is drawn (and what a spectator is sent): the state itself. Nothing in it is hidden from the player. */
export const view = (s) => s;
/** One line for a watch list. */
/** The stars a finished run pays: the levels it cleared, its gold, and the Gearmaw if it fell. */
export function stars(s) {
	if (s.train) return 0;
	const won = s.phase === 'won';
	const n = (cleared(s) - skipped(s)) * STARS.LEVEL + fdiv(goldOf(s), STARS.GOLD_PER) + (won || s.act === 2 ? STARS.BOSS : 0) + (s.archive ? STARS.ARCHIVE : 0) + (won && s.act === 2 ? STARS.DEEP : 0) + (won && s.act === 2 && s.rev >= MOTHER_REV ? STARS.MOTHER : 0);
	return s.start ? fdiv(n, 2) : n;   // a tunnel run pays half
}
/** The stars an ABANDONED run pays: what was banked at the last exit. */
export const starsBanked = (s) => { if (s.train) return 0; const n = Math.max(0, s.bank.levels - skipped(s)) * STARS.LEVEL + fdiv(s.bank.gold, STARS.GOLD_PER) + (s.archive ? STARS.ARCHIVE : 0) + (s.act === 2 ? STARS.BOSS : 0); return s.start ? fdiv(n, 2) : n; };
/** For spectator bets: the levels cleared so far. */
export const progress = (s) => cleared(s);

/** Where a level is, in words: "The Rootworks 2 of 4", or "The Gearmaw". */
export const place = (s) => { if (s.train) return 'The training course'; const w = whereIs(s); return w.area === 'boss' ? BOSS_NAME : w.area === 'boss2' ? MOTHER_NAME : AREAS[w.area].name + (w.of > 1 ? ' ' + w.n + ' of ' + w.of : ''); };
/** The name of the area a run is in. */
export const areaName = (s) => { const w = whereIs(s); return w.area === 'boss' ? BOSS_NAME : w.area === 'boss2' ? MOTHER_NAME : AREAS[w.area].name; };
export const label = (s) => (s.phase === 'won' ? (s.act === 2 && s.rev >= MOTHER_REV ? MOTHER_NAME + ' is beaten' : s.act === 2 ? 'Through ' + AREAS[ACT2(s.rev, s.branch2)[ACT2(s.rev, s.branch2).length - 1]].name.replace(/^The /, 'the ') : BOSS_NAME + ' is beaten') : s.phase === 'dead' ? 'Died on ' + (whereIs(s).area === 'boss' ? BOSS_NAME : whereIs(s).area === 'boss2' ? MOTHER_NAME : areaName(s) + (whereIs(s).of > 1 ? ' ' + whereIs(s).n : '')) : place(s) + (s.layer ? ' (behind a door)' : '')) + (s.p.gold ? ' · ' + s.p.gold + ' gold' : '');

/** The engine, in the shape site/plat/tape.js Run wants. */
export const ENGINE = { step, snapshot, restore };
/** The run as one seat of a team sees it (team.js): what is drawn for that player. A solo run: itself. */
export { viewOf, TEAM };
