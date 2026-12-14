"""Pokespire: the map's node icons as pixel art of our own (.claude/skills/pixel-art/SKILL.md).

  python tools/pokespire_gen_icons.py [--preview <out.png>]

Writes pokespire/icons/node_<type>.png: 16 x 16 each, clear behind. They replace the emoji the map used, which every
device drew its own way. All are plain objects drawn here (swords, a skull, a chest...), nothing from any game.
"""
import os
import sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'pokespire', 'icons')

PAL = {
    'K': '#1c1c24', 'W': '#ffffff', 'w': '#c8ccd8', 'n': '#a8703c', 'N': '#6a4020', 'y': '#f8cc48', 'Y': '#b88420',
    'G': '#48a848', 'g': '#90e088', 'D': '#2a6a30', 'r': '#d83848', 'b': '#3878c8', 'p': '#e84868', 'P': '#98283c',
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
    for name, rows in ICONS.items():
        im = draw(rows)
        im.save(os.path.join(OUT, 'node_%s.png' % name), optimize=True)
        ims.append(im)
    print('drew %d icons into pokespire/icons' % len(ims))
    if '--preview' in sys.argv:
        s = 8
        sheet = Image.new('RGBA', (len(ims) * 18 * s, 2 * 18 * s), (0, 0, 0, 255))
        for band, bg in enumerate([(244, 239, 224, 255), (26, 34, 44, 255)]):   # (a node's own cream, and the dark UI)
            sheet.paste(Image.new('RGBA', (sheet.width, 18 * s), bg), (0, band * 18 * s))
            for i, im in enumerate(ims):
                big = im.resize((16 * s, 16 * s), Image.NEAREST)
                sheet.paste(big, (i * 18 * s + s, band * 18 * s + s), big)
        sheet.save(sys.argv[sys.argv.index('--preview') + 1])


if __name__ == '__main__':
    main()
