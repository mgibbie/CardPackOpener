// poketactica.js — the Poketactica wiki (#/poketactica): every figurine, move, ability and item, and (poketactica_fields.js)
// every map, floor, boss, block, hero, trap, status and rule. It all comes from the game's own modules and data files, so it
// cannot drift; what "works where" comes from the measured sweeps (poketactica/data/*_sweep.json).
import { makeKit, css, plural, cap1 } from './kit.js';
import { parts } from './rungame.js';
import * as ART from './poketactica_art.js';
import { fields } from './poketactica_fields.js';
import * as FIG from '../../poketactica/js/figurine.js';
import { evolutionsOf, FRIEND_LEVEL } from '../../poketactica/js/evolve.js';
import { GENS, genOf, dexList, evolvesFrom, whereToFind, wildIndex } from '../../poketactica/js/book.js';
import { HELD, EVO, CANDY, KIT, polishNeed, heldNote } from '../../poketactica/js/goods.js';
import * as GEAR from '../../poketactica/js/gear.js';
import { goodIconSrc } from '../../poketactica/js/goodicons.js';
import { MAPS } from '../../poketactica/js/campaign.js';
import { BOSS_HELD } from '../../poketactica/js/dungeon.js';
import { worldOf, worldSay } from '../../poketactica/js/itemworld.js';
import { ITEMS as MM_ITEMS, sellPrice } from '../../poketactica/js/mm/items.js';
import { DUNGEONS, dungeonLevels, kindsOf } from '../../poketactica/js/mm/dungeons.js';
import { STARTERS } from '../../poketactica/js/figcol.js';

css('/designwiki/games/games.css');
const ID = 'poketactica', NAME = 'Poketactica';
const at = (...p) => ['#/' + ID, ...p.map((x) => encodeURIComponent(x))].join('/');
const json = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); };
const OW = '/overworld/data/', TAC = '/poketactica/data/';
const [species, abilities, extra, moves, encounters, mapIndex, shapes, ashapes, msweep, asweep, isweep, mchecked, achecked] = await Promise.all([
  ...['species_battle', 'species_abilities', 'species_extra', 'moves_battle', 'encounters', 'map_index'].map((f) => json(OW + f + '.json')),
  ...['move_shapes', 'ability_shapes', 'move_sweep', 'ability_sweep', 'item_sweep', 'move_sweep_checked', 'ability_sweep_checked'].map((f) => json(TAC + f + '.json')),
]);
const D = { species, abilities, extra, moves, shapes };

const TYPES = ['Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'];
const STATS = [['hp', 'HP', 'Most HP'], ['atk', 'Attack', 'Most Attack'], ['def', 'Defence', 'Most Defence'], ['spa', 'Sp. Atk', 'Most Sp. Atk'], ['spd', 'Sp. Def', 'Most Sp. Def'], ['spe', 'Speed', 'Fastest']];
const fmt = (n) => (typeof n === 'number' ? n.toLocaleString('en-US') : String(n));
const list1 = (x) => (Array.isArray(x) ? x : Object.keys(x || {}));
let K = null, P = null, h = null, up = null, FOUND = null;

// ---------------------------------------------------------------- names
// (the names the game's own table lacks, or holds only as an id: 'snowwarning')
const FIX = Object.fromEntries('Snow Warning|Sticky Hold|Stance Change|Pickup|Defiant|Gluttony|Water Absorb|Blaze|Slush Rush|Overcoat|Unaware|Snow Cloak|Anticipation|Poison Point|As One|Anger Point|Galvanize|Forecast|Zen Mode|Gorilla Tactics|Tangling Hair|Berserk|Illusion|Aftermath|Ice Face|Fur Coat|Cud Chew|Quick Feet|Neutralizing Gas|Shields Down|Hunger Switch|Prism Armor|Neuroforce|Dancer|Zero to Hero|Pastel Veil|Surge Surfer|Wandering Spirit|Quick Draw|Curious Medicine|Mimicry|Misty Surge|Unseen Fist|Schooling|Aura Break|Power Construct|Haste|Strongmind|Sunbeam'.split('|').map((n) => [n.toLowerCase().replace(/ /g, ''), n]));
const abName = (id) => FIX[id] || (abilities._names && abilities._names[id]) || cap1(id);
const src = (id) => '/overworld/data/pokemon/' + species[id].sprite;
const nm = (id) => species[id].name;
/** What a sweep or shape note says, without the porting remarks. */
const noteOf = (s) => cap1(String(s || '').replace(/custom \([^)]*\):\s*/g, '').replace(/^custom (priority )?move: /i, '').replace(/\bPokemon\b/g, 'Pokémon').trim());

// ---------------------------------------------------------------- what works where (measured)
const SCENE = { stats: 'in its numbers', enter: 'on landing', attack: 'when it attacks', defend: 'when it is struck', upkeep: 'at the end of its turn', aura: 'on those near it', ko: 'on a knockout', wait: 'as turns go by', fire: 'when it fires', pp: 'on a move’s last PP' };
const DID = { damage: 'damage', stat: 'stat change', moved: 'moves a unit', mark: 'lasting effect', status: 'status', heal: 'heals', weather: 'weather', type: 'type change', ability: 'ability change', 'self-hurt': 'costs HP', 'ally-hurt': 'hurts allies', hazard: 'lays a trap tile', other: 'its own effect' };
const TD_DID = { damage: 'damage', buff: 'strengthens towers', foe: 'weakens enemies', weather: 'weather', paint: 'paints the ground', sp: 'restores SP', field: 'field effect', trap: 'hazard on the road' };
const MODES = ['Turn-based battles', 'Mystery Maze', 'Tower Defense'], WORKS = { works: 'Works everywhere', partial: 'Works in some modes', nothing: 'Does nothing yet' };
const say = (l, words, pp) => { const w = [...new Set(list1(l).filter((x) => pp || x !== 'pp').map((x) => words[String(x).split(':')[0]] || x))]; return w.length ? cap1(w.join(', ')) : null; };
const itemWorks = (id) => { const s = isweep[id] || {}; return [say(s.turn, SCENE, true), say(s.maze, SCENE, true), say(s.td, SCENE, true)]; };
const own = (l, id) => (Array.isArray(l) ? l.includes(id) : !!(l && l[id]));
const moveWorks = (id) => { const s = msweep[id] || {}, mine = own(mchecked, id) ? 'Works (it has its own test)' : null; return [say((s.turn || {}).did, DID) || mine, say((s.maze || {}).did, DID) || mine, s.td && s.td !== 'none' ? cap1(TD_DID[s.td] || s.td) : null]; };
const stateOf = (three) => (three.every(Boolean) ? 'works' : three.some(Boolean) ? 'partial' : 'nothing');
const abWorks = (id) => say(asweep[id], SCENE) || (own(achecked, id) ? 'Works (in a situation the measurement cannot stage; it has its own test)' : null);

