"""The dry heights of the isle: yellow rock, the arch over the way up, and the desert in its pot of cliffs."""
import math

from build import Layer
from galar_isle import SUN
from galar_stones import shaded, stone

YELLOW_LAWN = 'e4e89c ccd470 a4b050 70843c'.split()
YELLOW_ROCK = 'fcecac f0d07c e0b862 bc8c40 946830 6c4824'.split()
HEIGHTS = {**SUN, 'lawn': YELLOW_LAWN, 'leaf': {1: 'e4e47c', 2: 'bcb648', 3: '84883a', 4: '4c542c'},
           'rock': {1: 'fffaec', 2: 'ece0c4', 3: 'd0c09c', 4: 'ac9870', 5: '846c4c', 8: '48301c', **{9 + i: v for i, v in enumerate(YELLOW_ROCK)}}}
YELLOW_STONE = ['48301c', *YELLOW_ROCK, 'b0b848', '8c983c', '5c7434', 'b09c48', '84703a', 'c0a06c', '94744c', '644a30']


def great_arch():
    """8 x 7: an arch of layered yellow rock over the way; the middle four columns are open"""
    w, h, foot = 128, 112, 108
    out = [(1, foot), (4, 84), (2, 66), (7, 44), (5, 34), (15, 20), (30, 15), (38, 6), (58, 3), (76, 8), (90, 7), (106, 19), (112, 34), (121, 42), (123, 62), (117, 80), (124, 96), (126, foot)]
    gap = [(98, foot), (100, 84), (97, 66), (88, 53), (76, 40), (60, 36), (44, 45), (33, 60), (29, 80), (31, foot)]
    faces = [(out + gap, 3),
             ([(5, 34), (15, 20), (30, 15), (38, 6), (58, 3), (76, 8), (90, 7), (106, 19), (112, 34), (96, 25), (80, 20), (60, 14), (42, 18), (28, 27), (14, 36), (6, 52)], 1),
             ([(6, 52), (14, 36), (28, 27), (42, 18), (60, 14), (62, 20), (44, 27), (30, 37), (20, 48), (15, 66), (17, 90), (15, foot), (1, foot), (4, 84), (2, 66)], 2),
             ([(96, 25), (112, 34), (121, 42), (123, 62), (117, 80), (124, 96), (126, foot), (111, foot), (110, 86), (111, 64), (104, 44)], 5),
             ([(80, 20), (96, 25), (104, 44), (111, 64), (110, 86), (111, foot), (103, foot), (106, 84), (102, 62), (92, 44)], 4),
             ([(31, foot), (29, 80), (33, 60), (44, 45), (60, 36), (76, 40), (88, 53), (97, 66), (100, 84), (98, foot), (93, foot), (94, 86), (90, 70), (80, 56), (71, 47), (60, 44), (49, 52), (39, 65), (35, 82), (36, foot)], 6)]
    c = stone(w, h, faces, cracks=[[(20, 50), (24, 60), (20, 72)], [(56, 18), (60, 26), (56, 34)], [(90, 28), (97, 42)], [(8, 88), (12, 98)], [(114, 66), (112, 78)]])
    for y in (30, 46, 62, 78, 94):                                  # beds of harder rock run right through it, a dark line and a lit lip under it
        for x in range(w):
            v = y + round(1.6 * math.sin(x * .13 + y))
            here = lambda yy: c.get(x, yy)
            if here(v) in (4, 5, 6) and here(v + 1) in (4, 5, 6):
                c.dot(x, v, '5' if here(v) < 5 else '6').dot(x, v + 1, '2' if here(v + 1) < 5 else '4')
    return shaded(c, 8, 7, 64, 106, 62, 5)


def arch(s, bank='ruin', ground='lawn', name='great arch'):
    from galar_fit import fitted
    fitted(s, name, [(great_arch(), bank)], lambda x, y: None if 1 < x < 6 and y > 3 else ground, over={(x, y) for x in range(8) for y in range(3)} | {(x, 3) for x in range(2, 6)},
           note='four wide to walk through, columns 2-5')


# ---- the desert in its pot -----------------------------------------------------------------------------------------------------------------

ORANGE = 'fcd494 f0b468 dc9850 b47840'.split()
POT_ROCK = 'fce4b0 ecb878 cc8c50 a46838 7c4a2c 583024'.split()
DESERT = {'lawn': ORANGE, 'leaf': {1: 'd8cc6c', 2: 'aca048', 3: '747438', 4: '48482c'},
          'rock': {1: 'fff4e0', 2: 'ecd4b0', 3: 'd0b088', 4: 'a88660', 5: '805c40', 8: '40241c', **{9 + i: v for i, v in enumerate(POT_ROCK)}}}
DUNE = '583024 fff0c0 f0b468 e0a054 cc8444 b06c34 f8cc88 f4c078'.split() + ['b8a04c', '7c7434', 'c4a474', '94744c', '5c4636', 'fcd8a0', 'd8c8a4']
DUNES = {' ': 0, **{ch: n + 1 for n, ch in enumerate('KabcdefkgGtTuwW')}}


