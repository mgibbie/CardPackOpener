// designwiki/games/flatlands.js — the wiki of Flatlands (../flatlands/): every rule, place, creature, person and item of the
// world, and what its milestones pay. The numbers are the game's own modules'; the pictures are drawn by the game itself
// (flatlands_art.js): a small world for each rule, and the real world of one seed for the places.
//   flatlands_items.js   what is said of each item, and everywhere it can be had
//   flatlands_rules.js   the rules, a page each
import { makeKit, plural, cap1 } from './kit.js';
import { parts } from './rungame.js';
import * as A from './flatlands_art.js';
import * as I from './flatlands_items.js';
import { rules, RULE_GROUPS } from './flatlands_rules.js';
import { layerAt } from '/flatlands/js/world.js';
import { pickMod } from '/flatlands/js/mods.js';

const { E, ITEMS } = A, { V, MOBS, HART, BLIGHT, WYRM } = E;
let K = null, P = null, h = null;
const n = (x) => x.toLocaleString('en-US');
const at = (...p) => ['#/flatlands', ...p.map((x) => encodeURIComponent(x))].join('/');
const joined = (nodes) => nodes.flatMap((x, i) => (i ? [i === nodes.length - 1 ? ' and ' : ', ', x] : [x]));
const secs = (t) => { const s = t / 60; return `${s < 0.1 ? s.toFixed(2) : Math.round(s * 10) / 10} s`; };
const perSec = (sub) => `${(sub / 256 * 60 / 16).toFixed(1)} tiles a second`;
const clock = (hr) => `${hr % 12 || 12} ${hr < 12 ? 'am' : 'pm'}`;
const nameOf = (s, id) => (S[s].items.find((x) => x.id === id) || {}).name || id;
const go = (s, id, text) => K.link(id ? at(s, id) : at(s), text || nameOf(s, id));
const inText = (k) => { const t = I.name(k); return t.charAt(0).toLowerCase() + t.slice(1); };
const thing = (k, text) => go('items', k, text || inText(k));
/** What several of an item are called. */
const MASS = /^(wood|stone|sandstone|snow|ice|mud|cinderrock|dirt|glass|sand|hide|blightsteel|glassrock|witherstone|glowmoss|rope|chain|bait|glowfish|silverfin)$|ore$|dust$/;
const some = (k) => { const t = inText(k); return MASS.test(t) ? t : t + (/(ch|s)$/.test(t) ? 'es' : 's'); };
/** [[item, how many]] as links; or nodes as they are. */
const things = (list, nodes) => h('span', null, joined(nodes || list.map(([k, c]) => (c > 1 ? h('span', null, c + ' ', thing(k, some(k))) : thing(k)))));
const dots = (...l) => h('ul', { class: 'gw-list' }, l.filter(Boolean).map((x) => h('li', null, ...[].concat(x))));
const fig = (id, cap) => P.fig(A.scene(id, cap), cap);
const figs = (...l) => P.figs(...l.map(([id, cap]) => fig(id, cap)));
/** Item icons in a row, each a link: [[item, how many]]. */
const icons = (list, cls) => h('span', { class: 'gw-fl-icons ' + (cls || '') }, list.map(([k, c]) => h('a', { class: 'gw-fl-ic', href: at('items', k), title: I.name(k) }, A.item(k, I.name(k)), c > 1 ? h('b', null, String(c)) : null)));
/** A table whose rows begin with a scene: [[scene, …]]. */
const pics = (head, rows) => K.table(head, rows.map(([id, ...r]) => [A.scene(id, 'As the game shows it'), ...r]), 'gw-ds-pics');
/** One row of pictures: what goes in, and what comes out. */
const makes = (need, out, c) => h('div', { class: 'gw-fl-rec' }, icons(need), h('span', { class: 'gw-fl-arrow', 'aria-label': 'makes' }, '→'), icons([[out, c]], 'out'), h('span', { class: 'gw-fl-recnm' }, thing(out, I.name(out))));
const recipes = (list) => list.map((r) => makes(r.need, r.out, r.n));
const combos = () => h('div', { class: 'gw-fl-recs' }, E.COMBOS.map((c) => makes([[c.a], [c.b]], c.out)));
const recipeLine = (k) => { const r = I.from(k).recipes[0]; return r ? r.need.map(([q, c]) => `${c} ${c > 1 ? some(q) : inText(q)}`).join(', ') : I.text(k); };
const itemTiles = (list, say = I.text) => K.grid('charms', list.map((k) => K.tile({ href: at('items', k), art: A.item(k, I.name(k)), name: I.name(k), text: say(k), id: k })));
const smallTiles = (list, meta) => K.grid('mons', list.map((k) => K.tile({ href: at('items', k), art: A.item(k, I.name(k)), name: I.name(k), meta: meta(k) })));
const tiles = (s, ids) => K.grid('scenes', ids.map((id) => tile(s)(S[s].items.find((x) => x.id === id))));
const creatureTiles = (ids) => tiles('creatures', ids);
const peopleTiles = () => tiles('people', Object.keys(E.FOLK));
const useFigs = (l) => P.figs(...l.map((k) => P.fig(A.use(k, I.name(k)), I.name(k))));
const modOdds = (m) => Array.from({ length: 100 }, (_, i) => pickMod(i)).filter((x) => (x || '') === m).length;
const lootTable = (t) => K.table(['', 'What', 'How many', 'How often'], I.TABLES[t].map(([k, lo, hi, odds]) => [icons([[k]]), thing(k, I.name(k)), I.span(lo, hi), odds >= 100 ? 'Always' : odds + '%']), 'gw-fl-tab');
const catchTable = (w) => { const all = E.CATCH[w].reduce((s, r) => s + r[1], 0); return K.table(['', 'What bites', 'How often'], E.CATCH[w].map(([k, c]) => [icons([[k]]), thing(k, I.name(k)), Math.round(c * 100 / all) + '%']), 'gw-fl-tab'); };
const stock = (who) => K.table(['', 'What', 'Price'], E.STOCK.filter((q) => q.who === who).map((q) => [icons([[q.k]]), thing(q.k, I.name(q.k)), plural(q.price, 'coin')]), 'gw-fl-tab');
const COIN = '#b48f34', STARC = '#f3b958';