// ---------------------------------------------------------------- figurines
const total = (id) => STATS.reduce((n, [k]) => n + species[id].baseStats[k], 0);
const IN_BOOK = dexList(D), bookIds = new Set(IN_BOOK.map((x) => x.id));
const OTHERS = Object.keys(species).filter((id) => !bookIds.has(id)).sort((a, b) => dexKey(a) - dexKey(b) || nm(a).localeCompare(nm(b)));
function dexKey(id) { const n = species[id].num; return n > 0 ? n : 1e6 - n; }
const FIGS = [...IN_BOOK.map((x) => x.id), ...OTHERS].map((id) => ({ id, name: nm(id), num: species[id].num, types: species[id].types, total: total(id), kind: bookIds.has(id) ? 'book' : species[id].num > 0 ? 'form' : 'new' }));
const KIND = { book: 'In the figurine book', form: 'Another form', new: 'Fan-made species' };
const lazy = (fn) => { let v, done = false; return () => { if (!done) { v = fn(); done = true; } return v; }; };
const wild = lazy(() => wildIndex(encounters, mapIndex));
/** move id -> [[species id, level]]: who learns it, soonest first. */
const learners = lazy(() => { const m = new Map(); for (const f of FIGS) for (const [lv, mv] of FIG.stretchedLearnset(species[f.id])) { if (!m.has(mv)) m.set(mv, new Map()); const x = m.get(mv); if (!x.has(f.id) || x.get(f.id) > lv) x.set(f.id, lv); } return new Map([...m].map(([k, v]) => [k, [...v].sort((a, b) => a[1] - b[1])])); });
const havers = lazy(() => { const m = new Map(); for (const f of FIGS) for (const a of abilities[f.id] || []) { if (!m.has(a)) m.set(a, []); m.get(a).push(f.id); } return m; });
/** evolution item -> [[from, to]] */
const evolvers = lazy(() => { const m = new Map(); for (const f of FIGS) for (const e of evolutionsOf(f.id, D)) if (e.item) { if (!m.has(e.item)) m.set(e.item, []); m.get(e.item).push([f.id, e.target]); } return m; });

const FEATURED = 'charizard';
const evoSay = (e) => (e.how === 'item' ? 'with ' + ((EVO[e.item] || {}).name || e.item) : e.how === 'friendship' ? 'by friendship, Lv ' + (e.level || FRIEND_LEVEL) : 'at Lv ' + e.level);
/** The whole line a figurine belongs to: [[[id, how]…]…], a column a stage. */
function lineOf(id) {
  let root = id; const seen = new Set([id]);
  for (;;) { const f = evolvesFrom(root, D)[0]; if (!f || seen.has(f.from)) break; root = f.from; seen.add(root); }
  const cols = [[[root, null]]], had = new Set([root]);
  for (;;) { const next = []; for (const [x] of cols[cols.length - 1]) for (const e of evolutionsOf(x, D)) if (!had.has(e.target) && species[e.target]) { had.add(e.target); next.push([e.target, evoSay(e)]); } if (!next.length) return cols; cols.push(next); }
}
const jumpSay = (n) => (n === Infinity ? 'Any height (it flies)' : plural(n, 'level'));
/** Where the game itself puts a figurine down. */
function standsIn(id) {
  const out = [];
  for (const m of MAPS) { const l = m.foes.filter((f) => f.sp === id); if (l.length) out.push([at('maps', m.id), m.name, (l.some((f) => f.boss) ? 'the boss' : plural(l.length, 'foe')) + ', Lv ' + Math.max(...l.map((f) => f.lv))]); }
  for (const d of DUNGEONS) { const l = dungeonLevels(d), boss = l && l.bossSpecies === id; if (boss || kindsOf(d).includes(id)) out.push([at('mystery', d.id), d.name, boss ? 'the boss, Lv ' + l.boss : 'wild']); }
  return out;
}

