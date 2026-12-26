// designwiki/games/b333ps.js — the wiki of the b333ps simulator (../b333ps/): every rule, region, landmark, restaurant,
// vehicle, thing, strain, effect, person and song in it. The numbers are the game's own modules'; the pictures are the
// game's own models, drawn on the page (b333ps_art.js). The restaurants' real names are read from brands.js as the page
// runs and are written nowhere here.
//   b333ps_rules.js    the rules, a page each
//   b333ps_places.js   where the landmarks and shopkeepers stand (written by tools/b333ps_wiki_places.mjs)
//   b333ps_lore.js     what each landmark is
import { makeKit } from './kit.js';
import { parts } from './rungame.js';
import * as A from './b333ps_art.js';
import { rules, RULE_GROUPS, xpTo, opensAt } from './b333ps_rules.js';
import { LANDMARKS, SHOPS, FRIENDS } from './b333ps_places.js';
import { LORE, SQUARES, SORTS } from './b333ps_lore.js';
import { APP, CHAINS, LOCAL, FARE } from '/b333ps/js/brands.js';
import { VEHICLES, GEAR, rankName } from '/b333ps/js/garage.js';
import { REGIONS } from '/b333ps/js/regions.js';
import { TUNE } from '/b333ps/js/car.js';
import { PEOPLE, roster } from '/b333ps/js/people.js';
import { STRAINS, EFFECTS, QUALITY, itemOf } from '/b333ps/js/items.js';
import { GROW } from '/b333ps/js/grow.js';
import { MIXERS, mixOne, effectsOf, worthOf, baseOf } from '/b333ps/js/mix.js';
import { DEAL, priceOf, tasteOf } from '/b333ps/js/deals.js';
import { SHOP, STOCK, seedPrice } from '/b333ps/js/shops.js';
import { OPS, TOWNS, freshOps, rates, costOf, townOf } from '/b333ps/js/ops.js';
import { BOOTH } from '/b333ps/js/booth.js';
import { COOP } from '/b333ps/js/coop.js';
import { LAW, mph } from '/b333ps/js/law.js';

