// designwiki/games/descent.js — Descent on the design wiki: a page with a picture for every area, creature, item, trap and
// person in its Codex, and for each part of its rules. The pictures (descent_art.js) are levels drawn by the game itself;
// the numbers are read from the game's own modules as the page opens; what lives where is descent_lives.js.
//
// THE SECRET ROUTE IS NOT TOLD HERE (the owner's rule): the Codex's `secrets` group and its two shut entries have no page,
// no link and no word in the search. They show as "???".
import * as A from './descent_art.js';
import { LIVES, LOOSE, PRICE_UP, TRAP_IN, kindOf, homes } from './descent_lives.js';
import { does, n, sec, clock, tiles, px } from './descent_creatures.js';
import { makeKit, plural, cap1 } from './kit.js';
import { parts } from './rungame.js';
import * as E from '/descent/js/engine.js';
import * as CX from '/descent/js/codex.js';
import { M, makePlayer } from '/descent/js/move.js';
import { H } from '/descent/js/harm.js';
import { P as TH, KINDS } from '/descent/js/things.js';
import { L } from '/descent/js/liquid.js';
import { BD } from '/descent/js/bonds.js';
import { FG } from '/descent/js/forge.js';
import { TR } from '/descent/js/traps.js';
import { ST } from '/descent/js/stones.js';
import { CU } from '/descent/js/currents.js';
import { FR } from '/descent/js/frost.js';
import { SP, MO } from '/descent/js/hollows.js';
import { MN, MC } from '/descent/js/mines.js';
import { WK } from '/descent/js/works.js';
import { BOSS } from '/descent/js/boss.js';
import { MC as MOTHER } from '/descent/js/mothercap.js';
import { CW, CREW } from '/descent/js/crew.js';
import { DIG } from '/descent/js/camp.js';
import { TEAM } from '/descent/js/team.js';
import { COURSE, hintAt } from '/descent/js/course.js';
import { TD } from '/descent/js/trade.js';

let K = null, P = null, h = null;
const at = (...p) => ['#/descent', ...p.map((x) => encodeURIComponent(x))].join('/');
const say = (id) => CX.BY_ID[id].text, nameOf = (id) => CX.BY_ID[id].name;
const SHUT = ['archive', 'wisp'];   // (their pictures say ???; nothing here links to them)
const codex = (group) => CX.ENTRIES.filter((e) => e.group === group && !SHUT.includes(e.id));
const and = (l) => l.join(', ').replace(/, ([^,]*)$/, ' and $1');
const joined = (nodes) => nodes.flatMap((x, i) => (i ? [i === nodes.length - 1 ? ' and ' : ', ', x] : [x]));
const hearts = (v) => plural(v, 'heart');
const rise = (v) => { let y = 0; for (; v > 0; v -= M.GRAV_UP) y += v; return y / 256; };   // how high a jump goes, in pixels
const up = (v) => `${rise(v).toFixed(0)} px (${(rise(v) / 16).toFixed(1)} tiles)`;
const perSec = (sub) => `${Math.round(sub / 256 * 60)} px/s (${(sub / 256 * 60 / 16).toFixed(1)} tiles)`;
/** A list. An array of plain sentences is that many rows; an array with a link in it is one. */
const dots = (...l) => h('ul', { class: 'gw-list' }, l.flatMap((x) => (Array.isArray(x) && x.every((y) => typeof y === 'string') ? x : [x])).filter(Boolean).map((x) => h('li', null, ...[].concat(x))));
const fig = (id, cap) => P.fig(LIVES[id] ? A.areaView(id, cap) : A.scene(id, cap), cap);
const figs = (...l) => P.figs(...l.map(([id, cap]) => fig(id, cap)));
const go = (section, id, text) => K.link(at(section, id), text || nameOf(id));
const start = makePlayer(0, 0);

// ================================================================ how it plays
const course = [['run', 0], ['ledge', 14], ['crawl', 23], ['spikes', 31], ['climb', 38], ['rock', 48], ['blast', 56], ['rope', 62], ['rat', 75], ['chest', 83], ['exit', 90]];
const LEVELS = E.route(E.RULES_REV, '', 0).reduce((t, k) => t + (E.AREAS[k] ? E.AREAS[k].levels : 0), 0);
const dearer = `Every price goes up by ${n(PRICE_UP)} for each level down.`;
const STAR_ROWS = [['Each level cleared', E.STARS.LEVEL], [`Each ${n(E.STARS.GOLD_PER)} gold of the final score`, 1], ['Beating the Gearmaw', E.STARS.BOSS], ['A secret', E.STARS.ARCHIVE],
  ['Coming through act 2 (the Gearmaw\'s stars are kept as you go deeper)', E.STARS.DEEP], [`Beating ${E.MOTHER_NAME}`, E.STARS.MOTHER], ['Bringing an adventurer out of a crypt (once each)', CW.STARS]];