// ================================================================ the places
/** The whole world of the pictures, with a place's own part of it ringed: [[x, y, w, h], …] in tiles. */
const pc = (a, b) => (Math.max(0, Math.min(1, a / b)) * 100).toFixed(2) + '%';
const worldMap = (rings = []) => h('div', { class: 'gw-scroll' }, h('div', { class: 'gw-fl-map' }, A.map('The whole of one world'), rings.map(([x, y, w, hh]) => h('i', { style: `left:${pc(x, E.WORLD.W)};top:${pc(y, E.WORLD.H)};width:${pc(w, E.WORLD.W)};height:${pc(hh, E.WORLD.H)}` }))));
const region = (key) => (w) => { const xs = Array.from({ length: E.WORLD.W }, (_, x) => x).filter((x) => w.regionAt(x) === key), top = Math.min(...xs.map((x) => w.surface[x])); return [[xs[0], top - 25, xs.length, 75]]; };
const boxes = (l, w, hh) => l.map((q) => [q.x - 3, q.y - 3, (q.w || w) + 6, (q.h || hh) + 6]);
const layer = (id) => (w) => { const x = w.spawn.x, ys = Array.from({ length: E.WORLD.H }, (_, y) => y).filter((y) => layerAt(w, x, y) === id); return [[0, ys[0], E.WORLD.W, ys.length]]; };
const PLACES = [
  { id: 'greenreach', group: 'top', name: 'The Greenreach', scene: 'greenreach', where: region('greenreach'), text: 'Green hills and easy trees. You arrive here.', lives: ['mossback', 'gloamhound', 'hart'], more: ['start', 'lake'], facts: [['Trees', 'About one every nine tiles'], ['Always', 'Where you arrive']] },
  { id: 'saltdunes', group: 'top', name: 'The Saltdunes', scene: 'saltdunes', where: region('saltdunes'), text: 'Dry sand and cactus, with ruins buried under it. No water anywhere below.', lives: ['skitter', 'gloamhound'], more: ['sandstorm', 'cactus'], facts: [['Wind', 'A sandstorm, twice as strong as elsewhere'], ['Under it', () => go('places', 'ruins')]] },
  { id: 'frostmere', group: 'top', name: 'Frostmere', scene: 'frostmere', where: region('frostmere'), text: 'Snow, frozen lakes, and a tower that sank long ago.', lives: ['snowmoth', 'gloamhound'], more: ['icewalk', 'fishice'], facts: [['Trees', 'Few'], ['Under it', () => go('places', 'tower')]] },
  { id: 'mirewood', group: 'top', name: 'The Mirewood', scene: 'mirewood', where: region('mirewood'), text: 'Tall trees close together over deep mud, and honeysap in the caves.', lives: ['boghopper'], more: ['honeysap', 'fishmire'], facts: [['Trees', 'The tallest, about one every three tiles'], ['At night', 'No gloamhounds come here'], ['Under it', 'Pools of honeysap']] },
  { id: 'lake', group: 'top', name: 'The lake', scene: 'lake', where: (w) => [[w.lake.x - 4, w.lake.y - 6, w.lake.w + 8, 24]], text: 'One lake lies in the Greenreach, a short walk from where you arrive.', water: 'surface', more: ['swim', 'fish'], facts: [['How far', 'Within 130 tiles of where you arrive']] },
  { id: 'frozen', group: 'top', name: 'The frozen lakes', scene: 'frozen', where: (w) => w.frozen.map((f) => [f.x - 4, f.y - 6, f.w + 8, 24]), text: 'Two lakes in Frostmere, each with a lid of ice. Cut a hole to fish.', water: 'frost', more: ['fishice', 'icewalk'], facts: [['How many', 'Two']] },
  { id: 'isles', group: 'top', name: 'The sky isles', scene: 'isle', where: (w) => boxes(w.isles, 30, 12), text: 'Islands on cloud, each with a small house, a chest and a mana star.', chest: ['sky'], more: ['isleseen', 'fly'], facts: [['How many', 'Three to five'], ['How to get there', 'Build up to them'], ['Who lives there', 'Nobody']] },
  { id: 'withering', group: 'sick', name: 'The Withering', scene: 'wither', where: (w) => [[w.wither.x0, w.surface[w.wither.cx] - 12, w.wither.x1 - w.wither.x0, w.wither.core.y - w.surface[w.wither.cx] + 34]], text: 'A sick patch of land, with three hearts under it and one great one below them.', lives: ['blightcrawler', 'blightheart'], more: ['witherland', 'withered', 'hearts', 'core'], facts: [['How wide', '125 tiles, and it grows'], ['How far', '260 to 420 tiles from where you arrive'], ['How it spreads', () => go('rules', 'withering', 'A tile at a time, unless you stop it')]] },
  { id: 'underdeep', group: 'under', name: 'The Underdeep', scene: 'torches', where: layer('underdeep'), text: 'Everything below the hills: caves, ore, water, and grubs in the dark.', lives: ['flitter', 'deepgrub'], chest: ['cave', 'deep'], water: 'deep', more: ['dig', 'dark', 'fishdeep'], facts: [['Begins', '45 tiles down'], ['Ways in', 'Tunnels wander down from the surface']] },
  { id: 'grotto', group: 'under', name: 'The crystal grotto', scene: 'crystals', where: (w) => [[w.grotto.x - 30, w.grotto.y - 11, 60, 22]], text: 'One great cave in the Underdeep, lit by its own crystals.', lives: ['flitter', 'deepgrub'], more: ['grotto'], facts: [['How many', 'One in each world'], ['How wide', 'Nearly 60 tiles']] },
  { id: 'tower', group: 'under', name: 'The sunken tower', scene: 'tower', where: (w) => boxes([w.tower], 11, 37), text: 'Six floors, sunk under the snow, with one chest at the foot.', chest: ['tower'], more: ['towerfoot'], facts: [['Floors', 'Six'], ['Why go', () => ['The ', thing('old_gear'), ' that brings ', go('people', 'tinkerer')]]] },
  { id: 'ruins', group: 'under', name: 'The buried ruins', scene: 'ruin', where: (w) => boxes(w.ruins, 13, 7), text: 'Five small brick halls under the dunes, a chest in each.', chest: ['ruin'], more: ['saltdunes'], facts: [['How many', 'Five'], ['How deep', '10 to 44 tiles under the sand']] },
  { id: 'ashen', group: 'ash', name: 'The Ashen Depths', scene: 'ashen', where: layer('ashen'), text: 'Cinderrock, ash and pools of magma, at the bottom of the world.', lives: ['embermite', 'wyrm'], chest: ['ash'], more: ['magma'], facts: [['Begins', `${E.WORLD.ASH} tiles down the map, of ${E.WORLD.H}`], ['Bring', () => things([['magma_charm', 1], ['pick_moon', 1]])], ['Reaching it', () => go('stars', 'ashen', `Pays ${E.MARKS.ashen.stars} stars, once`)]] },
  { id: 'ashtowers', group: 'ash', name: 'The broken towers', scene: 'ashtower', where: (w) => boxes(w.ashTowers, 9, 14), text: 'Three towers stand broken in the Ashen Depths, each with a chest.', chest: ['ash'], lives: ['embermite'], more: ['ashen'], facts: [['How many', 'Three']] },
  { id: 'lair', group: 'ash', name: 'The Wyrm’s lair', scene: 'lair', where: (w) => boxes([w.lair], 130, 20), text: 'A long hall at the very bottom, with room for a very long creature.', lives: ['wyrm'], more: ['wyrm'], facts: [['How long', '130 tiles'], ['The idol', () => ['Wakes the Wyrm anywhere in ', go('places', 'ashen')]]] },
];
const CAPTION = { start: 'Where you arrive', lake: 'The lake', sandstorm: 'A sandstorm', cactus: 'Mind the cactus', icewalk: 'Ice is slippery', fishice: 'Fishing in a frozen lake', honeysap: 'A pool of honeysap', fishmire: 'Fishing in the mire', swim: 'In the water', fish: 'A cast', isleseen: 'An isle from afar', fly: 'Getting about up there', witherland: 'Its edge', withered: 'A cave inside it', core: 'The great chamber', hearts: 'A small heart', dig: 'Digging', dark: 'Without a torch', fishdeep: 'Fishing in the deep', grotto: 'The grotto itself', towerfoot: 'The chest at its foot', saltdunes: 'The dunes above', magma: 'Magma', ashen: 'The land around them', wyrm: 'Who waits there' };
const sceneOf = (place) => PLACES.find((q) => q.id === place).scene;
function placeBody(x) {
  const grow = I.growsIn(x.id);
  return [
    K.sect('What it is like', null, figs(...x.more.map((m) => [m, CAPTION[m]]))),
    K.sect('On the map', 'The whole of one world, from side to side. Yours will be another.', worldMap(x.where(A.world()))),
    grow.length ? K.sect('What you find there', null, K.table(['', 'What', 'Where'], grow.map(([k, say]) => [icons([[k]]), thing(k, I.name(k)), say]), 'gw-fl-tab')) : null,
    x.lives ? K.sect('Who lives there', null, creatureTiles(x.lives)) : null,
    ...(x.chest || []).map((t) => K.sect(I.CHESTS[t][1], 'What may be inside.', lootTable(t))),
    x.water ? K.sect('What bites', null, catchTable(x.water)) : null,
  ];
}

