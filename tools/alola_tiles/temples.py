"""The four old halls of the island guardians, their tikis and tables; the great altar of sun and moon and the temples in the lakes."""
import math

from canvas import Canvas

_STONE = '2c2c40 f0ecdc d0ccc0 aca8a4 84828c 5c5c70 %s %s %s fff0a0 ffb040 e85838 ffffff a86c44 744430'
TRIMS = {'yellow': 'fff08c f4c430 b8862c', 'pink': 'ffc4dc f0709c b04074', 'red': 'ff9c80 dc4438 902c38', 'purple': 'd8b8fc 9868dc 643c98'}
TAPU = {k: (_STONE % tuple(v.split())).split() for k, v in TRIMS.items()}
T = dict(zip('Kabcde123yoO*tT', range(1, 16)))
SKY = '2c3458 ffffff eceef4 d0d6e4 acb4cc 808cac 40609c a8ecf8 50bce4 2c80c0 fff4a8 f8cc48 c88c30 c8b8f4 8874cc'.split()
A = dict(zip('K*abcdegGByoOmM', range(1, 16)))

MASK = [                       # the left half of a carved face: a crest, a heavy brow over slanting eyes, a long nose, a mouth with teeth
    '.....KK..K', '....K1K.K1', '.KK.K1KKK1', 'K11KK12K12', 'K122K12212', '.K12222212', 'KK33222212', 'K133332212',
    'K12KK33212', 'K12K**K212', 'K122KK2212', '.K12222112', '.K13333K12', '.K1KKKKK33', '..K2K*K*K*', '...KKKKKKK']
STEPS_BAND = ['333KK333', '33K12K33', '3K1122K3', 'K112222K', 'KKKKKKKK', 'eeeeeeee']


def course(x, y, light='b', mid='c', joint='d'):
    """great blocks laid without mortar, eight high"""
    k = y // 8 % 2
    if y % 8 == 7 or (x + 8 * k) % 16 == 15:
        return joint
    return light if y % 8 == 0 or (x + 8 * k) % 16 == 0 else mid


def hall():
    """the front of a guardian's hall, seven wide and six high: steps of stone rising to a carved face, a band in the island's colour"""
    c = Canvas(112, 96, T)
    for x0, y0, x1, y1 in ((8, 40, 103, 90), (16, 24, 95, 41), (32, 10, 79, 25)):
        c.box(x0, y0, x1, y1, 'K').fill(lambda x, y: x0 < x < x1 and y0 < y < y1, lambda x, y: course(x, y, *('c', 'd', 'e') if x > x1 - 8 else ()), (x0, y0, x1, y1))
        c.rect(x0 - 2, y0 - 3, x1 + 2, y0 + 1, 'b').h_line(x0 - 2, x1 + 2, y0 - 3, 'K').h_line(x0 - 1, x1 + 1, y0 - 2, 'a').h_line(x0 - 1, x1 + 1, y0 + 1, 'K')
        c.v_line(x0 - 2, y0 - 2, y0 + 1, 'K').v_line(x1 + 2, y0 - 2, y0 + 1, 'K')
    for x in range(12, 100, 8):                              # the painted band over the hall
        c.art(x, 44, STEPS_BAND)
    c.h_line(9, 102, 43, 'K').h_line(9, 102, 50, 'e')
    c.rect(44, 9, 67, 40, 'K')
    for k in range(2):                                       # the face
        c.art(45, 12 + 0 * k, [r.replace('.', ' ') for r in MASK]) if not k else None
    half = c.px[12:28, 45:55].copy()
    c.px[12:28, 55:65] = half[:, ::-1]
    c.rect(46, 29, 63, 38, 'c').h_line(46, 63, 29, 'b')
    for x in range(47, 63, 5):
        c.box(x, 31, x + 3, 36, 'K', '2').dot(x + 1, 32, '1')
    for x in (24, 40, 64, 80):                               # four posts, each a row of carved rings
        c.box(x - 1, 51, x + 8, 90, 'K', 'b').v_line(x, 52, 89, 'a').v_line(x + 6, 52, 89, 'c').v_line(x + 7, 52, 89, 'd')
        for y in (55, 71):
            c.box(x - 1, y, x + 8, y + 4, 'K', '2').h_line(x, x + 5, y + 1, '1').v_line(x + 7, y + 1, y + 3, '3')
        c.art(x, 61, ['  KK KK ', '  K* K* ', '   KK   ', ' K**K*K ', '  KKKK  '])
    c.box(48, 56, 63, 95, 'K', 'e').rect(49, 58, 62, 95, 'K')  # the way in
    c.h_line(49, 62, 57, 'd').v_line(49, 58, 90, 'e').v_line(62, 58, 90, 'e')
    for k, y in enumerate(range(89, 96, 3)):                 # low steps along the front
        c.rect(6 - 2 * k, y, 47, y + 2, 'b').rect(64, y, 105 + 2 * k, y + 2, 'b').h_line(6 - 2 * k, 47, y, 'a').h_line(64, 105 + 2 * k, y, 'a')
        c.h_line(6 - 2 * k, 47, y + 2, 'd').h_line(64, 105 + 2 * k, y + 2, 'd').dot(5 - 2 * k, y, 'K').rect(5 - 2 * k, y, 5 - 2 * k, y + 2, 'K').rect(106 + 2 * k, y, 106 + 2 * k, y + 2, 'K')
        c.rect(48, y, 63, y + 2, 'd' if k else 'e').h_line(48, 63, y, 'c' if k else 'd')
    return c


