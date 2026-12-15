"""Pokespire: an icon for every held item and key item (.claude/skills/pixel-art/SKILL.md).

  python tools/pokespire_gen_item_icons.py [--preview <out.png>]

Writes pokespire/js/itemicons.js (item id -> the address of its 24 x 24 icon) and, into pokespire/icons/:

- item_<id>.png DRAWN here for the items the game has no icon of: plain objects of our own (a berry, a cloak, goggles, a
  balloon, a feather, a hand radar, a pouch, a pair of shoes), drawn as shapes, edged and shaded by rule;
- item_<id>.png CUT for the ones whose icon in overworld/item_icons keeps its background as a palette colour (a page
  would show it on a box): the same icon with that colour made clear.

Every other item uses the icon the game already has, as it is (overworld/item_icons, by overworld/item_icons_index.json).
"""
import json
import os
import subprocess
import sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'pokespire', 'icons')
GAME = os.path.join(ROOT, 'overworld', 'item_icons')
EDGE = (40, 40, 48, 255)


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def finish(im):
    """Shade the side away from the light (below and to the right), then edge the whole shape in one dark colour."""
    px = im.load()
    solid = [[px[x, y][3] > 0 for x in range(24)] for y in range(24)]
    at = lambda x, y: 0 <= x < 24 and 0 <= y < 24 and solid[y][x]
    for y in range(24):
        for x in range(24):
            if solid[y][x] and (not at(x + 1, y) or not at(x, y + 1)):
                r, g, b, _ = px[x, y]
                px[x, y] = (round(r * 0.72), round(g * 0.72), round(b * 0.72), 255)
    for y in range(24):
        for x in range(24):
            if not solid[y][x] and (at(x + 1, y) or at(x - 1, y) or at(x, y + 1) or at(x, y - 1)):
                px[x, y] = EDGE
    return im


