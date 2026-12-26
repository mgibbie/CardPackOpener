// designwiki/games/flatlands_items.js — what the Flatlands wiki says of each item: its group, a line about it, and
// everywhere it can be had. Numbers, recipes, prices, chests and drops are read from the game's own modules; only
// the words, and where in the world a thing lies (GROWS below: world.js), are written here.
import * as E from '/flatlands/js/engine.js';
import { KINDS } from '/flatlands/js/tiles.js';
import { TABLES } from '/flatlands/js/loot.js';
import { START_KIT, SET_BONUS } from '/flatlands/js/items.js';

const { ITEMS, V, WORTH } = E;
export const name = (k) => ITEMS[k].name;
export const tileOf = (k) => (ITEMS[k].place ? KINDS[ITEMS[k].place] : null);
const lower = (t) => t.charAt(0).toLowerCase() + t.slice(1);
export const STATION = { '': 'By hand', workbench: 'Workbench', furnace: 'Furnace', anvil: 'Anvil', pot: 'Brewing pot' };

/** What an accessory does, by the game's own names for it (engine.js gearOf). */
export const GEAR = {
  swift: 'you run a quarter faster', spring: 'you jump higher', jump2: 'a second jump in the air', dash: 'tap a direction twice to dash',
  float: 'hold Jump as you fall for a slow fall that does no harm', light: 'light about you wherever you go', wings: 'hold Jump in the air to fly a short way',
  magma: 'magma burns a quarter as much, and emberite can be mined', pack: 'one more familiar can be out with you',
};
export const gearText = (k) => { const l = String(ITEMS[k].acc).split('+').map((a) => GEAR[a] || a); return l[0].charAt(0).toUpperCase() + l.join('; and ').slice(1) + '.'; };

