// descent/js/things.js — everything in the cave that is not rock: one kind of object, one set of rules.
// (Plans/DESCENT_PLAN.md section 4: "everything interacts". Whole numbers only, like the rest of the engine.)
//
// A THING is { id, k, x, y, vx, vy, layer, hp, stun, fire, fuse, held, hang, by, age, face, dead, gone, hitN, tp }.
// (by: who threw it, 0 = the adventurer, -1 = nobody; age: ticks since; tp: it was touching the adventurer last tick;
//  why: how it came to be flying, for the death recap ("that you threw"); st, cool, ax, ay: a creature's own state)
// (x, y) is its box's top-left corner in subpixels; KINDS[k] gives the box, the mass and what it can do.
//
// The rules, all in this file:
//   - things fall, bounce a little, slide to a stop, land on platforms
//   - a FAST thing (thrown, falling, blasted) HURTS what it hits: a creature loses health and is stunned, a fragile
//     thing breaks, the adventurer is knocked flat. Nobody is hurt by what they threw for the first third of a second
//   - a fragile thing breaks on a hard landing too
//   - a thing can HANG from a vine or a rope: it falls when that is gone
//   - BOMBS: a fuse, then an explosion that breaks rock (never the border), pushes every thing by its mass, sets fire to
//     what burns, breaks the fragile, sets other bombs off, and knocks the adventurer flat
//   - FIRE: a burning tile (vine, rope, ladder, boards) burns out and spreads to its neighbours; a burning thing
//     lights the tiles it touches; a vine or rope falls when the tile it hangs from is gone
//   - STUN: the adventurer, knocked flat, is moved by these same rules until they get up
import { SUB, fdiv, approach, isqrt, muldiv, clamp } from '../../site/plat/fixed.js';
import { T, EMPTY, VINE, ROPE, SPIKES, CAP, ICE, isSolid, isLedge, isClimb, isBurnable, isHanging, isBreakable } from './tiles.js';
import { M, boxSolid, floorUnder, height } from './move.js';
import { H, SRC, hurtPlayer, hurtCreature, stunPlayer, srcThing, srcBlast } from './harm.js';
import { think, touch, hooks as creatureHooks } from './creatures.js';
import { waterAt, magmaAt, blastDrops } from './liquid.js';
import { eachSeat, unhold } from './team.js';

const TS = T * SUB;
export const P = Object.freeze({
	GRAV: 84, FALL_MAX: 1400, SPEED_MAX: 3000,   // (always under a tile a tick, so nothing passes through a wall)
	HURT: 900,            // a thing moving at least this fast (subpixels a tick, on either axis) hurts what it hits
	BREAK: 900,           // a fragile thing landing or hitting a wall at least this fast breaks
	FRICTION: 40, BOUNCE_MIN: 500, CAP_BOUNCE: 1100,   // (a bounce cap, rules 16: a thing that lands hard on one springs up at least this fast)
	SAFE: 20,             // ticks a thrown thing can not hurt its thrower
	STUN: H.STUN,         // 1.2 s flat
	SPIKE_V: 200,         // landing on spikes at least this fast kills
	FIRE_HURT: 1, BLAST_HURT: 2,
	WET: 240, FLOAT: 300, // ticks a thing stays wet out of the water; how fast a light thing rises in it
	FUSE: 132,            // 2.2 s
	BLAST: 5, SCORCH: 10, // squared tile distances: rock breaks within sqrt(5) = 2.2 tiles, fire is lit within 3.2
	PUSH_R: 56,           // pixels: things inside this are pushed, broken, stunned
	FIRE_TILE: 80, SPREAD: 22, FIRE_THING: 120,
	FALL_STUN: 8,         // falling this many tiles knocks you flat
	SWING: 14, SWING_CD: 22, REACH: 16,
});

/** What trade.js adds to these rules (it imports this file, so it hands its parts in here). */
export const hooks = { onBreak: null, onClear: null, onPick: null, onSwing: null, guard: null };   // (guard: a sword stroke a thing turns aside: clockfauna.js's sentry)

