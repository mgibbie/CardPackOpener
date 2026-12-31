"""Palms, hibiscus, plumeria, ferns: all in General's own leaf palette, so they cost no palette and match its lawn."""
import math

from build import Layer
from canvas import Canvas
from grounds import LEAF


def frond(c, x0, y0, x1, y1, sag, wide, light):
    """one leaf from the crown's heart to its tip: leaflets hang from the rib, side by side, every third one in the dark"""
    n = max(abs(x1 - x0), abs(y1 - y0)) * 2 or 1
    way, steep = 1 if x1 >= x0 else -1, abs(y1 - y0) > abs(x1 - x0) * 1.2
    a, b, m, d = light
    rib = [(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - sag * 4 * t * (1 - t), t) for t in (k / n for k in range(n + 1))]
    for x, y, t in rib:
        long = wide * min(1, .35 + 2.2 * t) * min(1, (1.08 - t) * 2.6)
        k3 = int(y if steep else x) % 3
        tone = {0: b, 1: m, 2: d}[k3]
        long -= {0: 0, 1: 0, 2: 1.5}[k3]
        for side in (-1, 1) if steep else (1,):
            for k in range(int(long * (.6 if steep else 1)) + 1):
                px, py = (x + side * k, y + k * .8 * (1 if y1 > y0 else .6)) if steep else (x + way * k * .4, y + k)
                c.dot(int(px), int(py), d if k > long * .75 and k3 else tone)
    for x, y, t in rib:
        if t < .85:
            c.dot(int(x), int(y), a)


BACK, MID, FRONT = ('d', 'd', 'D', 'D'), ('L', 'L', 'd', 'D'), ('l', 'L', 'd', 'D')


def palm(lean=0, tall=48, nuts=True):
    """three tiles wide, three high; the foot stands in the middle one of the lowest row"""
    c = Canvas(48, tall, LEAF)
    cx, cy = 23 + lean, 15
    foot = 23
    for y in range(cy + 2, tall - 1):                           # the trunk, ringed, thicker at the foot
        t = (y - cy) / (tall - 2 - cy)
        x = round(cx + (foot - cx) * (t ** .6))
        w = 2 if t < .85 else 3
        c.h_line(x - w + 1, x + w, y, 'K')
        c.h_line(x - w + 2, x + w - 1, y, 'b')
        c.dot(x - w + 2, y, 'o')
        c.dot(x + w - 1, y, 'e')
        if y % 4 == 3:
            c.h_line(x - w + 3, x + w - 1, y, 'e')
    c.h_line(foot - 3, foot + 4, tall - 1, 'K')
    for x1, y1, sag, wide, light in ((cx - 12, cy - 11, 2, 6, BACK), (cx + 12, cy - 11, 2, 6, BACK), (cx + 1, cy - 14, 0, 5, BACK),
                                     (cx - 21, cy - 1, 6, 8, MID), (cx + 21, cy - 1, 6, 8, MID),
                                     (cx - 16, cy + 9, 9, 7, FRONT), (cx + 16, cy + 9, 9, 7, FRONT), (cx - 6, cy + 13, 2, 5, MID), (cx + 7, cy + 13, 2, 5, MID)):
        frond(c, cx, cy, x1, y1, sag, wide, light)
    c.outline('D', inside=False, box=(0, 0, 47, 31))
    if nuts:
        for x, y in ((cx - 3, cy + 2), (cx + 2, cy + 3)):
            c.art(x, y, [' KK ', 'KobK', 'KbeK', ' KK '])
    return c


