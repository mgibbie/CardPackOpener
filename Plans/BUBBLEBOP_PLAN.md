# Bubblebop: the plan

Owner, 2026-12-11: a new game for the site, **Bubblebop**, a run-based poker puzzle, from the owner's 2024 pygame
game (not in this repo). It follows `Plans/NEW_GAME_RULES.md` and the `new-game` skill; Pair of Pears is the
reference. This plan was asked for first, before any code.

## 1. The owner's decisions so far (2026-12-11)

| Question | Decision |
|---|---|
| Grid size | **7 by 7** (49 bubbles). About 53 px bubbles on a 390 px phone. *(Changed by the owner on 2026-12-11; it was 8 by 10.)* |
| How bubbles refill | **New bubbles fall in from the top while the draw pile lasts; what is popped or bombed is gone for the blind.** The discard pile is not dealt back, and the board is allowed to have gaps. Every card is back for the next blind. *(Changed by the owner on 2026-12-11: "I don't want anything dealt back from the top if it gets destroyed it is gone for the round it is ok for the board to not be full". It had been a discard pile shuffled back in.)* |
| Chain shape | **Diagonals allowed**: a path may step to any of the 8 neighbours. |
| Discards | **Tools are the discards.** Each blind gives tool charges; a charge is one Magnet or one Bomb. A Bomb touches a bubble and its 8 neighbours, 9 in all, and nothing else (owner, 2026-12-11). |
| "Held in hand" | **The ring**: the bubbles touching the chain (not in it). |
| "Hand size" | **The longest chain allowed.** Base 5. |
| The starting deck | **One 52-card deck.** 49 are on the board and 3 wait in the draw pile. *(Changed by the owner on 2026-12-11; it was 104 cards.)* |
| The stage 1 shop | **Tools, hands and level-ups**: extra tool charges, +1 hand for the next blind, poker-hand level-ups. |
| Stars | **3 per blind beaten, 28 more for the win**: 100 for a whole run. Paid by the server from a replay. |
| Order of work | The plan is merged now; the star-earnings follow-ups are finished first; then stage 1. |

Still open (section 9): the blind targets, which need a bot and tuning after stage 1; and the grid versions of a few
boss blinds.

## 2. The core game

- **The board**: 7 columns by 7 rows of bubbles. Each bubble is a playing card from one 52-card deck, so at the start
  every card is on the board but 3.
- **A chain** is a path of 1 to 5 bubbles, each touching the one before it (side by side or diagonally), no bubble
  twice. The chain is the played hand. It is scored **chips x mult** on Balatro's hand table, Five of a Kind, Flush
  House and Flush Five included. As in Balatro, only the bubbles that make the hand score (a Pair's two bubbles, not
  its kickers), unless something says otherwise.
- **Path order is play order.** The first bubble of the path is the "first played card", and so on. Jokers that care
  about order (Hanging Chad, Photograph) read the path.
- **After a chain**: its bubbles pop, the bubbles above fall straight down, and new bubbles drop in from the top of
  each column from the draw pile, left column first, bottom gap first. All of it is decided by the seed.
- **What is popped or bombed is gone for the blind.** Only the 3 spare cards of the draw pile ever drop in; after
  them the board has gaps, and it shrinks as the blind goes on. A blind is a puzzle of what is left: every chain
  removes options as well as scoring. The next blind starts with all 52 cards again. Five of a Kind and Flush Five
  need two of the same card, which one deck only has after a tarot, a spectral or DNA has made one, as in Balatro.
- **A blind can also end because the board is empty** (no bubble left and none to drop in): it is lost unless its
  target was already reached, as a Balatro round is lost when the cards run out.
- **The ring** of a chain is every bubble touching it that is not in it (up to 16 for a 5-chain). The ring is
  Bubblebop's "cards held in hand".
- **Antes and blinds**: 8 antes of Small, Big and Boss blind, with Balatro's score targets as the starting point
  (they will need tuning: diagonal paths make good hands easier to find than in Balatro, so targets are expected to
  go up). Each blind gives **4 hands** and **3 tool charges**.
- **Tools** (a charge each, no score):
  - **Magnet**: swap two neighbouring bubbles.
  - **Bomb**: clear a bubble and its 8 neighbours (9 in the open, 6 at an edge, 4 in a corner). They are gone for the
    blind, like popped bubbles.
- **Money and the shop**: beating a blind pays dollars as in Balatro (blind reward, $1 per hand left, interest). The
  shop between blinds sells with those dollars. Dollars exist only inside a run; the site's currency is stars (section 4).
- **Losing and winning**: a blind not reached when the hands run out ends the run. Beating the ante 8 boss wins it.

## 3. Balatro words in Bubblebop

Everything that ports from Balatro is read through this glossary. A joker marked "Mapped" below changes only by it.

| Balatro | Bubblebop |
|---|---|
| Played hand, played cards | The chain, in path order |
| Scored cards | The bubbles of the chain that make the poker hand |
| Cards held in hand | The ring: bubbles touching the chain |
| Hand size | Chain length: the most bubbles a chain may hold (base 5; with 6 or more, the best 5 make the hand) |
| A discard | A tool charge (Magnet or Bomb) |
| The discard pile | What has been popped or bombed this blind: out of play until the next blind |
| Discarded cards | Bubbles cleared by a Bomb (a Magnet discards nothing) |
| Cards remaining in deck | Cards in the draw pile |
| Full deck | Every card you own: board, draw pile and discard pile (52 at the start) |
| Card drawn to hand | Bubble dropped onto the board |
| Dollars, shop, rerolls, boosters, tags, skips, stakes | Unchanged |

## 4. How it meets the four house rules

**Look and sound.** Micatro's table (`micatro/css/micatro.css`, which brings the kit) plus `bubblebop/css/bubblebop.css`.
Jokers, consumables and vouchers are drawn with Micatro's own card art and tooltips. Bubbles are drawn on a canvas
that sits on the page's solid background (not the fixed felt), and the page is added to `site_ui_gamebg_test`. Every
button clicks through Micatro's `js/ui/sound.js`; pops, falls and score ticks use its sounds. No music.

