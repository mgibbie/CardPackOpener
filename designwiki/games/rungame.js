// rungame.js — the wikis of the four small run games (Marblefall, Inkwell, Loaded, Deepvein). They share one shape: 8 levels
// with a target each, coins for clearing one, a shop of three offers, up to 5 charms, stars at the end. So what is the same is
// here (the lists, a thing's page, the levels, the charms' prices and sums), and each game's file says what is its own.
//
//   const U = {};   (what the game draws with, once a page is opened: U.K the kit, U.P the parts below)
//   export const { view, search, PAGES, undrawn } = runGame({ id, name, lead, css, E, U, levels, charms, sections: { rules: {…}, levels: 'levels', charms: 'charms', … }, overview() });
//
// levels may have targets(l): every target that level can have (Deepvein's bosses), and short; its pay may be a function of the level.
// charms may have ownPiggy: true (its Piggy Bank is not the usual one: art and body draw it), sells(x): what one sells for, when not half its price,
// oddsOf(x): how often one offer is this charm, when they are not all as likely (odds: how often it is any charm), badge(id or number) and img(id): the game's own picture of a charm (none: a star on purple).
// A section: { label, kind, sub, grid, items: [{ id, name, text, icon }], art(x, big), meta(x), chips(x), lead(x), facts(x), body(x), groups, filters, more }; an item's img is a picture's address, instead of icon
//   art(x, big) draws a picture of the thing: from the game's own rules, never a stand-in. icon: an SVG, for the search box.
import { makeKit, css, plural, cap1 } from './kit.js';

