"""KalosForest: the deep woods. Hoenn's own lawn, trees and grasses in the shade of old trees, with light falling in.

The woods cost no new pieces: they are General's, shown in four dark copies of its palettes. New are the shafts of light, the great
trunks, a fallen one and a mossy stump.
"""
import math

import gamedata
import sheets
from build import Layer, Set
from canvas import Canvas
from country import BARK, BARK_COLOURS, CAP_COLOURS, clump, mushroom
from grounds import gravel, gravel_colours
from street import FLOWER_COLOURS
from town import props

LAWN_DOTS = ['dddedddcdddedddd', 'ddccddddddddddde', 'deccdddddddddddd', 'dddddddddcdddddd', 'ddddddddddddccdd', 'dddddddddeddccdd', 'dcddeddddddddddd', 'dddddddddddddddd']
LIGHT = {' ': 0, **{'%s%d' % (c, k): 1 + k * 3 + 'dec'.index(c) for k in range(5) for c in 'dec'}}


def shade(colour, r=.62, g=.74, b=.76):
    """a colour as it looks under the trees"""
    v = [int(colour[i:i + 2], 16) for i in (0, 2, 4)]
    return '%02x%02x%02x' % tuple(int(a * k) for a, k in zip(v, (r, g, b)))


def lit(general, k):
    """the lawn's three colours, from shade (0) to full sun (4)"""
    base = {'d': '73c5a4', 'e': '41b483', 'c': 'a4d5c5'}
    sun = {'d': 'd5f69c', 'e': 'b4e683', 'c': 'f6ffcd'}
    out = []
    for c in 'dec':
        a, z = shade(base[c]), sun[c]
        f = (0, .3, .52, .74, 1)[k]
        out.append(''.join('%02x' % round(int(a[i:i + 2], 16) * (1 - f) + int(z[i:i + 2], 16) * f) for i in (0, 2, 4)))
    return out


def shaft(w, h, wide, lean):
    """light on the floor: brightest where it comes in at the top, fading down to the right; opaque, floor and all"""
    c = Canvas(w * 16, h * 16, LIGHT)
    for y in range(c.h):
        for x in range(c.w):
            u = x - (3 + wide / 2 + y * lean)                      # across the shaft
            across = 1 - abs(u) / (wide / 2)
            down = 1 - y / (c.h - 6)
            v = (.9 + 3.6 * down) * min(1, across * 2.6) if across > 0 and down > 0 else 0
            if y < 2:
                v = 0 if abs(u) > wide / 2 - 2 + y else v
            stripe = .35 if (x - y * lean) % 13 < 3 and across > .2 else 0      # beams side by side
            grain = ((x * 2 + y * 3) % 4) / 4 - .37
            k = max(0, min(4, int(v + stripe + grain + .25)))
            c.dot(x, y, '%s%d' % (LAWN_DOTS[y % 8][x % 16], k))
    return c


def bark_at(f, x, y):
    groove = math.sin(x * .62 + math.sin(y * .11) * 1.3)
    k = 'b' if f < -.6 else 'B' if f < .25 else 'n'
    if groove > .78:
        k = {'b': 'B', 'B': 'n', 'n': 'N'}[k]
    return 'N' if f > .82 else k


