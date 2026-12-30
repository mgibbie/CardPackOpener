"""What stands in the woods and hills of the east: great trees, mushrooms, log houses, standing stones, a windmill, a sundial."""
import math

from canvas import Canvas
from castles import cone
from grounds import cut_corner, depth, STONE
from parts import ashlar, DOOR, eave, hip_roof, ROUND_DORMER, SMALL_WINDOW, WINDOW

# the palette 'bark': leaves, bark, a door's glow
BARK_COLOURS = '31394a bdee83 7bcd62 41a45a 317b52 295241 d5b48b b48b62 8b6241 62414a fff6cd ffd562 e6eef6 de6a62 414a6a'.split()
BARK = {' ': 0, 'K': 1, 'l': 2, 'L': 3, 'g': 4, 'd': 5, 'D': 6, 'b': 7, 'B': 8, 'n': 9, 'N': 10, 'y': 11, 'Y': 12, '*': 13, 'r': 14, 'i': 15}
# the palettes 'cap' and 'violet': a mushroom's cap, its pale stalk
CAP_COLOURS = '414152 ffc5b4 ee7b73 cd4a5a 8b3152 000000 000000 000000 000000 ffffff f6eed5 d5c5ac a48b83 7bbd52 418b41'.split()
VIOLET_COLOURS = CAP_COLOURS[:1] + 'e6c5ff b48bde 7b5ab4 524183'.split() + CAP_COLOURS[5:]
CAP = {' ': 0, 'K': 1, 'r': 2, 'R': 3, 'q': 4, 'Q': 5, '*': 10, 'w': 11, 'W': 12, 'x': 13, 'l': 14, 'g': 15}
# the palette 'dial': pink crystal, gold, dark stone
# standing stones: General's stone letters in a warmer grey
MEGALITH_COLOURS = 'eeeee6 d5d5cd b4b4b4 94949c 737383 5a5a6a 41415a 000000 000000 000000 000000 000000 000000 000000 000000'.split()
DIAL_COLOURS = '414a6a fff6ff ffcdf6 f69cde cd62bd 8b4194 fff6bd f6d562 cd9c41 8b6a41 e6e6ee c5c5d5 9c9cb4 73738b 525a7b'.split()
DIAL = {' ': 0, 'K': 1, '*': 2, 'p': 3, 'P': 4, 'q': 5, 'Q': 6, 'y': 7, 'Y': 8, 'o': 9, 'O': 10, 'a': 11, 'b': 12, 'c': 13, 'd': 14, 'e': 15}


def clump(c, cx, cy, r=11):
    """one round tuft of leaves, lit from the upper left"""
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            d = math.hypot(x, y * 1.1)
            if d <= r + .3:
                f = (x * .55 + y * .95) / r
                k = 'D' if d > r - .8 and f > -.35 else 'd' if d > r - 1.7 or f > .62 else 'l' if f < -.5 else 'L' if f < .05 else 'g'
                if (x * 5 + y * 3) % 11 == 0:
                    k = {'l': 'L', 'L': 'g', 'g': 'd'}.get(k, k)
                c.dot(cx + x, cy + y, k)


