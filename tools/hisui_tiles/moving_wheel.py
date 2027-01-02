"""The water wheel of JUBILIFE VILLAGE goes round. Run it after the kit, which cannot do this:

  python -B -m tools.mapkit.moving HISUI --data <tilesets> --out <folder>
  python -B tools/hisui_tiles/moving_wheel.py --data <tilesets> --out <folder>      (--region RANSEI: the same wheel at Aurora)

The wheel is drawn from mirrored quarters, so one picture a tile would turn its sides against each other. But the copies of a
tile always stand in different quarters of their blocks, and a film may hold a picture for each quarter ("places", see
tools/tile_motion_kit.py). Rim, inner ring, hub and foam stand as they are drawn; paddles and spokes are drawn anew for every
turn. After an eighth of the way round, one spoke stands where the next one stood, and the film is back at the sheet's picture."""
import argparse
import math
import os
import sys

import numpy as np

sys.dont_write_bytecode = True
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, ROOT)
from tools.mapkit import moving as kit  # noqa: E402

SETS, THING, NAME = {'HISUI': 'gTileset_HisuiVillage', 'RANSEI': 'gTileset_RanseiAurora'}, 'water wheel', 'wheel'
DARK, PADDLE, WOOD = 0x2a2830, 0x6a4832, 0x966c4a
LINES = {'RANSEI': 0x302428}           # the outline's colour where a region has its own
TURNS, MS = 12, 133.936               # an eighth of the way round in 1.6 seconds
SPOKES, PADDLES = 8, 16
HUB, INNER, RING, RIM = 3.7, 11.9, 13.9, 19.6     # from the middle: hub, spokes, inner ring, paddles, rim


def turned(col, a):
    """the wheel as colours, turned by the angle a (EMPTY: see through)"""
    out = col.copy()
    h, w = col.shape
    for y in range(h):
        for x in range(w):
            u, v = x - (w - 1) / 2, y - (h - 1) / 2
            r, at = math.hypot(u, v), math.atan2(v, u) - a
            if HUB < r < INNER:
                d = abs(r * math.sin((at + math.pi / SPOKES) % (2 * math.pi / SPOKES) - math.pi / SPOKES))
                out[y, x] = WOOD if d < 1.05 else DARK if d < 2.1 else kit.EMPTY
            elif RING < r < RIM and col[y, x] in (DARK, PADDLE):
                d = abs((at + math.pi / PADDLES) % (2 * math.pi / PADDLES) - math.pi / PADDLES)
                out[y, x] = DARK if r * d < 1.4 else PADDLE
    return out


def main(argv=None):
    ap = argparse.ArgumentParser(prog='moving_wheel')
    ap.add_argument('--data', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--tree', default=ROOT)
    ap.add_argument('--region', default='HISUI', choices=list(SETS))
    a = ap.parse_args(argv)
    global DARK
    DARK = LINES.get(a.region, DARK)
    sheet = next(d for d in kit.sheets_of(a.tree, a.region).values() if d['set'] == SETS[a.region])
    pair = kit.Pair(sheet, [a.data])
    layers = kit.Scene(pair, sheet['things'][THING]['ids']).layers
    still = np.full_like(layers[1][0], kit.EMPTY)
    for col, tile, *_ in layers:        # the river under the wheel is General's: here it is see through
        own = (tile >= 0) & (col != kit.EMPTY)
        still[own] = col[own]
    views = [still] + [turned(still, 2 * math.pi / SPOKES * t / TURNS) for t in range(1, TURNS)]

    films, faults = {}, []              # (tile, quarter): its picture at each turn
    for col, tile, at, pal, ent in layers:
        for y in range(0, still.shape[0], 8):
            for x in range(0, still.shape[1], 8):
                t, q, film = int(tile[y, x]), y % 16 // 4 + x % 16 // 8, []
                if t < 0:
                    continue
                for view in views:
                    px = pair.idx[t].tolist()
                    for b in range(8):
                        for c in range(8):
                            want = int(view[y + b, x + c])
                            if want != col[y + b, x + c]:
                                px[int(at[y + b, x + c])] = pair.entry_for(int(pal[y, x]), want, 0)[0]
                    film.append(px)
                if films.setdefault((t, q), film) != film:
                    faults.append(f'tile {t} stands twice in quarter {q}')
    moving = sorted({t for (t, q), f in films.items() if any(p != f[0] for p in f)})
    others = {(e & 0x3FF) - pair.count for i, es in enumerate(pair.own['tiles']) for e in es or [] if i + pair.count not in {b for r in sheet['things'][THING]['ids'] for b in r}}
    faults += [f'tile {t} also stands in something that does not turn' for t in moving if t in others]

    doc = kit.kit.read(pair.stem + '_anim.json', [a.out]) or {'groups': []}
    doc['groups'] = [g for g in doc['groups'] if g['name'] != NAME]
    run = []
    for t in moving + [None]:
        if run and (t is None or t != run[-1] + 1):
            frames, places = [], []
            for q in range(4):
                places.append([])
                for k in range(TURNS):
                    f = [films[i, q][k] if (i, q) in films else pair.idx[i].tolist() for i in run]
                    if f not in frames:
                        frames.append(f)
                    places[q].append(frames.index(f))
            doc['groups'].append(kit.kit.group(NAME, run[0], frames, range(TURNS), every=MS, places=places))
            run = []
        run.append(t)
    doc['groups'].sort(key=lambda g: g['at'])
    kit.kit.write(a.out, pair.stem, doc)
    kit.kit.index(a.out, [pair.stem])
    faults += kit.kit.check(pair.stem, doc, [a.out, a.data])
    for f in faults:
        print('FAULT', f)
    print(f'{pair.stem}: {THING}, {len(moving)} tiles x{TURNS} @{MS}ms:', f'{len(faults)} faults' if faults else 'no faults')
    return 1 if faults else 0


if __name__ == '__main__':
    sys.exit(main())
