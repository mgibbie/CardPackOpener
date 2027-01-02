"""GLASEADO MOUNTAIN and MONTENEVERA: snow with lilac shade, plum-dark rock, firs like ink; a village of dark timber under white roofs, paper lanterns, a stage."""
import math

from canvas import Canvas
from hisui import ROCK, land as colours
from paldea import KIT_COLOURS
from paldea_kit import KIT

SNOW_SAND = 'ffffff dce8f4 a8b4cc 2c2a40 a8a0b0 7c7488 545068 c8d4ec 8898b8 546088 e8ecf8 ccd0e8 b0b0d0 8c8cb4 70709c'
SNOW = colours('ffffff f6f4fd dcd8f0 a89ccc', 'f4f8fc 6494a8 346478 1c3850', 'fcf8ff dccce8 a890c0 7c6498 5c4878 403058',
               'dcd8f0 c4bce0 a094c8 7468a0 a88c98 806878 5c4860 3c2c44 f4ecf8 d8cce4 b4a0c8 8c78a8 ece8f0 bcb4c8 8c849c', 'e0f8fc 84bce4 5c9cd4 3c70ac a8d8f4 8cc4ec',
               stone='fcfcff e4e4f4 bcb8d8 9088b0 645c88', flowers='ffffff f4b8dc b8c8f8', moss='fcfcff dcd8f0', hole='181028', line='2c2440',
               sand=SNOW_SAND, bark='b49cac 806474 584458 302438', kit=KIT_COLOURS)
# roofs under snow, walls of dark boards, lit windows
LODGE = '241c30 ffffff e8ecfc c0c4e4 8c88b8 94808c 786474 584858 40344c a87858 704c44 fce890 e8a040 5868a8 303c70'.split()
SHOW = 'ffffff'


def finger():
    """the GRASP: a sheer finger of rock with snow on its tips, 5 x 8"""
    c = Canvas(80, 128, ROCK)
    for x0, w, top, foot in ((8, 17, 46, 122), (56, 17, 58, 124), (38, 21, 22, 124), (22, 23, 4, 126)):
        for y in range(top, foot + 1):
            t = (y - top) / (foot - top)
            half = (w / 2) * (.3 + .7 * min(1, t * 3) ** .6) + 2 * t + math.sin(y * .5 + x0) * .7
            mid = x0 + w / 2 + math.sin(y * .05 + x0) * 1.5
            for x in range(round(mid - half), round(mid + half) + 1):
                u = (x - mid) / half + (((x * 5 + y * 3) % 7) - 3) * .04
                snow = y < top + 9 + 3 * math.sin(x * 1.1) or (y + x // 3) % 27 < 3 and u < .2
                c.dot(x, y, 'K' if abs(x - mid) > half - 1 else '*' if snow and u < .5 else 'b' if snow else 'a' if u < -.55 else 'b' if u < -.15 else 'c' if u < .3 else 'd' if u < .65 else 'e')
                if not snow and abs(u - .12) < .05 and y % 19 < 12:
                    c.dot(x, y, 'e')
    return c


def lantern(ink='r', dark='q'):
    """a paper lantern on a bent post, 1 x 2"""
    c = Canvas(16, 32, KIT)
    c.v_line(3, 2, 30, 'K').v_line(4, 3, 30, 'u').h_line(3, 10, 2, 'K').v_line(10, 3, 5, 'K').h_line(1, 6, 30, 'K')
    for y in range(6, 18):
        h = 4.6 * (1 - ((y - 11.5) / 6.4) ** 2) ** .5
        for k in range(round(-h), round(h) + 1):
            c.dot(10 + k, y, 'K' if abs(k) > h - .8 else '*' if abs(k) < 1.5 and 8 < y < 15 else dark if y % 3 == 0 else ink)
    return c.h_line(8, 12, 6, 'K').h_line(8, 12, 17, 'K').v_line(10, 18, 20, ink)


def grave(kind=0):
    """a small old gravestone with snow on its head, 1 x 1"""
    c = Canvas(16, 16, ROCK)
    w = (5, 4)[kind]
    for y in range(2, 14):
        h = w if y > 5 or kind else w - (5 - y) * 1.1
        for k in range(round(-h), round(h) + 1):
            c.dot(8 + k, y, 'K' if abs(k) > h - .9 or y in (2, 13) else '*' if y < 5 else 's' if k < 0 else 't' if k < 3 else 'u')
    return c.h_line(6, 10, 8, 'v').h_line(6, 9, 10, 'v').h_line(3, 13, 14, '*')


def gate(ink='r', dark='q'):
    """a gate of the piste: two poles and a cloth, 3 x 2"""
    c = Canvas(48, 32, KIT)
    for x in (3, 41):
        c.box(x, 1, x + 3, 30, 'K', ink).v_line(x + 2, 2, 29, dark)
    c.box(6, 5, 41, 15, 'K', ink).h_line(7, 40, 14, dark)
    for x in range(10, 40, 8):
        c.rect(x, 7, x + 3, 12, '*')
    return c
