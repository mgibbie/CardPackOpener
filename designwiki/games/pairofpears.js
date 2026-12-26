// pairofpears.js — the wiki of PAIR OF PEARS (/pairofpears/): how it plays, and a page for each fruit, condition, charm and
// level. Names, costs and texts are read from the game's rules (pairofpears/js/pear.js); every picture with numbers under it is
// a run set up and played on those rules (./pairofpears_art.js). The EXACT notes are written from that code, and
// overworld/tests/designwiki_pairofpears_test.mjs plays each of them.
import * as A from './pairofpears_art.js';
import { makeKit, plural } from './kit.js';
import { parts } from './rungame.js';

const R = A.rules, { C, half } = A, NAME = 'Pair of Pears';
const TABS = [['rules', 'Rules'], ['fruit', 'Fruit'], ['conditions', 'Conditions'], ['charms', 'Charms'], ['levels', 'Levels']];
let K = null, h = null, P = null;
const at = (...p) => ['#/pair-of-pears', ...p.map((x) => encodeURIComponent(x))].join('/');
const cap = R.cap, many = (f) => ({ cherry: 'Cherries', peach: 'Peaches', potato: 'Potatoes', tomato: 'Tomatoes', strawberry: 'Strawberries', broccoli: 'Broccoli' }[f] || cap(f) + 's');
const condName = (k) => R.COND_INFO[k].name, charmName = (id) => R.CHARMS[id].name;
const LCH = (id, text) => K.link(at('charms', id), text || charmName(id)), LCO = (k, text) => K.link(at('conditions', k), text || condName(k)), LRU = (id, text) => K.link(at('rules', id), text), LFR = (f, text) => K.link(at('fruit', f), text || cap(f));

// ---------- what the game's own texts leave out
const EXACT = {
  special: 'Every Pear has it, always; it is never sold. Matching the two Pears ends the level on the spot: the pairs still on the table count as cleared but pay nothing.',
  juicy: 'Triples everything that card earns: its Berries (base, Fresh, Tart), its Hearts (Tart, Manzana Charm) and its Stars (Golden).',
  golden: 'A fruit that carries Golden has it on both cards, so its pair is worth +100 Stars.',
  fresh: '+10 Berries for each Fresh card: +20 for the pair.',
  tart: 'Only if the pair is one of the first 3 pairs matched this level: +10 Berries and +½ Heart for each Tart card (+20 Berries and +1 Heart for the pair). From the 4th pair on it gives nothing.',
  sticky: 'After a mismatch the card does not turn back. Any two face-up cards of the same fruit pair up by themselves, so the next time you flip its partner the pair is made without spending a guess.',
  rotten: 'The pair pays nothing at all (no Berries, Hearts or Stars, whatever else is on the cards) and those two cards are gone for the rest of the run: every later level deals one pair fewer of that fruit.',
  flutter: 'After the pair is matched, one random face-down card is shown for 1 second. It is a peek, not a flip: it does not count as face up.',
};
// each charm: { exact, with: fruits and conditions it works with, figs: [[a run to play (./pairofpears_art.js play), caption]] }
const APPLES = [C('apple'), C('apple'), C('orange'), C('orange')], MISS = [C('apple'), C('orange'), C('apple'), C('orange')], LIMES = [C('kiwi'), C('orange'), C('kiwi'), C('orange')];
const END = [C('pear'), C('pear'), C('apple'), C('orange'), C('apple'), C('orange')];
const CH = {
  coconut: { exact: 'Counted per level. Checked first: while it still has a free mismatch left, Lime and Rhubarb are not used.', rules: ['covers'],
    show: { cards: MISS, steps: [[1, 2], [1, 2], [1, 2]] }, caps: ['The 1st mismatch of the level', 'The 2nd', 'The 3rd costs a half as usual'] },
  grape: { exact: 'Base Berries become +2 per card (+4 per pair) instead of +1 per card. Juicy triples it.', conds: ['juicy'],
    show: { cards: APPLES, steps: [[1, 2]] }, caps: ['A plain pair'], also: [[{ cards: [C('apple', 'juicy'), C('apple', 'juicy'), C('orange'), C('orange')], steps: [[1, 2]] }, 'A Juicy pair']] },
  manzana: { exact: '+¾ Heart per card, so +1½ for the pair. Juicy triples it. Hearts never go above 15.', conds: ['juicy'], fruits: ['apple', 'pepper'],
    show: { cards: APPLES, steps: [[1, 2]] }, caps: ['A pair of Apples'], also: [[{ cards: [C('pepper', 'juicy'), C('pepper', 'juicy'), C('orange'), C('orange')], steps: [[1, 2]] }, 'Juicy Peppers']] },
  rhubarb: { exact: 'Only while you hold more than 15 Berries, and only if Coconut and Lime did not already cover the mismatch.', rules: ['covers'],
    show: { cards: MISS, berries: 20, steps: [[1, 2], [1, 2]] }, caps: ['20 Berries in hand', '15 left: too few, so it costs a half Heart'] },
  crabapple: { exact: 'No Apple may be flipped at all that level, so it pays when the level ends early: match the Pears before touching an Apple. Once the Apples have rotted out of your deck it pays every level.', fruits: ['apple', 'pear'], conds: ['rotten'],
    show: { cards: END, steps: [[1, 2]] }, caps: ['The Pears matched, no Apple seen'], also: [[{ cards: END, steps: [[3, 4], [1, 2]] }, 'An Apple was flipped first: only the pair’s own Berries', 1]] },
  eggplant: { exact: 'Four extra Kiwi cards (two more pairs), each Tart, in every level from the next one on. They stay even if the charm is sold. Only the first Eggplant you buy adds them.', fruits: ['kiwi'], conds: ['tart'] },
  pumpkin: { exact: 'On top of the +2 Hearts every cleared level gives.', rules: ['ends'], show: { cards: END, steps: [[1, 2]] }, caps: ['A level cleared'] },
  lime: { exact: 'Counted per level. You need at least 1 Berry. Used only when Coconut has no free mismatch left.', fruits: ['lemon', 'kiwi', 'avocado'], rules: ['covers'],
    show: { cards: LIMES, berries: 6, steps: [[1, 2]] }, caps: ['A Kiwi and an Orange'], also: [[{ cards: MISS, berries: 6, steps: [[1, 2]] }, 'An Apple and an Orange: neither is a Lemon, Kiwi or Avocado'], [{ cards: LIMES, steps: [[1, 2]] }, 'No Berries to pay with']] },
  pineapple: { exact: 'One of the seven shop conditions (never Special), on a random fruit from the level just cleared. It is a deck boost: every card of that fruit has it from the next level on.', rules: ['boosts'] },
  olive: { exact: 'It reads the Hearts you finished the level with, before the +2 for clearing. Finish on ½ or 1 Heart and you get 3 more Hearts on top of that +2, and +15 Berries.', rules: ['ends'],
    show: { cards: END, hearts: 1, steps: [[1, 2]] }, caps: ['Cleared on 1 Heart'], also: [[{ cards: END, hearts: 1.5, steps: [[1, 2]] }, 'Cleared on 1½: too healthy']] },
  egg: { exact: 'It is bought at sell value 3, then 8, 13, 18 … Its only use is to be sold.', rules: ['slots'] },
  plum: { exact: 'Each of the two cards gains every condition the other has, for the rest of that level only. It triggers on every match and every mismatch, and each trigger has a 1 in 4 chance to destroy the charm.', conds: ['golden', 'fresh', 'sticky'] },
  mango: { exact: 'A deck boost on a random fruit from the level just cleared: every card of that fruit is Juicy from the next level on.', conds: ['juicy'], rules: ['boosts'] },
  onion: { exact: '+4 Berries per ½ Heart actually lost. A mismatch that Coconut, Lime or Rhubarb covered loses no Heart and pays nothing.', rules: ['mismatch'], show: { cards: MISS, steps: [[1, 2]] }, caps: ['A mismatch'], also: [[{ cards: MISS, charms: ['onion', 'coconut'], steps: [[1, 2]] }, 'Coconut covers it: no Heart lost, no Berries']] },
  persimmon: { exact: 'Triggers when a mismatch takes you to 0 Hearts: you are set to 1 Heart, your Berries go to 0 and the charm is gone. It is the only charm that costs 20.', rules: ['run'],
    show: { cards: MISS, hearts: 0.5, berries: 12, steps: [[1, 2]] }, caps: ['The last half Heart, lost'] },
};

