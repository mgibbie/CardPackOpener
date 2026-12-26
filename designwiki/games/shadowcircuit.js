// shadowcircuit.js — the Shadow Circuit wiki: every monster of its shop, its trainers, items, boss rules, arenas and sets.
//
// Everything is read from the game itself (shadowcircuit/js/engine.js with Poketactica's data, the same files the game
// loads), so a change to the game is a change here. What a trainer, an item or a boss rule does is worked out by the
// engine on a line of real monsters and drawn under them: nothing here says what the rules did not.
import * as E from '../../shadowcircuit/js/engine.js';
import * as PT from '../../poketactica/js/td/portraits.js';
import * as SCP from '../../shadowcircuit/js/portraits.js';
import { arenaById } from '../../poketactica/js/arenas.js';
import { goodIconSrc } from '../../poketactica/js/goodicons.js';
import { nameAbilities } from '../../overworld/ability_names.js';
import { makeKit, css, plural, cap1 } from './kit.js';
import { parts, svgUrl } from './rungame.js';

const json = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); };
const OW = '/overworld/data/', TAC = '/poketactica/data/';
{
  const [species, abilities, extra, moves, shapes, abilityShapes, rows] = await Promise.all([OW + 'species_battle.json', OW + 'species_abilities.json', OW + 'species_extra.json', OW + 'moves_battle.json', TAC + 'move_shapes.json', TAC + 'ability_shapes.json', `/shadowcircuit/data/roster_v${E.ROSTER_VERSION}.json`].map(json));
  E.setData({ species, abilities: nameAbilities(abilities), extra, moves, shapes, abilityShapes }, rows, E.ROSTER_VERSION);
}
const D = E.dataOf();

const TYPES = ['Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'];
const TYPE_COL = { Normal: '#9099a1', Fire: '#ff9c54', Water: '#4d90d5', Electric: '#d9b800', Grass: '#63bb5b', Ice: '#5fb9b0', Fighting: '#ce4069', Poison: '#ab6ac8', Ground: '#d97746', Flying: '#7f9bd6', Psychic: '#f97176', Bug: '#90c12c', Rock: '#a89f72', Ghost: '#5269ac', Dragon: '#0a6dc4', Dark: '#5a5366', Steel: '#5a8ea1', Fairy: '#ec8fe6' };
const PRICE_COL = ['#8a969b', '#4aa36b', '#0093d6', '#a35fc4', '#e0823c'];
const SETS = Array.from({ length: E.SETS }, (_, i) => i + 1), STARS = [1, 2, 3], star = (n) => '★'.repeat(n);
const bossLevel = (set) => set * E.PER_SET;
const pct = (n) => (n >= 10 ? Math.round(n) : n >= 1 ? Math.round(n * 10) / 10 : Math.round(n * 100) / 100) + '%';

// ---------- the monsters
const dexKey = (m) => { const d = D.species[m.key].num; return d > 0 ? d : 1e9 - d; };
const MONS = Array.from({ length: E.rosterSize() }, (_, r) => { const m = E.mon(r); return { id: m.key, name: m.name, r, m, tier: m.tier, price: m.price, types: m.types }; }).sort((a, b) => dexKey(a.m) - dexKey(b.m) || a.r - b.r);
const MON = new Map(MONS.map((x) => [x.id, x])), OF_TIER = [1, 2, 3, 4, 5].map((t) => MONS.filter((x) => x.tier === t));
const U1 = (key, lv = 1, it) => ({ r: MON.get(key).r, lv, ...(it != null ? { it } : {}) });
const src = (r) => '/overworld/data/pokemon/' + E.mon(r).sprite;
/** The chance, in 100, that one offer of a set's shop is this monster. */
const oddsOf = (x, set) => E.TIER_ODDS[set - 1][x.tier - 1] / OF_TIER[x.tier - 1].length;
/** ... and that a shop of that set has it among its offers. */
const shopHas = (x, set) => (1 - (1 - oddsOf(x, set) / 100) ** E.OFFERS) * 100;
/** A few monsters of a type, one of each price, those everybody knows first. */
const typed = (type, tiers, not = []) => tiers.map((t) => OF_TIER[t - 1].find((x) => x.types.includes(type) && !not.includes(x.id)) || MONS.find((x) => x.types.includes(type) && !not.includes(x.id)));

// ---------- the trainers' examples: a line each rule has something to say about
const FILL = ['eevee', 'machop', 'pidgey', 'magnemite', 'gastly'];
const TRAINER_N = { surge: 4, erika: 8, sabrina: 2, agatha: 8, whitney: 2, cynthia: 5, leon: 1 };   // (the number its rule reads, in the example)
const N_SAYS = { surge: '4 bosses beaten', erika: '16 coins held', sabrina: '2 empty places', agatha: '8 monsters sold', whitney: '2 fights lost', cynthia: '5 such wins', leon: 'a boss next' };
const HEXES = ['koga', 'lorelei'];
const PLAIN = [U1('charmander'), U1('squirtle', 2), U1('eevee'), U1('gastly', 3), U1('geodude')], FOES = [U1('machop', 2), U1('vulpix'), U1('poliwag', 2), U1('eevee'), U1('mankey')];
/** The example of a trainer: { team, tr, nums } (null: the trainer changes nothing in the fight itself). */
function trainerCase(t) {
  const n = TRAINER_N[t.id] || 0;
  if (t.of) {
    const own = [...new Set(t.of.flatMap((x) => typed(x, t.of.length > 1 ? [1, 2] : [1, 2, 4]).map((y) => y.id)))].slice(0, 3), fill = FILL.filter((k) => !own.includes(k) && !MON.get(k).types.some((x) => t.of.includes(x))).slice(0, 2);
    return { team: [...own.map((k, i) => U1(k, Math.min(3, i + 1))), ...fill.map((k) => U1(k))], tr: [t.id], nums: [n] };
  }
  if (t.id === 'blue') return { team: ['squirtle', 'poliwhirl', 'blastoise', 'eevee', 'machop'].map((k) => U1(k)), tr: ['misty', 'blue'], nums: [0, 0] };
  if (t.id === 'red') return { team: PLAIN.slice(0, 3), tr: ['red'], nums: [0] };
  if (t.id === 'brendan') return { team: [U1('charmander', 1, 3), U1('squirtle', 2), U1('eevee', 1, 0), U1('gastly', 1, 4), U1('geodude')], tr: ['brendan'], nums: [0] };
  return ['joy', 'cynthia', 'leon'].includes(t.id) ? { team: PLAIN, tr: [t.id], nums: [n] } : null;
}

// ---------- the boss rules
const bossCase = (b) => { const mine = PLAIN, foe = [U1('machoke', 2), U1('gyarados'), U1('kadabra', 2), U1('haunter'), U1('onix')], R = E.bossRigs(b.id, mine, foe); return { mine, foe, R, onMine: R.a.some(Boolean) }; };

