# Pokespire polish plan

Owner, 2026-12-14: "examine the full game loop and look for areas with the least amount of polish. look at screenshots
online of slay the spire 2 and make a plan to bring this game up to that visual quality standard".

This follows `Plans/POKESPIRE_GRAPHICS_PLAN.md` (stages G1 to G8, all built). That plan made the fight, the cards and the
map pixel art. This one is about what a player sees across the WHOLE loop, screen by screen. Section 6 holds the
owner's decisions.

## 1. What was looked at

- **Our loop:** every screen was captured from the running game on 2026-12-14: the menu, the campaign list, the
  starters, the map, the bag, a wild fight, an Ace Trainer fight, a Gym fight, a reward, a Pokémon Center, a Poké Mart,
  an event, tall grass, the run lost and the run won. Desktop and phone.
- **The standard:** the six screenshots on Slay the Spire 2's store page (two fights, the character choice and three
  more), and what early-access reviews say of its look. They were looked at for what makes a screen read as finished.
  None of its art, characters or layouts is copied: section 2 is our own reading of general qualities, and everything in
  section 4 is drawn here in our own pixel style.

## 2. What that standard does

These are qualities of the screens, not things to imitate.

1. **The scene fills the screen.** A fight is not in a box. The whole window is the place, and the interface floats on
   it in the corners.
2. **The fighters are big.** A character is about a third of the screen's height, with a clear outline, standing on a
   ground that goes back into the picture.
3. **The background stays back.** It is darker and less saturated than what stands in front of it, so the eye goes to
   the fighters and the cards.
4. **Very little frame.** A thin bar of icons along the top. Health is a bar under each fighter, not a panel.
5. **The hand is a fan.** Cards overlap along the bottom edge; the one you point at lifts and grows large enough to
   read.
6. **Every screen is a picture.** Choosing a character is a full-screen illustration with a bold colour and a large
   title. Nothing is a heading and a column of buttons on a flat colour.
7. **Numbers and hits are loud.** A big number, sparks, a clear moment of impact.

Reviews say much the same: more animation and visual depth than the first game, a familiar and refined interface, and
some placeholder art still in it.

## 3. Where Pokespire stands, least polished first

| Screen | What it is today | Against section 2 |
|---|---|---|
| Menu | A title and five buttons on a green gradient. | No picture at all (6). The first thing a player sees. |
| Run lost / won | A line of text, two buttons, two thirds of the screen empty. | No picture (6); the end of a run has no moment. |
| Pokémon Center, event | A heading and a column of buttons. | No picture (6); nothing says where you are. |
| Starters, tall grass | Three panels with a sprite each, half the screen empty below. | Small sprites (2); no place (6). |
| Poké Mart | Cards and item slabs in a row; the item slabs are flat colour blocks. | The slabs are the plainest thing in the game. |
| Bag, options, pick-a-card | The kit's rounded pop-up, untouched by the pixel interface. | Out of style with everything else. |
| Fight | Pixel scene, moving Pokémon, effects, pixel cards and interface. | Boxed: the arena is about 40% of the screen, the fighters are small (1, 2), the plates are heavy (4), the hand is a flat row of small cards (5), a log box takes the bottom. |
| Map | Pixel land, roads, landmarks. | Boxed beside a side panel; otherwise good. |
| Reward | Cards dealt in on a flat colour. | No place (6). |

Since this survey the land's scene has been put behind every screen that is not a fight (section 5), which answers
"no place" at its simplest. The rest of the table stands.

## 4. The plan

Each stage is view only, with a test of its own and its looks pinned (`pokespire_looks_test`), and is judged by the
owner on a before-and-after of the same screen.

**P1. The fight fills the screen.** The largest change, and the one the standard is built on.
- The arena becomes the whole stage: its scene runs edge to edge, and the top bar, the hand, the piles and End turn
  float on it.
