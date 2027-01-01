"""LEVINCIA: glass towers with great screens, white shops under neon tubes, the blue halls of the pier, drinks machines."""
import math

from build import Layer
from canvas import Canvas

# K outline, n night, G g l glass deep to light, * w v V white to grey, p P pink, c C cyan, y yellow, o orange
NEON = {' ': 0, 'K': 1, 'n': 2, 'G': 3, 'g': 4, 'l': 5, '*': 6, 'w': 7, 'v': 8, 'V': 9, 'p': 10, 'P': 11, 'c': 12, 'C': 13, 'y': 14, 'o': 15}
NEON_COLOURS = '28283c 2c3860 3c70a4 78b8d8 c4ecf4 ffffff e4ecf0 b0bcc8 6c7890 f878b8 b83c88 50e4dc 2890ac fce058 f48c3c'.split()


def bolt(c, x, y, ink='y', k=1):
    """a flash of lightning, 9 x 14 times k"""
    rows = ['   xxxx ', '  xxxx  ', '  xxx   ', ' xxx    ', ' xxxxxx ', 'xxxxxx  ', '   xxx  ', '   xx   ', '  xx    ', '  x     ']
    for v, r in enumerate(rows):
        for u, q in enumerate(r):
            if q == 'x':
                c.rect(x + u * k, y + v * k, x + u * k + k - 1, y + v * k + k - 1, ink)
    return c


def face(c, x0, y0, x1, y1):
    """a curtain wall: panes of 8 x 8 between thin white bars, the sky in them"""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            u, v = (x - x0) % 8, (y - y0) % 8
            if u == 7 or v == 7:
                k = 'v' if u == 7 else 'w'
            else:
                k = 'l' if u + v in (3, 4) else 'g' if u + v < 7 else 'G'
            c.dot(x, y, k)
    return c


def door(c, x, y1):
    """a glass door of two wings, 16 x 24 over the row y1"""
    c.box(x, y1 - 24, x + 15, y1, 'K', 'G').rect(x + 2, y1 - 21, x + 6, y1 - 1, 'g').rect(x + 9, y1 - 21, x + 13, y1 - 1, 'g').v_line(x + 7, y1 - 23, y1, 'w').v_line(x + 8, y1 - 23, y1, 'w')
    for k in range(5):
        c.dot(x + 2 + k, y1 - 15 + (4 - k), 'l').dot(x + 9 + k, y1 - 15 + (4 - k), 'l')
    return c