// ---------- pictures
const fig = (...a) => P.fig(...a), figs = (...a) => P.figs(...a.flat()), four = (...a) => h('div', { class: 'gw-pp-four' }, figs(...a)), dots = (l) => h('ul', { class: 'gw-list' }, l.map((x) => h('li', null, x)));
/** Frames of a run: caps[i] under step i (no caption: that step is not shown). */
const frames = (o, caps, only) => { const run = A.play(o); return run.map((s, i) => [s, i]).filter(([, i]) => (only == null ? caps[i] : i === only)).map(([s, i]) => fig(A.frame(s), only == null ? caps[i] : caps[0])); };
const first = (o, i = 0) => A.frame(A.play(o)[i]);
/** Cards with a name under each, every one a link. list: [{ fruit, conds, href, name, under }] */
const combos = (list) => h('div', { class: 'gw-pp-combos', 'data-pic': 'cards' }, list.map((x) => h('a', { class: 'gw-pp-combo', href: x.href }, A.card(x.fruit, x.conds), h('b', null, x.name), x.under || null)));
const charmRow = (ids) => h('div', { class: 'gw-pp-combos wide' }, ids.map((id) => h('a', { class: 'gw-pp-combo', href: at('charms', id) }, A.charm(id, false), h('b', null, charmName(id)), h('span', { class: 'muted' }, R.CHARMS[id].desc))));
/** A fruit to show a condition on: not the fruit the charms read. */
const showOn = (k) => (k === 'special' ? 'pear' : { juicy: 'orange', golden: 'apple', fresh: 'watermelon', tart: 'kiwi', sticky: 'peach', rotten: 'tomato', flutter: 'cherry' }[k]);
const berry = () => A.icon('berry', 'Berries');
/** The shop's three offers, drawn as in the game. big: with their words, and as links */
function shop(o, big) {
  const v = A.shopOf(o), l = v.offers.slice(0, 3).filter(Boolean);
  return h('div', { class: 'gw-rg-shop gw-pp-shop' + (big ? '' : ' small'), 'data-pic': 'shop' }, l.map((x) => {
    const c = x.kind === 'charm', name = c ? charmName(x.id) : condName(x.cond) + ' ' + cap(x.fruit), text = c ? R.CHARMS[x.id].desc : R.COND_INFO[x.cond].desc;
    return h(big ? 'a' : 'span', { class: 'gw-rg-offer', href: big ? (c ? at('charms', x.id) : at('conditions', x.cond)) : null }, h('span', { class: 'gw-rg-offart' }, c ? A.charm(x.id, false) : A.card(x.fruit, [x.cond])),
      h('span', { class: 'gw-rg-offtxt' }, h('b', null, name), h('br'), text), h('span', { class: 'gw-rg-price' + (x.cost > v.berries ? ' is-dear' : '') }, String(x.cost)));
  }));
}
const eggs = (n, big) => h('span', { class: 'gw-pp-slots' }, Array.from({ length: n }, (_, i) => A.charm('egg', 3 + 5 * i, big)));
const deckOf = (n) => A.dealt(n).map((c) => ({ ...c }));
const tableOf = (n, up, cls) => { const l = deckOf(n); return A.table(l, R.gridFor(l.length)[0], () => up, cls); };