const SAY = {
  wood: 'What a tree comes down as. Everything starts with it.',
  copper_bar: 'Smelted copperleaf: the first metal.', iron_bar: 'Smelted ironbark: the second metal.', moon_bar: 'Smelted moonsilver: the metal for the Blight Heart.', ember_bar: 'Smelted emberite: the metal for the Ashen Wyrm.',
  coin: 'Money. People take it for what they sell and give it for what you bring.',
  shard: `Use it for ${V.HP_STEP} more health, for good. Health stops growing at ${V.HP_CAP}.`,
  star: `Use it for ${V.MANA_STEP} more mana, for good. Mana stops growing at ${V.MANA_CAP}.`,
  draught: `Gives ${V.DRAUGHT} health back. After one you must wait ${V.SICK / 60} seconds for the next.`,
  feather: 'Light as the air it was found in. Only the sky isles have it.', hide: 'What the running and hopping creatures leave.', wing_dust: 'What the flying creatures leave.',
  old_gear: 'A gear from the sunken tower. Carry it, and the Tinkerer comes looking for a home.',
  chest: `Holds ${E.CHEST_SLOTS || 40} kinds of thing. An emptied one can be taken up and set down at home.`,
  antler_charm: 'Calls the Bramble Hart, at any hour.', hart_antler: 'Left by the Bramble Hart. Made into the charm that calls it again, and more.',
  blightsteel: 'Left by the Blight Heart. No other metal makes a better pick, or better armour.', ember_idol: 'Wakes the Ashen Wyrm. It works only in the Ashen Depths.', wyrm_scale: 'Left by the Ashen Wyrm. With dawnstone it becomes a flail, a rod and a collar, and one Wyrm leaves enough for all three.', dawn_bar: 'Smelted dawnstone: what holds the Wyrm’s scales together.',
  blight_censer: 'Wakes the Blight Heart again. It works only in the Withering.', purify_powder: `Turns withered ground back within ${E.WITHER.CLEAN} tiles of where you throw it.`,
  fishing_rod: `Cast it onto water within ${E.FISH.CAST} tiles, and use it again when something bites.`, bait: 'One is spent on every cast.',
  minnow: `A small fish. Eat it for ${ITEMS.minnow.food} health.`, silverfin: `A fine fish. Eat it for ${ITEMS.silverfin.food} health.`, glowfish: 'It shines in the dark water. Good for brewing.', crate: 'Fished up. Open it from your hand for coins and something useful.',
  hammer_worn: 'Cuts a block into slopes and halves, takes furniture up in one blow, and takes down the wall behind.',
  hook_vine: `Throw it at rock within ${ITEMS.hook_vine.range} tiles and it reels you there.`, hook_iron: `Throw it at rock within ${ITEMS.hook_iron.range} tiles and it reels you there.`,
  rod_moss: 'Calls a mossling that hops after what threatens you.', rod_moth: 'Calls a moonmoth that flies at what threatens you.', rod_wyrm: 'Calls a wyrmling that flies at what threatens you, and bites hardest.',
  pebble: 'What a sling throws.', arrow: 'The plain arrow. Any bow shoots any arrow.', arrow_barbed: 'The Mercenary brings these.', crossbow: 'The Mercenary\'s own kind of bow. It cannot be made.',
  sling: 'Throws pebbles. The quickest of the bows to shoot again.', wyrmlash: 'A flail of the Wyrm’s scales. Nothing you swing hits harder.', thornlash: 'A flail of the Hart\'s antlers.',
  dirt: 'What the hills are made of.', stone: 'The body of the world. Most building starts with it.', sand: 'Falls when nothing holds it up.', sandstone: 'The rock under the Saltdunes.', snow: 'Lies over Frostmere.', ice: 'Your feet barely grip it.',
  mud: 'What the Mirewood stands on.', witherturf: 'Soft ground the Withering has taken. It spreads to what it touches.', witherstone: 'Rock the Withering has taken. It spreads to what it touches.',
  ash: 'Falls when nothing holds it up, as sand does.', cinder: 'The rock of the Ashen Depths.', cloud: 'What the sky isles float on.', brick: 'The old builders\' brick, from ruins and towers.',
  glassrock: 'Made where water meets magma.', copperleaf: 'The first ore, just under the soil.', ironbark: 'The second ore, deeper down.', moonsilver: 'Shows in the Underdeep once the Bramble Hart is beaten.',
  emberite: 'In the Ashen Depths. Too hot to mine without a magma charm.', dawnstone: 'After the Turning it shows in the deep stone, and shines. An emberite pick breaks it.', crystal: 'Grows on the cave walls of one grotto, and glows.',
  cactus: `Pricks for ${V.CACTUS} when you touch it.`, vine: 'Hangs from leaves and mud. You can climb it.', platform: 'A floor you can jump up through. Hold Down to drop through it.', rope: 'Climb it up or down. It is quick to hang in a shaft.',
  torch: 'Light on a wall or a floor.', glass: 'A clear block, for windows.', stonebrick: 'Stone, cut and squared.', sandbrick: 'Sandstone, cut and squared.', snowbrick: 'Pressed snow.', icebrick: 'Cut ice. It does not slip.', mudbrick: 'Baked mud.', cinderbrick: 'Cut cinderrock, and very hard.',
  copperblock: 'Copperleaf bars, set in a block.', ironblock: 'Ironbark bars, set in a block.', door: 'A home needs one. Use it to open and shut.', workbench: 'The first station. It counts as a table in a home.', furnace: 'Smelts ore into bars, and gives light.', anvil: 'Where metal becomes picks, weapons and armour.',
  table: 'A home needs one.', chair: 'A home needs one.', bed: 'Sleep the night away. You wake here if you fall.', lantern: 'The strong light: it reaches further than a torch.', candle: 'A small light for a table or a floor.', campfire: 'A fire to sit by, and light for the open.', crystaltorch: 'The brightest light there is.',
  ladder: 'Climb it up or down.', chain: 'Climb it up or down, and it looks well in a tower.', fence: 'For show, round a field.', beam: 'For show, to hold up a roof.', bookshelf: 'For show, along a wall.', bench: 'It counts as a chair in a home.', sign: 'For show, by a door.', barrel: 'For show, in a cellar.',
  stoneplatform: 'A platform of stone.', glassplatform: 'A platform you can see through.',
  sunpetal: 'A herb of the Greenreach.', dunebloom: 'A herb of the Saltdunes.', frostcap: 'A herb of Frostmere.', mirebell: 'A herb of the Mirewood.', glowmoss: 'A herb of the caves. It glows.', emberroot: 'A herb of the Ashen Depths. It glows.', pot: 'Where herbs are brewed into draughts.',
};
const PART = { helm: 'Worn on the head', chest: 'Worn on the body', legs: 'Worn on the legs' };
/** One line about an item. */
export function text(k) {
  const it = ITEMS[k];
  if (it.tool === 'pick') { const next = Object.values(KINDS).filter((q) => q.ore && q.tier === it.tier).map((q) => lower(q.name)); return `Digs with power ${it.power}.` + (next.length ? ` It breaks ${next.join(' and ')}.` : it.tier === 5 ? ' It breaks everything a pick can break.' : ''); }
  if (it.weapon) return `${it.dmg} damage` + (it.weapon === 'staff' ? `, for ${it.mana} mana a bolt.` : it.weapon === 'bow' ? ', and the arrow\'s own.'.replace('arrow', it.ammo) : it.reach ? ', and it reaches further than a sword.' : '.') + (SAY[k] ? ' ' + SAY[k] : '');
  if (it.ammo) return `Adds ${it.dmg} damage to the ${it.ammo === 'pebble' ? 'sling' : 'bow'}.` + (SAY[k] ? ' ' + SAY[k] : '');
  if (it.armour) return `${PART[it.armour]}: ${it.def} defence.`;
  if (it.acc) return gearText(k);
  if (it.wall) return 'Goes behind a room. A home needs a wall behind every part of it.';
  return SAY[k] || '';
}

