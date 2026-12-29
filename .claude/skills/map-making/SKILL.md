---
name: map-making
description: Use when MAKING or MENDING an overworld map — a town, city, route, wood, mountain, harbour or cave for a new region, a room of a dungeon, or a map converted from another source (Fire Ash's Kalos, Alola and Galar) that looks bare or ruled. Gives the order of work, the rules measured on 385 real maps, the kit in tools/mapkit that lays a map from letters and checks it, how to judge a map by eye, and the mistakes that were really made, with before and after.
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

Start from the example that is nearest, and look at its picture beside it:

| example | what it shows |
| --- | --- |
| `KalosGeosenge` | a small town with a landmark, on a mossy lawn |
| `KalosSantaluneForest` | a wood: slid rows of trees, halls and thick walls |
| `HisuiDeertrackHeights` | a mountain from `shelves`, with stairs and a pond |
| `KalosCoumarineCoast` | a harbour city: quay, piers, two pavings, a hill |
| `KalosGlitteringCave` | a cave of rooms in the pale rock, with crystals |
| `PracticeJungle` | thick narrow trees, long grass, a rock shelf, a hut |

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
they do not stand on a chessboard. The row above a stand belongs to its crowns: no fence, sign or person there.

**Grass.** 14 to 45 tiles a patch, rows moving in or out by 1 or 2 tiles, tufts off its open side (`fray`). Half of all routes let
you walk round every patch.

**Small things.** Flowers stand singly or loose with air between, in the inner corner of something, never as filler. Boards by kind:
stone for towns, routes, shops and caves; wooden for hints; metal in Kanto's cities.

**Towns.** 4 to 7 doors, 7 to 13 steps apart, two free tiles before each. Buildings do not line up. A paved city needs a second
paving and street furniture. A quay is slabs, a street is cobbles, and a sea wall stands only where there is sea.

**Caves.** Rooms of 5 to 8 joined by necks of 2 or 3, one thing in each. Edges that step by 2 or more; walls inside 2 thick.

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
- **A boulder in the only gap.** Two tiles wide is easily shut; the report then says "cannot be reached" about something far behind it.
- **A CUT tree and no `moves`.** The plan must say which field moves the player has.
- **Signs without a board**, and boards on rows that a tree's crown covers.
- **Somebody in a wall.** An item in a house, a boy in the foot of a tree: the pictures do not draw people, so only the report says it.
- **Heights by hand.** Use `shelves` and put `S` where the stairs go.
- **The letter that looks like something else.** `r` in Hoenn is nearly white and looks like snow. Look at `letters .. --out` first.
- **A fence's corner against a hedge** does not join. Leave a tile of air.
- **A first plaza far too big.** 28 x 7 was empty; 12 x 6 with a stall and a lamp is a square.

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
