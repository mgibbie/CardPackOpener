"""What the painters of KITAKAMI share: rice paddies, a cave's end, the courts of the clan."""
from land import *


def paddies(M, s, xs, ys, seed=1):
    """square fields of water with rows of rice, a bank of grass between"""
    for x0, x1 in xs:
        for y0, y1 in ys:
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1): M.g[y][x] = 'p'
            for y in range(y0 + 1, y1, 2):
                for x in range(x0 + 1, x1, 2): s.append(st('rice', x, y))


def under(M):
    """a cave is carved: its walls, its heights; gives the word for the end of it and the row of the wall over a column"""
    M.cave()
    H = [''.join({'.': '0', 'p': '0', 'm': '2'}.get(c, ' ') for c in r) for r in M.g]
    return dict(kind='cave', base='.', clear='', grow=None, walls=False, extra={'height': H}), lambda x, lo=0: min(y for y in range(lo, M.h) if M.g[y][x] == 'W')


def court(name, about, draw, sheetless=(), **more):
    """a court of the clan, 24 x 20: trees or rock all round, the steps out at the S; draw(M, s) fills it"""
    M = Land(24, 20, '.'); s = [st('steps out', 10, 19, name='steps')]
    draw(M, s)
    for y in (17, 18, 19):
        for x in range(10, 14): M.g[y][x] = 'd' if y < 19 else '#'
    M.fringe(name, 'T', 5, second=.5)
    finish(M, name, about, s, marks={'master': [12, 8]}, **more)


def flat(M, shelves):
    """as M.flat, but rock written with C keeps its own face"""
    M.flat(shelves)
    for y in range(M.h):
        for x in range(M.w):
            if M.g[y][x] == 'C': M.height[y][x] = ' '


def dome(M, name, on='.,bw~p'):
    """the wall of the TERARIUM along every edge, one piece deep"""
    M.fringe(name, 'T', 1, on=on, second=0)


def mesa(x0, y0, x1, y1, *steps, n=3):
    """a rock with a flat top, x0..x1 by y0..y1, whose foot goes down or up by one at each of `steps` ((x, y), W to E): faces that stay whole, unlike a limb of `C`"""
    o = [[x0, y0], [x0, y1]]
    y = y1
    for x, b in steps:
        o += [[x, y], [x, b]]; y = b
    return faces(o + [[x1, y], [x1, y0]], n)


def box(M, c, *boxes, on=None):
    """rectangles (x0, y0, x1, y1) of one letter"""
    for x0, y0, x1, y1 in boxes:
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if M.cells(x, y) and (on is None or M.g[y][x] in on): M.g[y][x] = c


def fenced(M, x0, y0, x1, y1, *gaps, c='='):
    """a fence round a field, open at the cells `gaps`"""
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            if (x in (x0, x1) or y in (y0, y1)) and (x, y) not in gaps: M.g[y][x] = c


def band(M, y, *steps, n=3):
    """a cliff from border to border whose foot lies at row y and moves by one at `steps` ((x, y), W to E): the land N of it is the higher"""
    return mesa(-3, -4, M.w + 2, y, *steps, n=n)


def plain(M, foot, *steps, c='.', on=None, x0=0, x1=None):
    """fills the land above a band's foot with `c`: the same rows and steps as band()"""
    at = dict(steps)
    for x in range(x0, (x1 or M.w - 1) + 1):
        foot = at.get(x, foot)
        for y in range(0, min(foot, M.h - 1) + 1):
            if on is None or M.g[y][x] in on: M.g[y][x] = c
