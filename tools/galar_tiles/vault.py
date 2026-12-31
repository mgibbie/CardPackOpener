"""GalarVault: the castle of HAMMERLOCKE inside. The treasure room, the upper hall with its four woven pictures, and the hall of the
stadium, which is the castle itself: grey-gold stone, dragons round the pillars, a red carpet."""
import math

from canvas import Canvas
from galar_inside import DOWN, WAY, dark, doorway, flight, hall, oval, polygon, rug
from galar_mission import by_neighbours
from galar_stadium import COUNTER, FLAG, TOWNS, banner, desk
from halls import blocks

STONE = 'K 38344c a f0e8d0 b d8ccb0 c c0b094 d a09078 e 786c68 f 58506c g acacbc G 9494a8 h 7c7c94 k 28243c s a4d4f0 S 5c94cc r c84c50 R 88344c'
GOLD = 'K 3c2c3c * fffcf0 y fce078 Y e0a840 z a86c34 w e0e4f0 g b0b8d0 G 7c84a4 h 545878 r dc5458 R 983850 u 603050 o c08454 O 805038 n b0ecf4'
WEAVE = 'K 302840 * fff8e0 c ecd8a4 y f4c850 Y c08838 r c8484c R 883048 u 582c50 n 283058 N 40548c s 7c9ccc g 88a868 G 4c7454 f f0c098 h 7c5040'


def wall(part):
    """long blocks; the top row carries a dressed edge, the last one a plinth"""
    def colour(x, y):
        if part == 'top' and y < 9:
            return 'K' if y in (0, 7) else 'f' if y < 5 else 'e' if y == 5 else 'K' if y == 6 else 'c' if y == 8 else 'f'
        if part == 'low' and y > 8:
            return 'K' if y in (9, 15) else 'a' if y == 10 else 'd' if y == 14 or x == 15 else 'c'
        p = blocks(x, y, 'a', 'b', 'b', 'c')
        return 'b' if p == 'a' and (x + y) % 5 == 0 else p
    return colour


def slabs(variant):
    """the floor: big worn slabs, laid straight; a chip here and there"""
    def colour(x, y):
        if x == 15 or y == 15:
            return 'h'
        if variant == 1 and (x, y) in ((4, 9), (5, 10), (6, 10), (7, 11)) or variant == 2 and (x, y) in ((11, 3), (10, 4), (10, 5)):
            return 'h'
        return 'g' if (x == 0 or y == 0) and x + y < 11 else 'G'
    return colour


def torch(s):
    """in an iron ring on the wall, one by two"""
    c = s.paper(1, 2, 'gold')
    for r, p in ((5, 'r'), (4, 'Y'), (2.7, 'y'), (1.4, '*')):
        c.fill(lambda x, y: abs(x - 7.5) < r * (1 if y > 8 else max(0, 1 - (8 - y) / (r * 2)) ** .8) and y <= 8 + r * .9, p)
    c.box(5, 13, 10, 15, 'K', 'G').box(6, 15, 9, 24, 'K', 'o').v_line(8, 16, 23, 'O').box(4, 18, 11, 20, 'K', 'g')
    return c


def window(s):
    """a tall window with a pointed head, one wide and three high"""
    c = s.paper(1, 3, 'stone')
    shape = lambda r: lambda x, y: 10 + r <= y <= 37 - r and abs(x - 7.5) < min(6.5 - r, (y - 9 - r) * .9 + .6)
    c.fill(shape(0), 'K').fill(shape(1), 'e').fill(shape(2), lambda x, y: 'a' if (x + y) % 17 < 3 else 's' if x + y < 34 else 'S')
    return c.v_line(7, 13, 34, 'K').h_line(3, 12, 22, 'K').rect(1, 36, 14, 38, 'a').h_line(1, 14, 38, 'd').h_line(1, 14, 39, 'K').h_line(1, 14, 35, 'K')


def flag(s, kind):
    return banner(s, kind)


