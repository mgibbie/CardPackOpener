"""Furniture that more than one of the great buildings has, each in the letters it is given: tones are 'lit body dark' of one material."""
import math

import greatkit as g
import gymkit as k


def table(c, x0, y0, x1, y1, tones, ink='K', leg=5):
    """a table with a top one sees and two legs"""
    m = y1 - leg
    c.box(x0 + 2, m - 3, x0 + 6, y1, ink, tones[2]).box(x1 - 6, m - 3, x1 - 2, y1, ink, tones[2])
    c.rect(x0 + 7, m - 2, x1 - 7, m, tones[2])
    c.box(x0, y0, x1, m - 3, ink, tones[0]).h_line(x0 + 1, x1 - 1, m - 4, tones[1])
    return c.box(x0, m - 4, x1, m - 1, ink, tones[1])


def bed(c, x0, y0, x1, y1, wood, sheet, cover, ink='K', fold=8):
    """a bed seen from its foot: headboard, pillow, cover. wood, sheet, cover: lit, body, dark"""
    c.box(x0, y0, x1, y0 + 9, ink, wood[1]).h_line(x0 + 1, x1 - 1, y0 + 1, wood[0]).h_line(x0 + 1, x1 - 1, y0 + 8, wood[2])
    c.box(x0 + 1, y0 + 7, x1 - 1, y1 - 3, ink, sheet[0]).v_line(x1 - 2, y0 + 8, y1 - 4, sheet[1])
    m = (x0 + x1) // 2
    n = 1 if x1 - x0 < 30 else 2
    for i in range(n):
        a = x0 + 4 + i * (m - x0 - 1)
        b = (x1 - 4) if n == 1 or i else m - 2
        c.box(a, y0 + 9, b, y0 + 16, sheet[2], sheet[0]).h_line(a + 1, b - 1, y0 + 15, sheet[1])
    t = y0 + 19
    c.rect(x0 + 2, t, x1 - 2, y1 - 4, cover[1]).h_line(x0 + 1, x1 - 1, t - 1, ink).rect(x0 + 2, t, x1 - 2, t + 2, cover[0]).h_line(x0 + 2, x1 - 2, t + 3, cover[2])
    c.v_line(x1 - 2, t + 4, y1 - 4, cover[2]).v_line(x0 + 2, t + 4, y1 - 4, cover[0])
    c.box(x0, y1 - 7, x1, y1, ink, wood[1]).h_line(x0 + 1, x1 - 1, y1 - 6, wood[0]).h_line(x0 + 1, x1 - 1, y1 - 1, wood[2])
    return c


def shelf(c, x0, y0, x1, y1, wood, back, rows, ink='K', top=5):
    """a cupboard of open boards; rows: for each board fn(c, x0, x1, foot) that puts things on it"""
    c.box(x0, y0, x1, y1, ink, wood[1]).rect(x0 + 1, y0 + 1, x1 - 1, y0 + top - 1, wood[0]).h_line(x0 + 1, x1 - 1, y0 + top, ink)
    n = len(rows)
    h = (y1 - 2 - y0 - top) / n
    for i, put in enumerate(rows):
        a, b = round(y0 + top + 1 + i * h), round(y0 + top + (i + 1) * h) - 2
        c.rect(x0 + 3, a, x1 - 3, b, back).h_line(x0 + 3, x1 - 3, a, ink).h_line(x0 + 3, x1 - 3, b + 1, ink).v_line(x0 + 2, a, b + 1, ink).v_line(x1 - 2, a, b + 1, ink)
        put and put(c, x0 + 4, x1 - 4, b)
    return c


def books(colours, seed=1, high=8):
    def put(c, x0, x1, foot):
        x, n = x0, seed
        while x < x1 - 2:
            n = (n * 7 + 5) % 31
            w, h = 2 + n % 3, high - n % 3
            if n % 11 == 3:
                x += 3
                continue
            col = colours[n % len(colours)]
            c.rect(x, foot - h, min(x + w, x1), foot, col[0]).v_line(min(x + w, x1), foot - h, foot, col[1])
            x += w + 1
    return put


