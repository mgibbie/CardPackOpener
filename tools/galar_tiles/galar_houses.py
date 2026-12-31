"""How GALAR builds: gabled roofs between coping stones, tall chimneys with pots, sash windows with stone sills, painted doors under a
small hood. Seen from the front, light from the upper left. Every house gives [(canvas, bank)]: the house, and its flowers in 'town'.

The letters are those of canvas.HOUSE; a palette for houses keeps their order (HOUSES below gives GALAR's):
    K outline   r R q Q roof   w W v V wall   g G glass   t T wood   * white   e accent: the paint of the door
"""
import math

from build import Layer
from canvas import Canvas
from galar import TOWN

HOUSES = {'stone': '3c3a48 a8b4bc 8494a2 66768a 4c586e f0e4c4 dcc8a0 bca67e 94805e c4e8f0 80b4d0 b48458 7c543c ffffff 4c8c74'.split(),       # slate and honey stone
          'red': '44303a e49a7c c86c52 a24c42 78393a f0e8dc dcd0c0 b8aa9c 8e8078 c4e8f0 80b4d0 b48458 7c543c ffffff 3c6ca4'.split(),           # red tiles, pale stone, brick
          'purple': '3a3048 c4a4e0 9c78c4 7858a4 583e80 fcf4e0 ecdcc0 ccb698 a08a74 c4e8f0 80b4d0 94644a 64403a ffffff dc6c74'.split(),        # the professor's roofs, half timber
          'brick': '402c34 9ca4b4 78829a 5c667e 444c62 d8947c bc705c 9c5648 74403c c4e8f0 80b4d0 ece4d4 bcae9c ffffff c43c48'.split()}         # brick walls, slate, stone trims in t T


# ---- patterns -----------------------------------------------------------------------------------------------------------------------------

def slates(x, y):
    """stone slates in courses of four, a light and a dark one here and there"""
    row, ry = divmod(y, 4)
    k, rx = divmod(x + row % 2 * 4, 8)
    odd = (k % 2, row % 4)
    return 'Q' if ry == 3 else 'q' if rx == 7 else 'r' if ry == 0 and rx < 5 else 'r' if odd == (0, 1) else 'q' if odd == (1, 2) else 'R'


PAN = ['rRRqrRRq', 'RRRqRRRq', 'RRqqRRqq', 'QqqQQqqQ']


def pantiles(x, y):
    """red clay tiles, rounded"""
    row, ry = divmod(y, 4)
    return PAN[ry][(x + row % 2 * 2) % 8]


RUBBLE = ['WWWWWvWWWWWWvWWW', 'WwwWWvWwwwWWvWww', 'WWWWWvWWWWWWvWWW', 'vvvvvvvvvvvvvvvv',
          'WWvWWWWWWvWWWWWW', 'wWvWwwwWWvWwwWWw', 'WWvWWWWWWvWWWWWW', 'vvvvvvvvvvvvvvvv']


def rubble(x, y):
    """coursed stone"""
    return RUBBLE[y % 8][x % 16]


def brickwork(x, y):
    row, ry = divmod(y, 4)
    rx = (x + row % 2 * 4) % 8
    return 'v' if ry == 3 or rx == 7 else 'w' if ry == 0 and rx < 4 else 'W'


def roof_brick(x, y):
    """brick in the roof's colours, for a chimney or a gable of a house of stone"""
    row, ry = divmod(y, 4)
    rx = (x + row % 2 * 4) % 8
    return 'q' if ry == 3 or rx == 7 else 'r' if ry == 0 and rx < 4 else 'R'


def plaster(x, y):
    return 'w' if (x % 16, y % 16) in ((3, 5), (4, 5), (12, 11)) else 'W'


def boards(x, y):
    """upright boards"""
    return 'q' if x % 8 == 7 else 'r' if x % 8 == 0 else 'R'


# ---- parts --------------------------------------------------------------------------------------------------------------------------------