// ================================================================ the creatures
const LIVE = {
  mossback: ['greenreach', 'By day'], skitter: ['saltdunes', 'By day'], snowmoth: ['frostmere', 'By day'], boghopper: ['mirewood', 'Day and night'], gloamhound: ['greenreach', 'At night, on the surface everywhere but the Mirewood'],
  flitter: ['underdeep', 'Under the ground, at any hour'], deepgrub: ['underdeep', 'At any hour'], embermite: ['ashen', 'At any hour'], blightcrawler: ['withering', 'At any hour'], duskstalker: ['greenreach', 'Anywhere on the surface at night, after the Turning'], nightwing: ['greenreach', 'Anywhere on the surface at night, after the Turning'],
  raider: ['greenreach', 'With the warband, wherever you live'], raidcaptain: ['greenreach', 'In the warband’s last wave'], hart: ['greenreach', `From ${clock(HART.FROM_HOUR)} until dawn`], blightheart: ['withering', 'Once the three small hearts are broken'], wyrm: ['ashen', 'When the idol calls it'],
};
const SAYS = {
  mossback: 'A slow, mossy lump that hops at you every second or so.', skitter: 'A quick runner over the sand. It climbs a single step without slowing.', snowmoth: 'It flies straight at you, and rises over walls.', boghopper: 'It hops far and often.',
  gloamhound: 'It hunts by night and is gone by morning.', flitter: 'A small flier of the caves.', deepgrub: 'Slow, in a shell that takes some of every blow.', embermite: 'It runs through magma unharmed, and hits hard.', blightcrawler: 'It crawls about on withered ground.',
  duskstalker: 'It hunts the turned world by night.', nightwing: 'It comes out of the dark sky.', raider: 'It comes for your people.', raidcaptain: 'It leads the last wave.',
  hart: 'An old and thorned thing that walks the hills at night.', blightheart: 'The great heart under the Withering. It does not move, and does not need to.', wyrm: 'A long worm of ash and fire. It swims through rock.',
};
const HOW = { hop: 'Hops', run: 'Runs', fly: 'Flies', crawl: 'Crawls' };
const title = (k) => (MOBS[k].boss ? 'The ' + MOBS[k].name.replace(/^the /i, '') : cap1(MOBS[k].name));
const PIC = { blightheart: 'blight' };
const creatureArt = (id, label, now) => A.scene(PIC[id] || id, label, now);
const BOSS = {
  hart: { figs: [['hart', 'It walks toward you'], ['hartwind', 'It lowers its head: get ready'], ['hartcharge', 'It charges'], ['hartstun', 'It hits a wall and is stunned'], ['hartvolley', 'It rears and throws thorns']],
    tips: [`It comes by itself, once a night, when you have ${HART.NEEDS_HP} health. It goes at dawn.`, `Stand near a wall. A charge into it stuns the Hart for ${secs(HART.STUN)}.`, `It throws ${HART.THORNS} thorns at a time, for ${HART.THORN_DMG} each. Under half its health it throws ${HART.THORNS_FAST}, and charges faster.`, `If you get ${HART.FAR} tiles away, it goes.`],
    call: 'antler_charm', after: () => ['Once it is beaten, ', thing('moonsilver'), ' shows in the Underdeep, and ', go('people', 'smith'), ' will want a home.'] },
  blightheart: { figs: [['hearts', 'Break three of these first'], ['blight', 'The Blight Heart'], ['blightpulse', 'It pulses, and bolts fly out'], ['blightbrood', 'It calls blight crawlers']],
    tips: [`Each pulse sends out ${BLIGHT.BOLTS} bolts, for ${BLIGHT.BOLT_DMG} each: one every ${secs(BLIGHT.PULSE)}, and every ${secs(BLIGHT.PULSE_FAST)} under half its health.`, `It calls a crawler every ${secs(BLIGHT.BROOD_EVERY)}, up to ${BLIGHT.BROOD} at once.`, `It fights only while you are within ${BLIGHT.WAKES} tiles.`],
    call: 'blight_censer', after: () => [go('rules', 'withering'), ' creeps at a third of its pace once the Heart is beaten.'] },
  wyrm: { figs: [['wyrm', `A head and ${WYRM.COILS} coils`], ['wyrmspit', 'It spits embers'], ['lair', 'Its hall']],
    tips: ['It passes through rock as if it were not there. Fight it in the open.', `The head hits for ${WYRM.DMG}, and the coils for ${WYRM.COIL_DMG}.`, `Every ${secs(WYRM.SPIT)} it spits ${WYRM.EMBERS} embers, for ${WYRM.EMBER_DMG} each.`],
    call: 'ember_idol', after: () => ['Its first fall brings ', go('rules', 'turning'), '.'] },
};
const blades = Object.keys(ITEMS).filter((k) => ITEMS[k].weapon === 'blade').sort((a, b) => ITEMS[a].dmg - ITEMS[b].dmg);
const kindOf = (k) => (MOBS[k].boss ? 'boss' : MOBS[k].raid ? 'raid' : MOBS[k].night ? 'night' : ['mossback', 'skitter', 'snowmoth', 'boghopper'].includes(k) ? 'day' : 'under');
const PET_SAYS = { mossling: 'A small mossy friend that hops after what threatens you.', moonmoth: 'A pale friend that flies at what threatens you.', wyrmling: 'A little one of the Ashen Wyrm’s kind, and on your side. It flies, and bites hardest of the three.' };
const CREATURES = [
  ...Object.keys(MOBS).filter((k) => !MOBS[k].part).sort((a, b) => MOBS[a].hp - MOBS[b].hp).map((k) => ({ id: k, name: title(k), text: SAYS[k], mob: MOBS[k], group: kindOf(k) })),
  ...Object.keys(E.PETS).map((k) => ({ id: k, name: cap1(E.PETS[k].name || k), pet: E.PETS[k], group: 'pet', rod: Object.keys(ITEMS).find((i) => ITEMS[i].calls === k), text: PET_SAYS[k] })),
];
const CKIND = { day: 'By day', night: 'By night', under: 'In the deep places', raid: 'Warband', pet: 'Familiar' };
function creatureFacts(x) {
  if (x.pet) return [['Damage', x.pet.dmg], ['How it moves', HOW[x.pet.move]], ['Called by', thing(x.rod, I.name(x.rod))], ['Mana', ITEMS[x.rod].mana], ['Strikes', `Every ${secs(E.PET.EVERY)}`], ['It stays', 'Until you fall']];
  const m = x.mob;
  return [['Health', n(m.hp)], ['Damage', m.dmg], ['Defence', m.def || 'None'], ['How it moves', HOW[m.move] && !m.boss ? `${HOW[m.move]}, ${perSec(m.speed)}` : null], ['Sees you from', m.boss || m.raid ? null : m.sees + ' tiles'], ['Where', m.raid ? 'On the surface' : go('places', LIVE[x.id][0])], ['When', LIVE[x.id][1]], ['Coins', m.boss ? null : I.span(...m.coin)]];
}
function creatureBody(x) {
  if (x.pet) return [K.sect('How to call it', null, h('div', { class: 'gw-fl-recs' }, recipes(I.from(x.rod).recipes)), itemTiles([x.rod])), K.sect('Good to know', null, dots('You can have ' + plural(E.PET.LIMIT, 'familiar') + ' at a time.', `It goes for anything within ${E.PET.SEES} tiles of you.`, 'Nothing hurts it.'))];
  const m = x.mob, b = BOSS[x.id], left = I.leaves(x.id);
  return [
    b ? K.sect('The fight', null, figs(...b.figs), dots(...b.tips)) : null,
    left.length ? K.sect('What it leaves', null, K.table(['', 'What', 'How many', 'How often'], left.map(([k, c, often]) => [icons([[k]]), thing(k, I.name(k)), String(c), often]), 'gw-fl-tab')) : null,
    b ? K.sect('Calling it again', null, itemTiles([b.call])) : null,
    b ? K.sect('Afterwards', null, h('p', null, b.after())) : null,
    K.sect('Blows to beat it', 'With each blade, plain, and no critical hits.', P.bars(blades.map((k) => ({ name: I.name(k), n: Math.ceil(m.hp / Math.max(1, ITEMS[k].dmg - (m.def || 0))), href: at('items', k) })), (v) => plural(v, 'blow'))),
    K.sect('What its blow does to you', 'In each set of armour, worn whole.', P.bars([{ name: 'No armour', n: m.dmg }, ...I.SETS.map((s) => ({ name: s.name, n: Math.max(1, m.dmg - Math.floor(s.all / 2)), href: at('items', s.pieces[1]) }))], (v) => v + ' health')),
  ];
}

