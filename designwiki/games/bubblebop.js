// bubblebop.js: the wiki of Bubblebop. Every joker, hand, bubble, card, voucher, tag, blind, deck and mod has a page. The words
// come from the game itself (engine.js describeCard), the pictures from bubblebop_art.js, the boards from bubblebop_scenes.js.
import { makeKit } from './kit.js';
import * as A from './bubblebop_art.js';
import * as F from './bubblebop_scenes.js';
import { SHEETS, MOD_FACES } from './bubblebop_mods.js';
import * as E from '/bubblebop/js/engine.js';
import { JOKERS } from '/bubblebop/js/jokers.js';
import '/bubblebop/js/modsource.js';

const GAME = { id: 'bubblebop', name: 'Bubblebop', play: '/bubblebop/', tabs: [['rules', 'Rules'], ['hands', 'Poker hands'], ['jokers', 'Jokers'], ['bubbles', 'Bubbles'], ['tarots', 'Tarots'], ['planets', 'Planets'], ['spectrals', 'Spectrals'], ['vouchers', 'Vouchers'], ['inventory', 'Inventory'], ['packs', 'Packs'], ['tags', 'Tags'], ['blinds', 'Blinds'], ['decks', 'Decks'], ['mods', 'Mods']] };
const SECTION = Object.fromEntries(GAME.tabs);
const OG = '/site/og/bubblebop.jpg';
let K = null, W = null;
const h = (...a) => W.h(...a);
const words = (s) => s.trim().split(/\s+/);

// ---------------------------------------------------------------- what there is (the game's own keys)
const TAROTS = words('c_fool c_magician c_high_priestess c_empress c_emperor c_heirophant c_lovers c_chariot c_justice c_hermit c_wheel_of_fortune c_strength c_hanged_man c_death c_temperance c_devil c_tower c_star c_moon c_sun c_judgement c_world');
const PLANETS = words('c_pluto c_mercury c_uranus c_venus c_saturn c_jupiter c_earth c_mars c_neptune c_planet_x c_ceres c_eris');
const SPECTRALS = words('c_familiar c_grim c_incantation c_talisman c_aura c_wraith c_sigil c_ouija c_ectoplasm c_immolate c_ankh c_deja_vu c_hex c_trance c_medium c_cryptid c_soul c_black_hole');
/** Vouchers in pairs: the second one is sold once you own the first. */
const PAIRS = words('overstock_norm:overstock_plus clearance_sale:liquidation hone:glow_up reroll_surplus:reroll_glut crystal_ball:omen_globe telescope:observatory grabber:nacho_tong wasteful:recyclomancy tarot_merchant:tarot_tycoon planet_merchant:planet_tycoon seed_money:money_tree blank:antimatter magic_trick:illusion hieroglyph:petroglyph directors_cut:retcon paint_brush:palette').map((p) => p.split(':').map((v) => 'v_' + v));
const TAGS = words('uncommon rare negative foil holo polychrome investment voucher boss standard charm meteor buffoon handy garbage ethereal coupon double juggle d_six top_up skip orbital economy').map((t) => 'tag_' + t);
const BOSSES = words('hook club psychic goad window manacle pillar head wall wheel arm fish water mouth needle flint mark eye tooth plant ox'), LAST = words('acorn leaf vessel heart bell');
const BLINDS = ['bl_small', 'bl_big', ...BOSSES.map((b) => 'bl_' + b), ...LAST.map((b) => 'bl_final_' + b)];
const PACK_KINDS = { arcana: 'Tarot cards', celestial: 'Planet cards', standard: 'playing cards', buffoon: 'Jokers', spectral: 'Spectral cards' };
const PACKS = Object.keys(PACK_KINDS).flatMap((k) => ['normal', 'jumbo', 'mega'].map((s) => `p_${k}_${s}_1`));
const ANTE_BASE = [300, 800, 2000, 5000, 11000, 20000, 35000, 50000];
const num = (n) => Math.round(n).toLocaleString('en-US');

/** Words the cards have in two boxes on their faces, which run together on one line: [as the game's text has it, as a sentence]. */
export const FIX = {
  c_fool: ['run The Fool excluded', 'run (The Fool excluded)'], tag_double: ['Tag Double Tag excluded', 'Tag (Double Tag excluded)'],
  b_black: ['slot -1', 'slot, -1'], b_green: ['Hand $1 per Bomb left Earn', 'Hand, $1 per Bomb left. Earn'], b_nebula: ['voucher -1', 'voucher, -1'], b_plasma: ['hand X2', 'hand. X2'],
  j_gros_michel: ['Mult 1 in', 'Mult. 1 in'], j_cavendish: ['Mult 1 in', 'Mult. 1 in'], j_popcorn: ['+20 Mult -4', '+20 Mult, -4'], j_rocket: ['round Payout', 'round. Payout'], j_mr_bones: ['chips self destructs', 'chips, then self destructs'],
  j_idol: ['Each played 8 of Clubs gives X2 Mult when scored Card changes every round', 'Each played copy of one card (say, the 8 of Clubs) gives X2 Mult when scored. The card changes every round'],
  j_ancient: ['Each played card with Spade suit gives X1.5 Mult when scored, suit changes', 'Each played card of one suit (say, Spades) gives X1.5 Mult when scored. The suit changes'],
  j_todo_list: ['Earn $4 if poker hand is a High Card, poker hand changes', 'Earn $4 if the poker hand is the one it names (say, a High Card). The hand it names changes'],
  j_castle: ['per [suit] bubble cleared by a Bomb;', 'per bubble of one suit cleared by a Bomb;'], j_mail: ['each [rank] bubble a Bomb clears;', 'each bubble of one rank a Bomb clears;'],
  tag_orbital: ['Upgrade [poker hand] by', 'Upgrade one poker hand (named on the tag) by'], j_oops: ['1 in 3 -> 2 in 3', '1 in 3 becomes 2 in 3'],
  m_glass: ['Mult 1 in', 'Mult, 1 in'], m_lucky: ['+20 Mult 1 in', '+20 Mult, 1 in'], m_stone: ['Chips no', 'Chips, no'],
};
for (const p of PLANETS) FIX[p] = [' +', ': +'];
const EMPTY = { bl_small: 'The first blind of an ante. No rule of its own. It may be skipped for a tag', bl_big: 'The second blind of an ante. No rule of its own, but a higher score to beat. It may be skipped for a tag' };
/** The fixes above that no longer fit the game's text (for the test). */
export const staleFixes = () => Object.keys(FIX).filter((k) => !(E.describeCard(k) || { text: '' }).text.includes(FIX[k][0]));
const DATA = new Map();
/** A thing of the game: { id, key, name, text, ... } */
function thing(key) {
  if (!DATA.has(key)) {
    const d = E.describeCard(key), f = FIX[key];
    DATA.set(key, d ? { ...d, id: key, key, text: f ? d.text.replace(f[0], f[1]) : d.text || EMPTY[key] || '' } : { id: key, key, name: '', text: '' });
  }
  return DATA.get(key);
}

// ---------------------------------------------------------------- poker hands
const HANDS = [
  { id: 'flush-five', name: 'Flush Five', chain: 'AS AS AS AS AS', has: ['Five of a Kind', 'Four of a Kind', 'Three of a Kind', 'Pair', 'Flush'], text: 'Five bubbles of the same rank and the same suit' },
  { id: 'flush-house', name: 'Flush House', chain: '7D 7D 7D 4D 4D', has: ['Full House', 'Three of a Kind', 'Two Pair', 'Pair', 'Flush'], text: 'Three of one rank and two of another, all of one suit' },
  { id: 'five-of-a-kind', name: 'Five of a Kind', chain: 'AS AH AH AC AD', has: ['Four of a Kind', 'Three of a Kind', 'Pair'], text: 'Five bubbles of the same rank' },
  { id: 'straight-flush', name: 'Straight Flush', chain: 'QS JS TS 9S 8S', has: ['Straight', 'Flush'], text: 'Five ranks in a row, all of one suit' },
  { id: 'four-of-a-kind', name: 'Four of a Kind', chain: 'JS JH JC JD 3C/s', has: ['Three of a Kind', 'Pair'], text: 'Four bubbles of the same rank' },
  { id: 'full-house', name: 'Full House', chain: 'KH KC KD 2S 2D', has: ['Three of a Kind', 'Two Pair', 'Pair'], text: 'Three of one rank and two of another' },
  { id: 'flush', name: 'Flush', chain: 'AH KH TH 5H 4H', has: [], text: 'Five bubbles of one suit' },
  { id: 'straight', name: 'Straight', chain: 'JD TC 9C 8S 7H', has: [], text: 'Five ranks in a row, in any order along the path' },
  { id: 'three-of-a-kind', name: 'Three of a Kind', chain: 'TS TC TD 6H/s 5D/s', has: ['Pair'], text: 'Three bubbles of the same rank' },
  { id: 'two-pair', name: 'Two Pair', chain: 'AH AD QC/s 4H 4C', has: ['Pair'], text: 'Two of one rank and two of another' },
  { id: 'pair', name: 'Pair', chain: 'KS KH 9D/s 6H/s 3D/s', has: [], text: 'Two bubbles of the same rank' },
  { id: 'high-card', name: 'High Card', chain: 'AS', has: [], text: 'None of the others: only the highest bubble scores' },
];
const chipsOf = (r) => (r === 'A' ? 11 : 'TJQK'.includes(r) ? 10 : +r);
const scoring = (H) => words(H.chain).filter((t) => !t.includes('/s')).map((t) => chipsOf(t[0]));
const levelOf = (H, n) => ({ chips: H.base.chips + H.base.lChips * (n - 1), mult: H.base.mult + H.base.lMult * (n - 1) });
const scoreAt = (H, n) => { const l = levelOf(H, n); return (l.chips + scoring(H).reduce((a, b) => a + b, 0)) * l.mult; };
const hand = (name) => HANDS.find((x) => x.name === name);
const planetOf = (H) => PLANETS.find((p) => thing(p).name === H.base.planet);
const handOf = (planet) => HANDS.find((x) => x.base.planet === thing(planet).name);

