// b333ps/js/shops.js — the people Beeps buys from, and what they say. (Plans/B333PS_HUSTLE_PLAN.md stage 12: "the
// hardware clerk and the supplier".) No DOM, no three.js: where they stand, and their trees (talk.js). The shop's
// name and both people are made up.
//
//   planShops(plan, P, taken?) -> [{ id, who, title, says (on the map), b (its building), door { x, z }, yaw, sex, look }]
//       'hardware'  Gus, at a shop near home that is nobody's restaurant: soil, pots, a watering can, baggies, jars
//       'seeds'     Ray-Ray, on the steps of a triple-decker a few streets off: a seed of every strain Beeps's rank has opened
//       'studio'    Sokin, at The Booth: a session in the studio (booth.js) for SHOP.SESSION dollars
//   planStores(plan, P, taken, region, near [{ x, z }] (the doors of the shops already there)) -> more of the same shape, with { kind, stock [shelf ids] }: the shops spread over
//       each map (owner, 2026-12-07: "a bunch of shops spread out over the map"). Five a map: two variety stores
//       (things to mix in, bags and jars), a garden supply (growing gear), a hardware store (all of those) and someone
//       on a triple-decker's steps with seeds. Each is as far from the others, and from the first three, as the map
//       allows. Every name and every person is made up. The phone's Shop (store.js) sells the same at the same price.
//   STOCK { grow, pack, mix: [item ids] }        the shelves, by what is on them
//   treeFor(shop) -> a tree (talk.js), written against this ctx:
//       ctx { wallet() -> dollars he can spend, spend(n) -> paid?, step (his rank's step), room(id) -> how many more would fit, give(id, n) -> how many were taken }
//   SHOP.PRICE { id: dollars }      seedPrice(strain) -> dollars
// Every price is a first guess: nobody has played with any of it.
import { doorOf } from './orders.js';
import { STRAINS, itemOf } from './items.js';
import { rankName } from './garage.js';
import { rng } from './rig.js';

const F = Object.freeze;
export const SHOP = F({
	PRICE: F({ soil: 6, pot: 15, can: 12, baggie: 0.5, jar: 3, syrup: 4, hotsauce: 3, clamcake: 5, lemonade: 4, honey: 6, johnny: 3 }),   // (the last six: things to mix in, mix.js)
	LOT: F({ baggie: 10, jar: 5 }),          // (these are sold by the handful)
	SESSION: 40,                             // an hour in the studio (booth.js)
	SEED: 0.4,                               // a seed costs this share of what a bag of it sells for
	NEAR: F([90, 420]),                      // how far from home the two of them are
});
export const seedPrice = (s) => Math.round(s.base * SHOP.SEED);
export const STOCK = F({ grow: F(['soil', 'pot', 'can']), pack: F(['baggie', 'jar']), mix: F(['syrup', 'hotsauce', 'clamcake', 'lemonade', 'honey', 'johnny']) });
const money = (n) => '$' + (Number.isInteger(n) ? String(n) : n.toFixed(2));

export function planShops(plan, P, taken = []) {
	const B = plan.buildings, home = P.home.door, used = new Set([P.home.b, ...P.restaurants.map((q) => q.b), ...taken]), far = (b) => Math.hypot(doorOf(b).x - home.x, doorOf(b).z - home.z);
	const pick = (kind) => { let best = -1; B.forEach((b, i) => { if (b.kind !== kind || b.name || !b.street || used.has(i)) return; const d = far(b); if (d < SHOP.NEAR[0] || d > SHOP.NEAR[1]) return; if (best < 0 || d < far(B[best])) best = i; }); if (best >= 0) used.add(best); return best; };
	const out = [], put = (id, who, title, says, kind, sex, look) => { const b = pick(kind); if (b < 0) return; const d = doorOf(B[b]); out.push(F({ id, who, title, says, b, door: F({ x: d.x, z: d.z }), yaw: B[b].yaw, sex, look: F(look) })); };
	put('hardware', 'Gus', 'Bucket Hardware', 'Soil, pots, bags and jars', 'shop', 'm', { skin: '#e8bd96', hair: '#b9b3a2', style: 'cap', top: '#c2452d', legs: '#3b4a63', tall: 0.97, wide: 1.14, glasses: true });
	put('seeds', 'Ray-Ray', 'Ray-Ray', 'Seeds', 'decker', 'm', { skin: '#a9744c', hair: '#17171a', style: 'buzz', top: '#2f3640', legs: '#2a2f38', tall: 1.03, wide: 0.95, glasses: false });
	// (owner, 2026-12-08: the engineer at the studio is Sokin, not Dez. Made from the owner's pictures of him: long curls
	// of auburn hair parted in the middle, brown eyes, a white long-sleeved top with a line of small dark lettering on
	// its chest, blue jeans. The pictures are not kept here)
	put('studio', 'Sokin', 'The Booth', 'Record a song', 'shop', 'm', { skin: '#e3b596', hair: '#8a4f2c', style: 'curls', eyes: '#5a3d28', brows: '#6b4a30', top: '#eef0f3', word: '#4a3038', legs: '#3f5f8f', shoes: '#e9e6df', tall: 1.03, wide: 0.98, glasses: false });
	return out;
}