def great_trunk():
    """an old tree, five wide and six high: a broad trunk on its roots under a crown that goes on out of sight"""
    c = Canvas(80, 96, BARK)
    mid = 39.5
    for y in range(34, 95):
        r = 17 + max(0, y - 66) ** 1.55 * .1
        for x in range(80):
            d = x - mid
            foot = 91 + 3 * math.sin(x * .42 + .6)
            if abs(d) <= r and y < foot:
                c.dot(x, y, bark_at(d / r, x / (1 + max(0, y - 66) * .012), y))
    c.outline('K', inside=True)
    for x, y in ((28, 82), (33, 88), (47, 86), (52, 80)):          # moss on the roots
        for a in range(-5, 6):
            for b in range(-2, 3):
                if a * a / 26 + b * b / 5 <= 1 and c.get(x + a, y + b):
                    c.dot(x + a, y + b, 'L' if b < 0 else 'g' if b < 2 else 'd')
    for a in range(-5, 6):                                          # a hollow
        for b in range(-7, 8):
            d = a * a / 25 + b * b / 49
            if d <= 1:
                c.dot(41 + a, 66 + b, 'K' if d > .55 else 'i')
    for j, (y, n) in enumerate(((12, 2), (22, 2), (33, 2), (42, 1.5))):
        for k in range(-2, 3):
            x = k * 16 + (8 if j % 2 else 0)
            if abs(x) <= n * 14:
                clump(c, 40 + x, y)
    for x in range(80):
        for y in [y for y in range(44, 66) if c.px[y, x] in (c.n('b'), c.n('B'), c.n('n'))][:6]:
            c.dot(x, y, 'N')
    return c


def fallen_trunk():
    """a mossy trunk on the ground, five wide and two high"""
    c = Canvas(80, 32, BARK)
    for y in range(8, 29):
        f = (y - 18) / 10.5
        if abs(f) <= 1:
            for x in range(8, 74):
                c.dot(x, y, bark_at(f, y * 1.2 + math.sin(x * .09) * 2, x * .6))
    for y in range(6, 31):                                          # its cut end, with rings
        for x in range(0, 20):
            d = math.hypot((x - 9) / .72, y - 18)
            if d <= 11.3:
                c.dot(x, y, 'K' if d > 10.3 else 'b' if int(d) % 3 else 'B')
    for x in range(20, 74):
        top = 8 + round(2.4 + 1.6 * math.sin(x * .33) + 1.3 * math.sin(x * .81))
        for y in range(7, top + 2):
            if x < 72:
                c.dot(x, y, 'l' if y == 7 and x % 5 < 3 else 'L' if y < top else 'd')
    for x, y in ((66, 4), (50, 26)):                                # a broken branch, a tuft of moss
        c.rect(x, y, x + 3, y + 5, 'B').v_line(x, y, y + 5, 'b')
    for y in range(8, 29):
        c.dot(74 + (y % 5 < 2) - (y % 7 < 2), y, 'N')
    return c.outline('K')


def stump():
    """a mossy stump, two wide and two high"""
    c = Canvas(32, 32, BARK)
    for y in range(12, 31):
        r = 11.5 + max(0, y - 22) ** 1.5 * .16
        for x in range(32):
            if abs(x - 15.5) <= r and y < 29 + 1.6 * math.sin(x * .8):
                c.dot(x, y, bark_at((x - 15.5) / r, x, y))
    for y in range(4, 21):
        for x in range(32):
            d = math.hypot(x - 15.5, (y - 12) * 1.55)
            if d <= 12:
                c.dot(x, y, 'K' if d > 11 else 'b' if int(d) % 3 else 'n' if d > 2 else 'N')
    for x in range(4, 28):
        n = round(2 + 2 * math.sin(x * .7 + 1))
        for y in range(19, 21 + n):
            if c.get(x, y) and (x < 12 or x > 21):
                c.dot(x, y, 'L' if y < 20 + n else 'd')
    return c.outline('K')


def recoloured(s, rule, banks, metas, key=None):
    """a rule of General's table with every tile drawn again in the dark palettes"""
    if key in ('level', 'solid', 'name', 'joins', 'also', 'strict', 'on') or isinstance(rule, (bool, str)):
        return rule
    if isinstance(rule, int):
        words = [w & 0xFFF | banks.get(w >> 12, w >> 12) << 12 if w & 0x3FF else 0 for w in metas['metatiles'][rule]]
        dark = s.metatile(words[:4], words[4:], metas['attributes'][rule])
        s.table.setdefault('lit', {})[str(dark)] = rule
        return dark
    if isinstance(rule, list):
        return [recoloured(s, v, banks, metas) for v in rule]
    return {k: recoloured(s, v, banks, metas, k) for k, v in rule.items()}


