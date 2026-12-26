// flatlands/js/items.js — what can be carried. (Plans/FLATLANDS_PLAN.md sections 3 and 4)
//
//   ITEMS[key] = { key, name, max: how many stack, and what it is:
//     tool: 'pick', power: work a tick, tier: the hardest rock it breaks        tool: 'hammer'
//     place: the tile kind it puts down          wall: the background wall it puts up
//     weapon: 'blade' | 'bow' | 'staff', dmg, (ammo: what a bow shoots) (mana: what a staff's bolt costs)      ammo: 'arrow' | 'pebble', dmg
//     acc: what an accessory does (move.js, engine.js gearOf)        hook: 1, range: tiles (hook.js)
//     armour: 'helm' | 'chest' | 'legs', def, set          (weapons and armour are worn and counted here; what they
//                                                           do to creatures comes with creatures, stage 3)
//     summon: 'hart'   used up from the hand: it calls a boss (boss.js)
//     calls: a familiar (pets.js), mana: what calling it costs       a rod: used from the hand, and kept
//     eat: 1     used up from the hand or by the Heal button (vitals.js)        food: health a thing eaten gives back
//     fish: 1    a fishing rod (fish.js)        crate: 1   opened from the hand
//     later: 1   found now, used by a later stage (the recipe test does not ask what it is for) }
// Ore tiers 1 to 3 (copperleaf, ironbark, moonsilver) are here; emberite and up come with their bosses (stage 6).
import { KINDS, K, WL } from './tiles.js';