const RULES = [
  { id: 'run', name: 'A run', scene: 'exit', text: 'New levels every run, one life, and two bosses.',
    facts: () => [['Levels', `${LEVELS}, then the Gearmaw. ${E.LEVELS} in all`], ['You start with', `${hearts(H.HEARTS)}, ${start.bombs} bombs, ${start.ropes} ropes`], ['Score', 'Gold'], ['Rules', E.RULES_REV]],
    body: () => [
      K.sect('Down through the cave', null, dots('One life. When it ends, the run ends.', 'Every level is new, built from the run\'s seed. Find the way out, take what gold you dare.', ['The first area\'s last level has two ways down: the cyan door to ', go('places', 'cisterns', E.AREAS.cisterns.name), ', the orange door to ', go('places', 'forge', E.AREAS.forge.name), '.'],
        ['Under them both lies ', go('places', 'vaults', 'the Vaults'), ', then ', go('places', 'boss', 'the Gearmaw\'s hall'), '. When it falls you can leave, and the run is won. Or go deeper, into act 2.'], ['Act 2 ends in ', go('places', 'grotto', 'Mother Cap\'s grotto'), '.'], 'Leaving loses nothing: the run is saved at the exact moment and opens paused on the same tick.')),
      K.sect('The way down', 'Every area, in the order you meet them.', K.grid('scenes', S.places.items.filter((x) => E.AREAS[x.id] || x.boss).map(tile('places'))))] },
  { id: 'course', name: 'The training course', scene: 'run', text: 'One safe level that asks for each move in turn.',
    facts: () => [['Where', 'The camp'], ['You carry', `${COURSE.BOMBS} bombs and ${COURSE.ROPES} ropes`], ['Pays', 'Nothing: it is practice'], ['If you die', 'It starts again']],
    body: () => [K.sect('The whole course', 'Left to right, as the game lays it out.', h('div', { class: 'gw-scroll' }, A.courseMap('The training course'))),
      K.sect('What it asks for', 'The hint shown at each step.', figs(...course.map(([id, x]) => [id, hintAt(x)])))] },
  { id: 'moving', name: 'Moving', scene: 'jump', text: 'Run, jump, crawl, climb, and catch a ledge.',
    facts: () => [['Run', perSec(M.RUN)], ['Walk', perSec(M.WALK)], ['Crawl', perSec(M.CRAWL)], ['Climb', perSec(M.CLIMB)], ['Swim', perSec(M.SWIM)], ['A full jump rises', up(M.JUMP)]],
    body: () => [K.sect('The moves', null, figs(['run', `Run at ${tiles(M.RUN)}.`], ['jump', `Hold Jump to go higher: up to ${(rise(M.JUMP) / 16).toFixed(1)} tiles.`], ['crawl', 'Hold Down to crawl through a gap one tile high.'], ['climb', 'Up climbs ladders, vines and ropes.'], ['ledge', `Fall beside a ledge and push into it to catch it, within ${M.GRAB / 256} px of its top.`], ['cap', 'A bounce cap springs you up. Hold Jump to go higher still.'])),
      K.sect('How high you jump', null, P.bars([['A full jump', M.JUMP], ['With spring soles', M.JUMP_SOLES], ['Riding a cave strider', M.JUMP_RIDE], ['Off a bounce cap', M.BOUNCE], ['Off a bounce cap, Jump held', M.BOUNCE_HI]].map(([name, v]) => ({ name, n: Math.round(rise(v)) })), (v) => (v / 16).toFixed(1) + ' tiles')),
      K.sect('Small mercies', null, dots(`A jump still works for ${sec(M.COYOTE)} after you leave a ledge.`, `A jump pressed up to ${sec(M.BUFFER)} early is remembered.`, `You are ${M.W / 256} by ${M.H / 256} px standing, and ${M.HC / 256} px high crawling. A tile is 16.`, `Riding a strider you run at ${tiles(M.RUN_RIDE)}.`, `On ice you gain and lose speed slowly: ${Math.round(M.ACC / M.ACC_ICE * 10) / 10} times slower to get going, ${Math.round(M.DEC / M.DEC_ICE)} times slower to stop.`))] },
  { id: 'fighting', name: 'Fighting', scene: 'swing', text: 'A sword, a stomp, a throw, or the cave itself.',
    facts: () => [['The sword', '1 heart'], ['Its reach', px(TH.REACH)], ['Between blows', sec(TH.SWING_CD)], ['A stomp', '2 hearts, or 1 to something tough'], ['A thrown rock', hearts(KINDS.rock.dmg || 1)], ['A bomb', hearts(TH.BLAST_HURT)]],
    body: () => [K.sect('Ways to win', null, figs(['swing', 'Swing: 1 heart, and it breaks what is fragile.'], ['rat', 'Land on a creature to stomp it: 2 hearts, and you bounce off.'], ['rock', 'Throw a rock, a skull, a pot, or a stunned creature.'], ['blast', 'A bomb hurts everything near it, you too.'], ['spikes', 'Throw a creature onto spikes and it dies.'], ['press', 'A press crushes them as well as you.'], ['ember', 'Fire burns most creatures to death. Water puts it out, and kills an emberkin.'], ['strider', 'On a strider\'s back your hits land for 2.'])),
      K.sect('The bosses', null, K.grid('scenes', ['gearmaw', 'mothercap'].map((id) => tile('creatures')(S.creatures.items.find((x) => x.id === id))))),
      K.sect('Good to know', null, dots('Pick up a creature you have stunned and throw it at another.', 'A thing you throw can not hurt you just after it leaves your hand.', 'You can not stomp for half a second after being hurt.', ['A ', go('creatures', 'sentry'), '\'s shield turns a sword from the front. Get behind it.']))] },
  { id: 'hearts', name: 'Hearts and harm', scene: 'flat', text: 'What hurts you, how much, and what kills at once.',
    facts: () => [['Hearts', `${H.HEARTS} (heart tonics take you up to ${TD.MAX_HP})`], ['Knocked flat for', sec(H.STUN)], ['Safe after a hit', sec(H.BLINK)], ['A fall that knocks you flat', `${TH.FALL_STUN} tiles`], ['Poison', `A heart every ${sec(BD.POISON_EVERY)}`]],
    body: () => [K.sect('Death at once', null, figs(['spikes', 'Landing on spikes.'], ['press', 'A press coming down.'], ['magma', 'Going under magma.'], ['shade', 'The Hollowing\'s touch.'])),
      K.sect('What it costs', null, K.table(['', 'What', 'Hearts'], [...['icicle', 'slab', 'stone', 'arrow', 'vent', 'laser', 'saw'].map((id) => [A.scene(id, nameOf(id)), go('traps', id), String({ icicle: 2, slab: 2, stone: 2, arrow: KINDS.arrow.dmg, vent: 1, laser: 1, saw: 1 }[id])]), [A.scene('blast', 'A bomb'), go('items', 'bomb', 'A bomb\'s blast'), String(TH.BLAST_HURT)], [A.scene('ember', 'Fire'), 'Catching fire', String(TH.FIRE_HURT)]], 'gw-ds-pics')),
      K.sect('Two or more hearts at once knock you flat', null, figs(['flat', `Flat on your back for ${sec(H.STUN)}. What you held is dropped.`], ['poison', `Poison takes a heart every ${sec(BD.POISON_EVERY)} until it is cured.`]))] },
  { id: 'bombs', name: 'Bombs and fire', scene: 'blast', text: 'Open the rock, light the wood, and stand back.',
    facts: () => [['You start with', `${start.bombs} bombs`], ['Fuse', sec(TH.FUSE)], ['Breaks rock within', Math.sqrt(TH.BLAST).toFixed(1) + ' tiles'], ['Lights within', Math.sqrt(TH.SCORCH).toFixed(1) + ' tiles'], ['Hurts for', hearts(TH.BLAST_HURT)]],
    body: () => [K.sect('What a bomb does', null, figs(['bomb', 'Bomb throws one. With Down held it is set at your feet.'], ['blast', 'It breaks rock, throws what is loose, and sets off other bombs.'], ['vein', 'It breaks the gold out of a vein.'], ['ice', 'It breaks ice, and drops you in the water under it.'])),
      K.sect('What burns', null, figs(['climb', 'Ladders, vines, boards and ropes burn, and the fire spreads along them.'], ['rat', 'A burning rat runs, and lights what it crosses.'], ['mould', 'Fire burns mould away.'], ['magma', 'Magma lights what it touches. Water turns it to stone.'])),
      K.sect('In numbers', null, dots(`Wood burns for ${sec(TH.FIRE_TILE)}, and lights the wood beside it after ${sec(TH.SPREAD)}.`, `A thing or a creature burns for ${sec(TH.FIRE_THING)}.`))] },
  { id: 'swimming', name: 'Swimming', scene: 'water', text: 'Breath, currents, and what waits below.',
    facts: () => [['Speed', perSec(M.SWIM)], ['Breath', sec(L.AIR)], ['Then', `A heart every ${sec(L.DROWN_EVERY)}`], ['Where', 'The Drowned Cisterns, the Fungal Hollows and the Frost Deeps']],
    body: () => [K.sect('In the water', null, figs(['water', 'You sink slowly. Jump is a stroke upwards.'], ['current', `A current carries you at ${tiles(CU.PUSH)}. You swim ${tiles(M.SWIM)}, so you can fight it, slowly.`], ['eel', 'A cave eel darts at you.'], ['grasp', 'A grasper holds you under.'], ['ice', `Water in the Frost Deeps chills you: ${tiles(FR.CHILL_SPEED)} at most, for ${sec(FR.CHILL)}.`])),
      K.sect('Water and the rest', null, dots('Water runs. Break its wall with a bomb and the pool drains.', 'Magma and water make stone.', 'It puts fires out.', 'One level in three of the Cisterns slowly floods from the way in.'))] },
  { id: 'gold', name: 'Gold and prices', scene: 'gold', text: 'What everything is worth, and what the guild charges.',
    facts: () => [['A nugget', n(TD.NUGGET)], ['A gem', n(TD.GEM)], ['A vein, bombed out', n(TD.VEIN)], ['A chest', n(TD.CHEST)], ['A lockbox', n(TD.LOCKBOX)]],
    body: () => [K.sect('Gold', 'Gold is the score. It is also what you pay with.', figs(['gold', `A nugget is ${n(TD.NUGGET)}, a gem ${n(TD.GEM)}.`], ['vein', `A vein is ${n(TD.VEIN)}. In the Crystal Mines ${MC.DIG} blows of the sword knock out a gem.`], ['chest', `A chest is ${n(TD.CHEST)}. One in four has a crate of bombs as well.`], ['box', `A lockbox is ${n(TD.LOCKBOX)}. Bring it its key.`], ['gearopen', `The Gearmaw spills ${n(BOSS.GOLD)}.`], ['mothercap', `${E.MOTHER_NAME} spills ${n(MOTHER.GOLD)}.`])),
      K.sect('What the guild sells', dearer, K.table(['', 'Item', 'Price on level 1', 'What it does'], Object.entries(TD.ITEMS).map(([id, it]) => [A.scene(id, nameOf(id)), go('items', id), n(it.price), say(id)]), 'gw-ds-pics')),
      K.sect('Gold lying loose on a level', 'On average. Veins, chests and lockboxes come on top.', P.bars(Object.entries(LOOSE).map(([a, v]) => ({ name: E.AREAS[a].name, n: v, href: at('places', a) })))),
      K.sect('Curses', null, dots('A curse halves what a pick-up is worth. A heavy curse quarters it.'))] },
  { id: 'favour', name: 'Altars and curses', scene: 'altar', text: 'Lay the dead on an altar, and something answers.',
    facts: () => [['A boon', `Every ${BD.BOON_AT} favour`], ['The bigger offering', 'A living companion'], ['A curse', 'Your companion dies'], ['A heavy curse', 'You offer your companion']],
    body: () => [K.sect('What each is worth, laid dead on it', null, K.table(['', 'Creature', 'Favour'], Object.entries(BD.FAVOUR).sort((a, b) => a[1] - b[1]).map(([id, v]) => [A.scene(id, nameOf(id)), id === 'keeper' ? go('people', id) : go('creatures', id), String(v)]), 'gw-ds-pics')),
      K.sect('What a boon is', 'The first of these you need.', P.lines(['A curse is lifted.', 'Poison is cured.', `A heart, if you have fewer than ${H.HEARTS}.`, '2 bombs, or 2 ropes.'])),
      K.sect('The bigger offering', null, figs(['altar', 'Set your living companion on the altar. It asks once.'], ['hound', 'Yes: 2 hearts, 3 bombs and 3 ropes, and a heavy curse.'], ['shade', `Under a heavy curse the Hollowing comes ${sec(BD.HEAVY_HOLLOW)} sooner, and gold is worth a quarter.`]))] },
  { id: 'stars', name: 'Stars', scene: 'gearopen', text: 'What a run pays when it ends.',
    facts: () => STAR_ROWS.map(([k, v]) => [k, '★ ' + v]),
    body: () => [K.sect('Paid once, when the run ends', null, P.bars(STAR_ROWS.filter((r) => r[1] > 1).map(([name, v]) => ({ name, n: v })), (v) => '★ ' + v)),
      K.sect('Small print', null, dots('A run through one of the digger\'s tunnels pays half, and the levels it skipped pay nothing.', 'An abandoned run pays what it had banked at its last exit.', 'The training course pays nothing.')),
      K.sect('Where they come from', null, figs(['exit', 'Each level cleared.'], ['gold', `Each ${n(E.STARS.GOLD_PER)} gold.`], ['gearmaw', 'The Gearmaw.'], ['mothercap', E.MOTHER_NAME + '.'], ['crypt', 'Someone brought out of a crypt.']))] },
  { id: 'clock', name: 'The clock', scene: 'shade', text: `Stay ${clock(H.HOLLOW)} on a level and something comes for you.`,
    facts: () => [['The warning', clock(H.WARN)], ['The Hollowing', clock(H.HOLLOW)], ['Under a heavy curse', clock(H.HOLLOW - BD.HEAVY_HOLLOW)], ['Its speed', tiles(H.SHADE_SPEED)], ['Yours', tiles(M.RUN)]],
    body: () => [K.sect('What happens', null, figs(['dark', `At ${clock(H.WARN)} you are warned.`], ['shade', `At ${clock(H.HOLLOW)} it comes through the rock, straight at you. It kills on touch.`], ['exit', 'It grows the longer you stay. The way out is the only way out.'])), K.sect('Its page', null, K.grid('scenes', [tile('creatures')(S.creatures.items.find((x) => x.id === 'shade'))]))] },
  { id: 'odd', name: 'Odd levels', scene: 'dark', text: 'Some levels are pitch dark, some echo, some flood.',
    facts: () => [['Pitch dark', 'At most 2 in an area'], ['Echoing', 'The Rootworks, from its second level'], ['Flooding', 'The Drowned Cisterns, 1 in 3']],
    body: () => [K.sect('The three', null, figs(['dark', 'Pitch dark: your lantern reaches a little way. About 6 torches wait to be lit, or carried.'], ['water', 'Flooding: a spring in the roof over the way in slowly fills the level.'], ['cart', 'Echoing: a bigger cave, 6 rooms by 6 where the others are 4 by 4.'])),
      K.sect('How often a level is dark', 'By area. "Never" on a level where it can not happen.', K.table(['Area', 'Chance'], AREA_IDS.map((a) => [go('places', a), chanceText(A.setFor(a).chances.dark, E.AREAS[a].levels)])))] },
  { id: 'coop', name: 'Together', scene: 'rescued', text: `Up to ${TEAM.MAX} of you in one cave.`,
    facts: () => [['Players', `Up to ${TEAM.MAX}`], ['Score', 'Everyone\'s gold together'], ['If you die', `You are out until the next level, then back with ${hearts(TEAM.BACK_HP)}`], ['The run ends', 'When all of you are out']],
    body: () => [K.sect('How it works', null, dots('Nothing is shared: your hearts, bombs, ropes and gold are your own.', 'The first to open the way down takes everyone.', 'Creatures mind the nearest of you.', 'Your blasts and throws can hurt each other.')), K.sect('Who can go', 'They play identically. Only the look differs.', K.grid('scenes', S.people.items.filter((x) => x.crew).map(tile('people'))))] },
  { id: 'watching', name: 'Watching and replays', area: 'cisterns', text: 'Friends can watch live, and every run is kept.',
    facts: () => [['Kept on the device', 'Your last 20 runs'], ['Leaderboards', 'The best run of each player by gold; full runs and tunnel runs apart']],
    body: () => [K.sect('How it works', null, dots('The same seed and the same buttons give the same run, tick for tick: that is what replays and watching are made of.', 'Signed in, your friends can watch a run live: their page runs the same engine on your buttons.', 'Every finished run is kept as a replay, with a link to the moment it ended.', 'A replay made on older rules plays on those rules.')),
      K.sect('What they would see', null, P.figs(...['roots', 'forge', 'frost', 'crystal'].map((a) => P.fig(A.areaView(a, E.AREAS[a].name), E.AREAS[a].name))))] },
  { id: 'codex', name: 'The Codex', shut: true, text: 'The camp\'s book of everything you have met.',
    facts: () => [['Entries', CX.ENTRIES.length], ...CX.GROUPS.map(([id, label]) => [label, CX.ENTRIES.filter((e) => e.group === id).length])],
    body: () => [K.sect('How it fills', null, dots(`${CX.ENTRIES.length} entries. In the game each shows ??? until you have met it.`, `${CX.ENTRIES.filter((e) => e.group === 'secrets').length} are secrets, and this wiki does not tell them.`, 'An entry stays open for good, whatever happens to the run.')),
      K.sect('What it covers', null, K.grid('scenes', ['creatures', 'items', 'traps', 'places', 'people'].map((s) => K.tile({ href: at(s), id: s, cls: 'scn', art: S[s].art(S[s].items[1], false), name: S[s].label, meta: plural(S[s].items.length, 'page') }))))] },
];

