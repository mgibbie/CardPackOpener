// bubblebop_scenes.js: the boards the Bubblebop wiki shows a card, a hand, a blind or a rule with. Data only (no drawing), so
// the wiki's test can check in node that every chain drawn is one the game allows and holds the hand it says it does.
//
// A figure: { rows | chain | fill | blast, say, hand, ... }  (how a bubble is written: bubblebop_art.js parse())
//   chain   "KS KH 7D/s": a chain through the middle of a piece of board; near: the bubbles put beside it (its ring);
//           only(card) / mark(card): which other bubbles stand round it, and how they are marked; ring: light the ring
//   rows    a board as it is, from the top
//   blast   nine bubbles: a Bomb's 3 by 3, in the middle of a piece of board
//   change  [before, after]: a row of bubbles (or rows) and what becomes of it; gone: the word when nothing is left
//   cards   keys of cards it makes or gives
//   hand    the poker hand its chain is (checked). four / smear / gap / jump: the joker that lets it be one
const FACE = 'JQK', rank = (c) => c[0], suit = (c) => c[1];
const face = (c) => FACE.includes(rank(c)), noFace = (c) => !face(c), not = (r) => (c) => !r.includes(rank(c));
const debuff = (test) => (c) => (test(c) ? 'd' : '');

// ---------------------------------------------------------------- jokers
const PAIR = 'KS KH', TRIO = '8S 8H 8C', TWO = 'JS JD 4H 4C', LINE = '5S 6H 7D 8C 9S', FLUSH = { S: 'KS JS 9S 6S 3S', H: 'KH JH 9H 6H 3H', C: 'KC JC 9C 6C 3C', D: 'KD JD 9D 6D 3D' };
const QUAD = 'JS JH JC JD', RUNFLUSH = '5D 6D 7D 8D 9D';
const fig = (chain, hand, say, o) => ({ chain, hand, say, ...o });
const NINE = '9S KH 9H 4C 9D 2S JD 6C 7H', FACES = 'KH 4S QD 8C 2H JS 9D 5C 3H';
export const JOKER_FIGS = {
  j_greedy_joker: [fig(FLUSH.D, 'Flush', 'Five Diamonds score: +15 Mult.')],
  j_lusty_joker: [fig(FLUSH.H, 'Flush', 'Five Hearts score: +15 Mult.')],
  j_wrathful_joker: [fig(FLUSH.S, 'Flush', 'Five Spades score: +15 Mult.')],
  j_gluttenous_joker: [fig(FLUSH.C, 'Flush', 'Five Clubs score: +15 Mult.')],
  j_rough_gem: [fig(FLUSH.D, 'Flush', 'Five Diamonds score: $5.')],
  j_bloodstone: [fig(FLUSH.H, 'Flush', 'Five Hearts: five tries at X1.5 Mult, each 1 in 2.')],
  j_arrowhead: [fig(FLUSH.S, 'Flush', 'Five Spades score: +250 Chips.')],
  j_onyx_agate: [fig(FLUSH.C, 'Flush', 'Five Clubs score: +35 Mult.')],
  j_ancient: [fig(FLUSH.S, 'Flush', 'In a round of Spades, each of these gives X1.5 Mult.')],
  j_seeing_double: [fig('9C 9H', 'Pair', 'A Club and another suit, both scoring: X2 Mult.')],
  j_flower_pot: [fig('KS KH 9D 9C', 'Two Pair', 'All four suits in the hand: X3 Mult.')],
  j_smeared: [fig('KH TD 8H 5D 3H', 'Flush', 'Hearts and Diamonds together: a Flush.', { smear: true })],
  j_jolly: [fig(PAIR, 'Pair', 'A Pair is enough. So is any hand with a Pair in it.')],
  j_sly: [fig(PAIR, 'Pair', 'A Pair is enough. So is any hand with a Pair in it.')],
  j_duo: [fig(PAIR, 'Pair', 'A Pair is enough. So is any hand with a Pair in it.')],
  j_zany: [fig(TRIO, 'Three of a Kind', 'Three of one rank, in any hand.')],
  j_wily: [fig(TRIO, 'Three of a Kind', 'Three of one rank, in any hand.')],
  j_trio: [fig(TRIO, 'Three of a Kind', 'Three of one rank, in any hand.')],
  j_family: [fig(QUAD, 'Four of a Kind', 'Four of one rank: X4 Mult.')],
  j_mad: [fig(TWO, 'Two Pair', 'Two Pair. A Full House holds one too.')],
  j_clever: [fig(TWO, 'Two Pair', 'Two Pair. A Full House holds one too.')],
  j_trousers: [fig(TWO, 'Two Pair', 'Each Two Pair (or Full House) makes it 2 Mult stronger.')],
  j_crazy: [fig(LINE, 'Straight', 'Five ranks in a row. The path may bend.')],
  j_devious: [fig(LINE, 'Straight', 'Five ranks in a row. The path may bend.')],
  j_order: [fig(LINE, 'Straight', 'Five ranks in a row. The path may bend.')],
  j_droll: [fig(FLUSH.H, 'Flush', 'Five bubbles of one colour.')],
  j_crafty: [fig(FLUSH.C, 'Flush', 'Five bubbles of one colour.')],
  j_tribe: [fig(FLUSH.D, 'Flush', 'Five bubbles of one colour.')],
  j_superposition: [fig('AS 2H 3D 4C 5S', 'Straight', 'A Straight with an Ace in it: a Tarot card.')],
  j_seance: [fig(RUNFLUSH, 'Straight Flush', 'A Straight Flush: a Spectral card.')],
  j_half: [fig('QS QD 4C/s', 'Pair', 'Three bubbles or fewer: +20 Mult.')],
  j_8_ball: [fig('8S 8D', 'Pair', 'Two 8s score: two tries at a Tarot card.')],
  j_fibonacci: [fig('5S 5H 5D 3C 3S', 'Full House', 'All five ranks count: +40 Mult.')],
  j_hack: [fig('4S 4H 4C 2D 2S', 'Full House', 'All five bubbles score twice.')],
  j_even_steven: [fig('TS TD 6H 6C', 'Two Pair', 'Four even bubbles: +16 Mult.')],
  j_odd_todd: [fig('9S 9D 5H 5C', 'Two Pair', 'Four odd bubbles: +124 Chips.')],
  j_scholar: [fig('AS AD', 'Pair', 'Two Aces: +40 Chips and +8 Mult.')],
  j_scary_face: [fig('KS KH JD JC', 'Two Pair', 'Four face bubbles: +120 Chips.')],
  j_smiley: [fig('KS KH JD JC', 'Two Pair', 'Four face bubbles: +20 Mult.')],
  j_business: [fig('KS KH JD JC', 'Two Pair', 'Four face bubbles: four tries at $2.')],
  j_sock_and_buskin: [fig('KS KH JD JC', 'Two Pair', 'All four face bubbles score twice.')],
  j_pareidolia: [fig('4S 4D', 'Pair', 'Even a pair of 4s counts as face cards now.')],
  j_ride_the_bus: [fig('7S 7D KC/s', 'Pair', 'The King is in the chain but does not score, so the streak goes on.')],
  j_walkie_talkie: [fig('TS TD 4H 4C', 'Two Pair', 'All four count: +40 Chips and +16 Mult.')],
  j_wee: [fig('2S 2D', 'Pair', 'Two 2s score: it is 16 Chips stronger for good.')],
  j_triboulet: [fig('KS KH QD QC', 'Two Pair', 'X2 four times over: X16 Mult.')],
  j_sixth_sense: [fig('6H', 'High Card', 'The round’s first chain: one 6, alone. It goes, and a Spectral card comes.')],
  j_dna: [fig('AS', 'High Card', 'The round’s first chain: one bubble, alone. A copy drops into the same column and stays in your deck.')],
  j_idol: [fig('8C 8D', 'Pair', 'In a round of the 8 of Clubs, that bubble gives X2 Mult.')],
  j_hiker: [fig('9S 9D', 'Pair', 'Both are worth 5 more Chips from now on.')],
  j_ticket: [fig('9S:gold 9D:gold', 'Pair', 'Two Gold bubbles score: $8.')],
  j_lucky_cat: [fig('7S:lucky 7D:lucky', 'Pair', 'Each time a Lucky bubble pays out, this grows by X0.25.')],
  j_glass: [fig('QS:glass QD:glass', 'Pair', 'Each Glass bubble that breaks makes it X0.75 stronger.')],
  j_vampire: [{ change: ['9S:bonus 9D:mult', '9S 9D'], say: 'It drinks the enhancements of the bubbles that score.' }],
  j_midas_mask: [{ change: ['KS KH', 'KS:gold KH:gold'], say: 'Face bubbles turn to Gold as they score.' }],
  j_mime: [fig('9S 9D', 'Pair', 'Both Steel bubbles beside the chain work twice.', { near: 'KC:steel 4H:steel' })],
  j_baron: [fig('8S 8D', 'Pair', 'Two Kings touch the chain: X2.25 Mult.', { near: 'KH KS', only: not('K') })],
  j_shoot_the_moon: [fig('8S 8D', 'Pair', 'Two Queens touch the chain: +26 Mult.', { near: 'QH QS', only: not('Q') })],
  j_raised_fist: [fig('JS JD', 'Pair', 'The lowest bubble round the chain is the 6: +12 Mult.', { near: '6H', only: not('23456'), ring: true })],
  j_reserved_parking: [fig('9S 9D', 'Pair', 'Three face bubbles touch the chain: three tries at $1.', { near: 'JH QS KD', only: noFace })],
  j_splash: [fig('KS 5D', 'High Card', 'The 5 would be a spare. With Splash it scores too.')],
  j_four_fingers: [fig('KH TH 7H 4H', 'Flush', 'Four Hearts make a Flush.', { four: true })],
  j_photograph: [fig('KS KH', 'Pair', 'The path starts at the King of Spades, so that King gives X2 Mult.')],
  j_hanging_chad: [fig('AS AD', 'Pair', 'The path starts at the Ace of Spades, so that Ace scores three times.')],
  j_card_sharp: [fig(PAIR, 'Pair', 'Play a second Pair in the same round: X3 Mult.')],
  j_troubadour: [fig('KS JS 9S 6S 3S 4H/s 5D/s', 'Flush', 'A chain of 7. The best five score.')],
  j_juggler: [fig('KH JH 9H 6H 3H 4C/s', 'Flush', 'A chain of 6. The spare 4 lets the path reach further.')],
  j_runner: [
    { rows: ['KD 2H 9S 4C JD 7H 3S', '5S/1 6H/2 7C/3 8D/4 9H/5 QC 2D', '8S AC KC 3D 6S TD 4H'], hand: 'Straight', say: 'A Straight in a straight line: +30 Chips for good.' },
    { rows: ['KD 2H 6H/2 4C 8D/4 7H 3S', 'QC 5S/1 JD 7C/3 KS 9H/5 2D', '8S AC KC 3D 6S TD 4H'], hand: 'Straight', say: 'The same Straight on a bent path: +15 Chips.' },
  ],
  j_square: [
    { rows: ['KD 3H JS 7C', '6C 9H/1 9S/2 3C', '5C 4D/4 4S/3 JH', 'AS QD 8H TC'], hand: 'Two Pair', say: 'Four bubbles in a 2 by 2 square: +8 Chips for good.' },
    { rows: ['KD 3H JS 7C', '9H/1 9S/2 4S/3 4D/4', '5C 6C 3C JH', 'AS QD 8H TC'], hand: 'Two Pair', say: 'Four bubbles in any other shape: +4 Chips.' },
  ],
  j_blackboard: [{ rows: ['5H 2C/r 7S/r 4D', '6S/r 9S/1 9C/2 3C/r', 'QD 8C/r JS/r TH'], hand: 'Pair', say: 'The six bubbles side by side with the chain are all black. Red ones at its corners do no harm.' }],
  j_shortcut: [
    { rows: ['4C TH 2S QD 8H 3C', '5S/1 KD 6H/2 7C/3 8D/4 9S/5', 'JC 2H 9D AS 3S TC'], hand: 'Straight', jump: 1, say: 'The path jumps over the King, once a chain.' },
    fig('5S 6H 8D 9C JS', 'Straight', 'And a Straight may skip a rank between its bubbles.', { gap: true }),
  ],
  j_blue_joker: [{ fill: 'blue', rows7: true, say: 'A full board of 49 bubbles: +98 Chips.' }],
  j_marble: [{ rows: ['KD 3H JS 7C 2D', '6C 9H */r 3C TS', '5C 4D 4S JH 8D'], say: 'A Stone bubble on the board: it fits anywhere in a path and always scores.' }],
  j_certificate: [{ rows: ['KD 3H 9H:red/r 7C 2D', '6C 9S QS 3C TS', '5C 4D 4S JH 8D'], say: 'The new bubble drops in with its seal as the round begins.' }],
  j_faceless: [{ blast: FACES, say: 'A King, a Queen and a Jack in one blast: $5.' }],
  j_mail: [{ blast: NINE, say: 'In a round of 9s, three 9s in the blast: $15.' }],
  j_castle: [{ blast: FACES, say: 'In a round of Hearts, three Hearts in the blast: +9 Chips for good.' }],
  j_ramen: [{ blast: NINE, say: 'A full blast clears nine bubbles: X0.09 is lost.' }],
  j_hit_the_road: [{ blast: 'JS 4S QD 8C JH 2S 9D 5C 3H', say: 'Two Jacks in the blast: X2 Mult until the round ends.' }],
  j_yorick: [{ blast: NINE, say: 'A full blast is nine of the 23 bubbles it wants.' }],
  j_burnt: [{ blast: NINE, say: 'The best hand among these nine is Three of a Kind, so that hand goes up a level.' }],
  j_trading: [{ blast: FACES, centre: 'p', say: 'The bubble in the middle leaves your deck for good, and you earn $3.' }],
  j_supernova: [fig(PAIR, 'Pair', 'The fourth Pair of the run gives +4 Mult, the fifth +5.')],
  j_todo_list: [fig('AS', 'High Card', 'In a round of High Card, a single Ace earns $4.')],
};

