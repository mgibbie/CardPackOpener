"""The BLUEBERRY ACADEMY and its TERARIUM: four climates under one dome. Every edge of it is a wall of glass and steel, `T`; the trees of a climate have
letters of their own. The colours are a little too clean, as under lamps."""
import math
import random

import hisui_plants as plants
import paldea_kit as kit
import paldea_plants
import paldea_zero as zero
from build import Layer
from canvas import Canvas
from hisui import LEAF, ROCK, land as colours
from hisui_inside import ellipse, line, polygon
from paldea import KIT_COLOURS, SAND_COLOURS, Paldea, land
from paldea_kit import KIT

SEA_LINE = 'f0fcfc 84d4f4 50b0e8 3080c8 a4ecf8 84d4f4'
SAVANNA = colours('f8e48c ecc85c c89c40 8c7438', 'd8d468 a4a840 687c34 3c5030', 'f8e4c0 e8c48c cc9860 a07048 745040 503838', 'f8dcac e8bc80 c48c58 946448 ac744c 845840 644438 443030 f0e080 d8b854 b08840 7c6030 ece0cc c8b4a0 9c8878',
                 'ecfcec 88c8b4 589c94 347074 a0dcc8 88c8b4', stone='fcfcfc ecf0f4 ccd4e0 98a4bc 687090', flowers='ffffff f87848 f8f080', moss='b4b454 808438', hole='281c1c', line='44302c',
                 sand=SAND_COLOURS, bark='c89464 94643c 684030 38282c', kit=KIT_COLOURS)
COAST = colours('b4f088 8cdc64 5cb050 3c8048', 'a8ec78 5cc45c 349054 1c5848', 'fcf4e4 f0dcc0 d8b898 b08c74 806458 584448', 'fcecc0 f0d49c d0a870 a07c54 b08860 886848 685040 483838 ece88c d4c864 ac9848 787038 f0e8dc ccc0b4 a09488',
               SEA_LINE, stone='fcfcfc ecf0f4 ccd4e0 98a4bc 687090', flowers='ffffff f87090 f8e060', moss='a0c864 68944c', hole='202030', line='40383c',
               sand=SAND_COLOURS, bark='d8b07c a87c54 785440 3c2c2c', kit=KIT_COLOURS)
CANYON = colours('ecb078 d89058 b06c44 7c4c3c', 'b0c468 7c9844 506c38 2c4434', 'f8c090 e49460 bc6844 8c4838 643438 442830', 'f8d4a0 e8b480 c08454 905c40 a4684c 805040 603c38 402c30 e8d880 ccb054 a08040 70582c ecd8c8 c8ac9c 98807c',
                'ecfcfc 78e0e0 38bcc8 2088a4 98ecec 78e0e0', stone='fcfcfc ecf0f4 ccd4e0 98a4bc 687090', flowers='ffffff f8e070 f09090', moss='90b054 607c3c', hole='281820', line='402830',
                sand=SAND_COLOURS, bark='c08c68 8c5c44 603c38 38282c', kit=KIT_COLOURS)
POLAR = colours('fcfcfc ecf4fc c0d4ec 90a8d0', 'dcf0fc a0c4e0 54849c 284c68', 'f0f4fc ccd8ec a0b0d0 7484b0 505c88 383c64', 'e0e8f4 bccce4 8c9cc4 6478a4 94a0c0 707ca0 545c80 3c4060 e0ecf4 bcd0e0 90a8c0 64789c f0f4fc c4d0e4 909cbc',
               'f4fcfc 84c8ec 489cd4 2c6cac a4e0f4 84c8ec', stone='fcfcfc ecf0f4 ccd4e0 98a4bc 687090', flowers='ffffff b0d4f8 f8f0a0', moss='a8c4d8 7898b4', hole='1c2440', line='303858',
               sand=SAND_COLOURS, bark='b0a0a4 7c6c7c 544c60 2c2c44', kit=KIT_COLOURS)
