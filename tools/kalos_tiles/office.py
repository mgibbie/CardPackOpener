"""KalosOffice: offices, the newspaper, the video studio, the battle institute's hall and the black office where nobody sits."""
import math

import town_rooms as t
from canvas import Canvas
from town_rooms import AGAINST, COUNTER, FIT, FREE, FREE3, GEAR, LOW, ROOM, WALL

BANKS = {
    'office': '41506a ffffff dee6ee c5d0dc f4f8ff a4b0c4 8b98b0 6a7894 dcdcd4 cdcdc5 b8b8b0 a8a8b0 9c9ca4 8b8b94 5a94c5',
    'press': '4a3a3a fff6e6 ecd9b4 d9c094 cd9468 b0774c 94603c 734a34 8fb59a 84aa90 749a82 6c8f7c 64866f 587862 c55a4a',
    'black': '1e1c30 e6e6f4 343445 2a2a3b 4a4a5f 242434 1d1d2d 181826 353545 3f3f50 272737 292938 30303f 202030 c59c4a',
    'studio': '22223a cdcde0 5e5a84 524e76 7b78a0 46436a 3b385c 302e4c b58a62 a87d57 8f6a4a 84644a 7b5d46 6a4f3e e6b84a',
    'fit': '3a4260 ffffff e4eaf2 bcc6d6 e4b482 c08a5a 94643e 6a4834 6ab4dc 3c84bc 2a5a8c ffe06a dc9c3c d0d8e2 8a94aa',
    'dark': '1e1c30 e6e6f4 a4a4c0 8e8eb0 7c7c9c 5a5a76 38384e 2a2a40 b452a0 843a7b 5a2858 ffde73 c59c4a b4b4cc 73738f',
    'sky': '2a2c4c ffffff e6f4ff c0dcf4 9cd6ff 6cb4f0 4a8cd6 84c86a 4c9c52 d05050 9c3048 742038 ffe06a e6a83c b0785a',
}
SKY = {c: i for i, c in enumerate(' K*wvabcnNrRuyYo')}


def office_top(x, y):
    return 'l' if y == 7 else 'v' if y == 15 or x == 15 else 'w'


def office_low(x, y):
    return 'v' if y < 2 else 'K' if y in (2, 15) else 'y' if y in (3, 4) else 'l' if y == 5 else 'D' if y == 14 else 'd' if x == 15 else 'l' if x == 0 else 'm'


def office_floor(x, y):
    """carpet tiles, every other one laid across"""
    if x == 15 or y == 15:
        return 'f'
    return 'b' if (x + 2 * y) % 8 == 3 and x % 2 == 1 else 'a'


def press_top(x, y):
    return 'v' if y == 7 or x % 16 in (3, 4, 11, 12) and y % 4 != 3 else 'w'


def press_low(x, y):
    if y < 3:
        return 'v' if y == 2 else press_top(x, 9)
    return 'K' if y in (3, 15) else 'l' if y in (4, 5) else 'D' if y in (6, 14) else 'd' if x % 8 == 7 else 'D' if x % 8 == 0 else 'l' if x % 8 == 1 else 'm'