def tower(high=8, show='bolt', tube='p'):
    """a glass tower with a screen, 4 x high, a door in its second tile"""
    H = high * 16
    dark = {'p': 'P', 'c': 'C', 'y': 'o'}[tube]
    c = Canvas(64, H, NEON)
    c.box(2, 14, 61, H - 1, 'K', 'w')
    face(c, 4, 18, 59, H - 30)
    c.v_line(3, 15, H - 2, '*').v_line(60, 15, H - 2, 'v')
    c.box(0, 9, 63, 15, 'K', '*').h_line(1, 62, 14, 'v').h_line(1, 62, 13, tube)
    c.v_line(31, 0, 9, 'K').v_line(32, 0, 9, 'K').rect(30, 0, 33, 2, tube).h_line(26, 37, 6, 'K')
    c.box(8, 24, 55, 55, 'K', 'n').box(9, 25, 54, 54, 'V')
    if show == 'bolt':
        for x in range(11, 53):
            h = round(5 * math.sin(x * .3))
            c.dot(x, 46 + h, 'C').dot(x, 47 + h, 'c')
        bolt(c, 24, 28, 'y', 2)
    elif show == 'wave':
        for k, (ink, a) in enumerate((('p', 0), ('c', 1.4), ('y', 2.8))):
            for x in range(11, 53):
                y = 39 + round(7 * math.sin(x * .22 + a))
                c.dot(x, y, ink).dot(x, y + 1, ink)
    else:                                                              # a moth's eye: rings
        for y in range(27, 53):
            for x in range(11, 53):
                d = math.hypot((x - 31.5) * .7, y - 39.5)
                if d < 13:
                    c.dot(x, y, 'ncpy'[int(d // 3.3) % 4])
    c.rect(3, H - 29, 60, H - 2, 'w').h_line(3, 60, H - 29, 'K').h_line(3, 60, H - 27, tube).h_line(3, 60, H - 26, dark).h_line(3, 60, H - 2, 'V')
    for x in (36, 48):
        c.box(x, H - 22, x + 9, H - 8, 'V', 'G').rect(x + 1, H - 21, x + 4, H - 12, 'g')
    c.box(5, H - 22, 12, H - 8, 'V', 'G').rect(6, H - 21, 8, H - 12, 'g')
    return door(c, 16, H - 1)


def shop(tube='p', w=5):
    """a low white shop under a neon sign, w x 4, a door in its second tile"""
    W = w * 16
    dark = {'p': 'P', 'c': 'C', 'y': 'o'}[tube]
    c = Canvas(W, 64, NEON)
    c.box(1, 16, W - 2, 63, 'K', '*').h_line(2, W - 3, 62, 'V').v_line(W - 3, 17, 62, 'v')
    c.box(0, 12, W - 1, 19, 'K', 'w').h_line(1, W - 2, 18, 'v').h_line(1, W - 2, 13, '*')
    c.box(W // 2 - 18, 0, W // 2 + 17, 14, 'K', 'n')
    for k in range(4):                                                 # a tube bent to rings and bars: no letters
        x = W // 2 - 15 + k * 8
        c.box(x, 3, x + 5, 10, tube if k % 2 == 0 else 'c' if tube != 'c' else 'y')
    c.h_line(2, W - 3, 22, tube).h_line(2, W - 3, 23, dark)
    for x in range(36, W - 18, 16):
        c.box(x, 30, x + 13, 54, 'V', 'G').rect(x + 1, 31, x + 12, 44, 'g')
        for k in range(8):
            c.dot(x + 2 + k, 41 - k, 'l').dot(x + 3 + k, 41 - k, 'l')
        c.rect(x + 2, 48, x + 5, 53, 'p').rect(x + 8, 47, x + 10, 53, 'y')
    return door(c, 16, 63)


def hall():
    """a hall of the pier: a round blue roof on white posts, 5 x 4"""
    c = Canvas(80, 64, NEON)
    c.box(4, 30, 75, 63, 'K', '*').h_line(5, 74, 62, 'V')
    for x in range(8, 72, 16):
        c.box(x, 36, x + 11, 58, 'V', 'G').rect(x + 1, 37, x + 10, 47, 'g')
        for k in range(7):
            c.dot(x + 2 + k, 45 - k, 'l')
    for y in range(4, 34):
        h = 39 * (1 - ((33 - y) / 31) ** 2.2) ** .5 if y < 33 else 39
        for x in range(round(39.5 - h), round(39.5 + h) + 1):
            u = (x - 39.5) / max(h, 1)
            c.dot(x, y, 'K' if abs(x - 39.5) > h - 1.1 or y == 33 else 'V' if (x - 39) % 13 == 0 and y > 7 else 'l' if -.66 < u < -.5 and y < 24 else 'g' if u < .2 else 'G')
    return c.box(35, 0, 44, 5, 'K', '*').h_line(2, 77, 32, 'w')


def machine(ink='c', dark='C'):
    """a drinks machine, 1 x 2"""
    c = Canvas(16, 32, NEON)
    c.box(1, 3, 14, 30, 'K', ink).v_line(2, 4, 29, '*').v_line(13, 4, 29, dark).box(3, 6, 12, 17, 'K', '*')
    for y in (8, 13):
        for k, i in enumerate('poyG'):
            c.rect(4 + k * 2, y, 4 + k * 2, y + 2, i)
        c.h_line(4, 11, y + 3, 'V')
    return c.rect(4, 20, 9, 21, 'n').rect(4, 24, 11, 27, 'K').dot(11, 20, 'y').dot(11, 22, 'p')


def sign(tube='p'):
    """a tall neon sign on a post, 1 x 3"""
    c = Canvas(16, 48, NEON)
    c.v_line(7, 30, 46, 'K').v_line(8, 30, 46, 'K').box(4, 44, 11, 47, 'K', 'V').box(1, 1, 14, 31, 'K', 'n').box(2, 2, 13, 30, tube)
    return bolt(c, 4, 5, 'y').h_line(4, 11, 19, 'c').h_line(4, 11, 22, 'c').h_line(4, 8, 25, 'c')


def put(s, name, c, over, **more):
    s.thing(name, [Layer(c, 'neon')], over, **more)
    return s
