// loaded.js — Loaded on the wiki (#/loaded). The dice are the game's own (loaded/css/loaded.css), and what a roll makes, what it
// scores and how likely it is are asked of its engine, over all 7,776 ways 5 dice can fall.
import * as E from '../../loaded/js/engine.js';
import { runGame, sharedRules, rulesSection, svgUrl } from './rungame.js';
import { plural } from './kit.js';

const U = {};
const { COMBOS, COMBO_ORDER, DICE_KINDS, TRAIN } = E;
const h = (...a) => U.K.h(...a);
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };

// ---------------------------------------------------------------- dice, drawn
const asDice = (l) => l.map((d) => (typeof d === 'number' ? { k: 'plain', v: d } : d));
const die = (d, cls = '') => h('div', { class: `ld-die k-${d.k} ${cls}` }, Array.from({ length: 9 }, (_, i) => h('i', { class: PIPS[d.v].includes(i) ? '' : 'off' })));
/** Dice in a row. o: { used: the ones in the combo (the rest fade), kept: the ones held, big, small } */
export function drawDice(list, o = {}) {
  const l = asDice(list);
  return h('div', { class: 'gw-ld' + (o.big ? ' big' : o.small ? ' small' : ''), style: `--n:${l.length}`, 'data-pic': 'dice', role: 'img', 'aria-label': 'Dice showing ' + l.map((d) => d.v).join(', ') },
    h('div', { class: 'ld-dice' }, l.map((d, i) => die(d, o.kept ? (o.kept.includes(i) ? 'is-kept' : '') : o.used ? (o.used.includes(i) ? 'is-in' : 'is-out') : ''))));
}
const score = (l, ctx) => E.scoreDice(asDice(l), ctx);
/** Dice, their combo ringed, and the sum. */
const scene = (l, ctx, o = {}) => { const r = score(l, ctx); return h('div', { class: 'gw-rg-scene' }, drawDice(l, { ...o, used: r.used }), U.P.sum(r)); };

// ---------------------------------------------------------------- every way they can fall
/** Every roll of 5 dice with these faces, with its combo. */
const rolls = (() => {
  const have = {};
  return (faces) => {
    const key = faces.join('');
    if (have[key]) return have[key];
    const seen = {};   // (the order does not matter: 7,776 rolls are at most 252 different ones)
    for (let n = 0; n < 7776; n++) { const v = [n % 6, Math.floor(n / 6) % 6, Math.floor(n / 36) % 6, Math.floor(n / 216) % 6, Math.floor(n / 1296)].map((i) => faces[i]).sort((a, b) => b - a), k = v.join(''); (seen[k] = seen[k] || { v, n: 0 }).n++; }
    return (have[key] = Object.values(seen).map((x) => ({ ...x, id: E.findCombo(x.v).id })));
  };
})();
const PLAIN = DICE_KINDS.plain.faces;
export const chance = (combo, faces = PLAIN) => rolls(faces).filter((x) => x.id === combo).reduce((n, x) => n + x.n, 0) / 7776;
const pct = (n) => (n === 0 ? 'never' : n >= 0.0995 ? Math.round(n * 100) + '%' : n >= 0.00995 ? Math.round(n * 1000) / 10 + '%' : Math.round(n * 10000) / 100 + '%');
/** The best and the worst roll of a combo. */
const range = (combo) => { const l = rolls(PLAIN).filter((x) => x.id === combo).map((x) => ({ v: x.v, s: score(x.v).score })).sort((a, b) => a.s - b.s); return [l[0], l[l.length - 1]]; };