def stone_slab():
    """the door while the hall is shut: a slab with the face scratched into it, one wide and two high; stands over the way in"""
    c = Canvas(16, 32, T)
    c.box(0, 0, 15, 31, 'K', 'c').h_line(1, 14, 1, 'a').v_line(1, 1, 30, 'b').v_line(14, 2, 30, 'd').h_line(1, 14, 30, 'e')
    c.box(3, 6, 12, 20, 'e', '2').h_line(4, 11, 7, '1').rect(5, 10, 6, 12, 'K').rect(9, 10, 10, 12, 'K').box(5, 15, 10, 18, 'K', '*').v_line(7, 15, 18, 'K')
    return c.h_line(4, 11, 24, 'e').h_line(4, 11, 25, 'a')


TIKI = [
    '   KKKKKKKKKK   ', '  Kaabb22bbccK  ', '  Kab222222cdK  ', '  K1112222333K  ', '  KKKKKKKKKKKK  ', ' Kabbbbbbbbccdk ', ' KabKKKbbKKKcdK ', ' KaK***KK***KdK ', ' KaK*KKKK*KKKdK ', ' KabKKKbbKKKcdK ',
    ' KabbbbKKbbccdK ', ' KaKKKKKKKKKKdK ', ' KaK*K**K**KKdK ', ' KaKKKKKKKKKKdK ', ' KaK*K**K**KKdK ', ' KabKKKKKKKKcdK ', '  KKbbbbbcccKK  ', ' K11KKKKKKKK33K ', ' K122222222233K ', '  KKKKKKKKKKKK  ',
    '  KabbbbbbccdK  ', '  KaKKbbbKKcdK  ', '  KabbKKKbbcdK  ', '  KabbbbbbccdK  ', '  KabbbKbbccdK  ', ' KKaabbKKbbcdKK ', ' KabbccKKabccdK ', 'KKKKKKKKKKKKKKKK', 'KaaaaaaaaaaaabdK', 'KbbbbbbbbbbbbcdK', 'KddddddddddddddK', ' KKKKKKKKKKKKKK ']


def tiki():
    """a squat carved guard of stone, one wide and two high"""
    return Canvas(16, 32, T).art(0, 0, [r.replace('k', 'K') for r in TIKI])


