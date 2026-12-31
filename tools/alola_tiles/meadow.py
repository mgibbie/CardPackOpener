"""AlolaMeadow: the four flower meadows and the country round them, tan rock: Route 3, Melemele Meadow, Ula'ula Meadow, Poni Meadow, Route 5."""
from build import Layer
from bridges import rope_bridge_down
from land import land, TAN
from plants import leafy, plumeria
from white import SUNNY
from wilds import trunk_bridge
from wreck import camper


def make(general):
    s = land('Meadow', general, TAN, {'sunny': SUNNY})
    s.thing('plumeria', [Layer(plumeria(), 'g2')], 1, on=True)
    s.thing('banana plant', [Layer(leafy(), 'g2')], 1, on=True)
    walk = ((0, 0), (0, 1))
    s.thing('trunk bridge', [Layer(trunk_bridge(), 'g2')], 0, open_=walk, grounds=('sea',))
    s.thing('trunk bridge west end', [Layer(trunk_bridge('root'), 'g2')], 0, open_=walk)
    s.thing('trunk bridge east end', [Layer(trunk_bridge('broken'), 'g2')], 0, open_=walk)
    s.thing('rope bridge down', [Layer(rope_bridge_down(), 'hut')], 0, open_=((1, 0),), grounds=('sea',))
    s.thing('rope bridge down head', [Layer(rope_bridge_down('head'), 'hut')], 1, open_=((1, 1),))
    s.thing('rope bridge down foot', [Layer(rope_bridge_down('foot'), 'hut')], 0, open_=((1, 0),))
    s.thing('yellow camper', [Layer(camper(), 'sunny')], 1, door=(2, 3))
    return s, NOTE


NOTE = ('Open country with tan rock. Letters: y yellow, i pink, z purple, a red flowers, all walked through like tall grass (wild POKéMON); p boardwalk (over water, and through flowers), x wooden fence, C tan rock, d tan path, '
        'S stairs in rock, / slope, T island trees, s b ~ w as everywhere. Fallen trunks lead over brooks from west to east, a rope bridge from north to south; both as in AlolaPoni.')