// ---------- an arena, drawn from its map
const GROUND = { g: ['#6cb85a', 'Grass'], t: ['#3f8f47', 'Tall grass'], d: ['#b98a5a', 'Dirt'], s: ['#9aa3a8', 'Stone'], a: ['#e2cd8f', 'Sand'], w: ['#3f8fd6', 'Water'] }, THEME = { meadow: 'g', islands: 'a', ruins: 's' };
const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
const cellsOf = (a) => a.rows.flatMap((row, y) => [...row].map((c, x) => { const g = a.ground && a.ground[y][x]; return { x, y, high: Number(c) || 0, g: g && g !== '.' ? g : THEME[a.theme], geo: a.geo && a.geo[y][x] !== '.' ? a.geo[y][x] : null }; }));
function arenaSvg(a) {
  const T = 48, UP = 15, W = a.rows[0].length * T, H = a.rows.length * T + UP * 2 + 6;
  const top = (c) => UP * 2 + c.y * T - c.high * UP, cells = cellsOf(a), at = (x, y) => cells.find((c) => c.x === x && c.y === y);
  const draw = (c) => {
    const col = GROUND[c.g][0], y = top(c), px = c.x * T;
    const sym = (a.symbols || []).find((s) => s.x === c.x && s.y === c.y), base = a.bases.slice(0, 2).findIndex((b) => b[0] === c.x && b[1] === c.y);
    return `<rect x="${px}" y="${y + T}" width="${T}" height="${c.high * UP + 6}" fill="${shade(col, 0.55)}"/><rect x="${px}" y="${y}" width="${T}" height="${T}" fill="${shade(col, 0.92 + c.high * 0.09)}" stroke="${shade(col, 0.72)}" stroke-width="1.5"/>`
      + (c.g === 'w' ? `<path d="M${px + 9} ${y + 19}q7.500 -7 15 0t15 0M${px + 9} ${y + 33}q7.500 -7 15 0t15 0" fill="none" stroke="#bfe3ff" stroke-width="3" stroke-linecap="round"/>` : '')
      + (c.g === 't' ? `<path d="M${px + 12} ${y + 34}l5 -16 5 16M${px + 25} ${y + 34}l5 -16 5 16" fill="none" stroke="#256a33" stroke-width="3.500" stroke-linejoin="round"/>` : '')
      + (c.geo ? `<rect x="${px + 4}" y="${y + 4}" width="${T - 8}" height="${T - 8}" rx="6" fill="${c.geo === 'r' ? '#e04b4b' : '#3d7fe0'}" fill-opacity=".62"/>` : '')
      + (sym ? `<path d="M${px + 24} ${y + 5}l12 19-12 19-12-19z" fill="#fff" stroke="#2b3a3f" stroke-width="2.500"/><text x="${px + 24}" y="${y + 29}" font-family="monospace" font-weight="bold" font-size="14" text-anchor="middle" fill="#2b3a3f">${sym.effect.stat === 'atk' ? 'A' : 'D'}</text>` : '')
      + (base >= 0 ? `<circle cx="${px + 24}" cy="${y + 24}" r="17" fill="${base ? '#e04b4b' : '#2f7fe0'}" stroke="#fff" stroke-width="4"/><path d="M${px + 24} ${y + 14}l9 8v11h-18v-11z" fill="#fff"/>` : '')
      + (c.high && base < 0 && !sym ? `<text x="${px + T - 5}" y="${y + 15}" font-family="monospace" font-weight="bold" font-size="14" text-anchor="end" fill="#1d3322" fill-opacity=".75">${c.high}</text>` : '');
  };
  return svgUrl(cells.filter((c) => at(c.x, c.y)).map(draw).join(''), W, H);
}
const ARENAS = E.ARENAS.map((id, i) => { const a = arenaById(id); return { id, name: a.name, text: a.tip.replace(/^Made for two\. /, ''), a, i }; });

// ---------- small pictures for the search box
const numSvg = (n) => svgUrl(`<rect x="3" y="3" width="42" height="42" rx="10" fill="#8867a5" stroke="#4d3a60" stroke-width="3"/><text x="24" y="34" font-family="monospace" font-weight="bold" font-size="28" text-anchor="middle" fill="#fff">${n}</text>`);
const BOSS_ICON = svgUrl('<rect x="3" y="3" width="42" height="42" rx="10" fill="#fe5f55" stroke="#8d2f29" stroke-width="3"/><path d="M11 34V17l7 7 6-11 6 11 7-7v17z" fill="#fff"/>');
const RULE_ICON = svgUrl('<rect x="3" y="3" width="42" height="42" rx="10" fill="#0076c2" stroke="#024a78" stroke-width="3"/><path d="M14 13h20M14 24h20M14 35h13" stroke="#fff" stroke-width="4" stroke-linecap="round"/>');
const face = (id) => (SCP.PORTRAITS[id] ? SCP.portraitSrc(id) : PT.PORTRAITS[id] ? PT.portraitSrc(id) : null);

// ---------- what an item is good on (its numbers are Poketactica's; which monsters have most of them is read off the roster)
const ITEM_ON = { leftovers: ['hp', 'HP'], sitrusberry: ['hp', 'HP'], choiceband: ['atk', 'Attack'], choicespecs: ['spa', 'Sp. Atk'], choicescarf: ['spe', 'Speed'], lifeorb: ['spa', 'Sp. Atk'], expertbelt: ['atk', 'Attack'], rockyhelmet: ['def', 'Defence'], shellbell: ['atk', 'Attack'], brightpowder: ['spe', 'Speed'], scopelens: ['atk', 'Attack'], assaultvest: ['spd', 'Sp. Def'], weaknesspolicy: ['hp', 'HP'], focussash: ['spe', 'Speed'], lumberry: ['spe', 'Speed'] };
const best = (stat) => OF_TIER.flatMap((l) => l.slice().sort((a, b) => D.species[b.id].baseStats[stat] - D.species[a.id].baseStats[stat] || a.r - b.r).slice(0, 2));

// ==================================================================================================== the pages
let K = null, P = null, h = null, up = null;
const NAME = 'Shadow Circuit', at = (...p) => ['#/shadowcircuit', ...p.map((x) => encodeURIComponent(x))].join('/');
const TABS = [['rules', 'Rules'], ['monsters', 'Monsters'], ['trainers', 'Trainers'], ['items', 'Items'], ['bosses', 'Bosses'], ['arenas', 'Arenas'], ['sets', 'Sets']];
const img = (s, cls, alt = '') => h('img', { src: s, class: cls || 'gw-pix', alt, loading: 'lazy' });
const chips = (types) => h('span', { class: 'gw-types' }, types.map(K.W.typeChip));
const coinsOf = (n) => plural(n, 'coin');
const badge = (text, cls) => h('span', { class: 'gw-sc-tag ' + (cls || '') }, text);

/**
 * One monster as it stands in a line. o: { n: the levels it fights higher, say: [what else it is given], price, tag, off (it is
 * knocked out, or gone), small (its picture and stars only), link }
 */
