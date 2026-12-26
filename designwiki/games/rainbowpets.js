// rainbowpets.js — the wiki of RAINBOW PETS (/rainbowpets/), Daniel Espinoza's color-mixing card game: a page with its picture for
// every Pet, Pet Power, color, blend, card finish and Painter's Path stage, and for every rule. Built from the game's own modules
// (js/rules.js with pets.js, solo.js, collection.js); every table in it is a match PLAYED on those rules (rainbowpets_play.js).
import * as R from '../../rainbowpets/js/rules.js';
import * as SOLO from '../../rainbowpets/js/solo.js';
import * as C from '../../rainbowpets/js/collection.js';
import * as A from './rainbowpets_art.js';
import * as Y from './rainbowpets_play.js';
import { makeKit, plural } from './kit.js';
import { parts } from './rungame.js';

const NAME = 'Rainbow Pets', TABS = [['rules', 'Rules'], ['pets', 'Pets'], ['powers', 'Pet Powers'], ['colors', 'Colors'], ['finishes', 'Finishes'], ['path', 'Painter’s Path']];
let K = null, h = null, P = null;
const at = (...p) => ['#/rainbow-pets', ...p.map((x) => encodeURIComponent(x))].join('/');
const fig = (...a) => P.fig(...a), figs = (...a) => P.figs(...a.flat());
const dots = (...l) => h('ul', { class: 'gw-list' }, l.flat().map((x) => h('li', null, x)));
const low = (s) => s.toLowerCase(), cap = (s) => s[0].toUpperCase() + s.slice(1), CN = (c) => cap(A.colorName(c));
const list = (l) => l.join(', ').replace(/, ([^,]*)$/, ' and $1');
const total = Object.values(R.DECK).reduce((a, b) => a + b, 0);

// ---------------------------------------------------------------- the Pets
const TYPE = { quick: 'Quick', constant: 'Constant', ifthen: 'If/Then' };
const TYPE_SAY = { quick: 'Goes off once, each time the Pet becomes the blend on its banner.', constant: 'Lasts for as long as the Pet is the blend on its banner, on everyone’s turn.', ifthen: 'Waits, and acts each time its cause happens.' };
const ready = new Set(R.ROSTER.map((p) => p.id));
const PETS = [...R.ROSTER, ...R.PETS.filter((p) => !ready.has(p.id))].map((p) => ({
  id: p.id, p, name: p.name, made: ready.has(p.id), forms: [p, p.alt].filter(Boolean),
  text: p.blurb || (ready.has(p.id) ? '' : 'A Pet on the maker’s list. Its card is not made yet.'),
}));
const petOf = new Map(PETS.map((x) => [x.id, x]));
/** Two swatches as the game's blend table keys them (a pair with no blend: the order it is written in here). */
const keyOf = (a, b) => { const k = R.blendKey(a, b); if (R.BLEND[k]) return k; const o = R.COLORS; return o.indexOf(a) <= o.indexOf(b) ? a + b : b + a; };
const mixName = (k) => { const m = A.mixOf(k); return m.wipe ? 'Wiped out' : A.blendName(keyOf(...k)); };
const pairSay = (k) => (k[0] === k[1] ? '2 x ' + low(CN(k[0])) : low(CN(k[0])) + ' + ' + low(CN(k[1])));
/** "Orange (red + yellow)": a banner in words. */
const bannerSay = (k) => (k ? `${R.BLEND[k]} (${pairSay(k)})` : 'none (always on)');
const formKey = (f) => keyOf(...f.c);

