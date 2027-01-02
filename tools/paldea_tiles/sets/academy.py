from build import Layer
from hisui import fresh, ground, quay
from paldea import HOME, Paldea, land
import hisui_kit
import hisui_plants
import paldea_academy as great
import paldea_city as city
import paldea_coast as coast
import paldea_kit as kit
import paldea_plants as plants

LOOK = great.crater(HOME)


def make(general):
    s = Paldea('gTileset_PaldeaAcademy', LOOK, {'house': city.HONEY, 'plane': plants.bank(HOME, 'd0e878 94c050 5c9440 34603a')}, general)
    s.shown = '.#'
    land(s, water=False, holds=True)
    hisui_plants.trees(s, plants.plane, name='plane trees')
    s.letters['T']['trees'] = hisui_plants._grove(s, plants.plane(), 'plane', ',f', 'lawn')
    fresh(s, edge=quay, bank_='rock')
    ground(s, '#', 'paving')
    city.put_rails(s)
    hisui_plants.fence(s, 'h', 'leaf', hisui_plants.hedge('p'), 'flowering hedge')
    a, b = great.academy()
    great.grand(s, 'the ACADEMY', [Layer(a, 'house'), Layer(b, 'kit')], 5, (7, 12))
    city.put_steps_out(s)
    s.fitted('battle court', [Layer(coast.court(), 'kit')], walk={(x, y) for x in range(10) for y in range(6)}, on=0)
    for name, c, over in (('lamp', kit.lamp(), 1), ('sign', kit.sign(), 0), ('flower pot', kit.pot(), 0), ('bench', kit.bench(), 0), ('parasol', kit.parasol(), 1), ('orange tree in a tub', city.tub(), 1), ('red banner', city.banner(), 2), ('blue banner', city.banner('c', 'C'), 2)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.in_water(s, 'lily pads', hisui_plants.pads(), 'leaf', 'water')
    hisui_plants.boulders(s, (0, 1))
    return s, 'the ACADEMY under the red wall of the crater'
