"""Small things that stand on the worn rim of a ground, and bring a square of plain ground along there.

    MAPKIT_OVERLAY=<the tilesets> python3 -B tools/regions/RANSEI/ground/kit/rims.py [--mend] [--all] [Name ..]        (from the root; no name: every plan)

A thing's own tile for a rim (feet_on.py) still cannot show both the rim and the thing in the quarter where they meet: the game has one upper layer, and the thing
takes it. feet_on.py and slips.py do not see that. Here each tile is compared with what it ought to look like: the ground as it was laid, the thing over it.
--mend moves such a thing to the nearest place where nothing is lost: a stone or a bush six tiles away at most, all else three.
The castles, the gardens in the air, the floating rocks and the tower keep everything where it is, for their puzzles are laid out by it; and so does what belongs to its
place (STAYS), and what stands at a map's edge. No move is kept that opens or shuts a way, or comes
near a mark, a door, an exit, an item or a neck. --all counts the crowns of trees and the roofs of houses as well, which are never moved.
"""
import functools
import glob
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, '..', '..', '..', '..', 'mapkit')]
import gamedata
import lay
from slips import PLANS
from slips_mend import Text, held, same_ways, walked

MOST = 16                       # pixels of a tile that may differ before one sees it
BIG = 6                         # a thing of more tiles is a house, a tree or a monument: it stays
LOOSE = 'bush', 'boulder', 'small boulder', 'pebbles', 'crate'
STAYS = 'cart', 'scarecrow', 'springboard', 'button', 'light', 'melons', 'trays', 'hedge', 'bridge', 'well', 'plate', 'lever', 'bollard', 'net'
LAID_OUT = 'Castle', 'SkyGarden', 'FloatingRock', 'InfiniteTower', 'Shrine', 'MysteryRock', 'MysteriousRuins', 'ExpanseOfIdeals'
seen = []
was = lay._fit


def fit(board, x, y, tile, laid):
    got = was(board, x, y, tile, laid)
    seen.append((x, y, tile, laid, got))
    return got


lay._fit = fit


@functools.lru_cache(None)
def quarter(tiles, *words):
    from PIL import Image
    im = Image.new('RGBA', (8, 8), (0, 0, 0, 255))
    for w in words:
        if w:
            s = tiles._piece(w)
            im.paste(s, (0, 0), s)
    return im.convert('RGB').tobytes()


@functools.lru_cache(None)
def lost(tiles, lawns, tile, laid, got):
    """how many pixels of a thing's tile are not as they ought to be on the ground that was laid there"""
    a, b, first = tiles.parts(laid), tiles.parts(got), tiles.parts(tile)
    n = 0
    for k in range(4):
        if first[k] not in lawns:                                    # the thing itself reaches down into the lower layer there
            continue
        over = first[k + 4]
        ought, here = quarter(tiles, a[k], a[k + 4], over), quarter(tiles, b[k], b[k + 4])
        n += sum(ought[i:i + 3] != here[i:i + 3] for i in range(0, 192, 3))
    return n


def read(path):
    import plan as plans
    seen.clear()
    made = plans.read(path)
    board = lay.Board(made.sheet, made.letters, made.high, made.fixed, made.under)
    board.mist, board.placed = made.mist, made.placed
    lay.lay(board, None)
    s = made.sheet
    tiles = gamedata.tiles(s.primary, s.secondary, s.game)
    lawns = frozenset(w for i in s.letters.get('.', {}).get('fill', ()) for w in tiles.parts(i)[:4])
    bad = {}
    for x, y, tile, laid, got in seen:
        if laid == lay.NONE or tile < s.split or laid < s.split:
            continue
        n = lost(tiles, lawns, tile, laid, got)
        if n > MOST:
            bad[x, y] = n
    return made, bad


