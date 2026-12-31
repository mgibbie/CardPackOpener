"""Malie: dark tiled roofs with turned-up eaves, the red gate, the library, lanterns; and the things of its garden."""
import math

from canvas import Canvas
from grounds import cut_corner, depth, LEAF
from plants import clump

MALIE = '2c2a38 9cb0b8 60788c 465a70 303e54 fcf4e0 e8d8b8 c4a884 8c7464 fce8a0 f0b458 b47850 6c4440 ffffff d84848'.split()
RED_ROOF = '2c2a38 f0a08c cc6050 a04444 6c3040 fcf4e0 e8d8b8 c4a884 8c7464 fce8a0 f0b458 b47850 6c4440 ffffff f0c04c'.split()
GARDEN = '30343c f4f2e8 dcd8c8 b8b4ac 8c8a90 646674 ece4d0 d4c8ac 9cdce4 5cb4d0 3c8cb8 e05048 a83440 f4c85c 88a860'.split()
GARDENS = dict(zip('KabcdeSsABCrRyl', range(1, 16)))

SHOJI = ['KKKKKKKKKKKKKK', 'KtttttttttttTK', 'KtGGGKGGKGGGTK', 'KtGGGKGGKGGGTK', 'KtKKKKKKKKKKTK', 'KtGGGKGGKGGGTK', 'KtGGgKggKgggTK', 'KtKKKKKKKKKKTK', 'KtgggKggKgggTK', 'KTTTTTTTTTTTTK', 'KKKKKKKKKKKKKK']
SLIDING = ['KKKKKKKKKKKKKKKK', 'KttttttttttttttK', 'KtKKKKKKKKKKKKTK', 'KtKGGKGKKGKGGKTK', 'KtKGGKGKKGKGGKTK', 'KtKKKKKKKKKKKKTK', 'KtKGGKGKKGKGGKTK', 'KtKGgKgKKgKggKTK', 'KtKKKKKKKKKKKKTK', 'KtKggKgKKgKggKTK', 'KtKggKgKKgKggKTK', 'KtKKKKKKKKKKKKTK', 'KtKTTTTKKTTTTKTK', 'KtKTTTTKKTTTTKTK', 'KtKTTTTKKTTTTKTK', 'KKKKKKKKKKKKKKKK']
PAPER = [' KKKK ', 'KeeeeK', 'KeG*eK', 'KeGGeK', 'KeegeK', ' KKKK ', '  KK  ']      # a paper lantern that hangs


def ribs(x, y):
    """rows of round tiles that run down the roof, a seam every eight"""
    k = x % 4
    if y % 8 == 7:
        return 'Q'
    return 'r' if k == 0 and y % 8 < 5 else 'R' if k < 3 else 'q'


def swept(c, x0, y0, x1, y1, lean=12, ridge=True):
    """a roof whose sides swing out and whose corners turn up; y1 is the lower edge in the middle"""
    tall = y1 - y0

    def edge(y):
        f = max(0, (y1 - y) / tall)
        return round(lean * f ** .55)

    for y in range(y0, y1 + 1):
        a, b = x0 + edge(y), x1 - edge(y)
        for x in range(a, b + 1):
            c.dot(x, y, 'K' if x in (a, b) else 'r' if x < a + 3 else 'Q' if x > b - 3 else ribs(x, y))
        if y < y1:
            for k in range(edge(y + 1), edge(y)):
                c.dot(x0 + k, y, 'K').dot(x1 - k, y, 'K')
    # the edge: round ends of the tiles, corners turned up
    c.h_line(x0 + 3, x1 - 3, y1 + 1, 'Q')
    for x in range(x0, x1 + 1):
        up = max(0, 4 - min(x - x0, x1 - x))
        c.dot(x, y1 + 2 - up, 'r' if x % 4 < 2 else 'R').dot(x, y1 + 3 - up, 'K').dot(x, y1 + 1 - up, 'K' if up else 'Q')
        if up > 1:
            for y in range(y1 + 4 - up, y1 + 4):
                c.dot(x, y, 0)
    if ridge:
        a, b = x0 + lean - 3, x1 - lean + 3
        c.box(a, y0 - 3, b, y0 + 1, 'K', 'R').h_line(a + 1, b - 1, y0 - 2, 'r')
        for x, s in ((a - 1, 1), (b + 1, -1)):
            c.rect(min(x, x + s * 2), y0 - 5, max(x, x + s * 2), y0 - 1, 'K').dot(x + s, y0 - 4, 'r').dot(x + s, y0 - 3, 'R').dot(x + s, y0 - 2, 'q')
    return y1 + 4


