"""The temple at the end of the land from outside: three storeys of dark blue blocks under snow, no window in them, two pillars with old marks; and
its roof, a floor under the open sky with the nest of BRAVIARY: whole trees, laid in a ring."""
import math

from build import Layer
from canvas import Canvas
from gymkit import ellipse, polygon
from hisui import LEAF, ROCK, E, N, W, around, rim, tile
from hisui_temple import BLOCKS, SLAB
from hisui_sky import VIEW
import hisui_under as under

FLOOR = '94acd4 7c94c0 6078a8 4c6090 3c4c78'
BLUE = under.rock(FLOOR, 'b4c8e4 8ca4cc 647cac 4c6090 384a78 2a385e', moss='fcfeff c4d4ec', line_='141c38', hole='0a0e20')      # the inks of the temple's inside, for ROCK's letters
JAG = (0, 1, 3, 2, 4, 6, 5, 3, 4, 2, 1, 2, 0, 1, 3, 5, 4, 6, 7, 5, 4, 2, 3, 1)
SNOW = (1, 2, 2, 3, 4, 4, 3, 3, 4, 5, 5, 4, 2, 2, 1, 1)                      # how far snow hangs over a ledge
ICICLE = {3: 4, 4: 2, 9: 6, 10: 3, 14: 3}


