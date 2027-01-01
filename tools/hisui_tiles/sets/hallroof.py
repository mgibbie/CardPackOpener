"""HisuiHallRoof: on the roof of the GALAXY TEAM's hall. Copper gone green, a ridge of stone, a walk of planks round it, two great
MAGIKARP of stone standing on their chins at its ends, and the whole land behind."""
import math

import grounds
from hisui_inside import WAY, Inside, ball, ellipse, flipped, line, palette, polygon
from canvas import Canvas

ROOF = 'K 24302e a c4ecd0 b 94ccac c 68b094 d 448878 e 2c5c58 s f4ecdc S d0c4b0 z 948a80 w b89878 W 94745a x 6e5444 X 4c3a34 y fcdc74 Y cc9434'
KARP = 'K 3a3230 * fffaec a f0e6d0 b d8caae c b4a48c d 8a7a6c e 645850 y fce080 Y e4b448 o b47c30 O 7c5428 k 1c1c28 w b8e4f4 g 8cac84 G 688c70'
FAR = 'a 78b4e8 b 98c8f0 c b8dcf4 d d4ecf8 * ffffff h a8bcd8 H 8ca4c8 i 7088b0 l a4cc90 m 80b47c n 5c9470 o 447860 r c0d4a0 u 6c8cb0 t b87860'
BANNER = 'K 24303c b 5084c4 B 2e4e88 * ffffff s f0d8a8 S b89060 w dcdce8'
SPINE = ((17, 63, 11), (24, 60, 14.5), (36, 53, 17), (47, 41, 15), (52, 28, 11), (51, 17, 7.5), (47, 9, 5.5))


