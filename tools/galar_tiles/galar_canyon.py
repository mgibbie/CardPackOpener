"""The red canyon of ROUTE 6 and STOW-ON-SIDE: its colours, ladders on the rock, and DIGLETT carved as tall as houses."""
import math

from canvas import Canvas
from galar import DRY, letter, ROCK, TOWN, tread
from galar_ruins import RUIN
from galar_stones import shaded, stone_colours
from grounds import E as EAST, N, S, W as WEST
from gymkit import ellipse

# pale dry earth, sparse golden grass, rock from orange to deep red; the greys of the rock's palette stay for steps and steel
EARTH = 'f4dca8 e6c48c cc9c68 9c6c48'.split()
RED = 'fcd0a0 f0a870 d8804c b86038 94442e 6c2e28'.split()
CANYON = {'lawn': EARTH, 'leaf': {1: 'f0dc78', 2: 'ccac48', 3: '94803c', 4: '5c4c30', 5: 'c89468', 6: 'a06c48', 7: '784c38', 8: '442c2c'},
          'rock': {1: 'f4f0ec', 2: 'd4d0d0', 3: 'b0acb0', 4: '8a8690', 5: '646270', 8: '40282c', **{9 + i: v for i, v in enumerate(RED)}},
          'way': {1: 'd89870', 2: 'c48058', 3: 'a46444', 4: '7c4838'}, 'wall': {7: 'c8b47c', 8: '9c8654'}, 'fir': DRY['fir']}
RED_STONE = ['40242a', *RED[:1], 'f4b47c', 'dc8c54', 'bc683c', '964832', '6c3230', 'd0b850', 'a48c40', '70602e', EARTH[2], EARTH[3], 'b48c60', '86603f', '583c30']


def ladder(x, y, near):
    """one tile wide: steel rungs bolted to the rock"""
    top = not near & N
    if top and y < 3:
        return None if not 2 <= x <= 13 else 'K' if y == 0 and x not in (3, 12) or x in (5, 10) or x in (2, 13) else 'w' if x in (3, 11) else 's' if x in (4, 12) else None
    if x in (2, 5, 10, 13):
        return 'K'
    if x in (3, 11):
        return 'w'
    if x in (4, 12):
        return 'u' if y % 8 == 7 else 't'
    if 5 < x < 10:
        k = y % 4
        return 'w' if k == 1 else 't' if k == 2 else 'K' if k == 3 else 'e'
    if not near & S and y > 13:
        return 'f'
    return 'd' if (y + x) % 7 else 'e'


def climbs(s):
    """`S` in a rock face: one tile wide it is a ladder of steel, wider it is steps"""
    def draw(x, y, near):
        return ladder(x, y, near) if not near & (EAST | WEST) else tread(x, y, near)
    s.letters['S'] = letter(s, 'ladder where one tile wide, else steps in the rock', 'rock', ROCK, draw, level=0, ground=None)


def mole(wide=5, high=6):
    """a mole of stone as tall as a house, worn by a thousand years of wind: a round head, two deep eyes, a nose one could sit on, layers of
    rock round its body, rubble where it comes out of the ground"""
    w, h = wide * 16, high * 16
    c = Canvas(w, h, RUIN)
    cx, rx = w / 2 - .5, w * .36
    top, dome, foot = 4, rx * 1.02, h - 12
    half = lambda y: rx * math.sqrt(max(0, 1 - ((top + dome - y) / dome) ** 2)) if y < top + dome else rx
    for y in range(top, foot + 1):
        v = half(y)
        for x in range(w):
            if abs(x - cx) > v:
                continue
            t = (x - cx) / rx - (max(0, top + dome - y) / dome) * .34
            k = 2 if t < -.72 else 1 if t < -.42 else 2 if t < .1 else 3 if t < .5 else 4 if t < .8 else 5
            if y > top + dome:
                band = (y - int(top + dome)) % 16
                k = min(6, k + 2) if band == 9 else max(1, k - 1) if band == 10 else k
            c.dot(x, y, str(k))
    ey = round(top + dome * .8)
    for s_ in (-1, 1):                                                                  # eyes: hollows with a lit lower lip
        ex = cx + s_ * rx * .36
        ellipse(c, ex, ey + 1, 3.2, 6.6, '2'), ellipse(c, ex, ey, 2.8, 6, 'K'), ellipse(c, ex - .6, ey - 2.4, 1, 1.4, '3')
    ny = ey + round(rx * .44)
    ellipse(c, cx, ny + 1.6, rx * .4, rx * .25, '6'), ellipse(c, cx, ny, rx * .38, rx * .23, '5'), ellipse(c, cx - 1, ny - 1.2, rx * .32, rx * .16, '4'), ellipse(c, cx - rx * .12, ny - rx * .1, rx * .14, rx * .06, '2')
    if wide > 4:                                                                        # cracks, a chip out of its head
        for run in (((22, 57), (25, 61), (23, 66), (27, 71)), ((56, 71), (53, 75), (55, 80)), ((30, 6), (33, 11), (31, 15), (35, 19))):
            for (x0, y0), (x1, y1) in zip(run, run[1:]):
                for i in range(6):
                    x, y = round(x0 + (x1 - x0) * i / 5), round(y0 + (y1 - y0) * i / 5)
                    c.dot(x, y, '6').dot(x + 1, y, '1')
    c.outline('K', inside=False)
    out = shaded(c, wide, high, cx + 2, foot + 3, rx + 5, 6)
    for i in range(7):                                                                  # rubble
        x = cx - rx - 1 + i * (rx * 2 + 2) / 6
        y = foot + 2 + (1.6 if 0 < i < 6 else 0) + (i % 2)
        r = 6.2 - (i % 3) * .8
        ellipse(out, x, y, r + 1, r * .8 + 1, 'K'), ellipse(out, x, y, r, r * .8, '5'), ellipse(out, x - 1, y - 1, r - 1.6, r * .8 - 1.6, '3'), ellipse(out, x - 2, y - 2, r * .35, r * .25, '1')
    return out


