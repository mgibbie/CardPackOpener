# Pokespire: the Spire plan (difficulty, drag to play, a full card and relic set, upgrades)

Owner, 2026-12-15: "I should be able to drag the card to the target. Also the game way too easy if I catch 2 guys and
every enemy encounter stays 1 guy. I want to build a plan to fix this and have similar difficulty level to actual slay
the spire. I also want there to be some equivalent of every slay the spire card & relic in this game, you can use the
items & the moves from pocket enhanced to add this content. I also want to make cards upgradeable like in slay the
spire."

This is a plan only. Nothing in it is built.

## 1. What the owner decided (2026-12-15)

| Question | Answer |
|---|---|
| Which game's list | The FIRST Slay the Spire: a finished, fixed list. |
| How enemy groups grow | They MATCH YOUR TEAM: a normal fight has as many enemies as you have Pokémon. |
| Where equivalents no move covers go | TRAINER CARDS any Pokémon may add (Pocket Enhanced's Items and Supporters). Attack-like ones stay tied to who can learn the move. |
| How hard | The base game tuned to that game's normal difficulty, then 20 HARDER LEVELS unlocked one at a time by winning. |

## 2. Where the game stands today

- **Targets.** A card is played by picking it and then picking the target (a finger picks, then plays). Nothing can be dragged.
- **Enemy groups.** `run.js foesFor`: a normal fight is ONE enemy, with a 35% chance of a second from map 2 on. An elite is one
  enemy. A Gym is one or two. Your team grows to three, each with its own hand and 3 energy, so a full team has three
  times the actions of the fight it walks into.
- **The numbers.** `tools/pokespire_sim.mjs` today: the simple test player wins 93-97% of normal fights and 77-92% of elite
  fights one against one. It still wins only about 27% of whole runs, because it plays badly; a person does far better.
- **Cards.** 882 move cards and 315 ability cards, all from the game's own data. No card can be upgraded. The engine has
  Exhaust and Retain, Strength, Dexterity, Weak, Vulnerable and Frail. It has NO Ethereal, Innate, X cost, curses,
  unplayable status cards, or cards that make other cards.
- **Relics.** 18 badges, 12 key items, 48 held items. That game has about 180.
- **Pocket Enhanced has** 47 Items, 88 Supporters, 28 Pokémon Tools, 14 Stadiums and 1,151 named attacks.

## 3. The rules this plan keeps

- **Not a copy.** The equivalents carry Pokémon names, Pokespire's own numbers and the game's own pictures. No name, card
  text, art, enemy or event of Slay the Spire goes in. What is matched is what a card DOES.
- **A real move first.** Where one of the 882 move cards or 315 abilities already does the job, that IS the equivalent and
  nothing new is made.
- **A buff never lowers a cost** (standing balance rule). So an upgrade here always gives MORE (damage, block, a longer
  condition, a drawback removed), never a cheaper card, even where that game's upgrade makes a card cheaper.
- **No run is reset.** Every rule change is a new rules revision (`RUN_REV`, `combat.js REV`). A run in progress, and
  every saved replay, keeps playing on the revision it began on. The server pays stars by replaying the record, so the
  server's copy changes in the same PR (`[full gate]`).
- **Keyboard, controller and touch** all keep working; dragging is added, nothing is taken away.

## 4. The stages

### S1. Drag a card to its target
- Mouse and finger: press a card, drag it; an arrow runs from the card to the pointer; legal targets light up; let go on
  one to play it. Let go anywhere else and the card returns to the hand.
- A card with no target (a block, a team effect) is played by dragging it up out of the hand past a line.
- Picking then pressing the target still works. Keyboard and controller are unchanged.
- View only: the engine still receives the same "play card X on target Y".
- Test: a real mouse drag and a real finger drag (never a scripted click) onto each kind of target, a drag let go on
  nothing, and the three control schemes alone as before.

### S2. Enemy groups match your team
- Normal fight: enemies = your Pokémon able to fight (1, 2 or 3).
- Elite: a full group of that size, one of them the elite.
- Gym, Elite Four, Champion: their own team, never smaller than yours, the ace as the boss.
- Each enemy keeps aiming its cards at one named Pokémon, as now.
- The total of the group is set by a budget (levels and HP shared out), so three enemies are not three times a lone one.
- Catching a second Pokémon no longer makes the next fight easier by itself. That is the whole point of the stage.
- Measured before and after with the sim at team sizes 1, 2 and 3. Target for this stage only: the win rate of a fight
  is about the same whatever your team size.

### S3. Upgrades
- Every card has one upgraded form, shown with a "+" and its changed numbers in green, as in that game.
- **By rule**, so all 1,197 cards get one without hand work: attacks about +30% damage (at least +2); block +3 or +30%;
  a condition +1; draw +1 on cards that draw 2 or more; a drawback (Exhaust, recoil, self-damage) removed where the
  card's only number is already large. A table of exceptions is hand-written for the cards the rule serves badly.
- **Where:** at a Pokémon Center you choose: heal, OR upgrade one card of one Pokémon (that game's rest or smith). Some
  events and a few relics upgrade cards too.
- An evolved or caught Pokémon keeps its upgrades. Enemy decks are not upgraded at base difficulty.
- The picture of the upgrade (card flips, numbers tick up) reuses the card flight and number tick already in the game.

### S4. The engine's missing words
Each is a small, tested addition to `combat.js`; all are needed before the card list can be finished.
- Ethereal, Innate, X cost, cards that cannot be played.
- Curses and status cards put into a deck or hand (by enemies, events and some relics).
- Cards that make cards (copies, random cards, a card added to the draw pile).
- Looking at the draw pile and discarding from it; effects that fire when a card is discarded or Exhausted.
- **Charges** (that game's orbs): a Pokémon holds up to 3 type charges that act each turn and burst when pushed out.
  Pocket Enhanced's attached Energy is the picture: Electric hits, Ice blocks, Dark builds up, Psychic gives energy.
- **Stances**: Calm (energy on leaving), Rage (deal and take double), and a short peak form.
- A counter of cards played this turn and of attacks played this fight, for the cards and relics that read them.

### S5. An equivalent of every card
- **S5a. The list.** One checked file, `tools/pokespire/spire_map.json`: a row for each of that game's about 360 cards (four
  characters of 75, the colorless set, curses, statuses) saying what it does in one plain line, and which Pokespire card is
  its equivalent. A test fails while any row has none.
- **S5b. Matched to what exists.** Each row is first matched against the 882 moves and 315 abilities. My estimate is that
  about half are already covered (plain attacks, blocks, Strength, Weak, Vulnerable, poison, draw).
- **S5c. Trainer cards.** The rest that are not attacks become Trainer cards from Pocket Enhanced's 47 Items and 88
  Supporters (and its 14 Stadiums as field cards), each given the effect of the row it answers. Any Pokémon may add one.
  They are offered in card rewards beside the Pokémon's own moves, and sold at Marts.
- **S5d. Attacks with no match.** Named after a Pocket Enhanced attack and added as a move card, learnable by the Pokémon
  that have that attack in Pocket Enhanced.
- **S5e. Curses and statuses** take Pokémon names (for example a burn or a wound card that clogs the hand).
- Built in four batches of about 90 rows, one per character's list, each a PR with its own sim run.

### S6. An equivalent of every relic
- The same kind of list, about 180 rows, in `tools/pokespire/spire_relics.json`, with the same failing test.
- Matched first to the 78 that exist (badges, key items, held items), then to Pocket Enhanced's 28 Tools, then to the main
  game's own item list.
- **Team-wide or held:** a relic that changes the run or the whole fight becomes a key item; one that helps a single
  fighter becomes a held item.
- **Boss relics:** after a Gym, with the badge, you pick 1 of 3 strong key items that each carry a cost, as that game's
  boss relics do.
- **Where they come from:** elites always drop one (today it is one time in three), treasure, Marts, events.

### S7. As hard as Slay the Spire
- **The yardstick.** That game at normal difficulty: a new player loses most runs, usually to the first or second boss; a
  practised player wins most. Elites are a real risk taken for a relic. HP carries over between fights and is the thing
  you manage.
- **A better test player.** Today's is too weak to tune against. It gets a look-ahead of one turn (kill what can be
  killed, block what is aimed at it). Tuning targets are set for BOTH players: the simple one should win under 5% of
  runs, the better one 30-40%.
- **What is tuned:** enemy group budgets, elite and boss HP and decks, healing at Centers (it now competes with
  upgrading), money and prices, how often cards and relics are offered.
- **The owner is the final measure.** After the tuning PR the owner plays; "too easy" or "too hard" from them beats the sim.
- **20 harder levels.** Winning at a level unlocks the next, kept on the account and decided by the server. Each level
  adds one thing and keeps all the earlier ones: stronger normal enemies, stronger elites, stronger bosses, less healing,
  a curse at the start, upgraded enemy decks, dearer Marts, and so on to a second boss at the end at level 20.
- Stars paid are unchanged by the level unless the owner says otherwise.

## 5. Order

1. **S1** drag to target. Small, stands alone.
2. **S2** enemy groups. Fixes the complaint; can ship before anything else changes.
3. **S3** upgrades.
4. **S4** engine words.
5. **S5** cards, four batches.
6. **S6** relics.
7. **S7** tuning and the 20 levels, last, because every stage before it moves the balance.

S2 gets a first rough tuning of its own so the game is not left easy until S7.

## 6. How it is tested
- Every stage: its own test file, the three control schemes, and the sim table before and after in the PR.
- The two list files are the proof of "every card and relic": a row with no equivalent, or an equivalent the engine
  cannot run, fails the gate.
- Old records: a set of recorded runs from before each rules change must still replay to the same end.

## 7. What this cannot promise
- **"Equivalent" is a judgement.** One character in that game holds a whole deck; here three Pokémon each hold a small one.
  Some cards will play differently however carefully they are matched. The list file is where the owner can correct any row.
- **The same difficulty cannot be measured exactly.** It is two different games. The plan measures against a test player and
  then against the owner's own play.
- **Size.** About 360 card rows and 180 relic rows, of which I estimate 150-200 cards and about 100 relics need something
  new. That estimate is a guess until S5a and the relic list are written.

## 8. What is built

### S1. Drag a card to its target (2026-12-15)
- `pokespire/js/main.js`: a press on a hand card that moves 12px or more becomes a drag. The card stands up, an arrow of 12
  squares runs from it to the pointer, and the Pokémon it may be played on are ringed. Let go on one and the same action
  a click and a choice would send is sent. A card that needs no target shows a frame over the field above the hand and
  is played by letting go inside it. Let go anywhere else and nothing happens.
- A card whose only choice is WHICH ALLY joins in can be dropped on that ally.
- A click, a finger's pick-then-play, the keys and the pad are unchanged.
- Hooks for tests: `__pokespire.drags()`, `__pokespire.dragging()`.
- Test: `overworld/tests/pokespire_drag_test.mjs` (port 8699, 43 checks, a real mouse and a real finger).
- **Not done:** the card does not follow the pointer (it stands up in place and the arrow does the pointing); a
  controller has no drag (it never did; it steps and confirms). With one enemy there is only one target to drop on, so
  choosing AMONG several targets by drag is covered by the code path but waits for S2 for a real fight to test it in.

### S2. Enemy groups match your team (2026-12-15)
- **The rule (rules 3, `run.js` `RUN_REV = 3`, `foesFor`):** every fight has at least as many enemies as you have Pokémon
  able to fight, three at most. A wild fight has exactly that many. An elite brings a group with the elite in it. A Gym
  Leader, the Elite Four, the Champion, the rival and the villain team fill up to your number from their own Pokémon.
- **The ones added** stand one level under the first and have 70% of their rank's health (`GROUP.follower`, the one
  number to turn). The fight's own enemies are unchanged.
