"""A yard of lawn for each house whose picture would bring a square of lawn onto a road, a plaza or the water.

    MAPKIT_OVERLAY=<the tilesets> python3 -B tools/regions/RANSEI/ground/kit/yards.py [Name ..]        (from the root; writes the plans)

Under the house and one tile round it (not before its front) road, sand and water become lawn. Nothing is kept that shuts a way, or opens one.
"""
import glob
import os
import sys

from slips import PLANS, read, squares
from slips_mend import Text, same_ways, walked

HOUSES = 'house', 'hut', 'shop', 'farm', 'bell on a post'


def yard(path):
    done = []
    for what, x, y, at, g in list(squares(*read(path))):
        if '.' not in g or what not in (*HOUSES, 'small house'):
            continue
        made, _ = read(path)
        one = next(s for s in made.placed if (s['what'], s['x'], s['y']) == (what, x, y))
        text = Text(path)
        rows, before, ways = text.rows()[2], text.raw, walked(path)
        for ring in (1, 0):
            cells = {(a, b): '.' for b in range(max(1, y - ring), y + one['h']) for a in range(max(1, x - ring), min(made.w - 1, x + one['w'] + ring)) if rows[b][a] in 'dbpm'}
            text.put(cells)
            text.write(text.raw)
            try:
                fine = same_ways(ways, walked(path)) and not any(q[:3] == (what, x, y) and '.' in q[4] for q in squares(*read(path)))
            except Exception:
                fine = False
            if fine:
                done.append('%s %d,%d ring %d' % (what, x, y, ring))
                break
            text.write(before)
        else:
            done.append('%s %d,%d STAYS' % (what, x, y))
    return done


if __name__ == '__main__':
    for path in sorted(glob.glob(os.path.join(PLANS, '*.json'))):
        name = os.path.basename(path)[6:-5]
        if not sys.argv[1:] or name in sys.argv[1:]:
            d = yard(path)
            if d:
                print(name + ': ' + '; '.join(d))