// ---------------------------------------------------------------- moves
const REACH = { one: 'One target', line: 'A line', cone: 'A cone', arc: 'An arc', dash: 'A dash', burst: 'All around it', aura: 'All around it', self: 'Itself', map: 'The whole map', dia: 'A diamond', leap: 'A leap', swap: 'A swap', paint: 'Paints the ground', trap: 'A trap', cross: 'A cross' };
const AWAY = new Set(['one', 'dia', 'leap', 'swap', 'paint', 'trap', 'cross']);
const WHO = { foe: 'Foes', any: 'Anyone', self: 'Itself', tile: 'A tile', ally: 'Allies' };
const RULE = { melee: 'Up close: the two may stand at most 2 levels apart', beam: 'Straight: nothing between them may stand higher than both', lob: 'Thrown over: height does not stop it', any: 'Height does not stop it' };
const TRACK = { power: ['Power', 'mostly more power'], area: ['Area', 'more tiles at levels 30 and 99'], buff: ['Support', 'at level 99 it reaches those next to it'], reach: ['Reach', 'aimed from farther at levels 33 and 66'], status: ['Status', 'aimed from farther at level 60, and a cross of tiles at 99'], field: ['Field', 'a wider field at levels 50 and 99'], fixed: ['Accuracy', 'better accuracy, never more power'] };
const awaySay = (s) => { const [a, b] = s.r || [1, 1]; return !AWAY.has(s.s) || b < 1 ? null : a === b ? plural(b, 'tile') + ' away' : `${a} to ${b} tiles away`; };
const wideSay = (s) => (['line', 'dash'].includes(s.s) ? plural(s.n, 'tile') + ' long' : ['burst', 'aura', 'cone', 'arc', 'dia', 'paint', 'trap', 'cross'].includes(s.s) && s.n > 1 ? plural(s.n, 'tile') + ' wide' : null);
const reachSay = (s) => [REACH[s.s] || s.s, wideSay(s), awaySay(s)].filter(Boolean).join(', ');
const areaOf = (s, type, alt) => ART.areaSvg(s, ART.typeCol(type), { alt });
const uri = (svg) => 'data:image/svg+xml,' + encodeURIComponent(svg);
const MOVES = Object.keys(shapes).map((id) => {
  const m = moves[id], s = shapes[id];
  return { id, name: m.name, m, s, type: m.type, works: stateOf(moveWorks(id)), text: noteOf(s.note), get img() { return uri(areaOf(s, m.type, m.name)); } };
}).sort((a, b) => a.name.localeCompare(b.name));
const moveBy = new Map(MOVES.map((x) => [x.id, x]));
const atLv = (x, lv) => FIG.moveAt(x.s, x.m.power, x.m.acc, lv);
const accSay = (a) => (a === true || !a ? 'Never misses' : Math.round(a) + '%');
/** The levels at which a move's area changes, with what it covers from then on. */
const stepsOf = (x) => [1, ...((x.s.grow || {}).at || []).map((a) => a[0])].map((lv) => [lv, atLv(x, lv)]);

// ---------------------------------------------------------------- abilities
const ON = { always: 'All the time', ko: 'On a knockout', attack: 'When it attacks', contact: 'When it is touched', hit: 'When it is hit', enter: 'When it lands', turn: 'Each turn' };
const ON_TAG = { always: ['Always', '#4f7f8f'], ko: ['On a KO', '#c9442f'], attack: ['Attacks', '#d9742b'], contact: ['Touched', '#9a5be0'], hit: ['Is hit', '#b8455f'], enter: ['Lands', '#2f7fe0'], turn: ['Each turn', '#3d8f5a'] };
const AFF = { self: 'Itself', ally: 'Allies', foe: 'Foes', all: 'Everyone' };
const NO_USE = 'Does nothing here: what it is for happens outside of a battle.', AB_SAY = { asone: 'Its Attack goes up a stage when it knocks somebody out.', ballfetch: NO_USE, honeygather: NO_USE, runaway: NO_USE };
const ABILS = Object.keys(ashapes).map((id) => { const s = ashapes[id], who = (havers().get(id) || [])[0]; return { id, name: abName(id), s, who, text: AB_SAY[id] || noteOf(s.note), works: abWorks(id) }; }).sort((a, b) => a.name.localeCompare(b.name));
const abIds = new Set(ABILS.map((a) => a.id));
const AB_COL = { self: '#7cc4ff', ally: '#6fdc8c', foe: '#ff7a6b', all: '#ffd23c' };
const wide = (s) => (s.s === 'map' ? 'The whole map' : s.s === 'self' ? 'Itself only' : plural(s.n, 'tile') + ' around');

// ---------------------------------------------------------------- items
const GROUPS = { held: 'Held items', evo: 'Evolution items', use: 'Polish and tools', gem: 'Gemstones', maze: 'Mystery Maze items' };
const MM_GROUP = { food: 'Food', berry: 'Bead', seed: 'Pellet', orb: 'Marble', thrown: 'To throw', drink: 'Oil', stars: 'Stars', key: 'Key', wand: 'Wand', slate: 'Slate', charm: 'Bell', iw: 'Item World' };
const GEM_SAY = (g) => `Fitted into a held item: +0.5% ${g.name === 'HP' ? 'HP' : g.stat || g.name} for every level it has, up to +50%.`;
const ITEMS = [
  ...Object.entries(HELD).map(([id, x]) => ({ id, group: 'held', name: x.name, text: x.text, stars: x.stars, works: stateOf(itemWorks(id)) })),
  ...Object.entries(EVO).map(([id, x]) => ({ id, group: 'evo', name: x.name, text: evoItemSay(id), stars: x.stars })),
  ...Object.entries({ ...CANDY, ...KIT }).map(([id, x]) => ({ id, group: 'use', name: x.name, text: x.text, stars: x.stars })),
  ...Object.entries(GEAR.GEMS).map(([id, x]) => ({ id: 'gem-' + id, group: 'gem', name: x.name, text: GEM_SAY(x), stars: x.stars, stat: id })),
  ...Object.entries(MM_ITEMS).filter(([, x]) => x.group !== 'good').map(([id, x]) => ({ id, group: 'maze', name: x.name, text: x.note, price: x.price, sub: x.group })),
];
function evoItemSay(id) { const l = evolvers().get(id) || []; return l.length ? 'Evolves ' + l.slice(0, 3).map(([a, b]) => `${nm(a)} into ${nm(b)}`).join(', ') + (l.length > 3 ? `, and ${l.length - 3} more.` : '.') : 'An evolution item no figurine asks for yet.'; }
const itemIcon = (x) => goodIconSrc(x.id);
const itemBy = new Map(ITEMS.map((x) => [x.id, x]));
const GEM_COL = { hp: '#4fae5a', atk: '#d9433f', def: '#a8413a', spa: '#3f78e0', spd: '#9a5be0', spe: '#e0b02f' };

