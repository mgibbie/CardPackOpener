"""What HISUI builds of logs and planks: the stockade, its towers and gates, bridges, a water wheel, stalls and carts, a farm's things. The big ones are
drawn with the letters of a house (hisui_houses.HOUSE), for its bank; the small ones with hisui.KIT. JUBILIFE VILLAGE has them all."""
import math

from build import Layer
from canvas import Canvas
from grounds import SIDES
from hisui import KIT, LEAF, ROCK, WAY
from hisui_houses import HOUSE, roof
from hisui_kit import beam, pole

LOG = 'uttT', 'uTtT'                                                       # four pixels a log, two logs by turns


# ---- the stockade ------------------------------------------------------------------------------------------------------------------------

def logs(c, x0, x1, y0, y1, tips=False, foot=False):
    """upright logs side by side from column x0 to x1; `tips`: sharpened, no two of a height; `foot`: they end in the ground"""
    for x in range(x0, x1 + 1):
        n, k = x // 4 % 2, x % 4
        top = y0 + (2 + 2 * n + (3, 1, 0, 2)[k] if tips else 0)
        for y in range(top, y1 + 1):
            cut = tips and y < y0 + 8 + n * 2 - (k == 3)
            c.dot(x, y, 'K' if tips and y == top or k == 0 else ('g' if k < 3 else 'G') if cut else 't' if k == 1 else 'T' if k == 2 else 'u')
        if foot:
            c.dot(x, y1, 'K').dot(x, y1 - 1, 'u')
    return c


def rail(c, x0, x1, y):
    """the beam that holds them, a rope round it at every other log"""
    c.h_line(x0, x1, y - 1, 'K').h_line(x0, x1, y, 't').h_line(x0, x1, y + 1, 'T').h_line(x0, x1, y + 2, 'K')
    for x in range(x0, x1 + 1):
        if x % 8 in (5, 6):
            c.rect(x, y - 1, x, y + 2, 'G' if x % 8 == 5 else 'u')
    return c


def rank(c, y0=0, y1=15, foot=False):
    """the stockade seen along its length: one log before the other, 8 wide"""
    for y in range(y0, y1 + 1):
        row = ('..KKKK..', '.KgggGK.', 'KgggGGGK', 'KtgGGTuK', 'KttTTTuK', 'KttTTTuK', 'KttTTTuK', 'KuTTTuuK')[y % 8]
        for k, i in enumerate(row):
            if i != '.':
                c.dot(4 + k, y, i)
            elif y > y0 or y0:
                c.dot(4 + k, y, 'u' if y > y0 else 0)
    if foot:
        c.h_line(4, 11, y1, 'K').h_line(5, 10, y1 - 1, 'u')
    return c


def stockade(near):
    """`H`. A run from W to E is drawn two rows thick in the plan (its points above, its foot below), one from N to S one column"""
    n, e, s, w = (bool(near & b) for b in (1, 2, 4, 8))
    c = Canvas(16, 16, HOUSE)
    if not (e or w):
        return rank(c, 0, 15, not s)
    logs(c, 0, 15, 0, 15, tips=not n, foot=not s)
    if n and not s:
        rail(c, 0, 15, 3)
    return c if e else c.v_line(15, 4 if not n else 0, 15, 'K')


def put_stockade(s, c='H', name='stockade of sharpened logs', ground='lawn', wet='', gate='I'):
    """the letter `H`; with `wet` (the name of a water) also `I`, the same in water, N to S only: the water gate"""
    s.letters[c] = {'name': name, 'solid': True, 'mask': {k: s.ground_tile([Layer(stockade(v), 'house')], 0, ground) for k, v in SIDES.items()}}
    if wet:
        river = next(k for k, r in s.letters.items() if 'blob' in r and s.meta[r['blob'][4] - 512][:4] == s.grounds[wet])
        s.letters[river]['joins'] = s.letters[river].get('joins', '') + gate
        s.grounds['north bank'] = s.meta[s.letters[river]['blob'][1] - 512][:4]
        ends = rank(Canvas(16, 16, HOUSE), 0, 15)                        # the last one S stands behind the coping of a quay
        ends.h_line(0, 15, 11, 'K').rect(0, 12, 15, 14, 'w').h_line(0, 15, 15, 'v').h_line(0, 15, 12, 'v')
        for x in (7, 15):
            ends.v_line(x, 12, 15, 'v')
        s.letters[gate] = {'name': 'water gate of sharpened logs', 'solid': True, 'level': 1, 'mask': {
            k: s.ground_tile([Layer(rank(Canvas(16, 16, HOUSE), 0, 15) if 'S' in k or 'N' not in k else ends, 'house')], 0x10, wet if 'N' in k else 'north bank') for k in SIDES}}


