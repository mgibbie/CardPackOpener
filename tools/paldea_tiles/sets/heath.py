from build import Layer
import hisui
from hisui import ground, sea
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import paldea_garden as garden
import paldea_heath as heath
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaHeath', heath.HEATH, {'pine': plants.bank(heath.HEATH, 'a4b85c 6c8c48 44643c 2c4434', 'c8a078 9c6c50 6c4840 382828'), 'heather': plants.bank(heath.HEATH, *heath.HEATHER)}, general)
    s.shown = '.db'
    land(s, (plants.pine, 'umbrella pines'), holds=True)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.pine(), 'pine', ',fd', 'lawn')}
    garden.beds(s, 'e', '*', 'p', 'heather', 'heather')
    ground(s, 'b', 'sand')
    sea(s)
    kit.fences(s)
    hisui_kit.mouths(s)
    hisui.waterfall(s, 2, 4, 'high waterfall')
    s.squeeze(2)
    ruins.put_bridge(s, 'stone bridge', 6, 'x', 3)
    s.thing('the leaning tower', [Layer(heath.leaning(), 'rock'), Layer(heath.drips(), 'sea')], 6, grounds=('water',), on=True)
    s.squeeze(3)
    s.thing('column', [Layer(ruins.column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(ruins.column('fallen'), 'rock')], 0, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.in_water(s, 'reeds', hisui_plants.reeds(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    return s, 'SOUTH PROVINCE, AREA SIX: white rock, brown turf, purple heather, a tower that leans out of a lake'