// ---------------------------------------------------------------- the powers
const NAMES = {};
for (const p of R.ROSTER) for (const f of [p, p.alt].filter(Boolean)) for (const q of f.powers) NAMES[q.name] = (NAMES[q.name] || 0) + 1;
const POWERS = PETS.filter((x) => x.made).flatMap((x) => x.forms.flatMap((f, side) => f.powers.map((q) => ({
  id: q.key, q, x, p: x.p, side, f, name: NAMES[q.name] > 1 ? `${q.name} (${f.name})` : q.name, text: q.text, k: q.banner || '',
}))));
const powerOf = new Map(POWERS.map((w) => [w.id, w]));
/** What the game does where a card's words leave room (rainbowpets/js/rules.js says each in its header). */
const HEAL = 'Any painter’s wiped-out Pet can be healed, not only yours. It goes back to its own painter’s Extra Pets.';
const ANYTIME = '“At any time” is any moment of your own turn, once a turn, and it does not use up the turn’s Move.';
const PAPER = 'You choose the Pets. These are throws, so a Newspaper can stop one.';
const FROZEN = 'It lasts until the start of your next turn. What their powers have already done stays done.';
const HARMLESS = 'Each color goes to the swatch where it does least harm. Newspapers stay in the Scrap Pile.';
const HIDDEN = 'Hidden, it is out of play and has no powers. It does not count as covered, so it can never put you out of the game.';
export const EXACT = {
  healingSting: HEAL, flyingFriend: HEAL, icePower: FROZEN, frostBreath: FROZEN, shadowSneak: ANYTIME, petalFly: ANYTIME, hide: HIDDEN, thunk: HIDDEN,
  lightningShield: PAPER, fireballs: PAPER, lavaExplosion: 'It goes through the painters in turn. ' + PAPER, bubbleCharge: HARMLESS, mindBlown: HARMLESS,
  shySmile: 'If the card drawn is a Newspaper it is shown, and stops no color.', flutterBy: 'If the card drawn is a Newspaper it is shown, and stops no color.',
  superLightningStrike: 'The player can be yourself.', painto: 'The color comes from your hand, and any Pet in play can be painted.', paintSplash: 'The color comes from your hand, and any Pet in play can be painted.',
  stickyCaramel: 'Powers cannot move your Pets off the Canvas, and one whose color changes stays on its spot instead of going back.',
  soundBeam: 'It stops the next power a Rival’s Pet sets off: a Quick one, or an If/Then that was waiting.',
  destruction: 'Covered Pets are wiped out too. Black + white is a clash, so this is a last act: the power goes off, and then Omni is wiped out as well.',
  kaboom: 'Covered Pets on that Palette are wiped out too. 2 blacks are a clash, so this is a last act: the power goes off, and then Snaboom is wiped out as well.',
  maxBlizzard: '2 whites are a clash, so this is a last act: the power goes off, and then White Out is wiped out.',
  shrinkAndHide: 'A color put into your hand is your card from then on, whoever painted it.',
  midnightMischief: 'It takes hold on a splat by Bad Evening’s own throw, before the wipe-out of the Pet it hit is checked.',
  fireLight: 'Cool colors are green, blue and purple. White, black and Newspapers are neither warm nor cool.', cloudWalk: 'Cool colors are green, blue and purple.',
  lightningBlast: 'Warm colors are red, orange and yellow. The second card is only drawn if you threw the first.', glow: 'You see their hands for the rest of this turn. Nobody else does.',
  steal: 'Warm colors are red, orange and yellow. It takes from every painted Pet in play except Snaboom, your own too: the first warm color on each, left swatch before right. The colors go into your hand.',
  poisonBite: 'The color goes into your hand.', poisonClaw: 'The colors go into your hand.', chocolateKick: 'The colors go into your hand.',
  fireHop: 'It goes to the red spot without using the turn’s Move. If something keeps it off that spot, it stays where it is.', lavaFlow: 'Only Pets that can be seen on the Canvas count. A covered one does not.',
  chill: 'It turns off the powers of every other Pet, your own too.', deathStare: 'Any change of place this turn counts as moving: a Move, or a power that moved her.',
  creepyTeaFireworks: 'The color is barred from painting, from the hand or by a power. It can still be thrown.', lightning: '“Next to it” is the spots on either side: left and right on a Palette, round the wheel on the Canvas.',
  fakeOut: 'It scraps the color whose going leaves her standing, if there is one.', smallButMighty: 'It answers a power that moves Mimifly off. A Pet that simply moves on top does not set it off.',
  camouflage: 'It looks for the 2 colors that Pet shows now, printed or painted.', crystalChaos: 'The wipe-out and the scrapped color only happen if a Pet was healed.',
  warForgedHeart: 'Every wipe-out counts while Skratch is in play, yours and theirs, except his own.', planetWatcher: 'Every move to or from the Canvas counts: a Move, a power, or a color change that sends a Pet back. 1 card each.',
  cosmicSpell: 'It takes 1 of each color, as far as your deck still has them.', lavaPaint: 'It counts a Pet being painted, from a hand, a deck or a Scrap Pile. A red that is thrown is a splat, not a paint.', noneShallPass: 'A color thrown by a power counts too.',
  bloxFruitsRolex: 'He is printed black and white, a clash, so this happens as soon as he comes into play or the game starts. It is a trade: the Rival’s Extra Pet takes his very place and plays for you, and he goes to that Rival’s Extra Pets. You choose the Pet.',
  zap: 'The card is picked at random: the hand stays hidden.', lightningLighty: 'Any throw or power that picks a Pet on your Palette counts. It still happens, and then the Pet that did it is wiped out.',
  moonlight: 'Cocororo is revealed when the Pet on top of it moves away or is wiped out.', daylight: 'It turns to its other side instead of being wiped out, and the colors on it are scrapped.', stoneGuardian: 'No thrown color lands on them, whoever throws it.',
  chocolateChipBlaster: 'He throws one of the colors on himself, and can hit any Pet in play wherever he stands. A Newspaper can stop it.', superBoosters: 'It moves one of your Palette’s Pets to its own spot, just as a Move would, without using the turn’s Move.',
  explore: 'Any change of place counts while Frogonot is in play: to the Canvas, round it, or back to the Palette.', blueberryFlavor: 'Covered Pets on the Canvas are wiped out too.',
  shrinkTheLava: 'You choose the spots the moment the power comes on. Pets already standing there stay.', fastMode: 'It counts for every player, not only you.', forceField: 'It covers every Pet on your Palette, Pebble too.',
  superBlast: '“Each player” includes you.', switchmo: 'The Color Cards change places swatch for swatch: left with left, right with right.', throwHands: 'A painted Pet that something protects from a wipe-out just goes back to its Palette.',
  boilingWater: 'A Blob that has just been covered wipes nobody out.', thud: 'Black + white is a clash, but this power keeps Rockball standing.', littleFootprints: '“Other pets” includes your own.',
};
const exact = (q) => EXACT[q.key] || '';
const typeChip = (q) => K.chip(TYPE[q.type]);
/** A power's scene, played once and kept; its frames as drawings. */
const PLAYED = new Map(), DRAWN = new Map();
const scene = (w) => { if (!PLAYED.has(w.id)) PLAYED.set(w.id, Y.playPower(w.p.id, w.side, w.q)); return PLAYED.get(w.id); };
const drawn = (r) => { if (!DRAWN.has(r)) DRAWN.set(r, A.boards(r.frames)); return DRAWN.get(r); };
/** The frame the power goes off in (else the last). */
const moment = (r) => { const i = r.frames.findIndex((f) => f.power); return i < 0 ? r.frames.length - 1 : i; };
const cut = (r, i) => { const d = drawn(r)[i], f = d.frame; return fig(d.node(), h('span', null, f.power ? [h('b', { class: 'gw-rb-went' }, f.power), ' '] : null, i ? Y.caption(f) : 'The table before.')); };
const steps = (r) => figs(r.frames.map((f, i) => cut(r, i)));

