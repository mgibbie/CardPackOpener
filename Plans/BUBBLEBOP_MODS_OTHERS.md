# Bubblebop mods, stage 3: the other mods (review tables)

Stage 3 of `Plans/BUBBLEBOP_MODS_PLAN.md`. The owner asked for a review table before a mod ships (2026-12-11:
"review table first"). This file is that table for each of Micatro's other sixteen mods, written by
`node tools/bubblebop_mods_table.mjs --others` from the mods' own data, so it lists every card they hold.

The wording follows the glossary and the rulings of the Pokermon stage:

- a discard is a Bomb; hand size is chain length; cards held in hand are the ring; the played hand is the chain;
- a card is "drawn" only when its bubble drops in after the deal;
- the leftmost or rightmost card held is the ring bubble furthest left or right on the board;
- "draws an extra card" is +1 chain length.

**Kinds**: *Same* (the card says nothing the board changes), *Mapped* (the glossary settles it), *Needs a ruling* (the
last column says what is open).

## The owner's calls (2026-12-11)

1. **Decks**: New Run gets a deck picker, with Balatro's decks and the decks of the mods that are on.
   **Built** (rules revision 15, Plans/BUBBLEBOP_PLAN.md 7c): Balatro's decks earn stars, all are open, the Red Deck is
   the default. A mod's decks join the picker when the mod is in the Mods menu and on.
