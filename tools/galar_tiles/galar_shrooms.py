"""Mushrooms that glow, the pools of light round them, and the black trees they stand under: GLIMWOOD TANGLE and BALLONLEA draw from here.
One drawing serves every colour: `light(...)` makes the palette, and a pool of light is a floor letter in the same palette."""
import math

from canvas import Canvas
from galar import edge, tufts
from galar_soft import grain
from galar_woods import MOSS_DOTS, WOOD, ground

# 1-2 the dark floor, 3-5 the floor in the light from the rim in, 6-7 the stem, 8 outline, 9-12 the cap alight, 13-14 the cap asleep, 15 spots and sparks
LIGHT = {' ': 0, 'g': 1, 'G': 2, 'm': 3, 'n': 4, 'N': 5, 's': 6, 'S': 7, 'K': 8, 'l': 9, 'L': 10, 'd': 11, 'D': 12, 'x': 13, 'X': 14, '*': 15}
NIGHT = ['3f707c', '2c5562', '204351', '142e3a']             # GLIMWOOD's floor
DUSK_FLOOR = ['8a90c0', '6a6ca0', '50508a', '383868']        # BALLONLEA's lawn


def light(colour, floor=NIGHT):
    """the palette of one colour of light on one floor"""
    pool, cap, asleep, stem = GOLD if colour == 'yellow' else LAMPS[colour]
    if floor is not NIGHT:                                      # on a lighter floor the rim of the light is never darker than the floor
        mix = lambda a, b, k: ''.join('%02x' % round(int(a[i:i + 2], 16) * (1 - k) + int(b[i:i + 2], 16) * k) for i in (0, 2, 4))
        pool = mix(floor[1], pool[1], .42), mix(floor[1], pool[1], .85), pool[2]
    return [floor[1], floor[2], *pool, *stem, '182034', *cap, *asleep, 'fcf8e4']


LAMPS = {'green': (('34706c', '5cb48a', '90dca0'), ('e4fcb8', '98ec98', '48c088', '2c8878'), ('4c7c78', '34585c'), ('e0f0d0', '9cc4b0')),
         'blue': (('34688a', '58a4cc', '94d4f0'), ('dcfcfc', '88e0fc', '4ca8e8', '3870b8'), ('4c6c98', '34486c'), ('d8ecf4', '98b4d0')),
         'red': (('644a58', 'b46c60', 'ec9c78'), ('fce0a0', 'fc9c7c', 'e0585c', '983c58'), ('84505c', '583848'), ('f4dcc4', 'c49c98')),
         'pink': (('54587e', 'a078b4', 'd4a4dc'), ('fce4f4', 'fcace0', 'e070c0', 'a04898'), ('785888', '503c60'), ('f0dcf0', 'bc9cc8'))}
GOLD = (('7c7088', 'b89c80', 'e8d08c'), ('fcfcd0', 'fce484', 'f0b44c', 'b07840'), ('887868', '605464'), ('f4ecd4', 'c4b4a4'))          # BALLONLEA's yellow


def pool(c, cx, cy, rx, ry):
    """light on the floor: an oval in three steps, its rims a little uneven; both halves alike"""
    for y in range(c.h):
        for x in range(c.w):
            u, v = abs(x - cx) / rx, (y - cy) / ry
            d = math.hypot(u, v) + .02 * math.sin(math.atan2(v, u + .001) * 7 + 1)
            if d > 1:
                continue
            k = MOSS_DOTS.get((int(abs(x - cx)) % 16, y % 16))
            v = d + grain(int(abs(x - cx)), y) * .12                 # no line between the steps, they melt into each other
            if v > .95:
                continue
            step = 0 if v > .74 else 1 if v > .4 else 2
            step = max(0, min(2, step + (k == 'a') - (k == 'G' and step > 0)))
            c.dot(x, y, 'mnN'[step])
    return c