SASH = ['  KKKKKKKKKKKK  ',
        ' KwwwwwwwwwwwwK ',
        ' KvvvvvvvvvvvvK ',
        '  KKKKKKKKKKKK  ',
        '  K**********K  ',
        '  K*gg*gg*gG*K  ',
        '  K*gg*gG*GG*K  ',
        '  K**********K  ',
        '  K*gG*GG*GG*K  ',
        '  KvvvvvvvvvvK  ',
        '  K*gg*gg*gG*K  ',
        '  K*gG*GG*GG*K  ',
        '  K**********K  ',
        ' KKKKKKKKKKKKKK ',
        ' K*wwwwwwwwwwvK ',
        ' KKKKKKKKKKKKKK ']
DOOR = ['     KKKKKK     ',
        '   KKrrrrRRKK   ',
        ' KKrrRRRRRRqqKK ',
        'KrrRRRqqqqqqqqqK',
        'KKKKKKKKKKKKKKKK',
        ' KVVKKKKKKKKVVK ',
        ' KwVKggGGGGKVvK ',
        ' KwVKgGGGGGKVvK ',
        ' KwVKKKKKKKKVvK ',
        ' KwVKeeeeeeKVvK ',
        ' KwVKeKKKKeKVvK ',
        ' KwVKeK**KeKVvK ',
        ' KwVKeKKKKeKVvK ',
        ' KwVKeeeeeeKVvK ',
        ' KwVKe*eeeeKVvK ',
        ' KwVKeKKKKeKVvK ',
        ' KwVKeKeeKtKVvK ',
        ' KwVKeKeeKeKVvK ',
        ' KwVKeKeeKeKVvK ',
        ' KwVKeKKKKeKVvK ',
        ' KwVKeeeeeeKVvK ',
        ' KwVKKKKKKKKVvK ',
        'KKwwwwwwwwwwvvKK',
        'KKKKKKKKKKKKKKKK']
POTS = ['   KtK KtK   ',
        '   KTK KTK   ',
        '  KKKKKKKKK  ',
        ' KwwwwwwwwvK ',
        ' KKKKKKKKKKK ']


def chimney(c, x, y0, y1, look=rubble):
    """a chimney 13 wide with two pots, down to y1 where the roof takes it"""
    c.art(x, y0, POTS)
    c.fill(lambda a, b: True, look, (x + 2, y0 + 5, x + 10, y1))
    c.v_line(x + 1, y0 + 5, y1, 'K').v_line(x + 11, y0 + 5, y1, 'K').v_line(x + 10, y0 + 5, y1, 'V' if look is rubble else 'q')
    return c.h_line(x + 1, x + 11, y1, 'K').h_line(x + 2, x + 10, y0 + 5, 'v')


def roof(c, x0, y0, x1, y1, cover=slates, coping=True):
    """A roof between two gables: ridge tiles above, coping stones at both ends, the gutter and its shade below. Gives the first line of
    wall."""
    c.fill(lambda x, y: True, cover, (x0, y0, x1, y1))
    c.h_line(x0, x1, y0, 'K').h_line(x0, x1, y0 + 1, '*').h_line(x0, x1, y0 + 2, 'r').h_line(x0, x1, y0 + 3, 'Q')
    for x in range(x0 + 7, x1, 8):
        c.dot(x, y0 + 1, 'q').dot(x, y0 + 2, 'q')
    if coping:
        for x, cols in ((x0, 'KwwvQ'), (x1 - 4, 'QvwwK')):
            for k, col in enumerate(cols):
                c.v_line(x + k, y0, y1, col)
            for y in range(y0 + 6, y1, 8):
                c.h_line(x + (1 if x == x0 else 1), x + 3, y, 'V')
        c.h_line(x0, x0 + 4, y0, 'K').h_line(x1 - 4, x1, y0, 'K')
    else:
        c.v_line(x0, y0, y1, 'K').v_line(x1, y0, y1, 'K')
    c.h_line(x0, x1, y1, 'K').h_line(x0 + 1, x1 - 1, y1 + 1, '*').h_line(x0, x1, y1 + 2, 'K').dot(x0, y1 + 1, 'K').dot(x1, y1 + 1, 'K')
    return y1 + 3


