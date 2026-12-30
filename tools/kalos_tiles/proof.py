"""A picture to judge a set by: every letter as a patch and every thing once, on General's lawn."""
import numpy as np
from PIL import Image, ImageDraw

import gamedata

SHAPE = ['.......', '.XXXXX.', '.XXXXX.', '.XX.XX.', '.XXXXX.', '.......']
LINES = ['.......', '.XXXXX.', '.X.X.X.', '.XXX.X.', '...XXX.', '.......']
CORNER = {'tl': (-1, -1), 'tr': (1, -1), 'bl': (-1, 1), 'br': (1, 1)}


class Look:
    """the set's metatiles as pictures, with General's in front of them"""

    def __init__(self, s):
        self.s = s
        self.general = gamedata.Tiles(gamedata.GENERAL, gamedata.GENERAL, 'emerald')
        self.general._load()
        rgb = lambda c: tuple(int(c[k:k + 2], 16) for k in (0, 2, 4))
        self.pals = [[rgb(c[1:]) for c in p] for p in s.general] + [[(0, 0, 0)] + [rgb(c) for c in p] for p in s.colours.values()]
        self.general._palettes = [(p + [(0, 0, 0)] * 16)[:16] for p in self.pals]

    def picture(self, i):
        if i < 512:
            return self.general.picture(i)
        im = Image.new('RGB', (16, 16))
        for k, t in enumerate(self.s.meta[i - 512]):
            at = (k % 2 * 8, k % 4 // 2 * 8)
            if t and t & 0x3FF < 512:
                p = self.general._piece(t)
                im.paste(p, at, p)
            elif t:
                px = self.s.pieces[(t & 0x3FF) - 512]
                px = px[:, ::-1] if t & 0x400 else px
                px = px[::-1] if t & 0x800 else px
                table = np.array((self.pals[t >> 12] + [(255, 0, 255)] * 16)[:16], np.uint8)
                im.paste(Image.fromarray(table[px]), at, Image.fromarray(((px > 0) * 255).astype(np.uint8)))
        return im


def patch(rule):
    """a letter drawn over a shape that shows its edges"""
    lines = 'mask' in rule
    if 'pair' in rule:
        return [rule['pair']] * 3
    if not lines and 'blob' not in rule:
        ids = rule.get('fill') or [1]
        return [[ids[(x * 5 + y * 3) % len(ids)] for x in range(4)] for y in range(3)]
    shape = LINES if lines else SHAPE
    on = lambda a, d: shape[d][a] == 'X'
    g = [[1] * 7 for _ in shape]
    for d in range(1, 5):
        for a in range(1, 6):
            if not on(a, d):
                continue
            n, e, s, w = on(a, d - 1), on(a + 1, d), on(a, d + 1), on(a - 1, d)
            if lines:
                g[d][a] = rule['mask'][''.join(k for k, v in zip('NESW', (n, e, s, w)) if v)]
                continue
            g[d][a] = rule['blob'][(0 if not n else 2 if not s else 1) * 3 + (0 if not w else 2 if not e else 1)]
            for key, (p, q) in CORNER.items():
                if n and e and s and w and not on(a + p, d + q):
                    g[d][a] = (rule.get('inner') or {}).get(key, g[d][a])
    return g


def contact(s, path, width=560, scale=2):
    look, cells, x, y, tall = Look(s), [], 0, 0, 0
    blocks = [(c + ' ' + rule['name'], patch(rule)) for c, rule in s.letters.items() if c not in s.old]
    blocks += [(name, [[1 if i is None else i for i in row] for row in t['ids']]) for name, t in s.things.items() if ' on ' not in name and name not in s.old]
    for name, g in blocks:
        w, h = len(g[0]) * 16 + 16, len(g) * 16 + 24
        if x + w > width:
            x, y, tall = 0, y + tall, 0
        cells.append((name, g, x, y))
        x, tall = x + max(w, 48), max(tall, h)
    lawn = look.picture(1)
    im = Image.new('RGB', (width, y + tall))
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
        d.text((x * scale + 2, y * scale + 14), name, fill='black')
    im.save(path)
