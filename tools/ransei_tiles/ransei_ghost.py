"""SPECTRA's own things: graves, statues with beads, flames that float, a great tree full of lights, a bell tower in the sea, a sealed shrine gate, a slab that slides, a bead that comes down, a low purple wall,
the crystal with faces. One bank, `ghost`"""
import math

from build import Layer
from canvas import Canvas
from hisui_inside import ellipse, polygon
from hisui_inside import line as through

# K outline, * white, l L v V D violet light to deep, p P q pink, y Y gold, f F ghost fire, s S grey stone
GHOST = {k: i for i, k in enumerate(' K*lLvVpPqyYfFsS')}
GHOST_COLOURS = '1c1230 fcf4fc d8c0e8 a888c8 7858a4 4c3474 fcb8dc ec70b0 a83c80 fce898 d89c48 a8f4fc 5c9ce8 b0a4bc 706484'.split()


def sheet(w, h):
    return Canvas(w * 16, h * 16, GHOST)


def line(c, x0, y0, x1, y1, ink, r=.8):
    return through(c, x0, y0, x1, y1, r, ink)


def bead(c, x, y, r):
    ellipse(c, x, y, r + 1, r + 1, 'K'), ellipse(c, x, y, r, r, 'q'), ellipse(c, x - .5, y - .6, r - .7, r - .7, 'P')
    return ellipse(c, x - r * .3, y - r * .4, max(.6, r * .4), max(.6, r * .4), 'p')


def flame(c, x, y, r, a='f', b='F'):
    """a tongue of cold fire whose foot is at y"""
    for j in range(round(r * 3.2)):
        t = j / (r * 3.2)
        half = r * math.sin(math.pi * min(1, .25 + (1 - t) * .75)) * (1 if t > .1 else .7) * (1 - t * .55)
        mid = x + math.sin(t * 5) * r * .3
        for i in range(round(mid - half), round(mid + half) + 1):
            c.dot(i, round(y - j), b)
        for i in range(round(mid - half * .5), round(mid + half * .5) + 1):
            if t < .62:
                c.dot(i, round(y - j), a if t > .2 or abs(i - mid) > half * .25 else '*')
    return c


