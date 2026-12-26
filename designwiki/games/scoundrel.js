// scoundrel.js — the wiki of SCOUNDREL (/scoundrel/): its rules, a page for each of the 44 cards, rooms worked out, and the
// 20 dungeons of a run. Every table drawn here is a state of the game's own engine (scoundrel/js/engine.js, by way of
// ./scoundrel_bot.js), and the cards are the game's (Micatro's card painter), so the pages cannot drift from the game.
import * as E from '../../scoundrel/js/engine.js';
import * as B from './scoundrel_bot.js';
import { loadImages } from '../../micatro/js/ui/assets.js';
import { composeFace, drawBack, FACE_W, FACE_H } from '../../micatro/js/ui/cardsprite.js';
import { makeKit, plural } from './kit.js';
import { parts, svgUrl } from './rungame.js';

const NAME = 'Scoundrel', PIC = '/scoundrel/assets/';
const ICON = { monster: PIC + 'monster.png', weapon: PIC + 'sword.png', potion: PIC + 'healingpotion.png', unarmed: PIC + 'unarmed.png' };
const KIND = { monster: 'Monster', weapon: 'Weapon', potion: 'Potion' }, KINDS = ['monster', 'weapon', 'potion'];
const RANK = { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' }, SYM = { Hearts: '♥', Diamonds: '♦', Clubs: '♣', Spades: '♠' };
const RED = '#fe5f55', GREEN = '#4bc292';
const TABS = [['rules', 'Rules'], ['cards', 'Cards'], ['rooms', 'Rooms'], ['dungeons', 'Dungeons']];
let K = null, h = null, P = null, ready = null;
const at = (...p) => ['#/scoundrel', ...p.map((x) => encodeURIComponent(x))].join('/');
const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);

// ---------- the cards
const CARDS = B.DECK.slice().sort((a, b) => E.SUITS.indexOf(a.suit) - E.SUITS.indexOf(b.suit) || a.value - b.value).map((c) => {
  const kind = E.kindOf(c);
  return { c, id: B.codeOf(c), kind, value: c.value, suit: c.suit, name: `${RANK[c.rank] || c.rank} of ${c.suit}`,
    text: kind === 'monster' ? `A monster worth ${c.value}. Bare-handed it costs you ${c.value} HP.` : kind === 'weapon' ? `A weapon of ${c.value}. It takes ${c.value} off what a monster does to you.` : `A potion. It gives back ${c.value} HP.` };
});
const CARD = new Map(CARDS.map((x) => [x.id, x])), OF = (kind) => CARDS.filter((x) => x.kind === kind);
const MONSTERS = OF('monster'), WEAPONS = OF('weapon'), POTIONS = OF('potion'), SPADES = MONSTERS.filter((x) => x.suit === 'Spades');
const sum = (list) => list.reduce((a, x) => a + x.value, 0), FOE_SUM = sum(MONSTERS), HEAL_SUM = sum(POTIONS);
const nameOf = (c) => CARD.get(B.codeOf(c)).name;
const cardSvg = (x) => {
  const ink = x.suit === 'Hearts' || x.suit === 'Diamonds' ? '#f03464' : '#3c4368';
  return svgUrl(`<rect x="8" y="2" width="32" height="44" rx="5" fill="#fff" stroke="#8a9aa0" stroke-width="2"/><g fill="${ink}" font-family="monospace" font-weight="bold" text-anchor="middle"><text x="24" y="21" font-size="${x.c.rank === '10' ? 15 : 18}">${x.c.rank}</text><text x="24" y="40" font-size="19">${SYM[x.suit]}</text></g>`);
};
/** A card's face as the game paints it; no card: the back of the deck. */
function face(c) {
  const cv = document.createElement('canvas');
  cv.width = FACE_W; cv.height = FACE_H; cv.className = 'gw-sd-face';
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', c ? nameOf(c) : 'The deck');
  if (c) composeFace(cv.getContext('2d'), { front: B.codeOf(c).replace(/^(.)(.+)$/, '$1_$2'), center: 'c_base', facing: 'front', debuff: false }, 'b_red'); else drawBack(cv.getContext('2d'), 'b_red');
  return cv;
}
/** A card with a line under it. o: { say, tone: 'up' | 'down' | 'calm', icon, off, link } */
function shown(c, o = {}) {
  return h(o.link ? 'a' : 'span', { class: 'gw-sd-c' + (o.off ? ' is-off' : ''), href: o.link ? at('cards', B.codeOf(c)) : null }, face(c),
    o.say != null ? h('span', { class: 'gw-sd-say ' + (o.tone || '') }, o.icon ? h('img', { src: ICON[o.icon], alt: '' }) : null, o.say) : null);
}
const HOW = { heal: 'potion', weapon: 'weapon', unarmed: 'unarmed' };
const sayOf = (p) => (p.kind === 'equip' ? { say: 'equipped', tone: 'calm', icon: 'weapon' } : { say: `${signed(p.d)} HP`, tone: p.d > 0 ? 'up' : p.d < 0 ? 'down' : 'calm', icon: HOW[p.kind] });