def clump(c, cx, cy, rx, ry, tones='lLdD', edge='D'):
    """a round tuft of leaves, lit from the upper left; the shades meet in teeth, as leaves do"""
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            a, b = (x + .5 - cx) / rx, (y + .5 - cy) / ry
            r = a * a + b * b
            tooth = (0, .10, .18, .06)[(x + 2 * (y // 2)) % 4]
            if r > 1 - tooth * .6:
                continue
            v = a * .45 + b * .8 + tooth * 1.6
            c.dot(x, y, tones[0] if v < -.38 else tones[1] if v < .12 else tones[2] if v < .72 else tones[3])
    return c


def ring(c, colour, box=None):
    c.outline(colour, inside=False, box=box)
    return c


TUFTS = [(6, (12, 20), 'lLdd'), (10, (7, 16, 25), 'lLdD'), (14, (11, 21), 'lLdD'), (18, (5.5, 16, 26.5), 'lLdD'), (22, (10.5, 21.5), 'lLdD'),
         (26, (5.5, 16, 26.5), 'LLdD'), (30, (10.5, 21.5), 'LddD'), (33, (5.5, 16, 26.5), 'LddD'), (36, (10.5, 21.5), 'dddD')]


def big_tree(blossom=None, tufts=None):
    """a broad island tree, two wide and three high, in rows it closes to a wood"""
    c = Canvas(32, 48, LEAF)
    c.rect(12, 36, 19, 45, 'K').rect(13, 36, 18, 45, 'b').v_line(13, 36, 45, 'o').rect(17, 36, 18, 45, 'e')
    c.h_line(9, 22, 46, 'K').h_line(11, 20, 45, 'e').dot(10, 45, 'K').dot(21, 45, 'K')
    for y, xs, tones in tufts or TUFTS:
        for x in xs:
            d = Canvas(32, 48, LEAF)
            clump(d, x, y, 5.2, 4.6, tones)
            ring(d, 'D' if tones[3] == 'D' else 'd')
            c.paste(d, 0, 0)
    c.outline('D')
    c.rect(0, 47, 31, 47, 0)
    if blossom:
        for x, y in ((9, 15), (20, 9), (25, 18), (14, 22), (5, 27), (22, 27), (13, 31), (27, 34)):
            c.art(x, y, blossom)
    return c


TUFTS2 = [(9, (10, 17), 'lLdd'), (12, (6, 14, 22), 'lLdD'), (15, (9.5, 18.5, 26.5), 'lLdD'), (19, (5.5, 13.5, 22.5), 'lLdD'), (23, (9, 18, 26.5), 'lLdD'),
          (27, (5.5, 14, 23), 'LLdD'), (31, (9, 18.5, 26.5), 'LddD'), (34, (5.5, 14, 23), 'LddD'), (37, (10, 19.5), 'dddD')]


def trees(s, bank='g2', blossom=None, grounds=('.', ',', 'b', 's'), picture=None):
    """the letter T: the wood's own tree instead of Hoenn's; joins.py gives it a second shape where there is room"""
    s.wood = bank, blossom, grounds, picture is None or isinstance(picture, tuple) and picture
    a = picture[0] if isinstance(picture, tuple) else picture or big_tree(blossom)
    s.letters['T'] = {'name': 'island trees', 'solid': True, 'level': 0, 'trees': tree_tiles(s, bank, a, a, grounds)}


def two_trees(s):
    """every second tree of a wood has another crown; a set with trees of its own gives a pair of pictures"""
    bank, blossom, grounds, own = getattr(s, 'wood', (None, None, None, False))
    if not own:
        return False
    a, b = own if isinstance(own, tuple) else (big_tree(blossom), big_tree(blossom, TUFTS2))
    s.letters['T']['trees'] = {**tree_tiles(s, bank, a, b, grounds), 'other': tree_tiles(s, bank, b, a, grounds)}


def tree_tiles(s, bank, c, after, grounds):
    """the tiles of the tree `c` in a wood where the row before it is of the kind `after`"""
    lawn = s.grounds['lawn']

    def part(rows, g, over):
        """(left, right): the tree's rows laid over one another, the first one at the back"""
        out = []
        for half in (0, 1):
            d = Canvas(16, 16, LEAF)
            for pic, row, slide in rows:
                x = (half ^ slide) * 16
                src = pic.px[row * 16:row * 16 + 16, x:x + 16]
                d.px[src > 0] = src[src > 0]
            out.append(s.cell([Layer(d, bank)], 0, 0, g, over, 0))
        return out
    crown = {}
    for g in grounds:
        own = s.letters.get(g, {}).get('fill', [0])[0]
        ground = lawn if g in '.f' else s.meta[own - 512][:4] if own >= 512 else s.meta[s.letters[g]['blob'][4] - 512][:4] if g in s.letters and 'blob' in s.letters[g] and s.letters[g]['blob'][4] >= 512 else [0x2010, 0x2011, 0x2020, 0x2021]
        crown[g] = part([(c, 0, 0)], ground, True)
        if g == ',':
            crown[g] = [s.metatile(s.meta[i - 512][:4], s.meta[i - 512][4:], 2) for i in crown[g]]
    crown['f'] = crown['.']
    return {'body': [part([(c, 1, 0)], lawn, False), part([(c, 2, 0), (after, 0, 0)], lawn, False)], 'foot': part([(c, 2, 0)], lawn, False),
            'shift': part([(c, 2, 0), (after, 0, 1)], lawn, False), 'crown': crown}


def leafy(blade='L'):
    """a clump of long upright leaves, one wide and two high: bananas and ti plants"""
    c = Canvas(16, 32, LEAF)
    for x1, y1, sag, light in ((2, 10, 2, BACK), (13, 10, 2, BACK), (8, 3, 0, BACK), (1, 18, 3, MID), (14, 18, 3, MID), (5, 6, 1, MID), (11, 6, 1, MID), (4, 24, 3, FRONT), (12, 24, 3, FRONT), (8, 12, 0, FRONT)):
        frond(c, 7, 28, x1, y1, sag, 3, light)
    c.h_line(5, 10, 29, 'D')
    ring(c, 'D')
    return c


FLOWER = [' rr ', 'rRRr', 'rRor', ' rr ']


def hibiscus(w=16, h=16, places=((3, 4), (9, 3), (6, 9), (11, 9)), swap=None):
    c = Canvas(w, h, LEAF)
    clump(c, w / 2, h / 2 + 1, w / 2 - .5, h / 2 - 1.5)
    ring(c, 'D')
    for x, y in places:
        c.art(x - 1, y - 1, [' RR ', 'RrrR', 'RroR', ' RR '], swap)
    return c


def plumeria():
    """a small round tree full of pale blossoms, two by two"""
    c = Canvas(32, 32, LEAF)
    c.rect(14, 20, 17, 29, 'b').v_line(13, 20, 30, 'K').v_line(18, 20, 30, 'K').v_line(14, 20, 29, 'o').h_line(12, 19, 30, 'K')
    for y, xs, tones in ((6, (12, 20), 'lLdd'), (10, (6.5, 16, 25.5), 'lLdD'), (14, (10.5, 21.5), 'lLdD'), (18, (5.5, 16, 26.5), 'LLdD'), (20, (10.5, 21.5), 'LddD')):
        for x in xs:
            d = Canvas(32, 32, LEAF)
            clump(d, x, y, 5.2, 4.6, tones)
            ring(d, 'D')
            c.paste(d, 0, 0)
    for x, y in ((14, 3), (7, 8), (20, 7), (13, 11), (25, 12), (3, 13), (19, 16), (9, 17), (26, 18)):
        c.art(x, y, [' p ', 'pop', ' p '])
    return c


def fern():
    c = Canvas(16, 16, LEAF)
    for x1, y1, sag, light in ((1, 5, 3, BACK), (14, 5, 3, BACK), (8, 1, 0, BACK), (0, 11, 4, MID), (15, 11, 4, MID), (4, 3, 2, FRONT), (12, 3, 2, FRONT)):
        frond(c, 7, 13, x1, y1, sag, 3, light)
    return ring(c, 'D')


def plum():
    """a plum tree in bloom: a dark crooked trunk, a loose crown of pink, two wide and three high"""
    c = Canvas(32, 48, LEAF)
    for y in range(22, 46):
        x = 15 + (y // 5) % 2 - (1 if y < 30 else 0)
        c.rect(x - 1, y, x + 2, y, 'b').dot(x - 2, y, 'K').dot(x + 3, y, 'K').dot(x + 2, y, 'e')
    c.h_line(12, 19, 46, 'K')
    for k in range(7):
        c.rect(12 - k, 26 - k, 13 - k, 27 - k, 'b').rect(18 + k, 25 - k, 19 + k, 26 - k, 'e')
    c.fill(lambda x, y: min(((x - a) / p) ** 2 + ((y - b) / q) ** 2 for a, b, p, q in ((16, 9, 10, 8), (8, 16, 7, 6), (24, 16, 7, 6), (16, 19, 8, 5))) < 1,
           lambda x, y: 'r' if x + y < 32 or (x * 5 + y * 7) % 9 < 5 else 'R', (0, 0, 31, 27))
    for x, y in ((9, 6), (18, 4), (13, 12), (22, 10), (6, 15), (16, 18), (25, 16), (11, 20), (21, 21)):
        c.art(x - 1, y - 1, [' p ', 'pop', ' p '])
    return ring(c, 'K', (0, 0, 31, 27))
