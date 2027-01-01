"""The great ice: cliffs of clear ice, the fall that stopped in the middle of falling, the sleeper one takes for a hill, the warm pool in the snow."""
import math

import hisui
import hisui_fields as fields
import hisui_frost as frost
import hisui_strand  # noqa: F401  (its letters of the bank `spring`)
from build import Layer
from canvas import Canvas
from gymkit import ellipse, polygon
from hisui import LETTERS, ROCK, around, rim, tile
from hisui_snow import line
import hisui_vapour as vapour

ICE = frost.ICE
# the rock's bank once more, all of it ice: the pale stone, the moss (snow), the line, the wall from light to dark, the hole
ICY = 'fcffff e4f8fc c0e8f8 98d0ec 70b4dc f8fcff c8d8ec 243c68 f0fcff c8f0fc 9cdcf4 6cbce4 4896cc 3070a8 142850'.split()

# the sky's bank, but all the land in it lies under snow; the letters are hisui_sky's
WHITE_LAND = '3a3a4c 88a8d4 a8c4e4 c0d8f0 ffffff f0f6fe d8e6f6 b8cce8 88a4cc 48688c fcfeff dce8f6 fff8c8 f8d070 6050a0'.split()


def ice_cliff(s, c='K', holds='x', against='', name='cliff of clear ice'):
    """the kit's cliff with walls of tall facets, in the bank `icy`; the snow lies on its top"""
    a, b, foot = frost.facets()
    had = set(s.letters)
    hisui.cliff(s, c, holds=holds, name=name, against=against, faces=(list(a), list(b), list(foot[:7]) + ['K' * 16]))
    for k in set(s.letters) - had | {c}:
        fields.dye(s, k, k, {'rock': 'icy'}, name if k == c else 'hand-holds in the ice')
    s.letters['C']['joins'] = s.letters['C'].get('joins', '') + c
    return s


COLS = ((0, 7, 90, 1), (6, 9, 101, 0), (14, 7, 62, 1), (20, 10, 104, 0), (29, 6, 40, 1), (34, 9, 98, 0), (42, 12, 105, 0), (53, 7, 70, 1), (59, 10, 103, 0), (68, 6, 48, 1), (73, 9, 100, 0), (81, 8, 84, 1), (88, 8, 96, 0))


def frozen_fall(high=7):
    """A waterfall that stopped in the middle of falling, 6 x `high`: long pipes of ice side by side, some of which never reached the ground, blue dark
    behind them, a hump of old spray at the foot, snow on the lip"""
    W, H = 96, high * 16
    c = Canvas(W, H, ICE).rect(0, 6, W - 1, H - 9, 'g')
    for x in range(0, W, 5):
        c.v_line(x, 8, H - 10, 'x').v_line(x + 2, 8, H - 10, 'f')
    for back in (1, 0):
        for x0, w, y1, b in COLS:
            if b != back:
                continue
            y1 = y1 + H - 112 if y1 > 80 else y1 * H // 112
            hung = y1 < H - 16
            for y in range(5, y1):
                cut = max(0, w / 2 - (y1 - y) * .16) if hung else 0
                for x in range(x0, x0 + w):
                    t = (x - x0) / (w - 1)
                    if hung and abs(x - x0 - (w - 1) / 2) > w / 2 - cut:
                        continue
                    k = 'f' if t == 0 else '*' if t < .28 else 'a' if t < .45 else 'b' if t < .62 else 'c' if t < .8 else 'd' if t < 1 else 'f'
                    if b:
                        k = {'*': 'b', 'a': 'c', 'b': 'c', 'c': 'd', 'd': 'e'}.get(k, k)
                    c.dot(x, y, k)
    for x, y, n in ((9, 30, 7), (23, 52, 10), (37, 26, 8), (46, 66, 12), (62, 38, 9), (76, 58, 9), (91, 34, 7), (47, 22, 6), (24, 84, 6)):
        for i in range(n):                                              # rings where the water came down in pulses
            if i % 3 != 2:
                c.dot(x + i % 4, y + i, 'c')
    for n, (x, r, q) in enumerate(((6, 11, 9), (90, 11, 10), (26, 14, 12), (70, 14, 12), (48, 17, 15), (14, 8, 5), (38, 9, 6), (60, 9, 6), (82, 8, 5))):
        y = H - 3
        for p in range(max(0, x - r), min(W, x + r + 1)):
            top = y - round(q * math.sqrt(max(0, 1 - ((p - x) / r) ** 2)))
            for k in range(top, H - 1):
                t = (p - x) / r * .6 + (k - top) / q * .7
                c.dot(p, k, 'e' if k == top and t > .3 else '*' if t < -.1 else 'a' if t < .3 else 'b' if t < .62 else 'c')
    c.h_line(0, W - 1, H - 1, 'd')
    for x in range(W):                                                  # the lip, round and white
        lip = (6, 7, 8, 9, 9, 8, 7, 6, 5, 5, 6, 7, 8, 8, 7, 6)[x % 16]
        c.rect(x, 0, x, lip - 2, '*').dot(x, lip - 1, 'a').dot(x, lip, 'c')
    return c


