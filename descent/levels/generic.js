// descent/levels/generic.js — the template file every area's is laid over (the format: descent/js/lvl.js). Descent's own
// tile codes and chunks. Built in (gen2.js): # rock, . empty, H ladder, v vine, = platform, w water, m magma, ^ spikes,
// c crumbling ledge, g gold vein, E (in a door chunk) where the door stands; a 5 x 3 block of 5 / 6 / 8 is a ground / air /
// door chunk.
export default String.raw`
// ---- tile codes
\?2 rock%50
\?3 rock%50%platform
\?4 platform%50
\?7 spikes%25
\?t treasure

// ---- ground chunks (they stand on a floor: their bottom row is the floor)
\.chunk_ground
.....
.....
#####

\.chunk_ground
\!flip
.....
..#..
#####

\.chunk_ground
\!flip
.....
.##..
#####

\.chunk_ground
..#..
.###.
#####

\.chunk_ground
\!flip
.....
2....
##2##

\.chunk_ground
\!flip
.....
...=.
##.##

\.chunk_ground
\!flip
.....
.^...
#####

\.chunk_ground
\!rare
..t..
.###.
#####

// ---- air chunks (they hang in the open)
\.chunk_air
.....
.===.
.....

\.chunk_air
\!flip
.....
.##..
.....

\.chunk_air
..2..
.###.
.....

\.chunk_air
.....
#####
.....

\.chunk_air
\!flip
=...=
.....
..2..

\.chunk_air
\!flip
.3.3.
.....
.....

// ---- door chunks (E: the door, on the chunk's bottom row, over the room's floor)
\.chunk_door
.....
.....
..E..

\.chunk_door
\!flip
.....
2....
..E..

\.chunk_door
\!flip
...=.
.....
.E...

\.chunk_door
\!flip
.....
....2
..E..

// (the shared rooms: every area has these, under its own; moved here from roots.js, 2026-12-21, in the same order)
// ---- special rooms (in the place of side rooms, by the chance lines above)
// the shop: open on its right (the generator turns it to face the path); K the keeper, G its goods on the keeper's row
\.shop
##########
##########
##########
####......
#.........
#.........
#K..G.G.G.
##########

\.shop
##########
##########
#########.
###.......
#..==.....
#.........
#.K.G.G...
##########

// the altar: open on both sides, A where it stands
\.altar
##########
##########
#........#
#..=..=..#
..........
..........
....A.....
##########

\.altar
\!flip
##########
#........#
#........#
#...##...#
..........
..........
......A...
##########

// the vault: shut; bombs open it. V its hoard
\.vault
##########
##########
##########
###....###
###VVVV###
##########
##########
##########

\.vault
\!flip
##########
##########
##########
##########
##.V.V..##
##########
##########
##########

// ---- back rooms (room2_<the door's kind>): D the door, on rock, where the front room's floor is
\.room2_nook
\!flip
##########
##########
##########
##########
##########
###....###
###.D..###
##########

\.room2_den
\!flip
##########
##########
##########
##.....###
##.===..##
##......##
##..D...##
##########

\.room2_nest
\!flip
##########
##########
##########
##v..v..##
##......##
##......##
#..#..D..#
##########

\.room2_cell
\!flip
##########
##########
##########
##########
##########
####..####
####D.####
##########

\.room2_vault
\!flip
##########
##########
##########
##tt..tt##
##=#..#=##
##......##
##..D...##
##########

\.room2_den
##########
##########
##########
#........#
#........#
#........#
#.D......#
##########

\.room2_nook
##########
##########
##########
##########
##########
#........#
#......D.#
##########
`;
