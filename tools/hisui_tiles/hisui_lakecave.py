"""The chambers under the three lakes: lines of water in the floor, pillars with the marks of the flood, pillars upside down in the still water"""
import math

from build import Layer
from canvas import Canvas
from gymkit import ellipse
from hisui import LETTERS, ROCK, SEA
import hisui_under as under

# the lines that glow and wander: their own inks. 1 dark, 2-5 deep to bright, 6 the brightest; 7-9 the pale crust high water leaves; 10-15 rock
LINES = {' ': 0, 'K': 1, 'd': 2, 'c': 3, 'b': 4, 'a': 5, '*': 6, 'w': 7, 'W': 8, 'v': 9, '1': 10, '2': 11, '3': 12, '4': 13, '5': 14, '6': 15}
LETTERS['lines'] = LINES


def colours(rock):
    return '24304c 3c6ca0 4c98c8 78c8e4 b0ecf4 f4ffff eef4f0 d0dcdc a8b8c0'.split() + rock[8:14]


def stroke(c, x, y, wide=1.5, inks='ba'):
    """one dot of a line of water: dark under it, bright on it"""
    for v in range(math.floor(y - wide), math.ceil(y + wide) + 1):
        for u in range(math.floor(x - wide), math.ceil(x + wide) + 1):
            if (u - x) ** 2 + (v - y) ** 2 <= wide * wide:
                c.dot(u, v, inks[0])


def sign(w=10, h=8):
    """the round sign in the floor, w x h tiles: three rings that swell and shrink like water, and waves that run between them; the same to all sides"""
    c = Canvas(w * 16, h * 16, LINES)
    mx, my, squash = c.w / 2 - .5, c.h / 2 - .5, h / w
    lines = []
    for r, n, s in ((c.w * .46, 16, 3), (c.w * .33, 12, 3), (c.w * .12, 0, 0)):
        lines.append([(r + s * math.cos(n * a), a) for a in [k * math.pi / 720 for k in range(1441)]])
    for k in range(8):                                                          # arms between the inner ring and the next, bent like a wave
        for s in (1, -1):
            lines.append([(c.w * (.14 + .155 * t / 90), k * math.pi / 4 + math.pi / 8 + s * .3 * math.sin(t / 90 * math.pi)) for t in range(91)])
    dots = [(mx + r * math.cos(a), my + r * math.sin(a) * squash) for q in lines for r, a in q]
    for ink, wide, dy in (('d', 1.7, 0), ('c', 1.2, 0)):
        for x, y in dots:
            stroke(c, x, y + dy, wide, ink)
    for x, y in dots:
        c.dot(round(x), round(y), 'b')
    p = c.copy()
    for y in range(c.h):                                                         # brightest where a line turns to the light: every so often
        for x in range(c.w):
            ax, ay = abs(x - mx), abs(y - my)
            if p.get(x, y) == LINES['b'] and (int(math.hypot(ax, ay / squash) * .4 + math.atan2(ay, ax + .01) * 9)) % 4 == 0:
                c.dot(x, y, 'a')
    ellipse(c, mx, my, 6, 4.6, 'c'), ellipse(c, mx, my, 4.4, 3.2, 'b'), ellipse(c, mx, my, 2.4, 1.6, '*')
    return mirrored(c)


def mirrored(c):
    """the upper left quarter four times: the same pieces serve all four"""
    h, w = c.h // 2, c.w // 2
    c.px[:, w:] = c.px[:, :w][:, ::-1]
    c.px[h:] = c.px[:h][::-1]
    return c


def thread(down=True, n=3):
    """a line of water that joins the sign to the pool, one tile wide; end to end they run on"""
    c = Canvas(16, 16 * n, LINES)
    for ink, wide in (('d', 1.7), ('c', 1.2)):
        for y in range(-2, c.h + 2):
            stroke(c, 7.5 + 2.4 * math.sin(y * math.pi / 24), y, wide, ink)
    for y in range(c.h):
        c.dot(round(7.5 + 2.4 * math.sin(y * math.pi / 24)), y, 'a' if y % 12 < 4 else 'b')
    if down:
        return c
    t = Canvas(16 * n, 16, LINES)
    t.px[:] = c.px.T
    return t


