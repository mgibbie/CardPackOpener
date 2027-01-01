"""A picture to judge a set by: every letter as a patch and every thing once, on the set's own lawn (or its floor)."""
from PIL import Image, ImageDraw

from proof import Look, patch


def contact(s, path, width=640, scale=2):
    look, cells, x, y, tall = Look(s), [], 0, 0, 0
    first = next(iter(s.letters.values()), {})
    base = s.letters['.']['fill'][0] if 'fill' in s.letters.get('.', {}) else first['blob'][4] if 'blob' in first else 1
    own = lambda g: [[base if i in (1, None) else i for i in row] for row in g]
    blocks = [(c + ' ' + rule['name'], own(patch(rule))) for c, rule in s.letters.items()
              if not {'trees', 'narrow', 'rock', 'ledge', 'like'} & set(rule) and len(rule.get('mask', range(16))) == 16]
    blocks += [(name, own(t['ids'])) for name, t in s.things.items() if ' on ' not in name]
    for name, g in blocks:
        w, h = len(g[0]) * 16 + 16, len(g) * 16 + 24
        if x + w > width:
            x, y, tall = 0, y + tall, 0
        cells.append((name, g, x, y))
        x, tall = x + max(w, 48), max(tall, h)
    im, lawn = Image.new('RGB', (width, y + tall)), look.picture(base)
    for a in range(0, width, 16):
        for b in range(0, y + tall, 16):
            im.paste(lawn, (a, b))
    for name, g, x, y in cells:
        for j, row in enumerate(g):
            for i, t in enumerate(row):
                im.paste(look.picture(t), (x + i * 16, y + 16 + j * 16))
    im = im.resize((im.width * scale, im.height * scale), 0)
    d = ImageDraw.Draw(im)
    for name, g, x, y in cells:
        d.text((x * scale + 2, y * scale + 14), name[:8 + 5 * len(g[0])], fill='black')
    im.save(path)