def canvas():
    im = Image.new('RGBA', (24, 24), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def berry(body, light, box, leaf='#58b848', spots=None):
    im, d = canvas()
    x0, y0, x1, y1 = box
    d.line([(12, y0 - 3), (12, y0)], fill=rgb('#7a5a30'))
    d.ellipse([12, y0 - 4, 17, y0 - 1], fill=rgb(leaf))
    d.ellipse(box, fill=rgb(body))
    d.point([(x0 + 3, y0 + 3), (x0 + 4, y0 + 2), (x0 + 3, y0 + 4)], fill=rgb(light))
    for p in spots or []:
        d.point(p, fill=rgb(light))
    return finish(im)


def cloak():
    im, d = canvas()
    d.polygon([(8, 6), (15, 6), (20, 21), (3, 21)], fill=rgb('#3a8a88'))
    d.ellipse([7, 2, 16, 10], fill=rgb('#4aa8a0'))
    d.ellipse([10, 5, 13, 9], fill=rgb('#1c4a50'))
    d.line([(9, 12), (7, 20)], fill=rgb('#2a6a70'))
    d.line([(14, 12), (16, 20)], fill=rgb('#2a6a70'))
    d.rectangle([11, 10, 12, 11], fill=rgb('#f8cc48'))
    return finish(im)


def goggles():
    im, d = canvas()
    d.rectangle([2, 10, 21, 12], fill=rgb('#8a5a30'))
    for x in (3, 13):
        d.ellipse([x, 6, x + 7, 16], fill=rgb('#a8b0c0'))
        d.ellipse([x + 1, 8, x + 6, 14], fill=rgb('#68c8f0'))
        d.point([(x + 2, 9), (x + 3, 9), (x + 2, 10)], fill=rgb('#e8f8ff'))
    d.rectangle([11, 10, 12, 11], fill=rgb('#a8b0c0'))
    return finish(im)


def balloon():
    im, d = canvas()
    d.ellipse([6, 2, 17, 15], fill=rgb('#e84848'))
    d.point([(9, 5), (10, 4), (9, 6), (8, 6)], fill=rgb('#ffc8c8'))
    d.polygon([(11, 15), (12, 15), (13, 17), (10, 17)], fill=rgb('#c83030'))
    d.line([(11, 18), (12, 19), (11, 20), (12, 21)], fill=rgb('#c8ccd8'))
    return finish(im)


def feather():
    im, d = canvas()
    d.polygon([(17, 3), (20, 5), (20, 9), (11, 18), (7, 19), (6, 16), (13, 6)], fill=rgb('#f0a8d0'))
    d.line([(4, 21), (18, 6)], fill=rgb('#ffffff'))
    d.line([(10, 12), (13, 13)], fill=rgb('#d078a8'))
    d.line([(13, 9), (16, 10)], fill=rgb('#d078a8'))
    return finish(im)


def radar():
    im, d = canvas()
    d.line([(16, 2), (16, 6)], fill=rgb('#8a8e98'))
    d.rectangle([15, 1, 17, 2], fill=rgb('#e84848'))
    d.rounded_rectangle([5, 6, 18, 21], radius=2, fill=rgb('#5878b0'))
    d.rectangle([7, 8, 16, 14], fill=rgb('#1c4a30'))
    d.line([(8, 11), (15, 11)], fill=rgb('#2a7a48'))
    d.line([(11, 9), (11, 13)], fill=rgb('#2a7a48'))
    d.point([(13, 10), (9, 12)], fill=rgb('#90f090'))
    d.rectangle([8, 17, 9, 18], fill=rgb('#e84848'))
    d.rectangle([12, 17, 15, 18], fill=rgb('#c8ccd8'))
    return finish(im)


def pouch():
    im, d = canvas()
    d.rectangle([9, 5, 14, 9], fill=rgb('#58a858'))
    d.ellipse([4, 8, 19, 21], fill=rgb('#58a858'))
    d.line([(8, 9), (15, 9)], fill=rgb('#f8cc48'))
    d.ellipse([9, 12, 14, 17], fill=rgb('#e84868'))
    d.point([(10, 13), (11, 13)], fill=rgb('#ffc0c8'))
    d.point([(12, 11)], fill=rgb('#2a6a30'))
    return finish(im)


def shoes():
    im, d = canvas()
    d.polygon([(3, 9), (9, 9), (12, 13), (18, 14), (21, 17), (21, 19), (3, 19)], fill=rgb('#e84848'))
    d.rectangle([3, 19, 21, 20], fill=rgb('#ffffff'))
    d.line([(10, 12), (12, 15)], fill=rgb('#ffffff'))
    d.line([(8, 12), (10, 15)], fill=rgb('#ffffff'))
    d.rectangle([4, 10, 7, 11], fill=rgb('#c83030'))
    d.line([(15, 16), (19, 18)], fill=rgb('#f8cc48'))
    return finish(im)


# (the items the game has no icon of: each a plain object of our own)
DRAWN = {
    'liechiberry': lambda: berry('#e84848', '#ffc0c0', [7, 8, 16, 21], spots=[(12, 15), (10, 17)]),
    'ganlonberry': lambda: berry('#7868c8', '#d0c8ff', [5, 9, 18, 20], leaf='#48a848', spots=[(13, 13), (9, 16), (14, 17)]),
    'salacberry': lambda: berry('#68b858', '#d8f8c0', [6, 10, 17, 21], leaf='#2a8a40', spots=[(12, 14), (14, 17)]),
    'covertcloak': cloak,
    'safetygoggles': goggles,
    'airballoon': balloon,
    'fairyfeather': feather,
    'pokeradar': radar,
    'berrypouch': pouch,
    'runningshoes': shoes,
}


def clear_background(path):
    """A game icon whose background is a palette colour: the same icon, that colour (the corners') made clear."""
    im = Image.open(path)
    if im.mode != 'P' or im.size != (24, 24):
        sys.exit(path + ': expected a 24 x 24 palette icon')
    src = im.load()
    bg = src[0, 0]
    if not (src[23, 0] == bg and src[0, 23] == bg and src[23, 23] == bg):
        sys.exit(path + ': its corners are not one background colour')
    pal = im.getpalette()
    out = Image.new('RGBA', (24, 24), (0, 0, 0, 0))
    dst = out.load()
    for y in range(24):
        for x in range(24):
            i = src[x, y]
            if i != bg:
                dst[x, y] = (pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2], 255)
    return out


def has_clear(path):
    b = open(path, 'rb').read()
    return b[25] in (4, 6) or b'tRNS' in b


