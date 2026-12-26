// pokespire.js — POKESPIRE ON THE WIKI (#/pokespire…): a page for every Pokémon, card, ability, key item, held item, badge,
// region and event in the game, drawn from the game's own modules in /pokespire/js/ (so what is written here is what a run
// does). Built with ./kit.js.
import { makeKit, css, plural, cap1 } from './kit.js';
import { MOVE_CARDS, ABILITY_CARDS } from '/pokespire/js/cards.js';
import { CARD, ABILITY, typeEff } from '/pokespire/js/combat.js';
import { SPIRE_OFFERED } from '/pokespire/js/spirecards.js';
import { SPIRE2_OFFERED } from '/pokespire/js/spire2cards.js';
import { upKey } from '/pokespire/js/upgrades.js';
import { SPECIES } from '/pokespire/js/species.js';
import { levelUp, otherMoves, starterDeck, hpFor, DECK_SIZE } from '/pokespire/js/monsters.js';
import { KEY, badgeOf, KEY_ODDS } from '/pokespire/js/relics.js';
import { ITEMS } from '/pokespire/js/items.js';
import { ITEM_ICON } from '/pokespire/js/itemicons.js';
import { KEYWORD_NAMES, STATUS_KEYS, statusWord, tipsOfCard } from '/pokespire/js/words.js';
import { CAMPAIGNS, CAMPAIGN_IDS, STORY, BADGES } from '/pokespire/js/campaigns.js';
import { trainersOf, foundIn, placesOf, NATIVE, WILD_GROWS } from '/pokespire/js/realmap.js';
import { REGIONS, badgeArt, badgeSVG, isCrystal, regionMapSVG } from '/pokespire/js/themes.js';
import { faceHTML, portraitOf, TALE } from '/pokespire/js/story.js';
import { EVENTS, LEVELS, ACTS, MONEY, PRICE, priceTier, NODE_ODDS, REST_HEAL, KEY_FROM_ELITE, SPIRE, XP, xpNeed, TEAM_MAX, isLegendary, isFinal, stageOf, fromRegion } from '/pokespire/js/run.js';
import { SceneLayer } from '/pokespire/js/scenery.js';
import { PlaceLayer } from '/pokespire/js/places.js';
import { cardHTML, loadPainted } from '/pokespire/js/cardart.js';
import { startCardPaint, startCardTilt } from '/pokespire/js/cardpaint.js';

const TYPES = ['Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'];
const TYPE_COL = { Normal: '#a8a77a', Fire: '#ee8130', Water: '#6390f0', Grass: '#7ac74c', Electric: '#f7d02c', Ice: '#96d9d6', Fighting: '#c22e28', Poison: '#a33ea1', Ground: '#e2bf65', Flying: '#a98ff3', Psychic: '#f95587', Bug: '#a6b91a', Rock: '#b6a136', Ghost: '#735797', Dragon: '#6f35fc', Dark: '#705746', Steel: '#b7b7ce', Fairy: '#d685ad' };
const GAME = { id: 'pokespire', name: 'Pokespire', play: '/pokespire/', tabs: [['pokemon', 'Pokémon'], ['cards', 'Cards'], ['abilities', 'Abilities'], ['relics', 'Key items'], ['items', 'Held items'], ['regions', 'Regions'], ['events', 'Events'], ['words', 'Words']] };

// ---------------------------------------------------------------- what is in the game (worked out once)
const CARDS = [...CARD.values()].filter((c) => !c.up);
const OFFERED = new Set([...SPIRE_OFFERED, ...SPIRE2_OFFERED].map((c) => c.id));
/** What a card is, for the filters: [id, the group's name, one card's name]. */
const SETS = [['move', 'Pokémon moves', 'Pokémon move'], ['trainer', 'Trainer cards', 'Trainer card'], ['attack', 'Attacks of a type', 'Attack of a type'], ['made', 'Made by other cards', 'Made by other cards'], ['status', 'Statuses', 'Status'], ['curse', 'Curses', 'Curse'], ['quest', 'Quest cards', 'Quest card'], ['foe', 'Enemy cards', 'Enemy card']];
const SET_NAME = Object.fromEntries(SETS.map(([id, , one]) => [id, one]));
const MOVE_IDS = new Set(MOVE_CARDS.map((c) => c.id));
function setOf(c) {
  if (MOVE_IDS.has(c.id) || c.id === 'guard') return 'move';
  const p = c.id.slice(0, 3);
  return p === 'st-' ? 'status' : p === 'cu-' ? 'curse' : p === 'qu-' ? 'quest' : p === 'fo-' ? 'foe' : !OFFERED.has(c.id) ? 'made' : p === 'tr-' ? 'trainer' : 'attack';
}
const RARITY = { C: 'Common', U: 'Uncommon', R: 'Rare', S: 'Special' };
const TARGET = { self: 'Your side', enemy: 'One enemy', allEnemies: 'Every enemy', any: 'Anyone', ally: 'One of your Pokémon', randomEnemy: 'A random enemy' };
const abName = (a) => (/[A-Z]/.test(a.name) ? a.name : a.name.replace(/(^|[ -])[a-z]/g, (x) => x.toUpperCase()));
const byName = (a, b) => a.name.localeCompare(b.name);
/** Is this name said (as a word of its own) in the text? */
const says = (text, name) => new RegExp('\\b' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + 's?(?![\\w-])').test(text || '');

const spriteOf = (id) => '/overworld/data/pokemon/' + SPECIES[id].p;
const dexKey = (d) => (d == null ? 2e9 : d > 0 ? d : 1e9 - d);   // (the site's originals, with numbers under 0, come after the rest)
const MONS = Object.keys(SPECIES).map((id) => ({ id, s: SPECIES[id] })).sort((a, b) => dexKey(a.s.d) - dexKey(b.s.d) || a.id.length - b.id.length || a.id.localeCompare(b.id));
const dexNo = (s) => (s.d > 0 ? '#' + String(s.d).padStart(4, '0') : 'Original');
const NAME_COUNT = MONS.reduce((m, x) => m.set(x.s.n, (m.get(x.s.n) || 0) + 1), new Map());
/** Its name; two of one name (a form) say which they are. */
const monName = (id) => { const n = SPECIES[id].n, f = /_([a-z0-9_]+)$/.exec(id); return NAME_COUNT.get(n) > 1 && f ? `${n} (${f[1].split('_').map(cap1).join(' ')})` : n; };

