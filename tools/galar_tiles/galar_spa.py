"""CIRCHESTER: pale stone under snow. Terrace walls, town houses with columns, hotels, the round open bath, arches, garlands, the stadium's
front. Colours: SPA, in canvas.HOUSE's order. No set of its own."""
import math

from build import Layer
from canvas import Canvas, HOUSE
from galar import TOWN, way
from galar_castle import ashlar
from galar_houses import DOOR
from galar_snow import DRIP, ICE, puffs, snow_on
from grounds import depth, E, letter, N, S, W

# outline; slate roofs r R q Q; pale stone w W v V; glass g G; wood t T; white *; yellow e
SPA_COLOURS = '4a3c48 a8b8d0 8094b4 647898 4c5c7c f6e6d8 e6ccba c8a898 9c7c78 fff0b8 f0c468 a4705c 744c48 ffffff f4c83c'.split()
# the bath: line, water light to deep a A B C, rim stone w W v V, steam 1 2 3, snow * g G
BATH_COLOURS = '3c5064 b8f0ec 84dce0 54bccc 3c98b4 f6e6d8 e6ccba c8a898 9c7c78 ffffff ecf6fa d0e6ee f8fcff e4ecf6 c4d2e6'.split()
BATH = {' ': 0, 'K': 1, 'a': 2, 'A': 3, 'B': 4, 'C': 5, 'w': 6, 'W': 7, 'v': 8, 'V': 9, '1': 10, '2': 11, '3': 12, '4': 12, '*': 13, 'g': 14, 'G': 15, 'E': 15}
WHITE = SPA_COLOURS[:1] + 'c4e4f4 98c8e4 6ca4c8 4c80a4 ffffff ecf0f6 c8d0de 98a0b4 fff0b8 f0c468 b87878 804858 ffffff f4c83c'.split()
SEE = {'spa': SPA_COLOURS, 'white': WHITE, 'bath': BATH_COLOURS}


def terrace_front(x, y, near):
    """`B` a terrace's wall: snow hangs over its coping, dressed stone, a dark foot in the snow"""
    if not near & N and y < 10:
        n = 5 + DRIP[x]
        if y < n:
            return 'r' if y == n - 1 else '*'
        if y < 9:
            return 'w' if y < 8 else 'V'
        return 'v'
    for open_, k in ((not near & W, x), (not near & E, 15 - x)):
        if open_ and k == 0:
            return 'K'
    if not near & S and y > 13:
        return 'K' if y == 15 else 'V'
    return ashlar(x, y)


def terraces(s, c='B', bank='spa'):
    s.letters[c] = letter(s, "a terrace's wall under snow, solid", bank, HOUSE, terrace_front, ground=None, solid=True, joins='S')
    s.know('wall', s.letters[c]['blob'])


TALL_WINDOW = ['KKKKKKKKKK', 'K********K', 'K*gg**gg*K', 'K*gg**gg*K', 'K*gg**gg*K', 'K*GG**GG*K', 'K********K', 'K*gg**gg*K', 'K*gg**gg*K', 'K*GG**GG*K', 'K*GG**GG*K', 'K********K', 'KKKKKKKKKK']


def column(c, x, y0, y1):
    """a round column six wide, lit from the left"""
    c.box(x - 1, y0, x + 6, y0 + 3, 'K', 'w').box(x - 1, y1 - 3, x + 6, y1, 'K', 'w')
    for y in range(y0 + 3, y1 - 2):
        for k, a in enumerate('KwWWvK'):
            c.dot(x + k, y, a)
    return c


def cornice(c, x0, x1, y):
    return c.box(x0, y, x1, y + 5, 'K', 'w').h_line(x0 + 1, x1 - 1, y + 3, 'v').h_line(x0 + 1, x1 - 1, y + 4, 'V')


def snow_cap(c, x0, x1, y, thick=7):
    """a bank of snow on a flat roof, its rim in drips"""
    for x in range(x0, x1 + 1):
        soft = 2 if x - x0 < 2 or x1 - x < 2 else 1 if x - x0 < 4 or x1 - x < 4 else 0
        foot = y + thick + DRIP[x % 16]
        c.v_line(x, y + soft, foot - 1, '*').dot(x, foot - 1, 'r')
        c.dot(x, y + soft - 1, 'K')
    return c


def front(wide, y0, storeys, high):
    """a flat front of pale stone: windows in every tile, a cornice above every storey"""
    c = Canvas(wide * 16, high * 16)
    m, n = c.w - 1, c.h - 1
    c.fill(lambda x, y: True, ashlar, (1, y0, m - 1, n))
    c.v_line(0, y0, n, 'K').v_line(m, y0, n, 'K').h_line(0, m, n, 'K').h_line(1, m - 1, n - 1, 'V').h_line(1, m - 1, n - 2, 'v')
    for y in storeys:
        for x in range(3, m - 8, 16):
            c.art(x, y, TALL_WINDOW)
            c.box(x - 1, y + 13, x + 10, y + 15, 'K', 'w')
    cornice(c, 0, m, y0)
    snow_cap(c, 0, m, y0 - 7)
    return c