- **Measured with the simple test player**, 60 whole runs each:

  | | runs won | map reached (of 4) | fights won a run |
  |---|---|---|---|
  | before (rules 2) | 19 of 60 | 2.9 | 21 |
  | added enemies at 45% health | 17 of 60 | 2.9 | 22 |
  | at 60% | 8 of 60 | 2.5 | 19 |
  | **at 70% (shipped)** | **5 of 60** | **2.2** | **16** |
  | at 80% | 2 of 60 | 1.8 | 12 |

  A single fight, three against three, is won by that player about as often as one against one was (93-98%) up to
  level 15, and less often later (about 80% at level 30). Section 4's target for S7 is under 5% of runs for this player.
- **Runs in progress keep their rules.** A record made from now on begins with a mark of its rules ("zz03", made of
  the same letters as an action, so the save, a replay link and the server take it unchanged). A record with no mark
  is of rules 2 and is played, replayed and paid by rules 2. Six runs recorded by the code as it was before the change
  are kept in `overworld/tests/pokespire_rules2_records.json` and must play to the same end.
- **The server** (`server/starpay.mjs`) pays a record of rules 2 only for a run begun before 2026-12-16 (UTC), so a
  new run cannot claim the old, easier rules.
- **The page:** six fighters in one row on a wide screen stand closer (`.ps-arena.crowd`); on a phone they were already
  two rows of three.