export const KINDS = Object.freeze({
	rock: { w: 8, h: 8, mass: 3, pick: 1 },
	pot: { w: 10, h: 11, mass: 2, pick: 1, fragile: 1, floats: 1 },
	skull: { w: 8, h: 8, mass: 1, pick: 1, fragile: 1, floats: 1 },
	bomb: { w: 8, h: 8, mass: 2, pick: 1 },
	arrow: { w: 10, h: 3, mass: 1, fragile: 1, dmg: 2, flies: 1 },   // from a trap: straight and fast, breaks where it lands
	rat: { w: 12, h: 8, mass: 2, pick: 1, creature: 1, burns: 1, hp: 2, speed: 150, bite: 1, prey: 1 },
	wing: { w: 10, h: 8, mass: 1, pick: 1, creature: 1, burns: 1, hp: 1, bite: 1 },
	spider: { w: 10, h: 8, mass: 1, pick: 1, creature: 1, burns: 1, hp: 1, bite: 1, prey: 1 },
	maw: { w: 14, h: 12, mass: 6, creature: 1, hp: 4, bite: 2, tough: 1 },
	// (stage 4)
	gold: { w: 6, h: 6, mass: 1 },                         // a nugget or a gem (val): walked into, not carried
	chest: { w: 14, h: 10, mass: 9 },
	crypt: { w: 14, h: 18, mass: 30 },                     // someone is sealed inside (crew.js). var 1: open
	key: { w: 9, h: 6, mass: 1, pick: 1 },
	box: { w: 14, h: 12, mass: 9 },                        // the lockbox the key opens
	item: { w: 10, h: 10, mass: 2, pick: 1, floats: 1 },   // a crate of goods (it, price, paid, shop)
	keeper: { w: 10, h: 20, mass: 5, creature: 1, hp: 6, bite: 2, tough: 1 },   // a tollkeeper of the guild
	pal: { w: 10, h: 9, mass: 2, pick: 1, creature: 1, hp: 3, friend: 1, floats: 1 },   // a lost companion (var: hound, owl, cat)
	strider: { w: 16, h: 13, mass: 4, creature: 1, hp: 2, friend: 1, speed: 200 },   // the mount
	// (the Ember Forge)
	ember: { w: 8, h: 8, mass: 1, creature: 1, hp: 1, bite: 1 },      // a living coal: it hops at you, lights what it lands on, and dies in water
	// (the secret route, secret.js)
	idol: { w: 8, h: 10, mass: 3, pick: 1 },                 // var 0: cracked; 1: restored
	relic: { w: 10, h: 10, mass: 9 },                        // the Seal of the Archive: walked into
	wisp: { w: 10, h: 10, mass: 1, creature: 1, hp: 1, bite: 1 },   // it drifts through rock, and can not be harmed
	// (the Vaults)
	armour: { w: 12, h: 20, mass: 8, creature: 1, hp: 4, bite: 2, tough: 1 },   // a suit of armour: a statue until you come near
	slab: { w: 14, h: 14, mass: 12, fragile: 1, dmg: 2 },                       // a block out of the roof (traps.js)
	stone: { w: 14, h: 14, mass: 12, dmg: 2 },                                  // a rolling stone (stones.js): at rest until you enter its row
	// (the Drowned Cisterns)
	eel: { w: 14, h: 6, mass: 2, creature: 1, hp: 2, bite: 1 },      // it lives in water, and comes for a swimmer
	grasp: { w: 12, h: 8, mass: 4, creature: 1, hp: 2 },             // a grasper: on a pool's floor, it holds a swimmer down
	// (the Gearmaw, boss.js)
	gearmaw: { w: 30, h: 28, mass: 60, creature: 1, hp: 12, bite: 2, tough: 1, boss: 1 },
	mothercap: { w: 40, h: 36, mass: 99, creature: 1, hp: 14, bite: 2, tough: 1, boss: 1 },   // (act 2's boss, rules 29: mothercap.js)
	gear: { w: 8, h: 8, mass: 2, fragile: 1, dmg: 1 },     // what it spits
	// (the Fungal Hollows, rules 16, hollows.js)
	puff: { w: 10, h: 9, mass: 1, pick: 1, fragile: 1, floats: 1 },   // a puffball: broken (a blow, a throw, a blast) it bursts into a cloud of spores
	// (the Hollows' creatures, rules 18, fauna.js. fungus: the spores do not put it to sleep)
	sporeling: { w: 10, h: 10, mass: 1, pick: 1, creature: 1, burns: 1, hp: 1, bite: 1, prey: 1, fungus: 1 },   // it hops at you; killed, it bursts into spores
	moth: { w: 10, h: 8, mass: 1, pick: 1, creature: 1, burns: 1, hp: 1, bite: 1 },                            // a glowmoth: drawn to your lantern, it hovers, then swoops
	slug: { w: 14, h: 7, mass: 3, pick: 1, creature: 1, burns: 1, hp: 3 },                                      // a mould slug: harmless, slow; it leaves creeping mould
	spitter: { w: 12, h: 12, mass: 9, creature: 1, hp: 2, fungus: 1 },                                           // a puff spitter: rooted; it spits spore balls at you
	sporeball: { w: 6, h: 6, mass: 1, fragile: 1, soft: 1 },                                                              // what it spits: it bursts where it lands or touches you
	// (the Hollows' creatures, the second four, rules 19)
	shambler: { w: 14, h: 18, mass: 10, creature: 1, hp: 4, bite: 2, tough: 1, fungus: 1 },   // a shroom shambler: slow, tough; every hit on it puffs spores
	mycelid: { w: 10, h: 10, mass: 1, pick: 1, creature: 1, burns: 1, hp: 1, fungus: 1 },     // it hangs from a roof and drops on you; its touch tangles
	beetle: { w: 12, h: 9, mass: 5, creature: 1, hp: 2, bite: 2, tough: 1 },                 // a hollow beetle: it curls up and rolls at you
	toad: { w: 12, h: 10, mass: 3, pick: 1, creature: 1, burns: 1, hp: 2, bite: 1 },           // a cap toad: it leaps at you, higher off a bounce cap
	// (the Frost Deeps, rules 21, frost.js)
	icicle: { w: 6, h: 14, mass: 4, fragile: 1, dmg: 2 },   // it hangs from a roof; pass under and it shakes, then drops for 2 hearts
	// (the Frost Deeps' creatures, rules 22, frostfauna.js. cold: its bite chills you)
	rimewing: { w: 10, h: 8, mass: 1, pick: 1, creature: 1, hp: 1, bite: 1, cold: 1 },        // a frost bat: it roosts, wakes, swoops; its bite chills
	seal: { w: 16, h: 9, mass: 6, creature: 1, hp: 3, bite: 2, tough: 1 },                    // a skate seal: it slides at you over ice, slow to turn
	lurker: { w: 14, h: 8, mass: 4, creature: 1, hp: 2, bite: 2 },                             // a snow lurker: hidden under snow, it bursts up when you come near
	brute: { w: 16, h: 22, mass: 14, creature: 1, hp: 5, bite: 2, tough: 1 },                  // a frost brute: slow and tough; it throws snowballs
	snowball: { w: 6, h: 6, mass: 1, fragile: 1, soft: 1 },                                     // what a brute throws: it bursts, and chills what it hits
	// (the Frost Deeps' second four, rules 23)
	wraith: { w: 10, h: 12, mass: 1, creature: 1, hp: 1, bite: 1, cold: 1 },                    // an ice wraith: through rock, toward you; its touch chills
	spinner: { w: 10, h: 8, mass: 1, creature: 1, burns: 1, hp: 1 },                            // a rime spinner: under a roof, it spits frost webs
	web: { w: 6, h: 6, mass: 1, fragile: 1, soft: 1 },                                           // a frost web: it roots you a moment, and chills
	crab: { w: 12, h: 8, mass: 3, pick: 1, creature: 1, hp: 2, bite: 1 },                        // a shardcrab: it shoots ice shards along its row
	shard: { w: 8, h: 3, mass: 1, fragile: 1, dmg: 1, flies: 1 },                               // an ice shard: straight and fast
	tortoise: { w: 16, h: 11, mass: 12, creature: 1, hp: 4, bite: 1, tough: 1 },                 // a glacier tortoise: the floor it walks freezes
	// (the Crystal Mines, rules 25, mines.js)
	cart: { w: 16, h: 10, mass: 20 },                                                             // a mine cart on its rail: Door gets you in, left and right roll it
	// (the Crystal Mines' creatures, rules 26, minesfauna.js)
	mole: { w: 12, h: 10, mass: 3, pick: 1, creature: 1, hp: 2, bite: 1 },                       // a rock mole: it tunnels through rock toward you
	golem: { w: 16, h: 20, mass: 16, creature: 1, hp: 6, bite: 2, tough: 1 },                    // a crystal golem: it rears up and slams its floor
	sapper: { w: 10, h: 12, mass: 3, pick: 1, creature: 1, burns: 1, hp: 1, bite: 1 },           // a kobold sapper: it lobs lit bombs, then runs
	glint: { w: 6, h: 5, mass: 1, pick: 1, creature: 1, hp: 1, bite: 1 },                         // a glint fly: a swarm of three dart at you
	miner: { w: 10, h: 14, mass: 1, creature: 1, hp: 2 },                                         // a lost miner: through rock; its touch takes your gold
	worm: { w: 16, h: 8, mass: 4, creature: 1, hp: 2, bite: 1 },                                  // a tunnel worm: it lunges out of a wall
	ram: { w: 16, h: 12, mass: 10, creature: 1, hp: 3, bite: 2, tough: 1 },                       // a quartz ram: it paws, then charges along its row
	slime: { w: 12, h: 9, mass: 4, pick: 1, creature: 1, hp: 2, bite: 1 },                        // a geode slime: it hops at you; killed, it splits in two
	slimelet: { w: 7, h: 5, mass: 1, pick: 1, creature: 1, hp: 1, bite: 1 },                     // half a geode slime
	// (the Clockwork Depths' automata, rules 28, clockfauna.js)
	cogling: { w: 9, h: 9, mass: 2, pick: 1, creature: 1, hp: 1, bite: 1 },                       // a cogling: it runs at you along its row
	hopper: { w: 10, h: 11, mass: 3, pick: 1, creature: 1, hp: 2, bite: 1 },                      // a spring hopper: it bounds at you
	turret: { w: 12, h: 11, mass: 10, creature: 1, hp: 3, tough: 1 },                              // a brass turret: it fires bolts along its row
	bolt: { w: 8, h: 3, mass: 1, fragile: 1, dmg: 1, flies: 1 },                                  // a turret's bolt: straight and fast
	roller: { w: 12, h: 12, mass: 6, creature: 1, hp: 2, bite: 1 },                               // a roller: it rolls its floor fast
	sentry: { w: 12, h: 20, mass: 14, creature: 1, hp: 4, bite: 2, tough: 1 },                    // a sentry: its shield turns the sword from its front
	drone: { w: 10, h: 7, mass: 1, creature: 1, hp: 1 },                                          // a copper drone: it drops sparks from above
	spark: { w: 4, h: 4, mass: 1, fragile: 1, soft: 1 },                                          // a drone's spark: it burns where it touches
	boiler: { w: 12, h: 12, mass: 5, creature: 1, burns: 1, hp: 2 },                              // a boiler imp: it hisses, then bursts in steam
	magnet: { w: 12, h: 12, mass: 8, creature: 1, hp: 3, bite: 1, tough: 1 },                     // a magnet bot: it draws you in along its row
});
const kw = (th) => KINDS[th.k].w * SUB, kh = (th) => KINDS[th.k].h * SUB;