// ---------------------------------------------------------------- the combos
const SHOW = { five: [5, 5, 5, 5, 5], four: [4, 4, 4, 4, 2], house: [6, 6, 6, 3, 3], straight: [2, 3, 4, 5, 6], run4: [1, 2, 3, 4, 6], three: [5, 5, 5, 2, 1], twopair: [6, 6, 4, 4, 1], pair: [5, 5, 1, 3, 6], none: [1, 2, 4, 5, 6] };
const SAID = { five: 'All five the same.', four: 'Four the same.', house: 'Three the same, and two the same.', straight: 'Five numbers in a row.', run4: 'Four numbers in a row.', three: 'Three the same.', twopair: 'Two the same, twice.', pair: 'Two the same.', none: 'None of the others. All five dice count, for their pips.' };
const sheet = (c) => `${COMBOS[c].chips} x ${COMBOS[c].mult}`;
const combos = {
  label: 'Combos', kind: 'Combo', short: 'What five dice can make.', sub: 'What five dice can make, best first. A roll always counts as the best one it makes.', grid: 'scenes',
  items: COMBO_ORDER.map((c) => ({ id: c, name: COMBOS[c].name, text: SAID[c], icon: dieSvg(SHOW[c][0]) })),
  meta: (x) => sheet(x.id),
  art: (x, big) => scene(SHOW[x.id], {}, { big }),
  cover: () => drawDice(SHOW.house, { used: [0, 1, 2, 3, 4] }),
  facts: (x) => { const [lo, hi] = range(x.id); return [['Worth', `${COMBOS[x.id].chips} Chips x ${COMBOS[x.id].mult} Mult`], ['And', `${E.PIP_CHIPS} Chips for each pip in it`], ['In one roll', pct(chance(x.id))], ['The least it scores', E.fmt(lo.s)], ['The most, untrained', E.fmt(hi.s)], ['Training pays', x.id === 'none' ? 'It cannot be trained' : `+${TRAIN.chips} Chips and +${TRAIN.mult} Mult, for ${TRAIN.price} coins`]]; },
  body: (x) => {
    const { K, P } = U, [lo, hi] = range(x.id), out = [];
    out.push(K.sect('Its worst roll and its best', null, P.figs(P.fig(scene(lo.v)), P.fig(scene(hi.v)))));
    if (x.id !== 'none') out.push(K.sect('Trained', `Training is sold in the shop. Each time you buy it, ${COMBOS[x.id].name} scores more for the rest of the run.`, K.table(['Training', 'Chips', 'Mult', 'These dice score'], [0, 1, 2, 3, 5, 8].map((n) => { const r = score(SHOW[x.id], { train: { [x.id]: n } }); return [n ? 'Level ' + n : 'None', P.num(r.chips), P.num(r.mult), h('b', null, E.fmt(r.score))]; }))));
    const help = Object.keys(CHARM).filter((c) => CHARM[c].dice && rolls(PLAIN).some((r) => r.id === x.id && score(r.v, with1(c)).score > score(r.v, { steady: true, last: true }).score));
    out.push(K.sect('Charms that raise it', 'Each on the roll of this combo it helps the most.', K.grid('scenes', help.map((c) => { const b = bestFor(c, x.id); return K.tile({ href: K.at('charms', c), cls: 'scn', art: scene(b.v, with1(c)), name: E.CHARMS[c].name, meta: '+' + E.fmt(b.up), text: E.CHARMS[c].text }); }))));
    return out;
  },
  after: () => U.K.sect('How often one roll makes them', 'With 5 plain dice, before rolling any again.', U.P.bars(COMBO_ORDER.map((c) => ({ name: COMBOS[c].name, n: chance(c), href: U.K.at('combos', c) })), pct)),
};

