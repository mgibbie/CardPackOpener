"""Single buildings that a traveller knows an island by."""
from canvas import Canvas
from parts import GLASS_DOOR


def lighthouse():
    """a white tower on a round foot, a lamp room behind glass; three wide and eight high (white.py's letters)"""
    c = Canvas(48, 128)
    for y in range(40, 124):
        h = 11 + (y - 40) * 7 // 84
        for x in range(24 - h, 24 + h):
            t = (x + .5 - 24) / h
            band = 66 <= y < 80 or 94 <= y < 108
            c.dot(x, y, ('*' if t < -.6 else 'w' if t < .1 else 'W' if t < .5 else 'v' if t < .8 else 'V') if not band else ('r' if t < -.6 else 'q' if t < .1 else 'Q' if t < .8 else '5' if False else 'Q'))
        c.dot(24 - h, y, 'K').dot(23 + h, y, 'K')
    for y in (66, 79, 94, 107):
        h = 11 + (y - 40) * 7 // 84
        c.h_line(24 - h, 23 + h, y, 'K')
    c.box(9, 35, 38, 41, 'K', 'w').h_line(10, 37, 36, '*').h_line(10, 37, 40, 'V')
    for x in range(10, 38, 4):
        c.v_line(x, 29, 35, 'K')
    c.h_line(9, 38, 29, 'K')
    c.box(15, 17, 32, 35, 'K', 'g').rect(22, 18, 25, 34, 'e').rect(23, 20, 24, 32, '*').rect(28, 18, 31, 34, 'G')
    for x in (20, 27):
        c.v_line(x, 18, 34, 'K')
    for k, h in enumerate((2, 4, 6, 8, 9, 10, 11, 11)):
        c.h_line(24 - h, 23 + h, 9 + k, 'q').h_line(24 - h, 24 - h // 2, 9 + k, 'R').h_line(24 + h // 2, 23 + h, 9 + k, 'Q').dot(24 - h, 9 + k, 'K').dot(23 + h, 9 + k, 'K')
    c.h_line(12, 35, 17, 'K').h_line(22, 25, 8, 'K').rect(23, 2, 24, 8, 'K')
    for y in (54, 86):
        c.box(21, y, 26, y + 7, 'K', 'G').rect(22, y + 1, 23, y + 3, 'g')
    c.box(1, 121, 46, 127, 'K', 'V').h_line(2, 45, 122, 'v').h_line(2, 45, 123, 'v')
    c.art(16, 111, GLASS_DOOR)
    return c.rect(16, 127, 31, 127, 'K')
