# Pokespire

The owner, 2026-12-12: "I think I want to do pokemon Slay the spire." A single-player deckbuilder roguelike with
Pokémon. It is a genre, not a copy: Pokespire's cards, enemies, relics and words are its own, built from Pokémon's
moves and abilities.

## 1. What the owner asked for

- **Runs** on randomly generated, node-based maps.
- **A card for every move.** Each monster has its own deck, and the cards it may have come from its real moveset.
- **Health** is set by balancing, not by base stats. **A Tackle card does the same damage whoever uses it.**
- **Conditions:** Pokémon's status conditions, hazards and weather, the deckbuilder conditions, and enemies that show
  their intents.
- **Single player only.** Each region is its own campaign.
- **First step:** "make a card for every Pokémon move & ability before we start developing the game more."

## 2. The owner's rulings (2026-12-12)

| Question | Ruling |
|---|---|
| Scale | Deckbuilder numbers: 3 energy a turn; Tackle is a 1-energy card for about 6 damage; damage grows with the move's power; cost 0 to 3; monster health in the tens. |
| Accuracy | Cards always hit. A low-accuracy move becomes a stronger card instead. |
| Types | Super effective x1.5, not very effective x0.5, immune x0, shown as you aim. No same-type bonus (a move does the same damage whoever uses it). |
| Abilities | Each ability is a Power card. A Pokémon's own ability starts every combat in play (no energy, no draw). Other abilities' cards can turn up as rare rewards. |
| PP | Ignored, and not shown at all. |
| Your side | You start a run with 1 Pokémon and may have up to 3 by its end. |
| Movesets | Everything a Pokémon learns: level-up, TM, tutor and egg moves. |
| Conditions | Merged with the deckbuilder's. Stat changes become Strength / Dexterity / Weak / Vulnerable / Frail; Pokémon statuses, weather, terrain and hazards stay their own. |

### Second round of rulings (2026-12-12, after the cards were made)