// ================================================================ the people
const DOES = {
  wayfarer: 'Knows the way. Tells you the next thing worth doing, and wants one kind of fish a day.', trader: 'Buys and sells, and has a little of everything.', herbalist: 'Sells herbs, draughts and the only brewing pot.', mercenary: 'Sells a crossbow and barbed arrows.',
  tinkerer: `Makes one accessory out of two, for ${E.TINKER.COST} coins.`, smith: 'Sells arrows, and gives a weapon a new modifier.',
};
const needs = (k) => E.FOLK[k].needs.replace(/^you to /, 'you ').replace(/ to be /, ' is ');
const sellsAny = (k) => E.STOCK.some((q) => q.who === k);
const PEOPLE = Object.keys(E.FOLK).map((k) => ({ id: k, name: E.FOLK[k].name, text: DOES[k] }));
function folkBody(x) {
  return [
    sellsAny(x.id) ? K.sect('What they sell', null, stock(x.id)) : null,
    x.id === 'wayfarer' ? K.sect('The fish of the day', `Bring the one they ask for, once a day, for ${E.FISH.QUEST_COINS} coins.`, itemTiles(['minnow', 'silverfin', 'glowfish'])) : null,
    x.id === 'wayfarer' ? K.sect('What they tell you', 'The next step, when you ask. In this order:', dots('Cut wood and make a workbench.', 'Find copperleaf, then make a furnace, an anvil and a better pick.', 'Carry coins, and gather herbs, so that others will come.', 'Once the Hart is gone, dig for moonsilver.', 'Break the three hearts under the Withering.', 'Make the idol, and go down.')) : null,
    x.id === 'tinkerer' ? K.sect('What they make', 'You bring both, and get one that does what both did.', combos(), itemTiles(E.COMBOS.map((c) => c.out))) : null,
    x.id === 'smith' ? K.sect('Reforging', null, h('p', null, 'A weapon gets a new ', go('rules', 'modifiers', 'modifier'), ', never the one it had. It costs a quarter of what the weapon is worth, and at least 5 coins.'), P.bars(blades.map((k) => ({ name: I.name(k), n: E.reforgeCost(k), href: at('items', k), color: COIN })), (v) => plural(v, 'coin'))) : null,
    K.sect('A home for them', null, figs(['home', 'One room, with all it needs']), h('p', null, go('rules', 'homes', 'What a home needs'), ' is the same for everyone.')),
    K.sect('Good to know', null, dots('They wander by day, and go in at night.', 'If a creature strikes one down, they are back the next morning.', sellsAny(x.id) ? ['They buy nearly anything you bring. ', go('rules', 'trading', 'What things sell for')] : null)),
  ];
}

