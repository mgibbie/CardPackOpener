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
export const SP = Object.freeze({ TICKS: 180, R: 26 * SUB, DROWSE: 45, SLEEP: 150, CREATURE_SLEEP: 150 });

/** A puffball bursts: a cloud where it was. */
export function burst(s, x, y, layer) {
	(s.spores = s.spores || []).push({ x, y, l: layer, t: SP.TICKS });
	s.fx.push({ k: 'spores', x, y, layer, t: 24 });
}
thingHooks.onPuff = (s, th) => { if (s.rev >= HOLLOW_REV) burst(s, th.x + ((KINDS.puff.w * SUB) >> 1), th.y + ((KINDS.puff.h * SUB) >> 1), th.layer); };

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
			if (p.drowse >= SP.DROWSE) { p.drowse = 0; stunPlayer(s, SP.SLEEP, 0, 0, 'the spores'); s.fx.push({ k: 'zzz', x: p.x, y: p.y, layer: s.layer, t: SP.SLEEP }); }
		} else if (p.drowse) { p.drowse = Math.max(0, p.drowse - 2); if (!p.drowse) delete p.drowse; }
	});
	for (const th of s.things) {
		if (th.gone || th.dead || !KINDS[th.k].creature || KINDS[th.k].boss) continue;
		const w = KINDS[th.k].w * SUB, h = KINDS[th.k].h * SUB;
		if (s.spores.some((c) => c.l === th.layer && inCloud(c, th.x + (w >> 1), th.y + (h >> 1)))) th.stun = Math.max(th.stun || 0, SP.CREATURE_SLEEP);
	}
	if (!s.spores.length) delete s.spores;
}