function unit(u, o = {}) {
  const m = E.mon(u.r);
  return h(o.link ? 'a' : 'span', { class: 'gw-sc-u' + (o.off ? ' is-off' : '') + (o.n || (o.say && o.say.length) ? ' is-up' : '') + (o.bad ? ' is-bad' : ''), href: o.link ? at('monsters', m.key) : null, title: m.name },
    h('span', { class: 'gw-sc-star' }, star(u.lv)), o.price != null ? h('span', { class: 'gw-sc-price' }, o.price) : null,
    img(src(u.r)), u.it != null ? img(goodIconSrc(E.item(u.it).id), 'gw-sc-held') : null,
    o.small ? null : h('span', { class: 'gw-sc-nm' }, m.name),
    o.tag ? badge(o.tag, o.tagCls) : null,
    o.n ? badge((o.n > 0 ? '+' : '−') + Math.abs(o.n) + ' lv', 'is-lv') : null, (o.say || []).map((s) => badge(s, o.bad ? 'is-bad' : 'is-rig')));
}
const line = (list, big, cls) => h('span', { class: 'gw-sc-line' + (big ? ' big' : '') + (cls ? ' ' + cls : ''), 'data-pic': 'line' }, list);
/** A team. On a tile, what is given to everybody alike is said once, under them. */
function team(t, o = {}) {
  const on = t.map((u, i) => (o.each ? o.each(u, i) : {})), says = on.map((x) => (x.say || []).join('|')), all = !o.big && says[0] && says.every((s) => s === says[0]) ? on[0] : null;
  const row = line(t.map((u, i) => unit(u, { small: !o.big, link: o.big, ...on[i], ...(all ? { say: [] } : {}) })), o.big, o.cls);
  return all ? h('span', { class: 'gw-sc-shop' }, row, h('span', { class: 'gw-sc-all' }, all.say.map((s) => badge(s, all.bad ? 'is-bad' : 'is-rig')))) : row;
}
const portrait = (t, cls) => (face(t.id) ? img(face(t.id), 'gw-sc-face ' + (cls || ''), t.name) : h('span', { class: 'gw-sc-face gw-noimg' }, '?'));
const itemIcon = (it, cls) => img(goodIconSrc(it.id), 'gw-sc-item ' + (cls || ''), it.name);
const hearts = (n, of = E.HEARTS) => h('span', { class: 'gw-sc-hearts', 'data-pic': 'hearts', role: 'img', 'aria-label': `${n} of ${of} hearts` }, Array.from({ length: of }, (_, i) => h('i', { class: i < n ? '' : 'is-lost' }, '♥')));
const monTile = (x) => K.tile({ href: at('monsters', x.id), id: x.id, cls: 'mon', art: img(src(x.r)), name: x.name, meta: coinsOf(x.price), text: chips(x.types) });
const trainerTile = (t) => K.tile({ href: at('trainers', t.id), id: t.id, cls: 'row', art: portrait(t), name: t.name, meta: coinsOf(t.price), text: t.text });
const itemTile = (t) => K.tile({ href: at('items', t.id), id: t.id, cls: 'row', art: itemIcon(t), name: t.name, meta: coinsOf(t.price), text: t.text });

/** Which prices a set's shop deals. */
const oddsBars = (set) => P.bars(OF_TIER.map((l, i) => ({ name: coinsOf(i + 2), n: E.TIER_ODDS[set - 1][i], color: PRICE_COL[i], href: `${at('monsters')}?price=${i + 2}` })).filter((r) => r.n), (n) => n + '%');
const oddsStrip = (set) => h('span', { class: 'gw-sc-strip', 'data-pic': 'odds', role: 'img', 'aria-label': 'The prices its shop deals' }, E.TIER_ODDS[set - 1].map((n, i) => (n ? h('i', { style: `flex:${n};background:${PRICE_COL[i]}` }, n >= 12 ? n + '%' : '') : null)));

/** A shop as the game deals it. o: { seed, trainers } */
function shopOf(seed, trainers = []) { const S = E.create(seed); S.trainers = trainers.slice(); S.coins = 99; E.act(S, { t: 'reroll' }); return S; }
const shopTrainer = (o, link) => { const t = E.trainer(o.id); return h(link ? 'a' : 'span', { class: 'gw-sc-u is-good', href: link ? at('trainers', t.id) : null, title: t.name }, h('span', { class: 'gw-sc-price' }, o.price), portrait(t), h('span', { class: 'gw-sc-nm' }, t.name)); };
const shopItem = (o, link) => { const t = E.item(o.it); return h(link ? 'a' : 'span', { class: 'gw-sc-u is-good', href: link ? at('items', t.id) : null, title: t.name }, h('span', { class: 'gw-sc-price' }, o.price), itemIcon(t), h('span', { class: 'gw-sc-nm' }, t.name)); };
const shop = (S, big) => h('span', { class: 'gw-sc-shop', 'data-pic': 'shop' }, line(S.offers.map((o) => unit({ r: o.r, lv: 1 }, { price: o.price, small: !big, link: big })), big), big ? line([...S.hire.map((o) => shopTrainer(o, true)), ...S.items.map((o) => shopItem(o, true))], big) : null);

/** What a trainer does, on a line: drawn by the engine's own sums. */
function trainerScene(t, big) {
  const c = trainerCase(t);
  if (!c) return ECONOMY[t.id](big);
  if (HEXES.includes(t.id) && !big) return team(FOES, { each: (u, i) => { const say = E.rigSay(E.lineRigs(FOES, [], [], c.team, c.tr, c.nums)[i], u); return { say, bad: say.length > 0 }; } });
  const up = E.lineBonus(c.team, c.tr, c.nums), rigs = E.lineRigs(c.team, c.tr, c.nums);
  return team(c.team, { big, each: (u, i) => ({ n: up[i], say: E.rigSay(rigs[i], u) }) });
}
// The trainers who pay, or change the shop: a picture of that instead.
const ECONOMY = {
  giovanni: (big) => h('span', { class: 'gw-sc-shop' }, team(FOES, { big, each: (u, i) => (i < 4 ? { off: true, tag: 'KO' } : {}) }), P.coins(0, 4)),
  steven: () => P.coins(15, 3),
  oak: (big) => shop(shopOf('wiki', ['oak']), big),
  may: (big) => line(shopOf('wiki', ['may']).items.map((o) => shopItem(o, big)), big),
  bill: (big) => h('span', { class: 'gw-sc-shop' }, line([unit(U1('charizard', 2), { small: !big, link: big, tag: 'sold', off: true })], big), P.coins(0, MON.get('charizard').price * 2)),
  daycare: (big) => line([unit(U1('growlithe', 1), { small: !big, link: big }), h('span', { class: 'gw-sc-arrow' }, '→'), unit(U1('growlithe', 2), { small: !big, link: big, tag: 'trained free' })], big),
  silver: (big) => team([U1('squirtle', 2), U1('eevee'), U1('gyarados')], { big, each: (u, i) => (i === 2 ? { tag: 'joins you', n: 0, say: [] } : {}) }),
  wallace: (big) => line([unit(U1('blastoise', 2), { small: !big, link: big }), h('span', { class: 'gw-sc-arrow' }, '→'), unit(U1('blastoise', 2, 0), { small: !big, link: big, tag: 'handed ' + E.item(0).name })], big),
  n: (big) => h('span', { class: 'gw-sc-rules', 'data-pic': 'rules' }, E.BOSS_RULES.slice(0, big ? 12 : 4).map((b) => h('s', null, b.name))),
};
function bossScene(b, big) {
  const { mine, foe, R, onMine } = bossCase(b);
  return onMine ? team(mine, { big, each: (u, i) => { const say = E.rigSay({ tune: R.a[i] }, u); return { say, bad: say.length > 0 }; } }) : team(foe, { big, cls: 'is-foe', each: (u, i) => ({ n: R.lv[i], say: E.rigSay({ tune: R.b[i] }, u) }) });
}
const arenaPic = (x, cls) => img(arenaSvg(x.a), 'gw-sc-map ' + (cls || ''), 'A map of ' + x.name);
const HOUSE = 'wiki', houseOf = (level, k = 0) => ({ team: E.houseTeam(HOUSE, level, k), tr: E.houseTrainers(HOUSE, level, k), nums: E.houseNums(HOUSE, level, k) });

