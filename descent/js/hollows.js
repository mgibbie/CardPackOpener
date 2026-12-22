// descent/js/hollows.js — the Fungal Hollows' own mechanics (rules 16; the owner's pick 2026-12-21: "spores that put you to
// sleep, bounce mushrooms, creeping mould"). The bounce caps are a tile (tiles.js CAP; move.js springs the adventurer,
// things.js the things). Here: the puffballs' SPORES.
//
// A puffball (things.js 'puff') that breaks, from a blow, a throw or a blast, bursts into a cloud of spores. A cloud hangs
// for 3 seconds. Breathe it for 3/4 of a second and you fall asleep: knocked flat (stunPlayer) for 2.5 seconds. A creature
// in it sleeps as long (stunned). Out of the cloud, your drowsiness wears off twice as fast as it came.
// Whole numbers only, like the rest of the engine; the clouds are in the snapshot (only when there are any).
import { SUB } from '../../site/plat/fixed.js';
import { M, height } from './move.js';
import { KINDS, hooks as thingHooks } from './things.js';
import { stunPlayer } from './harm.js';
import { eachSeat } from './team.js';

export const HOLLOW_REV = 16;
/** The spores as a source, for the death's telling ("put to sleep by the spores, then ..."). */
export const SPORES = Object.freeze({ by: 'the spores', verb: 'put to sleep by the spores' });
export const SP = Object.freeze({ TICKS: 180, R: 26 * SUB, DROWSE: 45, SLEEP: 150, CREATURE_SLEEP: 150 });

/** A puffball bursts: a cloud where it was. */
export function burst(s, x, y, layer) {
	(s.spores = s.spores || []).push({ x, y, l: layer, t: SP.TICKS });
	s.fx.push({ k: 'spores', x, y, layer, t: 24 });
}
thingHooks.onPuff = (s, th) => { if (s.rev >= HOLLOW_REV) burst(s, th.x + ((KINDS[th.k].w * SUB) >> 1), th.y + ((KINDS[th.k].h * SUB) >> 1), th.layer); };

const inCloud = (c, x, y) => { const dx = x - c.x, dy = y - c.y; return dx * dx + dy * dy <= SP.R * SP.R; };

/** One tick of the clouds: they thin away; whoever breathes one grows drowsy, then sleeps. */
export function stepSpores(s) {
	if (!s.spores || !s.spores.length) return;
	for (const c of s.spores) c.t--;
	s.spores = s.spores.filter((c) => c.t > 0);
	eachSeat(s, () => {
		const p = s.p, cx = p.x + (M.W >> 1), cy = p.y + (height(p) >> 1);
		const breathing = p.hp > 0 && !p.swim && s.spores.some((c) => c.l === s.layer && inCloud(c, cx, cy));
		if (breathing) {
			p.drowse = (p.drowse || 0) + 1;
			if (p.drowse >= SP.DROWSE) { p.drowse = 0; stunPlayer(s, SP.SLEEP, 0, 0, SPORES); s.fx.push({ k: 'zzz', x: p.x, y: p.y, layer: s.layer, t: SP.SLEEP }); }
		} else if (p.drowse) { p.drowse = Math.max(0, p.drowse - 2); if (!p.drowse) delete p.drowse; }
	});
	for (const th of s.things) {
		if (th.gone || th.dead || !KINDS[th.k].creature || KINDS[th.k].boss || KINDS[th.k].fungus) continue;   // (the Hollows' own fungi breathe spores)
		const w = KINDS[th.k].w * SUB, h = KINDS[th.k].h * SUB;
		if (s.spores.some((c) => c.l === th.layer && inCloud(c, th.x + (w >> 1), th.y + (h >> 1)))) th.stun = Math.max(th.stun || 0, SP.CREATURE_SLEEP);
	}
	if (!s.spores.length) delete s.spores;
}