def paper_wall(c, x0, y0, x1, y1):
    """pale plaster between dark posts, a wooden foot"""
    c.rect(x0, y0, x1, y1, 'w').rect(x1 - 5, y0, x1, y1, 'W').rect(x0, y0, x1, y0 + 2, 'V').box(x0, y0 - 1, x1, y1, 'K')
    c.rect(x0 + 1, y1 - 7, x1 - 1, y1 - 1, 't').h_line(x0 + 1, x1 - 1, y1 - 8, 'K').h_line(x0 + 1, x1 - 1, y1 - 1, 'T')
    for x in range(x0 + 4, x1, 4):
        c.v_line(x, y1 - 7, y1 - 1, 'T')
    for x in (x0 + 1, x1 - 3):
        c.rect(x, y0, x + 2, y1 - 1, 't').v_line(x + 2, y0, y1 - 1, 'T')
    c.v_line(x0 + 4, y0 + 3, y1 - 8, 'K').v_line(x1 - 4, y0 + 3, y1 - 8, 'K')
    return c


def malie_house(wide=5, door=32, windows=(8, 56), curtain=None, floors=1):
    """a town house of Malie; `curtain` hangs a cloth over the door"""
    c = Canvas(wide * 16, 80 + (floors - 1) * 32)
    m = c.w - 1
    if floors == 2:
        y = swept(c, 6, 8, m - 6, 28, 12)
        paper_wall(c, 11, y, m - 11, y + 26)
        for x in range(16, m - 24, 16):
            c.art(x, y + 5, SHOJI)
        top = 40
        y = swept(c, 0, top + 8, m, top + 20, 8, False)
        c.h_line(8, m - 8, top + 8, 'K')
    else:
        y = swept(c, 0, 8, m, 42, 14)
    foot = c.h - 1
    paper_wall(c, 4, y, m - 4, foot)
    for x in windows:
        c.art(x + 1, foot - 22, SHOJI)
    c.art(door, foot - 15, SLIDING)
    if curtain:
        c.box(door - 5, foot - 25, door + 20, foot - 21, 'K', 't')
        for x in range(door - 4, door + 20):
            k = (x - door + 4) % 8
            c.v_line(x, foot - 20, foot - 14, 'K' if k == 7 else curtain).dot(x, foot - 13, 'K')
        for x in range(door - 2, door + 19, 8):
            c.box(x, foot - 18, x + 2, foot - 16, '*')
    for x in (door - 9, door + 19):
        c.art(x, y + 1 if not curtain else foot - 13, PAPER)
    return c


def library():
    """Malie's library: three roofs, one over the other, nine wide and eleven high"""
    c = Canvas(144, 176)
    c.box(70, 0, 73, 12, 'K', 'G')
    y = swept(c, 36, 12, 107, 34, 16)
    paper_wall(c, 48, y, 95, y + 20)
    for x in (57, 73):
        c.art(x, y + 3, SHOJI)
    y = swept(c, 20, 60, 123, 78, 14, False)
    c.h_line(34, 109, 60, 'K')
    paper_wall(c, 32, y, 111, y + 22)
    for x in (41, 57, 73, 89):
        c.art(x, y + 4, SHOJI)
    y = swept(c, 0, 104, 143, 126, 14, False)
    c.h_line(14, 129, 104, 'K')
    paper_wall(c, 8, y, 135, 175)
    for x in (17, 33, 97, 113):
        c.art(x, 153, SHOJI)
    # the porch: two red posts, a board, a double door
    c.box(50, 136, 93, 142, 'K', 'e').h_line(51, 92, 137, 'r')
    for x in (52, 87):
        c.box(x, 142, x + 4, 175, 'K', 'e').v_line(x + 1, 143, 174, '*')
    c.box(60, 129, 83, 139, 'K', 't')
    for x in range(63, 82, 5):
        c.h_line(x, x + 2, 132, 'G').h_line(x, x + 2, 135, 'G').v_line(x + 1, 131, 137, 'G')
    c.art(56, 160, SLIDING).art(72, 160, SLIDING)
    c.art(44, 143, PAPER).art(94, 143, PAPER)
    return c


