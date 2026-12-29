"""KalosWorks: the ball factory, the power plant, and the village of huts in the far wood."""
from build import Layer, Set
from city_houses import gate_house
from grounds import fence, gravel, gravel_colours, rock_boulder
from street import FLOWER_COLOURS
from town import flowers, GLASS, INK, props
from works import ball_tank, crates, factory, hut, panel, works_fence, works_gate

GREEN = ('%s a4deb4 5abd83 398b62 29624a f6f6f2 e2e6e6 c5cdd2 8b9ca4 %s ffcd52 b43941 ffffff ee5a52' % (INK, GLASS)).split()
SUN = ('%s ffde9c eeb45a c5834a 8b5a41 fff6e6 f2e6d2 d5c5b4 9c8b83 %s ffe65a 9c4a39 ffffff e67b4a' % (INK, '94c5f6 3962b4')).split()
SCRAP = ('%s b4c5bd 8b9c9c 6a7b83 525a6a dec59c c5a47b 9c7b5a 6a524a %s cd8b52 8b5a41 fff6de 738bc5' % (INK, GLASS)).split()


def make(general):
    s = Set('gTileset_KalosWorks', {'green': GREEN, 'sun': SUN, 'scrap': SCRAP, 'flower': FLOWER_COLOURS, 'gravel': gravel_colours(general)}, general)
    s.letters['='] = fence(s, 'green', works_fence, 'green iron fence')
    gravel(s)
    for c, name, light, dark in (('Y', 'yellow', 'y', 'Y'), ('V', 'lilac', 'u', 'U')):
        flowers(s, c, name, light, dark)
    s.thing('kalos gate house', [Layer(gate_house(), 'green')], 1, door=(2, 3), grounds=('lawn', 'sand'))
    s.thing('ball factory', [Layer(factory(), 'green')], 2, door=(4, 7))
    s.thing('power plant', [Layer(factory('bolt'), 'sun')], 2, door=(4, 7), grounds=('lawn', 'sand'))
    s.thing('ball tank', [Layer(ball_tank(), 'green')], 1)
    s.thing('factory gate', [Layer(works_gate(), 'green')], 2, open_=((2, 2), (3, 2), (2, 3), (3, 3)), grounds=('lawn', 'road'), road=(1, 4))
    s.thing('sun panel', [Layer(panel(), 'sun')], 1, grounds=('lawn', 'sand'))
    for k, name in enumerate(('hut with a blue cloth', 'hut with a stove pipe', 'low hut')):
        s.thing(name, [Layer(hut(k), 'scrap')], 1)
    s.thing('crates', [Layer(crates(), 'scrap')], 0, on=True)
    props(s, ('lawn', 'sand'), ('street lamp', 'bench', 'town sign'))
    rock_boulder(s)
    return s, ('Laverre\'s ball factory: hall, round tanks painted as balls, green gate (walked through in its middle two tiles; "on road" lets the gravel road (s), four wide, through) and green iron fence (=). The power '
               'plant of Route 13: the same hall in the desert\'s colours and panels for the sun, "x on sand" too. The village in the far wood: three huts patched from '
               'scrap (no doors that open), crates, yellow (Y) and lilac (V) flowers as tall grass.')