def press_floor(x, y):
    """green lino in big squares with a worn fleck"""
    return 'f' if x == 15 or y == 15 else 'b' if (x // 8 + y // 8) % 2 else 'a'


def black_top(x, y):
    return 'l' if y == 7 else 'v' if x in (7, 8) else 'w'


def black_low(x, y):
    return 'K' if y in (3, 15) else 'w' if y < 3 else 'y' if y == 4 else 'D' if y == 14 else 'l' if y == 6 and 1 < x < 14 else 'd' if x in (1, 14) or y == 12 else 'm'


def black_floor(x, y):
    """polished black marble: a pale vein, a gloss across the corner"""
    if x == 15 or y == 15:
        return 'f'
    return 'b' if x + y in (9, 10, 13) and 1 < x < 12 else 'a'


def studio_top(x, y):
    """soft wedges that swallow the sound"""
    a, b = x % 8, y % 8
    if ((x // 8) + (y // 8)) % 2:
        return 'l' if a == 0 and y > 6 else 'v' if a in (3, 4) else 'w' if a < 3 else 'm'
    return 'l' if b == 0 and y > 7 else 'v' if b in (3, 4) else 'w' if b < 3 else 'm'


def studio_low(x, y):
    return studio_top(x, y + 16) if y < 9 else 'K' if y in (9, 15) else 'y' if y == 10 else 'D'


def planks(x, y):
    if y % 8 == 7:
        return 'f'
    return 'f' if x == 4 and y < 8 else 'b' if (x + 3 * (y // 8)) % 16 in (1, 2, 3, 9) and y % 8 in (2, 5) else 'a'


def court(base, line):
    """a painted court: a white line goes round the patch, just inside its edge"""
    def colour(x, y, near):
        d = t.depth(x, y, near)[0]
        return 'K' if d == 0 else '*' if d in (3, 4) else base if x % 16 != 15 and y % 16 != 15 else line
    return colour


# ---- desks

def screen(c, x, y, face='r'):
    """a computer's screen on its foot, seen from the front"""
    c.box(x, y, x + 13, y + 10, 'K', 'w').h_line(x + 1, x + 12, y + 1, '*').box(x + 2, y + 2, x + 11, y + 8, 'G', 'u')
    if face == 'r':
        c.h_line(x + 4, x + 8, y + 4, 'r').h_line(x + 4, x + 9, y + 6, 'R').dot(x + 4, y + 4, '*')
    return c.rect(x + 5, y + 11, x + 8, y + 11, 'G').box(x + 3, y + 12, x + 10, y + 13, 'K', 'K')


def paper(c, x, y, w=7, h=5):
    c.box(x, y, x + w, y + h, 'K', '*')
    for k in range(y + 2, y + h, 2):
        c.h_line(x + 2, x + w - 2, k, 'G')
    return c


def desk(kind):
    """a desk three wide and two high; the one who sits at it looks down over it"""
    c = Canvas(48, 32, FIT)
    c.box(1, 9, 46, 20, 'K', 'l').h_line(2, 45, 10, 'v' if kind == 'dark' else 'l').h_line(2, 45, 19, 'm')
    c.box(2, 20, 45, 30, 'K', 'm').h_line(3, 44, 21, 'd').rect(16, 22, 31, 29, 'D').v_line(15, 21, 29, 'K').v_line(32, 21, 29, 'K')
    for x in (3, 33):
        for y in (22, 26):
            c.box(x + 1, y, x + 10, y + 3, 'd', 'l').h_line(x + 4, x + 7, y + 2, 'D')
    if kind == 'tidy':
        c.art(34, 10, ['KKKKKKKKK', 'K*wwwwwwK', 'KKKKKKKKK']).art(6, 6, ['   K  ', '  KrK ', ' KrrRK', '  KdK ', 'KwwwwK', 'KvvvvK', ' KKKK '])
        return c.h_line(16, 26, 14, 'm').h_line(16, 26, 15, '*')
    screen(c, 4, 2)
    c.art(20, 13, ['KKKKKKKKKK', 'K*w*w*w*vK', 'Kw*w*w*wvK', 'KKKKKKKKKK'])
    paper(c, 34, 11)
    if kind != 'dark':
        t.cup(c, 25, 8)
        c.box(33, 14, 41, 18, 'K', '*').h_line(35, 39, 16, 'G')
    return c


def office_chair():
    """a chair on wheels from behind, one wide"""
    return Canvas(16, 16, FIT).art(1, 0, [
        '   KKKKKKKK   ', '  KrrrrrrrRK  ', '  KrRRRRRRuK  ', '  KrRRRRRRuK  ', '  KrRRRRRRuK  ', '  KRRRRRRuuK  ', ' KKKKKKKKKKKK ', 'KGKrrrrrrRRKGK', 'KGKrRRRRRRuKGK',
        ' KKuuuuuuuuKK ', '  KKKKKKKKKK  ', '     KgGK     ', '  KKKKgGKKKK  ', ' KGGKKGGKKGGK ', '  KK  KK  KK  '])


def alexa():
    """a desk nobody has seen the top of for years: a hill of paper, four wide and three high"""
    c = Canvas(64, 48, FIT)
    c.box(1, 26, 62, 36, 'K', 'l').h_line(2, 61, 35, 'm').box(2, 36, 61, 46, 'K', 'm').h_line(3, 60, 37, 'd').rect(22, 38, 41, 45, 'D').v_line(21, 37, 45, 'K').v_line(42, 37, 45, 'K')
    for x in (4, 45):
        for y in (38, 42):
            c.box(x + 2, y, x + 13, y + 3, 'd', 'l').h_line(x + 6, x + 9, y + 2, 'D')
    # four stacks on the same measure, each sheet a little out of line with the next
    c.rect(2, 14, 61, 31, 'K').rect(16, 6, 47, 31, 'K')
    for i, top in enumerate((13, 5, 5, 13)):
        x = i * 16
        for y in range(31, top - 1, -1):
            a, b, k = ((1, 14, '*'), (0, 14, 'v'), (0, 14, 'y'), (1, 15, 'v'), (1, 15, '*'), (2, 14, 'v'), (1, 14, '*'), (1, 14, 'v'))[y % 8]
            c.h_line(x + a, x + b, y, k).dot(x + a, y, 'K').dot(x + b, y, 'K')
        c.box(x, top - 4, x + 15, top + 2, 'K', '*').h_line(x + 2, x + 12, top - 2, 'G').h_line(x, x + 15, 31, 'K')
    paper(c, 4, 25, 9, 6)
    paper(c, 36, 25, 9, 6)
    return c.art(50, 1, ['     KK ', '   KK*K ', ' KK*w*K ', 'K*w*wK  ', ' KK*K   ', '   K    '])


def filing(n=2):
    """steel cabinets, n wide and three high with their backs to the wall"""
    c = Canvas(n * 16, 48, FIT)
    for i in range(n):
        x = i * 16
        c.box(x, 9, x + 15, 44, 'K', 'g').rect(x + 1, 10, x + 14, 13, '*').h_line(x + 1, x + 14, 14, 'K').v_line(x + 14, 15, 43, 'G')
        for y in (16, 25, 34):
            c.box(x + 2, y, x + 13, y + 7, 'G', 'w').h_line(x + 3, x + 12, y + 1, '*').rect(x + 6, y + 2, x + 9, y + 3, 'y' if (x // 16 + y) % 3 else 'r').h_line(x + 5, x + 10, y + 5, 'K')
    if n > 1:
        c.box(3, 4, 12, 11, 'K', 'l').h_line(4, 11, 7, 'd').h_line(4, 11, 5, '*')
    return c


def cooler():
    """a water cooler, one wide and two high"""
    return Canvas(16, 32, FIT).art(2, 1, [
        '   KKKKKK   ', '  KrrrrrRK  ', ' Kr*rrrrrRK ', ' Kr*rrrrrRK ', ' Kr*rrrrrRK ', ' KrrrrrrRRK ', ' KRRRRRRRuK ', '  KRRRRRuK  ', '   KKKKKK   ', ' KKKKKKKKKK ', ' K********vK'[:12], ' K*wwwwwwvK ', ' K*KKKKKwvK ', ' K*KuyuKwvK ', ' K*KuuuKwvK ',
        ' K*KKKKKwvK ', ' K*wwwwwwvK ', ' K*wwwwwwvK ', ' K*wwwwwwvK ', ' K*wwwwwwvK ', ' K*wwwwwwvK ', ' KvvvvvvvvK ', ' KKKKKKKKKK '])


def copier():
    """a copying machine, two wide and two high"""
    c = Canvas(32, 32, FIT)
    c.box(3, 12, 27, 29, 'K', 'w').h_line(4, 26, 13, '*').v_line(26, 13, 28, 'v').box(1, 5, 28, 12, 'K', 'g').h_line(2, 27, 6, '*').h_line(2, 27, 11, 'G').rect(19, 8, 21, 9, 'r').rect(23, 8, 25, 9, 'y')
    c.box(6, 16, 21, 21, 'K', 'D').rect(8, 18, 19, 20, '*').h_line(9, 17, 19, 'G').box(5, 24, 23, 27, 'G', 'g').h_line(12, 16, 26, 'K')
    return c


def binders():
    """a shelf of fat binders, two wide and three high; palette gear"""
    c = Canvas(32, 48, GEAR)
    c.box(1, 3, 30, 44, 'K', 'o').rect(2, 4, 29, 5, 'y').box(3, 8, 28, 42, 'K', 'k')
    for y in (9, 25):
        for i, k in enumerate('rbynbr'):
            c.rect(4 + i * 4, y, 6 + i * 4, y + 12, k).rect(4 + i * 4, y + 2, 5 + i * 4, y + 5, '*').dot(5 + i * 4, y + 10, 'K').v_line(7 + i * 4, y, y + 12, 'K')
        c.h_line(3, 28, y + 13, 'o').h_line(3, 28, y + 14, 'K')
    return c.box(3, 39, 28, 43, 'K', 'o')


def noticeboard():
    """cork with notes on it, two wide and two high; palette gear"""
    c = Canvas(32, 32, GEAR)
    c.box(1, 8, 30, 25, 'K', 'o').box(2, 9, 29, 24, 'Y', 'y')
    for x, y, w, h, k in ((4, 11, 6, 6, '*'), (13, 10, 5, 7, 'c'), (21, 12, 6, 5, '*'), (6, 19, 8, 4, 'w'), (17, 19, 5, 4, 'r'), (24, 19, 4, 4, '*')):
        c.rect(x, y, x + w, y + h, k).h_line(x + 1, x + w - 1, y + h - 1, 'G').h_line(x + 1, x + w - 2, y + 2, 'G').dot(x + w // 2, y, 'R')
    return c


def window():
    """an office window with its blind half down, three wide and two high"""
    c = Canvas(48, 32, FIT)
    c.box(2, 7, 45, 24, 'K', '*').box(4, 9, 43, 23, 'G', 'r')
    c.fill(lambda x, y: y > (19, 19, 17, 17, 17, 20, 20, 18)[x % 8], 'R', (5, 10, 42, 22))
    for y in range(9, 16, 2):
        c.h_line(4, 43, y, 'w').h_line(4, 43, y + 1, 'v')
    c.h_line(4, 43, 16, 'K').v_line(23, 16, 22, 'K').v_line(24, 16, 22, 'K')
    return c.box(0, 24, 47, 27, 'K', 'w').h_line(1, 46, 26, 'v')


def clock():
    return Canvas(16, 16, FIT).art(2, 2, ['   KKKKKK   ', ' KKyyyyyYKK ', ' Ky*****wYK ', 'Ky***K***wYK', 'Ky***K****YK', 'Ky***K****YK', 'Ky***KKK**YK', 'Kyw******wYK', ' Kyw****wYK ', ' KKYYYYYYKK ', '   KKKKKK   '])


def front_page():
    """yesterday's front page in a gold frame, three wide and two high: a picture, a headline too far off to read"""
    c = Canvas(48, 32, FIT)
    c.box(4, 5, 43, 28, 'K', 'Y').h_line(5, 42, 6, 'y').v_line(5, 6, 27, 'y').box(7, 8, 40, 25, 'K', '*')
    for x in range(9, 39):
        if x % 7 != 1:
            c.rect(x, 10, x, 12, 'K')
    c.box(9, 14, 23, 23, 'K', 'r').fill(lambda x, y: y > 18 + abs(x - 14) // 2 or y > 16 + abs(x - 19), 'd', (10, 15, 22, 22)).rect(20, 15, 21, 16, 'y')
    for y in (15, 17, 19, 21, 23):
        c.h_line(26, 31, y, 'G').h_line(33, 38 - (y == 23) * 3, y, 'G')
    return c


def bundles():
    """bundles of newspapers tied with string, two wide and two high"""
    c = Canvas(32, 32, FIT)
    for x, y in ((8, 6), (0, 18), (16, 18)):
        c.box(x, y, x + 15, y + 12, 'K', 'w').rect(x + 1, y + 1, x + 14, y + 4, '*').h_line(x + 2, x + 8, y + 2, 'K').h_line(x + 2, x + 13, y + 4, 'v')
        for k in (6, 8, 10):
            c.h_line(x + 1, x + 14, y + k, 'G' if k != 8 else 'v')
        c.v_line(x + 10, y + 1, y + 11, 'm').h_line(x + 1, x + 14, y + 5, 'K')
    return c


def reception(n=5):
    """the desk by the door, n wide and two high; its left piece goes back to the wall, a bell and a book on it"""
    w = n * 16
    c = Canvas(w, 32, FIT)
    c.box(0, 12, w - 1, 21, 'K', 'l').h_line(1, w - 2, 13, 'w').h_line(1, w - 2, 20, 'm').box(0, -1, 14, 14, 'K', 'l').rect(1, 12, 13, 15, 'l').v_line(1, 0, 19, 'w').v_line(13, 0, 11, 'm')
    t.panelled(c, 0, 21, w - 1, 31, 16)
    c.h_line(1, w - 2, 22, 'Y')
    c.art(20, 10, ['   KK   ', '  KyyK  ', ' KyyYYK ', 'KyyyYYYK', 'KKKKKKKK']).art(w - 40, 10, ['KKKKKKKKKKKKKK', 'K*****KK****wK', 'K*GGG*KK*GG*wK', 'K*****KK****wK', 'KKKKKKKKKKKKKK'])
    return c.art(w - 14, 3, ['  KKKKKKKK ', ' KKGGGGGGKK', 'KgKK KK KKG', 'KKK KKKK KK', '   KggggK  ', '  Kg*G*gGK ', '  KgG*GgGK ', '  Kg*G*gGK ', '  KKKKKKKK '])


# ---- the video studio

def stage():
    """the stage: a painted sky between red curtains, boards with footlights; seven wide and five high; palette sky.

    It is measured in eights, so that curtains, boards and clouds come again and the whole costs few pieces"""
    c = Canvas(112, 80, SKY)
    box = (3, 5, 108, 55)
    c.box(2, 4, 109, 56, 'K', 'v').fill(lambda x, y: y < 24, 'a', box)
    # hills, the same on both sides
    far, near = (lambda x: 48 - 2 * math.cos((x - 55.5) / 16 * math.pi)), (lambda x: 52 + 1.5 * math.cos((x - 55.5) / 16 * math.pi))
    c.fill(lambda x, y: y > far(x) - 1, 'N', box).fill(lambda x, y: y > far(x), 'n', box).fill(lambda x, y: y > near(x), 'N', box)
    # a sun cut from board
    d = lambda x, y: math.hypot(x - 75.5, y - 27.5)
    c.fill(lambda x, y: d(x, y) <= 10.6 and (abs(x - 75.5) < 1.6 or abs(y - 27.5) < 1.6 or abs(abs(x - 75.5) - abs(y - 27.5)) < 1.6), 'y').fill(lambda x, y: d(x, y) <= 7.6, 'Y').fill(lambda x, y: d(x, y) <= 6.2, 'y')
    for cx, cy in ((40, 22), (48, 38)):
        inside = lambda x, y, g=0: any(math.hypot(x - cx - a, y - cy - b) <= r + g for a, b, r in ((-9.5, 2.5, 4), (-3, -1, 6), (5, .5, 5.5), (10, 3, 3.6))) and y <= cy + 5 + g
        c.fill(lambda x, y: inside(x, y, 1), 'c', box).fill(inside, lambda x, y: 'w' if y > cy + 2 else '*', box)
    # curtains and the frill over them
    for x in range(3, 24):
        for k in (x, 111 - x):
            low = 55 if x < 16 else 40 - 2 * (x - 16)
            c.v_line(k, 5, low, 'uRrRRurR'[x % 8])
            if x > 15:
                c.v_line(k, low - 1, low, 'K')
    c.v_line(24, 5, 23, 'K').v_line(87, 5, 23, 'K').v_line(16, 40, 55, 'K').v_line(95, 40, 55, 'K')
    c.rect(3, 40, 15, 42, 'y').rect(96, 40, 108, 42, 'y').h_line(3, 15, 43, 'K').h_line(96, 108, 43, 'K')
    for x in range(3, 109):
        low = 9 + round(4 * math.sin((x % 16 + .5) / 16 * math.pi))
        c.v_line(x, 5, low, 'r' if x % 8 in (2, 3, 4, 5) else 'R').dot(x, low, 'y').dot(x, low + 1, 'K')
    # boards and their front
    c.box(0, 56, 111, 71, 'K', 'o').h_line(1, 110, 57, 'Y')
    for y in (60, 64, 68):
        c.h_line(1, 110, y, 'u')
    for x in range(20, 111, 24):
        c.v_line(x, 61, 63, 'u')
    c.box(0, 71, 111, 78, 'K', 'u').h_line(1, 110, 72, 'R')
    for x in range(12, 100, 16):
        c.art(x, 67, [' KKKKKK ', 'K*yyyyyK', 'KyyyyYYK', 'KKKKKKKK'])
    return c


def camera():
    """the one camera, on its tripod, looking up at the stage; two wide and three high"""
    c = Canvas(32, 48, FIT)
    for x0, x1 in ((15, 5), (16, 26), (15.4, 15.4)):
        for y in range(24, 46):
            k = (y - 24) / 21
            x = round(x0 + (x1 - x0) * k)
            c.dot(x, y, 'G').dot(x + 1, y, 'K').dot(x - 1, y, 'K')
    c.box(11, 21, 21, 26, 'K', 'g').h_line(12, 20, 25, 'G')
    c.box(5, 8, 24, 22, 'K', 'G').rect(6, 9, 23, 11, 'g').rect(6, 19, 23, 21, 'D').box(8, 12, 16, 18, 'K', 'r').h_line(9, 12, 13, '*').rect(19, 13, 21, 14, 'y').rect(19, 16, 21, 17, 'R')
    c.box(10, 2, 19, 8, 'K', 'g').h_line(11, 18, 3, '*').box(24, 10, 28, 14, 'K', 'G')
    return c.fill(t.ellipse(8, 4, 4, 4), 'K').fill(t.ellipse(8, 4, 3, 3), 'G').fill(t.ellipse(22, 4, 4, 4), 'K').fill(t.ellipse(22, 4, 3, 3), 'G').dot(8, 4, '*').dot(22, 4, '*')


def spotlight():
    """a lamp on a stand, one wide and three high"""
    c = Canvas(16, 48, FIT)
    c.v_line(7, 16, 40, 'G').v_line(8, 16, 40, 'K').v_line(6, 16, 40, 'K')
    for k in range(5):
        c.dot(7 - k, 40 + k, 'K').dot(8 + k, 40 + k, 'K').dot(7 - k, 41 + k, 'K').dot(8 + k, 41 + k, 'K')
    return c.art(1, 3, ['  KKKKKKKKK  ', ' KggggggggGK ', 'KyKgGGGGGGGK ', 'KyyKgGGGGGGK ', 'Ky*yKGGGGGGK ', 'Ky*yKGGGGGGK ', 'KyyKgGGGGGGK ', 'KyKgGGGGGGGK ', ' KGGGGGGGGGK ', '  KKKKKKKKK  ', '     KgK     ', '     KgK     '])


def monitors():
    """the director's table with six small screens over it, three wide and three high at the wall"""
    c = Canvas(48, 48, FIT)
    for i in range(6):
        x, y = i % 3 * 16, i // 3 * 16
        c.box(x, y, x + 15, y + 15, 'K', 'G').box(x + 2, y + 2, x + 13, y + 11, 'K', 'uru'[i % 3])
        if i % 3 == 1:
            c.rect(x + 3, y + 8, x + 12, y + 10, 'm').rect(x + 9, y + 4, x + 10, y + 5, 'y')
        else:
            for k in range(5):
                c.v_line(x + 3 + 2 * k, y + 3, y + 10, '*yrdR'[k]).v_line(x + 4 + 2 * k, y + 3, y + 10, '*yrdR'[k])
    c.box(0, 31, 47, 39, 'K', 'g').h_line(1, 46, 32, '*')
    for x in range(5, 43, 4):
        c.v_line(x, 34, 37, 'K').rect(x, 34 + x // 4 % 2 * 2, x + 1, 35 + x // 4 % 2 * 2, 'y' if x // 4 % 2 else 'r')
    return c.box(2, 39, 45, 45, 'K', 'D').h_line(3, 44, 40, 'd')


# ---- the battle institute

def scoreboard():
    """the board between the two halves: one ball or two, bars for each side; five wide and three high"""
    c = Canvas(80, 48, FIT)
    c.box(1, 1, 78, 43, 'K', 'G').rect(2, 2, 77, 3, 'g').box(3, 5, 76, 40, 'K', 'D')
    for side in (0, 1):
        x0, x1 = (4, 39) if side == 0 else (40, 75)
        c.rect(x0, 6, x1, 15, 'u').h_line(x0, x1, 16, 'K')
        for x in ((16,) if side == 0 else (48, 56)):
            c.art(x, 7, ['  KKKK  ', ' KyyyYK ', 'KyyyyyYK', 'KKK**KKK', 'K**KK*wK', ' K***wK ', '  KKKK  '])
        for row in range(3):
            y = 18 + row * 8
            a, n = (10, (24, 16, 8)[row]) if side == 0 else (42, (16, 24, 8)[row])
            c.box(a, y, a + 27, y + 5, 'K', 'G').rect(a + 1, y + 1, a + n - 1, y + 4, 'y').h_line(a + 1, a + n - 1, y + 1, '*')
    c.v_line(39, 6, 39, 'K').v_line(40, 6, 39, 'K')
    for x in (8, 67):
        c.box(x, 43, x + 4, 47, 'K', 'G')
    return c


def ball_ring():
    """the ring in the middle of a court, four wide and four high, painted on the floor"""
    c = Canvas(64, 64, FIT)
    d = lambda x, y: math.hypot(x - 31.5, y - 31.5)
    c.fill(lambda x, y: 26 <= d(x, y) <= 28.5, '*').fill(lambda x, y: 7 <= d(x, y) <= 9.5, '*')
    return c.fill(lambda x, y: 9 < d(x, y) < 27 and y in (30, 31, 32, 33), '*')


def stands():
    """a bench for those who wait, three wide and one high"""
    c = Canvas(48, 16, FIT)
    c.box(2, 3, 45, 9, 'K', 'r').h_line(3, 44, 4, '*').h_line(3, 44, 8, 'R')
    for x in (5, 22, 40):
        c.box(x, 9, x + (3 if x == 22 else 2), 14, 'K', 'G')
    for x in (15, 32):
        c.v_line(x, 4, 8, 'u')
    return c


# ---- coffee, the gold ball, the black office

def samples():
    """glass jars of coffee, each with its label, three wide and three high; palette gear"""
    c = Canvas(48, 48, GEAR)
    c.box(1, 2, 46, 44, 'K', 'o').rect(2, 3, 45, 4, 'y').box(4, 6, 43, 42, 'K', 'k')
    for j, y in enumerate((8, 24)):
        for i in range(4):
            c.art(8 + i * 8, y, [' KKKKK ', ' KgggK ', 'KcccccK', 'K*aaaaK', 'K*a**aK', 'KaawwaK', 'KaaaaaK', 'KKKKKKK'], {'a': ('R', 'o', 'Y', 'b')[(i + j) % 4]})
        c.rect(5, y + 8, 42, y + 8, 'y').rect(5, y + 9, 42, y + 11, 'o').h_line(4, 43, y + 12, 'K')
        for i in range(4):
            c.rect(10 + i * 8, y + 10, 13 + i * 8, y + 10, '*')
    return c.rect(5, 38, 42, 41, 'o').h_line(4, 43, 37, 'K').h_line(5, 42, 38, 'y')


def sacks():
    """two open sacks of beans and a tied one behind, two wide and two high"""
    c = Canvas(32, 32, FIT)

    def sack(x, y):
        c.fill(lambda a, b: ((a - x - 7.5) / 7.8) ** 2 + max(0, abs(b - y - 8.5) - 4) ** 2 / 18 <= 1, 'K').fill(lambda a, b: ((a - x - 7.5) / 6.8) ** 2 + max(0, abs(b - y - 8.5) - 4) ** 2 / 11 <= 1, lambda a, b: 'l' if a < x + 7 else 'm')
        c.h_line(x + 4, x + 11, y + 11, 'd').h_line(x + 5, x + 10, y + 13, 'd')
    sack(8, 3)
    c.art(12, 0, ['  K  K  ', ' KlKKmK ', '  KllK  ', ' KKKKKK '])
    for x in (0, 16):
        sack(x, 14)
        c.fill(t.ellipse(x + 7.5, 17, 6.6, 3), 'K').fill(t.ellipse(x + 7.5, 17.4, 5.4, 2), lambda a, b: 'D' if (a + b) % 3 else 'm')
    return c


def tasting():
    """a table with a row of small cups and a kettle, three wide and two high"""
    c = Canvas(48, 32, FIT)
    for x in (4, 40):
        c.box(x, 20, x + 3, 30, 'K', 'd')
    c.box(1, 8, 46, 24, 'K', 'l').h_line(2, 45, 20, 'm').h_line(2, 45, 21, 'K').rect(2, 22, 45, 23, 'd')
    for k, x in enumerate((4, 12, 20)):
        t.cup(c, x, 13)
        c.rect(x + 1, 19, x + 4, 19, '*')
    return c.art(31, 3, ['     KKK    ', '    K   K   ', '    KKKKK   ', '   KgggGGK  ', 'KK KgggGGGK ', ' KKgg*gGGGK ', '  Kg*ggGGGK ', '  Kg*ggGGGK ', '  KgggGGGGK ', '  KKKKKKKKK '])


def gold_ball():
    """a ball of gold under a glass bell on a pillar, two wide and three high; palette fit"""
    c = Canvas(32, 48, FIT)
    c.box(4, 28, 27, 45, 'K', 'w').v_line(5, 29, 44, '*').v_line(26, 29, 44, 'v').box(2, 25, 29, 30, 'K', 'r').h_line(3, 28, 26, '*').h_line(3, 28, 29, 'R').box(2, 42, 29, 46, 'K', 'r').h_line(3, 28, 45, 'R').box(10, 34, 21, 38, 'Y', 'y').h_line(12, 19, 36, 'd')
    bell = lambda g: (lambda x, y: y <= 25 - (g > 0) and abs(x - 15.5) <= 12 - g and (y >= 13 or math.hypot(x - 15.5, y - 13) <= 12 - g))
    c.fill(bell(0), 'K').fill(bell(1), 'w')
    ball = lambda r: (lambda x, y: math.hypot(x - 15.5, y - 15.5) <= r)
    c.fill(ball(8.2), 'K').fill(ball(7.2), lambda x, y: 'Y' if x + y > 34 or y > 15 and x + y > 32 else 'y')
    c.h_line(9, 13, 15, 'K').h_line(18, 22, 15, 'K').h_line(9, 13, 16, 'K').h_line(18, 22, 16, 'K').fill(ball(2.9), 'K').fill(ball(1.6), '*').rect(11, 10, 13, 11, '*')
    return c.rect(6, 12, 6, 21, '*').rect(7, 8, 8, 10, '*').rect(14, 0, 17, 1, 'K').dot(15, 1, 'g')


def lamp(lit):
    """a lamp that hangs in the hall, lit or out, one wide and two high, over the way"""
    c = Canvas(16, 32, FIT)
    c.v_line(7, 0, 12, 'K').v_line(8, 0, 12, 'G')
    a, b, e = ('*', 'y', 'Y') if lit else ('G', 'G', 'd')
    return c.art(1, 11, ['     KKKK     ', '    KgggGK    ', '   KgGGGGGK   ', '  KKKKKKKKKK  ', ' KaaaabbbbbeK ', ' KaaabbbbbbeK ', ' KaabbbbbbeeK ', '  KabbbbbeeK  ', '   KbbbeeeK   ', '    KKKKKK    '], {'a': a, 'b': b, 'e': e})


def pool():
    """the light a lamp throws on black marble, three wide and two high, on the floor"""
    c = Canvas(48, 32, ROOM)
    d = lambda x, y: ((x - 23.5) / 23) ** 2 + ((y - 15.5) / 14.5) ** 2
    return c.fill(lambda x, y: d(x, y) <= 1, 'b').fill(lambda x, y: d(x, y) <= .62, 'l')


def make(general):
    del general
    r = t.Rooms('gTileset_KalosOffice', BANKS)
    r.look('office', 'office', 'W', '.', office_top, office_low, office_floor, names=('pale office wall', 'grey carpet tiles'), joins='rou')
    r.look('press', 'press', 'Y', 'c', press_top, press_low, press_floor, names=('striped paper over boards', 'green lino'))
    r.look('black', 'black', 'B', 'b', black_top, black_low, black_floor, names=('black marble wall', 'black marble floor'))
    r.look('studio', 'studio', 'V', 'v', studio_top, studio_low, planks, names=('padded wall', 'boards'))
    r.partition('I', 'office')
    r.rug('o', 'court for single battles', 'single court', 'fit', FIT, court('R', 'u'), {'R': 'u'})
    r.rug('u', 'court for double battles', 'double court', 'sky', FIT, court('R', 'u'), {'R': 'u'})
    for bank, look, name in (('fit', 'office', 'mat'), ('fit', 'press', 'press mat'), ('dark', 'black', 'black mat'), ('fit', 'studio', 'studio mat')):
        r.mat(bank, look, name)
    r.plants(['office', 'press', 'studio'])
    for up, name in ((True, 'stairs up'), (False, 'stairs down')):
        r.stairs('fit', ['office', 'press'], name, up)
        r.stairs('dark', ['black'], 'black ' + name, up)
    r.lift('fit', ['office', 'press'])
    r.drawn('desk with a computer', desk('desk'), 'fit', FREE, ['office', 'press'])
    r.drawn('tidy desk', desk('tidy'), 'fit', FREE, ['office'])
    r.drawn('office chair', office_chair(), 'fit', ('open',), ['office', 'press', 'studio'], solid=[[0]], shade=False)
    r.drawn("ALEXA's desk", alexa(), 'fit', FREE3, ['press'], solid=[[0] * 4, [1] * 4, [1] * 4], over=(0,))
    r.drawn('filing cabinets', filing(), 'fit', AGAINST, ['office', 'press'])
    r.drawn('water cooler', cooler(), 'fit', LOW, ['office', 'press'])
    r.drawn('copying machine', copier(), 'fit', LOW, ['office', 'press'])
    r.drawn('shelf of binders', binders(), 'gear', AGAINST, ['office', 'press'])
    r.drawn('noticeboard', noticeboard(), 'gear', WALL, ['office', 'press'])
    r.drawn('window', window(), 'fit', WALL, ['office', 'press'])
    r.drawn('clock', clock(), 'fit', ('top',), ['office', 'press', 'black'], solid=[[1]])
    r.drawn('framed front page', front_page(), 'fit', WALL, ['press'])
    r.drawn('bundles of newspapers', bundles(), 'fit', FREE, ['press'])
    r.drawn('reception desk', reception(), 'fit', ('floor', 'open'), ['office', 'press'], solid=[[1, 0, 0, 0, 0], [1] * 5], behaviour={(x, 1): COUNTER for x in (1, 2, 3)})
    r.drawn('black reception desk', reception(), 'dark', ('floor', 'open'), ['black'], solid=[[1, 0, 0, 0, 0], [1] * 5], behaviour={(x, 1): COUNTER for x in (1, 2, 3)})
    r.drawn('sofa', t.sofa(3), 'fit', FREE, ['office', 'press'])
    r.drawn('low table', t.low_table(), 'fit', ('open',), ['office', 'press'])
    r.drawn('stage with a painted sky', stage(), 'sky', ('top', 'low', 'floor', 'open', 'open'), ['studio'])
    r.drawn('studio camera', camera(), 'fit', FREE3, ['studio'], solid=[[0, 0], [1, 1], [1, 1]], over=(0,))
    r.drawn('spotlight', spotlight(), 'fit', FREE3, ['studio'], solid=[[0], [0], [1]], over=(0, 1))
    r.drawn('table of screens', monitors(), 'fit', AGAINST, ['studio'])
    r.drawn('scoreboard', scoreboard(), 'fit', AGAINST, ['office'])
    r.drawn('ring', ball_ring(), 'fit', ('open',) * 4, ['single court', 'double court'], solid=[[0] * 4] * 4, shade=False)
    r.drawn('bench', stands(), 'fit', ('open',), ['office'], near=True)
    r.drawn('shelf of coffee', samples(), 'gear', AGAINST, ['office'])
    r.drawn('sacks of coffee', sacks(), 'fit', FREE, ['office'])
    r.drawn('table of coffee samples', tasting(), 'fit', FREE, ['office'])
    r.drawn('gold ball under glass', gold_ball(), 'fit', FREE3, ['office'], solid=[[0, 0], [1, 1], [1, 1]], over=(0,))
    r.drawn('black desk', desk('desk'), 'dark', FREE, ['black'])
    r.drawn('black sofa', t.sofa(3), 'dark', FREE, ['black'])
    r.drawn('black window', window(), 'dark', WALL, ['black'])
    r.drawn('light on the floor', pool(), 'black', FREE, ['black'], solid=[[0] * 3] * 2, shade=False)
    r.drawn('lamp, lit', lamp(True), 'dark', FREE, ['black'], solid=[[0], [0]], over=(0, 1))
    r.drawn('lamp, out', lamp(False), 'dark', FREE, ['black'], solid=[[0], [0]], over=(0, 1))
    return r.s, ('The offices of Kalos: plain offices, the newspaper, the video studio, the Battle Institute and the black office. '
        'Looks: W . the office; Y c the newspaper; B b the black office; V v the studio (never S: the kit reads S as stairs). '
        'I is a partition. '
        'Courts on the office floor: o blue (single), u red (double). '
        'The office chair goes one row above its desk. '
        "The person at a reception desk stands on the stamp's upper row. "
        'Stairs are walked into (0x60) and want a door name in the plan. '
        '"lamp, lit" and "lamp, out" are one lamp in two states.')
