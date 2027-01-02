from build import Layer
from hisui import ground, sea
from paldea import Paldea, land
import paldea_north as north
from paldea_north import BAMBOO, GOLD
import hisui_plants
import paldea_kit as kit
import paldea_plants as plants
import paldea_star as star


def make(general):
    s = Paldea('gTileset_PaldeaCaph', BAMBOO, {'cane': plants.bank(BAMBOO, GOLD), 'star': star.bank('caph')}, general)
    s.shown = '.d'
    land(s, holds=True)
    hisui_plants.trees(s, hisui_plants.oak, name='oaks')
    s.letters['T'] = {**s.letters['T'], 'name': 'golden bamboo', 'trees': hisui_plants._grove(s, north.bamboo(), 'cane', ',fd', 'lawn')}
    s.table['border'] = s.letters['T']['trees']['body']
    star.put(s)
    s.thing('fire barrel', [Layer(star.fire(), 'star')], 1, on=True)
    s.squeeze(3)
    s.thing('rock spire', [Layer(north.spire(), 'rock')], 4, on=True)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'the camp of CAPH SQUAD: dust tents, red light, a ring, on a cape of tan rock'
