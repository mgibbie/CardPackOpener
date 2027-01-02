# The castles' battlefields: how they play, and what the story has to do

The rules are in `overworld/castle_puzzles.js`, one block to a castle with its places written out; `castle_field.js` carries them out and
`ow_castles.js` ties them to the game. The pieces are cut from the castles' tiles by `tools/ransei_tiles/pieces.py` (run it again when a
castle's tiles change). Aurora's hay field has no puzzle.

## For the story
- A field is a puzzle from the moment its map (`Ransei<Kingdom>Castle_Field`) is entered. Nothing has to be started.
- **When the lord has lost, set `FLAG_RANSEI_<KINGDOM>_FIELD_WON`** (`FLAG_RANSEI_IGNIS_FIELD_WON`): the field is then as its map draws it, with
  nothing in the way. Without it the puzzle starts over each time the map is entered.
- Losing, leaving or flying out starts a field over. A saved game goes on where it was (`castle` in the saved place).
- No SURF on a field. There is no other limit: a field move, a wild POKéMON or a trainer works as on any map.
- People are in the way of balls, statues and wrestlers, and nobody may stand where a player is set down. Keep free: the squares in the
  table, every door's square and the squares a piece moves over. People at the walls are safe.

| Castle | How it is won | Least keys | Set down at |
|---|---|---|---|
| Ignis | four jars of water put out and call up rows of lava; the two arms change places when you come back over the middle | 82 | |
| Greenleaf | raise your flag on three posts; two stand behind hedges, with a tunnel of grass to each; the bridge folds at every step on a plate | 52 | the squares beside the heaps |
| Fontaine | two wheels: the river is high, low or gone. Wade it low, far enough up the stream to come out at the one gap in the stakes | 31 | 26,16 |
| Violight | four buttons put rings of current on and off; all four must be off | 81 | 14,26 |
| Chrysalia | roll the west ball through three paper screens, and keep off the cage plates | 41 | 12,27 |
| Pugilis | five wrestlers walk their lines; ring one bell from all four sides | 40 | 11,21 |
| Terrera | three lifts, one up at a time, each with a banner; every tenth step a storm, so stand east of something solid | 75 | 15,25 / 13,19 / 20,14 |
| Illusio | three pairs of plates change partners after each jump; light the three platforms | 42 | the six plates |
| Cragspur | push a boulder to the right stair, so that it rolls on to the switch below; twice | 85 | |
| Yaksha | a dark hall, lanterns to light; of five presents only the two that throw a shadow are locks | 26 | 6,3 / 14,26 |
| Viperia | sixteen rooms; a hatch leads to the next of its colour | 67 | the square south of each hatch |
| Avia | springboards throw you the way their arrow points; one lever turns them all | 46 | the middle of each island |
| Valora | cogs raise and sink the posts of their colour; two cameras turn with your steps | 47 | 15,25 |
| Spectra | four flames; the statues come a tile nearer whenever you step and do not face them | 64 | 12,27 |
| Nixtorm | slide over the ice; a floe bears you once | 14 | 16,22 |
| Dragnor | five bands of light that run with your steps; a first POKéMON that resists a colour walks through it | 35 | 9,12 / 9,17 / 9,22 / 9,27 / 9,32 |

## For the maps
The puzzles stand on the drawn fields: where a wall, a door, a jar or a plate of a field moves, its place in `castle_puzzles.js` moves too.
`overworld/tests/castle_puzzles_test.mjs` walks every way there is over the real layouts and fails when a field can no longer be won or would
hold a player fast. `castle_field_test.mjs` walks the way it finds with the game's own player, and `kit/walk_page.mjs OVER OUT puzzles` with the
keys in the running game.
