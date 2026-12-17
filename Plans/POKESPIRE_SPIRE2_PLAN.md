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
