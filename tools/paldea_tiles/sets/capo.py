from build import Layer
from hisui import fresh, ground, quay, sea
from paldea import HOME, Paldea, land
import hisui_plants
import paldea_coast as coast
import paldea_houses as houses
import paldea_kit as kit
import paldea_plants as plants


def make(general):
    s = Paldea('gTileset_PaldeaCapo', HOME, {'house': houses.CREAM, 'pine': plants.bank(HOME, plants.PINE, 'd0a078 a46c4c 74483c 3c2830'),
                                             'palm': plants.bank(HOME, 'd0e878 90b84c 54883c 2c5038', 'd8b07c a87c54 785440 3c2c2c', 'ffffff f0a84c f08098')}, general)
    s.shown = '.#b'
    land(s, (plants.pine, 'umbrella pines'), water=False)
    s.letters['T']['trees'] = hisui_plants._grove(s, plants.pine(), 'pine', ',fd', 'lawn')
    fresh(s, edge=quay, bank_='rock')
    ground(s, 'b', 'sand')
    hisui_plants.species(s, 'P', plants.palm, 'palm', 'b', 'sand')
    s.letters['b']['joins'] += 'T'                                     # palms stand on the sand, not in a hole of it
    ground(s, '#', 'cobbles')
    sea(s)
    kit.fences(s)
    hisui_plants.fence(s, 'h', 'leaf', hisui_plants.hedge('p'), 'flowering hedge')
    houses.put(s, 'small house', '.dw.', chimney=3)
    houses.put(s, 'house', '.wdw.', chimney=0)
    houses.put(s, 'house with an upper floor', '.wd.', '.bw.', chimney=0)
    s.squeeze(3)
    s.thing('villa', [Layer(houses.villa(), 'house')], 2, door=(5, 6), on=False)
    s.squeeze(3)
    s.fitted('battle court', [Layer(coast.court(), 'kit')], walk={(x, y) for x in range(10) for y in range(6)}, on=0)
    way = {(x, y) for x in (1, 2, 3) for y in (0, 1)}
    under = lambda x, y: 'cobbles' if x in (1, 2, 3) else 'lawn'
    s.fitted('iron gate, shut', [Layer(coast.gate(), 'kit')], under, on=0)
    s.fitted('iron gate, open', [Layer(coast.gate(True), 'kit')], under, on=0, walk=way)
    for name, c, over in (('lamp', kit.lamp(), 1), ('sign', kit.sign(), 0), ('flower pot', kit.pot(), 0), ('bench', kit.bench(), 0), ('parasol', kit.parasol(), 1)):
        kit.put(s, name, c, over)
    s.squeeze(4)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    return s, 'CABO POCO and the beach below it'
