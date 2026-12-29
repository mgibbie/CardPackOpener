"""Looks a laid map over before a person does.

fail   the map is wrong: a place nobody can reach, a pocket nobody can leave, a step with no stairs, half a tree
look   maybe wrong: ringed in the picture, for a person to judge
style  the lines of style.py that the map breaks
"""
import collections

import numpy as np

import gamedata
import learn
import style
from ground import D4, SIDE, Ground, edge, edge_runs, neighbour, pieces, runs
from plan import SIDES
from picture import FAIL, LOOK, beside, dots, fit, ring

# Shares of a map's pairs of neighbours that no real map has; above them it fails. Nine real routes in ten stay under 10 to 22%
# when each is held against the others; a town has buildings of its own, and half the real cities are over 20%.
ODD_PAIRS, ODD_IN_A_BLOCK = {'town': 0.35, 'city': 0.35}, 0.01
ODD_ELSEWHERE = 0.15
ROAD = 15                                  # a drawn road's straight side
OUTSIDE_ROOMS = 0.25                       # ground that belongs to no room of the plan
ROCK_TOP, LONG = 150, 4                    # a mountain is judged from this many plain top tiles on; a run that counts as a flat
ROCK_LOOK, ROCK_FAIL = 0.45, 0.23          # share of the plain top in such runs. No real mountain is under .24, only rocks in the sea
WOODS_FLOOR = (0.25, 0.48)                 # share of a wood one can stand on: four in five of Hoenn's and Kanto's woods
NEEDS = {'cut': 'cut', 'smash': 'smash', 'boulder': 'strength'}


class Report:
    def __init__(self, m, kind):
        self.m, self.kind, self.fails, self.looks, self.style, self.numbers, self.where = m, kind, [], [], [], {}, {}
        self.quiet = set()                 # looks that are listed but not ringed

    def fail(self, x, y, what):
        self.fails.append((x, y, what))

    def look(self, x, y, what):
        self.looks.append((x, y, what))

    @property
    def verdict(self):
        n = len(self.style)
        return 'sent back' if self.fails or n >= 4 else 'needs a reason' if n == 3 else 'good'

    def text(self):
        def lines(rows):
            """the same thing said of many places is one line"""
            places = collections.defaultdict(list)
            for x, y, what in rows:
                places[what].append('' if x is None else '%d,%d' % (x, y))
            return ['  %-7s %s%s' % (at[0], what, ' (%d places: %s%s)' % (len(at), ' '.join(at[:6]), ' ..' if len(at) > 6 else '') if len(at) > 1 else '') for what, at in places.items()]
        out = ['%s (%s, %dx%d): %s' % (self.m.name, self.kind, self.m.w, self.m.h, self.verdict)]
        for title, rows in (('FAIL', self.fails), ('LOOK', self.looks)):
            out.append('%s: %d' % (title, len(rows)))
            out += lines(rows)
        measured = [line for line, _, _ in style.LINES if line in self.numbers]
        out.append('STYLE: %d of the %d lines broken (0 to 2 is good, 3 needs a reason, 4 or more is sent back)' % (len(self.style), len(measured)))
        for line, v, side, limit in self.style:
            place = self.where.get(line)
            out.append('  %s: %.2f, %s %.2f%s' % (line, v, 'at most' if side == 'max' else 'at least', limit, ' (at %d,%d)' % place if place else ''))
        if self.numbers and style.WAY[0] not in self.numbers:
            out.append('  not measured: the way through (it needs two ways in, 12 steps apart or more, that reach each other)')
        if 'rock top in long runs' in self.numbers:
            out.append('ROCK: %.2f of the plain top lies in runs of %d and more (real mountains .45 to .9); %d of %d flats are 3 tiles or less'
                       % (self.numbers['rock top in long runs'], LONG, self.numbers['tiny flats'], self.numbers['flats']))
        return '\n'.join(out)

    def picture(self, other=None):
        """the map with its problem places ringed, beside a real one"""
        im = self.m.draw()
        g = Ground(self.m)
        dots(im, g.things)
        ring(im, [e[:2] for e in self.looks if e[0] is not None and e not in self.quiet], LOOK)
        ring(im, [e[:2] for e in self.fails if e[0] is not None], FAIL)
        if other:
            real = other.draw()
            dots(real, Ground(other).things)
            im = beside(im, real)
        return fit(im)