// ---------------------------------------------------------------- bubbles
const MADE_BY = { m_lucky: 'c_magician', m_mult: 'c_empress', m_bonus: 'c_heirophant', m_wild: 'c_lovers', m_steel: 'c_chariot', m_glass: 'c_justice', m_gold: 'c_devil', m_stone: 'c_tower' };
const BUBBLES = [
  ...[['spades', 'Spades', 'AS', 'c_world', 'bl_goad', 'j_wrathful_joker j_arrowhead j_blackboard j_smeared j_ancient'], ['hearts', 'Hearts', 'AH', 'c_sun', 'bl_head', 'j_lusty_joker j_bloodstone j_smeared j_ancient'], ['clubs', 'Clubs', 'AC', 'c_moon', 'bl_club', 'j_gluttenous_joker j_onyx_agate j_seeing_double j_blackboard j_smeared'], ['diamonds', 'Diamonds', 'AD', 'c_star', 'bl_window', 'j_greedy_joker j_rough_gem j_smeared j_ancient']]
    .map(([id, name, token, by, foe, jokers]) => ({ id, name, token, group: 'suit', by: [by], foes: [foe], jokers: words(jokers), text: `Thirteen of the 52 bubbles: 2 to 10, Jack, Queen, King and Ace. Five in a chain are a Flush.` })),
  ...[['m_bonus', 'Bonus bubble', '7S:bonus', 'j_vampire j_drivers_license'], ['m_mult', 'Mult bubble', '7H:mult', 'j_vampire j_drivers_license'], ['m_wild', 'Wild bubble', '7C:wild', 'j_flower_pot j_seeing_double j_vampire'], ['m_glass', 'Glass bubble', '7D:glass', 'j_glass j_oops j_vampire'], ['m_steel', 'Steel bubble', 'KS:steel', 'j_steel_joker j_mime j_baron'], ['m_stone', 'Stone bubble', '*', 'j_marble j_stone'], ['m_gold', 'Gold bubble', 'KH:gold', 'j_midas_mask j_ticket j_mime'], ['m_lucky', 'Lucky bubble', '7C:lucky', 'j_lucky_cat j_oops']]
    .map(([id, name, token, jokers]) => ({ id, name, token, key: id, group: 'enh', by: [MADE_BY[id]], jokers: words(jokers) })),
  ...[['e_foil', 'Foil bubble', 'QS:foil'], ['e_holo', 'Holographic bubble', 'QH:holo'], ['e_polychrome', 'Polychrome bubble', 'QC:polychrome']].map(([id, name, token]) => ({ id, name, token, key: id, group: 'ed', by: ['c_aura'], also: ['v_illusion', 'v_hone', 'v_glow_up'], jokers: [] })),
  { id: 'gold-seal', name: 'Gold Seal', token: 'JS:gold!', group: 'seal', by: ['c_talisman'], jokers: ['j_certificate'], text: 'Earn $3 each time this bubble is scored' },
  { id: 'red-seal', name: 'Red Seal', token: 'JH:red', group: 'seal', by: ['c_deja_vu'], jokers: ['j_certificate'], text: 'This bubble works twice: it scores again, or its ring ability works again' },
  { id: 'blue-seal', name: 'Blue Seal', token: 'JC:blue', group: 'seal', by: ['c_trance'], jokers: ['j_certificate'], text: 'Creates the Planet card of the round’s last hand if this bubble is in the ring of that chain (must have room)' },
  { id: 'purple-seal', name: 'Purple Seal', token: 'JD:purple', group: 'seal', by: ['c_medium'], jokers: ['j_certificate'], text: 'Creates a Tarot card when a Bomb clears this bubble (must have room)' },
  { id: 'debuffed', name: 'Debuffed bubble', token: '8S/d', group: 'state', foes: words('bl_club bl_goad bl_head bl_window bl_plant bl_pillar bl_final_leaf'), jokers: ['j_chicot', 'j_luchador'], text: 'Made by some Boss Blinds. It still counts for the poker hand, but it gives no Chips, and its enhancement, edition and seal do nothing' },
  { id: 'face-down', name: 'Face-down bubble', token: '??', group: 'state', foes: words('bl_mark bl_wheel bl_fish'), jokers: ['j_chicot', 'j_luchador'], text: 'Made by some Boss Blinds. You may still chain it, move it with a Magnet or clear it with a Bomb. It shows what it is when it pops' },
];
const BUBBLE_GROUPS = { suit: ['Suits', 'The 52 cards of the deck, as bubbles.'], enh: ['Enhancements', 'A Tarot card changes a bubble for the rest of the run. A bubble has one enhancement at a time.'], ed: ['Editions', 'A shine on top of any enhancement.'], seal: ['Seals', 'A small dot on the bubble. It does something at the right moment.'], state: ['Made by a Boss Blind', 'Only for that blind.'] };
/** The chain a kind of bubble is shown at work in. */
const BUBBLE_WORK = {
  spades: ['KS JS 9S 6S 3S', 'Flush', 'Five Spades: a Flush.'], hearts: ['KH JH 9H 6H 3H', 'Flush', 'Five Hearts: a Flush.'], clubs: ['KC JC 9C 6C 3C', 'Flush', 'Five Clubs: a Flush.'], diamonds: ['KD JD 9D 6D 3D', 'Flush', 'Five Diamonds: a Flush.'],
  m_bonus: ['7S:bonus 7D', 'Pair', 'The Bonus 7 is worth 37 Chips, the other one 7.'], m_mult: ['7H:mult 7D', 'Pair', 'The Mult 7 gives its 7 Chips and +4 Mult.'], m_wild: ['KH JH 7C:wild 6H 3H', 'Flush', 'The 7 of Clubs counts as a Heart here.'],
  m_glass: ['7D:glass 7S', 'Pair', 'Twice the Mult. Then it has 1 chance in 4 to break and leave the deck.'], m_steel: ['8S 8D', 'Pair', 'The Steel King is not played. It lies beside the chain, and gives X1.5 Mult from there.', { near: 'KS:steel', ring: true }], m_stone: ['9S * 9D', 'Pair', 'The Stone bubble joins two 9s that do not touch, and gives its 50 Chips.'],
  m_gold: ['8S 8D', 'Pair', 'When the round’s last chain ends beside it, it pays $3.', { near: 'KH:gold', ring: true }], m_lucky: ['7C:lucky 7S', 'Pair', 'Two chances each time it scores: Mult, and money.'],
  e_foil: ['QS:foil QD', 'Pair', '60 Chips from the foil Queen, 10 from the other.'], e_holo: ['QH:holo QS', 'Pair', '+10 Mult as it scores.'], e_polychrome: ['QC:polychrome QS', 'Pair', 'X1.5 Mult as it scores.'],
  'gold-seal': ['JS:gold! JD', 'Pair', 'It scores: $3.'], 'red-seal': ['JH:red JS', 'Pair', 'The Jack of Hearts scores twice: 20 Chips.'], 'blue-seal': ['8S 8D', 'Pair', 'The round’s last chain is a Pair: a Mercury card, the Planet of the Pair.', { near: 'JC:blue', ring: true }],
};

// ---------------------------------------------------------------- the Inventory
const TOOLS = [
  { id: 'bomb', name: 'Bomb', pic: 'bomb', text: 'Clears a bubble and the 8 around it. They score nothing and are gone for the blind.', facts: [['A run starts with', E.ITEMS.bomb.start + ' (2 with the Red Deck)'], ['For the next blind', '$' + E.ITEMS.bomb.once], ['To keep', '$' + E.ITEMS.bomb.keep]],
    figs: F.RULE_FIGS.bomb, body: ['A Bomb is what a discard is in Balatro. Whatever counts discards there counts Bombs here.', 'It clears 9 bubbles in the open, 6 against a wall and 4 in a corner. What was above them falls, and the draw pile fills in while it lasts.'], about: /\bBombs?\b/ },
  { id: 'magnet', name: 'Magnet', pic: 'magnet', text: 'Swaps two bubbles that touch, side by side or corner to corner.', facts: [['A run starts with', E.ITEMS.magnet.start], ['For the next blind', '$' + E.ITEMS.magnet.once], ['To keep', '$' + E.ITEMS.magnet.keep]],
    figs: F.RULE_FIGS.magnet, body: ['A Magnet clears nothing and costs no hand. It is for the bubble that is one step away from where the path needs it.', 'It is not a discard: no joker or blind counts it, and The Water does not take it away.'], about: /\bMagnets?\b/ },
  { id: 'extra-hand', name: 'Extra hand', pic: 'hand', text: 'One more hand in the next blind.', facts: [['Price', '$' + E.SHOP.HAND_PRICE], ['Lasts', 'one blind'], ['In each shop', 'one']],
    figs: [{ chain: 'KS KH KD', hand: 'Three of a Kind', say: 'Every hand is one more chain.' }], body: ['A blind gives 4 hands. The shop always has one more for the next blind.', 'For a hand that stays, buy the Grabber and Nacho Tong vouchers.'], cards: ['v_grabber', 'v_nacho_tong', 'b_blue', 'j_burglar'] },
];