**Controls: keyboard, controller and touch.** One `startInput({ pad: true })` from `/site/input.js`, exposed as
`window.__bubblebopInput`. Drawing a path has to feel right on all three, so each gets its own way of doing the same
thing, and a path is never played by accident:
- *Touch*: drag across bubbles. Each bubble's hit area is a circle of 70% of its cell, so a diagonal drag does not
  clip the bubbles beside it. Dragging back onto the previous bubble takes the last one off. Lifting the finger keeps
  the path selected and shows the hand and its score; a **Pop** button (or a tap on the last bubble) plays it. Tapping
  bubbles one at a time builds the same path. Portrait: board on top, jokers above it, buttons under it. Landscape:
  board on the left, panel on the right.
- *Controller*: the stick or d-pad moves a cursor over the board (the 8 directions, so diagonals are one push). **A**
  adds the bubble under the cursor when it touches the end of the path; holding **A** and moving draws as you go.
  **B** takes the last bubble off (held: clears the path). **X** pops the chain. **Y** switches tool (off, Magnet,
  Bomb). **L / R** step through jokers and consumables; **Start** is the menu.
- *Keyboard*: the same on arrows / WASD with Z, X, C, V, Q, E and Enter, with the labels from `keyLabel`. Two arrow
  keys pressed together move diagonally. The mouse works as touch does.
- The Games switcher (top bar), `window.mpLeaveGuard` while a run is in progress.

**Stars.** Bubblebop counts nothing on the device. A signed-in run starts on a seed from the server (`stars-seed`);
when it ends, or is abandoned, the page sends the seed and the actions (`stars-earn`, game `bubblebop`), the server
**replays the run with the game's own engine** and pays the account. A typed or linked seed is practice. A guest is
told what the run was worth and to sign in. The payout (owner, 2026-12-11): 3 stars per blind beaten and 28 more for
winning, 100 for a whole run.

**Watch, replay, clip, bet.**
- *Live*: `bubblebop/js/net.js` over Micatro's channel; `publish-bubblebop` / `bubblebop-state`. The snapshot is the
  engine's `view()`: the board, the chain being drawn, the score, jokers, the shop. The draw pile's order is never in
  it.
- *Replay*: a recipe, `<seed>.<actions>`, replayed by the engine at `/bubblebop/?replay=`. Kept on the device and
  listed in the site's replay library.
- *Clips*: the viewer reads `&t=` and offers "Copy link to this moment".
- *Bets*: `run` is the seed, `prog` is the ante, `res` is win (ante 8 boss beaten) or lose. Betting closes when the
  run reaches ante 2 (`server/bets.mjs` `MARK`).

## 5. Reusing Micatro

Micatro is a port of Balatro's own engine: its data (`P_CENTERS`: 150 jokers, 22 tarots, 12 planets, 18 spectrals,
32 vouchers, the blinds, tags, the hand table, the text), its poker-hand evaluator, and its scoring pipeline, in which
every joker is a `calculate` function called with a context (the played cards, the scoring cards, the cards held in
hand, the deck).

The plan is to **run Bubblebop on that engine rather than copy it**:
- Bubblebop keeps the board (which card is in which cell, the fall, the refill) and the tools. That is new code:
  `bubblebop/js/board.js`, pure and seeded.
- To score a chain it hands Micatro's engine the same things a Balatro hand has: the chain as the played cards (in
  path order), the ring as the cards held in hand, the draw pile as the deck, the discard pile as the discard pile.
  Micatro's scoring then runs unchanged, so a joker marked "Same" below needs no code at all.
- "Mapped" and "Reworked" jokers are overrides registered through Micatro's existing mod hooks (`smods.js`), as its
  Pokermon jokers are, living in `bubblebop/js/jokers/`. An override sees the board (positions, path shape, what a
  Bomb cleared) through an extra field of the context.
- Micatro's rules are versioned for replays (`magepunk-micatro-versioned-rules`). Bubblebop records the Micatro rules
  revision in its recipe, so an old replay still plays as it was.

Stage 1 begins by proving this: score one chain through Micatro's engine from node. If the engine turns out to
assume its own table too deeply for that, the fallback is to import its data, hand evaluator and joker `calculate`
functions directly and write a small scoring loop around them. Either way nothing is copied.

## 6. The 150 jokers

**111 are the same** (they read the popped chain as Balatro reads the played hand), **25 are mapped** by the
glossary, and **14 are reworked** for the grid. Balatro's text is Micatro's own.

