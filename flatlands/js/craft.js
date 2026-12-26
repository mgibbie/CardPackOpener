// flatlands/js/craft.js — the recipes, as data. (Plans/FLATLANDS_PLAN.md section 12: "craft.js: recipes as data")
//
//   RECIPES[i] = { out, n, need: [[item, count], ...], at: '' (by hand) | 'workbench' | 'furnace' | 'anvil' }
// A recipe's place in the list is its number in an input word, so new recipes are only ever ADDED AT THE END.
// The tree is our own, from our own ore tiers: wood and stone by hand and at the workbench, ore to bars at the furnace,
// bars to tools, weapons and armour at the anvil. overworld/tests/flatlands_craft_test.mjs walks it: everything can
// be reached from what the world holds, and nothing asks for a pick you can not yet have.
import { ITEMS } from './items.js';

const R = (out, n, at, ...need) => ({ out, n, at, need });
const list = [
	// ---- by hand
	R('torch', 4, '', ['wood', 1]),
	R('platform', 2, '', ['wood', 1]),
	R('workbench', 1, '', ['wood', 10]),
	R('rope', 1, '', ['vine', 2]),
	R('campfire', 1, '', ['wood', 8], ['torch', 2]),
	// ---- the workbench: wood and stone
	R('chest', 1, 'workbench', ['wood', 8]),
	R('door', 1, 'workbench', ['wood', 6]),
	R('table', 1, 'workbench', ['wood', 8]),
	R('chair', 1, 'workbench', ['wood', 4]),
	R('bed', 1, 'workbench', ['wood', 15]),
	R('bench', 1, 'workbench', ['wood', 6]),
	R('bookshelf', 1, 'workbench', ['wood', 12]),
	R('barrel', 1, 'workbench', ['wood', 9]),
	R('sign', 1, 'workbench', ['wood', 3]),
	R('fence', 4, 'workbench', ['wood', 2]),
	R('beam', 2, 'workbench', ['wood', 1]),
	R('ladder', 3, 'workbench', ['wood', 2]),
	R('wood', 1, 'workbench', ['platform', 2]),
	R('furnace', 1, 'workbench', ['stone', 20], ['wood', 4], ['torch', 3]),
	R('stoneplatform', 2, 'workbench', ['stone', 1]),
	R('stonebrick', 1, 'workbench', ['stone', 2]),
	R('sandbrick', 1, 'workbench', ['sandstone', 2]),
	R('snowbrick', 1, 'workbench', ['snow', 2]),
	R('icebrick', 1, 'workbench', ['ice', 2]),
	R('mudbrick', 1, 'workbench', ['mud', 2]),
	R('cinderbrick', 1, 'workbench', ['cinder', 2]),
	R('wall_dirt', 4, 'workbench', ['dirt', 1]),
	R('wall_stone', 4, 'workbench', ['stone', 1]),
	R('wall_sandstone', 4, 'workbench', ['sandstone', 1]),
	R('wall_ice', 4, 'workbench', ['ice', 1]),
	R('wall_mud', 4, 'workbench', ['mud', 1]),
	R('wall_plank', 4, 'workbench', ['wood', 1]),
	R('wall_stonebrick', 4, 'workbench', ['stonebrick', 1]),
	R('wall_sandbrick', 4, 'workbench', ['sandbrick', 1]),
	R('wall_glass', 4, 'workbench', ['glass', 1]),
	R('glassplatform', 2, 'workbench', ['glass', 1]),
	R('candle', 2, 'workbench', ['torch', 1], ['wood', 1]),
	R('crystaltorch', 3, 'workbench', ['torch', 3], ['crystal', 1]),
	R('sword_wood', 1, 'workbench', ['wood', 7]),
	R('bow_wood', 1, 'workbench', ['wood', 10]),
	R('sling', 1, 'workbench', ['wood', 5], ['vine', 2]),
	R('arrow', 5, 'workbench', ['wood', 1], ['stone', 1]),
	R('pebble', 10, 'workbench', ['stone', 1]),
	R('wood_helm', 1, 'workbench', ['wood', 20]),
	R('wood_chest', 1, 'workbench', ['wood', 30]),
	R('wood_legs', 1, 'workbench', ['wood', 25]),
	// ---- the furnace: ore to bars, sand to glass
	R('copper_bar', 1, 'furnace', ['copperleaf', 3]),
	R('iron_bar', 1, 'furnace', ['ironbark', 3]),
	R('glass', 1, 'furnace', ['sand', 2]),
	// ---- the anvil: bars to gear
	R('anvil', 1, 'workbench', ['copper_bar', 5]),
	R('pick_copper', 1, 'anvil', ['copper_bar', 10], ['wood', 4]),
	R('sword_copper', 1, 'anvil', ['copper_bar', 8]),
	R('spear_copper', 1, 'anvil', ['copper_bar', 6], ['wood', 4]),
	R('bow_copper', 1, 'anvil', ['copper_bar', 7], ['vine', 2]),
	R('arrow_copper', 10, 'anvil', ['copper_bar', 1], ['wood', 2]),
	R('copper_helm', 1, 'anvil', ['copper_bar', 12]),
	R('copper_chest', 1, 'anvil', ['copper_bar', 20]),
	R('copper_legs', 1, 'anvil', ['copper_bar', 16]),
	R('copperblock', 1, 'anvil', ['copper_bar', 2]),
	R('lantern', 1, 'anvil', ['copper_bar', 2], ['torch', 1]),
	R('pick_iron', 1, 'anvil', ['iron_bar', 12], ['wood', 4]),
	R('sword_iron', 1, 'anvil', ['iron_bar', 8]),
	R('spear_iron', 1, 'anvil', ['iron_bar', 6], ['wood', 4]),
	R('flail_iron', 1, 'anvil', ['iron_bar', 10], ['chain', 4]),
	R('bow_iron', 1, 'anvil', ['iron_bar', 7], ['vine', 2]),
	R('arrow_iron', 10, 'anvil', ['iron_bar', 1], ['wood', 2]),
	R('iron_helm', 1, 'anvil', ['iron_bar', 15]),
	R('iron_chest', 1, 'anvil', ['iron_bar', 25]),
	R('iron_legs', 1, 'anvil', ['iron_bar', 20]),
	R('ironblock', 1, 'anvil', ['iron_bar', 2]),
	R('chain', 5, 'anvil', ['iron_bar', 1]),
	// ---- stage 3: accessories and hooks (hide and wing dust come from creatures, feathers from the sky isles)
	R('swift_boots', 1, 'workbench', ['hide', 6], ['copper_bar', 3]),
	R('spring_anklet', 1, 'anvil', ['hide', 4], ['iron_bar', 2], ['vine', 4]),
	R('cloud_jar', 1, 'workbench', ['glass', 3], ['wing_dust', 8], ['feather', 2]),
	R('dash_boots', 1, 'anvil', ['hide', 6], ['iron_bar', 4], ['wing_dust', 4]),
	R('floaty_cape', 1, 'workbench', ['feather', 5], ['hide', 3], ['vine', 4]),
	R('lantern_pendant', 1, 'anvil', ['lantern', 1], ['chain', 2]),
	R('hook_vine', 1, 'anvil', ['rope', 12], ['copper_bar', 3]),
	R('hook_iron', 1, 'anvil', ['chain', 14], ['iron_bar', 4]),
	// ---- stage 5: brewing, at the pot the Herbalist sells (the first of these is a second way to a draught: craft() and the screen go by the line, not the item)
	R('draught', 1, 'pot', ['sunpetal', 2], ['glowmoss', 1]),
	R('draught', 1, 'pot', ['mirebell', 1], ['frostcap', 1]),
	R('draught', 2, 'pot', ['dunebloom', 2], ['emberroot', 1]),
	// ---- the charm that calls the Bramble Hart
	R('antler_charm', 1, 'workbench', ['wood', 10], ['vine', 6], ['hide', 4]),
	// ---- tier 3: moonsilver (an ironbark pick mines it, once the Hart is beaten)
	R('moon_bar', 1, 'furnace', ['moonsilver', 4]),
	R('pick_moon', 1, 'anvil', ['moon_bar', 12], ['wood', 4]),
	R('sword_moon', 1, 'anvil', ['moon_bar', 8]),
	R('spear_moon', 1, 'anvil', ['moon_bar', 6], ['wood', 4]),
	R('thornlash', 1, 'anvil', ['moon_bar', 6], ['hart_antler', 2], ['chain', 4]),
	R('bow_moon', 1, 'anvil', ['moon_bar', 7], ['hart_antler', 1]),
	R('arrow_moon', 10, 'anvil', ['moon_bar', 1], ['wood', 2]),
	R('moon_helm', 1, 'anvil', ['moon_bar', 15]),
	R('moon_chest', 1, 'anvil', ['moon_bar', 25]),
	R('moon_legs', 1, 'anvil', ['moon_bar', 20]),
	// ---- staffs
	R('wand_spark', 1, 'workbench', ['wood', 12], ['glowmoss', 3]),
	R('staff_crystal', 1, 'anvil', ['crystal', 6], ['copper_bar', 4]),
	R('staff_moon', 1, 'anvil', ['moon_bar', 8], ['crystal', 4], ['wing_dust', 6]),
	// ---- rods
	R('rod_moss', 1, 'workbench', ['wood', 10], ['hide', 4], ['sunpetal', 2]),
	R('rod_moth', 1, 'anvil', ['moon_bar', 6], ['wing_dust', 8], ['crystal', 2]),
	// ---- after the Blight Heart
	R('wings_gilded', 1, 'anvil', ['blightsteel', 8], ['feather', 10], ['moon_bar', 6]),
	// ---- tier 4: emberite
	R('ember_bar', 1, 'furnace', ['emberite', 4]),
	R('pick_ember', 1, 'anvil', ['ember_bar', 12], ['wood', 4]),
	R('sword_ember', 1, 'anvil', ['ember_bar', 8]),
	R('bow_ember', 1, 'anvil', ['ember_bar', 7], ['vine', 2]),
	R('arrow_ember', 10, 'anvil', ['ember_bar', 1], ['wood', 2]),
	R('staff_ember', 1, 'anvil', ['ember_bar', 8], ['crystal', 4]),
	R('ember_helm', 1, 'anvil', ['ember_bar', 15]),
	R('ember_chest', 1, 'anvil', ['ember_bar', 25]),
	R('ember_legs', 1, 'anvil', ['ember_bar', 20]),
	R('ember_idol', 1, 'anvil', ['ember_bar', 6], ['cinder', 20], ['blightsteel', 2]),
	// ---- against the Withering
	R('purify_powder', 3, 'pot', ['sunpetal', 1], ['frostcap', 1]),
	// ---- fishing
	R('fishing_rod', 1, 'workbench', ['wood', 8], ['vine', 3]),
	// ---- magma resistance
	R('magma_charm', 1, 'anvil', ['cinder', 15], ['glassrock', 6], ['moon_bar', 3]),
	// ---- the Blight Heart again, and tier 5: blightsteel
	R('blight_censer', 1, 'anvil', ['witherstone', 20], ['moon_bar', 4], ['mirebell', 3]),
	R('pick_blight', 1, 'anvil', ['blightsteel', 14], ['wood', 4]),
	R('sword_blight', 1, 'anvil', ['blightsteel', 10]),
	R('bow_blight', 1, 'anvil', ['blightsteel', 9], ['vine', 2]),
	R('arrow_blight', 20, 'anvil', ['blightsteel', 1], ['wood', 4]),
	R('staff_blight', 1, 'anvil', ['blightsteel', 10], ['crystal', 4]),
	R('blight_helm', 1, 'anvil', ['blightsteel', 16]),
	R('blight_chest', 1, 'anvil', ['blightsteel', 26]),
	R('blight_legs', 1, 'anvil', ['blightsteel', 20]),
	R('bait', 4, '', ['dirt', 4]),
	R('draught', 1, 'pot', ['glowfish', 1], ['sunpetal', 1]),
	// ---- after the Turning: dawnstone and the Wyrm's scales
	R('dawn_bar', 1, 'furnace', ['dawnstone', 4]),
	R('wyrmlash', 1, 'anvil', ['dawn_bar', 8], ['wyrm_scale', 4], ['chain', 4]),
	R('rod_wyrm', 1, 'anvil', ['dawn_bar', 8], ['wyrm_scale', 4]),
	R('wyrm_collar', 1, 'anvil', ['dawn_bar', 4], ['wyrm_scale', 4]),
];
for (const r of list) { if (!ITEMS[r.out]) throw new Error('craft: no item ' + r.out); for (const [k] of r.need) if (!ITEMS[k]) throw new Error('craft: no item ' + k + ' (for ' + r.out + ')'); }
export const RECIPES = Object.freeze(list.map((r) => Object.freeze(r)));
export const STATIONS = Object.freeze(['workbench', 'furnace', 'anvil']);