PLAZA = colours('c8f0d8 a0dcc0 70ac9c 4c7c7c', '98e490 50b870 2c8060 1c5050', 'fcfcfc e8ecf8 c4cce4 949cc4 686c9c 444874', 'f0f0fc dce0f4 b4bcdc 8890bc a0a8cc 7c84b0 5c6090 3c3c64 e0f0b0 bcd48c 8ca468 5c7450 f4f4fc ccd0e4 9c9cbc',
               SEA_LINE, stone='fcfcfc ecf0f4 ccd4e0 98a4bc 687090', flowers='ffffff f8a0d0 f8e878', moss='a0dcb8 70a890', hole='1c1c3c', line='34345c',
               sand=SAND_COLOURS, bark='c8a888 94745c 644c44 342c34', kit=KIT_COLOURS)
DECK = colours('e0e8f0 c8d4e0 a0b0c4 74849c', '98e490 50b870 2c8060 1c5050', 'f4f8fc ccd8e4 a0b0c8 70809c 4c5874 343c58', 'f4e8b0 f0d06c c89c48 907038 a0a8b8 7c8498 5c6078 3c3c54 f8e890 e0c060 b09040 786430 ecf0f4 c4ccd8 9098a8',
              'e8f8fc 70b8e8 3c8cd0 2864a8 78bce8 5ca4dc', stone='fcfcfc d8e8f4 a4c0dc 7090b8 486490', flowers='ffffff f8d860 f07070', moss='90b0a0 608478', hole='182038', line='2c3450',
              sand=SAND_COLOURS, bark='c8a888 94745c 644c44 342c34', kit=KIT_COLOURS)

# the dome, in the letters of KIT: 2-4 steel, 5-8 glass light to deep, 9 10 blue, 11 red lamp, 12 yellow
DOME = '28304c dce4f0 a4b0c8 64708c f4fcff d0ecf8 a8d4ec 7cb0d4 50a0e0 2c68a8 f06050 f8dc60 fcfcc0 a03038 70d890'.split()
BLUE = '182850 f4f8ff c0d8f0 7ca4cc 48689c fcfca0 f8d840 b88c20 ffffff fcdc60 c08c34 d0f4ff 78c8fc 3c84e0 244ca0'.split()       # the stones of CHARGESTONE CAVERN: the bank `zero` in blue


def wall():
    """one piece of the dome or of the wall between two climates, 32 x 48: glass in steel, a base with a lamp"""
    c = Canvas(32, 48, KIT)
    for y in range(48):
        for x in range(32):
            u, v = x % 16, y % 16
            k = 'V' if u in (0, 15) and False else 'v' if (x + y) % 32 in (6, 7, 8, 9, 12) else 'w' if (x + y) % 32 in (10, 11) else 'V'
            c.dot(x, y, k)
    for y in (0, 16):
        c.h_line(0, 31, y, 'T').h_line(0, 31, y + 1, 'u')
    for x in (0, 16):
        c.v_line(x, 0, 33, 't').v_line(x + 1, 0, 33, 'T').v_line(x + 15, 0, 33, 'u')
    c.rect(0, 32, 31, 47, 'T').h_line(0, 31, 32, 'K').h_line(0, 31, 33, '*').h_line(0, 31, 34, 't').h_line(0, 31, 43, 'u').h_line(0, 31, 44, 'u').h_line(0, 31, 45, 'u').h_line(0, 31, 46, 'K').h_line(0, 31, 47, 'K')
    for x in (4, 20):
        c.box(x, 37, x + 7, 41, 'K', 'y').h_line(x + 1, x + 6, 38, '1')
    return c