// ---------------------------------------------------------------- the dice
function dieSvg(v, bg = '#f4f1ea', pip = '#2a3739') { return `<rect x="4" y="4" width="40" height="40" rx="8" fill="${bg}"/>` + PIPS[v].map((i) => `<circle cx="${13 + (i % 3) * 11}" cy="${13 + Math.floor(i / 3) * 11}" r="4" fill="${pip}"/>`).join(''); }
const DIE_BG = { plain: '#f4f1ea', high: '#ffb3ad', low: '#a9dcff', even: '#c9b8dc', odd: '#b6e6d2', sixer: '#2a3739', gold: '#f3d77a', hot: '#ffbf66', glass: '#d6f2fb' };
const top = (k) => Math.max(...DICE_KINDS[k].faces);
const powered = (k) => ['gold', 'hot', 'glass'].includes(k);
const five = (k, v) => v.map((n) => ({ k, v: n }));
const dice = {
  label: 'Dice', kind: 'Die', short: 'Loaded dice, to swap in for your own.', sub: 'You begin with five plain dice. A die you buy takes the place of one of them, for the rest of the run.', grid: 'mons',
  items: Object.values(DICE_KINDS).map((k) => ({ ...k, icon: dieSvg(Math.max(...k.faces), DIE_BG[k.id], k.id === 'sixer' ? '#f4f1ea' : k.id === 'hot' ? '#c0453d' : undefined) })),
  meta: (x) => (x.price ? plural(x.price, 'coin') : 'Yours at the start'),
  art: (x, big) => drawDice([{ k: x.id, v: top(x.id) }], { big }),
  cover: () => drawDice(['high', 'low', 'even', 'gold', 'hot'].map((k) => ({ k, v: top(k) }))),
  facts: (x) => [['Price', x.price ? plural(x.price, 'coin') : 'Five of them are yours at the start'], ['Its pips add', `${E.PIP_CHIPS} Chips each, in a combo`], ['An average roll', String(Math.round(x.faces.reduce((a, b) => a + b, 0) / 6 * 10) / 10)], ['In a shop', x.price ? `About 1 offer in ${Math.round((Object.keys(DICE_KINDS).length - 1) / 0.3)}` : null]],
  body: (x) => {
    const { K, P } = U, out = [K.sect('Its six faces', null, drawDice(five(x.id, x.faces)))];
    if (powered(x.id)) {
      const mk = (n) => [5, 5, 5, 2, 1].map((v, i) => ({ k: i < n ? x.id : 'plain', v }));
      out.push(K.sect('In a combo', 'Three 5s, with one, two and three of them this die.', K.table(['Dice', 'Chips', 'Mult', 'Coins', 'Score'], [0, 1, 2, 3].map((n) => { const r = score(mk(n)); return [drawDice(mk(n), { small: true, used: r.used }), P.num(r.chips), P.num(r.mult), r.coins ? '+' + r.coins : '0', h('b', null, E.fmt(r.score))]; }))));
      const off = [5, 5, 5, 2, 1].map((v, i) => ({ k: i === 3 ? x.id : 'plain', v }));
      out.push(K.sect('Outside the combo', 'It must be one of the dice that make the combo. Here it is not, so its power does nothing.', scene(off)));
    } else if (x.price) out.push(K.sect('Five of them', `How often one roll makes each combo, if all your dice were ${x.name}s. In brackets, plain dice.`, P.bars(COMBO_ORDER.map((c) => ({ name: COMBOS[c].name, n: chance(c, x.faces), href: K.at('combos', c), color: chance(c, x.faces) > chance(c) ? '#4bc292' : undefined, was: chance(c) })).map((r) => ({ ...r, name: `${r.name} (${pct(r.was)})` })), pct)));
    if (!powered(x.id)) out.push(K.sect('A good roll with five of them', null, P.figs(goodRolls(x.faces).map((v) => { const r = score(five(x.id, v)); return P.fig(h('div', { class: 'gw-rg-scene' }, drawDice(five(x.id, v), { used: r.used }), P.sum(r)), r.name); }))));
    return out;
  },
};
/** The best scoring roll of three combos that these faces can make. */
const goodRolls = (faces) => { const l = rolls(faces).map((x) => ({ ...x, s: score(x.v).score })).sort((a, b) => b.s - a.s), out = []; for (const x of l) if (!out.some((y) => y.id === x.id)) out.push(x); return out.slice(0, 3).map((x) => x.v); };