// every field a thing has beyond who and where it is, at rest. (A snapshot leaves out the ones still at rest.)
const REST = Object.freeze({ wet: 0, vx: 0, vy: 0, hp: 0, stun: 0, fire: 0, fuse: 0, held: 0, hang: 0, by: -1, age: 0, face: 1, dead: 0, gone: 0, hitN: 0, tp: 0, why: '', st: 0, cool: 0, ax: 0, ay: 0, val: 0, loot: 0, it: '', price: 0, paid: 0, shop: 0, var: 0 });
/** A thing for a snapshot: only what differs from rest. unpackThing() gives the whole thing back. */
export function packThing(th) {
	const o = { id: th.id, k: th.k, x: th.x, y: th.y, layer: th.layer };
	for (const f in REST) if (th[f] !== REST[f]) o[f] = th[f];
	return o;
}
export const unpackThing = (o) => ({ ...REST, ...o });

/** Adds a thing with its box's bottom-centre at (cx, bottom), in subpixels. -> the thing */
export function addThing(s, k, cx, bottom, layer, more) {
	const K = KINDS[k];
	const th = { id: s.nextId++, k, x: cx - ((K.w * SUB) >> 1), y: bottom - K.h * SUB, layer, ...REST, hp: K.hp || 0 };
	if (more) Object.assign(th, more);
	s.things.push(th);
	return th;
}
export const thingById = (s, id) => (id ? s.things.find((t) => t.id === id) || null : null);
const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
const fx = (s, k, x, y, layer, n) => { s.fx.push({ k, x, y, layer, t: n }); };