// ================================================================ places
const AREA_IDS = Object.keys(LIVES);
const ACT1 = ['roots', 'cisterns', 'forge', 'vaults', 'boss'], ACT2 = ['hollows', 'frost', 'crystal', 'clockwork', 'grotto'];
const PLACE = {
  roots: { door: 'The start of a run', next: ['cisterns', 'forge'], can: 'Up the ladders and vines, or down through the boards. Rats, threadlings and gloomwings: learn them here, they live all the way down.' },
  cisterns: { door: 'The cyan door', next: ['vaults'], can: 'Water, currents, eels and graspers. Watch your breath, and look for a ledge to hold before you swim against a current.' },
  forge: { door: 'The orange door', next: ['vaults'], can: 'Magma, flame vents and presses, all on their own clocks. Everything wooden here is waiting to burn.' },
  vaults: { door: 'Under both the Cisterns and the Forge', next: ['boss'], can: 'Falling slabs, rolling stones and suits of armour, and by far the most gold of any area. Always a key and its lockbox.' },
  hollows: { door: 'Deeper, once the Gearmaw has fallen', next: ['frost', 'crystal'], can: 'Bounce caps, shelves of fungus and glowing caps for light. Puffballs and sporelings put you, or anything, to sleep. Creeping mould slows you.' },
  frost: { door: 'The pale door', next: ['clockwork'], can: 'Floors of ice, great icicles, and pools frozen over. The water under them chills you.' },
  crystal: { door: 'The violet door', next: ['clockwork'], can: 'Lasers on a clock and mirrors that turn them. Weak roofs that cave in. Mine carts to ride, and gem veins the sword can chip out.' },
  clockwork: { door: 'Under both the Frost Deeps and the Crystal Mines', next: ['grotto'], can: 'Presses and flame vents again, with conveyor belts, clock gates and saw blades. Everything here keeps time: watch it once, then go.' },
  boss: { door: 'Under the last level of the Vaults', next: ['hollows'], art: 'gearmaw', boss: 'gearmaw' },
  grotto: { door: 'Under the last level of the Clockwork Depths', art: 'mothercap', boss: 'mothercap' },
};
const chanceAt = (l, i) => (l ? l[Math.min(i, l.length - 1)] : 0);
const chanceText = (l, levels) => { const c = Array.from({ length: levels }, (_, i) => chanceAt(l, i)), one = (v) => (v === 0 ? 'Never' : v === 1 ? 'Always' : '1 in ' + v); return c.every((v) => v === c[0]) ? one(c[0]) : c.map((v, i) => `Level ${i + 1}: ${one(v).toLowerCase()}`).join(', '); };
const CHANCES = [['shop', 'A guild stall', 'stall'], ['altar', 'An altar', 'altar'], ['vault', 'A hoard of gold behind rock', 'gold'], ['back_room', 'A room behind the level', 'behind'], ['machine_wide', 'A room two wide', 'jump'], ['machine_tall', 'A room two tall', 'climb'], ['machine_big', 'A room two by two', 'swing'], ['flooding', 'The level floods', 'water'], ['dark', 'Pitch dark', 'dark'], ['echoes', 'An echoing level', 'exit'], ['chest', 'A chest', 'chest'], ['key', 'A key and its lockbox', 'box']];
const often = (v) => (v >= 0.75 ? `About ${v >= 1 && v % 1 < 0.15 ? Math.floor(v) : Math.round(v * 2) / 2} a level` : v >= 0.45 ? 'On about half the levels' : v >= 0.3 ? 'On about one level in three' : 'On about one level in four');
/** The Codex creatures of an area, its own first. */
const livesIn = (a) => codex('creatures').filter((e) => LIVES[a][kindOf(e.id)] && !['keeper', 'enforcer'].includes(e.id)).sort((x, y) => homes(x.id).length - homes(y.id).length || LIVES[a][kindOf(y.id)] - LIVES[a][kindOf(x.id)]);
const trapsIn = (a) => codex('traps').filter((e) => TRAP_IN[e.id].includes(a)).sort((x, y) => TRAP_IN[x.id].length - TRAP_IN[y.id].length);

