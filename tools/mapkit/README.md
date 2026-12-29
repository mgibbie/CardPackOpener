# mapkit: overworld maps from a plan in letters

You write a map as letters: `T` a tree, `s` a sand path, `C` rock. The kit finds the tiles for them, puts the buildings in,
counts the heights, checks the result and writes the two JSON files the game loads (a layout and a map). It knows the
tilesets of Hoenn, Kanto and Sinnoh, learned from their real maps, and has room for a new region's own.

Python 3 with Pillow and numpy. Everything is run from the repository's root:

    python -B tools/mapkit lay tools/mapkit/examples/KalosGeosenge.json out

`out/` then holds `layouts/LAYOUT_KALOS_GEOSENGE.json`, `maps/KalosGeosenge_map.json`, `KalosGeosenge.png` (the map with its
problem places ringed, beside a real one) and `KalosGeosenge.txt` (the report). The kit reads `overworld/data` and never
writes there; copy a finished map over by hand. `MAPKIT_DATA` names another data folder.

How to design a map, and how to judge one, is in the skill `.claude/skills/map-making`. This file is about the tool.

## Commands

| command | what it does |
| --- | --- |
| `lay plan.json out [--beside folder..] [--rules-only] [--alone] [--windows]` | plan in; layout, map, report and picture out. `--beside` names folders with maps laid earlier, so exits are held against them; `--windows` also draws what the player sees (15 by 10 tiles) at every eighth step of the way. Ends 1 when a check fails |
| `check Route102 [--kind route] [--out p.png]` | the same checks on a map that exists |
| `letters emerald Fortree [--colour ice] [--out p.png]` | the letters a sheet has, and a patch of each drawn |
| `stamps emerald Rustboro [--out p.png]` | the buildings and things a sheet has, with their doors |
| `show map Route102 --out p.png [--box X0 Y0 X1 Y1]` | a picture of a map; with a box, a crop with every tile's number |
| `windows Route114 --out p.png [--at X,Y ..]` | what the player sees (15 by 10 tiles) at every eighth step of the way, or at the places named |
| `show tiles Mauville --game emerald --out p.png` | a tileset with its numbers (no name: General) |
| `beside emerald Cave 513` | what the real maps have on the four sides of a tile |
| `relay emerald [Route101 ..] [--rules-only] [--wrong 20]` | turns real maps into letters, lays them again, counts the tiles that come out the same |
| `learn [emerald]` | makes the files of `learned/` again |
| `examples [--out folder] [--no-pictures]` | lays every plan of `examples/` again: the small pictures and `examples/laid`, which the test reads |

The games are `emerald` (Hoenn), `firered` (Kanto) and `sinnoh`. A plan may say `hoenn` and `kanto`.

## The plan

One JSON object. `examples/` has six to start from, each with a picture: a town, a wood, a mountain, a harbour city, a cave of rooms and
a jungle. `examples/first/` keeps six earlier ones: they pass, but they are plainer, and the snowy path and the river town are only there.

| key | |
| --- | --- |
| `name`, `about` | `KalosRoute3` gives `MAP_KALOS_ROUTE3` and `LAYOUT_KALOS_ROUTE3`; `about` is for people |
| `kind` | `town`, `city`, `route`, `wild place` or `cave`: which real maps it is measured against |
| `sheet` | `["hoenn", "Rustboro"]`: the land's General set and one second set. `WHICH_SHEET.md` helps to choose |
| `colour` | a sheet's other colour, such as `ice` for Hoenn's `Cave` |
| `trees` | rows of `T` and `.` at half size: one letter is one big tree, 2 by 2 tiles. A row that starts with `>` stands one tile further right |
| `plan` | rows of letters at full size. The trees are put on top of it |
| `height` | optional rows of digits at full size, `.` where the kit should count |
| `shelves` | the easy way to a mountain: a list of outlines, each a list of corners `[x, y]`; see Heights |
| `steps` | how many rows deep a cliff without numbers is (2) |
| `walls` | rock goes on above the highest ground, as in a cave (on for caves) |
| `stamps` | `{"what": "center", "door": [6, 10], "warp": ["MAP_X", 0]}`, or `x` and `y` of its top left corner in place of `door` |
| `things` | stamps of the plan's own: `{"gate": {"ids": [[..]], "solid": [[..]]}}`, then used by name in `stamps` |
| `fray` | loosens the rims of tall grass: `true` (a fifth of the rim) or a share |
| `exits` | `{"side": "left", "from": 15, "to": 18, "map": "MAP_Y", "offset": 1}`. `offset` is the game's own. Without `map` it is an opening that leads nowhere yet |
| `warps` | `{"x": 4, "y": 5, "map": "MAP_Z", "id": 0}` where there is no stamp for it |
| `people`, `trainers` | `x`, `y`, `who` (`YOUNGSTER`), `faces` (`left`) or `moves` (`wander_around`); a trainer also `sees` (tiles) |
| `items`, `hidden` | `x`, `y`, `item` (`POTION`) |
| `signs`, `berries` | `x`, `y`; a sign's own tile is its `board`: `sign` (stone), `wooden sign`, `metal sign` (Kanto) |
| `blocks` | `x`, `y`, `what`: `cut`, `smash` or `strength` |
| `triggers` | the game's `coord_events`, as they are |
| `rooms` | `{"name": "pond corner", "box": [x0, y0, x1, y1], "thing": "a hidden item"}`: the map's places and what each is for |
| `moves` | field moves the player has here; without it nothing may need one |
| `reasons` | `{"what": "cannot be reached", "x": 4, "y": 9, "near": 2, "why": "..."}`: a failure that is on purpose becomes a remark |
| `like` | the real map to show beside it |
| `map` | anything of the map's own JSON to set: `music`, `weather`, `region_map_section`, `border` |

