"""Letters and heights in, tiles out.

`lay` draws every letter by its rule in the sheet's table, then puts the trees' crowns over what stands behind them, then
hands the result to the learned neighbours (learn.py), which swap a tile where real maps agree on another one.
"""
import gamedata
import heights

NORTH, SOUTH, WEST, EAST = (0, -1), (0, 1), (-1, 0), (1, 0)
CORNERS = {'tl': (-1, -1), 'tr': (1, -1), 'bl': (-1, 1), 'br': (1, 1)}
NONE = -1         # a tile whose letter is ?, when nothing says what stands there


class Board:
    """The letters, the heights and what is already fixed (stamps) of one map while it is laid."""
    mist = {}       # {(x, y): letter} the big trees a plan wrote with another letter of the T rule's `mist`: other pictures, the same tree

    def __init__(self, sheet, letters, high, fixed=None, under=None):
        self.sheet, self.g, self.high, self.fixed, self.under = sheet, letters, high, fixed or {}, under or {}
        self.h, self.w = len(letters), len(letters[0])
        self.notes = []       # (x, y, what is wrong)
        self.placed = []      # the plan's stamps: x, y, w, h, what
        self.square = []      # (x, y) where a stamp's tile brings another ground with it than the one laid there
        self.settled = set()  # tiles that something further off decides, so their neighbours have no say
        self.trees = tree_units(letters)

    def at(self, x, y):
        """the letter at x, y; the map's last row and column go on outside it"""
        return self.g[min(self.h - 1, max(0, y))][min(self.w - 1, max(0, x))]

    def level(self, x, y):
        return self.high[min(self.h - 1, max(0, y))][min(self.w - 1, max(0, x))]

    def note(self, x, y, what):
        self.notes.append((x, y, what))


def tree_units(g):
    """{(x, y): (right half, lower half)} for every T. Trees are 2 wide and 2 high: a stand's own edges tell which half is which.
    A column counts from its foot, or from its top when the foot is out of sight, or goes with its neighbours."""
    h, w = len(g), len(g[0])
    tree = lambda x, y: g[y][x] == 'T'
    right, lower = {}, {}
    for y in range(h):
        for x in range(w):
            if tree(x, y) and (x == 0 or not tree(x - 1, y)):
                b = x
                while b < w - 1 and tree(b + 1, y):
                    b += 1
                start = x if x > 0 and g[y][x - 1] != '?' else b + 1 if b < w - 1 else 0
                right.update(((i, y), (i - start) % 2) for i in range(x, b + 1))
    loose = []
    for x in range(w):
        for y in range(h):
            if tree(x, y) and (y == 0 or not tree(x, y - 1)):
                b = y
                while b < h - 1 and tree(x, b + 1):
                    b += 1
                foot, top = b < h - 1 and g[b + 1][x] != '?', y > 0 and g[y - 1][x] != '?'
                if foot or top:
                    lower.update(((x, i), (b - i + 1) % 2 if foot else (i - y) % 2) for i in range(y, b + 1))
                else:
                    loose.append((x, y, b))
    while loose:
        left = []
        for x, y, b in loose:
            near = [(i, lower[a, i]) for i in range(y, b + 1) for a in (x - 1, x + 1) if (a, i) in lower]
            if near:
                i, v = near[0]
                lower.update(((x, k), (v + k - i) % 2) for k in range(y, b + 1))
            else:
                left.append((x, y, b))
        if len(left) == len(loose):
            for x, y, b in left:
                lower.update(((x, k), k % 2) for k in range(y, b + 1))
            break
        loose = left
    return {p: (right[p], lower[p]) for p in right}


def nine(north, south, west, east):
    """the place in a block of nine for these open sides"""
    return 3 * (0 if north else 2 if south else 1) + (0 if west else 2 if east else 1)


