// geekchess.js — Geek Chess on the design wiki (#/geekchess): a page for every piece, special square, badge, gambit, relic,
// consumable, boost, unit, boss, fight, event and difficulty ladder, for its four rulesets.
// Everything written here comes from the game's own content (/geekchess/js/content/); the pictures are drawn by the game's own
// piece and board code (./geekchess_art.js: scenes, move boards; ./geekchess_foes.js: the bosses' boards).
import '/geekchess/js/engine.js';   // (first: the content modules lean on it)
import { PIECES } from '/geekchess/js/content/pieces.js';
import { RULESETS } from '/geekchess/js/content/rulesets.js';
import { TERRAIN } from '/geekchess/js/content/terrain.js';
import { ITEMS, SHOP_BADGES, priceOf as badgePrice } from '/geekchess/js/content/items.js';
import { COINS } from '/geekchess/js/content/coins.js';
import { GAMBITS, GRARITY } from '/geekchess/js/content/gambits.js';
import { RELICS } from '/geekchess/js/content/relics.js';
import { POTIONS, COMMON_POTIONS } from '/geekchess/js/content/potions.js';
import { BOOSTS } from '/geekchess/js/content/boosts.js';
import { UNITS, FACTIONS } from '/geekchess/js/content/units.js';
import { UGAMBITS, RULER_UPGRADES, LORDS, FINALS, RULERS_U, START_DECKS } from '/geekchess/js/content/usurp.js';
import { BOSSES } from '/geekchess/js/content/bosses.js';
import { GBOSSES } from '/geekchess/js/content/gbosses.js';
import { BOSSES_R, FAMILIES } from '/geekchess/js/content/rfights.js';
import { LADDERS } from '/geekchess/js/content/ladders.js';
import { RUN } from '/geekchess/js/run.js';
import { GRUN } from '/geekchess/js/grun.js';
import { RRUN, EVENTS, newRun as newRookRun } from '/geekchess/js/rrun.js';
import { URUN } from '/geekchess/js/urun.js';
import { makeKit, cap1, plural } from './kit.js';
import { ready, scene, piece, unitCard, hand, moveMap, boostMap, moves, rulerGrid, FRAME, LOOK, KIND_COL } from './geekchess_art.js';
import { SCENES, HANDS } from './geekchess_scenes.js';
import { passantBoss, gambitBoss, rookBoss, fight, lord, ruler, opening } from './geekchess_foes.js';

const GAME = { id: 'geekchess', name: 'Geek Chess', play: '/geekchess/', tabs: [['rulesets', 'Rulesets'], ['pieces', 'Pieces'], ['squares', 'Squares'], ['badges', 'Badges & coins'], ['gambits', 'Gambits'], ['relics', 'Relics'], ['potions', 'Consumables'], ['boosts', 'Boosts'], ['units', 'Units'], ['dealings', 'Deck gambits'], ['upgrades', 'Ruler upgrades'], ['foes', 'Bosses & fights'], ['events', 'Events'], ['ladders', 'Difficulty']] };
const SECTION = Object.fromEntries(GAME.tabs);
let K = null, W = null;
const h = (...a) => W.h(...a);
const list = (o) => Object.entries(o).map(([id, x]) => ({ id, ...x }));
const money = (n) => '$' + n, gold = (n) => n + ' gold';
const span = (a) => { const lo = Math.min(...a), hi = Math.max(...a); return lo === hi ? String(lo) : `${lo} to ${hi}`; };

// ---------------------------------------------------------------- the rulesets
const RUNS = {
  passant: { name: RULESETS.passant.name, look: LOOK.passant, text: 'Checkmate on an 8 × 8 board, with special squares, badges and coins. Before each round choose Standard, Challenging or Skip.',
    win: ['Checkmate them.', 'Take everything but their King.', 'Give check 6 turns running.', 'Hold a lead of 7 for 2 of your turns.'], lose: 'A side with no legal move loses.',
    facts: () => [['Board', '8 × 8'], ['A run', `${RUN.STAGES} stages of 3 rounds; the third is a boss`], ['You start with', `${money(RUN.START_MONEY)}, a King, a Bishop, a Knight and six Pawns`], ['A win pays', `${money(RUN.REWARD.standard)}, ${money(RUN.REWARD.challenging)} for a Challenging round, ${money(RUN.REWARD.boss)} for a boss`], ['You can hold', `${RUN.BADGES} badges and ${RUN.COINS} coins`], ['Your army', `Up to ${RUN.CELLS} pieces, on your first two rows`], ['Shop', `A reroll costs ${money(RUN.REROLL)}; an emergency Pawn ${money(RUN.EMERGENCY)}`]],
    has: ['pieces', 'squares', 'badges'], ladder: 'passant' },
  gambit: { name: RULESETS.gambit.name, look: LOOK.gambit, text: 'No check: take every piece. Set up on a small board that grows, land pieces from your Stock, wait, and outlast the Crumble.',
    win: ['Take every one of their pieces.'], lose: `No move and nothing to land is a strike: ${GRUN.STRIKES} end the run. After ${RULESETS.gambit.crumble.at} turns with no capture the board crumbles, ${RULESETS.gambit.crumble.fall} squares at a time.`,
    facts: () => [['Board', GRUN.SIZES.map(([a, b]) => `${a} × ${b}`).filter((x, i, l) => l.indexOf(x) === i).join(', ')], ['A run', `${GRUN.STAGES} stages of ${GRUN.GAMES} games; the fifth is a boss`], ['You start with', money(GRUN.START_MONEY)], ['A win pays', `${money(GRUN.REWARD(1))} in game 1 to ${money(GRUN.REWARD(GRUN.GAMES))} in game ${GRUN.GAMES}, ${money(GRUN.PER_CAPTURE)} a capture, and interest: $1 for each ${money(GRUN.INTEREST.per)} you hold, up to ${money(GRUN.INTEREST.max)}`], ['On the board', `${GRUN.CAP} pieces at first, up to ${GRUN.CAP_MAX}`], ['Stock', `${GRUN.STOCK} pieces`], ['Gambits', `${GRUN.SLOTS} at a time`], ['Waits', `${RULESETS.gambit.turn.waits || 3} a game`]],
    has: ['pieces', 'squares', 'gambits'], ladder: 'gambit' },
  rook: { name: RULESETS.rook.name, look: LOOK.rook, text: 'No check: take their King before the turns run out. Energy pays for drops and boosted moves, relics give bonus moves, and a heart shield takes one loss.',
    win: ['Take their King.'], lose: `Your King is taken, you have no move, or the turns run out (about ${RRUN.TURNS}; ${RRUN.BOSS_TURNS} for a boss).`,
    facts: () => [['Board', '8 × 8'], ['A run', `${RRUN.ACTS} acts; each is ${RRUN.NODES.filter((n) => n === 'fight').length} fights, ${RRUN.NODES.filter((n) => n === 'shop').length} shops, an event and a boss`], ['You start with', `${gold(RRUN.GOLD)}, ${RRUN.ENERGY} energy, a consumable and a starter relic`], ['A win pays', `${gold(RRUN.FIGHT_GOLD)}; a boss ${gold(RRUN.BOSS_GOLD)}`], ['You can hold', `${RRUN.SLOTS.squad} squad pieces, ${RRUN.SLOTS.reserve} reinforcements, ${RRUN.SLOTS.relic} relics, ${RRUN.SLOTS.potion} consumables`], ['One more slot', `${gold(RRUN.SLOT_PRICE.squad)}; ${gold(RRUN.SLOT_PRICE.relic)} for a relic slot`]],
    has: ['relics', 'potions', 'boosts', 'events'], ladder: 'rook' },
  usurp: { name: RULESETS.usurp.name, look: LOOK.usurp, text: 'Only the two Rulers start. Each turn draw three cards, deploy one next to your Ruler for its Power, then move a piece.',
    win: ['Take their Ruler.'], lose: `One loss ends the run. From turn ${RULESETS.usurp.overtime.at / 2} the outer ring of the board falls away, then the next.`,
    facts: () => [['Board', '8 × 8'], ['A run', `${URUN.ROUNDS} rounds: a Ruler, a Regent and a Lord, three times over, then a final boss`], ['You start with', 'One faction’s six cards'], ['Power', `${URUN.POWER.start}, and ${URUN.POWER.income} more a turn, up to ${URUN.POWER.cap}`], ['After a round', 'A gambit and a draft; after a Lord, a Ruler upgrade']],
    has: ['units', 'dealings', 'upgrades'], ladder: 'usurp' },
};
const runChip = (id) => K.link(K.at('rulesets', id), RUNS[id].name);
const inRun = (...ids) => h('span', null, ids.map((id, i) => [i ? ', ' : '', runChip(id)]));

