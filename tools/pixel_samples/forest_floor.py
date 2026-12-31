"""Practice sample: MicaSurvivor's forest floor (micasurvivor/js/world/tiles.js, biome 0) drawn from CLUSTERS instead of
a random shade for each pixel. Same place, same tiles solid, same palette family. Not used by the game.

  python tools/pixel_samples/forest_floor.py <out.png>      256 x 224, 16 px a tile, native size
"""
import math
import random
import sys
from PIL import Image

T = 16
MAP = ["................", "................", "..####..........", "..#####.........", "..#####....~~~..", "...###....~~~~~.",
       ".........~~~~~~.", "..........~~~~..", "................", "................", "....##..........", "....##..........",
       "................", "................"]
W, H = 16 * T, 14 * T


def rgb(s):
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))


# four greens close in value (the ground is quiet), and one dark for what stands on it
G_SH, G_LO, G, G_HI = map(rgb, ('2f6638', '387338', '43813b', '5f9d48'))
D_SH, D_LO, D, D_HI = map(rgb, ('54442f', '69553a', '7b6542', '927a50'))
R_LN, R_SH, R_LO, R, R_HI = map(rgb, ('232b2c', '37413a', '4d5945', '66754f', '93a56c'))
W_DP, W_LO, W_, W_HI, FOAM = map(rgb, ('28598f', '316fae', '4088c6', '74b4e0', 'c4e6f2'))

# clusters: '.' leaves the ground alone. Each reads as ONE thing, none is a lone pixel.
TUFTS = [["..h....", "h.h..h.", ".hhl.hh", ".lhh.hl", "..lhhl.", "...ll.."], ["...h..", ".h.h.h", ".hhlhh", "..lhl.", "...l.."], ["h..h.", ".hh.h", ".lhh.", "..l.."], [".h..", "h.hh", "lhh.", ".l.."], ["h.h", "hhl", ".l."]]
DENTS = [["ll..", ".lll"], [".ll", "ll."], ["lll..", "..lll"]]
STONES = [[".hh.", "hbbs", "bbss", ".ss."], ["hb.", "bbs", ".s."]]
FLOWER = [".f.", "fyf", ".f.", ".l."]


def value(rnd):
    g = {}

    def f(x, y, s):
        x, y = (x * .8 + y * .6) / s + 90, (y * .8 - x * .6) / s + 90      # (turned, so no edge of a patch runs along the grid)
        i, j = math.floor(x), math.floor(y)
        u, v = x - i, y - j
        u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
        q = lambda a, b: g.setdefault((a, b, s), rnd.random())
        return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v
    return f


def soft(ch, r, wob, f):
    """The tiles of one kind as an organic shape: corners rounded by r, the edge wandering by about wob px."""
    is_ = lambda x, y: 0 <= y // T < 14 and 0 <= x // T < 16 and MAP[y // T][x // T] == ch
    off = [(a, b) for a in range(-r, r + 1) for b in range(-r, r + 1) if a * a + b * b <= r * r]
    out = set()
    for y in range(H):
        for x in range(W):
            if not any(is_(x + a, y + b) for a, b in ((-r, 0), (r, 0), (0, -r), (0, r), (0, 0))):
                continue
            if sum(is_(x + a, y + b) for a, b in off) / len(off) > .5 + (f(x, y, 7) - .5) * wob / r:
                out.add((x, y))
    return out


def smooth(s):
    """No lone pixel and no lone hole on an edge."""
    for _ in range(2):
        n = lambda x, y: sum((x + a, y + b) in s for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b)
        s = {(x, y) for y in range(H) for x in range(W) if n(x, y) > 4 or ((x, y) in s and n(x, y) == 4)}
    return s


