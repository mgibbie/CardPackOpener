"""VIOLIGHT, where it is always night: towers of lit paper, globes in brass, iron pylons, the power plant, the glass lift and the cable car. All in one bank, `volt`."""
import math

from build import Layer
from canvas import Canvas
from hisui_inside import ellipse, line, polygon

# K outline, n night, m M l iron deep to light, w white, y Y o O light to brass, c C cyan, p P V pink, purple, violet
VOLT = {k: i for i, k in enumerate(' KnmMlwyYoOcCpPV')}
VOLT_COLOURS = '181428 342c50 5c5880 8c88b0 c4c0dc ffffff fffcc4 f8d450 c08838 704c3c b4f8f8 48bce0 f080c8 7c4cb4 bc98f0'.split()


def sheet(w, h):
    return Canvas(w * 16, h * 16, VOLT)


def ball(c, x, y, r, inks='wyYo'):
    """a globe of lit glass: a spark, light, plain, its rim"""
    ellipse(c, x, y, r + 1, r + 1, 'K'), ellipse(c, x, y, r, r, inks[3]), ellipse(c, x - .4, y - .4, r - 1, r - 1, inks[2]), ellipse(c, x - r * .18, y - r * .18, r * .66, r * .66, inks[1])
    return ellipse(c, x - r * .34, y - r * .36, max(1, r * .28), max(1, r * .28), inks[0])


def lamp(inks='wyYo'):
    """a round lamp on an iron post, 1 x 2"""
    c = sheet(1, 2)
    c.rect(6, 13, 9, 29, 'K').v_line(7, 13, 28, 'l').v_line(8, 13, 28, 'm').rect(3, 28, 12, 30, 'K').h_line(4, 11, 29, 'M')
    return ball(c, 7.5, 7.5, 5.6, inks)


def globe():
    """a globe as big as a house in a cradle of brass, 3 x 4"""
    c = sheet(3, 4)
    for x0, x1 in ((6, 16), (41, 31)):
        line(c, x0, 34, x1, 58, 2.6, 'K'), line(c, x0, 34, x1, 58, 1.2, 'o')
    c.box(10, 52, 37, 62, 'K', 'O').h_line(11, 36, 53, 'Y').h_line(11, 36, 54, 'o').h_line(11, 36, 58, 'K').rect(20, 44, 27, 52, 'K').rect(21, 45, 26, 52, 'o').v_line(22, 45, 52, 'Y')
    ball(c, 23.5, 24, 21)
    for y in (17, 31):                                                             # two hoops of brass round it
        for x in range(4, 44):
            b = y + round(3 * (1 - ((x - 23.5) / 20) ** 2))
            if c.get(x, b) not in (0, 1):
                c.dot(x, b, 'o').dot(x, b + 1, 'O')
    return c


def tower():
    """a lamp tower: five floors of lit paper under brass roofs, each smaller, a globe on its top, 3 x 6"""
    c = sheet(3, 6)
    c.box(6, 84, 41, 94, 'K', 'm').h_line(7, 40, 85, 'l').h_line(7, 40, 89, 'K')
    for k in range(4):
        half, y = 15 - 2 * k, 84 - 17 * k
        c.box(23 - half, y - 13, 24 + half, y, 'K', 'Y')
        c.rect(24 - half, y - 9, 23 + half, y - 4, 'y').h_line(24 - half, 23 + half, y - 1, 'o')
        for x in range(20, 22 - half, -6):
            c.v_line(x, y - 12, y - 1, 'O').v_line(47 - x, y - 12, y - 1, 'O')
        c.h_line(23 - half, 24 + half, y - 6, 'O')
        for i in range(5):                                                         # a roof that turns up at its ends
            e = half + 1 + i
            c.h_line(23 - e, 24 + e, y - 17 + i, 'K').h_line(24 - e, 23 + e, y - 17 + i, 'Yoo' 'Oo'[i - 3] if i > 2 else 'Yoo'[i])
        c.h_line(22 - half - 4, 25 + half + 4, y - 12, 'K').dot(18 - half, y - 13, 'K').dot(29 + half, y - 13, 'K')
    return ball(c, 23.5, 9, 7)