- The Pokémon are drawn half as large again (the sprite's pixels at 3 for 1 instead of 2), standing lower on a floor
  that takes the bottom third.
- The plate over each Pokémon shrinks to a name, a health bar and its orbs; types, conditions and the held item fold
  into a line of icons that opens on a point or a tap.
- The log leaves the bottom of the screen and becomes a button that opens it.

**P2. The hand is a fan.**
- Cards overlap along the bottom edge and are larger than today. The one pointed at lifts, straightens and grows.
- A touch selects, a second touch plays (as now), so the larger overlap costs nothing on a phone; a pad steps along
  the fan.

**P3. A place for every stop.** One pixel scene for each kind of stop, drawn here.
- A Pokémon Center: a counter, a lamp, beds in a warm room. A Poké Mart: shelves and a till. Tall grass: the grass
  itself, with the three Pokémon standing in it at fight size. An event: a bend in the road, with what the event is
  about set in it. A reward: the ground the fight was on, the cards laid on it.
- These are rooms and props of our own. No person is drawn in them beyond the figures the game already has.

**P4. A title screen.** A pixel landscape that drifts (the layers the fights use), the name as pixel lettering of its
own with a shine that crosses it, and the buttons as a column of pixel plates. A different land each visit.

**P5. A beginning and an end.**
- Starters: each of the three stands at fight size on a platform in its type's colours, with its first cards fanned
  beside it.
- The run won: the team lined up at fight size under the campaign's last words, badges set in a row.
- The run lost: the same line-up, greyed, with how far the run got.

**P6. The Mart's goods.** An item or a key item for sale is a pixel plate with its own icon large, its name and its
price tag, in place of a flat colour slab.

**P7. Pop-ups in the same pixels.** The bag, the options, pick-a-card, choose-a-target and the replay bar take the
pixel panel and button of stage G7.

**P8. The map fills its screen.** The land runs to the edges; the chapter, the region and the Gym ahead float over it
as plates that can be folded away.

## 5. Order, size, and what is already done

| Order | Stage | Why here | Size |
|---|---|---|---|
| done | The land behind every screen that is not a fight | The cheapest answer to "no picture": one layer, every plain screen. Built 2026-12-14 with this plan. | small |
| 1 | P1 The fight fills the screen | A player is in a fight most of the time, and it is the biggest gap to the standard. | large |
| 2 | P2 The hand is a fan | Needs P1's room at the bottom of the screen. | medium |
| 3 | P4 A title screen | The first impression; small and self-contained. | small |
| 4 | P3 A place for every stop | Five scenes to draw; each can ship alone. | medium |
| 5 | P5 A beginning and an end | Uses P1's fight-size sprites. | medium |
| 6 | P6, P7 Goods and pop-ups | Small, and they remove the last flat blocks. | small |
| 7 | P8 The map fills its screen | The map is already good; this is the last of the boxes. | medium |

## 6. Decisions for the owner

| # | Decision | Recommendation |
|---|---|---|
| 1 | Whether the fight leaves its box (P1) | Yes: it is what the standard rests on. It changes where everything on the fight screen sits. |
| 2 | Whether the hand becomes an overlapping fan (P2) | Yes, with touch kept as select-then-play. |
| 3 | Which stage is first | P1. |

Answers (owner, 2026-12-14, asked all three at once):

1. **"Fill the screen"**: the fight leaves its box (P1 as written).
2. **"Fan, select then play"**: the hand overlaps along the bottom edge; on touch one tap selects and a second plays.
3. **"The fight fills the screen"**: P1 is first, so the order in section 5 stands.

Built so far: the land behind the plain screens, and P1 (2026-12-14, on "Start building P1": `pokespire/css/pixelui.css`,
`overworld/tests/pokespire_fullfight_test.mjs`). P1 as built: the arena is the whole stage; the Pokémon are 192 across;
a plate is a name, health and orbs, with types and the held item as signs until the Pokémon is pointed at or chosen
(conditions stay written out: a fight is played by them); the log is a button. Not judged by the owner yet.

P2 (2026-12-14, on "Start building P2": `pokespire/css/pixelui.css`, `overworld/tests/pokespire_fanhand_test.mjs`). As built:
the hand is a fan along the bottom edge (cards 190 across, 150 on a phone; they overlap more as the hand grows, so ten
fit); the card pointed at or focused lifts its FACE out of the fan (its place does not move, so it cannot slide from
under the pointer); a finger picks with its first tap and plays with its second, a tap elsewhere puts the card back;
a mouse, key or pad plays at once; the piles are bottom left, Log and End turn bottom right. Shortfalls: on a phone a
picked card covers most of its right-hand neighbour; a card is not dragged to a target. Not judged by the owner yet.

P4 (2026-12-14, on "Start building P4": `pokespire/js/titleart.js`, `pokespire/css/pixelui.css`,
`overworld/tests/pokespire_title_test.mjs`). As built: an outdoor land, chosen afresh each visit with its own hour, lies
behind the title at full strength (`?titleland=<land>[:hour]` pins it); the name is drawn on an 82 by 19 grid in letters
of its own that step up to the middle, gold on a dark edge, with a shine that crosses and rests (held on Still); the
buttons are a column of pixel plates with a marker that hops beside the one pointed at or focused. Shortfalls: the land
drifts no faster than behind any other menu; no Pokémon or figure stands in the title's scene. Not judged by the owner yet.

## 7. What this cannot do

- **It will not look hand-painted.** The standard is drawn by illustrators and animated bone by bone. Pokespire is
  pixel art made by rule. The aim is that every screen is as finished and as deliberate, in its own style.
- **The Pokémon are the game's own sprites,** one still frame each, moved by rule. Larger sprites (P1) show their
  pixels more; that is the style, but it will be judged on the before-and-after.
- **Trainers:** only the figures drawn for Pokespire can be redrawn or given more. Those shown by the game's own
  sprites stay as they are.
- **"As good as" is the owner's call,** made on each stage's before-and-after, never a test's or Claude's.


P3 (2026-12-14, on "Start building P3": `pokespire/js/places.js`, `pokespire/css/pixelui.css`,
`overworld/tests/pokespire_places_test.mjs`). As built: a Pokémon Center and a Poké Mart are rooms over the whole screen,
drawn at twice the far land's pixel, with nothing hung behind the top bar and a window that shows the run's hour; the
tall grass, an event and a reward are on the stop's own land at full strength (the same land and seed as a fight there):
a field of grass with the wild Pokémon in it at fight size, a bend in the road with one prop for each of the 7 events,
and the reward's cards lying askew on the ground. Shortfalls: no person stands in any room (by the plan); the Mart's
goods are still flat slabs (P6) and cover its shelves; the log still takes a strip at the foot of these screens; the
tall grass is green on every land, snow and desert too. Not judged by the owner yet.

P5 (2026-12-14, on "Start building P5": `pokespire/css/pixelui.css`, `pokespire/js/main.js`,
`overworld/tests/pokespire_startend_test.mjs`). As built: each starter stands at fight size (192) on a stepped platform in
its type's colour (a second type is the rim), with one of each of its first cards fanned beside it and the number of
copies on it; the written list stays under its name. A run won ends on the team lined up the same way under the
campaign's last words with the 8 Gym badges in a row; a run lost ends on the same line-up in grey on a grey land, with
the map it reached and its badges beside empty places. Shortfalls: the fanned cards are too small to read until pointed
at (a finger gets the written list); the lost line-up is only greyed, not posed; nothing moves on these screens beyond
the land. Not judged by the owner yet.

P6 and P7 (2026-12-14, on "Start building P6 and P7": `pokespire/css/pixelui.css`, `pokespire/js/main.js`,
`overworld/tests/pokespire_popups_test.mjs`). As built: an item or a key item for sale is a dark pixel plate with a band in
its kind's colour, its icon at 64 on a tile, its name, its kind, what it does and a price tag. The bag, the options,
choose-a-target, pick-a-card, the log and a replay's bar are pixel panels: square, a hard dark edge with a pale line
outside it, a title band, rows as inset strips, buttons as plates; a pop-up arrives in four held steps. FOUND AND FIXED:
a pop-up took no press from a mouse or a finger (the kit's `.modal-layer` takes none until given `.open`, which this
game never gave it), so Back in the Bag, a target and a card to forget could be chosen by key or pad only. Shortfalls:
a card for sale has no price tag of the new kind (its price is in its foot, as before). Not judged by the owner yet.

P8 (2026-12-14, on "Start building P8": `pokespire/js/main.js`, `pokespire/css/pixelui.css`, `pokespire/js/mapscene.js`,
`overworld/tests/pokespire_fullmap_test.mjs`). As built: the map is the whole stage and its land runs to the edges, with no
second land behind it; the top bar, the place's plates, the key and the log float on it and every node stands clear of
them; a Hide button folds the plates down to the place's name, the nodes take the room (wider on a wide screen, taller
on a phone), the roads and landmarks are repainted once where the nodes now stand, and the choice is kept on the
device. FOUND AND FIXED (from P3): the rule for a place's canvas also caught the stop's name in the map's panel (both
were `.ps-place`) and laid it over the whole stage behind everything. Shortfalls: the land has the same number of trees
as when it was a box, so it is sparser; the log still takes a strip at the foot. With P8 every stage of this plan is
built; none has been judged by the owner in motion.