// descent/js/secret.js — the secret route. (Plans/DESCENT_PLAN.md section 8.) Nothing in the game explains it.
//
//   1  THE CRACKED IDOL lies behind a door on the Rootworks' third level. It can be carried, and it comes down the
//      exits with you like anything else in your hands.
//   2  RESTORE IT, by the branch you took:
//        the Drowned Cisterns   wash it: 2 seconds under water (in your hands as you swim, or dropped in a pool)
//        the Ember Forge        temper it: half a second in a flame vent's fire (set it down on the vent)
//      A restored idol gleams.
//   3  THE SEALED DOOR stands on the Vaults' last level. It opens only to the restored idol in your hands, and it
//      opens on THE HIDDEN ARCHIVE: one more level before the Gearmaw.
//
// The Archive's own rules: nothing of the upper cave lives there. Its WISPS drift at you through the rock itself,
// slowly, and can not be harmed: a touch costs a heart, and that wisp backs away for 3 seconds. Its treasure is worth
// double. Somewhere far from the way in lies THE SEAL OF THE ARCHIVE: 5,000 gold, your hearts made whole, and a ward:
// the next blow that would kill you leaves you with one heart instead.
//
// s.secret says how far the run has come: 0 nothing, 1 the idol has been in your hands, 2 it is restored,
// 3 the Archive is found, 4 its Seal is taken. Finding the Archive pays 15 stars (engine.js stars()).
import { SUB, fdiv } from '../../site/plat/fixed.js';
import { T, EMPTY, VENT, isSolid, isLedge } from './tiles.js';
import { M, height } from './move.js';
import { KINDS, addThing, thingById } from './things.js';
import { waterAt } from './liquid.js';
import { FG, ventPhase } from './forge.js';
import { eachSeat, sitWho } from './team.js';

const TS = T * SUB;
export const SE = Object.freeze({ REV: 5, IDOL_LEVEL: 3, WASH: 120, TEMPER: 30, SEAL_GOLD: 5000, SEAL_HP: 4 });

/** Puts the cracked idol behind one of a level's doors (not in a stall, when there is another). -> the thing */
export function placeIdol(s, lv) {
	const back = lv.back, floor = (x, y) => back.get(x, y) === EMPTY && (isSolid(back.get(x, y + 1)) || isLedge(back, x, y + 1));
	const doors = lv.doors.filter((d) => d.kind !== 'stall').concat(lv.doors.filter((d) => d.kind === 'stall'));
	for (const d of doors) for (const dx of [2, -2, 1, -1, 3, -3]) {
		let clear = true; for (let x = Math.min(d.x, d.x + dx); x <= Math.max(d.x, d.x + dx); x++) if (!floor(x, d.y)) clear = false;   // (walkable from the door)
		if (clear) return addThing(s, 'idol', (d.x + dx) * TS + (TS >> 1), (d.y + 1) * TS, 1);
	}
	const d = doors[0];
	return addThing(s, 'idol', d.x * TS + (TS >> 1), (d.y + 1) * TS, 1);
}

const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;

export function stepSecret(s) {
	if (s.rev < SE.REV) return;
	eachSeat(s, () => { const held = thingById(s, s.p.hold); if (held && held.k === 'idol' && s.secret < 1) s.secret = 1; });
	for (const th of s.things) {
		if (th.gone) continue;
		if (th.k === 'idol' && th.var === 0) {
			const K = KINDS.idol, tx = fdiv(th.x + ((K.w * SUB) >> 1), TS), ty = fdiv(th.y + ((K.h * SUB) >> 1), TS);
			let need = 0;
			if (waterAt(s, th.layer, tx, ty)) need = SE.WASH;
			else if (th.layer === 0 && s.lvl.machines.vents.some((v) => v.x === tx && ty < v.y && ty >= v.y - FG.FLAME && s.grids[0].get(v.x, v.y) === VENT && ventPhase(s, v) === 'on')) need = SE.TEMPER;
			if (!need) { th.val = 0; continue; }
			if (++th.val >= need) {
				th.var = 1; th.val = 0; s.secret = Math.max(s.secret, 2);
				s.fx.push({ k: 'stomp', x: th.x + ((K.w * SUB) >> 1), y: th.y, layer: th.layer, t: 10 });
			}
		} else if (th.k === 'relic' && s.phase === 'play' && sitWho(s, () => th.layer === s.layer && overlap(s.p.x, s.p.y, M.W, height(s.p), th.x, th.y, KINDS.relic.w * SUB, KINDS.relic.h * SUB))) {
			const p = s.p;
			th.gone = 1; s.secret = 4;
			p.gold += SE.SEAL_GOLD; p.hp = Math.max(p.hp, SE.SEAL_HP); p.ward = 1; p.poison = 0; p.poisonT = 0;
			s.fx.push({ k: 'stomp', x: th.x, y: th.y, layer: th.layer, t: 10 });
		}
	}
}

/** Is the adventurer holding the restored idol? (What the sealed door asks.) */
export const hasRestoredIdol = (s) => { const th = thingById(s, s.p.hold); return !!th && th.k === 'idol' && th.var === 1; };
