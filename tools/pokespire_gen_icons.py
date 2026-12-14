"""Pokespire: the map's node icons as pixel art of our own (.claude/skills/pixel-art/SKILL.md).

  python tools/pokespire_gen_icons.py [--preview <out.png>]

Writes pokespire/icons/node_<type>.png (the map's 11 kinds of node) and ui_<name>.png (16 more: a fight's plates, the
shop, rewards, the weather and terrain plates) and type_<type>.png (a white sign for each of the 18 types, for its
coloured chip): 16 x 16 each, clear behind. They replace the emoji the map used, which every
device drew its own way. All are plain objects drawn here (swords, a skull, a chest...), nothing from any game.
"""
import os
import sys
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'pokespire', 'icons')

PAL = {
    'K': '#1c1c24', 'W': '#ffffff', 'w': '#c8ccd8', 'n': '#a8703c', 'N': '#6a4020', 'y': '#f8cc48', 'Y': '#b88420',
    'G': '#48a848', 'g': '#90e088', 'D': '#2a6a30', 'r': '#d83848', 'b': '#3878c8', 'p': '#e84868', 'P': '#98283c',
    'B': '#204878', 'o': '#f09030', 'c': '#68c8f0', 'C': '#2878a8', 'i': '#c8f0ff', 's': '#d8b868', 'm': '#f0a8d0',
    'v': '#b070f0', 'V': '#6a38a8',
}

