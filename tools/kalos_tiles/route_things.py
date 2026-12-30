"""What stands beside Routes 5 and 22: a skate park, a running track, a high waterfall, the hall before Victory Road."""
import math

from canvas import Canvas
from grounds import LEAF, STONE
from parts import eave, slates, wall

# a skate park's own colours: steel in pale blue, wood in orange, cones and yellow edges
SKATE_COLOURS = '414a6a ffffff dee6f6 b4c5e6 8b9cc5 6a7bac ffd59c f6a45a d57b39 9c5231 ffe64a cd9c39 bdbdc5 83838b f65a39'.split()
SKATE = {' ': 0, 'K': 1, '*': 2, 'a': 3, 'b': 4, 'c': 5, 'd': 6, 'o': 7, 'O': 8, 'q': 9, 'Q': 10, 'y': 11, 'Y': 12, 'g': 13, 'G': 14, 'r': 15}

# painted ground: line, white line, light, middle, dark, seam. The same pictures in three palettes.
PAINT = {' ': 0, 'K': 1, '*': 2, 'l': 3, 'm': 4, 'd': 5, 's': 6}
ORANGE = '9c5a41 fff6e6 f6b47b eea462 de8b4a d5834a'.split()
SKY = '4a5a8b f6faff a4c5ee 8bb4e6 739cd5 6a94cd'.split()
CLAY = '8b4a41 fff6ee de8b73 d57b62 c56a52 bd6252'.split()


def paint(x, y):
    """smooth ground with a grain so faint that it does not shimmer"""
    return 'l' if (x, y) in ((3, 2), (11, 6), (6, 12), (14, 13)) else 'd' if (x, y) in ((8, 3), (1, 9), (12, 11)) else 'm'


def u_ramp(x, wide=96, deck=16, curve=16, tall=14):
    """how high a half-pipe stands at column x"""
    x = min(x, wide - 1 - x)
    if x < deck:
        return tall
    if x < deck + curve:
        t = (x - deck + .5) / curve
        return tall * (1 - math.sqrt(max(0, 1 - (1 - t) ** 2)))
    return 0


def half_pipe():
    """six wide, four high: two decks, two curves, a flat between them that is open at both ends"""
    c = Canvas(96, 64, SKATE)
    for x in range(96):
        z = round(u_ramp(x))
        near = min(x, 95 - x)
        if near >= 32:
            continue
        left = x < 48
        for y in range(16 - z, 64 - z):
            if near < 13:
                k = 'g' if (y - 16 + z) % 12 == 11 else 'a' if near > 1 else '*'
            elif near < 16:
                k = 'y' if near < 15 else 'Y'
            else:
                band = (near - 16) // 4
                k = ('dcba' if left else 'cbaa')[band]
                if (y - 16 + z) % 16 == 15:
                    k = 'dcb'['dcba'.index(k)] if k != 'a' and k != 'd' else 'd' if k == 'd' else 'b'
            c.dot(x, y, k)
        c.dot(x, 16 - z, 'K').dot(x, 63 - z, 'K')
        for y in range(64 - z, 64):                   # the cut side: orange boards on a dark frame
            c.dot(x, y, 'K' if y == 63 or near in (0, 15) else 'o' if y == 64 - z else 'Q' if (y - 50) % 5 == 4 else 'O')
    for x in (0, 95):
        c.v_line(x, 2, 63, 'K')
    return c


def quarter_pipe():
    """three wide, two high, seen from the front: one rides up it to the north"""
    c = Canvas(48, 32, SKATE)
    c.rect(0, 0, 47, 7, 'a').h_line(0, 47, 1, '*').rect(0, 6, 47, 7, 'y').h_line(0, 47, 8, 'Y')
    for y, k in ((9, 'd'), (12, 'c'), (16, 'b'), (21, 'a')):
        c.rect(0, y, 47, 28, k)
    for x in (15, 32):
        for y in range(10, 28):
            c.dot(x, y, {'d': 'd', 'c': 'd', 'b': 'c', 'a': 'b'}['d' if y < 12 else 'c' if y < 16 else 'b' if y < 21 else 'a'])
    for x in (0, 1, 2, 45, 46, 47):
        c.v_line(x, 0, 28, 'K' if x in (0, 47) else 'O' if x < 24 else 'Q')
    return c.h_line(0, 47, 0, 'K').h_line(0, 47, 29, 'c').h_line(1, 46, 30, 'K')


