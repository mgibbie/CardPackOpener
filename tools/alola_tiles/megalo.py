"""AlolaMegalo: Ultra Megalopolis, a black city hung in the night: a road of light, slim towers, and one huge tower full of light."""
import math

from build import Layer
from canvas import Canvas
from grounds import depth, letter
from gymkit import ellipse, even, line
from worlds import earth, holes, lay_sky, leaves, RIFT, stone, world

NIGHT = '0c1020 161c34 1e2644 303c68 4c6098 ffffff d8f0ff 98d0fc 5c98f0 3c60c8 8c5ce8 5434a0 d0a8ff 10122c 1c1a48'.split()
N = {' ': 0, 'K': 1, 'd': 2, 'D': 3, 'l': 4, 'L': 5, '*': 6, 'a': 7, 'b': 8, 'c': 9, 'e': 10, 'v': 11, 'V': 12, 'p': 13, 's': 14, 'S': 15}
NEON = '0c0e1c 1a1e34 2a3050 40487a 6874ac 9ca8d4 ffffff d8f4ff 90dcff 48a8f8 2c64d0 f0c8ff b878f8 7844d0 482890'.split()
T = {' ': 0, 'K': 1, 'k': 2, 'g': 3, 'h': 4, 'H': 5, 'm': 6, '*': 7, 'a': 8, 'b': 9, 'c': 10, 'e': 11, 'p': 12, 'v': 13, 'V': 14, 'W': 15}


def black_slabs(x, y):
    x, y = x % 16, y % 16
    return 'K' if x == 15 or y == 15 else 'l' if (x == 0 or y == 0) and x + y < 9 else 'D' if (x + y) % 32 < 22 else 'd'


def road(x, y, near):
    """the road of light"""
    d, _ = depth(x, y, near)
    if d < 4:
        return 'Ke*c'[d]
    x, y = x % 16, y % 16
    return 'c' if y == 15 or (x == 15 and y % 4 < 2) else 'a' if (x, y) in ((2, 2), (3, 2), (2, 3), (10, 10), (11, 10), (10, 11)) else 'b'


def plaza(x, y, near):
    """a place a hand higher, its rim a violet light"""
    d, side = depth(x, y, near)
    if d < 3:
        return 'KVp'[d]
    x, y = x % 16, y % 16
    return 'd' if x % 8 == 7 or y % 8 == 7 else 'L' if x % 8 == 0 and y % 8 == 0 else 'l'


def strip(x, y, near):
    """a line of violet light let into the ground, one tile wide"""
    on = [d for b, d in ((1, (0, -1)), (2, (1, 0)), (4, (0, 1)), (8, (-1, 0))) if near & b]
    u, v = x - 7.5, y - 7.5
    straight = len(on) == 2 and on[0][0] + on[1][0] == 0 == on[0][1] + on[1][1]
    d = 99 if straight else max(abs(u), abs(v)) - 1 if len(on) != 2 else max(abs(u), abs(v))
    for dx, dy in on:
        if u * dx + v * dy >= -1:
            d = min(d, abs(u * dy) + abs(v * dx))
    return 'p' if d < 1 else 'v' if d < 2 else 'V' if d < 3 else None


def night(x, y, near):
    """the night round the city: far lights above, the thick edge of the city's floor where ground lies north of it"""
    if not near & 1 and y < 9:
        return 'L' if y == 0 else 'l' if y < 3 else 'v' if y == 4 and x % 16 not in (0, 15) else 'V' if y == 5 and x % 16 not in (0, 15) else 'd' if y < 8 else 'K'
    if not near & 4 and y > 12:
        return 'S' if y == 13 else 'l' if y == 14 else 'L'
    if not near & 8 and x < 2 or not near & 2 and x > 13:
        return 'l' if x in (0, 15) else 'K'
    x, y = x % 16, y % 16
    if (x, y) in ((3, 4), (12, 10)):
        return 'e'
    return 'l' if (x, y) in ((9, 2), (5, 13)) else 'S' if (x * 3 + y * 5) % 16 < 2 and y % 4 == 0 else 's'