// ---------- the table, as the engine holds it
const bar = (s) => h('div', { class: 'gw-sd-hp' + (s.hp <= s.maxHp / 3 ? ' is-low' : ''), role: 'img', 'aria-label': `${s.hp} of ${s.maxHp} HP` }, h('i', { style: `width:${(s.hp / s.maxHp * 100).toFixed(1)}%` }), h('span', null, `${s.hp} / ${s.maxHp} HP`));
function held(s, link) {
  if (!s.weapon) return h('span', { class: 'gw-sd-held' }, h('span', { class: 'gw-sd-slot' }, h('img', { src: ICON.unarmed, alt: '' })), h('small', null, 'No weapon'));
  return h('span', { class: 'gw-sd-held' }, h('span', { class: 'gw-sd-stack' }, [s.weapon, ...s.weaponKills].map((c) => shown(c, { link }))), h('small', null, s.weaponLimit == null ? 'Fights anything' : `Fights up to ${s.weaponLimit}`));
}
/** The whole table. o: { big, tell: write under each card what playing it now would do } */
function table(s, o = {}) {
  const tell = (c, i) => { if (!o.tell) return {}; const p = B.pick(s, i); return p ? sayOf(p) : { say: 'locked', tone: 'calm' }; };
  return h('div', { class: 'gw-sd-table' + (o.big ? ' big' : ''), 'data-pic': 'table' }, bar(s),
    h('div', { class: 'gw-sd-room' }, s.room.length ? s.room.map((c, i) => shown(c, { link: o.big, off: !E.cardEnabled(s, c), ...tell(c, i) })) : h('span', { class: 'gw-sd-empty' }, 'No cards left')),
    h('div', { class: 'gw-sd-low' }, held(s, o.big), h('span', { class: 'gw-sd-held' }, s.deck.length ? h('span', { class: 'gw-sd-c' }, face(null)) : h('span', { class: 'gw-sd-slot' }), h('small', null, plural(s.deck.length, 'card') + ' to come'))));
}
/** What was played, card by card, with the health after each. o: { steps, left, ran, s } */
function strip(o) {
  const rest = o.s.hp <= 0 ? 'not played' : o.ran || o.s.lastAction.kind === 'stuck' ? 'put back' : 'stays';
  return h('div', { class: 'gw-sd-strip', 'data-pic': 'strip' },
    o.steps.map((p) => h('span', { class: 'gw-sd-step' }, shown(p.card, { link: true, ...sayOf(p) }), h('small', null, `${p.s.hp} HP`))),
    o.left.map((c) => h('span', { class: 'gw-sd-step' }, shown(c, { link: true, off: true, say: rest, tone: 'calm' }))));
}
/** Tables one after another: [state, caption, no tags?] */
const scenes = (...l) => P.figs(...l.map(([s, cap, bare]) => P.fig(table(s, { big: true, tell: !bare }), cap)));
const row = (list, o) => h('div', { class: 'gw-sd-row', 'data-pic': 'cards' }, list.map((x) => shown(x.c, { link: true, ...(o ? o(x) : {}) })));
const fan = (ids) => h('div', { class: 'gw-sd-fan', 'data-pic': 'cards' }, ids.map((k) => face(CARD.get(k).c)));
/** A room played by a string of actions, as strip() wants it. */
function played(s, acts) {
  const steps = []; let t = s;
  for (const [, i, how] of acts.matchAll(/([0-3])([wb])?/g)) { const p = B.pick(t, +i, how); steps.push(p); t = p.s; }
  const done = new Set(steps.map((p) => p.card));
  return { steps, left: s.room.filter((c) => !done.has(c)), s: t };
}

// ---------- what a fight costs
const VALUES = SPADES.map((x) => x.value), spade = (v) => SPADES.find((x) => x.value === v);
const fight = (w, x) => B.pick(B.at({ weapon: w ? w.id : '', room: x.id }), 0);
function matrix() {
  const tone = (n) => (n ? `background:rgba(254,95,85,${(0.12 + n / 14 * 0.7).toFixed(2)})` : 'background:rgba(75,194,146,.32)');
  return h('div', { class: 'gw-scroll' }, h('table', { class: 'gw-sd-matrix', 'data-pic': 'matrix' },
    h('thead', null, h('tr', null, h('th', null, 'Monster'), VALUES.map((v) => h('th', null, h('a', { href: at('cards', spade(v).id) }, spade(v).c.rank))))),
    h('tbody', null, [null, ...WEAPONS].map((w) => h('tr', null, h('th', null, w ? h('a', { href: at('cards', w.id) }, `Weapon ${w.value}`) : 'Bare hands'),
      VALUES.map((v) => { const n = -fight(w, spade(v)).d || 0; return h('td', { style: tone(n) }, n); }))))));
}

// ---------- the dungeons of a run
const DUNGEONS = Array.from({ length: B.DUNGEONS }, (_, i) => ({ n: i + 1, id: String(i + 1), name: 'Dungeon ' + (i + 1), hp: B.hpOf(i + 1), icon: 'monster', text: `The same 44 cards, met with ${B.hpOf(i + 1)} HP.` }));
const hpBars = () => P.bars(DUNGEONS.map((x) => ({ name: x.name, n: x.hp, href: at('dungeons', x.id), color: GREEN })), (n) => n + ' HP');