def great_tree(sign='r'):
    """a hollow tree with a door between its roots: nine wide, eleven high"""
    c = Canvas(144, 176, BARK)
    mid = 71.5

    def half(y):                                     # half the trunk's width
        return 27 + max(0, 104 - y) * .15 + max(0, y - 130) ** 1.6 * .078
    for y in range(84, 176):
        for x in range(144):
            d = x - mid
            r = half(y)
            if abs(d) <= r and y < 173 + 2.5 * math.sin(x * .3 + 1) + (3 if abs(d) < 20 else 0):
                f = d / r
                groove = math.sin(d * .55 / (1 + max(0, y - 128) * .02) + math.sin(y * .07) * 1.2)
                k = 'b' if f < -.62 else 'B' if f < .3 else 'n'
                if groove > .82:
                    k = {'b': 'B', 'B': 'n', 'n': 'N'}[k]
                elif groove < -.88 and f < .3:
                    k = 'b'
                c.dot(x, y, 'N' if f > .84 else k)
    c.outline('K')
    rows = [(14, 2.2), (26, 3.5), (38, 4.2), (50, 4.2), (62, 4.2), (74, 4.2), (86, 3.6)]
    for j, (y, wide) in enumerate(rows):             # the crown: rows of tufts, the upper ones behind
        for k in range(-5, 6):
            x = k * 16 + (8 if j % 2 else 0)
            if abs(x) <= wide * 16 - 6:
                clump(c, 72 + x, y + (2 if abs(x) > wide * 16 - 20 else 0))
    for x in range(144):                             # and its shade on the trunk
        for y in [y for y in range(84, 112) if c.px[y, x] in (c.n('b'), c.n('B'), c.n('n'))][:7]:
            c.dot(x, y, 'N' if c.px[y, x] == c.n('n') else 'n')
    for y in range(136, 176):
        for x in range(50, 94):
            d = math.hypot(x - mid, y - 156) if y < 156 else abs(x - mid)
            if d <= 18:
                c.dot(x, y, 'K' if d > 16.9 else 'b' if d > 14.5 else 'N' if d > 13.5 else 'Y' if d > 12.5 else 'i')
    c.box(63, 159, 80, 175, 'K', 'B').v_line(71, 160, 174, 'K').v_line(72, 160, 174, 'K')
    for x in (65, 74):
        c.box(x, 162, x + 4, 168, 'N', 'Y').dot(x + 1, 163, 'y')
    c.box(56, 124, 87, 133, 'K', sign).h_line(57, 86, 125, '*')
    for x in (62, 70, 78):
        c.art(x, 127, [' * ', '***', ' * '])
    for x, y in ((46, 112), (90, 116)):              # round windows
        for a in range(-6, 7):
            for b in range(-6, 7):
                d = math.hypot(a, b)
                if d <= 6.2:
                    c.dot(x + 4 + a, y + b, 'K' if d > 5 else 'b' if d > 4 else 'N' if a == 0 or b == 0 else 'y' if a + b < 0 else 'Y')
    return c


def mushroom(size):
    """a toadstool 1, 2 or 3 wide; the two larger ones are one higher than wide"""
    w = size * 16
    h = w if size < 2 else w + 16
    c = Canvas(w, h, CAP)
    r, q, s, t = 'rRqQ'
    mid, cap = w / 2 - .5, h * (.58 if size > 1 else .62)
    foot, sw = h - 1, w * .17 + 1
    for y in range(int(cap * .8), h):                # the stalk
        b = sw + max(0, y - h * .8) * .25 - (1 if y > foot - 1 else 0)
        for x in range(w):
            d = x - mid
            if abs(d) <= b:
                f = d / b
                c.dot(x, y, 'x' if y < cap + 2 + size else '*' if f < -.5 else 'w' if f < .2 else 'W' if f < .7 else 'x')
    for y in range(h):                               # the cap, and the pale gills under it
        for x in range(w):
            d = (x - mid) / (w / 2 - .6)
            if abs(d) > 1:
                continue
            top = cap * (1 - math.sqrt(1 - d * d) ** .8) + 1
            low = cap + size * 1.6 * math.sqrt(1 - d * d)
            if top <= y <= low:
                f = d * .55 + (y - cap * .5) / cap * .9
                c.dot(x, y, 'W' if y > low - size * 1.2 and abs(d) < .84 else r if f < -.48 else q if f < .12 else s if f < .5 else t)
    c.outline('K')
    spots = {1: ((6, 4, 1.6), (11, 6, 1.2), (4, 8, 1)), 2: ((12, 7, 3), (22, 11, 2.6), (7, 16, 2.4), (15, 19, 2.2), (26, 19, 1.8)),
             3: ((18, 9, 4), (33, 13, 3.6), (10, 22, 3.4), (24, 25, 4), (38, 26, 3), (15, 33, 2.2), (31, 34, 2))}[size]
    for a, b, k in spots:
        for y in range(h):
            for x in range(w):
                if math.hypot((x - a) * .9, y - b) <= k and c.px[y, x] in [c.n(z) for z in (r, q, s, t)]:
                    c.dot(x, y, '*' if x + y < a + b + k * .7 else 'w')
    for x in (int(mid - sw - 3), int(mid + sw + 1)):  # a few blades at its foot
        c.dot(x, foot, 'g'); c.dot(x + 1, foot - 1, 'l'); c.dot(x + 2, foot, 'g')
    return c


