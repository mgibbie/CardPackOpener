from build import Layer
from hisui import ground, sea
from paldea import Paldea, land
import hisui_plants
import paldea_farm as farm
import paldea_kit as kit
import paldea_lake as lake
import paldea_plants as plants
import paldea_ruins as ruins
from paldea_lake import LAKE


def make(general):
    s = Paldea('gTileset_PaldeaCasseroya', LAKE, {'willow': plants.bank(LAKE, lake.WILLOW)}, general)
    s.shown = '.b'
    land(s, (plants.plane, 'willows'), water=False, holds=True)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'willow', ',fd', 'lawn')}
    ground(s, 'b', 'sand')
    sea(s)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    s.thing('egg-timer rock', [Layer(lake.hourglass(), 'rock')], 4, on=True)
    s.squeeze(3)
    kit.put(s, 'watch tower', farm.tower(), 4)
    s.squeeze(3)
    ruins.put_bridge(s, 'long bridge', 6, 'x', 3, wet='sea')
    ruins.put_bridge(s, 'causeway', 6, 'y', 5, wet='sea')
    s.thing('column', [Layer(ruins.column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(ruins.column('fallen'), 'rock')], 0, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the lake', hisui_plants.boulder(1), 'rock', 'sea')
    hisui_plants.in_water(s, 'reeds', hisui_plants.reeds(), 'leaf', 'shallow')
    return s, 'CASSEROYA LAKE: blue-green shores, sand, long low bridges, islands each with one thing on it'