// ---------- the rules, each with a table that shows it
const T = {
  room: () => B.at({ room: 'D6 S9 H4 CJ', deck: 'C3 H7 S5 D2' }),
  fourth: () => B.at({ hp: 12, room: 'SA D7 C5 H6', deck: 'C3 D9 S8 H2 CT' }),
  potions: () => B.at({ hp: 8, room: 'H7 H9 S6 C3' }),
  weapons: () => B.at({ hp: 16, weapon: 'D7', room: 'CJ S5 H3 D4' }),
  wear: () => B.at({ hp: 17, weapon: 'D8', room: 'C2 SK S7 H5' }),
  run: () => B.at({ hp: 13, room: 'SK CQ S9 D4', deck: 'H5 C3 D8 S4 H2' }),
  stuck: () => B.at({ hp: 9, room: 'H4 H8 H3 H6', deck: 'S5 D7 C8 H2 S3', ran: true }),
  clear: () => B.at({ hp: 6, weapon: 'D9', kills: 'SQ C8', room: 'S5 H4', deck: '' }),
  death: () => B.at({ hp: 7, weapon: 'D5', kills: 'C6', room: 'SJ C4 H9 S2' }),
};
const SCORES = [
  { s: () => B.after(B.at({ hp: 12, weapon: 'D9', kills: 'SQ C8', room: 'S5', deck: '' }), '0w'), say: 'Cleared, with a monster last: the health you have left.' },
  { s: () => B.after(B.at({ hp: 18, room: 'H8', deck: '' }), '0'), say: 'Cleared at full health, with a potion last: your health, and all of the potion on top.' },
  { s: () => B.after(B.at({ hp: 5, room: 'S9 C4', deck: 'CK H3 S7' }), '0'), say: 'Fallen: minus the 4, the King and the 7 that were still to come.' },
];
const scored = (s, big) => h('div', { class: 'gw-sd-scored' }, table(s, { big }), h('p', { class: 'gw-rg-sum' }, 'Score ', h('b', null, signed(E.dungeonScore(s)))));
const RULES = [
  { id: 'room', name: 'A room', icon: 'monster', text: 'Four cards are dealt. Play three of them, one at a time, in any order you like.', s: T.room,
    facts: () => [['Dealt', '4 cards'], ['Played', '3 cards'], ['The order', 'Yours to choose'], ['Rooms in a dungeon', `About ${Math.ceil((B.DECK.length - 1) / 3)}, if you run from none`]],
    body: () => { const s = T.room(); return [K.sect('One room, played', 'Under each card is what playing it now would do.', scenes([s, 'The room is dealt.'], [B.after(s, '0'), 'The 6 of Diamonds first, so there is a weapon in hand.'], [B.after(s, '00w'), 'The 9 of Spades, with the weapon: 3 HP.'], [B.after(s, '00w0'), 'The 4 of Hearts makes three. The Jack stays, and three new cards join it.']))]; } },
  { id: 'fourth', name: 'The fourth card', icon: 'monster', text: 'The card you do not play stays on the table, and is the first card of the next room.', s: () => B.after(T.fourth(), '11w1'),
    facts: () => [['Leave a monster', 'And it waits for you'], ['Leave a potion', 'And you can drink it in the next room'], ['Leave a weapon', 'And it is there when yours wears out']],
    body: () => { const s = T.fourth(); return [K.sect('Left for later', 'The Ace is put off until there is a better weapon for it.', scenes([s, 'The Ace of Spades would end the run now.'], [B.after(s, '11w1'), 'A room later it is still here, but so is the 9 of Diamonds.'], [B.after(s, '11w12'), 'With the 9 in hand the Ace costs 5 HP.']))]; } },
  { id: 'potions', name: 'Potions', icon: 'potion', text: 'A potion gives back its value, up to your max HP. You can drink one in each room.', s: () => B.after(T.potions(), '0'),
    facts: () => [['In the deck', POTIONS.length], ['Together they heal', HEAL_SUM + ' HP'], ['In each room', 'One. The others are locked'], ['Over your max HP', 'Lost']],
    body: () => { const s = T.potions(); return [K.sect('One to a room', null, scenes([s, 'Two potions in one room.'], [B.after(s, '1'), 'Drink the 9 and the 7 is locked. Leave it as the fourth card, and you can drink it in the next room.'])), K.sect('Every potion', null, row(POTIONS, (x) => ({ say: `+${x.value} HP`, tone: 'up' })))]; } },
  { id: 'weapons', name: 'Weapons', icon: 'weapon', text: 'Play a weapon and it is in your hand. In a fight it takes its value off the monster’s.', s: T.weapons,
    facts: () => [['In the deck', WEAPONS.length], ['You hold', 'One'], ['A new one', 'Replaces the old one, better or not'], ['A fight costs', 'Never less than 0 HP']],
    body: () => { const s = T.weapons(); return [K.sect('In hand', null, scenes([s, 'A 7 against a Jack, which is worth 11: 4 HP. Against a 5: nothing.'], [B.after(s, '3'), 'Play the 4 and the 7 is gone. The Jack would now cost 7 HP.'])), K.sect('What a fight costs', 'In HP, with a weapon that still works on the monster.', matrix())]; } },
  { id: 'wear', name: 'Weapons wear down', icon: 'weapon', text: 'Once it has slain a monster, a weapon only fights monsters worth the same or less.', s: () => B.after(T.wear(), '0w'),
    facts: () => [['A new weapon', 'Fights anything'], ['After a kill', 'Fights up to the value of that monster'], ['Bare-handed kills', 'Do not wear it down']],
    body: () => { const s = T.wear(); return [
      K.sect('From the top down', 'The same three monsters and the same weapon of 8, in two orders.', P.figs(P.fig(strip(played(s, '1w1w0w')), 'The King, the 7, then the 2: the weapon fights all three.'), P.fig(strip(played(s, '0w00')), 'The 2 first. Now the weapon fights nothing over 2, and the King and the 7 land in full.'))),
      K.sect('Keeping it new', 'You can put the weapon aside for a small monster, so that it still fights a big one.', scenes([B.after(s, '0w'), 'The 2 with the weapon: it costs nothing, but the weapon is spent.'], [B.after(s, '0b'), 'The 2 with bare hands: 2 HP, and the weapon still fights the King.']))]; } },
  { id: 'bare', name: 'Bare hands', icon: 'unarmed', text: 'With no weapon, or whenever you choose to, a fight costs you all the monster is worth.', s: () => B.at({ hp: 14, room: 'S6 CT H8 CQ' }),
    facts: () => [['A fight costs', 'The monster’s value'], [`All ${MONSTERS.length} monsters`, FOE_SUM + ' HP'], ['Your health in the first dungeon', E.START_HP + ' HP']],
    body: () => [K.sect('Every monster, bare-handed', 'The deck has two of each: one of clubs and one of spades.', row(SPADES, (x) => ({ say: `−${x.value} HP`, tone: 'down' })))] },
  { id: 'run', name: 'Running', icon: 'unarmed', text: 'Run, and the cards still in the room go to the bottom of the deck. You cannot run from two rooms in a row.', s: T.run,
    facts: () => [['The cards', 'Go to the bottom of the deck, in order'], ['When', 'At any point in a room, even after playing a card or two'], ['From two rooms in a row', 'No']],
    body: () => { const s = T.run(); return [K.sect('Out of the door', null, scenes([s, 'No weapon, and three big monsters.'], [B.after(s, 'r'), 'A new room. This one has to be played.'])), K.sect('Half-way through', 'Take what is good in a room, then leave the rest behind.', scenes([B.after(s, '3'), 'The weapon first …'], [B.after(s, '3r'), '… and then out, with the other three under the deck.']))]; } },
  { id: 'stuck', name: 'No card to play', icon: 'potion', text: 'If only locked potions are left and you cannot run, they go to the bottom of the deck and the room is over.', s: T.stuck,
    facts: () => [['It takes', 'A room with nothing left in it but potions'], ['The locked ones', 'Go to the bottom of the deck'], ['If you can still run', 'You have to run instead, with the same result']],
    body: () => { const s = T.stuck(); return [K.sect('A room of potions', null, scenes([s, 'You ran from the last room, so you cannot run from this one.'], [B.after(s, '1'), 'The 8 is drunk. The other three go under the deck, and a new room is dealt.']))]; } },
  { id: 'clear', name: 'Clearing a dungeon', icon: 'weapon', text: 'Play the whole deck and the dungeon is cleared. The next one is a full deck again, with 1 less max HP.', s: T.clear,
    facts: () => [['The next dungeon', `The same ${B.DECK.length} cards, shuffled again`], ['Your health', 'Full again, but 1 less than before'], ['Your weapon', 'Stays behind'], ['A run', `${B.DUNGEONS} dungeons at most`]],
    body: () => { const s = T.clear(), t = B.after(s, '0w0'); return [K.sect('The last two cards', null, scenes([s, 'The deck is empty.'], [t, 'Cleared.'], [B.after(t, 'd'), `Dungeon 2: ${B.hpOf(2)} HP, and no weapon.`])), K.sect('Max HP, dungeon by dungeon', null, hpBars())]; } },
  { id: 'death', name: 'At 0 HP', icon: 'monster', text: 'At 0 HP the run is over, however many cards are left.', s: T.death,
    facts: () => [['The run', 'Is over'], ['It is ranked by', 'Dungeons cleared, then the score of the last one']],
    body: () => { const s = T.death(); return [K.sect('The wrong card first', 'The weapon is worn down to 6, so the Jack has to be met bare-handed.', scenes([s, '7 HP, and the Jack takes 11.'], [B.after(s, '0'), 'The Jack first: the run is over, with a 9 of Hearts on the table.', true], [B.after(s, '20'), 'The 9 of Hearts first: the Jack leaves you 5 HP.']))]; } },
  { id: 'score', name: 'The score', icon: 'potion', text: 'Clear a dungeon and it scores the health you have left. Fall in it, and it scores minus every monster still in it.', art: (big) => scored(SCORES[1].s(), big),
    facts: () => [['Runs are ranked by', 'Dungeons cleared, then the score of the last dungeon'], ['The most a dungeon can score', `${E.START_HP + Math.max(...POTIONS.map((x) => x.value))}: ${E.START_HP} HP, and a 10 drunk last at full health`]],
    body: () => [K.sect('Three ways to end', null, P.figs(...SCORES.map((x) => P.fig(scored(x.s(), true), x.say))))] },
  { id: 'deck', name: 'The deck', icon: 'monster', text: 'A pack of cards without the red Aces, Kings, Queens and Jacks: 44 cards, the same ones in every dungeon.',
    art: (big) => (big ? h('div', { class: 'gw-sd-kinds', 'data-pic': 'kinds' }, KINDS.map((k) => h('span', null, h('img', { src: ICON[k], alt: '' }), h('b', null, OF(k).length), KIND[k] + 's'))) : fan(['SA', 'D9', 'H8', 'CK'])),
    facts: () => [['Cards', B.DECK.length], ['Monsters', `${MONSTERS.length}: every club and spade`], ['Weapons', `${WEAPONS.length}: the diamonds, 2 to 10`], ['Potions', `${POTIONS.length}: the hearts, 2 to 10`], ['All the monsters together', FOE_SUM + ' damage'], ['All the potions together', HEAL_SUM + ' HP']],
    body: () => KINDS.map((k) => K.sect(KIND[k] + 's', null, row(OF(k)))) },
];

