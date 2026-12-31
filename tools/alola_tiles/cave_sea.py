"""AlolaCaveSea: wet blue-grey rock: Seaward Cave."""
from build import Layer
import cave_things as t
from caves import beam, cave, daylight, glow_water, lay, light, lit, rocks

RAMP = 'e4f0f0 b4ccd4 8cacbc 6c889c 546880 3e4c68 2a3050'


def make(general):
    s = cave('CaveSea', general, RAMP, water='clear', banks={'lit': lit(RAMP, 'c8f4ff', .55, .28), 'day': t.DAY, 'green': t.GREEN})
    light(s, name='daylight from the sea on the floor, walked on')
    beam(s)
    glow_water(s)
    daylight(s, 'light from the sea')
    lay(s, 'hole to the sea', Layer(t.sea_hole(), 'day'), ['flat'] * 3 + ['face'], on='C', note='its last row takes the place of the foot of the wall')
    lay(s, 'way out to daylight', Layer(t.mouth(), 'day'), ['flat', 'flat', 'face'], [[1, 1, 1], [1, 1, 1], [1, 0, 1]], warp=(1, 2), on='C')
    rocks(s, 'boulder', 'stalagmites', 'rubble')
    s.thing('shells', [Layer(t.shells(), 'day')], 0, open_=((0, 0),), grounds=('floor', 'sand'), on=True)
    s.thing('driftwood', [Layer(t.driftwood(), 'day')], 0, grounds=('floor', 'sand'), on=True)
    lay(s, 'vines', Layer(t.vines(), 'green'), ['flat', 'face'], on='C')
    return s, NOTE


NOTE = 'Wet blue-grey rock by the sea. The kinds of the cave are the letters of the Hoenn cave (rock C with its mouths and ladders, m w q ~ s S v < > o). A wall is three rows of C or more towards the room; lay beams, holes and vines on the wall whole. Rooms may be small: leave two free tiles round what the room is about. u is water with a light far down (surfed on, like q). "way out to daylight" 3x3 is a mouth in the wall: its warp is the middle of the lowest row. "hole to the sea" 5x4 is a picture on the wall and does not open; "light from the sea" 7x4 lies on the floor right under it, one tile further to each side.'