// ---------- rules
const COVER = { cards: LIMES, charms: ['coconut', 'lime', 'rhubarb'], berries: 20, steps: Array.from({ length: 8 }, () => [1, 2]) };
function covers(n = 8) {
  return h('div', { class: 'gw-pp-covers', 'data-pic': 'covers' }, A.play(COVER).slice(0, n).map((s, i) => {
    const who = s.fx.find((f) => f.kind === 'mismatch').saved, paid = s.before.berries - s.after.berries;
    return h('span', { class: 'gw-pp-cover' }, h('small', null, String(i + 1)), A.icon(who || 'heart', who ? charmName(who) : 'Heart'), h('b', null, who ? (paid ? ['−' + paid, berry()] : 'free') : '−' + half(s.before.hearts - s.after.hearts)));
  }));
}
const ENDS = { cards: END, charms: ['pumpkin', 'olive', 'crabapple', 'egg'], hearts: 1, steps: [[1, 2]] };
const STICK = { cards: [C('peach', 'sticky'), C('orange'), C('peach', 'sticky'), C('orange'), C('kiwi'), C('kiwi')], steps: [[1, 2], [3]] };
const counters = () => h('span', { class: 'gw-pp-says' }, [['heart', 3], ['berry', 0], ['star', 0]].map(([k, n]) => h('span', { class: 'gw-pp-delta' }, A.icon(k), h('b', null, String(n)))));
const RULES = [
  { id: 'run', name: 'A run', icon: 'pear', text: `${R.MAX_LEVEL} levels, each with one more fruit than the last. Run out of Hearts and it is over.`,
    art: (big) => h('div', { class: 'gw-pp-frame' }, tableOf(1, false, big ? 'mid' : ''), counters()),
    facts: () => [['You start with', '3 Hearts, 0 Berries, 0 Stars, no charms'], ['Level 1', '6 cards'], [`Level ${R.MAX_LEVEL}`, R.FRUITS.length * 2 + ' cards'], ['Won by', `clearing level ${R.MAX_LEVEL}`], ['Lost by', 'a mismatch that takes you to 0 Hearts']],
    body: () => [K.sect('How it goes', null, P.lines([
      ['Clear the level: match every pair, or match the two ', LFR('pear', 'Pears'), ', which ends it at once.'],
      ['+2 Hearts, and whatever your ', K.link(at('charms'), 'charms'), ' pay for a cleared level.'],
      ['The ', LRU('shop', 'Level Shop'), ', then the next level, with one new fruit.'],
      [`After level ${R.MAX_LEVEL} there is no shop: the run is won.`]])),
    K.sect('What stays with you', null, dots(['Hearts, Berries, Stars, charms and deck boosts carry from level to level.', 'Which cards were where does not: every level is dealt afresh.', 'The run is saved after every action. Continue on the menu picks it up on the same frame, and friends can watch it live.'])),
    K.sect('The first four levels', null, figs([1, 2, 3, 4].map((n) => fig(tableOf(n, true, 'mid'), K.link(at('levels', String(n)), 'Level ' + n)))))] },
  { id: 'pair', name: 'A pair', icon: 'apple', text: 'Flip two cards. The same fruit: both leave the table and pay +1 Berry each.', art: () => first({ cards: APPLES, steps: [[1, 2]] }),
    facts: () => [['A plain pair', A.payNode(A.pays('apple', []))], ['Paid', 'card by card: each of the two is paid for its own conditions']],
    body: () => [K.sect('The same pair, with something on it', 'What a matched pair pays, by its condition.', combos(R.CONDITIONS.map((k) => ({ fruit: 'apple', conds: [k], href: at('conditions', k), name: condName(k) + ' Apples', under: A.payNode(A.pays('apple', [k])) })))),
      K.sect('With a charm', null, charmRow(['grape', 'manzana', 'plum']))] },
  { id: 'mismatch', name: 'A mismatch', icon: 'heart', text: 'Two different fruits cost ½ Heart, and both cards turn back.', art: () => first({ cards: MISS, steps: [[1, 2]] }),
    facts: () => [['Costs', '½ Heart'], ['The cards turn back', 'after ¾ of a second; nothing can be flipped until they do'], ['At 0 Hearts', 'the run is over']],
    body: () => [K.sect('Charms that soften it', ['Only one charm pays for a mismatch: ', LRU('covers', 'the order they are asked in'), '.'], charmRow(['coconut', 'lime', 'rhubarb', 'onion', 'persimmon'])),
      K.sect('How many to expect', ['Even a perfect memory misses: ', K.link(at('levels'), 'every level’s page'), ' says how often.'], missBars())] },
  { id: 'pears', name: 'The two Pears', icon: 'pear', text: 'Match them and the level ends on the spot. The pairs still on the table pay nothing.', art: () => first({ cards: END, steps: [[1, 2]] }),
    facts: () => [['They pay', A.payNode(A.pays('pear', []))], ['The rest of the table', 'counts as cleared, pays nothing'], ['A cleared level', '+2 Hearts, however it was cleared']],
    body: () => [K.sect('Early or late?', 'A way out of a level that is going badly, or a pair to leave alone until everything else is paid.', dots([
      'Early: fewer mismatches, and the +2 Hearts all the same.', ['Late: every pair pays its Berries, and the ', LCO('golden'), ' ones their Stars.'], ['Early is also what ', LCH('crabapple'), ' wants: no Apple seen.']])),
    K.sect('Pears can carry more', 'The shop, Pineapple and Mango can pick the Pears like any other fruit.', combos(['golden', 'fresh', 'sticky', 'rotten'].map((k) => ({ fruit: 'pear', conds: ['special', k], href: at('conditions', k), name: condName(k) + ' Pears', under: A.payNode(A.pays('pear', [k])) }))),
      P.p('Rotten Pears end their level as usual, and then they are gone: no later level has Pears to end it early.'))] },
  { id: 'faceup', name: 'Face-up cards pair themselves', icon: 'pin', text: 'Two of a fruit face up at once are matched without a guess.', art: () => first(STICK, 1),
    facts: () => [['Happens with', LCO('sticky', 'Sticky cards')], ['Not with', [LCO('flutter', 'a Flutter peek'), ': the card shown is still face down']]],
    body: () => [K.sect('Step by step', null, figs(frames(STICK, ['A mismatch. The Sticky Peach stays up; the Orange turns back.', 'One flip: the other Peach pairs with it at once.'])))] },
  { id: 'hearts', name: 'Hearts', icon: 'heart', text: `Your life. A run starts with 3 and holds ${R.MAX_HEARTS} at most.`, art: () => A.hearts(2.5, 5, 'big'),
    facts: () => [['Start', '3'], ['Most you can hold', String(R.MAX_HEARTS)], ['A mismatch', '−½'], ['A cleared level', '+2']],
    body: () => [K.sect('Where they come from', null, figs(frames({ cards: END, steps: [[1, 2]] }, ['Clearing a level: +2']), frames({ cards: [C('kiwi', 'tart'), C('kiwi', 'tart'), C('orange'), C('orange')], steps: [[1, 2]] }, [[LCO('tart', 'Tart'), ', in the first 3 pairs: +1']]))),
      K.sect('Charms', null, charmRow(['manzana', 'pumpkin', 'olive', 'persimmon']))] },
  { id: 'berries', name: 'Berries', icon: 'berry', text: 'Money. Pairs pay them; the Level Shop takes them.', art: () => A.row('berry', 5, 'Berries'),
    facts: () => [['Start', '0'], ['Limit', 'none'], ['A charm', '6 (Persimmon 20)'], ['A condition', String(R.CONDITION_COST)]],
    body: () => [K.sect('What pairs pay', null, combos([[], ['fresh'], ['tart'], ['juicy'], ['juicy', 'fresh']].map((c) => ({ fruit: 'orange', conds: c, href: c.length ? at('conditions', c[c.length - 1]) : at('fruit', 'orange'), name: c.map(condName).join(' ') || 'Plain', under: A.payNode(A.pays('orange', c)) })))),
      K.sect('Charms that pay Berries', null, charmRow(['grape', 'crabapple', 'onion', 'olive', 'egg'])), K.sect('Charms that take them', null, charmRow(['lime', 'rhubarb', 'persimmon']))] },
  { id: 'stars', name: 'Stars', icon: 'star', text: 'The run’s score, and the one thing you keep. Only Golden pairs give them.', art: () => A.row('star', 3, 'Stars'),
    facts: () => [['A Golden pair', '+100'], ['A Juicy Golden pair', '+' + A.pays('apple', ['golden', 'juicy']).stars], ['Spent on', 'nothing during the run'], ['Afterwards', 'paid to your account: Stars are the money of the whole site']],
    body: () => [K.sect('Golden pairs', null, figs(frames({ cards: [C('apple', 'golden'), C('apple', 'golden'), C('orange'), C('orange')], steps: [[1, 2]] }, [[LCO('golden'), ' Apples']]), frames({ cards: [C('apple', 'golden', 'juicy'), C('apple', 'golden', 'juicy'), C('orange'), C('orange')], steps: [[1, 2]] }, [[LCO('juicy'), ' and Golden: three times as many']]))),
      K.sect('Getting paid', null, dots(['Signed in: the run’s Stars go to your account when it ends, all of them, after the server has played the run again to check it.', 'A guest’s run, or one with a seed you typed in, is practice and pays none.']))] },
  { id: 'boosts', name: 'Deck boosts', icon: 'juicebox', text: 'A condition belongs to a fruit: buy Tart Kiwi and every Kiwi is Tart from the next level on.', art: () => A.pair('kiwi', ['tart']),
    facts: () => [['Lasts', 'for the rest of the run'], ['On', 'every card of that fruit'], ['A second copy', 'does nothing (the game shows it as ×2)'], ['Different ones', 'add up on the same fruit']],
    body: () => [K.sect('Where they come from', null, dots([[LRU('shop', 'The Level Shop'), `: one a shop, ${R.CONDITION_COST} Berries`], [LCH('pineapple'), ': a random one, free, every level'], [LCH('mango'), ': Juicy on a random fruit, every level'], [LCH('eggplant'), ': its four Kiwis come Tart'], [LCH('plum'), ': copies them between two cards, for one level']])),
      K.sect('One fruit, more and more boosts', 'What its pair pays.', combos([['fresh'], ['fresh', 'golden'], ['fresh', 'golden', 'juicy'], ['fresh', 'golden', 'juicy', 'tart'], ['fresh', 'golden', 'juicy', 'tart', 'rotten']].map((c) => ({ fruit: 'kiwi', conds: c, href: at('conditions', c[c.length - 1]), name: '+ ' + condName(c[c.length - 1]), under: A.payNode(A.pays('kiwi', c)) }))))] },
  { id: 'shop', name: 'The Level Shop', icon: 'berry', text: 'After every level but the last: two charms and one condition.', art: (big) => shop({ seed: 'SHOP1' }, big),
    facts: () => [['Charms', 'two you do not own, from the ones you can afford'], ['If you can afford none', 'two you cannot buy yet'], ['A condition', `one of seven, for a fruit of the level just cleared, ${R.CONDITION_COST} Berries`], ['New offers', 'none: what is there when the shop opens is all there is']],
    body: () => [K.sect('Shops as they come up', null, figs(fig(shop({ seed: 'SHOP2', berries: 40 }, true), 'After level 4 with more than 40 Berries'), fig(shop({ seed: 'SHOP3', berries: 14, level: 2 }, true), 'After level 2 with 16'), fig(shop({ seed: 'SHOP4', berries: 0, level: 3 }, true), 'With 2 Berries: nothing you can buy'))),
      K.sect('Selling', null, P.p('A charm can be sold here too: ', LRU('slots', 'charm slots and selling'), '.'))] },
  { id: 'slots', name: 'Charm slots and selling', icon: 'egg', text: 'Four charms at most. In the shop you can sell one for half its price.', art: () => A.slots(['coconut', 'grape', 'egg']),
    facts: () => [['Slots', '4'], ['A charm for 6 sells for', String(A.sellOf('grape'))], ['Persimmon sells for', String(A.sellOf('persimmon'))], ['With four full', 'you must sell one before you can buy another']],
    body: () => [K.sect('How to sell', null, dots(['With a mouse: drag the charm onto the Sell tile.', 'On a phone: tap the charm, then Sell.', 'It pays what is written on its tag.'])), K.sect('The one that grows', ['The ', LCH('egg'), ' gains 5 for every level you clear with it.'], h('div', { class: 'gw-pp-wide' }, eggs(6)))] },
  { id: 'covers', name: 'Who pays for a mismatch', icon: 'coconut', text: 'Coconut first, then Lime, then Rhubarb. Only then a Heart.', art: () => covers(8),
    facts: () => [['1st', [LCH('coconut'), ': free, twice a level']], ['2nd', [LCH('lime'), ': 1 Berry, four times a level, with a Lemon, Kiwi or Avocado']], ['3rd', [LCH('rhubarb'), ': 5 Berries, while you hold more than 15']], ['Otherwise', '½ Heart']],
    body: () => [K.sect('All three at once', 'Eight mismatches in a row with a Kiwi, starting with 20 Berries. Under each: who paid, and how much.', covers(8)), K.sect('The charms', null, charmRow(['coconut', 'lime', 'rhubarb']))] },
  { id: 'ends', name: 'When a level is cleared', icon: 'pumpkin', text: '+2 Hearts, then your charms, always in the same order.', art: () => first(ENDS),
    facts: () => [['Everyone', '+2 Hearts'], ['Then', 'Pumpkin, Olive, Crabapple, Egg, Pineapple, Mango']],
    body: () => [K.sect('In this order', null, P.lines([['+2 Hearts'], [LCH('pumpkin'), ': +1 Heart'], [LCH('olive'), ': +3 Hearts and +15 Berries, if you finished on 1 Heart or less (before the +2)'], [LCH('crabapple'), ': +10 Berries, if no Apple was flipped'], [LCH('egg'), ': its sell value grows by 5'], [LCH('pineapple'), ': a random condition on a random fruit'], [LCH('mango'), ': Juicy on a random fruit']])),
      K.sect('Four of them at once', 'The two Pears, matched on 1 Heart with no Apple seen. The Berries include the pair’s own 2.', first(ENDS))] },
];

