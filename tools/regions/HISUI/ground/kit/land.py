# more painting on top of draw.py, for open land: ragged patches, rivers, roads and woods. Every edge steps by a seed, so a map can be laid again and again.
import os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from draw import Map as Base, st
class Land(Base):
    def cells(s, x, y): return 0 <= x < s.w and 0 <= y < s.h
    def blob(s, c, cx, cy, rx, ry, seed=1, on='.', power=2.3):
        """an uneven patch: runs of 1 to 3 rows, the two sides stepping apart from each other"""
        r = random.Random(seed); y0, y1 = int(cy - ry), int(cy + ry); jl = jr = 0; hold = [0, 0]; out = {}
        for y in range(y0, y1 + 1):
            t = min(1, abs((y - cy) / (ry + .5))); half = rx * (1 - t ** power) ** (1 / power)
            if hold[0] <= 0: jl = r.choice([-2, -1, 0, 1, 1]); hold[0] = r.choice([1, 2, 2, 3])
            if hold[1] <= 0: jr = r.choice([-1, -1, 0, 1, 2]); hold[1] = r.choice([1, 2, 3, 3])
            hold[0] -= 1; hold[1] -= 1
            a, b = round(cx - half + jl * .8), round(cx + half + jr * .8)
            if b - a < 2: a, b = round(cx) - 1, round(cx) + 1
            out[y] = (a, b)
            for x in range(a, b + 1):
                if s.cells(x, y) and s.g[y][x] in on: s.g[y][x] = c
        return out
    def flow(s, c, pts, on=None):
        """a river or a road that runs N to S: [(row, first column, last column)], the rows between go over in steps of uneven length, both shores on their own"""
        for (ya, a0, a1), (yb, b0, b1) in zip(pts, pts[1:]):
            n = yb - ya
            for y in range(ya, yb + (yb == pts[-1][0])):
                t = (y - ya) / n; l = round(a0 + (b0 - a0) * t); q = round(a1 + (b1 - a1) * min(1, t * 1.25))
                for x in range(l, q + 1):
                    if s.cells(x, y) and (on is None or s.g[y][x] in on): s.g[y][x] = c
    def lane(s, c, pts, on='.'):
        """the same from W to E: [(column, first row, last row)]"""
        for (xa, a0, a1), (xb, b0, b1) in zip(pts, pts[1:]):
            n = xb - xa
            for x in range(xa, xb + (xb == pts[-1][0])):
                t = (x - xa) / n; l = round(a0 + (b0 - a0) * t); q = round(a1 + (b1 - a1) * min(1, t * 1.3))
                for y in range(l, q + 1):
                    if s.cells(x, y) and s.g[y][x] in on: s.g[y][x] = c
    def wood(s, box, depth=None, side=None, c='T', seed=1, on='.', gaps=0.0, first=0):
        """trees two by two in slid rows in box (x0, y0, x1, y1). side + depth (least, most): the wood leans on that side of the box and its other edge is ragged"""
        r = random.Random(seed); x0, y0, x1, y1 = box; k = 0; run = 0; d = 0; y = y0 + first
        cut = {}
        if side in ('up', 'down'):                                       # ragged from below or above: a depth for every column, in runs
            x = x0
            while x <= x1:
                n = r.choice([3, 4, 5, 7]); v = r.randint(*depth)
                for q in range(x, x + n): cut[q] = v
                x += n
        while y + 1 <= y1 + 1:
            if side in ('left', 'right'):
                if run <= 0: d = r.randint(*depth); run = r.choice([1, 1, 2])
                run -= 1
            a = x0 + (k % 2); b = x1
            if side == 'left': b = min(x1, x0 + d - 1)
            if side == 'right': a = max(x0, x1 - d + 1) ; a += (a + k) % 2
            x = a - (2 if a - 2 >= x0 - 1 and x0 == 0 and k % 2 else 0)
            while x + 1 <= b + (1 if x1 == s.w - 1 else 0):
                ok = True
                for v in ((x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)):
                    if s.cells(*v) and s.g[v[1]][v[0]] not in on: ok = False
                    if side == 'up' and cut.get(v[0], 0) and v[1] > y0 + cut[v[0]] - 1: ok = False
                    if side == 'down' and cut.get(v[0], 0) and v[1] < y1 - cut[v[0]] + 1: ok = False
                if ok and r.random() >= gaps:
                    for v in ((x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)):
                        if s.cells(*v): s.g[v[1]][v[0]] = c
                x += 2 if ok else 1
            y += 2; k += 1
    def loose(s, stamps, what, spots): stamps += [st(what, x, y) for x, y in spots]
    def rim(s, side, open_, solid='TWnCRKp', what='small boulder', stamps=None):
        """plugs what is left walkable in the edge row or column outside the openings [(from, to)]"""
        n = s.h if side in ('left', 'right') else s.w; done = []
        taken = {(q['x'], q['y']) for q in stamps or []}
        for i in range(n):
            if any(a <= i <= b for a, b in open_): continue
            x, y = {'left': (0, i), 'right': (s.w - 1, i), 'up': (i, 0), 'down': (i, s.h - 1)}[side]
            if s.g[y][x] not in solid and (x, y) not in taken: done.append((x, y)); stamps.append(st(what, x, y))
        return done
    def pool(s, land='o', c='O'):
        """pools c: only what is part of a block of 2x2 stays, and every pool keeps its land on all sides"""
        ok = {(x + i, y + k) for y in range(s.h - 1) for x in range(s.w - 1) if all(s.g[y + b][x + a] == c for a in (0, 1) for b in (0, 1)) for i in (0, 1) for k in (0, 1)}
        for y in range(s.h):
            for x in range(s.w):
                if s.g[y][x] == c and (x, y) not in ok: s.g[y][x] = land
        for x, y in ok:
            for i in (-1, 0, 1):
                for k in (-1, 0, 1):
                    if s.cells(x + i, y + k) and s.g[y + k][x + i] != c: s.g[y + k][x + i] = land
    def flat(s, shelves):
        """one level for the whole map, though cliffs are drawn on it: for a map whose borders lie at both ends of a climb (every border has the ground's own
        level). The rock still shuts. Write the floor's letter, not S, under a stair then, and give finish() the same shelves"""
        def inside(o, x, y):
            n = False
            for (a, b), (c, d) in zip(o, o[1:] + o[:1]):
                if a == c and x == a and min(b, d) <= y <= max(b, d) or b == d and y == b and min(a, c) <= x <= max(a, c): return True
                if a == c and min(b, d) <= y < max(b, d) and x < a: n = not n
            return n
        s.height = [[' ' if any(inside(o, x, y) and not all(inside(o, x + i, y + k) for i in (-1, 0, 1) for k in (-1, 0, 1)) for o in shelves) and s.g[y][x] not in 'd=' else '0'
                     for x in range(s.w)] for y in range(s.h)]
    def show(s):
        print('    ' + ''.join(str(x // 10) if x % 10 == 0 else ' ' for x in range(s.w)))
        for y, q in enumerate(s.g): print('%3d %s' % (y, ''.join(q)))
ATLAS = {}
def atlas(name):
    import json
    if not ATLAS: ATLAS.update({m['name']: m for m in json.load(open('tools/regions/HISUI/ground/atlas.json', encoding='utf8'))['maps']})
    return ATLAS.get(name) or next(m for m in ATLAS.values() if m['layout'].replace('_', '') == 'LAYOUT' + name.upper().replace('_', '').replace('HISUI', 'HISUI', 1))
def sizes(sheet):
    import glob, json
    for f in glob.glob('tools/mapkit/sheets/hisui_*.json'):
        if os.path.basename(f)[6:-5] == sheet[5:].lower():
            return {k: (len(v['ids'][0]), len(v['ids']), v.get('door') or (1, len(v['ids']) - 1)) for k, v in json.load(open(f, encoding='utf8'))['things'].items() if 'ids' in v}
    return {}
FLAT = ('damp hollow', 'fog', 'lotus', 'lily', 'reeds', 'pebbles', 'shadow', 'light', 'puddle', 'waterfall', 'floe', 'steam')
def finish(M, name, about, s, shelves=None, people=(), items=(), hidden=(), marks=None, areas=None, signs=(), kind='wild place', reasons=(), clear='qg,fcr;', plug='small boulder', moves=(), walls=None, extra=None, base='.', keep=(), grow='T', crowns='T'):
    """sizes, sheet and exits from the atlas; stamps take the grass away under them; the edge is shut outside the ways; says what the atlas asks for and is not here"""
    a = atlas(name); assert [M.w, M.h] == list(a['size']), (name, M.w, M.h, a['size'])
    big = sizes(a['sheet'][1]); ex = [{'side': j['side'], 'from': j['from'], 'to': j['to']} for j in a['joins']]
    cover, flat = set(), set()
    for q in s:
        w, h, at = big.get(q['what'], (1, 1, (0, 0))); x, y = (q['x'], q['y']) if 'x' in q else (q['door'][0] - at[0], q['door'][1] - at[1])
        for v in range(y, y + h):
            for u in range(x, x + w):
                if not M.cells(u, v): print('  !', q['what'], 'hangs over the edge at', u, v); continue
                flat.add((u, v))
                if not any(f in q['what'] for f in FLAT) and q['what'] not in keep:
                    cover.add((u, v))
                    if M.g[v][u] in clear: M.g[v][u] = base
    if a['joins'] and plug:
        for side in ('left', 'right', 'up', 'down'):
            n = M.h if side in ('left', 'right') else M.w; open_ = [(e['from'], e['to']) for e in ex if e['side'] == side] + [(r['from'], r['to']) for r in a.get('rivers', []) if r['side'] == side]
            for i in range(n):
                x, y = {'left': (0, i), 'right': (M.w - 1, i), 'up': (i, 0), 'down': (i, M.h - 1)}[side]
                if any(p <= i <= q for p, q in open_) or (x, y) in cover or M.g[y][x] in 'TWnCRKpwVHI' + crowns: continue
                dx, dy = {'left': (1, 1), 'right': (-1, 1), 'up': (1, 1), 'down': (1, -1)}[side]
                four = [(x, y), (x + dx, y), (x, y + dy), (x + dx, y + dy)]
                near = {(p[0], p[1]) for g in (people, items, hidden, signs) for p in g} | {tuple(v) for v in (marks or {}).values()}
                if grow and all(M.cells(*c) and M.g[c[1]][c[0]] in base + ',f' and c not in cover and c not in flat and c not in near for c in four) and not any(p <= i + 1 <= q for p, q in open_):
                    for c in four: M.g[c[1]][c[0]] = grow
                    continue
                if M.g[y][x] in clear: M.g[y][x] = base
                s.append(st(plug, x, y)); cover.add((x, y))
    for y in range(1, M.h):                                               # a crown has its picture over plain ground only
        for x in range(M.w):
            if M.g[y][x] in crowns and M.g[y - 1][x] in clear.replace(',', '').replace('f', ''): M.g[y - 1][x] = base
    marks = marks or {}; areas = areas or {}
    miss = [z for z in a.get('spots', []) if z not in marks and z not in areas]
    doors = [d['door'] for d in a['doors'] if d['door'] not in [q.get('name') for q in s]]
    if miss or doors: print('  ! missing: spots', miss, 'doors', doors)
    plan = {'name': name, 'about': about, 'kind': kind}
    if moves: plan['moves'] = list(moves)
    plan['sheet'] = a['sheet']
    if walls is not None: plan['walls'] = walls
    if shelves: plan['shelves'] = shelves
    plan['stamps'] = s; plan['exits'] = ex
    if people: plan['people'] = [dict(x=p[0], y=p[1], who=p[2], faces=p[3]) for p in people]
    if items: plan['items'] = [dict(x=p[0], y=p[1], item=p[2]) for p in items]
    if hidden: plan['hidden'] = [dict(x=p[0], y=p[1], item=p[2]) for p in hidden]
    if signs: plan['signs'] = [dict(x=p[0], y=p[1], name=p[2]) for p in signs]
    if marks: plan['marks'] = marks
    if areas: plan['areas'] = areas
    if reasons: plan['reasons'] = [dict(what=p[0], why=p[1]) for p in reasons]
    plan.update(extra or {}); plan['plan'] = []
    if getattr(M, 'height', None): plan['height'] = [''.join(r) for r in M.height]
    M.save('tools/regions/HISUI/ground/plans/%s.json' % name, plan)
def twice(o, south, n=2):
    """an outline and the same one row shorter at its south edges, n in all: a face n rows high. south: the corners' rows that are south edges"""
    out = []
    for k in range(n): out.append([[x, y - k if y in south else y] for x, y in o])
    return out
