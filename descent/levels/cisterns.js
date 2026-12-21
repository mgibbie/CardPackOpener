// descent/levels/cisterns.js — the Drowned Cisterns' templates for gen2.js (the format: descent/js/lvl.js; stage A4). Rooms
// of 10 x 8. w is water: pools in the floors, some 2 deep (eels live in those). Every path room keeps a way out on both
// sides; a drop's floor is open across its middle and a landing's roof across its middle. The shared rooms (shop, altar,
// vault, the back rooms) and the chunks are generic.js's.
export default String.raw`
// the gold budget (rules 13: about what the old levels gave): the templates' treasure is trimmed to it
\-gold_budget 1080

\-size 4 4

// ---- chance lines: one value for each of the area's 3 levels (the last repeats); 0 never
\%shop 0 1/2
\%altar 1/5
\%vault 1/6
\%back_room 1/5
\%interconnect 1/5
\%spikes 1/60 1/40
\%arrow_trap 1/100 1/60
\%crumble 1/40
\%vine 1/24
\%pot 1/14
\%rock 1/18
\%skull 1/24
\%gold 1/16
\%hung_pot 1/3
\%vein 1/30
\%chest 1/2
\%key 1/3
\%pal 1/1
// a flooding level: a spring in the roof over the entrance (not on a level with a feeling)
\%flooding 1/3
\%machine_wide 1/4
\%machine_tall 1/4
\%dark 0 1/5
\%echoes 0 1/8
\-max_dark 2
\-torches 6
// what lives here: fewer rats than above, no maw toads; in the water, eels and graspers
\+rat 1/40
\+wing 1/30 1/20
\+spider 1/50 1/30
\+eel 1/6
\+grasp 1/10
\-max_rat 2
\-max_eel 3
\-max_grasp 2
\-max_water 75

// ---- path
\.path
\!flip
##########
#........#
#..====..#
#........#
..........
..........
.#wwwwww#.
##########

\.path
##2####2##
#........#
#........#
..........
..........
.#wwwwww#.
.#wwwwww#.
##########

\.path
\!flip
##########
#........#
#........#
#..66666.#
...66666..
...66666..
.#ww#ww#..
##########

\.path
\!rare
##########
#tt....tt#
#=##..##=#
#........#
..........
..........
.#wwwwww#.
##########

\.path
\!hard
##########
#........#
#........#
#........#
..........
..........
..^wwww^..
##########

// ---- path_drop
\.path_drop
##########
#........#
#..====..#
#........#
..........
..........
#ww#..#ww#
###....###

\.path_drop
\!flip
##########
#........#
#........#
...####...
..........
..........
##......##
###....###

\.path_drop
##2###2###
#........#
#........#
..........
..........
#ww....ww#
#ww....ww#
###....###

// ---- path_land
\.path_land
###....###
#........#
#........#
#..====..#
..........
..........
.#wwwwww#.
##########

\.path_land
\!flip
##......##
#........#
#........#
#........#
.....##...
..........
..........
##########

\.path_land
###....###
#........#
#........#
..........
..........
.#wwwwww#.
.#wwwwww#.
##########

// ---- path_drop_land
\.path_drop_land
###....###
#........#
#........#
#.==..==.#
..........
..........
#ww#..#ww#
###....###

\.path_drop_land
\!flip
##......##
#........#
#........#
#...##...#
..........
..........
###....###
###....###

// ---- entrance
\.entrance
\!flip
##########
#........#
#........#
#........#
..88888...
..88888...
..88888...
##########

\.entrance
\!flip
##########
#........#
#..==....#
#........#
.88888....
.88888....
.88888#ww#
##########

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
#........#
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
#.....==.#
#........#
....88888.
....88888.
.#w#88888.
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
#........#
..........
..........
#wwwwwwww#
#wwwwwwww#
##########

\.side
\!flip
##########
##......##
#..2..2..#
#........#
..........
.#ww#.....
.#ww#..t..
##########

\.side
\!flip
####..####
#...v....#
#...v....#
#...v....#
....v.....
##.....###
#ww....ww#
##########

\.side
\!rare
##########
#t......t#
#=##..##=#
#........#
..........
.#wwwwww#.
.#wwwwww#.
##########

\.side
\!hard
##########
#........#
#........#
#........#
...####...
..........
.^^....^^.
##########

// ---- machine rooms
\.machine_wide
\!flip
####################
#..................#
#...====....====...#
#..................#
....................
....................
.#wwwwww#..#wwwwww#.
####################

\.machine_tall
\!flip
##########
#........#
#..====..#
#........#
..........
..........
###....###
#ww....ww#
#ww....ww#
###....###
#..====..#
#........#
..........
..........
..........
##########
`;