// ---------------------------------------------------------------- the colors
const PRIMARY = 'A primary color. No mix makes it: a Pet is this color only when both its swatches are.';
const COLOR_SAY = {
  R: PRIMARY, Y: PRIMARY, B: PRIMARY, O: 'Between red and yellow on the wheel. Red + yellow makes it too.', G: 'Between yellow and blue on the wheel. Yellow + blue makes it too.', P: 'Between blue and red on the wheel. Red + blue makes it too.',
  W: 'Not on the Canvas. With any color but black it makes a light blend. 2 whites wipe a Pet out.', K: 'Not on the Canvas. With any color but white it makes a dark blend. 2 blacks wipe a Pet out.',
  N: 'Not a color. Play it on anyone’s turn, onto a Pet about to be splatted: the throw is stopped and the thrown card is scrapped.',
};
const PAIRS = R.COLORS.flatMap((a, i) => R.COLORS.slice(i + 1).map((b) => keyOf(a, b)));
const colorId = (k) => (k[0] === k[1] ? low(CN(k[0])) : low(keyOf(...k)));
const pairText = (k, m) => (m.wipe ? `${CN(k[0])} and ${low(CN(k[1]))} are a clash: the Pet is wiped out.` : m.c ? `${CN(k[0])} + ${low(CN(k[1]))} makes ${low(CN(m.c))}: the Pet can go to the ${low(CN(m.c))} spot.` : `${CN(k[0])} + ${low(CN(k[1]))}. It has no spot on the Canvas.`);
const COLORS = [
  ...[...R.COLORS, 'N'].map((c) => ({ id: low(CN(c)), c, k: c === 'N' ? null : c + c, name: CN(c), text: COLOR_SAY[c] })),
  ...PAIRS.map((k) => { const m = A.mixOf(k), own = A.blendName(k); return { id: colorId(k), k, wipe: !!m.wipe, name: m.wipe ? `${CN(k[0])} + ${low(CN(k[1]))}` : m.c ? `${own} (${pairSay(k)})` : own, text: pairText(k, m) }; }),
];
const colorHref = (k) => at('colors', colorId(k));
const sayBlend = (k) => h('a', { class: 'gw-rb-link', href: colorHref(k) }, A.blend(k), h('span', null, mixName(k)));

// ---------------------------------------------------------------- the finishes and the path
const FIN_SAY = ['As the maker printed it.', 'A cold, silvery shimmer sweeps across it.', 'Bright red and blue lines shift across it.', 'Every color of the wheel washes through it.'];
const FINS = C.FIN_IDS.map((f) => ({ id: low(C.FINISHES[f]), f, name: C.FINISHES[f], text: FIN_SAY[f] }));
const PATH = SOLO.PATH.map((s, i) => ({ id: s.id, s, i, name: s.name, text: s.say }));

