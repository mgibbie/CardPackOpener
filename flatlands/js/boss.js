// flatlands/js/boss.js — the Bramble Hart, a giant stag of thorns. (Plans/FLATLANDS_PLAN.md section 3: boss 1 comes
// "on its own on a night once you have 200 health, or summoned with a crafted antler charm".)
//
// The Hart is a creature like the others (creatures.js MOBS.hart: blades and arrows hurt it the same way, and it
// hurts by touch), with its own mind here:
//   walk     it comes at you, and jumps what is in its way
//   wind     it stops, lowers its head (a breath to get out of the way) ...
//   charge   ... and runs you down. A wall stops it, and it stands stunned: the time to strike.
//   volley   it rears, and thorns rain in an arc
// Under half its health it thinks faster, charges faster, and throws more thorns.
// It comes by itself once a night, on the surface, from the evening on; a charm calls it at any hour, anywhere there
// is room. It leaves at dawn (if it came by itself), when you fall, or when you are far away. Beaten once, it does
// not come by itself again (s.beaten.hart); the charm still calls it.
// Whole numbers only; its choices come from the creatures' stream (s.rng).
import { SUB, fdiv, clamp, sign } from '../../site/plat/fixed.js';
import { Rng } from '../../site/plat/rng.js';
import { T, isSolid } from './tiles.js';
import { M, boxHits } from './move.js';
import { layerAt } from './world.js';
import { hurt, note, hour, isNight, V, DAY } from './vitals.js';

const TS = T * SUB;
export const HART = Object.freeze({
	W: 44, H: 38, HP: 600, DMG: 28, DEF: 2,
	NEEDS_HP: 200, FROM_HOUR: 21,          // it comes by itself once you have this much health, from this hour of the night
	WALK: 330, CHARGE: 1000, CHARGE_FAST: 1180, JUMP: 1250, GRAV: 48, FALL: 1600,
	THINK: 170, THINK_FAST: 105,           // ticks of walking between its moves
	WIND: 36, RUN: 55, STUN: 75, REAR: 40,
	THORNS: 5, THORNS_FAST: 7, THORN_DMG: 16, THORN_G: 30, THORN_LIFE: 200,
	COMES: 24, FAR: 90,                    // tiles: how far off it appears; how far away you are when it gives up
	COINS: 150, ANTLERS: 3,
});
export const newBoss = () => ({ thorns: [], beaten: {}, hartDay: -1 });

const roll = (s, n) => { const r = new Rng(s.rng), v = r.next(); s.rng = r.state; return fdiv(v % 65536 * n, 65536); };
const approach = (v, to, by) => (v < to ? Math.min(to, v + by) : Math.max(to, v - by));
export const hartOf = (s) => s.mobs.find((m) => m.k === 'hart' && m.hp > 0) || null;
const dayOf = (s) => fdiv(s.t + s.skip + fdiv(DAY * (V.START_HOUR + 24 - 12), 24), DAY);   // (a night is one "day" here: the count turns at noon)

/** A place for it to stand, `side` of the body: -> { tx, ty } | null */
function roomFor(s, side) {
	const px = fdiv(s.p.x, TS), py = fdiv(s.p.y, TS);
	for (const d of [HART.COMES, HART.COMES - 6, HART.COMES + 6, 12, 8]) {
		const tx = px + side * d;
		if (tx < 3 || tx >= s.w - 4) continue;
		for (let ty = py - 14; ty < py + 14 && ty < s.h - 2; ty++) {
			if (ty < 4 || !isSolid(s.tiles.get(tx, ty + 1)) || !isSolid(s.tiles.get(tx + 1, ty + 1))) continue;
			if (!boxHits(s.tiles, tx * TS, (ty + 1) * TS - HART.H * SUB, HART.W * SUB, HART.H * SUB)) return { tx, ty };
		}
	}
	return null;
}
/** Calls the Hart. -> the creature, or null (it is here already, or there is no room for it) */
export function callHart(s, spawnMob, own = 0) {
	if (hartOf(s)) return null;
	const first = (s.t & 1) ? 1 : -1, at = roomFor(s, first) || roomFor(s, -first);
	if (!at) return null;
	const m = spawnMob(s, 'hart', at.tx, at.ty);
	m.x = at.tx * TS; m.st = 'walk'; m.cd = 90; m.own = own; m.face = sign(s.p.x - m.x) || 1;
	note(s, (s.p.x >> 8) + 6, (s.p.y >> 8) - 14, 'The ground shakes. The Bramble Hart has come.', 'hurt');
	return m;
}

