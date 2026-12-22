// descent/levels/hollows4.js — the Fungal Hollows' templates FROM RULES 19: rules 18's, with the second four creatures
// (fauna.js): shroom shamblers, mycelids, hollow beetles and cap toads. (Rules 18 keeps hollows3.js.)
// From rules 18: rules 16's (hollows2.js), with the Hollows' own
// creatures (fauna.js): sporelings, glowmoths, mould slugs and puff spitters. (Rules 16 and 17 keep hollows2.js.)
// From rules 16:
// b a BOUNCE CAP in a floor (tiles.js CAP: landing on it springs you up), and puffballs (\%puff) lying about.
// (As before:) the Fungal Hollows' templates for gen2.js (the format: descent/js/lvl.js; stage C, the first
// area of act 2, the owner's pick 2026-12-21). Rooms of 10 x 8. Below the Gearmaw: wide caves grown through with fungus,
// shelf caps you can stand on (platforms, =), hanging vines (v), damp hollows that hold a little water (w). The giant
// caps, the glow and the spores are drawn (draw.js); the shared rooms (shop, altar, vault, the back rooms) and the chunks
// are generic.js's.
export default String.raw`
// the gold budget: a little more than the Vaults' levels gave, for the deeper act
\-gold_budget 1500

\-size 4 4

// ---- chance lines: one value for each of the area's 3 levels (the last repeats); 0 never
\%shop 0 1/2
\%altar 1/5
\%vault 1/5
\%back_room 1/4
\%interconnect 1/4
\%spikes 1/70 1/45
\%arrow_trap 1/120 1/70
\%crumble 1/24
\%vine 1/16
\%pot 1/14
\%rock 1/16
\%skull 1/18
\%gold 1/14
\%hung_pot 1/3
\%vein 1/22
// puffballs: broken, they burst into a cloud that puts you to sleep (hollows.js)
\%puff 1/14 1/10
\-max_puff 4 5
\%chest 1/2
\%key 1/3
\%pal 1/1
\%machine_wide 1/3
\%machine_tall 1/4
// the glowing caps light the Hollows: dark levels come more often, and are not so dark
\%dark 1/4 1/3
\%echoes 0 1/8
\-max_dark 2
\-torches 4
// what lives here: its own creatures (fauna.js), and fewer of the upper cave's
\+rat 1/50 1/40
\+wing 1/60 1/45
\+spider 1/60 1/40
\+maw 1/80 1/50
\+sporeling 1/24 1/18
\+moth 1/28 1/20
\+slug 1/70 1/50
\+spitter 1/80 1/50
\+shambler 1/90 1/55
\+mycelid 1/30 1/22
\+beetle 1/60 1/40
\+toad 1/50 1/35
\-max_shambler 1 2
\-max_mycelid 3
\-max_beetle 2
\-max_toad 2
\-max_sporeling 5
\-max_moth 4
\-max_slug 2
\-max_spitter 2
\-max_rat 3
\-max_spider 5
\-max_water 40

// ---- path
\.path
\!flip
##########
#........#
#.===....#
#.....==.#
..........
..==......
..........
######bb##

\.path
##########
#.v....v.#
#.v....v.#
#........#
..........
...====...
..........
##########

\.path
\!flip
##########
#........#
#....===.#
#........#
.==.......
.......#..
..ww...#..
##ww#bb###

\.path
\!flip
##2####2##
#........#
#........#
...===....
..........
.......==.
..........
##########

\.path
\!rare
##########
#tt.v..tt#
#==.v..==#
#...v....#
..........
..........
..........
#####bb###

\.path
\!hard
\!flip
##########
#........#
#........#
#...==...#
..........
..#....#..
.^#....#^.
##########

// ---- path_drop
\.path_drop
##########
#........#
#.===....#
#.....==.#
..........
..........
##......##
###....###

\.path_drop
\!flip
##########
#.v......#
#.v..===.#
#.v......#
..........
.==.......
#.......##
##....####

\.path_drop
##########
#........#
#........#
...====...
..........
..........
#=#....#=#
###....###

// ---- path_land
\.path_land
\!flip
###....###
#........#
#........#
#.====...#
..........
.......==.
..........
####bb####

\.path_land
##......##
#........#
#........#
#........#
..==..==..
..........
..ww..ww..
##ww##ww##

\.path_land
\!flip
###....###
#v.......#
#v.......#
#v..===..#
..........
..........
..........
#####bb###

// ---- path_drop_land
\.path_drop_land
###....###
#........#
#.==..==.#
..........
..........
..........
##......##
###....###

\.path_drop_land
\!flip
##......##
#v.......#
#v.......#
#...==...#
..........
..........
###....###
###....###

// ---- entrance
\.entrance
\!flip
##########
#........#
#..===...#
#........#
..88888...
..88888...
..88888...
##########

\.entrance
\!flip
##########
#.v......#
#.v......#
#........#
.88888....
.88888....
.88888.ww.
#######ww#

\.entrance_drop
\!flip
##########
#........#
#88888...#
.88888....
.88888....
######....
#.........
###....###

\.entrance_drop
\!flip
##########
#........#
#....===.#
....88888.
....88888.
....88888.
#...######
##....####

// ---- exit
\.exit
\!flip
##########
#........#
#........#
#........#
..88888...
..88888...
..88888...
##########

\.exit
\!flip
##########
#........#
#.==.....#
#........#
....88888.
....88888.
....88888.
##########

\.exit_land
\!flip
###....###
#........#
#........#
#........#
..88888...
..88888...
..88888...
##########

\.exit_land
\!flip
##......##
#........#
#.==..==.#
#........#
...88888..
...88888..
...88888..
##########

// ---- side
\.side
##########
#........#
#.==..==.#
#........#
..........
#........#
#.ww..ww.#
##ww##ww##

\.side
\!flip
##########
##......##
#v.2..2..#
#v.......#
.#........
.#..===...
.#.....t..
###b######

\.side
##########
#.v....v.#
#.v....v.#
#........#
...====...
..........
..........
##########

\.side
\!rare
##########
#t......t#
#==....==#
#........#
.#......#.
.#.wwww.#.
.#.wwww.#.
#######b##

\.side
\!hard
##########
#........#
#........#
#........#
...====...
..........
.^^....^^.
##########

// ---- machine rooms
\.machine_wide
\!flip
####################
#..................#
#...====....====...#
#.........v........#
..........v.........
..===.....v.....===.
....................
#########b##########

\.machine_tall
\!flip
##########
#v.......#
#v..===..#
#v.......#
..........
..........
###....###
#........#
#.===....#
#.....==.#
#........#
#...v....#
....v.....
....v.....
..........
##########
`;
