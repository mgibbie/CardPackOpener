"""The CORONET HIGHLANDS, their W and their spring: the camp roped into a crack of the mountain, the rock that hums, the pond like a hook in its green bowl."""
import hisui_coast as coast
import hisui_fields as fields
import hisui_high as high
import hisui_kit as kit
import hisui_plants as plants
from build import Layer
from canvas import Canvas
from hisui import HIGH, ROCK, Hisui, but, country, flip, ground, waterfall

GREEN = {9: 'b0d47c', 10: '94bc64', 11: '6c9a4c', 12: '4c7844'}


def make(general):
    s = Hisui('gTileset_HisuiHighlands', but(HIGH, way=GREEN), {}, general, without=('sand',))
    s.shown = 'm.gd'
    country(s, trees=False)
    ground(s, 'g', 'gold', 'lush grass of the spring', joins='p', more=True)
    plants.trees(s, plants.fir, name='firs')
    s.squeeze(2)
    waterfall(s, 2, 3)
    s.thing('rock that hums', [Layer(high.humming_rock(), 'rock')], 3)
    s.thing('rope on a tent, left', [Layer(flip(high.tent_ropes(1)), 'kit')], 2)
    s.thing('rope on a tent, right', [Layer(high.tent_ropes(1), 'kit')], 2)
    face = Canvas(64, 16, ROCK).paste(kit.rock_face(4, 2), 0, 0)
    s.fitted('ropes on the rock', [Layer(face, 'rock'), Layer(high.wall_ropes(4), 'kit')], on=0, note='takes the place of four tiles of the wall `C`, any row of it but the first and the last')
    s.things['ropes on the rock']['on'] = 1
    s.squeeze(3)
    fields.camp(s, 'white', ('open', 'tent', 'fire', 'bench', 'table', 'box', 'crate'))
    s.thing('cave mouth', [Layer(kit.mouth(1), 'rock')], 0, door=(1, 1))
    s.thing('cave mouth closed by fallen rock', [Layer(kit.mouth(1, 'fallen'), 'rock')], 0)
    s.squeeze(3)
    s.thing('old verse stone', [Layer(coast.verse_stone(), 'rock')], 1)
    kit.gates(s, 'f')
    kit.put(s, "guards' rope", kit.guard_rope(), 0)
    plants.boulders(s, (0, 1, 2))
    fields.ore(s, 'dusk and dawn ore', 'water')
    s.thing('tree with leaf stones', [Layer(plants.fruit_tree('y'), 'leaf')], 1)
    kit.put(s, 'lamp', kit.lamp(), 1)
    kit.put(s, 'sign', kit.sign(), 0)
    return s, 'the CORONET HIGHLANDS: the camp in the crack, the rock that hums, the hooked pond in its green bowl'
