"""GalarLakewood: DAPPLED GROVE, the dark broad-leaved wood beside ROLLING FIELDS: close round crowns on a deep green floor, and the sun that
falls through them in coins of light."""
import math

from build import Layer
from canvas import Canvas
from galar import country, Galar, hills, LEAF_COLOURS, tufts
from galar_fit import fitted
from galar_things import dens, DEN_COLOURS
from galar_woods import FERN, grove, ground, home_colours, in_wood, log, moss, mushrooms, on_floor, roots, stone, tall_grass, WOOD
from galar import oak

# 1-4 the floor, 5-8 bark, 9-12 leaves, 13 lit leaf, 14 cut wood and the tents of the mushrooms, 15 white
FLOOR = '6aa670 589462 487f56 376a4c'.split()
WOOD_COLOURS = FLOOR + 'b08c68 8a6850 644c40 24342c 84b45c 5c944a 3f7544 28523a b8d470 e0bc84 f4f4e4'.split()
SUN_COLOURS = 'dcec98 b4d870 7cb064 8cb860'.split() + WOOD_COLOURS[4:12] + 'f0f8a0 e8cc94 ffffff'.split()
GROVE = {'lawn': FLOOR, 'leaf': {1: '84b45c', 2: '5c944a', 3: '3f7544', 4: '28523a'}}


def leafy():
    """32 x 48: a broad crown, wider than its trunk is high, that closes with its neighbours' to a roof"""
    c = Canvas(32, 48, WOOD)
    for y in range(38, 48):
        for x in range(32):
            if math.hypot((x - 16.5) / 15, (y - 43) / 4.6) < 1:
                c.dot(x, y, 'E' if math.hypot((x - 16) / 12, (y - 42.5) / 3.4) < 1 else 'G')
    for y in range(26, 47):
        w = 3.6 + max(0, y - 40) * .6
        a, b = round(15.5 - w), round(15.5 + w)
        for x in range(a, b + 1):
            t = (x - a) / (b - a)
            k = 'K' if x in (a, b) or y == 46 and x % 3 else 'b' if y < 33 else 'o' if t < .3 else 'e' if t < .66 else 'b'
            if x % 4 == 2 and y % 9 in (3, 4) and k in 'oe':
                k = 'b'
            c.dot(x, y, k)
    crown = tufts(Canvas(32, 48, WOOD), [(16, 7, 6.6), (8, 10, 6), (24, 10, 6), (4.6, 17, 4.6), (27.2, 17, 4.6), (15.6, 15, 7), (8, 22, 5.6), (23.6, 22, 5.8), (16, 25, 6)], 'lLdD', 'K', (15, 16, 17))
    for x, y in ((12, 4), (13, 4), (6, 8), (7, 7), (21, 8), (12, 12), (13, 11)):
        crown.dot(x, y, 'y')
    return c.paste(crown, 0, 0)


COINS = (((4, 4, 3.6), (11.5, 10, 4), (4, 12.5, 2)), ((9, 5, 4.6), (3, 11, 2.4), (12.6, 13, 2)), ((5, 9, 4.8), (12.6, 3.4, 2.4), (12.5, 12, 2.6)), ((7.5, 7.5, 5.6),))


def dapple(w, h, blobs):
    """light on the floor: round coins, each with a soft rim, that run into one another"""
    c = Canvas(w, h, WOOD)
    for grow, k in ((1.3, 'G'), (0, 'g'), (-1.5, 'a')):
        for x, y, r in blobs:
            if r + grow > .8:
                for j in range(h):
                    for i in range(w):
                        if ((i - x) / 1.08) ** 2 + ((j - y) / .9) ** 2 < (r + grow) ** 2:
                            c.dot(i, j, k)
    for x, y, r in blobs:
        if r > 4:
            c.dot(int(x) - 1, int(y) - 1, '*').dot(int(x) + 2, int(y) + 1, 'g')
    return c


POOL = dapple(64, 48, [(22, 17, 12), (40, 22, 13), (26, 32, 9.5), (9, 28, 5), (54, 10, 4.6), (56, 36, 4.4), (43, 40, 5), (6, 12, 3), (38, 5, 3)])
SMALL = dapple(32, 32, [(13, 13, 8.5), (22, 20, 6.6), (6, 25, 3.4), (26, 6, 3.2)])


def make(general):
    s = Galar('gTileset_GalarLakewood', {'wood': WOOD_COLOURS, 'sun': SUN_COLOURS, 'home': home_colours(LEAF_COLOURS), 'den': DEN_COLOURS}, general, theme=GROVE, shared=('leaf', 'rock'))
    s.letters['.'] = {'name': 'the floor of the wood', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    hills(s)
    s.letters['i'] = {'name': 'coins of light on the floor', 'fill': [s.ground_tile([Layer(dapple(16, 16, b), 'sun')]) for b in COINS]}
    ground(s, 'g', 'home, the open country\'s own lawn for the last rows before it', moss, 'home')
    tall_grass(s, ',', 'tall grass', 'wood')
    on_floor(s, 't', 'ferns', [FERN], 'wood', 'lawn')
    s.letters['T'] = {'name': 'broad-leaved trees', 'solid': True, 'level': 0, 'trees': grove(s, leafy(), 'wood', 'lawn', '.igt,'), 'mist': {
        'O': grove(s, in_wood(oak()), 'home', 'home', 'g.')}}
    s.table['border'] = s.letters['T']['trees']['body']
    dens(s, ('lawn',))
    for name, c in (('pool of light', POOL), ('small pool of light', SMALL)):
        fitted(s, name, [(c, 'sun')], lambda x, y: 'lawn', walk={(x, y): 3 for x in range(c.w // 16) for y in range(c.h // 16)})
    s.thing('fallen trunk', [Layer(log(), 'wood')], over=1)
    s.thing('roots', [Layer(roots(), 'wood')], over=0)
    s.thing('mossy stone', [Layer(stone(), 'wood')], over=0)
    s.thing('mushrooms', [Layer(mushrooms(), 'wood')], over=0)
    return s, 'DAPPLED GROVE. `.` the dark floor, `i` light: strew it in loose handfuls, thickly in clearings, and set the pools of light between. `g` the lawn of the open country for the last three columns before a border, with `O` oaks on it.'