def lamp(size, thing=None):
    """a lit mushroom in its pool of light, one drawing. Sizes: 'small' 3 x 3 tiles, 'man' 6 x 5, 'giant' 8 x 7, 'house' 10 x 9"""
    wide, high, w, h, at, rx, ry, cy = {'small': (3, 3, 1, 1, (1, 1), 23, 19, 27), 'man': (6, 5, 2, 3, (2, 0), 45, 30, 48), 'giant': (8, 7, 4, 5, (2, 0), 62, 38, 73), 'house': (10, 9, 6, 7, (2, 0), 78, 40, 102)}[size]
    c = pool(Canvas(wide * 16, high * 16, LIGHT), wide * 8 - .5, cy, rx, ry)
    return c.paste(thing or (small() if size == 'small' else mushroom(w, h, True, {'man': .62, 'giant': .56, 'house': .5}[size])), at[0] * 16, at[1] * 16)


def lamps(s, colours, sizes=('small', 'man', 'giant'), home='lawn', dark=True):
    """`lit red mushroom` with its light round it, and `dark red mushroom` alone, which stands two tiles further right (one for the small one)
    and one further down for the small one: a script that wakes one lays the lit box over the dark"""
    from build import Layer
    word = {'small': '%s %s mushrooms', 'man': '%s %s mushroom', 'giant': '%s %s mushroom, giant', 'house': '%s %s mushroom, house-high'}
    for size in sizes:
        picture = lamp(size)
        wide, high = picture.w // 16, picture.h // 16
        w, h, x0, y0 = {'small': (1, 1, 1, 1), 'man': (2, 3, 2, 0), 'giant': (4, 5, 2, 0), 'house': (6, 7, 2, 0)}[size]
        walked = {(x, y) for x in range(wide) for y in range(high) if not (x0 <= x < x0 + w and y0 <= y < y0 + h)}
        for colour in colours:
            s.thing(word[size] % ('lit', colour), [Layer(picture, colour)], over=0, open_=walked, grounds=(home,))
            if dark:
                s.thing(word[size] % ('dark', colour), [Layer(small(False) if size == 'small' else mushroom(w, h, False, {'man': .62, 'giant': .56, 'house': .5}[size]), colour)], over=0 if size == 'small' else 1, grounds=(home,))


