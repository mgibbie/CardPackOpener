"""What every stadium of GALAR is built of: the lobby, the changing room and the pitch between its four stands. One drawing, one palette of
the building, and the leader's own colours: build(part, town) makes a set: part "Stadium" is the lobby with the changing room,
part "Pitch" the field with the crowd; stadium_<town>.py and pitch_<town>.py each make one (without a town: TURFFIELD's green)."""
import math

from build import Layer
from galar_inside import DOWN, LEFT, RIGHT, WAY, cut, dark, ellipse, hall, oval, polygon, rug
from grounds import letter

COUNTER = 0x80

HALL = 'K 2c2c44 * ffffff a eef0f6 b d6dae6 c b6bccc d 9096ac e 666c88 f 444a66 y f8d868 Y c89038 r e06858 R 983c48 s a0dcf0 S 4c90c8 g 70b878'
FLAG = 'K 2c2c44 * ffffff w e4e8f0 v a8aec4 V 646a88 {} y f8e078 Y c89038 k 383c58'          # a m d D: the leader's; o p P: the second colour
CROWD = 'K 34304c f f8d0a8 F d09070 n 8c5840 h 54384c y f0cc70 w f4f4fa v b0b4cc M {} D {} p {} P {} s 868cac S 5c6284 X 3e4264'
TURF = 'l {} t {} d {} D {} w {} W {} K 2c2c44 r e06858 R 983c48 * ffffff v c8ccdc V 8c92ac c 6c7290 e 4a5070 x 34385a'

EMBLEMS = {                                    # 14 x 12 on the light disc
    'leaf': ['          DDD ', '       DDDmmD ', '     DDmmmmaD ', '    DmmmmmaDD ', '   DmmmmmadmD ', '  DmmmmmadmmD ', '  DmmmmadmmD  ', '  DmmmadmmmD  ', '  DmmadmmmD   ', '   DadmmDD    ', '   DDDDD      ', '  DD          '],
    'wave': ['     DDDDD    ', '   DDmmmmmD   ', '  DmmmaaammD  ', '  DmmaDDDamD  ', ' DmmaD   DDD  ', ' DmmaD     D  ', ' DmmmaDDDDD  D', ' DmmmmaaaaaDDD', 'DmmmmmmmmmmaaD', 'DdmmdddmmmmmmD', 'DdddddddddmddD', ' DDDDDDDDDDDD '],
    'flame': ['      D       ', '      DD      ', '     DmmD  D  ', '    DmmmD DD  ', '  D DmmmmDmD  ', '  DDmmamDmmD  ', ' DmDmaaammmmD ', ' DmmmaaaammmD ', ' DmmaayyaammD ', ' DmmayyyyammD ', '  DmaayyaamD  ', '   DDDDDDDD   '],
    'fist': ['   DDDDDDDD   ', '  DmmDmmDmmD  ', ' DaamDamDamDD ', ' DaamDamDamDmD', ' DmmmDmmDmmDmD', ' DDDDDDDDDDDmD', ' DppppppppppmD', ' DpKKppppKKppD', ' DpKoKppKoKppD', '  DppppppppPD ', '  DpPpPpPpPD  ', '   DDDDDDDD   '],
    'fairy': [' DDD      DDD ', 'DaaaD    DaaaD', 'DammmD  DmmmaD', 'DammmmDDmmmmaD', ' DmyymDDmyymD ', '  DmmmDDmmmD  ', '   DDDDDDDD   ', '  DppDDDDppD  ', ' DpoopDDpoopD ', ' DpoopDDpoopD ', '  DppD  DppD  ', '   DD    DD   '],
    'ice': ['      DD      ', '  D  DmmD  D  ', '  DD DmmD DD  ', '   DDDmmDDD   ', 'DD  DDmmDD  DD', 'DmDDDmaamDDDmD', 'DmDDDmaamDDDmD', 'DD  DDmmDD  DD', '   DDDmmDDD   ', '  DD DmmD DD  ', '  D  DmmD  D  ', '      DD      '],
    'crown': ['      DD      ', '     DyyD     ', ' DD   DD   DD ', 'DyyD DaaD DyyD', ' DD  DaaD  DD ', ' DmD DaaD DmD ', ' DmmDammmDmmD ', ' DmmmammmmmmD ', ' DmpmmoommpmD ', ' DmmmmoommmmD ', ' DyyyyyyyyyyD ', ' DDDDDDDDDDDD '],
    'dragon': [' D         D  ', ' DD       DD  ', ' DmDDDDDDDmD  ', '  DmmmmmmmD   ', ' DmmammmammD  ', ' DmDyymyyDmD  ', ' DmDDymyDDmD  ', '  DmmmmmmmD   ', '   DmamamD    ', '   DmmmmmD    ', '    D*D*D     ', '     DDD      '],
}

PEOPLE = [                                     # hair, face, shirt, its shade
    'hfMD', 'yfMD', 'nfpP', 'hnMD', 'wfpP', 'nfMD', 'hfwv', 'MfMD', 'yfpP', 'nnMD',
]
CALM = ['hfMD', 'nfMD', 'hnMD', 'hfpP', 'nfMD', 'hfMD', 'hnpP', 'nfMD', 'hfMD', 'nnMD']       # seen from the side they are many: fewer colours
FRONT = ['..hhhh..', '.hhhhhh.', '.hffffh.', '.fKffKf.', '..ffff..', '.mmmmmm.', 'mmmmmmmm', 'mdmmmmdm']
HANDS = ['f.hhhh.f', 'mhhhhhhm', 'mhffffhm', 'mfKffKfm', '.mfFFfm.', '.mmmmmm.', '.mmmmmm.', '.dmmmmd.']
SIDE = ['..hhhh..', '.hhhhhh.', '.hhhfff.', '.hhffKf.', '..hfff..', '.mmmmm..', 'mmmmmmf.', 'mmmmmd..']
BACK = ['..hhhh..', '.hhhhhh.', '.hhhhhh.', '.hhhhhh.', '..hhhh..', '.mmmmmm.', 'mmmmmmmm', 'mdmmmmdm']


