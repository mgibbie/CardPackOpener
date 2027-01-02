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