def mirror(c):
    w = c.px.shape[1]
    c.px[:, w - w // 2:] = c.px[:, :w // 2][:, ::-1]
    return c


def grave(kind=0):
    """a grave, 1 x 2: a pillar, a round stone, a leaning board"""
    c = sheet(1, 2)
    if kind == 0:
        c.rect(3, 6, 12, 27, 'K').rect(4, 7, 11, 26, 's').rect(9, 7, 11, 26, 'S').v_line(4, 7, 26, 'l').rect(2, 3, 13, 7, 'K').rect(3, 4, 12, 6, 'l')
        for y in (11, 15, 19):
            c.h_line(6, 8, y, 'K')
    elif kind == 1:
        ellipse(c, 7.5, 13, 6.6, 8, 'K'), c.rect(1, 13, 14, 27, 'K'), ellipse(c, 7.5, 13, 5.4, 6.8, 's'), c.rect(3, 13, 12, 26, 's').rect(10, 12, 12, 26, 'S').v_line(3, 12, 25, 'l')
        c.h_line(6, 9, 13, 'K').v_line(7, 11, 18, 'K')
    else:
        polygon(c, [(5, 2), (11, 4), (10, 27), (3, 27)], 'K'), polygon(c, [(6, 4), (9, 5), (9, 26), (4, 26)], 'L')
        for y in (9, 13, 17, 21):
            c.h_line(6, 8, y, 'V')
    return c.rect(1, 26, 14, 31, 'K').rect(2, 27, 13, 30, 'S').h_line(2, 13, 27, 's')


def statue():
    """a statue of a spirit with a string of beads, 2 x 3"""
    c = sheet(2, 3)
    c.rect(4, 37, 27, 47, 'K').rect(5, 38, 26, 46, 's').h_line(5, 26, 38, 'l').rect(5, 44, 26, 46, 'S')
    polygon(c, [(8, 12), (23, 12), (26, 30), (22, 38), (18, 34), (15, 38), (11, 34), (6, 37), (7, 28)], 'K')
    polygon(c, [(9, 13), (22, 13), (24, 30), (21, 35), (18, 31), (15, 35), (11, 31), (8, 34), (8, 28)], 'V')
    ellipse(c, 15.5, 11, 9, 9, 'K'), ellipse(c, 15.5, 11, 7.8, 7.8, 'v'), ellipse(c, 13, 8, 3.6, 3, 'L')
    for x, y in ((8, 5), (23, 4), (4, 10)):
        line(c, 12, 5, x, y, 'K', 1.6)
    c.rect(11, 11, 13, 13, 'y').rect(18, 11, 20, 13, 'y').dot(12, 12, 'K').dot(19, 12, 'K').h_line(13, 18, 16, 'K')
    for k, x in enumerate(range(8, 25, 4)):
        bead(c, x, 21 + (2 - abs(k - 2)) * 1.4, 1.5)
    return c


def fire(a='f', b='F'):
    """a flame that floats, 1 x 2"""
    c = sheet(1, 2)
    flame(c, 7.5, 21, 6, a, b)
    return c.h_line(5, 10, 29, 'V').h_line(4, 11, 30, 'V')


def great_tree():
    """the great tree, full of lights, 8 x 8"""
    c = sheet(8, 8)
    for ink, k in (('K', 0), ('V', 2)):
        polygon(c, [(50 + k, 54), (78 - k, 54), (77 - k, 94), (86 - k, 114), (102 - k * 2, 126 - k), (64, 121 - k), (26 + k * 2, 126 - k), (42 + k, 114), (51 + k, 94)], ink)
    for x, y0, y1, k in ((56, 60, 116, 'v'), (60, 60, 118, 'L')):
        c.rect(x, y0, x, y1, k)
    ellipse(c, 63.5, 93, 6, 9, 'K'), ellipse(c, 63.5, 94, 4, 6, 'y')
    blobs = [(33, 46, 31, 20), (63.5, 30, 40, 28), (46, 64, 24, 14), (63.5, 54, 30, 18)]
    for x, y, a, b in blobs:
        ellipse(c, x, y, a, b, 'K')
    for x, y, a, b in blobs:
        ellipse(c, x, y, a - 1.6, b - 1.6, 'V')
    for x, y, a, b in blobs:
        ellipse(c, x, y - 3, a - 5, b - 6, 'v')
    for x, y, a, b in blobs:
        ellipse(c, x, y - 7, a * .5, b * .36, 'L')
    for y in range(2, 78):                                                   # leaves, the same every 8 pixels
        for x in range(2, 64):
            i = c.px[y, x]
            k = ((x + y // 4 * 4) % 8, y % 4)
            if i == GHOST['V'] and k in ((1, 1), (2, 1)):
                c.dot(x, y, 'v')
            elif i == GHOST['v'] and k in ((1, 1), (2, 1), (3, 2)):
                c.dot(x, y, 'V')
            elif i == GHOST['L'] and k in ((1, 1), (5, 3)):
                c.dot(x, y, 'l')
    mirror(c)
    for x, y, k in [(a, y, k) for x, y, k in ((12, 44, 'p'), (28, 60, 'y'), (36, 36, 'y'), (52, 14, 'p'), (52, 44, 'f'), (44, 68, 'p'), (24, 36, 'f')) for a in (x, 127 - x)]:
        ellipse(c, x, y, 3.6, 3.6, {'p': 'P', 'y': 'Y', 'f': 'F'}[k]), ellipse(c, x, y, 2.2, 2.2, k), c.dot(x - 1, y - 1, '*')
    return c


def sea_tower():
    """a bell tower the sea stands in, 4 x 7, a hole in its roof below the bell"""
    c = sheet(4, 7)
    polygon(c, [(31.5, 0), (62, 24), (1, 24)], 'K'), polygon(c, [(31.5, 3), (57, 22), (6, 22)], 'v'), c.rect(0, 20, 63, 24, 'K').rect(3, 21, 60, 22, 'V')
    for x in (8, 50):
        c.rect(x, 24, x + 5, 56, 'K').rect(x + 1, 25, x + 4, 55, 'L')
    polygon(c, [(24, 46), (26, 32), (37, 32), (39, 46)], 'K'), polygon(c, [(26, 45), (28, 33), (35, 33), (37, 45)], 'Y'), c.v_line(28, 34, 44, 'y').rect(22, 45, 41, 49, 'K').rect(23, 46, 40, 48, 'y').rect(30, 24, 33, 33, 'K').rect(30, 49, 33, 52, 'K')
    c.rect(4, 54, 59, 104, 'K').rect(5, 55, 58, 103, 'L')
    for y in range(58, 103, 8):
        for x in range(-2 + (y // 8 % 2) * 8, 57, 16):
            c.h_line(max(5, x), min(58, x + 11), y, 'v')
    c.rect(20, 76, 43, 104, 'K').rect(22, 78, 41, 104, 'V').rect(25, 83, 38, 104, 'K')
    for x in range(0, 64, 8):
        c.h_line(x, x + 5, 104 + x % 3, '*').h_line(x + 2, x + 7, 107 + x % 2, 'f')
    return mirror(c)


def torii():
    """a shrine gate hung with seals, 5 x 5; one walks through its middle three"""
    c = sheet(5, 5)
    for x in (10, 62):
        c.rect(x, 14, x + 7, 79, 'K').rect(x + 1, 15, x + 6, 78, 'P').rect(x + 5, 15, x + 6, 78, 'q').v_line(x + 1, 15, 78, 'p').rect(x - 2, 72, x + 9, 79, 'K').rect(x - 1, 73, x + 8, 78, 'V')
    c.rect(4, 24, 75, 32, 'K').rect(5, 25, 74, 31, 'P').rect(5, 29, 74, 31, 'q')
    polygon(c, [(0, 2), (20, 7), (59, 7), (79, 2), (77, 17), (2, 17)], 'K'), polygon(c, [(2, 5), (20, 9), (59, 9), (77, 5), (75, 15), (4, 15)], 'V'), c.h_line(8, 70, 12, 'v')
    c.h_line(16, 64, 38, 'K').h_line(16, 64, 39, 'y').h_line(16, 64, 40, 'K')
    for x in range(20, 62, 8):
        c.rect(x, 40, x + 4, 52, 'K').rect(x + 1, 41, x + 3, 51, '*').v_line(x + 2, 43, 48, 'P')
    return mirror(c)


def slab():
    """a tomb whose slab has slid aside, 3 x 3, the way down in its middle"""
    c = sheet(3, 3)
    c.rect(1, 12, 46, 47, 'K').rect(2, 13, 45, 46, 's').rect(2, 40, 45, 46, 'S').h_line(2, 45, 13, 'l')
    c.rect(15, 20, 32, 47, 'K').rect(17, 22, 30, 47, 'D' if 'D' in GHOST else 'V')
    for k, y in enumerate((24, 30, 36, 42)):
        c.rect(17, y, 30, y + 2, 's' if k > 1 else 'S')
    c.rect(28, 2, 47, 22, 'K').rect(29, 3, 46, 21, 'l').rect(29, 18, 46, 21, 's').v_line(37, 6, 15, 'L').h_line(33, 41, 9, 'L')
    return c


def hanging_bead():
    """a bead as tall as a man on its string, come down to the ground, 2 x 5, a door in it"""
    c = sheet(2, 5)
    c.v_line(15, 0, 44, 'K').v_line(16, 0, 44, 'Y')
    for y in (8, 24, 40):
        bead(c, 15.5, y, 3)
    ellipse(c, 15.5, 63, 15.4, 15.6, 'K'), ellipse(c, 15.5, 63, 14, 14.2, 'q'), ellipse(c, 14.6, 61, 12, 12, 'P'), ellipse(c, 10, 55, 4, 3.4, 'p'), ellipse(c, 9, 54, 1.6, 1.4, '*')
    return ellipse(c, 15.5, 70, 6.4, 9, 'K') and c.rect(9, 70, 22, 79, 'K') and ellipse(c, 15.5, 71, 4.6, 6.6, 'y') and c.rect(11, 71, 20, 79, 'y').rect(11, 76, 20, 79, 'Y') or c


def seer():
    """a crystal with faces in it, 4 x 5"""
    c = sheet(4, 5)
    for x, w, t, k in ((31, 15, 2, 0), (12, 9, 30, 1), (51, 9, 24, 1)):
        polygon(c, [(x - w, 72), (x - w, t + 16), (x, t), (x + w, t + 16), (x + w, 72), (x, 78)], 'K')
        polygon(c, [(x - w + 1.5, 71), (x - w + 1.5, t + 17), (x, t + 2), (x + w - 1.5, t + 17), (x + w - 1.5, 71), (x, 76)], 'L')
        polygon(c, [(x + 1, 75), (x + 1, t + 3), (x + w - 1.5, t + 17), (x + w - 1.5, 71)], 'v')
        polygon(c, [(x - w + 1.5, t + 17), (x, t + 2), (x - 3, t + 24), (x - w + 1.5, t + 30)], 'l')
    for x, y in ((28, 34), (33, 52)):
        ellipse(c, x, y, 6, 7, 'l'), c.rect(x - 3, y - 2, x - 2, y, 'K').rect(x + 2, y - 2, x + 3, y, 'K').h_line(x - 1, x + 1, y + 4, 'K')
    return c


def tomb(open_=False):
    """a lord's tomb, 3 x 3"""
    c = sheet(3, 3)
    c.rect(1, 24, 46, 47, 'K').rect(2, 25, 45, 46, 's').rect(2, 38, 45, 46, 'S').h_line(2, 45, 25, 'l')
    c.rect(8, 6, 39, 26, 'K').rect(9, 7, 38, 25, 's').rect(30, 7, 38, 25, 'S').h_line(9, 38, 7, 'l')
    polygon(c, [(3, 8), (23.5, 0), (44, 8)], 'K'), c.rect(3, 7, 44, 10, 'K').rect(5, 8, 42, 9, 'l')
    for y in (13, 17, 21):
        for x in range(13, 29, 4):
            c.h_line(x, x + 1, y, 'S')
    for x in (6, 38):
        c.rect(x, 30, x + 4, 37, 'K').rect(x + 1, 31, x + 3, 36, '*'), flame(c, x + 2, 29, 2.2, 'y', 'Y')
    return c


def canopy():
    """a canopy of pink lamps over a seat, 5 x 4"""
    c = sheet(5, 4)
    polygon(c, [(10, 0), (69, 0), (79, 16), (0, 16)], 'K'), polygon(c, [(12, 2), (67, 2), (76, 14), (3, 14)], 'P')
    for x in range(10, 74, 12):
        polygon(c, [(x, 2), (x + 5, 2), (x + 6, 14), (x - 2, 14)], 'q')
    for x in (3, 73):
        c.rect(x, 16, x + 3, 63, 'K').rect(x + 1, 16, x + 2, 62, 'Y')
    for x in range(8, 76, 9):
        bead(c, x, 19 + x % 2 * 2, 2.6)
    c.rect(20, 32, 59, 63, 'K').rect(21, 33, 58, 50, 'v').rect(23, 35, 56, 48, 'V').rect(21, 51, 58, 62, 'P').h_line(21, 58, 51, 'p').rect(18, 46, 22, 63, 'K').rect(57, 46, 61, 63, 'K').rect(19, 47, 21, 62, 'Y').rect(58, 47, 60, 62, 'Y')
    return c


def low_wall(near):
    """a tile of a low purple wall with a tiled cap"""
    c = Canvas(16, 16, GHOST)
    n, e, s, w = (near & b for b in (1, 2, 4, 8))
    x0, x1 = 0 if w else 1, 15 if e else 14
    y0 = 0 if n else 2
    c.rect(x0, y0, x1, 15, 'V' if not s else 'v')
    for y in range(y0, 9 if not s else 16):
        for x in range(x0, x1 + 1):
            c.dot(x, y, 'K' if y == y0 and not n else 'L' if (x % 4 == 0) else 'v')
    if not s:
        c.h_line(x0, x1, 8, 'K').rect(x0, 9, x1, 14, 'l').rect(x0, 13, x1, 14, 's').h_line(x0, x1, 15, 'K')
    if not w:
        c.v_line(x0, y0, 15, 'K')
    if not e:
        c.v_line(x1, y0, 15, 'K')
    return c


def put_wall(s, c='h'):
    from hisui_plants import fence
    fence(s, c, 'ghost', low_wall, 'low purple wall')


THINGS = {'grave': (grave, 1, {}), 'round grave': (lambda: grave(1), 1, {}), 'grave board': (lambda: grave(2), 1, {}), 'statue with beads': (statue, 1, {}), 'floating flame': (fire, 1, {}), 'pink floating flame': (lambda: fire('p', 'P'), 1, {}), 'great tree of lights': (great_tree, 5, {}),
          'shrine gate with seals': (torii, 4, {'open_': ((1, 4), (2, 4), (3, 4))}), 'tomb with a slab that slid': (slab, 0, {'door': (1, 2)}), 'bead that came down': (hanging_bead, 3, {'door': (0, 4), 'open_': ()}), 'crystal with faces': (seer, 3, {}), 'tomb of a lord': (tomb, 1, {})}


def put(s, *names):
    for n in names:
        if n == 'bell tower in the sea':
            s.fitted(n, [Layer(sea_tower(), 'ghost')], lambda x, y: 'water', walk={(1, 6): 1, (2, 6): 1}, high={(1, 6): 1, (2, 6): 1}, door=(1, 6), on=0)
            continue
        draw, over, more = THINGS[n]
        s.thing(n, [Layer(draw(), 'ghost')], over, on=True, **more)