ICONS = {
    'fight': [      # crossed swords
        '................',
        '.KK..........KK.',
        '.KWK........KWK.',
        '..KWK......KWK..',
        '...KWK....KWK...',
        '....KWK..KWK....',
        '.....KWKKWK.....',
        '......KWWK......',
        '.....KWKKWK.....',
        '..K.KWK..KWK.K..',
        '..KnKK....KKnK..',
        '...KnK....KnK...',
        '..KnKnK..KnKnK..',
        '..KK..K..K..KK..',
        '................',
        '................'],
    'elite': [      # a skull
        '................',
        '.....KKKKKK.....',
        '...KKWWWWWWKK...',
        '..KWWWWWWWWWWK..',
        '..KWWWWWWWWWWK..',
        '.KWWKKWWWWKKWWK.',
        '.KWKKKKWWKKKKWK.',
        '.KWKKKKWWKKKKWK.',
        '.KWWKKWWWWKKWWK.',
        '..KWWWWKKWWWWK..',
        '..KwWWWKKWWWwK..',
        '...KKwWWWWwKK...',
        '....KWKWWKWK....',
        '....KWKWWKWK....',
        '.....KKKKKK.....',
        '................'],
    'rest': [       # a green cross
        '................',
        '................',
        '.....KKKKKK.....',
        '.....KGGGGK.....',
        '.....KGggGK.....',
        '..KKKKGggGKKKK..',
        '..KGGGGggGGGGK..',
        '..KGggggggggGK..',
        '..KGggggggggGK..',
        '..KDDDGggGDDDK..',
        '..KKKKGggGKKKK..',
        '.....KGggGK.....',
        '.....KDDDDK.....',
        '.....KKKKKK.....',
        '................',
        '................'],
    'shop': [       # a coin bag
        '................',
        '......KKKK......',
        '.....KnnnnK.....',
        '.....KNKKNK.....',
        '....KKnnnnKK....',
        '...KnnnnnnnnK...',
        '..KnnnyyyynnnK..',
        '..KnnyYyyYynnK..',
        '.KnnnyyYYyynnnK.',
        '.KnnnyyYYyynnnK.',
        '.KnnnyYyyYynnnK.',
        '.KNnnnyyyynnnNK.',
        '.KNNnnnnnnnnNNK.',
        '..KNNNNNNNNNNK..',
        '...KKKKKKKKKK...',
        '................'],
    'event': [      # a question mark
        '................',
        '.....KKKKKK.....',
        '....KppppppK....',
        '...KppPPPPppK...',
        '...KppKKKKppK...',
        '...KKKK..KppK...',
        '........KpppK...',
        '.......KpppK....',
        '......KpppK.....',
        '......KppK......',
        '......KPPK......',
        '......KKKK......',
        '......KppK......',
        '......KPPK......',
        '......KKKK......',
        '................'],
    'treasure': [   # a chest
        '................',
        '................',
        '...KKKKKKKKKK...',
        '..KnnnnnnnnnnK..',
        '.KnNnnnnnnnnNnK.',
        '.KnNnnnnnnnnNnK.',
        '.KKKKKKyyKKKKKK.',
        '.KyyyyKyYKyyyyK.',
        '.KKKKKKyyKKKKKK.',
        '.KnNnnnKKnnnNnK.',
        '.KnNnnnnnnnnNnK.',
        '.KnNnnnnnnnnNnK.',
        '.KNNNNNNNNNNNNK.',
        '.KKKKKKKKKKKKKK.',
        '................',
        '................'],
    'grass': [      # a tuft of tall grass
        '................',
        '................',
        '.......K........',
        '......KGK...K...',
        '..K...KGK..KGK..',
        '.KGK..KGgK.KGK..',
        '.KGK.KGGgK.KGK..',
        '.KGgKKGGgKKGgK..',
        '.KGGgKGGgKGGgK..',
        '..KGgKGGgKGgK...',
        '..KGGgGGgGGgK...',
        '..KDGGGGGGGDK...',
        '...KDDGGGDDK....',
        '....KKKKKKK.....',
        '................',
        '................'],
    'gym': [        # a medal
        '................',
        '...KKK....KKK...',
        '...KbbK..KrrK...',
        '....KbbKKrrK....',
        '.....KbbrrK.....',
        '......KKKK......',
        '.....KyyyyK.....',
        '....KyyYYyyK....',
        '...KyyYyyYyyK...',
        '...KyYyyyyYyK...',
        '...KyYyyyyYyK...',
        '...KyyYyyYyyK...',
        '....KyyYYyyK....',
        '.....KYYYYK.....',
        '......KKKK......',
        '................'],
    'e4': [         # a crown
        '................',
        '................',
        '................',
        '.K.....KK.....K.',
        'KyK...KyyK...KyK',
        'KyyK..KyyK..KyyK',
        'KyyyKKyyyyKKyyyK',
        'KyYyyyyYYyyyyYyK',
        'KyyyyyyyyyyyyyyK',
        'KyryybyyyybyyryK',
        'KyyyyyyyyyyyyyyK',
        'KYYYYYYYYYYYYYYK',
        '.KKKKKKKKKKKKKK.',
        '................',
        '................',
        '................'],
    'champion': [   # a cup
        '................',
        '...KKKKKKKKKK...',
        '.KKKyyyyyyyyKKK.',
        '.KyKyWyyyyyyKyK.',
        '.KyKyWyyyyyyKyK.',
        '.KKKyyyyyyyyKKK.',
        '...KyyyyyyyyK...',
        '....KyyyyyyK....',
        '.....KyyyyK.....',
        '......KYYK......',
        '......KyyK......',
        '......KyyK......',
        '....KKyyyyKK....',
        '....KYYYYYYK....',
        '....KKKKKKKK....',
        '................'],
    'story': [      # a bolt
        '................',
        '........KKKKK...',
        '.......KyyyyK...',
        '......KyyyyK....',
        '.....KyyyyK.....',
        '....KyyyyK......',
        '...KyyyyKKKK....',
        '...KyyyyyyyK....',
        '...KKKKyyyK.....',
        '......KyyK......',
        '.....KyyK.......',
        '.....KyK........',
        '....KyK.........',
        '....KK..........',
        '................',
        '................'],
}