const items = {
	// ---- tools
	pick_worn: { name: 'Worn pick', tool: 'pick', power: 3, tier: 0, max: 1 },
	pick_copper: { name: 'Copperleaf pick', tool: 'pick', power: 5, tier: 1, max: 1 },
	pick_iron: { name: 'Ironbark pick', tool: 'pick', power: 7, tier: 2, max: 1 },
	hammer_worn: { name: 'Worn hammer', tool: 'hammer', max: 1 },
	// ---- materials
	wood: { name: 'Wood', place: K.plank, max: 999 },
	copper_bar: { name: 'Copperleaf bar', max: 999 },
	iron_bar: { name: 'Ironbark bar', max: 999 },
	coin: { name: 'Coin', max: 9999 },
	shard: { name: 'Life shard', max: 99, eat: 1 },      // used from the hand: +20 to the most health you can have
	star: { name: 'Mana star', max: 99, eat: 1 },
	draught: { name: 'Healing draught', max: 30, eat: 1 },   // the Heal button drinks one
	feather: { name: 'Sky feather', max: 99 },
	hide: { name: 'Hide', max: 999 },            // from what runs and hops
	wing_dust: { name: 'Wing dust', max: 999 },  // from what flies
	old_gear: { name: 'Old gear', max: 99, token: 1 },   // from the sunken tower's chest: carry one and the Tinkerer comes (npc.js)
	chest: { name: 'Chest', place: K.chest, max: 99 },
	// ---- blade
	sword_wood: { name: 'Wooden sword', weapon: 'blade', dmg: 7, max: 1 },
	sword_copper: { name: 'Copperleaf sword', weapon: 'blade', dmg: 11, max: 1 },
	sword_iron: { name: 'Ironbark sword', weapon: 'blade', dmg: 15, max: 1 },
	spear_copper: { name: 'Copperleaf spear', weapon: 'blade', dmg: 10, reach: 1, max: 1 },
	spear_iron: { name: 'Ironbark spear', weapon: 'blade', dmg: 14, reach: 1, max: 1 },
	flail_iron: { name: 'Ironbark flail', weapon: 'blade', dmg: 18, max: 1 },
	// ---- bow
	sling: { name: 'Sling', weapon: 'bow', dmg: 4, ammo: 'pebble', max: 1 },
	bow_wood: { name: 'Wooden bow', weapon: 'bow', dmg: 5, ammo: 'arrow', max: 1 },
	bow_copper: { name: 'Copperleaf bow', weapon: 'bow', dmg: 8, ammo: 'arrow', max: 1 },
	bow_iron: { name: 'Ironbark bow', weapon: 'bow', dmg: 11, ammo: 'arrow', max: 1 },
	pebble: { name: 'Pebble', ammo: 'pebble', dmg: 2, max: 999 },
	arrow: { name: 'Arrow', ammo: 'arrow', dmg: 4, max: 999 },
	arrow_copper: { name: 'Copperleaf arrow', ammo: 'arrow', dmg: 6, max: 999 },
	arrow_iron: { name: 'Ironbark arrow', ammo: 'arrow', dmg: 8, max: 999 },
	// ---- accessories (5 slots; movement stacks) and hooks (1 slot)
	swift_boots: { name: 'Swift boots', acc: 'swift', max: 1 },          // you run a quarter faster
	spring_anklet: { name: 'Spring anklet', acc: 'spring', max: 1 },     // you jump higher
	cloud_jar: { name: 'Cloud in a jar', acc: 'jump2', max: 1 },         // a second jump in the air
	dash_boots: { name: 'Dash boots', acc: 'dash', max: 1 },             // tap a direction twice: a dash
	floaty_cape: { name: 'Floaty cape', acc: 'float', max: 1 },          // hold Jump as you fall: a slow fall, and no harm from it
	lantern_pendant: { name: 'Lantern pendant', acc: 'light', max: 1 },  // light about you
	hook_vine: { name: 'Vine hook', hook: 1, range: 10, max: 1 },
	hook_iron: { name: 'Ironbark hook', hook: 1, range: 14, max: 1 },
	// ---- armour
	wood_helm: { name: 'Wooden helm', armour: 'helm', def: 1, set: 'wood', max: 1 },
	wood_chest: { name: 'Wooden breastplate', armour: 'chest', def: 1, set: 'wood', max: 1 },
	wood_legs: { name: 'Wooden greaves', armour: 'legs', def: 1, set: 'wood', max: 1 },
	copper_helm: { name: 'Copperleaf helm', armour: 'helm', def: 2, set: 'copper', max: 1 },
	copper_chest: { name: 'Copperleaf mail', armour: 'chest', def: 3, set: 'copper', max: 1 },
	copper_legs: { name: 'Copperleaf greaves', armour: 'legs', def: 2, set: 'copper', max: 1 },
	iron_helm: { name: 'Ironbark helm', armour: 'helm', def: 3, set: 'iron', max: 1 },
	iron_chest: { name: 'Ironbark mail', armour: 'chest', def: 4, set: 'iron', max: 1 },
	iron_legs: { name: 'Ironbark greaves', armour: 'legs', def: 3, set: 'iron', max: 1 },
	// ---- the Bramble Hart: what calls it, and what it leaves
	antler_charm: { name: 'Antler charm', summon: 'hart', max: 20 },
	hart_antler: { name: 'Hart antler', max: 99 },
	// ---- tier 3: moonsilver, which shows in the Underdeep once the Hart is beaten
	moon_bar: { name: 'Moonsilver bar', max: 999 },
	pick_moon: { name: 'Moonsilver pick', tool: 'pick', power: 9, tier: 3, max: 1 },
	sword_moon: { name: 'Moonsilver sword', weapon: 'blade', dmg: 21, max: 1 },
	spear_moon: { name: 'Moonsilver spear', weapon: 'blade', dmg: 19, reach: 1, max: 1 },
	thornlash: { name: 'Thornlash', weapon: 'blade', dmg: 25, max: 1 },   // a flail of the Hart's antlers
	bow_moon: { name: 'Moonsilver bow', weapon: 'bow', dmg: 15, ammo: 'arrow', max: 1 },
	arrow_moon: { name: 'Moonsilver arrow', ammo: 'arrow', dmg: 11, max: 999 },
	moon_helm: { name: 'Moonsilver helm', armour: 'helm', def: 4, set: 'moon', max: 1 },
	moon_chest: { name: 'Moonsilver mail', armour: 'chest', def: 6, set: 'moon', max: 1 },
	moon_legs: { name: 'Moonsilver greaves', armour: 'legs', def: 4, set: 'moon', max: 1 },
	// ---- staff: a bolt that flies straight, for mana (no ammunition)
	wand_spark: { name: 'Sparkwand', weapon: 'staff', dmg: 9, mana: 3, max: 1 },
	staff_crystal: { name: 'Crystal staff', weapon: 'staff', dmg: 15, mana: 5, max: 1 },
	staff_moon: { name: 'Moonsilver staff', weapon: 'staff', dmg: 23, mana: 7, max: 1 },
	// ---- summoning: a rod calls a familiar to fight beside you (pets.js)
	rod_moss: { name: 'Mossling rod', calls: 'mossling', mana: 10, max: 1 },
	rod_moth: { name: 'Moonmoth rod', calls: 'moonmoth', mana: 16, max: 1 },
	// ---- the Blight Heart leaves blightsteel; the gilded wings are made of it
	blightsteel: { name: 'Blightsteel', max: 999 },
	// ---- tier 4: emberite, from the Ashen Depths (a moonsilver pick mines it)
	ember_bar: { name: 'Emberite bar', max: 999 },
	pick_ember: { name: 'Emberite pick', tool: 'pick', power: 11, tier: 4, max: 1 },
	sword_ember: { name: 'Emberite sword', weapon: 'blade', dmg: 28, max: 1 },
	bow_ember: { name: 'Emberite bow', weapon: 'bow', dmg: 20, ammo: 'arrow', max: 1 },
	arrow_ember: { name: 'Emberite arrow', ammo: 'arrow', dmg: 14, max: 999 },
	staff_ember: { name: 'Emberite staff', weapon: 'staff', dmg: 31, mana: 9, max: 1 },
	ember_helm: { name: 'Emberite helm', armour: 'helm', def: 5, set: 'ember', max: 1 },
	ember_chest: { name: 'Emberite mail', armour: 'chest', def: 8, set: 'ember', max: 1 },
	ember_legs: { name: 'Emberite greaves', armour: 'legs', def: 5, set: 'ember', max: 1 },
	// ---- the Ashen Wyrm: what calls it, and what it leaves
	ember_idol: { name: 'Ember idol', summon: 'wyrm', max: 20 },
	wyrm_scale: { name: 'Wyrm scale', max: 99 },
	// ---- after the Turning: dawnstone, and what it makes with the Wyrm's scales (one Wyrm leaves enough for all three)
	dawn_bar: { name: 'Dawnstone bar', max: 999 },
	wyrmlash: { name: 'Wyrmlash', weapon: 'blade', dmg: 42, max: 1 },   // a flail, as the thornlash is
	rod_wyrm: { name: 'Wyrmling rod', calls: 'wyrmling', mana: 22, max: 1 },
	wyrm_collar: { name: 'Wyrmscale collar', acc: 'pack', max: 1 },       // one more familiar at a time
	// ---- against the Withering (wither.js): thrown at the cursor, it turns withered ground back
	purify_powder: { name: 'Purify powder', purify: 1, max: 99 },
	// ---- fishing (fish.js): a rod, bait, and what is caught
	fishing_rod: { name: 'Fishing rod', fish: 1, max: 1 },
	bait: { name: 'Bait', max: 999 },
	minnow: { name: 'Minnow', eat: 1, food: 12, max: 99 },         // eaten from the hand: health back
	silverfin: { name: 'Silverfin', eat: 1, food: 28, max: 99 },
	glowfish: { name: 'Glowfish', max: 99 },                         // brewed into a draught
	crate: { name: 'Sodden crate', crate: 1, max: 99 },              // opened from the hand
	// ---- what the Mercenary sells
	crossbow: { name: 'Crossbow', weapon: 'bow', dmg: 24, ammo: 'arrow', max: 1 },
	arrow_barbed: { name: 'Barbed arrow', ammo: 'arrow', dmg: 12, max: 999 },
	wings_gilded: { name: 'Gilded wings', acc: 'wings', max: 1 },
	// ---- magma resistance (plan section 3: emberite needs it to mine), and what the Tinkerer makes of two accessories (tinker.js)
	magma_charm: { name: 'Magma charm', acc: 'magma', max: 1 },                       // magma burns a quarter as much; emberite can be mined
	stormstriders: { name: 'Stormstriders', acc: 'swift+dash', of: ['swift_boots', 'dash_boots'], max: 1 },
	skyhoppers: { name: 'Skyhoppers', acc: 'jump2+spring', of: ['cloud_jar', 'spring_anklet'], max: 1 },
	glowcape: { name: 'Glowcape', acc: 'float+light', of: ['floaty_cape', 'lantern_pendant'], max: 1 },
	// ---- the Blight Heart woken again (owner, 2026-12-01), and tier 5: what is made of the blightsteel it leaves
	blight_censer: { name: 'Blight censer', summon: 'blight', max: 20 },
	pick_blight: { name: 'Blightsteel pick', tool: 'pick', power: 13, tier: 5, max: 1 },
	sword_blight: { name: 'Blightsteel sword', weapon: 'blade', dmg: 36, max: 1 },
	bow_blight: { name: 'Blightsteel bow', weapon: 'bow', dmg: 26, ammo: 'arrow', max: 1 },
	arrow_blight: { name: 'Blightsteel arrow', ammo: 'arrow', dmg: 17, max: 999 },
	staff_blight: { name: 'Blightsteel staff', weapon: 'staff', dmg: 40, mana: 11, max: 1 },
	blight_helm: { name: 'Blightsteel helm', armour: 'helm', def: 7, set: 'blight', max: 1 },
	blight_chest: { name: 'Blightsteel mail', armour: 'chest', def: 10, set: 'blight', max: 1 },
	blight_legs: { name: 'Blightsteel greaves', armour: 'legs', def: 7, set: 'blight', max: 1 },   // hold Jump in the air: you fly a short way, and it comes back on the ground
};
// a block for each tile that drops itself
for (const k of KINDS) if (k.id && k.drop === k.key && !k.thing && k.tier < 9 && !items[k.key]) items[k.key] = { name: k.name, place: k.id, max: 999 };
// a wall to put up behind
for (const [key, name] of [['dirt', 'Dirt wall'], ['stone', 'Stone wall'], ['sandstone', 'Sandstone wall'], ['ice', 'Ice wall'], ['mud', 'Mud wall'], ['plank', 'Wooden wall'], ['stonebrick', 'Stone brick wall'], ['glass', 'Glass wall'], ['sandbrick', 'Sandstone brick wall']]) items['wall_' + key] = { name, wall: WL[key], max: 999 };
for (const key of Object.keys(items)) items[key].key = key;
export const ITEMS = Object.freeze(items);
/** The item that puts up a wall kind (a hammer gives it back), or undefined. */
export const WALL_ITEM = Object.freeze(Object.fromEntries(Object.values(items).filter((it) => it.wall).map((it) => [it.wall, it.key])));
/** A set worn whole adds this much defence. */
export const SET_BONUS = Object.freeze({ wood: 1, copper: 2, iron: 3, moon: 4, ember: 5, blight: 6 });
export const ARMOUR_SLOTS = Object.freeze(['helm', 'chest', 'legs']);
/** Everything worn, in slot order: three pieces of armour, five accessories, one hook. */
export const WORN_SLOTS = Object.freeze(['helm', 'chest', 'legs', 'acc', 'acc', 'acc', 'acc', 'acc', 'hook']);

