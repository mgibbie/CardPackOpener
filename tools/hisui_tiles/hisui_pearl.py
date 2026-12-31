"""The settlement of the PEARL CLAN: round homes of white felt with rose bands and snow on their crowns, pink and white cloths on poles, a low bridge of
stone over the ice river, stairs of planks. The homes are the shell of the other clan's (hisui_diamond), under other colours and under snow."""
import math

import hisui_diamond as diamond
from build import Layer
from canvas import Canvas
from hisui import ROCK
from hisui_houses import HOUSE
from hisui_kit import beam, pole

# the letters of HOUSE: K dark, r R q Q roses, w W v felt, t T u timber, g G light wood, c the dark inside, s the deepest fold
ROSE = '382a44 fcd4e0 f094b4 c45c88 8c3c68 ffffff e4e4f4 b4b8d8 a8745c 784c48 4c2f3a f4d070 cc9c60 241c30 8488b0'.split()


def snow_cap(c, crown, wide, deep, waves):
    """snow that lies on a roof: thick over the crown, its lower edge hangs in rounds and throws a thin blue shade on the felt"""
    w = c.px.shape[1]
    mid = w / 2 - .5
    old = c.px.copy()
    edge = {}
    for x in range(w):
        q = (x - mid) / wide
        if abs(q) < 1:
            edge[x] = round(crown + deep * math.sqrt(1 - q * q) + 2.4 * abs(math.sin((x - mid) / waves * math.pi)) - 1.5)
    for x, low in edge.items():
        for y in range(low + 2):
            if old[y, x] in (0, HOUSE['K']):
                continue
            q = (x - mid) / wide
            c.dot(x, y, 'v' if y == low + 1 else 'W' if y >= low - 1 or abs(q) > .8 else 'w')
    return c


def home(wide=5, high=5, door=True):
    """a round home of the clan: `wide` x `high` tiles, the middle one of the last row its door"""
    c = diamond.home(wide, high, door)
    big = wide > 5
    snow_cap(c, 9 if big else 8, 40 if big else 27, 21 if big else 15, 13 if big else 11)
    w = c.px.shape[1]
    mid, y0 = w // 2, 9 if big else 8                                     # the smoke hole stays open: its warmth keeps it free
    r = 9 if big else 7
    for y in range(y0 - 5, y0 + 6):
        for x in range(mid - r - 2, mid + r + 2):
            d = ((x - mid + .5) / r) ** 2 + ((y - y0) / (r * .42)) ** 2
            if d <= 1.15:
                c.dot(x, y, 'K' if d > .85 else 'G' if d > .5 and y < y0 else 't' if d > .5 else 'c')
    return c


def banner(rose=True):
    """a long cloth on a pole with a ball of wood, 1 x 3: rose with the clan's white ring, or white with a rose one"""
    a, b, e, m, n = ('R', 'q', 'r', 'w', 'W') if rose else ('w', 'v', 'W', 'R', 'q')
    c = Canvas(16, 48, HOUSE)
    c.rect(1, 2, 3, 46, 'T').v_line(1, 2, 46, 'K').v_line(3, 2, 46, 'K').h_line(0, 4, 47, 'K').rect(1, 0, 3, 2, 'g').dot(2, 0, 'w').h_line(1, 3, 3, 'K')
    c.rect(1, 44, 3, 46, 'w').dot(0, 46, 'w').dot(4, 46, 'W')
    c.h_line(3, 15, 5, 'K').h_line(3, 14, 6, 't').h_line(3, 15, 7, 'K')
    for y in range(8, 36):
        cut = max(0, y - 31)                                              # two tails
        for x in range(5, 15):
            if cut and abs(x - 9.5) < cut:
                continue
            c.dot(x, y, 'K' if x in (5, 14) or y == 35 or cut and abs(x - 9.5) < cut + 1 else e if x == 6 else b if x >= 12 else a)
    for y in range(13, 24):                                               # the ring: a pearl
        for x in range(6, 14):
            d = math.hypot((x - 9.5) / .82, y - 18)
            if d < 4.6:
                c.dot(x, y, m if d > 2.7 else n if d > 1.8 else a if d > 1.1 else m)
    c.h_line(6, 13, 27, m).h_line(6, 13, 29, m)
    return c