// ---------------------------------------------------------------- the rules
const RULES = [
  { id: 'board', name: 'The board', text: '7 by 7 bubbles, dealt from one deck of 52 cards.', body: ['Every bubble is a playing card. A full board holds 49 of the 52, and the other three wait in the draw pile.', 'A bubble that is popped or bombed is gone for the blind. The next blind begins with the whole deck again.', 'A blind is lost when the hands run out before the target is reached, or when there is nothing left on the board to play.'] },
  { id: 'chains', name: 'Chains', text: 'Draw a path of 1 to 5 bubbles that touch.', body: ['Drag across bubbles that touch, side by side or corner to corner. A path uses a bubble once.', 'The order you draw is the order they score, and some jokers care about where a path starts.', 'Some jokers, vouchers and decks allow longer chains. The best five bubbles are then the hand, and the others pop unscored. Nothing makes a chain shorter than 4.'] },
  { id: 'scoring', name: 'Scoring', text: 'A chain is a poker hand: Chips x Mult.', body: ['The hand gives its base Chips and Mult. Then each bubble that is part of the hand adds its Chips: 2 to 10 their number, a Jack, Queen or King 10, an Ace 11.', 'Bubbles that are not part of the hand are spares. They pop, but add nothing.', 'Then the ring works, then the jokers, from left to right.'] },
  { id: 'ring', name: 'The ring', text: 'The bubbles touching your chain are the cards held in hand.', body: ['Balatro’s cards held in hand do something without being played. Here those are the bubbles that touch the chain and are not in it: up to 16 round a chain of five.', 'So where a path runs matters as much as what it holds. Take it past your Steel bubbles, and past your Kings if you own Baron.'], cards: ['m_steel', 'm_gold', 'j_baron', 'j_shoot_the_moon', 'j_raised_fist', 'j_mime', 'j_blackboard'] },
  { id: 'falling', name: 'Falling', text: 'Popped bubbles leave gaps, and the ones above fall in.', body: ['After each chain and each Bomb, bubbles fall straight down. While the draw pile has cards, they drop in from the top, the left column first.', 'The draw pile holds only three cards at the start, so the board soon has gaps. Think about what a pop brings together.'] },
  { id: 'bomb', name: 'Bombs', text: 'Clear a 3 by 3 of the board. Balatro’s discards.', body: ['Pick the Bomb in your Inventory, then a bubble. It and the 8 around it are gone for the blind and score nothing.', 'Use one to bring together what is above, or for a joker that wants bubbles cleared.', 'Bombs come back at the start of every blind.'], cards: ['j_drunkard', 'j_merry_andy', 'j_castle', 'j_yorick', 'v_wasteful', 'v_recyclomancy'] },
  { id: 'magnet', name: 'Magnets', text: 'Swap two bubbles that touch.', body: ['Two a blind, and they come back every blind. A swap clears nothing and costs no hand.'] },
  { id: 'blinds', name: 'Antes and blinds', text: '8 antes of a Small, a Big and a Boss Blind.', body: ['A blind asks for a score, and gives 4 hands to reach it. Each ante asks for more.', 'The Boss Blind has a rule of its own, shown before the ante begins. The boss of ante 8 is one of five showdown blinds, and beating it wins the run.'], table: () => K.table(['Ante', 'Small Blind', 'Big Blind', 'Boss Blind'], ANTE_BASE.map((b, i) => ['Ante ' + (i + 1), num(b), num(b * 1.5), num(b * 2)])) },
  { id: 'skips', name: 'Skipping a blind', text: 'Pass a Small or Big Blind and take its tag.', body: ['Each Small and Big Blind shows a tag. Skip the blind and the tag is yours: a free pack, a free joker, money.', 'You also skip the shop after it, the money for winning it, and its stars. A Boss Blind cannot be skipped.'], cards: ['j_throwback', 'tag_skip'] },
  { id: 'shop', name: 'The shop', text: 'After every blind you win.', body: ['Money comes from winning a blind, from the hands you did not use, and from interest: $1 for every $5 you hold, up to $5.', 'The shop has two cards, two packs and a voucher, and a reroll for the cards from $5. You have room for 5 jokers and 2 other cards.', 'It also has one more hand for the next blind, an item for the next blind only, and an item to keep.'] },
  { id: 'cards', name: 'Using cards', text: 'Tarot and Spectral cards act on bubbles you pick.', body: ['During a blind, pick any bubbles on the board: they do not have to touch. What you change stays changed in your deck.', 'An Arcana or Spectral Pack is opened in the shop, where there is no board. So it deals one row of seven bubbles from your deck to pick from.', 'Some Spectral cards pick for themselves: a random 3 by 3 of the board, or the whole row in a pack.'] },
  { id: 'pages', name: 'Pages', text: 'Pick one of three for the round: a rule, a target, maybe a prize.', body: ['With Pages on (they are, until you turn them off under Mods), some blinds offer three Pages when you take them, and you must pick one.', 'A Page gives one kind of card an effect for the round, good or bad. It moves the score to beat up or down. A hard one carries a prize, and some have a rule for the round.'],
    table: () => K.table(['Page', 'What it does', 'Score to beat', 'Prize', 'Rule of the round'], [
      ['Easy', 'Diamonds have a 1 in 4 chance to become Bonus cards when a Bomb clears them', '+30%', '$1', 'none'], ['Easy', 'High cards give -10 Chips when scored', '-20%', 'none', 'none'], ['Easy', 'Unenhanced cards give $1 when scored', '+20%', 'none', '-1 chain length'],
      ['Fair', 'Even cards permanently gain +1 Mult when scored', '+70%', 'Remove a card of your choice from your deck', 'none'], ['Hard', 'Enhanced cards give +1 Mult when scored', '+75%', '$5', '-1 hand'], ['Brutal', 'Threes have a 1 in 8 chance to be destroyed after scoring', '+90%', 'Everything in the next shop is half off', 'none']].map(([a, ...r]) => [K.chip(a), ...r])) },
  { id: 'stars', name: 'Stars', text: `${E.STARS.BLIND} for each blind beaten, 100 for a whole run.`, body: [`Every blind you beat is worth ${E.STARS.BLIND} stars, and winning the run ${E.STARS.WIN} more: ${E.BLINDS * E.STARS.BLIND + E.STARS.WIN} for all ${E.BLINDS} blinds.`, 'A skipped blind pays nothing. You have to be signed in, and a run with mods on is for practice: it pays no stars.'] },
  { id: 'mods', name: 'Mods', text: 'Nineteen of Micatro’s mods work here too.', body: ['Turn them on from the Mods button on the menu, and turn single cards off if you like.', 'Their jokers, cards, vouchers, tags, blinds and decks join the run. A run with mods pays no stars.'] },
];

// ---------------------------------------------------------------- jokers
const RARITY = { 1: 'Common', 2: 'Uncommon', 3: 'Rare', 4: 'Legendary' };
const KIND = { same: 'Works as in Balatro', mapped: 'Same idea, in bubbles', reworked: 'Rewritten for the board' };
const KIND_TEXT = { same: 'Nothing had to change: it asks for something a chain has too.', mapped: 'Its rule points at something Balatro has and a board does not. A discard is a Bomb here, the cards in hand are the ring, and hand size is chain length.', reworked: 'It has a rule made for the board.' };
const GIVES = [['xmult', 'X Mult', /X\d*\.?\d+ Mult|add double its sell/], ['mult', '+ Mult', /\+\d+ (to \+\d+ )?Mult|to (this )?Mult/], ['chips', 'Chips', /Chips/], ['money', 'Money', /\$|interest|free|sell value/], ['cards', 'Makes cards', /[Cc]reates? |add(s|ed)? .*(deck|Stone|Double Tag)|Duplicate/], ['again', 'Scores again', /Retrigger|Copies/]];
const ABOUT = [['bombs', 'Bombs', /\bBombs?\b/], ['ring', 'The ring', /\bring\b|side by side/], ['path', 'The path and the chain', /chain|path|PATH/], ['suit', 'Suits', /suit|Heart|Diamond|Spade|Club/], ['rank', 'Ranks and faces', /face|Ace|Queen|King|Jack|\brank|each played \d|played 2|single 6|each 9|8 of Clubs/], ['hand', 'Poker hands', /Pair|Three of a Kind|Four of a Kind|Straight|Flush|poker hand/], ['jokers', 'Other jokers', /Jokers? (to|slot|card)|other Jokers|every Joker|Uncommon Jokers|random Joker|Common Jokers|leftmost/], ['cards', 'Tarots, Planets, Spectrals', /Tarot|Planet|Spectral|onsumable/], ['deck', 'Your deck', /full deck|your deck|destroyed|Enhanced|Stone|Steel|Glass|Gold card|Lucky/], ['money', 'Money and the shop', /\$|shop|Pack|sell|sold|interest|Reroll/], ['blinds', 'Blinds', /Blind|Death/]];
const has = (list, x) => list.filter((g) => g[2].test(x.text)).map((g) => g[0]);
const tagsOf = (x) => [...has(GIVES, x).map((t) => 'g' + t), ...has(ABOUT, x).map((t) => 'a' + t)];
const micatro = { jokers: {}, hands: [] };

