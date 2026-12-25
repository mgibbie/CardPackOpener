// kit.js — what every GAME WIKI is built from (designwiki/games/<game>.js; the registry GAME_WIKIS is in ../app.js).
// The owner, 2026-12-25: "Many games have no info on the wiki ... every Pokemon, relic, & card has its own wiki page ...
// Make sure we use images whenever possible I don't want to check the wiki and find all text and missing images."
// So a game's pages are drawn from the game's OWN modules (they cannot drift), every tile and every page carries a picture,
// and a picture that will not load shows as a lettered block (.gw-noimg), which the wiki's tests refuse.
//
//   const K = makeKit(W, { id: 'pokespire', name: 'Pokespire', play: '/pokespire/', tabs: [['cards', 'Cards'], …] });
//   W: what app.js lends (h, content, mmPager, notFound, CB, DB, typeChip).

/** Lower case without accents: "Pokémon" is found by "pokemon". */
export const plain = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const cap1 = (s) => { const t = String(s || ''); return t.charAt(0).toUpperCase() + t.slice(1); };
export const plural = (n, one, many) => n.toLocaleString('en-US') + ' ' + (n === 1 ? one : many || one + 's');

// ---------------------------------------------------------------- where a page was left (Back goes to the same place)
const SPOTS = new Map();   // history entry -> { y, n }: how far it was scrolled and how many tiles were drawn
let spotKey = null, spotN = null, spotSeq = 0;
if (typeof window !== 'undefined') {
  window.addEventListener('scroll', () => { if (spotKey) SPOTS.set(spotKey, { y: window.scrollY, n: spotN ? spotN() : 0 }); }, { passive: true });
  // (popstate comes before hashchange: from here until the new page is drawn, a scroll belongs to neither entry)
  window.addEventListener('popstate', () => { spotKey = null; });
}

const loadedCss = new Map();
/** A game's own style sheet, once. */
export function css(href) {
  if (!loadedCss.has(href)) loadedCss.set(href, new Promise((ok) => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = l.onerror = () => ok(); document.head.append(l);
  }));
  return loadedCss.get(href);
}