let LEARN = null;
/** Who learns what: mv: move -> [{ id, lv (null: taught) }], ab: ability -> [species]. */
function learners() {
  if (LEARN) return LEARN;
  const mv = new Map(), ab = new Map(), add = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
  for (const { id, s } of MONS) {
    const seen = new Set();
    for (const [lv, m] of levelUp(id)) if (!seen.has(m)) { seen.add(m); add(mv, m, { id, lv }); }
    for (const m of otherMoves(id)) if (!seen.has(m)) { seen.add(m); add(mv, m, { id, lv: null }); }
    for (const a of s.a || []) add(ab, a, id);
  }
  return (LEARN = { mv, ab });
}
let PRE = null;
/** What evolves into this one. */
function before(id) {
  if (!PRE) { PRE = new Map(); for (const { id: from, s } of MONS) for (const [to] of s.e || []) if (SPECIES[to]) { if (!PRE.has(to)) PRE.set(to, []); PRE.get(to).push(from); } }
  return PRE.get(id) || [];
}
const STONES = { tartapple: 'Tart Apple', sweetapple: 'Sweet Apple', syrupyapple: 'Syrupy Apple', linkingcord: 'Linking Cord', firestone: 'Fire Stone', icestone: 'Ice Stone', auspiciousarmor: 'Auspicious Armor', maliciousarmor: 'Malicious Armor', thunderstone: 'Thunder Stone', deepseatooth: 'Deep Sea Tooth', deepseascale: 'Deep Sea Scale', moonstone: 'Moon Stone', sunstone: 'Sun Stone', duskstone: 'Dusk Stone', metalalloy: 'Metal Alloy', reapercloth: 'Reaper Cloth', waterstone: 'Water Stone', leafstone: 'Leaf Stone', prismscale: 'Prism Scale', shinystone: 'Shiny Stone', razorfang: 'Razor Fang', ovalstone: 'Oval Stone', dawnstone: 'Dawn Stone', metalcoat: 'Metal Coat', kingsrock: 'King’s Rock', unremarkableteacup: 'Unremarkable Teacup', upgrade: 'Up-Grade', dubiousdisc: 'Dubious Disc', dragonscale: 'Dragon Scale', crackedpot: 'Cracked Pot', galaricacuff: 'Galarica Cuff', galaricawreath: 'Galarica Wreath', razorclaw: 'Razor Claw', whippeddream: 'Whipped Dream' };
const evoWords = (how, p) => (how === 'level' ? 'Level ' + p : how === 'item' ? STONES[p] || cap1(p) : cap1(how));
let WHO = null;
/** A species as it is when it has grown as far as levels take it. */
const grownUp = (id) => { for (let k = 0; k < 3; k++) { const e = (SPECIES[id].e || []).find(([t, how]) => how === 'level' && SPECIES[t]); if (!e) break; id = e[0]; } return id; };
/** A real team as species: a starter's place in it (whose depends on yours) is any of the three. */
const teamOf = (c, team) => [...new Set(team.flatMap((x) => (x[0] === '$' ? CAMPAIGNS[c].starters.map(grownUp) : [x])))];
/** Which trainers have this Pokémon: [{ c (campaign), what, name }]. */
function whoHas(id) {
  if (!WHO) {
    WHO = new Map();
    const add = (team, x) => { for (const sp of new Set(team)) { const l = WHO.get(sp) || WHO.set(sp, []).get(sp); if (!l.some((y) => y.c === x.c && y.what === x.what && y.name === x.name)) l.push(x); } };
    for (const c of CAMPAIGN_IDS) {
      const V = CAMPAIGNS[c].villain, WHAT = { gym: (t) => 'Gym ' + (t.act + 1), e4: () => 'Elite Four', champion: () => 'Champion', rival: () => 'Rival', villain: () => 'Grunts', boss: () => 'Leads ' + V.name };
      add(CAMPAIGNS[c].starters, { c, what: 'Starter', name: '' });
      for (const t of trainersOf(c)) add(teamOf(c, t.team), { c, what: WHAT[t.what](t), name: t.name });
    }
  }
  return WHO.get(id) || [];
}
/** Who lives in a real place, the commonest first: [[species, its share of the wild fights there]]. The region's own count more. */
function livesIn(c, place) {
  const l = place.wild.map(([id, w]) => [id, w * (fromRegion(id, c) ? NATIVE : 1)]), sum = l.reduce((n, [, w]) => n + w, 0);
  return l.map(([id, w]) => [id, w / sum]).sort((a, b) => b[1] - a[1]);
}
const share = (x) => (x < 0.01 ? 'under 1%' : pct(x));
/** The places one map of a campaign crosses (the League's has one floor of road). */
const roadOf = (c, act) => (act >= 8 ? placesOf(c, act).slice(-1) : placesOf(c, act));

const TIERS = [
  ['', 'Everyday key items', 'Found in treasure, on Ace Trainers, at every tenth level a Pokémon reaches, and at Poké Marts, as often as a common one.'],
  ['common', 'Common', 'Found in treasure, on Ace Trainers, at every tenth level a Pokémon reaches, and at Poké Marts.'],
  ['uncommon', 'Uncommon', 'Found where common ones are, less often.'],
  ['rare', 'Rare', 'Found where common ones are, seldom.'],
  ['boss', 'Boss', 'One of the three offered after a Gym.'],
  ['ancient', 'Ancient', 'One of the three offered after a Gym.'],
  ['shop', 'Mart only', 'Only a Poké Mart sells these: one a visit.'],
  ['event', 'Event', 'Only the stranger by the road has these.'],
  ['evolve', 'Crests', 'A Pokémon that evolves gives the crest of its new type.'],
  ['badge', 'Badges', 'Beating a Gym Leader gives the badge of the Gym’s type. It works for the rest of the run.'],
];
const tierName = (t) => TIERS.find((x) => x[0] === t)[1];
const tierAt = (t) => TIERS.findIndex((x) => x[0] === t);
const RELICS = [...[...KEY.values()].map((k) => ({ ...k, tier: k.tier || '' })), ...TYPES.map((t) => ({ ...badgeOf(t), type: t, tier: 'badge' }))].sort((a, b) => tierAt(a.tier) - tierAt(b.tier) || byName(a, b));
const RELIC = new Map(RELICS.map((r) => [r.id, r]));
const RARE = ['common', 'uncommon', 'rare'];
const ITEMS_BY = [...ITEMS].sort((a, b) => RARE.indexOf(a.tier) - RARE.indexOf(b.tier) || byName(a, b));
const ITEM = new Map(ITEMS.map((i) => [i.id, i]));
const CARDS_BY = [...CARDS].sort((a, b) => SETS.findIndex((s) => s[0] === setOf(a)) - SETS.findIndex((s) => s[0] === setOf(b)) || byName(a, b));
const ABS = [...ABILITY_CARDS].sort((a, b) => abName(a).localeCompare(abName(b)));

/** Every event: its name here, the land it is drawn in, what each choice does, and the card it gives. */
const EVENT = {
  tutor: { name: 'The Move Tutor', land: 'city', does: ['Teach one of your Pokémon 1 of 3 moves it can be taught (a TM, tutor or egg move).'] },
  stranger: { name: 'The stranger', land: 'citynight', does: ['Take the key item held out: one of the event key items, which nothing else gives.'] },
  daycare: { name: 'The Day Care', land: 'meadow', does: ['One of your Pokémon gains 2 levels.'] },
  berrytree: { name: 'The berry tree', land: 'forest', does: ['Pick a berry: a random one.', 'Shake the tree: 2 random berries, and your lead Pokémon loses 6 HP.'] },
  hotspring: { name: 'The hot spring', land: 'mountain', does: ['Every Pokémon heals 20% of its HP.'] },
  ambush: { name: 'A rustle in the grass', land: 'meadow', does: ['Look: a wild fight that pays half as much again.', 'Sneak past: your lead Pokémon loses 4 HP.'] },
  lostitem: { name: 'The lost item', land: 'coast', does: ['Keep it: a common held item.', 'Give it back: $40.'] },
  rarecandy: { name: 'The Rare Candy', land: 'rainforest', does: ['One of your Pokémon gains 1 level.'] },
  nest: { name: 'The nest', land: 'mountain', card: 'qu-flyingegg', turns: 'Swooping Dive', does: ['One of your Pokémon takes the egg into its deck. It can’t be played; at your next rest it hatches into Swooping Dive.'] },
  oldmap: { name: 'The torn map', land: 'autumn', card: 'qu-hiddenmap', does: ['One of your Pokémon takes the map into its deck. It can’t be played; at the next chapter it is worth 600 Poké Dollars.'] },
  lantern: { name: 'The lantern', land: 'graveyard', card: 'qu-lanternlight', does: ['One of your Pokémon takes the light into its deck. It can’t be played; at the next chapter it is a key item.'] },
  divining: { name: 'The diviner', land: 'desert', card: 'qu-hiddentreasure', turns: 'Lucky Bounty', does: ['One of your Pokémon takes the promise into its deck. It can’t be played; after 5 more events it is a Lucky Bounty.'] },
};
const EVENT_IDS = Object.keys(EVENTS);
const NODES = [
  ['fight', 'Wild Pokémon', 'A fight with wild Pokémon. Win for a card to learn and Poké Dollars, and you may catch one.'],
  ['elite', 'Ace Trainer', 'A fight with a strong trainer, two levels above the wild Pokémon here. It pays more, with an item or a key item.'],
  ['grass', 'Tall grass', 'Catch one of the wild Pokémon here. No fight.'],
  ['event', 'Event', 'Something by the road, with a choice to make.'],
  ['shop', 'Poké Mart', 'Spend Poké Dollars on cards, items and key items. A card can be removed for a price.'],
  ['rest', 'Pokémon Center', 'Rest to heal every Pokémon and revive the fainted, or upgrade a card instead.'],
  ['treasure', 'Treasure', 'Poké Dollars, and a key item or an item. No fight.'],
  ['story', 'Story', 'In a region’s campaign: a fight with your rival, the villains or their boss.'],
  ['gym', 'Gym', 'The Gym Leader: the fight that ends a map. It gives a badge and one of three boss key items.'],
  ['e4', 'Elite Four', 'A member of the Elite Four. The League has all four, one after another.'],
  ['champion', 'Champion', 'The last fight of the run.'],
];