def offering():
    """a table of dark wood with horns at its ends, the colours of the island hung over it, a bowl of fruit; three wide and two high"""
    c = Canvas(48, 32, T)
    c.box(3, 14, 44, 20, 'K', 't').h_line(4, 43, 15, 'o').h_line(4, 43, 19, 'T')
    for x in (6, 36):
        c.box(x, 20, x + 5, 31, 'K', 't').v_line(x + 4, 21, 30, 'T').h_line(x + 1, x + 4, 25, 'T')
    c.rect(12, 21, 35, 27, 'T').h_line(12, 35, 27, 'K')
    for k in range(9):                                       # horns
        for x, s in ((4, 1), (43, -1)):
            a = x - s * round(3 * math.sin(k / 8 * math.pi))
            c.dot(a, 13 - k, 't').dot(a - s, 13 - k, 'K').dot(a + s, 13 - k, 'T' if k < 7 else 'K')
    c.box(17, 14, 30, 27, 'K', '2').v_line(18, 15, 26, '1').v_line(29, 15, 26, '3').box(21, 18, 26, 23, '3', '1').rect(23, 20, 24, 21, '3')
    c.box(17, 10, 30, 14, 'K', 'b').h_line(18, 29, 11, 'a').rect(18, 13, 29, 13, 'd')
    for x, v in ((18, 'O'), (22, 'y'), (26, 'o')):
        c.box(x, 6, x + 4, 10, 'K', v).dot(x + 1, 7, '*')
    return c


def roots():
    """roots that have crept over the ground, blossoms on them, three wide and two high: Akala's sign (TRIMS pink)"""
    c = Canvas(48, 32, T)
    for start, bends in (((1, 9), ((9, 13), (18, 12), (27, 17), (38, 15), (46, 20))), ((18, 12), ((23, 6), (32, 5), (40, 8))), ((27, 17), ((24, 24), (15, 27), (7, 25))), ((38, 15), ((37, 23), (42, 28)))):
        x0, y0 = start
        for n, (x1, y1) in enumerate(bends):
            for k in range(41):
                x, y = x0 + (x1 - x0) * k / 40, y0 + (y1 - y0) * k / 40 + math.sin(k / 40 * math.pi) * 1.2
                w = max(1, 3 - n)
                for j in range(-1, w + 1):
                    c.dot(round(x), round(y) + j, 'K' if j in (-1, w) else 't' if j == 0 else 'T') if not (j in (-1, w) and c.px[min(31, max(0, round(y) + j)), min(47, max(0, round(x)))]) else None
            x0, y0 = x1, y1
    flower = [' 11K ', '1221 ', '12y21', ' 1221', '  33 ']
    for x, y in ((6, 8), (20, 8), (33, 1), (29, 14), (41, 16), (12, 23), (36, 24)):
        c.art(x, y, flower)
    return c


def petals():
    """yellow blossoms strewn before a hall, three wide and one high: Melemele's sign (TRIMS yellow); walked over"""
    c = Canvas(48, 16, T)
    big = [' 1 1 ', '12o21', ' o*o ', '12o23', ' 3 3 ']
    for x, y in ((3, 2), (15, 8), (24, 1), (35, 7), (42, 1)):
        c.art(x, y, big)
    for x, y in ((10, 3), (9, 11), (22, 9), (31, 4), (30, 13), (41, 13), (1, 12), (20, 4), (46, 10)):
        c.dot(x, y, '1').dot(x + 1, y, '2').dot(x + 1, y + 1, '3')
    return c


