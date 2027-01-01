"""The pictures on the home page's game tiles (index.html), drawn by us in the house style (.claude/skills/pixel-art/SKILL.md).

  python tools/home_tiles.py                 build every picture into site/tiles/
  python tools/home_tiles.py descent micatro build only those
  python tools/home_tiles.py --sheet x.png   all of them on one sheet to LOOK at: six times as large, and at real size on the page's panel

One set, so one rule for all of them:
  * 32 x 32 art pixels, shown at 64 x 64: an art pixel is as large as a pixel of the page's font
  * the whole square is a place in the game, in the game's own colours, with ONE large subject
  * every part is edged in its own dark shade; light from above; flat shades and clusters, no gradients, no soft edges
  * nothing that matters in the outer corners: the page rounds them off
Creatures and people the game already has are cut from its own sheets (`cut`), never redrawn; all the rest is drawn here.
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
    """A 32 x 32 picture. Everything is a whole pixel of one flat colour."""

    def __init__(self, base):
        self.p = [[base] * N for _ in range(N)]

    def put(self, x, y, c):
        if 0 <= x < N and 0 <= y < N and c:
            self.p[y][x] = c

    def rect(self, x, y, w, h, c):
        for j in range(y, y + h):
            for i in range(x, x + w):
                self.put(i, j, c)

    def disc(self, cx, cy, r, c):
        for y in range(N):
            for x in range(N):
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
        im = Image.new('RGB', (N, N))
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


# ---------------------------------------------------------------- building and looking
def sheet(path, names):
    cols, big = 6, 6
    cell = N * big + 10
    rows = (len(names) + cols - 1) // cols
    im = Image.new('RGB', (cols * cell + 10, rows * cell + 20 + rows * 84), rgb('#3a4b4f'))
    for k, n in enumerate(names):
        t = Image.open(os.path.join(OUT, n + '.png')).convert('RGB')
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
        im.save(os.path.join(OUT, name + '.png'), optimize=True)
        print('%-16s %d colours' % (name, len(im.getcolors())))
    if look:
        sheet(look, [n for n in TILES if os.path.exists(os.path.join(OUT, n + '.png'))])
