from build import Layer
from hisui import ground, sea
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import paldea_kit as kit
import paldea_plants as plants
import paldea_ruins as ruins
from paldea_west import DUSTY, SILVER, WEST


def make(general):
    s = Paldea('gTileset_PaldeaRedshore', WEST, {'plane': plants.bank(WEST, DUSTY), 'olive': plants.bank(WEST, SILVER)}, general)
    s.shown = '.b'
    land(s, (plants.plane, 'plane trees in autumn gold'), holds=True)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, plants.plane(), 'plane', ',fd', 'lawn')}
    hisui_plants.species(s, 'O', plants.olive, 'olive', ',fd')
    ground(s, 'b', 'sand')
    sea(s)
    hisui_kit.mouths(s)
    s.thing('old door', [Layer(ruins.door(), 'rock')], 0, door=(1, 2), on=True)
    s.squeeze(2)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(ruins.column('fallen'), 'rock')], 0, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    s.thing('agave', [Layer(plants.agave(), 'olive')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    hisui_plants.in_water(s, 'rock in the sea', hisui_plants.boulder(1), 'rock', 'sea')
    return s, 'the red coast of WEST PROVINCE, AREA ONE'