// ---------- a card's own page
function cardBody(x) {
  if (x.kind === 'monster') {
    const next = B.pick(B.at({ weapon: 'DT', room: x.id }), 0).s, can = (y) => E.canUseWeapon(next, y.value), left = MONSTERS.filter((y) => y !== x), n = left.filter(can).length, over = DUNGEONS.find((d) => d.hp <= x.value);
    return [
      K.sect('What it costs you', 'With each weapon in hand, if it is not worn down too far to fight it.', row(WEAPONS, (w) => sayOf(fight(w, x)))),
      K.sect('What the weapon still fights after it', n === left.length ? 'Everything: nothing in the deck is worth more.' : `Monsters up to ${x.value}: ${n} of the other ${left.length}.`, row(MONSTERS.filter((y) => y.suit === x.suit), (y) => (can(y) ? { say: 'yes', tone: 'up' } : { say: 'no', tone: 'calm', off: true }))),
      over ? K.sect('Bare-handed, at full health', `What it leaves you in each dungeon. From ${over.name.toLowerCase()} on it ends the run.`, P.bars(DUNGEONS.map((d) => ({ name: d.name, n: Math.max(0, d.hp - x.value), href: at('dungeons', d.id), color: d.hp > x.value ? GREEN : RED })), (k) => (k ? k + ' HP' : 'over'))) : null,
    ];
  }
  if (x.kind === 'weapon') {
    const free = MONSTERS.filter((y) => !fight(x, y).d).length;
    return [
      K.sect('What each monster costs with it', `${free} of the ${MONSTERS.length} monsters cost nothing.`, row(SPADES, (y) => sayOf(fight(x, y)))),
      K.sect('Beside the other weapons', 'What the whole deck would cost you if one weapon fought every monster in it.', P.bars([{ name: 'Bare hands', n: FOE_SUM, color: RED }, ...WEAPONS.map((w) => ({ name: `Weapon ${w.value}`, n: MONSTERS.reduce((a, y) => a - fight(w, y).d, 0), href: at('cards', w.id), now: w === x }))], (n) => n + ' HP')),
    ];
  }
  return [
    K.sect('Early or late', 'What it gives back depends on how much you have lost.', P.figs(...[3, 11, 17].map((n) => { const s = B.at({ hp: n, room: x.id }), p = B.pick(s, 0); return P.fig(h('div', { class: 'gw-sd-two', 'data-pic': 'hp' }, bar(s), shown(x.c, sayOf(p)), bar({ hp: s.hp + p.d, maxHp: s.maxHp })), `At ${n} HP it gives back ${p.d}${p.d < x.value ? `, and ${x.value - p.d} is lost` : ''}.`); }))),
    K.sect('Beside the other potions', null, P.bars(POTIONS.map((y) => ({ name: y.name, n: y.value, href: at('cards', y.id), now: y === x, color: GREEN })), (n) => n + ' HP')),
  ];
}
/** How many dungeons, from the first, leave you standing after `v` damage at full health. */
const lasts = (v) => DUNGEONS.filter((x) => x.hp > v).length;
const cardFacts = (x) => (x.kind === 'monster' ? [['Bare-handed', `−${x.value} HP`], ['With the 10', x.value > 10 ? `−${x.value - 10} HP` : 'Nothing'], ['Costs nothing with', x.value > 10 ? 'No weapon' : x.value === 10 ? 'The 10 of Diamonds' : `A weapon of ${x.value} or more`], ['Its twin', nameOf(MONSTERS.find((y) => y.value === x.value && y !== x).c)], ['At full health you live through it', `Bare-handed, up to dungeon ${lasts(x.value)}`]]
  : x.kind === 'weapon' ? [['Takes off', `${x.value} from each monster`], ['Costs nothing against', `Monsters up to ${x.value}`], ['An Ace costs', `${14 - x.value} HP`], ['Better weapons', 10 - x.value || 'None']]
  : [['Gives back', `Up to ${x.value} HP`], ['Of all the healing in the deck', Math.round(x.value / HEAL_SUM * 100) + '%'], ['Drunk last, at full health', `Adds ${x.value} to the dungeon’s score`], ['Better potions', 10 - x.value || 'None']]);

