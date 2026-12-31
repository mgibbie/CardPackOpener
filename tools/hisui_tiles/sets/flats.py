from build import Layer
from hisui import FIELD, SHORE, Hisui, but
import hisui_borders as borders
import hisui_kit as kit
import hisui_plants as plants
import hisui_shore as shore


def make(general):
    s = Hisui('gTileset_HisuiFlats', but(SHORE, leaf={11: '5484d8'}, sea=dict(enumerate(FIELD['sea'][:14], 1))), {'next': FIELD['leaf']}, general)
    s.shown = '.be'
    shore.coast(s, wet=True, holds=True)
    borders.next_lawn(s)
    s.thing('great smooth stone', [Layer(shore.smooth(5, 4), 'rock')], 2)
    s.thing('smooth stone', [Layer(shore.smooth(3, 3, 1), 'rock')], 1)
    s.thing('low smooth stone', [Layer(shore.smooth(3, 2), 'rock')], 1)
    s.thing('dune', [Layer(shore.knoll(), 'sand')], 0, grounds=('sand',))
    plants.boulders(s, (0, 1, 2))
    s.thing('fire ore', [Layer(c, b) for c, b in zip(shore.ore(), ('rock', 'kit'))], 0)
    for name, c, over in (('bush', plants.bush(), 0), ('great bush', shore.great_bush(), 0), ('berry tree', plants.fruit_tree('p'), 1), ('stump', plants.stump(), 0)):
        s.thing(name, [Layer(c, 'leaf')], over)
    for name, c in (('reeds', plants.reeds()), ('more reeds', plants.reeds(1))):
        plants.in_water(s, name, c)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the flats W of the fieldlands: sand fingers, pools, smooth stones'
