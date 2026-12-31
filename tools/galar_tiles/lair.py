"""GalarLair: MAX LAIR: a research post in a cave: steel plates on rock, screens, crates, and a gate with pink light behind it."""
from build import Layer
from galar_caves import cave, lay, light, lit, spikes
from galar_crown import cable
from galar_lair import counter, crates, desk, gate, generator, inner_door, L, one_crate, plates, screen_wall, STEEL_COLOURS, work_light
from grounds import letter

RAMP = 'e4e0ec bcb8cc 9490a8 706c88 54506c 3c3854 221e34'
CAMP = {' ': 0, 'K': 1, 'v': 5, 'R': 15}


def make(general):
    s = cave('Lair', general, RAMP, banks={'lit': lit(RAMP, 'ff80cc', .6, .3), 'steel': STEEL_COLOURS})
    light(s, name='pink light on the floor, walked on')
    s.letters['P'] = letter(s, 'steel floor plates', 'steel', L, plates, 0, 'floor')
    s.know('plates', s.letters['P']['blob'])
    s.letters['k'] = letter(s, 'cables over the rock floor, walked on', 'steel', CAMP, cable, 0, 'floor')
    g = ('plates', 'floor')
    s.thing('screen wall', [Layer(screen_wall(), 'steel')], 1, grounds=g, on=True, note='stands with its back to a wall')
    s.thing('desk', [Layer(desk(), 'steel')], 1, grounds=g, on=True)
    s.thing('counter', [Layer(counter(), 'steel')], 1, grounds=g, on=True)
    s.thing('steel crates', [Layer(crates(), 'steel')], 1, grounds=g, on=True)
    s.thing('steel crate', [Layer(one_crate(), 'steel')], 1, grounds=g, on=True)
    s.thing('work light', [Layer(work_light(), 'steel')], 2, grounds=g, on=True)
    s.thing('generator', [Layer(generator(), 'steel')], 1, grounds=g, on=True)
    lay(s, 'gate to the den', [Layer(gate(), 'steel')], ['flat', 'flat', 'face', 'face'], [[1] * 5] * 3 + [[1, 1, 0, 1, 1]], warp=(2, 3), level=[[0] * 5] * 4, on='C', note='in a wall four rows high')
    lay(s, 'steel inner door', [Layer(inner_door(), 'steel')], ['flat', 'flat', 'face'], [[1] * 3] * 2 + [[1, 0, 1]], warp=(1, 2), level=[[0] * 3] * 3, on='C')
    s.thing('stalagmites', [Layer(spikes(), 'rock')], 1, grounds=('floor',), on=True)
    return s, 'MAX LAIR. Letters of the Hoenn cave; P steel plates, k cables, l pink light.'
