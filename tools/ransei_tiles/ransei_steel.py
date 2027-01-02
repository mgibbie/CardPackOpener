"""VALORA's own things: steel and blue light. Rails and sheet metal as letters; containers, a crane, an anchor as tall as a house, a lift, cogs, magnets, a furnace, slag, pylons with a ski lift,
bunkers; for the harbour a warehouse, a warship on a slip, buoys, floes. One bank, `steel`"""
import math

from build import Layer
from canvas import Canvas
from grounds import SIDES
from hisui_inside import ellipse, polygon
from hisui_inside import line as through

# K outline, * w s S D steel light to deep, c C blue light and its edge, r R red, y Y yellow, b B rust and timber, o dark blue, g grey-green
STEEL = {k: i for i, k in enumerate(' K*wsSDcCrRyYbB')}
STEEL_COLOURS = '1c2030 f4f8fc ccd4dc a0acb8 74808e 4c5868 8cf8fc 38a8cc e05848 983040 f8d458 c08838 a87050 6c4440'.split()


def sheet(w, h):
    return Canvas(w * 16, h * 16, STEEL)


def line(c, x0, y0, x1, y1, ink, r=.8):
    return through(c, x0, y0, x1, y1, r, ink)


def plate(c, x0, y0, x1, y1, a='w', hi='*', lo='s', rim='K'):
    """a sheet with a light upper and left edge and a dark lower one"""
    c.rect(x0, y0, x1, y1, rim).rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, a)
    return c.h_line(x0 + 1, x1 - 1, y0 + 1, hi).h_line(x0 + 1, x1 - 1, y1 - 1, lo)