- Tests: `pokespire_groups_test.mjs` (27 checks, node), `pokespire_drag_test.mjs` now 55 (three against three inside
  the screen; a card dragged onto the last of three enemies is played on that one), `starpay_server_test.mjs` (+4).
  `pokespire_run_test` and `pokespire_campaign_test` name seeds the test player is known to win on, since it wins few now.
- **Not done:** this is a first rough setting, not S7's tuning, and no person has played it yet. Late fights are harder
  for a matched team than early ones. On a wide screen the six name plates touch. A random region can still put a
  legendary Pokémon in an early wild group (it could before, as a lone enemy).

### S3. Upgrades (2026-12-15)
- **Every move card has one upgraded form** (`pokespire/js/upgrades.js`, 883 forms): its name with a "+", one thing made
  better, never cheaper. It is the same card otherwise (same picture, same effects on the field).
- **The rule, the first that fits:** damage about 30% more, at least +2 (586 cards); a condition +1 (119); it also draws
  a card (110); Exhaust removed (23); weather, terrain or a screen 2 turns more (17); a heal 10 points more (14); a card
  that already draws, 1 more (7); Block about 30% more, at least +3 (5). `UPGRADE_BY_HAND` is the table for exceptions.
- **Where (rules 4):** at a Pokémon Center you rest, OR upgrade one card of one Pokémon, OR forget a card, as before. A
  card is upgraded once. The page shows each card as it will be, the changed words green, and says what became what.
- **Enemies** never hold upgraded cards. A Pokémon keeps its upgrades through its fights, levels and evolutions.
- **Runs in progress** under rules 2 and 3 have no upgrades and play on unchanged; six runs recorded under rules 3
  (`overworld/tests/pokespire_rules3_records.json`) must play to the same end.
- **The test player** upgrades its dearest attack when its team is in good health. Its results did not move: 5 of 60
  runs won under rules 3 and under rules 4.
- Test: `pokespire_upgrades_test.mjs` (73 checks: the rule on every card, a real fight, the Center by mouse, by finger
  and by keys alone, the recorded runs).
- **Different from the plan:**
  - Ability cards have NO upgraded form. They are a Pokémon's own powers, never cards in a deck, so there is nothing to
    upgrade at a Center. The plan said all 1,197 cards.
  - The exceptions table holds one card (Guard). The 110 cards that only "also draw a card" are the ones the rule serves
    least well (scaling attacks such as Flail, one-off effects such as Trick); each deserves a hand-written upgrade.
  - No event or relic upgrades a card yet (that comes with S5 and S6), and the upgrade has no animation of its own: the
    page shows a message.

### S4. The engine's missing words (2026-12-15)
All in `pokespire/js/combat.js`. **No card of the game uses any of it yet**, so no fight that was possible before goes
differently: the runs recorded under rules 2, 3 and 4 play to the same end, and there is no new rules number.
- **On a card:** `ethereal` (left in the hand at the end of the turn, it is Exhausted), `innate` (in the first hand),
  cost `'X'` (takes all the energy; its `x` effects happen that many times), `unplayable`, and `hooks`: what a card does
  from where it lies (`turnEnd`, `drawn`, `cardPlayed`, `discarded`, `exhausted`, and `limit`, cards a turn). Kinds
  `curse` and `status`.
- **Cards that make cards:** `addCard` (a named or a random card, into the hand, the deck or the discard pile, yours or an
  enemy's target's; "free this turn").
- **The player picks, in the middle of a card:** `choose` (from the hand, the top of the deck, the discard or Exhaust pile;
  then discard, Exhaust, take, put on or under the deck, upgrade for the fight, copy, play, keep, make free; effects for
  each card chosen) and `discover` (one of three offered). The card WAITS: the only moves are the picks; then it goes on.
  With nothing to choose between it does not ask. An enemy, an ability, or a pick inside a repeated effect picks for itself.