2. **"Draw N cards"** on any card: **+N chain length** for your next chain (as Cottonee and Minccino).
3. **Rollout**: the ten mods with nothing open go in first (Risk of Jesters, Milatro, Mika's, Olympus, Inscrybed, Tag
   Team, Smirkeo, AltaVista, Sylvie's, AutumnMood), worded as the tables have them. More Fluff, Bunco, Reverie, Betmma
   and Autumn Circus follow, one PR each, when the owner has read their tables.
4. A run with only Pages on keeps earning stars. The Mods menu's card list gets the cards' pictures.

A mod goes into the Mods menu when its table is approved (its id joins `ADAPTED` in `bubblebop/js/main.js`), with a suite
that plays every one of its cards.

<!-- tables:begin (tools/bubblebop_mods_table.mjs --others writes below this line) -->

| Mod | Jokers | Need a ruling | Other cards | Decks |
|---|---|---|---|---|
| Risk of Jesters | 11 | 0 | 2 | 0 |
| Sylvie's Silliness | 0 | 0 | 19 | 4 |
| Milatro | 30 | 0 | 0 | 0 |
| Mika's Mod Collection | 60 | 0 | 3 | 7 |
| Olympus | 6 | 0 | 0 | 0 |
| Inscrybed Jokers | 5 | 0 | 0 | 0 |
| Tag Team | 1 | 0 | 0 | 0 |
| Smirkeo | 1 | 0 | 0 | 0 |
| AltaVista | 1 | 0 | 0 | 0 |
| Omerta Deck | 0 | 0 | 0 | 1 |
| More Fluff | 133 | 6 | 91 | 3 |
| Betmma Vouchers | 11 | 0 | 87 | 0 |
| Bunco | 80 | 3 | 44 | 2 |
| Reverie | 1 | 0 | 34 | 2 |
| AutumnMoodMechanics | 0 | 0 | 8 | 0 |
| Þe Autumn Circus | 73 | 5 | 96 | 9 |

## Risk of Jesters

Risk of Rain-themed jokers, vouchers (3D/Mili-Tech Printers) and blinds, in a vanilla style.

**11 jokers** (11 the same, 0 mapped, 0 need a ruling), **2 other cards**.

### Jokers that are the same on the board (11)

Bustling Fungus, Snake Eyes, Lepton Daisy, Kjaro's Band, Substandard Duplicator, Happiest Mask, Benthic Bloom, Encrusted Key, Egocentrism, Eulogy Zero, Executive Card.

### Other cards that are the same on the board (2)

**Voucher** (2): 3D Printer, Mili-Tech Printer.

## Sylvie's Silliness

Decks, blinds, themed packs, moon planets that buff a suit, and the Bloom spectral.

**0 jokers** (0 the same, 0 mapped, 0 need a ruling), **19 other cards**, **4 decks**.

### Other cards that are the same on the board (19)

**Planet** (8): Europa, Io, Callisto, Ganymede, Charon, Hydra, Titan, Euceladus.
**Spectral** (1): Bloom.
**Pack** (8): Suits Pack, Jumbo Suits Pack, Mega Suits Pack, Bonus Pack, Jumbo Bonus Pack, Fortune Pack, Jumbo Fortune Pack.
**Voucher** (2): Stamper, Seal the Deal.

### Decks (4)

They join the deck picker when this mod is on (the run is then practice, as with any mod).

| # | Deck | Micatro |
|---|---|---|
| 1 | Lemon-Lime Deck | Divides up the deck! -1 discard. The 2's are extra tasty. |
| 2 | Aurora Deck | Start with an Aura card. Jokers and Playing Cards are usually Special. -1 joker slot, -1 hand. |
| 3 | Sulfur Deck | Start with a Death card and the Overstock voucher. Jokers appear less often. |
| 4 | Hallowed Deck | Planets and Tarots no longer appear, while Playing Cards now appear in the shop. |

## Milatro

30 new jokers.

**30 jokers** (28 the same, 2 mapped, 0 need a ruling), **0 other cards**.

### Jokers mapped by the glossary (2)

| # | Name | Rarity | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | Red Joker | Common | Gains +4 Chips per discard (Currently +0 Chips) | Gains +4 Chips per Bomb used (Currently +0 Chips) | Mapped |
| 2 | The Deal | Uncommon | Go down to 1 Hand, gain +5 Discards | Go down to 1 Hand, gain +5 Bombs | Mapped |

### Jokers that are the same on the board (28)

Humble Joker, Circle Joker, Bad Omen, Rigged Wheel, Brick by Brick, Miner, Colorblindness, Wild West, Fire Tornado, Symmetry Joker, Hole in One, Slot Machine, Loan Shark, The Reaper, Black Kitten, Lumberjack, Clown Fiesta, Force of Nature, Multitasking, The Toilet, Magic Hat, Phalanx, Betrayal, The Landlords, Toast, Recursive Joker, Butterfly Effect, How Hungry.

## Mika's Mod Collection

60 jokers, 7 decks, and new Tarot/Spectral cards; playing cards can gain permanent Mult.

**60 jokers** (54 the same, 6 mapped, 0 need a ruling), **3 other cards**, **7 decks**.

### Jokers mapped by the glossary (6)

| # | Name | Rarity | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | The Fisherman | Uncommon | +1 hand size per discard -1 hand size per hand played Resets every round (Currently +0 hand size) | +1 chain length per Bomb used -1 chain length per hand played Resets every round (Currently +0 chain length) | Mapped |
| 2 | Impatient Joker | Uncommon | +3 Mult per card discarded Resets every round (Currently +0 Mult) | +3 Mult per bubbles a Bomb clears Resets every round (Currently +0 Mult) | Mapped |
| 3 | Camper | Uncommon | Every discarded card permanently gains +4 Chips | Every bubbles a Bomb clears permanently gains +4 Chips | Mapped |
| 4 | The Stockpiler | Common | +1 hand size for every 4 cards in deck above 52 Caps at the current Ante (Currently +0 hand size) | +1 chain length for every 4 cards in deck above 52 Caps at the current Ante (Currently +0 chain length) | Mapped |
| 5 | Student Loans | Uncommon | Go up to -$100 in debt Gives -1 discard for every -$25 in debt (Currently 0 discards) | Go up to -$100 in debt Gives -1 Bomb for every -$25 in debt (Currently 0 Bombs) | Mapped |
| 6 | Shackles | Common | +1 hand, +1 discard, +1 hand size. Destroyed if you play more than 4 cards in one hand | +1 hand, +1 Bomb, +1 chain length. Destroyed if you play more than 4 cards in one hand | Mapped |

### Jokers that are the same on the board (54)

Prime Time, Straight Nate, Cultist, Seal Collector, Scratch Card, Delayed Joker, The Show-Off, The Sniper, Blackjack Joker, Batman, Bomb, Eye Chart, Grudgeful Joker, Finishing Blow, Aurora Borealis, Historical Joker, Suit Alley, The Printer, Training Wheels, Horseshoe, Incomplete Joker, Abbey Road, Fishing License, Gold Bar, Rigged Joker, The Commander, Blue Moon, Dagonet, Glue, Harp Seal, Football Card, Special Edition Joker, Broke Joker, Go For Broke, Street Fighter, Checklist, One Of Us, The Investor, Mountain Climber, Buy One Get One, Pack A Punch, Seal Steal, Tax Collector, Glass Cannon, Scoring Test, Cicero, Dawn, Savings, Monopolist, Nebula, Cheapskate, Psychic Joker, Cheat, Plus One.

### Other cards that are the same on the board (3)

**Tarot** (2): Ace Of Pentacles, Page Of Pentacles.
**Spectral** (1): Incense.

### Decks (7)

They join the deck picker when this mod is on (the run is then practice, as with any mod).

| # | Deck | Micatro |
|---|---|---|
| 1 | Even Steven's Deck | Start run with only even cards and the Even Steven joker |
| 2 | Odd Todd's Deck | Start run with only odd cards and the Odd Todd joker |
| 3 | Fibonacci Deck | Start run with only Fibonacci cards and the Fibonacci joker |
| 4 | Prime Deck | Start run with only prime cards and the Prime Time joker |
| 5 | Midas's Deck | Start run with only Gold Face cards and the Midas Mask joker |
| 6 | "Jokers for Hire" Deck | All Jokers give +1 Joker slot. Price of Jokers and Buffoon Packs increases per Joker |
| 7 | Perfect Precision Deck | +1 hands, discards and hand size. Start with a negative The Sniper Joker. Ante scales X1.5 as fast |

## Olympus

Jokers based on Greek myth.

**6 jokers** (6 the same, 0 mapped, 0 need a ruling), **0 other cards**.

### Jokers that are the same on the board (6)

Artemis, Apollo, Hephaestus, Hades, Hera, Zeus.

## Inscrybed Jokers

Jokers inspired by Inscryption.

**5 jokers** (4 the same, 1 mapped, 0 need a ruling), **0 other cards**.

### Jokers mapped by the glossary (1)

| # | Name | Rarity | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | Beastly Joker | Uncommon | If first discard of round has only 1 card, destroy it and gain +10 Chips (Currently +10 Chips) | If first Bomb of round has only 1 card, destroy it and gain +10 Chips (Currently +10 Chips) | Mapped |

### Jokers that are the same on the board (4)

Deathly Joker, Techno Joker, Magickal Joker, Mycologists.

## Tag Team

A joker that prints Double Tags.

**1 jokers** (1 the same, 0 mapped, 0 need a ruling), **0 other cards**.

### Jokers that are the same on the board (1)

Tag Team.

## Smirkeo

A joker that prints Negative Tags.

**1 jokers** (1 the same, 0 mapped, 0 need a ruling), **0 other cards**.

### Jokers that are the same on the board (1)

Smirkeo.

## AltaVista

A joker that gives a Tarot card for each Pair played.

**1 jokers** (1 the same, 0 mapped, 0 need a ruling), **0 other cards**.

### Jokers that are the same on the board (1)

AltaVista.

## Omerta Deck

A deck with extra joker slots and extra Negative jokers.

**0 jokers** (0 the same, 0 mapped, 0 need a ruling), **0 other cards**, **1 decks**.

### Decks (1)

They join the deck picker when this mod is on (the run is then practice, as with any mod).

| # | Deck | Micatro |
|---|---|---|
| 1 | Omerta Deck | After defeating each Boss Blind, gain a Negative Tag +3 Joker slots |

## More Fluff

69 jokers, Colour cards that charge up over rounds, Rotarot cards, new enhancements and decks, six harder stakes, and DX Superboss blinds you pick at the winning ante.

**133 jokers** (113 the same, 14 mapped, 6 need a ruling), **91 other cards**, **3 decks**.

### Jokers that need a ruling (6)

| # | Name | Rarity | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | Snake | Uncommon | After play or discard, always draw 3 cards | After play or Bomb, always draw 3 cards | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 2 | All I Can't Do | Rare | Debuffs first drawn hand Gains X0.1 Mult for each played debuffed card (Currently X1 ) | Debuffs first drawn hand Gains X0.1 Mult for each played debuffed card (Currently X1 ) | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 3 | grep | Rare | If first discard of round has only 1 card, shuffle all cards with matching rank or suit to the top of the deck | If first Bomb of round has only 1 card, shuffle all cards with matching rank or suit to the top of the deck | Needs a ruling: speaks of the order of the deck (here: the draw pile, which is not shown) |
| 4 | Jimbo, the Mind Sculptor | Rare | +2 : Draw a card 0 : Draw four cards, then shuffle the three leftmost cards in hand into your deck -1 : Shuffle all cards held in hand into your deck -12 : Destroy all cards remaining in your deck | +2 : Draw a card 0 : Draw four cards, then shuffle the three leftmost cards in the ring into your deck -1 : Shuffle all bubbles in the ring into your deck -12 : Destroy all cards remaining in your deck | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn); speaks of the left or right of the cards (here: first or last along the path) |
| 5 | T | Mf_letter | Draw another card when you draw a Wild Card | Draw another card when you draw a Wild Card | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 6 | Purple Economy Joker | Mf_oldfluff | Earn $2 whenever the deck is shuffled (It shuffles when a round starts or ends, or when a pack that requires a hand is opened.) | Earn $2 whenever the deck is shuffled (It shuffles when a round starts or ends, or when a pack that requires a hand is opened.) | Needs a ruling: speaks of the order of the deck (here: the draw pile, which is not shown) |

