// rules3.js — Deepvein's rules from number 3 on (Plans/DEEPVEIN_PLAN.md, stage 2). engine.js hands every run begun since
// then to this file; rules1.js holds the ones before, frozen. Pure: a run is its seed and its actions.
//
// What changed from rules 1:
//   * DIGGING ON. Reaching the target does not end the level. {t:'up'} goes up (paid, to the shop); every dig after the
//     target puts coins in the haul, which gas empties. Out of digs, or no ore left: the level ends by itself. So does
//     the last level at its target: no shop comes after it, so there is nothing to dig on for.
//   * FOUR LAYERS of two levels, each with 3 shapes (LAYOUTS) the seed picks from and may mirror:
//       1 Topsoil      as rules 1
//       2 Limestone    pillars: solid tiles. They cannot be dug and hide nothing, and a free pocket stops at them. An open
//                      tile in a pillar's shadow (beside one) shows a single number, gas and ore added together
//       3 Basalt       hard rock: the first dig only cracks it, and shows whether gas is inside; the second opens it
//       4 Crystal Deep dark: every open tile shows the single number, but for tiles that are lit. The tiles beside the
//                      entrance are lit, and a free pocket lights itself and the tiles beside it
//   * Digs, targets, gas and ore are set level by level.
// Rules 4 (stage 4): BOSS WALLS. Each layer's second level is a boss (BOSSES), known from the start of the layer; it pays
// more, and the shop after it is sure to have a charm. '~' in a wall is a tile a boss took (under water, buried,
// swallowed): what it held is lost, and it counts for nothing.
// Rules 5 (stage 5): THE TOOL BELT. 4 places for any mix of TOOLS, dynamite among them; using one costs no dig. Out of digs
// is not the end while a tool on the belt could still dig. The shop has one offer more, and sells Assay Papers too.
// Rules 6 (stage 6): CHARMS THAT DO SOMETHING. Six that were only a bonus have a mechanic of their own (CHARMS6), and there
// are 13 new ones: six that read the wall, seven about the run of ore. S.kit is what they remember.
// Rules 7 (stage 7): FORTY CHARMS, in three rarities. 16 more (CHARMS7): on ore, gas and lamps, digs and tools, the shop. One of
// them, the Apprentice, does what the charm above it does (num counts how often a charm works).
// A change to any number or rule here needs the next rules number: gate it on S.rev, and leave what older numbers do.
//
// The record's letters are rules 1's ('d'+tile, 'k'+tile, 'b'+offer, 'x', 's'+charm, 'n') and 'u': go up;
// from rules 5 't'+tool(+tile): use a tool (dynamite stays 'k'+tile), 'o'+place: sell a tool;
// from rules 6 'w'+tile: ask the Dowsing Rod, 'y'+tile: the Surveyor opens a tile;
// from rules 7 'z': the Night Shift sells a dig, 'm': the Apprentice moves up one place.
import { LEVELS, W, H, TILES, LAMPS, MAX_LAMPS, MAX_CHARMS, OFFERS, REROLL, ENTRANCE, ORES, CHARMS, GOODS, STARS, NEAR, hash, cleanSeed, fmt } from './rules1.js';

export const FIRST_REV = 3;
/** Digs and targets by level, as rules 8 have them. Only the normal walls ask these targets: a boss wall has its boss's (BOSS_TARGETS). */
export const DIGS = Object.freeze([11, 11, 7, 9, 12, 12, 8, 9]);
const DIGS_7 = Object.freeze([11, 11, 9, 9, 12, 12, 9, 9]);
const TARGETS_36 = Object.freeze([130, 190, 200, 250, 660, 850, 860, 1080]);
// (those of rules 7; the ones of rules 3 to 6 were a little higher from level 2 to 7)
const TARGETS_7 = Object.freeze([130, 160, 170, 190, 640, 840, 850, 1080]);
export const TARGETS = Object.freeze([130, 160, 150, 190, 600, 840, 940, 1080]);
const GAS = Object.freeze([9, 11, 11, 12, 14, 15, 14, 15]);
const ORE_MIX = Object.freeze(['cccccccccccss', 'cccccccccssg', 'cccccccsssgg', 'ccccccssssgg', 'cccccssssggggm', 'ccccsssssggggm', 'cccssssgggggmm', 'ccsssssgggggmm']);
export const oreCount = (level) => ORE_MIX[level - 1].length;
export const gasCount = (level) => GAS[level - 1];
/** The ore a level holds, one letter each. */
export const oreMix = (level) => ORE_MIX[level - 1];
/** What an ore dug after the target adds to the haul, in coins. */
export const HAUL = Object.freeze({ c: 1, s: 1, g: 2, m: 4 });
export const BASE_PAY = 4;

// ---------- layers and shapes ----------
export const LAYERS = Object.freeze([
	{ n: 1, id: 'topsoil', name: 'Topsoil', text: 'Every open tile shows its gas and its ore' },
	{ n: 2, id: 'limestone', name: 'Limestone', text: 'Pillars cannot be dug. A tile beside one shows a single number: gas and ore together' },
	{ n: 3, id: 'basalt', name: 'Basalt', text: 'Hard rock takes two digs. The first cracks it and shows whether gas is inside' },
	{ n: 4, id: 'crystal', name: 'Crystal Deep', text: 'It is dark: a tile shows a single number, gas and ore together. Free pockets light the tiles beside them' },
].map(Object.freeze));
export const layerOf = (level) => Math.ceil(level / 2);
// 7 rows of 9: '.' plain, '#' a pillar, 'h' hard rock (ore 3 times as likely), 'o' ore 3 times as likely, 'x' gas 3 times
// as likely. {side} in a text is the side it is on, which a mirrored wall turns round.
export const LAYOUTS = Object.freeze({
	loam: { name: 'Loam', layer: 1, text: 'Ore and gas can be anywhere', map: ['.........', '.........', '.........', '.........', '.........', '.........', '.........'] },
	richfloor: { name: 'Rich Floor', layer: 1, text: 'Ore is 3 times as likely in the bottom two rows', map: ['.........', '.........', '.........', '.........', '.........', 'ooooooooo', 'ooooooooo'] },
	badair: { name: 'Bad Air', layer: 1, text: 'Gas is 3 times as likely in the lower {side} corner', map: ['.........', '.........', '......xxx', '......xxx', '......xxx', '......xxx', '......xxx'] },
	colonnade: { name: 'Colonnade', layer: 2, text: '7 pillars stand in rows', map: ['.........', '.........', '.#..#..#.', '.........', '.#..#..#.', '.........', '....#....'] },
	chambers: { name: 'Chambers', layer: 2, text: '8 pillars wall off four rooms', map: ['.........', '.........', '...#.....', '...#.....', '.##..##..', '.....#...', '.....#...'] },
	stairs: { name: 'Stairs', layer: 2, text: '7 pillars step down to the {side}', map: ['.........', '.........', '#........', '.##......', '...##....', '.....##..', '.........'] },
	ring: { name: 'Ring', layer: 3, text: '8 hard tiles in a ring. Ore is 3 times as likely in them', map: ['.........', '.........', '...hhh...', '...h.h...', '...hhh...', '.........', '.........'] },
	seam: { name: 'Seam', layer: 3, text: '8 hard tiles lie across the wall. Ore is 3 times as likely in them', map: ['.........', '.........', '.........', '.........', 'hhhh.hhhh', '.........', '.........'] },
	boulders: { name: 'Boulders', layer: 3, text: '8 hard tiles are scattered about. Ore is 3 times as likely in them', map: ['.........', 'h.......h', '.........', '..h...h..', '.........', 'h...h...h', '....h....'] },
	geode: { name: 'Geode', layer: 4, text: 'Ore is 3 times as likely in the middle', map: ['.........', '.........', '.........', '...ooo...', '..ooooo..', '...ooo...', '.........'] },
	hollow: { name: 'Hollow', layer: 4, text: 'Ore and gas can be anywhere', map: ['.........', '.........', '.........', '.........', '.........', '.........', '.........'] },
	fissure: { name: 'Fissure', layer: 4, text: 'Gas is 3 times as likely along a crack that runs down to the {side}', map: ['.........', '.........', 'xx.......', '.xxx.....', '...xxx...', '.....xxx.', '.......xx'] },
});
const mapOf = (id, flip) => LAYOUTS[id].map.map((r) => (flip ? [...r].reverse().join('') : r)).join('');
/** The letters of a wall's shape, tile by tile (what LAYOUTS' maps say). */
export const shapeMap = (V) => mapOf(V.layout, V.flip);
export const shapeText = (V) => LAYOUTS[V.layout].text.replace('{side}', V.flip ? 'left' : 'right');

