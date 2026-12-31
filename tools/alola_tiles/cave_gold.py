"""AlolaCaveGold: orange-gold rock, blue crystals, dark water: the caves in Vast Poni Canyon."""
from build import Layer
import crystal
import cave_things as t
from caves import beam, cave, crystals, glow_water, green, lay, light, lit, planks, rocks, trial
from temples import TAPU

RAMP = 'ffeca4 fccc74 eca858 c88044 985a40 6c3c3c 422638'
WOOD = t.PLANK


def make(general):
    s = cave('CaveGold', general, RAMP, water='deep', banks={'lit': lit(RAMP, 'fff2c0', .45, .22), 'day': t.DAY, 'gem': crystal.BLUE, 'green': t.GREEN, 'wood': WOOD, 'stone': TAPU['purple']})
    light(s, name='light on the floor, walked on')
    beam(s)
    glow_water(s)
    planks(s, 'wood')
    trial(s)
    crystals(s, grounds=('floor', 'light'))
    rocks(s, 'crack in the wall', 'block', 'boulder', 'rubble')
    green(s, False)
    lay(s, 'vines', Layer(t.vines(), 'green'), ['flat', 'face'], on='C')
    s.thing('large crystal in the water', [Layer(crystal.big(), 'gem')], 2, grounds=('glow',), on=True)
    return s, NOTE


NOTE = 'Orange-gold rock, blue crystals, dark water. The kinds of the cave are the letters of the Hoenn cave (rock C with its mouths and ladders, m w q ~ s S v < > o). A wall is three rows of C or more towards the room; lay beams, holes and vines on the wall whole. Rooms may be small: leave two free tiles round what the room is about. p planks cross the dark water q; they need water on both long sides. u is water with a light far down, surfed on too. "large crystal in the water" 3x4 stands in open u.'
