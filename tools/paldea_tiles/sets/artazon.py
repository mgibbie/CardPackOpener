from build import Layer
from hisui import ground
from paldea import HOME, Paldea, land
import hisui_plants
import paldea_city as city
import paldea_coast as coast
import paldea_farm as farm
import paldea_garden as garden
import paldea_kit as kit
import paldea_plants as plants


def make(general):
    s = Paldea('gTileset_PaldeaArtazon', garden.stony(HOME), {'house': garden.ROSE_ROOF, 'green': garden.GREEN_ROOF, 'plane': plants.bank(HOME, 'c8dc78 8cb050 588844 345438'),
                                                            'blooms': plants.bank(HOME, 'c4e46c 84bc48 4c8c3c 2c5c34', 'd0a058 885830 603c28 38241c', 'c48cf0 f8c830 e85060')}, general)
    s.shown = '.#'
    land(s, (plants.plane, 'plane trees'))
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    ground(s, '#', 'paving')
    garden.beds(s, 'r', 'p', 'y', 'bed of red flowers', 'blooms')
    garden.beds(s, 'y', 'y', 'p', 'bed of yellow flowers', 'blooms')
    garden.beds(s, 'u', '*', 'y', 'bed of violet flowers', 'blooms')
    kit.fences(s)
    hisui_plants.fence(s, 'h', 'leaf', hisui_plants.hedge(), 'clipped hedge')
    farm.put_gym(s, 'y', 't')
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    garden.put_painted(s, 'painted house', '.wdw.')
    garden.put_painted(s, 'painted house with an upper floor', '.wd.', '.bw.', bank='green')
    garden.put_painted(s, 'green painted house', '.dw.', bank='green')
    s.squeeze(4)
    kit.put(s, 'great shell', garden.shell(), 3)
    kit.put(s, 'the arms', garden.arms(), 1)
    kit.put(s, 'the three rings', garden.rings(), 1)
    s.thing('sunflower', [Layer(farm.sunflower(), 'blooms')], 1, on=True)
    s.fitted('battle court', [Layer(coast.court(), 'kit')], walk={(x, y) for x in range(10) for y in range(6)}, on=0)
    for name, c, over in (('lamp', kit.lamp(), 1), ('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('parasol', kit.parasol('y', 't'), 1), ('flower pot', kit.pot(), 0)):
        kit.put(s, name, c, over)
    city.put_steps_out(s)
    s.squeeze(4)
    hisui_plants.in_water(s, 'lily pads', hisui_plants.pads(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1))
    return s, 'ARTAZON: white walls with painted flowers, beds in three colours, statues'
