"""The snowfields where people still walk: firs bowed under their snow, tents hung with furs and orange lamps, footprints far too big, a cleft in the wall."""
import hisui_fields as fields
import hisui_frost as frost
import hisui_kit as kit
import hisui_plants as plants
import hisui_snow as snow
from build import Layer
from hisui import ICE, Hisui, country, flip


def make(general):
    s = Hisui('gTileset_HisuiSnowfield', ICE, {'ice': frost.ICE_COLOURS}, general, without=('sand', 'sea'))
    s.shown = '.d'
    country(s, trees=False, water=False)
    plants.trees(s, plants.snow_fir, name='firs under snow')
    plants.species(s, 'R', snow.bowed_fir, 'leaf')
    plants.species(s, 'L', lambda: flip(snow.bowed_fir()), 'leaf')
    plants.species(s, 'P', plants.fir, 'leaf')
    s.squeeze(3)
    walk = {(x, y) for x in range(3) for y in range(3)}
    s.fitted('footprint far too big', [Layer(snow.giant_print(), 'leaf')], lambda x, y: 'lawn', walk=walk, on=1)
    s.thing('cleft in the wall', [Layer(snow.crevice(), 'rock')], 0, door=(1, 2))
    kit.camp(s, 'furs')
    kit.put(s, 'lamp', kit.lamp(), 1)
    s.squeeze(3)
    s.thing('block of ice', [Layer(snow.slab(3, 3), 'ice')], 1)
    s.thing('heap of fallen snow', [Layer(snow.slide(3), 'leaf')], 1)
    for name, ink in (('tree with yellow berries', 'y'), ('tree with blue berries', 'p')):
        s.thing(name, [Layer(plants.fruit_tree(ink), 'leaf')], 1)
    s.squeeze(4)
    plants.boulders(s, (0, 1, 2))
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the snowfields: firs bowed under their snow, tents hung with furs and orange lamps, footprints far too big, a cleft in the wall'