def opening(s, up=None):
    """an arch in the wall, three by three: a stair, or a hall behind"""
    c = s.paper(3, 3, 'stone')
    if up is None:
        inside = lambda x, y: 'k' if y < 30 else 'f' if y < 40 else 'e'
    else:
        inside = lambda x, y: ('K' if (47 - y) % 5 == 4 else 'a' if (47 - y) % 5 == 3 else 'cdefff'[min(5, (47 - y) // 5)]) if abs(x - 23.5) < 13 - (47 - y) * .1 and y > 18 else 'k'
        if not up:
            inside = lambda x, y: 'k' if y > 42 or y < 20 else 'K' if y % 5 == 4 else 'a' if y % 5 == 0 else 'bcdef'[min(4, (y - 20) // 5)]
    return doorway(c, 'acd', inside=inside, x0=6, x1=41, arch=True)


def lift(s):
    """the lift behind its iron gate, three by three"""
    c = s.paper(3, 3, 'gold')
    c.box(4, 6, 43, 47, 'K', 'g').h_line(5, 42, 7, '*').v_line(5, 7, 47, 'w').v_line(42, 8, 47, 'G').box(8, 14, 39, 47, 'K', 'u')
    c.rect(9, 40, 38, 47, 'R').rect(9, 15, 38, 17, 'K').rect(18, 18, 29, 20, 'y').h_line(19, 28, 18, '*')
    for x in (11, 16, 21, 26, 31, 36):
        c.v_line(x, 15, 47, 'G').v_line(x + 1, 15, 47, 'h')
    for y in range(16, 47, 10):
        c.fill(lambda a, b: y <= b < y + 10 and 9 <= a <= 38 and (a - 9 + (b - y)) % 10 == 0, 'g').fill(lambda a, b: y <= b < y + 10 and 9 <= a <= 38 and (a - 9 - (b - y)) % 10 == 0, 'G')
    c.box(8, 30, 39, 33, 'K', 'Y').h_line(9, 38, 31, 'y').box(22, 28, 25, 35, 'K', 'y')
    c.box(15, 0, 32, 10, 'K', 'h').fill(lambda x, y: 2 <= y <= 8 and abs(x - 23.5) < y - 1.4, 'y')                                       # the pointer above it
    return c


def dragon_pillar(s):
    """a column with a dragon of stone wound about it, two wide and four high; its three upper rows are walked behind"""
    c = s.paper(2, 4, 'stone')
    c.box(3, 1, 28, 7, 'K', 'b').h_line(4, 27, 2, 'a').box(5, 7, 26, 10, 'K', 'c')
    for x in range(8, 24):
        c.v_line(x, 11, 52, 'K' if x in (8, 23) else 'abbccccdddeee'[min(12, (x - 9))])
    c.box(4, 52, 27, 56, 'K', 'c').h_line(5, 26, 53, 'a').box(1, 56, 30, 62, 'K', 'b').h_line(2, 29, 57, 'a').h_line(2, 29, 61, 'd')
    scale = lambda x, y: 'r' if (x + y) % 5 else 'R'
    for k in range(3):                                                  # the body: three bands that climb to the right
        y0 = 47 - k * 11
        band = lambda r: lambda x, y: 6 - (r > 0) * 0 + r <= x <= 25 - r and abs(y - (y0 - (x - 6) * .38)) < 3.6 - r
        c.fill(band(0), 'K').fill(band(1), scale)
        c.fill(lambda x, y: band(1)(x, y) and y - (y0 - (x - 6) * .38) < -1.4 and x < 20, 'r')
        c.fill(lambda x, y: band(1)(x, y) and y - (y0 - (x - 6) * .38) > 1.4, 'R')
    c.art(3, 8, ['  KK      KK    ', '  KaK    KaK    ', '   KaKKKKaK     ', '   KrrrrrrrKK   ', '  KrrrrrrrrrrK  ', '  KraKrrrrrrrRK ', '  KrKKrrrrrrrRK ', ' KrrrrrrrrrrRRK ', 'KrrrrrrrrrrRRK  ', 'KKrKrrrrrRRRRK  ',
                    'KRRRRKKKKRRRK   ', ' KaKaKaK KRRK   ', '  KKKKKK KRRK   '])
    return c.art(22, 47, [' KK  ', 'KrRK ', 'KrRRK', ' KRRK', '  KK '])


ARMOUR = ['      KKKK      ', '    KKrrrRKK    ', '   KrrKKKRRRK   ', '    KKwwgGKK    ', '   Kwwwwgg GK   ', '   KwwwwggGGK   ', '   KKKKKKKKKK   ', '   KyKKKKKKYK   ', '   KwwgKggGGK   ', '    KwggggGK    ',
          '  KKKKKKKKKKKK  ', ' KwwgKyyYYKwgGK ', 'KwwggKwwggKwggGK', 'KwggGKwyygKggGGK', 'KKKKKwyyYYgKKKKK', 'KwgGKwwyYggKwgGK', 'KwgGKwwwgggKwgGK', 'KwgGKKwggGKKwgGK', 'KKKKKYyyYYYKKKKK', ' KyKKKKKKKKKKyK ',
          '  K KwggKwgGK K ', '    KwggKwgGK   ', '    KKKKKKKKK   ', '    KwgGKwgGK   ', '    KwgGKwgGK   ', '   KwwgGKwggGK  ', '   KKKKKKKKKKK  ']


def armour(s):
    """a suit of armour on a stone, one wide and two high"""
    c = s.paper(1, 2, 'gold')
    return c.box(0, 26, 15, 31, 'K', 'g').h_line(1, 14, 27, 'w').h_line(1, 14, 30, 'G').art(0, 1, [r.replace(' G', 'gG', 1) if i == 4 else r for i, r in enumerate(ARMOUR)])


def under_glass(s, what):
    """a case of glass on a stone foot, two by two: a crown, a sword, a cup or a plate of the past"""
    c = s.paper(2, 2, 'gold')
    c.box(1, 19, 30, 30, 'K', 'g').h_line(2, 29, 20, 'w').rect(2, 28, 29, 29, 'G').box(10, 22, 21, 26, 'K', 'y').h_line(12, 19, 24, 'O')
    c.box(1, 0, 30, 19, 'K', 'h').rect(2, 1, 29, 2, 'n').box(3, 13, 28, 18, 'u', 'r').h_line(4, 27, 14, 'r').h_line(4, 27, 17, 'R')
    pics = {'crown': (7, 3, ['  KK    KK    KK  ', ' KyyK  KyyK  KyyK ', ' KKyK KyrRyK KyKK ', ' KyyKKyyyyyyKKyYK ', ' KyyyyyyyyyyyyyYK ', ' Kyy*yyyyyyyyyYYK ', ' Kyyyyy*yyyyyYYYK ', ' KyrryynnyyrryYYK ', ' KYrRYYnnYYrRYYYK ', ' KyyyyyyyyyyyyYYK ', '  KKKKKKKKKKKKKK  ']),
            'cup': (8, 2, ['   KKKKKKKKKK   ', ' KKyyyyyyyyYYKK ', 'KyKKyyyyyyYYKKYK', 'KyK K*yyyyYK KYK', 'KyKKK*yyyyYKKKYK', ' KyyK*yrRyYKYYK ', '  KKKKyRRYKKKK  ', '      KyyK      ', '      KyYK      ', '    KKyyYYKK    ', '   KyyyyYYYYK   ', '   KKKKKKKKKK   ']),
            'sword': (4, 5, ['                 KK   ', '      KKKKKKKKKKKKyK  ', 'KKKKKKwwwwwwwwwwwKyKKK', 'K*wwwwwwwwwwwwwwwKyrRK', 'KKKKKKGGGGGGGGGGGKYKKK', '      KKKKKKKKKKKKYK  ', '                 KK   ']),
            'plate': (8, 2, ['    KKKKKKKK    ', '  KKooooooooKK  ', ' KoOOoooooOOoOK ', ' KooooKooKoooOK ', 'KooKoKKooKKoKOOK', 'KoOKKoooooKKooOK', 'KooooooKKooooOOK', 'KoOooKKooKKooOOK', ' KooooooooooOOK ', ' KoOOooooooOOOK ', '  KKOOOOOOOOKK  ', '    KKKKKKKK    '])}
    x, y, rows = pics[what]
    c.art(x, y, rows)
    for i in range(7):
        c.dot(4 + i, 10 - i, 'w')
    return c.v_line(28, 3, 11, 'n')


def heap(s):
    """an open chest that runs over, three wide and two high"""
    c = s.paper(3, 2, 'gold')
    c.box(9, 0, 38, 12, 'K', 'O').rect(11, 2, 36, 11, 'u').h_line(10, 37, 1, 'o')
    c.fill(lambda x, y: y > 5 + ((x - 23.5) / 6.2) ** 2 * .9 and y < 20 and 9 < x < 38, 'K').fill(lambda x, y: y > 6 + ((x - 23.5) / 6.2) ** 2 * .9 and y < 20 and 10 < x < 37, lambda x, y: 'yYyyz*yY'[(x * 3 + y * 5 + x // 3) % 8])
    c.box(8, 15, 39, 28, 'K', 'o').h_line(9, 38, 16, 'Y').rect(9, 24, 38, 27, 'O')
    for x in (10, 34):
        c.box(x, 15, x + 3, 28, 'K', 'Y').v_line(x + 1, 16, 27, 'y')
    c.box(21, 15, 26, 21, 'K', 'y').rect(23, 17, 24, 19, 'K')
    for x, y in ((4, 25), (1, 28), (41, 26), (44, 28), (5, 29), (39, 29)):
        c.box(x, y - 1, x + 3, y + 1, 'K', 'y')
    c.fill(lambda x, y: abs(x - 19) + abs(y - 8) < 3.6, 'K').fill(lambda x, y: abs(x - 19) + abs(y - 8) < 2.6, 'r').dot(18, 7, '*')
    return c


def vase(s):
    """old and tall, one wide and two high"""
    c = s.paper(1, 2, 'gold')
    half = lambda y: 4.5 if y < 4 else 2.8 if y < 8 else min(7, 3 + (y - 8) * .9) if y < 18 else max(3.2, 7 - (y - 18) * .42)
    c.fill(lambda x, y: 1 <= y <= 29 and abs(x - 7.5) < half(y) + .6, 'K').fill(lambda x, y: 2 <= y <= 28 and abs(x - 7.5) < half(y) - .4, lambda x, y: 'w' if x < 5 else 'N' if 0 else 'g' if x < 10 else 'G')
    c.fill(lambda x, y: (y in (9, 21) or 11 < y < 19 and abs((x + y) % 6 - 3) < 1) and abs(x - 7.5) < half(y) - .4, 'h')
    return c.h_line(4, 11, 2, 'y').h_line(4, 11, 28, 'Y')


def arms(s):
    """a shield with two swords behind it, on the wall, two by two"""
    c = s.paper(2, 2, 'gold')
    for k in (1, -1):
        X = lambda x: x if k > 0 else 31 - x
        for t in range(23):
            for w, p in ((2, 'K'),):
                for d in range(-1, 3):
                    c.dot(X(4 + t), 26 - t + d, p)
        for t in range(1, 22):
            c.dot(X(4 + t), 26 - t, 'w').dot(X(4 + t), 27 - t, 'G')
        c.art(X(4) - 3, 23, ['K    K ', 'yK  Ky ', ' yKKy  ', '  yy   ', ' KooK  ', ' KOOK  ', '  KK   '])
    shape = lambda r: lambda x, y: 6 + r <= y and abs(x - 15.5) < (9.5 - r if y < 17 else 9.5 - r - (y - 17) ** 1.6 * .24)
    c.fill(lambda x, y: shape(0)(x, y) and y < 28, 'K').fill(lambda x, y: shape(1)(x, y) and y < 27, 'y').fill(lambda x, y: shape(3)(x, y) and y < 25, lambda x, y: 'r' if x < 16 else 'R')
    return c.v_line(15, 9, 24, 'y').v_line(16, 9, 24, 'Y').h_line(9, 22, 14, 'y')


def rope(s):
    """a red rope between gilded posts, by its neighbours"""
    def draw(near):
        c = Canvas(16, 16, s.alphabet['gold'][0])
        n, e, south, w = near & 1, near & 2, near & 4, near & 8
        for on, side in ((w, -1), (e, 1)):
            if on:
                for x in range(0, 8) if side < 0 else range(8, 16):
                    d = min(x, 15 - x) if 0 else (7 - x if x < 8 else x - 8)
                    y = 4 + int((1 - ((7 - d) / 7.0) ** 2) * 4.5)
                    c.dot(x, y - 1, 'K').dot(x, y, 'r').dot(x, y + 1, 'R').dot(x, y + 2, 'K')
        if n:
            c.rect(7, 0, 8, 4, 'r').v_line(6, 0, 3, 'K').v_line(9, 0, 3, 'K')
        if south:
            c.v_line(6, 6, 15, 'K').v_line(9, 6, 15, 'K').v_line(7, 6, 15, 'r').v_line(8, 6, 15, 'R')
        c.box(6, 1, 9, 4, 'K', 'y')
        if not south:
            c.rect(6, 5, 9, 12, 'K').v_line(7, 4, 12, 'y').v_line(8, 4, 12, 'Y').box(4, 12, 11, 14, 'K', 'Y').h_line(5, 9, 13, 'y')
        return c
    return draw


# ---------------------------------------------------------------- the four woven pictures

def cloth(s):
    """the frame of a tapestry, five wide and four high: a gilded rod, a red border, a fringe"""
    c = s.paper(5, 4, 'weave')
    c.box(0, 2, 79, 5, 'K', 'Y').h_line(1, 78, 3, 'y')
    c.box(3, 6, 76, 58, 'K', 'R')
    c.fill(lambda x, y: 4 <= x <= 75 and 7 <= y <= 57 and (x < 9 or x > 70 or y > 52 or y < 9), lambda x, y: 'y' if abs((x if x > 8 and x < 71 else y) % 8 - 3.5) + abs((y - 55 if y > 52 else x - 6 if x < 9 else x - 73 if x > 70 else 9)) < 2.4 else 'r' if x > 5 else 'R')
    for x in range(4, 76):
        c.dot(x, 59, 'Y').dot(x, 60, 'y' if x % 4 < 2 else 'K').dot(x, 61, 'Y' if x % 4 < 2 else 0)
    return c.box(8, 9, 71, 52, 'K')


def scene(c, colour):
    return c.fill(lambda x, y: 9 <= x <= 70 and 10 <= y <= 51, colour)


HERO = ['   KKKK   ', '  KyyyyK  ', ' KyyyyyyK ', ' KyffffyK ', ' KfKffKfK ', '  KffffK  ', '  KKKKKK  ', ' KrrrrrrK ', 'KrrrrrrrrK', 'KfKrrrrKfK', 'KKKrrrrKKK', '  KYYYYK  ', '  KrrrrK  ', '  KhKKhK  ', '  KhKKhK  ', '  KKKKKK  ']


def hero(c, x, y, swap=''):
    """one of the two, small and square as weavers make them; swap: 'rN' means the red becomes blue"""
    turn = {p[0]: p[1] for p in swap.split()}
    return c.art(x, y, [''.join(turn.get(p, p) for p in r) for r in HERO])


def heroes(s):
    """two children on a hill, a sword and a shield held up to the sun"""
    c = scene(cloth(s), lambda x, y: '*' if math.hypot(x - 39.5, y - 26) < 9 else 'y' if math.hypot(x - 39.5, y - 26) < 11 or int((math.atan2(y - 26, x - 39.5) + 7) * 16 / math.pi) % 4 == 0 and y < 40 else 'c')
    c.fill(lambda x, y: 9 <= x <= 70 and 42 + abs(x - 39.5) * .12 < y <= 51, lambda x, y: 'G' if y > 48 or (x * 3 + y * 5) % 17 == 0 else 'g')
    hero(c, 23, 28), hero(c, 47, 28, 'rN yh YY')
    c.rect(30, 22, 32, 37, 'r').v_line(29, 22, 37, 'K').v_line(33, 22, 37, 'K').rect(30, 31, 32, 37, 'r')
    c.art(27, 10, ['   KK    ', '  Ks*K   ', '  Ks*K   ', '  Ks*K   ', '  Ks*K   ', '  Ks*K   ', '  Ks*K   ', '  Ks*K   ', ' KKs*KK  ', 'KyyyyyyK ', ' KKYYKK  ', '  KffK   ', '  KffK   '])
    c.rect(48, 23, 50, 37, 'N').v_line(47, 23, 37, 'K').v_line(51, 23, 37, 'K')
    return c.art(42, 11, [' KKKKKKKKKKKK ', 'KyyyyyyyyyyyyK', 'KyNNNNyyNNNNyK', 'KyNNNNyyNNNNyK', 'KyyyyyyyyyyyyK', 'KyNNNNyyNNNNyK', 'KYyNNNyyNNNyYK', ' KYyNNyyNNyYK ', '  KYyyyyyyYK  ', '   KKYyyYKK   ', '     KKKK     '])


def star(c, x, y, r, tail):
    """a wishing star with its long tail to the upper right"""
    for t in range(tail):
        w = 1 + (tail - t) * 2.4 / tail
        c.fill(lambda a, b: abs(a - (x + t)) < 1 and abs(b - (y - t * .7)) < w, 'r' if t > tail * .55 else 'y')
    points = []
    for k in range(10):
        a = -math.pi / 2 + k * math.pi / 5
        points.append((x + math.cos(a) * r * (1 if k % 2 == 0 else .48), y + math.sin(a) * r * (1 if k % 2 == 0 else .48)))
    polygon(c, points, '*')
    return c.fill(lambda a, b: c.get(a, b) == 1 + 1 and a - x > r * .3, 'y') if 0 else c


def stars(s):
    """red stars that fall on dark hills; the two look up"""
    c = scene(cloth(s), lambda x, y: 's' if (x * 7 + y * 11) % 61 == 0 else 'n' if y < 30 else 'N')
    for x, y, r, t in ((22, 27, 7, 16), (44, 22, 6, 12), (58, 34, 6, 12)):
        star(c, x, y, r, t)
    c.fill(lambda x, y: 9 <= x <= 70 and 42 + 3 * math.sin(x / 9) < y <= 51, 'G').fill(lambda x, y: 9 <= x <= 70 and 41 + 3 * math.sin(x / 9) < y <= 42 + 3 * math.sin(x / 9), 'g')
    return c


def storm(s):
    """a black storm turns over the houses, and something in it has an eye"""
    def sky(x, y):
        dx, dy = (x - 39.5) / 1.5, y - 24
        r, a = math.hypot(dx, dy), math.atan2(dy, dx)
        if r < 3:
            return '*' if r < 1.5 else 'r'
        t = (a / math.pi * 2 + r / 4.2) % 2
        return 'r' if r < 5 else ('u' if t < .75 else 'K' if t < 1.5 else 'R') if r < 22 else 'R' if t < 1 else 'u'
    c = scene(cloth(s), sky)
    c.fill(lambda x, y: 9 <= x <= 70 and y > 46 and y <= 51, 'n')
    for x in (12, 27, 47, 60):
        c.fill(lambda a, b: 41 <= b < 45 and abs(a - x - 4) < b - 39.5, 'K').rect(x + 1, 45, x + 7, 50, 'K').rect(x + 3, 46, x + 4, 48, 'y')
    for x, y in ((17, 30), (61, 29)):
        c.art(x, y, ['   yy', '  yy ', ' yyy ', '  yy ', ' yy  ', ' y   ', 'y    ', 'y    '])
    return c


def crowned(s):
    """one crown over both of them"""
    c = scene(cloth(s), lambda x, y: 'y' if int((math.atan2(y - 24, x - 39.5) + 7) * 16 / math.pi) % 4 == 0 else 'c')
    c.fill(lambda x, y: 9 <= x <= 70 and 44 < y <= 51, lambda x, y: 'K' if y == 45 else 'R' if x % 8 == 7 or y == 51 else 'r')
    c.art(26, 12, ['     KK          KK     ', '    KyyK   KK   KyyK    ', ' KK  KK   KyyK   KK  KK ', 'KyyK KK  KKyyKK  KK KyyK', ' KK KyyK KyyyyK KyyK KK ', ' KyKKyyKKyyyyyyKKyyKKyK ', ' KyyKyyyyyyrryyyyyyKyyK ', ' KyyyyyyyyyRRyyyyyyyyYK ',
                   ' Ky*yyyyyyyyyyyyyyyyYYK ', ' Ky*yysNyyyyyyyysNyyYYK ', ' KyyyyNNyyyyyyyyNNyyYYK ', ' KYYYYYYYYYYYYYYYYYYYYK ', ' KyyyyyyyyyyyyyyyyyyYYK ', '  KKKKKKKKKKKKKKKKKKKK  '])
    return hero(hero(c, 16, 30), 54, 30, 'rN yh')


def make(general):
    del general
    kind, _, lead, second, _, _ = TOWNS['Hammerlocke']
    lead, second = lead.split(), second.split()
    s = hall('Vault', {'stone': STONE, 'gold': GOLD, 'weave': WEAVE, 'flag': FLAG.format('a %s m %s d %s D %s o %s p %s P %s' % (*lead, *second))})
    s.wall('hall', 'W', 'castle stone', 'stone', wall('top'), wall('mid'), wall('low'))
    s.floor('hall', '.', 'grey slabs', 'stone', slabs(0), dark('gG Gh hf'), 'c=')
    for row, like in (('top', 'mid'), ('mid', 'mid'), ('low', 'low'), ('floor', 'floor'), ('open', 'open')):
        s.under['high wall', row] = s.under['hall', like]
    f = s.letters['.']['blob']
    s.letters['.']['fill'] = [f[4]] * 7 + [s.square('stone', slabs(1)), s.square('stone', slabs(2))]
    s.grounds['hall'] = s.words(f[4])
    s.rug('c', 'red carpet with a gilded line', 'gold', rug('R', 'Y', 'r', 'R'))
    s.letters['='] = by_neighbours(s, 'gold', rope(s), 'red rope between gilded posts', 'hall')
    gate = [[1, 1, 1], [1, 1, 1], [1, 0, 1]]
    way = {'wall': 3, 'solid': gate, 'door': [1, 2], 'way': {(1, 2): WAY}}
    s.put('stairs up', opening(s, True), ['hall', 'high wall'], **way)
    s.put('stairs down', opening(s, False), ['hall', 'high wall'], **way)
    s.put('archway', opening(s), ['hall', 'high wall'], **way)
    s.put('lift with an iron gate', lift(s), ['hall', 'high wall'], **way)
    s.put('torch', torch(s), ['hall', 'high wall'], wall=2)
    s.put('tall window', window(s), ['hall', 'high wall'], wall=3)
    s.put('shield and swords', arms(s), ['hall', 'high wall'], wall=2)
    s.put('banner', flag(s, kind), ['hall', 'high wall'], wall=3)
    for name, draw in (('two heroes', heroes), ('falling stars', stars), ('black storm', storm), ('crown', crowned)):
        s.put('tapestry, ' + name, draw(s), ['hall'], rows=['top', 'mid', 'mid', 'mid'], shadow=False)
    s.put('dragon pillar', dragon_pillar(s), ['hall'], over=3)
    s.put('armour', armour(s), ['hall'], over=1)
    for name in ('crown', 'cup', 'sword', 'plate'):
        s.put(name + ' in glass', under_glass(s, name), ['hall'])
    s.put('chest of gold', heap(s), ['hall'])
    s.put('tall vase', vase(s), ['hall'], over=1)
    s.put('round desk', desk(s, kind), ['hall'], over=0, solid=[[1] * 6, [1] * 6, [1, 1, 0, 0, 1, 1], [1] * 6], way={(2, 3): COUNTER, (3, 3): COUNTER})
    c = desk(s, kind)
    for x in (2, 3):                           # where the keeper stands: the near side of the desk lies over their feet
        p = [s.piece(c.px[32 + b:40 + b, x * 16 + a:x * 16 + a + 8], c.bank) for b in (0, 8) for a in (0, 8)]
        s.things['round desk']['ids'][2][x] = s.metatile(p[:2] + s.under['hall', 'open'][2:], [0, 0] + p[2:], 0)
    s.mat('gold', 'K', 'Y', 'r', 'y', 'hall')
    return s, NOTES


NOTES = """GalarVault: the castle of HAMMERLOCKE inside. Primary Building: sheet ["hoenn","GalarVault","Building"].
W castle wall, three rows; the upper hall wants FIVE rows of it, for the tapestries. . grey slabs; c red carpet, 2x2 or more; = red rope between posts, by its neighbours (solid).
On the wall at y 0: stairs up, stairs down, archway, lift with an iron gate (3x3, the door in the middle of the last row), banner 2x3, tall window 1x3. At y 1: torch 1x2, shield and swords 2x2. In a wall of five rows take '.. on high wall' and hang them two rows lower.
Tapestries 5x4 'tapestry, two heroes', 'falling stars', 'black storm', 'crown': at y 0 of a wall of five rows.
dragon pillar 2x4 (three upper rows walked behind), armour 1x2, tall vase 1x2 (the upper row walked behind), crown, cup, sword and plate 'in glass' 2x2, chest of gold 3x2.
round desk 6x4 in the colours of the gym: its keeper stands in the third row, x 2..3, and is spoken to over the counter. mat 2x1, wide mat 3x1."""