def fossil_machine():
    """3 x 4, bank `town`: two glass drums that want a half fossil each, pipes, a tray before them where the whole creature steps out"""
    c = Canvas(48, 64, TOWN)
    for x in (2, 28):
        c.box(x, 14, x + 17, 40, 'K', 'g').rect(x + 1, 15, x + 3, 39, '*').rect(x + 12, 15, x + 16, 39, 'G')
        c.box(x - 1, 10, x + 18, 15, 'K', 'i').h_line(x, x + 17, 11, 'V').box(x - 1, 39, x + 18, 44, 'K', 'i').h_line(x, x + 17, 40, 'V')
        for a, b, k in ((6, 22, '*'), (7, 25, '*'), (6, 28, 'v'), (8, 31, '*')):                  # a bone in each
            c.rect(x + a, b, x + a + 5, b + 1, k)
        c.v_line(x + 9, 20, 34, '*').v_line(x + 10, 20, 34, 'v')
    c.box(18, 2, 29, 12, 'K', 'R').h_line(19, 28, 3, 'r').rect(21, 6, 26, 9, 'y').rect(6, 5, 18, 8, 'V').h_line(6, 18, 4, 'K').h_line(6, 18, 9, 'K').rect(29, 5, 41, 8, 'V').h_line(29, 41, 4, 'K').h_line(29, 41, 9, 'K')
    c.box(1, 44, 46, 59, 'K', 'V').h_line(2, 45, 45, 'v').h_line(2, 45, 58, 'i').box(15, 47, 32, 57, 'K', 'i')
    for x in (5, 9, 37, 41):
        c.rect(x, 49, x + 2, 51, 'R' if x in (5, 41) else 'Y').dot(x, 49, '*')
    for y in (49, 52, 55):
        c.h_line(17, 30, y, 'V')
    return c.h_line(3, 44, 60, 'i').h_line(3, 44, 61, 'K')


def hole():
    """3 x 3, bank `rock`: a tunnel's mouth in the red rock, a lip of dressed blocks round it"""
    c = Canvas(48, 48, ROCK)
    for y in range(48):
        for x in range(48):
            r = math.hypot((x - 23.5) / 1.02, (y - 24) if y < 24 else 0)
            d = 22.5 - (r if y < 24 else abs(x - 23.5) / 1.02)
            if d < 0:
                continue
            a = math.degrees(math.atan2(24 - y, x - 23.5)) if y < 24 else y * 3.4 * (1 if x > 23 else -1)
            joint = int(a) % 26 < 3
            c.dot(x, y, 'K' if d < 1.2 or 7 < d <= 8.4 or joint and d <= 7 else 'a' if d < 2.6 and x < 28 else 'b' if d < 5 else 'c' if d <= 7 else 'f' if y > 40 and abs(x - 23.5) < (y - 38) * 1.4 else 'K')
    return c


TUFT = ['l  L  l', ' L lL l', 'L LdL L', ' dLddL ', '  dDd  ']
PEBBLE = [' oo  ', 'oeeb ', 'eebbK', ' KKK ']


def scatter(s, c='f', kinds=4):
    """`f`: stray tufts of dry grass and pebbles on the bare earth, walked on; a strip of it here and there, never all over"""
    from build import Layer
    from galar import turf
    out = []
    for tufts, stones in ((((1, 3),), ((10, 10),)), (((8, 1), (3, 10)), ()), (((9, 9),), ((2, 4),)), ((), ((3, 11), (11, 3))))[:kinds]:
        p = turf()
        for x, y in tufts:
            p.h_line(x + 1, x + 6, y + 5, 'G').art(x, y, TUFT)
        for x, y in stones:
            p.h_line(x + 1, x + 5, y + 4, 'G').art(x, y, PEBBLE)
        out.append(s.ground_tile([Layer(p, 'leaf')]))
    s.letters[c] = {'name': 'dry tufts and pebbles', 'fill': out}