def mirror(c):
    """the right half becomes the left half seen from behind: a mirrored piece costs nothing"""
    w = c.px.shape[1]
    c.px[:, w - w // 2:] = c.px[:, :w // 2][:, ::-1]
    return c


# ------------------------------------------------------------ letters

def rail(near):
    """a tile of rails; from W to E when one of its neighbours there is a rail, else from N to S"""
    c = Canvas(16, 16, STEEL)
    flat, up = near & 10, near & 5
    for k in range(1, 16, 5):
        if flat or not up:
            c.rect(k, 1, k + 2, 14, 'B').v_line(k, 2, 13, 'b')
        if up:
            c.rect(1, k, 14, k + 2, 'B').h_line(2, 13, k, 'b')
    for a in (3, 11):
        if flat or not up:
            c.h_line(0, 15, a, '*').h_line(0, 15, a + 1, 'S')
        if up:
            c.v_line(a, 0, 15, '*').v_line(a + 1, 0, 15, 'S')
    return c


def metal(near):
    """a tile of riveted sheet metal"""
    c = Canvas(16, 16, STEEL).rect(0, 0, 15, 15, 's')
    c.h_line(0, 15, 0, 'w').v_line(0, 0, 15, 'w').h_line(0, 15, 15, 'S').v_line(15, 0, 15, 'S')
    for x, y in ((3, 3), (12, 3), (3, 12), (12, 12)):
        c.dot(x, y, '*').dot(x, y + 1, 'S')
    for k in (6, 9):
        c.h_line(6, 9, k, 'w')
    for bit, a in ((1, (0, 0, 15, 1)), (4, (0, 13, 15, 15)), (8, (0, 0, 1, 15)), (2, (14, 0, 15, 15))):
        if not near & bit:
            c.rect(*a, 'K' if bit != 4 else 'D')
            if bit == 4:
                c.h_line(0, 15, 15, 'K')
    return c


def railing(near):
    """a tile of iron railing"""
    c = Canvas(16, 16, STEEL)
    n, e, s, w = (near & b for b in (1, 2, 4, 8))
    for y, k in ((5, '*'), (10, 's')):
        if w:
            c.rect(0, y - 1, 8, y + 1, 'K').h_line(0, 8, y, k)
        if e:
            c.rect(8, y - 1, 15, y + 1, 'K').h_line(8, 15, y, k)
    if n:
        c.rect(6, 0, 9, 8, 'K').rect(7, 0, 8, 8, 's')
    if s:
        c.rect(6, 8, 9, 15, 'K').rect(7, 8, 8, 15, 's')
    return c.rect(5, 2, 10, 14, 'K').rect(6, 3, 9, 13, 's').v_line(6, 3, 13, '*').rect(6, 3, 9, 4, 'c')


def steel_wall(near):
    """a tile of a low wall of steel with a strip of blue light"""
    c = Canvas(16, 16, STEEL)
    n, e, s, w = (near & b for b in (1, 2, 4, 8))
    x0, x1 = 0 if w else 2, 15 if e else 13
    y0, y1 = 0 if n else 1, 15
    c.rect(x0, y0, x1, y1, 's')
    if not n:
        c.h_line(x0, x1, y0, 'K').h_line(x0, x1, y0 + 1, '*')
    if not s:
        c.rect(x0, 7, x1, 14, 'S').h_line(x0, x1, 7, 'D').h_line(x0, x1, 10, 'C').h_line(x0, x1, 11, 'c').h_line(x0, x1, 15, 'K')
    if not w:
        c.v_line(x0, y0, y1, 'K')
    if not e:
        c.v_line(x1, y0, y1, 'K')
    return c


def put_rails(s, c='r', on='earth'):
    s.letters[c] = {'name': 'rails', 'mask': {k: s.cell([Layer(rail(v), 'steel')], 0, 0, s.grounds[on] if on in s.grounds else None, False, 0) for k, v in SIDES.items()}, 'joins': ''}


def put_metal(s, c='m'):
    s.letters[c] = {'name': 'sheet metal', 'mask': {k: s.cell([Layer(metal(v), 'steel')], 0, 0, None, False, 0) for k, v in SIDES.items()}, 'joins': 'r'}
    s.letters[c]['fill'] = [s.cell([Layer(metal(15), 'steel')], 0, 0, None, False, 0)]           # what stands on it finds its ground by this


def put_fence(s, c='h', draw=railing, name='iron railing'):
    from hisui_plants import fence
    fence(s, c, 'steel', draw, name)


# ------------------------------------------------------------ the town

def container(a='r', b='R', w=4):
    """a container, w x 3"""
    c = sheet(w, 3)
    x1 = w * 16 - 1
    c.rect(0, 2, x1, 46, 'K').rect(1, 3, x1 - 1, 16, a).rect(1, 18, x1 - 1, 45, b)
    for x in range(3, x1 - 2, 8):
        c.rect(x + 1, 4, x + 1, 15, b).rect(x, 20, x + 2, 43, a)
    c.h_line(1, x1 - 1, 3, 'w').h_line(1, x1 - 1, 17, 'K').rect(w * 8 - 8, 26, w * 8 + 7, 35, 'K').rect(w * 8 - 7, 27, w * 8 + 6, 34, '*')
    return c


def crane():
    """a crane on four feet, its arm out to the W with a hook, 8 x 9; its feet are the last three columns"""
    c = sheet(8, 9)
    for y in range(48, 144, 16):                                             # the mast, the same every 16 rows
        for k in range(16):
            for a in (88 + k * 2, 119 - k * 2):
                c.rect(a - 1, y + k, a + 2, y + k, 'K')
        for k in range(16):
            for a in (88 + k * 2, 119 - k * 2):
                c.rect(a, y + k, a + 1, y + k, 'Y')
    for x in (80, 120):
        c.rect(x, 48, x + 7, 143, 'K').rect(x + 1, 48, x + 6, 142, 'y').rect(x + 5, 48, x + 6, 142, 'Y')
        c.rect(x - 0, 136, x + 7, 143, 'K').rect(x + 1, 137, x + 6, 142, 's')
    c.rect(0, 18, 127, 30, 'K').rect(1, 19, 126, 29, 'y').rect(1, 27, 126, 29, 'Y')
    for x in range(0, 128, 8):
        line(c, x, 27, x + 4, 21, 'K', .5), line(c, x + 4, 21, x + 8, 27, 'K', .5)
    c.v_line(0, 18, 30, 'K').v_line(127, 18, 30, 'K')
    for x in range(20, 104):
        c.rect(x, 17 - (x - 20) // 6, x, 18 - (x - 20) // 6, 'K')
    c.rect(98, 1, 109, 18, 'K').rect(99, 2, 108, 17, 'y').rect(106, 2, 108, 17, 'Y')
    plate(c, 80, 31, 127, 49, 'w'), c.rect(84, 35, 107, 44, 'K').rect(85, 36, 106, 43, 'c').rect(85, 41, 106, 43, 'C')
    c.rect(12, 31, 13, 76, 'K').rect(18, 31, 19, 76, 'K')
    plate(c, 6, 76, 25, 84, 'r', 'y', 'R')
    for a in range(20):
        t = a / 19 * math.pi * 1.4 - .4
        c.rect(round(15 + math.cos(t) * 5) - 1, round(91 + math.sin(t) * 5) - 1, round(15 + math.cos(t) * 5) + 1, round(91 + math.sin(t) * 5) + 1, 'K')
    return c


def anchor():
    """an anchor as tall as a house, leaned on a block, 5 x 6"""
    c = sheet(5, 6)
    def both(f, ink, r):
        f(ink, r)
    for ink, r in (('K', 5), ('S', 3.4), ('s', 1.6)):
        line(c, 39, 20, 39, 82, ink, r), line(c, 22, 28, 56, 28, ink, r)
        for m in (-1, 1):
            p = [(39, 84), (39 + m * 14, 80), (39 + m * 26, 70), (39 + m * 32, 56)]
            for a, b in zip(p, p[1:]):
                line(c, *a, *b, ink, r)
    for m in (-1, 1):
        x = 39 + m * 32
        polygon(c, [(x - m * 12, 62), (x + m * 3, 44), (x + m * 6, 68)], 'K'), polygon(c, [(x - m * 8, 60), (x + m * 2, 48), (x + m * 4, 65)], 's')
    ellipse(c, 39, 11, 10, 10, 'K'), ellipse(c, 39, 11, 8.6, 8.6, 's'), ellipse(c, 39, 11, 5, 5, 'K')
    for y in range(6, 17):
        for x in range(34, 45):
            if (x - 39) ** 2 + (y - 11) ** 2 < 15:
                c.px[y, x] = 0
    plate(c, 24, 84, 55, 95, 'w')
    return mirror(c)


def lamp():
    """a lamp of steel with a blue light, 1 x 3"""
    c = sheet(1, 3)
    c.rect(6, 10, 9, 46, 'K').rect(7, 11, 8, 45, 's').rect(4, 43, 11, 47, 'K').rect(5, 44, 10, 46, 'S')
    return c.rect(3, 1, 12, 12, 'K').rect(4, 2, 11, 11, 'c').rect(4, 9, 11, 11, 'C').h_line(4, 11, 2, '*')


def cog(r=23, teeth=10, ink='y', lo='Y'):
    """a cog let into the floor, 3 x 3, flat"""
    c = sheet(3, 3)
    for y in range(48):
        for x in range(48):
            d, a = math.hypot(x - 23.5, y - 23.5), math.atan2(y - 23.5, x - 23.5)
            rim = r - (0 if math.cos(a * teeth) > -.1 else 4)
            if d <= rim:
                c.dot(x, y, 'K' if d > rim - 1.2 else lo if d > 14 and (x + y > 50) else ink if d > 12 else 'K' if d > 10.6 else lo if d > 5 else 'K')
    return c


def lift():
    """a lift in an iron frame against the rock, 4 x 6, its door in the last row"""
    c = sheet(4, 6)
    for x in (2, 56):
        c.rect(x, 0, x + 5, 95, 'K').rect(x + 1, 0, x + 4, 94, 's').v_line(x + 1, 0, 94, '*')
    for y in range(0, 56, 16):
        line(c, 8, y, 55, y + 15, 'K', 1), line(c, 55, y, 8, y + 15, 'K', 1)
    plate(c, 7, 54, 56, 95, 'w'), c.rect(9, 57, 54, 61, 'K').rect(10, 58, 53, 60, 'c')
    c.rect(18, 64, 45, 95, 'K').rect(19, 65, 31, 94, 'S').rect(32, 65, 44, 94, 'S').v_line(31, 65, 94, 'K').v_line(32, 65, 94, 'K').v_line(19, 65, 94, 's').v_line(33, 65, 94, 's')
    mirror(c)
    return c.rect(48, 72, 52, 79, 'K').rect(49, 73, 51, 75, 'c').rect(49, 76, 51, 78, 'r')


def strip(w=4):
    """a strip of blue light in the pavement, w x 1, flat"""
    c = sheet(w, 1)
    return c.rect(0, 5, w * 16 - 1, 10, 'K').rect(1, 6, w * 16 - 2, 9, 'C').rect(3, 7, w * 16 - 4, 8, 'c')


# ------------------------------------------------------------ the park

def magnet():
    """a great magnet, 3 x 3"""
    c = sheet(3, 3)
    for ink, a, b in (('K', 22, 9), ('r', 20.6, 10.4)):
        for y in range(0, 47):
            for x in range(48):
                d = math.hypot(x - 23.5, y - 22)
                if (y <= 22 and b <= d <= a) or (22 < y <= (46 if ink == 'K' else 45) and b <= abs(x - 23.5) <= a):
                    c.dot(x, y, 'R' if ink == 'r' and x > 34 else ink)
    for x in (4, 34):
        c.rect(x, 33, x + 9, 45, '*').rect(x + 7, 33, x + 9, 45, 'w').h_line(x - 1, x + 10, 32, 'K')
    return c


def conveyor():
    """a slide that is a conveyor, 3 x 6, its stair behind it"""
    c = sheet(3, 6)
    for x in (4, 38):
        c.rect(x, 4, x + 5, 95, 'K').rect(x + 1, 5, x + 4, 94, 'y').v_line(x + 4, 5, 94, 'Y')
    c.rect(9, 20, 38, 94, 'K')
    for y in range(21, 94):
        c.h_line(10, 37, y, 'K' if (y - 21) % 8 == 7 else 'D' if (y - 21) % 8 > 3 else 'S')
    for y in range(26, 90, 16):
        polygon(c, [(23.5, y), (30, y + 6), (17, y + 6)], 'c')
    plate(c, 6, 8, 41, 20, 'w')
    return c.rect(2, 2, 11, 6, 'K').rect(36, 2, 45, 6, 'K').rect(3, 3, 10, 5, 'r').rect(37, 3, 44, 5, 'r')


def balls():
    """a pit of balls, 6 x 4"""
    c = sheet(6, 4)
    plate(c, 0, 0, 95, 63, 's'), c.rect(4, 4, 91, 59, 'K')
    k = 0
    for y in range(8, 60, 7):
        for x in range(8 + (y // 7 % 2) * 4, 92, 8):
            k += 1
            if x < 90:
                a, b = (('r', 'R'), ('y', 'Y'), ('c', 'C'), ('*', 's'))[(k * 5 + y) % 4]
                ellipse(c, x, y, 4.2, 4.2, 'K'), ellipse(c, x, y, 3.2, 3.2, b), ellipse(c, x - .6, y - .8, 2.2, 2, a)
    return c


def girder():
    """two girders with a beam over them: a frame to walk under, 5 x 4"""
    c = sheet(5, 4)
    for x in (2, 68):
        c.rect(x, 8, x + 9, 63, 'K').rect(x + 1, 9, x + 8, 62, 's').rect(x + 4, 9, x + 5, 62, 'D').v_line(x + 1, 9, 62, '*')
        for y in range(14, 60, 10):
            c.dot(x + 2, y, 'K').dot(x + 7, y, 'K')
    c.rect(0, 2, 79, 13, 'K').rect(1, 3, 78, 12, 's').rect(1, 7, 78, 8, 'D').h_line(1, 78, 3, '*')
    for x in range(6, 76, 10):
        c.dot(x, 5, 'K').dot(x, 10, 'K')
    return c


# ------------------------------------------------------------ the foundry road

def furnace():
    """a cold furnace as tall as a house, 6 x 8, a door at its foot"""
    c = sheet(6, 8)
    for y in range(14, 127):
        half = 22 if y < 40 else 22 + (y - 40) * .7 if y < 66 else 40
        a, b = round(47.5 - half), round(47.5 + half)
        for x in range(a, b + 1):
            u = (x - a) / (b - a)
            band = y in (40, 41, 66, 67, 92, 93)
            brick = y % 8 == 0 or (x + y // 8 * 8) % 16 == 3
            c.dot(x, y, 'K' if x in (a, b) or y in (14, 126) or band and y % 2 else '*' if band else ('B' if u > .66 else 'b') if not brick else ('K' if u > .8 else 'B'))
    c.rect(20, 6, 75, 15, 'K').rect(21, 7, 74, 14, 's').rect(21, 11, 74, 14, 'S').h_line(21, 74, 7, '*')
    ellipse(c, 47.5, 104, 12, 11, 'K'), c.rect(36, 104, 59, 126, 'K'), ellipse(c, 47.5, 105, 9.6, 8.6, 'D'), c.rect(38, 105, 57, 126, 'D').rect(40, 110, 55, 126, 'K')
    for x in (6, 82):
        c.rect(x, 50, x + 7, 126, 'K').rect(x + 1, 51, x + 6, 125, 's').v_line(x + 1, 51, 125, '*')
        for y in (62, 84, 106):
            c.rect(x - 1, y, x + 8, y + 3, 'K').h_line(x, x + 7, y + 1, 'w')
    return c.rect(13, 54, 26, 61, 'K').rect(13, 55, 26, 60, 's').rect(69, 54, 82, 61, 'K').rect(69, 55, 82, 60, 's')


def slag(w=4, h=3, seed=3):
    """a heap of slag with a little glow left in it"""
    c = sheet(w, h)
    W, H = w * 16, h * 16
    top = lambda x: H - 2 - (H - 6) * math.sin(math.pi * min(1, max(0, (x + .5) / W))) ** .7 + (x * 7 * seed % 5) * .6
    for x in range(W):
        for y in range(round(top(x)), H - 1):
            edge = y <= top(x) + 1 or y == H - 2
            row = (y + (x // 7) % 3) // 6
            u, v = (x + row * 5) % 9, (y + (x // 7) % 3) % 6                       # lumps, lit from the upper left
            lump = (x + row * 5) // 9 * 7 + row * 3 + seed
            shade = x > W * .64
            ink = 'K' if (u == 8 or v == 5) and (x + y) % 3 else 's' if v == 0 and not shade else 'D' if shade or u > 5 or v > 3 else 'S'
            if lump % 9 == 2 and y > H * .5 and 2 < u < 7 and 1 < v < 5:
                ink = 'y' if v == 3 and u in (4, 5) else 'r'
            c.dot(x, y, 'K' if edge else ink)
    return c


def cart():
    """a cart on the rails, 3 x 2"""
    c = sheet(3, 2)
    polygon(c, [(1, 4), (46, 4), (41, 24), (6, 24)], 'K'), polygon(c, [(3, 6), (44, 6), (40, 22), (8, 22)], 's'), c.rect(4, 5, 43, 9, 'D').h_line(3, 44, 5, '*')
    for x in (12, 24, 36):
        c.v_line(x, 10, 22, 'S')
    for x in (13, 34):
        ellipse(c, x, 26, 5, 5, 'K'), ellipse(c, x, 26, 3.4, 3.4, 's'), ellipse(c, x, 26, 1.2, 1.2, 'K')
    return c


def portal():
    """the mouth of a roofed cutting over the rails, with blue lights, 7 x 5; one walks through its three middle columns"""
    c = sheet(7, 5)
    plate(c, 0, 10, 111, 42, 's')
    for x in range(8, 108, 12):
        c.v_line(x, 12, 26, 'S')
    c.rect(4, 30, 107, 36, 'K').rect(5, 31, 106, 35, 'C').rect(5, 32, 106, 33, 'c')
    for x in (0, 82):
        plate(c, x, 42, x + 29, 79, 'w'), c.rect(x + 10, 50, x + 19, 72, 'K').rect(x + 11, 51, x + 18, 71, 'c').rect(x + 11, 63, x + 18, 71, 'C')
    return c.rect(30, 42, 81, 47, 'K')


# ------------------------------------------------------------ the mountain

def pylon(chair=False):
    """a pylon of the ski lift, 3 x 6; its rope runs off to both sides"""
    c = sheet(3, 6)
    c.h_line(0, 47, 12, 'K').h_line(0, 47, 13, 's')
    line(c, 23.5, 6, 10, 93, 'K', 1.8), line(c, 23.5, 6, 37, 93, 'K', 1.8), line(c, 23.5, 6, 10, 93, 's', .8), line(c, 23.5, 6, 37, 93, 's', .8)
    for y in (30, 48, 66, 84):
        h = 2 + (y - 6) * .155
        c.rect(round(23.5 - h), y, round(23.5 + h), y + 2, 'K').h_line(round(23.5 - h), round(23.5 + h), y + 1, 'w')
    c.rect(8, 8, 39, 16, 'K').rect(9, 9, 38, 15, 'r').h_line(9, 38, 14, 'R')
    for x in (12, 35):
        ellipse(c, x, 12, 4, 4, 'K'), ellipse(c, x, 12, 2.4, 2.4, '*')
    return c


def chair():
    """a chair that hangs from the rope, 2 x 4"""
    c = sheet(2, 4)
    c.h_line(0, 31, 12, 'K').h_line(0, 31, 13, 's').rect(14, 13, 16, 44, 'K').v_line(15, 13, 44, 's')
    c.rect(4, 30, 27, 42, 'K').rect(5, 31, 26, 41, 'r').h_line(5, 26, 36, 'K').rect(3, 42, 28, 48, 'K').rect(4, 43, 27, 47, 'b').h_line(4, 27, 43, 'y')
    return c


def bunker():
    """a bunker of concrete under snow, 5 x 4, a door in the middle"""
    c = sheet(5, 4)
    plate(c, 2, 16, 77, 63, 's', 'w', 'S'), c.rect(0, 12, 79, 24, 'K').rect(1, 13, 78, 23, '*').h_line(1, 78, 22, 'w').h_line(1, 78, 23, 'w')
    for x in range(1, 79):
        for y in range(24, 24 + (x * 5 % 7) // 2 + 1):
            c.dot(x, y, '*')
    for x in (8, 54):
        c.rect(x, 34, x + 17, 41, 'K').rect(x + 1, 36, x + 16, 39, 'C' if x < 20 else 'D')
    return c.rect(30, 34, 49, 63, 'K').rect(31, 35, 48, 63, 'S').v_line(31, 35, 62, 's').rect(44, 48, 46, 50, 'y').h_line(31, 48, 44, 'K').h_line(31, 48, 54, 'K')


# ------------------------------------------------------------ the harbour

def warehouse():
    """a warehouse with a saw roof, 10 x 7, a door in the middle"""
    c = sheet(10, 7)
    for k in range(5):
        x = k * 32
        polygon(c, [(x, 47), (x, 18), (x + 24, 5), (x + 31, 47)], 'K'), polygon(c, [(x + 2, 46), (x + 2, 19), (x + 23, 8), (x + 29, 46)], 'S')
        polygon(c, [(x + 23, 9), (x + 29, 46), (x + 24, 46)], 'C'), line(c, x + 2, 19, x + 22, 8, '*', .6)
        for y in (26, 34):
            c.h_line(x + 3, x + 22, y, 'D')
    c.rect(0, 42, 159, 111, 'K').rect(1, 43, 158, 110, 's')
    for x in range(4, 158, 8):
        c.v_line(x, 50, 103, 'S')
    c.rect(1, 43, 158, 47, 'w').h_line(1, 158, 48, 'K').rect(1, 104, 158, 110, 'D')
    for x in (16, 112):
        c.rect(x, 64, x + 31, 79, 'K').rect(x + 1, 65, x + 30, 78, 'C').rect(x + 1, 65, x + 30, 69, 'c').rect(x + 15, 65, x + 16, 78, 'K')
    return c.rect(56, 64, 103, 111, 'K').rect(57, 65, 102, 111, 'b').v_line(79, 65, 111, 'K').v_line(80, 65, 111, 'K').rect(57, 65, 102, 68, 'B').rect(72, 84, 76, 92, 'y').rect(83, 84, 87, 92, 'y')


def warship():
    """a warship on its slip that nobody has finished: her bow is planked, her stern is ribs, 14 x 8"""
    c = sheet(14, 8)
    polygon(c, [(4, 46), (48, 56), (223, 56), (208, 112), (46, 112), (18, 88)], 'K')
    polygon(c, [(8, 50), (48, 59), (127, 59), (127, 109), (47, 109), (21, 87)], 's')
    for y in (72, 80, 88, 96, 104):
        for x in range(0, 128):
            if c.px[y, x] == STEEL['s']:
                c.dot(x, y, 'S')
    polygon(c, [(8, 50), (48, 59), (127, 59), (127, 62), (48, 62), (9, 53)], 'r')
    for x in range(133, 212, 16):                                            # ribs
        c.rect(x, 48, x + 5, 109, 'K').rect(x + 1, 49, x + 4, 108, 'b').v_line(x + 1, 49, 108, 'y')
    for y in (68, 90):
        c.rect(128, y, 216 - (y - 56) // 4, y + 4, 'K').rect(128, y + 1, 215 - (y - 56) // 4, y + 3, 'B')
    for x in range(36, 128, 16):
        c.rect(x, 66, x + 7, 71, 'K').rect(x + 1, 67, x + 6, 70, 'D')
    plate(c, 64, 24, 111, 57, 'w'), c.rect(68, 32, 107, 40, 'K').rect(69, 33, 106, 39, 'c').rect(69, 37, 106, 39, 'C'), plate(c, 72, 10, 103, 25, 's')
    c.rect(86, 0, 89, 11, 'K').rect(87, 0, 88, 10, 's')
    for x in range(48, 208, 16):                                             # the slip
        polygon(c, [(x, 121), (x + 7.5, 108), (x + 15, 121)], 'K'), polygon(c, [(x + 3, 121), (x + 7.5, 112), (x + 12, 121)], 'b')
    return c.rect(16, 118, 207, 127, 'K').rect(17, 119, 206, 126, 'B').h_line(17, 206, 119, 'b')


def buoy(a='r', b='R'):
    """a buoy with a bell, 1 x 2"""
    c = sheet(1, 2)
    polygon(c, [(7.5, 3), (13, 24), (2, 24)], 'K'), polygon(c, [(7.5, 6), (11.4, 23), (3.6, 23)], a), polygon(c, [(8, 7), (11.4, 23), (8, 23)], b)
    c.h_line(4, 11, 15, '*').h_line(4, 11, 16, '*').rect(6, 0, 9, 5, 'K').rect(7, 1, 8, 4, 'y')
    ellipse(c, 7.5, 25, 7.4, 4, 'K'), ellipse(c, 7.5, 24.4, 6, 2.6, 's'), ellipse(c, 7, 24, 4, 1.2, '*')
    return c.h_line(1, 14, 30, 'w').h_line(4, 9, 31, 'w')


def boat():
    """a patrol boat of steel, 5 x 3"""
    c = sheet(5, 3)
    polygon(c, [(1, 22), (18, 26), (78, 22), (70, 44), (12, 44)], 'K'), polygon(c, [(4, 25), (18, 28), (75, 25), (68, 42), (14, 42)], 's'), c.rect(14, 38, 68, 42, 'r')
    plate(c, 30, 8, 56, 26, 'w'), c.rect(33, 12, 53, 17, 'K').rect(34, 13, 52, 16, 'c')
    return c.rect(44, 0, 46, 9, 'K').rect(47, 0, 56, 5, 'K').rect(47, 1, 55, 4, 'c').h_line(8, 72, 46, 'w').h_line(20, 60, 47, 'w')


def floe(w=3, h=2, seed=1):
    """a floe of ice"""
    c = sheet(w, h)
    W, H = w * 16, h * 16
    for y in range(H):
        for x in range(W):
            a = math.atan2(y - H / 2, x - W / 2)
            r = 1 - .14 * math.sin(a * 3 + seed) - .08 * math.sin(a * 7 + seed * 2)
            d = math.hypot((x - W / 2 + .5) / (W / 2 - 1), (y - H / 2 + 2.5) / (H / 2 - 3)) / r
            low = math.hypot((x - W / 2 + .5) / (W / 2 - 1), (y - H / 2 - 1.5) / (H / 2 - 3)) / r
            if d <= 1:
                c.dot(x, y, '*' if d < .86 and (x + y * 2) % 19 else 'w')
            elif low <= 1:
                c.dot(x, y, 'C' if low > .9 else 'c')
    return c


def bollard():
    """a post of iron with a rope round it, 1 x 1"""
    c = sheet(1, 1)
    c.rect(4, 3, 11, 14, 'K').rect(5, 4, 10, 13, 'S').v_line(5, 4, 13, 's').rect(2, 1, 13, 5, 'K').rect(3, 2, 12, 4, 's').h_line(3, 12, 2, '*')
    return c.rect(3, 8, 12, 11, 'K').rect(4, 9, 11, 10, 'y')


def sunk_gate():
    """the roof of a gatehouse a hand under the water, a hole in it, 7 x 4"""
    c = sheet(7, 4)
    polygon(c, [(0, 52), (18, 16), (93, 16), (111, 52)], 'K'), polygon(c, [(3, 50), (20, 18), (91, 18), (108, 50)], 'D')
    for y in range(20, 50, 6):
        for x in range(0, 112, 8):
            if c.px[y, x] == STEEL['D']:
                c.h_line(x, min(111, x + 5), y, 'S')
    c.rect(18, 10, 93, 17, 'K').rect(19, 11, 92, 16, 's').h_line(19, 92, 11, '*')
    for x in (15, 92):
        polygon(c, [(x, 17), (x + 2, 2), (x + 5, 17)], 'K')
    c.rect(46, 34, 65, 52, 'K').rect(48, 36, 63, 52, 'D').rect(50, 40, 61, 52, 'K')
    for x in range(2, 110, 9):
        c.h_line(x, x + 4, 54 + x % 3, 'w')
    return c


DOOR = lambda x, y: {'door': (x, y)}
THINGS = {'red container': (container, 1, {}), 'blue container': (lambda: container('c', 'C'), 1, {}), 'grey container': (lambda: container('w', 's'), 1, {}), 'crane': (crane, 8, {'open_': tuple((x, 8) for x in range(4))}), 'anchor': (anchor, 4, {}), 'blue lamp': (lamp, 2, {}), 'cog in the floor': (cog, 0, {'open_': tuple((x, y) for x in range(3) for y in range(3))}),
          'red cog in the floor': (lambda: cog(ink='r', lo='R'), 0, {'open_': tuple((x, y) for x in range(3) for y in range(3))}), 'blue cog in the floor': (lambda: cog(ink='c', lo='C'), 0, {'open_': tuple((x, y) for x in range(3) for y in range(3))}), 'lift': (lift, 0, DOOR(1, 5)),
          'strip of light': (strip, 0, {'open_': tuple((x, 0) for x in range(4))}), 'great magnet': (magnet, 2, {}), 'slide that is a conveyor': (conveyor, 2, {}), 'pit of balls': (balls, 0, {}), 'frame of girders': (girder, 3, {'open_': ((1, 3), (2, 3), (3, 3))}),
          'cold furnace': (furnace, 5, DOOR(2, 7)), 'heap of slag': (slag, 1, {}), 'great heap of slag': (lambda: slag(6, 4, 5), 2, {}), 'cart on rails': (cart, 1, {}), 'mouth of a cutting': (portal, 3, {'open_': tuple((x, y) for x in (2, 3, 4) for y in (3, 4))}),
          'pylon': (pylon, 5, {}), 'chair of the lift': (chair, 3, {'open_': ((0, 3), (1, 3))}), 'bunker': (bunker, 1, DOOR(2, 3)), 'warehouse': (warehouse, 3, DOOR(4, 6)), 'unfinished warship': (warship, 4, {}), 'bollard': (bollard, 0, {})}
WET = {'buoy': buoy, 'yellow buoy': lambda: buoy('y', 'Y'), 'patrol boat': boat, 'floe': floe, 'great floe': lambda: floe(5, 3, 2)}


def put(s, *names):
    for n in names:
        if n in WET:
            s.fitted(n, [Layer(WET[n](), 'steel')], lambda x, y: 'water', walk=(), on=0)
            continue
        if n == 'sunken gatehouse':
            s.fitted(n, [Layer(sunk_gate(), 'steel')], lambda x, y: 'water', walk={(3, 3): 1}, high={(3, 3): 1}, door=(3, 3), on=0)
            continue
        draw, over, more = THINGS[n]
        s.thing(n, [Layer(draw(), 'steel')], over, on=True, **more)
