"""GalarTunnel: the ROUTE 9 TUNNEL: a round road tunnel, tiled, every second lamp dead."""
import math

from build import Layer, Set
from canvas import Canvas
from galar_caves import far, lay, mix, RIM
from gymkit import ellipse, polygon
from grounds import letter

# K line; a b c asphalt light to dark, y the road's line; e f g kerb stone; h i j k the tiles, light to dark, m n the green band; r s the roof
TILES = '1c2028 6c727c 5c626c 4c525c dcd8c4 a8aca8 888c8c 646868 dcdcc8 c0c0ac 989c90 6c7470 5c9478 3c6c58 34383f'.split()
T = {' ': 0, **dict(zip('KabcyefghijkmnR', range(1, 16)))}
STEEL = '1c2028 ffffff e8f0f4 b8c4cc 8c9aa4 64707c 444e5c fff4b0 ffd860 d85840 943430 3c5470 5c7ca0 8cacc8 2c3c54'.split()
S_ = {' ': 0, **dict(zip('K*abcdeoOrRpqtP', range(1, 16)))}


def road(x, y, near=255, which=0):
    k = (x * 7 + y * 11 + (x * y) % 5) % 37
    return 'a' if k == which * 5 + 1 else 'c' if k in (9, 22 - which) else 'b'


def line(x, y, near):
    return 'y' if 6 <= y <= 9 and 1 <= x <= 14 and not (x, y) in ((1, 6), (14, 9), (5, 9), (6, 9), (10, 6)) else road(x, y)


def kerb(x, y, near):
    """the footway: slabs, a bright lip and a dark step towards the road"""
    if not near & 4 and y > 11:
        return 'e' if y == 12 else 'g' if y < 15 else 'K'
    if not near & 1 and y < 3:
        return 'K' if y == 0 else 'e'
    return 'g' if x == 15 or y == (0 if near & 1 else 3) else 'e' if x == 0 else 'f'


