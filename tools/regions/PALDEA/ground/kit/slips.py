"""The slips that judges found most in the finished maps, counted by a program.

    python3 -B tools/regions/PALDEA/ground/kit/slips.py [--brief] [Name ..]     (from the root, with MAPKIT_OVERLAY set; no name: every plan)

treetop  a tree right under a rock face, a fence or a thing: no row for its crown, so it is cut off flat. Leave a row of lawn between the two.
mixed    a big tree right under one of another kind: crown and stem grow into one. One kind a stand, or a row of lawn between two kinds.
square   a thing that stands partly on another ground than its own and brings a square of that along. Move it, take its `.. on ..` name, or
         lay its own ground under all of it and one tile round it.
"""
import glob
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', '..', '..', 'mapkit'))
PLANS = os.path.join(HERE, '..', 'plans')
LOW = ',;f'           # what grows on the lawn: a thing in it may stand on lawn


def read(path):
    import lay
    import plan as plans
    made = plans.read(path)
    board = lay.Board(made.sheet, made.letters, made.high, made.fixed, made.under)
    board.mist, board.placed = made.mist, made.placed
    board.out = lay.lay(board, None)
    return made, board


def stamp_at(plan, x, y):
    return next((s['what'] for s in plan.placed if 0 <= x - s['x'] < s['w'] and 0 <= y - s['y'] < s['h']), 'a tile laid by hand')


def treetops(plan, board):
    """(x, y, letter, what is over it) for the top row of every tree whose crown has no picture"""
    for y in range(1, plan.h):
        for x in range(plan.w):
            c, t = plan.letters[y - 1][x], plan.letters[y][x]
            if t not in ('T', 'n') or c == t or (x, y) in plan.fixed:
                continue
            rule = plan.sheet.letters.get(t) or {}
            spec = rule.get('mist', {}).get(board.mist.get((x, y))) or rule.get('trees') or rule.get('narrow')
            if not spec or 'crown' not in spec:
                continue
            if (x, y - 1) in plan.fixed:
                yield x, y, t, '"%s"' % stamp_at(plan, x, y - 1)
            elif c not in spec['crown']:
                yield x, y, t, c


def mixed(plan, board):
    """(x, y) of the left top tile of every big tree that stands right under a tree of another kind: the two grow into one"""
    for (x, y), (right, lower) in sorted(board.trees.items()):
        if not right and not lower and (x, y - 1) in board.trees and board.mist.get((x, y), 'T') != board.mist.get((x, y - 1), 'T'):
            yield x, y


def _lower(sheet, i):
    import gamedata
    part = (sheet.secondary, False) if i >= sheet.split else (sheet.primary, True)
    return gamedata.metatiles(*part, sheet.game)['metatiles'][i % sheet.split][:4]


def grounds(sheet):
    """{one small tile of a plain ground: that ground's letter}"""
    out = {}
    for c, r in sheet.letters.items():
        if r.get('solid') or c in LOW:
            continue
        for i in ([r['blob'][4]] if r.get('blob') else []) + list(r.get('fill', ())) + list(r.get('loose', ())) + list(r.get('rare', ())):
            if i is not None and i >= 0:
                for t in _lower(sheet, i):
                    out.setdefault(repr(t), c)
    return out


def squares(plan, board):
    """(what, x, y, tiles, its ground) for every thing that lies on a square of another ground than the plan has there"""
    of = grounds(plan.sheet)
    for s in plan.placed:
        at, which = [], set()
        for y in range(s['y'], min(s['y'] + s['h'], plan.h)):
            for x in range(s['x'], min(s['x'] + s['w'], plan.w)):
                if x < 0 or y < 0 or (x, y) not in plan.fixed:
                    continue
                here = plan.under.get((x, y)) or plan.letters[y][x]
                rule = plan.sheet.letters.get(here) or {}
                if rule.get('solid') or 'pair' in rule or here in 'S?':
                    continue
                tile = board.out[y][x]
                own = [of.get(repr(t)) for t in _lower(plan.sheet, tile)]
                for g in set(own) - {None}:
                    if own.count(g) >= 3 and g != here and not (g == '.' and here in LOW):
                        at.append((x, y))
                        which.add(g)
        if at:
            yield s['what'], s['x'], s['y'], at, ''.join(sorted(which))


def slips(path):
    made, board = read(path)
    return list(treetops(made, board)), list(mixed(made, board)), list(squares(made, board))


def main(args):
    brief, names = '--brief' in args, [a for a in args if a != '--brief']
    total = [0, 0, 0]
    for path in sorted(glob.glob(os.path.join(PLANS, '*.json'))):
        name = os.path.basename(path)[:-5]
        if names and name not in names and name[5:] not in names:
            continue
        tops, two, sq = slips(path)
        if not (tops or two or sq):
            continue
        total = [a + len(b) for a, b in zip(total, (tops, two, sq))]
        print('%s: treetop %d, mixed %d, square %d' % (name, len(tops), len(two), len(sq)))
        if brief:
            continue
        row = {}
        for x, y, t, over in tops:
            row.setdefault((y, t, over), []).append(x)
        for (y, t, over), xs in sorted(row.items()):
            print('   treetop  %s at y %d, x %s, under %s' % (t, y, ' '.join(map(str, xs)), over))
        if two:
            print('   mixed    ' + ' '.join('%d,%d' % p for p in two))
        for what, x, y, at, g in sq:
            print('   square   "%s" at %d,%d brings "%s" to %s' % (what, x, y, g, ' '.join('%d,%d' % p for p in at)))
    print('treetop %d, mixed %d, square %d' % tuple(total))
    return sum(total)


if __name__ == '__main__':
    sys.exit(1 if main(sys.argv[1:]) else 0)