def _ends(g, d):
    """[(side, open tiles)] of a plan's exits that lead to no map yet"""
    out = []
    for e in d.get('exits', []):
        side = SIDES[e['side']]
        cells = [edge(g, side, i) for i in range(e['from'], e['to'] + 1)] if not e.get('map') else []
        cells = [(x, y) for x, y in cells if g.inside(x, y) and _open(g, x, y)]
        if cells:
            out.append((side, cells))
    return out


def check(m, kind='route', plan=None, notes=()):
    """a Report of a map: of a real one, or of a laid one with its plan and what the laying had to say"""
    r = Report(m, kind)
    g = Ground(m)
    d = plan.d if plan else {}
    g.enter([c for _, cells in _ends(g, d) for c in cells])
    for x, y, what in notes:
        r.fail(x, y, what)
    _exits(r, g, d)
    _reach(r, g, d)
    if plan:
        _in_a_wall(r, g)
        _levels(r, g, plan)
        _rooms(r, g, plan)
        for piece in pieces(_mask(g, [(x, y) for y in range(g.h) for x in range(g.w) if plan.letters[y][x] in ',;' and g.walk[y, x] and g.kind[y, x] != 'tallgrass'])):
            if len(piece) > 2:             # one or two are the crown of a tree before the grass
                r.look(*piece[0], 'grass of the plan that holds no wild Pokemon: this sheet has only the look of it')
        for x, y, what in plan.remarks:
            r.look(x, y, what)
        _crowns(r, plan)
        _twins(r, plan)
    _pairs(r, m, plan)
    _shapes(r, g)
    _flowers(r, g)
    _views(r, g)
    found = style.measure(m, [cells for _, cells in _ends(g, d)])
    if found:
        r.numbers.update(found[0])
        r.where = found[1]
        r.style = style.against(r.numbers, kind)
        if not any(line in style.DULL for line, *_ in r.style):
            for e in [e for e in r.style if e[0] in style.VARIED]:
                r.style.remove(e)
                r.look(None, None, '%s: %.0f, most have %.0f. Nothing else says dull, so this is a quiet place: leave it, or add a place with a use, not flowers' % (e[0], e[1], e[3]))
        _mountain(r, m, g)
        _woods(r, m, g, kind)
    else:
        r.fail(None, None, 'fewer than 20 tiles to walk on')
    _excused(r, d)
    return r


def _excused(r, d):
    """a plan's "reasons": places that break a rule on purpose are for looking at, not for failing"""
    for why in d.get('reasons', []):
        near = lambda e: 'x' not in why or e[0] is not None and abs(e[0] - why['x']) + abs(e[1] - why['y']) <= why.get('near', 2)
        for e in [e for e in r.fails if why.get('what', '') in e[2] and near(e)]:
            r.fails.remove(e)
            r.look(e[0], e[1], '%s (on purpose: %s)' % (e[2], why['why']))
        for e in [e for e in r.style if why.get('what') and why['what'] in e[0] and 'x' not in why]:
            r.style.remove(e)
            r.look(None, None, '%s: %.2f, limit %.2f (on purpose: %s)' % (e[0], e[1], e[3], why['why']))


def _open(g, x, y):
    return 'land' if g.walk[y, x] else 'water' if g.wet[y, x] else None


