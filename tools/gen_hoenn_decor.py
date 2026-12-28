# gen_hoenn_decor.py: EMERALD's 120 decorations, from the decomp, for overworld/hoenn_decor.js.
#
# overworld/hoenn_decor.json   one row a decoration: name, group, price, where it may stand, its size, the metatiles it is
#                              made of (the SECRET BASE's own, drawn by the map itself) and where its picture is
# overworld/decor_gfx/hoenn.png  every picture: a thing of tiles as it looks in a base, a doll or cushion on nothing
#
#   python tools/gen_hoenn_decor.py [--check]       (MAGEPUNK66 set)
import json
import os
import re
import struct
import sys

from PIL import Image

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
P = os.path.join(os.environ['MAGEPUNK66'], 'Reference', 'pokeemerald')
OUT = os.path.join(REPO, 'overworld', 'hoenn_decor.json')
PNG = os.path.join(REPO, 'overworld', 'decor_gfx', 'hoenn.png')


def text(*p):
    with open(os.path.join(P, *p), encoding='utf-8') as f:
        return f.read()


def blob(*p):
    with open(os.path.join(P, *p), 'rb') as f:
        return f.read()


# ---- the SECRET BASE's tiles ----
SETS = [('primary', 'secret_base'), ('secondary', 'secret_base')]
META = [struct.unpack(f'<{len(b) // 2}H', b) for b in (blob('data/tilesets', *s, 'metatiles.bin') for s in SETS)]
RED = os.path.join('data', 'tilesets', 'secondary', 'secret_base', 'red_cave')
SHEETS = [Image.open(os.path.join(P, 'data/tilesets/primary/secret_base/tiles.png')), Image.open(os.path.join(P, RED, 'tiles.png'))]


def pal(path):
    return [tuple(map(int, line.split())) for line in open(path, encoding='ascii').read().split('\n')[3:19]]


PALS = [pal(os.path.join(P, 'data/tilesets/primary/secret_base/palettes' if i < 6 else os.path.join(RED, 'palettes'), f'{i:02d}.pal')) for i in range(13)]


def tile(v):
    n, sheet = v & 0x3FF, SHEETS[0]
    if n >= 512:
        n, sheet = n - 512, SHEETS[1]
    out = Image.new('RGBA', (8, 8))
    x, y = n % 16 * 8, n // 16 * 8
    if y + 8 > sheet.height:
        return out
    colours = PALS[v >> 12]
    for j in range(8):
        for i in range(8):
            c = sheet.getpixel((x + i, y + j)) & 15
            if c:
                out.putpixel((i, j), (*colours[c], 255))
    if v & 0x400:
        out = out.transpose(Image.FLIP_LEFT_RIGHT)
    if v & 0x800:
        out = out.transpose(Image.FLIP_TOP_BOTTOM)
    return out


def metatile(n):
    m = META[0][n * 8:n * 8 + 8] if n < 512 else META[1][(n - 512) * 8:(n - 512) * 8 + 8]
    out = Image.new('RGBA', (16, 16), (*PALS[0][0], 255))
    for k, v in enumerate(m):
        out.alpha_composite(tile(v), (k % 2 * 8, k % 4 // 2 * 8))
    return out


# ---- the decorations ----
LABELS = {m[1]: int(m[2], 16) for m in re.finditer(r'#define METATILE_SecretBase_(\w+)\s+(0x[0-9A-Fa-f]+)', text('include/constants/metatile_labels.h'))}
TILES = {m[1]: re.findall(r'DECOR_TILE\((\w+)\)|(OBJ_EVENT_GFX_\w+)', m[2]) for m in re.finditer(r'DecorGfx_(\w+)\[\] = \{(.*?)\};', text('src/data/decoration/tiles.h'), re.S)}
INFO = {m[1]: m[2] for m in re.finditer(r'\[OBJ_EVENT_GFX_(\w+)\]\s*=\s*&gObjectEventGraphicsInfo_(\w+)', text('src/data/object_events/object_event_graphics_info_pointers.h'))}
PICS = {m[1]: m[2] for m in re.finditer(r'sPicTable_(\w+)\[\] = \{\s*obj_frame_tiles\(gObjectEventPic_(\w+)\)', text('src/data/object_events/object_event_pic_tables.h'))}
FILES = {m[1]: m[2] for m in re.finditer(r'gObjectEventPic_(\w+)\[\] = INCBIN_U32\("([^"]+)\.4bpp"\)', text('src/data/object_events/object_event_graphics.h'))}

rows, pictures = [], []
for m in re.finditer(r'\[DECOR_(\w+)\] =\s*\{(.*?)\n    \}', text('src/data/decoration/header.h'), re.S):
    if m[1] == 'NONE':
        continue
    f = dict(re.findall(r'\.(\w+) = (?:_\(")?([^",\n]+)', m[2]))
    w, h = map(int, f['shape'].replace('DECORSHAPE_', '').split('x'))
    row = {'id': m[1].lower(), 'name': f['name'].replace('é', 'e'), 'cat': f['category'].replace('DECORCAT_', '').lower(),
           'on': f['permission'].replace('DECORPERM_', '').lower(), 'price': int(f['price']), 'w': w, 'h': h}
    gfx = TILES[f['tiles'].replace('DecorGfx_', '')]
    if gfx[0][1]:
        path = FILES[PICS[INFO[gfx[0][1].replace('OBJ_EVENT_GFX_', '')]]] + '.png'
        im = Image.open(os.path.join(P, path))
        colours = im.getpalette()
        pic = Image.new('RGBA', im.size)
        for j in range(im.height):
            for i in range(im.width):
                c = im.getpixel((i, j))
                if c:
                    pic.putpixel((i, j), (*colours[c * 3:c * 3 + 3], 255))
    else:
        row['tiles'] = [LABELS[t] for t, _ in gfx]
        assert len(row['tiles']) == w * h, m[1]
        pic = Image.new('RGBA', (w * 16, h * 16))
        for k, n in enumerate(row['tiles']):
            pic.paste(metatile(n), (k % w * 16, k // w * 16))
    assert len(row['id']) <= 16, row['id']   # (the server keeps 16 letters of a placed thing's name: mp.mjs base-save)
    rows.append(row)
    pictures.append(pic)
assert len(rows) == 120

# ---- one sheet, tallest first ----
SW = 256
x = y = line = 0
place = {}
for k in sorted(range(120), key=lambda k: (-pictures[k].height, k)):
    p = pictures[k]
    if x + p.width > SW:
        x, y, line = 0, y + line, 0
    place[k] = (x, y)
    x, line = x + p.width, max(line, p.height)
sheet = Image.new('RGBA', (SW, y + line))
for k, (x, y) in place.items():
    sheet.paste(pictures[k], (x, y))
    rows[k]['pic'] = [x, y, pictures[k].width, pictures[k].height]

out = '[\n' + ',\n'.join(json.dumps(r, separators=(',', ':')) for r in rows) + '\n]\n'
if '--check' in sys.argv:
    same = open(OUT, encoding='utf-8').read() == out and Image.open(PNG).convert('RGBA').tobytes() == sheet.tobytes()
    sys.exit(0 if same else 'overworld/hoenn_decor.json or its sheet is not what the source gives: run python tools/gen_hoenn_decor.py')
os.makedirs(os.path.dirname(PNG), exist_ok=True)
with open(OUT, 'w', encoding='utf-8', newline='\n') as f:
    f.write(out)
sheet.save(PNG, optimize=True)
print(len(rows), 'decorations,', sheet.size)
