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

## 2. What is new in that game, and what answers it here (my choices; the owner may change any)

| That game | Here |
|---|---|
| **Stars** (the Regent's second thing to spend) | **Stardust**: a second count each Pokemon holds through a fight. Cards give it and cards cost it. |
| **Forge** and the blade it makes | **Steel Wing-like growing card**: "Temper N" makes a blade card in hand (once a fight) and adds N to its damage. |
| **Osty** (the Necrobinder's companion) and **Summon** | **Substitute**: a doll that stands in front of its Pokemon with HP of its own, takes attacks first, and strikes when a card says so. "Summon N" gives it N HP. |
| **Doom** (dies at the end of its turn if its HP is no more than its Doom) | **Perish**: the same count, on an enemy. |
| **Soul** cards | **Wisp** cards: made by other cards, draw when played. |
| **Sly** (played for free when discarded from the hand) | **Sly**: the same word. |
| **Eternal** (cannot be removed or transformed) | **Bound**: the same. |
| "**another player**", "ALL allies" (that game is played by up to four) | **Another of your Pokemon**, or all of yours: your team of three is the party. |
| **Ancients** and their 102 relics | Key items of a new tier, offered as the boss key items are (one of three after a Gym). |
| **Enchantments, afflictions, potions** | Not in this plan: the owner asked for cards and relics. Where a card or relic needs one, it is answered by the nearest thing the game has (an upgrade, a status card, an item). |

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

A batch's cards are named after Pocket Enhanced's Items, Supporters, Stadiums and attacks, as the first game's were.
`overworld/tests/pokespire_spire2_test.mjs` fails while a finished set has a row unanswered, and plays each new card in
a fight to check it does what its words say.

## 4. What is built

### Batch 0: the lists (2026-12-16)
- The two checklists and `pokespire_spire2_test.mjs` (16 checks). 192 card rows and 101 relic rows are answered by what
  the first game's work made; 403 and 197 are open.
- **Weak:** a returning card is counted as answered by its name and kind alone. Where that game changed what the card
  does, the equivalent here still does what the first game's card did.