// ---------------------------------------------------------------- the rules
const option = (o) => ({ name: R.OPTIONS[o].name, text: R.OPTIONS[o].say, play: o, group: 'opt', more: () => [optionBody(o)] });
const RULE = {
  goal: { name: 'How you win', text: 'Have 3 of your Pets on the Canvas at the same time, or wipe out every Rival’s Pets.', play: 'goal', more: () => [dots(
    `The Canvas is shared. It has ${R.WHEEL.length} spots round a color wheel: ${list(R.WHEEL.map((c) => low(CN(c))))}.`, 'Only Pets you can see count. One that is covered by another Pet is out of play.', 'The game is for 2 to 4 players, everyone for themselves or in 2 teams of 2.')] },
  setup: { name: 'What each painter has', text: `A Palette with ${R.PALETTE} Pets on it, ${R.TEAM_SIZE - R.PALETTE} Extra Pets, a deck of ${total} Color Cards, a hand of ${R.HAND_START} and a Scrap Pile.`, pic: () => A.mat('palette_mat', 'A Palette mat, with 3 spots for Pets'), more: () => [
    figs(fig(A.mat('canvas_mat', 'The Canvas mat, with 6 spots round a wheel'), 'The Canvas: one, shared by everyone.'), fig(A.mat('palette_mat', 'A Palette mat, with 3 spots for Pets'), `A Palette: each painter has one, with ${R.PALETTE} spots.`)),
    dots(`A team is ${R.TEAM_SIZE} Pets. ${R.PALETTE} start on the Palette and the rest wait as Extra Pets.`, 'Your hand is secret. Everything else on the table can be seen by everyone.', 'Who goes first is drawn by lot. (The rulebook says: the painter with the most colorful socks.)'),
    K.sect('A deck of Color Cards', `Every painter has the same ${total} cards.`, h('div', { class: 'gw-rb-deck' }, Object.entries(R.DECK).map(([c, n]) => h('a', { class: 'gw-rb-dk', href: at('colors', low(CN(c))) }, A.colorCard(c), h('span', null, `${CN(c)}: ${n}`)))))] },
  turn: { name: 'A turn', text: 'Draw 1 card. Then paint, move and throw: once each, in any order.', play: 'turn', frame: 4, more: () => [dots('All 3 are optional. The turn ends when you have done all 3, or when you pass.', 'Putting an Extra Pet on an open Palette spot is free, on top of those 3.', 'An empty deck draws nothing. That does no harm unless the Deck-Out rule is on.')] },
  paint: { name: 'Paint', text: 'Lay a Color Card from your hand over one of your Pet’s 2 swatches.', play: 'paint', more: () => [dots('Cards stack. Only the top one on each swatch counts.', 'A color you have painted on can be thrown later. The colors printed on the Pet cannot.')] },
  move: { name: 'Move', text: 'A Pet whose 2 swatches make a Canvas color goes from your Palette to that color’s spot.', play: 'move', more: () => [dots('Only red, orange, yellow, green, blue and purple have a spot. A Pet of any other blend has to be painted first.', 'The spot does not have to be empty: see Covering.')] },
  cover: { name: 'Covering', text: 'A Pet that moves to a taken spot goes on top. The one underneath is out of play.', play: 'cover', more: () => [dots('A covered Pet does not count for its painter and has no powers.', 'It is not wiped out. When the Pet on top leaves, it is back in play.', 'It can happen on a Palette too: a Pet sent back to a full Palette covers the spot with the fewest Pets.')] },
  throw: { name: 'Throw', text: 'One of your Pets throws a color that was painted on it at another Pet. That is a splat.', play: 'throw', more: () => [dots('The color lands on one swatch of the Pet you hit. You choose which.', 'From your Palette, a Pet can hit Pets on the Canvas and on your own Palette. From the Canvas it can hit any Pet.', 'The thrower loses that color, so its own blend changes too.')] },
  leaving: { name: 'Leaving the Canvas', text: 'A Pet on the Canvas whose blend changes goes to its new color’s spot, or back to its Palette.', play: 'leave', more: () => [dots('A Pet of a blend with no spot (Lime, Pink, Olive…) goes back to its painter’s Palette.', 'This is one way to stop a Rival who has 2 Pets on the Canvas: change the color of one.')] },
  wipe: { name: 'Wipe-outs', text: 'Opposite colors on one Pet wipe it out. So do black + white, 2 whites and 2 blacks.', play: 'wipe', more: () => [
    K.sect('The clashes', null, h('div', { class: 'gw-rb-blends' }, [...PAIRS.filter((k) => A.mixOf(k).wipe), 'WW', 'KK'].map(sayBlend))),
    dots('A Pet that is wiped out leaves the table. The colors on it go to their painters’ Scrap Piles.', 'It is checked when a color changes, when a Pet comes into play, and at the start of the game.')] },
  newspaper: { name: 'The Newspaper', text: 'Play it when a Pet is about to be splatted, on anyone’s turn. The throw is stopped.', play: 'paper', more: () => [dots('The thrown color is scrapped, and so is the Newspaper.', 'A throw takes 4 seconds to land. That is the time everyone has to answer.', 'It answers throws only, also the ones a power makes. It cannot stop a painter painting.')] },
  extra: { name: 'Extra Pets', text: 'When a spot on your Palette is open, you can put one of your Extra Pets on it. It is free.', play: 'extra', more: () => [dots('It uses up none of your turn’s 3 actions.', 'Its colors and its powers are checked as it comes in.')] },
  powers: { name: 'Pet Powers', text: R.OPTIONS.powers.say, power: 'flyingFriend', more: () => [
    K.sect('Three kinds', null, dots(Object.keys(TYPE).map((t) => [h('b', null, TYPE[t] + ': '), TYPE_SAY[t] + ` ${POWERS.filter((w) => w.q.type === t).length} powers.`]))),
    dots('The banner shows 2 swatches. The Pet must have exactly those, printed or painted, on either side.', 'A power with no banner is always on.', 'Only a Pet in play has its powers: not a covered one, an Extra Pet or one that is wiped out.', 'When a power leaves a choice, the Pet’s painter makes it.', 'A Quick power whose banner is the Pet’s own printed blend goes off as the game starts, or when the Pet comes in from the Extra Pets.', 'Some Pets transform: the card turns to its other side, and the colors on it are scrapped.'),
    h('p', null, K.link(at('powers'), 'Every Pet Power, played step by step'))] },
  order: { name: 'What happens first', text: 'The color lands, then blends change, then powers go off, then wipe-outs, then Pets move.', power: 'kaboom', more: () => [dots('So a power can go off on a Pet that is about to be wiped out, as a last act.', 'The Pet that threw the color moves last too, after what it hit.', 'The start of the game is checked the same way: blends, then wipe-outs, then powers.')] },
  ending: { name: 'Out of Pets, out of cards', text: 'If your turn starts with no Pet in play and no Extra Pet, you are out.', pic: () => A.colorCards(['back', 'back', 'back']), more: () => [dots('A covered Pet does not count as in play, so a painter can be out with Pets left under others.', `When every deck is empty, the match goes on for ${R.LATE_ROUNDS} more rounds at most. It ends sooner after ${R.STALL_ROUNDS} rounds in a row in which nobody does anything.`, 'Then the painter with the most Pets on the Canvas wins. If that is level, the one with the most Pets left. If that is level too, it is a draw.')] },
  'white-is-no-color': option('whiteClear'), 'white-card-healing': option('whiteHeal'), 'deck-out': option('deckOut'), 'temporary-wipe-outs': option('tempWipe'),
  'tag-team': { name: 'Tag-Team', text: '2 against 2. Partners play side by side and win together.', group: 'opt', pic: () => A.pets(['p4', 'p25', 'p55', 'p62'].map((id) => petOf.get(id).p)), more: () => [dots('A team’s turn is one partner’s turn, then the other’s.', 'Each partner paints once and throws once. The team moves only 1 Pet a turn.', 'You can paint, move and throw with your partner’s Pets as if they were yours.', 'A team wins with 3 Pets on the Canvas between them, or when every Rival Pet is wiped out.', 'A partner who leaves is out, but their Pets stay with the team.')] },
  stars: { name: 'Stars', text: 'Wins pay stars, the currency of every game on this site.', group: 'here', pic: () => A.cardsFan(petOf.get('p25').p), more: () => [
    K.table(['A win in', 'Pays'], [['A Quick Match', `${SOLO.QUICK_WIN.easy} for each easy Rival and ${SOLO.QUICK_WIN.normal} for each normal one, ${SOLO.QUICK_CAP} at most`], ['The Painter’s Path', `the stage’s own stars the first time, ${SOLO.PATH_REPEAT} after that`], ['An online match', plural(SOLO.ONLINE_WIN, 'star')]]),
    dots(['A pack of ', plural(C.PACK_SIZE, 'card'), ` costs ${C.PACK_COST} stars: see the `, K.link(at('finishes'), 'finishes'), '.'], 'In Tag-Team only your Rivals count, not your partner.', 'Friends can watch a match live and bet stars on it. Every finished match is kept as a replay.')] },
  controls: { name: 'Controls', text: 'Tap, click, or use the keyboard or a controller. Each of them can do everything.', group: 'here', pic: () => h('div', { class: 'gw-rb-keys', 'data-pic': 'keys', role: 'img', 'aria-label': 'The keys: arrows, Z, X, C, V and Enter' }, ['←', '↑', '↓', '→', 'Z', 'X', 'C', 'V', '⏎'].map((k) => h('kbd', null, k))), more: () => [
    K.table(['Key', 'What it does'], [['Arrows', 'Move the cursor'], ['Z', 'Pick'], ['X', 'Step back'], ['C', 'Pass'], ['V', 'Read a Pet'], ['Enter', 'Menu']]), h('p', null, 'On a controller the face buttons do the same: the right one picks.')] },
};
const RULES = Object.entries(RULE).map(([id, r]) => ({ id, group: 'main', ...r }));
const RULED = new Map();
const ruleScene = (x) => { if (x.power) return scene(powerOf.get(x.power)); if (!RULED.has(x.play)) RULED.set(x.play, Y.playRule(x.play)); return RULED.get(x.play); };
function rulePic(x) { if (x.pic) return x.pic(); const r = ruleScene(x); return drawn(r)[x.frame || (x.power ? moment(r) : r.frames.length - 1)].node(); }
function optionBody(o) {
  const used = PATH.filter((x) => x.s.opts[o]);
  return h('div', null, h('p', null, 'An optional rule from the rulebook. Turn it on before a Quick Match, or in an online lobby.', used.length ? [' On the Painter’s Path it is on in ', used.map((x, i) => [i ? ', ' : '', K.link(at('path', x.id), x.name)]), '.'] : null),
    o !== 'whiteClear' ? null : K.sect('White with every color', null, h('div', { class: 'gw-rb-blends' }, R.WHEEL.map((c) => { const m = R.mix(c, 'W', { whiteClear: true }); return h('span', { class: 'gw-rb-link' }, A.sum(c, 'W', m.hex, `${CN(c)} + white: ${low(CN(m.c))}`), h('span', null, CN(m.c))); }))));
}