# ---- the page's other icons (a fight's plates, the shop, rewards, the weather and terrain plates)
UI = {
    'eye': [      # someone watching
        '................',
        '................',
        '................',
        '................',
        '....KKKKKKKK....',
        '..KKWWWWWWWWKK..',
        '.KWWWKbbbbKWWWK.',
        'KWWWKbbKKbbKWWWK',
        'KWWWKbbKKbbKWWWK',
        '.KWWWKbbbbKWWWK.',
        '..KKWWWWWWWWKK..',
        '....KKKKKKKK....',
        '................',
        '................',
        '................',
        '................'],
    'bag': [      # a held item
        '................',
        '......KKKK......',
        '.....KK..KK.....',
        '....KKKKKKKK....',
        '...KooooooooK...',
        '..KooooooooooK..',
        '..KoKKKKKKKKoK..',
        '..KoKyyyyyyKoK..',
        '..KoKyyKKyyKoK..',
        '..KoKyyyyyyKoK..',
        '..KoKKKKKKKKoK..',
        '..KooooooooooK..',
        '..KNNNNNNNNNNK..',
        '...KKKKKKKKKK...',
        '................',
        '................'],
    'key': [      # a key item
        '................',
        '....KKKK........',
        '...KyyyyK.......',
        '..KyyKKyyK......',
        '..KyK..KyK......',
        '..KyK..KyK......',
        '..KyyKKyyK......',
        '...KyyyyYK......',
        '....KKKyYK......',
        '......KyYK......',
        '.......KyYK.....',
        '........KyYKK...',
        '.........KyYyK..',
        '..........KyKyK.',
        '...........K.K..',
        '................'],
    'sleep': [      # asleep
        '................',
        '..KKKKKKKK......',
        '..KbbbbbbK......',
        '..KKKKKbbK......',
        '.....KbbK.......',
        '....KbbK........',
        '...KbbK..KKKKKK.',
        '..KbbKKK.KbbbbK.',
        '..KbbbbK.KKKbbK.',
        '..KKKKKK...KbK..',
        '..........KbK...',
        '.........KbKKKK.',
        '.........KbbbbK.',
        '.........KKKKKK.',
        '................',
        '................'],
    'ice': [      # frozen
        '................',
        '......KKKK......',
        '....KKiiiiKK....',
        '..KKiiiWiiiiKK..',
        '.KiiiiWiiiiiccK.',
        '.KKKiiiiiiccKKK.',
        '.KccKKKiicKKKCK.',
        '.KcWcccKKKccCCK.',
        '.KcWccccKcccCCK.',
        '.KcccccCKcccCCK.',
        '.KccccccKccCCCK.',
        '.KKKccccKccCKKK.',
        '...KKKccKcKKK...',
        '......KKKKK.....',
        '................',
        '................'],
    'sword': [      # an attack
        '................',
        '...........KKK..',
        '..........KWWK..',
        '.........KWWK...',
        '........KWWK....',
        '.......KWWK.....',
        '......KWWK......',
        '..K..KWWK.......',
        '..KKKWWK........',
        '...KyKK.........',
        '..KnKyKK........',
        '.KnK.KKyK.......',
        '.KK....KK.......',
        '................',
        '................',
        '................'],
    'spark': [      # a skill
        '................',
        '.......KK.......',
        '......KyyK......',
        '......KyyK......',
        '.....KyWWyK.....',
        '..KKKyWWWWyKKK..',
        '.KyyyWWWWWWyyyK.',
        '.KyyyWWWWWWyyyK.',
        '..KKKyWWWWyKKK..',
        '.....KyWWyK.....',
        '......KyyK......',
        '......KyyK......',
        '.......KK.......',
        '................',
        '................',
        '................'],
    'shield': [      # Block
        '................',
        '..KKKKKKKKKKKK..',
        '..KbbbbbBBBBBK..',
        '..KbWbbbBBBBBK..',
        '..KbWbbbBBBBBK..',
        '..KbbbbbBBBBBK..',
        '..KbbbbbBBBBBK..',
        '..KbbbbbBBBBBK..',
        '...KbbbbBBBBK...',
        '...KbbbbBBBBK...',
        '....KbbbBBBK....',
        '.....KbbBBK.....',
        '......KbBK......',
        '.......KK.......',
        '................',
        '................'],
    'link': [      # a link
        '................',
        '................',
        '................',
        '........KKKKK...',
        '.......KwwwwwK..',
        '......KwKKKKwK..',
        '...KKKKwK..KwK..',
        '..KwwwKwKKKKwK..',
        '.KwKKKwKwwwwK...',
        '.KwK.KwwKKKK....',
        '.KwKKKKwK.......',
        '.KwwwwwK........',
        '..KKKKK.........',
        '................',
        '................',
        '................'],
    'sun': [      # harsh sunlight
        '................',
        '.......yy.......',
        '..y....yy....y..',
        '...y..KKKK..y...',
        '....KKyyyyKK....',
        '....KyyWyyyK....',
        '...KyyWyyyyyK...',
        'yy.KyyyyyyyyK.yy',
        'yy.KyyyyyyyyK.yy',
        '...KyyyyyyyyK...',
        '....KyyyyyoK....',
        '....KKyyooKK....',
        '...y..KKKK..y...',
        '..y....yy....y..',
        '.......yy.......',
        '................'],
    'rain': [      # rain
        '................',
        '................',
        '.....KKKK.......',
        '...KKwwwwKKK....',
        '..KwwWWwwwwwK...',
        '.KwwWWwwwwwwwKK.',
        '.KwwwwwwwwwwwwwK',
        '.KwwwwwwwwwwwwwK',
        '..KKKKKKKKKKKKK.',
        '................',
        '...b...b...b....',
        '..b...b...b.....',
        '................',
        '.....b...b...b..',
        '....b...b...b...',
        '................'],
    'hail': [      # hail
        '................',
        '................',
        '.....KKKK.......',
        '...KKwwwwKKK....',
        '..KwwWWwwwwwK...',
        '.KwwWWwwwwwwwKK.',
        '.KwwwwwwwwwwwwwK',
        '.KwwwwwwwwwwwwwK',
        '..KKKKKKKKKKKKK.',
        '................',
        '..cc....cc......',
        '..cc....cc......',
        '................',
        '......cc....cc..',
        '......cc....cc..',
        '................'],
    'snow': [      # snow
        '................',
        '.......KK.......',
        '....K..cc..K....',
        '...KcK.cc.KcK...',
        '....KcKccKcK....',
        '.....KccccK.....',
        '.KKKKKcWWcKKKKK.',
        '.KcccccWWcccccK.',
        '.KKKKKcWWcKKKKK.',
        '.....KccccK.....',
        '....KcKccKcK....',
        '...KcK.cc.KcK...',
        '....K..cc..K....',
        '.......KK.......',
        '................',
        '................'],
    'sand': [      # a sandstorm
        '................',
        '................',
        '................',
        '....KKKKKK......',
        '..KKssssssKK....',
        '.KssKKKKKKssK...',
        '.KK......KssK...',
        '..KKKKKKKsssK...',
        '.KsssssssssK....',
        '.KKKKKKKKKK..KK.',
        '....KKKKKKKKKsK.',
        '...KsssssssssK..',
        '....KKKKKKKKK...',
        '................',
        '................',
        '................'],
    'mist': [      # mist
        '................',
        '................',
        '................',
        '..KKKK....KKKK..',
        '.KmmmmKKKKmmmmK.',
        '.KKKKmmmmmmKKKK.',
        '.....KKKKKK.....',
        '..KKKK....KKKK..',
        '.KmmmmKKKKmmmmK.',
        '.KKKKmmmmmmKKKK.',
        '.....KKKKKK.....',
        '..KKKK....KKKK..',
        '.KmmmmKKKKmmmmK.',
        '.KKKKmmmmmmKKKK.',
        '.....KKKKKK.....',
        '................'],
    'orb': [      # psychic power
        '................',
        '................',
        '.....KKKKKK.....',
        '...KKvvvvvvKK...',
        '..KvvWWvvvvvvK..',
        '..KvWWvvvvvvVK..',
        '.KvvWvvvvvvvVVK.',
        '.KvvvvvvvvvvVVK.',
        '.KvvvvvvvvvVVVK.',
        '..KvvvvvvvVVVK..',
        '..KVvvvvVVVVVK..',
        '...KKVVVVVVKK...',
        '....KnKKKKnK....',
        '...KnnnnnnnnK...',
        '...KKKKKKKKKK...',
        '................'],
}


