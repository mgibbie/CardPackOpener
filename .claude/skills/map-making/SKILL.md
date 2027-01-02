---
name: map-making
description: Use when MAKING or MENDING an overworld map — a town, city, route, wood, mountain, harbour or cave for a new region, a house, gym or castle hall, a room of a dungeon, a whole region whose maps must join, or a map converted from another source (Fire Ash's Kalos, Alola and Galar) that looks bare or ruled. Gives the order of work, the rules measured on 385 real maps, the kit in tools/mapkit that lays a map from letters and checks it, how to judge a map by eye, and the mistakes that were really made, with before and after.
---

# Making overworld maps

The tool is `tools/mapkit`: a map is written as letters in a **plan** (`T` a tree, `s` sand path, `C` rock), and the kit finds
the tiles, sets the buildings, counts the heights, checks the result and draws it. `tools/mapkit/README.md` explains every
key and letter. `reference.md` beside this file has the long tables. Never commit a map you have not looked at.

The standard is Hoenn, then Kanto. Our Sinnoh maps are bare; do not copy their habits.

## The order of work
1. **Size and sides, in numbers.** Add up every width along each side until it comes to the map's size. A *screen* is 15 x 10
   tiles; think in screens.
2. **One memorable thing** for the map, with its size in tiles and its inside (a lake with an island, not "a lake").
3. **Exits**, at the neighbours' offsets. Then the **way** between them as a line with bends. Then **rooms** along it, one to
   every 1 or 2 screens, each with a thing of its own.
4. **Walls** between the rooms: trees, rock, water. Everything that is not the way is filled.
5. `python -B tools/mapkit letters emerald Rustboro` and `stamps emerald Rustboro`: what this sheet really has.
   `WHICH_SHEET.md` says which sheet suits what.
6. **Lay it without decoration**, at once. The fails are nearly always "one tile wide" or "cannot be reached". A bare map breaks many
   style lines and is "sent back" even with 0 fails; that is expected here, the lines are for step 9.
7. **Look**, in windows, beside a real map (below). Mend the shape. Two more rounds.
8. **Then** grass, road at bends and doors, people, signs with their `board`, items in pocket ends. Close every side lane on
   paper: walk its edge with a finger.
9. **Last the style lines.** Mend them if the place allows it. If not, write the reason. Never make a quiet place busy for a number.

Three rounds is about right for a small map. A mountain or a harbour takes six or more.

## Running the kit

    python -B tools/mapkit lay plan.json out --windows     the map, the report, a picture beside a real map, and the player's view along the way
    python -B tools/mapkit show map Route114 --out p.png   a real map to look at (with --box, every tile's number)
    python -B tools/mapkit check Route114                  the same checks on a map that exists
    python -B tools/mapkit windows Route114 --out p.png    the player's view along its way
    python -B tools/mapkit examples                        lays tools/mapkit/examples again, after a table changes
    python -B tools/mapkit region KALOS --out out --so-far  all plans of a region: joins, borders, doors, one picture of the whole
    python -B -m tools.mapkit.moving KALOS --data <tilesets> --out <folder> --look <pics>   what moves in the region's own tilesets, made and checked

Tilesets that are not in `overworld/data` yet: add `--overlay <their folder>` to any of these.

Start from the example that is nearest, and look at its picture beside it:

| example | what it shows |
| --- | --- |
| `KalosGeosenge` | a small town with a landmark, on a mossy lawn |
| `KalosSantaluneForest` | a wood: slid rows of trees, halls and thick walls |
| `HisuiDeertrackHeights` | a mountain from `shelves`, with stairs and a pond |
| `KalosCoumarineCoast` | a harbour city: quay, piers, two pavings, a hill |
| `KalosGlitteringCave` | a cave of rooms in the pale rock, with crystals |
| `PracticeJungle` | thick narrow trees, long grass, a rock shelf, a hut |
| `PracticeHouse`, `PracticeCenter`, `PracticeMart` | rooms: walls `W`, rugs `r`, furniture and the `mat` as stamps |
| `PracticeGateHouse`, `PracticeGym`, `PracticeCastleHall` | a room with two ways, a maze of raised blocks, a hall with stairs and a gallery |
| `region/ground` | an atlas, a town and a road that join, two houses that share a room |

**Report**: a *fail* is wrong, a *look* may be, and 0 to 2 broken *style* lines are good, 3 need a reason, 4 are sent back.
A "good" says the rules are kept, not that the map is good.

## The rules that matter most
**Shape**
- **Everything leans on something.** 98% of Hoenn's grass patches and ponds and 95% of its ledges touch trees, rock or water.
  Nothing floats in the lawn. This rule did the most.
- **Edges are short.** A wall steps in or out every 2 to 6 tiles, never by the same amount twice running, and its two sides do
  not mirror each other.
- **Nothing empty over about 60 tiles** (10 x 6), and something new in view every 15 steps or so.
- **Nothing ends at the frame.** Water, hedges, fences and rock run off it; corners outside the way are packed solid; a drawn
  road stops several tiles short of the edge unless it goes on in the next map.
- The way is 1.0 to 1.35 times the straight line and turns once or twice in 20 steps. Its size comes from what hangs off it:
  pockets, a second way, a ledge back.

**Rock.** A mountain is 4 to 6 long lines, not a texture. They run parallel, one row high, and step diagonally. Between two lines
lies a flat 3 to 9 tiles deep, and one flat is large and empty. A deep face stands only round a cave mouth. One stair tile for
one level. Draw it with `shelves`, not with digits, and write `m` in `plan` for their tops. A few boulders go on the flats, off the way.

**Trees.** Walls are two trees deep; a wood is 35 to 40% floor. Slide a row of trees by one tile now and then (`>` in `trees`), so
they do not stand on a chessboard. In letters: move a run of `T` one tile left or right, a pair of rows at a time (a tree is 2 x 2, so a
run is an even number wide and two rows high). The row above a stand belongs to its crowns: no fence, sign or person there. A wood is
halls with something in each and thick dark between them, not a lawn with trees on it.

**Grass.** 14 to 45 tiles a patch, rows moving in or out by 1 or 2 tiles, tufts off its open side (`fray`). Half of all routes let
you walk round every patch.

**Small things.** Flowers stand singly or loose with air between, in the inner corner of something, never as filler. Boards by kind:
stone for towns, routes, shops and caves; wooden for hints; metal in Kanto's cities.

**Towns.** 4 to 7 doors, 7 to 13 steps apart, two free tiles before each. Buildings do not line up. A paved city needs a second
paving and street furniture. A quay is slabs, a street is cobbles, and a sea wall stands only where there is sea.
- **Edges**: a town closes itself with trees, water, gardens and the backs of other houses, uneven all round. A frame of trees of one
  thickness is a box.
- **Hedges** are one tile thick and at most six long; then a gap, a corner or a bush. They belong to a door or a garden, and never close
  round something nice that one would like to touch.
- **Steps** stand in a wall, a rock face or a ledge that runs on from both their ends. On open ground they are a mat.
- **Kerbs**: benches, lamps and tubs stand one tile in from the edge of the paving, or on the lawn. The street stays whole: nobody walks over
  grass from one half of it to the other. One row of lawn lies between a big building's side and a path that is not its own.
- **Roads** have an edge that steps by one tile every 2 to 4 tiles, and keep their name and width over the border.
- A gate, a stall or a table has a version for each ground (`town gate on cobbles`). The plain name brings lawn along.

**Caves.** Rooms of 5 to 8 joined by necks of 2 or 3, one thing in each. Edges that step by 2 or more; walls inside 2 thick.

**Rooms.** Two rows of wall, the mat at the bottom, furniture against the walls and one thing in the middle. Keep them small: a house is about
11 x 9. Every counter needs its person behind it. A thing stands at most three times in a room. Two families whose rooms would
look alike share one plan; a plan of its own has its own kitchen, table and wall.

**Names.** Give each door a `name`, and each place a script will speak of a `marks` or `areas` entry; scripts use the name and never the numbers.

## A region: maps that join
The atlas (`tools/regions/<REGION>/ground/atlas.json`) fixes sizes, offsets, openings and the names of doors. Plans lie beside it in `plans/`.
1. Draw the border first. Take the neighbour's last two rows (if it is drawn) and go on with them: tree on tree, rock on rock, the road in the same
   columns at the same width. Nobody may cross outside the opening.
2. Name the doors exactly as the atlas does. A room that several houses share is one plan, named after its layout.
3. If the way leaves on an upper terrace, the next map starts there: `"lowest": 5`.
4. Run `region <REGION> --only <your map> --so-far --out out` and look at `out/seams`, then at `out/region.png` whole: do lakes, woods and
   mountains go on, or does every map end in a frame?
5. Walk it: `--maps FOLDER` writes the maps with every door and join linked; serve that folder over `overworld/data` (the way
   `overworld/tests/sinnoh_maps_test.mjs` serves the game) and go in and out of each door and over each border.
6. Make it move. **A region is not finished before its water, falls, fire and lights move.** Write `tools/<region>_tiles/moving.py` (Kalos's is the
   model), run `python -B -m tools.mapkit.moving <REGION> ..` until it says "no faults", and look at every strip at 4x beside Emerald's, twice at least.
   Again after every new map: it may use the first lamp or pond of its sheet. What stays still gets a line in `STILL` with the reason. README, What moves.

## Judging by eye
Look at the picture whole for the shape, then in windows, because the whole hides dull screens. Of each window ask: **what do I
see, where do I go, what is in my way?** Then hold it beside a real map of the same kind at the same scale and name what the real
one does that yours does not. Useful questions:
- Would it still be this place if the names were gone?
- Which straight line is the longest, and why is it straight?
- What did I put there for the checker? Take it out.
- Does each wall have a reason to be where it is, or was a rectangle left over?

A person who did not build the map should judge it. Do not score your own.

## The mistakes really made
**Everything in boxes** (`examples/jungle.png`, left before, right after; the before is `tools/mapkit/examples/first/PracticeJungle.json`).
Before: grass in rectangles, flower beds in blocks of nine, the rock a ruled moat, one road from edge to edge. 4 lines broken. After:
begin with solid trees and carve the way through them, rows moving by 1 or 2; the grass lies in the way; the rock is three
long steps with its corners behind trees; a hut in a glade as the thing to find. 2 lines broken.

**A mountain made of noise** (`examples/mountain.png`, above before, below after). Before: levels changed on nearly every tile, so
every change drew an edge; .21 of the flat rock lay in runs of 4 or more, where the real map this one was described from has .66. The report called it good.
After, from `shelves`: .66. The kit now measures this (`ROCK`) and fails a noise.

**Parts of a place, but no place** (`examples/flower_road.png`). Before: a small loop round one row of trees, two thin mirrored flower beds,
soil spots in the lawn. After: the loop fills the map's height and has an inside, the beds are three rows deep and differ, the ponds run
off the edge. Give a landmark its real size: the biggest thing on its screen.

Smaller ones, all made more than once:
- **Boulders**: write `o`, and the kit takes the one for that ground. Put none in the sea's look on land.
- **A boulder in the only gap.** Two tiles wide is easily shut; the report then says "cannot be reached" about something far behind it.
- **A CUT tree and no `moves`.** The plan must say which field moves the player has.
- **Signs without a board**, and boards or fences on rows that a tree's crown covers (the report now says so).
- **Somebody in a wall.** An item in a house, a boy in the foot of a tree: the pictures do not draw people, so only the report says it.
- **Heights by hand.** Use `shelves` and put `S` where the stairs go.
- **The letter that looks like something else.** `r` in Hoenn is nearly white and looks like snow. Look at `letters .. --out` first.
- **A fence's corner against a hedge** does not join. Leave a tile of air.
- **A first plaza far too big.** 28 x 7 was empty; 12 x 6 with a stall and a lamp is a square.
- **The one thing missing, and the file saying it is there.** If the sheet cannot draw it, make another thing with what there is and say so in your
  report. `about`, `rooms` and names say only what the picture shows.
- **A `reasons` line to silence a remark.** It may name any fail, look or style line (`{"what": "empty rectangle", "why": ".."}`), and it is for a place
  that is meant so, not for one that is not finished.
- **A big room dressed at the back wall only.** The lower third needs a group of its own, a table with chairs or seats on a carpet, or the room is too big.
- **Things that begin, hang or guard nowhere.** Pipes, belts and cables end in a wall or a machine; a light lies under its window; a rope guards something.
- **A mat beside the middle of its carpet.** Way in, carpet, stairs and statues share one line; an odd carpet needs a mat of odd width.
- **Water nobody sees.** A lake behind trees or rock is lost: open a view from the road.
- **Cliffs painted as thick winding strokes.** A wall one brush wide that turns every other tile falls apart into corners. Draw a hill as a shape with
  long straight feet, stepped one tile here and there, and let the face stand on its S side.
- **Small boulders in a ruled row** along an edge. Mix large ones in, and leave the line in places.
- **A person on the one tile a later scene needs**, such as before a captain or in a neck one tile wide. Walk the map with the people as walls.
- **A plain boulder on bare rock** brings its square of lawn. Take the one `on rock`, or the letter `o`.
- **A small thing on the worn rim of sand or paving** brings a square of lawn, if its tile was never drawn over that rim. Run
  `tools/regions/<REGION>/ground/kit/feet_on.py --check`: it lists them, and its list makes the tile builder draw them (731 in Paldea).
  New tiles shift the numbers of the whole set: **lay every map of that set again**, or its doors stand on other tiles.
- **A house on a road or a plaza** brings its strip of lawn along. Give it a yard one tile wide, and sand or paving round a great building's roofs too.
  Keep the map's outermost row as it was, or the neighbour no longer matches it.
- **A border shut with large boulders.** One can walk behind the top half of a 2 x 2 boulder: only its foot is solid. Close the last gap with small ones.
- **A map drawn before its neighbour.** Its border is a guess. Once the neighbour exists, compare both sides, water and road as well as walls, and draw the older one again.
- **A waterfall whose foot stands on rock.** Its columns lead into water below, or whoever comes down it is stuck there.
- **A cave or a place in the sky with Hoenn's forest round it.** The game draws the map's `border` past its edge, and the default is trees.
  Name the letter in the plan: `"map": {"border": "C"}`. Look at every closed map from its edge, in the game.
- **A prop on the worn edge of a path, standing on a square of plain path.** The prop takes the one upper layer, so the rim is lost.
  `tools/regions/RANSEI/ground/kit/rims.py` finds these by comparing pixels; `--mend` moves small things a few tiles (never a puzzle's or a track's pieces).
  `tools/regions/RANSEI/ground/kit/yards.py` lays lawn round a house that stands over water or road. A rim tree on sand needs `stands` in its sheet.
- **Lawn against the shallow sea**, or a strip of sand one tile wide between them: both give a ruled line. Two tiles of sand everywhere.
- **Light from above over water or rock, or right beside water**, cuts a straight edge. Keep one tile of plain floor round it.
- **A person the game has no picture of.** GUITARIST, SCHOOL_KID_F, PSYCHIC_F and PARASOL_LADY exist only as SINNOH_..; an invisible person still blocks the way.
- **A pond's step under a tree.** Keep one tile of plain lawn between the corner of a pond and trees or flowers.

## Mending a map that came from somewhere else
A converted map (Fire Ash's) is usually too large, too straight and too bare. Run `check` on it, look at its windows, and mend in this order:
1. **Lean and enlarge its grass**: move patches against walls, step their rows.
2. **Step its tree walls** every 2 to 6 tiles.
3. **Make empty rooms smaller**: move the wall in. Do not fill the middle.
4. **Give each room its thing.**
5. **Only then dress it.** Kanto's lawn is the 2 x 2 carpet (letter `.` in the kanto sheet), not one tile over and over.

Keep doors, warps, exits and scripts where they are, or move their events along with them. If more than half of it would change, write a plan for the
kit instead and keep only the layout of the place: where the exits, the landmark and the doors are.

## Rules of the house
- Places may come from the newer games; their maps are not copied tile for tile. Tilesets are the ones the overworld has.
- The kit never writes into `overworld/data`. Copy a finished map over by hand; new data files need the cloud manifest
  (`node tools/cloud/fetch-owdata.mjs --write-manifest`).
- A new region's name (`Kalos`, `Hisui`) stands in `MADE` in `tools/mapkit/gamedata.py` before its maps are copied over, or the kit
  takes them for the original games' maps and learns from them.
- After changing a table: `learn`, then `examples`, then `node overworld/tests/map_kit_test.mjs`.
- A map is done when somebody has walked it in the game: doors, ledges, exits both ways, the view at the rim.
