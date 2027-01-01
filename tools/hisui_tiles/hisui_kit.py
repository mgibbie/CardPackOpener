"""Small things of HISUI that many sheets carry, each in the bank `kit` (stone ones in `rock`): fences, lamps, torches, banners, signs, crates;
and the three small sets of the atlas: camp(s), mouths(s), gates(s)."""
import math

from build import Layer
from canvas import Canvas
from hisui import FOOT, KIT, LEAF, ROCK, WALL_A, WALL_B
from hisui_plants import fence, stone, tufts


def put(s, name, canvas, over=0, bank='kit', **more):
    """a stamp of one drawing in one bank"""
    s.thing(name, [Layer(canvas, bank)], over, **more)
    return s


def pole(c, x, y0, y1, w=3):
    """an upright of wood, 3 wide or more with its outline"""
    c.rect(x, y0, x + w - 1, y1, 'T').v_line(x, y0, y1, 'K').v_line(x + w - 1, y0, y1, 'K')
    return c.v_line(x + 1, y0, y1, 't') if w > 3 else c


def beam(c, x0, x1, y, h=3):
    """the same lying"""
    c.rect(x0, y, x1, y + h - 1, 'T').h_line(x0, x1, y, 'K').h_line(x0, x1, y + h - 1, 'K')
    return c.h_line(x0, x1, y + 1, 't')


# ---- fences ------------------------------------------------------------------------------------------------------------------------------

def rails(near):
    """`=`, a pasture's fence: a post in every tile, two rails"""
    c = Canvas(16, 16, KIT)
    if near & 4:
        c.rect(6, 8, 9, 15, 'T').v_line(6, 8, 15, 'K').v_line(9, 8, 15, 'K').v_line(7, 8, 15, 't')
    if near & 1:
        c.rect(6, 0, 9, 6, 'T').v_line(6, 0, 6, 'K').v_line(9, 0, 6, 'K').v_line(7, 0, 6, 't')
    for bit, a, b in ((8, 0, 6), (2, 9, 15)):
        if near & bit:
            beam(beam(c, a, b, 5, 3), a, b, 9, 3)
    return pole(c, 6, 3, 14, 4).h_line(6, 9, 2, 'K').h_line(7, 8, 3, 't').h_line(6, 9, 14, 'K')


def pasture(s, c='=', name='pasture fence', ground='lawn'):
    fence(s, c, 'kit', rails, name, ground)


# ---- light and signs ---------------------------------------------------------------------------------------------------------------------

def lamp():
    """a standing lamp of dark wood with a paper light, 1 x 2"""
    c = Canvas(16, 32, KIT)
    pole(c, 6, 14, 29, 4)
    c.rect(3, 28, 12, 31, 'v').h_line(3, 12, 28, 'w').h_line(4, 11, 31, 'K').v_line(3, 29, 30, 'K').v_line(12, 29, 30, 'K')
    c.box(3, 3, 12, 13, 'K', '1').rect(4, 10, 11, 12, '2').v_line(7, 4, 12, '2').v_line(8, 4, 12, '2')
    return c.h_line(1, 14, 3, 'K').h_line(2, 13, 2, 'u').h_line(3, 12, 1, 'T').h_line(5, 10, 0, 'K').h_line(2, 13, 13, 'u')


FLAME = ['   3  ', '  33  ', '  323 ', ' 3223 ', ' 32123', '321123', ' 3113 ']


def torch():
    """a burning torch on a stake, 1 x 2"""
    c = Canvas(16, 32, KIT)
    pole(c, 6, 13, 29, 4).h_line(6, 9, 30, 'K')
    c.box(4, 10, 11, 14, 'K', 'u').h_line(5, 10, 11, 'T')
    return c.art(5, 3, FLAME)