def jars(colours, glass, ink='K', wide=7, high=9):
    def put(c, x0, x1, foot):
        for i, x in enumerate(range(x0, x1 - wide + 2, wide + 1)):
            col = colours[i % len(colours)]
            c.box(x, foot - high, x + wide - 1, foot, ink, glass).rect(x + 1, foot - high // 2 - i % 2, x + wide - 2, foot - 1, col).h_line(x + 1, x + wide - 2, foot - high, ink).rect(x + 1, foot - high + 1, x + wide - 2, foot - high + 1, glass)
    return put


def chair(c, x, y, seat, wood, ink='K'):
    """a chair seen from the front, 12 by 18"""
    c.box(x, y, x + 11, y + 9, ink, seat[1]).h_line(x + 1, x + 10, y + 1, seat[0]).rect(x + 2, y + 8, x + 9, y + 8, seat[2])
    c.box(x, y + 9, x + 11, y + 13, ink, seat[0]).h_line(x + 1, x + 10, y + 12, seat[1])
    return c.box(x, y + 13, x + 2, y + 18, ink, wood[1]).box(x + 9, y + 13, x + 11, y + 18, ink, wood[1])


def frame(c, x0, y0, x1, y1, gold, inside, ink='K', wide=2):
    """a picture's frame; inside: a letter or f(x, y)"""
    c.box(x0, y0, x1, y1, ink, gold[1]).h_line(x0 + 1, x1 - 1, y0 + 1, gold[0]).v_line(x0 + 1, y0 + 1, y1 - 1, gold[0]).h_line(x0 + 1, x1 - 1, y1 - 1, gold[2]).v_line(x1 - 1, y0 + 1, y1 - 1, gold[2])
    a, b, p, q = x0 + 1 + wide, y0 + 1 + wide, x1 - 1 - wide, y1 - 1 - wide
    c.box(a - 1, b - 1, p + 1, q + 1, ink)
    return c.fill(lambda x, y: a <= x <= p and b <= y <= q, inside)


def curtain(c, x0, y0, x1, y1, tones, ink='K', tie=None, left=True):
    """cloth that hangs in folds; tie: the height where it is held to its side"""
    for y in range(y0, y1 + 1):
        a, b = x0, x1
        if tie:
            t = 1 - abs(y - tie) / (y1 - y0)
            give = int((x1 - x0) * .5 * max(0, t) ** 3) if y < tie else int((x1 - x0) * .5 * max(0, 1 - (y - tie) / 26) ** 2)
            a, b = (x0, x1 - give) if left else (x0 + give, x1)
        for x in range(a, b + 1):
            u = (x - a) / max(1, b - a) * (x1 - x0)
            v = math.sin(u * 1.05)
            c.dot(x, y, ink if x in (a, b) or y in (y0, y1) else tones[0] if v > .45 else tones[2] if v < -.45 else tones[1])
    return c


def candle(c, x, y, wax, flame, ink='K', lean=0):
    """a candle whose foot is at x, y; lean: how far its flame lies to the side"""
    c.box(x - 2, y - 7, x + 2, y, ink, wax[1]).v_line(x - 1, y - 6, y - 1, wax[0])
    if lean:
        for i in range(8):
            r = 2.2 * (1 - i / 8)
            g.oval(c, x + i * lean, y - 9, 1.2, max(.7, r), flame[0] if i < 3 else flame[1])
        return c
    g.oval(c, x, y - 11, 2.4, 3.6, flame[1])
    return g.oval(c, x, y - 10, 1.2, 2.2, flame[0])


def armchair(c, x0, y0, x1, y1, cloth, ink='K'):
    """a deep chair from the front"""
    m = y0 + (y1 - y0) // 2
    c.box(x0 + 3, y0, x1 - 3, y1 - 2, ink, cloth[1]).h_line(x0 + 4, x1 - 4, y0 + 1, cloth[0]).h_line(x0 + 4, x1 - 4, y0 + 2, cloth[0])
    c.box(x0 + 5, m, x1 - 5, y1 - 5, ink, cloth[0]).h_line(x0 + 6, x1 - 6, y1 - 6, cloth[1]).box(x0 + 5, y1 - 6, x1 - 5, y1 - 1, ink, cloth[1])
    for a in (x0, x1 - 6):
        c.box(a, m - 3, a + 6, y1, ink, cloth[1]).h_line(a + 1, a + 5, m - 2, cloth[0]).v_line(a + 5, m - 1, y1 - 1, cloth[2])
    return c


def heap(c, cx, foot, rx, ry, tones, ink='K', lumps=9):
    """a heap of soft things"""
    pts = [(cx + rx * math.cos(math.pi * (i + .5) / lumps) * .9, foot - ry * math.sin(math.pi * (i + .5) / lumps) * .72) for i in range(lumps)]
    pts += [(cx - rx * .45, foot - ry * .3), (cx + rx * .4, foot - ry * .25), (cx, foot - ry * .5)]
    r = rx * .34
    for grow, i in ((1.2, None), (0, 1)):
        for n, (x, y) in enumerate(pts):
            g.oval(c, x, min(y, foot - r * .5), r + grow, r * .62 + grow, ink if i is None else tones[2])
    for n, (x, y) in enumerate(pts):
        g.oval(c, x - r * .1, min(y, foot - r * .5) - r * .12, r * .82, r * .42, tones[1])
        k.line(c, x - r * .5, min(y, foot - r * .5) - r * .2, x + r * .2, min(y, foot - r * .5) - r * .3, .7, tones[0])
    return c


def pot_plant(c, cx, foot, leaves, pot, ink='K', size=1.0):
    """a plant with long leaves in a pot"""
    top = foot - 10
    for i, a in enumerate((-80, -55, -30, -8, 14, 36, 60, 84)):
        r = (15 if abs(a) < 50 else 12) * size
        x, y = cx + math.sin(math.radians(a)) * r, top - math.cos(math.radians(a)) * r * .95 + abs(a) * .03
        k.line(c, cx, top, x, y, 2.6, ink)
    for i, a in enumerate((-80, -55, -30, -8, 14, 36, 60, 84)):
        r = (15 if abs(a) < 50 else 12) * size
        x, y = cx + math.sin(math.radians(a)) * r, top - math.cos(math.radians(a)) * r * .95 + abs(a) * .03
        k.line(c, cx, top, x, y, 1.6, leaves[1 + i % 2])
        k.line(c, (cx + x) / 2, (top + y) / 2, x, y, .7, leaves[0])
    return g.box(c, int(cx - 6), foot - 11, int(cx + 6), foot, pot).h_line(int(cx - 6), int(cx + 6), foot - 8, pot[2])


def ball_of(c, cx, cy, r, tones, ink='K'):
    return k.ball(c, cx, cy, r, tones, ink)