### Jokers mapped by the glossary (14)

| # | Name | Rarity | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | Hollow Joker | Common | -1 hand size +10 Mult per hand size below 9 | -1 chain length +10 Mult per chain length below 9 | Mapped |
| 2 | Jack of All Trades | Common | Each Jack held in hand gives +2 Mult, +10 Chips, and $1 | Each Jack in the ring gives +2 Mult, +10 Chips, and $1 | Mapped |
| 3 | MS Paint Joker | Common | +3 hand size for the first hand of each blind | +3 chain length for the first hand of each blind | Mapped |
| 4 | Hyper Beam | Uncommon | X3 Mult Lose all discards when Blind is selected | X3 Mult Lose all Bombs when Blind is selected | Mapped |
| 5 | Hall of Mirrors | Mf_oldfluff | +3 hand size for each 6 scored in the current round (Currently +0 cards) | +3 chain length for each 6 scored in the current round (Currently +0 cards) | Mapped |
| 6 | Joke Merge Valley | Uncommon | Discarding exactly 3 cards with the same rank Merges them all with the rightmost discarded card | Discarding exactly 3 cards with the same rank Merges them all with the rightmost bubbles a Bomb clears | Mapped |
| 7 | Wild Draw Four | Mf_oldfluff | +4 hand size for each Wild Card scored in the current round (Currently +0 cards) | +4 chain length for each Wild Card scored in the current round (Currently +0 cards) | Mapped |
| 8 | Huge Joker | Rare | X3 Mult -2 hand size | X3 Mult -2 chain length | Mapped |
| 9 | Jokes for Balatro Players | Common | Did you hear about the first discarded playing card? It was destroyed! (Turns page at end of round...) | Did you hear about the first Bombed playing card? It was destroyed! (Turns page at end of round...) | Mapped |
| 10 | A-Hit the Road | Rare | When you sell this Joker, create a random passive Joker (Must have room) That Joker perpetually gains "Whenever you discard a Jack, exile it until the end of the Ante. This Joker gives X0.5 Mult for each card in exile" | When you sell this Joker, create a random passive Joker (Must have room) That Joker perpetually gains "Whenever you Bomb a Jack, exile it until the end of the Ante. This Joker gives X0.5 Mult for each card in exile" | Mapped |
| 11 | Q | Mf_letter | Cards adjacent to Queens held in hand give X1.3 Mult | Cards adjacent to Queens in the ring give X1.3 Mult | Mapped |
| 12 | crad shuffler | Mf_oldfluff | The bottom three cards of your deck also score When you discard a card, shuffle your deck | The bottom three cards of your deck also score When you Bomb a card, shuffle your deck | Mapped |
| 13 | Triboulet! | Mf_rot_legendary | This Joker starts prepared (While it's prepared, you may use a copy of its consumable, doing so unprepares it.) Whenever you discard a Pair, prepare this Joker | This Joker starts prepared (While it's prepared, you may use a copy of its consumable, doing so unprepares it.) Whenever you Bomb a Pair, prepare this Joker | Mapped |
| 14 | Yorick! | Mf_rot_legendary | This Joker starts prepared (While it's prepared, you may use a copy of its consumable, doing so unprepares it.) Whenever you discard 23 [23] cards, prepare this Joker | This Joker starts prepared (While it's prepared, you may use a copy of its consumable, doing so unprepares it.) Whenever you Bomb 23 [23] cards, prepare this Joker | Mapped |

### Jokers that are the same on the board (113)