// ---------------------------------------------------------------- decks, blinds, packs, mods
const blindOf = (key) => { const x = thing(key), last = key.includes('final'); return { ...x, last, kind: key === 'bl_small' ? 'Small Blind' : key === 'bl_big' ? 'Big Blind' : last ? 'Showdown blind' : 'Boss Blind', first: last ? 8 : x.ante || 1 }; };
/** What a run on this deck begins with, asked of the game. */
const STARTS = new Map();
function startOf(deck) {
  if (!STARTS.has(deck)) { E.newGame('designwiki', E.RULES_REV, { deck }); const v = E.view(), own = (id) => v.items.find((i) => i.id === id).own; STARTS.set(deck, { money: '$' + v.dollars, hands: v.hands, bombs: own('bomb'), magnets: own('magnet'), chain: v.chainMax, jokers: v.jokerSlots, cards: v.cardSlots }); }
  return STARTS.get(deck);
}
const packOf = (key) => { const [, kind, size] = key.split('_'), x = thing(key); return { ...x, kind, size, pick: x.pick || { choose: size === 'mega' ? 2 : 1, extra: { normal: 3, jumbo: 5, mega: 5 }[size] - (kind === 'buffoon' || kind === 'spectral' ? 1 : 0) } }; };
const IN_PACK = { arcana: words('c_magician c_lovers c_death c_hermit c_sun'), celestial: words('c_mercury c_jupiter c_saturn c_mars c_pluto'), buffoon: words('j_half j_castle j_photograph j_baron'), spectral: words('c_cryptid c_sigil c_talisman c_wraith') }, IN_STANDARD = ['7H:bonus', 'KS', '4D:glass', 'AC:red', '9S:foil'];
const MODS = () => E.modList().map((m) => ({ ...m, key: m.id, text: m.description }));
const MOD_GROUP = { Joker: 'Jokers', Tarot: 'Tarots', Planet: 'Planets', Spectral: 'Spectrals', Voucher: 'Vouchers', Booster: 'Packs', Tag: 'Tags', Blind: 'Blinds', Enhanced: 'Enhancements', Edition: 'Editions' };
let modLinks = null;   // Micatro's mod search rows: card key -> its page there
async function modLinksOf() {
  if (!modLinks) modLinks = fetch(new URL('../data/micatro_mods_search.json', import.meta.url)).then((r) => r.json()).then((d) => new Map(d.items.map(([key, , , ci]) => [key, `#/micatro-mods/${d.cats[ci]}?item=${encodeURIComponent(key)}`]))).catch(() => new Map());
  return modLinks;
}

// ---------------------------------------------------------------- every list
const LISTS = {};
const MAKE = {
  rules: () => RULES, hands: () => HANDS, jokers: () => Object.keys(JOKERS).map((k) => ({ ...thing(k), kind: JOKERS[k].kind })),
  bubbles: () => BUBBLES.map((b) => (b.key ? { ...b, text: thing(b.key).text } : b)),
  tarots: () => TAROTS.map(thing), planets: () => PLANETS.map(thing), spectrals: () => SPECTRALS.map(thing), vouchers: () => PAIRS.flat().map(thing), inventory: () => TOOLS,
  packs: () => PACKS.map(packOf), tags: () => TAGS.map((k) => thing(k)), blinds: () => BLINDS.map(blindOf), decks: () => E.DECKS.map(thing), mods: MODS,
};
const all = (section) => LISTS[section] || (LISTS[section] = MAKE[section]());
/** Where a thing's page is. */
const PREFIX = { j: 'jokers', v: 'vouchers', p: 'packs', tag: 'tags', bl: 'blinds', b: 'decks', m: 'bubbles', e: 'bubbles' };
const sectionOf = (key) => { const p = key.split('_')[0]; return p === 'c' ? (TAROTS.includes(key) ? 'tarots' : PLANETS.includes(key) ? 'planets' : 'spectrals') : PREFIX[p]; };
const bubble = (id) => BUBBLES.find((b) => b.id === id);
/** The picture of a thing with a key. */
function picOf(key, cls) {
  const p = key.split('_')[0], name = thing(key).name;
  return p === 'b' ? A.deckBack(key, name, cls) : p === 'tag' ? A.tagPic(key, name, cls) : p === 'bl' ? A.blindPic(key, name, cls) : p === 'm' || p === 'e' ? A.single(bubble(key).token, { label: name }) : A.card(key, name, cls);
}
const toolPic = (x) => (x.pic === 'hand' ? A.board(['KS/1 KH/2'], { cls: 'row', label: 'A chain of two Kings' }) : A.tool(x.pic, x.name));
/** Pictured things in a row, each a way to its page. */
const linked = (keys) => h('div', { class: 'gw-bb-cards' }, keys.map((k) => h('a', { class: 'gw-bb-pic', href: K.at(sectionOf(k), k) }, picOf(k), h('span', null, (p => (p === 'm' || p === 'e' ? bubble(k).name : thing(k).name))(k.split('_')[0])))));
const modRow = (ids) => h('div', { class: 'gw-bb-cards' }, ids.map((id) => h('a', { class: 'gw-bb-pic', href: K.at('mods', id) }, A.modCard(SHEETS, MOD_FACES[id][0]), h('span', null, all('mods').find((m) => m.id === id).name))));
/** A figure: a board or cards, and the words under it. */
function figure(f, big) {
  const pic = f.cards || f.blinds ? linked(f.cards || f.blinds) : f.mods ? modRow(f.mods) : f.tools ? h('div', { class: 'gw-bb-cards tools' }, f.tools.map((t) => h('a', { href: K.at('inventory', t), 'aria-label': E.ITEMS[t].name }, A.tool(t, E.ITEMS[t].name)))) : A.bubbles(f, { big });
  return h('figure', { class: 'gw-bb-fig' + (f.cards || f.blinds || f.mods || f.tools ? ' wide' : '') }, pic, h('figcaption', null, f.hand ? [h('a', { class: 'gw-bb-hand', href: K.at('hands', hand(f.hand).id) }, f.hand), ' '] : null, f.bad ? h('b', { class: 'gw-bb-no' }, '✗ ') : null, f.say));
}
const figures = (title, list, sub) => (list && list.length ? K.sect(title, sub || null, h('div', { class: 'gw-bb-figs' }, list.map((f) => figure(f)))) : null);

// ---------------------------------------------------------------- tiles
const tileOf = (section, x, art, meta, cls) => K.tile({ href: K.at(section, x.id), id: x.id, cls, art, name: x.name, meta, text: x.text });
const TILE = {
  rules: (x) => tileOf('rules', x, picRule(x), null, 'scn'),
  hands: (x) => tileOf('hands', x, A.board([x.chain], { cls: 'row', label: x.name }), `${x.base.chips} x ${x.base.mult}`, 'scn'),
  jokers: (x) => tileOf('jokers', x, picOf(x.key), `${RARITY[x.rarity]} · $${x.cost}`),
  bubbles: (x) => tileOf('bubbles', x, A.single(x.token, { label: x.name })),
  tarots: (x) => tileOf('tarots', x, picOf(x.key)), planets: (x) => tileOf('planets', x, picOf(x.key), handOf(x.key).name), spectrals: (x) => tileOf('spectrals', x, picOf(x.key)), vouchers: (x) => tileOf('vouchers', x, picOf(x.key), '$' + x.cost),
  inventory: (x) => tileOf('inventory', x, toolPic(x), x.pic === 'hand' ? '$' + E.SHOP.HAND_PRICE : `$${E.ITEMS[x.id].once} for a blind · $${E.ITEMS[x.id].keep} to keep`),
  packs: (x) => tileOf('packs', x, picOf(x.key), '$' + x.cost), tags: (x) => tileOf('tags', x, picOf(x.key)),
  blinds: (x) => tileOf('blinds', x, picOf(x.key), x.last ? 'Ante 8' : x.kind === 'Boss Blind' ? `From ante ${x.first}` : `X${x.mult} the ante’s score`), decks: (x) => tileOf('decks', x, picOf(x.key)),
  mods: (x) => tileOf('mods', x, h('span', { class: 'gw-bb-fan' }, MOD_FACES[x.id].map((c) => A.modCard(SHEETS, c))), x.by, 'scn'),
};
const picRule = (x) => { const f = F.RULE_FIGS[x.id][0]; if (x.id === 'mods') return h('span', { class: 'gw-bb-fan' }, f.mods.slice(0, 3).map((id) => A.modCard(SHEETS, MOD_FACES[id][0]))); if (f.cards || f.blinds) return h('span', { class: 'gw-bb-fan' }, (f.cards || f.blinds).slice(0, 3).map((k) => picOf(k))); return f.fill ? A.board(A.rowsOf(f).slice(0, 4)) : A.bubbles(f, { }); };

