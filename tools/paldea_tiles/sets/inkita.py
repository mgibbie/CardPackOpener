import hisui_inside as old
import paldea_inside as inside
import paldea_kita as kita

WOOD = 'K 302424 p f8ecd0 P ecdcb8 q c8b088 D 9c6844 d 744832 e 4c3028 F e8dca0 f d4c484 l b0a064 m 3c7c80 M 2c5c68 n 204050 h e0c890 y f0c858'


def low_table():
    c = old.sheet(2, 1, 'wood')
    c.box(1, 2, 30, 11, 'K', 'H').h_line(2, 29, 3, 'I').h_line(2, 29, 10, 't').rect(3, 12, 5, 14, 'K').rect(26, 12, 28, 14, 'K')
    return c


def hearth():
    """a hearth let into the floor, a kettle on its hook over it, 2 x 2"""
    c = old.sheet(2, 2, 'glow')
    c.box(1, 4, 30, 30, 'K', 'B').box(4, 7, 27, 27, 'K', 'i').rect(5, 8, 26, 26, 'I')
    old.flame(c, 16, 22)
    old.ellipse(c, 16, 11, 5, 4, 'K'), old.ellipse(c, 16, 11, 4, 3, 'j'), c.v_line(16, 0, 7, 'K')
    return c


def drum():
    """a great drum on its rack, 2 x 3; two rows on the wall"""
    c = old.sheet(2, 3, 'cloth')
    for x in (4, 25):
        c.box(x, 30, x + 3, 46, 'K', 'O')
    old.ellipse(c, 15.5, 24, 15, 15, 'K'), old.ellipse(c, 15.5, 24, 14, 14, 'r'), old.ellipse(c, 15.5, 24, 11.4, 11.4, 'K'), old.ellipse(c, 15.5, 24, 10.6, 10.6, 'w'), old.ellipse(c, 13, 21, 5, 5, '*')
    return old.ellipse(c, 15.5, 24, 3, 3, 'R') or c


def face():
    """a mask on the wall, 1 x 2"""
    c = old.sheet(1, 2, 'cloth')
    old.ellipse(c, 7.5, 17, 6.6, 8, 'K'), old.ellipse(c, 7.5, 17, 5.6, 7, 'b'), old.ellipse(c, 6, 14, 2.6, 3, '*')
    c.rect(4, 15, 6, 16, 'K').rect(9, 15, 11, 16, 'K').h_line(4, 11, 21, 'K').dot(4, 20, 'w').dot(11, 20, 'w')
    for x in (3, 11):
        c.rect(x, 6, x + 1, 10, 'K')
    return c


def bed(k):
    c = old.sheet(1, 2, 'cloth')
    return old.futon(c, 0, 1, k, 16, 30)


def make(general):
    s = inside.room('Kita', WOOD, 'boards', 'wood')
    R = inside.R
    s.put('low table', low_table(), R, 0)
    s.put('hearth', hearth(), R, 0)
    s.put('drum', drum(), R, 2)
    s.put('mask on the wall', face(), R, 2)
    s.put('blue futon', bed('bB'), R, 0)
    s.put('red futon', bed('rR'), R, 0)
    s.put('red cushion', old.cushion('rR'), R, 0)
    s.put('blue cushion', old.cushion('bB'), R, 0)
    s.put('paper lamp', old.lamp(), R, 0, over=1)
    s.put('paper screen', old.screen(2), R, 0, over=1)
    inside.put_all(s, ['bookcase with things', 'counter', 'plant', 'desk with papers', 'kitchen'])
    inside.more(s, ['door'])
    return inside.end(s), 'the rooms of KITAKAMI: pale straw mats, dark wood, paper lamps, drums and masks'