// ---------- fruit, conditions, charms, levels
const FRUIT = R.FRUITS.map((f, i) => {
  const level = Math.max(1, i - 1), charms = R.CHARM_ORDER.filter((id) => (CH[id].fruits || []).includes(f));
  return { id: f, name: cap(f), level, charms, text: f === 'pear' ? 'The pair that ends a level. In every level.' : level === 1 ? 'In every level.' : `From level ${level} on.` };
});
const CONDS = R.COND_ORDER.map((k) => ({ id: k, name: condName(k), text: R.COND_INFO[k].desc }));
const CHARM = R.CHARM_ORDER.map((id) => ({ id, name: charmName(id), text: R.CHARMS[id].desc, ...CH[id] }));
const LEVELS = R.LEVEL_DECKS.map((d, i) => { const n = i + 1, [cols, rows] = R.gridFor(d.length * 2); return { id: String(n), n, name: 'Level ' + n, fruits: d, cards: d.length * 2, cols, rows, fresh: i ? d[d.length - 1] : null, text: `${d.length * 2} cards, ${cols} × ${rows}. ${i ? 'New: ' + cap(d[d.length - 1]) + '.' : 'Pears, Apples and Oranges.'}` }; });
const inLevels = (x) => R.MAX_LEVEL - x.level + 1;
const one1 = (n) => (Math.round(n * 10) / 10).toLocaleString('en-US');
const missBars = (now) => P.bars(LEVELS.map((l) => ({ name: l.name, n: Math.round(A.average(l.n, true).misses * 10) / 10, href: at('levels', l.id), now: l.n === now })), (n) => one1(n) + ' misses');

