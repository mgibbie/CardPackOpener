// flatlands/js/weather.js — the weather. (Plans/FLATLANDS_PLAN.md section 6: "rain (more creatures, and fishing
// improves), wind (arrows drift; sky isles have stronger wind), and sandstorms in Saltdunes".)
//
// The day is cut into twelve spells of two hours, and the seed says what each is: rain, wind or clear. So the
// weather is the same for everyone in a world, needs nothing saved, and a spectator sees the same sky.
//   rain       on the surface more creatures come (creatures.js), and fish bite sooner (fish.js)
//   wind       arrows drift with it (not a staff's bolts); twice as much up in the sky
//   sandstorm  wind, where you stand in the Saltdunes: the drift is doubled there too, and the air is thick with sand
// Under the ground there is no weather. A hand-made world has clear skies.
import { SUB, fdiv, clamp } from '../../site/plat/fixed.js';
import { mix } from '../../site/plat/rng.js';
import { T } from './tiles.js';
import { layerAt } from './world.js';
import { DAY, V } from './vitals.js';

const TS = T * SUB;
export const WX = Object.freeze({ SPELLS: 12, RAIN: 18, WIND: 16, DRIFT: 9 });   // spells a day; percent of spells that are rain, wind; subpixels a tick an arrow's speed gains from the wind
const CLEAR = Object.freeze({ k: 'clear', dir: 0 });

/** What a spell of the world's time is: { k: 'clear' | 'rain' | 'wind', dir: -1 | 0 | 1 (the wind's way) }. */
export function spellAt(seed, spell) {
	const r = mix(seed, spell + 104729) % 100;
	return r < WX.RAIN ? { k: 'rain', dir: 0 } : r < WX.RAIN + WX.WIND ? { k: 'wind', dir: (mix(seed, spell + 15485863) & 1) ? 1 : -1 } : CLEAR;
}
export const spellOf = (s) => fdiv((s.t + s.skip + fdiv(DAY * V.START_HOUR, 24)) * WX.SPELLS, DAY);
/** The weather over the world now. */
export const weather = (s) => (s.world && s.world.surface ? spellAt(s.seed, spellOf(s)) : CLEAR);
/**
 * The weather at a place (subpixels): -> { k: 'clear' | 'rain' | 'wind' | 'sand', dir, drift: what an arrow there gains a tick }
 * Nothing under the ground.
 */
export function weatherAt(s, x, y) {
	const w = weather(s);
	if (w.k === 'clear') return { k: 'clear', dir: 0, drift: 0 };
	const tx = clamp(fdiv(x, TS), 0, s.w - 1), layer = layerAt(s.world, tx, fdiv(y, TS));
	if (layer !== 'surface' && layer !== 'sky') return { k: 'clear', dir: 0, drift: 0 };
	if (w.k === 'rain') return { k: 'rain', dir: 0, drift: 0 };
	const sand = layer === 'surface' && s.world.regionAt(tx) === 'saltdunes';
	return { k: sand ? 'sand' : 'wind', dir: w.dir, drift: w.dir * WX.DRIFT * (sand || layer === 'sky' ? 2 : 1) };
}
