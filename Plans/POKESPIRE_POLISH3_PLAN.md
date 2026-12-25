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
screen. The Gym's screen draws a V with a point (looks re-pinned: scene arena day, fire, night).

**Stage 1, changed by the owner** (2026-12-24, after seeing the card set over the hand when the enemies' turn is not shown one
by one: "Cards over the hand are also no good it needs to be a small card in the bottom right of the opponent sprite"): the
card an enemy has just played is a SMALL card (78px, 52px on a phone) at the bottom right of that enemy's own sprite, aligned to
the sprite and moving with it, with no name over it (the plate's "Played: ..." line says it and opens it whole). The search for
room is gone. Test `pokespire_polish3_fight_test` (21).

**Stage 2** (`pixelui.css`, `main.js` restScreen; test `pokespire_polish3_buttons_test`, 34): every choice (`.ps-acts .btn`) is
the same pixel plate (hard dark frame, a drop, a light frame when pointed at or focused); a row of choices is one height; the
Center's choices carry icons (heal, upgrade, forget, train, search: icons the game already had).

**Stage 3** (`cardart.js` TYPE_ART.Normal, `main.js` holdToZoom / showZoom; test `pokespire_polish3_cards_test`, 16): Normal is
warm peach and cream (still apart from Ground and Fighting); a finger held still on any card shows it large with what its words
mean, until it lifts, and that lift plays and picks nothing. The 18 types were compared side by side: Rock is the next dullest,
left as it is.

**Stage 4** (`main.js` the bar's .ps-bigenergy / placeEnergy, `pixelui.css`; test `pokespire_polish3_energy_test`, 15): the
energy of the Pokemon whose hand is open stands large by the hand, "what it has / the most it had this round", shaking when
spent; with the hand tabs up the fan stands 40px right and at most 840px wide, so it fits between them; on a phone it is in the
bar under the fan. That Pokemon's platform glows and a marker hops over its plate.

**Stage 5** (`main.js` openOptions / openLog, eventScreen; test `pokespire_polish3_quiet_test`, 36): the title has one Options
plate (the Options pop-up a key or pad already had); the log strip is hidden on every screen and a Log button in the corner opens
it; an event has your lead Pokemon on the road, from behind, breathing. Not done: settings were not moved behind the site's own
gear button (that button is the site's, shared by every game): the title's one Options plate is in its place.

**Stage 6** (`pixelui.css`, `main.js` the key; test `pokespire_polish3_map_test`, 10): each kind of stop has its own clear
colour, kept ahead of you (dimmed a little, not by half); the key's buttons carry it along their foot; on a phone the key is one
row of icons. The survey's "grey" was wrong in its word: the stops were pale and alike (Wild Pokemon and events the same cream)
and those ahead dimmed to half.

**Stage 7** (`places.js` mart, `pixelui.css`; test `pokespire_polish3_mart_test`, 12): the till and the baskets stand at the
front of the floor, seen whole; each row of goods stands on a shelf board; a card's price is the items' tag.

**Stage 8** (`tools/pokespire-survey.mjs`): the survey as a tool. It plays a run and saves a screenshot of every screen on a
desktop (1440x900), a Steam Deck (1280x800) and a phone (390x844): `node tools/pokespire-survey.mjs <dir>`. The last pass found
one fault, now gone: the card an enemy played could cover the hand tabs and the piles when the enemies' turn was not shown one
by one (a replay, a test's own steps); the owner's small corner card has no such case.

None of the eight stages has been judged by the owner by eye yet: the screenshots from the survey are for that.