/** An SVG as a picture's address. */
export const svgUrl = (inner, w = 48, h = w) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`);
const CHARM_SVG = '<rect x="3" y="3" width="42" height="42" rx="10" fill="#8867a5" stroke="#4d3a60" stroke-width="3"/><path d="M24 9l4.2 10.8L39 24l-10.8 4.2L24 39l-4.2-10.8L9 24l10.8-4.2z" fill="#fff"/>';
const numSvg = (n) => `<rect x="3" y="3" width="42" height="42" rx="10" fill="#0076c2" stroke="#024a78" stroke-width="3"/><text x="24" y="34" font-family="monospace" font-weight="bold" font-size="28" text-anchor="middle" fill="#fff">${n}</text>`;

/** What every one of these games says the same way. K: the kit; E: the game's engine. */
export function parts(K, E) {
  const { h } = K, fmt = E.fmt;
  const num = (n) => (Number.isInteger(n) ? fmt(n) : String(Math.round(n * 100) / 100));
  const P = {
    num,
    /** 120 x 3 = 360 */
    sum: (r, cls) => h('p', { class: 'gw-rg-sum ' + (cls || '') }, h('span', { class: 'chips' }, num(r.chips)), ' x ', h('span', { class: 'mult' }, num(r.mult)), ' = ', h('b', null, fmt(r.score))),
    /** The same play without a thing and with it. */
    versus: (a, b, what = 'it') => {
      const more = b.score - a.score, times = a.score ? b.score / a.score : 0, coins = (a.coins || 0) !== (b.coins || 0), row = (say, r) => [say + ' ' + what, num(r.chips), num(r.mult), ...(coins ? ['+' + (r.coins || 0)] : []), fmt(r.score)];
      return h('div', { class: 'gw-rg-vs' },
        K.table(['', 'Chips', 'Mult', ...(coins ? ['Coins'] : []), 'Score'], [row('Without', a), row('With', b)]),
        coins && more < 0 ? h('p', null, h('b', { class: 'gw-rg-up' }, '+' + plural((b.coins || 0) - (a.coins || 0), 'coin')), `, for ${fmt(-more)} less score`)
        : more ? h('p', null, h('b', { class: 'gw-rg-up' }, (more > 0 ? '+' : '-') + fmt(Math.abs(more))), times >= 1.05 ? `, ${Math.round(times * 100) / 100} times the score` : '') : null);
    },
    lines: (l) => h('ol', { class: 'gw-list' }, l.map((x) => h('li', null, x))),
    coin: () => h('i', { class: 'gw-rg-coin' }),
    /** Coins in a row: n of them, and `plus` more in a brighter ring. */
    coins: (n, plus = 0) => h('div', { class: 'gw-rg-coins', 'data-pic': 'coins', role: 'img', 'aria-label': n + plus + ' coins' }, Array.from({ length: n + plus }, (_, i) => h('i', { class: 'gw-rg-coin' + (i >= n ? ' is-plus' : '') }))),
    /** So many of something: n in a row, and `plus` more. draw(i): one of them (none: a plain dot). */
    many: (n, plus, draw, cls) => h('div', { class: 'gw-rg-many ' + (cls || ''), 'data-pic': 'many', role: 'img', 'aria-label': plus ? `${n}, and ${plus} more` : String(n) }, Array.from({ length: n + plus }, (_, i) => h('span', { class: i >= n ? 'is-plus' : '' }, draw ? draw(i) : h('i', { class: 'gw-rg-dot' })))),
    stars: (n) => h('div', { class: 'gw-rg-stars', 'data-pic': 'stars', role: 'img', 'aria-label': n + ' stars' }, Array.from({ length: n }, () => h('span', null, '★'))),
    /** Bars to compare numbers with: [{ name, n, href, now, say: the number’s words }] */
    bars: (rows, say = (n) => fmt(n)) => {
      const top = Math.max(...rows.map((r) => r.n));
      return h('div', { class: 'gw-rg-bars' + (rows.some((r) => r.say) ? ' is-wide' : ''), 'data-pic': 'bars' }, rows.map((r) => h(r.href ? 'a' : 'div', { class: 'gw-rg-bar' + (r.now ? ' is-now' : ''), href: r.href || null }, h('span', { class: 'gw-rg-barnm' }, r.name), h('span', { class: 'gw-rg-barbox' }, h('i', { style: `width:${Math.max(1, r.n / top * 100).toFixed(1)}%${r.color ? ';background:' + r.color : ''}` })), h('span', { class: 'gw-rg-barn' }, r.say || say(r.n)))));
    },
    /** How much of a level's target a score is. */
    meter: (score, target) => h('div', { class: 'gw-rg-meter' + (score >= target ? ' is-full' : ''), 'data-pic': 'meter', role: 'img', 'aria-label': `${fmt(score)} of ${fmt(target)}` }, h('i', { style: `width:${Math.min(100, score / target * 100).toFixed(1)}%` }), h('span', null, `${fmt(score)} / ${fmt(target)}`)),
    fig: (art, cap, cls) => h('figure', { class: 'gw-rg-fig ' + (cls || '') }, art, cap ? h('figcaption', null, cap) : null),
    figs: (...l) => h('div', { class: 'gw-rg-figs' }, l),
    p: (...t) => h('p', null, t),
    /** What shows a charm at work, with the charm’s own picture beside it (where the game has one). */
    dress: (id, art) => (P.badge ? h('div', { class: 'gw-rg-dress' }, P.badge(id), art) : art),
    charmDot: () => h('span', { class: 'gw-rg-charm', 'data-pic': 'charm' }, '✦'),
    /** The shop as it stands after a level: three offers, drawn. offer(o) -> { name, text, art, href }. In a tile, which is a link itself: only their pictures and prices. */
    shop: (seed, offer, big) => {
      const S = E.create(seed); S.phase = 'shop'; S.coins = 99; E.act(S, { t: 'reroll' });
      return h('div', { class: 'gw-rg-shop' + (big ? '' : ' small'), 'data-pic': 'shop' }, S.offers.map((o) => { const x = offer(o); return h(big ? 'a' : 'span', { class: 'gw-rg-offer', href: big ? x.href : null }, h('span', { class: 'gw-rg-offart' }, x.art), h('span', { class: 'gw-rg-offtxt' }, h('b', null, x.name), x.text), h('span', { class: 'gw-rg-price' }, o.price)); }));
    },
    /** Piggy Bank: the coins you hold, and what they pay. */
    piggy: (big) => h('div', { class: 'gw-rg-piggy' }, P.coins(big ? 15 : 10, big ? 3 : 2)),
    piggyBody: () => K.sect('What it pays', 'It counts the coins you hold as the level is cleared, before the level pays you.', K.table(['Coins you hold', 'Piggy Bank pays'], [0, 5, 10, 15, 20, 25, 40].map((n) => [String(n), Math.min(5, Math.floor(n / 5)) ? '+' + Math.min(5, Math.floor(n / 5)) : 'nothing']))),
  };
  return P;
}

const DOES = { mult: 'More Mult', chips: 'More Chips', more: 'More to play with', coins: 'More coins', read: 'Reading the wall' };

export function runGame(spec) {
  const { E, U, id: game } = spec, at = (...p) => ['#/' + game, ...p.map((x) => encodeURIComponent(x))].join('/');
  let K = null, P = null, up = null;
  const S = {};
  const name1 = (l) => 'Level ' + l;

  // ---------- the levels (the same page in every one of these games)
  const L = spec.levels, count = (l) => (typeof L.count === 'function' ? L.count(l) : L.count);
  const goals = (l) => (L.targets ? L.targets(l) : [E.TARGETS[l - 1]]), top = (l) => Math.max(...goals(l)), range = (l, f) => { const lo = f(Math.min(...goals(l))), hi = f(top(l)); return lo === hi ? lo : lo + ' to ' + hi; }, target = (l) => range(l, E.fmt);
  const climb = (now) => P.bars(E.TARGETS.map((t, i) => ({ name: name1(i + 1), n: top(i + 1), say: target(i + 1), now: i + 1 === now, href: at('levels', String(i + 1)) })));
  const levels = {
    label: 'Levels', kind: 'Level', short: L.short || `${E.LEVELS} targets, each higher than the last.`, sub: `A run is ${E.LEVELS} levels. Reach a level’s target before your ${L.each} run out, or the run is over.`, grid: 'scenes',
    items: E.TARGETS.map((t, i) => ({ id: String(i + 1), name: name1(i + 1), text: `Reach ${target(i + 1)}. ${L.text(i + 1)}`, l: i + 1, icon: numSvg(i + 1) })),
    art: (x, big) => L.art(x.l, big), cover: L.cover,
    facts: (x) => [['Target', target(x.l)], [`From each of ${count(x.l)} ${L.each}`, `${range(x.l, (t) => E.fmt(Math.ceil(t / count(x.l))))}, if you share it out`], ['Harder than the last by', x.l > 1 && goals(x.l).length === 1 && goals(x.l - 1).length === 1 ? Math.round((E.TARGETS[x.l - 1] / E.TARGETS[x.l - 2] - 1) * 100) + '%' : null], ...L.facts(x.l), ['Clearing it pays', typeof L.pay === 'function' ? L.pay(x.l) : L.pay], ['Stars', x.l === E.LEVELS ? `${E.STARS.PER_LEVEL}, and ${E.STARS.WIN} more for the whole run` : `${E.STARS.PER_LEVEL}, when the run ends`]],
    body: (x) => [...L.body(x.l), K.sect('The targets', null, climb(x.l))],
    after: () => K.sect('How the targets climb', null, climb()),
  };

  // ---------- the charms
  const C = spec.charms, charms = {
    label: 'Charms', kind: 'Charm', grid: 'scenes', short: `${Object.keys(E.CHARMS).length} rules to build a run on.`,
    sub: `A charm is a rule that holds for the rest of the run. You can carry ${E.MAX_CHARMS}, and sell one back for half its price.`,
    items: Object.values(E.CHARMS).map((c) => ({ ...c, does: C.does[c.id], ...(C.img ? { img: C.img(c.id) } : { icon: CHARM_SVG }) })),
    groups: Object.keys(DOES).filter((d) => d !== 'read' || Object.values(C.does).includes(d)).map((d) => ({ title: DOES[d], test: (x) => x.does === d })),
    sorts: [{ id: 'usual', label: 'By what they do' }, { id: 'price', label: 'By price', cmp: (a, b) => a.price - b.price || a.name.localeCompare(b.name) }, { id: 'name', label: 'By name', cmp: (a, b) => a.name.localeCompare(b.name) }],
    cover: C.cover || (() => P.many(E.MAX_CHARMS, 0, P.charmDot)),
    art: (x, big) => P.dress(x.id, x.id === 'piggy' && !C.ownPiggy ? P.piggy(big) : C.art(x, big)),
    chips: (x) => [K.chip('Charm'), K.chip(DOES[x.does]), x.rarity ? K.chip(E.RARITIES[x.rarity].name) : null].filter(Boolean),
    meta: (x) => K.plural(x.price, 'coin'),
    facts: (x) => [['Price', K.plural(x.price, 'coin')], ['Sells for', (C.sells && C.sells(x)) || K.plural(Math.floor(x.price / 2), 'coin')], ['In a shop', `About 1 shop in ${Math.round(1 / (E.OFFERS * (C.oddsOf ? C.oddsOf(x) : C.odds / Object.keys(E.CHARMS).length)))}, until you have it`], ...(C.facts ? C.facts(x) : [])],
    body: (x) => (x.id === 'piggy' && !C.ownPiggy ? [P.piggyBody()] : C.body(x)),
  };

  for (const [id, s] of Object.entries(spec.sections)) S[id] = s === 'levels' ? levels : s === 'charms' ? charms : s;
  const get = (s, id) => S[s].items.find((x) => x.id === id);
  const tile = (s) => (x) => K.tile({ href: K.at(s, x.id), id: x.id, cls: S[s].grid === 'scenes' || S[s].grid === 'scenes two' ? 'scn' : S[s].cls || '', art: S[s].art(x, false), name: x.name, meta: S[s].meta ? S[s].meta(x) : null, text: x.text });

  function overview() {
    K.put('', [
      K.hero({ title: spec.name, lead: spec.lead, art: `/site/og/${game}.jpg`, links: [[K.at('rules'), 'How it plays'], [K.at('charms'), 'Charms']] }),
      K.index(Object.keys(S).map((s) => ({ href: K.at(s), name: S[s].label, n: S[s].items.length, text: S[s].short, art: S[s].cover ? S[s].cover() : S[s].art(S[s].items[0], false) }))),
      ...spec.overview(),
    ]);
  }
  function list(s) {
    const X = S[s], gal = { path: s, title: X.label, sub: X.sub, items: X.items, name: (x) => x.name, text: (x) => x.text || '', tile: tile(s), grid: X.grid, groups: X.groups, filters: X.filters, sorts: X.sorts, lead: X.top ? X.top() : null };
    K.gallery(gal);
    if (X.after) document.querySelector('#content > .gw').append(X.after());
  }
  function one(s, id) {
    const X = S[s], x = get(s, id);
    if (!x) return K.notFound();
    const i = X.items.indexOf(x), rest = X.more === false ? [] : X.items.filter((y) => y !== x && (!x.does || y.does === x.does));
    return K.page({ section: s, sectionName: X.label, title: x.name, chips: X.chips ? X.chips(x) : [K.chip(X.kind)], lead: X.lead ? X.lead(x) : x.text, art: X.art(x, true), facts: X.facts ? X.facts(x) : null,
      body: [...(X.body ? X.body(x) : []), rest.length && X.grid !== 'scenes two' ? K.sect(x.does ? `Others: ${DOES[x.does].toLowerCase()}` : `More ${X.label.toLowerCase()}`, null, K.grid(X.grid, rest.slice(0, 8).map(tile(s)))) : null],
      ...K.beside(X.items, i, (y) => K.at(s, y.id), (y) => y.name) });
  }

  let FOUND = null;
  return {
    async view(lent, [section, id]) {
      if (!K) { K = makeKit(lent, { id: game, name: spec.name, play: `/${game}/`, tabs: Object.entries(S).map(([s, x]) => [s, x.label]) }); P = parts(K, E); if (C.badge) P.badge = P.charmDot = C.badge; U.K = K; U.P = P; }
      if (!up) up = Promise.all([spec.css ? css(spec.css) : null, document.fonts ? document.fonts.load('16px m6x11').catch(() => {}) : null]);
      await up;
      return () => (!section ? overview() : !Object.hasOwn(S, section) ? K.notFound() : id ? one(section, id) : list(section));
    },
    search() {
      return (FOUND = FOUND || Object.entries(S).flatMap(([s, X]) => X.items.map((x) => ({ name: s === 'levels' ? `${spec.name}: ${x.name}` : x.name, text: x.text || '', kind: X.kind, href: at(s, x.id), img: x.img ? x.img : x.icon ? svgUrl(x.icon) : `/site/og/${game}.jpg` }))));
    },
    PAGES: Object.fromEntries(Object.entries(S).map(([s, X]) => [s, X.items.map((x) => x.id)])),
    undrawn: () => Object.entries(S).flatMap(([s, X]) => X.items.filter((x) => X.drawn && !X.drawn(x)).map((x) => s + '/' + x.id)),
  };
}

/**
 * The rules all four have: { id, name, text, art(big), facts(), body() }. o: { seed: a shop worth showing, offer(o): an offer drawn,
 * leftover: what a level pays besides its 4 coins, start: the coins a run begins with, kinds: [[name, odds, href]], charmArt(charm) }
 */
export const sharedRules = (E, U, o) => [
  { id: 'shop', name: 'The shop', text: `After each level you clear, the shop has ${E.OFFERS} offers.`, art: (big) => U.P.shop(o.seed, o.offer, big),
    facts: () => [['Offers', E.OFFERS], ['A reroll costs', `${E.REROLL} coins, and 1 more each time in the same shop`], ['You begin a run with', plural(o.start, 'coin')]],
    body: () => [U.K.sect('What an offer can be', 'Each is drawn on its own. A charm you hold is never offered again.', U.P.bars(o.kinds.map(([name, n, href]) => ({ name, n, href })), (n) => Math.round(n * 100) + '%')),
      U.K.sect('Three more shops', null, U.P.figs([1, 2, 3].map((i) => U.P.fig(U.P.shop(o.seed + i, o.offer, true)))))] },
  { id: 'coins', name: 'Coins', text: `Clearing a level pays 4 coins, and ${o.leftover}.`, art: () => U.P.coins(4, 4),
    facts: () => [['You begin a run with', plural(o.start, 'coin')], ['Clearing a level', '4 coins'], ['Besides', cap1(o.leftover)], ['Selling a charm', 'Half its price'], ...(o.coinFacts || [])],
    body: () => [U.K.sect('What the charms cost', null, U.P.bars(Object.values(E.CHARMS).map((c) => ({ name: c.name, n: c.price, href: U.K.at('charms', c.id), color: '#b48f34' }))))] },
  { id: 'charms', name: 'Holding charms', text: `A charm is a rule that holds for the rest of the run. You can carry ${E.MAX_CHARMS}.`, art: () => U.P.many(E.MAX_CHARMS, 0, U.P.charmDot),
    facts: () => [['You can carry', E.MAX_CHARMS], ['There are', Object.keys(E.CHARMS).length], ['No room?', 'Sell one in the shop, for half its price']],
    body: () => [U.K.sect('All of them', null, U.K.grid('scenes', Object.values(E.CHARMS).map((c) => U.K.tile({ href: U.K.at('charms', c.id), cls: 'scn', art: U.P.dress(c.id, c.id === 'piggy' && !o.ownPiggy ? U.P.piggy(false) : o.charmArt(c, false)), name: c.name, text: c.text }))))] },
  { id: 'stars', name: 'Stars', text: `A run pays the site’s stars when it ends: ${E.STARS.PER_LEVEL} for each level cleared, and ${E.STARS.WIN} more for all ${E.LEVELS}.`, art: () => U.P.stars(E.STARS.PER_LEVEL),
    facts: () => [['Each level cleared', plural(E.STARS.PER_LEVEL, 'star')], ['All ' + E.LEVELS, `${E.STARS.WIN} more`], ['A whole run', `${E.LEVELS * E.STARS.PER_LEVEL + E.STARS.WIN} stars`], ['If you lose', 'You are still paid for the levels you cleared']],
    body: () => [U.K.sect('What a run pays', null, U.P.bars(Array.from({ length: E.LEVELS }, (_, i) => ({ name: i + 1 < E.LEVELS ? plural(i + 1, 'level') : 'All ' + E.LEVELS, n: (i + 1) * E.STARS.PER_LEVEL + (i + 1 === E.LEVELS ? E.STARS.WIN : 0), color: '#f3b958' }))))] },
];
/** The section of the rules. */
export const rulesSection = (items) => ({ label: 'Rules', kind: 'Rule', short: 'How a run goes, a rule at a time.', sub: 'How a run goes, a rule at a time.', grid: 'scenes', items, art: (x, big) => x.art(big), facts: (x) => (x.facts ? x.facts() : null), body: (x) => (x.body ? x.body() : []) });
