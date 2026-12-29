# Map-making: the long tables

What `SKILL.md` leaves out: the numbers real maps have, all thirty rules, the lines the checker draws, and how the tilesets are
put together. Everything was measured on 385 maps of the overworld's own data (Hoenn, Kanto, Sinnoh: 25 towns, 25 cities, 72
routes, 72 woods, parks and islands, 22 sea routes, 169 caves). Map names are the data's own (`Route120`, `SinnohRoute208`). **Unsure**
marks what was not confirmed. A *screen* is 15 x 10 tiles, what the player sees.

How things were counted: every place a 15 x 10 window could stand; ground flooded from the exits and doors, ledges one way. *The way* is
the shortest walk between the two exits farthest apart. *Dull* is a screen with no person, door, sign or item and two kinds
of thing or fewer. *Straight edge* is a run where ground meets not-ground in one line. *Width* at a tile is the smaller of the free run
across and the free run down. Known faults: cave rock counts as built, and Sinnoh was measured without the game's later repairs.

Contents: 1 numbers, 2 rules, 3 what practice added, 4 the checker's lines, 5 tilesets, 6 what others have written, 7 percentiles.

## 1. The numbers to design by
Medians of all three regions, with Hoenn's own where it differs much. Where five numbers stand in a row they are the
10th, 25th, 50th, 75th and 90th percentile of maps.

| | Town | City | Route | Woods, parks | Cave |
|---|---|---|---|---|---|
| Size, tiles | 24x20 (Hoenn 20x20) | 48x55 | 48x39; long ones 100 | 40x40 | 25x24; big ones 48x45 |
| Screens of area | 5 | 16 | 14 | 12 | 4 |
| Ground you can stand on | 42% (Hoenn 59%) | 37% | 37% | 26% | 28% |
| Width at a tile, median | 5 | 6 | 6 | 6 | 3 |
| Ground only 1-2 wide | 15% | 12% | 13% | 15% | 21% |
| Ground 8 or more wide | 28% | 35% | 34% | 33% | 8% |
| Drawn path, width | 3 | 3 | 3 | 3 | 3 |
| Open share of a screen | 59% | 61% | 57% | 53% | 41% |
| Different tiles on a screen | 48 | 41 | 24 | 22 | 18 |
| Commonest tile, share of a screen | 25% | 25% | 31% | 33% | 37% |
| Kinds of thing on a screen | 5 | 5 | 4 | 3 | 3 |
| People, doors, signs, items on a screen | 4 | 2 | 1 (Hoenn 2) | 1 | 1 |
| Screens with none of those | 4% | 11% | 19% (Hoenn 9%) | 38% | 16% |
| Longest straight edge | 14 | 18 | 22 (Hoenn 16) | 15 | 13 |
| Doors | 5 | 10 | 2 | 1 | 2 |
| Door to the nearest door, steps | 10 | 13 | 30 | 19 | 19 |
| Exit to the first door, steps | 10 | 17 | 40 | 33 | - |
| People who are not trainers | 3 | 7 | 1 | 0 | 0 |
| The way, times the straight line | 1.05 | 1.02 | 1.18 | 1.39 | 1.4 |
| Longest walk with nothing new | 11 | 14 | 20 (Hoenn 15) | 34 | 18 |

**Routes, in detail**
- *Trainers* 0/4/8/10/12, about 0.8 per 100 tiles of ground; the next one is 1/4/8/14/21 steps off; they see 1 to 5 tiles,
  3 at the median. They stand 0/0/4/15/50 steps off the way.
- *Items* 0/1/3/5/7, 1/4/10/20/39 steps off the way, the next one 24 away. Half of Hoenn's have two or more of their four
  sides shut: an item sits in a pocket's end. *Hidden items* 0/1/2/4/5, 12 steps off the way.
- *Signs* 1/1/2/3/4. *Berry trees* 0/0/3/4/4, in beds of 2 to 4.
- *Tall grass* covers 7/10/17/30/37% of the ground, in 1/2/4/6/11 patches of 7/12/23/45/92 tiles, 6 wide and 5 high,
  filling 74% of the box round it (a rectangle fills 100%). Longest straight grass edge 10 (Hoenn 8). Single tufts are
  common in Hoenn (`Route110`). Grass you **must** cross: none on at least half the routes, 8 tiles on a quarter, 13 on a tenth.
- *Ledges*, where there are any: 1/2/4/10/16 runs a map, each 2/3/4/6/9 long. At least one end rests on something solid
  for 95%, both for half.
- *Water* 7% of the map, in 3 bodies. *Height*: one level on most, 2 or 3 on a quarter.
- *Sea routes*: 65-83% water, 8 trainers (5 to 12), nothing in view on 60% of screens. Islets and rocks are the only
  landmarks, so a new one should have more of them than ours do.

**How the regions differ** (medians on routes)