// ---------- rooms worked out: every way to play them, tried by the engine
const ROOMS = [
  { id: 'weapon-first', name: 'Weapon first', text: 'A weapon and two monsters in one room, and nothing in your hand.', o: { hp: 14, room: 'SJ D7 C5 H4' } },
  { id: 'top-down', name: 'From the top down', text: 'Four monsters and a new weapon. Each one you slay wears it down to what that one was worth.', o: { hp: 16, weapon: 'D8', room: 'C4 S9 SK CT' } },
  { id: 'too-soon', name: 'Too soon to drink', text: 'You have lost only 2 HP, and there is a 9 to drink.', o: { hp: 18, room: 'H9 S8 D6 CT' } },
  { id: 'two-potions', name: 'Two potions', text: 'Only one of them can be drunk in this room.', o: { hp: 9, room: 'H5 S6 H8 D4' } },
  { id: 'the-swap', name: 'Before you swap', text: 'The worn weapon still has a fight in it, and a new one is on the table.', o: { hp: 11, weapon: 'D9', kills: 'SJ', room: 'D5 ST CQ H2' } },
  { id: 'the-ace', name: 'Leave the Ace', text: 'One card stays behind. It should be this one.', o: { hp: 17, room: 'SA H7 D6 S4' } },
  { id: 'worn-out', name: 'A worn blade', text: 'A weapon of 10 that last slew a 4 is no use against the monsters here.', o: { hp: 15, weapon: 'DT', kills: 'SK C4', room: 'S6 C8 D3 H5' } },
  { id: 'four-left', name: 'Four HP left', text: 'One wrong card ends the run.', o: { hp: 4, weapon: 'D6', kills: 'S9', room: 'CT S5 C9 H7' } },
  { id: 'all-potions', name: 'Four potions', text: 'After one of them the rest are locked, so the room can only end by running.', o: { hp: 8, room: 'H2 H9 H5 H3' } },
  { id: 'no-way', name: 'Time to run', text: 'Four monsters and bare hands. No order of cards gets you out alive.', o: { hp: 20, room: 'SA CQ S9 C6' } },
].map((r) => ({ ...r, icon: 'monster' }));
const WAYS = new Map();
/** Every way to play a room to its end, best first (a room of potions ends by running, so there every way with a run in it). */
function ways(x) {
  if (WAYS.has(x.id)) return WAYS.get(x.id);
  const s = B.at(x.o), all = B.orders(s), out = all.filter((o) => !o.ran), list = out.length ? out : all;
  const blade = (o) => (o.s.weapon ? o.s.weapon.value * (o.s.weaponLimit || 15) : 0), foes = (o) => sum(o.left.filter(E.isMonster));
  list.sort((a, b) => b.s.hp - a.s.hp || blade(b) - blade(a) || foes(a) - foes(b));
  const r = { s, list, best: list[0], worst: list.at(-1), dead: list.filter((o) => o.s.hp <= 0).length, toEnd: !!out.length };
  WAYS.set(x.id, r);
  return r;
}
function roomBody(x) {
  const w = ways(x), doomed = w.dead === w.list.length, ends = new Map(), say = (o) => P.p(o.s.hp > 0 ? `It leaves you ${o.s.hp} HP.` : 'The run ends here.');
  for (const o of w.list) ends.set(o.s.hp, (ends.get(o.s.hp) || 0) + 1);
  if (doomed) {
    const run = B.after(w.s, 'r');
    return [K.sect('The way out', null, P.figs(P.fig(table(run, { big: true, tell: true }), `Run: still ${run.hp} HP, and a new room. The four monsters are at the bottom of the deck.`))), K.sect('The furthest you would get by staying', `All ${w.list.length} orders of these cards end the run.`, strip(w.best), say(w.best))];
  }
  return [
    K.sect(w.toEnd ? 'The order that costs least' : 'Drink the biggest, then run', null, strip(w.best), say(w.best)),
    K.sect(w.toEnd ? 'The order that costs most' : 'The least you could do', null, strip(w.worst), say(w.worst)),
    ends.size > 1 ? K.sect('How they all end', `There are ${w.list.length} ways to play this room.`, P.bars([...ends].map(([n, k]) => ({ name: n > 0 ? n + ' HP' : 'Run over', n: k, color: n > 0 ? GREEN : RED })), (k) => plural(k, 'way'))) : null,
  ];
}
const roomFacts = (x) => { const w = ways(x), hp = (o) => (o.s.hp > 0 ? o.s.hp + ' HP left' : 'The run ends'); return [['You come in with', `${w.s.hp} HP`], ['In your hand', w.s.weapon ? nameOf(w.s.weapon) + (w.s.weaponLimit ? `, worn down to ${w.s.weaponLimit}` : ', new') : 'Nothing'], ['Ways to play it', w.list.length], ['At best', hp(w.best)], ['At worst', hp(w.worst)], ['Ways that end the run', w.dead || 'None']]; };