def town_door(c, x, lit='e'):
    """a panelled door under a small stone hood, one tile wide and 26 high; its foot is the canvas's"""
    y = c.h - 26
    c.box(x + 1, y, x + 14, y + 4, 'K', 'w').h_line(x + 2, x + 13, y - 1, '*').h_line(x + 2, x + 13, y + 3, 'v')
    return c.box(x + 2, y + 4, x + 13, c.h - 1, 'K', 'T').box(x + 4, y + 6, x + 11, y + 11, 'K', 'g').h_line(x + 5, x + 10, y + 10, 'G').v_line(x + 8, y + 6, y + 11, 'K').box(x + 4, y + 14, x + 11, y + 22, 'T', 't').dot(x + 11, y + 13, 'e')


SIGNS = {'ball': ['   KKKKKK   ', '  KqrqqqqK  ', '  KqKKKKqK  ', '  KKK**KKK  ', '  K*KKKK*K  ', '  K******K  ', '   KKKKKK   '],
         'steak': ['   KKKKK    ', ' KKrqqrrKK  ', 'K*rRRRRRR*K ', 'KqRR**RRRRqK', 'KqRR**RRRRqK', ' KqqRRRRqqK ', '  KKKKKKKK  '],
         'hanger': ['     KK     ', '    K  K    ', '      K     ', '     KK     ', '   KK  KK   ', ' KK      KK ', 'KKKKKKKKKKKK'],
         'comb': ['KKKKKKKKKKKK', 'K**********K', 'KKKKKKKKKKKK', ' K K K K K K', ' K K K K K K', ' K K K K K K', '            '],
         'bed': ['K           ', 'K KKK       ', 'K K*KKKKKKK ', 'KKKKeeeeeeeK', 'KeeeeeeeeeeK', 'KKKKKKKKKKKK', 'K          K']}


