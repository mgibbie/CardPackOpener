"""AlolaCaveSand: sand-tan rock over a sand floor: Sandy Cave."""
from build import Layer
import cave_things as t
from caves import beam, cave, glow_water, lay, light, lit, rocks
from grounds import letter

RAMP = 'fff4d0 f8e0ac ecca8c d0a470 a87c5c 7c5848 503840'


def make(general):
    s = cave('CaveSand', general, RAMP, water='clear', banks={'lit': lit(RAMP), 'day': t.DAY, 'green': t.GREEN})
    s.letters['t'] = letter(s, 'sand the tide left wet, walked on', 'day', t.D, t.wet, ground='floor', joins='u')
    s.know('wet', s.letters['t']['blob'])
    glow_water(s)
    light(s)
    beam(s)
    lay(s, 'way out to daylight', Layer(t.mouth(), 'day'), ['flat', 'flat', 'face'], [[1, 1, 1], [1, 1, 1], [1, 0, 1]], warp=(1, 2), on='C')
    rocks(s, 'boulder', 'rubble', 'burrow', 'stalagmites')
    for n, c, over in (('shells', t.shells(), ((0, 0),)), ('starfish', t.star(), ((0, 0),)), ('driftwood', t.driftwood(), ())):
        s.thing(n, [Layer(c, 'day')], 0, open_=over, grounds=('floor', 'wet'), on=True)
    return s, NOTE


NOTE = 'Sand-tan rock over a sand floor. The kinds of the cave are the letters of the Hoenn cave (rock C with its mouths and ladders, m w q ~ s S v < > o). A wall is three rows of C or more towards the room; lay beams, holes and vines on the wall whole. Rooms may be small: leave two free tiles round what the room is about. t is wet sand, u a pool with a light far down (surfed on). Shells and starfish are walked over.'
