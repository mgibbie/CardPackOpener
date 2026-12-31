"""What the two lakes have of their own: still water, deep in the middle, a shore of flat stones, the bare rock of the isle with its smooth wall, three old
pines on a flat rock at the lip of the fall."""
import math

from build import Layer
from canvas import Canvas
from hisui import LEAF, ROCK, SEA, LETTERS, around, bank, rim, tile
from hisui_plants import shade, stone, tufts

RUST = ['f4f0e6', 'dcd6ca', 'bcb6ac', '94908a', '6c6a6a', 'a8b860', '74883c', '3a2826', *'f0c8a0 dca478 c08058 9c5c48 744238 503034'.split(), '1e1a24']          # the bank `rust`: the rock of the ring in the red land


def deeper(colours, by=.70):
    """the bank of the water again, for the deep"""
    out = []
    for c in colours:
        r, g, b = (int(c[i:i + 2], 16) for i in (0, 2, 4))
        out.append('%02x%02x%02x' % (int(r * by * .82), int(g * by * .94), int(b * (by + .1))))
    a, b = colours[13], out[13]                                         # the step between the two
    return out[:14] + [''.join('%02x' % ((int(a[i:i + 2], 16) + int(b[i:i + 2], 16)) // 2) for i in (0, 2, 4))]


SHORE_WAVES = ((3, 3, 4, 4, 5, 5, 5, 4, 4, 3, 3, 2, 2, 2, 2, 3), (2, 2, 3, 3, 4, 5, 5, 5, 4, 4, 3, 3, 2, 2, 2, 2))


def drop(x, y, near):
    """the edge of the deep: a band half as dark, then the deep; clear where the shallows are"""
    d, at = rim(x, y, near, 8, SHORE_WAVES, 4)
    if not at:
        return 'A'
    return None if d < 1 else 'L' if d < 4 else 'A'


def flat_stones(x, y, near):
    """flat stones that lie along the shore, half in the water; and the bank behind them"""
    k = _stone(x, y, near)
    return k or bank(x, y, near)


def _stone(x, y, near):
    d, at = rim(x, y, near)
    if not at or len(at) > 1 and at not in ('nw', 'sw', 'in', 'is'):
        return None
    along = x if at in ('n', 's') else y if at == 'w' else (x + y) % 16 if at in ('nw', 'sw') else None
    if along is None:
        return None
    start, size, lift = ((0, 10, 0), (10, 6, 1))[along > 9]
    a = along - start
    lo, hi = (2 + lift, 8 + lift) if at in ('n', 'nw') else (0 + lift, 6)
    if d < lo or d > hi or a >= size - 1:
        return None
    if (a == 0 or a == size - 2) and d in (lo, hi):
        return None
    return '*' if d == lo and a in (1, 2, 3) else 'K' if d == hi else 'e' if d < hi - 1 else 'o'


def lake(s, c='O', deep='Q'):
    """`O` the lake, light water with flat stones along its shore; `Q` the deep in its middle (lay it two tiles inside)"""
    water, sea, new = s.grounds['water'], s.banks['sea'], s.banks['deep']
    one = lambda near: s.cell([Layer(tile(near, flat_stones, LEAF), 'leaf')], 0, 0, water, False, 0x10)
    fill = s.metatile(water, [0] * 4, 0x10)
    s.letters[c] = {'name': 'lake with flat stones along its shore', 'level': 1, **around(lambda near: one(near) or fill), 'joins': 'CKXpQR'}
    s.letters['p']['joins'] += 'OQR'
    dark = [w & 0xFFF | new << 12 for w in water]
    s.grounds['deep water'] = dark
    full = s.metatile(dark, [0] * 4, 0x10)
    s.letters[deep] = {'name': 'the deep of the lake', 'level': 1, **around(lambda near: full if near == 255 else s.cell([Layer(tile(near, drop, SEA), 'deep')], 0, 0, water, False, 0x10) or full), 'joins': 'CKXR'}
    return s


def dome(open_=False, w=7, h=5):
    """the bare rock of the isle: broad planes, the lake's old water marks round its foot, and in it a wall too smooth to be true, or the way in"""
    c = Canvas(w * 16, h * 16, ROCK)
    W_, H_ = w * 16, h * 16
    line = [(1, 14), (5, 26), (13, 38), (19, 41), (27, 60), (35, 72), (43, 76), (52, 71), (61, 55), (70, 52), (79, 57), (86, 50), (93, 33), (101, 27), (107, 14), (110, 8)]

    def high(x):
        for (x0, y0), (x1, y1) in zip(line, line[1:]):
            if x0 <= x <= x1:
                return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
        return 0
    jog = (0, 1, 1, 2, 2, 1, 0, 0, -1, -1, 0, 0, 1, 0, -1, 0)
    ridges = [(9, 6), (27, 18), (43, 40), (54, 66), (68, 74), (80, 88), (93, 104)]      # where each plane begins: x at the head, x at the foot
    inks = 'babcdbde'
    for x in range(W_):
        for y in range(H_):
            z = H_ - 3 - y
            if z < 0 or z > high(x):
                continue
            t_ = y / H_
            n = sum(x > a + (b - a) * t_ + jog[y // 2 % 16] for a, b in ridges)
            edge = any(abs(x - (a + (b - a) * t_ + jog[y // 2 % 16])) < .8 for a, b in ridges)
            k = 'abcdef'.index(inks[n])
            step = 46 + jog[(x // 2) % 16] * 2 + (n % 3) * 5              # a ledge half way up breaks each plane
            if y > step:
                k += 1
            elif y > step - 2:
                k -= 1
            if edge and n > 2:
                k += 1
            if z > high(x) - 3:
                k -= 1
            c.dot(x, y, 'abcdef'[max(0, min(5, k))])
            if z in (9 + jog[x // 3 % 16] // 2, 14 + jog[(x // 3 + 5) % 16] // 2):       # old marks of the water
                c.dot(x, y, 'e' if n < 5 else 'f')
            if z > high(x) - 8 - jog[x % 16] * 2 and high(x) > 48 and x < 90:            # moss on its heads
                c.dot(x, y, 'm' if z > high(x) - 5 and n < 5 else 'M')
    for x in range(W_):                                                 # it stands in its own scree, on no ruled line
        n = (0, 1, 2, 2, 1, 0, 0, 1, 3, 3, 2, 1, 1, 0, 1, 2, 1)[x // 2 % 17]
        if abs(x - W_ / 2) > 17:
            c.rect(x, H_ - 2 - n, x, H_ - 1, 0)
    c.outline('K', True)
    for x, y, q in ((11, 73, 4.4), (22, 75, 3.2), (33, 72, 4.8), (76, 74, 3.6), (87, 71, 5), (98, 74, 3.6), (105, 76, 2.4)):
        stone(c, x, y, q, q * .8, 'abcde' if x < 60 else 'bcdef', seed=x % 2)
    m, r, top = W_ / 2 - .5, 13, H_ - 30
    for y in range(top - 6, H_ - 1):
        for x in range(W_):
            d = math.hypot((x - m) / r, max(0, top + 13 - y) / 13)
            a = (x - m) / r
            if d <= 1.4:
                if open_:
                    c.dot(x, y, 'x' if d <= 1 else 'K' if d < 1.08 else 'a' if a < .2 else 'c')
                else:
                    c.dot(x, y, 'K' if 1.0 < d < 1.09 else ('*' if a < -.55 else 's' if a < .1 else 't' if a < .7 else 'u') if d <= 1 else 'b' if a < .2 else 'd')
    if not open_:                                                       # a sign cut into it: a drop in a ring
        for i in range(48):
            q = i / 48 * math.tau
            c.dot(round(m + 5.5 * math.cos(q)), round(H_ - 14 + 5.5 * math.sin(q)), 'v')
        c.art(int(m) - 1, H_ - 18, [' v  ', ' vv ', 'vvvv', 'vvvv', 'vvvv', ' vv '])
    else:
        c.rect(int(m - r + 2), H_ - 3, int(m + r - 1), H_ - 2, 'f')
    return c


def pine(c, x, foot, high, lean, clouds):
    """an old pine: a bent trunk, flat clouds of needles"""
    for i in range(high + 1):
        t = i / high
        mx = x + lean * math.sin(t * 2.2)
        r = 3.4 - 1.8 * t
        for a in range(-4, 5):
            if abs(a) <= r:
                c.dot(round(mx + a), foot - i, 'K' if abs(a) > r - 1 else 'e' if a < 0 else 'o' if a == 0 and i % 5 else 'b')
    for cx, cy, rx in clouds:                                           # each cloud a flat row of tufts
        n = max(2, rx // 4)
        r = 5.2 if rx > 12 else 4.6
        tufts(c, [(cx - rx + r + (2 * rx - 2 * r) * i / n, cy + (1.5 if i in (0, n) else 0), r) for i in range(n + 1)] + [(cx - rx * .35, cy - 3, r), (cx + rx * .3, cy - 3.4, r)], 'lLdD', 'D')
    return c


def three_pines():
    """(rock, pines): 6 x 5, three old pines on a flat rock"""
    rock, trees = Canvas(96, 80, ROCK), Canvas(96, 80, LEAF)
    for y in range(80):
        for x in range(96):
            a = (x - 47.5) / 45
            w = (0, 1, 1, 0, 0, -1, -1, 0)[x // 2 % 8]
            top, edge, foot = max(48, 59 - 12.5 * math.sqrt(max(0, 1 - a ** 6))), 61 + 7 * math.sqrt(max(0, 1 - a * a)) + w * .6, 65 + 11 * math.sqrt(max(0, 1 - a ** 4)) + w * .6
            if abs(a) >= 1 or y < top or y > foot:
                continue
            if y < edge:
                rock.dot(x, y, 'K' if y < top + 1 else 'a' if y < top + 2 or x < 7 else 'c' if (x // 9 + (y - 48) // 4 * 5) % 7 == 0 and y > top + 4 else 'b')
            else:
                rock.dot(x, y, 'K' if y > foot - 1 else 'a' if y < edge + 1 else 'f' if (x + (y > edge + 5) * 6) % 13 == 0 else 'd' if a < .3 else 'e')
    for x, d in ((9, 3), (10, 5), (11, 4), (12, 2), (34, 2), (35, 4), (36, 5), (37, 3), (62, 2), (63, 3), (64, 5), (65, 6), (66, 3), (84, 3), (85, 4), (86, 2)):      # splits, down its face and into its lip
        rock.rect(x, 80 - d - 3 - abs(x - 48) // 9, x, 79, 0)
        rock.dot(x, 62 + abs(x - 48) // 12, 'f').dot(x, 63, 'f')
    rock.outline('K')
    for x, y, q in ((7, 70, 6), (17, 75, 4.2), (41, 75, 4.4), (72, 74, 5.4), (89, 69, 6.2), (81, 77, 2.6), (30, 77, 2.4), (8, 53, 4), (89, 54, 4.6)):      # broken blocks in front of it and on it
        stone(rock, x, y, q, q * .86, 'abcde', seed=x % 2)
    for x, y, rx in ((25, 58, 9), (50, 62, 10), (71, 57, 9)):
        for b in range(-2, 3):
            for a in range(-rx, rx + 1):
                if (a / rx) ** 2 + (b / 2.5) ** 2 < 1 and rock.get(x + a, y + b):
                    rock.dot(x + a, y + b, 'd')
    pine(trees, 23, 58, 34, -8, ((10, 32, 10), (27, 37, 9), (16, 21, 15)))
    pine(trees, 70, 57, 34, 8, ((85, 32, 10), (65, 37, 9), (79, 21, 15)))
    pine(trees, 48, 62, 48, 5, ((38, 29, 11), (62, 27, 11), (47, 19, 14), (52, 8, 18)))
    return rock, trees
