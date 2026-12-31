"""AlolaHeadland: the coast behind the motel: Routes 15 and 16 with the trailer of the Foundation, and Aether House with its playground."""
from alola import sea_rock
from build import Layer
from canvas import Canvas
from grounds import fence, HOUSE, steps
from huts import hut
from land import GREY, land
from seaside import white_rail
from white import AQUA
from works import wire_fence
from wreck import cable, childrens_home, slide, trailer


def swing():
    """a swing with two seats, three wide and two high"""
    c = Canvas(48, 32)
    for x, lean in ((5, 1), (42, -1)):                       # two legs at each end
        for k in range(26):
            for d in (-1, 1):
                u = x + d * round(k * .17)
                c.dot(u - 1, 4 + k, 'K').dot(u, 4 + k, 'w' if d == lean else 'v').dot(u + 1, 4 + k, 'K')
    c.box(3, 2, 44, 5, 'K', 'e').h_line(4, 43, 3, '*')
    for x, y in ((12, 21), (28, 23)):
        for u in (x + 1, x + 8):
            c.v_line(u, 6, y - 1, 'V')
        c.box(x, y, x + 9, y + 3, 'K', 'r').h_line(x + 1, x + 8, y + 1, '*')
        c.h_line(x + 1, x + 8, 30, 'V')
    return c


def make(general):
    s = land('Headland', general, GREY, {'aqua': AQUA}, flowers='')
    a = s.letters
    a['k'] = steps(s, 'hut', HOUSE, 'wWvVK', 'a stair of planks')
    a['X'] = fence(s, 'aqua', wire_fence, 'wire fence')
    a['c'] = fence(s, 'aqua', cable, 'wires on the ground, walked over', behaviour=0, solid=False)
    a['='] = fence(s, 'g5', white_rail, 'white rail')
    k = a['k']['blob']
    s.things['stair of planks'] = {'ids': [k[:3], k[6:9]], 'solid': [[0] * 3] * 2, 'over': [[0] * 3] * 2, 'on': 'S', 'note': 'three wide; laid over the first two rows of steps S in the face of a shelf'}
    s.thing('trailer of the Foundation', [Layer(trailer('R', True), 'aqua')], 1, door=(2, 2))
    s.thing("children's home", [Layer(childrens_home(), 'aqua')], 1, door=(3, 4))
    s.thing('slide', [Layer(slide(), 'aqua')], 0, on=True)
    s.thing('swing', [Layer(swing(), 'aqua')], 0, on=True)
    s.thing('beach hut', [Layer(hut(), 'hut')], 1, door=(2, 4), grounds=('lawn', 'sand'))
    sea_rock(s)
    return s, NOTE


NOTE = ('The headland in the west. Letters: C grey rock, k stair of planks up a green slope or C, X wire fence, c wires on the ground (walked over), = white rail for the coast road, S / d x p T s b ~ w as in all sets of the open land. '
        'A stair of planks in the face of a shelf is the stamp of that name, laid over S.')
