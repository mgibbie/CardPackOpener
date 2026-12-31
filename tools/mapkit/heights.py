"""How high every tile is.

One line of whole numbers serves ground and rock alike. Low ground is 0. A rock face is as high as the terrace it belongs to:
the lowest row of a cliff is 1, the row above it 2, and the ground on top of a cliff two rows deep is 2. A tile of rock is
drawn as an edge on every side where the neighbour's number is smaller, and that is all the layer has to know.

A plan may give numbers only for its ground (or none at all): `fill` then counts the rock in from its low side.
"""
import collections

N4 = {'n': (0, -1), 's': (0, 1), 'w': (-1, 0), 'e': (1, 0)}
DIAGONALS = {'tl': (-1, -1), 'tr': (1, -1), 'bl': (-1, 1), 'br': (1, 1)}
ROUND = list(N4.values()) + list(DIAGONALS.values())
VAGUE = 'Tn?S'   # letters that say nothing about the level of the ground around them
WAYS = 'SB'      # stairs and bridges: the two sides of them may lie at different levels


def fill(letters, given, rock, steps=2, vague=VAGUE, walls=False):
    """a full grid of numbers from one with gaps (None). Ground without a number takes the nearest ground's; rock without one
    counts in from the lowest ground it touches, up to the ground on its other side, or up to `steps` when it has none.
    walls: the rock goes on above the highest ground too, as in a cave, where every floor has a wall behind it."""
    h, w = len(letters), len(letters[0])
    out = [list(r) for r in given]
    inside = lambda x, y: 0 <= x < w and 0 <= y < h
    is_rock = lambda x, y: letters[y][x] in rock

    # ground first: spread from what is given, never through rock, stairs or a bridge; an area with no number at all is 0
    q = collections.deque((x, y) for y in range(h) for x in range(w) if out[y][x] is not None and not is_rock(x, y) and letters[y][x] not in vague)
    if not q:
        q = collections.deque((x, y) for y in range(h) for x in range(w) if out[y][x] is not None and not is_rock(x, y))

    def spread(q):
        while q:
            x, y = q.popleft()
            for a, b in N4.values():
                if inside(x + a, y + b) and out[y + b][x + a] is None and not is_rock(x + a, y + b) and letters[y + b][x + a] not in WAYS:
                    out[y + b][x + a] = out[y][x]
                    q.append((x + a, y + b))
    spread(q)
    for y in range(h):
        for x in range(w):
            if out[y][x] is None and not is_rock(x, y) and letters[y][x] not in WAYS:
                out[y][x] = 0
                spread(collections.deque([(x, y)]))

    # then each body of rock without numbers
    seen = set()
    for y0 in range(h):
        for x0 in range(w):
            if (x0, y0) in seen or not is_rock(x0, y0) or out[y0][x0] is not None:
                continue
            body, q = {(x0, y0)}, [(x0, y0)]
            while q:
                x, y = q.pop()
                for a, b in N4.values():
                    e = (x + a, y + b)
                    if e not in body and inside(*e) and is_rock(*e) and out[e[1]][e[0]] is None:
                        body.add(e)
                        q.append(e)
            seen |= body
            rim = {(x + a, y + b) for x, y in body for a, b in ROUND if inside(x + a, y + b) and out[y + b][x + a] is not None} - body
            plain = {(x, y) for x, y in rim if letters[y][x] not in vague} or rim
            if not plain:
                low, top = 0, steps
                plain = set()
            else:
                low = min(out[y][x] for x, y in plain)
                top = max(out[y][x] for x, y in plain)
                if top == low:
                    top = low + steps
            high = {(x, y): low for x, y in plain if out[y][x] == low}
            q = collections.deque(high)
            while q:
                x, y = q.popleft()
                for a, b in ROUND:
                    e = (x + a, y + b)
                    if e in body and e not in high:
                        high[e] = min(top, high[x, y] + 1)
                        q.append(e)
            if walls and plain:
                high = _walls(body, {(x, y): out[y][x] for x, y in plain}, max(out[y][x] for x, y in plain) + steps)
            for x, y in body:
                out[y][x] = high.get((x, y), top)

    # stairs are as high as the rock beside them, so the face runs on without an edge; a bridge as high as its lower end
    todo = [(x, y) for y in range(h) for x in range(w) if out[y][x] is None]
    for x, y in todo:
        for dx in (-1, 1):
            a = x + dx
            while inside(a, y) and letters[y][a] == 'S':
                a += dx
            if letters[y][x] == 'S' and inside(a, y) and is_rock(a, y):
                out[y][x] = max(out[y][x] or 0, out[y][a])
    while any(out[y][x] is None for x, y in todo):
        for x, y in todo:
            near = [out[y + b][x + a] for a, b in N4.values() if inside(x + a, y + b) and out[y + b][x + a] is not None]
            if out[y][x] is None and near:
                out[y][x] = min(near)
        if all(v is None for r in out for v in r):
            return [[0] * w for _ in range(h)]
    return out


