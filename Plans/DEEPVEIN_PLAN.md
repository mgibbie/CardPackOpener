# Deepvein: the upgrade plan

Owner, 2026-12-26: "Craft a detailed plan to upgrade Deepvein". The owner's decisions (the same
day) are in section 11; building goes stage by stage (section 10).

**In one line:** Deepvein's idea is good (dig a wall, read the numbers, keep your streak), but a careful player wins
almost every run, every level plays the same, and it looks like brown squares on a card table. This plan makes it a
real contest first, then a real mine, then fills it with things to find.

## 1. What is wrong today (measured, 2026-12-26)

Two bots played whole runs on the real rules. The *careful* bot sees only what a player sees, works out the odds of each
tile from the numbers, and buys every charm it can afford. The *random* bot digs anywhere.

| | Careful | Careful, no charms | Random |
|---|---|---|---|
| Runs | 300 | 400 | 200 |
| Runs won | **97%** | 7% | 0% |
| Clear level 1 | 100% | 100% | 29% |
| Digs used on level 1 (of 16) | 3.6 | 3.7 | - |

1. **It is far too easy for anyone who reads the numbers.** With charms the careful bot clears levels 1 to 7 every time
   (one run in 300 aside), using about 5 digs a level with 12 to 14 left over. Three lamps are almost never in danger.
2. **The wall gives itself away.** Every open tile shows its gas *and* its ore. Right after a level starts, some tile is
   an all-but-certain ore on 90% of level 1 walls and still on 78% of level 8 walls. 78% of all digs are certain ones.
3. **A level is over before it begins.** It ends the moment the target is reached, after about 5 digs of a 63-tile wall.
4. **Every level is the same level**: same shape, same rules, one more gas each time.
5. **Charms are mostly plain bonuses** (+15 Chips, +3 digs, double Copper), and there are only 11 of them. Without them
   the game cannot be won; with them it cannot be lost.
6. **It does not look like a mine**: flat brown buttons on the site's green table, emoji for lamps and gas, one "✦" for
   every charm, no crack, no count-up.
7. **A run can get stuck (a bug).** If every tile is open and the target is not reached, the level never ends: digs are
   left but there is nothing to dig, and only "New Run" gets out. Seen in about 1 careful run in 300 and more often
   with higher targets.

Harder targets alone do not fix it. Same bot, a slightly weaker setting, 150 runs each:

| Change | Runs won | Digs used on level 1 |
|---|---|---|
| Targets x1.5 | 77% | 5 of 16 |
| Targets x2 | 44% | 6 of 16 |
| Targets x3 | 6% | 8 of 16 |
| 10 digs, not 16 | 77% | 4 of 10 |

A good win rate can be had that way, but the levels stay alike and mostly certain. The walls have to ask harder questions.

**A change from what I first told the owner:** I had difficulty last. It is now first, because new charms added to a game
that is already won 97% of the time cannot be felt or judged.

## 2. What we are aiming for