# ---- a symbol for each of the 18 types, to sit on a type's coloured chip: white shapes of our own, edged dark.
#      (Plain signs drawn here as shapes: a flame, a drop, a leaf, a bolt... none is any game's type icon.)
W_, C_ = (255, 255, 255, 255), (0, 0, 0, 0)


def _flame(d):
    d.polygon([(8, 1), (11, 5), (12, 9), (11, 12), (8, 14), (5, 12), (4, 9), (5, 6), (7, 7)], fill=W_)
    d.ellipse([7, 9, 9, 12], fill=C_)


def _drop(d):
    d.polygon([(8, 2), (12, 9), (11, 12), (8, 14), (5, 12), (4, 9)], fill=W_)
    d.point([(6, 10), (6, 11), (7, 12)], fill=C_)


def _leaf(d):
    d.polygon([(12, 2), (13, 7), (10, 11), (6, 12), (3, 13), (4, 9), (6, 5), (9, 3)], fill=W_)
    d.line([(5, 11), (11, 4)], fill=C_)


def _bolt(d):
    d.polygon([(9, 1), (4, 8), (7, 8), (6, 14), (12, 6), (9, 6), (11, 1)], fill=W_)


def _flake(d):
    # (thick arms with a tip on each: at one pixel wide it was the faintest of the 18)
    d.rectangle([7, 1, 8, 14], fill=W_)
    d.line([(2, 4), (13, 11)], fill=W_, width=2)
    d.line([(13, 4), (2, 11)], fill=W_, width=2)
    d.rectangle([5, 6, 10, 9], fill=W_)
    d.point([(6, 2), (9, 2), (6, 13), (9, 13)], fill=W_)


