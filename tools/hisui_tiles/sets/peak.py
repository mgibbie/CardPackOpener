"""Where the mountain ends and the snow begins: violet rock under snow, thin firs, the last grass, sky on both sides of one path, the thundercloud."""
import hisui_frost as frost
import hisui_high as high
import hisui_kit as kit
import hisui_plants as plants
import hisui_plaza as plaza
import hisui_sky as sky
from build import Layer
from hisui import HIGH, ICE, Hisui, but, country, ground

ROCKS = {**{k: HIGH['rock'][k - 1] for k in range(8, 15)}, 6: 'f0f5fd', 7: 'dae5f6'}


def make(general):
    grass = dict(zip((9, 10, 11, 12), HIGH['leaf'][11:]))
    s = Hisui('gTileset_HisuiPeak', but(ICE, rock=ROCKS, way=grass), {'view': sky.VIEW_COLOURS}, general, without=('sand', 'sea'))
    s.shown = '.gd'
    country(s, trees=False, water=False)
    ground(s, 'g', 'gold', 'the last grass')
    plaza.white_stairs(s)
    plants.trees(s, plants.fir, name='firs')
    plants.species(s, 'R', plants.snow_fir, 'leaf')
    s.squeeze(3)
    sky.put_sky(s)
    for name, c, note in (('the land far below', sky.land_and_cloud(), 'on the sky `O`, sky on every side of it, three rows or more above'), ('rift in the sky', sky.tear(5), 'on the sky `O`')):
        s.fitted(name, [Layer(c, 'view')], lambda x, y: 'sky', walk=(), on=0, note=note)
        s.things[name]['on'] = 1
    sky.put_clouds(s, (0,))
    s.squeeze(3)
    s.thing('thundercloud in the gap', [Layer(sky.thunder(), 'view')], 3)
    s.squeeze(3)
    s.thing('old door', [Layer(high.stone_door(), 'rock')], 0, door=(2, 2))
    s.thing('old door shut by a slab', [Layer(high.stone_door('slab'), 'rock')], 0)
    plants.boulders(s, (0, 1, 2))
    s.squeeze(4)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'where the snow begins: violet rock under snow, the last grass, the land far below, the rift, the thundercloud in the gap'