def wall(x, y, near):
    """white tiles four by eight that go dark and narrow where the wall bends over to the roof"""
    if not near & 1:                                    # the bend: rows of tiles that get thinner upwards
        rows = ((0, 2, 'KR'), (2, 4, 'Rk'), (4, 7, 'kR'), (7, 11, 'jk'), (11, 16, 'ij'))
        for n, (a, b, two) in enumerate(rows):
            if a <= y < b:
                return two[1] if y == b - 1 or (x + 4 * (n % 2)) % 8 == 7 else two[0]
    if not near & 4 and y > 7:                          # the foot: a green band, a dark skirting
        return 'n' if y in (8, 11) else 'm' if y < 11 else 'g' if y < 15 else 'K'
    r = y // 4
    return 'j' if y % 4 == 3 or (x + 4 * (r % 2)) % 8 == 7 else 'h' if y % 4 == 0 or (x + 4 * (r % 2)) % 8 == 0 else 'i' if (x // 8 + r) % 5 == 4 else 'h'


def dark(x, y, near):
    """the earth above and the wall one looks down on: nearly black, a pale rim where it stands before the road"""
    if not near & 1 and y < 5:
        return 'f' if y < 1 else 'e' if y < 3 else 'g' if y < 4 else 'K'
    if not near & 8 and x < 2 or not near & 2 and x > 13:
        return 'g' if x in (0, 15) else 'K'
    return 'R' if (x + y * 3) % 16 == 0 and y % 5 else 'K'


def puddle(x, y, near):
    d, side = far(x, y, near, 9)
    w = RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * .8
    if d < w:
        return None
    if d < w + 1.2:
        return 'P'
    return 't' if (x, y) in GLINT else 'q' if (x, y + 1) in GLINT or (x - 1, y) in GLINT or (x, y - 1) in GLINT else 'p'


GLINT = {(k, 5) for k in range(3, 9)} | {(k, 11) for k in range(10, 14)}


def lighter(colours, light, t):
    return [mix(c, light, t) for c in colours]


def light(s, wide=5):
    """what a lamp lights: the wall under it and a round pool on the footway and the road; five wide, seven high, walked on below the wall"""
    w = wide * 16
    walls, c = 4, Canvas(w, 7 * 16, T)
    for y in range(7 * 16):
        for x in range(w):
            u = abs(x - w / 2 + .5)
            row = y // 16
            if row < walls:
                if y < 14 or u > 16 + (y - 14) * .36 + (y < 16) * (y - 18):
                    continue
                k = wall(x % 16, y % 16, 255 & ~(1 if row == 0 else 0) & ~(4 if row == walls - 1 else 0))
            else:
                v = (y - 64) / 47
                if u > (34 + 5 * math.sin(math.pi * min(1, v * 1.6))) * math.sqrt(max(0, 1 - v ** 2.6)):
                    continue
                k = kerb(x % 16, y % 16, 255 - 4) if row == walls else road(x % 16, y % 16)
            c.dot(x, y, k)
    return c


def lamp(on=True):
    """a long lamp on two hooks: two wide, one high"""
    c = Canvas(32, 16, S_)
    for x in (6, 25):
        c.v_line(x, 0, 4, 'd').v_line(x + 1, 0, 4, 'K')
    c.box(2, 4, 29, 8, 'K', 'c').h_line(3, 28, 5, 'a')
    if on:
        return c.rect(4, 9, 27, 11, 'o').h_line(5, 26, 10, '*').h_line(5, 26, 12, 'O').v_line(3, 9, 11, 'K').v_line(28, 9, 11, 'K')
    return c.rect(4, 9, 27, 11, 'e').h_line(4, 16, 12, 'K').h_line(20, 27, 12, 'K').rect(17, 9, 20, 11, 0).dot(16, 11, 0).dot(21, 9, 0).h_line(5, 14, 10, 'd').v_line(3, 9, 11, 'K').v_line(28, 9, 11, 'K')


def arch(w=80, h=64, what='day'):
    """a round mouth in the wall: five wide and four high; three tiles of its foot are the way out"""
    c = Canvas(w, h, S_)
    cx, cy = (w - 1) / 2, 33
    d = lambda x, y: 34 - (math.hypot(x - cx, (y - cy) * 1.06) if y < cy else abs(x - cx))
    ring = lambda x, y: int((math.degrees(math.atan2(cy - y, x - cx)) if y < cy else (y - cy) * 1.7) // 12) % 2

    def colour(x, y):
        k = d(x, y)
        if k < 1 or 7 <= k < 8:
            return 'K'
        if k < 7:                                       # the ring of cut stones
            return ('b' if k < 3 else 'c') if ring(x, y) else ('a' if k < 3 else 'b')
        if what == 'day':
            return 'c' if k < 9 else 't' if y < 26 else 'a' if y < 44 else '*'
        if what == 'open':                              # the steel hangs rolled up under the arch
            return 'd' if y < 14 and y % 3 else 'K' if y < 17 else 'O' if y in (17, 18) and (x + y) // 4 % 2 else 'K' if y < 20 else 'c' if k < 9 else 't' if y < 32 else 'a' if y < 48 else '*'
        if y > 58:
            return 'O' if (x + y) // 5 % 2 else 'K'
        return ('b' if x < cx - 12 else 'c') if y % 5 == 1 else 'd' if y % 5 in (2, 3) else 'e' if y % 5 == 4 else 'K'
    c.fill(lambda x, y: d(x, y) >= 0, colour)
    if what == 'shut':
        c.box(33, 50, 46, 54, 'K', 'e').h_line(34, 45, 51, 'c')
        for x, y, v in ((20, 40, 'r'), (56, 30, 'p')):       # chalk and paint left by somebody's band
            for k in range(9):
                c.dot(x + k, y + (0, 1, 3, 4, 3, 1, 0, 1, 3)[k], v).dot(x + k, y + 1 + (0, 1, 3, 4, 3, 1, 0, 1, 3)[k], v)
    return c


def rib():
    """a rib of the vault: one wide, four high; its top leans over to the roof"""
    c = Canvas(16, 64, S_)
    for y in range(64):
        c.dot(2, y, 'K').dot(13, y, 'K').h_line(3, 12, y, 'd' if y < 5 else 'c').dot(3, y, 'c' if y < 5 else 'a').dot(4, y, 'b' if y > 4 else 'd').dot(12, y, 'e').dot(11, y, 'd')
    for y in (6, 24, 42):
        c.h_line(3, 12, y, 'e').h_line(3, 11, y + 1, 'a')
    return c.rect(1, 57, 14, 63, 'd').h_line(1, 14, 56, 'K').h_line(1, 14, 57, 'b').v_line(0, 57, 63, 'K').v_line(15, 57, 63, 'K')


def daylight(s, flip):
    """the open end of the road: day falls in over the footways and the road, three wide and seven high, in three steps"""
    a, b = Canvas(48, 112, T), Canvas(48, 112, S_)
    for y in range(112):
        for x in range(48):
            u, v = 47 - x if flip else x, abs(y - 55.5) / 55.5
            row, edge = y // 16, 8 * math.cos(v * 1.45)
            if u < 5 + edge:
                b.dot(x, y, '*' if u < 1 + edge * .7 else 'a')
            if u < 32 + edge * 1.8 - 6 * v:
                near = 255 - 4 if row == 0 else 255 - 1 if row == 6 else 255
                a.dot(x, y, kerb(x % 16, y % 16, near) if row in (0, 6) else line(x % 16, y % 16, 0) if row == 3 else road(x % 16, y % 16))
    return a, b


def cabinet():
    """an emergency telephone in a niche: one wide, two high"""
    c = Canvas(16, 32, S_)
    c.box(2, 6, 13, 27, 'K', 'r').v_line(3, 7, 26, 'R').rect(4, 7, 12, 8, 'R').box(4, 10, 11, 19, 'K', 'a').rect(6, 12, 7, 17, 'e').rect(8, 12, 9, 13, 'd').dot(9, 15, 'c').dot(9, 17, 'c')
    return c.h_line(5, 10, 23, '*').h_line(5, 10, 25, '*')


def cone():
    return Canvas(16, 16, S_).art(2, 1, ['    KKK     ', '    KrK     ', '   KrrRK    ', '   K**bK    ', '   KrrRK    ', '  KrrrRRK   ', '  K***bbK   ', '  KrrrRRK   ', ' KrrrrRRRK  ', 'KKKKKKKKKKK ', 'KrrrrrRRRRK ', 'KKKKKKKKKKK '])


def make(general):
    s = Set('gTileset_GalarTunnel', {'tile': TILES, 'lit': lighter(TILES, 'fff0b8', .42), 'steel': STEEL}, general)
    a = s.letters
    one = lambda draw: s.ground_tile([Layer(Canvas(16, 16, T).fill(lambda x, y: True, draw), 'tile')], 0, None)
    a['.'] = {'name': 'asphalt', 'fill': [one(lambda x, y, k=k: road(x, y, 255, k)) for k in (0, 1, 2)]}
    a['-'] = {'name': 'the broken line in the middle of the road, one row', 'fill': [one(lambda x, y: line(x, y, 0))]}
    s.grounds['road'] = s.meta[a['.']['fill'][0] - 512][:4]
    a['k'] = letter(s, 'footway along the wall, one row or two', 'tile', T, kerb, 0, None, joins='WM')
    a['W'] = letter(s, 'tiled wall, four rows high', 'tile', T, wall, 0, None, solid=True)
    a['M'] = letter(s, 'the dark above the wall and below the road', 'tile', T, dark, 0, None, solid=True, joins='W')
    a['y'] = letter(s, 'a puddle, walked on', 'steel', S_, puddle, 0, 'road')
    s.table = {'border': [[a['M']['blob'][4]] * 2] * 2}
    s.grounds.update({'top': s.meta[a['W']['blob'][1] - 512][:4], 'mid': s.meta[a['W']['blob'][4] - 512][:4], 'foot': s.meta[a['W']['blob'][7] - 512][:4], 'line': s.meta[a['-']['fill'][0] - 512][:4], 'kerb low': s.meta[a['k']['blob'][1] - 512][:4], 'kerb': s.meta[a['k']['blob'][7] - 512][:4]})
    wall_rows = ['top', 'mid', 'mid', 'foot']
    for name, c in (('lamp', lamp()), ('dead lamp', lamp(False))):
        lay(s, name, Layer(c, 'steel'), ['mid'], on='W', note='on the second row of the wall')
    lit = [Layer(light(s), 'lit')]
    over = Canvas(80, 112, S_).paste(lamp(), 24, 16)
    lay(s, 'lamp and its light', [lit[0], Layer(over, 'steel')], wall_rows + ['kerb', 'road', 'road'], [[1] * 5] * 4 + [[0] * 5] * 3, on='W',
        note='its four upper rows on the wall, then one of footway and two of road')
    for name, what in (('tunnel mouth', 'day'), ('shutter', 'shut'), ('shutter open', 'open')):
        solid = [[1] * 5] * 3 + [[1, 1, 1, 1, 1] if what == 'shut' else [1, 0, 0, 0, 1]]
        lay(s, name, Layer(arch(what=what), 'steel'), wall_rows, solid, on='W', behaviour=None if what == 'shut' else {(x, 3): 0x60 for x in (1, 2, 3)},
            note=None if what == 'shut' else 'its foot, three wide, is the way out')
        if what != 'shut':
            s.things[name]['warp'] = [2, 3]
    lay(s, 'telephone', Layer(cabinet(), 'steel'), ['mid', 'foot'], on='W')
    lay(s, 'rib', Layer(rib(), 'steel'), wall_rows, on='W', note='one every eight or ten tiles, from the top row of the wall to its foot')
    for name, flip in (('daylight from the W', False), ('daylight from the E', True)):
        pic, bright = daylight(s, flip)
        ground = ['kerb'] + ['road'] * 5 + ['kerb low']
        ground[3] = 'line'
        lay(s, name, [Layer(pic, 'lit'), Layer(bright, 'steel')], ground, [[0] * 3] * 7, on='W', note='the open end of the road, at the edge of the map: footway to footway, seven high')
    s.thing('traffic cone', [Layer(cone(), 'steel')], 0, grounds=('road',), on=True)
    return s, NOTE


NOTE = ('A road tunnel that runs from W to E. From N to S: M dark, W the tiled wall (exactly four rows), k footway (one row), . asphalt, - one row of broken line, . asphalt, k, M. y a puddle. '
        '"lamp and its light" 5x7 starts on the wall\'s top row; set it and the dead lamp by turns. Mouths and the shutter 5x4 stand in the wall.')
