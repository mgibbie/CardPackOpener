// geekchess_scenes.js — what each badge, gambit, relic, consumable, coin, event and ladder level of Geek Chess looks like:
// the scene ./geekchess_art.js draws for it. When the game gains one, give it a scene here (the wiki's test asks for it).
//
//   'squares|arrows|signs'
//   squares: a word each: a piece (P N B R Q K, A archer, D Dragon King, V Vampire, U Buffalo; small letters: theirs) or a thing
//     (* duck  O boulder  = crate  ~ well  # a gambit  ? something at random), then ':' and its marks, then '@' and the special
//     square it is on. '.' an empty square, '-' a hole (-P a pawn falling in). A '!' in front: the first square is a dark one.
//     marks: g golden  h ghost  s shielded  o halo  z frozen  a atomic  c cloaked  u unstable  y undying  e elite  i ill
//            m mercenary  n named  + just appeared  x destroyed or taken
//   arrows: 0>2 a move, 0x2 a capture, 0=2 a shot
//   signs: $4 or $-20 gold  E3 or E-2 energy  d2 a 1 in 2 chance  S:Q a queen for your Stock (S:Qh a ghost, S:? any)
//          skip  again  wait  F a consumable  H the heart shield  G a gambit  > becomes  t:words; (ended by ;)
export const SCENES = {
  badges: {
    momentum: 'R . p|0x2|again', bounty: 'N . p|0x2|$1', martyr: 'P:x . n:z|2x0|', lucky: 'B . p|0x2|d2 $3', echo: 'N . p|0x2|$1 $1',
    spoils: 'Q . r|0x2|S:R', commission: 'P R:+@commission .|0>1|t:Worth 4 more;', gilded: 'P P:g P||$1', archery: 'P A:+ P||', reinforce: 'P P:+ P||',
    permafrost: 'r:z N b:z||', interest: 'K . .||t:5 held; > $1', bargain: 'P N B||t:First reroll; > t:Free;', flipper: 'R . .||t:Sold; > t:Full price;',
  },
  coins: { humble: 'r . p:+|0>2|', crown: 'N . Q:+|0>2|', frost: 'P r:z N||t:3 turns;', pawnbroker: 'R:x . .||t:Half its value; > $2' },
  gambits: {
    binder: 'P N K||t:+1 token;', supplydrop: '. R:+ .||$2', slippery: 'r . K||d10 skip', firststrike: 'N . p|0x2|t:Turn 1; $4', pestcontrol: '. P r|1x2|$2',
    cocoon: 'P . Q:+|0>2|d2 S:P', choir: 'B . B||$2 $2', panic: 'Q . r|2x0|S:P', rewind: 'N:o . r|2x0|S:N', abyss: '. -p .||$4', court: 'P K N||$5 $5',
    midas: 'N:g K:g R:g||d7', insurance: 'P:gx . r|2x0|$5', birthday: 'P K P||d5 $5 d3 $2', daytrader: 'P K P||$4 d7 $-20', mint: '. # .||t:Sells for; $3',
    stablehand: 'N . p|0x2|S:N', extraseat: 'P N P:+||t:+1 on the board;', hive: 'Q:x . r|2x0|S:P S:P S:P', lamb: 'B:x . r|2x0|S:?', nightshift: '!N . K||t:All on dark; $10',
    clearance: 'P N B||t:+1 for sale;', laststand: '. K .||t:Only one left; $10', heir: 'P . Q:+|0>2|S:K', tourist: 'N . .@halo|0>2|$1', maiden: 'Q:+ P ?:+|1>2|',
    daylight: 'K . N||t:All on light; $7', merrygo: '. N:+ .||t:Token; d2 S:N', vending: '. K .||t:Each game; S:P', towerguard: 'R K .||d3 skip', shadowpact: '!P:x . r|2x0|skip',
    lantern: '!B . n|0x2|S:Nh', lighthouse: '. R .||$3', jetpack: 'R - .|0>2|', firstaid: '. K .||S:? S:? S:?', kingmaker: 'B . p|0x2|S:K', bride: '. K .||wait d2 S:Qh',
    reliquary: 'B:x@mirror . r|2x0|', siren: 'Q . r|0x2|d4 S:R', endgame: 'Q . p|0x2|t:The last one; $2', metamorph: '. K .||wait d3 S:?', meditation: '- K -||wait S:?',
    beads: 'P P K||wait d3 S:P', pony: 'N:+ P:+ .||t:Bought together;', tradein: 'P:x N:x R:x||t:3 sold; > G', treasure: '. # .||t:Legendary;', secondhalo: 'N:ox . r|2x0|d2 S:N',
    seance: 'N:h . N:+|0x2|', echochamber: 'B:h . n|0x2|S:Nh', bloodprice: 'P:x . N:x||t:2 lost; > G', nightrider: '!N . p|0x2|skip', leapfrog: 'P . .|0>2|t:Also moves as; S:N',
    trebuchet: 'R . p|0x2|skip', coronation: 'P . Q:+|0>2|skip', fieldpromo: 'P . Q:+|0>2|wait', necromirror: 'Q:+ Q:h .||', palebishop: 'B . p|0x2|skip', understudy: 'P:x P Q:+|1>2|',
    wisp: 'N . p@mirror|0x2|d3', lasso: 'N . p@snare|0x2|d3', crop: 'N . p|0x2|S:P > S:N', leappad: 'N:+ . k||d2 skip', wishstar: '. R:g+ .||', thunder: '. P r|1x2|skip',
    towershield: '. N:s r||t:+1 turn;', tenure: 'P . Q|0>2|t:For good;', royalseal: 'P:g K N:g||',
  },
  relics: {
    goldfish: 'N:n . .|0>2|E3', starchart: 'N . .|0>2|E1', lily: 'P . .|0>2|E3', grumpyfish: 'N:n B .|1>2|E3', antenna: 'N:n B .|1>2|E6 E-2', solarsail: '. K .||F > E10',
    powerbank: '. K .||t:Start with; E8', salvage: 'Q . r|0x2|E3', scrapbot: 'N:x . r|2x0|E3', printer: '. P:+ .||t:Fight over; S:P', gauntlets: 'N . p|0x2|E-1 again', rocketboots: 'P . .|0>2|E-1 again',
    potionkit: '. K .||t:Fight over; F', piggybank: '. K .||t:Fight over; $50', tiaras: 'Q:+ . Q:+||', sandcastle: 'N R:+ B||t:Knights, bishops; > S:R', triangle: 'B . r|0x2|S:Q E-1 again', vip: 'P N Q||t:60% off;',
    belt: '. K .||F F F', endzone: 'N . Q:+|0>2|E7', jumpleads: '. K .||E0 > E3', clonepod: 'R:+ . R|0>2|t:Its value in; E0', baton: 'N B .|1>2|E-1 again', bouncepad: 'N R .|1>2|E-1 again',
    stealth: 'N:c . N|2>0|', souljar: 'P R:y P||', turbine: '. B:+ .||E4', quicksilver: 'N . .|0>2|again E3', mug: '. K .||t:3 fights; E99', feathers: '. . N:y|0>2|', sproutcan: '. R P:+||',
    banner: 'K . .|0>1|E8', gyro: 'P . .|0>2|E3', handcart: 'R . .|0>1|E3', warpray: 'N . B||t:Two may teleport;', fountain: '. P:+ .||S:P', manual: 'K P .|1>2|E-2 again',
    trophy: 'N . r|0x2|E-1 S:R', drone: 'N:x . r|2x0|E-2 S:N', chest: '. K .||$400', reactor: 'N:a . p|0x2|', firecrackers: '. N r:x||E-2', table: 'N:+ N:+ N:+||S:N S:N',
    fuse: 'P:x . r:x|2x0|E-2', springlamb: 'N . .|0>2|t:Turn 4, 8…; E-1 again', clover: 'N B .|1>2|t:Bonus; E-1 again', droppod: '. N:+ r:x||E-1', promise: '. Q r|1>2|E-4 > S:R', hotdrop: '. N:a+ .||',
    giftsack: '. K .||t:Fight over; S:?', bigbang: 'B:a B:a B:a||E-7', deus: 'Q:+ Q:+ Q:+ Q:+||E-10', phantomedge: 'Q:c . p|0x2|E-1', anvil: 'P . N:+|0>2|E-1',
    spellbook: '. K .||t:2 rare boosts;', shroomcrown: 'K R:+ .||', snowball: 'N p p|0x1 1x2|E1 E2', lasersight: 'R . p:x|0=2|E-1',
  },
  potions: {
    pocketP: '. P:+ .||F > S:P', pocketN: '. N:+ .||F > S:N', pocketB: '. B:+ .||F > S:B', pocketR: '. R:+ .||F > S:R', pocketQ: '. Q:+ .||F > S:Q',
    quack: 'r . *:+|0>2|F', haste: 'N . .|0>1 1>2|F again', baton: 'N B .|1>2|F again', blink: 'N . .|0>2|F E-1', grenade: 'P r:x N||F', charm: 'r . R:+|0>2|F', chaos: '. K .||F > F F F',
    muster: '. K .||F > S:? S:? S:?', greed: '. K .||F > t:Gold ×2;', fission: 'N:a . p:x|0x2|F', phoenix: '. N:y .||F', cola: '. K .||F > E5', vitamins: 'N . .|0>2|F > E1',
    decoy: 'P *:+ r||F', patch: '. K .||F > H', coronet: 'P . Q:+|0>2|F', cavalry: 'N:+ N:+ N:+ N:+ N:+||F', shade: '. N:c r||F', nectar: 'N . .|0>2|F again',
  },
  events: {
    tinker: 'N:+ . B:+||t:A boost;', well: '. ~ K||$-75 > t:A relic;', shieldtrader: 'Q:+ . Q:+||H >', recruiter: 'P:+ P:+ P:+||$-15 t:each;', vault: '. = K||$250', spring: '. K@spring .||H',
    promoter: 'P P Q:+|1>2|t:5 pawns; > S:Q', pawnbroker: 'R:x . K||$100', elite: 'k r:e b||t:A rare reward;', boulder: 'O P P||', crate: '. = K||H > t:A rare relic;',
  },
  ladders: {
    passant: ['N . p|0x2|$-1', 'p . K|0>1|t:They go first;', 'r:+ b:+ n:+||t:Shuffled;', '. # .||t:6 rounds;', 'N:x . r|2x0|t:For good;', 'Q . k|0x2|', 'P N Q||t:Only these six;', 'r q r||t:15% stronger;'],
    gambit: ['P N R||t:Prices +20%;', 'P:+ . .||t:First row only;', '- - -||t:3 at a time;', 'r q b||t:Always a queen;', 'K - -||t:After 4 turns;'],
    rook: ['Q:x K .||', '. K .||F F F', '. K .||t:5% fewer turns;', 'P N B R||t:4 squad slots;', '. K .||t:Start with; E1', 'P N Q||t:Shop +20%;', '. K .||t:Start with; $100', '. K .||t:10% fewer turns;', '. K k:e||t:Start with; E0'],
    usurp: ['. K r||t:1 less Power;', 'P:x N:x .||t:Only after a Lord;', '. k:g .||t:Regents upgraded;', 'N:x . .||t:The first card;', 'n:g n .||t:Half promoted;', '. K .||t:Turn 30;', '. K .||t:Turn 16;', 'Q . k|0x2|t:Check costs 1 Power;', 'n:g r:g b:g||t:All promoted;'],
  },
};
/** The Usurper-like run's gambits are about cards: see hand() in ./geekchess_art.js. */
export const HANDS = {
  banker: 'u_rook:4!:2|t:Then 1 less a round;', bard: 'u_knight:3!:2 u_rook:2!:2', beggar: 'u_pawn:3!:3:+ u_conscript:0!:3:+ u_pebble:0!:3:+', blacksmith: 'u_knight:1-4!:2|t:Rolled each draw;',
  butcher: 'u_rook:3:0!:x u_knight:2:3! u_bishop:2:3!', cheater: 'u_knight:2:2 u_knight:2:2:+ u_knight:2:2:+', dealer: 'u_queen:0!:1|t:1 more each play;', devil: 'u_colossus:0!:1:o|t:Never refills;',
  elite: 'u_knight:2:1!:p u_bishop:2:1!:p', farmer: 'u_rook:1!:2:L|t:After a round;', huckster: 'u_rook:2!:2 u_knight:1!:2 u_champion:3:2:x u_pawn:1:3:x', jester: 'u_marshal:4!:2!:e+',
  joker: 'u_pawn:1:1! u_queen:4:3! u_knight:2:2!', trader: 'u_pawn:4!:3 u_queen:1!:1', denouncer: 'u_rook:3:2:p u_rook:1!:2|t:Demoted;', inventor: 'u_pawn:1:3:x u_pebble:1:3:x u_rook:3:2:p u_bishop:2:2:p',
  heiress: 'u_queen:4:1:x u_rook:3:2:x u_champion:3:2:x u_duchess:1!:2:+', smelter: 'u_knight:2:2:x u_bishop:2:2:x u_anvil:2:1:e+ u_anvil:2:1:e+', armorer: 'u_bowman:3:2:+ u_scout:1:3:+',
  keeper: 'u_rook:3:2:x u_knight:2:2:x u_librarian:3:4!:e+', supplier: 'u_queen:4:2!', lender: 'u_pawn:0!:3',
};
