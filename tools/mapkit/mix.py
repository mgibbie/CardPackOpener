"""What stands on whatever ground is there: a palm half over the path, a lamp beside the kerb, a kerb on sand.

A tile of a stamp is drawn with one ground under it, and so is the edge of a paving. A sheet that says which corners of its tiles are bare
("bare": {tile: [the corners, 1 2 4 8 for the four from top left to bottom right, then the grounds it is drawn on]}) may hold the same tile
over other grounds: "mix": {tile: {ground: tile, or "a,b,c,d", a ground for each corner and 0 for what is there: tile}}.

`settle` lays the plan's own ground under such stamps and takes the tile that fits it; a treetop goes over any ground the same way. The
edge of a letter that ends against another one lies over that other ground, when the other letter "joins" it and it does not join the
other: `s` joins `e`, so the sand goes on up to the earth, and the earth's worn rim lies on the sand. Sheets without "bare" are laid as ever.
"""
import lay as laying

CORNERS = ((0, -1, -1), (1, 1, -1), (2, -1, 1), (3, 1, 1))
EDGED = ('blob', 'mask', 'rock')


def settle(plan, board, ids, near):
    """puts the fitting tiles into `ids`; returns [(x, y, tile, its ground)] of those the sheet does not have"""
    bare, mix = plan.sheet.bare, plan.sheet.mix
    if not bare:
        return []
    see = {at: tile for at, tile in plan.fixed.items() if tile in bare}
    letters = [[plan.under.get((x, y), c) if (x, y) in see else c for x, c in enumerate(row)] for y, row in enumerate(plan.letters)]
    rest = {at: tile for at, tile in plan.fixed.items() if at not in see}
    base = laying.Board(plan.sheet, letters, plan.high, rest, plan.under)
    ground = laying.lay(base, near)
    # the bare corner of a house's wall is wall to the ground round it: else its kerb would go on for a tile under each end of the house
    wall = {(x, y): t for (x, y), t in see.items() if (x - 1, y) in rest or (x + 1, y) in rest}
    walled, built = base, ground
    if wall:
        built = [['?' if (x, y) in wall else c for x, c in enumerate(row)] for y, row in enumerate(letters)]
        walled = laying.Board(plan.sheet, built, plan.high, {**rest, **wall}, plan.under)
        built = laying.lay(walled, near)
    by = {(x + a, y + b) for x, y in wall for a in (-1, 0, 1) for b in (-1, 0, 1)} - set(see)
    by = {(x, y) for x, y in by if 0 <= x < plan.w and 0 <= y < plan.h and 'rock' not in plan.sheet.letters.get(letters[y][x], {})}      # a cliff goes on behind a tree
    wanted = []
    main = {i: r['blob'][4] if 'blob' in r else r['rock']['flat'] for r in plan.sheet.letters.values() for i in r.get('loose', ()) if 'blob' in r or 'rock' in r}

    def over(x, y, tile, below):
        """the tile over another ground, or the tile itself, and a note of what is wanted"""
        below = main.get(below, below)                         # of a ground's several tiles its plain one is enough
        if below in bare[tile][1:]:
            return tile
        if below in mix.get(tile, {}):
            return mix[tile][below]
        wanted.append((x, y, tile, below))
        return tile
    for y in range(plan.h):
        for x in range(plan.w):
            if (x, y) in rest:
                continue
            below = built[y][x] if (x, y) in by else ground[y][x]
            if below in bare:
                four = _corners(walled if (x, y) in by else base, x, y)
                if four:
                    below = over(x, y, below, four)
            top = _treetop(base, x, y)
            if top in bare and below >= 0 and below not in bare[top][1:]:
                below = over(x, y, top, below)
            ground[y][x] = below
    for y, row in enumerate(ground):
        for x, below in enumerate(row):
            if (x, y) not in see:
                ids[y][x] = below
                continue
            for lower in plan.beneath.get((x, y), []):         # a stamp over a stamp
                below = lower if lower not in bare else mix.get(lower, {}).get(below, lower)
            tile = see[x, y]
            if below >= 0 and below not in bare[tile][1:]:
                ids[y][x] = over(x, y, tile, below)
    return wanted


def _plain(sheet, c):
    rule = sheet.letters.get(c, {})
    return rule['blob'][4] if 'blob' in rule else rule['fill'][0] if 'fill' in rule else 0


def _beyond(board, x, y, stairs):
    """the nearest ground west or east of stairs that lead sideways"""
    for step in range(1, 5):
        for a in (x - step, x + step):
            d = board.at(a, y)
            if d != stairs and d in board.sheet.letters and 'rock' not in board.sheet.letters[d] and 'T' != d:
                return d
    return stairs


def _built(sheet, c):
    """a letter that is a wall through and through: no ground is seen under it, so it says nothing of the ground beside it"""
    rule = sheet.letters.get(c, {})
    return bool(rule.get('solid')) and 'blob' in rule and c != 'T' and not any(i in sheet.bare for i in rule['blob'])


def _corners(board, x, y):
    """the ground under each corner of a letter's edge, as "a,b,c,d", or None when it is what the tile is drawn with"""
    c, letters = board.at(x, y), board.sheet.letters
    rule = letters.get(c, {})
    if not any(k in rule for k in EDGED):
        return None
    mine = rule.get('joins', '')
    rock = 'rock' in rule

    def lies(a, b):
        """the ground at a, b if this letter's edge lies over it, 0 for another ground, None where the letter goes on"""
        d = board.at(a, b)
        if thin and d == c and board.level(a, b) < board.level(x, y):          # a shelf one tile wide: what lies beyond it
            a, b = (2 * a - x, b) if a != x else (a, 2 * b - y)
            d = board.at(a, b)
        if d == c or d in mine or d in '?B':
            return 0 if rock and board.level(a, b) < board.level(x, y) else None
        if rock and (board.level(a, b) >= board.level(x, y) or _built(board.sheet, d)):
            return None
        if d == 'S' or 'pair' in letters.get(d, {}):           # beside stairs lies what lies at their end
            d = _beyond(board, a, b, d)
        return _plain(board.sheet, d) if c in letters.get(d, {}).get('joins', '') else 0
    def corner(a, b):
        sides = [v for v in (lies(x, y + b), lies(x + a, y)) if v is not None]
        far = lies(x + a, y + b)
        return (far or 0) if not sides else sides[0] if len(set(sides)) == 1 else far if far in sides else 0
    thin = False
    out = [corner(a, b) for k, a, b in CORNERS]
    if rock and any(out) and not all(out):
        thin = True
        out = [v or corner(a, b) for v, (k, a, b) in zip(out, CORNERS)]
        beside = lambda a, b: any(_built(board.sheet, board.at(*p)) for p in ((x, y + b), (x + a, y), (x + a, y + b)))
        out = [v or (next(filter(None, out)) if beside(a, b) else 0) for v, (k, a, b) in zip(out, CORNERS)]
    return ','.join(map(str, out)) if any(out) else None


def _treetop(board, x, y):
    """the treetop that stands over x, y where the letter there has none of its own for it"""
    if y + 1 >= board.h:
        return None
    c, below = board.g[y][x], board.g[y + 1][x]
    spec = board.sheet.letters.get('T', {}).get('trees')
    if below != 'T' or c in 'T?' or not spec or c in spec['crown'] or '.' not in spec['crown'] or board.trees[x, y + 1][1]:
        return None
    return laying.crown_of(board, x, y + 1, spec)['.'][board.trees[x, y + 1][0]]
