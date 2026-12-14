// pokespire/js/quality.js — G8: SPEED AND OPTIONS (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start
// building G8"). The graphics stages added motion everywhere. This is the switch over all of it, and the watch that
// keeps a slow device playable:
//   - three levels: 'full' (everything), 'light' (the same look with less in motion: fewer bits in the air, a scene
//     redrawn half as often, cards that hold still, no wipe, no lean) and 'still' (nothing moves: what "reduce
//     motion" does, for anyone, whatever the device says);
//   - the device's own "reduce motion" always wins: with it on, the level is 'still';
//   - a WATCH on the time between frames: on 'full', if a device cannot keep up for a while, the level drops to
//     'light' by itself, once, and says so. A level the player CHOSE is never changed for them.
// Kept on the device (pokespire_quality). Pure where it can be: levelOf and the watch take what they need.

export const LEVELS = Object.freeze(['full', 'light', 'still']);
export const LEVEL_NAME = Object.freeze({ full: 'Full', light: 'Lighter', still: 'Still' });
export const KEY = 'pokespire_quality';

/** What each level asks of the layers: particles (a share of the usual), sceneFps, cardsAlive, wipes, tilt, still. */
export const BUDGET = Object.freeze({
	full: Object.freeze({ particles: 1, sceneFps: 10, cardsAlive: true, wipes: true, tilt: true, still: false }),
	light: Object.freeze({ particles: 0.5, sceneFps: 5, cardsAlive: false, wipes: false, tilt: false, still: false }),
	still: Object.freeze({ particles: 0, sceneFps: 0, cardsAlive: false, wipes: false, tilt: false, still: true }),
});

/** The level in force: the one kept (or 'full'), unless the device asks for reduced motion, which is 'still'. */
export function levelOf(kept, reduce) {
	if (reduce) return 'still';
	return LEVELS.includes(kept) ? kept : 'full';
}
/** The level after this one, for a button that steps through them. */
export const nextLevel = (level) => LEVELS[(Math.max(0, LEVELS.indexOf(level)) + 1) % LEVELS.length];

/**
 * A watch on the time between frames. Feed it each gap in milliseconds; it answers true ONCE, when the device has
 * been slow for long enough: the smoothed gap over `limit` ms for `need` frames in a row. A stall (a gap over
 * `stall` ms: the tab was hidden, a breakpoint) is not slowness and is skipped.
 */
export function slowWatch({ limit = 26, need = 90, stall = 400 } = {}) {
	let ema = 0, run = 0, fired = false, n = 0;
	return {
		feed(gap) {
			if (fired || !(gap > 0) || gap > stall) return false;
			n++;
			ema = ema ? ema * 0.9 + gap * 0.1 : gap;
			run = ema > limit ? run + 1 : 0;
			if (run >= need) { fired = true; return true; }
			return false;
		},
		stats: () => ({ ema: Math.round(ema * 10) / 10, run, fired, frames: n }),
		reset() { ema = 0; run = 0; fired = false; n = 0; },
	};
}

/**
 * The page's switch. store: something with getItem / setItem (the device's storage); mq: the device's "reduce motion"
 * query, or null; apply: (level, budget) => void, called now and whenever the level changes.
 * -> { level(), budget(), chosen(), set(level), next(), slow(), still() }
 */
export function startQuality({ store = null, mq = null, apply = () => {} } = {}) {
	const read = () => { try { return store ? store.getItem(KEY) : null; } catch (e) { return null; } };
	let kept = read(), chosen = LEVELS.includes(kept), auto = false;
	const level = () => levelOf(kept, !!(mq && mq.matches));
	const push = () => apply(level(), BUDGET[level()]);
	if (mq && mq.addEventListener) mq.addEventListener('change', push);
	push();
	return {
		level, budget: () => BUDGET[level()], chosen: () => chosen, auto: () => auto,
		/** The player picks a level: kept on the device, and never changed for them afterwards. */
		set(l) { if (!LEVELS.includes(l)) return level(); kept = l; chosen = true; auto = false; try { if (store) store.setItem(KEY, l); } catch (e) { /* not kept */ } push(); return level(); },
		next() { return this.set(nextLevel(level())); },
		/** The device could not keep up: 'full' that nobody chose becomes 'light', for this visit only. True when it did. */
		slow() { if (chosen || level() !== 'full') return false; kept = 'light'; auto = true; push(); return true; },
		still: () => level() === 'still',
	};
}
