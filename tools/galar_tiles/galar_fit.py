"""Stamps that do not stand on one ground alone: a bridge whose ends lie on the bank, a wall that begins on rock and ends on paving."""
from build import DOOR, Layer


def fitted(s, name, layers, grounds, walk=(), over=(), door=None, behaviour=None, high=None, on=1, note=None):
    """`grounds(x, y)`: the name of the ground under that cell (None: nothing is drawn there, as in a cell with no picture: the plan's own ground shows). `walk`: open cells; `over`: cells drawn over
    the player and walked behind; `behaviour`: {(x, y): number}; `high`: {(x, y): elevation}, 3 for a bridge over water."""
    layers = [Layer(*q) for q in layers]
    w, h = layers[0].canvas.w // 16, layers[0].canvas.h // 16
    before, m = len(s.pieces), len(s.meta)
    behaviour = behaviour or {}
    s.noting = bool(on)
    ids = [[s.cell(layers, x, y, s.grounds[grounds(x, y)] if grounds(x, y) else None, (x, y) in over, DOOR if door == (x, y) else behaviour.get((x, y), 0))
            if grounds(x, y) and any(q.canvas.px[y * 16:y * 16 + 16, x * 16:x * 16 + 16].any() for q in layers) else None for x in range(w)] for y in range(h)]
    s.noting = False
    t = {'ids': ids, 'solid': [[0 if i is None or (x, y) in walk or (x, y) in over else 1 for x, i in enumerate(r)] for y, r in enumerate(ids)],
         'over': [[1 if (x, y) in over and i is not None else 0 for x, i in enumerate(r)] for y, r in enumerate(ids)]}
    if high:
        t['elevation'] = [[high.get((x, y)) for x in range(w)] for y in range(h)]
    if door:
        t['door'] = list(door)
    if on:
        t['on'] = on
    if note:
        t['note'] = note
    s.things[name] = t
    s.used[name] = '%d/%d' % (len(s.pieces) - before, len(s.meta) - m)
    return s


def rows(*names):
    """grounds for `fitted`, one name for each row"""
    return lambda x, y: names[min(y, len(names) - 1)]


def quayside(x, y, near):
    """water in a stone basin: a coping all round, and the face of the far quay down to the water"""
    from galar import ripple
    from grounds import depth
    d, side = depth(x, y, near)
    if d > 13 or d > 5 and side not in ('n', 'nw', 'ne'):
        return ripple(x, y)
    if side in ('n', 'nw', 'ne'):
        if d < 4:
            return 'keek'[d] if d != 2 or x % 8 != 7 else 'f'
        if d < 11:
            return 'F' if d in (7, 10) or (x + (4 if d > 7 else 0)) % 8 == 7 else 'f'
        return 'kCB'[d - 11]
    along = x if side in ('s', 'sw', 'se') else y
    if side in ('w', 'sw', 'e', 'se'):
        return 'keekCB'[d] if d != 2 or along % 8 != 7 else 'f'
    return 'keek'[d] if d < 4 and (d != 2 or along % 8 != 7) else 'f' if d == 2 else ripple(x, y)


def basin(s, c='p', name='water between stone quays'):
    """surfable water with a stone rim on every side instead of the earth bank; ground "water" as from lake()"""
    from galar import WATER, way
    way(s, c, name, quayside, 'water', WATER, 0x10, level=1, coast=True, joins='C')
    s.grounds['water'] = s.meta[s.letters[c]['blob'][4] - 512][:4]
    s.grounds['water at its west quay'] = s.meta[s.letters[c]['blob'][3] - 512][:4]