/** What a new character carries. */
export const START_KIT = Object.freeze([['pick_worn', 1], ['hammer_worn', 1], ['torch', 10], ['platform', 20], ['rope', 10]]);
export const SLOTS = 60, HOTBAR = 10, CHEST_SLOTS = 40;   // the hotbar is slots 0 .. 9

/** Adds n of an item to slots (an array of null | { k, n }). -> how many did not fit */
export function give(inv, key, n = 1) {
	const it = ITEMS[key];
	if (!it || n <= 0) return n;
	for (const s of inv) if (s && s.k === key && s.n < it.max) { const add = Math.min(n, it.max - s.n); s.n += add; n -= add; if (!n) return 0; }
	for (let i = 0; i < inv.length && n > 0; i++) if (!inv[i]) { const add = Math.min(n, it.max); inv[i] = { k: key, n: add }; n -= add; }
	return n;
}
/** Would n of an item fit? */
export function fits(inv, key, n = 1) {
	const it = ITEMS[key]; if (!it) return false;
	let room = 0;
	for (const s of inv) room += !s ? it.max : s.k === key ? it.max - s.n : 0;
	return room >= n;
}
/** Takes n of the item in a slot. -> true if it was there */
export function take(inv, slot, n = 1) {
	const s = inv[slot];
	if (!s || s.n < n) return false;
	s.n -= n; if (!s.n) inv[slot] = null;
	return true;
}
/** Takes n of an item from wherever it lies in the slots. -> true if there was enough (else nothing is taken) */
export function spend(inv, key, n) {
	if (count(inv, key) < n) return false;
	for (let i = inv.length - 1; i >= 0 && n > 0; i--) { const s = inv[i]; if (s && s.k === key) { const d = Math.min(n, s.n); s.n -= d; n -= d; if (!s.n) inv[i] = null; } }
	return true;
}
export const count = (inv, key) => inv.reduce((n, s) => n + (s && s.k === key ? s.n : 0), 0);