Basepaul Card, Blåhaj, Clownfish, Expansion Pack, Jester, Lollipop, Lucky Charm, Philosophical Joker, Simplified Joker, Spiral Joker, Treasure Map, Unregistered Hypercam 2, Dropkick, Blade Dance, Blasphemy, Dramatic Entrance, Bad Legal Defence, Blunder, Brilliant, The Broom Closet, Cartomancer!, Clipart Joker, Coupon Catalogue, CSS, Cue Ball, Flint and Steel, Gemstone Joker, Globe, Golden Carrot, Impostor, Friend Inside Me, Junk Mail, One Slip Too Late, I Sip Toner Soup, Unpleasant Card, Loaded Disk, Missing Texture, Paint Can, Passing Balatro in 5 Minutes, Fast-Growing Sapling, Slot Machine, Style Meter, StoneJoker Joker, Sudoku Joker, Tall Joker, Teacup, Teal Joker, the way home, Recycling, Virtual Joker, Yucky Rat, Contract from Below, Book Move, Brass Joker, Bowling Ball, Card Buffer Advanced, Flesh Prison, Hyperjimbo, Jankman, Mashup Album, Pixel Joker, Rainbow Joker, Rose-Tinted Glasses, The Solo, Top 10 Jokers from One through Ten, Wide Joker, Triangle, Marigold, Less Fluff, Oops! All 5s, DINNER!, Joker Forge, Forge Residue, Doubled Scale, Bouncer, Fish, "Apple Friends ", Gem Alert, Gentlemelon, Joker Reacts To Broccoli, Retrigger Joker, John Balatro..?, John Balatro, A, B, C, D, E, F, G, H, I, J, K, L, M, N, O, P, R, S, U, V, W, X, Y, Z, Aura Farm, Canio!, Chicot!, Perkeo!, Triangle!, Marigold!.

### Other cards the board changes (12)

| # | Name | Kind of card | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | Doom Blade | Spectral | Destroy up to 3 selected face cards Each non-face card held in hand gains -X0.05 Blind size for each card destroyed this way (Minimum of X0.05) | Destroy up to 3 selected face cards Each non-face bubble in the ring gains -X0.05 Blind size for each card destroyed this way (Minimum of X0.05) | Mapped |
| 2 | Windfall | Spectral | Discard your hand Each card discarded this way gains X0.2 Chips | Bomb your hand Each bubbles a Bomb clears this way gains X0.2 Chips | Mapped |
| 3 | Lotus Bloom | Spectral | Enhances up to 1 selected card to a Marigold Card, then draw every Marigold Card to hand | Enhances up to 1 selected card to a Marigold Card, then draw every Marigold Card to hand | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 4 | Deep Blue | Colour | A random card in hand gets +20 Chips for every 2 rounds this has been held (Currently 0, [🟩🟩]) | A random card in the ring gets +20 Chips for every 2 rounds this has been held (Currently 0, [🟩🟩]) | Mapped |
| 5 | Seaweed | Colour | A random card in hand gets a random enhancement for every 2 rounds this has been held (Currently 0, [🟩🟩]) | A random card in the ring gets a random enhancement for every 2 rounds this has been held (Currently 0, [🟩🟩]) | Mapped |
| 6 | Brown | Colour | Destroys a random card in hand and gives $2 for every 1 round this has been held (Currently 0, [🟩]) | Destroys a random card in the ring and gives $2 for every 1 round this has been held (Currently 0, [🟩]) | Mapped |
| 7 | Red | Colour | A random card in hand gets +4 Mult for every 2 rounds this has been held (Currently 0, [🟩🟩]) | A random card in the ring gets +4 Mult for every 2 rounds this has been held (Currently 0, [🟩🟩]) | Mapped |
| 8 | Orange | Colour | A random card in hand gets a retrigger for every 4 rounds this has been held (Currently 0, [🟩🟩🟩🟩]) | A random card in the ring gets a retrigger for every 4 rounds this has been held (Currently 0, [🟩🟩🟩🟩]) | Mapped |
| 9 | The Hanged Man! | Rotarot | Destroys 3 random cards in hand | Destroys 3 random cards in the ring | Mapped |
| 10 | Styled Card | Enhancement | Gains a random Seal when drawn to hand | Gains a random Seal when drawn to hand | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 11 | Teal Card | Enhancement | X1.5 Chips while this card stays in hand | X1.5 Chips while this card stays in the ring | Mapped |
| 12 | Marigold Card | Enhancement | Earn $1 at end of round, plus $1 for each other Marigold Card in hand | Earn $1 at end of round, plus $1 for each other Marigold Card in the ring | Mapped |

### Other cards that are the same on the board (79)

**Spectral** (6): Royal Decree, Negate, Mirrorform, Manamorphose, The Soul!, Gold.
**Colour** (11): Black, Crimson, Grey, Silver, White, Yellow, Green, Blue, Lilac, Pink, Peach.
**Pack** (16): Colour Pack, Jumbo Colour Pack, Mega Colour Pack, Arcana Pack!, Jumbo Arcana Pack!, Mega Arcana Pack!, Superboss Pack, Modded Pack.
**Voucher** (5): Paint Roller, Colour Theory, Tarot! Merchant, Tarot! Tycoon, The Ticket.
**Rotarot** (21): The Fool!, The Magician!, The High Priestess!, The Empress!, The Emperor!, The Hierophant!, The Lovers!, The Chariot!, Justice!, The Hermit!, The Wheel of Fortune!, Strength!, Death!, Temperance!, The Devil!, The Tower!, The Star!, The Moon!, The Sun!, Judgement!, The World!.
**Enhancement** (5): Monus Card, Cult Card, Brass Card, Gemstone Card, Yucky Card.
**SuperbossToken** (15): Violet Vessel DX, Cerulean Bell DX, The Needle DX, The Manacle DX, The Pillar DX, The Serpent DX, The Club DX, The Goad DX, The Window DX, The Head DX, The Arm DX, The Wheel DX, The House DX, The Psychic DX, The Hook DX.

