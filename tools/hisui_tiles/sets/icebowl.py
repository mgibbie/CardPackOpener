"""The bowl of ice and the warm pool behind it: the sleeper one takes for a hill, an altar of ice, glazed rock; snow that falls into steam, wet green grass."""
import hisui_frost as frost
import hisui_glacier as glacier
import hisui_heath as heath
import hisui_kit as kit
import hisui_plants as plants
import hisui_snow as snow
from build import Layer
from hisui import ICE, Hisui, but, country, ground


def make(general):
    wet = dict(zip((9, 10, 11, 12), ('88a868', '6c9058', '54784c', '3c5c40')))
    s = Hisui('gTileset_HisuiIcebowl', but(ICE, way=wet), {'ice': frost.ICE_COLOURS, 'icy': glacier.ICY, 'spring': glacier.SPRING_COLOURS}, general, without=('sand',))
    s.shown = '.dig'
    country(s, trees=False, water=False)
    ground(s, 'g', 'gold', 'wet green grass')
    glacier.warm_pool(s)
    glacier.ice_cliff(s, holds='', against='dm')
    glacier.snow_sheet(s)
    plants.trees(s, plants.snow_fir, name='firs under snow')
    s.squeeze(3)
    s.thing('the sleeper of the ice', [Layer(glacier.sleeper(), 'ice')], 2)
    s.thing('altar of ice', [Layer(glacier.ice_altar(), 'ice')], 1)
    s.thing('block of ice', [Layer(snow.slab(3, 3), 'ice')], 1)
    s.squeeze(3)
    s.thing('stone bench', [Layer(glacier.bench(), 'rock')], 0)
    plants.boulders(s, (0, 1, 2))
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the bowl of ice and the warm pool: the sleeper one takes for a hill, an altar of ice, snow that falls into steam, wet green grass'
