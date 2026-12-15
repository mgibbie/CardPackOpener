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
# ---- S6: the Spire relics the game has no icon of (most are named after Pocket Enhanced Tools). Plain objects of our own.
def scarf(band, tail):
    im, d = canvas()
    d.polygon([(4, 7), (19, 5), (20, 10), (5, 12)], fill=rgb(band))
    d.polygon([(8, 11), (13, 10), (12, 20), (8, 21)], fill=rgb(tail))
    d.line([(8, 18), (11, 18)], fill=rgb(band))
    d.point([(7, 8), (8, 8), (9, 7)], fill=rgb('#ffffff'))
    return finish(im)


def mitten(body, cuff):
    im, d = canvas()
    d.rounded_rectangle([7, 3, 16, 16], radius=4, fill=rgb(body))
    d.ellipse([3, 8, 9, 14], fill=rgb(body))
    d.rectangle([7, 16, 16, 20], fill=rgb(cuff))
    d.point([(10, 6), (11, 5), (10, 7)], fill=rgb('#ffffff'))
    return finish(im)


def capsule(top, bottom, band):
    im, d = canvas()
    d.rounded_rectangle([8, 2, 15, 21], radius=4, fill=rgb(bottom))
    d.rounded_rectangle([8, 2, 15, 11], radius=4, fill=rgb(top))
    d.rectangle([8, 11, 15, 12], fill=rgb(band))
    d.point([(10, 5), (10, 6), (10, 7)], fill=rgb('#ffffff'))
    return finish(im)


def orb(body, light, spark):
    im, d = canvas()
    d.ellipse([5, 6, 18, 19], fill=rgb(body))
    d.ellipse([8, 9, 11, 12], fill=rgb(light))
    d.line([(12, 1), (12, 4)], fill=rgb(spark))
    d.line([(19, 4), (17, 6)], fill=rgb(spark))
    d.line([(4, 4), (6, 6)], fill=rgb(spark))
    return finish(im)


def helmet(dome, brim):
    im, d = canvas()
    d.pieslice([4, 4, 19, 22], 180, 360, fill=rgb(dome))
    d.rectangle([3, 13, 20, 16], fill=rgb(brim))
    d.rectangle([11, 4, 12, 12], fill=rgb(brim))
    d.point([(7, 9), (8, 8), (7, 10)], fill=rgb('#ffffff'))
    return finish(im)


def needle():
    im, d = canvas()
    d.line([(5, 19), (17, 7)], fill=rgb('#c8ccd8'), width=2)
    d.ellipse([16, 3, 20, 7], fill=rgb('#b048c8'))
    d.point([(4, 20), (3, 21)], fill=rgb('#8a8e9c'))
    return finish(im)


def pendant(gem, chain):
    im, d = canvas()
    d.arc([5, 1, 18, 14], 200, 340, fill=rgb(chain))
    d.line([(6, 5), (11, 12)], fill=rgb(chain))
    d.line([(17, 5), (12, 12)], fill=rgb(chain))
    d.polygon([(11, 12), (15, 16), (11, 21), (8, 16)], fill=rgb(gem))
    d.point([(11, 15), (10, 16)], fill=rgb('#e8d8ff'))
    return finish(im)


def lamp():
    im, d = canvas()
    d.ellipse([6, 2, 17, 13], fill=rgb('#f8e060'))
    d.rectangle([9, 13, 14, 16], fill=rgb('#f8e060'))
    d.rectangle([9, 17, 14, 20], fill=rgb('#8a8e9c'))
    d.point([(9, 5), (10, 4), (9, 6)], fill=rgb('#ffffff'))
    return finish(im)


def wing():
    im, d = canvas()
    d.pieslice([2, 2, 22, 22], 200, 330, fill=rgb('#c8d8f8'))
    d.pieslice([6, 8, 20, 22], 200, 330, fill=rgb('#f8f0c0'))
    d.line([(6, 14), (16, 9)], fill=rgb('#8898c8'))
    return finish(im)


def cake():
    im, d = canvas()
    d.polygon([(4, 18), (19, 18), (19, 10), (4, 14)], fill=rgb('#8a5a30'))
    d.polygon([(4, 14), (19, 10), (19, 8), (4, 12)], fill=rgb('#f8f0e0'))
    d.ellipse([10, 4, 14, 8], fill=rgb('#e84848'))
    return finish(im)


def cord():
    im, d = canvas()
    d.arc([4, 6, 16, 18], 20, 340, fill=rgb('#f0c030'), width=2)
    d.rectangle([14, 9, 19, 14], fill=rgb('#404858'))
    d.line([(20, 10), (21, 10)], fill=rgb('#c8ccd8'))
    d.line([(20, 13), (21, 13)], fill=rgb('#c8ccd8'))
    return finish(im)


def veil():
    im, d = canvas()
    d.polygon([(5, 3), (18, 3), (20, 20), (15, 17), (11, 21), (8, 17), (3, 20)], fill=rgb('#c0f0f0'))
    d.line([(8, 5), (7, 14)], fill=rgb('#ffffff'))
    d.line([(13, 5), (13, 15)], fill=rgb('#88c8d0'))
    return finish(im)


def barrier():
    im, d = canvas()
    d.polygon([(11, 2), (19, 6), (19, 15), (11, 21), (4, 15), (4, 6)], fill=rgb('#a8b0c0'))
    d.ellipse([8, 8, 14, 14], fill=rgb('#58c8e8'))
    d.point([(10, 10)], fill=rgb('#ffffff'))
    return finish(im)


def plate(body, light):
    im, d = canvas()
    d.rounded_rectangle([4, 6, 19, 18], radius=2, fill=rgb(body))
    d.line([(6, 8), (17, 8)], fill=rgb(light))
    d.rectangle([10, 11, 13, 14], fill=rgb(light))
    return finish(im)


