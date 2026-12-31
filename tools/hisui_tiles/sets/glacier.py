"""The glacier: walls of clear ice nobody can climb, the fall that stopped in the middle of falling, giant steps, a pool under a great fall, old ice with deep cracks."""
import hisui_fields as fields
import hisui_frost as frost
import hisui_glacier as glacier
import hisui_heights as heights
import hisui_kit as kit
import hisui_plants as plants
import hisui_sky as sky
import hisui_snow as snow
from build import Layer
from hisui import ICE, Hisui, but, country


def make(general):
    s = Hisui('gTileset_HisuiGlacier', but(ICE, rock={6: 'f0f5fd', 7: 'dae5f6'}), {'ice': frost.ICE_COLOURS, 'icy': glacier.ICY, 'view': glacier.WHITE_LAND}, general, without=('sand',))
    s.shown = '.d'
    country(s, trees=False)
    glacier.ice_cliff(s, holds='', against='dmp')
    glacier.snow_sheet(s)
    plants.trees(s, plants.snow_fir, name='firs under snow')
    s.squeeze(3)
    s.fitted('frozen fall', [Layer(glacier.frozen_fall(), 'ice')], lambda x, y: 'lawn', walk=(), on=0, note='its foot on `.` or `i`, its upper six rows over `K`')
    s.things['frozen fall']['on'] = 1
    heights.put_broad_fall(s, 6, 4, 'icy', 'great fall (~)')
    for k, name in enumerate(('upright edge of a block, left', 'upright edge of a block, right')):
        s.thing(name, [Layer(glacier.corner(k == 1), 'icy')], 0, note='the end column of the last seven rows of `K`')
    s.squeeze(3)
    sky.put_sky(s)
    s.fitted('the white land far below', [Layer(sky.land_and_cloud(), 'view')], lambda x, y: 'sky', walk=(), on=0, note='on the sky `O`, sky on every side of it')
    s.things['the white land far below']['on'] = 1
    s.squeeze(3)
    s.thing('block of ice', [Layer(snow.slab(3, 3), 'ice')], 1)
    for k, name in enumerate(('long crack in the ice', 'crack in the ice')):
        s.thing(name, [Layer(glacier.crack(k), 'ice')], 0)
    s.squeeze(4)
    s.thing('cave mouth', [Layer(kit.mouth(), 'rock')], 0, door=(1, 1))
    s.thing('cave mouth in the ice', [Layer(kit.mouth(), 'icy')], 0, door=(1, 1), note='in the last two rows of `K`')
    s.thing('cave mouth, frozen shut', [Layer(glacier.broken_mouth()[0], 'rock'), Layer(glacier.broken_mouth()[1], 'ice')], 0)
    s.squeeze(4)
    fields.ore(s, 'ore of the north', 'thunder')
    plants.boulders(s, (1, 2))
    return s, 'the glacier: walls of clear ice, the fall that stopped in the middle of falling, a pool under a great fall, old ice with deep cracks'