function condBody(x) {
  const k = x.id, on = showOn(k), rest = on === 'orange' ? 'lemon' : 'orange', body = [];
  if (k === 'special') return [K.sect('Matched early', null, figs(frames({ cards: END, steps: [[1, 2]] }, ['The Pears are matched and the level is cleared: the Apples and Oranges pay nothing, the +2 Hearts come all the same.']))), K.sect('More about it', null, P.p(LRU('pears', 'The two Pears'), ': when to match them, and what else they can carry.'))];
  const cs = C(on, k), run = { cards: [cs, cs, C(rest), C(rest), C('avocado'), C('avocado')], steps: [[1, 2]] };
  if (k === 'sticky') body.push(K.sect('How it plays', null, figs(frames(STICK, ['A mismatch. The Sticky Peach stays up; the Orange turns back.', 'One flip: the other Peach pairs with it at once.']))));
  else if (k === 'tart') body.push(K.sect('How it plays', null, figs(frames(run, ['The 1st pair of the level (the 2nd and 3rd are the same)']), frames({ ...run, pairs: 3 }, ['The 4th pair, or later: only the usual Berries']))));
  else if (k === 'rotten') body.push(K.sect('How it plays', null, figs(frames(run, ['The pair pays nothing']), fig(tableAfterRot(on), `The next levels: no ${many(on)} (here level 13)`))),
    K.sect('Why would anyone want it?', null, dots(['A smaller deck: one pair fewer to remember in every level after.', ['Without Apples the ', LCH('crabapple'), ' pays every level.'], 'Not on the Pears, unless you mean it: without them no level ends early.'])));
  else if (k === 'flutter') body.push(K.sect('How it plays', null, figs(frames(run, ['The pair is matched, and one face-down card shows itself for a second']))));
  else body.push(K.sect('How it plays', null, figs(frames({ ...run, cards: [C(on), C(on), ...run.cards.slice(2)] }, ['A plain pair']), frames(run, [x.name]))));
  const others = R.CONDITIONS.filter((o) => o !== k);
  body.push(K.sect('Together with another', 'What the pair pays with both on it, as one of the first 3 pairs.', combos(others.map((o) => ({ fruit: on, conds: [k, o], href: at('conditions', o), name: '+ ' + condName(o), under: A.payNode(A.pays(on, [k, o])) })))));
  const pay = (f, charms) => A.payNode(A.pays(f, [k], { charms }));
  if (k !== 'rotten') body.push(K.sect('With a charm', null, K.table(['', 'The pair pays'], [['No charm', pay(on)], [LCH('grape'), pay(on, ['grape'])], [[LCH('manzana'), ', on Apples or Peppers'], pay('apple', ['manzana'])]])));
  const mine = CHARM.filter((c) => (c.conds || []).includes(k));
  if (mine.length) body.push(K.sect('Charms to do with it', null, charmRow(mine.map((c) => c.id))));
  body.push(K.sect('On every fruit', 'Any fruit can carry it, the Pears too.', combos(R.FRUITS.map((f) => ({ fruit: f, conds: f === 'pear' ? ['special', k] : [k], href: at('fruit', f), name: x.name + ' ' + cap(f) })))));
  return body;
}
const tableAfterRot = (f) => { const l = A.dealt(13, { rotten: { [f]: 2 } }).map((c) => ({ ...c })); return A.table(l, R.gridFor(l.length)[0], () => true, 'mid'); };