def pylon():
    """an iron pylon, 4 x 7: its four feet are solid, the rest is over the player"""
    c = sheet(4, 7)
    def beam(a, b, d, e, w=2.2, i='M'):
        line(c, a, b, d, e, w + 1.6, 'K')
        bars.append((a, b, d, e, w, i))
    bars = []
    for s in (-1, 1):
        x = lambda u: 31.5 + s * u
        beam(x(26), 108, x(9), 40), beam(x(9), 40, x(5), 6)
        beam(x(26), 108, x(-19), 80, 1, 'm'), beam(x(19), 80, x(-13), 56, 1, 'm'), beam(x(13), 56, x(-8), 36, 1, 'm'), beam(x(8), 36, x(-6), 16, 1, 'm')
        beam(x(0), 14, x(28), 20, 1.6), beam(x(0), 34, x(30), 41, 1.6)
    beam(13, 80, 50, 80, 1.2), beam(19, 56, 44, 56, 1.2)
    for a, b, d, e, w, i in bars:
        line(c, a, b, d, e, w, i)
        if w > 2:
            line(c, a - 1, b, d - 1, e, 0.8, 'l')
    for x, y in ((4, 24), (59, 24), (2, 45), (61, 45)):                            # glass bells the wires hang from
        c.rect(x - 2, y - 3, x + 2, y + 5, 'K').rect(x - 1, y - 2, x + 1, y + 4, 'c').h_line(x - 1, x + 1, y + 1, 'C')
    for x in (5, 58):
        c.box(x - 5, 104, x + 5, 111, 'K', 'm').h_line(x - 4, x + 4, 105, 'l')
    return ball(c, 31.5, 5, 3.2, 'wppP')


def nest():
    """a nest of twigs with two blue eggs, 2 x 2"""
    c = sheet(2, 2)
    ellipse(c, 15.5, 21, 15, 9, 'K'), ellipse(c, 15.5, 21, 14, 8, 'O'), ellipse(c, 15.5, 18, 11, 5, 'K')
    for k in range(13):
        line(c, 2 + k * 2.2, 22 + k % 3 * 2, 8 + k * 1.7, 26 - k % 4, .8, 'o' if k % 3 else 'Y')
    for x in (11, 20):
        ellipse(c, x, 16, 4.4, 5.6, 'K'), ellipse(c, x, 16, 3.4, 4.6, 'C'), ellipse(c, x - 1, 14.6, 1.6, 2, 'c')
    return c


def coil(c, x, y0, y1, r=6):
    """a coil that hums between two plates"""
    for y in range(y0, y1):
        k = (y - y0) % 4
        c.h_line(x - r, x + r, y, 'K' if k == 3 else 'Y' if k == 0 else 'o' if k == 1 else 'O').dot(x - r, y, 'K').dot(x + r, y, 'K')
    return ball(c, x, y0 - 5, 5, 'wcCP')


def plant():
    """the power plant: a dark hall between two coils, a great dial over its door, 7 x 6; the door in its fourth column"""
    c = sheet(7, 6)
    for x in (14, 97):
        c.box(x - 12, 62, x + 12, 94, 'K', 'm').rect(x - 11, 63, x + 11, 64, 'l').h_line(x - 11, x + 11, 78, 'K').rect(x - 7, 82, x + 7, 90, 'n')
        for v in (84, 87):
            c.h_line(x - 6, x + 6, v, 'M')
        coil(c, x, 18, 62)
    c.box(26, 34, 85, 94, 'K', 'M').rect(27, 88, 84, 93, 'm')
    for x in (34, 42):
        c.v_line(x, 50, 87, 'm').v_line(111 - x, 50, 87, 'm')
    for i in range(14):
        e = 24 + round(i * .8)
        c.h_line(55 - e, 56 + e, 24 + i, 'K').h_line(56 - e, 55 + e, 24 + i, 'K' if i in (0, 13) else 'Y' if i < 3 else 'o' if i % 4 else 'O')
    ellipse(c, 55.5, 52, 12, 12, 'K'), ellipse(c, 55.5, 52, 11, 11, 'o'), ellipse(c, 55.5, 52, 9, 9, 'n')
    polygon(c, ((59, 44), (50, 54), (55, 54), (52, 61), (62, 50), (56.5, 50)), 'Y')
    for x in (31, 73):
        c.box(x, 66, x + 7, 80, 'K', 'y').rect(x + 3, 67, x + 4, 79, 'o').h_line(x + 1, x + 6, 73, 'o')
    c.box(45, 68, 66, 94, 'K', 'O').box(48, 71, 63, 94, 'K', 'n').v_line(55, 72, 94, 'K').v_line(56, 72, 94, 'K').rect(50, 73, 53, 84, 'P').rect(58, 73, 61, 84, 'P').h_line(50, 61, 73, 'V')
    return c


def lift():
    """a lift of glass in an iron cage that goes up into the sky, 3 x 5; its door in the middle"""
    c = sheet(3, 5)
    c.box(6, 0, 41, 78, 'K', 'C')
    for y in range(1, 78):
        for x in range(7, 41):
            if (min(x, 47 - x) + y) % 16 < 3:
                c.dot(x, y, 'c')
    for x in (6, 17, 27, 38):
        c.rect(x, 0, x + 3, 78, 'K').v_line(x + 1, 0, 78, 'l').v_line(x + 2, 0, 78, 'm')
    for y in (12, 28):
        c.rect(6, y, 41, y + 3, 'K').h_line(7, 40, y + 1, 'l').h_line(7, 40, y + 2, 'm')
    c.box(13, 48, 34, 78, 'K', 'm').box(16, 53, 31, 78, 'K', 'y').v_line(23, 54, 78, 'K').v_line(24, 54, 78, 'K').rect(18, 55, 20, 74, 'w').rect(27, 55, 29, 74, 'w')
    return c.rect(20, 49, 27, 51, 'K').h_line(21, 26, 50, 'p')


