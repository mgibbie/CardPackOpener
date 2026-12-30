"""Pictures in palette numbers: 0 is clear, 1 to 15 are the colours of whatever palette the picture is given later.

The same picture can so be a blue-roofed house and a green-roofed one without one more tile. A letter in the small drawings
below stands for a number; every palette for houses keeps the same order:

    K 1 outline    r R q Q 2-5 roof, light to deep    w W v V 6-9 wall, light to deep    g G 10-11 glass
    t T 12-13 wood, light and dark                    * 14 white                         e 15 accent
"""
import numpy as np

HOUSE = {' ': 0, 'K': 1, 'r': 2, 'R': 3, 'q': 4, 'Q': 5, 'w': 6, 'W': 7, 'v': 8, 'V': 9, 'g': 10, 'G': 11, 't': 12, 'T': 13, '*': 14, 'e': 15}


class Canvas:
    def __init__(self, w, h, letters=HOUSE):
        self.w, self.h, self.letters = w, h, letters
        self.px = np.zeros((h, w), np.uint8)

    def n(self, c):
        return c if isinstance(c, (int, np.integer)) else self.letters[c]

    def dot(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[y, x] = self.n(c)
        return self

    def get(self, x, y):
        return int(self.px[y, x]) if 0 <= x < self.w and 0 <= y < self.h else 0

    def rect(self, x0, y0, x1, y1, c):
        """both ends are inside"""
        self.px[max(0, y0):max(0, y1 + 1), max(0, x0):max(0, x1 + 1)] = self.n(c)
        return self

    def h_line(self, x0, x1, y, c):
        return self.rect(x0, y, x1, y, c)

    def v_line(self, x, y0, y1, c):
        return self.rect(x, y0, x, y1, c)

    def box(self, x0, y0, x1, y1, line, fill=None):
        if fill is not None:
            self.rect(x0, y0, x1, y1, fill)
        self.h_line(x0, x1, y0, line).h_line(x0, x1, y1, line)
        return self.v_line(x0, y0, y1, line).v_line(x1, y0, y1, line)

    def art(self, x, y, rows, swap=None, flip=False):
        """a small drawing in letters; a space leaves what is there, _ makes it clear"""
        for j, row in enumerate(rows):
            for i, c in enumerate(row[::-1] if flip else row):
                if c != ' ':
                    self.dot(x + i, y + j, 0 if c == '_' else (swap or {}).get(c, c))
        return self

    def paste(self, other, x, y, flip=False):
        for j in range(other.h):
            for i in range(other.w):
                v = other.px[j, other.w - 1 - i if flip else i]
                if v:
                    self.dot(x + i, y + j, int(v))
        return self

    def fill(self, inside, colour, box=None):
        """colour(x, y) wherever inside(x, y)"""
        x0, y0, x1, y1 = box or (0, 0, self.w - 1, self.h - 1)
        for y in range(max(0, y0), min(self.h, y1 + 1)):
            for x in range(max(0, x0), min(self.w, x1 + 1)):
                if inside(x, y):
                    c = colour(x, y) if callable(colour) else colour
                    if c is not None:
                        self.px[y, x] = self.n(c)
        return self

    def outline(self, c, inside=True, box=None):
        """a one pixel edge in colour c along the picture's own border (inside it, or just outside)"""
        solid = self.px > 0
        p = np.pad(solid, 1)
        near = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
        if inside:
            q = np.pad(solid, 1, constant_values=True)      # the frame is no edge: a big thing may run on
            near = q[:-2, 1:-1], q[2:, 1:-1], q[1:-1, :-2], q[1:-1, 2:]
            edge = solid & ~(near[0] & near[1] & near[2] & near[3])
        else:
            edge = ~solid & (near[0] | near[1] | near[2] | near[3])
        if box:
            m = np.zeros_like(edge)
            m[box[1]:box[3] + 1, box[0]:box[2] + 1] = True
            edge &= m
        self.px[edge] = self.n(c)
        return self

    def mirror(self):
        """the left half over to the right"""
        half = self.w // 2
        self.px[:, self.w - half:] = self.px[:, :half][:, ::-1]
        return self

    def copy(self):
        c = Canvas(self.w, self.h, self.letters)
        c.px = self.px.copy()
        return c

    def picture(self, colours, scale=1, back=(115, 197, 164)):
        from PIL import Image
        table = np.array([back] + [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in colours] + [(255, 0, 255)] * (15 - len(colours)), np.uint8)
        return Image.fromarray(table[self.px]).resize((self.w * scale, self.h * scale), 0)