// ---------------------------------------------------------------- the lists' pages
const opts = (list) => list.map(([id, name]) => [id, name]);
const byName = { id: 'name', label: 'By name', cmp: (a, b) => a.name.localeCompare(b.name) };
const byCost = { id: 'cost', label: 'By price', cmp: (a, b) => a.cost - b.cost || a.name.localeCompare(b.name) };
const usual = { id: 'usual', label: 'In order' };
const gal = (path, sub, o = {}) => K.gallery({ path, title: SECTION[path], sub, items: all(path), name: (x) => x.name, text: (x) => x.text, tile: TILE[path], grid: 'cards', sorts: [usual, byName], ...o });
const plainList = (path, sub, grid) => K.put(path, [K.heading(SECTION[path], sub), K.grid(grid, all(path).map(TILE[path]))], { title: SECTION[path] });
const ALL = {
  rules: () => plainList('rules', 'How a run of Bubblebop goes, one page at a time.', 'scenes'),
  hands: () => plainList('hands', 'What a chain can be, best first. Chips x Mult at level 1.', 'scenes'),
  jokers: () => gal('jokers', `All ${all('jokers').length} of Balatro’s jokers. ${all('jokers').filter((j) => j.kind !== 'same').length} of them work another way on a board.`, {
    text: (x) => `${x.text} ${RARITY[x.rarity]} ${KIND[x.kind]}`, sorts: [usual, byName, byCost],
    filters: [{ id: 'rarity', label: 'Any rarity', options: Object.entries(RARITY), test: (x, v) => String(x.rarity) === v }, { id: 'kind', label: 'Changed or not', options: Object.entries(KIND), test: (x, v) => x.kind === v }, { id: 'gives', label: 'Gives anything', options: opts(GIVES), test: (x, v) => has(GIVES, x).includes(v) }, { id: 'about', label: 'About anything', options: opts(ABOUT), test: (x, v) => has(ABOUT, x).includes(v) }],
  }),
  bubbles: () => K.put('bubbles', [K.heading('Bubbles', 'Every kind of bubble there is, and what makes it.'), ...Object.entries(BUBBLE_GROUPS).map(([g, [title, sub]]) => K.sect(title, sub, K.grid('cards', all('bubbles').filter((b) => b.group === g).map(TILE.bubbles))))], { title: 'Bubbles' }),
  tarots: () => gal('tarots', 'Tarot cards change bubbles, make cards or give money. Buy them one at a time or in Arcana Packs.'),
  planets: () => gal('planets', 'A Planet card raises the level of one poker hand for the rest of the run.', { text: (x) => x.text + ' ' + handOf(x.key).name }),
  spectrals: () => gal('spectrals', 'Spectral cards do more, and often take something for it. They come in Spectral Packs.'),
  vouchers: () => K.put('vouchers', [K.heading('Vouchers', 'One is in the shop each ante, for $10. It lasts the whole run. They come in pairs: the second is sold once you own the first.'), K.grid('cards', all('vouchers').map(TILE.vouchers))], { title: 'Vouchers' }),
  inventory: () => plainList('inventory', 'What you hold besides chains: tools that act on the board. They come back at the start of every blind.', 'cards'),
  packs: () => K.put('packs', [K.heading('Packs', 'Two are in every shop. Open one, look at what is in it, and choose.'), ...Object.entries(PACK_KINDS).map(([k, what]) => K.sect(K.cap1(k) + ' Packs', `Choose among ${what}.`, K.grid('cards', all('packs').filter((p) => p.kind === k).map(TILE.packs))))], { title: 'Packs' }),
  tags: () => gal('tags', 'What you get for skipping a Small or Big Blind.'),
  blinds: () => K.put('blinds', [K.heading('Blinds', 'What stands between you and the next shop.'),
    K.sect('Small and Big', 'The first two of every ante. Either may be skipped for a tag.', K.grid('cards', all('blinds').slice(0, 2).map(TILE.blinds))),
    K.sect('Boss Blinds', 'The third of every ante, with a rule of its own. Balatro’s House and Serpent are not here: a full board gives them nothing to do.', K.grid('cards', all('blinds').filter((b) => b.kind === 'Boss Blind').map(TILE.blinds))),
    K.sect('Showdown blinds', 'One of these is the boss of ante 8.', K.grid('cards', all('blinds').filter((b) => b.last).map(TILE.blinds)))], { title: 'Blinds' }),
  decks: () => plainList('decks', 'A run is played on one. Pick it on the menu; the Red Deck is the usual one.', 'cards'),
  mods: () => plainList('mods', 'Micatro’s mods, playable here. Turn them on under Mods on the menu. A modded run is for practice: it pays no stars.', 'scenes'),
};

function overview() {
  const cover = (section, art, text) => ({ href: K.at(section), name: SECTION[section], n: all(section).length, text, art });
  const three = (keys) => keys.map((k) => picOf(k));
  K.put('', [
    K.hero({ title: 'Bubblebop', art: OG, links: [[K.at('rules'), 'How it works'], ['#/micatro', 'Micatro’s wiki']], lead: 'Balatro played on a board of bubbles. The 7 by 7 board is dealt from a deck of 52 cards. Draw a path through bubbles that touch, and pop it as a poker hand. Every joker, card, voucher and blind of Balatro is here, changed where a board needs it.' }),
    K.index([
      cover('rules', [A.board(['5S/1 QD 7D/3 KC 9S/5', '2H 6H/2 JC 8C/4 3D'])], 'The board, chains, the ring, Bombs, the shop and the rest'),
      cover('hands', [A.board(['TS/1 TC/2 TD/3 4H/4 4C/5'])], 'What each hand scores, and what raises it'),
      cover('jokers', three(['j_joker', 'j_baron', 'j_triboulet']), 'What each does on a board, shown in bubbles'),
      cover('bubbles', [A.board(['7D:glass KS:steel * JD:purple QC:polychrome'])], 'Suits, enhancements, editions and seals'),
      cover('tarots', three(['c_magician', 'c_death', 'c_sun']), 'Before and after, for every card that changes bubbles'),
      cover('planets', three(['c_mercury', 'c_jupiter', 'c_eris']), 'One for each poker hand'),
      cover('spectrals', three(['c_sigil', 'c_cryptid', 'c_soul']), 'Strong, and not always kind'),
      cover('vouchers', three(['v_grabber', 'v_paint_brush', 'v_antimatter']), 'Sixteen pairs that last the whole run'),
      cover('inventory', [A.tool('bomb', 'Bomb'), A.tool('magnet', 'Magnet')], 'Bombs, Magnets and an extra hand'),
      cover('packs', three(['p_arcana_normal_1', 'p_buffoon_jumbo_1', 'p_spectral_mega_1']), 'Five kinds in three sizes'),
      cover('tags', three(['tag_rare', 'tag_double', 'tag_negative']), 'The rewards for skipping'),
      cover('blinds', three(['bl_hook', 'bl_needle', 'bl_final_vessel']), 'Every boss, and the score it asks for'),
      cover('decks', three(['b_red', 'b_plasma', 'b_checkered']), 'What a run on each begins with'),
      cover('mods', ['pokermon', 'bunco', 'olympus'].map((id) => A.modCard(SHEETS, MOD_FACES[id][0])), 'Every card each one adds'),
    ]),
    h('h2', { class: 'gw-ghead' }, 'From Balatro to a board'), h('p', { class: 'muted gw-sub' }, 'The five things that were changed, and that a new card has to be made with.'),
    K.table(['In Balatro', 'In Bubblebop', 'So'], [
      ['A hand of 8 cards', K.link(K.at('rules', 'board'), 'A board of 49 bubbles'), 'You see almost the whole deck. What is hard is reaching it.'],
      ['Any 5 cards', K.link(K.at('rules', 'chains'), 'A path of bubbles that touch'), 'Hand size became chain length.'],
      ['A discard', K.link(K.at('rules', 'bomb'), 'A Bomb'), 'It clears a 3 by 3, and does not choose which bubbles.'],
      ['Cards held in hand', K.link(K.at('rules', 'ring'), 'The ring'), 'The bubbles that touch the chain.'],
      ['Cards drawn after a hand', K.link(K.at('rules', 'falling'), 'Bubbles that fall'), 'Every pop moves what is above it.'],
    ].map(([a, b, c]) => [a, b, c])),
    h('h2', { class: 'gw-ghead' }, 'Jokers rewritten for the board'), h('p', { class: 'muted gw-sub' }, 'The ones with a rule Balatro does not have.'),
    K.grid('cards', all('jokers').filter((j) => j.kind === 'reworked').map(TILE.jokers)),
  ]);
}

// ---------------------------------------------------------------- one thing's page
const micatroLink = (cat, key) => h('p', null, K.link(`#/micatro/${cat}?item=${encodeURIComponent(key)}`, 'The same card in Micatro ▶'));
const cards = (title, sub, keys) => (keys && keys.length ? K.sect(title, sub, linked(keys)) : null);
const paras = (list) => list.map((p) => h('p', null, p));
const jokersWith = (re, n = 12) => all('jokers').filter((j) => re.test(j.text)).map((j) => j.key).slice(0, n);
/** Who gives a thing: the tags, decks and jokers whose picture row holds it. */
const givenBy = (key) => Object.entries({ ...F.GIVES }).filter(([, l]) => l.includes(key)).map(([k]) => k);
const maths = (H, n = 1) => { const l = levelOf(H, n), s = scoring(H); return h('p', { class: 'gw-bb-sum' }, h('span', { class: 'chips' }, `${l.chips} + ${s.join(' + ')}`), ' x ', h('span', { class: 'mult' }, String(l.mult)), ' = ', h('b', null, num(scoreAt(H, n)))); };
const levels = (H) => K.table(['Level', 'Chips', 'Mult', 'This chain scores'], [1, 2, 3, 5, 10].map((n) => { const l = levelOf(H, n); return ['Level ' + n, num(l.chips), num(l.mult), num(scoreAt(H, n))]; }));