def logs(x, y):
    """round logs laid on each other"""
    return 'wWWWvV'[y % 6] if (x * 3 + y // 6 * 29) % 61 or y % 6 > 3 else 'v'


def log_house(wide=5, door=32, windows=(8, 56), steep=0, dormer=True):
    """a house of round logs, five high; `steep` makes the roof that much higher"""
    c = Canvas(wide * 16, 80 + steep)
    m, y = c.w - 1, 43 + steep
    hip_roof(c, 0, 5, m, y, 12, 'slates')
    if dormer:
        c.art(m // 2 - 7, 16 + steep // 2, ROUND_DORMER)
    y = eave(c, 0, m, y)
    c.fill(lambda a, b: True, lambda a, b: logs(a, b - y), (3, y, m - 3, c.h - 1))
    for x in (1, m - 6):                             # the logs' ends stand out at the corners
        for k in range(y, c.h, 6):
            c.art(x, k, ['KKKKKK', 'KwWWvK', 'KWvvWK', 'KWvvWK', 'KvWWvK', 'KKKKKK'])
    c.h_line(1, m - 1, c.h - 1, 'K').h_line(7, m - 7, y, 'V')
    for x in windows:
        c.art(x, c.h - 24, WINDOW)
    return c.art(door, c.h - 16, DOOR)


def log_fence(near):
    """a fence of two rails between round posts"""
    c = Canvas(16, 16, BARK)
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    if e or w or not (n or s):
        for y in (4, 9):
            for k, line in enumerate('KbBK'):
                c.h_line(0 if w else 6, 15 if e else 9, y + k, line)
    if n or s:
        a = 0 if n else 4
        c.rect(6, a, 9, 15, 'B').v_line(6, a, 15, 'K').v_line(9, a, 15, 'K').v_line(7, a, 15, 'b')
    return c.box(5, 1, 10, 15, 'K', 'B').v_line(6, 3, 14, 'b').rect(6, 2, 9, 3, 'b').v_line(9, 4, 14, 'n').h_line(6, 9, 4, 'n')


def plank_bridge():
    """a wooden bridge that runs east to west, two deep between its rails: one tile long, four high"""
    c = Canvas(16, 64, BARK)
    c.rect(0, 10, 15, 53, 'B')
    for x in range(0, 16, 4):
        c.v_line(x + 3, 10, 52, 'n').v_line(x, 10, 52, 'b')
    for y in (8, 48):
        c.rect(0, y, 15, y + 5, 'b').h_line(0, 15, y, 'K').h_line(0, 15, y + 4, 'n').h_line(0, 15, y + 5, 'K')
    c.h_line(0, 15, 54, 'n').h_line(0, 15, 55, 'N').h_line(0, 15, 56, 'K')
    for y in (3, 43):
        c.box(5, y, 10, y + 13, 'K', 'B').v_line(6, y + 1, y + 12, 'b').h_line(6, 9, y + 1, 'b').v_line(9, y + 2, y + 12, 'n')
    return c


def stone(w, h, seed=0, lean=0):
    """a standing stone, w x h pixels, on the ground of its picture"""
    c = Canvas((w + 15) // 16 * 16, (h + 15) // 16 * 16, STONE)
    ox, oy = (c.w - w) // 2, c.h - h

    def half(y):
        t = (y - oy) / h
        return w / 2 * (.6 + .4 * min(1, t * 1.7)) * (1 if t > .06 else .72) + .8 * math.sin(y * .45 + seed)
    for y in range(oy, c.h):
        mid = ox + w / 2 - .5 + lean * (c.h - y) / h
        for x in range(c.w):
            d = x - mid
            if abs(d) <= half(y):
                f = d / half(y) + .18 * math.sin(y * .3 + x * .5 + seed)
                k = '*' if f < -.72 or y < oy + 3 and f < .3 else 'a' if f < -.35 else 'b' if f < .15 else 'c' if f < .6 else 'd'
                if (x * 7 + y * 11 + seed * 5) % 37 < 2:
                    k = {'*': 'b', 'a': 'c', 'b': 'c', 'c': 'd'}.get(k, k)
                c.dot(x, y, k)
    c.outline('K')
    skip = (0, c.n('K'))
    for i in range(int(h * .3)):                     # a crack
        x, y = ox + w // 2 + round(1.5 * math.sin(i * .8 + seed)) + i // 4, oy + int(h * .3) + i
        if c.get(x, y) not in skip:
            c.dot(x, y, 'd')
            if c.get(x + 1, y) not in skip:
                c.dot(x + 1, y, 'a')
    return c.h_line(ox + 2, ox + w - 3, c.h - 1, 'K')


def dolmen():
    """two stones that carry a third: five wide, four high, with a way through under it"""
    c = Canvas(80, 64, STONE)
    c.paste(stone(22, 46, 1), -2, 16).paste(stone(22, 46, 4), 50, 16)
    top = Canvas(80, 32, STONE)
    for y in range(3, 25):
        for x in range(1, 79):
            edge = 1.5 * math.sin(y * .6) + 1
            if 1 + edge + max(0, 7 - y) <= x <= 78 - edge - max(0, 6 - y) and 4 + math.sin(x * .2) <= y <= 22 + math.sin(x * .33):
                f = (y - 4) / 19 + .1 * math.sin(x * .35)
                top.dot(x, y, '*' if f < .2 else 'a' if f < .42 else 'b' if f < .66 else 'c' if f < .88 else 'd')
    top.outline('K')
    return c.paste(top, 0, 0)


def windmill():
    """a tall white mill, seven wide and nine high with its four sails; the mill itself stands on the middle five"""
    c = Canvas(112, 144)
    mid = 55.5
    for y in range(44, 144):
        r = 21 + (y - 44) * .13
        for x in range(112):
            d = x - mid
            if abs(d) <= r:
                f = d / r
                k = ashlar(x + 8, y, 8, 16)
                k = ('v' if k != 'v' else 'V') if x > 69 else 'w' if x < 38 and k == 'W' else k
                c.dot(x, y, 'K' if abs(d) > r - 1 else k)
    c.h_line(27, 84, 143, 'K')
    cone(c, 28, 12, 44, 56)
    c.box(28, 43, 83, 48, 'K', 'w').h_line(29, 82, 46, 'v')
    c.art(48, 128, DOOR).art(48, 104, SMALL_WINDOW)
    hx, hy = 56, 52                                  # the sails: a cross, turned a little
    for k in range(4):
        a = .5 + k * math.pi / 2
        dx, dy = math.sin(a), -math.cos(a)
        for u10 in range(0, 96):
            for v10 in range(-2, 24):
                u, v = u10 / 2, v10 / 2
                x, y = round(hx + dx * u - dy * v), round(hy + dy * u + dx * v)
                if u < 10:
                    if 0 <= v <= 1.6:
                        c.dot(x, y, 'T')
                elif 0 <= v <= 11:
                    c.dot(x, y, 'T' if v < 1.6 else 'K' if v > 10 or u < 10.8 or u > 46.8 else 'v' if int(u) % 6 == 4 or 5.4 < v < 6.4 else '*')
    for a in range(-4, 5):
        for b in range(-4, 5):
            d = math.hypot(a, b)
            if d <= 4.3:
                c.dot(hx + a, hy + b, 'K' if d > 3.2 else 't')
    return c


def between(line, y):
    """the x of a line of points at y"""
    for (x0, y0), (x1, y1) in zip(line, line[1:]):
        if y0 <= y <= y1:
            return x0 + (x1 - x0) * (y - y0) / (y1 - y0)
    return line[-1][0]


def sundial():
    """a great pink crystal that leans in a ring of gold, on a round platform: seven wide, eight high"""
    c = Canvas(112, 128, DIAL)
    cx, cy = 55.5, 100

    def disc(rx, ry, y0, colour):
        c.fill(lambda x, y: ((x - cx) / rx) ** 2 + ((y - y0) / ry) ** 2 <= 1, colour)
    disc(55.4, 23, cy + 4, 'K')
    disc(54.4, 22, cy + 4, lambda x, y: 'd' if min(x, 111 - x) % 8 == 7 else 'c')
    disc(55.4, 22, cy - 1, 'K')
    disc(54.4, 21, cy - 1, lambda x, y: 'a' if y > cy + 6 or y < cy - 16 else 'b')
    disc(47, 17.5, cy - 1, 'd')
    disc(46, 16.8, cy - 1, lambda x, y: 'b' if (min(x, 111 - x) + 2 * y) % 16 and (min(x, 111 - x) - 2 * y) % 16 else 'c')
    for k in range(12):                              # the hours
        off = 41 * math.cos(k * math.pi / 6)
        x, y = 55 if abs(off) < 1 else int(cx + off) if off > 0 else 110 - int(cx - off), round(cy - 1 + 14.4 * math.sin(k * math.pi / 6))
        c.box(x - 2, y - 1, x + 3, y + 2, 'O', 'Y').h_line(x - 1, x + 2, y, 'y')

    def ring(front):
        for t in range(900):
            a = t * math.pi * 2 / 900
            if (math.sin(a) > 0) == front:
                x, y = cx + 34 * math.cos(a), 62 + 9 * math.sin(a) - 6 * math.cos(a)
                for j, k in enumerate('KyYoK'):
                    c.dot(round(x), round(y) + j - 2, k)
    ring(False)
    left, ridge, right = [(66, 4), (45, 34), (40, 99)], [(66, 4), (58, 38), (54, 106)], [(66, 4), (76, 32), (70, 100)]
    prism = Canvas(112, 128, DIAL)
    for y in range(4, 107):
        a, b, m = between(left, y) + max(0, y - 99) * 2, between(right, y) - max(0, y - 99) * 2.2, between(ridge, y)
        for x in range(112):
            if a <= x <= b:
                k = 'p' if x < m - 1 else '*' if x < m + 1 else 'P' if x < (m + b) / 2 + 1 else 'q'
                if x < m - 1 and (x * 2 + y) % 40 < 5:
                    k = '*'
                elif x < m - 1 and 34 < y - (x - 45) * .5 < 37:
                    k = 'P'
                elif x > m + 1 and (y - x) % 34 < 2:
                    k = 'Q' if k == 'q' else 'q'
                prism.dot(x, y, k)
    c.paste(prism.outline('K'), 0, 0)
    ring(True)
    for x, y, h in ((30, 96, 14), (80, 98, 11), (38, 104, 9)):   # small ones at its foot
        for k in range(h):
            w = min(3, 1 + k // 2)
            c.h_line(x - w, x + w, y - h + k, 'P')
            c.dot(x - w, y - h + k, 'K'); c.dot(x + w, y - h + k, 'K'); c.dot(x - w + 1, y - h + k, 'p')
        c.h_line(x - 3, x + 3, y, 'K')
    return c


def frost(colours):
    """grass of another colour, with a ragged rim: light, light, middle, dark"""
    light, main, mid, dark = colours
    rim = [0, 1, 2, 1, 0, 0, 1, 1, 2, 1, 0, 1, 0, 1, 1, 0]

    def colour(x, y, near):
        d, side = depth(x, y, near)
        if d < 99:
            k = rim[(x if side in ('n', 's') else y) % 16]
            if cut_corner(x, y, near, 5) or d <= k:
                return None
            if d == k + 1:
                return dark if side in ('s', 'e', 'se', 'sw') else mid
        s = (x + y // 4 * 5) % 8, y % 4
        return light if s in ((1, 1), (3, 1), (2, 2)) else mid if s in ((6, 3), (5, 2), (7, 2)) else main
    return colour


def swing():
    """a frame of two posts and a bar, with a wide seat on two ropes in the middle; 48x32, of four pieces"""
    c = Canvas(48, 32, BARK)
    for x, k in zip(range(12, 16), 'KbBK'):
        c.v_line(x, 0, 31, k)
    for y, k in zip(range(1, 5), 'KNbK'):
        c.h_line(16, 23, y, k)
    c.v_line(20, 3, 26, 'K').v_line(21, 5, 25, 'N')
    for y, k in zip(range(25, 30), 'KNbBK'):
        c.h_line(18, 23, y, k)
    c.v_line(17, 26, 28, 'K')
    return c.mirror()
