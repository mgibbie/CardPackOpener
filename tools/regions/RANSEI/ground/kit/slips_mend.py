"""Mends by itself what slips.py finds, where a small move is enough.

    python3 -B tools/regions/RANSEI/ground/kit/slips_mend.py [Name ..]           writes the plans; then lay, neck and flood as after any change

A cut tree, or the whole row of trees under it, goes down one tile. Of two kinds grown into one the lower takes the upper one's letter.
A thing on a square of other ground goes to the nearest place, three tiles away at most, where all of its foot is on its own ground.
No change is kept that opens or shuts a way, makes a new slip, touches a mark, a door, an exit or a choke, or opens ground at the map's edge.
"""
import glob
import json
import os
import re
import sys

from slips import LOW, PLANS, read, slips, squares, treetops


class Text:
    """a plan's file, changed by letters and by places of stamps only, so that the rest stays as it was written"""

    def __init__(self, path):
        with open(path, encoding='utf8', newline='') as f:
            self.was = self.raw = f.read()
        self.path = path

    def rows(self):
        a = re.search(r'"plan":\s*\[', self.raw).end()
        b = self.raw.index(']', a)
        return a, b, re.findall(r'"([^"]*)"', self.raw[a:b])

    def put(self, cells):
        a, b, rows = self.rows()
        rows = [list(r) for r in rows]
        for (x, y), c in cells.items():
            rows[y][x] = c
        it = iter(rows)
        self.raw = self.raw[:a] + re.sub(r'"[^"]*"', lambda m: '"%s"' % ''.join(next(it)), self.raw[a:b]) + self.raw[b:]

    def move(self, what, x, y, to):
        look = re.compile(r'("what":\s*%s,\s*"x":\s*)%d(,\s*"y":\s*)%d\b' % (re.escape(json.dumps(what, ensure_ascii=False)), x, y))
        if len(look.findall(self.raw)) != 1:
            return False
        self.raw = look.sub(lambda m: '%s%d%s%d' % (m[1], to[0], m[2], to[1]), self.raw)
        return True

    def write(self, raw):
        self.raw = raw
        with open(self.path, 'w', encoding='utf8', newline='') as f:
            f.write(raw)


def walked(path):
    """{tile: the piece of open ground it belongs to}, and the open tiles at the map's edge"""
    import plan as plans
    built = plans.Built(plans.read(path), learned=False)
    p = built.plan
    free = {(x, y) for y in range(p.h) for x in range(p.w) if not built._solid(x, y)}
    piece, n = {}, 0
    for at in sorted(free):
        if at in piece:
            continue
        n, todo = n + 1, [at]
        piece[at] = n
        while todo:
            x, y = todo.pop()
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if q in free and q not in piece:
                    piece[q] = n
                    todo.append(q)
    return piece, {(x, y) for x, y in free if x in (0, p.w - 1) or y in (0, p.h - 1)}


def same_ways(a, b):
    (one, rim), (two, rim2) = a, b
    both = set(one) & set(two)
    pairs = {(one[q], two[q]) for q in both}
    return rim2 <= rim and len(pairs) == len({p for p, _ in pairs}) == len({p for _, p in pairs})


def held(made):
    """tiles that stay as they are"""
    d, out = made.d, set()
    def near(x, y, r=1):
        out.update((x + a, y + b) for a in range(-r, r + 1) for b in range(-r, r + 1))
    def points(v):
        if isinstance(v, dict):
            if isinstance(v.get('x'), int) and isinstance(v.get('y'), int):
                near(v['x'], v['y'])
            for w in v.values():
                points(w)
        elif isinstance(v, list):
            if len(v) == 2 and all(isinstance(i, int) for i in v):
                near(*v)
            elif len(v) == 4 and all(isinstance(i, int) for i in v):
                out.update((x, y) for x in range(min(v[0], v[2]) - 1, max(v[0], v[2]) + 2) for y in range(min(v[1], v[3]) - 1, max(v[1], v[3]) + 2))
            else:
                for w in v:
                    points(w)
    for k in ('items', 'hidden', 'signs', 'marks', 'areas', 'people', 'warps', 'climbs'):
        points(d.get(k))
    for s in made.placed:
        if s['door']:
            near(*s['door'], 2)
    for e in made.exits:
        for i in range(e['from'], e['to'] + 1):
            out.update({'up': [(i, 0), (i, 1)], 'down': [(i, made.h - 1), (i, made.h - 2)], 'left': [(0, i), (1, i)], 'right': [(made.w - 1, i), (made.w - 2, i)]}[e['side']])
    return out


