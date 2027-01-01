"""The pictures on the home page (index.html): every tile, and the Battlecards panel. Drawn by us in the house style (.claude/skills/pixel-art/SKILL.md).

  python tools/home_tiles.py                 build every picture into site/tiles/
  python tools/home_tiles.py descent micatro build only those
  python tools/home_tiles.py --sheet x.png   all of them on one sheet to LOOK at: six times as large, and at real size on the page's panel

One set, so one rule for all of them:
  * 32 x 32 art pixels, shown at 64 x 64: an art pixel is as large as a pixel of the page's font
  * the whole square is a place in the game, in the game's own colours, with ONE large subject
  * every part is edged in its own dark shade; light from above; flat shades and clusters, no gradients, no soft edges
  * nothing that matters in the outer corners: the page rounds them off
Creatures and people the game already has are cut from its own sheets (`cut`), never redrawn; all the rest is drawn here.
Two differ: `battlecards` is 80 x 54 on a clear ground (shown at three times that), and `micasurvivor` is saved where its game keeps it (ELSEWHERE).
"""
import math
import os
import sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'site', 'tiles')
N = 32
TILES = {}


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


class Pic:
    """A 32 x 32 picture (or w x h). Everything is a whole pixel of one flat colour; None is clear."""

    def __init__(self, base, w=N, h=N):
        self.w, self.h = w, h
        self.p = [[base] * w for _ in range(h)]

    def put(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h and c:
            self.p[y][x] = c

    def rect(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                self.put(i, j, c)

    def disc(self, cx, cy, r, c):
        for y in range(self.h):
            for x in range(self.w):
                if (x - cx) ** 2 + (y - cy) ** 2 <= r * r:
                    self.put(x, y, c)

    def stamp(self, x, y, pal, grid, flip=False, flat=None):
        """A text grid: one character for a pixel, '.' clear. `flat`: the whole shape in one colour (a shadow)."""
        rows = [r for r in grid.strip('\n').split('\n')]
        w = max(map(len, rows))
        for j, row in enumerate(rows):
            row = row.ljust(w, '.')
            for i, ch in enumerate(reversed(row) if flip else row):
                if ch != '.':
                    self.put(x + i, y + j, flat or pal[ch])

    def cut(self, x, y, sheet, box, flip=False, colours=0):
        """A sprite the game already has, as it is. `colours`: a softly shaded sheet, brought down to so many flat ones."""
        im = Image.open(os.path.join(ROOT, sheet)).convert('RGBA').crop(box)
        if colours:
            a = im.getchannel('A').point(lambda v: 255 if v > 127 else 0)
            flat = Image.new('RGB', im.size, (0, 0, 0))
            flat.paste(im.convert('RGB'), (0, 0), a)
            im = flat.quantize(colors=colours, method=Image.Quantize.MAXCOVERAGE, dither=Image.Dither.NONE).convert('RGBA')
            im.putalpha(a)
        for j in range(im.height):
            for i in range(im.width):
                r, g, b, a = im.getpixel((im.width - 1 - i if flip else i, j))
                if a > 127:
                    self.put(x + i, y + j, '#%02x%02x%02x' % (r, g, b))

    def swirl(self, shades, seed=0.0, size=1.0):
        """The slow paint behind a Balatro-style menu, in flat bands: each pixel takes one of `shades`."""
        for y in range(N):
            for x in range(N):
                u, v = x / 7.0 / size + seed, y / 7.0 / size - seed
                for k in range(3):
                    u, v = u + math.sin(v * 1.1 + k * 1.7 + seed), v + math.cos(u * 0.9 - k * 1.3)
                t = (math.sin(u * 0.8) + math.cos(v * 0.7) + 2) / 4
                self.p[y][x] = shades[min(len(shades) - 1, int(t * len(shades)))]
        self.calm(3)

    def calm(self, rounds=1):
        """No lone pixel: one with fewer than two like it around takes its neighbours' commonest colour."""
        for _ in range(rounds):
            old = [r[:] for r in self.p]
            for y in range(N):
                for x in range(N):
                    near = [old[j][i] for j in range(max(0, y - 1), min(N, y + 2)) for i in range(max(0, x - 1), min(N, x + 2)) if (i, j) != (x, y)]
                    if near.count(old[y][x]) < 3:
                        self.p[y][x] = max(sorted(set(near)), key=near.count)

    def image(self):
        if any(c is None for row in self.p for c in row):
            im = Image.new('RGBA', (self.w, self.h))
            im.putdata([rgb(c) + (255,) if c else (0, 0, 0, 0) for row in self.p for c in row])
            return im
        im = Image.new('RGB', (self.w, self.h))
        im.putdata([rgb(c) for row in self.p for c in row])
        return im.quantize(colors=256, dither=Image.Dither.NONE)


def tile(f):
    TILES[f.__name__] = f
    return f


# ---------------------------------------------------------------- the pictures

@tile
def overworld():
    """The player and a partner on the first town's lawn, flowers beside them, the wood behind."""
    p = Pic('#73c285')
    wood = {'d': '#1f5a3c', 'm': '#2f8050', 'l': '#55ad62', 't': '#4a3a34'}
    crown = '''
..lllll..
.lllmmmm.
llmmllmmm
lmmmmmmmd
mmmlmmmdd
dmmmmmddd
.ddmmddd.
..ddddd..
...ttt...
'''
    p.rect(0, 0, N, 5, '#1f5a3c')
    for x in (-4, 4, 12, 20, 28):
        p.stamp(x, 0, wood, crown)
    p.rect(0, 9, N, 1, '#4f9f6a')
    tuft = {'g': '#4f9f6a', 'h': '#9fe0a0'}
    for x, y in ((1, 14), (27, 12), (14, 30), (28, 29), (0, 27)):
        p.stamp(x, y, tuft, 'h.h\ngg.\n')
    # a worn path they stand on
    p.rect(0, 21, N, 7, '#e8d8a0')
    p.rect(0, 20, N, 1, '#b8a468')
    for x, w in ((3, 5), (13, 4), (24, 6)):
        p.rect(x, 20, w, 1, '#73c285')
    for x, w in ((0, 4), (9, 6), (20, 5), (29, 3)):
        p.rect(x, 27, w, 1, '#73c285')
    for x, y in ((6, 24), (19, 22), (29, 25)):
        p.rect(x, y, 2, 1, '#cdb97c')
    p.rect(3, 25, 12, 2, '#b8a468')
    p.rect(18, 25, 12, 2, '#b8a468')
    p.cut(1, -5, 'overworld/data/sprites/red_normal.png', (0, 0, 16, 32))
    p.cut(8, -2, 'overworld/data/pokemon_follow/totodile.png', (0, 32, 32, 64), colours=12)
    return p


@tile
def micatro():
    """The joker on the title screen's blue and red paint, a second card behind him."""
    p = Pic('#1f7fc4')
    p.swirl(['#0f8fe8', '#1b6fb4', '#3d5f92', '#8a4f66', '#c4565a'], seed=0.9, size=1.25)
    card = {'e': '#5b6b85', 'w': '#ffffff', 'g': '#c3cedd', 'r': '#e0473f', 'R': '#a82a33'}
    back = ['.' + 'e' * 17 + '.'] + ['e' + 'g' + ('rRrR' * 5)[j % 4:][:15] + 'g' + 'e' for j in range(23)] + ['.' + 'e' * 17 + '.']
    # the card behind leans: every few rows it steps one to the side
    for j, row in enumerate(back):
        for i, ch in enumerate(row):
            if ch != '.':
                p.put(12 + i - j // 6, 2 + j, card[ch])
    front = ['.' + 'e' * 18 + '.'] + ['e' + 'w' * 18 + 'e'] * 24 + ['e' + 'g' * 18 + 'e', '.' + 'e' * 18 + '.']
    p.stamp(3, 4, card, '\n'.join(front), flat='#1a2c44')
    p.stamp(4, 3, card, '\n'.join(front))
    j = {'r': '#f0503f', 'R': '#a82a33', 'o': '#ffa928', 'O': '#c26a12', 'b': '#38a8f5', 'B': '#1565b0', 's': '#ffe3cf', 'S': '#e0a890', 'k': '#2b2436', 'y': '#ffd84a', 'w': '#ffffff'}
    p.stamp(6, 5, j, '''
......RrrR......
.....RrrrrR.....
.OOo.RrrrrR.oOO.
OoooORrrrrROoooO
OooooOrrrrOooooO
yyOoooRrrRoooOyy
yyROoooRRoooORyy
...RRooooooRR...
...yyyyyyyyyy...
...ssssssssss...
...skksssskks...
...skkssSskks...
...SrssSSssrS...
...SsrrrrrrsS...
....SsrwwrsS....
.BbbSSssssSSbbB.
BbbBbbBbbBbbBbbB
BbB.BbbBBbbB.BbB
yy..BbB..BbB..yy
.....yy..yy.....
''')
    return p


PEAR = '''
..T...........
..tT..........
...tT.........
...tT.........
..eeTee.......
.ehllbbe......
.ehlbbbbe.....
.elbbbbbbe....
.elbbbbbbbe...
.elbbbbbbbbee.
ehllbbbbbbbbde
ehlbbbbbbbbbde
ehlbbbbbbbbbde
elbbbbbbbbbdde
elbbbbbbbbbdde
ebbbbbbbbbddde
.edbbbbbddddde
.eeddbdddddee.
...eeddddeee..
.....eeee.....
'''


@tile
def pairofpears():
    """The two pears of the title, leaning away from each other on its gold and green paint."""
    p = Pic('#8a9a3d')
    p.swirl(['#d9a848', '#b9993f', '#97993f', '#7d8c3b', '#74873a'], seed=4.1, size=0.95)
    pear = {'T': '#5a1c10', 't': '#9c4022', 'e': '#37602f', 'h': '#effbc8', 'l': '#cdf0a2', 'b': '#a5d987', 'd': '#74b15f'}
    p.stamp(1, 7, pear, PEAR, flat='#566429')
    p.stamp(17, 9, pear, PEAR, flip=True, flat='#566429')
    p.stamp(1, 5, pear, PEAR)
    p.stamp(17, 7, pear, PEAR, flip=True)
    return p


@tile
def descent():
    """The Delver with the lantern, at the edge of a drop in the Rootworks."""
    p = Pic('#0a0e11')
    # the lantern's light on the far wall, in three flat steps
    p.disc(17, 17, 15, '#141a1e')
    p.disc(18, 17, 11, '#242420')
    p.disc(19, 17, 7.5, '#3d3424')
    rock = {'k': '#172024', 'a': '#263136', 'b': '#334046', 'c': '#44555c', 'L': '#8fa6ac', 'm': '#7fd070', 'g': '#5fae5a', 'G': '#356b3a', 'd': '#0b0f12'}
    # the roof, in facets
    p.stamp(0, 0, rock, '''
bbbbbaaaaabbbbkkaaaaabbbbbaaakkk
bbbbaaaaabbbbkkkaaaabbbbbaaaakkk
abbaaaaaabbbkkdd.kaabbbbaaaaakkk
aaaaakkaabbkkd...dkaabbaaakkkkkk
kaakkkdkkkkkd.....dkkaakkkkdkkkk
kkkkd..dkkdd.......dkkkkdd..dkkk
dkkd....dd..........dkkd.....dkk
.dd..................dd.......dk
''')
    for x, y in ((3, 6), (3, 7), (4, 8), (4, 9), (3, 10), (3, 11)):
        p.put(x, y, '#4f9a4c')
    for x, y in ((2, 8), (5, 10), (2, 12)):
        p.put(x, y, '#7fd070')
    # the ledge they stand on, and the drop
    p.stamp(0, 25, rock, '''
mmgmmmmgmmmgmmmmgmmmm...........
gGGgGGgGGGgGGgGGGgGGG...........
LbccGbbbLcbbbbcLbbcbbd..........
bbbbcbbbbbcaabbbbbaaad..........
abbbbbaabbbbaaabbaaakd..........
aabbaaaaabbaaaaakaakkd..........
kaaakkaaaaakkaakkkkkd...........
''')
    # far below, something shines
    for x, y in ((26, 29), (28, 31), (24, 31)):
        p.put(x, y, '#ffd24a')
    p.put(27, 29, '#b8860b')
    p.put(29, 31, '#b8860b')
    who = {'h': '#b9a57e', 'H': '#6f5d41', 'c': '#f0e6cc', 'k': '#12161a', 'e': '#ffe9a0', 's': '#e6f4ff', 'S': '#7f9db2', 'l': '#ffd27a', 'L': '#fff6c8', 'O': '#b5731f', 'f': '#4a4038'}
    p.stamp(3, 4, who, '''
......HH............
.....HhcHH..........
.....HhhccH.........
......HhhccH........
......HhhcccH.......
.....HhhhccccH......
.....HhhccccccH.....
....HhhcckkkkccH....
....HhhckkkkkkcH....
....HhhckkekekcH....
....HhhckkekekcH....
....HhhcckkkkccH....
s....HhhccccccH..OOO
Ss...HHhhHHHHHH..O.O
.Ss.HhhhcccccccHHOOO
..SHhhhhccccccccOlllO
...HhhhccccccccHOlLlO
..HhhhhcccccccccOlllO
..HhhhhccccccccccOOO.
.HhhhhhcccccccccccH..
.HhhHhhcccHcccHcccH..
.HHH.HHHHH.HHHHHHHH..
.....fff....fff......
''')
    return p


@tile
def micasurvivor():
    """The partner in the middle of the dungeon floor, foes closing in from three corners."""
    p = Pic('#24402c')
    for y in range(0, N, 4):
        for x in range(0, N, 4):
            if (x + y) // 4 % 2:
                p.rect(x, y, 4, 4, '#2c4d35')
    p.disc(16, 18, 11, '#356040')
    f = 'overworld/data/pokemon_follow/'
    p.cut(11, -12, f + 'zubat.png', (0, 0, 32, 32), colours=10)
    p.cut(-11, -17, f + 'geodude.png', (0, 0, 32, 32), colours=10)
    p.cut(18, 2, f + 'rattata.png', (0, 32, 32, 64), colours=10)
    p.rect(6, 25, 13, 2, '#1c3323')
    p.rect(8, 27, 9, 1, '#1c3323')
    p.cut(-3, 0, f + 'pikachu.png', (0, 0, 32, 32), colours=12)
    return p


@tile
def pokespire():
    """The first battle: Charmander before the pines, the hand of cards below."""
    p = Pic('#8fd6e2')
    p.rect(0, 5, N, 5, '#b8e8dc')
    p.rect(0, 10, N, 6, '#d8f2cc')
    pine = {'d': '#1f6b46', 'm': '#2f8a55', 't': '#6b4a32'}
    for x, y in ((-3, 5), (3, 7), (8, 6), (14, 7), (19, 5), (25, 7), (29, 5)):
        p.stamp(x, y, pine, '...m...\n...md..\n..mmd..\n..mmdd.\n.mmmdd.\n.mmmddd\nmmmmddd\n...t...\n...t...')
    p.rect(0, 15, N, 17, '#3f9a4c')
    p.rect(0, 15, N, 1, '#5cb95c')
    for x, y in ((1, 18), (27, 17), (24, 20), (3, 21)):
        p.rect(x, y, 3, 1, '#2f7f42')
    p.rect(8, 19, 15, 2, '#2a6e3a')
    p.cut(0, -9, 'overworld/data/pokemon_follow/charmander.png', (0, 64, 32, 96), colours=12)
    def card(x, y, w, h, art, light):
        p.rect(x + 1, y, w - 2, h, '#3f3420')
        p.rect(x, y + 1, w, h, '#3f3420')
        p.rect(x + 1, y + 1, w - 2, h, '#f8efd6')
        p.rect(x + 2, y + 3, w - 4, 5, art)
        p.rect(x + 2, y + 3, w - 4, 1, light)
        p.stamp(x - 1, y - 1, {'e': '#6b4208', 'g': '#ffb32e', 'w': '#fff0a8'}, '.eee.\neggge\negwge\neggge\n.eee.')
    card(2, 23, 10, 10, '#4f9fe8', '#a8d8ff')
    card(21, 23, 10, 10, '#5fb55c', '#b4ec9c')
    card(11, 21, 11, 12, '#ef5a34', '#ffb070')
    return p


@tile
def rainbowpets():
    """A hand of cards on the paint-splashed paper of its title screen."""
    p = Pic('#efe5d2')
    def splat(cx, cy, r, c, drops):
        p.disc(cx, cy, r, c)
        for k in range(9):
            a = k * 2 * math.pi / 9 + r
            far = r + (2.2 if k % 2 else 0.8)
            p.disc(cx + math.cos(a) * far, cy + math.sin(a) * far, 1.2, c)
        for x, y in drops:
            p.rect(x, y, 2, 2, c)
    splat(3, 4, 5, '#f0857c', [(12, 2), (2, 13)])
    splat(28, 3, 5, '#7fa9e8', [(20, 1), (29, 12)])
    splat(3, 28, 5, '#f7d35c', [(1, 19), (11, 29)])
    splat(28, 28, 5, '#7fcf92', [(20, 29), (30, 19)])
    e = '#241c34'
    side = '''
..eeeee...
.ewwwwwee.
.ewaaaawwe
.ewaaaaawe
ewaabaaawe
ewabbbaawe
ewaabaaawe
ewaaaaaawe
ewaaaaaawe
.ewwssswwe
.ewssswwwe
.ewwwwwwwe
..eeeeeee.
'''
    p.stamp(2, 10, {'e': e, 'w': '#ffffff', 'a': '#ef5350', 'b': '#ffc4b8', 's': '#d8cfe0'}, side)
    p.stamp(20, 10, {'e': e, 'w': '#ffffff', 'a': '#3f8ef0', 'b': '#bfe0ff', 's': '#d8cfe0'}, side, flip=True)
    p.stamp(9, 6, {'e': e, 'w': '#ffffff', 'r': '#f0524c', 'o': '#ff9a2e', 'y': '#ffd83d', 'g': '#45bf62', 'b': '#3f8ef0', 'v': '#8f54cf', 'S': '#d8cfe0', 'k': e, 'W': '#fff6e4', 'P': '#ff8fa8'}, '''
.eeeeeeeeeeee.
ewwwwwwwwwwwwe
ewrrrrrrrrrrwe
ewrkkrrrrkkrwe
ewokWkookWkowe
ewokWWkkWWkowe
ewkWWWWWWWWkwe
ewkWkWWWWkWkwe
ewkWkWWWWkWkwe
ewkWWWPPWWWkwe
ewkPWWkkWWPkwe
ewgkWWWWWWkgwe
ewbbkkkkkkbbwe
ewvvvvvvvvvvwe
ewwwwwwwwwwwwe
ewwSSSSSSSSwwe
ewwwwwwwwwwwwe
ewwSSSSSwwwwwe
ewwwwwwwwwwwwe
.eeeeeeeeeeee.
''')
    return p


@tile
def geekchess():
    """The white knight on the glossy blue squares."""
    p = Pic('#0e1726')
    for j in range(-1, 3):
        for i in range(-1, 3):
            x, y = 2 + i * 14, 4 + j * 14
            a, b, c = ('#a9d3fb', '#c9e6ff', '#7fb0e0') if (i + j) % 2 else ('#0b62a8', '#1c7cc8', '#084a82')
            p.rect(x, y, 13, 13, a)
            p.rect(x, y, 13, 1, b)
            p.rect(x, y + 11, 13, 2, c)
    k = {'e': '#1a2230', 'w': '#fbf8f0', 'c': '#e2dccb', 's': '#b3ab96', 'd': '#857d6c'}
    knight = '''
.......ee...........
......ewwe.ee.......
......ewwweewe......
.....ewwwwwwwee.....
....ewwwwwwwwsse....
...ewwwwwwwwwcsse...
...ewweewwwwwcssse..
..ewwweewwwwwccsse..
.ewwwwwwwwwwwccssse.
ewwwwwwwwwwwwccssse.
ewwwwwwwwwwwcccssse.
eweewwwcewwwcccssse.
.ewwwcee.ewwwccssse.
..eeee..ewwwcccsse..
.......ewwwccccsse..
......ewwwwccccsse..
.....ewwwwwccccsse..
.....ewwwwcccccsse..
.....eewwwccccssee..
....eesssssssssssee.
....ewwwwwcccccssse.
...eeeeeeeeeeeeeeeee
..ewwwwwwwcccccsssse
..ecccccccccssssssde
..eeeeeeeeeeeeeeeeee
'''
    p.stamp(7, 5, k, knight, flat='#06365f')
    p.stamp(6, 3, k, knight)
    return p


@tile
def marblefall():
    """A blue marble bouncing between the pegs, over the slots."""
    p = Pic('#1e292b')
    peg = {'e': '#6f7c8c', 'c': '#b9c4d4', 'w': '#f2f6fb'}
    for j, y in enumerate((1, 9, 17)):
        for x in range(-1 if j % 2 == 0 else 4, N, 10):
            p.stamp(x, y, peg, '.cc.\ncwcc\ncccc\n.ee.')
    for x, c, l, d in ((0, '#d9534a', '#f08a7c', '#8f2c2c'), (11, '#e0a92e', '#ffd76a', '#8d6414'), (22, '#1f83d6', '#6fbcf5', '#0c4a85')):
        p.rect(x, 26, 10, 6, c)
        p.rect(x, 26, 10, 1, l)
        p.rect(x, 30, 10, 2, d)
    for x in (10, 21):
        p.rect(x, 23, 1, 9, '#5b6b72')
    # where it came from
    p.disc(25.5, 2.5, 2.3, '#21435a')
    p.disc(23, 5, 3.3, '#235a7e')
    p.disc(20, 8, 4.4, '#2570a4')
    p.stamp(8, 6, {'e': '#0a3f78', 'd': '#1668b4', 'b': '#2f95ea', 'l': '#7cc7ff', 'w': '#ffffff'}, '''
....eeeeee....
..eebbbbbbee..
.ebbllbbbbbbe.
.eblwwlbbbbbe.
eblwwwlbbbbbde
ebbwwlbbbbbbde
ebbllbbbbbbbde
ebbbbbbbbbbdde
ebbbbbbbbbbdde
ebbbbbbbbbddde
.ebbbbbbbddde.
.eddbbbddddle.
..eedddddlee..
....eeeeee....
''')
    return p


FELT = ('#3f8265', '#4d9676', '#2f6650')


def felt():
    """The green table the run games are played on."""
    p = Pic(FELT[0])
    p.disc(15.5, 12, 13, FELT[1])
    p.rect(0, 29, N, 3, FELT[2])
    return p


@tile
def inkwell():
    """Three letter tiles on the felt, spelling INK."""
    p = felt()
    t = {'e': '#8d8368', 'c': '#f6efdd', 's': '#cfc4a6', 'k': '#26323a', 'b': '#0f7fd6'}
    letters = {
        'I': 'kkkkk\n..k..\n..k..\n..k..\n..k..\n..k..\nkkkkk',
        'N': 'k...k\nkk..k\nkk..k\nk.k.k\nk..kk\nk..kk\nk...k',
        'K': 'k...k\nk..k.\nk.k..\nkk...\nk.k..\nk..k.\nk...k'}
    body = '\n'.join(['.eeeeeeee.'] + ['e' + 'c' * 8 + 'e'] * 13 + ['e' + 's' * 8 + 'e'] * 2 + ['.eeeeeeee.'])
    for x, y, ch, n in ((1, 9, 'I', '.b.\nbb.\n.b.\n.b.\nbbb'), (11, 5, 'N', '.b.\nbb.\n.b.\n.b.\nbbb'), (21, 9, 'K', 'bbb\nb..\nbbb\n..b\nbbb')):
        p.stamp(x, y + 2, t, body, flat=FELT[2])
        p.stamp(x, y, t, body)
        p.stamp(x + 2, y + 1, t, letters[ch])
        p.stamp(x + 5, y + 9, t, n)
    return p


@tile
def loaded():
    """Two big dice on the felt, one of them kept (gold rim)."""
    p = felt()
    def die(x, y, pips, kept):
        t = {'o': '#ffb32e', 'O': '#a86a0c', 'e': '#8d8a80', 'c': '#fbf9f2', 's': '#c9c4b4', 'k': '#26323a'}
        r = 'o' if kept else 'e'
        rows = '\n'.join(['..' + r * 13 + '..', '.' + r + 'c' * 13 + r + '.'] + [r + 'c' * 15 + r] * 13
                         + [r + 's' * 15 + r, '.' + r + 's' * 13 + r + '.', '..' + ('O' if kept else r) * 13 + '..'])
        p.stamp(x + 1, y + 2, t, rows, flat=FELT[2])
        p.stamp(x, y, t, rows)
        for i, j in pips:
            p.stamp(x + 3 + i * 4, y + 3 + j * 4, t, 'kkk\nkkk\nkkk')
    die(14, 1, ((0, 0), (2, 2)), False)
    die(1, 12, ((0, 0), (2, 0), (1, 1), (0, 2), (2, 2)), True)
    return p


@tile
def deepvein():
    """An opened square in the dirt with a gem in it, the pick beside it."""
    p = Pic('#1a100a')
    dirt = {'e': '#5f4020', 'd': '#8a6232', 'm': '#a87c42', 'l': '#c89d5c', 'k': '#3a2512'}
    block = '''
elllllllllle
lmmmmmlmmmme
lmmddmmmmmde
lmddmmmmmmde
lmmmmmmddmde
lmlmmmddmmde
lmmmmmmmmmde
lmmmkdmmlmde
lmddkkmmmmde
lmmmmmmmmdde
lmmmmddmddde
eeeeeeeeeeee
'''
    for j in range(3):
        for i in range(3):
            if (i, j) not in ((1, 1), (2, 1), (1, 2)):
                p.stamp(-2 + i * 12, -2 + j * 12, dirt, block, flip=(i + j) % 2 == 1)
    g = {'e': '#0f5f5c', 'd': '#1f9c94', 'b': '#3fd0c0', 'l': '#a8fff0', 'w': '#ffffff'}
    p.stamp(10, 17, g, '''
...eeeeeeee...
..ellbbbbdde..
.ellwlbbbddde.
ellwwlbbbdddde
eeeeeeeeeeeeee
ebblwlbbbddde.
.ebllbbbbdde..
..ebllbbdde...
...ebbbbde....
....ebbde.....
.....ede......
......e.......
''')
    pick = {'e': '#2b2f36', 'i': '#aebcc8', 'w': '#eef4f8', 's': '#6c7a88', 'h': '#b5793c', 'H': '#7a4a1e', 'k': '#3d240f'}
    p.stamp(14, 1, pick, '''
..eeeeee.........
.ewwwwwiee.......
..eeeiiiiiee.....
.....eesiiiie....
........eksiie...
.......khHesiie..
......khHk.esiie.
.....khHk...esie.
....khHk.....esie
...khHk......esie
..khHk........eie
.khHk.........eie
khHk...........e.
kHk..............
.k...............
''')
    return p


BUBBLE = '''
....eeeeeee....
..eelllbbbbee..
.ellllbbbbbbbe.
.ellbbbbbbbbbe.
ellbbbbbbbbbbde
elbbbbbbbbbbbde
elbbbbbbbbbbbde
ebbbbbbbbbbbbde
ebbbbbbbbbbbdde
ebbbbbbbbbbbdde
ebbbbbbbbbbddde
.ebbbbbbbbddde.
.edbbbbbddddde.
..eedddddddee..
....eeeeeee....
'''
SUITS = {
    'heart': '.ww.ww.\nwwwwwww\nwwwwwww\n.wwwww.\n..www..\n...w...',
    'spade': '...w...\n..www..\n.wwwww.\nwwwwwww\nww.w.ww\n...w...\n..www..',
    'diamond': '...w...\n..www..\n.wwwww.\nwwwwwww\n.wwwww.\n..www..\n...w...',
    'club': '..www..\n..www..\nww.w.ww\nwwwwwww\nww.w.ww\n...w...\n..www..'}


@tile
def bubblebop():
    """Four bubbles of the four suits, the two joined ones lit."""
    p = Pic('#3f8a6a')
    p.swirl(['#357a5d', '#3f8a6a', '#4b9a78'], seed=1.4, size=1.5)
    def bubble(x, y, e, d, b, l, lit, suit):
        g = {'e': '#ffffff' if lit else e, 'd': d, 'b': b, 'l': l, 'w': '#ffffff'}
        p.stamp(x + 1, y + 2, g, BUBBLE, flat='#25573f')
        p.stamp(x, y, g, BUBBLE)
        p.stamp(x + 4, y + 4, {'w': '#ffffff'}, SUITS[suit])
    bubble(16, 1, '#7a3f08', '#b8600f', '#ee8a24', '#ffc47a', False, 'diamond')
    bubble(0, 16, '#0f5a34', '#157a48', '#25a866', '#86e0ae', False, 'club')
    for k in range(12):
        p.rect(9 + k, 9 + k, 3, 2, '#ffffff')
    bubble(0, 0, '#7f1f30', '#b02a45', '#ea4a62', '#ffa8b2', True, 'heart')
    bubble(16, 16, '#23307f', '#3440a8', '#5266e0', '#a8b6ff', True, 'spade')
    return p


@tile
def shadowcircuit():
    """A ghost under the lamps of the little arena."""
    p = Pic('#171326')
    for w, c in ((9, '#221b3a'), (6, '#30264f')):
        for y in range(0, 24):
            half = w * (y + 5) // 20
            p.rect(16 - half, y, half * 2, 1, c)
    lamp = {'e': '#0c0a16', 'g': '#5b6478', 'y': '#ffe27a', 'w': '#fffbe0'}
    for x in (0, 12, 24):
        p.stamp(x, 0, lamp, '.eeeeee.\n.egggge.\n.eywwye.\n..eyye..')
    for rx, ry, cy, c in ((13, 5.2, 26.6, '#3a2a63'), (13, 4.2, 25, '#8f5fe0'), (11.5, 3.4, 25, '#4a3580'), (8, 2.2, 25, '#5f46a0')):
        for y in range(N):
            for x in range(N):
                if ((x - 15.5) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
                    p.put(x, y, c)
    p.rect(8, 25, 16, 2, '#241a42')
    p.cut(0, 0, 'overworld/data/pokemon_follow/gengar.png', (0, 0, 32, 32), colours=10)
    return p


@tile
def flatlands():
    """The digger on the first hill, a tall tree, the soil under the grass."""
    p = Pic('#7fb9f2')
    p.rect(0, 9, N, 8, '#a5d2f6')
    p.stamp(21, 0, {'w': '#ffffff', 'c': '#dcecfa'}, '...www....\n.wwwwwww..\nwwwwwwwwww\n.cccccccc.')
    for x in range(N):
        h = int(18 + 2.2 * math.sin(x / 5.0 + 2))
        p.rect(x, h, 1, N - h, '#7cc08c')
    tree = {'l': '#7fd67a', 'g': '#58b560', 'd': '#3f9450', 't': '#9c6238', 'T': '#704224'}
    p.stamp(-2, 1, tree, '''
....llggg.....
...lllgggg....
..llggggggd...
..lgggglggdd..
llggggggggddd.
lgglggggggggd.
ggggggdggggdd.
dggdd.tT.dddd.
.ddd..tT......
......tT......
......tT......
......tT......
......tT......
......tT......
......tT......
......tT......
......tT......
......tT......
......tT......
......tT......
''')
    for i in range(0, 8):
        for j in range(0, 3):
            p.rect(i * 4, 21 + j * 4, 4, 4, ('#a8683c', '#b57546', '#9c5f36', '#a8683c')[(i * 5 + j * 3) % 4])
    p.rect(0, 28, N, 4, '#7c4828')
    for x in (4, 16, 20):
        p.rect(x, 28, 4, 4, '#6b3d24')
    p.rect(0, 20, N, 2, '#8be06a')
    for x, w in ((0, 3), (6, 4), (13, 3), (19, 5), (27, 3)):
        p.rect(x, 22, w, 1, '#56a844')
    p.stamp(13, 5, {'h': '#6b3b22', 's': '#f6c79a', 'S': '#d99a68', 'k': '#2a2018', 'o': '#f0703c', 'O': '#b8481f', 'n': '#34406b', 'N': '#232c4c', 'i': '#b9c6d2', 'I': '#6f7e8e', 'w': '#9c6238', 'e': '#3a1f18'}, '''
.............iii..
..eeeeee....iiiiI.
.ehhhhhhe....wiiiI
.ehhhhhhe...ww.iiI
.ehssssse..ww...iI
.esksskse.ww....I.
.essssSSe.ww......
..eSSSSeeww.......
..eoooooosw.......
.eooooOeee........
.eosoooe..........
.eoooOOe..........
..ennNNe..........
..ennNNe..........
..enneNe..........
''')
    p.stamp(28, 16, {'y': '#ffd94a', 'o': '#e8a020', 'g': '#4f9a44'}, '.y.\nyoy\n.y.\n.g.')
    return p


@tile
def b333ps():
    """The delivery car from behind, out on the road between the brick houses."""
    p = Pic('#6fc0f5')
    p.rect(0, 7, N, 5, '#a5dcfb')
    b = {'r': '#9c4a30', 'R': '#743322', 'w': '#2c3744', 't': '#d8c9a8'}
    p.stamp(0, 0, b, 'rrrrrrrR..\ntwwrwwtR..\nrwwrwwrR..\nrrrrrrrR..\nrwwrwwrRt.\nrwwrwwrRrR\nrrrrrrrRrR\nrwwrwwrRwR\nrwwrwwrRwR\nrrrrrrrRrR\nttttttttrR\nwwwwwwwRrR\nwwwwwwwRRR')
    y = {'r': '#d9a63c', 'R': '#a87a22', 'w': '#2c3744', 't': '#6f5630'}
    p.stamp(23, 2, y, '...tttttt\n..ttttttt\n.tttttttt\n.Rrrrrrrr\n.Rrwwrwwr\n.Rrwwrwwr\n.Rrrrrrrr\ntRrwwrwwr\ntRrwwrwwr\ntRrrrrrrr\ntRrrrrrrr')
    for j in range(12, N):
        k = (j - 12) / 20.0
        l, r = int(11 - 17 * k), int(21 + 17 * k)
        p.rect(0, j, N, 1, '#b9bcb8')
        p.rect(l, j, r - l, 1, '#4a4f57')
        p.rect(l - 1, j, 1 + (j > 20), 1, '#e4e6e2')
        p.rect(r, j, 1 + (j > 20), 1, '#e4e6e2')
    p.rect(15, 13, 2, 2, '#ffce4a')
    car = {'e': '#20242c', 'w': '#f6f7f4', 'c': '#d9dcd8', 's': '#a6aba8', 'g': '#2f4a5f', 'G': '#4f7690', 'r': '#e8413a', 'R': '#9c2420', 'k': '#14171c', 'p': '#ffffff', 'y': '#8f9a98'}
    p.rect(6, 29, 20, 2, '#2c3036')
    p.stamp(6, 15, car, '''
......eeeeeeee......
....eewwwwwwwwee....
...ewwwwwwwwwwwwe...
...ewggggggggggwe...
..ewgGGGgggggggsse..
e.ewgGGggggggggsse.e
eeewggggggggggggsees
.ewwwwwwwwwwwwwwwse.
.ewwwwwwwwwwwwwwcse.
.errrwwwwwwwwwwrrRe.
.errrwweeeeeecwrrRe.
.eRRRcceppppeccRRRe.
.eccccceeeeeecccsse.
.essssssssssssssyye.
.ekkkeyyyyyyyyekkke.
..kkk..........kkk..
''')
    return p


@tile
def poketactica():
    """A figurine on its stand, on the raised squares of a battlefield."""
    p = Pic('#20302b')
    p.disc(16, 12, 14, '#293d35')
    square = '''
.......lltt.......
.....llttttdd.....
...llttttttttdd...
.llttttttttttttdd.
attttttttttttttttb
aaattttttttttttbbb
aaaaattttttttbbbbb
aaaaaaattttbbbbbbb
aaaaaaaaabbbbbbbbb
.aaaaaaaabbbbbbbb.
...aaaaaabbbbbb...
.....aaaabbbb.....
.......aabb.......
'''
    light = {'l': '#b6ec8c', 't': '#7fcf6e', 'd': '#5fae5a', 'a': '#9a6a3c', 'b': '#70482a'}
    dark = {'l': '#8fd07a', 't': '#5fae5a', 'd': '#4a9450', 'a': '#9a6a3c', 'b': '#70482a'}
    water = {'l': '#a8e4ff', 't': '#4fb0ee', 'd': '#3a8fd0', 'a': '#2f6fae', 'b': '#214f86'}
    for x, y, g in ((7, 9, dark), (-2, 13, light), (16, 13, water), (7, 18, light)):
        p.stamp(x, y, g, square)
    p.stamp(7, 20, {'e': '#5e3c08', 'g': '#ffcb4a', 'G': '#c58a1c', 'w': '#fff0b0'}, '''
....eeeeeeeeee....
.eegggggggggggeee.
egwwggggggggggggGe
eGggggggggggggGGGe
.eeGGGGGGGGGGGeee.
....eeeeeeeeee....
''')
    p.cut(0, -7, 'overworld/data/pokemon_follow/bulbasaur.png', (0, 32, 32, 64), colours=12)
    return p


@tile
def pocketenhanced():
    """A foil booster pack over its blue and red paint, two cards behind it."""
    p = Pic('#0b6fc0')
    p.swirl(['#0a8ff0', '#0f74c8', '#1b5796', '#4a4876', '#a04a58'], seed=3.3, size=1.3)
    c = {'e': '#4a3a14', 'y': '#ffd95a', 'i': '#bfe8c8', 'w': '#fffdf2', 's': '#d8d2bc'}
    card = '''
.eeeeeeeeeee.
eyyyyyyyyyyye
eywwwwwwwwwye
eyiiiiiiiiiye
eyiiiiiiiiiye
eyiiiiiiiiiye
eyiiiiiiiiiye
eywwwwwwwwwye
eywsssssswwye
eywwwwwwwwwye
eywssssswwwye
eywwwwwwwwwye
eyyyyyyyyyyye
'''
    for j, row in enumerate(card.strip('\n').split('\n')):      # each row slid a little: a card leaning out
        for i, ch in enumerate(row):
            if ch != '.':
                p.put(3 + i + (6 - j) // 5, 5 + j, c[ch])
                p.put(28 - i - (6 - j) // 5, 5 + j, c[ch])
    k = {'e': '#4a1020', 'r': '#f0503f', 'R': '#b82c38', 'l': '#ff9a80', 'g': '#d5dbe6', 'G': '#8f9ab0', 'w': '#ffffff', 'y': '#ffe04a', 'Y': '#e09a1c', 'k': '#6b2a12'}
    pack = '''
e.e.e.e.e.e.e.e.
geGeGeGeGeGeGeGe
ggggggggggggGGGe
eGGGGGGGGGGGGGGe
elrrrrrrrrrrrRRe
elrrrrrrrkkrrRRe
elrrrrrrkyykrRRe
elrrrrrkyykrrRRe
elrrrrkyykrrrRRe
elrrrkyykkkkrRRe
elrrkyyyyyykrRRe
elrrkkkkyyYkrRRe
elrrrrkyyYkrrRRe
elrrrkyyYkrrrRRe
elrrkyyYkrrrrRRe
elrrkyYkrrrrrRRe
elrrkkkrrrrrrRRe
elrrrrrrrrrrrRRe
elwwwwwwwwwwwRRe
elrrrrrrrrrrrRRe
eGGGGGGGGGGGGGGe
ggggggggggggGGGe
geGeGeGeGeGeGeGe
'''
    p.stamp(9, 8, k, pack, flat='#123a66')
    p.stamp(8, 6, k, pack)
    return p


@tile
def scoundrel():
    """The dungeon's monster, a sword at the ready in front of it."""
    p = Pic('#8f4658')
    p.swirl(['#1f5f9c', '#4a4f80', '#7d4662', '#b5525c', '#cf6a68'], seed=5.6, size=1.4)
    m = {'p': '#6a45a0', 'P': '#4a2d7c', 'l': '#9a74d0', 'w': '#ffe9a0'}
    beast = '''
........ll.......ll.......
........lp.......lp.......
.......................l..
.l.....lllllllllllp....l..
lp...lllpppppppppppPP..pP.
lp..llppppppppppppppPP.pP.
lp..lpppppppppppppppPP.pP.
lp.llppwwwppppwwwpppPPPpP.
lppllppwwwppppwwwpppPPPpP.
.ppplppwwwppppwwwpppPPPPP.
...plppwwwppppwwwpppPPP...
....lpppppppppppppppPPP...
....lpppppppppppppppPP....
....pppppppppppppppPPP....
....ppppppppppppppPPPP....
.....PPPPPPPPPPPPPPPP.....
......lppP......ppPP......
......lppP......ppPP......
......ppP........pPP......
...lppP............pPPP...
...ppPP............PPPP...
'''
    p.stamp(3, 6, m, beast, flat='#33234f')
    p.stamp(2, 4, m, beast)
    sword = {'e': '#2b3440', 'w': '#f4f8fa', 'i': '#c3ced6', 's': '#8593a0', 'g': '#ffc23a', 'G': '#a86f10', 'h': '#4a5a78'}
    p.stamp(15, 14, sword, '''
.............eee
...........eewwe
..........ewwise
.........ewwise.
........ewwise..
.......ewwise...
......ewwise....
.ee..ewwise.....
egge.ewise......
.eggewise.......
..eggise........
..ehegge........
.ehhe.egge......
ehhe...eGGe.....
eGge....ee......
.ee.............
''')
    return p


@tile
def pokechess():
    """A monster for a chess piece, wearing the king's crown."""
    p = Pic('#5f7377')
    for j in range(2):
        for i in range(2):
            p.rect(i * 16, j * 16, 16, 16, '#e2e9ea' if (i + j) % 2 == 0 else '#5f7377')
    p.rect(4, 7, 24, 24, '#ffb32e')
    p.rect(5, 8, 22, 22, '#9cd0ee')
    p.rect(5, 26, 22, 4, '#74aed2')
    p.rect(8, 27, 16, 2, '#4f86ac')
    p.cut(0, -2, 'overworld/data/pokemon_follow/chansey.png', (0, 0, 32, 32), colours=12)
    p.stamp(10, 3, {'e': '#6b4208', 'g': '#ffcb3a', 'w': '#fff0a8', 'G': '#d08f1a', 'r': '#e8413a'}, '''
.....ee.....
e...ewge...e
ge.ewgge..eg
gge.gGgg.egG
wggeggggeggG
wgggggggggGG
wgrggrrggrGG
wggggggggGGG
eeeeeeeeeeee
''')
    return p


@tile
def watch():
    """A television with a game on it."""
    p = felt()
    p.rect(0, 26, N, 6, '#7a4e30')
    p.rect(0, 26, N, 1, '#a87448')
    p.rect(0, 30, N, 2, '#5c3820')
    t = {'e': '#1c2028', 'g': '#59677a', 'G': '#3c4757', 'l': '#8fa0b5'}
    for k in range(6):
        p.put(14 - k, 6 - k, '#c9d3df')
        p.put(17 + k, 6 - k, '#c9d3df')
    p.rect(8, 0, 2, 2, '#ff5f55')
    p.rect(22, 0, 2, 2, '#ff5f55')
    p.stamp(2, 6, t, '\n'.join(['.' + 'e' * 26 + '.', 'e' + 'l' * 25 + 'Ge'] + ['el' + 'g' * 23 + 'GGe'] * 17 + ['e' + 'G' * 26 + 'e', '.' + 'e' * 26 + '.']))
    p.rect(5, 27, 4, 2, '#1c2028')
    p.rect(23, 27, 4, 2, '#1c2028')
    # the picture: blue against red, and the sign for "play"
    p.rect(4, 8, 18, 16, '#1c2028')
    p.rect(5, 9, 16, 14, '#0f8fe8')
    for y in range(14):
        cut = max(0, 12 - y)
        p.rect(5 + cut, 9 + y, 16 - cut, 1, '#ff5f55')
    p.stamp(9, 11, {'w': '#ffffff', 'e': '#1c2028'}, 'ee.......\newee.....\newwwee...\newwwwwee.\newwwwwwwe\newwwwwwwe\newwwwwee.\newwwee...\newee.....\nee.......')
    for y, c in ((10, '#ff5f55'), (14, '#ffb32e')):
        p.rect(24, y, 3, 3, '#1c2028')
        p.rect(24, y, 2, 2, c)
    for y in (19, 21):
        p.rect(24, y, 3, 1, '#1c2028')
    return p


@tile
def battlefactory():
    """The factory hall, its stacks smoking, rental balls riding out on the belt."""
    p = Pic('#8fc6ee')
    p.rect(0, 8, N, 10, '#bfe2f8')
    smoke = {'w': '#ffffff', 'c': '#d3dfe8'}
    p.stamp(1, 0, smoke, '..www...\n.wwwww..\nwwwwwwww\nccwwwwcc\n..cww...')
    f = {'e': '#33303a', 'r': '#d9543f', 'R': '#a03628', 'w': '#f3ead8'}
    p.stamp(3, 4, f, 'eeeee\nerrRe\newwse\nerrRe\nerrRe\newwse\nerrRe\nerrRe'.replace('s', 'w'))
    for i in range(3):                     # the saw-tooth roof, glass in each upright
        for dx in range(11):
            top = 7 + dx * 7 // 11
            p.rect(i * 11 + dx, top, 1, 16 - top, '#d9543f' if dx < 9 else '#a03628')
            p.rect(i * 11 + dx, top, 1, 1, '#33303a')
            p.rect(i * 11 + dx, top + 1, 1, 1, '#f08a6c')
        p.rect(i * 11, 7, 1, 9, '#33303a')
        p.rect(i * 11 + 2, 11, 2, 3, '#bfe2f8')
    p.rect(0, 15, N, 1, '#33303a')
    p.rect(0, 16, N, 10, '#8a94a2')
    p.rect(0, 16, N, 1, '#b9c2cf')
    for x in (1, 25):
        p.rect(x, 18, 6, 5, '#33303a')
        p.rect(x + 1, 19, 4, 3, '#ffd35a')
    p.rect(9, 17, 14, 9, '#33303a')
    p.rect(10, 18, 12, 8, '#1f232b')
    p.rect(0, 25, N, 7, '#4a4e58')
    p.rect(0, 27, N, 3, '#2a2d35')
    p.rect(0, 26, N, 1, '#8a94a2')
    for x in range(1, N, 4):
        p.rect(x, 28, 2, 1, '#6a7280')
    b = {'e': '#20242c', 'r': '#f0503f', 'R': '#b02c30', 'w': '#ffffff', 's': '#b9c2cf'}
    for x in (0, 11, 22):
        p.stamp(x, 18, b, '..eeeee..\n.errrrre.\nerrwrrrRe\nerrrrrrRe\neeeewweee\newwwwwwse\newwwwwsse\n.ewwwsse.\n..eeeee..')
    return p


# ---------------------------------------------------------------- the Explore tiles
def desk():
    """The wooden desk top the site's own pages lie on."""
    p = Pic('#8a5a38')
    for y in (0, 8, 16, 24):
        p.rect(0, y, N, 1, '#a87448')
        p.rect(0, y + 7, N, 1, '#6b4228')
    for x, y in ((6, 1), (22, 9), (11, 17), (27, 25)):
        p.rect(x, y, 1, 6, '#6b4228')
    return p


@tile
def collection():
    """An album of cards, open on the desk."""
    p = desk()
    c = {'e': '#3a2230', 'b': '#b8403c', 'w': '#f6efdd', 's': '#d8ccb0', 'g': '#bfb08e'}
    page = ['e' + 'b' * 28 + 'e'] + ['eb' + 'w' * 11 + 'sggs' + 'w' * 11 + 'be'] * 21 + ['e' + 'b' * 28 + 'e', '.' + 'e' * 28 + '.']
    p.stamp(1, 6, c, '\n'.join(['.' + 'e' * 28 + '.'] + page), flat='#4f2f1c')
    p.stamp(1, 4, c, '\n'.join(['.' + 'e' * 28 + '.'] + page))
    for x, y, a, b in ((4, 7, '#ef5350', '#ffc4b8'), (9, 7, '#3f8ef0', '#bfe0ff'), (4, 13, '#45bf62', '#c9f0c4'), (9, 13, '#ffb32e', '#ffe7a8'), (4, 19, '#8f54cf', '#ddc4f5'), (9, 19, '#59677a', '#c9d3df'),
                       (19, 7, '#ffb32e', '#ffe7a8'), (24, 7, '#45bf62', '#c9f0c4'), (19, 13, '#59677a', '#c9d3df'), (24, 13, '#ef5350', '#ffc4b8'), (19, 19, '#3f8ef0', '#bfe0ff')):
        p.rect(x, y, 4, 5, a)
        p.rect(x + 1, y + 1, 2, 2, b)
    p.rect(24, 19, 4, 5, '#e6dcc2')            # the one still missing
    return p


@tile
def monsters():
    """Three partners out on the grass."""
    p = Pic('#8fd48a')
    p.rect(0, 0, N, 8, '#2f7a52')
    for x in range(-2, N, 8):
        p.disc(x + 3, 6, 4.5, '#3f9a5e')
        p.disc(x + 2, 5, 2.6, '#5cb96f')
    for x, y in ((3, 13), (26, 15), (14, 12), (1, 27), (28, 28)):
        p.rect(x, y, 3, 1, '#5fb56a')
    f = 'overworld/data/pokemon_follow/'
    p.rect(1, 23, 12, 2, '#5fae66')
    p.rect(19, 23, 12, 2, '#5fae66')
    p.cut(-9, -7, f + 'squirtle.png', (0, 0, 32, 32), colours=10)
    p.cut(9, -7, f + 'bulbasaur.png', (0, 0, 32, 32), colours=10)
    p.rect(9, 28, 14, 2, '#5fae66')
    p.cut(0, 1, f + 'jigglypuff.png', (0, 0, 32, 32), colours=12)
    return p


@tile
def inventory():
    """A packed rucksack with a rolled blanket."""
    p = Pic('#4a7f9c')
    p.disc(16, 15, 15, '#5b95b3')
    p.rect(0, 27, N, 5, '#3a6680')
    b = {'e': '#3a1a14', 'r': '#d9543f', 'R': '#a8372c', 'l': '#f08a6c', 'y': '#ffcf5a', 'Y': '#c98a1c', 'g': '#5f9a58', 'G': '#3f7042', 'w': '#8fc47c'}
    p.stamp(5, 2, b, '''
........eeeeee........
.......eRRRRRRe.......
.......eRe..eRe.......
..eeeeeeeeeeeeeeeeee..
.ewgggggggggggggggGGe.
.ewgggegggggggegggGGe.
.egggGeGGGGGGGeGGGGGe.
..eeeeeeeeeeeeeeeeee..
...elrrrrrrrrrrrrRe...
..elrrrrrrrrrrrrrrRe..
..elrrrrrrrrrrrrrrRe..
.eelrrrrrrrrrrrrrrRee.
eRelrrrrrreerrrrrrReRe
eRelrrrrreyyerrrrrReRe
eReRRRRRReyYeRRRRRReRe
eReeeeeeeeeeeeeeeeeeRe
eRerrrrrrreerrrrrrReRe
eRerreeeeeeeeeeeerReRe
eRerrelllllllllRerReRe
eRerrerrrryyrrrRerReRe
.eerrerrrryYrrrRerRee.
..errerrrrrrrrrRerRe..
..erreRRRRRRRRRRerRe..
..eRReeeeeeeeeeeeRRe..
..eRRRRRRRRRRRRRRRRe..
...eeeeeeeeeeeeeeee...
''')
    return p


@tile
def learnmagepunk():
    """The scholar's cap before the blackboard."""
    p = Pic('#9c6a3c')
    p.rect(0, 0, N, 1, '#c08a54')
    p.rect(2, 2, 28, 25, '#2f5f4c')
    p.rect(2, 2, 28, 2, '#234a3b')
    p.rect(0, 29, N, 3, '#6f4626')
    for x, y, w in ((5, 6, 5), (5, 9, 3), (22, 6, 5), (24, 9, 3)):
        p.rect(x, y, w, 1, '#a9cdbd')
    p.rect(21, 27, 5, 1, '#f6efdd')
    c = {'e': '#14141f', 'k': '#353a55', 'l': '#59628a', 'd': '#23263b', 'y': '#ffcf5a', 'Y': '#d08f1a'}
    p.stamp(3, 7, c, '''
............ee............
.........eeelleee.........
......eeellllkkkkeee......
...eeellllkkkkkkkkkkeee...
eeellllkkkkkyykkkkkkkkkeee
eddkkkkkkkkkyyyyyyyykkkdde
.eeedddkkkkkkkkkkkkyydeee.
....eeedddkkkkkkkdddyy....
.....ekeeedddddddeeeyy....
.....ekkkkeeeeeeekddyy....
.....elkkkkkkkkkkkddyy....
.....elkkkkkkkkkkkddyY....
.....elkkkkkkkkkkkdeyY....
.....eelkkkkkkkkkddeyyy...
......eeekkkkkkdeee.yyy...
.........eeeeeee...yyYy...
...................yYyY...
...................y.yY...
''')
    return p


@tile
def magepunknews():
    """The day's paper on the desk, a battle on its front page."""
    p = desk()
    p.rect(5, 5, 24, 25, '#4f2f1c')
    p.rect(6, 2, 22, 26, '#3a3a44')            # the sheets beneath
    p.rect(7, 3, 20, 24, '#cfc8b4')
    p.rect(3, 3, 22, 26, '#3a3a44')
    p.rect(4, 4, 20, 24, '#f8f4e6')
    p.stamp(5, 5, {'k': '#26262f'}, 'k..k.kkk.k...k..kk\nkk.k.k...k...k.k..\nkkkk.kk..k.k.k..k.\nk.kk.k...k.k.k...k\nk..k.kkk..k.k..kk.')
    p.rect(5, 11, 18, 1, '#26262f')
    p.rect(5, 13, 10, 9, '#26262f')
    p.rect(6, 14, 8, 7, '#8fd0f5')
    p.rect(6, 18, 8, 3, '#5fb56a')
    p.stamp(7, 15, {'r': '#ef5350', 'y': '#ffcf5a', 'b': '#3f5fd0'}, 'rr..bb\nrr..bb\nrryybb\nrr..bb')
    for y in (13, 15, 17, 19, 21):
        p.rect(17, y, 6 if y != 21 else 4, 1, '#8f8b80')
    for y in (23, 25):
        p.rect(5, y, 18 if y == 23 else 12, 1, '#8f8b80')
    p.rect(4, 27, 20, 1, '#cfc8b4')
    return p


@tile
def designwiki():
    """The big open book, a picture and its text."""
    p = Pic('#3b4f86')
    p.disc(16, 14, 15, '#4a62a3')
    p.rect(0, 27, N, 5, '#2c3b66')
    c = {'e': '#2b2130', 'w': '#fbf6e6', 's': '#dccfae', 'b': '#c8433c', 'B': '#8f2a2c', 'g': '#c2b48e'}
    p.stamp(1, 7, c, '''
...eeeeeeeee......eeeeeeeee...
.eewwwwwwwwwee..eewwwwwwwwwee.
eewwwwwwwwwwwseeswwwwwwwwwwwee
ebwwwwwwwwwwwwssswwwwwwwwwwwbe
ebwwwwwwwwwwwwsgswwwwwwwwwwwbe
ebwwwwwwwwwwwwsgswwwwwwwwwwwbe
ebwwwwwwwwwwwwsgswwwwwwwwwwwbe
ebwwwwwwwwwwwwsgswwwwwwwwwwwbe
ebwwwwwwwwwwwwsgswwwwwwwwwwwbe
ebwwwwwwwwwwwwsgswwwwwwwwwwwbe
ebwwwwwwwwwwwwsgswwwwwwwwwwwbe
ebwwwwwwwwwwwwsgswwwwwwwwwwwbe
ebwwwwwwwwwwwwsgswwwwwwwwwwwbe
ebwwwwwwwwwwwwsgswwwwwwwwwwwbe
ebwwwwwwwwwwwwsgswwwwwwwwwwwbe
ebssssssssswwwsgswwsssssssssbe
ebbbbbbbbbsswwsgswssbbbbbbbbbe
eBBBBBBBBBBBsssgsssBBBBBBBBBBe
eeeeeeeeeeeeeeeeeeeeeeeeeeeeee
''')
    p.rect(4, 10, 9, 8, '#2b2130')
    p.rect(5, 11, 7, 6, '#ffb32e')
    p.stamp(6, 11, {'r': '#d9543f', 'w': '#fff6e4'}, '..r..\n..r..\nrrrrr\n.rrr.\n.r.r.')
    p.rect(4, 19, 9, 1, '#a89f8c')
    p.rect(4, 21, 7, 1, '#a89f8c')
    p.rect(19, 10, 7, 1, '#c8433c')
    for y, w in ((12, 9), (14, 9), (16, 8), (18, 9), (20, 6)):
        p.rect(19, y, w, 1, '#a89f8c')
    return p


@tile
def todo():
    """A clipboard: two things done, one to go."""
    p = desk()
    p.rect(7, 5, 21, 26, '#4f2f1c')
    p.rect(5, 3, 21, 27, '#4a2c1a')
    p.rect(6, 4, 19, 25, '#c98a4c')
    p.rect(7, 6, 17, 22, '#fbf6e6')
    p.rect(7, 27, 17, 1, '#dccfae')
    p.stamp(10, 1, {'e': '#2f3642', 'i': '#aebcc8', 'w': '#eef4f8'}, '...eeeee...\n..ewwiie...\n.eewe.eiee.\newwwiiiiiie\neiiiiiiiiie\neeeeeeeeeee')
    for y, done in ((10, True), (16, True), (22, False)):
        p.rect(9, y, 5, 4, '#59677a')
        p.rect(10, y + 1, 3, 2, '#ffffff')
        p.rect(16, y + 1, 6, 1, '#8f8b80')
        p.rect(16, y + 3, 4, 1, '#c2b48e')
        if done:
            p.stamp(9, y - 2, {'g': '#2fa84f'}, '......gg\n.....gg.\ng...gg..\ngg.gg...\n.ggg....\n..g.....')
    return p


LADYBUG = '''
....k......k....
.....k....k.....
.....eeeeee.....
....ekkkkkke....
...ekwkkkkwke...
...ekkkkkkkke...
..eerrreerrree..
k.errrreerrrRe.k
.kerkkreerkkRek.
.erlkkreerkkrRe.
.erlrrreerrrrRe.
kerrrrreerrrrRek
.errkkreerkkrRe.
.errkkreerkkrRe.
.kerrrreerrrRek.
k.eRrrreerrRRe.k
...eRRreeRRRe...
....eeeeeeee....
'''
BUG = {'e': '#2a1216', 'k': '#2a1216', 'w': '#ffffff', 'r': '#ef4a3c', 'R': '#b02a2c', 'l': '#ff9a80'}


@tile
def bugs():
    """A ladybird on a leaf."""
    p = Pic('#2f6f4c')
    for y in range(N):                         # one big leaf, its rib down the middle
        for x in range(N):
            d = ((x - 16) / 17.0) ** 2 + ((y - 15) / 14.5) ** 2
            if d < 1:
                p.put(x, y, '#7fcf6e' if d < .86 else '#4f9f52')
    for k in range(0, 14):
        for s in (-1, 1):
            if k % 7 < 6:
                p.put(16 + s * (k + 1), 24 - k // 2 - (k // 7) * 7, '#5fb55c')
    p.rect(15, 1, 2, 29, '#5fb55c')
    p.stamp(9, 8, BUG, LADYBUG, flat='#4f9f52')
    p.stamp(8, 6, BUG, LADYBUG)
    return p


@tile
def bugreview():
    """The same ladybird under the glass."""
    p = Pic('#3b4f86')
    p.rect(0, 0, N, N, '#d8ccb0')
    for y in range(3, N, 4):
        p.rect(0, y, N, 1, '#b9ab8a')
    for k in range(9):                         # the handle
        p.rect(20 + k, 21 + k, 5, 3, '#3a2230')
    for k in range(8):
        p.rect(21 + k, 21 + k, 3, 2, '#b5793c')
    p.disc(13.5, 13.5, 13, '#a3967a')
    p.disc(12.5, 12.5, 12.6, '#26262f')
    p.disc(12.5, 12.5, 11.4, '#aebcc8')
    p.disc(12.5, 12.5, 10.2, '#26262f')
    p.disc(12.5, 12.5, 9.6, '#c9f0c4')
    p.stamp(5, 4, BUG, LADYBUG)
    for k, (x, y) in enumerate(((5, 9), (5, 8), (6, 7), (6, 6), (7, 5))):
        p.put(x, y, '#ffffff')
    return p


@tile
def arttune():
    """A painter's palette with a brush across it."""
    p = Pic('#59677a')
    p.rect(0, 0, N, N, '#4a5a78')
    p.disc(16, 15, 15, '#5a6c8e')
    c = {'e': '#4a2c1a', 'w': '#e0a869', 'l': '#f6cb92', 's': '#b87c42', '.': None}
    p.stamp(2, 7, c, '''
........eeeeeeeeee........
.....eeellllllwwwweee.....
...eellllwwwwwwwwwwwwee...
..ellwwwwwwwwwwwwwwwwwwe..
.ellwwwwwwwwwwwwwwwwwwwwe.
.elwwwwwwwwwwwwwwwwwwwwwe.
elwwwwwwwwwwwwwwwwwwwwwwwe
elwwwwwwwwwwwwwwwwwwwwwwwe
elwwwwwwwwwwwwwwwwwwwwwwse
elwwwwwwwwwwwwwwwwwwwwwwse
elwwwwwwwwwwwwweeeewwwwwse
.ewwwwwwwwwwwwe....ewwwse.
.ewwwwwwwwwwwwe....ewwsse.
..ewwwwwwwwwwwweeeewwsse..
...eewwwwwwwwwwwwwwssee...
.....eeesssssssssseee.....
........eeeeeeeeee........
''')
    for x, y, a, b in ((7, 14, '#ef4a3c', '#ff9a80'), (13, 11, '#ffcf3a', '#fff0a8'), (23, 14, '#3fb85f', '#a4e8ac'), (11, 19, '#2f8be8', '#9fd0ff')):
        p.disc(x, y, 2.3, a)
        p.rect(x - 1, y - 1, 1, 1, b)
    brush = {'e': '#26262f', 'h': '#c8433c', 'l': '#ff8a72', 'i': '#d5dbe6', 'I': '#8f9ab0', 'b': '#8f54cf', 'B': '#c79cf0'}
    p.stamp(13, 1, brush, '''
................eee
...............ehle
..............ehle.
.............ehle..
............ehle...
...........ehle....
..........ehle.....
.........ehle......
........eile.......
.......eiIe........
......eiIe.........
....eeeIe..........
...ebBee...........
..ebBbe............
..ebbe.............
.ebbe..............
.eee...............
''')
    return p


@tile
def audioswap():
    """The mixing desk: four sliders, each at its own height, and the lights above."""
    p = Pic('#2a2f3d')
    p.rect(0, 0, N, 1, '#59677a')
    p.rect(2, 2, 28, 6, '#14171f')
    for i, (c, n) in enumerate((('#3fd07a', 3), ('#3fd07a', 5), ('#ffcf3a', 7), ('#3fd07a', 4))):
        for k in range(6):
            lit = k < n
            p.rect(3 + i * 7 + k, 3, 1, 4, ('#3fd07a' if k < 3 else '#ffcf3a' if k < 5 else '#ff5f55') if lit else '#2a2f3d')
    knob = {'e': '#0c0e14', 'w': '#ffffff', 'r': '#ff5f55', 'R': '#b8342f', 'b': '#2f95ea', 'B': '#1a5f9e', 'y': '#ffb32e', 'Y': '#b8720e', 'g': '#45bf62', 'G': '#2a7f40'}
    for i, (y, a, b) in enumerate(((20, 'r', 'R'), (12, 'y', 'Y'), (16, 'g', 'G'), (11, 'b', 'B'))):
        x = 2 + i * 7
        for t in range(11, 30, 3):
            p.rect(x, t, 6, 1, '#4a5266')
        p.rect(x + 2, 10, 2, 20, '#0c0e14')
        p.stamp(x, y, knob, '\n'.join(['.eeee.', 'e' + a * 4 + 'e', 'e' + a * 4 + 'e', 'ewwwwe', 'e' + a * 4 + 'e', 'e' + b * 4 + 'e', '.eeee.']))
    return p


@tile
def fakemon():
    """A strand of the stuff new creatures are made of, glowing in its jar of dark."""
    p = Pic('#14263a')
    p.disc(16, 16, 15, '#1b3550')
    p.disc(16, 16, 10, '#234562')
    a, b = ('#ff6f8a', '#b83a5c'), ('#4fd0e8', '#2382a8')
    for y in range(N):
        t = y / 4.6
        xa, xb = 16 + 8.4 * math.sin(t), 16 - 8.4 * math.sin(t)
        if y % 4 == 1 and abs(xa - xb) > 6:
            l, r = sorted((int(xa), int(xb)))
            mid = (l + r + 1) // 2
            p.rect(l, y, mid - l, 2, ('#ffe27a', '#8fe07a')[y // 4 % 2])
            p.rect(mid, y, r - mid, 2, ('#8fe07a', '#ffe27a')[y // 4 % 2])
        front = math.cos(t) > 0
        for x, c in (((xb, b), (xa, a)) if front else ((xa, a), (xb, b))):
            x = int(round(x))
            p.rect(x - 3, y, 7, 1, '#0e1a28')
            p.rect(x - 2, y, 3, 1, c[0])
            p.rect(x + 1, y, 2, 1, c[1])
    return p


def checker(a='#c9d3df', b='#eef2f6', size=4):
    """The chequered nothing behind a sprite in an editor."""
    p = Pic(a)
    for y in range(0, N, size):
        for x in range(0, N, size):
            if (x + y) // size % 2:
                p.rect(x, y, size, size, b)
    return p


@tile
def spritetune():
    """A figure on the chequered sheet, held by the corners of a selection."""
    p = checker()
    p.cut(8, 0, 'overworld/data/sprites/red_normal.png', (0, 0, 16, 32))
    for x in range(4, 28, 4):
        p.rect(x, 6, 2, 1, '#1f83d6')
        p.rect(x, 30, 2, 1, '#1f83d6')
    for y in range(6, 30, 4):
        p.rect(4, y, 1, 2, '#1f83d6')
        p.rect(27, y, 1, 2, '#1f83d6')
    for x in (3, 26):
        for y in (5, 28):
            p.rect(x, y, 3, 3, '#0c4a85')
            p.put(x + 1, y + 1, '#ffffff')
    return p


@tile
def followtest():
    """A partner trotting along behind."""
    p = Pic('#e0cf94')
    p.rect(0, 0, N, 7, '#6fc27a')
    for x in range(0, N, 4):
        p.rect(x, 7, 2, 1, '#6fc27a')
    p.rect(0, 28, N, 4, '#6fc27a')
    for x in range(2, N, 4):
        p.rect(x, 27, 2, 1, '#6fc27a')
    p.rect(0, 25, N, 1, '#cdb877')
    p.rect(2, 25, 12, 2, '#bfa765')
    p.rect(18, 25, 12, 2, '#bfa765')
    p.cut(-7, -3, 'overworld/data/pokemon_follow/growlithe.png', (0, 64, 32, 96), colours=12)
    p.cut(16, -5, 'overworld/data/sprites/red_normal.png', (128, 0, 144, 32), flip=True)
    return p


@tile
def spritelab():
    """A bubbling flask on the bench, a small figure forming inside."""
    p = Pic('#2b3a55')
    p.disc(16, 15, 14, '#374a6b')
    p.rect(0, 27, N, 5, '#8fa0b5')
    p.rect(0, 27, N, 1, '#d5dbe6')
    p.rect(0, 31, N, 1, '#59677a')
    g = {'e': '#14202e', 'w': '#ffffff', 'c': '#a9cfe0', 'g': '#4fd07a', 'G': '#2a9a58', 'l': '#b4f5bc', 'k': '#b5793c', 'd': '#c6e4ee'}
    p.stamp(5, 2, g, '''
.......eeeeeeee.......
.......ekkkkkke.......
......eeeeeeeeee......
......edwddddcce......
......eeeeeeeeee......
.......ewdddce........
.......ewdddce........
.......ewdddce........
.......ewdddce........
......ewddddcce.......
.....ewdddddddce......
....ewdddddddddce.....
....elggggllgggge.....
...elggllggggggGGe....
..eggggllgggggggGGe...
..egwgggggggggggGGe...
.egwggggggllggggGGGe..
.egwggggggllgggggGGe..
egggggllgggggggggGGGe.
egggggllggggggggGGGGe.
eggggggggggllggGGGGGe.
eGgggggggggllgGGGGGGe.
.eGGGggggggGGGGGGGGe..
..eeeeeeeeeeeeeeeee...
''')
    for x, y, r in ((23, 7, 1.6), (26, 3, 1.2), (21, 1, 1)):
        p.disc(x, y, r, '#8fe8a4')
    return p


@tile
def mapedit():
    """An unfolded map: a river, a road, and the cross that marks the place."""
    p = desk()
    folds = ((1, 5, '#8fd48a', '#e8dcae'), (11, 3, '#a8e09c', '#f6ecc4'), (21, 5, '#8fd48a', '#e8dcae'))
    for x, y, _, _ in folds:
        p.rect(x + 1, y + 2, 10, 23, '#4f2f1c')
    for x, y, g, _ in folds:
        p.rect(x - 1, y - 1, 12, 25, '#3f3020')
    for x, y, g, s in folds:
        p.rect(x, y, 10, 23, s)
        p.rect(x + 1, y + 1, 8, 21, g)
    def at(x):
        return 3 if 11 <= x < 21 else 5
    for x in range(2, 30):
        if x in (10, 11, 20, 21):
            continue
        y = at(x) + int(7 + 2.4 * math.sin(x / 3.2))
        p.rect(x, y, 1, 3, '#3f9fe0')
        p.rect(x, y, 1, 1, '#9fd6f8')
    for x in range(4, 24):
        if x in (10, 11, 20, 21) or x % 3 == 2:
            continue
        p.rect(x, at(x) + 18 - (x - 4) // 6, 1, 2, '#b5793c')
    tree = {'g': '#2f8a55', 'd': '#1f6b46', 't': '#6b4a32'}
    for x, y in ((3, 6), (14, 14), (16, 4), (26, 7)):
        p.stamp(x, y, tree, '.g.\nggd\nggd\n.t.')
    p.stamp(21, 18, {'r': '#e8312c', 'R': '#a01c20'}, 'rr...rr\nrrr.rrr\n.rrrrr.\n..rrr..\n.rrrrr.\nrrr.rrr\nRR...RR')
    return p


@tile
def owreset():
    """An arrow turning all the way round the player's ball: start again."""
    p = Pic('#6fc27a')
    p.rect(0, 0, N, N, '#7fcf86')
    for x, y in ((2, 3), (26, 2), (1, 26), (27, 28), (14, 30)):
        p.rect(x, y, 3, 1, '#5fb06a')
    def ring(ox, oy, outer, inner, c):
        for y in range(N):
            for x in range(N):
                d = math.hypot(x - 15.5 - ox, y - 15.5 - oy)
                a = math.degrees(math.atan2(y - 15.5 - oy, x - 15.5 - ox)) % 360
                if inner <= d <= outer and not 285 < a < 335:
                    p.put(x, y, c)
    head = '''
e.........
eee.......
ewee......
ewwwee....
ewwwwwee..
ewwwwwwwe.
ewwwwwee..
ewwwee....
eBee......
eee.......
e.........
'''
    ring(0, 2, 14, 8.6, '#4f9f5c')
    ring(0, 0, 14, 8.6, '#123a66')
    ring(0, 0, 13, 9.6, '#2f95ea')
    ring(-.6, -.8, 12.4, 11.4, '#8fd0ff')
    p.stamp(18, 0, {'e': '#123a66', 'w': '#2f95ea', 'B': '#1a5f9e'}, head)
    b = {'e': '#20242c', 'r': '#f0503f', 'R': '#b02c30', 'w': '#ffffff', 's': '#b9c2cf', 'l': '#ff9a80'}
    p.stamp(10, 10, b, '''
...eeeeee...
..errrrrRe..
.erllrrrrRe.
erllrrrrrrRe
errrreerrrRe
eeeeewweeeee
eeeeewweeeee
ewwwweewwwse
ewwwwwwwwsse
.ewwwwwwsse.
..ewwwssse..
...eeeeee...
''')
    return p


# ---------------------------------------------------------------- the big one, in the Battlecards panel
@tile
def battlecards():
    """A hand of three: water, fire and wood, each with its mana crystal, its sword and its heart."""
    p = Pic(None, 80, 54)
    def card(x, y, w, h, edge, frame, light, sky, art):
        p.rect(x + 1, y, w - 2, h, edge)
        p.rect(x, y + 1, w, h - 2, edge)
        p.rect(x + 1, y + 1, w - 2, h - 2, frame)
        p.rect(x + 1, y + 1, w - 2, 1, light)
        p.rect(x + 1, y + 1, 1, h - 2, light)
        half = h // 2
        p.rect(x + 3, y + 3, w - 6, half - 1, edge)
        p.rect(x + 4, y + 4, w - 8, half - 3, sky)
        art(x + 4, y + 4, w - 8, half - 3)
        p.rect(x + 2, y + half, w - 4, 5, edge)      # the name on its ribbon
        p.rect(x + 3, y + half + 1, w - 6, 3, '#ffe7a8')
        p.rect(x + 6, y + half + 2, w - 12, 1, '#8a5a28')
        p.rect(x + 3, y + half + 5, w - 6, h - half - 8, '#f6ecd0')
        for k in range(2):
            p.rect(x + 7, y + half + 7 + k * 2, w - 14 - k * 2, 1, '#b5a57e')
        gem = '..ee..\n.ebbe.\neblbbe\neblbbe\nebbbde\n.ebde.\n..ee..'
        p.stamp(x - 2, y - 2, {'e': '#0c2f5c', 'b': '#2f95ea', 'l': '#c4e8ff', 'd': '#1a5f9e'}, gem)
        p.stamp(x - 2, y + h - 6, {'e': '#5c3a08', 'y': '#ffcb3a', 'w': '#fff0a8', 'Y': '#d08f1a'}, '..eee..\n.ewyye.\newyyyYe\neyyyyYe\neyyyYYe\n.eyYYe.\n..eee..')
        if x > 3:                                    # (the left card's heart is behind the middle one)
            p.stamp(x + w - 6, y + h - 6, {'e': '#5c1018', 'r': '#ef4a3c', 'l': '#ffa08c', 'R': '#b02a2c'}, '.ee.ee.\nelrerre\nelrrrRe\nerrrrRe\n.errRe.\n..eRe..\n...e...')
    def drop(x, y, w, h):
        p.rect(x, y + h - 4, w, 4, '#2f7fc8')
        p.rect(x, y + h - 4, w, 1, '#a8dcff')
        p.stamp(x + w // 2 - 5, y + 1, {'e': '#0c3f78', 'b': '#3f9fee', 'l': '#c4ecff', 'd': '#2370b8'}, '....e.....\n...ebe....\n...ebe....\n..elbbe...\n..elbbe...\n.elbbbbe..\n.elbbbde..\nelbbbbbde.\nelbbbbdde.\nebbbbddde.\n.ebbddde..\n..eeeee...')
    def fire(x, y, w, h):
        p.rect(x, y + h - 3, w, 3, '#4a1a20')
        p.stamp(x + w // 2 - 8, y, {'e': '#7a1c14', 'r': '#ef4a2c', 'o': '#ff9a2e', 'y': '#ffe04a', 'w': '#fffbe0'}, '''
.......ee.......
.......ere......
......erre...e..
..e..errre..ere.
.ere.errrre.ere.
.erreerorrreerre
errrrrroorrrrrre
errorrooorrrorre
erroorooooroorre
erroooooyoooorre
.eroooyyyyooorre
.eroooyyyyyoore.
.erooyywwyyoore.
..eroyywwwyore..
..errooywwyore..
...eerroooree...
.....eeeeee.....
''')
    def wood(x, y, w, h):
        p.rect(x, y + h - 4, w, 4, '#5fb04c')
        p.rect(x, y + h - 4, w, 1, '#a8e07a')
        p.stamp(x + w // 2 - 6, y, {'e': '#173f24', 'g': '#4fae52', 'l': '#9be07a', 'd': '#2f7f42', 't': '#9c6238', 'T': '#5f3a1e'}, '...eeeee....\n..ellggge...\n.elllgggge..\nellgggggdge.\nelgggggggdde\neggggdgggdde\negdgggggddde\n.eddgddddee.\n..eeetTeee..\n....etTe....\n....etTe....\n...ettTTe...')
    card(3, 12, 25, 36, '#16243f', '#3f74c0', '#7fb0ee', '#bfe2fa', drop)
    card(52, 12, 25, 36, '#16301f', '#3f8f52', '#83cf86', '#dff2c4', wood)
    card(25, 4, 30, 46, '#3a1016', '#c8403a', '#ff8a72', '#4a1f4a', fire)
    return p


# ---------------------------------------------------------------- building and looking
# MicaSurvivor's picture is also its icon in the news and the wiki: same place, same 96 x 96, each pixel three times.
ELSEWHERE = {'micasurvivor': ('micasurvivor/icons/tile.png', 3)}


def sheet(path, names):
    pics = [TILES[n]().image().convert('RGB') for n in names if n != 'battlecards']
    cols, big = 6, 6
    cell = N * big + 10
    rows = (len(pics) + cols - 1) // cols
    im = Image.new('RGB', (cols * cell + 10, rows * cell + 20 + rows * 84), rgb('#3a4b4f'))
    for k, t in enumerate(pics):
        im.paste(t.resize((N * big, N * big), Image.NEAREST), (10 + k % cols * cell, 10 + k // cols * cell))
        im.paste(t.resize((N * 2, N * 2), Image.NEAREST), (10 + k % cols * cell, 20 + rows * cell + k // cols * 84))
        im.paste(t.resize((N * 2, N * 2), Image.NEAREST).convert('L'), (84 + k % cols * cell, 20 + rows * cell + k // cols * 84))
    im.save(path)


if __name__ == '__main__':
    args = sys.argv[1:]
    look = None
    if '--sheet' in args:
        i = args.index('--sheet')
        look = args[i + 1]
        del args[i:i + 2]
    os.makedirs(OUT, exist_ok=True)
    for name in args or TILES:
        im = TILES[name]().image()
        place, times = ELSEWHERE.get(name, (None, 1))
        im = im.resize((im.width * times, im.height * times), Image.NEAREST)
        im.save(os.path.join(ROOT, place) if place else os.path.join(OUT, name + '.png'), optimize=True)
        print('%-16s %d colours' % (name, len(im.getcolors())))
    if look:
        sheet(look, args or list(TILES))
