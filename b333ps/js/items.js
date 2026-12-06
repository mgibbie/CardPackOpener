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
//   Nothing here says what anything does: growing is stage 13, selling stage 14, mixing stage 15.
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
export const strainOf = (id) => STRAINS.find((s) => s.id === id) || null;

const PLAIN = F({
	soil: F({ name: 'Bag of soil', kind: 'gear', stack: 5, says: 'Fills one pot.' }),
	pot: F({ name: 'Plant pot', kind: 'gear', stack: 4, says: 'Somewhere to grow one plant.' }),
	can: F({ name: 'Watering can', kind: 'gear', stack: 1, says: 'Waters the pots at home.' }),
	baggie: F({ name: 'Baggies', kind: 'pack', stack: 20, says: 'One holds one bag\'s worth.' }),
	jar: F({ name: 'Jars', kind: 'pack', stack: 5, says: 'One holds five bags\' worth.' }),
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
	const [kind, of, grade, more] = id.split(':'), K = Object.prototype.hasOwnProperty.call(OF, kind) ? OF[kind] : null, s = strainOf(of);
	if (!K || !s || more !== undefined) return null;
	const q = K.graded ? Number(grade) : 0;
	if (K.graded ? !(grade !== undefined && /^[0-3]$/.test(grade)) : grade !== undefined) return null;
	return F({ id, name: K.name(s, q), kind: K.kind, stack: K.stack, says: K.says, strain: s.id, quality: K.graded ? q : null });
}
