"""The keeps of RANSEI's other sixteen kingdoms, all from the parts of ransei_castle.py. A keep is a list of storeys from the ground up, each with its roof;
what makes it its kingdom's is the bank (KEEPS[name][1]), the roofs' shape, and one thing that no other has: falls, a dome, lamps, drums, icicles, spires."""
import math

import ransei_castle as rc
from canvas import Canvas
from hisui_houses import HOUSE
from hisui_inside import ellipse, line, polygon


def battlements(c, cx, half, y0, y1):
    """a flat roof behind teeth of stone"""
    c.rect(cx - half, y0 + 5, cx + half - 1, y1, 'K').rect(cx - half + 1, y0 + 6, cx + half - 2, y0 + 8, 'r').rect(cx - half + 1, y0 + 9, cx + half - 2, y1 - 3, 'R').h_line(cx - half + 1, cx + half - 2, y1 - 2, 't').h_line(cx - half + 1, cx + half - 2, y1 - 1, 'T')
    for x in range(cx - half, cx, 10):
        for a in (x, 2 * cx - x - 7):
            c.box(a, y0, a + 6, y0 + 7, 'K', 'r').rect(a + 4, y0 + 2, a + 5, y0 + 6, 'R').rect(a + 1, y0 + 7, a + 5, y0 + 7, 'R')
    return c


def dome(c, cx, half, y0, y1):
    """a round roof of ribs, a ball on top"""
    for y in range(y0, y1 + 1):
        w = half * (1 - ((y1 - y) / (y1 - y0 + .5)) ** 2) ** .5
        for x in range(math.floor(cx - w), math.ceil(cx + w)):
            u = (x + .5 - cx) / max(w, 1)
            k = abs(u)
            rib = any(abs(k - q) < .9 / max(w, 1) for q in (.22, .5, .78))
            c.dot(x, y, 'K' if w - abs(x + .5 - cx) < 1.1 or y == y1 else 't' if y > y1 - 3 else 'T' if y > y1 - 4 else 'q' if rib or (y1 - y) % 10 == 9 else 'r' if k < .36 and y < y0 + (y1 - y0) * .55 else 'R' if k < .8 else 'Q')
    return c.rect(cx - 2, y0 - 7, cx + 1, y0, 'K').rect(cx - 1, y0 - 6, cx, y0, 't')


def cone(c, cx, half, y0, y1):
    """a steep pointed roof"""
    for y in range(y0, y1 + 1):
        t = (y - y0) / (y1 - y0)
        w = 1 + half * (t * .6 + t ** 3 * .4)
        for x in range(math.floor(cx - w), math.ceil(cx + w)):
            d = w - abs(x + .5 - cx)
            i = int(x if x < cx else 2 * cx - 1 - x) % 6
            c.dot(x, y, 'K' if d < 1.1 or y == y1 else 't' if y > y1 - 2 else 'T' if y > y1 - 3 else 'q' if i == 0 or (y - y0) % 7 == 6 else 'r' if i in (1, 2) and d > 3 else 'R')
    return c.rect(cx - 1, y0 - 6, cx, y0, 'K')


ROOFS = {'eaves': lambda c, m, half, y0, y1, top, last: rc.eaves(c, m, top, half, y0, y1, 5, last), 'flat': lambda c, m, half, y0, y1, top, last: battlements(c, m, half, y0, y1),
         'dome': lambda c, m, half, y0, y1, top, last: dome(c, m, half, y0, y1), 'cone': lambda c, m, half, y0, y1, top, last: cone(c, m, half, y0, y1)}


