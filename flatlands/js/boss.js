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
import { SUB, fdiv, clamp, sign, sin, cos, isqrt } from '../../site/plat/fixed.js';
import { Rng } from '../../site/plat/rng.js';
import { T, isSolid } from './tiles.js';
import { M, boxHits } from './move.js';
import { layerAt } from './world.js';
import { hurt, note, hour, isNight, V, DAY } from './vitals.js';
import { near, some } from './seats.js';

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
export const newBoss = () => ({ thorns: [], beaten: {}, hartDay: -1, hearts: 0 });
// The Blight Heart, boss 2 (plan section 3: "a pulsing heart deep in the Withering; break 3 smaller hearts in the
// Withering"). The Withering has three small hearts in hollows (world.js). A pick of copperleaf or better breaks one
// (slowly), and what crawls there comes for you. The third broken, the Blight Heart wakes in its chamber below.
// It does not move. It pulses: a ring of blight bolts, flying straight. It broods: crawlers, a few at a time. Under
// half its health it pulses faster and spits one more bolt straight at you. It sleeps while you are far away, and
// if you fall it is whole again when you come back. Beaten, it leaves blightsteel.
export const BLIGHT = Object.freeze({
	W: 40, H: 40, HP: 900, DMG: 30, DEF: 4,
	HEART_WORK: 240, HEARTS: 3,            // the work to break a small heart (a pick's power a tick); how many wake it
	PULSE: 150, PULSE_FAST: 95, BOLTS: 8, BOLT: 520, BOLT_DMG: 18, BOLT_LIFE: 150,
	BROOD_EVERY: 320, BROOD: 4, WAKES: 40,  // ticks between crawlers, how many at once; tiles from it that you wake it
	COINS: 300, STEEL: 18,
});
export const bossOf = (s) => s.mobs.find((m) => (m.k === 'hart' || m.k === 'blightheart' || m.k === 'wyrm') && m.hp > 0) || null;
// The Ashen Wyrm, boss 3 (plan section 3: "a long segmented dragon that swims through ash; summoned with a crafted
// ember idol at the bottom of the world"). Its head and the coils behind it pass through rock as through air. It
// comes at you in a long curve (it can only turn so fast), goes by, and comes round again; the coils follow the path
// the head took. Head and coils hurt by touch; a blow to any of them is a blow to the Wyrm (one at a time). Now and
// then it spits embers that fall. Under half its health it is faster and turns tighter. It leaves when you fall or
// are far away.
export const WYRM = Object.freeze({
	W: 28, H: 28, HP: 1000, DMG: 30, DEF: 6, COIL: 22, COIL_DMG: 12,
	COILS: 9, GAP: 9,                      // coils behind the head; ticks of the head's path between one and the next
	SPEED: 640, SPEED_FAST: 780, TURN: 3, TURN_FAST: 4, PASS: 75,   // subpixels a tick; 1/256 turns a tick; ticks it holds its line after going by
	SPIT: 330, EMBERS: 3, EMBER_DMG: 20,
	FAR: 110, COINS: 500, SCALES: 12,
});
export const wyrmOf = (s) => s.mobs.find((m) => m.k === 'wyrm' && m.hp > 0) || null;
/** The Wyrm rises from under tile (tx, ty). -> its head, or null (it is here already) */
export function callWyrm(s, spawnMob, tx, ty) {
	if (wyrmOf(s)) return null;
	const head = spawnMob(s, 'wyrm', tx, ty);
	head.a = 192; head.cd = 0; head.spit = WYRM.SPIT; head.trail = [head.x + WYRM.W * 128, head.y + WYRM.H * 128];
	for (let i = 0; i < WYRM.COILS; i++) { const b = spawnMob(s, 'wyrmbody', tx, ty); b.head = head.id; b.i = i; }
	note(s, (s.p.x >> 8) + 6, (s.p.y >> 8) - 14, 'The ash heaves. The Ashen Wyrm rises.', 'hurt');
	return head;
}
function thinkWyrm(s, m, d) {
	const p = s.p, w = d.w * SUB, h = d.h * SUB, cx = m.x + (w >> 1), cy = m.y + (h >> 1), dx = p.x + (M.W >> 1) - cx, dy = p.y + (M.H >> 1) - cy;
	const fast = m.hp * 2 <= d.hp, speed = fast ? WYRM.SPEED_FAST : WYRM.SPEED;
	if (m.cd > 0) m.cd--;
	else {
		// it turns towards you, only so fast (which side you are on of the way it is heading)
		const cross = cos(m.a) * dy - sin(m.a) * dx;
		m.a = (m.a + (cross > 0 ? 1 : -1) * (fast ? WYRM.TURN_FAST : WYRM.TURN)) & 255;
		if (Math.abs(dx) < 2 * TS && Math.abs(dy) < 2 * TS) m.cd = WYRM.PASS;   // it has reached you: it goes by, and comes round again
	}
	m.vx = fdiv(cos(m.a) * speed, 256); m.vy = fdiv(sin(m.a) * speed, 256); m.face = m.vx < 0 ? -1 : 1; m.blocked = 0;
	m.trail.push(cx, cy);
	const keep = 2 * (WYRM.COILS * WYRM.GAP + 2); if (m.trail.length > keep) m.trail.splice(0, m.trail.length - keep);
	if (--m.spit <= 0) {
		m.spit = fast ? fdiv(WYRM.SPIT * 2, 3) : WYRM.SPIT;
		if (!boxHits(s.tiles, m.x, m.y, w, h)) for (let i = 0; i < WYRM.EMBERS; i++) s.thorns.push({ x: cx, y: cy, vx: fdiv(dx, 50) + (i - 1) * 160, vy: -700 - i * 90, t: HART.THORN_LIFE, dmg: WYRM.EMBER_DMG, by: 'the Ashen Wyrm', ember: 1 });
	}
}
function thinkCoil(s, m, d) {
	const head = s.mobs.find((q) => q.id === m.head && q.hp > 0);
	if (!head) { m.hp = -1; return; }
	const at = Math.max(0, head.trail.length - 2 - 2 * (m.i + 1) * WYRM.GAP);
	m.x = head.trail[at] - d.w * 128; m.y = head.trail[at + 1] - d.h * 128; m.vx = 0; m.vy = 0; m.face = head.face;
}
function wyrmDown(s, m, tx, ty) {
	s.beaten.wyrm = (s.beaten.wyrm || 0) + 1;
	if (s.marks) s.marks.wyrm = s.marks.wyrm || s.t || 1;
	const px = fdiv(s.p.x, TS), py = fdiv(s.p.y + M.H - 1, TS);   // (it may fall inside rock: what it leaves is brought to your feet)
	s.drops.push({ x: px, y: py, k: 'coin', n: WYRM.COINS }, { x: px, y: py, k: 'wyrm_scale', n: WYRM.SCALES });
	s.thorns = [];
	note(s, (s.p.x >> 8) + 6, (s.p.y >> 8) - 14, 'The Ashen Wyrm is slain!', 'good');
}
export const blightOf = (s) => s.mobs.find((m) => m.k === 'blightheart' && m.hp > 0) || null;
/** The Blight Heart wakes with its feet on the floor of tile (tx, ty). -> it, or null (it is awake already) */
export function callBlight(s, spawnMob, tx, ty) {
	if (blightOf(s)) return null;
	const m = spawnMob(s, 'blightheart', tx, ty);
	m.st = 'pulse'; m.cd = BLIGHT.PULSE; m.brood = BLIGHT.BROOD_EVERY; m.face = 1;
	note(s, (s.p.x >> 8) + 6, (s.p.y >> 8) - 14, 'Far below, the Blight Heart wakes.', 'hurt');
	return m;
}
/** A small heart was broken at (x, y) (engine.js took the tile). What crawls comes; the third wakes the Heart. */
export function heartBroken(s, x, y, spawnMob) {
	s.hearts++;
	note(s, x * T + 8, y * T - 6, 'A blight heart bursts (' + Math.min(s.hearts, BLIGHT.HEARTS) + ' of ' + BLIGHT.HEARTS + ')', 'good');
	for (const dx of [-2, 2]) if (!boxHits(s.tiles, (x + dx) * TS, y * TS, TS, TS)) spawnMob(s, 'blightcrawler', x + dx, y);
	const core = s.world && s.world.wither ? s.world.wither.core : null;
	if (s.hearts >= BLIGHT.HEARTS && core && !s.beaten.blight) callBlight(s, spawnMob, core.x, core.y);
}
function thinkBlight(s, m, d, spawnMob) {
	const p = s.p, w = d.w * SUB, h = d.h * SUB, cx = m.x + (w >> 1), cy = m.y + (h >> 1), px = p.x + (M.W >> 1), py = p.y + (M.H >> 1);
	m.vx = 0; m.vy = Math.min(m.vy + HART.GRAV, HART.FALL); m.blocked = 0;
	if (s.dead > 0) { m.hp = d.hp; m.cd = BLIGHT.PULSE; return; }                                        // you fell: it is whole again
	if (Math.abs(px - cx) > BLIGHT.WAKES * TS || Math.abs(py - cy) > BLIGHT.WAKES * TS) return;          // far away: it sleeps
	const fast = m.hp * 2 <= d.hp;
	if (--m.cd <= 0) {
		m.cd = fast ? BLIGHT.PULSE_FAST : BLIGHT.PULSE; m.turn = ((m.turn || 0) + 16) & 255;   // (each ring is turned a little from the last)
		for (let i = 0; i < BLIGHT.BOLTS; i++) { const a = (m.turn + i * fdiv(256, BLIGHT.BOLTS)) & 255; s.thorns.push({ x: cx, y: cy, vx: fdiv(cos(a) * BLIGHT.BOLT, 256), vy: fdiv(sin(a) * BLIGHT.BOLT, 256), t: BLIGHT.BOLT_LIFE, g: 0, dmg: BLIGHT.BOLT_DMG, by: 'the Blight Heart' }); }
		if (fast) { const dx = px - cx, dy = py - cy, len = Math.max(1, isqrt(dx * dx + dy * dy)); s.thorns.push({ x: cx, y: cy, vx: fdiv(dx * BLIGHT.BOLT * 3, len * 2), vy: fdiv(dy * BLIGHT.BOLT * 3, len * 2), t: BLIGHT.BOLT_LIFE, g: 0, dmg: BLIGHT.BOLT_DMG, by: 'the Blight Heart' }); }
	}
	if (--m.brood <= 0) {
		m.brood = BLIGHT.BROOD_EVERY;
		if (s.mobs.filter((q) => q.k === 'blightcrawler' && q.hp > 0).length < BLIGHT.BROOD) { const tx = fdiv(cx, TS) + ((s.t & 1) ? 5 : -5), ty = fdiv(m.y + h - SUB, TS); if (!boxHits(s.tiles, tx * TS, ty * TS, TS, TS)) spawnMob(s, 'blightcrawler', tx, ty); }
	}
}
function blightDown(s, m, tx, ty) {
	s.beaten.blight = (s.beaten.blight || 0) + 1;
	if (s.marks) s.marks.blight = s.marks.blight || s.t || 1;
	s.drops.push({ x: tx, y: ty, k: 'coin', n: BLIGHT.COINS }, { x: tx, y: ty, k: 'blightsteel', n: BLIGHT.STEEL });
	s.thorns = [];
	note(s, (s.p.x >> 8) + 6, (s.p.y >> 8) - 14, 'The Blight Heart is still!', 'good');
}
/** A boss's mind, and its end (creatures.js calls these for whichever it is). */
export function thinkBoss(s, m, d, spawnMob) { if (m.k === 'blightheart') thinkBlight(s, m, d, spawnMob); else if (m.k === 'wyrm') thinkWyrm(s, m, d); else if (m.k === 'wyrmbody') thinkCoil(s, m, d); else thinkHart(s, m, d); }
export function bossDown(s, m, tx, ty) { if (m.k === 'blightheart') blightDown(s, m, tx, ty); else if (m.k === 'wyrm') wyrmDown(s, m, tx, ty); else hartDown(s, m, tx, ty); }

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
	if (s.marks) s.marks.hart = s.marks.hart || s.t || 1;   // a milestone (engine.js MARKS)
	s.drops.push({ x: tx, y: ty, k: 'coin', n: HART.COINS }, { x: tx, y: ty, k: 'hart_antler', n: HART.ANTLERS });
	s.thorns = [];
	note(s, (s.p.x >> 8) + 6, (s.p.y >> 8) - 14, 'The Bramble Hart is beaten!', 'good');
}