def paint():
    rnd = random.Random(12)
    f = value(rnd)
    im = Image.new('RGB', (W, H), G)
    p = im.load()

    def put(x, y, c):
        if 0 <= x < W and 0 <= y < H:
            p[x, y] = c

    def stamp(rows, x, y, pal, ok=lambda x, y: True):
        cells = [(x + i, y + j, pal[c]) for j, r in enumerate(rows) for i, c in enumerate(r) if c != '.']
        if all(ok(a, b) for a, b, _ in cells):
            for a, b, c in cells:
                put(a, b, c)
            return True

    wall, water = smooth(soft('#', 6, 1.6, f)), smooth(soft('~', 7, 3, f))
    dirt = smooth({(x, y) for y in range(H) for x in range(W)
                   if abs(y - (90 + 9 * math.sin(x / 40) + (f(x, y, 24) - .5) * 14 + (f(x, y, 9) - .5) * 9)) < 21 + 5 * math.sin(x / 29 + 2)
                   and x < 186})
    # 1 the big quiet patches: long shade in the grass, one step apart
    for y in range(H):
        for x in range(W):
            if f(x, y * 1.7, 26) * .7 + f(x, y * 1.7, 11) * .3 > .64:
                p[x, y] = G_LO
    # 2 the path, its upper edge in shade, its lower edge overhung by blades
    for x, y in dirt:
        p[x, y] = D_LO if f(x, y * 2, 17) > .66 else D
    for x, y in dirt:
        if (x, y - 1) not in dirt:
            p[x, y] = D_SH
            if (x, y + 1) in dirt and (x // 3) % 3:
                p[x, y + 1] = D_LO
        if (x, y + 1) not in dirt and (x // 2 * 7) % 5 < 3:
            p[x, y] = G_HI
            put(x, y + 1, G_HI)
    solid = wall | water
    near = lambda x, y, s, r: any((x + a, y + b) in s for a, b in ((r, 0), (-r, 0), (0, r), (0, -r), (0, 0)))
    # 3 marks: on a loose grid, so they never clump and never line up; left out where the ground should rest
    for j in range(0, H, 11):
        for i in range(0, W, 13):
            x, y = i + rnd.randrange(9), j + rnd.randrange(7)
            if near(x + 2, y + 2, solid, 5):
                continue
            if (x + 2, y + 2) in dirt:
                ok = lambda a, b: (a, b) in dirt and (a, b + 2) in dirt and (a, b - 2) in dirt
                if rnd.random() < .3:
                    stamp(rnd.choice(STONES), x, y, {'h': D_HI, 'b': D_HI, 's': D_SH}, ok)
                elif rnd.random() < .5:
                    stamp(rnd.choice(DENTS), x, y, {'l': D_HI if rnd.random() < .4 else D_LO}, ok)
                continue
            rest = f(x, y, 40)           # whole areas stay nearly empty
            if rest < .42 or rnd.random() > rest * 1.25:
                continue
            ok = lambda a, b: (a, b) not in dirt
            k = rnd.random()
            if k < .62:
                stamp(rnd.choice(TUFTS), x, y, {'h': G_HI, 'l': G_SH}, ok)
            else:
                stamp(rnd.choice(DENTS), x, y, {'l': G_SH if k > .9 else G_LO}, ok)
    # flowers come in families, not sprinkled
    for cx, cy, c in ((214, 28, 'eef2ff'), (36, 190, 'f4d65c'), (150, 176, 'f39ac0')):
        m = 1 if c[0] == 'f' else -1
        for dx, dy in ((0, 0), (6, 3), (-6, 5), (1, 9), (13, -3)):
            x, y = cx + dx * m, cy + dy
            stamp(FLOWER, x, y, {'f': rgb(c), 'y': rgb('d08a3a'), 'l': G_SH}, lambda a, b: (a, b) not in dirt)
    # 4 water: a bank, its shadow on the water, light at the far side, waves as short strokes
    for x, y in water:
        up = next((k for k in range(1, 9) if (x, y - k) not in water), 9)
        rim = near(x, y, set(), 0) or any((x + a, y + b) not in water for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        edge = min([math.hypot(a, b) for a in range(-7, 8) for b in range(-7, 8) if (x + a, y + b) not in water] or [9])
        c = W_DP if edge > 6.4 + (f(x, y, 9) - .5) * 4 else W_LO
        if up <= 4:
            c = (R_LN, D_SH, D_SH, W_DP)[up - 1]
        elif edge < 2.9:
            c = W_
        if rim and up > 4:
            c = FOAM if (x // 5 + y // 4) % 4 else W_HI
        p[x, y] = c
    waves = []
    for _ in range(400):                   # thrown, and kept only with room round them: loose, but never a clump
            x, y, n = rnd.randrange(140, 240), rnd.randrange(66, 128), rnd.choice((3, 5, 7))
            if len(waves) < 13 and all((x + a, y + b) in water for a in range(-4, n + 5) for b in (-7, 0, 5)) and all(abs(a - x) / 2 + abs(b - y) > 9 for a, b in waves):
                waves.append((x, y))
                for k in range(n):
                    p[x + k, y] = W_HI if n > 3 else W_
                for k in range(1, n + 2):
                    p[x + k, y + 1] = W_
    # 5 rock: a lit top of a few flat slabs, a rim, a tall face of columns, a shadow on the ground
    FACE = 11
    foot = {}
    for x, y in wall:
        foot[x] = foot.get(x, []) + [y]
    for x, y in wall:                      # the shadow falls a little to the right, and is one step darker than its ground
        for a, b in ((1, 1), (2, 2), (3, 2), (1, 3)):
            q = (x + a, y + b)
            if q not in wall and q[0] < W and q[1] < H and p[q] not in (D_SH, G_SH):
                p[q] = D_SH if q in dirt else G_SH
    pts = [(rnd.uniform(20, 120), rnd.uniform(20, 200), rnd.random()) for _ in range(85)]
    slab = lambda x, y: min(pts, key=lambda s: (s[0] - x) ** 2 + ((s[1] - y) * 1.35) ** 2)
    for x, y in wall:
        down = next((k for k in range(1, 40) if (x, y + k) not in wall), 40)
        rim = lambda a, b: (x + a, y + b) not in wall
        if down <= FACE:
            col = (x + int(f(0, x, 5) * 5)) // 4
            tone = random.Random(col * 7 + 3).random()
            c = R_LO if tone > .45 else R_SH
            if (x + 1 + int(f(0, x + 1, 5) * 5)) // 4 != col:
                c = R_LN if down < FACE - 2 else R_SH
            if down == FACE:
                c = R_HI if f(x, 0, 6) > .3 else R
            elif down == FACE - 1:
                c = R
            elif down <= 2:
                c = R_LN
        else:
            s = slab(x, y)
            c = R
            if any(q is not s and abs(q[2] - s[2]) > .3 for q in (slab(x + 1, y), slab(x, y + 1))):     # (some seams only: closed all round, it is a turtle's shell)
                c = R_LO
            elif any(q is not s and s[2] - q[2] > .45 for q in (slab(x - 1, y), slab(x, y - 1))):
                c = R_HI
        if rim(0, -1):
            c = R_LN
        elif rim(0, -2):
            c = R_HI
        if rim(-1, 0) or rim(1, 0):
            c = R_LN
        p[x, y] = c
    # grass grows up against the foot of the rock, so it stands IN the ground
    for x in sorted(foot):
        y = max(foot[x])
        if x % 9 in (0, 1, 2, 5, 6) and (x, y + 1) not in dirt:
            for k in range(1 + (x * 5) % 3):
                p[x, y - k + 1] = G_HI if k else G_SH
    return im


if __name__ == '__main__':
    paint().save(sys.argv[1])