// ---------- a dungeon's own page
const TESTER = `How often the wiki’s test player clears each dungeon, in ${B.TRIES} tries. It knows which cards are still to come but not their order, and it plans one room at a time.`;
const share = (x) => B.CLEARED[x.n - 1] / B.TRIES * 100, saying = (n) => (n === 0 ? 'never' : n < 1 ? 'under 1%' : Math.round(n) + '%');
const clearBars = (now) => P.bars(DUNGEONS.map((x) => ({ name: x.name, n: share(x), now: x.n === now, href: at('dungeons', x.id), color: GREEN })), saying);
const cells = (x) => h('span', { class: 'gw-sd-cells', role: 'img', 'aria-label': `${x.hp} HP of ${E.START_HP}` }, Array.from({ length: E.START_HP }, (_, i) => h('i', { class: i < x.hp ? '' : 'is-lost' })));
/** The first of the test player's games in a dungeon that was won, or lost. */
function gameOf(x, won) { for (let i = 0; i < 80; i++) { const g = B.play('try' + i, x.n); if (g.won === won) return g; } return null; }
const log = (g) => h('ol', { class: 'gw-sd-log', 'data-pic': 'game' }, g.rooms.map((r, i) => h('li', null, h('div', { class: 'gw-sd-logn' }, h('b', null, 'Room ' + (i + 1)), r.ran ? h('span', { class: 'chip tag' }, 'ran') : null), strip({ steps: r.steps, left: r.left, ran: r.ran, s: r.to }))));
function dungeonBody(x) {
  const over = SPADES.filter((y) => y.value >= x.hp), waste = POTIONS.filter((y) => y.value > x.hp - 1), won = B.CLEARED[x.n - 1] >= B.TRIES / 50 ? gameOf(x, true) : null, g = won || gameOf(x, false);
  return [
    over.length ? K.sect('One hit and it is over', 'Bare-handed and at full health, these already end the run. So do their twins in clubs.', row(over, (y) => ({ say: `−${y.value} HP`, tone: 'down' }))) : null,
    waste.length ? K.sect('More than you can drink', x.hp > 1 ? `You are never more than ${x.hp - 1} HP down, so that is the most each of these can give back.` : 'You are never hurt and alive, so no potion does anything.', row(waste, () => ({ say: x.hp > 1 ? `+${x.hp - 1} HP` : '0 HP', tone: 'calm' }))) : null,
    g ? K.sect(won ? 'One that was cleared' : 'How one went', `Played by the wiki’s test player. ${won ? `It took ${plural(g.rooms.length, 'room')} and ended with ${g.s.hp} HP.` : g.rooms.length > 1 ? `It fell in room ${g.rooms.length}.` : 'It fell in the first room.'}`, log(g)) : null,
    K.sect('How hard each one is', TESTER, clearBars(x.n)),
  ];
}

