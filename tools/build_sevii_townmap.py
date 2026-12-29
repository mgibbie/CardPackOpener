#!/usr/bin/env python3
"""build_sevii_townmap.py - the SEVII ISLANDS' fly map picture, from pokefirered.

FireRed draws the Sevii Islands on three region map screens (islands 1-3, 4-5 and 6-7). Our fly map gives them ONE
page, which until now had no picture: seven named dots on an empty panel. This lifts the land and the sea routes off
each screen (everything that is not the sea's two stripe colours, minus the screen's black top bar and its BACK icon)
and sets the three groups on one sea.

It also prints each island's marker (the centre of its red dot) on the finished picture: SEVII_PX in
overworld/flydata.js is that list.

    python -B tools/build_sevii_townmap.py            (a preview in TEMP)
    python -B tools/build_sevii_townmap.py --write    (overworld/data/townmap/sevii.png; deploy the data after)
"""
import os
import struct
import sys

from PIL import Image

_REFS = [os.path.join(p, 'Magepunk66', 'Reference') for p in ('..', os.path.join('..', '..', '..'))]
REF = os.path.join(next((p for p in _REFS if os.path.isdir(p)), _REFS[0]), 'pokefirered', 'graphics', 'region_map')
OUT = os.path.join('overworld', 'data', 'townmap', 'sevii.png')
SEA = ((156, 213, 255), (164, 180, 255))
SIZE = (336, 232)
ICON = (194, 130, 216, 152)      # the BACK button drawn into every screen
# screen, where its land's top-left corner goes, and its towns' cells on FireRed's 22x15 grid
GROUPS = [
    ('sevii_123', (8, 12), {'ONE': (1, 8), 'TWO': (9, 9), 'THREE': (18, 12)}),
    ('sevii_45', (194, 8), {'FOUR': (3, 4), 'FIVE': (16, 11)}),
    ('sevii_67', (94, 110), {'SEVEN': (5, 8), 'SIX': (17, 5)}),
]


def screen(sheet, name):
    out = Image.new('RGB', (240, 160))
    ents = struct.unpack('<600H', open(os.path.join(REF, name + '.bin'), 'rb').read())
    for i, e in enumerate(ents):
        t = e & 0x3FF
        x, y = (t % 16) * 8, (t // 16) * 8
        tile = sheet.crop((x, y, x + 8, y + 8))
        if e & 0x400:
            tile = tile.transpose(Image.FLIP_LEFT_RIGHT)
        if e & 0x800:
            tile = tile.transpose(Image.FLIP_TOP_BOTTOM)
        out.paste(tile, ((i % 30) * 8, (i // 30) * 8))
    return out


def land(img):
    keep = {}
    for y in range(16, 160):
        for x in range(24, 216):
            if ICON[0] <= x < ICON[2] and ICON[1] <= y < ICON[3]:
                continue
            p = img.getpixel((x, y))
            if p not in SEA:
                keep[(x, y)] = p
    return keep


def main():
    sheet = Image.open(os.path.join(REF, 'region_map.png')).convert('RGB')
    out = Image.new('RGB', SIZE)
    for y in range(SIZE[1]):
        for x in range(SIZE[0]):
            out.putpixel((x, y), SEA[y // 2 % 2])
    for name, (ox, oy), towns in GROUPS:
        px = land(screen(sheet, name))
        x0, y0 = min(x for x, _ in px), min(y for _, y in px)
        x1, y1 = max(x for x, _ in px), max(y for _, y in px)
        assert ox + x1 - x0 < SIZE[0] and oy + y1 - y0 < SIZE[1], f'{name} runs off the picture'
        for (x, y), p in px.items():
            out.putpixel((x - x0 + ox, y - y0 + oy), p)
        for t, (c, r) in towns.items():
            print(f"{t:6} MAP_{t}_ISLAND: [{8 * c + 36 - x0 + ox}, {8 * r + 36 - y0 + oy}]")
    dest = OUT if '--write' in sys.argv else os.path.join(os.environ.get('TEMP', '/tmp'), 'sevii_townmap_preview.png')
    out.save(dest)
    print('wrote', dest, out.size)


main()
