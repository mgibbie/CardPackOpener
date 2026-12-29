"""Turns real maps into letters, lays them again and counts the tiles that come out the same: the kit's own exam."""
import collections

import gamedata
import heights
from lay import Board, lay
from sheets import Sheet


def letters_of(m, sheet):
    return [[sheet.read(m.id(x, y), m.solid(x, y)) for x in range(m.w)] for y in range(m.h)]


def ground_levels(m, letters):
    """the ground's level by the real map's elevations: 3 and below is 0, then one more for each higher number it uses"""
    used = sorted({m.elevation(x, y) for y in range(m.h) for x in range(m.w) if not m.solid(x, y) and 3 < m.elevation(x, y) < 15})
    number = {e: used.index(e) + 1 for e in used}
    return [[None if m.solid(x, y) or m.elevation(x, y) in (0, 15) or letters[y][x] in 'S' else number.get(m.elevation(x, y), 0)
             for x in range(m.w)] for y in range(m.h)]


def board_of(m, sheet, how='given', steps=2):
    """how: 'given' reads the rock's heights from its own edges, 'auto' gives only the ground's levels"""
    g = letters_of(m, sheet)
    ids = [[m.id(x, y) for x in range(m.w)] for y in range(m.h)]
    if how == 'given':
        given = heights.solve(g, ids, sheet)
        high = [[0 if v is None else v for v in r] for r in given]
    else:
        high = heights.fill(g, ground_levels(m, g), sheet.rocks, steps, walls=sheet.walls)
    fixed = {(x, y): ids[y][x] for y in range(m.h) for x in range(m.w) if g[y][x] == '?'}
    return Board(sheet, g, high, fixed)


def compare(names, how='given', learned=None, steps=2):
    """per map and per letter: how many tiles have a letter, and how many come out the same"""
    total, hit, wrong, rows = collections.Counter(), collections.Counter(), collections.Counter(), []
    for name in names:
        m = gamedata.Map(name)
        sheet = Sheet(m.game, m.secondary)
        board = board_of(m, sheet, how, steps)
        out = lay(board, learned.without(m) if learned else None)
        t = k = 0
        for y in range(m.h):
            for x in range(m.w):
                c = board.g[y][x]
                if c == '?':
                    continue
                t += 1
                total[c] += 1
                if sheet.same(m.id(x, y), out[y][x]):
                    k += 1
                    hit[c] += 1
                else:
                    wrong[c, out[y][x], m.id(x, y)] += 1
        rows.append((name, t / (m.w * m.h), k / max(1, t)))
    return total, hit, wrong, rows


class LeftOut:
    """the learned neighbours with the tested map's own word left out"""

    def __init__(self, votes, pairs=None):
        self.votes, self.pairs = votes, pairs

    def without(self, m):
        from learn import Learned
        return Learned(self.votes.table(m.name), self.pairs and self.pairs.but(m))