// ---------- a move, as a monster has it
const REACH = { one: 'One target', two: 'Two tiles', line: 'A line', cone: 'A cone', arc: 'An arc', dash: 'A dash', burst: 'All around it', aura: 'All around it', self: 'Itself', map: 'The whole map', dia: 'A diamond', leap: 'A leap', swap: 'A swap', paint: 'Paints the ground', trap: 'A trap' };
const AWAY = new Set(['one', 'two', 'dia', 'leap', 'swap', 'paint', 'trap']);   // (the rest start at the monster itself)
const noteOf = (s) => cap1(String(s || '').replace(/custom \([^)]*\):\s*/g, '').trim());
const nameOfAbility = (id) => { const d = K.W.DB.abilities[id]; return d ? d.name : D.abilities._names[id] || id; };
const abilityLink = (id) => (K.W.DB.abilities[id] ? K.link('#/abilities/' + id, nameOfAbility(id)) : nameOfAbility(id));
const moveRow = (id, has) => {
  const m = D.moves[id], s = D.shapes[id] || {}, r = s.r || [1, 1];
  return [K.W.DB.moves[id] ? K.link('#/moves/' + id, m.name) : m.name, K.W.typeChip(m.type), m.power || '—', h('span', null, REACH[s.s] || 'One target', h('small', null, !AWAY.has(s.s) ? '' : r[0] === r[1] ? ` ${r[0]} away` : ` ${r[0]} to ${r[1]} away`)), ...(has ? [has] : []), noteOf(s.note)];
};