// ---- the shops spread over each map
const KIND = F({
	variety: F({ stock: F(['mix', 'pack']), says: 'Snacks, bags and jars', on: 'shop', hi: (s) => s.title + '. Coffee milk is in the cooler, lottery is at the counter. What do you need?' }),
	garden: F({ stock: F(['grow']), says: 'Soil, pots, a watering can', on: 'shop', hi: (s) => s.title + '. Tomatoes or peppers this year?' }),
	hardware: F({ stock: F(['grow', 'pack', 'mix']), says: 'Soil, pots, bags, jars, snacks', on: 'shop', hi: (s) => s.title + '. Aisle two if it is a thing, aisle three if it is a different thing.' }),
	seeds: F({ stock: F(['seeds']), says: 'Seeds', on: 'decker', hi: () => 'You are the delivery kid. Ray-Ray said you were all right. One seed, one plant, and you did not get it here.' }),
});
const STORES = F({
	pawtucket: [['variety', 'Marisol', 'Slater Variety', 'f'], ['garden', 'Walt', 'Darlington Garden Supply', 'm'], ['hardware', 'Deb', 'Fairlawn Hardware', 'f'], ['variety', 'Tino', 'Pleasant View Variety', 'm'], ['seeds', 'Lil Manny', 'Lil Manny', 'm']],
	providence: [['variety', 'Gina', 'Atwells Variety', 'f'], ['garden', 'Pat', 'Smith Hill Garden Supply', 'm'], ['hardware', 'Ozzie', 'Broad Street Hardware', 'm'], ['variety', 'Rui', 'Fox Point Variety', 'm'], ['seeds', 'Big Steve', 'Big Steve', 'm']],
	eastprov: [['variety', 'Lucia', 'Riverside Variety', 'f'], ['garden', 'Hal', 'Rumford Garden Supply', 'm'], ['hardware', 'Bev', 'Six Corners Hardware', 'f'], ['variety', 'Manny', 'Kent Heights Variety', 'm'], ['seeds', 'Tall Paul', 'Tall Paul', 'm']],
});
const SKIN = ['#f4d3b3', '#e8bd96', '#d2a074', '#a9744c', '#7d5638'], HAIR = ['#2a1d14', '#4a3526', '#17171a', '#7a5a35', '#b9b3a2'], TOPS = ['#3d8f8a', '#c2452d', '#8a5ac9', '#e8e4da', '#2f3640', '#4a8fc9', '#5c7a3a'];
export function planStores(plan, P, taken = [], region = 'pawtucket', near = []) {
	const list = STORES[region] || [], B = plan.buildings, used = new Set([P.home.b, ...P.restaurants.map((q) => q.b), ...taken]), r = rng(8800 + region.length * 97 + list.length), out = [];
	// (spread: each goes where it is furthest from home, from the shops already there and from each other; not on the map's rim, where nobody lives)
	const anchors = [P.home.door, ...near], reach = B.map((b) => Math.hypot(b.x, b.z)).sort((a, b) => a - b)[Math.floor(B.length * 0.8)] || Infinity;
	list.forEach(([kind, who, title, sex], n) => {
		const K = KIND[kind]; let best = -1, bestD = -1;
		B.forEach((b, i) => { if (b.kind !== K.on || b.name || !b.street || used.has(i) || Math.hypot(b.x, b.z) > reach) return; const d = doorOf(b), near = Math.min(...anchors.map((a) => Math.hypot(a.x - d.x, a.z - d.z))); if (near > bestD) { bestD = near; best = i; } });
		const pick = (l) => l[Math.floor(r() * l.length)], look = F({ skin: pick(SKIN), hair: pick(HAIR), style: sex === 'f' ? pick(['bun', 'side', 'curly']) : pick(['short', 'buzz', 'cap', 'side']), top: pick(TOPS), legs: '#2a2f38', tall: 0.95 + r() * 0.1, wide: 0.94 + r() * 0.2, glasses: r() < 0.3 });
		if (best < 0) return;
		used.add(best); const d = doorOf(B[best]); anchors.push(d);
		out.push(F({ id: 'store:' + region + ':' + n, kind, stock: K.stock, who, title, says: K.says, b: best, door: F({ x: d.x, z: d.z }), yaw: B[best].yaw, sex, look }));
	});
	return out;
}

