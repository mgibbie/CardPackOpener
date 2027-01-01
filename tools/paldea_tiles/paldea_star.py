"""The camps of TEAM STAR: one drawing of everything, a palette for each crew. put(s, crew) needs the bank `star` (bank(crew))."""
import math

from build import Layer
from canvas import Canvas
from hisui_plants import fence

# K outline, a-d the cloth light to deep, x-z the trim, 1-3 steel, g G what glows, * white, k soot
STAR = {' ': 0, 'K': 1, 'a': 2, 'b': 3, 'c': 4, 'd': 5, 'x': 6, 'y': 7, 'z': 8, '1': 9, '2': 10, '3': 11, 'g': 12, 'G': 13, '*': 14, 'k': 15}
CREWS = {
    'segin': '241c2c 8c789c 645478 443858 2c2440 e878e8 b048c0 74308c c8ccd8 8c90a4 585c74 f8c8fc d878f4 fcfcfc 383040',
    'schedar': '301c1c f48c5c dc5440 a83038 701c30 fcd858 f0a438 b86828 d0c8c4 988c8c 645858 fff4a8 fcb848 fcfcfc 443030',
    'navi': '20202c b090d8 8060b4 584090 38285c a8dc58 6cac44 407438 c8c8d0 8c8c9c 5c5870 e8fc9c b0e858 fcfcfc 343040',
    'ruchbah': '402838 fce0ec f8b0d0 e07cac ac4c84 fcf4b8 f0d070 c09848 f0f0f8 b8b8d0 80809c fffce0 fce888 ffffff 604858',
    'caph': '2c1c20 f0e4d4 d0b8a0 a0806c 6c4c44 f47460 cc3840 8c2438 ccc8c8 949094 605c64 fff0b0 f8c050 fcfcfc 403438',
}


def bank(crew):
    return CREWS[crew].split()


def star(c, cx, cy, r, ink, line=None):
    """a five-pointed star"""
    def inside(x, y, r):
        a = math.atan2(x - cx, cy - y) % (2 * math.pi / 5)
        a = min(a, 2 * math.pi / 5 - a)
        d = math.hypot(x - cx, y - cy)
        return d * (math.cos(a) + math.sin(a) * (1 - .5 * math.cos(math.pi / 5)) / (.5 * math.sin(math.pi / 5))) < r if d else True
    for y in range(int(cy - r - 2), int(cy + r + 3)):
        for x in range(int(cx - r - 2), int(cx + r + 3)):
            if inside(x, y, r):
                c.dot(x, y, ink)
            elif line and inside(x, y, r + 2.2):
                c.dot(x, y, line)
    return c