// ---------------------------------------------------------------- CREEPING MOULD (rules 17)
// A few patches of mould on the Hollows' floors when a level is entered, placed from the level's own seed (no template
// change: rules 16's levels are built as they were). A patch is the open tile you stand in, over rock.
//   * standing on it is sticky: you can go no faster than half a walk (jumping off it is as ever)
//   * every 4 seconds, each patch may creep (1 in 3) onto a floor tile beside it, up to 3 times as many as it began with
//   * fire burns it away (a burning tile on it or beside it, or a thing on fire over it), and so does a blast
// The patches are in the snapshot (only while there are any).
import { streams } from '../../site/plat/rng.js';
import { isSolid } from './tiles.js';
import { roll } from './trade.js';
import { fdiv } from '../../site/plat/fixed.js';
export const MOULD_REV = 17;
export const MO = Object.freeze({ SEEDS: 5, EVERY: 240, CREEP: 3, CAP: 3, SPEED: 115, BLAST: 3, AWAY: 6 });
const T16 = 16 * SUB;
const floor = (g, x, y) => !isSolid(g.get(x, y)) && isSolid(g.get(x, y + 1)) && !isSolid(g.get(x, y - 1));
const key = (x, y) => x + ',' + y;

/** The level's first patches (lv: the level being loaded). */
export function placeMould(s, lv, level) {
	const g = lv.front, rng = streams(s.seed)('mould:' + level);
	const taken = new Set((lv.things || []).filter((t) => !t.layer).map((t) => key(t.x, t.y)));
	const wet = new Set((lv.liquids || []).map((q) => key(q.x, q.y)));
	const spots = [];
	for (let y = 2; y < lv.h - 1; y++) for (let x = 2; x < lv.w - 2; x++) {
		if (!floor(g, x, y) || taken.has(key(x, y)) || wet.has(key(x, y))) continue;
		if (Math.abs(x - lv.entrance.x) + Math.abs(y - lv.entrance.y) < MO.AWAY || (x === lv.exit.x && y === lv.exit.y)) continue;
		spots.push({ x, y });
	}
	rng.shuffle(spots);
	const out = spots.slice(0, MO.SEEDS).map((p) => key(p.x, p.y));
	s.mould = out.length ? { at: out, max: out.length * MO.CAP } : null;
}
export const mouldAt = (s, x, y) => !!(s.mould && s.mould.at.includes(key(x, y)));
/** Is this adventurer standing on mould? */
export function onMould(s, p) {
	if (!s.mould || s.layer !== 0 || p.mode !== 'ground' && p.mode !== 'crawl') return false;
	const y = fdiv(p.y + height(p) - 1, T16), x0 = fdiv(p.x, T16), x1 = fdiv(p.x + M.W - 1, T16);
	for (let x = x0; x <= x1; x++) if (mouldAt(s, x, y)) return true;
	return false;
}
/** Sticky: no faster than half a walk while on it. */
export function stick(s) { const p = s.p; if (onMould(s, p) && Math.abs(p.vx) > MO.SPEED) p.vx = p.vx > 0 ? MO.SPEED : -MO.SPEED; }
/** One tick: burnt away by fire and blasts; and now and then it creeps. */
export function stepMould(s) {
	if (!s.mould) return;
	const M0 = s.mould, g = s.grids[0];
	const burnt = new Set();
	for (const f of s.fires || []) if (!f.l) for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) burnt.add(key(f.x + dx, f.y + dy));   // (a fire on it or beside it: a burning vine, a ladder, a platform)
	for (const th of s.things) if (!th.layer && th.fire > 0 && !th.gone) burnt.add(key(fdiv(th.x, T16), fdiv(th.y + ((KINDS[th.k] ? KINDS[th.k].h : 8) * SUB) - 1, T16)));
	const blasts = (s.fx || []).filter((e) => e.k === 'boom' && !e.layer && e.t >= 25).map((e) => ({ x: fdiv(e.x, T16), y: fdiv(e.y, T16) }));
	M0.at = M0.at.filter((k) => { const [x, y] = k.split(',').map(Number); return !burnt.has(k) && floor(g, x, y) && !blasts.some((b) => Math.abs(b.x - x) <= MO.BLAST && Math.abs(b.y - y) <= MO.BLAST); });
	if (s.t % MO.EVERY === 0 && M0.at.length < M0.max) {
		const now = [...M0.at];
		for (const k of now) {
			if (M0.at.length >= M0.max) break;
			if (roll(s, MO.CREEP) !== 0) continue;
			const [x, y] = k.split(',').map(Number), side = roll(s, 2) ? 1 : -1;
			for (const [nx, ny] of [[x + side, y], [x + side, y - 1], [x + side, y + 1]]) if (floor(g, nx, ny) && !mouldAt(s, nx, ny)) { M0.at.push(key(nx, ny)); break; }
		}
	}
	if (!M0.at.length) s.mould = null;
}