def sleeper(w=8, h=6):
    """The great one of the ice, asleep, 8 x 6: at first a flat hill with snow on it; then one sees that it stands on four feet, and that the block in
    front is a head with its eyes shut"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, ICE)
    for x, r in ((16, 11), (W - 17, 11)):                               # the feet behind, then those in front
        polygon(c, [(x - r, H - 32), (x + r, H - 32), (x + r + 2, H - 10), (x - r - 2, H - 10)], 'K')
        polygon(c, [(x - r + 1, H - 32), (x + r - 1, H - 32), (x + r + 1, H - 11), (x - r - 1, H - 11)], 'e')
        c.rect(x - r + 1, H - 32, x - 2, H - 12, 'c').rect(x + r - 5, H - 30, x + r - 1, H - 12, 'f')
    body = [(2, 34), (8, 22), (W - 9, 22), (W - 3, 34), (W - 12, H - 22), (12, H - 22)]
    polygon(c, body, 'K')
    faces = [(3, 34), (18, 40), (38, 44), (64, 45), (90, 44), (110, 40), (W - 4, 34)]
    lows = [(13, H - 23), (24, H - 23), (42, H - 23), (64, H - 23), (86, H - 23), (104, H - 23), (W - 13, H - 23)]
    for k in range(6):
        polygon(c, [faces[k], faces[k + 1], lows[k + 1], lows[k]], 'bcbded'[k] if k < 5 else 'f')
        line(c, *faces[k], *lows[k], 0, 'abaccd'[k])
    for k, y in ((1, 54), (2, 62), (3, 57), (4, 64), (0, 48), (5, 50)):   # cracks
        x = (faces[k][0] + faces[k + 1][0]) // 2
        line(c, x - 6, y, x, y + 3, 0, 'e'), line(c, x, y + 3, x + 6, y + 1, 0, 'e')
    for y in range(6, 47):                                              # the flat back
        for x in range(W):
            d = ((x - 63.5) / 61.5) ** 2 + ((y - 27) / 18.5) ** 2
            if d <= 1:
                c.dot(x, y, 'K' if d > .955 and y < 27 else 'c' if d > .955 else 'a' if d > .86 else '*')
    for x, y, r in ((40, 17, 15), (84, 22, 18), (58, 32, 13)):          # drifts on it, each with its shade
        for p in range(-r, r + 1):
            q = round(3.4 * math.sqrt(1 - (p / r) ** 2))
            c.dot(x + p, y + q, '1' if p < -r // 2 else '2')
    for x, r in ((30, 13), (W - 31, 13)):
        polygon(c, [(x - r, H - 30), (x + r, H - 30), (x + r + 2, H - 4), (x - r - 2, H - 4)], 'K')
        polygon(c, [(x - r + 1, H - 29), (x + r - 1, H - 29), (x + r + 1, H - 5), (x - r - 1, H - 5)], 'd')
        polygon(c, [(x - r + 1, H - 29), (x - 2, H - 29), (x - 3, H - 5), (x - r - 1, H - 5)], 'b')
        c.rect(x + r - 5, H - 28, x + r - 1, H - 6, 'e').h_line(x - r + 1, x + r - 1, H - 29, '*').h_line(x - r + 1, x + r - 1, H - 28, 'a')
        for k in (-1, 0, 1):
            polygon(c, [(x + k * 8 - 4, H - 4), (x + k * 8 - 1, H - 10), (x + k * 8 + 4, H - 4)], 'a')
    x, y0, y1 = 64, 41, H - 7                                           # the head: low, as broad as the space between the feet, all jaw
    out = lambda g: [(x - 20 + g, y0 + 5), (x - 13, y0 + g), (x + 13, y0 + g), (x + 20 - g, y0 + 5), (x + 27 - g, y1 - 14), (x + 23 - g, y1 - 3), (x + 15, y1 - g), (x - 15, y1 - g), (x - 23 + g, y1 - 3), (x - 27 + g, y1 - 14)]
    polygon(c, out(0), 'K'), polygon(c, out(1), 'c')
    polygon(c, [(x - 19, y0 + 5), (x - 13, y0 + 1), (x + 13, y0 + 1), (x + 19, y0 + 5), (x + 13, y0 + 10), (x, y0 + 13), (x - 13, y0 + 10)], '*')      # snow on the brow
    polygon(c, [(x - 20, y0 + 7), (x - 13, y0 + 11), (x - 16, y1 - 13), (x - 26, y1 - 14)], 'a')
    polygon(c, [(x + 13, y0 + 11), (x + 20, y0 + 7), (x + 26, y1 - 14), (x + 16, y1 - 13)], 'e')
    polygon(c, [(x - 5, y0 + 13), (x + 4, y0 + 13), (x + 7, y1 - 13), (x - 8, y1 - 13)], 'b')                                                        # the bridge of the nose
    line(c, x + 4, y0 + 13, x + 7, y1 - 13, 0, 'd')
    for m in (-1, 1):                                                   # the heavy brow falls to the middle, under it a shut eye in shade
        for i in range(12):
            y = y0 + 15 - round(i * .4)
            c.dot(x + m * (6 + i), y, 'K').dot(x + m * (6 + i), y + 1, 'x').dot(x + m * (6 + i), y + 2, 'f' if i < 10 else 'd')
            if 1 < i < 9:
                c.dot(x + m * (6 + i), y + 5 - (i in (2, 8)), 'K')
    for i in range(-26, 27):                                            # the jaw: a long line that turns down at its ends, teeth of ice over it
        c.dot(x + i, y1 - 13 + (abs(i) > 17) + (abs(i) > 22) * 2, 'K')
        if abs(i) < 22:
            c.dot(x + i, y1 - 12 + (abs(i) > 17), 'g')
    for k in (-3, -2, -1, 1, 2, 3):
        n = 6 if abs(k) == 2 else 4
        polygon(c, [(x + k * 7 - 3, y1 - 12), (x + k * 7, y1 - 13 + n + 2), (x + k * 7 + 3, y1 - 12)], '*')
    polygon(c, [(x + 12, y1 - 8), (x + 25, y1 - 11), (x + 22, y1 - 3), (x + 15, y1 - 1), (x + 9, y1 - 1)], 'e')
    c.h_line(x - 14, x + 8, y1 - 2, 'd')
    for x, y, r in ((12, H - 9, 13), (34, H - 4, 17), (W - 13, H - 9, 13), (W - 32, H - 4, 17), (64, H - 3, 24)):
        for p in range(max(0, x - r), min(W, x + r + 1)):
            q = round(4 * math.sqrt(max(0, 1 - ((p - x) / r) ** 2)))
            for k in range(y - q, y + 3):
                c.dot(p, k, '*' if k < y + 1 else '1' if k < y + 2 else '2')
    top = c.copy()
    c.outline('K')                                                      # one whole line round it, but not under the drifts
    c.px[H - 8:] = top.px[H - 8:]
    return c


def ice_altar():
    """a table of ice on two blocks, a bowl of blue glass on it, 4 x 3"""
    c = Canvas(64, 48, ICE)
    for x, y0, y1, ink in ((8, 28, 43, 'd'), (42, 28, 43, 'e')):
        c.box(x, y0, x + 13, y1, 'K', ink).rect(x + 1, y0 + 1, x + 4, y1 - 1, 'b')
    c.box(2, 16, 61, 22, 'K', 'a').h_line(3, 60, 17, '*').h_line(3, 60, 18, '*').box(2, 22, 61, 29, 'K', 'd').rect(3, 23, 20, 28, 'c').rect(52, 23, 60, 28, 'e')
    for x in range(9, 58, 9):
        c.v_line(x, 24, 27, 'b' if x < 30 else 'c')
    ellipse(c, 31.5, 15, 9, 3, 'K'), ellipse(c, 31.5, 10, 11, 5, 'K'), ellipse(c, 31.5, 10, 10, 4, 'e'), ellipse(c, 31.5, 8.4, 9, 2.6, 'g'), ellipse(c, 31.5, 8.8, 7, 1.8, 'B')
    c.h_line(26, 31, 8, 'A').h_line(23, 27, 13, 'b').h_line(24, 39, 14, 'f')
    for x, r in ((15, 11), (49, 11)):
        ellipse(c, x, 44, r, 2.4, '1'), ellipse(c, x - 1, 43.6, r - 2, 1.4, '*')
    return c


def crack(k=0):
    """a deep crack in the old ice, 4 x 2 or 2 x 3; the blue in it goes down for ever"""
    if k:
        c, pts = Canvas(32, 48, ICE), ((20, 2), (14, 11), (19, 19), (11, 29), (15, 37), (9, 46))
    else:
        c, pts = Canvas(64, 32, ICE), ((2, 22), (13, 16), (22, 19), (34, 11), (45, 14), (61, 6))
    n = len(pts) - 1
    for i, ((x0, y0), (x1, y1)) in enumerate(zip(pts, pts[1:])):
        m = max(abs(x1 - x0), abs(y1 - y0))
        for q in range(m + 1):
            t = (i + q / m) / n
            r = 3.4 * math.sin(math.pi * min(.97, max(.03, t))) + .4
            x, y = x0 + (x1 - x0) * q / m, y0 + (y1 - y0) * q / m
            for a in range(-6, 7):
                p, z = (round(x) + a, round(y)) if k else (round(x), round(y) + a)
                if abs(a) <= r + 1.3 and not c.get(p, z):
                    c.dot(p, z, 'g' if a < -r else '*' if a > r else 'x' if a < r * .1 else 'f' if a < r * .6 else 'd')
    return c


def broken_mouth():
    """what hangs before a cave mouth that froze shut, 3 x 2: a curtain of ice where the dark was"""
    from hisui_kit import mouth
    c, o = mouth(1), Canvas(48, 32, ICE)
    for y in range(32):
        for x in range(48):
            if c.get(x, y) in (ROCK['x'], ROCK['K']) and 15 < x < 32 and y < 31:
                t = (x - 16) % 5
                o.dot(x, y, '*' if t == 1 else 'bcdeg'[t] if t != 0 else 'f')
    return c, o


SPRING_COLOURS = '88a868 6c9058 54784c 3c5c40 e0e4ec b0b8c8 848ca0 545c74 d8f4e4 a4e4d8 74ccd0 4cb4c8 34a0bc ffffff 343c54'.split()


def pool(x, y, near):
    """a warm pool between round stones; it lies on the wet green grass"""
    d, at = rim(x, y, near, 8)
    if not at:
        return None
    if d < 0:
        return 's'
    if d < 5:
        along = (x if at[0] in 'ns' or at in ('is', 'in') and x >= y else y)
        q = (along + 1) % 8
        return 'K' if q == 0 or d in (0, 4) else 'y' if q < 4 and d < 3 else 'o' if d < 3 and q < 6 else 'r'
    return 'D' if d < 6 and at[0] == 'n' else 'a' if d < 7 else None


def warm_pool(s, c='o', on='g', name='warm pool (~) between stones'):
    from hisui import general_water
    water, flat = general_water(s, 414, 0x10)
    s.letters[c] = {'name': name, 'level': 1, **around(lambda near: s.cell([Layer(tile(near, pool, LETTERS['spring']), 'spring')], 0, 0, water, False, 0x10) or flat), 'joins': ''}
    s.letters[on]['joins'] = s.letters[on].get('joins', '') + c
    s.grounds['warm'] = water
    put_steam(s)
    return s


def steam(kind=0):
    """steam that stands over a warm pool in cold air, 3 x 3; in inks of the pool's own bank"""
    return vapour.wisp(48, 48, LETTERS['spring'], '*w', kind, 2)


