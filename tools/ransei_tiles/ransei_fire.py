"""What IGNIS has: the stair with the red carpet, iron bowls of fire, the black bridge over the lava, pillars of fire, the Half Tree, jars of cold water."""
import math

import hisui_fire as fire
import hisui_plants as plants
from build import Layer
from canvas import Canvas
from hisui import LEAF
from hisui_houses import HOUSE
from hisui_inside import ellipse

LAVA = fire.LAVA


def carpet_stair(wide=7, long=6, cloth=(3, 3)):
    """broad steps of stone from N (high) to S, a cloth with a gold hem down the middle `cloth[1]` tiles"""
    w, h = wide * 16, long * 16
    c = Canvas(w, h, HOUSE)
    for y in range(h):
        k = y % 8
        c.h_line(0, w - 1, y, 'W' if k < 1 else 's' if k < 5 else 'v' if k < 7 else 'K')
    for x in (0, w - 8):
        for y in range(h):
            c.h_line(x, x + 7, y, 'K' if y % 16 == 15 else 's' if y % 16 > 9 else 'W').dot(x, y, 'K').dot(x + 7, y, 'K')
    if cloth:
        a = (w - cloth[1] * 16) // 2
        for y in range(h):
            k = y % 8
            for x in range(a, a + cloth[1] * 16):
                e = min(x - a, a + cloth[1] * 16 - 1 - x)
                c.dot(x, y, 'K' if e == 0 else ('T' if k > 5 else 't') if e in (2, 3) else 'u' if k == 7 else 'c')
    return c


def put_stair(s, name='great stair', wide=8, long=6, cloth=(4, 4), bank='castle', ground='sand'):
    cells = {(x, y): 0 for x in range(wide) for y in range(long)}
    s.fitted(name, [Layer(carpet_stair(wide, long, cloth), bank)], lambda x, y: ground, walk=cells, high=cells, on=0)


def carpet(near):
    c = Canvas(16, 16, HOUSE).rect(0, 0, 15, 15, 'c')
    for y in range(16):
        for x in range(16):
            if (x + y) % 8 == 0 and (x - y) % 8 == 0:
                c.dot(x, y, 'u')
    for bit, d in ((1, lambda i, k: (i, k)), (4, lambda i, k: (i, 15 - k)), (8, lambda i, k: (k, i)), (2, lambda i, k: (15 - k, i))):
        if not near & bit:
            for i in range(16):
                for k, ink in enumerate('Kctt'):
                    x, y = d(i, k)
                    if c.get(x, y) != 1:
                        c.dot(x, y, ink)
    return c


def put_carpet(s, c='r', ground='sand', bank='castle'):
    """`r`, a red cloth on the ground, walked on"""
    from grounds import SIDES
    s.letters[c] = {'name': 'red carpet', 'mask': {k: s.ground_tile([Layer(carpet(v), bank)], 0, ground) for k, v in SIDES.items()}}


def bowl():
    """fire in an iron bowl on three legs, 1 x 2, all in the bank of the lava"""
    c = Canvas(16, 32, LAVA)
    for x0, x1 in ((4, 2), (11, 13), (7, 7)):
        for k in range(10):
            x = round(x0 + (x1 - x0) * k / 9)
            c.rect(x, 21 + k, x + 1, 21 + k, 'K')
    c.rect(1, 15, 14, 20, 'K').rect(2, 16, 13, 16, 'a').rect(3, 18, 12, 19, 'c')
    for x, h in zip(range(2, 14), (2, 5, 8, 7, 11, 14, 12, 9, 12, 8, 5, 2)):
        for y in range(h):
            c.dot(x, 15 - y, 'y' if y < h * .35 else 'O' if y < h * .6 else 'R' if y < h * .85 else 'r')
    return c


def put_bowl(s, name='bowl of fire (~)'):
    s.thing(name, [Layer(bowl(), 'lava')], 1, on=True)