function areaBody(x) {
  const a = x.id, set = A.setFor(a), rooms = A.rooms(a), mine = livesIn(a);
  const list = CHANCES.filter(([k]) => set.chances[k] && set.chances[k].some((v) => v > 0));
  return [
    K.sect('Who lives here', (mine.some((e) => homes(e.id).length === 1) ? 'Its own creatures come first. ' : '') + 'How many is an average: a level can have more, or none.', K.grid('scenes', mine.map((e) => K.tile({ href: at('creatures', e.id), id: e.id, cls: 'scn', art: A.closeUp(e.id, e.name), name: e.name, meta: ['hound', 'owl', 'cat'].includes(e.id) ? 'One of the three on every level' : often(LIVES[a][kindOf(e.id)]) })))),
    K.sect('What to watch for', null, K.grid('scenes', trapsIn(a).map(tile('traps')))),
    list.length ? K.sect('What a level can hold', null, K.table(['', 'What', 'How often'], list.map(([k, label, pic]) => [A.scene(pic, label), label, chanceText(set.chances[k], E.AREAS[a].levels)]), 'gw-ds-pics')) : null,
    K.sect('A whole level', 'One the game made. The way in is at the top, the way out at the bottom.', h('div', { class: 'gw-scroll' }, A.levelMap(a, 'A whole level of ' + x.name))),
    K.sect('The rooms it is built from', `${rooms.length} drawn by hand. The game lays them side by side, flips them, and rolls what stands in each.`, K.capped(rooms, (r) => P.fig(A.room(a, r, `${r.label}, ${r.i + 1}`), `${r.label}, ${r.i + 1}`), 'rooms', 12)),
  ];
}
const bossBody = (x) => { const id = PLACE[x.id].boss; return [
  K.sect('Who waits here', null, K.grid('scenes', [tile('creatures')(S.creatures.items.find((c) => c.id === id))])),
  K.sect('The fight', null, id === 'gearmaw' ? figs(['gearmaw', 'Shut: only a bomb gets through its armour.'], ['gearopen', 'Open, after it hits the wall: everything hurts it.']) : figs(['mothercap', 'Her cap turns everything but a bomb.'], ['mothergills', 'Breathing, her gills open: everything hurts her.']), dots(does(id)))]; };