def put_steam(s):
    """one swims under it"""
    all_ = [(x, y) for x in range(3) for y in range(3)]
    for k, name in enumerate(('steam (~)', 'more steam (~)')):
        s.fitted(name, [Layer(steam(k), 'spring')], lambda x, y: 'warm', over=set(all_), behaviour=dict.fromkeys(all_, 0x10), high=dict.fromkeys(all_, 1), on=0,
                 note='wholly on the pool')
        s.things[name]['on'] = 1
    return s


def snow_sheet(s, c='i', name='sheet of ice, one slides', behaviour=0x20):
    """hisui_frost.sheet for the open: it lies on the snow"""
    glint = {(x, y): '*' if (x + y) % 16 == 9 else 'a' for y in range(16) for x in range(16) if (x + y) % 16 in (8, 9) and 3 < y < 11 or (x + y) % 16 == 1 and y > 10}

    def one(x, y, near):
        d, side = rim(x, y, near, 8)
        if side and d < 0:
            return None
        if side and d < 2:
            up = side[0] in 'nw' or side == 'in'
            return ('e' if up else '*') if d < 1 else ('c' if up else 'a')
        return glint.get((x, y), 'b')
    s.letters[c] = {'name': name, **around(lambda near: s.ground_tile([Layer(tile(near, one, ICE), 'ice')], behaviour, 'lawn')), 'joins': 'CKXx'}
    s.grounds['ice'] = s.meta[s.letters[c]['blob'][4] - 512][:4]
    for k in 'CK':
        if k in s.letters:
            s.letters[k]['joins'] = s.letters[k].get('joins', '')
    return s


