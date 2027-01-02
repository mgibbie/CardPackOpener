from build import Layer
from paldea import Paldea, land
import hisui_kit
import hisui_plants
import paldea_farm as farm
import paldea_kit as kit
import paldea_ruins as ruins
import paldea_sand as sand
from paldea_sand import SAND


def make(general):
    s = Paldea('gTileset_PaldeaAsado', SAND, {}, general)
    s.shown = '.d'
    land(s, water=False, holds=True)
    s.letters['.']['name'] = 'deep sand'
    hisui_plants.trees(s, sand.cactus, name='great cacti')
    hisui_kit.mouths(s)
    kit.put(s, 'CENTER', kit.centre(), 1)
    s.squeeze(3)
    kit.put(s, 'watch tower', farm.tower(), 4)
    s.squeeze(3)
    s.thing('column', [Layer(ruins.column(), 'rock')], 2, on=True)
    s.thing('broken column', [Layer(ruins.column('broken'), 'rock')], 1, on=True)
    s.thing('fallen column', [Layer(ruins.column('fallen'), 'rock')], 0, on=True)
    s.thing('stone arch', [Layer(ruins.arch(), 'rock')], 2, on=True)
    s.squeeze(3)
    kit.put(s, 'bones', sand.bones(), 0)
    for name, c, over in (('sign', kit.sign(), 0), ('bench', kit.bench(), 0)):
        kit.put(s, name, c, over)
    s.thing('round cactus', [Layer(sand.barrel_cactus(), 'leaf')], 0, on=True)
    s.thing('dry bush', [Layer(hisui_plants.bush(), 'leaf')], 0, on=True)
    hisui_plants.boulders(s, (0, 1, 2, 3))
    return s, 'the ASADO DESERT: pale sand, islands of red rock, great cacti, ruins and ribs'
