// flatlands/js/creatures.js — what lives in the world, and fighting it. (Plans/FLATLANDS_PLAN.md sections 4 and 6)
// Our own creatures (plan section 15). Each has ONE simple rule, so it can be learned by watching:
//
//   mossback        the Greenreach by day. A slow hop towards you every second or so.
//   dune skitter    the Saltdunes. Runs at you along the ground, and up a step of one tile.
//   snowmoth        Frostmere. Flies straight at you, through open air only; a wall in its way it rises over.
//   bog hopper      the Mirewood, at any hour. A big hop, often.
//   gloamhound      the surface at NIGHT, anywhere. Fast along the ground. Gone with the morning.
//   dusk flitter    underground. Flies at you.
//   deepgrub        the Underdeep. Crawls slowly; its shell takes 4 off every blow.
//   ember mite      the Ashen Depths. Runs; magma does not hurt it.
//   blight crawler  the Withering. Crawls at you, faster than a grub.
// A touch hurts (and throws you). A creature that does not see you (too far, or you are dead) wanders.
// Magma kills what is not of the Ashen Depths. A creature left far behind is gone.
//
// Fighting: a BLADE swings on Use, at whatever is within its reach on the cursor's side; a BOW shoots what it is fed
// (arrows, or pebbles for a sling) at the cursor, in an arc. Blows show their number. What dies leaves coins, and
// sometimes more, in a pile.
//
// They come by themselves near you, out of sight: more at night, never close to where you wake.
// Whole numbers only: the stream the spawns draw from is part of the state.
import { fdiv, isqrt, sign, clamp, approach } from '../../site/plat/fixed.js';
import { Rng } from '../../site/plat/rng.js';
import { T, MAGMA, isSolid, liquidKind } from './tiles.js';
import { M, boxHits } from './move.js';
import { ITEMS, spend } from './items.js';
import { layerAt } from './world.js';
import { hurt, note, isNight, DAY, V } from './vitals.js';
import { mix } from '../../site/plat/rng.js';
import { weatherAt } from './weather.js';
import { HART, BLIGHT, WYRM, thinkBoss, bossDown } from './boss.js';
import { dmgOf, critOf, cdOf } from './mods.js';
import { each, near, seatCount } from './seats.js';