def black_bridge(long=6):
    """a flat bridge of black stone from W to E over four rows of river or less: long x 3, its two rails are solid"""
    c = Canvas(long * 16, 48, LAVA)
    w = long * 16
    for x in range(w):
        top = 6 - round(4 * math.sin(math.pi * x / (w - 1)))
        for y in range(top, 46):
            k = y - top
            rail = k < 9 or y > 35
            if rail and k < 9:
                v = 'K' if k in (0, 8) else 'a' if k < 2 else 'c' if k < 5 else 'd'
            elif rail:
                v = 'K' if y in (36, 45) else 'a' if y < 38 else 'c' if y < 41 else 'd'
            else:
                v = 'c' if (x + 8 * (y // 9 % 2)) % 16 == 15 or y % 9 == 8 else 'a' if (x * 3 + y * 5) % 23 < 2 else 'b'
            c.dot(x, y, v)
        if x % 16 in (0, 15):
            for y in range(top, top + 9):
                c.dot(x, y, 'K')
            c.v_line(x, 36, 45, 'K')
    return c


def put_bridge(s, long=6, wet='lava', bank='floor', name='black bridge'):
    cells = {(x, 1): 3 for x in range(long)}
    s.fitted(name, [Layer(black_bridge(long), 'lava')], lambda x, y: bank if x in (0, long - 1) else wet, walk=cells, high=cells, on=0, note='walk its middle row; first and last column on the banks')
    s.things[name]['on'] = 1


def pillar(h=48):
    """a pillar of fire out of the lava, 1 x 3"""
    c = Canvas(16, h, LAVA)
    for y in range(h):
        r = 4.5 + 1.2 * math.sin(y * .5) + max(0, y - h + 10) * .28 - max(0, 8 - y) * .45
        for x in range(16):
            e = r - abs(x - 7.5 - .9 * math.sin(y * .3))
            if e > 0:
                c.dot(x, y, 'r' if e < .9 else 'R' if e < 1.8 else 'o' if e < 2.8 else 'O' if (x + y) % 3 else 'y')
    return c


def jar():
    """a tall jar of cold water, 1 x 2"""
    c = Canvas(16, 32, HOUSE)
    for y in range(8, 30):
        r = 6.4 * math.sin(math.pi * (.25 + .6 * (y - 8) / 22)) + .5
        for x in range(16):
            e = r - abs(x - 7.5)
            if e > 0:
                c.dot(x, y, 'K' if e < 1 or y == 29 else 'w' if x < 6 else 'g' if x < 11 else 's')
    c.h_line(3, 12, 14, 'K').h_line(3, 12, 20, 'K').rect(3, 6, 12, 9, 'K').rect(4, 7, 11, 8, 'G').h_line(4, 8, 7, 'w')
    return c


def half_tree():
    """two canvases of one great tree: its W half in leaf, its E half burnt bare: (green half, black half), 6 x 5"""
    c = Canvas(96, 80, LEAF)
    plants.shade(c, 47, 74, 30, 4)
    plants.tufts(c, [(20, 30, 15), (34, 18, 15), (30, 38, 14), (44, 28, 13), (42, 12, 11), (12, 40, 9)])
    c.px[:, 48:] = 0
    t = Canvas(96, 80, LEAF)
    for y in range(36, 76):
        w = 6 + max(0, y - 66) * .8
        for x in range(round(47 - w), round(48 + w) + 1):
            e = min(x - (47 - w), 48 + w - x)
            t.dot(x, y, 'K' if e < 1 else 'o' if x < 44 else 'e' if x < 50 else 'b')
    for (x0, y0), (x1, y1), r in (((50, 44), (72, 18), 3.2), ((60, 32), (84, 30), 2.2), ((52, 38), (56, 8), 2.6), ((66, 25), (64, 6), 1.6), ((74, 31), (88, 18), 1.4), ((72, 18), (82, 6), 1.5), ((56, 20), (48, 10), 1.3)):
        n = 40
        for k in range(n + 1):
            x, y, q = x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n + 2 * math.sin(k * .2), r * (1 - .55 * k / n)
            for a in range(round(x - q - 1), round(x + q + 2)):
                for d in range(round(y - q - 1), round(y + q + 2)):
                    m = math.hypot(a - x, d - y)
                    if m <= q + .9 and 0 <= a < 96 and 0 <= d < 80:
                        if m > q:
                            if not t.get(a, d):
                                t.dot(a, d, 'K')
                        else:
                            t.dot(a, d, 'o' if d < y - q * .3 else 'e' if d < y + q * .4 else 'b')
    green, black = Canvas(96, 80, LEAF), Canvas(96, 80, LEAF)
    both, crown = t.px.copy(), c.px != 0
    crown[48:] &= t.px[48:] == 0                                            # above, the leaves hide the trunk; below, it hides them
    both[crown] = c.px[crown]
    green.px[:, :48] = both[:, :48]
    black.px[:, 48:] = both[:, 48:]
    return green, black


def put_half_tree(s, burnt='burnt'):
    g, b = half_tree()
    s.fitted('HALF TREE', [Layer(g, 'leaf'), Layer(b, burnt)], over={(x, y) for x in range(6) for y in range(3)})


def charred(leaf):
    """the leaf bank after a fire"""
    c = list(leaf)
    c[4:8] = '8c8084 5c5258 3c343c 1c181e'.split()
    c[0:4] = 'c08050 8c5c40 64443c 403038'.split()
    return c


def put_cone(s, w=8, h=7):
    """`cone`: a mountain that runs over, its fire out at the foot (the two middle columns)"""
    stone, hot = fire.volcano(w * 16, h * 16)
    top = {(x, y) for x in range(w) for y in range(3) if not hot.px[y * 16:y * 16 + 16, x * 16:x * 16 + 16].any()}
    s.fitted('cone', [Layer(stone, 'rock'), Layer(hot, 'lava')], lambda x, y: 'floor', over=top, on=0, note='on `m`; its fire (~) runs out at the foot in the middle: `l` may go on from there')
    s.things['cone']['on'] = 1


def put_fall(s, high=3, name='lava fall (~)'):
    """lava over a cliff: two wide, on cells `l` cut through the cliff's rows"""
    stone, hot = fire.lava_fall(high)
    s.fitted(name, [Layer(stone, 'rock'), Layer(hot, 'lava')], lambda x, y: 'floor', on=0)
    s.things[name]['on'] = 1


def chain_lift():
    """a basket under a wheel on two posts, its chain goes up out of sight, 2 x 3"""
    c = Canvas(32, 48, HOUSE)
    for x in (2, 27):
        c.rect(x, 10, x + 2, 45, 'K').v_line(x + 1, 11, 44, 't')
    c.rect(0, 8, 31, 12, 'K').rect(1, 9, 30, 10, 't').h_line(1, 30, 11, 'T')
    ellipse(c, 15.5, 10, 7, 7, 'K'), ellipse(c, 15.5, 10, 6, 6, 'v'), ellipse(c, 15.5, 10, 3, 3, 'K'), ellipse(c, 15.5, 10, 1.6, 1.6, 't')
    for y in range(0, 28):
        if y % 4 < 3:
            c.dot(9, y, 'K').dot(22, y, 'K')
    c.rect(5, 27, 26, 45, 'K').rect(6, 28, 25, 44, 'u').rect(8, 31, 23, 44, 'K').rect(10, 33, 21, 44, 'c')
    for y in (29, 30):
        c.h_line(6, 25, y, 't' if y == 29 else 'T')
    return c


def put_lift(s, bank='castle'):
    s.thing('chain lift', [Layer(chain_lift(), bank)], 1, door=(1, 2), on=False)


def put_mouth(s):
    """a cave mouth for the wall of `C`, 3 x 2, foot on foot, and no more than that"""
    import hisui_kit
    s.thing('cave mouth', [Layer(hisui_kit.mouth(1), 'rock')], 0, door=(1, 1))