const ONE = {
  rules: (x) => { const [f, ...rest] = F.RULE_FIGS[x.id]; return { lead: x.text, art: f.cards || f.blinds || f.mods ? h('div', { class: 'gw-bb-lone' }, figure(f)) : A.bubbles(f, { big: true }), body: [h('section', { class: 'gw-sect' }, f.cards || f.blinds || f.mods ? null : h('p', { class: 'muted' }, 'In the picture: ', f.say), paras(x.body)), x.table && K.sect(x.id === 'blinds' ? 'The score to beat' : 'A few Pages', x.id === 'blinds' ? 'Some Boss Blinds ask for more or less than this.' : null, x.table()), figures('In pictures', rest), cards('Cards that care', null, x.cards)] }; },
  hands: (x) => {
    const p = planetOf(x), near = [x.name, ...HANDS.filter((o) => o.has.includes(x.name)).map((o) => o.name)];
    const likes = all('jokers').filter((j) => { const m = /contains an? (Pair|Three of a Kind|Four of a Kind|Two Pair|Straight|Flush)$/.exec(j.text.replace(/ \(.*$/, '')); return (m && (m[1] === x.name || x.has.includes(m[1]))) || (x.name === 'Straight Flush' && j.key === 'j_seance') || (['Straight', 'Straight Flush'].includes(x.name) && ['j_runner', 'j_superposition', 'j_shortcut', 'j_four_fingers'].includes(j.key)) || (['Flush', 'Straight Flush', 'Flush House', 'Flush Five'].includes(x.name) && ['j_smeared', 'j_four_fingers'].includes(j.key)) || (x.has.concat(x.name).includes('Two Pair') && j.key === 'j_trousers') || (x.name === 'High Card' && ['j_dna', 'j_sixth_sense', 'j_half', 'j_splash'].includes(j.key)); });
    return { lead: x.text + '.', art: A.board(A.chain(x.chain), { big: true, label: x.name }), facts: [['Level 1', `${x.base.chips} Chips x ${x.base.mult} Mult`], ['Each level', `+${x.base.lChips} Chips, +${x.base.lMult} Mult`], ['Raised by', K.link(K.at('planets', p), thing(p).name)], ['Also counts as', x.has.length ? h('span', null, x.has.map((n, i) => [i ? ', ' : '', K.link(K.at('hands', hand(n).id), n)])) : null]],
      body: [K.sect('What this chain scores', 'The hand’s Chips and each bubble’s, times the hand’s Mult, before any joker.', maths(x)), K.sect('Level by level', null, levels(x)), cards('Its Planet card', null, [p]), cards('Jokers that like it', near.length > 1 ? `A joker that wants a ${x.name} also takes: ${near.slice(1).join(', ')}.` : null, likes.map((j) => j.key)), ['Flush Five', 'Flush House', 'Five of a Kind'].includes(x.name) ? cards('How to get one', 'A deck of 52 has no two cards alike. These change that.', x.name === 'Five of a Kind' ? ['c_death', 'c_cryptid', 'c_strength', 'c_ouija', 'j_dna'] : ['c_death', 'c_cryptid', 'c_sigil', 'c_ouija', 'j_dna']) : null] };
  },
  jokers: (x) => {
    const mine = tagsOf(x), near = all('jokers').filter((j) => j.key !== x.key).map((j) => [tagsOf(j).filter((t) => mine.includes(t)).length - Math.abs(tagsOf(j).length - mine.length) / 4, j.key]).sort((a, b) => b[0] - a[0]).slice(0, 6).filter((r) => r[0] > 0).map((r) => r[1]), b = micatro.jokers[x.key];
    return { chips: [K.chip(RARITY[x.rarity]), K.chip(KIND[x.kind])], lead: x.text + '.', art: picOf(x.key), facts: [['Rarity', RARITY[x.rarity]], ['Price', '$' + x.cost], ['Sells for', '$' + Math.max(1, Math.floor(x.cost / 2))], ['Gives', GIVES.filter((g) => has(GIVES, x).includes(g[0])).map((g) => g[1]).join(', ')], ['About', ABOUT.filter((g) => has(ABOUT, x).includes(g[0])).map((g) => g[1]).join(', ')]],
      body: [figures('On the board', F.JOKER_FIGS[x.key]), x.kind === 'same' ? null : K.sect('Changed for the board', KIND_TEXT[x.kind], K.table(['Where', 'What it says'], [['Bubblebop', x.text], b ? ['Balatro', b] : null].filter(Boolean))), cards('It makes', null, F.GIVES[x.key]), cards('Jokers like it', null, near), K.sect('In Micatro', null, micatroLink('jokers', x.key))] };
  },
  bubbles: (x) => {
    const w = BUBBLE_WORK[x.id], id = x.key ? 'enhancements' : null;
    return { lead: x.text + (x.text.endsWith('.') ? '' : '.'), art: A.single(x.token, { big: true, label: x.name }), chips: [K.chip(BUBBLE_GROUPS[x.group][0])],
      body: [w && figures('At work', [{ chain: w[0], hand: w[1], say: w[2], ...(w[3] || {}) }]), x.id === 'purple-seal' && figures('At work', [{ blast: '4S QD 8C JD:purple 9S 2H 5D KC 3H', say: 'The Bomb clears the Jack: a Tarot card.' }]), x.group === 'suit' && K.sect('All thirteen', null, A.board([words('A K Q J T 9 8').map((r) => r + x.token[1]), [...words('7 6 5 4 3 2').map((r) => r + x.token[1]), '..']], { big: true, label: 'The thirteen ' + x.name })),
        x.id === 'debuffed' || x.id === 'face-down' ? figures('On a board', [F.BLIND_FIGS[x.id === 'debuffed' ? 'bl_goad' : 'bl_mark'][0]]) : null, cards(x.group === 'suit' ? 'The card that makes them' : 'Made by', null, x.by), cards(x.group === 'state' ? 'The blinds that do it' : 'The boss against them', null, x.foes), cards(x.group === 'state' ? 'What stops it' : 'Jokers that care', null, x.jokers), cards('More of them', null, x.also), id && K.sect('In Micatro', null, micatroLink(x.key[0] === 'e' ? 'enhancements' : id, x.key))] };
  },
  tarots: (x) => cardPage(x, 'An Arcana Pack holds Tarot cards'), spectrals: (x) => cardPage(x, 'A Spectral Pack holds Spectral cards'),
  planets: (x) => { const H = handOf(x.key), a = levelOf(H, 1), b = levelOf(H, 2); return { lead: x.text + '.', art: picOf(x.key), facts: [['Raises', K.link(K.at('hands', H.id), H.name)], ['Price', '$' + x.cost], ['Level 1', `${a.chips} Chips x ${a.mult} Mult`], ['Level 2', `${b.chips} Chips x ${b.mult} Mult`]],
    body: [figures('The hand it raises', [{ chain: H.chain, hand: H.name, say: H.text + '.' }]), K.sect('One card makes this', null, h('p', { class: 'muted' }, 'Before'), maths(H, 1), h('p', { class: 'muted' }, 'After'), maths(H, 2)), K.sect('Level by level', null, levels(H)), cards('Goes with', null, ['v_telescope', 'v_observatory', 'j_constellation', 'j_satellite', 'c_high_priestess', 'p_celestial_normal_1']), K.sect('In Micatro', null, micatroLink('consumables', x.key))] }; },
  vouchers: (x) => { const p = PAIRS.find((q) => q.includes(x.key)), second = p[1] === x.key, V = VOUCHER_SHOW[x.key] || {}; return { lead: x.text + '.', chips: [K.chip(second ? 'Second of a pair' : 'First of a pair')], art: picOf(x.key), facts: [['Price', '$' + x.cost], ['Lasts', 'the whole run'], second ? ['Needs', K.link(K.at('vouchers', p[0]), thing(p[0]).name)] : ['Opens', K.link(K.at('vouchers', p[1]), thing(p[1]).name)]],
    body: [figures('On the board', V.figs), cards('Works on', null, V.cards), cards('The pair', 'The second is sold only once you own the first.', p), cards('A deck that starts with it', null, givenBy(x.key)), K.sect('In Micatro', null, micatroLink('vouchers', x.key))] }; },
  inventory: (x) => ({ lead: x.text, art: toolPic(x), facts: x.facts, body: [K.sect('How it works', null, paras(x.body)), figures('On the board', x.figs), x.about && jokersWith(x.about, 40).length ? cards('Jokers that care', null, jokersWith(x.about, 40)) : null, cards('Cards for it', null, x.cards || (x.id === 'bomb' ? ['v_wasteful', 'v_recyclomancy', 'v_petroglyph', 'b_red', 'b_green', 'tag_garbage', 'bl_water'] : null))] }),
  packs: (x) => {
    const n = x.pick.extra, row = x.kind === 'standard' ? h('div', { class: 'gw-bb-figs' }, figure({ rows: [IN_STANDARD.slice(0, n).join(' ')], say: 'The one you choose joins your deck. Some come with an enhancement, an edition or a seal.' })) : linked(IN_PACK[x.kind].slice(0, n));
    const said = { arcana: 'The card is used at once, on a row of seven bubbles dealt from your deck.', celestial: 'The Planet card is used at once.', standard: 'The bubble joins your deck.', buffoon: 'The joker joins the others, if you have room.', spectral: 'The card is used at once, on a row of seven bubbles dealt from your deck.' }[x.kind];
    return { lead: `Look at ${n} ${PACK_KINDS[x.kind]} and choose ${x.pick.choose}.`, art: picOf(x.key), facts: [['Price', '$' + x.cost], ['Shows', n], ['Choose', x.pick.choose]], body: [K.sect('What could be in it', 'An example. Every pack is dealt anew.', row), h('p', null, said), x.kind === 'arcana' || x.kind === 'spectral' ? figures('The row it deals', [F.RULE_FIGS.cards[0]]) : null, cards('The other sizes', null, PACKS.filter((k) => k !== x.key && k.includes('_' + x.kind + '_'))), cards('Goes with', null, [...givenBy(x.key), ...{ arcana: ['v_omen_globe', 'j_hallucination', 'j_red_card'], celestial: ['v_telescope', 'j_astronomer', 'j_red_card'], standard: ['j_hologram', 'j_hallucination', 'j_red_card'], buffoon: ['j_hallucination', 'j_red_card'], spectral: ['j_hallucination', 'j_red_card'] }[x.kind]])] };
  },
  tags: (x) => ({ lead: x.text + '.', art: picOf(x.key), facts: [['How', 'Skip the blind that shows it'], ['From', `ante ${TAG_LATE.includes(x.key) ? 2 : 1}`]], body: [figures('On the board', { tag_juggle: [{ chain: 'KS KH KD 7C 7S 4H/s 9D/s 2C/s', hand: 'Full House', say: 'A chain of 8 next round. The best five score.' }], tag_orbital: [{ chain: 'KS KH', hand: 'Pair', say: 'If it names the Pair, a Pair is worth 55 Chips x 5 Mult from now on.' }] }[x.key]), cards('It gives', 'For example.', F.GIVES[x.key] || TAG_SHOW[x.key]), cards('Goes with', null, [...givenBy(x.key), 'j_throwback', ...(x.key === 'tag_double' ? ['j_diet_cola'] : [])]), K.sect('In Micatro', null, micatroLink('tags', x.key))] }),
  blinds: (x) => { const antes = ANTE_BASE.map((b, i) => [i + 1, b * x.mult]).filter(([a]) => (x.last ? a === 8 : a >= x.first)), boss = x.kind === 'Boss Blind' || x.last;
    return { lead: x.text + '.', chips: [K.chip(x.kind)], art: picOf(x.key), facts: [['Score to beat', `X${x.mult} the ante’s base`], ['Pays', '$' + x.dollars], ['Seen', x.last ? 'as the boss of ante 8' : boss ? `from ante ${x.first}` : 'every ante'], ['Stars', E.STARS.BLIND + (x.last ? `, and ${E.STARS.WIN} for winning the run` : '')]],
      body: [figures('What it does', F.BLIND_FIGS[x.key]), x.key === 'bl_final_bell' ? K.sect('Not on the board yet', null, h('p', null, 'In Balatro it holds one card of your hand as always picked. In Bubblebop that does nothing for now, so it plays as a blind with no rule. A rule of its own for the board is still to be designed.')) : null, K.sect('The score to beat', null, K.table(antes.map(([a]) => 'Ante ' + a), [antes.map(([, n]) => num(n))])), boss ? cards('Ways round it', null, ['j_chicot', 'j_luchador', 'v_directors_cut', 'v_retcon', 'tag_boss', 'j_matador']) : cards('If you skip it', 'A few of the tags it may show.', ['tag_rare', 'tag_charm', 'tag_economy', 'tag_d_six']), K.sect('In Micatro', null, micatroLink('blinds', x.key))] }; },
  decks: (x) => { const s = startOf(x.key), base = { money: '$4', hands: 4, bombs: 1, magnets: 2, chain: 5, jokers: 5, cards: 2 }, row = (name, k) => [name, s[k] !== base[k] ? h('b', { class: 'gw-bb-diff' }, String(s[k])) : String(s[k]), String(base[k])];
    return { lead: x.text + '.', art: picOf(x.key), chips: x.key === E.DEFAULT_DECK ? [K.chip('The usual deck')] : null, body: [figures('In bubbles', F.DECK_FIGS[x.key]), cards('It starts with', x.key === 'b_anaglyph' ? 'One for each Boss Blind you beat.' : null, F.GIVES[x.key]), K.sect('What a run begins with', null, K.table(['', x.name, 'No deck'], [row('Money', 'money'), row('Hands', 'hands'), row('Bombs', 'bombs'), row('Magnets', 'magnets'), row('Longest chain', 'chain'), row('Joker slots', 'jokers'), row('Card slots', 'cards')])), cards('Cards for it', null, DECK_WITH[x.key]), K.sect('In Micatro', null, micatroLink('decks', x.key))] }; },
  mods: (x) => {
    const list = E.modCatalog(x.id), groups = new Map(), decks = E.decksFor([x.id]).filter((d) => d.mod), links = x.links || new Map();
    for (const c of list) { if (!groups.has(c.set)) groups.set(c.set, []); groups.get(c.set).push(c); }
    const faces = h('div', { class: 'gw-bb-faces' }, MOD_FACES[x.id].map((c) => A.modCard(SHEETS, c)));
    const draw = (c) => { const p = c.key.split('_')[0]; return K.tile({ href: links.get(c.key) || null, art: (p === 'b' ? A.deckBack(c.key, c.name) : A.card(c.key, c.name)) || K.noImg(c.name), name: c.name, text: c.text }); };
    return { lead: x.description, chips: x.requires.map((id) => K.chip('Needs ' + all('mods').find((m) => m.id === id).name)), art: faces, facts: [['By', x.by], ['Download', (x.size || '').replace(/^~/, 'about ')], ['Cards it adds', list.length || null], ['Decks it adds', decks.length || null]],
      body: [h('p', null, K.link('#/micatro-mods/mod/' + x.id, 'All about this mod in Micatro’s wiki ▶')), ...[...groups].map(([set, L]) => K.sect(MOD_GROUP[set] || (set.endsWith('y') ? set.slice(0, -1) + 'ies' : set + 's'), null, K.capped(L, draw, 'cards', 24))), decks.length ? K.sect('Decks', null, K.grid('cards', decks.map(draw))) : null] };
  },
};
const TAG_LATE = words('buffoon ethereal garbage handy meteor negative orbital standard top_up').map((t) => 'tag_' + t);
const TAG_SHOW = { tag_uncommon: ['j_fibonacci'], tag_rare: ['j_baron'], tag_foil: ['e_foil'], tag_holo: ['e_holo'], tag_polychrome: ['e_polychrome'], tag_voucher: ['v_grabber'], tag_boss: ['bl_hook', 'bl_wall'], tag_top_up: ['j_photograph', 'j_half'], tag_coupon: ['j_castle', 'c_magician', 'p_arcana_normal_1', 'p_celestial_normal_1'], tag_orbital: ['c_mercury'] };
const DECK_WITH = { b_red: ['j_banner', 'j_drunkard', 'j_castle', 'j_yorick'], b_blue: ['j_green_joker', 'j_loyalty_card', 'j_supernova'], b_yellow: ['j_bull', 'j_bootstraps', 'j_to_the_moon'], b_green: ['j_delayed_grat', 'j_burglar'], b_black: ['j_stencil', 'j_abstract', 'j_baseball'], b_magic: ['j_fortune_teller', 'j_cartomancer'], b_nebula: ['j_constellation', 'j_satellite', 'v_observatory'], b_ghost: ['j_sixth_sense', 'j_seance'], b_abandoned: ['j_ride_the_bus', 'j_erosion', 'j_fibonacci'], b_checkered: ['j_tribe', 'j_droll', 'j_blackboard', 'j_smeared'], b_zodiac: ['j_fortune_teller', 'j_constellation'], b_painted: ['j_splash', 'j_juggler', 'j_troubadour'], b_anaglyph: ['j_throwback', 'j_diet_cola'], b_plasma: ['j_blue_joker', 'j_stuntman', 'j_bull'], b_erratic: ['c_death', 'j_family', 'c_planet_x'] };
const VOUCHER_SHOW = {
  v_overstock_norm: { cards: ['j_joker', 'c_magician', 'c_mercury'] }, v_overstock_plus: { cards: ['j_joker', 'c_magician', 'c_mercury', 'j_half'] }, v_clearance_sale: { cards: ['j_photograph', 'c_magician', 'p_arcana_normal_1'] }, v_liquidation: { cards: ['j_photograph', 'c_magician', 'p_arcana_normal_1'] },
  v_hone: { cards: ['e_foil', 'e_holo', 'e_polychrome'] }, v_glow_up: { cards: ['e_foil', 'e_holo', 'e_polychrome'] }, v_reroll_surplus: { cards: ['j_flash', 'j_chaos', 'tag_d_six'] }, v_reroll_glut: { cards: ['j_flash', 'j_chaos', 'tag_d_six'] },
  v_crystal_ball: { cards: ['c_fool', 'c_emperor', 'c_high_priestess', 'j_perkeo'] }, v_omen_globe: { cards: ['p_arcana_normal_1', 'c_cryptid', 'c_talisman'] }, v_telescope: { cards: ['p_celestial_normal_1', 'c_mercury'] }, v_observatory: { cards: ['c_mercury', 'c_jupiter', 'j_perkeo'] },
  v_grabber: { cards: ['j_green_joker', 'j_acrobat', 'j_dusk'] }, v_nacho_tong: { cards: ['j_green_joker', 'j_acrobat', 'j_dusk'] }, v_wasteful: { figs: [F.RULE_FIGS.bomb[0]], cards: ['j_banner', 'j_castle', 'j_yorick'] }, v_recyclomancy: { figs: [F.RULE_FIGS.bomb[0]], cards: ['j_banner', 'j_castle', 'j_yorick'] },
  v_tarot_merchant: { cards: ['c_magician', 'c_death', 'c_hermit'] }, v_tarot_tycoon: { cards: ['c_magician', 'c_death', 'c_hermit'] }, v_planet_merchant: { cards: ['c_mercury', 'c_jupiter', 'c_mars'] }, v_planet_tycoon: { cards: ['c_mercury', 'c_jupiter', 'c_mars'] },
  v_seed_money: { cards: ['j_to_the_moon', 'j_bull', 'j_bootstraps'] }, v_money_tree: { cards: ['j_to_the_moon', 'j_bull', 'j_bootstraps'] }, v_antimatter: { cards: ['j_stencil', 'j_abstract', 'b_black'] },
  v_magic_trick: { figs: [{ rows: ['7S KD 4H'], say: 'Playing cards for sale. What you buy joins your deck.' }] }, v_illusion: { figs: [{ rows: ['7S:lucky KD:foil 4H:blue'], say: 'Now some come enhanced, with an edition or a seal.' }] }, v_hieroglyph: { cards: ['bl_small', 'bl_big', 'bl_hook'] }, v_petroglyph: { cards: ['bl_small', 'bl_big', 'bl_hook'] },
  v_directors_cut: { cards: ['bl_eye', 'bl_plant', 'bl_wall'] }, v_retcon: { cards: ['bl_eye', 'bl_plant', 'bl_wall'] },
  v_paint_brush: { figs: [{ chain: 'KH JH 9H 6H 3H 4C/s', hand: 'Flush', say: 'A chain of 6. The best five score.' }] }, v_palette: { figs: [{ chain: 'KH JH 9H 6H 3H 4C/s 8S/s', hand: 'Flush', say: 'With both, a chain of 7. The best five score.' }] },
};
const CARD_WITH = { c_fool: ['v_crystal_ball', 'j_fortune_teller', 'b_magic'], c_hermit: ['j_bull', 'j_bootstraps'], c_temperance: ['j_egg', 'j_gift', 'j_swashbuckler'], c_wheel_of_fortune: ['e_foil', 'e_holo', 'e_polychrome', 'j_oops'], c_ectoplasm: ['j_stencil', 'j_abstract'], c_hex: ['b_ghost', 'e_polychrome'], c_ankh: ['j_blueprint', 'j_perkeo'] };
/** The bubbles, jokers and packs a Tarot or Spectral card has to do with. */
function cardPage(x, sold) {
  const makes = BUBBLES.filter((b) => b.key && (b.by || []).includes(x.key)).map((b) => b.key), suit = BUBBLES.find((b) => b.group === 'suit' && b.by.includes(x.key)), seal = BUBBLES.find((b) => b.group === 'seal' && b.by.includes(x.key));
  const from = BUBBLES.find((b) => (b.by || []).includes(x.key)), tarot = TAROTS.includes(x.key);
  return { lead: x.text + '.', art: picOf(x.key), facts: [['Price', '$' + x.cost], ['Kind', tarot ? 'Tarot card' : 'Spectral card'], ['Found in', K.link(K.at('packs', tarot ? 'p_arcana_normal_1' : 'p_spectral_normal_1'), tarot ? 'the shop, Arcana Packs' : 'Spectral Packs')]],
    body: [figures('Before and after', (F.CARD_FIGS[x.key] || []).filter((f) => !f.cards)), figures('It makes', (F.CARD_FIGS[x.key] || []).filter((f) => f.cards)), cards('The bubbles it makes', null, makes), suit || seal ? K.sect(suit ? 'The suit it makes' : 'The seal it adds', null, K.grid('cards', [TILE.bubbles(suit || seal)])) : null,
      cards('Goes with', null, CARD_WITH[x.key] || (from && from.jokers.length ? from.jokers : tarot ? ['j_fortune_teller', 'j_cartomancer', 'j_hallucination'] : ['j_sixth_sense', 'j_seance', 'v_omen_globe'])), cards(sold, null, tarot ? ['p_arcana_normal_1', 'p_arcana_jumbo_1', 'p_arcana_mega_1'] : ['p_spectral_normal_1', 'p_spectral_jumbo_1', 'p_spectral_mega_1']), K.sect('In Micatro', null, micatroLink('consumables', x.key))] };
}
function one(section, id) {
  const items = all(section), i = items.findIndex((x) => x.id === id);
  if (i < 0) return K.notFound();
  const x = items[i], at = (y) => K.at(section, y.id);
  return K.page({ section, sectionName: SECTION[section], title: x.name, ...ONE[section](x), ...K.beside(items, i, at, (y) => y.name) });
}

// ---------------------------------------------------------------- the way in
let READY = null, IS_READY = false;
const strip = (lines) => lines.join(' ').replace(/\{[^}]*\}/g, '').replace(/\s+/g, ' ').trim();
/** The art, and Micatro's own words and numbers for the hands (its wiki's data). Then every card of the game is asked for its
 *  words ONCE, before a mod is loaded (a mod may change them). */
