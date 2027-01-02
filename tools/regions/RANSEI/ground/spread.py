"""Where every place of RANSEI lies once its roads are twice as long as those of the other regions (Mike, 2 January 2027: "2x as long as is average in the other
regions"; the average there is about 65 tiles). Reads the plan's table 2.3, keeps towns and wild places at their size, gives each road a least length, and moves
everything apart until all joins still meet edge to edge. Writes spread.json: {place: [x, y, w, h]}.

Every rule is `b >= a + n` between two edges, so the least answer is a longest path, and the middle of the least and the greatest answer is an answer too."""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PLAN = os.path.join(HERE, '..', '..', '..', '..', 'Plans', 'regions', 'RANSEI.md')
SIDES = {'north': ('T', 'B'), 'south': ('B', 'T'), 'west': ('L', 'R'), 'east': ('R', 'L')}
# Drawn before the roads were spread: the old map keeps its size, and a new stretch is laid between it and the neighbour named.
# {new stretch: (the old road, the neighbour, the side of the old road it lies on, [width, least length])}
NEW = {'R01n': ('R01', 'Ignis', 'north', (20, 60)), 'R02w': ('R02', 'Greenleaf', 'west', (60, 20)), 'R03n': ('R03', 'Aurora', 'north', (20, 60)), 'R04e': ('R04', 'Ignis', 'east', (40, 20)), 'R05s': ('R05', 'Greenleaf', 'south', (20, 40)), 'R05n': ('R05', 'Violight', 'north', (20, 40)),
       'R06n': ('R06', 'Greenleaf', 'north', (40, 50)), 'R06e': ('R06', 'Fontaine', 'east', (30, 60)), 'R07n': ('R07', 'R08', 'north', (36, 40)), 'R08n': ('R08', 'Pugilis', 'north', (40, 40))}
DRAWN = {'R01', 'R02', 'R03', 'R04', 'R05', 'R06', 'R07', 'R08'}
BACK = {'north': 'south', 'south': 'north', 'west': 'east', 'east': 'west'}
# openings that are drawn: (map, side, first tile, how many, what must lie behind them)
HOLE = [('Aurora', 'north', 29, 3, 'R01'), ('R01', 'north', 8, 3, 'R01n'), ('Ignis', 'south', 8, 3, 'R01n'), ('Aurora', 'west', 9, 3, 'R02'), ('R02', 'west', 8, 3, 'R02w'), ('Greenleaf', 'east', 8, 3, 'R02w'), ('Aurora', 'south', 29, 3, 'R03n'),
        ('R03', 'north', 9, 3, 'R03n'), ('Fontaine', 'north', 8, 3, 'R03'), ('Ignis', 'west', 29, 3, 'R04e'), ('R04', 'east', 9, 3, 'R04e'), ('R05', 'south', 8, 3, 'R05s'), ('Greenleaf', 'north', 8, 3, 'R05s'), ('Greenleaf', 'south', 29, 3, 'R06n'),
        ('R06', 'north', 9, 3, 'R06n'), ('R06', 'east', 47, 3, 'R06e'), ('Fontaine', 'west', 7, 3, 'R06e'), ('R07', 'north', 12, 6, 'R07n'), ('R08', 'south', 10, 6, 'R07n'), ('R08', 'north', 11, 3, 'R08n'), ('Ignis', 'north', 29, 3, 'R09'), ('R05', 'north', 8, 3, 'R05n'), ('R08', 'east', 49, 3, 'R49')]
# two drawn maps that meet: the second lies at this distance from the first, along their border
MEET = [('Aurora', 'Aurora Farm', 'L', -20), ('Aurora', 'Aurora Ravine', 'T', -20), ('Aurora', 'R01', 'L', 20), ('Aurora', 'R02', 'T', 0), ('Greenleaf', 'Greenleaf Farm', 'T', 0), ('Greenleaf', 'Greenleaf Ravine', 'L', -20), ('Fontaine', 'R03', 'L', 0),
        ('Fontaine', 'Fontaine Farm', 'T', 20), ('Fontaine', 'Fontaine Ravine', 'L', 0), ('R05', 'R04', 'T', 40), ('Fontaine', 'R07', 'T', -100), ('R08', 'Ignis', 'T', 40)]


def table():
    t = open(PLAN, encoding='utf8').read().split('### 2.3')[1].split('**Touching')[0]
    out = {}
    for name, cell, size, joins in re.findall(r'^\| (.+?) \| (\d+, \d+) \| (\d+ x \d+) \| (.+?) \|$', t, re.M):
        m = re.match(r'(R\d\d) |(?:[A-Z]{2}|[a-z]) ', name)
        key = m[1] or name[m.end():]
        (cx, cy), (w, h) = map(int, cell.split(', ')), map(int, size.split(' x '))
        out[key] = {'road': key[1:].isdigit(), 'at': (cx * 20, cy * 20), 'size': (w, h), 'joins': [(s, (re.match(r'R\d\d', o) or [o])[0]) for s, o in re.findall(r'(north|south|east|west), (?:columns|rows) \d+-\d+: ([^;|]+)', joins)]}
    for n, (old, by, side, size) in NEW.items():
        o, b = out[old], out[by]
        o['joins'] = [j for j in o['joins'] if j[1] != by] + [(side, n)]
        b['joins'] = [j for j in b['joins'] if j[1] != old] + [(BACK[side], n)]
        (x, y), (w, h) = o['at'], o['size']
        out[n] = {'road': True, 'size': size, 'joins': [], 'was': (w, 0) if side in ('north', 'south') else (0, h), 'at': {'north': (x, y), 'south': (x, y + h), 'west': (x, y), 'east': (x + w, y)}[side]}
    return out


