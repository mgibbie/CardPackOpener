"""AlolaFarMeadow: Ula'ula Meadow and Poni Meadow: AlolaMeadow (meadow.py) with their flowers and with bridges."""
from build import Layer
from bridges import rope_bridge_down
from meadow import country
from wilds import trunk_bridge


def make(general):
    s = country('FarMeadow', general, 'iza')
    walk = ((0, 0), (0, 1))
    s.thing('trunk bridge', [Layer(trunk_bridge(), 'g2')], 0, open_=walk, grounds=('sea',))
    s.thing('trunk bridge west end', [Layer(trunk_bridge('root'), 'g2')], 0, open_=walk)
    s.thing('trunk bridge east end', [Layer(trunk_bridge('broken'), 'g2')], 0, open_=walk)
    s.thing('rope bridge down', [Layer(rope_bridge_down(), 'hut')], 0, open_=((1, 0),), grounds=('sea',))
    s.thing('rope bridge down head', [Layer(rope_bridge_down('head'), 'hut')], 1, open_=((1, 1),))
    s.thing('rope bridge down foot', [Layer(rope_bridge_down('foot'), 'hut')], 0, open_=((1, 0),))
    return s, NOTE


NOTE = ('Open country. Letters: i pink, z purple, a red flowers, all walked through like tall grass (wild POKéMON); p boardwalk (over water, and through flowers), x wooden fence, C rock, d tan path, '
        'S stairs in rock, / slope, T island trees, s b ~ w as everywhere. Fallen trunks lead over brooks from west to east, a rope bridge from north to south; both as in AlolaPoni.')