def blown(n):
    """the floor of the bowl: wind ripples, each tile a wave long; n picks which of them the wind has left"""
    from canvas import Canvas
    c = Canvas(16, 16, DUNES)
    for y in range(16):
        for x in range(16):
            v = y + round(1.4 * math.sin((x + n * 3) * math.pi / 8))
            k, row = v % 8, v // 8 % 2
            on = {0: True, 1: row == 0, 2: row == 1 and x < 12}[n]
            at = (x + row * 9 + n * 5) % 16
            c.dot(x, y, 'c' if on and k == 4 and at < 12 else 'f' if on and k == 5 and 2 < at < 10 else 'b')
    return c


RISE = 'bbkfw'                  # the floor and the four heights: the higher, the more light


def tier(n):
    """height n of the dune: light runs along its N and W rims, its E side lies in shade. On its S side comes the slip face, letter `v`"""
    from galar import edge
    bend = (0, 0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 1, 1, 0, 0, 0)
    low, own = RISE[n - 1] if n > 1 else None, RISE[n]
    def draw(x, y, near):
        d, side = edge(x, y, near, 12, bend)
        if d < 0:
            return low
        if side in ('n', 'w', 'nw', 'sw'):
            return 'a' if d < 3 or n == 4 and d < 6 else RISE[n + 1] if n < 4 and d < 8 else own
        if side in ('e', 'ne', 'se', 's'):
            return 'd' if d < 2 or d < 4 and (x + 2 * y) % 5 < 2 else 'e' if d < 7 else 'a' if d < 9 else own
        return own
    return draw


def slip(end=0):
    """the slip face of the dune, its upper tile: a bright crest, then sand running down in the shade"""
    from canvas import Canvas
    c = Canvas(16, 16, DUNES)
    crest = (1, 1, 0, 0, 0, 0, 1, 1, 2, 2, 2, 2, 2, 1, 1, 1)
    for y in range(16):
        for x in range(16):
            q = x if end < 0 else 15 - x
            if end and q < max(0, y - 4) // 3:
                continue
            k = y - crest[x]
            c.dot(x, y, 'a' if k < 3 else 'c' if k < 4 else 'd' if (x * 3 + k) % 16 in (2, 3, 9) else 'e')
    return c


def foot(low):
    """the lower tile of the slip face, walked on: the shade runs out over the sand"""
    return lambda x, y, near: _foot(x, y, near) or low


def _foot(x, y, near):
    from grounds import E, W
    q = min(x if not near & W else 99, 15 - x if not near & E else 99) - 4
    if q < 0 or q < 9 and (9 - q) ** 2 + y ** 2 * .8 > 90:
        return None
    k = y + (0, 0, 1, 1, 2, 1, 0, 0, 0, 1, 2, 2, 1, 1, 0, 0)[x]
    return 'd' if k < 5 and (x * 3 + y) % 16 in (2, 3, 9) else 'e' if k < 5 else 'd' if k < 9 or k == 9 and x % 2 else 'c' if k < 13 else None


def dune(s, bank='dune'):
    """`1` to `4`: the four heights of one great dune, each inside the last; `v` under a height is its slip face, jumped down, and under that its foot:
    `u` on the floor of the bowl, `x` `y` `z` on the heights 1 to 3"""
    from galar import letter
    for n in (1, 2, 3, 4):
        s.letters[str(n)] = letter(s, 'the dune, height %d' % n, bank, DUNES, tier(n), 0, 'lawn', joins='1234'[n:] + 'vxyz')
    s.know('dune', s.letters['1']['blob'])
    one = lambda e: s.ground_tile([Layer(slip(e), bank)], 0x3B, 'lawn')
    s.letters['v'] = {'name': 'slip face of the dune, jumped down', 'solid': True, 'ledge': 'down', 'fill': [one(0)], 'ends': [one(-1), one(1)], 'holds': 'Cm'}
    for c, low, name in (('u', None, 'floor'), ('x', 'b', 'height 1'), ('y', 'k', 'height 2'), ('z', 'f', 'height 3')):
        s.letters[c] = letter(s, 'the foot of the slip face on the %s, one row right under `v`' % name, bank, DUNES, foot(low), 0, 'lawn', joins='uxyz')


def cairn():
    """1 x 2: flat stones laid one on another"""
    from canvas import Canvas
    c = Canvas(16, 32, DUNES)
    for y, x0, x1, h in ((25, 1, 14, 6), (20, 3, 13, 6), (15, 2, 11, 6), (11, 4, 12, 5), (7, 5, 10, 5)):
        c.box(x0, y, x1, y + h - 1, 'K', 't').h_line(x0 + 1, x1 - 2, y + 1, 'W').v_line(x1 - 1, y + 1, y + h - 2, 'T').h_line(x0 + 2, x1 - 1, y + h - 2, 'T')
        c.dot(x0, y, 0).dot(x1, y, 0)
    return c


def dry_bush():
    """1 x 1"""
    from canvas import Canvas
    c = Canvas(16, 16, DUNES)
    for x0, y0, x1, y1 in ((8, 14, 2, 5), (8, 14, 5, 2), (8, 14, 8, 1), (8, 14, 11, 3), (8, 14, 14, 6), (5, 8, 1, 9), (11, 8, 15, 10), (6, 6, 7, 2), (10, 6, 13, 2)):
        for k in range(13):
            c.dot(round(x0 + (x1 - x0) * k / 12), round(y0 + (y1 - y0) * k / 12), 'u' if k < 5 else 'T' if k < 9 else 'g')
    return c.h_line(4, 12, 15, 'd')
