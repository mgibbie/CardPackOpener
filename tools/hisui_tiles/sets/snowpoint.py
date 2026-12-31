"""The end of the land: the temple of dark blue stone under snow, its porch with the only door, two pillars with old marks, a shelf with berry trees."""
import hisui_fields as fields
import hisui_kit as kit
import hisui_plants as plants
import hisui_snowpoint as temple
from build import Layer
from hisui import ICE, Hisui, country


def make(general):
    s = Hisui('gTileset_HisuiSnowpoint', ICE, {'blue': temple.BLUE}, general, without=('sand',))
    s.shown = '.db'
    country(s, trees=False, water=False)
    temple.forecourt(s)
    plants.trees(s, plants.snow_fir, name='firs under snow')
    s.squeeze(3)
    temple.put_temple(s)
    s.squeeze(3)
    s.thing('pillar with old marks', [Layer(temple.pillar(), 'blue')], 4)
    s.thing('broken pillar with an old mark', [Layer(temple.pillar(True), 'blue')], 2)
    s.squeeze(4)
    s.thing('tree with golden berries', [Layer(plants.fruit_tree('y'), 'leaf')], 1)
    s.thing('tree with blue berries', [Layer(plants.fruit_tree('p'), 'leaf')], 1)
    fields.ore(s, 'ore of the dusk', 'water')
    plants.boulders(s, (0, 1, 2))
    kit.put(s, 'lamp (~)', kit.lamp(), 1)
    kit.put(s, 'crate', kit.crate(), 0)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the temple at the end of the land: a dark blue front under snow with one door, pillars with old marks, a shelf with berry trees'