const INSIDE = {
  behind: { facts: () => [['How', 'Door, at a blue door'], ['Holds', 'Stalls, altars, crypts, a hoard, or a shortcut']],
    body: () => [K.sect('What you may find', null, K.grid('scenes', ['stall', 'altar', 'crypt'].map((id) => tile('places')(S.places.items.find((x) => x.id === id))))), K.sect('Good to know', null, dots('It is the same level, one layer back: the clock keeps running.', 'What you leave there stays there.'))] },
  stall: { facts: () => [['The counter reaches', `${TD.COUNTER / 16} tiles`], ['Sells', and(Object.values(TD.ITEMS).map((i) => i.name.toLowerCase()))]],
    body: () => [K.sect('What they sell', dearer, K.table(['', 'Item', 'Price on level 1', 'What it does'], Object.entries(TD.ITEMS).map(([id, it]) => [A.scene(id, nameOf(id)), go('items', id), n(it.price), say(id)]), 'gw-ds-pics')),
      K.sect('What makes them angry', null, dots('Taking a crate out of the stall without paying.', 'Breaking their goods.', 'Harming a tollkeeper.', ['After that the whole guild is hostile until the run ends, and an ', go('people', 'enforcer', 'enforcer'), ' waits at every exit.']))] },
  altar: { facts: () => [['A boon', `Every ${BD.BOON_AT} favour`]], body: () => [K.sect('What to lay on it', null, K.table(['', 'Creature', 'Favour'], Object.entries(BD.FAVOUR).sort((a, b) => a[1] - b[1]).map(([id, v]) => [A.scene(id, nameOf(id)), go(id === 'keeper' ? 'people' : 'creatures', id), String(v)]), 'gw-ds-pics')), K.sect('More', null, h('p', null, 'Boons, curses and the bigger offering: ', K.link(at('rules', 'favour'), 'Altars and curses'), '.'))] },
  crypt: { facts: () => [['Where', `Behind a door on level ${CW.LEVELS.slice(0, -1).join(', ')} or ${CW.LEVELS[CW.LEVELS.length - 1]}`], ['Pays', `${CW.STARS} stars, once each`]],
    body: () => [K.sect('Who may be inside', null, K.grid('scenes', S.people.items.filter((x) => x.crew && x.id !== CREW[0].id).map(tile('people')))), K.sect('Getting them out', null, figs(['crypt', 'Door opens it.'], ['rescued', 'They follow you. Reach the exit together and they wait at camp.']))] },
};
const PLACES = codex('places').sort((a, b) => order(a.id) - order(b.id)).map((e) => ({ ...e, boss: !!(PLACE[e.id] && PLACE[e.id].boss) }));
function order(id) { const l = [...ACT1, ...ACT2, 'behind', 'stall', 'altar', 'crypt']; return l.indexOf(id); }

// ================================================================ creatures
const FRIENDS = ['hound', 'owl', 'cat', 'strider'], BOSSES = ['gearmaw', 'mothercap'];
const sort1 = (e) => (BOSSES.includes(e.id) ? 'boss' : FRIENDS.includes(e.id) ? 'friend' : e.id === 'shade' ? 'shade' : 'wild');
const CREATURES = codex('creatures').map((e) => { const k = KINDS[kindOf(e.id)] || {}, live = homes(e.id); return { ...e, k, live, sort: sort1(e), own: live.length === 1 ? live[0][0] : BOSSES.includes(e.id) ? '' : live.length ? 'all' : '' }; });
const blows = String;
function beat(x) {
  const { hp, tough } = x.k, rows = [];
  if (!hp || x.sort !== 'wild') return null;
  rows.push([A.scene('swing', 'The sword'), 'The sword', x.id === 'sentry' ? `${hp} blows, from behind` : blows(hp)], [A.scene('jump', 'A stomp'), tough ? 'A stomp (it is tough: 1 each)' : 'A stomp', blows(Math.ceil(hp / (tough ? 1 : 2)))], [A.scene('rock', 'A thrown rock'), 'A thrown rock', blows(Math.ceil(hp / (KINDS.rock.dmg || 1)))], [A.scene('blast', 'A bomb'), 'A bomb', blows(Math.ceil(hp / TH.BLAST_HURT))]);
  return K.sect('How to beat it', 'How many it takes, if nothing else hurts it first.', K.table(['', 'With', 'Needs'], rows, 'gw-ds-pics'));
}
const traits = (k) => [k.tough && 'Tough', k.burns && 'Burns', k.cold && 'Cold', k.fungus && 'Fungus', k.pick && 'Can be carried', k.floats && 'Floats'].filter(Boolean);
const sizeOf = (k) => (k.w ? `${k.w} by ${k.h} px (a tile is 16)` : null);

// ================================================================ items
const ITEM = {
  rock: () => [['Weight', KINDS.rock.mass], ['Thrown', hearts(KINDS.rock.dmg || 1)], ['Each level', often(AVG('rock'))]], pot: () => [['Weight', KINDS.pot.mass], ['Each level', often(AVG('pot'))]], skull: () => [['Weight', KINDS.skull.mass], ['Each level', often(AVG('skull'))]],
  bomb: () => [['You start with', start.bombs], ['Fuse', sec(TH.FUSE)], ['Blast', hearts(TH.BLAST_HURT)], ['Breaks rock within', Math.sqrt(TH.BLAST).toFixed(1) + ' tiles']], rope: () => [['You start with', start.ropes]],
  gold: () => [['A nugget', n(TD.NUGGET)], ['A gem', n(TD.GEM)], ['Stars', `1 for each ${n(E.STARS.GOLD_PER)}`]], vein: () => [['Worth', n(TD.VEIN)], ['In the Crystal Mines', `${MC.DIG} blows of the sword, for a gem of ${n(MC.GEM)}`]],
  chest: () => [['Gold', n(TD.CHEST)], ['Bombs too', '1 in 4'], ['Each level', often(AVG('chest'))]], key: () => [['Opens', 'The lockbox on the same level'], ['Each level', often(AVG('box'))]], box: () => [['Gold', n(TD.LOCKBOX)], ['Each level', often(AVG('box'))], ['In the Vaults', 'Always one']],
};
const AVG = (k) => { const l = AREA_IDS.filter((a) => a !== 'vaults').map((a) => LIVES[a][k]); return l.reduce((t, v) => t + v, 0) / l.length; };
const ITEM_FIGS = {
  rock: [['rock', 'Down and Swing picks it up. Swing throws it.'], ['arrow', 'Thrown past an arrow trap, it spends the arrow.'], ['slab', 'Thrown under a slab, it brings it down early.']], pot: [['pot', 'Some hold gold. Some hold a threadling.'], ['digger', 'Carry one unbroken into the area the digger is tunnelling to.']], skull: [['skull', 'It breaks on the first thing it hits.']],
  bomb: [['bomb', 'Thrown, or set at your feet with Down.'], ['blast', 'Everything close by is hurt, you too.'], ['vein', 'It breaks gold out of the rock.']], rope: [['rope', 'It flies up and hangs from where it catches.'], ['climb', 'Hold Up to climb. It burns, so keep fire away.']], gold: [['gold', 'Walk over it to take it.'], ['vein', 'In the rock.'], ['chest', 'In a chest.'], ['pot', 'In some pots.']],
  vein: [['vein', 'Gold shows in the rock.'], ['blast', 'A bomb breaks it out.']], chest: [['chest', 'Door, or the sword, opens it.']], key: [['key', 'It takes your hands: no sword while you carry it.'], ['box', 'Touch the lockbox with it. A throw counts.']], box: [['box', 'Only the key opens it.'], ['key', 'The key is somewhere else on the level.']],
  bombs: [['stall', 'Carry it to the counter and press Door to pay.'], ['blast', 'Three bombs.']], ropes: [['stall', 'Carry it to the counter and press Door to pay.'], ['climb', 'Three ropes.']], tonic: [['tonic', `One heart more, up to ${TD.MAX_HP}.`]], soles: [['soles', `You jump ${(rise(M.JUMP_SOLES) / 16).toFixed(1)} tiles instead of ${(rise(M.JUMP) / 16).toFixed(1)}.`], ['jump', 'For the rest of the run.']], antidote: [['poison', `Poison takes a heart every ${sec(BD.POISON_EVERY)}.`], ['spider', 'Threadlings poison you.']],
};
const loose = ['rock', 'pot', 'skull', 'bomb', 'rope'], prize = ['gold', 'vein', 'chest', 'key', 'box'];