/** The groups the list is shown in: [id, title, what it says, test]. The first that fits is an item's group. */
export const GROUPS = [
  ['tools', 'Tools', 'What digs, shapes, fishes and pulls you along.', (it) => it.tool || it.fish || it.hook],
  ['blades', 'Blades', 'Swords, spears and flails, up close.', (it) => it.weapon === 'blade'],
  ['bows', 'Bows', 'A shot drops as it flies, and drifts in the wind.', (it) => it.weapon === 'bow'],
  ['arrows', 'Arrows and pebbles', 'The shot\'s damage is the bow\'s and its own together.', (it) => it.ammo && !it.weapon],
  ['staffs', 'Staffs and rods', 'They ask for mana. A staff\'s bolt flies straight; a rod calls a familiar.', (it) => it.weapon === 'staff' || it.calls],
  ['armour', 'Armour', 'Three pieces of one kind make a set, and a set gives more defence.', (it) => it.armour],
  ['accessories', 'Accessories', 'Five at a time.', (it) => it.acc],
  ['use', 'To use', 'From your hand.', (it) => it.summon || it.purify || it.eat || it.crate || it.token || ['shard', 'star', 'draught', 'bait'].includes(it.key)],
  ['ore', 'Ore and bars', 'What the picks are for.', (it) => (it.place && KINDS[it.place].ore) || /_bar$/.test(it.key) || ['blightsteel', 'crystal'].includes(it.key)],
  ['herbs', 'Herbs', 'Use one where it grows to pick it.', (it) => it.place && KINDS[it.place].herb],
  ['found', 'Found things', 'What creatures leave, and what the world hides.', (it) => !it.place && !it.wall],
  ['stations', 'Stations', 'Stand by one to make what it makes.', (it) => it.place && KINDS[it.place].station],
  ['lights', 'Lights', 'Night and the deep are dark without them.', (it) => it.place && KINDS[it.place].light && KINDS[it.place].furn || /torch$/.test(it.key)],
  ['climb', 'To climb and stand on', null, (it) => it.place && (KINDS[it.place].climb || KINDS[it.place].plat)],
  ['furniture', 'Furniture', 'A hammer takes any of it up in one blow.', (it) => (it.place && KINDS[it.place].furn) || it.key === 'chest'],
  ['walls', 'Back walls', 'What stands behind a room.', (it) => it.wall],
  ['ground', 'Ground', 'What the world is made of.', (it) => ['dirt', 'stone', 'sand', 'sandstone', 'snow', 'ice', 'mud', 'witherturf', 'witherstone', 'ash', 'cinder', 'cloud', 'brick', 'glassrock', 'cactus'].includes(it.key)],
  ['building', 'Building blocks', 'Made to be built with.', () => true],
];
const group = Object.fromEntries(Object.keys(ITEMS).map((k) => [k, GROUPS.find((g) => g[3](ITEMS[k]))[0]]));
export const groupOf = (k) => group[k];