| | HOENN | KANTO | SINNOH |
|---|---|---|---|
| Biggest empty rectangle | 62 | 68 | 72 (90th: 154) |
| Biggest rectangle of one tile | 32 | 41 | 81 |
| Different tiles on a screen | 24 | 28 | 21 |
| Commonest tile's share | 32% | 17% | 32% (on its 90th screen 55%) |
| Longest straight edge | 16 | 30 | 22 |
| Straight edges, 90th | 4.6 | 9 | 7.8 |
| Screens with nobody and nothing | 9% | 28% | 20% |
| Longest walk with nothing new | 15 | 21 | 24 |

Hoenn gets its life from ragged edges. Kanto has long straight walls, but five grass tiles that alternate, which hides it.
Sinnoh has straight walls and one grass tile, and looks bare. A region in Hoenn's tiles must therefore have Hoenn's edges.

## 2. The thirty rules
Each has a number a checker can test, a map that shows it, and often one that breaks it. (R) routes, (T) towns, (C) cities,
(W) woods and parks, (V) caves. The outer limits for each kind are in "The checker's lines"; where a rule says "aim", that is tighter.

**Shape**
1. No empty rectangle over 115 tiles (R), 56 (T), 126 (C), 81 (W), 79 (V); aim for half that. Its short side at most 6.
   Good: `Route102` (48). Bad: `SinnohRoute217`, a snow field 14 wide with single trees.
2. No rectangle of one ground tile over 55 (R), 31 (T), 38 (C); in Hoenn's tiles aim under 36. Break it with a second ground,
   flowers or grass.
3. No straight edge over 42 (R), 19 (T), 24 (C); aim under 23. Nine in ten under 15 (R), 10 (C), 7 (T); aim under 5. Good: `Route104`, whose
   shore moves 1 to 3 tiles at each step. Bad: `SinnohRoute209`, `SinnohEternaForest`, edges drawn with a ruler.
4. Step a tree wall by whole trees, and not by the same amount or at the same distance twice running. Two sides of a way do
   not mirror each other.
5. Median width 4 to 7 (R), 3 to 8 (T), 2 to 5 (V). Both pinches of 2 to 3 and rooms of 8 to 12 on every route: 7-18% of
   the ground 1-2 wide, 23-47% 8 or more.
6. A solid block nobody can enter is 1 to 3 trees deep except at the map's rim. `SinnohEternaForest` spends half its
   map on trees that are never seen; `PetalburgWoods` makes its corridors with rows 1 or 2 deep.
7. No ground within 7 tiles across or 5 down of a rim that has no exit, or the player sees the border tiles. Where it must
   be nearer (`Route102` is only 20 high) the rim is trees and the border block carries them on.

**The way**
8. 1.02 to 1.35 times the straight line (R); up to 1.7 in woods and 2.2 in caves.
9. At least 1 turn in 60 steps (R; aim for 1 to 2 in 20), 1 in 17 (W), 1 in 13 (V). No straight stretch over 56 (R), 22 (T), 38 (C), 25 (V); aim under 27 on a
   route.
10. Something new must come into view at least every 33 steps (R, V), 12 (T), 22 (C); aim for 15 to 20 on a route.
11. A drawn road is 2 or 3 wide, 1 at a doorstep, and **may stop**: the sand of `Route104` and the pale grass of `Route102`
    lie at the bends and doors only. A ruled road from exit to exit is a beginner's fault.
12. Two ways through, or a loop: `Route110` lays the Cycling Road over the grass way, `Route117` splits round an island of
    trees. A ledge is the quick way back: over it in one direction, round in the other.
13. Show what cannot be reached yet: an item across water, an island (`Route110`), a ledge from below. Its answer is on the
    same map or needs one field move.

**What stands in it**
14. **Lean things on walls.** Every grass patch and pond touches one, with 30-60% of a patch's rim against it. Every ledge has
    an end on something solid, and half have both. An item is in a pocket; a sign is open to the way.
15. On the median screen at least 3 kinds of thing (R), 5 (T), 4 (C), 2 (W, V), and 20 different tiles (R), 42 (T), 36 (C),
    19 (W), 14 (V).
16. Dull screens at most 6% (R), 2% (T), 5% (C). None at all on `Route113`, `Route118`, `Route110`, `SinnohRoute203`,
    `PetalburgCity`; 35% on `SinnohRoute217`, 22% on `SinnohRoute229`.
17. One landmark to each room, and one to each map that no neighbour has: the ring of six rocks round the tomb on
    `Route120`, the tower in the desert of `Route111`, the lake house of `Route114`, the oval berry island of `Route117`.
18. Grass patches of 14 to 45 tiles, ragged (fill 60-90% of their box), 4 to 6 on a route, one or two in the way and the
    rest beside it. Longest straight edge 12.
19. Small things stand singly or in loose groups with air between them, beside something bigger, never evenly spread. Of 130
    flower pieces counted on real routes 121 are one tile, and 135 of 164 have a wall, water, road, fence or sign within a tile.
20. Water: a pond has 6 or more corners, as `Route102`'s has. Bad: the rectangles of `SinnohRoute212_North`.
21. Two or three grounds on a map, changing at a border you can point at: `Route114` has three, `Route111` stacks a green
    valley, a desert and a mountain, parted by a winding cliff.