// ---------------------------------------------------------------- the rest of the game: poketactica_fields.js
/** What the two files share. K, h and P are filled in once a page is opened. */
const C = { D, at, src, nm, abName, fmt, plural, cap1, noteOf, uri, moveBy, itemBy, itemIcon, reachSay, areaOf, atLv, accSay, jumpSay, learners, TRACK, STATS, K: null, h: null, P: null };
const F = fields(C);

// ---------------------------------------------------------------- pieces of a page
const img = (s, alt = '', cls = 'gw-pix') => K.pic(s, alt, cls);
const svg = (html, cls = 'gw-pt') => K.raw(html, cls);
const types = (l) => h('span', { class: 'gw-types' }, l.map(K.W.typeChip));
const big = (id) => img(src(id), nm(id), 'gw-pix gw-bigspr');
C.figTile = (id, meta, text) => K.tile({ href: at('figurines', id), id, cls: 'mon', art: img(src(id), nm(id)), name: nm(id), meta, text });
C.moveTile = (id, meta) => { const x = moveBy.get(id); return K.tile({ href: at('moves', id), id, cls: 'row gw-pt-row', art: svg(areaOf(x.s, x.type, x.name + ' covers')), name: x.name, meta: meta || [K.W.typeChip(x.type), ' ', x.m.power ? 'power ' + x.m.power : 'no damage'], text: x.text }); };
C.itemTile = (id, meta, text) => { const x = itemBy.get(id); return K.tile({ href: at('items', id), id, cls: 'row', art: img(itemIcon(x), x.name), name: x.name, meta: meta || (x.stars ? fmt(x.stars) + ' ★' : x.price ? fmt(x.price) + ' ★ in a maze shop' : null), text: text || x.text }); };
C.itemLink = (id) => h('a', { class: 'gw-inl', href: at('items', id) }, img(goodIconSrc(id), ''), (itemBy.get(id) || {}).name || id);
C.figLink = (id, tail) => h('a', { class: 'gw-inl', href: at('figurines', id) }, img(src(id), ''), nm(id) + (tail || ''));
C.svg = svg; C.img = img; C.types = types;
C.words = (rows) => h('dl', { class: 'gw-words' }, rows.map(([a, b]) => [h('dt', null, a), h('dd', null, b)]));
C.points = (...l) => h('ul', { class: 'gw-list' }, l.flat().map((x) => h('li', null, x)));
const abTile = (id, meta) => { const x = ABILS.find((a) => a.id === id); return K.tile({ href: at('abilities', id), id, cls: 'scn', art: abArt(x), name: x.name, meta, text: x.text }); };
const modeTable = (three) => K.table(['Mode', 'What it does there'], MODES.map((m, i) => [m, three[i] || h('span', { class: 'gw-pt-no' }, 'Nothing')]));
const abArt = (x) => svg(ART.scene({ src: src(x.who), badge: ON_TAG[x.s.on] || ['Always', '#4f7f8f'], second: x.s.aff === 'foe' ? src(x.who === 'gengar' ? 'haunter' : 'gengar') : null, geo: x.s.s === 'paint' ? 'yellow' : null, alt: `${nm(x.who)} with ${x.name}` }));

// ---------------------------------------------------------------- the sections with their own pages
const typeFilter = { id: 'type', label: 'Any type', options: TYPES.map((t) => [t, t]), test: (x, v) => (x.types || [x.type]).includes(v) };
const worksFilter = (get) => ({ id: 'works', label: 'Working or not', options: Object.entries(WORKS), test: (x, v) => get(x) === v });
const byName = { id: 'name', label: 'By name', cmp: (a, b) => a.name.localeCompare(b.name) };
const near = (list, x, n = 8) => { const i = list.indexOf(x); return [...list.slice(i + 1), ...list.slice(0, Math.max(0, i))].slice(0, n); };