// ---------------------------------------------------------------- the pages' own parts
/** The printing the Pets' gallery is drawn in (the owner, 2026-12-21: a filter that shifts all of the cards at once). */
let printing = 0;
function printingRow() {
  const sel = h('select', { class: 'adv-select gw-rb-printing' }, C.FIN_IDS.map((f) => h('option', { value: String(f) }, C.FINISHES[f])));
  sel.value = String(printing);
  sel.addEventListener('change', () => {
    printing = Number(sel.value) || 0;
    for (const t of document.querySelectorAll('.gw-rainbow-pets .gw-tile[data-id]')) { const x = petOf.get(t.dataset.id), box = t.querySelector('.gw-art'); if (x && x.made && box) box.replaceChildren(A.cards(x.p, printing)); }
  });
  return h('div', { class: 'filter-fields' }, h('label', { class: 'adv-field' }, h('span', null, 'Printing'), sel));
}
const swatches = (cs) => h('span', { class: 'gw-rb-sws' }, [...cs].map((c) => h('a', { href: at('colors', low(CN(c))) }, A.icon(c), ' ', CN(c))));
/** One power on its Pet's page: its banner, its words, and the moment it goes off. */
function powerRow(w) {
  const q = w.q, r = scene(w), e = exact(q);
  return h('div', { class: 'gw-rb-power', 'data-power': w.id }, h('div', { class: 'gw-rb-ptext' }, h('h3', null, A.banner(q.banner), ' ', K.link(at('powers', w.id), q.name), ' ', typeChip(q)), h('p', { class: 'gw-rb-say' }, q.text),
    q.banner ? h('p', { class: 'muted' }, 'Banner: ', K.link(colorHref(q.banner), bannerSay(q.banner))) : null, e ? h('p', null, h('b', null, 'Exactly: '), e) : null, h('p', null, K.link(at('powers', w.id), 'See it step by step'))), cut(r, moment(r)));
}
const plannedRow = (q) => h('div', { class: 'gw-rb-power is-plan' }, h('div', { class: 'gw-rb-ptext' }, h('h3', null, A.banner(q.banner), ' ', q.name, ' ', typeChip(q)), h('p', { class: 'gw-rb-say' }, q.text)));
const petTile = (x) => K.tile({ href: at('pets', x.id), id: x.id, art: A.cards(x.p, x.made ? printing : 0), name: [...new Set(x.forms.map((f) => f.name))].join(' / '), meta: x.p.by ? 'by ' + x.p.by : null, text: x.forms.map((f) => mixName(formKey(f))).join(' / ') });
function petBody(x) {
  const foes = PATH.filter((s) => s.s.foes.some((f) => f.pets.includes(x.id))), keys = x.forms.map(formKey), kin = PETS.filter((y) => y !== x && y.made && y.forms.some((f) => keys.includes(formKey(f)))), two = x.forms.length > 1;
  return [
    ...x.forms.map((f, side) => (!(f.powers || []).length ? null : K.sect((two ? (side ? 'Other side: ' : 'First side: ') + f.name : 'Powers') + (x.made ? '' : ' (planned)'), !x.made ? 'Written on the maker’s list. They may change before the card is made.' : null, f.powers.map((q) => (x.made ? powerRow(powerOf.get(q.key)) : plannedRow(q)))))),
    x.made ? K.sect('Its 4 printings', 'They look different and play the same.', x.forms.map((f, side) => h('div', { class: 'gw-rb-four' }, C.FIN_IDS.map((n) => fig(A.card(x.p, side, n), K.link(at('finishes', FINS[n].id), C.FINISHES[n])))))) : null,
    foes.length ? K.sect('On the Painter’s Path', 'Played by a Rival in these stages.', K.grid('scenes', foes.map(tileOf('path')))) : null,
    kin.length ? K.sect('Pets printed in the same blend', null, K.capped(kin, petTile, 'gw-rb-petgrid', 12)) : null,
  ];
}
function powerBody(w) {
  const more = POWERS.filter((v) => v !== w && v.x === w.x), kin = w.k ? POWERS.filter((v) => v.k === w.k && v.x !== w.x) : [];
  return [
    K.sect('Step by step', 'Played on the game’s own rules. Your Pets are named on yellow, your Rival’s on pink.', steps(scene(w))),
    K.sect('The card', null, h('div', { class: 'gw-rb-one' }, h('a', { href: at('pets', w.x.id), 'aria-label': w.f.name }, A.card(w.p, w.side)))),
    more.length ? K.sect('This Pet’s other powers', null, K.grid('scenes', more.map(tileOf('powers')))) : null,
    kin.length ? K.sect('Other powers on this banner', bannerSay(w.k) + '.', K.grid('scenes', kin.map(tileOf('powers')))) : null,
  ];
}
function mixTable() {
  const cell = (a, b) => { const m = R.mix(a, b), t = h('td', { 'data-mix': a + b, class: m.wipe ? 'is-wipe' : m.c ? 'is-canvas' : null }, h('a', { href: colorHref(a + b), title: `${CN(a)} + ${low(CN(b))}` }, h('i', null), mixName(a + b))); t.style.setProperty('--mix', m.hex); return t; };
  return h('div', { class: 'gw-scroll' }, h('table', { class: 'gw-rb-mix' }, h('thead', null, h('tr', null, h('th', null, ''), R.COLORS.map((c) => h('th', null, A.icon(c))))), h('tbody', null, R.COLORS.map((a) => h('tr', null, h('th', null, A.icon(a)), R.COLORS.map((b) => cell(a, b)))))));
}
function colorBody(x) {
  if (x.c === 'N') return [K.sect('Stopping a throw', null, steps(ruleScene(RULE.newspaper))), h('p', null, K.link(at('rules', 'newspaper'), 'The rule'))];
  const pw = POWERS.filter((w) => w.k === x.k), hold = PETS.filter((y) => y.forms.some((f) => (x.c ? f.c.includes(x.c) : formKey(f) === x.k))), o = x.c && R.OPPOSITE[x.c];
  return [
    x.c ? K.sect('Mixed with every color', o ? [h('span', null, 'Its opposite is ', K.link(at('colors', low(CN(o))), low(CN(o))), ': the two together wipe a Pet out.')] : null, h('div', { class: 'gw-rb-blends' }, R.COLORS.map((c) => sayBlend(keyOf(x.c, c))))) : null,
    pw.length ? K.sect('Powers on this banner', `They work while their Pet is ${bannerSay(x.k)}.`, K.capped(pw, tileOf('powers'), 'scenes', 12)) : null,
    hold.length ? K.sect(x.c ? 'Pets printed with ' + low(x.name) : 'Pets printed in this blend', null, K.capped(hold, petTile, 'gw-rb-petgrid', 12)) : null,
  ];
}
let shownPet = 'p3', shownSide = 0;
/** One Pet in all 4 finishes, on its card and as it is worn on the table: any Pet, either side (the owner, 2026-12-21). */
function showcase() {
  const stage = h('div', { class: 'gw-rb-four gw-rb-stage' }), sel = h('select', { class: 'adv-select gw-rb-pick' }, R.ROSTER.map((p) => h('option', { value: p.id }, p.name))), side = h('button', { type: 'button', class: 'gw-more gw-rb-side' }, '');
  const draw = () => {
    const p = petOf.get(shownPet).p; if (!p.alt) shownSide = 0;
    side.hidden = !p.alt; side.textContent = shownSide ? 'Show its first side' : 'Show its other side';
    stage.replaceChildren(...C.FIN_IDS.map((f) => fig(h('div', { class: 'gw-rb-fin' }, A.card(p, shownSide, f), A.worn(p, shownSide, f)), h('span', { class: 'gw-rb-f' + f }, C.FINISHES[f]))));
  };
  sel.value = shownPet;
  sel.addEventListener('change', () => { shownPet = sel.value; shownSide = 0; draw(); });
  side.addEventListener('click', () => { shownSide = shownSide ? 0 : 1; draw(); });
  draw();
  return h('div', { class: 'gw-rb-show' }, h('div', { class: 'filter-fields' }, h('label', { class: 'adv-field' }, h('span', null, 'Pet'), sel), side), stage, h('p', { class: 'muted' }, 'Below each card: the Pet as everyone sees it on the table.'));
}

