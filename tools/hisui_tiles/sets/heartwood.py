from build import Layer
from hisui import FIELD, Hisui, but, country, ground
import hisui_borders as borders
import hisui_fields as fields
import hisui_heights as heights
import hisui_kit as kit
import hisui_plants as plants
import hisui_wood as wood


def make(general):
    s = Hisui('gTileset_HisuiHeartwood', but(FIELD, leaf=wood.DEEP, rock={6: '8cb04c', 7: '587c38'}), {'night': wood.NIGHT, 'open': wood.OPEN, 'bark': wood.BARK_COLOURS, 'dark': fields.DARK, 'mire': borders.mire()}, general, without=('sand',))
    s.shown = '.d'
    country(s)
    borders.red_earth(s)
    ground(s, 'o', 'open')
    wood.black_water(s)
    s.squeeze(3)
    fields.dye(s, 'C', 'K', {'rock': 'dark'}, 'dark rock grown green')
    wood.put_mighty(s, 'great tree', 7, 5, True)
    wood.put_mighty(s, 'mighty tree', 2, 2)
    s.squeeze(3)
    s.thing('root', [Layer(wood.roots(), 'bark')], 0)
    wood.put_posts(s)
    c = wood.pool_of_light()
    s.fitted('pool of light', [Layer(c, 'open')], walk={(x, y) for x in range(3) for y in range(2)})
    s.thing('MOSS ROCK', [Layer(wood.moss_rock(), 'rock')], 1)
    kit.put(s, 'torch', kit.torch(), 1)
    s.thing('old column', [Layer(heights.column(3), 'rock')], 2)
    s.thing('broken column', [Layer(heights.column(2, 'broken'), 'rock')], 1)
    kit.gates(s, 'f')
    s.squeeze(4)
    s.thing('wall of wax', [Layer(wood.hive_mouth(False), 'kit')], 0)
    s.thing('mouth of the hive', [Layer(wood.hive_mouth(), 'kit')], 0, door=(1, 2))
    s.squeeze(5)
    fields.ore(s, 'fire ore', 'fire')
    fields.ore(s, 'thunder ore', 'thunder')
    s.thing('tree with yellow berries', [Layer(plants.fruit_tree('y'), 'leaf')], 1)
    s.squeeze(6)
    plants.boulders(s, (0, 1, 2), moss=True)
    s.thing('bush', [Layer(plants.bush(), 'leaf')], 0)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the OBSIDIAN FIELDLANDS, their woods: mighty trunks, black pools, light on the moss, the great tree'
