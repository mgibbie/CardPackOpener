from build import Layer
from paldea import Paldea, land
from paldea_north import BLOOM, PASTEL
import hisui_plants
import paldea_kit as kit
import paldea_plants as plants
import paldea_star as star


def make(general):
    s = Paldea('gTileset_PaldeaRuchbah', PASTEL, {'bloom': plants.bank(PASTEL, BLOOM), 'star': star.bank('ruchbah')}, general)
    s.shown = '.d'
    land(s)
    hisui_plants.trees(s, hisui_plants.oak, name='cherries in flower')
    hisui_plants.species(s, 'P', hisui_plants.oak)
    s.letters['T'] = {**s.letters['T'], 'trees': hisui_plants._grove(s, hisui_plants.cherry(), 'bloom', ',fd', 'lawn')}
    s.table['border'] = s.letters['T']['trees']['body']
    star.put(s)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2))
    return s, 'the camp of RUCHBAH SQUAD: pink tents round a small lake, cherries'