// ---------------------------------------------------------------- the sections
const canvasOf = (x) => (x.k ? A.mixOf(x.k).c : null);
const S = {
  rules: { label: 'Rules', kind: 'Rule', short: 'How to play, each rule shown on the table', sub: 'Each rule, played on the table. Open one to see it step by step.', grid: 'scenes', items: RULES, icon: () => '../rainbowpets/art/ui/logo_600.webp', cover: () => A.wheel(R.WHEEL),
    art: rulePic, chips: (x) => [K.chip(x.group === 'opt' ? 'Optional rule' : 'Rule')], facts: () => [], body: (x) => [x.play || x.power ? K.sect('Step by step', 'Your Pets are named on yellow, your Rival’s on pink.', steps(ruleScene(x))) : null, ...x.more()],
    groups: [{ title: 'How it plays', test: (x) => x.group === 'main' }, { title: 'Optional rules', sub: 'From the rulebook. Choose them before a match.', test: (x) => x.group === 'opt' }, { title: 'Playing it here', test: (x) => x.group === 'here' }] },
  pets: { label: 'Pets', kind: 'Pet', short: 'Every Pet, its card and its powers', sub: `Every Pet was drawn by a young artist. ${R.ROSTER.length} have their card and are in the game. ${PETS.length - R.ROSTER.length} more are on the maker’s list.`, grid: 'gw-rb-petgrid', items: PETS, icon: (x) => A.drawUrl(x.p, 0), cover: () => A.fan(['p25', 'p4', 'p13'].map((id) => [petOf.get(id).p, 0])),
    words: (x) => [x.text, x.p.by, ...x.forms.flatMap((f) => [f.name, mixName(formKey(f)), ...(f.powers || []).map((q) => q.name + ' ' + q.text)])].filter(Boolean).join(' '), tile: petTile, lead: printingRow, art: (x) => A.cards(x.p),
    chips: (x) => [K.chip('#' + x.p.n), x.p.alt ? K.chip('2 sides') : null, x.made ? null : K.chip('Not in the game yet')].filter(Boolean),
    facts: (x) => [['Drawn by', x.p.by], ...x.forms.flatMap((f, i) => [[x.forms.length < 2 ? 'Swatches' : i ? 'Other side' : 'First side', swatches(f.c)], ['Printed blend', K.link(colorHref(formKey(f)), mixName(formKey(f)))]]), ['Unpainted', [...new Set(x.forms.map((f) => { const m = A.mixOf(formKey(f)); return m.c ? `can go to the ${low(CN(m.c))} spot` : 'has no spot on the Canvas'; }))].join(' / ')]], body: petBody,
    filters: [{ id: 'color', label: 'Any color', options: R.COLORS.map((c) => [c, CN(c)]), test: (x, v) => x.forms.some((f) => f.c.includes(v)) }, { id: 'sides', label: 'Any sides', options: [['1', '1 side'], ['2', '2 sides']], test: (x, v) => x.forms.length === +v }],
    groups: [{ title: 'In the game', test: (x) => x.made }, { title: 'Not in the game yet', sub: 'Named and colored on the maker’s list, with no card yet. The creature shown is a stand-in the game draws in the Pet’s color.', test: () => true }] },
  powers: { label: 'Pet Powers', kind: 'Pet Power', short: 'Every power, played step by step', sub: 'Each one shown as it goes off in a match. The 2 swatches are its banner: the blend its Pet has to be.', grid: 'scenes', items: POWERS, icon: (x) => A.drawUrl(x.p, x.side), cover: () => A.powerArt(petOf.get('p25').p, 0, powerOf.get('kaboom').q),
    art: (w, big) => { if (!big) return A.powerArt(w.p, w.side, w.q); const r = scene(w); return drawn(r)[moment(r)].node(); }, meta: (w) => w.f.name + ' · ' + TYPE[w.q.type], words: (w) => [w.text, w.f.name, TYPE[w.q.type], w.k ? bannerSay(w.k) : 'always on', w.q.transform ? 'transform' : ''].join(' '), exact: (w) => exact(w.q),
    chips: (w) => [typeChip(w.q), w.q.transform ? K.chip('Transforms') : null].filter(Boolean), facts: (w) => [['Pet', K.link(at('pets', w.x.id), w.f.name)], ['Type', TYPE[w.q.type]], ['Banner', w.k ? K.link(colorHref(w.k), bannerSay(w.k)) : bannerSay('')], ['When', TYPE_SAY[w.q.type]], ['Printed colors', swatches(w.f.c)]], body: powerBody,
    filters: [{ id: 'type', label: 'Any type', options: Object.entries(TYPE), test: (w, v) => w.q.type === v }, { id: 'banner', label: 'Any banner', options: [['none', 'Always on'], ...[...new Set(POWERS.map((w) => w.k).filter(Boolean))].map((k) => [k, bannerSay(k)]).sort((a, b) => a[1].localeCompare(b[1]))], test: (w, v) => (v === 'none' ? !w.k : w.k === v) }] },
  colors: { label: 'Colors', kind: 'Color', short: 'The Color Cards and all they make', sub: 'A Pet has 2 swatches. Together they are its blend, which says where it can go and which powers work.', grid: 'gw-rb-colgrid', items: COLORS, icon: (x) => (x.c === 'N' ? '../rainbowpets/art/colors/N.webp' : A.iconUrl(x.c || x.k[0])), cover: () => A.colorCards(['R', 'Y', 'B']),
    art: (x) => (x.c ? A.colorCard(x.c) : A.blend(x.k)), chips: (x) => [K.chip(x.c === 'N' ? 'Special card' : x.c ? 'Color Card' : 'Blend'), canvasOf(x) ? K.chip('Canvas color') : null, x.wipe ? K.chip('Wipes out') : null].filter(Boolean),
    facts: (x) => [x.c ? ['In each deck', plural(R.DECK[x.c], 'card')] : ['Swatches', swatches(x.k)], ...(x.k ? [[x.c ? '2 of them make' : 'Makes', x.wipe || A.mixOf(x.k).wipe ? 'a wipe-out' : A.blendName(x.k)], ['Canvas spot', canvasOf(x) ? CN(canvasOf(x)) : 'none']] : [])], body: colorBody, lead: () => h('div', null, h('h2', null, 'Every mix of 2 swatches'), h('p', { class: 'muted' }, 'A ring marks a Canvas color: the Pet can go to that spot.'), mixTable()),
    groups: [{ title: 'Color Cards', test: (x) => x.c }, { title: 'Blends that go to the Canvas', test: (x) => !x.wipe && canvasOf(x) }, { title: 'Blends with no spot', test: (x) => !x.wipe && !/[WK]/.test(x.k) }, { title: 'With white', test: (x) => !x.wipe && /W/.test(x.k) }, { title: 'With black', test: (x) => !x.wipe }, { title: 'Clashes', sub: 'These wipe a Pet out.', test: () => true }] },
  finishes: { label: 'Finishes', kind: 'Card finish', short: 'Plain, Foil, Holo and Polychrome', sub: 'Every Pet can be printed 4 ways. They look different and play the same.', grid: 'gw-rb-fingrid', items: FINS, icon: () => A.drawUrl(petOf.get('p25').p, 0), cover: () => A.cardsFan(petOf.get('p25').p),
    art: (x) => A.card(petOf.get('p25').p, 0, x.f), meta: (x) => `${C.ODDS[x.f]} in 100 cards`, chips: () => [K.chip('Looks only')], facts: (x) => [['In a card pack', C.ODDS[x.f] + ' in 100 cards'], ['Sells for', plural(C.SELL[x.f], 'star')], ['Made by fusing', x.f ? `${C.FUSE} ${C.FINISHES[x.f - 1]} cards of the same Pet` : null]], lead: showcase,
    body: (x) => [h('p', null, x.f ? `A pack costs ${C.PACK_COST} stars and holds ${C.PACK_SIZE} cards.` : 'Every player has a Plain card of every Pet from the start.'), K.sect(`Every Pet in ${x.name}`, null, K.grid('gw-rb-petgrid', PETS.filter((y) => y.made).map((y) => K.tile({ href: at('pets', y.id), id: y.id, art: A.cards(y.p, x.f), name: y.name }))))] },
  path: { label: 'Painter’s Path', kind: 'Painter’s Path stage', short: `${PATH.length} matches against named painters`, sub: `${PATH.length} matches against painters the computer plays, each a little harder. Win one to open the next.`, grid: 'scenes', items: PATH, icon: (x) => A.drawUrl(petOf.get(x.s.foes[0].pets[0]).p, 0), cover: () => A.pets(PATH[PATH.length - 1].s.foes[0].pets.slice(0, 3).map((id) => petOf.get(id).p)),
    art: (x) => A.pets(x.s.foes.flatMap((f) => f.pets.slice(0, x.s.foes.length > 1 ? 1 : 3)).map((id) => petOf.get(id).p)), meta: (x) => plural(x.s.stars, 'star'), chips: (x) => [K.chip('Stage ' + (x.i + 1)), ...Object.keys(x.s.opts).map((o) => K.chip(R.OPTIONS[o].name))],
    facts: (x) => [['First win', plural(x.s.stars, 'star')], ['Later wins', plural(SOLO.PATH_REPEAT, 'star')], [x.s.foes.length > 1 ? 'Rivals' : 'Rival', list(x.s.foes.map((f) => f.name + (f.cpu === 'easy' ? ' (easy)' : '')))], ['Special rule', Object.keys(x.s.opts).length ? Object.keys(x.s.opts).map((o) => K.link(at('rules', RULES.find((r) => r.play === o).id), R.OPTIONS[o].name)) : 'none']],
    body: (x) => [...Object.keys(x.s.opts).map((o) => h('p', null, h('b', null, R.OPTIONS[o].name + ': '), R.OPTIONS[o].say)), ...x.s.foes.map((f) => K.sect(`${f.name}’s Pets`, null, K.grid('gw-rb-petgrid', f.pets.map((id) => petTile(petOf.get(id))))))] },
};
const wordsOf = (s, x) => (S[s].words ? S[s].words(x) : x.text) + (S[s].exact ? ' ' + S[s].exact(x) : '');
const tileOf = (s) => S[s].tile || ((x) => K.tile({ href: at(s, x.id), id: x.id, cls: s === 'colors' || s === 'finishes' ? null : 'scn', art: S[s].art(x, false), name: x.name, meta: S[s].meta ? S[s].meta(x) : null, text: x.text }));

