"""The third lake, half of it ice: open water that ends at a sheet of ice with floes before it, the isle under snow with its smooth wall, a fall eight steps high."""
import hisui_acuity as acuity
import hisui_fields as fields
import hisui_frost as frost
import hisui_glacier as glacier
import hisui_heights as heights
import hisui_kit as kit
import hisui_lake as lake
import hisui_plants as plants
import hisui_snow as snow
from build import Layer
from hisui import ICE, Hisui, country


def make(general):
    s = Hisui('gTileset_HisuiSnowlake', ICE, {}, general, without=('sand',))
    s = Hisui('gTileset_HisuiSnowlake', ICE, {'ice': frost.ICE_COLOURS, 'deep': lake.deeper(s.colours['sea'])}, general, without=('sand',))
    s.shown = '.d'
    country(s, trees=False)
    plants.trees(s, plants.snow_fir, name='firs under snow')
    lake.lake(s)
    glacier.snow_sheet(s)
    acuity.ice_edge(s)
    s.squeeze(3)
    for name, open_ in (('rock of the isle, its wall smooth and shut', False), ('rock of the isle, open', True)):
        s.fitted(name, [Layer(lake.dome(open_), 'rock')], over={(x, 0) for x in range(7)}, door=(3, 4) if open_ else None)
    s.squeeze(3)
    heights.put_broad_fall(s, 6, 8, 'rock', 'great fall, eight steps high (~)')
    s.squeeze(3)
    s.thing('cave mouth', [Layer(kit.mouth(1), 'rock')], 0, door=(1, 1))
    s.thing('cave mouth behind fallen rock', [Layer(kit.mouth(1, 'fallen'), 'rock')], 0)
    acuity.put_floes(s)
    s.thing('block of ice', [Layer(snow.slab(3, 3), 'ice')], 1)
    s.squeeze(4)
    fields.ore(s, 'ore of the dusk', 'water')
    plants.boulders(s, (0, 1, 2))
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the lake that is half ice, floes before the edge, the isle under snow, a fall eight steps high'