export function makeKit(W, game) {
  const { h, content, mmPager, notFound } = W;
  const base = '#/' + game.id;
  const at = (...p) => [base, ...p.map((x) => encodeURIComponent(x))].join('/');
  let shownFor = '';

  // -------------------------------------------------------------- pictures
  /** The block that stands where a picture could not be loaded. */
  const noImg = (alt, cls) => h('span', { class: 'gw-noimg ' + (cls || ''), role: 'img', 'aria-label': alt }, String(alt || '?').slice(0, 2));
  /** A picture. cls: gw-pix = pixel art, drawn with hard edges. */
  const pic = (src, alt, cls = 'gw-pix') => (src
    ? h('img', { class: cls, src, alt: alt || '', loading: 'lazy', decoding: 'async', onerror: (e) => e.target.replaceWith(noImg(alt, cls)) })
    : noImg(alt, cls));
  /** Markup from the game's own drawing code (an SVG, a card), as a node. */
  const raw = (html, cls) => h('div', { class: cls || 'gw-raw', html });

  // -------------------------------------------------------------- putting a page up
  /** Replace the page. o.n(): how many tiles are drawn now (kept for Back); o.section lights the game's tab. */
  function put(section, nodes, o = {}) {
    shownFor = location.hash;
    spotKey = null;
    content.replaceChildren(h('div', { class: 'gw gw-' + game.id, 'data-at': location.hash }, tabs(section), ...nodes));
    const st = history.state, back = st && st.gw && SPOTS.get(st.gw);
    const key = (st && st.gw) || 'g' + Date.now().toString(36) + (++spotSeq);
    if (!st || !st.gw) history.replaceState({ ...(st || {}), gw: key }, '');
    document.title = (o.title ? o.title + ' · ' : '') + game.name + ' · Magepunk Design Wiki';
    if (o.after) o.after();
    const y = back ? back.y : 0;
    const go = () => { window.scrollTo(0, y); spotKey = key; spotN = o.n || null; };
    go();
    if (y) requestAnimationFrame(() => { if (shownFor === location.hash) go(); });
  }
  /** How many tiles this history entry had drawn when it was left (0: it is new). */
  const wasDrawn = () => { const st = history.state, s = st && st.gw && SPOTS.get(st.gw); return s ? s.n || 0 : 0; };
  const here = () => { const [p, q] = location.hash.slice(1).split('?'); return { path: '#' + p, q: new URLSearchParams(q || '') }; };

  const tabs = (section) => h('nav', { class: 'gw-tabs', 'aria-label': game.name + ' pages' },
    [['', 'Overview'], ...game.tabs].map(([id, name]) => h('a', { class: 'bal-btn bal-sm ' + (id === (section || '') ? 'bal-red' : 'bal-grey'), href: id ? at(id) : base, 'aria-current': id === (section || '') ? 'page' : null }, name)));

  // -------------------------------------------------------------- pieces
  /** The top of a game's overview: its picture, what it is, and the way in. (Not a <header>: the wiki's own one is pinned to the top of the window.) */
  const hero = ({ title, lead, art, links = [] }) => h('div', { class: 'gw-hero' },
    h('div', { class: 'gw-hero-txt' }, h('h1', null, title), h('p', null, lead),
      h('p', { class: 'gw-hero-go' }, h('a', { class: 'bal-btn bal-green', href: game.play, 'data-sfx': 'select' }, 'Play ' + game.name), links.map(([href, name]) => [' ', h('a', { class: 'bal-btn bal-blue', href }, name)]))),
    art ? h('div', { class: 'gw-hero-art' }, pic(art, title, 'gw-photo')) : null);
  const heading = (title, sub, count) => h('div', { class: 'gallery-heading' }, h('div', null, h('h1', null, title), sub ? h('p', { class: 'muted' }, sub) : null), count || null);
  /** A part of a page. */
  const sect = (title, sub, ...kids) => { const list = kids.flat(Infinity).filter((k) => k != null); return list.length ? h('section', { class: 'gw-sect' }, h('h2', null, title), sub ? h('p', { class: 'muted gw-sub' }, sub) : null, list) : null; };
  /** Two columns: what, and its value (rows with no value are left out). */
  const facts = (rows) => h('table', { class: 'gw-facts' }, h('tbody', null, rows.filter((r) => r && r[1] != null && r[1] !== '').map(([k, v]) => h('tr', null, h('th', null, k), h('td', null, v)))));
  const table = (head, rows, cls) => h('div', { class: 'gw-scroll' }, h('table', { class: 'gw-table ' + (cls || '') }, h('thead', null, h('tr', null, head.map((x) => h('th', null, x)))), h('tbody', null, rows.map((r) => h('tr', null, r.map((c) => h('td', null, c)))))));
  const chip = (text, cls) => h('span', { class: 'chip ' + (cls || 'tag') }, text);
  const link = (href, text) => h('a', { href }, text);
  /** The index of a game: one big tile a section, each with a cover picture. */
  const index = (list) => h('div', { class: 'gw-index' }, list.map((x) => h('a', { class: 'gw-idx', href: x.href },
    h('span', { class: 'gw-idx-art' }, x.art), h('span', { class: 'gw-idx-txt' }, h('b', null, x.name, x.n != null ? [' ', h('span', { class: 'num' }, x.n.toLocaleString('en-US'))] : null), h('span', { class: 'muted' }, x.text)))));
  /** A tile: a picture, a name, and small print. */
  const tile = ({ href, art, name, meta, text, cls, id }) => h(href ? 'a' : 'div', { class: 'gw-tile ' + (cls || ''), href: href || null, 'data-id': id || null },
    h('span', { class: 'gw-art' }, art), h('span', { class: 'gw-txt' }, h('b', { class: 'gw-nm' }, name), meta ? h('span', { class: 'gw-meta' }, meta) : null, text ? h('span', { class: 'gw-say' }, text) : null));
  const grid = (cls, ...kids) => h('div', { class: 'gw-grid ' + (cls || '') }, kids);
  /** A long list, cut short with a button that shows the rest. */
  function capped(list, draw, cls, cap = 48) {
    const box = grid(cls, list.slice(0, cap).map(draw));
    if (list.length <= cap) return box;
    const b = h('button', { type: 'button', class: 'bal-btn bal-blue gw-all' }, 'Show all ' + list.length.toLocaleString('en-US'));
    b.onclick = () => { box.append(...list.slice(cap).map(draw)); b.remove(); };
    return h('div', null, box, b);
  }

  // -------------------------------------------------------------- a gallery: every one of something, to search and filter
  /**
   * o: { path, title, sub, items, text(it), name(it), tile(it), grid, filters: [{ id, label, options: [[value, label]], test(it, value) }],
   *      sorts: [{ id, label, cmp }] (the first is the usual one), groups: [{ title, sub, test(it) }] (in the usual order only) }
   * What is chosen lives in the address, so a filtered list can be sent to a friend and Back finds it again.
   */
  function gallery(o) {
    const { q } = here(), sorts = o.sorts || [], filters = o.filters || [];
    const text = new Map(o.items.map((it) => [it, plain(o.text ? o.text(it) : '')])), names = new Map(o.items.map((it) => [it, plain(o.name(it))]));
    const nEl = document.createTextNode(''), count = h('div', { class: 'result-count' }, nEl, h('span', null, ' of ' + o.items.length.toLocaleString('en-US')));
    const box = h('input', { type: 'search', class: 'gw-q', placeholder: 'Search ' + o.title.toLowerCase() + '…', 'aria-label': 'Search ' + o.title, value: q.get('q') || '' });
    const pick = (id, label, options, on) => { const s = h('select', { 'aria-label': label, 'data-f': id }, options.map(([v, t]) => h('option', { value: v }, t))); s.value = options.some(([v]) => String(v) === on) ? on : options[0][0]; return s; };
    const sel = filters.map((f) => pick(f.id, f.label, [['', f.label], ...f.options], q.get(f.id) || ''));
    const sortSel = sorts.length > 1 ? pick('sort', 'Order', sorts.map((s) => [s.id, s.label]), q.get('sort') || '') : null;
    const body = h('div', { class: 'gw-body' });
    let pager = null, slots = [], timer = 0;
    const drawn = () => slots.reduce((n, s) => n + (s.n || 0), 0);
    const draw = (first) => {
      if (pager) pager.stop();
      const words = plain(box.value).split(/\s+/).filter(Boolean), sort = sorts.find((s) => sortSel && s.id === sortSel.value) || sorts[0];
      let list = o.items.filter((it) => filters.every((f, i) => !sel[i].value || f.test(it, sel[i].value)) && words.every((w) => names.get(it).includes(w) || text.get(it).includes(w)));
      if (sort && sort.cmp) list = list.slice().sort(sort.cmp);
      const all = plain(box.value).trim(), rank = (it) => { const n = names.get(it); return n === all ? 0 : n.startsWith(all) ? 1 : n.includes(all) ? 2 : 3; };
      if (all) list = list.map((it, i) => [rank(it), i, it]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((r) => r[2]);
      nEl.data = list.length.toLocaleString('en-US');
      const groups = o.groups && !all && (!sort || sort === sorts[0]) ? o.groups : [{ test: () => true }];
      slots = [];
      const nodes = [], left = new Set(list);
      for (const g of groups) {
        const mine = list.filter((it) => left.has(it) && g.test(it));
        if (!mine.length) continue;
        mine.forEach((it) => left.delete(it));
        const wrap = grid(o.grid), head = g.title ? h('h2', { class: 'gw-ghead' }, g.title, ' ', h('span', { class: 'num' }, mine.length.toLocaleString('en-US'))) : null, sub = g.sub ? h('p', { class: 'muted gw-sub' }, g.sub) : null;
        slots.push({ wrap, items: mine, draw: o.tile, show: [head, sub].filter(Boolean) });
        nodes.push(...[head, sub, wrap].filter(Boolean));
      }
      const mark = location.hash.slice(1).split('?')[0];
      pager = mmPager(slots, first || 0, () => location.hash.slice(1).split('?')[0] === mark);
      body.replaceChildren(...(list.length ? nodes : [h('p', { class: 'muted' }, 'Nothing here matches.')]), pager.foot);
      pager.start();
    };
    const keep = () => {
      const p = new URLSearchParams();
      if (box.value.trim()) p.set('q', box.value.trim());
      filters.forEach((f, i) => { if (sel[i].value) p.set(f.id, sel[i].value); });
      if (sortSel && sortSel.value !== sorts[0].id) p.set('sort', sortSel.value);
      const s = p.toString();
      history.replaceState(history.state, '', here().path + (s ? '?' + s : ''));
      shownFor = location.hash;
      draw(0);
    };
    box.oninput = () => { clearTimeout(timer); const was = here().path; timer = setTimeout(() => { if (here().path === was) keep(); }, 120); };
    for (const s of [...sel, sortSel].filter(Boolean)) s.onchange = keep;
    draw(wasDrawn());
    put(o.path, [heading(o.title, o.sub, count), o.lead || null, h('div', { class: 'gw-filters' }, box, sel, sortSel), body].filter(Boolean), { title: o.title, n: drawn });
  }

  // -------------------------------------------------------------- one thing's own page
  /** o: { section, sectionName, title, chips, lead, art, facts, body: [sections], prev, next: { href, name } } */
  function page(o) {
    const step = (x, cls, arrow) => (x ? h('a', { class: 'bal-btn bal-sm bal-grey ' + cls, href: x.href }, arrow === '<' ? '◀ ' : '', x.name, arrow === '>' ? ' ▶' : '') : h('span'));
    put(o.section, [
      h('p', { class: 'gw-crumbs muted' }, link(base, game.name), ' › ', o.sectionName ? [link(at(o.section), o.sectionName), ' › '] : null, o.title),
      h('div', { class: 'gw-page' }, o.art ? h('div', { class: 'gw-page-art' }, o.art) : null,
        h('div', { class: 'gw-page-info' }, h('h1', null, o.title), o.chips ? h('p', { class: 'gw-chips' }, o.chips) : null, o.lead ? (o.lead.nodeType ? o.lead : h('p', { class: 'gw-lead' }, o.lead)) : null, o.facts ? facts(o.facts) : null)),
      ...(o.body || []).filter(Boolean),
      o.prev || o.next ? h('nav', { class: 'gw-steps', 'aria-label': 'The ones beside it' }, step(o.prev, 'gw-prev', '<'), step(o.next, 'gw-next', '>')) : null,
    ].filter(Boolean), { title: o.title, after: o.after });
  }
  /** The ones before and after `id` in a list, for page()'s prev / next. */
  const beside = (list, i, href, name) => ({ prev: i > 0 ? { href: href(list[i - 1]), name: name(list[i - 1]) } : null, next: i >= 0 && i < list.length - 1 ? { href: href(list[i + 1]), name: name(list[i + 1]) } : null });

  return { h, W, at, base, pic, noImg, raw, put, here, hero, heading, sect, facts, table, chip, link, index, tile, grid, capped, gallery, page, beside, notFound, plural, cap1 };
}