// ---------------------------------------------------------------- the charms
const CHARM = {
  snake: { does: 'mult', dice: [1, 1, 1, 4, 6] }, boxcars: { does: 'chips', dice: [6, 6, 6, 3, 2] }, evens: { does: 'mult', dice: [2, 2, 4, 4, 6] }, odds: { does: 'mult', dice: [1, 1, 3, 3, 5] },
  steady: { does: 'mult', dice: [5, 5, 5, 2, 1] }, lastturn: { does: 'mult', dice: [4, 4, 4, 4, 2] }, shooter: { does: 'mult', dice: [2, 3, 4, 5, 6] }, pairs: { does: 'chips', dice: [6, 6, 4, 4, 1] },
  lowball: { does: 'mult', dice: [1, 1, 1, 2, 4] }, again: { does: 'more' }, extra: { does: 'more' }, piggy: { does: 'coins' },
};
const with1 = (c) => ({ charms: [c], steady: true, last: true });
/** The roll of a combo that a charm raises the most. */
const bestFor = (c, combo) => rolls(PLAIN).filter((x) => x.id === combo).map((x) => ({ v: x.v, up: score(x.v, with1(c)).score - score(x.v).score })).sort((a, b) => b.up - a.up)[0];
const rollIcon = () => '🎲';
const charmArt = (c, big) => (c.id === 'again' ? U.P.many(E.ROLLS, 1, rollIcon) : c.id === 'extra' ? U.P.many(E.TURNS, 1, rollIcon) : scene(CHARM[c.id].dice, with1(c.id), { big }));
function charmBody(c) {
  const { K, P } = U;
  if (c.id === 'again') return [K.sect('What another roll is worth', 'You have a pair and keep rolling the other three for a third. How often you get at least one:', P.bars([1, 2, 3].map((n) => ({ name: plural(n, 'roll'), n: 1 - Math.pow(5 / 6, 3 * n), now: n === 3 })), pct)), K.sect('Rolls each turn', null, P.figs(P.fig(P.many(E.ROLLS, 0, rollIcon), 'Without it.'), P.fig(P.many(E.ROLLS, 1, rollIcon), 'With it.')))];
  if (c.id === 'extra') return [K.sect('Turns for a level', null, P.bars([{ name: 'Without it', n: E.TURNS }, { name: 'With it', n: E.TURNS + 1, now: true }])), K.sect('What each turn has to score', 'To reach each level’s target, if you share it out.', K.table(['Level', `In ${E.TURNS} turns`, `In ${E.TURNS + 1} turns`], E.TARGETS.map((t, i) => [K.link(K.at('levels', String(i + 1)), 'Level ' + (i + 1)), E.fmt(Math.ceil(t / E.TURNS)), h('b', null, E.fmt(Math.ceil(t / (E.TURNS + 1))))])))];
  const d = CHARM[c.id].dice, a = score(d), b = score(d, with1(c.id));
  const where = COMBO_ORDER.map((k) => ({ k, ...bestFor(c.id, k) })).filter((x) => x.up > 0);
  return [
    K.sect('With it and without it', null, P.versus(a, b), P.lines(b.lines)),
    K.sect('Where it does the most', 'For each combo it can raise, the roll it raises the most.', K.table(['Combo', 'Dice', 'Without', 'With'], where.map((x) => { const r = score(x.v, with1(c.id)); return [K.link(K.at('combos', x.k), COMBOS[x.k].name), drawDice(x.v, { small: true, used: r.used }), E.fmt(score(x.v).score), h('b', { class: 'gw-rg-up' }, E.fmt(r.score))]; }))),
  ];
}

// ---------------------------------------------------------------- the levels
/** The plainest combo whose best roll scores this much, untrained and with no charms (none can: the best there is). */
const enough = (n) => { for (let i = COMBO_ORDER.length - 1; i >= 0; i--) { const b = range(COMBO_ORDER[i])[1]; if (b.s >= n) return { id: COMBO_ORDER[i], ...rolls(PLAIN).filter((x) => x.id === COMBO_ORDER[i]).map((x) => ({ v: x.v, s: score(x.v).score })).filter((x) => x.s >= n).sort((p, q) => p.s - q.s)[0] }; } return { id: 'five', ...range('five')[1] }; };
const share = (l) => Math.ceil(E.TARGETS[l - 1] / E.TURNS);
const levels = {
  each: 'turns', count: E.TURNS, pay: '4 coins, and 2 more for each turn left', text: () => `${E.TURNS} turns.`,
  art: (l, big) => scene(enough(share(l)).v, {}, { big }),
  facts: (l) => [['A roll that does it', U.K.link(U.K.at('combos', enough(share(l)).id), COMBOS[enough(share(l)).id].name)]],
  body: (l) => [U.K.sect('What it takes', `The best roll of each combo, with no training and no charms, and how many of them reach ${E.fmt(E.TARGETS[l - 1])}. You have ${E.TURNS} turns.`,
    U.K.table(['Combo', 'Its best roll', 'Scores', 'How many'], COMBO_ORDER.map((c) => { const b = range(c)[1], n = Math.ceil(E.TARGETS[l - 1] / b.s); return [U.K.link(U.K.at('combos', c), COMBOS[c].name), drawDice(b.v, { small: true, used: score(b.v).used }), E.fmt(b.s), n <= E.TURNS ? h('b', { class: 'gw-rg-up' }, String(n)) : `${n}: too many`]; })))],
};