// Where in the world a thing lies or grows (world.js): [a page of Places, what it is there].
const GROWS = {
  wood: [['greenreach', 'Trees'], ['mirewood', 'Tall trees, close together'], ['frostmere', 'Trees, further apart']],
  copperleaf: [['underdeep', 'From just under the soil down, everywhere']], ironbark: [['underdeep', `Some 70 tiles down and deeper`]],
  moonsilver: [['underdeep', 'Once the Bramble Hart is beaten']], dawnstone: [['underdeep', 'After the Turning']], emberite: [['ashen', 'In the cinderrock and ash']], crystal: [['grotto', 'On the cave walls']],
  shard: [['underdeep', 'On cave floors']], star: [['underdeep', 'On cave floors'], ['isles', 'One on every isle']],
  dirt: [['greenreach', 'Under the grass']], stone: [['underdeep', 'Nearly all of it']], sand: [['saltdunes', 'On top']], sandstone: [['saltdunes', 'Under the sand']], snow: [['frostmere', 'On top']], ice: [['frostmere', 'Under the ground'], ['frozen', 'The lakes\' lids']],
  mud: [['mirewood', 'Everywhere']], witherturf: [['withering', 'On top']], witherstone: [['withering', 'Under the turf']], ash: [['ashen', 'On its floors']], cinder: [['ashen', 'Nearly all of it']], cloud: [['isles', 'Under the grass']],
  brick: [['tower', 'Its walls'], ['ruins', 'Their walls'], ['isles', 'The small house'], ['ashtowers', 'Their walls']], cactus: [['saltdunes', 'On the sand']], vine: [['mirewood', 'Under leaves and cave roofs']], glassrock: [['ashen', 'Made where water meets magma']],
  sunpetal: [['greenreach', 'On the grass']], dunebloom: [['saltdunes', 'On the sand']], frostcap: [['frostmere', 'On the snow']], mirebell: [['mirewood', 'On the mire grass']], glowmoss: [['underdeep', 'On cave floors']], emberroot: [['ashen', 'On cave floors']],
};
export const growsIn = (place) => Object.entries(GROWS).flatMap(([k, l]) => l.filter(([p]) => p === place).map(([, say]) => [k, say]));

