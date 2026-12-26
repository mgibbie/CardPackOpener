// flatlands/js/npc.js — people, and the homes they move into. (Plans/FLATLANDS_PLAN.md section 5)
//
// "People move in when there is an empty valid room and their condition is met ... People wander their home by day
// and stay in at night. Creatures can hurt them, and a person who dies comes back the next morning."
//
//   FOLK       who there is, in the order they come: the Wayfarer (from the start), the Trader (once you have carried
//              100 coins), the Herbalist (once you have gathered 5 kinds of herb), the Smith (once the Bramble Hart is beaten)
//   s.folk     those who have come: { k, hx, hy (a floor tile of their home, -1: none), x, y, vy, face, hp, safe, away, rest }
//   s.met      the conditions once met (they stay met: the Trader does not leave when you spend the coins)
//
// Every N.LOOK ticks: a person with a home checks it is still one (room.js); then ONE person who has no home — a new
// arrival whose condition is met, or one who lost theirs — looks for a free valid room behind a door within
// N.SCAN tiles of you, and moves in. So a home is found within five seconds of building it, near where you are.
// Whole numbers only; nothing here is random but by the tick.
import { SUB, fdiv } from '../../site/plat/fixed.js';
import { mix } from '../../site/plat/rng.js';
import { T, K, kindOf, isSolid } from './tiles.js';
import { boxHits } from './move.js';
import { count } from './items.js';
import { MOBS } from './creatures.js';
import { DAY, isNight, note, V } from './vitals.js';
import { roomAt } from './room.js';

const TS = T * SUB;
export const N = Object.freeze({
	W: 12 * SUB, H: 26 * SUB, HP: 100, WALK: 150, G: 48, FALL: 2400,
	LOOK: 300,               // ticks between looks for a home
	SCAN_X: 48, SCAN_Y: 32,  // tiles from you that a door is seen
	SAFE: 45, REGEN: 60,     // ticks unharmed after a blow; ticks a point of health
	TALK: 3, HEAR: 7,         // tiles: how near Alt talks to someone; how far off a talk ends
	COINS: 100, HERBS: 5,    // the Trader's and the Herbalist's conditions
});
export const FOLK = Object.freeze({
	wayfarer: { name: 'The Wayfarer', needs: 'a home', when: () => true },
	trader: { name: 'The Trader', needs: 'you to have carried ' + N.COINS + ' coins', when: (s) => count(s.inv, 'coin') >= N.COINS },
	herbalist: { name: 'The Herbalist', needs: 'you to have gathered ' + N.HERBS + ' kinds of herb', when: (s) => herbKinds(s) >= N.HERBS },
	mercenary: { name: 'The Mercenary', needs: 'the Raider Warband to be broken', when: (s) => !!(s.raid && s.raid.st === 2) },
	tinkerer: { name: 'The Tinkerer', needs: 'you to carry an old gear from the sunken tower', when: (s) => count(s.inv, 'old_gear') >= 1 },
	smith: { name: 'The Smith', needs: 'the Bramble Hart to be beaten', when: (s) => !!(s.beaten && s.beaten.hart) },
});
export const FOLK_KEYS = Object.freeze(Object.keys(FOLK));
/** How many kinds of herb have been gathered (s.herbs: kind -> 1, kept by the engine as they are picked). */
export const herbKinds = (s) => Object.keys(s.herbs || {}).length;
export const newFolk = () => ({ folk: [], met: {}, herbs: {} });

const isDoor = (c) => { const k = kindOf(c); return k === K.door || k === K.door_open; };
const tileOf = (f) => ({ x: fdiv(f.x + (N.W >> 1), TS), y: fdiv(f.y + N.H - SUB, TS) });
const setAt = (f, tx, ty) => { f.x = tx * TS + ((TS - N.W) >> 1); f.y = (ty + 1) * TS - N.H; f.vy = 0; };
const say = (s, f, text, kind) => note(s, fdiv(f.x, SUB) + 6, fdiv(f.y, SUB) - 6, text, kind);
/** The room a person lives in, as room.js sees it now (null: no home). */
export const homeOf = (s, f) => (f.hx < 0 ? null : roomAt(s, f.hx, f.hy));

