# Unova: notes

Source: BLACK & WHITE 3: GENESIS (`AzureKeys/BW3G`, commit b7418e1), a finished Game Boy Color demake set about five
years after BLACK 2 & WHITE 2. Converted by `tools/import_unova.py`; the data lives with the other regions' in
`overworld/data` (not in this repo).

## The ground (stage 2)
- 282 of its 291 maps. Left out: the link rooms (four), the upstairs of its POKéMON CENTERS (no stairs lead there),
  and what its makers left unused.
- Ids `MAP_UNOVA_*`, files `Unova*`, sheets `un_*`. One sheet for each tileset in each of its palettes: the source
  keeps a colour and a flip for every tile of a block, so nothing is guessed.
- **Diagonal stairs.** Walking left or right into one's side takes you two squares over and one up or down
  (behaviours 0xE8-0xEB; `World.stairStep`). An ordinary step is tried first, as in the source. 488 of them.
- **Side walls** (the rims of ledges and cave rooms) stand in each layout as `side_walls`, read like Johto's.
- Dark caves are drawn in day colours and asked to need FLASH, as ours do.

### Cut off until the scripts come (stage 3)
| Where | What opens it |
|---|---|
| VIRBANK COMPLEX B1F, B2F | The lift, with its key |
| SEASIDE CAVE B1F, B2F, the chamber | A bridge that is over you or under you by which way you came; boulders pushed into pits |
| CHAMPION'S ROOM, its entrance, the HALL OF FAME | The League's own warps |
| CASTELIA SEWERS' doors | The water, which rises and falls with an event |
| ROUTE 23 (west), five pits | Boulders pushed into them |

## Not in the source (for the audit, stage 14)
Places of BLACK / WHITE and BLACK 2 / WHITE 2 that BW3G does not have:
Black City / White Forest, Anville Town, Liberty Garden (VICTINI's), the Abundant Shrine (LANDORUS's), Route 10, the
Cold Storage, the Clay Tunnel and Underground Ruins, the Challenger's Cave, the Guidance
Chamber, the Trial Chamber, the Rumination Field, the Pledge Grove, the Nature Preserve, Join Avenue, the Musical
Theater, the Battle Subway's trains, the Big Stadium and Small Court, the Abyssal Ruins and Undella Bay's sea bed, the
Royal Unova, the Plasma Frigate, N's Castle.