def karp(w=5, h=6):
    """a MAGIKARP of pale stone: it stands on its chin, its body goes up in a bow and its tail over its back; it looks W"""
    c = Canvas(w * 16, h * 16, palette(KARP)[0])
    c.bank = 'karp'
    pts = []
    for (x0, y0, r0), (x1, y1, r1) in zip(SPINE, SPINE[1:]):
        n = 14
        for k in range(n):
            t = k / n
            pts.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t))
    run = [0]
    for p, q in zip(pts, pts[1:]):
        run.append(run[-1] + math.hypot(q[0] - p[0], q[1] - p[1]))

    def near(x, y):
        best = None
        for k, (a, b, r) in enumerate(pts):
            d = math.hypot(x - a, y - b) - r
            if best is None or d < best[0]:
                best = d, k
        return best

    # the fins first, the body covers their feet: a crown of three points on the back, the tail in two leaves
    crown = ((33, 40), (30, 27), (25, 20), (24, 28), (15, 21), (16, 32), (6, 32), (13, 43), (25, 48))
    polygon(c, crown, 'K')
    inner = [(x + (24 - x) * .14, y + (38 - y) * .14) for x, y in crown]
    polygon(c, inner, lambda x, y: 'O' if (x * 2 - y) % 9 in (0, 1) and y > 26 else 'y' if y < 33 else 'Y')
    for leaf in (((49, 14), (44, 2), (33, 0), (24, 4), (33, 9), (42, 15)), ((52, 15), (52, 4), (59, 0), (70, 1), (67, 8), (56, 17))):
        polygon(c, leaf, 'K')
        mx, my = sum(p[0] for p in leaf) / 6, sum(p[1] for p in leaf) / 6
        polygon(c, [(x + (mx - x) * .22, y + (my - y) * .22) for x, y in leaf], lambda x, y: 'o' if (x + y * 2) % 7 == 0 else 'y' if y < 7 else 'Y')
    tones = '*abcd'
    for y in range(c.h):
        for x in range(c.w):
            d, k = near(x, y)
            if d > 0:
                continue
            a, b, r = pts[k]
            if d > -1.4:
                c.dot(x, y, 'K')
                continue
            tx, ty = pts[min(k + 1, len(pts) - 1)][0] - pts[max(k - 1, 0)][0], pts[min(k + 1, len(pts) - 1)][1] - pts[max(k - 1, 0)][1]
            n = math.hypot(tx, ty)
            side = ((x - a) * -ty + (y - b) * tx) / n / r                  # -1 at the back, 1 at the belly
            lit = ((x - a) + (y - b) * 1.1) / r
            v = 1 if lit < -.45 else 2 if lit < .5 else 3
            if k > 20 and side < .62:                                       # scales, big ones, each a bow with a dark rim
                u, across = run[k] / 7.5, side * r / 7
                row = math.floor(u)
                fu, fa = u - row, (across + row % 2 * .5) % 1 - .5
                rim = (fu - .15) ** 2 * 1.1 + (fa * 1.15) ** 2 * 1.6
                if .30 < rim < .52 and fu > .3 or fu < .12 and abs(fa) > .38:
                    v += 1
                elif rim < .07:
                    v -= 1
            elif side >= .62 and k > 12:
                v = 1 if lit < .3 else 2
                if int(run[k]) % 6 == 0:
                    v += 1
            c.dot(x, y, tones[max(0, min(4, v))])
    # the gill, the round eye, the thick lips, two long whiskers, the fin at its side
    for y in range(44, 76):
        for x in range(20, 44):
            q = ((x - 20) / 12.5) ** 2 + ((y - 59) / 14.5) ** 2
            if .86 < q < 1.06 and x > 27 and c.get(x, y) not in (0, 1):
                c.dot(x, y, 'd')
    ball(c, 20, 55, 6.2, '***ab', 'K')
    ellipse(c, 19, 55, 2.6, 2.8, 'k'), c.rect(17, 53, 18, 54, '*')
    ellipse(c, 8.5, 64, 6, 5.4, 'K'), ellipse(c, 8.5, 63.6, 4.8, 4.2, lambda x, y, d: 'y' if y < -1 else 'Y'), ellipse(c, 7, 64.4, 2.6, 1.9, 'k')
    line(c, 13, 60, 9, 48, 1.3, 'K'), line(c, 9, 48, 3, 45, 1.2, 'K'), line(c, 13, 60, 9.4, 48, .4, 'Y'), line(c, 9, 48, 3.4, 45, .4, 'y')
    line(c, 15, 70, 12, 78, 1.3, 'K'), line(c, 15, 70, 12, 77, .4, 'Y')
    fin = ((33, 58), (45, 53), (58, 57), (53, 64), (58, 70), (44, 70), (34, 66))
    polygon(c, fin, 'K'), polygon(c, [(x + (44 - x) * .15, y + (62 - y) * .2) for x, y in fin], lambda x, y: 'o' if (y - x // 6) % 5 == 0 else 'y' if y < 61 else 'Y')
    # it lies on a block of stone; moss where the rain stays
    c.box(4, 77, 69, 94, 'K', 'b').rect(5, 78, 68, 81, 'a').h_line(5, 68, 78, '*').h_line(5, 68, 82, 'd').h_line(5, 68, 93, 'd').h_line(5, 68, 92, 'c').v_line(68, 79, 92, 'c').v_line(67, 83, 92, 'c')
    for x in (20, 37, 53):
        c.v_line(x, 83, 92, 'd').v_line(x + 1, 83, 91, 'a')
    ellipse(c, 34, 75, 24, 3, 'K')
    for x, n in ((9, 5), (30, 3), (44, 7), (60, 4)):
        c.h_line(x, x + n, 82, 'G').h_line(x, x + n - 1, 81, 'g').v_line(x + 1, 83, 84 + n % 2, 'G')
    return c


def tiles(x, y):
    """courses of copper, 8 high: half rounds side by side, from left to right light and dark"""
    u, v = x % 8, y % 8
    if v == 7:
        return 'e'
    if u == 7:
        return 'd' if v < 6 else 'e'
    return 'b' if u in (1, 2) and v < 6 else 'd' if u == 6 or v == 6 else 'c'


def planks(x, y):
    v = y % 8
    return 'x' if v == 7 else 'w' if v == 0 and x % 16 not in (3, 4) or v == 4 and 5 < (x + y // 8 * 7) % 16 < 10 else 'W'


def roof(x, y, near):
    d = {b: far for b, far in ((1, y), (4, 15 - y), (8, x), (2, 15 - x)) if not near & b}
    n, s, w, e = d.get(1, 99), d.get(4, 99), d.get(8, 99), d.get(2, 99)
    side = min(w, e)
    if side < 6 and n > side:                                              # the stones down its ends
        return 'K' if side in (0, 5) or s == 0 else ('s' if w < e else 'S') if side < 3 or y % 8 < 4 else 'S' if w < e else 'z'
    if n < 10:                                                             # the ridge
        return 'K' if n in (0, 9) else 's' if n < 3 else 'z' if n == 8 or x % 16 == 15 or n == 4 else 'S'
    if n < 12:
        return 'e'
    if s < 5:
        return 'K' if s in (0, 4) else 'a' if s == 3 else 'c'
    return tiles(x, y)


def rail(x, y, near):
    """a low rail of dark wood before the lower roof"""
    under = tiles(x, y)
    if near & 10:                                                          # it runs W to E
        post = x % 16 in (0, 1, 2, 3)
        if post and y > 1:
            return 'K' if x == 3 or y in (2, 15) else 'w' if x == 0 else 'W' if x == 1 else 'x'
        if y in (4, 8, 11, 14):
            return 'K'
        if y in (5, 6, 7, 12, 13):
            return 'w' if y in (5, 12) else 'W' if y == 6 else 'x'
        return 'e' if 8 < y < 11 or y == 15 else under
    if x in (5, 10):
        return 'K'
    if 5 < x < 10:
        return 'K' if y in (0, 5) and near & 5 != 5 else 'w' if x == 6 else 'W' if x < 9 else 'x'
    return under


def make(general):
    s = Inside('HallRoof', {'roof': ROOF, 'karp': KARP, 'far': FAR, 'banner': BANNER}, 3, without=('wood', 'cloth', 'cloth2', 'cloth3', 'glass'))
    let = lambda b: s.alphabet[b][0]
    walk = s.square('roof', planks)
    s.under['walk', 'open'] = s.under['walk', 'floor'] = s.words(walk)
    s.letters['.'] = {'name': 'the walk of planks', 'fill': [walk]}
    s.letters['R'] = grounds.letter(s, 'the ridge: a cap of stone and copper tiles down to its foot, 2 rows or more', 'roof', let('roof'), roof, ground=None, solid=True)
    s.letters['R'].pop('inner'), s.letters['R'].pop('thin')
    cop = s.square('roof', tiles)
    s.under['copper', 'open'] = s.words(cop)
    s.letters['t'] = {'name': 'the lower roof, copper, outside the rail', 'fill': [cop], 'solid': True}
    s.letters['='] = grounds.letter(s, 'rail, 1 wide', 'roof', let('roof'), rail, ground=None, solid=True)
    s.letters['='].pop('inner')
    near = lambda x, y, n: 'd' if not n & 4 and y > 7 or not n & 4 and y > 5 and (x // 4 + y) % 3 == 0 else 'c'
    top_, mid, low = (s.square('far', c) for c in (lambda x, y: 'b' if y > 11 or y > 9 and x % 8 < 4 else 'a', lambda x, y: 'c' if y > 9 or y > 7 and x % 8 < 4 else 'b', lambda x, y: 'd' if y > 6 or y > 4 and x % 8 < 4 else 'c'))
    s.letters['s'] = {'name': 'sky, light towards the land: 3 rows', 'blob': [top_] * 3 + [mid] * 3 + [low] * 3, 'thin': {'v': [top_, mid, low], 'h': [low] * 3, 'one': low}, 'solid': True, 'edges': True}
    def woods(x, y, n):
        y0 = y if not n & 1 else y + 16
        h = 4 + 2 * math.sin(x / 16 * 2 * math.pi) + 1.4 * math.sin(x / 16 * 6 * math.pi)
        if y0 < h:
            return 'd'
        if y0 < h + 1.2:
            return 'l'
        if not n & 4 and y > 11:
            return 'o' if y > 13 or (x + y) % 4 < 2 else 'n'
        q = (x + y // 4 * 5) % 8
        return 'l' if y % 4 == 0 and q in (2, 3) else 'n' if y % 4 == 2 and q in (5, 6) or y % 4 == 3 and q == 5 else 'm'
    s.letters['l'] = grounds.letter(s, 'the woods of the land, far below', 'far', let('far'), woods, ground=None, solid=True)
    s.letters['l'].pop('inner')  # one row of it is the usual
    s.under['sky', 'mid'], s.under['sky', 'low'], s.under['sky', 'top'], s.under['woods', 'top'], s.under['woods', 'row'] = s.words(mid), s.words(low), s.words(top_), s.words(s.letters['l']['thin']['h'][1]), s.words(s.letters['l']['thin']['h'][1])
    put = lambda name, c, looks, **k: s.put(name, c, looks, 0, shadow=False, **k)
    k = karp()
    s.under['ridge', 'open'] = s.words(s.letters['R']['blob'][4])
    put('stone MAGIKARP, it looks W', k, ['walk'], over=3, note='its first three rows go over whoever stands behind it')
    put('stone MAGIKARP, it looks E', flipped2(k, s), ['walk'], over=3)
    put('the great mountain', mountain(s), ['far'], rows=['top', 'mid', 'low', 'wood'][:4]) if s.under.update({('far', 'top'): s.words(top_), ('far', 'mid'): s.words(mid), ('far', 'low'): s.words(low), ('far', 'wood'): s.under['woods', 'top']}) is None else None
    put('far hills', hills(s), ['far'], rows=['low', 'wood'])
    put('cloud', cloud(s), ['far'], rows=['mid'])
    put('roofs of the village', village(s), ['woods'], rows=['row'])
    put('gable with a door', gable(s), ['walk'], way={(1, 2): 0x69}, door=[1, 2], note='the door is the middle of its last row')
    put('flag on a pole', pole(s), ['walk'], over=2, note='a flag: it will move')
    put('stone lantern', lantern(s), ['walk'], over=1)
    put('a sign scratched into the planks', sign(s), ['walk'], solid=[[0]])
    s.table['border'] = [[s.letters['t']['fill'][0]] * 2] * 2
    return s, "the roof of the GALAXY TEAM's hall"


def flipped2(c, s):
    n = s.paper(c.w // 16, c.h // 16, c.bank)
    n.px[:] = c.px[:, ::-1]
    return n


def mountain(s):
    """the great mountain in the middle of the land, white above, blue below: 9 x 4"""
    c = s.paper(9, 4, 'far')
    peak = ((0, 62), (18, 50), (34, 40), (48, 22), (58, 16), (66, 5), (74, 3), (82, 14), (92, 20), (104, 38), (122, 48), (143, 62))
    def top(x):
        for (a, b), (p, q) in zip(peak, peak[1:]):
            if a <= x <= p:
                return b + (q - b) * (x - a) / (p - a)
        return 99
    def tone(x, y):
        t = top(x)
        ridge = 72 + 5 * math.sin(y / 5) + (y - 10) * .12
        snow = 30 + 5 * math.sin(x * .55) + 3 * math.sin(x * 1.3)
        lit = x < ridge
        if y < snow:
            return '*' if lit and y > t + .5 else 'd' if lit or (x + y // 3) % 11 < 3 else 'h'
        if y > 52:
            return 'h' if lit else 'H'
        fold = math.sin((x - 72) / 9 - (y - 20) / (14 if lit else -14)) + .35 * math.sin(x / 3.1 + y / 7)
        return 'h' if lit and fold > -.35 else 'H' if lit or fold > .1 else 'i'
    c.fill(lambda x, y: y >= top(x) and y < 60 + 2 * math.sin(x / 3), tone)
    return c


def hills(s):
    c = s.paper(6, 2, 'far')
    f = lambda x: 21 - 9 * math.exp(-((x - 30) / 17) ** 2) - 13 * math.exp(-((x - 62) / 14) ** 2)
    return c.fill(lambda x, y: 2 + abs(x - 47) * .02 < x < 94 and f(x) <= y < 22, lambda x, y: 'c' if y < f(x) + 1 else 'h' if (x - f(x)) % 40 < 22 else 'H').fill(lambda x, y: False, 'h')


def cloud(s):
    c = s.paper(3, 1, 'far')
    c.fill(lambda x, y: any(((x - a) / r) ** 2 + ((y - 10) / q) ** 2 <= 1 for a, r, q in ((12, 9, 4), (23, 10, 7.5), (35, 9, 5))) and y <= 11, lambda x, y: 'd' if y > 9 else '*')
    return c


def village(s):
    """four small roofs between the trees, 4 x 1"""
    c = s.paper(4, 1, 'far')
    for x, y, w in ((2, 6, 13), (18, 4, 14), (34, 7, 13), (49, 5, 13)):
        c.fill(lambda a, b: y <= b < y + 5 and x + (y + 4 - b) * .6 <= a <= x + w - (y + 4 - b) * .6, lambda a, b: 'u' if b < y + 2 else 'i')
        c.rect(x + 2, y + 5, x + w - 2, y + 8, 'r').h_line(x + 2, x + w - 2, y + 8, 'o').rect(x + w // 2, y + 6, x + w // 2 + 1, y + 7, 't')
    return c


def gable(s):
    """the head of the stair: a small house of planks with a copper roof, three wide"""
    c = s.paper(3, 3, 'roof')
    c.box(5, 18, 42, 47, 'K', 'W')
    for x in range(8, 42, 5):
        c.v_line(x, 19, 46, 'x').v_line(x + 1, 19, 46, 'w')
    c.fill(lambda x, y: 2 <= y <= 20 and abs(x - 23.5) <= 9 + y * .72 + (y > 16) * (y - 16) * .3, 'K')
    c.fill(lambda x, y: 6 <= y <= 19 and abs(x - 23.5) <= 8 + y * .72 + (y > 16) * (y - 16) * .3, lambda x, y: 'a' if y == 18 else 'c' if y == 19 else tiles(x, y + 2))
    c.box(12, 1, 35, 6, 'K', 'S').h_line(13, 34, 2, 's').h_line(13, 34, 5, 'z')
    c.box(15, 23, 32, 47, 'K', 'X').box(17, 25, 30, 47, 'K', 'W').rect(18, 26, 29, 46, 'W').v_line(18, 26, 46, 'w').v_line(23, 26, 46, 'x').v_line(24, 26, 46, 'w')
    c.rect(20, 28, 27, 33, 'K').rect(21, 29, 26, 32, 'y').v_line(23, 29, 32, 'K').v_line(24, 29, 32, 'Y')
    return c.dot(27, 38, 'y').dot(27, 39, 'Y')


def pole(s):
    c = s.paper(2, 3, 'banner')
    c.rect(3, 4, 6, 45, 'K').v_line(4, 5, 44, 's').v_line(5, 5, 44, 'S').rect(2, 2, 7, 5, 'K').rect(3, 3, 6, 4, 's').box(1, 41, 8, 46, 'K', 'S').h_line(2, 7, 42, 's')
    c.fill(lambda x, y: 6 <= x <= 30 and 7 + math.sin(x / 4.5) * 1.6 <= y <= 25 + math.sin(x / 4.5) * 1.6, 'K')
    c.fill(lambda x, y: 7 <= x <= 29 and 8 + math.sin(x / 4.5) * 1.6 <= y <= 24 + math.sin(x / 4.5) * 1.6, lambda x, y: 'B' if math.sin(x / 4.5) < -.5 else 'b')
    return c.fill(lambda x, y: 6 < (x - 18) ** 2 + (y - 16 - math.sin(x / 4.5) * 1.6) ** 2 <= 26, '*').fill(lambda x, y: abs(x - 18) + abs(y - 16) <= 1, '*')


def lantern(s):
    c = s.paper(1, 2, 'karp')
    c.box(3, 26, 12, 30, 'K', 'b').h_line(4, 11, 27, '*').box(5, 19, 10, 26, 'K', 'b').v_line(6, 20, 25, 'a').v_line(9, 20, 25, 'c')
    c.box(3, 10, 12, 19, 'K', 'b').v_line(4, 11, 18, '*').rect(6, 12, 9, 17, 'K').rect(7, 13, 8, 16, 'e')
    return c.fill(lambda x, y: 4 <= y <= 10 and abs(x - 7.5) <= 2 + (y - 4) * 1, 'K').fill(lambda x, y: 5 <= y <= 9 and abs(x - 7.5) <= 1 + (y - 4) * 1, lambda x, y: '*' if x < 7 else 'b' if x < 11 else 'c').rect(7, 2, 8, 4, 'K')


def sign(s):
    c = s.paper(1, 1, 'roof')
    c.art(2, 4, ['X          X', 'X    XX    X', ' X  X  X  X ', ' X X XX X X ', '  XX XX XX ', '  X   X  X '])
    return c