def wall(c, x0, y0, x1, y1, look=rubble, quoins=True, shade=True):
    c.fill(lambda x, y: True, look, (x0, y0, x1, y1))
    if quoins:                                            # long and short stones up both corners
        a, b, dark = ('w', 'W', 'V') if look is not brickwork else ('t', 't', 'T')
        for y in range(y0, y1):
            row, ry = divmod(y1 - 1 - y, 4)
            wide = (7 if row % 2 else 5) - x0 % 8            # never past the first tile: the next one stays plain wall
            for k in range(1, wide + 1):
                c.dot(x0 + k, y, dark if ry == 0 or k == wide else a).dot(x1 - k, y, dark if ry == 0 or k == wide else b)
    if shade:
        c.h_line(x0, x1, y0, 'V').h_line(x0, x1, y0 + 1, 'v')
    return c.v_line(x0, y0, y1, 'K').v_line(x1, y0, y1, 'K').h_line(x0, x1, y1, 'K').h_line(x0 + 1, x1 - 1, y1 - 1, 'V')


def gable(c, cx, y0, half, y1, look, steep=1.0, coping='wwv'):
    """The end of a house seen from the front: a pointed wall between two coping stones, its tip at (cx, y0), `half` wide to both sides,
    down to y1."""
    for y in range(y0, y1 + 1):
        r = min(half, (y - y0) / steep)
        for x in range(math.floor(cx - half), math.ceil(cx + half) + 1):
            d = abs(x - cx)
            if d <= r + .5:
                slope = r - d if r < half else half - d + 9
                if r >= half and y - y0 - half * steep < 6:
                    slope = min(slope, (y - y0) / steep - d)
                c.dot(x, y, 'K' if slope < .6 else coping[0 if x < cx else 2] if slope < 3.4 else 'K' if slope < 4.4 else 'v' if slope < 5.4 else look(x, y))
    return c


def timber(c, x0, y0, x1, y1, posts, braces=()):
    """half timber over a plastered wall: rails above and below, upright posts, slanting braces (x at the foot, x at the head)"""
    for y in (y0, y1 - 3):
        c.h_line(x0, x1, y, 'T').h_line(x0, x1, y + 1, 't').h_line(x0, x1, y + 2, 'T')
    for x in posts:
        c.v_line(x, y0, y1, 'T').v_line(x + 1, y0, y1, 't').v_line(x + 2, y0, y1, 'T')
    for a, b in braces:
        n = y1 - y0 - 6
        for k in range(n + 1):
            x = round(a + (b - a) * k / n)
            c.dot(x, y1 - 3 - k, 'T').dot(x + 1, y1 - 3 - k, 't').dot(x + 2, y1 - 3 - k, 'T')
    return c


BOX = ['  l lL  l Ll l  ', ' lrrLyylrrLyyl  ', ' LRRlYYLRRlYYL  ', ' LlLLlLLlLLlLL  ', ' K*vvvvvvvvvVK  ', ' KKKKKKKKKKKKK  ']
ROSES = [' lL  L ', 'lrRlLl ', 'LRqLlrL', ' LllRRl', 'lrRlLqL', 'LRqL lL', ' lL lLl', 'lLrRlL ', ' LRqLl ', '  lLL  ']


def flowers(w, h, boxes=(), roses=()):
    """window boxes and climbing roses, in the 'town' palette"""
    c = Canvas(w, h, TOWN)
    for x, y in boxes:
        c.art(x, y, [r[:16] for r in BOX])
    for x, y in roses:
        c.art(x, y, ROSES)
    return c


