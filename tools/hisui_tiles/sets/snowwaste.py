"""The white waste: slabs of ice like ramps to nowhere, a tower of ice, ribs the wind made, trees split like splinters, black ore."""
import hisui_fields as fields
import hisui_frost as frost
import hisui_kit as kit
import hisui_plants as plants
import hisui_snow as snow
from build import Layer
from hisui import ICE, Hisui, country, flip


def make(general):
    s = Hisui('gTileset_HisuiSnowwaste', ICE, {'ice': frost.ICE_COLOURS}, general, without=('sand', 'sea'))
    s.shown = '.d'
    country(s, trees=False, water=False)
    snow.ribs(s)
    snow.put_dunes(s)
    plants.trees(s, plants.snow_fir, name='firs under snow')
    s.squeeze(3)
    s.thing('tower of ice', [Layer(snow.tower(), 'ice')], 7)
    s.thing('slab of ice, to the right', [Layer(snow.slab(), 'ice')], 2)
    s.thing('slab of ice, to the left', [Layer(flip(snow.slab()), 'ice')], 2)
    s.thing('small slab of ice', [Layer(snow.slab(3, 3), 'ice')], 1)
    s.squeeze(3)
    s.thing('split tree', [Layer(snow.split_tree(), 'leaf')], 1)
    s.thing('split tree, lying down the hill', [Layer(snow.fallen_split(), 'leaf')], 0)
    s.thing('what the avalanche left', [Layer(snow.slide(), 'leaf')], 1)
    s.thing('heap of fallen snow', [Layer(snow.slide(3), 'leaf')], 1)
    s.squeeze(3)
    s.thing('wall of black ore', [Layer(snow.black_ore(), 'rock')], 0)
    s.thing('cave mouth', [Layer(kit.mouth(), 'rock')], 0, door=(1, 1))
    s.squeeze(4)
    fields.ore(s, 'ore of the north', 'thunder')
    plants.boulders(s, (0, 1, 2))
    return s, 'the white waste: slabs of ice like ramps to nowhere, a tower of ice, trees split like splinters, black ore'