def hall():
    """the Kantonian Gym: a broad hall of dark wood under one great roof, eight wide and seven high"""
    c = Canvas(128, 112)
    y = swept(c, 0, 10, 127, 58, 22)
    # a gable in the middle of the roof
    for yy in range(22, 56):
        k = round((yy - 22) * .95) + 2
        for x in range(64 - k, 64 + k):
            e = min(x - (64 - k), 63 + k - x)
            c.dot(x, yy, 'K' if e == 0 else 'r' if e < 3 and x < 64 else 'q' if e < 3 else 'K' if e == 3 else 'w' if yy < 52 else 'v')
    c.box(56, 38, 71, 52, 'K', '*').fill(lambda x, y: (x - 63.5) ** 2 + (y - 45) ** 2 < 26, lambda x, y: 'e' if y < 45 else 'V', (57, 39, 70, 51)).h_line(58, 69, 45, 'K')
    paper_wall(c, 5, y, 122, 111)
    for x in (9, 25, 89, 105):
        c.art(x, 89, SHOJI)
    c.box(44, 72, 83, 78, 'K', 'e').h_line(45, 82, 73, 'r')
    for x in (45, 78):
        c.box(x, 78, x + 4, 111, 'K', 't')
    c.art(48, 96, SLIDING).art(64, 96, SLIDING)
    return c.art(36, 73, PAPER).art(86, 73, PAPER)


def red_arch():
    """Malie's red gate, five wide and five high: three to walk through"""
    c = Canvas(80, 80)
    y = swept(c, 0, 9, 79, 18, 6)
    c.box(4, y, 75, y + 8, 'K', 'e').h_line(5, 74, y + 1, '*').h_line(5, 74, y + 7, 'T')
    c.box(27, y - 1, 52, y + 14, 'K', 'G').box(29, y + 1, 50, y + 12, 'e')
    for x in range(33, 48, 7):
        c.h_line(x, x + 4, y + 4, 'K').h_line(x, x + 4, y + 8, 'K').v_line(x + 2, y + 3, y + 10, 'K')
    c.box(6, y + 14, 73, y + 18, 'K', 'e').h_line(7, 72, y + 15, '*')
    c.rect(27, y + 13, 52, y + 14, 'K')
    for x in (4, 67):
        c.box(x, y + 8, x + 8, 79, 'K', 'e').v_line(x + 1, y + 9, 72, '*').v_line(x + 7, y + 9, 72, 'T').box(x - 2, 71, x + 10, 79, 'K', 'v').h_line(x - 1, x + 9, 72, 'w')
    c.box(4, y + 14, 12, y + 18, 'K', 'e').box(67, y + 14, 75, y + 18, 'K', 'e')
    return c.art(17, y + 18, PAPER).art(57, y + 18, PAPER)


def lantern_post():
    """a paper lantern on a red post, one wide and two high"""
    c = Canvas(16, 32)
    c.box(3, 3, 12, 6, 'K', 'e').rect(3, 7, 4, 29, 'e').v_line(2, 5, 30, 'K').v_line(5, 7, 30, 'K').h_line(1, 6, 30, 'K').v_line(9, 6, 8, 'K')
    return c.box(6, 8, 13, 17, 'K', 'e').rect(8, 9, 11, 16, 'G').rect(9, 10, 9, 14, '*').h_line(7, 12, 12, 'e').h_line(8, 11, 18, 'K')


def tea_house():
    """the open tea house of the garden, six wide and five high"""
    c = Canvas(96, 80)
    y = swept(c, 0, 8, 95, 40, 16)
    c.rect(6, y, 89, 79, 'T').rect(6, y, 89, y + 4, 'K')
    c.rect(10, y + 4, 85, 62, 'w').rect(10, y + 4, 85, y + 7, 'V')
    for x in (12, 28, 54, 70):
        c.art(x, y + 8, SHOJI)
    c.box(3, 62, 92, 68, 'K', 't').h_line(4, 91, 63, 'W').h_line(4, 91, 67, 'T').rect(5, 69, 90, 76, 'K')
    for x in (4, 26, 65, 87):
        c.box(x, y, x + 4, 78, 'K', 't').v_line(x + 1, y, 77, 'W')
    c.box(40, 48, 55, 79, 'K', 'K').art(40, 64, SLIDING).box(38, 46, 57, 50, 'K', 't')
    for x in range(39, 57):
        c.v_line(x, 50, 57, 'K' if x in (39, 45, 50, 56) else 'e').dot(x, 58, 'K')
    return c