function ready() {
  return READY || (READY = Promise.all([A.ready(), fetch(new URL('../data/micatro.json', import.meta.url)).then((r) => r.json())]).then(([, d]) => {
    for (const j of d.jokers) micatro.jokers[j.key] = strip(j.lines);
    for (const x of HANDS) x.base = d.hands.find((n) => n.name === x.name);
    for (const s of Object.keys(MAKE)) all(s);
    for (const k of E.DECKS) startOf(k);
    IS_READY = true;
  }));
}
export async function view(lent, [section, id]) {
  W = lent;
  if (!K) K = makeKit(W, GAME);
  await ready();
  if (section === 'mods' && id && all('mods').some((m) => m.id === id)) { const m = all('mods').find((x) => x.id === id); [m.links] = await Promise.all([modLinksOf(), E.loadMods([...m.requires, id])]); }
  return () => (!section ? overview() : !Object.hasOwn(ALL, section) ? K.notFound() : id ? one(section, id) : ALL[section]());
}

let FOUND = null;
const KIND_NAME = { rules: 'rule', hands: 'poker hand', jokers: 'joker', bubbles: 'bubble', tarots: 'Tarot card', planets: 'Planet card', spectrals: 'Spectral card', vouchers: 'voucher', inventory: 'item', packs: 'pack', tags: 'tag', blinds: 'blind', decks: 'deck', mods: 'mod' };
const found = () => FOUND || (FOUND = Object.keys(MAKE).flatMap((s) => all(s).map((x) => ({ name: x.name, text: x.text, kind: 'Bubblebop ' + KIND_NAME[s], href: ['#/bubblebop', s, encodeURIComponent(x.id)].join('/'),
    get img() { const cv = s === 'bubbles' ? A.thumb(x.token) : s === 'hands' ? A.thumb(x.chain.split(' ')[0]) : ['rules', 'inventory', 'mods', 'decks'].includes(s) ? null : picOf(x.key); return cv ? cv.toDataURL() : OG; } }))));