def item_ids():
    """Every held item's and key item's id, asked of Pokespire's own modules (node reads them)."""
    code = ("const I = await import('./pokespire/js/items.js'), R = await import('./pokespire/js/relics.js');"
            "console.log(JSON.stringify([...I.ITEM.keys(), ...R.KEY.keys()]));")
    out = subprocess.run(['node', '--input-type=module', '-e', code], cwd=ROOT, capture_output=True, text=True)
    if out.returncode:
        sys.exit('could not read the item ids: ' + out.stderr[-300:])
    return json.loads(out.stdout)


def spire_key_ids():
    """The Spire relics' ids (S6): the ones that may wait for a picture."""
    code = "const R = await import('./pokespire/js/relics.js'); console.log(JSON.stringify(R.SPIRE_KEYS.map((k) => k.id)));"
    out = subprocess.run(['node', '--input-type=module', '-e', code], cwd=ROOT, capture_output=True, text=True)
    return json.loads(out.stdout) if not out.returncode else []


def main():
    os.makedirs(OUT, exist_ok=True)
    index = json.load(open(os.path.join(ROOT, 'overworld', 'item_icons_index.json'), encoding='utf-8'))
    ids = item_ids()
    table, drawn, cut, shown, missing = {}, [], [], [], []
    LATER = set(spire_key_ids())
    for i in ids:
        own = os.path.join(OUT, 'item_%s.png' % i)
        game = index.get(i)
        if i in DRAWN:
            im = DRAWN[i]()
            im.save(own, optimize=True)
            drawn.append(i)
        elif game and os.path.exists(os.path.join(GAME, game)):
            if has_clear(os.path.join(GAME, game)):
                table[i] = '/overworld/item_icons/' + game
                continue
            im = clear_background(os.path.join(GAME, game))
            im.save(own, optimize=True)
            cut.append(i)
        elif i in LATER:
            # (S6: a Spire relic named after a Pocket Enhanced Tool has no picture in the game. Until one is drawn the
            #  page shows its plain key-item sign.)
            missing.append(i)
            continue
        else:
            sys.exit('no icon for %s: draw one in DRAWN' % i)
        table[i] = '/pokespire/icons/item_%s.png' % i
        shown.append(im)
    lines = ['// pokespire/js/itemicons.js — GENERATED by tools/pokespire_gen_item_icons.py: do not edit by hand.',
             '// The 24 x 24 icon of every held item and key item: the game\'s own (overworld/item_icons), or one made for Pokespire',
             '// (pokespire/icons/item_<id>.png: %d drawn as plain objects of our own, %d the game\'s with its background made clear).' % (len(drawn), len(cut)),
             'export const ITEM_ICON = {']
    lines += ["\t%s: '%s'," % (k, v) for k, v in table.items()]
    lines += ['};', '']
    open(os.path.join(ROOT, 'pokespire', 'js', 'itemicons.js'), 'w', encoding='utf-8', newline='\n').write('\n'.join(lines))
    print('%d items: %d drawn (%s), %d cut (%s), %d the game\'s own' % (len(ids), len(drawn), ' '.join(drawn), len(cut), ' '.join(cut), len(ids) - len(drawn) - len(cut)))
    if '--preview' in sys.argv:
        s = 8
        extra = [Image.open(os.path.join(GAME, index[k])).convert('RGBA') for k in ('oranberry', 'leftovers', 'charcoal', 'amuletcoin') if k in index]
        row = shown + extra
        sheet = Image.new('RGBA', (len(row) * 26 * s, 2 * 26 * s), (0, 0, 0, 255))
        for band, bg in enumerate([(244, 239, 224, 255), (26, 34, 44, 255)]):
            sheet.paste(Image.new('RGBA', (sheet.width, 26 * s), bg), (0, band * 26 * s))
            for n, im in enumerate(row):
                big = im.resize((24 * s, 24 * s), Image.NEAREST)
                sheet.paste(big, (n * 26 * s + s, band * 26 * s + s), big)
            sheet.paste(Image.new('RGBA', (2, 26 * s), (255, 0, 0, 255)), (len(shown) * 26 * s, band * 26 * s))
        sheet.save(sys.argv[sys.argv.index('--preview') + 1])


if __name__ == '__main__':
    main()