def _exits(r, g, d):
    along = lambda side: g.w if side in ('up', 'down') else g.h
    planned = collections.defaultdict(set)
    for e in d.get('exits', []):
        side = SIDES[e['side']]
        for i in range(e['from'], e['to'] + 1):
            planned[side].add(i)
            if not 0 <= i < along(side):
                r.fail(None, None, 'the exit %s %d-%d is longer than the side' % (side, e['from'], e['to']))
                break
            x, y = edge(g, side, i)
            if not _open(g, x, y):
                r.fail(x, y, 'the exit %s is shut here' % side)
    for side in SIDE if 'exits' in d else ():
        for i in range(along(side)):
            x, y = edge(g, side, i)
            if g.walk[y, x] and i not in planned[side] and not (planned[side] and _next_to(planned[side], i)):
                r.look(x, y, 'open ground runs off the map\'s edge with no exit%s' % ('' if g.reach[y, x] else ' (nobody gets there, but it is seen)'))
                break
    for c in g.m.map.get('connections') or []:
        side, other = c['direction'], neighbour(c['map'])
        if side not in SIDE or not other:
            continue
        o = Ground(other)
        a, b = SIDE[side]
        wrong, passes = [], 0
        for i in range(max(0, c['offset']), min(along(side), c['offset'] + (o.w if side in ('up', 'down') else o.h))):
            x, y = edge(g, side, i)
            p, q = edge(o, {'up': 'down', 'down': 'up', 'left': 'right', 'right': 'left'}[side], i - c['offset'])
            mine, theirs = _open(g, x, y), _open(o, p, q)
            level = not (mine == theirs == 'land') or len({g.elevation[y, x], o.elevation[q, p]} - {0, 15}) < 2
            passes += bool(mine and theirs and level)
            if (g.reach[y, x] or o.reach[q, p]) and (mine != theirs or not level):
                wrong.append((x, y))
        if not passes:
            r.fail(*(wrong or [edge(g, side, 0)])[0], 'the exit %s does not open into %s at all' % (side, other.name))
        elif [e for e in wrong if e[side in ('left', 'right')] in planned[side]]:
            r.fail(*wrong[0], 'the exit %s does not match %s on %d tiles' % (side, other.name, len(wrong)))
        elif len(wrong) > 2:                # trees across the border: the real maps do this often, but look
            r.look(*wrong[0], 'the edge %s does not match %s on %d tiles' % (side, other.name, len(wrong)))


def _next_to(some, i):
    return i - 1 in some or i + 1 in some


def _reach(r, g, d):
    """from every exit (or every door, in a place without exits) to every thing, and back"""
    moves = set(d.get('moves', ['surf', 'cut', 'smash', 'strength', 'waterfall'] if not d else []))
    swim = 'surf' in moves
    shut = {(p[0], p[1]) for k in ('person', 'trainer', 'item', 'berry', 'prop') for p in g.things[k]}
    shut |= {(p[0], p[1]) for k, need in NEEDS.items() if need not in moves for p in g.things[k]}
    doors = [(x, y) for x, y, _ in g.warps]
    starts = [('the exit %s' % side, cells) for side, cells, _ in g.exits] or [('the way in at %d,%d' % c, [c]) for c in doors]
    ends = _ends(g, d)                         # an exit of the plan that leads to no map yet is a way in all the same
    if ends:
        starts = [s for s in starts if s[0].startswith('the exit')] + [('the exit %s' % side, cells) for side, cells in ends]
    if not starts:
        r.fail(None, None, 'no way in: neither an exit nor a door')
        return
    things = [(k, p) for k in ('person', 'trainer', 'item', 'berry', 'sign', 'hidden') for p in g.things[k]]
    lost = collections.defaultdict(list)
    for name, cells in starts:
        cells = [c for c in cells if g.walk[c[1], c[0]]] or cells
        far = g.far(cells, swim or not any(g.walk[y, x] for x, y in cells), shut)
        for c in doors if starts[0][0].startswith('the exit') else ():
            if c not in far and not any(e in far for e in g.beside(c) if e in doors):
                lost['door', c].append(name)
        for k, p in things:
            if (p[0], p[1]) not in far and not any(e in far for e in g.beside(p)):
                lost[k, (p[0], p[1])].append(name)
        for other, cells2 in starts:
            if not set(cells2) & set(far):
                lost[other, tuple(cells2[0])].append(name)
    in_the_way = [(k, (p[0], p[1])) for k, need in NEEDS.items() if need not in moves for p in g.things[k]]
    if lost and in_the_way:                    # what each move would open, if the plan had said the player has it
        for k in sorted({k for k, _ in in_the_way}):
            free = shut - {c for what, c in in_the_way if what == k}
            far = {c: g.far(cells, swim, free) for c, cells in [(name, cells) for name, cells in starts]}
            opened = [(what, c) for (what, c), names in lost.items() if all(n not in far or c in far[n] or any(e in far[n] for e in g.beside(c)) for n in names)]
            if opened:
                r.fail(*next(c for what, c in in_the_way if what == k), 'a %s stands in the way of %d of the places below; if the player has the move here, say so: "moves": ["%s"]' % (
                    {'cut': 'CUT tree', 'smash': 'rock to smash', 'boulder': 'boulder to push'}[k], len(opened), NEEDS[k]))
    for (k, c), names in lost.items():
        r.fail(*c, '%s cannot be reached from %s%s' % (k, 'anywhere' if len(names) == len(starts) else ' or '.join(names), '' if swim else ' without surfing' if g.wet.any() else ''))
    home = [c for _, cells in starts for c in cells] + doors
    out = g.far(home, swim, shut)
    back = g.can_return(home, swim, shut)
    for piece in pieces(_mask(g, set(out) - back)):
        r.fail(*piece[0], 'a pocket of %d tiles you can get into and not out of' % len(piece))


