"""HISUI's cliff, piece by piece, in letters of hisui.ROCK: the face one looks at, the broad broken sides, the far rim, every corner of them, and the
face worn smooth by hands. hisui.cliff() puts the tiles together.

One sees the land from above and from the south: the side of a cliff is a band of rock a dozen pixels broad that falls away outward, the western one in
the light, the eastern one in shade; the far rim is a low lip; the face is as high as its rows.
"""
import math

from canvas import Canvas

A = 'abcdef'
# the pillars of a face 16 wide and 16 high that goes on in every direction: middle, half width, half height, how light. Tall split stone, no two of a width,
# broken through at different heights
STONES = ((4.0, 3.4, 4.7, 8.6, 0), (10.2, 9.8, 2.5, 9.4, 0), (14.0, 2.0, 2.5, 6.0, 1), (14.2, 10.6, 2.6, 4.4, 0), (4.6, 12.6, 3.6, 3.2, 1))


def stones(cells, w=16, h=16):
    """rows of letters: big split stones, each lit at its left, dark at its right and in the cracks between them"""
    def at(x, y):
        out = []
        for n, (cx, cy, rx, ry, k) in enumerate(cells):
            dx, dy = (x - cx + w / 2) % w - w / 2, (y - cy + h / 2) % h - h / 2
            dx += (0, 0, .5, .5, .5, 0, -.5, -.5, 0, .5, 1, 1, .5, 0, -.5, 0)[y % 16]              # no crack runs straight down
            out.append(((abs(dx / rx) ** 4 + abs(dy / ry) ** 4) ** .25, n, dx / rx, dy / ry, k))
        return sorted(out)[:2]
    rows = []
    for y in range(h):
        row = ''
        for x in range(w):
            (d, n, a, b, k), (d2, *_) = at(x, y)
            if d2 - d < .24 or d > 1.04:
                row += 'f' if d2 - d < .12 and d > .96 else 'e' if a > 0 or b > .7 else 'd'
                continue
            f = a * .8 + b * .28 - (.35 if b < -.72 else 0)
            row += 'abcd'[max(0, min(3, (f > -.5) + (f > .08) + (f > .5) + k * (f < -.1)))]
        rows.append(row)
    return rows


FACE = stones(STONES)
WALL_A, WALL_B = FACE[:8], FACE[8:]
DIM = {'a': 'b', 'b': 'c', 'c': 'd', 'd': 'e', 'e': 'f'}
FOOT = [*WALL_B[:3], *(''.join(DIM.get(c, c) if n or (x + 1) % 5 else c for x, c in enumerate(r)) for n, r in enumerate(WALL_B[3:5])),
        'eddcfeeddcdefdde', 'fKeefKffeefKKffe', 'KKKKKKKKKKKKKKKK']
TURF = 3, 3, 4, 5, 4, 3, 3, 4, 4, 5, 5, 4, 3, 4, 4, 3                  # how far the turf hangs over the wall's head
EDGE = 3, 3, 3, 4, 4, 3, 3, 3, 3, 4, 4, 4, 3, 3, 3, 3                  # and how far a bare top does

# the band at a side, sixteen rows that go on: stones of all sizes, two and three abreast; and the lip of the far rim. Middle, half width and height
SIDE = ((7.2, 2.6, 6.6, 4.0), (3.0, 9.4, 4.0, 3.6), (9.6, 9.8, 3.9, 4.4), (4.6, 14.2, 3.4, 2.2))
RIM = ((2.6, 2.8, 3.6, 4.4), (8.0, 2.4, 2.6, 3.6), (13.0, 2.8, 3.2, 4.7))


def side(right=False):
    """16 x 16, drawn for the west: 0 is outside, the ground on top begins where the stones end. The east lies in shade"""
    c = Canvas(16, 16, HERE)
    for y in range(16):
        for x in range(16):
            near = []
            for n, (cx, cy, rx, ry) in enumerate(SIDE):
                dx, dy = x - cx, (y - cy + 8) % 16 - 8
                near.append((((abs(dx / rx)) ** 2.6 + abs(dy / ry) ** 2.6) ** (1 / 2.6), dx / rx, dy / ry))
            near.sort()
            (d, a, b), (d2, *_) = near[:2]
            if d > 1.12 and x > 5 or x < (1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0, 0)[y]:
                continue
            if d2 - d < .2 or d > 1:
                k = 'f' if d2 - d < .09 and d > .8 or right and x < 7 else 'e'
            else:                                                       # in the shade a stone is lit from above only, and dark outward
                f = (b * .7 - a * .5 + .75) if right else (a * .55 + b * .6)
                k = 'abcde'[max(0, min(4, (f > -.5) + (f > .1) + (f > .6) + (right and f > 1.0)))]
            c.dot(x, y, k)
        c.dot(next(x for x in range(16) if c.get(x, y)), y, 'K')
    return c


def back():
    """16 x 8, the far rim: a low broken lip whose dark side is away from us"""
    c = Canvas(16, 8, HERE)
    for x in range(16):
        for y in range(8):
            near = sorted((((abs(((x - cx + 8) % 16 - 8) / rx)) ** 3 + abs((y - cy) / ry) ** 3) ** (1 / 3), ((x - cx + 8) % 16 - 8) / rx, (y - cy) / ry) for cx, cy, rx, ry in RIM)
            (d, a, b), (d2, *_) = near[:2]
            if y == 0:
                k = 'K'
            elif d > 1.06:
                continue
            elif y == 1 or d2 - d < .2 or d > .97:
                k = 'e'
            else:
                f = a * .5 + b * .45
                k = 'abc'[(f > -.42) + (f > .3)]
            c.dot(x, y, k)
    return c


