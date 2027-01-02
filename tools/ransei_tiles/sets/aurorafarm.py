import hisui_kit
import hisui_plants as plants
import hisui_timber as timber
import paldea_kita as kita
import ransei
import ransei_castle as castles
from build import Layer
from hisui import waterfall


def make(general):
    s = ransei.kingdom('AuroraFarm', ransei.AURORA, (plants.fir, 'pines'), general, {'straw': castles.STRAW, 'barn': castles.BARN}, rocks=False)
    s.shown = '.d'
    ransei.ground(s, 'm', 'field')
    ransei.rice(s)
    ransei.crops(s)
    hisui_kit.pasture(s)
    plants.species(s, 'o', plants.oak, 'leaf')
    castles.houses.put(s, 'barn', 'wwDww', 'thatch', high=3, bank='barn')
    castles.houses.put(s, 'farm', '.dw.', 'thatch', bank='straw')
    s.squeeze(3)
    s.thing('hay', [Layer(timber.haystack(), 'straw')], 1, on=True)
    s.thing('scarecrow in armour', [Layer(castles.armour(), 'barn')], 1, on=True)
    kita.put(s, 'sign', 'bush', 'crate', 'radishes', 'bench')
    plants.boulders(s, (0, 1, 2))
    return s, 'the farms of AURORA: a red barn, rows of crops, rice in water, log fences, hay'
