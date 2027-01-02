# Tiles, backgrounds and effects

Read this before drawing ground, a battle scene, a sky, a hit, a blast or smoke. People, items and faces are in `SKILL.md`;
laying a map from tiles that exist is the `map-making` skill; creature sheets are `pmd-sprites`.

Everything here was tried on the site's own art on 2026-12-31. The three before and after pictures are in `examples/`, the
drawings that made them in `tools/pixel_samples/` (they run on their own; no game uses them). **Look at the pictures first.**

| picture | what it shows |
| --- | --- |
| `examples/forest_floor.png` | MicaSurvivor's forest: one random shade a pixel, then the same place in clusters |
| `examples/battle_meadow.png` | an overworld battle: a gradient and a flat band, then a scene in planes |
| `examples/hit_burst.png` | a hit in 2 frames, then in 5; a fire burst in 8 |

## The order of work, for all three
1. **Look at the game first**, at the size it is played. Render the real thing (the game's own drawing code in headless Chromium
   gives a PNG at art size) and name what is wrong in words before drawing.
2. **Write down what covers it**: where feet stand, where boxes and buttons lie, how large one art pixel is on screen. A
   picture's art pixel is as big as its neighbours' (within about a quarter). Never blow a small sprite up to make a big effect.
3. **Few colours, by plane or material**: 3 to 5 shades each, 16 to 24 in all. Shades of ground lie close together.
4. **Big shapes, then clusters, then the few bright marks.** Stop before it is full.
5. **Count** (`texture`, `film`), **look** at true size with creatures on it and in grey, name the worst thing, mend that, go
   round again. Three rounds each was normal here.

## Ground and tiles
What the numbers say (`python tools/pixel_art.py texture <png>`). Plain ground is the commonest walkable tile of 256 of the overworld's
maps; screen is the middle 240 x 160 of 236. 10th percentile / median / 90th:

| | plain ground | a screen | MicaSurvivor's forest today |
| --- | --- | --- | --- |
| lone pixels (none of 8 neighbours alike) | 0 / 1.2 / 7.8% | 0.8 / 1.6 / 4.9% | 6.5% |
| colour changes along a row | 12 / 27 / 58% | 20 / 34 / 48% | 49% |
| colours | 2 / 3 / 4 | 6 / 21 / 42 | 24 |
| in the commonest colour | 55 / 82 / 92% | 24 / 41 / 59% | 34% |

So real ground is about **three colours, four fifths of it one flat colour**. Above the range is noise. Below it is no fault by
itself: a field that a hundred creatures cross may be calmer than a route, if it still has marks.

- **A shade is never chosen for each pixel.** Pick a flat base, then lay clusters of 3 to 15 pixels that each ARE something: a
  tuft, a dent, a stone with a lit top and a dark foot. This did the most.
- **Two scales.** Long quiet patches one shade darker (20 to 40 pixels), then small marks. Leave whole areas with no marks.
- **Marks go on a loose grid**, moved about inside each cell, so they neither clump nor line up. Flowers stand in families.
- **Turn the noise.** Smooth noise on an upright lattice gives patches with straight upright edges. Turn its axes (about 37 degrees).
- **An edge has a high side and a low side.** The path's upper rim is a dark line (the lawn stands above it), its lower rim is
  overhung by light blades. A pond has a bank and its shadow at the top and a broken light line at the bottom.
- **Round the tile corners, let edges wander by 1 to 3 pixels**, and clean them: no lone pixel, no lone hole. The game still
  collides with the square, so the picture stays within a few pixels of the solid tile. Check it with somebody walking there.
- **Rock: a quiet lit top, a rim, a face, a foot.** Face of 10 to 12 pixels in columns of uneven tone, light line at the top edge, dark at
  the foot, shadow one step darker than whatever ground it falls on. Draw only SOME of the cracks: all of them closed is a turtle's shell.
- **Water**: flat deep colour, one lighter band by the bank, then a dozen short strokes of 3 to 7 pixels thrown at random but
  never near each other. On a grid they are a pattern; one a pixel they are static.
