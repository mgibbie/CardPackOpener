"""AlolaUltraDeep: the deep sea world: a hall of glassy blue rock without a sky, pale growths, and one great shining tree with an empty chair before it. Also the two halls of the Wilds."""
import math

import cave_things as t
import crystal
from build import Layer
from canvas import Canvas
from caves import cave, crystals, glow_water, lay, light, lit, rocks
from grounds import cut_corner, depth, letter
from gymkit import ellipse, line, polygon
from worlds import holes, RIFT

RAMP = 'b8e4f8 7cb8e4 5088c8 3c64a8 2c4684 202e60 141c3c'
PALE = '1c2850 ffffff e4f4fc b8dcf0 88b4dc 5c84b8 3c5c94 fcd8f0 ec9cd0 b060a8 703c88 a8fcf4 58d8e0 fff8c8 2c4684'.split()
P = {' ': 0, 'K': 1, '*': 2, 'a': 3, 'b': 4, 'c': 5, 'd': 6, 'e': 7, 'p': 8, 'P': 9, 'q': 10, 'Q': 11, 'g': 12, 'G': 13, 'y': 14, 'f': 15}


def limb(c, pts, r0, r1, lit='*', body='a', shade='c', ink='K'):
    """a branch that grows thinner, lit from the upper left"""
    n = len(pts) - 1
    for w, dx, dy, v in ((1.2, 0, 0, ink), (0, 0, 0, shade), (-.32, -.35, -.35, body), (-.68, -.5, -.5, lit)):
        for i, (a, b) in enumerate(zip(pts, pts[1:])):
            r = r0 + (r1 - r0) * i / n
            q = r + w if w > 0 else r * (1 + w)
            if q >= .4:
                line(c, a[0] + dx * r, a[1] + dy * r, b[0] + dx * r, b[1] + dy * r, q, v)


def bow(x0, y0, x1, y1, bend, n=12):
    """points on a branch that bends as it goes"""
    nx, ny = y0 - y1, x1 - x0
    return [(x0 + (x1 - x0) * k / n + nx * bend * math.sin(math.pi * k / n), y0 + (y1 - y0) * k / n + ny * bend * math.sin(math.pi * k / n)) for k in range(n + 1)]


def tree():
    """the shining tree: a trunk like glass, seven arms that open upward, a bell of light at every tip; eight wide and nine high"""
    c = Canvas(128, 144, P)
    cx = 63.5
    arms = [((0, 96), (-52, 58), .22, 5), ((0, 96), (52, 58), -.22, 5), ((0, 78), (-38, 30), .2, 4.6), ((0, 78), (38, 30), -.2, 4.6), ((-2, 66), (-17, 14), .12, 4), ((2, 66), (17, 14), -.12, 4)]
    tips = []
    for (ax, ay), (bx, by), bend, r in arms:
        pts = bow(cx + ax, ay, cx + bx, by, bend)
        limb(c, pts, r, 1.6)
        mid = pts[7]
        s = 1 if bx > 0 else -1
        tw = bow(mid[0], mid[1], mid[0] + s * 13, mid[1] - 12, -.18 * s)
        limb(c, tw, 2.2, 1)
        tips += [(cx + bx, by, 7), (tw[-1][0], tw[-1][1], 4.6)]
    trunk = [(cx + 1.5 * math.sin(k * .5), 140 - k * 9) for k in range(12)]
    limb(c, trunk, 9, 4)
    for s in (-1, 1):
        for n, up in ((30, 5), (17, 2)):
            limb(c, bow(cx + s * 4, 128, cx + s * n, 141 - up / 2, .22 * s), 4, 1.4)
    tips.append((cx - 1, 38, 7))
    for x, y, r in tips:                                   # a bell of light: dome, rim and threads
        for k in (-.6, 0, .6):
            for j in range(int(r * 1.5)):
                c.dot(round(x + k * r + math.sin(j * .8 + k) * .8), round(y + r * .4 + j), 'g' if j % 3 else 'a')
        ellipse(c, x, y, r + .6, r * .9 + .6, lambda dx, dy, d: 'K' if d > .92 else None)
        ellipse(c, x, y, r, r * .9, lambda dx, dy, d: '*' if dx + dy < -r * .35 and d < .8 else 'y' if d < .45 else 'g' if d < .75 else 'G')
    for k in range(5):                                     # light runs up in the trunk
        ellipse(c, cx - 1 + (k % 2) * 2, 124 - k * 13, 2.2, 3.2, lambda dx, dy, d: '*' if d < .5 else 'g')
    return c


def chair():
    """a high chair of pale stone, empty, seen from the front; two wide and three high"""
    c = Canvas(32, 48, P)
    c.box(6, 4, 25, 30, 'K', 'b').rect(7, 5, 8, 29, '*').rect(9, 5, 22, 6, '*').rect(23, 6, 24, 29, 'd')
    c.box(10, 9, 21, 28, 'e', 'P').rect(11, 10, 19, 12, 'p').v_line(11, 10, 27, 'p').v_line(20, 11, 27, 'q')
    c.art(6, 0, ['       KKKKKK       ', '     KK**aabKK     ', '   KK**aaabbccKK   ', ' KK**aaaabbbbccdKK  ', 'K**aaaaabbbbbcccddK '])
    ellipse(c, 15.5, 5.5, 2.6, 2.6, lambda dx, dy, d: 'K' if d > .85 else '*' if dx + dy < -.5 else 'G')
    c.box(3, 26, 28, 34, 'K', 'P').rect(4, 27, 27, 28, 'p').h_line(4, 27, 33, 'q')
    for x in (1, 25):
        c.box(x, 21, x + 5, 40, 'K', 'b').v_line(x + 1, 22, 39, '*').v_line(x + 4, 22, 39, 'd').h_line(x + 1, x + 4, 22, '*')
    c.box(5, 34, 26, 41, 'K', 'c').h_line(6, 25, 35, 'a').h_line(6, 25, 40, 'd')
    for x in (1, 25):
        c.box(x, 40, x + 5, 45, 'K', 'c').v_line(x + 1, 41, 44, 'a')
    return c