def acacia():
    """a flat-topped tree of the savanna"""
    c = plants.shade(Canvas(32, 48, LEAF), 17, 43, 13, 3, False)
    for a, b, d in ((16, 45, 6), (16, 34, 4)):
        line(c, a, b, a, b - 12, d, 'K'), line(c, a, b, a, b - 12, d - 2, 'b'), line(c, a - 1, b, a - 1, b - 12, 1, 'o')
    for x in (7, 25):
        line(c, 16, 31, x, 20, 3.4, 'K'), line(c, 16, 31, x, 20, 1.6, 'b')
    crown = Canvas(32, 48, LEAF)
    plants.tufts(crown, [(5, 15, 4.6), (27, 15, 4.6), (11, 12, 5.4), (21, 12, 5.4), (16, 10, 5.4), (16, 16, 5), (10, 18, 4), (22, 18, 4)], 'lLdD', 'D', (16, 14, 15))
    return c.paste(crown, 0, 0) or c


def booth():
    """the stand of a quarter: a white counter under a round blue roof, a screen, a machine that heals, 5 x 4"""
    c = Canvas(80, 64, KIT)
    c.box(6, 30, 73, 61, 'K', 'w').rect(7, 31, 72, 36, 'V').box(3, 46, 76, 62, 'K', '*').h_line(4, 75, 47, 'w').rect(4, 54, 75, 56, 'c').h_line(4, 75, 57, 'C').h_line(4, 75, 61, 'V')
    c.box(12, 34, 30, 45, 'K', 'C').rect(14, 36, 28, 43, 'c').h_line(16, 24, 38, '*').h_line(16, 21, 41, '*').box(52, 36, 66, 45, 'K', 'w').rect(56, 38, 62, 43, 'r').rect(58, 36, 60, 45, 'r').box(38, 32, 46, 45, 'K', 'V').rect(40, 35, 44, 39, '1')
    for y in range(3, 31):
        h = 39 * math.sqrt(max(0, 1 - ((30 - y) / 29) ** 2))
        for x in range(round(39.5 - h), round(39.5 + h) + 1):
            u = (x - 39.5) / 39
            c.dot(x, y, 'K' if abs(x - 39.5) > h - 1.2 or y in (3, 30) else '*' if y > 25 else 'w' if int((u + 1) * 5) % 2 and y > 9 else 'C' if u > .55 else 'c')
    return c


def board():
    """a class under the false sky: a blackboard on legs, 3 x 2"""
    c = Canvas(48, 32, KIT)
    for x in (6, 39):
        c.rect(x, 20, x + 2, 30, 'K').v_line(x + 1, 20, 29, 't')
    c.box(1, 2, 46, 22, 'K', 't').box(3, 4, 44, 20, 'K', 'e' if 'e' in KIT else 'u')
    for x, y, n in ((7, 8, 12), (7, 11, 16), (7, 14, 9), (28, 9, 10), (30, 15, 8)):
        c.h_line(x, x + n, y, '*')
    return c


def parasol():
    """the rest stop: a round table under a parasol, 2 x 3"""
    c = Canvas(32, 48, KIT)
    ellipse(c, 16, 38, 12, 6, 'K'), ellipse(c, 16, 37, 11, 5, '*'), c.rect(15, 14, 17, 38, 'u')
    for y in range(4, 24):
        h = 15.4 * math.sqrt(max(0, 1 - ((23 - y) / 20) ** 2))
        for x in range(round(15.5 - h), round(15.5 + h) + 1):
            c.dot(x, y, 'K' if abs(x - 15.5) > h - 1.1 or y in (4, 23) else 'r' if int((x - 15.5) / max(1, h) * 2.5 + 5) % 2 else '*')
    return c


def drinks():
    """a machine that sells drinks, 1 x 2"""
    c = Canvas(16, 32, KIT)
    c.box(1, 3, 14, 30, 'K', 'c').v_line(2, 4, 29, '*').v_line(13, 4, 29, 'C').box(3, 6, 12, 17, 'K', 'w')
    for y in (8, 13):
        for x, k in ((4, 'r'), (7, 'y'), (10, 'c')):
            c.rect(x, y, x + 1, y + 2, k)
    return c.box(4, 22, 11, 26, 'K', 'K').rect(3, 19, 12, 20, 'y')


