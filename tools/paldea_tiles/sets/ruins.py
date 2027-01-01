from build import Layer
from hisui import ground, sea
from paldea import HOME, Paldea, land
import hisui_plants
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaRuins', HOME, {'plane': plants.bank(HOME, 'd0e878 94c050 5c9440 34603a'), 'olive': plants.bank(HOME, plants.OLIVE), 'cypress': plants.bank(HOME, plants.CYPRESS)}, general)
    s.shown = '.#d'
    land(s, (plants.plane, 'plane trees'))
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    hisui_plants.species(s, 'O', plants.olive, 'olive', ',fd')
    hisui_plants.small(s, plants.cypress, 'cypress', ',f', name='cypresses')
    ground(s, 'b', 'sand')
    ground(s, '#', 'paving', 'old paving')
    sea(s)
    ruins.put(s)
    way = {(1, 3), (2, 3), (1, 2), (2, 2)}
    s.fitted('old arch', [Layer(ruins.arch(), 'rock')], lambda x, y: 'paving' if y == 3 else 'lawn', walk=way, over={(x, y) for x in range(4) for y in (0, 1)} | {(1, 2), (2, 2)}, on=0)
    s.thing('old door', [Layer(ruins.door(), 'rock')], 0, door=(1, 2), on=True)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    s.thing('agave', [Layer(plants.agave(), 'olive')], 0, on=True)
    kit.put(s, 'sign', kit.sign(), 0)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    return s, 'the ruins by the river mouth: columns, an arch, a sunken court with the old door'
