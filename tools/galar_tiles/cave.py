"""GalarCave: GALAR MINE: warm brown rock, dry, lantern light, rails over timber, ore of five colours in the walls."""
import crystal
from build import Layer
from galar_caves import beam, boulder, cave, gems, GEMS, light, lit, mine, mouth, ores, rainbow, rubble, spikes

RAMP = 'f0d8a4 d8b07c b48860 8c6448 684838 4c3430 302028'


def make(general):
    s = cave('Cave', general, RAMP, banks={'lit': lit(RAMP, 'ffd884', .42, .18), 'gem': GEMS, 'mine': crystal.AMBER})
    light(s, name='lantern light on the floor, walked on')
    mine(s)
    ores(s)
    s.thing('five crystals', [Layer(gems(48, 48, [(12, 42, -28, 26, 5, 8, 0), (36, 42, 28, 24, 5, 8, 4), (18, 44, -10, 34, 6, 9, 1), (31, 44, 12, 32, 6, 9, 3), (24, 46, 0, 24, 6, 9, 2)]), 'gem')], 1, grounds=('floor', 'light'), on=True)
    s.thing('small crystals', [Layer(rainbow('small'), 'gem')], 0, grounds=('floor',), on=True)
    for name, c, over in (('boulder', boulder(), 1), ('rubble', rubble(), 0), ('stalagmites', spikes(), 1)):
        s.thing(name, [Layer(c, 'rock')], over, grounds=('floor',), on=True)
    return s, NOTE


NOTE = ('A dry brown mine. The kinds are the letters of the Hoenn cave (rock C with its mouths, ladders and "way out", m bare rock top, w q ~ water, s sand, S stairs, v < > ledges, o rock); own: t rails (they turn and fork by themselves), '
        'l lantern light on the floor, a round patch of three by three or more. A wall is three rows of C or more towards the room; ore and wall lanterns lie on its two lowest rows ("on C").')
