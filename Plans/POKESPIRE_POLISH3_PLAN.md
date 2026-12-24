# Pokespire: polish round 3

The owner, 2026-12-24: "Craft an improvement plan for Pokespire to make it feel more polished." Then, by the questions
dialog: **"All 8, in this order"**, and **"Log button everywhere"**.

## 1. How the plan was made

A survey of the game as it is, not as the earlier plans say it is. A throwaway script played a real run through the page's
own actions (the game's plain auto-player, `autoplay.js`) and took a screenshot the first time each screen appeared, on a
1440x900 desktop and a 390x844 phone: the title, the starters, the map, a fight (its start and its second round), the
reward, an event, a Pokemon Center, the Poke Mart, a Gym fight and the end of a run. A second script took the Gym fight to
the enemies' turn as a player sees it (a turn ended with a press, not a test's instant step) and measured what lay on what.

What was already good: four rounds of graphics and polish (`POKESPIRE_GRAPHICS_PLAN`, `_POLISH_PLAN`, `_MAX_PLAN`,
`_POLISH2_PLAN`) gave every screen its own place, the fight fills the screen, the hand is a fan, cards are pixel paintings,
the Pokemon move. No page errors anywhere.

## 2. What still looked unfinished

1. **An enemy's played card stood on that very enemy.** In the Gym fight against Brock all three of his Pokemon were hidden
   behind the cards they played.
2. **The fight's leftovers.** Six to a row, each plate was 10px wider than its Pokemon's place and lay on its neighbour.
   The Gym's great screen read "US" (its V was two bars joined at the foot).
3. **The money was cut off** by the site's gear button in the corner: "$63" read "$6".
4. **Two kinds of button.** Events, the Center and the reward screen use the site kit's bright buttons; the rest of the game
   uses square pixel plates. The reward row's buttons are three different heights.
5. **Cards.** A Normal card's picture is a grey sketch, so a hand of four Scratches looks like one card four times. In the
   fan the foot of each card (what it does) runs off the bottom of the screen; on a phone the words are tiny.
6. **Whose turn, how much energy.** Energy is three small coins inside each plate. The team list bottom left says again
   what the top bar says.
7. **The quiet screens.** An event is mostly empty sky. Sound, Volume and Graphics are full-size plates on the title. A log
   strip takes the foot of every screen outside a fight (an empty one on the starters' screen).
8. **The map and the Mart.** Every stop on the map is a grey square much like the next; on a phone they are small. In the
   Mart the goods cover the shelves, two flat blocks of furniture look like mistakes, and a card for sale has no price tag
   like the items' tags.

## 3. The stages

Page-only: no rules change, no new rules number, so every saved run and replay plays as before. One pull request a stage,
from `main`, each with its own test. Sound stays parked (the owner, 2026-12-14: "No sounds for now").

| Stage | What | From |
|---|---|---|
| 1 | The fight: an enemy's card beside its enemy, never over a Pokemon or a plate; plates inside their places; the money clear of the gear; VS on the Gym's screen | 1, 2, 3 |
| 2 | One kind of button: every choice a pixel plate with an icon, rows of equal size | 4 |
| 3 | Cards: stronger pictures for every type (Normal its own warm colours), the words on screen, a big card on hover, focus or a held finger | 5 |
| 4 | Energy and whose turn: one large energy by the hand, the Pokemon playing lit, the repeated team list folded away | 6 |
| 5 | The quiet screens: settings behind the gear, **the log behind a Log button on every screen** (as in a fight), an event with life in it | 7 |
| 6 | The map: each kind of stop its own colour and a bigger icon; on a phone the map gets the room | 8 |
| 7 | The Mart: goods on the shelves, no stray blocks, cards with price tags like the items | 8 |
| 8 | A last pass on a desktop, a phone and a Steam Deck, and screenshots of every screen for the owner to judge by eye | all |

## 4. As built

**Stage 1** (`pokespire/js/main.js` placeFoePlays / clearGear, `pokespire/css/pixelui.css`, `pokespire/js/scenery.js`,
test `overworld/tests/pokespire_polish3_fight_test.mjs`). An enemy's played card is lifted out of its Pokemon's place onto
the stage and set where it covers no Pokemon, plate, intent or bar button, as near its enemy as it can be: in open sky, or
where the hand was (the hand is away while the enemies take their turn). Full size first; 85% or 72% only when nothing else
fits; where nothing fits at all it stays where it was (the test fails then). Six to a row the plates are 186px, inside
their 196px places. The top bar is padded on its right by what the gear covers, measured at the stage's scale on every
screen. The Gym's screen draws a V with a point (looks re-pinned: scene arena day, fire, night). Not judged by the owner.