// ---------------------------------------------------------------- pieces
let K = null, W = null, painting = false;
const h = (...a) => W.h(...a);
const pct = (n) => Math.round(n * 100) + '%';
const span = (list) => '$' + Math.min(...list) + ' to $' + Math.max(...list);
const mons = (n) => plural(n, 'Pokémon', 'Pokémon');
const icon = (id, alt) => K.pic(ITEM_ICON[id] || '', alt);
const node = (t, alt) => K.pic(`/pokespire/icons/node_${t}.png`, alt);
const typeIcon = (t) => K.pic(`/pokespire/icons/type_${t.toLowerCase()}.png`, t, 'gw-pix gw-ti');
const types = (list) => list.map((t) => h('span', { class: 'chip t-' + t }, typeIcon(t), t));
const sprite = (id, cls) => K.pic(spriteOf(id), monName(id), cls);
const asCard = (a) => ({ ...a, name: abName(a), kind: 'power', type: a.type || 'Normal' });
/** (the painter asks for a card by its id: an ability is drawn as a power) */
const findCard = (id) => CARD.get(id) || (ABILITY.has(id) ? asCard(ABILITY.get(id)) : null);
const face = (c, big) => K.raw(cardHTML(c, {}), 'gw-face' + (big ? ' big' : ''));
const cardLink = (section, id, name, art, note) => h('a', { class: 'gw-cardtile', href: K.at(section, id), 'aria-label': name, 'data-id': id }, art, note ? h('span', { class: 'gw-cap' }, note) : null);
const cardTile = (id, note) => cardLink('cards', id, CARD.get(id).name, face(CARD.get(id)), note);
const abTile = (id, note) => cardLink('abilities', id, abName(ABILITY.get(id)), face(asCard(ABILITY.get(id))), note);
const monTile = (id, note) => K.tile({ href: K.at('pokemon', id), id, art: sprite(id), name: monName(id), meta: note || h('span', { class: 'gw-types' }, types(SPECIES[id].t)), cls: 'mon' });
/** A badge: the region's own art, or the game's drawing of one of that type. */
const badgePic = (type, c, i) => { const a = c ? badgeArt(c, i) : null; return a ? K.pic(a, BADGES[c][i]) : K.raw(badgeSVG(TYPE_COL[type], c ? isCrystal(c) : false), 'gw-svg'); };
const relicArt = (r) => (r.tier === 'badge' ? badgePic(r.type) : icon(r.id, r.name));
const relicTile = (r) => K.tile({ href: K.at('relics', r.id), id: r.id, art: relicArt(r), name: r.name, meta: tierName(r.tier), text: r.text, cls: 'row' });
const itemTile = (i) => K.tile({ href: K.at('items', i.id), id: i.id, art: icon(i.id, i.name), name: i.name, meta: cap1(i.tier) + (i.berry ? ' berry' : ''), text: i.text, cls: 'row' });
const person = (c, name) => { const p = portraitOf(c, name); return p ? K.pic(p, name, 'gw-pix gw-port') : K.raw(faceHTML(c, name), 'gw-who'); };
const mapOf = (c) => K.raw(regionMapSVG({ region: { campaign: c, name: CAMPAIGNS[c].name }, campaign: c, act: 9 }), 'gw-svg');
const wordList = (tips) => h('dl', { class: 'gw-words' }, tips.map((t) => [h('dt', null, t.name), h('dd', null, t.text)]));

let scenes = [];
/** A land (and the event that stands in it), painted by the game's own scene painters: one still picture. */
function scene(land, seed, event) {
  const el = h('span', { class: 'gw-scene', 'data-land': land, role: 'img', 'aria-label': event ? EVENT[event].name : 'A ' + land });
  scenes.push(() => {
    const s = new SceneLayer(document); s.setStill(true);
    if (!event) { s.show(el, { land, seed, tint: null, hour: 'day' }); return; }
    // (an event is painted as large as the game shows it, then made small: at a tile's size its clouds would hide it)
    const stage = h('div', { class: 'gw-stage' }), p = new PlaceLayer(document); document.body.append(stage);
    s.show(stage, { land, seed, tint: null, hour: 'day' }); p.setStill(true); p.show(stage, { kind: 'event:' + event, seed, land });
    const pic = h('canvas', { class: 'gw-scenepic' }), g = pic.getContext('2d'); pic.width = p.canvas.width; pic.height = p.canvas.height;
    for (const c of [s.canvas, p.canvas]) g.drawImage(c, 0, 0, pic.width, pic.height);
    stage.remove(); el.append(pic);
  });
  return el;
}
/** (a scene is painted at the size it has on the page, so once the page is up) */
const paintScenes = () => { const now = scenes; scenes = []; for (const f of now) f(); };
/** One that may join the page later (behind a "Show all"). */
const laterScene = (land, seed) => { const el = scene(land, seed); requestAnimationFrame(() => { if (el.isConnected) paintScenes(); }); return el; };

