"""GalarNursery: ROUTE 5, the broad road past the POKéMON NURSERY; second set of the wish downs."""

from galar import conifer, country, field, Galar, hoenn, lake, slabs
from galar_camp import camp, CAMP_COLOURS, fences
from galar_houses import cottage, HOUSES, put
from galar_things import gates, props, walls
from galar_woods import grove

MOSSY = '34403c 9cc088 74a074 548468 406454 f0e4c4 dcc8a0 bca67e 94805e c4e8f0 80b4d0 b48458 7c543c ffffff f0c050'.split()
BANKS_ = {'mossy': MOSSY, 'camp': CAMP_COLOURS}


def egg(c, cx, cy):
    """the house's sign: an egg on a round board"""
    for y in range(-8, 9):
        for x in range(-8, 9):
            q = x * x + y * y
            if q <= 72:
                c.dot(cx + x, cy + y, 'K' if q > 56 else 't' if q > 44 else 'e' if y < 3 else 'T')
            w = 4.3 if y > 0 else 4.3 * (1 - (y / 7) ** 2 * .45)
            if abs(y) <= 5 and x * x / w / w + y * y / 30 <= 1:
                c.dot(cx + x, cy + y, '*' if x < 1 else 'w')
    c.rect(cx - 2, cy - 2, cx - 1, cy - 1, 'R').rect(cx + 1, cy + 1, cx + 2, cy + 2, 'R')
    return c


def house():
    """seven wide, five high: rough stone under a mossy roof, the egg over the door"""
    c, box = cottage(wide=7, door=48, windows=(8, 24, 72, 88), dormers=(8, 88), pots=(26, 74))
    egg(c, 55, 41)
    return c, box


def make(general):
    s = Galar('gTileset_GalarNursery', BANKS_, general, shared=('leaf', 'rock', 'way', 'wall', 'town', 'fir', 'water'))
    country(s, water=False, conifers=False)
    s.letters['T']['mist'] = {'I': grove(s, conifer(1, 32, 47, ((0, 15, 7.5), (8, 26, 11), (18, 38, 14.8))), 'fir', 'lawn', '.f,')}
    slabs(s)
    field(s)
    walls(s, green=None, rail=None)
    fences(s, rope=None)
    gates(s, sides=(2,), opened='side')
    put(s, 'NURSERY', house(), 'mossy', (3, 4))
    camp(s)
    props(s, ('signpost', 'letter box', 'round bush'))
    lake(s)
    hoenn(s, 'h', ('small rock', 'boulder', 'wooden sign'))
    return s, 'ROUTE 5 with the POKéMON NURSERY.'
