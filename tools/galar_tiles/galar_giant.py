"""TURFFIELD's own things: the giant cut into the turf of its hill, and the flower shop."""
import numpy as np

from canvas import Canvas
from galar import TOWN, WALL
from galar_houses import cottage
from gymkit import ellipse, polygon


CURL = ['    ******      ', '  **********    ', ' ****    ****   ', '****   *  ****  ', '***  ****  ***  ', '***  ** **  *** ', '***  **     ****', ' ***  **   *****', '  *******  *****', '    ****    ****']
FOLK = ['       ****     ', '       ****     ', ' ***   ****   **', '  ***   **   ** ', '   **********   ', '     ******     ', '      ****      ', '      ****      ', '     ******     ', '    *** ***     ', '    **   **     ', '   ***   ***    ']


def giant():
    """12 x 14, bank `wall`: a horned colossus with both arms up, chalk laid bare under the turf; a storm of curls over it, small people at
    its feet. Its right half is its left turned over and its edges run along the tiles, so it costs little."""
    W, H = 192, 224
    c = Canvas(W, H, WALL)
    m = 96
    for x in range(16, 176, 16):                                                                       # the storm
        c.art(x, 6, CURL)
    parts = (
        [(32, 104), (40, 112), (72, 112), (72, 144), (56, 160), (56, 200), (40, 200), (40, 208), (80, 208), (80, 168), (m, 152), (m, 88), (64, 88), (56, 96), (48, 88), (48, 64), (32, 64)],
        [(32, 72), (24, 64), (24, 52), (28, 52), (32, 57), (36, 48), (44, 48), (48, 57), (52, 52), (56, 52), (56, 64), (48, 72)],       # hand
        [(72, 88), (64, 80), (64, 48), (56, 40), (56, 28), (62, 28), (72, 40), (80, 40), (m, 40), (m, 90)])                             # head and horn
    for p in parts:
        polygon(c, [(min(m, x), y) for x, y in p], '*')
    c.px[40:, m:] = c.px[40:, :m][:, ::-1]
    body = np.pad(c.px[24:, :] > 0, 6).astype(int)                                                      # its corners are rounded as rain would
    soft = sum(np.roll(np.roll(body, i, 0), j, 1) for i in range(-5, 6) for j in range(-5, 6) if i * i + j * j < 30)
    c.px[24:, :] = np.where(soft[6:-6, 6:-6] > 42, WALL['*'], 0)
    c.rect(16, 45, 55, 57, ' ')                                                                        # three claws a hand
    for x, y in ((25, 49), (37, 43), (49, 49)):
        c.rect(x, y + 1, x + 5, 57, '*').rect(x + 1, y, x + 4, y, '*')
    ellipse(c, 82, 59, 6, 6, ' '), ellipse(c, 82, 59, 2, 2, '*')                                      # eye, mouth, a sun on its belly: turf left standing
    c.rect(86, 73, m, 77, ' ')
    ellipse(c, m - .5, 116, 13, 13, ' '), ellipse(c, m - .5, 116, 8, 8, '*')
    for x in range(m, W):
        c.px[40:, x] = c.px[40:, W - 1 - x]
    c.px[24:40, m:] = c.px[24:40, :m][:, ::-1]
    for x in (4, 88, 172):
        c.art(x if x != 88 else 88, 208 if x != 88 else 192, FOLK)
    full = c.px > 0
    out = c.copy()
    for y in range(H):
        for x in range(W):
            if full[y, x]:
                if not (y and full[y - 1, x]):
                    out.dot(x, y, 'M')                                                                # the turf's edge throws a shade on the chalk
                elif not full[y - 2, x]:
                    out.dot(x, y, 'b')
                elif not (y + 1 < H and full[y + 1, x]):
                    out.dot(x, y, 'a')
    return out


FLOWER = ['  rr rr  ', ' rrrrrrr ', ' rryyyrr ', '  ryYyr  ', ' rryyyrr ', ' rrrrrrr ', '  rrLrr  ', '   lL    ', ' ll L ll ', '  llLll  ', '    L    ']


def florist():
    """five wide and five high, door (2,4): the cottage in the letters of HOUSE (lay it in the bank `red`), with awnings and flowers at its
    windows and a round sign with one great bloom, those in the letters of TOWN"""
    c = cottage(dormers=())[0]
    t = Canvas(80, 80, TOWN)
    for x0 in (8, 56):
        for x in range(x0, x0 + 16):                                                                  # awning
            for v in range(50, 60):
                low = 58 + (0 if x % 8 in (0, 7) else 1)
                if v <= low:
                    t.dot(x, v, 'K' if v in (50, low) or x in (x0, x0 + 15) else ('*' if (x // 4) % 2 else 'l') if v < 56 else ('v' if (x // 4) % 2 else 'L'))
            k = x % 8
            for v in range(68 + (k in (0, 7)), 76):
                t.dot(x, v, 'K' if v == 75 else 'L' if (x * 3 + v * 5) % 7 < 3 else 'l')
            if k in (2, 5):
                a, b = ('r', 'R') if k == 2 else ('y', 'Y')
                t.rect(x, 69, x + 1, 70, a).dot(x + 1, 70, b).rect(x - 1, 72, x, 73, '*').dot(x, 73, 'v')
    ellipse(t, 39.5, 35.5, 11, 11, 'K'), ellipse(t, 39.5, 35.5, 10, 10, '*')
    ellipse(t, 39.5, 36.5, 9, 9, 'w')
    for j, row in enumerate(FLOWER):
        for i, k in enumerate(row):
            if k != ' ':
                t.dot(35 + i, 30 + j, k)
    return c, t
