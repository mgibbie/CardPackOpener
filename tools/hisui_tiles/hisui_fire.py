"""FIRESPIT ISLAND and what belongs to it: black rock and black sand, lava, the thin volcano, the three slabs afloat in fire, the cave mouth under a crust of
cooled lava, lumps of cool mud. Every glow is in the bank `lava`, whose fire inks (3 to 8) nothing that lies still uses."""
import math

from build import COVERED, Layer
from canvas import Canvas
from hisui import COAST, LEAF, LETTERS, ROCK, around, dots, ground, meet, rim, tile
import hisui_kit as kit

LAVA = {' ': 0, 'K': 1, 'k': 2, 'r': 3, 'R': 4, 'o': 5, 'O': 6, 'y': 7, 'Y': 8, 's': 9, 'S': 10, 't': 11, 'a': 12, 'b': 13, 'c': 14, 'd': 15}
LETTERS.setdefault('lava', LAVA)
# 1-2 crust, 3-8 fire from dark to white, 9-11 smoke, 12-15 the skin of cooled lava, light to deep
FIRE = '1a1418 38242a 7c2426 b83424 e05a24 f48a30 fcc450 fff2a8 d8d4d8 b0acb8 8a8696 8a7c80 64565c 483c44 30262e'.split()
# the land's rock and sand in black: every letter of the common hand keeps its place
CINDER = COAST['rock'][:7] + ['16141c'] + 'b2b4be 747684 545664 40424e 2e2e3a 201e28'.split() + ['08080c']
SOOT = COAST['sand'][:2] + ['44404a'] + COAST['sand'][3:10] + '7c7674 645e5e 54504f 443f42 8c8884'.split()
SCORCHED = 'd8a868 a87c4c 74543c 483634 8c8486 625a60 443c44 1c181e fffaf0 f0d060 e07858 7c7674 645e5e 54504f 443f42'.split()
LETTERS.setdefault('scorched', LEAF)


def black(theme=COAST):
    """a land's palettes with black rock and black sand"""
    return {**theme, 'rock': CINDER, 'sand': SOOT}


# ---- lava --------------------------------------------------------------------------------------------------------------------------------

FLOWS = (((1, 3, ['  OOOO    ', 'OOyyyyOO  ', '   OO   OO']), (9, 8, [' RRR   ', 'R   RRR']), (3, 11, ['OOO     ', '  OOyOOO']), (12, 14, ['RR']), (11, 1, ['RRR'])),
         ((2, 2, [' kkkk ', 'kabbck', 'kbccdk', ' kkkk ']), (9, 9, ['OOOO   ', '   yyOO']), (3, 11, ['RR  ', ' RRR']), (10, 3, ['OO ', ' OO'])),
         ((8, 8, [' kkk ', 'kabck', 'kccdk', ' kkk ']), (2, 3, [' kkk', 'kbck', ' kk ']), (9, 2, ['OOyyO ', '    OO']), (1, 11, ['OOOO '])))


def molten(kind=0):
    plain = dots('o', FLOWS[kind])

    def colour(x, y, near):
        d, at = rim(x, y, near, 8)
        if d < 0:
            return None
        if at:
            inks = {'n': 'KkkkrRyO', 'nw': 'KkkrRyO', 'in': 'KkrRO', 's': 'KrRyO', 'sw': 'KkrRyO', 'is': 'KrRO', 'w': 'KkrRyO'}[at]
            if d < len(inks):
                return inks[d]
        return plain(x, y) if not at else 'o'
    return colour


def lava(s, c='l', on='floor', others=''):
    """`l`: lava (~), solid; it lies `on` one ground, `others` are the letters of more"""
    one = molten()
    s.edges[c] = lambda near, low: s.cell([Layer(tile(near, one, LAVA), 'lava')], 0, 0, low, False, 0)
    s.letters[c] = {'name': 'lava (~)', 'solid': True, **around(lambda near: s.edges[c](near, s.grounds[on])), 'joins': 'CKX'}
    s.letters[c]['rare'] = [s.ground_tile([Layer(tile(255, molten(k), LAVA), 'lava')], 0, on) for k in (1, 2)]
    s.grounds['lava'] = s.meta[s.letters[c]['blob'][4] - 512][:4]
    meet(s, c, others)
    return s


