"""A house and a shop for each kingdom of RANSEI, in the shape its type asks for: a kiln for fire, a turf roof for grass, a lit block for lightning, a cocoon for bugs ..
HOUSES[name](shop) gives the picture: a house is 5 x 5, a shop 4 x 5, the door in the third column. The colours are the bank of ransei_themes.ROOF."""
import math

from build import Layer
from canvas import Canvas
from hisui_houses import HOUSE, wall as timber
from hisui_inside import ellipse


def shape(c, inside, tex, x0=0, x1=None, y0=0, y1=79, line='K'):
    """fills inside(x, y) with tex(x, y) and draws a line round it"""
    x1 = c.w - 1 if x1 is None else x1
    m = {(x, y) for y in range(max(0, y0), min(c.h - 1, y1) + 1) for x in range(max(0, x0), min(c.w - 1, x1) + 1) if inside(x, y)}
    for x, y in m:
        edge = any((x + a, y + b) not in m for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        c.dot(x, y, line if edge else tex(x, y))
    return c


def tiles(m, half, y0, step=8):
    """courses of tiles, lighter to the W"""
    def tex(x, y):
        k, u = y % step, (x - m) / half
        rib = x % 8 == 0
        return 'Q' if k == step - 1 else 'q' if rib or u > .55 else 'r' if k == 0 or u < -.35 and k < 3 else 'R'
    return tex


def scales(m, half, y0):
    def tex(x, y):
        row = y // 8
        a, b = (x + row % 2 * 4) % 8 - 3.5, y % 8
        d = math.hypot(a, b * .7)
        u = (x - m) / half
        return 'q' if d > 4.3 else 'r' if d < 2.4 and u < .3 else 'q' if u > .7 else 'R'
    return tex


def slabs(m, half, y0):
    def tex(x, y):
        row = y // 8
        a, b = (x + row * 8) % 16, y % 8
        return 'Q' if b == 7 or a == 0 else 'r' if b == 0 or a == 1 else 'q' if (x % 16, y % 16) in ((5, 4), (13, 11), (10, 5)) or (x - m) / half > .6 else 'R'
    return tex


def ribs(m, half, y0):
    def tex(x, y):
        a = (x - round(m)) % 8
        u = (x - m) / half
        return 'Q' if a == 0 else 'r' if a == 1 or u < -.5 and a < 4 else 'q' if u > .5 or a == 7 else 'R'
    return tex


def leaves(m, half, y0):
    def tex(x, y):
        k = (x * 7 + y * 11 + (x * y) % 13) % 9
        return 'r' if k < 3 and x < m + half * .4 else 'q' if k > 6 else 'Q' if k == 5 and (x + y) % 3 == 0 else 'R'
    return tex


# ---- walls: (canvas, middle, half, from, to, look, windows, round door)

def front(c, half, y0, look='plaster', win='square', door='arch', shop=False, lit=True):
    """a wall from y0 to the ground in one of six stuffs, its windows, its door in the third column; a shop has an open bay under a cloth on the left"""
    m, dx = c.w / 2 - .5, 32
    def tex(x, y):
        d = m + half - x
        if look == 'block':
            return 's' if y > 74 else 'v' if y % 8 == 7 or (x + y // 8 * 8) % 16 == 0 else 'W' if d < 6 or (x % 16, y % 16) in ((4, 5), (12, 12)) else 'w'
        if look == 'stone':
            row = y // 8; a = (x + row * 8) % 16
            return 'v' if y % 8 == 7 or a == 0 else 'w' if y % 8 == 0 or a == 1 else 'W'
        if look == 'iron':
            return 'v' if (x - round(m)) % 12 == 0 else 'u' if (x - round(m)) % 12 in (2, 10) and (y - y0) % 8 == 3 else 's' if y > 73 or d < 8 else 'W' if (x - round(m)) % 12 < 6 else 'w'
        if look == 'planks':
            return 'u' if (x % 8) == 0 else 't' if x % 8 == 1 else 'u' if (x * 7 + y * 3) % 41 == 0 else 'T'
        if look == 'ice':
            row = y // 8
            return 'v' if y % 8 == 7 or (x + row * 8) % 16 == 0 else 'w' if (x + row * 8 - y) % 16 < 5 else 'W'
        return 's' if y > 75 else 'v' if d < 4 or (x % 16, y % 16) in ((3, 6), (11, 13)) else 'W' if d < 9 or y < y0 + 6 else 'w'
    shape(c, lambda x, y: abs(x - m) <= half and y >= y0, tex, y0=y0)
    at = [m - half * .62, m + half * .62] if not shop else [m - half * .55] if shop == 'plain' else []
    for x in at:
        x = round(x)
        if abs(x - dx - 7.5) < 13:
            x = round(dx + 7.5 + math.copysign(15, x - dx - 7.5))
        if win == 'round':
            ellipse(c, x, 60, 6, 6, 'K'), ellipse(c, x, 60, 5, 5, 't'), ellipse(c, x, 60, 3.6, 3.6, 'g'), c.v_line(x, 57, 63, 'G')
        elif win == 'arch':
            shape(c, lambda a, b: abs(a - x) <= 5 and (b >= 57 or math.hypot(a - x, b - 57) <= 5.4), lambda a, b: 'G' if a == x or b == 61 else 'g', y0=50, y1=68)
        elif win == 'slit':
            for a in (x - 4, x + 2):
                c.box(a, 53, a + 3, 68, 'K', 'g').v_line(a + 2, 54, 67, 'G')
        elif win == 'wide':
            c.box(x - 8, 54, x + 7, 66, 'K', 'g').v_line(x, 55, 65, 'G').h_line(x - 7, x + 6, 58, 'G')
        else:
            c.box(x - 6, 54, x + 5, 66, 'K', 'g').v_line(x, 55, 65, 'G').h_line(x - 5, x + 4, 60, 'G').h_line(x - 7, x + 6, 67, 'u')
    if shop is True:
        a, b = round(m - half) + 2, dx - 2
        c.rect(a, 56, b, 68, 'K').rect(a + 1, 64, b - 1, 67, 'G').rect(a, 69, b, 79, 'T').h_line(a, b, 69, 't').h_line(a, b, 79, 'K')
        for x in range(a + 2, b, 5):
            c.rect(x, 62, x + 2, 64, 'g')
        for x in range(a - 1, b + 2):
            c.v_line(x, 50, 57 if (x - a) % 6 in (2, 3) else 56, 'c' if (x - a) // 3 % 2 else 'w').dot(x, 49, 'K').dot(x, 58 if (x - a) % 6 in (2, 3) else 57, 'K')
    x = dx
    if door == 'arch':
        shape(c, lambda a, b: x + 1 <= a <= x + 14 and (b >= 59 or math.hypot(a - x - 7.5, b - 59) <= 7.4), lambda a, b: 'u' if a in (x + 7, x + 8) else 't' if a in (x + 2, x + 3) else 'T', y0=50)
        c.dot(x + 5, 67, 'g').dot(x + 10, 67, 'g')
    elif door == 'iron':
        c.box(x + 1, 52, x + 14, 79, 'K', 's').rect(x + 2, 53, x + 13, 54, 'w').v_line(x + 7, 53, 78, 'K').rect(x + 3, 57, x + 5, 61, 'g').rect(x + 10, 57, x + 12, 61, 'g')
    elif door == 'cloth':
        c.box(x + 1, 51, x + 14, 79, 'K', 'u').rect(x + 2, 60, x + 13, 78, 'K')
        for a in range(x + 2, x + 14):
            c.v_line(a, 52, 65 + (a * 5) % 3, 'K' if (a - x) in (5, 10) else 'c')
    else:
        c.box(x, 51, x + 15, 79, 'K', 'u').rect(x + 2, 53, x + 13, 78, 'g')
        for k in (2, 5, 7, 8, 10, 13):
            c.v_line(x + k, 53, 78, 'T' if k in (7, 8) else 'G')
        for y in (58, 63, 68):
            c.h_line(x + 2, x + 13, y, 'G')
        c.rect(x + 2, 72, x + 13, 78, 'T').v_line(x + 7, 72, 78, 'u')
    return c


def new(shop):
    c = Canvas(64 if shop else 80, 80, HOUSE)
    return c, c.w / 2 - .5


def tier(c, m, top, low, y0, y1, tex=tiles, lift=4, bow=1.8):
    """a hipped roof, its eaves turned up at the ends"""
    n = y1 - y0
    half = lambda y: top + (low - top) * max(0, min(1, (y - y0) / n)) ** bow
    shape(c, lambda x, y: abs(x - m) <= half(y) and y <= y1 - lift * max(0, (abs(x - m) - low + 10) / 10) ** 2, tex(m, low, y0), y0=y0, y1=y1)


def crest(c, m, y, half):
    c.rect(round(m - half), y, round(m + half), y + 3, 'K').rect(round(m - half) + 1, y + 1, round(m + half) - 1, y + 1, 'r').rect(round(m - half) + 1, y + 2, round(m + half) - 1, y + 2, 'q')


def ignis(shop):                                            # a kiln: bricks in a bow, a stack that glows
    c, m = new(shop)
    bow = lambda x, y: ((x - m) / (c.w / 2 - .5)) ** 2 + ((49 - y) / 34) ** 2 <= 1
    front(c, c.w // 2 - 5, 44, 'plaster', 'arch', 'arch', shop)
    shape(c, lambda x, y: y <= 49 and bow(x, y), slabs(m, c.w, 14), y0=14, y1=49)
    n, h = c.w // 2, 50 if shop is True else 80
    c.px[:h, n:] = c.px[:h, :n][:, ::-1]                    # both halves alike: the kingdom's set is full of fire
    a = n + 16
    shape(c, lambda x, y: a <= x <= a + 15 and not bow(x, y), lambda x, y: 'R' if y % 8 != 7 else 'Q', y0=8, y1=40)
    c.rect(a - 1, 5, a + 16, 9, 'K').rect(a, 6, a + 15, 8, 'r')
    for x, h in zip(range(a + 3, a + 13), (2, 4, 3, 5, 5, 4, 5, 3, 4, 2)):
        c.v_line(x, 6 - h, 5, 'c').dot(x, 5, 'g').dot(x, 4, 't' if h > 3 else 'c')
    if shop:                                                # the same roof without its middle and its stack
        o = ignis(False)
        c.px[:50, :32], c.px[:50, 32:] = o.px[:50, :32], o.px[:50, :32][:, ::-1]
    return c


def greenleaf(shop):                                        # a roof of turf down to the ground at both sides, a round window
    c, m = new(shop)
    front(c, c.w // 2 - 7, 42, 'planks', 'round', 'arch', shop)
    shape(c, lambda x, y: ((x - m) / (c.w / 2)) ** 2 + ((62 - y) / 50) ** 2 <= 1 and (((x - m) / (c.w / 2 - 7)) ** 2 + ((66 - y) / 24) ** 2 > 1 and y < 48 + 14 * (abs(x - m) > c.w / 2 - 7)), leaves(m, c.w / 2, 10), y0=8, y1=70)
    for x, y in ((m - 18, 24), (m + 9, 18), (m + 20, 34), (m - 6, 34), (m - 26, 40)):
        x = round(x); c.dot(x, y, 'w').dot(x + 2, y, 'w').dot(x + 1, y - 1, 'w').dot(x + 1, y + 1, 'w').dot(x + 1, y, 'c')
    x = round(m)
    return c.rect(x - 1, 6, x, 14, 'K').art(x - 7, 0, [' KKKK   KKKK ', 'KrrRKK KrrRRK', 'KrRRRKKrRRqK ', ' KKRRqKRRqK  ', '   KKKKKKK   '])


def fontaine(shop):                                         # a round blue roof like a wave, water down both sides
    c, m = new(shop)
    front(c, c.w // 2 - 6, 42, 'plaster', 'round', 'cloth', shop)
    shape(c, lambda x, y: y <= 48 - 4 * max(0, (abs(x - m) - c.w / 2 + 12) / 12) and ((x - m) / (c.w / 2)) ** 2 + ((48 - y) / 36) ** 4 <= 1, scales(m, c.w / 2, 10), y0=10, y1=48)
    for x in (1, c.w - 7):
        c.rect(x, 46, x + 5, 50, 'K').rect(x + 1, 51, x + 4, 79, 'g')
        for y in range(51, 79):
            c.dot(x + 1 + (y // 2) % 4, y, 'w').dot(x + 1 + (y // 2 + 2) % 4, y, 'r')
        c.v_line(x, 51, 79, 'R').v_line(x + 5, 51, 79, 'R').h_line(x - 0, x + 5, 78, 'w')
    x = round(m)
    return ellipse(c, x, 8, 5, 5, 'K') and c.art(x - 3, 4, ['  ww  ', ' wrrw ', 'wrrRRw', ' RRRR ', '  RR  ']) or c


def violight(shop):                                         # a block of flats, every window lit, a sign of light, wires
    c, m = new(shop)
    h = c.w // 2 - 4
    shape(c, lambda x, y: abs(x - m) <= h and y >= 17, lambda x, y: 'v' if (y - 17) % 13 == 12 else 'W' if x > m + h - 8 else 's' if y < 21 else 'W' if (x * 3 + y * 7) % 29 == 0 else 'w', y0=17)
    front(c, h, 44, 'block', 'wide', 'iron', shop)
    c.rect(round(m - h) - 2, 14, round(m + h) + 2, 19, 'K').rect(round(m - h) - 1, 15, round(m + h) + 1, 16, 'r').rect(round(m - h) - 1, 17, round(m + h) + 1, 18, 'q')
    for x in range(round(m - h) + 6, round(m + h) - 8, 14):
        c.box(x, 25, x + 9, 36, 'K', 'g').v_line(x + 4, 26, 35, 'G').h_line(x + 1, x + 8, 30, 'G')
        if (x // 14) % 3 == 1:
            c.rect(x + 1, 26, x + 8, 35, 'u')
    c.box(round(m) - 15, 40, round(m) + 15, 49, 'K', 'u')
    for k in (-9, 0, 9):
        c.art(round(m) + k - 3, 41, ['   cc ', '  cc  ', ' cccc ', '   cc ', '  cc  ', ' cc   '])
    x = round(m + h) - 10
    c.v_line(x, 2, 14, 'K').h_line(x - 5, x + 5, 4, 'K').h_line(x - 3, x + 3, 8, 'K').rect(x - 1, 0, x + 1, 2, 'c')
    return c.box(round(m - h) + 4, 7, round(m - h) + 16, 14, 'K', 'W').h_line(round(m - h) + 5, round(m - h) + 15, 9, 'v').h_line(round(m - h) + 5, round(m - h) + 15, 12, 'v')


def chrysalia(shop):                                        # a roof like a cocoon, wound round and round, paper walls
    c, m = new(shop)
    front(c, c.w // 2 - 8, 44, 'plaster', 'round', 'slide', shop)
    def tex(x, y):
        k = (y + round(6 * math.cos((x - m) / c.w * 3.1))) % 7
        return 'Q' if k == 6 else 'r' if k < 2 and x < m + 12 else 'q' if x > m + c.w * .3 else 'R'
    shape(c, lambda x, y: y <= 50 - 5 * (abs(x - m) / c.w * 2) ** 3 and abs(x - m) <= (c.w / 2 - .5) * math.sin(min(1, (y - 5) / 40) * math.pi / 2) ** .8, tex, y0=6, y1=50)
    x = round(m)
    c.art(x - 11, 15, ['KKKK              KKKK', 'KcccKK          KKcccK', 'KcwccKK  K  K  KKccwcK', 'KcccccKK K  K KKcccccK', ' KcccwcKK KK KKcwcccK ', '  KKccccKKttKKccccKK  ', '    KKKKcKttKcKKKK    ', '   KccwccKttKccwccK   ', '    KccccKttKccccK    ', '     KKKK KK KKKK     '])
    return c


def pugilis(shop):                                          # two roofs one over the other, red posts as thick as wrestlers
    c, m = new(shop)
    front(c, c.w // 2 - 6, 46, 'plaster', 'square', 'cloth', shop)
    for x in (round(m - c.w / 2 + 6), round(m + c.w / 2 - 11)):
        c.box(x, 46, x + 5, 79, 'K', 'R').v_line(x + 1, 47, 78, 'r').v_line(x + 4, 47, 78, 'q').rect(x - 1, 74, x + 6, 79, 'K').rect(x, 75, x + 5, 78, 's')
    c.box(round(m) - 19, 20, round(m) + 19, 34, 'K', 'w').h_line(round(m) - 18, round(m) + 18, 22, 'v')
    tier(c, m, c.w / 2 - 18, c.w / 2 - .5, 30, 50), tier(c, m, 9, c.w / 2 - 12, 6, 24)
    crest(c, m, 4, 12)
    for x in (round(m) - 13, round(m) + 10):
        c.rect(x, 1, x + 3, 6, 'K').rect(x + 1, 2, x + 2, 5, 'c')
    return c.rect(round(m) - 7, 26, round(m) + 7, 31, 'c').h_line(round(m) - 7, round(m) + 7, 25, 'K').h_line(round(m) - 5, round(m) + 5, 28, 'w')


def terrera(shop):                                          # clay boxes, one on the other, beams that stick out, a striped cloth
    c, m = new(shop)
    l = round(m - c.w / 2) + 4
    shape(c, lambda x, y: l + 4 <= x <= l + 36 and y >= 9, lambda x, y: 'R' if y < 14 else 'v' if (x * 7 + y * 13) % 89 == 0 or x > l + 33 else 'W' if x > l + 29 else 'w', y1=34)
    for x in range(l + 8, l + 34, 7):
        c.rect(x, 17, x + 2, 19, 'K').rect(x, 17, x + 1, 18, 'T')
    shape(c, lambda a, b: abs(a - l - 20) <= 4 and (b >= 24 or math.hypot(a - l - 20, b - 24) <= 4.4), lambda a, b: 'u', y0=18, y1=30)
    front(c, c.w // 2 - 3, 30, 'plaster', 'arch', 'arch', shop)
    h = c.w // 2 - 3
    c.rect(round(m - h) - 1, 28, round(m + h) + 1, 34, 'K').rect(round(m - h), 29, round(m + h), 30, 'r').rect(round(m - h), 31, round(m + h), 33, 'R')
    for x in range(round(m - h) + 5, round(m + h) - 3, 9):
        c.rect(x, 38, x + 3, 41, 'K').rect(x, 38, x + 2, 40, 'T').dot(x, 38, 't')
    for x in range(28, 52):
        c.v_line(x, 44, 50, 'c' if (x // 4) % 2 else 'w').dot(x, 43, 'K').dot(x, 51, 'K')
    x = round(m + h) - 14
    return shape(c, lambda a, b: math.hypot((a - x) / 9, (b - 29) / 11) <= 1 and b <= 28, scales(x, 9, 16), y0=16, y1=28)


def illusio(shop):                                          # a steep front with crystal on the ridge, a round window that looks back
    c, m = new(shop)
    front(c, c.w // 2 - 7, 46, 'plaster', 'slit', 'arch', shop)
    shape(c, lambda x, y: y <= 51 and abs(x - m) <= 2 + (c.w / 2 - 3) * ((y - 8) / 43) ** .85, slabs(m, c.w / 2, 8), y0=8, y1=51)
    shape(c, lambda x, y: y <= 48 and abs(x - m) <= (c.w / 2 - 13) * ((y - 20) / 28) ** .85, lambda x, y: 'W' if x > m + 8 else 'w', y0=20, y1=48)
    ellipse(c, m, 37, 8, 8, 'K'), ellipse(c, m, 37, 7, 7, 'c'), ellipse(c, m, 37, 5, 5, 'w'), ellipse(c, m, 37, 2.4, 2.4, 'u'), c.dot(round(m) - 1, 35, 'w')
    for x, y, h in ((m - 5, 11, 9), (m + 5, 12, 8), (m, 10, 10)):
        for k in range(h):
            w = min(2, k // 2)
            c.h_line(round(x - w - 1), round(x + w + 1), y - h + k, 'K')
            if k: c.h_line(round(x - w), round(x + w), y - h + k, 'c').dot(round(x - w), y - h + k, 'w')
    return c


def cragspur(shop):                                         # blocks of rock, a roof of slabs weighed down with boulders
    c, m = new(shop)
    front(c, c.w // 2 - 4, 36, 'stone', 'square', 'arch', shop)
    shape(c, lambda x, y: y <= 42 + (x * 3 // 11) % 3 and abs(x - m) <= c.w / 2 - .5 - max(0, (30 - y)) * 1.1, slabs(m, c.w / 2, 17), y0=17, y1=45)
    for x, y, r in ((m - 20, 19, 7), (m + 2, 14, 9), (m + 20, 22, 6)):
        ellipse(c, x, y, r, r * .8, 'K'), ellipse(c, x, y, r - 1, r * .8 - 1, 's'), ellipse(c, x - 1, y - 1.4, r - 3, r * .8 - 3, 'w'), ellipse(c, x - r * .3, y + r * .3, 1.5, 1, 'v')
    return c


def viperia(shop):                                          # a cap like a toadstool's, a crooked pipe that drips
    c, m = new(shop)
    a = round(m + c.w / 2) - 14
    c.rect(a, 6, a + 8, 30, 'K').rect(a + 1, 7, a + 7, 30, 's').v_line(a + 2, 7, 30, 'w').rect(a - 3, 2, a + 11, 8, 'K').rect(a - 2, 3, a + 10, 7, 's').h_line(a - 2, a + 10, 4, 'w')
    front(c, c.w // 2 - 10, 44, 'plaster', 'round', 'arch', shop)
    half = lambda y: (c.w / 2 - .5) * (1 - ((46 - y) / 38) ** 2.2) ** .5 if y <= 46 else c.w / 2 - 3 - (y - 46) * 2
    shape(c, lambda x, y: 9 <= y <= 50 + (3 if (x // 5) % 3 == 0 else 0) and abs(x - m) <= half(min(y, 50)), lambda x, y: 'Q' if y > 47 else 'q' if x > m + c.w * .3 or y > 43 else 'r' if math.hypot(x - m + 12, (y - 18) * 1.4) < 15 else 'R', y0=9, y1=54)
    for x, y, r in ((m - 19, 27, 5), (m + 1, 19, 6), (m + 20, 31, 4.5), (m - 4, 37, 4), (m - 31, 41, 3) if not shop else (m - 22, 40, 3)):
        ellipse(c, x, y, r, r * .8, 'Q'), ellipse(c, x, y, r - 1, r * .8 - 1, 'c'), ellipse(c, x - 1, y - 1, r - 2.6, r * .8 - 2, 'w')
    return c


def yaksha(shop):                                           # a black roof with horns, two red lanterns, a talisman over the door
    c, m = new(shop)
    front(c, c.w // 2 - 7, 46, 'planks', 'slit', 'cloth', shop)
    n = c.w / 2 - .5
    shape(c, lambda x, y: abs(x - m) <= 12 + (n - 12) * max(0, (y - 12) / 38) ** 1.9 and 12 <= y <= 50, tiles(m, n, 12), y0=12, y1=50)
    for d in (-1, 1):
        for k in range(11):
            x = round(m + d * (n - k * .9)); y = 40 + k
            c.dot(x, y, 'K').dot(x - d, y, 'K')
        for k in range(12):
            x = round(m + d * (13 + k * .7 - (k > 7) * (k - 7))); c.rect(x - 1, 14 - k, x + 1, 15 - k, 'K')
    crest(c, m, 10, 14)
    for x in (round(m - c.w / 2) + 13, round(m + c.w / 2) - 14):
        c.v_line(x, 48, 51, 'K'), ellipse(c, x, 57, 5, 6, 'K'), ellipse(c, x, 57, 4, 5, 'c'), ellipse(c, x - 1, 56, 1.6, 3, 'g'), c.rect(x - 2, 51, x + 2, 51, 'K').rect(x - 2, 63, x + 2, 63, 'K')
    return c.box(36, 43, 43, 56, 'K', 'w').v_line(39, 45, 53, 'c').v_line(40, 46, 50, 'c').h_line(38, 42, 48, 'c')


def avia(shop):                                             # a round white tower under a pointed roof, a vane like a bird
    c, m = new(shop)
    front(c, c.w // 2 - 11, 40, 'plaster', 'arch', 'arch', shop)
    shape(c, lambda x, y: y <= 46 + 3 * math.cos((x - m) / c.w * 3) and abs(x - m) <= 1 + (c.w / 2 - 3) * ((y - 9) / 40) ** 1.15, tiles(m, c.w / 2, 9), y0=9, y1=49)
    x = round(m)
    c.v_line(x, 1, 12, 'K').art(x - 9, 1, ['KKK       KKKKKK ', 'KccKKKK KKccccKK ', ' KKccccKcccccK   ', '   KKKKKKKKKK    '])
    for a in (round(m - c.w / 2) + 6, round(m + c.w / 2) - 9):
        c.v_line(a, 46, 79, 'K').v_line(a + 1, 46, 79, 's')
        for k in range(4):
            c.rect(a + 2 if a < m else a - 6, 48 + k * 2, (a + 7 if a < m else a - 1), 49 + k * 2, 'c' if k % 2 else 'w')
    return c


def valora(shop):                                           # a hall of iron sheets with rivets, a stack, lines that glow
    c, m = new(shop)
    a = round(m + c.w / 2) - 19
    c.rect(a, 3, a + 9, 24, 'K').rect(a + 1, 4, a + 8, 24, 'R').v_line(a + 2, 4, 24, 'r').v_line(a + 8, 4, 24, 'q').h_line(a, a + 9, 9, 'c').h_line(a, a + 9, 14, 'K')
    front(c, c.w // 2 - 4, 40, 'iron', 'wide', 'iron', shop)
    shape(c, lambda x, y: y <= 46 and ((x - m) / (c.w / 2 - .5)) ** 2 + ((46 - y) / 32) ** 2.6 <= 1, ribs(m, c.w / 2, 14), y0=14, y1=46)
    for x in range(round(m) - 32 + (8 if shop else 0), round(m) + 33, 8):
        for y in (38, 30):
            if c.get(x + 3, y) not in (0, None, 1): c.dot(x + 3, y, 'q').dot(x + 3, y - 1, 'r')
    return c.rect(round(m - c.w / 2) + 4, 47, round(m + c.w / 2) - 4, 48, 'c').rect(28, 49, 29, 78, 'c').rect(51, 49, 52, 78, 'c')


def spectra(shop):                                          # a roof like a hat that droops, strings of pink lights, an eye for a window
    c, m = new(shop)
    front(c, c.w // 2 - 8, 46, 'plaster', 'arch', 'cloth', shop)
    bend = lambda y: 10 * max(0, (26 - y) / 22) ** 1.6
    shape(c, lambda x, y: y <= 50 and abs(x - m - bend(y)) <= 1.5 + (c.w / 2 - 3) * max(0, (y - 4) / 46) ** 1.7, scales(m, c.w / 2, 4), y0=4, y1=50)
    for x in range(3, c.w - 2, 7):
        k = 52 + round(2.5 * math.sin(x * .5))
        ellipse(c, x, k, 2.6, 2.6, 'K'), ellipse(c, x, k, 1.6, 1.6, 'c'), c.dot(x - 1, k - 1, 'w')
    return shape(c, lambda a, b: abs(b - 33) <= 5 * (1 - ((a - m) / 10) ** 2), lambda a, b: 'u' if abs(a - m) < 1.6 else 'g', y0=26, y1=40)


def nixtorm(shop):                                          # blocks of ice under a roof thick with snow
    c, m = new(shop)
    front(c, c.w // 2 - 6, 42, 'ice', 'arch', 'arch', shop)
    low = lambda x: 46 + (5, 3, 4, 6, 3, 5, 7, 4)[(x // 4) % 8]
    shape(c, lambda x, y: abs(x - m) <= (c.w / 2 - .5) * max(0, (y - 9) / 32) ** .55 and y <= low(x), lambda x, y: 'q' if y > low(x) - 3 or x > m + c.w * .36 else 'R' if y > low(x) - 7 or (x * 3 + y * 7) % 31 == 0 or x > m + c.w * .2 else 'r', y0=9, y1=54)
    for x in range(3, c.w - 3, 5):
        for v in range((6, 10, 4, 8)[x % 4]):
            c.dot(x, low(x) + v, 'w' if v < 4 else 'R').dot(x + 1, low(x) + v, 'q') if v < (4, 7, 3, 5)[x % 4] else None
    a = round(m) + 12
    return c.rect(a, 8, a + 9, 20, 'K').rect(a + 1, 9, a + 8, 20, 's').rect(a - 1, 5, a + 10, 9, 'K').rect(a, 6, a + 9, 8, 'r')


def dragnor(shop):                                          # a roof with a spine of gold teeth, horns at its ends, a wall of dark stone
    c, m = new(shop)
    front(c, c.w // 2 - 6, 44, 'stone', 'slit', 'arch', shop)
    n = c.w / 2 - .5
    shape(c, lambda x, y: abs(x - m) <= 16 + (n - 16) * max(0, (y - 14) / 36) ** 1.6 and 14 <= y <= 50 - 5 * max(0, (abs(x - m) - n + 11) / 11) ** 2, scales(m, n, 14), y0=14, y1=50)
    for x in range(round(m) - 16, round(m) + 15, 8):
        for k in range(10):
            w = k // 3
            c.h_line(x + 3 - w, x + 4 + w, 5 + k, 'K')
            if k > 1: c.h_line(x + 4 - w, x + 3 + w, 5 + k, 'c' if k < 7 else 't')
    for d in (-1, 1):
        for k in range(14):
            x = round(m + d * (17 + k * .9 - max(0, k - 8) * 1.5)); c.rect(x - 1, 15 - k, x + 1, 16 - k, 'K').dot(x, 15 - k, 'c')
    return c.h_line(round(m - n) + 4, round(m + n) - 4, 46, 'c')


HOUSES = {k.__name__.capitalize(): k for k in (ignis, greenleaf, fontaine, violight, chrysalia, pugilis, terrera, illusio, cragspur, viperia, yaksha, avia, valora, spectra, nixtorm, dragnor)}


def put(s, name, *what, bank='house', on=False):
    """`house` (5 x 5), `shop` and `small house` (4 x 5) of a kingdom, the door in the third column; one walks behind the upper two rows"""
    for w in what or ('house', 'shop'):
        s.thing(w, [Layer(HOUSES[name]({'shop': True, 'small house': 'plain'}.get(w, False)), bank)], 2, door=(2, 4), on=on)
