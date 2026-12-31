"""What lies about on GALAR's farms: hay, a cart, a trough, churns, a scarecrow, a battle court on the lawn; and the bridge of worn slabs."""
import math

from build import Layer
from canvas import Canvas
from galar import lane, WAY

# 1 outline, 2-6 straw from light to deep, 7-9 wood, 10 white, 11-12 water or cloth, 13-14 tin, 15 red
HAY_COLOURS = '4c3a30 fbecb0 f0d27c d8ae56 b4843c 8a6030 b88c5c 8c6440 624430 ffffff 8cc4e0 5488b4 c4ccd4 8c96a4 cc5448'.split()
HAY = {' ': 0, 'K': 1, 's': 2, 'S': 3, 'h': 4, 'H': 5, 'd': 6, 't': 7, 'T': 8, 'u': 9, '*': 10, 'b': 11, 'B': 12, 'i': 13, 'I': 14, 'r': 15}


def straw(x, y):
    k = (x * 5 + y * 3 + (x // 4) * (y // 3)) % 11
    return 's' if k < 3 else 'h' if k in (6, 9) else 'S'


def round_bale():
    """a rolled bale seen from its end, two by two"""
    c = Canvas(32, 32, HAY)
    for y in range(4, 31):
        for x in range(1, 31):
            a, b = (x - 13.5) / 12.6, (y - 17.5) / 12.8
            d = math.hypot(a, b)
            side = math.hypot((x - 18) / 12.6, b)
            if d <= 1:
                ring = (d * 5.2 + math.atan2(b, a) / math.tau) % 1
                k = 'H' if ring < .26 else 's' if a + b < -.45 else 'S' if a + b < .55 else 'h'
                c.dot(x, y, 'd' if d > .93 else k)
            elif side <= 1:
                c.dot(x, y, 's' if y < 9 else 'S' if y < 15 else 'h' if y < 24 else 'H')
    return c.outline('K')


def bales():
    """square bales, two side by side and one across them; two by two"""
    c = Canvas(32, 32, HAY)

    def one(x, y, w):
        c.box(x, y, x + w, y + 12, 'K')
        c.fill(lambda a, b: True, lambda a, b: 's' if b < y + 3 else 'd' if b > y + 10 else 'h' if (a * 3 + b * 7) % 9 < 2 else 'H' if (a * 7 + b * 3) % 13 == 0 else 'S', (x + 1, y + 1, x + w - 1, y + 11))
        for a in (x + 4, x + w - 4):
            c.v_line(a, y + 1, y + 11, 'r')
    one(0, 18, 15), one(16, 18, 15), one(7, 6, 17)
    return c


def haystack():
    """a haystack under a thatched cap, three wide and three high, a ladder at its side"""
    c = Canvas(48, 48, HAY)
    for y in range(3, 47):
        r = 21.5 * math.sin(min(1, (y - 1) / 24) * math.pi / 2) if y < 25 else 21.5 - max(0, 28 - y) * .3 if y < 28 else 19.5 + (y - 28) * .08
        for x in range(48):
            d = x - 23.5
            if abs(d) <= r:
                f = d / max(r, 1)
                if y < 27:                                  # the cap: straw combed down and outward
                    lay = int(x + f * y * .8 + 40) % 4
                    k = 'sSSh'[lay] if f < -.2 else 'SShS'[lay] if f < .4 else 'hSHh'[lay]
                    c.dot(x, y, 'H' if y > 24 and lay % 2 else 'd' if y == 26 else k)
                else:
                    k = (x * 3 + y * 5 + x // 5 * 2) % 9
                    c.dot(x, y, 'd' if y < 29 else 'S' if k < 3 and f < .3 else 'h' if k < 6 else 'H' if f < .6 else 'd')
    c.outline('K')
    c.rect(22, 0, 25, 4, 'S').h_line(22, 25, 4, 'r').v_line(21, 0, 4, 'K').v_line(26, 0, 4, 'K').h_line(22, 25, 0, 'K')
    for y in (12, 20):                                      # ropes that hold the cap
        for x in range(48):
            if c.get(x, y + abs(x - 24) // 9) > 1:
                c.dot(x, y + abs(x - 24) // 9, 'd')
    return c


def cart():
    """a hay cart, three wide and two high"""
    c = Canvas(48, 32, HAY)
    for x in range(5, 43):
        top = 9 - round(6 * math.sin((x - 5) / 37 * math.pi)) + (x * 5 % 3 == 0)
        for y in range(max(1, top), 17):
            c.dot(x, y, 's' if y < top + 2 else straw(x, y))
    c.outline('K')
    c.box(3, 15, 44, 22, 'K', 't').h_line(4, 43, 18, 'K').h_line(4, 43, 21, 'T').h_line(4, 43, 16, 't')
    for x in (12, 23, 34):
        c.v_line(x, 13, 22, 'u')
    for cx in (12, 35):
        for y in range(16, 32):
            for x in range(cx - 8, cx + 9):
                d = math.hypot(x - cx, y - 23.5)
                if d <= 7.8:
                    spoke = abs(x - cx) < 1 or abs(y - 23.5) < 1
                    c.dot(x, y, 'K' if d > 6.8 or 4.4 < d < 5.4 else 't' if d > 5 else 'u' if d < 2.2 or spoke else 'K')
    return c.h_line(44, 47, 20, 'K').h_line(44, 47, 19, 't')


def trough():
    """a trough of water, two wide, one high"""
    c = Canvas(32, 16, HAY)
    c.box(1, 3, 30, 14, 'K', 'T').box(3, 5, 28, 8, 'K', 'b').h_line(4, 27, 8, 'B').h_line(6, 11, 6, '*').h_line(18, 21, 7, '*').h_line(2, 29, 4, 't').h_line(2, 29, 11, 'u').h_line(2, 29, 9, 't')
    for x in (4, 26):
        c.v_line(x, 9, 13, 'u').v_line(x + 1, 9, 13, 't')
    return c


CHURN = ['   KKKK  ', '  KiiiIK ', '  KKKKKK ', '   KiIK  ', '  KiiiIK ', ' Ki*iiIIK', ' Ki*iiIIK', ' KKKKKKKK', ' Ki*iiIIK', ' Ki*iiIIK', ' KiiiiIIK', '  KKKKKK ']


def churns():
    """two milk churns"""
    return Canvas(16, 16, HAY).art(-1, 0, CHURN).art(7, 3, CHURN)


SCARECROW = ['      KKKK      ', '     KuuuuK     ', '   KKKKKKKKKK   ', '   KuuuuuuuuK   ', '    KKKKKKKK    ', '    KsSSSShK    ', '    KsKSSKhK    ', '    KsSSSShK    ', '     KSrrhK     ', '  KKKKrrrrKKKK  ',
             'sSKrrrrKKrrrrKSs', 'SsKrrrrrrrrrrKsS', 's KKKKrrrrKKKK s', '     KrrrrK     ', '     KrbbrK     ', '     KrbbrK     ', '     KrrrrK     ', '     KKKKKK     ', '    sSsSsSSs    ', '     s KTK s    ', '       KTK      ',
             '       KTK      ', '       KTK      ', '       KTK      ', '      KKKKK     ']


def scarecrow():
    return Canvas(16, 32, HAY).art(0, 6, SCARECROW)


# ---- grounds --------------------------------------------------------------------------------------------------------------------------------

def battle_court(wide=9, high=6):
    """a court for battles trodden into the lawn: a chalk frame, a halfway line, a ball in the middle; walked on"""
    c, m, n = Canvas(wide * 16, high * 16, WAY), wide * 16 - 1, high * 16 - 1
    for y in range(n + 1):
        for x in range(m + 1):
            near = 0xF0 | (0 if y < 16 else 1) | (0 if x > m - 16 else 2) | (0 if y > n - 16 else 4) | (0 if x < 16 else 8)
            k = lane(x % 16, y % 16, near)
            if k:
                c.dot(x, y, 'b' if 6 <= x <= m - 6 and 6 <= y <= n - 6 else k)
    line = lambda x, y: c.dot(x, y, 's') if c.get(x, y) not in (0, 4) else None
    cx, cy = (m + 1) / 2 - .5, (n + 1) / 2 - .5
    for y in range(n + 1):
        for x in range(m + 1):
            a, b = min(x, m - x), min(y, n - y)
            d = math.hypot(x - cx, y - cy)
            frame = 8 <= a <= 9 and b >= 8 or 8 <= b <= 9 and a >= 8
            half = abs(x - cx) < 1.1 and d > 8 and b > 8
            if frame or half or 19 <= d <= 21 or 6 <= d <= 8 or abs(x - cx) < 1.1 and 8 < d < 19:
                line(x, y)
    return c


def slab_bridge(high=3, wide=5):
    """A bridge of worn slabs over a stream that runs east to west: a parapet at both sides, three tiles to walk between them, so five
    wide. Its first and last row lie on the banks."""
    from galar import SLABS
    c, m, n = Canvas(wide * 16, high * 16, WAY), wide * 16 - 1, high * 16 - 1
    for y in range(n + 1):
        for x in range(16, m - 15):
            c.dot(x, y, SLABS[y % 16][x % 16])
    for x in (4, m - 15):
        c.box(x + 1, 0, x + 10, n, 'T', 'S').v_line(x + 2, 0, n, 's').v_line(x + 3, 0, n, 's').v_line(x + 9, 0, n, 't')
        for y in range(7, n, 16):
            c.h_line(x + 2, x + 9, y, 'T')
        for y in (0, n - 13):                      # a pillar at each end
            c.box(x, y, x + 11, y + 13, 'H', 'S').rect(x + 1, y + 1, x + 10, y + 3, 's').h_line(x + 1, x + 10, y + 6, 'H').rect(x + 1, y + 7, x + 10, y + 12, 't').h_line(x + 1, x + 10, y + 9, 'S')
    return c


def side_bridge(wide=4):
    """the same over a stream that runs north to south: two tiles to walk between its parapets, so four high; an arch below the near one"""
    from galar import SLABS
    c, m = Canvas(wide * 16, 64, WAY), wide * 16 - 1
    for y in range(12, 46):
        for x in range(m + 1):
            c.dot(x, y, SLABS[y % 16][x % 16])
    for y0 in (2, 40):
        c.box(-1, y0, m + 1, y0 + 9, 'T', 's').h_line(0, m, y0 + 3, 't').rect(0, y0 + 4, m, y0 + 8, 'S')
        for x in range(9, m, 12):
            c.v_line(x, y0 + 1, y0 + 8, 'T')
    for y in range(50, 63):
        for x in range(m + 1):
            d = math.hypot((x - m / 2) / (m / 2 - 5), (y - 64) / 12)
            if d >= 1:
                row, ry = divmod(y - 50, 4)
                c.dot(x, y, 'H' if d < 1.12 else 'T' if ry == 3 or (x + row * 5) % 10 == 9 else 't')
    for x in (0, m - 9):
        for y0 in (0, 38):
            c.box(x, y0, x + 9, y0 + 13, 'H', 's').h_line(x + 1, x + 8, y0 + 4, 'H').rect(x + 1, y0 + 5, x + 8, y0 + 12, 'S').rect(x + 7, y0 + 5, x + 8, y0 + 12, 't')
    return c


def cross(s, name, canvas, walk, bank='way'):
    """A bridge stamp. `walk`: its open cells; the others are solid. It lies on the stream's own letters: its middle on water, its ends
    on the lawn."""
    w, h = canvas.w // 16, canvas.h // 16
    ids = [[s.cell([Layer(canvas, bank)], x, y, s.grounds['water']) for x in range(w)] for y in range(h)]
    s.things[name] = {'ids': ids, 'solid': [[0 if (x, y) in walk else 1 for x in range(w)] for y in range(h)],
                      'elevation': [[3 if (x, y) in walk else None for x in range(w)] for y in range(h)], 'on': 'p'}


FARM = {'round bale': (round_bale, 1), 'bales': (bales, 1), 'haystack': (haystack, 1), 'hay cart': (cart, 1), 'trough': (trough, 0), 'churns': (churns, 0), 'scarecrow': (scarecrow, 1)}


def farm(s, names=FARM, grounds=('lawn',)):
    """wants the bank 'hay': HAY_COLOURS"""
    for n in names:
        draw, over = FARM[n]
        on = grounds + tuple(g for g in ('field',) if n == 'scarecrow' and g in s.grounds)
        s.thing(n, [Layer(draw(), 'hay')], over, grounds=on, on=True)


def court(s, wide=9, high=6):
    c = battle_court(wide, high)
    s.thing('battle court', [Layer(c, 'way')], 0, open_=[(x, y) for x in range(wide) for y in range(high)], on=True, note='walked on')