let K = null, P = null, h = null;
const n = (x) => x.toLocaleString('en-US');
const money = (v) => '$' + (Number.isInteger(v) ? n(v) : v.toFixed(2));
const pct = (k) => Math.round(k * 100) + '%';
const secs = (s) => (Math.round(s * 100) / 100) + ' s';
const mins = (t) => { const m = Math.round(t / 360) / 10; return m + (m === 1 ? ' minute' : ' minutes'); };
const times = (k) => (k === 1 ? 'the same' : k + ' times');
const len = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const slug = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[’'.]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const at = (...p) => ['#/b333ps', ...p.map((x) => encodeURIComponent(x))].join('/');
const find = (s, id) => S[s].items.find((x) => x.id === id);
const go = (s, id, text) => K.link(id ? at(s, id) : at(s), text || (id ? find(s, id).name : S[s].label));
const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const dots = (...l) => h('ul', { class: 'gw-list' }, l.filter(Boolean).map((x) => h('li', null, ...[].concat(x))));
const pics = (head, rows) => K.table(head, rows, 'gw-ds-pics');
const b = (t) => h('b', null, t);
const tileOf = (s, id) => tile(s)(find(s, id));
const plate = (...kids) => h('span', { class: 'gw-b3-plate' }, kids);
/** A small picture and a name, linked. */
const chip = (s, id, art, name) => h('a', { class: 'gw-b3-chip', href: at(s, id) }, art, h('span', null, name));
const itemChip = (id) => chip('goods', id, A.item(id, ''), itemOf(id).name);
const strainOf = (id) => STRAINS.find((s) => s.id === id), effOf = (id) => EFFECTS.find((e) => e.id === id);
const strainChip = (id, name) => chip('strains', id, A.item('bag:' + id, ''), name || strainOf(id).name);
const fxChip = (id) => chip('effects', slug(effOf(id).name), A.effect(id, ''), effOf(id).name);
const fxChips = (ids) => h('span', { class: 'gw-b3-chips' }, ids.map(fxChip));
const rideArt = (v) => (GEAR.includes(v) ? A.item(v.id, v.name) : A.vehicle(v));
const rideChip = (v) => chip('vehicles', v.id, rideArt(v), v.name);
const whoChip = (q) => chip('people', q.id, A.person(q), q.name);
const chips = (l) => h('div', { class: 'gw-b3-chips' }, l);
const thing = (id) => go('vehicles', id, 'the ' + low(find('vehicles', id).name));
const inRegion = (x, v) => (Array.isArray(x.region) ? x.region.includes(v) : x.region === v);
const REGION_F = () => ({ id: 'in', label: 'Every region', options: Object.entries(REGIONS).map(([id, r]) => [id, r.name]), test: inRegion });
/** What only a planned town can say (half a second's work): shown when it is ready. */
function later(region, draw) {
  const box = h('div', { class: 'gw-b3-later' }, h('p', { class: 'muted' }, 'Looking it up on the map…'));
  A.cityOf(region).then((c) => box.replaceChildren(...[draw(c)].flat(Infinity).filter((x) => x != null)));
  return box;
}
const MARKS = [['eats', 'square', '#e2703d', 'A restaurant, in its own colour'], ['names', 'dot', '#ff5d7a', 'A landmark'], ['shops', 'diamond', '#c9a15a', 'A shop for the side business'], ['friends', 'diamond', '#f06fc0', 'A friend, on their steps'], ['home', 'dot', '#2e6fb0', 'Home'], ['cameras', 'square', '#f2c230', 'A speed camera'], ['gates', 'dot', '#39ff88', 'A road out to the next region']];
const ROADS = [['#e8a23a', 'A highway'], ['#f4d35e', 'A main street'], ['#f2f4f6', 'A side street'], ['#aab2bb', 'A lane']];
const legend = () => h('div', { class: 'gw-b3-legend' }, [...MARKS.map(([, kind, col, say]) => [A.pin(kind, col), say]), ...ROADS.map(([col, say]) => [A.pin('line', col), say])].map(([pic, say]) => h('span', null, pic, say)));
const scrolled = (c) => h('div', { class: 'gw-scroll' }, c);

// ================================================================ what there is
const PEOPLE60 = roster(), TASTE = new Map(PEOPLE60.map((q) => [q.id, tasteOf(q)]));
const idOf = (q) => slug(q.name);
const nameIn = (r) => REGIONS[r].name;
const STAND = LANDMARKS.map((q) => { const l = q.model ? LORE[q.model] : SQUARES[q.name], twice = LANDMARKS.filter((o) => o.name === q.name).length > 1; return { ...q, spotOnly: !q.model, name: q.name + (twice ? ', ' + nameIn(q.region) : ''), group: l[0], built: l[1], text: l[2], q }; });
const EATS = [
  ...CHAINS.map((c) => ({ place: c, region: Object.keys(REGIONS), group: 'chain', each: c.n })),
  ...Object.entries(LOCAL).flatMap(([r, l]) => l.map((c) => ({ place: c, region: r, group: r, each: 1 }))),
].map((x) => ({ ...x, id: slug(x.place.name), name: x.place.name, text: 'You carry ' + FARE[x.place.kind] + '.' }));
const RIDES = [...VEHICLES.map((v) => ({ id: v.id, name: v.name, text: v.says, group: 'ride', v })), ...GEAR.map((v) => ({ id: v.id, name: v.name, text: v.says, group: 'gear', v }))];
const GOODS = [...STOCK.grow.map((id) => [id, 'grow']), ...STOCK.pack.map((id) => [id, 'pack']), ...STOCK.mix.map((id) => [id, 'mix'])].map(([id, group]) => ({ id, group, name: itemOf(id).name, text: itemOf(id).says, price: SHOP.PRICE[id] }));
const lineFor = (s) => (s.local ? 'One of the game\'s own, and it' : 'A name you may know. It') + ' leaves people ' + effOf(baseOf(s.id)).name + ' and sells for ' + money(priceOf(s.id, 2)) + ' a bag.';
const KINDS = STRAINS.map((s) => ({ ...s, id: s.id, group: s.local ? 'local' : 'classic', text: lineFor(s) }));
const FX = EFFECTS.map((e) => ({ ...e, id: slug(e.name), fx: e.id, text: 'Adds ' + pct(e.worth) + ' to what a mixed bag sells for.' }));
const STOCKS = { grow: 'growing things', pack: 'bags and jars', mix: 'things to mix in', seeds: 'seeds' };
const stockOf = (q) => (q.id === 'hardware' ? ['grow', 'pack', 'mix'] : q.id === 'seeds' ? ['seeds'] : q.stock);
const FOLK = [
  { id: 'beeps', name: 'Beeps', who: 'beeps', group: 'home', region: 'pawtucket', text: 'You. A delivery driver from Pawtucket who raps, and grows a little on the side.' },
  { id: 'maggie', name: 'Maggie', who: 'maggie', group: 'home', region: 'pawtucket', text: 'Beeps lives with her. Every day ends with bringing her dinner home.' },
  ...FRIENDS.map((q) => ({ ...q, group: 'friend', q, text: 'A friend who raps. Bring them to the studio for the songs they are on.' })),
  ...SHOPS.map((q) => ({ ...q, name: q.who, group: 'shop', q, text: (q.title === q.who ? '' : q.title + '. ') + q.says + '.' })),
  ...PEOPLE60.map((q) => { const t = TASTE.get(q.id); return { ...q, id: idOf(q), num: q.id, group: 'customer', q, taste: t, text: t.prospect ? 'Orders in, and would buy from Beeps: likes ' + t.likes.map((s) => strainOf(s).name).join(' and ') + '.' : 'Orders in. Not interested in the side business.' }; }),
];
const friends = FRIENDS.map((q) => find2(q.id));
function find2(id) { return FOLK.find((x) => x.id === id); }
const single = (s, a) => (a.toLowerCase() === s.title.toLowerCase() ? '' : a);
const album = (s) => single(s, (s.album || '').replace(/\s*[([]\s*(feat|ft|with)\b.*$/i, '').trim());
const TUNES = [['start', A.SONGS.starters], ['solo', A.SONGS.solo], ['feat', A.SONGS.feats]].flatMap(([group, l]) => l.map((s) => ({ id: s.id, name: s.title, group, song: s, record: album(s), text: s.feat.length ? 'With ' + s.feat.join(' and ') + '.' : group === 'start' ? 'Known from the start.' : 'Recorded alone.' })));

// what the operation's upgrades do, level by level: read off rates(), so a changed rule changes the page
const BASE = () => ({ ...freshOps().lv, growers: 1, dealers: 1 });
const run = (lv, step = 0) => rates({ ...freshOps(), lv: { ...BASE(), ...lv } }, step);
const pmin = (x) => (Math.round(x * 100) / 100) + ' a minute';
const DOES = {
  growers: ['Bags grown', (l) => pmin(run({ growers: l }).grown)], pots: ['One grower grows', (l) => pmin(run({ pots: l }).grown)], skill: ['The bags are', (l) => { const r = run({ skill: l }); return QUALITY[r.quality] + ', ' + money(r.price) + ' each'; }],
  dealers: ['Bags sold', (l) => pmin(run({ dealers: l }).sold)], reach: ['One dealer sells', (l) => pmin(run({ reach: l }).sold)], terms: ['The dealers keep', (l) => pct(run({ terms: l }).cut)], safe: ['The safe holds', (l) => money(run({ safe: l }).safeCap)],
};
const OPSART = {
  growers: (c, t) => { [90, 210, 330, 450].forEach((x, i) => { T.who(c, t, x, 120, ['#57b48a', '#7fa53c', '#3f8f7a', '#9ac43c'][i], 1); t.item('pot', x - 42, 178, 0.8); }); },
  pots: (c, t) => { for (let i = 0; i < 8; i++) t.item('pot', 40 + (i % 4) * 124, 36 + Math.floor(i / 4) * 134, 0.95); },
  skill: (c, t) => { [0, 1, 2, 3].forEach((q) => { t.item('bud:gansett:' + q, 30 + q * 126, 90 - q * 12, 0.95 + q * 0.1); t.words(c, QUALITY[q], 90 + q * 126, 262, 24, '#f5f0d7'); }); },
  dealers: (c, t) => { [90, 210, 330, 450].forEach((x, i) => { T.who(c, t, x, 120, ['#e08a3c', '#c2452d', '#d8b13c', '#8a5ac9'][i], 1); t.item('bag:' + ['gansett', 'quahog', 'bucket', 'hopest'][i], x - 42, 184, 0.7); }); },
  reach: (c, t) => { T.who(c, t, 100, 160, '#e08a3c', 1.4); [[330, 70], [430, 120], [330, 190], [450, 230]].forEach(([x, y], i) => { c.strokeStyle = '#8a95a3'; c.lineWidth = 4; c.setLineDash([9, 8]); c.beginPath(); c.moveTo(150, 170); c.lineTo(x - 26, y); c.stroke(); c.setLineDash([]); T.who(c, t, x, y, ['#4a8fc9', '#c85f86', '#57b48a', '#8a5ac9'][i], 0.8); }); },
  terms: (c, t) => { const cut = OPS.CUT * Math.PI * 2; t.shape(c, '#ffd24a', t.oval(280, 165, 120), '#1b1f27', 6); c.fillStyle = '#c2452d'; c.beginPath(); c.moveTo(280, 165); c.arc(280, 165, 117, -Math.PI / 2, -Math.PI / 2 + cut); c.closePath(); c.fill(); t.words(c, 'theirs', 340, 105, 24, '#fff'); t.words(c, 'yours', 240, 205, 32, '#1b1f27'); },
  safe: (c, t) => { t.shape(c, '#6f7a88', t.round(140, 40, 240, 240, 18), '#1b1f27', 7); t.shape(c, '#8d98a6', t.round(164, 64, 192, 192, 10), '#1b1f27', 5); t.shape(c, '#c9d2dc', t.oval(260, 160, 44), '#1b1f27', 5); c.strokeStyle = '#1b1f27'; c.lineWidth = 8; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(260 - 34 * Math.cos(a), 160 - 34 * Math.sin(a)); c.lineTo(260 + 34 * Math.cos(a), 160 + 34 * Math.sin(a)); c.stroke(); } T.coins(c, t, 416, 262, 8); },
};
const JOBS = Object.entries(OPS.UP).map(([id, u]) => ({ ...u, id, name: u.name, text: u.says }));
const TOWNLOOK = ['cape', 'decker', 'colonial', 'two', 'ranch', 'cottage', 'bungalow', 'victorian', 'brick', 'strip'];
const towns = () => { const list = TOWNS.map((t, i) => { const q = townOf({ ...freshOps(), towns: i }); return [t, q.cost, rates({ ...freshOps(), towns: i + 1, lv: BASE() }, 0).mult]; });
  return K.sect('Taking over the state', 'When it is running, the money it makes can open the next town: ' + TOWNS.length + ' of them after Pawtucket, in this order. Each makes everybody work faster.',
    K.grid('mons', list.map(([t, cost, mult], i) => K.tile({ art: A.house(TOWNLOOK[i % TOWNLOOK.length], t, false, i), name: (i + 2) + '. ' + t, meta: money(cost), text: (Math.round(mult * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: mult > 100 ? 0 : 2 }) + ' times the speed', cls: 'gw-b3-town' })))); };

// the toolkit the rules are written with (the page's own helpers exist once a page is opened)
const T = {
  h: (...a) => h(...a), n, money, pct, secs, mins, times, A, pics, dots, go, itemChip, fxChips, strainChip, rideChip, thing, tileOf, legend, towns, idOf, friends,
  K: { sect: (...a) => K.sect(...a), table: (...a) => K.table(...a), grid: (...a) => K.grid(...a), link: (...a) => K.link(...a), at },
  P: { bars: (...a) => P.bars(...a), stars: (x) => P.stars(x), p: (...a) => h('p', null, a) },
  people: PEOPLE60, taste: (i) => TASTE.get(i), goodsIds: GOODS.map((g) => g.id), itemsOf: (s) => S[s].items, scene: (id) => find('rules', id).scene(),
};
const RULES = rules(T);
const byGroup = (l) => l.map(([g, t, sub]) => ({ title: t, sub, test: (x) => x.group === g }));

const opensText = (step) => (step ? rankName(step) + ' (' + n(xpTo(step)) + ' experience)' : 'The start');
const topOf = (v) => mph(v.tune.top || TUNE.top);
const sellers = (kind) => FOLK.filter((x) => x.group === 'shop' && x.id !== 'studio' && stockOf(x).includes(kind));
const buyers = (test) => FOLK.filter((x) => x.taste && x.taste.prospect && test(x.taste));
const regionArt = { pawtucket: 'city-hall-pawtucket', providence: 'state-house', eastprov: 'city-hall-eastprov' };
const standArt = (x, now) => (x.spotOnly ? A.spot(x.region, x.x, x.z, x.name, now) : A.landmark(x.q, now));
const townsIn = Object.entries(REGIONS).map(([id, r]) => ({ id, r, name: r.name, group: 'region', region: id, text: { pawtucket: 'Home: triple-deckers, mills and the Blackstone River. Everything starts here.', providence: 'The capital. Tall in the middle, busy, full of people on foot, and half its streets are one-way.', eastprov: 'Long roads, low houses, and more potholes than the other two put together.' }[id] }));
const regionPic = (x, now) => standArt(STAND.find((q) => q.id === regionArt[x.id]) || STAND.find((q) => q.region === x.id && q.group === 'civic' && !q.spotOnly), now);
const place = (id) => tileOf('landmarks', id);

const S = {
  rules: { label: 'How it plays', kind: 'Rule', short: 'A day of deliveries, driving, the side business, the songs.', sub: 'What there is to do, and how each part of it works. Every number here is a first guess: nobody has tuned them from play yet.', items: RULES, groups: byGroup(RULE_GROUPS), cover: () => find('rules', 'orders').scene(),
    art: (x) => x.scene(), facts: (x) => x.facts(), body: (x) => x.body() },
  regions: { label: 'Regions', kind: 'Region', short: 'Three real towns, street for street.', sub: 'Each is a map of its own, made from real streets. A road out leads to the next once your rank opens it.', items: townsIn, cover: () => standArt(find('landmarks', regionArt.providence) || STAND[0]),
    art: (x) => regionPic(x), meta: (x) => (x.r.step ? 'Opens at ' + rankName(x.r.step) : 'Open from the start'),
    facts: (x) => [['Opens at', opensText(x.r.step)], ['Other cars', String(x.r.traffic)], ['People on foot', String(x.r.peds)], ['Potholes', String(x.r.potholes)], ['Speed cameras', String(x.r.cameras)], ['Landmarks', String(STAND.filter((q) => q.region === x.id).length)], ['Customers living there', String(PEOPLE.LIVE[x.id])],
      ['Roads out', h('span', null, x.r.links.flatMap((l, i) => [i ? ', ' : '', l.says + ' to ', go('regions', l.to)]))], ['It greets you with', '"' + x.r.hello + '"']],
    body: (x) => { const ids = MARKS.map((m) => m[0]).filter((k) => x.id === 'pawtucket' || !['friends', 'home'].includes(k)); return [
      K.sect('The map', 'Everything in it, where the game puts it.', scrolled(A.map(x.id, 'The map of ' + x.name, { only: ids })), legend()),
      K.sect('Landmarks', null, K.capped(STAND.filter((q) => q.region === x.id), tile('landmarks'), 'scenes', 12)),
      K.sect('Its own restaurants', 'Found nowhere else. The chains are in every region.', K.grid('scenes', EATS.filter((q) => q.group === x.id).map(tile('restaurants'))), h('p', null, go('restaurants', null, 'Every restaurant'))),
      K.sect('Who to see', null, K.grid('mons', FOLK.filter((q) => q.region === x.id && q.group !== 'customer').map(tile('people')))),
      K.sect('Who lives there', null, K.capped(FOLK.filter((q) => q.region === x.id && q.group === 'customer'), tile('people'), 'mons', 12)),
    ]; } },
  landmarks: { label: 'Landmarks', kind: 'Landmark', short: 'Real buildings, bridges and squares, each built for the game.', sub: 'Every one stands where it really does, and was modelled for the game after the real one. They are what to steer by.', items: STAND, groups: byGroup(SORTS), filters: () => [REGION_F()], sorts: () => [{ id: 'usual', label: 'By kind' }, { id: 'name', label: 'By name', cmp: (a, q) => a.name.replace(/^The /, '').localeCompare(q.name.replace(/^The /, '')) }, { id: 'old', label: 'Oldest first', cmp: (a, q) => (+(/\d{4}/.exec(a.built) || ['9999'])[0]) - (+(/\d{4}/.exec(q.built) || ['9999'])[0]) }], cover: () => standArt(STAND.find((q) => q.model === 'slatermill') || STAND[0]),
    art: standArt, pic: standArt, brief: true, meta: (x) => nameIn(x.region) + (x.built ? ' · ' + x.built : ''),
    facts: (x) => [['Where', go('regions', x.region)], ['Built', x.built], ['What it is', SORTS.find((s) => s[0] === x.group)[1]], x.spotOnly ? ['In the game', 'A name on the map, and the streets round it'] : null],
    body: (x) => [x.spotOnly ? null : K.sect('Where it stands', null, h('div', { class: 'gw-b3-where' }, A.spot(x.region, x.x, x.z, 'Where ' + x.name + ' stands'))), K.sect('Close by', null, K.grid('scenes', STAND.filter((q) => q !== x && q.region === x.region).sort((a, q) => Math.hypot(a.x - x.x, a.z - x.z) - Math.hypot(q.x - x.x, q.z - x.z)).slice(0, 4).map(tile('landmarks'))))] },
  restaurants: { label: 'Restaurants', kind: 'Restaurant', short: 'Where the orders are picked up.', sub: APP.name + ' sends Beeps to these. The chains are in every region; the rest are each town\'s own.', items: EATS, groups: [{ title: 'In every region', test: (x) => x.group === 'chain' }, ...Object.entries(REGIONS).map(([id, r]) => ({ title: r.name + '\'s own', test: (x) => x.group === id }))], filters: () => [REGION_F()], cover: () => A.eatery(EATS[0].place),
    art: (x, now) => A.eatery(x.place, now), brief: true, meta: (x) => (x.group === 'chain' ? 'Every region' : nameIn(x.group)) + (x.place.pay ? ' · pays ' + x.place.pay + ' times' : ''),
    facts: (x) => [['Where', x.group === 'chain' ? 'Every region' + (x.each > 1 ? ', ' + x.each + ' in each' : '') : go('regions', x.group)], ['An order is', FARE[x.place.kind]], ['Pays', x.place.pay ? x.place.pay + ' times an ordinary order' : 'As any order'], x.place.at ? ['Its spot', 'Where the real one stands'] : null],
    body: (x) => [K.sect('Its sign', 'Drawn by hand, in code, after the real one.', A.eatery(x.place, false, true)),
      ...[].concat(x.region).map((r) => K.sect(x.group === 'chain' ? 'In ' + nameIn(r) : 'Where to find it', null, later(r, (c) => { const l = c.P.restaurants.filter((q) => q.name === x.name); return l.length ? h('div', { class: 'gw-b3-spots' }, l.map((q) => h('figure', null, A.spot(r, q.door.x, q.door.z, 'Where it stands'), h('figcaption', null, 'On ' + (q.street || 'a side street'))))) : h('p', { class: 'muted' }, 'Not in the town as it is planned today.'); }))),
      x.group === 'chain' ? null : K.sect('Whose favourite it is', null, later(x.region, (c) => { const i = c.P.restaurants.findIndex((q) => q.name === x.name), l = c.people.filter((q) => q.favs.includes(i)); return l.length ? chips(l.map((q) => whoChip(find2(idOf(q))))) : h('p', { class: 'muted' }, 'Nobody\'s, in particular.'); }))] },
  vehicles: { label: 'Vehicles and gear', kind: 'Vehicle', short: 'From a skateboard to the fastest thing on the 401.', sub: 'Your rank puts one in the garage; dollars buy it. The garage is on the day\'s last screen, before you sleep.', items: RIDES, groups: [{ title: 'Vehicles', test: (x) => x.group === 'ride' }, { title: 'Gear', test: (x) => x.group === 'gear' }], cover: () => A.vehicle(VEHICLES.find((v) => v.id === 'hot')),
    art: (x) => (x.group === 'gear' ? plate(A.item(x.id, x.name)) : A.vehicle(x.v)), pic: (x, now) => (x.group === 'gear' ? A.item(x.id, x.name, now) : A.vehicle(x.v, now)), meta: (x) => (x.v.price ? money(x.v.price) + ' · ' + rankName(x.v.step) : 'Yours from the start'),
    facts: (x) => [['Price', x.v.price ? money(x.v.price) : 'Yours from the start'], ['In the garage at', opensText(x.v.step)], x.group === 'ride' ? ['Top speed', topOf(x.v) + ' mph'] : null, x.group === 'ride' ? ['The app allows', x.v.pace === 1 ? 'A car\'s time' : x.v.pace + ' times a car\'s time'] : null, x.group === 'ride' ? ['Tickets', ['board', 'bike'].includes(x.id) ? 'Never' : 'Like any car, over ' + mph(LAW.OVER) + ' mph'] : ['Once bought', 'Yours for good, and always on']],
    body: (x) => (x.group === 'ride' ? [K.sect('From the other side', null, h('div', { class: 'gw-b3-where' }, A.vehicle(x.v, false, 5.3))), K.sect('Top speeds', null, P.bars(RIDES.filter((q) => q.group === 'ride').map((q) => ({ name: q.name, n: topOf(q.v), href: at('vehicles', q.id), now: q === x })), (v) => v + ' mph'))] : [K.sect('What it changes', null, dots(x.v.warm ? ['An order goes Slow, and is cancelled, ' + pct(x.v.warm - 1) + ' later: ', go('rules', 'orders')] : null, x.v.stack ? ['You can accept a second order while the first is in the car: ', go('rules', 'orders')] : null, x.v.spill ? ['A crash spills ' + pct(x.v.spill) + ' of the tip you showed off for: ', go('rules', 'style')] : null))]) },
  goods: { label: 'Shop goods', kind: 'Shop goods', short: 'Soil, pots, packing, and what to stir in.', sub: 'What the shops sell for the side business. The phone\'s Shop sells the same at the same price, brought to the box at his door.', items: GOODS, groups: [{ title: 'To grow with', test: (x) => x.group === 'grow' }, { title: 'To pack in', test: (x) => x.group === 'pack' }, { title: 'To mix in', test: (x) => x.group === 'mix' }], grid: 'mons', cls: 'icn', cover: () => h('span', { class: 'gw-b3-cover' }, ['soil', 'pot', 'can', 'jar', 'syrup', 'honey'].map((id) => A.item(id, ''))),
    art: (x) => plate(A.item(x.id, x.name)), pic: (x, now) => A.item(x.id, x.name, now), meta: (x) => money(x.price), brief: true,
    facts: (x) => [['Price', money(x.price)], SHOP.LOT[x.id] ? ['Sold by the', SHOP.LOT[x.id] + ', for ' + money(SHOP.LOT[x.id] * x.price)] : null, ['In one place', String(itemOf(x.id).stack)], ['Also', 'On the phone\'s Shop, at the same price']],
    body: (x) => { const m = MIXERS.find((q) => q.id === x.id); return [
      m ? K.sect('What it does to a bag', 'First it turns what is in the bag; then it adds its own, if there is room.', dots(['It adds ', fxChip(m.adds)], ...Object.entries(m.turns).map(([p, q]) => ['It turns ', fxChip(p), ' into ', fxChip(q)]))) : null,
      m ? K.sect('In a bag of each kind', 'What comes out, and how much more it sells for.', K.table(['', 'It is', 'Mixed', 'Pays more'], STRAINS.map((s) => { const id = mixOne('bag:' + s.id + ':2', x.id); return [strainChip(s.id), fxChip(baseOf(s.id)), fxChips(effectsOf(id)), '+' + pct(worthOf(id))]; }), 'gw-b3-tab')) : null,
      x.group === 'grow' ? K.sect('Where it is used', null, h('div', { class: 'gw-b3-steps' }, [['empty', 'A pot'], ['soil', 'With soil'], [0.4, 'Planted and watered'], ['ripe', 'Ripe']].map(([st, cap]) => h('figure', null, plate(A.plant(st, 'bucket', cap)), h('figcaption', null, cap)))), h('p', null, go('rules', 'growing', 'How growing works'))) : null,
      x.group === 'pack' ? K.sect('What goes in it', x.id === 'jar' ? GROW.JAR + ' buds to a jar.' : 'One bud to a baggie.', K.grid('mons', STRAINS.slice(0, 6).map((s) => tileOf('strains', s.id)))) : null,
      K.sect('Who sells it', null, K.grid('mons', sellers(x.group).map(tile('people'))))]; } },
  strains: { label: 'Strains', kind: 'Strain', short: 'What there is to grow, and what it does.', sub: 'Six of the game\'s own and fifteen you may have heard of. Ray-Ray sells the seeds, as your rank opens them.', items: KINDS, groups: [{ title: 'From round here', test: (x) => x.local }, { title: 'The classics', test: (x) => !x.local }], sorts: () => [{ id: 'usual', label: 'By rank' }, { id: 'price', label: 'Dearest first', cmp: (a, q) => q.base - a.base }], filters: () => [{ id: 'fx', label: 'Every effect', options: EFFECTS.map((e) => [e.id, e.name]), test: (x, v) => baseOf(x.id) === v }], grid: 'mons', cls: 'icn', cover: () => h('span', { class: 'gw-b3-cover' }, STRAINS.slice(0, 6).map((s) => A.plant('ripe', s.id, ''))),
    art: (x) => plate(A.plant('ripe', x.id, x.name)), pic: (x, now) => A.plant('ripe', x.id, x.name, { now }), brief: true, meta: (x) => money(x.base) + ' · ' + effOf(baseOf(x.id)).name,
    big: (x) => plate(A.plant('ripe', x.id, x.name), A.item('bud:' + x.id, ''), A.item('bag:' + x.id, '')),
    facts: (x) => [['A bag sells for', money(priceOf(x.id, 2)) + ' when Good'], ['A seed costs', money(seedPrice(x))], ['Ray-Ray has it at', opensText(x.step)], ['It leaves people', fxChip(baseOf(x.id))], ['Ripe in', mins(GROW.RIPE)], ['A plant gives', GROW.YIELD + ' buds']],
    body: (x) => { const l = buyers((t) => t.likes.includes(x.id)); return [
      K.sect('Growing it', null, h('div', { class: 'gw-b3-steps' }, [[0.12, 'Just up'], [0.45, 'Half way'], [0.8, 'Nearly'], ['ripe', 'Ripe']].map(([st, cap]) => h('figure', null, plate(A.plant(st, x.id, cap)), h('figcaption', null, cap))))),
      K.sect('What a bag sells for', 'Unmixed, to somebody with an ordinary purse.', h('div', { class: 'gw-b3-steps' }, QUALITY.map((q, i) => h('figure', null, plate(A.item('bud:' + x.id + ':' + i, q)), h('figcaption', null, b(q), h('br'), money(priceOf(x.id, i)))))), h('p', { class: 'muted' }, 'A customer who likes it pays ' + pct(DEAL.LIKED - 1) + ' more.')),
      K.sect('One thing mixed in', null, K.table(['With', 'It is', 'Pays more', 'A Good bag'], MIXERS.map((m) => { const id = mixOne('bag:' + x.id + ':2', m.id), w = worthOf(id); return [itemChip(m.id), fxChips(effectsOf(id)), '+' + pct(w), money(Math.round(priceOf(x.id, 2) * (1 + w)))]; }), 'gw-b3-tab')),
      K.sect('Who likes it', null, l.length ? K.grid('mons', l.map(tile('people'))) : h('p', { class: 'muted' }, 'Nobody in town asks for it by name. Anybody might still buy it.'))]; } },
  effects: { label: 'Effects', kind: 'Effect', short: 'What a mixed bag can do.', sub: 'Every strain has one of its own. Mixing adds more and turns one into another; a mixed bag is paid for each.', items: FX, sorts: () => [{ id: 'usual', label: 'As the game lists them' }, { id: 'worth', label: 'Worth most first', cmp: (a, q) => q.worth - a.worth }], grid: 'mons', cls: 'icn', cover: () => h('span', { class: 'gw-b3-cover' }, EFFECTS.slice(0, 6).map((e) => A.effect(e.id, ''))),
    art: (x) => plate(A.effect(x.fx, x.name)), pic: (x, now) => A.effect(x.fx, x.name, now), brief: true, meta: (x) => '+' + pct(x.worth),
    facts: (x) => [['Adds', pct(x.worth) + ' to the price'], ['For somebody who likes it', pct(x.worth * 2)], ['Counts', 'Only in a bag that has been mixed']],
    body: (x) => { const from = MIXERS.flatMap((m) => [...(m.adds === x.fx ? [[itemChip(m.id), 'to any bag with room']] : []), ...Object.entries(m.turns).filter(([, q]) => q === x.fx).map(([p]) => [itemChip(m.id), h('span', null, 'to a bag that is ', fxChip(p))])]), gone = MIXERS.filter((m) => m.turns[x.fx]).map((m) => [itemChip(m.id), fxChip(m.turns[x.fx])]), own = STRAINS.filter((s) => baseOf(s.id) === x.fx), l = buyers((t) => t.fx.includes(x.fx)); return [
      K.sect('How to get it', null, from.length ? K.table(['Add', ''], from, 'gw-b3-tab') : h('p', { class: 'muted' }, 'No mixer makes it: it only comes with the strain.')),
      gone.length ? K.sect('How to lose it', null, K.table(['Add', 'It becomes'], gone, 'gw-b3-tab')) : null,
      K.sect('Strains that have it', null, own.length ? K.grid('mons', own.map((s) => tileOf('strains', s.id))) : h('p', { class: 'muted' }, 'None. It has to be mixed.')),
      K.sect('Who likes it', null, l.length ? K.grid('mons', l.map(tile('people'))) : h('p', { class: 'muted' }, 'Nobody in town asks for it.'))]; } },
  people: { label: 'People', kind: 'Person', short: 'The sixty regulars, the shopkeepers, and friends.', sub: 'Everybody with a name. The regulars live at real addresses, have favourite restaurants, and remember how you treat them.', items: FOLK, groups: [{ title: 'At home', test: (x) => x.group === 'home' }, { title: 'Friends', test: (x) => x.group === 'friend' }, { title: 'Shopkeepers', test: (x) => x.group === 'shop' }, { title: 'The regulars', sub: 'The people who order in, every day.', test: (x) => x.group === 'customer' }],
    filters: () => [REGION_F(), { id: 'buys', label: 'Everybody', options: [['y', 'Would buy from Beeps'], ['n', 'Would not']], test: (x, v) => !!(x.taste && (x.taste.prospect ? 'y' : 'n') === v) }, { id: 'likes', label: 'Likes any strain', options: STRAINS.map((s) => [s.id, s.name]), test: (x, v) => !!(x.taste && x.taste.prospect && x.taste.likes.includes(v)) }], grid: 'mons', cls: 'icn', brief: true, cover: () => A.group([FOLK[0], FOLK[1], ...friends], 'Beeps, Maggie and friends'),
    art: (x) => plate(A.person(x)), pic: (x, now) => A.person(x, now), meta: (x) => (x.group === 'shop' && x.title !== x.name ? x.title : nameIn(x.region)),
    facts: (x) => (x.group === 'customer' ? [['Lives in', go('regions', x.region)], ['Orders', 'Food, every day'], ['Buys from Beeps', x.taste.prospect ? 'Yes, if asked' : 'No'], ...(x.taste.prospect ? [['Expects at least', QUALITY[x.taste.standard]], ['Can spend', pct(x.taste.budget) + ' of the usual price']] : [])]
      : x.group === 'shop' ? [['Where', go('regions', x.region)], ['Shop', x.title === x.name ? 'Their own door' : x.title], ['Sells', x.id === 'studio' ? 'A session in the booth, ' + money(SHOP.SESSION) : stockOf(x).map((k) => STOCKS[k]).join(', ')]]
        : x.group === 'friend' ? [['Where', h('span', null, 'On the steps of a triple-decker in ', go('regions', x.region))], ['Songs with them', String(A.SONGS.feats.filter((s) => s.feat.includes(x.name)).length)], ['To ask them along', 'Talk to them: "Come to the studio with me"']] : [['Lives in', go('regions', x.region)], x.who === 'maggie' ? ['Her order', go('rules', 'maggie', 'Ends every day')] : ['Works for', APP.name]]),
    body: (x) => (x.group === 'customer' ? [
      K.sect('Their address', null, later(x.region, (c) => { const q = c.people.find((p) => p.name === x.name); return [h('p', null, b(q.address), ', ' + nameIn(x.region)), h('div', { class: 'gw-b3-where' }, A.spot(x.region, q.door.x, q.door.z, 'Where ' + x.name + ' lives'))]; })),
      K.sect('Favourite restaurants', pct(PEOPLE.FAV_ODDS) + ' of their orders come from these.', later(x.region, (c) => { const q = c.people.find((p) => p.name === x.name), names = [...new Set(q.favs.map((i) => c.P.restaurants[i].name))]; return K.grid('scenes', names.map((m) => tile('restaurants')(EATS.find((e) => e.name === m)))); })),
      x.taste.prospect ? K.sect('Strains they like', 'They pay ' + pct(DEAL.LIKED - 1) + ' more for these.', K.grid('mons', x.taste.likes.map((s) => tileOf('strains', s)))) : null,
      x.taste.prospect ? K.sect('Effects they like', 'Each counts twice in a mixed bag.', K.grid('mons', x.taste.fx.map((e) => tileOf('effects', slug(effOf(e).name))))) : null,
    ] : x.group === 'home' ? [
      K.sect('Home', null, h('div', { class: 'gw-b3-where' }, A.house('decker', 'The triple-decker they live in')), later('pawtucket', (c) => h('div', { class: 'gw-b3-where' }, A.spot('pawtucket', c.P.home.door.x, c.P.home.door.z, 'Where home is')))),
      x.who === 'beeps' ? K.sect('What he does all day', null, K.grid('scenes', ['orders', 'growing', 'studio', 'maggie'].map((id) => tileOf('rules', id)))) : K.sect('Her dinner', null, K.grid('scenes', ['maggie', 'a-day'].map((id) => tileOf('rules', id)))),
    ] : [
      K.sect('Where to find them', null, h('div', { class: 'gw-b3-where' }, A.spot(x.region, x.x, x.z, 'Where ' + x.name + ' is'))),
      x.group === 'friend' ? K.sect('Songs with them', null, K.capped(TUNES.filter((s) => s.song.feat.includes(x.name)), tile('songs'), 'charms', 12)) : null,
      x.id === 'studio' ? K.sect('What happens there', null, K.grid('scenes', [tileOf('rules', 'studio'), tileOf('rules', 'friends-and-songs')])) : null,
      x.group === 'shop' && x.id !== 'studio' ? stockOf(x).map((k) => (k === 'seeds' ? K.sect('Seeds', 'Whatever your rank has opened, at these prices.', K.grid('mons', KINDS.map((s) => K.tile({ href: at('strains', s.id), art: plate(A.item('seed:' + s.id, s.name)), name: s.name, meta: money(seedPrice(s)), text: rankName(s.step), cls: 'icn' })))) : K.sect(STOCKS[k][0].toUpperCase() + STOCKS[k].slice(1), null, K.grid('mons', STOCK[k].map((id) => tileOf('goods', id)))))) : null,
    ].flat()) },
  songs: { label: 'Songs', kind: 'Song', short: 'Every song Beeps can record and play in the car.', sub: 'Seven he has from the start; the rest are recorded at the studio, alone or with the friends who are on them.', items: TUNES, groups: [{ title: 'Known from the start', test: (x) => x.group === 'start' }, { title: 'Recorded alone', test: (x) => x.group === 'solo' }, { title: 'Recorded with friends', test: (x) => x.group === 'feat' }], filters: () => [{ id: 'with', label: 'With anybody', options: A.SONGS.artists.map((q) => [q, 'With ' + q]), test: (x, v) => x.song.feat.includes(v) }, { id: 'record', label: 'Every record', options: [...new Set(TUNES.map((x) => x.record))].filter(Boolean).sort().map((r) => [r, r]), test: (x, v) => x.record === v }], sorts: () => [{ id: 'usual', label: 'As he gets them' }, { id: 'name', label: 'By name', cmp: (a, q) => a.name.localeCompare(q.name) }, { id: 'long', label: 'Longest first', cmp: (a, q) => q.song.secs - a.song.secs }], grid: 'charms', cls: 'icn', cover: () => A.tape(A.SONGS.starters[0]),
    art: (x) => plate(A.tape(x.song)), pic: (x, now) => A.tape(x.song, now), brief: true, meta: (x) => x.record || 'A single',
    facts: (x) => [['Record', x.record || 'A single'], ['Length', len(x.song.secs)], x.song.feat.length ? ['With', h('span', null, x.song.feat.flatMap((f, i) => [i ? ', ' : '', FRIENDS.some((q) => q.name === f) ? go('people', FRIENDS.find((q) => q.name === f).id) : f]))] : null, ['How he gets it', x.group === 'start' ? 'He has it from the start' : x.group === 'solo' ? 'A finished take at the studio, alone' : 'A finished take with everyone on it there']],
    body: (x) => { const rec = TUNES.filter((s) => s !== x && s.record === x.record && x.record); return [
      x.song.feat.length ? K.sect('Who has to be there', null, K.grid('mons', [FOLK[0], ...friends.filter((q) => x.song.feat.includes(q.name))].map(tile('people')))) : null,
      x.group === 'start' ? null : K.sect('How a take goes', null, h('div', { class: 'gw-b3-two' }, A.take('A take in the booth'), h('div', null, h('p', null, 'Fill lines in the booth: ' + BOOTH.BARS + ' of them are a song. If it reaches the top, the take is gone.'), h('p', null, go('rules', 'studio'))))),
      rec.length ? K.sect('On the same record', null, K.capped(rec, tile('songs'), 'charms', 12)) : null]; } },
  operation: { label: 'The operation', kind: 'Upgrade', short: 'People who grow and sell while you drive, or sleep.', sub: 'The phone\'s Operation app opens after ' + OPS.UNLOCK + ' sales by hand. These are what it can buy.', items: JOBS, cover: () => find('rules', 'operation').scene(),
    art: (x, now) => A.card(x.name, (c, w, hh, t) => OPSART[x.id](c, t), now), pic: (x, now) => A.card(x.name, (c, w, hh, t) => OPSART[x.id](c, t), now), meta: (x) => 'From ' + money(x.cost),
    facts: (x) => [['The first costs', money(x.cost)], ['Each after it', x.by + ' times the one before'], ['At most', String(x.max)], ['More about it', go('rules', 'operation')]],
    body: (x) => { const [head, say] = DOES[x.id]; return [K.sect('Level by level', 'In Pawtucket alone, with the first strain and nothing else bought.', K.table(['', 'Costs', head], [...(['growers', 'dealers'].includes(x.id) ? [] : [[b('Before any'), '', say(0)]]), ...Array.from({ length: x.max }, (_, i) => { const ops = freshOps(); ops.lv[x.id] = i; return [b('No. ' + (i + 1)), money(costOf(ops, x.id)), say(i + 1)]; })]))]; },
    after: towns },
};
const TABS = Object.entries(S).map(([id, X]) => [id, X.label]);
const tile = (s) => (x) => K.tile({ href: at(s, x.id), id: x.id, cls: S[s].cls || 'scn', art: S[s].art(x), name: x.name, meta: S[s].meta ? S[s].meta(x) : null, text: S[s].brief ? null : x.text });

// ================================================================ the pages
function overview() {
  K.put('', [
    K.hero({ title: 'b333ps simulator', art: '/site/og/b333ps.jpg', lead: 'Beeps delivers for ' + APP.name + ' by car in Pawtucket, Providence and East Providence: real streets, real landmarks, and a day that ends when dinner is home. On the side he grows, sells and records songs. One player, or up to ' + COOP.SEATS + ' in a room.', links: [[at('rules'), 'How it plays'], [at('landmarks'), 'The landmarks'], [at('people'), 'The people'], ['../learnmagepunk/#b333ps', 'Learn to play']] }),
    K.index(Object.keys(S).map((s) => ({ href: at(s), name: S[s].label, n: S[s].items.length, text: S[s].short, art: S[s].cover() }))),
    K.sect('A day at work', null, K.grid('scenes', ['a-day', 'orders', 'driving', 'maggie'].map((id) => tileOf('rules', id)))),
    K.sect('Three towns', null, K.grid('scenes', townsIn.map(tile('regions')))),
    K.sect('Where the numbers stand', null, h('p', null, 'Every number here is a first guess: nobody has tuned them from play yet. Ideas for what to change are welcome.')),
  ]);
}
function list(s) {
  const X = S[s];
  K.gallery({ path: s, title: X.label, sub: X.sub, items: X.items, name: (x) => x.name, text: (x) => [x.text || '', x.region && !Array.isArray(x.region) ? nameIn(x.region) : '', x.title || '', x.record || ''].join(' '), tile: tile(s), grid: X.grid || 'scenes', groups: X.groups, filters: X.filters ? X.filters() : null, sorts: X.sorts ? X.sorts() : null });
  if (X.after) { const box = document.querySelector('#content > .gw'); if (box) box.append(X.after()); }
}
function one(s, id) {
  const X = S[s], i = X.items.findIndex((x) => x.id === id), x = X.items[i];
  if (!x) return K.notFound();
  const next = [...X.items.slice(i + 1), ...X.items.slice(0, i)], more = next.filter((y) => !(x.record && y.record === x.record)), near = [...more.filter((y) => y.group === x.group), ...more.filter((y) => y.group !== x.group)].slice(0, 4);   // (its own record is on the page already)
  return K.page({ section: s, sectionName: X.label, title: x.name, lead: x.text, art: (X.big || X.art)(x), facts: X.facts(x).filter(Boolean),
    body: [...X.body(x).filter(Boolean), s === 'regions' ? null : K.sect('More ' + (s === 'rules' ? 'rules' : low(X.label.replace(/^The /, 'of the '))), null, K.grid(X.grid || 'scenes', near.map(tile(s))))].filter(Boolean),
    ...K.beside(X.items, i, (y) => at(s, y.id), (y) => y.name) });
}
export async function view(lent, [section, id]) {
  if (!K) { K = makeKit(lent, { id: 'b333ps', name: 'b333ps simulator', play: '../b333ps/', tabs: TABS }); h = K.h; P = parts(K, { fmt: n }); }
  await A.ready();
  return () => (!section ? overview() : !Object.hasOwn(S, section) ? K.notFound() : id ? one(section, id) : list(section));
}

let found = null;
const ICON = new Set(['vehicles', 'goods', 'strains', 'effects', 'people']);
export const search = () => (found = found || Object.entries(S).flatMap(([s, X]) => X.items.map((x) => { let img = null; return { name: x.name, text: x.text || '', kind: X.kind, href: at(s, x.id), get img() { return (img = img || picOf(s, X, x)); } }; })));
function picOf(s, X, x) { const c = A.drawNow(() => (X.pic || X.art)(x)); return ICON.has(s) ? c.toDataURL() : c.toDataURL('image/jpeg', 0.7); }
export const PAGES = Object.fromEntries(Object.entries(S).map(([s, X]) => [s, X.items.map((x) => x.id)]));
export { A as art };
