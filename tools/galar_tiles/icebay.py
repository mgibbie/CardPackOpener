"""GalarIcebay: the shore of ROUTE 9 and CIRCHESTER BAY. A cold dark sea with floes and black rocks, snow and grey beaches, one of them with
towels, and the tunnel's shutter in the cliff. FRIGID SEA and THREE-POINT PASS: frigid.py."""
from build import Layer
from galar import Galar, grass, hills, lake, letter, SNOW, WAY
from galar_camp import berry_tree, way_in
from galar_fit import fitted
from galar_sea import BLACK_COLOURS, parasol, sea_rock, shutter_mouth, spire, STEEL
from galar_snow import camp_tent, floe, SEE, shingle, snowman, snows, snowy_woods
from galar_things import in_water, props


def shore(s, small=False):
    """what the two cold seas have in common"""
    s.letters['.'] = {'name': 'snow, untrodden', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    grass(s, long=not small)
    snows(s, deep_='' if small else 'u')
    lake(s)
    snowy_woods(s)
    hills(s, stairs=not small)
    s.letters['s'] = letter(s, 'cold beach', 'way', WAY, shingle)
    s.know('beach', s.letters['s']['blob'])
    for name, c in (('floe', floe()), ('floe, long', floe(3, 2)), ('floe, great', floe(4, 3)))[:2 if small else 3]:
        in_water(s, name, c, 'ice')
    for name, c in (('black rock', sea_rock()), ('black rock, big', sea_rock(3, 3, True, 1)), ('spire', spire()), ('spire, tall', spire(3, 5, 1)))[:3 if small else 4]:
        in_water(s, name, c, 'black')
    return s


def make(general):
    s = Galar('gTileset_GalarIcebay', {'sfir': SEE['sfir'], 'ice': SEE['ice'], 'camp': SEE['camp'], 'black': BLACK_COLOURS, 'steel': STEEL}, general, SNOW, shared=('leaf', 'rock', 'way', 'water', 'town'))
    shore(s)
    s.thing('parasol and towels', [Layer(parasol(), 'camp')], 1, grounds=('beach',), open_={(0, 2), (2, 2)})
    s.thing('berry tree', [Layer(berry_tree(), 'leaf')], 2)
    s.thing('tent', [Layer(camp_tent(), 'camp')], 1)
    fitted(s, 'tunnel mouth, shut', [(shutter_mouth(), 'steel')], lambda x, y: 'lawn', note='in a rock face four rows deep; the tunnel is closed')
    way_in(s, 'tunnel mouth, open', [(shutter_mouth('open'), 'steel')], [(2, 3)], 'the same with the shutter up; one walks in at the middle of its lowest row')
    props(s, ('notice board', 'street lamp'))
    return s, 'ROUTE 9\'s shore and CIRCHESTER BAY. `p` is the sea, `s` the beach; floes and rocks stand in `p`.'
