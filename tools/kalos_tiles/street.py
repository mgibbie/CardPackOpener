"""What stands in French streets and gardens: lamps, bushes, planters, benches, parasols, fountains, bridges, walls."""
import math

from canvas import Canvas
from grounds import GOLD, LEAF, STONE

# the palette 'flower': leaves, yellow, purple, white, pink and red, terracotta; every set that has flowers has it
FLOWER_COLOURS = '395239 7bbd52 418b41 fff6b4 ffe04a e6a431 dec5ff b48be6 7b5ab4 ffffff ffa4bd dc4058 cd8b6a 9c5a4a 5a3a41'.split()
FLOWER = {' ': 0, 'D': 1, 'l': 2, 'L': 3, 'w': 4, 'y': 5, 'Y': 6, 'u': 7, 'U': 8, 'V': 9, '*': 10, 'p': 11, 'P': 12, 't': 13, 'T': 14, 'K': 15}

# the palette 'garden': General's stone and water with leaves and roses in one, for what is made of all of them
GARDEN_COLOURS = '414a6a ffffff dee6ee bdcde6 9cb4de 83838b 83c562 398b31 395200 ffc594 de6a62 a4394a 73bdf6 62a4de 528bc5'.split()
GARDEN = {' ': 0, 'K': 1, '*': 2, 'a': 3, 'b': 4, 'c': 5, 'd': 6, 'L': 7, 'g': 8, 'D': 9, 'p': 10, 'r': 11, 'R': 12, 'A': 13, 'B': 14, 'C': 15}

BLOOM = [                          # one tile of flowers as high as tall grass: heads in two rows over dark blades
    '   DD  oo   DD  ',
    ' oo Dl ooooD  oo',
    'ooooLLDoxxoLLooo',
    'oxxoLl LxxDLloxx',
    ' xxDLlDlLLl LLxx',
    'DLlLDlLLlDDLlLDl',
    ' DLooLlD DLLooLD',
    '  oooo D   oooo ',
    ' D oxxo DD oxxo ',
    'DlL xxLlooDLxxlD',
    'LLlLLDLooooLlDlL',
    'DLLlDDLoxxoDLLlD',
    ' DlLLDLLxxLDLLlD',
    'D DLDDLDDLDDLDD ',
    '  DD  DD   DD   ',
    '                ']


def bloom(light, dark):
    return Canvas(16, 16, FLOWER).art(0, 0, [r.replace('o', light).replace('x', dark) for r in BLOOM])


LAMP = [
    '     KKKK     ',
    '    KeeeeK    ',
    '   KdddddeK   ',
    '  KKKKKKKKKK  ',
    '  KyY*yyyYoK  ',
    '  Ky**yyYYoK  ',
    '   K*yyyYoK   ',
    '   KyyyYYoK   ',
    '    KKKKKK    ',
    '     KeeK     ',
    '    KdceeK    ',
    '     KKKK     '] + ['     KdeK     '] * 10 + [
    '    KKKKKK    ',
    '    KdceeK    ',
    '    KdceeK    ',
    '   KKKKKKKK   ',
    '   KdcceeeK   ',
    '   KKKKKKKK   ']


def lamp():
    return Canvas(16, 32, GOLD).art(1, 2, LAMP)


