import hisui_kit
import hisui_plants as plants
import hisui_timber as timber
import paldea_kita as kita
import ransei
import ransei_castle as castles
from build import Layer
from hisui import waterfall


def make(general):
    s = ransei.kingdom('PaddyRoad', ransei.AURORA, (plants.fir, 'pines'), general, {'straw': castles.STRAW, 'burnt': castles.BURNT, 'red': castles.RED})
    s.shown = '.d'
    ransei.ground(s, 'a', 'floor')
    ransei.rice(s)
    plants.species(s, 'u', plants.bare, 'leaf', grounds=',fda')
    ransei.plank_bridge(s, 5, 8, 'red bridge', 'red')
    s.squeeze(3)
    s.thing('hay', [Layer(timber.haystack(), 'straw')], 1, on=True)
    s.thing('tent', [Layer(hisui_kit.tent(), 'kit')], 1, on=True)
    s.thing('camp fire', [Layer(hisui_kit.camp_fire(), 'kit')], 0, on=True)
    castles.put(s, 'low banner', bank='burnt')
    kita.put(s, 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'the road from AURORA to IGNIS: rice and dykes, a bridge of red posts, ash and warm rock'
