"""RANSEI's rooms: dark posts and white plaster, floors of straw mats or boards, and what stands in them. The machinery is that of tools/paldea_tiles/paldea_inside.py;
four palettes are shared (wood, cloth, glass, glow), `home` is the room's own. A castle's two rooms (gate hall, lord's room) are one set in the kingdom's colours."""
import math

import hisui_inside as old
import paldea_inside as inside
from halls import UP
from hisui_inside import ball, ellipse, flame, line, polygon, sack, sheet, top

R, RUG = ['room'], 'carpet'
MATS = 'K 302424 p f8ecd0 P ecdcb8 q c8b088 D 9c6844 d 744832 e 4c3028 F e8dca0 f d4c484 l b0a064 m a83c3c M 842c34 n 5c2028 h e0c890 y f0c858'
SHOP = 'K 302428 p fcf4e0 P f0e0c0 q ccb490 D a87048 d 7c4c34 e 50302c F dcac74 f c8945c l 9c6c44 m 3c6c9c M 2c5080 n 20385c h e0c890 y f0c858'


def castle(wall='f8f4ec e8e0d8 bcb0b4', beam='9c6844 744832 4c3028', floor='d8b080 c49468 94684c', rug='c83c38 9c2c38 6c2030', gold='ecc864 f8dc70'):
    """the fifteen colours of a castle's rooms: plaster, beams, boards, the long carpet, gold"""
    return ' '.join('%s %s' % p for p in zip('KpPqDdeFflmMnhy', ('282028 %s %s %s %s %s' % (wall, beam, floor, rug, gold)).split()))


def room(name, colours=MATS, floor='boards', dado='wood', more=None):
    s = inside.room(name, colours, floor, dado, more)
    s.name = 'gTileset_RanseiIn' + name
    return s


# ---- castles

def hanging(tones='rR', mark='*'):
    """the kingdom's cloth, hung from a beam down the wall, 1 x 2"""
    c = sheet(1, 2, 'cloth')
    q, d = tones
    c.h_line(0, 15, 2, 'K').h_line(0, 15, 3, 'S').h_line(0, 15, 4, 'K')
    for x in range(2, 14):
        low = 28 - abs(x - 7.5) * .6
        for y in range(5, int(low)):
            c.dot(x, y, 'K' if x in (2, 13) else 's' if y in (6, int(low) - 3) else d if x > 10 else q)
        c.dot(x, int(low), 'K')
    return ellipse(c, 7.5, 15, 3.6, 3.6, mark) and ellipse(c, 7.5, 15, 1.6, 1.6, d) or c


def statue():
    """a beast of stone that sits on a block, 1 x 2"""
    c = sheet(1, 2, 'cloth')
    c.box(1, 23, 14, 30, 'K', 'v').h_line(2, 13, 24, 'w').h_line(2, 13, 29, 'V')
    ball(c, 7.5, 18, 5.4, '*wvV', 'K'), ball(c, 7.5, 9.5, 4.9, '*wvV', 'K')
    for x in (3, 10):
        c.rect(x, 2, x + 2, 6, 'K').rect(x + 1, 3, x + 1, 5, 'w')
    return c.dot(5, 9, 'K').dot(9, 9, 'K').h_line(6, 8, 12, 'K').v_line(5, 18, 22, 'V').v_line(10, 18, 22, 'V')


def seat():
    """the lord's seat: a flat cushion with gold tassels on a low dais, 3 x 2"""
    c = sheet(3, 2, 'cloth')
    c.box(0, 6, 47, 30, 'K', 'o').h_line(1, 46, 7, 's').h_line(1, 46, 25, 'K').rect(1, 26, 46, 29, 'O')
    c.box(10, 9, 37, 22, 'K', 'r').h_line(11, 36, 10, 's').rect(11, 19, 36, 21, 'R').box(18, 12, 29, 17, 'R', 'r')
    for x in (8, 36):
        c.box(x, 19, x + 3, 23, 'K', 's')
    return c


