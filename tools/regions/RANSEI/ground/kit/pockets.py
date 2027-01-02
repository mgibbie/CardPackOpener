"""What no other tool says: floor nobody can reach, and marks that lie on a solid tile.
  python -B tools/regions/RANSEI/ground/kit/pockets.py [RanseiName ...]     (from the root of the worktree; without a name every map laid)
It fills each laid layout by its collision bits from the doors, the open borders and the ledges (a ledge is taken as walkable, water as shut).
A pocket on a hill nobody climbs is meant so; a pocket between crates or beside a desk is a fault. A mark on a solid thing is right for a bed or a
board one reads from the tile before it; it must then have a free, reached tile beside it, else the line says NOBODY GETS THERE."""
import glob, json, os, sys
D = 'tools/regions/RANSEI/ground/'
A = json.load(open(D + 'atlas.json', encoding='utf8'))['maps']; done = set()
B = json.load(open(D + 'tile_behaviours.json', encoding='utf8'))['sets']
def beh(name):
    r = next((v for k, v in B.items() if k.endswith(' ' + name)), {}); out = {}
    for k, v in r.items():
        if k == 'tiles': continue
        for p in v.split():
            a, _, b = p.partition('-')
            for t in range(int(a), int(b or a) + 1): out[t] = int(k, 16)
    return out
LEDGE = range(0x38, 0x40)
for m in A:
    f = D + 'layouts/' + m['layout']
    if m['layout'] in done or not os.path.exists(f + '.json') or sys.argv[1:] and m['name'] not in sys.argv[1:]: continue
    done.add(m['layout']); L = json.load(open(f + '.json')); P = json.load(open(f + '.spots.json', encoding='utf8')); w, h, M = L['width'], L['height'], L['map']
    one, two = beh(L['primary_tileset']), beh(L['secondary_tileset'])
    def b(x, y): t = M[y][x] & 1023; return one.get(t, 0) if t < 512 else two.get(t - 512, 0)
    wet = lambda x, y: 0x10 <= b(x, y) <= 0x19 and b(x, y) not in (0x16, 0x17)
    free = [[b(x, y) in LEDGE or not (M[y][x] >> 10 & 3) and not wet(x, y) for x in range(w)] for y in range(h)]
    q = [tuple(p) for d in P['doors'].values() for p in d['at']]
    for j in m.get('joins') or []:
        for i in range(j['from'], j['to'] + 1): q.append({'up': (i, 0), 'down': (i, h - 1), 'left': (0, i), 'right': (w - 1, i)}[j['side']])
    q = [p for p in q if 0 <= p[0] < w and 0 <= p[1] < h and (free[p[1]][p[0]] or any(p in map(tuple, d['at']) for d in P['doors'].values()))]; got = set(q)
    while q:
        x, y = q.pop()
        for u, v in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
            if 0 <= u < w and 0 <= v < h and (u, v) not in got and free[v][u]: got.add((u, v)); q.append((u, v))
    left = {(x, y) for y in range(h) for x in range(w) if free[y][x]} - got; pk = []
    while left:
        q = [left.pop()]; c = list(q)
        while q:
            x, y = q.pop()
            for n in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
                if n in left: left.discard(n); q.append(n); c.append(n)
        pk.append(sorted(c, key=lambda p: (p[1], p[0])))
    rim = lambda c: any(x in (0, w - 1) or y in (0, h - 1) for x, y in c)
    say = [f"{len(c)} at {c[0][0]},{c[0][1]}{' (runs off the map)' if rim(c) else ''}" for c in sorted(pk, key=len, reverse=True)]
    marks = [(n, p) for n, p in P['spots'].items() if tuple(p) not in got]
    solid = [f"{n} {p[0]},{p[1]}{'' if any((p[0]+u, p[1]+v) in got for u, v in ((1,0),(-1,0),(0,1),(0,-1))) else ' NOBODY GETS THERE'}" for n, p in marks]
    print(m['name'], '| pockets:', '; '.join(say) or 'none', '| marks off the walk:', '; '.join(solid) or 'none')
