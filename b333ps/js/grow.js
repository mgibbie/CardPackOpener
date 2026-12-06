// b333ps/js/grow.js — growing, at home. (Plans/B333PS_HUSTLE_PLAN.md section 4: "soil in a pot, a seed in the soil,
// water. It grows on the day's own clock... It wants water twice; a dry plant loses quality, not life.") No DOM, no
// three.js: the rules. growroom.js is their screen, city.js ticks them, and a save keeps them (day.js).
//
//   A GROW: { pots (how many are set up, 0..GROW.POTS), beds: [BED | null] (one a pot; null: an empty pot) }
//   A BED:  { strain ('' until a seed is in), g (ticks grown), wet (ticks of water left in the soil), dry (ticks spent dry) }
//   freshGrow() -> a GROW (two pots, both empty)        readGrow(j) -> a GROW, cleaned (a save's, or one carried)
//   tick(grow, n = 1)            n ticks of the day's clock pass: what is watered grows, what is dry waits and suffers
//   night(grow)                  a night passes (he sleeps): what was watered grows on by GROW.NIGHT of the whole
//   look(bed) -> { stage: 'empty' | 'soil' | 'growing' | 'ripe', pct (0..100), thirsty, quality (0..3, what it would give now), strain }
//   act(grow, hold, slots, what, i, arg) -> { ok, why, hold, said }     one thing done at the pots, with what he carries:
//       'setup' (a pot from the backpack becomes one more pot here) · 'fill' i (a bag of soil into pot i) ·
//       'plant' i arg (a seed of strain arg into pot i's soil) · 'water' i (needs a watering can; it is not used up) ·
//       'harvest' i (a ripe plant: its buds into the backpack, and the pot is empty again) · 'pull' i (throw it out)
//   pack(hold, slots, budId, into: 'baggie' | 'jar') -> { ok, why, hold, said }     one baggie takes one bud; one jar takes five
// A grow is changed in place by tick / night / act (it is the live thing, as the car is); a hold never is (inventory.js).
// Every number here is a first guess: nobody has played with any of it.
import { strainOf, itemOf, QUALITY } from './items.js';
import { count, add, take, room } from './inventory.js';

export const GROW = Object.freeze({
	POTS: 8, START: 2,
	RIPE: 8 * 60 * 60,           // ticks of the day's clock from seed to ripe: eight minutes of play
	WATER: 3.2 * 60 * 60,        // ticks one watering lasts (so a plant wants water three times at most, twice if he is prompt)
	DRY: 2 * 60 * 60,            // each this many ticks spent dry costs a step of quality
	NIGHT: 0.3,                  // the share of its growing a watered plant does overnight
	YIELD: 4,                    // bags' worth of buds from one plant
	BEST: 2,                     // the quality a plant never left dry comes to ('Good': 'Top' wants gear there is not yet)
	JAR: 5,
});

const bedOf = (b) => {
	if (!b || typeof b !== 'object') return null;
	const strain = typeof b.strain === 'string' && strainOf(b.strain) ? b.strain : '', num = (v, max) => (Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);
	return { strain, g: strain ? num(b.g, GROW.RIPE) : 0, wet: num(b.wet, GROW.WATER), dry: strain ? num(b.dry, GROW.DRY * 4) : 0 };
};
export const freshGrow = () => ({ pots: GROW.START, beds: Array.from({ length: GROW.START }, () => null) });
export function readGrow(j) {
	if (!j || typeof j !== 'object' || Array.isArray(j)) return freshGrow();
	const pots = Number.isInteger(j.pots) ? Math.max(0, Math.min(GROW.POTS, j.pots)) : GROW.START, beds = Array.isArray(j.beds) ? j.beds : [];
	return { pots, beds: Array.from({ length: pots }, (q, i) => bedOf(beds[i])) };
}
export function tick(grow, n = 1) {
	for (const b of grow.beds) {
		if (!b) continue;
		if (!b.strain) continue;                                    // (soil alone keeps its water: nothing drinks it)
		if (b.g >= GROW.RIPE) continue;                             // (ripe: it waits to be cut, and asks for nothing)
		const grows = Math.min(n, b.wet, GROW.RIPE - b.g);
		b.g += grows; b.wet -= grows;
		if (b.g < GROW.RIPE) b.dry = Math.min(GROW.DRY * 4, b.dry + (n - grows));
	}
	return grow;
}
export function night(grow) { for (const b of grow.beds) if (b && b.strain && b.wet > 0 && b.g < GROW.RIPE) { const n = Math.min(Math.round(GROW.RIPE * GROW.NIGHT), b.wet, GROW.RIPE - b.g); b.g += n; b.wet -= n; } return grow; }