// ---------------------------------------------------------------- moving a body (a thing, or the stunned adventurer)
let landed = 0;   // the speed the last physics() call came DOWN on a floor at (0: it did not land)
/** Gravity, walls, floors, platforms. -> the speed of the hardest hit this tick (0 if none) */
function physics(b, g, w, h) {
	let hit = 0;
	landed = 0;
	const onFloor = b.vy >= 0 && floorUnder(g, b.x, b.y + h, w, true);
	if (onFloor) {
		if (b.vy > 0) { hit = b.vy; landed = b.vy; }   // it came down exactly onto the floor last tick: that was a landing too
		b.vy = b.vy >= P.BOUNCE_MIN ? -fdiv(b.vy, 4) : 0; b.vx = approach(b.vx, 0, g.get(fdiv(b.x + (w >> 1), TS), fdiv(b.y + h, TS)) === ICE ? 4 : P.FRICTION);   // (on ice a thing slides on)
	} else b.vy = Math.min(P.FALL_MAX, b.vy + P.GRAV);
	b.vx = clamp(b.vx, -P.SPEED_MAX, P.SPEED_MAX); b.vy = Math.max(-P.SPEED_MAX, b.vy);
	if (b.vx) {
		let nx = b.x + b.vx;
		if (boxSolid(g, nx, b.y, w, h)) {
			nx = b.vx > 0 ? fdiv(nx + w - 1, TS) * TS - w : (fdiv(nx, TS) + 1) * TS;
			hit = Math.abs(b.vx);
			b.vx = Math.abs(b.vx) >= P.BOUNCE_MIN ? -fdiv(b.vx, 3) : 0;
		}
		b.x = nx;
	}
	if (b.vy) {
		let ny = b.y + b.vy, hitY = false;
		if (boxSolid(g, b.x, ny, w, h)) { ny = b.vy > 0 ? fdiv(ny + h - 1, TS) * TS - h : (fdiv(ny, TS) + 1) * TS; hitY = true; }
		else if (b.vy > 0) {
			const b0 = b.y + h, b1 = ny + h, row = fdiv(b1 - 1, TS);
			if (row * TS >= b0) { const x0 = fdiv(b.x, TS), x1 = fdiv(b.x + w - 1, TS); for (let tx = x0; tx <= x1; tx++) if (isLedge(g, tx, row)) { ny = row * TS - h; hitY = true; break; } }
		}
		if (hitY) { hit = Math.max(hit, Math.abs(b.vy)); if (b.vy > 0) landed = b.vy; b.vy = b.vy >= P.BOUNCE_MIN ? -fdiv(b.vy, 4) : 0; }
		b.y = ny;
		if (hitY && landed >= P.BOUNCE_MIN) { const row = fdiv(b.y + h, TS), x0 = fdiv(b.x, TS), x1 = fdiv(b.x + w - 1, TS); for (let tx = x0; tx <= x1; tx++) if (g.get(tx, row) === CAP) { b.vy = -Math.max(P.CAP_BOUNCE, fdiv(landed * 3, 4)); break; } }   // (a bounce cap springs it up)
	}
	return hit;
}
const fast = (th) => Math.abs(th.vx) >= P.HURT || Math.abs(th.vy) >= P.HURT;