def grind_rail():
    """a steel pipe on three posts, three wide"""
    c = Canvas(48, 16, SKATE)
    for x in (4, 22, 41):
        c.box(x, 5, x + 2, 13, 'K').v_line(x + 1, 5, 12, 'G').h_line(x - 1, x + 3, 14, 'K')
    return c.box(1, 3, 46, 7, 'K', 'y').h_line(2, 45, 4, '*').h_line(2, 45, 6, 'Y')


def grind_box():
    """a low box to slide over, steel along its edges, two wide"""
    c = Canvas(32, 16, SKATE)
    c.box(0, 1, 31, 14, 'K', 'o').rect(1, 8, 30, 13, 'O').h_line(1, 30, 2, '*').h_line(1, 30, 7, 'y').h_line(1, 30, 8, 'Y').h_line(1, 30, 13, 'q')
    for x in (10, 21):
        c.v_line(x, 3, 6, 'O').v_line(x, 9, 13, 'q')
    return c


def cone():
    c = Canvas(16, 16, SKATE)
    for y in range(2, 13):
        half = 1 + (y - 2) * .36
        for x in range(16):
            d = x - 7.5
            if abs(d) <= half:
                c.dot(x, y, 'K' if abs(d) > half - 1 or y == 2 else ('*' if d < 1 else 'a') if y in (6, 7, 8) else 'O' if d < -1 else 'r')
    return c.box(2, 12, 13, 14, 'K', 'r').h_line(3, 12, 13, 'q')


def slide_rail(part):
    """a long rail from an upper level down to a lower one, one wide: 'top' stands above the wall, 'wall' lies over it, 'foot' below"""
    c = Canvas(16, 16, SKATE)
    a, b = {'top': (6, 15), 'wall': (0, 15), 'foot': (0, 10)}[part]
    c.v_line(6, a, b, 'K').v_line(7, a, b, '*').v_line(8, a, b, 'y').v_line(9, a, b, 'Y').v_line(10, a, b, 'K')
    if part == 'top':
        c.box(5, 4, 11, 7, 'K', 'y').h_line(6, 10, 5, '*')
    if part == 'foot':
        c.box(5, 9, 11, 13, 'K', 'y').h_line(6, 10, 10, '*').h_line(6, 10, 12, 'Y')
    return c


def running_rail(near):
    """the white rail round a running track"""
    c = Canvas(16, 16, STONE)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if e or w:
        a, b = 0 if w else 7, 15 if e else 8
        for y in (3, 8):
            c.h_line(a, b, y - 1, 'd').h_line(a, b, y, '*').h_line(a, b, y + 1, '*').h_line(a, b, y + 2, 'd')
    if n or s:
        a, b = 0 if n else 3, 15 if s else 12
        c.v_line(6, a, b, 'd').v_line(7, a, b, '*').v_line(8, a, b, '*').v_line(9, a, b, 'd')
    if not (n and s and not (e or w)):
        c.box(5, 1, 10, 14, 'd', '*').v_line(9, 2, 13, 'b').h_line(5, 10, 15, 'K')
    return c


def hurdle():
    """a red and white bar on two legs, one lane wide, seen from the side of the track"""
    c = Canvas(16, 16, SKATE)
    for x in (2, 12):
        c.v_line(x, 5, 14, 'K').v_line(x + 1, 5, 13, 'g').h_line(x - 1, x + 2, 14, 'K')
    c.box(0, 2, 15, 6, 'K', '*')
    return c.rect(4, 3, 7, 5, 'r').rect(12, 3, 14, 5, 'r').h_line(1, 14, 5, 'a').rect(4, 5, 7, 5, 'q')