def post():
    """a post with a lamp beside a gateway, 1 x 2"""
    c = Canvas(16, 32, KIT)
    c.box(5, 8, 10, 30, 'K', 'v').v_line(6, 9, 29, '*').box(3, 27, 12, 30, 'K', 'V')
    ellipse(c, 7.5, 5, 4.6, 4.4, 'K'), ellipse(c, 7.5, 5, 3.6, 3.4, 'y'), ellipse(c, 6.5, 4, 1.6, 1.4, '1')
    return c


def hatch():
    """the gate of the school in the glass: a steel door that slides, 3 x 3"""
    c = Canvas(48, 48, KIT)
    c.box(1, 2, 46, 47, 'K', 'v').v_line(2, 3, 46, '*').v_line(45, 3, 46, 'V').rect(6, 5, 41, 12, 'C').h_line(8, 39, 7, 'c')
    for x in range(10, 40, 7):
        c.rect(x, 8, x + 3, 10, '*')
    c.box(12, 15, 35, 47, 'K', 'w').rect(14, 17, 22, 47, 'V').rect(25, 17, 33, 47, 'V').v_line(14, 17, 47, '*').v_line(25, 17, 47, '*').rect(14, 30, 33, 32, 'y')
    return c


def core():
    """the great crystal that hangs over the middle of the dome, and its light on the step below; 5 x 8"""
    c = Canvas(80, 128, zero.ZERO)
    ellipse(c, 40, 117, 37, 9, '4'), ellipse(c, 40, 115, 37, 9, '2'), ellipse(c, 40, 115, 31, 7, '1'), ellipse(c, 40, 115, 22, 5, 'v'), ellipse(c, 40, 115, 12, 3, '*')
    P = {'top': (40, 2), 'a': (10, 30), 'b': (26, 36), 'c': (55, 36), 'd': (71, 30), 'e': (8, 60), 'f': (27, 70), 'g': (54, 70), 'h': (72, 60), 'low': (40, 104)}
    hull = [P[k] for k in ('top', 'd', 'h', 'low', 'e', 'a')]
    polygon(c, [(40 + (x - 40) * 1.045, 53 + (y - 53) * 1.03) for x, y in hull], 'K')
    for k, ink in ((('top', 'a', 'b'), 'v'), (('top', 'b', 'c'), '*'), (('top', 'c', 'd'), 'V'), (('a', 'b', 'f', 'e'), 'V'), (('b', 'c', 'g', 'f'), 'v'), (('c', 'd', 'h', 'g'), 'D'), (('e', 'f', 'low'), 'D'), (('f', 'g', 'low'), 'V'), (('g', 'h', 'low'), 'E')):
        polygon(c, [P[q] for q in k], ink)
    for a, b in (('top', 'b'), ('top', 'c'), ('b', 'c'), ('b', 'f'), ('c', 'g'), ('f', 'low'), ('a', 'b'), ('f', 'g')):
        line(c, *P[a], *P[b], 1.2, '*')
    polygon(c, [(30, 42), (35, 41), (33, 62), (30, 62)], '*'), polygon(c, [(38, 41), (40, 41), (38, 60), (36, 60)], '*')
    for x, y, k in ((14, 40, 'g'), (62, 46, 'G'), (47, 84, 'g'), (22, 74, 'G'), (48, 22, 'g')):
        polygon(c, [(x, y - 5), (x + 3, y), (x, y + 5), (x - 3, y)], k)
    return c


def torch():
    """a torch in a stand of stone, 1 x 2"""
    c = Canvas(16, 32, KIT)
    c.box(4, 20, 11, 30, 'K', 'V').v_line(5, 21, 29, 'v').box(2, 27, 13, 30, 'K', 'V').box(3, 15, 12, 20, 'K', 'u').h_line(4, 11, 16, 'T')
    ellipse(c, 7.5, 10, 4.6, 6, 'r'), ellipse(c, 7.5, 11, 3.2, 4.6, 'y'), ellipse(c, 7.5, 12.4, 1.8, 3, '1')
    return c.dot(8, 2, 'r').dot(6, 4, 'y').rect(7, 3, 8, 5, 'r')