function overview() {
  K.put('', [
    K.hero({ title: NAME, lead: ['A color-mixing card game by ', h('b', null, 'Daniel Espinoza'), ' for 2 to 4 players. Paint your Pets, move them onto the Canvas when their colors match a spot, and splat your Rivals’ Pets. Every Pet was drawn by a young artist, named on its card.'], art: '/site/og/rainbowpets.jpg', links: [[at('rules'), 'How it plays'], ['../learnmagepunk/#rainbow-pets', 'Learn it']] }),
    K.index(TABS.map(([s]) => ({ href: at(s), name: S[s].label, n: S[s].items.length, text: S[s].short, art: S[s].cover() }))),
    K.sect('A turn, played', 'Draw a card, then paint, throw and move: once each, in any order.', steps(ruleScene(RULE.turn))),
  ]);
}
function gallery(s) { const X = S[s]; K.gallery({ path: s, title: X.label, sub: X.sub, items: X.items, name: (x) => x.name, text: (x) => wordsOf(s, x), tile: tileOf(s), grid: X.grid, groups: X.groups, filters: X.filters, lead: X.lead ? X.lead() : null }); }
function one(s, id) {
  const X = S[s], x = X.items.find((y) => y.id === id);
  if (!x) return K.notFound();
  const e = X.exact ? X.exact(x) : '', lead = e ? h('div', null, h('p', { class: 'gw-lead' }, x.text), h('p', null, h('b', null, 'Exactly: '), e)) : x.text;
  return K.page({ section: s, sectionName: X.label, title: x.name, chips: X.chips(x), lead, art: X.art(x, true), facts: X.facts(x), body: X.body(x), ...K.beside(X.items, X.items.indexOf(x), (y) => at(s, y.id), (y) => y.name) });
}
export async function view(lent, [section, id]) {
  if (!K) { K = makeKit(lent, { id: 'rainbow-pets', name: NAME, play: '/rainbowpets/', tabs: TABS }); h = K.h; P = parts(K, { fmt: (n) => n.toLocaleString('en-US') }); }
  await A.ready();
  return () => (!section ? overview() : !Object.hasOwn(S, section) ? K.notFound() : id ? one(section, id) : gallery(section));
}
let FOUND = null;
export const search = () => (FOUND = FOUND || TABS.flatMap(([s]) => S[s].items.map((x) => ({ name: x.name, text: wordsOf(s, x), kind: S[s].kind, href: at(s, x.id), img: S[s].icon(x) }))));
export const PAGES = Object.fromEntries(TABS.map(([s]) => [s, S[s].items.map((x) => x.id)]));
export { A as art };