// ---------------------------------------------------------------- what there is
const MAIN = ['K', 'Q', 'R', 'B', 'N', 'P', 'camel', 'squire', 'archer', 'mitre', 'archbishop', 'chancellor', 'amazon', 'buffalo', 'vampire', 'dragonking', 'gk', 'gp', 'gpn', 'cannon', 'grasshopper'];
const NAME = { gk: 'King (no crown)', gp: 'Pawn (one step)' };
const pName = (t) => NAME[t] || PIECES[t].name;
const PLACE = { K: ['passant', 'rook', 'usurp'], P: ['passant', 'rook'], N: ['passant', 'gambit', 'rook'], B: ['passant', 'gambit', 'rook'], R: ['passant', 'gambit', 'rook'], Q: ['passant', 'gambit', 'rook'], gk: ['gambit'], gp: ['gambit'], gpn: ['gambit'] };
const placesOf = (t) => PLACE[t] || (['buffalo', 'vampire', 'dragonking'].includes(t) || RUN.POOLS.some((p) => p.includes(t)) ? ['passant'] : []);
const pLook = (t) => LOOK[placesOf(t)[0]] || 0;
const SAYS = { royal: 'If it is taken, or checkmated, you lose.', shoots: 'Takes without moving: it stays on its square.', becomesVictim: 'Becomes the piece it takes.', promotes: 'Promotes on the far row.', castles: 'Can castle.' };
const HOW = { K: 'One square, any direction.', gk: 'One square, any direction.', Q: 'Any distance, any direction.', dragonking: 'Any distance, any direction, as a Queen.', R: 'Any distance, straight.', B: 'Any distance, diagonally.', N: 'Leaps two squares straight and one to the side, over anything in its way.', P: 'One square forward; takes one square diagonally forward.', gp: 'One square forward, never two; takes one square diagonally forward.', camel: 'Leaps three squares straight and one to the side, over anything in its way.', squire: 'One square, any direction, as a King.', archer: 'One or two squares, diagonally.', mitre: 'Moves as a Bishop, or one square straight.', archbishop: 'Moves as a Bishop or as a Knight.', chancellor: 'Moves as a Rook or as a Knight.', amazon: 'Moves as a Queen or as a Knight.', buffalo: 'Leaps as a Knight or as a Camel.', vampire: 'One or two squares, any direction.' };
const pText = (t) => {
  const p = PIECES[t], s = Object.keys(SAYS).filter((k) => p[k]).map((k) => (k === 'castles' ? 'Can castle where the rules allow it.' : SAYS[k]));
  if (HOW[t]) s.unshift(HOW[t]);
  if (p.pawnlike) s.splice(1, 0, 'It can go two squares forward on its first move.');
  if (t === 'gk') s.push('An ordinary piece here: losing it costs only the piece.');
  if (t === 'cannon') s.push('Moves as a Rook; takes by jumping over exactly one piece.');
  if (t === 'grasshopper') s.push('Lands just past the first piece in its way, any direction.');
  if (t === 'gpn') s.push('What the Leapfrog gambit makes of your pawns: they can also move as knights.');
  return s.join(' ');
};
const RAR = { special: 'Special', starter: 'Starter' };
const rar = (r) => RAR[r] || cap1(r);
const SQUARES = list(TERRAIN), SQ_RUN = (id) => (GRUN.TILES.includes(id) || id === 'hex' ? 'gambit' : ['duck', 'water'].includes(id) ? 'rook' : 'passant');
const SQ_PIC = { spring: 'N . .@spring|0>2|again', pit: 'r . -n|0>2|', purse: 'N . .@purse|0>2|$2', frost: 'r . n:z@frost||t:2 turns;', wall: 'R .@wall r||', duck: 'R * r||', water: 'R .@water r||', commission: 'P . R:+@commission|0>2|', gilded: 'N . N:g@gilded|0>2|$2', aegis: 'N . N:s@aegis|0>2|', halo: 'N . N:o@halo|0>2|S:N', snare: 'r . r:z@snare|0>2|t:1 turn;', mirror: 'N . N@mirror|0>2|S:Nh', hex: 'R . P:+@hex|0>2|' };
const BADGES = [...SHOP_BADGES.map((id) => ({ id, ...ITEMS[id], kind: 'badge', price: badgePrice(id) })), ...list(COINS).map((c) => ({ ...c, kind: 'coin' }))];
const GAMB = list(GAMBITS), RELS = list(RELICS), POTS = list(POTIONS), BOOS = list(BOOSTS), UNI = list(UNITS), DEAL = list(UGAMBITS), UPS = list(RULER_UPGRADES), EVE = list(EVENTS);
const KIND = { move: ['Move', 'may also jump there, never taking'], place: ['Deploy', 'new units may be deployed there'], ranged: ['Shoot', 'takes there without moving'], attack: ['Pounce', 'may also jump there to take'] };
const FOES = [
  ...BOSSES.map((b, i) => ({ id: b.key, name: b.name, text: b.text, run: 'passant', kind: 'Boss', art: (o) => passantBoss(b.key, o), i })),
  ...GBOSSES.map((k, i) => ({ id: k, name: ITEMS[k].name, text: ITEMS[k].text, run: 'gambit', kind: 'Boss', art: (o) => gambitBoss(k, i, o) })),
  ...list(BOSSES_R).map((b) => ({ id: b.id, name: b.name, text: b.text, run: 'rook', kind: 'Boss', acts: b.acts, art: (o) => rookBoss(b.id, o) })),
  ...list(FAMILIES).map((f) => ({ id: 'fight-' + f.id, name: f.id === 'skirmish2' ? 'Skirmish II' : f.name, text: f.text, run: 'rook', kind: 'Fight', diff: f.diff, art: (o) => fight(f.id, o) })),
  ...Object.keys(RULERS_U).map((f) => ({ id: 'ruler-' + f, name: RULERS_U[f], text: `Uses the ${FACTIONS[f].name} units. Its Regent, in the next round, has the faction’s elites too.`, run: 'usurp', kind: 'Ruler', faction: f, art: (o) => ruler(f, o) })),
  ...list(LORDS).map((l) => ({ id: l.id, name: l.name, text: l.text, run: 'usurp', kind: 'Lord', tiles: l.tiles, art: (o) => lord(l.id, o) })),
  ...list(FINALS).map((l) => ({ id: l.id, name: l.name, text: l.text, run: 'usurp', kind: 'Final boss', tiles: l.tiles, art: (o) => lord(l.id, o) })),
];

