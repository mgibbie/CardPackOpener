"""GalarGiantpit: the bottom of the pit in GIANT'S BED, white rock and a sleeper as white as the wall (second set of titans)."""
from build import Layer
from galar_caves import boulder, cave, lay, light, lit
from galar_idol import sleeper, WHITE

RAMP = 'ffffff e8eaf0 ccd0dc a8aec0 8389a0 5a6078 34384e'


def make(general):
    s = cave('Giantpit', general, RAMP, banks={'lit': lit(RAMP, 'fffff0', .62, .3), 'giant': WHITE})
    light(s, name='daylight that falls down the pit, walked on')
    lay(s, 'sleeper', [Layer(sleeper(), 'giant')], rows=['flat'] * 4 + ['face', 'face', 'floor', 'floor'], solid=1, over=0, on='C',
        note='its first six rows on the rock C, two on the floor; one stands before its hands')
    s.thing('boulder', [Layer(boulder(), 'rock')], 1, grounds=('floor',), on=True)
    return s, "The bottom of the giant's pit. Letters of the Hoenn cave; l daylight; the sleeper half in the N wall."