def clipped(c, inside, light, line='D'):
    """fills a shape with clipped leaves; light(x, y) runs from -1 (bright) to 1 (dark)"""
    speck = {'l': 'L', 'L': 'd', 'd': 'D'}
    for y in range(c.h):
        for x in range(c.w):
            if inside(x, y):
                edge = not all(inside(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                f = light(x, y)
                k = line if edge else 'l' if f < -.45 else 'L' if f < .15 else 'd'
                c.dot(x, y, speck[k] if k in speck and (x * 3 + y * 5) % 7 == 0 and not edge else k)
    return c


def ball_bush():
    """a round clipped bush"""
    return clipped(Canvas(16, 16, LEAF), lambda x, y: math.hypot(x - 7.5, y - 7.5) < 7.6, lambda x, y: ((x - 7.5) * .5 + (y - 7.5) * .9) / 7)


def cone_bush():
    """a clipped cone, one wide and two high"""
    half = lambda y: 1 + (y - 2) * 6 / 24 - max(0, y - 26) * 1.5
    c = clipped(Canvas(16, 32, LEAF), lambda x, y: 2 <= y <= 28 and abs(x - 7.5) <= half(y) + .3, lambda x, y: (x - 7.5) / (half(y) + 1) * 1.1)
    return c.rect(6, 29, 9, 30, 'e').h_line(5, 10, 31, 'K')


ROSE = [' rrr ', 'rpRpr', 'RrpRr', 'RRrRR', ' RRR ']


def rose_rock():
    """a grey boulder, two wide, with a rose climbing over it"""
    c = Canvas(32, 32, GARDEN)
    inside = lambda x, y: math.hypot((x - 15.5) / 15, (y - 18) / 12.8) + .06 * math.sin(x * .9) + .05 * math.sin(y * 1.3 + x * .4) <= 1
    for y in range(32):
        for x in range(32):
            if inside(x, y):
                f = (x - 15.5) / 15 * .45 + (y - 18) / 12.8 * .8 + .1 * math.sin(x * .55 + y * .3)
                c.dot(x, y, '*' if f < -.6 else 'a' if f < -.3 else 'b' if f < .1 else 'c' if f < .42 else 'd')
    c.outline('K')
    for x, y, n in ((9, 14, 6), (18, 13, 5), (13, 22, 6)):          # cracks, each with a lit lip
        for i in range(n):
            c.dot(x + i, y + i // 2, 'd')
            c.dot(x + i, y + i // 2 + 1, 'a')
    path = [(2, 27), (3, 25), (4, 23), (6, 21), (8, 19), (10, 17), (12, 15), (13, 13), (15, 11), (17, 10), (19, 10), (21, 11), (23, 13), (25, 15), (26, 18), (26, 21), (25, 24)]
    for x, y in path:
        c.rect(x, y, x + 1, y + 1, 'g').h_line(x, x + 1, y + 2, 'D')
    for k, (x, y) in enumerate(path):
        c.dot(x + (2 if k % 2 else -1), y + k % 3 - 1, 'L')
    for x, y in ((0, 21), (8, 13), (15, 6), (22, 11), (24, 20), (5, 25)):
        c.art(x, y, ROSE)
    return c


HEAD = [' oo ', 'owwo', 'oxxo', ' xx ']


def flower_box(light='p', dark='P', wide=1):
    """a low brick planter full of flowers"""
    c = Canvas(16 * wide, 16, FLOWER)
    m = c.w - 1
    c.box(0, 8, m, 15, 'K', 't').h_line(1, m - 1, 9, 'w').h_line(1, m - 1, 12, 'T')
    for y, o in ((10, 3), (11, 3), (13, 7), (14, 7)):
        for x in range(o, m, 8):
            c.dot(x, y, 'T')
    c.h_line(0, m, 7, 'D').h_line(0, m, 6, 'L').h_line(0, m, 5, 'l')
    for x in range(0, m, 8):
        c.art(x, 3, HEAD, {'o': light, 'x': dark, 'w': '*'}).art(x + 4, 1, HEAD, {'o': light, 'x': dark, 'w': '*'})
        c.dot(x + 3, 2, 'l'); c.dot(x + 1, 2, 'L'); c.dot(x + 6, 6, 'D')
    return c


def tub(light='y', dark='Y'):
    """a round terracotta tub of flowers"""
    c = Canvas(16, 16, FLOWER)
    c.art(2, 8, ['KKKKKKKKKKKK', 'KwwtttttttTK', 'KKKKKKKKKKKK', ' KwttttttTK ', ' KwttttttTK ', '  KttttTTK  ', '  KKKKKKKK  '])
    c.rect(2, 5, 13, 7, 'L').h_line(2, 13, 7, 'D').h_line(3, 12, 4, 'l')
    for x, y in ((1, 3), (5, 1), (9, 2), (11, 4), (6, 4)):
        c.art(x, y, HEAD, {'o': light, 'x': dark, 'w': '*'})
    return c


def parasol(light='*', dark='P'):
    """a cafe table under a striped parasol with a chair on either side, 2 x 2"""
    c = Canvas(32, 32, FLOWER)
    chair = ['KK    ', 'tK    ', 'tK    ', 'tKKKK ', 'tttttK', 'TTTTTK', 'K   K ', 'K   K ']
    c.art(1, 20, chair).art(25, 20, chair, flip=True)
    c.box(9, 21, 22, 25, 'K', '*').h_line(10, 21, 24, 't')
    c.rect(15, 26, 16, 29, 'T').h_line(12, 19, 30, 'K')
    wide = [2, 5, 8, 10, 11, 12, 13, 14, 14, 15, 15, 15, 15, 15, 15]
    for k, half in enumerate(wide):
        y = 2 + k
        for x in range(32):
            if abs(x - 15.5) <= half + .5:
                red = int((x - 15.5) / (half + .6) * 3.5 + 4) % 2
                c.dot(x, y, (dark if k > 1 else 'p') if red else light if k < 11 else 'w')
    for x in range(3, 32, 5):
        c.dot(x, 16, 0)
    c.outline('K', box=(0, 0, 31, 17))
    return c.rect(15, 0, 16, 1, 'Y').rect(15, 17, 16, 20, 'T')


def bench():
    c = Canvas(32, 16, FLOWER)
    for y in (2, 7):
        c.box(1, y, 30, y + 4, 'K', 't').h_line(2, 29, y + 1, 'w').h_line(2, 29, y + 3, 'T')
    for x in (3, 27):
        c.rect(x, 12, x + 1, 14, 'K')
    return c


def trough():
    """a stone trough full of water, 2 wide"""
    c = Canvas(32, 16, GARDEN)
    c.box(1, 3, 30, 14, 'K', 'c').box(3, 4, 28, 9, 'K', 'A').h_line(2, 29, 4, 'a').h_line(4, 27, 5, 'C').h_line(4, 27, 6, 'B')
    return c.h_line(8, 12, 7, '*').h_line(19, 22, 8, '*').h_line(2, 29, 10, 'a').h_line(2, 29, 13, 'd').dot(3, 14, 'd') or c


def hay():
    """a bale of hay tied twice"""
    c = Canvas(16, 16, FLOWER)
    c.box(1, 3, 14, 14, 'K', 'y').h_line(2, 13, 4, 'w').h_line(2, 13, 5, 'w')
    for x in range(2, 14):
        for y in range(6, 14):
            if (x * 5 + y * 3) % 7 < 2:
                c.dot(x, y, 'Y')
    for x in (5, 10):
        c.v_line(x, 4, 13, 't')
    return c


LADY = [                       # two roses and a small figure between them, in the town's grey stone
    '    KKKK        KKKK    ',
    '   K*a*bK      K*a*bK   ',
    '  K*bKa*cK    K*bKa*cK  ',
    '  Ka*abbcK    Ka*abbcK  ',
    '  KbaKbccK    KbaKbccK  ',
    '   KbcccK KKKK KbcccK   ',
    '    KKKKKK**aaKKKKKK    ',
    '     KabK**aabbKabK     ',
    '      KaKKaKKbKKaK      ',
    '      KKK*a*aabKKK      ',
    '        Ka*KabcK        ',
    '         KaabcK         ',
    '        KK*abKKK        ',
    '       Ka*aabbccK       ',
    '       KaaKbbKccK       ',
    '        KKaabbKK        ',
    '        K*aabbcK        ',
    '       K*aabbbccK       ',
    '      K*aaabbbbccK      ',
    '      KaaaabbbcccK      ',
    '       KKKKKKKKKK       ']


def fountain(statue=True):
    """a round stone basin, four by four, with a bowl in the middle"""
    c = Canvas(64, 64, GARDEN)
    cx, cy, rx, ry = 31.5, 38, 31.4, 18

    def e(x, y, k, down=0):
        return ((x - cx) / (rx - k)) ** 2 + ((y - cy - down) / (ry - k * .8)) ** 2 <= 1
    for y in range(64):
        for x in range(64):
            if e(x, y, 0, 7) or y >= cy and e(x, y - 7, 0) or e(x, y, 0):
                f = (x - cx) / rx
                c.dot(x, y, 'a' if f < -.6 else 'b' if f < .3 else 'c')
                if y > cy + 2 and (x + 4) % 12 == 0:
                    c.dot(x, y, 'd')
            if e(x, y, 0):
                c.dot(x, y, '*' if x < cx + 12 else 'a')
            if e(x, y, 4):
                c.dot(x, y, 'K')
            if e(x, y, 5):
                c.dot(x, y, 'c')
            if e(x, y, 5, 4):
                c.dot(x, y, 'C')
            if e(x, y, 6, 6):
                c.dot(x, y, 'A')
    c.outline('K')
    for x in range(64):                              # a line under the rim
        ys = [y for y in range(64) if y > cy and e(x, y, 0)]
        if ys and ys[-1] < 62:
            c.dot(x, ys[-1] + 1, 'd')
    for x, y, n in ((9, 40, 5), (15, 46, 6), (43, 47, 6), (49, 41, 4), (27, 52, 8)):
        c.h_line(x, x + n, y, '*').h_line(x + 2, x + n + 2, y + 1, 'a')
    c.box(26, 38, 37, 47, 'K', 'b').rect(27, 39, 29, 46, '*').rect(35, 39, 36, 46, 'c').h_line(23, 40, 48, 'C')
    c.art(16, 28, ['   KKKKKKKKKKKKKKKKKKKKKKKKKK   ',
                   ' KK**AAAAAAAAAAAAAAAAAAAAAAaaKK ',
                   'K*****AAAAAAAAAAAAAAAAAAAAaabbbK',
                   'KaaaaaaaaaaaaaaaaabbbbbbbbbbcccK',
                   ' KKaaaaaaaaaaaaabbbbbbbbbbccdKK ',
                   '   KKKaaaaaaaaabbbbbbbccdKKK   ',
                   '      KKKKaaaabbbbccKKKK       ',
                   '          KKaabbcccKK          ',
                   '           KaabbccK            '])
    if statue:
        c.art(20, 10, LADY)
        c.art(24, 11, ROSE).art(39, 11, ROSE)
    else:
        for y in range(16, 30):                     # a jet
            half = 1 if y > 20 else (20 - y) // 2 + 1
            c.h_line(32 - half, 31 + half, y, '*' if y % 3 else 'A')
    for x in (18, 19, 44, 45):                      # water falls from the bowl
        for y in range(32, 45):
            c.dot(x, y, '*' if (y + x) % 3 else 'A')
    return c


def flags(x, y):
    """the walk of a stone bridge"""
    rx = (x + y // 8 % 2 * 8) % 16
    return 'c' if y % 8 == 7 or rx == 15 else 'a' if y % 8 == 0 or rx == 0 else 'b'


def rail(c, x, y0, y1, inner):
    """a parapet that runs north to south, 12 wide, its inner face to the east (inner 1) or not"""
    c.rect(x, y0, x + 11, y1, '*').rect(x + 8, y0, x + 10, y1, 'c').v_line(x + 8, y0, y1, 'd')
    for y in range(y0 - y0 % 8 + 7, y1 + 1, 8):
        c.h_line(x + 1, x + 7, y, 'b').h_line(x + 8, x + 10, y, 'd')
    c.v_line(x, y0, y1, 'K').v_line(x + 11, y0, y1, 'K')
    if inner:
        c.v_line(x + 12, y0, y1, 'd')


def post(c, x, y):
    """the square post at a bridge's end, 14 x 16"""
    c.box(x, y, x + 13, y + 15, 'K', '*').rect(x + 10, y + 1, x + 12, y + 9, 'b').box(x + 3, y + 2, x + 8, y + 7, 'c', 'a')
    c.h_line(x + 1, x + 12, y + 10, 'K').rect(x + 1, y + 11, x + 12, y + 14, 'b').rect(x + 9, y + 11, x + 12, y + 14, 'c')


def bridge(part):
    """A stone bridge that runs north to south, five wide with a walk of three: 'head' and 'foot' stand on the banks, one 'deck' for
    every tile of water."""
    c = Canvas(80, 32 if part == 'head' else 16, STONE)
    foot = 16 if part == 'head' else 0
    c.fill(lambda x, y: 12 <= x < 68, flags, (0, 0, 79, c.h - 1))
    if part == 'head':
        c.h_line(12, 67, 0, 'd')
    rail(c, 0, 0, c.h - 1, True)
    rail(c, 68, 0, c.h - 1, False)
    if part != 'deck':
        for x in (0, 66):
            post(c, x, foot)
    return c


def side_bridge():
    """a stone bridge over a river that runs north to south: a walk two deep, two arches seen from the south, six wide"""
    c = Canvas(96, 80, STONE)
    c.fill(lambda x, y: True, flags, (0, 8, 95, 47))
    for y0 in (4, 48):
        c.rect(0, y0, 95, y0 + 11, '*').h_line(0, 95, y0, 'K').h_line(0, 95, y0 + 5, 'c').rect(0, y0 + 6, 95, y0 + 10, 'b').h_line(0, 95, y0 + 6, 'd').h_line(0, 95, y0 + 11, 'K')
        for x in range(7, 96, 8):
            c.v_line(x, y0 + 1, y0 + 4, 'b').v_line(x, y0 + 7, y0 + 10, 'c')
    c.h_line(0, 95, 16, 'd')
    for y in range(60, 80):
        for x in range(96):
            dx, dy = x % 48 - 23.5, y - 80
            if math.hypot(dx / 17, dy / 14) <= 1:
                continue
            ring = math.hypot(dx / 20.5, dy / 17.5) <= 1
            c.dot(x, y, ('*' if dx < 4 else 'b') if ring else 'd' if y % 6 == 5 or (x + y // 6 % 2 * 6) % 12 == 0 else 'c')
    hole = c.px == 0
    for y in range(61, 80):
        for x in range(96):
            if hole[y, x] and any(c.get(x + a, y + b) and not hole[min(79, y + b), max(0, min(95, x + a))] for a, b in ((1, 0), (-1, 0), (0, -1))):
                c.dot(x, y, 'K')
    return c


WALL_TILE = [                 # a low wall of cut stone that runs east and west
    'KKKKKKKKKKKKKKKK', 'wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww', 'vvvvvvvVvvvvvvvV', 'KKKKKKKKKKKKKKKK',
    'wwwwwwvwwwwwwwwv', 'wWWWWWvwWWWWWWWv', 'WWWWWWvWWWWWWWWv', 'vvvvvvvvvvvvvvvv',
    'wwwvwwwwwwwvwwww', 'WWWvwWWWWWWvwWWW', 'WWWvWWWWWWWvWWWW', 'VVVVVVVVVVVVVVVV', 'KKKKKKKKKKKKKKKK']


def low_wall(near):
    """by which of N 1, E 2, S 4, W 8 go on"""
    c = Canvas(16, 16)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if n:
        c.rect(3, 0, 12, 7, 'w').rect(10, 0, 11, 7, 'v').v_line(3, 0, 7, 'K').v_line(12, 0, 7, 'K')
    x0, x1 = 0 if w else 3, 15 if e else 12
    for y, row in enumerate(WALL_TILE):
        for x in range(x0, x1 + 1):
            c.dot(x, y + 2, row[x])
    if n:
        c.rect(4, 2, 9, 2, 'w').rect(10, 2, 11, 2, 'v')
    if not w:
        c.v_line(3, 2, 15, 'K')
    if not e:
        c.v_line(12, 2, 15, 'K')
    if s:
        c.rect(4, 5, 9, 15, 'w').rect(10, 3, 11, 15, 'v').v_line(3, 6, 15, 'K').v_line(12, 6, 15, 'K').h_line(4, 11, 13, 'V')
    return c


LEAVES = ['l   d  l', ' d     d', '   ld   ', ' l     d', 'd    l  ', '   d   l', ' l   d  ', '  d l   ']


def hedge(near, face=6):
    """a clipped box hedge, seen a little from above"""
    c = Canvas(16, 16, LEAF)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    x0, x1, y0 = 0 if w else 1, 15 if e else 14, 0 if n else 1
    top = 15 if s else 15 - face
    c.rect(x0, y0, x1, top, 'L')
    for y in range(y0, top + 1):
        for x in range(x0, x1 + 1):
            k = LEAVES[y % 8][x % 8]
            if k != ' ':
                c.dot(x, y, k)
    if not n:
        c.h_line(x0, x1, y0, 'D').h_line(x0, x1, y0 + 1, 'l')
    if not w:
        c.v_line(x0, y0, 15, 'D').v_line(x0 + 1, y0 + 1, top, 'l')
    if not e:
        c.v_line(x1, y0, 15, 'D').v_line(x1 - 1, y0 + 1, top, 'd')
    if not s:
        c.rect(x0, top, x1, 14, 'd').h_line(x0, x1, top, 'D').h_line(x0, x1, 14, 'D').h_line(x0, x1, 15, 'K')
        for x in range(x0, x1 + 1):
            if x % 8 in (1, 4, 6):
                c.dot(x, 11 + x % 3, 'D')
        if not w:
            c.v_line(x0, top, 15, 'D')
        if not e:
            c.v_line(x1, top, 15, 'D')
    return c


def lattice(near):
    """a garden fence of crossed green laths, with a white rail"""
    c = Canvas(16, 16, LEAF)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if e or w or not (n or s):
        x0, x1 = 0 if w else 6, 15 if e else 9
        for x in range(x0, x1 + 1):
            for y in range(6, 14):
                if (x + y) % 4 == 0 or (x - y) % 4 == 0:
                    c.dot(x, y, 'd')
        c.h_line(x0, x1, 4, 'D').h_line(x0, x1, 5, 'L').h_line(x0, x1, 6, 'D').h_line(x0, x1, 13, 'd').h_line(x0, x1, 14, 'D')
    if n or s:
        a, b = 0 if n else 4, 15
        c.rect(6, a, 9, b, 'L').v_line(6, a, b, 'D').v_line(9, a, b, 'D')
        for y in range(a, b + 1):
            if y % 4 == 3:
                c.h_line(7, 8, y, 'd')
    if not (n and s) or e or w:                  # a post
        c.box(5, 1, 10, 15, 'D', 'L').v_line(6, 2, 14, 'l').v_line(9, 2, 14, 'd').h_line(5, 10, 4, 'D')
    return c


def signboard():
    """a stone board with a slate face, as towns have"""
    c = Canvas(16, 16, STONE)
    c.box(1, 1, 14, 11, 'K', '*').box(3, 3, 12, 9, 'c', 'a').h_line(5, 10, 5, 'B').h_line(5, 9, 7, 'C')
    return c.box(2, 11, 13, 15, 'K', 'd').h_line(3, 12, 12, 'b')