def hang(c, turf, below='e'):
    """the upper end of a face: the ground on top hangs over it"""
    for x in range(c.w):
        n = (TURF if turf else EDGE)[x % 16]
        c.rect(x, 0, x, n - 1, 0)
        if turf:
            c.dot(x, n, 'f').dot(x, n + 1, below)
        else:
            c.dot(x, n - 1, 'a').dot(x, n, 'a' if x % 7 else 'c').dot(x, n + 1, 'f').dot(x, n + 2, below)
    return c


def half(rows, over=False, turf=True):
    c = Canvas(16, 8, HERE).art(0, 0, rows)
    return hang(c, turf) if over else c


def corner(kind, right, turf, rows):
    """16 x 16 at a cliff's corner, drawn for the west and turned for the east. n: the side and the far rim meet; s: the side runs down into the face, whose own
    end one sees; t: the inner corner of a far rim; j: that of a face"""
    c, band = Canvas(16, 16, HERE), side(right)
    lip, foot = half(rows[0], True, turf), half(rows[2])
    turned = lambda q: q.px[:, ::-1] if right else q.px
    if kind == 'n':
        rim = back()
        for y in range(16):
            for x in range(16):
                d = 7.4 - math.hypot(7 - x, 7 - y) if x < 8 and y < 8 else 9
                v = band.get(x, y) if x < y + 1 or y > 7 else 0
                v = v or (int(turned(rim)[y, x]) if y < 8 and x >= y else 0) or (band.get(x, y) if x < 13 else 0)
                if d >= 0 and v:
                    c.dot(x, y, 'K' if d < 1 else ('e' if right else 'c') if d < 2 and v == HERE['K'] else v)
    elif kind == 's':
        c.px[:8], c.px[8:] = turned(lip), turned(foot)
        for y in range(16):
            edge = 0 if y < 12 else (1, 1, 2, 3)[y - 12]
            for x in range(edge):
                c.dot(x, y, 0)
            c.dot(edge, y, 'K').dot(edge + 1, y, 'f' if right else 'b')
            if right:
                c.dot(edge + 2, y, 'e')
            if y == 15:
                c.rect(edge, y, 15, y, 'K')
        for y in range(9):                                              # the band comes down and ends in a slant
            for x in range(14):
                if y <= 8.4 - x * .42:
                    v = band.get(x, y)
                    c.dot(x, y, v if v else c.get(x, y))
                    if y + 1 > 8.4 - x * .42 and v:
                        c.dot(x, y, 'f' if x else 'K')
    elif kind == 'j':
        for y in range(2, 16):
            for x in range(14):
                v, top = band.get(x, y), 2 + (x < 2) + (x > 8) + (x > 10) * 2 + (x > 11) * 2
                if v and y >= top:
                    c.dot(x, y, 'f' if y == top else v)
    else:
        for y in range(8):
            for x in range(14):
                v = band.get(x, y)
                if v and y < 8 - max(0, x - 7) * .6:
                    c.dot(x, y, 'e' if y + 1 >= 8 - max(0, x - 7) * .6 else v)
    return c


def end(rows, right, last=False):
    """8 x 8 of a face whose end one sees: a dark line, lit beside it in the west, shaded in the east; `last`: the foot of it, turned the way it lies"""
    k = Canvas(8, 8, HERE)
    k.px[:] = half(rows).px[:, 8:][:, ::-1] if right else half(rows).px[:, :8]
    for y in range(8):
        n = (0, 0, 0, 0, 1, 1, 2, 3)[y] if last else 0
        for x in range(n):
            k.dot(x, y, 0)
        k.dot(n, y, 'K').dot(n + 1, y, 'K' if last and y == 7 else 'f' if right else 'b')
        if right and y < 7:
            k.dot(n + 2, y, 'e')
    if right:
        k.px[:] = k.px[:, ::-1].copy()
    return k


NOTCH = [' **aab ', '*aabbbc', 'KxxxxxK', 'fxxxxxf', ' effffe']


def worn(kind, over=False, turf=True, snow=False):
    """16 x 8 of the face one climbs: the rock rubbed smooth, one tone where the wall is all cracks, with jutting steps, each lit on top and black beneath.
    kind 0, 1: a step at the left or the right; 2: the foot; 3: two steps, for a face of one row. `snow`: the smooth rock is darker than the pale wall"""
    c, (lit, plain, dull) = Canvas(16, 8, HERE), 'cde' if snow else 'abc'
    for y in range(8):
        for x in range(16):
            v = (x + (y + 8 * (kind == 1)) // 3) % 16
            c.dot(x, y, 'e' if x in (0, 15) and not over else dull if v in (5, 13) and y % 4 else lit if v in (2, 3, 10) else plain)
    if not over:
        for x in {0: (1,), 1: (8,), 2: (2,), 3: (0, 8)}[kind]:
            c.art(x, 0 if kind == 2 or kind == 3 and x else 1, NOTCH, {'a': '*', 'b': 's', 'c': 't'} if snow else None)
    if kind in (2, 3):
        c.art(0, 6, ['dccccddcccccddcc' if not snow else 'feeeeffeeeeeffee', 'KKKKKKKKKKKKKKKK'])
    return hang(c, turf, 'd') if over else c


HERE = {' ': 0, '*': 1, 's': 2, 't': 3, 'u': 4, 'v': 5, 'm': 6, 'M': 7, 'K': 8, 'a': 9, 'b': 10, 'c': 11, 'd': 12, 'e': 13, 'f': 14, 'x': 15}