### Decks (3)

They join the deck picker when this mod is on (the run is then practice, as with any mod).

| # | Deck | Micatro |
|---|---|---|
| 1 | Philosophical Deck | Start run with 5 Philosophical Jokers |
| 2 | Rainbow Deck | Start run with a White Colour card and the Paint Roller Voucher |
| 3 | Purple Deck | When a Blind is selected, use a The Wheel of Fortune! |

## Betmma Vouchers

58 new vouchers and 24 fusion vouchers (with voucher rarities), voucher packs, 11 jokers, 2 editions and 5 challenges.

**11 jokers** (10 the same, 1 mapped, 0 need a ruling), **87 other cards**.

### Jokers mapped by the glossary (1)

| # | Name | Rarity | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | ERRORR | Rare | Discarded cards have a 1 in 3 chance to become random rank | bubbles a Bomb clears have a 1 in 3 chance to become random rank | Mapped |

### Jokers that are the same on the board (10)

JJookkeerr, Ascension, Hasty Joker,  Piggy Bank , Housing Choice, Jimbow, Gameplay Update, Flying Cards, Friends of Jimbo, Balatro Mobile.

### Other cards the board changes (6)

| # | Name | Kind of card | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | Abstract Art | Voucher | +1 Ante to win, +1 hand and +1 discard per round | +1 Ante to win, +1 hand and +1 Bomb per round | Mapped |
| 2 | Double Flipped Card | Voucher | Flipped cards are held in hand when scoring and can trigger held-in-hand effects | Flipped cards are in the ring when scoring and can trigger held-in-hand effects | Mapped |
| 3 | Garbage Bag | Voucher | You carry surplus discards over rounds. gain 3 one-time discards | You carry surplus Bombs over rounds. gain 3 one-time Bombs | Mapped |
| 4 | Trash Picker | Voucher | +1 hand and +1 discard per round You can spend 1 hand to discard if no discards left. Discards earn as much as Hands at end of round (Grabber + Wasteful) | +1 hand and +1 Bomb per round You can spend 1 hand to Bomb if no Bombs left. Bombs earn as much as Hands at end of round (Grabber + Wasteful) | Mapped |
| 5 | Art Gallery | Voucher | +1 Ante to win When Boss Blind is defeated, randomly get +1 hand, +1 discard or -1 Ante (Hieroglyph + Abstract Art) | +1 Ante to win When Boss Blind is defeated, randomly get +1 hand, +1 Bomb or -1 Ante (Hieroglyph + Abstract Art) | Mapped |
| 6 | Recycle Area | Voucher | You can discard your hand once when opening a Tarot Pack or Spectral Pack (Reserve Area + Wasteful) | You can Bomb your hand once when opening a Tarot Pack or Spectral Pack (Reserve Area + Wasteful) | Mapped |

### Other cards that are the same on the board (81)

**Voucher** (76): Oversupply, Oversupply Plus, Gold Coin, Gold Bar, Mondrian, Round Up, Round Up Plus, Event Horizon, Engulfer, Target, Bull's Eye, Voucher Bundle, Voucher Bulk, Skip, Skipper, Scrawl, Scribble, Reserve Area, Reserve Area Plus, Overkill, Big Blast, 3D Boosters, 4D Boosters, B1G50%, B1G1, Collector, Connoisseur, Flipped Card, Prologue, Epilogue, Bonus+, Mult+, Omnicard, Bulletproof, Cash Clutch, Inflation, Eternity, Half-life, Debt Burden, Bobby Pin, Stow, Stash, Undying, Reincarnate, Bargain Aisle, Clearance Aisle, Rich Boss, Richer Boss, Gravity Assist, Gravitational Wave, Handbag, Echo Wall, Echo Chamber, Laminator, Eliminator, Gold Round Up, Overshopping, Reroll Cut, Vanish Magic, Darkness, Double Planet, Money Target, B1Ginf, Slate, Gilded Glider, Mirror, Real Random, 4D Vouchers, Chaos, Heat Death, Deep Roots, Solar System, Forbidden Area, Voucher Tycoon, Cryptozoology, Reroll Aisle.
**Edition** (2): Phantom, Tentacle.
**Pack** (3): Voucher Pack, Uncommon Voucher Pack, Fusion Voucher Pack.

## Bunco

80 jokers, two exotic suits (Fleurons, Halberds), Spectrum hands, Polymino cards that link cards together, Blind and Virtual packs, 25 blinds, 16 tags and more.

**80 jokers** (69 the same, 8 mapped, 3 need a ruling), **44 other cards**, **2 decks**.

### Jokers that need a ruling (3)

| # | Name | Rarity | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | X-Ray | Common | This Joker gains X0.2 Mult per card drawn face down (Currently X1 Mult) | This Joker gains X0.2 Mult per card drawn face down (Currently X1 Mult) | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 2 | Vandalism | Rare | 1 in 4 chance for cards to be drawn face down Face down cards give X2 Mult when scored | 1 in 4 chance for cards to be drawn face down Face down cards give X2 Mult when scored | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 3 | Games Collector | Common | Gains +10 Chips when a linked group is drawn to hand (Currently +0 Chips) | Gains +10 Chips when a linked group is drawn to hand (Currently +0 Chips) | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |

### Jokers mapped by the glossary (8)