export function breakThing(s, th) {
	if (th.gone) return;
	th.gone = 1; th.held = 0;
	if ((th.k === 'puff' || th.k === 'sporeball') && hooks.onPuff) hooks.onPuff(s, th);   // (its spores: hollows.js)
	unhold(s, th.id);
	fx(s, 'shards', th.x + (kw(th) >> 1), th.y + (kh(th) >> 1), th.layer, 18);
	if (hooks.onBreak) hooks.onBreak(s, th);
}

// ---------------------------------------------------------------- the adventurer, knocked flat
export { stunPlayer };
const inSpikes = (g, x, bottom, w) => g.get(fdiv(x + (w >> 1), TS), fdiv(bottom - 1, TS)) === SPIKES;
function stepStunned(s) {
	const p = s.p, g = s.grids[s.layer];
	physics(p, g, M.W, M.HC);
	if (landed >= P.SPIKE_V && inSpikes(g, p.x, p.y + M.HC, M.W)) { hurtPlayer(s, 99, SRC.spikes, { kill: true }); return; }
	if (p.stun > 0) p.stun--;
	if (p.stun === 0 && p.vy >= 0 && floorUnder(g, p.x, p.y + M.HC, M.W, true)) { p.mode = 'crawl'; p.vx = 0; p.regrab = 0; p.fy = p.y + M.HC; }   // up again (move.js stands you up if there is room)
}

// ---------------------------------------------------------------- terrain: breaking, burning
/** Empties a tile; a vine or rope that hung from it falls away with it. */
export function clearTile(s, layer, x, y, burned) {
	const g = s.grids[layer], was = g.get(x, y);
	if (!g.inb(x, y) || !g.set(x, y, EMPTY)) return;
	const cut = (yy, v) => { if (isHanging(v)) s.cuts.push({ x, y: yy, l: layer, why: (burned ? 'that fell from a burning ' : 'that fell from a ') + (v === VINE ? 'vine' : 'rope') }); };
	cut(y, was);
	for (let yy = y + 1; isHanging(g.get(x, yy)); yy++) { cut(yy, g.get(x, yy)); g.set(x, yy, EMPTY); }
	if (hooks.onClear) hooks.onClear(s, layer, x, y, was);
}
export function ignite(s, layer, x, y) {
	if (!isBurnable(s.grids[layer].get(x, y)) || waterAt(s, layer, x, y)) return;   // (nothing lights under water)
	if (s.fires.some((f) => f.x === x && f.y === y && f.l === layer)) return;
	s.fires.push({ x, y, l: layer, t: P.FIRE_TILE });
}
function stepFires(s) {
	const n = s.fires.length;   // the ones burning when the tick began; what they light now starts next tick
	if (!n) return;
	for (let i = 0; i < n; i++) {
		const f = s.fires[i];
		if (!isBurnable(s.grids[f.l].get(f.x, f.y)) || waterAt(s, f.l, f.x, f.y)) { f.t = 0; continue; }   // gone some other way, or put out by water
		f.t--;
		if (f.t === P.FIRE_TILE - P.SPREAD) { ignite(s, f.l, f.x, f.y - 1); ignite(s, f.l, f.x + 1, f.y); ignite(s, f.l, f.x, f.y + 1); ignite(s, f.l, f.x - 1, f.y); }
		if (f.t <= 0) clearTile(s, f.l, f.x, f.y, true);
	}
	s.fires = s.fires.filter((f) => f.t > 0);
}
export const burning = (s, layer, x, y) => s.fires.some((f) => f.x === x && f.y === y && f.l === layer);

export function explode(s, cx, cy, layer, bomb) {
	const tx = fdiv(cx, TS), ty = fdiv(cy, TS), g = s.grids[layer];
	for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
		const d2 = dx * dx + dy * dy, v = g.get(tx + dx, ty + dy);
		if (d2 <= P.BLAST && (isBreakable(v) || isClimb(v) || isBurnable(v))) clearTile(s, layer, tx + dx, ty + dy);
	}
	for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= P.SCORCH) ignite(s, layer, tx + dx, ty + dy);
	const R = P.PUSH_R * SUB;
	const push = (b, w, h, mass) => {
		const dx = b.x + (w >> 1) - cx, dy = b.y + (h >> 1) - cy, d = isqrt(dx * dx + dy * dy);
		if (d >= R) return false;
		const force = muldiv(R - d, 7800, R);   // strongest at the centre; shared out by mass (and capped by SPEED_MAX)
		b.vx += muldiv(d ? dx : 0, force, Math.max(1, d) * mass); b.vy += muldiv(d ? dy : -1, force, Math.max(1, d) * mass) - 260;
		return true;
	};
	for (const th of s.things) {
		if (th.gone || th.layer !== layer) continue;
		const K = KINDS[th.k];
		if (K.boss) { const d0 = { x: th.x, y: th.y, vx: 0, vy: 0 }; if (push(d0, kw(th), kh(th), 1)) hurtCreature(s, th, 3, 0, 0); continue; }
		if (!push(th, kw(th), kh(th), K.mass)) continue;
		if (th.held) { th.held = 0; unhold(s, th.id); }
		th.hang = 0; th.by = -1; th.age = P.SAFE; th.why = 'thrown by a blast';
		if (K.fragile || th.k === 'item') breakThing(s, th);
		else if (th.k === 'bomb') { if (th.fuse > 4) th.why = 'set off'; th.fuse = Math.min(th.fuse, 4); }
		if (K.creature) hurtCreature(s, th, K.boss ? 3 : 2, 0, 0);
		if (K.burns) th.fire = Math.max(th.fire, P.FIRE_THING);
	}
	eachSeat(s, () => {   // everyone it reaches
		if (s.layer !== layer) return;
		const p = s.p, h = height(p), probe = { x: p.x, y: p.y, vx: 0, vy: 0 };
		if (push(probe, M.W, h, 4)) { const src = srcBlast(!!bomb && bomb.by === 0, !!bomb && bomb.why === 'set off'); hurtPlayer(s, P.BLAST_HURT, src); stunPlayer(s, P.STUN, probe.vx, probe.vy, src); }
	});
	blastDrops(s, cx, cy, layer, P.PUSH_R);
	fx(s, 'boom', cx, cy, layer, 26);
	fx(s, 'thud', cx, cy, layer ^ 1, 26);   // through the wall, faintly: the other layer only hears it
}

