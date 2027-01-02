"""Which small things the plans put with their feet on the worn rim of a ground (a stone half on the sand, a lantern at the kerb), for the tilesets to draw:

    MAPKIT_OVERLAY=<the tilesets> python3 -B tools/regions/PALDEA/ground/kit/feet_on.py [--check]        (from the root)

Adds to tools/paldea_tiles/feet_on.json {set: [[the thing's tile, the rim's tile]]}. Without a tile of its own such a thing brings a square of lawn onto the
sand. Then draw the sets named here (`python -B tools/paldea_tiles <data> <set>`) and run it once more: a full sheet may have let another one go.
--check writes nothing and fails when a sheet with room lacks one."""
import collections, glob, json, os, sys
sys.dont_write_bytecode = True; sys.path.insert(0, 'tools/mapkit')
import gamedata, lay, plan
G, OUT = 'tools/regions/PALDEA/ground/', 'tools/paldea_tiles/feet_on.json'
have = json.load(open(OUT)) if os.path.exists(OUT) else {}
want, where, was, now = collections.defaultdict(set), collections.defaultdict(list), lay._fit, None


def lower(sheet, i):
    own = i >= sheet.split
    return gamedata.metatiles(sheet.secondary if own else sheet.primary, not own, sheet.game)['metatiles'][i % sheet.split][:4]


def fit(board, x, y, tile, laid):
    got, s = was(board, x, y, tile, laid), board.sheet
    group = s.fits.get(tile)
    if group and laid >= s.split and tile != laid and str(laid) not in group['on'] and lower(s, got) != lower(s, laid):
        want[s.secondary].add((group['tiles'][0], laid)); where[s.secondary].append((now, x, y))
    return got


lay._fit = fit
for f in sorted(glob.glob(G + 'plans/*.json')):
    now = os.path.basename(f)[6:-5]; plan.Built(plan.read(f))
new = {k: sorted(v) for k, v in want.items()}
for k, v in sorted(new.items()):
    print(k, len(v), 'pairs on', len(where[k]), 'tiles:', ' '.join('%s %d,%d' % w for w in where[k][:3]))
if '--check' not in sys.argv:
    out = {k: sorted({tuple(p) for p in have.get(k, [])} | set(new.get(k, []))) for k in {*have, *new}}
    with open(OUT, 'w', newline='\n') as f:
        f.write('{\n' + ',\n'.join('"%s": %s' % (k, json.dumps(out[k])) for k in sorted(out)) + '\n}\n')
print(sum(map(len, where.values())), 'tiles with a square of another ground')
sys.exit(1 if '--check' in sys.argv and new else 0)