// ---------- the rules of a run
const INCOME = () => P.bars([{ name: 'Any fight', n: E.ROUND_COINS }, { name: 'A win', n: E.ROUND_COINS + E.WIN_COINS }, { name: 'A boss beaten', n: E.ROUND_COINS + E.WIN_COINS + E.BOSS_COINS }, { name: '... with a full bounty', n: E.ROUND_COINS + E.WIN_COINS + E.BOSS_COINS + E.BOUNTY_MAX }].map((r) => ({ ...r, color: '#b48f34' })), (n) => '+' + n);
const levelDots = (now) => h('span', { class: 'gw-sc-dots', 'data-pic': 'levels' }, Array.from({ length: E.LEVELS }, (_, i) => h('i', { class: (E.isBoss(i + 1) ? 'is-boss' : '') + (now && E.setOf(i + 1) !== now ? ' is-dim' : '') }, i + 1)));
const GROW = 'squirtle', growing = (big) => line(STARS.map((lv) => unit(U1(GROW, lv), { small: !big, link: big, tag: 'level ' + E.figurine(U1(GROW, lv)).level })), big);
const RULES = [
  { id: 'run', name: 'A run', text: `${E.LEVELS} levels, in ${E.SETS} sets of ${E.PER_SET}. The third level of each set is a boss. Win all ${E.LEVELS} to clear the run.`, art: () => levelDots(),
    facts: () => [['Levels', E.LEVELS], ['Sets', E.SETS], ['Bosses', E.SETS], ['Hearts', E.HEARTS], ['You begin with', coinsOf(E.START_COINS)]],
    body: () => [K.sect('A level, step by step', null, P.lines(['Buy monsters, trainers and items in the shop.', 'Line your monsters up. The first in line goes out first.', `Pick 1 of ${E.CHOICES} teams to fight.`, 'Watch the fight. The computer plays both teams.', 'Win and go on. Lose and you give up a heart and fight the level again.'])), K.sect('The sets', null, K.grid('scenes', SETS.map(setTile)))] },
  { id: 'line', name: 'Your line', text: `A team has ${E.capFor(1)} places in the first set, and one more each set, up to ${E.SLOTS}. Six fight at a time.`, art: (big) => team(['charmander', 'squirtle', 'pidgey', 'eevee', 'geodude', 'gastly', 'machop', 'magnemite'].map((k) => U1(k)), { big, each: (u, i) => (big ? { tag: i === 0 ? 'first out' : i >= 6 ? 'reserve' : null } : { off: i >= 6 }) }),
    facts: () => [['Places in set 1', E.capFor(1)], ['Places in set ' + E.SETS, E.SLOTS], ['On the board at once', 6], ['The rest', 'Wait in reserve, and come in as others fall']],
    body: () => [K.sect('Places by set', null, P.bars(SETS.map((s) => ({ name: 'Set ' + s, n: E.capFor(bossLevel(s)), href: at('sets', String(s)) })))), K.sect('Who cares about the order', null, K.grid('words', ['brock', 'falkner', 'jasmine', 'koga', 'lorelei', 'daycare', 'wallace'].map((id) => trainerTile(E.trainer(id)))))] },
  { id: 'shop', name: 'The shop', text: `Before each fight: ${E.OFFERS} monsters, ${E.TRAINER_OFFERS} trainers and ${E.ITEM_OFFERS} items.`, art: (big) => shop(shopOf('wiki'), big),
    facts: () => [['Monsters', E.OFFERS], ['Trainers', E.TRAINER_OFFERS], ['Items', E.ITEM_OFFERS], ['A reroll', `${coinsOf(E.REROLL)}, every time`], ['Keep one', 'One monster can be kept: it stays through rerolls and into the next shop']],
    body: () => [K.sect('What its monsters cost, by set', 'Dearer monsters turn up as the run goes on.', oddsTable()), K.sect('More shops', null, P.figs(...['duel', 'marsh', 'comet'].map((s) => P.fig(shop(shopOf(s), true)))))] },
  { id: 'stars', name: 'Stars and training', text: `A monster has 1 to ${E.MAX_LV} stars. Buy another of its kind to merge them, or pay to train it.`, art: growing,
    facts: () => [...STARS.map((lv) => [star(lv), 'Fights at level ' + E.figurine(U1(GROW, lv)).level]), ['Merging', 'The shop price of the second one'], ['Training', 'Its price, times the stars it has']],
    body: () => [K.sect('What a star costs', 'Merging is cheaper from ★★ on, but the monster has to turn up.', K.table(['Monster', 'Merge, any star', 'Train to ★★', 'Train to ★★★'], [2, 3, 4, 5, 6].map((p) => { const x = OF_TIER[p - 2][0]; return [h('span', { class: 'gw-sc-in' }, img(src(x.r)), K.link(at('monsters', x.id), x.name)), coinsOf(p), coinsOf(E.trainCost({ r: x.r, lv: 1 })), coinsOf(E.trainCost({ r: x.r, lv: 2 }))]; })))] },
  { id: 'selling', name: 'Selling', text: 'A sold monster gives back half the coins spent on it. A trainer let go gives back half their price.', art: (big) => h('span', { class: 'gw-sc-shop' }, line([unit(U1('charizard', 2), { small: !big, link: big, tag: 'sold', off: true })], big), P.coins(MON.get('charizard').price)),
    facts: () => [['A monster', 'Half of everything spent on it: buying, merging, training and its item'], ['A trainer', 'Half their price'], ['An item', 'Goes with the monster that holds it']],
    body: () => [K.sect('Who changes this', null, K.grid('words', ['bill', 'agatha'].map((id) => trainerTile(E.trainer(id)))))] },
  { id: 'opponents', name: 'Picking a fight', text: `Each level offers ${E.CHOICES} teams: ones other players fielded at that level, or house teams. The harder it looks, the more it pays.`, art: (big) => h('span', { class: 'gw-sc-shop' }, (big ? [0, 1, 2] : [0, 1]).map((k) => { const t = houseOf(7, k); return team(t.team, { big: false }); })),
    facts: () => [['Teams to pick from', E.CHOICES], ['Practice bouts against each', E.PRACTICE], ['Bounty', `1 coin for each practice bout you lost, up to ${E.BOUNTY_MAX}`]],
    body: () => [K.sect('The bounty', `Your team tries each one ${E.PRACTICE} times before you pick, and you see how many it won.`, K.table(['Practice bouts won', 'Beating it pays'], E.BOUNTY.map((n, w) => [h('span', { class: 'gw-sc-bouts' }, Array.from({ length: E.PRACTICE }, (_, i) => h('i', { class: i < w ? 'is-won' : '' }))), n ? '+' + coinsOf(n) : 'nothing more']).reverse())),
      K.sect('Three house teams', 'What a player might pick from at the boss of set 5.', P.figs(...[0, 1, 2].map((k) => houseFig(15, k))))] },
  { id: 'fight', name: 'The fight', text: 'A Poketactica battle on a small board, watched from start to end: the computer plays both teams.', art: () => arenaPic(ARENAS[0]),
    facts: () => [['The board', '8 by 8 tiles'], ['On it at once', '6 of each team'], ['It ends', 'When a team has nobody left, or after 30 rounds: then the team with more HP left wins'], ['The arena', 'Changes with every fight']],
    body: () => [K.sect('The arenas', null, K.grid('scenes', ARENAS.map(arenaTile)))] },
  { id: 'bosses', name: 'Bosses', text: 'The third level of a set. Whoever you pick fights levels higher there, and by a rule of the boss’s.', art: (big) => bossScene(E.BOSS_RULES[1], big),
    facts: () => [['Rules', `${E.BOSS_RULES.length}, and a run meets ${E.SETS} of them, none twice`], ['You know it', 'From the first shop of the set'], ['Beating one', `+${coinsOf(E.BOSS_COINS)}`]],
    body: () => [K.sect('Levels higher', null, P.bars(SETS.map((s) => ({ name: 'Set ' + s, n: E.bossBonus(bossLevel(s)), href: at('sets', String(s)), color: '#fe5f55' })), (n) => '+' + n)), K.sect('The rules', null, K.grid('scenes', E.BOSS_RULES.map(bossTile)))] },
  { id: 'hearts', name: 'Hearts', text: `A lost fight costs one of your ${E.HEARTS} hearts, and the level is fought again. Lose them all and the run is over.`, art: () => hearts(E.HEARTS - 1),
    facts: () => [['Hearts', E.HEARTS], ['A lost fight', '−1'], ['Still paid', `${coinsOf(E.ROUND_COINS)} for the fight`]],
    body: () => [K.sect('Getting one back', null, K.grid('words', [trainerTile(E.trainer('joy'))])), K.sect('Making something of a loss', null, K.grid('words', [trainerTile(E.trainer('whitney'))]))] },
  { id: 'coins', name: 'Coins', text: `Every fight pays ${E.ROUND_COINS}, a win ${E.WIN_COINS} more, a boss ${E.BOSS_COINS} more on top.`, art: () => P.coins(E.ROUND_COINS, E.WIN_COINS),
    facts: () => [['You begin with', coinsOf(E.START_COINS)], ['Any fight', '+' + E.ROUND_COINS], ['Winning it', '+' + E.WIN_COINS], ['A boss beaten', '+' + E.BOSS_COINS], ['The bounty', 'Up to +' + E.BOUNTY_MAX]],
    body: () => [K.sect('What a fight pays', null, INCOME()), K.sect('Trainers who pay', null, K.grid('words', ['giovanni', 'steven', 'oak', 'valerie'].map((id) => trainerTile(E.trainer(id)))))] },
  { id: 'trainers', name: 'Holding trainers', text: `A trainer is a rule that holds for the rest of the run. You can have ${E.MAX_TRAINERS}.`, art: () => h('span', { class: 'gw-sc-line faces', 'data-pic': 'trainers' }, ['brock', 'misty', 'blue', 'joy', 'cynthia'].slice(0, E.MAX_TRAINERS).map((id) => portrait(E.trainer(id)))),
    facts: () => [['You can have', E.MAX_TRAINERS], ['There are', E.TRAINERS.length], ['For a type', E.TRAINERS.filter((t) => t.of).length], ['In a shop', E.TRAINER_OFFERS], ['No room?', 'Let one go, for half their price']],
    body: () => [K.sect('All of them', null, K.grid('words', E.TRAINERS.map(trainerTile)))] },
  { id: 'items', name: 'Holding items', text: 'A monster can hold one item. It is bought straight onto the monster, and a new one replaces the old.', art: (big) => team([U1('charmander', 1, 3), U1('squirtle', 2, 0), U1('gastly', 1, 4)], { big }),
    facts: () => [['Each monster holds', 'One'], ['There are', E.ITEMS.length], ['In a shop', E.ITEM_OFFERS], ['Merged or trained', 'It keeps its item'], ['A new item', 'The old one is thrown away']],
    body: () => [K.sect('All of them', null, K.grid('words', E.ITEMS.map(itemTile)))] },
  { id: 'rewards', name: 'What a run earns', text: `The site’s stars: ${E.STARS.PER_LEVEL} for each level cleared, and ${E.STARS.WIN} more for all ${E.LEVELS}.`, art: () => P.stars(E.STARS.PER_LEVEL),
    facts: () => [['Each level cleared', plural(E.STARS.PER_LEVEL, 'star')], ['All ' + E.LEVELS, `${E.STARS.WIN} more`], ['A whole run', `${E.LEVELS * E.STARS.PER_LEVEL + E.STARS.WIN} stars`], ['If you lose', 'You are still paid for the levels you cleared']],
    body: () => [K.sect('After each set', null, P.bars(SETS.map((s) => ({ name: s < E.SETS ? plural(s, 'set') : 'All ' + E.SETS, n: bossLevel(s) * E.STARS.PER_LEVEL + (s === E.SETS ? E.STARS.WIN : 0), color: '#f3b958' }))))] },
];
const oddsTable = () => h('div', { class: 'gw-sc-odds' }, SETS.map((s) => h('a', { class: 'gw-sc-oddrow', href: at('sets', String(s)) }, h('span', null, 'Set ' + s), oddsStrip(s))), h('div', { class: 'gw-sc-key' }, PRICE_COL.map((c, i) => h('span', null, h('i', { style: 'background:' + c }), coinsOf(i + 2)))));
function houseFig(level, k) {
  const t = houseOf(level, k);
  return P.fig(h('div', { class: 'gw-sc-shop' }, team(t.team, { big: true }), t.tr.length ? h('div', { class: 'gw-sc-line faces' }, t.tr.map((id) => h('a', { href: at('trainers', id), title: E.trainer(id).name }, portrait(E.trainer(id))))) : null), t.tr.length ? 'With ' + t.tr.map((id) => E.trainer(id).name).join(' and ') : null);
}

// ---------- the sections
const SET_ITEMS = SETS.map((s) => ({ id: String(s), name: 'Set ' + s, s, text: `Levels ${bossLevel(s) - 2} to ${bossLevel(s)}, with ${E.capFor(bossLevel(s))} places. Its boss fights ${plural(E.bossBonus(bossLevel(s)), 'level')} higher.` }));
const setTile = (s) => sectTile('sets')(SET_ITEMS[(s.s || s) - 1]), arenaTile = (x) => sectTile('arenas')(x), bossTile = (x) => sectTile('bosses')(x);
const sectTile = (s) => (x) => K.tile({ href: at(s, x.id), id: x.id, cls: 'scn', art: S[s].art(x, false), name: x.name, text: x.text });
const trainersFor = (x) => E.TRAINERS.filter((t) => (t.of && t.of.some((y) => x.types.includes(y))) || (t.id === 'karen' && x.price === 2));