// ---------------------------------------------------------------- pictures
const sc = (kind, id, theme, frame, o) => scene(SCENES[kind][id], { theme, frame, ...o });
const PIC = {
  squares: (x, o) => scene(SQ_PIC[x.id], { theme: RUNS[SQ_RUN(x.id)].look, frame: FRAME.none, ...o }),
  badges: (x, o) => sc(x.kind === 'coin' ? 'coins' : 'badges', x.id, LOOK.passant, x.kind === 'coin' ? '#e0b040' : FRAME[x.rarity], o),
  gambits: (x, o) => sc('gambits', x.id, LOOK.gambit, FRAME[x.rarity], o),
  relics: (x, o) => sc('relics', x.id, LOOK.rook, FRAME[x.rarity] || FRAME.common, o),
  potions: (x, o) => sc('potions', x.id, LOOK.rook, FRAME[x.rarity], o),
  events: (x, o) => sc('events', x.id, LOOK.rook, FRAME.special, o),
  dealings: (x, o) => hand(HANDS[x.id], { frame: FRAME.epic, ...o }),
  upgrades: (x, o) => rulerGrid({ [x.kind]: x.tiles }, o),
  boosts: (x, o) => boostPic(x, o),
  units: (x, o) => unitCard(x.id, { w: o && o.big ? 170 : 96 }),
  pieces: (t, o) => piece(t, { theme: pLook(t), size: o && o.big ? 190 : 92 }),
  foes: (x, o) => x.art(o || {}),
};
const boostSign = (b) => [b.moveEnergy ? 'E' + b.moveEnergy : '', b.captureEnergy ? `E${b.captureEnergy}` : '', b.undying ? 'H' : '', b.teleport ? 't:Anywhere;' : ''].filter(Boolean).join(' ');
const boostPic = (b, o) => { const [m, was, type] = boostMap(b.id, b); return moves(type, m, { theme: LOOK.rook, was, sign: boostSign(b) || undefined, ...o }); };
const legend = (...on) => h('p', { class: 'gw-legend' }, [['#5efd65', 'moves there', 'move'], ['#ff3b30', 'takes there', 'take'], ['#8a3ff0', 'takes there without moving', 'shoot'], ['#ffe03c', 'new with this boost', 'new']].filter((x) => on.includes(x[2])).map(([c, t]) => h('span', null, h('i', { style: 'background:' + c }), t)));
const legendOf = (m, extra) => { const shots = [...m.caps.values()].includes(1), takes = [...m.caps.values()].includes(0); return legend(m.moves.size ? 'move' : '', takes ? 'take' : '', shots ? 'shoot' : '', extra || ''); };
const kindLegend = (kinds) => h('p', { class: 'gw-legend' }, kinds.map((k) => h('span', null, h('i', { style: 'background:' + KIND_COL[k] }), `${KIND[k][0]}: ${KIND[k][1]}`)));

