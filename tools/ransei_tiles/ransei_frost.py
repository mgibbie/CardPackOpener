"""NIXTORM's own things, and those of the white roads: a sheet of ice and a low wall of snow as letters; a ship frozen into the lake, figures of snow, needles of ice, a fountain that is ice,
sledges, a white tent, a roofed gallery, a hot spring half frozen, white ribs of rock, niches with signs, ropes of ribbons, a sea arch, bergs. One bank, `frost`"""
import math

from build import Layer
from canvas import Canvas
from grounds import SIDES
from hisui_inside import ellipse, polygon
from hisui_inside import line as through

# K outline, * white, l a b c d e ice light to deep, w W wood, r R red, y gold, s S grey stone
FROST = {k: i for i, k in enumerate(' K*labcdewWrRysS')}
FROST_COLOURS = '1c3050 fcfcfc e0f4fc b8e4f8 88c8f0 58a0dc 3870b0 284c84 b08860 74503c e05860 94304c f8d870 c0ccdc 8494b0'.split()


def sheet(w, h):
    return Canvas(w * 16, h * 16, FROST)


def line(c, x0, y0, x1, y1, ink, r=.8):
    return through(c, x0, y0, x1, y1, r, ink)


def mirror(c):
    w = c.px.shape[1]
    c.px[:, w - w // 2:] = c.px[:, :w // 2][:, ::-1]
    return c


# ------------------------------------------------------------ letters

def ice(near):
    """a tile of a smooth sheet of ice with long glints, a dark rim where the snow ends"""
    c = Canvas(16, 16, FROST)
    n, e, s, w = (near & b for b in (1, 2, 4, 8))
    for y in range(16):
        for x in range(16):
            q = (x + y) % 16
            far = min([9] + [d for on, d in ((n, y), (e, 15 - x), (s, 15 - y), (w, x)) if not on])
            round_ = any(not p and not q_ and math.hypot(dx - 5, dy - 5) > 5.6 and dx < 5 and dy < 5 for p, q_, dx, dy in ((n, w, x, y), (n, e, 15 - x, y), (s, w, x, 15 - y), (s, e, 15 - x, 15 - y)))
            if round_:
                continue
            k = '*' if q == 9 and 3 < y < 11 else 'l' if q in (8, 9) and 3 < y < 11 or q == 1 and y > 10 else 'a'
            if far == 0:
                k = 'c' if (not n and y == 0) or (not w and x == 0) else '*'
            elif far == 1:
                k = 'b'
            c.dot(x, y, k)
    return c


def put_ice(s, c='i', behaviour=0x20, ground='lawn'):
    """one slides on it until something stops one"""
    s.letters[c] = {'name': 'sheet of ice, one slides', 'mask': {k: s.ground_tile([Layer(ice(v), 'frost')], behaviour, ground) for k, v in SIDES.items()}, 'joins': 'CKx'}
    s.letters[c]['fill'] = [s.letters[c]['mask']['NESW'] if 'NESW' in s.letters[c]['mask'] else s.ground_tile([Layer(ice(15), 'frost')], behaviour, ground)]


def snow_wall(near):
    c = Canvas(16, 16, FROST)
    n, e, so, w = (near & b for b in (1, 2, 4, 8))
    for y in range(16):
        for x in range(16):
            dx = 0 if (x < 8 and w) or (x > 7 and e) else abs(x - 7.5)
            dy = 0 if (y < 8 and n) or (y > 7 and so) else abs(y - 7.5) * 1.05
            d = math.hypot(dx, dy)
            if d <= 7.4:
                low = y > 9 and not so
                c.dot(x, y, 'd' if d > 6.5 else 'b' if y > 12 and not so else 'a' if low else '*' if (x * 3 + y * 5) % 11 else 'l')
    return c


def put_walls(s, c='h'):
    from hisui_plants import fence
    fence(s, c, 'frost', snow_wall, 'low wall of snow')


# ------------------------------------------------------------ the town

def ship():
    """a ship frozen into a lake with all her sails up, 10 x 9; the door is a hole in her side. Masts stand 48 apart and planks repeat every 16, so that her pieces are few"""
    c = sheet(10, 9)
    for x, top in ((32, 16), (80, 0), (128, 16)):                                                          # masts, yards, sails stiff with frost
        c.rect(x - 2, top, x + 1, 92, 'K').rect(x - 1, top + 1, x, 92, 'w').v_line(x, top + 1, 92, 'W')
        for y, h, half in ((top + 8, 26, 14), (top + 40, 26, 14)):
            c.rect(x - half - 2, y - 2, x + half + 1, y, 'K').h_line(x - half - 1, x + half, y - 1, 'w')
            for v in range(h):
                q = half - 2 + round(3 * math.sin(math.pi * v / h))
                c.rect(x - q, y + 1 + v, x + q - 1, y + 1 + v, 'K').rect(x - q + 1, y + 1 + v, x + q - 2, y + 1 + v, 'l' if v < h * .6 else 'a')
            c.h_line(x - half + 2, x + half - 3, y + 1 + h, 'K')
            for i in range(x - half + 3, x + half - 3, 4):
                c.v_line(i, y + h, y + h + 3, '*')
    line(c, 2, 74, 18, 92, 'K', 2), line(c, 2, 74, 18, 92, 'w', .9)
    c.rect(14, 96, 145, 136, 'K').rect(16, 97, 143, 136, 'w')
    for y in range(103, 136, 8):
        c.h_line(16, 143, y, 'W')
    for k in range(40):                                                                                     # bow and stern lean in
        d = k // 5
        c.rect(14, 97 + k, 14 + d, 97 + k, 'K').rect(145 - d, 97 + k, 145, 97 + k, 'K')
        c.px[97 + k, 14:14 + d] = 0
        c.px[97 + k, 146 - d:146] = 0
    c.rect(8, 91, 151, 97, 'K').rect(9, 92, 150, 95, '*').h_line(9, 150, 95, 'l')
    c.rect(122, 82, 153, 92, 'K').rect(123, 83, 152, 91, 'w').rect(123, 83, 152, 85, '*').h_line(123, 152, 88, 'W')
    for x in range(20, 144, 8):
        c.v_line(x, 98, 102, 'l').v_line(x + 1, 98, 100, 'b')
    for x in (36, 52, 132):
        c.rect(x, 108, x + 7, 115, 'K').rect(x + 1, 109, x + 6, 114, 'y' if x == 52 else 'e')
    c.rect(95, 110, 112, 143, 'K').rect(97, 113, 110, 143, 'e').rect(99, 117, 108, 143, 'K')                 # the hole in her side, tile 6
    for x in range(8, 152):                                                                                 # ice that has grown up her side
        h = 9 + (0, 1, 3, 5, 7, 5, 3, 1, 0, 1, 2, 3, 2, 1, 0, 0)[x % 16]
        if 94 < x < 113:
            continue
        for y in range(143 - h, 142):
            c.dot(x, y, '*' if y < 145 - h else 'l' if (x + y) % 8 < 2 else 'a' if y < 138 else 'b')
        c.dot(x, 142, 'c')
    return c


def figure(kind=0):
    """a figure of snow in a helmet, 1 x 2; a lord of snow, 2 x 3"""
    if kind == 0:
        c = sheet(1, 2)
        ellipse(c, 7.5, 23, 7.2, 7.4, 'd'), ellipse(c, 7.5, 22.6, 6.2, 6.4, '*'), ellipse(c, 9.5, 25, 4, 3.6, 'a'), ellipse(c, 6, 21, 3.6, 3.6, '*')
        ellipse(c, 7.5, 11, 5.6, 5.6, 'd'), ellipse(c, 7.5, 10.8, 4.6, 4.6, '*'), c.dot(5, 11, 'K').dot(9, 11, 'K').h_line(6, 8, 13, 'r')
        c.rect(2, 5, 12, 8, 'K').rect(3, 5, 11, 7, 'R').h_line(3, 11, 5, 'r').rect(6, 1, 8, 4, 'K').dot(7, 2, 'y').dot(7, 3, 'y')
        return c
    c = sheet(2, 3)
    ellipse(c, 15.5, 35, 14.4, 11.6, 'd'), ellipse(c, 15.5, 34.4, 13.2, 10.4, '*'), ellipse(c, 20, 38, 8, 6, 'a'), ellipse(c, 12, 31, 7, 6, '*')
    ellipse(c, 15.5, 18, 9.6, 8.6, 'd'), ellipse(c, 15.5, 17.6, 8.4, 7.4, '*'), ellipse(c, 19, 20, 4, 3.6, 'a')
    c.rect(11, 17, 12, 19, 'K').rect(18, 17, 19, 19, 'K').h_line(12, 18, 22, 'r')
    polygon(c, [(5, 14), (9, 6), (22, 6), (26, 14)], 'K'), polygon(c, [(7, 13), (10, 7), (21, 7), (24, 13)], 'c')
    for d in (-1, 1):
        line(c, 15.5 + d * 3, 7, 15.5 + d * 9, 1, 'K', 1.8), line(c, 15.5 + d * 3, 7, 15.5 + d * 9, 1, 'y', .8)
    for y in (29, 34):
        c.rect(14, y, 16, y + 2, 'K')
    return c


def needle(w=1, h=3):
    """a needle of ice, w x h"""
    c = sheet(w, h)
    W, H = w * 16, h * 16
    for x, foot, r, top in (((7.5, H - 3, 5, 2),) if w == 1 else ((15.5, H - 5, 7, 2), (6, H - 4, 4.4, H * .45), (25, H - 3, 4.6, H * .36))):
        polygon(c, [(x - r, foot), (x - r * .6, top + r), (x, top - 1), (x + r * .6, top + r), (x + r, foot)], 'e')
        polygon(c, [(x - r + 1, foot - 1), (x - r * .5, top + r), (x, top + 1), (x + r * .5, top + r), (x + r - 1, foot - 1)], 'b')
        polygon(c, [(x - r + 1, foot - 1), (x - r * .5, top + r), (x, top + 1), (x - 1, foot - 1)], 'l')
        line(c, x - r * .4, top + r + 4, x - r * .5, foot - 6, '*', .5), line(c, x + r * .5, top + r + 3, x + r * .7, foot - 3, 'c', .5)
    for x in range(1, W - 1):
        c.dot(x, H - 2, 'b').dot(x, H - 3, 'a' if x % 3 else '*')
    return c


def fountain():
    """a fountain that is ice from top to bottom, 3 x 4; its arcs still stand in the air"""
    c = sheet(3, 4)
    ellipse(c, 23.5, 50, 23, 12, 'K'), ellipse(c, 23.5, 50, 21.8, 10.8, 'S'), ellipse(c, 23.5, 47, 21.8, 9.6, 's'), ellipse(c, 23.5, 47, 18, 7.4, 'K'), ellipse(c, 23.5, 47.4, 17, 6.4, 'a'), ellipse(c, 20, 46, 9, 2.6, '*')
    c.rect(19, 18, 28, 47, 'K').rect(20, 19, 27, 46, 'b').rect(20, 19, 22, 46, 'l')
    for d in range(0, 3):                                                                                   # drops that froze on their way down
        for t in range(0, 40):
            x = 23.5 - t * .5 * (1 - d * .2)
            y = 14 - 12 * math.sin(min(1, t / 26) * math.pi * .5 + .0) + (t / 11) ** 2.4 + d * 5
            if y < 46:
                c.rect(round(x) - 1, round(y), round(x), round(y) + 3, 'c').rect(round(x) - 1, round(y), round(x), round(y) + 1, '*' if t % 4 else 'l')
    mirror(c)
    return c.rect(18, 54, 29, 63, 'K').rect(19, 55, 28, 63, 'e').h_line(19, 28, 55, 'y')


def sledge():
    """a sledge, 2 x 2"""
    c = sheet(2, 2)
    for y in (14, 25):
        line(c, 3, y + 2, 29, y + 2, 'K', 1.2), line(c, 29, y + 2, 31, y - 3, 'K', 1.2), c.h_line(3, 28, y + 2, 'S')
    c.rect(2, 9, 26, 23, 'K')
    for y in (10, 14, 18):
        c.rect(3, y, 25, y + 3, 'w').h_line(3, 25, y + 3, 'W')
    c.rect(6, 9, 8, 22, 'r').rect(18, 9, 20, 22, 'r').v_line(8, 9, 22, 'R').v_line(20, 9, 22, 'R')
    return c


def tent():
    """a white tent, 5 x 4, the flap in the middle; a light in it"""
    c = sheet(5, 4)
    for y in range(4, 62):
        h = 4 + (y - 4) * .6
        for x in range(round(39.5 - h), round(39.5 + h) + 1):
            u = abs(x - 39.5) / h
            k = int(u * 4.99)
            c.dot(x, y, 'K' if x in (round(39.5 - h), round(39.5 + h)) or y == 61 else '*' if k % 2 == 0 else 'c')
    c.rect(38, 0, 41, 7, 'K').rect(39, 1, 40, 6, 'y')
    polygon(c, [(39.5, 28), (28, 62), (51, 62)], 'K'), polygon(c, [(39.5, 33), (31, 62), (48, 62)], 'R'), polygon(c, [(39.5, 42), (34, 62), (45, 62)], 'y')
    return mirror(c)


def gallery():
    """a piece of a roofed gallery, 6 x 5: snow on the boards, posts in front; one walks under it"""
    c = sheet(6, 5)
    c.rect(0, 2, 95, 58, 'K').rect(0, 3, 95, 20, '*').rect(0, 21, 95, 52, 'w')
    for x in range(96):
        h = 21 + (3, 4, 6, 5, 3, 2, 2, 3)[x // 2 % 8]
        c.v_line(x, 20, h, '*').dot(x, h + 1, 'b')
    for x in range(7, 96, 8):
        c.v_line(x, 30, 52, 'W')
    c.rect(0, 53, 95, 57, 'W').h_line(0, 95, 53, 'w')
    for x in range(2, 96, 8):
        c.v_line(x, 59, 61 + x // 8 % 3, 'l').v_line(x + 1, 59, 60 + x // 8 % 3, 'b')
    for x in (3, 87):
        c.rect(x, 58, x + 5, 79, 'K').rect(x + 1, 58, x + 4, 78, 'w').v_line(x + 4, 58, 78, 'W')
    return c


def spring():
    """a hot spring exactly on the snowline, 7 x 5: its W half is ice, its E half steams"""
    c = sheet(7, 5)
    ellipse(c, 55.5, 42, 55, 34, 'K')
    for k in range(26):
        a = k * math.tau / 26
        x, y = 55.5 + math.cos(a) * 49, 42 + math.sin(a) * 29
        ellipse(c, x, y, 6.6, 5.4, 'K'), ellipse(c, x, y, 5.4, 4.2, 'S'), ellipse(c, x - 1, y - 1.2, 3.8, 2.4, 's' if x > 50 else '*')
    ellipse(c, 55.5, 43, 43, 24, 'K'), ellipse(c, 55.5, 44, 42, 23, 'c'), ellipse(c, 60, 47, 30, 15, 'b')
    for y in range(20, 68):
        edge = 54 + (0, 3, 5, 2, -2, -4, -1, 3)[y // 3 % 8]
        for x in range(10, edge):
            if c.px[y, x] in (FROST['c'], FROST['b']):
                c.dot(x, y, 'd' if x == edge - 1 else '*' if (x + y) % 16 in (8, 9) else 'l' if (x + y) % 16 in (1, 2) else 'a')
    for x, y in ((70, 36), (84, 44), (74, 54), (92, 34)):
        for k in range(16):
            c.dot(x + round(math.sin(k * .7) * 2), y - k, '*' if k % 4 else 'l').dot(x + 1 + round(math.sin(k * .7) * 2), y - k, 'l')
    return c


def rib(h=6):
    """a rib of white stone that leans in over the way from the W, 3 x h"""
    c = sheet(3, h)
    H = h * 16
    for y in range(2, H - 2):
        t = (y - 2) / (H - 4)
        x = 40 - 32 * math.sin(t * math.pi * .5) ** .8
        r = 2 + 5.4 * t
        for i in range(round(x - r) - 1, round(x + r) + 2):
            u = (i - x) / r
            c.dot(i, y, 'K' if abs(u) > 1 else '*' if u < -.1 else 'l' if u < .4 else 's' if u < .75 else 'S')
        if y % 13 == 5:
            c.h_line(round(x), round(x + r), y, 'S')
    return c.rect(0, H - 3, 20, H - 1, 'K').h_line(1, 19, H - 2, 'S')


def flip(c):
    c.px[:] = c.px[:, ::-1].copy()
    return c


def frozen_fall(w=5, h=5):
    """a fall that froze in the middle of falling, w x h"""
    c = sheet(w, h)
    W, H = w * 16, h * 16
    for x in range(W):
        k = (x * 7 % 16)
        low = H - 3 - (5, 2, 0, 3, 7, 4, 1, 2)[x // 2 % 8]
        for y in range(low + 1):
            c.dot(x, y, 'd' if x in (0, W - 1) or y == low else '*' if k < 3 else 'l' if k < 6 else 'a' if k < 10 else 'b' if k < 14 else 'c')
    for x in range(4, W - 4, 11):
        for y in range(6, H - 14, 19):
            c.v_line(x, y + x % 7, y + x % 7 + 8, '*').v_line(x + 1, y + x % 7 + 2, y + x % 7 + 9, 'd')
    return c


def niche(ink='r', kind=0):
    """a niche in white stone with a sign in it, 2 x 3"""
    c = sheet(2, 3)
    c.rect(1, 10, 30, 47, 'K'), ellipse(c, 15.5, 12, 14.6, 11, 'K'), c.rect(2, 12, 29, 46, 's'), ellipse(c, 15.5, 12, 13.4, 9.8, 's'), c.rect(2, 12, 4, 46, 'l').rect(27, 12, 29, 46, 'S')
    c.rect(7, 14, 24, 41, 'K'), ellipse(c, 15.5, 15, 8.6, 7, 'K'), c.rect(8, 15, 23, 40, 'e'), ellipse(c, 15.5, 15, 7.6, 6, 'e')
    if kind == 0:
        ellipse(c, 15.5, 25, 5, 5, ink), ellipse(c, 15.5, 25, 2.4, 2.4, 'e')
    elif kind == 1:
        polygon(c, [(15.5, 18), (21, 31), (10, 31)], ink), polygon(c, [(15.5, 24), (17.6, 29), (13.4, 29)], 'e')
    elif kind == 2:
        for y in (20, 25, 30):
            line(c, 11, y, 15, y - 2, ink, .8), line(c, 15, y - 2, 20, y, ink, .8)
    else:
        polygon(c, [(15.5, 18), (21, 25), (15.5, 32), (10, 25)], ink), c.v_line(15, 21, 29, 'e').v_line(16, 21, 29, 'e')
    return c.rect(0, 42, 31, 47, 'K').rect(1, 43, 30, 46, 'l').h_line(1, 30, 46, 'S')


def ribbons(w=5):
    """a rope between two posts, full of ribbons, w x 2"""
    c = sheet(w, 2)
    W = w * 16
    for x in (1, W - 6):
        c.rect(x, 2, x + 4, 31, 'K').rect(x + 1, 3, x + 3, 30, 'w').v_line(x + 3, 3, 30, 'W')
    for x in range(6, W - 6):
        y = 6 + 5 * math.sin(math.pi * (x - 6) / (W - 12))
        c.dot(x, round(y), 'K').dot(x, round(y) + 1, 'y')
        if x % 5 == 1:
            k = (x // 5 * 3) % 7
            ink = 'r*cyba*'[k]
            for v in range(8 + k):
                c.dot(x + round(math.sin(v * .5 + k) * .8), round(y) + 2 + v, ink).dot(x + 1 + round(math.sin(v * .5 + k) * .8), round(y) + 2 + v, {'r': 'R', '*': 's', 'c': 'd', 'y': 'w', 'b': 'c', 'a': 'b'}[ink])
    return c


def pole():
    """a pole with ribbons, 1 x 3"""
    c = sheet(1, 3)
    c.rect(6, 1, 9, 47, 'K').v_line(7, 2, 46, 'w').v_line(8, 2, 46, 'W')
    for k, (y, d, ink, lo) in enumerate(((5, -1, 'r', 'R'), (8, 1, 'c', 'd'), (13, -1, 'y', 'w'), (17, 1, '*', 's'), (22, -1, 'b', 'c'))):
        for v in range(12):
            x = round(7.5 + d * (2 + min(4, v * .7) + math.sin(v * .8) * .6))
            c.dot(x, y + v, ink).dot(x + d, y + v, lo)
    return c


def skates():
    """a skate that somebody has left, 1 x 1"""
    c = Canvas(16, 16, FROST)
    c.rect(4, 3, 9, 10, 'K').rect(5, 4, 8, 9, 'W').rect(5, 7, 12, 10, 'K').rect(5, 8, 11, 9, 'w').h_line(2, 14, 12, 'K').h_line(2, 14, 11, 's').dot(14, 10, 's')
    return c


def berg(w=5, h=4, seed=1):
    """a berg in open water"""
    c = sheet(w, h)
    W, H = w * 16, h * 16
    tops = [(W * .3, 6 + seed * 3), (W * .55, 1 + seed * 2), (W * .78, H * .4)]
    pts = [(2, H - 8), (W * .14, H * .5), (tops[0][0], tops[0][1]), (W * .42, H * .34), (tops[1][0], tops[1][1]), (W * .66, H * .46), (tops[2][0], tops[2][1]), (W - 3, H - 8)]
    polygon(c, pts, 'd')
    polygon(c, [(x + (2 if x < W / 2 else -2), y + (2 if y < H - 9 else -1)) for x, y in pts], 'l')
    for x0, y0, x1, y1 in ((tops[1][0], tops[1][1] + 3, W * .5, H - 10), (tops[0][0], tops[0][1] + 3, W * .26, H - 10), (tops[2][0], tops[2][1] + 3, W * .74, H - 10)):
        polygon(c, [(x0, y0), (x1, y1), (min(W - 6, x1 + W * .22), y1), (x0 + 4, y0 + 6)], 'b'), line(c, x0, y0, x1, y1, '*', .8)
    for x in range(1, W - 1):
        y = H - 8 + (x // 5) % 2
        c.rect(x, y, x, y + 2, '*' if (x // 7) % 3 else 'l').rect(x, y + 3, x, y + 5, 'c' if (x // 4) % 3 else 'b')
    return c


def arch():
    """an arch of rock in the sea, 7 x 6"""
    c = sheet(7, 6)
    polygon(c, [(1, 90), (6, 40), (20, 14), (44, 5), (55.5, 4), (55.5, 90)], 'K'), polygon(c, [(3, 89), (8, 41), (21, 16), (44, 7), (55.5, 6), (55.5, 89)], 'S'), polygon(c, [(5, 86), (9, 42), (22, 18), (44, 9), (55.5, 8), (55.5, 22), (34, 30), (24, 50), (20, 86)], 's')
    for y in (28, 44, 58, 72):
        line(c, 8, y, 24, y + 3, 'S', .7)
    polygon(c, [(30, 92), (33, 56), (42, 38), (55.5, 32), (55.5, 92)], 'K')
    c.px[36:96, 36:56] = 0
    for y in range(36, 96):
        for x in range(28, 56):
            inside = x > 34 + max(0, 20 - (y - 36)) * .95
            if inside:
                c.px[y, x] = 0
    for y in range(4, 16):                                                                                   # snow or pale grass on its back
        for x in range(18, 56):
            if c.px[y, x] == FROST['s'] and y < 12 + (x // 4) % 3:
                c.dot(x, y, '*')
    for x in range(0, 34):
        c.dot(x, 90 + x % 2, '*').dot(x, 93 - x % 2, 'b')
    return mirror(c)


def ice_bridge(long=8):
    """a bridge of ice from W to E, long x 5"""
    c = sheet(long, 5)
    W = long * 16
    c.rect(0, 12, W - 1, 68, 'd')
    for y in range(13, 64):
        for x in range(W):
            q = (x + y) % 16
            c.dot(x, y, '*' if q == 9 else 'l' if q in (8, 1) else 'a')
    for x in range(W):
        h = 64 + (1, 2, 4, 6, 4, 2, 1, 1)[x // 2 % 8]
        c.v_line(x, 64, h, 'b').dot(x, h + 1, 'd').dot(x, 12, '*').dot(x, 13, 'b' if x % 7 < 3 else 'l')
    return c


PASS = {'open_': tuple((x, 4) for x in range(1, 5))}
THINGS = {'frozen ship': (ship, 5, {'door': (6, 8)}), 'figure of snow': (figure, 1, {}), 'lord of snow': (lambda: figure(1), 1, {}), 'needle of ice': (needle, 2, {}), 'great needle of ice': (lambda: needle(2, 4), 2, {}), 'frozen fountain': (fountain, 2, {'door': (1, 3)}),
          'sledge': (sledge, 0, {}), 'white tent': (tent, 2, {'door': (2, 3)}), 'piece of a gallery': (gallery, 4, PASS), 'hot spring on the line': (spring, 0, {}), 'white rib from the W': (rib, 4, {}), 'white rib from the E': (lambda: flip(rib()), 4, {}),
          'low white rib': (lambda: rib(4), 2, {}), 'fall that froze': (frozen_fall, 0, {}), 'rope of ribbons': (ribbons, 1, {}), 'short rope of ribbons': (lambda: ribbons(3), 1, {}), 'pole with ribbons': (pole, 2, {}), 'lost skate': (skates, 0, {}),
          'niche with a red sign': (niche, 1, {}), 'niche with a gold sign': (lambda: niche('y', 1), 1, {}), 'niche with a blue sign': (lambda: niche('b', 2), 1, {}), 'niche with a white sign': (lambda: niche('*', 3), 1, {})}
WET = {'berg': berg, 'low berg': lambda: berg(4, 3, 0), 'arch in the sea': arch}


def put(s, *names, wet='water'):
    for n in names:
        if n in WET:
            s.fitted(n, [Layer(WET[n](), 'frost')], lambda x, y: wet, walk=(), on=0)
        elif n == 'bridge of ice':
            cells = {(x, y): 3 for x in range(8) for y in (1, 2, 3)}
            s.fitted(n, [Layer(ice_bridge(), 'frost')], lambda x, y: None if x in (0, 7) else wet, walk=cells, high=cells, on=0)
        else:
            draw, over, more = THINGS[n]
            s.thing(n, [Layer(draw(), 'frost')], over, on=True, **more)
