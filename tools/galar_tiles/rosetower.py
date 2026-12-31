"""GalarRosetower: the court of the ROSE TOWER. Pink tiles between clipped hedges, the monorail's stop, a river behind stone quays, and a
tower of black glass and green steel whose every storey stands out over the one below."""
import math

from build import Layer
from canvas import Canvas
from galar import Galar, LEAF, way
from galar_fit import basin, fitted
from galar_houses import put
from galar_rail import bench
from galar_things import props, walls
from galar_wyndon import beam, monorail, monorail_stop, RAIL, roses, SEE
from grounds import cut_corner, depth

# line, black glass n m l j, green steel d g G, rose r R, white *, pink stone w W, light y Y
TOWER_COLOURS = '1c1a2a 2a2a3e 36384e 4a4e68 6c7494 1e4c44 3c8468 90dcac f48cb0 b84478 ffffff fce0e4 d8a0b0 fff0a8 e0b058'.split()
TOWER = {' ': 0, **dict(zip('KnmljdgGrR*wWyY', range(1, 16)))}
# pink tiles: light a, body b, joint c, dot d; the deeper band e f g; kerb k l m n
TILE_COLOURS = 'fadcde f4ccd0 e8b8c0 dca0ae e098ac cc7c94 ac607c fcf4ec dccccc a8949c 746474'.split()
TILE = {' ': 0, **dict(zip('abcdefgklmn', range(1, 12)))}


def kerb(x, y, near):
    if cut_corner(x, y, near, 2):
        return None
    d, _ = depth(x, y, near)
    return 'nklm'[d] if d < 4 else ''


def pink(x, y, near):
    """eight-sided tiles with a small one set between four"""
    k = kerb(x, y, near)
    if k or k is None:
        return k
    x, y = (x + 8) % 16, (y + 8) % 16
    q = abs(x - 7.5) + abs(y - 7.5)
    if q < 4:
        return 'd' if q < 3 else 'c'
    return 'c' if x == 7 and y != 7 or y == 7 else 'a' if x == 8 or y == 8 else 'b'


def band(x, y, near):
    """a band of deeper rose laid in the pink"""
    k = kerb(x, y, near)
    return k if k or k is None else 'g' if x % 8 == 7 or y % 8 == 7 else 'e' if x % 8 == 0 or y % 8 == 0 else 'f'


def rose(c, cx, cy, r, leaves=True):
    """the house's sign: a rose of round petals; letters of TOWER"""
    if leaves:
        for side in (-1, 1):
            for t in range(int(r * 1.0)):
                h = max(0, math.sin(math.pi * t / (r * 1.0))) * r * .36
                for q in range(int(-h), int(h) + 1):
                    c.dot(int(cx + side * (r * .7 + t)), int(cy + r * .55 + q + t * .1), 'G' if q < -h * .3 else 'g')
    for x in range(int(cx - r), int(cx + r) + 2):
        for y in range(int(cy - r), int(cy + r) + 2):
            dx, dy = x - cx, y - cy
            q, a = math.hypot(dx, dy), math.atan2(dy, dx)
            if q <= r:
                swirl = (a / (2 * math.pi) * 2 + q / r * 2.6) % 1                       # two arms wind out from the heart
                c.dot(x, y, 'K' if q > r - 1.2 else 'R' if swirl < .3 or q < 1.6 else '*' if swirl > .9 and dx + dy < 0 else 'r')
    return c


def glass(c, x0, y0, x1, y1):
    """storeys of black glass between green ribs, the sky in long slanting streaks; repeats in 32"""
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            v = y % 16
            s = (x + y) % 64
            c.dot(x, y, 'K' if v == 15 else 'd' if x % 16 == 0 else 'g' if x % 16 == 15 else 'l' if v == 0 else 'l' if 20 <= s < 32 else 'm' if 32 <= s < 36 or 12 <= s < 16 else 'n')
    return c