// ---------------------------------------------------------------- tiles
const wideTile = (section, x, meta) => K.tile({ href: K.at(section, x.id), id: x.id, cls: 'scn', art: PIC[section](x), name: x.name, meta, text: x.text });
const TILE = {
  pieces: (t) => K.tile({ href: K.at('pieces', t), id: t, art: PIC.pieces(t), name: pName(t), meta: PIECES[t].royal ? 'Royal' : 'Worth ' + PIECES[t].value }),
  squares: (x) => wideTile('squares', x, RUNS[SQ_RUN(x.id)].name),
  badges: (x) => wideTile('badges', x, x.kind === 'coin' ? `Coin · ${money(x.price)}` : `${rar(x.rarity)} badge · ${money(x.price)}`),
  gambits: (x) => wideTile('gambits', x, `${rar(x.rarity)} · ${money(x.price)}`),
  relics: (x) => wideTile('relics', x, rar(x.rarity)),
  potions: (x) => wideTile('potions', x, `${rar(x.rarity)} · ${gold(x.price)}`),
  boosts: (x) => K.tile({ href: K.at('boosts', x.id), id: x.id, cls: 'row', art: boostPic(x), name: x.name, meta: `${pName(x.piece)} · ${rar(x.rarity)}`, text: x.text }),
  units: (x) => K.tile({ href: K.at('units', x.id), id: x.id, art: unitCard(x.id), name: x.name, meta: x.elite ? 'Elite' : null }),
  dealings: (x) => wideTile('dealings', x),
  upgrades: (x) => K.tile({ href: K.at('upgrades', x.id), id: x.id, cls: 'row', art: PIC.upgrades(x), name: x.name, meta: KIND[x.kind][0], text: x.text.split('. ')[0] + '.' }),
  foes: (x) => K.tile({ href: K.at('foes', x.id), id: x.id, cls: 'scn', art: x.art({}), name: x.name, meta: x.kind, text: x.text }),
  events: (x) => wideTile('events', x),
};

// ---------------------------------------------------------------- the overview
function overview() {
  const card = (id, n, text, ...art) => ({ href: K.at(id), name: SECTION[id], n, text, art });
  const head = (id, cards) => [h('h2', { class: 'gw-ghead' }, h('a', { href: K.at('rulesets', id) }, RUNS[id].name)), h('p', { class: 'muted gw-sub' }, RUNS[id].text), K.index(cards)];
  const g = (x, l) => l.find((y) => y.id === x);
  K.put('', [
    K.hero({ title: 'Geek Chess', art: '/site/og/geekchess.jpg', links: [[K.at('pieces'), 'Every piece']], lead: 'A chess roguelike with four rulesets on one engine. Build an army, a set of gambits, a bag of relics or a deck, and beat the boss at the end of every stage.' }),
    K.index([
      card('rulesets', 4, 'How each kind of run works, from its first match to its last boss.', opening('passant')),
      card('pieces', MAIN.length, 'How every piece moves and takes, and where you meet it.', piece('amazon', { theme: 0, size: 84 }), piece('vampire', { theme: 0, size: 84 }), piece('archer', { theme: 0, size: 84 })),
      card('foes', FOES.length, 'Every boss, fight, Lord and Ruler, on a board with what it does.', rookBoss('wyrm', {})),
      card('ladders', 4, 'The levels that make a won run harder.', scene(SCENES.ladders.passant[1], { theme: 0 })),
    ]),
    ...head('passant', [
      card('badges', BADGES.length, 'Badges work all run long; coins are spent once.', PIC.badges(g('momentum', BADGES))),
      card('squares', SQUARES.length, 'Squares that do something to what lands on them.', PIC.squares(g('commission', SQUARES))),
    ]),
    ...head('gambit', [card('gambits', GAMB.length, 'What you buy between games: each changes how you win.', PIC.gambits(g('midas', GAMB)))]),
    ...head('rook', [
      card('relics', RELS.length, 'Worn all run long: energy, bonus moves and tricks.', PIC.relics(g('table', RELS))),
      card('potions', POTS.length, 'Used once, in a fight.', PIC.potions(g('grenade', POTS))),
      card('boosts', BOOS.length, 'One for each kind of piece: new ways to move.', boostPic(BOOS.find((b) => b.id === 'sprintpawn'))),
      card('events', EVE.length, 'What waits half way through each act.', PIC.events(g('boulder', EVE))),
    ]),
    ...head('usurp', [
      card('units', UNI.length, 'The cards of four factions, and their promotions.', unitCard('u_queen', { w: 74 }), unitCard('u_seer', { w: 74 }), unitCard('u_mortar', { w: 74 })),
      card('dealings', DEAL.length, 'Gambits that change your deck, one of two after a round.', PIC.dealings(g('cheater', DEAL))),
      card('upgrades', UPS.length, 'New squares for your Ruler, after each Lord.', PIC.upgrades(UPS[0]), PIC.upgrades(g('ranged_cross', UPS)), PIC.upgrades(g('attack_diagA', UPS))),
    ]),
    K.sect('Stars', 'Geek Chess pays the site’s stars when a run ends, won or lost, the same in every ruleset.', K.table(['For', 'Stars'], [['Each match won', RUN.STARS.MATCH], ['Each boss beaten', RUN.STARS.BOSS + ' more'], ['Winning the run', RUN.STARS.WIN]])),
  ]);
}