// ---------- boss walls ----------
export const BOSS_REV = 4;
export const BOSS_PAY = 5, BOSS_CHARM = 6;   // the shop after a boss has a charm of this price or more
export const FLOOD_EVERY = 4, CREEP_EVERY = 4, SLEEP = 5, BLAST_NOISE = 3, SEEN = 6, FOOLS = 4;
// from: the first level it can be on (the ones from 8 are the last level's). mul: what the boss level's target
// (BOSS_TARGETS) is multiplied by.
// (Levels 4 and 8 were where most careful runs ended: rules 6 ask a little less there.)
export const BOSS_TARGETS = Object.freeze({ 2: 150, 4: 160, 6: 960, 8: 980 });
const BOSS_TARGETS_7 = Object.freeze({ 2: 150, 4: 170, 6: 980, 8: 1020 });
const TARGETS_6 = Object.freeze({ 2: 200, 4: 215, 6: 1050, 8: 1000 });
const TARGETS_TO5 = Object.freeze({ ...TARGETS_6, 4: 250, 8: 1080 });
export const BOSSES = Object.freeze({
	seam: { name: 'The Narrow Seam', from: 2, mul: 1.1, text: 'You can only dig tiles that touch an open one' },
	store: { name: 'The Company Store', from: 2, mul: 1, text: 'Every dig costs 1 coin. With no coins, a dig costs 2 digs' },
	fools: { name: 'Fool’s Gold', from: 2, mul: 1.05, text: FOOLS + ' tiles count as ore in the numbers. They are worth nothing, and end your run of ore' },
	flood: { name: 'The Flood', from: 2, mul: 1.1, text: 'Every ' + FLOOD_EVERY + ' digs the lowest dry row goes under water. What is still hidden there is lost' },
	cavein: { name: 'The Cave-In', from: 4, mul: 1.1, text: 'An empty dig, or gas, buries one closed tile beside it. What it held is lost' },
	blackout: { name: 'The Blackout', from: 4, mul: 1, text: 'Only the ' + SEEN + ' newest tiles with numbers can be read' },
	fault: { name: 'The Fault Line', from: 4, mul: 1, text: 'Each half of the wall has its own target, and you must reach both. The middle column counts for both' },
	creep: { name: 'The Creeping Gas', from: 6, mul: 1.1, text: 'Every ' + CREEP_EVERY + ' digs one hidden gas moves to a tile beside it, and the numbers change' },
	sleeper: { name: 'The Sleeper', from: 8, mul: 1, text: 'A dig makes 1 noise, dynamite or a drill ' + BLAST_NOISE + '. At ' + SLEEP + ' it wakes and swallows the row with the most closed tiles' },
	longdark: { name: 'The Long Dark', from: 8, mul: 1.45, text: 'A tile shows how much gas is beside it, but of ore only whether there is some' },
	heart: { name: 'The Heart of the Mountain', from: 8, mul: 1.1, text: 'You must find the Heart as well as reach the target. Every open tile shows how many steps away it is' },
});
/** The boss of a level, '' where there is none: the same for the same seed. No boss comes twice in a run. */
export function bossFor(seed, level) {
	if (level % 2 || level < 2 || level > LEVELS) return '';
	const met = []; for (let l = 2; l < level; l += 2) met.push(bossFor(seed, l));
	const pool = Object.keys(BOSSES).filter((k) => (level === LEVELS ? BOSSES[k].from === LEVELS : BOSSES[k].from <= level) && !met.includes(k));
	return pool[Math.floor(next(hash('boss:' + seed + ':' + level))[1] * pool.length)];
}

// ---------- the tool belt ----------
export const BELT_REV = 5;
export const BELT = 4, BELT_OFFERS = 4, DRILL = 4, COFFEE = 3;
// aim: does it need a tile? (Their order is the record's: new ones go at the end.)
export const TOOLS = Object.freeze({
	dynamite: { id: 'dynamite', name: 'Dynamite', price: 4, aim: true, text: GOODS.dynamite.text },
	flare: { id: 'flare', name: 'Flare', price: 3, aim: true, text: 'Shows what one closed tile holds, without digging it' },
	drill: { id: 'drill', name: 'Drill', price: 5, aim: true, text: 'Digs a tile and the ' + (DRILL - 1) + ' below it, one by one, hard rock too. Ore scores with your run of ore. It stops at gas and shows it' },
	sandbag: { id: 'sandbag', name: 'Sandbags', price: 3, aim: true, text: 'Cover a tile and every tile touching it. Gas you dig there puts out no lamp and breaks nothing' },
	timber: { id: 'timber', name: 'Timber', price: 3, aim: false, text: 'Your next empty dig does not break your run of ore' },
	sifter: { id: 'sifter', name: 'Sifter', price: 2, aim: true, text: 'Counts the ore still hidden in the row and in the column of a tile' },
	coffee: { id: 'coffee', name: 'Coffee', price: 3, aim: false, text: '+' + COFFEE + ' digs on this wall' },
});
const TOOL_IDS = Object.keys(TOOLS);
/** Assay Papers: each raises one kind of ore for the run. */
export const PAPERS = Object.freeze(Object.fromEntries([['c', 10], ['s', 15], ['g', 25], ['m', 40]].map(([ore, chips]) => ['assay_' + ore, { id: 'assay_' + ore, ore, chips, name: ORES[ore].name + ' Papers', price: 4, text: ORES[ore].name + ' is worth +' + chips + ' Chips, for the run' }])));
const CHARMS5 = Object.freeze({ ...CHARMS, blaster: { ...CHARMS.blaster, text: '+1 dynamite at the start of every level, if the belt has room' } });
// ---------- the charms of rules 6 ----------
export const CHARM_REV = 6;
export const MULE = 4, GEO_CHIPS = 15, WIND = 4, VEIN = 2, RUNG = 2, FAITH = 4, PICK = 4;
const CHARMS6 = Object.freeze(Object.fromEntries([
	['canary', 'Canary', 6, CHARMS.canary.text],
	['geologist', 'Geologist', 5, 'An ore scores +' + GEO_CHIPS + ' Chips for each gas touching it, found or not'],
	['pack', 'Mule', 6, 'Up to ' + MULE + ' digs you did not use come along to the next wall'],
	['prospector', 'Prospector', 7, CHARMS.prospector.text],
	['copper', 'Copper Top', 5, 'Copper scores the Chips of every open Copper connected to it, too'],
	['lucky', 'Lucky Strike', 6, CHARMS.lucky.text],
	['steady', 'Steady Hands', 7, CHARMS.steady.text],
	['cutter', 'Gem Cutter', 7, 'Gold and Gems score at your best Mult of the wall, even one you reach after them'],
	['lastdig', 'Last Light', 6, CHARMS.lastdig.text],
	['blaster', 'Blaster', 6, 'Ore opened by dynamite scores with your run of ore, and adds to it'],
	['piggy', 'Piggy Bank', 4, 'Takes 1 coin at the start of each wall. Sold, it gives back double, and 1 coin more for each boss beaten with it'],
	['oldmap', 'Old Map', 4, 'Each wall starts with the ore of one row and one column counted'],
	['loupe', 'Loupe', 6, 'An open tile also shows the best kind of ore touching it'],
	['rod', 'Dowsing Rod', 5, 'Once a wall, point at an open tile: it says how many steps away the nearest hidden Gold or Gem is'],
	['echo', 'Echo', 5, 'When you open a free pocket, one hidden ore somewhere on the wall is shown'],
	['moth', 'Moth', 5, 'An empty dig shows every gas touching that tile'],
	['surveyor', 'Surveyor', 6, 'Before your first dig on a wall, open one tile for free. Gas can’t be there'],
	['wind', 'Second Wind', 6, 'When a run of ' + WIND + ' or more breaks, your next ore starts at half of it'],
	['strongbox', 'Strongbox', 7, 'Your run of ore waits in it when you go up. The first ore of the next wall scores with all of it, once'],
	['vein', 'Follow the Vein', 6, 'An ore touching the last ore you dug counts as ' + VEIN + ' in your run'],
	['ladder', 'Ladder', 7, 'Each step up from the ore before (Copper, Silver, Gold, Gem) adds ' + RUNG + ' Mult. A step down starts again'],
	['faith', 'Blind Faith', 5, 'An ore with no open tile beside it counts as ' + FAITH + ' in your run'],
	['echopick', 'Echoing Pick', 8, 'Every fourth ore in a run scores twice'],
	['patience', 'Patience', 5, 'Each empty dig makes your next ore count 1 more in your run'],
].map(([id, name, price, text]) => [id, Object.freeze({ id, name, price, text })])));
// ---------- the charms of rules 7 ----------
export const FORTY_REV = 7;
export const COLLECT = 5, BONES = 2, CANDLE = 1, LAST = 2, NIGHT = 3, NIGHT_COST = 2, SHAFT = 3, SHAFT_DIGS = 1, MIRROR = 5, BOOT = 3, FOREMAN = 2, FOREMAN_HAUL = 3;
/** Some charms of rules 6 won too many runs alone (Geologist, Lucky Strike, Patience, Strongbox, Prospector, Ladder), and the
 *  Echoing Pick too few: their numbers by the rules. */