def shell(c, cx, y0, y1, half, glow, bands=16, off=0):
    """a round black tower: half(y) its half width; glow: letters from its middle outwards, that shine between the ribs"""
    for y in range(y0, y1 + 1):
        h = half(y)
        for x in range(math.floor(cx - h), math.ceil(cx + h) + 1):
            u = (x + 0 - cx) / h
            if abs(u) > 1:
                continue
            a = math.asin(max(-1, min(1, u))) / math.pi + .5          # round it goes from 0 to 1
            r = abs(a - .5) * 2
            k = (y + off + round(5 * r * r)) % bands
            ribs = len(glow)
            f = r * (ribs - .5) + .5
            f, i = f % 1, int(f)
            v = 'K' if h - abs(x - cx) < 1 or f < .16 else 'k' if f < .28 or k < 2 else 'g' if k == 2 else glow[min(i, ribs - 1)][min(2, int(abs(f - .64) * 6))]
            c.dot(x, y, v)
    return c


def great_tower():
    """nine wide and seventeen high: a trunk of light behind black ribs, a crown of claws that holds a star, a high arch to walk in"""
    c = Canvas(144, 272, T)
    cx = 71.5

    def half(y):
        if y < 104:                                     # the head swells and closes again
            t = (y - 34) / 70
            return 17 + 26 * math.sin(math.pi * min(1, max(0, t))) ** .8
        t = (y - 104) / 160
        return 17 + 9 * t + 40 * t ** 4.2
    for k, r in enumerate((26, 21)):                    # the star's glow
        for a in range(0, 360, 15 if k else 30):
            x, y = cx + r * math.cos(math.radians(a)), 26 + r * math.sin(math.radians(a))
            if y < 40:
                c.dot(round(x), round(y), 'c' if k else 'e')
    shell(c, cx, 34, 262, half, ('*ab', 'abc', 'bce', 'vVW'))
    for y in (100, 103):                                # rings where head and trunk meet
        h = half(y) + 7
        ellipse(c, cx, y + 3, h, 5, lambda dx, dy, d: 'K' if d > .93 else 'm' if dy < -2 else 'h' if dy < 1 else 'g')
    c.h_line(round(cx - 18), round(cx + 18), 107, 'b')
    for s in (-1, 1):                                   # claws
        for n, x0 in ((25, 28), (13, 14)):
            pts = [(cx + s * x0, 50), (cx + s * (x0 + 5), 34), (cx + s * n, 14 if n > 20 else 10), (cx + s * (n - 6), 2 if n > 20 else 4)]
            for r, v in ((3.4, 'K'), (2.2, 'h'), (.8, 'm')):
                for k, (a, b) in enumerate(zip(pts, pts[1:])):
                    line(c, *a, *b, max(.4, r - k * .5), v)
    ellipse(c, cx, 26, 13, 13, lambda dx, dy, d: '*' if d < .62 else 'a' if d < .82 else 'b')
    for y in (226, 244):                                # steps of its foot
        h = half(y) + 5
        ellipse(c, cx, y + 4, h, 7, lambda dx, dy, d: None if dy < -1 else 'K' if d > .95 else 'm' if dy < 1 else 'h' if dy < 3 else 'g')
    c.rect(4, 262, 139, 271, 'g').h_line(4, 139, 261, 'K').h_line(4, 139, 262, 'm').h_line(4, 139, 263, 'H').h_line(4, 139, 267, 'c').h_line(4, 139, 271, 'K').v_line(3, 262, 271, 'K').v_line(140, 262, 271, 'K')
    ellipse(c, cx, 236, 20, 24, lambda dx, dy, d: 'K' if d > .93 else 'm' if d > .84 else 'g' if d > .78 else 'c' if d > .7 else 'b' if d > .58 else 'a' if d > .4 else '*')
    c.rect(52, 236, 91, 271, 'K').rect(54, 236, 89, 271, 'm').rect(56, 236, 87, 271, 'g').rect(58, 236, 85, 271, 'c').rect(60, 236, 83, 271, 'b').rect(63, 236, 80, 271, 'a').rect(66, 236, 77, 271, '*')
    return even(c)