**Towns and cities**
22. A town: 4 to 7 doors, each 7 to 13 steps from the next; the first 6 to 13 steps from the exit. A city: 9 to 13 doors.
    The CENTER and MART are near the entrance and near each other.
23. Doors face south with at least 2 free tiles in front; a sign stands 1 or 2 tiles beside a shop's or gym's door.
24. Buildings do not line up: move each by 1 to 3 tiles from its neighbour. Hoenn's towns wrap each in something of its own:
    hedges and L-shaped ponds (`PetalburgCity`), the cliff behind it (`LilycoveCity`'s three terraces), platforms and rope
    bridges (`FortreeCity`), steam and steps (`LavaridgeTown`, 5 or more kinds on every screen).
25. A paved city needs a second paving and street furniture: `RustboroCity` draws a street 2 wide in a lighter stone and sets
    lamps in pairs every 7 tiles. Bad by the numbers: `SinnohVeilstoneCity`, `SinnohHearthomeCity`.
26. Flower fields have ragged or fenced edges. Bad: `SinnohFloaromaTown`, solid rectangles of flowers.
27. 3 people in a town, 7 in a city, 7 or 8 steps apart, near what they talk about.

**Caves and woods**
28. Rooms of 5 to 8 joined by necks of 2 to 3, each room with one thing: a ladder, a pool, a trainer, an item. Dull screens
    at most 39% (V), 29% (W); half the real ones have 8% or fewer.
29. Colour patches in the floor, pebbles and craters: at least 14 different tiles on a screen (`MtMoon_1F`;
    `MeteorFalls_1F_1R`, with its waterfalls and bridge).
30. A slope is told by rows: `JaggedPass` alternates ledges, steps and ash trees, so going down is quick and up is a climb.

## 3. What practice added
Seven real maps were rebuilt from a written description only and judged beside the originals; three were then done again, and six new
maps were made. This is what the thirty rules did not say.

- **A mountain** is 4 to 6 long lines that run parallel, one row high, stepping diagonally. The flats between them are 3 to 9 tiles
  deep, one of them large and empty. A face of several rows belongs round a cave mouth. The kit's `ROCK` number is the share of flat rock in
  runs of 4 or more: 0.66 on `Route116`, 0.21 on the noisy mountain that everybody disliked. Under 0.45 is a *look*, under 0.23 a *fail*.
- **Leave the quiet half quiet.** A real route is dense at one end and calm at the other. Filling it to please a line makes it worse.
- **A landmark at its real size**: the biggest thing on its screen, with an inside to walk in.
- **Water, hedges and fences run off the frame.** Two things that end exactly at the edge look cut off.
- **Two walls side by side** (trees and rock, rock and water) keep a row between them or become one wall.
- **Another ground stops one row short of a building**, or runs flush all the way round it. Never half.
- **Grass**: one step in five of its rim is a tip or a dent; 1 to 5 single tufts stand off its open side. None of this in woods, where
  the trees clip it.
- **Woods**: 35 to 40% floor, walls two trees deep. Slide a row by one tile now and then.
- **Jungle**: begin with solid narrow trees and carve. Long grass lies on the way itself, and its edge steps every row.
- **Harbour**: slabs on quays and piers, cobbles in streets. The sea wall stands only where there is sea; a pier's neck runs straight into
  its box; bollards stand in the wall's row, everything else a tile away from it. Ships lie right above a pier's wall row. Break a big
  quay with crates and a step in the wall.
- **Cave**: carve rooms out of solid rock. An edge that steps by one tile leaves stubs: step by two or more. Inner walls are 2 thick.
- **A boulder can shut a passage.** After every small thing put down, lay the map again and read the fails.

## 4. The checker's lines
From Hoenn and Kanto only, set where nine in ten real maps of that kind lie inside. `tools/mapkit/learned/style.json` has the live
values.

| | town | city | route | wild place | cave |
|---|---|---|---|---|---|
| open share, 90th screen | <= 0.821 | <= 0.813 | <= 0.875 | <= 0.847 | <= 0.72 |
| open share, median screen | <= 0.71 | <= 0.64 | <= 0.683 | <= 0.675 | <= 0.581 |
| open share, median screen, least | >= 0.374 | >= 0.413 | >= 0.415 | >= 0.325 | >= 0.169 |
| empty rectangle, tiles | <= 56.4 | <= 126 | <= 115 | <= 81.3 | <= 82.8 |
| empty rectangle, short side | <= 5 | <= 6.5 | <= 6.1 | <= 6.1 | <= 7 |
| one tile, rectangle | <= 31.2 | <= 37.5 | <= 55.5 | <= 60.3 | <= 63.8 |
| different tiles, 10th screen | >= 28 | >= 22.5 | >= 10.9 | >= 11.7 | >= 9.71 |
| different tiles, median screen | >= 42.1 | >= 35.5 | >= 20 | >= 19 | >= 14 |
| commonest tile, 90th screen | <= 0.495 | <= 0.473 | <= 0.544 | <= 0.668 | <= 0.646 |
| kinds of thing, median screen | >= 4.6 | >= 4 | >= 3 | >= 2 | >= 2.2 |
| screens with nobody, door, sign or item | <= 0.0858 | <= 0.194 | <= 0.537 | <= 0.594 | <= 0.572 |
| dull screens | <= 0.0058 | <= 0.0565 | <= 0.0543 | <= 0.272 | <= 0.285 |
| longest straight edge | <= 18.8 | <= 24 | <= 42.1 | <= 30.5 | <= 22 |
| straight edges, 90th | <= 6.88 | <= 10 | <= 14.8 | <= 10 | <= 8 |
| longest tree edge | <= 12 | <= 16.6 | <= 22.5 | <= 20.7 | <= 3 |
| longest straight on the way | <= 21.7 | <= 38 | <= 55.6 | <= 32.4 | <= 25 |
| turns per 20 steps | >= 0 | >= 0.465 | >= 0.33 | >= 1.19 | >= 1.55 |
| walk with nothing new | <= 11.9 | <= 21.7 | <= 33.4 | <= 44.4 | <= 33 |
| way, width | <= 11.2 | <= 7.45 | <= 8.2 | <= 10.4 | <= 6.5 |
| ground 1-2 wide, share | <= 0.47 | <= 0.344 | <= 0.549 | <= 0.539 | <= 0.689 |
| longest grass edge | - | - | <= 12.4 | <= 16.2 | - |
| biggest grass patch | - | - | <= 76.2 | <= 71 | - |

How many of them real maps break:

| Lines broken by real maps, median | HOENN | KANTO | SINNOH |
|---|---|---|---|
| Towns | 3 | 1 | 9 |
| Cities | 1 | 1 | 7 |
| Routes | 1 | 2 | 4 |
| Woods, parks | 1 | 1 | 5 |
| Caves | 0 | 1 | 3 |

So **0 to 2 is good, 3 needs a reason, 4 or more is sent back.** (72% of Hoenn's routes, 77% of Kanto's and 16% of Sinnoh's
break 2 or fewer.) A special map may break more on purpose: `Route119`, `Route120` and `Route111` are among the best to look at
and break 4 to 6. In a town the grass lines mean nothing; leave them out.

## 5. How the tilesets are put together
The kit's own tables (`tools/mapkit/sheets/*.json`) have the last word; this is for reading a picture or writing a new table.
`WHICH_SHEET.md` beside the kit says what each second set is good for.

Ids are metatile numbers (`word & 0x3FF`). Primary sheets end at 511 (HOENN, SINNOH) or 639 (KANTO); the town's own set
follows. A **blob** is nine tiles whose rows are 8 apart, so its first id gives the rest: a, a+1, a+2 (top) / a+8, a+9, a+10
(middle) / a+16, a+17, a+18 (bottom).

### HOENN `General` (SINNOH's `General` has the same numbers except where said)
| What | Ids |
|---|---|
| Lawn | 1. 2 is lawn with a lip along its top: under a pond, and on a plateau behind its rim |
| Tall grass, long grass, flowers | 13 (no edges needed); 21 (its foot row is 520 in the `Fortree` set); 4 |
| Blobs | sand path 280; pale grass 464; brown dirt 259; pale path 256; beach 283; puddle 200 (a 2x2 one is 200 202 / 216 218) |
| Inner corners | path, dirt and pale grass have **none**: the middle tile is used and the corner shows square. Beach has 317 318 (top), 325 326 (bottom), used where the tile across the corner is sea |
| Pond | top 176 177 178; sides 184, 186; middle 161; inner corners 192 (left), 194 (right). No bottom row: the lawn under it is 2 |
| Sea against lawn | top 392 393 394; sides 400, 402; inner 384, 385; bottom 408 410; open 368. Against sand the beach tile has the edge |
| Sea against a cliff | top 370 379 372; sides 378, 380; foot 386 121 388; rock faces 373 374 / 381 382 |
| Sea rocks | 315 316 / 323 324, and 336-365 |
| Narrow trees (1 wide) | top 14 or 15 (you walk behind it), 37 over tall grass; body 198, 199; foot 22, 23; over a cliff's foot 206 |
| Ledge down | 135; free ends 213 (left), 214 (right); 143 on rock. Corners with a side ledge 141, 142 |
| Ledges left, right | 133, 134; their top ends 110, 111 |
| Stairs in a cliff | 175 (left tile), 207 (right), one pair to a row |
| Cave mouth in a cliff | 167, with 159 and 100 above it, 145 or 121 beside |
| Fence of posts | rail 329, ends 328 330; posts down the left 320, right 322; tops 312-314; bottoms 306 307 |
| Hedge, signs | 5-7; 3 and 27; 304 305 (gym) |
| Muddy slope, bumpy slope, waterfall | 232-235; 504 505; 179 185 187 188 |

**Big trees** are units 2 wide and 2 high, so a stand's solid height is **always even** and all its units share one grid. From
the top down:
- *Crown*, on the ground tile above the stand, which you can still walk on: 462 463 over lawn, 454 455 over tall grass, 488
  489 over other ground, 494-497 over rock, 502 503 over shore.
- *Body*, for each unit: 468 469 then 476 477; the last unit's second row is the *foot*, 484 485 inside, 486 at the left end,
  487 at the right end. (470 and 471 are used for 468 and 469 at a stand's ends.)
- 498 499 shift a stand by half a tree; the kit leaves them out, and they are most of the 9% of tree tiles it lays differently.
- SINNOH: body 470 471 then 478 479, feet always 486 487.
- Bodies block, with elevation 0. The crown is ordinary ground.

**Rock and cliffs** are built of steps counted from the **low** side:
- First step in: 104 105 106 (back rim), 112 and 114 (sides), 120 121 122 (foot).
- Each step further in: 107 108 109, 115 and 117, 123 124 125. Flat rock top 113.
- Inner corners, by where the lower ground lies across the corner: 116 south-east, 137 south-west, 190 north-west, 191
  north-east.
- A tall south face: the foot row 121 (145 is a plainer one), rows of 124 or 169 above it, then the top.
- On sand the same with 128 129 130, 136 138, 144 145 146.
- Lawn on top of a plateau begins with 2 behind the back rim; 211 and 212 finish it beside 104 and 106.

### KANTO `General`
| What | Ids |
|---|---|
| Lawn | a carpet of 2x2, 8 9 / 16 17, repeated in pieces that need not line up with each other, with a 1 dropped in here and there (about 1 tile in 11) |
| Tall grass | 13 |
| Blobs with real inner corners (top left, top right, bottom left, bottom right) | yellow path 211: 258 259 260 261. Brown dirt 208: 254 255 262 263. Pale grass 189: 195 196 203 204 |
| Blobs, inner corners not found | gravel 357; planks 354; flagstones 448; beach 268; green-rimmed sand 469 |
| Sea | blob 464, but its middle and the open water are 299; inner 530 538. Beach to sea 272 273 280 281 291-293 300 301 459 460 |
| Pond | top 421 422 423; sides 429 431; middle 430; under it most often 307, the top of a drop (others **unsure**) |
| Trees | crown 14 15; over tall grass 12 (left) 11 (right); over a path's rim 214 215; under a cliff 180 181. Body rows alternate: 30 at the left end, 29 28 inside, 31 at the right; then 22, 21 20, 23. Feet 38, 36 37, 39 |
| Bush | 5 (1x1, solid) |
| Rock | the same numbers as Hoenn: 104-106 112-114 120-122, steps 107-109 115 117 123-125; joints 178 179 186 187 306-308 519 |
| Ledges | down on lawn 135, ends 176 177; on dirt 143, ends 184 185; on yellow path 151, ends 192 193; left 133, right 134; tops 131 132; corners 141 142 |
| Stairs | 145 (left), 137 (right) |
| Fences | wood 222 230 232-235 240-243 248 249; rail 231 with ends 236 and 237; low wall 438 437 439 |
| Hedges | 317-343, round the `ViridianCity` set's 640-684 |

### Towns' and lands' own sets
| Set | What is in it |
|---|---|
| HOENN `Petalburg` | round bush 514; spiky tree 515-517; hedges 575 580-582 588 596 612-615; more pale-grass edges 518 519 572-574 624-626 632-634 |
| `Rustboro` | paving 699; the lighter street 700 701 707-709; its edge to lawn 736-738 744 751-754; lamp tops 530 531, feet 538 539; plank bridge 621-623, 814 822 838-849 |
| `Mauville` | flower beds 518 520-535; desert sand blob 584; desert ledges 589-591 595-598 603-606; mossy ground 516 517; Cycling Road 704-843 |
| `Fallarbor` | ash 513-517, ash grass 522, ash trees 524-527 532 533 556; crops 616-634; brown dirt 648-666; grey ground on lawn 720-741 |
| `Fortree` | long-grass edges 548-550 592-594, feet 520 641-643; rock 2x2 560 562 / 576 578; platforms 555-583; rope bridges 528-543 590-607 645-671; moss 600-618 |
| `Lilycove` | plank path 554-572; green fence 592-594; berry soil 627-629; fences 840-862 |
| `Lavaridge` | red mountain 525 532 616-634; hot spring 666-700; wooden steps 534 535; sand on lawn 640-658; ash trees 704-719; muddy and bumpy slopes 766-771 |
| KANTO `ViridianCity` | hedges and roof fences 640-684; tree over other ground 696-700 |
| `CeruleanCity` | fences 683-685 699; planks 710 726 741 742; blue houses 672-708; sand for `Route25` 669-692 |
| `ViridianForest` | trees 648-650 656-658 664-666 672-674, shadowed feet 675-677, exits 661 668 680-682, bush 644 |
| `SeviiIslands123` | grey rock 820-823 828-831 840-866; rock ledges 867-874; sand floor 892-924 |
| SINNOH `Valor` | flagstone path blob 525, inner corners 549 550 557 558; bollards 574 575 598 599; tree over other ground 594-733 |
| `Snowpoint` | snow 513; snowy grass 516 517; snowy trees 526-537 600-603 662-679; snowy cliffs 518 519 530-548; ice wall 552-558 616-620; cabins 624-628 |

`Mossdeep`, `Slateport`, `CeladonCity`, `VermilionCity`, `FuchsiaCity`, `LavenderTown`, `Jubilife`, `Celestic` and Sinnoh's `Cave` were
drawn as contact sheets but not gone through by eye; the other sets were not drawn. `show tiles` draws any of them.

### Caves (`Cave`, HOENN; SINNOH's has the same frame of rock)
- Floor 513, elevation 3. Rock mass: 520 521 522 / 528 529 530 / 536 537 538, where 521 is the back rim, 529 the filling and 537
  the face; repeat 537 for a taller one. Inner feet 539 (south-east) and 540 (south-west). A second step on top uses 547 as
  its back row, with 544 and 546 at its ends (**unsure**).
- A top you can walk on is 529 or 521 with elevation 3 or 4 and a way up.
- Ledges down 588-591 594; sideways 568 569; corners 576-579. Ladders 517 526 527 534 535 573-575. Rocks 514 515 543 592 610.
  Sand floor blob 664. Water 640-660.
- The same block again in other colours, for a new region's caves: orange 720-743, dark grey 744-762, pink 791-820, dark red
  863-882, ice 888-911.
- KANTO `Cave`: floor 641 (642 643 with pebbles), rock 648-650 656-658 664-666, taller walls 708 718 739-741, raised sand
  719-722 728-730 736-738, ledges 680 681 700-706 744 745, sand 755-774, craters 725 726, black 640 754.

### Buildings
229 were read out of real maps with their door; `stamps` lists and draws them. Usual sizes: house 4x3 or 4x4 (door in
the second column), 5x3 or 5x4 (door in the middle), CENTER 4x4 (5x5 in KANTO), MART 4x3 or 4x4, gym 6x4 to 7x5, flats 5x6 and
up. Outdoor doors are animated tiles (behaviour 69 hex) and need their warp on the same tile.

Rooms stand on the first set `Building` and one indoor set (`tools/mapkit/sheets/rooms.json`; the README has the table). Usual sizes: house 11x9,
center 14x9, mart 12x8, gate house 11x9 and a black row, gym 13x20, castle hall 19x17. The mat is 2 tiles wide (3 in a hall), in the last row, and is left
by walking down; stairs and doorways in the back wall are walked into upwards.

## 6. What others have written
In our words. They agree with the numbers unless said.
- **Empty, oversized maps are the usual beginner's fault**, and the cure is to shrink the map, not to fill it. Two points of
  interest should be in view at once, and reaching one should show the next. Services go near the entrance. Work from the
  middle out, avoid square maps and symmetry, keep the ground clear of the map's rim, lay out with 5 or 6 tiles and dress last.
  (Compact mapping guide)
- An early route: about 40x40, ragged trees, bare earth to lead the eye, little grass. (Starter-route guide) Another, 38x22:
  two patches you cross and one you may skip, a pond to split it, ledges for the way back, one kind of tree, no loose gaps.
  (Route tutorial) *Our count: at least half of the real routes have a way round every patch.*
- The road marks the main way only; every route has one thing of its own; rewards are seen from the way; one or two trainers
  cannot be avoided; caves have small frequent puzzles, not one big one. (Forum advice)
- Sixteen towns measured by someone else: buildings cover 5-22% (about 13%), streets are 3 to 7 wide, most can be walked over
  45-63%, the first door is 12 cells in, 2 to 4 exits. (Blog) *Ours: width 3 to 8, first door 10.*
- About 7 tiles are wanted between a town's and a route's busy parts, because people are dropped 1 or 2 tiles off the screen
  and would be seen to appear. (pokeemerald wiki)
- Small dense places where every picture has a use feel richer than big ones, and the frame matters as much as the map.
  (Newsletter)
- In the older top-down adventures nearly every cell is used, and a gate opens a short cut as often as a new land.
  (A Link to the Past analysis)
- Hoenn is Kyushu turned a quarter round, designed on nature and weather, which is why neighbours differ in ground and sky.
  (Essay on Ruby and Sapphire)

Pages: [compact mapping](https://eeveeexpo.com/resources/372/), [starter route](https://eeveeexpo.com/resources/836/),
[route tutorial](https://eeveeexpo.com/resources/1050/), [mapping advice](https://eeveeexpo.com/goto/post?id=3788),
[sixteen towns measured](https://blakecrosley.com/blog/pixel-art-towns-on-iphone),
[pokeemerald wiki](https://github.com/pret/pokeemerald/wiki/Random-Info,-Tips,-and-Tricks),
[why older games felt fuller](https://buttondown.com/melodicambient/archive/why-were-older-pokemon-games-more/).

## 7. Percentiles, all three regions together (10th/25th/50th/75th/90th)
|  | town | city | route | wild place | sea route | cave |
| --- | --- | --- | --- | --- | --- | --- |
| maps | 25 | 25 | 72 | 72 | 22 | 169 |
| width (tiles) | 20/20/24/34/48 | 39/40/48/66/70 | 24/34/48/74/100 | 24/29/40/54/66 | 25/45/80/80/80 | 17/20/25/38/48 |
| height (tiles) | 20/20/20/35/40 | 34/40/55/60/66 | 20/20/39/80/100 | 20/32/40/54/80 | 20/40/40/62/80 | 16/19/24/33/45 |
| area in screens of 150 | 3/3/5/7/11 | 9/13/16/24/29 | 7/10/14/22/28 | 4/7/12/17/25 | 8/11/21/21/42 | 2/3/4/8/14 |
| ground you can stand on, share of map | .21/.25/.42/.53/.60 | .25/.31/.37/.46/.47 | .20/.28/.37/.43/.55 | .12/.17/.26/.41/.52 | .59/.62/.71/.74/.77 | .11/.20/.28/.39/.53 |
| trees, share | .03/.06/.20/.30/.40 | .04/.07/.30/.35/.45 | .02/.10/.26/.37/.47 | .00/.01/.22/.44/.54 | .00/.00/.00/.00/.00 | .00/.00/.00/.00/.03 |
| cliff, share | .00/.00/.12/.34/.43 | .00/.01/.05/.15/.54 | .00/.01/.14/.38/.47 | .00/.01/.08/.30/.60 | .06/.08/.12/.17/.22 | .00/.00/.00/.00/.01 |
| water, share | .00/.00/.03/.23/.36 | .00/.01/.08/.16/.27 | .00/.00/.07/.16/.36 | .00/.00/.04/.42/.63 | .65/.68/.72/.77/.83 | .00/.00/.00/.00/.14 |
| drawn path (not lawn), share of ground | .04/.12/.26/.54/.75 | .11/.30/.48/.84/.96 | .10/.14/.28/.46/.58 | .00/.03/.10/.44/.84 | .01/.02/.05/.08/.10 | .93/.98/.99/1.01/1.19 |
| width at a tile: median of map | 3.0/3.0/5.0/7.0/8.0 | 4.0/5.0/6.0/6.0/7.6 | 4.0/5.0/6.0/7.0/9.0 | 3/4/6/8/11 | 8/10/12/15/17 | 2.0/3.0/3.0/5.0/8.2 |
| share of ground 1-2 wide | .07/.10/.15/.19/.27 | .07/.09/.12/.18/.28 | .03/.07/.13/.18/.28 | .02/.08/.15/.24/.35 | .04/.05/.06/.09/.11 | .01/.08/.21/.42/.63 |
| share of ground 8+ wide | .12/.17/.28/.43/.53 | .19/.27/.35/.42/.51 | .10/.23/.34/.47/.57 | .05/.13/.33/.54/.77 | .56/.62/.73/.79/.83 | .00/.03/.08/.23/.57 |
| biggest rectangle with nothing in it, tiles | 24/36/48/60/142 | 54/78/92/120/164 | 36/49/69/88/135 | 24/36/57/80/110 | 153/183/277/470/664 | 14/24/42/64/101 |
| biggest rectangle of ONE ground tile | 7/12/22/36/44 | 17/24/32/49/68 | 22/34/52/81/96 | 15/25/34/76/90 | 92/122/171/262/523 | 9/16/28/54/82 |
| different tiles on a screen: median | 29/35/48/58/67 | 31/34/41/46/49 | 17/20/24/28/32 | 9/16/22/29/33 | 13/15/17/21/24 | 10/13/18/26/32 |
| commonest tile, share of a screen: median | .09/.14/.25/.32/.40 | .13/.20/.25/.29/.33 | .15/.22/.31/.33/.40 | .20/.25/.33/.46/.53 | .45/.61/.68/.75/.80 | .23/.29/.37/.47/.55 |
| kinds of thing: median | 4.0/5.0/5.0/6.0/6.0 | 4.0/4.0/5.0/5.0/6.0 | 3.0/3.0/4.0/4.0/5.0 | 2.0/3.0/3.0/4.0/4.0 | 2.0/2.0/3.0/3.0/3.0 | 2.0/2.0/3.0/3.0/4.0 |
| longest straight edge of ground | 7/10/14/20/23 | 13/16/18/25/35 | 13/16/22/30/37 | 6/11/15/21/34 | 7/8/10/14/16 | 7/9/13/19/25 |
| straight edges: 90th of map | 3.1/4.0/5.4/6.0/6.9 | 4.0/5.0/6.0/8.6/9.6 | 4/6/7/8/10 | 4/4/6/8/12 | 3.0/3.0/3.0/4.0/4.0 | 4/5/6/8/12 |
| longest straight tree edge | 2/3/8/14/23 | 5/9/12/18/32 | 6/8/12/18/24 | 1/4/10/16/18 | - | 1/1/2/3/10 |
| longest straight cliff edge | 1/3/6/10/14 | 2/2/8/17/22 | 1/6/12/19/26 | 2/5/10/15/21 | 5/6/9/10/11 | 1/1/9/12/16 |
| longest straight water edge | 3/5/6/9/14 | 4/6/6/9/13 | 4/5/7/13/17 | 4/7/11/15/35 | 43/47/60/78/80 | 3/5/7/9/15 |
| longest straight edge of a drawn path | 3/5/8/13/20 | 3/6/11/16/24 | 3/4/9/15/25 | 2/2/3/5/10 | 1.4/2.0/3.0/6.0/8.4 | 1/4/8/8/14 |
| doors | 4.0/4.0/5.0/6.0/7.0 | 6/9/10/13/14 | .0/1.0/2.0/3.0/5.0 | .0/1.0/1.0/2.0/4.0 | .00/.00/.00/1.00/1.00 | 1.0/1.0/2.0/4.0/6.0 |
| door to nearest door, steps | 7/9/10/13/20 | 6/8/13/17/24 | 9/16/30/58/93 | 1/1/19/38/61 | - | 5/13/19/32/59 |
| map exit to first door, steps | 3/6/10/13/17 | 8/14/17/21/30 | 11/22/40/60/88 | 10/17/33/58/78 | 14/23/32/66/84 | - |
| people | 2.0/3.0/3.0/4.0/7.6 | 3/6/7/11/15 | .0/.0/1.0/2.0/3.9 | .00/.00/.00/1.00/2.00 | .00/.00/.00/.00/.00 | .00/.00/.00/.00/1.00 |
| trainers | .00/.00/.00/.00/.00 | .00/.00/.00/.00/.00 | 0/4/8/10/12 | .0/.0/.0/3.0/6.9 | 5/6/8/9/12 | .0/.0/.0/.0/4.0 |
| item balls | .00/.00/.00/1.00/1.60 | .00/.00/1.00/1.00/2.00 | .0/1.0/3.0/5.0/7.0 | .0/.0/.5/2.0/4.0 | .0/.0/1.0/2.0/3.0 | .0/.0/.0/2.0/4.0 |
| hidden items | .00/.00/.00/1.00/1.00 | .00/.00/1.00/1.00/2.00 | .0/1.0/2.0/4.0/5.0 | .0/.0/.0/2.0/4.0 | .00/.00/.00/1.00/2.90 | .00/.00/.00/.00/2.00 |
| signs | 1.0/1.0/3.0/5.0/6.6 | 4/5/7/9/10 | 1.0/1.0/2.0/3.0/4.0 | .00/.00/.00/1.00/2.00 | .00/.00/.00/.00/1.00 | .0/.0/.0/.0/3.0 |
| water body size | 11/12/47/128/256 | 3/9/46/167/343 | 4/21/47/115/239 | 4/30/91/455/1096 | 2/4/19/180/1188 | 15/28/75/131/235 |
| ledges (maps that have any) | - | 1.6/3.0/4.0/5.0/7.4 | 1/2/4/10/16 | 1.0/2.0/4.0/4.0/5.0 | - | 1.0/1.2/2.0/4.0/5.0 |
| ledge length | 2.0/2.0/2.0/3.0/4.0 | 2.0/3.0/4.0/6.0/8.0 | 2.0/3.0/4.0/6.0/9.0 | 1.0/2.0/3.0/5.0/6.1 | - | 2.0/2.0/3.0/5.0/6.0 |
| ground levels | 1.00/1.00/1.00/1.00/1.00 | 1.00/1.00/1.00/1.00/2.60 | 1.0/1.0/1.0/2.0/3.0 | 1.00/1.00/1.00/1.00/2.00 | .10/1.00/1.00/1.00/1.00 | 1.00/1.00/1.00/1.00/2.00 |
| main way, steps | 20/20/32/43/51 | 42/44/62/76/90 | 36/46/74/119/159 | 42/60/80/112/132 | - | 21/28/43/69/92 |
| main way/straight distance | 1.02/1.03/1.05/1.06/1.28 | 1.01/1.02/1.02/1.18/1.54 | 1.02/1.03/1.18/1.35/1.68 | 1.01/1.05/1.39/1.73/2.22 | - | 1.0/1.1/1.4/2.2/3.3 |
| longest straight on the main way | 10/19/20/28/39 | 17/22/26/37/46 | 14/21/27/38/53 | 14/17/21/39/50 | - | 9/11/14/19/26 |
| turns per 20 steps | .0/.0/.5/1.2/3.1 | .16/.50/1.09/1.38/1.69 | .53/1.01/1.52/2.17/2.62 | .8/1.5/1.8/2.7/3.4 | - | 1.0/1.6/2.2/3.1/4.2 |
| longest walk with nothing new in view | 6/8/11/14/18 | 11/12/14/18/20 | 12/15/20/26/35 | 16/19/34/45/77 | - | 9/13/18/24/34 |