const TS = T * 256, SUB = 256;
export const MOBS = Object.freeze({
	mossback: { name: 'mossback', w: 14, h: 12, hp: 20, dmg: 8, def: 0, move: 'hop', speed: 260, jump: 640, every: 70, sees: 12, coin: [1, 3] },
	skitter: { name: 'dune skitter', w: 14, h: 10, hp: 18, dmg: 10, def: 0, move: 'run', speed: 400, sees: 14, coin: [1, 4], drop: ['hide', 3] },
	snowmoth: { name: 'snowmoth', w: 12, h: 10, hp: 12, dmg: 9, def: 0, move: 'fly', speed: 290, sees: 14, coin: [1, 3], drop: ['wing_dust', 2] },
	boghopper: { name: 'bog hopper', w: 16, h: 14, hp: 30, dmg: 12, def: 0, move: 'hop', speed: 330, jump: 840, every: 46, sees: 13, coin: [2, 5], drop: ['hide', 3] },
	gloamhound: { name: 'gloamhound', w: 20, h: 14, hp: 40, dmg: 16, def: 1, move: 'run', speed: 520, sees: 18, coin: [3, 8], drop: ['hide', 2], night: 1 },
	flitter: { name: 'dusk flitter', w: 12, h: 10, hp: 10, dmg: 8, def: 0, move: 'fly', speed: 330, sees: 12, coin: [1, 3], drop: ['wing_dust', 2] },
	deepgrub: { name: 'deepgrub', w: 18, h: 10, hp: 45, dmg: 14, def: 4, move: 'crawl', speed: 130, sees: 10, coin: [3, 7] },
	embermite: { name: 'ember mite', w: 14, h: 12, hp: 60, dmg: 22, def: 2, move: 'run', speed: 380, sees: 14, coin: [6, 14], fire: 1 },
	blightcrawler: { name: 'blight crawler', w: 18, h: 12, hp: 35, dmg: 15, def: 1, move: 'crawl', speed: 230, sees: 13, coin: [3, 8] },
	// (after the Turning these walk the night in the gloamhound's place)
	duskstalker: { name: 'duskstalker', w: 22, h: 16, hp: 95, dmg: 26, def: 3, move: 'run', speed: 600, sees: 20, coin: [8, 16], drop: ['hide', 2], night: 1 },
	// (the Raider Warband: raid.js brings them, and says when they go)
	raider: { name: 'raider', w: 14, h: 16, hp: 40, dmg: 14, def: 1, move: 'run', speed: 430, sees: 60, coin: [4, 9], raid: 1 },
	raidcaptain: { name: 'raider captain', w: 20, h: 16, hp: 180, dmg: 22, def: 3, move: 'run', speed: 400, sees: 60, coin: [30, 50], raid: 1 },
	nightwing: { name: 'nightwing', w: 16, h: 12, hp: 55, dmg: 22, def: 1, move: 'fly', speed: 420, sees: 18, coin: [6, 12], drop: ['wing_dust', 2], night: 1 },
	// the first boss (boss.js has its mind, its coming and going, and what it leaves)
	// (the Wyrm's head, and the coils behind it: they pass through rock; a blow to a coil is a blow to the head)
	wyrm: { name: 'Ashen Wyrm', w: WYRM.W, h: WYRM.H, hp: WYRM.HP, dmg: WYRM.DMG, def: WYRM.DEF, move: 'boss', speed: 0, sees: 99, coin: [0, 0], boss: 1, ghost: 1, fire: 1 },
	wyrmbody: { name: 'Ashen Wyrm', w: WYRM.COIL, h: WYRM.COIL, hp: 1, dmg: WYRM.COIL_DMG, def: WYRM.DEF, move: 'boss', speed: 0, sees: 99, coin: [0, 0], part: 1, ghost: 1, fire: 1 },
	blightheart: { name: 'Blight Heart', w: BLIGHT.W, h: BLIGHT.H, hp: BLIGHT.HP, dmg: BLIGHT.DMG, def: BLIGHT.DEF, move: 'boss', speed: 0, sees: 99, coin: [0, 0], boss: 1 },
	hart: { name: 'Bramble Hart', w: HART.W, h: HART.H, hp: HART.HP, dmg: HART.DMG, def: HART.DEF, move: 'boss', speed: HART.WALK, sees: 99, coin: [0, 0], boss: 1 },
});
export const C = Object.freeze({
	CAP: 6, CAP_NIGHT: 9, EVERY: 30,           // how many at once; ticks between tries to bring one
	NEAR: 24, FAR: 34, GONE: 70, HOME: 10,     // tiles: where they appear (out of sight), where they are forgotten, the calm round your waking place
	GRAV: 48, FALL: 1600, SAFE: 12, BOLT: 1900, BOLT_LIFE: 60, STAFF_CD: 22,            // a creature's fall; ticks one blow shields it from the next
	REACH: 30, REACH_SPEAR: 46, SWING: 12, SWING_CD: 22, BOW_CD: 26, SHOT: 1500, SHOT_G: 18, SHOT_LIFE: 150,
});

const box = (m) => { const d = MOBS[m.k]; return [m.x, m.y, d.w * SUB, d.h * SUB]; };
const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
const rnd = (s) => { const r = new Rng(s.rng); const v = r.next(); s.rng = r.state; return v; };
const roll = (s, n) => fdiv(rnd(s) % 65536 * n, 65536);   // 0 .. n-1