| Question | Ruling |
|---|---|
| Your team in battle | **All of your Pokémon fight at once**, side by side (1 at the start of a run, up to 3), **each with its own deck, its own hand and its own 3 energy** a turn, and its own HP. Partner moves and team abilities help your other Pokémon directly. |
| Enemy targets | **Each enemy intent names which of your Pokémon it will hit.** Follow Me / Rage Powder-style cards redirect it. |
| Held items | **Yes.** Each Pokémon holds one item, found on the map (berries are used up, other items stay). The item moves and abilities work as in Pokémon. |
| One-hit KO / halving | Kept as made. KO moves never finish elites or bosses (they deal 12); halving moves Exhaust. |
| Self-fainting cards | Final Gambit, Memento, Explosion and the like **can't be played while that Pokémon is your last one standing**. With 2-3, they work, and the fainted one is out until healed. |
| Escapes | Teleport, Roar, Whirlwind, Emergency Exit, Wimp Out and Run Away end a normal fight (or send one enemy away) **with no reward** for it. They never work on elites or bosses. |
| Drawback and dud cards | **Each gets an upside** (Slow Start, Truant, Defeatist, Klutz, Stall, Splash, Celebrate, Hold Hands, Heavy Metal, Light Metal, Illuminate, and the near-blanks Stalwart and Propeller Tail). |
| Sketch | **Permanent**: it Exhausts and adds a copy of the enemy's last card to your deck for the rest of the run. |
| Grass Pelt | A bug in the overworld game (it did nothing): fixed there (PR 1875). |
| Stolen items (2026-12-13) | An item stolen from an enemy is **yours for the rest of the run**. |
| Enemy items (2026-12-13) | **Always shown** on the enemy, like its intent (so Frisk stops enemies' berries instead of revealing them). |
| Sketch (2026-12-13) | **Replaces itself**: it leaves the deck for good and the copied card takes its place. |
| Perish (2026-12-13) | Perish Song / Perish Body deal 12 to elites and bosses instead of fainting them. |

### Fourth round of rulings (2026-12-13, monsters)

| Question | Ruling |
|---|---|
| Enemy decks | **No exact deck.** The owner: "it should be probability based to keep the experiences variable." |
| The odds | **Level-up moves it would know at that point are likeliest**; its other learnable moves (TM, tutor, egg) are rarer; the strongest moves are rarer at low levels. |
| When it is dealt | **A new deck each fight** (about 8-12 cards). Its intents come from that deck, so it repeats cards within a fight. |
| Starter deck | A **set** deck, only when you start as a Pokémon or catch it: **the 4 moves it would know at that level, with copies of the attacks and a Block card, 10 cards**. Every one of a species starts the same; the deck grows from rewards. |
| Engine rules (section 4) | **Kept** as built. |

### Fifth round of rulings (2026-12-13, the run)

| Question | Ruling |
|---|---|
| The main game | The owner: "a series of randomly generated node maps that mirrors the slay the spire experience", **set in a randomly generated region** like a Kanto or Hoenn. |
| Story campaigns | **Separately**, a story campaign for each canon region, where the enemies are **only that region's Pokémon** (stage 4). |
| A run's length | **4 maps**: 3, each ending at a Gym Leader, then **the League** (the Elite Four, then the Champion). |
| Catching | **Both**: after beating a wild Pokémon you may catch it instead of taking a card, and tall-grass nodes let you catch 1 of 3. Up to 3 Pokémon. |
| Your first Pokémon | **1 of 3 random** first stages of different types. |
| The species | A random region may hold **all 1,778** of the game's species, the fan-made ones too. |
| Money | **Poké Dollars that exist only inside a run** (won in fights, spent at Marts, gone when the run ends). Stars stay the account's only currency. |
| Held items | **Berries and the classic held items** (about 40; Pokespire's list, the owner may correct it). |
| Relics | The owner: "Badges & Key Items can be like Relics": kept for the whole run and always on. |

### Sixth round of rulings (2026-12-13, campaigns and the page: "Go for both")

| Question | Ruling |
|---|---|
| A campaign's shape | **8 shorter maps** (8 floors each), one per Gym in the region's own order, then the League. |
| Characters | **The canon names, types and aces**, with the **rival** and the **villain team** as elite fights on the way. |
| Losing a campaign | **It ends**, as a run does: start over. |
| Stars | **About 100 for a full run**: 2 for each fight won, 10 a Gym, 10 an Elite Four member, 30 the Champion. A campaign pays the same, plus **100 the first time** you become that region's Champion. The server replays the run's record before paying. |

### Seventh round of rulings (2026-12-13, the look)

The owner: "I want this game to have really good graphics. The cards should look beautiful. The monsters too. I want
each region to look meaningfully different in a flavorful & canonically correct way."

| Question | Ruling |
|---|---|
| Card art | **Drawn in code now, painted later.** Every card gets a drawn picture; a painted image put in `pokespire/art/` replaces that card's drawing in the same frame. |
| Monsters | **The game's own pixel sprites, staged well**: large and crisp, on a platform with a shadow, and animated. |
| Regions | **Everything themed**: its own colours and trim, the land each road crosses, its own map with its Gym towns, its canon badges with the game's badge art. A random region gets a look made from its name. |

## 3. Stage 0: the cards

Each card is made by `tools/pokespire_gen_cards.mjs` from:

- the game's own move list (`overworld/data/moves_battle.json`: 882 moves);
- Pokémon Showdown's move data (MIT; the subset vendored in `tools/pokespire/`) for each move's effects;
- the abilities (`overworld/data/species_abilities.json`: 318, with Showdown's short texts for the 300 official ones).

A move with a plain shape becomes a card by the rules below. A move with an effect of its own (Low Kick, Counter,
Metronome, ...), and every ability, has a hand-made card in `tools/pokespire/curated_*.json`. The generator says how many
of each there are, and a test fails if a move or an ability has no card.

### Move cards by rule

- **Kind.**
  - A move with power is an **Attack**.
  - A status move is a **Skill**.
  - An ability is a **Power**.
- **Cost.**
  - Cost goes by the move's power, after the accuracy bonus: up to 60 costs 1, up to 100 costs 2, and over 100
    costs 3.
  - A priority move of 50 power or less costs 0.
  - Status moves cost 1, or 0 for a small effect, or 2 for a large one.
- **Damage.** Power x a rate by cost: 0.11 at cost 0, 0.15 at cost 1, 0.17 at cost 2, 0.19 at cost 3.
  - Tackle (40, cost 1): 6.
  - Thunderbolt (90, cost 2): 15.
  - Hyper Beam (150, cost 3): 29.
- **Accuracy.** Below 100%, damage is x(1 + the accuracy missing): Thunder (110, 70%) is power 143 and does 27.
- **Multi-hit.** Hits 2 to 5 times counts as 3 hits. Cost goes by the total power; damage is per hit.
- **Spread moves** (all foes) hit every enemy for x0.75.
- **Recoil and drain.** Recoil loses that share of the damage dealt; drain heals that share.
- **Secondary effects** are certain on a card, but scaled by their chance.
  - Burn and Poison stacks: 4 x chance, at least 1.
  - Paralysis, Sleep, Freeze and Flinch are kept only at a chance of 20% or more.
  - A stat change at a chance under 20% is dropped.
- **Stat changes.**
  - On yourself:
    - Attack or Sp. Atk +n: Strength +n.
    - Defense or Sp. Def +n: Dexterity +n.
    - Speed +n: draw n next turn.
    - Evasion +n: Block 4n.
  - Lowered on yourself: the matching debuff on yourself.
  - On a target:
    - Attack or Sp. Atk -n: Weak n.
    - Defense or Sp. Def -n: Vulnerable n.
    - Speed -n: Frail n.
- **Healing** (Recover and the like) heals half of the move's share of max HP, and Exhausts.
- **Weather, terrain, hazards and screens** set the field condition (section 4).
- **A switching move** (U-turn) swaps your active Pokémon, or draws 1 when you have only one.

### Conditions (Pokespire's own definitions; the owner may correct any)

| Condition | What it does |
|---|---|
| Strength / Dexterity | +1 damage per hit / +1 Block per Block card, for each point. |
| Weak / Vulnerable / Frail | For N turns: deals 25% less / takes 50% more attack damage / gains 25% less Block. |
| Burn N | Loses N HP at the end of its turn, then N goes down by 1; while Burned it deals 25% less attack damage. |
| Poison N | Loses N HP at the end of its turn, then N goes down by 1. |
| Badly Poisoned N | As Poison, but N goes UP by 1 each turn. |
| Paralysis N | For N turns: an enemy's attack intents deal 50% less; you draw 1 fewer card. |
| Sleep N | Skips its next N actions (an enemy's intent shows it asleep); you can play no Attacks. Wakes when hit for 10 or more. |
| Freeze | Skips its next action; a Fire attack thaws it. |
| Confusion N | For N turns: an enemy's next attack hits itself; your cards cost a random 0 to 3 when drawn. |
| Flinch | The target's next action this turn is cancelled (only if it has not acted). |
| Buffer N | The next N times it would lose HP, it doesn't. |
| Block | Absorbs damage until its owner's next turn. |

| Field | What it does |
|---|---|
| Weather (5 turns) | Rain: Water attacks +50%, Fire -50%. Sun: Fire +50%, Water -50%. Sand: at each turn's end every non-Rock/Ground/Steel loses 2 HP; Rock gains 3 Block a turn. Snow: Ice gains 3 Block a turn; Hail as Sand for non-Ice. |
| Terrain (5 turns) | Electric: Electric attacks +30%, no Sleep. Grassy: everyone heals 1 at turn's end, Grass +30%. Psychic: Psychic +30%, priority (cost-0) attacks cannot target. Misty: Dragon -50%, no new statuses. |
| Hazards (the enemy side, all combat) | Spikes (up to 3 layers): each enemy loses 2 / 3 / 4 HP at the start of its turn. Toxic Spikes: each enemy that enters gets Poison 3. Stealth Rock: each enemy loses 3 x its Rock weakness at the start of its turn. Sticky Web: each enemy that enters gets Frail 2. |
| Screens (3 turns) | Reflect / Light Screen: your side takes 25% less attack damage (both: 40%). Aurora Veil: as both, only in Snow. |

## 4. Stage 1: the combat engine (`pokespire/js/combat.js`, built 2026-12-13)

Pure and seeded: `newCombat(opts)`, `legal(S)`, `act(S, action)`, `view(S)`. A replay is the opts plus the actions.
`overworld/tests/pokespire_combat_test.mjs` checks that every effect word the cards use is handled, plays every card,
fuzzes 400 random combats over the whole card set, and plays the owner's rulings.

**A round.**
1. Your turn. Each of your Pokémon loses its Block, gets 3 energy and draws 5 (more or fewer from its cards and
   abilities). You play any of your Pokémon's cards in any order, each from its own hand with its own energy.
2. End turn. Each of your Pokémon: end-of-turn abilities, then Burn / Poison / Regen / Bound / Seeded tick, timed
   conditions go down by 1, and the hand is discarded (Retain keeps cards).
3. The enemies act in turn: each loses its Block, takes hazard damage, then plays its intent and ticks as you did.
4. Weather, terrain, rooms and screens count down. New round: each enemy turns over the next card of its own deck as
   its intent, naming its target (Follow Me / Lightning Rod pull it; Psychic Terrain and Dazzling stop priority).

**What the engine had to decide** (the owner may correct any):

| Rule | The engine's choice |
|---|---|
| Delayed cards (Fly, Solar Beam, Wish) | The whole card lands at the start of your next turn (Future Sight: the turn after). |
| Flinch | Cancels an enemy's intent this round. On your Pokémon it does nothing but trigger Steadfast (you act first). |
| Freeze | An enemy skips its next intent. Your frozen Pokémon can't play Attacks that turn. |
| Confusion | An enemy's next attack hits itself for half its damage (at least 3). Your cards cost 0-3 at random when drawn. |
| Taunt / Disable / Encore / Torment | No Skills / not the last card played / only the last card played / not the same card twice. |
| Infatuated, Paralysis (enemy) | Its attacks deal 50% less. |
| Haste (Tailwind) | Draw 1 more card each turn. |
| Bound / Seeded | Lose 3 HP at the end of each turn (Seeded: an enemy heals it). |
| Drowsy (Yawn) | When it runs out, Sleep 2. |
| Critical hits | Only from Focus (x1.5) and Super Luck / Sniper. Lucky Chant stops Focus. |
| Hazards | Toxic Spikes and Sticky Web land on the enemies at once (everyone is already in the fight); Spikes and Stealth Rock hit each enemy at the start of its turn. |
| Screens | Reflect: Physical attacks x0.75. Light Screen: Special x0.75. Both or Aurora Veil: x0.6. |
| Major statuses | One at a time (Burn, Poison, Badly Poisoned, Paralysis, Sleep, Freeze), as in Pokémon. Misty Terrain stops new ones. |
| Variable damage | "Deal 6, +2 for each ..." is one hit (Low Kick, Punishment, Trump Card). |
| Sudden death (stage 2) | From the end of round 20, every Pokémon loses 2 HP, then 4, 6, ... each round, the enemies first. It ends fights nobody can win (a Ghost-only deck against a Normal-type). |

## 5. Stage 2: the monsters (`pokespire/js/monsters.js`, built 2026-12-13)

`tools/pokespire_gen_species.mjs` writes `pokespire/js/species.js` from the game's own data: all 1,778 species, with
their level-up moves and levels, their other learnable moves (TM, tutor, egg), abilities, types, sprite and evolutions.
No base stats. `overworld/tests/pokespire_monsters_test.mjs` checks the rulings below.

**The set starter deck** (`starterDeck(species, level)`), when you start as a Pokémon or catch it:
- the moves it knows at that level, as in Pokémon (the last 4 level-up moves at or below it);
- one of each Skill, and **Guard** (Pokespire's own card: 1 energy, 5 Block);
- copies of its attacks for the rest, shared out from the cheapest up, to 10 cards;
- a Pokémon that knows no attack yet (Magikarp, Abra) also gets its first one, or Struggle if it has none;
- its first ability.

Charmander at 5: Growl, Guard and 8 Scratch. Pikachu at 30: Double Team, Guard, 3 Quick Attack, 3 Slam, 2 Thunderbolt.

**An enemy's deck** (`dealDeck(species, level, rank, seed)`), new each fight:
- 8 cards for a normal enemy, 10 for an elite, 12 for a boss;
- the odds are shared by group: **55% the moves it knows, 20% its earlier level-up moves, 25% everything else** (TM,
  tutor, egg, later level-up). A group it has none of passes its share on, so a Pokémon with sixty TM moves still mostly
  plays its own;
- among the moves it doesn't know, a 3-cost card is rarer at low levels (x0.1 up to level 5, full at 50), and so is a
  2-cost one (from x0.25);
- each card dealt halves that card's odds, and no more than 3 copies of one (unless it has too few moves);
- at least a third are attacks;
- it rolls one of its own abilities.

A level-5 Pidgey: about 56% Tackle and Sand Attack, the rest Gust, Aerial Ace, Agility, Protect, U-turn and the like.

**Health** (`hpFor(level, who)`), by level and rank, never by species: your Pokémon 36 + 0.6 per level; normal enemies
30 + 0.6; elites 60 + 1.0; bosses 105 + 1.8. Tuned by `tools/pokespire_sim.mjs`, where a starter deck fights random
enemies at its own level, played by a plain player (`pokespire/js/autoplay.js`, which never plans ahead, so it's a floor):

| Fight (starter deck) | Won | HP lost when won | Rounds |
|---|---|---|---|
| Normal, levels 5-50 | 93-97% | 13-28% | 3-4 |
| Elite | 77-92% | 25-43% | 5-7 |
| Boss | 47-69% | 40-51% | 8-10 |

A boss is meant to need a deck the run has grown. The few normal fights lost are mostly type immunities (a Normal-only
deck against a Ghost); the map (stage 3) can keep those from a run's first fights.

## 6. Stage 3: the run (`pokespire/js/run.js`, built 2026-12-13)

Pure and seeded like the combat: `newRun({ seed })`, `legalRun(R)`, `actRun(R, action)`, `viewRun(R)`. A replay is the seed plus
the actions. `overworld/tests/pokespire_run_test.mjs` checks it, including 24 whole runs played by a plain player.

**The region.** Each run makes one: a name, 3 towns, 3 Gym Leaders of 3 different types, an Elite Four of 4 more types and a
Champion. Its Pokémon are 60 random evolution lines (no legendaries in the wild). On map 1 the wild Pokémon are first
stages, on map 2 up to second stages, on map 3 any, and in the League final stages.

**The maps** (as in the genre): 15 floors, 7 columns, 6 paths that never cross, then the Gym.
- Floor 1 is fights; floor 9 is treasure; floor 15 is a Pokémon Center.
- Elsewhere: fight 45%, event 20%, elite 10%, Pokémon Center 10%, tall grass 9%, Poké Mart 6%.
- No elite or Pokémon Center before floor 6, and no two elites, Centers, Marts or grass nodes in a row.
- The League is a fixed line: a Mart or a Center, then each of the Elite Four with a Center between, then the Champion.

**Levels.** Enemies go from level 5 to 16 on map 1, 16 to 30 on map 2, 30 to 44 on map 3 and 46 to 52 in the League.
Each of your Pokémon gains a level for each fight it wins, up to its map's last level. At its level a Pokémon evolves,
keeping its deck and its ability.

**The fights.**

| Node | Enemies |
|---|---|
| Fight | 1 wild Pokémon (from map 2, sometimes 2). A run's first fights never pick one your whole team can't hurt. |
| Elite | An Ace Trainer's strong Pokémon, 2 levels up. |
| Gym | The Leader's type: a boss (map 2 adds a partner, map 3 an elite partner). |
| Elite Four | 2 elites of the member's type. |
| Champion | A boss and an elite. |

**After a win** you get Poké Dollars (fight $10-20, elite $25-35, Gym $90-110), and you choose:
- 1 of 3 cards, each for one of your Pokémon (from its moveset; elites and Gyms favour costlier cards);
- or, after a wild fight, **catching** the Pokémon you beat (it joins with its set starter deck);
- elites and Gyms also drop an item.

After a Gym the whole team is healed and the next map begins. Losing every Pokémon ends the run. A team of 3 must release
one to catch another.

**The other nodes.**
- **Pokémon Center:** heal every Pokémon 30% (reviving the fainted), or one forgets a card.
- **Poké Mart:** 5 cards ($40 / $50 / $75 / $110 by cost), 3 held items, a key item, and forgetting a card ($75, +$25 each time).
- **Tall grass:** catch 1 of 3 wild Pokémon.
- **Treasure:** a key item (or a held item once you have them all) and $20-40.
- **Events:** a Move Tutor (a TM or tutor move), the Day Care (+2 levels), a berry tree, a hot spring (heal 20%), an
  ambush (a wild fight for more money), a lost item, a Rare Candy.

**Held items** (`pokespire/js/items.js`, 48). Each Pokémon holds one; the rest wait in the bag and can be swapped outside
fights. A berry is eaten and gone; any other item comes back after a fight even if knocked off. Their effects use the
ability cards' words, in play while held (Embargo, Magic Room and Klutz turn them off).
- **Berries:** Oran, Sitrus, Lum, Cheri, Chesto, Pecha, Rawst, Aspear, Liechi, Ganlon, Salac.
- **Held items:** Leftovers, Choice Band / Specs / Scarf, Life Orb, Expert Belt, Muscle Band, Wise Glasses, Focus Sash,
  Rocky Helmet, Assault Vest, Quick Claw, King's Rock, Scope Lens, Bright Powder, Mental Herb, Covert Cloak, Safety
  Goggles, Air Balloon.
- **The 18 type boosters** (Charcoal and the rest): their type's attacks deal 20% more.

**Badges and key items, the relics** (`pokespire/js/relics.js`). Kept for the whole run, never held, never used up; each is in
play on every one of your Pokémon in every fight, or changes the run itself.
- **A badge** for each Gym, named by its type (Cinder Badge, Tide Badge, ...: Pokespire's own names): your attacks of that
  type deal 20% more, and attacks of that type deal 20% less to you.
- **Key items** (12): treasure holds one while any are left, an elite drops one a third of the time, and each Poké Mart sells
  one ($180).

| Key item | What it does |
|---|---|
| Amulet Coin | Win 50% more Poké Dollars from fights. |
| Exp. Share | Your fainted Pokémon gain levels from a win too. |
| Shiny Charm | Card rewards offer 4 cards instead of 3. |
| Poké Radar | Tall grass shows 4 Pokémon instead of 3. |
| Itemfinder | Every third fight you win, find a berry. |
| Berry Pouch | A berry eaten in a fight is back afterwards. |
| Coin Case | Everything at a Poké Mart costs 20% less. |
| Town Map | Pokémon Centers heal 50% instead of 30%. |
| Poké Flute | Your Pokémon can't fall Asleep. |
| Silph Scope | At the start of a fight, every enemy is Identified (it loses its type immunities). |
| Running Shoes | Draw 1 more card on the first turn of each fight. |
| Bicycle | Gain 1 more energy on the first turn of each fight. |

A plain player (`chooseRun` in `pokespire/js/autoplay.js`) wins about a quarter of its runs. Most of its losses come on
map 2, the first map with two wild Pokémon at once.

## 7. Stage 4: the story campaigns (`pokespire/js/campaigns.js`, built 2026-12-13)

`newRun({ seed, campaign: 'kanto' })` plays a canon region instead of a random one: Kanto, Johto, Hoenn, Sinnoh, Unova,
Kalos, Alola, Galar or Paldea. `overworld/tests/pokespire_campaign_test.mjs` plays 2 whole campaigns of each.

- **Only the region's Pokémon.** A region's Pokémon are its National Dex numbers (Kanto 1-151 ... Paldea 906-1025) and
  its own forms (Alolan, Galarian, Hisuian for Sinnoh, Paldean). Every wild Pokémon, every catch and every trainer's
  Pokémon is one of them; legendaries are never wild.
- **The owner's rule wins over the canon.** Where a canon ace is from another region, one of the region's own Pokémon of
  that type stands in. Johto's Falkner leads with Noctowl, not Pidgeotto, and Johto's Champion Lance with Kingdra.
- **The maps.** 8 maps of 8 floors, levels 5-11 on the first up to 47-53 on the eighth, then the League at 54-60. A map
  has treasure on floor 5, and no elite or Pokémon Center before floor 4.
- **The Gyms**, in canon order with the canon leaders:
  - the leader's own ace, with a partner from the third Gym (an elite one from the sixth);
  - the badge is the relic, as in a run;
  - Alola's trial captains and kahunas stand in for its Gyms, and Galar's Champion Cup finalists for its Elite Four.
- **The League.** The canon Elite Four with their aces, then the canon Champion.
- **The story**, on floor 3, which every path crosses:
  - **the rival** on maps 2, 4 and 7, leading with the starter that beats yours and evolving as the badges mount;
  - **the villain team's grunts** on maps 3 and 5 (Team Rocket, Aqua, Galactic, Plasma, Flare, Skull, Macro Cosmos,
    Team Star);
  - **its boss** on map 6.
  - These are elite fights, with an elite's reward.
- **Your first Pokémon** is one of the region's starter trio.
- **Losing** ends the campaign, as it ends a run.

A plain player wins about 28% of campaigns.

## 8. Stage 5: the page and the house rules (`pokespire/index.html`, built 2026-12-13)

The game is in the Games switcher and on the home page at `/pokespire/`. It follows `Plans/NEW_GAME_RULES.md` with no
waiver (`overworld/tests/game_rules_test.mjs`).

- **The page** (`pokespire/js/main.js`, `css/pokespire.css`) draws only from `viewRun()`, and its buttons are made from
  `legalRun()`, so it can offer nothing the rules don't take. Screens: the menu (a random region, the 9 story
  campaigns, replays), choosing a partner, the node map, the fight (each Pokémon's card, HP, Block, conditions and item;
  each enemy's intent and its target; the hand of the Pokémon picked; End turn), rewards and catching, the Pokémon
  Center, the Poké Mart, events, tall grass, the bag and the relics.
- **The look and sounds:** Micatro's kit (`micatro/css/micatro.css`) and the kit's button sounds (`site/ui/sfx.js`).
- **Controls**, all three, each alone (`pokespire_ui_test.mjs` plays a run by each):
  - keyboard: arrows / WASD move the ring, Z picks, X backs out, Q / E change whose hand is shown, V ends the turn,
    C opens the bag, Enter the options;
  - controller: the same on the d-pad and buttons;
  - touch: tap anything, in portrait and landscape.
- **Saves** (`js/save.js`): the run is its record, written after every action; a reload resumes on the exact step.
  Nothing is ever wiped or migrated.
- **The record** (`js/record.js`): a run is its seed, its campaign and its actions, each written as its place among
  the moves the rules took then (two letters). So a record can only hold legal moves, and it is the save, the replay
  link, and what the server checks.
- **Stars** (`server/starpay.mjs` `pokespireEarn`): a run that pays is begun with the server's seed. When it ends
  the page sends the record; the server plays it again and pays 2 for each fight won, 10 a Gym, 10 an Elite Four
  member, 30 the Champion, and 100 the first time the account becomes a canon region's Champion. Once a run. A
  guest earns nothing (the end screen says to sign in); a typed seed is practice.
- **Watching live:** `publish-pokespire` / `pokespire-state`; friends see "Playing Pokespire — Kanto · map 3" and
  watch at `/pokespire/?spectate=<user>`, read-only.
- **Replays and clips:** `/pokespire/?replay=<seed>.<campaign>.<acts>` steps through a finished run; "Moment" copies
  a link to that move (`&t=`). The last 10 runs are kept on the device and listed in the site's replay library.
- **Bets:** spectators may bet on a run until its second badge; becoming Champion wins.

A campaign's story text is stage 9 (section 12); the look is stage 6 (section 9).

## 9. Stage 6: the look (built 2026-12-13)

`overworld/tests/pokespire_art_test.mjs` checks the drawings; `pokespire_ui_test.mjs` checks them on the page.

**The cards** (`pokespire/js/cardart.js`, `css/card.css`; the gallery `/pokespire/cards.html` shows all of them).
- **The frame:** the type's colours, a gold energy gem, the name bar, the picture in its window, a ribbon for Attack /
  Skill / Power, the type and category, and the words on parchment.
- **The picture** is drawn from what the move does, never from its name:
  - a sky in the type's colours and the type's own motif behind it (flames, waves, leaves, bolts, crystals, webbing,
    boulders, wisps, scales, gears, stars);
  - a figure for the move: fangs for a biting move, a fist for a punch, rings for sound, slashes, a beam, an orb, a
    shock wave for a move that hits every enemy, a shield, a heal, sun / rain / snow / sand, spikes, and a type's own
    figure (a fireball, a lightning bolt, ice shards, a boulder, an eye);
  - details placed from the card's id, so no two cards share a picture and a card always looks the same.
- **Light:** a band of light sweeps a card that is pointed at; a card that costs 3 is foil and shimmers all the time.
- **Painted art:** put `<id>.webp` (or .jpg / .png) in `pokespire/art/` and list it in `pokespire/art/index.json`
  (`{ "cards": { "ember": "ember.webp" } }`). That card then shows the image instead of its drawing.

**The monsters** (in `pokespire/js/main.js` and `css/pokespire.css`): the game's sprites, pixel-crisp, each on a
platform in the land's colour with a shadow. Yours stand at the left (their back sprites), the enemies at the right, a
name plate above each (HP, Block, conditions, item, energy) and the enemy's intent in a bubble. They breathe; a Pokémon
lunges when it acts; a hit flashes and shakes it with a burst in the attack's type colour and the damage rising off it;
a heal glows green; new Block rings the plate; a fainted Pokémon drops away.

**The regions** (`pokespire/js/themes.js`). View only: nothing in it changes a run.

| Region | Colours | The roads to its 8 Gyms, then its League |
|---|---|---|
| Kanto | red and cream | Viridian Forest, Mt. Moon, Vermilion Harbor, Celadon City, the Safari Zone, Silph Co., Cinnabar Island, Viridian City, the Indigo Plateau |
| Johto | gold and silver | Sprout Tower, Union Cave, Ilex Forest, the Burned Tower, the Whirl Islands, Olivine Lighthouse, the Lake of Rage, the Ice Path, the Indigo Plateau |
| Hoenn | sea green and orange | Petalburg Woods, Granite Cave, Mauville City, Mt. Chimney, Route 102, Route 119, the Mossdeep sea, the Cave of Origin, Ever Grande City |
| Sinnoh | cold blue and platinum | Oreburgh Mine, Eterna Forest, Mt. Coronet, the Great Marsh, the Lost Tower, Iron Island, Route 217, Vista Lighthouse, the Pokémon League |
| Unova | black, white and electric blue | the Dreamyard, Wellspring Cave, Skyarrow Bridge, the Desert Resort, the Driftveil Drawbridge, Chargestone Cave, Twist Mountain, the Tubeline Bridge, Victory Road |
| Kalos | royal blue and gold | Santalune Forest, Glittering Cave, the Tower of Mastery, Azure Bay, Lumiose City, Route 14, Frost Cavern, Winding Woods, the Pokémon League |
| Alola | teal and sunset orange | Verdant Cavern, Iki Town, Brooklet Hill, Wela Volcano Park, Lush Jungle, the Ruins of Life, Mount Hokulani, the abandoned Megamart, Mount Lanakila |
| Galar | purple and crimson | Turffield, Hulbury, Motostoke, Route 6, Glimwood Tangle, Circhester, Spikemuth, Hammerlocke, Wyndon Stadium |
| Paldea | scarlet and violet | the Cortondo olive groves, Artazon, Levincia, the Asado Desert, Medali, Montenevera, Alfornada, Glaseado Mountain, the Pokémon League |

- **The land** each road crosses is its backdrop, behind the map's nodes and in its fights. There are 19: forest,
  meadow, cave, sea, coast, city, city at night, volcano, snow, desert, marsh, mountain, autumn (with a pagoda),
  rainforest, tropical beach, graveyard, castle, the League's hall, and the arena. A Gym, the Elite Four and the
  Champion are fought in the arena, lit in that leader's type colour.
- **The region's own map** sits beside the node map: its land in its sea, its Gym towns where they lie, a road
  through them in order, gold for the ones won and a pulse on the one ahead, with the Gym Leader waiting there.
- **Badges:** a Gym's relic carries its canon name (Kanto: Boulder, Cascade, Thunder, Rainbow, Soul, Marsh, Volcano,
  Earth; Alola's trials give Z-Crystals). Kanto, Johto, Hoenn and Sinnoh use the game's own badge art
  (`overworld/fx/badges`); the other regions' badges are drawn in their type's colour.
- **A random region** gets its colours, its lands and its map from its name, the same every time.
- **The page** takes the region's colours: the background, the trim of the top bar, the map and the arena.

Not built yet: painted card art (the slot is there) and music (none asked
for). Move effects and weather are stage 7 (section 10); trainers' faces are stage 9 (section 12).

## 10. Stage 7: move effects and weather (built 2026-12-13)

The owner picked "Attack animations + weather" as the next stage, and ruled that a won campaign keeps its pay (about 234
stars, plus 100 the first time you become that region's Champion).

`pokespire/js/movefx.js` draws them and `pokespire/css/fx.css` moves them; `overworld/tests/pokespire_fx_test.mjs`
checks both. View only: nothing in them reads or changes a fight.

**A move's effect** is the figure its card's picture wears, in its type's colour, and it moves in one of five ways:

| How it moves | Figures |
|---|---|
| A shot flies from the attacker to the one it hits (up or down the screen on an upright phone) | beam, orb, bullet, flame, water, ice shard, sting, wisp, streak, wind, rings of sound, leaves |
| It drops from above | lightning bolt, boulder, falling stars |
| It lands on the spot | fist, fangs that snap shut, slashes, impact, burst, skull, eye, shock wave |
| On the one who used it | shield, heal, boost, a Power's aura, cards |
| On the one it was put on | a weakening, a status spiral, spikes |

- A move that hits several times shows several times (4 at most).
- **Which move is shown:** your play is the last card the fight's log names. An enemy's is the intent it showed the
  frame before, on the Pokémon it aimed at. HP lost to no move (poison, the weather) shows its number only.
- A spectator and a replay see the same effects, since they are made from the views alone.

**The weather** covers the arena behind the Pokémon, with a plate under the place's name that says which weather it
is and the turns it has left:

| Weather | Drawn as |
|---|---|
| Harsh sunlight | a warm glow from the corner with slow rays |
| Rain | a blue cast and slanting rain |
| Hail | a cold cast and falling hailstones |
| Sandstorm | a tan cast and blowing streaks |

Its sign (a sun, a cloud, a snowflake, gusts) shows once over the arena as it starts.

With the device's "reduce motion" setting, an effect shows still for a moment and the weather keeps its cast and plate
but nothing falls.

A size by power and bits by type are stage 9 (section 12); the 34 figures are still shared. Sounds and terrain are stage 8
(section 11).

## 11. Stage 8: fight sounds and terrain (built 2026-12-14)

The owner picked "Fight sounds + terrain" as the next stage. Both are in `pokespire/js/movefx.js` (the terrain's motion in
`css/fx.css`), checked by `overworld/tests/pokespire_fx_test.mjs`. View only: nothing reads or changes a fight.

**Sounds.** No new sound files and no music: each effect plays one of the site's own kit sounds (`site/ui/sfx.js`, the
sounds every button of the site uses), through the same switch, and nothing sounds before the first press.

- Each of the 34 effects has its sound (`SOUND`): a beam is a rush of air, a punch a thump, a bite a crunch, a slash a
  slice, a shield a ring of foil, a heal a bright note, a bolt breaking glass, a shock wave a drum.
- A move's **type bends the pitch** (`TYPE_PITCH`): an Ice beam is higher than a Fire one, Rock and Ground are lowest.
- Things with no move to show for them are heard too: a plain hurt (poison, the weather), new Block, a heal, a faint,
  the weather starting, a terrain spreading.
- **One sound of a kind in a frame, 4 at most**, so a turn of many hits is not a wall of noise.
- A spectator and a replay hear the same, since the sounds are made from the views alone.

**Terrain.** The four terrains are drawn as a band along the arena's floor, behind the Pokémon, fading in from above so
the land still shows:

| Terrain | Drawn as |
|---|---|
| Electric | a yellow cast and sparks that flicker |
| Grassy | a green cast and tufts of grass that sway |
| Misty | a pink cast and low banks of mist that drift |
| Psychic | a purple cast and rings that spread from the middle |

- A plate under the place's name says which terrain it is and the turns it has left. With weather too, the terrain's
  plate sits under the weather's.
- A ring of the terrain's color spreads over the arena once as it starts.
- With "reduce motion" the terrain keeps its cast and marks but nothing moves.

Not built yet: sounds made for single moves (they are by effect). A volume and the hazards on the floor are stage 9
(section 12).

## 12. Stage 9: status, trainers, story, hazards and volume (built 2026-12-14)

Asked which of four to build next, the owner said "All". All four are view only (nothing reads or changes a fight or a
run), checked by `overworld/tests/pokespire_stage9_test.mjs`.

**A status is worn by the Pokémon that has it** (`movefx.js` `STATUS`, `statusHTML`). It was only a word on the plate.

| Status | Worn as |
|---|---|
| Burn | flames at its feet |
| Poison, bad poison | bubbles rising (bad poison: more, darker, under a skull) |
| Sleep | Zs drifting up; the Pokémon is dimmed and stops breathing |
| Paralysis | sparks that flicker round it |
| Freeze | a block of ice round it; the Pokémon is cast blue and stands still |
| Confusion | stars circling over its head |
| Leech Seed | vines and leaves at its feet |
| Infatuation | hearts rising |

- 3 are worn at most. A status settling on pops once and is heard once, at its type's pitch.
- The plate still says the word and the turns. Weakenings (Weak, Vulnerable, Frail) stay words only.
- Burn, poison and paralysis do not tint the Pokémon: a tint turned a blue Pokémon grey.

**One move is not like another.** The 34 figures are still shared, but now:

- an effect is drawn in **3 sizes** by the damage on its card (under 8, 8 to 15, 16 and over; never smaller than before);
- **bits of the move's type** fly off where it lands (`BITS`: embers for Fire, drops for Water, leaves for Grass,
  feathers for Flying, hearts for Fairy... one shape for each of the 18 types).

A figure, a type and a size together give the attacks over 150 looks.

**Trainers' faces** (`pokespire/js/story.js` `FACES`). Only the game's own sprites are used: the people who walk its
overworld (`overworld/data/people`, `overworld/people_extra`). Nothing is newly drawn, so a trainer the game has no
sprite of has no face and keeps a badge or an icon.

| Region | Who has a face |
|---|---|
| Kanto | every Gym Leader, the Elite Four, the Champion, the rival, Giovanni, Team Rocket |
| Sinnoh | every Gym Leader, the Elite Four, the Champion, the rival, Cyrus, Team Galactic |
| Hoenn | every Gym Leader, the Elite Four, the Champion, the rival, Archie, Team Aqua |
| Johto | every Gym Leader, the Elite Four, the Champion, the rival, Team Rocket (not Archer) |
| Unova | every Gym Leader, the Elite Four, the Champion, the rival, Ghetsis, Team Plasma: figures of our own (below) |
| Kalos, Alola, Galar, Paldea | nobody of their own yet: each wears a stand-in (below) |

Hoenn's and Johto's are cut by `tools/pokespire_gen_faces.py` into `pokespire/faces` (one frame each, clear behind), from
the sheets of the games the overworld is built from: Emerald's people for Hoenn, Crystal's for Johto. Crystal's people
are half the height of the others. Before that (2026-12-14, the same day) Hoenn's leaders showed on a solid box, since
their sheets keep the background as a palette colour.

**Figures of our own** (owner, 2026-12-14: asked for a pixel-art skill, said no more sprites would be supplied, and
said "Yes" to original sprites, one region first to judge them). `tools/pokespire_gen_trainers.py` DRAWS a figure for
each trainer from parts (a body, hair, headwear, clothes, extras) in colours chosen for their job and type: Unova's 16
so far. They are new characters under the trainers' names; none is a likeness of the games' character of that name
(where a part or colour would match the canon look, another is chosen on purpose). The skill is
`.claude/skills/pixel-art`.

**Stand-ins** (`story.js` `STANDINS`; owner, 2026-12-14: "The trainers all need their own sprite not the Pokemon
leading their team"; asked where from, with no sprite of them anywhere and none to be drawn: "Existing generic
sprites"). Each trainer the games here have no sprite of and we have not drawn yet (four newer regions' people and Johto's
Archer) wears the closest trainer class the overworld already has, under their own name: Viola the photographer wears
the cameraman, Grusha a skier, Piers a guitarist, Team Skull a biker. Nobody is drawn, none is a likeness, and no two
in a campaign share one. A real sprite, once the owner supplies it, goes in `FACES` and wins.

**The ace is the last resort** (owner, the same day: "Keep the ace Pokémon" until a trainer has a sprite). A trainer
with neither a sprite nor a stand-in would be shown by the Pokémon that leads their team (`aceOf`), labelled with both
names ("Elesa: Zebstrika"). It was live for a few hours for the five regions; nobody needs it now.

A face shows on the trainer's map node (beside the badge or icon), beside the map with the Gym's badge (the League: its
four and the Champion in a row), and in the fight's banner. Random regions' made-up people have none.

**The story** (`story.js` `storyOf`). Each campaign tells one, a chapter for each of its 9 maps, shown beside the map,
and its ending on the screen for a campaign won. Three lines for each region are written by hand (how it opens, what its
villains are after, how it ends); the rest is told from the campaign's own data (the town, the Gym Leader and their
type, the last badge won, and the rival, the villain team or its boss when they are on that map). The words are our
own, not the games' dialogue, and call nobody he or she. Random regions tell no story.

**Hazards** (`movefx.js` `HAZARD`, `hazardsHTML`). The four the engine has are drawn at the feet of the side they are
laid on, with a plate that names them: Spikes (4 to a layer, up to 3 layers), Toxic Spikes (up to 2), Stealth Rock
(stones hanging over the floor) and Sticky Web. A hazard being laid is heard once.

**Volume.** The site's sound kit (`site/ui/sfx.js`) has a volume beside its on / off switch (`sfx.volume()`,
`sfx.setVolume(0..1)`, kept on the device as `site_sfx_volume`). Pokespire's menu and Options have a Volume button that
steps 100, 75, 50, 25 %, so a key, a pad and a finger all work it. The volume is the kit's, so every game that plays
through the kit is as loud as it says; only Pokespire has the button so far.

Not built yet: the real sprites of the trainers the games here have none of (generic trainer classes stand in; real
ones need art the owner supplies), the
story on the starter screen and before each fight, the screens (Reflect, Light Screen) and rooms drawn in the arena.

## 13. Later stages

1. ~~The combat engine~~ (stage 1, section 4).
2. ~~Monsters~~ (stage 2, section 5).
3. ~~The run~~ (stage 3, section 6).
4. ~~The canon regions' story campaigns~~ (stage 4, section 7).
5. ~~The page and the house rules~~ (stage 5, section 8).
6. ~~The look~~ (stage 6, section 9).
7. ~~Move effects and weather~~ (stage 7, section 10).
8. ~~Fight sounds and terrain~~ (stage 8, section 11).
9. ~~Status on the Pokémon, trainer faces, campaign story, floor hazards and volume~~ (stage 9, section 12).
10. Tuning from play: HP, the map odds, prices, the relics, the item list (all the owner's to correct).
