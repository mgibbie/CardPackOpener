# gen_roulette_gfx.py — the Roulette table's graphics (MAUVILLE's Game Corner), converted for the web port.
#
# Reads pokeemerald graphics/roulette/ and composes four tracked sheets under overworld/minigames/roulette/, the way
# src/roulette.c lays them out on the GBA:
#
#   wheel.png      256 x 256, the wheel as it lies at angle 0 (it turns about (116, 84)), its hub in place; the table round it cut out
#   wheel_lit.png  256 x 512: y 0 the twelve slots' colours at the top of their flash (palette_util.c: nine steps up),
#                  y 256 the rim's two colours as they flash on a win. Drawn over the wheel.
#   grid.png       the betting board: (0,0) 128x104 the board; (0,104) seven 24x24 lit squares (header, orange, green,
#                  purple, then the three colour headers); (128,0) the cursor's 24x104 column, (152,0) its 24x24 square;
#                  (0,128) its 128x24 row
#   sprites.png    256 x 176, everything else (see CELLS in ow_roulette.js)
#
#   python tools/gen_roulette_gfx.py
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)


def find_mp66():
    d = ROOT
    while True:
        p = os.path.join(d, 'Magepunk66')
        if os.path.isdir(os.path.join(p, 'Reference', 'pokeemerald')):
            return p
        if os.path.dirname(d) == d:
            raise SystemExit('Magepunk66 not found above ' + ROOT)
        d = os.path.dirname(d)


SRC = os.path.join(find_mp66(), 'Reference', 'pokeemerald', 'graphics', 'roulette')
OUT = os.path.join(ROOT, 'overworld', 'minigames', 'roulette')
CLEAR = (0, 0, 0, 0)


def png(name):
    return Image.open(os.path.join(SRC, name + '.png'))


def palette(im, n):
    p = im.getpalette()
    return [tuple(p[i * 3:i * 3 + 3]) + (255,) for i in range(n)]


def level(v):   # a GBA colour level 0-31 -> 0-255
    return (v << 3) | (v >> 2)


def paint(im, pal):
    """An indexed picture in the colours of pal (index -> RGBA, or None for see-through)."""
    out = Image.new('RGBA', im.size, CLEAR)
    src, dst = im.load(), out.load()
    for y in range(im.height):
        for x in range(im.width):
            c = pal(src[x, y])
            if c:
                dst[x, y] = c
    return out


def plain(name):   # colour 0 cut
    im = png(name)
    p = palette(im, 16)
    return paint(im, lambda i: p[i] if i else None)


