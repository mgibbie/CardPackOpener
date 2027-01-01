from build import Layer
from hisui import FIELD, Hisui, but, country, ground, sea
import hisui_fields as fields
import hisui_kit as kit
import hisui_plants as plants

LEAVES = FIELD['leaf']
CAP = [*'f4b484 d87c50 a84c3c 6c3030 f8f0d8 d8c8a0 a08868 382c2c fffaf0'.split(), *LEAVES[9:]]
GOLD = [*LEAVES[:8], 'fff8d8', 'c87830', 'f8d040', *LEAVES[11:]]


def make(general):
    s = Hisui('gTileset_HisuiFieldshore', but(FIELD, leaf={11: 'e05860'}, way={9: 'e8c48c', 10: 'd8a868', 11: 'b07c4c', 12: '80583c'}), {'house': fields.WOOD, 'cap': CAP, 'gold': GOLD, 'dark': fields.DARK}, general)
    s.shown = '.bq'
    ground(s, 'b', 'sand')
    country(s)
    ground(s, 'q', 'gold', 'orange ground, fallen leaves of the berry trees')
    sea(s, flat_='')
    plants.small(s)
    s.squeeze(3)
    fields.dye(s, 'C', 'K', {'rock': 'dark'}, 'dark cliff, the outside of the ring round a lake')
    fields.dam(s)
    s.squeeze(3)
    fields.alone(s, 'lodge of the dam', [Layer(fields.lodge(), 'house')], 1, grounds=('dam',))
    s.squeeze(6)
    fields.alone(s, 'logs across the dam', [Layer(fields.thrown(), 'house')], 0, grounds=('dam',))
    s.thing('gnawed stump', [Layer(fields.gnawed_stump(), 'house')], 0)
    fields.alone(s, 'mushroom tall as a tree', [Layer(fields.great_mushroom(), 'cap')], 2, grounds=('gold',))
    fields.alone(s, 'tall mushroom', [Layer(fields.tall_mushroom(), 'cap')], 1, grounds=('gold',))
    for k in (0, 1):
        s.thing(('small mushrooms', 'more small mushrooms')[k], [Layer(fields.small_mushrooms(k), 'cap')], 0)
    fields.alone(s, 'fallen trunk', [Layer(fields.fallen_trunk(), 'leaf')], 1)
    rock, foam = fields.reef()
    s.fitted('reef', [Layer(foam, 'sea'), Layer(rock, 'rock')], lambda x, y: 'sea')
    fields.ore(s, 'fire ore', 'fire')
    fields.ore(s, 'water ore', 'water')
    s.squeeze(12)
    for name, bank in (('red', 'leaf'), ('yellow', 'gold')):
        s.thing('tree with %s berries' % name, [Layer(plants.fruit_tree('p'), bank)], 1)
    plants.boulders(s, (0, 1, 2))
    plants.in_water(s, 'reeds', plants.reeds(), wet='water')
    kit.put(s, 'sign', kit.sign(), 0)
    s.thing('bush', [Layer(plants.bush(), 'leaf')], 0)
    fields.alone(s, "guards' rope", [Layer(kit.guard_rope(), 'kit')], 0, grounds=('lawn', 'dam'))
    return s, 'the OBSIDIAN FIELDLANDS, their shores: beaches, mushrooms, the dam, the island'

