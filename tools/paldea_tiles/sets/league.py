from build import Layer
from hisui import ground
from paldea import HOME, Paldea, land
import hisui_kit
import hisui_plants
import paldea_academy as great
import paldea_city as city
import paldea_kit as kit
import paldea_plants as plants


def make(general):
    s = Paldea('gTileset_PaldeaLeague', great.crater(HOME), {'cypress': plants.bank(HOME, plants.CYPRESS), 'plane': plants.bank(HOME, 'd0e878 94c050 5c9440 34603a')}, general)
    s.shown = '.#'
    land(s, (plants.plane, 'plane trees'), holds=True)
    s.letters['T']['trees'] = hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')
    hisui_plants.small(s, plants.cypress, 'cypress', ',f', name='cypresses')
    ground(s, '#', 'paving')
    city.put_rails(s)
    hisui_plants.fence(s, 'h', 'leaf', hisui_plants.hedge(), 'clipped hedge')
    great.grand(s, 'the LEAGUE', [Layer(great.league(), 'kit')], 3, (6, 8))
    s.squeeze(3)
    kit.put(s, 'CENTER', kit.centre(), 1)
    city.put_steps_out(s)
    s.thing('cave mouth', [Layer(hisui_kit.mouth(1), 'rock')], 0, door=(1, 1))
    for name, c, over in (('lamp', kit.lamp(), 1), ('sign', kit.sign(), 0), ('bench', kit.bench(), 0), ('red banner', city.banner(), 2), ('blue banner', city.banner('c', 'C'), 2)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.in_water(s, 'lily pads', hisui_plants.pads(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'the shelf of the LEAGUE: white paving, clipped hedges, cypresses, the red wall behind'