# ---- houses -------------------------------------------------------------------------------------------------------------------------------

def cottage(wide=5, door=32, windows=(8, 56), dormers=(56,), pots=(26,), cover=slates, look=rubble, box=True, brick=False):
    """One floor and a steep roof, five high. Places in pixels, on the grid of eight; the door on the grid of sixteen. A dormer breaks
    through the eave."""
    c = Canvas(wide * 16, 80)
    m = c.w - 1
    y = roof(c, 0, 9, m, 42, cover)
    wall(c, 2, y, m - 2, 79, look)
    for x in pots:
        chimney(c, x, 0, 18, roof_brick if brick else look)
    for x in dormers:
        gable(c, x + 7.5, 20, 9, 53, look)
        c.art(x, 32, SASH)
    for x in windows:
        c.art(x, 56, SASH)
    c.art(door, 56, DOOR)
    return c, flowers(c.w, 80, [(x, 72) for x in windows] if box else [])


def farmhouse():
    """HOP's home, seven wide and six high: two floors of stone under red tiles, a brick gable at the left that comes forward"""
    c = Canvas(112, 96)
    y = roof(c, 0, 9, 111, 34, pantiles)
    wall(c, 34, y, 109, 95)
    chimney(c, 58, 0, 18, rubble)
    chimney(c, 90, 0, 18, rubble)
    gable(c, 23.5, 7, 23.5, 95, roof_brick, .8)
    c.v_line(0, 36, 95, 'K').v_line(47, 36, 95, 'K').v_line(48, 38, 94, 'V').h_line(0, 47, 95, 'K')
    for x, y in ((8, 40), (24, 40), (8, 72), (24, 72), (56, 40), (88, 40), (88, 72)):
        c.art(x, y, SASH)
    c.box(16, 23, 31, 33, 'K', 'w').rect(18, 25, 29, 32, 'V').box(20, 26, 27, 32, 'K', 'g')         # the owl hole up in the gable
    c.art(64, 72, DOOR)
    return c, flowers(112, 96, [(8, 56), (24, 56), (88, 56), (56, 56)], [(57, 66)])


# ---- the barn, the silo, the mill ---------------------------------------------------------------------------------------------------------

def barn():
    """a red barn from its gable end, six wide and six high: white trims, a loft door with a beam, two great doors with crosses"""
    c = Canvas(96, 96)

    def planks(x, y):                                     # the same from both sides, so that half of the barn is the other half turned over
        return boards(min(x, 95 - x), y)

    def half(y):                                          # half the width of the roof at a height: steep below, flat above
        pts = [(2, 0), (20, 28), (46, 46)]
        for (a, p), (b, q) in zip(pts, pts[1:]):
            if a <= y <= b:
                return p + (q - p) * (y - a) / (b - a)
        return 46
    for y in range(2, 96):
        r = half(y)
        for x in range(96):
            d = abs(x - 47.5)
            if y < 50 and d <= r + 1.5:
                s = r + 1.5 - d
                c.dot(x, y, 'K' if s < 1 or 6 <= s < 7 else ('w' if x < 48 else 'v') if s < 2.6 else ('W' if x < 48 else 'V') if s < 6 else planks(x, y))
            elif y >= 50 and d <= 43.5:
                c.dot(x, y, 'K' if d > 42.5 else ('*' if x < 48 else 'v') if d > 39.5 else 'K' if d > 38.5 else planks(x, y))
    c.box(36, 24, 59, 45, 'K', '*').box(39, 27, 56, 45, 'K', 'Q').h_line(40, 55, 40, 'K').rect(40, 41, 55, 44, 't').h_line(41, 54, 41, 'w')
    c.h_line(8, 87, 49, 'K').rect(8, 50, 87, 51, '*').h_line(8, 87, 52, 'K')
    c.box(21, 58, 74, 95, 'K', '*').v_line(47, 58, 95, 'K').v_line(48, 58, 95, 'K')
    for x in (24, 48):
        c.box(x, 61, x + 23, 95, 'K')
        c.fill(lambda a, b: True, planks, (x + 1, 62, x + 22, 94))
        for k in range(33):
            a = round(k * 19 / 32)
            for g in (0, 1, 2):
                c.dot(x + 1 + a + g, 62 + k, '*').dot(x + 22 - a - g, 62 + k, '*')
    c.h_line(4, 91, 95, 'K')
    for x in (10, 79):
        c.box(x, 62, x + 6, 74, 'K', '*').rect(x + 2, 64, x + 4, 72, 'G').h_line(x + 1, x + 5, 68, '*')
    return c


