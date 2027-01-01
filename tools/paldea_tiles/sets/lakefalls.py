import hisui
from build import Layer
from hisui import ground, sea
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import paldea_kit as kit
import paldea_lake as lake
import paldea_plants as plants
import paldea_ruins as ruins
from paldea_lake import LAKE


def make(general):
    s = Paldea('gTileset_PaldeaLakefalls', LAKE, {'willow': plants.bank(LAKE, lake.WILLOW)}, general)
    s.shown = '.b'
    land(s, (plants.plane, 'willows'), holds=True)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'willow', ',fd', 'lawn')}
    ground(s, 'b', 'sand')
    sea(s)
    hisui.waterfall(s, 2, 4, 'high waterfall')
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    s.fitted('rope bridge', [Layer(lake.rope_bridge(), 'kit')], lambda x, y: 'water', walk={(x, 1) for x in range(6)}, on=0)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the lake', hisui_plants.boulder(1), 'rock', 'sea')
    hisui_plants.in_water(s, 'rock in the pool', hisui_plants.boulder(1), 'rock', 'water')
    return s, 'CASSEROYA FALLS: a fan of water from a ring of cliffs, a rope bridge, spray'
