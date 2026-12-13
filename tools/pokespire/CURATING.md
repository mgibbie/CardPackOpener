# Pokespire: hand-made cards

`tools/pokespire_gen_cards.mjs` makes a card for each move whose effect the game's tables give (`overworld/rules/movefx.js`
`MOVE_FX`, `overworld/rules/tables.js` `STAT_MOVES`). Two kinds of card are made here by hand, in
`curated_moves_<n>.json` and `curated_abilities_<n>.json` (all files are merged; one key per card):

- a move the game handles with its own code in `overworld/battle.js`;
- every ability.

Read `Plans/POKESPIRE_PLAN.md` first: the owner's rulings, the scale and the conditions.

## The source is THE GAME (owner, 2026-12-12: "Use the data from my actual game")

What a card does comes from what the move or ability does in this site's Pokémon game:

- `overworld/battle.js`;
- `overworld/rules/*.js`;
- the move's numbers in `overworld/data/moves_battle.json`.

Grep `battle.js` for the id (and its display name). If the game does NOTHING with it (a no-op, or never mentioned), design
the card from what the move or ability is in Pokémon, and set `"assumed": true` with a `note` that says so. Never copy
another game's card text or names.

## A move card

```json
"lowkick": {
  "kind": "attack", "cost": 1, "target": "enemy",
  "fx": [{ "op": "dmg", "n": 6 }, { "op": "dmgPerBigTarget", "n": 2 }],
  "text": "Deal 6 damage, +2 for each 10 max HP the target has over 40.",
  "note": "battle.js: power from the target's weight (lowKickPower). A heavier foe is a bigger monster: its max HP."
}
```

- **`kind`**: `attack` (it deals damage), `skill` or `power`.
- **`cost`**: 0 to 3.
- **`target`**: `enemy`, `allEnemies`, `randomEnemy` or `self`.
- **`text`**: the card's words. Short, in the deckbuilder's terms (Block, Strength, Weak, ...), like the rule cards
  (`pokespire/js/cards.js` shows them).
- **Optional**:
  - `exhaust`, `retain`, `innate`: `true`;
  - `note`: how the game does it, and what you assumed;
  - `assumed: true`: the game does nothing with it.
- **Scale** (the owner's): damage = power x 0.15 at cost 1, x0.17 at cost 2, x0.19 at cost 3, x0.11 at cost 0. Cost goes
  by power: up to 60 costs 1, up to 100 costs 2, over 100 costs 3.
  - Tackle (40) is 1 energy for 6.
  - Thunderbolt (90) is 2 energy for 15.
  - Variable-power moves: use their typical power.
  - A move does the same damage whoever uses it, so no "user's stat" scaling. A move whose power in Pokémon comes from
    the user (Gyro Ball, Eruption) may use the user's HP, the cards played or the turn instead.
- **Accuracy**: cards always hit.
- **PP**: none; never mention it.
- **No randomness unless the move IS randomness** (Metronome, Present, Magnitude): secondary chances are made certain and
  scaled, as in the plan.

### The ops in `fx` (the engine will implement them)

The rule cards already use these:

| Op | Fields |
|---|---|
| `dmg` | `n`, `hits?` |
| `block` | `n` |
| `apply` | `cond`, `n`, `to`: `target` or `self` |
| `gain` | `cond`, `n` (to yourself; `to: target` = the target gains) |
| `drain` | `pct` |
| `recoil` | `pct` |
| `heal` | `pct` (of max HP) |
| `draw` | `n` |
| `drawNext` | `n` (negative = fewer) |
| `switch` | |
| `cure` | |
| `weather` | `w` (rain, sun, sand, hail), `turns` |
| `terrain` | `t` (electric, grassy, misty, psychic), `turns` |
| `hazard` | `h` (spikes, toxicspikes, stealthrock, stickyweb) |
| `screen` | `s` (reflect, light, both), `turns` |
| `loseHp` | `pct` |
| `leaveOne`, `firstTurnOnly`, `delay` | (no fields) |

Conditions: burn, poison, toxic, paralysis, sleep, freeze, confusion, flinch, weak, vulnerable, frail, strength,
dexterity, buffer, regen, bound, seeded, endure.

You MAY add a new op or condition when a card needs one. Give it a clear name and plain fields, and explain it in `note`
once per file. Keep the set small and reuse what exists.

## An ability card (an innate Power)

```json
"intimidate": {
  "cost": 1,
  "triggers": [{ "on": "combatStart", "fx": [{ "op": "apply", "cond": "weak", "n": 1, "to": "allEnemies" }] }],
  "text": "At the start of each combat, apply 1 Weak to ALL enemies.",
  "note": "battle.js: on switch-in, foe's Attack -1 (applyIntimidate)."
}
```

- **`cost`**: 1 or 2, when it is played as a reward card. A Pokémon's OWN ability is always in play from the start and
  costs nothing.
- **`triggers`**: `[{ on, if?, fx }]`.
  - `on` is one of: `combatStart`, `turnStart`, `turnEnd`, `cardPlayed`, `attackPlayed`, `skillPlayed`, `hit`,
    `attacked`, `damaged`, `lowHp`, `statusApplied`, `enemyDies`, `weather`, `heal`.
  - `if` is a plain condition, e.g. `{ "type": "Fire" }` or `{ "hpBelow": 0.33 }`.
- **`passive`**: `[{ "mod": ..., ... }]` for always-on changes. For example `{ "mod": "dmgMult", "type": "Fire", "x": 1.5,
  "hpBelow": 0.33 }` (Blaze), `{ "mod": "immune", "type": "Ground" }` (Levitate), `{ "mod": "noCond", "cond": "sleep" }`
  (Insomnia).
- **`text`**: the card's words.
- **`note`**: what the game does (battle.js / tables.js).
- **`assumed`**: if the game does nothing with it.

Abilities about switching, weather setting, types, stat stages and statuses map to the conditions above:

- "on switch-in" = `combatStart`;
- "raises Speed each turn" = `turnStart`: draw 1;
- an immunity to a type = `immune`.