// ---------------------------------------------------------------- one tick of every thing
export function stepThings(s, input) {
	eachSeat(s, () => {
		const p = s.p;
		if (p.mode === 'stun') stepStunned(s);
		// ---- what the adventurer holds rides in their hands
		const carried = thingById(s, p.hold);
		if (carried) {
			carried.layer = s.layer; carried.vx = 0; carried.vy = 0; carried.hang = 0;
			carried.x = p.x + ((M.W - kw(carried)) >> 1) + p.face * 5 * SUB; carried.y = p.y + (p.mode === 'crawl' ? -2 : 8) * SUB;
		}
	});
	// ---- move
	for (const th of s.things) {
		if (th.gone) continue;
		const K = KINDS[th.k], g = s.grids[th.layer], w = kw(th), h = kh(th);
		th.age++;
		if (th.stun > 0) th.stun--;
		if (th.k === 'bomb' && th.fuse > 0 && --th.fuse === 0) { th.gone = 1; unhold(s, th.id); explode(s, th.x + (w >> 1), th.y + (h >> 1), th.layer, th); continue; }
		// ---- water and magma (liquid.js): wet things do not burn and a wet fuse is dead; light things float; magma burns
		{
			const tx = fdiv(th.x + (w >> 1), TS), ty = fdiv(th.y + (h >> 1), TS);
			if (waterAt(s, th.layer, tx, ty)) {
				th.wet = P.WET; th.fire = 0;
				if (th.k === 'bomb') th.fuse = 0;
				if (!th.held && !th.hang) { th.vx = (th.vx * 7) >> 3; th.vy = K.floats && !th.dead ? Math.max(-P.FLOAT, th.vy - P.GRAV - 40) : Math.min(th.vy, 360); }
			} else if (th.wet > 0) th.wet--;
			if (magmaAt(s, th.layer, tx, ty) || magmaAt(s, th.layer, tx, fdiv(th.y + h - 1, TS))) {
				if (K.fragile || th.k === 'item') { breakThing(s, th); continue; }
				if (K.burns) th.fire = Math.max(th.fire, P.FIRE_THING);
				if (K.creature && th.age % 30 === 0) hurtCreature(s, th, 1, 0, -300);
			}
		}
		if (th.held) continue;
		if (th.hang) {   // hanging from the vine or rope right above it
			const hx = fdiv(th.x + (w >> 1), TS), hy = fdiv(th.y - 1, TS);
			if (isHanging(g.get(hx, hy)) || (th.k === 'icicle' && th.st !== 2 && isSolid(g.get(hx, hy)))) continue;   // (an icicle holds to its rock until it has shaken loose: frost.js)
			th.hang = 0;
			const cut = s.cuts.find((c) => c.x === hx && c.y === hy && c.l === th.layer);
			th.why = cut ? cut.why : 'that fell';
		}
		// a creature with its wits about it does what it wants (creatures.js); everything else falls
		if (K.flies && th.st === 0) {   // an arrow in flight: straight, until it meets rock
			th.x += th.vx;
			if (boxSolid(g, th.x, th.y, w, h) || th.age > 90) { breakThing(s, th); continue; }
		} else if (!(K.creature && !th.dead && th.stun === 0 && think(s, th, K, g, w, h))) {
			const hit = physics(th, g, w, h);
			if (K.fragile && hit >= P.BREAK) { breakThing(s, th); continue; }
			if (landed >= P.SPIKE_V && inSpikes(g, th.x, th.y + h, w)) { if (K.creature) hurtCreature(s, th, 99, 0, 0); else if (K.fragile) { breakThing(s, th); continue; } }
			if (hit === 0 && th.vx === 0 && th.vy === 0 && th.why) th.why = '';   // at rest: its story is over
		}
		// fire: a burning thing lights what it touches, and burns out
		if (th.fire > 0) {
			const cx = fdiv(th.x + (w >> 1), TS), cy = fdiv(th.y + (h >> 1), TS);
			ignite(s, th.layer, cx, cy); ignite(s, th.layer, cx, cy - 1);
			if (--th.fire === 0 && K.creature && !th.dead) hurtCreature(s, th, 99, 0, 0);
		} else if (K.burns && !th.dead && th.wet === 0) {
			const cx = fdiv(th.x + (w >> 1), TS), cy = fdiv(th.y + (h >> 1), TS);
			if (burning(s, th.layer, cx, cy) || burning(s, th.layer, cx, cy - 1) || burning(s, th.layer, cx, fdiv(th.y + h, TS))) th.fire = P.FIRE_THING;   // in it, under it, or standing on it
		}
	}
	s.cuts.length = 0;   // (read by the things that just fell from what was cut last tick)
	// ---- fast things hurt what they hit (in id order, so the same every time)
	for (const a of s.things) {
		if (a.gone || a.held || a.hang || !fast(a)) continue;
		const aw = kw(a), ah = kh(a);
		for (const b of s.things) {
			if (b === a || b.gone || b.held || b.layer !== a.layer) continue;
			if (a.by === b.id && a.age < P.SAFE) continue;
			if (!overlap(a.x, a.y, aw, ah, b.x, b.y, kw(b), kh(b))) continue;
			const KB = KINDS[b.k];
			if (KB.creature) hurtCreature(s, b, KINDS[a.k].dmg || 1, fdiv(a.vx, 2), -300);
			else if (KB.fragile) breakThing(s, b);
			else { b.vx += fdiv(a.vx * KINDS[a.k].mass, KB.mass * 2); b.hang = 0; }
			if (KINDS[a.k].fragile) { breakThing(s, a); break; }
			a.vx = -fdiv(a.vx, 4); a.vy = -fdiv(Math.abs(a.vy), 4);
			break;
		}
	}
	// ---- and the adventurer: a fast thing knocks them flat at the moment it first touches them
	// (a.tp: was it touching them last tick. In a team, one bit for each seat.)
	eachSeat(s, (seat) => {
	const p = s.p, mine = 1 << seat;
	for (const a of s.things) {
		if (a.gone || a.held) { a.tp = 0; continue; }
		const touching = a.layer === s.layer && overlap(a.x, a.y, kw(a), kh(a), p.x, p.y, M.W, height(p)) ? 1 : 0, first = touching && !(s.team ? a.tp & mine : a.tp);
		a.tp = s.team ? (touching ? a.tp | mine : a.tp & ~mine) : touching;
		if (!first || a.hang || !fast(a) || p.mode === 'stun' || (a.by === 0 && a.age < P.SAFE)) continue;
		if (KINDS[a.k].creature && !a.dead && a.stun === 0) continue;   // alive and willing (a threadling dropping on you): that is its bite, creatures.js
		if (KINDS[a.k].soft) continue;   // (a spore ball, a snowball: it bursts on you, it does not knock you flat: fauna.js, frostfauna.js)
		const src = srcThing(a, KINDS[a.k].creature);
		hurtPlayer(s, KINDS[a.k].dmg || 1, src);
		stunPlayer(s, P.STUN, fdiv(a.vx, 2), -350, src);
		if (KINDS[a.k].fragile) breakThing(s, a); else { a.vx = -fdiv(a.vx, 4); a.vy = -fdiv(Math.abs(a.vy), 4); }
	}
	// ---- creatures and the adventurer; fire on the adventurer
	touch(s, KINDS, input);
	if (p.inv > 0) p.inv--;
	{
		const cx = fdiv(p.x + (M.W >> 1), TS), h = height(p);
		if (burning(s, s.layer, cx, fdiv(p.y + (h >> 1), TS)) || burning(s, s.layer, cx, fdiv(p.y + h - 1, TS)) || burning(s, s.layer, cx, fdiv(p.y + h, TS)) || s.things.some((t) => t.fire > 0 && !t.gone && !t.held && t.layer === s.layer && overlap(t.x, t.y, kw(t), kh(t), p.x, p.y, M.W, h))) hurtPlayer(s, P.FIRE_HURT, SRC.fire);
	}
	});
	if (s.drops.k.length && s.total % 6 === 0) {   // magma lights what burns that it touches
		const d = s.drops;
		for (let i = (s.total / 6) % 4; i < d.k.length; i += 4) if (d.k[i]) { const tx = fdiv(d.x[i], TS), ty = fdiv(d.y[i], TS); ignite(s, 0, tx, ty); ignite(s, 0, tx - 1, ty); ignite(s, 0, tx + 1, ty); ignite(s, 0, tx, ty - 1); }
	}
	stepFires(s);
	// ---- tidy: broken things go; passing effects fade
	if (s.things.some((t) => t.gone)) s.things = s.things.filter((t) => !t.gone);
	if (s.fx.length) { for (const e of s.fx) e.t--; s.fx = s.fx.filter((e) => e.t > 0); }
}

