// flatlands/js/tiles.js — Flatlands' terrain: what a cell of the world can be. (Plans/FLATLANDS_PLAN.md section 2)
//
// The world is three layers of the same size:
//   tiles    a cell is `kind | shape << 8`: what stands there, and how a hammer has cut it
//   walls    a background wall kind (0 = open sky or open cave behind)
//   liquid   `kind << 4 | level`: water, magma or honeysap, level 1 .. 8 (0 = dry)
// People, creatures, dropped items and chests' contents are not tiles: they live in the engine's own lists.
export const T = 16;   // a tile, in pixels

// ---------------------------------------------------------------- shapes (a hammer's work, and the soft edges of hills)
export const FULL = 0;
export const SLOPE_R = 1;   // rises to the right:  /|   its top is at the tile's bottom on the left, its top on the right
export const SLOPE_L = 2;   // rises to the left:   |\
export const HALF = 3;      // the bottom half
export const kindOf = (c) => c & 255;
export const shapeOf = (c) => (c >> 8) & 7;
export const cell = (kind, shape = FULL) => kind | (shape << 8);

// ---------------------------------------------------------------- kinds
// solid   a body stops at it          tier   the pick it asks (0 the starting pick .. 5; 9 = no pick breaks it)
// hard    work to mine it (a pick does its power in work every tick)
// light   what it gives off (0 .. 255)        falls  it drops when nothing holds it up (sand)
// slip    ice: feet barely grip        soil   grass, snow and the like: soft ground a hill is shaped from
// furn    made and set down (a hammer takes it up in one blow)        station   what can be crafted beside it
const DEF = [
	// key, name, { ... }
	['air', 'Air', {}],
	['dirt', 'Dirt', { solid: 1, hard: 30, soil: 1 }],
	['grass', 'Grass', { solid: 1, hard: 30, soil: 1, drop: 'dirt' }],
	['stone', 'Stone', { solid: 1, hard: 70 }],
	['sand', 'Sand', { solid: 1, hard: 24, soil: 1, falls: 1 }],
	['sandstone', 'Sandstone', { solid: 1, hard: 60 }],
	['snow', 'Snow', { solid: 1, hard: 24, soil: 1 }],
	['ice', 'Ice', { solid: 1, hard: 50, slip: 1 }],
	['mud', 'Mud', { solid: 1, hard: 30, soil: 1 }],
	['miregrass', 'Mire grass', { solid: 1, hard: 30, soil: 1, drop: 'mud' }],
	['witherturf', 'Withered turf', { solid: 1, hard: 40, soil: 1, tier: 1 }],
	['witherstone', 'Witherstone', { solid: 1, hard: 110, tier: 1 }],
	['ash', 'Ash', { solid: 1, hard: 30, soil: 1, falls: 1 }],
	['cinder', 'Cinderrock', { solid: 1, hard: 140, tier: 2 }],
	['cloud', 'Cloud', { solid: 1, hard: 20 }],
	['brick', 'Old brick', { solid: 1, hard: 120, tier: 1 }],
	['bedrock', 'Bedrock', { solid: 1, hard: 0, tier: 9 }],
	['glassrock', 'Glassrock', { solid: 1, hard: 160, tier: 2 }],
	['copperleaf', 'Copperleaf ore', { solid: 1, hard: 90, ore: 1 }],
	['ironbark', 'Ironbark ore', { solid: 1, hard: 130, tier: 1, ore: 2 }],
	['moonsilver', 'Moonsilver ore', { solid: 1, hard: 180, tier: 2, ore: 3, light: 60 }],
	['emberite', 'Emberite ore', { solid: 1, hard: 230, tier: 3, ore: 4, light: 110 }],
	['crystal', 'Crystal', { solid: 1, hard: 80, light: 170 }],
	['plank', 'Wood', { solid: 1, hard: 40, drop: 'wood' }],
	// ---- not solid
	['log', 'Tree trunk', { hard: 60, plant: 1, drop: 'wood' }],
	['leaves', 'Leaves', { hard: 6, plant: 1, drop: '' }],
	['cactus', 'Cactus', { hard: 30, plant: 1 }],
	['vine', 'Vine', { hard: 6, climb: 1, plant: 1 }],
	['platform', 'Platform', { hard: 20, plat: 1 }],
	['rope', 'Rope', { hard: 10, climb: 1 }],
	['torch', 'Torch', { hard: 4, light: 230 }],
	['chest', 'Chest', { hard: 60, thing: 1 }],
	['shard', 'Life shard', { hard: 60, thing: 1, light: 120 }],
	['star', 'Mana star', { hard: 60, thing: 1, light: 150 }],
	['heart', 'Blight heart', { hard: 0, tier: 9, thing: 1, light: 90 }],
	// ---- stage 2: what is made (appended, so the ids above never move)
	['glass', 'Glass', { solid: 1, hard: 20 }],
	['stonebrick', 'Stone brick', { solid: 1, hard: 90 }],
	['sandbrick', 'Sandstone brick', { solid: 1, hard: 80 }],
	['snowbrick', 'Snow brick', { solid: 1, hard: 50 }],
	['icebrick', 'Ice brick', { solid: 1, hard: 60 }],
	['mudbrick', 'Mud brick', { solid: 1, hard: 60 }],
	['cinderbrick', 'Cinder brick', { solid: 1, hard: 150, tier: 2 }],
	['copperblock', 'Copperleaf block', { solid: 1, hard: 100 }],
	['ironblock', 'Ironbark block', { solid: 1, hard: 140, tier: 1 }],
	['door', 'Door', { solid: 1, hard: 40, furn: 1 }],
	['door_open', 'Open door', { hard: 40, furn: 1, drop: 'door' }],
	['workbench', 'Workbench', { hard: 40, furn: 1, station: 'workbench' }],
	['furnace', 'Furnace', { hard: 80, furn: 1, station: 'furnace', light: 130 }],
	['anvil', 'Anvil', { hard: 100, furn: 1, station: 'anvil' }],
	['table', 'Table', { hard: 40, furn: 1 }],
	['chair', 'Chair', { hard: 30, furn: 1 }],
	['bed', 'Bed', { hard: 40, furn: 1 }],
	['lantern', 'Lantern', { hard: 20, furn: 1, light: 245 }],
	['candle', 'Candle', { hard: 6, furn: 1, light: 180 }],
	['campfire', 'Campfire', { hard: 30, furn: 1, light: 240 }],
	['crystaltorch', 'Crystal torch', { hard: 4, light: 250 }],
	['ladder', 'Ladder', { hard: 20, climb: 1 }],
	['chain', 'Chain', { hard: 30, climb: 1 }],
	['fence', 'Fence', { hard: 20, furn: 1 }],
	['beam', 'Wooden beam', { hard: 30, furn: 1 }],
	['bookshelf', 'Bookshelf', { hard: 40, furn: 1 }],
	['bench', 'Bench', { hard: 30, furn: 1 }],
	['sign', 'Sign', { hard: 20, furn: 1 }],
	['barrel', 'Barrel', { hard: 40, furn: 1 }],
	['stoneplatform', 'Stone platform', { hard: 40, plat: 1 }],
	['glassplatform', 'Glass platform', { hard: 16, plat: 1 }],
	// ---- stage 5: herbs (gathered with Use, whatever is in hand), and the pot they are brewed in
	['sunpetal', 'Sunpetal', { hard: 4, plant: 1, herb: 1 }],
	['dunebloom', 'Dunebloom', { hard: 4, plant: 1, herb: 1 }],
	['frostcap', 'Frostcap', { hard: 4, plant: 1, herb: 1 }],
	['mirebell', 'Mirebell', { hard: 4, plant: 1, herb: 1 }],
	['glowmoss', 'Glowmoss', { hard: 4, plant: 1, herb: 1, light: 70 }],
	['emberroot', 'Emberroot', { hard: 4, plant: 1, herb: 1, light: 50 }],
	['pot', 'Brewing pot', { hard: 40, furn: 1, station: 'pot' }],
	// ---- the Turning: an ore that shows in the stone once the Ashen Wyrm is slain
	['dawnstone', 'Dawnstone ore', { solid: 1, hard: 260, tier: 4, ore: 5, light: 140 }],
];
export const KINDS = DEF.map(([key, name, o], id) => Object.freeze({ id, key, name, solid: 0, hard: 0, tier: 0, light: 0, falls: 0, slip: 0, soil: 0, ore: 0, plant: 0, climb: 0, plat: 0, thing: 0, furn: 0, herb: 0, station: '', drop: key, ...o }));
/** Kind ids by key: K.stone, K.grass ... */
export const K = Object.freeze(Object.fromEntries(KINDS.map((k) => [k.key, k.id])));
export const AIR = 0;