def mushroom(wide=2, high=3, lit=True, bell=.62, spots=((0, .8, .13), (.42, .55, .15), (.8, .3, .1), (.16, .3, .11), (.62, .1, .08))):
    """one mushroom, `wide` x `high` tiles: a round cap with a rolled rim, gills under it, a stout stem with a skirt. Left and right are alike"""
    w, h = wide * 16, high * 16
    c = Canvas(w, h, LIGHT)
    cx, rx = w / 2 - .5, w / 2 - 1.5
    ch = min(rx * 2 * bell, h * .62)
    yb = 2 + ch                                            # where the cap is widest
    under = rx * .3
    foot = h - 4
    sw = max(3, rx * .24)
    for y in range(int(yb), h):                             # its shadow or its own light at the foot
        for x in range(w):
            if ((x - cx) / (rx * .62)) ** 2 + ((y - foot + .5) / (2 + wide * .8)) ** 2 < 1:
                c.dot(x, y, 'N' if lit else 'G')
    for y in range(int(yb), foot + 1):                      # the stem
        t = (y - yb) / (foot - yb)
        v = sw * (1 + .55 * max(0, t - .55) * 2 + .15 * (1 - t))
        for x in range(w):
            if abs(x - cx) <= v:
                r = abs(x - cx) / v
                shade = y < yb + under + 2 + wide * .5
                c.dot(x, y, 'K' if r > 1 - 1 / v else ('s' if r < .55 and not shade else 'S') if lit else 'X' if r < .5 and not shade else 'G')
        if y == foot:
            for x in range(w):
                if abs(x - cx) < v - 1:
                    c.dot(x, y, 'K')
    if wide > 1:                                            # the skirt
        y0 = round(yb + (foot - yb) * .5)
        for y in range(y0, y0 + 2 + wide // 2):
            v = sw * 1.2 + (y - y0) * .8
            for x in range(w):
                if abs(x - cx) <= v:
                    c.dot(x, y, 'K' if abs(x - cx) > v - 1 or y == y0 + 1 + wide // 2 else ('s' if lit else 'x'))
    for y in range(h):                                      # gills: the dark hollow under the rim
        for x in range(w):
            u = (x - cx) / (rx * .9)
            v = (y - yb) / under
            if 0 <= v and u * u + v * v <= 1:
                k = int(abs(x - cx)) % 4
                c.dot(x, y, 'K' if u * u + v * v > 1 - 2.2 / rx and v > .2 else ('N' if k < 2 else 'd') if lit else 'X' if k < 2 else 'K')
    for y in range(h):                                      # the cap
        for x in range(w):
            u, up = (x - cx) / rx, (yb - y) / ch
            low = -under * .45 / ch * math.sqrt(max(0, 1 - u * u))
            if abs(u) > 1 or up < low or up > math.sqrt(max(0, 1 - abs(u) ** 2.2)):
                continue
            a = abs(u)
            t = math.hypot(a * .95, (up - .72) * 1.05 if up < .72 else (up - .72) * 1.6)
            if lit:
                k = 'l' if t < .3 else 'L' if t < .66 else 'd' if t < .98 else 'D'
                if up < low + .1 and wide > 1:
                    k = 'L'                                 # the rim catches its own light
            else:
                k = 'x' if t < .62 else 'X'
            for sx, sy, r in spots[:2 if wide < 3 else 9]:
                if math.hypot((a - sx) / math.sqrt(1.15 - sx * sx), (up - sy) * bell * 2) < r * (1.2 if wide < 3 else 1):
                    k = '*' if lit else 'g'
            c.dot(x, y, k)
    # outline of the cap alone, both halves the same
    inside = c.px.copy()
    for y in range(h):
        for x in range(w):
            u, up = (x - cx) / rx, (yb - y) / ch
            low = -under * .45 / ch * math.sqrt(max(0, 1 - u * u))
            here = lambda a, b: abs((a - cx) / rx) <= 1 and -under * .45 / ch * math.sqrt(max(0, 1 - ((a - cx) / rx) ** 2)) <= (yb - b) / ch <= math.sqrt(max(0, 1 - abs((a - cx) / rx) ** 2.2))
            if here(x, y) and not all(here(a, b) for a, b in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))):
                c.dot(x, y, 'K')
    half = w // 2
    c.px[:, half:] = c.px[:, :half][:, ::-1]
    return c


SMALL = ['                ', '     KKKK       ', '   KKllLLKK     ', '  KlLL*LLLdK    ', '  KL*LLLL*dK    ', '  KdLLdddddK    ', '   KKNdNdKKKKK  ', '     KssK KlLdK ',
         '     KssK KL*LdK', '  KKKKsSK KddddK', ' KlLdKssK  KNNK ', ' KL*dKsSKK  Ks  ', '  KNKKssSKnNKsK ', '   s nKKKnNNKSK ', '   KnNNNNNnn KK ', '                ']


def small(lit=True):
    """1 x 1: three of them, as high as a shoe"""
    c = Canvas(16, 16, LIGHT)
    turn = {} if lit else {'l': 'x', 'L': 'x', 'd': 'X', '*': 'g', 's': 'X', 'S': 'G', 'N': 'G', 'n': ' '}
    return c.art(0, 0, [''.join(turn.get(k, k) for k in r) for r in SMALL])


