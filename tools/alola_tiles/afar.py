"""What one sees from high on Mount Lanakila: the other islands of Alola, small in the sea far below, and the white Paradise between them."""
import math

from canvas import Canvas

FAR = 'ffffff c9f8ee 7adfd6 f8e2b4 dcb888 c8d88c 98b860 6c9450 48703c 34503c a88c78 7c645c 5c4a4c d4d8e4 9ca4bc'.split()
F = dict(zip('*lcsSGgdDKrRkwW', range(1, 16)))


def far_island(w, h, seed=0, peak=0):
    """an island as a bird sees it, `w` tiles by `h`: foam and pale water round it, a rim of sand, woods on the hill; `peak`: a bare cone rises from the middle, so many pixels high"""
    c = Canvas(w * 16, h * 16, F)
    cx, cy, rx, ry = w * 8 - .5, h * 8 + peak * .35, w * 8 - 5, h * 8 - 4 - peak * .35

    def rim(x, y):
        a = math.atan2((y - cy) / ry, (x - cx) / rx)
        bays = 1 - .11 * (1 + math.sin(3 * a + seed)) - .06 * (1 + math.sin(5 * a + 2.1 * seed)) - .03 * math.sin(9 * a + seed)
        return (bays - math.hypot((x - cx) / rx, (y - cy) / ry)) * min(rx, ry)
    for y in range(h * 16):
        for x in range(w * 16):
            d = rim(x, y)
            if d < -2.5:
                continue
            if d < 0:
                k = 'c' if d < -1 or (x + y) % 5 else 'l'
            elif d < 1:
                k = '*'
            elif d < 2.6:
                k = 's' if rim(x + 2, y + 2) > d - 1 else 'S'
            else:
                sun = (cx - x) / rx + (cy - y) / ry * 1.3
                tuft = (x * 7 + y * 13 + (y // 3) * 5) % 11
                k = 'G' if sun > .35 and tuft < 7 else 'g' if sun > -.1 or tuft < 2 else 'd' if sun > -.55 or tuft < 5 else 'D'
                k = {'G': 'g', 'g': 'd', 'd': 'D'}.get(k, k) if tuft == 9 else k
            c.dot(x, y, k)
    if peak:
        top, foot = round(cy - ry * .5 - peak * .55), round(cy + 1)
        for y in range(top, foot + 1):
            half = 2 + (y - top) * .62
            for x in range(round(cx - half), round(cx + half) + 1):
                edge = abs(x - cx) > half - 1.2
                c.dot(x, y, 'R' if x > cx + half * .25 else 'r' if not edge or x < cx else 'k')
                if y > foot - 4 and (x * 5 + y * 3) % 4 < y - foot + 3:
                    c.dot(x, y, 'd' if x < cx else 'D')
        for x in range(round(cx) - 2, round(cx) + 3):
            c.dot(x, top, 'k')
    return c


def far_paradise():
    """the floating house of the Foundation, a white fleck on the sea; two tiles by one"""
    c = Canvas(32, 16, F)
    c.box(5, 9, 26, 12, 'l').h_line(3, 28, 13, 'c').h_line(7, 24, 14, 'l')
    c.box(6, 7, 25, 11, 'w').h_line(6, 25, 7, '*').h_line(6, 25, 11, 'W')
    c.box(11, 3, 20, 7, 'w').h_line(11, 20, 3, '*').v_line(20, 4, 7, 'W')
    c.box(14, 1, 17, 3, 'w').v_line(17, 1, 3, 'W')
    return c.h_line(8, 10, 9, 'W').h_line(21, 23, 9, 'W').h_line(13, 18, 5, 'c')