- **Careful play wins about half of runs** (45-55%); a middling bot that ignores the hard deductions wins 10-20%; random
  never wins. (The owner's decision.)
- **Every level can end a run**: at least 3% of careful runs end on each level from the third on.
- **At least 40% of digs are a real choice**, not a certainty (22% today).
- **Most walls are used**: 60 to 80% of the digs are spent on a normal level.
- A run stays 10 to 20 minutes, and playable on a phone with one thumb.

## 3. The core rules, changed

**Digging on.** Reaching the target no longer ends the level. You choose:
- **Go up**: get paid and go to the shop, as now.
- **Dig on**: ore you find now goes in the *haul*: Copper 1 coin, Silver 1, Gold 2, Gem 4. Hit gas and the haul is lost,
  along with a lamp. You can go up at any time. Unused digs still pay, so each extra dig costs a little too.

This makes the end of every level a question, and lets a strong player earn more by risking more.

**Digs** go from 16 to about 12, and **targets** rise (the first try is x1.5). The bots set the final numbers.

**When nothing is left to dig**, the level ends: cleared if the target was reached, lost if not. (Fixes the bug above.)

Unchanged: Chips x Mult, the streak, lamps for the whole run, gas breaking the streak, 9 by 7 tiles, 5 charm places.

## 4. Four layers, eight levels

A run stays 8 levels (the owner's decision), so stars and run length stay as they are. They become **four layers of two**: a normal
wall, then a **boss wall**. Each layer has its own rock, light and rule.

| Layer | Levels | Its rule |
|---|---|---|
| **Topsoil** | 1, 2 | The game as it is now: each open tile shows its gas and its ore |
| **Limestone** | 3, 4 | **Pillars**: 6 to 8 tiles are solid and can never be dug. They cut the wall into chambers, and a free pocket stops at them |
| **Basalt** | 5, 6 | **Hard rock**: 8 marked tiles take two digs. The first only cracks it, and shows whether gas is inside |
| **Crystal Deep** | 7, 8 | **Dark**: an open tile shows *one* number, gas and ore added together. Opening a free pocket lights the tiles beside it, which show both |

Each layer has 3 wall shapes, picked by the seed and sometimes mirrored. The Crystal Deep is the strongest lever here: it
halves what the numbers tell you, so the last levels become the hardest to read, not just the longest to score.

**Veins** (to be tried in stage 2): Gold and Gems lie in lines of 2 or 3 instead of anywhere. It looks like a mine and
rewards following a find, but it also gives information away. It stays only if the bots still face 40% real choices.

### What stage 2 built (rules 3, 2026-12-26)

- **Digs** a level: 11, 11, 9, 9, 12, 12, 9, 9. **Targets**: 130, 190, 200, 250, 660, 850, 860, 1,080.
- **Digging on** as above. Going up pays 4 coins, 1 for every 2 digs left, and the haul. Level 8 is won as its target is reached:
  there is no shop after it to spend a haul in.
- **Twelve wall shapes**, three a layer. Some make ore or gas 3 times as likely in one part of the wall, and the game says so.
- **One addition**: a tile beside a pillar shows a single number, gas and ore together. Without it Limestone played like Topsoil.
- **Veins were tried and dropped**: they gave away more than they asked.

| Aim | Measured (bots) | Met? |
|---|---|---|
| Careful wins 45-55% | 59.8% of 600 (97% before) | Not yet: a little too easy |
| Middling wins 10-20% | 9.2% of 1,000 (69% before) | Just under |
| Random never wins | 0 of 200 | Yes |
| 3% of careful runs end on each level from the third | 5, 11, 3, 5, 5 and 10% | Yes |
| 40% of digs are a real choice | 37% (22% before) | Nearly |
| 60-80% of the digs used | About 50-60% in Limestone and the Crystal Deep | Not there |

Boss walls (stage 4) should close the careful gap; what is left is for stage 8.

## 5. Boss walls

One at the end of each layer. Its name and rule are shown from the start of the layer, so the shop before it is a
chance to prepare. Levels 2, 4 and 6 draw from eight; level 8 from three.

| Boss | Its rule | From |
|---|---|---|
| **The Narrow Seam** | You can only dig tiles touching an open one | 2 |
| **The Company Store** | Every dig costs 1 coin; with no coins it costs 2 digs | 2 |
| **Fool's Gold** | 4 tiles count as ore in the numbers but are worth nothing and break the streak | 2 |
| **The Flood** | Every 4 digs the lowest dry row goes under water: closed tiles there are lost | 2 |
| **The Cave-In** | An empty dig or gas turns one closed tile beside it to solid rock, and what it held is lost | 4 |
| **The Blackout** | Only the last 6 tiles you opened show their numbers | 4 |
| **The Fault Line** | The wall is two halves, each with its own target. Both must be reached | 4 |
| **The Creeping Gas** | Every 4 digs, one hidden gas moves to a tile beside it, and the numbers change | 6 |
| **The Sleeper** *(last)* | Each dig makes 1 noise, dynamite 3. At 5 it wakes and swallows the row with the most closed tiles | 8 |
| **The Long Dark** *(last)* | The ore number says only "some" or "none" | 8 |
| **The Heart of the Mountain** *(last)* | You must find the Heart as well as reach the target. Every open tile shows how many steps away it is | 8 |

Beating a boss pays 5 coins more and guarantees a rarer charm in the next shop. Every boss is original.

### What stage 4 built (rules 4, 2026-12-26)

- **All eleven**, on levels 2, 4, 6 and 8 (8 has the three last ones). No boss comes twice in a run. The next one's name and rule
  are shown from the first level of its layer, and in the shop before it.
- **Each has its own target**, so that a hard rule asks for less: 200 to 220 on level 2, 260 to 280 on level 4, 1,060 to 1,160 on
  level 6, 1,080 to 1,560 on level 8.
- **Changed while measuring**: the Sleeper wakes at 5 noise, not 8 (at 8 it hardly ever woke). The Heart has to be found as well as
  the target reached, in any order: "the score counts only once you find it" made every dig before it a waste.
- **"A rarer charm"** is one of 6 coins or more until stage 7 brings rarities.
- **The Creeping Gas and the Flood** both show how many digs are left before they act, and the Flood tints the row it takes next.

| Aim | Measured (bots) | Met? |
|---|---|---|
| Careful wins 45-55% | 54.3% of 1,200 | Yes |
| Middling wins 10-20% | 11.5% of 3,000 | Yes |
| Random never wins | 0 of 1,000 | Yes |
| Each boss cleared 60-95% of the time by careful play | 82% (the Fault Line) to 95% (the Creeping Gas) | Yes |

The stages after this one add tools and charms, so the numbers move again: stage 8 brings them back.

## 6. The tool belt

Dynamite is the only tool now. The belt gets **4 places**, holding any mix. Using a tool costs no dig.

| Tool | Price | What it does |
|---|---|---|
| **Dynamite** | 4 | As now: opens a 3 by 3 safely, ore there at x1 |
| **Flare** | 3 | Shows what one closed tile holds, without digging it |
| **Drill** | 5 | Digs a straight line of up to 4 tiles, scored one by one with your streak. Stops at gas and shows it |
| **Sandbag** | 3 | Put on a closed tile: if gas is there, it costs no lamp and keeps the streak |
| **Timber** | 3 | The next empty dig does not break the streak |
| **Sifter** | 2 | Counts the ore in one whole row or column |
| **Coffee** | 3 | +3 digs on this wall |

Also in the shop: **Lamp Oil** and **Bigger Pack** as now, and new **Assay Papers** (4 coins), one for each kind of ore.
Each one raises that ore for the run: Copper +10 Chips, Silver +15, Gold +25, Gem +40. They let a run be *about* Copper
or *about* Gems, as planet cards do for poker hands.

### What stage 5 built (rules 5, 2026-12-26)

- **All seven tools, the belt and the four Assay Papers.** A run begins with one dynamite. A tool is sold in the shop for half its
  price, so a full belt is never stuck.
- **Changed from the table above**: Sandbags cover the tile *and* every closed tile touching it, and the Sifter counts the row *and* the
  column of a tile.
- **The shop has four offers**, not three. Each is a charm 42% of the time, a tool 30%, Assay Papers 12%, Lamp Oil 9%, a Bigger Pack 7%.
- **Out of digs is not the end** while the belt has dynamite, a drill or coffee.
- **With the bosses**: the drill and dynamite each make 3 noise for the Sleeper, the Flood and the Creeping Gas count only digs, and in
  the Narrow Seam the drill has to start next to an open tile.
- **The page**: the belt is under the wall, in one row with Dig, Mark and Go up. On a phone held sideways Dig and Mark are icons only, so
  that the row fits between the two panels.

| Aim | Measured (bots) | Met? |
|---|---|---|
| Careful wins 45-55% | 54.5% of 400 | Yes |
| Middling wins 10-20% | 10.5% of 1,000 | Yes |
| Random never wins | 0 of 1,000 | Yes |

The targets did not have to move. How often careful play wins when one thing is never bought or used (400 runs each, so give or take
5 points):

| Without | Wins | | Without | Wins |
|---|---|---|---|---|
| Any tool | 48.3% | | Dynamite | 52.3% |
| Assay Papers | 50.3% | | Sandbags | 53.5% |
| Sifter | 51.5% | | Flare | 55.0% |
| Drill | 52.8% | | Coffee | 55.3% |
| | | | Timber | 55.8% |

No tool decides a run. For Flare, Coffee and Timber the bots show no gain at all, which may be the tools or how the bots use them:
stage 8 looked at the three again: they do help (section 7).

## 7. Forty charms

Owner's rule: a new charm needs its own mechanic, never a plain bonus with a new name. Of today's 11, five stay as they
are, and six that are only a bonus are reworked (the owner said yes). 29 are new. Three rarities: Common (4 to 5 coins), Uncommon (6 to 7),
Rare (8 to 9). Prices and numbers below are first tries for the bots.

**Kept (5):** Canary, Prospector, Lucky Strike, Steady Hands, Last Light.

**Reworked (6)**

| Charm | Now | Becomes |
|---|---|---|
| Geologist | +15 Chips an ore | An ore scores +15 Chips for each *gas* touching it: danger pays |
| Mule | +3 digs | Up to 4 unused digs come along to the next wall |
| Copper Top | Copper worth 40 | Copper scores again every open Copper connected to it |
| Gem Cutter | Gold and Gems double | Gold and Gems are put aside, then scored at your *best* Mult of the wall when you go up or run out of digs |
| Blaster | +1 dynamite a level | Ore opened by dynamite scores with your streak and adds 1 to it |
| Piggy Bank | Interest | Takes 1 coin at the start of each wall. Break it (sell it) to get double what it took, plus 1 for each boss beaten |

**New: reading the wall (6)**

| Charm | What it does |
|---|---|
| Old Map | Each wall starts with the ore count of one row and one column written at its edge |
| Loupe | An open tile also shows the *best* kind of ore touching it |
| Dowsing Rod | Once a wall, point at an open tile: it says how many steps away the nearest Gold or Gem is |
| Echo | Opening a free pocket shows one hidden ore somewhere on the wall |
| Moth | After an empty dig, every gas touching that tile is shown |
| Surveyor | Start each wall with one more tile open, one you choose. Gas can't be there |

**New: the streak (7)**

| Charm | What it does |
|---|---|
| Second Wind | When a streak of 4 or more breaks, the next ore starts at half of it, not at 1 |
| Strongbox | Your run of ore waits in it when you go up; the first ore of the next wall scores with all of it, once |
| Follow the Vein | An ore touching the last ore you dug counts as two in the streak |
| Ladder | Ore dug in climbing order (Copper, Silver, Gold, Gem) adds 2 Mult a step; a step down starts the climb again |
| Blind Faith | An ore touching no open tile adds 4 to the streak |
| Echoing Pick | Every fourth ore in a streak scores twice |
| Patience | An empty dig stores its place in the streak: the next ore adds 1 more for each one stored |

**New: ore (4)**

| Charm | What it does |
|---|---|
| Twin Lodes | Two of the same ore in a row: the second scores the Chips of both |
| Magpie | A Gem also scores all the Silver found on this wall |
| Collector | All four kinds dug on one wall: 5 coins and a Flare |
| Fossil Hunter | Each wall hides one fossil under an empty tile. Three fossils make a free Rare charm |

**New: gas and lamps (5)**

| Charm | What it does |
|---|---|
| Bottled Gas | Gas you hit becomes a Dynamite, if the belt has room. It still costs the lamp |
| Candle | Gas costs 4 digs instead of a lamp, while you have the digs |
| Last Lamp | On your last lamp, every ore adds 2 to the streak |
| Firedamp | Gas caught in a dynamite blast explodes too, opening its own 3 by 3 |
| Pit Pony | Once a wall, a dig that would hit gas stops: the gas is shown, and nothing is lost but the dig |

**New: digs and tools (4)**

| Charm | What it does |
|---|---|
| Night Shift | Out of digs, you may buy more at 2 coins each, up to 3 a wall |
| Straight Shaft | The third ore in a straight line, and each after it, costs no dig |
| Mirror | Every fifth dig also opens the tile on the opposite side of the wall, safely |
| Tinker | The first tool used on each wall is not used up |

**New: the shop and the haul (3)**

| Charm | What it does |
|---|---|
| Old Boot | Does nothing. Sells for 3 coins more after every wall |
| Foreman | The haul pays double while you dig on, but gas then costs 2 lamps |
| Apprentice | Does what the charm to its left does |

Total: 5 + 6 + 29 = 40. This list is meant to be argued with: the owner and friends can strike or add any of them before stage 6.

### What stage 6 built (rules 6, 2026-12-27)

- **The six reworks and the thirteen new charms**: 24 charms in all with the five that were kept. Runs in progress and old replays keep
  the charms as they were.
- **Changed from the tables above**: Gem Cutter scores its Gold and Gems at once, and scores the difference each time your Mult goes
  higher on that wall, so no points are held back until the end. Geologist counts gas you have not found, so the Chips can give a hint.
  The Surveyor's tile is chosen before the first dig, and gas that was there moves to a place no number tells of yet.
- **Two charms are used by hand**, once a wall: the Dowsing Rod and the Surveyor. They stand beside the belt while they can be used, and
  are taken in hand with the same click, tap, key or button as a tool.
- **What a charm holds for the next ore** (Strongbox, Second Wind, Patience, Ladder, Echoing Pick, Gem Cutter) stands under the Mult.
- **Two boss walls ask for less.** Without the plain bonuses, careful play fell under the aim, so the target of level 4 went from 250 to
  215 and that of level 8 from 1,080 to 1,000 (before each boss's own share).

| Aim | Measured (bots) | Met? |
|---|---|---|
| Careful wins 45-55% | 45.3% of 600 | Yes, at the low end |
| Middling wins 10-20% | 13.8% of 400 | Yes |
| Random never wins | 0 | Yes |

How often careful play wins when it is given one charm for free in the first shop (300 runs each, so give or take 6 points; with none: 46.0%):

| Charm | Wins | | Charm | Wins | | Charm | Wins |
|---|---|---|---|---|---|---|---|
| Lucky Strike | 64.3% | | Prospector | 57.0% | | Last Light | 45.0% |
| Strongbox | 64.3% | | Blind Faith | 56.7% | | Second Wind | 44.0% |
| Patience | 64.0% | | Follow the Vein | 56.3% | | Dowsing Rod | 43.7% |
| Geologist | 63.0% | | Mule | 54.7% | | Echo | 43.3% |
| Steady Hands | 61.3% | | Moth | 53.7% | | Blaster | 42.3% |
| Ladder | 61.0% | | Loupe | 53.3% | | Piggy Bank | 40.0% |
| Gem Cutter | 59.3% | | Canary | 52.3% | | | |
| Old Map | 57.3% | | Surveyor | 51.3% | | | |
| Copper Top | 46.7% | | Echoing Pick | 46.3% | | | |

Four are over the 15 points of stage 7 (Lucky Strike, Strongbox, Patience, Geologist) and are looked at again there. The charms at the
bottom show no gain with the bots, which may be the charms or how the bots use them: a bot does not use what the Rod says well.

### What stage 7 built (rules 7, 2026-12-27)

- **The sixteen other charms**, so all 40 are in, each with its own picture. Runs in progress and old replays keep the rules they began with.
- **Rarities**: 15 Common, 18 Uncommon and 7 Rare. The shop draws a rarity first (50%, 38%, 12%), then a charm of it, and each offer says
  which it is. Prices follow: 4 to 5 coins, 6 to 7, 8 to 9.
- **Night Shift has its own button** (Buy a dig), and the Apprentice can be moved in the shop. Both work with mouse, keys, a controller
  and touch.
- **Most targets are a little lower.** The normal walls ask 130, 170, 640 and 850 (they asked 130, 200, 660 and 860). The boss walls ask
  150, 170, 980 and 1,020 before each boss's own share (they asked 200, 215, 1,050 and 1,000).

**Changed from the tables above, for new runs:**

| Charm | What it does now, and why |
|---|---|
| Candle | Gas takes one more dig, not four: at four it was worse than losing the lamp |
| Fossil Hunter | The fossil is found by opening a tile that touches it, and two are enough for the Rare charm |
| Bottled Gas | Only the first gas dug into on each wall |
| Collector | Every kind *the wall holds*: Topsoil has no Gem |
| Magpie | Gold as well as Gems score the Silver |
| Straight Shaft | The three ores may be anywhere in one row or column, found one after another; the dig is given back |
| Foreman | The haul pays x3, not double |
| Pit Pony | It also ends the run of ore |
| Geologist | +10 Chips a gas, not +15 |
| Lucky Strike | x2 Mult for the first ore, not x3 |
| Strongbox | Keeps half the run of ore, not all of it |
| Patience | One more for the next ore, however many empty digs came before |
| Prospector | +2 Mult from the third ore of a run, not from the first |
| Ladder | An ore that is not a step up starts it again, the same kind too |
| Echoing Pick | Every third ore, not every fourth |

| Aim | Measured (bots) | Met? |
|---|---|---|
| Careful wins 45-55% | 50.6% of 1,500 | Yes |
| Middling wins 10-20% | 11.3% of 3,000 | Yes, at the low end |
| Random never wins | 0 of 300 | Yes |
| No charm moves the win rate by more than 15 points | Ladder: +14.8 | Yes, but close: the measure itself is give or take 4 |
| At least 40% of digs are a choice | 47% | Yes |

How often careful play wins when it is given one charm for free in the first shop (600 runs each, so give or take 4 points; with none: 52.5%):

| Charm | Wins | | Charm | Wins | | Charm | Wins |
|---|---|---|---|---|---|---|---|
| Ladder | 67.3% | | Blind Faith | 59.3% | | Apprentice | 54.8% |
| Geologist | 65.5% | | Collector | 59.0% | | Firedamp | 52.8% |
| Tinker | 65.0% | | Follow the Vein | 58.8% | | Old Boot | 52.8% |
| Steady Hands | 64.8% | | Loupe | 58.7% | | Echo | 52.3% |
| Bottled Gas | 64.8% | | Pit Pony | 58.0% | | Copper Top | 52.2% |
| Strongbox | 64.2% | | Foreman | 58.0% | | Blaster | 52.2% |
| Moth | 63.5% | | Mirror | 58.0% | | Straight Shaft | 51.3% |
| Old Map | 63.3% | | Twin Lodes | 57.5% | | Night Shift | 51.0% |
| Patience | 63.0% | | Candle | 56.8% | | Second Wind | 50.7% |
| Last Lamp | 62.2% | | Last Light | 56.3% | | Piggy Bank | 49.8% |
| Mule | 61.8% | | Prospector | 55.8% | | Dowsing Rod | 48.3% |
| Gem Cutter | 61.3% | | Magpie | 55.8% | | Fossil Hunter | 48.2% |
| Lucky Strike | 61.2% | | Surveyor | 55.5% | |  |  |
| Canary | 60.5% | | Echoing Pick | 55.0% | |  |  |

The charms at the bottom show no gain with the bots. That may be the charms, or how the bots use them: stage 8 looked at them again, with
Flare, Coffee and Timber.

### What stage 8 built (rules 8, 2026-12-27)

Runs in progress and old replays keep the rules they began with.

**Seven charms do more.** The bots won no more often with them than without, or Echo and Second Wind hardly more:

| Charm | What it does now |
|---|---|
| Piggy Bank | It holds 2 coins more for every boss beaten, on top of the triple |
| Dowsing Rod | It also shows any Gold or Gem within 2 steps |
| Echo | It also shows one hidden ore as each boss wall begins |
| Second Wind | When a run of 2 or more breaks, half of it stays |
| Blaster | It comes with a Dynamite, if the belt has room |
| Fossil Hunter | A fossil also pays 2 coins |
| Straight Shaft | An ore in the same column as one found before on the wall gives the dig back |

**Digs and targets**, levels 1 to 8 (a boss wall's own share comes on top, as before):

| | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Digs, rules 7 | 11 | 11 | 9 | 9 | 12 | 12 | 9 | 9 |
| Digs, rules 8 | 11 | 11 | 7 | 9 | 12 | 12 | 8 | 9 |
| Asks, rules 7 | 130 | 150 | 170 | 170 | 640 | 980 | 850 | 1,020 |
| Asks, rules 8 | 130 | 150 | 150 | 160 | 600 | 960 | 940 | 980 |

**Section 2, measured with everything in** (1,500 careful runs, 3,000 middling, 300 random):

| Aim | Measured | Met? |
|---|---|---|
| Careful play wins 45 to 55% | 53.0% | Yes |
| A middling player wins 10 to 20% | 10.6% | Yes, at the low end |
| Random digging never wins | 0 of 300 | Yes |
| At least 3% of careful runs end on each level from the third on | 9, 9, 2.7, 8, 11 and 6% | All but level 5, by a little |
| At least 40% of digs are a choice | 46% | Yes |
| 60 to 80% of the digs are spent on a normal wall | 66, 61, 81 and 63% | Yes, but level 5 by a point |

**What each charm is worth**: careful wins with that charm alone in the shop. With none it is 54.5%. Echo and "none" are 1,500 runs each;
the others are 600, so two charms within about 5 points of each other may be equal.

| Charm | Won | | Charm | Won | | Charm | Won |
|---|---|---|---|---|---|---|---|
| Ladder | 68.7% | | Moth | 62.3% | | Firedamp | 57.5% |
| Tinker | 68.3% | | Mule | 61.8% | | Magpie | 57.2% |
| Geologist | 68.3% | | Twin Lodes | 61.3% | | Straight Shaft | 57.0% |
| Blaster | 67.7% | | Follow the Vein | 61.3% | | Last Lamp | 56.8% |
| Old Map | 67.2% | | Pit Pony | 60.8% | | Last Light | 56.5% |
| Bottled Gas | 66.7% | | Prospector | 60.8% | | Mirror | 56.0% |
| Steady Hands | 64.8% | | Second Wind | 60.7% | | Fossil Hunter | 55.3% |
| Strongbox | 64.7% | | Loupe | 60.0% | | Candle | 54.8% |
| Gem Cutter | 64.7% | | Blind Faith | 60.0% | | Copper Top | 53.7% |
| Canary | 64.0% | | Collector | 59.2% | | Old Boot | 53.2% |
| Patience | 63.7% | | Surveyor | 59.2% | | Night Shift | 52.0% |
| Dowsing Rod | 63.0% | | Foreman | 58.0% | | Piggy Bank | 51.8% |
| Lucky Strike | 62.7% | | Apprentice | 58.0% | | | |
| Echo | 62.7% | | Echoing Pick | 57.5% | | | |

None is over the 15 points of stage 7. Echo was at first (72%, with an ore shown on *every* wall), so it shows one on boss walls only.

- **Prices and odds stay.** The Rare charms win 62.0% on average, the Uncommon 60.4% and the Common 59.9%: the order is right, and the
  price is not what makes a charm good or bad.
- **Flare, Coffee, Timber and Night Shift stay.** Given free, with nothing else bought, each takes the careful bot further: to level 4.8, 5.4,
  5.0 and 5.0 on average, against 4.5 with nothing.
- **The wiki** was read through with its pictures. In windows under about 1,270 pixels wide, an item's picture ran over the words beside it, in nine
  games' wikis. That is fixed in the style they share, and every game's wiki test now looks for it.

**What bots cannot tell:** whether it is fun, and whether a person reads the wall as well as the careful bot does. That takes people playing.

## 8. The look

- **The place**: the green table goes. The wall sits in a drawn mine face with timber props, and the background darkens
  layer by layer: brown soil, pale limestone, blue-black basalt, violet crystal. A depth marker shows how far down you are.
- **Tiles**: drawn rock with 4 variants a layer so that no two walls look stamped, a cracked face for hard rock, a
  hollow with a shaded edge for open tiles, and drawn Copper, Silver, Gold, Gem and gas.
- **Light**: your lamps are real lamps at the wall, and the picture dims as they go out (numbers always stay readable).
- **Motion**: the pick lands, the tile cracks and falls in 3 frames; ore flies to the score; Chips, then Mult, then
  the total count up; the streak shows as a chain of links that snaps when it breaks. Gas puffs and a lamp goes out.
  Free pockets open as a ripple. Everything is quick (under 400 ms), can be tapped through, and is still with reduced
  motion on.
- **Pictures for everything**: all 40 charms, 7 tools, 4 papers, 11 bosses. No emoji and no "✦".
- **Numbers**: gas and ore told apart by shape and side as well as colour, for colour-blind players.
- **Sound**: the site kit's own sounds, as now. No music.

All of it is original pixel art, made with the repo's pixel-art tool (about 110 small pictures).

**Controls**: as now, plus a tool belt: number keys 1 to 4 or the shoulder buttons pick a tool, touch taps it and then a
tile. Every new screen works with keyboard, controller and touch, on a 390 px phone and in landscape.

### What stage 3 built (2026-12-26)

The rock of the four layers, open hollows, ore, gas, lamps, pillars, hard rock and the timber frame are drawn, with a picture for each of
the 11 charms and 3 supplies. The numbers differ by shape and side as well as colour: gas is a red circle on the left, ore a gold diamond on
the right, the two together a blue square. The wiki draws its walls with the same pictures and the same code as the game.

## 9. Keeping runs, replays and stars safe

Today a record does not say which rules it was played under, and opening one always uses the newest rules. If the rules
simply changed, every saved run and old replay would break, and the server, which replays a run to pay its stars, would
refuse finished ones. So this comes **before** any rule changes:

- New records begin with `v` and a rules number, as Bubblebop's do. A record without one is rules 1.
- Today's rules are kept, frozen, in their own file. A run in progress is finished under the rules it began with, an old
  replay plays as it was, and both are paid the same stars.
- A test holds a set of real rules 1 records and checks that each ends on the same score, forever.
- Live watching, clip links and spectator bets follow the run's own rules number.
- **Stars do not change**: 5 a level and 20 for the win, 60 for a whole run.
- The wall stays 63 tiles because a record writes a tile as one letter (64 at most).

## 10. The work, in order

One pull request at a time, each merged before the next begins. Each has its own tests, and the wiki is updated in the same pull
request, with pictures, so friends never see a stale page.

| Stage | What | Done when |
|---|---|---|
| **1. Ground** | The stuck-wall bug (its own small pull request first). Then the rules number, frozen rules 1, the pinned records, and the bots in the repo as `tools/deepvein_sim.mjs` | Old records end the same; the bots reproduce section 1 |
| **2. A real contest** | Digging on, the four layers and their shapes, new digs and targets, veins tried | The bots meet section 2 with today's 11 charms |
| **3. The mine** | The whole look: rock, ore, gas, lamps, light, motion, pictures for the 11 charms | Screenshots of every layer on desktop and phone shown to the owner |
| **4. Boss walls** | 11 bosses, the boss notice, the boss reward | Each boss is played in a test; none is below 60% or above 95% cleared by careful play |
| **5. Tool belt** | 6 new tools, the belt, Assay Papers | Every tool used by keyboard, controller and touch |
| **6. Charms, first half** | The 6 reworks and the 13 reading and streak charms | Each charm's effect is played in a test |
| **7. Charms, second half** | The 16 others, rarities, shop odds | As above. No charm moves the win rate by more than 15 points alone |
| **8. Tuning** | Long bot runs for targets, prices and odds; the wiki read through page by page | Section 2 met with everything in |

Rules may change in stages 2 and 4 to 8, and each such stage takes the next rules number. Bots are good at finding what is too easy
and bad at judging what is *fun*, so stages 2, 4 and 8 also need real people: the numbers there are a first try until the
owner and friends have played.

**Risks**
- *Things that clash*: 40 charms, 11 bosses and 4 layers make thousands of mixes. A test plays random runs with random charms on every
  boss, checking that no run gets stuck and that every record replays to the same end.
- *The Creeping Gas and the Flood* change the wall mid-level. They are the hardest to show fairly; if they feel unfair,
  they are cut rather than explained.
- *Too much to read on a phone*: the belt and the boss rule take room. The phone layout is drawn in stage 3 with both in it.

**Not in this plan**: more than one starting miner, daily runs, an endless mode, multiplayer.

## 11. The owner's decisions (2026-12-26)

| Question | Decision |
|---|---|
| Start building? | **Yes, all stages in order.** One pull request at a time, merged when its gate passes; screenshots of the new look at stage 3 |
| How hard? | **Careful play wins about half of runs** |
| How long is a run? | **8 levels**, in four layers of a normal wall and a boss wall. 60 stars for a full run, as now |
| May the six plain charms change? | **Yes, all six**, for new runs only |
