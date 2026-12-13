# Bubblebop joker audit

Owner, 2026-12-12: "I want you to make sure all the jokers work correctly in Bubblebop. The OG 150 and all the ones from
mods. We need to verify that no part of their effects are failing."

## How it was checked

Bubblebop does not re-implement a joker. A chain is Micatro's own play: the chain is the played hand and its ring is the
cards held. A Bomb is Micatro's own discard. So a joker can only lose a part of what it does where the board changes what
Micatro sees: the draw pile, cards drawn, the hand at the start or end of a round, hand size, and so on.

`tools/bubblebop_joker_audit.mjs` finds those parts by **coverage**. Every call of a joker's `calculate_joker` and dollar
bonus is recorded by its situation: the context's flags and the card area it names. The tool also records whether the
joker **did** something there:

- returned an effect;
- changed its own numbers;
- changed the money, the cards or the hand levels;
- queued an event.

Each joker is held through runs of Micatro (the fuzz bot's logic) and of Bubblebop (its bot, which pops chains of every
length, Bombs, Magnets, buys, rerolls, opens packs and uses cards). A situation where the joker acts in Micatro and never
in Bubblebop is a **lead**.

Each lead was then:

1. re-run with 4 to 8 times as many runs;
2. for what survived, checked by hand, with the exact situation set up on a board and the joker compared against the same
   run without it;
3. settled as **works** (only rare in random play), **ruled** (the board rules it out: the owner rules), or **broken**
   (fixed, with a regression test).

```
node tools/bubblebop_joker_audit.mjs --set=vanilla|family|others [--part=1/4] [--runs=3] [--rounds=6] [--only=j_a,j_b] [--out=f.json]
```

With `--out`, each joker's result is appended to `<out>l` as it finishes, and a stopped run resumes where it was.

## Results (2026-12-12)

| Set | Jokers | Flagged (1st pass) | After re-runs | Checked by hand |
|---|---|---|---|---|
| Balatro's 150 | 150 | 10 | 5 | all |
| Pokermon, Nacho's, Pokermon+ | 1,239 | 220 | 100 | see below |
| The ten other mods | 115 | 11 | 1 | all |

**No situation Micatro sends is missing from Bubblebop**, apart from two seen 3 times and once in all of Micatro's runs.
So no part of a joker's effect is lost across the board.

Two kinds of flag are not leads:

- **The end of a round lost at a boss** (84 Pokermon-family jokers): Micatro's bot sometimes loses at a boss, and
  Bubblebop's assisted runs do not. The situation is sent on the board: Mr. Bones saves a run in Bubblebop.
- **Incidental acts**: a joker whose numbers refresh while other cards change (Mega Pinsir, Poliwhirl, Weepinbell,
  Special Edition).

Checked by hand, each against the same run without it:

| Joker | What was checked in Bubblebop |
|---|---|
| Blueprint | Copies Joker (135 against 75) and Hack (a 2 popped alone is retriggered twice) |
| Mime | Retriggers a Steel bubble in the ring (33 against 22) |
| Square Joker | +4 Chips for a chain of 4, +8 for a 2 x 2 square |
| Hit the Road | A Bomb that clears a Jack: X1 to X1.5 |
| Mr. Bones | The last chain short, but at 25% or more of the target: the run is saved and he is gone |
| Driver's License | 16 enhanced cards: X3 (33 against 11) |
| Mega Salamence | A Two Pair chain: 1594 against 100 |
| Mega Excadrill, Hitmonlee | 3 cards fewer in the deck: 195 against 15, and 21 against 15 |
| Dwebble | 3 Stone bubbles: 22 against 7 |
| Joltik | With Pikachu held: 64 against 16 |
| Psyduck | A lone face card: $4 to $7 |
| Rotom Fan | At the blind, slices the joker to its right and makes a tag |
| Cofagrigus | Selling a joker: X1 to X1.2 |
| Jirachi | Ending the shop makes its tag (a Wish Pack opens) |
| Rockruff | Evolves to Lycanroc (Day) when its count is met |
| Mystery Egg | Hatches at the blind's end (into Jigglypuff) |
| Zoroark | Copies Uxie, Foreseen cards and all (34 against 20) |
| Sandy Shocks | 4 Steel bubbles: 95 against 15 |
| Mega Heracross | Faints on a Bomb of 4 (a corner), not of 9 |
| MMC Special Edition Joker | 5 Bonus cards and a Red Seal in the deck: 195 against 15 |

## Rulings (rules revision 18; owner, 2026-12-12)

- **The round's first deal** (Castform's forecast; the weather and terrain readers: Cherrim, Groudon, Hippopotas, the
  Tympole line, Eiscue, Dewpider; the Paradox Pokemon that pay in them). Bubblebop sent no first deal, so they never acted.
  The deal is now read from the board's **bottom row of 7**, sent as a deal of no cards drawn.
  - The owner first chose the whole board. Then the odds were put to them:
    - 49 bubbles: Sunny 100% of the time, since red is half the deck.
    - 7 bubbles: Sunny 62%, Rainy 11%, Snowy 11%, a tie 16%. Micatro's 8 cards give 62 / 8 / 8 / 22.
  - Re-audited: the weather jokers act on the board as in Micatro.
- **Cards drawn stay as ruled**: only bubbles that drop in from the draw pile are drawn. Klink, Klang, Spearow, Swablu and
  Mega Clefable count draws, and stay rare on the board (the owner kept the ruling).
- **Magmar** (Micatro: a first discard of exactly 1 card, which a Bomb never is): the round's first Bomb destroys its
  centre bubble for good, and Magmar gains its Mult.
- **Seviper** (Micatro: a played or discarded hand of exactly 3): popping a chain of exactly 3, or dropping a Bomb in a
  corner, gives +1 chain length this round.
- **Shedinja** (Pokermon+; held cards are the whole ring, so it fainted on almost every chain): its Wonder Guard and its
  money read only the bubbles beside the chain, side by side.

Test: `overworld/tests/bubblebop_joker_audit_test.mjs`, each ruling against revision 17.

## Rare on the board, by the board's own rules (no change)

- Jokers whose condition a Bomb's size (4, 6 or 9 cleared) rarely meets: Mega Heracross (faints on a discard under 5).
- Jokers that need a joker to their right or left (Blueprint, Brainstorm, Zoroark, Rotom Fan): as in Micatro, it depends
  on what is bought.
