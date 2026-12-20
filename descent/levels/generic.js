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
`;