def wet_stone():
    """water standing in the hollows of old stones, two wide and one high: Poni's sign (the bank 'sea'); walked over"""
    from joins import SEAS
    c = Canvas(32, 16, SEAS)
    for cx, cy, a, b in ((11, 8, 9.5, 5), (21, 6, 7, 4), (28, 12, 3, 2)):
        for y in range(16):
            for x in range(32):
                d = ((x - cx) / a) ** 2 + ((y - cy) / b) ** 2
                if d < 1:
                    c.dot(x, y, 'S' if d > .72 and y < cy and not c.px[y, x] else 's')
    for x, y, w in ((6, 7, 5), (14, 10, 4), (20, 5, 4), (9, 9, 2), (27, 12, 2)):
        c.h_line(x, x + w - 1, y, '*' if w > 3 else 'l')
    return c


def fire_bowl():
    """a stone bowl of fire on a post, one wide and two high"""
    c = Canvas(16, 32, T)
    c.box(5, 18, 10, 28, 'K', 'c').v_line(6, 19, 27, 'b').v_line(9, 19, 27, 'd').box(3, 27, 12, 31, 'K', 'b').h_line(4, 11, 30, 'd')
    c.box(1, 13, 14, 18, 'K', '2').h_line(2, 13, 14, '1').h_line(3, 12, 17, '3').dot(1, 18, 0).dot(14, 18, 0)
    c.art(3, 1, ['    O     ', '   OO     ', '   OoO  O ', '  OooO  O ', ' OoooOOO  ', ' OoyooooO ', 'OooyyyooO ', 'OoyyyyyooO', 'Ooy***yyoO', 'OOoy**yoO ', ' OOooooOO ', '  OOOOOO  '])
    return c


def sky_block(x, y):
    """pale blocks with a fine joint"""
    k = y // 8 % 2
    return 'b' if y % 8 == 7 or (x + 8 * k) % 16 == 15 else '*' if y % 8 == 0 else 'a'


def terrace(x, y, near):
    """the white floor of a terrace: a coping where it ends, a band of blue and gold let into it, wide slabs with a small stone at each crossing"""
    from joins import far
    d, side = far(x, y, near, 3)
    if d < 0:
        return None
    d = int(d)
    if d < 4:
        return 'd*bc'[d]
    if d in (8, 9, 10):
        k = (x if side in ('n', 's') else y if side in ('w', 'e') else 0) % 8
        return ('O' if d == 10 else 'y') if d != 9 and k in (3, 4) or d == 9 and 2 <= k <= 5 else 'e' if d == 10 else 'd'
    u, v = min(x % 16, 15 - x % 16), min(y % 16, 15 - y % 16)
    if near == 255 and u + v < 3:
        return 'c' if u + v < 2 else 'b'
    return sky_floor(x, y)


