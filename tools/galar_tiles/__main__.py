"""Draws Galar's tilesets.

    python -B tools/galar_tiles <folder for the data> [set ..] [--proof <folder>]

Writes <folder>/tilesets/emerald_galar_* and pal_index.json, and the sheet tables tools/mapkit/sheets/galar_*.json. A set is any file of
this folder with a `def make(general)`: put a new one here and it is found. The builder and the canvas are those of tools/kalos_tiles.
The game's data is only read. The same source gives the same bytes.
"""
import argparse
import importlib
import json
import os
import re
import shutil
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
KALOS = os.path.join(ROOT, 'tools', 'kalos_tiles')
sys.path[:0] = [HERE, KALOS, os.path.join(ROOT, 'tools', 'mapkit')]
SHEETS = os.path.join(ROOT, 'tools', 'mapkit', 'sheets')


def modules():
    """(every module of this folder that draws a set, those whose name a helper of ours or of Kalos has already)"""
    out, taken = [], []
    for f in sorted(os.listdir(HERE)):
        if f.endswith('.py') and not f.startswith('_') and f != 'moving.py':          # (that one is a table for the kit)
            if os.path.exists(os.path.join(KALOS, f)) or os.path.exists(os.path.join(ROOT, 'tools', 'mapkit', f)):
                taken.append(f)
            with open(os.path.join(HERE, f), encoding='utf8') as h:
                if re.search(r'^def make\(', h.read(), re.M):
                    out.append(f[:-3])
    return out, taken


SETS, TAKEN = modules()


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('data')
    p.add_argument('sets', nargs='*', help='all of them when none is named: ' + ', '.join(SETS))
    p.add_argument('--proof', help='a folder for one picture per set')
    a = p.parse_args()
    if TAKEN:
        sys.exit('rename %s: tools/kalos_tiles or tools/mapkit has a file of that name, and one would hide the other' % ', '.join(TAKEN))
    import galar
    import gamedata
    general = gamedata.read('tilesets/emerald_general_pal.json')['pals'][:6]
    stems, bad = [], False
    for name in a.sets or SETS:
        s, notes = importlib.import_module(name).make(general)
        galar.finish(s)
        galar.rare(s)
        print('%-10s %4d pieces, %3d metatiles, %d palettes; %s' % (name, len(s.pieces), len(s.meta), len(s.banks), ', '.join('%s %s' % kv for kv in s.used.items())))
        if a.proof:
            import galar_proof
            os.makedirs(a.proof, exist_ok=True)
            galar_proof.contact(s, os.path.join(a.proof, name + '.png'))
        if len(s.pieces) > 512 or len(s.meta) > 512:
            print('         too much: 512 of each at most; nothing is written')
            bad = True
            continue
        with tempfile.TemporaryDirectory() as folder:            # the builder names every table kalos_<set>.json
            stems.append(s.save(a.data, folder, notes)[0])
            for made in os.listdir(folder):
                shutil.move(os.path.join(folder, made), os.path.join(SHEETS, made.replace('kalos_', '')))
    index = os.path.join(a.data, 'tilesets', 'pal_index.json')
    names = gamedata.read('tilesets/pal_index.json')
    if os.path.exists(index):
        with open(index, encoding='utf8') as f:
            names += json.load(f)
    os.makedirs(os.path.dirname(index), exist_ok=True)
    with open(index, 'w', encoding='utf8', newline='\n') as f:
        json.dump(sorted(set(names + stems)), f)
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