def blocks(c, x0, x1, y0, y1, foot=True):
    """a wall of blocks, 16 x 8 each, every second row half a block on; frost creeps up its foot"""
    for y in range(y0, y1 + 1):
        half = (y // 8) % 2
        row = BLOCKS[2] if foot and y > y1 - 8 else BLOCKS[half]
        for x in range(x0, x1 + 1):
            c.dot(x, y, row[y % 8][x % 16])
    return c


def ledge(c, x0, x1, y, deep=9):
    """the flat top of a storey: snow as deep as one sees it from above, a ledge of stone under it, icicles. `y` its far edge; returns the wall's top"""
    c.h_line(x0 + 1, x1 - 1, y, 'K')
    for x in range(x0, x1 + 1):
        end = x in (x0, x1)
        n = y + deep + SNOW[x % 16] - 2
        for q in range(y + 1, y + deep + 7):
            c.dot(x, q, 'K' if end else 'm' if q < n - 1 else 'M' if q <= n else 'b' if q < y + deep + 5 else 'd')
        c.dot(x, y + deep + 7, 'K')
        if not end:
            c.dot(x, y + deep + 8, 'f').dot(x, y + deep + 9, 'e')
            for q in range(ICICLE.get(x % 16, 0)):
                c.dot(x, y + deep + 7 + q, 'm' if q < 2 else 'M')
    return y + deep + 8


def storey(c, x0, x1, y, y1, deep=9, left=True, right=True, foot=True):
    """one storey: its ledge a little broader than its wall"""
    top = y + deep + 8
    a, b = x0 + 3 * left, x1 - 3 * right
    blocks(c, a, b, top, y1, foot)
    c.rect(a, top, b, top, 'f').rect(a, top + 1, b, top + 1, 'e')
    if left:
        c.v_line(a, top, y1, 'K').v_line(a + 1, top, y1, 'a').v_line(a + 2, top, y1, 'b')
    if right:
        c.v_line(b, top, y1, 'K').v_line(b - 1, top, y1, 'e').v_line(b - 2, top, y1, 'e').v_line(b - 3, top, y1, 'd')
    ledge(c, x0, x1, y, deep) if left and right else ledge(c, x0 - (not left), x1 + (not right), y, deep)
    return c


def buttress(c, x, y0, y1, w=14):
    """a rib of the wall, lit at its left side, throwing a shade to the right"""
    c.rect(x, y0, x + w - 1, y1, 'K').rect(x + 1, y0 + 1, x + w - 2, y1, 'b').v_line(x + 1, y0 + 1, y1, 'a').rect(x + w - 4, y0 + 1, x + w - 2, y1, 'c')
    for y in range(y0 + 8, y1 - 5, 12):
        c.h_line(x + 1, x + w - 2, y, 'd').h_line(x + 1, x + w - 2, y + 1, 'a')
    c.rect(x + 1, y0 + 1, x + w - 2, y0 + 3, 'e')
    c.v_line(x + w, y0, y1, 'f').v_line(x + w + 1, y0, y1, 'e')
    for q in range(x, x + w):
        n = (3, 4, 5, 4, 3, 2, 3, 4)[q % 8]
        c.v_line(q, y1 - n, y1, 'm').dot(q, y1 - n, 'M')
    return c


def mark(c, m, n, kind, ink='f', lit='a'):
    """an old mark cut in the stone, 11 x 11: seven dots like seeds; a ring with a bar; a branch with three arms. Ours, and nobody reads them"""
    def cut(x, y):
        c.dot(x + 1, y + 1, lit), cuts.append((x, y))
    cuts = []
    if kind == 0:
        for x, y in ((0, -5), (-4, -2), (4, -2), (0, 0), (-4, 3), (4, 3), (0, 5)):
            cut(m + x, n + y), cut(m + x + 1, n + y), cut(m + x, n + y + 1), cut(m + x + 1, n + y + 1)
    elif kind == 1:
        for y in range(-6, 7):
            for x in range(-6, 7):
                if 3.6 < math.hypot(x, y) < 5.4 or abs(y) < 1 and abs(x) < 2:
                    cut(m + x, n + y)
    else:
        for y in range(-6, 7):
            cut(m, n + y), cut(m + 1, n + y)
        for k in range(5):
            for b in (-4, 0, 4):
                cut(m - k, n + b - k // 2), cut(m + 1 + k, n + b - k // 2)
    for x, y in cuts:
        c.dot(x, y, ink)
    return c


def front():
    """The temple, 13 x 12, its foot at the lower rim: three storeys, each smaller, and a porch as high as the second one with the only door"""
    c = Canvas(208, 192, ROCK)
    storey(c, 72, 135, 2, 46, 11)
    storey(c, 36, 171, 32, 96, 12)
    storey(c, 0, 207, 82, 191, 13, left=False, right=False)
    for x in (4, 34, 160, 190):
        buttress(c, x, 103, 191)
    # the porch
    storey(c, 62, 145, 60, 191, 11)
    for x in (66, 128):
        buttress(c, x, 79, 191, 14)
    c.rect(82, 80, 125, 104, 'K').rect(83, 81, 124, 103, 'c').h_line(83, 124, 81, 'a').h_line(83, 124, 103, 'e').h_line(83, 124, 102, 'd')      # the slab over the door
    for k in range(3):
        mark(c, 89 + k * 14 - (k == 2), 92, k)
    c.rect(82, 105, 125, 191, 'K')
    for n, k in enumerate('dcb'):                                       # the jambs step in
        c.rect(83 + n * 3, 106 + n * 3, 124 - n * 3, 191, k).v_line(83 + n * 3, 106 + n * 3, 191, 'a').h_line(83 + n * 3, 124 - n * 3, 106 + n * 3, 'e').v_line(125 - n * 3 - 1, 107 + n * 3, 191, 'e')
    c.rect(91, 114, 116, 191, 'K').rect(92, 115, 115, 191, 'x')
    for y in range(170, 192):                                           # the floor of the hall, lost in the dark
        w = (y - 170) // 4
        c.h_line(103 - 6 - w, 104 + 6 + w, y, 'f' if y < 181 else 'e' if y % 8 else 'd')
    for x in range(92, 116):
        n = (2, 1, 1, 0, 0, 1, 2, 3)[x % 8]
        c.v_line(x, 191 - n, 191, 'm') if n else None
    return c


def wing():
    """the lowest storey going on, 3 x 7: beside the front, beside itself"""
    c = storey(Canvas(48, 192, ROCK), 0, 47, 82, 191, 13, left=False, right=False)
    buttress(c, 18, 103, 191)
    return c


def corner(right=False):
    """where the lowest storey ends, 2 x 7"""
    c = storey(Canvas(32, 192, ROCK), 0, 31, 82, 191, 13, left=not right, right=right)
    return c


def low(c):
    """only the seven lower rows"""
    d = Canvas(c.w, 112, ROCK)
    d.px[:] = c.px[80:]
    return d


def pillar(broken=False):
    """a square pillar that stands alone, 2 x 6 (broken: 2 x 4): snow on its head, three old marks one over the other"""
    h = 64 if broken else 96
    c = Canvas(32, h, ROCK)
    ellipse(c, 17, h - 4, 14, 3.4, 'M')
    top = 12
    c.rect(5, top, 26, h - 4, 'K').rect(6, top, 25, h - 5, 'b').v_line(6, top, h - 5, 'a').v_line(7, top, h - 5, 'a').rect(20, top, 25, h - 5, 'd').v_line(25, top, h - 5, 'e').rect(20, top, 20, h - 5, 'c')
    c.rect(3, h - 13, 28, h - 3, 'K').rect(4, h - 12, 27, h - 4, 'c').h_line(4, 27, h - 12, 'a').rect(22, h - 11, 27, h - 4, 'd').h_line(4, 27, h - 4, 'e')
    if broken:
        for x in range(5, 27):
            n = (0, 0, 1, 1, 2, 5, 6, 6, 4, 4, 5, 8, 9, 9, 10, 10, 8, 8, 9, 12, 12, 13)[x - 5]
            c.rect(x, 0, x, top + n, 0).dot(x, top + n, 'K').dot(x, top + n + 1, 'm').dot(x, top + n + 2, 'm').dot(x, top + n + 3, 'M')
        c.v_line(5, top, top + 5, 'K').v_line(26, top + 13, top + 17, 'K')
        mark(c, 13, 40, 1)
    else:
        c.rect(3, 6, 28, 16, 'K').rect(4, 7, 27, 15, 'b').rect(22, 7, 27, 15, 'd').h_line(4, 27, 15, 'e')
        for x in range(2, 30):
            y0 = round(5 - 4 * math.sqrt(max(0, 1 - ((x - 15.5) / 14.5) ** 2)))
            c.v_line(x, y0, 7 + SNOW[x % 16] // 2, 'm').dot(x, y0, 'K').dot(x, 8 + SNOW[x % 16] // 2, 'M')
        c.v_line(2, 5, 8, 'K').v_line(29, 5, 8, 'K')
        for k in range(3):
            mark(c, 13, 26 + 18 * k, k)
    for x in range(3, 29):
        n = (2, 3, 4, 3, 2, 1, 2, 3)[x % 8]
        c.v_line(x, h - 3 - n, h - 4, 'm')
    return c


def forecourt(s, c='b', name='slabs of dark blue stone, half under the snow'):
    def one(x, y, near):
        d, at = rim(x, y, near, 8)
        if at and d < (1, 2, 4, 3, 1, 2, 2, 3)[(x + y) % 8]:
            return None
        if at and d < (1, 2, 4, 3, 1, 2, 2, 3)[(x + y) % 8] + 1:
            return 'M'
        if x == 15 or y == 15:
            return 'v'
        return 's' if x == 0 or y == 0 else 't'
    s.letters[c] = {'name': name, **around(lambda near: s.ground_tile([Layer(tile(near, one, ROCK), 'blue')], 0, 'lawn'))}
    rare = []
    for marks in (((3, 4, ['u    ', ' u   ', ' uu  ', '   u ', '   uu', '    u'], ), (4, 12, ['uu'])),
                  ((3, 6, ['   Mmm', ' MmmmmmM', 'MmmmmmmmM', 'MmmmmmmM', ' MMmmMM']), (11, 3, ['MM', 'M'])),
                  ((6, 3, [' MmmM', 'MmmmmmM', ' MMmmM']), (3, 11, ['uu', ' u']))):
        q = tile(255, one, ROCK)
        for x, y, art in marks:
            q.art(x, y, art)
        rare.append(s.ground_tile([Layer(q, 'blue')], 0, 'lawn'))
    s.letters[c]['rare'] = rare


def put_temple(s):
    s.fitted('the temple, its front and only door', [Layer(front(), 'blue')], over=set(), door=(6, 11), note='the lowest storey goes on at both sides: `the temple goes on` as often as one likes, then an end')
    for name, c in (('the temple goes on', wing()), ('left end of the temple', corner()), ('right end of the temple', corner(True))):
        s.fitted(name, [Layer(low(c), 'blue')], over=set(), note='its foot on the row of the foot of the front')
    return s


# ---- the roof ------------------------------------------------------------------------------------------------------------------------------

def log(c, x0, y0, x1, y1, r, cut=True):
    """a whole trunk from its thick end to its thin one, lit from above, snow along its back; its thick end cut across"""
    dx, dy = x1 - x0, y1 - y0
    n = math.hypot(dx, dy)
    ux, uy = dx / n, dy / n
    nx, ny = (uy, -ux) if -ux < 0 or ux == 0 and uy < 0 else (-uy, ux)          # the side towards the light: up, and left where it stands upright
    for y in range(max(0, int(min(y0, y1) - r - 2)), min(c.h, int(max(y0, y1) + r + 3))):
        for x in range(max(0, int(min(x0, x1) - r - 2)), min(c.w, int(max(x0, x1) + r + 3))):
            t = (x - x0) * ux + (y - y0) * uy
            v = (x - x0) * nx + (y - y0) * ny
            if -1 <= t <= n:
                q = r * (1 - .35 * t / n)
                if abs(v) <= q + 1:
                    s = v / q
                    k = 'K' if abs(v) > q else 'o' if s > .4 else 'e' if s > -.35 else 'b'
                    if k in 'oe' and int(t) % 9 < 5 and int(v + 20) % 4 == 0 and int(t / 9 + v) % 2:
                        k = 'b' if k == 'e' else 'e'
                    if s > .5 and k != 'K' and int(t / 6 + x0) % 5 not in (1, 2):
                        k = 'l'
                    c.dot(x, y, k)
    if cut:
        ellipse(c, x0, y0, r * .85 + 1, r + 1, 'K'), ellipse(c, x0, y0, r * .85, r, 'o'), ellipse(c, x0, y0, r * .5, r * .6, 'e'), ellipse(c, x0, y0, r * .3, r * .36, 'o')
    return c


def bough(c, x, y, a, n=18):
    """the green top of a fir, pointing the way `a`: tiers of needles, light above, snow on some"""
    ux, uy = math.cos(a), math.sin(a)
    for py in range(max(0, int(y - n - 12)), min(c.h, int(y + n + 13))):
        for px in range(max(0, int(x - n - 12)), min(c.w, int(x + n + 13))):
            t, v = (px - x) * ux + (py - y) * uy, (py - y) * ux - (px - x) * uy
            if not -3 <= t <= n:
                continue
            k = (n - t) % 6                                              # a tier is widest at its lower end
            w = 1.5 + (n - t) * .30 + k * .75
            if abs(v) > w:
                continue
            up = v if ux < 0 else -v                                    # more than 0 on the side towards the light
            edge = abs(v) > w - 1.2 or k > 5
            ink = 'D' if edge else 'l' if up > w * .15 and k < 2.2 and int(n - t) // 6 % 2 == 0 else 'L' if up > 0 and k < 4 else 'd'
            c.dot(px, py, ink)
    return c


def nest(w=9, h=7):
    """The nest, 9 x 7: whole firs torn up and laid in a ring, their tops still green, a hollow lined with moss and down; one comes up to it from below"""
    c = Canvas(w * 16, h * 16, LEAF)
    mx, my, rx, ry = w * 8 - .5, h * 8 + 1, w * 8 - 20, h * 8 - 20
    at = lambda a, k=1.: (mx + math.cos(a * math.tau / 360) * rx * k, my + math.sin(a * math.tau / 360) * ry * k)

    def tree(a, b, k, m, r, green=True, cut=True):                     # from the angle a, a little out, to the angle b
        (x0, y0), (x1, y1) = at(a, k), at(b, m)
        if green:
            bough(c, x1, y1, math.atan2(y1 - y0, x1 - x0))
        log(c, x0, y0, x1, y1, r, cut)
    for x in range(c.w):                                                # its shadow on the floor
        for y in range(c.h):
            if ((x - mx) / (rx + 2)) ** 2 + ((y - my - 4) / (ry + 2)) ** 2 < 1 + ((x * 7) % 5 - 2) * .012:
                c.dot(x, y, 'K')
    for one in ((338, 258, 1.10, 1.20, 5.5), (204, 288, 1.16, 1.02, 4), (150, 226, 1.04, 1.24, 6), (24, 306, 1.10, 1.26, 4.5), (248, 318, 1.06, .96, 5)):
        tree(*one)
    ellipse(c, mx, my, rx - 6, ry - 5, 'K'), ellipse(c, mx, my + 1, rx - 7.5, ry - 6.5, 'b')
    ellipse(c, mx, my + 4, rx - 12, ry - 10, 'e')
    for k in range(120):                                                # straw and thin twigs, laid round
        a, q = k * 2.4, .40 + (k * 37 % 41) / 41 * .40
        x, y = mx + math.cos(a) * rx * q, my + 2 + math.sin(a) * ry * q
        tx, ty = -math.sin(a) * rx, math.cos(a) * ry
        m = math.hypot(tx, ty)
        for t in range(6):
            c.dot(round(x + tx / m * t), round(y + ty / m * t), 'obobK'[k % 5])
    for x in range(-44, 45):                                            # moss, its edge worn
        for y in range(-30, 31):
            d = math.hypot(x / (rx * .44), y / (ry * .43)) + ((x * 5 + y * 3) % 7 - 3) * .035 + math.sin(math.atan2(y, x) * 5) * .07
            if d < 1.04:
                c.dot(w * 8 + x, round(my + 5) + y, 'D' if d > .96 else 'd' if d > .78 else 'L')
    for y in range(round(my + ry * .5), c.h - 3):                       # the way in: straw trodden out over the edge
        for x in range(-10, 11):
            if abs(x) < 9 + (y * 5 % 3) - max(0, y - c.h + 8):
                c.dot(w * 8 + x, y, 'K' if abs(x) > 8 else 'e')
    for k in range(26):
        x, y = (k * 7) % 15 - 8, round(my + ry * .5) + 1 + k
        c.h_line(w * 8 + x, w * 8 + min(8, x + 3 + k % 3), min(y, c.h - 5), 'obK'[k % 3] if k % 5 else 'o')
    for k in range(26):
        a, q = k * 2.4, (k % 7) / 7 * .34
        c.art(round(mx + math.cos(a) * rx * q), round(my + 5 + math.sin(a) * ry * q), ['dd', ' d'] if k % 2 else ['d'])
    for x, y in ((-17, 3), (12, -4), (2, 9), (19, 7), (-6, -5)):         # down
        c.art(round(mx + x), round(my + 5 + y), [(' ll', 'llG', 'G  '), ('ll ', 'Gll')][x % 2])
    for one in ((206, 134, 1.14, 1.26, 4.5), (350, 62, 1.22, 1.14, 6), (163, 112, 1.24, 1.10, 6), (66, 10, 1.14, 1.28, 4.5)):
        tree(*one)
    for x, y in ((-50, 6), (46, 9), (-30, -27), (34, -25)):             # long feathers on the rim
        c.art(round(mx + x), round(my + y), ['    ll', '  lllG', ' llGl ', 'lGll  ', 'GG    '])
    return c


FAR = '3c4460 90a8d0 b4cce8 d4e4f4 ffffff e4ecf8 b4c4e0 8c9cc4 6478a4 4c5c88 f8fafe d8e4f4 fff8c8 f8d070 6050a0'.split()       # hisui_sky.VIEW in the light of snow
EVEN = ((0,) * 16,) * 2
STEPS = (1, 1, 1, 4, 4, 5, 5, 5, 2, 2, 0, 0, 0, 3, 3, 1), (0, 0, 3, 3, 3, 1, 1, 5, 5, 5, 5, 2, 2, 2, 0, 0)      # it broke along the joints of its blocks
PARAPET = {'n': 'KbMmmmKcddK', 's': 'KcMmmmK'}
BROKEN = {'n': 'KabcccdKccddeKfK', 'nw': 'KabcK', 'in': 'KabcdK', 'w': 'KacK', 's': 'KacK', 'sw': 'KacK', 'is': 'KacK'}


def parapet(x, y, near):
    """the low wall round the roof, snow on it, as the rim of the open air"""
    d, at = rim(x, y, near, 1, EVEN, .6)
    ink = PARAPET.get(at, 'KbMmmmK')
    return ink[d] if at and 0 <= d < len(ink) else None


def torn(x, y, near):
    """no wall any more: the slabs broken off along their joints, the blocks under them showing"""
    d, at = rim(x, y, near, 8, STEPS)
    if not at:
        return None
    ink = BROKEN.get(at, 'tK')
    if at == 'n' and (0 < d < 7 and x == 6 or 7 < d < 13 and x == 13):     # the joints between the blocks one sees from the side
        return 'K'
    return ('t' if (x + 1) % 16 == 0 or (y + 1) % 16 == 0 else 's') if d < 0 else ink[d] if d < len(ink) else None


def open_air(s):
    """`O` the air round the roof with the low wall, `o` where the wall and the floor broke away; both one sky"""
    flat = Canvas(16, 16, VIEW).rect(0, 0, 15, 15, '2')
    sky = s.cell([Layer(flat, 'view')], 0, 0, None, False, 0)
    s.grounds['sky'] = s.meta[sky - 512][:4]
    s.table['border'] = [[sky, sky], [sky, sky]]                          # the map's own surroundings
    for c, look, name, other in (('O', parapet, 'the open air, a low wall with snow round it', 'oW'), ('o', torn, 'the open air where a corner broke away', 'O')):
        s.letters[c] = {'name': name, 'solid': True, 'joins': other,
                        **around(lambda near: s.cell([Layer(tile(near, look, ROCK), 'rock')], 0, 0, s.grounds['sky'], False, 0) or sky)}


def under_the_roof(s, c='W'):
    """`W` the temple's own wall going down from the roof's near edge: snow on its ledge, blocks, as many rows as one likes"""
    def one(x, y, near):
        if not near & N and y < 9:
            return 'KmmmmMbdK'[y] if y != 5 or SNOW[x] % 2 else 'm'
        if not near & N and y < 9 + ICICLE.get(x, 0):
            return 'm' if y < 11 else 'M'
        if not near & W and x < 3:
            return 'Kab'[x]
        if not near & E and x > 12:
            return 'deK'[x - 13]
        return 'f' if not near & N and y == 9 else BLOCKS[y // 8][y % 8][x]
    s.letters[c] = {'name': "the temple's wall under the roof", 'solid': True, **around(lambda near: s.cell([Layer(tile(near, one, ROCK), 'rock')], 0, 0, None, False, 0))}


def post():
    """a corner post of the low wall, 1 x 2, a cap of snow on it"""
    c = Canvas(16, 32, ROCK)
    c.rect(2, 8, 13, 30, 'K').rect(3, 9, 12, 29, 'c').v_line(3, 9, 29, 'a').v_line(4, 9, 29, 'b').rect(10, 9, 12, 29, 'd').h_line(3, 12, 18, 'e').h_line(3, 12, 19, 'b')
    c.rect(0, 4, 15, 11, 'K').rect(1, 5, 14, 10, 'b').h_line(1, 14, 10, 'd').rect(1, 3, 14, 6, 'm').h_line(3, 12, 2, 'm').h_line(2, 13, 7, 'm').dot(1, 7, 'M').dot(14, 7, 'M').h_line(5, 9, 8, 'M')
    c.h_line(3, 12, 1, 'K').dot(2, 2, 'K').dot(13, 2, 'K').v_line(0, 3, 4, 'K').v_line(15, 3, 4, 'K')
    for x in range(1, 15):
        c.v_line(x, 30 - x % 3 % 2, 31, 'm' if x % 4 else 'M')
    return c


def fallen(kind=0):
    """blocks out of the broken wall, snow on them: 0 three of them, 3 x 2; 1 one alone, 2 x 1"""
    c = Canvas(*((48, 32) if not kind else (32, 16)), ROCK)

    def block(x, y, w, d, h):                                           # its top, w x d, its face h deep
        c.rect(x, y, x + w, y + d + h, 'K').rect(x + 1, y + 1, x + w - 1, y + d, 'b').h_line(x + 1, x + w - 1, y + d, 'a').rect(x + 1, y + d + 1, x + w - 1, y + d + h - 1, 'd')
        c.v_line(x + 1, y + d + 1, y + d + h - 1, 'c').h_line(x + 1, x + w - 1, y + d + h - 1, 'e')
        for q in range(x + 2, x + w - 2):
            n = d - 2 - (q * 5 % 3) % 2
            c.v_line(q, y + 1, y + n, 'm').dot(q, y + n, 'M')
        for q in range(x - 1, x + w + 2):
            c.dot(q, y + d + h, 'M' if q % 3 else 'K')
    if kind:
        block(5, 2, 19, 6, 6)
        return c
    block(20, 2, 19, 7, 7), block(3, 9, 18, 7, 9), block(25, 14, 17, 7, 8)
    return c


def feathers():
    """two long feathers on the floor"""
    return Canvas(16, 16, LEAF).art(2, 3, ['     ll', '   lllG', '  llGl ', ' lGll  ', 'GGG    ']).art(8, 10, ['ll    ', 'lGll  ', ' llGGG'])