People, signs and items can carry their own `script` and `flag`; the kit only makes up names for them, it writes no scripts.
Wild Pokemon are not its business either.

### Letters

`letters` prints what a sheet really has. The letters mean the same everywhere:

| | | | |
| --- | --- | --- | --- |
| `.` lawn | `,` tall grass | `;` long grass | `f` flowers |
| `s` sand path | `l` pale grass | `d` brown dirt | `r` pale path |
| `b` beach | `p` pond | `u` puddle | `w` sea |
| `~` shallow sea | `C` rock | `m` rock to walk on | `S` stairs |
| `v` `<` `>` ledges | `n` narrow tree | `T` big tree | `#` paving |
| `=` fence | `h` hedge or flower boxes | `o` single rock | `B` bridge |

Some second sets have more: `g` snow (Snowpoint), `q` dark water (caves), `x` and `%` another paving, `t` undergrowth
without wild Pokemon (Fortree). A few letters mean something else there: in Slateport `#` is round cobbles, `%` slabs and `q` a low white wall; in
Rustboro `=` is an iron railing. The cave in its other colours (`colour`): `orange`, `grey`, `pale`, `ice`.
When a second set takes a letter that General has too, General's own stays to be had under a digit:
`s`=1 `l`=2 `d`=3 `r`=4 `#`=5 `=`=6 `h`=7 `C`=8 `.`=9 `o`=0.

Neither Hoenn's nor Sinnoh's General has paving or a bridge; they come from second sets. A bridge is often a stamp.

### Heights

One line of numbers serves ground and rock. Low ground is 0, the lowest row of a cliff is 1, the row above it 2, and the
ground on top of a cliff two rows deep is 2. A tile of rock gets an edge on every side where the neighbour's number is
smaller. Mostly the kit can count it: write a digit or two on the ground that is high, and `S` where the stairs go. Give the
rock its own numbers when a cliff should have an odd number of steps or a bump. In the layout the lowest ground gets
elevation 3 and every level above it two more; stairs 0, water 1, a bridge 15.

**`shelves` is the better way for a mountain.** Each outline is one level higher than what it lies on, and its rim becomes the
rock's face, its bottom row the wall one sees from the south. So a mountain of five levels is five outlines, one inside the other:

    "shelves": [[[8, 0], [8, 3], [6, 4], [6, 12], [13, 12], ..], [[12, 0], [12, 4], [14, 5], ..]]

Corners are tiles and belong to the shelf. An outline makes only the face: the top is drawn with the letters that `plan` has there, so write `m`
(rock) inside it, or the plateau is lawn and the report has no `ROCK` number. Step the corners diagonally, keep 3 to 9 tiles between two outlines and let them run off the map's edge. Put `S`, two
wide, into a face looking south for the stairs, one row for one level. `HisuiDeertrackHeights` is made this way.

### What goes well and what does not

- Keep a row of lawn between trees and a road: treetops stand over the tile behind them, and the sheets have few tops on sand.
  The same goes for long grass (only Fortree has its foot, and crowns in long grass are drawn as on lawn).
- Leave a tile between a fence's corner and a hedge or a tree: nothing joins them. Two tiles wide is the least for a passage, and one
  boulder shuts it.
- An edge in rock that steps by a single row leaves a stub; step by two or more.
- A beach is at least three rows deep. A paving, a pond or a path one tile wide has no tiles; the report says so.
- A town's own buildings (`Rustboro center 4x4`) stand on its own paving, General's `center` on lawn.
- `o` in Hoenn's General stands in shallow sea (`~`), in a cave on the floor.
- A cave's way out to the south is the stamp `way out`; `cave mouth` is a hole in a wall to the north.
- A sheet's table may lack corners that no real map shows. Look at `letters .. --out` first.