def _fist(d):
    d.rounded_rectangle([4, 4, 12, 12], radius=1, fill=W_)
    d.rectangle([2, 8, 4, 11], fill=W_)
    for x in (6, 8, 10):
        d.line([(x, 4), (x, 7)], fill=C_)


def _bubbles(d):
    d.ellipse([2, 7, 9, 14], fill=W_)
    d.ellipse([9, 2, 13, 6], fill=W_)
    d.ellipse([11, 9, 13, 11], fill=W_)
    d.point([(4, 9), (5, 9), (4, 10)], fill=C_)


def _peaks(d):
    d.polygon([(1, 13), (6, 4), (9, 9), (11, 6), (14, 13)], fill=W_)


def _wing(d):
    d.polygon([(2, 4), (9, 3), (14, 6), (11, 7), (13, 9), (9, 9), (10, 12), (5, 10), (3, 7)], fill=W_)


def _eye(d):
    d.ellipse([1, 4, 14, 11], fill=W_)
    d.ellipse([5, 5, 10, 10], fill=C_)
    d.rectangle([7, 7, 8, 8], fill=W_)


def _beetle(d):
    d.ellipse([5, 5, 10, 13], fill=W_)
    d.ellipse([6, 2, 9, 5], fill=W_)
    for a, b in (((5, 7), (2, 5)), ((5, 10), (2, 11)), ((10, 7), (13, 5)), ((10, 10), (13, 11))):
        d.line([a, b], fill=W_)
    d.line([(7, 7), (7, 12)], fill=C_)


def _stone(d):
    # (a boulder with a pebble beside it: a lone six-sided stone was too like Steel's nut)
    d.polygon([(2, 9), (4, 4), (8, 2), (11, 5), (11, 11), (7, 13), (3, 12)], fill=W_)
    d.line([(5, 5), (7, 8)], fill=C_)
    d.line([(7, 8), (6, 11)], fill=C_)
    d.ellipse([11, 10, 14, 13], fill=W_)