// ================================================================ the stars
const STAR = { home: ['homes', 'Build a home, and someone moves in.', ['rules', 'homes']], ashen: ['ashen', 'Go all the way down.', ['places', 'ashen']], hart: ['hart', 'Beat it, on any night.', ['creatures', 'hart']], blight: ['blight', 'Beat it, in its chamber under the Withering.', ['creatures', 'blightheart']], wyrm: ['wyrm', 'Beat it, at the bottom of the world.', ['creatures', 'wyrm']], turning: ['turning', 'See the world turn, when the Wyrm falls.', ['rules', 'turning']], warband: ['raidlast', 'Beat every wave of raiders.', ['rules', 'warband']] };
const STARS = Object.entries(E.MARKS).map(([id, m]) => ({ id, name: m.name, stars: m.stars, text: STAR[id][1] }));
const ALL = STARS.reduce((t, x) => t + x.stars, 0);

// ================================================================ the items
const KEYS = Object.keys(ITEMS);
const THINGS = KEYS.map((k) => ({ id: k, k, name: I.name(k), text: I.text(k), it: ITEMS[k], group: I.groupOf(k) }));
const groupName = Object.fromEntries(I.GROUPS.map((g) => [g[0], g[1]]));
const plus = (it) => (it.ammo && !it.weapon ? '+' : '') + it.dmg;
const stat = (it) => (it.power ? 'Power ' + it.power : it.dmg ? plus(it) + ' damage' : it.def ? it.def + ' defence' : it.range ? it.range + ' tiles' : null);
const PICKS = KEYS.filter((k) => ITEMS[k].tool === 'pick').sort((a, b) => ITEMS[a].tier - ITEMS[b].tier);
const pickFor = (tier) => PICKS.find((k) => ITEMS[k].tier >= tier);
const BRIGHTEST = Math.max(...Object.values(I.KINDS).map((q) => q.light || 0));
function itemFacts(x) {
  const { k, it } = x, t = I.tileOf(k), set = it.set && I.SETS.find((s) => s.id === it.set), dug = t && t.hard && !t.thing && !t.furn && t.hard < 1e5;
  return [
    ['Damage', it.dmg ? plus(it) : null], ['Power', it.power], ['Defence', it.def], ['Mana', it.mana ? `${it.mana} ${/^rod_/.test(k) ? 'to call' : 'a bolt'}` : null], ['Range', it.range ? it.range + ' tiles' : null],
    ['Shoots', it.weapon === 'bow' ? (it.ammo === 'pebble' ? thing('pebble', 'Pebbles') : 'Any arrow') : null], ['Worn', it.armour ? { helm: 'On the head', chest: 'On the body', legs: 'On the legs' }[it.armour] : it.acc ? 'As an accessory' : it.hook ? 'As your hook' : null],
    ['Set', set ? `${set.name}: ${set.all} defence worn whole` : null], ['Eaten', it.food ? it.food + ' health' : null],
    ['Broken by', dug ? [t.tier ? [thing(pickFor(t.tier), I.name(pickFor(t.tier))), ' or better'] : 'Any pick', k === 'emberite' ? [', with a ', thing('magma_charm')] : ''] : null], ['Takes', dug ? `${secs(Math.ceil(t.hard / ITEMS[pickFor(t.tier)].power))} with that pick` : null],
    ['Light', t && t.light ? `${t.light} of ${BRIGHTEST}` : null], ['Sells for', k === 'coin' ? null : I.WORTH[k] ? plural(I.WORTH[k], 'coin') : 'Nobody buys it'],
  ];
}
const CRATE = ['draught', 'torch', 'arrow', 'copper_bar', 'iron_bar', 'rope'];
function whereFrom(k) {
  const f = I.from(k);
  return [
    ...f.grows.map(([p, say]) => [A.scene(sceneOf(p), nameOf('places', p)), go('places', p), say]),
    ...f.chests.map((c) => { const [p, say] = I.CHESTS[c.t]; return [A.scene(p === 'underdeep' ? 'chest' : sceneOf(p), say), go('places', p, say), `${c.n}, ${c.odds >= 100 ? 'always' : `in ${c.odds}% of them`}`]; }),
    ...f.creatures.map((c) => [creatureArt(c.m, nameOf('creatures', c.m)), go('creatures', c.m), `${c.n}, ${c.often.charAt(0).toLowerCase() + c.often.slice(1)}`]),
    ...f.sold.map((q) => [A.scene(q.who, E.FOLK[q.who].name), go('people', q.who), `Sold for ${plural(q.price, 'coin')}`]),
    ...f.waters.map((w) => [A.scene({ surface: 'fish', frost: 'fishice', mire: 'fishmire', deep: 'fishdeep' }[w.w], I.WATERS[w.w][1]), go('rules', 'fishing', I.WATERS[w.w][1]), `${w.odds}% of what bites`]),
    f.raid ? [A.scene('raidlast', 'The last wave'), go('rules', 'warband'), `${f.raid} for beating it`] : null,
    k === 'coin' || CRATE.includes(k) ? [A.scene('fish', 'Fishing'), thing('crate', 'A crate'), k === 'coin' ? 'Some in every one' : 'In some of them'] : null,
    k === 'chest' ? [A.scene('chest', 'A chest'), go('rules', 'chests', 'Any chest you have emptied'), 'Take it up and it is yours'] : null,
    f.start ? [A.scene('start', 'Your first morning'), go('rules', 'start', 'Your first pack'), String(f.start)] : null,
  ].filter(Boolean);
}
function itemBody(x) {
  const { k, it } = x, f = I.from(k), into = I.into(k), use = A.use(k, x.name), set = it.set && I.SETS.find((s) => s.id === it.set), by = {}, found = whereFrom(k);
  for (const r of f.recipes) (by[r.at] = by[r.at] || []).push(r);
  const kin = KEYS.filter((q) => I.groupOf(q) === x.group), i = kin.indexOf(k), like = [...kin.slice(i + 1), ...kin.slice(0, i)].slice(0, 7);
  const combo = E.COMBOS.find((c) => c.a === k || c.b === k);
  return [
    use ? K.sect(it.place || it.wall ? 'In the world' : 'In use', null, P.figs(P.fig(use, x.name))) : null,
    set ? K.sect('The whole set', `${set.all} defence worn whole: ${set.pieces.map((q) => ITEMS[q].def).join(' + ')}, and ${set.bonus} for the set.`, itemTiles(set.pieces)) : null,
    f.recipes.length ? K.sect('How it is made', null, Object.entries(by).map(([st, l]) => h('div', { class: 'gw-fl-by' }, h('p', null, st ? ['At ' + (st === 'anvil' ? 'an ' : 'a '), thing(st)] : 'By hand'), h('div', { class: 'gw-fl-recs' }, recipes(l))))) : null,
    f.combo ? K.sect('How it is made', null, h('p', null, go('people', 'tinkerer'), ` makes it out of two, for ${E.TINKER.COST} coins.`), h('div', { class: 'gw-fl-recs' }, makes([[f.combo.a], [f.combo.b]], k))) : null,
    found.length ? K.sect('Where to get it', null, K.table(['', 'Where', 'How many'], found, 'gw-ds-pics')) : null,
    into.length ? K.sect('What it goes into', null, h('div', { class: 'gw-fl-recs' }, recipes(into))) : null,
    combo ? K.sect('Two into one', null, h('div', { class: 'gw-fl-recs' }, makes([[combo.a], [combo.b]], combo.out))) : null,
    it.weapon && it.dmg ? K.sect('Beside the others', null, P.bars(KEYS.filter((q) => ITEMS[q].weapon === it.weapon && ITEMS[q].dmg).sort((a, b) => ITEMS[a].dmg - ITEMS[b].dmg).map((q) => ({ name: I.name(q), n: ITEMS[q].dmg, href: at('items', q), now: q === k })), (v) => v + ' damage')) : null,
    like.length ? K.sect('More like it', null, smallTiles(like, (q) => stat(ITEMS[q]))) : null,
  ];
}