def small_balloon():
    im, d = canvas()
    d.ellipse([8, 4, 16, 13], fill=rgb('#58a8e8'))
    d.point([(10, 6), (11, 6)], fill=rgb('#d8f0ff'))
    d.polygon([(11, 13), (13, 13), (12, 15)], fill=rgb('#3878b8'))
    d.line([(12, 15), (11, 18), (13, 21)], fill=rgb('#c8ccd8'))
    return finish(im)


def gemstone(body, light):
    im, d = canvas()
    d.polygon([(8, 4), (16, 4), (20, 10), (12, 21), (4, 10)], fill=rgb(body))
    d.line([(4, 10), (20, 10)], fill=rgb(light))
    d.line([(8, 4), (12, 10), (16, 4)], fill=rgb(light))
    return finish(im)


def cape(body, trim, clasp='#f8cc48'):
    im, d = canvas()
    d.polygon([(7, 4), (16, 4), (20, 20), (12, 22), (3, 20)], fill=rgb(body))
    d.line([(7, 4), (16, 4)], fill=rgb(trim))
    d.line([(4, 19), (12, 21), (19, 19)], fill=rgb(trim))
    d.line([(10, 8), (9, 18)], fill=rgb(trim))
    d.rectangle([11, 4, 12, 5], fill=rgb(clasp))
    return finish(im)


def apron():
    im, d = canvas()
    d.line([(8, 3), (8, 7)], fill=rgb('#8088a0'))
    d.line([(15, 3), (15, 7)], fill=rgb('#8088a0'))
    d.rounded_rectangle([6, 7, 17, 20], radius=2, fill=rgb('#a8b0c8'))
    d.line([(8, 9), (15, 9)], fill=rgb('#e0e6f4'))
    d.rectangle([9, 13, 14, 16], fill=rgb('#7880a0'))
    d.point([(7, 12), (16, 12), (7, 18), (16, 18)], fill=rgb('#e0e6f4'))
    return finish(im)


def poncho():
    im, d = canvas()
    d.polygon([(12, 3), (21, 17), (12, 21), (2, 17)], fill=rgb('#e8c840'))
    d.ellipse([9, 3, 14, 8], fill=rgb('#b89020'))
    d.line([(6, 15), (12, 18), (17, 15)], fill=rgb('#fff0a0'))
    d.point([(8, 11), (9, 10)], fill=rgb('#fff0a0'))
    return finish(im)


def big_balloon():
    im, d = canvas()
    d.ellipse([4, 1, 19, 14], fill=rgb('#f09030'))
    d.line([(8, 3), (7, 11)], fill=rgb('#f8d060'))
    d.line([(15, 3), (16, 11)], fill=rgb('#f8d060'))
    d.point([(7, 4), (8, 3)], fill=rgb('#fff0c0'))
    d.line([(8, 14), (10, 18)], fill=rgb('#c8ccd8'))
    d.line([(15, 14), (13, 18)], fill=rgb('#c8ccd8'))
    d.rectangle([9, 18, 14, 21], fill=rgb('#a07040'))
    return finish(im)


def boat():
    im, d = canvas()
    d.rounded_rectangle([2, 10, 21, 18], radius=4, fill=rgb('#f0b030'))
    d.rounded_rectangle([6, 12, 17, 16], radius=2, fill=rgb('#7a5a30'))
    d.line([(5, 11), (18, 11)], fill=rgb('#fff0a0'))
    d.line([(9, 6), (4, 10)], fill=rgb('#a07040'))
    d.rectangle([9, 4, 11, 6], fill=rgb('#a07040'))
    return finish(im)


DRAWN = {
    'inflatableboat': boat,
    'giantcape': lambda: cape('#7848b8', '#c8a8f0'),
    'leafcape': lambda: cape('#48a048', '#b0e890', clasp='#a07040'),
    'elegantcape': lambda: cape('#c83858', '#f8c0d0'),
    'steelapron': apron,
    'protectiveponcho': poncho,
    'bigairballoon': big_balloon,
    'rescuescarf': lambda: scarf('#f08030', '#f8b860'),
    'luckymittens': lambda: mitten('#f090b0', '#f8f0f0'),
    'futureboosterenergycapsule': lambda: capsule('#58a8f0', '#e8f0f8', '#3060a8'),
    'ancientboosterenergycapsule': lambda: capsule('#b87838', '#f0e0b8', '#7a4a20'),
    'lightball': lambda: orb('#f8d030', '#fff8c0', '#f8a020'),
    'heavyhelmet': lambda: helmet('#8890a0', '#586070'),
    'deceptiveneedle': needle,
    'darkpendant': lambda: pendant('#6848a8', '#585060'),
    'memorylight': lamp,
    'lunarwing': wing,
    'oldgateau': cake,
    'electricalcord': cord,
    'clearveil': veil,
    'metalcorebarrier': barrier,
    'insectplate': lambda: plate('#98c048', '#d8f090'),
    'toxicplate': lambda: plate('#a058b8', '#e0b0f0'),
    'zapplate': lambda: plate('#f0c830', '#fff8b0'),
    'mindplate': lambda: plate('#f070a0', '#ffd0e0'),
    'smallballoon': small_balloon,
    'beastite': lambda: gemstone('#b84848', '#f0a0a0'),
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


def main():
    os.makedirs(OUT, exist_ok=True)
    index = json.load(open(os.path.join(ROOT, 'overworld', 'item_icons_index.json'), encoding='utf-8'))
    ids = item_ids()
    table, drawn, cut, shown = {}, [], [], []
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