// ---------------------------------------------------------------- the lists
const opts = (arr, name) => [...new Set(arr)].map((v) => [v, name(v)]);
const RUN_FILTER = (of) => ({ id: 'run', label: 'Any ruleset', options: Object.keys(RUNS).map((r) => [r, RUNS[r].name]), test: (x, v) => [of(x)].flat().includes(v) });
const rarFilter = (items) => ({ id: 'rarity', label: 'Any rarity', options: opts(items.map((x) => x.rarity).filter(Boolean), rar), test: (x, v) => x.rarity === v });
const byName = { id: 'name', label: 'By name', cmp: (a, b) => a.name.localeCompare(b.name) };
const gal = (path, items, sub, o = {}) => K.gallery({ path, title: SECTION[path], sub, items, name: (x) => x.name, text: (x) => x.text || '', tile: TILE[path], grid: 'scenes', sorts: [{ id: 'usual', label: 'In order' }, byName], ...o });
const ALL = {
  rulesets: () => K.put('rulesets', [K.heading('Rulesets', 'Four kinds of run on one engine. Pieces, boards and stars are shared; how you win, what you buy and who you meet are not.'),
    h('div', { class: 'gw-grid scenes two' }, Object.entries(RUNS).map(([id, r]) => K.tile({ href: K.at('rulesets', id), id, cls: 'scn', art: opening(id, {}), name: r.name, text: r.text })))], { title: 'Rulesets' }),
  pieces: () => K.gallery({ path: 'pieces', title: 'Pieces', sub: 'Every piece that can stand on a board, but for the Usurper-like run’s units, which have a list of their own.', items: MAIN, name: pName, text: pText, tile: TILE.pieces, grid: 'mons', filters: [RUN_FILTER(placesOf)],
    sorts: [{ id: 'usual', label: 'In order' }, { id: 'value', label: 'By worth', cmp: (a, b) => PIECES[b].value - PIECES[a].value }] }),
  squares: () => gal('squares', SQUARES, 'What happens on the squares that are not plain ones.', { filters: [RUN_FILTER((x) => SQ_RUN(x.id))] }),
  badges: () => gal('badges', BADGES, `The Passant-like run: hold ${RUN.BADGES} badges, which work all run long, and ${RUN.COINS} coins, each spent once in a match.`, { filters: [{ id: 'kind', label: 'Badges and coins', options: [['badge', 'Badges'], ['coin', 'Coins']], test: (x, v) => x.kind === v }, rarFilter(BADGES)], groups: [{ title: 'Badges', test: (x) => x.kind === 'badge' }, { title: 'Coins', test: () => true }] }),
  gambits: () => gal('gambits', GAMB, `The Gambonanza-like run: hold ${GRUN.SLOTS} at a time.`, { filters: [rarFilter(GAMB)], groups: Object.keys(GRARITY).map((r) => ({ title: rar(r), test: (x) => x.rarity === r })), sorts: [{ id: 'usual', label: 'By rarity' }, { id: 'price', label: 'By price', cmp: (a, b) => b.price - a.price }, byName] }),
  relics: () => gal('relics', RELS, `The Rookery-like run: wear ${RRUN.SLOTS.relic} at a time, or buy more slots.`, { filters: [rarFilter(RELS)], groups: ['starter', 'uncommon', 'rare'].map((r) => ({ title: rar(r), sub: r === 'starter' ? 'You choose one of these as a run begins.' : null, test: (x) => x.rarity === r })) }),
  potions: () => gal('potions', POTS, `The Rookery-like run: carry ${RRUN.SLOTS.potion}, and use each once in a fight.`, { filters: [rarFilter(POTS)], groups: ['common', 'rare'].map((r) => ({ title: rar(r), test: (x) => x.rarity === r })) }),
  boosts: () => gal('boosts', BOOS, 'The Rookery-like run: one boost for each kind of piece. A boosted move costs 1 energy. What is new is in yellow.', { grid: 'moves', lead: legend('move', 'take', 'shoot', 'new'), filters: [{ id: 'piece', label: 'Any piece', options: opts(BOOS.map((b) => b.piece), pName), test: (x, v) => x.piece === v }, rarFilter(BOOS)], groups: opts(BOOS.map((b) => b.piece), pName).map(([p, n]) => ({ title: n, test: (x) => x.piece === p })) }),
  units: () => gal('units', UNI, 'The Usurper-like run’s cards. Top left is the Power it costs; bottom right its Reserves, how many of it a match gives you.', { grid: 'mons', text: (x) => FACTIONS[x.faction].name + ' ' + (x.elite ? 'elite' : ''), filters: [{ id: 'faction', label: 'Any faction', options: Object.entries(FACTIONS).map(([k, f]) => [k, f.name]), test: (x, v) => x.faction === v }, { id: 'cost', label: 'Any cost', options: [...new Set(UNI.map((u) => u.cost))].sort().map((c) => [c, c + ' Power']), test: (x, v) => x.cost === +v }, { id: 'elite', label: 'Elites or not', options: [['y', 'Elites'], ['n', 'Not elites']], test: (x, v) => !!x.elite === (v === 'y') }], groups: Object.entries(FACTIONS).map(([k, f]) => ({ title: f.name, sub: f.text, test: (x) => x.faction === k })), sorts: [{ id: 'usual', label: 'By faction' }, { id: 'cost', label: 'By cost', cmp: (a, b) => a.cost - b.cost }, byName] }),
  dealings: () => gal('dealings', DEAL, 'The Usurper-like run’s gambits: after a round you take one of two, and it changes the cards of your deck.'),
  upgrades: () => gal('upgrades', UPS, 'The Usurper-like run: squares your Ruler may use as well as the eight round it. One after each Lord.', { grid: 'moves', lead: kindLegend(Object.keys(KIND)), filters: [{ id: 'kind', label: 'Any kind', options: Object.entries(KIND).map(([k, v]) => [k, v[0]]), test: (x, v) => x.kind === v }], groups: Object.entries(KIND).map(([k, v]) => ({ title: v[0], sub: cap1(v[1]) + '.', test: (x) => x.kind === k })) }),
  foes: () => gal('foes', FOES, 'What each does is drawn on the board.', { filters: [RUN_FILTER((x) => x.run), { id: 'kind', label: 'Any kind', options: opts(FOES.map((f) => f.kind), String), test: (x, v) => x.kind === v }], groups: [
    ...[['passant', 'Boss', 'Passant-like: bosses', 'The third round of a stage. Its rule holds for the whole match.'], ['gambit', 'Boss', 'Gambonanza-like: bosses', 'The fifth game of a stage. One of their pieces is an elite, which can be taken only last.'], ['rook', 'Boss', 'Rookery-like: bosses', 'One ends each act.'], ['rook', 'Fight', 'Rookery-like: fights', 'Four an act, harder as the run goes on.'], ['usurp', 'Ruler', 'Usurper-like: Rulers', 'Rounds 1, 4 and 7; their Regents in 2, 5 and 8.'], ['usurp', 'Lord', 'Usurper-like: Lords', 'Rounds 3, 6 and 9.'], ['usurp', 'Final boss', 'Usurper-like: final bosses', 'One of these is round 10.']].map(([r, k, title, sub]) => ({ title, sub, test: (x) => x.run === r && x.kind === k }))] }),
  events: () => gal('events', EVE, 'The Rookery-like run: one waits half way through each act.'),
  ladders: () => K.put('ladders', [K.heading('Difficulty', 'Win a run to open its next level. Each level keeps the rules of the ones before it.'),
    h('div', { class: 'gw-grid scenes two' }, Object.entries(LADDERS).map(([id, l]) => K.tile({ href: K.at('ladders', id), id, cls: 'scn', art: scene(SCENES.ladders[id][1], { theme: RUNS[id].look }), name: l.name, meta: `${RUNS[id].name} · ${plural(l.levels.length, 'level')}`, text: `Level 1: ${l.levels[0].text} Level ${l.levels.length}: ${l.levels[l.levels.length - 1].text}` })))], { title: 'Difficulty' }),
};

