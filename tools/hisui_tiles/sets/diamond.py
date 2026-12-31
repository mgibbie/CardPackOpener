from build import Layer
from hisui import FIELD, Hisui, but, cliff, country, grass, ground
import hisui_borders as borders
import hisui_diamond as diamond
import hisui_fields as fields
import hisui_heath as heath
import hisui_heights as heights
import hisui_houses as houses
import hisui_kit as kit
import hisui_plants as plants
from hisui_mire import LAND


def make(general):
    land = but(LAND)
    land['rock'] = diamond.STONES
    s = Hisui('gTileset_HisuiDiamond', land, {'black': heights.BLACK, 'felt': diamond.FELT, 'house': houses.TILED, 'next': FIELD['leaf']}, general, without=('sand', 'sea'))
    s.shown = '.d#='
    country(s, water=False)
    borders.next_lawn(s, others='m')
    s.squeeze(9)
    fields.dye(s, 'C', 'K', {'rock': 'black'}, 'dark cliff')
    fields.dye(s, 'X', 'x', {'rock': 'black'}, 'hand-holds in the dark cliff')
    ground(s, '#', 'slabs', more=False)
    plants.small(s)
    heath.put_deck(s)
    s.squeeze(6)
    s.fitted('round home', [Layer(diamond.home(5, 5), 'felt')], over={(x, 0) for x in range(5)}, door=(2, 4))
    s.fitted('round home, shut', [Layer(diamond.home(5, 5, False), 'felt')], over={(x, 0) for x in range(5)})
    s.fitted('round home with a ring', [Layer(diamond.home(5, 5, ring=True), 'felt')], over={(x, 0) for x in range(5)}, door=(2, 4))
    s.fitted('great round home', [Layer(diamond.home(7, 6), 'felt')], over={(x, 0) for x in range(7)}, door=(3, 5))
    s.squeeze(5)
    diamond.put_dial(s)
    s.fitted('gate of the clan', [Layer(diamond.clan_gate(), 'felt')], over={(x, y) for x in range(6) for y in range(2)}, walk={(x, y) for x in range(1, 5) for y in range(4)})
    kit.put(s, 'blue banner', kit.banner(), 2)
    kit.put(s, 'torch', kit.torch(), 1)
    kit.put(s, 'camp fire', kit.camp_fire(), 0)
    kit.put(s, 'drying rack', diamond.drying_rack(), 1, 'felt')
    s.squeeze(12)
    kit.put(s, 'crate', kit.crate(), 0)
    kit.put(s, 'sacks', kit.sacks(), 0)
    kit.put(s, 'sign', kit.sign(), 0)
    plants.boulders(s, (0, 1, 2))
    return s, 'the DIAMOND SETTLEMENT: round homes of felt with blue bands, the standing stone on its dial, the ring of dark cliff'