const S = {
  figurines: {
    label: 'Figurines', kind: 'Figurine', grid: 'mons', items: FIGS,
    sub: 'Every Pokémon that can stand on your board. A figurine goes from level 1 to 999.',
    short: 'Every Pokémon there is: its stats, how far it walks and jumps, its moves, and where to find it.',
    cover: () => h('div', { class: 'gw-row' }, ['charizard', 'gengar', 'lucario'].map((id) => img(src(id), nm(id)))),
    icon: (x) => src(x.id), art: (x) => big(x.id),
    tile: (x) => C.figTile(x.id, types(x.types)),
    words: (x) => [x.name, ...x.types, ...(abilities[x.id] || []).map(abName), KIND[x.kind]].join(' '), text: (x) => x.types.join(' / '),
    chips: (x) => [types(x.types), K.chip(KIND[x.kind])],
    lead: (x) => (FIG.canLift(species[x.id], extra[x.id]) ? `${x.name} is strong enough to lift whoever stands next to it, and throw them.` : `${x.name} cannot lift others, but it can be lifted and thrown.`),
    filters: [typeFilter,
      { id: 'gen', label: 'Any generation', options: GENS.map((g, i) => [String(i + 1), `Generation ${i + 1} (${g[0]}-${g[1]})`]), test: (x, v) => x.num > 0 && genOf(x.num) === Number(v) },
      { id: 'can', label: 'Anything it can do', options: [['lift', 'Can lift and throw'], ['fly', 'Climbs any height'], ['evolve', 'Can evolve'], ['first', 'A first figurine']], test: (x, v) => (v === 'lift' ? !!FIG.canLift(species[x.id], extra[x.id]) : v === 'fly' ? (abilities[x.id] || ['']).some((a) => FIG.jumpOf(x.types, a) === Infinity) : v === 'evolve' ? evolutionsOf(x.id, D).length > 0 : STARTERS.includes(x.id)) }],
    sorts: [{ id: 'dex', label: 'By number' }, byName, { id: 'total', label: 'Best stats', cmp: (a, b) => b.total - a.total }, ...STATS.map(([k, , t]) => ({ id: k, label: t, cmp: (a, b) => species[b.id].baseStats[k] - species[a.id].baseStats[k] }))],
    groups: [{ title: 'In the figurine book', sub: 'Number 1 to 1025. The book on the shelf counts these.', test: (x) => x.kind === 'book' }, { title: 'Other forms', test: (x) => x.kind === 'form' }, { title: 'Fan-made species', sub: 'From the fan games the overworld takes in.', test: (x) => x.kind === 'new' }],
    facts(x) {
      const sp = species[x.id], abs = abilities[x.id] || [], ab = abs[0], lift = FIG.canLift(sp, extra[x.id]);
      return [['Number', x.num > 0 ? '#' + x.num : null], ['Abilities', abs.length ? h('span', null, abs.map((a, i) => [i ? ', ' : '', abIds.has(a) ? K.link(at('abilities', a), abName(a)) : abName(a)])) : null],
        ['Walks', plural(FIG.moveRange(sp.baseStats.spe, ab), 'tile') + ' a turn'], ['Climbs', jumpSay(FIG.jumpOf(sp.types, ab))],
        ['Lifts and throws', lift ? `Yes, up to ${plural(FIG.throwRange(sp.baseStats.atk), 'tile')} away` : 'No'], ['First figurine', STARTERS.includes(x.id) ? 'One of the 27 you can start with' : null],
        ['In the overworld', K.link('#/pokemon/' + x.id, x.name + ' in the Pokémon wiki')]];
    },
    body(x) {
      const sp = species[x.id], base = sp.baseStats, top = 200, levels = [5, 50, 100, 255, 999], at5 = levels.map((l) => FIG.statsAt(base, l));
      const range = FIG.moveRange(base.spe, (abilities[x.id] || [])[0]), learn = FIG.stretchedLearnset(sp), line = lineOf(x.id), where = whereToFind(x.id, D, wild()), stands = standsIn(x.id);
      return [
        K.sect('Its numbers', 'Base stats decide how fast it grows. They add up to ' + fmt(x.total) + '.',
          h('div', { class: 'gw-pt-two' },
            h('div', { class: 'gw-sc-bars', 'data-pic': 'stats' }, STATS.map(([k, label]) => h('div', { class: 'gw-sc-stat' }, h('span', null, label), h('div', null, h('i', { class: 's1', style: `width:${Math.min(100, base[k] / top * 100).toFixed(1)}%` })), h('span', { class: 'gw-sc-n' }, String(base[k]))))),
            P.fig(svg(ART.areaSvg({ s: 'burst', n: range }, '#7cc4ff', { alt: `${x.name} walks ${range} tiles` })), 'How far it walks on flat ground', 'gw-pt-small')),
          K.table(['Level', ...levels.map(String)], STATS.map(([k, label]) => [label, ...at5.map((s) => fmt(s[k]))]).concat([['SP', ...levels.map((l) => fmt(FIG.spMax(l)))]]))),
        line.length > 1 ? K.sect('Evolution', null, h('div', { class: 'gw-evo' }, line.map((col, i) => [i ? h('span', { class: 'gw-arrow', 'aria-hidden': 'true' }, '▶') : null, h('div', { class: 'gw-evocol' }, col.map(([id, how]) => { const t = C.figTile(id, how); if (id === x.id) t.classList.add('now'); return t; }))]))) : null,
        K.sect('Where to find it', null, C.points(where.map((w) => w.text))),
        stands.length ? K.sect('Where the game puts one', null, K.table(['Place', 'As'], stands.map(([href, name, as]) => [K.link(href, name), as]))) : null,
        learn.length ? K.sect('Its moves', 'It knows every move up to its level, and takes four of them into a battle. The picture shows the tiles a move covers.',
          K.table(['Level', '', 'Move', 'Type', 'Power', 'Reach'], learn.map(([lv, id]) => { const m = moveBy.get(id); return m ? [String(lv), svg(areaOf(m.s, m.type, m.name + ' covers'), 'gw-pt gw-pt-mini'), K.link(at('moves', id), m.name), K.W.typeChip(m.type), m.m.power ? String(m.m.power) : '–', reachSay(m.s)] : null; }).filter(Boolean), 'gw-pt-moves')) : null,
      ];
    },
    more: (x) => ({ title: 'More ' + x.types[0] + ' types', items: near(FIGS.filter((y) => y === x || (y.kind === x.kind && y.types[0] === x.types[0])), x) }),
    after: () => [K.sect('How many of each type', null, P.bars(TYPES.map((t) => ({ name: t, n: FIGS.filter((f) => f.types.includes(t)).length, color: ART.typeCol(t), href: at('figurines') + '?type=' + t })).sort((a, b) => b.n - a.n)))],
  },

  moves: {
    label: 'Moves', kind: 'Move', grid: 'moves', items: MOVES,
    sub: 'Every move, with the tiles it covers: you are the blue dot, the target is the red one, and the pale tiles are where it can be aimed.',
    short: 'Every move: the tiles it covers, what it costs, how it grows, and what it does in each mode.',
    cover: () => h('div', { class: 'gw-row' }, ['flamethrower', 'earthquake', 'slash'].filter((id) => moveBy.has(id)).map((id) => svg(areaOf(moveBy.get(id).s, moveBy.get(id).type, moveBy.get(id).name)))),
    icon: (x) => x.img, art: (x) => svg(areaOf(x.s, x.type, x.name + ' covers')),
    tile: (x) => C.moveTile(x.id), words: (x) => [x.name, x.type, x.m.category, x.text, REACH[x.s.s]].join(' '),
    chips: (x) => [K.W.typeChip(x.type), K.chip(cap1(x.m.category || (x.m.power ? 'physical' : 'status'))), K.chip(WORKS[x.works], x.works === 'nothing' ? 'tag gw-pt-idle' : 'tag')],
    filters: [typeFilter,
      { id: 'cat', label: 'Any kind', options: [['Physical', 'Physical'], ['Special', 'Special'], ['Status', 'Status']], test: (x, v) => String(x.m.category).toLowerCase() === v.toLowerCase() },
      { id: 'reach', label: 'Any reach', options: Object.keys(REACH).filter((k) => MOVES.some((m) => m.s.s === k)).map((k) => [k, k === 'aura' ? 'All around it (support)' : REACH[k]]), test: (x, v) => x.s.s === v }, worksFilter((x) => x.works)],
    sorts: [byName, { id: 'power', label: 'Most power', cmp: (a, b) => (b.m.power || 0) - (a.m.power || 0) }, { id: 'sp', label: 'Cheapest', cmp: (a, b) => a.s.sp - b.s.sp }, { id: 'learn', label: 'Most learned', cmp: (a, b) => (learners().get(b.id) || []).length - (learners().get(a.id) || []).length }],
    facts(x) {
      const s = x.s, one = atLv(x, 1), t = TRACK[(s.grow || {}).track];
      return [['Power', x.m.power ? String(x.m.power) : 'No damage'], ['Accuracy', accSay(one.acc)], ['Costs', `${one.spCost} SP, and has ${plural(s.pp, 'use')} (PP) a battle`], ['Reach', reachSay(s)], ['Hits', (WHO[s.t] || cap1(s.t)) + (s.ff ? ', and allies who stand in it' : '')],
        ['Height', s.s === 'self' ? null : RULE[s.h]], ['Pushes', s.kb ? plural(s.kb, 'tile') + ' back' : null], ['Charges', s.charge ? 'One phase, then it strikes' : null], ['After it', s.piv ? `The user may move ${plural(s.piv, 'tile')} more` : null], ['Priority', x.m.priority > 0 ? 'It comes back twice as fast in Tower Defense' : null],
        ['Grows in', t ? t[0] + ': ' + t[1] : null], ['In the overworld', K.link('#/moves/' + x.id, x.name + ' in the Pokémon wiki')]];
    },
    body(x) {
      const steps = stepsOf(x), who = learners().get(x.id) || [];
      return [
        K.sect('What it does in each mode', 'Measured in the game itself.', modeTable(moveWorks(x.id))),
        steps.length > 1 ? K.sect('As it levels up', 'A move gains levels by being used, up to 99.', P.figs(...steps.map(([lv, s]) => P.fig(svg(areaOf(s, x.type, `${x.name} at level ${lv}`)), `Level ${lv}: ${reachSay(s).toLowerCase()}`, 'gw-pt-small')))) : null,
        K.sect('Its numbers', null, K.table(['Move level', 'Power', 'Accuracy', 'SP'], [1, 25, 50, 75, 99].map((lv) => { const s = atLv(x, lv); return [String(lv), x.m.power ? fmt(Math.round(s.power)) : '–', accSay(s.acc), String(s.spCost)]; }))),
        who.length ? K.sect('Who learns it', plural(who.length, 'figurine') + ' learn it by level.', K.capped(who, ([id, lv]) => C.figTile(id, 'Lv ' + lv), 'mons', 24)) : K.sect('Who learns it', null, P.p('No figurine learns it by level yet. The game has it because the overworld does.')),
      ];
    },
    more: (x) => ({ title: 'More ' + x.type + ' moves', items: near(MOVES.filter((y) => y.type === x.type), x, 6) }),
    after: () => [K.sect('How many cover what', null, P.bars(Object.keys(REACH).map((k) => ({ name: k === 'aura' ? 'All around it (support)' : REACH[k], n: MOVES.filter((m) => m.s.s === k).length, href: at('moves') + '?reach=' + k })).filter((r) => r.n).sort((a, b) => b.n - a.n)))],
  },

  abilities: {
    label: 'Abilities', kind: 'Ability', grid: 'scenes', items: ABILS,
    sub: 'Every ability, when it comes into play, and whom it reaches. A figurine has one from its species’ list.',
    short: 'Every ability: when it works, how far it reaches, and who has it.',
    cover: () => abArt(ABILS.find((a) => a.id === 'intimidate') || ABILS[0]),
    icon: (x) => src(x.who), art: abArt, tile: (x) => K.tile({ href: at('abilities', x.id), id: x.id, cls: 'scn', art: abArt(x), name: x.name, text: x.text }),
    words: (x) => [x.name, x.text, ON[x.s.on]].join(' '), chips: (x) => [K.chip(ON[x.s.on]), K.chip(x.works ? 'Works' : 'Does nothing yet', x.works ? 'tag' : 'tag gw-pt-idle')],
    filters: [{ id: 'when', label: 'Any time', options: Object.entries(ON), test: (x, v) => x.s.on === v }, { id: 'aff', label: 'Reaches anyone', options: Object.entries(AFF), test: (x, v) => x.s.aff === v }, { id: 'works', label: 'Working or not', options: [['yes', 'Works'], ['no', 'Does nothing yet']], test: (x, v) => !!x.works === (v === 'yes') }],
    sorts: [byName, { id: 'many', label: 'Most common', cmp: (a, b) => (havers().get(b.id) || []).length - (havers().get(a.id) || []).length }],
    facts: (x) => [['When', ON[x.s.on]], ['Reaches', wide(x.s)], ['Acts on', AFF[x.s.aff]], ['Measured', x.works || 'Nothing yet: it needs something the grid does not have'], ['In the overworld', K.W.DB.abilities && K.W.DB.abilities[x.id] ? K.link('#/abilities/' + x.id, x.name + ' in the Pokémon wiki') : null]],
    body(x) {
      const who = havers().get(x.id) || [];
      return [
        x.s.s !== 'self' ? K.sect('How far it reaches', null, P.figs(P.fig(svg(ART.areaSvg({ s: x.s.s === 'trap' ? 'trap' : x.s.s, n: x.s.n }, AB_COL[x.s.aff], { own: true, alt: x.name + ' reaches' })), wide(x.s) + ': ' + AFF[x.s.aff].toLowerCase(), 'gw-pt-small'))) : null,
        K.sect('Who has it', plural(who.length, 'figurine') + ' can have it.', K.capped(who, (id) => C.figTile(id, types(species[id].types)), 'mons', 24)),
      ];
    },
    more: (x) => ({ title: 'More that work ' + ON[x.s.on].toLowerCase(), items: near(ABILS.filter((y) => y.s.on === x.s.on), x, 6) }),
  },

  items: {
    label: 'Items', kind: 'Item', grid: 'words', items: ITEMS,
    sub: 'What a figurine can hold, what makes it evolve, what is fitted into an item, and what lies on the floors of the Mystery Maze.',
    short: 'Every held item, evolution item, gemstone and thing found in the Mystery Maze.',
    cover: () => h('div', { class: 'gw-row' }, ['leftovers', 'firestone', 'gem-atk', 'escapeorb'].map((id) => img(goodIconSrc(id), itemBy.get(id).name))),
    icon: itemIcon, art: (x) => h('div', { class: 'gw-bigicon' }, img(itemIcon(x), x.name)), tile: (x) => C.itemTile(x.id),
    words: (x) => [x.name, x.text, GROUPS[x.group], x.sub ? MM_GROUP[x.sub] : ''].join(' '), chips: (x) => [K.chip(GROUPS[x.group]), x.works ? K.chip(WORKS[x.works], x.works === 'nothing' ? 'tag gw-pt-idle' : 'tag') : null],
    groups: Object.entries(GROUPS).map(([k, title]) => ({ title, test: (x) => x.group === k, sub: { held: 'A figurine holds one. Buy them with stars, win them, or find them in the Mystery Maze.', maze: 'These stay in the dungeon: what you use, throw and eat on the way down.' }[k] })),
    filters: [{ id: 'kind', label: 'Any kind', options: Object.entries(GROUPS), test: (x, v) => x.group === v }, worksFilter((x) => x.works)],
    sorts: [{ id: 'kind', label: 'By kind' }, byName, { id: 'price', label: 'Dearest', cmp: (a, b) => (b.stars || b.price || 0) - (a.stars || a.price || 0) }],
    facts(x) {
      const w = x.group === 'held' ? worldOf(x.id) : null, m = MM_ITEMS[x.id];
      return [['Price', x.stars ? fmt(x.stars) + ' ★ in the Shop' : null], ['In a maze shop', m && m.price ? `${fmt(m.price)} ★ to buy, ${fmt(sellPrice({ id: x.id }))} ★ if you sell it` : null], ['Kind', x.sub ? MM_GROUP[x.sub] : GROUPS[x.group]],
        ['Its Item World', w ? cap1(worldSay(x.id)) : null], ['Note', x.group === 'held' && heldNote(x.id) !== x.text ? heldNote(x.id).replace(x.text, '').trim() || null : null], ['Gives', x.stat ? '+0.5% a level' : null]];
    },
    body: itemBody,
    more: (x) => ({ title: 'More like it', items: near(ITEMS.filter((y) => y.group === x.group), x, 6) }),
  },
};

