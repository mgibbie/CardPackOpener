# Geek Chess — plan (2026-12-22)

A chess roguelike for the site. **It looks most like Passant; underneath it is one data-driven chess-roguelike engine
that can express every mechanic of Passant, The Rookery, Usurper and Gambonanza** (the owner, 2026-12-22). The research
behind this plan: `Desktop/Research/reports/Chess roguelike games compared.md` (the four games, Passant's look in detail,
the engine capabilities they need, and what is not publicly known — Usurper above all).

## The owner's decisions (2026-12-22)

| Question | Answer |
|---|---|
| How the four games reach the player | **Four selectable rulesets**, one per game (Passant-like, Rookery-like, Usurper-like, Gambonanza-like), on one engine |
| Which ruleset first | **Passant-like** (it proves the engine and the page) |
| How pieces are drawn | **2D, drawn to look like Passant**: original pieces on a canvas, cel-shaded, outlined, soft shadows, on a tilted board of rounded tiles |
| Theme | **All three together**: geek culture (robots, wizards, dice, sci-fi, arcade), classic chess fantasy (Archduke, Cannon, Dragon Bishop), and the site's own worlds (Magepunk, Battlecards and the other games) — all original art |
| Multiplayer | **Solo first, PvP later** (the engine keeps two human sides possible from the start) |
| Unlocks | **Earned by playing**, kept on the account; stars are earned here, never spent |
| A rule no source documents (most of Usurper, parts of the others) | **Study gameplay first**: before building that ruleset, watch gameplay videos (the /watch skill, Gemini) to pin down the real rules, then match them |
| Undo | **No undo**: moves are final (an item may still grant a take-back) |

---

## 1. What a run is

The four games share Balatro's skeleton, so Geek Chess does too:

- A **run** is a ladder of **stages**; a stage is a few **matches** and then a **boss match** whose boss changes the rules.
- Before each match you pick an opponent — **Standard** or **Challenging** (more pay), or **Skip** for a free pack
  (Passant / Balatro's blind select).
- After each match: pay, then the **shop** (pieces, items, consumables, upgrades, packs; reroll, sell), then the next pick.
- You lose the run when you lose a match (with whatever second chances items give: Rookery's heart shield).
- Win the last stage's boss to win the run; **Endless** after that.

Inside a match the rules are whatever the **ruleset** says (section 3). The player **picks a ruleset** when starting a run:

- **Passant-like** (first): checkmate on 8×8, special squares, badges in slot order, coins, boss badges, Standard /
  Challenging / Skip, Endless.
- **Rookery-like**: checkmate or king capture within a turn limit, energy-paid drops, relic bonus moves, a heart shield,
  three acts with one signature-rule boss each, an ascension ladder.
- **Usurper-like**: start with only your King, deploy unit cards beside it for Power, then move; factions; Decrees.
- **Gambonanza-like**: no check, capture every enemy piece, a small board that grows after bosses, Crumble when nobody
  captures, landing from Stock, Gambits with interest and escalating rerolls, piece-named difficulty tiers.

Each ruleset has its own run structure, shop and difficulty ladder, written as content; they share the engine, the page
and the art. Unlocks are earned by playing each ruleset.

## 2. The look (Passant's, our own art)

From the research (Passant 1.0–1.1, its Steam screenshots):

- **Board**: separate rounded, slightly bevelled tiles with gaps between them, a tilted top-down camera, rank and file
  labels outside the grid. A **colour theme per stage** (light/dark squares and background change together).
- **Pieces**: low-poly, cel-shaded, dark outlines, a soft shadow; readable silhouettes first (Passant's players
  complained that its fairy pieces were hard to tell apart — every Geek Chess piece gets a unique silhouette and a
  letter badge on hover).
- **Frame**: one dark **three-column** layout on every screen. Left: the round's title plate, the **victory conditions**
  with status dots (turns into the hovered piece's card with its move diagram), stats (stage, turn, score, money), Undo.
  Centre: the board, "Your turn" / "Enemy turn" banners. Right: item slots in a grid with an `n/N` count.
  Shop as a dark modal with price pills; stage select as a short ladder of opponent cards.
- **Feel**: chunky capture bursts, pieces knocked off the board, status effects drawn on the piece (ice, poison),
  1x/2x/3x animation speed, calm music optional (the site needs none).
- It sits inside the site's Balatro/Micatro kit (`/site/ui/balatro.css`, button sounds) — Passant's frame is already
  Balatro-shaped, so the two agree.

**Pieces are 2D, drawn on a canvas to read like Passant's** (the owner): a cel-shaded body with a dark outline, a lit
edge and a soft shadow, seen from the board's tilt. No 3D library. Every piece is our own design; the themes mix
(section 7).

## 3. The engine (`geekchess/js/`), pure and deterministic

One engine, all four games as **content**. Everything a match needs is data; code only where data can not reach.

| Part | What it holds | How |
|---|---|---|
| **Board** | any width × height (4×6 to 12×12), holes, falling tiles, a board that grows between matches | padded 1-D mailbox with OFF/HOLE sentinels; size per match |
| **Terrain** | special squares (Passant's knife, medic, money, bomb, extra-turn, poison, revive, button; Gambonanza's six tiles; capture-only tiles; boss spawn points) | a `terrain[sq]` layer: records with hooks (`onEnter`, `onLeave`, `onTurnEnd`), charges, owner; square colour is an attribute, not parity |
| **Pieces** | standard + fairy pieces (Cannon, Vampire, Princess, Empress, Archduke, Duck, Pharaonic movers that can not capture by moving, Sniper's ranged capture…) | **Betza strings** compiled to vectors/range/mode flags (`fmWfceFifmnD` = the pawn); multi-leg moves (XBetza `a`); bespoke pieces as move-generator hooks |
| **Piece state** | value (1–12 ladder), modifiers (gold, unstable, mercenary, ice, fire), statuses with durations (blessed, frozen, poisoned), temporary promotion, "counts as" type sets | an entity table by id; rules ask `countsAs`, never the base type |
| **Turn** | one move, or deploy-then-move (Usurper), or land-from-reserve as the whole turn (Gambonanza), bonus moves (Rookery relics), bosses moving 5 times, turn skips | a turn = a budget of **action slots**; hooks add or remove slots; each slot lists the actions it allows (move, drop, wait, use item) |
| **Drops** | pre-match setup, energy drops, Power drops beside the King, Stock landing on the back rows, reserve size, board cap, Crazy House captures to reserve | drop rules as data (`zone`, `cost`, `reserveCap`, `boardCap`); drops are ordinary moves, so the AI sees them |
| **Win / loss** | checkmate, capture-all, non-King wipe, N checks, score in N turns, button square, capture the King within T turns, kill quotas, turn limits, heart shields, stalemate counters, Overtime | a list of **predicates** checked after every action, each with progress for the HUD's status dots |
| **Royalty** | 1, 2, 4 or 0 Kings; check on or off; a mate that a held item could break is not a mate | "royal" is a per-piece flag; legality filtering is a ruleset switch; mate detection includes item actions |
| **Rules modifiers** | Atomic, Petrify, Necromancy, Fischer Random, Slippy, Crumble; boss rules (one-square moves, abductions, infection, hidden formation) | flags where possible (Fairy-Stockfish-style), the rest as modifiers subscribed to hooks |
| **Items** | passives (badges / relics / gambits / jokers), consumables (coins, tokens), upgrades | Balatro-style **ordered hooks**: each item's `on(context)` *returns* effects (gold, value, extra slot, status, retrigger) and the engine applies them; slot order decides order; additive before multiplicative (Slay the Spire 2); a retrigger depth cap |
| **Run** | the roster (what you own) apart from the match's instances (what is on the board); what flows back after a match (promotions revert, losses permanent or restored, per ruleset) | `run` and `match` states, both plain JSON |
| **Economy** | money, interest, escalating reroll, sell values, skip-for-pack, packs, shop pools gated by unlocks | a shop generator on its own RNG stream; prices through hooks |
| **Difficulty** | AI level, stackable challenges, an ascension ladder, tiers that bundle modifiers | a tier = a list of modifier ids + numbers |
| **AI** | from a weak heuristic to strong search; bosses with many moves | **its own** alpha-beta over the engine's own move generator (Passant's lesson: it began on Fairy-Stockfish and outgrew it in weeks), iterative deepening under a time budget, in a Web Worker; level = depth + deliberate blunders; random effects searched on a cloned RNG stream; hidden information never peeked at |
| **Determinism** | replays, spectating, resume, undo | seed + action log; separate seeded streams (map, shop, combat, AI); whole numbers only; snapshot undo; content versioned (`RULES_REV`, as Descent and Micatro do) |

**Content as data files**: `content/pieces.js`, `items.js`, `bosses.js`, `terrain.js`, `rulesets.js`, `difficulty.js`.
The four games' mechanics are written in these files; the engine knows none of them by name.

**Tests**: perft against PokéChess's verified engine for standard chess; Betza generators checked square by square
against Fairy-Stockfish (ffish.js, test-only) for the pure-geometry pieces; a test per item and per boss that FIRES it;
replay determinism; an AI-vs-AI sim (like `tools/runmode-sim.mjs`) for balance.

## 4. The site's rules (Plans/NEW_GAME_RULES.md)

- **UI**: the Balatro kit + button sounds; Passant's frame built from it.
- **Controls**: `startInput({ pad: true })`. Arrows/D-pad move a cursor over the board, Z/A picks up and puts down,
  X/B cancels, Q/E cycle pieces or panels, Enter for the menu; every action tappable on phones (portrait: the side
  columns fold under the board).
- **Stars**: earned on the account. A run's record is seed + actions, so the server **replays it and pays what it
  earned** (like Rainbow Pets). Guests earn nothing. In-run money is the run's own (like Balatro's $), not stars.
- **Watch / replay / clip / bet**: the engine's `view()` is the spectator snapshot; replays are recipes; bets on
  `prog` = matches won, `res` = run won or lost.
- **Registration**: switcher, game_rules row, LANES, SOLO_LIVE, bets MARK, livewatch, watch, replaylib, home tile, sitemap.

**Multiplayer: solo first, PvP later** (the owner). The engine treats both sides alike (a side is a human or an AI
policy), so PvP — draft armies and play a friend — is a later stage, not a rewrite.

**Undo: none** (the owner). Moves are final; an item may grant a take-back as its effect. (Passant's and Rookery's undo
counts are not copied.)

**Unlocks: earned by playing**, recorded on the account by the server (from the replayed run), per ruleset.

## 5. Stages of work

0. **Study gameplay** for each ruleset before it is built (the owner: match the real rules): /watch on gameplay videos of
   Passant first, then The Rookery, Usurper, Gambonanza.
1. **Engine core** — board, Betza move generation, standard chess passing perft, turn slots, win predicates, drops,
   terrain hooks, item hooks, seeded RNG, replay; node tests.
2. **AI** — alpha-beta over the engine, in a Worker, levels; AI-vs-AI sims.
3. **A playable match** — the page in Passant's frame, input on all three, the Passant-like ruleset's match rules, the board and pieces drawn.
4. **The Passant-like run** — stage ladder, opponent pick, shop, packs, badges, coins, boss badges, the roster; save/resume. Then the site's rules (stage 6) for it, so it ships.
5. **The other three rulesets**, each after its gameplay study: Gambonanza-like, Rookery-like, Usurper-like.
6. **The site's rules** — stars (server replay), watch/replay/clip/bet, registration, all suites.
7. **Balance** — the sim, difficulty ladder, Endless.

## 6. What the research could not find

Usurper is mostly unknown (board size, piece moves, every gambit, what its bosses and Decrees do). The Rookery's detail
is 2024–25 forum posts; Gambonanza's item list predates some patches; Passant has no complete badge list. **The owner's
rule: study gameplay first** (stage 0) and match the real rules; only what even gameplay cannot show is designed in that
game's spirit.

## 7. Theme

All three, mixed (the owner): **geek culture** (robots, wizards, dice, sci-fi and arcade figures), **classic chess
fantasy** (courtly pieces and fairy pieces: Archduke, Cannon, Dragon Bishop, Princess, Empress) and **the site's own
worlds** (Magepunk, Battlecards and the site's other games). Each ruleset leans on its source game's flavour; items and
bosses draw from all three. Original art only.

## 8. The study (done 2026-12-22)

Kept **outside this public repo**, in the owner's `Desktop/Research/geekchess/`, because it quotes the four games' text
word for word (much of it read from the owner's own installed copies): per game a `<game>_catalogue.md` (every item,
piece, boss, difficulty level with exact text, prices and numbers) and, for Passant, Usurper and Gambonanza, a
`<game>_rules.md` (the rules as seen in 17 gameplay videos watched by Gemini, with timestamps, conflicts and unknowns).
The Rookery's rules come from its catalogue (read from the game's own code). **The owner (2026-12-22): Geek Chess keeps the
mechanics and numbers, but every badge, relic, gambit, piece and boss gets its own Geek Chess name and wording**, in its
theme (section 7). Nothing from the catalogues is copied into the repo.