const S = {
  rules: { label: 'Rules', kind: 'Rule', short: 'How a run goes, a rule at a time.', sub: 'How a run goes, a rule at a time.', grid: 'scenes', items: RULES, icon: () => RULE_ICON,
    cover: () => levelDots(), art: (x, big) => x.art(big), facts: (x) => x.facts(), body: (x) => x.body() },
  monsters: { label: 'Monsters', kind: 'Monster', short: 'Every monster the shop can sell, with its numbers, ability and moves at each star.', sub: 'Every monster the shop can sell. The price also says how strong it is, and how soon it turns up.', grid: 'mons', items: MONS, icon: (x) => src(x.r),
    cover: () => ['charizard', 'gengar', 'blastoise'].map((k) => img(src(MON.get(k).r))), tile: monTile, words: (x) => `${x.types.join(' ')} ${coinsOf(x.price)}`,
    filters: [{ id: 'type', label: 'Type', options: TYPES.map((t) => [t, t]), test: (x, v) => x.types.includes(v) }, { id: 'price', label: 'Price', options: [2, 3, 4, 5, 6].map((p) => [String(p), coinsOf(p)]), test: (x, v) => x.price === Number(v) }],
    sorts: [{ id: 'dex', label: 'Pokédex order' }, { id: 'price', label: 'By price', cmp: (a, b) => a.price - b.price || dexKey(a.m) - dexKey(b.m) }, { id: 'name', label: 'By name', cmp: (a, b) => a.name.localeCompare(b.name) }, ...[['hp', 'Most HP'], ['atk', 'Most Attack'], ['def', 'Most Defence'], ['spa', 'Most Sp. Atk'], ['spd', 'Most Sp. Def'], ['spe', 'Fastest']].map(([k, label]) => ({ id: k, label, cmp: (a, b) => D.species[b.id].baseStats[k] - D.species[a.id].baseStats[k] || a.r - b.r }))],
    after: () => [K.sect('By price', null, P.bars(OF_TIER.map((l, i) => ({ name: coinsOf(i + 2), n: l.length, color: PRICE_COL[i], href: `${at('monsters')}?price=${i + 2}` })))), K.sect('By type', 'A monster with two types counts in both.', P.bars(TYPES.map((t) => ({ name: t, n: MONS.filter((x) => x.types.includes(t)).length, color: TYPE_COL[t], href: `${at('monsters')}?type=${t}` }))))],
    art: (x) => img(src(x.r), 'gw-bigspr', x.name), chips: (x) => [K.chip(coinsOf(x.price)), ...x.types.map(K.W.typeChip)], lead: (x) => `Costs ${coinsOf(x.price)}. ${firstSet(x)}`,
    facts: (x) => { const s = E.statsOf({ r: x.r, lv: 1 }), top = SETS.reduce((a, b) => (oddsOf(x, b) > oddsOf(x, a) ? b : a)); return [['Price', coinsOf(x.price)], ['Walks', plural(s.move, 'tile')], ['Climbs', Number.isFinite(s.jump) ? plural(s.jump, 'level') : 'Any height'], ['Likeliest in', K.link(at('sets', String(top)), `Set ${top}`)], ['A shop there has it', pct(shopHas(x, top)) + ' of the time'], ['Pokédex', K.link('#/pokemon/' + x.id, 'Its page')]]; },
    body: monsterBody, more: (x) => ({ title: `More ${x.types[0]} monsters for ${coinsOf(x.price)}`, items: near(MONS.filter((y) => y.tier === x.tier && y.types.includes(x.types[0])), x) }) },
  trainers: { label: 'Trainers', kind: 'Trainer', short: `${E.TRAINERS.length} rules to build a team on.`, sub: `A trainer is a rule that holds for the rest of the run. You can have ${E.MAX_TRAINERS}.`, grid: 'words', items: E.TRAINERS, icon: (t) => face(t.id),
    cover: () => ['misty', 'cynthia', 'blue'].map((id) => portrait(E.trainer(id), 'mid')), tile: trainerTile,
    groups: [{ title: 'For a type', test: (t) => !!t.of }, { title: 'For any team', test: (t) => !t.of && !!trainerCase(t) }, { title: 'For the shop and the run', test: (t) => !t.of && !trainerCase(t) }],
    filters: [{ id: 'type', label: 'Type', options: TYPES.map((t) => [t, t]), test: (t, v) => !!t.of && t.of.includes(v) }], sorts: [{ id: 'usual', label: 'By what they do' }, { id: 'price', label: 'By price', cmp: (a, b) => a.price - b.price || a.name.localeCompare(b.name) }, { id: 'name', label: 'By name', cmp: (a, b) => a.name.localeCompare(b.name) }],
    art: (t) => portrait(t, 'big'), chips: (t) => [K.chip('Trainer'), ...(t.of || []).map(K.W.typeChip)], drawn: (t) => !!face(t.id),
    facts: (t) => [['Price', coinsOf(t.price)], ['Let go for', coinsOf(Math.floor(t.price / 2))], ['Monsters it is about', t.of ? K.link(`${at('monsters')}?type=${t.of[0]}`, String(MONS.filter((x) => t.of.some((y) => x.types.includes(y))).length)) : null], ['In a shop', `About 1 in ${Math.round(E.TRAINERS.length / E.TRAINER_OFFERS)}, until you have them`], ['House teams', t.of ? 'Can have them, from set 3' : 'Never have them']],
    body: trainerBody, more: (t) => ({ title: 'More trainers', items: near(E.TRAINERS.filter((y) => !y.of === !t.of), t) }) },
  items: { label: 'Items', kind: 'Item', short: 'What a monster can hold in a fight.', sub: 'A monster can hold one item. It is bought straight onto the monster, and a new one replaces the old.', grid: 'words', items: E.ITEMS, icon: (t) => goodIconSrc(t.id),
    cover: () => ['leftovers', 'choiceband', 'lifeorb'].map((id) => itemIcon(E.ITEMS.find((t) => t.id === id))), tile: itemTile, sorts: [{ id: 'usual', label: 'The usual order' }, { id: 'price', label: 'By price', cmp: (a, b) => a.price - b.price || a.name.localeCompare(b.name) }, { id: 'name', label: 'By name', cmp: (a, b) => a.name.localeCompare(b.name) }],
    art: (t) => itemIcon(t, 'big'), drawn: (t) => !!goodIconSrc(t.id),
    facts: (t) => [['Price', coinsOf(t.price)], ['In a shop', `About 1 in ${Math.round(E.ITEMS.length / E.ITEM_OFFERS)}`], ['With May', coinsOf(t.price - 1)], ['House teams', 'Hold items from set 4']],
    body: (t) => [K.sect('Held', null, team([U1('charmander', 1, t.i), U1('squirtle', 2, t.i), U1('pikachu', 3, t.i)], { big: true })),
      K.sect(`Monsters with a lot of ${ITEM_ON[t.id][1]}`, 'The top two at each price.', K.grid('mons', best(ITEM_ON[t.id][0]).map(monTile))), K.sect('Trainers for items', null, K.grid('words', ['brendan', 'may', 'wallace', ...(t.id === 'leftovers' ? ['joy'] : [])].map((id) => trainerTile(E.trainer(id)))))],
    more: (t) => ({ title: 'More items', items: near(E.ITEMS, t) }) },
  bosses: { label: 'Bosses', kind: 'Boss rule', short: 'The rule each set’s boss fights by.', sub: `A run meets ${E.SETS} of these ${E.BOSS_RULES.length}, none twice. You know a boss’s rule from the first shop of its set.`, grid: 'scenes', items: E.BOSS_RULES, icon: () => BOSS_ICON,
    cover: () => { const few = PLAIN.slice(0, 3), R = E.bossRigs('heavyair', few, FOES); return team(few, { each: (u, i) => ({ say: E.rigSay({ tune: R.a[i] }, u), bad: true }) }); }, art: bossScene, groups: [{ title: 'On your team', test: (b) => bossCase(b).onMine }, { title: 'On the boss’s team', test: (b) => !bossCase(b).onMine }], chips: () => [K.chip('Boss rule')],
    facts: (b) => [['It is on', bossCase(b).onMine ? 'Your team' : 'The boss’s team'], ['A run meets it', `${E.SETS} times in ${E.BOSS_RULES.length}`], ['Beating it pays', coinsOf(E.ROUND_COINS + E.WIN_COINS + E.BOSS_COINS)]],
    body: () => [K.sect('Every boss also fights levels higher', null, P.bars(SETS.map((s) => ({ name: 'Set ' + s, n: E.bossBonus(bossLevel(s)), href: at('sets', String(s)), color: '#fe5f55' })), (n) => '+' + n)), K.sect('Trainers for bosses', null, K.grid('words', ['leon', 'n', 'surge', 'joy', 'daycare', 'silver', 'wallace'].map((id) => trainerTile(E.trainer(id)))))],
    more: (b) => ({ title: 'More boss rules', items: near(E.BOSS_RULES.filter((y) => bossCase(y).onMine === bossCase(b).onMine), b) }) },
  arenas: { label: 'Arenas', kind: 'Arena', short: 'The boards the fights are on.', sub: 'The boards the fights are on. Each fight moves on to the next one, and after the last it starts over.', grid: 'scenes', items: ARENAS, icon: (x) => arenaSvg(x.a),
    art: (x) => arenaPic(x), facts: (x) => { const c = cellsOf(x.a); return [['Size', `${x.a.rows[0].length} by ${x.a.rows.length} tiles`], ['Raised tiles', c.filter((t) => t.high).length], ['Highest', plural(Math.max(...c.map((t) => t.high)), 'level')], ['Water', c.filter((t) => t.g === 'w').length || null], ['Your fights here', Array.from({ length: 4 }, (_, i) => x.i + 1 + i * ARENAS.length).join(', ') + ' …']]; },
    body: arenaBody, more: (x) => ({ title: 'The other arenas', items: ARENAS.filter((y) => y !== x) }) },
  sets: { label: 'Sets', kind: 'Set', short: 'What each part of a run sells, and who is waiting.', sub: `A run is ${E.SETS} sets of ${E.PER_SET} levels. Each set has one more place in your line, dearer monsters in the shop and a stronger boss.`, grid: 'scenes', items: SET_ITEMS, icon: (x) => numSvg(x.s),
    cover: () => oddsStrip(5), art: (x, big) => (big ? h('span', { class: 'gw-sc-shop' }, levelDots(x.s), oddsStrip(x.s)) : h('span', { class: 'gw-sc-shop' }, team(houseOf(bossLevel(x.s)).team), oddsStrip(x.s))),
    facts: (x) => { const l = bossLevel(x.s); return [['Levels', `${l - 2}, ${l - 1} and the boss, ${l}`], ['Places', E.capFor(l)], ['The boss fights', plural(E.bossBonus(l), 'level') + ' higher'], ['House trainers', E.houseTrainers(HOUSE, l, 0).length || 'None'], ['House items', E.houseTeam(HOUSE, l, 0).filter((u) => u.it != null).length || 'None']]; },
    body: (x) => { const s = x.s, on = OF_TIER.filter((_, i) => E.TIER_ODDS[s - 1][i]); return [K.sect('What its monsters cost', null, oddsBars(s)), K.sect('House teams its boss can be', 'Drawn as the game makes them, when no player’s team is on hand.', P.figs(...[0, 1, 2].map((k) => houseFig(bossLevel(s), k)))), K.sect(`Its dearest monsters cost ${coinsOf(on.length + 1)}`, null, K.grid('mons', on.at(-1).slice(0, 12).map(monTile)))]; },
    more: () => null },
};
/** The things nearest to x in its list: what comes after it, then before it. */
function near(list, x, n = 8) { const i = list.indexOf(x), rest = [...list.slice(i + 1), ...list.slice(0, Math.max(0, i))]; return rest.slice(0, n); }
function firstSet(x) { const s = SETS.find((k) => E.TIER_ODDS[k - 1][x.tier - 1] > 0); return s === 1 ? 'The shop can have it from the start.' : `The shop can have it from set ${s}.`; }