/** A choice that buys n of a thing for a price: it needs the money and the room, and stays where it is. */
function buys(id, n, price, at) {
	const item = itemOf(id);
	return {
		text: (n > 1 ? n + ' ' : '') + item.name + ' · ' + money(price), to: at, thing: id,
		needs: (c) => (c.wallet() < price ? 'Not enough money' : c.room(id) < n ? 'No room for it' : true),
		does: (c) => { if (!c.spend(price)) return 'Not enough money'; c.give(id, n); return 'Bought: ' + (n > 1 ? n + ' ' : '') + item.name; },
	};
}

const HARDWARE = F({
	who: 'Gus', start: 'hi',
	nodes: {
		hi: { says: 'Bucket Hardware. If we don\'t have it, you don\'t need it. What\'ll it be?', choices: [{ text: 'Growing gear', to: 'grow' }, { text: 'Bags and jars', to: 'pack' }, { text: 'The snack shelf', to: 'snacks' }, { text: 'What do I need to grow a plant?', to: 'how' }, { text: 'Nothing. See you, Gus' }] },
		grow: { says: (c) => 'For your tomatoes. Sure. You have ' + money(Math.floor(c.wallet())) + '.', choices: [buys('soil', 1, SHOP.PRICE.soil, 'grow'), buys('pot', 1, SHOP.PRICE.pot, 'grow'), buys('can', 1, SHOP.PRICE.can, 'grow'), { text: 'Something else', to: 'hi' }] },
		pack: { says: (c) => 'Sandwich bags and jam jars. For sandwiches and jam. You have ' + money(Math.floor(c.wallet())) + '.', choices: [buys('baggie', SHOP.LOT.baggie, SHOP.PRICE.baggie * SHOP.LOT.baggie, 'pack'), buys('jar', SHOP.LOT.jar, SHOP.PRICE.jar * SHOP.LOT.jar, 'pack'), { text: 'Something else', to: 'hi' }] },
		snacks: { says: (c) => 'Coffee syrup, hot sauce, clam cakes from this morning. Some of the kids stir them into their, uh, baking. One goes in at a time, and it matters which goes in first. You have ' + money(Math.floor(c.wallet())) + '.', choices: [...['syrup', 'hotsauce', 'clamcake', 'lemonade', 'honey', 'johnny'].map((id) => buys(id, 1, SHOP.PRICE[id], 'snacks')), { text: 'Something else', to: 'hi' }] },
		how: { says: 'A pot. Soil in the pot. A seed in the soil, and I don\'t sell seeds, so don\'t ask. Water it and wait. My nana grew tomatoes on a fire escape in Central Falls that way.', choices: [{ text: 'Thanks', to: 'hi' }] },
	},
});