/** The chests, by the table each is filled from: [a page of Places, its name]. */
export const CHESTS = { cave: ['underdeep', 'Chests in the upper caves'], deep: ['underdeep', 'Chests in the deep caves'], ruin: ['ruins', 'Chests in the buried ruins'], tower: ['tower', 'The chest in the sunken tower'], sky: ['isles', 'Chests on the sky isles'], ash: ['ashen', 'Chests in the Ashen Depths'] };
export const WATERS = { surface: ['lake', 'Lakes on the surface'], frost: ['frozen', 'Water in Frostmere'], mire: ['mirewood', 'Water in the Mirewood'], deep: ['underdeep', 'Water in the deep'] };
export const span = (a, b) => (a === b ? String(a) : `${a} to ${b}`);
const BOSS = { hart: [['coin', E.HART.COINS], ['hart_antler', E.HART.ANTLERS]], blightheart: [['coin', E.BLIGHT.COINS], ['blightsteel', E.BLIGHT.STEEL]], wyrm: [['coin', E.WYRM.COINS], ['wyrm_scale', E.WYRM.SCALES]] };
/** What a creature leaves: [[item, how many, how often]]. */
export function leaves(id) {
  if (BOSS[id]) return BOSS[id].map(([k, n]) => [k, String(n), 'Every time']);
  const m = E.MOBS[id], l = [];
  if (m.coin) l.push(['coin', span(...m.coin), 'Every time']);
  if (m.drop) l.push([m.drop[0], '1', `1 time in ${m.drop[1]}`]);
  return l;
}
const oddsOf = (l) => l.reduce((t, r) => t + r[1], 0);
/** Everywhere an item can be had. */
export function from(k) {
  const recipes = E.RECIPES.filter((r) => r.out === k), combo = E.COMBOS.find((c) => c.out === k);
  return {
    recipes, combo,
    start: (START_KIT.find(([q]) => q === k) || [])[1] || 0,
    grows: GROWS[k] || [],
    sold: E.STOCK.filter((q) => q.k === k),
    chests: Object.entries(TABLES).flatMap(([t, rows]) => rows.filter((r) => r[0] === k).map(([, lo, hi, odds]) => ({ t, n: span(lo, hi), odds }))),
    creatures: Object.keys(E.MOBS).filter((m) => !E.MOBS[m].part).flatMap((m) => leaves(m).filter((r) => r[0] === k).map(([, n, often]) => ({ m, n, often }))),
    waters: Object.entries(E.CATCH).flatMap(([w, rows]) => rows.filter((r) => r[0] === k).map((r) => ({ w, odds: Math.round(r[1] * 100 / oddsOf(rows)) }))),
    raid: k === 'coin' ? E.RAID.COINS : (E.RAID.LOOT.find(([q]) => q === k) || [])[1] || 0,
  };
}
/** What an item goes into. */
export const into = (k) => E.RECIPES.filter((r) => r.need.some(([q]) => q === k));
/** Items no recipe, chest, creature, shop, water or place gives (the test wants none). */
export const nowhere = () => Object.keys(ITEMS).filter((k) => { const f = from(k); return !(f.recipes.length || f.combo || f.start || f.grows.length || f.sold.length || f.chests.length || f.creatures.length || f.waters.length || f.raid) && k !== 'chest'; });
export const bare = () => Object.keys(ITEMS).filter((k) => !text(k));

export const SETS = Object.keys(SET_BONUS).map((id) => { const pieces = Object.keys(ITEMS).filter((k) => ITEMS[k].set === id); return { id, pieces, name: name(pieces.find((k) => ITEMS[k].armour === 'chest')).replace(/ (mail|breastplate)$/, ''), bonus: SET_BONUS[id], all: pieces.reduce((n, k) => n + ITEMS[k].def, 0) + SET_BONUS[id] }; });
/** The ore a metal is, the bar, and the pick that breaks it: in the order they come. */
export const TIERS = [
  { ore: 'copperleaf', bar: 'copper_bar', pick: 'pick_copper', needs: 'pick_worn' }, { ore: 'ironbark', bar: 'iron_bar', pick: 'pick_iron', needs: 'pick_copper' },
  { ore: 'moonsilver', bar: 'moon_bar', pick: 'pick_moon', needs: 'pick_iron' }, { ore: 'emberite', bar: 'ember_bar', pick: 'pick_ember', needs: 'pick_moon' }, { ore: 'blightsteel', bar: 'blightsteel', pick: 'pick_blight', needs: null },
];
export { START_KIT, SET_BONUS, TABLES, KINDS, WORTH };
