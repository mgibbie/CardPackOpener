import hisui_plants as plants
import hisui_timber as timber
import paldea_city as city
import paldea_kita as kita
import ransei
import ransei_castle as castles
from build import Layer


def make(general):
    s = ransei.kingdom('Aurora', ransei.AURORA, (plants.fir, 'pines'), general, {'castle': castles.WHITE, 'house': castles.SLATE, 'straw': castles.STRAW})
    s.shown = '.db'
    ransei.ground(s, 'b', 'sand')
    ransei.rice(s)
    castles.put_rampart(s)
    castles.put_castle(s)
    castles.put_gatehouse(s)
    kita.houses_(s, 'farm')
    city.put_steps_out(s, 4, 'sand')
    castles.houses.put(s, 'house', '.wdw.', bank='house')
    castles.houses.put(s, 'shop', 'ooDw', bank='house')
    s.squeeze(3)
    castles.put(s, 'banner', 'well')
    s.thing('water wheel', [Layer(timber.wheel(), 'straw')], 1, grounds=('water',), on=False)
    castles.put(s, 'upturned boat', bank='straw')
    kita.put(s, 'stone lantern', 'bench', 'sign', 'bush', 'crate')
    plants.boulders(s, (0, 1, 2))
    return s, 'AURORA: the white castle with its wall and gates, houses under slate and straw, rice in water, rows of crops, pines'
