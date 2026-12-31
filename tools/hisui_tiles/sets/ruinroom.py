from build import Layer
from hisui import KIT_COLOURS
import hisui_kit as kit
import hisui_ruins as ruins
import hisui_under as under

FLOOR = 'aab4c4 929cb0 818ba0 6a7389 535b70'
ROCK = under.rock(FLOOR, 'c0c4cc 9a9eac 7a7e90 5e6276 464a5e 34364a', line_='1e1e2e', hole='10101a')
SEA = 'ffffff e0f8fc 80c4dc 4c98c0 3c80b0 64acd0 28507c 3c80b0 34709c 2c6090 98dcec 98dcec 4c98c0 3c80b0 8c9cb4'.split()
MIST = 'fffffc dce4ec c4ccd8 aeb8c8 fff4c8 b0a890'.split()


def make(general):
    s = under.cave('HisuiRuinRoom', {'rock': ROCK, 'sea': SEA, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, 'fff0b8')},
                   {'signs': ruins.sign_colours(ROCK), 'fog': MIST}, general, ruins.FLAGS)
    s.shown = '.'
    under.floors(s, 'floor of flagstones')
    under.roof(s)
    under.walls(s, high=None, faces=ruins.BLOCKS)
    ruins.rise(s)
    ruins.depth(s)
    under.way_out(s)
    walk = lambda w, h: [(x, y) for x in range(w) for y in range(h)]
    for name, shut in (('arch in the wall', False), ('arch in the wall, closed by a slab', True)):
        s.thing(name, [Layer(ruins.arch(shut), 'rock')], 0, door=None if shut else (1, 1), on=True)
    s.thing('arch seen from its side', [Layer(ruins.gate_beside(), 'rock')], 2, [(0, 2)], on=True)
    s.things['arch seen from its side']['solid'][0][0] = s.things['arch seen from its side']['solid'][1][0] = 1       # it stands in the wall
    for name, whole in (('wall of worn signs, one missing', False), ('wall of worn signs, whole', True)):
        s.thing(name, [Layer(ruins.wall_of_signs(whole), 'signs')], 0, on=True)
    s.thing('great tablet', [Layer(ruins.tablet(), 'signs')], 2, on=True)
    s.thing('low block with a hollow', [Layer(ruins.block(), 'signs')], 0, on=True)
    s.thing('low block with a hollow, it glows', [Layer(ruins.block(True), 'signs')], 0, on=True)
    s.thing('pillar of dark rock', [Layer(ruins.column(), 'signs')], 2, on=True)
    s.thing('pillar of dark rock, broken', [Layer(ruins.column('broken'), 'signs')], 1, on=True)
    s.thing('fallen drum of a pillar', [Layer(ruins.drum(), 'signs')], 0, on=True)
    s.fitted('fog on the floor', [Layer(ruins.fog(5, 2), 'fog')], lambda x, y: 'floor', walk=set(walk(5, 2)), on=0)
    s.fitted('fog on the floor, small', [Layer(ruins.fog(3, 1, 1), 'fog')], lambda x, y: 'floor', walk=set(walk(3, 1)), on=0)
    s.fitted('shadow with six legs', [Layer(ruins.shadow(), 'rock')], lambda x, y: 'floor', walk=set(walk(9, 6)), on=0, note='a shadow only: one walks over it')
    s.fitted('light at the top like a star', [Layer(ruins.star(), 'fog')], lambda x, y: 'roof', door=(2, 3), on=0, note='wholly on the rock `C`, over the top of the long stair; the way out is its middle, lowest tile')
    under.torches(s)
    return s, 'rooms under old stones: a wall of worn signs, a long stair, the great tablet with four low blocks, pillars in the fog'