def slim(w, h, glow, top, foot=None, off=0):
    """a slim tower: w and h in tiles; top: how its head is shaped"""
    c = Canvas(w * 16, h * 16, T)
    cx, y1 = w * 8 - .5, h * 16 - 1

    def half(y):
        full = w * 8 - (3 if w > 2 else 4)
        base = 3 if y > y1 - 6 else 0
        if top == 'spire':
            return min(full - 4, 1.2 + (y - 2) * .11 if y < 40 else 5.5 + (y - 40) * .5) + base if y < 60 else full - 4 + base
        if top == 'bulb':
            return max(6 + (full - 7) * math.sin(math.pi * min(1, max(0, (y - 6) / 42))) if y < 48 else 0, full - 8 if y > 34 else 0) + base
        return (full - 2) * math.sqrt(max(.02, 1 - max(0, (26 - y) / 25) ** 2)) + base
    shell(c, cx, 1, y1, half, glow, 16, off)
    if top == 'bulb':
        for y in (44,):
            ellipse(c, cx, y, w * 8 - 2, 4, lambda dx, dy, d: 'K' if d > .9 else 'm' if dy < -1 else 'h')
    if top == 'spire':
        c.rect(int(cx), 0, int(cx) + 1, 2, 'p')
        ellipse(c, cx, 38, w * 8 - 4, 4, lambda dx, dy, d: 'K' if d > .9 else 'p' if dy < -1 else 'V')
    return even(c)


DIMMER = {'*': 'a', 'a': 'b', 'b': 'c', 'c': 'e', 'e': 'W', 'p': 'v', 'v': 'V', 'V': 'W', 'W': 'k', 'm': 'H', 'H': 'h', 'h': 'g', 'g': 'k', 'k': 'K', 'K': 'K'}
BAYER = (0, 8, 2, 10), (12, 4, 14, 6), (3, 11, 1, 9), (15, 7, 13, 5)


def drowned(w, h, *a, **kv):
    """the same tower without its foot: for three tiles it sinks into the dark, dot by dot, and its last dots are the night's own"""
    c = slim(w, h, *a, **kv)
    names = {v: k for k, v in T.items()}
    c.px[-8:] = c.px[-24:-16]
    for y in range(c.h - 48, c.h):
        deep = (y - c.h + 49) / 48 * 7.4
        for x in range(c.w):
            v = names[int(c.px[y, x])]
            n = int(deep + BAYER[y % 4][x % 4] / 16)
            for _ in range(min(6, n)):
                v = DIMMER.get(v, v)
            c.dot(x, y, ' ' if n > 6 else v)
    return c


def lit_slabs(which):
    """a slab of the black floor with light in its joints: along its foot, up its side, or both and a small lamp where they meet"""
    def colour(x, y):
        v = black_slabs(x, y)
        x, y = x % 16, y % 16
        if which & 1 and y == 15 or which & 2 and x == 15:
            k = x if y == 15 else y
            return '*' if which == 3 and x > 13 and y > 13 else 'c' if 3 < k < 12 or which == 3 and k > 11 else 'V'
        if which == 3 and x > 12 and y > 12:
            return 'b'
        return 'l' if which & 1 and y == 14 and 3 < x < 12 or which & 2 and x == 14 and 3 < y < 12 else v
    return colour