| # | Name | Rarity | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | Cassette (A Side) | Uncommon | Cards with a light suit give +45 Chips when scored On discard, flip this Joker B Side Cards with a dark suit give +6 Mult when scored | Cards with a light suit give +45 Chips when scored On Bomb, flip this Joker B Side Cards with a dark suit give +6 Mult when scored | Mapped |
| 2 | Bierdeckel | Uncommon | After play or discard, cards held in hand gain +10 Chips until end of round | After play or Bomb, bubbles in the ring gain +10 Chips until end of round | Mapped |
| 3 | Dwarven Joker | Uncommon | Stone Cards held in hand have the abilities of Steel and Gold Cards | Stone bubbles in the ring have the abilities of Steel and Gold Cards | Mapped |
| 4 | Metallurgist | Common | Gold Cards give +10 Mult while held in hand | Gold Cards give +10 Mult while in the ring | Mapped |
| 5 | Hopscotch | Common | Gain +1 discard if played hand contains a Straight | Gain +1 Bomb if played hand contains a Straight | Mapped |
| 6 | Cellphone | Uncommon | Return scored cards to hand after first play of round if no discards were used | Return scored cards to hand after first play of round if no Bombs were used | Mapped |
| 7 | Hardtack | Uncommon | Cracker Cards are no longer destroyed when discarded | Cracker Cards are no longer destroyed when a Bomb clears it | Mapped |
| 8 | Pica Joker | Uncommon | When a Cracker Card is discarded, play all discarded cards | When a Cracker Card is cleared by a Bomb, play all bubbles a Bomb clears | Mapped |

### Jokers that are the same on the board (69)

Mosaic Joker, Voxel Joker, Crop Circles, Dread, Prehistoric Joker, Linocut Joker, Ghost Print, Loan Shark, Basement Joker, Shepherd Joker, Joker Knight, Joker Man & Jester Boy Trading Card No. 54, Dogs Playing Poker, Righthook Joker, Fiendish Joker, Carnival, Sledgehammer, Doorhanger, Fingerprints, Zero Shapiro, Nil Bill, Registration Plate, Slothful Joker, Neon Joker, Gameplan, Conquest, Hierarchy of Needs, Aristocrat, Juggalo, Head in the Clouds, Headshot, Trigger Finger, Pawn, Puzzle Board, Protester, Doodle, Disproportionality, Running Joke, On Broadway, Rasta, Critic, Wino, Bounty Hunter, Mousetrap, The Joker, Tangram, Domino, Glue Gun, Taped Jokers, Rubber Band Ball, Headache, Jumper, Stylophone, Kite Experiment, Robot, Zealous Joker, Lurid Joker, Envious Joker, Proud Joker, Wishalloy, Unobtanium, The Dynasty, Magic Wand, Starfruit, Fondue, Myopia, Astigmatism, Roy G. Biv, Rigoletto.

### Other cards the board changes (8)

| # | Name | Kind of card | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | Lust | Tarot | Gives $1 per every playing card held in hand (Max of $52) (Currently $0) | Gives $1 per every playing bubble in the ring (Max of $52) (Currently $0) | Mapped |
| 2 | Cleanse | Spectral | Add Fluorescent to 3 selected cards in hand | Add Fluorescent to 3 selected cards in the ring | Mapped |
| 3 | The 8 | Spectral | Link together any number of selected unlinked cards in hand (Unlimited selection while The 8 is selected) | Link together any number of selected unlinked cards in the ring (Unlimited selection while The 8 is selected) | Mapped |
| 4 | Virtual Pack | Pack | Draw the whole deck and choose 1 of up to 2 Polymino cards to be used immediately | Draw the whole deck and choose 1 of up to 2 Polymino cards to be used immediately | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 5 | Virtual Pack | Pack | Draw the whole deck and choose 1 of up to 2 Polymino cards to be used immediately | Draw the whole deck and choose 1 of up to 2 Polymino cards to be used immediately | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 6 | Jumbo Virtual Pack | Pack | Draw the whole deck and choose 1 of up to 4 Polymino cards to be used immediately | Draw the whole deck and choose 1 of up to 4 Polymino cards to be used immediately | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 7 | Mega Virtual Pack | Pack | Draw the whole deck and choose 2 of up to 4 Polymino cards to be used immediately | Draw the whole deck and choose 2 of up to 4 Polymino cards to be used immediately | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 8 | Cracker Card | Enhancement | Is played when discarded, then destroyed | Is played when a Bomb clears it, then destroyed | Mapped |

### Other cards that are the same on the board (36)

**Edition** (2): Glitter, Fluorescent.
**Tarot** (5): Adjustment, The Art, The Universe, The Sky, The Abyss.
**Planet** (4): Quaoar, Haumea, Sedna, Makemake.
**Polymino** (8): The I, The O, The T, The S, The Z, The J, The L, The /.
**Pack** (4): Blind Pack.
**Voucher** (12): Lamination, Supercoating, Hedge Trimmer, Chainsaw, Cups 'n' Balls, Shell Game, Disguise, Masquerade, Fanny Pack, Pin Collector, Arcade Machine, Polybius.
**Enhancement** (1): Copper Card.

### Decks (2)

They join the deck picker when this mod is on (the run is then practice, as with any mod).

| # | Deck | Micatro |
|---|---|---|
| 1 | Fairy Deck | After defeating each Boss Blind, add 4 random Exotic cards to your deck |
| 2 | Digital Deck | Polymino cards may appear in the shop, start with The I |

## Reverie

A movie-themed expansion: Cine cards and quests that turn the next shop into a special shop (tags, packs, food jokers...).

**1 jokers** (1 the same, 0 mapped, 0 need a ruling), **34 other cards**, **2 decks**.

### Jokers that are the same on the board (1)

Dynamic Film.

### Other cards that are the same on the board (34)

**Cine** (22): I Sing, I've No Shape, Exchange Coupon, The Unseen, Gem Heist, Crazy Lucky, Tag or Die, Let It Moon, Poker Face, Eerie Inn, Adrifting, Morsel, Every Hue.
**Spectral** (1): Reverie.
**Pack** (9): Tag Pack, Jumbo Tag Pack, Mega Tag Pack, Pack, Film Pack, Jumbo Film Pack, Mega Film Pack.
**Voucher** (2): Script, Megaphone.