def _mask(g, cells):
    m = np.zeros((g.h, g.w), bool)
    for x, y in cells:
        m[y, x] = True
    return m


def _in_a_wall(r, g):
    """a person, an item or a thing to clear away that the plan put on a solid tile: reached from beside, so _reach is content"""
    for k in ('person', 'trainer', 'item', 'berry') + tuple(NEEDS):
        for p in g.things[k]:
            if not _open(g, p[0], p[1]):
                r.fail(p[0], p[1], '%s stands in a wall, a tree or a house' % k)


def _levels(r, g, plan):
    """two open tiles side by side at different levels, with neither stairs nor a face of rock between"""
    free = lambda x, y: (g.walk[y, x] or g.wet[y, x]) and plan.letters[y][x] not in 'SB?' and g.elevation[y, x] not in (0, 15)
    bad = [(x, y) for y in range(g.h) for x in range(g.w) if free(x, y)
           and any(free(*e) and plan.high[e[1]][e[0]] != plan.high[y][x] for e in ((x + 1, y), (x, y + 1)) if g.inside(*e))]
    for piece in pieces(_mask(g, bad)):
        r.fail(*piece[0], 'the level changes with no stairs or rock between (%d tiles)' % len(piece))
    stairs = _mask(g, [(x, y) for y in range(g.h) for x in range(g.w) if plan.letters[y][x] == 'S'])
    for piece in pieces(stairs):
        levels = {plan.high[b][a] for c in piece for a, b in g.beside(c) if free(a, b)}
        if len(levels) < 2:
            r.look(*piece[0], 'stairs with the same level at both ends')


def _pairs(r, m, plan):
    pairs = learn.load(m.game)[1]
    if not pairs:
        r.look(None, None, 'nothing learned for this sheet yet, so odd neighbours are not looked for')
        return
    unseen = pairs.unseen(m, plain=plan.sheet.plain if plan else {})
    letters = plan.letters if plan else None
    total, same, seams = max(1, 2 * m.w * m.h - m.w - m.h), [], 0
    of = {}                                    # which stamp a tile belongs to
    for k, s in enumerate(plan.placed if plan else ()):
        of.update({(s['x'] + a, s['y'] + b): k for a in range(s['w']) for b in range(s['h']) if (s['x'] + a, s['y'] + b) in plan.fixed})
    plain = lambda c: letters and letters[c[1]][c[0]] in '.#'
    for x, y, way, i, j in unseen:
        a, b = (x + 1, y) if way == 'e' else (x, y + 1)
        one, two = of.get((x, y)), of.get((a, b))
        if one is not None and one == two or one is not None and plain((a, b)) or two is not None and plain((x, y)):
            seams += 1                         # inside a stamp, or a stamp on plain ground: counted, not listed
            continue
        block = letters and letters[y][x] == letters[b][a] != '?'
        same += [(x, y)] if block and one is None and two is None else []       # a thing set into a wall is no fault of the wall
        r.look(x, y, 'no real map has %d %s %d%s' % (i, 'beside' if way == 'e' else 'above', j, ' (both "%s")' % letters[y][x] if block else ''))
        if not block and r.kind in ODD_PAIRS:      # the seams round a town's buildings: too many to ring
            r.quiet.add(r.looks[-1])
    if seams:
        r.look(None, None, '%d odd neighbours inside stamps or between a stamp and plain ground (not listed)' % seams)
    r.looks.sort(key=lambda e: e[2].startswith('no real map'))          # these last: the others are worth more
    r.numbers['odd pairs, share'] = len(unseen) / total
    most = ODD_PAIRS.get(r.kind, ODD_ELSEWHERE)
    if len(unseen) > most * total:
        r.fail(None, None, '%.1f%% of the neighbours are in no real map; %.0f%% is the most' % (100 * len(unseen) / total, 100 * most))
    if len(same) > ODD_IN_A_BLOCK * total:
        r.fail(*same[0], '%.1f%% of the neighbours are odd within one block; %.0f%% is the most' % (100 * len(same) / total, 100 * ODD_IN_A_BLOCK))