def silo():
    """a round silo of boards with iron hoops and a tin hood, two wide and six high"""
    c = Canvas(32, 96)
    for y in range(18, 95):
        for x in range(2, 30):
            k = x - 2
            c.dot(x, y, 'V' if y % 16 in (3, 4) else 'w' if k < 7 else 'W' if k < 17 else 'v' if k < 24 else 'V')
    for y in range(2, 20):
        r = 15.5 * math.sqrt(max(0, 1 - ((20 - y) / 18) ** 2))
        for x in range(32):
            d = x - 15.5
            if abs(d) <= r:
                f = d / max(r, 1)
                c.dot(x, y, 'r' if f < -.45 else 'R' if f < .25 else 'q' if f < .75 else 'Q')
    c.outline('K').h_line(1, 30, 20, 'K').h_line(2, 29, 21, 'V')
    c.v_line(2, 18, 94, 'K').v_line(29, 18, 94, 'K').h_line(2, 29, 95, 'K').rect(14, 0, 17, 3, 'K').h_line(15, 16, 1, 'v')
    for y in range(26, 92, 4):
        c.h_line(20, 24, y, 'K')
    return c.v_line(20, 24, 93, 'K').v_line(24, 24, 93, 'K')


def windmill(turn=.62):
    """a tower mill, seven wide and nine high: pale stone, a boat-shaped cap, four sails with cloth, a gallery half way up"""
    c, over = Canvas(112, 144), Canvas(112, 144)
    for y in range(40, 144):                               # the tower: pale stone, its right side in shade
        r = 17 + (y - 40) // 16 * 2
        for x in range(112):
            d = x - 55.5
            if abs(d) <= r:
                k = rubble(x, y)
                shade = {'W': 'v', 'v': 'V', 'w': 'W'}
                c.dot(x, y, 'K' if abs(d) > r - 1 else 'w' if d < 3 - r else shade[k] if x > 71 else k)
    for y in range(18, 45):                                # the cap
        r = 22 * math.sqrt(max(0, 1 - ((44 - y) / 27) ** 2))
        for x in range(112):
            d = x - 55.5
            if abs(d) <= r:
                f = d / r + (y % 4 == 3) * .3
                c.dot(x, y, 'K' if abs(d) > r - 1 else 'r' if f < -.4 else 'R' if f < .2 else 'q' if f < .75 else 'Q')
    c.h_line(33, 78, 44, 'K').h_line(34, 77, 45, 'w').h_line(34, 77, 46, 'V').h_line(33, 78, 47, 'K').rect(54, 15, 57, 18, 'K')
    c.box(26, 98, 85, 102, 'K', 't').h_line(27, 84, 101, 'T')                                          # the gallery
    for x in range(27, 85, 7):
        c.v_line(x, 90, 98, 'K')
    c.h_line(26, 85, 90, 'K').h_line(27, 84, 91, 't').h_line(26, 85, 92, 'K')
    for x in range(30, 84, 13):
        c.dot(x, 103, 'K').dot(x + 1, 103, 'T').dot(x + 2, 103, 'K').dot(x + 1, 104, 'K')
    c.art(48, 72, SASH).art(48, 120, DOOR)
    tower, c = c, over
    for k in range(4):                                     # the sails: a spar, a lattice on one side of it, cloth on its outer half
        a = turn + k * math.pi / 2
        ux, uy = math.cos(a), math.sin(a)
        for y in range(144):
            for x in range(112):
                u, v = (x - 55.5) * ux + (y - 55.5) * uy, -(x - 55.5) * uy + (y - 55.5) * ux
                if 0 <= u <= 54 and abs(v) <= 1.6:
                    c.dot(x, y, 'K' if abs(v) > 1.1 or u > 53 else 't')
                elif 13 <= u <= 53 and 1.6 < v <= 14.4:
                    edge = v > 13.2 or u < 14.2 or u > 51.8
                    c.dot(x, y, 'K' if edge else 'T' if v > 11.8 or (u - 13) % 8 < 1.3 else '*' if u % 8 < 5 or v < 5 else 'w')
    for y in range(48, 64):
        for x in range(48, 64):
            d = math.hypot(x - 55.5, y - 55.5)
            if d <= 5.6:
                c.dot(x, y, 'K' if d > 4.6 else 't' if x < 56 else 'T')
    return tower.paste(over, 0, 0)


