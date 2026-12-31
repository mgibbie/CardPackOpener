"""AlolaCaveRib: grey ribs of rock with crystals: Ten Carat Hill and the cave under it, Plains Grotto."""
from build import Layer
import crystal
import cave_things as t
from caves import beam, cave, crystals, glints, glow_water, light, lit, rocks, trial
from temples import TAPU

RAMP = 'eceef0 ccd0d8 a8aebc 868a9c 66687e 4a4a62 302e46'


def make(general):
    s = cave('CaveRib', general, RAMP, water='clear', banks={'lit': lit(RAMP, 'c8f4ff', .5, .24), 'day': t.DAY, 'gem': crystal.BLUE, 'stone': TAPU['yellow']})
    light(s, name='pale light on the floor, walked on')
    beam(s)
    glow_water(s)
    trial(s)
    crystals(s, grounds=('floor', 'light'))
    rocks(s, 'arch of ribs', 'boulder', 'stalagmites', 'rubble')
    glints(s)
    s.thing('rock in the water', [Layer(t.boulder(32, 32, (), False, 1), 'rock')], 1, grounds=('glow',), on=True)
    return s, NOTE


NOTE = 'Grey ribs of rock with crystals. The kinds of the cave are the letters of the Hoenn cave (rock C with its mouths and ladders, m w q ~ s S v < > o). A wall is three rows of C or more towards the room; lay beams, holes and vines on the wall whole. Rooms may be small: leave two free tiles round what the room is about. "arch of ribs" 5x4 is walked through between its two feet. Crystals stand on the floor, "glints in the wall" 2x2 lie on C, "rock in the water" 2x2 stands in open u.'
