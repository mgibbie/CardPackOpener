"""The names of a place, for whoever writes what happens there: layouts/<LAYOUT_ID>.spots.json beside the layout.

spots   one tile each: a plan's "marks", a sign with a "name", a stamp without a door that has one
doors   the tiles that act as a door, and the way one walks into it: a stamp's "name", a warp's "name"
areas   [x0, y0, x1, y1], both ends in: a plan's "areas"
edges   the open stretch of a side: the plan's "exits"
A name is given once in the whole place. Move a house in the plan and its door moves in here.
"""
import re

NAME = re.compile(r'^[a-z0-9]+(-[a-z0-9]+)*$')
ARROWS = {0x62: 'right', 0x63: 'left', 0x64: 'up', 0x65: 'down'}
WAYS = {'up': (0, -1), 'down': (0, 1), 'right': (1, 0), 'left': (-1, 0)}
COMPASS = {'up': 'north', 'down': 'south', 'left': 'west', 'right': 'east'}


def of(plan, g):
    """(the spots file or {}, [(x, y, what is wrong)]) of a laid plan; g is the Ground of its map"""
    out, wrong, taken = {'layout': plan.layout_id, 'spots': {}, 'doors': {}, 'areas': {}, 'edges': {}}, [], {}
    met = lambda c: g.inside(*c) and bool(g.reach[c[1], c[0]] or any(g.reach[b, a] for a, b in g.facing(c)))

    def name(n, what, at):
        if not isinstance(n, str) or not NAME.match(n):
            wrong.append((*at, 'the name "%s": small letters, digits and "-" only' % n))
        elif n in taken:
            wrong.append((*at, 'the name "%s" is given twice (%s, %s)' % (n, taken[n], what)))
        else:
            taken[n] = what
            return True

    for n, what, at in plan.names:
        if what == 'stamp':
            tiles = [(at['x'] + a, at['y'] + b) for b in reversed(range(at['h'])) for a in sorted(range(at['w']), key=lambda a: abs(2 * a + 1 - at['w']))]
            at = next((c for c in tiles if c in plan.fixed and met(c)), tiles[0])
        if not name(n, 'a spot', at):
            continue
        if not g.inside(*at):
            wrong.append((None, None, 'the spot "%s" at %d,%d is not on the map' % (n, *at)))
        elif g.walk[at[1], at[0]] and not g.reach[at[1], at[0]]:
            wrong.append((*at, 'nobody can walk to the spot "%s": the way there is shut' % n))
        elif not met(at):
            wrong.append((*at, 'nobody can stand on or in front of the spot "%s"' % n))
        out['spots'][n] = list(at)
    for n, door in plan.doors.items():
        at = sorted(set(door['at']))
        if not name(n, 'a door', at[0]):
            continue
        off = [c for c in at if not g.inside(*c)]
        if off:
            wrong.append((None, None, 'the door "%s" at %d,%d is not on the map' % (n, *off[0])))
            continue
        if len(at) > 1 and not all(any(abs(a - x) + abs(b - y) == 1 for a, b in at) for x, y in at):
            wrong.append((*at[0], 'the tiles of the door "%s" do not touch; two doors have two names' % n))
        way = door['from'] or _way(g, at)
        if way not in WAYS:
            wrong.append((*at[0], 'the door "%s" can be walked into from no side; say "from": up, down, left or right' % n))
        out['doors'][n] = {'at': [list(c) for c in at], 'from': way}
    for n, box in plan.d.get('areas', {}).items():
        x0, y0, x1, y1 = box
        if not name(n, 'an area', (x0, y0)):
            continue
        if not (g.inside(x0, y0) and g.inside(x1, y1) and x0 <= x1 and y0 <= y1):
            wrong.append((None, None, 'the area "%s" %s is not on the map' % (n, list(box))))
        elif not g.reach[y0:y1 + 1, x0:x1 + 1].any():
            wrong.append((x0, y0, 'nobody can get into the area "%s"' % n))
        out['areas'][n] = list(box)
    named = bool(taken) or bool(plan.place)
    for e in plan.exits:
        side = COMPASS[e['side']]
        n = next(k for k in [side] + ['%s-%d' % (side, i) for i in range(2, 99)] if k not in out['edges'])
        if name(n, 'an edge', (None, None)):
            out['edges'][n] = {'from': e['from'], 'to': e['to']}
    return out if named else {}, wrong


def _way(g, at):
    """which way one walks into a door: as its arrow says, else up, else from where there is ground"""
    says = {ARROWS[b] for b in (g.m.behavior(*c) for c in at) if b in ARROWS}
    if says:
        return says.pop() if len(says) == 1 else None
    for way, (a, b) in WAYS.items():
        for x, y in at:
            c = (x - a, y - b)
            if g.inside(*c) and c not in at and g.walk[c[1], c[0]]:
                return way
    return None