// ================================================================ traps
const TRAP = {
  spikes: { hurts: 'Kills', f: () => [['Set off by', 'Landing on them']], b: ['A creature thrown on them dies too.', 'A bomb breaks them.'] },
  arrow: { hurts: () => hearts(KINDS.arrow.dmg), f: () => [['Sees', `${TR.SEE} tiles along its row`], ['Shoots', 'Once']], b: ['Creatures and thrown things set it off as well.', 'The arrow stays where it lands, and can be thrown again.'] },
  crumble: { hurts: 'Only the fall', f: () => [['Holds for', sec(TR.CRUMBLE_TICKS)]], b: ['Keep moving and you are across before it goes.'] },
  slab: { hurts: () => hearts(KINDS.slab.dmg), f: () => [['Sees', `${TR.SLAB_SEE} tiles down`], ['Shakes for', sec(TR.SLAB_TICKS)]], b: ['Once it has fallen it is a step to stand on.'] },
  stone: { hurts: () => hearts(KINDS.stone.dmg || 2), f: () => [['Sees', `${ST.SEES} tiles along its row`], ['Shudders for', sec(ST.RUMBLE)], ['On a level', `${ST.MOST} at most`]], b: ['It hurts creatures in its way as well.'] },
  vent: { hurts: () => `${hearts(1)}, and you burn`, f: () => [['Its clock', sec(FG.VENT_CYCLE)], ['Glows at', sec(FG.VENT_WARN)], ['Fires for', sec(FG.VENT_CYCLE - FG.VENT_ON)], ['Flame', `${FG.FLAME} tiles high`]], b: ['It lights wood and creatures too.'] },
  press: { hurts: 'Kills', f: () => [['Its clock', sec(FG.PRESS_CYCLE)], ['Shakes for', sec(FG.PRESS_DOWN - FG.PRESS_WARN)], ['Down for', sec(FG.PRESS_CYCLE - FG.PRESS_DOWN)], ['Reach', `${FG.PRESS_REACH} tiles at most`]], b: ['It crushes creatures as well. Lead them under it.'] },
  cap: { hurts: 'Does no harm', f: () => [['Springs you', up(M.BOUNCE)], ['With Jump held', up(M.BOUNCE_HI)]], b: ['Creatures bounce on it too, and a cap toad goes much higher off one.'] },
  belt: { hurts: 'Does no harm', f: () => [['Carries you at', tiles(WK.BELT_V)], ['You run', tiles(M.RUN)], ['Length', `${WK.BELT_MIN} to ${WK.BELT_MAX} tiles`]], b: ['Loose things and creatures ride it as well.'] },
  gate: { hurts: 'Does no harm', f: () => [['Open for', sec(WK.OPEN)], ['Shut for', sec(WK.SHUT)]], b: ['The clock on it shows what is left.'] },
  saw: { hurts: () => `${hearts(1)}, and a knock`, f: () => [['Runs at', tiles(WK.SAW_V)], ['Its track', `${WK.SAW_MIN} tiles or more`], ['On a level', `${WK.SAWS} at most`]], b: ['Jump it as it comes. You run faster than it does.'] },
  laser: { hurts: () => hearts(1), f: () => [['Its clock', sec(MN.PERIOD)], ['Flickers for', sec(MN.WARN)], ['Fires for', sec(MN.ON)], ['On a level', `${MN.LASERS} at most`]], b: ['It hurts creatures too.', 'Mirrors turn it down a shaft. Break one and the beam goes straight on.'] },
  mirror: { hurts: 'Does no harm', f: () => [['Turns a beam', 'A quarter turn'], ['On a level', `${MN.MIRRORS} at most`]], b: ['Follow the slant to see where the beam will go.'] },
  cart: { hurts: () => `Creatures in its way, ${hearts(2)}`, f: () => [['Rolls at', tiles(MC.CART)], ['You run', tiles(M.RUN)], ['Its rail', `${MC.RAIL_MIN} tiles or more`]], b: ['It never leaves its rail, and does not come to the next level.'] },
  cavein: { hurts: () => hearts(KINDS.rock.dmg || 1) + ' a rock', f: () => [['Rumbles for', sec(MN.RUMBLE)], ['On a level', `${MN.WEAK} at most`]], b: ['Dust falls first. Run on, or step back.', 'Its rocks stay, and can be thrown.'] },
  ice: { hurts: 'Does no harm', f: () => [['Getting going', `${Math.round(M.ACC / M.ACC_ICE * 10) / 10} times slower`], ['Stopping', `${Math.round(M.DEC / M.DEC_ICE)} times slower`], ['A chill', `${sec(FR.CHILL)}, at ${tiles(FR.CHILL_SPEED)}`]], b: ['Skate seals are fastest on it.', 'A tortoise leaves more of it behind.'] },
  icicle: { hurts: () => hearts(KINDS.icicle.dmg), f: () => [['Sees', `${FR.ICICLE_SEES} tiles down`], ['Trembles for', sec(FR.ICICLE_SHAKE)], ['On a level', `About ${FR.ICICLES}`]], b: ['It hurts whatever it lands on. A rock thrown at it brings it down.'] },
  mould: { hurts: 'Does no harm', f: () => [['Holds you to', tiles(MO.SPEED)], ['You run', tiles(M.RUN)], ['Creeps every', sec(MO.EVERY)]], b: ['Jump over it.', 'A mould slug lays more.'] },
  puff: { hurts: () => `No harm, but you sleep for ${sec(SP.SLEEP)}`, f: () => [['Spores hang for', sec(SP.TICKS)], ['Breathed for', sec(SP.DROWSE)], ['You sleep', sec(SP.SLEEP)], ['Creatures sleep', sec(SP.CREATURE_SLEEP)]], b: ['Break it from far off, over something you would rather not fight.'] },
  water: { hurts: () => `A heart every ${sec(L.DROWN_EVERY)}, once out of breath`, f: () => [['Breath', sec(L.AIR)], ['You swim', tiles(M.SWIM)]], b: ['It puts out fires, and you.', 'It runs through any hole you make.'] },
  current: { hurts: 'Does no harm', f: () => [['Carries you at', tiles(CU.PUSH)], ['You swim', tiles(M.SWIM)], ['On a level', `${CU.MOST} at most`]], b: ['With it, the two speeds add up.', 'Loose things drift in it too.'] },
  magma: { hurts: () => `${hearts(1)}. Going under kills`, f: () => [['Lights', 'Whatever touches it']], b: ['Let water onto it and you can walk across the stone.'] },
};
const ways = { kills: ['spikes', 'press', 'magma'], clock: ['vent', 'gate', 'saw', 'laser'], use: ['cap', 'belt', 'mirror', 'cart', 'water', 'current'] };
const hurtsOf = (id) => { const v = TRAP[id].hurts; return typeof v === 'function' ? v() : v; };

