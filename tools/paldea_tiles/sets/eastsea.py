from build import Layer
from hisui import ground, sea
from paldea import Paldea, land
import hisui_plants
import paldea_kit as kit
import paldea_plants as plants
from paldea_east import EAST
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaEastsea', EAST, {'palm': plants.bank(EAST, 'c8f088 80c070 3c8868 1c5448', 'd8b07c a87c54 785440 3c2c2c', 'ffffff f0a84c f08098')}, general)
    s.shown = '.b'
    land(s, water=False, holds=True)
    ground(s, 'b', 'sand')
    sea(s)
    hisui_plants.trees(s, hisui_plants.oak, name='palms')
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.palm(), 'palm', ',fd', 'lawn')}
    hisui_plants.species(s, 'P', plants.palm, 'palm', 'b', 'sand')
    s.letters['b']['joins'] += 'T'
    s.squeeze(3)
    s.thing('column', [Layer(ruins.column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(ruins.column('fallen'), 'rock')], 0, on=True)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    kit.put(s, 'sign', kit.sign(), 0)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    return s, 'the E sea: palms, and columns of something that sank'
