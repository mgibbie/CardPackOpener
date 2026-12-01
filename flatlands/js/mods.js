// flatlands/js/mods.js — weapon modifiers. (Plans/FLATLANDS_PLAN.md section 4: "every crafted or found weapon rolls
// a modifier (for example Keen, Heavy, Swift or Broken). The Smith reforges it for coins to roll again.")
//
// A weapon's stack may carry a modifier: { k, n: 1, m: 'keen' }. (No `m`: a plain one.) It changes the weapon's
// numbers and nothing else:
//   dmg     percent of the weapon's damage          speed   percent of the time between its blows (less is faster)
//   crit    points added to the chance of a blow that counts double (every weapon has BASE_CRIT)
// A weapon made at a station rolls one from the creatures' stream (s.rng); one found in a chest of the world rolls
// it from the chest's own stream (loot.js), so it is the same whoever opens it. What is bought, dropped or given by
// a test is plain.
import { fdiv } from '../../site/plat/fixed.js';
import { Rng } from '../../site/plat/rng.js';

export const BASE_CRIT = 4;   // percent
export const MODS = Object.freeze({
	sharp: Object.freeze({ name: 'Sharp', dmg: 110, says: '+10% damage' }),
	keen: Object.freeze({ name: 'Keen', crit: 12, says: '+12% crit chance' }),
	swift: Object.freeze({ name: 'Swift', speed: 75, says: 'a quarter faster' }),
	heavy: Object.freeze({ name: 'Heavy', dmg: 122, speed: 125, says: '+22% damage, a quarter slower' }),
	broken: Object.freeze({ name: 'Broken', dmg: 80, says: '-20% damage' }),
});
// how often each is rolled, of 100 ('' = plain)
const ODDS = [['', 30], ['sharp', 20], ['keen', 15], ['swift', 15], ['heavy', 12], ['broken', 8]];
/** The modifier a number 0 .. 99 rolls: '' | a key of MODS. */
export function pickMod(n) { let at = 0; for (const [k, w] of ODDS) { at += w; if (n < at) return k; } return ''; }
/** A number 0 .. n-1 from the creatures' stream. */
export const roll = (s, n) => { const r = new Rng(s.rng), v = r.next(); s.rng = r.state; return fdiv(v % 65536 * n, 65536); };
export const rollMod = (s) => pickMod(roll(s, 100));

const of = (m) => MODS[m] || null;
/** A weapon's damage, its chance of a double blow (percent), and a time between blows, with modifier m. */
export const dmgOf = (it, m) => (of(m) && of(m).dmg ? fdiv(it.dmg * of(m).dmg, 100) : it.dmg);
export const critOf = (m) => BASE_CRIT + ((of(m) && of(m).crit) || 0);
export const cdOf = (ticks, m) => (of(m) && of(m).speed ? Math.max(4, fdiv(ticks * of(m).speed, 100)) : ticks);
/** A stack's name: "Keen Copperleaf sword". */
export const modName = (m, name) => (of(m) ? of(m).name + ' ' + name.charAt(0).toLowerCase() + name.slice(1) : name);