function monsterBody(x) {
  const u = STARS.map((lv) => ({ r: x.r, lv })), st = u.map((y) => E.statsOf(y)), figs = u.map((y) => E.figurine(y)), top = Math.max(...st.flatMap((s) => [s.maxHP, s.atk, s.def, s.spa, s.spd, s.spe]));
  const had = new Map(); figs.forEach((f, i) => f.equipped.forEach((id) => had.set(id, [...(had.get(id) || []), i + 1])));
  const abil = new Map(); figs.forEach((f, i) => { if (f.ability) abil.set(f.ability, [...(abil.get(f.ability) || []), i + 1]); });
  const STAT = [['maxHP', 'HP'], ['atk', 'Attack'], ['def', 'Defence'], ['spa', 'Sp. Atk'], ['spd', 'Sp. Def'], ['spe', 'Speed']], when = (l) => h('span', { class: 'gw-sc-when' }, l.map((n) => badge(star(n))));
  const suits = trainersFor(x);
  return [
    K.sect('At each star', null, h('div', { class: 'gw-sc-stats' }, h('div', { class: 'gw-sc-lv' }, u.map((y, i) => unit(y, { small: true, tag: 'level ' + figs[i].level }))),
      h('div', { class: 'gw-sc-bars', 'data-pic': 'stats' }, STAT.map(([k, label]) => h('div', { class: 'gw-sc-stat' }, h('span', null, label), h('div', null, st.map((s, i) => h('i', { class: 's' + (i + 1), style: `width:${(s[k] / top * 100).toFixed(1)}%` }))), h('span', { class: 'gw-sc-n' }, st.map((s) => s[k]).join(' · '))))))),
    abil.size ? K.sect(abil.size > 1 ? 'Abilities' : 'Ability', null, h('div', { class: 'gw-sc-abil' }, [...abil].map(([id, l]) => h('p', null, h('b', null, abilityLink(id)), abil.size > 1 ? when(l) : null, D.abilityShapes[id] && D.abilityShapes[id].note ? h('span', null, noteOf(D.abilityShapes[id].note)) : null)))) : null,
    K.sect('Moves', 'The four it takes into a fight depend on its level, so a trainer who raises that can change them.', K.table(['Move', 'Type', 'Power', 'Reach', 'At', 'What it does'], [...had].map(([id, l]) => moveRow(id, when(l))), 'gw-sc-moves')),
    K.sect('How often the shop has it', 'The chance that it is among the monsters of one shop.', P.bars(SETS.map((s) => ({ name: 'Set ' + s, n: shopHas(x, s), href: at('sets', String(s)), color: PRICE_COL[x.tier - 1] })), (n) => (n ? pct(n) : 'never'))),
    suits.length ? K.sect('Trainers for it', null, K.grid('words', suits.map(trainerTile))) : null,
  ];
}
function trainerBody(t) {
  const c = trainerCase(t), n = N_SAYS[t.id], out = [];
  if (c) out.push(K.sect('On a team', [n ? `With ${n}.` : '', t.id === 'blue' ? 'Hired right after Misty, he doubles what she does.' : ''].filter(Boolean).join(' ') || null, trainerScene(t, true)));
  else out.push(K.sect('What that looks like', { giovanni: 'Four enemies knocked out.', steven: '15 coins held.', bill: `Bought for ${MON.get('charizard').price} and merged once: all ${MON.get('charizard').price * 2} coins come back.` }[t.id] || null, trainerScene(t, true)));
  if (HEXES.includes(t.id)) { const rigs = E.lineRigs(FOES, [], [], c.team, c.tr, c.nums); out.push(K.sect('On the team you fight', null, team(FOES, { big: true, cls: 'is-foe', each: (u, i) => { const say = E.rigSay(rigs[i], u); return { say, bad: say.length > 0 }; } }))); }
  if (t.now && t.id !== 'leon') { const ns = { surge: [0, 2, 4, 6, 7], erika: [0, 2, 5, 10], sabrina: [0, 1, 3, 5, 9], agatha: [0, 5, 10, 15], whitney: [0, 1, 2], cynthia: [0, 5, 10, 20] }[t.id]; out.push(K.sect('As it counts up', null, P.bars(ns.map((k) => ({ name: COUNTS[t.id](k), n: Number((t.now(k).match(/\d+/) || [0])[0]) })), (k) => '+' + k + (t.id === 'surge' ? '%' : k === 1 ? ' level' : ' levels')))); }
  if (t.id === 'n') out.push(K.sect('The rules he does away with', null, K.grid('scenes', E.BOSS_RULES.map(bossTile))));
  if (t.of) { const own = MONS.filter((x) => t.of.some((y) => x.types.includes(y))); out.push(K.sect(`${t.of.join(' and ')} monsters`, 'Two at each price.', K.grid('mons', [1, 2, 3, 4, 5].flatMap((k) => own.filter((x) => x.tier === k).slice(0, 2)).map(monTile)), h('p', null, K.link(`${at('monsters')}?type=${t.of[0]}`, t.of.length > 1 ? `Every ${t.of[0]} monster` : `All ${own.length}`), ...t.of.slice(1).flatMap((y) => [' · ', K.link(`${at('monsters')}?type=${y}`, `Every ${y} monster`)])))); }
  return out;
}
const COUNTS = { surge: (n) => plural(n, 'boss', 'bosses'), erika: (n) => coinsOf(n * 2), sabrina: (n) => n + ' empty', agatha: (n) => n + ' sold', whitney: (n) => n + ' lost', cynthia: (n) => plural(n, 'win') };
function arenaBody(x) {
  const c = cellsOf(x.a), grounds = [...new Set(c.map((t) => t.g))], swatch = (col, say, extra) => h('span', { class: 'gw-sc-sw' }, h('i', { style: 'background:' + col }, extra || ''), say);
  return [K.sect('Reading the map', null, h('div', { class: 'gw-sc-legend' }, swatch('#2f7fe0', 'Your base'), swatch('#e04b4b', 'Their base'), grounds.map((g) => swatch(GROUND[g][0], GROUND[g][1])), c.some((t) => t.high) ? swatch('#d7dde0', 'A raised tile, and how high', '1') : null, c.some((t) => t.geo === 'b') ? swatch('#3d7fe0', 'A blue panel') : null, c.some((t) => t.geo === 'r') ? swatch('#e04b4b', 'A red panel') : null)),
    (x.a.symbols || []).length ? K.sect('The symbols', 'A symbol stands on a blue panel, and works on everyone who stands on blue.', K.table(['Symbol', 'What it does to a fighter on blue', 'How many'], [['A', 'atk', 'Attack'], ['D', 'def', 'Defence']].map(([l, k, say]) => { const s = x.a.symbols.filter((y) => y.effect.stat === k); return [l, `${say} x${s[0].effect.mult}`, s.length]; })), P.p('Break one and the panels lose their colour, tile by tile.')) : null];
}