def _shapes(r, g):
    rim = lambda piece: {(x + a, y + b) for x, y in piece for a, b in D4} - set(piece)
    for piece in pieces((g.kind == 'tallgrass') & g.walk):
        if len(piece) >= 4 and not any(g.wall(*e) or e in g.jump for e in rim(piece)):
            r.look(*piece[0], 'a patch of grass that leans on nothing')
    for piece in pieces(g.kind == 'water'):
        if 4 <= len(piece) <= 200 and not any(g.wall(*e) for e in rim(piece)):
            r.look(*piece[0], 'a pond that leans on nothing')
    ledges = np.zeros((g.h, g.w), bool)
    for x, y in g.jump:
        ledges[y, x] = True
    for piece in pieces(ledges):
        way = g.jump[piece[0]]
        if any(g.jump[c] != way for c in piece):
            continue                       # a ledge that bends holds itself
        xs, ys = [c[0] for c in piece], [c[1] for c in piece]
        ends = ((min(xs) - 1, ys[0]), (max(xs) + 1, ys[0])) if way[1] else ((xs[0], min(ys) - 1), (xs[0], max(ys) + 1))
        if not any(g.wall(*e) for e in ends):
            r.look(*piece[0], 'a ledge with both ends free')
    lawn = ((g.kind == 'lawn') | (g.kind == 'snow')) & g.walk
    for n, x, y in edge_runs((g.kind == 'path') & g.walk, lawn):
        if n > ROAD:
            r.look(x, y, 'the road runs straight for %d tiles' % n)


def _flowers(r, g):
    """flowers mark something: a wall, a door, a road, the water. The real maps have four in five within a tile of one"""
    marks = lambda x, y: not g.inside(x, y) or g.kind[y, x] not in ('lawn', 'flower', 'tallgrass')
    things = {(s[0], s[1]) for v in g.things.values() for s in v}
    all_ = pieces(g.kind == 'flower')
    loose = [p for p in all_ if not things & set(p) and not any(marks(x + a, y + b) for x, y in p for a in (-1, 0, 1) for b in (-1, 0, 1))]
    if len(loose) >= 3 and len(loose) * 3 > len(all_):       # one or two out on the lawn are found on real maps too
        for p in loose:
            r.look(*p[0], 'a flower beside nothing')
    for e in _solid_blocks(g.kind == 'flower'):
        r.look(*e, 'flowers packed 3 by 3 and more: a bed in a garden is like that, a meadow has air between them')


def _solid_blocks(mask):
    return [min(p) for p in pieces(mask) if len(p) >= 9 and _holds_square(p)]


def _holds_square(piece):
    s = set(piece)
    return any(all((x + a, y + b) in s for a in range(3) for b in range(3)) for x, y in piece)


def _crowns(r, plan):
    """a treetop stands over the row above it; where the sheet has no tile for that, the tree is cut off flat"""
    spec = (plan.sheet.letters.get('T') or {}).get('trees')
    if not spec:
        return
    for y in range(1, plan.h):
        for x in range(plan.w):
            c = plan.letters[y - 1][x]
            if plan.letters[y][x] == 'T' and c != 'T' and (c not in spec['crown'] or (x, y - 1) in plan.fixed):
                r.look(x, y - 1, 'a treetop has no picture over %s' % ('a stamp' if (x, y - 1) in plan.fixed else '"%s"' % c))