def town_house(sign=None, awning=None):
    """five wide and six high, the door in the fourth tile; with a sign it is a shop with a broad window"""
    c = front(5, 12, (24, 45), 6)
    cornice(c, 0, 79, 63)
    town_door(c, 48)
    if sign:
        c.box(6, 71, 43, 91, 'K', 'T').box(8, 73, 41, 89, 'K', 'g')
        for x in range(11, 40, 8):
            c.rect(x, 82, x + 4, 87, 'e').h_line(x, x + 4, 84, 't').rect(x + 1, 79, x + 3, 81, '*')
        c.box(5, 91, 44, 94, 'K', 't')
        if awning:
            for x in range(4, 46):
                k = (x // 8) % 2
                for y in range(67, 75):
                    c.dot(x, y, 'K' if y in (67, 74) or x in (4, 45) else '*' if k else awning)
        c.box(25, 60, 42, 72, 'K', '*').art(28, 63, SIGNS[sign])
    else:
        for x in (3, 19):
            c.art(x, 74, TALL_WINDOW).box(x - 1, 87, x + 10, 89, 'K', 'w')
    c.art(67, 74, TALL_WINDOW[:12] + ['KKKKKKKKKK']).box(66, 87, 77, 89, 'K', 'w')
    return c


def porch(c, sign):
    """a gable on four columns over double doors, in the middle of the canvas's foot"""
    k, n = c.w // 2, c.h
    for x in range(k - 34, k):
        top = n - 58 + abs(x - k + .5) * .32
        for y in range(int(top), n - 40):
            snow = top + 5 + DRIP[x % 16] * .5
            c.dot(x, y, 'K' if y < top + 1 or y == n - 41 else '*' if y < snow else 'r' if y < snow + 1 else 'v' if y > n - 44 else 'w')
    c.rect(k - 32, n - 40, k, n - 1, 'V').rect(k - 32, n - 40, k, n - 37, 'K')
    c.box(k - 15, n - 32, k + 15, n - 1, 'K', 'T').box(k - 13, n - 30, k - 1, n - 1, 'K', 't').box(k - 11, n - 27, k - 3, n - 13, 'K', 'g').rect(k - 10, n - 20, k - 4, n - 14, 'G').h_line(k - 10, k - 4, n - 21, 'K')
    for x in (k - 33, k - 23):
        column(c, x, n - 40, n - 1)
    return c.mirror().box(k - 9, n - 52, k + 8, n - 43, 'K', '*').art(k - 6, n - 51, SIGNS[sign])


def hotel(flag='e', wide=8):
    """a grand hotel, eight wide and eight high: a porch on four columns over its double doors, flags on the roof; door at 4,7 (and 3,7)"""
    c = front(wide, 28, (40, 61), 8)
    m, k = c.w - 1, c.w // 2
    cornice(c, 0, m, 79)
    for x in range(3, k - 34, 16):
        c.art(x, 90, TALL_WINDOW).box(x - 1, 103, x + 10, 105, 'K', 'w')
    porch(c, 'bed')
    for x in (16, m - 23):                                                               # flags
        c.v_line(x, 2, 22, 'K').v_line(x + 1, 2, 22, 'T')
        for i in range(14):
            for y in range(3, 13):
                c.dot(x + 2 + i, y + (i // 4) % 2, 'K' if y in (3, 12) or i == 13 else flag if i % 8 < 5 else 'G')
    return c



def bath(w=11, h=8):
    """the round open bath: a ring of stone steps under snow, warm water, steam over it"""
    c = Canvas(w * 16, h * 16, BATH)
    cx, cy, rx, ry = w * 8 - .5, h * 8 + 1.5, w * 8 - 2, h * 8 - 6
    for y in range(c.h):
        for x in range(c.w):
            u, v = (x - cx) / rx, (y - cy) / ry
            d = math.hypot(u, v)
            up = v < 0
            r = (1 - d) * (rx * abs(u) + ry * abs(v)) / max(d, .01) if d else 99
            r = (1 - d) * math.hypot(rx * u, ry * v) / max(d, .01)
            if r < 0:
                k = 0
                if v > 0 and (1 - math.hypot(u, (y - 5 - cy) / ry)) >= 0:                  # the ring's outer face in the south
                    k = 'K' if math.hypot(u, (y - 4 - cy) / ry) > 1 else 'V' if (x // 8) % 2 else 'v'
                if k:
                    c.dot(x, y, k)
                continue
            a = math.degrees(math.atan2(v, u)) % 15
            if r < 1:
                k = 'V'
            elif r < 7:
                k = '*' if r < 5.6 or up else 'G'
            elif r < 15:
                k = 'V' if a < 1 else 'w' if r < 10 else 'W'
            elif r < 16:
                k = 'V'
            elif r < 17 + (sink := 6 * max(0, -v) ** .8):
                k = 'v' if r < 16 + sink else 'K'
            else:
                q = r - 17 - sink
                k = 'a' if not up and q < 1.4 else 'C' if q < sink * .5 else 'B' if q < sink * 1.2 else 'A'
                if k == 'A' and (y % 8 == 3 and (x + y // 8 * 8) % 16 in (2, 3, 4, 5, 6) or y % 8 == 6 and (x + y // 8 * 8) % 16 in (11, 12, 13)):
                    k = 'a' if y % 8 == 3 else 'B'
            c.dot(x, y, k)
    return c.mirror()


def bath_steam(high=3, wide=2):
    """a cloud of steam that stands over the warm water"""
    c = Canvas(wide * 16, high * 16, BATH)
    return puffs(c, [(23, 4, 3), (19, 9, 4.5), (12, 14, 5.5), (10, 22, 6.5), (17, 28, 7.5), (9, 36, 8), (22, 38, 8), (15, 41, 6.4)], '1123')


def free_arch():
    """a triumphal arch that stands free, eight wide and seven high; walk its middle four columns"""
    c, m = Canvas(128, 112), 127
    c.fill(lambda x, y: True, ashlar, (5, 34, m - 5, 111)).v_line(5, 34, 111, 'K')
    cornice(c, 1, m - 1, 28)
    c.fill(lambda x, y: True, ashlar, (13, 18, m - 13, 28)).v_line(13, 18, 28, 'K').h_line(13, m - 13, 28, 'K')
    from galar_castle import arch
    arch(c, 34, 93, 42, 111, dark=0)
    column(c, 7, 40, 111), column(c, 23, 40, 111)
    cornice(c, 9, m - 9, 12)
    snow_cap(c, 9, m - 9, 5)
    return c.mirror()


def drift():
    """a snowdrift four wide and three high that stops a gate"""
    c = Canvas(64, 48)
    for x in range(32):
        top = 4 + 38 * (1 - math.sqrt(max(0, 1 - ((32 - x) / 32) ** 2)))
        for y in range(int(top), 48):
            f = (28 if y < 36 else 42) + ((x % 16 - 8) / 8) ** 2 * 4
            c.dot(x, y, 'r' if y < top + 1 or y == 47 or 0 <= y - f < 1.2 and (x > 15 or y > 36) else '*')
    return c.mirror()



def garland():
    """lights on a wire between two posts, four wide and three high; one walks under it. Letters of TOWN"""
    c = Canvas(64, 48, TOWN)
    c.box(2, 0, 5, 47, 'K', 'i').v_line(3, 1, 46, 'V').box(1, 43, 6, 47, 'K', 'i')
    for x in range(6, 32):
        y = 4 + round(10 * (1 - ((32 - x) / 26) ** 2))
        c.dot(x, y, 'K')
        if x in (12, 20, 28):
            a, b = {12: 'yY', 20: 'rR', 28: 'gG'}[x]
            c.rect(x - 1, y + 1, x + 1, y + 4, b).rect(x - 1, y + 1, x, y + 2, a).dot(x, y + 5, 'K')
    return c.mirror()



def ice_cream():
    """the ice-cream stall: striped cloth, a big cone on its roof; three wide and four high"""
    from galar_shops import stall
    c = Canvas(48, 64, TOWN)
    s_ = stall()
    a = s_.px.copy()
    for k, v in (('l', 'g'), ('L', 'G')):
        a[s_.px == TOWN[k]] = TOWN[v]
    s_.px = a
    snow_on(s_, 3, '*', 'w', box=(0, 0, 47, 12))
    c.paste(s_, 0, 16)
    for y in range(12, 26):                                                               # the cone
        half = 7 - (y - 12) * .55
        for x in range(48):
            d = x - 23.5
            if abs(d) <= half:
                c.dot(x, y, 'K' if abs(d) > half - 1 else 'Y' if (x + y) % 4 == 0 or (x - y) % 4 == 0 else 'y')
    for cx, cy, r, ramp in ((18.5, 9, 5.5, '*rR'), (28.5, 9, 5.5, '*wv'), (23.5, 5.5, 5.5, '*gG')):
        for y in range(16):
            for x in range(48):
                d = math.hypot(x - cx, y - cy)
                if d <= r:
                    f = ((x - cx) + (y - cy)) / r
                    c.dot(x, y, 'K' if d > r - 1 else ramp[0] if f < -.7 else ramp[1] if f < .5 else ramp[2])
    return c.mirror()


def stadium_front(wide=14, high=10):
    """the white stadium above the town: the hotels' own parts in white stone with great columns between the windows, and a dome of glass
    under snow. To be drawn in the bank `white`"""
    c = front(wide, 60, (72, 93), high)
    m, k = c.w - 1, c.w // 2
    for x in range(3, k - 34, 16):
        c.art(x, 122, TALL_WINDOW).box(x - 1, 135, x + 10, 137, 'K', 'w')
    for x in (23, 55):                                                                    # a great column takes a window's place
        c.fill(lambda x, y: True, ashlar, (x - 7, 66, x + 8, high * 16 - 4))
        column(c, x, 66, high * 16 - 1)
    for x in range(12, k):                                                                # the dome
        u = (k - x) / (k - 12)
        top = 53 - 36 * (1 - u ** 6) ** .5
        for y in range(int(top), 54):
            if not c.get(x, y):
                rib = x % 16 in (0, 1)
                c.dot(x, y, 'K' if y < top + 1.4 or x < 14 else 'Q' if rib else '*' if y < max(28, top + 6) + DRIP[x % 16] else 'q' if x % 16 < 6 or x % 16 in (12, 13) else 'r')
    return porch(c, 'ball')



def bath_with_steam():
    """the bath and what rises from it, as two pictures"""
    a, b = bath(), None
    b = Canvas(a.w, a.h, BATH)
    puff = bath_steam()
    b.paste(puff, 40, 40), b.paste(puff, 104, 32, flip=True), b.paste(puff, 72, 56)
    for y in range(0, a.h, 8):                                                            # over the rim there is no room for a third layer
        for x in range(0, a.w, 8):
            u, v = a.px[y:y + 8, x:x + 8], b.px[y:y + 8, x:x + 8]
            if v.any() and not u.all():
                u[v > 0] = v[v > 0]
                v[:] = 0
    return a, b


def curve(flip=False):
    """a terrace's wall that swings up at its end, three wide and two high; it goes on from a `B` in the same row as its foot"""
    c = Canvas(48, 32)
    for x in range(48):
        top = 16 - round(16 * (x / 48) ** 1.7)
        for y in range(top, top + 16):
            q = y - top
            a = terrace_front(x % 16, q, 255 & ~N & ~S)
            c.dot(x, y, 'K' if q == 15 else a)
        if x == 47:
            c.v_line(x, top, top + 15, 'K')
    if flip:
        c.px = c.px[:, ::-1].copy()
    return c


def snowed_center():
    """the CENTER under snow"""
    from galar_shops import center
    return snow_on(center(), 6, '*', 'v', box=(0, 0, 79, 40)).mirror()


def terrace_stairs(x, y, near):
    """`S` in a terrace's wall: pale treads with swept edges between two low cheeks"""
    if not near & W and x < 3 or not near & E and x > 12:
        return 'K' if x in (0, 15) or x in (2, 13) else '*' if y % 16 < 3 else 'w'
    return '*' if y % 4 == 0 else 'w' if y % 4 == 1 else 'W' if y % 4 == 2 else 'V'
