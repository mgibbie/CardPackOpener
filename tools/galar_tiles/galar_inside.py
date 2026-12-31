"""What Galar's rooms and halls share: the kit of tools/kalos_tiles/halls.py under names of our own, and small drawings that several sets
want (books, papers, people in rows, lamps). Every function draws on a canvas in the letters it is told, so each set keeps its own colours."""
import math
import random

from gymkit import ball, ellipse, even, line, polygon, slab, tube      # noqa: F401  the drawing tools, for all the sets that read this file
from halls import DOWN, LEFT, RIGHT, UP, WAY, Hall, bank, column, cylinder, doorway, flight, mix     # noqa: F401


def hall(name, palettes, high=3):
    """an empty set of rooms: name without the prefix"""
    return Hall('gTileset_Galar' + name, palettes, high)


def dark(text):
    """'ab bc' -> {'a': 'b', 'b': 'c'}: what a floor's colours turn to in the shadow"""
    return {p[0]: p[1] for p in text.split()}


def planks(light, main, line_, joint=None, high=8):
    """boards from left to right, one tile that repeats: the lower board has no joint, so that it never reads as brick"""
    def colour(x, y):
        row, v = y // high % 2, y % high
        if v == high - 1:
            return line_ if (x + row * 9) % 16 != 2 else main
        if row and x == 11:
            return joint or line_
        return light if v == 0 and (x + row * 7) % 16 not in (4, 5) or v == 3 and 2 < (x + row * 9) % 16 < 9 else main
    return colour


def books(c, x0, x1, base, high, seed, colours, back, gold='y'):
    """a row of books that stands on the line `base`, between x0 and x1. colours: pairs of a light and a dark letter"""
    r = random.Random(seed)
    x, last = x0, None
    c.rect(x0, base - high + 1, x1, base, back)
    while x <= x1 - 1:
        w = r.choice((2, 3, 3, 4))
        if x + w - 1 > x1:
            w = x1 - x + 1
        if r.random() < .09 and x > x0 and x1 - x > 7:               # a few that lie on their side
            y = base
            for a, b in r.sample(colours, 2):
                c.rect(x, y - 1, x + 6, y - 1, a).rect(x, y, x + 6, y, b)
                y -= 2
            x, last = x + 7, None
            continue
        p = r.choice([k for k in colours if k != last])
        h = high - r.choice((1, 1, 2, 2, 3))
        c.rect(x, base - h + 1, x + w - 1, base, p[0]).v_line(x + w - 1, base - h + 1, base, p[1])
        if w > 2 and r.random() < .7:
            c.h_line(x, x + w - 2, base - h + 3, gold)
        x, last = x + w, p
    return c


def paper(c, x, y, w, h, letters='*wv', seed=0):
    """a sheet with lines of writing nobody can read"""
    c.rect(x, y, x + w - 1, y + h - 1, letters[0]).h_line(x, x + w - 1, y + h - 1, letters[2]).v_line(x + w - 1, y, y + h - 1, letters[1])
    for j in range(2, h - 2, 2):
        c.h_line(x + 1, x + w - 3 - (j * 3 + seed) % 3, y + j, letters[2])
    return c


def oval(cx, cy, rx, ry):
    return lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1


def rug(outer, line_, body, light, pattern=None):
    """a carpet: a dark hem, a line, and a quiet pattern; for Hall.rug"""
    def colour(x, y, d, near):
        if d == 0:
            return outer
        if d < 3:
            return line_ if d == 1 else body
        if d == 3:
            return line_
        return light if (pattern(x, y) if pattern else (x % 8, y % 8) in ((3, 3), (4, 4), (3, 4), (4, 3))) else body
    return colour


def cut(over, under):
    """two pictures, one on the other: what the upper one hides is taken out of the lower one"""
    for y in range(0, over.h, 8):
        for x in range(0, over.w, 8):
            if over.px[y:y + 8, x:x + 8].all():
                under.px[y:y + 8, x:x + 8] = 0
    return [under, over]
