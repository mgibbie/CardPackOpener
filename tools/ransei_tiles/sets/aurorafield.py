import hisui_kit
import hisui_plants as plants
import hisui_timber as timber
import paldea_city as city
import paldea_kita as kita
import ransei
import ransei_castle as castles
from build import Layer


def make(general):
    s = ransei.kingdom('AuroraField', ransei.AURORA, (plants.fir, 'pines'), general, {'castle': castles.WHITE, 'straw': castles.STRAW}, water=False, rocks=False)
    s.shown = '.d'
    ransei.ground(s, 'b', 'sand')
    hisui_kit.pasture(s)
    castles.put_rampart(s)
    castles.put_hall(s)
    city.put_steps_out(s, 4, 'sand')
    s.squeeze(3)
    castles.put(s, 'banner')
    s.thing('hay', [Layer(timber.haystack(), 'straw')], 1, on=True)
    kita.put(s, 'sign', 'bush', 'crate', 'scarecrow')
    plants.boulders(s, (0, 1, 2))
    return s, 'the hay field before AURORA\'s keep: mown grass, ploughed earth, log fences'
