// b333ps/js/mix.js — mixing: kitchen things stirred into a bag, one at a time. (Plans/B333PS_HUSTLE_PLAN.md section 5,
// stage 15: "Add kitchen ingredients one at a time... Each adds an effect; some turn one effect into another, so order
// matters. Our own table... pinned by a test.") No DOM, no three.js: the rules. The effects are items.js EFFECTS; the
// table below, the names and the numbers are ours (nothing here is another game's recipe).
//
//   MIXERS [{ id (an item, items.js), adds (an effect), turns { effect: effect } }]      what each thing does
//   baseOf(strain id) -> the effect a strain has in it before anything is mixed in
//   effectsOf(bag id) -> [effect ids]      a mixed bag's effects; an unmixed bag's one (its strain's own)
//   mixOne(bag id, mixer id) -> the bag it becomes | null (not a bag, not a mixer, or it would change nothing)
//       first every effect in the bag that the mixer turns is turned; then the mixer's own is added, if it is not
//       there and there is room (MIX.MOST effects in a bag). So hot sauce then syrup is not syrup then hot sauce.
//   mixIn(hold, slots, bag id, mixer id, n = all he can) -> { ok, why, hold, said, made }     n bags and n of the mixer go
//   worthOf(bag id, likes = []) -> how much more a MIXED bag sells for, as a share of its price (0 for an unmixed
//       one: a strain's own effect is only paid for once it has been brought out by mixing); an effect the buyer
//       likes counts MIX.LIKED times
//   sayFx(ids) -> "Giggly, Wired"
// Every number here is a first guess: nobody has played with any of it.
import { STRAINS, itemOf, EFFECTS, effectOf } from './items.js';
import { count, take, add } from './inventory.js';

const F = Object.freeze;
export const MIX = F({ MOST: 4, LIKED: 2 });
const fx = (name) => EFFECTS.find((e) => e.name === name).id;
const mixer = (id, adds, turns) => F({ id, adds: fx(adds), turns: F(Object.fromEntries(Object.entries(turns).map(([a, b]) => [fx(a), fx(b)]))) });
export const MIXERS = F([
	mixer('syrup', 'Wired', { Sleepy: 'Locked In', Mellow: 'Chatty', Cozy: 'Dreamy' }),
	mixer('hotsauce', 'Bold', { Hungry: 'Zooted', Zesty: 'Giggly', Mellow: 'Wired' }),
	mixer('clamcake', 'Hungry', { Bold: 'Cozy', Wired: 'Sleepy', Giggly: 'Chatty' }),
	mixer('lemonade', 'Zesty', { Chatty: 'Giggly', Hungry: 'Mellow', Sleepy: 'Dreamy' }),
	mixer('honey', 'Mellow', { Wired: 'Locked In', Bold: 'Dreamy', Zesty: 'Cozy' }),
	mixer('johnny', 'Cozy', { Hungry: 'Sleepy', Chatty: 'Mellow', 'Locked In': 'Zooted' }),
]);
export const mixerOf = (id) => MIXERS.find((m) => m.id === id) || null;

export const baseOf = (strain) => { const i = STRAINS.findIndex((s) => s.id === strain); return i < 0 ? '' : EFFECTS[(i * 5 + 1) % EFFECTS.length].id; };
const bagOf = (id) => { const it = itemOf(id); return it && it.kind === 'product' && typeof id === 'string' && id.startsWith('bag:') ? it : null; };
export const effectsOf = (id) => { const it = bagOf(id); return !it ? [] : it.fx ? [...it.fx] : [baseOf(it.strain)]; };
export const sayFx = (ids) => ids.map((e) => (effectOf(e) || { name: '?' }).name).join(', ');

export function mixOne(id, mixerId) {
	const it = bagOf(id), m = mixerOf(mixerId);
	if (!it || !m) return null;
	const was = effectsOf(id), out = [];
	for (const e of was) { const t = m.turns[e] || e; if (!out.includes(t)) out.push(t); }
	if (!out.includes(m.adds) && out.length < MIX.MOST) out.push(m.adds);
	out.sort();
	if (it.fx && out.join('') === it.fx) return null;   // (a full bag with nothing in it this turns: wasted)
	return 'bag:' + it.strain + ':' + it.quality + ':' + out.join('');
}

export function worthOf(id, likes = []) {
	const it = bagOf(id);
	if (!it || !it.fx) return 0;
	let w = 0; for (const e of it.fx) w += effectOf(e).worth * (likes.includes(e) ? MIX.LIKED : 1);
	return Math.round(w * 100) / 100;
}

export function mixIn(hold, slots, id, mixerId, n = Infinity) {
	const no = (why) => ({ ok: false, why, hold, said: '', made: 0 }), m = mixerOf(mixerId);
	if (!bagOf(id) || !m) return no('That cannot be mixed');
	const to = mixOne(id, mixerId);
	if (!to) return no('That would change nothing');
	const k = Math.min(Number.isFinite(n) ? Math.max(0, Math.floor(n)) : Infinity, count(hold, id), count(hold, mixerId));
	if (!count(hold, id)) return no('You have none of it');
	if (!count(hold, mixerId)) return no('You have no ' + itemOf(mixerId).name.toLowerCase());
	if (k < 1) return no('Nothing to mix');
	// (taken out first: what is mixed may go in the room that leaves)
	const less = take(take(hold, id, k).hold, mixerId, k).hold, put = add(less, slots, to, k);
	if (put.left) return no('No room for it');
	return { ok: true, why: '', hold: put.hold, said: 'Mixed ' + k + ': ' + sayFx(effectsOf(to)), made: k };
}