# ---- the professor's houses, and the boathouse --------------------------------------------------------------------------------------------

def manor(wide=7, gables=((79.5, 24),), pots=(18,), door=16, lower=(40, 64, 88), upper=(16, 40), steep=.8, top=14):
    """Two floors under a purple roof, seven high: stone below, half timber above, wide gables whose upper floor stands forward."""
    c = Canvas(wide * 16, 112)
    m = c.w - 1
    y = roof(c, 0, 13, m, 46)
    for x in pots:
        chimney(c, x, 0, 26, rubble)
    wall(c, 3, y, m - 3, 76, plaster, quoins=False)
    timber(c, 4, y + 1, m - 4, 77, [4, m - 6] + [x for x in range(32, m - 20, 24)], [(8, 14), (m - 10, m - 16)])
    wall(c, 3, 78, m - 3, 111)
    c.h_line(1, m - 1, 77, 'K')
    for x in upper:
        c.art(x, 56, SASH)
    for cx, half in gables:
        a, b = round(cx - half + .5), round(cx + half - .5)
        gable(c, cx, top, half, 77, plaster, steep, 'rRq')
        c.fill(lambda x, y: y > 46, plaster, (a + 1, 47, b - 1, 77)).v_line(a, 46, 77, 'K').v_line(b, 46, 77, 'K')
        timber(c, a + 1, 48, b - 1, 77, [a + 1, b - 3], [(a + 4, a + 9), (b - 6, b - 11)])
        k = round(cx + .5)
        w = round(half * .55)
        c.h_line(k - w, k + w - 1, 34, 'T').h_line(k - w, k + w - 1, 35, 't').h_line(k - w, k + w - 1, 36, 'T')      # a collar, three struts
        for x in (k - 10, k - 1, k + 8):
            c.v_line(x, 36, 47, 'T').v_line(x + 1, 36, 47, 't').v_line(x + 2, 36, 47, 'T')
        c.art(k - 16, 56, SASH).art(k, 56, SASH)
        c.h_line(a - 1, b + 1, 77, 'K').h_line(a - 1, b + 1, 78, 't').h_line(a - 1, b + 1, 79, 'K')
    for x in lower:
        c.art(x, 88, SASH)
    c.art(door, 88, DOOR)
    return c


def magnolia():
    """MAGNOLIA's house, seven wide and seven high, roses at its door"""
    c = manor()
    return c, flowers(112, 112, [(40, 104), (64, 104), (88, 104)], [(9, 88), (9, 98), (32, 78), (32, 88)])


