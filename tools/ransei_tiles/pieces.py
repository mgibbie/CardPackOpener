"""The moving pieces of RANSEI's castle puzzles (overworld/castle_puzzles.js), cut from the castles' own tiles, so that a ball
that rolls is the ball the map showed. What no castle has (a valve wheel, steel posts, bars) is drawn here in their colours.
  python pieces.py --data <folder with the built tilesets>     -> overworld/fx/ransei_pieces.png, overworld/castle_pieces.js
"""
import argparse, json, os, re
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
GROUND = os.path.join(ROOT, 'tools', 'regions', 'RANSEI', 'ground', 'layouts')
snake = lambda s: re.sub(r'(?<=[a-z0-9])(?=[A-Z])', '_', s).lower()


class Field:
    """One battlefield, drawn from its layout and its castle's own tileset (the shared tiles are left out: no piece has any)."""
    def __init__(s, kingdom, data):
        j = json.load(open(os.path.join(GROUND, f'LAYOUT_RANSEI_{kingdom.upper()}_CASTLE_FIELD.json')))
        stem = snake(j['secondary_tileset'].replace('gTileset_', ''))
        s.map, s.tiles = j['map'], json.load(open(os.path.join(data, f'emerald_secondary_{stem}_metatiles.json')))['metatiles']
        s.img = Image.open(os.path.join(data, f'emerald_{stem}_tiles.png')).convert('RGBA'); s.band = s.img.height // 16

    def crop(s, x, y, w, h):
        im = Image.new('RGBA', (w * 16, h * 16))
        for b in range(h):
            for a in range(w):
                v = s.map[y + b][x + a] & 0x3FF
                for k, t in enumerate(s.tiles[v - 512] if v >= 512 else []):
                    i = (t & 0x3FF) - 512
                    if i < 0: continue
                    per = s.img.width // 8; sx, sy = i % per * 8, (t >> 12) * s.band + i // per * 8
                    q = s.img.crop((sx, sy, sx + 8, sy + 8))
                    if t & 0x400: q = q.transpose(Image.FLIP_LEFT_RIGHT)
                    if t & 0x800: q = q.transpose(Image.FLIP_TOP_BOTTOM)
                    im.alpha_composite(q, (a * 16 + k % 2 * 8, b * 16 + k % 4 // 2 * 8))
        return im


def loose(im, floors):
    """The piece without the ground round it: every ground colour that can be reached from the edge goes."""
    ground = {c[1][:3] for f in floors for c in f.getcolors()}
    px, (w, h) = im.load(), im.size
    todo = [(x, y) for x in range(w) for y in range(h) if x in (0, w - 1) or y in (0, h - 1)]; seen = set()
    while todo:
        x, y = todo.pop()
        if (x, y) in seen or not (0 <= x < w and 0 <= y < h): continue
        seen.add((x, y))
        if px[x, y][3] and px[x, y][:3] not in ground: continue
        px[x, y] = (0, 0, 0, 0); todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return im


# name: castle, its place on the field in tiles, the ground beneath it, and where it is drawn from the corner of its tile
CUT = {
    'hedge_h': ('greenleaf', (6, 24, 1, 1), [(10, 7), (8, 18)], (0, 0)), 'hedge_v': ('greenleaf', (4, 21, 1, 1), [(10, 7), (8, 18)], (0, 0)),
    'heap': ('greenleaf', (9, 10, 1, 1), [(10, 7), (9, 11), (10, 10)], (0, 0)), 'flag': ('greenleaf', (6, 6, 1, 3), [(10, 7), (7, 9), (5, 9), (6, 9), (5, 8), (5, 7), (7, 11)], (0, -32)),
    'pales_h': ('viperia', (6, 6, 1, 1), [(9, 13), (8, 8)], (0, 0)), 'pales_v': ('viperia', (7, 13, 1, 1), [(9, 13)], (0, 0)),
    'ball': ('chrysalia', (5, 20, 2, 2), [(5, 24), (5, 22), (6, 24)], (0, -16)), 'screen': ('chrysalia', (4, 9, 4, 2), [(5, 24), (5, 22), (6, 24)], (0, -16)),
    'raised': ('terrera', (5, 9, 3, 3), [(14, 13), (13, 8), (12, 12)], (-16, -22)), 'lantern': ('yaksha', (11, 8, 1, 2), [(14, 24), (12, 8), (12, 10), (13, 9)], (0, -16)),
    'opened': ('yaksha', (12, 12, 1, 1), [(14, 24), (13, 11), (14, 12)], (0, 0)), 'arrow': ('avia', (2, 7, 2, 2), [(12, 28), (4, 9), (5, 8)], (0, 0)),
    'statue': ('spectra', (8, 7, 2, 3), [(12, 11), (10, 9), (4, 11), (6, 11), (10, 7), (7, 10)], (-8, -32)), 'needle': ('nixtorm', (10, 12, 1, 3), [(8, 10), (11, 15), (5, 15), (12, 19), (9, 19)], (0, -32)),
}
INK = (40, 32, 48, 255)


def drawn():
    """What the castles have no tile for."""
    out = {}
    def new(name, w, h, at=(0, 0)):
        im = Image.new('RGBA', (w, h)); out[name] = (im, at); return ImageDraw.Draw(im)
    # IGNIS: a jet of lava out of a crack
    d = new('pillar', 16, 32, (0, -16))
    d.ellipse((0, 24, 15, 31), fill=(72, 32, 40, 255)); d.ellipse((2, 25, 13, 30), fill=(232, 88, 24, 255))
    for y in range(2, 28):
        half = 2 + min(4, y // 5) + (1 if y % 7 in (2, 3, 4) else 0); d.line((8 - half, y, 7 + half, y), fill=(112, 40, 32, 255))
        d.line((9 - half, y, 6 + half, y), fill=(232, 88, 24, 255))
        if half > 3: d.line((10 - half + y % 3 // 2, y, 4 + half - (y + 1) % 3 // 2, y), fill=(248, 152, 48, 255))
        d.line((7, y, 8, y), fill=(255, 224, 112, 255) if y % 6 < 4 else (248, 184, 64, 255))
    d.line((6, 1, 9, 1), fill=(112, 40, 32, 255)); d.point([(4, 0), (12, 3), (2, 7), (13, 10)], fill=(248, 152, 48, 255))
    d = new('ember', 16, 16)
    d.ellipse((1, 7, 14, 14), fill=(104, 56, 48, 255)); d.ellipse((3, 8, 12, 13), fill=(72, 40, 40, 255))
    d.line((5, 10, 7, 11), fill=(168, 64, 40, 255)); d.point([(9, 10), (10, 12)], fill=(200, 80, 40, 255))
    # a plate one steps on, a bridge of vines
    d = new('plate', 16, 16)
    d.rectangle((2, 3, 13, 13), fill=INK); d.rectangle((3, 3, 12, 11), fill=(176, 168, 152, 255)); d.rectangle((4, 4, 11, 10), fill=(208, 200, 184, 255)); d.line((3, 12, 12, 12), fill=(120, 112, 104, 255))
    d = new('vines', 16, 16)
    for y in range(0, 16, 4):
        d.line((0, y + 1, 15, y + 1), fill=(56, 120, 48, 255)); d.line((0, y + 2, 15, y + 2), fill=(32, 80, 40, 255))
    for x in (2, 7, 12):
        for y in range(16): d.point((x + (y // 2 % 2), y), fill=(104, 176, 72, 255)); d.point((x + 1 + (y // 2 % 2), y), fill=(40, 96, 48, 255))
    d.point([(5, 4), (10, 9), (4, 13), (13, 6)], fill=(248, 168, 200, 255))
    # FONTAINE: a valve wheel, shut and open
    for n in (0, 1):
        d = new(f'wheel{n}', 20, 24, (-2, -8))
        d.rectangle((8, 14, 11, 23), fill=INK); d.rectangle((9, 14, 10, 22), fill=(144, 152, 168, 255)); d.rectangle((5, 21, 14, 23), fill=INK); d.line((6, 21, 13, 21), fill=(184, 192, 208, 255))
        d.ellipse((1, 0, 18, 17), outline=INK, width=4); d.ellipse((2, 1, 17, 16), outline=(200, 56, 48, 255), width=2); d.arc((2, 1, 17, 16), 180, 290, fill=(248, 128, 104, 255))
        for spoke in (((9, 3, 9, 14), (4, 8, 15, 8)), ((5, 4, 14, 13), (14, 4, 5, 13)))[n]: d.line(spoke, fill=(200, 56, 48, 255), width=2)
        d.ellipse((7, 6, 12, 11), fill=INK); d.ellipse((8, 7, 11, 10), fill=(248, 216, 96, 255))
    # CHRYSALIA: the ring of a trap; CRAGSPUR: a groove worn by boulders; YAKSHA: grass over a hole, bars
    d = new('trap', 16, 16)
    d.rectangle((1, 1, 14, 14), outline=(176, 144, 104, 255)); d.rectangle((3, 3, 12, 12), outline=(208, 184, 144, 255)); d.line((3, 3, 12, 12), fill=(176, 144, 104, 255)); d.line((12, 3, 3, 12), fill=(176, 144, 104, 255))
    d = new('groove', 16, 16)
    d.polygon([(4, 4), (11, 4), (13, 15), (2, 15)], fill=(152, 136, 104, 255)); d.polygon([(6, 6), (9, 6), (11, 15), (4, 15)], fill=(112, 96, 80, 255)); d.line((4, 4, 2, 15), fill=(96, 80, 72, 255)); d.line((11, 4, 13, 15), fill=(200, 184, 144, 255))
    d = new('boulder', 16, 16)
    d.ellipse((0, 1, 15, 15), fill=INK); d.ellipse((1, 2, 14, 14), fill=(120, 112, 112, 255)); d.ellipse((1, 2, 12, 12), fill=(168, 160, 152, 255)); d.ellipse((3, 3, 9, 8), fill=(208, 200, 192, 255))
    d.line((9, 9, 11, 11), fill=(96, 88, 96, 255)); d.line((11, 11, 10, 13), fill=(96, 88, 96, 255)); d.point([(4, 11), (5, 12), (12, 6)], fill=(96, 88, 96, 255))
    d = new('grass', 16, 16)
    d.ellipse((1, 5, 14, 14), fill=(24, 24, 32, 255))
    for x, h in ((1, 7), (3, 10), (5, 8), (7, 11), (9, 8), (11, 10), (13, 7)):
        d.line((x, 15, x + 1, 15 - h), fill=(48, 112, 88, 255)); d.line((x + 1, 15, x + 2, 16 - h), fill=(88, 160, 112, 255))
    d = new('bars', 16, 28, (0, -12))
    for x in (1, 6, 11): d.rectangle((x, 1, x + 3, 27), fill=INK); d.line((x + 1, 2, x + 1, 26), fill=(144, 152, 168, 255)); d.line((x + 2, 2, x + 2, 26), fill=(88, 96, 112, 255))
    for y in (3, 22): d.rectangle((0, y, 15, y + 2), fill=INK); d.line((0, y + 1, 15, y + 1), fill=(144, 152, 168, 255))
    # VALORA: steel posts that rise and sink, and the eye that turns
    for n, (lo, mid, hi) in enumerate((((136, 32, 40, 255), (208, 56, 56, 255), (248, 136, 120, 255)), ((32, 88, 144, 255), (64, 160, 216, 255), (152, 224, 248, 255)))):
        d = new(f'post{n}', 16, 26, (0, -10))
        d.rectangle((1, 3, 14, 25), fill=INK); d.rectangle((2, 7, 13, 24), fill=(104, 112, 128, 255)); d.rectangle((3, 7, 6, 24), fill=(160, 168, 184, 255)); d.rectangle((2, 12, 13, 16), fill=mid); d.rectangle((3, 12, 6, 16), fill=hi); d.line((2, 16, 13, 16), fill=lo)
        d.rectangle((2, 1, 13, 6), fill=INK); d.rectangle((3, 2, 12, 5), fill=hi); d.rectangle((4, 3, 11, 5), fill=mid)
        d = new(f'socket{n}', 16, 16)
        d.rectangle((2, 3, 13, 13), fill=INK); d.rectangle((3, 4, 12, 12), fill=lo); d.rectangle((4, 5, 11, 12), fill=mid); d.line((4, 5, 11, 5), fill=lo)
    d = new('camera', 16, 26, (0, -10))
    d.rectangle((6, 11, 9, 25), fill=INK); d.line((7, 12, 7, 24), fill=(160, 168, 184, 255)); d.line((8, 12, 8, 24), fill=(104, 112, 128, 255)); d.rectangle((3, 23, 12, 25), fill=INK)
    d.ellipse((1, 0, 14, 13), fill=INK); d.ellipse((2, 1, 13, 12), fill=(120, 128, 144, 255)); d.ellipse((3, 1, 10, 7), fill=(184, 192, 208, 255)); d.ellipse((5, 4, 11, 10), fill=INK); d.ellipse((6, 5, 10, 9), fill=(232, 48, 48, 255)); d.point([(7, 6)], fill=(255, 208, 200, 255))
    # before a lord's door: two crossed spears. TERRERA: the banner you took
    d = new('shut', 20, 24, (-2, -8))
    for x0, x1 in ((2, 17), (17, 2)): d.line((x0, 23, x1, 4), fill=INK, width=4); d.line((x0, 23, x1, 4), fill=(168, 112, 64, 255), width=2)
    for x in (2, 17): d.polygon([(x - 2, 5), (x, 0), (x + 2, 5)], fill=INK); d.line((x, 2, x, 5), fill=(216, 224, 232, 255))
    d.rectangle((7, 11, 12, 16), fill=INK); d.rectangle((8, 12, 11, 15), fill=(224, 176, 64, 255))
    d = new('taken', 12, 14, (2, 0))
    d.line((1, 0, 1, 13), fill=INK); d.polygon([(2, 1), (11, 4), (2, 8)], fill=(56, 112, 200, 255)); d.line((2, 1, 11, 4), fill=(136, 184, 248, 255))
    return out


def tint(im, swap):
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and swap(r, g, b): px[x, y] = (*swap(r, g, b), a)
    return im


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--data', required=True); data = ap.parse_args().data
    fields, out = {}, {}
    for name, (k, box, floors, at) in CUT.items():
        f = fields.setdefault(k, None) or Field(k, data); fields[k] = f
        out[name] = (loose(f.crop(*box), [f.crop(x, y, 1, 1) for x, y in floors]), at)
    whole = fields['nixtorm'].crop(*CUT['needle'][1]); ice = out['needle'][0]   # (ice before ice: what lies between its edges is the needle)
    dark = lambda x, y: sum(whole.getpixel((x, y))[:3]) < 400
    l = r = None
    for y in range(ice.height):
        edge = [x for x in range(3, 14) if dark(x, y)]
        if edge: l, r = (min(edge), max(edge)) if l is None or len(edge) > 1 else (min(l, *edge), max(r, *edge))
        for x in range(ice.width): ice.putpixel((x, y), whole.getpixel((x, y)) if l is not None and l <= x <= r and y < 45 else (0, 0, 0, 0))
    out.update(drawn())
    # FONTAINE's river, low and gone: on the water's own pixels (where the castle's tiles leave the sea of the shared ones to be seen), not on its banks
    f = fields.setdefault('fontaine', None) or Field('fontaine', data)
    for bank, (x, y) in {'mid': (8, 12), 'n': (8, 11), 's': (8, 14), 'ne': (4, 10), 'nw': (25, 10), 'sw': (24, 15), 'cne': (4, 11), 'cnw': (25, 11), 'csw': (24, 14)}.items():
        own = f.crop(x, y, 1, 1); low, bed = Image.new('RGBA', (16, 16)), Image.new('RGBA', (16, 16))
        for a in range(16):
            for b in range(16):
                if own.getpixel((a, b))[3]: continue
                low.putpixel((a, b), (208, 240, 232, 107))
                n = (a * 7 + b * 11) % 31
                bed.putpixel((a, b), (168, 144, 112, 255) if n == 0 else (224, 204, 164, 255) if n == 5 else (196, 172, 132, 255) if (a + b * 3) % 16 > 2 else (188, 162, 124, 255))
        out['low_' + bank], out['bed_' + bank] = (low, (0, 0)), (bed, (0, 0))
    out['stakes'] = (out['pales_h'][0].copy(), (0, 0))
    out['flag'] = (tint(out['flag'][0], lambda r, g, b: (b // 2, g, r) if r > g + 30 and b > 60 else None), out['flag'][1])   # (yours: blue where theirs is pink)
    torn = out['screen'][0].copy(); d = ImageDraw.Draw(torn); d.polygon([(18, 3), (30, 6), (44, 3), (47, 15), (42, 27), (30, 31), (19, 27), (22, 15)], fill=(0, 0, 0, 0)); out['torn'] = (torn, (0, -16))
    lift = Image.new('RGBA', (48, 54)); w = ImageDraw.Draw(lift); w.rectangle((3, 40, 44, 53), fill=(64, 40, 48, 255)); w.rectangle((5, 46, 42, 53), fill=(96, 56, 48, 255)); lift.alpha_composite(out['raised'][0]); out['raised'] = (lift, (-16, -38))
    box = out['opened'][0]; d = ImageDraw.Draw(box); d.rectangle((2, 2, 13, 6), fill=INK); out['opened'] = (box, (0, 0))
    board, at = out.pop('arrow'); red = [(x, y) for x in range(32) for y in range(32) if (lambda p: p[3] and p[0] > 200 and p[1] < 120)(board.getpixel((x, y)))]
    plain = board.copy(); paper = max(board.getcolors(), key=lambda c: c[0] if c[1][3] and min(c[1][:3]) > 190 else 0)[1]; ink = board.getpixel(red[0])
    for p in red: plain.putpixel(p, paper)
    cx, cy = (min(p[0] for p in red) + max(p[0] for p in red)) / 2, (min(p[1] for p in red) + max(p[1] for p in red)) / 2
    for n in range(4):
        im = plain.copy()
        for x, y in red:
            a, b = x - cx, y - cy
            for _ in range(n): a, b = -b, a
            im.putpixel((int(cx + a + .5), int(cy + b + .5)), ink)
        out[f'arrow{n}'] = (im, at)
    sheet, rects, x, y, tall = Image.new('RGBA', (256, 256)), {}, 0, 0, 0
    for name, (im, at) in sorted(out.items(), key=lambda e: (-e[1][0].height, e[0])):
        if x + im.width > 256: x, y, tall = 0, y + tall, 0
        sheet.paste(im, (x, y)); rects[name] = [x, y, im.width, im.height, *at]; x += im.width; tall = max(tall, im.height)
    sheet = sheet.crop((0, 0, 256, y + tall)); sheet.save(os.path.join(ROOT, 'overworld', 'fx', 'ransei_pieces.png'), optimize=True)
    with open(os.path.join(ROOT, 'overworld', 'castle_pieces.js'), 'w', newline='\n') as f:
        f.write("// castle_pieces.js — written by tools/ransei_tiles/pieces.py: where each piece lies in fx/ransei_pieces.png\n// [x, y, width, height, and where it is drawn from the corner of its tile]\nexport const PIECES = {\n")
        f.writelines(f'\t{n}: {json.dumps(r)},\n' for n, r in sorted(rects.items())); f.write('};\n')
    print(len(rects), 'pieces', sheet.size)


if __name__ == '__main__': main()