def black_tree(slim=False):
    """32 x 48: a trunk as thick as a man is long, roots like knees; the crowns grow into one roof. `slim`: a taller one with two trunks"""
    c = Canvas(32, 48, WOOD)
    for y in range(40, 48):
        for x in range(32):
            if math.hypot((x - 16) / 15.5, (y - 43.5) / 4.4) < 1:
                c.dot(x, y, 'E')
    for mid, thick in (((15.5, 9),) if not slim else ((9, 4), (22, 4.6))):
        for y in range(18, 47):
            w = thick + max(0, y - 39) * .62
            a, b = round(mid - w), round(mid + w)
            for x in range(a, b + 1):
                t = (x - a) / (b - a)
                k = 'K' if x in (a, b) else 'o' if t < .24 else 'e' if t < .62 else 'b'
                if x % 5 == 1 and y % 9 < 6 and a + 1 < x < b - 1 or x % 5 == 3 and y % 9 in (5, 6, 7) and a + 1 < x < b - 1:
                    k = 'b' if t < .62 else 'K'
                c.dot(x, y, k)
    c.h_line(3, 28, 47, 'E')
    if not slim:
        for x in (6, 13, 20, 26):
            c.dot(x, 45, 'K').dot(x, 46, 'K')
    heap = [(16, 7, 7), (8, 11, 6.6), (24, 10, 6.8), (5.2, 19, 5), (26.8, 18, 5), (15, 17, 8), (9.5, 26, 5), (23, 26, 5.4), (16, 28, 5.6)] if not slim else \
        [(10, 8, 7.4), (22, 6, 6.4), (27, 13, 5.8), (4, 16, 5.4), (18, 16, 8), (8, 24, 7), (26, 23, 6), (17, 28, 5.6)]
    return c.paste(tufts(Canvas(32, 48, WOOD), heap, 'lLdD', 'K', (15, 12, 17)), 0, 0)


def great_trunk():
    """5 x 6: a tree so old that one walks round it: only its foot is seen, the rest goes up into the dark; an arch of roots with a black
    hollow where small lights could live"""
    w, h = 80, 96
    c = Canvas(w, h, WOOD)
    cx = 39.5
    for y in range(80, 96):
        for x in range(w):
            if math.hypot((x - cx) / 39, (y - 87) / 8.6) < 1:
                c.dot(x, y, 'E')
    for y in range(20, 92):
        v = 23 + max(0, y - 58) ** 1.45 * .085
        for x in range(w):
            r = (x - cx) / v
            if abs(r) > 1:
                continue
            t = (x - (cx - v)) / (2 * v)
            groove = (x * 1.0 + 2 * math.sin(y / 9)) % 9
            k = 'o' if t < .2 else 'e' if t < .62 else 'b'
            if groove < 1.3 and y % 23 > 3:
                k = 'K' if t > .5 else 'b'
            elif groove < 2.6:
                k = {'o': 'e', 'e': 'b', 'b': 'b'}[k]
            c.dot(x, y, 'K' if abs(r) > 1 - 1.2 / v else k)
    for x in range(w):                                       # the hollow
        for y in range(60, 91):
            d = ((x - cx) / 9) ** 2 + ((y - 79) / 15) ** 2
            if d < 1 or abs(x - cx) < 9 and y >= 79:
                c.dot(x, y, 'K' if d > .72 or y < 86 else 'E')
            elif d < 1.35:
                c.dot(x, y, 'o' if x < cx else 'e')
    for y in range(86, 92):                                  # gaps between the toes of the roots
        for x0 in (6, 19, 58, 71):
            for x in range(x0 - (y - 85) // 2, x0 + (y - 85) // 2 + 1):
                c.dot(x, y, 'E')
    crown = tufts(Canvas(w, h, WOOD), [(40, 9, 8.6), (26, 11, 9), (55, 11, 9), (13, 16, 9.5), (67, 16, 9.5), (9, 26, 7.5), (71, 26, 7.5), (40, 18, 10), (26, 21, 10), (55, 21, 10), (19, 32, 7), (61, 32, 7), (33, 31, 8), (48, 31, 8)], 'lLdD', 'K', (38, 14, 26))
    return c.paste(crown, 0, 0)


TREAD = ['KKKKKKKKKKKKKKKK', 'cccccccccccccccc', 'oocooooooocooooo', 'oooooooooooooooo', 'eeeeoeeeeeeeoeee', 'bbbbbbbbbbbbbbbb', 'KKKKKKKKKKKKKKKK', 'gGgggGGggggGggGg']


def log_steps(x, y, near):
    """steps up a bank, each a log laid across and held by two pegs"""
    v = y % 8
    if not near & 8 and x < 3 or not near & 2 and x > 12:
        e = x if x < 3 else 15 - x
        return 'K' if e == 2 or v == 6 else 'c' if v < 3 else 'e'
    return TREAD[v][x]