def laboratory():
    """the laboratory of WEDGEHURST, nine wide and seven high: the same house, longer, with a glass dome for a telescope on its roof"""
    c = manor(9, ((31.5, 24), (111.5, 24)), (), 64, (16, 32, 96, 112), (), 1, 16)
    dome, cx = Canvas(144, 112), 71.5
    for y in range(0, 22):
        r = 17 * math.sqrt(max(0, 1 - ((21 - y) / 20.5) ** 2))
        for x in range(144):
            d = x - cx
            if abs(d) <= r:
                f = d / max(r, 1)
                dome.dot(x, y, 'K' if abs(d) > r - 1 else '*' if -.62 < f < -.4 and y < 17 else 'w' if abs(abs(f) - .33) < .05 else 'g' if f < .15 else 'G')
    dome.rect(76, 4, 81, 19, 'Q').v_line(75, 4, 19, 'K').v_line(82, 5, 19, 'K')            # the slit, a brass tube looks out of it
    for k in range(11):
        dome.h_line(76 + k, 80 + k, 10 - k, 't').dot(75 + k, 10 - k, 'K').dot(81 + k, 10 - k, 'K').dot(76 + k, 10 - k, 'w')
    dome.h_line(86, 91, 0, 'K')
    dome.box(52, 20, 91, 25, 'K', 'w').h_line(53, 90, 23, 'V').h_line(53, 90, 24, 'v')
    c.paste(dome, 0, 0)
    c.fill(lambda x, y: True, plaster, (57, 51, 86, 73)).fill(lambda x, y: y > 80, rubble, (57, 80, 86, 87))
    for y in range(51, 74):                                                                 # the sign: half red, half white
        for x in range(60, 84):
            d = math.hypot(x - 71.5, y - 63.5)
            if d <= 11.3:
                c.dot(x, y, 'K' if d > 10 or abs(y - 63.5) < 1 or d < 4.2 else 'e' if y < 63 else '*')
    c.rect(70, 62, 73, 65, '*')
    c.px[48:80, 72:88] = c.px[48:80, 56:72][:, ::-1]                                         # both halves alike: half the pieces
    return c, flowers(144, 112, [(16, 104), (32, 104), (96, 104), (112, 104)])


def boathouse():
    """a boathouse of blue-grey boards with white trims, four wide and five high; its open door looks at the lake, a bow lies in it"""
    c = Canvas(64, 80)
    wall(c, 4, 30, 59, 79, boards, quoins=False)
    gable(c, 31.5, 4, 31.5, 44, boards, .95, 'wWv')
    for x, k in ((5, '*'), (6, '*'), (57, 'v'), (58, 'v')):
        c.v_line(x, 42, 78, k)
    c.box(24, 22, 39, 32, 'K', '*').rect(26, 24, 37, 30, 'g').v_line(31, 24, 30, '*').v_line(32, 24, 30, '*').rect(33, 27, 37, 30, 'G')
    c.box(12, 40, 51, 79, 'K', '*').box(15, 43, 48, 79, 'K', 'Q')
    for y in range(52, 80):                              # the bow
        r = min(13, (y - 51) * .9)
        for x in range(64):
            d = abs(x - 31.5)
            if d <= r:
                c.dot(x, y, 'K' if d > r - 1 else '*' if y < 56 or d > r - 3 else 'e' if y % 8 < 7 else 'K')
    return c.h_line(16, 47, 44, 'K').h_line(4, 59, 79, 'K')


# ---- shops and stations -------------------------------------------------------------------------------------------------------------------

def put(s, name, drawing, bank, door=None, over=1, grounds=('lawn',), casts=True, **how):
    """a house on the set: `drawing` is a canvas or (house, flowers). `casts`: it throws the shade of a plain block; not so a mill with sails"""
    layers = [Layer(drawing, bank)] if isinstance(drawing, Canvas) else [Layer(drawing[0], bank), Layer(drawing[1], 'town')]
    if casts and 'windmill' not in name:
        s.casts.append(name)
    return s.thing(name, layers, over, door=door, grounds=grounds, **how)