### Decks (2)

They join the deck picker when this mod is on (the run is then practice, as with any mod).

| # | Deck | Micatro |
|---|---|---|
| 1 | Filmstrip Deck | Cine cards can stack +1 Cine slot |
| 2 | Stamp Deck | Skipping Blind gives Jumbo Tag Pack instead |

## AutumnMoodMechanics

Mechanics library: Oddity cards and packs, joker Stamps, card Aspects, a graveyard for destroyed cards, suit levels.

**0 jokers** (0 the same, 0 mapped, 0 need a ruling), **8 other cards**.

### Other cards that are the same on the board (8)

**Pack** (8): Oddity Pack, Jumbo Oddity Pack, Mega Oddity Pack.

## Þe Autumn Circus

Welcome to Þe Autumn Circus! 70 jokers, 28 Oddities, new tarots, planets and spectrals, 9 decks, joker Stamps, card Aspects and the Gilded edition (more with More Fluff on).

**73 jokers** (62 the same, 6 mapped, 5 need a ruling), **96 other cards**, **9 decks**.

### Jokers that need a ruling (5)

| # | Name | Rarity | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | Common Ground | Uncommon | When round begins, draw an additional card for each different rank among cards in your graveyard (Currently: 0 ranks) | When round begins, draw an additional card for each different rank among cards in your graveyard (Currently: 0 ranks) | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn); acts when the first hand is drawn (here: when the board is dealt) |
| 2 | Amalgamiter | Rare | When round begins, if there are at least 2 cards in your graveyard, combine all of them and put the result into your hand | When round begins, if there are at least 2 cards in your graveyard, combine all of them and put the result into your hand | Needs a ruling: acts when the first hand is drawn (here: when the board is dealt) |
| 3 | Scrapper | Common | When round begins, remove a metal Enhanced Card from your graveyard, then create a random metal Enhanced Card and put it into your hand | When round begins, remove a metal Enhanced Card from your graveyard, then create a random metal Enhanced Card and put it into your hand | Needs a ruling: acts when the first hand is drawn (here: when the board is dealt) |
| 4 | Snecko Eye | Rare | +2 hand size Randomize the rank of each card after it is drawn | +2 chain length Randomize the rank of each card after it is drawn | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 5 | {C:knightofheartw}Knight of Heart | Hmlt_godtier | Cards with Heart suit can't be debuffed When a card with Heart suit is put into your graveyard, create a copy of it and put it on the bottom of your deck | Cards with Heart suit can't be debuffed When a card with Heart suit is put into your graveyard, create a copy of it and put it on the bottom of your deck | Needs a ruling: speaks of the order of the deck (here: the draw pile, which is not shown) |

### Jokers mapped by the glossary (6)

| # | Name | Rarity | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | Torrential Joker | Rare | If discarded hand contains a Flush, upgrade level of suit of leftmost discarded card | If discarded hand contains a Flush, upgrade level of suit of leftmost bubbles a Bomb clears | Mapped |
| 2 | Gem Joker | Uncommon | Jewel Cards held in hand give X1.5 Chips | Jewel bubbles in the ring give X1.5 Chips | Mapped |
| 3 | Discarded Vessel | Rare | 1 in 12 chance to add a random Aspect to each discarded unaspected card | 1 in 12 chance to add a random Aspect to each unaspected bubble a Bomb clears | Mapped |
| 4 | Twisted Mind | Rare | Cards in your graveyard are scored as if they were held in your hand | Cards in your graveyard are scored as if they were held in the ring | Mapped |
| 5 | Joke Book of the Dead | Rare | When Blind is selected, gain +1 Discard for every 4 cards in your graveyard (Currently: +0 Discards) | When Blind is selected, gain +1 Bomb for every 4 cards in your graveyard (Currently: +0 Bombs) | Mapped |
| 6 | Amalgam Joker | Uncommon | Combines 2 random cards held in hand at end of round This Joker gains X0.1 of the combined card's Chips value as additional sell value | Combines 2 random bubbles in the ring at end of round This Joker gains X0.1 of the combined card's Chips value as additional sell value | Mapped |

### Jokers that are the same on the board (62)

The Standardized, The Nonstandard, Gift from the Void, Lord of the Meek, Mirage Joker, Transfusion, Placeholder Joker, Filler Card, Test Print, sans, ▯▯▯▯▯▯ ▯▯▯▯▯▯, Clown Posse, Stellar Alignment, Knight of Heart,{C:knightofheartw,s:0.5}apotheotic vessel, Witch of Mind, Lord of Void, The Highest Number, Daggerkind Specibus,{C:autumn,s:0.5}Work In Progress!, Bladekind Specibus,{C:autumn,s:0.5}Work In Progress!, Pokerkind Specibus,{C:autumn,s:0.5}Work In Progress!, Combat Capability,{C:autumn,s:0.5}Work In Progress!, Pseudo-Scratch Gambit,{C:autumn,s:0.5}Work In Progress!, Astron't Joker, Landlord, Lost Sock, The C.S.I., Exorcist, Gallows Humor, Tombstone, Afterlife Archive, Jokermancer, Gaudy Bracelet, Gravedigger, Matchbook, Dark Hallway, Triplicate Soul, Grasp of Emptiness, Shut-In, Ace in the Hole, Underdog's Secret, Topple the Titans, Autoapotheosis, Somber Snowfall, Grave Legion, Hardlyquin, Golden Ratio, Whispers of Beyond, Jet Worldmage, Ruby Sunmage, Opal Moonmage, Coven Joker, Cartowomancer, Cartowomancer!, {C:knightofheartw}nekoGloop, {C:witchofmindw}autumnMood, {C:lordofvoidw} , {C:witchofmindw}Witch of Mind, {C:lordofvoidw}Lord of Void, Stirring Graves, {f:thac_emoji}🃏{}, {f:thac_emoji}🎨{}, {C:blue,f:thac_emoji}🆓{}.