/** A free valid room behind a door near the body: -> the room | null. (Doors are tried in the order of their cells.) */
export function findHome(s) {
	const cx = fdiv(s.p.x, TS), cy = fdiv(s.p.y, TS), taken = new Set();
	for (const f of s.folk) { const r = homeOf(s, f); if (r && r.ok) taken.add(r.id); }
	const tried = new Set();
	for (let y = Math.max(1, cy - N.SCAN_Y); y <= Math.min(s.h - 2, cy + N.SCAN_Y); y++) for (let x = Math.max(1, cx - N.SCAN_X); x <= Math.min(s.w - 2, cx + N.SCAN_X); x++) {
		if (!isDoor(s.tiles.get(x, y)) || isDoor(s.tiles.get(x, y - 1))) continue;   // (a door's top tile, once)
		for (const dx of [-1, 1]) {
			const c = y * s.w + x + dx;
			if (tried.has(c) || isSolid(s.tiles.get(x + dx, y))) continue;
			const r = roomAt(s, x + dx, y);
			for (const q of r.cells) tried.add(q);
			if (r.ok && !taken.has(r.id)) return r;
		}
	}
	return null;
}
function moveIn(s, f, r) {
	f.hx = r.stand.x; f.hy = r.stand.y; f.away = 0; f.hp = N.HP;
	setAt(f, r.stand.x, r.stand.y);
	say(s, f, FOLK[f.k].name + ' has moved in', 'good');
	if (s.marks) s.marks.home = s.marks.home || s.t || 1;   // a milestone (engine.js MARKS): the first home with someone in it
}
const person = (k) => ({ k, hx: -1, hy: -1, x: 0, y: 0, vy: 0, face: 1, hp: N.HP, safe: 0, away: 0, rest: 0 });

function look(s) {
	for (const k of FOLK_KEYS) if (!s.met[k] && FOLK[k].when(s)) s.met[k] = 1;
	// homes that are homes no more
	for (const f of s.folk) {
		if (f.hx < 0) continue;
		const r = homeOf(s, f);
		if (r.ok) { if (r.stand.x !== f.hx || r.stand.y !== f.hy) { f.hx = r.stand.x; f.hy = r.stand.y; } continue; }
		f.hx = -1; f.hy = -1;
		say(s, f, FOLK[f.k].name + ' has no home now', 'hurt');
	}
	// one who needs a home looks for one
	const lost = s.folk.find((f) => f.hx < 0), next = lost ? null : FOLK_KEYS.find((k) => s.met[k] && !s.folk.some((f) => f.k === k));
	if (!lost && !next) return;
	const r = findHome(s);
	if (!r) return;
	if (lost) moveIn(s, lost, r);
	else { const f = person(next); s.folk.push(f); moveIn(s, f, r); }
}

const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
function stepOne(s, f, i, night) {
	if (f.away) return;
	if (f.safe > 0) f.safe--;
	if (f.hp < N.HP && s.t % N.REGEN === 0) f.hp++;
	// what touches them
	if (f.safe === 0) for (const m of s.mobs) {
		const d = MOBS[m.k];
		if (m.hp <= 0 || !overlap(f.x, f.y, N.W, N.H, m.x, m.y, d.w * SUB, d.h * SUB)) continue;
		f.hp -= d.dmg; f.safe = N.SAFE;
		say(s, f, '-' + d.dmg, 'hurt');
		if (f.hp <= 0) { f.away = 1; say(s, f, FOLK[f.k].name + ' was struck down, and will be back in the morning', 'hurt'); return; }
		break;
	}
	// down
	f.vy = Math.min(N.FALL, f.vy + N.G);
	if (!boxHits(s.tiles, f.x, f.y + f.vy, N.W, N.H)) f.y += f.vy;
	else { while (!boxHits(s.tiles, f.x, f.y + SUB, N.W, N.H)) f.y += SUB; f.vy = 0; }
	if (f.vy !== 0 || night || f.hx < 0) return;
	// by day, at home: a walk, a rest, a walk the other way
	if (f.rest > 0) { f.rest--; return; }
	const r = mix(s.seed + i * 7919, s.t);
	if (r % 240 === 0) { f.rest = 60 + (r >>> 8) % 180; if ((r >>> 16) & 1) f.face = -f.face; return; }
	const nx = f.x + f.face * N.WALK, lead = fdiv(f.face > 0 ? nx + N.W - 1 : nx, TS), foot = fdiv(f.y + N.H - SUB, TS);
	const wall = boxHits(s.tiles, nx, f.y, N.W, N.H) || isDoor(s.tiles.get(lead, foot)) || isDoor(s.tiles.get(lead, foot - 1));
	const floor = isSolid(s.tiles.get(lead, foot + 1));
	if (wall || !floor) { f.face = -f.face; f.rest = 20; return; }
	f.x = nx;
}

/** The people's tick. */
export function stepFolk(s) {
	if (s.t % N.LOOK === 0) look(s);
	if (!s.folk.length) return;
	const night = isNight(s);
	// the morning: those struck down are back, and whoever strayed is home again
	// (mornings are counted, not watched for: a night slept through in a bed has its morning too)
	const dawns = fdiv(s.t + s.skip + fdiv(DAY * (V.START_HOUR - V.NIGHT_TO), 24), DAY);
	if (dawns !== s.dawn) {
		s.dawn = dawns;
		for (const f of s.folk) {
			if (f.hx < 0) { f.away = 0; f.hp = N.HP; continue; }
			const here = tileOf(f), r = roomAt(s, here.x, here.y), home = homeOf(s, f);
			if (f.away || !home.ok || r.id !== home.id) { f.away = 0; f.hp = N.HP; setAt(f, f.hx, f.hy); }
		}
	}
	for (let i = 0; i < s.folk.length; i++) stepOne(s, s.folk[i], i, night);
}