def black_tower():
    """ten wide and nineteen high; the door in 4,18"""
    c, k = Canvas(160, 304, TOWER), 80
    blocks = ((0, 32, 111), (8, 112, 191), (16, 192, 255))
    for x0, y0, y1 in blocks:
        glass(c, x0, y0, k, y1).v_line(x0, y0, y1, 'K').v_line(x0 + 1, y0, y1, 'G').v_line(x0 + 2, y0, y1, 'g').v_line(x0 + 3, y0, y1, 'd')
        c.box(x0, y1 - 7, k, y1, 'K', 'g').h_line(x0 + 1, k, y1 - 6, 'G').h_line(x0 + 1, k, y1 - 1, 'd')                       # the lip that stands out
        if y1 < 255:
            c.rect(x0 + 8, y1 + 1, k, y1 + 6, 'K')                                                                             # and its shadow
    for x, y in ((24, 130), (40, 130), (56, 162), (24, 194), (40, 226), (56, 226), (24, 178)):          # rooms where someone still works
        c.rect(x // 16 * 16 + 2, y // 16 * 16 + 3, x // 16 * 16 + 13, y // 16 * 16 + 12, 'y').h_line(x // 16 * 16 + 2, x // 16 * 16 + 13, y // 16 * 16 + 11, 'Y').h_line(x // 16 * 16 + 2, x // 16 * 16 + 13, y // 16 * 16 + 12, 'Y')
    for y in range(4, 32):                                                                                                    # the head: a roof like a closed bud
        half = 80 * math.sqrt(max(0, 1 - ((31 - y) / 30) ** 2)) ** .8
        for x in range(int(k - half), k):
            c.dot(x, y, 'K' if x - (k - half) < 1.5 or y == 31 else 'G' if x - (k - half) < 4 else 'd' if (k - x) % 16 == 0 else 'l' if (x + y) % 64 in range(20, 32) else 'm' if y < 12 else 'n')
    c.rect(k - 2, 0, k, 6, 'K').rect(k - 1, 1, k, 6, 'G')
    c.box(k - 8, 112, k, 255, 'K', 'l')                                                                                       # the lift's shaft of clear glass
    for y in range(112, 256):
        c.dot(k - 7, y, 'g').dot(k - 6, y, 'G')
        for x in range(k - 5, k):
            c.dot(x, y, 'g' if y % 16 == 15 else 'G' if y % 16 == 0 else 'l' if x < k - 2 else 'j')
    c.box(k - 6, 160, k, 178, 'K', 'y').h_line(k - 5, k, 161, '*').h_line(k - 5, k, 177, 'Y').h_line(k - 5, k, 176, 'Y')
    n = 303                                                                                                                  # the hall: pink stone and lit panes under a black roof
    c.box(4, 256, k, 263, 'K', 'g').h_line(5, k, 257, 'G').h_line(5, k, 262, 'd')
    c.box(8, 263, k, n, 'K', 'w').h_line(9, k, 264, 'W').h_line(9, k, 265, 'W')
    for x in (16, 36):
        c.box(x, 268, x + 15, 294, 'K', 'y').rect(x + 1, 269, x + 14, 271, '*').rect(x + 1, 288, x + 14, 293, 'Y').v_line(x + 7, 269, 293, 'g').v_line(x + 8, 269, 293, 'd')
    c.h_line(9, k, 298, 'W').rect(9, 299, k, n - 1, 'W')
    c.box(k - 22, 263, k, n, 'K', 'n').rect(k - 21, 264, k - 20, n, 'g').box(k - 18, 270, k, n, 'K', 'y').rect(k - 17, 271, k, 274, '*').v_line(k - 9, 271, n, 'G').v_line(k - 8, 271, n, 'g').rect(k - 17, 294, k, n - 1, 'Y').v_line(k, 270, n, 'K')
    c.mirror()
    rose(c, 79.5, 66, 25)
    return c.box(66, 264, 93, 268, 'K', 'r').h_line(67, 92, 265, '*')


def great_sign():
    """five wide and three high: a slab of black glass on pink stone with the rose and three bars of light"""
    c = Canvas(80, 48, TOWER)
    c.box(2, 38, 77, 47, 'K', 'w').rect(3, 43, 76, 46, 'W').box(6, 2, 73, 38, 'K', 'n').box(7, 3, 72, 37, 'g', 'n').h_line(7, 72, 3, 'G')
    for y in range(5, 36):
        for x in range(9, 71):
            if 40 <= x + y < 50 or 54 <= x + y < 58:
                c.dot(x, y, 'm')
    rose(c, 25, 19, 12, False)
    for i, y in enumerate((11, 18, 25)):
        c.rect(44, y, 65 - i * 4, y + 3, 'G' if i else 'r').h_line(44, 65 - i * 4, y + 3, 'g' if i else 'R')
    return c


def clipped(cone=False):
    """a bush cut to a ball, or to a point, in a tub of pink stone's height; letters of LEAF"""
    c = Canvas(16, 32, LEAF)
    for y in range(2, 25):
        half = (y - 1) * .31 if cone else math.sqrt(max(0, 7.4 ** 2 - (y - 15.5) ** 2))
        if not cone and y < 8:
            continue
        for x in range(16):
            d = x - 7.5
            if abs(d) <= half:
                q = d / max(half, 1) + (0 if cone else (y - 15.5) / 9)
                c.dot(x, y, 'D' if abs(d) > half - 1 or y == 24 else 'l' if q < -.55 and (x + y) % 3 else 'L' if q < .25 else 'd')
    return c.box(3, 23, 12, 31, 'K', 'o').h_line(4, 11, 24, 'e').v_line(10, 25, 30, 'e').v_line(11, 25, 30, 'b').v_line(4, 25, 30, '*')


def make(general):
    s = Galar('gTileset_GalarRosetower', {'rail': SEE['rail'], 'tower': TOWER_COLOURS, 'tile': TILE_COLOURS}, general, shared=('leaf', 'rock', 'water', 'town'))
    s.letters['.'] = {'name': 'lawn', 'fill': [s.metatile(s.grounds['lawn'], [0] * 4, 0)]}
    way(s, '#', 'pink tiles', pink, 'tile', TILE, joins='R')
    way(s, 'R', 'a band of deeper rose in the pink tiles', band, 'tile', TILE, joins='#')
    s.know('tiles', s.letters['#']['blob'])
    basin(s)
    walls(s, None, 'H', None)
    on = ('tiles',)
    put(s, 'ROSE TOWER', black_tower(), 'tower', (4, 18), 6, on)
    s.thing('great sign', [Layer(great_sign(), 'tower')], 1, grounds=('tiles', 'lawn'))
    for name, c in (('monorail', monorail()), ('monorail car', monorail(True)), ('monorail stop', monorail_stop())):
        s.thing(name, [Layer(c, 'rail')], 3, grounds=on)
    s.thing('clipped ball', [Layer(clipped(), 'leaf')], 1, grounds=('lawn', 'tiles'), on=True)
    s.thing('clipped cone', [Layer(clipped(True), 'leaf')], 1, grounds=('lawn', 'tiles'), on=True)
    s.thing('roses', [Layer(roses(), 'town')], 0, grounds=('lawn', 'tiles'), on=True)
    s.thing('bench', [Layer(bench(), 'town')], 0, grounds=on)
    props(s, ('street lamp',), grounds=('tiles',))
    fitted(s, 'beam over the river', [(beam(Canvas(32, 32, RAIL), 8), 'rail')], lambda x, y: 'water', note='on the river, every two tiles, its row 0 where the monorail has its row 1')
    return s, 'ROSE TOWER, the court.'