const near = (list, x, n) => { const i = list.indexOf(x); return [...list.slice(i + 1), ...list.slice(0, i)].slice(0, n); };
const S = {
  rules: { label: 'Rules', kind: 'Rule', short: 'How a room is played, and what a run is.', sub: 'Each one with a table that shows it.', grid: 'scenes', items: RULES, icon: (x) => ICON[x.icon], cover: () => table(T.room(), { tell: true }),
    art: (x, big) => (x.art ? x.art(big) : table(x.s(), { big, tell: true })), facts: (x) => x.facts(), body: (x) => x.body(), more: (x) => ({ title: 'More rules', items: near(RULES, x, 6) }) },
  cards: { label: 'Cards', kind: 'Card', short: 'Every monster, weapon and potion.', sub: `The ${B.DECK.length} cards of a dungeon.`, grid: 'mons', items: CARDS, icon: cardSvg, cover: () => fan(['SA', 'DT', 'H9', 'CK']),
    art: (x, big) => h('div', { class: 'gw-sd-card' + (big ? ' big' : ''), 'data-pic': 'card' }, face(x.c)), meta: (x) => h('span', { class: 'gw-sd-kind' }, h('img', { src: ICON[x.kind], alt: '' }), `${KIND[x.kind]} ${x.value}`),
    groups: KINDS.map((k) => ({ title: KIND[k] + 's', test: (x) => x.kind === k })),
    filters: [{ id: 'kind', label: 'Any kind', options: KINDS.map((k) => [k, KIND[k] + 's']), test: (x, v) => x.kind === v }, { id: 'suit', label: 'Any suit', options: E.SUITS.map((s) => [s, s]), test: (x, v) => x.suit === v }],
    sorts: [{ id: 'usual', label: 'By kind' }, { id: 'high', label: 'Highest first', cmp: (a, b) => b.value - a.value }, { id: 'low', label: 'Lowest first', cmp: (a, b) => a.value - b.value }],
    chips: (x) => [K.chip(KIND[x.kind]), K.chip(`${SYM[x.suit]} ${x.suit}`)], facts: cardFacts, body: cardBody, more: (x) => ({ title: `More ${KIND[x.kind].toLowerCase()}s`, items: near(OF(x.kind), x, 8) }) },
  rooms: { label: 'Rooms', kind: 'Room', short: 'Rooms worth knowing, played in every way there is.', sub: 'Rooms worth knowing. The game’s own rules have tried every way to play each one.', grid: 'scenes', items: ROOMS, icon: (x) => ICON[x.icon],
    art: (x, big) => table(B.at(x.o), { big, tell: true }), facts: roomFacts, body: roomBody, more: (x) => ({ title: 'More rooms', items: near(ROOMS, x, 6) }) },
  dungeons: { label: 'Dungeons', kind: 'Dungeon', short: `The ${B.DUNGEONS} dungeons of a run, each with 1 less max HP.`, sub: 'The deck never changes. What changes is how much of it you can take.', grid: 'scenes', items: DUNGEONS, icon: (x) => ICON[x.icon],
    art: (x) => h('div', { class: 'gw-sd-dun', 'data-pic': 'dungeon' }, h('b', null, x.hp + ' HP'), cells(x)),
    facts: (x) => [['Max HP', x.hp], ['The monsters come to', `${FOE_SUM} damage, ${Math.round(FOE_SUM / x.hp)} times your health`], ['Monsters that end it in one bare-handed fight', MONSTERS.filter((y) => y.value >= x.hp).length || 'None at full health'], ['The test player clears it', saying(share(x))], ['After it', x.n === B.DUNGEONS ? 'The run is complete' : null]],
    body: dungeonBody, more: () => null, after: () => [K.sect('How hard each one is', TESTER, clearBars())] },
};
const wordsOf = (s, x) => (s === 'cards' ? `${x.text} ${x.suit} ${x.c.rank}` : x.text);

