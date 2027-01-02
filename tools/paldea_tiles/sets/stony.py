from build import Layer
import hisui
from paldea import HOME, Paldea, land
import hisui_kit
import hisui_plants
import paldea_farm as farm
import paldea_garden as garden
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaStony', garden.stony(HOME), {'plane': plants.bank(HOME, 'c8dc78 8cb050 588844 345438'), 'olive': plants.bank(HOME, plants.OLIVE), 'cypress': plants.bank(HOME, plants.CYPRESS)}, general)
    s.shown = '.d'
    land(s, (plants.plane, 'plane trees'), holds=True)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    hisui_plants.species(s, 'O', plants.olive, 'olive', ',fd')
    hisui_plants.small(s, plants.cypress, 'cypress', ',f', name='cypresses')
    farm.walls(s)
    hisui_kit.mouths(s)
    hisui.waterfall(s, 2, 4, 'high waterfall')
    ruins.put_bridge(s, 'broad stone bridge', 6, 'x', 4)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(2)
    kit.put(s, 'watch tower', farm.tower(), 4)
    s.thing('column', [Layer(ruins.column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(ruins.column('fallen'), 'rock')], 0, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    s.thing('agave', [Layer(plants.agave(), 'olive')], 0, on=True)
    hisui_plants.in_water(s, 'reeds', hisui_plants.reeds(), 'leaf', 'water')
    hisui_plants.in_water(s, 'lily pads', hisui_plants.pads(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'SOUTH PROVINCE, AREA THREE: stony green steps, red cliffs full of holes, old columns'