/** The person under a point of the world (px), if one is there and about. -> index | -1 */
export function folkAt(s, px, py) {
	for (let i = 0; i < s.folk.length; i++) { const f = s.folk[i]; if (!f.away && px * SUB >= f.x - 4 * SUB && px * SUB < f.x + N.W + 4 * SUB && py * SUB >= f.y - 2 * SUB && py * SUB < f.y + N.H + 2 * SUB) return i; }
	return -1;
}
/** The nearest person within N.TALK tiles of the body (Alt talks to them). -> index | -1 */
export function folkNear(s) {
	let best = -1, far = N.TALK * TS;
	for (let i = 0; i < s.folk.length; i++) { const f = s.folk[i]; if (f.away) continue; const d = Math.max(Math.abs(f.x - s.p.x), Math.abs(f.y - s.p.y)); if (d < far) { far = d; best = i; } }
	return best;
}
/** Each tick: a talk ends when you walk off, or they are gone. */
export function tendTalk(s) {
	if (s.talk < 0) return;
	const f = s.folk[s.talk];
	if (!f || f.away || Math.abs(f.x - s.p.x) > N.HEAR * TS || Math.abs(f.y - s.p.y) > N.HEAR * TS) s.talk = -1;
}
/** What the Wayfarer has to say just now: the next thing worth knowing. */
export function tip(s) {
	const has = (k) => count(s.inv, k) > 0 || s.equip.some((st) => st && st.k === k);
	if (!s.stats.crafted) return 'Wood is the start of everything. Mine a tree for it, and a workbench is the first thing to make.';
	if (!has('pick_copper') && !has('pick_iron')) return 'Copperleaf ore lies just under the soil. Smelt it in a furnace, and an anvil makes a pick of it that breaks ironbark.';
	if (!s.met.trader) return 'Carry ' + N.COINS + ' coins and a Trader will come looking for a home. Chests in the caves hold coins.';
	if (herbKinds(s) < N.HERBS) return 'Gather ' + N.HERBS + ' kinds of herb and a Herbalist will come. Each land grows its own, and the caves grow glowmoss. You have ' + herbKinds(s) + '.';
	if (s.beaten && s.beaten.hart && !has('pick_moon')) return 'With the Hart gone, moonsilver glints deep in the Underdeep. An ironbark pick takes it, and a Smith will want a home near your anvil.';
	if (has('pick_moon') && !(s.beaten && s.beaten.blight)) return 'Three hearts beat in hollows under the Withering. Break all three with a pick, and be ready for what wakes below them.';
	if (s.beaten && s.beaten.blight && !s.beaten.wyrm) return 'Under the ash at the bottom of the world something long is sleeping. An ember idol, used down there, wakes it: emberite, cinderrock and a little blightsteel make one.';
	if (s.turned && has('wyrm_scale') && !has('rod_wyrm')) return 'Hold on to the scales the Wyrm left. An emberite pick takes dawnstone from the deep stone, and bars of it bind scales into a flail, a collar, and a rod that calls a wyrmling of your own.';
	if (s.beaten && s.beaten.blight && s.beaten.wyrm && !has('blight_helm')) return 'The Blight Heart can be woken again: a censer of witherstone, moonsilver and mirebell, lit in the Withering. Each time it leaves more blightsteel, and there is no better metal.';
	if (s.turned) return 'The world has turned. Dawnstone shows in the deep stone, and what walks the night is not what it was. Bar your door.';
	if (s.hpMax < 200) return 'Life shards glow red in the deep caves. Each one you use is 20 more health, for good.';
	return 'They say something old and thorned walks the Greenreach at night, when the one it hunts is strong enough.';
}
/** Who is yet to come, and what each waits for (the housing screen). */
export function waiting(s) {
	return FOLK_KEYS.filter((k) => !s.folk.some((f) => f.k === k)).map((k) => ({ k, name: FOLK[k].name, met: !!(s.met[k] || FOLK[k].when(s)), needs: FOLK[k].needs }));
}
/** What the housing screen tells: the room you stand in, who lives in it, and who is yet to come. */
export function housing(s) {
	const c = { x: fdiv(s.p.x + (N.W >> 1), TS), y: fdiv(s.p.y + N.H, TS) }, r = roomAt(s, c.x, c.y);
	const f = r.id >= 0 ? s.folk.find((q) => { const h = homeOf(s, q); return h && h.id === r.id; }) : null;
	return { room: r, who: f ? FOLK[f.k].name : '', waiting: waiting(s) };
}