export function look(bed) {
	if (!bed) return { stage: 'empty', pct: 0, thirsty: false, quality: 0, strain: '' };
	if (!bed.strain) return { stage: 'soil', pct: 0, thirsty: false, quality: 0, strain: '' };
	const ripe = bed.g >= GROW.RIPE;
	return { stage: ripe ? 'ripe' : 'growing', pct: Math.floor(100 * bed.g / GROW.RIPE), thirsty: !ripe && bed.wet <= 0, quality: Math.max(0, GROW.BEST - Math.floor(bed.dry / GROW.DRY)), strain: bed.strain };
}

const no = (hold, why) => ({ ok: false, why, hold, said: '' }), yes = (hold, said) => ({ ok: true, why: '', hold, said });
export function act(grow, hold, slots, what, i, arg) {
	if (what === 'setup') {
		if (grow.pots >= GROW.POTS) return no(hold, 'There is no room for another pot');
		if (!count(hold, 'pot')) return no(hold, 'You have no pot to set up');
		grow.pots++; grow.beds.push(null);
		return yes(take(hold, 'pot', 1).hold, 'A pot set up: ' + grow.pots + ' of ' + GROW.POTS);
	}
	if (!Number.isInteger(i) || i < 0 || i >= grow.pots) return no(hold, 'No such pot');
	const bed = grow.beds[i];
	if (what === 'fill') {
		if (bed) return no(hold, 'It has soil in it');
		if (!count(hold, 'soil')) return no(hold, 'You have no soil');
		grow.beds[i] = { strain: '', g: 0, wet: 0, dry: 0 };
		return yes(take(hold, 'soil', 1).hold, 'Soil in the pot');
	}
	if (what === 'plant') {
		const s = strainOf(arg);
		if (!bed) return no(hold, 'It wants soil first');
		if (bed.strain) return no(hold, 'Something is growing in it');
		if (!s || !count(hold, 'seed:' + s.id)) return no(hold, 'You have no such seed');
		bed.strain = s.id; bed.g = 0; bed.dry = 0;
		return yes(take(hold, 'seed:' + s.id, 1).hold, 'Planted: ' + s.name);
	}
	if (what === 'water') {
		if (!bed) return no(hold, 'It wants soil first');
		if (!count(hold, 'can')) return no(hold, 'You have no watering can');
		if (bed.wet >= GROW.WATER) return no(hold, 'It is wet enough');
		bed.wet = GROW.WATER;
		return yes(hold, 'Watered');
	}
	if (what === 'harvest') {
		const v = look(bed);
		if (v.stage !== 'ripe') return no(hold, 'It is not ripe');
		const id = 'bud:' + bed.strain + ':' + v.quality;
		if (room(hold, slots, id) < GROW.YIELD) return no(hold, 'No room for the buds');
		grow.beds[i] = null;
		return yes(add(hold, slots, id, GROW.YIELD).hold, 'Harvested: ' + GROW.YIELD + ' of ' + strainOf(v.strain).name + ' (' + QUALITY[v.quality] + ')');
	}
	if (what === 'pull') {
		if (!bed) return no(hold, 'It is empty');
		grow.beds[i] = null;
		return yes(hold, 'Thrown out');
	}
	return no(hold, 'No such thing to do');
}

export function pack(hold, slots, budId, into) {
	const bud = itemOf(budId);
	if (!bud || bud.kind !== 'bud' || (into !== 'baggie' && into !== 'jar')) return no(hold, 'That cannot be packed');
	const need = into === 'jar' ? GROW.JAR : 1, out = (into === 'jar' ? 'jar:' : 'bag:') + bud.strain + ':' + bud.quality;
	if (count(hold, budId) < need) return no(hold, into === 'jar' ? 'A jar takes ' + GROW.JAR : 'You have none of it');
	if (!count(hold, into)) return no(hold, into === 'jar' ? 'You have no jars' : 'You have no baggies');
	// (taken out first: what is packed may go in the room that leaves)
	const less = take(take(hold, budId, need).hold, into, 1).hold, put = add(less, slots, out, 1);
	if (put.left) return no(hold, 'No room for it');
	return yes(put.hold, 'Packed: ' + itemOf(out).name);
}