const SOLID = new Uint8Array(256); for (const k of KINDS) SOLID[k.id] = k.solid;
/** Does a body stop at this cell (whatever its shape)? */
export const isSolid = (c) => SOLID[c & 255] === 1;
export const isFullSolid = (c) => SOLID[c & 255] === 1 && ((c >> 8) & 7) === FULL;
export const isClimb = (c) => KINDS[c & 255].climb === 1;
export const isPlatform = (c) => KINDS[c & 255].plat === 1;
export const info = (c) => KINDS[c & 255];

/**
 * How far below a cell's top edge its solid part begins, at `lx` pixels from its left (0 .. 15): 0 for a full block,
 * 8 for a half, the slope's line for a slope. 16 = nothing here at that column. (Shapes are solid from that line down.)
 */
export function topAt(c, lx) {
	if (SOLID[c & 255] !== 1) return T;
	const s = (c >> 8) & 7;
	return s === FULL ? 0 : s === HALF ? T >> 1 : s === SLOPE_R ? T - 1 - lx : lx;
}

// ---------------------------------------------------------------- background walls
export const WALLS = Object.freeze(['none', 'dirt', 'stone', 'sandstone', 'ice', 'mud', 'wither', 'ash', 'brick', 'plank', 'stonebrick', 'glass', 'sandbrick']);
export const WL = Object.freeze(Object.fromEntries(WALLS.map((k, i) => [k, i])));

// ---------------------------------------------------------------- liquids
export const WATER = 1, MAGMA = 2, HONEYSAP = 3, FULL_LEVEL = 8;
export const liquid = (kind, level = FULL_LEVEL) => (kind << 4) | level;
export const liquidKind = (v) => v >> 4;
export const liquidLevel = (v) => v & 15;