const SEEDS = F({
	who: 'Ray-Ray', start: 'hi',
	nodes: {
		hi: { says: 'Beeps! My guy. You did not get these from me.', choices: [{ text: 'What have you got?', to: 'list' }, { text: 'When do you get more?', to: 'more' }, { text: 'Later, Ray-Ray' }] },
		list: {
			says: (c) => 'One seed, one plant. You have ' + money(Math.floor(c.wallet())) + '.',
			choices: (c) => [...STRAINS.filter((s) => s.step <= c.step).map((s) => buys('seed:' + s.id, 1, seedPrice(s), 'list')), { text: 'That\'s all', to: 'hi' }],
		},
		more: {
			says: (c) => { const next = STRAINS.filter((s) => s.step > c.step).sort((a, b) => a.step - b.step)[0]; return next ? 'I only hand the good stuff to people I hear good things about. Keep driving. Make ' + rankName(next.step) + ' and we\'ll talk about ' + next.name + '.' : 'You\'ve got the whole menu, big dog. There is no more.'; },
			choices: [{ text: 'Got it', to: 'hi' }],
		},
	},
});

// (the studio: ctx also has cut() -> songs recorded so far, record() -> the session begins (booth.js), and, with the
// songs told apart (songs.js), next() -> the song a session would record now, and crew() -> who came with him)
const STUDIO = F({
	who: 'Sokin', start: 'hi',
	nodes: {
		hi: {
			says: (c) => { const s = c.next ? c.next() : null, along = c.crew ? c.crew() : []; return 'This is The Booth. ' + money(SHOP.SESSION) + ' the session, cash, and the mic stays where it is.' + (c.cut() ? ' You\'ve cut ' + c.cut() + ' in here.' : '') + (along.length ? ' I see you brought ' + along.join(' and ') + '.' : '') + (s ? ' Next on the board: "' + s.title + '"' + (s.feat.length ? ', with ' + s.feat.join(', ') : '') + '.' : c.next ? ' And there is nothing left to record. You did it all.' : ''); },
			choices: [
				{ text: 'Book a session · ' + money(SHOP.SESSION), needs: (c) => (c.next && !c.next() ? 'Nothing left to record' : c.wallet() < SHOP.SESSION ? 'Not enough money' : true), does: (c) => { if (!c.spend(SHOP.SESSION)) return 'Not enough money'; c.record(); return ''; } },
				{ text: 'How does it work?', to: 'how' },
				{ text: 'Not today, Sokin' },
			],
		},
		how: { says: 'The beat comes down in pieces. Lay them flat. Fill a line across and that\'s a bar on tape. Twenty-four bars is a song. Let the tape fill to the top and we scrap the take, and no, you don\'t get the forty back.', choices: [{ text: 'Got it', to: 'hi' }] },
	},
});

// one of the shops spread over the map: a shelf a choice, and on a shelf what store.js lists on it
const SHELF_SAYS = F({ grow: 'Growing gear', pack: 'Bags and jars', mix: 'The snack shelf', seeds: 'What have you got?' });
const trees = new Map();
function storeTree(shop) {
	if (trees.has(shop.id)) return trees.get(shop.id);
	const K = KIND[shop.kind], first = shop.who.split(' ').pop(), nodes = { hi: { says: K.hi(shop), choices: [...shop.stock.map((id) => ({ text: SHELF_SAYS[id], to: id })), { text: 'Nothing. See you, ' + first }] } };
	for (const id of shop.stock) {
		nodes[id] = id === 'seeds'
			? { says: (c) => 'What your rank has earned you. You have ' + money(Math.floor(c.wallet())) + '.', choices: (c) => [...STRAINS.filter((s) => s.step <= c.step).map((s) => buys('seed:' + s.id, 1, seedPrice(s), 'seeds')), { text: 'That\'s all', to: 'hi' }] }
			: { says: (c) => 'You have ' + money(Math.floor(c.wallet())) + '.', choices: [...STOCK[id].map((q) => { const n = SHOP.LOT[q] || 1; return buys(q, n, Math.round(SHOP.PRICE[q] * n * 100) / 100, id); }), { text: 'Something else', to: 'hi' }] };
	}
	const tree = F({ who: shop.who, start: 'hi', nodes }); trees.set(shop.id, tree); return tree;
}
export const treeFor = (shop) => (shop && shop.stock && KIND[shop.kind] ? storeTree(shop) : shop && shop.id === 'hardware' ? HARDWARE : shop && shop.id === 'seeds' ? SEEDS : shop && shop.id === 'studio' ? STUDIO : null);
