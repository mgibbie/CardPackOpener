"""AlolaMalie: a town of dark tiled roofs built by settlers from another region."""
import joins
from alola import coast, doors, SAND, SEA
from build import Layer, Set
from grounds import fence, letter, paved
from isle import plants, rail_fence, village
from pieces import cut, shut
from plants import plum
from tiled import GARDEN, GARDENS, hall, lantern_post, library, MALIE, malie_house, mark, red_arch, RED_ROOF, red_bench, slabs
from wanted import trial_barrier
from white import RED
from works import bus, stone_lantern


def fronts(s):
    """more houses of the same tiles: three of the back row, shut and without a door, a hall and a shop under the red roof"""
    c, r, t, h = 'shop with a curtain', 'red roof house', 'two floor house', 'hall'
    wall = lambda y, a, b, n: [(*a, (0,)), (t, y, (1,) * n), b]
    shut(s, 'house', [(c, 0, (0, 1, 1, 3, 4)), (c, 1, (0, 1, 1, 1, 4)), (c, 2, (0, 1, 1, 1, 4)), wall(5, (c, 3), (c, 3, (4,)), 3), wall(6, (c, 4), (c, 4, (4,)), 3)], top=1)
    shut(s, 'red roof house', [(r, 0, (0, 1, 2, 3)), (r, 1, (0, 1, 1, 3)), (r, 2, (0, 1, 1, 3)), wall(5, ('house', 3), ('house', 3, (4,)), 2), (t, 6, (0, 1, 1, 5))], top=1)
    middle = (0, 1, 1, 1, 1, 5)
    shut(s, 'two floor house', [(t, 0, (0, 1, 2, 2, 4, 5)), (t, 1, (0, 1, 2, 2, 4, 5)), (t, 2, (0, 1, 1, 1, 4, 5)), (t, 3, middle), (t, 4, (0, 1, 2, 1, 4, 5)), (t, 5, middle), (t, 6, middle)], top=2)
    red = lambda *n: [(r, 0, (0, *n, 3)), (r, 1, (0, *(1,) * len(n), 3)), (r, 2, (0, *n, 3))]
    cut(s, 'red roof hall', red(1, 2, 1, 2, 1, 2) + [(h, 4, (0, 1, 2, 3, 4, 5, 1, 7)), (h, 5, (0, 1, 2, 3, 4, 5, 1, 7)), (h, 6, (0, 1, 2, 3, 3, 5, 1, 7))], [(3, 5), (4, 5)], top=1)
    cut(s, 'red roof shop with a curtain', red(1, 2, 1) + [(c, 3, range(5)), (c, 4, range(5))], [(2, 4)], top=1)


def make(general):
    s = Set('gTileset_AlolaMalie', {'sea': SEA, 'sand': SAND, 'malie': MALIE, 'red roof': RED_ROOF, 'garden': GARDEN, 'red': RED}, general)
    coast(s, rock=False, surf=False)
    village(s, 'malie', earth=False)
    a = s.letters
    a['#'] = letter(s, 'pale flagstones', 'garden', GARDENS, paved(slabs, 'bc', 'e'), joins='s')
    s.know('paving', a['#']['blob'])
    a['x'] = fence(s, 'malie', rail_fence, 'wooden fence')
    both = ('lawn', 'paving')
    s.thing('house', [Layer(malie_house(), 'malie')], 1, door=(2, 4), grounds=both)
    s.thing('red roof house', [Layer(malie_house(4, 16, (40,)), 'red roof')], 1, door=(1, 4), grounds=both)
    s.thing('shop with a curtain', [Layer(malie_house(5, 32, (8, 56), 'e'), 'malie')], 1, door=(2, 4), grounds=both)
    s.thing('two floor house', [Layer(malie_house(6, 48, (8, 24, 72), None, 2), 'malie')], 2, door=(3, 6), grounds=both)
    doors(s, 'library', [Layer(library(), 'malie')], [(4, 10), (5, 10)], over=3, grounds=('paving',))
    doors(s, 'hall', [Layer(hall(), 'malie')], [(3, 6), (4, 6)], over=1, grounds=('paving',))
    s.thing('red gate', [Layer(red_arch(), 'malie')], 3, open_=[(x, y) for x in (1, 2, 3) for y in (3, 4)], grounds=both)
    s.thing('lantern', [Layer(lantern_post(), 'malie')], 1, grounds=both, on=True)
    s.thing('stone lantern', [Layer(stone_lantern(), 'red roof')], 1, grounds=both, on=True)
    s.thing('red bench', [Layer(red_bench(), 'malie')], 0, grounds=both, on=True)
    s.thing('plum tree', [Layer(plum(), 'g2')], 2, grounds=both, on=True)
    for kind in ('circle', 'triangle', 'square'):
        s.thing('%s in the paving' % kind, [Layer(mark(kind), 'garden')], 0, open_=((0, 0),), grounds=('paving',))
    plants(s, both, False)
    fronts(s)
    for name in [n for n in s.things if n.split(' on ')[0] in ('house', 'two floor house', 'plumeria', 'palm')]:           # no map here wants them open, and the set is full
        s.things.pop(name)
    del a['=']
    joins.compact(s)
    s.thing('trial barrier', [Layer(trial_barrier(), 'red')], 0, grounds=both, on=True)
    s.thing('bus', [Layer(bus(), 'red')], 1, grounds=('lawn', 'road'))
    return s, NOTE


NOTE = ('A town of tiled roofs. Letters: # pale flagstones (the streets; they join s), s sandy road, x wooden fence, h hibiscus hedge, f flowers, T island trees, b ~ w. '
        'The library and the hall have double doors ("doors" of the stamp): a warp each; both stand on the paving only. The marks lie in the paving only: a circle, a triangle or a square tells the way. The red gate is walked through at its three middle cells.')
