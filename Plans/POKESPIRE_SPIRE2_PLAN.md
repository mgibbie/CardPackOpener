# Pokespire: an equivalent of every card and relic of the second game

Owner, 2026-12-16: "now lets go to slay the spire 2 for new cards and relics. make an equivalent for our game for
every one that is missing/any that havent been adapted to our game yet."

This follows `Plans/POKESPIRE_SPIRE_PLAN.md` (the first game: 367 cards and 180 relics, all answered) and keeps every
rule of its section 3: **not a copy** (Pokemon names, Pokespire's own pictures; no name, text, art, enemy or event of
that game goes in; what is matched is what a card DOES), **a real move first**, **a buff never lowers a cost**, **no run
is reset** (every rule change is a new rules revision with the runs of the one before recorded and played to the same
end; the server's copy changes in the same PR), and keyboard, controller and touch all keep working.

## 1. The lists

That game is in early access and its list still changes. The lists here are the game **as read on 2026-12-16**, from a
written source this time (the English tables of the open project `github.com/ptrlrd/spire-codex`; the source files are
not kept in this repository). `tools/pokespire/gen_spire2_lists.mjs` wrote them once; they are edited by hand after.

| | rows | answered by what the first game's work made | to make |
|---|---|---|---|
| Cards (`tools/pokespire/spire2_map.json`) | 595 | 192 | **403** |
| Relics (`tools/pokespire/spire2_relics.json`) | 298 | 101 | **197** |

- A row with the **name and kind** of a row of the first game's checklist takes that row's answer and is marked
  `first`. Its numbers there may differ from this game's (that game re-tuned many of its returning cards).
- A relic whose name ends in `???` is that game's weaker copy of a relic, from one event: a row of its own.

**Cards to make, by set:** the first character (red) 50, the second (green) 43, the third (blue) 44, the Regent 89,
the Necrobinder 89, colorless 43, from events 13, made by other cards 13, quests 4, status cards 7, curses 8.
**Relics to make, by tier:** starter 6, common 8, uncommon 22, rare 22, shop 18, event 30, ancient 91.

## 2. What is new in that game, and what answers it here

The owner's answers (2026-12-16, by the questions dialog) are marked **owner**; the rest are my choices and the owner
may change any.

| That game | Here |
|---|---|
| **Stars** (the Regent's second thing to spend) | **owner: folded into energy.** No second resource. A card that gives Stars gives energy or a discount; a card that costs Stars costs more energy. |
| **Forge** and the blade it makes | "Temper N" makes a blade card in hand (once a fight) and adds N to its damage. |
| **Osty** (the Necrobinder's companion) and **Summon** | **owner: a Substitute doll.** It stands in front of its Pokemon with HP of its own, takes attacks first, and strikes when a card says so. "Summon N" gives it N HP. |
| **Doom** (dies at the end of its turn if its HP is no more than its Doom) | The same count on an enemy, under a Pokemon name (not "Perish" or "Doom": the engine has both words already, for other things). |
| **Soul** cards | **Wisp** cards: made by other cards, draw when played. |
| **Sly** (played for free when discarded from the hand) | The same word. |
| **Eternal** (cannot be removed or transformed) | **Bound**: the same. |
| "**another player**", "ALL allies" (that game is played by up to four) | **Another of your Pokemon**, or all of yours: your team of three is the party. Alone, such a card works on the Pokemon that plays it where that makes sense. |
| **Ancients** and their 102 relics | Key items of a new tier, offered as the boss key items are (one of three after a Gym). |
| **Enchantments, afflictions, potions** | Not in this plan: the owner asked for cards and relics. Where a card or relic needs one, it is answered by the nearest thing the game has (an upgrade, a status card, an item). |

**Names (owner).** Pocket Enhanced's Items, Supporters and Stadiums, which named the first set, are used up (2 left).
A new card takes **a Poketactica item's name, or a name made as a variation on a name already used** (it shares a
word with one). **Never a Pocket Enhanced attack's name**: "those will eventually become real moves".
**Relics (owner):** the overworld game's remaining items first, then items from any game mode of the project.

`pokespire/js/spire2cards.js` is the second set. Its cards have `set: 'spire'` like the first set's (everything
that tells a Spire card from a move reads that) and `from: 'spire2'`.

## 3. The batches (each a PR from main, `[full gate]`, with its own rules revision and recorded runs)

0. **The lists and this plan** — the two checklists, the test that only lets the open count go down. No rule changes.
1. **Red: 50 cards.**
2. **Green: 43 cards** (Sly).
3. **Blue: 44 cards.**
4. **The Regent: 89 cards** (Stardust, Temper), in two PRs.
5. **The Necrobinder: 89 cards** (Substitute, Perish, Wisps), in two PRs.
6. **Colorless, events, made cards, quests, status cards, curses: 88 cards.**
7. **Relics: starter, common, uncommon, rare: 58.**
8. **Relics: shop and event: 48.**
9. **Relics: ancient: 91**, in two PRs.

`overworld/tests/pokespire_spire2_test.mjs` fails while a finished set has a row unanswered, and plays each new card in
a fight to check it does what its words say.

## 4. What is built

### Batch 0: the lists (2026-12-16)
- The two checklists and `pokespire_spire2_test.mjs` (16 checks). 192 card rows and 101 relic rows are answered by what
  the first game's work made; 403 and 197 are open.
- **Weak:** a returning card is counted as answered by its name and kind alone. Where that game changed what the card
  does, the equivalent here still does what the first game's card did.

### Batch 1: the first character's 50 cards (2026-12-16). Rules 17.
- **Answered:** all 50 open rows of the first character, and the rock another card makes. **243 of 595 rows are
  answered, 352 are open.** One row is answered by a card the first set already had (Lt. Surge: the next Attack twice).
- **The cards** (`pokespire/js/spire2cards.js`, 50): 28 Trainer cards (16 Skills and 12 Powers) named after Poketactica
  items, 21 attacks with a type (offered to a Pokemon of that type), and 1 card only another card makes.
- **Rules 17:** a run is offered them as it is the first set's. Eight runs recorded under rules 16
  (`pokespire_rules16_records.json`, three at a harder level) play to the same end.
- **New in a fight:** Block the first card of a turn gives is doubled; half damage from an attacker that is Vulnerable
  (for a turn); a share of damage a team-mate takes for you; a card that happens again each turn from the Exhaust pile;
  a cost that falls with the Attacks of the turn or with every card your team has Exhausted; a card played only with
  3 cards Exhausted; "the third Attack of the turn", "you Exhausted a card this turn", "you lost HP this turn"; Block
  by your Strength; Block given to a team-mate; draw until a card that is not an Attack; an Attack that takes another's
  damage for the fight; a drawn plain Attack that plays itself.
- A "random card" in a fight of older rules is never one of the second set (the run recorded then plays the same).
- Test: `pokespire_spire2_test.mjs`, now 90 checks (each card played in a fight).
- **Different from that game, or weak:**
  - **Types change the numbers**, as with the first set: an attack hits harder or softer by the enemy's type.
  - **"Another player"** became another of your Pokemon. With one Pokemon, Muscle Wrap gives its Strength to the
    Pokemon that plays it, and Shell Chime only costs its 1 HP.
  - **"Whenever you lose HP on your turn"** (Fire Paint) is HP that a card or a Power costs you, not every loss.
  - **"A card containing Strike"** (Magma Kit) is a plain 1-cost Attack, as in the first set.
  - **The ancient card** of this character (Shattering Punch) is offered as a rare card: there are no Ancients yet.
  - **11 Powers have no upgraded form** (Black Sash has its own); the rest upgrade by the rule.
  - Nobody has played with these cards, and none has been looked at on the page.

### Batch 2: the second character's 43 cards, and Sly (2026-12-16). Rules 18.
- **Answered:** all 43 open rows of the second character. **286 of 595 rows are answered, 309 are open.**
- **The cards** (44): 30 Trainer cards (21 Skills and 9 Powers) named after Poketactica items, 13 attacks with a type,
  and the Ink Sting another card makes (a Sting that also applies 1 Weak: that game's "Inky" copy).
- **Sly** is in: a Sly card that an effect discards from your hand is played at once, for nothing. The discard at the
  end of the turn is not such an effect. A Power can be Sly. Toy Magnet makes a Skill Sly for the turn, Wise Monocle
  every Skill you play for the combat.
- **Rules 18.** Eight runs recorded under rules 17 (`pokespire_rules17_records.json`, one of them won) play to the same
  end. `tools/pokespire/record_rules.mjs` records such runs before a revision; `tools/pokespire/replay_check.mjs` checks
  every recorded run from rules 15 on in a few seconds.
- **New in a fight:** Poison counted more than once a turn, and at once; the next Skill free; a cost that falls with the
  Skills of the turn; a card that makes itself cheaper for the combat; a card that hits every enemy by leave of a Power;
  the first card of a kind each turn hitting harder; a kind of card kept in hand by a Power; Block doubled for a turn;
  double damage from your other Pokemon for a turn; half again from your Attacks on a Weak enemy; an attack that repeats
  for each knock-out; Poison lent to a team-mate's Attacks; Poison for each card drawn; "during your turn" (not the
  hand drawn at its start); cards drawn this combat, counted.
- Test: `pokespire_spire2_test.mjs`, now 152 checks.
- **Different from that game, or weak:**
  - **"Artifact"** is the game's ward. **"Shiv"** is the first set's Sting.
  - **"Another player"**: Black Glue and Silver Glitter work on the Pokemon that plays them when it stands alone.
  - **Choice Goggles** (double damage from "other players") does nothing for a Pokemon that stands alone.
  - **Hunter's Fang**: "an additional card reward" is 1 more card to choose from after the combat.
  - Three Skills had nothing to grow by and upgrade by drawing a card or a little Block (Choice Goggles, Mystic
    Droplet, Shiny Paint). **8 Powers have no upgraded form** (Miracle Bud has its own).
  - Nobody has played with these cards, and none has been looked at on the page.

### Batch 3: the third character's 44 cards, and the Steel charge (2026-12-16). Rules 19.
- **Answered:** all 44 open rows of the third character, and the fuel another card makes. **331 of 595 rows are
  answered, 264 are open.** One row is answered by a card the first set already had (Blue's Provocation: the next Power
  twice).
- **The cards** (44): 30 Trainer cards (17 Skills, 12 Powers and the Charcoal Chip another card makes) named after
  Poketactica items, and 14 attacks with a type.
- **A fifth charge, Steel** (that game's "Glass"): at the end of your turn it deals its count (4 at first) to ALL
  enemies and wears down by 1; burst, it deals 8 to ALL enemies. It is grey on the page and shows its count. A random
  charge may be Steel only from rules 19 on.
- **Rules 19.** Eight runs recorded under rules 18 (`pokespire_rules18_records.json`) play to the same end.
- **New in a fight:** Surge for one turn; a charge at the start of the next turns; the Block of Ice charges shared with
  the team for a turn; "whenever you make a status card" (its trigger, and a card that grows cheaper by it until
  played); the first 0-cost Attack of the turn returning to the hand; the next Power free; a team-mate's next Powers
  copied; 0-cost Attacks hitting harder for the whole team; energy spent this turn, counted; a card that costs 0, or
  1 more, for the rest of the combat; every status card Exhausted at once; your last charge burst.
- Test: `pokespire_spire2_test.mjs`, now 212 checks. `tools/pokespire/check_spire2_names.mjs` looks for a taken id or
  name, a name that is that game's own, and a card with no upgraded form.
- **Different from that game, or weak:**
  - **"Focus"** is the game's Surge, **"Evoke"** its Burst, **"Dazed / Slimed / Wound"** its Daze, Goo and Bruise.
  - **Rawst Bead** ("deal 8 damage to each enemy hit" when Lightning is evoked) deals its 8 to a random enemy.
  - **"Another player"**: Dawn Paint works on the Pokemon that plays it when it stands alone; Plush Amethyst does
    nothing then.
  - Two Skills upgrade by drawing a card (Dawn Paint, Plush Sapphire). **12 Powers have no upgraded form.**
  - **9 of Poketactica's 96 item names are left** for cards; the later batches will mostly use variations on names
    already used.
  - Nobody has played with these cards. The Steel charge has not been looked at on the page.

### Batch 4: the fourth character's 89 cards; Stars folded into energy; the Sacred Blade (2026-12-16). Rules 20.
- **Answered:** all 89 open rows of the fourth character, the 4 cards its cards make, and one status card (its
  "Debris" is the game's Goo). **425 of 595 rows are answered, 170 are open.** One row is answered by a card of batch 1
  (Sun Paint: 1 more energy each turn).
- **The cards** (92): 58 Trainer cards (39 Skills, 18 Powers and the Helping Guard another card makes) and 34 attacks
  (31 offered; the Sacred Blade and two helpers are made by other cards). Built in one PR, not the two the plan said.
- **Stars are folded into energy** (owner). The rule used for every card:
  - a card that COST Stars there costs **1 more energy for every 2 Stars**, rounded up (X Stars: X energy). The test
    checks all 23 against the checklist;
  - a card that GAVE Stars **banks energy**: "Next turn, gain N energy", 1 for every 2 Stars, rounded up;
  - "whenever you spend or gain a Star" became "whenever a card gives you energy, now or for next turn", and "for each
    Star spent" became "for each energy spent on a card".
- **Temper and the Sacred Blade** (that game's Forge): "Temper N" makes a Sacred Blade in the hand of a Pokemon that has
  none, and the blade deals N more for the combat. It is kept in hand. Powers make it hit ALL enemies, happen twice,
  give Block, or deal double to one enemy for a turn; one makes your other Pokemon Temper as much.
- **Rules 20.** Eight runs recorded under rules 19 (`pokespire_rules19_records.json`) play to the same end.
- **New in a fight:** energy banked for next turn; energy spent and given, heard by Powers; "whenever a card of yours
  makes a card"; the first 2 cards of each turn free; a card that returns to the hand, or to the top of the deck; a card
  that plays itself from the top of the deck, or again from the Exhaust pile at the start of the turn; a card called to
  the hand by every third Skill; cards turned into helper cards (one, two of the deck, or as many of the hand as you
  choose); damage and cost that change each time a card is drawn; an Attack your Block stops thrown back; hits on an
  enemy this turn, counted.
- Test: `pokespire_spire2_test.mjs`, now 297 checks.
- **Different from that game, or weak:**
  - **The numbers are not tuned.** Half a Star does not exist here: 1 Star gained is a whole energy next turn (Solar
    Slash, Gathering Light, Morning Glow, Dazzling Slash are generous for it), and Cosmic Wish (pay 1 now, 1 next
    turn) is weak. A later tuning pass should look at these first.
  - **Cosmic Alignment** is Exhausted (there it is not): "1 energy for 2 energy" every time it is drawn would be free
    energy.
  - **"Colorless card"** is a Trainer card. **"Another player"**: the helping cards work on the Pokemon that plays
    them when it stands alone.
  - **Helping Lesson** (there: another player chooses a card from their deck) draws 2 cards for a team-mate.
    **Future Plan** (there: choose 2 cards of the deck for next turn) draws 2 more cards next turn.
  - **Iron Rule** asks which card to Exhaust after the hand is drawn.
  - **18 Powers have no upgraded form.** Skills and attacks with nothing written for them upgrade by the rule.
  - Nobody has played with these cards. A cost of 6 (Sevenfold Meteor) and of 4 have not been looked at on a card.

### Batch 5: the fifth character's 89 cards; the Doll, Hex, Shades (2026-12-16). Rules 21.
- **Answered:** all 89 open rows of the fifth character and the 2 cards its cards make. **516 of 595 rows are
  answered, 79 are open.**
- **The cards** (91): 55 Trainer cards (35 Skills, 20 Powers), 34 attacks, and the 2 other cards make (the Shade, the
  Doll Gaze).
- **The Doll** (owner: that game's companion is a Substitute doll). "Stitch N" gives a Pokemon's Doll N HP and N max
  HP. An enemy Attack that gets past Block hits the Doll first; a hit larger than the Doll breaks it and the rest gets
  through. A card that says "your Doll deals" needs the Doll, and its damage is an Attack of the Pokemon's (its
  Strength counts). The engine's old `substitute` (the move Substitute) is left as it was.
- **Hex** (that game's Doom; the engine's `doom` and `perish` are other things): at the end of its turn, one with no
  more HP than Hex faints. It does not run down. It works on an elite and a boss as on anything else.
- **A Shade** (that game's Soul): a card other cards make: draw 2 cards, Exhaust, for 0.
- **Rules 21.** Eight runs recorded under rules 20 (`pokespire_rules20_records.json`) play to the same end.
- **New in a fight:** a card made Ethereal, given Retain, or told to be played twice, for the combat (the hand writes
  it under the card); the next Ethereal card free; cards that cost more for a turn; a cost that falls with the Ethereal
  cards played, or with each Pokemon and Doll fallen; the first Attack of each turn stronger; Weak and Vulnerable twice
  as strong on an enemy; every Ethereal card of the Exhaust pile played; a card that calls itself back when a dear card
  is played; damage that grows for the run; a card removed from the deck for the run from inside a fight.
- Test: `pokespire_spire2_test.mjs`, now 411 checks (one plays a run to a fight and checks the deck after it).
- **Different from that game, or weak:**
  - **The numbers are not tuned**, and nobody has played with these cards. Hex and the Doll are whole new ways to win
    and to defend; the enemies were not made with them in mind.
  - **Curse Tome** (there: at the end of each combat you may remove a card) removes the card you choose from your hand
    when it is played, once a combat; a deck never goes below 5 cards. It can itself be removed.
  - **Shade Bond** (there: choose one ally) gives a Shade to EACH other Pokemon, and does nothing alone.
    **Shadow Realm** works on the Pokemon's own Attacks when it stands alone.
  - **Phantom Gift**'s random card is a Trainer card.
  - **Shared Pain** spreads Weak, Vulnerable, Frail, Poison, Burn, Hex and the mark of Crippling Fang; no other status.
  - A Doll attack with no Doll cannot be played (there it is played and does nothing).
  - Nine cards had no upgrade to copy that this game allows (theirs gets cheaper): each got a small one of its own.
    **The 20 Powers have no upgraded form.**
  - Nine of the attacks are Ghost-type: they do nothing to a Normal-type, as every Ghost attack of this game.

### Batch 6: the cards of no character; status, curse and quest cards (2026-12-17). Rules 22. EVERY CARD ROW IS ANSWERED.
- **Answered:** the last 79 rows: 43 cards any character may find, 13 from events, 5 that other things make, 6 status
  cards, 8 curses, 4 quest cards. **595 of 595 card rows are answered.** The second set is 400 cards.
- **The cards** (79): 56 a run may offer (22 Skills, 11 Powers, 23 attacks), 1 another card makes (Light Spark), 10
  status cards, 8 curses, 4 quest cards.
- **Curses:** the 8 new ones join the curses an event, a chest or a key item gives, in a run of rules 22 or later
  (`CURSES(R)`). One fades after 5 combats; one must be played before anything else; one makes a fight pay less.
- **Quest cards** (unplayable; `quest` on the card, `questTick` in run.js): one hatches at the next rest, one becomes a
  card after 5 events, two turn into money or a key item at the next chapter.
- **Rules 22.** Eight runs recorded under rules 21 (`pokespire_rules21_records.json`) play to the same end.
- **New in a fight:** a card that returns to the hand next turn; Block at the start of the next turns; a card that
  passes itself to a team-mate, stronger; "the first Attack or Skill of the turn goes on top of the deck"; a card of the
  draw pile played twice from now on; a risky Block (an Attack that gets through is the end); a curse that must be
  played first; max HP a card costs, lost for the run.
- Test: `pokespire_spire2_test.mjs`, now 498 checks. (The runs it replays are played with the test's own cards put
  away: a "random card" in a recorded run found one of them.)
- **Different from that game, or weak:**
  - **NOTHING HANDS OUT the 10 status cards, the 4 quest cards or Light Spark yet.** There, enemies, events and relics
    do. They are made, tested and in the gallery; the relic batches (and enemies, if the owner wants) are where they get
    a giver. The curses ARE given, by what gives curses already.
  - **"Another player"** is another of your Pokemon; alone, most of these work on the Pokemon itself, and the text of
    each says which do nothing.
  - **Sand Escape** (there: a boss's sand pit) takes Hex off yourself. **Hidden Jewel** makes a card play twice (there:
    2 more times). **Seeking Strike** shows the top 3 cards (there: 3 random ones). **Lantern Light** turns into a key
    item (there: it opens an event). **Copy Splash** offers any 3 Attacks. **Lucky Bounty**'s Powers are not upgraded.
  - **Guard Strap**: "a Defend" is a card that costs 1 and only gives Block.
  - The numbers are not tuned and nobody has played with these cards.

### Batch 7: key items 1: what a character begins with, common, uncommon, rare (2026-12-17). Rules 23.
- **Answered:** 58 relic rows: 55 by new key items (`pokespire/js/spire2relics.js`), 3 by key items there already were
  (Bicycle, Galarica Cuff, Masterpiece Teacup). **159 of 298 relic rows are answered, 139 are open** (shop 18, event 30,
  ancient 91).
- **The key items** (55): 9 common, 22 uncommon, 24 rare, found as the first set's are (elites, treasure, Marts), by a
  run of rules 23 or later. 44 work in a fight; 8 change the road (money, card rewards, berries at a rest, healing at an
  event or for cards learned); 3 are both.
- **Names:** all 55 are items of the overworld game that Pokespire had not used (the owner: those first). 36 are left;
  after them come items of the other games (Micatro's Pokermon items, MicaSurvivor's, then the rest).
- **Icons:** all 55 drawn by `tools/pokespire_gen_item_icons.py` (plates, keys, balls, jars, tickets and so on, as shapes of
  our own: where the game had an icon of the item, another Pokespire item was using it).
- **Rules 23.** Eight runs recorded under rules 22 (`pokespire_rules22_records.json`) play to the same end.
- Test: `pokespire_spire2_test.mjs`, now 566 checks (the road ones play a run to a fight, an event and a rest).
- **Different from that game, or weak:**
  - **Stars are energy** (as the cards): "7 Stars at the start of a combat" is 2 energy on the first turn; "3 Stars" is
    the Bicycle's 1; "1 Star at the end of your turn" is 1 energy next turn, which is a lot: a tuning pass should look.
    "The first Star spent each turn: 1 Strength" is the first card that costs 2 or more.
  - **A key item works for each of your Pokemon**, as the first set's: one that deals damage or applies something at the
    start of a combat does it once for each Pokemon standing.
  - **Potions** are held items and berries here: "use a potion" is "a Pokemon uses its held item"; "procure a potion" is
    a berry, or (for the rock) 15 damage at the start of the combat.
  - **Full Incense** doubles the first Block of the combat, from a card or not. **Machine Part** channels 3 Electric
    charges and does not make them stronger. **Poke Ball**'s and **Mysteryberry**'s extra card is a Trainer card.
  - The numbers are not tuned and nobody has played with these.

### Batch 8: key items 2: the Poke Mart's own and the events' (2026-12-17). Rules 24.
- **Answered:** 48 relic rows: 47 by new key items, 1 by a key item there already was (Starf Berry). **207 of 298 relic
  rows are answered; the 91 open are all that game's Ancients'.**
- **The key items** (47): 18 a Poke Mart sells (its own shelf, as the first set's), 29 that events offer.
- **Names:** the overworld game's last 33 unused items (26 TMs and 7 HMs), then 12 items of Micatro's Pokermon, 1 of
  MicaSurvivor's and a charm of Pair of Pears (`tools/pokespire/item_names.json`, made by `gen_item_names.mjs`).
  All 47 icons are drawn (a disc for each TM and HM in the colour of its move's type, and a few objects).
- **Rules 24.** Eight runs recorded under rules 23 (`pokespire_rules23_records.json`) play to the same end.
- **New on the road:** key items that work for the next combats only (noted on the run, used up as fights begin); one
  that turns into another after 5 elites; one that pays 3 key items after 5 wins; a second copy of a card taken; cards
  of a reward upgraded (one, or all after a combat with no HP lost); a card learned by a key item.
- Test: `pokespire_spire2_test.mjs`, now 616 checks.
- **Different from that game, or weak:**
  - **Enchantments are upgrades.** That game's shop relics that Enchant cards upgrade cards here (3 Attacks, 3 Skills,
    one card and one kept ready), and "Enchanted Attacks deal 9 more" is "your first upgraded Attack each turn".
  - **"Choose any number of options at a rest"** is "a rest also upgrades a random card". **"Card rewards can hold
    colorless cards"** is 1 more card in every reward, a Trainer card.
  - **The pet** that follows you there is not here: HM02 Fly only teaches its card.
  - Three do nothing or harm, as theirs (Fan, Fridge, TM Toxic, TM Thunder Wave): events give them in trade.
  - The numbers are not tuned and nobody has played with these.

### Batch 9: key items 3: that game's Ancients', the first 45 (2026-12-17). Rules 25.
- **Answered:** 46 relic rows: 45 by new key items, 1 by a key item there already was (Fast Ball). **253 of 298 relic
  rows are answered, 45 are open.**
- **A new tier, "ancient"**: offered with the boss key items (one of three after a Gym), in a run of rules 25 or later.
- **The key items** (45): 28 that work in fights (seven give 1 more energy each turn, each with its price), 17 that give
  something once when you get them.
- **Givers at last:** one hands out a Light Spark each combat, one a Hidden Treasure (a quest card), one a Sooty Smog
  at every shuffle (a status card), and two give the curses Captivating Song and Covet Stone.
- **Names:** charms of Pair of Pears (14), Marblefall (11), Deepvein (13) and Loaded (7). All 45 icons are drawn.
- **Rules 25.** Eight runs recorded under rules 24 (`pokespire_rules24_records.json`) play to the same end.
- Test: `pokespire_spire2_test.mjs`, now 674 checks.
- **Different from that game, or weak:**
  - **Max HP and potions are scaled to this game**: 31 max HP there is 16 here, 11 is 6; a potion is a berry.
  - **"Remove a card" forgets a random card, a plain 1-cost one first** (there you choose). A deck never goes below 5.
  - **Mule** plays your first turn at random, as far as the energy goes (there another character plays it).
  - **Gold Rush** takes its 3 Poke Dollars from what the fight pays (there: from your purse, each turn).
  - **Steady Hand** upgrades 4 Skills (there: 4 cards gain "draw 2 when played").
  - These are strong: seven of them are 1 more energy every turn. The first set's boss key items are the measure, and
    nobody has played with either.

### Batch 10: key items 4: that game's Ancients', the last 45 (2026-12-17). Rules 26. EVERY RELIC ROW IS ANSWERED.
- **Answered:** the last 45 relic rows. **298 of 298 relic rows and 595 of 595 card rows are answered.** The second
  set is 400 cards and 192 key items; 5 more relic rows are answered by key items there already were, and 101 by the
  first set's.
- **The key items** (45, tier "ancient"): 37 give something once when you get them (cards, key items, upgrades, cards
  forgotten, a few with a price), 8 change the road.
- **Givers:** they hand out the cards that game's events and Ancients give (Ancient Fury, Bright Flame, Piercing
  Whistle, Long Rest, Mauling Claw, a "card of the Ancients") and two more of the new curses.
- **Names:** items of Inkwell, Loaded, Descent, Flatlands, Micatro's Pokermon and MicaSurvivor. All 45 icons drawn.
- **Rules 26.** Eight runs recorded under rules 25 (`pokespire_rules25_records.json`) play to the same end.
- Tests: `pokespire_spire2_test.mjs` (the cards, 491 checks) and `pokespire_spire2_keys_test.mjs` (the key items, 216): the one suite had outgrown the gate's five minutes and was split.
- **Different from that game, or weak:**
  - **Where that game lets you choose, most of these choose at random** (a card to learn, a card to change or forget):
    a key item is picked up outside a fight and the page has no chooser there. Forgetting takes a plain card first.
  - **Dash Boots** gives everything a Poke Mart sells, every time: as theirs, and as strong.
  - **Extra Turn** (there: reroll a card reward once) offers 2 more cards. **Lawn Mower** (there: cook at a rest) makes
    a Pokemon forget a plain card for 4 max HP. **Swift Boots** counts card rewards left untouched (there: you give
    them up by a button). **Lantern Pendant** (there: the next chapter's map is one road) is 5 steps off the path.
  - **Lowball**'s 5 key items are real ones that are lost one by one (there: wax copies).
  - Max HP and HP numbers are scaled to this game, as in batch 9.
  - **STILL WITHOUT A GIVER:** 9 of the 10 status cards of batch 6 (that game's enemies give them; no enemy here
    does), and 3 of the 4 quest cards (its events give them). 2 of the 8 new curses come only from what gives a
    random curse.
  - Nothing here is tuned, and nobody has played with any of the second set.

## After the lists: the owner's three answers (2026-12-17)
Asked once every row was answered: (1) the status cards with no giver: **"Elites and Gym Leaders only"**; (2) the key
items that choose at random: **"Build a chooser"**; (3) tuning: **"Simulate, then show me a list"** (nothing changes
until the owner picks).

### Givers (2026-12-17). Rules 27.
- **Status cards:** 9 enemy cards (`FOE_CARDS` in spire2cards.js, ids `fo-…`), one for each status card that had no
  giver. From rules 27 the leader of an elite fight holds 1 of them and a Gym Leader 2 (run.js startCombat). Ordinary
  fights are as they were, and so are the Elite Four and the Champion (the owner's words name elites and Gym Leaders).
  One of the nine (Sand Pit: 5 Hex on you, and the Sand Escape that takes Hex off) is a Gym Leader's only.
- **Quest cards:** four new events (nest, oldmap, lantern, divining), each offering its quest card to a Pokemon, or to
  leave it. All 4 quest cards, all 10 status cards and the made card now have a giver.
- **Rules 27.** Eight runs recorded under rules 26 play to the same end.
- Test: `pokespire_spire2_givers_test.mjs` (11 checks; it plays runs of rules 26 and 27 and counts who holds what).
- **Weak:** an enemy plays about one card of its deck a turn, so a status card arrives every few turns of an elite or
  Gym fight: mild. Not tuned.

### Tuning 1: the owner's picks from the simulator's list (2026-12-17). Rules 28.
- **The simulator** (`tools/pokespire/sim_spire2.mjs --seeds 14 --str 3`): each card twice in a plain deck (5 Tackle, 5
  Guard), each key item with that deck, 42 fights each by the better auto-player against toughened enemies (the plain
  deck wins 69%). The measure is the fight's margin against the plain deck. Within 0.1 either way is noise. It plays one
  Pokemon, so it can't judge team cards; it undervalues card draw; it sees no deck built around a card.
- **The owner chose** (by the dialog, from the list):
  - **+1 cost** (a nerf is +1 cost): Quelling Blow 0 > 1, Shattering Punch 1 > 2, Meteor Rain 1 > 2, Shadow Snare
    1 > 2, Brawling Punch 1 > 2, Piercing Whistle 2 > 3. Frost Lance was on the list and NOT chosen.
  - **Key items, smaller numbers:** Olive Charm 7 > 4 Block a turn; Polkadot Bow Stitch 2 > 1 a turn (the 5 at the
    start stays); Opening Shot's Attack is free on the first turn of a combat only.
  - **Buffs at the same cost** (a buff never lowers a cost): Tripping Kick 10 > 18 damage (upgraded 14 > 22), Whipped
    Putty 6 > 10 Block, Pinpoint Needle 15 > 20, Heavy Stomp 12 > 16.
- **How a run of earlier rules stays what it was:** a tuned card or key item keeps what it WAS in `old`. A fight of
  rules before 28 plays the card as it was (combat.js `cardIn`: cost and effect, upgraded form too); a run of rules
  before 28 holds the key item as it was (run.js `relicCards`). Eight runs recorded under rules 27 play to the same end.
- Test: `pokespire_spire2_givers_test.mjs` (now 23 checks): each change is pinned under rules 27 and under rules 28.
- **Weak:** a run of earlier rules that is still going shows the NEW numbers on a card's face outside a fight (its deck,
  a reward), while its fights use the old ones. Such runs are few and end soon.
- **Not chosen, still odd in the list:** Shade Snatch and Shadow Sever scored weak, but they make card-draw cards,
  which the auto-player plays badly; Heavy Armor and Frost Lance scored strong at 3 energy.

### The chooser (2026-12-17). Rules 29.
- **What changed:** a key item that upgraded, changed, copied, kept ready, put aside or forgot a RANDOM card now asks
  which card. It covers every key item's `upgrade`, `upgradeAny`, `upgradePlain`, `removeBasics`, `stash`, `transform`,
  `transformPlain`, `basicInto`, `become`, `copyCard` and `bottle`: about 21 of the second set's key items and the
  first set's that do the same (Powder Jar, Dragon Scale, Ruby, Sapphire and others).
- **How:** what is asked waits on the run (`R.choices`). While anything waits, the only moves are
  `{ t: 'pickCard', m, k }`, whatever the run was doing; a record holds them as it holds any move. The page shows a bar
  ("TM Calm Mind: Upgrade a card (3 to choose)") and opens the picker it already had for a Center's "Upgrade a card":
  a Pokemon, then one of its cards, an upgrade shown as it will be. Mouse, finger and keys (so a controller too).
- **Rules 29.** A run of rules 28 picks at random as it always did. Eight runs recorded under rules 28 play to the same end.
- Test: `pokespire_chooser_test.mjs` (62 checks; the page by mouse, by finger and by keys).
- **Not asked, still random:** WHICH card is learned (a random Rare card, "a card of the Ancients", a reward of 5
  cards) and WHICH Pokemon learns or is cursed; the first set's `removeCards`. Forgetting no longer takes a plain card
  first: it is the player's choice now.