## The checks

**Fail**: the map is wrong. A place that cannot be reached, a pocket one cannot leave, an exit that is shut or does not meet
the next map, a person or an item in a wall, a
level that changes with no stairs, half a tree, a letter without a tile, too many neighbours that no real map
has (15% of all, 35% in towns and cities whose buildings are their own, 1% within one block of the same letter).

A mountain that is a texture fails too: `ROCK` in the report is the share of plain rock top that lies in runs of 4 tiles or more. Real mountains have
.45 to .9; under .45 is a look, under .23 a fail.

**Look**: maybe wrong, ringed yellow (failures red). Neighbours no real map has, grass or a pond that leans on nothing, a
ledge with free ends, a road straight for more than 15 tiles, a trainer who looks at a wall, a sign without its board, a room without its
thing, a flower beside nothing, flowers packed 3 by 3, buildings of one width in a row, a treetop with no picture for what is behind it, a wood
that is too open or too shut. When something cannot be reached and a CUT tree or a boulder is in the way, the report says so: name the move in
`moves`.

**The picture's marks**: a ring in red is a fail, in yellow a look. Dots: a person yellow, a trainer red, an item magenta, a berry cyan, a story
thing orange. Squares: `C` a CUT tree, `R` a rock to smash, `B` a boulder. Items and people are not drawn otherwise.

**Style**: 22 numbers of `style.py` (how open a screen is, the biggest empty rectangle, how many kinds of thing, how often
the way turns ..) against the lines where nine in ten real maps of Hoenn and Kanto of that kind lie inside. Two lines broken
is good, three needs a reason, four or more is sent back.

The odd-neighbour check knows shapes, not taste, and it is not always right: a pair of tiles that fits may never have been
needed. Look at the picture, that is what it is for. A long list of "no real map has A above B" mostly means one thing: a road, water, grass or a
house set right against trees or a wall. Leave a row of lawn, or see with `beside` what the real maps have there.

What the checks get wrong on real maps: a map in two halves that join through another one (Route 104, Route 2) fails as "cannot be
reached"; use `reasons`. Open snow breaks many style lines, since none of the maps they were measured on has any.

## The files

| | |
| --- | --- |
| `gamedata.py` | reads maps, layouts and tilesets; draws them |
| `sheets.py`, `sheets/*.json` | which tiles a letter is drawn with |
| `lay.py` | letters to tiles, by the rules of the table |
| `heights.py` | counts the levels; reads them back from a real map |
| `learn.py`, `learned/<game>.json.gz` | what the real maps do that the rules do not say; which tiles stand side by side |
| `stamps.py`, `learned/stamps.json` | buildings read out of the real maps round their doors: tiles, what blocks, elevations, door |
| `plan.py` | reads a plan, builds and writes the two JSON files |
| `ground.py` | a finished map as kinds of ground, and where one can walk |
| `checks.py`, `style.py`, `learned/style.json` | the checks |
| `relay.py` | the exam on real maps |
| `picture.py` | rings, dots, legends |
| `tables.py`, `sheets/secondary_*.json`, `WHICH_SHEET.md` | the second sets' tables, the tool that makes and checks them, and what each is good for |

`examples/laid` holds what the kit made of the examples; `overworld/tests/map_kit_test.mjs` checks it in node, where there is no Python, with
the pairs and the `alike` list (tiles with the very same picture) of `learned/`. The kit learns from every map in `overworld/data` whose name does
not begin with a word of `MADE` in `gamedata.py`: a new region's first word goes in there before its maps are copied over. After a change to the kit or to a table run `examples`, look at the
pictures, and then the test.

`learned/` is made by `python -B tools/mapkit learn` (about three minutes, needs the whole of `overworld/data`). Run it after a
change to a table of a game that has real maps. The same data gives the same bytes. To *use* the kit only the tilesets of the
sheet are needed, and the real map that is shown beside it.

How a tile is chosen: the letter's rule first; then the learned neighbours ("this tile, with these beside it, is that one",
only what two real maps or more agree on); then a tile that still has neighbours no real map has tries the others of its
letter. `--rules-only` leaves the last two out.

## A sheet's table

    {"set": "gTileset_Cave", "game": "emerald", "border": [[529, 529], [529, 529]], "walls": true,
     "letters": {"s": {"name": "cave sand", "blob": [664, 665, 666, 672, 673, 674, 680, 681, 682], "joins": "C"}},
     "things": {"ladder down": {"ids": [[517]], "solid": [[0]], "warp": [0, 0]}},
     "colours": {"ice": {"C": "I", ".": {"fill": [901]}}}, "same": [[514, 515]], "notes": "..."}