def red_bench():
    """a low bench under a red cloth, two wide"""
    c = Canvas(32, 16)
    c.box(1, 4, 30, 11, 'K', 'e').h_line(2, 29, 5, '*').h_line(2, 29, 10, 'T')
    for x in (3, 26):
        c.box(x, 11, x + 2, 14, 'K', 't')
    return c.box(12, 1, 15, 5, 'K', '*').box(18, 2, 20, 5, 'K', 'g')


def red_parasol():
    """a great red paper parasol, three wide and three high"""
    c = Canvas(48, 48)
    c.box(22, 14, 25, 46, 'K', 't').box(18, 43, 29, 47, 'K', 'v')
    for y in range(3, 20):
        k = round(22 * math.sin((y - 2) / 18 * math.pi / 2) ** .8)
        for x in range(24 - k, 24 + k):
            f = (x - 23.5) / max(k, 1)
            c.dot(x, y, 'K' if x in (24 - k, 23 + k) else 'T' if abs(f * 3 - round(f * 3)) < 1.6 / max(k, 1) and y > 5 else '*' if y in (14, 15) else 'e')
    for x in range(2, 46):
        c.dot(x, 20, 'K').dot(x, 19, 'e' if x % 8 > 1 else 'T')
    return c.rect(22, 0, 25, 3, 'K').rect(23, 1, 24, 2, 'G')


def humped(gold=False):
    """a bridge with a hump, west to east: seven wide, four high, its walk two deep; it stands over water"""
    c = Canvas(112, 64)
    post, edge = ('G', 'g') if gold else ('e', 'T')

    def arch(x):
        return round(9 * math.cos((x - 55.5) / 56 * math.pi / 2))
    for x in range(112):
        k = arch(x)
        for y in range(17 - k, 50 - k + 2):
            c.dot(x, y, 'T' if x % 8 == 7 else 'W' if x % 8 == 0 else 't')
        for y in range(52 - k, 60 - k):                   # the side of the bridge and the shade under it
            c.dot(x, y, 'K' if y in (52 - k, 59 - k) else post if y < 56 - k else edge)
        if 14 < x < 97:
            for y in range(60 - k, 62):
                c.dot(x, y, 'Q')
        for base in (4, 40):                              # two rails, behind and before the walk
            y = base - k + 8
            c.dot(x, y - 3, 'K').dot(x, y - 2, post).dot(x, y - 1, edge).dot(x, y, 'K').dot(x, y + 5, 'K').dot(x, y + 6, edge).dot(x, y + 7, 'K')
    for x0 in range(0, 112, 18):
        for base in (4, 40):
            k = arch(x0 + 1)
            y = base - k + 8
            c.box(x0, max(0, y - 6), x0 + 3, y + 11, 'K', post).h_line(x0 + 1, x0 + 2, max(0, y - 6) + 1, '*')
    return c


# the garden itself
def slabs(x, y):
    """broad pale flagstones, close joints"""
    row, ry = divmod(y, 8)
    rx = (x + row % 2 * 8) % 16
    return 'c' if ry == 7 or rx == 15 else 'a' if (ry == 0 or rx == 0) else 'b'