def square_stone():
    """a square stone as high as two men, signs cut in it, 2 x 3"""
    c = Canvas(32, 48, ROCK)
    c.box(2, 2, 29, 46, 'K', 't').rect(3, 3, 28, 12, 's').h_line(3, 28, 3, '*').rect(24, 13, 28, 45, 'u').v_line(3, 13, 45, 's').h_line(3, 28, 13, 'K')
    polygon(c, [(14, 17), (21, 27), (14, 37), (7, 27)], 'v'), polygon(c, [(14, 20), (18, 27), (14, 34), (10, 27)], 't')
    c.rect(13, 25, 15, 29, 'v').h_line(8, 20, 41, 'v')
    return c


def stub():
    """a block of steel that fills the wall beside a gateway, 1 x 1"""
    c = Canvas(16, 16, KIT)
    return c.box(0, 0, 15, 15, 'K', 'T').h_line(1, 14, 1, '*').h_line(1, 14, 2, 't').box(4, 5, 11, 10, 'K', 'y').h_line(5, 10, 6, '1').h_line(1, 14, 13, 'u').h_line(1, 14, 14, 'u')


def ice():
    """a table of ice, 3 x 3, leaf bank of the cold"""
    c = Canvas(48, 48, LEAF)
    polygon(c, [(4, 14), (14, 5), (36, 4), (45, 13), (44, 38), (34, 45), (12, 45), (3, 36)], 'D'), polygon(c, [(5, 15), (15, 6), (35, 5), (44, 14), (34, 22), (14, 23)], 'l'), polygon(c, [(5, 17), (14, 25), (13, 43), (5, 35)], 'L')
    polygon(c, [(15, 25), (34, 24), (33, 43), (14, 43)], 'L'), polygon(c, [(36, 23), (44, 16), (43, 37), (35, 43)], 'd')
    line(c, 20, 28, 18, 40, 1.4, 'l'), line(c, 24, 27, 22, 36, 1.4, 'l')
    return c


SMALL = {'booth': (booth, 'kit', 2), 'blackboard': (board, 'kit', 1), 'parasol with a table': (parasol, 'kit', 2), 'drinks machine': (drinks, 'kit', 1), 'gate post': (post, 'kit', 1), 'table of ice': (ice, 'leaf', 1),
         'sign': (kit.sign, 'kit', 0), 'bench': (kit.bench, 'kit', 0), 'bush': (plants.bush, 'leaf', 0), 'steel block': (stub, 'dome', 0), 'torch': (torch, 'kit', 1), 'square stone': (square_stone, 'rock', 2)}


def put(s, *names):
    for n in names:
        f, bank, over = SMALL[n]
        s.thing(n, [Layer(f(), bank)], over, on=True)


def dome(name, theme, general, banks=None, **more):
    """a set of the TERARIUM: its ground, and the wall of glass as T"""
    s = Paldea('gTileset_Paldea' + name, theme, {'dome': DOME, **(banks or {})}, general)
    land(s, **more)
    plants.trees(s, plants.oak, name='the wall of the dome')
    return s


def glass(s, over=',fd', ground='lawn'):
    """the wall itself, once every ground is there"""
    s.letters['T'] = {**s.letters['T'], 'name': 'glass and steel', 'trees': plants._grove(s, wall(), 'dome', over, ground)}
    s.table['border'] = s.letters['T']['trees']['body']


def stops(s):
    put(s, 'booth', 'blackboard', 'parasol with a table', 'drinks machine', 'gate post', 'steel block', 'sign', 'bench', 'bush')
    s.squeeze(3)
