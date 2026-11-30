// Descent: feel that is only on the page (plan section 9). Nothing here is in the engine or on a tape: a run, its
// replay and its hash are the same with it or without it.
//
// Hit-stop: when a blow lands (on you, or on a creature near you), the picture holds for 3 frames before the game
// goes on. The page holds its own clock; no tick is skipped or added.
import { SUB } from '../../site/plat/fixed.js';

export const FEEL = Object.freeze({
	HIT_STOP: 3,     // frames the picture holds when a blow lands
	NEAR: 240,       // px: a creature's hurt counts only this close to you (what is on the screen), on your layer
});

/** Watches for a blow between two ticks. mark(s) before the tick, landed(s) after it. */
export class Blows {
	constructor() { this.hp = new Map(); this.me = 0; this.level = -1; this.mount = 0; }
	mark(s) {
		this.me = s.p.hp; this.level = s.level; this.mount = s.p.mount || 0;
		this.hp.clear();
		for (const th of s.things) if (th.hp > 0) this.hp.set(th.id, th.hp);
	}
	landed(s) {
		if (s.level !== this.level) return false;                   // a new level: nothing carries over
		if (s.p.hp < this.me) return true;                          // you were hurt
		if (this.mount && !s.p.mount && s.phase === 'play') { const th = s.things.find((x) => x.id === this.mount); if (th && th.dead) return true; }   // your mount took it
		const near = FEEL.NEAR * SUB;
		for (const th of s.things) {
			const was = this.hp.get(th.id);
			if (was === undefined || th.hp >= was || th.layer !== s.layer) continue;
			if (Math.abs(th.x - s.p.x) < near && Math.abs(th.y - s.p.y) < near) return true;
		}
		return false;
	}
}