def raked(x, y, near):
    """raked gravel with a rim of small stones"""
    if cut_corner(x, y, near, 3):
        return None
    d, side = depth(x, y, near)
    if d == 0:
        return 'e' if (x + y) % 5 == 4 else 'd'
    if d == 1:
        return 'e' if (x + y) % 5 == 4 else 'a'
    if d == 2:
        return 's'
    return 's' if (y + (0, 0, 1, 1, 1, 1, 0, 0)[x // 2 % 8]) % 4 == 3 else 'S'


def pond(x, y, near):
    """still water between round stones"""
    from joins import far
    d, side = far(x, y, near, 9)                             # the ring of stones goes round the corners
    if d < 0:
        return None
    d = int(d)
    if len(side) == 2:
        u, v = min(x, 15 - x), min(y, 15 - y)
        outer = not near & {'nw': 9, 'ne': 3, 'sw': 12, 'se': 6}[side]
        a = math.atan2(9 - v, 9 - u) if outer else math.atan2(v + .5, u + .5)
        k = int(a / (math.pi / 2) * (16 if outer else 8)) % 8
    else:
        k = (x if side in ('n', 's') else y) % 8
    if d < 5:
        if d == 0:
            return 'K' if k not in (0, 7) else None
        if k == 7:
            return 'e'
        return 'K' if d == 4 else 'a' if d == 1 and k < 5 else 'b' if d < 3 and k < 6 else 'c' if d < 3 else 'd'
    if side in ('n', 'nw', 'ne') and d < 8 or side == 'w' and d == 5:
        return 'C'
    s = (x % 16, y % 16)
    return 'A' if s in ((9, 4), (10, 4), (11, 4), (2, 11), (3, 11), (4, 11), (12, 5)) else 'B'


def clipped_pine():
    """a pine clipped into clouds, two wide and three high (LEAF letters)"""
    c = Canvas(32, 48, LEAF)
    for y in range(18, 46):
        x = 15 + round(3 * math.sin(y / 7))
        c.rect(x - 2, y, x + 2, y, 'b').dot(x - 2, y, 'e').dot(x + 2, y, 'e').dot(x - 1, y, 'K')
    for cx, cy, rx, ry in ((9, 25, 8, 5), (23, 19, 8, 5), (14, 9, 10, 7)):
        clump(c, cx, cy, rx, ry)
    return c


def mark(kind):
    """the signs in Malie's paving that people give directions by"""
    c = Canvas(16, 16, GARDENS).box(0, 0, 15, 15, 'e', 'd').h_line(1, 14, 1, 'c').v_line(1, 1, 14, 'c')
    if kind == 'circle':
        c.fill(lambda x, y: (x - 7.5) ** 2 + (y - 7.5) ** 2 < 34, 'e').fill(lambda x, y: (x - 7.5) ** 2 + (y - 7.5) ** 2 < 14, 'a')
    elif kind == 'triangle':
        for y in range(3, 13):
            k = (y - 2) * 6 // 10
            c.h_line(7 - k, 8 + k, y, 'e')
        for y in range(8, 11):
            k = (y - 7) // 2
            c.h_line(7 - k, 8 + k, y, 'a')
    else:
        c.rect(3, 3, 12, 12, 'e').rect(6, 6, 9, 9, 'a')
    return c


def garden_stone(w=2):
    """a mossy garden stone"""
    c = Canvas(w * 16, 16 * (w - 1) or 16, GARDENS)
    m, h = c.w, c.h
    c.fill(lambda x, y: ((x - m / 2 + .5) / (m / 2 - 1)) ** 2 + ((y - h + 2) / (h - 4)) ** 2 < 1 and y < h - 1, lambda x, y: 'l' if y < h / 2 - 1 and (x * 3 + y) % 7 < 5 else 'b' if x < m * .4 else 'c' if x < m * .7 else 'd')
    return c.outline('K')


def bamboo():
    """a stand of bamboo, two wide and four high (LEAF letters)"""
    c = Canvas(32, 64, LEAF)
    for x, top in ((4, 10), (11, 3), (18, 7), (25, 13)):
        c.rect(x, top, x + 3, 61, 'L').v_line(x, top, 61, 'D').v_line(x + 3, top, 61, 'D').v_line(x + 1, top, 61, 'l').h_line(x, x + 3, 62, 'D')
        for y in range(top + 6, 60, 9):
            c.h_line(x, x + 3, y, 'D').h_line(x + 1, x + 2, y + 1, 'l')
    for x, y, s in ((1, 8, 1), (14, 4, 1), (8, 16, -1), (22, 12, -1), (28, 20, -1), (6, 26, 1), (21, 27, 1), (14, 36, -1), (28, 38, -1), (3, 41, 1)):
        for k in range(6):
            c.dot(x + s * k, y + k // 2, 'd').dot(x + s * k, y + k // 2 + 1, 'D' if k % 5 else 'd')
            c.dot(max(0, min(31, x - s * k)), y + k // 2 + 2, 'L')
    return c