A file holds one table or a list; a table may name several games. Files called `secondary_*` are read first, the others have
the last word on a letter. Each letter has one of these:

- `fill`: `[tiles]`, one everywhere (several take turns). `below`: another tile under some letters.
- `carpet`: rows of a pattern that lies over the whole map (Kanto's lawn is 2 by 2); `loose`: tiles dropped in here and there.
- `blob`: nine tiles, top, middle and bottom row. With `inner` (`tl` is the tile whose top left corner shows the other
  ground), `thin` (`h`, `v`: first, middle, last of a run one wide; `one`), `joins` (letters it runs into without an edge).
- `rock`: `flat`, and nines for `outer` (over ground) and `inner` (over lower rock), `joint` corners, `against` (other nines
  beside some letters), `tall` (a face more than one row deep).
- `pair`: stairs, left and right (and a middle). `ledge`: `down`, `left` or `right` with `fill`, `ends`, `over`, `corners`
  and `holds` (what it may end at). `mask`: fences by which of N E S W go on; two tiles in a list are a post on the left or
  on the right, and the fence's next bend says which.
- `trees`: `body` (upper and lower half), `foot`, `crown` for each letter behind it (`shore`: lawn right under a bank), `foot_end`, `body_end`, `shift`.
  `narrow`: the same, one tile wide.

And for any letter: `solid`, `level` (a fixed elevation), `against` (edges beside some letters), `coast` (water that carries
the shore's edge), `also` (rarer tiles that mean the same letter), `like` (another letter's rule), `more` (add to General's rule
and not take its place). `same` lists tiles that differ only in look. `colours` give letters another letter's rule, or numbers
of their own; a neighbour seen in the plain colour counts as seen in the others.

### A new region's own tileset

1. The tileset's files go where the others are (`overworld/data/tilesets`), with a prefix of their own.
2. In `gamedata.py` add the game to `PREFIX`, `PRIMARY_TILES`, `PRIMARY_PALETTES` and `REGION`.
3. Write `sheets/<name>.json` with `"set": "gTileset_General"`, and one for each second set. `show tiles` gives the numbers;
   `letters .. --out` shows whether they are right.
4. There are no real maps to learn from, so the neighbours are not checked and the report says so. Its buildings go into the
   table under `things`, with `door`. When a few good maps of it exist in the data, `learn` takes them like any others.

## How good it is

`relay` turns real maps into letters and lays them again, each map without its own word in what was learned. These are the
shares of tiles that come out exactly the same. "Heights read" takes the rock's numbers from the map's own edges, which
gives the kit some of the answer: it measures the tables. "Heights counted" gives it only the ground's levels, as a plan does.

| maps | rules, heights read | with what was learned | rules, heights counted | with what was learned |
| --- | --- | --- | --- | --- |
| Hoenn, the 12 the tables were tuned on | 92.7 | 94.3 | 90.0 | 91.8 |
| Hoenn, 8 hard ones | 86.1 | 87.7 | 77.6 | 79.8 |
| Hoenn, 43 caves | 82.6 | 86.9 | 65.0 | 68.4 |
| Kanto, 27 outdoors | 87.3 | 91.8 | 84.5 | 89.6 |
| Kanto, 7 caves | 88.6 | 90.8 | 84.6 | 87.3 |
| Sinnoh, 22 outdoors | 90.6 | 91.9 | 82.9 | 84.5 |
| Sinnoh, 12 caves | 94.4 | 94.1 | 77.5 | 79.9 |

By kind, with what was learned, on the 12 and the 8 Hoenn maps (heights read): lawn 97 and 98, tall grass 99 and 100, big trees 95
and 98, narrow trees 98 and 97, sand path 95 and 72, pond 96 and 91, sea 88 and 91, beach 92 and 86, ledges down 99 and 100, rock
89 and 75. Rock with heights counted: 60 and 46; before the kit knew heights it was 51 and 43.

A tile that is not the same is not always wrong: real maps vary a tile by hand, and rock can be stepped in more than one
right way. Rock with counted heights is the kit's weakest part by this measure, though it looks right.

Known mistakes: decorations on rock (bumps, moss) are not put in; rocks of 2 by 2 in the sea read as cliff; rows of trees that
shift by half a tree; Kanto's rail ends; the water and sand of a cave keep their brown edges in the other colours, and Hoenn has a single ice cave to
learn from, so look at ice twice; Snowpoint has
snowy trees only. About one harvested building in twenty-five carries a bit of what stood beside it (`stamps .. --out` shows it).
