"""What people of long ago drew on cut stone: great POKéMON in ochre, all looking up; slabs that carry them, and a wall of cut blocks"""
import math

from build import Layer
from canvas import Canvas
from gymkit import ellipse, line, polygon
from hisui import LETTERS

# 1 outline; 2-7 the slab, light to deep; 8-10 ochre, light to deep; 11-12 pale paint; 13 soot
DRAWN = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'e': 6, 'f': 7, 'r': 8, 'R': 9, 'q': 10, 'w': 11, 'W': 12, 'x': 13}
LETTERS['drawn'] = DRAWN

# the wall of cut blocks, in the letters of the bank `rock`: rows of 16 x 8 for walls(faces=..)
CUT = (['bbbbbbbbbbbbbbbf', 'bcccccccccccccdf', 'bcccccccccccccdf', 'bccccccccdcccccf', 'bcccccccccccccdf', 'bcccccccccccccdf', 'cdddddddddddddef', 'ffffffffffffffff'],
       ['bbbbbbbfbbbbbbbb', 'cccccddfbccccccc', 'cccccddfbccccccc', 'cccccddfbcccdccc', 'cccccddfbccccccc', 'cccccddfbccccccc', 'dddddeefcddddddd', 'ffffffffffffffff'],
       ['ccccccccccccccdf', 'cdddddddddddddef', 'cdddddddddddddef', 'cdddddddddddddef', 'deeeeeeeeeeeeeef', 'eeeeeeeeeeeeeeef', 'fffffffffffffffK', 'KKKKKKKKKKKKKKKK'])


def limb(c, pts, r0, r1, ink='R'):
    """a line that grows thinner along its points"""
    n = sum(max(abs(b[0] - a[0]), abs(b[1] - a[1])) for a, b in zip(pts, pts[1:]))
    done = 0
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        k = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(k + 1):
            r = r0 + (r1 - r0) * (done + i) / max(n, 1)
            ellipse(c, x0 + (x1 - x0) * i / k, y0 + (y1 - y0) * i / k, r, r, ink)
        done += k
    return c


def beast(c, dx, dy):
    """four legs like pillars, a plate over the back, the head thrown up"""
    p = lambda *q: [(x + dx, y + dy) for x, y in q]
    ellipse(c, 17 + dx, 27 + dy, 11, 7.4, 'R')
    for x in (9, 15, 21, 26):
        limb(c, p((x, 30), (x, 42)), 1.9, 2.2)
    limb(c, p((25, 24), (29, 15), (29, 9)), 4.4, 2.6)
    polygon(c, p((26, 11), (28, 1), (31, 0), (33, 6), (32, 11)), 'R')
    limb(c, p((7, 26), (2, 21), (2, 15)), 2, .7)
    polygon(c, p((10, 21), (13, 11), (17, 20)), 'R'), polygon(c, p((16, 20), (20, 10), (23, 20)), 'R')
    for x in (12, 18, 24):
        c.dot(x + dx, 28 + dy, 'w').dot(x + dx + 1, 28 + dy, 'w').dot(x + dx, 27 + dy, 'w')
    return c.dot(29 + dx, 6 + dy, 'w').dot(29 + dx, 7 + dy, 'x')


def bird(c, dx, dy):
    """a bird with spread wings, the beak to the sky"""
    p = lambda *q: [(x + dx, y + dy) for x, y in q]
    for s in (-1, 1):
        q = lambda x: 17 + s * x
        polygon(c, p((q(2), 19), (q(9), 9), (q(17), 7), (q(16), 24), (q(13), 19), (q(12), 28), (q(9), 22), (q(7), 31), (q(3), 27)), 'R')
        limb(c, p((q(2), 34), (q(3), 41)), 1, .8)
        line(c, *p((q(6), 17))[0], *p((q(13), 12))[0], 1, 'w')
    limb(c, p((17, 20), (17, 32)), 4.4, 3.2)
    limb(c, p((17, 20), (16, 11), (17, 7)), 2.6, 2.4)
    polygon(c, p((15, 6), (18, -1), (20, 6)), 'R')
    polygon(c, p((13, 34), (17, 43), (21, 34)), 'R')
    return c.dot(17 + dx, 7 + dy, 'w').dot(17 + dx, 8 + dy, 'x')


def serpent(c, dx, dy):
    """a long body in three bends, fins at its neck, the mouth open to the sky"""
    p = lambda *q: [(x + dx, y + dy) for x, y in q]
    limb(c, p((4, 41), (14, 43), (26, 41), (30, 35), (24, 30), (12, 29), (7, 23), (11, 17), (20, 15), (23, 9)), 1.2, 3.6)
    polygon(c, p((19, 9), (19, -1), (23, 5), (28, 0), (27, 10)), 'R')
    polygon(c, p((17, 14), (9, 8), (10, 14)), 'R'), polygon(c, p((25, 13), (33, 11), (29, 17)), 'R')
    for x, y in ((14, 43), (21, 42), (28, 38), (18, 30), (9, 26), (12, 17)):
        c.dot(x + dx, y + dy, 'w').dot(x + dx + 1, y + dy, 'w')
    return c.dot(22 + dx, 7 + dy, 'w').dot(22 + dx, 8 + dy, 'x')


