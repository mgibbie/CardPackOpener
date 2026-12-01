// flatlands/js/raid.js — the Raider Warband. (Plans/FLATLANDS_PLAN.md section 6: "once you have 3 people, a horn
// sounds and waves come from one side of the map. Beating it pays loot and moves in a sixth person, the Mercenary.")
//
// s.raid = { st, wave, side, wait, day }     st: 0 not yet (or driven off: it comes again), 1 under way, 2 broken
// It begins on a morning (R.HOUR) when three people have homes and you are on the surface: a horn, and the first
// wave runs in from one side. When a wave is down the next comes after a breath; the last brings their captain.
// All down: the warband is broken, for good: its loot is at your feet, a milestone is reached, and the Mercenary
// will come looking for a home (npc.js). If you fall, or get far away from them, they go, and come another day.
// Not in a calm world (startRaid() still begins one there: a test's hand). Whole numbers only.
import { SUB, fdiv, clamp } from '../../site/plat/fixed.js';
import { T, isSolid } from './tiles.js';
import { M } from './move.js';
import { layerAt } from './world.js';
import { hour, note, DAY, V } from './vitals.js';
import { roll } from './mods.js';
import { near, turn } from './seats.js';

const TS = T * SUB;
export const R = Object.freeze({
	PEOPLE: 3, HOUR: 9,
	WAVES: Object.freeze([3, 4, 5]),      // raiders in each wave (the last has the captain too)
	FROM: 30, GAP: 180, FAR: 95,          // tiles off they appear; ticks between waves; tiles away at which they give up
	COINS: 250, LOOT: Object.freeze([['arrow_iron', 40], ['draught', 3]]),
});
export const newRaid = () => ({ raid: { st: 0, wave: 0, side: 1, wait: 0, day: -1 } });
const raiders = (s, MOBS) => s.mobs.filter((m) => MOBS[m.k].raid && m.hp > 0);
const dayOf = (s) => fdiv(s.t + s.skip + fdiv(DAY * V.START_HOUR, 24), DAY);
const say = (s, text, kind) => note(s, (s.p.x >> 8) + 6, (s.p.y >> 8) - 14, text, kind);

/** A floor for one of them, `off` tiles to the side of the body. */
function floorAt(s, tx) {
	const py = fdiv(s.p.y + M.H - 1, TS);
	for (const dy of [0, -1, 1, -2, 2, -3, 3, -4, 4, -6, 6, -8, 8, -10, 10]) { const ty = py + dy; if (ty > 2 && ty < s.h - 2 && s.tiles.get(tx, ty) === 0 && s.tiles.get(tx, ty - 1) === 0 && isSolid(s.tiles.get(tx, ty + 1))) return ty; }
	return -1;
}
function wave(s, about) {
	const r = s.raid, n = R.WAVES[r.wave], px = fdiv(s.p.x, TS), last = r.wave === R.WAVES.length - 1;
	let came = 0;
	for (let i = 0; i < n + (last ? 1 : 0); i++) {
		const tx = clamp(px + r.side * (R.FROM + i * 2), 3, s.w - 4), ty = floorAt(s, tx);
		if (ty < 0) continue;
		about.spawnMob(s, last && i === n ? 'raidcaptain' : 'raider', tx, ty); came++;
	}
	say(s, last ? 'The last of them, and their captain!' : 'Raiders, wave ' + (r.wave + 1) + ' of ' + R.WAVES.length + '!', 'hurt');
	return came;
}
/** Begins the raid now, from a side (1: the east, -1: the west). */
export function startRaid(s, about, side) {
	const r = s.raid;
	if (r.st !== 0) return false;
	r.st = 1; r.wave = 0; r.side = side || (roll(s, 2) ? 1 : -1); r.wait = 0; r.day = dayOf(s);
	say(s, 'A horn sounds to the ' + (r.side > 0 ? 'east' : 'west') + '.', 'hurt');
	wave(s, about);
	return true;
}
/** The raid's tick. about: { MOBS, spawnMob } (creatures.js). */
export function stepRaid(s, about) {
	const r = s.raid;
	if (r.st === 2) return;
	// (with several players: the one nearest the raiders; before they come, each in turn)
	{ const lead = s.mobs.find((m) => about.MOBS[m.k].raid && m.hp > 0); if (lead) near(s, lead.x, lead.y); else turn(s, 60); }
	if (r.st === 0) {
		if (s.calm || s.t % 60 || s.dead > 0 || !s.world || !s.world.surface || hour(s) !== R.HOUR || r.day === dayOf(s)) return;
		if (s.folk.filter((f) => f.hx >= 0).length < R.PEOPLE) return;
		if (layerAt(s.world, clamp(fdiv(s.p.x, TS), 0, s.w - 1), fdiv(s.p.y, TS)) !== 'surface') return;
		startRaid(s, about);
		return;
	}
	const left = raiders(s, about.MOBS), p = s.p;
	// you fell, or they are far behind: they go, and come another day
	if (s.dead > 0 || (left.length && left.every((m) => Math.abs(m.x - p.x) > R.FAR * TS))) {
		s.mobs = s.mobs.filter((m) => !about.MOBS[m.k].raid);
		r.st = 0; r.wave = 0; r.wait = 0;
		say(s, 'The raiders go. They will be back.', 'hurt');
		return;
	}
	if (left.length) return;
	if (r.wave < R.WAVES.length - 1) { if (++r.wait >= R.GAP) { r.wait = 0; r.wave++; wave(s, about); } return; }
	// the last wave is down
	r.st = 2;
	if (s.marks) s.marks.warband = s.marks.warband || s.t || 1;
	const px = fdiv(p.x, TS), py = fdiv(p.y + M.H - 1, TS);
	s.drops.push({ x: px, y: py, k: 'coin', n: R.COINS }, ...R.LOOT.map(([k, n]) => ({ x: px, y: py, k, n })));
	say(s, 'The warband is broken!', 'good');
}