def painted_screen(kind='pine'):
    """a wide folding screen in gold leaf, 4 x 2: pines, waves, flames or bamboo"""
    c = sheet(4, 2, 'cloth')
    for k in range(4):
        x, u = k * 16, k % 2
        c.box(x, 1 + u, x + 15, 29 + u, 'K', 's').h_line(x + 1, x + 14, 2 + u, 'S').h_line(x + 1, x + 14, 27 + u, 'S').h_line(x + 1, x + 14, 28 + u, 'O')
    for k in range(4):
        x, m = k * 16 + 2, k * 16 + 8
        if kind == 'waves':
            for a in range(12):
                y = 17 + round(3 * math.sin((a + k * 5) * .8))
                c.rect(x + a, y, x + a, 26, 'b').dot(x + a, y, '*').dot(x + a, y + 1, 'w').dot(x + a, y + 6, 'B')
        elif kind == 'flames':
            for a in range(12):
                h = 4 + int(9 * abs(math.sin((a + k * 7) * .7)))
                c.rect(x + a, 26 - h, x + a, 26, 'r').rect(x + a, 26 - h // 2, x + a, 26, 'o')
        elif kind == 'bamboo':
            for a in (1 + k % 2, 6, 10):
                c.v_line(x + a, 5, 26, 'g').v_line(x + a + 1, 5, 26, 'G')
                for y in range(8 + a % 3, 26, 6):
                    c.h_line(x + a, x + a + 1, y, 'K')
        elif kind == 'moon':
            ellipse(c, m, 11, 4.4, 4.4, '*'), c.rect(x, 20, x + 11, 26, 'B').h_line(x + 2, x + 7, 22, 'b')
        elif kind == 'snow':
            polygon(c, ((m, 7), (m + 6, 26), (m - 6, 26)), 'v'), polygon(c, ((m, 7), (m + 2, 13), (m - 2, 13)), '*')
        else:
            line(c, m + 2, 26, m - 1, 12, 1, 'O')
            for a, b, r in ((m - 2, 10, 3.4), (m + 3, 15, 2.8)):
                ellipse(c, a, b, r + 1, r * .6, 'G'), ellipse(c, a, b - 1, r, r * .45, 'g')
    return c


def rack():
    """three long spears in a rack on the wall, 2 x 2"""
    c = sheet(2, 2, 'wood')
    for k, x in enumerate((6, 15, 24)):
        c.v_line(x, 7, 27, 'H').v_line(x + 1, 7, 27, 't').rect(x, 2, x + 1, 7, 'v').dot(x, 1, 'w').rect(x - 1, 8, x + 2, 9, 'r')
    for y in (13, 23):
        c.box(1, y, 30, y + 3, 'K', 'T')
    return c


def brazier():
    """an iron bowl with fire on three legs, 1 x 2"""
    c = sheet(1, 2, 'glow')
    for x in (3, 7, 11):
        c.rect(x, 22, x + 1, 30, 'K')
    c.fill(lambda x, y: 16 <= y <= 23 and abs(x - 7.5) <= 7 - (y - 16) * .6, 'K')
    c.fill(lambda x, y: 18 <= y <= 22 and abs(x - 7.5) <= 6 - (y - 16) * .6, lambda x, y: 'i' if x < 8 else 'k')
    return flame(c, 7, 17, False) and flame(c, 10, 16, False) or c


def castle_rooms(name, colours, tones='rR', kind='pine', floor='boards', more=()):
    """gate hall and lord's room of one kingdom"""
    s = room(name, colours, floor, 'wood')
    s.put('banner on the wall', hanging(tones), R, 2)
    s.put('stone beast', statue(), R, 0, over=1)
    s.put('seat', seat(), R + [RUG], 0)
    s.put('painted screen', painted_screen(kind), R + [RUG], 0, over=1)
    s.put('spears', rack(), R, 2)
    s.put('fire bowl', brazier(), R, 0, over=1)
    s.put('paper lamp', old.lamp(), R, 0, over=1)
    s.put('cushion', old.cushion(tones), R, 0)
    s.put('low table', low_table(), R, 0)
    inside.put_all(s, ['plant', 'bookcase'])
    props(s, 'door', *more)
    return inside.end(s)


# ---- homes and shops

def low_table(what=''):
    c = sheet(2, 1, 'wood')
    c.box(1, 2, 30, 11, 'K', 'H').h_line(2, 29, 3, 'I').h_line(2, 29, 10, 't').rect(3, 12, 5, 14, 'K').rect(26, 12, 28, 14, 'K')
    if what == 'pears':
        for x in (11, 16, 21):
            ellipse(c, x, 6, 2.6, 2.6, 'K'), ellipse(c, x, 6, 1.7, 1.7, 'y')
    if what == 'tickets':
        for k in range(4):
            c.box(8 + k % 2, 7 - k * 2, 20 + k % 2, 9 - k * 2, 'K', '*')
    if what == 'lute':
        ellipse(c, 11, 6, 5, 3.6, 'K'), ellipse(c, 11, 6, 4, 2.6, 'T'), c.rect(15, 5, 28, 6, 'u')
    return c


def hearth(bowls=True):
    """a hearth let into the floor, a kettle on its hook, bowls round it, 2 x 2"""
    c = sheet(2, 2, 'glow')
    c.box(1, 4, 30, 30, 'K', 'c').box(4, 7, 27, 27, 'K', 'i').rect(5, 8, 26, 26, 'I')
    flame(c, 16, 22)
    ellipse(c, 16, 11, 5, 4, 'K'), ellipse(c, 16, 11, 4, 3, 'j'), c.v_line(16, 0, 7, 'K')
    if bowls:
        for x, y in ((6, 10), (6, 24), (25, 10), (25, 24), (16, 27)):
            ellipse(c, x, y, 2.6, 2.2, 'K'), ellipse(c, x, y, 1.6, 1.2, 'B')
    return c


def bed(k='bB'):
    return old.futon(sheet(1, 2, 'cloth'), 0, 1, k, 16, 30)


def cogs():
    """the cogs of a mill on the wall, 4 x 3: two wheels that bite into each other, a shaft"""
    c = sheet(4, 3, 'wood')
    for cx, cy, r in ((19, 20, 17), (47, 30, 12)):
        for k in range(r):
            t = k * 2 * math.pi / r
            x, y = cx + r * math.cos(t), cy + r * math.sin(t)
            c.rect(int(x - 1), int(y - 1), int(x + 2), int(y + 2), 'K')
        ellipse(c, cx, cy, r, r, 'K'), ellipse(c, cx, cy, r - 1, r - 1, 'T'), ellipse(c, cx, cy, r - 4, r - 4, 'K'), ellipse(c, cx, cy, r - 5, r - 5, 'V')
        c.rect(cx - 2, cy - r + 3, cx + 2, cy + r - 3, 't').rect(cx - r + 3, cy - 2, cx + r - 3, cy + 2, 't')
        ellipse(c, cx, cy, 4, 4, 'K'), ellipse(c, cx, cy, 2.6, 2.6, 'H')
    return c


def sacks():
    c = sheet(2, 2, 'wood')
    sack(c, 1, 20, 14, 15), sack(c, 16, 19, 14, 15), sack(c, 8, 30, 15, 17)
    return c


def great_sack():
    """the clerk's sack, bigger than the clerk, 2 x 3"""
    c = sheet(2, 3, 'cloth')
    for y in range(4, 47):
        h = 7 - (y - 4) * .5 if y < 10 else 4 + (y - 10) * 1.1 if y < 20 else 15 - max(0, y - 41) * .6
        for x in range(32):
            d = min(h, 15.5) - abs(x - 15.5)
            if d >= 0:
                c.dot(x, y, 'K' if d < 1 or y in (4, 46) else 'r' if y in (10, 11) else 'O' if x > 24 or y > 43 else 'S' if x > 19 or y > 39 or (x + y * 2) % 19 == 0 else 's')
    return c.box(9, 26, 20, 34, 'S', 'o').h_line(11, 18, 29, 'O').h_line(11, 18, 31, 'O')


def sliding_door():
    """two leaves of paper in a frame, a mat before them, 2 x 3; one walks into it from the mat"""
    c = sheet(2, 3, 'wood')
    c.box(0, 3, 31, 31, 'K', 'T').h_line(1, 30, 4, 'H')
    for x in (3, 16):
        c.box(x, 7, x + 12, 31, 'K', '*')
        for y in (13, 19):
            c.h_line(x + 1, x + 11, y, 'v')
        c.v_line(x + 6, 8, 25, 'v').rect(x + 1, 26, x + 11, 30, 't')
    c.rect(13, 18, 14, 21, 'u').rect(17, 18, 18, 21, 'u')
    return c.box(3, 34, 28, 44, 'K', 'r').rect(5, 36, 26, 42, 'R').h_line(6, 25, 39, 'y')


def helmet():
    """a lord's helmet with gold horns on a stand, 1 x 2"""
    c = sheet(1, 2, 'wood')
    c.rect(7, 18, 8, 28, 'K').box(3, 28, 12, 30, 'K', 't')
    ellipse(c, 7.5, 14, 6.5, 6.5, 'K'), ellipse(c, 7.5, 13.5, 5.4, 5, 'C'), c.rect(1, 17, 14, 20, 'K').rect(2, 18, 13, 19, 'r')
    for k in range(5):
        c.rect(5 - k // 2 - 2, 8 - k, 6 - k // 2 - 2, 9 - k, 'y').rect(9 + k // 2 + 1, 8 - k, 10 + k // 2 + 1, 9 - k, 'y')
    return c.h_line(5, 10, 10, 'c')


def hay():
    c = sheet(3, 2, 'wood')
    for x in range(1, 47):
        h = 10 + round(13 * (1 - ((x - 23.5) / 24) ** 2) ** .5)
        for y in range(30 - h, 31):
            c.dot(x, y, 'K' if y in (30 - h, 30) or x in (1, 46) else 'IyIHy'[(x * 3 + y * 7) % 5] if (x + y) % 3 else 'T')
    return c


def ladder():
    c = sheet(1, 3, 'wood')
    for x in (3, 11):
        c.rect(x - 1, 0, x + 1, 46, 'K').v_line(x, 0, 45, 'H')
    for y in range(4, 46, 6):
        c.rect(4, y, 10, y + 2, 'K').h_line(4, 10, y + 1, 'T')
    return c


def furnace():
    """a smith's furnace of brick, a mouth with teeth of iron, 3 x 3, two rows on the wall"""
    c = sheet(3, 3, 'glow')
    c.box(2, 0, 45, 46, 'K', 'c').box(14, 0, 33, 8, 'K', 'C')
    for y in range(10, 46, 5):
        c.h_line(3, 44, y, 'C')
        for x in range(6 + y % 2 * 5, 45, 10):
            c.v_line(x, y - 4, y, 'C')
    ellipse(c, 23.5, 32, 14, 11, 'K'), ellipse(c, 23.5, 33, 12, 9, '4')
    flame(c, 17, 41, True), flame(c, 29, 41, True)
    for x in range(13, 36, 5):
        polygon(c, ((x, 23), (x + 3, 23), (x + 1, 28)), 'a')
    for x in (13, 31):
        c.box(x, 14, x + 3, 17, 'K', '2')
    return c


def anvil():
    c = sheet(1, 1, 'glow')
    return c.box(1, 3, 14, 7, 'K', 'b').h_line(2, 13, 4, 'B').rect(5, 8, 10, 10, 'K').box(3, 10, 12, 14, 'K', 'a')


def strongbox():
    """a strongbox behind bars in the wall, 3 x 2"""
    c = sheet(3, 2, 'glow')
    c.box(1, 4, 46, 30, 'K', 'k').box(12, 13, 35, 28, 'K', 'i').h_line(13, 34, 14, 'I').box(20, 17, 27, 23, 'K', '2').rect(23, 19, 24, 21, 'K')
    for x in range(5, 46, 6):
        c.v_line(x, 5, 29, 'j').v_line(x + 1, 5, 29, 'K')
    return c


def scales():
    c = sheet(1, 2, 'wood')
    c.rect(7, 8, 8, 27, 'K').box(4, 27, 11, 30, 'K', 'y').h_line(1, 14, 9, 'K').h_line(1, 14, 10, 'y')
    for x, y in ((0, 18), (9, 15)):
        c.v_line(x + 3, 11, y, 'K').rect(x, y, x + 6, y + 2, 'K').h_line(x + 1, x + 5, y + 1, 'y')
    return c


def rice_ball():
    """a rice ball as big as a child under a bell of glass, 2 x 3"""
    c = sheet(2, 3, 'glass')
    c.box(2, 38, 29, 46, 'K', 'Y').h_line(3, 28, 39, 'y')
    ellipse(c, 15.5, 20, 15, 18, 'K'), ellipse(c, 15.5, 20, 14, 17, 'a'), c.rect(1, 30, 30, 37, 0).box(1, 20, 30, 38, 'K', 'a')
    polygon(c, ((15, 9), (26, 34), (5, 34)), 'K'), polygon(c, ((15, 12), (24, 33), (7, 33)), '*'), c.box(10, 24, 21, 34, 'K', 'D')
    c.v_line(4, 14, 30, '*').v_line(5, 12, 20, '*')
    return c


def pots():
    c = sheet(2, 2, 'glow')
    c.box(0, 12, 31, 30, 'K', 'c').h_line(1, 30, 13, 'B')
    for x in (8, 23):
        ellipse(c, x, 12, 7, 5, 'K'), ellipse(c, x, 11, 6, 4, 'B'), ellipse(c, x, 10, 4, 2, 'j'), c.box(x - 4, 20, x + 4, 28, 'K', '4').rect(x - 2, 24, x + 2, 27, '2')
    return c


def bath(w=4):
    """a bath of stone with steam over it, w x 3"""
    c = sheet(w, 3, 'glass')
    e = w * 16 - 1
    c.box(0, 8, e, 46, 'K', 'v').h_line(1, e - 1, 9, 'w').box(5, 13, e - 5, 38, 'K', 'b').rect(6, 14, e - 6, 17, 'B').h_line(1, e - 1, 40, 'K')
    for x in range(7, e - 8, 11):
        c.h_line(x, x + 5, 24 + x % 7, 'A').h_line(x + 3, x + 7, 31 + x % 5, 'a').rect(x + 2, 2 + x % 4, x + 3, 9 + x % 4, 'w').rect(x + 4, 6 + x % 4, x + 5, 12 + x % 4, 'w')
    for x in range(8, e, 12):
        c.v_line(x, 41, 45, 'K')
    return c


def curtains():
    """a red and a blue curtain over two ways, 4 x 2"""
    c = sheet(4, 2, 'cloth')
    c.h_line(0, 63, 5, 'K').rect(0, 6, 63, 7, 'O').h_line(0, 63, 8, 'K')
    for x0, q, d in ((2, 'r', 'R'), (34, 'b', 'B')):
        c.rect(x0, 9, x0 + 27, 31, 'K')
        for k in range(3):
            c.rect(x0 + 1 + k * 9, 9, x0 + 8 + k * 9, 21, q).h_line(x0 + 1 + k * 9, x0 + 8 + k * 9, 21, d).v_line(x0 + 8 + k * 9, 9, 21, d)
        ellipse(c, x0 + 13, 15, 4, 4, '*')
    return c


def line_on_floor():
    c = sheet(1, 1, 'cloth')
    for y in range(0, 16, 1):
        c.rect(7, y, 8, y, '*' if y % 8 < 6 else 'v')
    return c


def oven_of_glass():
    """a glassblower's oven, round, white hot inside, 2 x 3"""
    c = sheet(2, 3, 'glow')
    ellipse(c, 15.5, 28, 15, 18, 'K'), ellipse(c, 15.5, 28, 14, 17, 'c'), c.rect(0, 46, 31, 47, 0)
    ellipse(c, 15.5, 32, 8, 7, 'K'), ellipse(c, 15.5, 32, 7, 6, '2'), ellipse(c, 15.5, 33, 4, 3, '1')
    return c.box(12, 0, 19, 11, 'K', 'C')


def flutes():
    """flutes of ash glass on two boards, 2 x 2, on the wall"""
    c = sheet(2, 2, 'glass')
    for y in (15, 28):
        c.rect(1, y, 30, y + 2, 'K').h_line(2, 29, y + 1, 'Y')
        for k, x in enumerate(range(3, 29, 5)):
            c.box(x, y - 9 + k % 3, x + 2, y - 1, 'K', 'arbpg'[(k + y) % 5])
    return c


def flower_pots(seed=0):
    c = sheet(2, 1, 'glass')
    for k, x in enumerate((1, 11, 21)):
        c.box(x, 9, x + 8, 14, 'K', 'Y').h_line(x + 1, x + 7, 10, 'y')
        ellipse(c, x + 4, 5, 4, 4, 'K'), ellipse(c, x + 4, 5, 3, 3, 'gG'[k % 2]), c.rect(x + 3, 3, x + 5, 4, 'rpy'[(k + seed) % 3])
    return c


def maze():
    """a plan of hedges drawn on the wall, 3 x 2"""
    c = sheet(3, 2, 'glass')
    c.box(1, 2, 46, 30, 'K', 'y')
    for k in range(4):
        a, b = 4 + k * 5, 5 + k * 3
        c.h_line(a, 47 - a, b, 'D').h_line(a, 47 - a, 32 - b, 'D').v_line(a, b, 32 - b, 'D').v_line(47 - a, b, 32 - b, 'D').rect(18 + k * 3, b if k % 2 else 32 - b, 20 + k * 3, b if k % 2 else 32 - b, 'y')
    for x, y in ((8, 9), (37, 14), (27, 25)):
        c.rect(x, y, x + 1, y + 1, 'r')
    return c


def washing():
    """pages hung on a string, 3 x 2, on the wall"""
    c = sheet(3, 2, 'wood')
    for x in range(48):
        c.dot(x, 6 + round(3 * math.sin(x / 47 * math.pi)), 'K')
    for k, x in enumerate((2, 13, 24, 35)):
        old.paper(c, x, 9 + (k in (1, 2)) * 2, 9, 12, seed=k), c.rect(x + 4, 7 + (k in (1, 2)) * 2, x + 5, 10 + (k in (1, 2)) * 2, 'r')
    return c


def seedlings():
    """a long table of seedlings, 3 x 2"""
    c = sheet(3, 2, 'glass')
    c.box(0, 6, 47, 22, 'K', 'Y').h_line(1, 46, 7, 'y').rect(2, 23, 5, 30, 'K').rect(42, 23, 45, 30, 'K')
    for y in (9, 15):
        c.rect(2, y + 2, 45, y + 5, 'K')
        for x in range(4, 45, 5):
            c.v_line(x, y, y + 3, 'G').dot(x - 1, y, 'g').dot(x + 1, y, 'g').dot(x, y - 1, 'gg'[x % 2])
    return c


def pan():
    c = sheet(2, 2, 'glow')
    c.box(2, 18, 29, 30, 'K', 'c').rect(8, 22, 23, 29, 'K').rect(9, 24, 22, 29, '3').rect(12, 26, 19, 29, '2')
    ellipse(c, 15.5, 13, 15, 8, 'K'), ellipse(c, 15.5, 12, 14, 7, 'i'), ellipse(c, 15.5, 12.5, 11, 5, 'k')
    ellipse(c, 14, 12, 6, 3, '3'), polygon(c, ((19, 12), (24, 8), (24, 16)), '3'), c.dot(10, 11, 'K')
    return c


def cotton(eyes=True):
    c = sheet(2, 2, 'cloth')
    for x, y, r in ((8, 21, 8), (23, 21, 8), (15, 13, 9)):
        ellipse(c, x, y, r, r, 'V')
    for x, y, r in ((8, 20, 7), (23, 20, 7), (15, 12, 8), (15, 22, 6)):
        ellipse(c, x, y, r, r, '*'), ellipse(c, x + 2, y + 3, r - 4, r - 5, 'w')
    return c.rect(11, 19, 12, 21, 'K').rect(18, 19, 19, 21, 'K') if eyes else c


def glass_floor():
    """a pane in the floor, a red fish under it, 3 x 2; walked on"""
    c = sheet(3, 2, 'glass')
    c.box(0, 0, 47, 31, 'B', 'b')
    for x in (16, 32):
        c.v_line(x, 0, 31, 'B')
    ellipse(c, 25, 16, 8, 5, 'r'), polygon(c, ((32, 16), (38, 11), (38, 21)), 'r'), c.dot(20, 15, 'K').rect(23, 10, 26, 11, 'y')
    for x, y in ((4, 5), (36, 25), (9, 23), (38, 4)):
        c.h_line(x, x + 4, y, 'A').dot(x, y + 1, 'a')
    return c


def ship():
    """a ship on its stocks, as long as the room, 7 x 4"""
    c = sheet(7, 4, 'wood')
    for x in range(2, 110):
        u = (x - 56) / 54
        t, b = round(22 - 14 * abs(u) ** 2.4), round(54 - 16 * abs(u) ** 3)
        for y in range(t, b + 1):
            k = y - t
            c.dot(x, y, 'K' if y in (t, b) or k % 7 == 6 else 'I' if k == 1 else 'H' if k < 7 else 'T' if k < 20 else 't')
    for x in range(18, 100, 16):
        c.rect(x, 8, x + 2, 24, 'K').v_line(x + 1, 9, 23, 'T')
    for x in (26, 54, 82):
        c.rect(x, 52, x + 5, 62, 'K').rect(x + 1, 53, x + 4, 61, 'u')
    return c


def hand_wheel():
    """the great wheel of a sluice, 2 x 2, on the wall"""
    c = sheet(2, 2, 'glow')
    for r, i in ((15, 'K'), (14, 'a'), (12, 'K')):
        ellipse(c, 15.5, 15.5, r, r, i)
    ellipse(c, 15.5, 15.5, 11, 11, 0) if False else ellipse(c, 15.5, 15.5, 11, 11, 'k')
    for k in range(4):
        t = k * math.pi / 4
        line(c, 15.5 - 11 * math.cos(t), 15.5 - 11 * math.sin(t), 15.5 + 11 * math.cos(t), 15.5 + 11 * math.sin(t), 1, 'A')
    return ellipse(c, 15.5, 15.5, 4, 4, 'K') and ellipse(c, 15.5, 15.5, 2.6, 2.6, '2') or c


def chart():
    c = sheet(2, 2, 'glass')
    c.box(1, 5, 30, 26, 'K', 'y')
    for x in range(4, 29, 6):
        c.v_line(x, 7, 24, 'b')
    for y in range(8, 25, 5):
        c.h_line(3, 28, y, 'b')
    return c.rect(21, 9, 24, 12, 'r')


def healer():
    """the healer's desk of a Lodge: a tray for six BALLs, jars of herbs, 4 x 2"""
    c = sheet(4, 2, 'cloth')
    c.box(0, 6, 63, 30, 'K', 'o').h_line(1, 62, 7, 's').h_line(1, 62, 18, 'K').rect(1, 19, 62, 29, 'O').rect(1, 19, 62, 21, 'r').h_line(1, 62, 22, 'K')
    for x in range(8, 30, 8):
        for y in (10, 15):
            c.rect(x - 2, y - 2, x + 2, y + 2, 'K').rect(x - 1, y - 2, x + 1, y - 1, 'r').rect(x - 1, y + 1, x + 1, y + 2, '*')
    for x, i in ((38, 'g'), (46, 'b'), (54, 's')):
        c.box(x, 4, x + 5, 15, 'K', i).h_line(x + 1, x + 4, 5, '*')
    return c


PROPS = {        # name: (picture, rows on the wall, rows over the player)
    'low table': (low_table, 0, 0), 'table with pears': (lambda: low_table('pears'), 0, 0), 'pile of tickets': (lambda: low_table('tickets'), 0, 0), 'table with a lute': (lambda: low_table('lute'), 0, 0),
    'hearth with bowls': (hearth, 0, 0), 'hearth': (lambda: hearth(False), 0, 0), 'blue futon': (bed, 0, 0), 'red futon': (lambda: bed('rR'), 0, 0), 'green futon': (lambda: bed('gG'), 0, 0),
    'red cushion': (old.cushion, 0, 0), 'blue cushion': (lambda: old.cushion('bB'), 0, 0), 'paper lamp': (old.lamp, 0, 1), 'paper screen': (lambda: old.screen(2), 0, 1),
    'cogs': (cogs, 2, 0), 'sacks': (sacks, 0, 1), 'great sack': (great_sack, 0, 1), 'helmet on a stand': (helmet, 0, 1), 'heap of hay': (hay, 0, 1), 'ladder': (ladder, 2, 0), 'furnace': (furnace, 2, 0), 'anvil': (anvil, 0, 0),
    'strongbox': (strongbox, 2, 0), 'scales': (scales, 0, 1), 'great rice ball': (rice_ball, 0, 1), 'rice pots': (pots, 0, 0), 'bath': (bath, 0, 0), 'two curtains': (curtains, 2, 0), 'line on the floor': (line_on_floor, 0, 0),
    'glass oven': (oven_of_glass, 0, 1), 'shelf of flutes': (flutes, 2, 0), 'flower pots': (flower_pots, 0, 0), 'more flower pots': (lambda: flower_pots(1), 0, 0), 'plan of the maze': (maze, 2, 0), 'pages on a string': (washing, 2, 0),
    'table of seedlings': (seedlings, 0, 0), 'great pan': (pan, 0, 0), 'heap of cotton': (lambda: cotton(False), 0, 0), 'cotton with eyes': (cotton, 0, 0), 'glass in the floor': (glass_floor, 0, 0), 'ship on its stocks': (ship, 0, 1),
    'hand wheel': (hand_wheel, 2, 0), 'chart of the dykes': (chart, 2, 0), "healer's desk": (healer, 0, 0), 'spears': (rack, 2, 0), 'fire bowl': (brazier, 0, 1), 'stone beast': (statue, 0, 1),
}
WALKED = ('line on the floor', 'glass in the floor', 'map in the floor')


def props(s, *names):
    for n in names:
        if n == 'door':
            s.put(n, sliding_door(), R, 2, solid=[[1, 1], [1, 1], [0, 0]], door=(0, 2), doors=[[0, 2], [1, 2]], way={(0, 2): UP, (1, 2): UP})
            continue
        if n == 'stairs up':
            inside.stair(s, n, True)
            continue
        f, wall, over = PROPS[n]
        c = f()
        s.put(n, c, R, wall, over=over, **({'solid': [[0] * (c.w // 16) for _ in range(c.h // 16)]} if n in WALKED else {}))
    return s
