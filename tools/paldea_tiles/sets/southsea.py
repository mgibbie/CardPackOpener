from build import Layer
from hisui import ground, sea
from paldea import Paldea, land
import hisui_plants
import paldea_kit as kit
import paldea_plants as plants
from paldea import HOME
import paldea_sand as sands


def make(general):
    s = Paldea('gTileset_PaldeaSouthsea', HOME, {'palm': plants.bank(HOME, 'd0e878 90b84c 54883c 2c5038', 'd8b07c a87c54 785440 3c2c2c', 'ffffff f0a84c f08098')}, general)
    s.shown = '.b'
    land(s, water=False, holds=True)
    ground(s, 'b', 'sand')
    sea(s)
    hisui_plants.trees(s, hisui_plants.oak, name='palms')
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.palm(), 'palm', ',fd', 'lawn')}
    hisui_plants.species(s, 'P', plants.palm, 'palm', 'b', 'sand')
    s.letters['b']['joins'] += 'T'
    s.squeeze(3)
    kit.put(s, 'red boat', sands.boat('r', 'q'), 0)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    kit.put(s, 'sign', kit.sign(), 0)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    return s, 'the S sea: warm sand, palms, a boat pulled ashore'