- **Charges** (that game's orbs): up to 3 a Pokémon. Electric hits an enemy for 3 at the end of each turn and for 8 when it
  bursts; Ice gives 2 Block and 5; Dark stores 6 a turn and hits the weakest enemy for all of it; Psychic gives 1 energy
  each turn and 2. A fourth pushes the first out, which bursts. `surge` makes each stronger; `slots` changes the number.
- **Stances:** Calm (2 energy on leaving), Rage (deals and takes double), Peak (3 energy on entering, deals triple, ends
  at the next turn); `mantra` gathers to 10 and enters Peak.
- **Also:** the next Attack or Skill twice (`doubleAttack`, `doubleSkill`), the first cards of a turn twice (`echo`),
  Block kept between turns (`keepBlock`), more energy a turn (`energyMod`), and questions a card can ask (its stance,
  cards played this turn, the kind of the last card, charges held, cards discarded this turn).
- **The page:** a waiting card shows ITS cards where the hand was, under what it asks, with "None of them" / "Done"
  where none need be picked; an X card shows "X"; a curse is dimmed and marked; a Pokémon's plate shows its stance and
  its charges, one square a slot.
- Tests: `pokespire_words_test.mjs` (74 checks, node: every word with cards made for the test, the recorded runs, a
  whole run and a whole fight by the plain player) and `pokespire_wordsui_test.mjs` (75 checks: the page by mouse, by
  finger and by keys alone).
- **Not done, left for S5 as its rows need them:**
  - The plain player answers a question by taking the first card offered; it does not think about it.
  - A card played by another card ("play the top card of your deck") cannot wait for the player; it picks for itself.
  - Small rules of single cards (for example "skills cost 0 and Exhaust") are not built until a row asks for them.
  - Prices and enemy decks read a card's cost as a number: an X card must be given a price when S5 adds the first one.
  - Charges and stances have no animation; they are squares and a word on the plate.

### S5, batch 1: the checklist, and the first character's 75 cards (2026-12-15)
- **The checklist** is `tools/pokespire/spire_map.json`: 367 rows (75 for each of that game's four characters, 35
  colorless, 13 special, 5 status cards, 14 curses), each with what the card does and the Pokespire card that answers
  it. It was written from memory; the owner may correct any row. **86 rows are answered, 281 are open.**
- **Answered now:** all 75 of the first character, and the 5 status cards. 8 rows are answered by a move the game already
  had (for example Tackle, Guard, Crunch, Swift, Mud Bomb, Double Kick, Trump Card, Mega Kick); the rest by new cards.
- **The Spire set** (`pokespire/js/spirecards.js`, 72 cards):
  - 42 **Trainer cards** any Pokémon may add, named after Pocket Enhanced's Items, Supporters and Stadiums (Blue, Brock,
    Rare Candy, Professor's Research, Giovanni, Cynthia, ...). 14 of them are Powers.
  - 25 **new attacks**, named after Pocket Enhanced attacks, each with a type. Owner, 2026-12-15: a Pokémon is offered
    one only if it shares the card's type ("By type").
  - 5 **status cards** (Bruise, Daze, Singe, Goo, Drained) that other cards put into a deck for one fight.
  - The numbers are that game's, because a plain attack is worth the same here (6 damage for 1 energy). No name of that
    game is used, and none of the game's own move names.
- **Rules 5:** of the cards offered after a fight and at a Mart, about a fifth are Trainer cards and somewhat fewer are
  new attacks of that Pokémon's type; the rest are its own moves as before. Common cards come up six times as often as
  rare ones. Runs of rules 2, 3 and 4 are never offered one and play on unchanged.
- **Small rules added for these cards:** damage equal to Block, Strength counted more than once, thorns, "no more cards
  this turn", a cost that falls as HP is lost, Skills that cost 0 and Exhaust, max HP raised for the run, and triggers
  for a card drawn, Block gained and HP paid.
- **The test player** wins 6 of 60 runs under rules 5 (5 of 60 under rules 4): no real change.
- Test: `pokespire_spire_test.mjs` (86 checks: the checklist, the set, each new card in a fight, what a run is offered).
  A set is added to the test's `DONE` list as its batch lands, and the open count may only go down.
- **Different from the plan, or weak:**
  - **Types change the numbers.** A new attack has a type, so it hits harder or softer by the enemy's type, which the
    card it answers never did.
  - **Powers have no upgraded form** (14 Trainer cards), because S3 gave Powers none.
  - **12 cards upgrade only by drawing a card** (the rule's last resort); each deserves a hand-written upgrade.
  - "Deal 6, +2 for each card called Strike" became "+2 for each plain 1-cost Attack in your deck".
  - The card that can be upgraded over and over gets one large upgrade instead (12 to 20).
  - Enemies never use the Spire set.
  - The checklist was not checked against a written source.
- **Left:** the other three characters (225 rows, about 3 of them answered by Tackle and Guard), colorless and special
  cards (48), and the curses (14).

### S5, batch 2: the second character's cards (2026-12-15)
- **Answered:** the second character's 73 open rows, and the small attack its cards make. **160 of 367 rows are answered,
  207 are open.** 4 rows are answered by moves the game had (Poison Powder, Smog, Vacuum Wave, Mud-Slap).
- **70 new cards** (`since: 6`): 45 Trainer cards (11 of them Powers), 24 attacks by type, and the Sting, a 0-cost
  attack that other cards put into the hand.
- **Rules 6:** these cards are offered; a card carries the rules it came with (`since`), so a run of rules 5 is offered
  batch 1 only and plays on unchanged (six runs recorded under rules 5: `pokespire_rules5_records.json`).
- **POISON NOW ADDS UP** (owner, 2026-12-15: "make poison stack"). From rules 6 a dose on a Pokémon that is already
  Poisoned is added to what it has. Before, a second dose did nothing, which made every poison card after the first
  worthless. It holds for every card and for enemies' Poison on you. Runs of older rules keep the old rule.
- **Small rules added:** effects set up for the next turn (Block, energy, double damage, copies of a card), a card that
  is free until played, Strength taken away for one turn, Intangible, thorns as a Power, a mark that makes a knocked-out
  enemy hurt the others, costs that move with discards or HP lost, "only with an empty deck", and a Power that asks the
  player something at the start of a turn (it draws a card, then asks which to discard).
- **The test player** wins 4 of 60 runs under rules 6 (6 of 60 under rules 5): within the noise of 60 runs.
- Test: `pokespire_spire_test.mjs`, now 154 checks.
- **Weak:**
  - "At the end of your turn, keep 1 card" keeps the FIRST card of the hand; the player is not asked which.
  - 11 more cards upgrade only by drawing a card.
  - "Obtain a random potion" became "find a berry to hold if you hold nothing": this game has no potions.
  - The 0-cost attack and the three cards beside the first character's are close twins of earlier cards
    (Slashing Claw and Pierce both deal damage and draw a card).

### S5, batch 3: the third character's cards, charges (2026-12-15)
- **Answered:** the third character's 73 open rows. **233 of 367 rows are answered, 134 are open.**
- **73 new cards** (`since: 7`): 50 Trainer cards (14 of them Powers) and 23 attacks by type. None was answered by a move
  the game had: every one of them is about charges, or a rule the game's own moves do not have.
- **Charges are now on cards.** A card says "Channel 1 Electric charge" or "Burst your first charge". Surge (that game's
  Focus) makes each charge do more; a Tracked enemy takes half as much again from charges.
- **Rules 7:** these cards are offered. Six runs recorded under rules 6 (`pokespire_rules6_records.json`) play to the
  same end.
- **BUG FOUND AND FIXED (it predates this plan):** what an ability does "at the end of each combat" never happened.
  The fight was marked won before those abilities fired, and no effect runs once a fight is over. So Regenerator,
  Pickup, Honey Gather and Illuminate have done nothing since the game was written. Fixed from rules 7; a run of older
  rules keeps the old behaviour so that its record still plays. Regression: `pokespire_spire_test` (Regenerator heals at
  the end of a fight; it fails with the fix taken out).
- **Small rules added:** a card that grows each time it is played in a run (kept by the run), costs that fall with plays
  or with Powers played, "the next card goes on top of the deck", a Ward against the next harmful condition, the next
  Power twice, drawing and keeping only 0-cost cards, looking through the whole deck (shown in an order that does not
  give away what is on top).
- **The test player** wins 3 of 60 runs under rules 7 (4 of 60 under rules 6): within the noise of 60 runs.
- Test: `pokespire_spire_test.mjs`, now 219 checks.
- **Weak:**
  - **A card cannot explain charges.** "Channel 1 Electric charge" says nothing of what a charge does; the plate shows a
    coloured square. The game needs a place that explains charges, Surge and Tracked (a help page or a hint on the
    plate). Not built.
  - "The next Power twice" doubles only what a Power does at once. A Power's lasting effect is not doubled, because a
    Pokémon holds each Power once.
  - 15 more cards upgrade only by drawing a card.
  - **Names are running out.** Every unused Item and Supporter name of Pocket Enhanced went into this batch. 23 Tools,
    9 Stadiums and 1 Supporter are left, and the last character alone needs about 45.

### S5, batch 4: the fourth character's cards, stances (2026-12-15)
- **Answered:** the fourth character's 73 open rows and 8 of the special cards. **314 of 367 rows are answered, 53 are
  open:** the 35 colorless cards, 4 special cards and the 14 curses.
- **84 new cards** (`since: 8`): 55 Trainer cards (13 of them Powers) and 29 attacks by type. 11 of the 84 are cards that
  other cards make and are never offered (Elixir, White Herb, Max Potion, Water Arrow, Jet Headbutt, Pike, Odd
  Keystone, Rainbow Wing, and the three choices of Legend Charm).
- **Stances, Mantra, kept cards and looking at the deck are now on cards.**
- **Names (owner, 2026-12-15):** past Pocket Enhanced's, a Trainer card is named after an item of the overworld game
  (X Attack, Escape Rope, Soothe Bell, Master Ball, ...). Pocket Enhanced's Tool names are kept for relics.
- **Rules 8:** these cards are offered. Six runs recorded under rules 7 (`pokespire_rules7_records.json`) play to the
  same end.
- **Small rules added:** a card that ends its Pokémon's turn; another turn at once (the enemies wait with what they
  intend); cards that count the turns they were kept; cards that come back from the discard pile on a change of stance
  or a look at the deck; "choose one of three effects"; a card that shuffles itself back; the next Attack free or
  stronger; a mark that gives Block for each attack on it; fainting at the next turn; money won in a fight and a random
  card upgraded for the run (both kept by the run).
- **The test player** wins 4 of 60 runs under rules 8 (3 of 60 under rules 7).
- Test: `pokespire_spire_test.mjs`, now 301 checks.
- **Different from that game, or weak:**
  - **"End your turn" ends that Pokémon's turn only.** Here every Pokémon has its own hand; the others may still play.
  - **"Die next turn" is "this Pokémon faints at the start of its next turn"**, which loses the fight only if it is
    the last one standing.
  - "At the start of your turn, look at the top 3" happens after the hand is drawn, not before.
  - "Play it twice" for a card of the deck asks nothing of the player while that card is played.
  - 9 more cards upgrade only by drawing a card.
  - As with charges, a card cannot explain stances or Mantra; the plate shows a word.

### S5, batch 5: the cards of no character, the last special cards, the curses. S5 IS COMPLETE (2026-12-15)
- **Every row of the checklist is answered: 367 of 367.** 21 rows by moves the game already had; 346 by cards of the Spire set.
- **50 new cards** (`since: 9`): 30 Trainer cards (4 of them Powers), 6 attacks by type, and the **14 curses**. 3 rows are
  answered by moves the game had (Growl, Leer, Aqua Jet).
- **The Spire set is 349 cards:** 222 Trainer cards, 108 attacks, 5 status cards and 14 curses. 314 of them can be
  offered; the rest are made by other cards, or are status cards or curses.
- **Curses** are named after things of the overworld game that weigh their holder down (Black Sludge, Iron Ball,
  Lagging Tail, Slowpoketail, ...). A curse has no upgraded form. Three cannot be removed from a deck; one costs 3 max HP
  when it is removed. **NOTHING GIVES A CURSE YET:** that game hands them out through events, relics and its harder
  levels, which are S6 and S7 here. Until then the curses exist, are tested, and are in no deck.
- **Rules 9:** batch 5 is offered. Six runs recorded under rules 8 (`pokespire_rules8_records.json`) play to the same end.
- **Changed, from rules 9: Intangible now runs down at the START of its holder's turn.** With batch 2 it ran down at the
  end of the turn, so 1 Intangible was gone before any enemy attacked and did nothing. The card that gives 2 (Area Zero)
  now covers two enemy turns, where it covered one. Runs of rules 6 to 8 keep the old behaviour.
- **Small rules added:** a card free for the whole combat, "cost 1 at most this turn", no Block from cards for a while,
  a delayed blast, upgrading every card for the combat, an attack that grows with each knock-out of the run, and a
  Power that answers each harmful condition a card applies.
- **The test player** wins 6 of 60 runs under rules 9 (4 of 60 under rules 8). Across the five batches it went 5, 6, 4, 3,
  4, 6 of 60: the Spire set has not moved the difficulty the test player sees.
- Test: `pokespire_spire_test.mjs`, 355 checks.

### What S5 leaves undone (all five batches)
- **The checklist was written from memory** and never checked against a written source. A wrong row means a card that
  answers the wrong thing. The file is `tools/pokespire/spire_map.json`.
- **Nobody has played with these cards.** Each does what its words say in a test; whether any of them is fun, too strong
  or useless is unknown. S7 is where that is measured.
- **A card cannot explain charges, stances, Mantra, Surge, Tracked, Ward, Intangible or Plating.** There is no help page.
- **About 50 cards upgrade only by "also draw a card"**, the rule's last resort.
- **Powers have no upgraded form** (56 Trainer cards).
- **Enemies never use the Spire set.**
- **The simple test player answers every "pick a card" with the first card.**
- **No new card has been looked at on the page**, beyond the cards made for the S4 page test.

### S6, batch 1: the relic checklist, and the first 40 relics (2026-12-15)
- **The checklist** is `tools/pokespire/spire_relics.json`: 180 rows (4 a character begins with, 36 common, 36 uncommon,
  34 rare, 30 from bosses, 20 from the shop, 20 from events). Written from memory; the owner may correct any row.
  **44 rows are answered, 136 are open.**
- **Answered now:** the 4 starting relics and all 36 common ones, and 4 others that something the game had already
  answers. 11 rows in all are answered by what the game had (Running Shoes, Bicycle, Town Map, Berry Pouch, Shiny Charm,
  Coin Case, Amulet Coin; Rocky Helmet, Quick Claw, Scope Lens, Focus Sash).
- **33 Spire relics** (`pokespire/js/relics.js` `SPIRE_KEYS`): key items, kept for the run, working for the whole team.
  14 are named after Pocket Enhanced's Tools (Rescue Scarf, Light Ball, Heavy Helmet, ...), 19 after items of the
  overworld game (Oval Stone, Sweet Apple, Heavy-Duty Boots, ...).
- **Rules 10:**
  - the Spire relics are found: from elites, treasure and Marts, the common ones most often;
  - **an elite always drops a key item** (before: one time in three);
  - a run of rules 9 never finds one; six runs recorded under rules 9 (`pokespire_rules9_records.json`) play to the same end.
- **What they do on the road** (new in `run.js`): money for learning a card, money at each stop until a Mart purchase,
  healing on entering a Mart, a fixed price for removing a card, a card offered when resting, energy saved at a Pokémon
  Center for the next fight, no ambushes, treasure at every fourth event, weaker elites, max HP and upgrades on being
  picked up, and two curses turned away (`addCurse`, the one place a curse enters a deck).
- **The test player wins 11 of 60 runs under rules 10 (6 of 60 under rules 9).** The relics make the game easier, as
  they should; S7 has to take this into account.
- Test: `pokespire_relics_test.mjs` (55 checks). Icons: 13 of the 33 use the overworld game's own item icon; the other
  20 are drawn for Pokespire by `tools/pokespire_gen_item_icons.py` (plain objects: a scarf, a mitten, capsules, a
  helmet, plates...). `pokespire_stage9_test` requires every key item to have its own icon; the first push of this
  batch missed that test and its gate failed on it.
- **Different from the plan, or weak:**
  - **Every new relic is a key item for the whole team.** The plan said one that helps a single fighter would be a held
    item. A key item is simpler and nothing has to be equipped; the cost is that "gain 1 Strength at the start of
    combat" is worth three times as much with three Pokémon.
  - **"To ALL enemies at the start of combat" happens once for each of your Pokémon** (Dark Pendant gives 3 Vulnerable
    with a team of three).
  - **The 20 drawn icons are plain shapes.** They are distinct and readable at 24 pixels, and nothing more.
  - Relics about potions are answered by berries (Berry Pouch, Small Balloon); this game has no potions.
  - "While at or below half HP, 3 more Strength" became "the first time you fall to half HP in a combat, gain 3 Strength".
  - **Boss relics are not built.** "After a Gym, pick 1 of 3 strong key items that carry a cost" needs a new screen; it
    comes with the boss tier.
  - **Still nothing gives a curse.** `addCurse` exists; the relics and events that hand curses out are in later tiers.
- **Left:** uncommon (34 open), rare (33), boss (30), shop (19), event (19); then the relics test's tiers.

### S6, batch 2: the 34 uncommon relics (2026-12-15)
- **Answered:** all 34 open uncommon rows. **78 of 180 rows are answered, 102 are open** (rare 33, boss 30, shop 19,
  event 19, and 1 more).
- **34 Spire relics** (`since: 11`), all named after items of the overworld game and all with the game's own icon
  (3 of them with its background made clear). Each has an icon of its own: one was renamed (Teachy TV) because the two
  bows share Silk Scarf's icon.
- **Rules 11:** they are found (240 Poké Dollars at a Mart). Six runs recorded under rules 10
  (`pokespire_rules10_records.json`) play to the same end.
- **New on the road:** a card kept ready for the first hand of each fight, cards learned upgraded, cards given up for
  max HP (a button on the reward screen), a berry after every win, treasures that hold two key items, healing on entering
  a Pokémon Center by the size of the deck, max HP with each curse.
- **New in a fight:** a curse that may be played (1 HP, Exhausted), every third Attack or Skill of a turn, Vulnerable and
  Weak made stronger, a shuffle of the deck as something a relic answers to, Dexterity for one turn.
- Test: `pokespire_relics_test.mjs`, now 90 checks.
- **Different from that game, or weak:**
  - **"Choose a card to start each combat with" picks the card at random** (Ruby, Sapphire, Dawn Stone). Choosing needs
    a screen that asks on picking a relic up, which does not exist.
  - **"Give up the cards for max HP" gives 2 max HP to every Pokémon**, not to one.
  - The reward screen's new button was not looked at on the page; the page suites pass with it.

### S6, batch 3: the 33 rare relics (2026-12-15)
- **Answered:** all 33 open rare rows. **111 of 180 rows are answered, 69 are open** (boss 30, shop 19, event 19, and 1 more).
- **33 Spire relics** (`since: 12`, tier rare: the least often found, 300 Poké Dollars at a Mart), named after items of
  the overworld game, each with the game's own icon (4 with the background made clear).
- **Rules 12:** they are found. Six runs recorded under rules 11 (`pokespire_rules11_records.json`) play to the same end.
- **New on the road:** at a Pokémon Center, training (Strength at the start of each combat, 3 times at most) and a
  search for a key item, each instead of resting, and a forgetting that does not end the visit; a second set of cards
  after a fight with wild Pokémon; going to a stop no path leads to (3 times); Poké Dollars on picking a relic up.
- **New in a fight:** Plating (Block at the end of each turn, worn off by attacks that get through), Block that is only
  partly lost, energy that is kept, small hits cut to 1, every loss of HP 1 less, healing made stronger, a card drawn
  when the hand is empty, Vulnerable that comes with Weak, looking at more cards of the deck, a knocked-out enemy's
  Poison moving on, every charge acting after HP was lost.
- Test: `pokespire_relics_test.mjs`, now 130 checks.
- **Different from that game, or weak:**
  - **Peace Pipe's row is answered by Contest Pass**: forgetting a card at a Center was already possible here, so the
    relic lets you forget one and still rest, upgrade or train.
  - **Prayer Wheel's row (Friend Ball) offers the second set of cards after the first is taken**, not both at once.
  - **Training gives Strength to the whole team**, as every key item works for the whole team.
  - The new buttons at a Pokémon Center and the off-path stops on the map were not looked at on the page.

### S6, batch 4: the 30 boss relics (2026-12-15)
- **Answered:** all 30 boss rows. **141 of 180 rows are answered, 39 are open** (shop 19, event 19, and 1 more).
- **30 Spire relics** (`since: 13`, tier boss), named after items of the overworld game (two after unused Pocket Tools),
  each with the game's own icon. 21 first names clashed with Trainer cards and were changed.
- **Rules 13: after each Gym, three boss key items are offered and one may be taken** (`rw.boss`, action `takeBoss`, a
  row of buttons on the reward screen). They are never in treasure, never dropped and never sold.
- Ten give 1 more energy each turn at a price: fewer cards offered, no resting, no upgrading, a curse with each
  treasure, no Poké Dollars, no berries, enemies with Strength, hidden intents, 6 cards a turn, Bruises in the deck.
- **New on the road:** cards changed into other moves, cards forgotten on pick-up, a curse with 3 key items, elites
  that drop 2, a small bundle of everything. **New in a fight:** hidden enemy intents, a cap on cards a turn, random
  costs for drawn cards, 0-cost Attacks made stronger, energy on the first discard of a turn and on leaving Calm.
- Six runs recorded under rules 12 (`pokespire_rules12_records.json`) play to the same end.
- Test: `pokespire_relics_test.mjs`, now 166 checks.
- **Different from that game, or weak:**
  - **"Transform" picks another of the Pokémon's own moves**; the three cards Astrolabe's answer changes are random,
    not chosen.
  - **Snecko Eye's answer (Great Ball) gives random costs without Confusion**, because Confusion here also makes a
    Pokémon hurt itself.
  - **Sozu's answer (Water Stone) stops berries being found**; a Mart still sells them.
  - **The "replaces the starter relic" ones are plain relics**: there is no starter relic to replace.
  - The row of three on the reward screen and the hidden intents were not looked at on the page.
  - **A bug caught before it shipped:** the "no more berries" relic made a Poké Mart throw when a berry came up for
    its stock. `pokespire_campaign_test` caught it in the local run; a check in `pokespire_relics_test` pins it (it
    fails with the fix reverted).

### S6, batch 5: the Mart's and the events' relics. EVERY relic is answered (2026-12-15)
- **Answered:** the last 39 rows. **180 of 180 rows are answered.** S6's checklist is complete.
- **38 Spire relics** (`since: 14`): 20 of tier shop, 18 of tier event (Circlet and Red Circlet share one answer).
  Named after items of the overworld game and the last 7 unused Pocket Tools; 7 icons drawn (three capes, an apron, a
  poncho, a balloon, a boat), the rest the game's own.
- **Rules 14:**
  - **every Poké Mart sells one key item of its own** (tier shop, 240 Poké Dollars), beside the one it always sold;
  - **a new event on the road, the stranger, offers one event key item**: take it or leave. It is the only way to them.
    Some are bad (no healing, 1 Weak each combat, an empty treasure) and three do nothing, as in that game.
- **New on the road:** berries, a copied card, 5 cards, a full heal on pick-up; a Mart at half price; Attacks of any
  type offered; rare cards three times as often; max HP after each win; Poké Dollars at each event; healing whenever
  Poké Dollars come in; the next 3 combats against enemies with 1 HP.
- **New in a fight:** X counting 2 more, Block broken applies Vulnerable, status cards playable, the next 3 cards of
  the deck shown, Exhaust turned into a discard half the time, a choice of 3 cards from a key item's trigger, the
  first dear Attack of a turn happening twice, no healing, Vulnerable made weaker, a card of the hand upgraded each turn.
- **BUG FIXED (older than this work, live until rules 14):** three choices of the road's events never did anything.
  A line with no braces made their `else`s belong to the wrong `if`: "Give it back: they pay you $40" paid nothing,
  "Sneak past" cost no HP, and "Look" at the rustling grass started no fight. Fixed from rules 14 (older records play
  as they did); a check in `pokespire_relics_test` fails with the fix reverted. Ambush fights now really happen.
- Six runs recorded under rules 13 (`pokespire_rules13_records.json`, five of them won) play to the same end.
- Test: `pokespire_relics_test.mjs`, now 219 checks.
- **For S7's tuning:** the test player wins about 1 run in 6 of the three-map game, but the two eight-Gym campaign
  runs recorded under rules 13 were both won: eight boss key items (mostly 1 more energy each) snowball.
- **Different from that game, or weak:**
  - **Orrery's answer (TM Thunderbolt) adds 5 cards without a choice**; Dolly's Mirror's copies a random card.
  - **Frozen Eye's answer shows the next 3 cards** on the Pokémon's plate; there is no deck viewer to put in order.
  - **Strange Spoon's answer spares any Exhausted card half the time**, not only a card that Exhausts itself.
  - **Melange's answer looks at the deck once the hand is drawn**, not in the middle of a draw.
  - **Nilry's Codex's answer offers its 3 cards at the start of the turn**, not the end.
  - **All event relics come from one event**, not from an event each.
  - The Mart's second key item, the stranger and the "Next:" line were not looked at on the page.

### S7, part 1: the better test player, and the tuning (2026-12-15)
- **A better test player** (`chooseBetter`, `chooseRunBetter` in `pokespire/js/autoplay.js`). It weighs where the turn
  would end: who would be knocked out by what the enemies show, which enemy is nearly down, Block that would be wasted.
  On the road it rests when hurt, keeps away from elites when weak, catches until the team is full, takes only cards
  worth having and buys key items first. It sees only what a player sees. With `deep` it also tries each card that
  could follow (about 8 times slower).
- **What it showed: the game was far too easy.** Under rules 14 the better player won 29 of 36 runs, and with the
  second look 35 of 36. The plain player won 16 of 60. Nothing built before this could have shown that: the plain
  player was the only measure.
- **The tuning, rules 15** (`TUNE` in `pokespire/js/run.js`): every enemy has more health by its rank (normal 1.1 times,
  elite 1.5, boss 1.9), up to 40% more again by the last map, and enemies start with Strength on the later maps (none
  on the first, 2 on the last). Healing at a Center is unchanged at 30%.
- **Measured at that setting** (60 runs each of the random three-map game, 36 for the deep one):

  | player | rules 14 | rules 15 | the plan's target |
  |---|---|---|---|
  | plain | 27% | 5% | under 5% |
  | better | 81% | 38% | 30-40% |
  | better, deep | 97% | 50% | (none set) |

  Where the better player loses now: mostly the third Gym and the Elite Four, then the first Gym. Before, the few
  losses were scattered. On the Kanto campaign (36 runs): better 50%, plain 8%, the plain one nearly always at Brock.
- **Five settings were tried.** Lighter (health 1.25-1.3, Strength to 2): better 44%, plain 4%, but the losses were in
  ordinary fights on the first map. Heavier (1.4-1.5 and Strength 1 to 3): 23%. Heaviest (1.6-1.8, Strength 1 to 4): 0%.
- `tools/pokespire_tune.mjs` makes the measure; `globalThis.__pokespireTune` lets it try a setting without an edit.
- Six runs recorded under rules 14 (`pokespire_rules14_records.json`) play to the same end.
- Test: `pokespire_tuning_test.mjs` (17 checks), with a small pin of the measure: of 8 runs the plain player wins at
  most 2 and the better player between 1 and 6.
- **What this is not:**
  - **No person has played it.** The plan says the owner is the final measure; this is the sim's answer only.
  - **Only two things were tuned**: enemy health and enemy Strength. Elite and boss decks, money, prices and how often
    cards and relics are offered were left alone. Healing was tried at 25% in the heavier settings, not on its own.
  - **The campaign is easier than the three-map game** for the better player (50% against 38%): eight boss key items
    still add up. It was measured on Kanto only.
  - The plain player sits at the edge of its target (3 of 60), not under it.
- **Still to build:** the 20 harder levels.

### S7, part 2: the 20 harder levels (2026-12-15). The plan is built.
- **20 levels** (`LEVELS` in `pokespire/js/run.js`, rules 16). Each adds one thing and keeps every earlier one:
  1 wild and trainer Pokémon +10% HP · 2 elites +15% HP · 3 bosses +15% HP · 4 a rest heals 25% · 5 a curse in the
  first Pokémon's deck · 6, 7, 8 normal enemies, elites, bosses start with 1 Strength · 9 Marts 15% dearer · 10 fights
  pay 25% less · 11, 12, 13 normal enemies, elites, bosses play upgraded cards · 14 one card fewer in rewards · 15 a
  treasure holds a key item half the time · 16 half the starting Poké Dollars · 17 normal enemies +15% HP again ·
  18 every enemy 1 more Strength · 19 a rest heals 20% · 20 every Pokémon of the Champion's has a boss's HP.
- **The level rides in the record**: "zz0gzy05" is rules 16, level 5. A save, a replay link, a spectator and the server
  all play it the same.
- **Opened on the account, by the server** (`server/starpay.mjs`): a run WON at a level, played again by the server,
  opens the one above (`pokespire:level:<n>` in the account's row). A run at a level that is not opened is refused. No
  level is skipped. `stars-earned` and the pay's answer say which is the highest opened. **Stars are the same at every
  level**, as the plan said.
- **On the page:** the menu shows a minus, the level and a plus once any level is opened, and under it what the level
  adds. Mouse, keyboard (arrows and Z), controller (the same ring) and touch. A run shows "Level n" in the top bar.
  A guest's run and a practice run are the plain game.
- **Measured, the better player, 48 runs each:** level 0: 35% · level 5: 17% · level 10: 17% · level 15: 4% · level 20: 0%.
- **BUG FIXED (from rules 16):** a fight that was over as it began (every enemy knocked out by what happens at the start
  of a combat) left the run in a fight with nothing to do, for good. Found by the server test's frail enemies; in the
  game it needed an enemy of very few HP. A check fails with the fix reverted.
- Six runs recorded under rules 15 (`pokespire_rules15_records.json`) play to the same end.
- Tests: `pokespire_levels_test.mjs` (53 checks: each level against the one below it, the record, the page on desktop
  and phone), and 9 more in `starpay_server_test.mjs` (99).
- **Different from the plan, or weak:**
  - **Level 20 is not "a second boss at the end"**: a fight here holds 3 enemies at most, so it gives the Champion's
    whole team a boss's HP.
  - **The levels are my list.** The plan named the kinds; which thing each level adds, and by how much, was not
    decided by the owner.
  - **No level was tuned on its own.** The curve above is what the list gives. Level 20 was not won once in 48 runs by
    the better player; whether a person can win it is not known.
  - **The menu was looked at** (desktop and phone) with a level opened by a test hook. A signed-in account opening a
    level by really winning a run was tested on the server and in the engine, not end to end in a browser.

- **Polish after S7: the new screens, looked at** (2026-12-16, owner: "Continue to polish this up";
  `pokespire_polish_test.mjs`, 63 checks on a desktop, a phone upright and a phone on its side). No rules changed, so
  there is no new rules number. What S6 and S7 added had been tested in the engine and never stood on the page:
  - **A Mart's "Forget a card" and "Leave" were behind the log** on a wide screen (only a sliver could be clicked).
    The cards have a shelf and the goods the next; a good is a flat plate there (its icon beside its name).
  - **After a Gym the cards and "You won!" were pushed off the top** by the three key items. They stand beside the
    cards on a wide screen.
  - **Every key item added an icon to the top bar**: sixty made it 350px tall, over the map. It shows 7 and "+53";
    Relics lists all. Money and icons share a line, Bag and Relics share a line, so the bar is shorter everywhere.
  - **On the map the road's plate covered the Relics button.** The shorter bar ends above the plate.
  - **A treasure said "You won!".** It says "Treasure!" and what it held.
  - **A finger could not read what a key item or an item does** before taking it (it was a tooltip): it is written
    on the button. The Shoal Shell's button says how much max HP.
  - Looked at and found right: the Center's train and search buttons, hidden intents, the "Next:" line, the stranger,
    the level in the top bar.
  - **Still not looked at:** a signed-in account opening a level by really winning (server and engine tested, not a
    browser end to end); the Fast Ball's "any stop of the next row" after the first step.

- **The owner's three notes on a fight, and the four things not yet looked at** (2026-12-16;
  `pokespire_fightfeel_test.mjs` 103 checks, `pokespire_levelopen_e2e_test.mjs` 26, `pokespire_polish_test.mjs` now 87).
  No rules changed.
  - **"I can't really tell what cards my opponents are playing."** The enemies' whole turn lands in one frame, and all
    that showed was a name on a chip. Now the card each enemy has just played stands over it for about two seconds
    (the real card face, "X played"); what it played last stays written on its plate ("Played: …", which opens the
    card); and an intent can be pressed to read the whole card before it is played.
  - **"I need to be able to use my mons in whatever order."** The engine never had an order: any of your Pokemon could
    always play any card. The PAGE showed one hand, switched by a small "Hand" button on a plate. Now there is a tab for
    each of your Pokemon by the hand (its energy and how many cards it can play), pressing a Pokemon opens its hand,
    and when the open hand has nothing left to play the next Pokemon that can play opens by itself (it can still be
    opened again to look).
  - **"When my enemy faints the transition … is very abrupt. Add polish to all of the scene transitions."** The last
    blow was never drawn: the page went from the frame before it straight to the reward. Now the fight's last moment
    stays up for about a second (the blow, the faint, "Victory!" / "Your team fainted…"; the hand sinks away) and any
    press skips it. And at every change of screen the 8 bars CLOSE over the screen that is leaving (a quarter of a
    second) before they open on the new one; it used to cut to black. On Lighter and Still graphics there is neither.
    A test's own step (`__pokespire.act`) is drawn at once; `__pokespire.press` is a player's press.
  - **A level opened by really winning, in a browser**: the real server over sqlite, a real account, a seed the server
    issued, the run played to its last action by the better test player, the page resuming it and making the winning
    move. The server pays, says level 1 is open, the page says so, the menu's picker appears, a run at level 1 carries
    it, another device signed in has it, and another account does not.
  - **The Fast Ball** worked but said nothing: the stops off the path are marked blue now and the map says what it
    does and how many are left. **The Friend Ball's** second set of cards and **the Mart on an upright phone** were
    looked at and are right.
  - **The enemies' cards one at a time** (owner, 2026-12-16, the same day; `pokespire_foesteps_test.mjs`, 63 checks). The
    engine still plays the enemies' turn as one step and the rules did not change (`RUN_REV` stays 16): `actFrames` in
    combat.js gives the same result as `act` and also the fight as it stood after each enemy's own turn. A player's
    "End turn" is drawn from those: the enemy whose turn it is is lit, its card alone stands over it, what the card did is
    drawn, then the next (1.3 seconds each; 0.6 for one that is asleep, frozen or flinched, which says "No move"). Any
    press goes straight to your turn and does nothing else. A test's own step and Still graphics draw it at once.
    Then (the same day): the card that ENDS the fight is a frame too (`last`) and is shown before "Your team fainted…";
    where the hand was it says "Enemies' turn · 2 of 3 · press to skip" (no "nothing to play" tabs); a controller's
    button skips the enemies' turn and the fight's last moment. `pokespire_foesteps_test.mjs` is 78 checks.