/** Puts a creature with its feet on the floor of tile (tx, ty). -> it */
export function spawnMob(s, k, tx, ty) {
	const d = MOBS[k], m = { id: ++s.mobId, k, x: tx * TS + ((TS - d.w * SUB) >> 1), y: (ty + 1) * TS - d.h * SUB, vx: 0, vy: 0, hp: d.hp, face: 1, cd: 20 + (s.mobId * 7) % 30, safe: 0, way: (s.mobId & 1) ? 1 : -1, blocked: 0 };
	s.mobs.push(m);
	return m;
}

/** What lives at a place, now. -> a kind, or '' */
export function kindFor(s, tx, ty, pick) {
	const w = s.world;
	if (!w || !w.surface) return '';   // (a hand-made world has no creatures of its own)
	const layer = layerAt(w, tx, ty), top = w.surface[clamp(tx, 0, s.w - 1)];
	if (layer === 'sky') return '';
	if (layer === 'ashen') return 'embermite';
	if (tx >= w.wither.x0 && tx <= w.wither.x1 && ty < top + 130) return 'blightcrawler';
	if (ty > top + 4) return layer === 'underdeep' && pick % 2 ? 'deepgrub' : 'flitter';
	const region = w.regionAt(tx);
	if (isNight(s) && s.turned) return pick % 2 ? 'duskstalker' : 'nightwing';   // the world has turned: the nights are harder
	if (isNight(s) && region !== 'mirewood' && pick % 3) return 'gloamhound';
	return region === 'greenreach' ? (isNight(s) ? 'gloamhound' : 'mossback') : region === 'saltdunes' ? 'skitter' : region === 'frostmere' ? 'snowmoth' : 'boghopper';
}
/**
 * A Red Moon (plan section 6: "1 night in 8, many more creatures, and some come to your doors"): which nights are
 * red is the seed's to say (never the first). On one, twice as many creatures may be about, they come twice as
 * often, and the calm round where you wake does not hold.
 */
export function redMoon(s) {
	if (s.calm || !isNight(s)) return false;
	const night = fdiv(s.t + s.skip + fdiv(DAY * (V.START_HOUR + 12), 24), DAY);   // (the count turns at noon: a night is one number)
	return night > 0 && mix(s.seed, night + 7919) % 8 === 0;
}
/** Now and then, one more comes: out of sight, on a floor, not near where you wake. */
function bring(s) {
	if (s.calm || !s.world || !s.world.surface || s.t % C.EVERY || s.dead > 0) return;
	const red = s.red === 1;
	if (s.mobs.length >= (isNight(s) ? C.CAP_NIGHT : C.CAP) * (red ? 2 : 1) * seatCount(s)) return;   // (as many again for each player)
	const p = s.p, px = fdiv(p.x, TS), py = fdiv(p.y, TS), under = py > s.world.surface[clamp(px, 0, s.w - 1)] + 4;
	const rain = !under && weatherAt(s, p.x, p.y).k === 'rain';   // (rain brings them out as the night does)
	if (roll(s, red ? 2 : isNight(s) || under || rain ? 3 : 8) !== 0 && !(red && roll(s, 2) === 0)) return;
	const tx = px + (roll(s, 2) ? 1 : -1) * (C.NEAR + roll(s, C.FAR - C.NEAR)), y0 = py - 10 + roll(s, 20), pick = roll(s, 6);
	if (tx < 2 || tx >= s.w - 2) return;
	const wake = s.bed >= 0 ? { x: s.bed % s.w, y: fdiv(s.bed, s.w) } : s.spawn;
	if (!red && Math.abs(tx - wake.x) < C.HOME && Math.abs(y0 - wake.y) < C.HOME * 2) return;
	for (let ty = y0; ty < y0 + 14 && ty < s.h - 2; ty++) {
		if (ty < 2 || s.tiles.get(tx, ty) !== 0 || s.tiles.get(tx, ty - 1) !== 0 || s.liquid.get(tx, ty) || !isSolid(s.tiles.get(tx, ty + 1))) continue;
		const k = kindFor(s, tx, ty, pick);
		if (k) spawnMob(s, k, tx, ty);
		return;
	}
}