// ================================================================ the sections
/** What the rules' pages are made with. (h, K and P come with the first page shown, so they are asked for each time.) */
const T = { E, A, at, go, thing, things, fig, figs, dots, pics, icons, recipes, recipeLine, itemTiles, perSec, secs, clock, creatureTiles, peopleTiles, useFigs, modOdds, lootTable, catchTable, stock, combos, nameOf,
  h: (...a) => h(...a), K: Object.fromEntries(['sect', 'table', 'grid'].map((f) => [f, (...a) => K[f](...a)])), P: Object.fromEntries(['bars', 'many', 'figs', 'fig'].map((f) => [f, (...a) => P[f](...a)])) };
const plate = (...kids) => h('span', { class: 'gw-fl-plate' }, ...kids);
const byGroup = (l) => l.map(([g, t, sub]) => ({ title: t, sub, test: (x) => x.group === g }));
const COVER = ['pick_copper', 'sword_ember', 'bow_moon', 'iron_chest', 'draught', 'crystal', 'hook_iron', 'lantern'];
const S = {
  rules: { label: 'How it plays', kind: 'Rule', short: 'Digging, building, fighting and the big things, a page each.', sub: 'Every rule of the world, with a picture of it.', items: rules(T), cover: 'home', groups: byGroup(RULE_GROUPS),
    art: (x) => (x.art ? plate(x.art()) : x.use ? A.use(x.use, x.name) : A.scene(x.scene, x.name)), pic: (x) => (x.art ? A.item('iron_chest', x.name, true) : x.use ? A.use(x.use, x.name, true) : A.scene(x.scene, x.name, true)), facts: (x) => x.facts() || [], body: (x) => x.body() },
  places: { label: 'Places', kind: 'Place', short: 'From the sky isles to the Wyrm’s lair.', sub: 'Every world has all of these, in a different shape. The pictures are of one world.', items: PLACES, cover: 'mirewood', art: (x) => A.scene(x.scene, x.name), pic: (x) => A.scene(x.scene, x.name, true),
    groups: byGroup([['top', 'On the surface and above'], ['sick', 'The Withering'], ['under', 'Under the ground'], ['ash', 'At the bottom']]),
    facts: (x) => x.facts.map(([a, b]) => [a, typeof b === 'function' ? b() : b]), body: placeBody,
    after: () => K.sect('The whole of one world', `${n(E.WORLD.W)} tiles wide and ${E.WORLD.H} deep. The game’s own map shows only what you have seen.`, worldMap()) },
  creatures: { label: 'Creatures', kind: 'Creature', short: 'What hops, runs, flies and crawls, with three bosses and two friends.', sub: 'Everything that moves, what it leaves, and how many blows it takes.', items: CREATURES, cover: 'hartvolley', art: (x) => creatureArt(x.id, x.name), pic: (x) => creatureArt(x.id, x.name, true),
    meta: (x) => (x.pet ? `${x.pet.dmg} damage` : `${n(x.mob.hp)} health · ${x.mob.dmg} damage`), chips: (x) => [x.group === 'boss' ? K.chip('Boss', 'gw-ds-boss') : K.chip(CKIND[x.group])],
    groups: byGroup([['day', 'On the surface'], ['night', 'At night'], ['under', 'In the deep and sick places'], ['raid', 'The warband'], ['boss', 'Bosses'], ['pet', 'Familiars']]),
    sorts: [{ id: 'usual', label: 'By where they are' }, { id: 'hp', label: 'By health', cmp: (a, b) => (b.mob ? b.mob.hp : 0) - (a.mob ? a.mob.hp : 0) }, { id: 'dmg', label: 'By damage', cmp: (a, b) => (b.mob || b.pet).dmg - (a.mob || a.pet).dmg }, { id: 'name', label: 'By name', cmp: (a, b) => a.name.localeCompare(b.name) }],
    facts: creatureFacts, body: creatureBody },
  items: { label: 'Items', kind: 'Item', grid: 'mons', cls: 'gw-fl-tile', short: 'Every tool, weapon, block and herb, and how each is made.', sub: 'Everything you can carry: how it is made, where it is found, and what it goes into.', items: THINGS, art: (x) => A.item(x.k, x.name), big: (x) => plate(A.item(x.k, x.name)), pic: (x) => A.item(x.k, x.name, true),
    coverArt: () => h('span', { class: 'gw-fl-cover' }, COVER.map((k) => A.item(k, I.name(k)))), meta: (x) => stat(x.it), brief: true, chips: (x) => [K.chip(groupName[x.group])], groups: byGroup(I.GROUPS),
    filters: [{ id: 'kind', label: 'Any kind', options: I.GROUPS.map(([g, t]) => [g, t]), test: (x, v) => x.group === v }, { id: 'at', label: 'Made anywhere', options: [...Object.entries(I.STATION).map(([k, t]) => [k || 'hand', t]), ['none', 'Not made']], test: (x, v) => { const r = E.RECIPES.filter((q) => q.out === x.k); return v === 'none' ? !r.length : r.some((q) => (q.at || 'hand') === v); } }],
    sorts: [{ id: 'usual', label: 'By kind' }, { id: 'name', label: 'By name', cmp: (a, b) => a.name.localeCompare(b.name) }, { id: 'worth', label: 'By price', cmp: (a, b) => (I.WORTH[b.k] || 0) - (I.WORTH[a.k] || 0) }],
    facts: itemFacts, body: itemBody },
  people: { label: 'People', kind: 'Person', short: 'Who moves in, what brings them and what they sell.', sub: 'Six people are looking for a home. Each waits for something you do.', items: PEOPLE, cover: 'smith', art: (x) => A.scene(x.id, x.name), pic: (x) => A.scene(x.id, x.name, true),
    facts: (x) => [['Comes when', x.id === 'wayfarer' ? 'There is a home for them' : cap1(needs(x.id))], x.id === 'tinkerer' ? ['Where that is', [thing('old_gear', 'The old gear'), ', in ', go('places', 'tower', 'the sunken tower')]] : ['', ''], ['Health', E.N.HP], ['Sells', E.STOCK.some((q) => q.who === x.id) ? plural(E.STOCK.filter((q) => q.who === x.id).length, 'thing') : 'Nothing'], ['Buys from you', sellsAny(x.id) ? 'Yes' : 'No']], body: folkBody },
  stars: { label: 'Stars', kind: 'Milestone', short: `Seven milestones, ${ALL} stars in all.`, sub: `Each milestone pays its stars once, whichever world you reach it in: ${ALL} in all.`, items: STARS, cover: 'turning', art: (x) => A.scene(STAR[x.id][0], x.name), pic: (x) => A.scene(STAR[x.id][0], x.name, true), meta: (x) => x.stars + ' stars',
    facts: (x) => [['Pays', x.stars + ' stars'], ['How often', 'Once for each account'], ['How', go(...STAR[x.id][2])], ['Playing together', 'Everyone there is paid']],
    body: (x) => [K.sect('What it pays', null, P.stars(x.stars)), K.sect('Beside the others', null, P.bars(STARS.map((q) => ({ name: q.name, n: q.stars, now: q.id === x.id, href: at('stars', q.id), color: STARC })), (v) => v + ' stars'))] },
};