def fire_bowl():
    """a fire in an iron basket on three legs, 1 x 2, for walls and gates at night"""
    c = Canvas(16, 32, KIT)
    c.v_line(4, 20, 30, 'K').v_line(11, 20, 30, 'K').v_line(7, 20, 28, 'K').v_line(8, 20, 28, 'V')
    c.box(2, 14, 13, 19, 'K', 'V').h_line(3, 12, 15, 'v')
    for x in (5, 8, 10):
        c.v_line(x, 15, 18, 'K')
    return c.art(3, 6, FLAME).art(7, 7, FLAME)


def banner(cloth='cC', mark=True):
    """a long cloth on a pole, 1 x 3"""
    a, b = cloth
    c = Canvas(16, 48, KIT)
    pole(c, 2, 1, 45, 3).h_line(1, 5, 46, 'K')
    beam(c, 2, 14, 3)
    c.rect(5, 6, 13, 32, a).v_line(5, 6, 32, 'K').v_line(14, 5, 33, 'K').v_line(13, 6, 32, b).h_line(5, 14, 33, 'K').h_line(6, 13, 32, b)
    c.dot(9, 32, 'K').dot(10, 32, 'K').dot(9, 33, 0).dot(10, 33, 0)
    if mark:
        c.art(7, 12, ['  *  ', '  *  ', '* * *', ' *** ', ' * * ', '*   *']).h_line(7, 11, 22, '*')
    return c


def sign():
    """a board on a post, no lettering, 1 x 1"""
    c = Canvas(16, 16, KIT)
    pole(c, 6, 9, 14, 4).h_line(6, 9, 15, 'K')
    c.box(1, 1, 14, 10, 'K', 'T').rect(2, 2, 13, 2, 't').rect(3, 4, 12, 8, 'w')
    return c.h_line(4, 10, 5, 'u').h_line(4, 8, 7, 'u')