def lava_fall(high=2):
    """lava that comes down a face, 2 wide: its top bends over, its foot spreads. (rock, lava)"""
    w, h = 32, high * 16
    stone, hot = kit.rock_face(2, high), Canvas(32, h, LAVA)
    for y in range(h):
        k = round(1.4 * math.sin(y * .37) + max(0, y - h + 9) * .35 + max(0, 4 - y) * .6)
        a, b = 8 - k, 23 + round(1.2 * math.sin(y * .29 + 2)) + max(0, y - h + 9) // 3
        for x in range(a, b + 1):
            e = min(x - a, b - x)
            v = 'k' if e == 0 else 'r' if e == 1 else 'R' if e == 2 else 'Oooyo oORoOy'[(x * 5 + (y + x * 7) // 6) % 12]
            hot.dot(x, y, 'o' if v == ' ' else v)
    for x in range(7, 25):
        hot.dot(x, 0, 'O').dot(x, 1, 'y' if x % 5 else 'O')
    return stone, hot


def cracks(kind=0):
    """cracks in the floor with fire in them: 0 2 x 2, 1 2 x 1"""
    c = Canvas(32, (32, 16)[kind], LAVA)
    ways = (((3, 6), (9, 9), (13, 15), (21, 17), (28, 14)), ((13, 15), (11, 22), (15, 28)), ((21, 17), (24, 24), (29, 27)), ((9, 9), (15, 4))) if not kind else (((3, 11), (9, 7), (16, 9), (22, 5), (29, 8)), ((16, 9), (19, 13)))
    hot = set()
    for way in ways:
        for (x0, y0), (x1, y1) in zip(way, way[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0))
            hot |= {(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)) for i in range(n + 1)}
    for x, y in hot:
        for a, b in ((0, -1), (-1, 0), (1, 0), (0, 1)):
            c.dot(x + a, y + b, 'k' if b < 0 or a < 0 else 'r')
    for x, y in hot:
        c.dot(x, y, 'y' if (x + y * 2) % 7 < 3 else 'O' if (x + y) % 5 else 'o')
    return c


def crust(kind=0):
    """a tongue of cooled lava, 3 x 2 or 2 x 1: round black pillows, a little fire left between them"""
    w, h, lumps = ((48, 32, ((8, 21, 6, 5), (21, 25, 7, 5), (36, 24, 8, 5), (42, 14, 4.6, 5), (14, 11, 6, 5), (29, 14, 7, 6), (22, 4, 5, 3.4))), (32, 16, ((7, 9, 6, 4.6), (24, 10, 6, 4), (16, 5, 5, 3.6))))[kind]
    c = Canvas(w, h, LAVA)
    hull = lambda x, y, m: any(((x - a) / (rx + m)) ** 2 + ((y - b) / (ry + m)) ** 2 <= 1 for a, b, rx, ry in lumps)
    for y in range(h):
        for x in range(w):
            if hull(x, y, 3):
                c.dot(x, y, 'K' if not hull(x, y, 2) else 'R' if not hull(x, y, 1) else 'O' if (x * 3 + y) % 5 else 'y')
    for a, b, rx, ry in sorted(lumps, key=lambda q: q[1]):
        for y in range(h):
            for x in range(w):
                d = ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2
                if d <= 1:
                    f = (x - a) / rx * .5 + (y - b) / ry * .85
                    c.dot(x, y, 'K' if d > .8 else 'a' if f < -.55 else 'b' if f < -.1 else 'c' if f < .42 else 'd')
    return c


# ---- the volcano -------------------------------------------------------------------------------------------------------------------------

def volcano(w=176, h=144, seed=0):
    """The thin black cone, 11 x 9: sides that draw up steeply, ribs and gullies from the crater down, the crater open to the front and a stream of fire
    out of it that parts in two. (rock, fire)"""
    c, hot = Canvas(w, h, ROCK), Canvas(w, h, LAVA)
    cx, top, foot = w / 2 - .5, 9, h - 5
    noise = lambda v, k: math.sin(v * .21 + k) + .6 * math.sin(v * .53 + k * 2)

    def side(y, right):
        t = max(0, y - top) / (foot - top)
        return 15 + (w / 2 - 19) * (.24 * t + .76 * t ** 2.2) + 1.3 * noise(y, 1 + 3 * right)
    base = lambda x: foot - ((x - cx) / (w / 2)) ** 2 * 11 + 1.2 * noise(x, 2)
    inside = lambda x, y: top <= y <= base(x) and cx - side(y, 0) <= x <= cx + side(y, 1)
    ribs = (-1.1, -.80, -.55, -.33, -.10, .17, .40, .62, .84, 1.1)

    def stream(y):
        """[(x, half width)] of the fire at the row y"""
        t = (y - top - 6) / (foot - top - 6)
        if t < 0:
            return []
        x = cx + 2 + 4.6 * math.sin(t * 5.2) * (1 - t * .3)
        out = [(x, 2.4 + 2.2 * t)] if t < .97 else []
        if t > .42:
            q = (t - .42) / .55
            if q < .86:
                out.append((x + 27 * q ** 1.25 + 2 * math.sin(q * 7), 2.4 - q))
        return out
    for y in range(h):
        for x in range(w):
            if not inside(x, y):
                continue
            u = (x - cx) / side(y, x > cx)
            u += .035 * math.sin(y * .16 + u * 5) + .02 * math.sin(y * .41)
            i = max(k for k, q in enumerate(ribs) if q <= max(-1.09, min(1.09, u)))
            v = (u - ribs[i]) / (ribs[i + 1] - ribs[i])                    # across one rib: lit on its left, dark in the gully on its right
            t = 1.6 + .9 * u + (-.9 if v < .22 else -.1 if v < .55 else .7 if v < .85 else 1.5)
            t += .5 if (y + i * 11 + round(3 * math.sin(x * .4))) % 23 < 3 and v > .25 else 0
            t -= .5 * max(0, 1 - (y - top) / 26)
            c.dot(x, y, 'bbcdef'[max(0, min(5, round(t + .4)))])
    for y in range(h):
        for x in range(w):
            if inside(x, y) and not all(inside(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                c.dot(x, y, 'K')
    for y in range(3, 18):                                                 # the crater: we look a little into it, its front lip is broken
        for x in range(int(cx) - 18, int(cx) + 20):
            d = math.hypot((x - cx) / 16.4, (y - 9.5) / 6)
            if d <= 1:
                k = 'K' if d > .93 and y < 10 else ('a' if x < cx + 4 else 'b') if d > .76 else 'K' if d > .66 else None
                c.dot(x, y, k or 'x')
                if k is None:
                    hot.dot(x, y, 'k' if y < 7 else 'r' if y < 8 else 'R' if y < 9 else 'O' if (x + y) % 4 else 'y')
    for y in range(12, h):
        for x, r in stream(y):
            if y < 16:
                r = 3 + (16 - y) * .5
            for i in range(round(x - r) - 1, round(x + r) + 2):
                if inside(i, y) or y < 18:
                    e = r - abs(i - x)
                    hot.dot(i, y, 'k' if e < 0 else 'r' if e < .8 else 'R' if e < 1.5 else 'Oyoo'[(y + i) // 3 % 4] if e < 3 else 'yOYyO'[(y + i * 2) // 3 % 5])
    for y in range(h - 14, h):                                             # where it comes to rest
        for x in range(w):
            x0 = stream(foot - 5)[0][0]
            d = math.hypot((x - x0) / 14, (y - foot + 4) / 6.2) + .05 * math.sin(x)
            if d <= 1 and y < h - 1:
                hot.dot(x, y, 'k' if d > .9 else 'r' if d > .8 else 'R' if d > .7 else 'O' if d > .5 or (x + y) % 6 == 0 else 'o')
                c.dot(x, y, 'K')
    for b in range(0, h, 8):                                               # where stone, fire and floor meet the floor is painted in: a tile holds two layers
        for a in range(0, w, 8):
            if hot.px[b:b + 8, a:a + 8].any() and c.px[b:b + 8, a:a + 8].any():
                q = c.px[b:b + 8, a:a + 8]
                q[(q == 0) & (hot.px[b:b + 8, a:a + 8] == 0)] = ROCK['b']
    return c, hot


def smoke(w=2, h=3):
    """a thread of smoke that widens as it rises and leans to the right; in inks of its own"""
    c, n = Canvas(w * 16, h * 16, LAVA), h * 16
    edge = lambda y, k: abs(math.sin(y * .29 + k)) ** .7                    # its billows
    for y in range(1, n):
        q = (n - y) / n
        x = 8 + 9 * q ** 1.3 + 2.4 * math.sin(q * 6.5)
        r = (1.8 + 4.2 * q ** .7) * min(1, math.sqrt(max(0, y - 1) / 7))
        a, b = round(x - r - 1.6 * q * edge(y, 0)), round(x + r + 2 * q * edge(y, 1.3))
        for X in range(max(0, a), min(w * 16 - 1, b) + 1):
            t = (X - a) / max(1, b - a) + .16 * math.sin(y * .29 + 2.4) * q
            if y < n * .22 and (X + y) % 2 and not .2 < t < .7:
                continue
            c.dot(X, y, 's' if t < .52 else 'S' if t < .84 else 't')
    return c


def put_volcano(s):
    stone, hot = volcano()
    top = {(x, y) for x in range(11) for y in range(3) if not hot.px[y * 16:y * 16 + 16, x * 16:x * 16 + 16].any()}
    s.fitted('volcano', [Layer(stone, 'rock'), Layer(hot, 'lava')], lambda x, y: 'floor', over=top, note='on `m`; its fire (~) runs out at the foot, columns 4 to 6: `l` may go on from there')
    for ground_, name in (('floor', 'thread of smoke (~)'), ('sea', 'thread of smoke over the sea (~)')):
        six = {(x, y) for x in range(2) for y in range(3)}
        more = dict(behaviour=dict.fromkeys(six, 0x15), high=dict.fromkeys(six, 1), on=0) if ground_ == 'sea' else {}
        s.fitted(name, [Layer(smoke(), 'lava')], lambda x, y: ground_, walk=six, over=six, note='its left column over column 5 of the volcano, its lowest row the one above the first of the volcano', **more)
        s.things[name]['on'] = 1


def put_fires(s, fall=True, lumps=(0, 1)):
    for k, name in enumerate(('glowing cracks (~)', 'short glowing crack (~)')):
        s.fitted(name, [Layer(cracks(k), 'lava')], lambda x, y: 'floor', walk={(x, y) for x in range(2) for y in range(2)})
    for k in lumps:
        s.thing(('cooled lava', 'small cooled lava')[k], [Layer(crust(k), 'lava')], 0, grounds=('floor', 'sand') if 'sand' in s.grounds else ('floor',))
    if fall:
        stone, hot = lava_fall()
        s.fitted('lava fall (~)', [Layer(stone, 'rock'), Layer(hot, 'lava')], lambda x, y: 'floor', on=0, note='laid over a face two rows high; `l` below it, and above it a stream of `l`')
        s.things['lava fall (~)']['on'] = 1


# ---- MOLTEN ARENA ------------------------------------------------------------------------------------------------------------------------

def clover(w=25, h=21):
    """The floor of the arena, 25 x 21, its right half the mirror of its left: a small round floor of cooled lava, three fans of the same that float
    round it (W, N and E), each with a seam of fire towards the middle that one steps over, and a road three wide to the S. Clear where the lava is.
    All in the bank of the lava, whose skin is black enough. (the drawing, the cells one walks on)"""
    W_, H_ = w * 16, h * 16
    c = Canvas(W_, H_, LAVA)
    cx, cy = W_ / 2 - .5, 200
    disc, seam = 55, 62
    flat = dots('b', ((2, 3, ['cccc']), (10, 11, ['cccc']), (10, 4, ['aa']), (3, 12, ['aa'])))
    dark = dots('c', ((2, 3, ['dddd']), (10, 11, ['dddd']), (10, 4, ['bb']), (3, 12, ['bb'])))

    def part(x, y):
        """which piece of the floor the pixel is of, and how far from its rim. The sides of the fans rise one in two, so that their tiles come again"""
        dx, dy = abs(x - cx) + .5, y - cy
        r = math.hypot(dx, dy)
        best = (disc - r, 'o') if r < disc else (disc - r, '')
        if dy > 30:
            best = max(best, (24.5 - dx, 'o'))
        for k, u, v in (('w', dx, abs(dy)), ('n', -dy, dx)):
            side = (u - 2 * v + 14) / math.sqrt(5)                            # a leaf of clover: a fan that ends in two round lobes with a notch between
            lobe = 36 - math.hypot(u - 138.5, v - 36)
            best = max(best, (min(r - seam, max(lobe, min(side, 128 - u), min(152 - u, 12 - v))), k))
        chip = (0, 1.8, .7, 0)[int(dx) % 8 // 4 + int(y) % 8 // 4 * 2]          # cooled rock breaks, it is not cut
        return (best[0] - (chip if best[1] != 'o' else chip * .5), best[1])
    at = {}
    for y in range(H_):
        for x in range(W_ // 2 + 1):
            at[x, y] = at[W_ - 1 - x, y] = part(x, y)
    for y in range(H_):
        for x in range(W_):
            d, k = at[x, y]
            if d <= 0:
                up = next((n for n in range(1, 9) if y >= n and at[x, y - n][0] > 0), 0)       # the side of the slab, one sees it from the S
                if up:
                    c.dot(x, y, 'K' if up == 1 else 'd' if up < 6 and x % 8 else 'k' if up < 7 else 'K')
                    if up == 8:
                        c.dot(x, y, 'O' if x % 4 else 'y')
                elif any(at.get((x + a, y + b), (0,))[0] > 0 for a, b in ((1, 0), (-1, 0), (0, 1))):
                    c.dot(x, y, 'r')
                continue
            v = (flat if k == 'o' else dark)(x % 16, y % 16)
            if d < 1.2:
                v = 'K'
            elif d < 3 and (at.get((x - 2, y), (9,))[0] <= 1 or at.get((x, y - 2), (9,))[0] <= 1):
                v = 'a'
            elif d < 4.4 and at.get((x, y + 4), (9,))[0] <= .5:
                v = 'a' if d < 2.6 else 'c'
            c.dot(x, y, v)
    walk = set()
    for y in range(h):
        for x in range(w):
            if (c.px[y * 16:y * 16 + 16, x * 16:x * 16 + 16] > 0).mean() > .62 and sum(at[x * 16 + a, y * 16 + b][0] > 0 for a in (4, 8, 12) for b in (4, 8, 12)) >= 7:
                walk.add((x, y))
    return c, walk | {(w // 2, 8)}


def dome_mouth(shut=False):
    """the mouth of the LAVA DOME, 4 x 3: under a round brow of black rock; `shut`: a crust of cooled lava fills it, red in its cracks. (rock, fire)"""
    c, hot = kit.rock_face(4, 3), Canvas(64, 48, LAVA)
    for y in range(48):
        for x in range(64):
            d = math.hypot((x - 31.5) / 23, max(0, 30 - y) / 25)
            if d <= 1.24:
                a = (x - 31.5) / 23
                c.dot(x, y, 'x' if d <= .86 else 'K' if d < .92 else ('e' if a > .3 else 'c') if d < 1.02 else 'K' if d < 1.05 else ('a' if a < .1 else 'b') if d < 1.14 else 'c' if d < 1.2 else 'K')
                if d > 1.05 and round(math.degrees(math.atan2(max(0, 30 - y), x - 31.5)) if y < 30 else y * 3) % 24 < 2:
                    c.dot(x, y, 'e')
    if not shut:
        for y in range(38, 48):
            for x in range(64):
                if c.px[y, x] == ROCK['x'] and (y > 43 or abs(x - 31.5) < 6 + (y - 38)):
                    c.dot(x, y, 'f' if y < 45 else 'e')
        return c, hot
    lumps = [(16, 42, 7, 6), (29, 43, 8, 6), (42, 43, 7, 6), (48, 37, 5, 6), (15, 31, 6, 6), (24, 33, 7, 6), (37, 33, 8, 6), (47, 27, 5, 6), (20, 22, 6, 6), (30, 21, 7, 6), (41, 20, 6, 6), (27, 12, 6, 5), (37, 12, 6, 5)]
    for y in range(48):
        for x in range(64):
            if c.px[y, x] == ROCK['x']:
                hot.dot(x, y, 'r' if (x + y) % 5 else 'R')
                for a, b, rx, ry in lumps:
                    d = ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2
                    if d <= 1:
                        f = (x - a) / rx * .5 + (y - b) / ry * .85
                        hot.dot(x, y, 'K' if d > .84 else 'a' if f < -.6 else 'b' if f < -.1 else 'c' if f < .45 else 'd')
                        break
                c.dot(x, y, 'x')
    return c, hot


def mud(kind=0):
    """lumps of cool mud, for throwing: 0 one, 1 a heap 2 x 1, 2 a small one. In the bank of the wet ground"""
    from hisui import WAY
    w, balls = ((16, ((7.5, 8.4, 6.8),)), (32, ((15.5, 5.6, 5.2), (7.5, 8.8, 6.4), (23.5, 9, 6))), (16, ((8, 10.4, 4.4),)))[kind]
    c = Canvas(w, 16, WAY)
    for x, y, r in balls:
        for Y in range(16):
            for X in range(w):
                d = math.hypot((X - x) / r, (Y - y) / (r * .92))
                if d <= 1:
                    f = (X - x) / r * .55 + (Y - y) / r * .8
                    c.dot(X, Y, 'N' if d > .86 else 'm' if f < -.42 else 'M' if f < .28 else 'n')
        a, b = round(x - r * .4), round(y - r * .5)                         # wet: it shines
        c.dot(a, b, 's').dot(a + 1, b, 's').dot(a, b + 1, 's')
    return c


def put_clover(s):
    slabs, walk = clover()
    s.fitted('three black slabs afloat round a small floor', [Layer(slabs, 'lava')], lambda x, y: 'lava', walk=walk,
             note='on `l`; columns 11 to 13 of its lowest row are the road S: `m` or stairs go on from there')


def put_mouth(s):
    for shut, name in ((False, 'mouth of the lava dome'), (True, 'mouth of the lava dome closed by a crust of cooled lava (~)')):
        stone, hot = dome_mouth(shut)
        s.fitted(name, [Layer(stone, 'rock'), Layer(hot, 'lava')] if shut else [Layer(stone, 'rock')], lambda x, y: 'floor', door=None if shut else (1, 2), note='set into a face of `C` three rows high or more, foot on foot')
        t = s.things[name]
        if not shut:
            i = t['ids'][2][2]                                              # both halves lead in
            t['ids'][2][2] = s.metatile(s.meta[i - 512][:4], s.meta[i - 512][4:], s.attr[t['ids'][2][1] - 512])
            t['solid'][2][1:3] = t['solid'][2][1], t['solid'][2][1]


def put_mud(s):
    for k, name in enumerate(('lump of cool mud', 'heap of cool mud', 'small lump of cool mud')):
        s.thing(name, [Layer(mud(k), 'way')], 0, grounds=('floor',), on=True)