/** The boss's tick, after the creatures': its coming and going, and its thorns. */
export function stepBoss(s, spawnMob) {
	const m = hartOf(s);
	if (m) near(s, m.x, m.y);
	let p = s.p;
	if (m) {
		const why = s.dead > 0 ? 'you fell' : Math.abs(m.x - p.x) > HART.FAR * TS || Math.abs(m.y - p.y) > HART.FAR * TS ? 'far' : m.own && !isNight(s) ? 'dawn' : '';
		if (why) { m.hp = -1; s.mobs = s.mobs.filter((q) => q !== m); s.thorns = []; note(s, (p.x >> 8) + 6, (p.y >> 8) - 14, 'The Bramble Hart goes back among the trees.', 'hurt'); }
	} else if (!s.calm && !s.beaten.hart && isNight(s) && hour(s) >= HART.FROM_HOUR && s.hartDay !== dayOf(s) && s.world && s.world.surface && s.t % 60 === 0) {
		// (it comes to the first player who is strong enough and under the sky)
		some(s, () => {
			if (s.dead > 0 || s.hpMax < HART.NEEDS_HP) return false;
			const tx = clamp(fdiv(s.p.x, TS), 0, s.w - 1), ty = fdiv(s.p.y, TS);
			if (layerAt(s.world, tx, ty) !== 'surface' || !callHart(s, spawnMob, 1)) return false;
			s.hartDay = dayOf(s);
			return true;
		});
	}
	{ const wy = wyrmOf(s); if (wy) near(s, wy.x, wy.y); p = s.p; if (wy && (s.dead > 0 || Math.abs(wy.x - p.x) > WYRM.FAR * TS || Math.abs(wy.y - p.y) > WYRM.FAR * TS)) { wy.hp = -1; s.mobs = s.mobs.filter((q) => q !== wy && q.k !== 'wyrmbody'); s.thorns = []; note(s, (p.x >> 8) + 6, (p.y >> 8) - 14, 'The Ashen Wyrm sinks back into the ash.', 'hurt'); } }
	// thorns: they fall, and prick
	for (const a of s.thorns) {
		a.vy += a.g === undefined ? HART.THORN_G : a.g; a.t--;   // (a blight bolt flies straight)
		for (let i = 0; i < 2 && a.t > 0; i++) {
			a.x += a.vx >> 1; a.y += a.vy >> 1;
			if (!s.tiles.inb(fdiv(a.x, TS), fdiv(a.y, TS)) || boxHits(s.tiles, a.x - SUB, a.y - SUB, 2 * SUB, 2 * SUB)) { a.t = 0; break; }
			if (some(s, () => s.dead === 0 && a.x >= s.p.x && a.x < s.p.x + M.W && a.y >= s.p.y && a.y < s.p.y + M.H)) { hurt(s, a.dmg || HART.THORN_DMG, 'were killed by ' + (a.by || 'the Bramble Hart'), sign(a.vx) || 1); a.t = 0; }
		}
	}
	if (s.thorns.some((a) => a.t <= 0)) s.thorns = s.thorns.filter((a) => a.t > 0);
}