def dome():
    """a round house, five wide and four high; its door shines and does not open"""
    c = Canvas(80, 64, T)
    cx = 39.5
    ellipse(c, cx, 34, 38, 33, lambda dx, dy, d: 'K' if d > .97 else 'm' if d > .93 and dy < -8 else 'g' if d > .9 else 'k')
    for k, (r, v) in enumerate(((.8, 'cbe'), (.5, 'vpV'))):              # slits of light
        for x in range(80):
            for y in range(4, 40):
                d = math.hypot((x - cx) / 38, (y - 38) / 36)
                if abs(d - r) < .045 and (abs(math.degrees(math.atan2(x - cx, 38 - y))) % 30) > 4:
                    c.dot(x, y, v[1] if d < r else v[0] if d < r + .03 else v[2])
    c.rect(2, 40, 77, 62, 'K').rect(3, 41, 76, 61, 'k').h_line(3, 76, 41, 'm').h_line(3, 76, 42, 'h').h_line(3, 76, 59, 'c').h_line(3, 76, 60, 'e')
    for x in (8, 20):
        c.box(x, 46, x + 8, 55, 'K', 'c').rect(x + 1, 47, x + 7, 49, 'b').h_line(x + 1, x + 3, 47, '*')
    c.box(31, 40, 48, 63, 'K', 'h').rect(33, 42, 46, 63, 'V').rect(34, 43, 45, 63, 'v').rect(36, 45, 43, 63, 'p').v_line(39, 45, 63, 'V').v_line(40, 45, 63, 'V').h_line(32, 47, 41, 'm')
    return even(c)


def lamp():
    c = Canvas(16, 32, T)
    c.rect(6, 12, 9, 29, 'K').v_line(7, 12, 28, 'H').v_line(8, 12, 28, 'g').rect(4, 28, 11, 30, 'K').h_line(5, 10, 28, 'm').h_line(5, 10, 29, 'g')
    ellipse(c, 7.5, 7, 6.6, 6.6, lambda dx, dy, d: 'K' if d > .88 else '*' if d < .45 else 'a' if d < .65 else 'b')
    return c


def screen():
    """a pane of light on a foot, two wide and two high"""
    c = Canvas(32, 32, T)
    c.box(1, 2, 30, 23, 'K', 'W').box(2, 3, 29, 22, 'v', 'W').h_line(3, 28, 4, 'p')
    c.art(5, 7, ['  ppp   ppppppp   pp', ' p   p        p   pp', ' p p p  ppp  p  p   ', ' p   p     pp   ppp ', '  ppp   ppp     p   ', '                    ', 'vvvvvvvvvvv  vvvvvv ', '                    ', 'vvvvvv  vvvvvvvvv   ', '                    ', 'cccccccccccc  bb  bb', 'cccccccccccc  bb  bb'])
    c.rect(13, 24, 18, 30, 'K').v_line(14, 24, 29, 'H').rect(15, 24, 17, 29, 'g').rect(9, 29, 22, 31, 'K').h_line(10, 21, 29, 'm')
    return c