export const luckOf = (rev) => (rev >= FORTY_REV ? 2 : 3), geoOf = (rev) => (rev >= FORTY_REV ? 10 : GEO_CHIPS), patienceOf = (rev) => (rev >= FORTY_REV ? 1 : Infinity), pickOf = (rev) => (rev >= FORTY_REV ? 3 : PICK);
const TOLD7 = {
	geologist: 'An ore scores +' + geoOf(FORTY_REV) + ' Chips for each gas touching it, found or not',
	lucky: 'The first ore of a level scores x' + luckOf(FORTY_REV) + ' Mult',
	strongbox: 'Half your run of ore waits in it when you go up. The first ore of the next wall scores with it, once',
	patience: 'After an empty dig, your next ore counts ' + patienceOf(FORTY_REV) + ' more in your run',
	ladder: 'Each step up from the ore before (Copper, Silver, Gold, Gem) adds ' + RUNG + ' Mult. Any other ore starts again',
	prospector: 'From the third ore in a run on, each adds 2 Mult, not 1',
	echopick: 'Every third ore in a run scores twice',
};
/** What a rarity is: its name, and how often a charm in the shop is one (in 100). */
export const RARITIES = Object.freeze({ common: { name: 'Common', odds: 50 }, uncommon: { name: 'Uncommon', odds: 38 }, rare: { name: 'Rare', odds: 12 } });
export const rarityOf = (price) => (price >= 8 ? 'rare' : price >= 6 ? 'uncommon' : 'common');
const CHARMS7 = Object.freeze(Object.fromEntries([
	...Object.values(CHARMS6).map((c) => [c.id, c.name, ['strongbox', 'prospector', 'ladder'].includes(c.id) ? 8 : c.price, TOLD7[c.id] || c.text]),
	['twin', 'Twin Lodes', 6, 'An ore of the same kind as the ore dug before it scores the Chips of both'],
	['magpie', 'Magpie', 5, 'Gold and Gems also score all the Silver found on this wall'],
	['collector', 'Collector', 5, 'Find every kind of ore a wall holds: ' + COLLECT + ' coins and a Flare'],
	['fossil', 'Fossil Hunter', 6, 'Each wall hides a fossil. Open a tile touching it to find it: for ' + BONES + ', the next shop gives you a Rare charm'],
	['bottle', 'Bottled Gas', 5, 'The first gas you dig into on each wall becomes a Dynamite, if the belt has room. It still costs the lamp'],
	['candle', 'Candle', 6, 'Gas takes one more dig instead of a lamp, while you have one'],
	['lastlamp', 'Last Lamp', 5, 'On your last lamp, every ore counts ' + LAST + ' more in your run'],
	['firedamp', 'Firedamp', 6, 'Gas caught in a dynamite blast explodes too, and opens every tile touching it'],
	['pony', 'Pit Pony', 6, 'Once a wall, a dig that would hit gas stops: the gas is shown and no lamp goes out. Your run of ore ends'],
	['night', 'Night Shift', 4, 'Out of digs, you can buy more: ' + NIGHT_COST + ' coins each, up to ' + NIGHT + ' a wall'],
	['shaft', 'Straight Shaft', 6, 'The third ore you find in a row or a column, and every one after it, gives back the dig'],
	['mirror', 'Mirror', 8, 'Every fifth dig also digs the tile on the opposite side of the wall. Gas there does nothing'],
	['tinker', 'Tinker', 8, 'The first tool you use on each wall is not used up'],
	['boot', 'Old Boot', 4, 'Does nothing. It sells for ' + BOOT + ' coins more after every wall'],
	['foreman', 'Foreman', 6, 'The haul pays x' + FOREMAN_HAUL + ', but gas costs ' + FOREMAN + ' lamps while you dig on'],
	['apprentice', 'Apprentice', 9, 'Does what the charm above it does'],
].map(([id, name, price, text]) => [id, Object.freeze({ id, name, price, text, rarity: rarityOf(price) })])));
// ---------- rules 8: the charms that showed no gain do a little more ----------
export const TUNED_REV = 8;
export const NEAR_ROD = 2, FIND = 2;
const tuned = (rev) => rev >= TUNED_REV;
/** What a Piggy Bank pays for each coin and each boss, by the rules. */
export const piggyOf = (rev) => (tuned(rev) ? [3, 2] : [2, 1]);
/** Which ore in a row the next one is after a run of n breaks, with Second Wind (twice: with the Apprentice's too). 0: the first, as without it. */
export const windOf = (rev, n, twice = 1) => (tuned(rev) ? (n >= 2 ? Math.min(n, (n >> 1) * twice + 1) : 0) : n >= WIND ? Math.min(n, (n >> 1) * twice) : 0);
/** What a Piggy Bank holds (S: a run or a view). */
export const piggyHolds = (S) => S.kit.took * piggyOf(S.rev)[0] + S.kit.bosses * piggyOf(S.rev)[1];
const TOLD8 = {
	piggy: 'Takes 1 coin at the start of each wall. Sold, it gives back triple, and ' + piggyOf(TUNED_REV)[1] + ' coins more for each boss beaten with it',
	rod: 'Once a wall, point at an open tile: it says how many steps away the nearest hidden Gold or Gem is, and shows any within ' + NEAR_ROD,
	echo: 'When a free pocket opens, and at the start of every boss wall, one hidden ore somewhere on the wall is shown',
	wind: 'When a run of 2 or more breaks, half of it stays for your next ore',
	blaster: 'Comes with a Dynamite, if the belt has room. Ore opened by dynamite scores with your run of ore, and adds to it',
	fossil: 'Each wall hides a fossil. Open a tile touching it to find it, for ' + FIND + ' coins. For ' + BONES + ' fossils, the next shop gives you a Rare charm',
	shaft: 'An ore in the same column as one you found before gives back the dig',
};
const CHARMS8 = Object.freeze(Object.fromEntries(Object.values(CHARMS7).map((c) => [c.id, TOLD8[c.id] ? Object.freeze({ ...c, text: TOLD8[c.id] }) : c])));
/** What the Apprentice can do a second time (the other charms have nothing to do twice). */
export const COPIES = Object.freeze(['canary', 'geologist', 'pack', 'prospector', 'copper', 'lucky', 'lastdig', 'oldmap', 'echo', 'wind', 'strongbox', 'vein', 'ladder', 'faith', 'echopick', 'patience', 'twin', 'magpie', 'collector', 'bottle', 'lastlamp', 'pony', 'night', 'tinker']);
/** The charm the Apprentice of a run (or a view) does again, '' for none. */
export const copied = (S) => { const i = S.charms.indexOf('apprentice'), id = i > 0 ? S.charms[i - 1] : ''; return COPIES.includes(id) ? id : ''; };
/** How often a charm works: 0 not held, 1, or 2 with the Apprentice under it. */
export const num = (S, id) => (S.charms.includes(id) ? (copied(S) === id ? 2 : 1) : 0);
/** The Mult that n ores before this one in the run add (S: a run or a view). The Prospector doubles it; under rules 7 only from the third ore on. */
export const runMult = (S, n) => n + num(S, 'prospector') * (S.rev >= FORTY_REV ? Math.max(0, n - 1) : n);
/** Does the Straight Shaft give back the dig of an ore at this tile: is it the third (SHAFT) or a later one of its row or column? has(tile): is there an open ore? */
export function makesLine(at, has, rev = FORTY_REV) {
	if (tuned(rev)) return NEAR.some((_, i) => i !== at && i % W === at % W && has(i));   // (a shaft goes down: one other in the column will do)
	let row = 1, col = 1;
	for (let i = 0; i < TILES; i++) if (i !== at && has(i)) { if (((i / W) | 0) === ((at / W) | 0)) row++; if (i % W === at % W) col++; }
	return row >= SHAFT || col >= SHAFT;
}
/** The tile on the opposite side of the wall. */
export const opposite = (i) => i + W - 1 - 2 * (i % W);
/** The charms and the goods as the rules of this number have them. */
export const charmsOf = (rev) => (rev >= TUNED_REV ? CHARMS8 : rev >= FORTY_REV ? CHARMS7 : rev >= CHARM_REV ? CHARMS6 : rev >= BELT_REV ? CHARMS5 : CHARMS);
const GOODS5 = Object.freeze({ ...TOOLS, oil: GOODS.oil, bigpack: GOODS.bigpack, ...PAPERS });
export const goodsOf = (rev) => (rev >= BELT_REV ? GOODS5 : GOODS);
/** The tiles a drill goes through from this one down (a pillar stops it). isPillar(tile) */
export function drillLine(at, isPillar) { const out = []; for (let i = at; i < TILES && out.length < DRILL && !isPillar(i); i += W) out.push(i); return out; }
/** Hidden ore in each row and column a sifter was used on, as the numbers count it; null where none was. */
function sifted(S) {
	const n = (list) => list.filter((i) => S.open[i] === '0' && (isOre(S.wall[i]) || S.wall[i] === 'f')).length, line = (k, f) => Array.from({ length: k }, (_, j) => f(j));
	return { rows: line(H, (y) => (S.rows[y] === '1' ? n(line(W, (x) => y * W + x)) : null)), cols: line(W, (x) => (S.cols[x] === '1' ? n(line(H, (y) => y * W + x)) : null)) };
}