// ---------------------------------------------------------------- the pages
const all = (section) => ({ pieces: MAIN.map((t) => ({ id: t, name: pName(t) })), squares: SQUARES, badges: BADGES, gambits: GAMB, relics: RELS, potions: POTS, boosts: BOOS, units: UNI, dealings: DEAL, upgrades: UPS, foes: FOES, events: EVE })[section];
/** A page: finds the thing, its neighbours, and more like it. */
function one(section, id, build) {
  const items = all(section), i = items.findIndex((x) => x.id === id);
  if (i < 0) return K.notFound();
  const x = items[i], o = build(x);
  return K.page({ section, sectionName: SECTION[section], title: x.name, ...o, ...K.beside(items, i, (y) => K.at(section, y.id), (y) => y.name) });
}
/** Up to six others of the same sort, after this one in the list. */
const more = (section, x, same, title, grid = 'scenes') => { const l = all(section).filter((y) => same(y)), i = l.findIndex((y) => y.id === x.id), near = [...l.slice(i + 1), ...l.slice(0, i)].slice(0, 6); return near.length ? K.sect(title, null, K.grid(grid, near.map((y) => TILE[section](section === 'pieces' ? y.id : y)))) : null; };
const big = { big: true };
const itemPage = (section, facts, same, title) => (id) => one(section, id, (x) => ({ art: PIC[section](x, big), lead: x.text, facts: facts(x), body: [more(section, x, (y) => same(x, y), title(x))] }));
const ONE = {
  rulesets(id) {
    const r = Object.hasOwn(RUNS, id) && RUNS[id]; if (!r) return K.notFound();
    const foes = FOES.filter((f) => f.run === id && f.kind !== 'Fight'), L = LADDERS[r.ladder], ids = Object.keys(RUNS), i = ids.indexOf(id);
    const pics = { pieces: () => piece('Q', { theme: r.look }), squares: () => PIC.squares(SQUARES.find((s) => SQ_RUN(s.id) === id)), badges: () => PIC.badges(BADGES[0]), gambits: () => PIC.gambits(GAMB[5]), relics: () => PIC.relics(RELS[12]), potions: () => PIC.potions(POTS[9]), boosts: () => boostPic(BOOS[14]), events: () => PIC.events(EVE[1]), units: () => unitCard('u_queen', { w: 80 }), dealings: () => PIC.dealings(DEAL[4]), upgrades: () => PIC.upgrades(UPS[3]) };
    K.page({ section: 'rulesets', sectionName: 'Rulesets', title: r.name, art: opening(id, big), lead: r.text, facts: [['You win', h('span', null, r.win.map((t, j) => [j ? h('br') : null, t]))], ['You lose', r.lose], ...r.facts()],
      body: [K.sect('What is in it', null, K.index(r.has.map((s) => ({ href: K.at(s) + (['pieces', 'squares'].includes(s) ? '?run=' + id : ''), name: SECTION[s], text: '', art: pics[s]() })))),
        K.sect(id === 'usurp' ? 'Who you meet' : 'Its bosses', null, K.grid('scenes', foes.map(TILE.foes))),
        id === 'usurp' ? K.sect('First decks', 'A run begins with the six cards of the faction you choose.', Object.entries(START_DECKS).map(([f, d]) => h('div', { class: 'gw-deck' }, h('b', { class: 'gw-nm' }, FACTIONS[f].name), h('div', { class: 'gw-row' }, d.map((u) => h('a', { href: K.at('units', u), 'aria-label': UNITS[u].name }, unitCard(u, { w: 74 }))))))) : null,
        K.sect('Making it harder', null, ladderGrid(r.ladder, L))], ...K.beside(ids, i, (x) => K.at('rulesets', x), (x) => RUNS[x].name) });
  },
  pieces: (t) => one('pieces', t, () => {
    const m = moveMap(t), at = placesOf(t), boosts = BOOS.filter((b) => b.piece === t), lv = RUN.POOLS.findIndex((p) => p.includes(t)), p = PIECES[t];
    const foe = { buffalo: 'stampede', vampire: 'bloodline', dragonking: 'dragon' }[t], units = { P: 'u_pawn', N: 'u_knight', B: 'u_bishop', R: 'u_rook', Q: 'u_queen' }[t];
    return { art: PIC.pieces(t, big), lead: pText(t), chips: null,
      facts: [['Worth', p.royal ? 'The game' : p.value], ['Found in', at.length ? inRun(...at) : 'No run yet: the engine has it, ready to be used'], ['In a shop', lv >= 0 ? `Level ${lv + 1} of ${RUN.POOLS.length} (Passant-like)` : null], ['Token price', GRUN.PRICE[t] ? money(GRUN.PRICE[t]) + ' (Gambonanza-like)' : null], ['Brought by', foe ? K.link(K.at('foes', foe), FOES.find((f) => f.id === foe).name) : null], ['As a card', units ? K.link(K.at('units', units), `The Realm’s ${UNITS[units].name}`) : null]],
      body: [K.sect('How it moves', null, h('div', { class: 'gw-how' }, moves(t, m, { theme: pLook(t), big: true }), legendOf(m)), ['cannon', 'grasshopper'].includes(t) ? h('p', { class: 'muted' }, 'It needs something to jump over: the pawns are there for that.') : null),
        K.sect('Its boosts', 'In the Rookery-like run.', boosts.length ? K.grid('moves', boosts.map(TILE.boosts)) : null)] };
  }),
  squares: itemPage('squares', (x) => [['Found in', inRun(SQ_RUN(x.id))]], (x, y) => SQ_RUN(x.id) === SQ_RUN(y.id), () => 'More squares'),
  badges: itemPage('badges', (x) => [['Kind', x.kind === 'coin' ? 'Coin: spent once, in a match' : 'Badge: works all run long'], ['Rarity', x.kind === 'coin' ? null : rar(x.rarity)], ['Price', money(x.price)], ['Found in', inRun('passant')], ['You can hold', x.kind === 'coin' ? RUN.COINS : RUN.BADGES]], (x, y) => x.kind === y.kind, (x) => (x.kind === 'coin' ? 'The other coins' : 'More badges')),
  gambits: itemPage('gambits', (x) => [['Rarity', rar(x.rarity)], ['Price', money(x.price)], ['Found in', inRun('gambit')], ['You can hold', GRUN.SLOTS]], (x, y) => x.rarity === y.rarity, (x) => `More ${x.rarity} gambits`),
  relics: itemPage('relics', (x) => [['Rarity', rar(x.rarity)], ['Price', RRUN.BASE[x.rarity] && x.rarity !== 'starter' ? `About ${gold(RRUN.BASE[x.rarity])}` : 'Free: chosen as a run begins'], ['Found in', inRun('rook')], ['You can wear', `${RRUN.SLOTS.relic}, or more with slots you buy`]], (x, y) => x.rarity === y.rarity, (x) => `More ${x.rarity} relics`),
  potions: itemPage('potions', (x) => [['Rarity', rar(x.rarity)], ['Price', gold(x.price)], ['Found in', inRun('rook')], ['Your turn', x.fast ? 'Goes on after you use it' : null], ['A run can begin with it', COMMON_POTIONS.includes(x.id) ? 'Yes' : 'No']], (x, y) => x.rarity === y.rarity, (x) => `More ${x.rarity} consumables`),
  boosts: (id) => one('boosts', id, (x) => { const [m, , type] = boostMap(x.id, x); return { art: boostPic(x, big), lead: x.text,
    facts: [['For', K.link(K.at('pieces', x.piece), 'Every ' + pName(x.piece) + ' of yours')], ['Rarity', rar(x.rarity)], ['A boosted move costs', plural(x.cost || RULESETS.rook.boostCost, 'energy', 'energy')], ['Gives', x.moveEnergy ? `${x.moveEnergy} energy when it moves` : x.captureEnergy ? `${x.captureEnergy} energy when it takes` : null], ['Found in', inRun('rook')]],
    body: [K.sect('The colours', null, legendOf(m, m.moves.size && 'new'), type !== x.piece ? h('p', null, `The board shows a ${pName(type)} beside the ${pName(x.piece)}.`) : null), more('boosts', x, (y) => y.piece === x.piece, `More for the ${pName(x.piece)}`, 'moves')] }; }),
  units: (id) => one('units', id, (x) => { const m = moveMap(x.id), up = x.promo ? moveMap(x.id + '_p') : null, F = FACTIONS[x.faction], in1 = (START_DECKS[x.faction] || []).filter((u) => u === x.id).length;
    return { art: PIC.units(x, big), lead: `A unit of the ${F.name}. ${F.text}`,
      facts: [['Power', x.cost ? x.cost : 'Free'], ['Reserves', `${x.res}: how many of it a match gives you`], ['Faction', K.link(K.at('units') + '?faction=' + x.faction, F.name)], ['Kind', x.elite ? 'Elite: it has no promotion, and Regents bring it' : null], ['In the first deck', in1 ? plural(in1, 'copy', 'copies') : null], ['Found in', inRun('usurp')]],
      body: [K.sect('How it moves', null, h('div', { class: 'gw-how' }, h('figure', null, moves(x.id, m, { theme: LOOK.usurp, big: true }), h('figcaption', null, up ? 'As it comes' : x.name)), up ? h('figure', null, moves(x.id + '_p', up, { theme: LOOK.usurp, was: m, big: true }), h('figcaption', null, 'Promoted: what is new is in yellow')) : null), legendOf(up || m)), more('units', x, (y) => y.faction === x.faction, `More of the ${F.name}`, 'mons')] }; }),
  dealings: itemPage('dealings', () => [['Found in', inRun('usurp')], ['When', 'After a round you take one of two']], () => true, () => 'More deck gambits'),
  upgrades: (id) => one('upgrades', id, (x) => ({ art: PIC.upgrades(x, big), lead: x.text, facts: [['Kind', KIND[x.kind][0]], ['Squares', x.tiles.length], ['Found in', inRun('usurp')], ['When', 'After each Lord']], body: [K.sect('The colour', null, kindLegend([x.kind])), more('upgrades', x, (y) => y.kind === x.kind, `More of this kind`, 'moves')] })),
  foes: (id) => one('foes', id, (x) => { const R = RUNS[x.run], when = { passant: 'Round 3 of a stage', gambit: `Game ${GRUN.GAMES} of a stage`, rook: x.kind === 'Boss' ? (x.acts ? 'The end of act ' + x.acts.join(' or ') : 'The end of an act') : 'A fight on the road', usurp: { Ruler: 'Rounds 1, 4 and 7', Lord: 'Rounds 3, 6 and 9', 'Final boss': `Round ${URUN.ROUNDS}` }[x.kind] }[x.run];
    return { art: x.art(big), lead: x.text, facts: [['Kind', x.kind], ['Ruleset', runChip(x.run)], ['When', when], ['Difficulty', x.diff ? `${x.diff} (fights run from ${span(FOES.filter((f) => f.diff).map((f) => f.diff))})` : null], ['Its army is worth', x.run === 'passant' ? RUN.BOSS.join(', ') + ' in stages 1 to 5' : x.run === 'gambit' ? GRUN.FOE.map((s) => s[GRUN.GAMES - 1]).join(', ') + ' in stages 1 to 5' : null], ['Turns', x.run === 'rook' && x.kind === 'Boss' ? RRUN.BOSS_TURNS : null], ['A win pays', x.run === 'passant' ? money(RUN.REWARD.boss) : x.run === 'rook' ? gold(x.kind === 'Boss' ? RRUN.BOSS_GOLD : RRUN.FIGHT_GOLD) : null]],
      body: [x.tiles ? K.sect('What its Ruler can do', null, h('div', { class: 'gw-how' }, rulerGrid(x.tiles, { type: LORDS[x.id] && LORDS[x.id].ruler || 'K', side: 1, big: true }), kindLegend(Object.keys(x.tiles)))) : null,
        x.faction ? K.sect('Its units', FACTIONS[x.faction].text, K.grid('mons', UNI.filter((u) => u.faction === x.faction).map(TILE.units))) : null,
        more('foes', x, (y) => y.run === x.run && y.kind === x.kind, `More of the ${R.name} run’s`)] }; }),
  events: (id) => one('events', id, (x) => ({ art: PIC.events(x, big), lead: x.text, facts: [['Found in', inRun('rook')], ['When', 'Half way through an act']], body: [K.sect('Your choices', null, h('ul', { class: 'gw-list gw-choices' }, x.choices(sample()).map((c) => h('li', null, c.text)))), more('events', x, () => true, 'More events')] })),
  ladders(id) {
    const L = Object.hasOwn(LADDERS, id) && LADDERS[id]; if (!L) return K.notFound();
    const ids = Object.keys(LADDERS);
    K.page({ section: 'ladders', sectionName: SECTION.ladders, title: `${L.name}: ${RUNS[id].name}`, art: opening(id, big), lead: 'Win a run at the highest level you have to open the next. Each level keeps the rules of the ones before it.', facts: [['Levels', L.levels.length], ['Ruleset', runChip(id)]], body: [K.sect('The levels', null, ladderGrid(id, L))], ...K.beside(ids, ids.indexOf(id), (x) => K.at('ladders', x), (x) => LADDERS[x].name) });
  },
};
let sampleRun = null;
/** A run for the events to look at (they word their choices by what you have). */
const sample = () => (sampleRun = sampleRun || newRookRun({ seed: 1 }));
const ladderGrid = (id, L) => K.grid('scenes', L.levels.map((x, i) => K.tile({ cls: 'scn', art: scene(SCENES.ladders[id][i], { theme: RUNS[id].look }), name: `${i + 1}. ${x.name}`, text: x.text })));

