# more painting on top of draw.py, for open land: ragged patches, rivers, roads and woods. Every edge steps by a seed, so a map can be laid again and again.
import os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from draw import Map as Base, st
class Land(Base):
    def trees(s, c, d, on='.'):
        """as in draw.py, silent, and every tree is remembered: finish() fells those that stand where a stamp, a person or a mark goes"""
        s.planted = getattr(s, 'planted', [])
        for y, xs in d.items():
            for x in xs:
                q = [(a, b) for a in (x, x + 1) for b in (y, y + 1) if s.cells(a, b)]
                if not q or any(s.g[b][a] not in on for a, b in q): continue
                s.planted.append({v: s.g[v[1]][v[0]] for v in q})
                for a, b in q: s.g[b][a] = c
    def fringe(s, name, c='T', seed=1, on='.,', second=.35, sides=('up', 'down', 'left', 'right')):
        """trees along every edge outside the ways of the atlas, every other row or column slid, here and there a second one behind"""
        a = atlas(name); r = random.Random(seed); c = c if len(c) > 1 else c * 2
        for side in sides:
            ways = [(j['from'], j['to']) for j in a['joins'] + (a.get('rivers') or []) if j['side'] == side]; n = s.h if side in ('left', 'right') else s.w
            k = 0; i = 0
            while i < n:
                if any(p <= i + 1 and i <= q for p, q in ways): i += 1; continue
                for deep in (0, 2):
                    if deep and r.random() > second: break
                    off = deep
                    x, y = {'left': (off, i), 'right': (s.w - 2 - off, i), 'up': (i, off), 'down': (i, s.h - 2 - off)}[side]
                    s.trees(r.choice(c), {y: [x]}, on)
                i += 2; k += 1
    def scatter(s, c, n, seed=1, on='.', box=None, room=1):
        """n lone trees on free ground, each with room for a walker on all sides"""
        r = random.Random(seed); x0, y0, x1, y1 = box or (2, 2, s.w - 3, s.h - 3); done = 0
        for _ in range(n * 60):
            if done == n: break
            x, y = r.randint(x0, x1 - 1), r.randint(y0, y1 - 1)
            if all(s.cells(a, b) and s.g[b][a] in on for a in range(x - room, x + 2 + room) for b in range(y - room, y + 2 + room)): s.trees(r.choice(c), {y: [x]}, on); done += 1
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
        """plugs what is left walkable in the edge row or column outside the openings [(from, to)]. For a hole of one to four squares only:
        a longer stretch is shut by trees, deep water, a cliff or stones of mixed size, or it looks like a dotted line (ransei_ground_test fails on five in a row)"""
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
    def shore(s, side, pts, sand=4, shallow=2, seed=1, on=None, land='b', sea='w', foam='~'):
        """the sea on one side: pts [(row or column along the shore, where the foam begins)], counted from the land. sand: how wide the beach before it is"""
        r = random.Random(seed); hold = 0; j = 0; n = s.h if side in ('left', 'right') else s.w; m = s.w if side in ('left', 'right') else s.h
        for (a, u), (b, v) in zip(pts, pts[1:]):
            for i in range(a, b + (b == pts[-1][0])):
                if hold <= 0: j = r.choice([0, 0, 1]); hold = r.choice([2, 3, 3, 4])
                hold -= 1; at = round(u + (v - u) * (i - a) / (b - a)) + j
                for k in range(at - sand, m):
                    x, y = (k, i) if side in ('left', 'right') else (i, k)
                    if side in ('left', 'up'): x, y = (m - 1 - k, i) if side == 'left' else (i, m - 1 - k)
                    if s.cells(x, y) and (on is None or s.g[y][x] in on): s.g[y][x] = land if k < at else foam if k < at + shallow else sea
    def thicket(s, c='T', on='.'):
        """a wood that was carved as a mask of c: whole trees two by two in slid rows take its place, what is too narrow for a tree becomes ground"""
        mask = {(x, y) for y in range(s.h) for x in range(s.w) if s.g[y][x] == c}
        for x, y in mask: s.g[y][x] = on[0]
        for k, y in enumerate(range(0, s.h, 2)):
            x = -(k % 2)
            while x < s.w:
                if all(not s.cells(a, b) or (a, b) in mask for a in (x, x + 1) for b in (y, y + 1)): s.trees(c, {y: [x]}, on); x += 2
                else: x += 1
    def limb(s, c, pts, on=None, seed=1):
        """a bar, a spit, a finger: discs along [(x, y, half width)], the rim a little uneven"""
        r = random.Random(seed)
        for (x0, y0, a), (x1, y1, b) in zip(pts, pts[1:]):
            n = max(1, int(max(abs(x1 - x0), abs(y1 - y0)) / 2)); 
            for i in range(n + 1):
                k = i / n; cx, cy, q = x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, a + (b - a) * k + r.choice([0, 0, .5])
                for y in range(int(cy - q) - 1, int(cy + q) + 2):
                    for x in range(int(cx - q) - 1, int(cx + q) + 2):
                        if s.cells(x, y) and (x - cx) ** 2 + (y - cy) ** 2 <= q * q + .3 and (on is None or s.g[y][x] in on): s.g[y][x] = c
    def surf(s, n=2, seed=1, land='b.;,gmd', sea='w', foam='~'):
        """shallows n cells wide, here and there one more, round all land that lies in the sea; notches and teeth of one cell in the shore are evened first"""
        r = random.Random(seed)
        for _ in range(3):
            for y in range(s.h):
                for x in range(s.w):
                    q = [s.g[v][u] in land if s.cells(u, v) else None for u, v in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))]
                    if s.g[y][x] == sea and (q[0] and q[1] or q[2] and q[3]): s.g[y][x] = next(s.g[v][u] for u, v in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)) if s.cells(u, v) and s.g[v][u] in land)
                    elif s.g[y][x] in land and (q[0] is False and q[1] is False or q[2] is False and q[3] is False): s.g[y][x] = sea
        old = [list(a) for a in s.g]; more = {(i, j): r.choice([0, 0, 1]) for i in range(s.w // 4 + 1) for j in range(s.h // 4 + 1)}
        for y in range(s.h):
            for x in range(s.w):
                if old[y][x] != sea: continue
                k = n + more[x // 4, y // 4]
                if any(s.cells(u, v) and old[v][u] in land for v in range(y - k, y + k + 1) for u in range(x - k, x + k + 1) if abs(u - x) + abs(v - y) <= k + 1): s.g[y][x] = foam
    def cave(s, floor='.', rock='C', wall='W', more='mpKS'):
        """the walls of a cave whose floor is carved out of the rock: two rows of wall over every floor, no rock thinner than the wall needs; gives the heights"""
        ground = floor + more
        for _ in range(4):
            for y in range(s.h):
                for x in range(s.w):
                    if s.g[y][x] == rock and y and s.g[y - 1][x] in ground and any(s.cells(x, y + k) and s.g[y + k][x] in ground for k in (1, 2, 3)): s.g[y][x] = floor
                    elif s.g[y][x] == rock and s.cells(x - 1, y) and s.cells(x + 1, y) and s.g[y][x - 1] in ground and s.g[y][x + 1] in ground: s.g[y][x] = floor
        for y in range(s.h):
            for x in range(s.w):
                if s.g[y][x] in ground:
                    for k in (1, 2):
                        if s.cells(x, y - k) and s.g[y - k][x] == rock: s.g[y - k][x] = wall
                        elif s.cells(x, y - k) and s.g[y - k][x] in ground: break
        return [''.join('0' if c in floor + 'p' else '2' if c == 'm' else ' ' for c in r) for r in s.g]
    def high(s, o, n=5, skip=(), foam=None, sea='w'):
        """a shelf whose south faces are n rows high, in the letters `C c K k`; skip: the y of south edges beyond the map. foam: the list of stamps that gets the
        foam at the foot. Gives the outlines for shelves="""
        sh = faces(o, n); rock = rims(sh, s.w, s.h)
        for x, y in rock: s.g[y][x] = 'C'
        for p, q in zip(o, o[1:] + o[:1]):
            if p[1] != q[1] or p[1] in skip or p in sh[1] and q in sh[1]: continue
            a, b = sorted((p[0], q[0])); y = p[1]
            for v in range(y - n + 1, y + 1):
                for x in range(a, b + 1):
                    if s.cells(x, v): s.g[v][x] = ('c' if x in (a, b) else 'C') if v == y - n + 1 else 'k' if v == y and x in (a, b) else 'K'
            if foam is not None:
                x = max(a, 0)
                while x + 1 <= min(b, s.w - 1):
                    if s.cells(x, y + 1) and s.g[y + 1][x] == sea == s.g[y + 1][x + 1]: foam.append(st('foam at the foot of a high face', x, y + 1)); x += 2
                    else: x += 1
        return sh
    def wall(s, o, n=4, c='K'):
        """a shelf with a face n rows high in one letter, for sheets whose high walls are drawn by the digits of `height` (the glacier): give finish() extra=M.tall(all of them)"""
        sh = faces(o, n)
        for x, y in rims(sh, s.w, s.h): s.g[y][x] = c
        return sh
    def inner(s, o, c='.', on='w'):
        """the ground on top of a shelf"""
        n = [[x, y] for x, y in o]
        for y in range(s.h):
            for x in range(s.w):
                k = False
                for (a, b), (d, e) in zip(n, n[1:] + n[:1]):
                    if a == d and min(b, e) <= y < max(b, e) and x < a: k = not k
                if k and s.g[y][x] in on: s.g[y][x] = c
    def far(s, c, cx, cy, rx, ry, seed=1, on='w', off=2, power=2.3):
        """a patch of c on open `on` alone, that keeps `off` cells away from all else: the dark deep, weed"""
        t = Land(s.w, s.h, '-'); t.blob('#', cx, cy, rx, ry, seed, '-', power)
        ok = [(x, y) for y in range(s.h) for x in range(s.w) if t.g[y][x] == '#' and all(s.g[v][u] in on + c for v in range(y - off, y + off + 1) for u in range(x - off, x + off + 1) if s.cells(u, v))]
        for x, y in ok: s.g[y][x] = c
    def tall(s, shelves, gaps=()):
        """for extra=: cliffs drawn at their true height, and yet one level for all ground, so that borders fit. gaps: [(x0, y0, x1, y1)] where a shelf runs
        down to the shore and has no rock"""
        deep = [[0] * s.w for _ in range(s.h)]
        for o in shelves:
            top = [['-'] * s.w for _ in range(s.h)]; t = Land(s.w, s.h, '-'); t.inner(o, '#', '-')
            for x, y in rims([o], s.w, s.h): t.g[y][x] = '#'
            for y in range(s.h):
                for x in range(s.w): deep[y][x] += t.g[y][x] == '#'
        most = max(map(max, deep))
        for a, b, c, d in gaps:
            for y in range(b, d + 1):
                for x in range(a, c + 1):
                    if s.g[y][x] not in 'w~': deep[y][x] = most
        runs = []
        for y in range(s.h):
            x = 0
            while x < s.w:
                e = x
                while e < s.w and (s.g[y][e] in 'w~p') == (s.g[y][x] in 'w~p'): e += 1
                if s.g[y][x] not in 'w~p': runs.append([x, y, e - 1, y, 3])
                x = e
        for a, b, c, d in gaps: runs += [[x, y, x, y, 0] for y in range(b, d + 1) for x in range(a, c + 1) if s.g[y][x] not in 'w~p']     # a tile between two levels, as stairs are
        return {'height': [''.join('%x' % v for v in deep[y]) for y in range(s.h)], 'levels': runs}
    def flat(s, shelves, on=''):
        """one level for the whole map, though cliffs are drawn on it: for a map whose borders lie at both ends of a climb (every border has the ground's own
        level). The rock still shuts. Write the floor's letter, not S, under a stair then, and give finish() the same shelves"""
        rock = rims(shelves, s.w, s.h)
        s.height = [[' ' if (x, y) in rock and s.g[y][x] not in 'dS=' + on else '0'
                     for x in range(s.w)] for y in range(s.h)]
    def show(s):
        print('    ' + ''.join(str(x // 10) if x % 10 == 0 else ' ' for x in range(s.w)))
        for y, q in enumerate(s.g): print('%3d %s' % (y, ''.join(q)))
def rims(shelves, w, h):
    """the cells where shelves have their rock"""
    def inside(o, x, y):
        n = False
        for (a, b), (c, d) in zip(o, o[1:] + o[:1]):
            if a == c and x == a and min(b, d) <= y <= max(b, d) or b == d and y == b and min(a, c) <= x <= max(a, c): return True
            if a == c and min(b, d) <= y < max(b, d) and x < a: n = not n
        return n
    return {(x, y) for o in shelves or [] for y in range(h) for x in range(w) if inside(o, x, y) and not all(inside(o, x + i, y + k) for i in (-1, 0, 1) for k in (-1, 0, 1))}
def faces(o, n=2):
    """a shelf with a face n rows high: the outline n times, its south edges one row further up each time. South edges are found by themselves"""
    def inside(x, y):
        k = False
        for (a, b), (c, d) in zip(o, o[1:] + o[:1]):
            if a == c and min(b, d) <= y < max(b, d) and x < a: k = not k
        return k
    south = set()
    for p, q in zip(o, o[1:] + o[:1]):
        if p[1] == q[1] and inside((p[0] + q[0]) / 2 + .01, p[1] - .5) and not inside((p[0] + q[0]) / 2 + .01, p[1] + .5): south |= {tuple(p), tuple(q)}
    return [[[x, y - k if (x, y) in south else y] for x, y in o] for k in range(n)]
ATLAS = {}
WAITING = {}                                                            # ways into land that has no maps yet: kept open like an exit
def atlas(name):
    import json
    if not ATLAS:
        for w in json.load(open('tools/regions/RANSEI/ground/atlas.json', encoding='utf8'))['waiting']: WAITING.setdefault(w['map'], []).append(w)
        ATLAS.update({m['name']: m for m in json.load(open('tools/regions/RANSEI/ground/atlas.json', encoding='utf8'))['maps']})
    return ATLAS.get(name) or next(m for m in ATLAS.values() if m['layout'].replace('_', '') == 'LAYOUT' + name.upper().replace('_', ''))
def sizes(sheet):
    import glob, json
    for f in glob.glob('tools/mapkit/sheets/ransei_*.json'):
        if os.path.basename(f)[7:-5].replace('_', '') == sheet[6:].lower():
            return {k: (len(v['ids'][0]), len(v['ids']), v.get('door') or (1, len(v['ids']) - 1)) for k, v in json.load(open(f, encoding='utf8'))['things'].items() if 'ids' in v}
    return {}
FLAT = ('damp hollow', 'fog', 'lotus', 'lily', 'reeds', 'pebbles', 'shadow', 'light', 'puddle', 'waterfall', 'floe', 'steam')
YARD = ('house', 'small house', 'shop', 'farm', 'hut', 'chain lift')


def finish(M, name, about, s, shelves=None, people=(), items=(), hidden=(), marks=None, areas=None, signs=(), kind='wild place', reasons=(), clear='qg,fcr;', plug='small boulder', moves=(), walls=None, extra=None, base='.', keep=(), grow='T', crowns='T', loose=()):
    """sizes, sheet and exits from the atlas; stamps take the grass away under them; the edge is shut outside the ways; says what the atlas asks for and is not here.
    loose: [(side, from, to)] stretches of the edge that nobody can reach, on a cliff for one: no boulders there"""
    a = atlas(name); assert [M.w, M.h] == list(a['size']), (name, M.w, M.h, a['size'])
    big = sizes(a['sheet'][1]); ex = [{'side': j['side'], 'from': j['from'], 'to': j['to']} for j in a['joins']]
    auto = base == 'auto'; base = '.' if auto else base
    def under(x, y):          # 'auto': the ground that lies most around a cell, so no lawn shows under a palm on the sand
        if not auto: return base
        for r in (1, 2, 3, 5):
            c = [M.g[v][u] for v in range(y - r, y + r + 1) for u in range(x - r, x + r + 1) if M.cells(u, v) and M.g[v][u] in '.gbmdqr' and M.g[v][u] not in clear]
            if c: return max(sorted(set(c)), key=c.count)
        return base
    for x, y in [(x, y) for y in range(M.h) for x in range(M.w) if M.g[y][x] == ';' and any(M.cells(u, v) and M.g[v][u] in '~wo' for v in (y - 1, y, y + 1) for u in (x - 1, x, x + 1))]: M.g[y][x] = 'b'
    for q in s:               # a house brings its own lawn: on rock, sand or slabs it gets a yard, one tile all round, so the ground ends in its rim and not in a ruled line
        if q['what'] in YARD and 'x' in q:
            w, h, _ = big.get(q['what'], (1, 1, (0, 0)))
            if base != '.': continue
            x0, y0, x1, y1 = q['x'], q['y'], q['x'] + w, q['y'] + h
            for v in range(y0 - 1, y1):
                for u in range(x0 - 1, x1 + 1):
                    if M.cells(u, v) and M.g[v][u] in 'mbka': M.g[v][u] = '.'
            for side, dx, dy in (([(x0 - 1, v) for v in range(y0, y1)], -1, 0), ([(x1, v) for v in range(y0, y1)], 1, 0), ([(u, y0 - 1) for u in range(x0, x1)], 0, -1)):
                road = [(u, v) for u, v in side if M.cells(u, v) and M.g[v][u] == 'd']          # a road beside it gives way along the whole side or not at all, and stays two wide
                if len(road) == len(side) and all(M.cells(u + dx * k, v + dy * k) and M.g[v + dy * k][u + dx * k] == 'd' for u, v in road for k in (1, 2)):
                    for u, v in road: M.g[v][u] = '.'
    for q in s:               # and a keep stands on sand: what of its court is lawn gets sand beside its roofs
        if q['what'] == 'castle' and 'x' in q:
            w, h, _ = big['castle']
            for v in range(q['y'] - 1, q['y'] + h):
                for u in range(q['x'] - 1, q['x'] + w + 1):
                    if 0 < u < M.w - 1 and 0 < v < M.h - 1 and M.g[v][u] in '.,f': M.g[v][u] = 'b'
    cover, flat = set(), set()
    for q in list(s):         # what stands in the open sea stands in nothing else: not in shallows, not in the deep
        if 'reef in the surf' in q['what'] or 'needle of rock in the sea' in q['what']:
            w, h, _ = big.get(q['what'], (1, 1, (0, 0)))
            if any(not M.cells(u, v) or M.g[v][u] != 'w' for v in range(q['y'], q['y'] + h) for u in range(q['x'], q['x'] + w)): s.remove(q)
    if a.get('flyAt'):
        marks = {**(marks or {}), 'fly-landing': list(marks[a['flyAt']]) if isinstance(a['flyAt'], str) else a['flyAt']}
    need = {(p[0] + i, p[1]) for g in (people, items, hidden, signs) for p in g for i in (0,)} | {tuple(v[:2]) for v in (marks or {}).values()}
    for e in ex: need |= {{'left': (0, i), 'right': (M.w - 1, i), 'up': (i, 0), 'down': (i, M.h - 1)}[e['side']] for i in range(e['from'], e['to'] + 1)}
    for q in s:
        w, h, at = big.get(q['what'], (1, 1, (0, 0))); x, y = (q['x'], q['y']) if 'x' in q else (q['door'][0] - at[0], q['door'][1] - at[1])
        need |= {(u, v) for v in range(y, y + h) for u in range(x, x + w)}
        if 'door' in q: need.add((q['door'][0], q['door'][1] + 1))
    need |= rims(shelves, M.w, M.h)
    for one in getattr(M, 'planted', []):
        if need & set(one) and all(M.g[v][u] in crowns for u, v in one):
            for (u, v), c in one.items(): M.g[v][u] = c
    for q in s:
        w, h, at = big.get(q['what'], (1, 1, (0, 0))); x, y = (q['x'], q['y']) if 'x' in q else (q['door'][0] - at[0], q['door'][1] - at[1])
        for v in range(y, y + h):
            for u in range(x, x + w):
                if not M.cells(u, v): print('  !', q['what'], 'hangs over the edge at', u, v); continue
                flat.add((u, v))
                if not any(f in q['what'] for f in FLAT) and q['what'] not in keep:
                    cover.add((u, v))
                    if M.g[v][u] in clear: M.g[v][u] = under(u, v)
    if a['joins'] and plug:
        for side in ('left', 'right', 'up', 'down'):
            n = M.h if side in ('left', 'right') else M.w; open_ = [(e['from'], e['to']) for e in ex + WAITING.get(name, []) if e['side'] == side] + [(p, q) for v, p, q in loose if v == side] + [(r['from'], r['to']) for r in a.get('rivers', []) if r['side'] == side]
            for i in range(n):
                x, y = {'left': (0, i), 'right': (M.w - 1, i), 'up': (i, 0), 'down': (i, M.h - 1)}[side]
                if any(p <= i <= q for p, q in open_) or (x, y) in cover or M.g[y][x] in 'TWnCRKpwVHIlDBhO' + crowns: continue
                dx, dy = {'left': (1, 1), 'right': (-1, 1), 'up': (1, 1), 'down': (1, -1)}[side]
                four = [(x, y), (x + dx, y), (x, y + dy), (x + dx, y + dy)]
                near = {(p[0], p[1]) for g in (people, items, hidden, signs) for p in g} | {tuple(v) for v in (marks or {}).values()}
                if grow and all(M.cells(*c) and M.g[c[1]][c[0]] in base + ',f' and c not in cover and c not in flat and c not in near for c in four) and not any(p <= i + 1 <= q for p, q in open_):
                    for c in four: M.g[c[1]][c[0]] = grow
                    continue
                if M.g[y][x] in clear: M.g[y][x] = under(x, y)
                s.append(st('bush' if plug == 'small boulder' and 'bush' in big and M.g[y][x] in '.,f' else plug, x, y)); cover.add((x, y))
    # five small boulders in a row along an edge are a dotted line: every third pair becomes one that is two by two
    if 'boulder' in big and big['boulder'][:2] == (2, 2):
        small = {(q['x'], q['y']): q for q in s if q['what'] == 'small boulder' and 'x' in q}
        taken = {tuple(v[:2]) for v in (marks or {}).values()} | {(p[0], p[1]) for g in (people, items, hidden, signs) for p in g}
        for side, n in (('left', M.h), ('right', M.h), ('up', M.w), ('down', M.w)):
            at = lambda i, d=0: {'left': (d, i), 'right': (M.w - 1 - d, i), 'up': (i, d), 'down': (i, M.h - 1 - d)}[side]
            run = []
            for i in range(n + 1):
                if i < n and at(i) in small: run.append(i); continue
                if len(run) > 4:
                    for k in range(1, len(run) - 1, 4):
                        four = [at(run[k]), at(run[k + 1]), at(run[k], 1), at(run[k + 1], 1)]
                        if all(c not in cover and c not in taken and M.g[c[1]][c[0]] in '.,fdbs#' for c in four[2:]):
                            for c in four[:2]: s.remove(small.pop(c))
                            s.append(st('boulder', min(c[0] for c in four), min(c[1] for c in four))); cover.update(four)
                run = []
    for y in range(1, M.h):                                               # a crown has its picture over plain ground only
        for x in range(M.w):
            if M.g[y][x] in crowns and M.g[y - 1][x] in clear.replace(',', '').replace('f', ''): M.g[y - 1][x] = under(x, y - 1)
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
    M.save('tools/regions/RANSEI/ground/plans/%s.json' % name, plan)
def twice(o, south, n=2):
    """an outline and the same one row shorter at its south edges, n in all: a face n rows high. south: the corners' rows that are south edges"""
    out = []
    for k in range(n): out.append([[x, y - k if y in south else y] for x, y in o])
    return out