### Other cards the board changes (12)

| # | Name | Kind of card | Micatro | Bubblebop (proposed) | Kind |
|---|---|---|---|---|---|
| 1 | Limit Breaker | Voucher | +1 Hand and Discard selection limits | +1 Hand and Bomb selection limits | Mapped |
| 2 | Transcendant | Voucher | Permanently increases Hand and Discard selection limits by 1 each | Permanently increases Hand and Bomb selection limits by 1 each | Mapped |
| 3 | Pot of Joker | Oddity | Draw 2 cards | Draw 2 cards | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 4 | Snecko Oil | Oddity | Draw 5 cards, then randomize the ranks of each card held in hand | Draw 5 cards, then randomize the ranks of each bubble in the ring | Needs a ruling: speaks of drawing cards (on the board bubbles drop in; there is no hand drawn) |
| 5 | Trick Deck | Oddity | Creates 4 random non-material Enhanced Cards and puts them in your hand | Creates 4 random non-material Enhanced Cards and puts them in the ring | Mapped |
| 6 | Box of Rocks | Oddity | Creates 2 random Stone Cards and puts them in your hand | Creates 2 random Stone Cards and puts them in the ring | Mapped |
| 7 | Calcium | Oddity | Creates 2 random Bone Cards and puts them in your hand | Creates 2 random Bone Cards and puts them in the ring | Mapped |
| 8 | Dance of the Dead | Oddity | Put each card in your hand into your graveyard, then return that many random cards from your graveyard to your hand | Put each card in the ring into your graveyard, then return that many random cards from your graveyard to your hand | Mapped |
| 9 | The Happy Squirrel | Tarot | Create 1 copy of 1 selected card without an enhancement in your hand Seeking meaning once again, the Fool looked to nature's simplicity | Create 1 copy of 1 selected card without an enhancement in the ring Seeking meaning once again, the Fool looked to nature's simplicity | Mapped |
| 10 | The Artist | Tarot | Select 1 card, apply its enhancement, edition, and seal to 2 random cards in your hand | Select 1 card, apply its enhancement, edition, and seal to 2 random cards in the ring | Mapped |
| 11 | Chance | Spectral | COMPLETELY randomizes each card in your hand, giving each of them a new suit, rank, enhancement, edition, and seal | COMPLETELY randomizes each card in the ring, giving each of them a new suit, rank, enhancement, edition, and seal | Mapped |
| 12 | Quest Bed | Spectral | Destroys 2 random Jokers, then adds a random Aspect to each card held in hand (Each card will receive the same Aspect) | Destroys 2 random Jokers, then adds a random Aspect to each bubble in the ring (Each card will receive the same Aspect) | Mapped |

### Other cards that are the same on the board (84)

**Enhancement** (4): Star Card, Bone Card, Jewel Card, Soulbound Card.
**Edition** (1): Gilded.
**Pack** (1): {V:1}Option {V:2}Select.
**Voucher** (10): Spectral Merchant, Spectral Tycoon, Stamp Savvy, Stamp Coupon, Oddity Merchant, Oddity Tycoon, Wheel of Wheel of Fortune, Ceaseless Wheel, +4, X4.
**Oddity** (23): $1, $2, $5, $10, $20, Green Chip, Yellow Chip, Red-Blue Chip, Purple Chip, Power Chip, Jimbobread Man, Cultist Potion, Fire Potion, Energy Potion, Estradiol, Faded Voucher, Empty Bottle, Scrap Metal, Fossil, Ritual Page, Gift of the Knight, Memorial Ticket.
**Tarot** (9): The Universe, Void, The Veteran, The Drunkard, The Juggler, The Bone, The Collector, The Cycle, The Joker.
**Planet** (10): Comet, Meteor, Satellite, Moon, Space Station, Dysnomia, {C:spades}Planet S, {C:hearts}Planet H, {C:clubs}Planet C, {C:diamonds}Planet D.
**Spectral** (17): Offering, Tribute,{C:autumn,s:0.5}Work In Progress!, Sacrifice,{C:autumn,s:0.5}Work In Progress!, Scry, Lotus,{C:autumn,s:0.5}Work In Progress!, Phantom, Mischief, Comedy, Tragedy, Whimsy, Entropy, Wonder, Macabre,{C:autumn,s:0.5}Work In Progress!, Duplicity,{C:autumn,s:0.5}Work In Progress!, Banana,{C:autumn,s:0.5}Work In Progress!, Artifice,{C:autumn,s:0.5}Work In Progress!, Sunset,{C:autumn,s:0.5}Work In Progress!.
**Rotarot** (8): The Universe!, Void!, The Happy Squirrel!, The Artist!, The Veteran!, The Drunkard!, The Juggler!, The Joker!.
**Colour** (1): Placeholder Grey.

### Decks (9)

They join the deck picker when this mod is on (the run is then practice, as with any mod).

| # | Deck | Micatro |
|---|---|---|
| 1 | Wheel of Fortune Deck | Start run with the Wheel of Wheel of Fortune voucher and 2 copies of The Wheel of Fortune |
| 2 | Collector's Deck | +2 consumable slots All consumables are replaced with oddities |
| 3 | Undying Deck | All cards return from your graveyard after defeating each Boss Blind |
| 4 | Duality Deck | +1 Joker slot +1 consumable slot -1 Hand and Discard |
| 5 | Gambling Deck | Doubles all listed probabilities |
| 6 | Purple Deck | +1 Hand and Discard selection limits |
| 7 | Teal Deck | +2 Hand and Discard selection limits -1 hand size |
| 8 | Pink Deck | +2 hand size -1 Hand and Discard selection limits |
| 9 | Grey Deck | Does nothing |