def _known(block, place):
    """a block's tile, or the nearest one to it where the table has a gap (null)"""
    if block[place]:
        return block[place]
    row, col = divmod(place, 3)
    near = sorted((abs(k // 3 - row) + abs(k % 3 - col), k) for k in range(9) if block[k])
    return block[near[0][1]] if near else NONE


def lay(board, learned=None):
    """the grid of tile numbers; board.notes says what the letters ask for that the sheet cannot draw"""
    out = [[_one(board, x, y) for x in range(board.w)] for y in range(board.h)]
    for y in range(board.h - 1):
        for x in range(board.w):
            if (x, y) not in board.fixed:
                out[y][x] = _crown(board, x, y, out[y][x])
    for (x, y), tile in board.fixed.items():
        out[y][x] = _fit(board, x, y, tile, out[y][x]) if board.sheet.fits else tile
    out = _learned(out, board, learned) if learned else out
    return _shade(board, out) if board.sheet.shade else out


def _learned(out, board, learned):
    # General's rock with a few scales left out ("loose") is General's rock to what was learned from the real maps
    loose = {i: r['rock']['flat'] for r in board.sheet.letters.values() if 'rock' in r and r['rock']['flat'] < board.sheet.split for i in r.get('loose', ())}
    if not loose:
        return learned.apply(out, board)
    done = learned.apply([[loose.get(i, i) for i in row] for row in out], board)
    return [[was if loose.get(was) == now else now for was, now in zip(*rows)] for rows in zip(out, done)]


def _shade(board, out):
    """a house's shade on the plain ground at its right side and before its foot, where the sheet's `shade` has a tile for that ground"""
    rule, walls, doors = board.sheet.shade, set(), set()
    for s in board.placed:
        if s['what'] in rule['of']:
            t = board.sheet.things[s['what']]
            walls |= {(s['x'] + a, s['y'] + b) for b, row in enumerate(t['solid']) for a, v in enumerate(row) if v}
            if t.get('door'):
                doors.add((s['x'] + t['door'][0], s['y'] + t['door'][1]))
    for y, row in enumerate(out):
        for x, tile in enumerate(row):
            if (x, y) in board.fixed or str(tile) not in rule['on']:
                continue
            side, above, corner = (x - 1, y) in walls, (x, y - 1) in walls, (x - 1, y - 1) in walls
            which = 'inner' if side and above else 'side' if side and corner else 'top' if side else 'foot' if above else 'corner' if corner else None
            if which and (x, y - 1) not in doors:
                row[x] = rule['on'][str(tile)].get(which, tile)
    return out


def _fit(board, x, y, tile, laid):
    """a stamp's tile, or the same picture on the ground that was laid there, when the sheet's `fits` has one"""
    if tile == laid or tile < board.sheet.split or laid == NONE:
        return tile
    group = board.sheet.fits.get(tile, {'tiles': (), 'on': {}})
    if str(laid) in group['on']:
        return group['on'][str(laid)]
    lower = lambda i: gamedata.metatiles(*((board.sheet.secondary, False) if i >= board.sheet.split else (board.sheet.primary, True)), board.sheet.game)['metatiles'][i % board.sheet.split][:4]
    want = lower(laid)
    same = lambda i: sum(a == b for a, b in zip(lower(i), want))
    best = max(group['tiles'], key=same, default=tile)
    if same(best) > same(tile):
        tile = best
    elif tile in board.sheet.fits and not same(tile):
        board.square.append((x, y))
    return tile


def _one(board, x, y):
    c = board.g[y][x]
    rule = board.sheet.letters.get(c)
    if rule is None:
        return board.fixed.get((x, y), NONE)
    for kind, draw in DRAW.items():
        if kind in rule:
            return draw(board, x, y, c, rule)
    return _numbers_first(rule)


def _numbers_first(rule):
    return (rule.get('ids') or rule.get('also') or [NONE])[0]


def _vary(ids, x, y):
    return ids[(x * 5 + y * 3 + x * y) % len(ids)]


def _strewn(ids, x, y):
    """as _vary, but without rows of the same"""
    h = (x * 374761393 + y * 668265263) & 0xFFFFFFFF
    return ids[((((h ^ h >> 13) * 1274126177) & 0xFFFFFFFF) >> 16) % len(ids)]


def _carpet(board, x, y, c, rule):
    """a pattern of its own over the whole map, with a loose tile dropped in here and there"""
    if y and board.at(x, y - 1) in rule.get('below', {}):
        return rule['below'][board.at(x, y - 1)]
    if 'loose' in rule and (x * 7 + y * 13 + x * y) % 11 == 0:
        return _vary(rule['loose'], x, y)
    rows = rule['carpet']
    return rows[y % len(rows)][x % len(rows[0])]


def _fill(board, x, y, c, rule):
    """one tile everywhere; "below" gives another under some letters, "against" gives edges beside some"""
    tile = _vary(rule['loose' if 'loose' in rule and (x * 7 + y * 13 + x * y) % 11 == 0 else 'fill'], x, y)
    if 'below' in rule and y:
        tile = rule['below'].get(board.at(x, y - 1), tile)
    if 'against' in rule:
        tile = _against(board, x, y, c, rule, tile, _joined(board, c, rule))
    return tile


def _joined(board, c, rule):
    """whether the ground at x, y belongs to the same patch: the same letter, one it joins, or a thing standing on it"""
    joins = c + rule.get('joins', '')
    if board.sheet.primary != gamedata.GENERAL:
        # In a room a thing counts as what it stands on: a cupboard against the wall is wall to the floor below it.
        on = lambda x, y: board.under.get((min(board.w - 1, max(0, x)), min(board.h - 1, max(0, y))), board.at(x, y)) in joins
        ends = rule.get('edges')       # and it ends at the map's edge, where ground outdoors goes on. "ns": only above and below
        return (lambda x, y: (ends == 'ns' or 0 <= x < board.w) and 0 <= y < board.h and on(x, y)) if ends else on
    trees = board.sheet.letters.get('T', {}).get('mist', {})         # palms stand on their own sand ("stands"): it goes on under them without a rim
    if not any('stands' in t for t in trees.values()):
        return lambda x, y: board.at(x, y) in joins + '?B'
    return lambda x, y: board.at(x, y) in joins + '?B' or c in trees.get(board.mist.get((x, y)), {}).get('stands', '')


def rocks_in_sea(sheet):
    """whether the set draws its rock over the sea on every side, so that no bank is wanted between them: the open-air sets of
    ALOLA. The older maps are committed as they were drawn, and a cave's pool keeps its bank."""
    rock = sheet.letters.get('C', {})
    return 'w' in rock.get('rock', {}).get('against', {}) and rock.get('name') == 'rock' and str(sheet.secondary).startswith('gTileset_Alola')


def coast(board, x, y, side):
    """Whether the rock at x, y is the land's own edge towards the water on that side, and not a rock standing in the water:
    going through it away from the water one comes to land. A coast keeps its plain face and the water carries the edge;
    a rock in the water has edges of its own.
    A set whose rock is drawn with the water at its foot says "coast": "plain": there no rock is land."""
    if rocks_in_sea(board.sheet):
        return False
    a, b = side
    for _ in range(12):
        x, y = x - a, y - b
        if not (0 <= x < board.w and 0 <= y < board.h):
            return True
        c = board.g[y][x]
        if c not in board.sheet.rocks:
            letter = board.sheet.letters.get(c, {})
            return not letter.get('coast') and letter.get('level') != 1      # the shallows and the sea are both water
    return True


def _against(board, x, y, c, rule, tile, joined):
    sides = (NORTH, SOUTH, WEST, EAST)
    if rule.get('coast'):
        around = [board.at(x + a, y + b) for a, b in sides]
        edge = next((v for k, v in rule['against'].items() if any(d in k for d in around)), list(rule['against'].values())[-1])
        land = ''.join(rule['against'])
        rock = lambda s: board.at(x + s[0], y + s[1]) in board.sheet.rocks and s != SOUTH and rule['coast'] is True and coast(board, x + s[0], y + s[1], (-s[0], -s[1]))
        open_ = [board.at(x + s[0], y + s[1]) in land or rock(s) for s in sides]
        if any(open_):
            return edge['blob'][nine(*open_)]
    for group, spec in rule['against'].items():
        in_group = lambda a, b: board.at(x + a, y + b) in group
        open_ = [in_group(*s) for s in sides]
        if any(open_):
            return spec['blob'][nine(*open_)]
        for k, i in spec.get('inner', {}).items():
            if in_group(*CORNERS[k]):
                return i
    return tile


def _blob(board, x, y, c, rule):
    joined = _joined(board, c, rule)
    if rule.get('coast'):
        plain = joined
        joined = lambda a, b: plain(a, b) and not (board.at(a, b) in board.sheet.rocks and b <= y and rule['coast'] is True and coast(board, a, b, (x - a, y - b)))
    if 'against' in rule:
        tile = _against(board, x, y, c, rule, None, joined)
        if tile is not None:
            return tile
    open_ = [not joined(x + a, y + b) for a, b in (NORTH, SOUTH, WEST, EAST)]
    thin = open_[0] and open_[1] or open_[2] and open_[3]
    if thin:
        north, south, west, east = open_
        way = 'v' if west and east else 'h'           # a strip one wide going down, or going across: its two ends and its middle
        ids = rule.get('thin', {}).get(way)
        first, last = (north, south) if way == 'v' else (west, east)
        if all(open_) and rule.get('thin', {}).get('one'):
            return rule['thin']['one']
        i = ids and ids[0 if first and not last else 2 if last and not first else 1]
        if i:
            return i
        board.note(x, y, '%s one tile wide' % rule.get('name', c))
    if not any(open_):
        for k, i in (rule.get('inner') or {}).items():
            if i and not joined(x + CORNERS[k][0], y + CORNERS[k][1]):
                if board.sheet.bare and '?' in (board.at(x + CORNERS[k][0], y), board.at(x, y + CORNERS[k][1])):
                    continue                           # the kerb runs up to a building and stops there, without a corner of its own
                if rule.get('coast') and rocks_in_sea(board.sheet) and {board.at(x + CORNERS[k][0], y), board.at(x, y + CORNERS[k][1])} & set(board.sheet.rocks):
                    continue                           # the rock beside it is the land's edge here
                return i
        if 'rare' in rule and (x * 7 + y * 13 + x * y) % 11 == 0:         # a drain, a print, a worn stone: here and there in a wide ground
            return _vary(rule['rare'], x, y)
    if 'loose' in rule and not any(open_):
        return _strewn([rule['blob'][4]] + rule['loose'], x, y)
    return _known(rule['blob'], nine(*open_))


def _rock(board, x, y, c, rule):
    """edges where the neighbour is lower; which nine depends on what lies there"""
    spec, mine, rock = rule['rock'], board.level(x, y), board.sheet.rocks
    lower = {k: board.level(x + a, y + b) < mine for k, (a, b) in heights.N4.items()}
    if not any(lower.values()):
        for k in ('br', 'bl', 'tl', 'tr'):
            a, b = CORNERS[k]
            if board.level(x + a, y + b) < mine and k in spec.get('joint', {}):
                return spec['joint'][k]
        if 'loose' in spec and (x * 7 + y * 13 + x * y) % 11 == 0:         # a crack, some rubble, a tuft: here and there on a wide top
            return _vary(spec['loose'], x, y)
        return _strewn([spec['flat']] + rule['loose'], x, y) if 'loose' in rule else spec['flat']
    water = lambda k: board.sheet.letters.get(board.at(x + heights.N4[k][0], y + heights.N4[k][1]), {}).get('coast')
    shore = {k for k in lower if k != 'n' and lower[k] and water(k) and coast(board, x, y, heights.N4[k])}
    ground = [board.at(x + a, y + b) for k, (a, b) in heights.N4.items() if lower[k] and k not in shore]
    ground = [d for d in ground if d not in rock]
    foot = lower['s'] and board.at(x, y + 1) not in rock and 's' not in shore
    block = spec['inner'] if not ground else spec['outer']
    for d in ground:
        for group, ids in spec.get('against', {}).items():
            if d in group:
                block = ids
    tile = block[nine(lower['n'], lower['s'], lower['w'], lower['e'])]
    tall = spec.get('tall')
    if tall and lower['s'] and not (lower['w'] or lower['e'] or lower['n']):
        above = board.at(x, y - 1) in rock and board.level(x, y - 1) > mine     # another face stands on this one
        if foot:
            return tall['foot'] if above else tile
        return tall['middle'] if above else tall['top']
    return tile


def _pair(board, x, y, c, rule):
    """stairs: left and right tile, and a middle one when the table has it"""
    ids = rule['pair']
    left, right = board.at(x - 1, y) == c and x > 0, board.at(x + 1, y) == c and x < board.w - 1
    if len(ids) > 2:
        return ids[0] if not left else ids[-1] if not right else ids[1]
    a = x
    while a > 0 and board.g[y][a - 1] == c:
        a -= 1
    return ids[-1] if (x - a) % 2 else ids[0]


def _mask(board, x, y, c, rule):
    """fences and hedges: by which of the four sides go on (N, E, S, W in that order)"""
    near = {'N': NORTH, 'E': EAST, 'S': SOUTH, 'W': WEST}
    inside = lambda u, v: rule.get('runs on') or 0 <= u < board.w and 0 <= v < board.h      # `runs on`: a road, which goes on in the next map
    name = ''.join(k for k, (a, b) in near.items() if board.at(x + a, y + b) == c and inside(x + a, y + b))
    m = rule['mask']
    less = name if name in m else next((k for k in sorted(m, key=len, reverse=True) if set(k) <= set(name)), '')
    tile = m.get(less, next(iter(m.values())))
    if not isinstance(tile, list):
        return _strewn([tile] + rule['loose'], x, y) if 'loose' in rule and less == 'EW' else tile
    # a post on the left or on the right of its tile: the bends of this upright tell on which side its yard lies. Most bends
    # win (a second fence that joins from outside bends the other way); on a draw the nearest one above, then below
    first, votes = None, 0
    for step in (-1, 1):
        a = y if step < 0 else y + 1
        while 0 <= a < board.h and board.g[a][x] == c:
            right, left = x < board.w - 1 and board.g[a][x + 1] == c, x > 0 and board.g[a][x - 1] == c
            votes += right - left
            if first is None and (right or left):
                first = 0 if right else 1
            a += step
    if first is None:
        return tile[0]
    board.settled.add((x, y))
    return tile[(0 if votes > 0 else 1) if votes else first]


def _ledge(board, x, y, c, rule):
    way = rule['ledge']
    if way == 'down':
        tile, ends = rule['fill'][0], rule['ends']
        for beside in (board.at(x, y - 1), board.at(x, y + 1)):
            other = rule.get('over', {}).get(beside)
            if isinstance(other, list):
                tile, ends = other[0], other[1:]
            elif other:
                return other
        left, right = board.at(x - 1, y), board.at(x + 1, y)
        if 'corners' in rule:
            if board.at(x, y - 1) == '<':
                return rule['corners'][0]
            if board.at(x, y - 1) == '>':
                return rule['corners'][1]
        holds = 'v<>?' + rule.get('holds', 'TnCm=')      # what the ledge runs into without an end of its own
        if left not in holds:
            return ends[0]
        if right not in holds:
            return ends[1]
        return tile
    return rule['fill'][0] if board.at(x, y - 1) in c + 'TnC?v' else rule['top']


def _trees(board, x, y, c, rule):
    spec, right, lower = _row(board, x, y, rule.get('mist', {}).get(board.mist.get((x, y)), rule['trees'])), *board.trees[x, y]
    a, b = x - right, y - lower
    if 'second' in spec and (a * 5 + b * 3 + a * b // 4) % 7 in (0, 2, 5):     # a second picture for some of the trees
        spec = {**spec, **spec['second']}
    if x < board.w - 1 and not right and board.at(x + 1, y) != 'T':
        board.note(x, y, 'half a tree')
    last = y == board.h - 1
    if not lower:
        if not last and board.at(x, y + 1) != 'T':
            board.note(x, y, 'a tree without its foot')
        if 'body_top' in spec and y and board.at(x, y - 1) != 'T':
            return spec['body_top'][right]
        return _end(spec, 'body', board, x, y, right, 0)
    if last or board.at(x, y + 1) == 'T':
        if not last and board.trees[x, y + 1][0] != right:
            if 'shift' in spec:
                return spec['shift'][right]
            board.note(x, y, 'this sheet cannot draw a row of trees that slides by one tile')
        return _end(spec, 'body', board, x, y, right, 1)
    end = board.at(x + (1 if right else -1), y) != 'T'
    return spec['foot_end' if end and 'foot_end' in spec else 'foot'][right]


def _row(board, x, y, spec):
    """every second tree may have a shape of its own ("other"), so that a wood is no column of equal crowns"""
    if 'other' not in spec:
        return spec
    right, lower = board.trees[x, y]
    return spec['other'] if ((x - right) // 2 + (y + 1 - lower) // 2) % 2 else spec


def crown_of(board, x, y, spec):
    """the crowns of the tree at x, y, whose own row this is"""
    return _row(board, x, y, spec)['crown']


def _end(spec, part, board, x, y, right, row):
    end = board.at(x + (1 if right else -1), y) != 'T'
    return spec['body_end' if end and 'body_end' in spec else part][row][right]


def _narrow(board, x, y, c, rule):
    spec = rule['narrow']
    return _vary(spec['foot' if board.at(x, y + 1) != c else 'body'], x, y)


def _crown(board, x, y, tile):
    """the top of a tree stands over the tile behind it"""
    c, below = board.g[y][x], board.g[y + 1][x]
    if below not in 'Tn' or c == below:
        return tile
    rule = board.sheet.letters.get(below)
    spec = rule and (rule.get('mist', {}).get(board.mist.get((x, y + 1))) or rule.get('trees') or rule.get('narrow'))
    if not spec:
        return tile
    if below == 'T':
        half, lower = board.trees[x, y + 1]
        if lower:
            return tile
    else:
        half = (x * 5 + y * 3 + x * y) % 2
    crown = crown_of(board, x, y + 1, spec) if below == 'T' else spec['crown']
    ids = crown.get(c)
    if ids is None:
        return tile
    if below == 'T' and c == '.' and y and 'shore' in spec['crown'] and board.at(x, y - 1) in 'pw':
        ids = crown['shore']      # lawn right under a bank
    return ids[half]


# which of a rule's keys draws the letter; the first one found is used
DRAW = {'trees': _trees, 'narrow': _narrow, 'rock': _rock, 'pair': _pair, 'mask': _mask, 'ledge': _ledge, 'blob': _blob, 'carpet': _carpet, 'fill': _fill}