- **For a tile that repeats**: clusters cross its edge and come back on the other side; weight is even, so no corner calls; 2 to 4 variants,
  and at most one of them has something you would notice. `python tools/pixel_art.py repeat <out.png> <tile.png> [variants]` lays them mixed.
- **One set of drawings, many looks**: seventeen towns of Ransei share their houses and keeps. What tells them apart is the palette of ground and roof, one thing
  that only this town has, and what hangs on the houses. Look at all of them side by side: two that could be swapped need another ground colour.
- **Things that move** (`tools/mapkit/moving.py`): look at the film strip before believing the table. Seen there and mended: a post that swayed with its ribbons (leave its
  colours out), a gleam aslant that broke into teeth on a tall crystal (run it across), a lamp that flashed plain white (let a light pass over it instead of lifting every shade).
- Two busy textures never touch. Busy path, calm lawn, or the other way.

## Backgrounds
- **The horizon goes above the feet of whoever stands farthest away.** The battle scene has the foe's feet at 42% of the height and
  its horizon at 64%, so every foe stands in the sky. In the sample the horizon is at 28%.
- **Planes, far to near**, each one flat silhouette over the last: sky, mountains, hills, wood, then ground in bands. By day a nearer plane is darker, more
  saturated, warmer, and has bigger detail. The far ones borrow the sky's colour. (In a wood or a cave the light may be at the
  back: then the far planes are the bright ones. Keep one rule for the whole picture.)
- **The plane behind a creature's body is pale and low in contrast.** My first wood was dark green and a green creature's leaves
  sank into it. Hazed toward the sky, it is behind him again.
- **Bands, not gradients.** Three or four flat sky colours; the seam is broken by a few long flat strokes. No rows of dots.
- **Detail shrinks with distance**: tufts of 6 rows near, 4, then 2, then none. Bands of ground get deeper as they come near.
- **The near band's edge is made of its own grass**, standing up into the band behind, in tufts with gaps. Every second pixel is a comb.
- **Where somebody stands is the calmest part**: a mown patch, lit on top, dark along its near edge, and a small shadow right
  under the feet. Nothing else within a body's width.
- **Clouds**: round tops of unlike sizes on one flat foot, two colours. A mountain has ONE lit side and one dark face with a
  single slanting seam; many little teeth look like dripping paint.
- Look at it with the boxes on. What lies under a box all the time is not worth drawing; the landmark goes where there is a view.
- **If it scrolls**: 3 to 5 calm layers, each joined left to right, moving whole art pixels, the nearer the faster.
- **If a tile of it moves** (crystals, banners, fountains): tiles used twice or mirrored move twice or mirrored too. A slanted gleam breaks into teeth on
  a tall thing that repeats its tiles downward, so send it straight across; on a mirrored thing move only the small lights. A cloth beside its pole lifts at the hem, for swung
  aside it thickens the pole. Look at every film as a strip before it goes in.

## Effects
- **Biggest almost at once.** A hit: a solid pop (33 ms), all spikes out (50 ms), hollow (50 ms), loose pieces flying (67 ms), chips (83 ms).
  Begin quick, end slow. A blast takes 500 to 700 ms and is at its biggest by about a quarter of that.
- **It dies by opening from the inside, breaking up and shrinking.** Not by fading: half-clear pixels are soft edges.
- **It has a direction.** Two long spikes on one slant, short ones across it. A cross with equal arms is a sparkle, not a blow.
- **Hot in the middle**: near white, light, middle, dark, edge; each frame loses one step from the hot end. The first frame has no dark edge.
- **A fireball is 7 to 10 lumps of unlike size**, each lit from the middle, not a circle with rings. Smoke starts inside the fire, not after
  it, and keeps a little fire on its under side. Its puffs drift up, some hang back (else it is a ring), and at the end those
  that are left lie spread round the middle, not all on one side.