// ---------------------------------------------------------------- tarots, spectrals
export const CARD_FIGS = {
  c_magician: [{ change: ['9S 9D', '9S:lucky 9D:lucky'], say: 'Two bubbles become Lucky.' }],
  c_empress: [{ change: ['9S 9D', '9S:mult 9D:mult'], say: 'Two bubbles become Mult bubbles.' }],
  c_heirophant: [{ change: ['9S 9D', '9S:bonus 9D:bonus'], say: 'Two bubbles become Bonus bubbles.' }],
  c_lovers: [{ change: ['7C', '7C:wild'], say: 'It counts as every suit.' }],
  c_chariot: [{ change: ['KC', 'KC:steel'], say: 'Leave it beside a chain: it works from the ring.' }],
  c_justice: [{ change: ['QH', 'QH:glass'], say: 'It gives X2 Mult, and may break.' }],
  c_devil: [{ change: ['2D', '2D:gold'], say: 'It pays $3 if the round’s last chain ends beside it.' }],
  c_tower: [{ change: ['4H', '*'], say: 'It loses its rank and its suit.' }],
  c_strength: [{ change: ['8S 8D', '9S 9D'], say: 'Two bubbles go up one rank.' }],
  c_hanged_man: [{ change: ['2S 3D', ''], gone: 'gone', say: 'Two bubbles leave your deck for good.' }],
  c_death: [{ change: ['3C AS', 'AS AS'], say: 'The first bubble picked becomes the second.' }],
  c_star: [{ change: ['9S 5H 2C', '9D 5D 2D'], say: 'Three bubbles turn to Diamonds.' }],
  c_moon: [{ change: ['9S 5H 2D', '9C 5C 2C'], say: 'Three bubbles turn to Clubs.' }],
  c_sun: [{ change: ['9S 5D 2C', '9H 5H 2H'], say: 'Three bubbles turn to Hearts.' }],
  c_world: [{ change: ['9H 5D 2C', '9S 5S 2S'], say: 'Three bubbles turn to Spades.' }],
  c_high_priestess: [{ cards: ['c_jupiter', 'c_mars'], say: 'Two Planet cards, drawn at random.' }],
  c_emperor: [{ cards: ['c_sun', 'c_justice'], say: 'Two Tarot cards, drawn at random.' }],
  c_judgement: [{ cards: ['j_scary_face'], say: 'One Joker, drawn at random.' }],
  c_talisman: [{ change: ['KS', 'KS:gold!'], say: '$3 each time it scores.' }],
  c_deja_vu: [{ change: ['KS', 'KS:red'], say: 'It scores twice.' }],
  c_trance: [{ change: ['KS', 'KS:blue'], say: 'A Planet card, if it is beside the round’s last chain.' }],
  c_medium: [{ change: ['KS', 'KS:purple'], say: 'A Tarot card when a Bomb clears it.' }],
  c_aura: [{ change: ['KS', 'KS:polychrome'], say: 'Foil, Holographic or Polychrome: one at random.' }],
  c_cryptid: [{ change: ['AS:glass', 'AS:glass AS:glass AS:glass'], say: 'Two copies, just like the first.' }],
  c_sigil: [{ change: [['9S 5D 2C', 'KH 7S QD', '4C JH TS'], ['9H 5H 2H', 'KH 7H QH', '4H JH TH']], say: 'Nine bubbles, one suit.' }],
  c_ouija: [{ change: [['9S 5D 2C', 'KH 7S QD', '4C JH TS'], ['8S 8D 8C', '8H 8S 8D', '8C 8H 8S']], say: 'Nine bubbles, one rank.' }],
  c_immolate: [{ change: [['9S 5D 2C', 'KH 7S QD', '4C JH TS'], ['.. 5D ..', '.. .. QD', '4C .. TS']], say: 'Five of the nine are destroyed, and the bubbles above fall in.' }],
  c_familiar: [{ change: ['4C', 'KD:glass JS:bonus QH:lucky'], say: 'One bubble for three enhanced face cards.' }],
  c_grim: [{ change: ['4C', 'AD:steel AS:mult'], say: 'One bubble for two enhanced Aces.' }],
  c_incantation: [{ change: ['4C', '7D:gold 2S:bonus TH:wild 5C:lucky'], say: 'One bubble for four enhanced numbered cards.' }],
  c_wraith: [{ cards: ['j_baron'], say: 'A Rare Joker, drawn at random. It costs all your money.' }],
  c_soul: [{ cards: ['j_perkeo'], say: 'One of the five Legendary Jokers.' }],
  c_black_hole: [{ cards: ['c_pluto', 'c_mercury', 'c_uranus', 'c_venus', 'c_saturn', 'c_jupiter'], say: 'Like using every Planet card at once.' }],
};
/** Where a card of the wiki makes another: the cards a voucher, a deck or a tag gives. */
export const GIVES = {
  b_magic: ['v_crystal_ball', 'c_fool', 'c_fool'], b_nebula: ['v_telescope'], b_ghost: ['c_hex'], b_zodiac: ['v_tarot_merchant', 'v_planet_merchant', 'v_overstock_norm'], b_anaglyph: ['tag_double'],
  tag_buffoon: ['p_buffoon_mega_1'], tag_charm: ['p_arcana_mega_1'], tag_meteor: ['p_celestial_mega_1'], tag_ethereal: ['p_spectral_normal_1'], tag_standard: ['p_standard_mega_1'], j_diet_cola: ['tag_double'],
};
export const DECK_FIGS = {
  b_red: [{ tools: ['bomb', 'bomb', 'magnet', 'magnet'], say: 'Two Bombs a round, not one.' }],
  b_abandoned: [{ fill: 'abandoned', only: noFace, say: 'A board with no Jacks, Queens or Kings.' }],
  b_checkered: [{ fill: 'checkered', only: (c) => 'SH'.includes(suit(c)), say: 'Two suits, so a Flush is always near.' }],
  b_painted: [fig('KH JH 9H 6H 3H 4C/s 5D/s', 'Flush', 'Chains of up to 7. The best five score.')],
  b_erratic: [{ rows: ['7S 7S QD 7H 2C 2C AD', '4H QD QD 9C 9S 2D 7S', 'AD 4H KC 9C 9C 3H JS'], say: 'Every card of the deck is drawn at random, so some turn up again and again.' }],
};

