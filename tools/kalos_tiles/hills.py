"""KalosHills: Dendemille with its mill, Anistar with its sundial, Couriway with its viaduct and station."""
from build import Layer, Set
from city_houses import station
from coast import CREST
from country import DIAL_COLOURS, frost, sundial, windmill
from grounds import fence, gravel, gravel_colours, letter, paved, snow, snow_colours, steps
from houses import cottage
from landmarks import BRICK
from rail import blue_rail, globe_lamp, viaduct
from street import FLOWER_COLOURS
from town import GROUND, pictures, props, water

FLOOR_COLOURS = '414a6a eefff6 cdeede a4dec5 8bcdb4 eceef2 d5d8e2 bcc1d1 8b91ab a9aec2 9298b0 6d7391 ffffff 31395a ffe683'.split()


def diamonds(x, y):
    """grey slabs laid cornerwise, with a small dark stone where they meet"""
    a, b = (x + y) % 16, (x - y) % 16
    if x % 8 == 0 and (x + y) % 16 in (15, 0, 1) and (x - y) % 16 in (15, 0, 1):
        return 'R'
    return 'c' if a == 15 or b == 15 else 'a' if a == 0 or b == 0 and x % 8 < 4 else 'b'


def make(general):
    s = Set('gTileset_KalosHills', {'crest': CREST, 'dial': DIAL_COLOURS, 'brick': BRICK, 'floor': FLOOR_COLOURS, 'flower': FLOWER_COLOURS, 'gravel': gravel_colours(general), 'snow': snow_colours(general)}, general)
    a = s.letters
    a['#'] = letter(s, 'grey slabs laid cornerwise', 'floor', GROUND, paved(diamonds, 'ab', 'd'))
    s.grounds['paving'] = s.meta[a['#']['blob'][4] - 512][:4]
    a['q'] = letter(s, 'frosted grass', 'floor', GROUND, frost('pPqQ'))
    s.grounds['frost'] = s.meta[a['q']['blob'][4] - 512][:4]
    water(s)
    s.grounds['water'] = s.meta[a['c']['blob'][4] - 512][:4]
    a['k'] = steps(s, 'floor', GROUND, 'abdRK', 'broad grey steps', lip=False)
    gravel(s, '#q')
    a['='] = fence(s, 'g0', blue_rail, 'blue iron railing')
    streets = ('lawn', 'paving', 'frost')
    sails = {(x, y): 'over' for x in (0, 1, 5, 6) for y in (4, 5)}
    s.thing('windmill', [Layer(windmill(), 'crest')], 4, door=(3, 8), grounds=('lawn', 'frost'), behaviour=sails)
    s.thing('sundial', [Layer(sundial(), 'dial')], 4, grounds=streets[:2])
    s.thing('station', [Layer(station(), 'brick')], 1, door=(4, 6), grounds=streets[:2])
    s.thing('cottage', pictures(s, 'crest', cottage()), 1, door=(2, 4), grounds=streets)
    s.thing('brick cottage', pictures(s, 'brick', cottage(look='bricks')), 1, door=(2, 4), grounds=streets[:2])
    s.thing('viaduct', [Layer(viaduct(), 'g0')], 0, open_=[(x, y) for x in range(8) for y in (1, 2)], grounds=('water', 'lawn'))
    s.thing('globe lamp', [Layer(globe_lamp(), 'g5')], 1, grounds=streets, on=True)
    props(s, streets, ('bench', 'flower tub', 'town sign'))
    snow(s)
    return s, ('Dendemille, Anistar and Couriway: windmill, crystal sundial, brick station, viaduct (a walk of two rows from east to west; set side by side), cottages, '
               'yellow globe lamps, grey slabs laid cornerwise (#), frosted grass (q), snow on the grass where a snowfield begins (*), a river between stone banks (c), a pale gravel road (s), broad grey steps (k), blue railing (=). '
               '"x on paving", "x on frost". Waterfalls are General\'s own.')
