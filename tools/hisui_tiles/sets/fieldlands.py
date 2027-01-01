from build import Layer
from hisui import FIELD, Hisui, but, country, ground, waterfall
import hisui_fields as fields
import hisui_kit as kit
import hisui_plants as plants
import hisui_timber as timber

LEAVES = FIELD['leaf']


def flowers(*three):
    """the leaf bank with three other flower inks"""
    return [*LEAVES[:8], *three, *LEAVES[11:]]


def make(general):
    s = Hisui('gTileset_HisuiFieldlands', but(FIELD, leaf={11: 'e05860'}), {'house': fields.WOOD, 'blue': flowers('e4d8ff', 'f8e070', '6c84e4'), 'gold': flowers('fff8d8', 'c87830', 'f4c840'),

                                                    'rose': flowers('fff0f4', 'f8e070', 'f094c0'), 'dark': fields.DARK}, general, without=('sand',))
    s.shown = '.d'
    country(s)
    plants.species(s, 'W', plants.birch)
    plants.small(s, plants.slim_fir, name='slim firs')
    s.squeeze(3)
    fields.dye(s, 'C', 'K', {'rock': 'dark'}, 'dark cliff, the outside of the ring round a lake')
    timber.put_stockade(s, wet='water')
    fields.put_log_wall(s)
    fields.flower_bed(s, '0', 'bed of dry flower heads', False)
    for c, name, bank in (('1', 'red', 'leaf'), ('2', 'blue', 'blue'), ('3', 'yellow', 'gold'), ('4', 'pink', 'rose')):
        fields.flower_bed(s, c, 'bed of %s flowers in full bloom' % name, True, bank)
    cells = {(x, y): 3 for x in range(3) for y in range(6)}
    s.fitted('rope bridge', [Layer(fields.rope_bridge(), 'house')], lambda x, y: 'earth' if y in (0, 5) else 'water', walk=cells, high=cells)
    s.thing('tent with two antlers', [Layer(fields.antler_tent(), 'kit')], 2, door=(1, 3))
    kit.put(s, 'torch', kit.torch(), 1)
    s.squeeze(3)
    fields.camp(s, most=('open', 'tent', 'fire', 'bench', 'table', 'crate'))
    s.squeeze(3)
    for name, bank in (('red', 'leaf'), ('blue', 'blue'), ('yellow', 'gold'), ('pink', 'rose')):
        s.thing('tree with %s berries' % name, [Layer(plants.fruit_tree('p'), bank)], 1, on=False)
    plants.boulders(s, (0, 1, 2))
    for k in (0, 1):
        plants.in_water(s, ('reeds', 'more reeds')[k], plants.reeds(k), wet='water')
    kit.put(s, 'sign', kit.sign(), 0)
    s.thing('bush', [Layer(plants.bush(), 'leaf')], 0)
    s.squeeze(5)
    kit.gates(s, 'rl')
    waterfall(s, 3, 2, 'low waterfall')                                # the small steps of the river by the camp
    s.squeeze(5)
    return s, 'the OBSIDIAN FIELDLANDS, their W and middle'