- **A slash** is one smooth crescent, wide at the leading end and thin behind, whole for 1 or 2 frames only. No loose pixels on its curve.
- **Draw it at the size it is shown.** MicaSurvivor's big moves show a 15 pixel star at 6.5 times its size; its pixels are then
  six times the creature's. Draw a big one of its own (40 x 40).
- Turning a pixel sprite freely breaks its pixels. Draw it for a few directions, or make shapes that need no turning.
- **Test**: `python tools/pixel_art.py film <out.png> <strip.png> 2,3,3,4,5` shows every frame on grass and on dark and checks
  it; the same with `out.gif` plays it. Look at the still row: can each frame be told from the next? Then see it in play, with twenty at once.

## Filling an empty place in a live game
Learned on six games in January 2027 (MicaSurvivor 3D, Marblefall, Flatlands, Battlecards, Poketactica, b333ps).
- **First ask what is empty**: a flat colour behind the play, a void round a board, a blank face (a shop window). Fill that, leave the rest.
- **The place where play happens stays the brightest and the sharpest.** What is round it is darker beside it (its shade) and dimmer
  with distance. Lift a piece's own colour before you darken the whole scene for it.
- **Never hide play.** Work out how tall a thing may be from how far off it stands and the camera's angle, and test it from every
  side the camera turns to (`poketactica/js/surround.js` `tallest`).
- **Groups and clearings**: one random number for a patch of ground, one for each thing in it. Even scatter looks like wallpaper.
- **Repeats in 3D ground**: the near sheet, then the same kind of noise read again at 20 and 60 m wide to tint it. That hides the tile.
- **A window or sign says what the place is.** Take its kind from the data (the map's trade for a shop), not from chance, where there is data.
- **One sheet and one mesh for all of it** (an atlas of cells, instanced cards that face the camera). Three draw calls are enough.
- **Text that lay on a flat colour needs its own dark plate** once there is a picture behind it. Try it on the lightest scene (snow).
- **If you move the camera nearer, play it again**: taps land under panels that used to be clear of the board.
- **Look at the first thing a player sees** last of all. In b333ps every shop was filled but the one beside the starting point.

## The review: say yes, mend, or start again
Judge at true size first, then large. Give each line a yes or a no and write down the worst no.
1. **First look, two seconds**: what is it, and where does the eye go? If it goes to the ground, no.
2. **Grey**: do creature, way and wall still come apart?
3. **Neighbours**: is the art pixel as big, the edge as dark, the light from the same side (above)?
4. **Clusters**: point at five marks. Is each a thing? Any static, combs, dotted lines, teeth, ruled edges, closed cells?
5. **Rest**: is there a quiet place, and is it where somebody stands?
6. **Repeats**: can you see the grid, a tile that calls, three groups with one shape?
7. **Ground contact**: does everything stand IN the ground (grass at a rock's foot, a shadow under feet)?
8. **In use**: boxes, buttons, the phone's shape, night, many creatures. For an effect, the order: pop, biggest, hollow, pieces, gone.
9. **Rights**: drawn by us, or openly licensed and listed in `Plans/ART_CREDITS.md`.

*Yes*: at most one small no. *Mend*: the big shapes are right. *Start again*: 1, 2 or 3 is a no; polishing will not save it.
The numbers find noise, soft edges and bad timing. They do not find ugly: a dull picture can pass them all. The owner judges last.

## Where this came from
Read on 2026-12-31, in our own words, kept only where a sample showed it helped. Raymond Schlitter, Pixelblog (slynyrd.com): 2 texture, 9 melee,
20 and 43 top-down tiles, 23 parallax, 28 side view, 62 landscapes. "A world of tiles" (opengameart.org). The Pixel Joint
tutorial on noise, banding and dither. Tuts+, "How to animate explosion effects". Jason Tomlee, slash shapes (itch.io).
Not followed: blending two frames of water with a half-clear one, because half-clear pixels are soft edges here.
The frame times are ours, tuned on the samples; the sources give almost none.