def start_line():
    """a chequered band across two lanes, painted on the ground"""
    c = Canvas(16, 32, SKATE)
    for y in range(3, 29):
        for x in range(4, 12):
            c.dot(x, y, '*' if (x // 4 + (y - 3) // 4) % 2 else 'd')
    return c


SEA = {' ': 0, '*': 1, 'a': 2, 'b': 11, 'c': 12, 'd': 13, 'e': 7, 'f': 8, 'g': 9}           # General's palette 4


def streaks(x, y):
    """falling water: threads of light that shift from column to column, the same again after 16 rows"""
    k = (x * 5 + 3) % 8
    t = (y + [0, 5, 11, 3, 8, 14, 6, 1][x % 8]) % 16
    if k in (0, 5):
        return '*' if t < 5 else 'a' if t < 9 else 'b'
    if k in (2, 6):
        return 'a' if t < 3 else 'b' if t < 9 else 'c'
    return 'b' if t < 4 else 'c' if t < 12 else 'd'


def fall(part):
    """one tile of a high fall: 'crest', 'body', 'foot' (it breaks into foam) and 'foam' on the pool below"""
    c = Canvas(16, 16, SEA)
    if part == 'crest':
        for y in range(16):
            for x in range(16):
                c.dot(x, y, 'd' if y < 4 else 'c' if y < 7 else 'b' if y < 9 else 'a' if y < 11 else '*' if y == 11 else streaks(x, y))
        return c
    if part == 'foam':
        for x in range(16):
            low = 8 + round(2.4 * math.sin(x / 16 * 2 * math.pi) + 1.2 * math.cos(x / 8 * 2 * math.pi))
            for y in range(low + 1):
                c.dot(x, y, '*' if y < low - 4 else 'a' if y < low - 1 else 'b')
        for x, y in ((2, 13), (3, 13), (9, 12), (10, 12), (11, 12), (13, 14)):
            c.dot(x, y, 'b')
        return c
    c.fill(lambda x, y: True, streaks)
    if part == 'foot':
        for cx, cy, r in ((1, 14, 4.2), (6, 12, 3.8), (11, 14, 4.4), (15.5, 13, 3.6), (-.5, 13, 3.6)):
            for y in range(16):
                for x in range(16):
                    d = math.hypot(x - cx, y - cy)
                    if d < r:
                        c.dot(x, y, 'b' if d > r - 1 and y < cy - 1 else 'a' if (x - cx) + (y - cy) > r * .75 else '*')
    return c


def reeds():
    """a clump of reeds with brown heads, standing in the shallow edge of a pond"""
    c = Canvas(16, 16, LEAF)
    for x, top, lean in ((2, 5, 0), (4, 2, 0), (6, 6, 1), (8, 3, 0), (10, 1, 0), (12, 5, 1), (14, 7, 0)):
        for y in range(top, 15):
            c.dot(x + (lean if y < top + 4 else 0), y, 'L' if y < 8 else 'd').dot(x + 1, y, 'D')
        c.dot(x + lean, top, 'l')
    for x, y in ((4, 2), (10, 1), (8, 5)):
        c.rect(x, y, x + 1, y + 3, 'b').dot(x, y, 'o')
    return c


BALL_SIGN = ['  KKKKK  ', ' KeeeeeK ', 'Ke**eeeeK', 'KeeKKKeeK', 'KKKK*KKKK', 'K**KKK**K', 'K*******K', ' K*****K ', '  KKKKK  ']
LEAGUE = '414162 cdcdf6 9c9cd5 7373b4 525283 fffaf2 e6e2de c5bdc5 948ba4 ffeea4 dead41 f6cd5a 9c6a31 ffffff cd3952'.split()


def flag(c, x, y):
    c.v_line(x, y, y + 22, 'K').v_line(x + 1, y, y + 22, 'g').v_line(x + 2, y + 1, y + 22, 'K')
    for i in range(11):
        dip = round(1.4 * math.sin(i / 10 * 2 * math.pi))
        for j in range(9):
            c.dot(x + 3 + i, y + 1 + j + dip, 'K' if j in (0, 8) or i == 10 else '*' if j == 1 else 'e')
    return c


def league_hall():
    """The hall before Victory Road, seven wide and seven high: flags, a gable with a ball in it, six pillars, broad steps. The door
    is in the row above the last; the last is the steps."""
    c = Canvas(112, 112)
    flag(c, 9, 0), flag(c, 89, 0)
    c.fill(lambda x, y: True, slates, (4, 22, 107, 47)).box(4, 22, 107, 47, 'K').h_line(5, 106, 23, '*').h_line(5, 106, 24, 'r').v_line(5, 23, 46, '*').v_line(106, 23, 46, 'Q')
    y = eave(c, 1, 110, 46)
    wall(c, 4, y, 107, 95, 'ashlar', corners=False)
    c.rect(5, y, 106, 58, 'w').h_line(5, 106, y, 'v').h_line(5, 106, 57, 'v').h_line(5, 106, 58, 'V')
    c.rect(26, 59, 85, 95, 'V')                                                # shade behind the pillars
    c.box(38, 62, 73, 95, 'K', 'v').rect(40, 64, 71, 95, 'K')
    for k in range(2):                                                         # a gilded door of two wings
        x = 48 + 8 * k
        c.box(x, 72, x + 7, 95, 'K', 'G').rect(x + 1, 73, x + 6, 74, 'g').rect(x + 2, 77, x + 5, 82, 'T').rect(x + 2, 85, x + 5, 91, 'T').v_line(x + 1, 75, 94, 'g')
    c.rect(42, 66, 69, 70, 'e').h_line(42, 69, 66, '*')
    for x in (41, 66):
        c.box(x, 72, x + 5, 90, 'K', 'W').v_line(x + 1, 73, 89, '*')
    for x in (6, 24, 74, 92):                                                  # pillars
        c.box(x, 60, x + 13, 93, 'K', 'W').rect(x + 1, 61, x + 3, 92, '*').v_line(x + 4, 61, 92, 'w').v_line(x + 7, 63, 90, 'v').v_line(x + 10, 63, 90, 'v').rect(x + 11, 61, x + 12, 92, 'V')
        c.box(x - 2, 57, x + 15, 62, 'K', 'w').h_line(x - 1, x + 14, 61, 'v').box(x - 2, 90, x + 15, 95, 'K', 'w').h_line(x - 1, x + 14, 94, 'v')
    for k in range(25):                                                        # the gable
        a, b = 55 - k * 1.7, 56 + k * 1.7
        c.h_line(round(a), round(b), 24 + k, 'W')
        for j, s in enumerate('K*wv'):
            c.dot(round(a) - 4 + j, 24 + k, s).dot(round(b) + 4 - j, 24 + k, s if s != '*' else 'v')
            c.dot(round(a) - 5 + j, 24 + k, s).dot(round(b) + 5 - j, 24 + k, s if s != '*' else 'v')
    c.h_line(53, 58, 22, 'K').h_line(52, 59, 23, 'K').rect(53, 23, 58, 23, 'w')
    c.box(9, 48, 102, 52, 'K', 'w').h_line(10, 101, 51, 'v').h_line(10, 101, 49, '*')
    big = Canvas(18, 18)
    for a in range(18):
        for b in range(18):
            d = math.hypot(a - 8.5, b - 8.5)
            if d <= 8.6:
                big.dot(a, b, 'K' if d > 7.5 or d > 2.8 and abs(b - 8.5) < 1.2 else '*' if d <= 1.6 else 'K' if d <= 2.8 else 'e' if b < 8 else '*')
    c.paste(big, 47, 29)
    for k in range(4):                                                         # broad steps between two cheeks
        c.rect(12, 96 + 4 * k, 99, 97 + 4 * k, 'w').h_line(12, 99, 98 + 4 * k, 'W').h_line(12, 99, 99 + 4 * k, 'V')
    for x in (0, 96):
        c.box(x, 92, x + 15, 111, 'K', 'W').rect(x + 1, 93, x + 14, 97, 'w').h_line(x + 1, x + 14, 93, '*').h_line(x + 1, x + 14, 98, 'v').rect(x + 1, 106, x + 14, 110, 'v')
    return c.h_line(16, 95, 111, 'V')
