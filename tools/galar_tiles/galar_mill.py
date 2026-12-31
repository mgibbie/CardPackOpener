"""MOTOSTOKE's brick and iron: cogwheels, chimneys, steam, pipes, the gear lift, the mills, the gate. Letters of canvas.HOUSE in one palette,
'mill': r R q Q iron and slate, w W v V brown brick, g G lamplight, t T pale stone, * white, e red. No set of its own."""
import math

from build import Layer
from canvas import Canvas
from galar_houses import brickwork, slates, wall

MILL_COLOURS = '382c34 b0b8c4 848e9e 5e6678 424858 d49478 b46c54 945044 6c3c38 ffeca8 e8b058 e4dac4 b4a48c ffffff cc4440'.split()


BANKS_ = {'mill': MILL_COLOURS}


def cog(c, cx, cy, r, teeth=10, turn=0.0, spokes=4, inside='v'):
    """an iron cogwheel, lit from the upper left; `inside`: the brick or the dark one sees between its spokes"""
    for y in range(int(cy - r - 5), int(cy + r + 6)):
        for x in range(int(cx - r - 5), int(cx + r + 6)):
            if not (0 <= x < c.w and 0 <= y < c.h):
                continue
            dx, dy = x - cx, y - cy
            d, a = math.hypot(dx, dy), math.atan2(dy, dx) + turn
            f = (a * teeth / 2 / math.pi) % 1
            tooth = .22 < f < .78
            reach = r + 3.6 if tooth else r
            if d > reach + .3:
                continue
            light = -(dx + dy) / (d + .01) / 1.42
            rim = r * .68
            if d > reach - .9 or (d > r - .9 and not .3 < f < .7 and tooth):
                k = 'K'
            elif d > rim:
                k = 'r' if light > .45 and d > r - 3 else 'R' if light > -.15 else 'q'
                if rim + 1 > d:
                    k = 'K'
            elif d < r * .3:
                k = 'K' if d > r * .3 - 1 or d < r * .1 else 'r' if light > .2 else 'R' if light > -.4 else 'q'
            else:
                u = min(abs(((a * spokes / 2 / math.pi) % 1) - .5) / spokes * 2 * math.pi, 9) * d
                w = r * .13
                k = 'R' if u < w - 1 and light > -.3 else 'q' if u < w else 'K' if u < w + 1 else inside
            if k:
                c.dot(x, y, k)
    return c