def least(n):
    return max(90, n)


def solve(P):
    rules = []                                                             # (a, b, n): b >= a + n
    at = lambda a, b, n=0: rules.append((a, b, n))

    def same(a, b, n=0):
        at(a, b, n), at(b, a, -n)
    for k, p in P.items():
        w, h = p['size']
        road = p['road'] and k not in DRAWN
        for (lo, hi), n, other in ((('L', 'R'), w, h), (('T', 'B'), h, w)):
            if road and ((NEW[k][2] in ('north', 'south')) == (lo == 'T') if k in NEW else n > other or n == other and lo == 'L'):
                at((k, lo), (k, hi), n if k in NEW else least(n))
            elif road and k not in NEW:                                    # its breadth may give a little, for a road that slants
                at((k, lo), (k, hi), n), at((k, hi), (k, lo), -n - GIVE)
            else:
                same((k, lo), (k, hi), n)
        for side, o in p['joins']:
            a, b = SIDES[side]
            same((k, a), (o, b))
            lo, hi = ('L', 'R') if a in 'TB' else ('T', 'B')
            at((o, lo), (k, hi), 8), at((k, lo), (o, hi), 8)
    for a, b, e, d in MEET:
        same((a, e), (b, e), d)
    for a, side, n, wide, b in HOLE:
        lo, hi = ('L', 'R') if side in ('north', 'south') else ('T', 'B')
        at((b, lo), (a, lo), 1 - n), at((a, lo), (b, hi), n + wide + 1)
    nodes = [(k, e) for k in P for e in 'LRTB']

    def path(rules, sign=1):
        v = dict.fromkeys(nodes, 0)
        for n in range(len(nodes) + 2):
            hit = None
            for a, b, c in rules:
                if v[b] < v[a] + c:
                    v[b] = v[a] + c
                    hit = (a, b, c)
            if not hit:
                return v
        # a ring of rules that cannot hold: tell it
        prev = {}
        for _ in range(len(nodes)):
            for a, b, c in rules:
                if v[b] < v[a] + c:
                    v[b] = v[a] + c
                    prev[b] = (a, c)
        q = hit[1]
        for _ in range(len(nodes)):
            q = prev[q][0]
        ring, z = [q], prev[q][0]
        while z != q:
            ring.append(z)
            z = prev[z][0]
        raise SystemExit('cannot hold: ' + ' <- '.join('%s.%s' % r for r in ring))
    near = {frozenset((k, o)) for k, p in P.items() for _, o in p['joins']}
    for turn in range(200):
        lo = path(rules)
        back = path([(b, a, c) for a, b, c in rules])
        most = {e: max(lo[(k, e)] for k in P) for e in 'RB'}
        hi = {q: most['R' if q[1] in 'LR' else 'B'] - back[q] for q in nodes}
        v = {q: (lo[q] + hi[q]) // 2 for q in nodes} if MIDDLE else lo
        bad = 0
        ks = list(P)
        for i, a in enumerate(ks):
            for b in ks[i + 1:]:
                if v[(a, 'L')] < v[(b, 'R')] and v[(b, 'L')] < v[(a, 'R')] and v[(a, 'T')] < v[(b, 'B')] and v[(b, 'T')] < v[(a, 'B')]:
                    A, B = P[a], P[b]
                    gaps = []
                    for i2, (s, e) in enumerate((('L', 'R'), ('T', 'B'))):
                        for x, y, X, Y in ((a, b, A, B), (b, a, B, A)):
                            g = Y['at'][i2] - X['at'][i2] - X.get('was', X['size'])[i2]
                            if g >= 0:
                                gaps.append((v[(x, e)] - v[(y, s)] - g / 4, (x, e), (y, s)))
                    _, x, y = min(gaps)
                    at(x, y, 0)
                    bad += 1
        if not bad:
            return v
    raise SystemExit('no rest after 200 turns')


GIVE = int(sys.argv[sys.argv.index('--give') + 1]) if '--give' in sys.argv else 20
MIDDLE = '--least' not in sys.argv
if __name__ == '__main__':
    P = table()
    v = solve(P)
    x0, y0 = min(v[(k, 'L')] for k in P), min(v[(k, 'T')] for k in P)
    out = {k: [v[(k, 'L')] - x0, v[(k, 'T')] - y0, v[(k, 'R')] - v[(k, 'L')], v[(k, 'B')] - v[(k, 'T')]] for k in P}
    L = [max(q[2:]) + sum(max(out[n][2:]) for n in NEW if n[:3] == k) for k, q in out.items() if k[1:].isdigit()]
    was = [max(P[k]['size']) for k in P if k[1:].isdigit()]
    print(len(P), 'places;', len(L), 'roads, on average', round(sum(L) / len(L)), 'long (the plan:', round(sum(was) / len(was)), '), shortest', min(L), 'longest', max(L))
    print('the whole land', max(q[0] + q[2] for q in out.values()), 'x', max(q[1] + q[3] for q in out.values()))
    json.dump(out, open(os.path.join(HERE, 'spread.json'), 'w'), indent=0)
    if '--picture' in sys.argv:
        from PIL import Image, ImageDraw
        im = Image.new('RGB', (1500, 1400), '#3470a8')
        d = ImageDraw.Draw(im)
        for k, (x, y, w, h) in out.items():
            d.rectangle((x, y, x + w - 1, y + h - 1), fill='#e0c080' if P[k]['road'] else '#70b050' if ' ' in k else '#d05040', outline='#202020')
            d.text((x + 2, y + 2), k[:6], fill='#000000')
        im.save(sys.argv[sys.argv.index('--picture') + 1])