# ---- towers and gates --------------------------------------------------------------------------------------------------------------------

def halves(c, down=False):
    """both sides alike (and top and bottom): it saves half the pieces"""
    c.px[:, c.w // 2:] = c.px[:, :c.w // 2][:, ::-1]
    if down:
        c.px[c.h // 2:] = c.px[:c.h // 2][::-1]
    return c


def tower():
    """a watch tower, 3 x 6: a tiled roof over a lookout, four legs with crossed braces, a ladder"""
    c = Canvas(48, 96, HOUSE)
    c.rect(6, 40, 9, 95, 'T').v_line(6, 40, 95, 'K').v_line(9, 40, 95, 'K').v_line(7, 40, 95, 't')
    for top in (48, 64, 80):
        for k in range(16):
            y = top + 1 + k * 13 // 15
            for x in (9 + k, 9 + 13 - k):
                c.dot(x, y, 'K').dot(x, y + 1, 't').dot(x, y + 2, 'K')
        c.h_line(6, 23, top + 14, 'K').h_line(7, 23, top + 15, 't').h_line(6, 23, top, 'K')
    c.h_line(6, 23, 95, 'K')
    c.rect(18, 48, 23, 95, 'u').v_line(17, 48, 95, 'K').v_line(18, 48, 95, 't').v_line(19, 48, 95, 'K')           # the ladder in front
    for y in range(50, 95, 4):
        c.h_line(20, 23, y, 't').h_line(20, 23, y + 1, 'T')
    c.rect(4, 26, 23, 42, 'K')                                          # the lookout
    c.rect(4, 24, 6, 48, 'T').v_line(4, 24, 48, 'K').v_line(6, 24, 48, 'K')
    c.box(2, 41, 24, 50, 'K', 'T').h_line(3, 23, 42, 't').h_line(3, 23, 45, 'K').h_line(3, 23, 46, 't').h_line(3, 23, 49, 'u')
    c.box(20, 33, 24, 40, 'K', 'g').h_line(21, 23, 39, 'G')                        # a lamp up there
    roof(c, 0, 47, 3, 31, 10, phase=0)
    return halves(c)


def gatepost(c, x, foot, high=48):
    """a post as thick as a man under a small roof of its own, 16 wide"""
    y0, p = foot - high + 1, Canvas(16, high, HOUSE)
    p.rect(3, 8, 12, high - 1, 'T').v_line(3, 8, high - 1, 'K').v_line(4, 8, high - 1, 'u').v_line(5, 8, high - 1, 't').v_line(7, 8, high - 1, 't').h_line(3, 12, high - 1, 'K')
    for y in range(high - 14, 9, -16):
        p.h_line(3, 12, y, 'K').h_line(4, 11, y + 1, 'G').h_line(4, 11, y + 2, 'u').h_line(3, 12, y + 3, 'K')
    for y in range(8):
        a = max(0, 5 - y)
        for k in range(a, 16 - a):
            p.dot(k, 2 + y, 'K' if y == 0 or y == 7 or k in (a, 15 - a) else 'r' if k % 4 == 1 and y < 6 else 'R' if y < 5 else 'q')
    return c.paste(halves(p), x, y0)




def side_gate(open_=False):
    """3 x 7, for a stockade that runs from N to S: the way goes from W to E through rows 3 to 5, under a long tiled roof that lies on the
    posts N and S of it; shut, sharpened logs lie through it"""
    c = Canvas(48, 112, HOUSE)
    if not open_:
        for y in range(48, 96, 16):                                     # sharpened logs laid through it, their points to both sides
            for k, i in enumerate('KtttTTuK'):
                a = abs(2 * k - 7) // 2
                c.h_line(a, 23, y + 5 + k, i).h_line(a, 6, y + 5 + k, 'g' if k < 5 else 'G').dot(a, y + 5 + k, 'K')
            c.h_line(4, 23, y + 5, 'K').h_line(4, 23, y + 12, 'K')
    gatepost(c, 16, 47), gatepost(c, 16, 111)
    for y in range(4, 72):                                              # the roof from above: a ridge, and the courses of its two slopes
        k = y % 4
        for x in range(12, 24):
            c.dot(x, y, 'K' if x in (12, 23) or y in (4, 71) else 'QqRq'[k] if x == 13 else 'r' if x == 21 else 'q' if x == 22 else 'q' if k == 3 else 'Q' if x == 17 and k < 3 else 'r' if k == 0 and x < 17 else 'R')
    for y in range(72, 77):                                             # its gable over the S post
        a = 12 + (y - 72) * 2
        c.h_line(a, 23, y, 'T').dot(a, y, 'K').dot(a + 1, y, 'K')
    return halves(c)


def low_gate(open_=False):
    """6 x 2: two stout posts and a hurdle of poles between, the four middle columns the way"""
    c = Canvas(96, 32, HOUSE)
    if not open_:
        for y in (8, 16, 24):
            c.h_line(12, 83, y, 'K').h_line(12, 83, y + 1, 't').h_line(12, 83, y + 2, 'T').h_line(12, 83, y + 3, 'K')
        for x in range(22, 80, 16):
            c.rect(x, 5, x + 3, 30, 'T').v_line(x, 5, 30, 'K').v_line(x + 3, 5, 30, 'K').v_line(x + 1, 5, 30, 't').h_line(x, x + 3, 5, 'K').h_line(x, x + 3, 30, 'K')
    return gatepost(gatepost(c, 0, 31, 32), 80, 31, 32)


# ---- over and in the water ---------------------------------------------------------------------------------------------------------------

def bridge(wide=4, long=7):
    """planks from bank to bank, N to S, a rail at both sides; first and last row lie on the banks"""
    w, h = wide * 16, long * 16
    c = Canvas(w, h, HOUSE)
    for y in range(4, h - 4):
        for x in range(2, w - 2):
            k = y % 8
            c.dot(x, y, 'K' if k in (3, 7) and x % 16 == (4, 12)[k // 4] else 'u' if k in (3, 7) else 'g' if k in (0, 4) and (x % 8 in ((1, 2, 5), (3, 6, 7))[k // 4]) else 'G')
    for y, i in enumerate('KtTK'):                                      # the ends: a beam
        c.h_line(2, w - 3, 4 + y, i).h_line(2, w - 3, h - 8 + y, i)
    for y in range(2, h):
        c.h_line(0, 4, y, 'K') if y == h - 1 else [c.dot(x, y, i) for x, i in enumerate('KtTuK')]
        if 8 <= y < h - 8:
            c.dot(5, y, 'u')
    for y0 in range(0, h - 1, 16):                                     # posts with a cap
        for y in range(y0, min(h, y0 + 7)):
            for x, i in enumerate('KrRRqK' if y - y0 in (1, 2) else 'KKKKKK' if y - y0 in (0, 3) else 'KtTTuK'):
                c.dot(x, y, i)
    return halves(c)


def wheel():
    """the water wheel, 3 x 3: two rims with boards between them, eight spokes, its foot in white water. It will turn: nothing else holds its tiles"""
    c = Canvas(48, 48, HOUSE)
    for y in range(24):
        for x in range(24):
            a, b = 23.5 - x, 23.5 - y
            d, t = math.hypot(a, b), math.atan2(b, a) * 180 / math.pi
            off = lambda n: abs((t + n / 2) % n - n / 2) * math.pi / 180 * d       # how far beside the next spoke of so many degrees
            if d < 4.4:
                k = 'K' if d > 3.4 or d < 1 else 'q'
            elif d > 23.7:
                continue
            elif d > 20.4 or 12.4 < d < 15.4:
                k = 'K' if d > 22.8 or 20.4 < d < 21.2 or d < 13.1 or 14.7 < d < 15.4 else 'G' if d > 20 else 't'
            elif d > 15:
                k = 'K' if off(18) < 1.2 else 'T'
            elif off(45) < 2:
                k = 'K' if off(45) > 1.2 else 't'
            else:
                continue
            c.dot(x, y, k)
    halves(c, True)
    for x in range(48):
        y = 41 + (0, 1, 1, 0, -1, -1, 0, 1)[x % 8]
        c.rect(x, y, x, 47, 0).dot(x, y, 'w').dot(x, y + 1, 'w' if x % 8 < 5 else 0)
    return c


# ---- a farm ------------------------------------------------------------------------------------------------------------------------------

def crop(kind):
    """0 seedlings, 1 leaves half grown, 2 ripe: white roots under big leaves; four plants to a tile, on the ploughed field"""
    c = Canvas(16, 16, LEAF)
    for x, y in ((0, 0), (8, 0), (0, 8), (8, 8)):
        c.art(x, y, (['        ', '        ', '  l  l  ', '  LllL  ', '   LL   ', '   D    '], ['        ', ' l  l   ', ' LlLL l ', '  LLLL  ', ' dDLLd  ', '  dDd   ', '   DD   '],
                     ['  l  l  ', ' LLlLLl ', 'LLLLLLLL', 'dDLLLLDd', ' dDLLDd ', '  d**d  ', '   **   ', '        '])[kind])
    return c


def haystack():
    """a round stack of straw with a pole in it, 2 x 2, for the bank of a thatch"""
    c = Canvas(32, 32, HOUSE)
    for y in range(4, 31):
        r = 14.6 * math.sin(min(1, (y - 2) / 17) * math.pi / 2) ** .8 - (y > 27) * (y - 27)
        for x in range(32):
            d = abs(x - 15.5)
            if d <= r:
                f = (x - 15.5) / r + (y - 16) / 22
                n = (x * 5 + y // 3 * 3) % 7
                c.dot(x, y, 'K' if d > r - 1 or y == 30 else 'r' if f < -.35 and n > 1 else 'Q' if f > .85 or n == 0 and f > 0 else 'q' if f > .4 or n == 1 else 'R')
    c.rect(14, 0, 17, 6, 'K').rect(15, 1, 16, 5, 'T').h_line(6, 25, 13, 'q').h_line(4, 27, 21, 'q')
    return halves(c)


# ---- in the streets ----------------------------------------------------------------------------------------------------------------------

def awning(c, x0, x1, y0, y1, cloth='c'):
    """striped cloth that falls to the south, its hem in scallops; stripes of 8"""
    for x in range(x0, x1 + 1):
        i = cloth if (x - x0) // 8 % 2 == 0 else '*'
        low = y1 - (x % 8 in (0, 7))
        for y in range(y0, low + 1):
            c.dot(x, y, i if i != '*' or y < y1 - 3 else 'w')
        c.dot(x, y0, 'K').dot(x, y0 + 1, 'w' if i == '*' else i).dot(x, y1 - 4, 'v' if i == '*' else 'u').dot(x, low, 'K')
    return c.v_line(x0, y0, y1 - 1, 'K').v_line(x1, y0, y1 - 1, 'K')


def stall(cloth='r', wide=3):
    """tables under an awning, before an eating house, wide x 2"""
    w = wide * 16
    c = Canvas(w, 32, KIT)
    pole(c, 1, 12, 30), pole(c, w - 4, 12, 30)
    c.box(8, 19, w - 9, 25, 'K', 't').h_line(9, w - 10, 23, 'T').h_line(9, w - 10, 24, 'u').rect(11, 26, 13, 30, 'K').rect(w - 14, 26, w - 12, 30, 'K').v_line(12, 26, 29, 'T').v_line(w - 13, 26, 29, 'T')
    for x in range(14, w - 14, 16):
        c.art(x, 17, [' KKKK ', 'K****K', 'KvwwvK', ' KKKK '])
    return awning(c, 0, w - 1, 0, 15, cloth)


def cart():
    """the guild's hand cart, 3 x 3: bales under a yellow cloth, two wheels, shafts"""
    c = Canvas(48, 48, KIT)
    c.box(4, 17, 43, 34, 'K', 'T').h_line(5, 42, 18, 't').h_line(5, 42, 25, 'K').h_line(5, 42, 26, 't').h_line(5, 42, 33, 'u')
    for y in range(17):                                                # the load
        a = 6 + max(0, 6 - y) + (y < 2) * 2
        for x in range(a, 48 - a):
            c.dot(x, y + 2, 'K' if y == 0 or x in (a, 47 - a) else 'y' if (x + y // 2) % 9 else 't')
    c.h_line(6, 41, 12, 'u').v_line(16, 3, 18, 'u').v_line(31, 3, 18, 'u').h_line(6, 41, 18, 'K')
    c.box(20, 5, 27, 11, 'r', 'y').rect(23, 7, 24, 9, 'r')
    for m in (0, 26):                                                  # wheels
        for y in range(20):
            for x in range(20):
                d = math.hypot(x - 9.5, y - 9.5)
                if d < 9.8:
                    cross = abs(x - 9.5) < 1.2 or abs(y - 9.5) < 1.2
                    c.dot(1 + m + x, 26 + y, 'K' if d > 8.8 or 5.8 < d < 6.8 else 't' if d >= 6.8 else 'K' if d < 2 else 'T' if cross else 'u')
    return halves(c)


def candy_stand():
    """2 x 3: a little stall with jars of sweets under a red and white cloth"""
    c = Canvas(32, 48, KIT)
    pole(c, 1, 14, 45)
    c.box(1, 30, 30, 45, 'K', 'T').rect(2, 31, 29, 33, 't').h_line(2, 29, 34, 'K').h_line(2, 29, 44, 'u').v_line(9, 35, 43, 'u')
    for x, k in ((3, 'r'), (12, 'c')):
        c.box(x, 21, x + 7, 30, 'K', '*').rect(x + 1, 24, x + 6, 29, k).dot(x + 2, 25, '*').dot(x + 5, 27, '*').h_line(x + 1, x + 6, 22, 'u')
    return awning(halves(c), 0, 31, 2, 17, 'r')


def charm_stone():
    """the folk shrine's stone, 2 x 2, a plaited rope with paper strips round it"""
    c = Canvas(32, 32, ROCK)
    for y in range(2, 29):
        r = (7.5 + y * .09) * min(1, math.sin(min(1, (y + .5) / 10) * math.pi / 2) ** .7)
        for x in range(32):
            d = (x - 15.5) / r
            if abs(d) <= 1:
                c.dot(x, y, 'K' if abs(d) > 1 - 1.1 / r or y == 2 else '*' if d < -.45 else 's' if d < .1 else 't' if d < .6 else 'u')
    c.box(3, 26, 28, 31, 'K', 't').h_line(4, 27, 27, 's').h_line(4, 27, 30, 'u')
    for x in range(7, 25):
        c.dot(x, 12, 'K').dot(x, 13, 'a' if x % 3 else 'd').dot(x, 14, 'c' if x % 3 != 1 else 'e').dot(x, 15, 'K')
    for x in (10, 15, 20):
        c.rect(x, 15, x + 2, 20, '*').v_line(x + 3, 16, 20, 'v').h_line(x, x + 2, 21, 'v').dot(x, 20, 't')
    return c


def bench():
    """2 x 1"""
    c = Canvas(32, 16, KIT)
    c.box(1, 4, 30, 10, 'K', 't').h_line(2, 29, 7, 'T').h_line(2, 29, 9, 'u')
    for x in (3, 26):
        c.box(x, 11, x + 2, 14, 'K', 'T')
    return c


def clothesline():
    """4 x 2: a line between two poles, cloths on it"""
    c = Canvas(64, 32, KIT)
    pole(c, 2, 2, 30, 4).h_line(2, 5, 2, 'K')
    for x in range(6, 32):
        c.dot(x, 6 + (x > 14), 'K')
    for x, w, h, i, j in ((9, 11, 14, '*', 'w'), (25, 13, 10, 'c', 'C')):
        c.box(x, 6, x + w, 6 + h, 'K', i).h_line(x + 1, x + w - 1, 5 + h, j).v_line(x + 3, 9, 5 + h, j)
    return halves(c)


def scaffold():
    """a house to be: a frame of poles with planks to stand on, 4 x 4"""
    c = Canvas(64, 64, KIT)
    for y in (8, 24, 40):
        beam(c, 0, 31, y, 4).rect(8, y - 3, 31, y - 1, 't').h_line(8, 31, y - 4, 'K').h_line(8, 31, y - 1, 'u')
    for x in (3, 30):
        pole(c, x, 1, 61, 4).h_line(x, x + 3, 1, 'K').h_line(x, x + 3, 62, 'K')
        for y in (8, 24, 40):
            c.rect(x, y, x + 3, y + 3, 'y').h_line(x, x + 3, y + 2, 't')
    return halves(c)


def ring(r=30):
    """the training yard's ring, 4 x 4, a line of white chalk; one walks over it"""
    c = Canvas(64, 64, KIT)
    for y in range(32):
        for x in range(32):
            d = math.hypot(31.5 - x, 31.5 - y)
            if r - 3 < d < r and (x * 7 + y * 5) % 23:
                c.dot(x, y, '*' if d > r - 2 else 'w')
    return halves(c, True)


def lids(near):
    """stone lids over a gutter, from W to E or from N to S"""
    c = Canvas(16, 16, WAY)
    for k in range(16):
        for n in range(4, 13):
            i = 'T' if n == 12 or k % 8 == 7 else 's' if n == 4 or k % 8 == 0 else 'S'
            if near & 5 and not near & 10:
                c.dot(n, k, i)
            else:
                c.dot(k, n, i)
    return c


def gutter(s, c='l', ground='lawn', on=''):
    """walkable; `joins` nothing: it ends where it ends"""
    s.letters[c] = {'name': 'gutter with stone lids', 'mask': {k: s.ground_tile([Layer(lids(v), 'way')], 0, ground) for k, v in SIDES.items()}}
