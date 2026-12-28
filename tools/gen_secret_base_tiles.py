# gen_secret_base_tiles.py: the tile sheets of EMERALD's six kinds of SECRET BASE, from the decomp, for overworld/engine.js.
#
# The export has the metatiles they share but none of the six sheets (the .tiles live a folder deeper than every other
# tileset's), so every base was a black room (2026-12-28). A kind's palettes 0-5 are the primary's and 6-12 its own, so
# each kind gets both sheets, coloured, in the engine's layout: 16 bands, one a palette.
#
# overworld/secretbase_gfx/<kind>.png (its own tiles) and <kind>_primary.png (the shared ones)
#
#   python tools/gen_secret_base_tiles.py [--check]       (MAGEPUNK66 set)
import os
import sys

from PIL import Image

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SRC = os.path.join(os.environ['MAGEPUNK66'], 'Reference', 'pokeemerald', 'data', 'tilesets')
OUT = os.path.join(REPO, 'overworld', 'secretbase_gfx')
KINDS = ['red_cave', 'brown_cave', 'yellow_cave', 'blue_cave', 'tree', 'shrub']
FIRST = os.path.join(SRC, 'primary', 'secret_base')


def pal(folder, i):
    with open(os.path.join(folder, 'palettes', f'{i:02d}.pal'), encoding='ascii') as f:
        return [tuple(map(int, line.split())) for line in f.read().split('\n')[3:19]]


def sheet(tiles, pals):
    w, h = tiles.size
    px = tiles.tobytes()
    out = Image.new('P', (w, h * 16))   # colour 0 = nothing; band b's colour c = b * 16 + c
    out.putpalette([v for p in pals for c in p for v in c])
    out.putdata([b * 16 + (v & 15) if b < 13 and v & 15 else 0 for b in range(16) for v in px])
    return out


bad = []
for kind in KINDS:
    own = os.path.join(SRC, 'secondary', 'secret_base', kind)
    pals = [pal(FIRST if i < 6 else own, i) for i in range(13)]
    for name, folder in ((kind + '_primary', FIRST), (kind, own)):
        im, path = sheet(Image.open(os.path.join(folder, 'tiles.png')), pals), os.path.join(OUT, name + '.png')
        if '--check' in sys.argv:
            if not os.path.exists(path) or Image.open(path).convert('RGBA').tobytes() != (im.info.update(transparency=0) or im).convert('RGBA').tobytes():
                bad.append(name)
            continue
        os.makedirs(OUT, exist_ok=True)
        im.save(path, optimize=True, transparency=0)
if bad:
    sys.exit(f'overworld/secretbase_gfx is not what the source gives ({", ".join(bad)}): run python tools/gen_secret_base_tiles.py')
print(len(KINDS), 'kinds of base')