def mend(path):
    text = Text(path)
    first = now = slips(path)
    ways = walked(path)
    size = lambda s: (len(s[0]) + len(s[1]) * 2 + sum(len(q[3]) for q in s[2]))
    done = 0

    def keep(change):
        """makes the change, and takes it back when it is worth nothing or spoils something"""
        nonlocal now, ways, done
        before = text.raw
        if change() is False:
            text.raw = before
            return False
        text.write(text.raw)
        try:
            then = slips(path)
            new = walked(path) if size(then) < size(now) else None
        except Exception:                                  # the kit does not take such a plan
            new = None
        if new and same_ways(ways, new) and all(len(a) <= len(b) for a, b in zip(then, now)):
            now, ways, done = then, new, done + 1
            return True
        text.write(before)
        return False

    # two kinds of tree that have grown into one
    for _ in range(40):
        made, board = read(path)
        kind = lambda x, y: board.mist.get((x, y), 'T')
        from slips import mixed
        for x, y in list(mixed(made, board)):
            foot = y + 1
            cells = {(a, b): kind(x, y - 1) for a in (x, x + 1) for b in (y, foot) if (a, b) in board.trees}
            if keep(lambda: text.put(cells)):
                break
        else:
            break
    # cut trees go down a row, the whole row of trees under the cut one with it
    for _ in range(60):
        made, board = read(path)
        stay, rows = held(made), text.rows()[2]
        for x, y, t, over in list(treetops(made, board)):
            wide = (x, x + 1) if t == 'T' else (x,)
            if t == 'T' and board.trees[x, y][0]:
                continue
            if any((a, y) not in board.trees for a in wide) and t == 'T':
                continue
            end = y
            while end + 1 < made.h and all(rows[end + 1][a] == rows[y][a] or made.letters[end + 1][a] == t for a in wide):
                end += 1
            below = [(a, end + 1) for a in wide]
            if end + 1 < made.h and any(made.letters[b][a] != '.' or rows[b][a] != '.' or (a, b) in made.fixed or (a, b) in stay for a, b in below):
                continue
            cells = {(a, y): '.' for a in wide}
            for a in wide:
                for b in range(y, end + 1):
                    if b + 1 < made.h:
                        cells[a, b + 1] = rows[b][a]
            if keep(lambda: text.put(cells)):
                break
        else:
            break
    # a thing on a square of other ground goes where its own ground is
    near = sorted(((a, b) for a in range(-3, 4) for b in range(-3, 4) if a or b), key=lambda q: (abs(q[0]) + abs(q[1]), q))
    for _ in range(40):
        made, board = read(path)
        stay = held(made)
        for what, x, y, at, g in list(squares(made, board)):
            one = next(s for s in made.placed if (s['what'], s['x'], s['y']) == (what, x, y))
            if one['door'] or len(g) != 1 or one['w'] * one['h'] > 16 or any((a, b) in stay for a, b in at):
                continue
            own = {(x + a, y + b) for a in range(one['w']) for b in range(one['h'])}
            for dx, dy in near:
                to = {(a + dx, b + dy) for a, b in own}
                if any(not (0 < a < made.w - 1 and 0 < b < made.h - 1) or (a, b) in stay or ((a, b) in made.fixed and (a, b) not in own)
                       or made.letters[b][a] not in (g, *(LOW if g == '.' else '')) for a, b in to):
                    continue
                if any((a, b + 1) not in to and b + 1 < made.h and made.letters[b + 1][a] in 'Tn' for a, b in to):
                    continue
                if keep(lambda: text.move(what, x, y, (x + dx, y + dy))):
                    break
            else:
                continue
            break
        else:
            break
    return [len(s) for s in first], [len(s) for s in now], done


def main(names):
    total = [[0] * 3, [0] * 3]
    for path in sorted(glob.glob(os.path.join(PLANS, '*.json'))):
        name = os.path.basename(path)[:-5]
        if names and name not in names and name[5:] not in names:
            continue
        a, b, n = mend(path)
        total = [[i + j for i, j in zip(t, v)] for t, v in zip(total, (a, b))]
        if any(a):
            print('%s: %s -> %s, %d changes' % (name, a, b, n), flush=True)
    print('treetop, mixed, square: %s -> %s' % tuple(total))


if __name__ == '__main__':
    main(sys.argv[1:])