// ---------------------------------------------------------------- the rules
/** A turn played by one who keeps the dice in the combo and rolls the rest: [{ shown, used, kept }] */
function turn(S) {
  const out = [];
  for (;;) {
    const p = E.preview(S), keep = p.id === 'none' ? [S.shown.indexOf(Math.max(...S.shown))] : p.used, rest = [0, 1, 2, 3, 4].filter((i) => !keep.includes(i));
    out.push({ dice: S.shown.slice(), id: p.id, used: p.used, kept: keep });
    if (!S.rolls || !rest.length) return out;
    E.act(S, { t: 'roll', dice: rest });
  }
}
let PLAYED = null;
/** A first level, played: the first seed whose opening turn gets better with each roll and that clears the level. */
function played() {
  for (let n = 0; !PLAYED && n < 5000; n++) {
    const S = E.create('wiki' + n), turns = [];
    while (S.phase === 'play' && S.level === 1) { const rolled = turn(S); E.act(S, { t: 'score' }); turns.push({ rolled, last: S.last, score: S.score }); }
    const ids = turns[0].rolled.map((r) => COMBO_ORDER.indexOf(r.id));
    if (S.phase === 'shop' && turns.length > 1 && ids.length === 3 && ids[0] > ids[1] && ids[1] > ids[2] && ids[0] < 8) PLAYED = turns;
  }
  return PLAYED;
}
const rules = [
  { id: 'turn', name: 'A turn', text: `Your ${E.DICE} dice are rolled. Keep what you like, and roll the others again: ${E.ROLLS} times at most.`, art: (big) => { const r = played()[0].rolled[0]; return drawDice(r.dice, { kept: r.kept, big }); },
    facts: () => [['Dice', E.DICE], ['Rolls again', `${E.ROLLS} a turn`], ['How many at once', 'Any, or all five'], ['Score early', 'You may score without rolling again']],
    body: () => { const t = played()[0]; return [U.K.sect('One turn', 'The raised dice are kept.', U.P.figs(t.rolled.map((r, i) => U.P.fig(drawDice(r.dice, i < t.rolled.length - 1 ? { kept: r.kept } : { used: r.used }), `${['The first roll', 'The second', 'The last'][i]}: ${COMBOS[r.id].name}.`)))), U.K.sect('What it scored', null, U.P.sum(t.last), U.P.lines(t.last.lines))]; } },
  { id: 'best', name: 'The best combo', text: 'Your dice count as the best combo they make, and only that one.', art: (big) => drawDice(SHOW.house, { used: [0, 1, 2, 3, 4], big }),
    body: () => [U.K.sect('Best first', null, U.K.table(['Combo', 'Dice', 'Chips x Mult'], COMBO_ORDER.map((c) => [U.K.link(U.K.at('combos', c), COMBOS[c].name), drawDice(SHOW[c], { small: true, used: E.findCombo(SHOW[c]).used }), sheet(c)]))),
      U.K.sect('Two at once', 'Three 6s and two 3s are Three of a Kind, a Pair and a Full House. They score as a Full House.', scene(SHOW.house))] },
  { id: 'score', name: 'Scoring', text: `A turn scores Chips x Mult. The combo gives both, and each pip on its dice adds ${E.PIP_CHIPS} Chips.`, art: (big) => scene(SHOW.three, {}, { big }),
    facts: () => [['A pip', `${E.PIP_CHIPS} Chips`], ['Dice outside the combo', 'Add nothing'], ['Fractions', 'Rounded down']],
    body: () => { const r = score(SHOW.three); return [U.K.sect('How it adds up', 'The ringed dice are in the combo. The faded ones add nothing.', scene(SHOW.three), U.P.lines(r.lines)), U.K.sect('The same combo, higher dice', null, U.P.figs([[1, 1, 1, 4, 5], [3, 3, 3, 1, 6], [6, 6, 6, 2, 1]].map((v) => U.P.fig(scene(v)))))]; } },
  { id: 'target', name: 'The target', text: `You have ${E.TURNS} turns to reach a level’s target. Reach it and the level ends at once.`, art: () => { const t = played(); return U.P.meter(t[t.length - 2].score, E.TARGETS[0]); },
    facts: () => [['Turns', `${E.TURNS} a level`], ['Turns left', 'Pay 2 coins each'], ['Not reached', 'The run is over']],
    body: () => [U.K.sect('A first level, played', null, U.P.figs(played().map((t, i) => U.P.fig(h('div', { class: 'gw-rg-scene' }, drawDice(t.last.dice, { used: t.last.used }), U.P.sum(t.last), U.P.meter(t.score, E.TARGETS[0])), `Turn ${i + 1}: ${t.last.name}.`))))] },
  { id: 'training', name: 'Training', text: `Each time you train a combo it scores +${TRAIN.chips} Chips and +${TRAIN.mult} Mult, for the rest of the run.`, art: (big) => scene(SHOW.pair, { train: { pair: 3 } }, { big }),
    facts: () => [['Price', plural(TRAIN.price, 'coin')], ['How often', 'As many times as you like'], ['Which combos', 'Any but Scatter']],
    body: () => [U.K.sect('A pair, trained', null, U.P.figs([0, 1, 2, 4].map((n) => U.P.fig(scene(SHOW.pair, { train: { pair: n } }), n ? `Trained ${n === 1 ? 'once' : n + ' times'}.` : 'Not trained.')))), U.K.sect('Every combo, trained three times', null, U.K.table(['Combo', 'Not trained', 'Three times'], COMBO_ORDER.filter((c) => c !== 'none').map((c) => [U.K.link(U.K.at('combos', c), COMBOS[c].name), E.fmt(score(SHOW[c]).score), h('b', null, E.fmt(score(SHOW[c], { train: { [c]: 3 } }).score))])))] },
  { id: 'swap', name: 'Loaded dice', text: 'A die you buy takes the place of one of your five. You choose which.', art: (big) => drawDice([5, 5, { k: 'hot', v: 5 }, { k: 'glass', v: 2 }, 1], { big }),
    facts: () => [['You always have', `${E.DICE} dice`], ['The die it replaces', 'Is gone for good'], ['The same die twice', 'You can fill all five places with one kind']],
    body: () => [U.K.sect('All of them', null, U.K.grid('mons', Object.values(DICE_KINDS).map((k) => U.K.tile({ href: U.K.at('dice', k.id), art: drawDice([{ k: k.id, v: top(k.id) }]), name: k.name, text: k.text })))), U.K.sect('Five hot dice', null, scene(five('hot', [4, 4, 4, 4, 2])))] },
  ...sharedRules(E, U, { seed: 'table', start: 4, leftover: '2 more for each turn left', charmArt, kinds: [['A charm', 0.4, '#/loaded/charms'], ['Training', 0.3, '#/loaded/rules/training'], ['A die', 0.3, '#/loaded/dice']], coinFacts: [['A Gold Die', '1 coin each time it is in a combo']],
    offer: (o) => (o.t === 'charm' ? { name: E.CHARMS[o.id].name, text: E.CHARMS[o.id].text, art: U.P.charmDot(), href: U.K.at('charms', o.id) }
      : o.t === 'train' ? { name: COMBOS[o.id].name + ' training', text: `+${TRAIN.chips} Chips and +${TRAIN.mult} Mult`, art: drawDice(SHOW[o.id], { small: true }), href: U.K.at('combos', o.id) }
        : { name: DICE_KINDS[o.id].name, text: DICE_KINDS[o.id].text, art: drawDice([{ k: o.id, v: top(o.id) }]), href: U.K.at('dice', o.id) }) }),
];