def turned(c):
    """the right half is the left one turned over: half the pieces"""
    c.px[:, c.w // 2:] = c.px[:, :c.w // 2][:, ::-1]
    return c


PUFF = [(0, 0, 5), (-5, 3, 4), (5, 2, 4.4), (1, -4, 4)]


def steam(c, cx, cy, big=1.0, lobes=PUFF):
    """a cloud of steam in three steps, its rim pale grey, no dark line"""
    for shade, grow, shift in (('R', 1.2, .4), ('r', .2, 0), ('*', -1.3, -.8)):
        for a, b, r in lobes:
            q = r * big + grow
            for y in range(int(cy + b * big - q - 1), int(cy + b * big + q + 2)):
                for x in range(int(cx + a * big - q - 1), int(cx + a * big + q + 2)):
                    if 0 <= x < c.w and 0 <= y < c.h and math.hypot(x - cx - a * big - shift, y - cy - b * big - shift) < q:
                        if shade != 'R' or c.get(x, y) == 0 and (x + y) % 2:
                            c.dot(x, y, shade)
    return c


def stack(c, x0, x1, y0, y1):
    """a round chimney of brick with iron bands, a little wider at its foot"""
    for y in range(y0, y1 + 1):
        k = (y - y0) // 24
        a, b = x0 - k, x1 + k
        for x in range(a, b + 1):
            t = (x - a) / (b - a)
            col = 'w' if t < .28 else 'W' if t < .62 else 'v' if t < .86 else 'V'
            if y % 4 == 3 and t < .86:
                col = 'W' if t < .28 else 'v'
            band = y - y0 in (6, 7, 8) or (y - y0) % 32 in (30, 31)
            if band:
                col = 'r' if t < .28 else 'R' if t < .6 else 'q'
            c.dot(x, y, 'K' if x in (a, b) else col)
    c.box(x0 - 2, y0, x1 + 2, y0 + 4, 'K', 'W').h_line(x0 - 1, x1 + 1, y0 + 1, 'w').h_line(x0 - 1, x1 + 1, y0 + 3, 'v')
    return c.h_line(x0 - 1, x1 + 1, y1, 'K')


def chimney_stack(high=7, puff=True):
    """a mill's chimney on its square foot, 2 wide"""
    c = Canvas(32, high * 16)
    stack(c, 10, 21, 20, c.h - 14)
    c.box(4, c.h - 16, 27, c.h - 1, 'K', 'W')
    c.fill(lambda x, y: True, brickwork, (5, c.h - 13, 26, c.h - 2)).rect(5, c.h - 15, 26, c.h - 14, 't').h_line(5, 26, c.h - 13, 'K').h_line(5, 26, c.h - 2, 'V')
    if puff:
        steam(c, 15, 10, 1.05)
    c.px[0:24, 16:32] = c.px[0:24, 0:16][:, ::-1]
    return c


def lit(c, x, y, w=12, h=18):
    """a tall window of small panes with lamplight behind it, a round head, a stone sill"""
    for j in range(h):
        for i in range(w):
            if j < 4 and math.hypot(i - (w - 1) / 2, (j - 4) * 1.4) > w / 2:
                continue
            edge = i in (0, w - 1) or j == 0 or j < 4 and math.hypot(i - (w - 1) / 2, (j - 4) * 1.4) > w / 2 - 1.2
            c.dot(x + i, y + j, 'K' if edge or j == h - 1 or (j - 4) % 5 == 0 or i % 4 == 0 and w > 8 else 'g' if j < h // 2 + 2 else 'G')
    return c.h_line(x - 1, x + w, y + h, 't').h_line(x - 1, x + w, y + h + 1, 'T').h_line(x - 1, x + w, y + h + 2, 'K')


def mill(door=True):
    """A cotton mill, 8 wide and 7 high: a stepped gable between two low wings, a cogwheel as tall as a man in a round hole of its wall, two chimneys behind."""
    c = Canvas(128, 112)
    for x in (12, 104):
        stack(c, x, x + 11, 10, 60)
    wall(c, 1, 46, 126, 111, brickwork)
    for x in range(30, 98):
        top = 46 - 8 * min(3, int(34 - abs(x - 63.5)) // 8)
        for y in range(max(12, top), 47):
            c.dot(x, y, 'K' if y == top or x in (30, 97) else 't' if y < top + 3 else 'T' if y == top + 3 else brickwork(x, y))
        if (34 - abs(x - 63.5)) % 8 < 1:
            c.v_line(x, max(12, top), top + 8, 'K')
    for a, b in ((1, 30), (97, 126)):
        c.box(a - 1, 43, b + 1, 48, 'K', 't').h_line(a, b, 47, 'T')
    for x in range(30, 98):
        for y in range(28, 78):
            d = math.hypot(x - 63.5, y - 52.5)
            if d < 25:
                c.dot(x, y, 'K' if d > 24 or 20 < d < 21 else 't' if d > 21 and (int(math.atan2(y - 52.5, x - 63.5) * 5) % 2) else 'T' if d > 21 else 'V')
    cog(c, 63.5, 52.5, 14.5, 10, 0, 6, 'V')
    c.box(0, 80, 127, 84, 'K', 't').h_line(1, 126, 83, 'T')
    for x in (10, 26):
        lit(c, x, 54)
        lit(c, x, 86)
    if door is False:
        lit(c, 42, 86)
    if door:
        c.box(54, 86, 73, 111, 'K', 't').box(57, 89, 70, 111, 'K', 'e').v_line(63, 90, 110, 'K').v_line(64, 90, 110, 'K').rect(59, 92, 61, 98, 'g').rect(66, 92, 68, 98, 'g').dot(62, 103, 't').dot(65, 103, 't')
    return turned(c)


def gear_lift():
    """THE GEAR LIFT, 8 wide and 9 high: two brick towers, a wheel as big as a house on each, chains, a platform with a railing at the foot of the shaft, a cloud of steam on each side.
    One steps on at the two middle columns of the lowest row."""
    c = Canvas(128, 144)
    c.fill(lambda x, y: True, lambda x, y: 'K' if y < 36 else 'V' if y % 4 == 3 or (x + y // 4 * 4) % 8 == 7 else 'K' if (x // 8 * 3 + y // 4) % 7 == 0 else 'V', (36, 26, 91, 143))
    for x in (38, 41, 86, 89):                                          # guide rails
        c.v_line(x, 26, 128, 'q').v_line(x + 1, 26, 128, 'Q')
    for x in (52, 75):                                                  # chains
        for y in range(26, 112):
            c.dot(x, y, 'R' if y % 4 < 2 else 'K').dot(x + 1, y, 'q' if y % 4 < 2 else 'R')
    for a in (2, 90):
        wall(c, a, 24, a + 35, 143, brickwork, 'tT')
        c.box(a - 2, 20, a + 37, 25, 'K', 't').h_line(a - 1, a + 36, 24, 'T')
        c.box(a - 1, 132, a + 36, 143, 'K', 't').h_line(a, a + 35, 141, 'T').h_line(a, a + 35, 142, 'T').h_line(a, a + 35, 137, 'T')
    c.box(30, 8, 97, 25, 'K', 'R').h_line(31, 96, 9, 'r').h_line(31, 96, 10, 'r').h_line(31, 96, 23, 'q').h_line(31, 96, 24, 'q')    # the beam over the shaft
    for x in range(36, 96, 8):
        c.dot(x, 13, 'r').dot(x + 1, 13, 'K').dot(x, 20, 'r').dot(x + 1, 20, 'K')
    for i in range(34, 94, 1):
        k = (i - 34) % 12
        c.dot(i, 14 + (k if k < 6 else 11 - k), 'q')
    cog(c, 63.5, 15, 11, 10, 0, 4, 'K')
    for x, t in ((27, 0), (100, .31)):
        cog(c, x, 62, 23, 12, t, 6, 'v')
        cog(c, x + (3 if x < 60 else -3), 102, 10, 9, t, 4, 'v')
    c.box(44, 112, 83, 131, 'K', 'q')                                   # the platform, seen from above
    for y in range(114, 128):
        for x in range(46, 82):
            c.dot(x, y, 'r' if (x + y) % 8 == 0 and x % 4 < 2 else 'R')
    for x in range(45, 83):
        c.dot(x, 129, 'g' if (x // 3) % 2 else 'K').dot(x, 130, 'g' if ((x + 1) // 3) % 2 else 'K')
    c.h_line(45, 82, 106, 't').h_line(45, 82, 107, 'K')
    for x in (45, 53, 61, 65, 73, 81):
        c.v_line(x, 106, 113, 't').v_line(x + 1, 107, 113, 'K')
    c.rect(44, 132, 83, 143, 'Q').h_line(44, 83, 132, 'K')
    for x in range(44, 84, 4):
        c.v_line(x, 133, 143, 'q')
    steam(c, 36, 118, .9)
    steam(c, 14, 13, 1)
    return turned(c)


def mill_gate(deep=False):
    """The gate in the town wall, 10 wide and 7 high: two square towers with a cog in each, chains to the bridge that lets down, an arch four wide to walk through; `deep`: a dark way in instead."""
    c = Canvas(160, 112)
    wall(c, 34, 22, 125, 111, brickwork)
    for x in range(34, 126):
        for y in range(16, 24):
            if y > 19 or (x + 2) // 8 % 2:
                c.dot(x, y, 'K' if y in (16, 23) or y == 20 and (x + 2) // 8 % 2 == 0 or y < 20 and (x + 2) % 8 in (0, 7) else 't' if y < 22 else 'T')
    for y in range(34, 112):
        for x in range(40, 120):
            u, r = abs(x - 79.5), 32.5
            d = math.hypot(u, (y - 62) * 1.15) - r if y < 62 else u - r
            if d < 0:
                a = (y - 84) / 28
                c.dot(x, y, 0 if not deep else 'K' if y < 84 or u > 18 + 13 * a else 'V' if a < .2 or (y in (91, 97, 104, 111)) or (int((x - 80) / (.55 + .45 * a) + 80) + (y > 97) * 4) % 8 == 0 else 'v' if a < .55 else 'W')
            elif d < 6:
                n = int(math.atan2(62 - y, x - 79.5) * 7) % 2 if y < 62 else y // 6 % 2
                c.dot(x, y, 'K' if d < 1 or d > 5 else 't' if n else 'T')
    for a in (0, 124):
        wall(c, a + 1, 10, a + 34, 111, brickwork, 'tT')
        for x in range(a, a + 36):
            for y in range(1, 12):
                if y > 5 or (x - a) // 6 % 2 == 0:
                    c.dot(x, y, 'K' if y in (1, 11) or x in (a, a + 35) or y < 7 and (x - a) % 12 in (0, 5) or y == 6 and (x - a) // 6 % 2 else 't' if y < 9 else 'T')
        cog(c, a + 17.5, 36, 11, 9, .1 if a else .4, 4, 'V')
        lit(c, a + 12, 60, h=20)
        c.box(a, 100, a + 35, 111, 'K', 't').h_line(a + 1, a + 34, 109, 'T').h_line(a + 1, a + 34, 110, 'T')
    for x in range(62, 98):
        for y in range(18, 34):
            if math.hypot(x - 79.5, (y - 26)) < 0:
                c.dot(x, y, 'K')
    return turned(c)


def put_gate(s, name='town gate', bank='mill', road='brick', top='lawn'):
    """the great gate; the road goes on behind its arch, so the crown of the arch lies above whoever walks through"""
    from galar_fit import fitted
    way_ = {(x, y) for x in (3, 4, 5, 6) for y in range(1, 7)}
    return fitted(s, name, [(mill_gate(), bank)], lambda x, y: road if 2 < x < 7 and y > 0 else top, walk={k for k in way_ if k[1] > 3}, over={k for k in way_ if k[1] < 4} | {(x, 0) for x in range(10)},
                  note='walk its middle four columns')


def gate_in(s, bank='mill'):
    from galar_camp import way_in
    return way_in(s, 'town gate, a way in', [(mill_gate(True), bank)], [(x, 6) for x in (3, 4, 5, 6)], 'a warp: the middle four of the last row are the way in')


def pipes(near):
    """`near`: a fence of thick iron pipes that joins and turns, for the foot of a wall"""
    n, e, s, w = near & 1, near & 2, near & 4, near & 8
    c = Canvas(16, 16)
    if e or w or not (n or s):
        a, b = 0 if w else 4, 15 if e else 11
        for y, k in zip(range(4, 13), 'KrRRRqqQK'):
            c.h_line(a, b, y, k)
    for on, a, b in ((n, 0, 12), (s, 4, 15)):
        if on:
            for x, k in zip(range(4, 13), 'KrRRRqqQK'):
                c.v_line(x, a, b, k)
    if not (n and s and not (e or w)) and not (e and w and not (n or s)) or near == 0:
        c.box(3, 3, 13, 13, 'K', 'R').h_line(4, 12, 4, 'r').v_line(4, 4, 12, 'r').h_line(5, 12, 12, 'Q').v_line(12, 5, 12, 'Q').box(6, 6, 10, 10, 'q', 'R')
    return c


# ---- houses of the streets ----------------------------------------------------------------------------------------------------------------

BUD = ['    KK    ', '   KllK   ', '  KlLlLK  ', ' KlLlLlLK ', ' KlLlLlLK ', '  KLlLLK  ', '   KKKK   ', ' KKK KKKK ', 'KlLKKlLLK ', ' KKK KKK  ', '          ']
DISC = ['   KKKK   ', '  KKrKKK  ', ' KKrKKKKK ', ' KrKeeKKK ', 'KKKe*eKKKK', 'KKKeeeKrKK', ' KKKKKrKK ', ' KKKKrKKK ', '  KKKKKK  ', '   KKKK   ', '          ']
SHIRTS = [' KK    KK ', 'KeeKKKKeeK', 'KeeeeeeeeK', 'KeKe**eKeK', ' KKee*eKK ', '  Kee*eK  ', '  Kee*eK  ', '  KeeeeK  ', '  KeeeeK  ', '  KKKKKK  ', '          ']


def brick_shop(sign, shown='cup'):
    """five wide and five high: a shop of the mill town, a sign like a cogwheel between two lit windows, a striped awning, the door at 3,4"""
    from galar_castle import SHOWN, SIGNS
    c = Canvas(80, 80)
    wall(c, 1, 8, 78, 79, brickwork, 'tT')
    c.box(0, 6, 79, 12, 'K', 't').h_line(1, 78, 11, 'T').h_line(1, 78, 7, '*')
    c.box(0, 40, 79, 44, 'K', 't').h_line(1, 78, 43, 'T')
    lit(c, 10, 17)
    lit(c, 58, 17)
    cog(c, 39.5, 22, 12, 12, 0, 1, '*')
    for y in range(11, 34):
        for x in range(28, 52):
            if math.hypot(x - 39.5, y - 22) < 10:
                c.dot(x, y, '*' if math.hypot(x - 39.5, y - 22) < 9 else 'K')
    c.art(35, 17, {**SIGNS, 'disc': DISC, 'shirt': SHIRTS}[sign])
    c.box(6, 53, 44, 75, 'K', 't').box(8, 55, 42, 73, 'K', 'g').rect(9, 65, 41, 72, 'G').v_line(25, 56, 72, 'K')
    for x in (12, 29):
        c.art(x, 64, SHOWN[shown], {'x': 'T'})
    c.box(56, 50, 73, 79, 'K', 't').box(59, 53, 70, 79, 'K', 'e').rect(61, 56, 68, 64, 'g').box(60, 55, 69, 65, 'K', 'g').v_line(64, 56, 64, 'K').dot(68, 70, '*').rect(68, 71, 68, 71, 't')
    for x in range(4, 48):
        for j in range(9):
            c.dot(x, 46 + j, 'K' if j == 0 or j == 8 or x in (4, 47) else ('*' if x // 4 % 2 else 'e') if j < 7 or x % 4 in (1, 2) else 'K')
    return c


def fire_station():
    """seven wide and six high: two great red gates for the engines, the door between them at 3,5, a bell in a little open tower"""
    c = Canvas(112, 96)
    wall(c, 1, 22, 110, 95, brickwork, 'tT')
    c.box(0, 20, 111, 26, 'K', 't').h_line(1, 110, 25, 'T').h_line(1, 110, 21, '*')
    c.box(42, 0, 69, 21, 'K', 'K').box(40, 0, 71, 5, 'K', 'e').h_line(41, 70, 1, 'r').box(42, 5, 46, 21, 'K', 't').box(65, 5, 69, 21, 'K', 't')
    for y, a in enumerate((2, 4, 5, 5, 6, 6, 7, 8)):
        c.h_line(56 - a, 55 + a, 8 + y, 'G').h_line(56 - a, 56 - a // 3, 8 + y, 'g')
    c.rect(54, 16, 57, 17, 'G')
    for x in (10, 26):
        lit(c, x, 30)
    c.box(43, 28, 68, 47, 'K', '*')
    flame = ['     K      ', '     KK     ', '    KeeK K  ', ' K KeeeKKeK ', ' KKeeeeeeeK ', ' KeeegeeeeK ', ' KeegggegeK ', ' KegggggeeK ', '  KegggeeK  ', '   KKKKKK   ']
    c.art(50, 33, flame)
    for a in (6, 70):
        for y in range(54, 96):
            for x in range(a, a + 36):
                u = abs(x - a - 17.5)
                top = 54 + 7 * (u / 18) ** 2
                if y >= top:
                    k = 'K' if y < top + 1 or u > 17 else 't' if y < top + 4 or u > 14 else 'K' if y < top + 5 or u > 13 or u < .6 else 'e'
                    if k == 'e' and ((x - a - 4) % 7 == 6 or y in (76, 77)):
                        k = 'K' if y != 76 else 'e'
                    if k == 'e' and 66 <= y <= 73:
                        k = 'g' if y < 70 else 'G'
                    c.dot(x, y, k)
    c.box(46, 62, 65, 95, 'K', 't').box(49, 65, 62, 95, 'K', 'e').box(51, 68, 60, 79, 'K', 'g').v_line(55, 69, 78, 'K').v_line(56, 69, 78, 'K').dot(60, 85, '*')
    return turned(c)


def inn():
    """The BUDEW DROP INN, seven wide and seven high: three floors of lit windows, a stepped gable with the bud on a round board, pillars and a green awning before the
    door at 3,6; the bud and the awning are the second canvas, letters of TOWN"""
    c = Canvas(112, 112)
    for x in (8, 92):
        stack(c, x, x + 11, 4, 30)
    wall(c, 1, 28, 110, 111, brickwork, 'tT')
    c.box(0, 24, 111, 30, 'K', 't').h_line(1, 110, 29, 'T').h_line(1, 110, 25, '*')
    for x in range(30, 82):
        k = int(abs(x - 55.5)) // 9
        top = 2 + k * 8
        for y in range(top, 32):
            c.dot(x, y, 'K' if y == top or x in (30, 81) else '*' if y < top + 2 else 'T' if y == top + 3 else 't' if y < top + 3 else brickwork(x, y))
        if x + .5 != 56 and abs(abs(x - 55.5) - (k + 1) * 9) < 1 and k < 2 and abs(x - 55.5) + 1 > (k + 1) * 9:
            c.v_line(x, top, top + 8, 'K')
    for y in (59, 83):
        c.box(0, y, 111, y + 2, 'K', 't')
    for x in (10, 26, 42):
        lit(c, x, 38)
        if x < 40:
            lit(c, x, 62)
            lit(c, x, 86)
    c.box(43, 88, 68, 111, 'K', 't').box(46, 91, 55, 111, 'K', 'q').box(48, 94, 53, 104, 'K', 'g').rect(49, 100, 52, 103, 'G')
    turned(c)
    d = Canvas(112, 112, {k: i for i, k in enumerate(' KrRq*wvVgGyYilL')})
    for x in range(36, 76):
        for j in range(14):
            u = abs(x - 55.5)
            top = 73 + int(u * u / 90)
            if 73 + j >= top and (j < 12 or x % 8 in (2, 3, 4, 5)):
                d.dot(x, 73 + j, 'K' if 73 + j == top or j == 13 or x in (36, 75) or j == 12 and x % 8 in (2, 5) else ('l' if x % 8 in (2, 3, 4, 5) else '*') if j < 9 else ('L' if x % 8 in (2, 3, 4, 5) else 'v'))
    for y in range(16, 40):
        for x in range(44, 68):
            r = math.hypot(x - 55.5, y - 27.5)
            if r < 11:
                d.dot(x, y, 'K' if r > 10 else 'y' if r > 8.7 else 'K' if r > 8 else '*')
    d.art(51, 23, BUD)
    return c, d


def fountain():
    """four wide and four high, letters of TOWN: a round basin, a cup on a foot, the water falls over its rim"""
    c = Canvas(64, 64, {k: i for i, k in enumerate(' KrRq*wvVgGyYilL')})
    for y in range(20, 64):
        for x in range(64):
            for cy, k in ((44, None), (38, 'top')):
                r = math.hypot((x - 31.5) / 31.5, (y - cy) / 19)
                if r <= 1:
                    if k is None:
                        c.dot(x, y, 'K' if r > .96 else 'V' if x > 44 else 'v')
                    else:
                        q = math.hypot((x - 31.5) / 26, (y - cy - 1) / 14.5)
                        c.dot(x, y, 'K' if r > .965 else ('w' if q > 1.04 else 'K') if q > 1 - .06 else 'V' if q > .94 or y < 30 and q > .72 else '*' if (x * 3 + y * 7) % 41 == 0 else 'g' if .52 < q < .6 or .8 < q < .84 else 'G')
    c.box(27, 22, 36, 42, 'K', 'w').v_line(35, 23, 41, 'V').v_line(34, 23, 41, 'v').h_line(27, 36, 41, 'v')
    for y in range(12, 26):
        for x in range(12, 52):
            r = math.hypot((x - 31.5) / 18, (y - 17) / (5 if y < 17 else 8))
            if r <= 1:
                c.dot(x, y, 'K' if r > .93 else 'G' if y < 18 and r < .75 else 'w' if y < 21 and x < 40 else 'v')
    for x in (15, 16, 21, 22, 29, 30, 41, 42, 47, 48, 33, 34):
        a = 21 + int(3 * math.cos((x - 31.5) / 12))
        for y in range(a, 41 if x in (29, 30, 33, 34) else 44):
            c.dot(x, y, '*' if (y + x) % 5 < 2 else 'g')
    for y in range(1, 17):
        r = 1.5 + max(0, (4 - y) * .4) + (y > 12)
        for x in range(26, 38):
            if abs(x - 31.5) < r:
                c.dot(x, y, '*' if x < 32 else 'g')
    for x, y in ((27, 4), (36, 4), (25, 7), (38, 7), (24, 11), (39, 11)):
        c.rect(x, y, x, y + 1, '*')
    return turned(c)


# ---- the canal ------------------------------------------------------------------------------------------------------------------------------

BLACK_WATER = {1: 'a4b4c8', 2: '64748c', 3: '404e68', 4: '36425a', 5: '2c364c', 7: 'd0c8bc', 8: 'b4aca4', 9: '8c8480', 10: '3c3440'}
DOCK_COLOURS = '30303c 7cb4e4 4c84c0 345c90 ec8c70 c85848 8c3c3c a8c884 709c58 4c703c f4d070 cc9440 e4e8ec a4acb8 687084'.split()
DOCK = {' ': 0, **{k: i + 1 for i, k in enumerate('KaAbrRqlLdyY*vV')}}


def container(colour='aAb', wide=5, high=3):
    """a freight container from the front: a flat lid, ribs, two leaves with rods at its left end, a white mark"""
    light, mid, dark = colour
    c = Canvas(wide * 16, high * 16, DOCK)
    m, n = c.w - 1, c.h - 1
    c.box(0, 2, m, n, 'K', mid).rect(1, 3, m - 1, 15, light).h_line(1, m - 1, 16, 'K')
    for x in range(4, m - 2, 8):
        c.v_line(x, 5, 13, mid)
    for y in range(18, n - 3):
        for x in range(1, m):
            c.dot(x, y, light if x % 8 == 2 else dark if x % 8 in (6, 7) else mid)
    c.h_line(1, m - 1, 17, light).h_line(1, m - 1, n - 3, 'K').h_line(1, m - 1, n - 2, dark).h_line(1, m - 1, n - 1, dark)
    for x in (1, m - 4):
        c.rect(x, 17, x + 3, n - 1, 'v').v_line(x + 3 if x == 1 else x, 17, n - 1, 'K')
    if wide > 3:
        c.rect(m - 31, 22, m - 8, 33, '*').h_line(m - 31, m - 8, 34, dark)
        c.art(m - 28, 24, ['  VV    VV    VV  ', ' VVVV  VVVV  VVVV ', 'VVVVVVVVVVVVVVVVVV', 'VV VVVV VVVV VVVVV', '  VV    VV    VV  ', '                  ', 'VVVVVVVVVVVVVVVVVV'])
    return c


def crane():
    """seven wide and eight high: four iron legs astride the quay, a cabin, an arm out to the right with a crate on its chain"""
    c = Canvas(112, 128, DOCK)
    def beam(x0, y0, x1, y1, w=2):
        n = max(abs(x1 - x0), abs(y1 - y0))
        for grow, k in ((1, 'K'), (0, 'y')):
            for i in range(n + 1):
                x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
                c.rect(round(x) - grow, round(y) - grow, round(x) + w - 1 + grow, round(y) + w - 1 + grow, k)
    for x in range(20, 100, 10):
        beam(x, 26, x + 5, 16, 1); beam(x + 5, 16, x + 10, 26, 1)
    beam(12, 15, 104, 15); beam(12, 26, 108, 26, 3)
    for a in (8, 48):
        beam(a, 34, a, 120, 4)
    beam(10, 90, 48, 60, 2); beam(10, 60, 48, 90, 2)
    beam(8, 52, 50, 52, 3); beam(8, 96, 50, 96, 3)
    for a in (8, 48):
        c.v_line(a + 3, 36, 119, 'Y').box(a - 4, 118, a + 8, 127, 'K', 'V').h_line(a - 3, a + 7, 119, 'v')
    c.box(12, 27, 46, 51, 'K', 'R').rect(13, 28, 45, 29, 'r').rect(13, 48, 45, 50, 'q').box(28, 32, 43, 43, 'K', 'a').rect(36, 37, 42, 42, 'A').v_line(35, 33, 42, 'K')
    c.box(15, 33, 24, 47, 'K', 'v')
    beam(30, 2, 14, 15, 1); beam(30, 2, 84, 15, 1); c.box(27, 0, 34, 14, 'K', 'y')
    for y in range(29, 74):
        c.dot(92, y, 'K' if y % 4 == 3 else 'v').dot(93, y, 'K' if y % 4 == 3 else 'V')
    for i in range(12):
        c.dot(92 - i, 74 + i, 'K').dot(93 + i, 74 + i, 'K')
    c.box(78, 85, 107, 106, 'K', 'Y').h_line(79, 106, 86, 'y').h_line(79, 106, 95, 'K').h_line(79, 106, 96, 'y')
    for x in (84, 92, 100):
        c.v_line(x, 86, 105, 'K')
    return c


def iron_bridge(wide=5):
    """from bank to bank, three high: planks between two iron parapets, the nearer one on an arch"""
    c = Canvas(wide * 16, 48, DOCK)
    m = c.w - 1
    c.rect(0, 12, m, 35, 'Y')
    for x in range(0, c.w, 8):
        c.v_line(x, 12, 35, 'q').v_line(x + 1, 12, 35, 'y')
    for a, b in ((2, 12), (28, 40)):
        c.rect(0, a, m, b, 'V' if a > 9 else 0) if a > 9 else None
        c.h_line(0, m, a, 'K').h_line(0, m, a + 1, '*').h_line(0, m, a + 2, 'v').h_line(0, m, a + 3, 'K').h_line(0, m, b - 1, 'v').h_line(0, m, b, 'K')
        for x in range(0, c.w, 8):
            for y in range(a + 4, b - 1):
                q = (y - a - 4) % 7
                c.dot(x + q, y, 'K').dot(x + 7 - q, y, 'K')
        for x in (0, m - 6):
            c.box(x, a - 2, x + 6, b + 1, 'K', 'V').v_line(x + 1, a - 1, b, 'v').h_line(x + 1, x + 5, a - 1, '*')
    for x in range(8, m - 7):
        h = 41 + int(6 * (abs(x - m / 2) / (m / 2 - 8)) ** 2)
        c.v_line(x, 41, h, 'V').dot(x, h, 'K')
    return c


def bollard():
    c = Canvas(16, 16, DOCK)
    c.box(4, 3, 11, 14, 'K', 'V').box(2, 1, 13, 6, 'K', 'v').h_line(3, 11, 2, '*').v_line(5, 7, 13, 'v')
    return c


def dock_crates():
    """two wide, two high"""
    c = Canvas(32, 32, DOCK)
    for x, y in ((0, 14), (15, 14), (7, 0)):
        c.box(x, y, x + 16, y + 17, 'K', 'Y').h_line(x + 1, x + 15, y + 1, 'y').h_line(x + 1, x + 15, y + 2, 'y').h_line(x + 1, x + 15, y + 5, 'K').h_line(x + 1, x + 15, y + 11, 'K').rect(x + 6, y + 6, x + 10, y + 10, '*')
    return c


BANKS_['dock'] = DOCK_COLOURS


def lift_head():
    """where the lift arrives on the terrace, seven wide and five high: two short towers, the great wheel between them, the platform under it (door 3,4)"""
    c = Canvas(112, 80)
    wall(c, 1, 20, 34, 79, brickwork, 'tT')
    c.box(0, 16, 36, 22, 'K', 't').h_line(1, 35, 21, 'T').box(0, 70, 35, 79, 'K', 't').h_line(1, 34, 77, 'T')
    c.rect(36, 30, 75, 79, 'V').v_line(35, 23, 79, 'K')
    for x in (38, 41):
        c.v_line(x, 30, 79, 'q')
    c.box(30, 20, 81, 33, 'K', 'R').h_line(31, 80, 21, 'r').h_line(31, 80, 32, 'q')
    for x in range(36, 56, 8):
        c.dot(x, 26, 'r').dot(x + 1, 26, 'K')
    cog(c, 55.5, 21, 16, 12, 0, 4, 'K')
    cog(c, 17.5, 46, 11, 10, 0, 4, 'v')
    c.box(43, 48, 68, 79, 'K', 'q')
    for y in range(50, 78):
        for x in range(45, 67):
            c.dot(x, y, 'r' if (x + y) % 8 == 0 and x % 4 < 2 else 'R')
    for x in range(44, 68):
        c.dot(x, 77, 'g' if (abs(x - 55.5) // 3) % 2 else 'K').dot(x, 78, 'g' if (abs(x - 55.5) // 3 + 1) % 2 else 'K')
    steam(c, 36, 62, .8)
    return turned(c)


def flagstones(s, c='#'):
    """the ground of the mill town: `r` grey setts within a kerb, and `#` the worn slabs for the streets through them (no rim of their own, so four pieces and any width)"""
    from build import FIRST, Layer
    from galar import setts, SLABS, way, WAY
    way(s, 'r', 'grey setts within a kerb', setts, joins='#cdkS%bB', thin=False)
    s.know('brick', s.letters['r']['blob'])
    p = Canvas(16, 16, WAY)
    for y in range(16):
        for x in range(16):
            p.dot(x, y, SLABS[y][x])
    i = s.ground_tile([Layer(p, 'way')])
    s.letters[c] = {'name': 'flagstones', 'fill': [i]}
    s.grounds['flagstones'] = s.meta[i - FIRST][:4]
