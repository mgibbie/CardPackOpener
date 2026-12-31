"""AlolaCaveRain: jungle rock with rain falling through the roof: the cave on Exeggutor Island."""
from build import Layer
import cave_things as t
from caves import cave, green, lay, light, lit, paste_on, rocks
from grounds import letter, tile

RAMP = 'e4ecb8 b8cc94 8cac7c 6c8a68 526a56 3c4c46 283036'


def make(general):
    s = cave('CaveRain', general, RAMP, water='clear', banks={'lit': lit(RAMP, 'e0fcff', .4, .2), 'day': t.DAY, 'green': t.GREEN})
    light(s, name='grey daylight on the floor, walked on')
    s.letters['u'] = letter(s, 'puddle, walked through', 'day', t.D, t.puddle, 0x16, 'floor')
    s.letters['u']['loose'] = [s.ground_tile([Layer(tile(255, lambda x, y, near: t.puddle(x, y, near, k), t.D), 'day')], 0x16, 'floor') for k in (0, 1, 0, 2, 0, 3)]
    s.know('puddle', s.letters['u']['blob'])
    lay(s, 'curtain of rain', [Layer(t.curtain(), 'day'), Layer(paste_on(t.fringe(), 80), 'green')], ['flat', 'flat', 'face', 'puddle', 'puddle'], 1, on='C', free=2, note='the hole in the roof lies on the rock, the rain falls to the two rows of floor below the wall and over whoever stands there; lay puddles (u) under it')
    green(s)
    lay(s, 'roots', Layer(t.roots(), 'green'), ['flat', 'flat', 'face', 'floor'], [[1, 1, 1]] * 3 + [[0, 0, 0]], on='C')
    lay(s, 'vines', Layer(t.vines(), 'green'), ['flat', 'face'], on='C')
    s.thing('mat of leaves', [Layer(t.leaf_mat(), 'green')], 0, open_=((0, 0), (1, 0)), grounds=('floor',), on=True)
    rocks(s, 'boulder', 'rubble', 'stalagmites')
    return s, NOTE


NOTE = 'Jungle rock with rain falling through the roof. The kinds of the cave are the letters of the Hoenn cave (rock C with its mouths and ladders, m w q ~ s S v < > o). A wall is three rows of C or more towards the room; lay beams, holes and vines on the wall whole. Rooms may be small: leave two free tiles round what the room is about. "curtain of rain" 5x5: its upper three rows lie on the wall, the last two on the floor and over the player, who walks through. u is a puddle that splashes.'