def tent(w=5, peaks=1):
    """a big tent of striped cloth, its door a dark slit, a star over it; w x 4"""
    W = w * 16
    c = Canvas(W, 64, STAR)
    m = (W - 1) / 2
    for y in range(9, 62):
        if y < 36:
            t = (y - 9) / 27
            half = 3 + (W / 2 - 5) * (t ** 1.35)                         # the roof hangs in a curve
        else:
            half = W / 2 - 4
        for x in range(round(m - half), round(m + half) + 1):
            u = (x - m) / max(half, 1)
            stripe = int((u + 1) * (w + .5)) % 2
            k = ('a' if u < -.3 else 'b') if stripe else ('b' if u < -.1 else 'c')
            if y >= 36:
                k = ('b' if u < .2 else 'c') if stripe else ('c' if u < .3 else 'd')
            if abs(x - m) > half - 1:
                k = 'K'
            c.dot(x, y, k)
    for x in range(3, W - 3):                                            # the hem: teeth of the trim
        d = abs(x % 8 - 3.5)
        for y in range(33, 41 - round(d)):
            c.dot(x, y, 'x' if x % 8 < 4 else 'y')
        c.dot(x, 41 - round(d), 'K').dot(x, 32, 'K')
    c.h_line(4, W - 5, 61, 'K')
    for y in range(40, 62):                                              # the way in
        h = 2 + (y - 40) * .32
        for x in range(round(m - h), round(m + h) + 1):
            c.dot(x, y, 'K' if abs(x - m) > h - 1 else 'k')
    c.v_line(round(m), 0, 9, 'K').v_line(round(m) + 1, 0, 9, '3')
    for x in range(0, 10):
        c.v_line(round(m) + 2 + x, 1 + x // 4, 6 - x // 3, 'x' if x < 6 else 'y')
    return star(c, m, 24, 7, '*', 'K')


def speakers():
    """two loudspeakers on one another, 2 x 3"""
    c = Canvas(32, 48, STAR)
    for y0, y1, r in ((1, 19, 6), (20, 46, 10)):
        c.box(2, y0, 29, y1, 'K', 'k').h_line(3, 28, y0 + 1, '3').v_line(3, y0 + 1, y1 - 1, '2')
        cy = (y0 + y1) / 2
        for y in range(y0 + 1, y1):
            for x in range(3, 29):
                d = math.hypot(x - 15.5, y - cy)
                if d < r:
                    c.dot(x, y, 'x' if r - 1.4 < d else 'K' if d > r - 2.6 else '3' if d > r * .45 else 'G' if d > r * .2 else 'g')
    return c


def flood():
    """a mast with two lights, 1 x 4"""
    c = Canvas(16, 64, STAR)
    c.rect(7, 12, 8, 60, '2').v_line(6, 12, 60, 'K').v_line(9, 12, 60, 'K').box(3, 58, 12, 63, 'K', '3').h_line(4, 11, 59, '1')
    for y in range(18, 58, 7):
        c.dot(7, y, '1').dot(8, y + 3, '3')
    c.box(0, 2, 15, 12, 'K', '3')
    for x in (1, 9):
        c.rect(x, 4, x + 5, 10, 'G').rect(x + 1, 5, x + 3, 8, 'g').dot(x + 1, 5, '*')
    return c


def banner():
    """a tall flag with the star, 1 x 3"""
    c = Canvas(16, 48, STAR)
    c.v_line(1, 1, 46, 'K').v_line(2, 1, 46, '1').v_line(3, 1, 46, 'K').h_line(0, 4, 47, 'K')
    for y in range(3, 34):
        e = 14 - (0 if y < 28 else abs(y % 8 - 3)) + round(math.sin(y * .35))
        for x in range(4, min(16, e + 1)):
            c.dot(x, y, 'K' if x >= e or y in (3, 33) else 'x' if y in (5, 31) else 'b' if x < 9 else 'c')
    return star(c, 8.5, 17, 4, '*')


def gate():
    """the way into a camp: two towers of crates and steel, a board with the star between them; 7 x 5, the three middle tiles are open"""
    c = Canvas(112, 80, STAR)
    for x in (0, 80):
        c.box(x + 2, 14, x + 29, 78, 'K', 'c').rect(x + 3, 15, x + 7, 77, 'b')
        for y in range(15, 78, 16):
            c.h_line(x + 3, x + 28, y + 15, 'K').h_line(x + 3, x + 28, y, 'a')
            for k in range(14):
                c.dot(x + 6 + round(k * 1.4), y + 1 + k, 'd').dot(x + 25 - round(k * 1.4), y + 1 + k, 'd')
        c.box(x, 8, x + 31, 15, 'K', '2').h_line(x + 1, x + 30, 9, '1').h_line(x + 1, x + 30, 14, '3')
        for k in range(x + 2, x + 30, 7):                                # spikes
            for h in range(7):
                c.h_line(k + h // 3, k + 4 - h // 3, 7 - h, '1' if h % 2 else '2').dot(k + h // 3, 7 - h, 'K').dot(k + 4 - h // 3, 7 - h, 'K')
    c.box(26, 10, 85, 34, 'K', 'd').box(28, 12, 83, 32, 'x', 'c')
    for x in range(34, 80, 10):
        if abs(x - 55) > 9:
            c.rect(x, 20, x + 3, 23, 'G').rect(x + 1, 21, x + 2, 22, 'g')
    return star(c, 55.5, 22, 8, '*', 'K')


def spikes(near):
    """the camp's wall: sharpened posts bound with a bar of steel"""
    c = Canvas(16, 16, STAR)
    east, west, north, south = (bool(near & b) for b in (2, 8, 1, 4))
    a, b = 0 if west else 4, 15 if east else 11
    if east or west or not (north or south):
        for x in range(a, b + 1):
            k = x % 4
            c.v_line(x, 2 if k in (1, 2) else 4, 14, 'K' if k == 3 else 'a' if k == 0 else 'b' if k == 1 else 'c')
            c.dot(x, 1 if k in (1, 2) else 3, 'K').dot(x, 15, 'K')
        c.h_line(a, b, 7, '1').h_line(a, b, 8, '2').h_line(a, b, 9, 'K')
    if north or south:
        for y in range(0 if north else 3, 16 if south else 15):
            c.dot(4, y, 'K').dot(11, y, 'K')
            for x in range(5, 11):
                c.dot(x, y, 'K' if y % 5 == 4 else 'a' if x < 7 else 'b' if x < 9 else 'c')
    return c


def stage():
    """the crew's stage: a platform with lights along its edge, a wall of screens behind; 9 x 5, its top is walked"""
    c = Canvas(144, 80, STAR)
    c.box(4, 2, 139, 38, 'K', 'k').box(7, 5, 136, 35, '3', 'd')
    for i, x in enumerate(range(12, 132, 24)):
        c.box(x, 9, x + 20, 31, 'K', 'c')
        for y in range(10, 31):
            for u in range(x + 1, x + 20):
                h = 6 + 5 * math.sin(u * .5 + i * 2) + 3 * math.sin(u * 1.1)
                if 30 - y < h:
                    c.dot(u, y, 'x' if (30 - y) % 3 else 'y')
    c.box(0, 36, 143, 78, 'K', 'b').rect(1, 37, 142, 66, 'b')
    for x in range(0, 144, 16):
        c.v_line(x, 38, 66, 'c')
    for y in (46, 56):
        c.h_line(1, 142, y, 'c')
    c.h_line(1, 142, 37, 'a').rect(1, 67, 142, 77, 'd').h_line(1, 142, 67, 'K').h_line(1, 142, 68, 'x')
    for x in range(6, 140, 12):
        c.rect(x, 71, x + 4, 74, 'G').rect(x + 1, 72, x + 2, 73, 'g')
    return star(c, 71.5, 52, 11, 'y', 'd')


def fire():
    """an iron barrel with a fire in it, 1 x 2"""
    c = Canvas(16, 32, STAR)
    c.box(2, 16, 13, 31, 'K', '3').v_line(3, 17, 30, '2').v_line(4, 17, 30, '1').h_line(3, 12, 21, 'K').h_line(3, 12, 26, 'K').rect(3, 16, 12, 18, 'k').rect(6, 23, 9, 24, 'x')
    for x, top in ((4, 11), (5, 8), (6, 5), (7, 2), (8, 4), (9, 7), (10, 6), (11, 11)):
        c.v_line(x, top, 17, 'b').v_line(x, top + 4, 17, 'x').dot(x, top, 'c')
    for x, top in ((6, 12), (7, 10), (8, 11), (9, 13)):
        c.v_line(x, top, 17, 'g')
    return c


def put(s):
    fence(s, 'Z', 'star', spikes, 'spiked wall of the camp', 'lawn')
    s.thing('camp gate', [Layer(gate(), 'star')], 3, on=True, open_=[(x, y) for x in (2, 3, 4) for y in range(5)])
    s.thing('tent', [Layer(tent(), 'star')], 2, on=True)
    s.thing('speakers', [Layer(speakers(), 'star')], 2, on=True)
    s.thing('floodlight', [Layer(flood(), 'star')], 3, on=True)
    s.thing('crew flag', [Layer(banner(), 'star')], 2, on=True)
    s.fitted('stage', [Layer(stage(), 'star')], walk={(x, y): 0 for x in range(9) for y in (3,)}, on=0)
    return s
