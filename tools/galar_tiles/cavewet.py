"""GalarCavewet: GALAR MINE NO. 2: dark blue wet rock, black water lit from inside by rainbow crystals."""
import crystal
from build import Layer
from galar_bridges import pier, pier_joins
from galar_caves import boulder, cave, DAY, GEMS, glow_water, light, lit, mine, ores, PLANK, puddle, shine_water, rainbow, spikes, D
from grounds import letter

RAMP = 'b4c8dc 8ca4c4 6480a8 44608c 30446c 20304c 141c30'
# DAY with water that is nearly black at its rim and shines far down
DARK = '0c1424 ffffff c8fcec 58d0cc 1c5478 183c64 142c50 101c38'.split() + '246484 3488a0 4cacb8'.split() + DAY[11:]


def make(general):
    s = cave('Cavewet', general, RAMP, water='deep', banks={'lit': lit(RAMP, 'a8e8ff', .42, .2), 'gem': GEMS, 'mine': crystal.VIOLET, 'day': DARK, 'wood': PLANK})
    light(s, name='blue light on the floor, walked on')
    glow_water(s)
    shine_water(s)
    s.letters['p'] = pier(s, 'wood', 'planks over black water, walked on', 'glow', '.')
    pier_joins(s, 'qu')
    s.letters['y'] = letter(s, 'a puddle, walked on', 'day', D, puddle, 0, 'floor', thin=False)
    mine(s, high=False, boxes=False)
    ores(s)
    g = ('floor', 'light', 'glow', 'shine')
    s.thing('great rainbow crystal', [Layer(rainbow('great'), 'gem')], 3, grounds=('shine', 'floor'), on=True)
    s.thing('rainbow crystal', [Layer(rainbow('middle'), 'gem')], 1, grounds=g, on=True)
    s.thing('small rainbow crystals', [Layer(rainbow('small'), 'gem')], 0, grounds=g, on=True)
    for name, c, over in (('boulder', boulder(), 1), ('stalagmites', spikes(), 1))[1:]:
        s.thing(name, [Layer(c, 'rock')], over, grounds=('floor',), on=True)
    return s, NOTE


NOTE = ('A dark blue wet mine. The kinds are the letters of the Hoenn cave (see GalarCave); own: u black water with a light far down (surfed on, two tiles wide or more), U inside it the light of the crystals, round, three by three or more (lay it under each crystal in the water), p planks over it (3 wide is best), y a puddle, t rails, l blue light on the floor. '
        'The great rainbow crystal stands in the water u ("on shine") or on the floor. Ore and wall lanterns lie on the two lowest rows of a wall three rows high ("on C").')