def _walls(body, ground, top):
    """each step into the rock is one higher, counted from every ground it touches; the lowest count holds"""
    high = dict(ground)
    by_level = collections.defaultdict(list)
    for p, v in ground.items():
        by_level[v].append(p)
    v = min(by_level)
    while v < top and v <= max(by_level):
        for x, y in by_level[v]:
            if high[x, y] != v:
                continue
            for a, b in ROUND:
                e = (x + a, y + b)
                if e in body and high.get(e, top + 1) > v + 1:
                    high[e] = v + 1
                    by_level[v + 1].append(e)
        v += 1
    return {p: high.get(p, top) for p in body}


def lower_sides(rule):
    """{tile: (sides that are lower, corners that are lower)} for a sheet's rock. A tile that is drawn for two different
    reasons says nothing and is left out."""
    spec, out = rule['rock'], {}

    def say(tile, sides, corners=()):
        out.setdefault(tile, set()).add((frozenset(sides), frozenset(corners)))

    def nine(ids):
        for k, i in enumerate(ids):
            row, col = divmod(k, 3)
            sides = {('n', None, 's')[row], ('w', None, 'e')[col]} - {None}
            if sides and i != spec['flat']:
                say(i, sides)
    nine(spec['outer'])
    nine(spec['inner'])
    for ids in spec.get('against', {}).values():
        nine(ids)
    for i in spec.get('tall', {}).values():
        say(i, {'s'})
    for k, i in spec.get('joint', {}).items():
        say(i, (), {k})
    for i in (spec['flat'], *spec.get('loose', ())):
        out[i] = {(frozenset(), frozenset())}
    return {i: next(iter(ways)) for i, ways in out.items() if len(ways) == 1}


def solve(letters, tiles, sheet):
    """Reads the numbers back from a real map's rock: every edge says which neighbours are lower and which are not.
    The smallest numbers that satisfy it all are found by longest path. Real maps contradict themselves in places (a loop with
    a step in it): there the statements about corners are dropped, and what still contradicts itself is taken for level."""
    h, w = len(letters), len(letters[0])
    rock = sheet.rocks
    sides = {}
    for c in rock:
        sides.update(lower_sides(sheet.letters[c]))
    says = []      # (a, b, step, 3 when it is about a corner): b is at least a + step
    for y in range(h):
        for x in range(w):
            if letters[y][x] not in rock:
                continue
            known = sides.get(tiles[y][x])
            if known is None:
                continue
            flat = not known[0] and not known[1]
            for k, (a, b) in list(N4.items()) + list(DIAGONALS.items()):
                e = (x + a, y + b)
                if not (0 <= e[0] < w and 0 <= e[1] < h) or letters[e[1]][e[0]] in '?S':
                    continue
                if k in known[0] or k in known[1]:
                    says.append((e, (x, y), 1, 0))
                elif k in N4 or flat:
                    says.append(((x, y), e, 0, 0 if k in N4 else 3))
    for weak in (3, 0):
        after = collections.defaultdict(list)
        for a, b, step, _ in says:
            after[a].append((b, step))
        group = _loops(after)
        broken = {group[a] for a, b, step, _ in says if step and group[a] == group[b]}
        if not broken or not weak:
            break
        says = [s for s in says if s[3] < weak or group[s[0]] not in broken or group[s[0]] != group[s[1]]]
    into, links = collections.Counter(), collections.defaultdict(list)
    for a, b, step, _ in says:
        if group[a] != group[b]:
            links[group[a]].append((group[b], step))
            into[group[b]] += 1
    high = collections.Counter()
    q = collections.deque(g for g in set(group.values()) if not into[g])
    while q:
        g = q.popleft()
        for o, step in links[g]:
            high[o] = max(high[o], high[g] + step)
            into[o] -= 1
            if not into[o]:
                q.append(o)
    return [[high[group[x, y]] if (x, y) in group else None for x in range(w)] for y in range(h)]


def _loops(after):
    """each node's group: nodes that can reach each other share one (Tarjan, without recursion)"""
    nodes = set(after) | {b for l in after.values() for b, _ in l}
    index, low, on, stack, group = {}, {}, set(), [], {}
    for root in nodes:
        if root in index:
            continue
        work = [(root, iter(after.get(root, ())))]
        index[root] = low[root] = len(index)
        stack.append(root)
        on.add(root)
        while work:
            a, it = work[-1]
            for b, _ in it:
                if b not in index:
                    index[b] = low[b] = len(index)
                    stack.append(b)
                    on.add(b)
                    work.append((b, iter(after.get(b, ()))))
                    break
                if b in on:
                    low[a] = min(low[a], index[b])
            else:
                work.pop()
                if work:
                    low[work[-1][0]] = min(low[work[-1][0]], low[a])
                if low[a] == index[a]:
                    while True:
                        b = stack.pop()
                        on.discard(b)
                        group[b] = a
                        if b == a:
                            break
    return group