def quay(x, y, near):
    """a lake's water where white stone stands in it: the wall in the north with its foot and foam, a dark line on the other sides; `near` tells where water is"""
    rows = []
    if not near & 1:
        rows.append('K' if y in (0, 7) else ('e' if x % 8 == 7 else 'b' if y == 1 else 'c' if y < 4 else 'd') if y < 7 else 'B' if y == 8 + (x // 3) % 2 else 'd' if y < 10 else None)
    if not near & 4:
        rows.append('K' if y == 15 else 'd' if y > 12 else None)
    for bit, d in ((8, x), (2, 15 - x)):
        if not near & bit:
            rows.append('K' if d == 0 else 'd' if d < 3 else 'B' if d == 3 and (y // 4) % 2 else None)
    got = [r for r in rows if r]
    return got[0] if got else still_water(x, y, 255)


def sky_floor(x, y):
    """wide square slabs, worn pale"""
    if y % 16 == 15 or x % 16 == 15:
        return 'b'
    return '*' if y % 16 == 0 or x % 16 == 0 or (x % 16 - y % 16) in (9, 10) and x % 16 > 11 else 'a'


def disc(c, x, y, r, kind):
    """the sun with its rays, or the crescent in a ring"""
    a, b, d = 'yoO' if kind == 'sun' else 'mMd'
    if kind == 'sun':
        for k in range(12):
            for j in range(r, r + 7):
                w = (r + 7 - j) / 3
                for q in range(-2, 3):
                    if abs(q) <= w:
                        t = k * math.pi / 6
                        c.dot(round(x + math.cos(t) * j - math.sin(t) * q), round(y + math.sin(t) * j + math.cos(t) * q), b)
    c.fill(lambda u, v: math.hypot(u - x, v - y) <= r, lambda u, v: 'K' if math.hypot(u - x, v - y) > r - 1 else d if (u - x) + (v - y) > r * .75 else b if (u - x) + (v - y) > -r * .4 else a, (x - r, y - r, x + r + 1, y + r + 1))
    if kind == 'sun':
        c.fill(lambda u, v: math.hypot(u - x, v - y) <= r * .5, lambda u, v: 'O' if math.hypot(u - x, v - y) > r * .5 - 1.2 else '*' if (u - x) + (v - y) < 0 else 'y', (x - r, y - r, x + r + 1, y + r + 1))
    else:
        c.fill(lambda u, v: math.hypot(u - x - r * .25, v - y + r * .2) <= r * .66, 'K', (x - r, y - r, x + r + 1, y + r + 1))
        for u, v in ((3, -5), (6, 2), (0, 1)):
            c.dot(x + u, y + v, '*')
    return c


def back_wall(kind='sun'):
    """the wall behind the altar with the great disc on it, nine wide and seven high"""
    c = Canvas(144, 112, A)
    for x0, y0, x1, y1 in ((0, 56, 143, 111), (24, 28, 119, 111), (44, 8, 99, 111)):
        c.fill(lambda x, y: x0 <= x <= x1 and y0 <= y <= y1, lambda x, y: 'c' if x > x1 - 6 else sky_block(x, y), (x0, y0, x1, y1)).box(x0, y0, x1, y1, 'K')
        c.rect(x0 + 1, y0 + 1, x1 - 1, y0 + 2, '*').h_line(x0 + 1, x1 - 1, y0 + 3, 'c').h_line(x0 + 1, x1 - 1, y0 + 4, 'd')
        c.v_line(x0 + 4, y0 + 8, 104, 'G').v_line(x0 + 5, y0 + 8, 104, 'g').v_line(x1 - 8, y0 + 8, 104, 'G').v_line(x1 - 9, y0 + 8, 104, 'g')   # lines of blue light
    c.fill(lambda x, y: math.hypot(x - 71.5, y - 48) < 31, lambda x, y: 'K' if math.hypot(x - 71.5, y - 48) > 30 else '*' if math.hypot(x - 71.5, y - 48) > 28 and x + y < 119 else 'c' if math.hypot(x - 71.5, y - 48) > 28 else 'B' if math.hypot(x - 71.5, y - 48) > 26.5 else 'e', (38, 14, 106, 82))
    disc(c, 72, 48, 18, kind)
    for x in (56, 64, 78, 86):
        c.v_line(x, 80, 106, 'G').v_line(x + 1, 80, 106, 'g')
    return c.rect(0, 106, 143, 110, 'd').h_line(0, 143, 106, 'K').h_line(1, 142, 107, 'b').h_line(0, 143, 111, 'K')


def stand(kind='sun'):
    """a waist-high stand where a flute is played, one wide and two high; its top shows the sun or the moon"""
    c = Canvas(16, 32, A)
    c.box(4, 14, 11, 28, 'K', 'a').v_line(5, 15, 27, '*').v_line(10, 15, 27, 'c').v_line(7, 17, 26, 'G').v_line(8, 17, 26, 'g')
    c.box(2, 27, 13, 31, 'K', 'b').h_line(3, 12, 28, '*').h_line(3, 12, 30, 'd')
    c.box(1, 4, 14, 14, 'K', 'e').h_line(2, 13, 5, 'c').box(1, 11, 14, 14, 'K', 'b')
    a, b, d = 'yoO' if kind == 'sun' else 'mMe'
    c.fill(lambda x, y: math.hypot(x - 7.5, (y - 8) * 1.4) < 4, lambda x, y: a if x + y < 15 else b, (2, 4, 13, 12))
    if kind != 'sun':
        c.rect(8, 6, 11, 8, 'e')
    return c


def beast(kind='sun'):
    """a seated beast of pale stone on a block, looking ahead: a mane of rays, or folded wings; two wide and three high"""
    c = Canvas(32, 48, A)
    c.box(2, 36, 29, 47, 'K', 'b').rect(3, 37, 28, 38, '*').h_line(3, 28, 40, 'c').v_line(27, 38, 46, 'd').h_line(3, 28, 46, 'd').h_line(6, 24, 43, 'G').h_line(6, 24, 44, 'g')
    a, b, d = 'yoO' if kind == 'sun' else 'mMe'
    if kind == 'sun':
        c.fill(lambda x, y: math.hypot((x - 15.5) / 10.5, (y - 30) / 10) < 1 and y < 37, lambda x, y: 'c' if x > 21 else 'a', (4, 18, 27, 36))
        for x, v in ((9, 'a'), (18, 'b')):                   # two forelegs
            c.box(x, 26, x + 4, 36, 'd', v).h_line(x + 1, x + 3, 26, v).h_line(x, x + 4, 36, 'K')

        def mane(x, y):
            t = math.atan2(y - 13, x - 15.5)
            return math.hypot(x - 15.5, y - 13) < 11.6 + 1.7 * math.cos(12 * t)
        c.fill(mane, lambda x, y: d if math.cos(12 * math.atan2(y - 13, x - 15.5)) < -.55 else a if x + y < 27 else b, (1, 0, 30, 27))
        c.fill(lambda x, y: math.hypot(x - 15.5, y - 13) < 7, lambda x, y: 'K' if math.hypot(x - 15.5, y - 13) > 6 else 'a' if x < 19 else 'c', (6, 4, 25, 22))
    else:
        c.fill(lambda x, y: abs(x - 15.5) < 14 - abs(y - 20) * .45 and y > 6, lambda x, y: ('m' if x < 15 else 'M') if (x + (y if x < 15 else -y)) % 5 else 'e', (1, 6, 30, 36))
        c.fill(lambda x, y: math.hypot((x - 15.5) / 6, (y - 25) / 11) < 1, lambda x, y: 'c' if x > 18 else 'a', (8, 13, 23, 36))
        c.fill(lambda x, y: math.hypot(x - 15.5, y - 12) < 7, lambda x, y: 'K' if math.hypot(x - 15.5, y - 12) > 6 else 'a' if x < 19 else 'c', (6, 4, 25, 20))
        for x, s in ((10, 1), (21, -1)):
            c.dot(x, 5, 'a').dot(x, 4, 'a').dot(x - s, 3, 'a').dot(x, 3, 'K').dot(x - s, 2, 'K')
    for x, k in ((11, 1), (19, -1)):                       # calm eyes, a long muzzle
        c.h_line(x, x + 2, 11, 'K').h_line(x, x + 1, 12, 'B' if kind == 'sun' else 'M')
    c.rect(14, 11, 17, 17, '*').v_line(17, 11, 17, 'b').h_line(14, 17, 16, 'e').h_line(15, 16, 17, 'e').h_line(14, 17, 18, 'K')
    return c.outline('K')


def lake_temple(kind='sun'):
    """the old house in the middle of a lake: a roof of steps on six pillars, the disc over the way in; seven wide and seven high"""
    c = Canvas(112, 112, A)
    for x0, y0, x1, y1 in ((8, 34, 103, 47), (20, 22, 91, 35), (34, 11, 77, 23)):
        c.fill(lambda x, y: x0 <= x <= x1 and y0 <= y <= y1, lambda x, y: 'c' if x > x1 - 6 else sky_block(x, y), (x0, y0, x1, y1)).box(x0, y0, x1, y1, 'K').rect(x0 + 1, y0 + 1, x1 - 1, y0 + 2, '*').h_line(x0 + 1, x1 - 1, y0 + 3, 'c')
    c.rect(14, 48, 97, 99, 'e').rect(14, 48, 97, 51, 'K').h_line(14, 97, 52, 'd')
    c.fill(lambda x, y: 14 <= x <= 97 and 52 <= y <= 97, lambda x, y: 'K' if y % 8 == 7 or (x + 8 * (y // 8 % 2)) % 16 == 15 else 'e', (14, 53, 97, 97))
    for x in (10, 26, 40, 64, 78, 94):
        c.box(x, 47, x + 8, 100, 'K', 'a').v_line(x + 1, 48, 99, '*').v_line(x + 6, 48, 99, 'c').v_line(x + 7, 48, 99, 'd').rect(x, 47, x + 8, 51, 'b').box(x, 47, x + 8, 51, 'K').h_line(x + 1, x + 7, 48, '*').rect(x + 1, 95, x + 7, 98, 'b').h_line(x, x + 8, 94, 'K')
        c.v_line(x + 4, 55, 91, 'G')
    c.box(48, 62, 63, 111, 'K').rect(49, 63, 62, 103, 'K').h_line(48, 63, 61, 'c').h_line(48, 63, 60, 'K')
    disc(c, 56, 30, 10, kind)
    for k, y in enumerate(range(99, 111, 4)):
        c.rect(6 - k * 3, y, 105 + k * 3, y + 3, 'a').h_line(6 - k * 3, 105 + k * 3, y, '*').h_line(6 - k * 3, 105 + k * 3, y + 2, 'b').h_line(6 - k * 3, 105 + k * 3, y + 3, 'd').rect(5 - k * 3, y, 5 - k * 3, y + 3, 'K').rect(106 + k * 3, y, 106 + k * 3, y + 3, 'K')
    return c.h_line(0, 111, 111, 'K')


def still_water(x, y, near):
    """a dark still lake under a low bank"""
    from joins import far, RIM
    d, side = far(x, y, near, 11)
    d -= RIM[(x if side in ('n', 's') else y if side in ('w', 'e') else x + y) % 16] * .5
    if d < 0:
        return None
    if d < 1:
        return 'K'
    if side in ('n', 'nw', 'ne') and d < 5:
        return 'd' if d < 4 else 'K'
    if d < 3 and side not in ('n', 'nw', 'ne'):
        return 'B' if d >= 2 and (x + y) % 9 < 5 else 'd'
    x, y = x % 16, y % 16
    return 'B' if (y == 3 and 1 < x < 11) or (y == 11 and 10 < x < 15) else 'd' if y == 4 and 4 < x < 8 else 'e'


def pool(x, y, near):
    """a clear pool in a kerb of white stone"""
    from grounds import depth
    d, side = depth(x, y, near)
    if d < 3:
        return 'K' if d == 0 else '*' if d == 1 else 'b'
    if d == 3:
        return 'K'
    if d < 7 and side in ('n', 'w', 'nw', 'ne'):
        return 'B'
    x, y = x % 16, y % 16
    return 'g' if (y == 5 and 2 < x < 8) or (y == 12 and 9 < x < 14) else '*' if (y == 5 and x == 2) else 'G'


def white_wall(x, y, near):
    """the wall of a white platform: a coping, blocks, a line of blue light"""
    if not near & 8 and x == 0 or not near & 2 and x == 15:
        return 'K'
    if not near & 1 and y < 6:
        return 'K' if y in (0, 5) else '*' if y < 3 else 'a' if y == 3 else 'c'
    if not near & 4 and y > 10:
        return 'K' if y in (11, 15) else 'g' if y == 12 else 'G' if y == 13 else 'e'
    return 'd' if y % 8 == 7 or (x + 8 * (y // 8 % 2)) % 16 == 15 else 'b' if y % 8 == 0 else 'c'