function itemBody(x) {
  const inDungeons = DUNGEONS.filter((d) => d.floors.some((f) => f.items.some((i) => i.id === x.id))), out = [];
  if (x.group === 'held') {
    const lv = [1, 25, 50, 75, 100], foes = MAPS.flatMap((m) => m.foes.filter((f) => f.held === x.id).map((f) => [f, m])), type = Object.keys(BOSS_HELD).find((t) => BOSS_HELD[t] === x.id);
    out.push(K.sect('What it does in each mode', 'Measured in the game itself.', modeTable(itemWorks(x.id))),
      K.sect('As it levels up', 'It gains levels in its own Item World. Its own bonus grows up to threefold, and it gets more slots for gemstones.', K.table(['Level', 'What it does', 'Gemstone slots'], lv.map((l) => [String(l), GEAR.heldTextAt(x.id, l), h('span', { class: 'gw-row sm', 'data-pic': 'slots' }, Array.from({ length: GEAR.slotsAt(l) }, () => h('i', { class: 'gw-pt-slot' })))]))),
      type ? K.sect('Who holds it', null, P.p(`A ${type}-type boss in the Dungeon holds it.`)) : null,
      foes.length ? K.sect('Who holds it in the Story', null, K.grid('mons', foes.map(([f, m]) => C.figTile(f.sp, 'Lv ' + f.lv, m.name)))) : null);
  }
  if (x.group === 'evo') { const l = evolvers().get(x.id) || []; if (l.length) out.push(K.sect('Who evolves with it', null, h('div', { class: 'gw-pt-evos' }, l.map(([a, b]) => h('div', { class: 'gw-evo' }, h('div', { class: 'gw-evocol' }, C.figTile(a)), h('span', { class: 'gw-arrow', 'aria-hidden': 'true' }, '▶'), h('div', { class: 'gw-evocol' }, C.figTile(b))))))); }
  if (x.group === 'gem') out.push(K.sect('What each level gives', 'Two of the same stat join into one with a Stitching Kit: their levels are added, up to 100.', P.bars([1, 10, 25, 50, 75, 100].map((n) => ({ name: 'Level ' + n, n: n * GEAR.GEM_PCT, color: GEM_COL[x.stat] })), (n) => '+' + n + '%')), K.sect('What joins them', null, K.grid('words', C.itemTile('stitchingkit'))));
  if (x.id === 'rarecandy') out.push(K.sect('How many a level takes', null, K.table(['From level', 'Rare Polish', 'Stars'], [1, 10, 25, 50, 75, 99, 200, 500, 998].map((l) => [String(l), String(polishNeed(l)), fmt(polishNeed(l) * CANDY.rarecandy.stars)]))));
  if (x.id === 'stitchingkit') out.push(K.sect('What it joins', null, K.grid('words', Object.keys(GEAR.GEMS).map((g) => C.itemTile('gem-' + g)))));
  if (x.id === 'pullcord') out.push(K.sect('Where it is used', null, K.grid('scenes', F.dungeon.items.filter((y) => y.group === 'Item World').map((y) => sectTile('dungeon', y)))));
  if (inDungeons.length) out.push(K.sect('Dungeons it lies in', null, K.grid('scenes', inDungeons.map((d) => sectTile('mystery', F.mystery.items.find((y) => y.id === d.id))))));
  return out;
}

