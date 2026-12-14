# Pokespire graphics plan

Owner, 2026-12-14: "lets make a plan on how to upgrade this game so it has better graphics than slay the spire 2".

Section 8 holds the decisions that were the owner's, and their answers. Section 9 says what is built. Every stage is
built; none has yet been judged by the owner (section 7), so none is "done".

## 1. What "better" can honestly mean

Slay the Spire 2 is a studio game with hand-painted art and hand-animated characters. Pokespire's art is drawn by code
and by a pixel-art tool, with the game's own sprites for the Pokémon. Two things follow.

- **We will not beat it at its own style.** Code cannot paint a thousand illustrations to a studio painter's standard,
  and we do not copy its look, its characters or its screens. Pokespire keeps a look of its own.
- **We can beat it where code is strong.** A game drawn by rule can move more, react more and vary more than one drawn
  by hand: every one of 1,197 cards animated, every move with its own effect, a battlefield that changes with the
  weather, the hour and the type in play, and all of it in one consistent style.

"Better" is a judgement, so no test can prove it. Each stage ends with a side-by-side the owner looks at (section 7),
and the measurable part of each stage is tested as usual.

## 2. Where the game is today

| Part | Today | The gap |
|---|---|---|
| Pokémon in a fight | The game's own sprite, one still frame, a breathing bob, status worn on it. | It never attacks, flinches or faints in motion. No shadow that reacts, no weight. |
| Cards | 1,197 cards (882 moves, 315 abilities), each a code-drawn SVG: a type sky, a motif, a figure for what the move does. A light sweep on hover; 3-cost cards are foil. | Flat vector shapes beside pixel sprites: two styles on one screen. Nothing moves inside a card. |
| Arena | One SVG backdrop per place, weather and terrain layers, hazards at the feet. | No depth, nothing alive in it, no light falling on the fighters. |
| Move effects | 34 CSS figures, 3 sizes, 18 kinds of type bits. | Shared figures; no impact frame, no screen response, no light. |
| Map | Round buttons on a backdrop with dotted paths; pixel icons; trainers' figures. | Reads as a menu, not a place. |
| Trainers | A 16 x 32 figure for everyone (77 drawn here, the rest the game's own). | One frame each. No portrait, no entrance. |
| Interface | The site's Balatro kit; pixel icons for nodes, items, types, statuses. | Panels are flat CSS; piles, energy and rewards have little motion. |

## 3. The art direction (the owner chose it: decision 1)

**All pixel, one density.** Everything a player sees in a fight is pixel art at the density of the Pokémon sprites:
cards, arena, effects, interface. The vector card art and SVG backdrops are replaced, not kept beside it. This is the
one direction where the game's own sprites, the figures drawn so far and code-made art all match, and where a small
team's game can look deliberate rather than cheap.

The rules that keep it one style:
- one pixel grid for a whole scene (art is drawn small and shown at a whole multiple, never at a fraction);
- a master palette (about 64 colours) that every new piece draws from, with each type owning a ramp of it;
- light from the top left everywhere, as the figures already have;
- motion at low frame counts with held poses (the way pixel animation looks right), not smooth tweens of a still.

## 4. The stages

Each stage is its own PR or small set of PRs, view only (no engine or run changes), with tests and a side-by-side.

**G1. Pokémon that move.** The largest single gain.
- From each still sprite: an attack lunge, a hit recoil with a white flash, a faint (drop and fade), an entrance, and
  held poses for sleep and freeze. Done by rule (squash, stretch, shear, frame holds), so all 1,778 species get them.
- A soft shadow under each that shrinks on a jump; a 2 or 3 frame hit-stop on a big hit; a short screen shake scaled
  to the damage; the damage number with weight.
- The player's side shows the back sprite where the game has one.

**G2. Cards as pixel paintings.** Replaces the SVG drawings.
- Each card's picture becomes a small pixel scene (about 64 x 48) built in layers: the type's sky, a far and a near
  motif, the move's figure, and light. Drawn by rule from the card's own data, as today, so all 1,197 get one.
- The scene is alive: 2 to 4 frames (flames flicker, water rolls, sparks jump).
- A pixel frame for each rarity; real foil for rare cards; a card lifts, tilts and trails when played.
- Painted art put in `pokespire/art/` still wins for any card (decision 2 is about where richer art comes from).

**G3. A battlefield with depth.**
- Each place gets 3 or 4 pixel layers that drift at different speeds, with something alive in each (grass, water,
  clouds, torches in a Gym).
- The hour of the run and the weather tint the whole scene and the fighters; a move's flash lights the arena for a
  moment.
- Each of the 8 Gyms and the League rooms of a campaign gets a room of its own, in its type's colours.

**G4. Effects that land.** Replaces the 34 CSS figures with a drawn effect layer.
- A canvas layer over the arena for particles and sprite effects (the interface stays as it is).
- A kit for each of the 18 types (its particles, its impact, its colour of light), and a signature effect for the
  moves a run sees most (the first 100, by how often they appear in decks).
- An impact frame on every hit: one frame of white or of the type's colour, then the effect.
- Status and weather reuse the same kit, so they match.

**G5. A map that is a place.**
- The region drawn as a pixel landscape the road crosses (forest, cave, shore, city), in the campaign's own order.
- Nodes are small landmarks, not buttons; the road draws itself as you travel; your lead Pokémon walks it.
- Screen changes wipe rather than cut.

**G6. Trainers with presence.**
- A portrait for each trainer (about 48 x 48, the same original characters as their figures), shown on a "VS" card as
  a Gym or League fight opens.
- Three frames for each figure (stand, step, cheer), used on the map and at a win.

**G7. An interface in the same pixels.**
- Pixel panels and buttons (nine-slice) in place of flat CSS boxes; one pixel font size ladder.
- The draw and discard piles as real stacks that deal and shuffle; energy as lit orbs; a reward screen with a reveal.
- Every number that changes ticks rather than jumps.

**G8. Speed and options.** Runs alongside the others.
- 60 frames a second on a mid phone; a quality switch (full, lighter, reduced motion, which already exists).
- Screenshot comparisons in the tests so a later change cannot quietly break a look.

## 5. Order and size

| Order | Stage | Why here | Size |
|---|---|---|---|
| 1 | G1 Pokémon that move | The fight is where a player looks most; nothing else matters while the fighters stand still. | medium |
| 2 | G4 Effects that land | Motion needs impact to pay off; shares the canvas layer G1 starts. | large |
| 3 | G3 Battlefield | Completes the fight screen. | medium |
| 4 | G2 Cards | The most pieces (1,197); best done once the fight sets the style. | large |
| 5 | G7 Interface | Brings every other screen to the same pixels. | medium |
| 6 | G5 Map | A screen seen often but briefly. | medium |
| 7 | G6 Trainers | Polish on moments that are already good. | small |

G8 is part of each. Decision 3 lets the owner change the first stage.

## 6. What stays as it is

- Engines and runs: nothing here reads or changes a fight or a run (the page draws only from `viewRun()`).
- Keyboard, controller and touch; spectating, replays, clips and bets; reduce motion.
- Fight sounds (owner, 2026-12-14: "No sounds for now").
- Only original characters are drawn, and no other game's art is copied (`.claude/skills/pixel-art`).

## 7. How each stage is judged

1. Tests for what can be measured: every card or species has its art, frames are the right size, nothing leaves its
   box, the frame rate holds, the interface still fits a phone.
2. A side-by-side page for the owner: the same moment before and after, as a still and in motion.
3. The owner says whether it is good enough to keep, or what is wrong with it. A stage is done when they say so.

No stage is called "better than Slay the Spire 2" by a test or by Claude. That call is the owner's, looking at both.

## 8. Decisions for the owner

| # | Decision | Recommendation |
|---|---|---|
| 1 | The art direction | All pixel, one density (section 3). |
| 2 | Where richer card art comes from | Drawn by rule for every card; the owner's pixel-art service only if they choose it. |
| 3 | Which stage is first | G1, Pokémon that move. |

Answers (owner, 2026-12-14, asked all three at once):

1. **"All pixel art"**: cards, arena, effects and interface are redrawn as pixel art at the density of the Pokémon
   sprites.
2. **"Drawn by rule"**: animated pixel scenes for every card from its own data. No generated art, no outside service.
3. **"Pokémon that move"**: G1 is the first stage, so the order in section 5 stands.

## 9. What is built (2026-12-14)

Each stage was built on the owner's word ("Start building G1" ... "Start building G8"), view only, with a test of its
own. Built is not done: section 7 says a stage is done when the owner has looked at it and said so, and none has been
looked at in motion yet. Claude has seen stills only.

| Stage | Built as | Its test | Short of the plan |
|---|---|---|---|
| G1 Pokémon that move | `css/motion.css`: held-pose strike, hit, heavy hit, faint, entrance, shadow, panting, shake by the share of HP lost | `pokespire_motion_test` | The player's side already used back sprites; nothing new there. |
| G4 Effects that land | `js/particles.js`, `js/figures.js`: a kit for each type, bursts, light, a stop on heavy hits, all 34 figures drawn | `pokespire_effects_test` | 48 signature moves, not 100. |
| G3 Battlefield | `js/scenery.js`: 19 lands in 3 drifting layers, living bits, the hour and the weather, a Gym's colour | `pokespire_scene_test` | A Gym's room differs by colour, not by layout. |
| G2 Cards | `js/cardpix.js`, `js/cardpaint.js`, `css/card.css`: a pixel picture for all 1,197, 4 frames, pixel frames by cost, foil, tilt, flight | `pokespire_cardpix_test` | A card that needs a target chosen does not fly. The cards have no rarity, so the frame goes by cost. |
| G7 Interface | `css/pixelui.css`: square panels and buttons, energy orbs, pile stacks, a ticking purse, stepped HP bars, a dealt reward | `pokespire_pixelui_test` | Only money ticks; other numbers change at once. One font size ladder was not done. |
| G5 Map | `js/mapscene.js`: land from above, roads, landmarks, the road drawing itself, the lead Pokémon walking, wipes | `pokespire_mapscene_test` | Walked roads are remembered by the page, not the run: a reload or a spectator joining late sees them from then on. |
| G6 Trainers | `pokespire/frames`, `pokespire/portraits`, the VS card (`js/story.js` `vsHTML`) | `pokespire_trainers_test` | Only the 77 figures drawn for Pokespire have frames and a portrait; a portrait is the figure enlarged. Trainers of the game's own sprites get the card with that sprite and nothing new. |
| G8 Speed and options | `js/quality.js`: Full / Lighter / Still, a watch that moves a slow device to Lighter, 498 pinned looks | `pokespire_quality_test`, `pokespire_looks_test` | The frame is checked under a throttled processor in a test browser, not on a real mid phone. The pinned looks are fingerprints of how each picture is drawn, not screenshots. |

