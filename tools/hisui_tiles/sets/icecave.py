from build import Layer
from canvas import Canvas
from hisui import KIT_COLOURS
import hisui_frost as frost
import hisui_plants as plants
import hisui_under as under

FLOOR = 'e8f4fa cadcec b0c8de 8caac8 6888ac'
ROCK = under.rock(FLOOR, 'ecfaff c0e4f4 8cc0e0 648ab0 48688c 344c70', moss='b8ccd8 90a8bc', line_='1c2c4c', hole='0e1628')


def base(name, own, general, all_=True, glow=('ffffff', .72, .34)):
    """what both sheets of ice share; all_: with the snow that came in; glow: the colour of its light, how much of it in the middle and at the rim"""
    s = under.cave(name, {'rock': ROCK, 'kit': KIT_COLOURS.split(), 'lit': under.lit(FLOOR, *glow), 'ice': frost.ICE_COLOURS}, own, general, frost.RIME)
    s.shown = '.m'
    under.floors(s, 'floor of rime')
    under.roof(s)
    under.shelf(s)
    under.walls(s, faces=frost.facets())
    under.hisui.stairs(s, 'S', 'steps in the ice')
    frost.bare(s)
    under.way_out(s)
    under.mouths(s)
    s.thing('column of ice', [Layer(frost.column(), 'ice')], 3, on=True)
    walk = lambda w, h: {(x, y) for x in range(w) for y in range(h)}
    if not all_:
        return s
    s.fitted('snow blown in', [Layer(frost.drift(), 'ice')], lambda x, y: 'floor', walk=walk(5, 3), on=1)
    s.fitted('heap of snow', [Layer(frost.drift('heap'), 'ice')], lambda x, y: 'floor', walk=walk(3, 2), on=1)
    under.on_wall(s, 'icicles on the wall', frost.icicles(), 'ice')
    return s


GREEN = under.gems(ROCK)
GREEN[2:5] = 'c0fcc8 58d888 2c9060'.split()


def make(general):
    s = base('HisuiIceCave', {'gem': under.gems(ROCK), 'green': under.lit(FLOOR, '80e8a0', .55, .28), 'moss': GREEN}, general)
    frost.lights(s, 'light from above')
    s.thing('rock of ice that hums', [Layer(frost.humming(), 'ice')], 1, on=True)
    s.fitted('crack of sky in the rock', [Layer(frost.gap_in_roof(), 'ice')], lambda x, y: 'roof', on=0, note='wholly on the rock `C`, above the wall')
    frost.crack_light(s)
    under.lumps(s, ('blue', 'red'))
    under.glitter(s, ('blue', 'red'))
    c = Canvas(32, 32, under.GEM)
    for x, y, lean, h, r in ((8, 25, -4, 9, 3), (24, 26, 4, 8, 3), (16, 28, 0, 17, 4)):
        under.crystal(c, x, y, lean, h, r, 'bBD')
    frost.lights(s, 'green stone in its green light', 'green', ((5, 4),), c.h_line(4, 28, 29, '4'), 'moss', (24, 16), ((2, 1), (2, 2)))
    s.squeeze(3)
    plants.boulders(s, (0, 1, 2))
    under.rubble(s)
    return s, 'caves of ice: walls in tall facets, rime and bare rock, columns of ice, the rock that hums, a crack of sky over a hall of ore'