def far(wide=8):
    """the rest of the city, far off: spires with rows of lights"""
    c = Canvas(wide * 16, 64, N)
    for n, (x, w, h) in enumerate(((2, 9, 26), (14, 13, 42), (30, 8, 20), (40, 15, 54), (58, 10, 30), (70, 7, 46), (79, 14, 24), (95, 11, 58), (108, 9, 32), (118, 9, 18))):
        for i in range(w):
            top = 62 - h + round(abs(i - (w - 1) / 2) ** 1.6 * .8)
            c.v_line(x + i, top, 63, 'K' if i in (0, w - 1) else 'd')
        for y in range(68 - h, 61, 4):
            for i in range(2, w - 2, 2):
                if (i * 3 + y + n) % 5 < 3:
                    c.dot(x + i, y, 'v' if n % 3 == 1 else 'c' if (y + i) % 3 else 'b')
        c.v_line(x + w // 2, 58 - h, 62 - h, 'e').dot(x + w // 2, 57 - h, 'p')
    return c


def rise(s, name, c, sky_rows, over=0, **kv):
    """a tower that stands at the far edge: its upper `sky_rows` before the night"""
    w, h = c.w // 16, c.h // 16
    ids = [[s.cell([Layer(c, 'neon')], x, y, s.grounds['sky' if y < sky_rows - 1 else 'skyline' if y == sky_rows - 1 else 'lawn'], False, 0x60 if kv.get('door') == [x, y] else 0) for x in range(w)] for y in range(h)]
    s.things[name] = {'ids': ids, 'solid': [[int(i is not None) for i in r] for r in ids], **kv}
    s.used[name] = '%dx%d' % (w, h)


def make(general):
    g = '1e2644 161c34 0c1020'
    s = world('Megalo', general, leaves('8c5ce8 5434a0 303c68 161c34', g, '303c68'), stone('6874ac 40487a 303c68 2a3050 1e2644 161c34 0c1020', g), None, earth('4c6098 303c68 1e2644 161c34', g),
              {'night': NIGHT, 'neon': NEON, 'rift': RIFT}, letters=('.',))
    a = s.letters
    ground = s.ground_tile([Layer(Canvas(16, 16, N).fill(lambda x, y: True, black_slabs), 'night')], 0, None)
    lit = [s.ground_tile([Layer(Canvas(16, 16, N).fill(lambda x, y: True, lit_slabs(n)), 'night')], 0, None) for n in (1, 2, 3)]
    pattern = [[ground] * 11 for _ in range(9)]
    for x, y, n in ((2, 1, 0), (3, 1, 2), (3, 0, 1), (8, 5, 2), (8, 4, 1), (5, 7, 0), (10, 2, 0)):
        pattern[y][x] = lit[n]
    a['.'] = {'name': 'the black floor of the city, here and there light in its joints', 'carpet': pattern}
    s.grounds['lawn'] = s.meta[ground - 512][:4]
    a['r'] = letter(s, 'the road of light', 'night', N, road, joins='l')
    a['#'] = letter(s, 'a place with a violet rim, walked on', 'night', N, plaza, joins='rl')
    a['l'] = letter(s, 'a line of violet light in the floor, one tile wide', 'night', N, strip, thin=True, joins='r')
    a['k'] = letter(s, 'the night round the city, solid', 'night', N, night, ground=None, solid=True)
    s.know('road', a['r']['blob'])
    s.know('paving', a['#']['blob'])
    s.know('sky', a['k']['blob'])
    s.grounds['skyline'] = s.meta[a['k']['blob'][7] - 512][:4]
    s.table['border'] = [[a['k']['blob'][4]] * 2] * 2
    lay_sky(s, 'far city', far(), 'night')
    rise(s, 'great tower', great_tower(), 12, door=[4, 16], note='its upper twelve rows stand on k, the lowest five on the ground; the arch is the way in')
    for n, how, over in (('slim tower', (3, 9, ('abc', 'hgk', 'ceW'), 'round'), 2), ('slim violet tower', (2, 8, ('pvV', 'gkk'), 'spire'), 2), ('bulb tower', (4, 8, ('hgk', 'pvV', 'gkk'), 'bulb'), 2)):
        s.thing(n, [Layer(slim(*how), 'neon')], over, note='all of it over the black floor; before the night stands the other one')
        c = drowned(*how)
        t = [[s.cell([Layer(c, 'neon')], x, y, s.grounds['sky'], False, 0) for x in range(c.w // 16)] for y in range(c.h // 16)]
        s.things[n + ' in the night'] = {'ids': t, 'solid': [[1] * len(r) for r in t], 'note': 'stands on k alone: it rises out of the depth beside the city; let the feet of those that stand near each other end on one row'}
    s.thing('round house', [Layer(dome(), 'neon')], 2, note='its door is light only')
    s.thing('lamp', [Layer(lamp(), 'neon')], 1, on=True, grounds=('lawn', 'paving'))
    s.thing('screen', [Layer(screen(), 'neon')], 1, on=True, grounds=('lawn', 'paving'))
    holes(s, ('lawn', 'road'))
    return s, NOTE


NOTE = 'The city without a sun. . is its black floor, r the road of light, # a place with a violet rim, l one violet line, k the night (solid). "great tower" 9x17: its upper twelve rows on k, the lowest five on the ground, door [4, 16]. "far city" 8x4 on the lowest row of k. The other towers come twice: the plain ones stand on the floor alone and must not stick up over k, those "in the night" on k alone. Where a lamp or a ring stands on the road, make the road five wide.'