/** Everything in the game, for the wiki's search box: [{ name, text, kind, href, img }] (a promise of it until the game is ready).
 *  Its pictures are drawn when first asked for. */
export const search = () => (IS_READY ? found() : ready().then(found));
export const PAGES = { rules: RULES.map((x) => x.id), hands: HANDS.map((x) => x.id), jokers: Object.keys(JOKERS), bubbles: BUBBLES.map((x) => x.id), tarots: TAROTS, planets: PLANETS, spectrals: SPECTRALS, vouchers: PAIRS.flat(), inventory: TOOLS.map((x) => x.id), packs: PACKS, tags: TAGS, blinds: BLINDS, decks: E.DECKS, mods: E.modList().map((m) => m.id) };
/** The things with no picture of their own (for the test). */
export const undrawn = async () => { await ready(); return ['jokers', 'tarots', 'planets', 'spectrals', 'vouchers', 'packs', 'tags', 'blinds', 'decks'].flatMap((s) => PAGES[s].filter((k) => !picOf(k))).concat(PAGES.mods.filter((m) => !(MOD_FACES[m] || []).length)); };
/** Every board drawn and what its chain is said to be: { id, rows, hand, bad, four, smear, gap, jump } (for the test). */
export const boards = () => [...Object.entries(F.ALL_FIGS), ...HANDS.map((x) => [x.id, [{ chain: x.chain, hand: x.name }]]), ...Object.entries(BUBBLE_WORK).map(([id, w]) => [id, [{ chain: w[0], hand: w[1], ...(w[3] || {}) }]]), ...Object.entries(VOUCHER_SHOW).filter(([, v]) => v.figs).map(([id, v]) => [id, v.figs])]
  .flatMap(([id, figs]) => figs.map((f) => ({ id, rows: A.rowsOf(f), hand: f.hand || null, bad: !!f.bad, four: !!f.four, smear: !!f.smear, gap: !!f.gap, jump: f.jump || 0 }))).filter((b) => b.rows);
/** Every link of the wiki's pictures leads to a page: the keys used (for the test). */
export const linkedKeys = () => [...Object.values(F.GIVES), ...Object.values(TAG_SHOW), ...Object.values(DECK_WITH), ...Object.values(VOUCHER_SHOW).map((v) => v.cards || []), ...Object.values(CARD_WITH), ...Object.values(IN_PACK), ...BUBBLES.flatMap((b) => [b.by, b.foes, b.jokers, b.also].filter(Boolean)), ...RULES.map((r) => r.cards || []), ...TOOLS.map((t) => t.cards || []), ...Object.values(F.ALL_FIGS).flat().map((f) => f.cards || f.blinds || [])].flat();