def make(general):
    dark = lambda i: [shade(c[1:]) for c in general[i]][1:]
    sand = gravel_colours(general)
    path = [{10: 'b4bed0', 11: '9aa7be', 12: '7f8caa', 13: '637093'}.get(i, shade(c)) for i, c in enumerate(sand)]
    s = Set('gTileset_KalosForest', {'d0': dark(0), 'd1': dark(1), 'd2': dark(2), 'd3': dark(3), 'gravel': path, 'road': sand,
                                     'light': sum((lit(general, k) for k in range(5)), []), 'cap': CAP_COLOURS, 'flower': FLOWER_COLOURS,
                                     'bark': [shade(c, .8, .84, .88) for c in BARK_COLOURS]}, general)
    metas = gamedata.read('tilesets/emerald_primary_general_metatiles.json')
    banks = {i: s.banks['d%d' % i] for i in range(4)}
    table = sheets.tables()[('emerald', 'gTileset_General')]
    old = table['letters']
    for c in '.,;Tnlfv':
        rule = {k: v for k, v in old[c].items() if k not in ('also', 'below')}
        for k in ('trees', 'narrow'):
            if k in rule:
                rule[k] = {**rule[k], 'crown': {g: i for g, i in rule[k]['crown'].items() if g in '.f,;'}}
        s.letters[c] = {**recoloured(s, rule, banks, metas), 'name': 'dark ' + rule['name']}
    s.grounds['lawn'] = s.meta[s.letters['.']['fill'][0] - 512][:4]
    gravel(s)
    s.letters['s']['name'] = 'blue-grey forest path'
    s.table['border'] = s.letters['T']['trees']['body']
    for name, what in (('light shaft', (5, 6, 42, .36)), ('narrow light shaft', (4, 5, 26, .36))):
        w, h, *_ = what
        s.thing(name, [Layer(shaft(*what), 'light')], 0, open_=[(x, y) for x in range(w) for y in range(h)], on=True)
    s.thing('great trunk', [Layer(great_trunk(), 'bark')], 4)
    s.thing('fallen trunk', [Layer(fallen_trunk(), 'bark')], 0)
    s.thing('mossy stump', [Layer(stump(), 'bark')], 0)
    for size, word in ((2, 'big'), (1, 'small')):
        s.thing('%s red mushroom' % word, [Layer(mushroom(size), 'cap')], size - 1, on=True)
    for thing in ('wooden sign', 'boulder', 'small rock'):
        t = table['things'][thing]
        s.things['dark ' + thing] = {**t, 'ids': recoloured(s, t['ids'], banks, metas)}
    props(s, ('lawn',), ('town sign', 'bench'))
    for i in s.letters['s']['blob']:                                # the same road in the sun, as it lies on the maps outside
        words = [w & 0xFFF | s.banks['road'] << 12 for w in s.meta[i - 512][:4]]
        s.table['lit'][str(i)] = s.metatile(words, [0] * 4, 0)
    return s, ('The deep woods (Santalune Forest; the woods of Routes 10, 14 and 20 and the far village want them too): lawn, tall and long grass, trees, pale grass and '
               'flowers in the shade, a blue-grey path (s), light shafts to walk through ("light shaft" five by six, "narrow light shaft" four by five: on dark lawn "." only, their '
               'top edge against the trees), "great trunk", "fallen trunk", "mossy stump", mushrooms, "dark wooden sign" (the board of a sign here), "dark boulder", "dark small rock", dark ledges (v). The sunny lawn stays as the digit 9. Where a wood ends at a sunny map, name a few corners under "lit" in the plan: trees, grass and road there stand in the sun, '
               'so that the shade ends along the crowns and not along the border.')
