from build import Layer
from hisui import SHORE, Hisui
import hisui_kit as kit
import hisui_plants as plants
import hisui_shore as shore


def make(general):
    s = Hisui('gTileset_HisuiShore', SHORE, {'house': shore.DRIFT}, general)
    s.shown = '.bd'
    shore.coast(s)
    shore.put_pier(s)
    shore.pool(s)
    s.thing('hut', [Layer(shore.hut(), 'house')], 3)
    shore.put_boat(s)
    s.thing('rowing boat', [Layer(shore.small_boat(), 'house')], 0)
    s.thing('nets hung up to dry', [Layer(shore.net_rack(), 'house')], 1)
    s.squeeze(5)
    s.thing('driftwood', [Layer(shore.driftwood(), 'house')], 0)
    s.thing('dune', [Layer(shore.knoll(), 'sand')], 0, grounds=('sand',))
    plants.boulders(s)
    s.squeeze(5)
    for name, c, over in (('bush', plants.bush(), 0), ('great bush', shore.great_bush(), 0)):
        s.thing(name, [Layer(c, 'leaf')], over)
    s.squeeze(5)
    for name, c, over in (('straw target', kit.straw_target(), 1), ('straw man', kit.dummy(), 1), ('crate', kit.crate(), 0), ('barrel', kit.barrel(), 0), ('sacks', kit.sacks(), 0), ('lamp', kit.lamp(), 1),
                          ('sign', kit.sign(), 0)):
        kit.put(s, name, c, over, **({'grounds': ('lawn', 'pier')} if name in ('crate', 'barrel', 'sacks', 'lamp') else {}))      # these stand on the planks too
    for name, c in (('reeds', plants.reeds()), ('lily pads', plants.pads())):
        plants.in_water(s, name, c, wet='pool')
    return s, 'the coast by JUBILIFE VILLAGE: beach, pier and practice field'