// ---------------------------------------------------------------- the blinds
const HIT = new Set(['1,0', '4,0', '0,2', '5,1', '3,2', '6,3']);
export const BLIND_FIGS = {
  bl_club: [{ fill: 'club', mark: debuff((c) => suit(c) === 'C'), say: 'A debuffed bubble still counts for the hand, but gives nothing.' }],
  bl_goad: [{ fill: 'goad', mark: debuff((c) => suit(c) === 'S'), say: 'A debuffed bubble still counts for the hand, but gives nothing.' }],
  bl_head: [{ fill: 'head', mark: debuff((c) => suit(c) === 'H'), say: 'A debuffed bubble still counts for the hand, but gives nothing.' }],
  bl_window: [{ fill: 'window', mark: debuff((c) => suit(c) === 'D'), say: 'A debuffed bubble still counts for the hand, but gives nothing.' }],
  bl_plant: [{ fill: 'plant', mark: debuff(face), say: 'Every Jack, Queen and King is debuffed.' }],
  bl_final_leaf: [{ fill: 'leaf', mark: () => 'd', say: 'The whole board, until a Joker is sold.' }],
  bl_pillar: [{ fill: 'pillar', mark: (c, x, y) => (HIT.has(x + ',' + y) ? 'd' : ''), say: 'Bubbles you have already played this Ante are debuffed.' }],
  bl_mark: [{ fill: 'mark', mark: (c) => (face(c) ? '??' : ''), say: 'You can still chain a face-down bubble. It shows what it is when it pops.' }],
  bl_wheel: [{ fill: 'wheel', mark: (c, x, y) => (HIT.has(x + ',' + y) && y !== 1 ? '??' : ''), say: 'About one bubble in seven.' }],
  bl_fish: [{ change: [['7S 2C', '9C/1 JD', '4C 9D/2'], ['?? ??', '7S 2C', '4C JD']], say: 'What pops is replaced by bubbles you cannot read.' }],
  bl_manacle: [fig('KS KH 6D 6C', 'Two Pair', 'Chains of up to 4: no Flush, no Straight, no Full House.')],
  bl_psychic: [fig('KS KH 6D/s 9C/s 2S/s', 'Pair', 'Fill the chain to 5, even when only two of them score.')],
  bl_hook: [fig('KS KH', 'Pair', 'Two of the bubbles beside the chain go with it.', { near: '4D/b 9C/b' })],
  bl_eye: [fig(PAIR, 'Pair', 'After this, another Pair scores nothing. Play something else.')],
  bl_mouth: [fig(FLUSH.H, 'Flush', 'Start with a Flush, and only a Flush scores from then on.')],
  bl_arm: [fig(PAIR, 'Pair', 'Each hand goes down a level before it scores. Level 1 is the lowest.')],
  bl_flint: [fig(PAIR, 'Pair', 'A Pair starts from 5 Chips and 1 Mult here, not 10 and 2.')],
  bl_tooth: [fig(FLUSH.S, 'Flush', 'Five bubbles cost $5.')],
  bl_ox: [fig(PAIR, 'Pair', 'If the Pair is your most played hand, it empties your purse.')],
  bl_final_bell: [fig('KH 5S/g KC 5D', 'Two Pair', 'The 5 of Spades is ringing, and the chain passes through it.'), { rows: ['4C TS 2H 9D 5S', 'QH/1 QS/2 6C 8D/g 3H', 'JC 5D AH 7S 2C'], bad: true, say: 'Not a chain here: it misses the ringing 8.' }],
  bl_water: [{ tools: ['magnet', 'magnet'], say: 'Magnets only: the Bombs are gone for this blind.' }],
};

