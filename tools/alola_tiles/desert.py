"""AlolaDesert: Haina Desert, and the outside of the Ruins of Abundance."""
from alola import _metas, coast, SAND, SEA
from build import Layer, Set
from canvas import Canvas
from dunes import (abundance, abundance_sunk, bare, buried, cactus, crest, crystal_stone, dry_bush, DUNE, DUNES, fallen, fallen_star, flat_stones, ripple_low, rubble, sand, sandstone, scorch,
                   skull, slip, STONE, sunk_caravan, sunk_load, VAN)
from grounds import letter
from land import stones, TAN

STILL = 289        # of General


def make(general):
    s = Set('gTileset_AlolaDesert', {'sea': SEA, 'sand': SAND, 'rock': TAN, 'dune': DUNE, 'van': VAN, 'stone': STONE}, general)
    coast(s, rock=False, surf=False)
    stones(s)
    a = s.letters
    a['D'] = letter(s, 'rippled dunes, POKéMON hide in them', 'dune', DUNES, sand, 0x06, joins='bdA')
    more = lambda f: s.ground_tile([Layer(Canvas(16, 16, DUNES).fill(lambda x, y: True, f), 'dune')], 0x06)
    a['D']['loose'] = [more(ripple_low), a['D']['blob'][4], more(crest), more(ripple_low), a['D']['blob'][4]]
    s.know('dirt', a['d']['blob'])
    s.know('dunes', a['D']['blob'])
    a['s'] = {**a['s'], 'joins': a['s'].get('joins', '') + 'D'}
    a['A'] = letter(s, 'sandstone, solid, inside a field of D', 'dune', DUNES, sandstone, ground='dunes', solid=True)
    a['A']['loose'] = [s.ground_tile([Layer(Canvas(16, 16, DUNES).fill(lambda x, y: True, lambda x, y, k=k: bare(x, y, k)), 'dune')]) for k in (1, 2)]
    a['e'] = {'name': 'still sand in the lee of a wall; the rocks 128 to 146 of General lie in it as they are', 'fill': [STILL]}
    s.grounds['still sand'] = list(_metas()['metatiles'][STILL][:4])
    a['B'] = letter(s, 'burned ground, lies in d', 'dune', DUNES, scorch, ground='dirt')
    on = ('dunes',)
    s.thing('ruin door', [Layer(abundance(), 'dune')], 2, door=(3, 5), grounds=on)
    s.thing('ruin door under sand', [Layer(abundance_sunk(), 'dune')], 2, grounds=on)
    s.thing('buried pillar', [Layer(buried(), 'dune')], 2, grounds=on)
    s.thing('leaning pillar', [Layer(buried(True), 'dune')], 2, grounds=on)
    s.thing('fallen pillar', [Layer(fallen(), 'dune')], 1, grounds=on)
    s.thing('flat stones', [Layer(flat_stones(), 'dune')], 1, grounds=('lawn', 'dunes', 'dirt'))
    s.thing('cactus', [Layer(cactus(), 'dune')], 1, grounds=('lawn', 'dunes'))
    s.thing('dry bush', [Layer(dry_bush(), 'dune')], 0, grounds=('lawn', 'dunes'))
    s.thing('sand lip', [Layer(slip(), 'dune')], 0, grounds=on, open_=((0, 0),), behaviour={(0, 0): 0x3B})
    s.thing('bones', [Layer(skull(), 'dune')], 0, grounds=on)
    s.thing('caravan in a dune', [Layer(sunk_caravan(), 'van')], 1, grounds=on)
    s.thing('covered load in a dune', [Layer(sunk_load(), 'van')], 0, grounds=on)
    s.thing('fallen star', [Layer(fallen_star(), 'dune')], 0, grounds=('dirt', 'dunes'))
    s.thing('low stone with crystals', [Layer(crystal_stone(), 'stone')], 1, grounds=('still sand', 'dunes'))
    for k in (0, 1):
        s.thing('rubble %d' % (k + 1), [Layer(rubble(k), 'dune')], 0, grounds=('dunes', 'sand'), open_=((0, 0),))
    return s, NOTE


NOTE = ('The desert. Letters: D rippled dunes (deep sand: footprints and wild POKéMON), e still sand where no wind comes (inside a field of D), B burned ground (inside d), A sandstone walls (solid, only inside a field of D), C tan rock at the edge of the grass, S / d as everywhere, s b ~ w. '
        'The sand lip is one tile and is hopped down to the south: lay it side by side. Flat stones mark the exits.')