// ---------- the pages themselves
const tileOf = (s) => (x) => K.tile({ href: at(s, x.id), id: x.id, cls: S[s].grid === 'scenes' ? 'scn' : '', art: S[s].art(x, false), name: x.name, meta: S[s].meta ? S[s].meta(x) : null, text: s === 'cards' ? null : x.text });
function overview() {
  K.put('', [
    K.hero({ title: NAME, lead: 'A dungeon in a pack of cards. Every room is four of them: fight, arm yourself, drink, and choose what to leave for later. Then do it again with a little less health.', art: '/site/og/scoundrel.jpg', links: [[at('rules'), 'How it plays'], [at('cards'), 'Cards'], [at('rooms'), 'Rooms']] }),
    K.index(TABS.map(([s]) => ({ href: at(s), name: S[s].label, n: S[s].items.length, text: S[s].short, art: S[s].cover ? S[s].cover() : S[s].art(S[s].items[0], false) }))),
    K.sect('A room, played well', ROOMS[1].text, strip(ways(ROOMS[1]).best), P.p(K.link(at('rooms', ROOMS[1].id), 'Every way to play it'))),
    K.sect('What a fight costs', 'In HP, with a weapon that still works on the monster.', matrix()),
  ]);
}
function list(s) {
  const X = S[s];
  K.gallery({ path: s, title: X.label, sub: X.sub, items: X.items, name: (x) => x.name, text: (x) => wordsOf(s, x), tile: tileOf(s), grid: X.grid, groups: X.groups, filters: X.filters, sorts: X.sorts });
  if (X.after) document.querySelector('#content > .gw').append(...X.after());
}
function one(s, id) {
  const X = S[s], x = X.items.find((y) => y.id === id);
  if (!x) return K.notFound();
  const more = X.more(x);
  return K.page({ section: s, sectionName: X.label, title: x.name, chips: X.chips ? X.chips(x) : [K.chip(X.kind)], lead: x.text, art: X.art(x, true), facts: X.facts(x),
    body: [...X.body(x), more ? K.sect(more.title, null, K.grid(X.grid, more.items.map(tileOf(s)))) : null], ...K.beside(X.items, X.items.indexOf(x), (y) => at(s, y.id), (y) => y.name) });
}

export async function view(lent, [section, id]) {
  if (!K) { K = makeKit(lent, { id: 'scoundrel', name: NAME, play: '/scoundrel/', tabs: TABS }); h = K.h; P = parts(K, E); }
  if (!ready) ready = Promise.all([loadImages(), document.fonts ? document.fonts.load('16px m6x11').catch(() => {}) : null]);
  await ready;
  return () => (!section ? overview() : !Object.hasOwn(S, section) ? K.notFound() : id ? one(section, id) : list(section));
}
let FOUND = null;
export const search = () => (FOUND = FOUND || TABS.flatMap(([s]) => S[s].items.map((x) => ({ name: s === 'cards' || s === 'rooms' ? x.name : `${NAME}: ${x.name}`, text: wordsOf(s, x), kind: S[s].kind, href: at(s, x.id), img: S[s].icon(x) }))));
export const PAGES = Object.fromEntries(TABS.map(([s]) => [s, S[s].items.map((x) => x.id)]));
export { ROOMS, ways, E as engine, B as bot };