def _twins(r, plan):
    """two buildings of one width with their left edges in line look like a drawing board, not like a town"""
    big = [s for s in plan.placed if s['w'] * s['h'] >= 12]
    for i, a in enumerate(big):
        for b in big[i + 1:]:
            if a['w'] == b['w'] and abs(a['x'] - b['x']) <= 1 and abs(a['y'] - b['y']) > 1:
                r.look(b['x'], b['y'], 'as wide as the "%s" at %d,%d and in line with it: move one two or three tiles' % (a['what'], a['x'], a['y']))


def _mountain(r, m, g):
    """A mountain is a few long lines with flats between, not a texture: most of its plain top lies in runs of 4 and more"""
    from sheets import Sheet
    sheet = Sheet(m.game, m.secondary)
    if sheet.walls or r.numbers.get('water, share', 0) > 0.5:
        return
    flats = {sheet.letters[c]['rock']['flat'] for c in sheet.rocks if 'rock' in sheet.letters[c]}
    top = np.isin(g.ids, list(flats))
    if top.sum() < ROCK_TOP:
        return
    long_ = float((runs(top, 1)[top] >= LONG).mean())
    sizes = [len(p) for p in pieces(top)]
    r.numbers.update({'rock top in long runs': long_, 'flats': len(sizes), 'tiny flats': sum(n <= 3 for n in sizes)})
    if long_ < ROCK_FAIL:
        r.fail(None, None, 'the rock is a texture: only %.2f of its plain top lies in runs of %d and more. Draw 3 to 5 long outlines ("shelves") with flats of 3 to 9 tiles between them' % (long_, LONG))
    elif long_ < ROCK_LOOK:
        r.look(None, None, 'the rock is busy: %.2f of its plain top lies in runs of %d and more, most real mountains have %.2f' % (long_, LONG, ROCK_LOOK))


def _woods(r, m, g, kind):
    if kind != 'wild place' or (g.kind == 'tree').mean() < 0.4:
        return
    floor = float((g.walk & g.reach).mean())
    r.numbers['floor of the wood'] = floor
    if not WOODS_FLOOR[0] <= floor <= WOODS_FLOOR[1]:
        r.look(None, None, 'one can stand on %d%% of this wood; the real ones have %d to %d%%, 35 to 40 is right' % (100 * floor, 100 * WOODS_FLOOR[0], 100 * WOODS_FLOOR[1]))


def _views(r, g):
    for x, y, sight, moves in g.things['trainer']:
        way = next((v for k, v in SIDE.items() if moves == 'MOVEMENT_TYPE_FACE_' + k.upper()), None)
        if way and sight:
            a, b = x + way[0], y + way[1]
            if not g.inside(a, b) or not (g.walk[b, a] or g.wet[b, a]):
                r.look(x, y, 'a trainer who looks at a wall')
    for x, y in g.things['sign']:
        if g.inside(x, y) and g.walk[y, x]:
            r.look(x, y, 'a sign with no board: the text is there, the stamp is not')


def _rooms(r, g, plan):
    rooms = plan.d.get('rooms', [])
    if not rooms:
        return
    ground = g.walk & g.reach
    outside = ground.copy()
    seen = [(p[0], p[1]) for v in g.things.values() for p in v] + [(x, y) for x, y, _ in g.warps]
    for room in rooms:
        x0, y0, x1, y1 = room['box']
        outside[y0:y1 + 1, x0:x1 + 1] = False
        kinds = set(g.kind[y0:y1 + 1, x0:x1 + 1].ravel().tolist())
        if not room.get('thing'):
            r.look(x0, y0, 'the room "%s" has no thing of its own' % room.get('name'))
        elif not any(x0 <= x <= x1 and y0 <= y <= y1 for x, y in seen) and not kinds & {'tallgrass', 'water', 'flower', 'ledge', 'sign'}:
            r.look(x0, y0, 'nothing stands in the room "%s"' % room.get('name'))
    if outside.sum() > OUTSIDE_ROOMS * ground.sum():
        x, y = max(pieces(outside), key=len)[0]
        r.look(x, y, '%d%% of the ground is in no room' % (100 * outside.sum() / ground.sum()))