export const { view, search, PAGES, undrawn } = runGame({
  id: 'loaded', name: 'Loaded', css: '/loaded/css/loaded.css', E, U,
  lead: `Roll five dice, keep the good ones, roll the rest again, and score what they make. ${E.LEVELS} levels, ${E.TURNS} turns each, and dice you can load.`,
  levels, charms: { does: Object.fromEntries(Object.entries(CHARM).map(([k, v]) => [k, v.does])), odds: 0.4, art: charmArt, body: charmBody },
  sections: { rules: rulesSection(rules), combos, dice, levels: 'levels', charms: 'charms' },
  overview: () => [U.K.sect('The combos', 'Best first, with what each is worth before its pips.', U.K.table(['Combo', 'Dice', 'Chips x Mult', 'In one roll'], COMBO_ORDER.map((c) => [U.K.link(U.K.at('combos', c), COMBOS[c].name), drawDice(SHOW[c], { small: true, used: E.findCombo(SHOW[c]).used }), sheet(c), pct(chance(c))])))],
});
/** What the pages show (for the test). */
export const examples = () => ({ show: SHOW, charms: Object.entries(CHARM).filter(([, c]) => c.dice).map(([id, c]) => ({ id, without: score(c.dice), with: score(c.dice, with1(id)) })), played: played() && played().length });
export { svgUrl };
