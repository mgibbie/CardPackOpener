"""Draws Ransei's tilesets.

    python -B tools/ransei_tiles <folder for the data> [set ..] [--proof <folder>]

Writes <folder>/tilesets/emerald_ransei_* and pal_index.json, and the sheet tables tools/mapkit/sheets/ransei_*.json. A set is any file of
the folder `sets` with a `def make(general)` that returns (set, note): put a new one there and it is found. What sets share lies beside
this file and is called ransei*.py. The common ground (lawn, cliffs, stairs, water) is that of tools/hisui_tiles in Ransei's colours, and houses, small things
and rooms come from tools/paldea_tiles (only its helpers are read, never its sets). The sets have a folder of their own so that one may be called `cave` or `rooms`, though a helper of
tools/kalos_tiles has that name too: a set is never imported by anybody. The builder and the canvas are those of tools/kalos_tiles.
The game's data is only read. The same source gives the same bytes.
"""
import argparse
import importlib.util
import json
import os
import re
import shutil
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
OWN = os.path.join(HERE, 'sets')
SHEETS = os.path.join(ROOT, 'tools', 'mapkit', 'sheets')
sys.path[:0] = [HERE, os.path.join(ROOT, 'tools', 'paldea_tiles'), os.path.join(ROOT, 'tools', 'hisui_tiles'), os.path.join(ROOT, 'tools', 'kalos_tiles'), os.path.join(ROOT, 'tools', 'mapkit')]


def found():
    """{set: (file, function)}. A file of sets/ holds one `make(general)`, which is named as the file is, or a kingdom's `make_<set>(general)`, many"""
    out = {}
    for f in sorted(os.listdir(OWN)):
        if f.endswith('.py') and not f.startswith('_'):
            with open(os.path.join(OWN, f), encoding='utf8') as h:
                for many in re.findall(r'^def make(_\w+)?\(', h.read(), re.M):
                    name = many[1:] if many else f[:-3]
                    assert name not in out, 'two sets are called ' + name
                    out[name] = (f[:-3], 'make' + many)
    return out


SETS = found()


def load(name):
    """the function that makes the set"""
    file, call = SETS[name]
    spec = importlib.util.spec_from_file_location('ransei_set_' + file, os.path.join(OWN, file + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return getattr(module, call)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('data')
    p.add_argument('sets', nargs='*', help='all of them when none is named: ' + ', '.join(SETS))
    p.add_argument('--proof', help='a folder for one picture per set')
    a = p.parse_args()
    import gamedata
    import hisui
    general = gamedata.read('tilesets/emerald_general_pal.json')['pals'][:6]
    with open(os.path.join(HERE, 'feet_on.json'), encoding='utf8') as f:        # written by kit/feet_on.py from the plans
        feet_on = json.load(f)
    stems, bad = [], False
    for name in a.sets or SETS:
        s, notes = load(name)(general)
        own = len(s.meta)
        s.feet_on = feet_on.get(s.name, ())
        hisui.finish(s)
        print('%-10s %4d pieces, %3d metatiles (%d of its own, the rest shows props on other grounds), %d palettes; %s' % (name, len(s.pieces) - len(s.free), len(s.meta), own, len(s.banks), ', '.join('%s %s' % kv for kv in s.used.items())))
        if a.proof:
            import hisui_proof
            os.makedirs(a.proof, exist_ok=True)
            hisui_proof.contact(s, os.path.join(a.proof, name + '.png'))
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
