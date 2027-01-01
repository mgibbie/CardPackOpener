from build import Layer
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import paldea_houses as houses
import paldea_kit as kit
import paldea_mine as mine
import paldea_plants as plants
import paldea_ruins as ruins


def make(general):
    s = Paldea('gTileset_PaldeaQuarry', mine.QUARRY, {'plane': plants.bank(mine.QUARRY, mine.LEAVES), 'mine': mine.MINE_COLOURS, 'house': mine.BRICK}, general)
    s.shown = '.d'
    land(s, (plants.plane, 'dusty planes'))
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    kit.put(s, 'CENTER', kit.centre(), 1)
    houses.put(s, 'brick house', '.wdw.', chimney=0)
    houses.put(s, 'small brick house', '.dw.')
    s.squeeze(3)
    ruins.put_bridge(s, 'causeway', 6, 'y', 5)
    mine.put_rails(s, 'earth')
    mine.put(s, 'pit-head wheel', mine.wheel(), 5)
    s.squeeze(3)
    mine.put(s, 'scaffold', mine.scaffold(), 4, on=True)
    s.squeeze(3)
    for name, c, over in (('truck of ore', mine.truck(), 1), ('truck of coal', mine.truck('c'), 1), ('spoil heap', mine.heap(), 1), ('coal heap', mine.heap('c', 5), 1), ('lantern', mine.lantern(), 1)):
        mine.put(s, name, c, over)
    s.thing('cave mouth', [Layer(hisui_kit.mouth(1), 'rock')], 0, door=(1, 1))
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'EAST PROVINCE, AREA THREE, and ZAPAPICO: tan quarry steps, scaffolds, rails, brick houses'