| # | Joker | Rarity | Balatro | Bubblebop | Kind |
|---|---|---|---|---|---|
| 1 | Joker | Common | +4 Mult | Unchanged | Same |
| 2 | Greedy Joker | Common | Played cards with Diamond suit give +3 Mult when scored | Unchanged | Same |
| 3 | Lusty Joker | Common | Played cards with Heart suit give +3 Mult when scored | Unchanged | Same |
| 4 | Wrathful Joker | Common | Played cards with Spade suit give +3 Mult when scored | Unchanged | Same |
| 5 | Gluttonous Joker | Common | Played cards with Club suit give +3 Mult when scored | Unchanged | Same |
| 6 | Jolly Joker | Common | +8 Mult if played hand contains a Pair | Unchanged | Same |
| 7 | Zany Joker | Common | +12 Mult if played hand contains a Three of a Kind | Unchanged | Same |
| 8 | Mad Joker | Common | +10 Mult if played hand contains a Two Pair | Unchanged | Same |
| 9 | Crazy Joker | Common | +12 Mult if played hand contains a Straight | Unchanged | Same |
| 10 | Droll Joker | Common | +10 Mult if played hand contains a Flush | Unchanged | Same |
| 11 | Sly Joker | Common | +50 Chips if played hand contains a Pair | Unchanged | Same |
| 12 | Wily Joker | Common | +100 Chips if played hand contains a Three of a Kind | Unchanged | Same |
| 13 | Clever Joker | Common | +80 Chips if played hand contains a Two Pair | Unchanged | Same |
| 14 | Devious Joker | Common | +100 Chips if played hand contains a Straight | Unchanged | Same |
| 15 | Crafty Joker | Common | +80 Chips if played hand contains a Flush | Unchanged | Same |
| 16 | Half Joker | Common | +20 Mult if played hand contains 3 or fewer cards | +20 Mult if the chain has 3 or fewer bubbles | Mapped |
| 17 | Joker Stencil | Uncommon | X1 Mult for each empty Joker slot Joker Stencil included | X1 Mult for each empty Joker slot (Joker Stencil included) | Mapped |
| 18 | Four Fingers | Uncommon | All Flushes and Straights can be made with 4 cards | Flushes and Straights can be made with 4 bubbles, so a 4-chain can be a Flush or Straight and a 5-chain can carry one spare | Reworked |
| 19 | Mime | Uncommon | Retrigger all card held in hand abilities | Retrigger every ring ability (Steel bubbles and the ring jokers: Baron, Shoot the Moon, Raised Fist, Reserved Parking) | Mapped |
| 20 | Credit Card | Common | Go up to -$20 in debt | Unchanged | Same |
| 21 | Ceremonial Dagger | Uncommon | When Blind is selected, destroy Joker to the right and permanently add double its sell value to this Mult | Unchanged | Same |
| 22 | Banner | Common | +30 Chips for each remaining discard | +30 Chips for each Bomb you have left | Mapped |
| 23 | Mystic Summit | Common | +15 Mult when 0 discards remaining | +15 Mult when you have no Bomb left | Mapped |
| 24 | Marble Joker | Uncommon | Adds one Stone card to deck when Blind is selected | Adds one Stone bubble to your deck when a Blind is selected. A Stone bubble has no rank or suit, may sit anywhere in a path, and always scores | Reworked |
| 25 | Loyalty Card | Uncommon | X4 Mult every 6 hands played 5 remaining | Unchanged | Same |
| 26 | 8 Ball | Common | 1 in 4 chance for each played 8 to create a Tarot card when scored (Must have room) | Unchanged | Same |
| 27 | Misprint | Common | +0 to +23 Mult (random each hand) | Unchanged | Same |
| 28 | Dusk | Uncommon | Retrigger all played cards in final hand of round | Unchanged | Same |
| 29 | Raised Fist | Common | Adds double the rank of lowest ranked card held in hand to Mult | Adds double the rank of the lowest-ranked bubble in the ring to Mult | Mapped |
| 30 | Chaos the Clown | Common | 1 free Reroll per shop | Unchanged | Same |
| 31 | Fibonacci | Uncommon | Each played Ace, 2, 3, 5, or 8 gives +8 Mult when scored | Unchanged | Same |
| 32 | Steel Joker | Uncommon | Gives X0.2 Mult for each Steel Card in your full deck | Unchanged | Same |
| 33 | Scary Face | Common | Played face cards give +30 Chips when scored | Unchanged | Same |
| 34 | Abstract Joker | Common | +3 Mult for each Joker card | Unchanged | Same |
| 35 | Delayed Gratification | Common | Earn $2 per discard if no discards are used by end of the round | Earn $2 per Bomb if no Bomb was used by the end of the round | Mapped |
| 36 | Hack | Uncommon | Retrigger each played 2, 3, 4, or 5 | Unchanged | Same |
| 37 | Pareidolia | Uncommon | All cards are considered face cards | Unchanged | Same |
| 38 | Gros Michel | Common | +15 Mult 1 in 6 chance this card is destroyed at end of round | Unchanged | Same |
| 39 | Even Steven | Common | Played cards with even rank give +4 Mult when scored (10, 8, 6, 4, 2) | Unchanged | Same |
| 40 | Odd Todd | Common | Played cards with odd rank give +31 Chips when scored (A, 9, 7, 5, 3) | Unchanged | Same |
| 41 | Scholar | Common | Played Aces give +20 Chips and +4 Mult when scored | Unchanged | Same |
| 42 | Business Card | Common | Played face cards have a 1 in 2 chance to give $2 when scored | Unchanged | Same |
| 43 | Supernova | Common | Adds the number of times poker hand has been played this run to Mult | Unchanged | Same |
| 44 | Ride the Bus | Common | This Joker gains +1 Mult per consecutive hand played without a scoring face card | Unchanged | Same |
| 45 | Space Joker | Uncommon | 1 in 4 chance to upgrade level of played poker hand | Unchanged | Same |
| 46 | Egg | Common | Gains $3 of sell value at end of round | Unchanged | Same |
| 47 | Burglar | Uncommon | When Blind is selected, gain +3 Hands and lose all discards | When a Blind is selected, gain +3 Hands and lose all Bombs | Mapped |
| 48 | Blackboard | Uncommon | X3 Mult if all cards held in hand are Spades or Clubs | X3 Mult if no Heart or Diamond touches the chain side by side (diagonal touches do not count). Chains along a wall or the floor have fewer neighbours to worry about | Reworked |
| 49 | Runner | Common | Gains +15 Chips if played hand contains a Straight | Gains +15 Chips if the chain contains a Straight, or +30 Chips if the path is also a straight line (a row, a column or a diagonal) | Reworked |
| 50 | Ice Cream | Common | +100 Chips -5 Chips for every hand played | +100 Chips, -5 Chips for every hand played | Mapped |
| 51 | DNA | Rare | If first hand of round has only 1 card, add a permanent copy to deck and draw it to hand | If the first chain of the round is a single bubble, add a permanent copy of it to your deck and drop the copy into that column | Reworked |
| 52 | Splash | Common | Every played card counts in scoring | Every bubble in the chain counts in scoring (of a chain longer than 5, from Juggler or Turtle Bean, the best 5 name the hand and every bubble scores in full) | Reworked |
| 53 | Blue Joker | Common | +2 Chips for each remaining card in deck | +2 Chips for each bubble on the board (98 on a full board, falling as the board empties over a blind, as Balatro's falls as the deck is drawn) | Reworked |
| 54 | Sixth Sense | Uncommon | If first hand of round is a single 6, destroy it and create a Spectral card (Must have room) | Unchanged | Same |
| 55 | Constellation | Uncommon | This Joker gains X0.1 Mult every time a Planet card is used | Unchanged | Same |
| 56 | Hiker | Uncommon | Every played card permanently gains +5 Chips when scored | Unchanged | Same |
| 57 | Faceless Joker | Common | Earn $5 if 3 or more face cards are discarded at the same time | Earn $5 if one Bomb clears 3 or more face bubbles | Mapped |
| 58 | Green Joker | Common | +1 Mult per hand played -1 Mult per discard | +1 Mult per hand played, -1 Mult per Bomb used | Mapped |
| 59 | Superposition | Common | Create a Tarot card if poker hand contains an Ace and a Straight (Must have room) | Unchanged | Same |
| 60 | To Do List | Common | Earn $4 if poker hand is a High Card, poker hand changes at end of round | Unchanged | Same |
| 61 | Cavendish | Common | X3 Mult 1 in 1000 chance this card is destroyed at end of round | Unchanged | Same |
| 62 | Card Sharp | Uncommon | X3 Mult if played poker hand has already been played this round | Unchanged | Same |
| 63 | Red Card | Common | This Joker gains +3 Mult when any Booster Pack is skipped | Unchanged | Same |
| 64 | Madness | Uncommon | When Small Blind or Big Blind is selected, gain X0.5 Mult and destroy a random Joker | Unchanged | Same |
| 65 | Square Joker | Common | This Joker gains +4 Chips if played hand has exactly 4 cards | Gains +4 Chips if the chain has exactly 4 bubbles, or +8 Chips if those 4 form a 2x2 square | Reworked |
| 66 | Seance | Uncommon | If poker hand is a Straight Flush, create a random Spectral card (Must have room) | Unchanged | Same |
| 67 | Riff-raff | Common | When Blind is selected, create 2 Common Jokers (Must have room) | Unchanged | Same |
| 68 | Vampire | Uncommon | This Joker gains X0.1 Mult per scoring Enhanced card played, removes card Enhancement | Unchanged | Same |
| 69 | Shortcut | Uncommon | Allows Straights to be made with gaps of 1 rank (ex: 10 8 6 5 3) | Straights can be made with gaps of 1 rank, and once per chain your path may jump over one bubble in a straight line | Reworked |
| 70 | Hologram | Uncommon | This Joker gains X0.25 Mult every time a playing card is added to your deck | Unchanged | Same |
| 71 | Vagabond | Rare | Create a Tarot card if hand is played with $4 or less | Unchanged | Same |
| 72 | Baron | Rare | Each King held in hand gives X1.5 Mult | Each King in the ring gives X1.5 Mult | Mapped |
| 73 | Cloud 9 | Uncommon | Earn $1 for each 9 in your full deck at end of round | Unchanged | Same |
| 74 | Rocket | Uncommon | Earn $1 at end of round Payout increases by $2 when Boss Blind is defeated | Unchanged | Same |
| 75 | Obelisk | Rare | This Joker gains X0.2 Mult per consecutive hand played without playing your most played poker hand | Unchanged | Same |
| 76 | Midas Mask | Uncommon | All played face cards become Gold cards when scored | Unchanged | Same |
| 77 | Luchador | Uncommon | Sell this card to disable the current Boss Blind | Unchanged | Same |
| 78 | Photograph | Common | First played face card gives X2 Mult when scored | The first face bubble along your PATH gives X2 Mult when scored | Reworked |
| 79 | Gift Card | Uncommon | Add $1 of sell value to every Joker and Consumable card at end of round | Unchanged | Same |
| 80 | Turtle Bean | Uncommon | +5 hand size, reduces by 1 every round | +5 chain length (chains of up to 10, the best 5 score), reduced by 1 every round | Mapped |
| 81 | Erosion | Uncommon | +4 Mult for each card below the starting deck size in your full deck | Unchanged | Same |
| 82 | Reserved Parking | Common | Each face card held in hand has a 1 in 2 chance to give $1 | Each face bubble in the ring has a 1 in 2 chance to give $1 | Mapped |
| 83 | Mail-In Rebate | Common | Earn $5 for each discarded [rank]; the rank changes every round | Earn $5 for each [rank] bubble a Bomb clears; the rank changes every round | Mapped |
| 84 | To the Moon | Uncommon | Earn an extra $1 of interest for every $5 you have at end of round | Unchanged | Same |
| 85 | Hallucination | Common | 1 in 2 chance to create a Tarot card when any Booster Pack is opened | Unchanged | Same |
| 86 | Fortune Teller | Common | +1 Mult per Tarot card used this run | Unchanged | Same |
| 87 | Juggler | Common | +1 hand size | +1 chain length (chains of up to 6, the best 5 score) | Mapped |
| 88 | Drunkard | Common | +1 discard each round | +1 Bomb each round | Mapped |
| 89 | Stone Joker | Uncommon | Gives +25 Chips for each Stone Card in your full deck | Unchanged | Same |
| 90 | Golden Joker | Common | Earn $4 at end of round | Unchanged | Same |
| 91 | Lucky Cat | Uncommon | Gains X0.25 Mult every time a Lucky card successfully triggers | Unchanged | Same |
| 92 | Baseball Card | Rare | Uncommon Jokers each give X1.5 Mult | Unchanged | Same |
| 93 | Bull | Uncommon | +2 Chips for each $1 you have | Unchanged | Same |
| 94 | Diet Cola | Uncommon | Sell this card to create a free Double Tag | Unchanged | Same |
| 95 | Trading Card | Uncommon | If first discard of round has only 1 card, destroy it and earn $3 | The first Bomb of each round destroys its centre bubble (gone from your deck) and you earn $3 | Reworked |
| 96 | Flash Card | Uncommon | This Joker gains +2 Mult per reroll in the shop | Unchanged | Same |
| 97 | Popcorn | Common | +20 Mult -4 Mult per round played | Unchanged | Same |
| 98 | Spare Trousers | Uncommon | This Joker gains +2 Mult if played hand contains a Two Pair | Unchanged | Same |
| 99 | Ancient Joker | Rare | Each played card with [suit] gives X1.5 Mult when scored; the suit changes at end of round | Unchanged | Same |
| 100 | Ramen | Uncommon | X2 Mult, loses X0.01 Mult per card discarded | X2 Mult, loses X0.01 Mult per bubble cleared by a Bomb | Mapped |
| 101 | Walkie Talkie | Common | Each played 10 or 4 gives +10 Chips and +4 Mult when scored | Unchanged | Same |
| 102 | Seltzer | Uncommon | Retrigger all cards played for the next 10 hands | Unchanged | Same |
| 103 | Castle | Uncommon | Gains +3 Chips per discarded [suit] card; the suit changes every round | Gains +3 Chips per [suit] bubble cleared by a Bomb; the suit changes every round | Mapped |
| 104 | Smiley Face | Common | Played face cards give +5 Mult when scored | Unchanged | Same |
| 105 | Campfire | Rare | This Joker gains X0.25 Mult for each card sold, resets when Boss Blind is defeated | Unchanged | Same |
| 106 | Golden Ticket | Common | Played Gold cards earn $4 when scored | Unchanged | Same |
| 107 | Mr. Bones | Uncommon | Prevents Death if chips scored are at least 25% of required chips self destructs | Unchanged | Same |
| 108 | Acrobat | Uncommon | X3 Mult on final hand of round | Unchanged | Same |
| 109 | Sock and Buskin | Uncommon | Retrigger all played face cards | Unchanged | Same |
| 110 | Swashbuckler | Common | Adds the sell value of all other owned Jokers to Mult | Unchanged | Same |
| 111 | Troubadour | Uncommon | +2 hand size, -1 hand each round | +2 chain length (chains of up to 7), -1 hand each round | Mapped |
| 112 | Certificate | Uncommon | When round begins, add a random playing card with a random seal to your hand | When the round begins, a random card with a random seal is added to your deck and dropped onto the board | Reworked |
| 113 | Smeared Joker | Uncommon | Hearts and Diamonds count as the same suit, Spades and Clubs count as the same suit | Unchanged | Same |
| 114 | Throwback | Uncommon | X0.25 Mult for each Blind skipped this run | Unchanged | Same |
| 115 | Hanging Chad | Common | Retrigger first played card used in scoring 2 additional times | Retrigger the first scoring bubble of your PATH 2 additional times: where you start the path decides which one | Reworked |
| 116 | Rough Gem | Uncommon | Played cards with Diamond suit earn $1 when scored | Unchanged | Same |
| 117 | Bloodstone | Uncommon | 1 in 2 chance for played cards with Heart suit to give X1.5 Mult when scored | Unchanged | Same |
| 118 | Arrowhead | Uncommon | Played cards with Spade suit give +50 Chips when scored | Unchanged | Same |
| 119 | Onyx Agate | Uncommon | Played cards with Club suit give +7 Mult when scored | Unchanged | Same |
| 120 | Glass Joker | Uncommon | Gains X0.75 Mult for every Glass Card that is destroyed | Unchanged | Same |
| 121 | Showman | Uncommon | Joker, Tarot, Planet, and Spectral cards may appear multiple times | Unchanged | Same |
| 122 | Flower Pot | Uncommon | X3 Mult if poker hand contains a Diamond card, Club card, Heart card, and Spade card | Unchanged | Same |
| 123 | Blueprint | Rare | Copies ability of Joker to the right | Unchanged | Same |
| 124 | Wee Joker | Rare | This Joker gains +8 Chips when each played 2 is scored | Unchanged | Same |
| 125 | Merry Andy | Uncommon | +3 discards each round, -1 hand size | +3 Bombs each round, -1 chain length (chains of up to 4: no 5-card hands) | Mapped |
| 126 | Oops! All 6s | Uncommon | Doubles all listed probabilities (ex: 1 in 3 -> 2 in 3) | Unchanged | Same |
| 127 | The Idol | Uncommon | Each played [rank] of [suit] gives X2 Mult when scored; the card changes every round | Unchanged | Same |
| 128 | Seeing Double | Uncommon | X2 Mult if played hand has a scoring Club card and a scoring card of any other suit | Unchanged | Same |
| 129 | Matador | Uncommon | Earn $8 if played hand triggers the Boss Blind ability | Unchanged | Same |
| 130 | Hit the Road | Rare | This Joker gains X0.5 Mult for every Jack discarded this round | Gains X0.5 Mult for every Jack cleared by a Bomb this round | Mapped |
| 131 | The Duo | Rare | X2 Mult if played hand contains a Pair | Unchanged | Same |
| 132 | The Trio | Rare | X3 Mult if played hand contains a Three of a Kind | Unchanged | Same |
| 133 | The Family | Rare | X4 Mult if played hand contains a Four of a Kind | Unchanged | Same |
| 134 | The Order | Rare | X3 Mult if played hand contains a Straight | Unchanged | Same |
| 135 | The Tribe | Rare | X2 Mult if played hand contains a Flush | Unchanged | Same |
| 136 | Stuntman | Rare | +250 Chips, -2 hand size | +250 Chips, -2 chain length (a chain is never under 4) | Mapped |
| 137 | Invisible Joker | Rare | After 2 rounds, sell this card to Duplicate a random Joker | Unchanged | Same |
| 138 | Brainstorm | Rare | Copies the ability of leftmost Joker | Unchanged | Same |
| 139 | Satellite | Uncommon | Earn $1 at end of round per unique Planet card used this run | Unchanged | Same |
| 140 | Shoot the Moon | Common | Each Queen held in hand gives +13 Mult | Each Queen in the ring gives +13 Mult | Mapped |
| 141 | Driver's License | Rare | X3 Mult if you have at least 16 Enhanced cards in your full deck | Unchanged | Same |
| 142 | Cartomancer | Uncommon | Create a Tarot card when Blind is selected (Must have room) | Unchanged | Same |
| 143 | Astronomer | Uncommon | All Planet cards and Celestial Packs in the shop are free | Unchanged | Same |
| 144 | Burnt Joker | Rare | Upgrade the level of the first discarded poker hand each round | The first Bomb each round upgrades the level of the best poker hand among the bubbles it clears | Reworked |
| 145 | Bootstraps | Uncommon | +2 Mult for every $5 you have | Unchanged | Same |
| 146 | Caino | Legendary | This Joker gains X1 Mult when a face card is destroyed | Unchanged | Same |
| 147 | Triboulet | Legendary | Played Kings and Queens each give X2 Mult when scored | Unchanged | Same |
| 148 | Yorick | Legendary | This Joker gains X1 Mult every 23 [23] cards discarded | Gains X1 Mult every 23 bubbles cleared by Bombs | Mapped |
| 149 | Chicot | Legendary | Disables effect of every Boss Blind | Unchanged | Same |
| 150 | Perkeo | Legendary | Creates a Negative copy of 1 random consumable card in your possession at the end of the shop | Unchanged | Same |

Notes on the table:
- With diagonal paths and a board of 49 to choose from, the hand-type jokers (Jolly to Crafty, The Duo to The Tribe)
  fire far more often than in Balatro. They are left as they are for now and tuned with the blind targets, not by
  rewriting them.
- Ring jokers scale with how many bubbles touch a chain, so a chain in the open has a bigger ring than one in a
  corner. That is intended: it is the grid's version of deciding what to keep in hand.
- Chain length below 5 (Stuntman, Merry Andy) removes whole hand types. The owner chose this meaning of hand size;
  if it plays as too harsh, the first thing to try is a floor of 4.

## 7. Consumables and vouchers (stages 3 and 4)

All 22 tarots, 12 planets, 18 spectrals and 32 vouchers come across. Most need only a way to **pick bubbles on the
board** where Balatro picks cards in hand.

- **Planets**: unchanged (level up a poker hand).
- **Tarots that change cards** (The Magician, Empress, Hierophant, Lovers, Chariot, Justice, Devil, Tower, Strength,
  Death, Hanged Man, the four suit tarots): you pick the bubbles on the board, as many as the tarot says; they need not
  touch. Death turns the 1st bubble picked into a copy of the 2nd (Balatro: the left card into the right card). They
  are used during a blind. An Arcana or Spectral pack deals **one row of 7 bubbles** to use its cards on (owner,
  2026-12-11: "49 is way too many"; as Balatro draws a hand), which goes back into the deck when the pack closes. A
  spectral that acts on "the cards in your hand" acts on that whole row.
- **Tarots that do not touch cards** (Fool, High Priestess, Emperor, Hermit, Wheel of Fortune, Temperance, Judgement):
  unchanged.
- **Spectrals**: the ones that pick a card (Talisman, Deja Vu, Trance, Medium, Cryptid, Aura) pick a bubble. The ones
  that hit "cards in hand" (Familiar, Grim, Incantation, Sigil, Ouija, Immolate) act on a random 3 x 3 of the
  board. Ouija and Ectoplasm's "-1 hand size" is -1 chain length. Ankh, Hex, Wraith, Soul, Black
  Hole: unchanged.
- **Enhancements, editions and seals on bubbles**: Bonus, Mult, Wild, Glass, Stone, Gold, Lucky, Foil, Holographic,
  Polychrome, Red and Gold seals work as written. **Steel** and a held **Gold** card act from the ring. A **Blue
  seal** makes its planet if the bubble is in the ring of the round's last chain. A **Purple seal** makes a tarot when
  a Bomb clears the bubble.
- **Vouchers**: the shop ones (Overstock, Clearance Sale, Hone, Reroll Surplus, Crystal Ball, Telescope, Tarot and
  Planet Merchant, Seed Money, Magic Trick, Hieroglyph, Director's Cut, Blank, Antimatter and their upgrades) are
  unchanged. **Grabber / Nacho Tong**: +1 hand each round. **Wasteful / Recyclomancy**: +1 Bomb each round.
  **Paint Brush / Palette**: +1 chain length. **Petroglyph**: -1 ante, -1 Bomb each round.
- **Boss blinds** use the same glossary: The Hook discards 2 random ring bubbles per chain; The Manacle is -1 chain
  length; The Water starts with 0 tool charges; The Psychic needs a chain of exactly 5; suit and face debuffs apply
  to bubbles. A ring bubble that a boss discards (The Hook) is gone for the blind, like a popped one.
- **Face-down bubbles** (owner, 2026-12-11): The House turns the whole first board face-down, The Mark every Jack,
  Queen and King, The Fish the bubbles that drop in after a chain, The Wheel 1 bubble in 7. A face-down bubble can go
  in a path, be swapped and be bombed; what it is shows when it pops. A path through one names no hand until then.
- **The Serpent is left out** (owner, 2026-12-11): Bubblebop never rolls it.
- **The House is left out** (owner, 2026-12-11: "get rid of the house"): from rules revision 12 it is never rolled.
  The Mark, The Fish and The Wheel still turn bubbles face-down.

## 7b. The inventory (owner, 2026-12-11)

"In the OG version of this game there was an inventory not just a bomb and magnet button. Selecting the bomb turned
your cursor into a bomb. Same with magnet. I want it structured this way so I can add more single use items to the
inventory over time with new designs. However many bombs or magnets you have should be replenished each blind."

- **Items**: each has its own stock, refilled at every blind. A run starts with **1 Bomb and 2 Magnets**.
- **The page**: a row of item slots under the board, each with its picture and how many are left. Picking a slot makes
  the cursor that item (with a mouse, the pointer is its picture and a Bomb shows the 3 x 3 it would clear); the keys
  and a pad step through the slots with one button. Pop and Undo stay beside the slots.
- **The Bomb is the discard**: the bubbles a Bomb clears are the cards discarded, Bombs in stock are Balatro's discards
  left, "+1 discard each round" is +1 Bomb each blind, The Water leaves no Bombs. The Magnet, and any item to come,
  is never a discard. (Before this the two shared one pool of 3 "tool charges".)
- **The shop** sells an item **for the next blind only ($1)** and an item **to keep for the run ($5)**, each of a kind
  the seed picks; they replace the old "+1 tool charge" offer.
- **A new item** is one entry in `ITEMS` (bubblebop/js/engine.js: its name, starting stock, how many bubbles it takes,
  its prices), its action in the engine, and its picture in the page's `ITEM_ART`.

## 7c. The decks (owner, 2026-12-11)

From rules revision 15 a run is played on a deck, picked on the menu (`Deck: ...`). The owner's calls:

- **Balatro's fifteen decks**, all open from the start. Micatro's own Back applies each; on the board "+1 discard" is +1
  Bomb and "+1 hand size" is +1 chain length (Red: 2 Bombs; Painted: a chain of up to 7; Abandoned: 40 cards, so the
  board is dealt with gaps).
- **The default is the Red Deck**, and there is no plain deck: a default run has 2 Bombs from revision 15 on.
- **A run on one of Balatro's decks earns stars** (the server replays it on that deck). A mod's deck may be picked only
  while its mod is on, so that run is practice like any modded run.
- The pick is kept on the account with the Mods menu (`bbprefs:<user>`, `deck`). A run's record names its deck when it is
  not the Red Deck: by its place in `DECKS` (engine.js; fixed, append only), or by its mod's place and its place among
  that mod's decks.
- Tests: `bubblebop_decks_test`, `bubblebop_decks_ui_test`, `starpay_server_test`.

## 7d. Micatro's table (owner, 2026-12-11)

"It looks a lot worse than Micatro in terms of UI & menus I want you to make it basically identical. I couldn't even see my
jokers. I need to be able to re order them & sell them. I need a whole shop scene just like Micatro not a menu."

- The play screen is Micatro's own table (`bubblebop/js/table.js` mounts `micatro/js/ui/board.js`): the HUD (blind, round
  score, the hand's Chips x Mult, Hands, **Bombs** in the Discards place, money, ante, round, Run Info, Options), the jokers
  row (drag to reorder, tap for Sell), the card slots (tap for Use / Sell), the blind choice (Select, Skip Blind, Reroll
  Boss), the cash-out, the **shop scene** (Next Round, Reroll, the shelf's cards, voucher and packs), the packs and the
  Pages screen. The engine hands the page Micatro's own view of the run (`view().table`, engine.js `tableView`; a card
  whose words differ on the board says the board's) and each action's UI events (`act().ui`): ui/player.js plays them, so
  a chain scores as a hand does in Micatro (its cards rise from the board into the play row).
- The board of bubbles is drawn where the hand would be, each bubble one of Micatro's card faces; under it, in the
  Play Hand / Sort / Discard row: **Pop Hand**, the items (Magnet and any later ones) with Undo, and the **Bomb**.
  The box of items, in play and beside the shop, is called the **Inventory**, never "Items" (owner, 2026-12-12: the
  Pokermon mod has an Item type of consumable).
- The bubbles (owner, 2026-12-12: "from a random web game demo to a triple A game"): each a glossy sphere in its suit's
  colour (hearts red, diamonds orange, spades blue, clubs green), lit from the top left, with a soap film at its edge, a
  shadow on the table, and a gentle float out of step with its neighbours. Gold, Steel, Glass, Stone and Wild are its
  material; Bonus, Mult and Lucky a ring round it; each named on a tag. An edition is plain to see (owner, 2026-12-12: "the
  holo/foil/polychrome effects don't seem to be noticeable") and is **Micatro's own shader** (same day: "Can you use the
  same shaders on them from Micatro?"): `micatro/js/ui/gl.js` CardFX runs its foil, holo or polychrome pass over the
  bubble's body into a canvas under its gloss and rank, each frame (table.js `edAttach`). Without WebGL, CSS stand-ins: a
  silver-blue sheen, a drifting rainbow, a flowing rainbow with a turning rim (`bubblebop_editions_look_test` measures it). A
  seal a gem on its rim. A bubble in the path rises and glows its own colour; **nothing round the path
  lights up** (owner, 2026-12-12: "I don't like the bubbles around the selected bubble lighting up"). A popped or bombed
  bubble bursts (a flash, a ring, a spray of drops) and its card comes out of the burst. Reduced motion: no movement.
- **Foresight** (Pokermon's "+N Foresight"; owner, 2026-12-12): the Foreseen cards are the top of the draw pile, scored
  like cards held in hand, as in Micatro, but with 49 of 52 cards on the board that pile is 3 cards at most and empty
  after the first chain. The owner's ruling: popped cards "return", **for Foresight only**. From rules revision 16, past
  the end of the draw pile the Foreseen cards go on into the discard pile (popped and bombed cards), in an order fixed by
  the seed and each card's number (engine.js `foresightOn`); the board never refills from them. A **labelled panel**:
  "Foresight N" over the Foreseen cards above the deck; on a phone held upright (where Micatro would lay the cards on the
  board) a chip in the row over the board, the cards as small tokens. Test: `bubblebop_foresight_test`.
- **Unlimited Energy** (owner, 2026-12-12: "the energy limit voucher needs to not show up if energy is set to infinite";
  for Bubblebop, "Add the setting"): an "∞ Energy" switch on Pokermon's row of the Mods menu (kept on the account), which
  begins a run with Pokermon's own `unlimited_energy` option: no Energy limit, and Energy Search and Energy Research never
  offered (their `in_pool`, as in Micatro). Rules revision 17; the record's switches carry it (bit 8). Test:
  `bubblebop_energy_test`.
- **The joker audit** (owner, 2026-12-12: "make sure all the jokers work correctly in Bubblebop ... no part of their effects are
  failing"): `tools/bubblebop_joker_audit.mjs` holds each joker through runs of Micatro and of Bubblebop and reports what acts in
  Micatro and never on the board; each lead is checked by hand (Plans/BUBBLEBOP_JOKER_AUDIT.md). Rulings, rules revision 18:
  the round's first deal is read from the board's **bottom row of 7** (Castform's forecast and the weather readers: the whole
  board would always be Sunny); **Magmar**: the round's first Bomb destroys its centre bubble and Magmar gains its Mult;
  **Seviper**: a chain of exactly 3 or a Bomb in a corner gives +1 chain length; **Shedinja**: only the bubbles beside the chain,
  side by side, are held for it. Cards drawn stay as ruled (only bubbles that drop in). Test: `bubblebop_joker_audit_test`.
- **Cerulean Bell** (owner, 2026-12-25: "Chain must include it"): one random bubble rings (a bell on it, a blue ring round it)
  and every chain must pass through it, anywhere along the path; a chain that misses it cannot be popped and costs nothing.
  After each chain another bubble rings. Bombs and Magnets work anywhere: a Magnet moves the ringing bubble, a Bomb that
  clears it makes another ring. Rules revision 19 (before, the blind had no rule on the board). Test: `bubblebop_bell_test`.
- **Buy & Use** (owner, 2026-12-26) is Micatro's own, one action: the card is used as it is bought and never takes a card
  slot, so it works with the slots full. A card used on bubbles is not bought by it (Buy it, and use it during a blind).
  Rules revision 20; a run begun before still buys into a slot, then uses it. Tests: `bubblebop_planets_test`,
  `bubblebop_cards_ui_test`.
- A path drawn is joined bubble to bubble by a line under the bubbles (white edged in blue; it shows in the gaps, longest
  on a diagonal).
- The inventory's own shop offers (an item for the next blind, one to keep) sit beside the shop panel, above the deck's
  pile (under the panel on a phone held upright).
- A tarot that changes cards: tap it, Use, then pick its bubbles on the board (Use / Cancel in the board's row). A mod's
  card used while a path is drawn acts on the path's bubbles (Micatro's selected cards).
- Keys and a controller: during a blind the board's cursor; PREV (Q, L) hands the keys to Micatro's reticle over the
  jokers and cards and back; outside a blind Micatro's reticle throughout (`micatro/js/ui/pad.js`, which takes a `gate`).
  Start / Enter: Micatro's pause menu.
- The menu screen, the end of a run, replays and watching stay the shell's (`site/solorun.js`, `fullTable`).
- Tests: `bubblebop_ui_test`, `bubblebop_keys_ui_test`, `bubblebop_shop_ui_test`, `bubblebop_cards_ui_test`, `bubblebop_path_line_test` (helpers:
  `bubblebop_ui_lib.mjs`), with the Mods and Deck suites.

## 8. Stages

Each stage is shipped and tested before the next begins; each is one or more PRs cut from main.

1. **The core game.** The board, chains, scoring through Micatro's hand table, antes and blinds, hands, tool charges,
   Magnet and Bomb, a shop, the three control schemes, the page in portrait and landscape, stars paid by the server
   from a replay, live watching, replays, clips, bets, and every registry the rules name. Tests: engine (node), UI,
   guest, replays, spectate e2e, and keyboard-only, controller-only and touch-only play of a whole blind.
   `game_rules_test` passes with no waiver.
2. **Jokers, in batches.** First the 111 that are the same (proving the reuse of Micatro's engine: each is fired by a
   test, not assumed), then the 25 mapped, then the 14 reworked. Each batch adds the jokers to the shop and has a
   test that plays every joker in it. Of the 111, 15 need consumables, booster packs, tags or skipped blinds (8 Ball,
   Sixth Sense, Constellation, Superposition, Red Card, Seance, Vagabond, Hallucination, Fortune Teller, Diet Cola,
   Throwback, Satellite, Cartomancer, Astronomer, Perkeo): they wait for stages 3 and 4, so batch 1 is 96 jokers.
   The batches are in `tools/bubblebop_jokers.mjs`, which writes `bubblebop/js/jokers.js` from the table in section 5.
   Micatro's own shop sells them (its two card slots, its prices, its reroll); the stage 1 offers stay beside them
   until planets arrive.
3. **Consumables**: planets, then tarots (with picking bubbles on all three control schemes), then spectrals, with
   boosters and the enhancements, editions and seals they need.
   Three PRs (owner, 2026-12-11). **Part 1, planets**: the shop's card slots may hold a planet (you hold 2 cards; a
   planet is used from the Jokers dialog), its pack slots hold Celestial and Buffoon packs (a pack opens when bought:
   take from it or skip), and the stage 1 level-up offers are gone. Constellation, Satellite, Astronomer and Red Card
   join the jokers (139 live). **Part 2, tarots**: the shop's card slots may hold a tarot, its pack slots Arcana and
   Standard packs too; picking bubbles for a card works with the mouse, a finger, the keys and a pad. 8 Ball,
   Superposition, Vagabond, Hallucination, Fortune Teller and Cartomancer join the jokers (145 live). **Part 3,
   spectrals**: Spectral packs join the pack slots and deal a board as Arcana packs do. The spectrals that act on
   "the cards in your hand" act on a random 3 x 3 of the board (a bubble the seed picks, and the bubbles round it).
   Sixth Sense, Seance and Perkeo join the jokers (148 live; Diet Cola and Throwback wait for tags and skips).
4. **Vouchers**, and the tags and skips that go with them.
   **Part 1, vouchers**: the shop's voucher is for sale ($10, one an ante); the ones that speak of discards and hand
   size follow the glossary (Wasteful and Recyclomancy: +1 Bomb each round; Paint Brush and Palette: +1 chain length;
   Petroglyph: -1 Bomb); Director's Cut and Retcon reroll the ante's boss from the blind screen; with Magic Trick a
   playing card in the shop joins the deck. **Part 2, tags**: the Small or the Big Blind on offer may be skipped for its
   tag (the boss never). A skipped blind earns no stars but is behind the run. A tag that opens a pack of tarots or
   spectrals opens it on a board to pick from. Throwback and Diet Cola join the jokers: all 150 are in the game.

**Status, 2026-12-11**: the four stages are built and live (rules revision 11): the core game, all 150 jokers, planets,
tarots and spectrals with their packs, vouchers, tags and skipped blinds, and the inventory of section 7b. The bot that
plays whole runs for tuning is `tools/bubblebop_sim.mjs` (`--runs`, `--scale` to try a multiple of every target).

After stage 1 the blind targets are tuned with a bot that plays whole runs (as `tools/runmode-sim.mjs` does for
Lorequest), because diagonal paths change how easy each hand is.

## 9. Open questions for the owner

1. **Blind targets** stay at Balatro's through stage 1 (owner, 2026-12-11), though a run without jokers cannot be won:
   the suites' bot, which always pops the best path, ended 60 runs between antes 2 and 5. They are tuned with a bot once
   the jokers are in; the tuned numbers are put to the owner before they ship.

Answered on 2026-12-11 (second round): face-down bubbles for The House, The Mark and The Fish; The Serpent left out;
a floor of 4 on the longest chain (Stuntman, Merry Andy, The Manacle cannot cut it lower).

Answered on 2026-12-11 and now in section 1: the starting deck (one 52-card deck, on a 7 by 7 grid: the owner changed
both the same day, from 104 cards on 8 by 10), the stage 1 shop (tools, hands and level-ups), the stars (3 a blind,
100 for a win), and the order of work.
