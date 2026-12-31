"""Draws Alola's outdoor tilesets.

    python -B tools/alola_tiles <folder for the data> [set ..] [--proof <folder>]

Writes <folder>/tilesets/emerald_alola_* and pal_index.json, and the sheet tables tools/mapkit/sheets/alola_*.json. The builder, the
canvas and the grounds are those of tools/kalos_tiles, unchanged. The game's data is only read. The same source gives the same bytes.
"""
import argparse
import importlib
import json
import os
import shutil
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
sys.path[:0] = [HERE, os.path.join(ROOT, 'tools', 'kalos_tiles'), os.path.join(ROOT, 'tools', 'mapkit')]
SHEETS = os.path.join(ROOT, 'tools', 'mapkit', 'sheets')


def sets():
    """every module of this folder that draws a set, that is has a make(general)"""
    out = []
    for f in sorted(os.listdir(HERE)):
        if f.endswith('.py') and not f.startswith('_'):
            with open(os.path.join(HERE, f), encoding='utf8') as h:
                if '\ndef make(' in h.read():
                    out.append(f[:-3])
    return out


def save(s, data, notes):
    """the builder names its table kalos_<set>.json; ours is alola_<set>.json"""
    with tempfile.TemporaryDirectory() as folder:
        stem = s.save(data, folder, notes)[0]
        made = os.listdir(folder)[0]
        shutil.move(os.path.join(folder, made), os.path.join(SHEETS, made.replace('kalos_', '')))
    return stem


def island_sets(s, data, notes):
    """the set in the green of its island, then once more for every other island that uses it: the same numbers, other colours"""
    stems, plain = [], s.name
    for k, (name, land) in enumerate(islands.names(plain)):
        s.name, was = name, islands.worn(s, land)
        if land:
            s.table['dress'] = 'gTileset_AlolaGreen' + land
            stems.append(islands.dress(data, land))
        if not k:
            stems.append(save(s, data, notes))
        else:
            with tempfile.TemporaryDirectory() as folder:
                stem = s.save(data, folder, notes)[0]
            stems.append(stem)
            with open(os.path.join(SHEETS, '%s.json' % stem.replace('emerald_', '')), 'w', encoding='utf8', newline='\n') as f:
                f.write(json.dumps({'set': name, 'game': 'emerald', 'notes': '%s in the green of %s: its letters, its things, its numbers' % (plain, land),
                                    'like': plain, 'dress': s.table['dress']}, indent=1) + '\n')
        s.colours, s.general = was
    s.name = plain
    return stems


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('data')
    p.add_argument('sets', nargs='*')
    p.add_argument('--proof', help='a folder for one picture per set')
    a = p.parse_args()
    global islands
    import gamedata
    import build
    import doormats
    import islands
    import joins
    import mixes
    import room
    build.Set = room.Set                                       # it makes room for itself
    general = gamedata.read('tilesets/emerald_general_pal.json')['pals'][:6]
    stems = []
    for name in a.sets or sets():
        s, notes = importlib.import_module(name).make(general)
        doormats.lay(s)
        left = joins.finish(s)
        if left:
            print('         no room for: ' + ', '.join(left))
        done, dropped, lost = mixes.fill(s)
        if done or dropped:
            print('         %d tiles of stamps over other grounds%s%s' % (done, ', no room for %d' % dropped if dropped else '', ', %d corners of an edge left out' % lost if lost else ''))
        print('%-8s %4d pieces, %3d metatiles, %d palettes, pieces drawn as one up to %d apart; %s' % (name, len(s.pieces), len(s.meta), len(s.banks), getattr(s, 'worst', 0), ', '.join('%s %s' % kv for kv in s.used.items())))
        if a.proof:
            import proof
            os.makedirs(a.proof, exist_ok=True)
            proof.contact(s, os.path.join(a.proof, name + '.png'))
        if len(s.pieces) > 512 or len(s.meta) > 512:
            print('         too much: 512 of each at most')
            continue
        stems += island_sets(s, a.data, notes)
    index = os.path.join(a.data, 'tilesets', 'pal_index.json')
    names = gamedata.read('tilesets/pal_index.json')
    if os.path.exists(index):
        with open(index, encoding='utf8') as f:
            names += json.load(f)
    with open(index, 'w', encoding='utf8', newline='\n') as f:
        json.dump(sorted(set(names + stems)), f)


main()
