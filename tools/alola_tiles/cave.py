"""AlolaCave: warm brown rock under moss: Verdant Cavern and its den, the cave in Lush Jungle."""
from build import Layer
import cave_things as t
from caves import beam, cave, green, lay, light, lit, trial
from temples import TAPU

RAMP = 'f4e4ac dcbc84 bc9468 96704c 744e40 543838 382430'


def make(general):
    s = cave('Cave', general, RAMP, banks={'lit': lit(RAMP), 'green': t.GREEN, 'stone': TAPU['yellow']})
    light(s)
    beam(s)
    trial(s)
    green(s)
    lay(s, 'hole in the roof', Layer(t.roof_hole(), 'green'), ['flat'] * 4, on='C')
    lay(s, 'roots', Layer(t.roots(), 'green'), ['flat', 'flat', 'face', 'floor'], [[1, 1, 1]] * 3 + [[0, 0, 0]], on='C', note='its third row lies on the foot of the wall')
    lay(s, 'vines', Layer(t.vines(), 'green'), ['flat', 'face'], on='C')
    s.thing('burrow', [Layer(t.burrow(), 'rock')], 0, grounds=('floor',), on=True)
    s.thing('stalagmite', [Layer(t.spike(), 'rock')], 1, grounds=('floor',), on=True)
    s.thing('stalagmites', [Layer(t.spikes(), 'rock')], 1, grounds=('floor',), on=True)
    return s, NOTE


NOTE = 'Brown rock under moss: the trial caves of the first island. The kinds of the cave are the letters of the Hoenn cave (rock C with its mouths and ladders, m w q ~ s S v < > o). A wall is three rows of C or more towards the room; lay beams, holes and vines on the wall whole. Rooms may be small: leave two free tiles round what the room is about. j moss and g tall grass stay inside the floor. "hole in the roof" 5x4 and "roots" 3x4 lie on C; the third row of the roots is the foot of the wall, the fourth is walked. "beam of light" begins on the wall too and brings its own pool of light on the floor: no l before it. "burrow" is a hole of a small animal in the foot of a wall and does not open.'
