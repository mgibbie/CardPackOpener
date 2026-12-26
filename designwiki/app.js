'use strict';
// cache-busting: the ?v=… on this script's own URL is propagated to every
// sub-resource we load (data, cardart, keywords) so bumping the version in
// index.html forces clients onto fresh code+data with no manual hard-refresh.
const CB = (() => { try { return new URL(document.currentScript.src).search; } catch (e) { return ''; } })();
// Static, read-only design wiki. Data is served as flat JSON from ./data/.
// Designers change content by editing designwiki/data/*.json in the repo.
const DB = {};
const content = document.getElementById('content');
const statusEl = document.getElementById('status');
const searchEl = document.getElementById('search');
let abilityByName = {};

const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const titleCase = s => String(s || '').replace(/[_-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    if (k === 'class') e.className = attrs[k];
    else if (k === 'html') e.innerHTML = attrs[k];
    else if (k.startsWith('on')) e[k] = attrs[k];
    else if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  }
  // (flattened all the way: a nested list of nodes — [' Add-ons: ', list.map(x => [', ', link])] — must
  // append its nodes, not print the array's toString "…,https://…" as text)
  for (const kid of kids.flat(Infinity)) if (kid != null) e.append(kid.nodeType ? kid : document.createTextNode(kid));
  return e;
}
const typesArr = v => Array.isArray(v) ? v : (v && typeof v === 'object' ? Object.values(v) : []);
const typeChip = t => h('span', { class: 'chip t-' + t }, t);
const pkLink = id => DB.pokemon[id] ? h('a', { href: '#/pokemon/' + id, class: 'species-link' }, DB.pokemon[id].name) : h('span', null, id || '?');
const spriteImg = p => p && p.sprite ? h('img', { class: 'sprite', src: 'sprites/' + p.sprite, alt: p.name, onerror: e => e.target.remove() }) : null;
const byName = (a, b) => String(a.name).localeCompare(String(b.name));
// dex label: national number for standard mons, ✦ for custom/fakémon (negative id)
const dexLabel = p => (p.num != null && p.num > 0) ? '#' + String(p.num).padStart(4, '0') : '✦';
// Dex order: national dex (positive nums) first, custom mons (negative ids) after.
const dexKey = n => n == null ? 2e9 : (n > 0 ? n : 1e9 - n);
const byDex = (a, b) => dexKey(a.num) - dexKey(b.num);
// Encounters are stored as raw game slots; aggregate by species for display.
function aggSlots(enc) {
  if (enc.mons) return enc.mons; // legacy pre-aggregated data
  const m = new Map();
  for (const s of enc.slots || []) {
    const a = m.get(s.species);
    if (a) { a.minLevel = Math.min(a.minLevel, s.minLevel); a.maxLevel = Math.max(a.maxLevel, s.maxLevel); a.weight += s.weight; }
    else m.set(s.species, { species: s.species, minLevel: s.minLevel, maxLevel: s.maxLevel, weight: s.weight });
  }
  return [...m.values()].sort((a, b) => b.weight - a.weight);
}
const mvLink = id => DB.moves[id] ? h('a', { href: '#/moves/' + id }, DB.moves[id].name) : h('span', { class: 'muted' }, id);
const abLink = nm => { const id = abilityByName[norm(nm)]; return id ? h('a', { href: '#/abilities/' + id }, nm) : h('span', null, nm); };

function listView(file, title, items) {
  const q = norm(searchEl.value);
  const filtered = items.filter(it => norm(it.name).includes(q) || norm(it.id).includes(q));
  content.replaceChildren(
    h('h1', null, title, ' ', h('span', { class: 'num' }, '(' + filtered.length + ')')),
    h('div', { class: 'grid' }, filtered.map(it =>
      h('a', { class: 'card', href: '#/' + file + '/' + it.id },
        h('div', { class: 'nm' }, it.num != null ? h('span', { class: 'num' }, '#' + it.num + ' ') : null, it.name),
        it.sub ? h('div', { class: 'muted' }, it.sub) : null)))
  );
}

function kv(label, value) { return h('tr', null, h('th', null, label), h('td', null, value)); }

// National-dex style grid: sprite thumbnail + number + name + type chips.
// Standard species show their national number; custom/fakemon get a ✦.
function pokedexView() {
  const q = norm(searchEl.value);
  const list = Object.values(DB.pokemon).sort(byDex)
    .filter(p => !q || norm(p.name).includes(q) || String(p.num || '').includes(q));
  const custom = list.filter(p => (p.num || 0) < 0).length;
  content.replaceChildren(
    h('h1', null, 'Pokédex ', h('span', { class: 'num' }, '(' + list.length + ')')),
    h('p', { class: 'muted' }, 'National dex order · ' + (list.length - custom) + ' standard + ' + custom + ' custom/fakémon (✦). Click any entry for full stats, abilities & moves.'),
    h('div', { class: 'dex-grid' }, list.map(p =>
      h('a', { class: 'dex-tile', href: '#/pokemon/' + p.id },
        h('div', { class: 'dex-spr' }, p.sprite
          ? h('img', { class: 'sprite', loading: 'lazy', src: 'sprites/' + p.sprite, alt: p.name, onerror: e => e.target.remove() }) : null),
        h('div', { class: 'dex-meta' },
          h('div', { class: 'num' }, dexLabel(p)),
          h('div', { class: 'nm' }, p.name),
          h('div', { class: 'dex-types' }, typesArr(p.types).map(typeChip))))))
  );
}

// Two gap-tracking pages: imported fakemon still missing sourced data.
function gapTile(p, badges) {
  return h('a', { class: 'dex-tile', href: '#/pokemon/' + p.id },
    h('div', { class: 'dex-spr' }, p.sprite
      ? h('img', { class: 'sprite', loading: 'lazy', src: 'sprites/' + p.sprite, alt: p.name, onerror: e => e.target.remove() }) : null),
    h('div', { class: 'dex-meta' },
      h('div', { class: 'nm' }, p.name),
      h('div', { class: 'dex-types' }, typesArr(p.types).map(typeChip)),
      h('div', { class: 'gap-badges' }, badges)));
}
// The cry worklist: species with no cry file at all, plus groups sharing one
// byte-identical recording (form-shares may be canon-fine; the fakemon batches
// are placeholders). Donor/borrowed cries were explicitly rejected — a silent
// species stays silent until it gets an ORIGINAL recording. Data comes from
// tools/gen_missing_cries.mjs --write; rerun it after adding .ogg files.
let criesPromise = null;
const loadMissingCries = () => {
  if (!criesPromise) criesPromise = fetch('data/missing_cries.json' + CB).then(r => {
    if (!r.ok) throw new Error('cry worklist unavailable');
    return r.json();
  });
  return criesPromise;
};
async function missingCriesView() {
  content.replaceChildren(h('h1', null, 'Missing Cries'), h('p', { class: 'muted' }, 'Loading the cry worklist…'));
  let data;
  try { data = await loadMissingCries(); } catch (e) {
    return content.replaceChildren(h('h1', null, 'Missing Cries'), h('p', { class: 'muted' }, 'Could not load the cry worklist.'));
  }
  if ((location.hash.slice(1).split('/').filter(Boolean))[0] !== 'missing-cries') return;
  const q = norm(searchEl.value);
  const hit = id => { const pk = DB.pokemon[id]; return pk && (!q || norm(pk.name).includes(q) || norm(id).includes(q)); };
  const missing = (data.missing || []).filter(hit);
  const groups = (data.shared || []).filter(g => g.some(hit));
  content.replaceChildren(
    h('h1', null, 'Missing Cries ', h('span', { class: 'num' },
      '(' + (data.missing || []).length + ' silent · ' + (data.shared || []).length + ' shared groups)')),
    h('p', { class: 'muted' }, 'The recording worklist. SILENT species have no cry file and stay mute until an original recording lands '
      + '(borrowed cries are not used, by design). Below them: groups of species whose files are byte-identical copies of one '
      + 'recording — regional-form shares may be fine, the fakémon batches are placeholders. Drop new recordings at '
      + 'overworld/data/sounds/cries/<id>.ogg, then rerun tools/gen_missing_cries.mjs --write.'),
    h('h2', null, 'No cry at all ', h('span', { class: 'num' }, '(' + missing.length + ')')),
    missing.length
      ? h('div', { class: 'dex-grid' }, missing.map(id => gapTile(DB.pokemon[id], [])))
      : h('p', null, q ? 'No silent species match the search.' : 'None — every species has its own recording.'),
    h('h2', null, 'Sharing one recording ', h('span', { class: 'num' }, '(' + groups.length + ' groups)')),
    ...groups.map(g => h('div', null,
      h('p', { class: 'muted' }, g.map(id => (DB.pokemon[id] || {}).name || id).join(' · ')),
      h('div', { class: 'dex-grid' }, g.filter(id => DB.pokemon[id]).map(id => gapTile(DB.pokemon[id], [])))))
  );
}

function needsTypingView() {
  const q = norm(searchEl.value);
  const list = Object.values(DB.pokemon).filter(p => p.needsType)
    .filter(p => !q || norm(p.name).includes(q)).sort(byName);
  content.replaceChildren(
    h('h1', null, 'Needs Typing ', h('span', { class: 'num' }, '(' + list.length + ')')),
    h('p', { class: 'muted' }, 'Imported fakémon whose real type was never sourced — they still carry the placeholder Grass typing (and the placeholder ability). Find their real types (e.g. on Pokéngine) to finish them.'),
    h('div', { class: 'dex-grid' }, list.map(p => gapTile(p, [h('span', { class: 'gap-badge gap-t' }, 'placeholder GRASS')])))
  );
}
function needsDataView() {
  const q = norm(searchEl.value);
  const list = Object.values(DB.pokemon).filter(p => p.needsMoves)
    .filter(p => !q || norm(p.name).includes(q)).sort(byName);
  const nMoves = list.filter(p => p.gapMoves).length, nAbil = list.filter(p => p.gapAbility).length;
  content.replaceChildren(
    h('h1', null, 'Needs Moves / Abilities ', h('span', { class: 'num' }, '(' + list.length + ')')),
    h('p', { class: 'muted' }, 'Fakémon that got a real type + stats but still need work: ' + nMoves + ' missing a real level-up moveset, ' + nAbil + ' still on the placeholder ability.'),
    h('div', { class: 'dex-grid' }, list.map(p => gapTile(p, [
      p.gapMoves ? h('span', { class: 'gap-badge gap-m' }, 'no moveset') : null,
      p.gapAbility ? h('span', { class: 'gap-badge gap-a' }, 'placeholder ability') : null
    ].filter(Boolean))))
  );
}

function pokemonDetail(id) {
  const p = DB.pokemon[id]; if (!p) return notFound();
  const stats = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
  const moveSection = (title, list) => (list && list.length) ? [
    h('h2', null, title, ' ', h('span', { class: 'num' }, '(' + list.length + ')')),
    h('div', null, list.map((m, i) => [i ? ', ' : '', mvLink(m)]).flat())
  ] : [];
  content.replaceChildren(
    h('h1', null, h('span', { class: 'num' }, dexLabel(p) + ' '), p.name),
    spriteImg(p),
    h('div', null, typesArr(p.types).map(typeChip)),
    h('div', { style: 'margin:8px 0' }, 'Abilities: ', typesArr(p.abilities).map((a, i) => [i ? ', ' : '', abLink(a)]).flat()),
    h('h2', null, 'Base Stats'),
    h('table', null, h('tbody', null, stats.map(s => {
      const v = (p.baseStats || {})[s] || 0;
      return h('tr', null, h('th', null, s.toUpperCase()), h('td', null, String(v)),
        h('td', null, h('div', { class: 'statbar' }, h('span', { style: 'width:' + Math.min(100, v / 2) + '%' }))));
    }))),
    h('h2', null, 'Level-Up Moves'),
    h('table', null, h('thead', null, h('tr', null, h('th', null, 'Lv'), h('th', null, 'Move'))),
      h('tbody', null, (p.levelUpLearnset || []).map(e => h('tr', null, h('td', null, e[0]), h('td', null, mvLink(e[1])))))),
    ...moveSection('Moves Learned by TM', p.tmMoves),
    ...moveSection('Egg Moves', p.eggMoves),
    ...moveSection('HM Moves', p.hmMoves)
  );
}

function moveDetail(id) {
  const m = DB.moves[id]; if (!m) return notFound();
  const learned = m.learnedBy || [];
  content.replaceChildren(
    h('h1', null, m.name),
    h('table', null, h('tbody', null,
      kv('Type', m.type), kv('Category', m.category), kv('Power', m.basePower ?? '—'),
      kv('Accuracy', m.accuracy ?? '—'), kv('PP', m.pp ?? '—'), kv('Priority', m.priority ?? 0))),
    h('h2', null, 'Learned by ', h('span', { class: 'num' }, '(' + learned.length + ')')),
    learned.length ? h('table', null,
      h('thead', null, h('tr', null, h('th', null, 'Pokémon'), h('th', null, 'How'))),
      h('tbody', null, learned.map(e => h('tr', null, h('td', null, pkLink(e.pokemon)), h('td', null, e.how)))))
      : h('p', { class: 'muted' }, 'Not learned by any Pokémon.')
  );
}

function abilityDetail(id) {
  const a = DB.abilities[id]; if (!a) return notFound();
  content.replaceChildren(
    h('h1', null, a.name),
    h('p', null, a.description || h('span', { class: 'muted' }, 'No description.')),
    h('h2', null, 'Pokémon with ' + a.name + ' ', h('span', { class: 'num' }, '(' + (a.pokemon || []).length + ')')),
    h('div', { class: 'grid' }, (a.pokemon || []).map(pid =>
      h('a', { class: 'card', href: '#/pokemon/' + pid }, h('div', { class: 'nm' }, (DB.pokemon[pid] || {}).name || pid))))
  );
}

function tmsView() {
  const q = norm(searchEl.value);
  const match = t => !q || norm(t.tm || '').includes(q) || norm(t.name).includes(q)
    || (t.move && norm(t.move).includes(q));
  const tms = (DB.tms.tms || []).filter(match);
  const hms = (DB.tms.hms || []).filter(match);
  const head = (first) => h('thead', null, h('tr', null,
    [first, 'Move', 'Type', 'Cat.', 'Power', 'Acc.', 'Pokémon'].map(x => h('th', null, x))));
  const row = (label, t) => {
    const m = DB.moves[t.move] || {};
    return h('tr', null,
      h('td', { class: 'num' }, t.move ? h('a', { href: '#/moves/' + t.move }, label) : label),
      h('td', null, t.move ? mvLink(t.move) : t.name),
      h('td', null, m.type ? typeChip(m.type) : '—'),
      h('td', null, m.category || '—'),
      h('td', null, m.basePower ?? '—'),
      h('td', null, m.accuracy ?? '—'),
      h('td', { class: 'num' }, String((m.learnedBy || []).length)));
  };
  content.replaceChildren(
    h('h1', null, 'TMs ', h('span', { class: 'num' }, '(' + tms.length + ')')),
    h('p', { class: 'muted' }, 'Technical Machines (Scarlet & Violet numbering, TM001–TM229). Click a move for its full learn list.'),
    h('table', null, head('TM'), h('tbody', null, tms.map(t => row(t.tm, t)))),
    hms.length ? h('h2', null, 'HMs ', h('span', { class: 'num' }, '(' + hms.length + ')')) : null,
    hms.length ? h('table', null, head('HM'),
      h('tbody', null, hms.map((t, i) => row('HM' + String(i + 1).padStart(2, '0'), t)))) : null
  );
}

function unlearnedView() {
  const q = norm(searchEl.value);
  const list = Object.values(DB.moves)
    .filter(m => !(m.learnedBy || []).length)
    .filter(m => !q || norm(m.name).includes(q))
    .sort(byName);
  content.replaceChildren(
    h('h1', null, 'Moves Not Learned by Any Mon ', h('span', { class: 'num' }, '(' + list.length + ')')),
    h('p', { class: 'muted' }, 'Moves no Pokémon can currently learn by any method (level-up, TM, egg, or HM).'),
    h('div', { class: 'grid' }, list.map(m =>
      h('a', { class: 'card', href: '#/moves/' + m.id }, h('div', { class: 'nm' }, m.name))))
  );
}

function regionView(rk) {
  const r = DB.regions[rk]; if (!r) return notFound();
  const maps = Object.values(r.maps).sort((a, b) => a.name.localeCompare(b.name));
  const blocks = maps.map(mp => {
    const encTables = (mp.encounters || []).map(enc => h('div', null,
      h('div', { class: 'muted' }, titleCase(enc.method) + (enc.rate ? ' · rate ' + enc.rate : '')),
      h('table', null,
        h('thead', null, h('tr', null, h('th', null, 'Species'), h('th', null, 'Levels'), h('th', null, 'Weight'))),
        h('tbody', null, aggSlots(enc).map(mon => h('tr', null,
          h('td', null, pkLink(mon.species)),
          h('td', null, mon.minLevel === mon.maxLevel ? String(mon.minLevel) : mon.minLevel + '–' + mon.maxLevel),
          h('td', null, String(mon.weight))))))));
    const trTable = mp.trainers.length ? h('table', null,
      h('thead', null, h('tr', null, h('th', null, 'Class'), h('th', null, 'Name'), h('th', null, 'Party'))),
      h('tbody', null, mp.trainers.map(t => h('tr', null,
        h('td', null, t.class), h('td', null, t.name),
        h('td', null, t.party.map((pm, pi) => h('span', null, pi ? ', ' : '', pkLink(pm.species), ' @' + pm.level)))))))
      : h('div', { class: 'muted' }, 'No trainers.');
    return h('div', { class: 'route' },
      h('h3', null, mp.name),
      (mp.encounters || []).length ? h('div', null, h('strong', null, 'Wild Encounters'), encTables) : null,
      h('div', null, h('strong', null, 'Trainers ', h('span', { class: 'num' }, '(' + mp.trainers.length + ')')), trTable));
  });
  content.replaceChildren(
    h('h1', null, r.label, ' ', h('span', { class: 'num' }, '(' + maps.length + ' routes/areas)')),
    h('p', { class: 'muted' }, 'Wild encounters and trainers by location.'),
    ...blocks);
}


// Card Gallery — every card in Battlecards, drawn with its real in-game face via
// the sibling battlecards/cardart.js. Card data, art, and the renderer are all
// lazy-loaded the first time a card view opens.
let cardsPromise = null, cardartPromise = null, artAuditPromise = null, artPlaceholdersPromise = null, CardArt = null, CardKw = null, kwIndex = null;
let cardClassFilter = 'all';
function loadCards() {
  if (!cardsPromise) cardsPromise = fetch('../battlecards/cards.json' + CB).then(r => r.json()).then(d => d.cards || d || []);
  return cardsPromise;
}
function loadArtAudit() {
  if (!artAuditPromise) artAuditPromise = fetch('../battlecards/art/audit-report.json' + CB).then(r => {
    if (!r.ok) throw new Error('Artwork audit unavailable');
    return r.json();
  });
  return artAuditPromise;
}
// Cards that render a reused stand-in image but still want their own authentic art.
// They live in art/index.json (so the game shows a real picture) yet must still
// surface on /missing-art. Sibling of cards.json — served by the site, not the art CDN.
function loadArtPlaceholders() {
  if (!artPlaceholdersPromise) artPlaceholdersPromise = fetch('../battlecards/art-placeholders.json' + CB)
    .then(r => r.ok ? r.json() : { cards: [] })
    .then(d => Array.isArray(d) ? d : (d.cards || []))
    .catch(() => []);
  return artPlaceholdersPromise;
}
function loadCardart() {
  // the renderer (cardart) and the keyword glossary (keywords) both live in battlecards/
  if (!cardartPromise) cardartPromise = Promise.all([
    import('../battlecards/cardart.js' + CB),
    import('../battlecards/keywords.js' + CB),
  ]).then(([a, k]) => { CardArt = a; CardKw = k; });
  return cardartPromise;
}
// dungeon-run data (starter decks + boss ladder) and the class registry
let dungeonPromise = null, classesPromise = null;
function loadDungeon() {
  if (!dungeonPromise) dungeonPromise = import('../battlecards/dungeon.js' + CB);
  return dungeonPromise;
}
function loadClasses() {
  if (!classesPromise) classesPromise = fetch('../battlecards/classes.json' + CB).then(r => r.json()).then(d => d.classes || []);
  return classesPromise;
}
// Dalaran Heist data (heroes, wings, bosses, passives + buildBossDeck)
let heistPromise = null;
function loadHeist() {
  if (!heistPromise) heistPromise = import('../battlecards/heist.js' + CB);
  return heistPromise;
}
// Tombs of Terror data (Explorers, chapters, bosses, passives + buildBossDeck)
let tombsPromise = null;
function loadTombs() {
  if (!tombsPromise) tombsPromise = import('../battlecards/tombs.js' + CB);
  return tombsPromise;
}
// Duels data (heroes, passives, hero-power map, arena draft + loot buckets + rivals)
let duelsPromise = null;
function loadDuels() {
  if (!duelsPromise) duelsPromise = import('../battlecards/duels.js' + CB);
  return duelsPromise;
}
// Lorequest data (planeswalker + boss rosters, class-of map, deck helpers)
let lorequestPromise = null;
function loadLorequest() {
  if (!lorequestPromise) lorequestPromise = import('../battlecards/lorequest.js' + CB);
  return lorequestPromise;
}
// Lorequest: Middle-earth data (hero/enemy rosters, rungs, class map, hero powers)
let middleearthPromise = null;
function loadMiddleearth() {
  if (!middleearthPromise) middleearthPromise = import('../battlecards/middleearth.js' + CB);
  return middleearthPromise;
}
// Lorequest: Sword Coast data (D&D — hero/enemy rosters, rungs, class map, hero powers)
let swordcoastPromise = null;
function loadSwordcoast() {
  if (!swordcoastPromise) swordcoastPromise = import('../battlecards/swordcoast.js' + CB);
  return swordcoastPromise;
}
// Lorequest: Final Fantasy data (FF — hero/enemy rosters, rungs, class map, hero powers)
let finalfantasyPromise = null;
function loadFinalfantasy() {
  if (!finalfantasyPromise) finalfantasyPromise = import('../battlecards/finalfantasy.js' + CB);
  return finalfantasyPromise;
}
// Lorequest: Multiverse data (Marvel — WIN-PARITY hero/villain rosters, rungs, class map, hero powers)
let multiversePromise = null;
function loadMultiverse() {
  if (!multiversePromise) multiversePromise = import('../battlecards/multiverse.js' + CB);
  return multiversePromise;
}
// build (once) an index: keyword slug -> { label, text, cards: [] } across the pool
function keywordIndex(cards) {
  if (kwIndex) return kwIndex;
  kwIndex = new Map();
  for (const c of cards) for (const k of CardKw.keywordsFor(c)) {
    const slug = norm(k.label);
    let e = kwIndex.get(slug);
    if (!e) { e = { label: k.label, text: k.text, cards: [] }; kwIndex.set(slug, e); }
    e.cards.push(c);
  }
  return kwIndex;
}
const kwChip = label => h('a', { class: 'tag-chip kw', href: '#/keyword/' + norm(label) }, label);
const cardTypeChip = type => h('a', { class: 'tag-chip type', href: '#/type/' + norm(type) }, titleCase(type || ''));
const SPELL_TYPES = new Set(['sorcery', 'instant', 'secret', 'trap']);
// a card's tribe field is a space-separated list ("Murloc Warrior" = two tribes)
const tribesOf = c => (c.tribe ? (Array.isArray(c.tribe) ? c.tribe : String(c.tribe).trim().split(/\s+/)) : []).filter(Boolean);
// one chip per tribe. A spell's tag is its SCHOOL (own page); a creature's is its
// tribe (own page) — even when the word is shared (e.g. Fire spell vs Fire tribe).
const tribeChip = (c, tribe) => SPELL_TYPES.has(c.type)
  ? h('a', { class: 'tag-chip school', href: '#/school/' + norm(tribe) }, tribe + ' Spell')
  : h('a', { class: 'tag-chip tribe', href: '#/tribe/' + norm(tribe) }, tribe);
const canonClass = c => (CardArt ? CardArt.canonClass(c.cardClass || 'neutral') : (c.cardClass || 'neutral'));
const isDualClass = c => canonClass(c).includes('__');
// uncollectible / system cards get their own filter buckets instead of a class:
// all Lands together, the five WUBRG colours (non-land), then a Generic catch-all
const SYSTEM_BUCKETS = [
  ['__land__', 'Lands'], ['__advland__', 'Advanced Lands'],
  ['__generic__', 'Generic'],
  ['__plane__', 'Planes'], ['__excavate__', 'Excavate'], ['__appendage__', 'Appendages'],
];
const SYSTEM_KEYS = new Set(SYSTEM_BUCKETS.map(b => b[0]));
// WUBRG is independent of class: multicolour cards belong to every matching
// colour category, and every colour can be filtered or opened from a card page.
const CARD_COLORS = [['W', 'White'], ['U', 'Blue'], ['B', 'Black'], ['R', 'Red'], ['G', 'Green'], ['C', 'Colorless']];
const COLOR_NAMES = Object.fromEntries(CARD_COLORS);
const colorsOf = c => Array.isArray(c.colors) ? c.colors : (c.colors ? String(c.colors).split('').filter(Boolean) : []);
// Lands retain their mana-production data, but are colorless for card
// categorization and belong only to the Lands section.
const categoryColorsOf = c => c.type === 'land' ? [] : colorsOf(c);
const displayColorsOf = c => c.type === 'land' ? ['C'] : colorsOf(c);
const colorName = code => COLOR_NAMES[code] || code;
const colorChip = (code, card) => h('a', { class: 'tag-chip color', title: colorName(code), href: card?.type === 'land' ? '#/cards?class=__land__' : '#/cards?color=' + encodeURIComponent(code) }, manaSym(code, 13), ' ', colorName(code));
// small WUBRG(C) mana pips for the Land Pools views
const COLOR_PIP_ORDER = ['W', 'U', 'B', 'R', 'G', 'C'];
// authentic MTG mana symbols (Andrew Gioia's Mana font — loaded in index.html), not plain colour dots
const MS_OF = { W: 'ms-w', U: 'ms-u', B: 'ms-b', R: 'ms-r', G: 'ms-g', C: 'ms-c' };
const manaSym = (code, size = 15) => h('i', { class: 'ms ms-cost ' + (MS_OF[code] || 'ms-c'), title: colorName(code), style: `font-size:${size}px;vertical-align:-2px;margin:0 1px;` });
function colorPips(cols) {
  const use = COLOR_PIP_ORDER.filter(c => (cols || []).includes(c));
  return h('span', { class: 'lp-pips' }, ...(use.length ? use : ['C']).map(c => manaSym(c)));
}
// derive a land's pool set + colour identity + tier from its taps
function landInfo(c, allCards) {
  let landSet = null;
  const cols = [];
  for (const t of (c.taps || [])) for (const e of (t.effects || [])) {
    if (e.landSet) landSet = e.landSet;
    if (e.type === 'boost' && e.color && !cols.includes(e.color)) cols.push(e.color);
  }
  const count = landSet ? allCards.filter(x => x.landSet === landSet && !x.token).length : 0;
  const isBasic = BASIC_LAND_SETS.includes(landSet);
  const tier = isBasic ? 'basic' : cols.length >= 3 ? 'three' : cols.length === 2 ? 'two' : cols.length === 1 ? 'mono' : 'colorless';
  return { id: c.id, name: c.name, landSet, colors: COLOR_PIP_ORDER.filter(x => cols.includes(x)), count, tier };
}
// theme words an advanced land can conjure (matched against a card's name) — once
let advThemes = null;
function ensureAdvThemes(cards) {
  if (advThemes) return;
  advThemes = new Set();
  for (const c of cards) if (c.type === 'land') for (const tap of (c.taps || [])) for (const e of (tap.effects || []))
    if (e.type === 'conjure-named' && e.match) advThemes.add(e.match.toLowerCase());
}
function systemBucket(c) {
  if (c.excavate) return '__excavate__'; // excavate rewards (Azerite legendaries, …)
  if (c.colossalOf) return '__appendage__'; // Colossal appendage tokens
  if (c.type === 'land') return '__land__';
  if (c.type === 'plane') return '__plane__';
  if (c.type === 'emblem') return '__generic__'; // dungeon-run treasures / emblems
  if ((c.tribe || '').split(/\s+/).includes('Token')) return '__generic__'; // Token-tribe cards (Blood/Clue/Food/Treasure)
  if (c.id === 'coin' || c.id === 'banana') return '__generic__'; // neutral token spells
  const cols = colorsOf(c);
  // Coloured paper cards remain in their normal class and are categorized by
  // the dedicated colour filter instead of being forced into one WUBRG bucket.
  if (cols.some(col => ['W', 'U', 'B', 'R', 'G'].includes(col))) return null;
  if (canonClass(c) === 'magepunk') {
    // paper system cards: ones a land conjures (name matches a theme) are Advanced
    // Lands; the rest (Blood Gem) are Generic
    const nm = (c.name || '').toLowerCase();
    if (advThemes) for (const t of advThemes) if (nm.includes(t)) return '__advland__';
    return '__generic__';
  }
  if (cols.includes('C')) return '__generic__';
  // any OTHER uncollectible (summon/conjure tokens, corrupted forms, boss
  // cards, ...) sorts under Generic instead of masquerading as a class card
  if (CardArt && CardArt.isUncollectible(c)) return '__generic__';
  return null; // an ordinary collectible card — stays under its class
}

const CARD_FILTER_DEFAULTS = {
  class: 'all', color: 'all', type: 'all', rarity: 'all', set: 'all', tribe: 'all',
  keyword: 'all', collectible: 'all', art: 'all', minCost: '', maxCost: '',
  basicLandSet: 'all', advLandSet: 'all',
  sort: 'class-cost-name', size: 'medium'
};
// Land Sets: the cards a land generates, tagged via `landSet`. The 5 basics are named; the rest
// (e.g. Abzan) are advanced. These are two browsable "lists of lists", separate from the colours.
const BASIC_LAND_SETS = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest', 'Wastes'];
let cardFilters = { ...CARD_FILTER_DEFAULTS };
let cardGalleryToken = 0;

function cardQueryParams() {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(cardFilters)) if (v !== '' && v !== CARD_FILTER_DEFAULTS[k]) p.set(k, v);
  const q = searchEl.value.trim();
  if (q) p.set('q', q);
  return p;
}
function cardQuerySuffix() {
  const q = cardQueryParams().toString();
  return q ? '?' + q : '';
}
function readCardFilters() {
  const raw = (location.hash.split('?')[1] || '');
  const p = new URLSearchParams(raw);
  cardFilters = { ...CARD_FILTER_DEFAULTS };
  for (const k of Object.keys(CARD_FILTER_DEFAULTS)) if (p.has(k)) cardFilters[k] = p.get(k);
  searchEl.value = p.get('q') || '';
}
function syncCardFilterUrl() {
  const suffix = cardQuerySuffix();
  history.replaceState(null, '', '#/cards' + suffix);
}
function setCardFilter(key, value, cards, report) {
  cardFilters[key] = value;
  syncCardFilterUrl();
  renderCards(cards, report);
}
function resetCardFilters(cards, report) {
  cardFilters = { ...CARD_FILTER_DEFAULTS };
  searchEl.value = '';
  syncCardFilterUrl();
  renderCards(cards, report);
}
function cardField(c, ...keys) {
  for (const k of keys) if (c[k] != null && c[k] !== '') return String(c[k]);
  return '';
}
function rarityRank(r) {
  return ({ free: 0, common: 1, rare: 2, epic: 3, legendary: 4, mythic: 5 })[String(r || '').toLowerCase()] ?? 9;
}
function missingArtIds(report) {
  return new Set([...(report.wikiNotFound || []), ...(report.errors || [])].map(x => x.id).filter(Boolean));
}
function uniqueSorted(values, labelFn) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => String(labelFn ? labelFn(a) : a).localeCompare(String(labelFn ? labelFn(b) : b)));
}
function filterSelect(label, key, values, cards, report, labelFn) {
  const options = [h('option', { value: 'all' }, 'Any')];
  for (const v of values) options.push(h('option', { value: v }, labelFn ? labelFn(v) : titleCase(v)));
  const select = h('select', {
    class: 'adv-select',
    onchange: e => setCardFilter(key, e.target.value, cards, report)
  }, ...options);
  select.value = cardFilters[key];
  return h('label', { class: 'adv-field' }, h('span', null, label), select);
}
function costSelect(label, key, cards, report) {
  const select = h('select', {
    class: 'adv-select cost-select',
    onchange: e => setCardFilter(key, e.target.value, cards, report)
  }, h('option', { value: '' }, 'Any'), ...Array.from({ length: 21 }, (_, n) => h('option', { value: String(n) }, String(n) + (n === 20 ? '+' : ''))));
  select.value = cardFilters[key];
  return h('label', { class: 'adv-field' }, h('span', null, label), select);
}
function activeCardFilterChips(cards, report) {
  const labels = {
    class: 'Class', color: 'Color', type: 'Type', rarity: 'Rarity', set: 'Set', tribe: 'Tribe/School',
    keyword: 'Keyword', collectible: 'Collection', art: 'Art', minCost: 'Min cost',
    maxCost: 'Max cost', basicLandSet: 'Basic Land Set', advLandSet: 'Advanced Land Set', sort: 'Sort', size: 'Size'
  };
  const chips = [];
  for (const [key, value] of Object.entries(cardFilters)) {
    if (value === '' || value === CARD_FILTER_DEFAULTS[key]) continue;
    chips.push(h('button', {
      class: 'active-filter bal-btn bal-sm',
      title: 'Remove ' + labels[key] + ' filter',
      onclick: () => setCardFilter(key, CARD_FILTER_DEFAULTS[key], cards, report)
    }, labels[key] + ': ' + (key === 'color' ? colorName(value) : titleCase(value)), ' ×'));
  }
  if (searchEl.value.trim()) chips.push(h('button', {
    class: 'active-filter bal-btn bal-sm',
    onclick: () => { searchEl.value = ''; syncCardFilterUrl(); renderCards(cards, report); }
  }, 'Search: ' + searchEl.value.trim(), ' ×'));
  return chips;
}

async function cardGalleryView() {
  content.replaceChildren(h('h1', null, 'Card Gallery'), h('p', { class: 'muted' }, 'Loading cards and filters…'));
  let cards, report;
  try {
    [cards, report] = await Promise.all([loadCards(), loadArtAudit().catch(() => ({})), loadCardart().then(() => null)]);
  } catch (e) {
    return content.replaceChildren(h('h1', null, 'Card Gallery'), h('p', { class: 'muted' }, 'Could not load the card data.'));
  }
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'cards') return;
  readCardFilters();
  renderCards(cards, report);
}
function renderCards(cards, report = {}) {
  ensureAdvThemes(cards);
  const token = ++cardGalleryToken;
  const q = norm(searchEl.value);
  const missing = missingArtIds(report);

  const counts = {}; let dual = 0;
  for (const c of cards) {
    const sb = systemBucket(c);
    if (sb) counts[sb] = (counts[sb] || 0) + 1;
    else if (isDualClass(c)) dual++;
    else { const k = canonClass(c); counts[k] = (counts[k] || 0) + 1; }
  }
  const classes = Object.keys(counts).filter(k => !k.startsWith('__')).sort((a, b) => counts[b] - counts[a]);
  const classValues = [...classes, ...(dual ? ['__dual__'] : []), ...SYSTEM_BUCKETS.filter(([k]) => counts[k]).map(([k]) => k)];
  const classLabel = v => {
    if (v === '__dual__') return 'Dual (' + dual + ')';
    const sys = SYSTEM_BUCKETS.find(([k]) => k === v);
    return (sys ? sys[1] : CardArt.classNameOf(v)) + ' (' + (counts[v] || 0) + ')';
  };
  const colorCounts = Object.fromEntries(CARD_COLORS.map(([code]) => [code, cards.filter(c => categoryColorsOf(c).includes(code)).length]));
  const colorValues = CARD_COLORS.filter(([code]) => colorCounts[code]).map(([code]) => code);
  const colorFilterLabel = code => colorName(code) + ' (' + colorCounts[code] + ')';
  const types = uniqueSorted(cards.map(c => c.type));
  const rarities = uniqueSorted(cards.map(c => c.rarity), r => String(rarityRank(r)).padStart(2, '0') + r);
  const sets = uniqueSorted(cards.map(c => cardField(c, 'set', 'cardSet', 'expansion')));
  const tribes = uniqueSorted(cards.flatMap(tribesOf));
  const keywords = uniqueSorted(cards.flatMap(c => CardKw.keywordsFor(c).map(k => k.label)));
  const basicLandSets = BASIC_LAND_SETS.filter(ls => cards.some(c => c.landSet === ls));
  const advLandSets = [...new Set(cards.map(c => c.landSet).filter(Boolean))].filter(ls => !BASIC_LAND_SETS.includes(ls)).sort();
  const landSetLabel = v => v + ' (' + cards.filter(c => c.landSet === v).length + ')';

  let list = cards.filter(c => {
    if (cardFilters.class !== 'all') {
      const sb = systemBucket(c);
      if (cardFilters.class === '__dual__' ? (sb || !isDualClass(c))
        : SYSTEM_KEYS.has(cardFilters.class) ? sb !== cardFilters.class
        : sb || canonClass(c) !== cardFilters.class) return false;
    }
    if (cardFilters.color !== 'all' && !categoryColorsOf(c).includes(cardFilters.color)) return false;
    if (cardFilters.type !== 'all' && String(c.type) !== cardFilters.type) return false;
    if (cardFilters.rarity !== 'all' && String(c.rarity) !== cardFilters.rarity) return false;
    if (cardFilters.set !== 'all' && cardField(c, 'set', 'cardSet', 'expansion') !== cardFilters.set) return false;
    if (cardFilters.basicLandSet !== 'all' && c.landSet !== cardFilters.basicLandSet) return false;
    if (cardFilters.advLandSet !== 'all' && c.landSet !== cardFilters.advLandSet) return false;
    if (cardFilters.tribe !== 'all' && !tribesOf(c).includes(cardFilters.tribe)) return false;
    if (cardFilters.keyword !== 'all' && !CardKw.keywordsFor(c).some(k => k.label === cardFilters.keyword)) return false;
    const uncollectible = CardArt.isUncollectible(c);
    if (cardFilters.collectible === 'collectible' && uncollectible) return false;
    if (cardFilters.collectible === 'uncollectible' && !uncollectible) return false;
    if (cardFilters.art === 'missing' && !missing.has(c.id)) return false;
    if (cardFilters.art === 'available' && missing.has(c.id)) return false;
    const cost = Number(c.cost || 0);
    if (cardFilters.minCost !== '' && cost < Number(cardFilters.minCost)) return false;
    if (cardFilters.maxCost !== '' && (Number(cardFilters.maxCost) === 20 ? cost < 20 : cost > Number(cardFilters.maxCost))) return false;
    if (q && ![c.name, c.id, c.cardClass, c.type, c.description, c.rarity, ...categoryColorsOf(c).flatMap(col => [col, colorName(col)]), cardField(c, 'set', 'cardSet', 'expansion'), ...tribesOf(c)]
      .some(v => norm(v).includes(q))) return false;
    return true;
  });

  const sorters = {
    name: (a, b) => String(a.name).localeCompare(String(b.name)),
    'cost-asc': (a, b) => Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name)),
    'cost-desc': (a, b) => Number(b.cost || 0) - Number(a.cost || 0) || String(a.name).localeCompare(String(b.name)),
    rarity: (a, b) => rarityRank(b.rarity) - rarityRank(a.rarity) || String(a.name).localeCompare(String(b.name)),
    attack: (a, b) => Number(b.attack || 0) - Number(a.attack || 0) || String(a.name).localeCompare(String(b.name)),
    health: (a, b) => Number(b.health || 0) - Number(a.health || 0) || String(a.name).localeCompare(String(b.name)),
    'class-cost-name': (a, b) => canonClass(a).localeCompare(canonClass(b)) || Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name))
  };
  list.sort(sorters[cardFilters.sort] || sorters['class-cost-name']);

  const panel = h('details', { class: 'advanced-filters', open: '' },
    h('summary', null, 'Filters and sorting'),
    h('div', { class: 'filter-fields' },
      filterSelect('Class', 'class', classValues, cards, report, classLabel),
      filterSelect('Color', 'color', colorValues, cards, report, colorFilterLabel),
      filterSelect('Type', 'type', types, cards, report),
      filterSelect('Rarity', 'rarity', rarities, cards, report),
      filterSelect('Set', 'set', sets, cards, report, titleCase),
      filterSelect('Basic Land Set', 'basicLandSet', basicLandSets, cards, report, landSetLabel),
      filterSelect('Advanced Land Set', 'advLandSet', advLandSets, cards, report, landSetLabel),
      filterSelect('Tribe / school', 'tribe', tribes, cards, report),
      filterSelect('Keyword', 'keyword', keywords, cards, report),
      filterSelect('Collection', 'collectible', ['collectible', 'uncollectible'], cards, report),
      filterSelect('Artwork', 'art', ['available', 'missing'], cards, report),
      costSelect('Minimum cost', 'minCost', cards, report),
      costSelect('Maximum cost', 'maxCost', cards, report),
      filterSelect('Sort by', 'sort', ['class-cost-name', 'name', 'cost-asc', 'cost-desc', 'rarity', 'attack', 'health'], cards, report, v => ({
        'class-cost-name': 'Class, cost, name', name: 'Name A–Z', 'cost-asc': 'Cost: low to high',
        'cost-desc': 'Cost: high to low', rarity: 'Rarity', attack: 'Attack', health: 'Health'
      })[v]),
      filterSelect('Card size', 'size', ['small', 'medium', 'large'], cards, report)
    ),
    h('div', { class: 'filter-actions' },
      h('button', { class: 'clear-filters bal-btn bal-red bal-sm', onclick: () => resetCardFilters(cards, report) }, 'Clear all filters'),
      h('span', { class: 'muted' }, 'The address updates automatically, so filtered views can be bookmarked or shared.')));

  const chips = activeCardFilterChips(cards, report);
  const grid = h('div', { class: 'card-grid size-' + cardFilters.size });
  const empty = h('div', { class: 'card-empty' },
    h('h2', null, 'No cards match these filters'),
    h('p', { class: 'muted' }, 'Remove a filter or clear them all to see more cards.'),
    h('button', { class: 'clear-filters bal-btn bal-red', onclick: () => resetCardFilters(cards, report) }, 'Clear all filters'));
  const CAP = 48;
  let shown = 0;
  const more = h('button', { class: 'showmore bal-btn bal-blue' });
  const renderMore = async () => {
    const batch = list.slice(shown, shown + CAP);
    await CardArt.preloadArt(batch.map(CardArt.artIdOf));
    if (token !== cardGalleryToken) return;
    grid.append(...batch.map(cardTile));
    shown += batch.length;
    if (shown >= list.length) more.remove(); else more.textContent = 'Show more (' + (list.length - shown) + ' remaining)';
  };
  more.addEventListener('click', renderMore);

  content.replaceChildren(
    h('div', { class: 'gallery-heading' },
      h('div', null, h('h1', null, 'Card Gallery'), h('p', { class: 'muted' }, 'Search rules text and combine filters across the complete Battlecards library.')),
      h('div', { class: 'result-count' }, list.length.toLocaleString(), h('span', null, ' of ' + cards.length.toLocaleString() + ' cards'))),
    panel,
    ...(chips.length ? [h('div', { class: 'active-filters' }, ...chips)] : []),
    list.length ? grid : empty,
    ...(list.length ? [more] : [])
  );
  if (list.length) renderMore();
}

// Audit-backed queue of cards whose full artwork still needs to be sourced.
async function missingArtView() {
  content.replaceChildren(h('h1', null, 'Cards Missing Art'), h('p', { class: 'muted' }, 'Loading the latest artwork audit…'));
  let cards, report, placeholders;
  try {
    // The audit report is best-effort — when every card is in index.json it can be
    // absent/empty, so a failed load must not blank the whole view. The placeholder
    // list (stand-in art that still wants its own) is the other half of the queue.
    [cards, report, placeholders] = await Promise.all([
      loadCards(),
      loadArtAudit().catch(() => ({})),
      loadCardart().then(() => loadArtPlaceholders()),
    ]);
  } catch (e) {
    return content.replaceChildren(h('h1', null, 'Cards Missing Art'), h('p', { class: 'muted' }, 'Could not load the card data.'));
  }
  if ((location.hash.slice(1).split('/').filter(Boolean))[0] !== 'missing-art') return;

  const unresolved = [...(report.wikiNotFound || []), ...(report.errors || [])];
  const placeholderIds = new Set((placeholders || []).map(p => (typeof p === 'string' ? p : p.id)).filter(Boolean));
  const ids = new Set([...unresolved.map(x => x.id).filter(Boolean), ...placeholderIds]);
  const cardsById = new Map(cards.map(c => [c.id, c]));
  const q = norm(searchEl.value);
  const list = [...ids].map(id => cardsById.get(id)).filter(Boolean)
    .filter(c => !q || norm(c.name).includes(q) || norm(c.id).includes(q) || norm(c.cardClass).includes(q) || norm(c.type).includes(q))
    .sort((a, b) => canonClass(a).localeCompare(canonClass(b)) || String(a.name).localeCompare(String(b.name)));

  await CardArt.preloadArt(list.map(CardArt.artIdOf));
  const temporary = new Set((report.errors || []).map(x => x.id)).size;
  const placeholderShown = list.filter(c => placeholderIds.has(c.id)).length;
  content.replaceChildren(
    h('h1', null, 'Cards Missing Art ', h('span', { class: 'num' }, '(' + list.length + ')')),
    h('p', { class: 'muted' }, 'Cards without their own sourced full-art image in the latest audit of ' + (report.cardCount || cards.length) + ' cards. Click a card to inspect its wiki page.'),
    ...(placeholderShown ? [h('p', { class: 'muted' }, placeholderShown + ' of these use a reused stand-in image and still want their own authentic artwork.')] : []),
    ...(temporary ? [h('p', { class: 'muted' }, temporary + ' card' + (temporary === 1 ? '' : 's') + ' could not be checked during the last audit and will be retried automatically.')] : []),
    list.length
      ? h('div', { class: 'card-grid' }, list.map(cardTile))
      : h('p', null, 'Every card currently has sourced artwork.')
  );
}

// tile = the in-game face snapshotted to an <img> (lighter than keeping live canvases)
function cardTile(c) {
  const canvas = CardArt.drawCardFace(c);
  const img = h('img', { class: 'wiki-face', src: canvas.toDataURL(), alt: c.name, loading: 'lazy' });
  return h('a', { class: 'wiki-card', href: '#/cards/' + c.id + cardQuerySuffix(), title: c.name }, img);
}
// a single card's own page: full in-game face + its details
async function cardDetail(id) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading card…'));
  let cards;
  try { [cards] = await Promise.all([loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Card'), h('p', { class: 'muted' }, 'Could not load the card data.')); }
  const c = cards.find(x => x.id === id);
  if (!c) return content.replaceChildren(h('h1', null, 'Card not found'), h('p', null, h('a', { href: '#/cards' + cardQuerySuffix() }, '← Back to filtered gallery')));
  // generated-card relations: what this card creates, and what creates it.
  // Resolved BEFORE preloading so the related faces get their real art too.
  const byId = {}; for (const x of cards) byId[x.id] = x;
  const generates = CardArt.generatedCardIds(c, byId);
  const createdBy = CardArt.createdByIds(c.id, byId);
  // preload the art each face will actually draw — a generated copy wears its
  // creator's illustration (artFrom), so preloading its own id would warm nothing
  await CardArt.preloadArt([c, ...generates.map(g => byId[g]), ...createdBy.map(g => byId[g])]
    .filter(Boolean).map(CardArt.artIdOf));
  const face = CardArt.drawCardFace(c); face.className = 'wiki-face-big';
  const stats = ['Cost ' + (c.cost ?? 0)];
  if (c.type === 'creature') stats.push((c.attack ?? '?') + ' / ' + (c.health ?? '?'));
  else if (c.type === 'weapon') stats.push(c.attack + ' attack · ' + c.durability + ' durability');
  else if (c.type === 'location') stats.push((c.durability ?? 0) + ' uses');
  else if (c.type === 'planeswalker') stats.push((c.loyalty ?? 0) + ' loyalty');
  const kws = CardKw.keywordsFor(c);
  const artCanvas = CardArt.drawArt(c); artCanvas.className = 'wiki-art-solo';
  // related cards are SHOWN, not just named: a generated token is usually
  // uncollectible, so its face is the only place its rules are readable
  const relGrid = ids => h('div', { class: 'card-grid size-small rel-grid' }, ids.map(gid => cardTile(byId[gid])));
  const metaBucket = systemBucket(c);
  const metaSystem = SYSTEM_BUCKETS.find(([key]) => key === metaBucket);
  const metaClassValue = metaSystem ? metaSystem[0] : canonClass(c);
  const metaClassLabel = metaSystem ? metaSystem[1] : CardArt.classNameOf(c.cardClass);
  const colorMeta = displayColorsOf(c).filter(code => COLOR_NAMES[code]).map((code, i) =>
    [i ? ' / ' : ' · ', h('a', { title: colorName(code), href: c.type === 'land' ? '#/cards?class=__land__' : '#/cards?color=' + encodeURIComponent(code) }, manaSym(code, 13), ' ', colorName(code))]).flat();
  content.replaceChildren(
    h('div', { class: 'card-page' },
      h('div', { class: 'card-page-face' }, face),
      h('div', { class: 'card-page-info' },
        h('h1', null, c.name),
        h('div', { class: 'card-page-meta' },
          h('a', { href: '#/cards?class=' + encodeURIComponent(metaClassValue) }, metaClassLabel),
          colorMeta,
          CardArt.showsRarity(c) ? [' · ', h('a', { href: '#/cards?rarity=' + encodeURIComponent(String(c.rarity || 'common')) }, titleCase(c.rarity || 'common'))] : null),
        // clickable type + tribe/school tags
        h('div', { class: 'card-tags' }, cardTypeChip(c.type), tribesOf(c).map(t => tribeChip(c, t))),
        h('div', { class: 'card-page-stats' }, stats.join('  ·  ')),
        CardKw.runeCount(c.runes) ? h('div', { class: 'card-page-runes', style: 'margin:6px 0;', html: CardKw.runePipsHtml(c.runes) + '<span style="opacity:0.7;font-size:16px;vertical-align:2px;">Runes required</span>' }) : null,
        c.description ? h('div', { class: 'card-page-rules', html: CardKw.richHtml(c.description) }) : h('div', { class: 'card-page-rules muted' }, 'No rules text.'),
        // definition of every keyword on the card, each linking to its own page
        kws.length ? h('h2', null, 'Keywords') : null,
        kws.length ? h('div', { class: 'kw-defs' }, kws.map(k =>
          h('div', { class: 'kw-def' }, kwChip(k.label), h('span', { class: 'kw-text' }, k.text)))) : null,
        // every specific card this one generates (tokens, corrupted forms,
        // appendages, equipped weapons, shuffled cards, ...), each a link
        generates.length ? h('h2', null, generates.length === 1 ? 'Generates this card' : 'Generates these cards') : null,
        generates.length ? relGrid(generates) : null,
        // and the reverse: which cards create THIS one
        createdBy.length ? h('h2', null, createdBy.length === 1 ? 'Created by this card' : 'Created by these cards') : null,
        createdBy.length ? relGrid(createdBy) : null)),
    // the card's illustration on its own, no frame
    h('div', { class: 'card-art-section' }, h('h2', null, 'Art'), artCanvas),
    ownerTodoBox(c),
    h('p', null, h('a', { href: '#/cards' + cardQuerySuffix() }, '← Back to filtered gallery')));
}

// ---------- owner-only "New Version" note box ----------
// Shows on every card page for the mgibbie account only: a note filed here
// lands in the server's owner to-do inbox (a dev session later reads it with
// "check the internal to do list" and applies the card change). The server
// re-verifies the account on submit — the cached-login check is just for show.
function ownerTodoBox(card) {
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem('magepunk_mp_state_v1') || 'null'); } catch (e) { /* no login */ }
  if (cached?.username !== 'mgibbie') return null;
  const ta = h('textarea', {
    class: 'todo-text', rows: '4', maxlength: '2000',
    placeholder: 'Describe the new version of ' + card.name + ' — stat changes, new text, rework…',
  });
  const msg = h('span', { class: 'muted', style: 'margin-left:10px;' });
  const btn = h('button', { class: 'todo-submit bal-btn bal-green' }, 'File for next version');
  btn.addEventListener('click', async () => {
    const text = ta.value.trim();
    if (!text) { msg.textContent = 'write the note first'; return; }
    btn.disabled = true;
    msg.textContent = 'filing…';
    try {
      const MP = await import('/battlecards/mpmode.js');
      const r = await MP.call('todo-add', { cardId: card.id, cardName: card.name, text });
      ta.value = '';
      msg.textContent = `filed ✓ (${r.count} note${r.count === 1 ? '' : 's'} in the inbox)`;
    } catch (e) {
      msg.textContent = 'failed: ' + String(e.message || e).slice(0, 60);
    }
    btn.disabled = false;
  });
  return h('div', { class: 'owner-todo' },
    h('h2', null, 'New Version', h('span', { class: 'muted', style: 'font-size:16px;margin-left:8px;' }, 'owner only — files to the internal to-do list')),
    ta,
    h('div', { style: 'margin-top:8px;display:flex;align-items:center;' }, btn, msg));
}

// a filtered subset of cards (by keyword / tribe / type), rendered as faces
async function cardSubsetView(kind, slug) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading…'));
  let cards;
  try { [cards] = await Promise.all([loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Cards'), h('p', { class: 'muted' }, 'Could not load the card data.')); }
  let title, blurb = null, list;
  if (kind === 'type') {
    list = cards.filter(c => norm(c.type) === slug);
    title = titleCase(slug) + ' cards';
  } else if (kind === 'tribe') {
    // creature (non-spell) tribes only, so a shared word like "Fire" stays separate
    list = cards.filter(c => !SPELL_TYPES.has(c.type) && tribesOf(c).some(t => norm(t) === slug));
    const orig = list.length ? tribesOf(list[0]).find(t => norm(t) === slug) : null;
    title = orig || titleCase(slug);
  } else if (kind === 'school') {
    list = cards.filter(c => SPELL_TYPES.has(c.type) && tribesOf(c).some(t => norm(t) === slug));
    const orig = list.length ? tribesOf(list[0]).find(t => norm(t) === slug) : null;
    title = (orig || titleCase(slug)) + ' spells';
  } else { // keyword
    const e = keywordIndex(cards).get(slug);
    if (!e) return content.replaceChildren(h('h1', null, 'Unknown keyword'), h('p', null, h('a', { href: '#/cards' + cardQuerySuffix() }, '← Back to filtered gallery')));
    list = e.cards; title = e.label; blurb = e.text;
  }
  list = list.slice().sort((a, b) => (a.cost || 0) - (b.cost || 0) || String(a.name).localeCompare(String(b.name)));
  const grid = h('div', { class: 'card-grid' });
  const CAP = 48; let shown = 0;
  const more = h('button', { class: 'showmore bal-btn bal-blue' });
  const renderMore = async () => {
    const batch = list.slice(shown, shown + CAP);
    await CardArt.preloadArt(batch.map(CardArt.artIdOf));
    grid.append(...batch.map(cardTile));
    shown += batch.length;
    if (shown >= list.length) more.remove(); else more.textContent = 'Show more (' + (list.length - shown) + ' hidden)';
  };
  more.addEventListener('click', renderMore);
  content.replaceChildren(
    h('h1', null, title + ' ', h('span', { class: 'num' }, '(' + list.length + ')')),
    blurb ? h('p', { class: 'muted' }, blurb) : null,
    h('p', null, h('a', { href: '#/cards' + cardQuerySuffix() }, '← Back to filtered gallery')),
    cardSizeControl(grid), // S/M/L picker (also applies the default size-medium column template)
    grid, more);
  renderMore();
}

// ---------- Contraptions (Sprocket / Assemble) ----------
let contraptionSize = 'small';
async function contraptionsView() {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading…'));
  let cards;
  try { [cards] = await Promise.all([loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Contraptions'), h('p', { class: 'muted' }, 'Could not load the card data.')); }
  const list = cards.filter(c => c.contraption).sort((a, b) => String(a.name).localeCompare(String(b.name)));
  await CardArt.preloadArt(list.map(CardArt.artIdOf));
  const sizeBtn = sz => h('button', {
    class: 'lq-sizebtn bal-btn bal-sm' + (contraptionSize === sz ? ' active' : ''), // the kit's segmented choice: the chosen size red
    onclick: () => { contraptionSize = sz; contraptionsView(); }
  }, titleCase(sz));
  content.replaceChildren(
    h('h1', null, 'Contraptions ', h('span', { class: 'num' }, '(' + list.length + ')')),
    h('p', { class: 'muted' }, 'Gadgets loaded into your Sprocket — a row of 3 slots. The ',
      h('a', { href: '#/keyword/assemble' }, 'Assemble'),
      ' keyword hands you a random Contraption to place in a slot of your choice (overwriting whatever’s there). An indicator cycles 1 → 2 → 3 each of your turns, firing the Contraption in the slot it lands on — so each one re-fires every time the indicator comes back around.'),
    h('div', { style: 'display:flex;gap:6px;align-items:center;margin:0 0 12px;' },
      h('span', { class: 'muted', style: 'font-size:17px;margin-right:2px;' }, 'Card size:'), sizeBtn('small'), sizeBtn('medium')),
    h('div', { class: 'card-grid size-' + contraptionSize }, list.map(cardTile)));
}

// ---------- Advance Dungeons (the dungeons the Advance keyword ventures) ----------
let advDungeonPromise = null;
function loadAdvDungeons() { if (!advDungeonPromise) advDungeonPromise = import('../battlecards/engine/dungeons.js' + CB); return advDungeonPromise; }
let dungeonSize = 'medium';
const DUNGEON_WIDTHS = { small: 260, medium: 380 };
async function dungeonsView() {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading dungeons…'));
  let cards, mod;
  try { [cards] = await Promise.all([loadCards(), loadCardart()]); mod = await loadAdvDungeons(); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Advance Dungeons'), h('p', { class: 'muted' }, 'Could not load the dungeon data.')); }
  const DUNGEONS = mod.DUNGEONS || {};
  const dcards = cards.filter(c => c.type === 'dungeon');
  const faceW = DUNGEON_WIDTHS[dungeonSize] || 380;
  const sizeBtn = sz => h('button', {
    class: 'lq-sizebtn bal-btn bal-sm' + (dungeonSize === sz ? ' active' : ''), // the kit's segmented choice: the chosen size red
    onclick: () => { dungeonSize = sz; dungeonsView(); }
  }, titleCase(sz));
  const sections = dcards.map(card => {
    const d = DUNGEONS[card.id];
    const face = CardArt.drawCardFace(card, { dungeons: DUNGEONS }); // pass fresh (cache-busted) dungeon data
    Object.assign(face.style, { width: faceW + 'px', maxWidth: '100%', height: 'auto', borderRadius: '16px', boxShadow: '0 6px 22px rgba(0,0,0,0.5)' });
    const rooms = d ? Object.entries(d.rooms).map(([rid, r]) => {
      const nexts = (r.next || []).map(nid => (d.rooms[nid] && d.rooms[nid].name) || nid);
      return h('div', { class: 'kw-def' },
        h('b', null, r.name + (rid === d.start ? ' — start' : '')),
        h('div', { class: 'kw-text' }, r.text || ''),
        h('div', { class: 'muted', style: 'font-size:16px;margin-top:2px;' }, nexts.length ? '→ ' + nexts.join('  /  ') : '★ final room (payoff)'));
    }) : [];
    return h('div', { style: 'display:flex;gap:22px;flex-wrap:wrap;align-items:flex-start;margin:0 0 30px;' },
      face,
      h('div', { style: 'flex:1;min-width:260px;' },
        h('h2', null, card.name + ' ', h('span', { class: 'num' }, '(' + (d ? Object.keys(d.rooms).length : 0) + ' rooms)')),
        h('div', { class: 'kw-defs' }, rooms)));
  });
  content.replaceChildren(
    h('h1', null, 'Advance Dungeons ', h('span', { class: 'num' }, '(' + dcards.length + ')')),
    h('p', { class: 'muted' }, 'The ', h('a', { href: '#/keyword/advance' }, 'Advance'),
      ' keyword ventures into a dungeon: you pick one to enter, then each Advance moves to the next room (branching rooms are a choice), triggering its effect. Reach the final room for the payoff. Each dungeon is a no-cost Dungeon card showing the full room flowchart.'),
    h('div', { style: 'display:flex;gap:6px;align-items:center;margin:0 0 16px;' },
      h('span', { class: 'muted', style: 'font-size:17px;margin-right:2px;' }, 'Card size:'), sizeBtn('small'), sizeBtn('medium')),
    ...sections);
}

// ---------- Dungeon Run ----------
// a hero-power blurb block shared by boss and starter-deck pages
function powerBlock(power) {
  if (!power) return h('p', { class: 'muted' }, 'No hero power.');
  return h('div', { class: 'kw-def' },
    h('span', { class: 'tag-chip type' }, `${power.name} (${power.cost ?? 0})`),
    h('span', { class: 'kw-text' }, power.text || ''));
}
// a decklist rendered as in-game faces; duplicate ids collapse to one tile
// with a ×N badge. Unknown ids (not in cards.json) degrade to a text chip.
async function deckGrid(ids, byId) {
  const counts = new Map();
  for (const id of ids) counts.set(id, (counts.get(id) || 0) + 1);
  const uniq = [...counts.keys()].map(id => byId[id] || null);
  await CardArt.preloadArt(uniq.filter(Boolean).map(CardArt.artIdOf));
  const grid = h('div', { class: 'card-grid' });
  const entries = [...counts.entries()]
    .sort((a, b) => ((byId[a[0]]?.cost || 0) - (byId[b[0]]?.cost || 0)) || a[0].localeCompare(b[0]));
  for (const [id, n] of entries) {
    const c = byId[id];
    if (!c) { grid.append(h('span', { class: 'chip' }, id + (n > 1 ? ` ×${n}` : ''))); continue; }
    const tile = cardTile(c);
    if (n > 1) tile.append(h('span', {
      class: 'num',
      style: 'position:absolute;right:4px;bottom:4px;background:rgba(10,8,20,0.85);border-radius:6px;padding:1px 6px;font-weight:bold;',
    }, '×' + n));
    tile.style.position = 'relative';
    grid.append(tile);
  }
  return grid;
}
// overview: every starter deck, and the boss ladder grouped into its
// level pools (which pool = when in the run you can encounter the boss)
async function dungeonView() {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading dungeon…'));
  let D, classes;
  try { [D, classes] = await Promise.all([loadDungeon(), loadClasses()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Dungeon Run'), h('p', { class: 'muted' }, 'Could not load the dungeon data.')); }
  const clsName = id => (classes.find(c => c.id === id)?.name) || titleCase(id);
  const deckLinks = Object.keys(D.STARTER_DECKS).map(id =>
    h('a', { class: 'tag-chip type', href: '#/dungeon/deck/' + id }, clsName(id)));
  const byLevel = new Map();
  for (const [bid, b] of Object.entries(D.BOSSES)) {
    if (!byLevel.has(b.level)) byLevel.set(b.level, []);
    byLevel.get(b.level).push([bid, b]);
  }
  const pools = [...byLevel.keys()].sort((a, b) => a - b).map(lv => {
    const bosses = byLevel.get(lv);
    return h('div', null,
      h('h2', null, `Level ${lv} pool `, h('span', { class: 'num' }, `(${bosses[0][1].health} HP)`)),
      h('div', { class: 'kw-defs' }, bosses.map(([bid, b]) =>
        h('div', { class: 'kw-def' },
          h('a', { class: 'tag-chip tribe', href: '#/dungeon/boss/' + bid }, b.name),
          h('span', { class: 'kw-text' }, b.flavor || '')))));
  });
  content.replaceChildren(
    h('h1', null, 'Dungeon Run'),
    h('p', { class: 'muted' }, 'Pick a class, fight the eight-boss ladder, draft as you go. One of each pool\'s bosses is rolled per run — a boss\'s pool is when you can meet it.'),
    h('h2', null, 'Starter Decks ', h('span', { class: 'num' }, `(${deckLinks.length})`)),
    h('div', { class: 'card-tags' }, deckLinks),
    ...pools);
}
// one class's starting deck: the class hero power + its 10 cards
async function dungeonDeckView(classId) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading deck…'));
  let D, classes, cards;
  try { [D, classes, cards] = await Promise.all([loadDungeon(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Starter Deck'), h('p', { class: 'muted' }, 'Could not load the dungeon data.')); }
  const ids = D.STARTER_DECKS[classId];
  if (!ids) return content.replaceChildren(h('h1', null, 'Unknown class'), h('p', null, h('a', { href: '#/dungeon' }, '← Dungeon Run')));
  const byId = {}; for (const c of cards) byId[c.id] = c;
  const cls = classes.find(c => c.id === classId);
  content.replaceChildren(
    h('h1', null, (cls?.name || titleCase(classId)) + ' Starter Deck'),
    h('p', null, h('a', { href: '#/dungeon' }, '← Dungeon Run')),
    h('h2', null, 'Hero Power'),
    powerBlock(cls?.power),
    h('h2', null, `Deck `, h('span', { class: 'num' }, `(${ids.length} cards)`)),
    await deckGrid(ids, byId));
}
// one boss: pool, health, flavor, hero power, and its full decklist
async function dungeonBossView(bossId) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading boss…'));
  let D, cards;
  try { [D, cards] = await Promise.all([loadDungeon(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Boss'), h('p', { class: 'muted' }, 'Could not load the dungeon data.')); }
  const b = D.BOSSES[bossId];
  if (!b) return content.replaceChildren(h('h1', null, 'Unknown boss'), h('p', null, h('a', { href: '#/dungeon' }, '← Dungeon Run')));
  const byId = {}; for (const c of cards) byId[c.id] = c;
  // a few bosses have an always-on passive instead of an activated power
  const PASSIVES = {
    'battlecries-twice': 'Battlecries trigger twice.',
    'deathrattles-twice': 'Deathrattles trigger twice.',
    'both-twice': 'Battlecries and Deathrattles trigger twice.',
  };
  content.replaceChildren(
    h('h1', null, b.name),
    h('div', { class: 'card-page-meta' }, `Level ${b.level} pool · ${b.health} HP`),
    b.flavor ? h('p', { class: 'muted' }, b.flavor) : null,
    h('p', null, h('a', { href: '#/dungeon' }, '← Dungeon Run')),
    h('h2', null, b.passive ? 'Passive' : 'Hero Power'),
    b.passive
      ? h('div', { class: 'kw-def' }, h('span', { class: 'tag-chip school' }, 'Passive'),
          h('span', { class: 'kw-text' }, PASSIVES[b.passive] || titleCase(b.passive)))
      : powerBlock(b.power),
    h('h2', null, 'Decklist ', h('span', { class: 'num' }, `(${(b.deck || []).length} cards)`)),
    await deckGrid(b.deck || [], byId));
}

// ---------- Dalaran Heist ----------
// a round portrait for a heist hero/boss (art id = heist_<id>), or a
// lettered placeholder when the image is missing
function heistPortrait(id, size = 96) {
  const img = h('img', {
    src: '../battlecards/art/heist_' + id + '.jpg' + CB, alt: id,
    style: `width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;border:2px solid #5a4f7a;`,
    onerror: e => e.target.remove(),
  });
  return img;
}
// overview: the nine heroes, then the five wings with their boss rosters
async function heistView() {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading heist…'));
  let H, classes;
  try { [H, classes] = await Promise.all([loadHeist(), loadClasses()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Dalaran Heist'), h('p', { class: 'muted' }, 'Could not load the heist data.')); }
  const clsName = id => (classes.find(c => c.id === id)?.name) || titleCase(id);
  const heroCards = H.HEROES.map(hero => h('a', {
    class: 'wiki-card', href: '#/heist/hero/' + hero.id, title: hero.flavor,
    style: 'display:flex;flex-direction:column;align-items:center;gap:6px;width:120px;text-decoration:none;',
  },
    heistPortrait(hero.id, 88),
    h('div', { style: 'font-weight:bold;text-align:center;font-size:17px;' }, hero.name),
    h('div', { class: 'muted', style: 'font-size:15px;' }, clsName(hero.heroClass))));
  const wings = H.WINGS.map(w => h('div', null,
    h('h2', null, w.name, ' ', h('span', { class: 'num' }, `(final: ${H.BOSSES[w.final].name})`)),
    h('div', { class: 'card-tags' },
      [...w.pool, w.final].map(bid => h('a', {
        class: 'tag-chip ' + (bid === w.final ? 'school' : 'tribe'), href: '#/heist/boss/' + bid,
      }, H.BOSSES[bid].name + ` · ${H.BOSSES[bid].health}`)))));
  content.replaceChildren(
    h('h1', null, 'Dalaran Heist'),
    h('p', { class: 'muted' }, 'Pick a hero and a hero power, then rob one of five chapters — an eight-boss climb with card drafts, passive boons, and active treasures between fights. Your life scales as you go deeper; the final boss of each wing is fixed.'),
    h('p', null, h('a', { href: '#/heist/treasures' }, 'Treasures & passives →')),
    h('h2', null, 'Heroes ', h('span', { class: 'num' }, `(${H.HEROES.length})`)),
    h('div', { class: 'card-grid', style: 'gap:14px;' }, ...heroCards),
    h('h2', null, 'The Wings'),
    ...wings);
}
// one hero: portrait, class, its three hero-power options, and starter deck
async function heistHeroView(heroId) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading hero…'));
  let H, D, classes, cards;
  try { [H, D, classes, cards] = await Promise.all([loadHeist(), loadDungeon(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Hero'), h('p', { class: 'muted' }, 'Could not load the heist data.')); }
  const hero = H.HEROES.find(x => x.id === heroId);
  if (!hero) return content.replaceChildren(h('h1', null, 'Unknown hero'), h('p', null, h('a', { href: '#/heist' }, '← Dalaran Heist')));
  const byId = {}; for (const c of cards) byId[c.id] = c;
  const cls = classes.find(c => c.id === hero.heroClass);
  // the three hero-power options: class default + the two dala_ alternates
  const alts = cards.filter(c => c.set === 'DALARAN_HEIST' && c.type === 'heropower' && c.cardClass === hero.heroClass);
  const powers = [cls?.power ? { name: cls.power.name, cost: cls.power.cost, text: cls.power.text } : null,
    ...alts.map(c => ({ name: c.name, cost: c.power.cost, text: (c.description || '').replace(/^Hero Power \(\d+\): /, '') }))].filter(Boolean);
  const deckIds = D.STARTER_DECKS[hero.heroClass] || [];
  content.replaceChildren(
    h('div', { style: 'display:flex;align-items:center;gap:16px;flex-wrap:wrap;' },
      heistPortrait(hero.id, 110),
      h('div', null, h('h1', { style: 'margin:0;' }, hero.name),
        h('div', { class: 'card-page-meta' }, cls?.name || titleCase(hero.heroClass)),
        h('p', { class: 'muted', style: 'margin:4px 0 0;' }, hero.flavor))),
    h('p', null, h('a', { href: '#/heist' }, '← Dalaran Heist')),
    h('h2', null, 'Hero Powers ', h('span', { class: 'num' }, '(choose one at the start of a run)')),
    h('div', { class: 'kw-defs' }, powers.map(p => powerBlock(p))),
    h('h2', null, 'Starter Deck ', h('span', { class: 'num' }, `(${deckIds.length} cards)`)),
    await deckGrid(deckIds, byId));
}
// one boss: portrait, wing, HP, hero power, and its themed decklist
async function heistBossView(bossId) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading boss…'));
  let H, cards;
  try { [H, cards] = await Promise.all([loadHeist(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Boss'), h('p', { class: 'muted' }, 'Could not load the heist data.')); }
  const b = H.BOSSES[bossId];
  if (!b) return content.replaceChildren(h('h1', null, 'Unknown boss'), h('p', null, h('a', { href: '#/heist' }, '← Dalaran Heist')));
  const byId = {}; for (const c of cards) byId[c.id] = c;
  const wing = H.WINGS.find(w => w.pool.includes(bossId) || w.final === bossId);
  const isFinal = wing && wing.final === bossId;
  const deck = H.buildBossDeck(byId, b.theme);
  content.replaceChildren(
    h('div', { style: 'display:flex;align-items:center;gap:16px;flex-wrap:wrap;' },
      heistPortrait(bossId, 110),
      h('div', null, h('h1', { style: 'margin:0;' }, b.name),
        h('div', { class: 'card-page-meta' },
          (wing ? wing.name : 'Heist') + (isFinal ? ' · Final Boss' : '') + ` · ${b.health} HP`))),
    h('p', null, h('a', { href: '#/heist' }, '← Dalaran Heist')),
    h('h2', null, 'Hero Power'),
    powerBlock(b.power),
    h('h2', null, 'Deck ', h('span', { class: 'num' }, `(themed · ${deck.length} cards)`)),
    h('p', { class: 'muted', style: 'font-size:16px;margin-top:-4px;' }, 'Built from the boss’s theme at fight time; a representative list is shown.'),
    await deckGrid(deck, byId));
}
// the treasure catalogue: active treasures (cards) + passive boons
async function heistTreasuresView() {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading treasures…'));
  let H, cards;
  try { [H, cards] = await Promise.all([loadHeist(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Heist Treasures'), h('p', { class: 'muted' }, 'Could not load the heist data.')); }
  const active = cards.filter(c => c.treasure).map(c => c.id);
  const passiveCards = cards.filter(c => c.passive).map(c => c.id);
  const byId = {}; for (const c of cards) byId[c.id] = c;
  const anomalies = Object.entries(H.ANOMALIES || {}).map(([id, a]) => h('div', { class: 'kw-def' },
    h('span', { class: 'tag-chip tribe' }, a.name),
    h('span', { class: 'kw-text' }, a.text)));
  content.replaceChildren(
    h('h1', null, 'Heist Treasures'),
    h('p', null, h('a', { href: '#/heist' }, '← Dalaran Heist')),
    h('h2', null, 'Active Treasures ', h('span', { class: 'num' }, `(${active.length} — one joins your deck after fights 3 & 7)`)),
    await deckGrid(active, byId),
    h('h2', null, 'Passive Treasures ', h('span', { class: 'num' }, `(${passiveCards.length} — one chosen after fights 1 & 5)`)),
    await deckGrid(passiveCards, byId),
    h('h2', null, 'Anomalies ', h('span', { class: 'num' }, `(${anomalies.length} — an optional run-wide twist, chosen at the start)`)),
    h('p', { class: 'muted', style: 'font-size:16px;margin-top:-4px;' }, 'A symmetric rule that warps every fight — it hits you and every boss alike.'),
    h('div', { class: 'kw-defs' }, ...anomalies));
}

// ---------- Tombs of Terror ----------
// a round portrait for a tombs explorer/boss (art id = tombs_<id>), or a
// lettered placeholder when the image is missing
function tombsPortrait(id, size = 96) {
  return h('img', {
    src: '../battlecards/art/tombs_' + id + '.jpg' + CB, alt: id,
    style: `width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;border:2px solid #7a6a3a;`,
    onerror: e => e.target.remove(),
  });
}
// overview: the four Explorers, then the four chapters with their boss rosters
async function tombsView() {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading tombs…'));
  let T, classes;
  try { [T, classes] = await Promise.all([loadTombs(), loadClasses()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Tombs of Terror'), h('p', { class: 'muted' }, 'Could not load the tombs data.')); }
  const clsName = id => (classes.find(c => c.id === id)?.name) || titleCase(id);
  const explorerCards = T.EXPLORERS.map(ex => h('a', {
    class: 'wiki-card', href: '#/tombs/explorer/' + ex.id, title: ex.flavor,
    style: 'display:flex;flex-direction:column;align-items:center;gap:6px;width:120px;text-decoration:none;',
  },
    tombsPortrait(ex.id, 88),
    h('div', { style: 'font-weight:bold;text-align:center;font-size:17px;' }, ex.name),
    h('div', { class: 'muted', style: 'font-size:15px;' }, clsName(ex.heroClass))));
  const chapters = T.CHAPTERS.map(c => h('div', null,
    h('h2', null, c.name, ' ', h('span', { class: 'num' }, `(Plague Lord: ${T.BOSSES[c.final].name})`)),
    h('div', { class: 'card-tags' },
      [...c.pool, c.final].map(bid => h('a', {
        class: 'tag-chip ' + (bid === c.final ? 'school' : 'tribe'), href: '#/tombs/boss/' + bid,
      }, T.BOSSES[bid].name + ` · ${T.BOSSES[bid].health}`)))));
  content.replaceChildren(
    h('h1', null, 'Tombs of Terror'),
    h('p', { class: 'muted' }, 'Pick an Explorer and a hero power, then delve one of four chapters — an eight-boss climb with card drafts, passive boons, and active treasures between fights. Your life scales as you go deeper; each chapter ends with a fixed Plague Lord.'),
    h('p', null, h('a', { href: '#/tombs/treasures' }, 'Treasures & passives →')),
    h('h2', null, 'Explorers ', h('span', { class: 'num' }, `(${T.EXPLORERS.length})`)),
    h('div', { class: 'card-grid', style: 'gap:14px;' }, ...explorerCards),
    h('h2', null, 'The Chapters'),
    ...chapters);
}
// one Explorer: portrait, class, its three hero-power options, and starter deck
async function tombsExplorerView(explorerId) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading explorer…'));
  let T, D, classes, cards;
  try { [T, D, classes, cards] = await Promise.all([loadTombs(), loadDungeon(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Explorer'), h('p', { class: 'muted' }, 'Could not load the tombs data.')); }
  const ex = T.EXPLORERS.find(x => x.id === explorerId);
  if (!ex) return content.replaceChildren(h('h1', null, 'Unknown explorer'), h('p', null, h('a', { href: '#/tombs' }, '← Tombs of Terror')));
  const byId = {}; for (const c of cards) byId[c.id] = c;
  const cls = classes.find(c => c.id === ex.heroClass);
  // the three hero-power options: class default + the Explorer's ulda_ alternates
  const alts = (T.EXPLORER_POWERS[ex.heroClass] || []).map(id => byId[id]).filter(c => c && c.power);
  const powers = [cls?.power ? { name: cls.power.name, cost: cls.power.cost, text: cls.power.text } : null,
    ...alts.map(c => ({ name: c.name, cost: c.power.cost, text: (c.description || '').replace(/^Hero Power \(\d+\): /, '') }))].filter(Boolean);
  const deckIds = D.STARTER_DECKS[ex.heroClass] || [];
  content.replaceChildren(
    h('div', { style: 'display:flex;align-items:center;gap:16px;flex-wrap:wrap;' },
      tombsPortrait(ex.id, 110),
      h('div', null, h('h1', { style: 'margin:0;' }, ex.name),
        h('div', { class: 'card-page-meta' }, cls?.name || titleCase(ex.heroClass)),
        h('p', { class: 'muted', style: 'margin:4px 0 0;' }, ex.flavor))),
    h('p', null, h('a', { href: '#/tombs' }, '← Tombs of Terror')),
    h('h2', null, 'Hero Powers ', h('span', { class: 'num' }, '(choose one at the start of a run)')),
    h('div', { class: 'kw-defs' }, powers.map(p => powerBlock(p))),
    h('h2', null, 'Starter Deck ', h('span', { class: 'num' }, `(${deckIds.length} cards)`)),
    await deckGrid(deckIds, byId));
}
// one boss: portrait, chapter, HP, hero power, and its themed decklist
async function tombsBossView(bossId) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading boss…'));
  let T, cards;
  try { [T, cards] = await Promise.all([loadTombs(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Boss'), h('p', { class: 'muted' }, 'Could not load the tombs data.')); }
  const b = T.BOSSES[bossId];
  if (!b) return content.replaceChildren(h('h1', null, 'Unknown boss'), h('p', null, h('a', { href: '#/tombs' }, '← Tombs of Terror')));
  const byId = {}; for (const c of cards) byId[c.id] = c;
  const chapter = T.CHAPTERS.find(c => c.pool.includes(bossId) || c.final === bossId);
  const isFinal = chapter && chapter.final === bossId;
  const deck = T.buildBossDeck(byId, b.theme);
  content.replaceChildren(
    h('div', { style: 'display:flex;align-items:center;gap:16px;flex-wrap:wrap;' },
      tombsPortrait(bossId, 110),
      h('div', null, h('h1', { style: 'margin:0;' }, b.name),
        h('div', { class: 'card-page-meta' },
          (chapter ? chapter.name : 'Tombs') + (isFinal ? ' · Plague Lord' : '') + ` · ${b.health} HP`))),
    h('p', null, h('a', { href: '#/tombs' }, '← Tombs of Terror')),
    h('h2', null, 'Hero Power'),
    powerBlock(b.power),
    h('h2', null, 'Deck ', h('span', { class: 'num' }, `(themed · ${deck.length} cards)`)),
    h('p', { class: 'muted', style: 'font-size:16px;margin-top:-4px;' }, 'Built from the boss’s theme at fight time; a representative list is shown.'),
    await deckGrid(deck, byId));
}
// the treasure catalogue: active treasures (cards) + passive boons
async function tombsTreasuresView() {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading treasures…'));
  let cards;
  try { [, cards] = await Promise.all([loadTombs(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Tombs Treasures'), h('p', { class: 'muted' }, 'Could not load the tombs data.')); }
  const active = cards.filter(c => c.treasure && c.set === 'TOMBS_OF_TERROR').map(c => c.id);
  const passiveCards = cards.filter(c => c.passive && c.set === 'TOMBS_OF_TERROR').map(c => c.id);
  const byId = {}; for (const c of cards) byId[c.id] = c;
  content.replaceChildren(
    h('h1', null, 'Tombs Treasures'),
    h('p', null, h('a', { href: '#/tombs' }, '← Tombs of Terror')),
    h('h2', null, 'Active Treasures ', h('span', { class: 'num' }, `(${active.length} — one joins your deck after fights 3 & 7)`)),
    await deckGrid(active, byId),
    h('h2', null, 'Passive Treasures ', h('span', { class: 'num' }, `(${passiveCards.length} — one chosen after fights 1 & 5)`)),
    await deckGrid(passiveCards, byId));
}

// ---------- Duels ----------
// a round portrait for a duels hero/boss (art id = duels_<id>), or nothing
// when the image is missing
function duelsPortrait(id, size = 96) {
  return h('img', {
    src: '../battlecards/art/duels_' + id + '.jpg' + CB, alt: id,
    style: `width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;border:2px solid #7a6a3a;`,
    onerror: e => e.target.remove(),
  });
}
// overview: the eleven heroes, then the two rounds with their boss rosters
async function duelsView() {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading duels...'));
  let Du, classes;
  try { [Du, classes] = await Promise.all([loadDuels(), loadClasses()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Duels'), h('p', { class: 'muted' }, 'Could not load the duels data.')); }
  const clsName = id => (classes.find(c => c.id === id)?.name) || titleCase(id);
  const heroCards = Du.HEROES.map(hero => h('a', {
    class: 'wiki-card', href: '#/duels/hero/' + hero.id, title: hero.flavor,
    style: 'display:flex;flex-direction:column;align-items:center;gap:6px;width:120px;text-decoration:none;',
  },
    duelsPortrait(hero.id, 88),
    h('div', { style: 'font-weight:bold;text-align:center;font-size:17px;' }, hero.name),
    h('div', { class: 'muted', style: 'font-size:15px;' }, Du.classChoicesOf(hero)
      ? `choose 1 of ${Du.classChoicesOf(hero).length} classes`
      : Du.classesOf(hero).map(clsName).join(' / '))));
  const bucketChips = (Du.DUELS_BUCKETS || []).map(b => h('span', { class: 'tag-chip type' }, b.name));
  const rivalChips = (Du.RIVALS || []).map(r => h('span', { class: 'tag-chip tribe' }, r.name + ' · ' + Du.classesOf(r).map(clsName).join(' / ')));
  content.replaceChildren(
    h('h1', null, 'Duels'),
    h('p', { class: 'muted' }, 'Pick a hero and a hero power, then draft a 10-card deck arena-style — ten times you pick one card of three, from your class + Neutral pool (rarity-weighted, so Legendaries are rare). Then play on until 12 wins or 3 losses. After every game you add a loot bucket (3 cards), plus a passive treasure at games 1/5/9 and an active treasure at 3/7/11. Every opponent is generated at the same power budget you have — a 10-card draft plus the same buckets, passives, and treasures — so the fights stay fair as you climb.'),
    h('p', null, h('a', { href: '#/duels/treasures' }, 'Treasures & passives →')),
    h('h2', null, 'Heroes ', h('span', { class: 'num' }, `(${Du.HEROES.length} — pick one)`)),
    h('div', { class: 'card-grid', style: 'gap:14px;' }, ...heroCards),
    h('h2', null, 'Loot Buckets ', h('span', { class: 'num' }, `(${(Du.DUELS_BUCKETS || []).length} — each rolls 3 matching cards)`)),
    h('div', { class: 'card-tags' }, ...bucketChips),
    h('h2', null, 'Rivals ', h('span', { class: 'num' }, '(the identities generated opponents wear)')),
    h('div', { class: 'card-tags' }, ...rivalChips));
}
// one hero: portrait, class, its hero-power options, and how its deck is drafted
async function duelsHeroView(heroId) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading hero...'));
  let Du, classes, cards;
  try { [Du, classes, cards] = await Promise.all([loadDuels(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Hero'), h('p', { class: 'muted' }, 'Could not load the duels data.')); }
  const hero = Du.HEROES.find(x => x.id === heroId);
  if (!hero) return content.replaceChildren(h('h1', null, 'Unknown hero'), h('p', null, h('a', { href: '#/duels' }, '← Duels')));
  const byId = {}; for (const c of cards) byId[c.id] = c;
  const clsName = id => (classes.find(c => c.id === id)?.name) || titleCase(id);
  // Drek'Thar / Vanndar: a choose-your-class hero — show the five class choices
  const choices = Du.classChoicesOf(hero);
  if (choices) {
    return content.replaceChildren(
      h('div', { style: 'display:flex;align-items:center;gap:16px;flex-wrap:wrap;' },
        duelsPortrait(hero.id, 110),
        h('div', null, h('h1', { style: 'margin:0;' }, hero.name),
          h('div', { class: 'card-page-meta' }, `choose-your-class · ${choices.length} classes`),
          h('p', { class: 'muted', style: 'margin:4px 0 0;' }, hero.flavor))),
      h('p', null, h('a', { href: '#/duels' }, '← Duels')),
      h('h2', null, 'Choose Your Class ', h('span', { class: 'num' }, '(pick one at the start of a run)')),
      h('p', { class: 'muted' }, `${hero.name} is a choose-your-class hero: at the start of a run you pick one of these classes, then play as a normal single-class hero of that class — its hero powers, its class + Neutral draft pool, and its signature loot buckets.`),
      h('div', { class: 'card-tags' }, ...choices.map(id => h('span', { class: 'tag-chip tribe' }, clsName(id)))));
  }
  const heroClasses = Du.classesOf(hero);
  const clsLabel = heroClasses.map(id => clsName(id)).join(' / ');
  const primaryCls = classes.find(c => c.id === heroClasses[0]);
  // mirror the game's picker: primary class default power + every class's alt powers (deduped)
  const seen = new Set();
  const altCards = heroClasses.flatMap(cl => (Du.HERO_POWERS[cl] || [])).map(id => byId[id])
    .filter(c => c && c.power && !seen.has(c.id) && seen.add(c.id));
  // a signature-kit hero (Darius Crowley) picks among its own powers only
  const kitCards = (hero.powerIds || []).map(id => byId[id]).filter(c => c && c.power);
  const powers = kitCards.length
    ? kitCards.map(c => ({ name: c.name, cost: c.power.cost, text: (c.description || '').replace(/^Hero Power \(\d+\): /, '') }))
    : [primaryCls?.power ? { name: primaryCls.power.name, cost: primaryCls.power.cost, text: primaryCls.power.text } : null,
      ...altCards.map(c => ({ name: c.name, cost: c.power.cost, text: (c.description || '').replace(/^Hero Power \(\d+\): /, '') }))].filter(Boolean);
  const poolSize = (typeof Du.draftPool === 'function') ? Du.draftPool(byId, heroClasses).length : 0;
  const isDual = heroClasses.length > 1;
  const sigCount = (typeof Du.bucketsFor === 'function') ? Du.bucketsFor(heroClasses).length - (Du.DUELS_BUCKETS || []).length : 0;
  content.replaceChildren(
    h('div', { style: 'display:flex;align-items:center;gap:16px;flex-wrap:wrap;' },
      duelsPortrait(hero.id, 110),
      h('div', null, h('h1', { style: 'margin:0;' }, hero.name),
        h('div', { class: 'card-page-meta' }, clsLabel + (isDual ? ' · dual-class' : '')),
        h('p', { class: 'muted', style: 'margin:4px 0 0;' }, hero.flavor))),
    h('p', null, h('a', { href: '#/duels' }, '← Duels')),
    h('h2', null, 'Hero Powers ', h('span', { class: 'num' }, '(choose one at the start of a run)')),
    h('div', { class: 'kw-defs' }, powers.map(p => powerBlock(p))),
    h('h2', null, 'Deck ', h('span', { class: 'num' }, '(10-card arena draft)')),
    h('p', { class: 'muted' }, `No fixed starter deck — you draft ten cards, one of three each pick, from this hero's ${poolSize}-card ${clsLabel} + Neutral pool. Loot buckets and treasures grow it from there.`
      + (isDual ? ` As a dual-class hero, ${hero.name} draws cards, hero powers, and signature loot buckets from both classes.` : '')
      + (sigCount > 0 ? ` Loot rolls include ${sigCount} ${clsLabel} signature buckets on top of the shared themes.` : '')));
}
// the treasure catalogue: active treasures (cards) + passive boons (data-only)
async function duelsTreasuresView() {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading treasures...'));
  let Du, cards;
  try { [Du, cards] = await Promise.all([loadDuels(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Duels Treasures'), h('p', { class: 'muted' }, 'Could not load the duels data.')); }
  const active = cards.filter(c => c.treasure && c.set === 'DUELS').map(c => c.id);
  const byId = {}; for (const c of cards) byId[c.id] = c;
  const passiveKeys = Object.keys(Du.PASSIVES);
  const passiveBlocks = passiveKeys.map(k => h('div', { class: 'kw-def' },
    h('span', { class: 'tag-chip type' }, Du.PASSIVES[k].name),
    h('span', { class: 'kw-text' }, Du.PASSIVES[k].text)));
  content.replaceChildren(
    h('h1', null, 'Duels Treasures'),
    h('p', null, h('a', { href: '#/duels' }, '← Duels')),
    h('h2', null, 'Active Treasures ', h('span', { class: 'num' }, `(${active.length} - one joins your deck after fights 3, 7 & 11)`)),
    await deckGrid(active, byId),
    h('h2', null, 'Passive Treasures ', h('span', { class: 'num' }, `(${passiveKeys.length} - one chosen after fights 1, 5 & 9)`)),
    h('div', { class: 'kw-defs' }, passiveBlocks));
}

// Battlecards design-work backlog: every card name held without a working
// design, plus undefined keywords. Data from designwiki/data/battlecards.json
// (regenerate with tools/gen_battlecards_design.py — self-contained).
function battlecardsView() {
  const db = DB.battlecards;
  if (!db) return content.replaceChildren(h('h1', null, 'Battlecards data not loaded'));
  const q = norm(searchEl.value);
  const total = db.sections.reduce((a, s) => a + s.count, 0);
  const CAP = 500; // giant sections render a page at a time so mobile survives
  const blocks = db.sections.map(s => {
    const items = q ? s.items.filter(it => norm(it.name).includes(q) || norm(it.note || '').includes(q)) : s.items;
    const det = h('details', { class: 'route', open: q && items.length ? true : null },
      h('summary', null, h('strong', null, s.title + ' '), h('span', { class: 'num' }, '(' + items.length + ')')),
      h('p', { class: 'muted' }, s.blurb));
    let shown = 0;
    const grid = h('div', { class: 'grid' });
    const more = h('button', { class: 'bal-btn bal-blue', style: 'margin:8px 0' });
    const renderMore = () => {
      const next = items.slice(shown, shown + CAP);
      shown += next.length;
      grid.append(...next.map(it =>
        h('a', { class: 'card', href: '#/battlecards/' + norm(it.name) },
          it.art ? h('img', { class: 'design-art', loading: 'lazy', src: '../battlecards/art/' + it.art + '.jpg' }) : null,
          h('div', { class: 'nm' }, it.name),
          it.note ? h('div', { class: 'muted', style: 'font-size:16px' }, it.note) : null)));
      if (shown >= items.length) more.remove();
      else more.textContent = 'Show ' + Math.min(CAP, items.length - shown) + ' more (' + (items.length - shown) + ' hidden)';
    };
    // a section's grid only builds once it's opened
    const build = () => { if (!shown && items.length) { det.append(grid, more); renderMore(); } };
    more.addEventListener('click', e => { e.preventDefault(); renderMore(); });
    det.addEventListener('toggle', () => { if (det.open) build(); });
    if (det.open) build();
    return det;
  });
  content.replaceChildren(
    h('h1', null, 'Battlecards — Design Work ', h('span', { class: 'num' }, '(' + total + ' items)')),
    h('p', { class: 'muted' }, 'Everything named but not yet designed or functional: undefined keywords, pending paper cards, WUBRG cards awaiting redesigns or engine work, the advanced-land theme pools, classes without card lists — plus every unimplemented Hearthstone card across Constructed, solo adventures, Duels, Battlegrounds, and Mercenaries. Search filters every section.'),
    ...blocks);
}

// A single design-work card's page: everything we know about it — every backlog
// section it's listed under (with note + context), plus its real in-game face and
// full card data if it's already implemented in the card pool.
async function designCardDetail(slug) {
  const db = DB.battlecards;
  if (!db) return content.replaceChildren(h('h1', null, 'Battlecards data not loaded'));
  const occ = [];
  let name = slug;
  let designArt = null;
  for (const s of db.sections) for (const it of (s.items || [])) if (norm(it.name) === slug) { occ.push({ section: s.title, blurb: s.blurb, note: it.note }); name = it.name; if (it.art) designArt = it.art; }
  // cross-reference the real card pool (implemented cards) + its face
  let impl = null, art = null;
  try { const [cards, m] = await Promise.all([loadCards(), loadCardart()]); art = m; impl = cards.find(c => norm(c.name) === slug) || null; } catch (e) {}
  if (!occ.length && !impl) return content.replaceChildren(h('h1', null, 'Card not found'), h('p', null, h('a', { href: '#/battlecards' }, '← Design Work')));

  // Notes: one block per backlog section this card appears in
  const notesBody = occ.length ? occ.map(o => h('div', { class: 'route' },
    h('h3', null, o.section),
    o.note ? h('p', null, o.note) : h('p', { class: 'muted' }, 'No note recorded.'),
    o.blurb ? h('p', { class: 'muted', style: 'font-size:16px' }, o.blurb) : null))
    : [h('p', { class: 'muted' }, 'Not in the design backlog.')];

  // implemented-card details + link to its gallery page
  const implBody = [];
  let face = null;
  if (impl && art) {
    try { await art.preloadArt([art.artIdOf(impl)]); face = art.drawCardFace(impl); face.className = 'wiki-face-big'; } catch (e) {}
    const stats = ['Cost ' + (impl.cost ?? 0)];
    if (impl.type === 'creature') stats.push((impl.attack ?? '?') + ' / ' + (impl.health ?? '?'));
    else if (impl.type === 'weapon') stats.push(impl.attack + ' attack · ' + impl.durability + ' durability');
    else if (impl.type === 'location') stats.push((impl.durability ?? 0) + ' uses');
    else if (impl.type === 'planeswalker') stats.push((impl.loyalty ?? 0) + ' loyalty');
    const kws = CardKw.keywordsFor(impl);
    implBody.push(
      h('h2', null, 'Card data'),
      h('div', { class: 'card-page-meta' }, art.classNameOf(impl.cardClass) + (art.showsRarity(impl) ? ' · ' + titleCase(impl.rarity || 'common') : '')),
      h('div', { class: 'card-tags' }, cardTypeChip(impl.type), displayColorsOf(impl).filter(code => COLOR_NAMES[code]).map(code => colorChip(code, impl)), tribesOf(impl).map(t => tribeChip(impl, t))),
      h('div', { class: 'card-page-stats' }, stats.join('  ·  ')),
      impl.description ? h('div', { class: 'card-page-rules', html: CardKw.richHtml(impl.description) }) : h('div', { class: 'card-page-rules muted' }, 'No rules text.'),
      kws.length ? h('h2', null, 'Keywords') : null,
      kws.length ? h('div', { class: 'kw-defs' }, kws.map(k =>
        h('div', { class: 'kw-def' }, kwChip(k.label), h('span', { class: 'kw-text' }, k.text)))) : null,
      h('p', null, h('a', { href: '#/cards/' + impl.id }, 'Open in Card Gallery →')));
  }

  const info = h('div', { class: 'card-page-info' },
    h('h1', null, name),
    h('p', { class: 'card-page-meta' }, impl ? 'Implemented — in the card pool' : 'Design backlog — not yet implemented'),
    h('h2', null, 'Notes'), ...notesBody,
    ...implBody,
    h('p', null, h('a', { href: '#/battlecards' }, '← Design Work')));
  // unbuilt design entries (e.g. plane candidates) carry a standalone art image
  const artEl = (!face && designArt)
    ? h('div', { class: 'card-page-face' }, h('img', { class: 'wiki-art-solo', src: '../battlecards/art/' + designArt + '.jpg' }))
    : null;
  content.replaceChildren((face || artEl)
    ? h('div', { class: 'card-page' }, face ? h('div', { class: 'card-page-face' }, face) : artEl, info)
    : info);
}

// ---------- Micatro (the Balatro clone at /micatro/) ----------
// Data: designwiki/data/micatro.json, generated from the game engine by
// tools/micatro/gen_designwiki.mjs. Sprites are CSS background cells into the
// game's own 2x atlases (../micatro/assets/textures/), never copied.
let micatroPromise = null;
function loadMicatro() {
  if (!micatroPromise) micatroPromise = fetch('data/micatro.json' + CB).then(r => { if (!r.ok) throw new Error('micatro.json ' + r.status); return r.json(); });
  return micatroPromise;
}
const MC_TEX = '../micatro/assets/textures/';
// atlas: [file, width, height, cellW, cellH] at 2x (Balatro's asset_atli px/py × 2)
const MC_ATLAS = {
  Joker: ['Jokers.png', 1420, 3040, 142, 190], Tarot: ['Tarots.png', 1420, 1140, 142, 190],
  Voucher: ['Vouchers.png', 1278, 760, 142, 190], Booster: ['boosters.png', 568, 1710, 142, 190],
  centers: ['Enhancers.png', 994, 950, 142, 190], deck: ['8BitDeck.png', 1846, 760, 142, 190],
  stickers: ['stickers.png', 710, 570, 142, 190], tags: ['tags.png', 408, 340, 68, 68],
  blind: ['BlindChips.png', 1428, 2108, 68, 68], chips: ['chips.png', 290, 116, 58, 58],
};
/** A sprite: layers [[atlas, pos], ...] top-most first, drawn at `scale` (1 = the 2x atlas's own pixels). */
function mcSprite(layers, cls, scale = 1, title) {
  const [, , , cw, ch] = MC_ATLAS[layers[layers.length - 1][0]];
  const img = [], bp = [], bs = [];
  for (const [atlas, pos] of layers) {
    const [file0, aw0, ah0, w, hh, tiled] = MC_ATLAS[atlas];
    if (tiled) {
      // a tiled mod atlas (Pokermon's Unown Swarm strips), as the game's modCellRect: the cell's tile, then only its crop,
      // scaled to fill the card (w x hh)
      const x0 = pos.x || 0, t = Math.floor(x0 / tiled.tile_cols), T = MC_ATLAS['@' + tiled.tiles[t]];
      if (!T) continue;
      const [file, aw, ah] = T, zx = w / tiled.crop.w * scale, zy = hh / tiled.crop.h * scale;
      img.push(`url("${file}")`);
      bp.push(`${-((x0 - t * tiled.tile_cols) * tiled.cell[0] + tiled.crop.x) * zx}px ${-((pos.y || 0) * tiled.cell[1] + tiled.crop.y) * zy}px`);
      bs.push(aw ? `${aw * zx}px ${ah * zy}px` : 'auto');
      continue;
    }
    const file = file0, aw = aw0, ah = ah0;
    img.push(`url("${/^(\/|https?:)/.test(file) ? file : MC_TEX + file}")`); // (a mod atlas: its own absolute src)
    bp.push(`${-(pos.x || 0) * w * scale}px ${-(pos.y || 0) * hh * scale}px`);
    bs.push(aw ? `${aw * scale}px ${ah * scale}px` : `auto`); // (a mod atlas without a known pixel size: natural 2x size)
  }
  return h('div', {
    class: 'mc-spr' + (scale === 1 || scale === 0.5 ? ' mc-px' : '') + (cls ? ' ' + cls : ''), title: title || null, role: 'img', 'aria-label': title || null,
    style: `width:${cw * scale}px;height:${ch * scale}px;background-image:${img.join(',')};background-position:${bp.join(',')};background-size:${bs.join(',')}`,
  });
}
// Balatro text colours (G.C.*), as micatro/js/ui/markup.js uses them; a few darkened for a white page
const MC_COL = {
  mult: '#fe5f55', chips: '#009dff', money: '#d99a22', attention: '#ff8a00', filter: '#ff8a00',
  blue: '#009dff', red: '#fe5f55', green: '#35a97c', tarot: '#a782d1', planet: '#13afce',
  spectral: '#4584fa', legendary: '#b26cbb', enhanced: '#8389dd', purple: '#8867a5', important: '#ff8a00',
  inactive: '#8a95a0', white: '#ffffff', grey: '#5f7377', light_black: '#4f6367', black: '#374244',
  gold: '#c9a238', yellow: '#c9b400', orange: '#fda200', edition: '#4ca893', voucher: '#cb724c',
  booster: '#646eb7', joker_grey: '#8a96a8', eternal: '#c75985', perishable: '#4f5da1', rental: '#b18f43',
  hearts: '#f03464', diamonds: '#f06b3f', spades: '#403995', clubs: '#235955', default: '#4f6367',
  chance: '#35a97c', pale_green: '#56a887', dark_edition: '#5a4fcf', secondary_set: '#4f6367',
};
const MC_BADGE = { Common: '#009dff', Uncommon: '#35a97c', Rare: '#fe5f55', Legendary: '#b26cbb', Tarot: '#a782d1', Planet: '#13afce', Spectral: '#4584fa', Voucher: '#fd682b', Booster: '#646eb7' };
const mcEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** One Balatro markup line -> HTML ("{C:mult}+4{} Mult", "{X:mult,C:white} X2 {}", "{s:0.8}", "{V:1}"). */
function mcMarkup(line, colours) {
  const s = String(line == null ? '' : line);
  let out = '', i = 0, open = false;
  while (i < s.length) {
    const b = s.indexOf('{', i);
    if (b < 0) { out += mcEsc(s.slice(i)); break; }
    out += mcEsc(s.slice(i, b));
    const e = s.indexOf('}', b);
    if (e < 0) { out += mcEsc(s.slice(b)); break; }
    const spec = s.slice(b + 1, e).trim();
    if (open) { out += '</span>'; open = false; }
    if (spec) {
      const st = []; let cls = '';
      for (const part of spec.split(',')) {
        const [k, v0] = part.split(':');
        const v = (v0 || '').trim().toLowerCase();
        if (k === 'C') { if (v === 'dark_edition') cls += ' dark-ed'; else st.push('color:' + (MC_COL[v] || MC_COL.default)); }
        else if (k === 'X') { st.push('background:' + (MC_COL[v] || MC_COL.mult)); cls += ' xbox'; }
        else if (k === 'V') { const c = colours && colours[(parseInt(v, 10) || 1) - 1]; const css = typeof c === 'string' ? MC_COL[c.toLowerCase()] : null; if (css) st.push('color:' + css); }
        else if (k === 's' || k === 'S') { const n = parseFloat(v); if (n && n < 1) st.push('font-size:' + Math.round(n * 100) + '%'); }
      }
      out += `<span class="mk${cls}" style="${st.join(';')}">`;
      open = true;
    }
    i = e + 1;
  }
  if (open) out += '</span>';
  return out;
}
const mcDesc = (lines, colours, cls) => h('div', { class: 'mc-desc' + (cls ? ' ' + cls : ''), html: (lines || []).map(l => mcMarkup(l, colours)).join('<br>') || '<span class="muted">—</span>' });
const mcBadge = (label, col) => h('span', { class: 'mc-badge', style: 'background:' + (col || '#6b7793') }, label);
const mcInfo = info => (info && info.length) ? h('div', { class: 'mc-info' }, info.map(i => h('div', null, h('b', null, i.name), h('div', { html: i.lines.map(l => mcMarkup(l)).join('<br>') })))) : null;
function mcSection(title, sub, ...kids) {
  return h('section', { class: 'lp-tier' },
    h('div', { class: 'lp-tier-head' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null), ...kids);
}
const mcBack = () => h('p', { class: 'lp-back' }, h('a', { href: '#/micatro' }, '← Micatro'));
function mcHead(title, count, unit, blurb) {
  return h('div', { class: 'gallery-heading' },
    h('div', null, h('h1', null, title), blurb ? h('p', { class: 'muted' }, blurb) : null),
    count != null ? h('div', { class: 'result-count' }, count, h('span', null, ' ' + unit)) : null);
}
/** A card tile: sprite (+ layers), name, badges, description. */
function mcTile(layers, it, badges, extra, opts = {}) {
  return h('div', { class: 'mc-tile' + (opts.cls ? ' ' + opts.cls : ''), 'data-key': it.key || it.name, id: 'mc-' + (it.key || '') },
    h('div', { class: 'mc-art' }, mcSprite(layers, opts.sprCls, opts.scale || 1, it.name)),
    h('div', { class: 'mc-nm' }, it.name),
    badges && badges.length ? h('div', { class: 'mc-badges' }, badges) : null,
    mcDesc(it.lines, it.colours),
    mcInfo(it.info), extra || null);
}
const mcCost = c => c != null ? h('span', { class: 'mc-cost' }, '$' + c) : null;
async function mcLoadOr(title) {
  try { return await loadMicatro(); }
  catch (e) { content.replaceChildren(h('h1', null, title), h('p', { class: 'muted' }, 'Could not load the Micatro data.')); return null; }
}
const mcStillOn = sub => { const p = location.hash.slice(1).split('?')[0].split('/').filter(Boolean); return p[0] === 'micatro' && (p[1] || '') === sub; };

async function micatroView() {
  content.replaceChildren(h('h1', null, 'Micatro'), h('p', { class: 'muted' }, 'Loading…'));
  const D = await mcLoadOr('Micatro'); if (!D || !mcStillOn('')) return;
  const table = (head, rows) => h('table', null,
    h('thead', null, h('tr', null, ...head.map(c => h('th', null, c)))),
    h('tbody', null, ...rows.map(r => h('tr', null, ...r.map(c => h('td', null, c)))))) ;
  const kbd = (...k) => k.map((x, i) => [i ? ' / ' : '', h('kbd', null, x)]).flat();
  const idx = [
    // [route, label, count, art layers (top-most first)]
    ['jokers', 'Jokers', D.jokers.length, [['Joker', D.jokers[0].pos]]],
    ['consumables', 'Tarot, Planet & Spectral', D.tarots.length + D.planets.length + D.spectrals.length, [['Tarot', D.tarots[0].pos]]],
    ['vouchers', 'Vouchers', D.vouchers.length, [['Voucher', D.vouchers[0].pos]]],
    ['boosters', 'Booster Packs', D.boosters.length, [['Booster', D.boosters[0].pos]]],
    ['tags', 'Skip Tags', D.tags.length, [['tags', D.tags[0].pos]]],
    ['blinds', 'Blinds', D.blinds.length, [['blind', D.blinds[2].pos]]],
    ['decks', 'Decks', D.decks.length, [['centers', D.decks[0].pos]]],
    ['stakes', 'Stakes', D.stakes.length, [['chips', D.stakes[7].pos]]],
    ['hands', 'Poker Hands', D.hands.length, [['deck', D.cards.S_A], ['centers', D.basePos]]], // (the Royal Flush's Ace)
    ['enhancements', 'Enhancements & Seals', D.enhancements.length + D.editions.length + D.seals.length, [['centers', D.enhancements[0].pos]]],
    // Balatro's Challenge Deck (b_challenge), the back every challenge plays on
    ['challenges', 'Challenges', (D.challenges || []).length, (D.challenges && D.challenges[0] && D.challenges[0].art) || [['centers', { x: 0, y: 4 }]]],
  ];
  content.replaceChildren(
    h('div', { class: 'mc-hero' },
      h('div', null,
        h('h1', null, 'Micatro'),
        h('p', null, 'A faithful clone of ', h('b', null, 'Balatro'), ' — the poker roguelike — rebuilt in plain JavaScript from the original game’s rules, numbers and art. Play poker hands to beat escalating Blinds, then spend your winnings on Jokers that bend the rules.'),
        h('p', null, h('a', { class: 'mc-play bal-btn bal-red', href: '/micatro/' }, '▶ Play Micatro'), ' ', h('span', { class: 'muted' }, 'every deck and stake is open from the start'))),
      h('div', { class: 'mc-hero-art' }, mcSprite([['Joker', D.jokers[0].pos]], null, 1, 'Joker'),
        mcSprite([['Joker', D.jokers.find(j => j.key === 'j_perkeo').soul], ['Joker', D.jokers.find(j => j.key === 'j_perkeo').pos]], null, 1, 'Perkeo'))),
    h('div', { class: 'lp-grid mc-index' }, idx.map(([k, label, n, art]) => h('a', { class: 'lp-tile mc-idx', href: '#/micatro/' + k, 'data-cat': k },
      mcSprite(art, 'mc-idx-spr', ['blind', 'tags', 'chips'].includes(art[art.length - 1][0]) ? 1 : 0.5, label),
      h('span', { class: 'mc-idx-txtwrap' }, h('span', { class: 'lp-name' }, label), h('span', { class: 'lp-count' }, n + ' entries'))))),
    mcSection('Built-in features', 'Extras of the base game, in every run.',
      h('div', { class: 'lp-grid mc-feat' }, [
        ['deck-editor', 'Deck editor', 'Build, share and play your own decks.'],
        ['replays', 'Replays', 'Watch any finished run again, start to finish.'],
        ['big-numbers', 'Big-number scoring', 'Scores past naneinf, up to 9.99e999.'],
        ['pages', 'Pages', 'Pick one of 3 Pages before every Blind: a twist, a target and a prize.'],
      ].map(([k, label, blurb]) => h('a', { class: 'lp-tile mc-featlink', href: '#/micatro/' + k }, h('span', { class: 'lp-name' }, label), h('span', { class: 'lp-count mc-wrap' }, blurb)))),
      h('p', { class: 'mc-crosslink' }, 'Looking for mod content? Pokermon, Bunco, More Fluff and the other rebuilt mods have their own section: ', h('a', { href: '#/micatro-mods' }, 'Micatro Mods →'))),
    mcSection('Getting there', null,
      h('ul', { class: 'mc-list' },
        h('li', null, h('b', null, 'Landing page: '), 'the Micatro tile on ', h('a', { href: '/' }, 'michaelgibalerio.com'), ' opens ', h('a', { href: '/micatro/' }, '/micatro/'), '.'),
        h('li', null, h('b', null, 'Overworld: '), 'the MICATRO arcade cabinet in the ', h('b', null, 'Celadon City Game Corner'), ' (Kanto). Interact with it and answer YES — your party and position are saved, and the game’s back link returns you to the overworld.'),
        h('li', null, h('b', null, 'Watch a friend: '), 'a logged-in player’s run is broadcast live to their friends. When a friend is playing, they show up in the ', h('b', null, 'Live now'), ' hub on the Battlecards start page, the topbar’s ', h('b', null, 'Watch'), ' list, and the overworld friends list (“Playing Micatro — Ante 3”). Watching is read-only (/micatro/?spectate=<name>), up to 10 spectators per run, with chat.'),
        h('li', null, h('b', null, 'Leaderboard: '), 'the main menu’s Leaderboard ranks players by their ', h('b', null, 'best single hand'), ' score in any run (logged-in players only; the run’s ante, deck and stake are shown beside it).'))),
    mcSection('Rules in brief', 'Exactly Balatro’s rules — the details live on the pages above.',
      h('ul', { class: 'mc-list' },
        h('li', null, h('b', null, 'Antes & Blinds. '), 'Each Ante is a ', h('b', null, 'Small Blind'), ', a ', h('b', null, 'Big Blind'), ' and a ', h('a', { href: '#/micatro/blinds' }, 'Boss Blind'), ' with a nasty twist. Score at least the Blind’s chip target before your Hands run out (4 hands, 3 discards and 8 cards in hand by default; the deck and Vouchers change these). Beat the Ante 8 boss to win, then keep going in Endless mode if you like. Skip a Small or Big Blind to take its ', h('a', { href: '#/micatro/tags' }, 'Tag'), ' instead.'),
        h('li', null, h('b', null, 'Chips × Mult. '), 'Play up to 5 cards. The ', h('a', { href: '#/micatro/hands' }, 'poker hand'), ' sets base Chips and Mult; each scoring card adds its rank in Chips (Ace 11, faces 10); then ', h('a', { href: '#/micatro/enhancements' }, 'enhancements, editions and seals'), ' and your ', h('a', { href: '#/micatro/jokers' }, 'Jokers'), ' (left to right) add to it. Score = Chips × Mult. Discards swap cards for new draws.'),
        h('li', null, h('b', null, 'Money & the Shop. '), 'Clearing a Blind pays its reward plus $1 per unused hand and $1 interest per $5 held (up to $5). The Shop sells Jokers (5 slots max) and ', h('a', { href: '#/micatro/consumables' }, 'Tarot / Planet / Spectral'), ' cards (2 consumable slots), one ', h('a', { href: '#/micatro/vouchers' }, 'Voucher'), ' per Ante, and two ', h('a', { href: '#/micatro/boosters' }, 'booster packs'), '; rerolls start at $5. Sell a card for half its price.'),
        h('li', null, h('b', null, 'Packs. '), 'Open a pack to choose 1 (or 2 from a Mega) of its cards: Arcana = Tarots used on your hand right there, Celestial = Planets that level a hand, Spectral = powerful but risky, Standard = playing cards for your deck, Buffoon = Jokers.'),
        h('li', null, h('b', null, 'Decks & Stakes. '), 'Start a run on any of the ', h('a', { href: '#/micatro/decks' }, '15 decks'), ' and ', h('a', { href: '#/micatro/stakes' }, '8 stakes'), ' (each stake adds a new handicap on top of the ones before). Seeded runs are supported.'))),
    mcSection('Controls', 'Mouse, touch, keyboard and controller all work. Spectators can open card info but not act.',
      h('h3', { class: 'mc-h3' }, 'Mouse & touch'),
      table(['Input', 'Action'], [
        ['Click / tap a hand card', 'Select it (up to 5); again to deselect'],
        ['Click / tap a Joker, consumable, shop item or pack card', 'Select it and show its buttons: Sell · Use · Buy · Buy & Use · Redeem · Open · Select'],
        ['Drag a hand card, Joker or consumable', 'Reorder it (Joker order matters for scoring)'],
        ['Hover (mouse) / long-press (touch)', 'Card info tooltip'],
        ['Play Hand / Discard, Sort Hand: Rank / Suit', 'The on-table buttons'],
      ]),
      h('h3', { class: 'mc-h3' }, 'Keyboard'),
      h('p', { class: 'muted' }, 'The keyboard drives the same gold reticle as a controller, so everything a mouse can do works from the keys: arrows / WASD move it, Z = confirm, X = cancel, C = secondary, V = context, Q / E = LB / RB, Enter = Start, Backspace = Select (see the Controller table). While it drives, the hint bar shows the keys. The hotkeys below work too.'),
      table(['Key', 'When', 'Action'], [
        [kbd('Arrows', 'WASD'), 'Any time', 'Move the reticle'],
        [kbd('Z'), 'Any time', 'Choose / buy / take / press (hold Z + ← → moves a card)'],
        [kbd('X'), 'Any time', 'Close a dialog · deselect'],
        [kbd('C'), 'Any time', 'Sell · buy & use · sort the hand (rank ⇄ suit)'],
        [kbd('V'), 'Any time', 'Card info on / off'],
        [kbd('Q', 'E'), 'Any time', 'The screen’s two main buttons: Play / Discard · Select / Skip blind · Next Round / Reroll · Cash Out · Skip pack'],
        [kbd('Enter'), 'In a run', 'Pause menu'],
        [kbd('Backspace'), 'In a run', 'Deck view'],
        [kbd('P'), 'Choosing cards', 'Play hand'],
        [kbd('Delete'), 'Choosing cards', 'Discard'],
        [kbd('1', '…', '9', '0'), 'Choosing cards', 'Select / deselect the Nth card in hand'],
        [kbd('R'), 'Choosing cards', 'Sort hand by rank (hold R: restart the run)'],
        [kbd('Space'), 'Blind select · round won · Pages', 'Select the blind · cash out · take the raised Page'],
        [kbd('N'), 'Shop', 'Next round'],
        [kbd('R'), 'Shop', 'Reroll'],
        [kbd('I'), 'Any time in a run', 'Run info (hand levels, blinds, vouchers)'],
        [kbd('Esc'), 'Any time', 'Close a dialog, else open Options'],
        [kbd('Q', 'E', 'C', 'Space'), 'Watching a replay', 'Step back / forward · play / pause'],
      ]),
      h('h3', { class: 'mc-h3' }, 'Controller'),
      h('p', { class: 'muted' }, 'Everyone, guests included. Nintendo layout like the rest of the site — right face confirms, bottom face cancels; remap in the overworld’s OPTIONS → CONTROLS (see ', h('a', { href: '#/controls' }, 'Controls'), '). A gold reticle marks the focus; the hint bar shows the live button names.'),
      table(['Button', 'Action'], [
        ['Stick / D-pad', 'Move the reticle between every card and button (or the open dialog)'],
        ['Right face (confirm)', 'Hand card: select · shop item: buy · pack card: take · owned Joker/consumable: select (again = use the consumable) · button: press'],
        ['Hold confirm + ◄ ►', 'Move the focused hand card, Joker or consumable'],
        ['Top face (secondary)', 'Owned card: sell · shop consumable: buy & use · otherwise: sort hand (rank ⇄ suit)'],
        ['Left face (context)', 'Card info tooltips on / off'],
        ['LB / RB', 'The screen’s two main buttons: Play Hand / Discard · Select / Skip blind · Next Round / Reroll · Cash Out · Skip pack'],
        ['Bottom face (cancel)', 'Close a dialog · deselect'],
        ['Start', 'Pause menu (options, speed, run info, deck, quit)'],
        ['Select', 'Deck view'],
      ])));
}

let mcJokerQ = '', mcJokerRarity = 'all';
async function micatroJokersView() {
  content.replaceChildren(h('h1', null, 'Jokers'), h('p', { class: 'muted' }, 'Loading…'));
  const D = await mcLoadOr('Jokers'); if (!D || !mcStillOn('jokers')) return;
  const grid = h('div', { class: 'mc-grid' });
  const count = h('div', { class: 'result-count' });
  const draw = () => {
    const q = mcJokerQ.trim().toLowerCase();
    const list = D.jokers.filter(j => (mcJokerRarity === 'all' || j.rarity === mcJokerRarity)
      && (!q || (j.name + ' ' + j.lines.join(' ')).replace(/\{[^}]*\}/g, '').toLowerCase().includes(q)));
    grid.replaceChildren(...list.map(j => mcTile(j.soul ? [['Joker', j.soul], ['Joker', j.pos]] : [['Joker', j.pos]], j,
      [mcBadge(j.rarity, MC_BADGE[j.rarity]), mcCost(j.cost)],
      !j.bp ? h('div', { class: 'mc-note' }, 'Not copyable by Blueprint / Brainstorm') : null, { cls: 'mc-joker' })));
    if (!list.length) grid.replaceChildren(h('p', { class: 'muted' }, 'No jokers match.'));
    count.replaceChildren(String(list.length), h('span', null, ' of ' + D.jokers.length + ' jokers'));
  };
  const search = h('input', { type: 'search', class: 'mc-search', placeholder: 'Search jokers (name or text)…', value: mcJokerQ, autocomplete: 'off' });
  search.oninput = () => { mcJokerQ = search.value; draw(); };
  const sel = h('select', { class: 'adv-select mc-select' }, ['all', 'Common', 'Uncommon', 'Rare', 'Legendary'].map(r =>
    h('option', { value: r, selected: r === mcJokerRarity ? '' : null }, r === 'all' ? 'All rarities' : r)));
  sel.onchange = () => { mcJokerRarity = sel.value; draw(); };
  content.replaceChildren(mcBack(),
    h('div', { class: 'gallery-heading' },
      h('div', null, h('h1', null, 'Jokers'), h('p', { class: 'muted' }, 'All 150, in collection order, with their base values. Jokers score left to right; the shop rolls 70% Common / 25% Uncommon / 5% Rare — Legendaries come only from The Soul.')),
      count),
    h('div', { class: 'mc-filters' }, search, sel),
    grid);
  draw();
}

let mcConsTab = 'tarots';
async function micatroConsumablesView() {
  content.replaceChildren(h('h1', null, 'Consumables'), h('p', { class: 'muted' }, 'Loading…'));
  const D = await mcLoadOr('Consumables'); if (!D || !mcStillOn('consumables')) return;
  const TABS = [
    ['tarots', 'Tarot', D.tarots, 'Tarot cards change the cards in your hand or give money / cards. Bought in the shop or used straight from an Arcana pack.'],
    ['planets', 'Planet', D.planets, 'Each Planet levels up one poker hand (more base Chips and Mult). The three dwarf planets level the secret hands and only appear once you have played them.'],
    ['spectrals', 'Spectral', D.spectrals, 'Powerful, risky cards from Spectral packs (and rarely the shop on the Ghost Deck). The Soul (in Arcana and Spectral packs) and Black Hole (in Celestial and Spectral packs) are rare finds.'],
  ];
  const want = mcHashParam('item'); // (?item= opens the tab that holds it)
  if (want) { const t = TABS.find(x => x[2].some(c => c.key === want)); if (t) mcConsTab = t[0]; }
  const body = h('div');
  const bar = h('div', { class: 'lq-sizebar mc-tabs' });
  const draw = () => {
    const [, label, list, blurb] = TABS.find(t => t[0] === mcConsTab);
    bar.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.tab === mcConsTab));
    body.replaceChildren(h('p', { class: 'muted' }, blurb),
      h('div', { class: 'mc-grid' }, list.map(c => mcTile(c.key === 'c_soul' ? [['centers', D.soulPos], ['Tarot', c.pos]] : [['Tarot', c.pos]], c,
        [mcBadge(c.dwarf ? 'Dwarf Planet' : label, MC_BADGE[label]), mcCost(c.cost)],
        c.hidden ? h('div', { class: 'mc-note' }, 'Rare: can replace a card in a pack') : null))));
  };
  for (const [k, label, list] of TABS) bar.append(h('button', { type: 'button', class: 'lq-sizebtn bal-btn bal-sm', 'data-tab': k, onclick: () => { mcConsTab = k; draw(); } }, label + ' (' + list.length + ')'));
  content.replaceChildren(mcBack(), mcHead('Tarot, Planet & Spectral', D.tarots.length + D.planets.length + D.spectrals.length, 'consumables'), bar, body);
  draw();
}

async function micatroVouchersView() {
  content.replaceChildren(h('h1', null, 'Vouchers'), h('p', { class: 'muted' }, 'Loading…'));
  const D = await mcLoadOr('Vouchers'); if (!D || !mcStillOn('vouchers')) return;
  const nameOf = k => (D.vouchers.find(v => v.key === k) || {}).name || k;
  content.replaceChildren(mcBack(),
    mcHead('Vouchers', D.vouchers.length, 'vouchers', 'One Voucher is for sale in the shop each Ante ($10). Each comes as a base + an upgrade; the upgrade only appears after you redeem its base. Effects are permanent for the run.'),
    h('div', { class: 'mc-grid' }, D.vouchers.map(v => mcTile([['Voucher', v.pos]], v,
      [mcBadge(v.requires ? 'Upgrade' : 'Voucher', v.requires ? '#c2410c' : MC_BADGE.Voucher), mcCost(v.cost)],
      v.requires ? h('div', { class: 'mc-note' }, 'Requires ', h('b', null, v.requires.map(nameOf).join(', '))) : null))));
}

async function micatroBoostersView() {
  content.replaceChildren(h('h1', null, 'Booster Packs'), h('p', { class: 'muted' }, 'Loading…'));
  const D = await mcLoadOr('Booster Packs'); if (!D || !mcStillOn('boosters')) return;
  const KINDS = [['Arcana', 'Tarot cards, used right away on a hand of 8 dealt from your deck.'], ['Celestial', 'Planet cards that level up poker hands.'],
    ['Spectral', 'Spectral cards, used right away on a hand dealt from your deck.'], ['Standard', 'Playing cards (often enhanced, with editions or seals) added to your deck.'],
    ['Buffoon', 'Jokers.']];
  const total = D.boosters.reduce((n, b) => n + (b.weight || 0), 0);
  content.replaceChildren(mcBack(),
    mcHead('Booster Packs', D.boosters.length, 'packs', 'Two packs are in every shop. Normal packs show 3 cards (Buffoon/Spectral 2), Jumbo 5 (4), Mega 5 (4) and let you take 2. Each kind has several art variants. “Odds” is the pack’s share of the shop’s pack slot.'),
    ...KINDS.map(([kind, blurb]) => {
      const list = D.boosters.filter(b => b.kind === kind);
      return mcSection(kind + ' Packs', blurb, h('div', { class: 'mc-grid' }, list.map(b => mcTile([['Booster', b.pos]], b,
        [mcBadge(kind, MC_BADGE.Booster), mcCost(b.cost)],
        h('div', { class: 'mc-note' }, 'Choose ' + b.choose + ' of ' + b.size + ' · odds ' + (100 * b.weight / total).toFixed(1) + '%')))));
    }));
}

async function micatroTagsView() {
  content.replaceChildren(h('h1', null, 'Skip Tags'), h('p', { class: 'muted' }, 'Loading…'));
  const D = await mcLoadOr('Skip Tags'); if (!D || !mcStillOn('tags')) return;
  content.replaceChildren(mcBack(),
    mcHead('Skip Tags', D.tags.length, 'tags', 'Skipping a Small or Big Blind gives up its reward and the shop that follows, but grants the Tag shown under it. Some tags only appear from a given Ante.'),
    h('div', { class: 'mc-rows' }, D.tags.map(t => h('div', { class: 'mc-row', 'data-key': t.key },
      mcSprite([['tags', t.pos]], null, 1, t.name),
      h('div', { class: 'mc-row-body' },
        h('div', { class: 'mc-nm' }, t.name, t.minAnte ? h('span', { class: 'mc-pill' }, 'Ante ' + t.minAnte + '+') : null),
        mcDesc(t.lines), mcInfo(t.info))))));
}

async function micatroBlindsView() {
  content.replaceChildren(h('h1', null, 'Blinds'), h('p', { class: 'muted' }, 'Loading…'));
  const D = await mcLoadOr('Blinds'); if (!D || !mcStillOn('blinds')) return;
  const row = b => h('div', { class: 'mc-row mc-blind', 'data-key': b.key, style: b.colour ? 'border-left-color:' + b.colour : null },
    mcSprite([['blind', b.pos]], 'mc-chip', 1, b.name),
    h('div', { class: 'mc-row-body' },
      h('div', { class: 'mc-nm' }, b.name,
        b.minAnte ? h('span', { class: 'mc-pill' }, b.showdown ? 'Ante 8, 16, …' : 'Ante ' + b.minAnte + '+') : null,
        h('span', { class: 'mc-pill mc-x' }, '×' + b.mult + ' score'), h('span', { class: 'mc-pill mc-money' }, '$' + b.dollars),
        b.colour ? h('span', { class: 'mc-swatch', title: 'Boss colour ' + b.colour, style: 'background:' + b.colour }) : null),
      b.lines.length ? mcDesc(b.lines) : h('div', { class: 'mc-desc muted' }, 'No effect.')));
  const plain = D.blinds.filter(b => !b.boss), bosses = D.blinds.filter(b => b.boss && !b.showdown).sort((a, b) => a.minAnte - b.minAnte || a.name.localeCompare(b.name));
  const finals = D.blinds.filter(b => b.showdown);
  const ac = D.anteChips;
  content.replaceChildren(mcBack(),
    mcHead('Blinds', D.blinds.length, 'blinds', 'Every Ante is a Small Blind, a Big Blind and a Boss Blind. The target score is the Ante’s base chips × the Blind’s multiplier. Bosses are drawn from those whose minimum Ante you have reached (no repeats until the pool runs dry); every 8th Ante is a Showdown boss instead.'),
    mcSection('Blind targets', 'Base chips per Ante (Small Blind = ×1, Big = ×1.5, most Bosses = ×2). The Plasma Deck doubles them all.',
      h('div', { class: 'mc-scroll' }, h('table', { class: 'mc-table' },
        h('thead', null, h('tr', null, h('th', null, 'Ante'), ...[1, 2, 3, 4, 5, 6, 7, 8].map(a => h('th', null, a)))),
        h('tbody', null,
          h('tr', null, h('th', null, 'White / Red Stake'), ...ac[1].map(n => h('td', null, n.toLocaleString('en-US')))),
          h('tr', null, h('th', null, 'Green / Black / Blue'), ...ac[2].map(n => h('td', null, n.toLocaleString('en-US')))),
          h('tr', null, h('th', null, 'Purple / Orange / Gold'), ...ac[3].map(n => h('td', null, n.toLocaleString('en-US')))))))),
    mcSection('Small & Big Blinds', null, h('div', { class: 'mc-rows' }, plain.map(row))),
    mcSection('Boss Blinds', 'Sorted by the first Ante they can appear on. Chip sprite = frame 0 of the animated chip; the left stripe is the boss colour.', h('div', { class: 'mc-rows' }, bosses.map(row))),
    mcSection('Showdown Blinds', 'The Ante 8 finisher (and every 8th Ante in Endless).', h('div', { class: 'mc-rows' }, finals.map(row))));
}

async function micatroDecksView() {
  content.replaceChildren(h('h1', null, 'Decks'), h('p', { class: 'muted' }, 'Loading…'));
  const D = await mcLoadOr('Decks'); if (!D || !mcStillOn('decks')) return;
  content.replaceChildren(mcBack(),
    mcHead('Decks', D.decks.length, 'decks', 'The deck you pick on the New Run screen. Every deck is unlocked in Micatro.'),
    h('div', { class: 'mc-grid' }, D.decks.map(d => mcTile([['centers', d.pos]], d, null))));
}

async function micatroStakesView() {
  content.replaceChildren(h('h1', null, 'Stakes'), h('p', { class: 'muted' }, 'Loading…'));
  const D = await mcLoadOr('Stakes'); if (!D || !mcStillOn('stakes')) return;
  content.replaceChildren(mcBack(),
    mcHead('Stakes', D.stakes.length, 'stakes', 'The difficulty you pick on the New Run screen. Each stake keeps every handicap of the ones below it.'),
    h('div', { class: 'mc-rows' }, D.stakes.map(s => h('div', { class: 'mc-row', 'data-key': s.key },
      mcSprite([['chips', s.pos]], null, 1, s.chip),
      h('div', { class: 'mc-row-body' }, h('div', { class: 'mc-nm' }, s.name, h('span', { class: 'mc-pill' }, 'Level ' + s.level)), mcDesc(s.lines))))),
    h('p', { class: 'muted' }, 'The Eternal, Perishable and Rental stickers are described on ', h('a', { href: '#/micatro/enhancements' }, 'Enhancements, Editions & Seals'), '.'));
}

/** A small playing card: base card + rank/suit front (+ an enhancement in place of the base). */
const mcPlaying = (D, code, scale, under) => mcSprite([['deck', D.cards[code]], ['centers', under || D.basePos]], 'mc-pc', scale, code);
async function micatroHandsView() {
  content.replaceChildren(h('h1', null, 'Poker Hands'), h('p', { class: 'muted' }, 'Loading…'));
  const D = await mcLoadOr('Poker Hands'); if (!D || !mcStillOn('hands')) return;
  content.replaceChildren(mcBack(),
    mcHead('Poker Hands', D.hands.length, 'hands', 'Base Chips × Mult at level 1, and what each level (from its Planet card) adds. The highest-ranking hand your cards make is the one scored; only the cards that form it score (dimmed cards below don’t). Secret hands (Five of a Kind, Flush House, Flush Five) need duplicate cards in your deck and stay hidden until first played.'),
    h('div', { class: 'mc-hands' }, D.hands.map(hd => h('div', { class: 'mc-hand', 'data-key': hd.name },
      h('div', { class: 'mc-hand-info' },
        h('div', { class: 'mc-nm' }, hd.name, hd.secret ? h('span', { class: 'mc-pill' }, 'Secret') : null),
        h('div', { class: 'mc-score' }, h('span', { class: 'mc-chipsbox' }, hd.chips), ' × ', h('span', { class: 'mc-multbox' }, hd.mult)),
        h('div', { class: 'mc-note' }, 'Per level: ', h('b', { style: 'color:' + MC_COL.chips }, '+' + hd.lChips + ' Chips'), ' ', h('b', { style: 'color:' + MC_COL.mult }, '+' + hd.lMult + ' Mult'), hd.planet ? ' · ' + hd.planet : ''),
        mcDesc(hd.lines)),
      h('div', { class: 'mc-example' }, (hd.example || []).map(([code, scores]) => {
        const el = mcPlaying(D, code, 0.5);
        if (!scores) el.classList.add('mc-dim');
        return el;
      }))))));
}

async function micatroEnhancementsView() {
  content.replaceChildren(h('h1', null, 'Enhancements, Editions & Seals'), h('p', { class: 'muted' }, 'Loading…'));
  const D = await mcLoadOr('Enhancements'); if (!D || !mcStillOn('enhancements')) return;
  const FRONTS = { m_bonus: 'H_K', m_mult: 'C_Q', m_wild: 'D_J', m_glass: 'S_A', m_steel: 'H_T', m_stone: null, m_gold: 'D_7', m_lucky: 'C_7' };
  const joker = (D.jokers.find(j => j.key === 'j_joker') || {}).pos || { x: 0, y: 0 };
  content.replaceChildren(mcBack(),
    mcHead('Enhancements, Editions & Seals', null, null, 'Modifiers a playing card (or Joker) can carry. Tarot cards enhance; Spectral cards add seals and editions; Standard packs can roll all three.'),
    mcSection('Enhancements', 'One per playing card — replaces the card’s base. Stone Cards have no rank or suit.',
      h('div', { class: 'mc-grid' }, D.enhancements.map(e => mcTile(FRONTS[e.key] ? [['deck', D.cards[FRONTS[e.key]]], ['centers', e.pos]] : [['centers', e.pos]], e, [mcBadge('Enhancement', '#8389dd')])))),
    mcSection('Editions', 'On Jokers and playing cards (Negative only on Jokers / consumables). The shimmer here is a stand-in for the in-game shader.',
      h('div', { class: 'mc-grid' }, D.editions.map(e => mcTile([['Joker', joker]], e, [mcBadge('Edition', '#4ca893')], null, { sprCls: 'mc-ed mc-ed-' + e.key.slice(2) })))),
    mcSection('Seals', 'One per playing card, drawn in its corner.',
      h('div', { class: 'mc-grid' }, D.seals.map(s => mcTile([['centers', s.pos], ['deck', D.cards.S_A], ['centers', D.basePos]], s, [mcBadge('Seal', MC_COL[s.key.toLowerCase()] || '#6b7793')])))),
    mcSection('Stickers', 'Shop Jokers on the higher ', h('a', { href: '#/micatro/stakes' }, 'stakes'), ' can carry these.',
      h('div', { class: 'mc-grid' }, D.stickers.map(s => mcTile([['stickers', s.pos], ['Joker', joker]], s, [mcBadge('Sticker', MC_COL[s.key])])))));
}

async function micatroChallengesView() {
  content.replaceChildren(h('h1', null, 'Challenges'), h('p', { class: 'muted' }, 'Loading…'));
  const D = await mcLoadOr('Challenges'); if (!D || !mcStillOn('challenges')) return;
  const list = D.challenges || [];
  content.replaceChildren(mcBack(),
    mcHead('Challenges', list.length, 'challenges', 'Balatro’s challenge runs (main menu → Challenges). Each plays on the Challenge Deck at the first stake, with its own rules, starting cards, bans and deck. The text is the Challenges screen’s own.'),
    h('div', { class: 'mc-rows' }, list.map(c => mcModRow(c))));
}

// ---------- Micatro mods + native features (big numbers, deck editor, replays) ----------
// Data: designwiki/data/micatro_mods.json (index: credits, options, systems, intended-design
// fixes, counts, every mod atlas, the feature pages) and designwiki/data/micatro_mods/<id>.json
// (one mod's content sections), generated from the mod modules by
// tools/micatro/gen_designwiki_mods.mjs. Mod art is a CSS cell of the mod's own atlas
// (/micatro/mods/<id>/assets/2x/..., the mod-art Pages project in production).
let mcModsPromise = null;
const mcModPromises = {};
function loadMicatroMods() {
  if (!mcModsPromise) mcModsPromise = fetch('data/micatro_mods.json' + CB).then(r => { if (!r.ok) throw new Error('micatro_mods.json ' + r.status); return r.json(); })
    .then(D => { for (const [name, a] of Object.entries(D.atlases || {})) MC_ATLAS['@' + name] = [a.src, a.w, a.h, a.cw, a.ch, a.tiles ? a : null]; return D; });
  return mcModsPromise;
}
function loadMicatroMod(id) {
  if (!mcModPromises[id]) mcModPromises[id] = loadMicatroMods().then(() => fetch('data/micatro_mods/' + encodeURIComponent(id) + '.json' + CB))
    .then(r => { if (!r.ok) throw new Error(id + '.json ' + r.status); return r.json(); });
  return mcModPromises[id];
}
/** replaceChildren that skips the null of an absent optional section (replaceChildren would print "null"). */
const mcPut = (...nodes) => content.replaceChildren(...nodes.filter(n => n != null));
const mcOn = (...seg) => { const p = location.hash.slice(1).split('?')[0].split('/').filter(Boolean); return p[0] === 'micatro' && seg.every((s, i) => (p[i + 1] || '') === s) && p.length === seg.length + 1; };
const mcHashParam = k => new URLSearchParams(location.hash.split('?')[1] || '').get(k);
const mcModBack = () => h('p', { class: 'lp-back' }, h('a', { href: '#/micatro-mods' }, '← Micatro Mods'));
/** Art layers of a generated item (['@atlas' | vanilla atlas, pos] top-most first), or a blank card. */
function mcArt(it, cls, scale = 1) {
  const layers = (it.art || []).filter(l => l && MC_ATLAS[l[0]]);
  if (!layers.length) return h('div', { class: 'mc-spr mc-noart' + (it.sq ? ' sq' : ''), title: it.name }, '?');
  return mcSprite(layers, cls || (it.chip ? 'mc-chip' : null), scale, it.name);
}
const mcPills = it => (it.pills || []).map(p => h('span', { class: 'mc-pill' + (p.cls ? ' mc-' + p.cls : '') + (p.off ? ' mc-off' : '') }, p.text));
/** A mod badge on an item listed outside its mod's page (links to the mod page). */
const mcModTag = m => m ? h('a', { class: 'mc-modtag', href: '#/micatro-mods/mod/' + m.id, 'data-mod': m.id, title: m.name + ' — the mod’s page', style: m.badge ? '--mod:' + m.badge : null }, m.name) : null;
/** A joker's forms (tools/micatro/designwiki_forms.mjs: Deoxys's formes, Castform's weather, Vivillon's patterns...): each one's
 *  art, name and text; the run's-state ones say so; cosmetic ones (same text) in one row of sprites. */
function mcForms(it) {
  const F = it.forms;
  if (!F || F.length < 2) return null;
  const real = F.filter(f => !f.cosmetic), cos = F.filter(f => f.cosmetic);
  const spr = f => { const L = ((f.art && f.art.length) ? f.art : (it.art || [])).filter(l => l && MC_ATLAS[l[0]]); return L.length ? mcSprite(L, 'mc-form-spr', 0.4, f.name) : null; };
  return h('details', { class: 'mc-forms', open: F.length <= 6 ? '' : null },
    h('summary', null, 'Forms (' + F.length + ')' + (cos.length ? ' · ' + cos.length + ' cosmetic' : '')),
    real.map(f => h('div', { class: 'mc-form', 'data-form': f.name }, spr(f),
      h('div', null, h('b', null, f.name), f.base ? h('span', { class: 'muted' }, ' (the card above)') : null,
        f.lines && f.lines.length && !f.covered ? h('div', { html: f.lines.map(l => mcMarkup(l)).join('<br>') }) : null,
        f.covered ? h('div', { class: 'mc-form-st' }, 'Same text: the card’s own text describes this form' + (f.state ? ' (reached by the run’s state)' : '')) : null,
        f.state && !f.covered ? h('div', { class: 'mc-form-st' }, f.lines ? 'Reached by the run’s state' : 'Reached by the run’s state — the card text above covers it') : null))),
    cos.length ? h('div', { class: 'mc-form-cos' }, h('b', null, 'Cosmetic (same text, own art): '), cos.map(f => h('span', { class: 'mc-form-c', 'data-form': f.name, title: f.name }, spr(f), h('span', null, f.name)))) : null);
}
function mcModTile(it, mod) {
  return h('div', { class: 'mc-tile' + (it.edition ? ' mc-edtile' : ''), 'data-key': it.key, id: 'mc-' + it.key, 'data-mod': mod ? mod.id : null },
    h('div', { class: 'mc-art' }, mcArt(it)),
    h('div', { class: 'mc-nm' }, it.name),
    mod ? h('div', { class: 'mc-badges' }, mcModTag(mod)) : null,
    h('div', { class: 'mc-badges' }, (it.badges || []).map(b => mcBadge(b.label, b.colour)), mcCost(it.cost)),
    mcDesc(it.lines, it.colours), mcInfo(it.info), mcForms(it),
    it.note ? h('div', { class: 'mc-note' }, it.note) : null,
    it.pills && it.pills.length ? h('div', { class: 'mc-badges' }, mcPills(it)) : null);
}
function mcModRow(it, mod) {
  return h('div', { class: 'mc-row' + (it.chip ? ' mc-blind' : '') + (it.colour && !it.chip ? ' mc-colrow' : ''), 'data-key': it.key, id: 'mc-' + it.key, 'data-mod': mod ? mod.id : null, style: it.colour ? 'border-left-color:' + it.colour : null },
    it.art ? mcArt(it, null, it.sq || it.chip ? 1 : 0.5) : null,
    h('div', { class: 'mc-row-body' },
      h('div', { class: 'mc-nm' }, it.name, mcModTag(mod), (it.badges || []).map(b => mcBadge(b.label, b.colour)), mcPills(it),
        it.colour ? h('span', { class: 'mc-swatch', style: 'background:' + it.colour }) : null),
      it.lines && it.lines.length ? mcDesc(it.lines, it.colours) : h('div', { class: 'mc-desc muted' }, 'No effect.'), mcInfo(it.info)));
}
function mcModHand(it, mod) {
  return h('div', { class: 'mc-hand', 'data-key': it.key, id: 'mc-' + it.key, 'data-mod': mod ? mod.id : null },
    h('div', { class: 'mc-hand-info' },
      h('div', { class: 'mc-nm' }, it.name, mcModTag(mod), it.secret ? h('span', { class: 'mc-pill' }, 'Secret') : null),
      h('div', { class: 'mc-score' }, h('span', { class: 'mc-chipsbox' }, it.chips), ' × ', h('span', { class: 'mc-multbox' }, it.mult)),
      h('div', { class: 'mc-note' }, 'Per level: ', h('b', { style: 'color:' + MC_COL.chips }, '+' + it.lChips + ' Chips'), ' ', h('b', { style: 'color:' + MC_COL.mult }, '+' + it.lMult + ' Mult')),
      mcDesc(it.lines)));
}
const mcPlural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
const MC_SECTION_UNIT = { jokers: ['joker', 'jokers'], vouchers: ['voucher', 'vouchers'], boosters: ['pack', 'packs'], decks: ['deck', 'decks'], tags: ['tag', 'tags'], blinds: ['blind', 'blinds'], stakes: ['stake', 'stakes'] };

// ---------- the Micatro Mods section (#/micatro-mods) ----------
// A peer of the vanilla Micatro section: an overview (#/micatro-mods), one page per KIND of item across
// every mod (#/micatro-mods/<category>, from micatro_mods.json `categories`), and one page per mod
// (#/micatro-mods/mod/<id>). Category pages keep their filters in the hash (?mod= ?type= ?rarity= ?q=)
// so a filtered view is a link; ?item=<key> highlights one entry.
const MM = '#/micatro-mods';
const mmOn = (...seg) => { const p = location.hash.slice(1).split('?')[0].split('/').filter(Boolean); return p[0] === 'micatro-mods' && seg.every((s, i) => (p[i + 1] || '') === s) && p.length === seg.length + 1; };
const mmBack = () => h('p', { class: 'lp-back' }, h('a', { href: MM }, '← Micatro Mods'));
const mmFail = title => content.replaceChildren(h('h1', null, title), h('p', { class: 'muted' }, 'Could not load the mod data.'));
/** A generated item drawn the way its section draws it (tile / row / hand), with its mod's badge. */
const mmItem = (kind, it, mod) => kind === 'row' ? mcModRow(it, mod) : kind === 'hand' ? mcModHand(it, mod) : mcModTile(it, mod);
const mmText = it => (it.name + ' ' + (it.lines || []).join(' ') + ' ' + (it.badges || []).map(b => b.label).join(' ') + ' ' + (it.info || []).map(i => i.name + ' ' + i.lines.join(' ')).join(' '))
  .replace(/\{[^}]*\}/g, '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); // (Blåhaj is found as "blahaj")
/** A category's cover sprite (cards at half size, square art at full), or a text stand-in. */
function mmCover(cover, cls) {
  const layers = cover ? cover.art.filter(l => l && MC_ATLAS[l[0]]) : [];
  return layers.length ? mcSprite(layers, cls, cover.sq ? 1 : 0.5, cover.name) : h('span', { class: (cls || '') + ' mc-idx-txt' }, '♠♥');
}
/** Section id -> category id (every mod section belongs to one category page). */
const mmCatOf = D => { const o = {}; for (const c of D.categories || []) for (const s of c.sections) o[s.id] = c.id; return o; };

// ---------- incremental rendering of the big lists (Pokermon alone has 457 jokers)
// A list is a run of "slots" (a container + the items it will hold, in page order). The first MM_PAGE
// items are drawn at once; the rest come MM_PAGE at a time as the footer nears the viewport
// (IntersectionObserver), or from its Show more / Show all buttons. A slot (and its heading) stays
// hidden until it has a drawn item. Sprites are CSS backgrounds, so an undrawn card fetches no atlas.
const MM_PAGE = 60;
/** slots: [{wrap, items, draw(item) -> node, show?: [els], block?: el}]; first = items to draw up front. */
function mmPager(slots, first, stillOn) {
  const total = slots.reduce((n, sl) => n + sl.items.length, 0);
  let budget = Math.max(MM_PAGE, Math.ceil((first || 0) / MM_PAGE) * MM_PAGE);
  const more = h('button', { type: 'button', class: 'mm-more bal-btn bal-blue' }), all = h('button', { type: 'button', class: 'mm-more mm-all bal-btn bal-grey' });
  const left = h('span', { class: 'muted mm-left' });
  const foot = h('div', { class: 'mm-pager' }, left, more, all);
  let io = null;
  const fill = () => {
    let room = budget, drawn = 0;
    const blocks = new Map();
    for (const sl of slots) {
      sl.n = sl.n || 0;
      const want = Math.min(sl.items.length, Math.max(0, room));
      if (sl.n < want) {
        const frag = document.createDocumentFragment();
        while (sl.n < want) frag.appendChild(sl.draw(sl.items[sl.n++]));
        sl.wrap.appendChild(frag);
      }
      room -= sl.items.length; drawn += sl.n;
      sl.wrap.hidden = !sl.n;
      for (const el of sl.show || []) el.hidden = !sl.n;
      if (sl.block) blocks.set(sl.block, (blocks.get(sl.block) || 0) + sl.n);
    }
    for (const [b, n] of blocks) b.hidden = !n;
    const rest = total - drawn;
    foot.hidden = rest <= 0;
    left.textContent = 'Showing ' + drawn.toLocaleString('en-US') + ' of ' + total.toLocaleString('en-US') + '.';
    more.textContent = 'Show ' + Math.min(MM_PAGE, rest) + ' more';
    all.textContent = 'Show all ' + total.toLocaleString('en-US');
    if (rest <= 0 && io) { io.disconnect(); io = null; }
    else if (io) { io.unobserve(foot); io.observe(foot); } // (re-checks at once: keeps filling while the footer is still in view)
  };
  const grow = n => { budget += n; fill(); };
  more.onclick = () => grow(MM_PAGE);
  all.onclick = () => grow(total);
  if (typeof IntersectionObserver === 'function') io = new IntersectionObserver(es => {
    if (!stillOn() || !foot.isConnected) { if (io) io.disconnect(); io = null; return; }
    if (es.some(e => e.isIntersecting) && !foot.hidden) grow(MM_PAGE);
  }, { rootMargin: '0px 0px 900px 0px' });
  return { foot, total, start() { fill(); }, stop() { if (io) io.disconnect(); io = null; } };
}
/** The draw position of an item in a pager's slots (-1 when absent). */
const mmSlotIndex = (slots, pred) => { let i = 0; for (const sl of slots) { const k = sl.items.findIndex(pred); if (k >= 0) return i + k; i += sl.items.length; } return -1; };

async function micatroModsView() {
  content.replaceChildren(h('h1', null, 'Micatro Mods'), h('p', { class: 'muted' }, 'Loading…'));
  let D; try { D = await loadMicatroMods(); } catch (e) { return mmFail('Micatro Mods'); }
  if (!mmOn()) return;
  const total = D.mods.reduce((n, m) => n + m.total, 0);
  const cats = D.categories || [];
  const art = ['jokers', 'new-consumables'].map(id => (cats.find(c => c.id === id) || {}).cover).filter(c => c && c.art.some(l => MC_ATLAS[l[0]]));
  mcPut(
    h('div', { class: 'mc-hero' },
      h('div', null,
        h('h1', null, 'Micatro Mods'),
        h('p', null, D.mods.length + ' popular Balatro mods, rebuilt natively for ', h('a', { href: '#/micatro' }, 'Micatro'), ' — every card, rule and number from the originals (with their bugs fixed the way their authors meant). ', h('b', null, total.toLocaleString('en-US') + ' entries'), ' in all: browse them by kind below, or open one mod’s own page.'),
        h('p', null, h('a', { class: 'mc-play bal-btn bal-red', href: '/micatro/' }, '▶ Play Micatro'), ' ', h('span', { class: 'muted' }, 'New Run → Mods: switch any of them on for a run'))),
      art.length ? h('div', { class: 'mc-hero-art' }, art.map(c => mcSprite(c.art.filter(l => MC_ATLAS[l[0]]), null, 1, c.name))) : null),
    h('div', { class: 'lp-grid mc-index' }, cats.map(c => h('a', { class: 'lp-tile mc-idx', href: MM + '/' + c.id, 'data-cat': c.id },
      mmCover(c.cover, 'mc-idx-spr'),
      h('span', { class: 'mc-idx-txtwrap' }, h('span', { class: 'lp-name' }, c.title),
        h('span', { class: 'lp-count' }, c.count.toLocaleString('en-US') + ' entries · ' + mcPlural(Object.keys(c.perMod).length, 'mod', 'mods')))))),
    mcSection('By mod', 'Each mod’s own page: credits, how to turn it on, its options, the bugs fixed as its author intended, and all of its cards.',
      h('div', { class: 'mc-modgrid' }, D.mods.map(m => h('a', { class: 'lp-tile mc-modcard', href: MM + '/mod/' + m.id, 'data-mod': m.id, style: m.badge ? 'border-top:4px solid ' + m.badge : null },
        h('div', { class: 'mc-modcard-top' },
          m.cover ? mcSprite(m.cover.art.filter(l => MC_ATLAS[l[0]]), 'mc-modcover', m.cover.sq ? 1 : 0.5, m.name) : null,
          h('div', null, h('span', { class: 'lp-name' }, m.name), h('div', { class: 'mc-note mc-by' }, m.by))),
        h('div', { class: 'mc-moddesc' }, m.description),
        h('div', { class: 'lp-meta' }, h('span', { class: 'lp-count' }, m.total + ' entries' + (m.fixes.length ? ' · ' + m.fixes.length + ' fixes' : '')),
          m.requires.length ? h('span', { class: 'mc-pill' }, 'Needs ' + m.requires.map(r => (D.mods.find(x => x.id === r) || { name: r }).name).join(', ')) : null))))),
    mcSection('Turning mods on', null, h('ul', { class: 'mc-list' },
      h('li', null, h('b', null, 'Per run. '), 'On the New Run screen, open ', h('b', null, 'Mods'), ' and switch on the ones you want for that run. A mod that is off is gone: none of its cards, rules or art. Mods that need another mod (Pokermon add-ons, Þe Autumn Circus) switch it on with them.'),
      h('li', null, h('b', null, 'Options. '), 'Some mods have options (Pokermon’s generations, BETMMA’s per-voucher toggles, Bunco’s reworks) under their name in the Mods panel; each mod page lists them with their defaults.'),
      h('li', null, h('b', null, 'Sleeves, challenges & skins. '), 'With a mod on, its ', h('a', { href: MM + '/sleeves' }, 'sleeves'), ' appear under the deck on the New Run screen and its ', h('a', { href: MM + '/challenges' }, 'challenges'), ' on the Challenges screen; ', h('a', { href: MM + '/skins' }, 'deck skins'), ' are picked in Options → Card skins.'),
      h('li', null, h('b', null, 'Saved with the run. '), 'The chosen mods and options are part of the run, so resuming, ', h('a', { href: '#/micatro/replays' }, 'replays'), ' and spectators load exactly the same set. Modded runs go on the leaderboard’s Modded tab.'),
      h('li', null, h('b', null, 'Art. '), 'A mod’s art downloads only when a run turns it on.'))),
    // Pokermon run badges + achievements (micatro/mods/pokermon/systems/runbadges.js, micatro/js/ui/progress.js)
    mcSection('Pokermon: Nuzlocke & Monotype runs', 'Two challenge badges every Pokermon run tracks by itself. Win the run (beat Ante 8) with one still intact to earn it.',
      h('ul', { class: 'mc-list mc-nuzlocke' },
        h('li', null, h('b', null, 'Nuzlocke. '), 'Never sell a joker, and gain at most ', h('b', null, 'one new joker per shop'), '. A “shop” runs from one blind’s start to the next blind’s start: the blind itself, its cash-out, the shop and its packs, and any tags you take by skipping before the next blind. Every way you get a new joker counts: buying one, a pack pick, a tag (Top-up, Buffoon), a card that makes one (Poké / Great / Ultra / Master Ball, Judgement, Wraith, Riff-raff) or a copy (Ankh, Invisible Joker). Evolutions, Ditto and Tera changes are the same joker, so they don’t count. Neither does a joker a Pokémon joker makes with its own effect (Tropius’s Gros Michel or Cavendish, Delibird’s Gift Card, Mew’s joker, Corsola’s Pokémon, Dragapult’s Dreepy Darts, Mewtwo’s copy): you didn’t take it, so it never ends the Nuzlocke, not even a non-Pokémon one. Jokers destroyed by an effect (Nightmare, a joker eating another, Perishable, fainting) don’t break it; only selling does.'),
        h('li', null, h('b', null, 'Monotype. '), 'Start every round (each blind) with jokers of only one Pokémon type (Grass, Fire, Water, Lightning, Psychic, Fighting, Colorless, Dark, Metal, Fairy, Dragon or Earth). It is checked only when a round begins (its first hand is dealt), after everything that happens when you select the blind: buying an off-type joker is fine if you sell it before the next round, and the shop warns you when one is in your row. A joker destroyed as you select the blind (Scyther or Ceremonial Dagger slicing the joker to its right, Madness) is gone before the check, so it can’t break it; a joker made then (Riff-raff’s Commons) is checked that same round. The type locks at the first round you start with jokers. A joker matches the run’s type if EITHER the type it had when you got it OR its current type (a Tera sticker counts) is that type; a Stellar Tera matches every type. So an evolution into another type never breaks it (Ursaring → Ursaluna keeps its gained type), and Tera-ing an off-type joker to the run’s type makes it count. Only a joker off-type both ways breaks it. A copy (Ankh, Invisible Joker) keeps the original’s Tera sticker and counts as the type the original was gained as. A joker without a type that a Pokémon joker makes with its own effect counts as its maker’s type: Tropius’s bananas are Grass, so they keep a Grass Monotype. A Pokémon made that way (Corsola’s, Mew’s) counts as its own type. At the first lock the row must share one type under this rule: the gained types are tried first (left to right), then the current types.'),
        h('li', null, h('b', null, 'Non-Pokémon jokers. '), 'Gaining any joker without a Pokémon type (a base-game joker, another mod’s joker) yourself, by any means but a Pokémon joker’s own effect, ends the Nuzlocke at once; starting a round with one ends the Monotype. (Selling it in time keeps the Monotype but, as a sell, still ends the Nuzlocke.)'),
        h('li', null, h('b', null, 'On screen. '), 'The badges sit on the HUD while the run still qualifies; when one breaks it disappears and a message says why. Run Info → Badges shows the status. Seeded and challenge runs earn nothing (like the win stickers), and runs without Pokermon show nothing.'),
        h('li', null, h('b', null, 'Rewards. '), 'The win screen, your replays and your leaderboard row show the badges earned (the row’s tag is reported by the game, like the score). Your record (Nuzlocke wins, Monotype wins per type, both at once) and five achievements (Nuzlocke, Monotype, Type Master: all 12 types, Purist: both in one run, Golden Nuzlocke: Gold Stake) are saved on your account: Main menu → Achievements. The run’s jokers and its deck get a win sticker: Pikachu for any Pokermon win, Aipom for a Nuzlocke, Ambipom for a Monotype, Arceus for both (Arceus > Ambipom > Aipom > Pikachu > the plain stake sticker), ringed in the stake’s colour.'))),
    h('p', { class: 'mc-crosslink' }, 'Balatro’s own cards, rules and controls: ', h('a', { href: '#/micatro' }, 'Micatro (the base game) →')));
}

const MM_BLIND_GROUPS = [
  ['plain', 'Small & Big Blinds', 'Replacements for the Small or Big Blind.'],
  ['boss', 'Boss Blinds', 'Drawn like Balatro’s bosses once their minimum Ante is reached.'],
  ['showdown', 'Showdown Blinds', 'Ante 8 finishers (and every 8th Ante in Endless).'],
  ['superboss', 'Superbosses', 'More Fluff’s DX bosses: redeem The Ticket and Ante 8’s boss becomes one of these, the only blind that wins the run. They also show up as showdowns past the winning Ante.'],
];
async function micatroModsCategoryView(cid) {
  content.replaceChildren(h('h1', null, 'Micatro Mods'), h('p', { class: 'muted' }, 'Loading…'));
  let D; try { D = await loadMicatroMods(); } catch (e) { return mmFail('Micatro Mods'); }
  const C = (D.categories || []).find(c => c.id === cid);
  if (!mmOn(cid)) return;
  if (!C) return notFound();
  const mods = D.mods.filter(m => C.perMod[m.id]);
  let F; try { F = await Promise.all(mods.map(m => loadMicatroMod(m.id))); } catch (e) { return mmFail(C.title); }
  if (!mmOn(cid)) return;
  const secOf = Object.fromEntries(C.sections.map(s => [s.id, s]));
  const all = []; // {it, m, sid, kind}
  mods.forEach((m, i) => { for (const s of F[i].sections) if (secOf[s.id]) for (const it of s.items) all.push({ it, m, sid: s.id, kind: s.kind }); });
  const tabs = C.sections.length > 1 && (cid === 'consumables' || cid === 'new-consumables');
  const rarities = cid === 'jokers' ? [...new Set(all.map(x => x.it.rarity).filter(Boolean))] : [];
  // filters: from the hash (a filtered view is a link); ?item= clears whatever would hide it
  const P = new URLSearchParams(location.hash.split('?')[1] || '');
  const st = {
    mod: mods.some(m => m.id === P.get('mod')) ? P.get('mod') : 'all',
    type: secOf[P.get('type')] ? P.get('type') : C.sections[0].id,
    rarity: rarities.includes(P.get('rarity')) ? P.get('rarity') : 'all',
    q: P.get('q') || '',
  };
  const want = P.get('item');
  const hit = want && all.find(x => x.it.key === want);
  if (hit) { if (st.mod !== 'all' && st.mod !== hit.m.id) st.mod = 'all'; st.q = ''; st.rarity = 'all'; st.type = hit.sid; }
  const sync = () => {
    const q = new URLSearchParams();
    if (st.mod !== 'all') q.set('mod', st.mod);
    if (tabs && st.type !== C.sections[0].id) q.set('type', st.type);
    if (st.rarity !== 'all') q.set('rarity', st.rarity);
    if (st.q.trim()) q.set('q', st.q.trim());
    const qs = q.toString();
    history.replaceState(null, '', MM + '/' + cid + (qs ? '?' + qs : ''));
  };
  const body = h('div');
  const count = h('div', { class: 'result-count' });
  const bar = tabs ? h('div', { class: 'lq-sizebar mc-tabs' }) : null;
  let slots = [], pager = null;
  const drawX = x => mmItem(x.kind, x.it, x.m);
  /** One group's containers (empty: the pager fills them) — every mod: one run of tiles per mod, under its badge. */
  const list = (kind, items, showMods, block) => {
    const wrap = kind === 'row' ? 'mc-rows' : kind === 'hand' ? 'mc-hands' : 'mc-grid';
    if (!showMods) { const w = h('div', { class: wrap }); slots.push({ wrap: w, items, draw: drawX, block }); return [w]; }
    const out = [];
    for (const m of mods) {
      const mine = items.filter(x => x.m === m);
      if (!mine.length) continue;
      const head = h('h3', { class: 'mc-h3 mm-modhead' }, mcModTag(m), h('span', { class: 'num' }, ' ' + mine.length)), w = h('div', { class: wrap });
      slots.push({ wrap: w, items: mine, draw: drawX, show: [head], block });
      out.push(head, w);
    }
    return out;
  };
  const draw = (focus) => {
    if (pager) pager.stop();
    slots = [];
    const q = st.q.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const pass = all.filter(x => (st.mod === 'all' || x.m.id === st.mod) && (st.rarity === 'all' || x.it.rarity === st.rarity) && (!q || mmText(x.it).includes(q)));
    let shown = pass;
    if (tabs) {
      bar.replaceChildren(...C.sections.map(s => {
        const n = pass.filter(x => x.sid === s.id).length;
        return h('button', { type: 'button', class: 'lq-sizebtn bal-btn bal-sm' + (s.id === st.type ? ' active' : ''), 'data-tab': s.id, onclick: () => { st.type = s.id; sync(); draw(); } }, s.title + ' (' + n + ')');
      }));
      shown = pass.filter(x => x.sid === st.type);
    }
    const many = st.mod === 'all';
    const blocks = [];
    const secs = tabs ? [secOf[st.type]] : C.sections;
    for (const s of secs) {
      const items = shown.filter(x => x.sid === s.id);
      if (!items.length) continue;
      const groups = s.id === 'blinds' ? MM_BLIND_GROUPS.map(([g, t, b]) => [t, b, items.filter(x => (x.it.group || 'boss') === g)]) : [[secs.length > 1 ? s.title : null, null, items]];
      for (const [title, blurb, gi] of groups) {
        if (!gi.length) continue;
        const block = title ? h('section', { class: 'lp-tier', 'data-section': s.id }, h('div', { class: 'lp-tier-head' }, h('h2', null, title, ' ', h('span', { class: 'num' }, '(' + gi.length + ')')), blurb ? h('p', { class: 'muted' }, blurb) : null))
          : h('div', { 'data-section': s.id });
        block.append(...list(s.kind, gi, many && new Set(gi.map(x => x.m)).size > 1, block));
        blocks.push(block);
      }
    }
    // drawn up to the focused item (?item=), so a deep link to the 800th joker still lands on it
    const at = focus ? mmSlotIndex(slots, x => x.it.key === focus) : -1;
    pager = mmPager(slots, at + 1, () => mmOn(cid));
    body.replaceChildren(...(blocks.length ? [...blocks, pager.foot] : [h('p', { class: 'muted' }, 'Nothing matches.')]));
    pager.start();
    count.replaceChildren(String(shown.length), h('span', null, ' of ' + (tabs ? all.filter(x => x.sid === st.type).length : all.length) + ' entries'));
  };
  const search = h('input', { type: 'search', class: 'mc-search', placeholder: 'Search ' + C.title.toLowerCase() + ' (name or text)…', value: st.q, autocomplete: 'off' });
  search.oninput = () => { st.q = search.value; sync(); draw(); };
  const modSel = h('select', { class: 'adv-select mc-select mm-modsel', 'aria-label': 'Filter by mod' },
    h('option', { value: 'all', selected: st.mod === 'all' ? '' : null }, 'All mods (' + mods.length + ')'),
    mods.map(m => h('option', { value: m.id, selected: st.mod === m.id ? '' : null }, m.name + ' (' + C.perMod[m.id] + ')')));
  modSel.onchange = () => { st.mod = modSel.value; sync(); draw(); };
  const rarSel = rarities.length ? h('select', { class: 'adv-select mc-select', 'aria-label': 'Filter by rarity' },
    h('option', { value: 'all', selected: st.rarity === 'all' ? '' : null }, 'All rarities'),
    rarities.map(r => h('option', { value: r, selected: st.rarity === r ? '' : null }, r))) : null;
  if (rarSel) rarSel.onchange = () => { st.rarity = rarSel.value; sync(); draw(); };
  mcPut(mmBack(),
    h('div', { class: 'gallery-heading' },
      h('div', null, h('h1', null, C.title), h('p', { class: 'muted' }, C.blurb + ' From ' + mcPlural(mods.length, 'mod', 'mods') + '; each card’s badge links to its mod’s page, and the text is the game’s own.')),
      count),
    h('div', { class: 'mc-filters' }, search, modSel, rarSel),
    bar, body);
  draw(hit ? want : null);
  if (hit) {
    const el = document.getElementById('mc-' + want);
    if (el) { el.classList.add('mc-hl'); el.scrollIntoView({ block: 'center' }); }
  }
}

function micatroModsRoute(sub, id) {
  if (!sub) return micatroModsView();
  if (sub === 'mod') {
    const nd = document.getElementById('navMods'); if (nd && id) nd.open = true; // (the sidebar's By-mod list shows where you are)
    return id ? micatroModView(id) : (location.replace(MM), undefined);
  }
  return micatroModsCategoryView(sub);
}

// ---------- the header search box, wiki-wide (#/search?q=) ----------
// On the list pages (Pokédex, moves, cards, ...) the box filters that list; anywhere else it opens
// #/search: Pokémon, moves, abilities, Micatro's own cards and every Micatro mod's, by name (then text).
let mcSearchIndex = null;
function micatroSearchIndex() {
  if (mcSearchIndex) return mcSearchIndex;
  const V = { jokers: 'jokers', tarots: 'consumables', planets: 'consumables', spectrals: 'consumables', vouchers: 'vouchers', boosters: 'boosters', tags: 'tags', blinds: 'blinds', decks: 'decks', stakes: 'stakes', hands: 'hands', enhancements: 'enhancements', editions: 'enhancements', seals: 'enhancements', stickers: 'enhancements', challenges: 'challenges' };
  const KIND = { jokers: 'Joker', tarots: 'Tarot', planets: 'Planet', spectrals: 'Spectral', vouchers: 'Voucher', boosters: 'Booster Pack', tags: 'Tag', blinds: 'Blind', decks: 'Deck', stakes: 'Stake', hands: 'Poker Hand', enhancements: 'Enhancement', editions: 'Edition', seals: 'Seal', stickers: 'Sticker', challenges: 'Challenge' };
  const vanilla = loadMicatro().then(D => Object.entries(V).flatMap(([k, page]) => (D[k] || []).map(it => {
    const key = k === 'hands' ? it.name : it.key;
    return { name: it.name, text: (it.lines || []).join(' ').replace(/\{[^}]*\}/g, ''), kind: KIND[k], href: '#/micatro/' + page + '?item=' + encodeURIComponent(key) };
  }))).catch(() => []);
  // every mod item from designwiki/data/micatro_mods_search.json (key, name, mod, category, kind, text:
  // ~250 KB instead of the 19 mod files); the category page a result links to loads the full mod file
  const mods = fetch('data/micatro_mods_search.json' + CB).then(r => { if (!r.ok) throw new Error('micatro_mods_search.json ' + r.status); return r.json(); })
    .then(S => S.items.map(([key, name, mi, ci, ki, text]) => ({
      name, text, kind: S.kinds[ki], mod: S.mods[mi][1], href: MM + '/' + (S.cats[ci] || 'other') + '?item=' + encodeURIComponent(key),
    }))).catch(() => []);
  return (mcSearchIndex = Promise.all([vanilla, mods]));
}
/** Name starts with q > a word of the name does > the name contains it > the text does. */
const searchLc = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function searchRank(name, text, q) {
  const n = searchLc(name);
  if (n.startsWith(q)) return 0;
  if (n.split(/[^a-z0-9]+/).some(w => w.startsWith(q))) return 1;
  if (n.includes(q) || (norm(q) && norm(n).includes(norm(q)))) return 2;
  return text && searchLc(text).includes(q) ? 3 : -1;
}
// ---- the game wikis (designwiki/games/<file>, built with games/kit.js): a game's pages are drawn from its own modules ----
// A module exports view(W, parts) -> a promise of the function that draws the page, and search() -> what the search box finds.
const GAME_WIKIS = [
  { id: 'pokespire', name: 'Pokespire', file: 'pokespire.js', text: 'Every Pokémon, card, ability, key item, held item, region and event' },
  { id: 'geekchess', name: 'Geek Chess', file: 'geekchess.js', text: 'Every piece, badge, gambit, relic, boost, unit, boss and event of its four rulesets' },
  { id: 'bubblebop', name: 'Bubblebop', file: 'bubblebop.js', text: 'Every joker, poker hand, bubble, card, voucher, tag, blind, deck and mod, shown on the board' },
  { id: 'deepvein', name: 'Deepvein', file: 'deepvein.js', text: 'Every rule, tile, level, charm and good, on walls the game would dig' },
  { id: 'loaded', name: 'Loaded', file: 'loaded.js', text: 'Every combo, die, level and charm, with what each roll scores' },
  { id: 'inkwell', name: 'Inkwell', file: 'inkwell.js', text: 'Every letter, word length, special tile, level and charm, with words scored' },
  { id: 'marblefall', name: 'Marblefall', file: 'marblefall.js', text: 'Every peg, bin, level and charm, with real drops drawn on the board' },
  { id: 'shadowcircuit', name: 'Shadow Circuit', file: 'shadowcircuit.js', text: 'Every monster, trainer, item, boss rule and arena, with what each does to a line of monsters' },
  { id: 'scoundrel', name: 'Scoundrel', file: 'scoundrel.js', text: 'Every rule and card on the game’s own table, rooms played in every way there is, and the 20 dungeons of a run' },
  { id: 'pokechess', name: 'PokéChess', file: 'pokechess.js', text: 'Every rule and piece on the game’s own board, the 20 first moves, positions with the battle won and lost, and how the rival thinks' },
];
const gameWikiMods = new Map();
function gameWiki(g) {
  if (!gameWikiMods.has(g.id)) gameWikiMods.set(g.id, import('./games/' + g.file + CB).catch(e => { gameWikiMods.delete(g.id); throw e; }));
  return gameWikiMods.get(g.id);
}
const hashPath = () => location.hash.slice(1).split('?')[0];
async function gameWikiRoute(g, parts) {
  const at = hashPath(), kit = { h, content, mmPager, notFound, CB, DB, typeChip };
  if (!gameWikiMods.has(g.id)) content.replaceChildren(h('h1', null, g.name), h('p', { class: 'muted' }, 'Loading…'));
  let draw;
  try { draw = await (await gameWiki(g)).view(kit, parts.map(p => { try { return decodeURIComponent(p); } catch (e) { return p; } })); }
  catch (e) { console.warn(e); if (hashPath() === at) content.replaceChildren(h('h1', null, g.name), h('p', { class: 'muted' }, 'This page could not be loaded. Reload to try again.')); return; }
  if (hashPath() === at) draw();
}

let searchSeq = 0;
async function globalSearchView() {
  const raw = new URLSearchParams(location.hash.split('?')[1] || '').get('q') || '';
  if (document.activeElement !== searchEl && searchEl.value !== raw) searchEl.value = raw;
  const q = searchLc(raw).trim();
  const seq = ++searchSeq;
  if (!q) return content.replaceChildren(h('h1', null, 'Search'), h('p', { class: 'muted' }, 'Type in the search box above: Pokémon, moves, abilities, Micatro cards, every Micatro mod’s cards, and everything in ' + GAME_WIKIS.map(g => g.name).join(', ') + '.'));
  content.replaceChildren(h('h1', null, 'Search'), h('p', { class: 'muted' }, 'Searching…'));
  const rank = (list, nameOf, textOf) => list.map(x => [searchRank(nameOf(x), textOf ? textOf(x) : '', q), x]).filter(r => r[0] >= 0).sort((a, b) => a[0] - b[0] || String(nameOf(a[1])).localeCompare(String(nameOf(b[1])))).map(r => r[1]);
  const pk = rank(Object.values(DB.pokemon || {}), p => p.name);
  const mv = rank(Object.values(DB.moves || {}), m => m.name);
  const ab = rank(Object.values(DB.abilities || {}), a => a.name);
  const [[van, mod], ofGames] = await Promise.all([micatroSearchIndex(), Promise.all(GAME_WIKIS.map(g => gameWiki(g).then(m => m.search()).catch(() => [])))]);
  if (seq !== searchSeq || (location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'search') return;
  const mcV = rank(van, x => x.name, x => x.text), mcM = rank(mod, x => x.name, x => x.text);
  const games = ofGames.map(list => rank(list, x => x.name, x => x.text));
  const LIMIT = 60;
  const group = (title, id, list, row) => list.length ? h('section', { class: 'lp-tier search-group', 'data-group': id },
    h('div', { class: 'lp-tier-head' }, h('h2', null, title, ' ', h('span', { class: 'num' }, '(' + list.length + ')'))),
    h('ul', { class: 'search-list' }, list.slice(0, LIMIT).map(row)),
    list.length > LIMIT ? h('p', { class: 'muted' }, 'Showing the first ' + LIMIT + ' — type more to narrow it.') : null) : null;
  const li = (href, name, ...meta) => h('li', null, h('a', { href }, name), meta.filter(Boolean).length ? h('span', { class: 'search-meta' }, ' · ' + meta.filter(Boolean).join(' · ')) : null);
  const groups = [
    group('Pokémon', 'pokemon', pk, p => li('#/pokemon/' + p.id, p.name)),
    group('Moves', 'moves', mv, m => li('#/moves/' + m.id, m.name)),
    group('Abilities', 'abilities', ab, a => li('#/abilities/' + a.id, a.name)),
    group('Micatro', 'micatro', mcV, x => li(x.href, x.name, x.kind)),
    group('Micatro Mods', 'micatro-mods', mcM, x => li(x.href, x.name, x.kind, x.mod)),
    ...games.map((list, i) => group(GAME_WIKIS[i].name, GAME_WIKIS[i].id, list, x => h('li', { class: 'gw-found' }, x.img ? h('img', { src: x.img, alt: '', loading: 'lazy' }) : null, h('a', { href: x.href }, x.name), h('span', { class: 'search-meta' }, ' · ' + x.kind)))),
  ].filter(Boolean);
  const n = pk.length + mv.length + ab.length + mcV.length + mcM.length + games.reduce((k, l) => k + l.length, 0);
  mcPut(h('div', { class: 'gallery-heading' }, h('div', null, h('h1', null, 'Search: “' + raw.trim() + '”'), h('p', { class: 'muted' }, 'Battlecards have their own search on the ', h('a', { href: '#/cards?q=' + encodeURIComponent(raw.trim()) }, 'Card Gallery'), '.')),
    h('div', { class: 'result-count' }, String(n), h('span', null, ' results'))),
    ...(groups.length ? groups : [h('p', { class: 'muted' }, 'Nothing matches.')]));
}

let mcModQ = '', mcModQId = null;
async function micatroModView(id) {
  if (mcModQId !== id) { mcModQ = ''; mcModQId = id; } // the search box belongs to one mod page
  content.replaceChildren(h('h1', null, 'Micatro mod'), h('p', { class: 'muted' }, 'Loading…'));
  let D, M;
  try { [D, M] = await Promise.all([loadMicatroMods(), loadMicatroMod(id)]); } catch (e) { if (mmOn('mod', id)) notFound(); return; }
  if (!mmOn('mod', id)) return;
  const m = D.mods.find(x => x.id === id);
  if (!m) return notFound();
  const nameOf = r => (D.mods.find(x => x.id === r) || { name: r }).name;
  const dependents = D.mods.filter(x => x.requires.includes(id));
  const catOf = mmCatOf(D), catTitle = Object.fromEntries((D.categories || []).map(c => [c.id, c.title]));
  const body = h('div');
  const count = h('div', { class: 'result-count' });
  const total = M.sections.reduce((n, s) => n + s.items.length, 0);
  let pagers = [];
  const draw = (focus) => {
    const q = mcModQ.trim().toLowerCase();
    const match = it => !q || (it.name + ' ' + (it.lines || []).join(' ') + ' ' + (it.badges || []).map(b => b.label).join(' ')).replace(/\{[^}]*\}/g, '').toLowerCase().includes(q);
    let shown = 0;
    for (const p of pagers) p.stop();
    pagers = [];
    body.replaceChildren(...M.sections.map(s => {
      const items = s.items.filter(match);
      shown += items.length;
      if (!items.length) return null;
      const list = h('div', { class: s.kind === 'row' ? 'mc-rows' : s.kind === 'hand' ? 'mc-hands' : 'mc-grid' });
      const one = { wrap: list, items, draw: s.kind === 'row' ? x => mcModRow(x) : s.kind === 'hand' ? x => mcModHand(x) : x => mcModTile(x) };
      const pager = mmPager([one], focus ? items.findIndex(x => x.key === focus) + 1 : 0, () => mmOn('mod', id));
      pagers.push(pager);
      return h('section', { class: 'lp-tier', id: 'mcs-' + s.id, 'data-section': s.id },
        h('div', { class: 'lp-tier-head' }, h('h2', null, s.title, ' ', h('span', { class: 'num' }, '(' + (q ? items.length + ' of ' : '') + s.items.length + ')')), s.blurb ? h('p', { class: 'muted' }, s.blurb) : null,
          catOf[s.id] && D.mods.filter(x => (D.categories.find(c => c.id === catOf[s.id]) || { perMod: {} }).perMod[x.id]).length > 1
            ? h('p', { class: 'mm-catlink' }, h('a', { href: MM + '/' + catOf[s.id] }, 'Every mod’s ' + catTitle[catOf[s.id]] + ' →')) : null), list, pager.foot);
    }));
    for (const p of pagers) p.start();
    if (!shown) body.replaceChildren(h('p', { class: 'muted' }, 'Nothing matches.'));
    count.replaceChildren(String(shown), h('span', null, ' of ' + total + ' entries'));
  };
  const search = h('input', { type: 'search', class: 'mc-search', placeholder: 'Search ' + m.name + ' (name or text)…', value: mcModQ, autocomplete: 'off' });
  search.oninput = () => { mcModQ = search.value; draw(); };
  const jump = h('div', { class: 'mc-jump' }, M.sections.map(s => h('button', { type: 'button', class: 'mc-jumpbtn bal-btn bal-sm', onclick: () => { const el = document.getElementById('mcs-' + s.id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, s.title + ' ', h('b', null, s.items.length))));
  const fixes = m.fixes || [];
  const optRows = (m.options || []).map(o => h('tr', null, h('td', null, h('b', null, o.label), o.desc ? h('div', { class: 'mc-note mc-left' }, o.desc) : null),
    h('td', null, o.type === 'bool' ? (o.default ? 'On' : 'Off') : String(o.default))));
  mcPut(mcModBack(),
    h('div', { class: 'mc-hero mc-modhero', style: m.badge ? 'border-left:6px solid ' + m.badge : null },
      h('div', null,
        h('h1', null, m.name, m.version ? h('span', { class: 'num' }, ' v' + m.version) : null),
        h('p', { class: 'mc-by' }, 'By ', h('b', null, m.by)),
        h('p', null, m.description),
        h('p', null, h('a', { class: 'mc-play bal-btn bal-red', href: '/micatro/' }, '▶ Play Micatro'), ' ', h('span', { class: 'muted' }, 'New Run → Mods → ' + m.name))),
      m.cover ? h('div', { class: 'mc-hero-art' }, mcSprite(m.cover.art.filter(l => MC_ATLAS[l[0]]), null, 1, m.name)) : null),
    jump,
    mcSection('About this mod', null, h('ul', { class: 'mc-list' },
      h('li', null, h('b', null, 'Credits. '), 'The original Balatro mod is by ', h('b', null, m.by.replace(/\s*\(rebuilt for Micatro\)\s*$/, '')), '. Micatro’s version is a native rebuild of it — same cards, numbers, rules and art, written for Micatro’s engine instead of loaded through Steamodded.'),
      h('li', null, h('b', null, 'Turning it on. '), 'New Run → ', h('b', null, 'Mods'), ' → ', m.name, '. It is off by default and lasts for that run only; off means gone (no cards, rules or art).',
        m.requires.length ? [' It needs ', m.requires.map((r, i) => [i ? ', ' : '', h('a', { href: '#/micatro-mods/mod/' + r }, nameOf(r))]), ', which switches on with it.'] : null,
        dependents.length ? [' Add-ons for it: ', dependents.map((x, i) => [i ? ', ' : '', h('a', { href: '#/micatro-mods/mod/' + x.id }, x.name)]), '.'] : null,
        m.optional.length ? [' Extra cards appear when it is combined with ', m.optional.map((r, i) => [i ? ', ' : '', h('a', { href: '#/micatro-mods/mod/' + r }, nameOf(r))]), '.'] : null),
      m.size ? h('li', null, h('b', null, 'Download. '), m.size + ', fetched only when a run turns it on.') : null,
      m.unported ? h('li', null, h('b', null, 'Not in pools. '), mcPlural(m.unported, 'card the original registers is', 'cards the original registers are'), ' disabled there and stay out of Micatro’s pools too.') : null)),
    m.systems.length ? mcSection('What it adds', null, h('ul', { class: 'mc-list' }, m.systems.map(s => h('li', null, s)))) : null,
    optRows.length ? mcSection('Options', 'Set per run in the Mods panel. Defaults are the mod’s own shipped config.',
      h('div', { class: 'mc-scroll mc-opts' }, h('table', null, h('thead', null, h('tr', null, h('th', null, 'Option'), h('th', null, 'Default'))), h('tbody', null, optRows)))) : null,
    fixes.length ? mcSection('Fixed as the author intended', 'Bugs in the shipped mod that Micatro fixes the way its text and author meant (each pinned by a regression test). From the rebuild’s source notes.',
      h('details', { class: 'mc-fixes', open: fixes.length <= 8 ? '' : null },
        h('summary', null, mcPlural(fixes.length, 'fix', 'fixes')),
        h('ol', { class: 'mc-list' }, fixes.map(f => h('li', null, f.text, ' ', h('span', { class: 'mc-file' }, f.file)))))) : null,
    m.notPorted ? mcSection('Left out', null, h('p', { class: 'muted mc-left' }, m.notPorted)) : null,
    h('div', { class: 'gallery-heading mc-modcontent' }, h('div', null, h('h2', null, 'Content'), h('p', { class: 'muted' }, 'Every card the mod adds, with its base values (the text is the game’s own).')), count),
    h('div', { class: 'mc-filters' }, search),
    body);
  const want = mcHashParam('item');
  draw(want);
  if (want) {
    const el = document.getElementById('mc-' + want);
    if (el) { el.classList.add('mc-hl'); el.scrollIntoView({ block: 'center' }); }
  }
}

async function mcFeatureData(title, sub) {
  content.replaceChildren(h('h1', null, title), h('p', { class: 'muted' }, 'Loading…'));
  try { const D = await loadMicatroMods(); return mcOn(sub) ? D.features : null; }
  catch (e) { content.replaceChildren(h('h1', null, title), h('p', { class: 'muted' }, 'Could not load the Micatro data.')); return null; }
}
const mcTable = (head, rows) => h('div', { class: 'mc-scroll' }, h('table', null, h('thead', null, h('tr', null, head.map(c => h('th', null, c)))), h('tbody', null, rows.map(r => h('tr', null, r.map(c => h('td', null, c)))))));

async function micatroBigNumbersView() {
  const F = await mcFeatureData('Big-number scoring', 'big-numbers'); if (!F) return;
  const B = F.bignum;
  mcPut(mcBack(),
    mcHead('Big-number scoring', null, null, 'Scores past Balatro’s limit — in every run, vanilla or modded.'),
    mcSection('What it does', null, h('ul', { class: 'mc-list' },
      h('li', null, 'Balatro keeps the score in an ordinary floating-point number, which runs out at about 1.8e308: past that the score becomes infinity and the game shows ', h('b', null, 'naneinf'), '.'),
      h('li', null, 'Micatro keeps going. Chips, Mult, hand scores, the round score and Blind targets can all reach ', h('b', null, '9.99e' + (B.maxExp - 1)), '. Only at 1e' + B.maxExp + ' does a score become infinity (“naneinf”).'),
      h('li', null, 'It is built into the base game, not a mod: it replaces the InfiniteScore / Talisman mods Balatro players use. Scores below 1e308 are calculated exactly as before, so ordinary runs (and their replays) are unchanged.'),
      h('li', null, 'Big numbers are shown like Balatro shows large scores — 3 decimals and an exponent (', h('b', null, '1.234e450'), '). An exponent too long to fit is shortened again (', h('b', null, '1.000e1.234e43'), ').'),
      h('li', null, 'Saves, ', h('a', { href: '#/micatro/replays' }, 'replays'), ' and spectators keep the exact value. The leaderboard ranks a big score above every ordinary one, and naneinf above everything.'))),
    mcSection('How numbers are shown', 'Straight from the game’s own number formatter.',
      mcTable(['Value', 'Shown as', ''], B.examples.map(x => [x.value, h('b', null, x.shown), x.big ? h('span', { class: 'mc-pill' }, 'big number') : '']))),
    mcSection('Where it matters', null, h('p', null, 'Exponential builds — long X Mult stacks, retrigger chains, and mods with X Chips or ^Mult jokers such as ', h('a', { href: '#/micatro-mods/mod/morefluff' }, 'More Fluff'), ' — can pass 1e308, especially deep into Endless mode. Blind targets keep scaling with the Ante too, so the Endless climb goes on instead of stalling at naneinf.')));
}

async function micatroDeckEditorView() {
  const F = await mcFeatureData('Deck editor', 'deck-editor'); if (!F) return;
  const E = F.deckeditor;
  const range = p => p.min + ' – ' + p.max + (p.step ? ' (step ' + p.step + ')' : '');
  const kind = r => ({ bool: 'On / off', pct: 'Chance %', int: 'Number', num: 'Number' }[r.kind] || r.kind);
  mcPut(mcBack(),
    mcHead('Deck editor', null, null, 'Build your own deck — starting cards, money, slots, Jokers, Vouchers, bans and house rules — and play it, share it, or rank with it.'),
    mcSection('Using it', null, h('ul', { class: 'mc-list' },
      h('li', null, h('b', null, 'Where. '), 'New Run → ', h('b', null, 'Custom deck'), ' opens your Custom Decks: your saved decks plus built-in examples, each with Use / Edit / Copy / Share / Delete, and New deck / Import.'),
      h('li', null, h('b', null, 'The editor. '), 'Tabs: ', h('b', null, 'Deck'), ' (name, back art, starting numbers) · ', h('b', null, 'Cards'), ' (the starting deck: presets, add / duplicate / remove cards with rank, suit, enhancement, edition and seal) · ', h('b', null, 'Items'), ' (starting Jokers, consumables, Vouchers and Tags — mod cards too) · ', h('b', null, 'Bans'), ' · ', h('b', null, 'Rules'), ' (house rules, below) · ', h('b', null, 'Share'), '. Mouse, touch and controller all work.'),
      h('li', null, h('b', null, 'Saving & sharing. '), 'Decks are saved on your account when you are signed in (otherwise in this browser). Share copies an ', h('b', null, 'MCD1.'), ' code a friend can import.'),
      h('li', null, h('b', null, 'Runs. '), 'A custom deck is part of the run, so resume, ', h('a', { href: '#/micatro/replays' }, 'replays'), ' and spectating rebuild the very same run. Custom-deck runs rank on the leaderboard’s Modded tab. Every random rule uses the run’s seed, so a seeded custom run is repeatable.'),
      h('li', null, h('b', null, 'Origin. '), 'A rebuild of Nyoxide’s ', h('b', null, 'Deck Creator'), ' (1.2.2) mod as a built-in Micatro feature.'))),
    E.examples.length ? mcSection('Example decks', 'Shown in every player’s Custom Decks list.', h('div', { class: 'mc-rows' }, E.examples.map(x => h('div', { class: 'mc-row', 'data-key': x.id },
      h('div', { class: 'mc-row-body' }, h('div', { class: 'mc-nm' }, x.name, h('span', { class: 'mc-pill' }, 'by ' + x.by), x.mods.map(id => h('a', { class: 'mc-pill', href: '#/micatro-mods/mod/' + id }, id))),
        h('div', { class: 'mc-desc mc-left' }, x.desc, x.jokers.length ? [h('br'), 'Jokers: ', x.jokers.join(', ')] : null, x.vouchers.length ? [h('br'), 'Vouchers: ', x.vouchers.join(', ')] : null)))))) : null,
    mcSection('Starting numbers', 'The Deck tab. Defaults are a standard run’s.', E.params.flatMap(g => [h('h3', { class: 'mc-h3' }, g.group), mcTable(['Setting', 'Default', 'Range'], g.items.map(p => [p.label, String(p.default), range(p)]))])),
    mcSection('Starting deck presets', null, h('p', null, E.presets.join(' · '), '. Up to ' + E.limits.cards + ' cards.')),
    mcSection('House rules', 'The Rules tab: Deck Creator’s rule options, all off by default.', E.rules.flatMap(g => [h('h3', { class: 'mc-h3' }, g.group + ' (' + g.items.length + ')'), mcTable(['Rule', 'Type'], g.items.map(r => [r.label, kind(r)]))])),
    E.fixes.length ? mcSection('Fixed from Deck Creator', 'Options that did not work as labelled in the original, and work here.', h('ul', { class: 'mc-list' }, E.fixes.map(f => h('li', null, f)))) : null,
    mcSection('Not carried over', null, mcTable(['Deck Creator option', 'Why'], E.skipped.map(s => [s.key, s.why]))),
    mcSection('Limits', null, h('p', { class: 'muted' }, 'Name ' + E.limits.name + ' characters · description ' + E.limits.desc + ' · ' + E.limits.cards + ' cards · ' + E.limits.jokers + ' Jokers · ' + E.limits.consumables + ' consumables · ' + E.limits.vouchers + ' Vouchers · ' + E.limits.tags + ' Tags · ' + E.limits.bans + ' bans · ' + E.limits.mods + ' mods.')));
}

async function micatroPagesView() {
  const F = await mcFeatureData('Pages', 'pages'); if (!F) return;
  const P = F.pages;
  const mk = (t) => t.replace(/\{[^}]*\}/g, '');
  const range = (t) => (t.from == null ? 'up to ' + t.to : t.to == null ? t.from + ' and up' : t.from + ' to ' + t.to);
  mcPut(mcBack(),
    mcHead('Pages', null, null, 'Micatro’s own rule (not Balatro’s): before every Blind you pick one of 3 Pages — a twist for that round and a prize for beating it.'),
    mcSection('How it works', null, h('ul', { class: 'mc-list' },
      h('li', null, 'When you ', h('b', null, 'select a Blind'), ' (Small, Big or Boss) the Pages screen opens ', h('b', null, Math.round((P.pageChance || 1) * 100) + '% of the time'), ' (seeded), with ', h('b', null, '3 Pages'), '. There is no Back and no Skip: take one to start the round. ', h('b', null, 'A Page every ante:'), ' if neither the Small nor the Big Blind had a Page (a skipped Blind counts as no Page), that ante’s Boss Blind always gets one; the blind choice says “Page guaranteed this Boss”. A Boss after a Page earlier in the ante still rolls the usual chance. In Multiplayer the Nemesis never has Pages, so a Nemesis Boss is never guaranteed one and nothing carries over to the next ante (Showdown too). Since engine rev 5: runs started before keep the old rule (a whole ante without a Page guaranteed the next ante’s Boss one).'),
      h('li', null, 'A Page names a ', h('b', null, 'target'), ' (a suit, odd or even cards, face cards or Aces), an ', h('b', null, 'effect'), ' each target card has when it scores (every trigger, retriggers included — or, for Lucky / Bonus Pages, when you discard it), a change to the Blind’s ', h('b', null, 'required score'), ' and a ', h('b', null, 'prize'), '.'),
      h('li', null, 'The effect lasts for that round. The prize comes when you ', h('b', null, 'beat the Blind'), ' (on the cash-out); none if the run ends on it, or if Mr. Bones saved you. A pack opens after the cash-out; a next-shop prize applies to the next shop.'),
      h('li', null, 'The required-score change applies to the Blind’s own size (The Wall and Violet Vessel included), before Jokers act on it: Chicot halves The Wall after it, Wo-Chien’s −15% comes on top.'),
      h('li', null, h('b', null, 'Every Pages screen has a safe pick'), ': at least one of the 3 Pages has ', h('b', null, 'no prize'), ' and is ', h('b', null, 'Fair'), ' (difficulty 50 to 79). When the 3 rolled Pages have none, one of them is re-rolled into one (seeded; the other two are untouched). Since engine rev 4: runs started before keep the Pages they were offered.'),
      h('li', null, 'Pages come from the run’s seed, so a seed always offers the same Pages; resuming (even on the Pages screen), replays and spectators show exactly the same ones.'),
      h('li', null, h('b', null, 'On in every run'), ' since engine rev ' + P.rev + ', except challenges (and the daily challenge). Turn them off with the ', h('a', { href: '#/micatro-mods/mod/jokertoggle' }, 'Joker Toggle'), ' mod’s ', h('b', null, 'Pages'), ' switch. Runs recorded before Pages replay exactly as they were. Leaderboard rows of runs played with Pages say so.'))),
    mcSection('Targets', null, h('p', null, P.targets.map((t) => t.name).join(' · '), '. Wild cards count as every suit (and as red and black); Stone cards have no suit or rank. The first / last scored card is by position in the scoring hand, skipping debuffed cards. The round’s rank is one rank drawn from your deck when the Page is made (like The Idol) and named on the Page.')),
    mcSection('Effects', 'Per scoring trigger of a target card (Lucky / Bonus: per discarded target card; retrigger and destroyed: once per scored card; debuffed: the whole round).', mcTable(['Effect', ''], P.effects.map((e) => ['Target cards ' + mk(e.text), e.down ? h('span', { class: 'mc-pill' }, 'downside +' + e.weight) : '']))),
    mcSection('Required score', null, h('p', null, P.pcts.map((p) => (p > 0 ? '+' : '') + p + '%').join(' · '), ' of the Blind’s requirement. ',
      P.lowPcts.map((p) => p + '%').join(' and '), ' only come with a downside effect or a harder Round rule (about ' + Math.round(P.lowChance * 100) + '% of those Pages); ',
      P.legendaryPcts.map((p) => '+' + p + '%').join(' and '), ' (about ' + Math.round(P.legendaryChance * 100) + '% of all Pages) make a ', h('b', null, 'Legendary Page'), '.')),
    mcSection('Round rules', Math.round(P.ruleChance * 100) + '% of Pages also carry a Round rule: round-wide, for that round only (restored after), shown on the Page and on the round’s Page badge.',
      mcTable(['Round rule', 'Difficulty'], P.rules.map((r) => [mk(r.text), (r.d > 0 ? '+' : '') + r.d]))),
    mcSection('Prize pools', 'The Page’s rolled difficulty (the rolled required-score change + the effect’s downside weight, +' + P.downsideBonus + ' / debuffed +45, + the Round rule’s) picks the pool its prize is drawn from; a +40% / +50% roll draws from the Legendary pool (and never has an easier Round rule).',
      mcTable(['Pool', 'Rolled difficulty', 'Prizes (one, at random)'], P.tiers.map((t) => [t.name, t.legendary ? '+40% / +50% roll' : range(t), t.prizes.join(' · ')]))),
    mcSection('Prize value', Math.round((P.prizeChance || 1) * 100) + '% of Pages have a prize (the others say “No prize” and add nothing). Every prize ADDS its value to the required score: required score = the Blind × (1 + the roll + the prize’s value). Every value is between +40% and +100%. The Page shows the total (“Required score +95%”: Temperance on a +10% roll). Its label (Easy … Legendary) comes from the total: the total % + the effect’s and the Round rule’s weights.',
      mcTable(['Prize', 'Adds'], P.values), h('p', null, 'Labels: ', P.tierLabels.map((t) => t.name + ' ' + range(t)).join(' · '), '.')),
    mcSection('Details', null, h('ul', { class: 'mc-list' },
      h('li', null, '−1 Mult never takes Mult below 1. Lose $1 only spends what the run lets you (Credit Card’s debt included).'),
      h('li', null, 'Tarot / Planet chances and Lucky / Bonus chances are listed odds: Oops! All 6s raises them. A card prize needs a free consumable slot, else you get its price in $.'),
      h('li', null, 'Lucky / Bonus Pages only change unenhanced cards. Half off halves every price in the next shop (on top of Clearance Sale / Liquidation; rerolls are not halved). The free rerolls stack with Chaos the Clown’s. The Negative Joker prize makes one of the next shop’s Jokers Negative (seeded).'),
      h('li', null, '−10 Chips never takes Chips below 0. Become Glass / Steel / Gold only changes unenhanced cards (the new enhancement counts from the card’s next trigger); gain a seal only cards without one (Red, Blue, Gold or Purple). Destroyed cards go after scoring, like a broken Glass card (Canio and the other destroy effects see them).'),
      h('li', null, 'A Joker prize needs a free Joker slot, else you get what it would sell for. The Tag prize is granted like a skip’s Tag. Most played poker hand: ties go to the stronger hand. The edition prize goes to your leftmost Joker without an edition ($5 if none). Remove a card opens your deck after the cash-out: you must remove one (no Skip). The interest cap and hand size prizes last for the next cash-out / round only; +1 Joker slot lasts the run.'),
      h('li', null, 'Runs recorded on Pages v1 (engine rev ' + P.rev + ') keep the v1 tables, so they resume and replay exactly; new runs play these (rev ' + P.v2rev + ').'))));
}

async function micatroReplaysView() {
  const F = await mcFeatureData('Replays', 'replays'); if (!F) return;
  const R = F.replays;
  mcPut(mcBack(),
    mcHead('Replays', null, null, 'Watch any finished run again, from the first blind to the last hand — yours or a friend’s.'),
    mcSection('What a replay is', null, h('ul', { class: 'mc-list' },
      h('li', null, 'Always a ', h('b', null, 'whole run'), ': from the first blind to the game over, the win, or the end of Endless — never a single round.'),
      h('li', null, 'Micatro is deterministic, so a replay is just the run’s recipe (seed, deck, stake, mods and their options, custom deck) plus every action you took. The game plays it back exactly like live play, and a replay costs only a few KB.'),
      h('li', null, 'Recorded automatically at the game over and at the win. A win you carry on into Endless is recorded again at its game over under the same link, so the link always shows the whole run.'))),
    mcSection('Finding replays', null, h('ul', { class: 'mc-list' },
      h('li', null, h('b', null, 'Main menu → Replays: '), 'your last ' + R.localMax + ' runs on this device (watch, copy link, delete).'),
      h('li', null, h('b', null, 'Game over / win screen: '), 'Watch replay, and (signed in) Copy replay link.'),
      h('li', null, h('b', null, 'Leaderboard: '), 'a ▶ on a row plays the run that set that score.'),
      h('li', null, h('b', null, 'Friends: '), 'watching a friend’s run that just ended offers “▶ Watch the full run”.'),
      h('li', null, h('b', null, 'Links: '), h('code', null, '/mr/<id>'), ' (short) or ', h('code', null, '/micatro/?replay=<id>'), '. Signed-in players’ replays are uploaded and kept for 30 days.'))),
    mcSection('Watching', null,
      mcTable(['Control', 'Does'], [
        ['⏮ / ⏭', 'Jump to the start / the end'],
        ['◀ / ▶ (step)', 'One action back / forward'],
        ['Play / pause', 'Play at 1×, 2× or 4× speed'],
        ['Scrubber', 'Drag anywhere; ticks mark each blind, ante marks and a star for the win'],
        [kbdList('Space'), 'Play / pause'],
        [kbdList('←', '→'), 'Step back / forward'],
        [kbdList('Home', 'End'), 'Start / end'],
        ['Controller', 'LB / RB step, Y play / pause; the bar’s buttons are reachable with the reticle'],
      ]),
      h('p', { class: 'muted' }, 'The bar tucks away while playing. At the end the replay checks itself against the recorded result: if the game has changed since the run was played, it says the replay was recorded on an older version and may play out differently.')),
    mcSection('Limits', null, h('p', { class: 'muted' }, 'Up to ' + R.actionsMax.toLocaleString('en-US') + ' actions and ' + Math.round(R.packedMax / 1000) + ' KB packed per run. Mods and custom decks load exactly as recorded.')));
}
const kbdList = (...k) => k.map((x, i) => [i ? ' / ' : '', h('kbd', null, x)]).flat();

/** ?item=<key> on a Micatro page: highlight that entry and scroll to it (the wiki search links here). */
function mcFocusItem() {
  const want = mcHashParam('item');
  if (!want) return;
  const el = content.querySelector('[data-key="' + CSS.escape(want) + '"]');
  if (el) { el.classList.add('mc-hl'); el.scrollIntoView({ block: 'center' }); }
}
function micatroRoute(sub, id) {
  if (sub === 'mods' || sub === 'mod') {
    // the mods moved to their own section (#/micatro-mods); old links (Magepunk News, bookmarks) still land
    const q = location.hash.includes('?') ? '?' + location.hash.split('?')[1] : '';
    location.replace('#/micatro-mods' + (sub === 'mod' && id ? '/mod/' + id : '') + q);
    return;
  }
  if (mcHashParam('item') && sub === 'jokers') { mcJokerQ = ''; mcJokerRarity = 'all'; }
  return Promise.resolve(micatroVanillaRoute(sub, id)).then(() => { if (mcStillOn(sub || '')) mcFocusItem(); });
}
function micatroVanillaRoute(sub) {
  switch (sub || '') {
    case 'challenges': return micatroChallengesView();
    case 'big-numbers': return micatroBigNumbersView();
    case 'deck-editor': return micatroDeckEditorView();
    case 'replays': return micatroReplaysView();
    case 'pages': return micatroPagesView();
    case '': return micatroView();
    case 'jokers': return micatroJokersView();
    case 'consumables': return micatroConsumablesView();
    case 'vouchers': return micatroVouchersView();
    case 'boosters': return micatroBoostersView();
    case 'tags': return micatroTagsView();
    case 'blinds': return micatroBlindsView();
    case 'decks': return micatroDecksView();
    case 'stakes': return micatroStakesView();
    case 'hands': return micatroHandsView();
    case 'enhancements': return micatroEnhancementsView();
    default: return notFound();
  }
}

// ---------------------------------------------------------------- MicaSurvivor
// The PokéSurvivor port at /micasurvivor/ (Plans/MICASURVIVOR_PLAN.md). Reference data is
// generated from the game's own files: data/micasurvivor.json (tools/micasurvivor/gen_designwiki.mjs).
let micasurvivorPromise = null;
function loadMicasurvivor() {
  if (!micasurvivorPromise) micasurvivorPromise = fetch('data/micasurvivor.json' + CB).then(r => { if (!r.ok) throw new Error('micasurvivor.json ' + r.status); return r.json(); });
  return micasurvivorPromise;
}
const msType = t => typeChip(String(t).charAt(0).toUpperCase() + String(t).slice(1));
const msStillOn = sub => { const p = location.hash.slice(1).split('?')[0].split('/').filter(Boolean); return p[0] === 'micasurvivor' && (p[1] || '') === sub; };
const msBack = () => h('p', { class: 'lp-back' }, h('a', { href: '#/micasurvivor' }, '← MicaSurvivor'));
const msTable = (head, rows, cls) => h('table', { class: 'ms-table' + (cls ? ' ' + cls : '') },
  h('thead', null, h('tr', null, ...head.map(c => h('th', null, c)))),
  h('tbody', null, ...rows.map(r => h('tr', null, ...r.map(c => h('td', null, c))))));
async function msLoadOr(title, sub) {
  content.replaceChildren(h('h1', null, title), h('p', { class: 'muted' }, 'Loading…'));
  let D = null;
  try { D = await loadMicasurvivor(); } catch (e) { content.replaceChildren(h('h1', null, title), h('p', { class: 'muted' }, 'Could not load the MicaSurvivor data.')); return null; }
  return msStillOn(sub) ? D : null;
}

async function micasurvivorView() {
  const D = await msLoadOr('MicaSurvivor', ''); if (!D) return;
  const kbd = (...k) => k.map((x, i) => [i ? ' / ' : '', h('kbd', null, x)]).flat();
  const C = D.counts;
  content.replaceChildren(
    h('div', { class: 'mc-hero ms-hero' },
      h('div', null,
        h('h1', null, 'MicaSurvivor'),
        h('p', null, 'A bullet-heaven survival roguelike with ', h('b', null, C.pokemon + ' Pokémon'), ' in Mystery Dungeon sprites: you are one Pokémon against endless hordes. Your moves fire on their own — you walk, pick upgrades and survive as long as you can. Based on ', h('b', null, 'PokéSurvivor by JPTER78'), ', ported into Magepunk as-is.'),
        h('p', null, h('a', { class: 'mc-play ms-play bal-btn bal-green', href: '/micasurvivor/' }, '▶ Play MicaSurvivor'), ' ', h('span', { class: 'muted' }, 'free — no ads, nothing to buy'))),
      h('img', { class: 'ms-hero-art', src: '../micasurvivor/icons/tile.png', alt: '', width: 96, height: 96 })),
    h('div', { class: 'lp-grid ms-index' }, [
      ['pokemon', 'Pokémon', C.pokemon + ' Pokémon · ' + C.starters + ' starters · ' + C.legendaries + ' legendaries · ' + C.abilities + ' abilities'],
      ['moves', 'Moves', C.moves + ' moves and their evolutions' + (C.zmoves ? ' · ' + C.zmoves + ' Z-moves' : '')],
      ['items', 'Items & Upgrades', C.items + ' held items · ' + C.upgrades + ' upgrades'],
    ].map(([k, label, n]) => h('a', { class: 'lp-tile ms-idx', href: '#/micasurvivor/' + k, 'data-cat': k }, h('span', { class: 'lp-name' }, label), h('span', { class: 'lp-count mc-wrap' }, n)))),
    mcSection('How to play', null,
      h('ul', { class: 'mc-list' },
        h('li', null, h('b', null, 'Your partner. '), 'A short personality test picks your partner from the ', h('a', { href: '#/micasurvivor/pokemon' }, C.starters + ' starters'), ' (or choose one yourself). Every Pokémon you own can be your partner later.'),
        h('li', null, h('b', null, 'A run. '), 'Walk around the dungeon; your active move attacks by itself. Defeated foes drop experience. Each level up offers three cards — a new ', h('a', { href: '#/micasurvivor/moves' }, 'move'), ', a level for one you have, or a stat boost. Up to four moves; only the active one fires (switch with 1–4 or Q / E).'),
        h('li', null, h('b', null, 'Evolving moves. '), 'A move at its top level evolves once you have also taken the stat it needs (Flamethrower + Reflexes → Overheat): far stronger.'),
        h('li', null, h('b', null, 'Bosses, chests and rifts. '), 'Strong bosses come at set times; chests hold ', h('a', { href: '#/micasurvivor/items' }, 'held items'), ' (one at a time); rifts open on a legendary or a type arena. Arceus judges long runs.'),
        h('li', null, h('b', null, 'Between runs. '), 'Runs pay Pokémonedas. Spend them on permanent ', h('a', { href: '#/micasurvivor/items' }, 'upgrades'), ' per Pokémon and on the ', h('b', null, 'gacha'), ' (9 regional banners, shinies) — all earned in play, never bought. Daily / weekly missions and achievements pay out too.'))),
    // MicaSurvivor M5 batch 6: the quick modes, the 6 modifiers and the level-up ban (micasurvivor/js/systems/modes.js)
    ...(D.modes ? [msModesSection(D.modes)] : []),
    // MicaSurvivor M5 batch 12b: online co-op with friends (micasurvivor/js/net/coop.js, js/mica/social.js, js/mica/online.js)
    ...(D.online ? [msOnlineSection(D.online)] : []),
    // MicaSurvivor M5 batch 12c: watching a friend live and run replays (micasurvivor/js/mica/spectate.js, js/mica/replay.js, js/ui/watch-ui.js)
    ...(D.spectate ? [msSpectateSection(D.spectate)] : []),
    // MicaSurvivor M5 batch 9: adaptive difficulty, biome spawns, support caps (micasurvivor/js/systems/adaptive.js, js/data/enemies.js)
    ...(D.difficulty ? [msDifficultySection(D.difficulty)] : []),
    // MicaSurvivor M5 batch 10: the minimap, the field of view and the UI scale (micasurvivor/js/core/display.js, js/ui/minimap.js)
    ...(D.display ? [msDisplaySection(D.display)] : []),
    // MicaSurvivor M5 batch 11: achievements, missions, titles, the damage breakdown, the Lexicon and the trainer card
    ...(D.goals ? [msGoalsSection(D.goals)] : []),
    mcSection('Getting there', null,
      h('ul', { class: 'mc-list' },
        h('li', null, h('b', null, 'Landing page: '), 'the MicaSurvivor tile on ', h('a', { href: '/' }, 'michaelgibalerio.com'), ' opens ', h('a', { href: '/micasurvivor/' }, '/micasurvivor/'), '.'),
        h('li', null, h('b', null, 'Overworld: '), 'the MICASURVIVOR arcade cabinet in the ', h('b', null, 'Pewter Museum'), ' lobby (Kanto), against the reception counter right of the entrance. Interact with it (A on a controller) and answer YES — your party and position are saved, and the game’s “Back to the overworld” link returns you beside the cabinet.'),
        h('li', null, h('b', null, 'Your account: '), 'logged into Magepunk, you play as your Magepunk user and your progress (collection, coins, upgrades, records) is saved to your account — on any device. Guests keep a save in their browser; the first time a guest logs in, the game offers once to bring that progress into the account.'),
        h('li', null, h('b', null, 'Leaderboard: '), 'the menu’s Leaderboard ranks logged-in players by their ', h('b', null, 'best survival time'), ' in a solo Normal run with no modifiers (ties: more foes defeated), with their level and partner. Runs under 2 minutes don’t count (nor do group runs, other modes or runs with modifiers).'),
        // MicaSurvivor M5 batch 12b: online co-op with friends
        h('li', null, h('b', null, 'Friends: '), 'with your Magepunk account, play online with up to 3 of your Magepunk friends (see Online co-op below). Guests are asked to sign in.'),
        // MicaSurvivor M5 batch 12c: watching a friend live, run replays
        h('li', null, h('b', null, 'Watching: '), 'a friend in a run shows as live (“Watch”) in MicaSurvivor’s Friends screen, the Battlecards “Live now” hub, the site’s top bar and the overworld friends menu; it opens ', h('code', null, '/micasurvivor/?watch=<username>'), '. A shared replay opens from its link for anyone, account or not (see Watching and replays below).'))),
    mcSection('Controls', 'Keyboard, mouse, touch and controller all work.',
      h('h3', { class: 'mc-h3' }, 'Keyboard'),
      // (controls sweep B4: the site's keyboard map drives every menu; Z / C moved off the run's specials)
      h('p', { class: 'muted' }, 'The whole game plays from the keyboard, menus included: a gold ring shows what is selected (the mouse or a finger hides it; a key never does).'),
      msTable(['Key', 'Action'], [
        [kbd('W', 'A', 'S', 'D'), 'Move (or the arrow keys); in menus, move the ring'],
        [kbd('Z'), 'Confirm the selected button / card (in an Expedition zone: hop, hold to glide)'],
        [kbd('X'), 'Back (an Expedition level-up: skip; in a zone: slide)'],
        [kbd('Q', 'E'), 'Tabs, and walk the level-up cards'],
        [kbd('Enter'), 'Choose in menus; pause / resume in a run'],
        [kbd('1', '2', '3'), 'Pick a level-up card'],
        [kbd('C'), 'Z-move (from level 15, once unlocked) — the Ultimate in an Expedition; on the cards: reroll (R too)'],
        [kbd('V'), 'Dynamax (from level 20, once a raid den is cleared; Backspace too); on the cards: ban (B too)'],
        [kbd('Tab'), 'Team Mode: switch to the next Pokémon (in menus Tab moves the focus as usual)'],
        [kbd('Esc', 'P'), 'Pause'],
      ]),
      h('h3', { class: 'mc-h3' }, 'Touch'),
      h('p', null, 'A virtual joystick (fixed or floating, three sizes) and on-screen move / pause buttons you can place anywhere (Settings → Controls). The game is played in landscape.'),
      h('h3', { class: 'mc-h3' }, 'Controller'),
      h('p', { class: 'muted' }, 'For everyone, guests included (no Magepunk sign-in needed). A second controller moves the partner in Co-op Mode. Design from the Android port by JayElDragon. Xbox, PlayStation and Nintendo layouts (Nintendo is the default, like the rest of the site: the right face button confirms); remap any action in Settings → Controls — binding a button another action used swaps the two.'),
      msTable(['Action', 'Xbox', 'PlayStation', 'Nintendo'], [
        ['Move', 'Left stick / D-pad', 'Left stick / D-pad', 'Left stick / D-pad'],
        ['Tabs, walk the cards', 'LB / RB', 'L1 / R1', 'L / R'],
        ['Pause / resume', 'Menu', 'Options', '+'],
        ['Confirm (the focused button / card)', 'A', '✕', 'A (right)'],
        ['Back / cancel', 'B', '○', 'B (bottom)'],
        ['Reroll the level-up cards', 'Y', '△', 'X'],
        ['Ban a level-up card (in a run it fires Dynamax)', 'X', '□', 'Y'],
        ['Z-move (in a run Y / △ / X and the right trigger also fire it)', 'LS (L3)', 'L3', 'LS'],
        ['Dynamax (in a run X / □ / Y and the left trigger also fire it)', 'View', 'Share', '−'],
        ['Switch Pokémon (Team Mode)', 'RS (R3)', 'R3', 'RS'],
      ])),
    mcSection('Credits & licence', null,
      h('ul', { class: 'mc-list' },
        h('li', null, h('b', null, 'Game: '), h('a', { href: 'https://github.com/JPTER78/pokesurvivor', target: '_blank', rel: 'noopener' }, 'PokéSurvivor by JPTER78'), ', code under the ', h('a', { href: '/micasurvivor/LICENSE-NONCOMMERCIAL.md' }, 'PolyForm Noncommercial License 1.0.0'), ' (versions before 14-10-2026: ', h('a', { href: '/micasurvivor/LICENSE' }, 'MIT'), '). ', h('code', null, 'Required Notice: Copyright 2026 JPTER78 (https://github.com/JPTER78/pokesurvivor)')),
        h('li', null, h('b', null, 'Non-commercial: '), 'MicaSurvivor never gets ads, paid items or anything sold — everything is earned by playing.'),
        h('li', null, h('b', null, 'Sprites: '), h('a', { href: 'https://github.com/PMDCollab/SpriteCollab', target: '_blank', rel: 'noopener' }, 'PMDCollab SpriteCollab'), ', CC BY-NC 4.0 — every artist is listed in the game’s Credits screen and ', h('a', { href: '/micasurvivor/CREDITS.md' }, 'CREDITS.md'), '.'),
        h('li', null, h('b', null, 'Controller design: '), h('a', { href: 'https://github.com/JayElDragon/poke-survivor', target: '_blank', rel: 'noopener' }, 'the Android port by JayElDragon'), ' (MIT).'),
        h('li', null, 'Pokémon © Nintendo / Creatures Inc. / GAME FREAK. A non-commercial fan project, not affiliated with them.'))));
}

// MicaSurvivor M5 batch 6: Game modes (from the Android port by JayElDragon; the numbers are the port's)
// MicaSurvivor M5 batch 12a: Co-op Mode (the Android port's local partner: the AI or a second controller on the same screen)
function msCoopText(C) {
  return 'A second Pokémon of yours comes along ("Choose partner" picks it; otherwise the first of your team who isn’t you, else ' + C.fallback + '). It attacks on its own with the first projectile move of its main type (else Ember), levelled 1 + your level / ' + C.lvEvery + ', every shot ×' + C.dmg + ' of YOUR attack — it shares your upgrades, items and Dynamax — on a ×' + C.cd + ' cooldown; its hits show as “Partner / team” after the run. '
    + 'The AI walks to you past ' + C.follow + ' units, closes in on an enemy within ' + C.seek + ' while you are within ' + C.engage + ', and reappears next to you if it falls ' + C.leash + ' behind. Plug in a second controller and player 2 moves it with the left stick (speed ' + C.speed + ', no buttons; player 1 keeps the menus); unplug it and the AI takes over. '
    + 'Enemies only go for you. When you fall (after any Second Chance heart) you spectate instead: the partner gets your max HP and takes your hits (×' + C.downK + '), and after ' + C.reviveT + ' s it revives you at ' + Math.round(C.reviveHp * 100) + ' % HP; if it falls first, the run is over. It is not in rifts. Modifiers apply; coins ×' + C.coins + ' (−' + Math.round((1 - C.coins) * 100) + ' %). A run of ' + C.groupMin + ' s or more counts for the “play in a group” achievements.';
}

function msModesSection(M) {
  const pct = v => Math.round(v * 100) + ' %', mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const N = Object.fromEntries(M.list.map(m => [m.id, m.name]));
  const rows = [
    [N.normal, 'The classic run, with any modifiers you switch on (+' + pct(M.coins.perMod) + ' coins each; a run with modifiers is not on the leaderboards).'],
    // MicaSurvivor M5 batch 8: Boss Rush (micasurvivor/js/systems/bossrush.js), in the port's menu order
    ...(M.rush && N.rush ? [[N.rush, 'Only bosses, one after another: the first after ' + M.rush.first + ' s, each next one ' + M.rush.rest + ' s after the last falls, with no waves in between. Every third boss is a legendary; the others are non-legendary Pokémon whose base stat total climbs (' + M.rush.bst.lo + ' + ' + M.rush.bst.step + ' per boss, up to ' + M.rush.bst.max + '). HP ' + M.rush.hp.base + ' × ' + M.rush.hp.grow + ' per boss (×' + M.rush.hp.k + '), damage ' + M.rush.dmg.base + ' + ' + M.rush.dmg.step + ' per boss (up to ' + M.rush.dmg.max + ', ×' + M.rush.dmg.k + '). Each boss leaves coins, an item, a healing berry and a magnet. The run starts in a random biome and changes biome every ' + M.rush.biome + ' s (never the Judgment ruins, Arceus’s arena); no rifts, events or Judgment. It ends when you fall: your record is the most bosses beaten. Modifiers apply; five achievements, two missions and the Bug Z-crystal reward it.']] : []),
    [N.daily, 'One run a day, the same for everyone: the date (YYYYMMDD) seeds the Pokémon you play (a non-legendary one, owned or not), one of the 6 modifiers as the day’s rule, the map, the enemies, the bosses and your starting moves. Coins ×' + M.coins.daily + ' (your own modifiers are not added). Your best time of the day is kept; replay it as often as you like.'],
    [N.party, 'Play any Pokémon (Pikachu until you pick another, owned or not). You cannot die (a lethal hit leaves 1 HP) and nothing is saved — no coins, records, missions, achievements, tickets or shinies, and it never reaches a leaderboard.'],
    // MicaSurvivor M5 batch 12a: Co-op Mode, the local partner (micasurvivor/js/systems/localcoop.js), in the port's menu order
    ...(M.coop && N.coop ? [[N.coop, msCoopText(M.coop)]] : []),
    // MicaSurvivor M5 batch 8: the Floor Tower (micasurvivor/js/systems/tower.js)
    ...(M.tower && N.tower ? [[N.tower, M.tower.floors + ' floors. Each floor is ' + M.tower.bossAt + ' s of waves, then its fixed boss (always the same one; a legendary every 5 floors, Eternatus on 25 and Arceus on 30, who has two bosses’ HP and a last breath at 25 %). Beat it to clear the floor. Tower enemies have ×' + M.tower.k.hp + ' HP and ×' + M.tower.k.dmg + ' damage, spawn ×' + M.tower.k.spawn + ' faster, bosses ×' + M.tower.k.bossHp + ' HP, and they grow with your upgrades (up to ' + (1 + M.tower.adapt.maxHp) + '× HP and +' + Math.round(M.tower.adapt.maxDmg * 100) + ' % damage); you level ×' + M.tower.k.xp + ' as fast. From floor 11 bosses bring escorts and surges grow. A first clear pays ' + M.tower.reward.map(r => 'floor ' + r.floor + ': ' + r.coins + ' coins, ' + r.t1 + ' ticket' + (r.t1 > 1 ? 's' : '') + (r.t10 ? ', ' + r.t10 + ' ×10' : '')).join(' · ') + '; floors ' + M.tower.bonds.join(' and ') + ' also give an attack bond. Every ' + M.tower.relic.every + ' floors cleared once earn a permanent relic (+' + M.tower.relic.hp + ' HP and +' + Math.round(M.tower.relic.atk * 100) + ' % attack in the Tower, up to ' + M.tower.relicsMax + ') and unlock a checkpoint: start on floor 6, 11, 16, 21 or 26 ("Starting floor") with a free level-up per floor skipped. Z-moves and Dynamax are off in the Tower. Modifiers apply; seven achievements, two missions and the Rock Z-crystal reward it.']] : []),
    [N.rifts, mmss(M.rifts.limit) + ' on the clock, counting down: the first rift check comes at ' + M.rifts.first + ' s, then every ' + M.rifts.every + ' s (' + M.rifts.after + ' s after a fight) and each one opens a rift unless a boss is alive; none in the last ' + M.rifts.last + ' s, and no Dynamax dens. Win as many legendary fights as you can — a fight still going at 8:00 is finished first. Coins +' + pct(M.coins.rifts) + '; your record of rifts won is kept.'],
    [N.type, 'Only Pokémon of the chosen type appear — the enemy waves, the 5 bosses and the raid dens (change the type on the mode screen). Coins +' + pct(M.coins.type) + '. Surviving ' + M.typeMin + ' minutes marks that type as beaten (achievements for 9 and all ' + M.types + ' types).'],
    // MicaSurvivor M5 batch 7: Team mode (micasurvivor/js/systems/team.js)
    ...(M.team && N.team ? [[N.team, 'Bring up to ' + M.team.max + ' of your Pokémon (unlocked once you own ' + M.team.minOwned + ') and swap them mid-run: Tab, R3 on a controller, the round swap button or a tap on a team card. "Choose team" picks them; any empty place is filled with your partner and the first Pokémon you got. A swap needs ' + M.team.cooldown + ' s since the last one and gives ' + M.team.inv + ' s of invulnerability. Each member keeps its own HP (benched ones recover ' + (M.team.regen * 100).toFixed(1) + ' % of their base HP a second); level, moves, items and max-HP gains are shared; type, speed, attack and ability are the active one’s, and a swap ends Dynamax. When the active one faints the next comes in at once (' + M.team.invAuto + ' s invulnerable) — after any Second Chance heart — and the run ends when all are down. Modifiers apply; three achievements and two missions reward it.']] : []),
  ];
  const T = M.tower;
  return mcSection('Game modes', 'Main menu → Game modes (mouse, touch or controller). Records and unlocks are saved to your account and merged safely across devices (the best of each record; the Daily’s best is kept per date; Tower floors cleared are combined and the higher checkpoint wins). Leaderboards only take Normal runs with no modifiers on. ' + (M.tower ? 'Thirty-five' : M.team ? 'Twenty-three' : 'Twenty') + ' achievements reward the modes (Missions → Achievements → Game modes).',
    msTable(['Mode', 'Rules'], rows.map(([a, b]) => [h('b', null, a), b]), 'ms-modes'),
    // MicaSurvivor M5 batch 8: the Tower's rest and its risk pacts (main.gd 223-247 / 3485-3532)
    ...(T ? [h('h3', { class: 'mc-h3' }, 'Floor Tower: rest and risk pacts'),
      h('p', null, 'After each floor, first rest — ' + T.rests.map(r => r.name).join(', ') + ': heal ' + pct(T.rest.heal) + ' of your HP (' + pct(T.rest.healLate) + ' after floor ' + T.rest.lateAfter + '), an extra level-up card, or a shield worth ' + pct(T.rest.shield) + ' of your HP for the next floor. Then up to three risk pacts (or No risks): each lasts the whole run, up to ' + T.maxRisks + '. With a ' + pct(T.legendChance) + ' chance a golden legendary card, with no cost, takes one card’s place. Pick with a click, a tap, the 1–4 keys or a controller (cancel = No risks).'),
      msTable(['Card', 'Kind', 'Effect'], T.risks.map(r => [h('b', null, r.name), 'Risk', r.desc]).concat(T.legends.map(r => [h('b', null, r.name), 'Legendary', r.desc])), 'ms-pacts')] : []),
    h('h3', { class: 'mc-h3' }, 'Modifiers'),
    h('p', null, 'Switch any of the six on for every mode but the Daily (which brings its own) and Party: each adds +' + pct(M.coins.perMod) + ' coins at the end. They apply to every enemy — waves, bosses, legendaries and dens.'),
    msTable(['Modifier', 'Effect'], M.mods.map(m => [h('b', null, m.name), m.desc]), 'ms-mods'),
    h('h3', { class: 'mc-h3' }, 'Banning a level-up card'),
    h('p', null, 'With the ' + M.ban.upgrade + ' upgrade (up to ' + M.ban.max + ' levels: ' + M.ban.costs.join(' · ') + ' coins) you get that many bans per run. On the level-up screen press Ban (the B key, or X / □ / Y on a controller), then pick a new-move card: that move never shows up again in the run and three fresh cards are dealt — free, it does not use a reroll. The same upgrade still lets you pre-ban moves in Upgrades.'));
}

// MicaSurvivor M5 batch 12b: online co-op with friends — upstream PokéSurvivor's 4-player group runs (WebRTC, the host
// runs the enemies), on Magepunk accounts; the numbers come from js/net/coop.js and server/mp.mjs (MSURV_*)
function msOnlineSection(O) {
  const pct = v => Math.round(v * 100) + ' %', kb = n => Math.round(n / 1000) + ' KB';
  const [play, ready, viaServer, signIn, leftEg, usedUp] = O.strings;
  return mcSection('Online co-op with friends', 'Up to ' + O.max + ' players over the internet, each on their own device: upstream PokéSurvivor’s group runs, on Magepunk accounts and friends.',
    h('h3', { class: 'mc-h3' }, 'Getting together'),
    h('ol', { class: 'mc-list' },
      h('li', null, 'Main menu → ', h('b', null, 'Friends'), ' → ', h('b', null, play), ' opens a lobby (or press Invite next to a friend). Your friends are your Magepunk friends; you can add one by username there. Guests see “' + signIn + '”: friends need an account.'),
      h('li', null, 'Invite friends who are online. A friend in MicaSurvivor gets a popup (in a solo run, a note to open the menu); anywhere else on Magepunk a message in their inbox bell. An invite lasts ' + Math.round(O.lobby.invite / 60) + ' minutes; only the host’s friends can join, checked by the server.'),
      h('li', null, 'The lobby shows each player’s Pokémon (Change Pokémon picks another), whether they are ready and how they are connected. Each guest presses “' + ready + '”; the host starts when everyone is — the same world for all.'),
      h('li', null, 'Mouse, touch and controller all work. A lobby whose host stops answering closes after ' + O.lobby.idle + ' s; a guest who stops answering in the lobby is dropped after ' + O.lobby.member + ' s.')),
    h('h3', { class: 'mc-h3' }, 'Rules (upstream’s)'),
    msTable(['Rule', 'How it works'], [
      [h('b', null, 'Who runs what'), 'The host runs the enemies, items on the ground, the team’s experience and level, the clock and the end of the run. Each player runs their own Pokémon (movement, HP, attacks); your hits on enemies are sent to the host, who applies them.'],
      [h('b', null, 'Mode'), 'Always a Normal run with no modifiers. Not Daily, Rush, Tower, Team, Co-op Mode (the local partner) or the other modes; adaptive difficulty is off. Group runs are not on the leaderboard.'],
      [h('b', null, 'More players, more foes'), msTableInline(O.scale)],
      [h('b', null, 'Experience and level'), 'Shared by the team: every gem counts for everyone, with the average of the players’ experience bonuses, divided as above (otherwise a group would level several times faster).'],
      [h('b', null, 'Level-up'), 'The cards come up for everyone at once and the run waits until every player has picked (“Waiting for …”). Who is still choosing rides on every message, so a lost message never leaves anyone stuck. A bond (fusion) choice pauses everyone the same way.'],
      [h('b', null, 'Falling'), 'A fallen player is revived by a partner standing next to them for ' + O.revive + ' s (back at 50 % HP). The run ends when everyone is down.'],
      [h('b', null, 'Pause'), 'Pausing does not stop the run for the others. If the host’s tab is hidden or silent for ' + O.stall + ' s, everyone waits for the host.'],
      [h('b', null, 'Rewards'), 'Each player earns their own coins and records from the team’s time, defeats, bosses and coins; every group run counts for “In good company” / “Loyal partner” and your best group time.'],
      [h('b', null, 'Leaving'), 'A guest who leaves (or closes the tab) is removed and the others go on. If the host leaves, the run ends for everyone, with their rewards saved; afterwards the lobby reopens.'],
    ], 'ms-online'),
    h('h3', { class: 'mc-h3' }, 'Connection'),
    h('p', null, 'Browsers connect directly to the host (WebRTC, like a video call: players can see each other’s IP address), negotiated through the Magepunk server and public STUN only. When two browsers can’t connect directly (some routers and mobile data), the pair falls back to a relay through the Magepunk server (“' + viaServer + '”): ' + O.rateRelay + ' update' + (O.rateRelay === 1 ? '' : 's') + ' a second instead of ' + O.rateDirect + ', so it is choppier (partners and enemies glide between updates). The relay is capped: one write every ' + O.relay.min + ' ms per player at most, ' + kb(O.relay.msg) + ' per message, ' + O.relay.window + ' unacknowledged messages and ' + kb(O.relay.row) + ' per player, and a player silent for ' + O.relay.stale + ' s is gone.'),
    // MicaSurvivor M5 batch 12b (owner, 2026-10-18: "slow relay + time cap")
    h('p', null, 'Each host gets ' + O.relay.daily + ' relay minutes per day (UTC), across all their lobbies: a minute counts once when anyone in the lobby used the relay during it. The lobby warns ahead while a pair is on the relay (“' + leftEg + '”). When they run out: “' + usedUp + '” A relayed guest’s run ends with its rewards saved and the host carries on; pairs connected directly are not affected.'));
}
// MicaSurvivor M5 batch 12c: watching a friend live and shareable run replays; the numbers come from
// js/mica/spectate.js, js/mica/replay.js and server/mp.mjs (MSURV_* / SPEC_*)
function msSpectateSection(S) {
  const R = S.replay, kb = n => Math.round(n / 1000) + ' KB';
  const [watching, live, leave, liveNow, share, watchReplay, copied, choosing, again] = S.strings;
  return mcSection('Watching and replays', 'Watch a friend’s run as it happens, and share a whole run as a replay anyone can open. Read-only: nothing a viewer presses reaches the run.',
    msTable(['', 'How it works'], [
      [h('b', null, 'Watch a friend'), 'Friends only, both ways (checked by the server). A friend in a run is listed under “' + liveNow + '” in MicaSurvivor’s Friends screen (and as live on the rest of Magepunk); “Watch” opens their run on your screen: “' + watching + ' … ' + live + '”, with “' + leave + '” (or Esc) back to the menu.'],
      [h('b', null, 'What you see'), 'The game’s own view of their run: their Pokémon (position, facing, animation, HP, level and XP, moves, held items), the foes within ' + S.near + ' px (bosses within ' + S.bossNear + ', up to ' + S.maxEnemies + '), the pickups, the clock, biome, rift arena and mode, the HUD and minimap, their co-op partners (online or the local one, with its HP), their Z-move / Dynamax state, and when they are choosing (“' + choosing + '”). Their attacks are drawn as harmless copies.'],
      [h('b', null, 'Smoothness'), 'A snapshot comes about every ' + S.publish + ' s; everything glides between the last two, so the view runs about a second behind.'],
      [h('b', null, 'Cost'), 'Nothing is sent while nobody watches: the player’s game only checks for watchers every ' + S.check + ' s, and the server keeps a small “in a run” note refreshed every ' + S.beacon + ' minutes (it lapses after ' + S.live + ' minutes without one). While someone watches, one snapshot (at most ' + kb(S.snapshot) + ') a second; each viewer checks in every ' + S.heartbeat + ' s and counts as watching for ' + S.window + ' s. Past ' + S.daily + ' watched minutes a day (UTC), one snapshot every ' + S.slow + ' s. At most ' + S.cap + ' viewers per run.'],
      [h('b', null, 'Co-op groups'), 'Every member of an online group publishes their own view, so a group can be watched through any member; the live list names the group.'],
      [h('b', null, 'Replays'), 'Every run is recorded as it goes (a snapshot every ' + R.every + ' s of run time, positions to ' + R.quantum + ' px, only what changed, plus the level-ups, cards picked, bosses, Z-moves, Dynamax and the faint), without changing the run. The last ' + R.local + ' runs are kept in your browser.'],
      [h('b', null, 'Sharing'), 'The run summary’s “' + share + '” uploads it and copies a short link (/msr/<id>: “' + copied + '”); “' + watchReplay + '” plays it right there. If the upload fails it stays in your browser to retry (also from Friends → your recent runs). Up to ' + kb(R.max) + ' packed (gzip), ' + R.frames.toLocaleString('en') + ' frames; each player keeps their ' + R.perUser + ' latest shared replays, each for ' + R.days + ' days. Opening a link needs no account.'],
      [h('b', null, 'The player'), 'Play / pause (Space), speed 1× · 2× · 4×, a seek bar with marks for bosses, Z-moves and Dynamax, and the run’s summary at the end (“' + again + '”).'],
    ], 'ms-spectate'));
}
function msTableInline(rows) {
  return h('span', null, rows.filter(r => r.players > 1).map(r => r.players + ' players: foes appear ×' + r.spawn + ', enemy HP ×' + r.hp + ', experience ×' + r.xp).join(' · ') + ' (bosses also ×1.4 HP in a group).');
}

// MicaSurvivor M5 batch 9: adaptive difficulty, biome-themed spawns and the support caps (from the Android port by
// JayElDragon; the numbers are the port's)
function msDifficultySection(D) {
  const A = D.adaptive, S = D.support, pct = v => Math.round(v * 100) + ' %';
  return mcSection('Difficulty and biomes', 'How a normal run adapts to you, which Pokémon each biome favours, and the limits on support Pokémon.',
    h('h3', { class: 'mc-h3' }, A.setting),
    h('p', null, 'Normal runs only (not the Daily Challenge, which is the same for everyone, nor the other modes, nor inside a rift). The game starts easy and gets harder as you grow. Your power is your stat cards plus your move levels (+' + A.evo + ' per evolved move) plus half your level; your Pokémon’s permanent upgrades set the base (0 to ' + A.permFull + '). The challenge is ' + A.base + ' + ' + A.perm + ' × base + (' + A.push + ' + ' + A.pushPerm + ' × base) × power (power counts up to ' + A.powerFull + '), from ' + pct(A.min) + ' to ' + pct(A.max) + '; your first ' + A.newRuns + ' runs are easier still (×' + A.newK + ' rising to ×1).'),
    h('p', null, 'Every ' + A.every + ' s without a boss alive it checks how you are doing: losing more than ' + pct(A.hurtHi) + ' of your HP (or being under ' + pct(A.lowHp) + ') eases it by ' + A.down + '; losing under ' + pct(A.hurtLo) + ' raises it by ' + A.up + ' (in all, between ' + A.adjMin + ' and +' + A.adjMax + '). It moves towards its target by ' + A.glide + ' a second. It multiplies enemy and boss HP (×challenge), their damage (×challenge^' + A.dmgExp + '), how many enemies appear and how often hordes come, and the experience each level needs (×challenge^' + A.xpExp + '). Coins and records are not affected. It shows as “Challenge: N%” under the clock (green below 100 %, gold at 100 %, orange above) and can be switched off in Settings → Graphics (saved to your account).'),
    h('h3', { class: 'mc-h3' }, 'Biome-themed spawns'),
    h('p', null, 'Each biome favours its own Pokémon: in the run’s enemy cast those that fit the biome appear ×' + D.mul + ' as often, and every tier adds ' + D.extra + ' extra Pokémon of the biome (its own Pokémon first, then its types; never a support Pokémon, and plain attackers only in the first tier), also ×' + D.mul + '. The ' + D.arenas + ' rift-arena biomes favour their own type. If a tier has no Pokémon of the biome, the cast spawns as usual. In Survival by Type the chosen type wins; the Tower themes each floor by its biome. Weather follows the biome too.'),
    msTable(['Biome', 'Types', 'Its own Pokémon'], D.biomes.map(b => [h('b', null, b.name), h('span', null, b.types.map(msType)), b.dex.length ? b.dex.join(', ') : '—']), 'ms-biomes'),
    h('h3', { class: 'mc-h3' }, 'Support Pokémon caps'),
    msTable(['Support', 'Limit'], [
      [h('b', null, 'Healer'), 'Heals nearby foes for 7 % of their HP; with more than ' + S.healers + ' healers alive each heals ×' + S.healerK + '.'],
      [h('b', null, 'Shielder'), 'Every ' + S.shieldCd + ' s shields up to ' + S.shieldMax + ' foes within ' + S.shieldR + ' px for ' + pct(S.shieldK) + ' of their HP, lasting ' + S.shieldT + ' s; the same foe cannot get another shield for ' + S.shieldLock + ' s.'],
      [h('b', null, 'Summoner'), 'Calls ' + S.perCast + ' of its pack at a time; it stops calling with ' + S.perSummoner + ' of its own alive, and the map never holds more than ' + S.minions + ' summoned Pokémon (none at all when more than ' + S.capPad + ' foes over the cap are out).'],
      [h('b', null, 'Everywhere'), 'Each tier’s cast has one support Pokémon; biome extras and hordes never bring one.'],
    ], 'ms-support'));
}

// MicaSurvivor M5 batch 10: the minimap, the field-of-view slider and the UI scale (from the Android port by JayElDragon)
function msDisplaySection(D) {
  const F = D.fov, U = D.ui, M = D.minimap;
  return mcSection('Display', 'Three display settings from the Android port, in Settings → Graphics → Display. They belong to the device (saved in the browser, not the account).',
    msTable(['Setting', 'Range', 'What it does'], [
      [h('b', null, M.name), 'On / off (on)', M.desc + ' Round, ' + M.size + ' px across on a 720 px tall screen (proportionally smaller on a phone), ' + M.tiles + ' tiles wide. Explored ground stays drawn (dimmed); you see everything within ' + M.sight + ' tiles. Chests, altars and springs within ' + M.radar + ' tiles (or already explored), traps within ' + M.traps + ', enemies within ' + M.foes + '; bosses and the rift always, pinned to the rim when far. It sits under your HP and moves to the next free spot so it never covers the HUD. Hidden in the rift arena, during Arceus’s Judgment and on the card and pause screens.'],
      [h('b', null, F.name), F.min + '–' + F.max + ' % in steps of ' + F.step + ' (' + F.def + ' %)', 'The camera zoom, applied live (also on the pause screen). Lower shows more of the world: at ' + F.def + ' % the view is ' + F.viewW + ' world px across, at ' + F.min + ' % about ' + Math.round(F.viewW * F.def / F.min) + '. Dynamax and the Tower keep it. On a small screen (a phone) it never goes below ' + F.phoneMin + ' %.'],
      [h('b', null, U.name), U.min + '–' + U.max + ' % in steps of ' + U.step + ' (' + U.def + ' %)', 'Scales the in-run HUD and every menu and button together, with a Reset button. It goes only as large as the screen allows (so nothing is cut off) and, with a touch screen, no smaller than ' + U.touchMin + ' %; on-screen buttons keep their full touch area.'],
    ], 'ms-display'));
}

// MicaSurvivor M5 batch 11: achievements, missions and titles, the run damage breakdown, the in-game encyclopedia
// ("Lexicon") and the trainer card (from the Android port by JayElDragon; the lists and rewards are the port's)
function msGoalsSection(D) {
  const A = D.achievements;
  const rw = r => [r.coins ? r.coins.toLocaleString('en') + ' coins' : '', r.t1 ? r.t1 + ' ticket' + (r.t1 > 1 ? 's' : '') : '', r.t10 ? r.t10 + ' ×10 ticket' + (r.t10 > 1 ? 's' : '') : ''].filter(Boolean).join(' + ');
  const daily = D.missions.filter(m => m.period === 'daily'), weekly = D.missions.filter(m => m.period === 'weekly');
  return mcSection('Goals, titles, Lexicon and trainer card', 'Missions → Missions / Achievements / Titles / Profile, and Lexicon on the main menu (mouse, touch or controller). Every reward is coins or gacha tickets earned in play; achievements, titles and records are saved to your account and merged safely across devices.',
    h('h3', { class: 'mc-h3' }, 'Achievements'),
    h('p', null, A.total + ' achievements in ' + A.cats.length + ' categories, each with a bronze, silver or gold medal and a reward when you get it; some also give a title. "By type" has three per type (defeat 250 / 1,000 / 5,000 Pokémon of that type; a dual-type Pokémon counts for both), and "Legendaries" one per legendary beaten in a rift.'),
    msTable(['Category', 'Achievements', 'Titles'], A.cats.map(c => [h('b', null, c.name), String(c.count), String(c.titles)]), 'ms-achcats'),
    msTable(['Achievement', 'Goal', 'Reward'], [
      ...A.bosses.map(b => [h('b', null, b.name), 'Defeat ' + b.goal.toLocaleString('en') + ' boss' + (b.goal > 1 ? 'es' : ''), rw(b.reward) + (b.title ? ' · title “' + b.title + '”' : '')]),
      ...A.byType.map(t => [h('b', null, t.name), 'Defeat ' + t.goal.toLocaleString('en') + ' X-type Pokémon (each of the 18 types)', rw(t.reward)]),
    ], 'ms-achboss'),
    h('h3', { class: 'mc-h3' }, 'Missions'),
    h('p', null, 'Every day ' + 3 + ' daily missions and every week ' + 2 + ' weekly ones are drawn from these lists (the same for your account on every device; one daily can be swapped a day). Where a mission has several goals, one is drawn. Mode missions count only runs of that mode; the modifier ones count any run with that many modifiers (the Daily Challenge’s rule is not a modifier). Claim the reward on the Missions tab.'),
    msTable(['Daily mission', 'Reward'], daily.map(m => [m.random ? m.text.replace('Fire-type', 'X-type') + ' (type drawn at random)' : m.text, rw(m.reward)]), 'ms-daily'),
    msTable(['Weekly mission', 'Reward'], weekly.map(m => [m.text, rw(m.reward)]), 'ms-weekly'),
    h('h3', { class: 'mc-h3' }, 'Titles'),
    h('p', null, D.titles.length + ' titles, each from an achievement: ' + D.titles.map(t => t.title).join(', ') + '. Choose one on Missions → Titles or in your profile; it shows under your Pokémon on the main menu, on your trainer card and on your public profile. On two devices, the title chosen last wins.'),
    h('h3', { class: 'mc-h3' }, 'After a run: damage and defeats'),
    h('p', null, 'The run-over screen lists the damage (the HP enemies really lost) and the defeats of each of your moves, most damage first, then ' + D.breakdown.map(b => b.name).join(', ') + ', each with its share of the total (they add up to 100 %).'),
    h('h3', { class: 'mc-h3' }, 'Lexicon'),
    h('p', null, 'The in-game encyclopedia, with the tabs ' + D.lexicon.tabs.map(t => t.name).join(', ') + '. Items show whether you have found them, moves what they evolve into and whether you ever evolved them, Z-moves and Dynamax whether they are unlocked, Pokémon whether you have them, and the modes and the Floor Tower your records (best floor, relics, the boss log). Every entry opens with its full text.'),
    msTable(['Status', 'What it does'], D.lexicon.status.map(st => [h('b', null, st.name), st.desc]), 'ms-status'),
    h('h3', { class: 'mc-h3' }, 'Trainer card'),
    h('p', null, 'Profile → "View my trainer card": your name, your title, your Pokémon and three favourites, and ' + D.card.join(', ') + ', with your records in every mode. View only: nothing to share or export, and nothing from your account beyond the name other players already see.'));
}

let msPokeQ = '';
async function micasurvivorPokemonView() {
  const D = await msLoadOr('Pokémon', 'pokemon'); if (!D) return;
  const STARS = n => '★'.repeat(n);
  const starterGrid = h('div', { class: 'ms-starters' }, D.starters.map(s => h('div', { class: 'ms-starter' },
    h('b', null, s.name), h('div', null, s.types.map(msType)), h('small', { class: 'muted' }, '#' + s.dex + ' · starts with ' + s.start))));
  // MicaSurvivor M5 batch 2: every Pokémon has one passive ability (micasurvivor/js/systems/abilities.js)
  const AB = Object.fromEntries((D.abilities || []).map(a => [a.id, a]));
  const abCell = id => { const a = AB[id]; return a ? h('span', { class: 'ms-ab', title: a.desc }, a.name) : ''; };
  const body = h('tbody');
  const count = h('span', { class: 'muted' });
  const draw = () => {
    const q = msPokeQ.trim().toLowerCase();
    const list = D.pokemon.filter(([dex, name, types, , , , ab]) => !q || name.toLowerCase().includes(q) || String(dex) === q || types.includes(q) || (AB[ab] && AB[ab].name.toLowerCase() === q));
    count.textContent = list.length + ' shown';
    body.replaceChildren(...list.map(([dex, name, types, rarity, gen, leg, ab]) => h('tr', null,
      h('td', null, '#' + dex), h('td', null, name), h('td', null, types.map(msType)), h('td', null, abCell(ab)), h('td', { class: 'ms-stars' }, STARS(rarity)), h('td', null, 'Gen ' + gen), h('td', null, leg ? 'Legendary (rifts only)' : ''))));
  };
  const abTable = msTable(['Ability', 'What it does', 'Pokémon'], (D.abilities || []).map(a => [
    h('b', null, a.name), a.desc, h('a', { href: '#/micasurvivor/pokemon', onclick: e => { e.preventDefault(); msPokeQ = a.name.toLowerCase(); input.value = msPokeQ; draw(); body.closest('section')?.scrollIntoView({ behavior: 'smooth' }); } }, String(a.pokemon)),
  ]), 'ms-abilities');
  const input = h('input', { type: 'search', placeholder: 'Filter by name, number or type', value: msPokeQ, class: 'ms-filter' });
  input.addEventListener('input', () => { msPokeQ = input.value; draw(); });
  draw();
  content.replaceChildren(msBack(),
    mcHead('Pokémon', D.counts.pokemon, 'Pokémon', 'Every Pokémon in the game can be your partner once you own it (the starters, the gacha, shinies caught in runs). Legendaries and mythicals appear only in rifts. Rarity (★1–5) sets the gacha odds.'),
    mcSection('Starters', D.counts.starters + ' partners the personality test can choose (every region’s starters, and two friends).', starterGrid),
    mcSection('Abilities', D.counts.abilities + ' passive abilities, from the Android port by JayElDragon: every Pokémon has one (shown in the run’s HUD, the Pokédex and the pause screen). The numbers are the port’s. Click a count to list those Pokémon.', abTable),
    mcSection('Every Pokémon', null, h('p', null, input, ' ', count),
      h('table', { class: 'ms-table ms-pokemon' }, h('thead', null, h('tr', null, ...['Dex', 'Name', 'Types', 'Ability', 'Rarity', 'Banner', ''].map(c => h('th', null, c)))), body)));
}

async function micasurvivorMovesView() {
  const D = await msLoadOr('Moves', 'moves'); if (!D) return;
  const KIND = { projectile: 'Projectile', melee: 'Melee arc', beam: 'Beam', orbit: 'Orbit', nova: 'Nova', aura: 'Aura', buff: 'Buff', boomerang: 'Boomerang', chain: 'Chain', mine: 'Mines', meteor: 'Meteor', turret: 'Turret', dash: 'Dash', trail: 'Trail', cone: 'Cone' };
  content.replaceChildren(msBack(),
    mcHead('Moves', D.counts.moves, 'moves', 'Your active move attacks on its own. A Pokémon learns Normal moves plus the moves of its own types. Each move levels up to its maximum through the level-up cards; at the top level it EVOLVES once you have also taken the stat card it needs.'),
    msTable(['Move', 'Type', 'Kind', 'Cooldown', 'Damage', 'Evolves into', 'What it does'], D.moves.map(m => [
      h('b', null, m.name), msType(m.type), KIND[m.kind] || m.kind, m.cd != null ? m.cd + ' s' : '—', m.dmg != null ? String(m.dmg) : '—',
      m.evo ? [h('b', null, m.evo.name), h('small', { class: 'muted' }, ' (needs ' + m.evo.needs + ')')] : '—', m.desc,
    ]), 'ms-moves'),
    // MicaSurvivor M5 batch 4: the Z-moves (micasurvivor/js/systems/zmoves.js)
    ...((D.zmoves || []).length ? [mcSection('Z-Moves', 'One finishing move per type, each with its own choreography. From level ' + D.zrules.minLevel
      + '; a ' + D.zrules.cooldown / 60 + '-minute cooldown that starts when the move ends; a 2.2 s cinematic and invulnerable throughout; damage (100 + 24 × level) × attack; at most '
      + Math.round(D.zrules.bossCap * 100) + ' % of a boss\'s max HP; not in rift arenas or the Judgment. The active Pokémon\'s type picks it (with two unlocked types, choose in the Pokédex). '
      + 'Unlock a type\'s Z by defeating ' + D.zrules.need + ' Pokémon of that type, by its Z-crystal mission (+' + D.zrules.missionCoins + ' coins) or with a crystal from a ×10 gacha pull ('
      + Math.round(D.zrules.crystal * 100) + ' %, only types still locked). Use it with the Z key, the HUD button or the controller (L3).',
      msTable(['Z-Move', 'Type', 'What it does', 'Z-crystal mission'], D.zmoves.map(z => [h('b', null, z.name), msType(z.type), z.desc, z.mission]), 'ms-zmoves'))] : []),
    // MicaSurvivor M5 batch 5: Dynamax and raid dens (micasurvivor/js/systems/dynamax.js)
    ...(D.dynrules ? [(() => {
      const R = D.dynrules, pct = v => Math.round(v * 100) + ' %';
      const CC = { para: 'paralyses', freeze: 'freezes', sleep: 'puts to sleep', conf: 'confuses' };
      return mcSection('Dynamax & raid dens', 'From the Android port by JayElDragon. Your Pokémon turns giant (' + R.grow + '×) for ' + R.dur + ' s: +' + pct(R.statK - 1)
        + ' to every stat (damage and speed ×' + R.statK + ', cooldowns ÷' + R.statK + ', ' + (R.taken * 100).toFixed(2) + ' % less damage taken) and +' + pct(R.hpBonus)
        + ' max HP (removed at the end, HP in proportion). Every ' + R.pulse + ' s it sends a Max wave of its type — radius ' + R.pulseR + ', every third ' + R.bigR
        + ' at ×' + R.bigK + ' — for (30 + 8 × level) × attack. From level ' + R.minLevel + '; a ' + R.cooldown / 60 + '-minute cooldown after it ends; not in the Tower or the Judgment (fine inside arenas). '
        + 'Unlocked by clearing a raid den: from ' + R.denFrom + ' s into a run, each 30 s rift check has a ' + pct(R.denRate) + ' chance to open a den instead (not in Rift Time Attack). '
        + 'A den stays open ' + R.denTtl + ' s; inside waits a normal Pokémon of the current tier, ' + R.denScale + '× and red, with 2400 + 8 × t HP and its own Max Move. Reward: '
        + R.reward.orbs + ' XP orbs, ' + R.reward.items + ' items, ' + R.reward.tickets + ' tickets, ' + R.reward.coins + ' coins and a heal — and every den cleared recharges Dynamax at once. '
        + 'Use it with the C key, the HUD MAX button or the controller (View / Share / −).',
        msTable(['Type', 'Max wave adds'], R.status.map(st => [msType(st.type), [st.cc ? CC[st.cc] || st.cc : '', st.poison ? 'poison' : '', st.slow ? 'slows ' + pct(st.slow) : ''].filter(Boolean).join(', ')]), 'ms-dynamax'));
    })()] : []));
}

async function micasurvivorItemsView() {
  const D = await msLoadOr('Items & Upgrades', 'items'); if (!D) return;
  content.replaceChildren(msBack(),
    mcHead('Items & Upgrades', D.counts.items + D.counts.upgrades, 'entries', null),
    mcSection('Held items', 'Found in chests (often the locked ones) and dropped by bosses, all equally likely. You hold ONE at a time for the run (TWO with the Backpack upgrade); finding another lets you choose which to keep. Species-locked items only drop for the Pokémon that can use them.',
      msTable(['Item', 'Effect', 'Who'], D.items.map(i => [h('b', null, i.name), i.desc, i.only ? i.only.join(', ') : i.instant ? 'Anyone (used at once, takes no slot)' : 'Anyone']))),
    mcSection('Upgrades', 'Permanent, bought with Pokémonedas between runs — for each Pokémon separately.',
      msTable(['Upgrade', 'Per level', 'Max level', 'Cost per level'], D.upgrades.map(u => [h('b', null, u.name), u.unit, String(u.max), (u.costs || []).join(' · ')]))));
}

// ---------------------------------------------------------------- Pair of Pears (#/pair-of-pears)
// How the game works, every condition and every charm. The tables are built from the game's own rules module
// (pairofpears/js/pear.js: LEVEL_DECKS, COND_INFO, CHARMS, …), so names, costs and texts can't drift from the game;
// the "Exactly" notes beside them are written from that module's code.
let pearsPromise = null;
function loadPears() {
  if (!pearsPromise) pearsPromise = import('../pairofpears/js/pear.js' + CB);
  return pearsPromise;
}
const PEARS_COND_EXACT = {
  special: 'Every Pear has it, always; it is never sold. Matching the two Pears ends the level on the spot: the pairs still on the table count as cleared but pay nothing.',
  juicy: 'Triples everything that card earns: its Berries (base, Fresh, Tart), its Hearts (Tart, Manzana Charm) and its Stars (Golden).',
  golden: 'A fruit that carries Golden has it on both cards, so its pair is worth +100 Stars.',
  fresh: '+10 Berries for each Fresh card: +20 for the pair.',
  tart: 'Only if the pair is one of the first 3 pairs matched this level: +10 Berries and +½ Heart for each Tart card (+20 Berries and +1 Heart for the pair). From the 4th pair on it gives nothing.',
  sticky: 'After a mismatch the card does not turn back. Any two face-up cards of the same fruit pair up by themselves, so the next time you flip its partner the pair is made without spending a guess.',
  rotten: 'The pair pays nothing at all (no Berries, Hearts or Stars, whatever else is on the cards) and those two cards are gone for the rest of the run: every later level deals one pair fewer of that fruit.',
  flutter: 'After the pair is matched, one random face-down card is shown for 1 second. It is a peek, not a flip: it does not count as face up.',
};
const PEARS_CHARM_EXACT = {
  coconut: 'Counted per level. Checked first: while it still has a free mismatch left, Lime and Rhubarb are not used.',
  grape: 'Base Berries become +2 per card (+4 per pair) instead of +1 per card. Juicy triples it.',
  manzana: '+¾ Heart per card, so +1½ for the pair. Juicy triples it. Hearts never go above 15.',
  rhubarb: 'Only while you hold more than 15 Berries, and only if Coconut and Lime did not already cover the mismatch.',
  crabapple: 'No Apple may be flipped at all that level, so it pays when the level ends early: match the Pears before touching an Apple.',
  eggplant: 'Four extra Kiwi cards (two more pairs), each Tart, in every level from the next one on. They stay even if the charm is sold. Only the first Eggplant you buy adds them.',
  pumpkin: 'On top of the +2 Hearts every cleared level gives.',
  lime: 'Counted per level. You need at least 1 Berry. Used only when Coconut has no free mismatch left.',
  pineapple: 'One of the seven shop conditions (never Special), on a random fruit from the level just cleared. It is a deck boost: every card of that fruit has it from the next level on.',
  olive: 'It reads the Hearts you finished the level with, before the +2 for clearing. Finish on ½ or 1 Heart and you get 3 more Hearts on top of that +2, and +15 Berries.',
  egg: 'It is bought at sell value 3, then 8, 13, 18 … Its only use is to be sold.',
  plum: 'Each of the two cards gains every condition the other has, for the rest of that level only. It triggers on every match and every mismatch, and each trigger has a 1 in 4 chance to destroy the charm.',
  mango: 'A deck boost on a random fruit from the level just cleared: every card of that fruit is Juicy from the next level on.',
  onion: '+4 Berries per ½ Heart actually lost. A mismatch that Coconut, Lime or Rhubarb covered loses no Heart and pays nothing.',
  persimmon: 'Triggers when a mismatch takes you to 0 Hearts: you are set to 1 Heart, your Berries go to 0 and the charm is gone. It is the only charm that costs 20.',
};
async function pairOfPearsView() {
  content.replaceChildren(h('h1', null, 'Pair of Pears'), h('p', { class: 'muted' }, 'Loading…'));
  let P;
  try { P = await loadPears(); } catch (e) { return content.replaceChildren(h('h1', null, 'Pair of Pears'), h('p', null, 'Could not load the game\'s rules: ' + e.message)); }
  const icon = (name, alt) => h('img', { class: 'pp-wiki-ico', src: '../pairofpears/assets/' + name + '.png', alt: alt || '' });
  const table = (head, rows, cls) => h('table', cls ? { class: cls } : null,
    h('thead', null, h('tr', null, ...head.map(c => h('th', null, c)))),
    h('tbody', null, ...rows.map(r => h('tr', r.attrs || null, ...(r.cells || r).map(c => h('td', null, c))))));
  const section = (id, title, sub, ...kids) => h('section', { class: 'lp-tier', id: 'pp-' + id },
    h('div', { class: 'lp-tier-head' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null), ...kids);
  const list = (...items) => h('ul', null, ...items.map(i => h('li', null, ...(Array.isArray(i) ? i : [i]))));
  const b = t => h('b', null, t);
  const sell = cost => Math.max(1, Math.floor(cost * 0.5 + 0.5));
  const levels = P.LEVEL_DECKS.map((fruits, i) => {
    const cards = fruits.length * 2, [cols, rows] = P.gridFor(cards);
    return [String(i + 1), i ? h('span', null, icon(fruits[fruits.length - 1]), ' ', P.cap(fruits[fruits.length - 1])) : h('span', null, ...fruits.flatMap(f => [icon(f), ' ', P.cap(f), '  '])),
      String(fruits.length), String(cards), cols + ' × ' + rows];
  });
  const condRows = P.COND_ORDER.map(k => {
    const c = P.COND_INFO[k];
    return { attrs: { 'data-cond': k }, cells: [h('span', { class: 'pp-wiki-name' }, icon(c.icon), ' ', b(c.name)), c.desc, PEARS_COND_EXACT[k] || '', k === 'special' ? 'Every Pear' : 'Shop · Pineapple' + (k === 'juicy' ? ' · Mango' : '') + (k === 'tart' ? ' · Eggplant' : '')] };
  });
  const charmRows = P.CHARM_ORDER.map(id => {
    const c = P.CHARMS[id];
    return { attrs: { 'data-charm': id }, cells: [h('span', { class: 'pp-wiki-name' }, icon(id), ' ', b(c.name)), String(c.cost), String(sell(c.cost)), c.desc, PEARS_CHARM_EXACT[id] || ''] };
  });
  content.replaceChildren(
    h('h1', null, 'Pair of Pears'),
    h('p', null, 'A memory game with a shop between levels. Flip cards two at a time to find the pairs, keep your Hearts above zero, and spend Berries on ',
      h('a', { href: '#pp-charms', onclick: ppJump }, 'charms'), ' and ', h('a', { href: '#pp-conditions', onclick: ppJump }, 'conditions'),
      ' that bend the rules. A run is ' + P.MAX_LEVEL + ' levels. ', h('a', { href: '../pairofpears/' }, 'Play it →')),
    section('run', 'A run', null,
      list(
        [b('Start: '), '3 Hearts, 0 Berries, 0 Stars, no charms. Level 1 is 6 cards.'],
        [b('Clear a level: '), 'match every pair, or match the two ', b('Pears'), ', which ends the level at once (the pairs left on the table pay nothing).'],
        [b('After a level: '), '+2 Hearts, then the Level Shop, then the next level with one more fruit. After level ' + P.MAX_LEVEL + ' there is no shop: the run is won.'],
        [b('The run ends '), 'when a mismatch takes you to 0 Hearts.'],
        [b('Saving: '), 'the run is saved after every action; Continue on the menu resumes it on the same frame. Friends can watch a run live.'])),
    section('turn', 'A turn', 'Flip one card, then another.',
      list(
        [b('Same fruit: '), 'a pair. Both cards leave the table and each pays +1 Berry (+2 for the pair), plus whatever its conditions and your charms add.'],
        [b('Different fruit: '), 'a mismatch. You lose ½ Heart, and after ¾ of a second both cards turn face down again. You cannot flip while they are turning back.'],
        [b('Face-up cards pair by themselves. '), 'Whenever two unmatched cards of the same fruit are face up at once, they are matched without a guess. This is what a ', b('Sticky'), ' card is for.'],
        [b('A peek is not a flip. '), 'A card shown by ', b('Flutter'), ' is only visible for a second; it is still face down.'])),
    section('numbers', 'Hearts, Berries and Stars', null,
      table(['', 'Start', 'Limit', 'You gain it from', 'You lose it to'], [
        [h('span', null, icon('heart'), ' ', b('Hearts')), '3', String(P.MAX_HEARTS), '+2 for clearing a level · Tart pairs · Manzana, Pumpkin, Olive and Persimmon Charms', '½ per mismatch. At 0 the run is over.'],
        [h('span', null, icon('berry'), ' ', b('Berries')), '0', 'none', '+1 per matched card · Fresh and Tart pairs · Grape, Crabapple, Onion and Olive Charms · selling a charm', 'The shop · a mismatch covered by Lime (1) or Rhubarb (5) · Persimmon takes them all'],
        [h('span', null, icon('star'), ' ', b('Stars')), '0', 'none', 'Golden pairs only', 'Nothing. Stars are the run\'s score.'],
      ])),
    section('levels', 'The ' + P.MAX_LEVEL + ' levels', 'Each level deals two of every fruit so far and adds one new fruit. Charms and conditions can add cards (Eggplant) or remove them (Rotten).',
      table(['Level', 'New fruit', 'Fruits', 'Cards', 'Grid'], levels, 'pp-wiki-levels')),
    section('conditions', 'Conditions', 'A condition is a mark on a card that changes what matching its pair does. Look closely at a face-up card (hover it, or hold it on a phone) to read its conditions.',
      list(
        [b('A condition belongs to a fruit. '), 'Buying "Tart Apple" makes every Apple card Tart from the next level on, for the rest of the run. The game lists them as ', b('Deck boosts'), ' beside the cards.'],
        [b('Where they come from: '), 'the Level Shop (' + P.CONDITION_COST + ' Berries each), the Pineapple Charm (a random one), the Mango Charm (Juicy), the Eggplant Charm (its Tart Kiwis), and the Plum Charm (which copies conditions between two cards for one level).'],
        [b('Each card is paid separately. '), 'A pair is two cards, so a per-card bonus counts twice. Juicy triples its own card\'s total. Rotten cancels the whole pair.'],
        [b('A second copy does nothing. '), 'Giving a fruit the same condition twice (shown as ×2) has no extra effect.']),
      table(['Condition', 'In the game', 'Exactly', 'From'], condRows, 'pp-wiki-conds')),
    section('shop', 'The Level Shop', 'After every level but the last. What is on offer is fixed when the shop opens.',
      list(
        [b('Up to two charms '), 'you do not own, picked from the ones you can afford. If you can afford none, two you cannot afford are shown instead.'],
        [b('One condition '), 'for a fruit from the level you just cleared: ' + P.CONDITION_COST + ' Berries. It is one of Juicy, Golden, Fresh, Tart, Sticky, Rotten or Flutter, picked at random.'],
        [b('Sell: '), 'drag a charm onto the Sell tile (on a phone: tap the charm, then Sell). A charm sells for half its price, rounded up.'],
        [b('Four charm slots. '), 'With all four full you must sell one before you can buy another.'])),
    section('charms', 'Charms', 'Up to four at a time. Each works for as long as you hold it.',
      list(
        [b('When a mismatch is covered: '), 'only one charm pays for it. Coconut is used first, then Lime, then Rhubarb.'],
        [b('When a level is cleared, in this order: '), '+2 Hearts, Pumpkin, Olive, Crabapple, Egg, Pineapple, Mango.']),
      table(['Charm', 'Cost', 'Sells for', 'In the game', 'Exactly'], charmRows, 'pp-wiki-charms')),
    section('controls', 'Controls', null,
      h('p', null, 'Mouse, touch, keyboard and controller all work. The full key and button list is on the ', h('a', { href: '#/controls' }, 'Controls'), ' page.')));
}
// in-page jumps: the wiki routes on the hash, so a plain #anchor would be read as a route
// ---------------------------------------------------------------- Descent (#/descent)
// The cave platformer. Every table is built from the game's own modules (descent/js: engine.js the route and the stars,
// codex.js the journal's entries, move.js / things.js / harm.js / liquid.js / forge.js / trade.js the tuned numbers,
// crew.js the adventurers, camp.js the digger), so a rules change shows here by itself. The secret route is NOT told
// here: nothing in the game explains it, and neither does this page (its Codex entries stay shut).
let descentPromise = null;
function loadDescent() {
  const mod = (f) => import('../descent/js/' + f + CB);
  if (!descentPromise) descentPromise = Promise.all(['engine.js', 'codex.js', 'move.js', 'things.js', 'harm.js', 'liquid.js', 'forge.js', 'trade.js', 'crew.js', 'camp.js', 'bonds.js'].map(mod))
    .then(([E, CX, MV, TH, HM, LQ, FO, TR, CW, CP, BO]) => ({ E, CX, MV, TH, HM, LQ, FO, TR, CW, CP, BO }));
  return descentPromise;
}
/** What this page keeps shut: the secret route's steps, and what lies at its end. */
const DESCENT_SHUT = new Set(['archive', 'wisp']);
async function descentView() {
  content.replaceChildren(h('h1', null, 'Descent'), h('p', { class: 'muted' }, 'Loading…'));
  let G;
  try { G = await loadDescent(); } catch (e) { return content.replaceChildren(h('h1', null, 'Descent'), h('p', null, 'Could not load the game\'s rules: ' + e.message)); }
  const { E, CX, MV, TH, HM, LQ, FO, TR, CW, CP, BO } = G, M = MV.M, P = TH.P, H = HM.H, L = LQ.L, FG = FO.FG, TD = TR.TD, BD = BO.BD;
  const table = (head, rows, cls) => h('table', cls ? { class: cls } : null,
    h('thead', null, h('tr', null, ...head.map(c => h('th', null, c)))),
    h('tbody', null, ...rows.map(r => h('tr', r.attrs || null, ...(r.cells || r).map(c => h('td', null, c))))));
  const section = (id, title, sub, ...kids) => h('section', { class: 'lp-tier', id: 'ds-' + id },
    h('div', { class: 'lp-tier-head' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null), ...kids);
  const list = (...items) => h('ul', null, ...items.map(i => h('li', null, ...(Array.isArray(i) ? i : [i]))));
  const b = t => h('b', null, t);
  const n = (v) => Number(v).toLocaleString('en');
  const sec = (ticks) => { const s = ticks / 60; return (Number.isInteger(s) ? s : s.toFixed(1)) + ' s'; };
  const clock = (ticks) => Math.floor(ticks / 3600) + ':' + String(Math.round(ticks / 60) % 60).padStart(2, '0');
  const pxs = (sub) => Math.round(sub / 256 * 60) + ' px/s';
  const tiles = (sub) => (sub / 256 * 60 / 16).toFixed(1) + ' tiles/s';
  // how high a jump rises: v + (v - g) + ... while positive, in pixels
  const rise = (v) => { let y = 0; for (; v > 0; v -= M.GRAV_UP) y += v; return y / 256; };
  const route = E.route(E.RULES_REV, '', 0), levels = route.reduce((a, k) => a + E.AREAS[k].levels, 0);
  const areaRows = [
    ['1', b(E.AREAS.roots.name), String(E.AREAS.roots.levels), 'Roots, ladders and vines. Its last level has two ways down.'],
    ['2', h('span', null, b(E.AREAS.cisterns.name), ' or ', b(E.AREAS.forge.name)), String(E.AREAS.cisterns.levels), 'The cyan door: water, currents, eels, graspers. The orange door: magma, flame vents, presses.'],
    ['3', b(E.AREAS.vaults.name), String(E.AREAS.vaults.levels), 'Falling slabs, rolling stones and suits of armour. Always a key and its lockbox.'],
    ['4', b(E.BOSS_NAME), '1', 'Nothing but a bomb hurts it, and only while it hangs open after charging into a wall. When it falls its hall opens 2 ways: out (the run is won) or deeper.'],
    ['5', b(E.AREAS.hollows.name), String(E.AREAS.hollows.levels), 'Act 2, through the way deeper. Glowing caps light it; shelves of fungus to stand on, damp hollows. Bounce caps in the floors spring you high (hold Jump: higher; hold Down: stand). Puffballs burst into spores that put you, or anything, to sleep. Creeping mould on its floors slows you to half a walk and spreads; fire and blasts clear it. Its own creatures: sporelings that burst into spores when killed, glowmoths that swoop at your lantern, mould slugs that leave mould, puff spitters, shroom shamblers that puff spores when hit, mycelids that drop and tangle, hollow beetles that roll, cap toads that leap.'],
    ...(E.ACT2(E.RULES_REV).length > 1 ? [['6', h('span', null, b(E.AREAS.frost.name), ' or ', b(E.AREAS.crystal.name)), String(E.AREAS.frost.levels), 'The last level of the Hollows has two ways down. The pale door: the Frost Deeps, blue ice under snow: floors of ice you slide on, great icicles that drop as you pass under, pools frozen over (a hard landing or a bomb breaks the ice), and water so cold it slows you after. Its creatures: rimewings whose bite chills, skate seals that slide at you over the ice, snow lurkers hidden in the snow, frost brutes that throw snowballs, ice wraiths that drift through rock, rime spinners that spit rooting webs, shardcrabs that shoot along their row, glacier tortoises that freeze the floor. The violet door: the Crystal Mines, ladders up the shafts, crystals growing from rock, gem veins all through it; lasers in the walls that flicker then fire across the cave, crystal mirrors that turn the beams down the shafts, and weak roofs that cave in when you pass under; mine carts on rails to ride (fast, and they knock creatures flying), and gem veins the sword can chip out. Its creatures: rock moles that tunnel at you, crystal golems that slam the floor, kobold sappers with bombs, glint-fly swarms, lost miners that steal gold, tunnel worms in the walls, charging quartz rams and geode slimes that split.']] : []),
    ...(E.ACT2(E.RULES_REV).length > 2 ? [['7', b(E.AREAS.clockwork.name), String(E.AREAS.clockwork.levels), 'Below either. Old works of iron and brass, great gears turning behind: presses and flame vents, conveyor belts that carry you, iron gates that open and shut on a clock, and saw blades running along the floors. Its automata: coglings, spring hoppers, brass turrets, rollers, shielded sentries, copper drones that drop sparks, boiler imps that burst, and magnet bots that draw you in. The last area of act 2.']] : []),
    ...(E.MOTHER_REV && E.RULES_REV >= E.MOTHER_REV ? [['8', b(E.MOTHER_NAME), '1', 'The boss of act 2, rooted in her grotto. Her cap turns everything but a bomb; after each volley of spore balls she breathes, her gills open, and then everything hurts her. Then her roots burst up under you. She buds sporelings. When she falls the way out opens: the run is won.']] : []),
  ];
  const starRows = [
    ['Each level cleared', String(E.STARS.LEVEL)],
    ['Each ' + n(E.STARS.GOLD_PER) + ' gold of the final score', '1'],
    ['Beating ' + E.BOSS_NAME.replace(/^The /, 'the '), String(E.STARS.BOSS)],
    ['A secret', String(E.STARS.ARCHIVE)],
    ['Coming through act 2 (the Gearmaw\'s stars are kept as you go deeper)', String(E.STARS.DEEP)],
    ...(E.STARS.MOTHER ? [['Beating ' + E.MOTHER_NAME, String(E.STARS.MOTHER)]] : []),
    ['Bringing an adventurer out of a crypt (once each)', String(CW.CW.STARS)],
  ];
  const move = [
    ['Run', pxs(M.RUN) + ' (' + tiles(M.RUN) + ')'], ['Walk', pxs(M.WALK)], ['Crawl', pxs(M.CRAWL)], ['Climb', pxs(M.CLIMB)],
    ['A full jump rises', rise(M.JUMP).toFixed(0) + ' px (' + (rise(M.JUMP) / 16).toFixed(1) + ' tiles)'],
    ['With spring soles', rise(M.JUMP_SOLES).toFixed(0) + ' px'], ['On the cave strider', rise(M.JUMP_RIDE).toFixed(0) + ' px, and ' + pxs(M.RUN_RIDE)],
    ['A jump still works after leaving a ledge for', M.COYOTE + ' ticks'], ['A Jump pressed early is remembered for', M.BUFFER + ' ticks'],
    ['A ledge is caught within', (M.GRAB / 256) + ' px of its top'], ['The body', (M.W / 256) + ' × ' + (M.H / 256) + ' px standing, ' + (M.W / 256) + ' × ' + (M.HC / 256) + ' crawling (a tile is 16)'],
    ['Swimming', pxs(M.SWIM) + '; breath ' + sec(L.AIR) + ', then a heart every ' + sec(L.DROWN_EVERY)],
  ];
  const world = [
    ['Hearts', H.HEARTS + ' (a heart tonic: up to ' + TD.MAX_HP + ')'], ['Knocked flat for', sec(H.STUN)], ['Safe after a hit for', sec(H.BLINK)],
    ['A fall that knocks you flat', P.FALL_STUN + ' tiles'], ['A bomb\'s fuse', sec(P.FUSE)], ['A bomb breaks rock within', Math.sqrt(P.BLAST).toFixed(1) + ' tiles, and lights what burns within ' + Math.sqrt(P.SCORCH).toFixed(1)],
    ['The warning', clock(H.WARN) + ' on a level'], ['The Hollowing', clock(H.HOLLOW) + ' on a level (a heavy curse: ' + sec(BD.HEAVY_HOLLOW) + ' sooner)'],
    ['Poison takes a heart every', sec(BD.POISON_EVERY)], ['A boon', 'every ' + BD.BOON_AT + ' favour'],
    ['A flame vent', 'every ' + sec(FG.VENT_CYCLE) + ': it glows from ' + sec(FG.VENT_WARN) + ', fires from ' + sec(FG.VENT_ON)],
    ['A press', 'every ' + sec(FG.PRESS_CYCLE) + ': it shakes from ' + sec(FG.PRESS_WARN) + ', falls at ' + sec(FG.PRESS_DOWN)],
  ];
  const gold = [['A nugget', n(TD.NUGGET)], ['A gem', n(TD.GEM)], ['A vein, bombed out', n(TD.VEIN)], ['A chest', n(TD.CHEST)], ['A lockbox', n(TD.LOCKBOX)],
    ...Object.values(TD.ITEMS).map(it => [h('span', null, 'The guild sells ', b(it.name)), n(it.price)])];
  const favour = Object.entries(BD.FAVOUR).map(([k, v]) => [(CX.BY_ID[k] || { name: k }).name, String(v)]);
  const groups = CX.GROUPS.filter(([g]) => g !== 'secrets').map(([g, name]) => {
    const rows = CX.ENTRIES.filter(e => e.group === g).map(e => DESCENT_SHUT.has(e.id)
      ? { attrs: { 'data-entry': e.id, 'data-shut': '1' }, cells: [b('???'), h('span', { class: 'muted' }, 'Not told here.')] }
      : { attrs: { 'data-entry': e.id }, cells: [b(e.name), e.text] });
    return h('div', { 'data-group': g }, h('h3', null, name + ' (' + rows.length + ')'), table(['', 'How it behaves'], rows, 'ds-wiki-codex'));
  });
  const secrets = CX.ENTRIES.filter(e => e.group === 'secrets').length;
  const next = (i) => ({ cost: CP.DIG.COST[i] });
  content.replaceChildren(
    h('h1', null, 'Descent'),
    h('p', null, 'A run-based cave platformer: new levels every run, one life, and everything in the cave reacts to everything else. Gold is the score; knowledge is what you keep. ',
      h('a', { href: '../descent/' }, 'Play it →'), ' · ', h('a', { href: '../learnmagepunk/#descent' }, 'Learn it →')),
    h('p', { class: 'muted' }, 'On this page: ', ...[['run', 'a run'], ['stars', 'stars'], ['camp', 'camp'], ['numbers', 'the numbers'], ['gold', 'gold'], ['codex', 'the Codex'], ['watch', 'watching and replays']]
      .flatMap(([id, t], i) => [i ? ' · ' : '', h('a', { href: '#ds-' + id, onclick: ppJump }, t)])),
    section('run', 'A run', levels + ' levels, then ' + E.BOSS_NAME.replace(/^The /, 'the ') + '. Rules ' + E.RULES_REV + '.',
      table(['', 'Area', 'Levels', 'What is there'], areaRows.map((r, i) => ({ attrs: { 'data-area': String(i + 1) }, cells: r }))),
      list(
        [b('One life. '), H.HEARTS + ' hearts, ' + MV.makePlayer(0, 0).bombs + ' bombs and ' + MV.makePlayer(0, 0).ropes + ' ropes to start.'],
        [b('Every level is new, '), 'built from the run\'s seed. The same seed and the same buttons give the same run, tick for tick: that is what replays and watching are made of.'],
        [b('Behind the level: '), 'blue doors lead to rooms behind the rock: stalls of the Tollkeepers\' Guild, and other things.'],
        [b('After ' + clock(H.HOLLOW) + ' on a level '), 'the Hollowing comes through the rock, growing, and kills on touch.'],
        [b('Leaving loses nothing: '), 'the run is saved at the exact moment and opens paused on the same tick.'])),
    section('stars', 'Stars', 'Paid once, when the run ends.',
      table(['For', 'Stars'], starRows.map((r, i) => ({ attrs: { 'data-star': String(i) }, cells: r }))),
      list('A run through one of the digger\'s tunnels pays half, and the levels it skipped pay nothing.', 'An abandoned run pays what it had banked at its last exit.')),
    section('camp', 'Camp', 'Between runs.',
      h('h3', null, 'The adventurers'),
      table(['', ''], CW.CREW.map((c, i) => ({ attrs: { 'data-crew': c.id }, cells: [b(c.name), c.text + (i ? ' Sealed in a crypt until you bring them out.' : ' You start with them.')] }))),
      h('p', { class: 'muted' }, 'They play identically. Only the look differs.'),
      h('h3', null, 'The digger'),
      list(
        'The gold of every run that ends goes into the digger\'s fund.',
        [b('A tunnel to the second area: '), n(next(0).cost) + ' gold, and an unbroken pot carried down into it.'],
        [b('A tunnel to ' + E.AREAS.vaults.name.replace(/^The /, 'the ') + ': '), n(next(1).cost) + ' gold, and a pot carried down into them. It is dug second.'],
        'A tunnel run starts there with ' + H.HEARTS + ' hearts, ' + E.SHORT.BOMBS + ' bombs and ' + E.SHORT.ROPES + ' ropes, and has its own leaderboard.'),
      h('h3', null, 'Also at camp'),
      list('The training course: one safe level that asks for each move in turn.', 'The Codex (below).', 'The leaderboards: the best run of each player by gold, full runs and tunnel runs apart.')),
    section('numbers', 'The numbers', 'Read from the game as it is now. A tick is 1/60 s.',
      h('h3', null, 'Moving'), table(['', ''], move.map((r, i) => ({ attrs: { 'data-move': String(i) }, cells: r }))),
      h('h3', null, 'The cave'), table(['', ''], world.map((r, i) => ({ attrs: { 'data-world': String(i) }, cells: r })))),
    section('gold', 'Gold', 'A curse halves what a pick-up is worth; a heavy curse quarters it.',
      table(['', 'Gold'], gold.map((r, i) => ({ attrs: { 'data-gold': String(i) }, cells: r }))),
      h('h3', null, 'Favour at an altar'), table(['Laid dead on it', 'Favour'], favour)),
    section('codex', 'The Codex', CX.ENTRIES.length + ' entries. In the game each shows ??? until you have met it. ' + secrets + ' are secrets, and this page does not tell them.', ...groups),
    section('watch', 'Watching and replays', null,
      list('Signed in, your friends can watch a run live: their page runs the same engine on your buttons.', 'Every finished run is kept as a replay (the last 20 on the device), with a link to the moment it ended.', 'A replay made on older rules plays on those rules.')));
}

// ---------------------------------------------------------------- b333ps simulator (#/b333ps)
// The 3D delivery game. Every table is built from the game's own modules (b333ps/js: garage.js, day.js, orders.js,
// regions.js, brands.js, law.js, sky.js), so a number changed in the game is changed here.
let b333psPromise = null;
function loadB333ps() {
  const mod = (f) => import('../b333ps/js/' + f + CB);
  if (!b333psPromise) b333psPromise = Promise.all(['garage.js', 'day.js', 'orders.js', 'regions.js', 'brands.js', 'law.js', 'sky.js', 'coop.js'].map(mod)).then(([GA, DY, OR, RG, BR, LW, SK, CO]) => ({ GA, DY, OR, RG, BR, LW, SK, CO }));
  return b333psPromise;
}
async function b333psView() {
  content.replaceChildren(h('h1', null, 'b333ps simulator'), h('p', { class: 'muted' }, 'Loading…'));
  let G;
  try { G = await loadB333ps(); } catch (e) { return content.replaceChildren(h('h1', null, 'b333ps simulator'), h('p', null, 'Could not load the game\'s rules: ' + e.message)); }
  const { GA, DY, OR, RG, BR, LW, SK, CO } = G, { ORDER } = OR, { DAY } = DY, { LAW } = LW, { SKY } = SK;
  // (each table scrolls inside itself on a narrow screen: the page never scrolls sideways)
  const table = (head, rows, cls) => h('div', { class: 'table-scroll' }, h('table', cls ? { class: cls } : null,
    h('thead', null, h('tr', null, ...head.map(c => h('th', null, c)))),
    h('tbody', null, ...rows.map(r => h('tr', r.attrs || null, ...(r.cells || r).map(c => h('td', null, c)))))));
  const section = (id, title, sub, ...kids) => h('section', { class: 'lp-tier', id: 'b3-' + id },
    h('div', { class: 'lp-tier-head' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null), ...kids);
  const b = t => h('b', null, t);
  const money = (v) => '$' + Number(v).toLocaleString('en', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2 });
  const mph = (ms) => Math.round(ms * 2.237) + ' mph', times = (k) => (k === 1 ? 'the same' : k + ' times'), pct = (k) => Math.round(k * 100) + '%';
  const xpTo = (step) => { let x = 0; for (let i = 0; i < step; i++) x += DY.stepNeeds(i); return x; };
  const regions = Object.entries(RG.REGIONS);
  const TOP = 38;   // the hatchback's top speed (car.js TUNE.top): a vehicle that names none has it
  const rush = SKY.EVENTS.rush, cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const numbers = [
    ['An order pays', money(ORDER.BASE) + ' and ' + money(ORDER.PER_100M) + ' for each 100 m between the restaurant and the door'],
    ['Offers on the phone', 'up to ' + ORDER.OFFERS + '; a new one about every ' + ORDER.OFFER_EVERY + ' s; each stays ' + ORDER.LIFE[0] + ' to ' + ORDER.LIFE[1] + ' s'],
    ['Style adds to the tip', 'at most ' + money(ORDER.TIP_MAX) + ' an order: near misses, drifts and jumps with the bag in the car'],
    ['A cancelled order you had picked up', 'costs ' + pct(ORDER.EAT) + ' of its pay'],
    ['Your rating', 'the average of your last ' + ORDER.RATING_OVER + ' customers'],
    ['Maggie\'s bonus', 'up to ' + pct(DAY.BONUS) + ' of the day\'s earnings, by her mood'],
    ['Stars', '1 for every ' + money(DAY.STAR_DOLLARS) + ' of the day, banked when you sleep; the dollars are kept'],
    ['Playing together', '2 to ' + CO.COOP.SEATS + ' players in a room'],
  ];
  content.replaceChildren(
    h('h1', null, 'b333ps simulator'),
    h('p', null, 'Beeps delivers for ' + BR.APP.name + ' by car in Pawtucket, Providence and East Providence. Orders come to your phone; drive to the restaurant, walk the bag to the customer\'s door, and be quick about it. When you have had enough, Maggie orders something: bring it home and sleep. ',
      h('a', { href: '../b333ps/' }, 'Play it →'), ' · ', h('a', { href: '../learnmagepunk/#b333ps' }, 'Learn it →')),
    h('p', { class: 'muted' }, 'Every number here is a first guess: nobody has tuned them from play yet.'),
    h('p', { class: 'muted' }, 'On this page: ', ...[['orders', 'orders'], ['regions', 'regions'], ['ranks', 'ranks'], ['vehicles', 'vehicles'], ['gear', 'gear'], ['maggie', 'Maggie'], ['tickets', 'tickets'], ['weather', 'weather and events'], ['numbers', 'the numbers']]
      .flatMap(([id, t], i) => [i ? ' · ' : '', h('a', { href: '#b3-' + id, onclick: ppJump }, t)])),
    section('orders', 'Orders', 'Each order counts down. How late it is decides the pay, the customer\'s stars and your experience.',
      table(['Delivered', 'When', 'Pay', 'Stars', 'Experience'], [
        { attrs: { 'data-rating': 'Speedy' }, cells: [b('Speedy'), 'within the time the app gives', times(ORDER.MULT.Speedy), String(ORDER.STARS.Speedy), String(DAY.XP.Speedy)] },
        { attrs: { 'data-rating': 'Normal' }, cells: [b('Normal'), 'up to ' + ORDER.NORMAL + ' times that', times(ORDER.MULT.Normal), String(ORDER.STARS.Normal), String(DAY.XP.Normal)] },
        { attrs: { 'data-rating': 'Slow' }, cells: [b('Slow'), 'up to ' + ORDER.CANCEL + ' times that', times(ORDER.MULT.Slow) + ', and half the tip', String(ORDER.STARS.Slow), String(DAY.XP.Slow)] },
        { attrs: { 'data-rating': 'Cancelled' }, cells: [b('Cancelled'), 'later still', 'nothing', String(ORDER.STARS.Cancelled), '0'] },
      ]),
      h('p', { class: 'muted' }, 'A delivery with a tip on it earns ' + DAY.XP_TIP + ' more experience; getting home earns ' + DAY.XP_HOME + '.')),
    section('regions', 'Regions', 'Each is a map of its own, made from real streets. A road out leads to the next; your rank opens it. Home stays in Pawtucket.',
      table(['Region', 'Opens at', 'Other cars', 'People', 'Potholes', 'Speed cameras', 'Its own restaurants', 'Roads out'], regions.map(([id, r]) => ({ attrs: { 'data-region': id }, cells: [b(r.name), r.step ? GA.rankName(r.step) : 'the start', String(r.traffic), String(r.peds), String(r.potholes), String(r.cameras), (BR.LOCAL[id] || []).map(q => q.name + (q.pay ? ' (pays ' + q.pay + ' times)' : '')).join(', '), r.links.map(l => l.says + ' to ' + RG.REGIONS[l.to].name).join('; ')] }))),
      h('p', { class: 'muted' }, 'Every region also has: ' + BR.CHAINS.map(c => c.name + (c.n > 1 ? ' (' + c.n + ')' : '')).join(', ') + '.')),
    section('ranks', 'Ranks', DY.RANKS.length + ' ranks of 3 steps. Experience is counted when you sleep.',
      table(['Rank', 'Experience to reach it', 'Opens'], DY.RANKS.map((name, i) => {
        const steps = [i * 3, i * 3 + 1, i * 3 + 2], opens = [...regions.filter(([, r]) => r.step && steps.includes(r.step)).map(([, r]) => r.name), ...[...GA.VEHICLES, ...GA.GEAR].filter(v => v.price > 0 && steps.includes(v.step)).map(v => v.name)];
        return { attrs: { 'data-rank': String(i) }, cells: [b(name), xpTo(i * 3).toLocaleString('en'), opens.join(', ')] };
      }))),
    section('vehicles', 'Vehicles', 'Your rank puts one in the shop; dollars buy it. Each is the same car with other numbers.',
      table(['Vehicle', 'In the shop at', 'Price', 'Top speed', 'The app allows', ''], GA.VEHICLES.map(v => ({ attrs: { 'data-vehicle': v.id }, cells: [b(v.name), GA.rankName(v.step), v.price ? money(v.price) : 'yours', mph(v.tune.top || TOP), v.pace === 1 ? 'a car\'s time' : v.pace + ' times a car\'s time', v.says] })))),
    section('gear', 'Gear', null,
      table(['Gear', 'In the shop at', 'Price', 'What it does'], GA.GEAR.map(g => ({ attrs: { 'data-gear': g.id }, cells: [b(g.name), GA.rankName(g.step), money(g.price), g.says] })))),
    section('maggie', 'Maggie', '"Call it a day" on the phone, pressed twice: Maggie orders something, and bringing it home ends the day. Her order is never cancelled; the longer she waits, the less she adds.',
      table(['Maggie is', 'When', 'Her bonus'], [['Happy', 'within the time', DAY.MOOD.Happy], ['Annoyed', 'past it', DAY.MOOD.Annoyed], ['Mad', 'past ' + ORDER.MAGGIE.Mad + ' times it', DAY.MOOD.Mad], ['Furious', 'past ' + ORDER.MAGGIE.Furious + ' times it', DAY.MOOD.Furious]]
        .map(([m, when, k]) => ({ attrs: { 'data-mood': m }, cells: [b(m), when, k ? pct(k * DAY.BONUS) + ' of the day\'s earnings' : 'nothing'] })))),
    section('tickets', 'Tickets', 'The police only write tickets. A fine comes out of the day.',
      table(['', 'When', 'The fine'], [
        { attrs: { 'data-ticket': 'camera' }, cells: [b('Speed camera'), 'past one faster than ' + mph(LAW.OVER) + ' (it posts ' + LAW.LIMIT + ')', money(LAW.FINE) + ' and ' + money(LAW.PER_MPH) + ' for each mph over ' + LAW.LIMIT + ', at most ' + money(LAW.FINE_MAX)] },
        { attrs: { 'data-ticket': 'trap' }, cells: [b('Speed trap'), 'a cruiser by a main street for a while; it is announced', 'as a camera'] },
        { attrs: { 'data-ticket': 'parking' }, cells: [b('Parking'), 'a car left in a main street\'s lanes, or on the highway, for ' + LAW.GRACE + ' s while you walk', money(LAW.PARKING)] },
      ]),
      h('p', { class: 'muted' }, 'The kerb and every side street are free. Nobody tickets a skateboard or a bicycle.')),
    section('weather', 'Weather and events', 'Decided by the day\'s number; day 1 is dry, and about ' + pct(SKY.DRY) + ' of days after it. A wet day has one kind, in spells of ' + SKY.SPELL[0] + ' to ' + SKY.SPELL[1] + ' s.',
      table(['', 'How often', 'Tyres hold', 'You see', 'Orders pay', 'The app allows'], Object.entries(SKY.WEATHER).map(([k, w]) => ({ attrs: { 'data-weather': k }, cells: [b(cap(k)), pct(w.odds) + ' of wet days', w.grip === 1 ? 'as in the dry' : pct(w.grip), w.see[1] + ' m', times(w.pay), w.slow + ' times the drive'] }))),
      h('h3', null, 'Events'),
      table(['', 'What happens'], [
        { attrs: { 'data-event': 'rush' }, cells: [b('Dinner rush'), 'orders pay ' + times(rush.pay) + ', and the next offer comes in ' + (ORDER.OFFER_EVERY * rush.every).toFixed(1) + ' s, for ' + SKY.EVENT[0] + ' to ' + SKY.EVENT[1] + ' s'] },
        { attrs: { 'data-event': 'trap' }, cells: [b('Speed trap'), 'see Tickets'] },
      ])),
    section('numbers', 'The numbers', null, table(['', ''], numbers.map(([k, v]) => [b(k), v]))),
  );
}

// ---------------------------------------------------------------- Flatlands (#/flatlands)
// The dig-and-build sandbox. Every table is built from the game's own modules (flatlands/js: engine.js re-exports the
// items, recipes, creatures, bosses, people, shops, modifiers, milestones and events' numbers; move.js the body's), so
// a rules change shows here by itself.
let flatlandsPromise = null;
function loadFlatlands() {
  const mod = (f) => import('../flatlands/js/' + f + CB);
  if (!flatlandsPromise) flatlandsPromise = Promise.all(['engine.js', 'items.js', 'move.js', 'tiles.js', 'pets.js', 'wither.js'].map(mod)).then(([E, IT, MV, TL, PT, WI]) => ({ E, IT, MV, TL, PT, WI }));
  return flatlandsPromise;
}
async function flatlandsView() {
  content.replaceChildren(h('h1', null, 'Flatlands'), h('p', { class: 'muted' }, 'Loading…'));
  let G;
  try { G = await loadFlatlands(); } catch (e) { return content.replaceChildren(h('h1', null, 'Flatlands'), h('p', null, 'Could not load the game\'s rules: ' + e.message)); }
  const { E, IT, MV, TL, PT, WI } = G, M = MV.M, ITEMS = E.ITEMS, V = E.V;
  const table = (head, rows, cls) => h('table', cls ? { class: cls } : null,
    h('thead', null, h('tr', null, ...head.map(c => h('th', null, c)))),
    h('tbody', null, ...rows.map(r => h('tr', r.attrs || null, ...(r.cells || r).map(c => h('td', null, c))))));
  const section = (id, title, sub, ...kids) => h('section', { class: 'lp-tier', id: 'fl-' + id },
    h('div', { class: 'lp-tier-head' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null), ...kids);
  const list = (...items) => h('ul', null, ...items.map(i => h('li', null, ...(Array.isArray(i) ? i : [i]))));
  const b = t => h('b', null, t);
  const n = (v) => Number(v).toLocaleString('en');
  const sec = (ticks) => { const s = ticks / 60; return (Number.isInteger(s) ? s : s.toFixed(1)) + ' s'; };
  const name = (k) => (ITEMS[k] ? ITEMS[k].name : k);
  const needs = (r) => r.need.map(([k, q]) => q + ' ' + name(k).toLowerCase()).join(', ');
  const STATION = { '': 'By hand', workbench: 'Workbench', furnace: 'Furnace', anvil: 'Anvil', pot: 'Brewing pot' };
  const items = Object.values(ITEMS);
  // ---- stars
  const marks = Object.entries(E.MARKS), total = marks.reduce((a, [, m]) => a + m.stars, 0);
  // ---- gear
  const picks = items.filter(i => i.tool === 'pick').sort((a, c) => a.tier - c.tier);
  const ORE = ['copperleaf', 'ironbark', 'moonsilver', 'emberite', 'blightsteel'];
  const weapons = items.filter(i => i.weapon).sort((a, c) => a.weapon.localeCompare(c.weapon) || a.dmg - c.dmg);
  const STYLE = { blade: 'Blade', bow: 'Bow', staff: 'Staff' };
  const sets = [...new Set(items.filter(i => i.armour).map(i => i.set))];
  const accs = items.filter(i => i.acc), hooks = items.filter(i => i.hook), rods = items.filter(i => i.calls);
  const ACC = { swift: 'run a quarter faster', spring: 'jump higher', jump2: 'a second jump in the air', dash: 'tap a direction twice to dash', float: 'hold Jump as you fall: a slow fall that does no harm', light: 'light about you', wings: 'hold Jump in the air to fly a short way', magma: 'magma burns a quarter as much; emberite can be mined' };
  // ---- creatures and bosses
  const mobs = Object.entries(E.MOBS).filter(([, d]) => !d.boss && !d.part);
  const MOVE = { hop: 'hops', run: 'runs', fly: 'flies', crawl: 'crawls' };
  const bosses = [
    ['hart', 'The Bramble Hart', E.HART.HP, E.HART.DMG, 'Comes by itself at ' + E.HART.FROM_HOUR + ':00 once you have ' + E.HART.NEEDS_HP + ' health, or to an antler charm. It charges; a wall stuns it. It throws thorns.', 'Moonsilver shows in the Underdeep; the Smith comes.'],
    ['blight', 'The Blight Heart', E.BLIGHT.HP, E.BLIGHT.DMG, 'Break the Withering\'s ' + E.BLIGHT.HEARTS + ' small hearts with a copperleaf pick or better; later, a blight censer wakes it again. It does not move: rings of ' + E.BLIGHT.BOLTS + ' bolts, and crawlers.', E.BLIGHT.STEEL + ' blightsteel each time; the Withering spreads a third as fast.'],
    ['wyrm', 'The Ashen Wyrm', E.WYRM.HP, E.WYRM.DMG, 'An ember idol, used in the Ashen Depths. A head and ' + E.WYRM.COILS + ' coils that swim through rock; a blow to any coil is a blow to it.', 'The Turning.'],
  ];
  // ---- people
  const folk = Object.entries(E.FOLK);
  const DOES = { wayfarer: 'Gives the next tip worth knowing; says what a thing is made into; wants one kind of fish a day.', trader: 'Buys and sells.', herbalist: 'Sells herbs, draughts, purify powder and the brewing pot.', smith: 'Sells arrows; reforges a weapon\'s modifier for coins.', mercenary: 'Sells a crossbow and barbed arrows.', tinkerer: 'Makes one accessory of two, for ' + E.TINKER.COST + ' coins.' };
  const stockOf = (who) => E.STOCK.filter(q => q.who === who).map(q => name(q.k) + ' ' + q.price).join(', ');
  // ---- recipes, by station
  const byStation = Object.keys(STATION).map(at => [at, E.RECIPES.filter(r => r.at === at)]);
  // ---- the body
  const pxs = (sub) => Math.round(sub / 256 * 60) + ' px/s';
  let rise = 0; for (let v = M.JUMP; v > 0; v -= M.GRAV_UP) rise += v; rise /= 256;
  const moveRows = [
    ['Run', pxs(M.RUN) + ' (' + (M.RUN / 256 * 60 / 16).toFixed(1) + ' tiles/s)'], ['A full jump rises', rise.toFixed(0) + ' px (' + (rise / 16).toFixed(1) + ' tiles)'],
    ['The body', (M.W / 256) + ' × ' + (M.H / 256) + ' px (a tile is 16)'], ['A fall hurts past', V.FALL_FREE + ' tiles: ' + V.FALL_PER + ' health for each tile more'],
    ['Safe after a blow for', sec(V.SAFE)], ['Magma', V.MAGMA + ' health every ' + sec(V.MAGMA_EVERY)], ['Health', V.HP + ', up to ' + V.HP_CAP + ' (a life shard: +' + V.HP_STEP + ')'], ['Mana', V.MANA + ', up to ' + V.MANA_CAP + ' (a mana star: +' + V.MANA_STEP + ')'],
    ['Mana comes back', 'a point every ' + V.MANA_EVERY + ' ticks moving, every ' + V.MANA_STILL + ' standing still'], ['A day', (E.DAY / 3600) + ' minutes; night from ' + V.NIGHT_FROM + ':00 to ' + V.NIGHT_TO + ':00'],
    ['Gilded wings', M.WINGS + ' ticks of flight'], ['The pack', E.SLOTS + ' slots, ' + E.HOTBAR + ' of them the hotbar; a chest holds ' + IT.CHEST_SLOTS],
  ];
  const world = [
    ['The world', E.WORLD.W + ' × ' + E.WORLD.H + ' tiles, made from a seed'], ['The Ashen Depths begin', 'about ' + E.WORLD.ASH + ' tiles down'],
    ['A Red Moon', 'about 1 night in 8: twice as many creatures may be about'], ['Weather', E.WX.SPELLS + ' spells a day: about ' + E.WX.RAIN + '% rain, ' + E.WX.WIND + '% wind'],
    ['The Raider Warband', 'at ' + E.RAID.HOUR + ':00 once ' + E.RAID.PEOPLE + ' people have homes: waves of ' + E.RAID.WAVES.join(', ') + ', and a captain'],
    ['The Withering', WI.W.LOOKS + ' cells looked at every ' + sec(WI.W.EVERY) + '; never within ' + WI.W.KEEP + ' tiles of the start'],
    ['A room is a home at', E.ROOM.MIN + ' tiles of space, closed in, walled behind, with a door, a light, a table and a chair'],
    ['Fishing', 'a cast reaches ' + E.FISH.CAST + ' tiles; a bite lasts ' + sec(E.FISH.BITE) + '; the Wayfarer pays ' + E.FISH.QUEST_COINS + ' coins for the day\'s fish'],
  ];
  content.replaceChildren(
    h('h1', null, 'Flatlands'),
    h('p', null, 'A dig-and-build sandbox: one wide world made from a seed, to mine, build in and make your own. People move into the homes you build; three bosses stand between you and the Turning. ',
      h('a', { href: '../flatlands/' }, 'Play it →'), ' · ', h('a', { href: '../learnmagepunk/#flatlands' }, 'Learn it →')),
    h('p', { class: 'muted' }, 'On this page: ', ...[['stars', 'stars'], ['ore', 'ore and picks'], ['bosses', 'bosses'], ['creatures', 'creatures'], ['weapons', 'weapons'], ['armour', 'armour'], ['worn', 'accessories'], ['people', 'people'], ['recipes', 'recipes'], ['numbers', 'the numbers']]
      .flatMap(([id, t], i) => [i ? ' · ' : '', h('a', { href: '#fl-' + id, onclick: ppJump }, t)])),
    section('stars', 'Stars', total + ' in all. Each milestone pays once per account, whatever the world or the device.',
      table(['Milestone', 'Stars'], marks.map(([k, m]) => ({ attrs: { 'data-mark': k }, cells: [m.name, String(m.stars)] })))),
    section('ore', 'Ore and picks', 'Each ore asks the pick of the tier before it.',
      table(['Tier', 'Ore', 'Its pick', 'Pick power', 'How it is found'], ORE.map((k, i) => {
        const p = picks.find(q => q.tier === i + 1), kind = TL.KINDS.find(q => q.key === k);
        const how = k === 'moonsilver' ? 'Shows in the Underdeep once the Bramble Hart is beaten.' : k === 'emberite' ? 'In the Ashen Depths; too hot to mine without a magma charm.' : k === 'blightsteel' ? 'Left by the Blight Heart: ' + E.BLIGHT.STEEL + ' each time.' : 'In the ground from the start.';
        return { attrs: { 'data-ore': k }, cells: [String(i + 1), b(kind ? kind.name : name(k)), p ? p.name : '', p ? String(p.power) : '', how] };
      })),
      h('p', { class: 'muted' }, 'After the Turning, dawnstone shows in the deep stone.')),
    section('bosses', 'Bosses', 'A health bar runs along the bottom while one is here. Each fight is kept as a replay, and friends watching can bet on it.',
      table(['Boss', 'Health', 'Touch', 'How it comes, and how it fights', 'Beaten'], bosses.map(r => ({ attrs: { 'data-boss': r[0] }, cells: [b(r[1]), n(r[2]), String(r[3]), r[4], r[5]] })))),
    section('creatures', 'Creatures', mobs.length + ' kinds, each with one way of moving.',
      table(['Creature', 'Health', 'Touch', 'Moves', 'Leaves'], mobs.map(([k, d]) => ({ attrs: { 'data-mob': k }, cells: [b(d.name.charAt(0).toUpperCase() + d.name.slice(1)), String(d.hp), String(d.dmg), (MOVE[d.move] || d.move) + (d.night ? ', by night' : '') + (d.raid ? ', with the Warband' : ''), d.coin[0] + ' to ' + d.coin[1] + ' coins' + (d.drop ? ', sometimes ' + name(d.drop[0]).toLowerCase() : '')] }))),
      h('h3', null, 'Familiars'), table(['Familiar', 'A blow', 'Moves', 'Its rod'], Object.entries(PT.PETS).map(([k, d]) => { const rod = rods.find(q => q.calls === k); return { attrs: { 'data-pet': k }, cells: [b(d.name.charAt(0).toUpperCase() + d.name.slice(1)), String(d.dmg), MOVE[d.move] || d.move, rod ? rod.name + ' (' + rod.mana + ' mana)' : '' ] }; }))),
    section('weapons', 'Weapons', 'Every weapon has a ' + E.BASE_CRIT + '% chance of a blow that counts double. One made or found may carry a modifier; the Smith rolls it again for coins.',
      table(['Weapon', 'Style', 'Damage', 'Notes'], weapons.map(w => ({ attrs: { 'data-weapon': w.key }, cells: [b(w.name), STYLE[w.weapon], String(w.dmg), w.weapon === 'staff' ? w.mana + ' mana a bolt' : w.weapon === 'bow' ? 'shoots ' + (w.ammo === 'pebble' ? 'pebbles' : 'arrows') : w.reach ? 'long reach' : ''] }))),
      h('h3', null, 'Ammunition'), table(['', 'Adds'], items.filter(i => i.ammo && !i.weapon).map(a => [a.name, '+' + a.dmg])),
      h('h3', null, 'Modifiers'), table(['Modifier', 'What it does'], Object.entries(E.MODS).map(([k, m]) => ({ attrs: { 'data-mod': k }, cells: [b(m.name), m.says] })))),
    section('armour', 'Armour', 'A set worn whole adds its bonus. Half your defence comes off each blow.',
      table(['Set', 'Head', 'Body', 'Legs', 'Bonus', 'Worn whole'], sets.map(st => { const p = (sl) => items.find(i => i.set === st && i.armour === sl).def; return { attrs: { 'data-set': st }, cells: [b(items.find(i => i.set === st && i.armour === 'chest').name.replace(/ (mail|breastplate)$/, '')), String(p('helm')), String(p('chest')), String(p('legs')), '+' + IT.SET_BONUS[st], String(p('helm') + p('chest') + p('legs') + IT.SET_BONUS[st])] }; }))),
    section('worn', 'Accessories and hooks', 'Five accessory slots and one hook. What accessories do stacks.',
      table(['Accessory', 'Worn, you…'], accs.map(a => ({ attrs: { 'data-acc': a.key }, cells: [b(a.name), a.acc.split('+').map(x => ACC[x] || x).join('; ')] }))),
      h('h3', null, 'The Tinkerer\'s work'), table(['Two', 'Make'], E.COMBOS.map(c => [name(c.a) + ' and ' + name(c.b).toLowerCase(), b(name(c.out))])),
      h('h3', null, 'Hooks'), table(['Hook', 'Reaches'], hooks.map(k => [k.name, k.range + ' tiles']))),
    section('people', 'People', 'Each moves into a free room that is a home, behind a door near you.',
      table(['Person', 'Comes when', 'Does', 'Sells (coins)'], folk.map(([k, f]) => ({ attrs: { 'data-folk': k }, cells: [b(f.name), k === 'wayfarer' ? 'there is a home' : f.needs.replace(/^you to /, 'you ').replace(/ to be /, ' is '), DOES[k] || '', stockOf(k)] })))),
    section('recipes', 'Recipes', E.RECIPES.length + ' in all.',
      ...byStation.map(([at, rs]) => h('div', { 'data-station': at || 'hand' }, h('h3', null, STATION[at] + ' (' + rs.length + ')'),
        table(['Makes', 'From'], rs.map(r => [h('span', null, b(name(r.out)), r.n > 1 ? ' ×' + r.n : ''), needs(r)]), 'fl-wiki-recipes')))),
    section('numbers', 'The numbers', 'Read from the game as it is now. A tick is 1/60 s. None of them has been tuned by play yet.',
      h('h3', null, 'You'), table(['', ''], moveRows.map((r, i) => ({ attrs: { 'data-move': String(i) }, cells: r }))),
      h('h3', null, 'The world'), table(['', ''], world.map((r, i) => ({ attrs: { 'data-world': String(i) }, cells: r })))));
}

// ---------------------------------------------------------------- Rainbow Pets (#/rainbow-pets)
// Daniel Espinoza's color-mixing card game. Every table is built from the game's own modules (rainbowpets/js/rules.js:
// mix(), the deck, the options; pets.js: the Pets and their powers; solo.js: the Painter's Path and its stars), so a
// rules change shows here by itself. The prose beside them is written from rules.js's header (its rulebook summary and
// the choices the engine makes where the rulebook is silent).
let rpetsPromise = null;
function loadRainbowPets() {
  if (!rpetsPromise) rpetsPromise = Promise.all([import('../rainbowpets/js/rules.js' + CB), import('../rainbowpets/js/solo.js' + CB), import('../rainbowpets/js/art.js' + CB), import('../rainbowpets/js/collection.js' + CB), import('../rainbowpets/js/editions.js' + CB)])
    .then(([R, S, A, C, E]) => ({ R, S, A, C, E }));
  // (the cards' finishes are the game's own stylesheet: the very effects the game draws)
  if (!document.querySelector('link[data-rp-finishes]')) document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '../rainbowpets/css/finishes.css?v=2' })).setAttribute('data-rp-finishes', '');
  return rpetsPromise;
}
/** "12 of 35 banners and 30 of 35 types are assumed", from pets.js's `assumed` marks. */
function assumedCount(R) {
  const all = R.ROSTER.flatMap(p => [...(p.powers || []), ...((p.alt && p.alt.powers) || [])]);
  const n = what => all.filter(x => x.assumed && x.assumed.includes(what)).length;
  if (!n('banner') && !n('type')) return 'every banner and type is the sheet\'s';
  return n('banner') + ' of ' + all.length + ' banners and ' + n('type') + ' of ' + all.length + ' types are assumed';
}
/**
 * Card finishes (#rp-finishes; the owner, 2026-12-21: "see the cards at all the different rarities with the foil/holo
 * effects"): the 3 finishes a card comes in (collection.js: how often a pack gives each, what an extra sells for, the fuse),
 * any Pet's card in all 3 side by side, as it is worn on the table, and every Pet in one finish. The effects are the game's
 * own (rainbowpets/css/finishes.css), on the game's own card images.
 */
function finishesSection(R, A, C, E, section, table, b) {
  // (the owner, 2026-12-21: "Do Foil, Holo, & Polychrome based on the Micatro game": Balatro's editions, Micatro's shaders)
  const NAME = C.FINISHES, F = C.FIN_IDS, HOW = F.map(f => (f === 0 ? 'Every Pet is everyone\'s, as a Plain card, from the start.' : 'From a pack' + (f === F.length - 1 ? ' (rarely)' : '') + ', or ' + C.FUSE + ' ' + NAME[f - 1] + ' copies fused.'));
  const SAY = ['As the maker printed it.', 'A cold, silvery shimmer sweeps across it (Balatro\'s Foil).', 'Bright red and blue lines shift across it (Balatro\'s Holographic).', 'Every color of the wheel washes through it (Balatro\'s Polychrome).'];
  const face = (p, f, side, big) => {
    const d = side && p.alt ? p.alt : p, url = A.cardUrl(p.id, side ? 1 : 0);
    const el = h('div', { class: 'rp-face rp-fin-' + f + (big ? ' rp-wiki-face big' : ' rp-wiki-face'), role: 'img', 'aria-label': d.name + ', ' + NAME[f], 'data-fin': String(f), style: url ? 'background-image:url("' + url + '")' : '', html: url ? '' : A.petPic(p.id, p.n, side ? 1 : 0, R.mix(d.c[0], d.c[1]).hex) });
    if (url && f) E.attach(el, url, f);   // (the game's own shaders over it)
    return el;
  };
  const worn = (p, f, side) => {
    const d = side && p.alt ? p.alt : p, art = h('div', { class: 'rp-art', html: A.petPic(p.id, p.n, side ? 1 : 0, R.mix(d.c[0], d.c[1]).hex, { size: 72 }) }), img = art.querySelector('img');
    if (f && img) E.attach(art, img.getAttribute('src'), f);
    return h('div', { class: 'rp-pet rp-wiki-wear rp-wear-' + f, 'data-wear': String(f) }, art);
  };
  const odds = f => C.ODDS[f] + ' in 100 cards';
  // the showcase: one Pet, its 3 finishes big, and worn
  const pick = h('select', { class: 'rp-wiki-pick', 'aria-label': 'Which Pet' }, ...R.ROSTER.map(p => h('option', { value: p.id }, p.n + '. ' + p.name + (p.alt ? ' / ' + p.alt.name : ''))));
  const sideBtn = h('button', { type: 'button', class: 'rp-wiki-side', 'aria-pressed': 'false' }, 'Show its other side');
  const stage = h('div', { class: 'rp-wiki-showcase', 'aria-live': 'polite' });
  let side = 0;
  const show = () => {
    const p = R.ROSTER.find(x => x.id === pick.value) || R.ROSTER[0];
    if (!p.alt) side = 0;
    sideBtn.hidden = !p.alt; sideBtn.setAttribute('aria-pressed', side ? 'true' : 'false'); sideBtn.textContent = side ? 'Show its first side' : 'Show its other side';
    stage.replaceChildren(...F.map(f => h('figure', { class: 'rp-wiki-fin', 'data-finish': NAME[f] }, face(p, f, side, true), h('figcaption', null, h('span', { class: 'rp-fin-name f' + f }, NAME[f])), h('div', { class: 'rp-wiki-wearbox' }, worn(p, f, side), h('span', { class: 'muted' }, 'on the table')))));
  };
  pick.addEventListener('change', () => { side = 0; show(); });
  sideBtn.addEventListener('click', () => { side = side ? 0 : 1; show(); });
  show();
  // every Pet, in the finish chosen
  const grid = h('div', { class: 'rp-wiki-fingrid' });
  const top = F.length - 1, btns = F.map(f => h('button', { type: 'button', class: 'rp-wiki-finbtn', 'data-show': String(f), 'aria-pressed': f === top ? 'true' : 'false' }, NAME[f]));
  const all = f => { grid.replaceChildren(...R.ROSTER.map(p => h('figure', { class: 'rp-wiki-fincard', 'data-fincard': p.id }, face(p, f, 0, false), h('figcaption', null, b(p.name))))); btns.forEach((x, i) => x.setAttribute('aria-pressed', i === f ? 'true' : 'false')); };
  btns.forEach((x, f) => x.addEventListener('click', () => all(f)));
  all(top);
  return section('finishes', 'Card finishes', 'Every card comes in a finish: how it looks, nothing more (a Polychrome card plays just as a Plain one does). The finishes are Balatro\'s editions, drawn with Micatro\'s own shaders; a Pet wears its finish on the table, for every painter and watcher to see. A pack (' + C.PACK_COST + ' stars) holds ' + C.PACK_SIZE + ' cards, each in a finish by these odds; ' + C.FUSE + ' copies of a card fuse into 1 of the next finish; an extra copy sells for stars.',
    table(['Finish', 'Looks', 'In a pack', 'An extra sells for', 'How to get one'], F.map(f => ({ attrs: { 'data-finish': NAME[f] }, cells: [h('span', { class: 'rp-fin-name f' + f }, NAME[f]), SAY[f], odds(f), C.SELL[f] + ' stars', HOW[f]] })), 'rp-wiki-finishes'),
    h('div', { class: 'rp-wiki-pickrow' }, h('label', null, 'See a Pet in every finish: ', pick), ' ', sideBtn),
    stage,
    h('div', { class: 'rp-wiki-pickrow', role: 'group', 'aria-label': 'Show every Pet as' }, 'Every Pet as: ', ...btns),
    grid);
}
let rpPrinting = 0;   // (the Rainbow Pets gallery's printing: kept while the wiki is open)
async function rainbowPetsView() {
  content.replaceChildren(h('h1', null, 'Rainbow Pets'), h('p', { class: 'muted' }, 'Loading…'));
  let G;
  try { G = await loadRainbowPets(); } catch (e) { return content.replaceChildren(h('h1', null, 'Rainbow Pets'), h('p', null, 'Could not load the game\'s rules: ' + e.message)); }
  const { R, S, A, C, E } = G;
  const table = (head, rows, cls) => h('table', cls ? { class: cls } : null,
    h('thead', null, h('tr', null, ...head.map(c => h('th', null, c)))),
    h('tbody', null, ...rows.map(r => h('tr', r.attrs || null, ...(r.cells || r).map(c => h('td', null, c))))));
  const section = (id, title, sub, ...kids) => h('section', { class: 'lp-tier', id: 'rp-' + id },
    h('div', { class: 'lp-tier-head' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null), ...kids);
  const list = (...items) => h('ul', null, ...items.map(i => h('li', null, ...(Array.isArray(i) ? i : [i]))));
  const b = t => h('b', null, t);
  const dot = (c, big) => h('span', { class: 'rp-wiki-dot' + (big ? ' big' : ''), style: 'background:' + R.COLOR_HEX[c], title: R.COLOR_NAME[c] });
  const cname = c => R.COLOR_NAME[c];
  // a banner is a BLEND, written as its 2 swatches ('OY'): "Saffron (orange + yellow)"
  const blendSay = k => R.BLEND[k] + ' (' + (k[0] === k[1] ? '2 ' + cname(k[0]) : cname(k[0]) + ' + ' + cname(k[1])) + ')';
  const either = m => m.cs && m.cs.length > 1;   // (2 secondaries: either spot)
  const swatch = m => h('span', { class: 'rp-wiki-mix' + (m.wipe ? ' wipe' : m.c ? ' canvas' : either(m) ? ' either' : ''), style: m.wipe ? '' : 'background:' + (either(m) ? 'linear-gradient(90deg, ' + R.COLOR_HEX[m.cs[0]] + ' 50%, ' + R.COLOR_HEX[m.cs[1]] + ' 50%)' : m.hex), title: m.name }, m.wipe ? '💥' : m.c ? cname(m.c) : m.name);
  const art = (p, alt) => h('span', { class: 'rp-wiki-art', html: A.petPic(p.id, p.n, alt ? 1 : 0, R.mix(p.c[0], p.c[1]).hex, { size: 56 }) });   // (the drawing on its card)
  const TYPE = { quick: 'Quick', constant: 'Constant', ifthen: 'If/Then' };
  // (a value the sheet does not give is the game's assumption: drawn in italics, with a note on hover)
  const guess = (x, what, el) => (x.assumed && x.assumed.includes(what) ? h('span', { class: 'rp-wiki-assumed', 'data-assumed': what, title: 'Assumed: the sheet does not give this power\'s ' + what }, el) : el);
  const banner = x => guess(x, 'banner', x.banner ? h('span', { class: 'rp-wiki-banner' }, dot(x.banner[0]), dot(x.banner[1]), ' ', blendSay(x.banner)) : h('span', { class: 'muted' }, 'none (always on)'));
  // the mixing table: every pair of the 8 colors, through the engine's own mix()
  const mixTable = (opts) => h('table', { class: 'rp-wiki-mixtable' },
    h('thead', null, h('tr', null, h('th', null, ''), ...R.COLORS.map(c => h('th', null, dot(c, true))))),
    h('tbody', null, ...R.COLORS.map(a => h('tr', null, h('th', null, dot(a, true)), ...R.COLORS.map(c => h('td', { 'data-mix': a + c }, swatch(R.mix(a, c, opts))))))));
  const deckRows = Object.entries(R.DECK).map(([c, n]) => [c === 'N' ? h('span', null, '📰 ', b('Newspaper')) : h('span', null, dot(c), ' ', b(cname(c))), String(n)]);
  const deckTotal = Object.values(R.DECK).reduce((x, y) => x + y, 0);
  // the 40 cards, in the printing chosen
  const gallery = h('div', { class: 'rp-wiki-cards' });
  const side = (p, alt, f) => {
    const url = A.cardUrl(p.id, alt ? 1 : 0), name = alt ? p.alt.name : p.name;
    const el = h('div', { class: 'rp-face rp-fin-' + f + ' rp-wiki-cardface', role: 'img', 'data-fin': String(f), 'aria-label': (alt ? name + ': the other side of ' + p.name : name + ': its card') + ', ' + C.FINISHES[f], style: 'background-image:url("' + url + '")' });
    if (f) E.attach(el, url, f);
    return el;
  };
  const drawGallery = () => {
    const f = rpPrinting;
    gallery.dataset.printing = C.FINISHES[f];
    gallery.replaceChildren(...R.ROSTER.map(p => h('figure', { class: 'rp-wiki-card' + (p.alt ? ' two' : ''), 'data-card': p.id },
      h('div', { class: 'rp-wiki-card-imgs' }, side(p, 0, f), p.alt && A.cardUrl(p.id, 1) ? side(p, 1, f) : null),
      h('figcaption', null, b(p.name), p.alt ? ' / ' + p.alt.name : '', h('span', { class: 'muted' }, ' by ' + p.by)))));
  };
  const printingFilter = () => {
    const sel = h('select', { class: 'adv-select rp-wiki-printing', onchange: e => { rpPrinting = Number(e.target.value) || 0; drawGallery(); } }, ...C.FIN_IDS.map(f => h('option', { value: String(f) }, C.FINISHES[f])));
    sel.value = String(rpPrinting);
    return h('div', { class: 'filter-fields rp-wiki-printrow' }, h('label', { class: 'adv-field' }, h('span', null, 'Printing'), sel));
  };
  drawGallery();
  const pets = R.ROSTER.map(p => {
    const m = R.mix(p.c[0], p.c[1]);
    return { attrs: { 'data-pet': p.id }, cells: [String(p.n), h('span', { class: 'rp-wiki-name' }, art(p), ' ', b(p.name)), p.by, h('span', null, dot(p.c[0]), ' ', dot(p.c[1])), swatch(m),
      p.powers ? h('span', null, p.powers.map(x => x.name).join(' · '), p.alt ? h('span', { class: 'muted' }, ' · transforms into ' + p.alt.name) : null) : h('span', { class: 'muted' }, '—')] };
  });
  const powerRows = [];
  for (const p of R.ROSTER) {
    if (!p.powers) continue;
    for (const [form, d] of [[p.name, p], ...(p.alt ? [[p.alt.name + ' (' + p.name + ' transformed)', p.alt]] : [])])
      for (const x of d.powers || []) powerRows.push({ attrs: { 'data-power': x.key }, cells: [b(form), h('span', null, b(x.name), x.transform ? h('span', { class: 'rp-wiki-tf' }, ' ✨ transform') : null), guess(x, 'type', h('span', null, TYPE[x.type])), banner(x), x.text] });
  }
  const stages = S.PATH.map((s, i) => [String(i + 1), b(s.name), s.say, s.foes.map(f => f.name + (f.cpu === 'easy' ? ' (easy)' : '')).join(', '),
    Object.keys(s.opts).length ? Object.keys(s.opts).map(k => R.OPTIONS[k].name).join(', ') : '—', String(s.stars)]);
  content.replaceChildren(
    h('h1', null, 'Rainbow Pets'),
    h('p', null, 'A color-mixing card game by ', b('Daniel Espinoza'), ', for 2 to 4 players. Paint your Pets with Color Cards, move them onto the Canvas when their color matches a spot, and throw colors at your Rivals\' Pets. Every Pet was drawn by a young artist, named on its card. ',
      h('a', { href: '../rainbowpets/' }, 'Play it →'), ' · ', h('a', { href: '../learnmagepunk/#rainbow-pets' }, 'Learn it →')),
    h('p', { class: 'muted' }, 'On this page: ', ...[['match', 'a match'], ['turn', 'a turn'], ['colors', 'colors'], ['options', 'optional rules'], ['tagteam', 'Tag-Team'], ['powers', 'Pet Powers'], ['pets', 'the ' + R.ROSTER.length + ' Pets'], ['finishes', 'card finishes'], ['path', 'Painter\'s Path'], ['stars', 'stars'], ['choices', 'engine choices']]
      .flatMap(([id, t], i) => [i ? ' · ' : '', h('a', { href: '#rp-' + id, onclick: ppJump }, t)])),
    section('match', 'A match', null,
      list(
        [b('Each painter: '), 'a Palette of ' + R.PALETTE + ' spots with a Pet in each, a team of ' + R.TEAM_SIZE + ' Pets in all (the other ' + (R.TEAM_SIZE - R.PALETTE) + ' wait as Extra Pets), a deck of ' + deckTotal + ' Color Cards, a secret hand of ' + R.HAND_START + ' to start, and a Scrap Pile.'],
        [b('The Canvas, shared: '), R.WHEEL.length + ' spots round a color wheel: ' + R.WHEEL.map(cname).join(', ') + '. Opposites sit across from each other.'],
        [b('Win: '), '3 of your Pets on the Canvas at the same time, or every Rival\'s Pets wiped out.'],
        [b('Who goes first '), 'is drawn from the match\'s seed (the rulebook: the painter with the most colorful socks).']),
      h('div', { class: 'rp-wiki-mats' },
        h('figure', null, h('img', { src: A.matUrl('canvas_mat'), alt: 'The Canvas mat: 6 card spots round a wheel', loading: 'lazy' }), h('figcaption', null, 'The Canvas, shared by every painter')),
        h('figure', null, h('img', { src: A.matUrl('palette_mat'), alt: 'A Palette mat: 3 card spots', loading: 'lazy' }), h('figcaption', null, 'A Palette: each painter has one'))),
      table(['Color Card', 'In each deck'], [...deckRows, [b('Total'), b(String(deckTotal))]], 'rp-wiki-deck')),
    section('turn', 'A turn', 'Draw 1 card, then up to 3 actions, each once, in any order. The turn ends after all 3, or when you pass.',
      list(
        [b('Paint: '), 'lay a Color Card from your hand over one of your Pet\'s 2 swatches (cards stack; the top one counts).'],
        [b('Move: '), 'a Pet on your Palette whose blend is named for a Canvas color goes to that spot, covering whoever is there.'],
        [b('Throw: '), 'one of your Pets throws a throwable swatch (the top card on one of its 2) at another Pet. From your Palette it can only reach the Canvas or your own Palette; from the Canvas, any Pet. Throwing changes the thrower\'s blend too.'],
        [b('A Newspaper '), '(📰) is played on anyone\'s turn, onto a Pet about to be splatted: the throw is stopped and the thrown card scrapped.'],
        [b('Free: '), 'put an Extra Pet onto an open Palette spot.'])),
    section('colors', 'Swatches and blends', 'One color is a SWATCH. A Pet has 2: the ones printed on its card are its innate swatches, a Color Card laid over one is a throwable swatch. The 2 together are its BLEND. This is every blend, as the game works it out.',
      list(
        [b('2 of the same swatch '), 'is that color: red + red = red.'],
        [b('Two primaries '), 'blend to the color between them: red + yellow is the blend Orange, yellow + blue is Green, red + blue is Purple.'],
        [b('Red, yellow and blue '), 'can\'t be blended: a Pet is one of them only when both its swatches are (the game\'s maker). Orange + purple is not red.'],
        [b('Two secondaries '), '(orange, green, purple) are the blends Olive, Russet and Slate: they have no Canvas spot. A green Pet on the green spot that gets an orange becomes Olive and goes back to its Palette (the game\'s maker, 2026-12-08).'],
        [b('Every blend has a name: '), 'Scarlet, Saffron, Lime, Turquoise, Indigo, Magenta round the wheel; Pink, Peach, Buttermilk, Celadon, Sky, Lavender with white; Maroon, Brown, Hazel, Forest, Midnight, Eggplant with black. Only the blends named for a Canvas color go to the Canvas.'],
        [b('Next to each other '), '(red + orange is Scarlet), or any color with white or black (Pink, Maroon), is a blend that is no Canvas color.'],
        [b('Clashes wipe a Pet out '), '(💥): ' + [['R', 'G'], ['O', 'B'], ['Y', 'P'], ['W', 'K'], ['W', 'W'], ['K', 'K']].map(([x, y]) => cname(x) + '-' + cname(y)).join(', ') + '. It leaves play and the cards on it go to their painters\' Scrap Piles. A Pet is checked when its swatches change, so one printed with a clash (Rockball, black + white) plays until then.'],
        [b('Covered is not wiped out: '), 'a Pet with another Pet on top of it is out of play, and comes back when that Pet moves or is wiped out.'],
        [b('On the Canvas, '), 'a Pet whose blend changes moves to its new color\'s spot, or back to its Palette if it has none.']),
      h('div', { class: 'rp-wiki-scroll' }, mixTable({})),
      h('p', { class: 'muted' }, 'Colored cells are Canvas colors (the Pet can move there). With ', b('White = No Color'), ' on, any color + white is that color.')),
    section('options', 'Optional rules', 'From the rulebook. Pick them before a Quick Match, or in an online lobby.',
      table(['Rule', 'What it does'], R.OPTION_KEYS.map(k => ({ attrs: { 'data-opt': k }, cells: [b(R.OPTIONS[k].name), R.OPTIONS[k].say] })))),
    section('tagteam', 'Tag-Team (2 against 2)', 'The rulebook\'s optional rule: "Partners play with 2 Palettes and 2 Decks."',
      list(
        [b('Teams: '), 'seats 1 + 2 against 3 + 4. A team\'s turn is one partner\'s turn, then the other\'s.'],
        [b('Each partner '), 'paints once and throws once; the team moves only 1 Pet a team turn.'],
        [b('Work together: '), 'you paint, move and throw with your partner\'s Pets as your own.'],
        [b('Win: '), '3 of the team\'s Pets on the Canvas, or every Rival Pet wiped out. A partner who leaves is out; their Pets stay with the team.'])),
    section('powers', 'Pet Powers (the full game)', 'Turn on the Pet Powers option. A power works while its Pet is the BLEND on its banner: both of its 2 swatches, exactly (no banner: always).',
      list(
        [b('Quick '), 'powers go off once, when the Pet BECOMES the banner\'s blend. Leave the blend and come back: it goes off again. A Pet whose Quick banner is its own printed blend is that blend as it comes into play: on a Palette at the start of the game, or coming onto the Palette from the extra Pets (the game\'s maker, 2026-12-21).'],
        [b('Constant '), 'powers last while the Pet is that blend, on everyone\'s turn.'],
        [b('If/Then '), 'powers act each time their cause happens ("If …: …").'],
        [b('Only a Pet in play '), '(showing on a Palette or the Canvas) has its powers. A power that asks something asks its owner.'],
        [b('Transform: '), 'some Pets turn into their other side; the cards on them are scrapped.'],
        [b('From the sheet, or assumed: '), 'a power\'s banner and type come from the owner\'s sheet where it gives them. Where it does not, the game assumes them (a Quick power\'s banner is one paint away and never the Pet\'s printed color), shown in ', h('i', null, 'italics'), '. Now: ' + assumedCount(R) + '.']),
      h('div', { class: 'rp-wiki-scroll' }, table(['Pet', 'Power', 'Type', 'Banner', 'Effect'], powerRows, 'rp-wiki-powers'))),
    section('pets', 'The ' + R.ROSTER.length + ' Pets', 'The Pets in the game: the ones whose card is finished. Each with its artist, its 2 printed swatches and the blend they make.',
      // (the cards themselves: a 2-sided Pet shows both sides. The owner, 2026-12-21: a filter shifts the PRINTING of all of
      // them, as the Battlecards page's "Card size" filter does: Plain, Foil, Holo or Polychrome, drawn with the game's shaders)
      printingFilter(), gallery,
      h('div', { class: 'rp-wiki-scroll' }, table(['#', 'Pet', 'By', 'Innate swatches', 'Blend', 'Powers'], pets, 'rp-wiki-pets'))),
    finishesSection(R, A, C, E, section, table, b),
    section('path', 'The Painter\'s Path', S.PATH.length + ' matches against named painters, each a little harder. A first win pays the stage\'s stars; a win after that pays ' + S.PATH_REPEAT + '.',
      h('div', { class: 'rp-wiki-scroll' }, table(['', 'Stage', 'What to expect', 'Rivals', 'Rules', 'Stars'], stages, 'rp-wiki-path'))),
    section('stars', 'Stars', 'Stars won here go in your star wallet, shared with the site\'s other games.',
      list(
        [b('Quick Match win: '), Object.entries(S.QUICK_WIN).map(([l, n]) => n + ' for each ' + l + ' Rival').join(', ') + ', up to ' + S.QUICK_CAP + '. In Tag-Team only the Rivals count, not your partner.'],
        [b('Painter\'s Path: '), 'the stage\'s stars the first time, ' + S.PATH_REPEAT + ' after.'],
        [b('Online: '), 'a win against friends pays stars too. Friends can watch any match live, bet stars on it, and every finished match is kept as a replay.'])),
    section('choices', 'Where the rulebook is silent', 'The choices this game makes (rules.js says them in its header).',
      list(
        'The game\'s maker settled the blends on 2026-12-08 (see Swatches and blends). A match recorded before then replays on the rules it was played on: until 2026-12-08 two secondaries could go to either one\'s spot.',
        'When a color lands: the blend changes, then powers, then wipe-outs, then moves (the game\'s maker). Every throw takes 4 seconds on the table, the time there is to answer it with a Newspaper; a Newspaper answers a throw (one a Pet makes itself, or one a power makes), never a painter painting a Pet. Online the referee holds the table for those 4 seconds too.',
        'A Pet is checked for a wipe-out when its swatches change.',
        'A Pet sent back to a full Palette covers the spot with the fewest Pets (leftmost on a tie).',
        'The deck: 4 of each rainbow color, 2 white, 2 black and 2 Newspapers.',
        'An empty deck draws nothing (unless Deck-Out is on).',
        'Once every deck is empty, the match ends after ' + R.LATE_ROUNDS + ' more rounds (or ' + R.STALL_ROUNDS + ' rounds in a row of nobody doing anything): the most Pets on the Canvas wins, then the most Pets left.')),
    section('controls', 'Controls', null,
      h('p', null, 'Tap or click. Keyboard: arrows move, Z picks, X steps back, C passes, V reads a Pet, Enter is the menu. A controller works the same way (the right face button picks).')));
}
// ---------------------------------------------------------------- Poketactica (#/poketactica)
// What every held item, ability and move does in each way Poketactica fights. Nothing here is written by hand: the
// cells are the sweeps' tables (poketactica/data/*_sweep.json, measured by tools/poketactica/sweep_*.mjs and held by
// their tests), and the items are the game's own (poketactica/js/goods.js).
let ptPromise = null;
function loadPoketactica() {
  if (!ptPromise) {
    const J = f => fetch('../poketactica/data/' + f + '.json' + CB).then(r => { if (!r.ok) throw new Error(f + ': ' + r.status); return r.json(); });
    ptPromise = Promise.all([import('../poketactica/js/goods.js' + CB), J('move_sweep'), J('ability_sweep'), J('ability_sweep_checked'), J('item_sweep'), J('move_sweep_checked')])
      .then(([goods, moves, abilities, checked, items, movesChecked]) => ({ goods, moves, abilities, checked, items, movesChecked }));
    ptPromise.catch(() => { ptPromise = null; });
  }
  return ptPromise;
}
const PT_SCENE = { stats: 'its numbers', enter: 'on landing', attack: 'when it attacks', defend: 'when it is struck', upkeep: 'at the end of its turn', aura: 'on those near it', ko: 'on a knockout', wait: 'as turns go by', fire: 'when it fires', pp: 'on a move\'s last PP' };
const PT_DID = { damage: 'damage', stat: 'stat change', moved: 'moves a unit', mark: 'lasting effect', status: 'status', heal: 'heals', weather: 'weather', type: 'type change', ability: 'ability change', 'self-hurt': 'costs HP', 'ally-hurt': 'hurts allies', hazard: 'lays a trap tile' };
const PT_TD = { damage: 'Damage', buff: 'Strengthens towers', foe: 'Weakens enemies', weather: 'Weather', paint: 'Paints the ground', sp: 'Restores SP', field: 'Field effect', trap: 'Hazard on the road' };
async function poketacticaView() {
  content.replaceChildren(h('h1', null, 'Poketactica'), h('p', { class: 'muted' }, 'Loading…'));
  let P;
  try { P = await loadPoketactica(); } catch (e) { return content.replaceChildren(h('h1', null, 'Poketactica'), h('p', null, 'Could not load the game\'s tables: ' + e.message)); }
  const b = t => h('b', null, t);
  const section = (id, title, sub, ...kids) => h('section', { class: 'lp-tier', id: 'pt-' + id }, h('div', { class: 'lp-tier-head' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null), ...kids);
  const no = () => h('span', { class: 'pt-wiki-no' }, 'Nothing');
  const words = (list, map) => { const w = [...new Set(list.map(x => map[x] || map[String(x).split(':')[0]] || 'other'))]; return w.length ? w.join(', ') : null; };
  // a table with a search box and a "show" choice; rows: { name, state, cells }
  const listing = (id, head, rows, states) => {
    const trs = rows.map(r => h('tr', { 'data-id': r.id, 'data-state': r.state }, ...r.cells.map(c => h('td', null, c))));
    const count = h('span', { class: 'muted' }, '');
    const q = h('input', { type: 'search', placeholder: 'Search by name…', 'aria-label': 'Search ' + id });
    const sel = h('select', { 'aria-label': 'Show' }, ...states.map(([v, label]) => h('option', { value: v }, label)));
    const apply = () => {
      const needle = q.value.trim().toLowerCase(), st = sel.value;
      let n = 0;
      rows.forEach((r, i) => { const show = (!needle || r.name.toLowerCase().includes(needle)) && (st === 'all' || r.state === st || (st === 'gap' && r.state !== 'works')); trs[i].hidden = !show; if (show) n++; });
      count.textContent = n + ' of ' + rows.length;
    };
    q.addEventListener('input', apply); sel.addEventListener('change', apply); apply();
    return [h('div', { class: 'pt-wiki-bar' }, q, sel, count),
      h('div', { class: 'table-scroll' }, h('table', { class: 'pt-wiki-table' }, h('thead', null, h('tr', null, ...head.map(c => h('th', null, c)))), h('tbody', null, ...trs)))];
  };

  // ---- held items
  const itemIds = Object.keys(P.goods.HELD);
  const itemRows = itemIds.map(id => {
    const it = P.goods.HELD[id], r = P.items[id] || { turn: [], maze: [], td: [] };
    const cell = list => (list.length ? 'Works' : no());
    return { id, name: it.name, state: r.turn.length && r.maze.length && r.td.length ? 'works' : 'gap', cells: [b(it.name), it.text, cell(r.turn), cell(r.maze), r.td.length ? 'Works' : no()] };
  });
  const tdIdle = itemRows.filter(r => !(P.items[r.id] || { td: [] }).td.length).length;
  // ---- abilities
  const abIds = Object.keys(P.abilities).sort((x, y) => ((DB.abilities[x] || {}).name || x).localeCompare((DB.abilities[y] || {}).name || y));
  const abRows = abIds.map(id => {
    const a = DB.abilities[id] || { name: id, description: '' }, scenes = P.abilities[id].filter(sc => sc !== 'pp'), checked = P.checked.includes(id);
    const state = scenes.length || checked ? 'works' : 'nothing';
    return { id, name: a.name, state, cells: [DB.abilities[id] ? h('a', { href: '#/abilities/' + id }, a.name) : a.name, a.description || '', scenes.length ? 'Works: ' + words(scenes, PT_SCENE) : checked ? 'Works (in a situation the measurement cannot stage; it has its own test)' : no()] };
  });
  const abDead = abRows.filter(r => r.state === 'nothing').length;
  // ---- moves
  const mvIds = Object.keys(P.moves).sort((x, y) => ((DB.moves[x] || {}).name || x).localeCompare((DB.moves[y] || {}).name || y));
  const mvRows = mvIds.map(id => {
    const m = DB.moves[id] || { name: id }, r = P.moves[id], turn = (r.turn && r.turn.did) || [], maze = (r.maze && r.maze.did) || [], td = r.td && r.td !== 'none' ? r.td : null;
    const own = P.movesChecked.includes(id);   // (it works in a situation the measurement cannot stage)
    const state = (turn.length || own) && (maze.length || own) && td ? 'works' : !turn.length && !maze.length && !td && !own ? 'nothing' : 'partial';
    const cell = list => words(list, PT_DID) || (own ? 'Works (its own test)' : no());
    return { id, name: m.name, state, cells: [DB.moves[id] ? h('a', { href: '#/moves/' + id }, m.name) : m.name, [m.type, m.category].filter(Boolean).join(' · '), cell(turn), cell(maze), td ? (PT_TD[td] || td) : no()] };
  });
  const mvCount = st => mvRows.filter(r => r.state === st).length;

  content.replaceChildren(
    h('h1', null, 'Poketactica'),
    h('p', null, 'Poketactica fights three ways, and not everything from the Pokémon games has a rule in each. This page says what every held item, ability and move does in each of them. It is measured, not written: a tool plays each one next to the same unit without it, with the same dice, and a test holds the result. ',
      h('a', { href: '../poketactica/' }, 'Play it →')),
    h('p', { class: 'muted' }, 'On this page: ', h('a', { href: '#pt-modes', onclick: ppJump }, 'the three ways it fights'), ' · ', h('a', { href: '#pt-items', onclick: ppJump }, 'held items'), ' · ', h('a', { href: '#pt-abilities', onclick: ppJump }, 'abilities'), ' · ', h('a', { href: '#pt-moves', onclick: ppJump }, 'moves')),
    section('modes', 'The three ways it fights', null,
      h('ul', null,
        h('li', null, b('Turn-based battles: '), 'Story, Dungeon, Training and Versus. Your side moves, then theirs, on a grid with height and facing.'),
        h('li', null, b('Mystery Maze: '), 'one step or one move at a time through a dungeon\'s floors. What a battle does at the end of each phase happens every 10th turn here.'),
        h('li', null, b('Tower Defense: '), 'your figurines stand as towers and fire on their own; the enemies only walk. A tower takes no damage and keeps no status.'),
        h('li', null, b('Tower Defense, Maze Builder: '), 'the same rules with no road. Block cards wall the enemies\' shortest way; figurines stand on the blocks; gold takes the place of slots and energy. Moves and held items work exactly as in Tower Defense. A run is played as a hero (Brock, Misty, Lt. Surge, Erika, Lance), each with a deck of block cards and passives of their own. Each board stands in scenery of its own (woods, crags, a lake), and the HUD sits in the corners of the screen.'),
        h('li', null, b('Item levels, plush gemstones and the Item World: '), 'every held item has a level (1 to 100) that grows its own bonus up to threefold, and slots (4, 8 at level 100) for plush gemstones, each +0.5% of one stat a level. You raise an item by diving into it in the Item World, as battles or as a Mystery Maze, ten floors to each exit; gemstones level only by being combined with a Stitching Kit.'))),
    section('items', 'Held items (' + itemRows.length + ')', 'All ' + itemRows.length + ' work in turn-based battles and in Mystery Maze. ' + tdIdle + ' do nothing in Tower Defense, where there is nothing for them to guard against or heal. In the maze, an item that works "once a battle" works once on each floor.',
      ...listing('held items', ['Item', 'What it does', 'Battles', 'Mystery Maze', 'Tower Defense'], itemRows, [['all', 'Show all'], ['gap', 'Does nothing somewhere']])),
    section('abilities', 'Abilities (' + abRows.length + ')', (abRows.length - abDead) + ' do something. ' + abDead + ' do nothing yet: most need something the grid does not have (a turn order within a phase, switching out, form changes). Speed is accuracy and evasion on the grid, so a Speed ability changes those.',
      ...listing('abilities', ['Ability', 'In the Pokémon games', 'In Poketactica'], abRows, [['all', 'Show all'], ['works', 'Works'], ['nothing', 'Does nothing yet']])),
    section('moves', 'Moves (' + mvRows.length + ')', mvCount('works') + ' do something in all three. ' + mvCount('partial') + ' do something in some. ' + mvCount('nothing') + ' do nothing anywhere yet. Tower Defense has no rule for most status moves: a tower that only knows those does not fire.',
      ...listing('moves', ['Move', 'Type', 'Battles', 'Mystery Maze', 'Tower Defense'], mvRows, [['all', 'Show all'], ['works', 'Works everywhere'], ['partial', 'Works in some'], ['nothing', 'Does nothing anywhere'], ['gap', 'Does nothing somewhere']])));
}

// ---------------------------------------------------------------- Pocket Enhanced (#/pocket-enhanced)
// How the game works, the type chart, the boosters and their odds. Every number and table is read from the game's own
// modules (pocketenhanced/js/engine/engine.js LIMITS, engine/types.js, collection.js, data/cards.js), so the page
// cannot drift from the game.
let pocketPromise = null;
function loadPocket() {
  if (!pocketPromise) pocketPromise = Promise.all([import('../pocketenhanced/js/engine/engine.js' + CB), import('../pocketenhanced/js/engine/types.js' + CB), import('../pocketenhanced/js/collection.js' + CB), import('../pocketenhanced/js/data/cards.js' + CB)]);
  return pocketPromise;
}
async function pocketEnhancedView() {
  content.replaceChildren(h('h1', null, 'Pocket Enhanced'), h('p', { class: 'muted' }, 'Loading…'));
  let E, T, C, D;
  try { [E, T, C, D] = await loadPocket(); } catch (e) { return content.replaceChildren(h('h1', null, 'Pocket Enhanced'), h('p', null, 'Could not load the game\'s rules: ' + e.message)); }
  const table = (head, rows, cls) => h('table', cls ? { class: cls } : null,
    h('thead', null, h('tr', null, ...head.map(c => h('th', null, c)))),
    h('tbody', null, ...rows.map(r => h('tr', r.attrs || null, ...(r.cells || r).map(c => h('td', null, c))))));
  const section = (id, title, sub, ...kids) => h('section', { class: 'lp-tier', id: 'pk-' + id },
    h('div', { class: 'lp-tier-head' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null), ...kids);
  const list = (...items) => h('ul', null, ...items.map(i => h('li', null, ...(Array.isArray(i) ? i : [i]))));
  const b = t => h('b', null, t);
  const L = E.LIMITS, pokemon = D.CARDS.filter(c => c.kind === 'pokemon').length, prints = D.CARDS.reduce((n, c) => n + c.printings.length, 0);
  const signed = n => (n > 0 ? '+' + n : String(n));
  // the chart: for each attacking Combat Type, what it is strong and weak into (the game's own matchup())
  const chart = T.COMBAT_TYPES.map(a => ({ attrs: { 'data-type': a }, cells: [b(a),
    T.COMBAT_TYPES.filter(d => T.matchup(a, d) > 0).join(', ') || '—',
    T.COMBAT_TYPES.filter(d => T.matchup(a, d) < 0).join(', ') || '—',
    (T.MAINLINE_IMMUNE[a] || []).join(', ') || '—'] }));
  const pct = n => (Math.round(n * 1000) / 1000) + '%';
  const rar = Object.keys(C.SLOT_ODDS[5]);
  const odds = rar.map(r => [C.RARITY[r] || r, pct(C.SLOT_ODDS[4][r]), pct(C.SLOT_ODDS[5][r])]);
  const boosters = C.BOOSTERS.map(x => ({ attrs: { 'data-booster': x.id }, cells: [b(x.name), x.set, x.type] }));
  const exch = Object.entries(C.EXCHANGE).map(([r, n]) => [C.RARITY[r] || r, String(n)]);
  content.replaceChildren(
    h('h1', null, 'Pocket Enhanced'), pkNav(''),
    h('p', null, 'Pokémon TCG Pocket\'s cards for ' + L.players[0] + ' to ' + L.players[1] + ' players, everyone against everyone, with ' + L.actives + ' Active Pokémon each and the video games\' type chart. ',
      D.CARDS.length.toLocaleString() + ' cards (' + pokemon.toLocaleString() + ' Pokémon) in ' + prints.toLocaleString() + ' printings. ', h('a', { href: '../pocketenhanced/' }, 'Play it →')),
    section('match', 'A match', null,
      list(
        [b('Decks: '), L.deck + ' cards, at most ' + L.copies + ' of a name, at least one Basic Pokémon, ' + L.energyTypes[0] + ' to ' + L.energyTypes[1] + ' Energy types.'],
        [b('The table: '), L.actives + ' Active slots and ' + L.bench + ' Bench slots each. You start with ' + L.hand + ' cards (a Basic Pokémon among them) and can hold ' + L.maxHand + '.'],
        [b('A turn: '), 'draw, attach one Energy (shared by both Active Pokémon), play one Supporter, evolve, retreat once, then choose an attack for each Active Pokémon and press Execute: they resolve A then B.'],
        [b('Winning: '), '3 points. Knocking out a Pokémon ex is 2 points, any other Pokémon 1. A player with no Pokémon in play is out.'],
        [b('Singles: '), 'a match can also be played Pocket\'s own way, with 1 Active and 3 Bench.'],
        [b('First turn: '), 'the player who goes first cannot attach Energy or attack on their first turn.'])),
    section('types', 'Types', 'A card has a Card Type (its Energy colour) and its Pokémon\'s Combat Types from the video games. Attacks use the Combat Type chart.',
      list(
        [b('Super effective: '), signed(T.SUPER_EFFECTIVE) + ' damage. ', b('Resisted: '), signed(T.NOT_VERY_EFFECTIVE) + ' damage. Flat amounts, not multipliers.'],
        ['A defender with two types adds its two results (so ' + signed(T.SUPER_EFFECTIVE * 2) + ', 0 or ' + signed(T.NOT_VERY_EFFECTIVE * 2) + ' are possible).'],
        ['An immunity in the video games is neutral here (0), never a block. The printed Weakness on a card is not used.'],
        ['An attack that would do 0 stays 0: effectiveness changes damage, it does not create it.']),
      h('div', { class: 'table-scroll' }, table(['Attacking type', 'Super effective into', 'Resisted by', 'Neutral here (immune in the video games)'], chart, 'pk-wiki-chart'))),
    section('packs', 'Packs and the collection', null,
      list(
        ['A standard pack is ' + C.PACK_SIZE + ' cards. The first three are always ' + (C.RARITY['1D'] || '1D') + '; the 4th and 5th roll on the table below. A few special packs have their own tables.'],
        ['One pack in ' + Math.round(1 / C.RARE_PACK_CHANCE).toLocaleString() + ' is a rare pack: all five cards are star rarity or better.'],
        ['Each pack opened gives ' + C.POINTS_PER_PACK + ' pack points; points buy a chosen card (the exchange, below).'],
        ['Wonder Pick: ' + C.WONDER_PACKS + ' packs are on show each day; pick one and get one of its cards, chosen face down.']),
      h('div', { class: 'table-scroll' }, table(['Rarity', '4th card', '5th card'], odds, 'pk-wiki-odds')),
      h('h3', null, 'The exchange'),
      h('div', { class: 'table-scroll' }, table(['Rarity', 'Pack points'], exch, 'pk-wiki-exchange')),
      h('h3', null, 'Boosters (' + C.BOOSTERS.length + ')'),
      h('div', { class: 'table-scroll' }, table(['Booster', 'Set', 'Type'], boosters, 'pk-wiki-boosters'))),
    section('more', 'Ways to play', null,
      list(
        [b('Solo battles: '), 'Pocket\'s own solo battles against the computer, each with tasks.'],
        [b('Online: '), '2 to 4 players with a room code or an invitation to a friend; spectating, replays and quick messages.'],
        [b('Trade: '), 'cards and packs trade with other players, and against Battlecards cards and the overworld\'s Pokémon and items.'],
        [b('From the overworld: '), 'the card table in the Vermilion Pokémon Fan Club opens the game.'])));
}
// ---------------------------------------------------------------- Pocket Enhanced: the rest of its section
// #/pocket-enhanced/cards (every card, and #/pocket-enhanced/cards/<id> for one), /printings (how a printing is drawn),
// /economy (stars, what a new player starts with, cards found by catching), /decks (the ready-made and Pocket's own
// decks). Like the overview, everything is read from the game's own modules.
let pocketMorePromise = null;
function loadPocketMore() {
  if (!pocketMorePromise) pocketMorePromise = Promise.all([loadPocket(), import('../pocketenhanced/js/data/packs.js' + CB), import('../pocketenhanced/js/data/looks.js' + CB), import('../pocketenhanced/js/decks.js' + CB), import('../pocketenhanced/js/data/theme_decks.js' + CB), import('../site/stars.js' + CB), import('../pocketenhanced/js/solo.js' + CB)])
    .then(([[E, T, C, D], PK, LK, DK, TD, ST, SO]) => ({ E, T, C, D, PK, LK, DK, TD, ST, SO }));
  return pocketMorePromise;
}
const PK_PAGES = [['', 'How it works'], ['cards', 'Cards'], ['printings', 'Printings'], ['economy', 'Economy'], ['decks', 'Decks']];
const pkNav = cur => h('p', { class: 'pk-wiki-nav' }, PK_PAGES.map(([k, t], i) => [i ? ' · ' : '', k === cur ? h('b', null, t) : h('a', { href: '#/pocket-enhanced' + (k ? '/' + k : '') }, t)]));
const pkTable = (head, rows, cls) => h('div', { class: 'table-scroll' }, h('table', cls ? { class: cls } : null,
  h('thead', null, h('tr', null, ...head.map(c => h('th', null, c)))), h('tbody', null, ...rows.map(r => h('tr', r.attrs || null, ...(r.cells || r).map(c => h('td', null, c)))))));
const pkSection = (title, sub, ...kids) => h('section', { class: 'lp-tier' }, h('div', { class: 'lp-tier-head' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null), ...kids);
const pkList = (...items) => h('ul', null, ...items.map(i => h('li', null, ...(Array.isArray(i) ? i : [i]))));
const PK_KIND = { art: 'Illustration', full: 'Full art', rainbow: 'Rainbow', immersive: 'Immersive', gold: 'Gold', shiny: 'Shiny', shinyfull: 'Shiny full art', anomaly: 'Anomaly', foil: 'Reverse holo' };
const pkKindOf = (P, id) => P.LK.LOOKS[id] || (/F$/.test((P.C.printInfo(id) || {}).rarity || '') ? 'foil' : null);
const pkStage = c => (c.kind !== 'pokemon' ? (c.fossil ? 'Item (Fossil)' : c.kind === 'tool' ? 'Pokémon Tool' : c.kind[0].toUpperCase() + c.kind.slice(1)) : c.stage === 0 ? 'Basic' : 'Stage ' + c.stage);
const pkTypes = c => (c.kind === 'pokemon' || c.fossil ? [c.cardType, c.cardType2].filter(Boolean).join(' / ') : '');
const pkText = s => String(s || '').replace(/\{([A-Z])\}/g, (m, l) => ({ G: 'Grass', R: 'Fire', W: 'Water', L: 'Lightning', P: 'Psychic', F: 'Fighting', D: 'Darkness', M: 'Metal', C: 'Colorless', N: 'Dragon' }[l] || m)).replace(/\{ex\}/g, 'ex');
// ---- the cards as a binder: pages of nine pockets, each holding a card drawn exactly as the game draws it
// (pocketenhanced/js/cardface.js and css/pocket.css). A wide screen shows the binder open at two pages, a phone one
// page at a time. Pages turn with the buttons, the arrow keys, or a swipe. A card opens its own page.
let pkCardQ = '', pkCardType = '', pkPage = 0, pkBinderKeys = null;
let pocketFacePromise = null;
function loadPocketFaces() {
  if (!pocketFacePromise) {
    if (!document.querySelector('link[data-pocket-css]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '../pocketenhanced/css/pocket.css' + CB; l.setAttribute('data-pocket-css', '1'); document.head.appendChild(l); }
    pocketFacePromise = Promise.all([import('../pocketenhanced/js/cardface.js' + CB), import('../pocketenhanced/js/scene8.js' + CB)]).then(([CF, S8]) => ({ CF, S8 }));
  }
  return pocketFacePromise;
}
/** A card as the game draws it, in a sleeve. `print`: a printing of it (drawn as its kind). */
function pkSleeve(F, c, print, link) {
  const look = F.CF.lookOf(print), face = h('div', { class: 'pe-card pf small' + (c.ex ? ' ex' : '') + (look ? ' look-' + look : ''), style: '--c:var(--t-' + (c.kind === 'pokemon' ? c.cardType : 'Colorless') + ')', html: F.CF.face(c, null, print) });
  return h(link ? 'a' : 'div', { class: 'pkb-slot', ...(link ? { href: link, 'aria-label': c.name, 'data-card': c.id } : { 'data-print': print || c.id }) }, face);
}
async function pocketCardsView() {
  content.replaceChildren(h('h1', null, 'Pocket Enhanced: cards'), h('p', { class: 'muted' }, 'Loading…'));
  let P, F; try { [P, F] = await Promise.all([loadPocketMore(), loadPocketFaces()]); } catch (e) { return content.replaceChildren(h('h1', null, 'Pocket Enhanced: cards'), h('p', null, 'Could not load the game\'s cards: ' + e.message)); }
  const binder = h('div', { class: 'pe pkb' }), count = h('span', { class: 'muted' }), where = h('span', { class: 'pkb-where' });
  const prev = h('button', { type: 'button', class: 'pkb-turn bal-btn bal-blue', 'data-turn': 'prev', 'aria-label': 'The page before' }, '◀'), next = h('button', { type: 'button', class: 'pkb-turn bal-btn bal-blue', 'data-turn': 'next', 'aria-label': 'The next page' }, '▶');
  const wide = () => content.clientWidth >= 860, per = () => (wide() ? 18 : 9);
  let list = [], spread = null;
  const find = () => {
    const q = pkCardQ.trim().toLowerCase();
    list = P.D.CARDS.filter(c => (!pkCardType || (pkCardType === 'Trainer' ? c.kind !== 'pokemon' : c.cardType === pkCardType || c.cardType2 === pkCardType)) && (!q || c.name.toLowerCase().includes(q) || c.id.toLowerCase() === q || (c.attacks || []).some(a => a.name.toLowerCase().includes(q)) || (c.ability && c.ability.name.toLowerCase().includes(q))));
  };
  const pages = () => Math.max(1, Math.ceil(list.length / per()));
  const pageEl = cards => h('div', { class: 'pkb-page' }, Array.from({ length: 9 }, (_, n) => (cards[n] ? pkSleeve(F, cards[n], null, '#/pocket-enhanced/cards/' + cards[n].id) : h('div', { class: 'pkb-slot empty' }))));
  const draw = dir => {
    pkPage = Math.max(0, Math.min(pages() - 1, pkPage));
    const from = pkPage * per(), shown = list.slice(from, from + per());
    const made = h('div', { class: 'pkb-spread' + (wide() ? ' two' : '') + (dir ? ' turn-' + dir : '') }, pageEl(shown.slice(0, 9)), wide() ? [h('div', { class: 'pkb-rings', 'aria-hidden': 'true' }, [0, 1, 2].map(() => h('i'))), pageEl(shown.slice(9, 18))] : null);
    if (spread) spread.replaceWith(made); else binder.appendChild(made);
    spread = made;
    count.textContent = list.length.toLocaleString() + ' card' + (list.length === 1 ? '' : 's');
    where.textContent = list.length ? 'Page ' + (pkPage + 1) + ' of ' + pages() : 'No card matches';
    prev.disabled = pkPage <= 0; next.disabled = pkPage >= pages() - 1;
    F.CF.fitCards(binder); F.S8.paintScenes(binder);
    if (document.fonts && document.fonts.load) document.fonts.load('700 16px Cabin').then(() => { if (!made.isConnected) return; for (const f of made.querySelectorAll('.f.pk[data-fit]')) { delete f.dataset.fit; delete f.dataset.tight; const n = f.querySelector('.hd .n'); if (n) { n.style.fontStretch = ''; n.style.transform = ''; } } F.CF.fitCards(binder); }).catch(() => { /* the fallback font stays */ });
  };
  const turn = d => { const to = pkPage + d; if (to < 0 || to >= pages()) return; pkPage = to; draw(d > 0 ? 'next' : 'prev'); };
  prev.addEventListener('click', () => turn(-1)); next.addEventListener('click', () => turn(1));
  // a swipe along the binder turns the page (a mostly sideways one: the page still scrolls up and down)
  let sx = null, sy = 0;
  binder.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
  binder.addEventListener('touchend', e => { if (sx == null) return; const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = Date.now(); turn(dx < 0 ? 1 : -1); } }, { passive: true });
  // (the finger that turned the page must not also press the card it came up on)
  let swiped = 0; binder.addEventListener('click', e => { if (Date.now() - swiped < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
  if (pkBinderKeys) removeEventListener('keydown', pkBinderKeys);
  pkBinderKeys = e => { if (!binder.isConnected) { removeEventListener('keydown', pkBinderKeys); pkBinderKeys = null; return; } if (/^(INPUT|SELECT|TEXTAREA)$/.test((e.target && e.target.tagName) || '')) return; if (e.key === 'ArrowRight') { e.preventDefault(); turn(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-1); } };
  addEventListener('keydown', pkBinderKeys);
  const input = h('input', { type: 'search', placeholder: 'Name, attack, Ability or card id', value: pkCardQ, class: 'ms-filter', 'aria-label': 'Search the cards' });
  input.addEventListener('input', () => { pkCardQ = input.value; pkPage = 0; find(); draw(); });
  const sel = h('select', { 'aria-label': 'Card Type', class: 'pk-wiki-type' }, h('option', { value: '' }, 'Every type'), [...P.T.CARD_TYPES, 'Trainer'].map(t => h('option', t === pkCardType ? { value: t, selected: '' } : { value: t }, t)));
  sel.addEventListener('change', () => { pkCardType = sel.value; pkPage = 0; find(); draw(); });
  content.replaceChildren(h('h1', null, 'Pocket Enhanced: cards'), pkNav('cards'),
    h('p', null, 'All ' + P.D.CARDS.length.toLocaleString() + ' cards of the game, in ' + P.PK.PRINTS.length.toLocaleString() + ' printings, in a binder. Turn the pages with the arrows (or the arrow keys, or a swipe); press a card for its attacks and every printing of it.'),
    h('p', { class: 'pkb-find' }, input, ' ', sel, ' ', count),
    binder, h('p', { class: 'pkb-pager' }, prev, where, next));
  find(); draw();
  let lastWide = wide();
  const onSize = () => { if (!binder.isConnected) { removeEventListener('resize', onSize); return; } if (wide() !== lastWide) { const first = pkPage * (lastWide ? 18 : 9); lastWide = wide(); pkPage = Math.floor(first / per()); draw(); } };
  addEventListener('resize', onSize);
}
async function pocketCardView(id) {
  let P, F; try { [P, F] = await Promise.all([loadPocketMore(), loadPocketFaces()]); } catch (e) { return content.replaceChildren(h('h1', null, 'Pocket Enhanced'), h('p', null, 'Could not load the game\'s cards: ' + e.message)); }
  const c = P.D.card(id); if (!c || c.id !== id) return notFound();
  const shelf = h('div', { class: 'pe pkb pkb-shelf' }, c.printings.map(pid => { const k = pkKindOf(P, pid), p = P.C.printInfo(pid); return h('figure', null, pkSleeve(F, c, pid === c.id ? null : pid, null), h('figcaption', null, (p ? (P.C.RARITY[p.rarity] || '') + ' ' : '') + (k ? PK_KIND[k] : 'Standard'), h('br'), h('span', { class: 'muted' }, pid))); }));
  const b = t => h('b', null, t), boosters = Object.fromEntries(P.C.BOOSTERS.map(x => [x.id, x.name + ' (' + x.set + ')']));
  const facts = [];
  if (c.kind === 'pokemon' || c.fossil) {
    facts.push([b('Stage: '), pkStage(c) + (c.evolvesFrom ? ', evolves from ' + c.evolvesFrom : '')], [b('HP: '), String(c.hp)],
      [b('Card Type' + (c.cardType2 ? 's: ' : ': ')), pkTypes(c) + (c.cardType2 ? ' (it counts as both)' : ''), h('span', { class: 'muted' }, ' — Energy and card effects')],
      [b('Combat Type' + ((c.combatTypes || []).length > 1 ? 's: ' : ': ')), (c.combatTypes || []).join(', '), h('span', { class: 'muted' }, ' — what attacks are strong or weak against')],
      [b('Retreat Cost: '), String(c.retreat || 0)]);
    if (c.ex) facts.push([b('Pokémon ex: '), 'worth ' + (c.points || 2) + ' points when Knocked Out']);
    if (c.weakness) facts.push([b('Printed Weakness: '), c.weakness, h('span', { class: 'muted' }, ' (not used in this game)')]);
  } else facts.push([b('Kind: '), pkStage(c)]);
  facts.push([b('Rarity: '), c.rarity || 'none (a promo)'], [b('Card id: '), c.id]);
  const moves = [];
  if (c.ability) moves.push({ attrs: { 'data-ability': '1' }, cells: [b('Ability: ' + c.ability.name), '', '', '', pkText(c.ability.adapted || c.ability.text)] });
  for (const a of c.attacks || []) moves.push({ attrs: { 'data-attack': a.name }, cells: [b(a.name), a.cost.join(', '), (a.damage || '') + (a.damageMode === 'x' ? '×' : a.damageMode || ''), a.combatType, pkText(a.adapted || a.text)] });
  const prints = c.printings.map(pid => { const p = P.C.printInfo(pid), k = pkKindOf(P, pid); return { attrs: { 'data-print': pid }, cells: [pid, p ? (P.C.RARITY[p.rarity] || p.rarity) : '', k ? h('a', { href: '#/pocket-enhanced/printings' }, PK_KIND[k]) : 'Standard', p && p.boosters ? [...p.boosters].map(x => boosters[x] || x).join(', ') : 'in no pack'] }; });
  content.replaceChildren(h('h1', null, c.name), pkNav('card'), h('p', null, h('a', { href: '#/pocket-enhanced/cards' }, '← Every card')),
    pkSection('Every printing of it (' + c.printings.length + ')', 'Each drawn as the game draws it. They all play as the same card.', shelf),
    pkSection('The card', null, pkList(...facts)),
    moves.length ? pkSection(c.kind === 'pokemon' ? 'Ability and attacks' : 'Attacks', 'As they play here. The Combat Type of an attack decides what it is strong and weak against.', pkTable(['Name', 'Cost', 'Damage', 'Combat Type', 'What it does'], moves, 'pk-wiki-moves')) : null,
    c.kind !== 'pokemon' ? pkSection('What it does', null, h('p', { class: 'pk-wiki-text' }, pkText(c.adapted || c.text)), c.note ? h('p', { class: 'muted' }, 'Why this differs from the printed card: ' + c.note) : null) : null,
    pkSection('Where each printing is found', null, pkTable(['Printing', 'Rarity', 'Drawn as', 'Found in'], prints, 'pk-wiki-prints')));
  F.CF.fitCards(shelf); F.S8.paintScenes(shelf);
}
async function pocketPrintingsView() {
  content.replaceChildren(h('h1', null, 'Pocket Enhanced: printings'), h('p', { class: 'muted' }, 'Loading…'));
  let P; try { P = await loadPocketMore(); } catch (e) { return content.replaceChildren(h('h1', null, 'Pocket Enhanced: printings'), h('p', null, 'Could not load: ' + e.message)); }
  const n = {}; for (const [id] of P.PK.PRINTS) { const k = pkKindOf(P, id) || 'standard'; n[k] = (n[k] || 0) + 1; }
  const WHAT = {
    standard: ['◆ to ◆◆◆◆, and promos', 'Pocket\'s frame: silver border, stage pill, the art in a bevel, the strip with number, species, height and weight, attacks, the type and retreat pills, the ex rule box. Three diamonds and up shimmer in the background of their art.'],
    foil: ['◇ (a Deluxe Pack\'s third card, about half the time)', 'A reverse holo: bands of light across the card\'s body, the art unlit. The pointer moves the bands.'],
    art: ['★', 'An illustration: an 8-bit scene fills the card (a setting for each Card Type, three times of day, the Pokémon in front).'],
    full: ['★★', 'Full art: the Pokémon large over its type\'s colour, patterned, with a textured silver edge.'],
    rainbow: ['★★', 'The same in a rainbow, the Pokémon washed in it, with a rainbow border.'],
    immersive: ['★★★', 'An 8-bit scene whose background and Pokémon are separate layers that move against each other with the pointer; the Pokémon stands past the frame.'],
    gold: ['♛', 'Gold: border, field, Pokémon and symbols.'],
    shiny: ['✦', 'The standard frame with the Pokémon in other colours (a turn of the hue, as the overworld draws a shiny) and sparkles.'],
    shinyfull: ['✦✦', 'A shiny, as a full-art card.'],
    anomaly: ['★ (Special Pack: First Partners)', 'The three Mews: full art, one each in saturated red, green and blue.'],
  };
  const rows = Object.keys(WHAT).map(k => ({ attrs: { 'data-kind': k }, cells: [h('b', null, k === 'standard' ? 'Standard' : PK_KIND[k]), WHAT[k][0], (n[k] || 0).toLocaleString(), WHAT[k][1]] }));
  content.replaceChildren(h('h1', null, 'Pocket Enhanced: printings'), pkNav('printings'),
    h('p', null, 'A card can have several printings. They all play as the same card; what differs is how they are drawn. There are ' + P.PK.PRINTS.length.toLocaleString() + ' printings of ' + P.D.CARDS.length.toLocaleString() + ' cards.'),
    pkSection('How each kind is drawn', null, pkTable(['Kind', 'Rarity', 'Printings', 'How it looks'], rows, 'pk-wiki-kinds')),
    pkSection('Reading a special printing', null, pkList(
      'The full-art kinds carry name, HP, attacks with damage and type, the Pokémon\'s types, Retreat Cost, rarity and number, and leave the rules text out.',
      'The whole card, in the standard frame, is in the panel that opens when the mouse rests on a card, and in the inspect view (press the card).',
      'The holographic surface is drawn by the site\'s own card shaders on a card being looked at; it follows the pointer.',
      'A Pokémon printed with two types (two of Dual Fusion\'s) is split on a slant between its two colours and carries both symbols.',
      'A card in a list is shown as the best printing of it you own. In a match, cards are drawn in the standard frame.')));
}
async function pocketEconomyView() {
  content.replaceChildren(h('h1', null, 'Pocket Enhanced: economy'), h('p', { class: 'muted' }, 'Loading…'));
  let P; try { P = await loadPocketMore(); } catch (e) { return content.replaceChildren(h('h1', null, 'Pocket Enhanced: economy'), h('p', null, 'Could not load: ' + e.message)); }
  const b = t => h('b', null, t), S = P.ST.STARS_PER_PACK, C = P.C, SO = P.SO, start = C.newCollection(), cards = Object.values(start.prints).reduce((a, x) => a + x, 0);
  const decks = C.START_DECKS.map(id => (P.DK.STARTERS.find(s => s.id === id) || { name: id }).name);
  const pays = [['Finishing a match', C.PACK_FOR_MATCH * S], ['Winning a match', C.PACK_FOR_WIN * S], ['A solo battle, the first time it is cleared', SO.PACK_FOR_CLEAR * S], ['All of a solo battle\'s tasks', SO.PACK_FOR_TASKS * S], ['A deck mission', SO.PACK_FOR_MISSION * S], ['A daily mission (' + SO.DAILY_PER_DAY + ' a day)', SO.PACK_FOR_DAILY * S]]
    .map(([what, n]) => ({ attrs: { 'data-pay': String(n) }, cells: [what, n + ' ★'] }));
  content.replaceChildren(h('h1', null, 'Pocket Enhanced: economy'), pkNav('economy'),
    pkSection('Stars', 'The game\'s currency is the Stars of Pair of Pears.', pkList(
      [b('Earning: '), 'a finished Pair of Pears run puts its Stars in your star wallet; so does everything in the table below.'],
      [b('Spending: '), 'a pack costs ' + S + ' ★, and so does a Wonder Pick. A pack is bought at the moment it is opened.'],
      [b('One wallet: '), 'a signed-in player has the same balance on every device; a guest\'s is kept on the device.']),
      pkTable(['What', 'Pays'], pays, 'pk-wiki-pays')),
    pkSection('A new player', null, pkList(
      [b('Four decks: '), 'the cards of the ' + decks.slice(0, -1).join(', ') + ' and ' + decks[decks.length - 1] + ' decks (' + cards + ' cards).'],
      [b('Packs: '), C.START_OF_EACH + ' of each of the ' + C.BOOSTERS.length + ' boosters (' + C.ownPacks(start) + ' packs). They open as their own booster only and cannot be traded.'],
      [b('No stars. '), 'Collections made before these rules are kept as they were.'])),
    pkSection('Decks you can play', null, pkList(
      'The four starter decks can always be played, by everyone.',
      'Any other ready-made deck, each of Pocket\'s own decks and a deck you built can be played once you own its cards (by name, any printing).',
      'Computer players use any deck.')),
    pkSection('Cards from the overworld', null, pkList(
      [b('Catching a Pokémon '), 'in the overworld has a 1 in 10 chance of also giving one of that Pokémon\'s cards: a random printing of any card of it. A Pokémon with no card gives nothing.'],
      'The game says what was found the next time it is opened.',
      [b('The way in: '), 'the card table in the Vermilion Pokémon Fan Club opens the game from the overworld.'])),
    pkSection('Pack points', null, pkList('Every pack opened is ' + C.POINTS_PER_PACK + ' pack points. Points buy a chosen card: the prices are on the ', h('a', { href: '#/pocket-enhanced' }, 'overview'), '.')));
}
async function pocketDecksView() {
  content.replaceChildren(h('h1', null, 'Pocket Enhanced: decks'), h('p', { class: 'muted' }, 'Loading…'));
  let P; try { P = await loadPocketMore(); } catch (e) { return content.replaceChildren(h('h1', null, 'Pocket Enhanced: decks'), h('p', null, 'Could not load: ' + e.message)); }
  const link = id => { const c = P.D.card(id); return c ? h('a', { href: '#/pocket-enhanced/cards/' + c.id }, c.name) : id; };
  const tally = ids => { const m = new Map(); for (const id of ids) m.set(id, (m.get(id) || 0) + 1); return [...m].map(([id, n], i) => [i ? ', ' : '', n > 1 ? n + '× ' : '', link(id)]); };
  const ready = P.DK.STARTERS.map(s => { const d = P.DK.starterDeck(s.id); return { attrs: { 'data-deck': s.id }, cells: [h('b', null, s.name), P.C.START_DECKS.includes(s.id) ? 'Always playable' : 'Once owned', d.energy.join(', '), tally(d.deck)] }; });
  const sets = [...new Set(P.TD.THEME_DECKS.map(t => t.set))];
  const theme = sets.map(set => { const l = P.TD.THEME_DECKS.filter(t => t.set === set); return { attrs: { 'data-set': set }, cells: [h('b', null, set), String(l.length), l.map(t => t.name).join(', ')] }; });
  content.replaceChildren(h('h1', null, 'Pocket Enhanced: decks'), pkNav('decks'),
    pkSection('Ready-made decks (' + P.DK.STARTERS.length + ')', 'A deck is ' + P.E.LIMITS.deck + ' cards with at most ' + P.E.LIMITS.copies + ' of a name. A new player owns the four that are always playable.', pkTable(['Deck', 'Playable', 'Energy', 'Cards'], ready, 'pk-wiki-ready')),
    pkSection('Pocket\'s own decks (' + P.TD.THEME_DECKS.length + ')', 'The decks Pocket itself offers, by set. Each can be played once you own its cards.', pkTable(['Set', 'Decks', 'Names'], theme, 'pk-wiki-theme')));
}
function pocketRoute(sub, id) {
  if (!sub) return pocketEnhancedView();
  if (sub === 'cards') return id ? pocketCardView(id) : pocketCardsView();
  if (sub === 'printings') return pocketPrintingsView();
  if (sub === 'economy') return pocketEconomyView();
  if (sub === 'decks') return pocketDecksView();
  notFound();
}
function ppJump(ev) { ev.preventDefault(); const t = document.getElementById(ev.currentTarget.getAttribute('href').slice(1)); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

function micasurvivorRoute(sub) {
  if (sub === 'pokemon') return micasurvivorPokemonView();
  if (sub === 'moves') return micasurvivorMovesView();
  if (sub === 'items') return micasurvivorItemsView();
  if (!sub) return micasurvivorView();
  notFound();
}

function notFound() { content.replaceChildren(h('h1', null, 'Not found')); }
function home() {
  const counts = h('p', { class: 'muted' }, Object.keys(DB.pokemon).length + ' Pokémon · ' +
    Object.keys(DB.moves).length + ' moves · ' + Object.keys(DB.abilities).length + ' abilities');
  content.replaceChildren(h('h1', null, 'Magepunk Design Wiki'),
    h('p', null, 'The reference for everything in Magepunk — the ', h('a', { href: '#/pokemon' }, 'Pokémon side'),
      ' (Pokédex, moves, abilities, per-region encounters & trainers) and the ', h('a', { href: '#/cards' }, 'Battlecards side'),
      ' (the full card gallery, land pools, and every run mode from the Dungeon to the Lorequests).'),
    counts,
    h('h2', null, 'Games'),
    h('div', { class: 'gw-index' }, GAME_WIKIS.map(g => h('a', { class: 'gw-idx', href: '#/' + g.id },
      h('span', { class: 'gw-idx-art' }, h('img', { class: 'gw-photo', src: '/site/og/' + g.id + '.jpg', alt: '' })),
      h('span', { class: 'gw-idx-txt' }, h('b', null, g.name), h('span', { class: 'muted' }, g.text + '.'))))),
    h('p', null, h('a', { href: '/', 'data-sfx': 'select' }, '← Back to michaelgibalerio.com')));
  // the card count loads lazily — cards.json is heavy and the home page shouldn't wait on it
  loadCards().then(cards => { counts.append(' · ' + cards.filter(c => c.collectible !== false).length + ' collectible cards'); }).catch(() => {});
}

// ---- Land Pools: a tier-grouped index of every land + its themed card set ----
const LAND_TIERS = [
  ['basic', 'Basic Land Sets', 'Colorless & mono basics — each taps to conjure a random card from a 70-card set.'],
  ['mono', 'Mono-Color Temples', 'One colour each — tap to Discover 1 of 3 from a 15-card pool.'],
  ['two', 'Two-Color Lands', 'Guildgates, Theros god-temples, Tarkir Dragonspires, Strixhaven Campuses & Kaldheim Citadels.'],
  ['three', 'Three-Color Triomes', 'Alara shards & Tarkir wedges — a 15-card three-colour pool each.'],
  ['colorless', 'Colorless Advanced Lands', '']
];
function landTile(l) {
  return h('a', { class: 'lp-tile tier-' + l.tier, href: '#/land-pools/' + l.id },
    h('span', { class: 'lp-name' }, l.name),
    h('span', { class: 'lp-meta' }, colorPips(l.colors), h('span', { class: 'lp-count' }, l.count + ' cards')));
}
async function landPoolsView() {
  content.replaceChildren(h('h1', null, 'Land Pools'), h('p', { class: 'muted' }, 'Loading lands…'));
  let cards;
  try { [cards] = await Promise.all([loadCards(), loadCardart().then(() => null)]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Land Pools'), h('p', { class: 'muted' }, 'Could not load the card data.')); }
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'land-pools') return;
  const lands = cards.filter(c => c.type === 'land').map(c => landInfo(c, cards)).filter(l => l.landSet && l.count);
  const totalCards = lands.reduce((n, l) => n + l.count, 0);
  const sections = [];
  for (const [key, title, blurb] of LAND_TIERS) {
    const group = lands.filter(l => l.tier === key).sort((a, b) => a.name.localeCompare(b.name));
    if (!group.length) continue;
    sections.push(h('section', { class: 'lp-tier' },
      h('div', { class: 'lp-tier-head' },
        h('h2', null, title, ' ', h('span', { class: 'num' }, '(' + group.length + ')')),
        blurb ? h('p', { class: 'muted' }, blurb) : null),
      h('div', { class: 'lp-grid' }, ...group.map(landTile))));
  }
  content.replaceChildren(
    h('div', { class: 'gallery-heading' },
      h('div', null, h('h1', null, 'Land Pools'),
        h('p', { class: 'muted' }, 'Every land taps into its own themed card set. Tap a land to browse its pool.')),
      h('div', { class: 'result-count' }, lands.length, h('span', null, ' lands · ' + totalCards.toLocaleString() + ' cards'))),
    ...sections);
}
async function landPoolDetail(id) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading pool…'));
  let cards;
  try { [cards] = await Promise.all([loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Land Pool'), h('p', { class: 'muted' }, 'Could not load the card data.')); }
  const land = cards.find(c => c.id === id && c.type === 'land');
  if (!land) return content.replaceChildren(h('h1', null, 'Land not found'),
    h('p', null, h('a', { href: '#/land-pools' }, '← Back to Land Pools')));
  const info = landInfo(land, cards);
  const byCost = (a, b) => Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name));
  const pool = cards.filter(c => c.landSet === info.landSet && !c.token).sort(byCost);
  // A pool can carry correspondence-only alternates (corrOnly): cards that exist
  // ONLY in the play-by-mail format, where the pool conjures/discovers them
  // instead of its banned counter-cards. Show them in their own section so the
  // regular pool size reads true.
  const regular = pool.filter(c => !c.corrOnly);
  const corr = pool.filter(c => c.corrOnly);
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'land-pools') return;
  await CardArt.preloadArt([CardArt.artIdOf(land), ...pool.map(CardArt.artIdOf)]);
  const face = CardArt.drawCardFace(land); face.className = 'wiki-face-big';
  const tapLines = (land.description || '').split('\n').filter(Boolean);
  const countText = corr.length
    ? regular.length + ' regular + ' + corr.length + ' correspondence-only'
    : pool.length + ' cards in pool';
  const gridSection = (title, note, group) => h('section', { class: 'lp-pool-section' },
    h('h2', null, title, ' ', h('span', { class: 'num' }, '(' + group.length + ')')),
    note ? h('p', { class: 'muted' }, note) : null,
    h('div', { class: 'card-grid size-medium' }, ...group.map(cardTile)));
  content.replaceChildren(
    h('p', { class: 'lp-back' }, h('a', { href: '#/land-pools' }, '← All Land Pools')),
    h('div', { class: 'lp-detail-head' },
      h('div', { class: 'lp-detail-face' }, face),
      h('div', { class: 'lp-detail-info' },
        h('h1', null, land.name),
        h('div', { class: 'lp-detail-meta' }, colorPips(info.colors), h('span', { class: 'lp-count' }, countText)),
        h('ul', { class: 'lp-taps' }, ...tapLines.map(t => h('li', null, t))))),
    !pool.length ? h('p', { class: 'muted' }, 'This land has no pool cards yet.')
      : corr.length
        // split: regular pool first, then the correspondence-only alternates
        ? h('div', null,
            gridSection('Pool cards', null, regular),
            gridSection('Correspondence-only', 'These exist ONLY in the play-by-mail format, where this pool conjures/discovers them instead of its banned counter-cards.', corr))
        // no alternates: a single flat grid, as before
        : h('div', { class: 'card-grid size-medium' }, ...regular.map(cardTile)));
}

// ---- Correspondence (play-by-mail) format: countering is banned; the Island
// pool swaps its 13 counterspells for 13 correspondence-only alternates.
// Banned list derives live from battlecards/format.js (same predicate the
// server list is generated from), alternates from the corrOnly tag.
async function correspondenceView() {
  content.replaceChildren(h('h1', null, 'Correspondence Format'), h('p', { class: 'muted' }, 'Loading cards…'));
  let cards, fmt;
  try {
    [cards, fmt] = await Promise.all([loadCards(), import('../battlecards/format.js'), loadCardart().then(() => null)]);
  } catch (e) { return content.replaceChildren(h('h1', null, 'Correspondence Format'), h('p', { class: 'muted' }, 'Could not load the card data.')); }
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'correspondence') return;
  const banned = cards.filter(c => !c.token && fmt.isCounterCard(c))
    .sort((a, b) => Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name)));
  const alts = cards.filter(c => c.corrOnly)
    .sort((a, b) => Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name)));
  await CardArt.preloadArt([...banned, ...alts].map(CardArt.artIdOf));
  // alternates grouped by the land pool they patch back to full size
  const byPool = new Map();
  for (const c of alts) {
    const key = c.landSet || 'Other';
    if (!byPool.has(key)) byPool.set(key, []);
    byPool.get(key).push(c);
  }
  const poolSections = [...byPool.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .map(([pool, group]) => h('div', { class: 'lp-tier' },
      h('h3', null, pool + ' pool ', h('span', { class: 'num' }, '(' + group.length + ')')),
      h('div', { class: 'card-grid size-medium' }, ...group.map(cardTile))));
  content.replaceChildren(
    h('div', { class: 'gallery-heading' },
      h('div', null, h('h1', null, 'Correspondence Format'),
        h('p', { class: 'muted' },
          'Play-by-mail is its own format: there are no mid-turn response windows, so every card that counters spells is banned — ',
          'decks containing them cannot enter a correspondence match, and in-game generation never produces them. ',
          'Secrets, traps and other pre-committed reactions still work. ',
          'Every land pool that lost cards to the ban gets correspondence-only alternates (below), so each pool keeps its full size in this format.')),
      h('div', { class: 'result-count' }, banned.length + alts.length, h('span', null, ' cards'))),
    h('section', null,
      h('h2', null, 'Banned cards ', h('span', { class: 'num' }, '(' + banned.length + ')')),
      h('p', { class: 'muted' }, 'Everything that counters spells, in any mode or trigger. (+1/+1 “counter” cards are unaffected.)'),
      h('div', { class: 'card-grid size-medium' }, ...banned.map(cardTile))),
    h('section', null,
      h('h2', null, 'Correspondence-only alternates ', h('span', { class: 'num' }, '(' + alts.length + ')')),
      h('p', { class: 'muted' }, 'These cards exist ONLY in correspondence matches, where their pool conjures/discovers them instead of its banned cards. The Island basics swap 13 counterspells; each advanced pool that lost a counter-secret gets an in-identity stand-in — same cost slot, same payoff, on a pre-committed trigger.'),
      ...poolSections));
}

// ---- Lorequest character decks: 37 base decks (16 planeswalkers + 21 bosses),
// each 15 uncollectible cards run as 2 copies (a 30-card deck). Data mirrors the
// loreDeck tag in cards.json + the rosters/class map in battlecards/lorequest.js.
const lqSlug = ch => ch.toLowerCase().replace(/[^a-z0-9]+/g, '-');
function lqDeckCards(cards, ch) {
  return cards.filter(c => c.loreDeck === ch && !c.token)
    .sort((a, b) => (b.id.endsWith('_sig') - a.id.endsWith('_sig'))
      || Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name)));
}
const lqSig = deck => deck.find(c => c.id.endsWith('_sig')) || deck.find(c => c.rarity === 'legendary') || deck[0];
function lqColors(deck) {
  const s = new Set();
  for (const c of deck) for (const col of colorsOf(c)) s.add(col);
  return COLOR_PIP_ORDER.filter(x => s.has(x));
}
function lqTile(ch, deck, clsName) {
  const canvas = CardArt.drawCardFace(lqSig(deck));
  const img = h('img', { class: 'wiki-face', src: canvas.toDataURL(), alt: ch, loading: 'lazy' });
  return h('a', { class: 'wiki-card lq-tile', href: '#/lore-decks/' + lqSlug(ch), title: ch },
    img,
    h('div', { class: 'lq-name' }, ch),
    h('div', { class: 'lq-sub' }, colorPips(lqColors(deck)), h('span', { class: 'lq-cls' }, clsName)));
}
// a Small/Medium/Large control that resizes a card-grid in place, remembered across visits
const LQ_SIZE_KEY = 'magepunk_wiki_cardsize';
function cardSizeControl(grid) {
  const sizes = [['small', 'S'], ['medium', 'M'], ['large', 'L']];
  let cur = localStorage.getItem(LQ_SIZE_KEY) || 'medium';
  if (!sizes.some(s => s[0] === cur)) cur = 'medium';
  const apply = s => { grid.className = 'card-grid size-' + s; };
  apply(cur);
  const btns = {};
  const bar = h('div', { class: 'lq-sizebar' }, ...sizes.map(([s, lbl]) => {
    const b = h('button', {
      class: 'lq-sizebtn bal-btn bal-sm' + (s === cur ? ' active' : ''), title: s + ' cards',
      onclick: () => { cur = s; try { localStorage.setItem(LQ_SIZE_KEY, s); } catch (e) {} apply(s); for (const k in btns) btns[k].classList.toggle('active', k === s); }
    }, lbl);
    btns[s] = b; return b;
  }));
  return h('div', { class: 'lq-sizectl' }, h('span', { class: 'muted' }, 'Card size'), bar);
}
async function lorequestView() {
  content.replaceChildren(h('h1', null, 'Lorequest Decks'), h('p', { class: 'muted' }, 'Loading decks…'));
  let LQ, classes, cards;
  try { [LQ, classes, cards] = await Promise.all([loadLorequest(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Lorequest Decks'), h('p', { class: 'muted' }, 'Could not load the Lorequest data.')); }
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'lore-decks') return;
  const clsName = id => (classes.find(c => c.id === id)?.name) || titleCase((id || '').replace(/_/g, ' '));
  const decks = {}; for (const ch of [...LQ.PLANESWALKERS, ...LQ.BOSSES]) decks[ch] = lqDeckCards(cards, ch);
  await CardArt.preloadArt(Object.values(decks).map(d => lqSig(d)?.id).filter(Boolean));
  const group = (title, blurb, names) => h('section', { class: 'lp-tier' },
    h('div', { class: 'lp-tier-head' },
      h('h2', null, title, ' ', h('span', { class: 'num' }, '(' + names.length + ')')),
      h('p', { class: 'muted' }, blurb)),
    h('div', { class: 'card-grid size-small' },
      ...names.map(ch => lqTile(ch, decks[ch], clsName(LQ.classOf(ch))))));
  const totalCards = Object.values(decks).reduce((n, d) => n + d.length, 0);
  content.replaceChildren(
    h('div', { class: 'gallery-heading' },
      h('div', null, h('h1', null, 'Lorequest Decks'),
        h('p', { class: 'muted' }, 'The single-player ', h('a', { href: '#/duels' }, 'Duels'),
          ' variant. Pick 1 of 3 planeswalker decks, then climb to 12 wins (or 3 losses) — the other planeswalkers are your first eight fights, then the Eldrazi & legendary bosses. Each is a 15-card base deck run as 2 copies (a 30-card deck). Tap one to see its cards.')),
      h('div', { class: 'result-count' }, (LQ.PLANESWALKERS.length + LQ.BOSSES.length), h('span', null, ' decks · ' + totalCards + ' cards'))),
    group('Planeswalkers', 'The 16 starter decks — one of three is offered at the start of a run; the rest are your first eight opponents.', LQ.PLANESWALKERS),
    group('Eldrazi & Legendary Bosses', 'The 21 end-game commanders — your opponents from battle 9 onward, once the planeswalker gauntlet is cleared.', LQ.BOSSES));
}
async function lorequestDeckDetail(slug) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading deck…'));
  let LQ, classes, cards;
  try { [LQ, classes, cards] = await Promise.all([loadLorequest(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Lorequest Deck'), h('p', { class: 'muted' }, 'Could not load the Lorequest data.')); }
  const all = [...LQ.PLANESWALKERS, ...LQ.BOSSES];
  const ch = all.find(x => lqSlug(x) === slug);
  if (!ch) return content.replaceChildren(h('h1', null, 'Deck not found'),
    h('p', null, h('a', { href: '#/lore-decks' }, '← Back to Lorequest Decks')));
  const deck = lqDeckCards(cards, ch);
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'lore-decks') return;
  const byId = {}; for (const c of cards) byId[c.id] = c;
  await CardArt.preloadArt(deck.map(CardArt.artIdOf));
  const face = CardArt.drawCardFace(lqSig(deck)); face.className = 'wiki-face-big';
  const grid = await deckGrid(deck.map(c => c.id), byId);
  const clsName = (classes.find(c => c.id === LQ.classOf(ch))?.name) || titleCase(LQ.classOf(ch).replace(/_/g, ' '));
  const isBoss = LQ.BOSSES.includes(ch);
  content.replaceChildren(
    h('p', { class: 'lp-back' }, h('a', { href: '#/lore-decks' }, '← All Lorequest Decks')),
    h('div', { class: 'lp-detail-head' },
      h('div', { class: 'lp-detail-face' }, face),
      h('div', { class: 'lp-detail-info' },
        h('h1', null, ch),
        h('div', { class: 'lp-detail-meta' }, colorPips(lqColors(deck)),
          h('span', { class: 'lq-cls' }, clsName),
          h('span', { class: 'lp-count' }, deck.length + ' cards · 2 copies each = 30-card deck')),
        h('p', { class: 'muted' }, isBoss
          ? `An Eldrazi / legendary boss commander — faced from battle 9 onward once the planeswalker gauntlet is cleared. Its hero power and loot buckets come from the ${clsName} class.`
          : `A planeswalker starter deck — one of three offered at the start of a run, and one of your first eight opponents. Its hero power and loot buckets come from the ${clsName} class.`))),
    h('h2', null, 'Base Deck ', h('span', { class: 'num' }, '(15 cards)')),
    cardSizeControl(grid), grid);
}

// ---- Lorequest: Middle-earth decks — 11 heroes (10-card singletons) + 27 rung-split
// enemies (15 cards ×2 = 30). Data mirrors the meDeck/meSide tags in cards.json + the
// rosters/rungs/class map/hero powers in battlecards/middleearth.js.
function meDeckCards(cards, ch) {
  return cards.filter(c => c.meDeck === ch && !c.token)
    .sort((a, b) => (b.id.endsWith('_sig') - a.id.endsWith('_sig'))
      || Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name)));
}
function meTile(ch, deck, clsName, pw, colors) {
  const canvas = CardArt.drawCardFace(lqSig(deck));
  const img = h('img', { class: 'wiki-face', src: canvas.toDataURL(), alt: ch, loading: 'lazy' });
  return h('a', { class: 'wiki-card lq-tile', href: '#/middle-earth/' + lqSlug(ch), title: pw ? `${pw.name}: ${pw.text}` : ch },
    img,
    h('div', { class: 'lq-name' }, ch),
    h('div', { class: 'lq-sub' }, colorPips(colors), h('span', { class: 'lq-cls' }, clsName)));
}
async function middleEarthView() {
  content.replaceChildren(h('h1', null, 'Lorequest: Middle-earth'), h('p', { class: 'muted' }, 'Loading decks…'));
  let ME, classes, cards;
  try { [ME, classes, cards] = await Promise.all([loadMiddleearth(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Lorequest: Middle-earth'), h('p', { class: 'muted' }, 'Could not load the Middle-earth data.')); }
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'middle-earth') return;
  const clsName = id => (classes.find(c => c.id === id)?.name) || titleCase((id || '').replace(/_/g, ' '));
  const heroes = [...ME.HEROES, ...ME.SECRET_HEROES];
  const allChars = [...heroes, ...ME.ENEMIES];
  const decks = {}; for (const ch of allChars) decks[ch] = meDeckCards(cards, ch);
  await CardArt.preloadArt(allChars.map(ch => lqSig(decks[ch])?.id).filter(Boolean));
  const group = (title, blurb, names) => h('section', { class: 'lp-tier' },
    h('div', { class: 'lp-tier-head' },
      h('h2', null, title, ' ', h('span', { class: 'num' }, '(' + names.length + ')')),
      h('p', { class: 'muted' }, blurb)),
    h('div', { class: 'card-grid size-small' },
      ...names.map(ch => meTile(ch, decks[ch], clsName(ME.classOf(ch)), ME.powerOf(ch), ME.colorsOf(ch)))));
  const totalCards = Object.values(decks).reduce((n, d) => n + d.length, 0);
  // Treasures — neutral rewards drafted on odd wins (The One Ring + the Hobbit-set treasures)
  const treasures = cards.filter(c => c.meTreasure).sort((a, b) => Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name)));
  await CardArt.preloadArt(treasures.map(CardArt.artIdOf));
  const treasureSection = h('section', { class: 'lp-tier' },
    h('div', { class: 'lp-tier-head' },
      h('h2', null, 'Treasures', ' ', h('span', { class: 'num' }, '(' + treasures.length + ')')),
      h('p', { class: 'muted' }, 'Powerful neutral treasures drafted on odd wins (with The One Ring). Rendered from The Hobbit set art.')),
    h('div', { class: 'card-grid size-small' },
      ...treasures.map(c => { const canvas = CardArt.drawCardFace(c); return h('div', { class: 'wiki-card' }, h('img', { class: 'wiki-face', src: canvas.toDataURL(), alt: c.name, loading: 'lazy', title: c.description || c.name }), h('div', { class: 'lq-name' }, c.name)); })));
  content.replaceChildren(
    h('div', { class: 'gallery-heading' },
      h('div', null, h('h1', null, 'Lorequest: Middle-earth'),
        h('p', { class: 'muted' }, 'A LOTR/Hobbit dungeon run. Pick a hero of the Free Peoples (a 10-card starter deck) and climb the rungs of Sauron’s forces to 12 wins or 3 losses. Unlike ', h('a', { href: '#/duels' }, 'Duels'), ', enemies are STATIC — each a 15-card deck run as 2 copies (30), with its own signature hero power; you grow your deck via a spoils draft + alternating treasure/bucket each win. Tap one to see its cards.')),
      h('div', { class: 'result-count' }, allChars.length, h('span', null, ' decks · ' + totalCards + ' cards · ' + treasures.length + ' treasures'))),
    group('Heroes — Free Peoples', '11 heroes (Tom Bombadil is a secret, unlocked by clearing a full run). Each is a 10-card singleton starter deck you grow as you win.', heroes),
    group('Rung A — Mooks', 'Your first fights (wins 0–2). Bill Ferny & Lotho appear only as your very first encounter.', ME.ENEMY_RUNGS.A),
    group('Rung B — Lieutenants', 'Captains and monsters (wins 3–6).', ME.ENEMY_RUNGS.B),
    group('Rung C — Commanders', 'The named boss commanders (wins 7–10).', ME.ENEMY_RUNGS.C),
    group('Rung D — The Dark Lord', 'The 12th-win final boss — the two Saurons rotate for replay variety.', ME.ENEMY_RUNGS.D),
    treasureSection);
}
async function middleEarthDeckDetail(slug) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading deck…'));
  let ME, classes, cards;
  try { [ME, classes, cards] = await Promise.all([loadMiddleearth(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Middle-earth Deck'), h('p', { class: 'muted' }, 'Could not load the Middle-earth data.')); }
  const allChars = [...ME.HEROES, ...ME.SECRET_HEROES, ...ME.ENEMIES];
  const ch = allChars.find(x => lqSlug(x) === slug);
  if (!ch) return content.replaceChildren(h('h1', null, 'Deck not found'),
    h('p', null, h('a', { href: '#/middle-earth' }, '← Back to Lorequest: Middle-earth')));
  const deck = meDeckCards(cards, ch);
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'middle-earth') return;
  const byId = {}; for (const c of cards) byId[c.id] = c;
  await CardArt.preloadArt(deck.map(CardArt.artIdOf));
  const face = CardArt.drawCardFace(lqSig(deck)); face.className = 'wiki-face-big';
  const grid = await deckGrid(deck.map(c => c.id), byId);
  const clsName = (classes.find(c => c.id === ME.classOf(ch))?.name) || titleCase(ME.classOf(ch).replace(/_/g, ' '));
  const isEnemy = ME.isEnemy(ch);
  const secret = ME.SECRET_HEROES.includes(ch);
  const pw = ME.powerOf(ch);
  const rung = !isEnemy ? null
    : ME.ENEMY_RUNGS.A.includes(ch) ? 'A — Mook' : ME.ENEMY_RUNGS.B.includes(ch) ? 'B — Lieutenant'
      : ME.ENEMY_RUNGS.C.includes(ch) ? 'C — Commander' : 'D — The Dark Lord';
  content.replaceChildren(
    h('p', { class: 'lp-back' }, h('a', { href: '#/middle-earth' }, '← All Middle-earth decks')),
    h('div', { class: 'lp-detail-head' },
      h('div', { class: 'lp-detail-face' }, face),
      h('div', { class: 'lp-detail-info' },
        h('h1', null, ch),
        h('div', { class: 'lp-detail-meta' },
          colorPips(ME.colorsOf(ch)),
          h('span', { class: 'lq-cls' }, clsName),
          isEnemy ? h('span', { class: 'lq-cls' }, 'Rung ' + rung) : null,
          h('span', { class: 'lp-count' }, isEnemy ? (deck.length + ' cards · 2 copies each = 30-card deck') : (deck.length + '-card singleton starter deck'))),
        pw ? h('p', { class: 'muted' }, h('strong', null, 'Hero Power — ' + pw.name + ': '), pw.text) : null,
        h('p', { class: 'muted' }, isEnemy
          ? `A static enemy faced as you climb — no win-parity loot; its signature hero power gives it teeth.`
          : (secret ? `A secret hero, unlocked by clearing a full run (12 wins). Its loot buckets come from the ${clsName} class.`
            : `A Free Peoples hero — one of the 10 offered at the start of a run. You grow this 10-card deck via a spoils draft + an alternating treasure/bucket each win. Its loot buckets come from the ${clsName} class.`)))),
    h('h2', null, 'Deck ', h('span', { class: 'num' }, '(' + deck.length + ' cards' + (isEnemy ? ' · ×2 = 30' : '') + ')')),
    cardSizeControl(grid), grid);
}

// ── Lorequest: Sword Coast (D&D) — mirrors the Middle-earth surfaces, tagged scDeck/scSide ──
function scDeckCards(cards, ch) {
  return cards.filter(c => c.scDeck === ch && !c.token)
    .sort((a, b) => ((b.rarity === 'legendary') - (a.rarity === 'legendary'))
      || Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name)));
}
function scTile(ch, deck, clsName, pw, colors) {
  const canvas = CardArt.drawCardFace(lqSig(deck));
  const img = h('img', { class: 'wiki-face', src: canvas.toDataURL(), alt: ch, loading: 'lazy' });
  return h('a', { class: 'wiki-card lq-tile', href: '#/sword-coast/' + lqSlug(ch), title: pw ? `${pw.name}: ${pw.text}` : ch },
    img,
    h('div', { class: 'lq-name' }, ch),
    h('div', { class: 'lq-sub' }, colorPips(colors), h('span', { class: 'lq-cls' }, clsName)));
}
async function swordCoastView() {
  content.replaceChildren(h('h1', null, 'Lorequest: Sword Coast'), h('p', { class: 'muted' }, 'Loading decks…'));
  let SC, classes, cards;
  try { [SC, classes, cards] = await Promise.all([loadSwordcoast(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Lorequest: Sword Coast'), h('p', { class: 'muted' }, 'Could not load the Sword Coast data.')); }
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'sword-coast') return;
  const clsName = id => (classes.find(c => c.id === id)?.name) || titleCase((id || '').replace(/_/g, ' '));
  const heroes = [...SC.HEROES, ...SC.SECRET_HEROES];
  const allChars = [...heroes, ...SC.ENEMIES];
  const decks = {}; for (const ch of allChars) decks[ch] = scDeckCards(cards, ch);
  await CardArt.preloadArt(allChars.map(ch => lqSig(decks[ch])?.id).filter(Boolean));
  const group = (title, blurb, names) => h('section', { class: 'lp-tier' },
    h('div', { class: 'lp-tier-head' },
      h('h2', null, title, ' ', h('span', { class: 'num' }, '(' + names.length + ')')),
      h('p', { class: 'muted' }, blurb)),
    h('div', { class: 'card-grid size-small' },
      ...names.map(ch => scTile(ch, decks[ch], clsName(SC.classOf(ch)), SC.powerOf(ch), SC.colorsOf(ch)))));
  const totalCards = Object.values(decks).reduce((n, d) => n + d.length, 0);
  // SC-specific treasures — neutral rewards drafted on odd wins
  const treasures = cards.filter(c => c.scTreasure).sort((a, b) => Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name)));
  await CardArt.preloadArt(treasures.map(CardArt.artIdOf));
  const treasureSection = h('section', { class: 'lp-tier' },
    h('div', { class: 'lp-tier-head' },
      h('h2', null, 'Treasures', ' ', h('span', { class: 'num' }, '(' + treasures.length + ')')),
      h('p', { class: 'muted' }, 'Powerful neutral treasures drafted on odd wins (with the shared treasure pool). Legendary D&D magic items & relics.')),
    h('div', { class: 'card-grid size-small' },
      ...treasures.map(c => { const canvas = CardArt.drawCardFace(c); return h('div', { class: 'wiki-card' }, h('img', { class: 'wiki-face', src: canvas.toDataURL(), alt: c.name, loading: 'lazy', title: c.description || c.name }), h('div', { class: 'lq-name' }, c.name)); })));
  content.replaceChildren(
    h('div', { class: 'gallery-heading' },
      h('div', null, h('h1', null, 'Lorequest: Sword Coast'),
        h('p', { class: 'muted' }, 'A Dungeons & Dragons dungeon run built from the AFR/CLB card art. Pick a Companion of the Realms (a 10-card starter deck) and Advance through the Sword Coast’s villains to 12 wins or 3 losses. Its signature mechanic is ', h('strong', null, 'Advance'), ' (venture into the dungeon) with a sprinkle of d20 rolls. Like ', h('a', { href: '#/middle-earth' }, 'Middle-earth'), ', enemies are STATIC — each a 15-card deck run as 2 copies (30) with its own signature hero power; you grow your deck via a spoils draft + alternating treasure/bucket each win. Tap one to see its cards.')),
      h('div', { class: 'result-count' }, allChars.length, h('span', null, ' decks · ' + totalCards + ' cards · ' + treasures.length + ' treasures'))),
    group('Heroes — Companions of the Realms', '11 heroes (Gale, Waterdeep Prodigy is a secret, unlocked by clearing a full run). Each is a 10-card singleton starter deck you grow as you Advance.', heroes),
    group('Rung A — Henchmen', 'Your first fights (wins 0–2). Gut & Baeloth appear only as your very first encounter.', SC.ENEMY_RUNGS.A),
    group('Rung B — Lieutenants', 'Beholders, giants, and warlords (wins 3–6).', SC.ENEMY_RUNGS.B),
    group('Rung C — Commanders', 'The Dead Three and archfiends (wins 7–10).', SC.ENEMY_RUNGS.C),
    group('Rung D — Archfiend', 'The 12th-win final boss — Tiamat and Asmodeus rotate for replay variety.', SC.ENEMY_RUNGS.D),
    treasureSection);
}
async function swordCoastDeckDetail(slug) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading deck…'));
  let SC, classes, cards;
  try { [SC, classes, cards] = await Promise.all([loadSwordcoast(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Sword Coast Deck'), h('p', { class: 'muted' }, 'Could not load the Sword Coast data.')); }
  const allChars = [...SC.HEROES, ...SC.SECRET_HEROES, ...SC.ENEMIES];
  const ch = allChars.find(x => lqSlug(x) === slug);
  if (!ch) return content.replaceChildren(h('h1', null, 'Deck not found'),
    h('p', null, h('a', { href: '#/sword-coast' }, '← Back to Lorequest: Sword Coast')));
  const deck = scDeckCards(cards, ch);
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'sword-coast') return;
  const byId = {}; for (const c of cards) byId[c.id] = c;
  await CardArt.preloadArt(deck.map(CardArt.artIdOf));
  const face = CardArt.drawCardFace(lqSig(deck)); face.className = 'wiki-face-big';
  const grid = await deckGrid(deck.map(c => c.id), byId);
  const clsName = (classes.find(c => c.id === SC.classOf(ch))?.name) || titleCase(SC.classOf(ch).replace(/_/g, ' '));
  const isEnemy = SC.isEnemy(ch);
  const secret = SC.SECRET_HEROES.includes(ch);
  const pw = SC.powerOf(ch);
  const rung = !isEnemy ? null
    : SC.ENEMY_RUNGS.A.includes(ch) ? 'A — Henchman' : SC.ENEMY_RUNGS.B.includes(ch) ? 'B — Lieutenant'
      : SC.ENEMY_RUNGS.C.includes(ch) ? 'C — Commander' : 'D — Archfiend';
  content.replaceChildren(
    h('p', { class: 'lp-back' }, h('a', { href: '#/sword-coast' }, '← All Sword Coast decks')),
    h('div', { class: 'lp-detail-head' },
      h('div', { class: 'lp-detail-face' }, face),
      h('div', { class: 'lp-detail-info' },
        h('h1', null, ch),
        h('div', { class: 'lp-detail-meta' },
          colorPips(SC.colorsOf(ch)),
          h('span', { class: 'lq-cls' }, clsName),
          isEnemy ? h('span', { class: 'lq-cls' }, 'Rung ' + rung) : null,
          h('span', { class: 'lp-count' }, isEnemy ? (deck.length + ' cards · 2 copies each = 30-card deck') : (deck.length + '-card singleton starter deck'))),
        pw ? h('p', { class: 'muted' }, h('strong', null, 'Hero Power — ' + pw.name + ': '), pw.text) : null,
        h('p', { class: 'muted' }, isEnemy
          ? `A static enemy faced as you Advance — no win-parity loot; its signature hero power gives it teeth.`
          : (secret ? `A secret hero, unlocked by clearing a full run (12 wins). Its loot buckets come from the ${clsName} class.`
            : `A Companion hero — one of the 10 offered at the start of a run. You grow this 10-card deck via a spoils draft + an alternating treasure/bucket each win. Its loot buckets come from the ${clsName} class.`)))),
    h('h2', null, 'Deck ', h('span', { class: 'num' }, '(' + deck.length + ' cards' + (isEnemy ? ' · ×2 = 30' : '') + ')')),
    cardSizeControl(grid), grid);
}

// ── Lorequest: Final Fantasy (FF) — mirrors the Sword Coast surfaces, tagged ffDeck/ffSide ──
function ffDeckCards(cards, ch) {
  return cards.filter(c => c.ffDeck === ch && !c.token)
    .sort((a, b) => ((b.rarity === 'legendary') - (a.rarity === 'legendary'))
      || Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name)));
}
function ffTile(ch, deck, clsName, pw, colors) {
  const canvas = CardArt.drawCardFace(lqSig(deck));
  const img = h('img', { class: 'wiki-face', src: canvas.toDataURL(), alt: ch, loading: 'lazy' });
  return h('a', { class: 'wiki-card lq-tile', href: '#/final-fantasy/' + lqSlug(ch), title: pw ? `${pw.name}: ${pw.text}` : ch },
    img,
    h('div', { class: 'lq-name' }, ch),
    h('div', { class: 'lq-sub' }, colorPips(colors), h('span', { class: 'lq-cls' }, clsName)));
}
async function finalFantasyView() {
  content.replaceChildren(h('h1', null, 'Lorequest: Final Fantasy'), h('p', { class: 'muted' }, 'Loading decks…'));
  let FF, classes, cards;
  try { [FF, classes, cards] = await Promise.all([loadFinalfantasy(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Lorequest: Final Fantasy'), h('p', { class: 'muted' }, 'Could not load the Final Fantasy data.')); }
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'final-fantasy') return;
  const clsName = id => (classes.find(c => c.id === id)?.name) || titleCase((id || '').replace(/_/g, ' '));
  const heroes = [...FF.HEROES, ...FF.SECRET_HEROES];
  const allChars = [...heroes, ...FF.ENEMIES];
  const decks = {}; for (const ch of allChars) decks[ch] = ffDeckCards(cards, ch);
  await CardArt.preloadArt(allChars.map(ch => lqSig(decks[ch])?.id).filter(Boolean));
  const group = (title, blurb, names) => h('section', { class: 'lp-tier' },
    h('div', { class: 'lp-tier-head' },
      h('h2', null, title, ' ', h('span', { class: 'num' }, '(' + names.length + ')')),
      h('p', { class: 'muted' }, blurb)),
    h('div', { class: 'card-grid size-small' },
      ...names.map(ch => ffTile(ch, decks[ch], clsName(FF.classOf(ch)), FF.powerOf(ch), FF.colorsOf(ch)))));
  const totalCards = Object.values(decks).reduce((n, d) => n + d.length, 0);
  // FF-specific treasures — neutral rewards drafted on odd wins
  const treasures = cards.filter(c => c.ffTreasure).sort((a, b) => Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name)));
  await CardArt.preloadArt(treasures.map(CardArt.artIdOf));
  const treasureSection = h('section', { class: 'lp-tier' },
    h('div', { class: 'lp-tier-head' },
      h('h2', null, 'Treasures', ' ', h('span', { class: 'num' }, '(' + treasures.length + ')')),
      h('p', { class: 'muted' }, 'Powerful neutral treasures drafted on odd wins (with the shared treasure pool). Iconic FINAL FANTASY armaments & relics.')),
    h('div', { class: 'card-grid size-small' },
      ...treasures.map(c => { const canvas = CardArt.drawCardFace(c); return h('div', { class: 'wiki-card' }, h('img', { class: 'wiki-face', src: canvas.toDataURL(), alt: c.name, loading: 'lazy', title: c.description || c.name }), h('div', { class: 'lq-name' }, c.name)); })));
  content.replaceChildren(
    h('div', { class: 'gallery-heading' },
      h('div', null, h('h1', null, 'Lorequest: Final Fantasy'),
        h('p', { class: 'muted' }, 'A dungeon run built from the MAGIC: THE GATHERING — FINAL FANTASY set art. Pick an FF hero (a 10-card starter deck) and battle the villains to 12 wins or 3 losses. Its signature mechanics are ', h('strong', null, 'Spiritsummon'), ' (call a random Spirit — Ifrit, Shiva, Bahamut…) and ', h('strong', null, 'Limit Break'), '. Like ', h('a', { href: '#/sword-coast' }, 'Sword Coast'), ', enemies are STATIC — each a 15-card deck run as 2 copies (30) with its own signature hero power; you grow your deck via a spoils draft + alternating treasure/bucket each win. Tap one to see its cards.')),
      h('div', { class: 'result-count' }, allChars.length, h('span', null, ' decks · ' + totalCards + ' cards · ' + treasures.length + ' treasures'))),
    group('Heroes — Warriors of Light', '11 heroes (Gilgamesh is a secret, unlocked by clearing a full run). Each is a 10-card singleton starter deck you grow as you climb.', heroes),
    group('Rung A — Henchmen', 'Your first fights (wins 0–2). Reno & Rude and Ultros appear only as your very first encounter.', FF.ENEMY_RUNGS.A),
    group('Rung B — Lieutenants', 'Empire generals and sorcerers (wins 3–6).', FF.ENEMY_RUNGS.B),
    group('Rung C — Archvillains', 'The named archvillains (wins 7–10).', FF.ENEMY_RUNGS.C),
    group('Rung D — Final Boss', 'The 12th-win final boss — Sephiroth and Chaos rotate for replay variety.', FF.ENEMY_RUNGS.D),
    treasureSection);
}
async function finalFantasyDeckDetail(slug) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading deck…'));
  let FF, classes, cards;
  try { [FF, classes, cards] = await Promise.all([loadFinalfantasy(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Final Fantasy Deck'), h('p', { class: 'muted' }, 'Could not load the Final Fantasy data.')); }
  const allChars = [...FF.HEROES, ...FF.SECRET_HEROES, ...FF.ENEMIES];
  const ch = allChars.find(x => lqSlug(x) === slug);
  if (!ch) return content.replaceChildren(h('h1', null, 'Deck not found'),
    h('p', null, h('a', { href: '#/final-fantasy' }, '← Back to Lorequest: Final Fantasy')));
  const deck = ffDeckCards(cards, ch);
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'final-fantasy') return;
  const byId = {}; for (const c of cards) byId[c.id] = c;
  await CardArt.preloadArt(deck.map(CardArt.artIdOf));
  const face = CardArt.drawCardFace(lqSig(deck)); face.className = 'wiki-face-big';
  const grid = await deckGrid(deck.map(c => c.id), byId);
  const clsName = (classes.find(c => c.id === FF.classOf(ch))?.name) || titleCase(FF.classOf(ch).replace(/_/g, ' '));
  const isEnemy = FF.isEnemy(ch);
  const secret = FF.SECRET_HEROES.includes(ch);
  const pw = FF.powerOf(ch);
  const rung = !isEnemy ? null
    : FF.ENEMY_RUNGS.A.includes(ch) ? 'A — Henchman' : FF.ENEMY_RUNGS.B.includes(ch) ? 'B — Lieutenant'
      : FF.ENEMY_RUNGS.C.includes(ch) ? 'C — Archvillain' : 'D — Final Boss';
  content.replaceChildren(
    h('p', { class: 'lp-back' }, h('a', { href: '#/final-fantasy' }, '← All Final Fantasy decks')),
    h('div', { class: 'lp-detail-head' },
      h('div', { class: 'lp-detail-face' }, face),
      h('div', { class: 'lp-detail-info' },
        h('h1', null, ch),
        h('div', { class: 'lp-detail-meta' },
          colorPips(FF.colorsOf(ch)),
          h('span', { class: 'lq-cls' }, clsName),
          isEnemy ? h('span', { class: 'lq-cls' }, 'Rung ' + rung) : null,
          h('span', { class: 'lp-count' }, isEnemy ? (deck.length + ' cards · 2 copies each = 30-card deck') : (deck.length + '-card singleton starter deck'))),
        pw ? h('p', { class: 'muted' }, h('strong', null, 'Hero Power — ' + pw.name + ': '), pw.text) : null,
        h('p', { class: 'muted' }, isEnemy
          ? `A static enemy faced as you climb — no win-parity loot; its signature hero power gives it teeth.`
          : (secret ? `A secret hero, unlocked by clearing a full run (12 wins). Its loot buckets come from the ${clsName} class.`
            : `A Warrior of Light — one of the 10 offered at the start of a run. You grow this 10-card deck via a spoils draft + an alternating treasure/bucket each win. Its loot buckets come from the ${clsName} class.`)))),
    h('h2', null, 'Deck ', h('span', { class: 'num' }, '(' + deck.length + ' cards' + (isEnemy ? ' · ×2 = 30' : '') + ')')),
    cardSizeControl(grid), grid);
}

// ── Tempt ("The Ring tempts you") — the One Ring mechanic ──
async function temptView() {
  content.replaceChildren(h('h1', null, 'Tempt'), h('p', { class: 'muted' }, 'Loading…'));
  let cards;
  try { [cards] = await Promise.all([loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Tempt'), h('p', { class: 'muted' }, 'Could not load card data.')); }
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'tempt') return;
  // every card that tempts you (One Rings + Sauron); show one face per distinct name (prefer the collectible/treasure printing)
  const all = cards.filter(c => JSON.stringify(c).includes('"tempt"'))
    .sort((a, b) => ((b.collectible !== false) - (a.collectible !== false)) || ((b.meTreasure ? 1 : 0) - (a.meTreasure ? 1 : 0)));
  const seen = new Set(), temptCards = all.filter(c => (seen.has(c.name) ? false : (seen.add(c.name), true)));
  await CardArt.preloadArt(temptCards.map(c => c.id));
  const tier = (n, name, txt) => h('div', { class: 'lp-tier', style: 'display:flex;gap:14px;align-items:flex-start;padding:12px 14px;' },
    h('div', { style: 'flex:0 0 auto;width:40px;height:40px;border-radius:50%;background:#8a6f3a;color:#1c1830;font-weight:bold;display:flex;align-items:center;justify-content:center;' }, 'L' + n),
    h('div', null, h('div', { style: 'font-weight:bold;margin-bottom:2px;' }, name), h('div', { class: 'muted', style: 'font-size:.92em;line-height:1.35;' }, txt)));
  const faceOf = c => { const canvas = CardArt.drawCardFace(c); return h('a', { class: 'wiki-card', href: '#/cards/' + c.id, title: c.description || c.name }, h('img', { class: 'wiki-face', src: canvas.toDataURL(), alt: c.name, loading: 'lazy' }), h('div', { class: 'lq-name' }, c.name)); };
  content.replaceChildren(
    h('div', { class: 'gallery-heading' }, h('div', null,
      h('h1', null, 'Tempt'),
      h('p', { class: 'muted' }, 'Tempt is Magepunk’s take on Magic: The Gathering’s ', h('em', null, 'The Ring tempts you'), ': a per-player Ring that levels up and rides on one of your creatures — its ', h('b', null, 'Ring-bearer'), '.'))),
    h('section', { class: 'lp-tier' },
      h('div', { class: 'lp-tier-head' }, h('h2', null, 'How it works')),
      h('ul', { class: 'muted', style: 'line-height:1.5;' },
        h('li', null, 'Each time you are tempted, your Ring ', h('b', null, 'levels up by 1'), ' (up to a maximum of ', h('b', null, '4'), '). The tiers are ', h('b', null, 'cumulative'), '.'),
        h('li', null, 'You then choose a creature you control as your ', h('b', null, 'Ring-bearer'), ' — it immediately gains every tier your Ring has unlocked. With one creature it’s chosen automatically; with none, you simply level up.'),
        h('li', null, 'If your Ring-bearer leaves play, the Ring ', h('b', null, 'keeps its level'), ' — you choose a new bearer the next time you’re tempted.'))),
    h('section', { class: 'lp-tier' },
      h('div', { class: 'lp-tier-head' }, h('h2', null, 'The four tiers'), h('p', { class: 'muted' }, 'Each is granted once, and they stack on your Ring-bearer.')),
      h('div', { style: 'display:flex;flex-direction:column;gap:8px;max-width:660px;' },
        tier(1, 'Stealth', 'Your Ring-bearer gains Stealth — the enemy can’t attack or target it until it acts.'),
        tier(2, 'Loot on attack', 'Whenever your Ring-bearer attacks, loot: draw a card, then discard a card.'),
        tier(3, 'Deathtouch & +1/+1', 'Your Ring-bearer gains Deathtouch and a permanent +1/+1.'),
        tier(4, 'Corruption', 'Whenever your Ring-bearer damages a hero, each opponent loses 3 life.'))),
    h('section', { class: 'lp-tier' },
      h('div', { class: 'lp-tier-head' }, h('h2', null, 'Cards that tempt you'),
        h('p', { class: 'muted' }, 'The One Ring tempts you when it’s played, tapped, or at the start of your turn (depending on the card). Draft ', h('b', null, 'The One Ring'), ' in the ', h('a', { href: '#/middle-earth' }, 'Lorequest: Middle-earth'), ' run, or wield the collectible ', h('b', null, 'Sauron, Lord of the Rings'), ' in your own deck.')),
      h('div', { class: 'card-grid size-small' }, ...temptCards.map(faceOf))));
}

// ── Lorequest: Multiverse (Marvel, WIN-PARITY) ──
function mvDeckCards(cards, ch) {
  return cards.filter(c => c.mvDeck === ch && !c.token)
    .sort((a, b) => ((b.rarity === 'legendary') - (a.rarity === 'legendary'))
      || Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name)));
}
function mvTile(ch, deck, clsName, pw, colors) {
  const canvas = CardArt.drawCardFace(lqSig(deck));
  const img = h('img', { class: 'wiki-face', src: canvas.toDataURL(), alt: ch, loading: 'lazy' });
  return h('a', { class: 'wiki-card lq-tile', href: '#/multiverse/' + lqSlug(ch), title: pw ? `${pw.name}: ${pw.text}` : ch },
    img,
    h('div', { class: 'lq-name' }, ch),
    h('div', { class: 'lq-sub' }, colorPips(colors), h('span', { class: 'lq-cls' }, clsName)));
}
async function multiverseView() {
  content.replaceChildren(h('h1', null, 'Lorequest: Multiverse'), h('p', { class: 'muted' }, 'Loading decks…'));
  let MV, classes, cards;
  try { [MV, classes, cards] = await Promise.all([loadMultiverse(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Lorequest: Multiverse'), h('p', { class: 'muted' }, 'Could not load the Multiverse data.')); }
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'multiverse') return;
  const clsName = id => (classes.find(c => c.id === id)?.name) || titleCase((id || '').replace(/_/g, ' '));
  const heroes = [...MV.HEROES, ...MV.SECRET_HEROES];
  const allChars = [...heroes, ...MV.ENEMIES];
  const decks = {}; for (const ch of allChars) decks[ch] = mvDeckCards(cards, ch);
  await CardArt.preloadArt(allChars.map(ch => lqSig(decks[ch])?.id).filter(Boolean));
  const group = (title, blurb, names) => h('section', { class: 'lp-tier' },
    h('div', { class: 'lp-tier-head' },
      h('h2', null, title, ' ', h('span', { class: 'num' }, '(' + names.length + ')')),
      h('p', { class: 'muted' }, blurb)),
    h('div', { class: 'card-grid size-small' },
      ...names.map(ch => mvTile(ch, decks[ch], clsName(MV.classOf(ch)), MV.powerOf(ch), MV.colorsOf(ch)))));
  const totalCards = Object.values(decks).reduce((n, d) => n + d.length, 0);
  // Multiverse-specific treasures — neutral rewards drafted at milestone wins (2/5/8/11)
  const treasures = cards.filter(c => c.mvTreasure).sort((a, b) => Number(a.cost || 0) - Number(b.cost || 0) || String(a.name).localeCompare(String(b.name)));
  await CardArt.preloadArt(treasures.map(CardArt.artIdOf));
  const treasureSection = h('section', { class: 'lp-tier' },
    h('div', { class: 'lp-tier-head' },
      h('h2', null, 'Treasures', ' ', h('span', { class: 'num' }, '(' + treasures.length + ')')),
      h('p', { class: 'muted' }, 'Powerful neutral treasures drafted at milestone wins (2/5/8/11), alongside the shared treasure pool. Iconic MARVEL relics, vehicles & tech — and the enemy draws from the same pool at parity.')),
    h('div', { class: 'card-grid size-small' },
      ...treasures.map(c => { const canvas = CardArt.drawCardFace(c); return h('div', { class: 'wiki-card' }, h('img', { class: 'wiki-face', src: canvas.toDataURL(), alt: c.name, loading: 'lazy', title: c.description || c.name }), h('div', { class: 'lq-name' }, c.name)); })));
  content.replaceChildren(
    h('div', { class: 'gallery-heading' },
      h('div', null, h('h1', null, 'Lorequest: Multiverse'),
        h('p', { class: 'muted' }, 'A dungeon run built from the MARVEL Magic: The Gathering set art (Spider-Man & Marvel Super Heroes). Pick a Marvel hero — a ', h('strong', null, '10-card'), ' starter deck with a unique hero power — and climb to 12 wins or 3 losses. Unlike the other Lorequest runs, Multiverse ', h('strong', null, 'returns to WIN-PARITY'), ': there is no spoils draft — every win YOU pick a class bucket (+ a treasure at wins 2/5/8/11), and the next villain is regenerated to hold the ', h('em', null, 'exact same'), ' bucket & treasure count you do, layered on its own 10-card base. So the enemy always scales with your loot. Tap one to see its cards.')),
      h('div', { class: 'result-count' }, allChars.length, h('span', null, ' decks · ' + totalCards + ' base cards · ' + treasures.length + ' treasures'))),
    group('Heroes — Earth’s Mightiest', '11 heroes (Silver Surfer is a secret, unlocked by clearing a full run). Each is a 10-card singleton starter you grow via buckets & treasures.', heroes),
    group('Street-Level — Rogues’ Gallery', 'Your first eight fights (wins 0–7). The classic Spider-Man rogues and street villains.', MV.ENEMY_RUNGS.STREET),
    group('Masterminds', 'The bigger threats (wins 8–10) — Doom, Loki, Kang, Abomination.', MV.ENEMY_RUNGS.MASTERMIND),
    group('Cosmic Threat — Final Boss', 'The 12th-win final boss — Thanos and Galactus rotate for replay variety.', MV.ENEMY_RUNGS.COSMIC),
    treasureSection);
}
async function multiverseDeckDetail(slug) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading deck…'));
  let MV, classes, cards;
  try { [MV, classes, cards] = await Promise.all([loadMultiverse(), loadClasses(), loadCards(), loadCardart()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Multiverse Deck'), h('p', { class: 'muted' }, 'Could not load the Multiverse data.')); }
  const allChars = [...MV.HEROES, ...MV.SECRET_HEROES, ...MV.ENEMIES];
  const ch = allChars.find(x => lqSlug(x) === slug);
  if (!ch) return content.replaceChildren(h('h1', null, 'Deck not found'),
    h('p', null, h('a', { href: '#/multiverse' }, '← Back to Lorequest: Multiverse')));
  const deck = mvDeckCards(cards, ch);
  if ((location.hash.slice(1).split('?')[0].split('/').filter(Boolean))[0] !== 'multiverse') return;
  const byId = {}; for (const c of cards) byId[c.id] = c;
  await CardArt.preloadArt(deck.map(CardArt.artIdOf));
  const face = CardArt.drawCardFace(lqSig(deck)); face.className = 'wiki-face-big';
  const grid = await deckGrid(deck.map(c => c.id), byId);
  const clsName = (classes.find(c => c.id === MV.classOf(ch))?.name) || titleCase(MV.classOf(ch).replace(/_/g, ' '));
  const isEnemy = MV.isEnemy(ch);
  const secret = MV.SECRET_HEROES.includes(ch);
  const pw = MV.powerOf(ch);
  const rung = !isEnemy ? null
    : MV.ENEMY_RUNGS.STREET.includes(ch) ? 'Street-Level' : MV.ENEMY_RUNGS.MASTERMIND.includes(ch) ? 'Mastermind' : 'Cosmic Threat';
  content.replaceChildren(
    h('p', { class: 'lp-back' }, h('a', { href: '#/multiverse' }, '← All Multiverse decks')),
    h('div', { class: 'lp-detail-head' },
      h('div', { class: 'lp-detail-face' }, face),
      h('div', { class: 'lp-detail-info' },
        h('h1', null, ch),
        h('div', { class: 'lp-detail-meta' },
          colorPips(MV.colorsOf(ch)),
          h('span', { class: 'lq-cls' }, clsName),
          isEnemy ? h('span', { class: 'lq-cls' }, rung) : null,
          h('span', { class: 'lp-count' }, deck.length + '-card base deck')),
        pw ? h('p', { class: 'muted' }, h('strong', null, 'Hero Power — ' + pw.name + ': '), pw.text) : null,
        h('p', { class: 'muted' }, isEnemy
          ? `A villain faced as you climb. Its 10-card base is shown here; at WIN-PARITY it also fields one class bucket per win you hold plus a treasure per milestone — so it always matches your loot.`
          : (secret ? `A secret hero, unlocked by clearing a full run (12 wins). Its loot buckets come from the ${clsName} class.`
            : `One of the 10 heroes offered at the start of a run. You grow this 10-card deck via a class bucket each win (+ a treasure at wins 2/5/8/11). Its loot buckets come from the ${clsName} class.`)))),
    h('h2', null, 'Base deck ', h('span', { class: 'num' }, '(' + deck.length + ' cards)')),
    cardSizeControl(grid), grid);
}

// ---- Arena: the pure-draft run (rules page; heroes/pool shared with Duels) ----
async function arenaView() {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading arena…'));
  let Du, classes;
  try { [Du, classes] = await Promise.all([loadDuels(), loadClasses()]); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Arena'), h('p', { class: 'muted' }, 'Could not load the duels data.')); }
  const clsName = id => (classes.find(c => c.id === id)?.name) || titleCase(id);
  const heroCards = Du.HEROES.map(hero => h('a', {
    class: 'wiki-card', href: '#/duels/hero/' + hero.id, title: hero.flavor,
    style: 'display:flex;flex-direction:column;align-items:center;gap:6px;width:120px;text-decoration:none;',
  },
    duelsPortrait(hero.id, 88),
    h('div', { style: 'font-weight:bold;text-align:center;font-size:17px;' }, hero.name),
    h('div', { class: 'muted', style: 'font-size:15px;' }, Du.classChoicesOf(hero)
      ? `choose 1 of ${Du.classChoicesOf(hero).length} classes`
      : Du.classesOf(hero).map(clsName).join(' / '))));
  content.replaceChildren(
    h('h1', null, 'Arena'),
    h('p', null, 'The pure draft gauntlet: pick a hero, draft a 30-card deck one pick at a time (1 of 3 per pick, ',
      'rarity-weighted from your classes), then run it against auto-drafted rivals until 3 losses. ',
      '12 wins is a flawless run.'),
    h('p', { class: 'muted' }, 'Unlike ', h('a', { href: '#/duels' }, 'Duels'),
      ', your deck is FIXED at the drafted 30 — no loot buckets, treasures, or passives between fights. ',
      'Rivals draft the same way you do, so every game is decks-even. Runs post to the in-game leaderboard.'),
    h('h2', null, 'Heroes ', h('span', { class: 'num' }, '(' + Du.HEROES.length + ')')),
    h('p', { class: 'muted' }, 'The hero roster and draft pool are shared with Duels — hero pages list each one’s powers and classes.'),
    h('div', { style: 'display:flex;flex-wrap:wrap;gap:14px;' }, ...heroCards));
}

// ---------- Controls: keyboard, touch, and controller (Plans/CONTROLLER_SUPPORT_PLAN.md) ----------
function controlsView() {
  const table = (head, rows) => h('table', null,
    h('thead', null, h('tr', null, ...head.map(c => h('th', null, c)))),
    h('tbody', null, ...rows.map(r => h('tr', null, ...r.map(c => h('td', null, c))))));
  const section = (title, sub, ...kids) => h('section', { class: 'lp-tier' },
    h('div', { class: 'lp-tier-head' }, h('h2', null, title), sub ? h('p', { class: 'muted' }, sub) : null), ...kids);
  content.replaceChildren(
    h('h1', null, 'Controls'),
    h('p', { class: 'muted' }, 'Every mode plays with a keyboard, a mouse or touch, or a game controller. ',
      h('b', null, 'Controller play is for everyone, signed in or not.'),
      ' The standard layout is Nintendo-style: the RIGHT face button confirms and the BOTTOM one cancels. On a Switch pad that reads A / B; on Xbox, B / A; on PlayStation, ○ / ✕. Switch to the Xbox layout, remap any button, or turn rumble on in the overworld under OPTIONS → CONTROLS (the setting applies everywhere).'),
    section('Keyboard', 'The site-wide keyboard map (site/input.js): every key is a controller button, matched by its position on the keyboard, so Shift and Caps Lock never change it. Being rolled out game by game; the main page, the Games switcher and Battlecards use it now.',
      table(['Key', 'Controller button', 'Usual meaning'], [
        ['Arrows / W A S D', 'D-pad / left stick', 'Move the character or the cursor'],
        ['Z', 'A (confirm)', 'Talk, select, play'],
        ['X', 'B (cancel)', 'Back, close'],
        ['C', 'X (top face)', 'Game-specific (bag, sell, sort…)'],
        ['V', 'Y (left face)', 'Game-specific (bike, inspect…)'],
        ['Q / E', 'L / R', 'Previous / next tab or page'],
        ['Enter', 'Start', 'Menu (on a plain page: open the focused link)'],
        ['Backspace', 'Select', 'Party, deck view, map'],
        ['` (backquote), or hold Esc', 'Start + Select together', 'Open the Games switcher'],
      ]),
      h('p', { class: 'muted' }, 'Typing never moves anything: while a text box, a dropdown or the on-screen keyboard has focus, the keys are just keys. A quick tap of Esc keeps each game’s own meaning (back, pause, options); Tab still moves between buttons.')),
    section('Games switcher', 'One overlay on every page: Home and every game, with no mouse needed.',
      table(['How', 'Opens it'], [
        ['Keyboard', '` (the key left of 1), or hold Esc for about half a second'],
        ['Controller', 'Start and Select together (each on its own keeps its in-game meaning)'],
        ['Touch / mouse', 'The ⚙️ button (top corner; in MicaSurvivor also in the pause menu)'],
      ]),
      h('p', { class: 'muted' }, 'Inside it: arrows / WASD / d-pad move, Z / Enter / A open, X / Esc / B close, or tap. Leaving something that can’t be saved asks first: a live PvP match (it counts as a loss), a Micatro Multiplayer match (a forfeit), a MicaSurvivor run (the run is lost), a Battle Frontier streak, coins already bet. It won’t open during an overworld cutscene. The overworld saves your position before you go.')),
    section('Scoundrel, Pair of Pears and PokéChess', 'Keyboard and controller give the same actions; a gold reticle (a cursor in PokéChess) shows the focus, and the hint bar shows the keys or buttons you are using.',
      table(['Key', 'Button', 'Scoundrel', 'Pair of Pears', 'PokéChess'], [
        ['Arrows / W A S D', 'D-pad', 'Move the reticle', 'Move the reticle', 'Move the cursor'],
        ['Z', 'A', 'Pick (in a fight: Weapon)', 'Flip / pick (Enter, Space too)', 'Pick a piece / square (Enter too)'],
        ['X / Esc', 'B', 'Back, cancel the fight choice', 'Back, put a held charm down', 'Let go of the piece'],
        ['C', 'X', 'Fight bare-handed (B too)', 'Sell the held charm', '—'],
        ['V', 'Y', 'Run! (Space too)', 'Continue / next level (N too)', '—'],
        ['Enter', 'Start', 'Pick / descend (Start: Options)', 'Pick (Start: Options; O too)', 'Pick'],
        ['Backspace', 'Select', '—', '—', 'Leave to the overworld'],
        ['1–4, R', '—', 'Pick a room card, new run', '—', '—'],
      ])),
    section('Pages', 'The main page, the wiki, News, Learn, Report a bug, Log in, Profile, your Bag and Monsters: arrows / WASD / d-pad move a gold ring over the links and buttons, Z / Enter / A opens, X / Esc / B goes back; Z on a text box puts the cursor there (Esc leaves it), on a controller it opens the on-screen keyboard.'),
    section('Overworld and Pokémon battles', 'A key and its button do the same thing on every screen: walking, menus, battles, the PC, dialogs and the minigames. The hint bar at the bottom names the keys, or the buttons of the pad you are holding.',
      table(['Key', 'Button', 'Roaming', 'Menus and battles'], [
        ['Arrows / W A S D', 'Stick / D-pad', 'Walk', 'Move the cursor (held = scroll)'],
        ['Z', 'Right face (confirm)', 'Talk / interact', 'Select'],
        ['X (or a tap of Esc)', 'Bottom face (cancel)', 'Hold to run (Shift runs too)', 'Back; “no” in a yes/no question'],
        ['Enter', 'Start', 'Start menu (its GAMES row opens the Games switcher)', '—'],
        ['Backspace', 'Select', 'Party', 'PC: release · Pokédex: grid view'],
        ['C', 'Top face', 'Bag', 'PC: switch side · Pokédex: caught filter · Shop: buy ↔ sell · Battle move list: Mega Evolve'],
        ['V', 'Left face (context)', 'Bike', 'Battle: throw last ball / swap moves · PC: sort · Party: take item · Summary: make lead · Pokédex: type filter · Trainer card: share'],
        ['Q / E', 'LB / RB', '—', 'Page left / right (PC boxes, Pokédex regions, town map)'],
      ]),
      h('p', { class: 'muted' }, 'Still there as shortcuts: P party, B bag, F PC search, R re-throw a ball, M Mega Evolve, T / G Pokédex filters and grid; OPTIONS → CONTROLS rebinds them. S, C and V lost their old letter meanings (S moves down now). Minigames (card flip, slots, the Unown puzzle, the berry blender, contests, Voltorb Flip) take the same keys and buttons, and on a phone you tap the screen itself: a puzzle slot, a bet square, a move, a berry, or anywhere for A.')),
    section('Battlecards menus and screens', 'The hub, lobbies, run-mode screens and maps, pop-ups (mulligan, discover, discard, choose-one, venture), the deck builder, gallery, packs, replays, the boards and /collection/.',
      table(['Key', 'Button', 'Action'], [
        ['Arrows / W A S D', 'Stick / D-pad', 'Move focus to the nearest button, card or field'],
        ['Z (or Enter)', 'Right face (confirm)', 'Activate. A text field: type into it (a controller opens the on-screen keyboard); a dropdown cycles its options'],
        ['X (or Esc)', 'Bottom face (cancel)', 'Close what is open (a card page, a picker); with nothing open, back'],
        ['V', 'Left face (context)', 'Read the focused card: its rules text (deck builder / gallery: its card page; packs: the revealed cards in turn; collection: show / hide)'],
        ['Q / E (PageUp / PageDown)', 'LB / RB', 'Page left / right, the next board, replay steps'],
        ['Z / Space', 'Start', 'Open a pack and turn its cards; play / pause a replay'],
      ])),
    section('Battlecards match board', 'A gold reticle marks the focused card; while targeting it turns red and the arrow follows it. The hint bar names the keys or the buttons of what you are using.',
      table(['Key', 'Button', 'Action'], [
        ['Arrows / W A S D', 'Stick / D-pad', 'Move between cards in your hand, both boards, the heroes, your hero power, and the End Turn / Log buttons'],
        ['Q / E', 'LB / RB', 'Jump between your hand, your side, the enemy side, and the buttons (starting on End Turn)'],
        ['Z', 'Right face (confirm)', 'Play a hand card (creatures then pick a board slot with ← →), arm an attack, pick the target, use your hero power, or press the focused button (End Turn, Log)'],
        ['X', 'Bottom face (cancel)', 'Back out of placing or targeting (focus returns to the card)'],
        ['V', 'Left face (context)', 'Read the focused card in the large focus view (← → / Q E step through the cards beside it; X closes). Z on a card you cannot act on opens it too'],
        ['C', 'Top face (secondary)', 'The game log'],
        ['Enter', 'Start', 'Menu: game log, auto-pass, sound, concede, Leave (opens the Games switcher). While placing or targeting, Enter confirms like Z'],
        ['—', 'Game log', 'Card names are links: confirm on one to read the card. Right stick scrolls; cancel closes'],
      ])),
    section('Typing on a controller', 'Nicknames, friend codes, searches and pasted deck or replay codes use the on-screen keyboard.',
      table(['Button', 'Action'], [
        ['D-pad', 'Move over the keys'],
        ['Right face', 'Type the focused key'],
        ['Bottom face', 'Delete (on an empty field: close)'],
        ['Start', 'OK'],
        ['Top face / left face', 'Space / Shift'],
      ])));
}

// ---------- Pokermon jokers not in the game yet (#/pokermon-jokers) ----------
// Every canonical Pokémon (National Dex 1-1025) with no joker in Pokermon, Nacho's Pokermon Dip or Sonfive's Pokermon+
// (data/pokermon_jokers.json, from tools/micatro/gen_designwiki_pokermon_jokers.mjs): its card art (+ Shiny) — upstream
// Pokermon 3.9.1's own card wherever its sprite table draws the species (art.source 'upstream'), else composed (the proper
// Pokermon frame + the overworld battle sprite; 'composed'), labelled on the card page —, its Pokermon type, stage, evolution line and a rarity /
// cost guess by upstream's conventions. The ability is blank on purpose: the owner designs it. The signed-in owner
// (mgibbie) gets a "Submit design" box on each card, filing into the server's joker-design inbox (joker-design-add ->
// D1 owner_todo:jokers; "do the joker design list" in CLAUDE.md), and sees the designs already filed for it. Everyone
// else sees neither box nor designs (and the server refuses them too). Filters live in the hash (?gen= ?type= ?q=).
const PJ = '#/pokermon-jokers';
const PJ_COLOURS = { Grass: '#289830', Fire: '#f81020', Water: '#38b8f8', Lightning: '#f8f800', Psychic: '#c135ff', Fighting: '#b85838', Colorless: '#c8c0f8', Dark: '#0086a5', Metal: '#888080', Fairy: '#ff3db6', Dragon: '#c8a800', Earth: '#e97333' };
const PJ_DARK_TEXT = new Set(['Lightning', 'Colorless', 'Dragon']); // (as Pokermon's own badges: dark text on the light colours)
const PJ_RARITIES = ['Common', 'Uncommon', 'Rare', 'Legendary', 'Safari'];
let pjData = null;
const loadPokermonJokers = () => pjData || (pjData = fetch('data/pokermon_jokers.json' + CB)
  .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
  .catch(e => { pjData = null; throw e; }));
const pjOn = (...seg) => { const p = location.hash.slice(1).split('?')[0].split('/').filter(Boolean); return p[0] === 'pokermon-jokers' && seg.every((s, i) => (p[i + 1] || '') === s) && p.length === seg.length + 1; };
const pjIsOwner = () => {
  let cached = null;
  try { cached = JSON.parse(localStorage.getItem('magepunk_mp_state_v1') || 'null'); } catch (e) { /* no login */ }
  return cached?.username === 'mgibbie';
};
const pjDexLabel = n => n < 0 ? 'Fakemon ' + n : '#' + String(n).padStart(4, '0');
const pjBadge = t => h('span', { class: 'pj-ptype', style: 'background:' + (PJ_COLOURS[t] || '#888') + ';color:' + (PJ_DARK_TEXT.has(t) ? '#1c2230' : '#fff') }, t);
/** The card page's art-source label (art.source: 'upstream' = Pokermon 3.9.1's own card, 'composed' = ours). */
const PJ_ART_LABEL = { upstream: 'Art: Pokermon upstream', composed: 'Art: composed (no upstream card yet)' };
const pjImg = (src, alt, cls) => h('img', { class: cls || 'pj-art', src, alt, loading: 'lazy', width: '142', height: '190' });
/** The owner's filed designs (all, or one species'); [] for anyone else. */
async function pjFetchDesigns(dex) {
  if (!pjIsOwner()) return [];
  const MP = await import('/battlecards/mpmode.js');
  const r = await MP.call('joker-design-list', dex == null ? {} : { dex });
  if (r.error) throw new Error(r.error);
  return r.designs || [];
}

async function pokermonJokersView() {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading…'));
  let D;
  try { D = await loadPokermonJokers(); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Pokermon jokers not in the game yet'), h('p', { class: 'muted' }, 'Could not load the list.')); }
  if (!pjOn()) return;
  const species = [...D.species, ...(D.fakemon || [])];
  const P = new URLSearchParams(location.hash.split('?')[1] || '');
  const st = { gen: P.get('gen') || '', type: P.get('type') || '', q: P.get('q') || '' };
  const c = D.counts;
  const typeCount = {};
  for (const s of species) typeCount[s.ptype] = (typeCount[s.ptype] || 0) + 1;
  const genSel = h('select', { class: 'pj-sel', id: 'pjGen', 'aria-label': 'Generation' },
    h('option', { value: '' }, 'All generations'),
    Object.entries(c.byGen).filter(([, n]) => n).map(([g, n]) => h('option', { value: g }, 'Generation ' + g + ' (' + n + ')')),
    D.fakemon?.length ? h('option', { value: '0' }, 'Fakemon (' + D.fakemon.length + ')') : null);
  const typeSel = h('select', { class: 'pj-sel', id: 'pjType', 'aria-label': 'Pokermon type' },
    h('option', { value: '' }, 'All types'),
    Object.keys(PJ_COLOURS).filter(t => typeCount[t]).map(t => h('option', { value: t }, t + ' (' + typeCount[t] + ')')));
  const qIn = h('input', { type: 'search', class: 'pj-q', id: 'pjQ', placeholder: 'Search a name or dex number', autocomplete: 'off', 'aria-label': 'Search' });
  genSel.value = st.gen; typeSel.value = st.type; qIn.value = st.q;
  const shown = h('span', { class: 'muted pj-shown' });
  const body = h('div', { class: 'pj-body' });
  let designs = new Map(); // dex -> how many designs the owner filed (owner only)
  const render = () => {
    const qs = new URLSearchParams();
    if (st.gen) qs.set('gen', st.gen);
    if (st.type) qs.set('type', st.type);
    if (st.q) qs.set('q', st.q);
    const target = PJ + (qs.toString() ? '?' + qs : '');
    if (location.hash !== target) history.replaceState(null, '', target);
    const nq = norm(st.q), qDex = /^#?-?\d+$/.test(st.q.trim()) ? +st.q.trim().replace('#', '') : null;
    const list = species.filter(s => (!st.gen || String(s.gen) === st.gen) && (!st.type || s.ptype === st.type)
      && (!nq || (qDex != null ? s.dex === qDex : norm(s.name).includes(nq))));
    shown.textContent = list.length === species.length ? '' : list.length + ' shown';
    const byGen = new Map();
    for (const s of list) { if (!byGen.has(s.gen)) byGen.set(s.gen, []); byGen.get(s.gen).push(s); }
    body.replaceChildren(...(list.length ? [...byGen.entries()].map(([g, ss]) => h('section', { class: 'pj-gen', 'data-gen': g },
      h('h2', null, g === 0 ? 'Overworld Fakemon' : 'Generation ' + g, ' ', h('span', { class: 'num' }, '(' + ss.length + ')')),
      h('div', { class: 'pj-grid' }, ss.map(s => h('a', { class: 'pj-tile', href: PJ + '/' + s.dex, 'data-dex': s.dex, 'data-ptype': s.ptype },
        pjImg(s.art.normal + CB, s.name),
        h('span', { class: 'pj-name' }, s.name),
        h('span', { class: 'pj-meta' }, h('span', { class: 'pj-dex' }, pjDexLabel(s.dex)), pjBadge(s.ptype)),
        h('span', { class: 'pj-stage muted' }, s.stageLabel),
        designs.get(s.dex) ? h('span', { class: 'pj-designed', title: 'designs you filed' }, '✎ ' + designs.get(s.dex)) : null)))))
      : [h('p', { class: 'muted' }, 'No species match.')]));
  };
  genSel.onchange = () => { st.gen = genSel.value; render(); };
  typeSel.onchange = () => { st.type = typeSel.value; render(); };
  let qt = null;
  qIn.oninput = () => { clearTimeout(qt); qt = setTimeout(() => { st.q = qIn.value.trim(); render(); }, 120); };
  const bm = c.byMod;
  // (Gen 9 batch 4, 2026-11-03: every canonical species has a joker — the list is empty, so the page says so instead of an empty grid)
  if (!c.missing && !(D.fakemon || []).length) {
    return content.replaceChildren(h('div', { class: 'pj-head pj-done' },
      h('h1', null, 'Pokermon jokers not in the game yet ', h('span', { class: 'num' }, '(0)')),
      h('p', null, 'All ' + c.dex + ' canonical Pokémon have a joker in ', h('a', { href: '#/micatro-mods/mod/pokermon' }, 'Pokermon'),
        ' (' + bm.pokermon.species + ' species), ', h('a', { href: '#/micatro-mods/mod/nacho' }, 'Nacho’s Pokermon Dip'), ' (' + bm.nacho.species + ') or ',
        h('a', { href: '#/micatro-mods/mod/pokermonplus' }, 'Sonfive’s Pokermon+'), ' (' + bm.pokermonplus.species + '). Nothing is left to design here.')));
  }
  content.replaceChildren(
    h('div', { class: 'pj-head' },
      h('h1', null, 'Pokermon jokers not in the game yet ', h('span', { class: 'num' }, '(' + species.length + ')')),
      h('p', null, c.missing + ' of the ' + c.dex + ' canonical Pokémon have no joker in ', h('a', { href: '#/micatro-mods/mod/pokermon' }, 'Pokermon'),
        ' (' + bm.pokermon.species + ' species), ', h('a', { href: '#/micatro-mods/mod/nacho' }, 'Nacho’s Pokermon Dip'), ' (' + bm.nacho.species + ') or ',
        h('a', { href: '#/micatro-mods/mod/pokermonplus' }, 'Sonfive’s Pokermon+'), ' (' + bm.pokermonplus.species + ') yet — ' + c.covered + ' are covered. ',
        (!c.missing ? 'All canonical species are covered. Fakemon cards use the overworld battle sprites on composed Pokermon frames. '
          : c.art && !c.art.composed ? 'Every canonical card below is Pokermon’s own: upstream already draws all of them (' + c.art.upstream + '), it just has no joker for them yet. '
          : 'Each card below is Pokermon’s own where upstream already draws it (' + ((c.art && c.art.upstream) || 0) + '); the rest (' + ((c.art && c.art.composed) || 0) + ') are composed the way Pokermon draws its own: the frame for its Pokermon type and stage, a scene from its family or type, and its battle sprite. '),
        'Type, stage and a rarity guess follow Pokermon’s conventions; the ability is still to be designed. The list also includes ' + (D.fakemon || []).length + ' overworld Fakemon; their negative IDs are internal identifiers, not National Dex numbers.'),
      pjIsOwner() ? h('p', { class: 'pj-ownernote' }, 'Owner: open a card to submit a design for it. Designs go to the joker design list.') : null),
    h('div', { class: 'pj-filters' }, genSel, typeSel, qIn, shown),
    body);
  render();
  if (pjIsOwner()) {
    pjFetchDesigns().then(list => {
      designs = new Map();
      for (const d of list) designs.set(d.dex, (designs.get(d.dex) || 0) + 1);
      if (designs.size && pjOn()) render();
    }).catch(() => { /* offline: no markers */ });
  }
}

async function pokermonJokerDetail(id) {
  content.replaceChildren(h('p', { class: 'muted' }, 'Loading…'));
  let D;
  try { D = await loadPokermonJokers(); }
  catch (e) { return content.replaceChildren(h('h1', null, 'Pokermon joker'), h('p', { class: 'muted' }, 'Could not load the list.')); }
  if (!pjOn(id)) return;
  const s = [...D.species, ...(D.fakemon || [])].find(x => String(x.dex) === String(id));
  const back = h('p', { class: 'lp-back' }, h('a', { href: PJ }, '← Pokermon jokers not in the game yet'));
  if (!s) return content.replaceChildren(back, h('h1', null, 'Not on the list'), h('p', { class: 'muted' }, 'That Pokémon already has a joker, or is not a canonical species.'));
  let shiny = false;
  const art = pjImg(s.art.normal + CB, s.name, 'pj-art pj-art-big');
  const flip = h('button', { type: 'button', class: 'pj-flip bal-btn bal-purple bal-sm' }, 'Show Shiny');
  flip.onclick = () => { shiny = !shiny; art.src = (shiny ? s.art.shiny : s.art.normal) + CB; flip.textContent = shiny ? 'Show normal' : 'Show Shiny'; };
  const missing = new Set([...D.species, ...(D.fakemon || [])].map(x => x.dex));
  const lineEl = h('ol', { class: 'pj-line' }, s.line.map(l => h('li', { class: l.dex === s.dex ? 'cur' : null },
    l.dex === s.dex ? h('b', null, l.name)
      : missing.has(l.dex) ? h('a', { href: PJ + '/' + l.dex }, l.name)
        : l.joker ? h('a', { href: '#/micatro-mods/jokers?item=' + encodeURIComponent(l.joker), title: 'already a joker' }, l.name, ' ✓') : h('span', null, l.name))));
  const pk = DB.pokemon && DB.pokemon[s.key];
  const row = (k, ...v) => h('tr', null, h('th', null, k), h('td', null, ...v));
  content.replaceChildren(
    back,
    h('div', { class: 'pj-page' },
      h('div', { class: 'pj-page-art' }, art, flip,
        PJ_ART_LABEL[s.art.source] ? h('span', { class: 'pj-artsrc pj-artsrc-' + s.art.source, 'data-source': s.art.source }, PJ_ART_LABEL[s.art.source]) : null),
      h('div', { class: 'pj-page-info' },
        h('h1', null, s.name, ' ', h('span', { class: 'num' }, pjDexLabel(s.dex))),
        h('table', { class: 'pj-facts' },
          row('Pokermon type', pjBadge(s.ptype), h('span', { class: 'muted pj-typesrc', 'data-source': s.type_source || 'mapping' },
            (s.type_source === 'art' ? ' as its card shows (' : s.type_source === 'override' ? ' selected for this card; overworld type (' : ' from the mapping (') + s.types.join(' / ') + ')')),
          row('Stage', s.stageLabel),
          row('Evolution line', s.line.length > 1 ? lineEl : h('span', { class: 'muted' }, 'Does not evolve')),
          row('Rarity (guess)', s.rarityLabel),
          row('Cost (guess)', s.cost != null ? '$' + s.cost : '—'),
          row(s.dex < 0 ? 'Source' : 'Generation', s.dex < 0 ? ({ cap: 'Create-A-Pokémon', uranium: 'Pokémon Uranium', ransei: 'Radical Ransei' }[s.source] || 'Overworld Fakemon') : String(s.gen)),
          row('Pokédex', pk ? h('a', { href: '#/pokemon/' + s.key }, s.name + '’s Pokédex page') : h('span', { class: 'muted' }, '—'))),
        h('h2', null, 'Ability'),
        h('p', { class: 'pj-ability muted' }, 'Not designed yet.'),
        s.art.recipe ? h('p', { class: 'pj-recipe muted' }, s.art.recipe.upstream ? 'Art: ' + s.art.recipe.upstream + '.'
          : 'Art: ' + s.art.recipe.frame + '; ' + s.art.recipe.background + '; battle sprite ' + s.art.recipe.sprite + '.') : null)),
    ...[pjDesignBox(s)].filter(Boolean)); // (replaceChildren would print a null)
}

// ---------- owner-only "Submit design" box (a joker design -> the server's joker-design inbox) ----------
// For the mgibbie account only (cached login, as ownerTodoBox; the server re-checks the token on every call).
function pjDesignBox(s) {
  if (!pjIsOwner()) return null;
  const ability = h('textarea', { class: 'todo-text', id: 'pjAbility', rows: '4', maxlength: '2000', placeholder: 'What does ' + s.name + ' do? e.g. “+4 Mult for each Spade played; evolves after 5 rounds”' });
  const rarity = h('select', { class: 'pj-sel', id: 'pjRarity', 'aria-label': 'Rarity' }, PJ_RARITIES.map(r => h('option', { value: r }, r)));
  rarity.value = PJ_RARITIES.includes(s.rarityLabel) ? s.rarityLabel : 'Common';
  const cost = h('input', { class: 'pj-cost', id: 'pjCost', type: 'number', min: '0', max: '99', step: '1', inputmode: 'numeric', placeholder: s.cost != null ? String(s.cost) : '', 'aria-label': 'Cost' });
  const notes = h('textarea', { class: 'todo-text', id: 'pjNotes', rows: '2', maxlength: '2000', placeholder: 'Notes (optional): evolution, Shiny, art…' });
  const msg = h('span', { class: 'muted pj-msg', role: 'status' });
  const btn = h('button', { type: 'button', class: 'todo-submit bal-btn bal-green', id: 'pjSubmit' }, 'Submit design');
  const prev = h('div', { class: 'pj-prev' });
  const showPrev = list => {
    prev.replaceChildren(...(list.length ? [h('h3', null, 'Filed designs for ' + s.name + ' (' + list.length + ')'),
      ...list.slice().reverse().map(d => h('div', { class: 'pj-design', 'data-ts': d.ts },
        h('div', { class: 'pj-design-meta muted' }, new Date(d.ts).toLocaleString(), d.rarity ? ' · ' + d.rarity : '', d.cost != null ? ' · $' + d.cost : ''),
        h('div', { class: 'pj-design-text' }, d.ability),
        d.notes ? h('div', { class: 'pj-design-notes muted' }, d.notes) : null))] : []));
  };
  const loadPrev = () => pjFetchDesigns(s.dex).then(showPrev).catch(e => { prev.replaceChildren(h('p', { class: 'muted' }, 'Could not load the filed designs: ' + String(e.message || e).slice(0, 60))); });
  btn.addEventListener('click', async () => {
    const text = ability.value.trim();
    if (!text) { msg.textContent = 'write the ability first'; return; }
    btn.disabled = true;
    msg.textContent = 'filing…';
    try {
      const MP = await import('/battlecards/mpmode.js');
      const r = await MP.call('joker-design-add', { dex: s.dex, name: s.name, ability: text, rarity: rarity.value, cost: cost.value.trim(), notes: notes.value.trim() });
      if (r.error) throw new Error(r.error);
      ability.value = ''; notes.value = ''; cost.value = '';
      msg.textContent = `filed ✓ (${r.count} design${r.count === 1 ? '' : 's'} in the joker design list)`;
      loadPrev();
    } catch (e) {
      msg.textContent = 'failed: ' + String(e.message || e).slice(0, 80);
    }
    btn.disabled = false;
  });
  loadPrev();
  return h('div', { class: 'owner-todo pj-owner' },
    h('h2', null, 'Submit design', h('span', { class: 'muted', style: 'font-size:16px;margin-left:8px;' }, 'owner only — files to the joker design list')),
    h('label', { class: 'pj-label', for: 'pjAbility' }, 'Ability'), ability,
    h('div', { class: 'pj-row' },
      h('label', { class: 'pj-label' }, 'Rarity ', rarity),
      h('label', { class: 'pj-label' }, 'Cost $', cost)),
    h('label', { class: 'pj-label', for: 'pjNotes' }, 'Notes'), notes,
    h('div', { class: 'pj-row' }, btn, msg),
    prev);
}

function route() {
  const rawHash = location.hash.slice(1) || '/';
  const hash = rawHash.split('?')[0];
  const parts = hash.split('/').filter(Boolean);
  // a link to this exact page wins; otherwise the section's top link lights up (#/cards/x -> Card Gallery)
  const navLinks = [...document.querySelectorAll('#sidebar a')];
  const has = href => navLinks.some(a => a.getAttribute('href') === href);
  // (#/pokespire/cards/surf -> Pokespire's Cards; #/cards/x -> Card Gallery)
  const lit = has('#' + hash) ? '#' + hash : parts.length > 2 && has('#/' + parts[0] + '/' + parts[1]) ? '#/' + parts[0] + '/' + parts[1] : '#/' + parts[0];
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === lit));
  document.title = 'Magepunk Wiki'; // (a game wiki's pages set their own)
  if (parts.length === 0) return home();
  const [section, id] = parts;
  const game = GAME_WIKIS.find(g => g.id === section);
  if (game) return gameWikiRoute(game, parts.slice(1));
  if (section === 'pokemon') return id ? pokemonDetail(id) : pokedexView();
  if (section === 'needs-typing') return needsTypingView();
  if (section === 'needs-data') return needsDataView();
  if (section === 'moves') return id ? moveDetail(id) :
    listView('moves', 'Moves', Object.values(DB.moves).sort(byName));
  if (section === 'abilities') return id ? abilityDetail(id) :
    listView('abilities', 'Abilities', Object.values(DB.abilities).map(a => ({ ...a, sub: (a.pokemon || []).length + ' Pokémon' })).sort(byName));
  if (section === 'tms') return tmsView();
  if (section === 'unlearned') return unlearnedView();
  if (section === 'controls') return controlsView();
  if (section === 'region') return regionView(id);
  if (section === 'cards') return id ? cardDetail(id) : cardGalleryView();
  if (section === 'land-pools') return id ? landPoolDetail(id) : landPoolsView();
  if (section === 'correspondence') return correspondenceView();
  if (section === 'lore-decks') return id ? lorequestDeckDetail(id) : lorequestView();
  if (section === 'middle-earth') return id ? middleEarthDeckDetail(id) : middleEarthView();
  if (section === 'sword-coast') return id ? swordCoastDeckDetail(id) : swordCoastView();
  if (section === 'final-fantasy') return id ? finalFantasyDeckDetail(id) : finalFantasyView();
  if (section === 'multiverse') return id ? multiverseDeckDetail(id) : multiverseView();
  if (section === 'tempt') return temptView();
  if (section === 'arena') return arenaView();
  if (section === 'missing-art') return missingArtView();
  if (section === 'missing-cries') return missingCriesView();
  if (section === 'dungeon') {
    if (id === 'deck' && parts[2]) return dungeonDeckView(parts[2]);
    if (id === 'boss' && parts[2]) return dungeonBossView(parts[2]);
    return dungeonView();
  }
  if (section === 'heist') {
    if (id === 'hero' && parts[2]) return heistHeroView(parts[2]);
    if (id === 'boss' && parts[2]) return heistBossView(parts[2]);
    if (id === 'treasures') return heistTreasuresView();
    return heistView();
  }
  if (section === 'tombs') {
    if (id === 'explorer' && parts[2]) return tombsExplorerView(parts[2]);
    if (id === 'boss' && parts[2]) return tombsBossView(parts[2]);
    if (id === 'treasures') return tombsTreasuresView();
    return tombsView();
  }
  if (section === 'duels') {
    if (id === 'hero' && parts[2]) return duelsHeroView(parts[2]);
    if (id === 'treasures') return duelsTreasuresView();
    return duelsView();
  }
  if (section === 'keyword') return cardSubsetView('keyword', id);
  if (section === 'tribe') return cardSubsetView('tribe', id);
  if (section === 'school') return cardSubsetView('school', id);
  if (section === 'type') return cardSubsetView('type', id);
  if (section === 'contraptions') return contraptionsView();
  if (section === 'dungeons') return dungeonsView();
  if (section === 'battlecards') return id ? designCardDetail(id) : battlecardsView();
  if (section === 'micatro') return micatroRoute(id, parts[2]);
  if (section === 'micatro-mods') return micatroModsRoute(id, parts[2]);
  if (section === 'micasurvivor') return micasurvivorRoute(id);
  if (section === 'pair-of-pears') return pairOfPearsView();
  if (section === 'pocket-enhanced') return pocketRoute(id, parts[2]);
  if (section === 'poketactica') return poketacticaView();
  if (section === 'rainbow-pets') return rainbowPetsView();
  if (section === 'descent') return descentView();
  if (section === 'flatlands') return flatlandsView();
  if (section === 'b333ps') return b333psView();
  if (section === 'pokermon-jokers') return id ? pokermonJokerDetail(id) : pokermonJokersView();
  if (section === 'search') return globalSearchView();
  notFound();
}

let cardSearchTimer = null;
searchEl.addEventListener('input', () => {
  const s = (location.hash.slice(1).split('?')[0] || '/').split('/').filter(Boolean);
  if (['pokemon', 'moves', 'abilities', 'tms', 'unlearned', 'battlecards', 'cards', 'missing-art', 'missing-cries', 'needs-typing', 'needs-data'].includes(s[0]) && !s[1]) {
    if (s[0] === 'cards') {
      clearTimeout(cardSearchTimer);
      cardSearchTimer = setTimeout(() => {
        syncCardFilterUrl();
        Promise.all([loadCards(), loadArtAudit().catch(() => ({})), loadCardart().then(() => null)])
          .then(([cards, report]) => renderCards(cards, report));
      }, 120);
      return;
    }
    route();
    return;
  }
  // anywhere else: the wiki-wide results page (#/search?q=); typing on it rewrites its own hash in place
  clearTimeout(globalSearchTimer);
  globalSearchTimer = setTimeout(() => {
    const q = searchEl.value.trim();
    const target = '#/search' + (q ? '?q=' + encodeURIComponent(q) : '');
    if (s[0] === 'search') { history.replaceState(null, '', target); globalSearchView(); }
    else if (q) location.hash = target;
  }, 150);
});
let globalSearchTimer = null;
window.addEventListener('hashchange', route);

// ---- mobile nav drawer: hamburger toggles an off-canvas sidebar ----
(function wireNavDrawer() {
  const toggle = document.getElementById('navToggle');
  const scrim = document.getElementById('navScrim');
  const sidebar = document.getElementById('sidebar');
  const setNav = open => document.body.classList.toggle('nav-open', open);
  if (toggle) toggle.addEventListener('click', () => setNav(!document.body.classList.contains('nav-open')));
  if (scrim) scrim.addEventListener('click', () => setNav(false));
  if (sidebar) sidebar.addEventListener('click', e => { if (e.target.closest('a')) setNav(false); });
  window.addEventListener('hashchange', () => setNav(false));
})();

// ---- Micatro win stickers on the wiki's joker and deck cards (the signed-in player's own) ----
// The game's own sticker logic and art (micatro/js/ui/stickers.js: priority Arceus both > Ambipom mono > Aipom nuz
// > Pikachu poke > the plain stake sticker, its stake level, revocations, renamed-key aliases) drawn over every joker
// (j_*) and deck (b_*) card on the #/micatro and #/micatro-mods pages, at the game's spot and scale (a 142x190 card
// face, scaled to the sprite). The record is the account row (/api/mp micatro-stickers-get, the same token as /micatro);
// that API only returns the caller's OWN row, so there is no ?stickers=<user>. Signed out: nothing is fetched or drawn.
// A note under the page heading says whose stickers they are and toggles them (remembered per browser).
(function micatroWinStickers() {
  const TOKEN_KEY = 'magepunk_mp_token_v1', STATE_KEY = 'magepunk_mp_state_v1', OFF_KEY = 'designwiki_mc_stickers_off';
  const FACE_W = 142, FACE_H = 190;
  const CARD_RE = /^[jb]_[A-Za-z0-9_]{1,62}$/;
  let started = false, S = null, user = '', sheet = null;
  const token = () => { try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } };
  const isOff = () => { try { return localStorage.getItem(OFF_KEY) === '1'; } catch (e) { return false; } };
  const setOff = off => { try { localStorage.setItem(OFF_KEY, off ? '1' : '0'); } catch (e) { /* not remembered */ } document.body.classList.toggle('mc-wstk-off', off); };
  /** Draw (or clear) one card tile's sticker: a canvas over its sprite. */
  function paint(tile) {
    const key = tile.dataset.key, spr = tile.querySelector('.mc-art > .mc-spr');
    if (!spr) return;
    let cv = spr.querySelector(':scope > .mc-winstk');
    const st = CARD_RE.test(key) ? S.winStickerInfo(key, true) : null;
    if (!st) { if (cv) cv.remove(); delete tile.dataset.sticker; return; }
    if (!cv) {
      cv = document.createElement('canvas');
      cv.className = 'mc-winstk'; cv.width = FACE_W; cv.height = FACE_H;
      spr.classList.add('mc-haswstk');
      spr.append(cv);
    }
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, FACE_W, FACE_H);
    if (st.special) { ctx.save(); try { S.drawSpecialSticker(ctx, st); } finally { ctx.restore(); } }
    else if (S.drawOwnSticker && S.drawOwnSticker(ctx, st, FACE_W, FACE_H)) { /* a stake with its own art (Elite, level 9) */ }
    else if (S.STICKER_POS[st.stake] && sheet && sheet.complete && sheet.naturalWidth) {
      // stickers.png (2x): 5 x 3 cells of one card face each, as the game's drawCell('stickers', ...)
      const p = S.STICKER_POS[st.stake], cw = sheet.naturalWidth / 5, ch = sheet.naturalHeight / 3;
      ctx.drawImage(sheet, p.x * cw, p.y * ch, cw, ch, 0, 0, FACE_W, FACE_H);
    }
    tile.dataset.sticker = cv.dataset.sticker = st.category + ':' + st.stake;
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', st.label); cv.title = st.label;
  }
  function note() {
    if (content.querySelector('.mc-wstk-note')) return;
    const n = content.querySelectorAll('[data-sticker]').length;
    if (!n) return;
    const btn = h('button', { type: 'button', class: 'mc-wstk-btn bal-btn bal-sm' });
    const label = () => { btn.textContent = isOff() ? 'Show' : 'Hide'; };
    btn.onclick = () => { setOff(!isOff()); label(); };
    label();
    const el = h('p', { class: 'mc-wstk-note muted' }, 'Showing ' + (user ? user + '’s' : 'your') + ' Micatro win stickers. ', btn);
    const head = content.querySelector('.gallery-heading');
    if (head) head.after(el); else content.prepend(el);
  }
  function paintAll(force) {
    for (const t of content.querySelectorAll('.mc-tile[data-key]')) {
      if (!force && t.dataset.wstk) continue;
      t.dataset.wstk = '1';
      try { paint(t); } catch (e) { /* one card never breaks the page */ }
    }
    note();
  }
  async function start() {
    if (started || !/^#\/micatro/.test(location.hash) || !token()) return;
    started = true;
    try {
      const res = await fetch('/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token() }, body: JSON.stringify({ action: 'micatro-stickers-get', maxLevel: 9 }) });
      const d = res.ok ? await res.json() : null;
      if (!d || d.error || !d.wins || typeof d.wins !== 'object' || Array.isArray(d.wins)) return;
      S = await import('../micatro/js/ui/stickers.js' + CB);
      S.setStickerSource(S.withoutRevoked(d.wins, d.revoked, d.earned), d.revoked);
      try { user = String((JSON.parse(localStorage.getItem(STATE_KEY) || 'null') || {}).username || ''); } catch (e) { user = ''; }
      document.body.classList.toggle('mc-wstk-off', isOff());
      sheet = new Image();
      sheet.onload = () => paintAll(true);
      sheet.src = MC_TEX + 'stickers.png';
      S.onWinStickers(() => paintAll(true)); // (a special sticker's Pokémon sprite arrived)
      new MutationObserver(() => paintAll(false)).observe(content, { childList: true, subtree: true });
      paintAll(true);
    } catch (e) { /* offline / no account API here: no stickers */ }
  }
  window.addEventListener('hashchange', start);
  start();
})();

(async function init() {
  try {
    const [pk, mv, ab, rg, tm, bc] = await Promise.all(['pokemon', 'moves', 'abilities', 'regions', 'tms', 'battlecards']
      .map(n => fetch('data/' + n + '.json' + CB).then(r => r.json())));
    DB.pokemon = pk; DB.moves = mv; DB.abilities = ab; DB.regions = rg; DB.tms = tm; DB.battlecards = bc;
    for (const id in DB.pokemon) DB.pokemon[id].id = id;
    for (const id in DB.moves) DB.moves[id].id = id;
    for (const id in DB.abilities) { DB.abilities[id].id = id; abilityByName[norm(DB.abilities[id].name)] = id; abilityByName[norm(id)] = id; }
    statusEl.textContent = Object.keys(pk).length + ' Pokémon';
    route();
  } catch (e) {
    content.replaceChildren(h('h1', null, 'Failed to load data'), h('pre', null, String(e)));
  }
})();