// ---------------------------------------------------------------- the overview
function overview() {
  const maps = ACTS.filter((a) => !a.league), league = ACTS.find((a) => a.league), rows = (list) => h('ul', { class: 'gw-list' }, list.map((t) => h('li', null, t)));
  const sold = RELICS.filter((r) => r.price && (r.tier === 'shop' || KEY_ODDS[r.tier || 'common'])).map((r) => r.price);
  K.put('', [
    K.hero({ title: 'Pokespire', art: '/site/og/pokespire.jpg', links: [[K.at('cards'), 'Every card']],
      lead: `A Pokémon deckbuilder roguelike. Pick a Pokémon, climb three maps of wild Pokémon, trainers and choices, and beat the Elite Four and the Champion. Up to ${TEAM_MAX} Pokémon fight side by side, each with a deck of its own made of the moves it really learns.` }),
    K.index([
      { href: K.at('pokemon'), name: 'Pokémon', n: MONS.length, text: 'What each starts with, learns and evolves into, and who has it.', art: ['charizard', 'gardevoir', 'lucario'].map((id) => sprite(id)) },
      { href: K.at('cards'), name: 'Cards', n: CARDS.length, text: 'Every move as a card, the Trainer cards, statuses and curses, with their upgrades.', art: ['flamethrower', 'surf'].map((id) => face(CARD.get(id))) },
      { href: K.at('abilities'), name: 'Abilities', n: ABS.length, text: 'A power its Pokémon has from the start of a fight.', art: ['blaze', 'intimidate'].map((id) => face(asCard(ABILITY.get(id)))) },
      { href: K.at('relics'), name: 'Key items', n: RELICS.length, text: 'The relics: held for the whole run, never played. With the crests and Gym badges.', art: RELICS.filter((r) => r.tier === 'boss').slice(0, 6).map(relicArt) },
      { href: K.at('items'), name: 'Held items', n: ITEMS.length, text: 'One a Pokémon: berries and items that work by themselves in a fight.', art: ITEMS_BY.slice(0, 6).map((i) => icon(i.id, i.name)) },
      { href: K.at('regions'), name: 'Regions', n: CAMPAIGN_IDS.length, text: 'The campaigns: eight Gyms, a rival, a villain team and a League each.', art: CAMPAIGNS.kanto.gyms.slice(0, 6).map((g, i) => badgePic(g.type, 'kanto', i)) },
      { href: K.at('events'), name: 'Events', n: EVENT_IDS.length, text: 'What waits by the road, and what each choice does.', art: scene('forest', 'cover', 'berrytree') },
      { href: K.at('words'), name: 'Words', n: words().length, text: 'The keywords and statuses that cards speak of.', art: ['Fire', 'Water', 'Grass', 'Electric', 'Psychic', 'Dragon'].map(typeIcon) },
    ]),
    K.sect('A run', `A run in a random region is ${maps.length} maps of ${maps[0].floors} floors, then the League. A region’s campaign is eight shorter maps, each with a Gym, then its League.`,
      K.table(['', 'Wild levels', 'Ends with'], [...maps.map((a, i) => [`Map ${i + 1}`, `${a.lv[0]} to ${a.lv[1]}`, h('span', { class: 'gw-inl' }, node('gym', 'Gym'), 'A Gym Leader')]), ['The League', `${league.lv[0]} to ${league.lv[1]}`, h('span', { class: 'gw-inl' }, node('champion', 'Champion'), 'The Champion, after the Elite Four')]])),
    K.sect('The places on a map', 'You choose the road: from each place, any of the ones it leads to.',
      K.grid('wide', NODES.map(([t, name, text]) => K.tile({ art: node(t, name), name, meta: NODE_ODDS[t] ? `About ${pct(NODE_ODDS[t])} of places` : null, text, cls: 'row' })))),
    K.sect('A fight', null, rows([
      'Every Pokémon on your team has its own deck, hand and HP.',
      `Each enemy shows what it will do next. It plays from a deck of its own moves, dealt anew each fight: ${DECK_SIZE.normal} cards for a wild Pokémon, ${DECK_SIZE.elite} for an elite, ${DECK_SIZE.boss} for a boss.`,
      'Types count as in Pokémon: a Water card hurts a Fire Pokémon more, and a Normal card does nothing to a Ghost.',
      'An ability is a power its Pokémon has from the start of the fight.'])),
    K.sect('The type chart', 'A row attacks a column.', typeChart()),
    K.sect('Growing', null, rows([
      `A won fight gives experience. The next level takes 10, and 2 more for each level the Pokémon has (${xpNeed(5)} at level 5, ${xpNeed(30)} at level 30). An Ace Trainer gives ${XP.kind.elite} times what a wild fight does, a boss ${XP.kind.gym} times.`,
      `Every ${XP.cardEvery === 2 ? 'second' : XP.cardEvery + 'th'} level offers 1 of ${XP.offers} cards from its own moves; every ${XP.keyEvery}th gives a key item.`,
      'A Pokémon that evolves by level evolves when it gets there, keeps its cards, and gives the crest of its new type.'])),
    K.sect('Where cards come from', null, rows([
      `After a fight you may take a card. Each one offered is a Trainer card ${pct(SPIRE.trainer)} of the time, an attack of the Pokémon’s own type ${pct(SPIRE.attack)} of the time, and one of its own moves otherwise.`,
      'A card can be upgraded once, at a Pokémon Center.'])),
    K.sect('Money', `A rest heals ${pct(REST_HEAL)} of each Pokémon’s HP. An Ace Trainer has a second key item about ${pct(KEY_FROM_ELITE)} of the time.`, h('div', { class: 'gw-two' },
      K.table(['You get', 'Poké Dollars'], [['At the start', '$' + MONEY.start], ['A wild fight', span(MONEY.fight)], ['An Ace Trainer', span(MONEY.elite)], ['A Gym Leader', span(MONEY.gym)], ['One of the Elite Four', span(MONEY.e4)], ['Treasure', span(MONEY.treasure)]]),
      K.table(['At a Poké Mart', 'Price'], [['A card', span(PRICE.card)], ['A held item', span(ITEMS.map((i) => i.price))], ['A key item', span(sold)], ['Removing a card', `$${PRICE.remove}, then $${PRICE.removeStep} more each time`]]))),
    K.sect('Difficulty', `Win a run to open the next level. There are ${LEVELS.length}, and each keeps the rules of those before it.`, h('ol', { class: 'gw-list gw-levels' }, LEVELS.map((t) => h('li', null, t)))),
  ], { after: paintScenes });
}
function typeChart() {
  const sign = (x) => (x > 1 ? '+' : x === 1 ? '' : x === 0 ? '0' : '−');
  return [h('div', { class: 'gw-scroll' }, h('table', { class: 'gw-chart' }, h('thead', null, h('tr', null, h('td', null, ''), TYPES.map((t) => h('th', { title: t }, typeIcon(t))))),
    h('tbody', null, TYPES.map((a) => h('tr', null, h('th', { title: a }, typeIcon(a), h('span', null, a)), TYPES.map((d) => { const x = typeEff(a, [d]); return h('td', { class: x > 1 ? 'x2' : x === 0 ? 'x0' : x < 1 ? 'xh' : null, title: `${a} against ${d}: ×${x}` }, sign(x)); })))))),
  h('p', { class: 'muted gw-sub' }, `+ is ×${typeEff('Water', ['Fire'])} damage, − is ×${typeEff('Fire', ['Water'])}, 0 is ×${typeEff('Normal', ['Ghost'])}. Two types multiply.`)];
}

// ---------------------------------------------------------------- Pokémon
const REGION_OF = new Map();
const regionOf = (id) => { if (!REGION_OF.has(id)) REGION_OF.set(id, CAMPAIGN_IDS.find((c) => fromRegion(id, c)) || ''); return REGION_OF.get(id); };
const canStart = (id) => stageOf(id) === 1 && !isFinal(id) && !isLegendary(id);
function monGallery() {
  K.gallery({
    path: 'pokemon', title: 'Pokémon', sub: 'Every Pokémon a run can have. Open one for its first deck, the cards it learns, its abilities and who has it.',
    items: MONS, name: (m) => monName(m.id), text: (m) => [m.s.t.join(' '), dexNo(m.s), ...(m.s.a || []).filter((a) => ABILITY.has(a)).map((a) => abName(ABILITY.get(a)))].join(' '),
    tile: (m) => monTile(m.id), grid: 'mons',
    filters: [
      { id: 'type', label: 'Any type', options: TYPES.map((t) => [t, t]), test: (m, v) => m.s.t.includes(v) },
      { id: 'region', label: 'Any region', options: [...CAMPAIGN_IDS.map((c) => [c, CAMPAIGNS[c].name]), ['original', 'This site’s originals']], test: (m, v) => (v === 'original' ? !(m.s.d > 0) : regionOf(m.id) === v) },
      { id: 'stage', label: 'Any stage', options: [['start', 'Can start a random region'], ['1', 'First stage'], ['2', 'Second stage'], ['3', 'Third stage'], ['legend', 'Legendary']], test: (m, v) => (v === 'legend' ? isLegendary(m.id) : v === 'start' ? canStart(m.id) : stageOf(m.id) === +v) },
    ],
    sorts: [{ id: 'dex', label: 'By number' }, { id: 'name', label: 'By name', cmp: (a, b) => monName(a.id).localeCompare(monName(b.id)) }],
  });
}
/** Its whole family, stage by stage, with how each comes about. */
function family(id) {
  let root = id;
  for (const seen = new Set([id]); before(root).length && !seen.has(before(root)[0]);) { root = before(root)[0]; seen.add(root); }
  const done = new Set(), stages = [];
  for (let row = [[root, 'First stage']]; row.length;) {
    stages.push(row); row.forEach(([x]) => done.add(x));
    const next = [];
    for (const [x] of row) for (const [t, how, p] of SPECIES[x].e || []) if (SPECIES[t] && !done.has(t) && !next.some(([y]) => y === t)) next.push([t, evoWords(how, p)]);
    row = next;
  }
  if (stages.length < 2) return null;
  return h('div', { class: 'gw-evo' }, stages.map((r, i) => [i ? h('span', { class: 'gw-arrow', 'aria-hidden': 'true' }, '▶') : null, h('div', { class: 'gw-evocol' }, r.map(([x, how]) => { const t = monTile(x, how); if (x === id) t.classList.add('now'); return t; }))]));
}
function monPage(id) {
  const s = SPECIES[id];
  if (!s) return K.notFound();
  const learnt = [], seen = new Set();
  for (const [lv, m] of levelUp(id)) if (CARD.has(m) && !seen.has(m)) { seen.add(m); learnt.push([lv, m]); }
  const other = otherMoves(id).filter((m) => CARD.has(m) && !seen.has(m)).sort((a, b) => byName(CARD.get(a), CARD.get(b)));
  const deck = [...starterDeck(id, 5).reduce((m, c) => m.set(c, (m.get(c) || 0) + 1), new Map())], abil = (s.a || []).filter((a) => ABILITY.has(a)), has = whoHas(id), legend = isLegendary(id), homes = foundIn(id), young = before(id).filter((x) => foundIn(x).length);
  const evo = (s.e || []).filter(([t]) => SPECIES[t]), byLv = evo.filter(([, how, p]) => how === 'level' && p != null);
  K.page({
    section: 'pokemon', sectionName: 'Pokémon', title: monName(id), art: sprite(id, 'gw-pix gw-bigspr'), chips: types(s.t),
    facts: [
      ['Number', s.d > 0 ? dexNo(s) : 'One of this site’s original Pokémon'],
      ['HP', [5, 16, 30, 44].map((l) => `${hpFor(l, 'you')} at level ${l}`).join(' · ')],
      ['In a run', legend ? 'Legendary: never a wild fight, a starter or a catch.' : [homes.length ? ['Wild in ', [...new Set(homes.map((x) => x.campaign))].map((c, k) => [k ? ', ' : '', K.link(K.at('regions', c), CAMPAIGNS[c].name)]), ', and in random regions.'] : young.length ? ['Wild in random regions. In a campaign, a wild ', K.link(K.at('pokemon', young[0]), monName(young[0])), ' may have grown into it.'] : 'Wild in random regions only.', canStart(id) ? ' It can be a random region’s starter.' : '']],
      ['Evolves', byLv.length ? byLv.map(([t, , p], k) => [k ? ', ' : '', k ? 'or ' : 'Into ', K.link(K.at('pokemon', t), monName(t)), ' at level ' + p]) : evo.length ? 'Not during a run: only evolutions by level happen.' : 'No'],
      ['Elsewhere', W.DB.pokemon[id] ? K.link('#/pokemon/' + id, 'Its page in the main Pokédex') : null],
    ],
    body: [
      K.sect('Its family', null, family(id)),
      K.sect(abil.length === 1 ? 'Its ability' : 'Its abilities', abil.length > 1 ? 'When it joins you it has the first one.' : 'It has this from the start of every fight.', abil.length ? K.grid('cards', abil.map((a) => abTile(a))) : null),
      K.sect('Its first deck', 'What it has when it joins you at level 5. One caught later knows later moves.', K.grid('cards', deck.map(([c, n]) => cardTile(c, n > 1 ? '×' + n : null)))),
      K.sect('Cards it learns by level', null, learnt.length ? K.capped(learnt, ([lv, m]) => cardTile(m, 'Level ' + lv), 'cards', 30) : null),
      K.sect('Cards it can be taught', 'Its TM, tutor and egg moves.', other.length ? K.capped(other, (m) => cardTile(m), 'cards', 18) : null),
      K.sect('Where it lives', 'The places of the campaigns it is wild in, and how many of the wild fights there are with it.', homes.length ? K.capped(homes, (x) => K.tile({ href: K.at('regions', x.campaign), art: laterScene(x.place.land, x.place.name), name: x.place.name, meta: `${CAMPAIGNS[x.campaign].name} · map ${x.act + 1}`, text: share(livesIn(x.campaign, x.place).find(([y]) => y === id)[1]) + ' of wild fights', cls: 'row place' }), 'wide', 9) : null),
      K.sect('Who has it', null, has.length ? K.grid('wide', has.map((x) => K.tile({ href: K.at('regions', x.c), art: x.name ? person(x.c, x.name) : sprite(id), name: x.name || CAMPAIGNS[x.c].name, meta: x.what + (x.name ? ' · ' + CAMPAIGNS[x.c].name : ''), cls: 'row' }))) : null),
    ],
    after: paintScenes,
    ...K.beside(MONS, MONS.findIndex((m) => m.id === id), (m) => K.at('pokemon', m.id), (m) => monName(m.id)),
  });
}