// ---------------------------------------------------------------- what the adventurer does to things
/** The pickable thing at the adventurer's feet, if any (the lowest id, so the same every time). */
export function thingToPick(s) {
	const p = s.p, pad = 4 * SUB, h = height(p);
	for (const th of s.things) {
		const K = KINDS[th.k];
		if (th.gone || th.held || th.hang || th.layer !== s.layer || !K.pick) continue;
		if (K.creature && !th.dead && th.stun === 0 && th.k !== 'pal') continue;   // a creature on its feet will not be carried (a companion will)
		if (overlap(p.x - pad, p.y, M.W + 2 * pad, h, th.x, th.y, kw(th), kh(th))) return th;
	}
	return null;
}
export function pickUp(s, th) { s.p.hold = th.id; th.held = 1; th.hang = 0; th.vx = 0; th.vy = 0; if (th.k === 'pal') th.st = 0; if (hooks.onPick) hooks.onPick(s, th); }

/** Lets go of the held thing: thrown ahead, thrown high (Up), or set down (Down). */
export function throwHeld(s, held) {
	const p = s.p, th = thingById(s, p.hold);
	p.hold = 0;
	if (!th) return;
	th.held = 0; th.by = 0; th.age = 0; th.why = 'that you threw';
	if (th.k === 'pal' && held('down')) th.st = 2;   // a companion set down gently stays where it is put
	launch(s, th, held);
}
function launch(s, th, held) {
	const p = s.p, g = s.grids[s.layer], w = kw(th), h = kh(th);
	if (held('down')) { th.vx = p.face * 120; th.vy = 0; }
	else if (held('up')) { th.vx = p.face * 380 + fdiv(p.vx, 2); th.vy = -1550; }
	else { th.vx = p.face * 1350 + fdiv(p.vx, 2); th.vy = -300; }   // a flat throw: low enough to hit a rat, all the way
	// out of the hands, in front (waist high); if rock is there, from the middle of the body
	th.x = p.x + ((M.W - w) >> 1) + p.face * 7 * SUB; th.y = p.y + (p.mode === 'crawl' ? 0 : 10 * SUB);
	if (boxSolid(g, th.x, th.y, w, h)) th.x = p.x + ((M.W - w) >> 1);
	if (boxSolid(g, th.x, th.y, w, h)) th.y = p.y + height(p) - h;
}
/** Lights a bomb and throws it (Down: sets it at your feet). -> false if there is none left */
export function useBomb(s, held) {
	const p = s.p;
	if (p.bombs <= 0) return false;
	p.bombs--;
	const th = addThing(s, 'bomb', p.x + (M.W >> 1), p.y + height(p), s.layer, { fuse: P.FUSE, by: 0, why: 'that you threw' });
	launch(s, th, held);
	if (held('down')) th.vx = 0;
	return true;
}
/**
 * Throws a rope. Up (the default): it flies up to 7 tiles, catches where it stops, and hangs down 7 tiles from there.
 * Down: it is hung over the edge you face. -> false if there is none left, or no room for one
 */