// ================================================================ people
const PERSON = {
  digger: { facts: () => [['The Cisterns or the Forge', `${n(DIG.COST[0])} gold, and a pot`], ['The Vaults', `${n(DIG.COST[1])} gold, and a pot`], ['A tunnel run starts with', `${hearts(H.HEARTS)}, ${E.SHORT.BOMBS} bombs and ${E.SHORT.ROPES} ropes`]],
    body: () => [K.sect('Digging a tunnel', null, figs(['digger', 'The gold of every run that ends goes into their fund.'], ['pot', 'They also need an unbroken pot, carried down into the area they are digging to.'], ['vaults', 'The way to the Vaults is dug second.']), dots('A tunnel run has its own leaderboard.', 'It pays half the stars, and nothing for the levels it skipped.'))] },
  keeper: { facts: () => [['Hearts', KINDS.keeper.hp], ['A blow', hearts(KINDS.keeper.bite)], ['Favour on an altar', BD.FAVOUR.keeper]],
    body: () => [K.sect('Their stall', null, K.grid('scenes', [tile('places')(S.places.items.find((x) => x.id === 'stall'))])), K.sect('If you cross them', null, figs(['stall', 'They mind their stall, and mean you no harm.'], ['keeper', `Robbed or hurt, they run at you, ${hearts(KINDS.keeper.bite)} a blow.`], ['enforcer', 'And the guild remembers.']))] },
  enforcer: { facts: () => [['Hearts', KINDS.keeper.hp], ['A blow', hearts(KINDS.keeper.bite)], ['Where', 'At the exit of every level after a robbery']],
    body: () => [K.sect('What brings one', null, figs(['stall', 'Leaving a stall with something you have not paid for.'], ['keeper', 'Harming a tollkeeper.'], ['exit', 'From then on one waits by every way out.']))] },
};
const PEOPLE = [...CREW.map((c) => ({ id: c.id, name: c.name, text: c.text, crew: true })), ...codex('people').filter((e) => !CREW.some((c) => c.id === e.id))];
PEOPLE.sort((a, b) => ['digger', 'keeper', 'enforcer'].indexOf(a.id) - ['digger', 'keeper', 'enforcer'].indexOf(b.id));

// ================================================================ the sections
const sceneArt = (x, now) => A.scene(x.id, x.name, now);
const shutTile = (what) => K.tile({ id: null, cls: 'scn', art: A.shut('Not told here'), name: '???', text: `Not told here. The game has ${what} more, and you have to find it.` });
const S = {
  rules: { label: 'How it plays', kind: 'How it plays', short: 'The run, the moves, bombs, gold and stars', sub: 'Every rule of the cave, with a picture.', items: RULES, grid: 'scenes', art: (x, now) => (x.shut ? A.shut(x.name) : x.area ? A.areaView(x.area, x.name, now) : A.scene(x.scene, x.name, now)), lead: (x) => x.text, facts: (x) => x.facts(), body: (x) => x.body() },
  places: { label: 'Places', kind: 'Place', short: 'Eight areas, two bosses, and what hides inside', sub: 'Where a run takes you, and what you can find on a level.', items: PLACES, grid: 'scenes',
    art: (x, now) => (AREA_IDS.includes(x.id) ? A.areaView(x.id, x.name, now) : A.scene(PLACE[x.id] ? PLACE[x.id].art : x.id, x.name, now)),
    meta: (x) => (AREA_IDS.includes(x.id) ? plural(E.AREAS[x.id].levels, 'level') : x.boss ? 'Boss' : 'Inside a level'),
    groups: [{ title: 'Act 1', test: (x) => ACT1.includes(x.id) }, { title: 'Act 2', sub: 'Through the way deeper, once the Gearmaw has fallen.', test: (x) => ACT2.includes(x.id) }, { title: 'Inside the levels', test: () => true }],
    chips: (x) => [K.chip(ACT1.includes(x.id) ? 'Act 1' : ACT2.includes(x.id) ? 'Act 2' : 'Inside a level'), x.boss ? K.chip('Boss', 'gw-ds-boss') : null],
    lead: (x) => x.text, facts: (x) => { const q = PLACE[x.id]; if (!q) return INSIDE[x.id].facts(); return [['Levels', E.AREAS[x.id] ? E.AREAS[x.id].levels : null], ['Boss', q.boss ? go('creatures', q.boss) : null], ['Way in', q.door], ['Then', q.next ? joined(q.next.map((id) => go('places', id))) : 'The way out: the run is won'], ['Loose gold', LOOSE[x.id] ? `About ${n(LOOSE[x.id])} a level` : null]]; },
    body: (x) => { const q = PLACE[x.id]; return !q ? INSIDE[x.id].body() : [q.can ? K.sect('What it is like', null, h('p', null, q.can)) : null, ...(q.boss ? bossBody(x) : areaBody(x))]; },
    after: () => K.sect('One more place', null, K.grid('scenes', shutTile('one place'))) },
  creatures: { label: 'Creatures', kind: 'Creature', short: 'Everything that lives down there', sub: 'What it does, how to beat it, and where it lives.', items: CREATURES, grid: 'scenes', art: (x, now) => A.closeUp(x.id, x.name, now),
    meta: (x) => [x.k.hp && x.sort !== 'friend' ? hearts(x.k.hp) : null, x.own === 'all' ? 'Everywhere' : x.own ? E.AREAS[x.own].name : x.live.length ? plural(x.live.length, 'area') : null].filter(Boolean).join(' · ') || null,
    groups: [{ title: 'Bosses', test: (x) => x.sort === 'boss' }, { title: 'Friends', sub: 'They do you no harm.', test: (x) => x.sort === 'friend' }, { title: 'All through the cave', test: (x) => x.live.length > 1 || x.sort === 'shade' }, ...AREA_IDS.map((a) => ({ title: E.AREAS[a].name, sub: 'Found nowhere else.', test: (x) => x.own === a }))],
    filters: [{ id: 'area', label: 'Any area', options: AREA_IDS.map((a) => [a, E.AREAS[a].name]), test: (x, v) => x.live.some(([a]) => a === v) }, { id: 'bite', label: 'Any bite', options: [['0', 'Does not bite'], ['1', '1 heart'], ['2', '2 hearts']], test: (x, v) => x.sort !== 'shade' && String(x.k.bite || 0) === v }],
    sorts: [{ id: 'area', label: 'By area' }, { id: 'hp', label: 'Most hearts', cmp: (a, b) => (b.k.hp || 0) - (a.k.hp || 0) }, { id: 'name', label: 'By name', cmp: (a, b) => a.name.localeCompare(b.name) }],
    chips: (x) => [K.chip({ boss: 'Boss', friend: 'Friend', shade: 'Nothing hurts it', wild: 'Creature' }[x.sort], x.sort === 'boss' ? 'gw-ds-boss' : 'tag'), ...(x.sort === 'wild' ? traits(x.k).map((t) => K.chip(t)) : [])],
    lead: (x) => x.text,
    facts: (x) => [['Hearts', x.k.hp || null], ['Its bite', x.sort === 'shade' ? 'Kills' : x.k.bite ? hearts(x.k.bite) : x.sort === 'friend' ? null : 'None of its own'], ['Size', sizeOf(x.k)], ['Favour on an altar', BD.FAVOUR[x.id] || null], ['Lives in', x.live.length ? (x.live.length === AREA_IDS.length ? 'Every area' : joined(x.live.map(([a]) => go('places', a)))) : x.id === 'gearmaw' ? go('places', 'boss') : x.id === 'mothercap' ? go('places', 'grotto') : null]],
    body: (x) => [K.sect(x.sort === 'boss' ? 'The fight' : 'What it does', null, x.id === 'gearmaw' ? figs(['gearmaw', 'Shut: only a bomb gets through.'], ['gearopen', 'Open: hit it now.']) : x.id === 'mothercap' ? figs(['mothercap', 'Her cap turns everything but a bomb.'], ['mothergills', 'Her gills are open: hit her now.']) : null, x.sort !== 'boss' ? figs([x.id, x.name + ', in the cave.']) : null, dots(does(x.id))),
      beat(x),
      x.live.length && x.sort !== 'boss' ? K.sect('Where it lives', null, K.grid('scenes', x.live.map(([a, v]) => K.tile({ href: at('places', a), id: a, cls: 'scn', art: A.areaView(a, E.AREAS[a].name), name: E.AREAS[a].name, meta: ['hound', 'owl', 'cat'].includes(x.id) ? 'One of the three on every level' : often(v) })))) : null],
    after: () => K.sect('One more creature', null, K.grid('scenes', shutTile('one creature'))) },
  items: { label: 'Items', kind: 'Item', short: 'What you carry, throw, open and buy', sub: 'Loose things, treasure, and what the guild sells.', items: codex('items'), grid: 'scenes', art: sceneArt,
    meta: (x) => (TD.ITEMS[x.id] ? 'From ' + n(TD.ITEMS[x.id].price) + ' gold' : loose.includes(x.id) ? 'To throw' : 'Treasure'),
    groups: [{ title: 'To throw and use', test: (x) => loose.includes(x.id) }, { title: 'Treasure', test: (x) => prize.includes(x.id) }, { title: 'From the guild', sub: 'Carry it to the counter and press Door to pay.', test: () => true }],
    lead: (x) => x.text, facts: (x) => (ITEM[x.id] ? ITEM[x.id]() : [['Price', `${n(TD.ITEMS[x.id].price)} gold on level 1`], ['Deeper', `${n(PRICE_UP)} more for each level down`], ['Sold at', go('places', 'stall')]]), body: (x) => [K.sect('How it is used', null, figs(...ITEM_FIGS[x.id]))] },
  traps: { label: 'Traps', kind: 'Trap', short: 'Spikes, clocks, water and fire', sub: 'What the rooms themselves do to you, and how to use it.', items: codex('traps'), grid: 'scenes', art: sceneArt,
    meta: (x) => hurtsOf(x.id), filters: [{ id: 'area', label: 'Any area', options: AREA_IDS.map((a) => [a, E.AREAS[a].name]), test: (x, v) => TRAP_IN[x.id].includes(v) }],
    groups: [{ title: 'They kill', test: (x) => ways.kills.includes(x.id) }, { title: 'On a clock', test: (x) => ways.clock.includes(x.id) }, { title: 'You can use them', test: (x) => ways.use.includes(x.id) }, { title: 'The rest', test: () => true }],
    lead: (x) => x.text, facts: (x) => [['Harm', hurtsOf(x.id)], ...TRAP[x.id].f(), ['Found in', TRAP_IN[x.id].length === AREA_IDS.length ? 'Every area' : joined(TRAP_IN[x.id].map((a) => go('places', a)))]],
    body: (x) => [K.sect('Good to know', null, dots(TRAP[x.id].b)), K.sect('Where it is', null, K.grid('scenes', TRAP_IN[x.id].map((a) => tile('places')(PLACES.find((y) => y.id === a)))))] },
  people: { label: 'People', kind: 'Person', short: 'The four who go down, the digger and the guild', sub: 'Who you can play as, and who you meet.', items: PEOPLE, grid: 'scenes', art: sceneArt,
    groups: [{ title: 'Adventurers', sub: 'They play identically. Only the look differs.', test: (x) => x.crew }, { title: 'At camp', test: (x) => x.id === 'digger' }, { title: 'The Tollkeepers\' Guild', test: () => true }],
    meta: (x) => (x.crew ? (x.id === CREW[0].id ? 'Yours from the start' : 'Found in a crypt') : null), lead: (x) => x.text,
    facts: (x) => (x.crew ? [['Plays', 'The same as the others'], ['Joins you', x.id === CREW[0].id ? 'From the start' : 'Sealed in a crypt until you bring them out'], ['Pays', x.id === CREW[0].id ? null : `${CW.STARS} stars, once`]] : PERSON[x.id].facts()),
    body: (x) => (x.crew ? (x.id === CREW[0].id ? [K.sect('In the cave', null, figs(['run', 'The first one down.'], ['jump', 'You start every camp with them.']))] : [K.sect('Finding them', null, figs(['crypt', 'A crypt lies behind a blue door, on one of levels ' + CW.LEVELS.slice(0, -1).join(', ') + ' and ' + CW.LEVELS[CW.LEVELS.length - 1] + '.'], ['rescued', 'Open it and they follow you. Reach the exit together and they wait at camp.']))]) : PERSON[x.id].body()) },
};
const TABS = Object.entries(S).map(([id, X]) => [id, X.label]);