/** A blow to a creature. -> the harm done */
export function hitMob(s, m, dmg, push, crit = 0) {
	if (MOBS[m.k].part) { const head = s.mobs.find((q) => q.id === m.head); return head ? hitMob(s, head, dmg, push, crit) : 0; }   // (a coil: the blow is the Wyrm's)
	if (m.safe > 0 || m.hp <= 0) return 0;
	const d = MOBS[m.k], n = Math.max(1, (crit ? dmg * 2 : dmg) - d.def);   // (a blow that counts double)
	m.hp -= n; m.safe = C.SAFE;
	if (!d.boss) { m.vx = push * (d.move === 'crawl' ? 200 : 480); if (d.move !== 'fly' && d.move !== 'crawl') m.vy = -360; }   // (a boss is not knocked about)
	//   // (what crawls is heavy: a blow barely moves it)
	note(s, (m.x >> 8) + (d.w >> 1), m.y >> 8, crit ? n + '!' : n, crit ? 'crit' : 'hit');
	if (m.hp <= 0) {
		const tx = fdiv(m.x + ((d.w * SUB) >> 1), TS), ty = fdiv(m.y + d.h * SUB - 1, TS), coins = d.coin[0] + roll(s, d.coin[1] - d.coin[0] + 1);
		if (d.boss) bossDown(s, m, tx, ty); else s.drops.push({ x: tx, y: ty, k: 'coin', n: coins });
		if (d.drop && roll(s, d.drop[1]) === 0) s.drops.push({ x: tx, y: ty, k: d.drop[0], n: 1 });
		s.stats.slain++;
	}
	return n;
}

function moveMob(s, m, d) {
	const g = s.tiles, w = d.w * SUB, h = d.h * SUB;
	// sideways, up a step of one tile for what walks
	if (m.vx) {
		const nx = m.x + m.vx;
		if (!boxHits(g, nx, m.y, w, h)) m.x = nx;
		else if (d.move !== 'fly' && d.move !== 'hop' && m.vy >= 0 && !boxHits(g, nx, m.y - TS, w, h) && !boxHits(g, m.x, m.y - TS, w, h) && boxHits(g, m.x, m.y + SUB, w, h)) { m.x = nx; m.y -= TS; }
		else { m.vx = 0; m.blocked = 1; }
	}
	if (m.vy) {
		const ny = m.y + m.vy;
		if (!boxHits(g, m.x, ny, w, h)) m.y = ny;
		else {
			const dir = sign(m.vy); let cy = m.y;
			while (cy !== ny) { const nxt = dir > 0 ? Math.min(ny, cy + SUB) : Math.max(ny, cy - SUB); if (boxHits(g, m.x, nxt, w, h)) break; cy = nxt; }
			m.y = cy; m.vy = 0;
		}
	}
	m.x = clamp(m.x, 0, s.w * TS - w);
}