def pillar(marks=False):
    """a pillar of the chamber, 2 x 4, old and worn: a broken rim, drums that do not quite meet, a crack, lime grown up round its foot; with the pale
    rings that high water left on it"""
    c = Canvas(32, 64, LINES)
    ink = '123456'
    for y in range(6, 63):
        n = y // 16
        off = (0, .8, -.6, .3)[n]
        r = 10.8 + (3 if y > 57 else 2 if y > 53 else 1.8 if y < 13 else 0) + .5 * math.sin(y * .8 + n) - (y % 16 in (0, 15)) * .9 - max(0, y - 60)
        for x in range(32):
            f = (x - 15.5 - off) / r
            if abs(f) > 1:
                continue
            k = 0 if f < -.62 else 1 if f < -.12 else 2 if f < .34 else 3 if f < .72 else 4
            if y % 16 == 0 and 15 < y < 58 or y == 13:
                k = 5
            elif y % 16 == 1 and 15 < y < 58:
                k = max(0, k - 1)
            q = ink[k]
            bow = y - 2.4 * math.sqrt(max(0, 1 - f * f))
            if marks:
                for level, thick in ((22, 1.5), (30, 2.4), (42, 1.4)):
                    if abs(bow - level + .8 * math.sin(x * .9) + .5 * math.sin(x * 2.3)) < thick:
                        q = 'w' if f < -.1 else 'W' if f < .5 else 'v'
            if y > 52 + 2.6 * math.sin(x * .55 + 1) + 1.6 * math.sin(x * 1.7):                                       # lime
                q = 'w' if f < -.35 else 'W' if f < .35 else 'v'
            c.dot(x, y, 'K' if abs(f) > 1 - 1 / r else q)
    ellipse(c, 15.5, 6, 14.2, 5.6, 'K'), ellipse(c, 15.5, 6, 13.2, 4.6, '2'), ellipse(c, 14.6, 5.4, 10.6, 3.2, '1')
    for x, y, rx, ry in ((27, 9, 3.6, 3), (6, 10.4, 2.4, 1.8)):                                                    # pieces gone from the rim
        ellipse(c, x, y, rx + 1, ry + 1, 'K'), ellipse(c, x, y, rx, ry, '5' if x > 16 else '4')
    for x, y in ((29, 6), (30, 7), (30, 8), (30, 9), (29, 5), (3, 11), (2, 10)):
        c.dot(x, y, 0)
    x = 18                                                                                                      # the crack
    for y in range(12, 40):
        x += (0, 1, 0, 0, -1, 0, -1, 0, 0, 1, 1, 0)[y % 12]
        c.dot(x, y, '6').dot(x + 1, y, '2')
        if y in (21, 31):
            c.dot(x - 1, y + 1, '6').dot(x - 2, y + 2, '6')
    return c


def standing_on_its_head():
    """a pillar that stands in the still water, and the same pillar upside down under it: rock 2 x 4, picture 2 x 3, 2 x 7 in all"""
    up, down = Canvas(32, 112, LINES), Canvas(32, 112, SEA)
    p = pillar()
    up.px[:64] = p.px
    turned = p.px[::-1]
    dim = {LINES[a]: SEA[b] for a, b in zip('K123456', 'kqRBCkk')}
    for y in range(64, 111):
        for x in range(32):
            v = turned[y - 64 + 2, x] if y - 62 < 64 else 0
            if v and not (y > 80 and y % 8 == 7) and not (y > 98 and y % 4 == 3):
                sway = (0, 0, 1, 1, 0, 0, -1, -1)[y // 2 % 8]
                if 0 <= x + sway < 32:
                    down.dot(x + sway, y, 0)
                    down.px[y, x + sway] = dim.get(int(v), 0)
    for x in range(32):                                                         # a bright ring where stone and water meet
        d = abs((x - 15.5) / 15.6)
        if d < 1:
            y = round(60 + 3.4 * math.sqrt(1 - d * d))
            if not up.get(x, y):
                up.dot(x, y, 'b')
    return up, down


def put(s):
    s.fitted('sign of water in the floor', [Layer(sign(), 'lines')], lambda x, y: 'floor', walk={(x, y) for x in range(10) for y in range(8)}, on=0, note='one walks over it')
    s.thing('line of water, downward', [Layer(thread(), 'lines')], 0, [(0, 0), (0, 1), (0, 2)], on=True)
    s.thing('line of water, across', [Layer(thread(False), 'lines')], 0, [(0, 0), (1, 0), (2, 0)], on=True)
    s.thing('pillar', [Layer(pillar(), 'lines')], 2, on=True)
    s.thing('pillar with the marks of the flood', [Layer(pillar(True), 'lines')], 2, on=True)
    up, down = standing_on_its_head()
    s.fitted('pillar and its picture in the water', [Layer(down, 'sea'), Layer(up, 'lines')], lambda x, y: 'water', on=0, note='wholly on the still water `p`')
    c = Canvas(48, 32, LINES)
    for y0, k, amp in ((11, 'v', 1), (16, 'W', 1.4), (17, 'w', 1.4), (23, 'v', 1)):
        for x in range(48):
            y = round(y0 + amp * math.sin(x * math.pi / 12 + y0))
            if (x + y0 * 3) % 16 not in (3, 4):
                c.dot(x, y, k)
    under.on_wall(s, 'marks of the flood on the wall', c, 'lines')


def flat_stone():
    """a low round stone in the middle of the pool, where something could rest, 4 x 3"""
    c = Canvas(64, 48, LINES)
    ellipse(c, 31.5, 27, 30.5, 19, 'K'), ellipse(c, 31.5, 26, 29.5, 18, '5'), ellipse(c, 31.5, 20, 30.4, 18.4, 'K')
    ellipse(c, 31.5, 20, 29.4, 17.4, lambda dx, dy, d: '1' if d > .93 and dx + dy < 0 else '3' if d > .93 else '2')
    for a in range(0, 720):
        t = a * math.pi / 360
        c.dot(round(31.5 + 19 * math.cos(t)), round(20 + 11 * math.sin(t)), '4')
    for a in range(0, 360, 60):
        t = a * math.pi / 180
        ellipse(c, 31.5 + 24 * math.cos(t), 20 + 14 * math.sin(t), 1.6, 1.2, '4')
    for x in range(64):
        d = (x - 31.5) / 31.5
        y = round(28 + 18.6 * math.sqrt(max(0, 1 - d * d)))
        if not c.get(x, min(47, y)) and y < 48:
            c.dot(x, y, 'b')
    return c