// ---------------------------------------------------------------- what the wiki calls
export async function view(lent, [section, id]) {
  W = lent;
  if (!K) K = makeKit(W, GAME);
  await ready();
  return () => {
    const f = !section ? overview : id ? Object.hasOwn(ONE, section) && ONE[section] : Object.hasOwn(ALL, section) && ALL[section];
    return f ? f(id) : K.notFound();
  };
}

let FOUND = null;
/** Everything in the game, for the wiki's search box: [{ name, text, kind, href, img }]. Its pictures are drawn when first asked for. */
export function search() {
  if (FOUND) return FOUND;
  const at = (...p) => ['#/geekchess', ...p.map(encodeURIComponent)].join('/');
  const row = (section, id, name, text, kind, draw) => { let img = null; return { name, text: text || '', kind, href: at(section, id), get img() { return (img = img || (draw ? draw().toDataURL() : '/site/og/geekchess.jpg')); } }; };
  const items = (section, l, kind) => l.map((x) => row(section, x.id, x.name, x.text, typeof kind === 'function' ? kind(x) : kind));
  return (FOUND = [
    ...Object.keys(RUNS).map((r) => row('rulesets', r, RUNS[r].name, RUNS[r].text, 'Ruleset')),
    ...MAIN.map((t) => row('pieces', t, pName(t), pText(t), 'Piece', () => piece(t, { size: 28, bare: true }))),
    ...items('squares', SQUARES, 'Square'), ...items('badges', BADGES, (x) => cap1(x.kind)), ...items('gambits', GAMB, 'Gambit'), ...items('relics', RELS, 'Relic'), ...items('potions', POTS, 'Consumable'),
    ...BOOS.map((b) => row('boosts', b.id, b.name, b.text, pName(b.piece) + ' boost', () => piece(b.piece, { size: 28, bare: true }))),
    ...UNI.map((u) => row('units', u.id, u.name, '', FACTIONS[u.faction].name + ' unit', () => piece(u.id, { size: 28, bare: true }))),
    ...items('dealings', DEAL, 'Deck gambit'), ...items('upgrades', UPS, 'Ruler upgrade'), ...items('foes', FOES, (x) => x.kind), ...items('events', EVE, 'Event'),
    ...Object.keys(LADDERS).map((l) => row('ladders', l, `${LADDERS[l].name}: ${RUNS[l].name}`, LADDERS[l].levels.map((x) => x.name + ' ' + x.text).join(' '), 'Difficulty')),
  ]);
}
/** Every page there is (the wiki's tests open them all). */
export const PAGES = { rulesets: Object.keys(RUNS), pieces: MAIN, squares: SQUARES.map((x) => x.id), badges: BADGES.map((x) => x.id), gambits: GAMB.map((x) => x.id), relics: RELS.map((x) => x.id), potions: POTS.map((x) => x.id), boosts: BOOS.map((x) => x.id), units: UNI.map((x) => x.id), dealings: DEAL.map((x) => x.id), upgrades: UPS.map((x) => x.id), foes: FOES.map((x) => x.id), events: EVE.map((x) => x.id), ladders: Object.keys(LADDERS) };
/** Which things have no picture of their own yet (the test asks for none). */
export const undrawn = () => [...BADGES.filter((x) => !SCENES[x.kind === 'coin' ? 'coins' : 'badges'][x.id]), ...GAMB.filter((x) => !SCENES.gambits[x.id]), ...RELS.filter((x) => !SCENES.relics[x.id]), ...POTS.filter((x) => !SCENES.potions[x.id]), ...EVE.filter((x) => !SCENES.events[x.id]), ...DEAL.filter((x) => !HANDS[x.id]), ...SQUARES.filter((x) => !SQ_PIC[x.id])].map((x) => x.id).concat(Object.entries(LADDERS).filter(([k, l]) => (SCENES.ladders[k] || []).length !== l.levels.length).map(([k]) => 'ladder ' + k));