function think(s, m, d) {
	if (d.boss || d.part) { thinkBoss(s, m, d, spawnMob); return; }
	const p = s.p, w = d.w * SUB, h = d.h * SUB, cx = m.x + (w >> 1), cy = m.y + (h >> 1), px = p.x + (M.W >> 1), py = p.y + (M.H >> 1);
	const dx = px - cx, dy = py - cy, sees = s.dead === 0 && Math.abs(dx) < d.sees * TS && Math.abs(dy) < d.sees * TS;
	const on = boxHits(s.tiles, m.x, m.y + SUB, w, h);
	if (m.cd > 0) m.cd--;
	if (!sees && m.cd === 0) { m.cd = 90 + roll(s, 90); m.way = roll(s, 3) - 1; }   // wandering: this way, that way, or still
	const dir = sees ? sign(dx) || 1 : m.way;
	if (dir) m.face = dir;
	if (d.move === 'fly') {
		let tx = 0, ty = 0;
		if (sees) { const len = Math.max(1, isqrt(dx * dx + dy * dy)); tx = fdiv(dx * d.speed, len); ty = fdiv(dy * d.speed, len); }
		else { tx = m.way * fdiv(d.speed, 3); ty = (s.t + m.id * 37) % 120 < 60 ? -60 : 60; }
		if (m.blocked && sees) ty = -d.speed;   // (a wall in the way: it rises, and goes over if there is a way over)
		m.blocked = 0;
		if (m.safe === 0) { m.vx = approach(m.vx, tx, 14); m.vy = approach(m.vy, ty, 14); }
		return;
	}
	m.vy = Math.min(m.vy + C.GRAV, C.FALL);
	if (m.safe > 0) return;   // (reeling from a blow)
	if (d.move === 'hop') {
		if (on) { m.vx = 0; if (sees ? m.cd === 0 : m.cd % 80 === 1 && dir) { m.vy = -d.jump; m.vx = dir * d.speed; if (sees) m.cd = d.every; } }
	} else {
		m.vx = approach(m.vx, dir * (sees ? d.speed : fdiv(d.speed, 3)), 30);
		if (m.blocked && on && !sees) m.way = -m.way;
	}
	m.blocked = 0;
}

/** The creatures' tick: they come, think, move, touch you, and go. */
export function stepMobs(s) {
	if (s.t % 60 === 0) { const red = redMoon(s) ? 1 : 0; if (red && !s.red) note(s, (s.p.x >> 8) + 6, (s.p.y >> 8) - 14, 'The moon rises red.', 'hurt'); s.red = red; }
	each(s, () => bring(s));
	const gone = C.GONE * TS;
	for (const m of s.mobs) {
		const d = MOBS[m.k];
		if (m.safe > 0) m.safe--;
		near(s, m.x, m.y);   // (with several players, each creature minds the one nearest it)
		const p = s.p;
		think(s, m, d);
		if (d.ghost) { m.x += m.vx; m.y += m.vy; } else moveMob(s, m, d);   // (the Wyrm swims through rock)
		const [x, y, w, h] = box(m);
		if (d.boss || d.part) { if (m.hp > 0 && s.dead === 0 && overlap(x, y, w, h, p.x, p.y, M.W, M.H)) hurt(s, d.dmg, 'were killed by the ' + d.name, sign(p.x + (M.W >> 1) - (x + (w >> 1))) || 1); continue; }   // (magma does not stop it, and it is not left behind: boss.js says when it goes)
		if (!d.fire && liquidKind(s.liquid.get(fdiv(x + (w >> 1), TS), fdiv(y + h - SUB, TS))) === MAGMA) m.hp = 0;
		if (!d.raid && (Math.abs(x - p.x) > gone || Math.abs(y - p.y) > gone || (d.night && !isNight(s) && Math.abs(x - p.x) > 22 * TS))) m.hp = -1;   // left behind; the morning
		if (m.hp > 0 && s.dead === 0 && overlap(x, y, w, h, p.x, p.y, M.W, M.H)) hurt(s, d.dmg, 'were killed by a ' + d.name, sign(p.x + (M.W >> 1) - (x + (w >> 1))) || 1);
	}
	if (s.mobs.some((m) => m.hp <= 0)) s.mobs = s.mobs.filter((m) => m.hp > 0);
	// what was shot
	for (const a of s.shots) {
		if (!a.bolt) { a.vy += C.SHOT_G; a.vx += weatherAt(s, a.x, a.y).drift; }   // (a staff's bolt flies straight; an arrow drops, and drifts with the wind)
		a.t--;
		for (let i = 0; i < 2 && a.t > 0; i++) {
			a.x += a.vx >> 1; a.y += a.vy >> 1;
			const tx = fdiv(a.x, TS), ty = fdiv(a.y, TS);
			if (!s.tiles.inb(tx, ty) || boxHits(s.tiles, a.x - SUB, a.y - SUB, 2 * SUB, 2 * SUB)) { a.t = 0; break; }
			for (const m of s.mobs) { const [x, y, w, h] = box(m); if (m.hp > 0 && a.x >= x && a.x < x + w && a.y >= y && a.y < y + h) { hitMob(s, m, a.dmg, sign(a.vx) || 1, a.crit || 0); a.t = 0; break; } }
		}
	}
	if (s.shots.some((a) => a.t <= 0)) s.shots = s.shots.filter((a) => a.t > 0);
	if (s.mobs.some((m) => m.hp <= 0)) s.mobs = s.mobs.filter((m) => m.hp > 0);
	each(s, () => { if (s.swing > 0) s.swing--; if (s.swingCd > 0) s.swingCd--; });
}

