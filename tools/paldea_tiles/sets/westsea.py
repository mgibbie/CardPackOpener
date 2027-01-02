from build import Layer
from hisui import ground, sea
from paldea import Paldea, land
import hisui_plants
import paldea_kit as kit
import paldea_plants as plants
from paldea_sand import WIND
import paldea_north as north


def make(general):
    s = Paldea('gTileset_PaldeaWestsea', WIND, {'pine': plants.bank(WIND, '84c060 4c9454 2c6c50 1c4844')}, general)
    s.shown = '.b'
    land(s, water=False, holds=True)
    ground(s, 'b', 'sand')
    sea(s)
    hisui_plants.trees(s, hisui_plants.oak, name='umbrella pines')
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.pine(), 'pine', ',fd', 'lawn')}
    s.table['border'] = s.letters['T']['trees']['body']
    s.squeeze(3)
    s.thing('sea stack', [Layer(north.spire(), 'rock')], 4, on=True)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    kit.put(s, 'sign', kit.sign(), 0)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    return s, 'the W sea: windy islands with umbrella pines, tall stacks of rock'