// ---------------------------------------------------------------- the sections of poketactica_fields.js
const sectTile = (s, x) => K.tile({ href: at(s, x.id), id: x.id, cls: 'scn', art: x.art(false), name: x.name, meta: x.meta || null, text: x.text });
for (const [s, f] of Object.entries(F)) {
  const groups = [...new Set(f.items.map((x) => x.group))];
  S[s] = {
    ...f, grid: 'scenes', cover: () => (f.items.find((x) => x.id === f.show) || f.items[0]).art(false), art: (x) => x.art(true), icon: (x) => (typeof x.icon === 'function' ? x.icon() : x.icon),
    tile: (x) => sectTile(s, x), words: (x) => [x.name, x.text, x.group].join(' '), chips: (x) => [K.chip(x.group)], lead: (x) => x.lead || x.text, facts: (x) => (x.facts ? x.facts() : []), body: (x) => (x.body ? x.body() : []),
    groups: groups.length > 1 ? groups.map((g) => ({ title: g, sub: (f.subs || {})[g], test: (x) => x.group === g })) : null,
    filters: groups.length > 1 ? [{ id: 'kind', label: 'Any kind', options: groups.map((g) => [g, g]), test: (x, v) => x.group === v }] : [],
    more: (x) => ({ title: groups.length > 1 ? 'More: ' + x.group : 'More ' + f.label.toLowerCase(), items: near(f.items.filter((y) => y.group === x.group), x, 6) }),
  };
}
const TABS = ['rules', 'figurines', 'moves', 'abilities', 'items', 'maps', 'dungeon', 'arenas', 'ground', 'td', 'builder', 'mystery', 'goals'].map((s) => [s, S[s].label]);

