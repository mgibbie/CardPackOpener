"""GalarTables: the two eating houses of GALAR that are more than a cafe: the dining room of a ship (THE CAPTAIN'S TABLE of HULBURY) with a tank of
fish and the chairman's table by the window; a steak house (BOB'S YOUR UNCLE of CIRCHESTER) under an old cloth of two sad heroes."""
import suppers_things as t
from galar_inside import dark, hall, planks, rug
from goods import CLOTH, also

SHIP = 'K 2c3850 a 6c9cc8 b 5c8cbc c 4470a0 w f4f8fc m d0dcec n 90a4c4 y f0c868 l ecc490 s e0b47c j c09060 h 9c7050'
BRICK = 'K 38282c a c07860 b b06850 c 905040 d d89478 w a06c48 m 805038 n 603c30 y d8a868 l b88058 s a87048 j 8c5840 h 704434'

WEAVE = 'K 3c3048 * ffffff f f8d0a8 g b8b0cc k 5c5074 r e06858 R a03c50 o e89048 y f0d078 b 84c4f0 B 4870c0 C 38549c v 9478bc t 8c5c44'


def hull(part):
    """blue planks from end to end, a white rail, white panels below"""
    def colour(x, y):
        if part == 'top' and y < 6:
            return 'K' if y < 2 else 'w' if y < 4 else 'm' if y == 4 else 'K'
        if part == 'low':
            return 'K' if y in (0, 15) else 'y' if y in (1, 2) else 'n' if y == 3 or x == 15 else 'w' if x == 0 else 'm' if y == 14 else 'w'
        return 'c' if y % 8 == 7 else 'a' if y % 8 == 0 else 'b'
    return colour


def bricks(part):
    """red bricks over dark panels"""
    def colour(x, y):
        if part == 'top' and y < 5:
            return 'K' if y < 2 else 'w' if y == 2 else 'm' if y == 3 else 'K'
        if part == 'low':
            return 'K' if y in (0, 15) else 'y' if y == 1 else 'n' if y in (3, 14) or x in (0, 15) or x in (3, 12) and 5 < y < 13 or y in (5, 13) and 2 < x < 13 else 'w' if y == 2 else 'm'
        row, v = y // 5, y % 5
        if y == 15 or v == 4 or (x + row * 8) % 16 == 15:
            return 'c'
        return 'd' if v == 0 and (x + row * 8) % 16 < 5 else 'a' if (x + row * 8) // 16 % 2 == row % 2 else 'b'
    return colour


def make(general):
    del general
    s = hall('Tables', {'cloth': also(CLOTH, w='g', V='k'), 'ship': SHIP, 'weave': WEAVE, 'brick': BRICK})
    s.wall('ship', 'S', 'blue planks over white panels', 'ship', hull('top'), hull('mid'), hull('low'))
    s.floor('ship', 's', "a ship's deck", 'ship', planks('l', 's', 'j', 's'), dark('ls sj jh'), 'ru')
    s.wall('brick', 'B', 'red bricks over dark panels', 'brick', bricks('top'), bricks('mid'), bricks('low'))
    s.floor('brick', 'b', 'dark boards', 'brick', planks('l', 's', 'j', 's'), dark('ls sj jh'), 'ru')
    s.rug('r', 'red carpet', 'cloth', rug('K', 'y', 'R', 'r'))
    s.rug('u', 'blue carpet', 'cloth', rug('K', '*', 'B', 'b'))
    ship, brick, both = ['ship', 'blue carpet'], ['brick', 'red carpet'], ['ship', 'brick', 'blue carpet', 'red carpet']
    s.put('tank of fish', t.fish_tank(s), ['ship'], wall=3)
    s.put('window on the sea', t.sea_window(s), ['ship'], wall=3)
    s.put('porthole', t.porthole(s), ['ship'], rows=['top', 'mid'])
    s.put("ship's wheel", t.wheel(s), ['ship'], rows=['top', 'mid'])
    s.put('anchor', t.anchor(s), ['ship'], rows=['top', 'mid'])
    s.put('counter with the catch', t.counter(s, True), ['ship'], solid=[[1, 0, 0, 0, 1], [1] * 5])
    s.put('table with fish', t.laid_table(s, 'sea'), ship)
    s.put('table with a crab', t.laid_table(s, 'crab'), ship)
    s.put("the chairman's table", t.laid_table(s, 'rose'), ship + ['red carpet'])
    s.put('cloth of the sad heroes', t.sad_heroes(s), ['brick'], wall=3)
    s.put('grill', t.grill(s), ['brick'], wall=3)
    s.put('horned head', t.horns(s), ['brick'], rows=['top', 'mid'])
    s.put('wall lamp', t.wall_lamp(s), ['brick', 'ship'], rows=['top', 'mid'])
    s.put('counter with the roast', t.counter(s, False), ['brick'], solid=[[1, 0, 0, 0, 1], [1] * 5])
    s.put('table with steaks', t.laid_table(s, 'steak'), brick)
    s.put('barrel', t.barrel(s), ['brick', 'ship'])
    s.put('chair, faces right', t.chair(s, 'right'), both)
    s.put('chair, faces left', t.chair(s, 'left'), both)
    s.mat('cloth', 'K', 'g', 't', 'o', 'ship', (2,))
    return s, ("Two eating houses of GALAR; walls are three rows, one look a room. S s the dining room of a ship: blue planks and a deck; B b a steak house: red bricks and dark boards. Carpets r and u (4x4 or more). "
               'The cook stands in the first row of a counter. What is in both is named "<name> on brick" for the steak house where the bare name is the ship\'s.')