export function useRope(s, held) {
	const p = s.p, g = s.grids[s.layer];
	if (p.ropes <= 0) return false;
	const cx = fdiv(p.x + (M.W >> 1), TS), feet = fdiv(p.y + height(p) - 1, TS);
	let x = cx, top = feet;
	if (held('down')) {
		x = cx + p.face;
		if (g.get(x, feet) !== EMPTY || g.get(x, feet + 1) !== EMPTY) return false;   // no drop to hang it over
	} else {
		for (let k = 1; k <= 7 && !isSolid(g.get(x, feet - k)); k++) top = feet - k;
	}
	let n = 0;
	for (let y = top; n < 7 && g.get(x, y) === EMPTY; y++) n++;
	if (n < 2) return false;
	for (let y = top; y < top + n; y++) g.set(x, y, ROPE);
	p.ropes--;
	return true;
}
/** The sword: for a few ticks of the swing, what is in front is hit once. */
export function stepSwing(s) {
	const p = s.p;
	if (p.swingCd > 0) p.swingCd--;
	if (p.swing <= 0) return;
	p.swing--;
	if (p.swing > P.SWING - 3 || p.swing < 4) return;   // the wind-up and the follow-through hit nothing
	const tag = s.team ? p.swingN * 4 + s.seat : p.swingN;   // (whose swing, and which)
	const h = height(p), bx = p.face > 0 ? p.x + M.W : p.x - P.REACH * SUB, by = p.y - 2 * SUB, bw = P.REACH * SUB, bh = h + 2 * SUB;
	for (const th of s.things) {
		if (th.gone || th.held || th.layer !== s.layer || th.hitN === tag) continue;
		if (!overlap(bx, by, bw, bh, th.x, th.y, kw(th), kh(th))) continue;
		th.hitN = tag;
		const K = KINDS[th.k];
		if (th.id === p.mount || th.k === 'gold') continue;
		if (hooks.guard && hooks.guard(s, th)) continue;
		if (hooks.onSwing && hooks.onSwing(s, th)) continue;
		if (K.fragile) breakThing(s, th);
		else if (K.creature) hurtCreature(s, th, p.mount ? 2 : 1, p.face * 500, -350);
		else { th.vx = p.face * 800; th.vy = -450; th.hang = 0; th.by = 0; th.age = 0; th.why = 'that you knocked'; }
	}
}

creatureHooks.light = ignite;
