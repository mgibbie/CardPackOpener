from build import Layer
from hisui import Hisui, cliff, country, ground, ledges, meet, sea, stairs
import hisui_coast as coast
import hisui_fields as fields
import hisui_kit as kit
import hisui_plants as plants
import hisui_shore as shore


def make(general):
    s = Hisui('gTileset_HisuiCoast', coast.HILLS, {'red': coast.RED, 'house': shore.DRIFT}, general)
    s.shown = '.db'
    ground(s, 'b', 'sand')
    country(s, rocks=False)
    sea(s)
    ground(s, 'm', 'floor', joins='CX')
    ground(s, 'q', 'gold', joins='CX')
    cliff(s, 'C', against='dmpb~w')
    stairs(s)
    ledges(s)
    s.letters['b']['joins'] += 'CKX'
    meet(s, 'd', 'b')
    coast.put_red(s)
    s.squeeze(8)
    s.thing('the great leaf tree', [Layer(coast.leaf_tree(), 'leaf')], 3)
    fields.alone(s, 'hut on the cliff', [Layer(shore.hut(), 'house')], 3, door=(1, 4), grounds=('gold',))
    s.squeeze(8)
    fields.camp(s, most=('open', 'tent', 'fire', 'bench', 'box', 'crate'))
    fields.alone(s, 'pot over a fire', [Layer(coast.pot(), 'kit')], 0, grounds=('gold',))
    fields.alone(s, 'old verse stone', [Layer(coast.verse_stone(), 'rock')], 1, grounds=('gold',))
    s.squeeze(8)
    fields.ore(s, 'thunder ore', 'thunder')
    fields.ore(s, 'fire ore', 'fire')
    s.squeeze(8)
    for ink, name in ('p', 'blue'), ('y', 'yellow'):
        s.thing('tree with %s berries' % name, [Layer(plants.fruit_tree(ink), 'leaf')], 1)
    s.squeeze(10)
    plants.boulders(s, (0, 1, 2))
    s.squeeze(10)
    s.thing('bush', [Layer(plants.bush(), 'leaf')], 0)
    for k in (0, 1):
        s.fitted(('stray red heath', 'little stray red heath')[k], [Layer(coast.stray(k), 'red')], walk={(0, 0)})
    kit.put(s, "guards' rope", kit.guard_rope())
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the COBALT COASTLANDS, their hills: cream cliffs over pale grass and the sea, red heath dying away, a yellow ridge with a hut and a pot, the great leaf tree'