def keep(w, h, base, tiers, door=13, turrets=None, fish=True, spread=12, before=None, after=None):
    """base: height of the stone foot. tiers from below: (half width of the wall, its height, roof, half width of the roof, its height, windows, gable half width or 0)"""
    c = Canvas(w, h, HOUSE)
    m, y = w // 2, h - 1
    if before:
        before(c, m, y)
    if turrets:                                                            # two towers at the sides: (distance, half, foot, wall, roof, half of the roof, its height)
        d, a, f, b, roof, r, k = turrets
        rc.foot(c, m - d, a + 1, 3, y - f, y)
        rc.storey(c, m - d, a, y - f - b, y - f + 1, ((0, 4, 1),) if a > 7 else ())
        ROOFS[roof](c, m - d, r, y - f - b - k, y - f - b + 1, max(2, r // 2), True)
    rc.foot(c, m, tiers[0][0] + 1, min(spread, m - tiers[0][0] - 3), y - base, y)
    plan, z = [], y - base + 1
    for i, (half, wall, roof, r, k, win, g) in enumerate(tiers):
        plan.append((i, half, z - wall, z, roof, r, z - wall - k + 2, z - wall + 2, win, g))
        z = z - wall - k + 6
    for i, half, a, b, roof, r, r0, r1, win, g in plan:
        rc.storey(c, m, half, a, b, win)
        ROOFS[roof](c, m, r, r0, r1, max(tiers[i + 1][0] - 2, 8) if i + 1 < len(tiers) else max(8, r * 2 // 5), i + 1 == len(tiers))
        if g:
            rc.gable(c, m, g, r0 + (2 if i + 1 < len(tiers) else 4), r1 - 4)
    if fish and plan[-1][4] == 'eaves':
        rc.fish(c, m - max(8, plan[-1][5] * 2 // 5) - 4, plan[-1][6] - 9)
    if door:
        rc.portal(c, m, y - base - 4, y, door)
    if after:
        after(c, m, y, plan)
    return rc.both(c)


# ---- what one keep alone has

def fire_bowls(c, m, y, plan):
    for x in (m - 30,):
        c.rect(x - 2, y - 12, x + 1, y, 'K').rect(x - 7, y - 17, x + 6, y - 11, 'K').rect(x - 6, y - 16, x + 5, y - 13, 'T')
        for a, h in zip(range(x - 6, x + 6), (3, 6, 8, 11, 9, 14, 12, 10, 12, 7, 5, 3)):
            c.rect(a, y - 17 - h, a, y - 17, 'c').rect(a, y - 17 - h * 2 // 3, a, y - 17, 't').rect(a, y - 17 - h // 3, a, y - 17, 'g')


def falls(c, m, y, plan):
    """two falls out of the mouths of stone beasts, down the whole front; G and v are water here"""
    for x in (m - 52,):
        ellipse(c, x, y - 62, 9, 8, 'K'), ellipse(c, x, y - 62, 8, 7, 's'), c.rect(x - 4, y - 65, x - 3, y - 64, 'K').rect(x + 2, y - 65, x + 3, y - 64, 'K')
        for a in range(x - 6, x + 6):
            for b in range(y - 59, y + 1):
                c.dot(a, b, 'K' if a in (x - 6, x + 5) else ('W', 'g', 'v', 'g', 'W', 'v', 'g', 'W')[(a * 3 + (b + a * 5) // 7) % 8])
        for a in range(x - 11, x + 11):
            k = 4 + (a * 7) % 5
            c.rect(a, y - k, a, y - 1, 'w').dot(a, y - k - 1, 'W')


def leaves_on(c, m, y, plan):
    """ivy on the lower wall, terraces of hedge"""
    for x in range(m - 78, m - 18):
        k = 5 + (x * 7) % 6 + (x // 9 % 3) * 4
        for b in range(y - 30, y - 30 + k):
            if c.get(x, b):
                c.dot(x, b, 'RQrR'[(x + b * 3) % 4])
    for x in range(m - 84, m - 15):
        h = 9 + (x // 5) % 3
        c.rect(x, y - h, x, y, 'RrQR'[(x * 3) % 4]).dot(x, y - h - 1, 'K').dot(x, y, 'K').dot(x, y - h, 'r')


def lamps(c, m, y, plan):
    """round lamps at the corner of every roof"""
    for i, half, a, b, roof, r, r0, r1, win, g in plan:
        x = m - r + 5
        c.v_line(x, r1 - 4, r1, 'K'), ellipse(c, x, r1 + 5, 5, 5, 'K'), ellipse(c, x, r1 + 5, 4, 4, 't'), ellipse(c, x - 1, r1 + 4, 2.4, 2.4, 'g')


def beads(c, m, y, plan):
    for i, half, a, b, roof, r, r0, r1, win, g in plan:
        for x in range(m - r + 6, m - 8, 9):
            k = 2 + round(2 * math.sin(x))
            c.v_line(x, r1, r1 + k, 'K'), ellipse(c, x, r1 + k + 3, 3, 3, 'K'), ellipse(c, x, r1 + k + 3, 2, 2, 'c'), c.dot(x - 1, r1 + k + 2, 'g')


def icicles(c, m, y, plan):
    for i, half, a, b, roof, r, r0, r1, win, g in plan:
        for x in range(m - r + 3, m):
            k = (7, 4, 2, 5, 3, 9, 4, 1)[(x * 3) % 8] if (x - m) % 3 else 0
            for v in range(k):
                c.dot(x, r1 + v - (4 if x < m - r + 12 else 0), 'w' if v < k // 2 else 'v')


def drums(c, m, y, plan):
    """cog wheels half sunk in the wall, a great drum over the door"""
    for x, b, r in ((m - 56, y - 50, 15), (m - 36, y - 62, 9)):
        for k in range(12):
            t = k * math.pi / 6
            a, q = x + r * math.cos(t), b + r * math.sin(t)
            c.rect(int(a - 2), int(q - 2), int(a + 2), int(q + 2), 'K').rect(int(a - 1), int(q - 1), int(a + 1), int(q + 1), 'T')
        ellipse(c, x, b, r, r, 'K'), ellipse(c, x, b, r - 1, r - 1, 't'), ellipse(c, x, b, r - 5, r - 5, 'K'), ellipse(c, x, b, r - 6, r - 6, 'u')
        ellipse(c, x, b, 3, 3, 't')


def signs(c, m, y, plan):
    """long boards with marks that hang down the tower"""
    for x, a, b in ((m - 46, y - 78, y - 40), (m - 26, y - 112, y - 84)):
        c.box(x, a, x + 9, b, 'K', 'c').v_line(x + 1, a + 1, b - 1, 'g')
        for v in range(a + 4, b - 4, 7):
            c.rect(x + 3, v, x + 6, v + 3, 'w').dot(x + 4, v + 1, 'c')


def glow(c, m, y, plan):
    """threads of light along edges and seams"""
    for i, half, a, b, roof, r, r0, r1, win, g in plan:
        c.h_line(m - half + 2, m, b - 2, 'g').v_line(m - half + 5, a + 3, b - 2, 'g')
    for x in (m - 48, m - 28):
        c.rect(x, y - 30, x + 1, y - 6, 'g').rect(x - 3, y - 6, x + 4, y - 5, 'g')


def ledge(c, m, y):
    """a crag behind and under it"""
    for x in range(0, m):
        t = y - 46 - round(34 * (x / m) ** .8 + 5 * math.sin(x * .33) + 3 * math.sin(x * .9))
        c.rect(x, t, x, y, 's').dot(x, t, 'K').rect(x, t + 1, x, t + 2, 'W')
        for b in range(t + 6, y):
            if (x * 2 + b + (b // 13) * 7) % 17 == 0 or (x + b * 3) % 41 == 0:
                c.dot(x, b, 'v')
    c.h_line(0, m, y, 'K')


def spires(c, m, y):
    """teeth of rock with bands of gold"""
    for x, h, r in ((10, 92, 9), (24, 118, 9)):
        for b in range(y - h, y + 1):
            w = 1 + r * ((b - y + h) / h) ** .7
            for a in range(int(x - w), int(x + w) + 1):
                c.dot(a, b, 'K' if a in (int(x - w), int(x + w)) else 't' if (b - y + h) % 30 in (12, 13, 14) else 'W' if a < x - w / 3 else 's' if a < x + w / 3 else 'v')


def B(text):
    return text.split()


# name: (size and storeys, the bank)
KEEPS = {
    'Ignis': (lambda: keep(192, 176, 30, [(74, 24, 'eaves', 92, 32, ((34, 6, 1), (56, 6, 1)), 0), (48, 20, 'eaves', 66, 28, ((12, 5, 1), (34, 5, 1)), 20), (26, 18, 'eaves', 46, 30, ((9, 5, 1),), 15)], after=fire_bowls),
              B('281820 f8c868 d09040 a06430 6c3c24 b47c50 8c5838 644030 fcd860 d89838 7c4c24 fff0a0 3c2428 d83c24 a89890')),
    'Greenleaf': (lambda: keep(192, 176, 26, [(76, 28, 'flat', 78, 18, ((30, 6, 1), (54, 6, 1)), 0), (54, 24, 'flat', 56, 16, ((12, 5, 1), (34, 5, 1)), 0), (40, 12, 'dome', 42, 50, (), 0)], after=leaves_on, door=12),
                  B('1c2c28 c8f090 78c060 489048 2c6044 fcf8e8 dce4d0 a8bca0 f4d868 c89c48 7c6034 e8fcd8 2c4c48 e07898 a8b0a0')),
    'Fontaine': (lambda: keep(192, 176, 40, [(76, 26, 'flat', 79, 18, ((22, 5, 1), (70, 4, 0)), 0), (50, 26, 'flat', 53, 16, ((10, 5, 1), (30, 5, 1)), 0), (26, 22, 'flat', 30, 18, ((9, 5, 1),), 0)], after=falls),
                 B('202c40 f4f8fc ccd8e4 9cacc4 6c7c9c fcfcfc dce8f0 90bcdc f0d070 c0984c 6c6048 d0f0fc 2c5484 c83c44 b8c4cc')),
    'Violight': (lambda: keep(144, 208, 24, [(50, 26, 'eaves', 68, 26, ((30, 7, 1),), 0), (38, 22, 'eaves', 56, 24, ((8, 5, 1), (26, 5, 1)), 0), (28, 20, 'eaves', 44, 22, ((8, 5, 1), (20, 3, 1)), 0), (20, 20, 'eaves', 36, 34, ((7, 5, 1),), 0)], after=lamps, door=11),
                 B('181428 e0a860 a87848 74503c 483040 a89cc0 847898 5c5074 fce060 e0a030 6c4838 fffcb0 2c2844 6cd0f0 74708c')),
    'Chrysalia': (lambda: keep(192, 160, 28, [(78, 26, 'eaves', 94, 36, ((28, 6, 1), (50, 6, 1), (70, 3, 1)), 34), (44, 20, 'eaves', 64, 36, ((12, 5, 1), (30, 5, 1)), 22)], door=13),
                  B('281c38 d0a0f0 9868c8 6c449c 482c70 fcf8f0 ece0e8 b8a8c0 fce078 dca440 885c34 fcf0b8 443460 68b048 b0a8b0')),
    'Pugilis': (lambda: keep(192, 160, 36, [(70, 26, 'eaves', 92, 30, ((28, 6, 0), (52, 6, 0)), 0), (64, 12, 'eaves', 80, 40, (), 26)], turrets=None, door=16),
                B('2c1c24 e07868 b04040 842c38 581c2c fcf8f0 e8e0dc b0a8a8 e8c46c b8883c 744c30 f4e4b8 40343c d04030 9c9494')),
    'Terrera': (lambda: keep(160, 224, 30, [(58, 30, 'eaves', 76, 24, ((28, 6, 0), (46, 5, 0)), 0), (44, 28, 'eaves', 58, 22, ((10, 5, 1), (30, 5, 1)), 0), (34, 26, 'eaves', 48, 22, ((9, 5, 1),), 0), (24, 18, 'eaves', 40, 30, ((8, 4, 1),), 14)], after=signs),
                B('301c20 f0a468 d06c3c a04830 6c2c28 f8e0b0 e4bc84 b88c60 f8dc70 d8a03c 84502c fff0b0 50302c c83830 d0b088')),
    'Illusio': (lambda: keep(192, 176, 34, [(56, 30, 'eaves', 72, 30, ((32, 6, 1),), 24), (34, 24, 'eaves', 54, 42, ((10, 5, 1), (26, 4, 1)), 18)], turrets=(74, 14, 34, 42, 'cone', 19, 56)),
                B('242040 b8c8f4 8090d8 5864b0 3c4084 fcfcfc e8e4f0 b4acd0 f0d880 c8a050 785c48 f8f0c0 484480 b860c8 b8b8c8')),
    'Cragspur': (lambda: keep(192, 176, 44, [(54, 24, 'eaves', 74, 30, ((26, 5, 1), (44, 5, 1)), 0), (36, 20, 'eaves', 54, 34, ((10, 5, 1), (27, 4, 1)), 20)], before=ledge, door=12, spread=8),
                 B('28242c 8c8894 605c6c 444050 2c2838 f8ecd8 dcc8b0 ac9484 f8d468 cc983c b43c34 f8e8a8 3c3034 c43830 c0b4a4')),
    'Viperia': (lambda: keep(192, 192, 32, [(74, 30, 'eaves', 92, 28, ((24, 5, 1),), 0), (50, 24, 'eaves', 66, 26, ((10, 5, 1),), 0), (30, 20, 'eaves', 48, 30, ((9, 5, 1),), 16)], after=drums),
                B('241824 c8a0d8 8c60a4 603c78 402450 d4b88c a88c68 786048 f0c858 c08c34 6c4428 d8f080 34203c 9848b8 94848c')),
    'Yaksha': (lambda: keep(176, 192, 34, [(66, 28, 'eaves', 84, 34, ((28, 5, 1), (48, 5, 1)), 28), (42, 22, 'eaves', 60, 34, ((12, 5, 1), (30, 4, 1)), 20), (22, 18, 'eaves', 40, 30, ((8, 4, 1),), 0)], after=beads),
               B('10181c 5c8488 385c64 243c48 182830 94484c 6c3040 482434 e8b850 a87434 48302c fcd870 1c2028 e04838 607070')),
    'Avia': (lambda: keep(144, 256, 30, [(54, 28, 'eaves', 68, 22, ((28, 6, 0),), 0), (44, 28, 'eaves', 58, 20, ((10, 5, 0), (30, 5, 0)), 0), (36, 26, 'eaves', 50, 20, ((9, 5, 0), (26, 4, 0)), 0), (28, 24, 'eaves', 42, 20, ((9, 5, 0),), 0), (20, 20, 'eaves', 36, 32, ((7, 4, 1),), 14)], door=12),
             B('1c2844 88a8dc 4c6cb0 2c4484 1c2c60 fcfcfc e4ecf4 acbcd4 f8e078 c8a448 6c5c50 fcf4c0 384878 48a0e0 bcc8d4')),
    'Valora': (lambda: keep(192, 176, 36, [(80, 32, 'flat', 82, 18, ((28, 6, 1), (62, 6, 1)), 0), (56, 28, 'flat', 58, 16, ((12, 5, 1), (36, 5, 1)), 0), (30, 24, 'eaves', 46, 30, ((10, 5, 1),), 0)], after=glow, fish=False),
               B('182030 b0d0e4 7098b8 486c90 30486c c8ccd0 a4a8b0 747c8c e0e8ec 98a4b0 485464 7cf8fc 283848 d84848 8c94a0')),
    'Spectra': (lambda: keep(192, 192, 30, [(72, 26, 'eaves', 92, 32, ((28, 6, 1), (54, 6, 1)), 30), (46, 22, 'eaves', 66, 28, ((12, 5, 1), (32, 5, 1)), 0), (26, 18, 'eaves', 46, 34, ((9, 5, 1),), 14)], after=beads),
                B('201430 a878d0 7448a0 502c78 341c54 b484b0 8c5c94 5c3c70 f8d070 cc9440 6c3c54 fce4b0 2c1c48 f880b8 8c7c9c')),
    'Nixtorm': (lambda: keep(192, 192, 36, [(68, 26, 'eaves', 88, 32, ((28, 6, 1), (50, 6, 0)), 28), (42, 22, 'eaves', 62, 30, ((12, 5, 1), (30, 4, 0)), 0), (22, 18, 'cone', 30, 46, ((8, 4, 1),), 0)], after=icicles),
                B('1c3050 e8fcfc a4dcf4 68b0e0 4080bc fcfcfc dcf0fc a0c8e8 f8dc80 c8a050 5c6c90 fcf4c8 3c6498 7098e8 b8d4e8')),
    'Dragnor': (lambda: keep(224, 256, 42, [(78, 32, 'eaves', 100, 36, ((28, 6, 1), (52, 6, 1)), 34), (56, 26, 'eaves', 78, 32, ((12, 5, 1), (38, 5, 1)), 24), (36, 24, 'eaves', 56, 28, ((11, 5, 1), (28, 3, 1)), 0), (22, 20, 'eaves', 42, 34, ((8, 4, 1),), 15)], before=spires, door=16),
                B('180c1c b080d8 7c4cac 542c80 341858 c84440 9c2c38 681c30 fcdc68 dca034 804820 fff0a0 2c1028 e8b840 8c808c')),
}


def put(s, name, on='sand', over=None):
    """the keep of one kingdom as the stamp `castle`"""
    c = KEEPS[name][0]()
    rc.put_castle(s, lambda: c, over=over or c.h // 16 - 3, on=on)