def _spook(d):
    d.ellipse([3, 2, 12, 11], fill=W_)
    d.rectangle([3, 7, 12, 13], fill=W_)
    d.point([(5, 13), (6, 13), (9, 13), (10, 13), (5, 6), (5, 7), (6, 6), (6, 7), (9, 6), (9, 7), (10, 6), (10, 7)], fill=C_)


def _claws(d):
    for x in (3, 7, 11):
        d.line([(x + 2, 2), (x, 13)], fill=W_, width=2)


def _moon(d):
    d.ellipse([2, 2, 13, 13], fill=W_)
    d.ellipse([6, 1, 15, 10], fill=C_)


def _nut(d):
    # (a gear: a wheel with four teeth and a hole)
    d.ellipse([3, 3, 12, 12], fill=W_)
    for box in ([7, 1, 8, 3], [7, 12, 8, 14], [1, 7, 3, 8], [12, 7, 14, 8]):
        d.rectangle(box, fill=W_)
    d.point([(3, 3), (12, 3), (3, 12), (12, 12)], fill=W_)
    d.ellipse([6, 6, 9, 9], fill=C_)


def _star(d):
    d.polygon([(8, 1), (9, 6), (14, 8), (9, 9), (8, 14), (7, 9), (2, 8), (7, 6)], fill=W_)


def _ring(d):
    d.ellipse([3, 3, 12, 12], fill=W_)
    d.ellipse([6, 6, 9, 9], fill=C_)


TYPES = {
    'normal': _ring, 'fire': _flame, 'water': _drop, 'grass': _leaf, 'electric': _bolt, 'ice': _flake, 'fighting': _fist,
    'poison': _bubbles, 'ground': _peaks, 'flying': _wing, 'psychic': _eye, 'bug': _beetle, 'rock': _stone, 'ghost': _spook,
    'dragon': _claws, 'dark': _moon, 'steel': _nut, 'fairy': _star,
}


def type_icon(fn):
    im = Image.new('RGBA', (16, 16), C_)
    fn(ImageDraw.Draw(im))
    px = im.load()
    solid = [[px[x, y][3] > 0 for x in range(16)] for y in range(16)]
    at = lambda x, y: 0 <= x < 16 and 0 <= y < 16 and solid[y][x]
    for y in range(16):
        for x in range(16):
            if not solid[y][x] and (at(x + 1, y) or at(x - 1, y) or at(x, y + 1) or at(x, y - 1)):
                px[x, y] = (28, 28, 36, 255)
    return im


def draw(rows):
    assert len(rows) == 16 and all(len(r) == 16 for r in rows), rows
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    px = im.load()
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != '.':
                c = PAL[ch]
                px[x, y] = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    return im


def main():
    os.makedirs(OUT, exist_ok=True)
    ims = []
    for kind, table in (('node', ICONS), ('ui', UI)):
        for name, rows in table.items():
            im = draw(rows)
            im.save(os.path.join(OUT, '%s_%s.png' % (kind, name)), optimize=True)
            ims.append(im)
    for name, fn in TYPES.items():
        im = type_icon(fn)
        im.save(os.path.join(OUT, 'type_%s.png' % name), optimize=True)
        ims.append(im)
    print('drew %d icons into pokespire/icons' % len(ims))
    if '--preview' in sys.argv:
        s = 8
        sheet = Image.new('RGBA', (len(ims) * 18 * s, 2 * 18 * s), (0, 0, 0, 255))
        for band, bg in enumerate([(200, 120, 80, 255), (26, 34, 44, 255)]):   # (a warm chip colour, and the dark UI)
            sheet.paste(Image.new('RGBA', (sheet.width, 18 * s), bg), (0, band * 18 * s))
            for i, im in enumerate(ims):
                big = im.resize((16 * s, 16 * s), Image.NEAREST)
                sheet.paste(big, (i * 18 * s + s, band * 18 * s + s), big)
        sheet.save(sys.argv[sys.argv.index('--preview') + 1])


if __name__ == '__main__':
    main()