// ---------------------------------------------------------------- the rules
export const RULE_FIGS = {
  board: [{ fill: 'the board', rows7: true, say: 'A full board: 49 bubbles. Three cards wait in the draw pile.' }],
  chains: [
    fig('5S 6H 7D 8C 9S', 'Straight', 'Every step goes to a bubble that touches the last one, corners too.'),
    { rows: ['KD 2H 9S 4C JD', 'KS/1 7H KC/2 8D 3S', 'TC 5H 6D QS AC'], bad: true, say: 'Not a chain: the two Kings do not touch.' },
  ],
  scoring: [
    fig('KS KH 7D/s', 'Pair', 'A Pair with a spare 7. The two Kings score, the 7 only pops.'),
    fig('AH KH TH 5H 4H', 'Flush', 'All five score, in the order of the path.'),
  ],
  ring: [fig('9S 9D', 'Pair', 'The lit bubbles are the ring: they are the cards in your hand.', { ring: true, near: 'KC:steel QH' })],
  falling: [{ change: [['KD 7S 2C 9H', '5S 9C/1 JD 3D', '8H 4C 9D/2 TS'], ['KD AH 6S 9H', '5S 7S 2C 3D', '8H 4C JD TS']], say: 'The 9s pop. What was above them falls, and the Ace and the 6 drop in from the top.' }],
  bomb: [
    { blast: NINE, say: 'In the open: nine bubbles.' },
    // (at the wall and in the corner: the wall is the edge of the picture; bomb: the cell it is set on, from the top left)
    { rows: ['8S/b 2D/b JC 7D 5H', 'KC/b 3H/b 6S TD QS', '9D/b 4S/b JS 8H AC', '2C 5C 7H QD 3S'], bomb: [0, 1], say: 'Against the left wall: six.' },
    { rows: ['5H 8S 2D JC 7D', 'AC 9D 4S JS 8H', 'QS KC 3H 6S/b TD/b', '2C 5C 7H 9S/b 3S/b'], bomb: [4, 3], say: 'In a corner: four.' },
  ],
  magnet: [{ change: [['KD 7S 3C', '2H KH/m 9S/m', '5C 6D 9D'], ['KD 7S 3C', '2H 9S KH', '5C 6D 9D']], say: 'The King and the 9 change places.' }],
  blinds: [{ blinds: ['bl_small', 'bl_big', 'bl_hook'], say: 'Small Blind, Big Blind, and a Boss with a rule of its own.' }],
  skips: [{ cards: ['tag_rare', 'tag_coupon', 'tag_juggle', 'tag_economy'], say: 'A few of the 24 tags.' }],
  shop: [{ cards: ['j_photograph', 'c_magician', 'c_jupiter', 'v_grabber', 'p_arcana_normal_1'], say: 'Jokers, Tarot and Planet cards, a voucher, and packs.' }, { tools: ['bomb', 'magnet'], say: 'And something for your Inventory.' }],
  cards: [{ rows: ['9S/p 5D 2C/p KH 7S QD 4C'], say: 'A pack deals one row of seven bubbles to use its cards on.' }, { change: ['9S 2C', '9S:lucky 2C:lucky'], say: 'The Magician, used on the two that were picked.' }],
  pages: [{ fill: 'page', mark: (c) => (suit(c) === 'D' ? 'r' : ''), say: 'A Page picks out a kind of card: here, Diamonds.' }],
  stars: [{ blinds: ['bl_small', 'bl_big', 'bl_final_acorn'], say: '3 stars each. The last one ends the run.' }],
  mods: [{ mods: ['pokermon', 'bunco', 'olympus', 'autumncircus'], say: 'Cards of four of the nineteen mods.' }],
};
/** Every figure of the wiki, by the thing it is for. */
export const ALL_FIGS = { ...JOKER_FIGS, ...CARD_FIGS, ...DECK_FIGS, ...BLIND_FIGS, ...Object.fromEntries(Object.entries(RULE_FIGS).map(([k, v]) => ['rule_' + k, v])) };
