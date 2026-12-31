"""The great stones of the Wild Area and the isle, all in the letters of galar_ruins.RUIN: rock drawn as a few flat planes with a lit edge,
the stump of a round tower, broken walls."""
import math

from canvas import Canvas
from galar_ruins import block, rnd, RUIN, tufted
from gymkit import polygon


def stone(w, h, faces, cracks=(), moss=(), shade=None, line='K'):
    """A rock of flat planes. faces: (points, tone 1-6), far to near; every plane gets a lit upper-left edge and a few flecks of its own
    grain. cracks: runs of points; moss: (x0, x1, y) where it hangs over a ledge; shade: an ellipse on the ground (cx, cy, rx, ry)."""
    c = Canvas(w, h, RUIN)
    for n, (points, tone) in enumerate(faces):
        one = polygon(Canvas(w, h, RUIN), points, str(tone))
        inside = lambda x, y: 0 <= x < w and 0 <= y < h and one.get(x, y)
        for y in range(h):
            for x in range(w):
                if not inside(x, y):
                    continue
                k = tone
                if not (inside(x - 1, y) and inside(x, y - 1)):
                    k = max(1, tone - 1)
                elif not (inside(x + 1, y) and inside(x, y + 1)):
                    k = min(6, tone + 1)
                else:
                    a, b = (x + y // 3) // 7, (y - x // 4) // 5                # flecks: short slanting strokes, few
                    if rnd(a, b, n) > .86 and (y - x // 4) % 5 == 2 and 1 < (x + y // 3) % 7 < 6:
                        k = min(6, tone + 1) if rnd(b, a, n + 5) > .35 else max(1, tone - 1)
                c.dot(x, y, str(k))
    for run in cracks:
        for (x0, y0), (x1, y1) in zip(run, run[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0), 1)
            for i in range(n + 1):
                x, y = round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)
                if c.get(x, y):
                    c.dot(x, y, '6')
                    if c.get(x + 1, y):
                        c.dot(x + 1, y, str(max(1, faces[0][1] - 1))) if i % 3 else None
    for x0, x1, y in moss:
        for x in range(x0, x1 + 1):
            top = next((v for v in range(max(0, y - 6), min(h, y + 9)) if c.get(x, v)), None)
            if top is not None:
                for v in range((2, 3, 4, 3, 5, 4, 2, 3, 4, 6, 5, 3, 2, 3, 3, 2)[x % 16]):
                    if c.get(x, top + v):
                        c.dot(x, top + v, 'm' if v < 1 else 'M' if v < 4 else 'n')
    c.outline(line, inside=False)
    return c


def shaded(c, w, h, cx, cy, rx, ry, dx=0):
    """a rock or tower on a picture w x h tiles, with the pool of shade it stands in; s S are the ground's own shades in this palette"""
    from gymkit import ellipse
    out = Canvas(w * 16, h * 16, RUIN)
    ellipse(out, cx, cy, rx, ry, 's')
    ellipse(out, cx - 2, cy - 1, rx * .88, ry * .76, 'S')
    return out.paste(c, dx, 0)


def stone_colours(shade, deep, extra=('d29a3e', '9c6a34', '6c4a38')):
    """grey stone with a ground's two shades in the places of s and S"""
    return '34323c f0ecdc d4cfc0 b4ae9f 928c80 706a64 504b4c b4cc74 7ca054 4c7444'.split() + [shade, deep, *extra]


def tower_stump(w=8, h=8):
    """What is left of a round tower: a drum of squared stones, its rim torn off aslant, so that one looks into its dark inside; a
    doorway in front, blocked by its own stones."""
    W, H = w * 16, h * 16
    c = Canvas(W, H, RUIN)
    cx, r, ry, base = W / 2 - .5, W / 2 - 5, W * .1, H - 17
    front = lambda t: 54 + 20 * t + 5 * math.sin(t * 9) + (7 if .18 < t < .34 else 0) - (6 if -.62 < t < -.44 else 0)
    back = lambda t: 26 + 30 * t * t * (1 if t > 0 else .2) + 14 * max(0, t) - (0 if t < -.55 or t > .2 else 5) + 3 * math.sin(t * 13)
    step = lambda v: int(v) // 5 * 5
    for x in range(W):
        t = (x - cx) / r
        if abs(t) > 1:
            continue
        k = math.sqrt(1 - t * t)
        f, b = step(front(t)) + ry * k, step(back(t)) - ry * k
        ang = math.asin(t)
        for y in range(int(b), int(f)):                                     # the inner side of the wall, in the dark, its rim lit
            d = y - b
            c.dot(x, y, '2' if d < 1 else '3' if d < 5 else '5' if d < 6 else '6' if (y // 7 + x // 11) % 2 or y % 7 else '5')
        for y in range(int(f), int(base + ry * k) + 1):
            d = y - f
            course, q = divmod(int(y - ry * k) + 80, 9)
            u = (ang * r + (course % 2) * 8 + 200) % 16
            tone = 2 if t < -.5 else 1 if t < -.1 else 2 if t < .35 else 3 if t < .72 else 4
            n = int((ang * r + (course % 2) * 8 + 200) // 16)
            tone += (rnd(n, course) > .72) - (rnd(n, course, 3) > .86)
            if d < 5:
                tone = 0 if d < 4 else 4
            elif q == 0:
                tone += 2
            elif q == 1:
                tone -= 1
            elif u < 1:
                tone += 1
            c.dot(x, y, '123456'[max(0, min(5, tone))])
    from gymkit import ellipse
    door = Canvas(W, H, RUIN)                                                # the doorway
    for y in range(80, 124):
        for x in range(W // 2 - 13, W // 2 + 13):
            top = y >= 92 or math.hypot(x - W / 2 + .5, (y - 92) * 1.05) < 12.6
            if top:
                edge_ = x < W // 2 - 9 or x > W // 2 + 8 or y < 92 and math.hypot(x - W / 2 + .5, y - 92) > 8.6
                door.dot(x, y, ('1' if (y // 6 + x // 5) % 2 else '2') if edge_ else 'K' if y > 84 else '6')
    for x in range(W // 2 - 9, W // 2 + 9):
        for y in range(121, 124):
            door.dot(x, y, 0) if False else None
    door.outline('6', inside=False)
    c.paste(door, 0, 0)
    for x, y, a, b, k in ((52, 113, 11, 9, 1), (63, 116, 12, 8, 2), (57, 106, 10, 8, 2), (68, 109, 8, 7, 3)):
        block(c, x, y, x + a - 1, y + b - 1, k)
        c.h_line(x - 1, x + a, y - 1, 'K')
    for y in range(H):                                                       # cut off below the drum's own foot
        for x in range(W):
            t = (x - cx) / r
            if abs(t) <= 1 and y > base + ry * math.sqrt(1 - t * t) + (0 if 48 < x < 80 else 0):
                c.dot(x, y, ' ') if y > 124 else None
    tufted(c, 14, 50, 44, (0, 3, 5, 4, 2, 0, 0, 0, 2, 5, 8, 6, 3, 1, 0, 0), on=True)
    for x0, x1, drop in ((8, 27, 30), (94, 113, 34)):                         # ivy that has come over the rim
        for x in range(x0, x1):
            u = (x - x0) / (x1 - x0)
            top = int(step(front((x - cx) / r)) + ry * math.sqrt(max(0, 1 - ((x - cx) / r) ** 2)))
            for v in range(int(drop * (.35 + .65 * rnd(x // 3, x0)) * math.sin(u * math.pi) ** .6)):
                if c.get(x, top + v):
                    c.dot(x, top + v, 'm' if (x * 3 + v * 5) % 11 < 2 else 'n' if (x + v * 2) % 7 < 2 else 'M')
    c.outline('K', inside=False)
    return c


def broken_wall(w=5, h=3, seed=0, flip=False):
    """a stretch of wall whose top has fallen away in steps, w x h tiles"""
    W, H = w * 16, h * 16
    c = Canvas(W, H, RUIN)
    heights = [H - 6 - 8 * round((h * 2 - 1.6) * (1 - abs(i / (w * 16 / 12) - (.3 + .2 * (seed % 2))) * 1.15) * (.8 + .4 * rnd(i, seed))) for i in range(W // 12 + 2)]
    for j in range(H // 8):
        y0 = H - 6 - 8 * (j + 1)
        for i in range(-1, W // 12 + 1):
            x0 = i * 12 + (6 if j % 2 else 0)
            col = max(0, min(len(heights) - 1, (x0 + 6) // 12))
            if y0 >= heights[col] and x0 >= 1 and x0 + 11 <= W - 2:
                tone = 2 + (rnd(i, j, seed) > .7) - (rnd(i, j, seed + 4) > .75)
                block(c, x0, y0 + 0, x0 + 11, y0 + 7, tone)
                if not (y0 - 8 >= heights[col]):
                    c.rect(x0, y0 - 3, x0 + 11, y0 - 1, '1').h_line(x0, x0 + 11, y0 - 1, '2')
    tufted(c, 0, W - 1, 0) if False else None
    for x in range(W):
        top = next((v for v in range(H) if c.get(x, v)), None)
        if top is not None and rnd(x // 9, seed, 2) > .5:
            for v in range((1, 2, 4, 3, 2, 3, 5, 3, 1)[x % 9]):
                c.dot(x, top + v, 'm' if v == 0 else 'M') if c.get(x, top + v) else None
    c.outline('K', inside=False)
    return c.flip() if flip and hasattr(c, 'flip') else c


def chair_stone():
    """8 x 9: a slab as high as a house that leans back to the right over a broad seat: a chair for a giant"""
    lean = lambda points: [(round(x + max(0, 100 - y) * .13 - 4), y) if x > 45 and y < 84 else (x, y) for x, y in points]
    back = [
        ([(70, 6), (92, 3), (104, 18), (112, 70), (116, 112), (112, 134), (84, 138), (62, 136), (60, 84)], 5),        # the shaded side
        ([(52, 14), (70, 6), (78, 22), (86, 82), (84, 138), (58, 137), (50, 88), (46, 40)], 3),                       # the back rest, front
        ([(52, 14), (70, 6), (92, 3), (97, 10), (76, 20), (58, 24)], 1)]                                             # its top
    seat = [
        ([(12, 88), (30, 80), (58, 80), (72, 86), (66, 100), (36, 106), (14, 102)], 1),                              # the seat
        ([(14, 101), (36, 106), (38, 136), (20, 134), (9, 122)], 2),
        ([(36, 106), (66, 100), (72, 87), (80, 98), (78, 137), (38, 137)], 4),
        ([(86, 110), (104, 104), (118, 116), (122, 132), (108, 139), (84, 138)], 4),                                 # a block at its foot
        ([(86, 110), (104, 104), (112, 111), (92, 118)], 2)]
    return stone(
        128, 144, [(lean(p), k) for p, k in back] + seat,
        cracks=[lean([(62, 30), (66, 46), (63, 58), (68, 74)]), lean([(94, 22), (98, 44), (95, 58)]), [(52, 108), (56, 122), (53, 136)], [(24, 106), (26, 118)], [(102, 74), (99, 92)]],
        moss=[(62, 96, 10), (14, 34, 86)])


def boulders():
    """2 x 2: a big stone and a small one"""
    return stone(32, 32, [([(4, 12), (12, 5), (21, 6), (26, 14), (27, 25), (18, 29), (6, 27), (2, 20)], 3), ([(4, 12), (12, 5), (21, 6), (23, 10), (13, 14), (7, 16)], 1),
                          ([(23, 10), (26, 14), (27, 25), (18, 29), (15, 14)], 4)], cracks=[[(9, 17), (11, 23)]])


def slab(lean=0):
    """2 x 3: a single stone that stands on end"""
    m = lambda points: [(x + round(lean * (44 - y) / 44), y) for x, y in points]
    return stone(32, 48, [(m([(8, 10), (14, 3), (22, 5), (26, 16), (27, 42), (16, 45), (6, 42)]), 3), (m([(8, 10), (14, 3), (22, 5), (15, 11), (10, 14)]), 1), (m([(22, 5), (26, 16), (27, 42), (18, 45), (17, 16)]), 5)],
                 cracks=[m([(12, 18), (14, 26), (12, 33)])], moss=[(7, 15, 7)])