def bench():
    """a long stone on two short ones, snow on one end, 3 x 1 and a half"""
    c = Canvas(48, 32, ROCK)
    for x in (6, 34):
        c.box(x, 21, x + 7, 29, 'K', 'd').rect(x + 1, 22, x + 2, 28, 'b')
    c.box(2, 12, 45, 18, 'K', 'a').h_line(3, 44, 13, '*').h_line(3, 44, 17, 'c').box(2, 18, 45, 22, 'K', 'd').h_line(3, 44, 19, 'c')
    c.h_line(4, 17, 11, '*').h_line(5, 15, 10, '*').h_line(3, 18, 12, '*').dot(18, 13, 'c')
    return c


def corner(right=False, high=7):
    """the upright edge of a block cut by a giant, 1 x `high`, for the end column of a wall of `K`: the wall's own facets, then one clean line"""
    a, b, foot = frost.facets()
    c = Canvas(16, high * 16, ROCK)
    for y in range(high * 2):
        c.art(0, y * 8, list(foot[:7]) + ['K' * 16] if y == high * 2 - 1 else list((a, b)[y % 2]))
    for y in range(high * 16):
        for x in range(16):
            d = 15 - x if right else x
            if y < 4:
                c.dot(x, y, 'K' if d == 0 else 'a' if y == 3 else 0)
            elif d < 7:
                c.dot(x, y, 'K' if d == 0 else ('f' if d < 3 else 'e' if d < 5 else 'd') if right else '*' if d == 1 else 'a' if d < 4 else 'b' if d < 6 else 'd')
    c.h_line(0, 15, high * 16 - 1, 'K')
    return c