# ---------- the wheel: 32 x 32 tiles out of the 16-tile-wide sheet ----------
tiles = png('wheel')
PAL = palette(tiles, 256)
SLOT = [5, 10, 16 + 5, 80 + 5, 80 + 10, 96 + 5, 112 + 5, 112 + 10, 128 + 5, 144 + 5, 144 + 10, 160 + 5]   # (sFlashData_Colors)
EDGE = [32 + 8, 32 + 9]
TABLE = (0, 81)   # the two entries the table's own colour is written to
tilemap = open(os.path.join(SRC, 'wheel.bin'), 'rb').read()
face = Image.new('P', (256, 256))
for i, t in enumerate(tilemap[:1024]):
    box = (t % 16 * 8, t // 16 * 8)
    face.paste(tiles.crop((*box, box[0] + 8, box[1] + 8)), (i % 32 * 8, i // 32 * 8))


def lit(i):
    if i in SLOT:
        return tuple(level(min(31, (c >> 3) + 9)) for c in PAL[i][:3]) + (255,)


wheel = paint(face, lambda i: None if i in TABLE else PAL[i])
glow = Image.new('RGBA', (256, 512), CLEAR)
glow.paste(paint(face, lit), (0, 0))
glow.paste(paint(face, lambda i: (level(22), level(30), level(29), 255) if i in EDGE else None), (0, 256))

# ---------- the board: tilemap entries of tile, flips and palette ----------
window = png('window')
raw = open(os.path.join(SRC, 'grid.bin'), 'rb').read()
entry = [raw[i] | raw[i + 1] << 8 for i in range(0, len(raw), 2)]


def tile(e):
    t = e & 0x3FF
    im = window.crop((t % 16 * 8, t // 16 * 8, t % 16 * 8 + 8, t // 16 * 8 + 8))
    if e & 0x400:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if e & 0x800:
        im = im.transpose(Image.FLIP_TOP_BOTTOM)
    row = (e >> 12) * 16
    return paint(im, lambda i: PAL[row + i] if i else None)


def block(at, w, h):
    out = Image.new('RGBA', (w * 8, h * 8), CLEAR)
    for i in range(w * h):
        out.paste(tile(entry[at + i]), (i % w * 8, i // w * 8))
    return out


grid = Image.new('RGBA', (176, 152), CLEAR)
grid.paste(block(0, 16, 13), (0, 0))
for i in range(7):
    grid.paste(block(208 + i * 9, 3, 3), (i * 24, 104))
grid.paste(block(272, 3, 3), (152, 0))
grid.paste(block(281, 3, 13), (128, 0))
grid.paste(block(320, 16, 3), (0, 128))

# ---------- the sprites ----------
sheet = Image.new('RGBA', (256, 176), CLEAR)


def put(im, x, y):
    sheet.paste(im, (x, y))


heads = plain('headers')
for i in range(11):                                   # y 0: Pokemon outline / filled x4, then the three colour balls (32x32)
    if i < 8:
        put(heads.crop((0, i * 32, 32, i * 32 + 32)), i * 32, 0)
    else:
        put(heads.crop((0, i * 32, 32, i * 32 + 32)), (i - 8) * 32, 32)
mush, bird = plain('shroomish'), plain('tailow')
for i in range(5):                                    # y 32: + Shroomish x5
    put(mush.crop((0, i * 32, 32, i * 32 + 32)), 96 + i * 32, 32)
for i in range(2):                                    # y 64: Taillow x2
    put(bird.crop((0, i * 32, 32, i * 32 + 32)), i * 32, 64)
put(plain('cursor'), 64, 64)
put(plain('credit'), 96, 64)
num = plain('numbers')
for i in range(10):                                   # (160, 64) the ten digits, 8x16
    put(num.crop((0, i * 16, 8, i * 16 + 16)), 160 + i * 8, 64)
put(plain('shadow').crop((0, 8, 32, 24)), 160, 80)    # (160, 80) the helper's shadow, (192, 80) the ball's
ball_shadow = plain('shadow').crop((0, 0, 32, 8))     # (its four tiles lie in a row, in a 16x16 sprite)
put(ball_shadow.crop((0, 0, 16, 8)), 192, 80)
put(ball_shadow.crop((16, 0, 32, 8)), 192, 88)
count = plain('ball_counter')
for i in range(5):                                    # (208, 80) the ball counters, 16x8, two to a row
    put(count.crop((0, i * 8, 16, i * 8 + 8)), 208 + i % 3 * 16, 80 + i // 3 * 8)
CENTER_PAL = palette(png('ball'), 16)                 # (the hub wears the ball's palette)
wheel.alpha_composite(paint(png('center'), lambda i: CENTER_PAL[i] if i else None), (84, 52))   # its own sprite on the GBA; it only ever turns with the wheel, and drawn apart a seam showed
ball = plain('ball')
for i in range(4):                                    # (64, 96) the ball: three as it rolls, one at rest
    put(ball.crop((0, i * 16, 16, i * 16 + 16)), 64 + i * 16, 96)
small = plain('grid_icons')
for i in range(4):                                    # (128, 96) the board's four small heads
    put(small.crop((0, i * 16, 16, i * 16 + 16)), 128 + i * 16, 96)
mult = plain('multiplier')
for i in range(5):                                    # (64, 112) x0 x3 x4 x6 x12
    put(mult.crop((0, i * 16, 32, i * 16 + 16)), 64 + i * 32, 112)
FLASH = [(level(31), level(31), level(20), 255), (level(27), level(31), level(31), 255), (level(31), level(27), level(31), 255)]
for m, name in enumerate(['wynaut', 'azurill', 'skitty', 'makuhita']):
    im = png(name)
    p = palette(im, 16)
    for c in range(3):                                # (64, 128) the wheel's heads, 16x16, by Pokemon then colour; y 144 flashing
        cell = im.crop((0, c * 32, 16, c * 32 + 32))
        put(paint(cell, lambda i: p[i] if i else None).crop((0, 0, 16, 16)), 64 + (m * 3 + c) * 16, 128)
        put(paint(cell, lambda i: (FLASH[c] if c * 5 < i <= c * 5 + 5 else p[i]) if i else None).crop((0, 0, 16, 16)), 64 + (m * 3 + c) * 16, 144)

for name, im in (('wheel', wheel), ('wheel_lit', glow), ('grid', grid), ('sprites', sheet)):
    im.save(os.path.join(OUT, name + '.png'), optimize=True)
    print(name, im.size)