def growth(w, h, seed=0, tone='ab'):
    """a pale coral: arms that fork"""
    c = Canvas(w * 16, h * 16, P)
    cx, foot = w * 8 - .5, h * 16 - 3
    top = h * 16 - 8
    n = {1: 3, 2: 5, 3: 7}[w]
    for i in sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2)):
        k = (i - (n - 1) / 2) / ((n - 1) / 2)
        x, y = cx + k * (w * 8 - 5), foot - top * (.98 - .42 * abs(k) - .1 * ((i + seed) % 2))
        limb(c, bow(cx + k * w * 1.6, foot, x, y, .14 * k), 1.1 + w * .55, 1.2, body='p' if tone == 'p' else 'a', shade='q' if tone == 'p' else 'c')
        ellipse(c, x, y, 1.5 + w * .5, 1.5 + w * .45, lambda dx, dy, d: 'K' if d > .9 else '*' if dx + dy < 0 else ('P' if tone == 'p' else 'g'))
    ellipse(c, cx, foot, w * 4.6, 3, lambda dx, dy, d: 'K' if d > .85 else 'c' if dx + dy < 0 else 'd')
    return c


MOTES = {(3, 4): '*', (12, 1): 'G', (7, 9): 'G', (13, 12): 'g'}


def dust(x, y, near):
    """dust that glows on the floor"""
    if cut_corner(x, y, near, 7):
        return None
    d, _ = depth(x, y, near)
    v = MOTES.get((x % 16, y % 16))
    if d < 3:
        return v if (x + y) % 2 and d else None
    if v:
        return v
    return 'e' if any(MOTES.get(((x + a) % 16, (y + b) % 16)) == '*' for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) else None


def fall(w=5, h=6):
    """a waterfall down the wall into the water: h - 1 rows of wall, the last one on the pool. Its threads repeat every 16 px both ways, so that it costs little"""
    c = Canvas(w * 16, h * 16, P)
    for y in range(h * 16):
        for x in range(w * 16):
            side, u, v_ = min(x, w * 16 - 1 - x), x % 16, y % 16
            edge = side - round(1.4 * math.sin(v_ * math.pi / 8 + (0 if x < w * 8 else 2)))
            if y < h * 16 - 16 and edge >= 2:
                q, run = (u * 5 + (u // 5) * 3) % 13, (v_ + (u // 3) * 5) % 16
                v = 'e' if edge < 3 else '*' if q in (0, 1) and run < 13 else 'a' if q in (2, 3, 7) and run < 14 else 'b' if q in (4, 8, 9, 0, 1) else 'c' if q < 11 or run < 4 else 'd'
                c.dot(x, y, ('*' if y < 2 else 'a') if y < 5 else v)
            k, a = (y - h * 16 + 13) / 7, abs(((x + 4) % 16) - 8) / 8
            if y >= h * 16 - 20 and abs(k) <= 1 - a * .55:
                c.dot(x, y, '*' if k < -.1 else 'a' if k < .4 else 'b')
    return c


def make(general):
    s = cave('UltraDeep', general, RAMP, water='deep', banks={'lit': lit(RAMP, 'c8fcff', .42, .2), 'pale': PALE, 'rift': RIFT, 'day': t.DAY, 'gem': crystal.BLUE})
    light(s, name='pale light on the floor, walked on')
    glow_water(s)
    s.letters['d'] = letter(s, 'dust that glows, walked on', 'pale', P, dust, ground='floor', joins='l')
    s.thing('shining tree', [Layer(tree(), 'pale')], 2, grounds=('floor', 'light'), on=True, note='the picture of the room: leave eight by nine of floor for it; one walks behind its two upper rows and past the trunk')
    s.thing('empty chair', [Layer(chair(), 'pale')], 1, grounds=('floor', 'light'), on=True)
    for n, w, h, seed, tone in (('great pale growth', 3, 3, 0, 'ab'), ('pale growth', 2, 2, 1, 'ab'), ('small growth', 1, 1, 0, 'p')):
        s.thing(n, [Layer(growth(w, h, seed, tone), 'pale')], h - 1 if h < 3 else 1, grounds=('floor', 'light') if w < 3 else ('floor',), on=True)
    s.grounds['pool'] = s.meta[s.letters['w']['fill'][0] - 512][:4]
    lay(s, 'waterfall into the pool', Layer(fall(), 'pale'), ['flat'] * 4 + ['face', 'pool'], 1, note='four rows of rock, the wall\'s foot, one row of w')
    rocks(s, 'stalagmites', 'rubble')
    holes(s, ('floor', 'light'))
    return s, NOTE


NOTE = 'The deep sea of light. The kinds of the cave are the letters of the Hoenn cave (rock C with its mouths and ladders, m w q ~ s S v < > o). A wall is three rows of C or more towards the room; lay beams, holes and vines on the wall whole. Rooms may be small: leave two free tiles round what the room is about. "shining tree" 8x9 with the empty chair 2x3 below it, both on l, are the picture of the room; NIHILEGO behind the chair is a sprite. u is glowing water, surfed on. "waterfall into the pool" 5x6: four rows of rock, the foot of the wall, one row of w. No beam, no boulder, no wide rose growth: the set has no room for them.'
