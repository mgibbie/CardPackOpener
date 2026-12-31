"""Draws Kalos's tilesets.

    python -B tools/kalos_tiles <folder for the data> [set ..] [--proof <folder>]

Writes <folder>/tilesets/emerald_kalos_* and pal_index.json (the names in the game's own list and the new ones), and the sheet
tables tools/mapkit/sheets/kalos_*.json. The game's data is only read. The same source gives the same bytes.
"""
import argparse
import importlib
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, '..', '..'))
sys.path[:0] = [HERE, os.path.join(ROOT, 'tools', 'mapkit')]
SETS = [s for s in ('town', 'city', 'routes', 'lumiose', 'landmarks', 'castle', 'palace', 'coast', 'island', 'harbour', 'hills', 'wood', 'forest', 'plant', 'snow', 'crystal', 'rooms', 'shop', 'stall', 'center',
                    'cafe', 'boutique', 'office', 'hotel', 'keep', 'court', 'tower', 'league', 'ruin', 'kitchen', 'haunt', 'laboratory', 'lysandre', 'powerhouse', 'station', 'aquarium',
                    'prism', 'maison', 'gymweb', 'gymrock', 'gymrink', 'gymtree', 'gymdoll', 'gymstars', 'gymice') if os.path.exists(os.path.join(HERE, s + '.py'))]


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('data')
    p.add_argument('sets', nargs='*')
    p.add_argument('--proof', help='a folder for one picture per set')
    a = p.parse_args()
    import gamedata
    general = gamedata.read('tilesets/emerald_general_pal.json')['pals'][:6]
    stems = []
    for name in a.sets or SETS:
        s, notes = importlib.import_module(name).make(general)
        print('%-8s %4d pieces, %3d metatiles, %d palettes; %s' % (name, len(s.pieces), len(s.meta), len(s.banks), ', '.join('%s %s' % kv for kv in s.used.items())))
        if a.proof:
            import proof
            proof.contact(s, os.path.join(a.proof, name + '.png'))
        if len(s.pieces) > 512 or len(s.meta) > 512:
            print('         too much: 512 of each at most')
            continue
        stems.append(s.save(a.data, os.path.join(ROOT, 'tools', 'mapkit', 'sheets'), notes)[0])
    index = os.path.join(a.data, 'tilesets', 'pal_index.json')
    names = gamedata.read('tilesets/pal_index.json')
    if os.path.exists(index):
        with open(index, encoding='utf8') as f:
            names += json.load(f)
    with open(index, 'w', encoding='utf8', newline='\n') as f:
        json.dump(sorted(set(names + stems)), f)


main()