// ================================================================ drawing them
const TABS = Object.entries(S).map(([id, X]) => [id, X.label]);
const tile = (s) => (x) => K.tile({ href: at(s, x.id), id: x.id, cls: S[s].cls || 'scn', art: S[s].art(x), name: x.name, meta: S[s].meta ? S[s].meta(x) : null, text: S[s].brief ? null : x.text });
function overview() {
  K.put('', [
    K.hero({ title: 'Flatlands', art: '/site/og/flatlands.jpg', lead: 'A dig-and-build sandbox: one wide world made from a seed, to mine, build in and make your own. People move into the homes you build. Three bosses stand between you and the Turning.', links: [[at('rules'), 'How it plays'], [at('items'), 'Every item'], ['../learnmagepunk/#flatlands', 'Learn to play']] }),
    K.index(Object.keys(S).map((s) => ({ href: at(s), name: S[s].label, n: S[s].items.length, text: S[s].short, art: S[s].coverArt ? S[s].coverArt() : A.scene(S[s].cover, S[s].label) }))),
    K.sect('One world', `${n(E.WORLD.W)} tiles wide and ${E.WORLD.H} deep: the dunes, the hills, the snow and the mire, with isles over them and fire below.`, worldMap()),
    K.sect('The bosses', null, creatureTiles(['hart', 'blightheart', 'wyrm'])),
    K.sect('Five metals', null, itemTiles(I.TIERS.map((t) => t.ore))),
  ]);
}
function list(s) {
  const X = S[s];
  K.gallery({ path: s, title: X.label, sub: X.sub, items: X.items, name: (x) => x.name, text: (x) => x.text || '', tile: tile(s), grid: X.grid || 'scenes', groups: X.groups, filters: X.filters, sorts: X.sorts });
  if (X.after) { const box = document.querySelector('#content > .gw'); if (box) box.append(X.after()); }
}
function one(s, id) {
  const X = S[s], i = X.items.findIndex((x) => x.id === id), x = X.items[i];
  if (!x) return K.notFound();
  const next = [...X.items.slice(i + 1), ...X.items.slice(0, i)], near = [...next.filter((y) => y.group === x.group), ...next.filter((y) => y.group !== x.group)].slice(0, 4);
  return K.page({ section: s, sectionName: X.label, title: x.name, chips: X.chips ? X.chips(x) : null, lead: x.text, art: (X.big || X.art)(x), facts: X.facts(x),
    body: [...X.body(x).filter(Boolean), s === 'items' ? null : K.sect('More ' + (s === 'rules' ? 'rules' : X.label.toLowerCase()), null, K.grid('scenes', near.map(tile(s))))].filter(Boolean), ...K.beside(X.items, i, (y) => at(s, y.id), (y) => y.name) });
}
export async function view(lent, [section, id]) {
  if (!K) { K = makeKit(lent, { id: 'flatlands', name: 'Flatlands', play: '../flatlands/', tabs: TABS }); h = K.h; P = parts(K, { fmt: n }); }
  await A.ready();
  return () => (!section ? overview() : !Object.hasOwn(S, section) ? K.notFound() : id ? one(section, id) : list(section));
}
let found = null;
export const search = () => (found = found || Object.entries(S).flatMap(([s, X]) => X.items.map((x) => { let img = null; return { name: x.name, text: x.text || '', kind: X.kind, href: at(s, x.id), get img() { return (img = img || (s === 'items' ? X.pic(x).toDataURL('image/png') : X.pic(x).toDataURL('image/jpeg', 0.7))); } }; })));
export const PAGES = Object.fromEntries(Object.entries(S).map(([s, X]) => [s, X.items.map((x) => x.id)]));
export { A as art, I as said, V };