/** The Hart's mind, a tick (creatures.js calls it in place of a creature's). */
export function thinkHart(s, m, d) {
	const p = s.p, w = d.w * SUB, h = d.h * SUB, cx = m.x + (w >> 1), px = p.x + (M.W >> 1), dx = px - cx, dy = (p.y + M.H) - (m.y + h);
	const on = boxHits(s.tiles, m.x, m.y + SUB, w, h), fast = m.hp * 2 <= d.hp;
	m.vy = Math.min(m.vy + HART.GRAV, HART.FALL);
	if (!m.st) { m.st = 'walk'; m.cd = 90; }
	if (m.st === 'walk') {
		m.face = sign(dx) || m.face;
		m.vx = approach(m.vx, Math.abs(dx) > 10 * SUB ? m.face * HART.WALK : 0, 24);
		if (m.blocked && on) m.vy = -HART.JUMP;                                     // what is in its way, it jumps
		else if (on && dy < -3 * TS && Math.abs(dx) < 5 * TS) m.vy = -HART.JUMP;    // you above it: it leaps
		if (m.cd > 0) m.cd--;
		else if (on) {
			const level = Math.abs(dy) < 3 * TS && Math.abs(dx) < 18 * TS;
			if (level && roll(s, 3) !== 0) { m.st = 'wind'; m.cd = HART.WIND; } else { m.st = 'volley'; m.cd = HART.REAR; }
			m.vx = 0;
		}
	} else if (m.st === 'wind') {
		m.vx = 0; m.face = sign(dx) || m.face;
		if (--m.cd <= 0) { m.st = 'charge'; m.cd = HART.RUN; }
	} else if (m.st === 'charge') {
		m.vx = m.face * (fast ? HART.CHARGE_FAST : HART.CHARGE);
		if (m.blocked) { m.st = 'stun'; m.cd = HART.STUN; m.vx = 0; note(s, (cx >> 8), (m.y >> 8) - 4, 'Stunned!', 'good'); }
		else if (--m.cd <= 0) { m.st = 'walk'; m.cd = fast ? HART.THINK_FAST : HART.THINK; }
	} else if (m.st === 'stun') {
		m.vx = 0;
		if (--m.cd <= 0) { m.st = 'walk'; m.cd = fast ? HART.THINK_FAST : HART.THINK; }
	} else if (m.st === 'volley') {
		m.vx = 0; m.face = sign(dx) || m.face;
		if (m.cd === (HART.REAR >> 1)) {
			const n = fast ? HART.THORNS_FAST : HART.THORNS, reach = clamp(fdiv(dx, 60), -900, 900);   // (thrown to land about where you stand)
			for (let i = 0; i < n; i++) s.thorns.push({ x: cx, y: m.y + 6 * SUB, vx: reach + (i - (n >> 1)) * 110, vy: -1150 - (i & 1) * 160, t: HART.THORN_LIFE });
		}
		if (--m.cd <= 0) { m.st = 'walk'; m.cd = fast ? HART.THINK_FAST : HART.THINK; }
	}
	m.blocked = 0;
}

/** Beaten: what it leaves, and that it is beaten. (creatures.js hitMob calls it) */
export function hartDown(s, m, tx, ty) {
	s.beaten.hart = (s.beaten.hart || 0) + 1;
	if (s.marks) s.marks.hart = s.marks.hart || s.t;   // a milestone (engine.js MARKS)
	s.drops.push({ x: tx, y: ty, k: 'coin', n: HART.COINS }, { x: tx, y: ty, k: 'hart_antler', n: HART.ANTLERS });
	s.thorns = [];
	note(s, (s.p.x >> 8) + 6, (s.p.y >> 8) - 14, 'The Bramble Hart is beaten!', 'good');
}

/** The boss's tick, after the creatures': its coming and going, and its thorns. */
export function stepBoss(s, spawnMob) {
	const m = hartOf(s), p = s.p;
	if (m) {
		const why = s.dead > 0 ? 'you fell' : Math.abs(m.x - p.x) > HART.FAR * TS || Math.abs(m.y - p.y) > HART.FAR * TS ? 'far' : m.own && !isNight(s) ? 'dawn' : '';
		if (why) { m.hp = -1; s.mobs = s.mobs.filter((q) => q !== m); s.thorns = []; note(s, (p.x >> 8) + 6, (p.y >> 8) - 14, 'The Bramble Hart goes back among the trees.', 'hurt'); }
	} else if (!s.calm && !s.beaten.hart && s.dead === 0 && s.hpMax >= HART.NEEDS_HP && isNight(s) && hour(s) >= HART.FROM_HOUR && s.hartDay !== dayOf(s) && s.world && s.world.surface && s.t % 60 === 0) {
		const tx = clamp(fdiv(p.x, TS), 0, s.w - 1), ty = fdiv(p.y, TS);
		if (layerAt(s.world, tx, ty) === 'surface' && callHart(s, spawnMob, 1)) s.hartDay = dayOf(s);
	}
	// thorns: they fall, and prick
	for (const a of s.thorns) {
		a.vy += HART.THORN_G; a.t--;
		for (let i = 0; i < 2 && a.t > 0; i++) {
			a.x += a.vx >> 1; a.y += a.vy >> 1;
			if (!s.tiles.inb(fdiv(a.x, TS), fdiv(a.y, TS)) || boxHits(s.tiles, a.x - SUB, a.y - SUB, 2 * SUB, 2 * SUB)) { a.t = 0; break; }
			if (s.dead === 0 && a.x >= p.x && a.x < p.x + M.W && a.y >= p.y && a.y < p.y + M.H) { hurt(s, HART.THORN_DMG, 'were killed by the Bramble Hart', sign(a.vx) || 1); a.t = 0; }
		}
	}
	if (s.thorns.some((a) => a.t <= 0)) s.thorns = s.thorns.filter((a) => a.t > 0);
}
