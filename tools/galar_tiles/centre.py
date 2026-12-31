"""GalarCentre: Hoenn's POKéMON CENTER as it is, with what every one in GALAR has: the red ROTOMI machine, a curtain for the fitting room and
shelves for the shop. Hoenn's own tiles keep their numbers."""
import furniture as f
from build import extend
from galar_inside import ellipse, oval, polygon
from canvas import Canvas


def rotomi():
    """a red machine with the face of a POKéMON that lives in it on its screen, two wide and three high"""
    c = Canvas(32, 48, f.GEAR)
    polygon(c, [(15.5, -1), (22, 9), (9, 9)], 'K')
    polygon(c, [(15.5, 2), (20, 9), (11, 9)], 'o')
    c.fill(oval(15.5, 17, 15.5, 12.5), 'K').rect(0, 17, 31, 44, 'K')
    c.fill(oval(15.5, 17, 14.5, 11.5), 'r').rect(1, 17, 30, 43, 'r')
    c.fill(lambda x, y: oval(15.5, 17, 14.5, 11.5)(x, y) and x + y < 18, 'o').v_line(1, 17, 42, 'o').rect(28, 18, 30, 43, 'R').v_line(27, 10, 26, 'R')
    c.fill(lambda x, y: oval(15.5, 17.5, 11.5, 9)(x, y), 'K').rect(4, 17, 27, 27, 'K')
    c.fill(lambda x, y: oval(15.5, 17.5, 10.5, 8)(x, y) or 5 <= x <= 26 and 17 <= y <= 26, lambda x, y: 'c' if x + y < 25 else 'b')
    for x in (11, 20):
        ellipse(c, x, 17, 3.6, 3.9, lambda p, q, e: 'K' if e > .8 else '*')
        c.rect(x - (x > 15), 16, x + (x < 15), 18, 'B')
    c.h_line(13, 18, 23, 'K').rect(12, 22, 12, 22, 'K').rect(19, 22, 19, 22, 'K').h_line(14, 17, 24, '*')
    c.box(0, 29, 31, 35, 'K', 'w').h_line(1, 30, 30, '*').h_line(1, 30, 34, 'g')
    for i, k in enumerate('ybybn'):
        c.rect(4 + i * 5, 32, 6 + i * 5, 33, k)
    c.box(8, 37, 23, 41, 'K', 'k').h_line(11, 20, 39, 'y')
    return c.box(1, 43, 30, 46, 'K', 'R').h_line(2, 29, 47, 'K')


def make(general):
    del general
    s = extend('gTileset_GalarCentre', 'pokemon_center', {12: ('gear', f.GEAR_COLOURS)}, of='gTileset_Building', keep='gTileset_PokemonCenter')
    wall = (523, 531, 544)
    s.stand('fitting room', f.curtain(), 'gear', wall, 1)
    s.stand('shelves of goods', f.rack_of_goods(), 'gear', wall)
    s.stand('Rotomi machine', rotomi(), 'gear', wall)
    s.things['shop counters'] = {'ids': [[717, 718, 718, 718, 719], [725, 726, 736, 726, 727]], 'solid': [[1, 0, 1, 0, 1], [1, 1, 1, 1, 1]]}      # Hoenn's own tiles
    return s, ("Hoenn's PokemonCenter set whole (its letters and things, the same tile numbers) with GALAR's red ROTOMI machine (2x3, y 0, in place of the computer), a fitting room's curtain and shelves of goods "
               'for the wall behind the shop counter. The room narrows at the corners: c in the row under both ends of the wall and in both corners of the last row.')