def crowd(s, look, tile, up=()):
    """sixteen by sixteen: two people behind, two in front half a place further on; the one who sits across the joint is always the same"""
    c = s.paper(1, 1, 'crowd')
    c.fill(lambda x, y: True, lambda x, y: 'X' if y % 8 == 7 else 'S')
    n = tile * 3
    for j, (x, y) in enumerate(((0, 0), (8, 0), (4, 8), (12, 8))):
        people = CALM if look is SIDE else PEOPLE
        who = people[1] if j == 3 else people[(n + j * 3 + (tile > 1)) % len(people)]
        rows = HANDS if j in up and look is FRONT else look
        for v, row in enumerate(rows):
            for u, p in enumerate(row):
                if p != '.':
                    c.dot((x + u) % 16, y + v, {'h': who[0], 'f': who[1], 'm': who[2], 'd': who[3]}.get(p, p) if p != 'F' else 'F')
    return c


def flipped(s, c):
    d = s.paper(c.w // 16, c.h // 16, c.bank)
    d.px[:] = c.px[:, ::-1]
    return d


def emblem(s, c, x, y, kind, disc='*'):
    """the town's own sign on a disc of 18: x, y is its corner"""
    c.fill(oval(x + 8.5, y + 8.5, 9.3, 9.3), 'K').fill(oval(x + 8.5, y + 8.5, 8.3, 8.3), 'y').fill(oval(x + 8.5, y + 8.5, 7.4, 7.4), disc)
    return c.art(x + 2, y + 3, EMBLEMS[kind])


# ---------------------------------------------------------------- the lobby and the changing room

def wall_top(x, y):
    if y < 6:
        return 'K' if y == 0 else 'e' if y < 3 else 'f' if y < 5 else 'K'
    return 'c' if y == 6 else 'b' if x == 15 else 'a'


def wall_mid(x, y):
    return 'b' if x == 15 else '*' if x == 0 else 'a'


def tiles(x, y):
    """large polished slabs, two shades that meet on the slant"""
    if x == 15 or y == 15:
        return 'c'
    return 'a' if x == 0 or y == 0 or x + y in (18, 19) and 5 < x < 13 else 'b'


def frame(c, x0, x1, y0, y1):
    """a steel door frame"""
    return c.box(x0, y0, x1, y1, 'K', 'd').v_line(x0 + 1, y0 + 1, y1, 'b').h_line(x0 + 1, x1 - 1, y0 + 1, 'b').box(x0 + 3, y0 + 3, x1 - 3, y1, 'K')


def pictogram(c, x, y, what):
    """a sign over a door: a shirt, a ball or an arrow"""
    c.box(x, y, x + 17, y + 13, 'K', 'S').h_line(x + 1, x + 16, y + 1, 's')
    c.art(x + 3, y + 2, {'shirt': [' **  ** ', '********', '********', ' ****** ', '  ****  ', '  ****  ', '  ****  ', '  ****  '],
                         'ball': ['  ****  ', ' ****** ', '***SS***', 'SSS**SSS', 'SSS**SSS', '***SS***', ' ****** ', '  ****  ']}[what])
    return c.art(x + 12, y + 4, ['*  ', '** ', '***', '** ', '*  '])


def changing_door(s):
    c = s.paper(3, 3, 'hall')
    frame(c, 7, 40, 14, 47)
    for x in (11, 24):
        c.rect(x, 18, x + 12, 47, 's').rect(x + 1, 18, x + 3, 47, '*').v_line(x + 6, 18, 47, '*').h_line(x, x + 12, 33, 'S').h_line(x, x + 12, 34, 'S')
    return pictogram(c.v_line(23, 18, 47, 'K').rect(21, 36, 22, 40, 'e').rect(25, 36, 26, 40, 'e'), 15, 1, 'shirt')


def pitch_door(s):
    """open, and at its end the field in the light; the town's carpet goes on through it"""
    c = s.paper(3, 3, 'hall')
    frame(c, 3, 44, 14, 47).fill(lambda x, y: 7 <= x <= 40 and 18 <= y, 'f')
    c.fill(lambda x, y: 18 <= y and abs(x - 23.5) < 16 - (47 - y) * .28, 'e').fill(lambda x, y: 20 <= y < 37 and abs(x - 23.5) < 10, '*').fill(lambda x, y: 30 <= y < 37 and abs(x - 23.5) < 10, 'g')
    c.fill(lambda x, y: 37 <= y and abs(x - 23.5) < 7 + (y - 37) * .7, 'a').fill(lambda x, y: 37 <= y and 7 + (y - 37) * .7 <= abs(x - 23.5) < 9.5 + (y - 37) * .75, 'd')
    c.fill(lambda x, y: 24 <= y < 30 and abs(x - 23.5) < 10, lambda x, y: 'c' if (x + y // 2) % 3 else 'e').h_line(14, 33, 33, '*').v_line(23, 30, 36, '*').v_line(24, 30, 36, '*')
    way_ = s.paper(3, 3, 'flag').fill(lambda x, y: 16 <= x < 32 and 40 <= y, lambda x, y: 'y' if x in (17, 30) else 'D' if x in (16, 31) else 'm' if (x + y) % 8 else 'd')
    return cut(way_, pictogram(c, 15, 1, 'ball'))


def desk(s, kind):
    """the round desk, six wide and four high: people stand behind its near side, screens on it, the town's sign in front"""
    c = s.paper(6, 4, 'flag')
    outer, inner = oval(47.5, 26, 46.8, 23), oval(47.5, 28, 29, 11)
    c.fill(lambda x, y: outer(x, y) or 26 <= y <= 50 and outer(x, y - 12) or 26 <= y < 38 and abs(x - 47.5) < 46.8, 'K')
    c.fill(lambda x, y: (outer(x, y - 11) and y > 27 or 26 <= y < 37 and abs(x - 47.5) < 45.8), lambda x, y: 'k' if y > 53 + 0 * x or not outer(x, y - 8) and y > 34 else 'd' if x % 12 == 11 else 'a' if x % 12 == 0 else 'm')
    c.fill(oval(47.5, 26, 45.8, 22), 'w').fill(oval(47.5, 25.8, 43.6, 20.6), '*').fill(oval(47.5, 28, 31, 12.4), 'v').fill(inner, 'k')
    c.fill(lambda x, y: inner(x, y) and y > 21, 'V').fill(lambda x, y: inner(x, y) and y < 23 and not oval(47.5, 32, 29, 11)(x, y), 'K')
    for x in (12, 72):                                                  # a screen on each side
        c.box(x, 14, x + 12, 24, 'K', 'V').box(x + 1, 15, x + 11, 22, 'K', 'p').h_line(x + 3, x + 8, 17, '*').h_line(x + 3, x + 6, 19, 'o').rect(x + 4, 25, x + 8, 26, 'K')
    c.box(22, 38, 30, 42, 'v', 'a').h_line(24, 28, 40, 'V').box(65, 37, 71, 42, 'K', 'y').rect(67, 35, 69, 37, 'a')                       # papers, a bell
    return emblem(s, c, 39, 43, kind)


def keep(s, name, c, y, columns):
    """where the keeper of a desk stands: the upper half of the square lies under them, the lower half, the near side of the desk, over them"""
    for x in columns:
        p = [s.piece(c.px[y * 16 + b:y * 16 + b + 8, x * 16 + a:x * 16 + a + 8], c.bank) for b in (0, 8) for a in (0, 8)]
        s.things[name]['ids'][y][x] = s.metatile(p[:2] + s.under['lobby', 'open'][2:], [0, 0] + p[2:], 0)


def banner(s, kind, second=False):
    """a cloth on the wall, two wide and three high"""
    a, m, d = 'opP' if second else 'amd'
    c = s.paper(2, 3, 'flag')
    c.box(2, 7, 29, 9, 'K', 'y').rect(0, 7, 1, 9, 'K').rect(30, 7, 31, 9, 'K')
    c.fill(lambda x, y: 4 <= x <= 27 and 10 <= y <= 43 - abs(abs(x - 15.5) - 6) * .8, lambda x, y: a if x in (7, 24) else d if x > 25 or x == 4 or y == 10 else m)
    c.fill(lambda x, y: 4 <= x <= 27 and 32 <= y <= 34, a).outline('K', box=(3, 10, 28, 45))
    return emblem(s, c, 7, 13, kind)


def standing_banner(s):
    """a sponsor's cloth on a foot: only a picture, a ball and stripes; one wide and three high"""
    c = s.paper(1, 3, 'flag')
    c.box(1, 2, 14, 43, 'K', 'p').rect(2, 3, 13, 4, 'o').v_line(13, 3, 42, 'P').rect(2, 24, 13, 26, 'o').rect(2, 29, 13, 31, 'o').rect(2, 34, 13, 42, 'P').h_line(2, 13, 34, 'K')
    c.fill(oval(7.5, 13, 5.2, 5.2), 'K').fill(oval(7.5, 13, 4.2, 4.2), lambda x, y: '*' if y > 13 else 'm').h_line(4, 11, 13, 'K').rect(7, 12, 8, 14, '*')
    return c.box(0, 43, 15, 46, 'K', 'v').h_line(1, 14, 44, '*')


def poster(s, kind, n):
    """in a frame on the wall, two by two"""
    c = s.paper(2, 2, 'flag')
    c.box(3, 1, 28, 29, 'K', '*').rect(5, 3, 26, 27, 'd' if n else 'p')
    if n == 0:                                                          # somebody throws a ball
        c.fill(lambda x, y: 5 <= x <= 26 and 3 <= y <= 27 and (x + y) % 12 < 4, 'o')
        c.art(8, 5, ['      KKKK  ', '     KkkkkK ', '     KkwwkK ', 'KK    KwwK  ', 'K*KKKKmmmmK ', 'KKKmmmmmmmdK', '   KKKmmmddK', '     KmmmdK ', '     KVVVVK ', '     KVKKVVK', '    KVVK KVK', '    KVK  KVK', '    KKK  KKK'])
        return c.rect(5, 22, 26, 27, '*').h_line(7, 20, 23, 'm').h_line(7, 16, 25, 'v')
    c.fill(lambda x, y: 5 <= x <= 26 and 3 <= y <= 27 and abs(x - 15.5) < (27 - y) * .5, 'm')
    return emblem(s, c, 7, 5, kind).h_line(8, 23, 25, '*')


def bench(s):
    c = s.paper(3, 2, 'flag')
    c.box(1, 4, 46, 15, 'K', 'm').h_line(2, 45, 5, 'a').h_line(2, 45, 14, 'd').box(1, 15, 46, 23, 'K', 'm').rect(2, 16, 45, 17, 'a').h_line(2, 45, 22, 'd')
    for x in (16, 31):
        c.v_line(x, 5, 22, 'd')
    for x in (4, 40):
        c.box(x, 23, x + 3, 28, 'K', 'v')
    return c


def screen(s, kind):
    """on the lobby's wall, four wide and two high: the match of the day"""
    c = s.paper(4, 2, 'flag')
    c.box(1, 0, 62, 29, 'K', 'V').h_line(2, 61, 1, 'v').box(4, 3, 59, 25, 'K', 'k').rect(5, 4, 31, 24, 'd').rect(32, 4, 58, 24, 'P')
    c.fill(lambda x, y: 4 < x < 59 and 3 < y < 25 and abs(x - 31.5 - (13 - y) * .5) < 2, 'K')
    c.art(9, 6, EMBLEMS[kind]).art(39, 6, ['   KKKK   ', '  KyyyyK  ', ' KyyyyyyK ', ' KyKyyKyK ', ' KyyyyyyK ', '  KYYYYK  ', ' KyyyyyyK ', 'KyyYyyYyyK', 'KYK    KYK', ' K      K '])
    for x in (7, 36):
        c.box(x, 19, x + 20, 22, 'K', '*').rect(x + 1, 20, x + 13, 21, 'y')
    return c


def plant(s):
    c = s.paper(1, 2, 'hall')
    for a, b in ((3, 7), (7, 2), (12, 6), (1, 13), (14, 13)):
        polygon(c, [(6, 21), (a - 2, b), (a + 1, b - 1), (9, 21)], 'K')
    for a, b in ((3, 8), (7, 3), (12, 7), (2, 13), (13, 13)):
        polygon(c, [(7, 20), (a - 1, b), (a, b), (8, 20)], 'g')
    return c.box(3, 19, 12, 22, 'K', '*').box(4, 22, 11, 30, 'K', 'b').v_line(5, 23, 29, '*').v_line(10, 23, 29, 'd')


def drinks(s):
    """a drinks machine, two wide and three high"""
    c = s.paper(2, 3, 'hall')
    c.box(2, 3, 29, 45, 'K', 'r').h_line(3, 28, 4, '*').rect(27, 5, 28, 44, 'R').rect(3, 42, 28, 44, 'R').box(5, 8, 20, 32, 'K', '*')
    for y in (10, 18, 26):
        for i, x in enumerate((7, 11, 15)):
            c.box(x, y, x + 3, y + 5, 'K', 'Sgy'[(i + y // 8) % 3]).dot(x + 1, y + 1, '*')
    return c.box(22, 10, 26, 17, 'K', 'f').rect(23, 11, 25, 12, 's').box(5, 35, 20, 40, 'K', 'f').rect(23, 20, 25, 21, 'y').rect(23, 24, 25, 28, 'K')


def lockers(s, open_=False):
    """steel lockers up to the ceiling, two wide and three high, their feet on the floor's first row"""
    c = s.paper(2, 3, 'hall')
    for i, x in enumerate((0, 16)):
        c.box(x, 1, x + 15, 45, 'K', 'c').v_line(x + 1, 2, 44, '*').h_line(x + 1, x + 14, 2, '*').v_line(x + 14, 3, 44, 'd').rect(x + 1, 43, x + 14, 44, 'e')
        for y in (6, 8, 10):
            c.h_line(x + 4, x + 11, y, 'e')
        c.box(x + 5, 14, x + 10, 18, 'e', '*').rect(x + 11, 24, x + 12, 28, 'K').v_line(x + 11, 24, 28, 'y')
        if open_ and i:
            c.box(x + 1, 3, x + 14, 42, 'K', 'f').h_line(x + 2, x + 13, 14, 'c').h_line(x + 2, x + 13, 15, 'K').box(x + 4, 7, x + 11, 13, 'K', 'y').h_line(x + 5, x + 10, 10, 'Y')
            c.art(x + 3, 18, ['   KKKK   ', ' KKrrrrKK ', 'KrrrrrrrrK', 'KKrrrrrrKK', '  KrrrrK  ', '  KrrrrK  ', '  KrrrRK  ', '  KRRRRK  ', '   KKKK   ']).box(x + 3, 35, x + 12, 41, 'K', 'S').h_line(x + 4, x + 11, 36, 's')
    return c


DIGITS = {'1': [' KK ', 'KKK ', ' KK ', ' KK ', ' KK ', 'KKKK'], '8': [' KK ', 'K  K', ' KK ', 'K  K', 'K  K', ' KK '], '3': ['KKK ', '   K', ' KK ', '   K', '   K', 'KKK '],
          '2': ['KKK ', '   K', '  K ', ' K  ', 'K   ', 'KKKK'], '7': ['KKKK', '   K', '  K ', '  K ', ' K  ', ' K  '], '0': [' KK ', 'K  K', 'K  K', 'K  K', 'K  K', ' KK ']}


def shirt(s, number, colours='*wv'):
    """on a hook on the wall, two by two: a sports shirt with its number"""
    a, b, d = colours
    c = s.paper(2, 2, 'flag')
    c.box(3, 1, 28, 3, 'K', 'Y').rect(15, 3, 16, 6, 'K')
    body = [(11, 6), (20, 6), (29, 11), (26, 18), (23, 16), (23, 29), (8, 29), (8, 16), (5, 18), (2, 11)]
    polygon(c, body, a)
    c.fill(lambda x, y: c.get(x, y) and y > 6 and (x > 21 or y > 27), b).fill(lambda x, y: c.get(x, y) and y > 6 and (x < 8 and x + y > 21 or x > 23 and x - y < 9 and 0 or y in (25, 26)), 'm').outline('K')
    c.art(12, 6, ['KKKKKKKK', ' KddddK ', '  KKKK  '])
    for i, n in enumerate(number):
        for y, r in enumerate(DIGITS[n]):
            for x, p in enumerate(r):
                if p != ' ':
                    c.dot(16 - len(number) * 2 - (len(number) - 1) // 2 + i * 5 + x, 14 + y, 'D' if a == '*' else '*')
    return c


def low_bench(s):
    """a slatted bench with a bag on it"""
    c = s.paper(3, 2, 'hall')
    c.box(1, 14, 46, 22, 'K', 'y').h_line(2, 45, 17, 'Y').h_line(2, 45, 18, 'K').h_line(2, 45, 21, 'Y')
    for x in (4, 40):
        c.box(x, 22, x + 3, 29, 'K', 'd')
    return c.box(26, 5, 40, 15, 'K', 'S').h_line(27, 39, 6, 's').h_line(27, 39, 10, 's').box(30, 1, 36, 5, 'K').rect(8, 12, 17, 14, '*').h_line(7, 18, 15, 'K').h_line(8, 17, 11, 'K').h_line(9, 16, 13, 'b')


def mirror(s):
    c = s.paper(2, 2, 'hall')
    return c.box(2, 1, 29, 28, 'K', 'c').h_line(3, 28, 2, '*').box(4, 4, 27, 25, 'K', 's').fill(lambda x, y: 5 <= x <= 26 and 5 <= y <= 24 and x + y in (17, 18, 19, 22, 38, 39), '*')


# ---------------------------------------------------------------- the pitch

def board_top(x, y):
    """the wall below the stand: a rail, then a band of lights in the leader's colour"""
    if y < 5:
        return ('K', 'v', 'V', 'K', 'k')[y]
    return 'K' if y in (5, 15) else 'D' if y in (6, 14) else 'a' if (abs(y - 10) + x) % 8 in (0, 1) and y in range(7, 14) else 'm'


def board_low(x, y):
    if y < 3:
        return ('K', 'V', 'k')[y]
    return 'K' if y in (11, 15) else 'k' if y > 11 else 'v' if y == 3 else 'V' if x == 15 or y > 9 else 'v' if x == 0 else 'V' if (x + y) % 16 in (4, 5) else 'v'


def barrier(side):
    """the edge of a stand seen from above, one wide: the crowd's step, a rail, the band of lights"""
    def colour(x, y):
        x = 15 - x if side == 'E' else x
        return 'k' if x < 5 else 'K' if x in (5, 8, 14) else 'v' if x == 6 else 'V' if x == 7 else ('a' if (y + x) % 8 < 2 else 'm') if x < 14 else 'k'
    return colour


def field(x, y, near):
    """turf in mown bands with the white line round it"""
    from grounds import depth
    d, _ = depth(x, y, near)
    if d < 2:
        return 'l' if x < 8 else 't'
    if d < 4:
        return 'w'
    if d == 4 and (y == 4 or not near & 1):
        return 'd'
    return ('l' if x < 8 else 't') if (x * 5 + y * 3) % 37 else 'd'


def rim(x, y):
    """the running track: fine and quiet"""
    return 'V' if (x * 7 + y * 11) % 53 == 0 else 'v' if (x * 3 + y * 5) % 47 == 0 else 'c'


def on_field(s, w, h, inside):
    """white lines on the turf, with a thin shade under them; the turf below shows through"""
    c = s.paper(w, h, 'turf')
    c.fill(inside, 'w')
    c.fill(lambda x, y: not inside(x, y) and inside(x, y - 1), 'd')
    return c


def circle(s):
    """the ring in the middle, five by five, with a ball for its heart; the line across goes on from it"""
    r = lambda x, y: math.hypot(x - 39.5, y - 39.5)
    c = on_field(s, 5, 5, lambda x, y: 36 <= r(x, y) < 38.2 or 13 <= r(x, y) < 15.2 or 39 <= y <= 40 and r(x, y) >= 14)
    return c.fill(lambda x, y: r(x, y) < 13, lambda x, y: 'D' if 37 <= y <= 42 and r(x, y) > 5 or 5 <= r(x, y) < 6.5 else '*' if r(x, y) < 5 or y > 40 else 'r' if x + y < 74 + 12 else 'R')


def tunnel(s):
    """the mouth of the tunnel in the N wall, three wide and three high"""
    c = s.paper(3, 3, 'flag')
    c.box(1, 6, 46, 47, 'K', 'm').rect(2, 7, 45, 8, 'a').rect(43, 9, 45, 47, 'd').box(6, 17, 41, 47, 'K', 'k').h_line(2, 45, 15, 'D')
    for i, (e, p) in enumerate(((0, 'V'), (4, 'k'))):
        c.fill(lambda x, y: y > 18 and 7 + e <= x <= 40 - e and y > 18 + e, p)
    c.fill(lambda x, y: y > 30 and abs(x - 23.5) < 5 + (y - 30) * .6, 'V').fill(lambda x, y: y > 39 and abs(x - 23.5) < 5 + (y - 30) * .5, 'v')
    return c.rect(12, 21, 14, 22, 'y').rect(33, 21, 35, 22, 'y').rect(9, 10, 16, 12, '*').rect(20, 10, 27, 12, '*').rect(31, 10, 38, 12, '*')


def south_tunnel(s):
    """steps that go down under the near stand, three wide and three high; the way out is their second row"""
    c = s.paper(3, 3, 'flag')
    c.fill(lambda x, y: x < 5 or x > 42, lambda x, y: 'K' if x in (0, 4, 43, 47) else 'a' if x in (1, 44) else 'm')
    c.fill(lambda x, y: 5 <= x <= 42, lambda x, y: 'v' if y < 6 else ('K' if y % 6 == 5 else 'v' if y < 14 else 'V' if y < 25 else 'k') if y < 36 else 'K')
    return c.fill(lambda x, y: 5 <= x <= 7 and y < 36, 'k').fill(lambda x, y: 5 <= x <= 42 and y >= 42, 'K')


def side_tunnel(s):
    """a covered way out in the W stand, three wide and four high: one leaves it by walking W on its last tile but one"""
    c = s.paper(3, 4, 'flag')
    c.box(0, 2, 42, 15, 'K', 'm').rect(0, 3, 41, 5, 'a').rect(0, 13, 41, 14, 'd').fill(lambda x, y: x < 42 and 6 <= y <= 12 and (x + y) % 16 < 5, 'a')
    c.rect(0, 16, 42, 47, 'k').rect(0, 16, 42, 20, 'K').v_line(42, 2, 60, 'K')
    c.fill(lambda x, y: 20 < y < 48 and x >= 12, 'V').fill(lambda x, y: 20 < y < 48 and x >= 26, 'v').fill(lambda x, y: 20 < y < 48 and x in (12, 26, 40), 'k')
    c.rect(43, 16, 47, 47, 'v').v_line(47, 16, 47, 'V')
    return c.box(0, 48, 42, 60, 'K', 'm').rect(0, 49, 41, 51, 'a').rect(0, 58, 41, 59, 'd').rect(0, 61, 42, 63, 'k')


def big_screen(s, kind):
    """over the N stand, eight wide and four high: two faces, two bars, a row of lamps above"""
    c = s.paper(8, 4, 'flag')
    c.box(2, 2, 125, 61, 'K', 'V').h_line(3, 124, 3, 'v').h_line(3, 124, 4, 'v').rect(3, 58, 124, 60, 'k').box(7, 8, 120, 55, 'K', 'k')
    c.fill(lambda x, y: 8 <= x <= 119 and 9 <= y <= 54, lambda x, y: 'K' if abs(x - 63.5 - (32 - y) * .4) < 2 else ('m' if (x + y) % 20 < 8 else 'd') if x - 63.5 < (32 - y) * .4 else ('p' if (x + y) % 20 < 8 else 'P'))
    c.fill(oval(33, 26, 14.5, 14.5), 'K').fill(oval(33, 26, 13.4, 13.4), '*')
    for y, row in enumerate(EMBLEMS[kind]):                             # the sign, but half as large again
        for x, p in enumerate(row):
            if p != ' ':
                c.rect(33 - 10 + x * 3 // 2, 26 - 9 + y * 3 // 2, 33 - 10 + (x * 3 + 2) // 2, 26 - 9 + (y * 3 + 2) // 2, p)
    c.fill(oval(94, 26, 14.5, 14.5), 'K').fill(oval(94, 26, 13.4, 13.4), lambda x, y: '*' if y > 27 else 'm' if x < 98 else 'd').rect(81, 25, 107, 28, 'K')
    c.fill(oval(94, 26.5, 5, 5), 'K').fill(oval(94, 26.5, 3.4, 3.4), '*')
    for x, a in ((13, 'y'), (76, 'y')):
        c.box(x, 44, x + 38, 50, 'K', '*').rect(x + 1, 45, x + 26, 49, a).h_line(x + 1, x + 26, 49, 'Y')
    return c.art(58, 24, ['K KK  KKK', 'KKK* K***', '         ']) if 0 else c


def floodlights(s):
    """a frame of lamps on the roof, four wide and two high"""
    c = s.paper(4, 2, 'flag')
    c.box(2, 3, 61, 28, 'K', 'V').h_line(3, 60, 4, 'v')
    for y in (10, 21):
        for x in range(9, 60, 9):
            ellipse(c, x, y, 4.3, 4.3, 'K'), ellipse(c, x, y, 3.4, 3.4, 'y'), ellipse(c, x - .4, y - .4, 2.2, 2.2, '*')
    return c


def waving_flag(s, kind):
    """somebody in the crowd swings the town's flag, three by three"""
    c = s.paper(3, 3, 'flag')
    wave = lambda x: 2.2 * math.sin(x / 5.5)
    c.fill(lambda x, y: 5 <= x <= 45 and 4 + wave(x) <= y <= 31 + wave(x), 'K')
    c.fill(lambda x, y: 6 <= x <= 44 and 5 + wave(x) <= y <= 30 + wave(x), lambda x, y: 'a' if y < 9 + wave(x) else 'd' if y > 27 + wave(x) or math.cos(x / 5.5) < -.7 else 'm')
    emblem(s, c, 16, 9, kind)
    return c.box(2, 2, 5, 46, 'K', 'y').rect(1, 36, 6, 40, 'K')


def roof(x, y):
    """steel under the roof, dark: struts that cross"""
    return 'K' if y in (0, 15) else 'e' if y in (1, 14) else 'e' if x in (y, 15 - y) else 'K' if x in (y + 1, 16 - y) else 'f'


def aisle(x, y):
    """steps between two blocks of seats"""
    return 'K' if x in (0, 15) else 's' if x in (1, 14) else ('s', 'S', 'S', 'X')[y % 4]


TOWNS = {      # sign, what it looks like, the leader's light, middle, dark, deep; the second colour; the turf; lines on it and their shade
    '': ('leaf', 'TURFFIELD: grass green, harvest flags', 'c8eca0 78c050 4c9040 2c5c34', 'f8e490 e8b448 a87030', '98d478 82c068 60a054 3c7444', 'ffffff d8dcf0'),
    'Hulbury': ('wave', 'HULBURY: sea blue, wave flags', 'b8ecf8 58b4e8 3478c0 244c88', 'f0fcff 98dce4 58a0b8', '88d8e0 6cc4d4 4ca0bc 2c6c90', 'ffffff d8dcf0'),
    'Motostoke': ('flame', 'MOTOSTOKE: fire red', 'ffc8a0 f06848 b83c38 742838', 'ffe888 f8b040 b86c28', 'e8a878 d89064 b46c4c 844838', 'ffffff d8dcf0'),
    'Stow': ('fist', 'STOW-ON-SIDE: orange, and violet for the other half', 'ffdca8 f09848 b86430 703828', 'd8c4f4 9c7cd4 5c4490', 'ecc890 dcb078 b88c58 805c40', 'ffffff d8dcf0'),
    'Ballonlea': ('fairy', 'BALLONLEA: pale pink with glitter', 'ffe8f2 f8acd0 d074a4 8c4474', 'e8f8e0 b0e0c4 68a890', 'f4c8dc ecb4d0 cc8cb4 94608c', 'ffffff d8dcf0'),
    'Circhester': ('ice', 'CIRCHESTER: ice white and grey-blue', 'f4fcff b4dcf2 74a0c8 446088', 'f0ecf8 b8b8d0 787c9c', 'ecf6fc dceaf6 b4cce4 7c94b8', '4878b0 88a8cc'),
    'Wyndon': ('crown', 'WYNDON: pink and gold', 'ffd4ec f47cbc c0448c 74245c', 'fff0a0 f4c44c b88030', 'b4e49c 9cd488 70b070 3c7450', 'ffffff d8dcf0'),
    'Hammerlocke': ('dragon', 'HAMMERLOCKE: dragon blue and gold', 'b8c8f8 5874d8 3c4ca0 282c68', 'fff0a8 f0c048 b07c30', 'a4b4dc 8ca0d0 687cb0 465484', 'ffffff d8dcf0'),
}

HALL_NOTES = """{0}: lobby and changing room of a gym town's stadium ({1}). Primary Building: sheet ["hoenn","{0}","Building"]. All sets of this name have the same letters, stamps and numbers; only colours and the sign differ.
L wall, three rows; . floor slabs; c carpet in the leader's colour, 2 wide or more. 'round desk' 6x4: whoever works there stands at (2,2) or (3,2), free squares inside it, and is seen from the waist up; the player speaks to them over the near side from (2,4) or (3,4). Doors 3x3 at y 0, the way through is (1,2)."""
PITCH_NOTES = """{0}: the pitch of a gym town's stadium ({1}). Primary Building: sheet ["hoenn","{0}","Building"]. All sets of this name have the same letters, stamps and numbers; only colours and the sign differ.
From N to S: H roof two rows; A crowd (a: the same with their arms up, throw in a few by twos and threes, a row of them is a wave); W the wall with the band of lights, exactly two rows; - track; = the field, a rectangle 13 wide with its own white line; - track; u the near stand's edge, one row; V the crowd from behind. W stand: E (they look E), its edge e one column; E stand: j, its edge i. | steps between the seats, one wide (_ the same between the blocks of a side stand, lying).
'centre circle' 5x5, 'line across' 3x1 left and right of it and 'line across, its W end' / 'its E end' 1x1 on the field's own side line, 'trainer box' 3x2, all on the field and walked on. 'tunnel' 3x3 in the N wall: its top row lies on the crowd's last. 'south tunnel' 3x3 from the row of u. 'side tunnel W' / 'E' 3x4: its third (first) column takes the place of the stand's edge. 'big screen' 8x4: two rows of roof, two of crowd. 'floodlights' 4x2 on the roof. 'waving flag' 3x3 on the crowd."""


def build(part, town='', more=None):
    """the set of one half of a stadium in a town's colours"""
    kind, about, lead, second, turf, lines = TOWNS[town]
    lead, second = lead.split(), second.split()
    own = 'a %s m %s d %s D %s o %s p %s P %s' % (*lead, *second)
    colours = {'hall': HALL, 'flag': FLAG.format(own)}
    if part == 'Pitch':
        colours.update(crowd=CROWD.format(lead[1], lead[2], second[1], second[2]), turf=TURF.format(*turf.split(), *lines.split()))
    colours.update(more or {})
    s = hall(part + town, colours)
    (pitch if part == 'Pitch' else lobby)(s, kind)
    return s, (PITCH_NOTES if part == 'Pitch' else HALL_NOTES).format('Galar' + part + town, about)


def lobby(s, kind):
    band = lambda y: 'K' if y in (0, 9) else 'a' if y == 1 else 'm' if y < 7 else 'd'
    top, mid = s.square('hall', wall_top), s.square('hall', wall_mid)
    low = s.square('flag', lambda x, y: band(y) if y < 10 else 'K' if y == 15 else 'V' if y > 12 else 'v' if x < 15 else 'V')
    for row, i in (('top', top), ('mid', mid), ('low', low)):
        s.under['lobby', row] = s.words(i)
    s.letters['L'] = {'name': 'the lobby\'s wall, 3 rows', 'solid': True, 'edges': True, 'blob': [top] * 3 + [mid] * 3 + [low] * 3, 'thin': {'v': [top, mid, low], 'h': [low] * 3, 'one': low}}
    s.floor('lobby', '.', 'floor slabs', 'hall', tiles, dark('*a ab bc cd'), 'c')
    s.rug('c', 'carpet', 'flag', rug('D', 'y', 'm', 'd', lambda x, y: abs(x % 16 - 7.5) + abs(y % 16 - 7.5) in (3, 4)))
    s.mat('flag', 'K', 'v', 'k', 'V', 'lobby')
    r = ['lobby']
    s.put('round desk', desk(s, kind), r, solid=[[1] * 6, [1] * 6, [1, 1, 0, 0, 1, 1], [1] * 6], way={(2, 3): COUNTER, (3, 3): COUNTER})
    keep(s, 'round desk', desk(s, kind), 2, (2, 3))
    s.put('door to the changing rooms', changing_door(s), r, wall=3, solid=[[1] * 3, [1] * 3, [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
    s.put('door to the pitch', pitch_door(s), r, wall=3, solid=[[1] * 3, [1] * 3, [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
    s.put('banner', banner(s, kind), r, wall=3)
    s.put('banner in the second colour', banner(s, kind, True), r, wall=3)
    s.put('standing banner', standing_banner(s), r, over=1)
    s.put('poster', poster(s, kind, 0), r, rows=['mid', 'low'])
    s.put('poster with the sign', poster(s, kind, 1), r, rows=['mid', 'low'])
    s.put('screen on the wall', screen(s, kind), r, rows=['mid', 'low'])
    s.put('bench', bench(s), r)
    s.put('plant', plant(s), r, over=1)
    s.put('drinks machine', drinks(s), r, rows=['mid', 'low', 'floor'])
    s.put('lockers', lockers(s), r, rows=['mid', 'low', 'floor'])
    s.put('open locker', lockers(s, True), r, rows=['mid', 'low', 'floor'])
    s.put('shirt 1', shirt(s, '18'), r, rows=['mid', 'low'])
    s.put('shirt 2', shirt(s, '27'), r, rows=['mid', 'low'])
    s.put('shirt 3', shirt(s, '03', 'pPo'), r, rows=['mid', 'low'])
    s.put('low bench', low_bench(s), r, over=0)
    s.put('mirror', mirror(s), r, rows=['mid', 'low'])


def stand_letters(s):
    """the four stands round a field, as letters: the crowd on its seats, the roof, the wall below, the edges"""
    crowds = {'A': (FRONT, 'crowd, from the front', ()), 'a': (FRONT, 'crowd with their arms up', (0, 1, 2)), 'E': (SIDE, 'crowd that looks E', ()), 'V': (BACK, 'crowd from behind', ())}
    for c, (look, name_, up) in crowds.items():
        four = [crowd(s, look, t, up) for t in range(4)]
        ids = [s.ground_tile([Layer(q, 'crowd')], 0, None) for q in four]
        s.letters[c] = {'name': name_, 'solid': True, 'fill': ids}
        s.under[c, 'open'] = s.words(ids[0])
        if c == 'E':
            s.letters['j'] = {'name': 'crowd that looks W', 'solid': True, 'fill': [s.ground_tile([Layer(flipped(s, q), 'crowd')], 0, None) for q in four]}
    s.letters['|'] = {'name': 'steps between the seats', 'solid': True, 'fill': [s.square('crowd', aisle)]}
    s.letters['_'] = {'name': 'the same between the blocks of a side stand', 'solid': True, 'fill': [s.square('crowd', lambda x, y: aisle(y, x))]}
    s.letters['H'] = {'name': 'the roof, 2 rows', 'solid': True, 'fill': [s.square('hall', roof)]}
    a, b = s.square('flag', board_top), s.square('flag', board_low)
    s.letters['W'] = {'name': 'the wall under the stand, 2 rows', 'solid': True, 'edges': True, 'joins': '?', 'blob': [a] * 3 + [b] * 6, 'thin': {'v': [a, b, b], 'h': [b] * 3, 'one': b}}
    s.letters['e'] = {'name': 'edge of the W stand', 'solid': True, 'fill': [s.square('flag', barrier('W'))]}
    s.letters['i'] = {'name': 'edge of the E stand', 'solid': True, 'fill': [s.square('flag', barrier('E'))]}
    s.letters['u'] = {'name': 'edge of the near stand, 1 row', 'solid': True, 'fill': [s.square('flag', lambda x, y: ('K', 'v', 'v', 'V', 'K')[y] if y < 5 else 'K' if y == 12 else 'k' if y > 12 else 'a' if (x + y) % 8 < 2 else 'm')]}
    s.under['stand', 'top'], s.under['stand', 'mid'], s.under['stand', 'low'] = s.under['A', 'open'], s.words(a), s.words(b)
    s.under['roof', 'top'] = s.under['roof', 'mid'] = s.words(s.letters['H']['fill'][0])
    s.under['roof', 'low'] = s.under['roof', 'floor'] = s.under['roof', 'open'] = s.under['A', 'open']


def stand_things(s, kind, below='track', screen_too=True):
    """what stands in them and leads out of them; `below`: the ground at their foot"""
    s.put('tunnel', tunnel(s), ['stand'], rows=['top', 'mid', 'low'], solid=[[1] * 3, [1] * 3, [1, 0, 1]], door=[1, 2], way={(1, 2): WAY})
    s.put('south tunnel', south_tunnel(s), [below], rows=['open'] * 3, solid=[[1, 0, 1], [1, 0, 1], [1, 1, 1]], door=[1, 1], way={(1, 1): DOWN})
    w = side_tunnel(s)
    s.put('side tunnel W', w, [below], rows=['open'] * 4, solid=[[1] * 3, [1, 1, 0], [1, 1, 0], [1] * 3], doors=[[2, 1], [2, 2]], way={(2, 1): LEFT, (2, 2): LEFT})
    s.put('side tunnel E', flipped(s, w), [below], rows=['open'] * 4, solid=[[1] * 3, [0, 1, 1], [0, 1, 1], [1] * 3], doors=[[0, 1], [0, 2]], way={(0, 1): RIGHT, (0, 2): RIGHT})
    if screen_too:
        s.put('big screen', big_screen(s, kind), ['roof'], rows=['top', 'mid', 'low', 'open'])
    s.put('floodlights', floodlights(s), ['roof'], rows=['top', 'mid'])
    s.put('waving flag', waving_flag(s, kind), ['A'], rows=['open'] * 3, shadow=False)


def pitch(s, kind):
    stand_letters(s)
    s.letters['-'] = {'name': 'the track round the field', 'fill': [s.square('turf', rim)]}
    s.letters['='] = letter(s, 'the field with its white line', 'turf', s.alphabet['turf'][0], field, ground=None, edges=True)
    s.under['field', 'open'] = s.under['field', 'floor'] = s.words(s.letters['=']['blob'][4])
    s.under['track', 'open'] = s.words(s.letters['-']['fill'][0])
    s.put('centre circle', circle(s), ['field'], free=5, shadow=False)
    s.put('line across', on_field(s, 3, 1, lambda x, y: 7 <= y <= 8), ['field'], free=1, shadow=False)
    for side, at in (('W', 2), ('E', 12)):                              # where the line across meets the line round the field
        edge = s.paper(1, 1, 'turf').fill(lambda x, y: True, lambda x, y: 'l' if x < 8 else 't')
        edge.rect(at, 0, at + 1, 15, 'w').rect(at if side == 'W' else 0, 7, 15 if side == 'W' else at, 8, 'w').h_line(at + 2 if side == 'W' else 0, 15 if side == 'W' else at - 1, 9, 'd')
        s.put('line across, its %s end' % side, edge, ['field'], free=1, shadow=False)
    s.put('trainer box', on_field(s, 3, 2, lambda x, y: 2 <= x <= 45 and 2 <= y <= 29 and not (4 <= x <= 43 and 4 <= y <= 27)), ['field'], free=2, shadow=False)
    stand_things(s, kind)