def notice_board():
    """2 x 2, under a small roof, notes pinned to it"""
    c = Canvas(32, 32, KIT)
    pole(c, 3, 6, 29, 4), pole(c, 25, 6, 29, 4)
    c.h_line(3, 6, 30, 'K').h_line(25, 28, 30, 'K').box(5, 8, 26, 23, 'K', 'T').h_line(6, 25, 9, 'u')
    for x, y, w, h, k in ((8, 11, 5, 6, '*'), (15, 11, 6, 4, 'y'), (15, 17, 4, 4, 'w'), (21, 16, 4, 5, '*'), (8, 19, 5, 3, 'w')):
        c.rect(x, y, x + w - 1, y + h - 1, k).h_line(x + 1, x + w - 2, y + 1, 'V').dot(x + w // 2, y, 'r')
    for y in range(5):
        c.h_line(4 - y, 27 + y, 3 + y, 'u' if y != 1 else 'T').dot(4 - y, 3 + y, 'K').dot(27 + y, 3 + y, 'K')
    return c.h_line(5, 26, 2, 'K').h_line(0, 31, 8, 'K')


# ---- goods -------------------------------------------------------------------------------------------------------------------------------

def crate(cross=True):
    c = Canvas(16, 16, KIT).box(1, 1, 14, 14, 'K', 'T')
    c.rect(2, 2, 13, 4, 't').h_line(2, 13, 5, 'K').h_line(2, 13, 9, 'u').v_line(2, 6, 13, 'u').v_line(13, 6, 13, 'u')
    if cross:
        c.rect(5, 6, 6, 13, 't').rect(9, 6, 10, 13, 't')
    return c.h_line(2, 14, 15, 'K')


def barrel():
    c = Canvas(16, 16, KIT)
    for y in range(1, 15):
        a = 3 - (3 < y < 12)
        c.h_line(a, 15 - a, y, 'T').dot(a, y, 'K').dot(15 - a, y, 'K').dot(a + 2, y, 't').dot(a + 3, y, 't').dot(14 - a, y, 'u').dot(13 - a, y, 'u')
    c.h_line(4, 11, 0, 'K').rect(4, 1, 11, 2, 'u').h_line(4, 11, 3, 'K').h_line(3, 12, 15, 'K')
    return c.h_line(3, 12, 6, 'V').h_line(3, 12, 11, 'V').dot(5, 6, 'w').dot(5, 11, 'w')


def sacks():
    c = Canvas(16, 16, KIT)
    for x, y in ((0, 5), (7, 4)):
        c.art(x, y, ['   KK    ', '  KyyK   ', '  KKKK   ', ' KyyyvK  ', 'KyyyyyvK ', 'KyywyyvvK', 'KyyyyyvvK', 'KyyyyvvvK', 'KvyyvvvK ', ' KKKKKKK '], {'v': 't'})
    return c


def straw_target():
    """a round target of plaited straw on a pole, 1 x 2, with rings one can see from afar"""
    c = Canvas(16, 32, KIT)
    pole(c, 6, 14, 29, 4).h_line(5, 10, 30, 'K')
    for y in range(16):
        for x in range(16):
            d = math.hypot(x - 7.5, y - 8)
            if d < 7.9:
                c.dot(x, y, 'K' if d > 7 else 't' if d > 6.1 else 'y' if d > 4.6 else 'r' if d > 3.2 else '*' if d > 1.6 else 'r')
    return c


def dummy():
    """a bundle of straw with arms on a pole, 1 x 2, to practise throws on"""
    c = Canvas(16, 32, KIT)
    pole(c, 6, 20, 30, 4)
    c.box(4, 1, 11, 8, 'K', 'y').rect(4, 5, 11, 5, 'r').dot(6, 3, 't').dot(9, 7, 't')
    c.box(0, 10, 15, 14, 'K', 'y').v_line(3, 11, 13, 't').v_line(12, 11, 13, 't').box(3, 9, 12, 22, 'K', 'y').rect(4, 15, 11, 16, 'u')
    for x in (5, 8, 10):
        c.v_line(x, 11, 14, 't').v_line(x, 18, 21, 't')
    return c


# ---- the small set `camp` ------------------------------------------------------------------------------------------------------------------

def tent(open_=True, cloth='*wvV', furs=False):
    """A tent of the survey, 3 x 3, four sides of cloth over one pole, its flap to the south. `cloth`: four inks, light to deep"""
    a, b, d, e = cloth
    c = Canvas(48, 48, KIT)
    for y in range(3, 45):
        t = (y - 3) / 41
        h = 2 + 21 * t ** 1.12
        x0, x1 = round(23.5 - h), round(23.5 + h)
        for x in range(x0, x1 + 1):
            f = (x - 23.5) / h
            c.dot(x, y, a if f < -.42 else b if f < .3 else d if f < .8 else e)
        for f in (-.45, .32):                                          # seams
            c.dot(round(23.5 + f * h), y, d if f < 0 else e)
        c.dot(x0, y, 'K').dot(x1, y, 'K').dot(x0 - 1, y, 'K' if t > .5 else 0)
    for x in range(1, 47):                                             # the hem swings
        n = (0, 0, 1, 1, 1, 0)[x % 6]
        if c.px[44, x]:
            c.dot(x, 43 + n, e).dot(x, 44 + n, 'K')
            if not n:
                c.dot(x, 45, 0)
    if furs:                                                           # hides over the shoulders, their edge in tatters
        for y in range(4, 24):
            for x in range(48):
                if c.px[y, x] and y < 19 + (x * 7 % 5) and c.get(x, y) != 'K':
                    c.dot(x, y, 'u' if y > 16 + (x * 7 % 5) else 't' if x < 21 and y % 4 else 'T')
    if open_:
        for y in range(20, 45):
            w = (y - 20) * .36
            c.rect(round(23.5 - w), y, round(23.5 + w), y, 'K')
            c.dot(round(23.5 - w) - 1, y, e).dot(round(23.5 + w) + 1, y, a).dot(round(23.5 + w) + 2, y, b).dot(round(23.5 + w) + 3, y, d)
        c.rect(20, 40, 27, 44, 'u')
    else:
        for y in range(18, 44):
            c.dot(23, y, e).dot(24, y, 'K' if y % 6 < 2 else d)
    c.rect(22, 0, 25, 4, 'K').rect(23, 0, 24, 3, 't')
    for x, m in ((3, 1), (44, -1)):                                    # pegs and ropes
        c.dot(x, 42, 'y').dot(x + m, 41, 'y').dot(x - m, 43, 'y').rect(x - 2 * m, 43, x - 2 * m, 46, 'u') if 0 <= x - 2 * m < 48 else None
    return c


def camp_fire(burning=True):
    """a ring of stones, 2 x 2, with a fire of logs in it, or cold"""
    c = Canvas(32, 32, KIT)
    for y in range(10, 30):
        for x in range(2, 30):
            if ((x - 15.5) / 11) ** 2 + ((y - 20) / 7.5) ** 2 < 1:
                c.dot(x, y, 'u' if burning else 'V')
    for i in range(10):
        a = i * math.pi / 5 + .3
        x, y = round(15.5 + math.cos(a) * 11.5), round(20.5 + math.sin(a) * 7.5)
        c.art(x - 3, y - 2, [' KKKK ', 'K*wwvK', 'KwwvVK', 'KvvVVK', ' KKKK '])
    for x, y, m in ((9, 21, 1), (20, 21, -1)):
        for k in range(5):
            c.rect(x + m * k - (m < 0) * 1, y - k // 2, x + m * k + 1, y - k // 2 + 1, 'T').dot(x + m * k, y - k // 2 + 2, 'K')
    if burning:
        for y in range(4, 24):
            t = (y - 4) / 19
            for x in range(6, 26):
                d = abs(x - 15.5 - math.sin(y * .7) * 1.6 * (1 - t)) / (1.2 + 6.2 * math.sin(min(1, t * 1.05) * math.pi * .72) ** 1.2)
                if d < 1:
                    c.dot(x, y, '1' if d < .4 and t > .5 else '2' if d < .72 and t > .25 else '3')
        c.dot(10, 6, '3').dot(21, 8, '3').dot(19, 3, '2')
    return c


def bench():
    """the craft bench, 3 x 2: a thick table with a vice, a saw, a pot of straw"""
    c = Canvas(48, 32, KIT)
    pole(c, 4, 18, 29, 4), pole(c, 40, 18, 29, 4), pole(c, 9, 16, 24, 3), pole(c, 36, 16, 24, 3)
    c.box(1, 8, 46, 19, 'K', 't').h_line(2, 45, 13, 'T').h_line(2, 45, 16, 'u').rect(2, 17, 45, 18, 'T')
    c.box(5, 5, 11, 12, 'K', 'V').rect(6, 6, 10, 7, 'w').box(17, 10, 28, 12, 'K', 'w').rect(27, 9, 30, 13, 'u')
    c.box(34, 2, 42, 11, 'K', 'r').h_line(35, 41, 3, 'y').h_line(35, 41, 4, 'y').v_line(36, 0, 3, 'y').v_line(39, 0, 3, 'y').v_line(41, 1, 3, 'y')
    return c


def table():
    """the supply clerk's table, 3 x 2: a blue cloth to the ground, goods and a book"""
    c = Canvas(48, 32, KIT)
    c.box(1, 9, 46, 29, 'K', 'c').rect(2, 10, 45, 16, 'w').h_line(2, 45, 17, 'v').h_line(2, 45, 18, 'K').h_line(2, 45, 28, 'C').h_line(2, 45, 27, 'C')
    for x in range(6, 46, 9):
        c.v_line(x, 20, 27, 'C')
    c.art(21, 19, ['  *  ', '  *  ', '* * *', ' *** ', ' * * ', '*   *'])
    c.box(5, 5, 12, 14, 'K', 'r').h_line(6, 11, 6, '*').box(15, 7, 21, 14, 'K', 'y').h_line(16, 20, 10, 't')
    return c.box(26, 10, 37, 15, 'K', '*').v_line(31, 10, 15, 'V').h_line(28, 29, 12, 'V').h_line(33, 35, 12, 'V').box(40, 6, 44, 13, 'K', 'T')


def order_box():
    """a chest for orders, its lid with a slot, 1 x 1"""
    c = Canvas(16, 16, KIT).box(1, 3, 14, 14, 'K', 'c')
    return c.rect(2, 4, 13, 7, 'T').h_line(2, 13, 4, 't').h_line(5, 10, 6, 'K').h_line(1, 14, 8, 'K').rect(6, 9, 9, 12, 'y').h_line(2, 13, 13, 'C').h_line(2, 14, 15, 'K')


def building_place():
    """where a camp will stand: poles in a heap, planks, a roll of cloth, 3 x 2"""
    c = Canvas(48, 32, KIT)
    for k, (x0, x1, y) in enumerate(((3, 30, 6), (1, 28, 10), (4, 32, 14))):
        beam(c, x0, x1, y, 5).rect(x1 - 1, y, x1 + 1, y + 4, 'K').rect(x1, y + 1, x1, y + 3, 'y')
    c.box(30, 17, 46, 26, 'K', 'w').h_line(31, 45, 18, '*').h_line(31, 45, 24, 'v').h_line(31, 45, 25, 'V').rect(35, 17, 36, 26, 'y').rect(41, 17, 42, 26, 'y')
    c.box(3, 21, 24, 29, 'K', 'T').h_line(4, 23, 22, 't').h_line(4, 23, 25, 'K').h_line(4, 23, 26, 't')
    return c


def camp(s, look='white', on=True):
    """tent, open tent, camp fire, cold fire, work bench, supply table, order box, crate, building place; `look`: white, grey (MIRELANDS), furs (snow)"""
    cloth = 'wvVV' if look == 'grey' else '*wvV'
    for name, open_ in (('tent with open flap', True), ('tent', False)):
        put(s, name, tent(open_, cloth, look == 'furs'), 1, on=on, door=(1, 2) if open_ else None)
    put(s, 'camp fire', camp_fire(), on=on), put(s, 'ring of stones', camp_fire(False), on=on)
    put(s, 'work bench', bench(), on=on), put(s, 'supply table', table(), on=on), put(s, 'order box', order_box(), on=on)
    put(s, 'crate', crate(), on=on), put(s, 'building place', building_place(), on=on)


# ---- the small set `mouths` ----------------------------------------------------------------------------------------------------------------

def rock_face(w, h):
    c = Canvas(w * 16, h * 16, ROCK)
    for x in range(w):
        for y in range(h * 2):
            c.art(x * 16, y * 8, FOOT if y == h * 2 - 1 else (WALL_A, WALL_B)[y % 2])
    return c


def mouth(wide=1, shut=''):
    """A cave mouth, 3 (or 4) x 2, to be set into the wall of `C`, foot on foot; the wall must be two rows high or more. `shut`: '' open,
    'fallen' behind fallen rock, 'smooth' a wall too smooth to be true"""
    w = wide + 2
    c = rock_face(w, 2)
    m, r, top = w * 8 - .5, wide * 8 + 3, 5
    for y in range(top, 32):
        for x in range(w * 16):
            d = math.hypot((x - m) / r, max(0, 17 - y) / (17 - top))
            if d <= 1.26 and (y < 31 or d <= 1):
                a = (x - m) / r
                if shut == 'smooth':
                    c.dot(x, y, 'K' if 1.05 < d else 's' if a < -.3 else 't' if a < .5 else 'u')
                else:
                    c.dot(x, y, 'x' if d <= .98 else 'K' if d < 1.06 else 'a' if a < .2 and d < 1.2 else 'b' if d < 1.2 else 'e')
    if shut == 'smooth':
        c.rect(int(m - 3), 13, int(m + 4), 20, 'u').rect(int(m - 2), 14, int(m + 3), 19, 't').dot(int(m), 16, 'v').dot(int(m + 1), 17, 'v')
    elif shut:
        for n in range(wide * 3 + 3):
            x, y, k = m - r + 3 + (n * 7.3) % (2 * r - 5), 28 - (n % 3) * 7.2, 5 + n % 2
            stone(c, x, y - 1, k + .6, k - .4, seed=n % 2)
    else:
        c.rect(int(m - r + 3), 29, int(m + r - 2), 31, 'f').h_line(int(m - r + 5), int(m + r - 4), 31, 'e')
    return c


def mouths(s):
    """cave mouth, wide cave mouth, each also `closed by fallen rock` and `closed by a smooth wall`; the climbable face is the letter X of cliff()"""
    for wide, name in ((1, 'cave mouth'), (2, 'wide cave mouth')):
        s.thing(name, [Layer(mouth(wide), 'rock')], 0, door=(1, 1))
        t = s.things[name]
        if wide == 2:                                                  # both halves lead in
            i = t['ids'][1][2]
            t['ids'][1][2] = s.metatile(s.meta[i - 512][:4], s.meta[i - 512][4:], s.attr[t['ids'][1][1] - 512])
        for how, said in (('fallen', 'fallen rock'), ('smooth', 'a smooth wall')):
            if how == 'fallen' or wide == 1:
                s.thing('%s closed by %s' % (name, said), [Layer(mouth(wide, how), 'rock')], 0)


# ---- the small set `gates` -----------------------------------------------------------------------------------------------------------------

def felled(open_=False):
    """felled trees across the way and a gate of poles between them, 6 x 2; the two middle tiles are free when it is open"""
    c = Canvas(96, 32, KIT)
    for x0, x1, y in ((0, 33, 14), (4, 31, 5), (62, 95, 14), (64, 91, 5)):
        for k, i in enumerate('KttTTTTuuK'):
            c.h_line(x0 + (k in (0, 9)), x1 - (k in (0, 9)), y + k, i)
        cut = x1 if x0 < 48 else x0
        a = cut - 4 if x0 < 48 else cut
        c.box(a, y, a + 4, y + 9, 'K', 'y').rect(a + 2, y + 3, a + 2, y + 6, 't')
        for x in range(x0 + 9, x1 - 6, 7):
            c.h_line(x, x + 2, y + 4, 'u').dot(x + 4, y + 6, 'u')
    if open_:
        for x in (32, 60):
            pole(c, x, 2, 28, 4)
    else:
        pole(c, 32, 2, 28, 4), pole(c, 60, 2, 28, 4), pole(c, 45, 6, 27, 4)
        for y in (8, 15, 22):
            beam(c, 32, 63, y)
        for x in (33, 46, 61):
            c.rect(x, 8, x + 1, 10, 'y').rect(x, 22, x + 1, 24, 'y')
    return c


def pole_gate(open_=False):
    """poles lashed over a path, 4 x 2; the two middle tiles are free when it is open"""
    c = Canvas(64, 32, KIT)
    for x in (4, 54):
        pole(c, x, 1, 29, 5).h_line(x, x + 4, 30, 'K').h_line(x, x + 4, 1, 'K').h_line(x + 1, x + 3, 2, 'y')
    for y in (9, 19) if not open_ else ():
        beam(c, 1, 62, y, 4)
    if not open_:
        for i in range(24):                                             # two crossed poles
            for x in (12 + round(i * 1.6), 51 - round(i * 1.6)):
                c.rect(x, 4 + i, x + 2, 4 + i, 'K').dot(x + 1, 4 + i, 'T')
        for x, y in ((5, 9), (55, 9), (5, 19), (55, 19), (30, 14)):
            c.rect(x, y, x + 3, y + 3, 'y').h_line(x, x + 3, y + 2, 't')
    else:
        for k, x in enumerate((1, 9)):
            beam(c, 47 * k + 1, 47 * k + 14, 12 + k, 4)
    return c


def thorns(kind):
    """a tile of the hedge of thorns; kind 0, 1 by turns, 2 the left end, 3 the right end"""
    c = Canvas(16, 32, LEAF)
    a, b = (4, 16) if kind == 2 else (0, 12) if kind == 3 else (0, 16)
    blobs = [(x + dx, y, 4.6) for y, dx in ((8, 0), (12, 3), (16, 0), (20, 4), (25, 1)) for x in (-4, 4, 12, 20) if a - 1 <= x + dx <= b + 1]
    tufts(c, blobs, 'LddD', 'D')
    for x, y in ((2, 9), (9, 6), (13, 12), (5, 17), (11, 21), (3, 24), (14, 26)):          # thorns stick out
        if c.get(x, y):
            c.dot(x, y, 'K').dot(x + 1, y - 1, 'o').dot(x, y - 1, 'e')
    for x, y in ((6, 11), (12, 17)) if kind % 2 == 0 else ((3, 14), (10, 9), (9, 25)):
        if c.get(x, y) and c.get(min(15, x + 2), y):
            c.art(x - 1, y - 1, [' p ', 'pyp', ' p '])
    return c


def hedge_of_thorns(s, wide=4):
    row = Canvas(16 * (wide + 2), 32, LEAF)
    for n in range(wide + 2):
        row.paste(thorns(2 if n == 0 else 3 if n == wide + 1 else n % 2), n * 16, 0)
    s.thing('hedge of thorns', [Layer(row, 'leaf')], 1, on=True)
    row = row.copy().rect(16, 0, 16 * wide + 15, 31, 0)
    row.paste(thorns(3), 16, 0).paste(thorns(2), 16 * wide, 0)
    s.fitted('hedge of thorns parted', [Layer(row, 'leaf')], over={(x, 0) for x in range(wide + 2)})


def wax(broken=False):
    """a wall of wax that bees built over a mouth, 3 x 3: great six-sided cells, honey in some and running down, its rim in lumps; broken: the dark mouth
    in it with torn cells round it. Straw inks on a sheet of its own `kit`"""
    c = Canvas(48, 48, KIT)
    for y in range(47):
        for x in range(48):
            a, b = x - 23.5, y - 24
            r = 22.6 + 1.3 * math.sin(math.atan2(b, a) * 7 + .6)
            if (abs(a) / r) ** 2.6 + (abs(b) / (r - .3) if b < 0 else 0) ** 2.2 > 1:
                continue
            row, u, v = y // 8, (x + y // 8 % 2 * 4) % 8, y % 8           # as the cells of the hollow, 8 wide and high
            edge = v == 0 and u in (3, 4, 5) or v == 1 and u in (1, 2, 6, 7) or v > 1 and u == 0
            n = ((x + row % 2 * 4) // 8 * 5 + row * 3) % 7
            late = b * .8 + a * .6 > 17
            if edge:
                c.dot(x, y, 'T' if late else 'y')
            elif n in (1, 4):                                           # full of honey, a light on it
                c.dot(x, y, '*' if (u, v) == (3, 3) else 'y' if v < 5 else 't')
            else:
                c.dot(x, y, 'u' if v < 5 or u == 1 else 'T')
    if broken:
        for y in range(18, 48):
            for x in range(48):
                a, b = (x - 23.5) / 12, (y - 35) / 16
                r = math.hypot(a, min(b, 0)) + .10 * math.sin(math.atan2(b, a) * 6)
                if r < 1:
                    c.dot(x, y, 'K')
                elif r < 1.13:
                    c.dot(x, y, 'y' if x < 24 or y < 24 else 'T')
        for x, n in ((17, 6), (21, 3), (27, 8), (31, 4)):                  # honey hangs in it
            top = next(y for y in range(18, 46) if c.get(x, y) == 1 and c.get(x, y + 1) == 1)
            c.v_line(x, top, top + n, 'y').v_line(x + 1, top, top + n - 2, 't').dot(x, top + n, 'y')
    return c.outline('K', True)


def fallen(broken=False):
    """boulders fallen over the way, 4 x 2; broken: rubble at both sides, the two middle tiles free"""
    c = Canvas(64, 32, ROCK)
    if broken:
        for x, y, r in ((6, 22, 5.6), (13, 27, 3.4), (4, 29, 2.6), (57, 21, 5.8), (50, 27, 3.6), (60, 28, 3), (11, 14, 3)):
            stone(c, x, y, r, r * .85)
        return c
    for x, y, rx, ry in ((14, 9, 10, 8.4), (47, 9, 11, 8.4), (31, 8, 9, 7.6), (9, 21, 9, 8.4), (30, 20, 12, 10.6), (52, 21, 11, 9.4), (18, 27, 5, 4), (41, 28, 4.6, 3.4)):
        stone(c, x, y, rx, ry, seed=x % 2)
    return c


def lightning():
    """a wall of lightning, one tile of it and two high, clear between the bolts: for water or snow"""
    c = Canvas(16, 32, KIT)
    for x0, y0, line in ((4, 0, (0, 1, 2, -2, -1, 0, 1, -1, -3, -2, -1, 1, 2, 0, -1, 0)), (11, 5, (1, 0, -1, 2, 1, 0, -2, -1, 1, 2, 0, -1, 0))):
        for n, (a, b) in enumerate(zip(line, line[1:])):
            for y in (0, 1):
                x = x0 + round(a + (b - a) * y / 2)
                yy = y0 + n * 2 + y
                if yy < 32:
                    c.dot(x - 1, yy, '2').dot(x, yy, '1').dot(x + 1, yy, '1').dot(x + 2, yy, '2')
    for x, y in ((8, 9), (1, 15), (14, 22), (7, 25)):
        c.dot(x, y, '1').dot(x + 1, y + 1, '1')
    return c.h_line(2, 6, 31, '1').h_line(9, 13, 31, '1')


def guard_rope():
    """two posts and a rope, 4 x 1"""
    c = Canvas(64, 16, KIT)
    for x in (4, 55):
        pole(c, x, 1, 13, 5).h_line(x, x + 4, 14, 'K').h_line(x, x + 4, 0, 'K').h_line(x + 1, x + 3, 1, 'r').h_line(x + 1, x + 3, 2, 'r')
    for x in range(9, 55):
        y = round(4 + 5 * (1 - ((x - 31.5) / 23) ** 2))
        c.dot(x, y, 'y' if x % 3 else 't').dot(x, y + 1, 'K')
    return c


def barrier():
    """a striped pole on two forks, 4 x 1"""
    c = Canvas(64, 16, KIT)
    for x in (5, 54):
        pole(c, x, 2, 13, 5).h_line(x, x + 4, 14, 'K')
    c.box(1, 3, 62, 8, 'K', '*')
    for x in range(2, 62):
        if x // 6 % 2:
            c.rect(x, 4, x, 7, 'r')
    return c


def gates(s, only=''):
    """felled trees with a pole gate; pole gate over a path; hedge of thorns; wall of wax; fallen boulders, each shut and open; lightning; rope and barrier
    for guards. `only`: the first letters of the wanted ones (f p h w b l r), empty for all"""
    want = lambda k: not only or k in only
    two = lambda y0, xs: {(x, y) for x in xs for y in range(y0)}
    for k, name, draw, w, free in (('f', 'felled trees with a pole gate', felled, 6, (2, 3)), ('p', 'gate of lashed poles', pole_gate, 4, (1, 2)), ('b', 'fallen boulders', fallen, 4, (1, 2))):
        if want(k):
            bank = 'rock' if k == 'b' else 'kit'
            s.thing(name + (', whole' if k == 'b' else ', shut'), [Layer(draw(), bank)], 0, on=True)
            s.fitted(name + (', broken' if k == 'b' else ', open'), [Layer(draw(True), bank)], walk=two(2, free))
    if want('h'):
        hedge_of_thorns(s)
    if want('w'):
        s.thing('wall of wax', [Layer(wax(), 'kit')], 0, on=True)
        s.fitted('wall of wax, broken', [Layer(wax(True), 'kit')], over={(1, 1)}, walk={(1, 2)})
    if want('l'):
        s.thing('lightning', [Layer(lightning(), 'kit')], 1, on=True)
    if want('r'):
        put(s, 'guards\' rope', guard_rope(), on=True), put(s, 'barrier', barrier(), on=True)