function charmBody(x) {
  const body = [];
  if (x.show) {
    body.push(K.sect('Without it, and with it', null, four(frames(x.show, x.caps.map((c, i) => (i ? null : 'Without: ' + c[0].toLowerCase() + c.slice(1)))), frames({ ...x.show, charms: [x.id] }, x.caps.map((c, i) => (i ? c : 'With it: ' + c[0].toLowerCase() + c.slice(1)))))));
    if (x.also) body.push(K.sect('Other cases', null, four(x.also.map(([o, say, i]) => frames({ charms: [x.id], ...o }, [say], i || 0)))));
  }
  if (x.id === 'eggplant') { const l = A.dealt(4, { extra: Array.from({ length: 4 }, () => ({ fruit: 'kiwi', conds: ['tart'] })) }).map((c) => ({ ...c })); body.push(K.sect('Level 4, without it and with it', null, figs(fig(tableOf(4, true, 'mid'), 'The usual 12 cards'), fig(A.table(l, R.gridFor(l.length)[0], () => true, 'mid'), `${l.length} cards: six Kiwis, four of them Tart`)))); }
  if (x.id === 'egg') body.push(K.sect('What it sells for', 'Bought, and after each level cleared with it.', h('div', { class: 'gw-pp-wide' }, eggs(7)), P.p('It has paid for itself after one level, and buys a condition after three.')));
  if (x.id === 'pineapple' || x.id === 'mango') {
    const got = ['A', 'B', 'D', 'E', 'F', 'G'].map((s) => { const [f, c] = Object.entries(A.boostsAfter([x.id], 6, 'WIKI' + s))[0]; return { fruit: f, k: Object.keys(c)[0] }; });
    body.push(K.sect('What it gave', 'Six levels cleared with it, each with cards from a different run.', combos(got.map((g) => ({ fruit: g.fruit, conds: [...(g.fruit === 'pear' ? ['special'] : []), g.k], href: at('conditions', g.k), name: condName(g.k) + ' ' + cap(g.fruit) })))));
  }
  if (x.id === 'plum') {
    const o = { cards: [C('apple', 'golden'), C('orange', 'fresh'), C('apple', 'golden'), C('orange', 'fresh'), C('kiwi'), C('kiwi')], steps: [[1, 2], [1, 3], [2, 4]] };
    const seed = ['WIKI', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7', 'P8'].find((s) => A.play({ ...o, seed: s, charms: ['plum'] })[2].after.charms[0]) || 'WIKI';
    const at1 = (l) => A.play({ ...o, seed, charms: l });
    const without = at1([]), withIt = at1(['plum']);
    body.push(K.sect('A mismatch worth making', 'Golden Apples and Fresh Oranges. One Apple and one Orange are flipped together first, then each pair is matched.', four(
      fig(A.frame(without[1]), 'Without: the Apples after that mismatch'), fig(A.frame(withIt[1]), 'With it: one Apple is Fresh too'), fig(A.frame(without[2]), 'Without: the Oranges'), fig(A.frame(withIt[2]), 'With it: one Orange is Golden too'))));
  }
  if (x.fruits) body.push(K.sect('Fruit it looks at', null, combos(x.fruits.map((f) => ({ fruit: f, conds: x.id === 'eggplant' ? ['tart'] : f === 'pear' ? ['special'] : [], href: at('fruit', f), name: cap(f) })))));
  if (x.conds) body.push(K.sect('Conditions it goes with', null, combos(x.conds.map((k) => ({ fruit: (x.fruits || [showOn(k)])[0], conds: [k], href: at('conditions', k), name: condName(k) })))));
  if (x.rules) body.push(K.sect('The rule behind it', null, dots(x.rules.map((r) => { const y = RULES.find((q) => q.id === r); return [LRU(r, y.name), ': ' + y.text]; }))));
  return body;
}
const GROUPS = { mismatch: ['coconut', 'lime', 'rhubarb', 'onion', 'persimmon'], pair: ['grape', 'manzana', 'plum'], end: ['pumpkin', 'olive', 'crabapple', 'egg', 'pineapple', 'mango'], deck: ['eggplant'] };
const WHEN = { mismatch: 'On a mismatch', pair: 'On a pair', end: 'When a level is cleared', deck: 'As you buy it' };
const whenOf = (id) => Object.keys(GROUPS).find((g) => GROUPS[g].includes(id));

function levelBody(x) {
  const q = A.average(x.n, false), a = A.average(x.n, true), next = LEVELS[x.n];
  return [K.sect('As you see it', null, figs(fig(tableOf(x.n, false, 'mid'), 'Dealt'), fig(tableOf(x.n, true, 'mid'), 'The same cards, face up'))),
    K.sect('With a perfect memory', '120 deals, played by somebody who never forgets a card and carries no charms. Misses are luck: a card nobody has seen yet.', K.table(['', 'Mismatches', 'Hearts lost', 'Berries'], [['Pears as soon as both are known', one1(q.misses), one1(q.misses / 2), one1(q.berries)], ['Pears left for last', one1(a.misses), one1(a.misses / 2), one1(a.berries)]]),
      P.p('Clearing it gives 2 Hearts back.')),
    K.sect('Beside the other levels', 'Mismatches with a perfect memory, Pears last.', missBars(x.n)),
    K.sect(`Its ${x.fruits.length} fruits`, null, combos(x.fruits.map((f) => ({ fruit: f, conds: f === 'pear' ? ['special'] : [], href: at('fruit', f), name: cap(f), under: f === x.fresh ? h('span', { class: 'gw-pp-new' }, 'new') : null })))),
    K.sect('Then', null, next ? P.p('+2 Hearts, ', LRU('shop', 'the Level Shop'), ', and ', K.link(at('levels', next.id), next.name), ` with ${many(next.fresh)}.`) : P.p('The run is won. There is no shop after the last level.'))];
}

const S = {
  rules: { label: 'Rules', kind: 'Rule', short: 'A pair, a mismatch, the shop and who pays', sub: 'Every picture is a run played on the game’s own rules.', grid: 'scenes', items: RULES,
    art: (x, big) => x.art(big), facts: (x) => x.facts(), body: (x) => x.body(), icon: (x) => A.src(x.icon), chips: () => [K.chip('Rule')], cover: () => A.pair('pear', ['special']) },
  fruit: { label: 'Fruit', kind: 'Fruit', short: 'What is on the cards, and who cares', sub: 'Two of each in a level. They are all worth the same until something is done to them.', grid: 'cards', items: FRUIT,
    art: (x) => A.single(x.id, x.id === 'pear' ? ['special'] : []), icon: (x) => A.src(x.id), cover: () => h('span', { class: 'gw-pp-pair' }, ['kiwi', 'watermelon', 'cherry'].map((f) => A.card(f))),
    chips: (x) => [K.chip('Fruit'), x.id === 'pear' ? K.chip('Ends the level') : null, x.charms.length ? K.chip(plural(x.charms.length, 'charm') + ' to do with it') : null].filter(Boolean),
    facts: (x) => [['First seen', K.link(at('levels', String(x.level)), 'Level ' + x.level)], ['Levels it is in', `${inLevels(x)} of ${R.MAX_LEVEL}`], ['Cards', '2 in each'], ['A plain pair pays', A.payNode(A.pays(x.id, []))]],
    body: (x) => [x.charms.length ? K.sect('Charms to do with it', null, charmRow(x.charms)) : null,
      x.id === 'pear' ? K.sect('Matched early', null, figs(frames({ cards: END, steps: [[1, 2]] }, ['The level ends on the spot: the rest pay nothing.'])), P.p(LRU('pears', 'More about the two Pears'), '.')) : null,
      K.sect('With a condition', `What a pair of ${many(x.id)} pays with each, as one of the first 3 pairs.`, combos(R.CONDITIONS.map((k) => ({ fruit: x.id, conds: x.id === 'pear' ? ['special', k] : [k], href: at('conditions', k), name: condName(k) + ' ' + cap(x.id), under: A.payNode(A.pays(x.id, [k])) })))),
      K.sect(x.level === 1 ? 'Level 1' : 'The level it arrives in', null, figs(fig(tableOf(x.level, true, 'mid'), K.link(at('levels', String(x.level)), 'Level ' + x.level))))] },
  conditions: { label: 'Conditions', kind: 'Condition', short: 'Marks that change what a pair does', sub: 'A condition sits on every card of a fruit, for the rest of the run. In the game, look closely at a face-up card (hover it, or hold it on a phone) to read its conditions.', grid: 'scenes', items: CONDS,
    art: (x) => A.pair(showOn(x.id), [x.id]), icon: (x) => A.src(R.COND_INFO[x.id].icon), cover: () => A.pair('apple', ['golden']), chips: (x) => [h('span', { class: 'chip tag gw-pp-chip' }, A.icon(R.COND_INFO[x.id].icon), x.id === 'special' ? 'Pears only' : 'Condition')],
    exact: (x) => EXACT[x.id], facts: (x) => (x.id === 'special' ? [['On', 'every Pear, always'], ['The pair pays', A.payNode(A.pays('pear', []))], ['In the shop', 'never']] : [['Costs', R.CONDITION_COST + ' Berries, for one fruit'], ['The pair pays', A.payNode(A.pays(showOn(x.id), [x.id]))],
      ['Comes from', [LRU('shop', 'the Level Shop'), ', ', LCH('pineapple'), x.id === 'juicy' ? [', ', LCH('mango')] : x.id === 'tart' ? [', ', LCH('eggplant')] : null]], ['A second copy', 'does nothing']]), body: condBody },
  charms: { label: 'Charms', kind: 'Charm', short: 'Up to four, each bending a rule', sub: 'Bought in the Level Shop. Each works for as long as you hold it, and you can hold four.', grid: 'charms', items: CHARM,
    art: (x, big) => A.charm(x.id, 0, big), icon: (x) => A.src(x.id), cover: () => h('span', { class: 'gw-pp-slots' }, ['coconut', 'grape', 'mango'].map((id) => A.charm(id, false))),
    meta: (x) => [berry(), ' ' + R.CHARMS[x.id].cost], chips: (x) => [K.chip('Charm'), K.chip(WHEN[whenOf(x.id)])], exact: (x) => x.exact,
    groups: Object.keys(GROUPS).map((g) => ({ title: WHEN[g], test: (x) => whenOf(x.id) === g })), facts: (x) => [['Costs', R.CHARMS[x.id].cost + ' Berries'], ['Sells for', x.id === 'egg' ? A.sellOf('egg') + ', and 5 more for every level cleared' : String(A.sellOf(x.id))], ['Works', WHEN[whenOf(x.id)].toLowerCase()]], body: charmBody },
  levels: { label: 'Levels', kind: 'Level', short: 'Thirteen tables, from 6 cards to 30', sub: 'Each deals two of every fruit so far and adds one new fruit. Eggplant adds cards to them, Rotten takes cards away.', grid: 'scenes', items: LEVELS,
    art: (x, big) => tableOf(x.n, true, big ? 'big' : ''), icon: (x) => A.src(x.fresh || 'pear'), cover: () => tableOf(4, true, 'low'), chips: (x) => [K.chip('Level'), K.chip(x.cards + ' cards')],
    facts: (x) => [['Cards', `${x.cards}: ${x.fruits.length} pairs`], ['Grid', `${x.cols} × ${x.rows}`], ['New fruit', x.fresh ? LFR(x.fresh) : [LFR('pear'), ', ', LFR('apple'), ', ', LFR('orange')]], ['A blind guess finds a pair', `1 time in ${x.cards - 1}`]], body: levelBody },
};
const wordsOf = (s, x) => x.text + (S[s].exact ? ' ' + S[s].exact(x) : '');
const tileOf = (s) => (x) => K.tile({ href: at(s, x.id), id: x.id, cls: 'scn', art: S[s].art(x, false), name: x.name, meta: S[s].meta ? S[s].meta(x) : null, text: x.text });

function overview() {
  K.put('', [
    K.hero({ title: NAME, lead: 'A memory game with a shop between levels. Find the pairs, keep your Hearts above zero, and spend Berries on charms and conditions that bend the rules.', art: '/site/og/pairofpears.jpg', links: [[at('rules'), 'How it plays'], [at('charms'), 'Charms'], ['#/controls', 'Controls']] }),
    K.index(TABS.map(([s]) => ({ href: at(s), name: S[s].label, n: S[s].items.length, text: S[s].short, art: S[s].cover() }))),
    K.sect('In three pictures', null, figs(frames({ cards: APPLES, steps: [[1, 2]] }, [[LRU('pair', 'A pair'), ' pays Berries']]), frames({ cards: MISS, steps: [[1, 2]] }, [[LRU('mismatch', 'A mismatch'), ' costs half a Heart']]), frames({ cards: END, steps: [[1, 2]] }, [[LRU('pears', 'The two Pears'), ' end the level at once']]))),
    K.sect('Then the shop', ['After every level but the last. ', LRU('shop', 'How it picks what to offer'), '.'], figs(fig(shop({ seed: 'SHOP2', berries: 40 }, true)))),
  ]);
}
function list(s) {
  const X = S[s];
  K.gallery({ path: s, title: X.label, sub: X.sub, items: X.items, name: (x) => x.name, text: (x) => wordsOf(s, x), tile: tileOf(s), grid: X.grid, groups: X.groups });
}
function one(s, id) {
  const X = S[s], x = X.items.find((y) => y.id === id);
  if (!x) return K.notFound();
  const lead = X.exact ? h('div', null, h('p', { class: 'gw-lead' }, x.text), h('p', null, h('b', null, 'Exactly: '), X.exact(x))) : x.text;
  return K.page({ section: s, sectionName: X.label, title: x.name, chips: X.chips(x), lead, art: X.art(x, true), facts: X.facts(x), body: X.body(x), ...K.beside(X.items, X.items.indexOf(x), (y) => at(s, y.id), (y) => y.name) });
}

export async function view(lent, [section, id]) {
  if (!K) { K = makeKit(lent, { id: 'pair-of-pears', name: NAME, play: '/pairofpears/', tabs: TABS }); h = K.h; P = parts(K, { fmt: (n) => n.toLocaleString('en-US') }); }
  await A.ready();
  return () => (!section ? overview() : !Object.hasOwn(S, section) ? K.notFound() : id ? one(section, id) : list(section));
}
let FOUND = null;
export const search = () => (FOUND = FOUND || TABS.flatMap(([s]) => S[s].items.map((x) => ({ name: s === 'charms' ? x.name : `${NAME}: ${x.name}`, text: wordsOf(s, x), kind: S[s].kind, href: at(s, x.id), img: S[s].icon(x) }))));
export const PAGES = Object.fromEntries(TABS.map(([s]) => [s, S[s].items.map((x) => x.id)]));
export { A as art };