// ---------------------------------------------------------------- the pages
function overview() {
  K.put('', [
    K.hero({ title: NAME, art: '/site/og/poketactica.jpg', lead: 'A turn-based tactics game on 3D boards, played with Pokémon figurines. The same figurines defend a road, build a maze of blocks and go down into dungeons.', links: [[at('rules', 'ways'), 'The ways to play'], [at('rules', 'controls'), 'Controls']] }),
    K.index(TABS.map(([s]) => ({ href: at(s), name: S[s].label, n: S[s].items.length, text: S[s].short, art: S[s].cover() }))),
    K.sect('What does nothing yet', 'Measured in the game itself. A good place to start if you want to design something.', K.table(['', 'Works everywhere', 'Works in some modes', 'Does nothing yet'], [
      ...[['Held items', 'items', ITEMS.filter((x) => x.works)], ['Moves', 'moves', MOVES]].map(([name, s, l]) => [name, ...Object.keys(WORKS).map((w) => K.link(at(s) + '?works=' + w, fmt(l.filter((x) => x.works === w).length)))]),
      ['Abilities', K.link(at('abilities') + '?works=yes', fmt(ABILS.filter((a) => a.works).length)), '–', K.link(at('abilities') + '?works=no', fmt(ABILS.filter((a) => !a.works).length))],
    ])),
  ]);
}
function list(s) {
  const X = S[s];
  K.gallery({ path: s, title: X.label, sub: X.sub, items: X.items, name: (x) => x.name, text: (x) => X.words(x), tile: X.tile, grid: X.grid, groups: X.groups, filters: X.filters, sorts: X.sorts });
  if (X.after) document.querySelector('#content > .gw').append(...X.after());
}
function one(s, id) {
  const X = S[s], x = X.items.find((y) => y.id === id);
  if (!x) return K.notFound();
  const more = X.more(x), i = X.items.indexOf(x);
  return K.page({
    section: s, sectionName: X.label, title: x.name, chips: X.chips(x).filter(Boolean), lead: X.lead ? X.lead(x) : x.text, art: X.art(x, true), facts: X.facts(x),
    body: [...X.body(x), more.items.length ? K.sect(more.title, null, K.grid(X.grid, more.items.map(X.tile))) : null], ...K.beside(X.items, i, (y) => at(s, y.id), (y) => y.name),
  });
}

export async function view(lent, [section, id]) {
  if (!K) { K = makeKit(lent, { id: ID, name: NAME, play: '/poketactica/', tabs: TABS }); h = K.h; P = parts(K, { fmt }); Object.assign(C, { K, h, P }); }
  if (!up) up = document.fonts ? document.fonts.load('16px m6x11').catch(() => {}) : Promise.resolve();
  await up;
  return () => (!section ? overview() : !Object.hasOwn(S, section) ? K.notFound() : id ? one(section, id) : list(section));
}
/** Every page, for the wiki's search box. (A move's picture is drawn only when it is shown.) */
export const search = () => (FOUND = FOUND || TABS.flatMap(([s]) => S[s].items.map((x) => ({ name: x.name, text: S[s].text ? S[s].text(x) : x.text, kind: S[s].kind, href: at(s, x.id), get img() { return S[s].icon(x); } }))));
export const PAGES = Object.fromEntries(TABS.map(([s]) => [s, S[s].items.map((x) => x.id)]));
/** What has no picture of its own (the tests want none). */
export const undrawn = () => TABS.flatMap(([s]) => S[s].items.filter((x) => !S[s].icon(x)).map((x) => s + '/' + x.id));
/** For the tests: what the pages say works where. */
export const WORK = { items: Object.fromEntries(ITEMS.filter((x) => x.works).map((x) => [x.id, itemWorks(x.id)])), moves: Object.fromEntries(MOVES.map((x) => [x.id, x.works])), abilities: Object.fromEntries(ABILS.map((x) => [x.id, x.works])) };