/** Use with a weapon in hand. `side`: the cursor's side of the body (-1 | 1); (ax, ay): the cursor from the body's centre, px. */
export function attack(s, it, ax, ay, held, hit, mod = '') {
	const crit = () => (roll(s, 100) < critOf(mod) ? 1 : 0);   // (rolled only for a blow that lands, or an arrow let go)
	if (s.swingCd > 0 || !held('use')) return false;
	const p = s.p, cx = p.x + (M.W >> 1), cy = p.y + (M.H >> 1), side = ax < 0 ? -1 : ax > 0 ? 1 : p.face;
	p.face = side;
	if (it.weapon === 'blade') {
		const reach = (it.reach ? C.REACH_SPEAR : C.REACH) * SUB, x0 = side > 0 ? cx : cx - reach;
		s.swing = C.SWING; s.swingCd = cdOf(C.SWING_CD + (it.dmg > 16 ? 10 : 0), mod); s.swingSide = side;
		for (const m of s.mobs) { const [x, y, w, h] = box(m); if (m.safe === 0 && m.hp > 0 && overlap(x0, cy - 22 * SUB, reach, 44 * SUB, x, y, w, h)) hitMob(s, m, dmgOf(it, mod), side, crit()); }
		return true;
	}
	if (it.weapon === 'bow') {
		const ammo = s.inv.find((st) => st && ITEMS[st.k].ammo === it.ammo && !ITEMS[st.k].weapon);
		if (!ammo) { if (hit('use')) note(s, cx >> 8, p.y >> 8, it.ammo === 'pebble' ? 'No pebbles' : 'No arrows', 'hurt'); return false; }
		const dmg = dmgOf(it, mod) + ITEMS[ammo.k].dmg, dx = ax || side, dy = ay, len = Math.max(1, isqrt(dx * dx + dy * dy));
		spend(s.inv, ammo.k, 1);
		s.shots.push({ x: cx, y: cy - 4 * SUB, vx: fdiv(dx * C.SHOT, len), vy: fdiv(dy * C.SHOT, len) - 120, dmg, t: C.SHOT_LIFE, crit: crit() });
		s.swingCd = cdOf(C.BOW_CD - (it.ammo === 'pebble' ? 6 : 0), mod); s.swing = 6; s.swingSide = side;
		return true;
	}
	if (it.weapon === 'staff') {
		if (s.mana < it.mana) { if (hit('use')) note(s, cx >> 8, p.y >> 8, 'No mana', 'hurt'); return false; }
		const dx = ax || side, dy = ay, len = Math.max(1, isqrt(dx * dx + dy * dy));
		s.mana -= it.mana;
		s.shots.push({ x: cx, y: cy - 4 * SUB, vx: fdiv(dx * C.BOLT, len), vy: fdiv(dy * C.BOLT, len), dmg: dmgOf(it, mod), t: C.BOLT_LIFE, crit: crit(), bolt: 1 });
		s.swingCd = cdOf(C.STAFF_CD, mod); s.swing = 6; s.swingSide = side;
		return true;
	}
	return false;
}
export const ammoLeft = (s, it) => s.inv.reduce((n, st) => n + (st && ITEMS[st.k].ammo === it.ammo && !ITEMS[st.k].weapon ? st.n : 0), 0);
