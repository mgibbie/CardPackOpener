"""The crag with the heart: a round rock between two thin falls, a horseshoe of firs bowed under snow, mushrooms at their feet, a lake, a pond with reeds."""
import hisui_fields as fields
import hisui_kit as kit
import hisui_plants as plants
import hisui_snow as snow
from build import Layer
from hisui import ICE, Hisui, country, flip
from hisui_acuity import put_heart

CAP = [*'f4b484 d87c50 a84c3c 6c3030 f8f0d8 d8c8a0 a08868 382c2c ffffff'.split(), *ICE['leaf'][9:]]


def make(general):
    s = Hisui('gTileset_HisuiSnowcrag', ICE, {'cap': CAP}, general, without=('sand',))
    s.shown = '.d'
    country(s, trees=False)
    plants.trees(s, plants.snow_fir, name='firs under snow')
    plants.species(s, 'R', snow.bowed_fir, 'leaf')
    plants.species(s, 'L', lambda: flip(snow.bowed_fir()), 'leaf')
    plants.species(s, 'P', plants.fir, 'leaf')
    s.squeeze(3)
    put_heart(s)
    s.squeeze(3)
    s.thing('cave mouth', [Layer(kit.mouth(1), 'rock')], 0, door=(1, 1))
    for k in (0, 1):
        s.thing(('small mushrooms', 'more small mushrooms')[k], [Layer(fields.small_mushrooms(k), 'cap')], 0)
    s.thing('trunk under snow', [Layer(fields.fallen_trunk(), 'leaf')], 0)
    s.thing('tall mushroom', [Layer(fields.tall_mushroom(), 'cap')], 1)
    for k in (0, 1):
        plants.in_water(s, ('reeds', 'more reeds')[k], plants.reeds(k), wet='water')
    s.squeeze(4)
    fields.ore(s, 'ore of the dusk', 'water')
    plants.boulders(s, (0, 1, 2))
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the crag with the heart: a round rock between two thin falls, firs bowed under snow, mushrooms, a lake and a pond'