// ---------------------------------------------------------------- cards
const TIPS = new Map();
const tipsOf = (c) => { if (!TIPS.has(c.id)) TIPS.set(c.id, tipsOfCard(c).filter((t) => t.text)); return TIPS.get(c.id); };
const costText = (c) => (tipsOf(c).some((t) => t.name === 'Unplayable') || /can’t be played|can't be played|Unplayable/.test(c.text) ? 'It can’t be played' : c.cost === 'X' ? 'All the energy you have' : c.cost + ' energy');
function cardGallery() {
  const on = new Map(words().map((w) => [w.name, new Set(w.cards.filter((c) => CARD.has(c.id)).map((c) => c.id))]).filter(([, ids]) => ids.size));
  K.gallery({
    path: 'cards', title: 'Cards', sub: 'Every card, as the game draws it. Open one for its upgrade, its words, and who learns it.',
    items: CARDS_BY, name: (c) => c.name, text: (c) => [c.text, c.type, c.kind, SET_NAME[setOf(c)], RARITY[c.r] || ''].join(' '), tile: (c) => cardTile(c.id), grid: 'cards',
    filters: [
      { id: 'set', label: 'Any kind of card', options: SETS, test: (c, v) => setOf(c) === v },
      { id: 'type', label: 'Any type', options: TYPES.map((t) => [t, t]), test: (c, v) => c.type === v && setOf(c) !== 'trainer' },
      { id: 'kind', label: 'Attack, skill or power', options: [['attack', 'Attacks'], ['skill', 'Skills'], ['power', 'Powers']], test: (c, v) => c.kind === v },
      { id: 'cost', label: 'Any cost', options: [['0', '0 energy'], ['1', '1 energy'], ['2', '2 energy'], ['3', '3 or more'], ['X', 'All your energy']], test: (c, v) => (v === '3' ? c.cost >= 3 : String(c.cost) === v) },
      { id: 'word', label: 'Any word', options: [...on.keys()].map((n) => [n, n]), test: (c, v) => !!on.get(v) && on.get(v).has(c.id) },
    ],
    sorts: [{ id: 'set', label: 'By kind of card' }, { id: 'name', label: 'By name', cmp: byName }, { id: 'cost', label: 'By cost', cmp: (a, b) => (a.cost === 'X' ? 99 : a.cost) - (b.cost === 'X' ? 99 : b.cost) || byName(a, b) }],
    groups: SETS.map(([id, title]) => ({ title, test: (c) => setOf(c) === id })),
  });
}
let SAYS = null;
/** What makes, gives or speaks of this card: whatever in the game names its id, or its name in its words. */
function makers(c) {
  if (!SAYS) SAYS = [...CARDS.map((x) => [cardTile, x]), ...ABS.map((x) => [abTile, x]), ...RELICS.map((x) => [() => relicTile(x), x])].map(([draw, x]) => ({ draw, x, json: JSON.stringify(x) }));
  const id = JSON.stringify(c.id);
  return SAYS.filter(({ x, json }) => x.id !== c.id && (json.includes(id) || says(x.text, c.name)));
}
function whereFrom(c, set, who) {
  if (c.id === 'guard') return 'In every first deck.';
  switch (set) {
    case 'move': return who.length ? `Offered to the ${mons(who.length)} that can learn it: after fights, as they gain levels, and at Poké Marts.` : 'No Pokémon in the game learns it, so it is not offered.';
    case 'trainer': return `Offered to any Pokémon: about ${pct(SPIRE.trainer)} of the cards after a fight are Trainer cards.`;
    case 'attack': return `Offered to ${c.type} Pokémon: about ${pct(SPIRE.attack)} of the cards after a fight are attacks of the Pokémon’s own type.`;
    case 'made': return 'Never offered: other cards, abilities and key items make it.';
    case 'status': return 'Put among your cards during a fight, and gone after it.';
    case 'curse': return 'Put into a deck by a key item or an event. It stays there until it is removed.';
    case 'quest': return 'Given by an event. It turns into something better later in the run.';
    default: return 'Only enemies play it.';
  }
}
/** What the move is outside this game. */
const moveText = (m) => (!m ? null : [m.category, m.basePower > 0 ? m.basePower + ' power' : null, m.accuracy > 0 ? m.accuracy + '% accuracy' : null, m.pp ? m.pp + ' PP' : null].filter(Boolean).join(' · '));
function cardPage(id) {
  const c = CARD.get(id);
  if (!c) return ABILITY.has(id) ? abPage(id) : K.notFound();
  if (c.up) return cardPage(c.base);
  const set = setOf(c), up = CARD.get(upKey(id)) || null, who = set === 'move' ? learners().mv.get(id) || [] : [], usual = set === 'move' || set === 'trainer' || set === 'attack';
  const tips = [...new Map([...tipsOf(c), ...(up ? tipsOfCard(up).filter((t) => t.text) : [])].map((t) => [t.name, t])).values()];
  const by = usual ? [] : makers(c), lv = who.filter((x) => x.lv != null).sort((a, b) => a.lv - b.lv), taught = who.filter((x) => x.lv == null), ev = EVENT_IDS.find((e) => EVENT[e].card === id);
  const like = CARDS_BY.filter((x) => x !== c && setOf(x) === set && x.kind === c.kind && x.cost === c.cost && (set === 'trainer' || !usual || x.type === c.type));
  const from = like.findIndex((x) => x.name > c.name), near = [...like.slice(Math.max(0, from)), ...like.slice(0, Math.max(0, from))].slice(0, 8);
  K.page({
    section: 'cards', sectionName: 'Cards', title: c.name,
    art: h('div', { class: 'gw-faces' }, h('figure', null, face(c, true), h('figcaption', null, 'The card')), up ? h('figure', null, face(up, true), h('figcaption', null, 'Upgraded')) : null),
    chips: [usual && set !== 'trainer' ? types([c.type]) : null, set === 'status' || set === 'curse' ? null : K.chip(cap1(c.kind)), K.chip(SET_NAME[set]), usual && RARITY[c.r] ? K.chip(RARITY[c.r]) : null],
    lead: c.text,
    facts: [
      ['Cost', costText(c)], ['Acts on', c.kind === 'attack' || c.kind === 'skill' ? TARGET[c.target] : null],
      ['Upgraded', up ? [up.text, up.cost !== c.cost ? ` Costs ${up.cost}.` : ''] : c.kind === 'power' ? 'A power has no upgrade.' : 'It has no upgrade.'],
      ['Where from', whereFrom(c, set, who)], ['At a Poké Mart', (set === 'move' ? who.length : usual) ? '$' + PRICE.card[priceTier(id)] : null],
      ['Event', ev ? K.link(K.at('events', ev), EVENT[ev].name) : null], ['The move itself', moveText(W.DB.moves[id])],
      ['Elsewhere', W.DB.moves[id] ? K.link('#/moves/' + id, 'Its page in the main move list') : null],
    ],
    body: [
      tips.length ? K.sect('Words on it', null, wordList(tips)) : null,
      lv.length ? K.sect('Learned by level', mons(lv.length) + '.', K.capped(lv, (x) => monTile(x.id, 'Level ' + x.lv), 'mons', 36)) : null,
      taught.length ? K.sect('Can be taught it', mons(taught.length) + ', by TM, tutor or egg.', K.capped(taught, (x) => monTile(x.id), 'mons', 24)) : null,
      by.length ? K.sect('What names it', 'The cards, abilities and key items that make it or speak of it.', K.capped(by, ({ draw, x }) => draw(x.id), 'cards mixed', 24)) : null,
      near.length ? K.sect('Others like it', null, K.grid('cards', near.map((x) => cardTile(x.id)))) : null,
    ],
    ...K.beside(CARDS_BY, CARDS_BY.indexOf(c), (x) => K.at('cards', x.id), (x) => x.name),
  });
}

// ---------------------------------------------------------------- abilities
function abGallery() {
  const n = (a) => (learners().ab.get(a.id) || []).length;
  K.gallery({ path: 'abilities', title: 'Abilities', sub: 'A power its Pokémon has from the start of a fight. One that joins you has the first ability of its species.', items: ABS, name: abName, text: (a) => a.text, tile: (a) => abTile(a.id, mons(n(a))), grid: 'cards',
    sorts: [{ id: 'name', label: 'By name' }, { id: 'many', label: 'Most Pokémon first', cmp: (a, b) => n(b) - n(a) || abName(a).localeCompare(abName(b)) }] });
}
function abPage(id) {
  const a = ABILITY.get(id);
  if (!a) return K.notFound();
  const who = learners().ab.get(id) || [], tips = tipsOf(asCard(a)), first = who.filter((x) => SPECIES[x].a[0] === id), later = who.filter((x) => SPECIES[x].a[0] !== id);
  K.page({
    section: 'abilities', sectionName: 'Abilities', title: abName(a), art: h('div', { class: 'gw-faces' }, h('figure', null, face(asCard(a), true))), chips: [K.chip('Ability')], lead: a.text,
    facts: [['Works', 'From the start of the fight'], ['On a Pokémon', (W.DB.abilities[id] || {}).description || null], ['Elsewhere', W.DB.abilities[id] ? K.link('#/abilities/' + id, 'Its page in the main ability list') : null]],
    body: [
      tips.length ? K.sect('Words on it', null, wordList(tips)) : null,
      first.length ? K.sect('Pokémon that join you with it', mons(first.length) + '.', K.capped(first, (x) => monTile(x), 'mons', 36)) : null,
      later.length ? K.sect('Also has it', mons(later.length) + ' with another ability first.', K.capped(later, (x) => monTile(x), 'mons', 24)) : null,
      who.length ? null : K.sect('Pokémon', null, h('p', { class: 'muted' }, 'No Pokémon in the game has it.')),
    ],
    ...K.beside(ABS, ABS.indexOf(a), (x) => K.at('abilities', x.id), abName),
  });
}

// ---------------------------------------------------------------- key items, crests, badges
function relicGallery() {
  K.gallery({ path: 'relics', title: 'Key items', sub: 'Pokespire’s relics: the whole team has them for the rest of the run, and they are never played.', items: RELICS, name: (r) => r.name, text: (r) => [r.text, tierName(r.tier), r.type || '', 'relic'].join(' '), tile: relicTile, grid: 'wide',
    filters: [{ id: 'tier', label: 'Any kind', options: TIERS.map(([id, n]) => [id || 'everyday', n]), test: (r, v) => (r.tier || 'everyday') === v }],
    sorts: [{ id: 'tier', label: 'By kind' }, { id: 'name', label: 'By name', cmp: byName }], groups: TIERS.map(([id, title, sub]) => ({ title, sub, test: (r) => r.tier === id })) });
}
function relicPage(id) {
  const r = RELIC.get(id);
  if (!r) return K.notFound();
  const badge = r.tier === 'badge', crest = r.tier === 'evolve', all = RELICS.filter((x) => x.tier === r.tier), i = all.indexOf(r), near = [...all.slice(i + 1), ...all.slice(0, i)].slice(0, badge || crest ? 17 : 12);
  const leaders = badge ? CAMPAIGN_IDS.flatMap((c) => CAMPAIGNS[c].gyms.map((g, n) => ({ c, g, n })).filter((x) => x.g.type === r.type)) : [];
  const cards = CARDS.filter((c) => setOf(c) !== 'move' && c.name.length > 3 && says(r.text, c.name)).slice(0, 6), told = words().filter((w) => says(r.text, w.name));
  K.page({
    section: 'relics', sectionName: 'Key items', title: r.name, art: h('div', { class: 'gw-bigicon' }, relicArt(r)), chips: [r.type && TYPES.includes(r.type) ? types([r.type]) : null, K.chip(badge ? 'Badge' : crest ? 'Crest' : 'Key item'), badge || crest || !r.tier ? null : K.chip(tierName(r.tier))], lead: r.text,
    facts: [['How you get it', TIERS[tierAt(r.tier)][2]], ['At a Poké Mart', !badge && r.price && (r.tier === 'shop' || KEY_ODDS[r.tier || 'common']) ? '$' + r.price : null], ['Works for', 'The whole team, until the run ends']],
    body: [
      told.length ? K.sect('Words on it', null, wordList(told)) : null,
      cards.length ? K.sect('Cards it speaks of', null, K.grid('cards', cards.map((c) => cardTile(c.id)))) : null,
      leaders.length ? K.sect('Who gives it', `The ${r.type} Gyms. Each region has its own name for the badge.`, K.grid('wide', leaders.map(({ c, g, n }) => K.tile({ href: K.at('regions', c), art: [person(c, g.name), badgePic(g.type, c, n)], name: BADGES[c][n], meta: `${g.name} · ${CAMPAIGNS[c].name}`, cls: 'row' })))) : null,
      near.length ? K.sect(badge ? 'The other badges' : crest ? 'The other crests' : 'More of its kind', null, K.grid('wide', near.map(relicTile))) : null,
    ],
    ...K.beside(RELICS, RELICS.indexOf(r), (x) => K.at('relics', x.id), (x) => x.name),
  });
}

// ---------------------------------------------------------------- held items
function itemGallery() {
  K.gallery({ path: 'items', title: 'Held items', sub: 'Each Pokémon can hold one. It works by itself in a fight; a berry is eaten.', items: ITEMS_BY, name: (i) => i.name, text: (i) => i.text + ' ' + i.tier + (i.berry ? ' berry' : ''), tile: itemTile, grid: 'wide',
    filters: [{ id: 'kind', label: 'Berries and items', options: [['berry', 'Berries'], ['item', 'Items']], test: (i, v) => !!i.berry === (v === 'berry') }],
    sorts: [{ id: 'tier', label: 'By rarity' }, { id: 'name', label: 'By name', cmp: byName }, { id: 'price', label: 'By price', cmp: (a, b) => a.price - b.price || byName(a, b) }],
    groups: RARE.map((t) => ({ title: cap1(t), test: (i) => i.tier === t })) });
}
function itemPage(id) {
  const it = ITEM.get(id);
  if (!it) return K.notFound();
  const told = words().filter((w) => says(it.text, w.name));
  K.page({
    section: 'items', sectionName: 'Held items', title: it.name, art: h('div', { class: 'gw-bigicon' }, icon(it.id, it.name)), chips: [K.chip(it.berry ? 'Berry' : 'Held item'), K.chip(cap1(it.tier))], lead: it.text,
    facts: [['At a Poké Mart', '$' + it.price], ['Found', ['In treasure, on Ace Trainers and at Poké Marts', it.berry ? [', and on ', K.link(K.at('events', 'berrytree'), 'a berry tree')] : it.tier === 'common' ? [', and ', K.link(K.at('events', 'lostitem'), 'lost by the road')] : null, '.']], ['Used up', it.berry ? 'Yes: it is eaten.' : null]],
    body: [told.length ? K.sect('Words on it', null, wordList(told)) : null, K.sect('More of its kind', null, K.grid('wide', ITEMS_BY.filter((x) => x !== it && !!x.berry === !!it.berry).sort((a, b) => (b.tier === it.tier) - (a.tier === it.tier)).slice(0, 12).map(itemTile)))],
    ...K.beside(ITEMS_BY, ITEMS_BY.indexOf(it), (x) => K.at('items', x.id), (x) => x.name),
  });
}

// ---------------------------------------------------------------- regions
function regionsView() {
  K.put('regions', [K.heading('Regions', 'Nine campaigns. Each is a run through its region’s eight Gyms, across its real places, with its rival, its villains and its own League.'),
    h('div', { class: 'gw-regions' }, CAMPAIGN_IDS.map((c) => { const C = CAMPAIGNS[c]; return h('a', { class: 'gw-region', href: K.at('regions', c), 'data-id': c }, h('span', { class: 'gw-regmap' }, mapOf(c)), h('span', { class: 'gw-txt' }, h('b', { class: 'gw-nm' }, C.name), h('span', { class: 'gw-meta' }, REGIONS[c].motto), h('span', { class: 'gw-row' }, C.starters.map((s) => sprite(s))), h('span', { class: 'gw-row sm' }, C.gyms.map((g, i) => badgePic(g.type, c, i))))); })),
    K.sect('Or a random region', null, h('p', null, 'A run can also be in a region made up for it: three Gyms, an Elite Four and a Champion with names and types of their own, and 60 families of Pokémon from every generation and this site’s originals.'))], { title: 'Regions' });
}
function regionPage(c) {
  const C = CAMPAIGNS[c];
  if (!C) return K.notFound();
  const team = (list) => h('div', { class: 'gw-team' }, [...new Set(list)].map((s) => h('a', { href: K.at('pokemon', s), title: monName(s) }, sprite(s), h('span', null, monName(s)))));
  const met = { rival: `${C.rival.name}, your rival`, villain: `${C.villain.name} grunts`, boss: `${C.villain.boss.name} of ${C.villain.name}` }, real = trainersOf(c), theirs = (what) => teamOf(c, real.filter((t) => t.what === what).flatMap((t) => t.team)),
    wild = MONS.filter((m) => foundIn(m.id).some((x) => x.campaign === c));
  const who = (name, title, type, list, extra) => h('div', { class: 'gw-trainer' }, h('div', { class: 'gw-tface' }, person(c, name)), h('div', { class: 'gw-tinfo' }, h('b', { class: 'gw-nm' }, name), h('div', { class: 'gw-meta' }, title), h('div', { class: 'gw-chips' }, type && TYPES.includes(type) ? types([type]) : null, extra), team(list)));
  K.page({
    section: 'regions', sectionName: 'Regions', title: C.name, art: h('div', { class: 'gw-bigmap' }, mapOf(c)), chips: [K.chip(REGIONS[c].motto)], lead: TALE[c].open,
    facts: [['The story', TALE[c].plot], ['Starters', team(C.starters)]],
    body: [
      K.sect('The road', `Each map crosses the real places on the way to its Gym, in order. The share is how many of the wild fights there are with that Pokémon; the region’s own turn up ${NATIVE === 2 ? 'twice' : NATIVE + ' times'} as often as in the games. A wild Pokémon ${WILD_GROWS} levels past the one it evolves at is met evolved.`,
        REGIONS[c].stops.map((st, i) => h('div', { class: 'gw-leg' }, h('h3', null, i < 8 ? `Map ${i + 1}: to ${C.gyms[i].town}` : 'The League'),
          h('p', { class: 'muted' }, C.gyms[i] ? `Ends at ${C.gyms[i].name}’s Gym.` : 'The road there, then the Elite Four and the Champion.', STORY[i] ? ` On the way: ${met[STORY[i]]}.` : null),
          h('div', { class: 'gw-stops' }, roadOf(c, i).map((p) => h('div', { class: 'gw-stop' }, scene(p.land, p.name), h('div', { class: 'gw-stoptxt' }, h('b', null, p.name),
            h('div', { class: 'gw-team' }, livesIn(c, p).map(([x, n]) => h('a', { href: K.at('pokemon', x), title: monName(x) }, sprite(x), h('span', null, monName(x)), h('span', { class: 'muted' }, share(n)))))))))))),
      K.sect('Gym Leaders', null, h('div', { class: 'gw-trainers' }, C.gyms.map((g, i) => who(g.name, `Gym ${i + 1} · ${g.town}`, g.type, real.find((t) => t.what === 'gym' && t.act === i).team, h('a', { class: 'gw-inl gw-badge', href: K.at('relics', badgeOf(g.type).id) }, badgePic(g.type, c, i), BADGES[c][i]))))),
      K.sect('The Elite Four and the Champion', null, h('div', { class: 'gw-trainers' }, C.e4.map((e) => who(e.name, 'Elite Four', e.type, real.find((t) => t.what === 'e4' && t.name === e.name).team)), who(C.champion.name, 'Champion', C.champion.type, theirs('champion')))),
      K.sect('Your rival, and the villains', null, h('div', { class: 'gw-trainers' }, who(C.rival.name, 'Your rival, who also has the starter that beats yours', null, theirs('rival')), who(C.villain.name, 'Grunts', null, theirs('villain')), who(C.villain.boss.name, 'Leads ' + C.villain.name, C.villain.boss.type, theirs('boss')))),
      K.sect('Every wild Pokémon here', mons(wild.length) + ' live on these roads.', K.capped(wild, (m) => monTile(m.id), 'mons', 36)),
    ],
    after: paintScenes,
    ...K.beside(CAMPAIGN_IDS, CAMPAIGN_IDS.indexOf(c), (x) => K.at('regions', x), (x) => CAMPAIGNS[x].name),
  });
}

// ---------------------------------------------------------------- events
const eventScene = (e) => scene(EVENT[e].land, 'ev' + e, e);
function eventsView() {
  K.put('events', [K.heading('Events', `About ${pct(NODE_ODDS.event)} of the places on a map are events. You can leave any of them.`),
    h('div', { class: 'gw-stops' }, EVENT_IDS.map((e) => h('a', { class: 'gw-stop', href: K.at('events', e), 'data-id': e }, eventScene(e), h('span', { class: 'gw-stoptxt' }, h('b', null, EVENT[e].name), h('span', { class: 'muted' }, EVENTS[e].text)))))], { title: 'Events', after: paintScenes });
}
function eventPage(e) {
  if (!EVENTS[e]) return K.notFound();
  const E = EVENT[e], turns = E.turns ? CARDS.filter((c) => c.name === E.turns) : [];
  const shows = E.card ? K.sect(turns.length ? 'The card, and what it becomes' : 'The card', null, K.grid('cards', [E.card, ...turns.map((c) => c.id)].map((id) => cardTile(id))))
    : e === 'stranger' ? K.sect('What the stranger may hold', null, K.grid('wide', RELICS.filter((r) => r.tier === 'event').map(relicTile)))
      : e === 'berrytree' ? K.sect('The berries', null, K.grid('wide', ITEMS_BY.filter((i) => i.berry).map(itemTile)))
        : e === 'lostitem' ? K.sect('What it may be', null, K.grid('wide', ITEMS_BY.filter((i) => i.tier === 'common').map(itemTile))) : null;
  K.page({ section: 'events', sectionName: 'Events', title: E.name, art: h('div', { class: 'gw-evart' }, eventScene(e)), lead: EVENTS[e].text,
    body: [K.sect('What you can do', null, h('ul', { class: 'gw-list' }, [...E.does, 'Leave.'].map((t) => h('li', null, t)))), shows], after: paintScenes,
    ...K.beside(EVENT_IDS, EVENT_IDS.indexOf(e), (x) => K.at('events', x), (x) => EVENT[x].name) });
}

// ---------------------------------------------------------------- words
/** What a card or a key item does, as text: without its id, its name and its words. */
const doing = ({ id, name, text, note, ...rest }) => JSON.stringify(rest);
/** (a status nothing here gives by name has the picture of what it goes with) */
const LIKE = { doubleDmg: 'tr-clemont', surgeTemp: 'tr-korrina', regain: 'tr-barry', flanked: 'sx-tagtackle' };
let WORDS = null;
/** Every keyword and status the cards speak of: { name, text, status, good, cards }. */
function words() {
  if (WORDS) return WORDS;
  const by = new Map(), at = (name, text) => { if (!by.has(name)) by.set(name, { name, text, cards: [] }); return by.get(name); };
  for (const c of [...CARDS, ...ABS.map(asCard)]) for (const t of tipsOf(c)) at(t.name, t.text).cards.push(c);
  const does = new Map([...CARDS, ...ABS.map(asCard)].map((c) => [c, doing(c)])), rel = new Map([...RELICS, ...ITEMS].map((r) => [r, doing(r)]));
  for (const k of STATUS_KEYS) {
    const s = statusWord(k); if (!s || !s.text) continue;
    const w = Object.assign(at(s.name, s.text), { status: true, good: !!s.good }), q = '"' + k + '"';
    if (!w.cards.length) for (const [c, t] of does) if (t.includes(q)) w.cards.push(c);   // (a status the cards give without its name)
    if (!w.cards.length) w.like = CARD.get(LIKE[k]) || null;
    if (!w.cards.length) w.items = [...rel].filter(([, t]) => t.includes(q)).map(([r]) => r);
  }
  return (WORDS = [...by.values()].sort(byName));
}
function wordsView() {
  K.gallery({ path: 'words', title: 'Words', sub: 'Every keyword and status that a card can speak of, with a card that has it. Open one for all of its cards.', items: words(), name: (w) => w.name, text: (w) => w.text, grid: 'words',
    tile: (w) => {
      const c = w.cards.find((x) => MOVE_IDS.has(x.id)) || w.cards[0], n = w.cards.filter((x) => CARD.has(x.id)).length;
      const it = !c && (w.items || [])[0], href = c ? (n ? K.at('cards') + '?word=' + encodeURIComponent(w.name) : K.at('abilities', c.id)) : it ? K.at(RELIC.has(it.id) ? 'relics' : 'items', it.id) : null;
      return h(href ? 'a' : 'div', { class: 'gw-tile word', href, 'data-id': w.name }, h('span', { class: 'gw-art' }, c ? face(c) : it ? (RELIC.has(it.id) ? relicArt(it) : icon(it.id, it.name)) : w.like ? face(w.like) : K.pic('/pokespire/icons/node_story.png', '')),
        h('span', { class: 'gw-txt' }, h('b', { class: 'gw-nm' }, w.name), h('span', { class: 'gw-meta' }, w.status ? (w.good ? 'A status that helps' : 'A status that hurts') : 'A keyword', n ? ' · ' + plural(n, 'card') : ''), h('span', { class: 'gw-say' }, w.text)));
    },
    filters: [{ id: 'kind', label: 'Any word', options: [['key', 'Keywords'], ['good', 'Statuses that help'], ['bad', 'Statuses that hurt']], test: (w, v) => (v === 'key' ? !w.status : !!w.status && w.good === (v === 'good')) }] });
}

// ---------------------------------------------------------------- what the wiki calls
const ONE = { pokemon: monPage, cards: cardPage, abilities: abPage, relics: relicPage, items: itemPage, regions: regionPage, events: eventPage };
const ALL = { pokemon: monGallery, cards: cardGallery, abilities: abGallery, relics: relicGallery, items: itemGallery, regions: regionsView, events: eventsView, words: wordsView };
/** Get ready to draw (style sheet, art list), and return what draws the page for these parts of the address. */
export async function view(lent, [section, id]) {
  W = lent;
  if (!K) K = makeKit(W, GAME);
  await Promise.all([css('/pokespire/css/card.css'), loadPainted().catch(() => null)]);
  return () => {
    if (!painting) { painting = true; startCardPaint({ find: findCard, alive: () => false, doc: document }); startCardTilt(); }
    scenes = [];
    const f = !section ? overview : id ? Object.hasOwn(ONE, section) && ONE[section] : Object.hasOwn(ALL, section) && ALL[section];
    return f ? f(id) : K.notFound();
  };
}

let FOUND = null;
/** Everything in the game, for the wiki's search box: [{ name, text, kind, href, img }]. */
export function search() {
  if (FOUND) return FOUND;
  const at = (...p) => ['#/pokespire', ...p.map(encodeURIComponent)].join('/'), { ab } = learners(), ti = (t) => `/pokespire/icons/type_${TYPES.includes(t) ? t.toLowerCase() : 'normal'}.png`;
  return (FOUND = [
    ...MONS.map((m) => ({ name: monName(m.id), text: '', kind: 'Pokémon', href: at('pokemon', m.id), img: spriteOf(m.id) })),
    ...CARDS.map((c) => ({ name: c.name, text: c.text, kind: SET_NAME[setOf(c)], href: at('cards', c.id), img: ti(c.type) })),
    ...ABS.map((a) => ({ name: abName(a), text: a.text, kind: 'Ability', href: at('abilities', a.id), img: ab.has(a.id) ? spriteOf(ab.get(a.id)[0]) : ti('Normal') })),
    ...RELICS.map((r) => ({ name: r.name, text: r.text, kind: r.tier === 'badge' ? 'Badge' : 'Key item', href: at('relics', r.id), img: ITEM_ICON[r.id] || '/pokespire/icons/node_gym.png' })),
    ...ITEMS_BY.map((i) => ({ name: i.name, text: i.text, kind: 'Held item', href: at('items', i.id), img: ITEM_ICON[i.id] })),
    ...CAMPAIGN_IDS.map((c) => ({ name: CAMPAIGNS[c].name, text: CAMPAIGNS[c].gyms.map((g) => g.name).join(' '), kind: 'Region', href: at('regions', c), img: '/pokespire/icons/node_gym.png' })),
    ...EVENT_IDS.map((e) => ({ name: EVENT[e].name, text: EVENTS[e].text, kind: 'Event', href: at('events', e), img: '/pokespire/icons/node_event.png' })),
    ...words().map((w) => ({ name: w.name, text: w.text, kind: w.status ? 'Status' : 'Keyword', href: at('words') + '?q=' + encodeURIComponent(w.name), img: '/pokespire/icons/node_story.png' })),
  ]);
}
/** Every page there is (the wiki's tests open them all). */
export const PAGES = { pokemon: MONS.map((m) => m.id), cards: CARDS.map((c) => c.id), abilities: ABS.map((a) => a.id), relics: RELICS.map((r) => r.id), items: ITEMS.map((i) => i.id), regions: CAMPAIGN_IDS, events: EVENT_IDS };