def cable_car():
    """a round cabin that hangs from a cable on its landing, 3 x 4; its door in the middle"""
    c = sheet(3, 4)
    line(c, 0, 9, 47, 3, 1.4, 'K'), line(c, 0, 8, 47, 2, .6, 'M')
    c.rect(21, 4, 26, 18, 'K').v_line(23, 5, 18, 'l').v_line(24, 5, 18, 'm')
    c.box(2, 17, 45, 57, 'K', 'P').rect(3, 18, 44, 20, 'V').rect(3, 52, 44, 56, 'n').h_line(3, 44, 44, 'Y').h_line(3, 44, 45, 'o')
    for x in (6, 34):
        c.box(x, 25, x + 7, 39, 'K', 'c').rect(x + 1, 33, x + 6, 38, 'C').dot(x + 2, 27, 'w')
    for x, y in ((2, 17), (45, 17), (3, 17), (44, 17), (2, 18), (45, 18)):
        c.dot(x, y, ' ')
    return c.box(16, 24, 31, 57, 'K', 'l').v_line(23, 25, 56, 'K').v_line(24, 25, 56, 'K').rect(14, 58, 33, 62, 'K').h_line(15, 32, 59, 'l').h_line(15, 32, 60, 'M').h_line(15, 32, 61, 'm').rect(18, 27, 21, 42, 'c').rect(26, 27, 29, 42, 'c')


def wires(long=3):
    """three wires from W to E, over everything, long x 2"""
    c = sheet(long, 2)
    w = long * 16
    for k, top in enumerate((3, 11, 19)):
        for x in range(w):
            c.dot(x, top + round(7 * math.sin(math.pi * x / (w - 1))), 'K')
    return c


def stud():
    """a yellow light in the road"""
    c = sheet(1, 1)
    ellipse(c, 7.5, 7.5, 3.6, 3.2, 'K')
    return ellipse(c, 7.5, 7.5, 2.4, 2, 'Y') and ellipse(c, 7, 7, 1.2, 1, 'y') or c


def plate(ink='Y', mid='o'):
    """a button in the floor, 1 x 1"""
    c = sheet(1, 1)
    return c.box(1, 2, 14, 14, 'K', 'm').h_line(2, 13, 3, 'l').box(4, 5, 11, 11, 'K', ink).h_line(5, 10, 10, mid)


def pillar():
    """the great pillar that fires where it likes, 3 x 5"""
    c = sheet(3, 5)
    c.box(4, 64, 43, 78, 'K', 'm').rect(5, 65, 42, 66, 'l').h_line(5, 42, 71, 'K')
    for y in range(26, 64):
        k = (y - 26) % 6
        r = 11 if k < 4 else 13
        c.h_line(23 - r, 24 + r, y, 'K').h_line(24 - r, 23 + r, y, 'OoYoOO'[k] if k < 5 else 'K')
    ball(c, 23.5, 15, 13, 'wcCP')
    for a, b, d, e in ((8, 10, 1, 4), (39, 9, 46, 3), (9, 24, 2, 30), (38, 24, 45, 31)):
        line(c, a, b, d, e, .8, 'y')
    return c


WHAT = {        # name: (picture, rows over the player, door, walked on)
    'round lamp': (lamp, 1), 'blue lamp': (lambda: lamp('wcCP'), 1), 'pink lamp': (lambda: lamp('wppP'), 1), 'violet lamp': (lambda: lamp('wVPn'), 1), 'great globe': (globe, 2), 'lamp tower': (tower, 4),
    'nest': (nest, 0), 'power plant': (plant, 3, (3, 5)), 'glass lift': (lift, 3, (1, 4)), 'cable car': (cable_car, 2, (1, 3)), 'pillar of lightning': (pillar, 3),
}


def put(s, *names):
    for n in names:
        if n == 'yellow light in the road':
            s.thing(n, [Layer(stud(), 'volt')], 0, open_=((0, 0),), on=True)
        elif n.startswith('button'):
            s.thing(n, [Layer(plate(*{'button, yellow': 'Yo', 'button, blue': 'cC', 'button, pink': 'pP', 'button, violet': 'VP'}[n]), 'volt')], 0, open_=((0, 0),), on=True)
        elif n == 'pylon':
            feet = {(0, 6), (3, 6)}
            s.fitted(n, [Layer(pylon(), 'volt')], None, over={(x, y) for x in range(4) for y in range(6)}, walk={(1, 6), (2, 6)}, on=1)
        elif n == 'wires':
            s.fitted(n, [Layer(wires(), 'volt')], None, over={(x, y) for x in range(3) for y in range(2)}, on=1)
        else:
            f, over, *door = WHAT[n]
            s.thing(n, [Layer(f(), 'volt')], over, on=True, **({'door': door[0]} if door else {}))
    return s
