// b333ps/js/items.js — what Beeps can carry. (Plans/B333PS_HUSTLE_PLAN.md sections 3 to 5; owner, 2026-12-06: "Build",
// and of the strains "include all the classic names as well the real ones".) No DOM, no three.js: only what things are.
//
//   STRAINS [{ id, name, classic (a real strain's name) | local (one of ours, a Rhode Island joke), base ($ a unit), step (the rank step it opens at) }]
//   QUALITY ['Poor', 'OK', 'Good', 'Top']
//   itemOf(id) -> { id, name, kind, stack, says } | null       an id is a plain word, or a kind with what it is of:
//       soil · pot · can · baggie · jar                        gear and packaging
//       seed:<strain>                                          a seed of that strain
//       bud:<strain>:<quality 0..3>                            loose buds, as harvested (one is one bag's worth)
//       bag:<strain>:<quality>     jar:<strain>:<quality>      packed for sale (a jar is five)
//       bag:<strain>:<quality>:<effects>                       a MIXED bag (mix.js): its effects, as their letters in order ("ag"), four at most
//       syrup · hotsauce · clamcake · lemonade · honey · johnny      things from a kitchen, to mix into a bag (mix.js says what each does)
//   EFFECTS [{ id (a letter), name, worth (how much more a mixed bag with it sells for, as a share of its price) }]      effectOf(id)
//       Twelve of ours. (Owner, of the game this side of things is after: none of its names. None of these is one.)
//   Nothing here says what anything does: growing is grow.js, selling deals.js, mixing mix.js.
const F = Object.freeze;
const strain = (id, name, base, step, local = false) => F({ id, name, base, step, local, classic: !local });
export const STRAINS = F([
	// ours: Rhode Island's own
	strain('bucket', 'Bucket Haze', 30, 0, true), strain('blackstone', 'Blackstone Kush', 34, 1, true), strain('quahog', 'Quahog Purple', 40, 4, true),
	strain('coffeemilk', 'Coffee Milk', 44, 7, true), strain('gansett', 'Gansett Gold', 52, 10, true), strain('hopest', 'Hope Street Diesel', 60, 14, true),
	// the classics, by the names they go by
	strain('ogkush', 'OG Kush', 30, 0), strain('sourdiesel', 'Sour Diesel', 35, 2), strain('greencrack', 'Green Crack', 40, 3), strain('gdp', 'Granddaddy Purple', 45, 5),
	strain('bluedream', 'Blue Dream', 42, 6), strain('northern', 'Northern Lights', 46, 8), strain('whitewidow', 'White Widow', 48, 9), strain('purplehaze', 'Purple Haze', 50, 11),
	strain('pineapple', 'Pineapple Express', 54, 12), strain('jackherer', 'Jack Herer', 56, 13), strain('ak47', 'AK-47', 58, 15), strain('acapulco', 'Acapulco Gold', 62, 16),
	strain('maui', 'Maui Wowie', 64, 18), strain('gsc', 'GSC', 68, 20), strain('gg4', 'GG4', 72, 22),
]);
export const QUALITY = F(['Poor', 'OK', 'Good', 'Top']);
const effect = (id, name, worth) => F({ id, name, worth });
export const EFFECTS = F([
	effect('a', 'Mellow', 0.10), effect('b', 'Giggly', 0.14), effect('c', 'Locked In', 0.22), effect('d', 'Hungry', 0.08), effect('e', 'Sleepy', 0.12), effect('f', 'Chatty', 0.16),
	effect('g', 'Zooted', 0.30), effect('h', 'Wired', 0.18), effect('i', 'Cozy', 0.12), effect('j', 'Zesty', 0.14), effect('k', 'Dreamy', 0.26), effect('l', 'Bold', 0.20),
]);
export const effectOf = (id) => EFFECTS.find((e) => e.id === id) || null;
/** A mixed bag's effects, as written in its id: letters there are, each once, in order, four at most. */
const FX = (s) => typeof s === 'string' && s.length >= 1 && s.length <= 4 && [...s].every((c, i) => effectOf(c) && (!i || s[i - 1] < c));
export const strainOf = (id) => STRAINS.find((s) => s.id === id) || null;

const PLAIN = F({
	soil: F({ name: 'Bag of soil', kind: 'gear', stack: 5, says: 'Fills one pot.' }),
	pot: F({ name: 'Plant pot', kind: 'gear', stack: 4, says: 'Somewhere to grow one plant.' }),
	can: F({ name: 'Watering can', kind: 'gear', stack: 1, says: 'Waters the pots at home.' }),
	baggie: F({ name: 'Baggies', kind: 'pack', stack: 20, says: 'One holds one bag\'s worth.' }),
	jar: F({ name: 'Jars', kind: 'pack', stack: 5, says: 'One holds five bags\' worth.' }),
	syrup: F({ name: 'Coffee syrup', kind: 'mixer', stack: 10, says: 'Mix it into a bag at home.' }),
	hotsauce: F({ name: 'Hot sauce', kind: 'mixer', stack: 10, says: 'Mix it into a bag at home.' }),
	clamcake: F({ name: 'Clam cake', kind: 'mixer', stack: 10, says: 'Mix it into a bag at home.' }),
	lemonade: F({ name: 'Frozen lemonade', kind: 'mixer', stack: 10, says: 'Mix it into a bag at home.' }),
	honey: F({ name: 'Honey', kind: 'mixer', stack: 10, says: 'Mix it into a bag at home.' }),
	johnny: F({ name: 'Johnnycake', kind: 'mixer', stack: 10, says: 'Mix it into a bag at home.' }),
});
const OF = F({
	seed: F({ kind: 'seed', stack: 10, name: (s) => s.name + ' seed', says: 'Plant it in a pot of soil.' }),
	bud: F({ kind: 'bud', stack: 20, graded: true, name: (s, q) => s.name + ' buds (' + QUALITY[q] + ')', says: 'Loose, as harvested. Pack it to sell it.' }),
	bag: F({ kind: 'product', stack: 20, graded: true, name: (s, q) => s.name + ', a bag (' + QUALITY[q] + ')', says: 'Ready to sell.' }),
	jar: F({ kind: 'product', stack: 5, graded: true, name: (s, q) => s.name + ', a jar (' + QUALITY[q] + ')', says: 'Five bags\' worth, ready to sell.' }),
});

export function itemOf(id) {
	if (typeof id !== 'string' || id.length > 40) return null;
	if (Object.prototype.hasOwnProperty.call(PLAIN, id)) return F({ id, ...PLAIN[id] });
	const [kind, of, grade, mixed, more] = id.split(':'), K = Object.prototype.hasOwnProperty.call(OF, kind) ? OF[kind] : null, s = strainOf(of);
	if (!K || !s || more !== undefined) return null;
	const q = K.graded ? Number(grade) : 0;
	if (K.graded ? !(grade !== undefined && /^[0-3]$/.test(grade)) : grade !== undefined) return null;
	if (mixed !== undefined && !(kind === 'bag' && FX(mixed))) return null;
	return F({ id, name: K.name(s, q) + (mixed ? ' · ' + [...mixed].map((c) => effectOf(c).name).join(', ') : ''), kind: K.kind, stack: K.stack, says: mixed ? 'Mixed, and ready to sell.' : K.says, strain: s.id, quality: K.graded ? q : null, ...(kind === 'bag' ? { fx: mixed || '' } : {}) });
}