// ================================================================ drawing them
const tile = (s) => (x) => K.tile({ href: at(s, x.id), id: x.id, cls: 'scn', art: S[s].art(x, false), name: x.name, meta: S[s].meta ? S[s].meta(x) : null, text: x.text });
function overview() {
  const count = (s) => S[s].items.length;
  K.put('', [
    K.hero({ title: 'Descent', art: '/site/og/descent.jpg', lead: 'A run-based cave platformer: new levels every run, one life, and everything in the cave reacts to everything else. Gold is the score; knowledge is what you keep.', links: [[at('rules'), 'How it plays'], ['../learnmagepunk/#descent', 'Learn to play']] }),
    K.index(Object.keys(S).map((s) => ({ href: at(s), name: S[s].label, n: count(s), text: S[s].short, art: S[s].art(S[s].items[{ creatures: 1, items: 3, traps: 5, people: 1 }[s] || 0], false) }))),
    K.sect('The way down', `${LEVELS} levels, then the Gearmaw. Then act 2, if you dare.`, K.grid('scenes', PLACES.filter((x) => PLACE[x.id]).map(tile('places')))),
    K.sect('Who you can be', 'They play identically. Only the look differs.', K.grid('scenes', PEOPLE.filter((x) => x.crew).map(tile('people')))),
  ]);
}
function list(s) {
  const X = S[s];
  K.gallery({ path: s, title: X.label, sub: X.sub, items: X.items, name: (x) => x.name, text: (x) => x.text || '', tile: tile(s), grid: X.grid, groups: X.groups, filters: X.filters, sorts: X.sorts });
  if (X.after) { const box = document.querySelector('#content > .gw'); if (box) box.append(X.after()); }
}
function one(s, id) {
  const X = S[s], i = X.items.findIndex((x) => x.id === id), x = X.items[i];
  if (!x) return K.notFound();
  const near = [...X.items.slice(i + 1), ...X.items.slice(0, i)].slice(0, 4);
  K.page({ section: s, sectionName: X.label, title: x.name, chips: X.chips ? X.chips(x) : null, lead: X.lead(x), art: X.art(x, true), facts: X.facts(x),
    body: [...X.body(x).filter(Boolean), K.sect('More ' + (s === 'rules' ? 'rules' : X.label.toLowerCase()), null, K.grid('scenes', near.map(tile(s))))], ...K.beside(X.items, i, (y) => at(s, y.id), (y) => y.name) });
}
export async function view(lent, [section, id]) {
  if (!K) { K = makeKit(lent, { id: 'descent', name: 'Descent', play: '../descent/', tabs: TABS }); h = K.h; P = parts(K, { fmt: n }); }
  await A.ready();
  return () => (!section ? overview() : !Object.hasOwn(S, section) ? K.notFound() : id ? one(section, id) : list(section));
}
let found = null;
export const search = () => (found = found || Object.entries(S).flatMap(([s, X]) => X.items.map((x) => { let img = null; return { name: x.name, text: x.text || '', kind: X.kind, href: at(s, x.id), get img() { return (img = img || X.art(x, true).toDataURL('image/jpeg', 0.7)); } }; })));
export const PAGES = Object.fromEntries(Object.entries(S).map(([s, X]) => [s, X.items.map((x) => x.id)]));
export { A as art };