// ---------- the pages themselves
function overview() {
  K.put('', [
    K.hero({ title: NAME, lead: `Build a team of up to ${E.SLOTS} monsters, hire trainers who bend the rules, and send it against teams other players built. The fights play themselves.`, art: '/site/og/shadowcircuit.jpg', links: [[at('rules'), 'How it plays'], [at('monsters'), 'Monsters'], [at('trainers'), 'Trainers']] }),
    K.index(TABS.map(([s]) => ({ href: at(s), name: S[s].label, n: S[s].items.length, text: S[s].short, art: S[s].cover ? S[s].cover() : S[s].art(S[s].items[0], false) }))),
    K.sect('What the shop deals, set by set', null, oddsTable()),
    K.sect('A trainer at work', `${E.trainer('misty').name}: ${E.trainer('misty').text}.`, trainerScene(E.trainer('misty'), true)),
  ]);
}
const tileOf = (s) => S[s].tile || sectTile(s);
function list(s) {
  const X = S[s];
  K.gallery({ path: s, title: X.label, sub: X.sub, items: X.items, name: (x) => x.name, text: (x) => (X.words ? X.words(x) : x.text), tile: tileOf(s), grid: X.grid, groups: X.groups, filters: X.filters, sorts: X.sorts });
  if (X.after) document.querySelector('#content > .gw').append(...X.after());
}
function one(s, id) {
  const X = S[s], x = X.items.find((y) => y.id === id);
  if (!x) return K.notFound();
  const more = X.more ? X.more(x) : { title: 'More rules', items: near(X.items, x) };
  return K.page({ section: s, sectionName: X.label, title: x.name, chips: X.chips ? X.chips(x) : [K.chip(X.kind)], lead: X.lead ? X.lead(x) : x.text, art: X.art(x, true), facts: X.facts(x),
    body: [...X.body(x), more && more.items.length ? K.sect(more.title, null, K.grid(X.grid, more.items.map(tileOf(s)))) : null], ...K.beside(X.items, X.items.indexOf(x), (y) => at(s, y.id), (y) => y.name) });
}

export async function view(lent, [section, id]) {
  if (!K) { K = makeKit(lent, { id: 'shadowcircuit', name: NAME, play: '/shadowcircuit/', tabs: TABS }); h = K.h; P = parts(K, E); }
  if (!up) up = document.fonts ? document.fonts.load('16px m6x11').catch(() => {}) : Promise.resolve();
  await up;
  return () => (!section ? overview() : !Object.hasOwn(S, section) ? K.notFound() : id ? one(section, id) : list(section));
}
let FOUND = null;
export const search = () => (FOUND = FOUND || TABS.flatMap(([s]) => S[s].items.map((x) => ({ name: s === 'sets' ? `${NAME}: ${x.name}` : x.name, text: S[s].words ? S[s].words(x) : x.text, kind: S[s].kind, href: at(s, x.id), img: S[s].icon(x) }))));
export const PAGES = Object.fromEntries(TABS.map(([s]) => [s, S[s].items.map((x) => x.id)]));
/** Whatever has no picture of its own (for the test). */
export const undrawn = () => TABS.flatMap(([s]) => S[s].items.filter((x) => (S[s].drawn && !S[s].drawn(x)) || !S[s].icon(x)).map((x) => s + '/' + x.id));
/** The examples drawn on the pages (for the test). */
export { trainerCase, bossCase, HEXES, FOES, oddsOf, shopHas, E as engine };