def tall(c, dx, dy):
    """one that stands on two legs, round shoulders, arms raised to a ring of light"""
    p = lambda *q: [(x + dx, y + dy) for x, y in q]
    ellipse(c, 17 + dx, 26 + dy, 7, 9, 'R')
    for s in (-1, 1):
        q = lambda x: 17 + s * x
        limb(c, p((q(4), 32), (q(6), 42)), 3.2, 2)
        limb(c, p((q(6), 21), (q(13), 17), (q(12), 7)), 3, 1.2)
        ellipse(c, q(7) + dx, 20 + dy, 3.4, 3.4, 'R')
    limb(c, p((17, 18), (17, 10)), 2.8, 2.8)
    polygon(c, p((13, 11), (13, 4), (17, 7), (21, 4), (21, 11)), 'R')
    limb(c, p((20, 34), (28, 40), (32, 37)), 2.4, .8)
    for a in range(12):
        c.dot(round(17 + 4 * math.cos(a * math.pi / 6)) + dx, round(26 + 5 * math.sin(a * math.pi / 6)) + dy, 'w')
    return c.dot(15 + dx, 9 + dy, 'w').dot(19 + dx, 9 + dy, 'w')


FIGURES = {'great beast': beast, 'great bird': bird, 'great serpent': serpent, 'great one on two legs': tall}


def worn(c, seed=0):
    """paint that has worn away: light on the side of the light, deep on the other, a few flakes gone"""
    p = c.copy()
    for y in range(c.h):
        for x in range(c.w):
            if p.get(x, y) != DRAWN['R']:
                continue
            red = lambda a, b: 0 <= a < c.w and 0 <= b < c.h and p.get(a, b) in (DRAWN['R'], DRAWN['w'], DRAWN['x'])
            c.dot(x, y, 'r' if not red(x - 1, y) or not red(x, y - 1) else 'q' if not red(x + 1, y) or not red(x, y + 1) else 'R')
            if (x * 5 + y * 3 + seed * 7) % 41 == 0 and red(x + 1, y) and red(x - 1, y):
                c.dot(x, y, 'c')
    return c


def slab(figure, seed=0, w=48, h=64):
    """a thick slab that stands before the wall, 3 x 4, with one figure on it: cut top in the light, its right side in shade, a foot of two stones"""
    c = Canvas(w, h, DRAWN)
    lean = lambda x: (0, 0, 1, 1, 2, 2, 1, 0, 0, 1, 0, 0)[x // 4 % 12]                                            # its top was never cut straight
    for x in range(3, 44):
        side = x - 38
        for y in range(1 + lean(x) + max(0, 2 - (x - 3)) + max(0, side) // 2, 56):
            top = 1 + lean(x) + max(0, 2 - (x - 3)) + max(0, side) // 2
            if y == top or x in (3, 43):
                k = 'K'
            elif side >= 0:
                k = 'e' if side == 0 else 'b' if y < top + 4 and side < 4 else 'f' if side > 3 or y % 19 in (7, 8) else 'e'
            else:
                k = 'a' if y < top + 4 else 'd' if y == top + 4 else 'b' if x < 6 else 'd' if x > 35 else 'c'
            c.dot(x, y, k)
    c.rect(0, 53, 47, 63, 'K').rect(1, 54, 41, 56, 'b').h_line(1, 41, 54, 'a').rect(1, 57, 41, 62, 'd').h_line(1, 41, 62, 'f').rect(42, 54, 46, 62, 'e').rect(42, 58, 46, 62, 'f')
    for x in (15, 30):
        c.v_line(x, 57, 62, 'f').v_line(x + 1, 57, 61, 'c')
    for x, y in ((0, 53), (47, 53), (0, 63), (47, 63)):
        c.dot(x, y, 0)
    art = Canvas(w, h, DRAWN)
    figure(art, 3, 9)
    worn(art, seed)
    c.px[art.px > 0] = art.px[art.px > 0]
    for x, y in ((6, 14), (33, 49), (7, 41)):                                                                    # chips, and a crack from the rim
        c.dot(x, y, 'e').dot(x + 1, y, 'd').dot(x, y + 1, 'b')
    for x, y in ((35, 6), (34, 8), (35, 10), (33, 12), (34, 14)):
        c.dot(x, y, 'e').dot(x, y + 1, 'e').dot(x + 1, y, 'b')
    return c


def slabs(s, names=tuple(FIGURES)):
    for n, k in enumerate(names):
        s.thing('slab with the ' + k, [Layer(slab(FIGURES[k], n), 'drawn')], 1, on=True)


def frieze():
    """for the two rows of the wall, 6 x 2: small figures in a row, all looking up to a sun"""
    c = Canvas(96, 32, DRAWN)
    for n, x in enumerate((8, 26, 58, 76)):
        s = 1 if n < 2 else -1
        q = lambda v: x + 6 + s * v
        ellipse(c, q(0), 21, 5, 2.6, 'R')
        for v in (-4, -1, 2, 4):
            c.rect(q(v), 22, q(v), 26, 'R')
        limb(c, [(q(4), 20), (q(6), 14)], 1.4, 1.2)
        c.dot(q(7), 12, 'R').dot(q(6), 11, 'R').dot(q(6), 12, 'R')
        if n % 2:
            polygon(c, [(q(-3), 19), (q(-1), 13), (q(2), 19)], 'R')
        limb(c, [(q(-5), 20), (q(-7), 15)], .8, .5)
    ellipse(c, 48, 17, 4.6, 4.6, 'w'), ellipse(c, 48, 17, 2.4, 2.4, 'r')
    for a in range(8):
        c.dot(round(48 + 7 * math.cos(a * math.pi / 4)), round(17 + 7 * math.sin(a * math.pi / 4)), 'w')
    return worn(c, 3)
