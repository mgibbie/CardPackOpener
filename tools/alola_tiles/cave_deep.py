"""AlolaCaveDeep: green-black rock, eaten away: Resolution Cave."""
from build import Layer
import cave_things as t
from caves import beam, cave, green, light, lit, rocks

RAMP = 'c4d4b8 94ac94 6c8878 50685e 3c4e4c 2c383c 1c2230'


def make(general):
    s = cave('CaveDeep', general, RAMP, water='dim', banks={'lit': lit(RAMP, 'e0f0b0', .4, .2), 'green': t.GREEN})
    light(s, name='pale light on the floor, walked on')
    beam(s)
    rocks(s, 'bitten rock', 'bite in the wall', 'boulder', 'stalagmites', 'rubble', 'crack in the wall')
    green(s, False)
    return s, NOTE


NOTE = 'Green-black rock with great bites out of it: the old lair in Resolution Cave. The kinds of the cave are the letters of the Hoenn cave (rock C with its mouths and ladders, m w q ~ s S v < > o). A wall is three rows of C or more towards the room; lay beams, holes and vines on the wall whole. Rooms may be small: leave two free tiles round what the room is about. "bite in the wall" 3x2 and "crack in the wall" 1x3 lie on C. The bitten rock 4x4 is what the den is about: put it where the player faces it.'