def low_bridge(w=8, h=5):
    """a low bridge of flat stone from W to E over a river four wide. Row 0 the far kerb, rows 1 and 2 the way, row 3 the near wall
    with one flat arch, row 4 the arch's foot on the water. Its two first and two last columns stand on the banks"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, ROCK)
    mid = W / 2 - .5
    arch = lambda x, y: ((x - mid) / 27) ** 2 + ((y - 70) / 17) ** 2       # < 1: open
    for y in range(53, 76):                                               # the dark under it, in the stone's own inks (one piece holds one layer over water)
        for x in range(32, W - 32):
            far = 74 - ((x - mid) / 13) ** 2 + math.sin(x / 3)
            if arch(x, y) < 1 and y < far:
                c.dot(x, y, 'f' if y < 60 else 'e' if y < far - 4 or (x + y) % 2 else 0)
    for x in range(W):                                                    # the near wall, thick at its feet
        q = abs(x - mid)
        low = 70 if q > 26 and q < 42 else 63
        for y in range(46, low):
            if arch(x, y) < 1:
                continue
            d = arch(x, y)
            r, k = (x + (8 if (y - 46) // 8 % 2 else 0)) % 16, (y - 46) % 8
            ink = 'K' if d < 1.1 or y == low - 1 or q > 41 and y == 62 else ('*' if int(math.degrees(math.atan2(70 - y, x - mid)) / 13) % 2 else 's') if d < 1.62 else 'v' if d < 1.75 else 'v' if k == 7 or r == 15 else 's' if k == 0 or r == 0 else 't'
            c.dot(x, y, ink)
        if 41 <= q < 42:
            c.v_line(x, 62, 69, 'K')
    for x in range(W):                                                    # the far kerb
        for y, k in zip(range(3, 16), 'K**stttvvvuuK'):
            c.dot(x, y, 'v' if x % 16 == 15 and 4 < y < 12 else k)
        for y in range(16, 41):                                           # the way: flat stones, worn in the middle
            q, p = (y - 16) % 12, (x + (10 if (y - 16) // 12 % 2 else 0)) % 32
            c.dot(x, y, 'u' if q == 11 or p in (13, 31) else '*' if q == 0 and p % 14 < 9 else 's')
        for y, k in zip(range(39, 47), 'uK**ssvK'):                       # the near kerb with a line of snow on it
            c.dot(x, y, 'v' if x % 16 == 15 and y in (43, 44) else k)
    for y in range(70, H):                                                # the river's banks go on under its feet
        d = (0, 0, 1, 1, 1, 0, 0, 0)[y % 8]
        for x, k in ((31 + d, 'e'), (32 + d, 'K'), (33 + d, 'e')):
            c.dot(x, y, k).dot(W - 1 - x, y, k)
    for x in (0, W - 1):
        c.v_line(x, 3, 15, 'K').v_line(x, 40, 62, 'K')
    for x0 in (0, W - 10):                                                # a squat post at each end of both kerbs
        for y0 in (0, 36):
            c.box(x0, y0, x0 + 9, y0 + 15, 'K', 's').v_line(x0 + 8, y0 + 5, y0 + 14, 'u').v_line(x0 + 1, y0 + 5, y0 + 14, '*').h_line(x0 + 1, x0 + 8, y0 + 5, 'v')
            c.rect(x0 + 1, y0 + 1, x0 + 8, y0 + 4, '*').h_line(x0 + 2, x0 + 8, y0 + 4, 's')
    return c


def put_low_bridge(s):
    s.fitted('low bridge of stone', [Layer(low_bridge(), 'rock')], lambda x, y: 'water' if 2 <= x <= 5 and y > 2 else 'lawn',
             walk={(x, y) for x in range(8) for y in (1, 2)}, on=0, note='W to E over a river four wide (`p` under its columns 2-5); walk its rows 1 and 2')
    s.things['low bridge of stone']['on'] = 1
    return s
