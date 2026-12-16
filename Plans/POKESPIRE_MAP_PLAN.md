# Pokespire: the node map

Owner, 2026-12-16: "I would like a plan to improve the node map as well." The plan was shown the same day and the
owner chose: **the map scrolls and follows you**; on a phone **the first tap shows a stop, the second goes**; and
**all six stages are built**, one PR each, cut from main.

Display only: no stage changes a rule, a map or a record (`RUN_REV` stays as it is).

## What was wrong (looked at on a desktop, a phone upright and a phone on its side)

- All 16 rows were squeezed onto one screen: the stops stood on each other in towers, and no row could be told
  from the next.
- A stop was 23 x 22 px on an upright phone and 19 x 18 px on its side. A finger needs about 44.
- Where you can go next had only a thin coloured border, and your Pokemon stood on the stop you were on.
- The roads were thin dotted lines that crossed under the towers.
- Nothing said what a stop was before you went: its name was a hover tooltip (touch never sees one), and the key
  was one line of small text.
- No help in choosing a route: what a stop leads to, how many Centers or Marts lie on a road.
- The Gym's tile covered the stop under it, and the plates took a fifth of a wide screen.

## The stages

1. **Room for every stop** — DONE (`pokespire_mapscroll_test.mjs`, 70 checks). A stop is at least 44 px on the
   device (56 on a desktop); as many rows are shown as fit at that size (7 on a desktop, 4 on a phone, 7 upright
   with the plates folded); the map is as tall as it needs and scrolls. It opens, and after each step glides, to
   keep you near the foot of the screen. A finger's drag, the wheel, a mouse's drag, the strip at its left (the
   whole map small, the part on the screen framed) and the Ahead / You buttons look further; the arrow keys and a
   controller reach those buttons, and the ring follows the scroll. Where you looked is kept while you stand at the
   same stop.
2. **The next step is obvious** — DONE (`pokespire_mapnext_test.mjs`, 52 checks). A stop you can go to is bright,
   wears a gold ring that moves (it holds still on Lighter and Still graphics) and is larger where its column has room
   (not on an upright phone: seven columns leave none). The stops further on are quiet, the ones behind you dim, the
   one you stand at ringed red. Your Pokemon stands beside its stop: at its left, or at its right in the first column.
   The road you walked is kept on the device (`pokespire_trail`), so the map opened again still shows it; a kept trail
   that does not end where you stand, along this map's roads, is not believed.
3. **Roads you can read** — DONE (`pokespire_maproads_test.mjs`, 32 checks). The roads you can take from where you
   stand are drawn wider and gold, over everything (mapscene.js `roadRects(a, b, 'lit')`); the rest stay as they were
   (they were already solid: what read as dots was the towers of stops); the road you walked keeps its own look. The
   land is not painted again for them.
4. **Know before you go** — DONE (`pokespire_mapcard_test.mjs`, 49 checks). A stop that is pointed at (a mouse over
   it, a finger's first tap, the keys' or a controller's ring moving onto it) shows a card: its name, its row, what it
   gives, how far it is, and at the Gym its Leader and type. A finger's first tap shows and does not go; the second tap
   on the same stop, or the card's Go, goes. A mouse's click and Enter on a stop you can go to still go at once. The
   stops further on are no longer dead buttons (they can be pointed at; pressing one goes nowhere). The card stands
   under its stop so the road ahead stays in sight; with no room under, on a wide screen it stands on the place's
   plates, over no stop. Three older tests that went with ONE tap on a phone now tap twice.
5. **Choosing a route** — DONE (`pokespire_maproute_test.mjs`, 46 checks). For the stop that is pointed at, every
   road of every way from where you stand to it and on to the end of the map is lit pale blue (the gold roads stay
   gold over it; drawn at once, the land is not painted again), and its card counts the fewest and the most Pokemon
   Centers, Poke Marts, Ace Trainers and Treasures such a way passes (the stop itself counted, where you stand not).
   A stop no road leads to from where you stand says so and lights nothing. The test walks every way through every
   stop of the map, one by one, and compares.
6. **Tidy** — DONE (`pokespire_maptidy_test.mjs`, 51 checks).
   - With no choice made, the plates begin folded on an UPRIGHT phone (not on one held sideways: there the stop's card
     stands on them). A choice made by hand is kept.
   - The key is buttons: a kind pressed is outlined on the map and marked on the strip the whole map long, the others
     go quiet, and a line says what it gives, how many there are and how many are still ahead. On a phone each is
     tall enough for a finger (two rows of four upright, one row sideways), and the key still fits its screen.
   - Before the first step your Pokemon waits in a free column of the first row, on no stop.
   - The Gym has had a row of its own since stage 1.
   - The stop's card: under its stop; with no room there, on the plates (a wide screen); else at the head of the
     map's window, so the stops beside and just ahead of the one pointed at can still be read and pressed.
   - Four older suites that read the plates open on an upright phone now ask for them open.

Each stage: tests on the three screens, with the keyboard, a controller's path and touch.

## Decisions and what is different from the plan

- Stage 1 changed two older tests that held the whole map on one screen (`pokespire_fullmap_test.mjs`: the window
  on the map is the whole stage, the land is as tall as the map scrolls, and what must be clear of the floating
  plates is every stop you can GO to; `pokespire_stage9_test.mjs` needed no change once a stop's icon stayed a whole
  multiple of its 16 pixels).
- The map's left edge moved in to make room for the strip.