def things(made, bad):
    """[(thing, its bad tiles)]; a tile belongs to what was put there last"""
    owner = {}
    for i, s in enumerate(made.placed):
        for y in range(s['y'], s['y'] + s['h']):
            for x in range(s['x'], s['x'] + s['w']):
                owner[x, y] = i
    out = {}
    for at in bad:
        if at in owner:
            out.setdefault(owner[at], []).append(at)
    return [(made.placed[i], v) for i, v in sorted(out.items())]


def small(s):
    return not s['door'] and s['w'] * s['h'] <= BIG


NEAR = sorted(((a, b) for a in range(-6, 7) for b in range(-6, 7) if a or b), key=lambda q: (abs(q[0]) + abs(q[1]), q))


def mend(path):
    if any(w in os.path.basename(path) for w in LAID_OUT):
        return 0, 0, 0
    text = Text(path)
    made, bad = read(path)
    first = sum(len(v) for s, v in things(made, bad) if small(s))
    if not first:
        return 0, 0, 0
    ways, moved, given_up = walked(path), 0, set()
    while True:
        for s, tiles in things(made, bad):
            key = s['what'], s['x'], s['y']
            if small(s) and key not in given_up:
                break
        else:
            break
        given_up.add(key)
        stay, before = held(made), text.raw
        own = {(s['x'] + a, s['y'] + b) for a in range(s['w']) for b in range(s['h'])}
        if own & stay or any(w in s['what'] for w in STAYS) or any(a in (0, made.w - 1) or b in (0, made.h - 1) for a, b in own):
            continue
        for clean, dx, dy in [(c, *q) for c in (True, False) for q in NEAR]:     # first where nothing of it is lost, then where less is
            if abs(dx) + abs(dy) > (6 if s['what'] in LOOSE else 2 + clean):
                continue
            to = {(a + dx, b + dy) for a, b in own}
            if any(not (0 < a < made.w - 1 and 0 < b < made.h - 1) or (a, b) in stay or ((a, b) in made.fixed and (a, b) not in own)
                   or made.sheet.letters.get(made.letters[b][a], {}).get('solid') and (a, b) not in own or made.sheet.letters.get(made.letters[b][a], {}).get('level') == 1 or made.letters[b][a] in 'S'
                   for a, b in to):
                continue
            if any(b + 1 < made.h and (a, b + 1) not in to and made.letters[b + 1][a] in 'Tn' for a, b in to):       # a tree's crown hangs over it
                continue
            if not text.move(s['what'], s['x'], s['y'], (s['x'] + dx, s['y'] + dy)):
                break
            text.write(text.raw)
            try:
                then, worse = read(path)
                fine = len(worse) < len(bad) and not (clean and to & set(worse)) and same_ways(ways, walked(path))
            except Exception:                                        # the kit does not take such a plan
                fine = False
            if fine:
                made, bad, moved = then, worse, moved + 1
                given_up.add((s['what'], s['x'] + dx, s['y'] + dy))
                break
            text.write(before)
    return first, sum(len(v) for s, v in things(made, bad) if small(s)), moved


def main(args):
    names = [a for a in args if not a.startswith('--')]
    total = [0, 0, 0]
    for path in sorted(glob.glob(os.path.join(PLANS, '*.json'))):
        name = os.path.basename(path)[:-5]
        if names and name not in names and name[6:] not in names:
            continue
        if '--mend' in args:
            n = mend(path)
            if n[0]:
                print('%s: %d tiles -> %d, %d things moved' % (name, *n), flush=True)
        else:
            made, bad = read(path)
            at = [(s, v) for s, v in things(made, bad) if '--all' in args or small(s)]
            n = sum(len(v) for _, v in at), 0, 0
            if n[0]:
                print(name + ': ' + ', '.join('"%s" %d,%d (%d)' % (s['what'], s['x'], s['y'], max(bad[q] for q in v)) for s, v in at), flush=True)
        total = [a + b for a, b in zip(total, n)]
    print('%d tiles%s' % (total[0], ' -> %d, %d things moved' % tuple(total[1:]) if '--mend' in args else ''))
    return total[1 if '--mend' in args else 0]


if __name__ == '__main__':
    sys.exit(1 if main(sys.argv[1:]) else 0)