// ---------- numbers ----------
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function next(state) { const a = (state + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return [a, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; }
function roll(S) { const [a, v] = next(S.rs); S.rs = a; return v; }
const RANK = { c: 0, s: 1, g: 2, m: 3 };
const isOre = (c) => c === 'c' || c === 's' || c === 'g' || c === 'm';
const put = (s, i, c) => s.slice(0, i) + c + s.slice(i + 1);
const MID = (W - 1) / 2;   // the middle column
const steps = (a, b) => Math.max(Math.abs((a % W) - (b % W)), Math.abs(((a / W) | 0) - ((b / W) | 0)));

// ---------- the wall ----------
/** A level's wall, the same for the same seed and level: {wall: TILES letters ('.' rock, '#' pillar, '*' gas, c s g m
 *  ore), hard: '1' where the rock is hard, layout, flip}. A boss may add to it: 'f' fool's gold, 'H' the Heart. */
export function makeWall(seed, level, boss = '') {
	let st = hash('mine:' + seed + ':' + level);
	const rnd = () => { const [a, v] = next(st); st = a; return v; };
	const ids = Object.keys(LAYOUTS).filter((k) => LAYOUTS[k].layer === layerOf(level)), layout = ids[Math.floor(rnd() * ids.length)], flip = rnd() < 0.5;
	const map = mapOf(layout, flip), wall = [...map].map((c) => (c === '#' ? '#' : '.'));
	const free = []; for (let i = 0; i < TILES; i++) if (i !== ENTRANCE && !NEAR[ENTRANCE].includes(i) && wall[i] === '.') free.push(i);
	const hide = (k, likes, ok = () => true) => {
		const at = free.filter((i) => wall[i] === '.' && ok(i)), w = at.map((i) => (likes.includes(map[i]) ? 3 : 1));
		let r = Math.floor(rnd() * w.reduce((a, b) => a + b, 0)), j = 0;
		while (r >= w[j]) r -= w[j++];
		wall[at[j]] = k;
	};
	const mix = oreMix(level);
	for (let k = mix.length - 1; k >= 0; k--) hide(mix[k], 'oh', boss === 'fault' ? (i) => (k % 2 ? i % W >= MID : i % W <= MID) : undefined);
	for (let n = 0; n < gasCount(level); n++) hide('*', 'x');
	if (boss === 'fools') for (let n = 0; n < FOOLS; n++) hide('f', '');
	if (boss === 'heart') hide('H', '', (i) => steps(i, ENTRANCE) >= 4);
	return { wall: wall.join(''), hard: [...map].map((c) => (c === 'h' ? '1' : '0')).join(''), layout, flip };
}
/** How many gas and ore the closed tiles beside this one hide (fool's gold looks like ore). */
const clues = (S, i) => { let gas = 0, ore = 0; for (const j of NEAR[i]) { if (S.open[j] !== '0') continue; const c = S.wall[j]; if (c === '*') gas++; else if (isOre(c) || c === 'f') ore++; } return { gas, ore }; };
/** Does an open tile show one number (gas and ore added together)? */
export const isDim = (S, i) => (layerOf(S.level) === 4 && S.lit[i] !== '1') || NEAR[i].some((j) => S.wall[j] === '#');
/** The best ore a closed tile beside this one holds, '' if none does (the Loupe: fool's gold is none). */
const bestBeside = (S, i) => { let b = ''; for (const j of NEAR[i]) if (S.open[j] === '0' && isOre(S.wall[j]) && RANK[S.wall[j]] > (b ? RANK[b] : -1)) b = S.wall[j]; return b; };
/** What an open tile shows: {gas, ore}, or {sum} where it is dim; {gas, some} in the Long Dark, {} in the Blackout; and
 *  far: the steps to the Heart, until it is found; best: what the Loupe sees. */
export const shows = (S, i) => {
	const s = numbers(S, i);
	if (S.rev >= CHARM_REV && has(S, 'loupe') && ('gas' in s || 'sum' in s)) { const best = bestBeside(S, i); if (best) s.best = best; }
	return s;
};
const numbers = (S, i) => {
	const c = clues(S, i);
	if (S.boss === 'blackout' && c.gas + c.ore + NEAR[i].filter((j) => S.open[j] === '0').length && !S.seen.slice(-SEEN).includes(i)) return {};
	if (S.boss === 'longdark') return { gas: c.gas, some: c.ore > 0 };
	const n = isDim(S, i) ? { sum: c.gas + c.ore } : c;
	return S.boss === 'heart' && !S.heart ? { ...n, far: steps(i, S.wall.indexOf('H')) } : n;
};

// ---------- a run ----------
const has = (S, id) => S.charms.includes(id);
export const digsFor = (S) => (S.rev >= TUNED_REV ? DIGS : DIGS_7)[S.level - 1] + S.pack + (has(S, 'pack') ? (S.kit ? S.kit.spare : 3) : 0);
export const targetOf = (level, boss, rev = TUNED_REV) => (boss ? Math.round((rev >= TUNED_REV ? BOSS_TARGETS : rev >= FORTY_REV ? BOSS_TARGETS_7 : rev >= CHARM_REV ? TARGETS_6 : TARGETS_TO5)[level] * BOSSES[boss].mul / 20) * 20 : (rev >= TUNED_REV ? TARGETS : rev >= FORTY_REV ? TARGETS_7 : TARGETS_36)[level - 1]);
export const target = (S) => targetOf(S.level, S.boss, S.rev);
export const rerollCost = (S) => REROLL + S.rerolls;
export const starsFor = (S) => { const cleared = S.phase === 'won' ? LEVELS : S.level - 1; return cleared * STARS.PER_LEVEL + (S.phase === 'won' ? STARS.WIN : 0); };
/** What an ore is worth before Mult, in a run (or the view of one). From rules 6 charms add to it by where it lies (tileChips). */
export const oreChips = (S, c) => { let n = ORES[c].chips; if (S.rev >= CHARM_REV) return n + S.assay[c]; if (c === 'c' && has(S, 'copper')) n = 40; if (S.assay) n += S.assay[c]; if ((c === 'g' || c === 'm') && has(S, 'cutter')) n *= 2; if (has(S, 'geologist')) n += 15; return n; };
/** The open Copper a tile is connected to, itself left out. */
export function copperBeside(S, at) {
	const met = new Set([at]), stack = [at];
	while (stack.length) for (const j of NEAR[stack.pop()]) if (!met.has(j) && S.wall[j] === 'c' && S.open[j] === '1') { met.add(j); stack.push(j); }
	met.delete(at);
	return [...met];
}
function tileChips(S, c, i) {
	let n = oreChips(S, c);
	if (S.kit) {
		n += num(S, 'geologist') * geoOf(S.rev) * NEAR[i].filter((j) => S.wall[j] === '*').length;
		if (c === 'c') n += num(S, 'copper') * oreChips(S, c) * copperBeside(S, i).length;
		if (RANK[c] > 1) n += num(S, 'magpie') * oreChips(S, 's') * [...S.wall].filter((w, j) => w === 's' && S.open[j] === '1').length;
	}
	return n;
}
/** Open a tile that holds nothing dangerous, and every tile around a tile with nothing beside it (a free pocket). Did it open one? */
function openFrom(S, start, opened) {
	const stack = [start];
	let pocket = false;
	while (stack.length) {
		const i = stack.pop();
		if (S.open[i] !== '0') continue;
		S.open = put(S.open, i, '1'); opened.push(i);
		const c = clues(S, i);
		if (S.wall[i] !== '.' || c.gas || c.ore) S.seen.push(i);
		if (S.wall[i] !== '.' || c.gas || c.ore) continue;
		S.lit = put(S.lit, i, '1');
		for (const j of NEAR[i]) { S.lit = put(S.lit, j, '1'); if (S.open[j] === '0' && S.wall[j] !== 'H') { stack.push(j); pocket = true; } }   // (the Heart has to be dug)
	}
	return pocket;
}
function startLevel(S) {
	S.boss = S.rev >= BOSS_REV ? bossFor(S.seed, S.level) : '';
	const m = makeWall(S.seed, S.level, S.boss);
	S.wall = m.wall; S.hard = m.hard; S.layout = m.layout; S.flip = m.flip;   // hard: '1' uncracked, '2' cracked
	S.open = [...m.wall].map((c) => (c === '#' ? '1' : '0')).join(''); S.lit = '0'.repeat(TILES);
	S.score = 0; S.digs = digsFor(S); const run = S.streak; S.streak = 0; S.ores = 0; S.gasHits = 0; S.dug = 0; S.haul = 0; S.reached = false;
	if (S.belt) { S.peek = S.bags = '0'.repeat(TILES); S.rows = '0'.repeat(H); S.cols = '0'.repeat(W); if (!S.kit && has(S, 'blaster') && S.belt.length < BELT) S.belt.push('dynamite'); }
	else if (has(S, 'blaster')) S.dynamite++;
	S.bs = hash('bossroll:' + S.seed + ':' + S.level); S.water = 0; S.noise = 0; S.heart = false; S.halves = [0, 0]; S.seen = [];
	openFrom(S, ENTRANCE, []);
	for (const j of NEAR[ENTRANCE]) S.lit = put(S.lit, j, '1');
	if (S.kit) startKit(S, run);
}
/** What the charms remember. run: the ores in the run; stored: Patience; wind: where Second Wind starts; last: the last ore dug;
 *  rung, climb: the Ladder; top: the best Mult of the wall; aside: what Gem Cutter raises with it, [tile, chips]; box: the run in the Strongbox; rod: what
 *  the Dowsing Rod said; survey: may the Surveyor still open a tile? spare: the Mule's digs; took, bosses: the Piggy Bank;
 *  rs: Echo's rolls. The last four but one outlive a wall.
 *  From rules 7 also: chips: what the last ore was worth, for Twin Lodes; set: did the Collector pay? fossil: the tile it is under (not
 *  told), bone: where it was found; pony, night, tinker: how often they were used on this wall; bones, boot: fossils found, walls the Old Boot was
 *  worn on (these two outlive a wall). */
const newKit = (rev) => ({ run: 0, stored: 0, wind: 0, last: -1, rung: -1, climb: 0, top: 1, aside: [], box: 0, rod: null, survey: false, spare: 0, took: 0, bosses: 0, rs: 0, ...(rev >= FORTY_REV ? { chips: 0, set: false, fossil: -1, bone: -1, pony: 0, night: 0, tinker: 0, bones: 0, boot: 0 } : {}) });
function startKit(S, run) {
	const k = S.kit;
	S.kit = { ...newKit(S.rev), box: num(S, 'strongbox') * (S.rev >= FORTY_REV ? run >> 1 : run), took: k.took, bosses: k.bosses, spare: k.spare, survey: has(S, 'surveyor'), rs: hash('kit:' + S.seed + ':' + S.level) };
	if (S.rev >= FORTY_REV) { S.kit.bones = k.bones; S.kit.boot = k.boot; }
	for (let n = num(S, 'oldmap'); n > 0; n--) for (const k of ['rows', 'cols']) { const free = [...S[k]].map((c, i) => i).filter((i) => S[k][i] === '0'); S[k] = put(S[k], free[Math.floor(kitRoll(S) * free.length)], '1'); }
	if (has(S, 'piggy') && S.coins > 0) { S.coins--; S.kit.took++; }
	if (S.rev >= TUNED_REV && S.boss) echo(S, []);   // (at the start of every wall it was worth 17 wins in 100)
	if (has(S, 'fossil') && S.level < LEVELS) { const under = [...S.wall].map((c, i) => i).filter((i) => S.wall[i] === '.' && S.open[i] === '0'); S.kit.fossil = under[Math.floor(kitRoll(S) * under.length)]; }
}
const kitRoll = (S) => { const [a, v] = next(S.kit.rs); S.kit.rs = a; return v; };
/** The shop from rules 5 on: nothing twice, and a tool where the thing rolled is there already. */
function beltOffers(S) {
	const out = [], taken = new Set(S.charms), beaten = !!S.boss && !S.rerolls, forty = S.rev >= FORTY_REV;
	const free0 = (ok) => Object.values(charmsOf(S.rev)).filter((c) => !taken.has(c.id) && ok(c));
	if (forty) {   // (what fossils bought: it stays there when the rest is rolled again)
		let gift = S.offers.find((o) => o && o.gift);
		if (!gift && !S.rerolls && S.kit.bones >= BONES) { const rare = free0((c) => c.rarity === 'rare'); if (rare.length) { gift = { t: 'charm', id: rare[Math.floor(roll(S) * rare.length)].id, price: 0, gift: true }; S.kit.bones -= BONES; } }
		if (gift) { out.push(gift); taken.add(gift.id); }
	}
	for (let i = 0, at = out.length; at + i < BELT_OFFERS; i++) {
		const free = free0(() => true), sure = beaten && !i, v = roll(S), r = sure ? 0 : v;
		const list = (l) => l.filter((x) => !taken.has(x.id)), one = (l) => l[Math.floor(roll(S) * l.length)];
		if (forty && r < 0.42 && free.length) {
			const kinds = Object.keys(RARITIES).filter((k) => free.some((c) => c.rarity === k) && !(sure && k === 'common'));
			let w = roll(S) * kinds.reduce((n, k) => n + RARITIES[k].odds, 0), k = 0;
			while (w >= RARITIES[kinds[k]].odds) w -= RARITIES[kinds[k++]].odds;
			const c = one(free.filter((x) => x.rarity === kinds[k])); taken.add(c.id); out.push({ t: 'charm', id: c.id, price: c.price }); continue;
		}
		if (r < 0.42 && free.length) { const c = one(sure ? free.filter((x) => x.price >= BOSS_CHARM) : free); taken.add(c.id); out.push({ t: 'charm', id: c.id, price: c.price }); continue; }
		let pool = r < 0.72 ? [] : r < 0.84 ? Object.values(PAPERS) : r < 0.93 ? [GOODS.oil] : [GOODS.bigpack];
		pool = list(pool); if (!pool.length) pool = list(Object.values(TOOLS));
		const g = one(pool); taken.add(g.id); out.push({ t: 'good', id: g.id, price: g.price });
	}
	return out;
}
function makeOffers(S) {
	if (S.belt) return beltOffers(S);
	const out = [], taken = new Set(S.charms), beaten = !!S.boss && !S.rerolls;   // (the first shop after a boss has a charm)
	for (let i = 0; i < OFFERS; i++) {
		const free = Object.values(CHARMS).filter((c) => !taken.has(c.id)), v = roll(S), sure = beaten && !i, r = sure ? 0 : v;
		if (r < 0.45 && free.length) { const from = sure ? free.filter((c) => c.price >= BOSS_CHARM) : free, c = from[Math.floor(roll(S) * from.length)]; taken.add(c.id); out.push({ t: 'charm', id: c.id, price: c.price }); }
		else if (r < 0.72) out.push({ t: 'good', id: 'dynamite', price: GOODS.dynamite.price });
		else if (r < 0.88) out.push({ t: 'good', id: 'oil', price: GOODS.oil.price });
		else out.push({ t: 'good', id: 'bigpack', price: GOODS.bigpack.price });
	}
	return out;
}
export function create(seed, rev = FIRST_REV) {
	const s = cleanSeed(seed);
	if (!s) return null;
	const S = { v: 1, rev, seed: s, level: 1, phase: 'play', wall: '', open: '', hard: '', lit: '', layout: '', flip: false, charms: [], lamps: LAMPS, dynamite: 1, pack: 0,
		coins: 4, score: 0, total: 0, best: 0, digs: 0, streak: 0, ores: 0, gasHits: 0, dug: 0, haul: 0, reached: false, n: 0, offers: [], rerolls: 0, rs: hash('deepvein:' + s), acts: '', last: null };
	if (rev >= BELT_REV) { delete S.dynamite; Object.assign(S, { belt: ['dynamite'], timber: 0, assay: { c: 0, s: 0, g: 0, m: 0 } }); }   // (peek, bags: tiles; rows, cols: sifted. startLevel sets them)
	if (rev >= CHARM_REV) S.kit = newKit(rev);
	startLevel(S);
	return S;
}
/** What going up now pays, part by part. */
export function payFor(S) {
	const p = { base: BASE_PAY, digs: Math.floor(S.digs / 2), haul: S.haul, piggy: !S.kit && has(S, 'piggy') ? Math.min(5, Math.floor(S.coins / 5)) : 0 };
	if (S.boss) p.boss = BOSS_PAY;
	return { ...p, all: p.base + p.digs + p.haul + p.piggy + (p.boss || 0) };
}
function goUp(S) {
	const pay = payFor(S).all;
	S.coins += pay; S.last.pay = pay;
	if (S.kit) { S.kit.spare = Math.min(MULE * Math.max(1, num(S, 'pack')), S.digs); if (S.boss && has(S, 'piggy')) S.kit.bosses++; if (has(S, 'boot')) S.kit.boot++; }
	if (S.level >= LEVELS) S.phase = 'won'; else { S.phase = 'shop'; S.rerolls = 0; S.offers = makeOffers(S); }
}
const lose = (S, why) => { S.phase = 'lost'; S.last.why = why; };
/** Each half's own target, on the Fault Line. */
export const halfTarget = (S) => target(S) / 2;
const halfOf = (i) => (i % W < MID ? [0] : i % W > MID ? [1] : [0, 1]);
/** A tile a boss takes. */
const take = (S, i) => { S.wall = put(S.wall, i, '~'); S.open = put(S.open, i, '1'); };
/** What the boss does after a dig or a blast. Returns {t, tiles} when it did something. */
function bossTurn(S, a, found) {
	const any = (list) => { const [st, v] = next(S.bs); S.bs = st; return list[Math.floor(v * list.length)]; };
	const row = (y) => Array.from({ length: W }, (_, x) => y * W + x).filter((i) => S.open[i] === '0');
	if (S.boss === 'flood' && a.t === 'dig' && S.dug % FLOOD_EVERY === 0 && S.water < H) {
		const tiles = row(H - 1 - S.water++);
		tiles.forEach((i) => take(S, i));
		return { t: 'flood', tiles };
	}
	if (S.boss === 'cavein' && a.t === 'dig' && found) {
		const beside = NEAR[a.at].filter((i) => S.open[i] === '0');
		if (!beside.length) return null;
		const i = any(beside); take(S, i);
		return { t: 'cavein', tiles: [i] };
	}
	if (S.boss === 'creep' && a.t === 'dig' && S.dug % CREEP_EVERY === 0) {
		const known = (i) => S.hard[i] === '2' || (!!S.peek && S.peek[i] === '1');   // (what a tile was seen to hold stays true)
		const room = (i) => NEAR[i].filter((j) => S.open[j] === '0' && S.wall[j] === '.' && !known(j));
		const gas = [...S.wall].map((c, i) => i).filter((i) => S.wall[i] === '*' && S.open[i] === '0' && !known(i) && room(i).length);
		if (!gas.length) return null;
		const from = any(gas), to = any(room(from));
		S.wall = put(put(S.wall, from, '.'), to, '*');
		return { t: 'creep', tiles: [] };   // (where from and to is not told)
	}
	if (S.boss === 'sleeper') {
		S.noise += a.t === 'dig' ? 1 : BLAST_NOISE;
		if (S.noise < SLEEP) return null;
		S.noise = 0;
		let tiles = [];
		for (let y = H - 1; y >= 0; y--) { const r = row(y); if (r.length > tiles.length) tiles = r; }
		tiles.forEach((i) => take(S, i));
		return { t: 'sleeper', tiles };
	}
	return null;
}
/** May this tile be dug (the Narrow Seam)? */
const inReach = (S, at) => S.boss !== 'seam' || NEAR[at].some((j) => S.open[j] === '1' && S.wall[j] !== '#');
const knownGas = (S, i) => S.wall[i] === '*' && (S.hard[i] === '2' || (!!S.peek && S.peek[i] === '1'));
/** Out of digs: has the belt something that still opens a tile? */
const toolLeft = (S) => !!S.belt && S.belt.some((id) => id === 'dynamite' || id === 'coffee' || (id === 'drill' && [...S.open].some((o, i) => o === '0' && !knownGas(S, i) && inReach(S, i))));
/** May a dig be bought (Night Shift)? For a run or the view of one. */
export const nightLeft = (S) => !!S.kit && S.digs <= 0 && !S.reached && S.kit.night < NIGHT * num(S, 'night') && S.coins >= NIGHT_COST;
/** Takes a tool off the belt; the Tinker's first of a wall stays there. Did it stay? */
function spend(S, id) {
	if (S.kit && num(S, 'tinker') > S.kit.tinker) { S.kit.tinker++; return true; }
	S.belt.splice(S.belt.indexOf(id), 1);
	return false;
}
/** What an ore adds to the haul. */
const haulOf = (S, c) => HAUL[c] * (has(S, 'foreman') ? FOREMAN_HAUL : 1);
/** What an ore at this tile adds to the run of ore. */
function counts(S, i) {
	const k = S.kit;
	let n = has(S, 'faith') && !NEAR[i].some((j) => S.open[j] === '1' && S.wall[j] !== '#' && S.wall[j] !== '~') ? 1 + (FAITH - 1) * num(S, 'faith') : has(S, 'vein') && NEAR[i].includes(k.last) ? 1 + (VEIN - 1) * num(S, 'vein') : 1;
	if (S.lamps === 1) n += LAST * num(S, 'lastlamp');
	n += k.stored; k.stored = 0;
	if (k.wind) { n += k.wind - 1; k.wind = 0; }
	return n;
}
/** An ore dug, by hand, by a drill or by a Blaster's dynamite: {chips, mult, gained}, and with Gem Cutter more: what the
 *  gold and gems of before gain by it. */
function oreDug(S, c, last, i) {
	const k = S.kit;
	S.streak += k ? counts(S, i) : 1; S.ores++;
	let chips = tileChips(S, c, i), mult = 1 + runMult(S, S.streak - 1 + (k ? k.box : 0));
	if (k) {
		if (S.rev >= FORTY_REV) { const own = chips; if (k.rung === RANK[c]) chips += num(S, 'twin') * k.chips; k.chips = own; }
		k.run++; k.last = i; k.box = 0;
		if (RANK[c] < k.rung + (S.rev >= FORTY_REV && k.rung >= 0 ? 1 : 0)) k.climb = 0; else if (k.rung >= 0 && RANK[c] > k.rung) k.climb++;
		k.rung = RANK[c];
		mult += RUNG * k.climb * num(S, 'ladder');
	}
	if (S.ores === 1) mult *= luckOf(S.rev) ** num(S, 'lucky');
	if (last) mult *= 3 ** num(S, 'lastdig');
	if (!k) return { chips, mult, gained: chips * mult };
	const o = { more: 0, twice: has(S, 'echopick') && k.run % pickOf(S.rev) === 0 };
	if (o.twice) chips *= 1 + num(S, 'echopick');
	if (mult > k.top) { for (const [j, n] of k.aside) { const up = n * (mult - k.top); o.more += up; half(S, j, up); } k.top = mult; }
	return { ...o, chips, ...putAside(S, c, i, chips, mult) };
}
/** With Gem Cutter, gold and gems score at the best Mult of the wall, and are remembered. */
function putAside(S, c, i, chips, mult) {
	if (S.kit && RANK[c] > 1 && has(S, 'cutter')) { S.kit.aside.push([i, chips]); mult = S.kit.top; }
	return { mult, gained: chips * mult };
}
/** Chips scored at a tile count for its half, on the Fault Line. */
function half(S, i, n) { if (S.boss === 'fault') for (const k of halfOf(i)) S.halves[k] += n; }
function endRun(S) {
	if (S.kit) { if (has(S, 'wind') && windOf(S.rev, S.streak)) S.kit.wind = windOf(S.rev, S.streak, num(S, 'wind')); S.kit.run = 0; }
	S.streak = 0;
}
/** Shows what closed tiles hold, if they were not known: the ones it did. */
function reveal(S, list) { const news = list.filter((i) => S.open[i] === '0' && S.peek[i] !== '1' && !knownGas(S, i)); for (const i of news) S.peek = put(S.peek, i, '1'); return news; }
/** An empty tile dug: the run of ore ends (fool's gold ends any; finding the Heart is no empty dig). Did timber hold it?
 *  shown: gets the tiles a Moth finds. */
function emptyDug(S, c, i, shown) {
	if (c === 'H') return false;
	if (S.kit) { S.kit.stored = Math.min(patienceOf(S.rev) * Math.max(1, num(S, 'patience')), S.kit.stored + num(S, 'patience')); if (has(S, 'moth')) shown.push(...reveal(S, NEAR[i].filter((j) => S.wall[j] === '*'))); }
	if (c !== 'f' && has(S, 'steady')) return false;
	if (c !== 'f' && S.timber > 0 && S.streak) { S.timber--; return true; }
	endRun(S);
	return false;
}
/** A free pocket was opened: Echo shows an ore. */
function echo(S, shown) {
	for (let n = S.kit ? num(S, 'echo') : 0; n > 0; n--) {
		const ore = [...S.wall].map((c, i) => i).filter((i) => isOre(S.wall[i]) && S.open[i] === '0' && S.peek[i] !== '1');
		if (ore.length) shown.push(...reveal(S, [ore[Math.floor(kitRoll(S) * ore.length)]]));
	}
}
/** The kinds of ore this wall holds that were not found yet, one letter each. */
const kindsLeft = (S) => [...'csgm'].filter((c) => oreMix(S.level).includes(c) && ![...S.wall].some((w, i) => w === c && S.open[i] === '1')).join('');
/** After tiles were opened: a fossil among them, the Collector's last kind. */
function finds(S, L) {
	if (S.rev < FORTY_REV) return;
	const k = S.kit;
	if (k.fossil >= 0 && L.opened.some((i) => i === k.fossil || NEAR[k.fossil].includes(i))) { k.bone = L.bone = k.fossil; k.fossil = -1; k.bones++; if (S.rev >= TUNED_REV) S.coins += L.paid = FIND; }
	if (has(S, 'collector') && !k.set && !kindsLeft(S)) {
		const n = num(S, 'collector'); k.set = true; S.coins += COLLECT * n; L.set = COLLECT * n;
		for (let j = 0; j < n && S.belt.length < BELT; j++) S.belt.push('flare');
	}
}
/** What stands in for a lamp, or lets it burn: gas was dug into. L gets what it cost. */
function gasHit(S, digOn, L) {
	S.gasHits++; S.haul = 0;
	if (S.gasHits <= num(S, 'canary')) { L.saved = true; return; }
	let n = digOn && has(S, 'foreman') ? FOREMAN : 1;
	for (; n > 0 && has(S, 'candle') && S.digs >= CANDLE; n--) { S.digs -= CANDLE; L.burnt = (L.burnt || 0) + CANDLE; }
	n = Math.min(n, S.lamps); S.lamps -= n;
	if (S.rev >= FORTY_REV) L.dark = n;
}
/** The two charms that are used, once a wall. Returns why not, '' when it was. */
function useCharm(S, t, at) {
	if (S.phase !== 'play') return 'not now';
	const id = t === 'rod' ? 'rod' : 'surveyor', shown = [];
	if (!S.kit || !has(S, id)) return 'you have no such charm';
	if (!Number.isInteger(at) || at < 0 || at >= TILES) return 'no such tile';
	const L = { n: S.n + 1, level: S.level, t, at, opened: [], found: '', chips: 0, mult: 1, gained: 0, hit: false, saved: false, cracked: false, haul: 0, pay: 0, why: '' };
	if (t === 'rod') {
		if (S.kit.rod) return 'once a wall';
		if (S.open[at] !== '1' || S.wall[at] === '#' || S.wall[at] === '~') return 'point at an open tile';
		const far = [...S.wall].map((c, i) => (RANK[c] > 1 && S.open[i] === '0' ? steps(at, i) : 99)), n = Math.min(...far);
		S.kit.rod = { at, far: n === 99 ? 0 : n }; L.far = S.kit.rod.far;
		if (S.rev >= TUNED_REV) shown.push(...reveal(S, far.map((d, i) => (d <= NEAR_ROD ? i : -1)).filter((i) => i >= 0)));
	} else {
		if (!S.kit.survey) return 'once a wall';
		if (S.dug) return 'only before your first dig';
		if (S.open[at] !== '0') return 'that tile is already open';
		if (S.wall[at] === '*') {   // (the gas goes where no number tells of it yet)
			const room = [...S.wall].map((c, i) => i).filter((i) => S.wall[i] === '.' && S.open[i] === '0'), far = room.filter((i) => !NEAR[i].some((j) => S.open[j] === '1' && S.wall[j] !== '#') && S.peek[i] !== '1'), list = far.length ? far : room;
			S.wall = put(put(S.wall, at, '.'), list[Math.floor(kitRoll(S) * list.length)], '*');
		}
		const c = S.wall[at], digOn = S.reached;
		S.kit.survey = false; L.found = c;
		if (isOre(c)) { const o = oreDug(S, c, false, at); L.chips = o.chips; L.mult = o.mult; L.gained = o.gained; L.more = o.more; if (o.twice) L.twice = true; half(S, at, o.gained); if (digOn) L.haul = haulOf(S, c); }
		if (openFrom(S, at, L.opened)) echo(S, shown);
		if (L.opened.some((i) => S.wall[i] === 'H')) S.heart = true;
		S.haul += L.haul; S.score += L.gained + (L.more || 0); S.total += L.gained + (L.more || 0); S.best = Math.max(S.best, L.gained);
	}
	if (shown.length) L.shown = shown;
	S.n++; S.last = L; S.acts += (t === 'rod' ? 'w' : 'y') + A64[at];
	finds(S, L); settle(S);
	return '';
}
/** Uses a tool from the belt (dynamite: act's blast). Returns why not, '' when it was used. */
function useTool(S, id, at) {
	const tool = TOOLS[id], slot = S.belt ? S.belt.indexOf(id) : -1, shut = (i) => S.open[i] === '0', all = [at, ...(NEAR[at] || [])];
	if (S.phase !== 'play') return 'not now';
	if (!tool || slot < 0) return 'not on the belt';
	if (tool.aim && (!Number.isInteger(at) || at < 0 || at >= TILES)) return 'no such tile';
	const L = { n: S.n + 1, level: S.level, t: 'tool', tool: id, at: tool.aim ? at : -1, opened: [], found: '', chips: 0, mult: 1, gained: 0, hit: false, saved: false, cracked: false, haul: 0, pay: 0, why: '' };
	if (id === 'flare') {
		if (!shut(at)) return 'that tile is already open';
		if (S.peek[at] === '1' || knownGas(S, at)) return 'you know what is in there';
		S.peek = put(S.peek, at, '1'); L.found = S.wall[at];
	} else if (id === 'sandbag') {
		const over = all.filter((i) => shut(i) && S.bags[i] !== '1');
		if (!over.length) return 'nothing there to cover';
		for (const i of over) S.bags = put(S.bags, i, '1');
	} else if (id === 'timber') {
		if (has(S, 'steady')) return 'Steady Hands does that already';
		S.timber++;
	} else if (id === 'sifter') {
		const x = at % W, y = (at / W) | 0;
		if (S.rows[y] === '1' && S.cols[x] === '1') return 'both are counted already';
		S.rows = put(S.rows, y, '1'); S.cols = put(S.cols, x, '1');
	} else if (id === 'coffee') S.digs += COFFEE;
	else {   // the drill
		if (S.wall[at] === '#') return 'a pillar cannot be drilled';
		if (!shut(at)) return 'start on a closed tile';
		if (!inReach(S, at)) return 'only tiles that touch an open one';
		if (knownGas(S, at)) return 'there is gas in there';
		const digOn = S.reached;
		L.got = []; L.through = [];
		let pocket = false; const shown = [];
		for (const i of drillLine(at, (j) => S.wall[j] === '#')) {
			if (!shut(i)) continue;
			const c = S.wall[i];
			if (c === '*') { S.peek = put(S.peek, i, '1'); L.stop = i; break; }
			L.through.push(i);
			if (isOre(c)) {
				const o = oreDug(S, c, false, i);
				L.gained += o.gained; L.got.push([i, o.gained]); if (digOn) L.haul += haulOf(S, c);
				if (o.more) L.more = (L.more || 0) + o.more;
				half(S, i, o.gained);
			} else if (emptyDug(S, c, i, shown)) L.timber = true;
			pocket = openFrom(S, i, L.opened) || pocket;
		}
		if (pocket) echo(S, shown);
		if (shown.length) L.shown = shown;
		if (L.opened.some((i) => S.wall[i] === 'H')) S.heart = true;
	}
	if (spend(S, id)) L.kept = true;
	S.n++; S.last = L;
	if (id === 'drill') {
		const did = S.boss ? bossTurn(S, { t: 'tool', at }, false) : null;
		if (did) L.boss = did;
		S.haul += L.haul; S.score += L.gained + (L.more || 0); S.total += L.gained + (L.more || 0); S.best = Math.max(S.best, L.gained);
	}
	S.acts += 't' + A64[TOOL_IDS.indexOf(id)] + (tool.aim ? A64[at] : '');
	finds(S, L); settle(S);
	return '';
}
/** What a charm sells for. */
export const sellPrice = (S, id) => Math.floor(charmsOf(S.rev)[id].price / 2) + (S.kit && id === 'piggy' ? piggyHolds(S) : 0) + (S.kit && id === 'boot' ? S.kit.boot * BOOT : 0);
function settle(S) {
	const need = halfTarget(S), left = (ok) => [...S.wall].some((c, i) => isOre(c) && S.open[i] === '0' && ok(i));
	if (S.boss === 'fault' ? S.halves.every((n) => n >= need) : S.score >= target(S) && (S.boss !== 'heart' || S.heart)) S.reached = true;
	// is there still something to dig for?
	const oreLeft = S.boss === 'fault' && !S.reached ? S.halves.every((n, k) => n >= need || left((i) => halfOf(i).includes(k)))
		: S.boss === 'heart' && !S.heart && S.score >= target(S) ? true : left(() => true);
	if (S.lamps <= 0) lose(S, 'lamps');   // (even past the target: digging on is a risk)
	else if (S.reached && (S.level >= LEVELS || S.digs <= 0 || !oreLeft)) goUp(S);
	else if (oreLeft && (S.digs > 0 || toolLeft(S) || nightLeft(S))) return;
	else lose(S, S.digs <= 0 ? 'digs' : 'wall');
}
export function act(S, a) {
	const no = (error) => ({ ok: false, error });
	if (!S || !a) return no('no run');
	if (a.t === 'up') {
		if (S.phase !== 'play') return no('not now');
		if (!S.reached) return no('the target is not reached yet');
		S.n++; S.acts += 'u';
		S.last = { n: S.n, level: S.level, t: 'up', at: -1, opened: [], found: '', chips: 0, mult: 1, gained: 0, hit: false, saved: false, cracked: false, haul: 0, pay: 0, why: '' };
		goUp(S);
		return { ok: true };
	}
	if (a.t === 'tool' && a.id !== 'dynamite') {
		const why = useTool(S, a.id, a.at == null ? -1 : +a.at);
		return why ? no(why) : { ok: true, opened: S.last.opened, gained: S.last.gained, hit: false };
	}
	if (a.t === 'rod' || a.t === 'survey') {
		const why = useCharm(S, a.t, a.at == null ? -1 : +a.at);
		return why ? no(why) : { ok: true, opened: S.last.opened, gained: S.last.gained, hit: false };
	}
	if (a.t === 'night' && S.rev >= FORTY_REV) {
		if (S.phase !== 'play') return no('not now');
		if (!has(S, 'night')) return no('you have no such charm');
		if (S.digs > 0) return no('only when you are out of digs');
		if (!nightLeft(S)) return no(S.coins < NIGHT_COST ? 'not enough coins' : 'no more on this wall');
		S.coins -= NIGHT_COST; S.digs++; S.kit.night++; S.n++; S.acts += 'z';
		S.last = { n: S.n, level: S.level, t: 'night', at: -1, opened: [], found: '', chips: 0, mult: 1, gained: 0, hit: false, saved: false, cracked: false, haul: 0, pay: 0, why: '' };
		return { ok: true };
	}
	if (a.t === 'dig' || a.t === 'blast' || a.t === 'tool') {
		if (S.phase !== 'play') return no('not now');
		const at = a.at | 0;
		if (at !== +a.at || at < 0 || at >= TILES) return no('no such tile');
		const opened = [], shown = [], digOn = S.reached;
		let pocket = false, more = 0, twice = false, got = null, side = 0;
		const also = {};   // (what only some charms do: it goes into S.last)
		let gained = 0, hit = false, mult = 1, chips = 0, saved = false, cracked = false, haul = 0, held = false, timber = false;
		if (a.t === 'dig') {
			if (S.wall[at] === '#') return no('a pillar cannot be dug');
			if (S.open[at] !== '0') return no('that tile is already open');
			if (!inReach(S, at)) return no('only tiles that touch an open one');
			if (S.digs <= 0) return no('no digs left: use a tool');
			const c = S.wall[at], broke = S.boss === 'store' && S.coins <= 0, cost = Math.min(S.digs, broke ? 2 : 1), lastDig = S.digs <= (broke ? 2 : 1);
			S.digs -= cost; S.dug++;
			if (S.boss === 'store' && !broke) S.coins--;
			if (S.hard[at] === '1') { S.hard = put(S.hard, at, '2'); cracked = true; }   // (the streak is left as it is)
			else if (c === '*' && S.bags && S.bags[at] === '1') { hit = held = true; S.open = put(S.open, at, '1'); opened.push(at); }
			else if (c === '*' && S.kit && num(S, 'pony') > S.kit.pony && !knownGas(S, at)) { endRun(S); S.kit.pony++; S.peek = put(S.peek, at, '1'); also.stopped = true; }
			else if (c === '*') {
				hit = true; endRun(S); gasHit(S, digOn, also); saved = !!also.saved;
				S.open = put(S.open, at, '1'); opened.push(at);
			} else if (isOre(c)) {
				({ chips, mult, gained, more = 0, twice = false } = oreDug(S, c, lastDig, at)); half(S, at, gained);
				if (digOn) haul = haulOf(S, c);
				if (has(S, 'shaft') && makesLine(at, (i) => S.open[i] === '1' && isOre(S.wall[i]), S.rev)) { S.digs += SHAFT_DIGS; also.free = true; }
				pocket = openFrom(S, at, opened);
			} else {
				timber = emptyDug(S, c, at, shown);
				pocket = openFrom(S, at, opened);
			}
			if (hit && S.gasHits === 1) for (let n = num(S, 'bottle'); n > 0 && S.belt.length < BELT; n--) { S.belt.push('dynamite'); also.bottled = true; }
			const over = opposite(at);
			if (has(S, 'mirror') && S.dug % MIRROR === 0 && S.open[over] === '0') {
				const c = S.wall[over];
				also.mirror = [over, 0];
				if (isOre(c)) { const o = oreDug(S, c, false, over); side = also.mirror[1] = o.gained; more += o.more; half(S, over, side); if (digOn) haul += haulOf(S, c); }
				if (c === '*') { S.open = put(S.open, over, '1'); opened.push(over); } else pocket = openFrom(S, over, opened) || pocket;
			}
			S.acts += 'd' + A64[at];
		} else {
			if (S.belt ? !S.belt.includes('dynamite') : S.dynamite <= 0) return no('no dynamite');
			if ([at, ...NEAR[at]].every((j) => S.open[j] !== '0')) return no('nothing there to blast');
			if (!S.belt) S.dynamite--; else if (spend(S, 'dynamite')) also.kept = true;
			const todo = [at, ...NEAR[at]];   // (Firedamp adds to it)
			for (const j of todo) {
				if (S.open[j] !== '0') continue;
				const c = S.wall[j];
				if (c === '*' && has(S, 'firedamp')) { todo.push(...NEAR[j]); (also.chain = also.chain || []).push(j); }
				if (isOre(c)) {
					const o = S.kit && has(S, 'blaster') ? oreDug(S, c, false, j) : { more: 0, ...putAside(S, c, j, tileChips(S, c, j), 1) };
					if (!S.kit || !has(S, 'blaster')) S.ores++; else (got = got || []).push([j, o.gained]);
					gained += o.gained; more += o.more; half(S, j, o.gained); if (digOn) haul += haulOf(S, c);
				}
				if (c === '.') pocket = openFrom(S, j, opened) || pocket; else { if (c !== '*') S.seen.push(j); S.open = put(S.open, j, '1'); opened.push(j); }
			}
			chips = gained;
			S.acts += 'k' + A64[at];
		}
		if (pocket) echo(S, shown);
		if (opened.some((i) => S.wall[i] === 'H')) S.heart = true;
		const found = cracked ? '' : S.wall[at];
		const did = S.boss ? bossTurn(S, { t: a.t === 'dig' ? 'dig' : 'blast', at }, !cracked && (found === '.' || hit)) : null;
		S.haul += haul; S.score += gained + side + more; S.total += gained + side + more; S.best = Math.max(S.best, gained, side);
		S.n++;
		S.last = { n: S.n, level: S.level, t: a.t === 'dig' ? 'dig' : 'blast', at, opened, found, chips, mult, gained, hit, saved, cracked, haul, pay: 0, why: '' };
		if (did) S.last.boss = did;
		if (held) S.last.held = true;
		if (timber) S.last.timber = true;
		if (more) S.last.more = more;
		if (twice) S.last.twice = true;
		if (got) S.last.got = got;
		if (shown.length) S.last.shown = shown;
		Object.assign(S.last, also);
		finds(S, S.last); settle(S);
		return { ok: true, opened, gained, hit };
	}
	if (S.phase !== 'shop') return no('not now');
	if (a.t === 'buy') {
		const i = a.i | 0, o = S.offers[i];
		if (!o || i !== +a.i) return no('nothing there');
		if (S.coins < o.price) return no('not enough coins');
		if (o.t === 'charm') { if (S.charms.length >= MAX_CHARMS) return no('no room: sell a charm first'); S.charms.push(o.id); if (S.rev >= TUNED_REV && o.id === 'blaster' && S.belt.length < BELT) S.belt.push('dynamite'); }
		else if (S.belt && TOOLS[o.id]) { if (S.belt.length >= BELT) return no('no room on the belt: sell a tool first'); S.belt.push(o.id); }
		else if (S.belt && PAPERS[o.id]) S.assay[PAPERS[o.id].ore] += PAPERS[o.id].chips;
		else if (o.id === 'dynamite') S.dynamite++;
		else if (o.id === 'oil') { if (S.lamps >= MAX_LAMPS) return no('every lamp is lit'); S.lamps++; }
		else S.pack++;
		S.coins -= o.price; S.offers[i] = null; S.acts += 'b' + A64[i];
		return { ok: true };
	}
	if (a.t === 'reroll') {
		const cost = rerollCost(S);
		if (S.coins < cost) return no('not enough coins');
		S.coins -= cost; S.rerolls++; S.offers = makeOffers(S); S.acts += 'x';
		return { ok: true };
	}
	if (a.t === 'sell') {
		const i = a.i | 0, id = S.charms[i];
		if (!id || i !== +a.i) return no('nothing there');
		S.coins += sellPrice(S, id); S.charms.splice(i, 1); if (S.kit && id === 'piggy') S.kit.took = S.kit.bosses = 0; if (S.kit && id === 'boot') S.kit.boot = 0; if (S.kit && id === 'fossil') S.kit.bones = 0; S.acts += 's' + A64[i];
		return { ok: true };
	}
	if (a.t === 'drop' && S.belt) {   // (sells a tool)
		const i = a.i | 0, id = S.belt[i];
		if (!id || i !== +a.i) return no('nothing there');
		S.belt.splice(i, 1); S.coins += Math.floor(TOOLS[id].price / 2); S.acts += 'o' + A64[i];
		return { ok: true };
	}
	if (a.t === 'shift' && S.rev >= FORTY_REV) {   // (the Apprentice moves up one, from the top to the end)
		const i = S.charms.indexOf('apprentice');
		if (i < 0 || S.charms.length < 2) return no('nothing to move');
		S.charms.splice(i, 1); S.charms.splice(i ? i - 1 : S.charms.length, 0, 'apprentice'); S.acts += 'm';
		return { ok: true };
	}
	if (a.t === 'next') {
		S.level++; S.phase = 'play'; S.offers = []; S.acts += 'n';
		startLevel(S);
		return { ok: true };
	}
	return no('unknown action');
}

/**
 * What the table shows (and what a spectator is sent), as rules 1's view with more in it. cells[i] is null while a tile
 * is covered, {k: '#'} for a pillar, {k, gas, ore} for an open tile, or {k, sum} where one number is shown. hard[i] tells
 * of closed tiles only: 'h' hard rock, 'g' cracked with gas inside, 'r' cracked and safe. pay is what going up pays.
 */
export function view(S) {
	if (!S) return null;
	const over = S.phase === 'won' || S.phase === 'lost', cells = [];
	let oresLeft = 0, gasLeft = 0;
	for (let i = 0; i < TILES; i++) {
		if (S.wall[i] === '#' || S.wall[i] === '~') cells.push({ k: S.wall[i] });
		else if (S.open[i] === '1') cells.push({ k: S.wall[i], ...shows(S, i) });
		else {
			if (S.wall[i] === '*') gasLeft++; else if (isOre(S.wall[i])) oresLeft++;
			cells.push(over ? { k: S.wall[i], gas: 0, ore: 0, hid: true } : null);
		}
	}
	const hard = [...S.hard].map((h, i) => (h === '0' || S.open[i] === '1' ? '.' : h === '1' ? 'h' : S.wall[i] === '*' ? 'g' : 'r')).join('');
	return { v: S.v, rev: S.rev, run: hash('run:' + S.seed).toString(36), ...bossView(S), level: S.level, levels: LEVELS, phase: S.phase, w: W, h: H, cells, hard, layer: layerOf(S.level), layout: S.layout, flip: S.flip, oresLeft, gasLeft,
		charms: S.charms.slice(), lamps: S.lamps, dynamite: S.belt ? S.belt.filter((id) => id === 'dynamite').length : S.dynamite, pack: S.pack, coins: S.coins, score: S.score, target: target(S), total: S.total, best: S.best,
		digs: S.digs, streak: S.streak, mult: 1 + runMult(S, S.streak + (S.kit ? S.kit.stored + S.kit.box + Math.max(0, S.kit.wind - 1) + (S.lamps === 1 ? LAST * num(S, 'lastlamp') : 0) : 0)), reached: S.reached, haul: S.haul, pay: S.phase === 'play' && S.reached ? payFor(S) : null, n: S.n,
		offers: S.offers.map((o) => (o ? { ...o } : null)), reroll: rerollCost(S), last: S.last ? { ...S.last, opened: S.last.opened.slice() } : null, stars: starsFor(S), ...beltView(S), ...kitView(S) };
}
/** The belt, and what tools have told of this wall. peek: of a closed tile, the letter of what it is known to hold ('.' an
 *  empty one, ' ' not known); bags: '1' where sandbags lie; rows, cols: hidden ore in each one sifted, or null. */
function beltView(S) {
	if (!S.belt) return {};
	const shut = (i) => S.open[i] === '0';
	return { belt: S.belt.slice(), timber: S.timber, assay: { ...S.assay }, ...sifted(S), peek: [...S.peek].map((p, i) => (p === '1' && shut(i) ? S.wall[i] : ' ')).join(''), bags: [...S.bags].map((b, i) => (b === '1' && shut(i) ? '1' : '0')).join('') };
}
/** What the charms remember, as the player may know it. */
function kitView(S) {
	if (!S.kit) return {};
	const { rs, aside, survey, fossil, ...k } = S.kit;
	return { kit: { ...k, ...(S.rev >= FORTY_REV ? { left: kindsLeft(S), dug: S.dug, hits: S.gasHits } : {}), rod: k.rod ? { ...k.rod } : null, survey: survey && !S.dug, aside: aside.reduce((n, a) => n + a[1], 0) } };
}
/** The boss a run is at or comes to next, and how it stands. ahead: the level it is on. */
function bossView(S) {
	if (S.rev < BOSS_REV) return {};
	const l = S.phase === 'shop' ? S.level + 1 : S.level, ahead = l + (l % 2), v = { boss: S.phase === 'shop' ? '' : S.boss, ahead, comes: bossFor(S.seed, ahead) };
	if (!v.boss) return v;
	if (v.boss === 'flood') { v.water = S.water; v.turn = FLOOD_EVERY - (S.dug % FLOOD_EVERY); }
	if (v.boss === 'creep') v.turn = CREEP_EVERY - (S.dug % CREEP_EVERY);
	if (v.boss === 'sleeper') v.noise = S.noise;
	if (v.boss === 'heart') v.heart = S.heart;
	if (v.boss === 'fault') { v.halves = S.halves.slice(); v.half = halfTarget(S); }
	if (v.boss === 'fools') v.fools = [...S.wall].filter((c, i) => c === 'f' && S.open[i] === '0').length;
	return v;
}
export function label(S) {
	if (!S) return '';
	if (S.phase === 'won') return 'Cleared all ' + LEVELS + ' levels';
	return 'Level ' + S.level + '/' + LEVELS + (S.phase === 'shop' ? ' · shop' : ' · ' + fmt(S.score) + ' / ' + fmt(target(S)));
}
export function restore(o, rev = FIRST_REV) {
	if (!o || typeof o !== 'object' || o.v !== 1 || !cleanSeed(o.seed) || typeof o.acts !== 'string') return null;
	const S = replay(o.seed, o.acts, Infinity, rev);   // a save is trusted only as far as its recipe replays
	return S && S.phase === o.phase && S.level === o.level && S.score === o.score ? S : null;
}
export function replay(seed, acts, upTo = Infinity, rev = FIRST_REV) {
	const S = create(seed, rev);
	if (!S || typeof acts !== 'string' || !/^[A-Za-z0-9_-]*$/.test(acts)) return null;
	let k = 0, n = 0;
	const idx = () => A64.indexOf(acts[k++]);
	while (k < acts.length && n < upTo) {
		const c = acts[k++];
		let a = null;
		if (c === 'd') a = { t: 'dig', at: idx() };
		else if (c === 'k') a = { t: 'blast', at: idx() };
		else if (c === 'u') a = { t: 'up' };
		else if (c === 'b') a = { t: 'buy', i: idx() };
		else if (c === 'x') a = { t: 'reroll' };
		else if (c === 's') a = { t: 'sell', i: idx() };
		else if (c === 'o') a = { t: 'drop', i: idx() };
		else if (c === 't') { const id = TOOL_IDS[idx()]; if (!id || id === 'dynamite') return null; a = TOOLS[id].aim ? { t: 'tool', id, at: idx() } : { t: 'tool', id }; }
		else if (c === 'n') a = { t: 'next' };
		else if (c === 'w') a = { t: 'rod', at: idx() };
		else if (c === 'y') a = { t: 'survey', at: idx() };
		else if (c === 'z') a = { t: 'night' };
		else if (c === 'm') a = { t: 'shift' };
		else return null;
		if (!act(S, a).ok) return null;
		n++;
	}
	S.steps = n;
	return S;
}
