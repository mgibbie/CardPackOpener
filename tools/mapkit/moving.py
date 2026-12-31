"""The motion of a region whose tilesets we draw ourselves: water, falls, fire, lights, belts.

  python -B -m tools.mapkit.moving <REGION> --data <folder with tilesets> --out <folder>
      [--tree <checkout>]    where tools/<region>_tiles/moving.py, mapkit/sheets and regions/<REGION> lie (default: this one)
      [--games <folder>]     where the source games' own _anim.json lie when overworld/data has none yet
      [--look <folder>]      draw every moving thing as a film strip, 4x
      [--only <regex>]       only these sets (the index then keeps the others)

tools/<region>_tiles/moving.py is a table of plain data, no imports:
  MOVES = [(sets, things, motion or [motions])]    the first line that fits a set and a thing counts; both are regular
          expressions. A thing is a stamp's name as in mapkit/sheets, or a letter as "L:<letter> <name>".
  STILL = [(sets, things, why)]                    what looks as if it should move and does not
  SEA   = [four tiles]                             General's open water as our sheets have it baked in (default 448 449 454 455)
  FOAM  = {group: {entry: entry}}                  a group of General's that our own first sets draw with another palette: its colours there
  A motion is a dict: name, do (one kind or several), n (frames), ms, rest (turns the still picture is held at the end),
  also ([more steps, one after the other, in the same film]) and what its kinds take; '<kind>.<key>' is for that kind alone.
  do      swell    a surface: ax ay (pixels), long (pixels a wave), wink (light dashes come and go), lap (foam colour at the rim)
          glint    short dashes open and close on it: at [(x, y)] in a block, lap (their colour)
          roll     the picture runs round: way, turns; runs (every line in itself) or long + tex (first line of the pattern)
          drift    what is of the ink goes along over the ground behind it: way, over (inks it may cross), long, turns
          sway     rows bend: a, lift (pixels), long, hold (bottom top none: the end that stays), together (all alike);
                   side: columns bend instead, as a flag's do, and top is its left end
          pulse    colours climb on their ramp: a (steps), by (whose turn: all each x -x y -y xy r -r), long, middle, flat,
                   shape (wave; up: lighter and back; run: a light that passes); ramp (the colours in order), more (colours it may use)
          twinkle  small lights shrink and grow, each in its turn: spot (the largest that does)
          spin     a wheel goes round by one of its arms: round (x, y, r), arms, back
          rings    rings round a middle breathe: a, long (0: all at once), middle, flat (1.6: an ellipse)
  who     ink      blue white fire glow red gold green violet pale dark any, '#rrggbb', entries '9:12-15'; '!' takes away
          part but [[x0, y0, x1, y1], ..] only (not) these pieces, in pixels; each part is a step of its own.  round (x, y, r)
          body     a surface: 'auto' or its colours, with the patches it holds up to `spot` pixels
          least most  only patches of the ink of so many pixels
          share    move a tile although something still has it too

Frame 0 is always the sheet's own picture. Tiles copied from the source games (whole, or the sea round a boat) take
that game's own frames. A tile that stands in two pictures which would move it differently follows the most of them.
"""
import argparse
import collections
import glob
import importlib.util
import json
import math
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
sys.dont_write_bytecode = True
import tile_motion_kit as kit  # noqa: E402

EMPTY = -1
WATER = {0x10, 0x11, 0x12, 0x13, 0x14, 0x15, 0x16, 0x17, 0x19, 0x50, 0x51, 0x52, 0x53}   # the engine's behaviours
MUST = re.compile(r'\b(water|waterfall|firefall|fall|sea|stream|river|pond|pool|lake|fountain|spring|lava|fire|flame|torch|candles?|hearth|steam|belt|arrow that|channel|surf|breaker)\b', re.I)
SHORE = 'General_SandWaterEdge'     # some of its tiles are plain sand between two waves
OURS = {'emerald': ('gTileset_General', 'gTileset_Cave', 'gTileset_Building')}


# ---------- colours ----------
def rgb(text):
    return int(text[1:7], 16)


def parts(c):
    return c >> 16 & 255, c >> 8 & 255, c & 255


def light(c):
    r, g, b = parts(c)
    return .3 * r + .59 * g + .11 * b


def kind_of(c):
    """the names of ink a colour goes by"""
    r, g, b = parts(c)
    hi, lo = max(r, g, b), min(r, g, b)
    out = {'any'}
    if lo > 205 and hi - lo < 45:
        out.add('white')
    if lo > 150:
        out.add('pale')
    if light(c) < 80:
        out.add('dark')
    if hi - lo > 24:
        if b == hi and g >= r - 8 and not (r > g):
            out.add('blue')
        if g == hi and b > r + 24:
            out.add('blue')
        if r == hi and g >= b and r > 150 and r - b > 60:
            out.add('fire')
            out.add('gold' if g > r * .62 else 'red')
            if light(c) > 158:
                out.add('glow')
        if r == hi and g < 110 and b < 130 and r > 90:
            out.add('red')
        if g == hi and b <= r + 24:
            out.add('green')
        if b > g + 16 and r > g + 8:
            out.add('violet')
    return out


def ink_of(spec):
    """'blue white !#73a4cd 9:12-15' -> f(colour, palette, entry)"""
    want, less = [], []
    for w in (spec or 'any').split():
        to = less if w[0] == '!' else want
        w = w.lstrip('!')
        if w[0] == '#':
            to.append(lambda c, p, i, v=rgb(w): c == v)
        elif ':' in w:
            p0, r = w.split(':')
            a, _, b = r.partition('-')
            to.append(lambda c, p, i, p0=int(p0), a=int(a), b=int(b or a): p == p0 and a <= i <= b)
        else:
            to.append(lambda c, p, i, w=w: w in kind_of(c))
    return lambda c, p, i: (not want or any(f(c, p, i) for f in want)) and not any(f(c, p, i) for f in less)


# ---------- a picture made of blocks ----------
class Scene:
    """Blocks as they stand together. One layer at a time: col the colours (EMPTY: see through), tile the set's own tile
    number (or -1), at the pixel of the tile, pal and ent the palette and its entry."""
    def __init__(self, pair, ids):
        h, w = len(ids), max(len(r) for r in ids)
        self.layers = []
        for k in (0, 1):
            col, tile, at, pal, ent = (np.full((h * 16, w * 16), v) for v in (EMPTY, -1, 0, 0, 0))
            for r, row in enumerate(ids):
                for c, b in enumerate(row):
                    if b is None or b < 0:
                        continue
                    for q in range(4):
                        e = pair.entry(b, k * 4 + q)
                        if e:
                            y, x = r * 16 + q // 2 * 8, c * 16 + q % 2 * 8
                            s = np.s_[y:y + 8, x:x + 8]
                            col[s], tile[s], at[s], pal[s], ent[s] = pair.piece(e)
            self.layers.append((col, tile, at, pal, ent))


class Pair:
    """A set of ours with the first set it is drawn beside; its tiles as colours."""
    def __init__(self, sheet, folders):
        self.set = sheet['set']
        self.game = sheet.get('game', 'emerald')
        self.lay = {'game': self.game, 'primary_tileset': sheet.get('dress') or sheet.get('primary') or 'gTileset_General',
                    'secondary_tileset': self.set, 'width': 1, 'height': 1, 'map': [[0]]}
        self.stage = kit.Stage(self.lay, folders)
        self.stem = kit.stem_of(self.set, self.game)
        self.first, self.own = self.stage.sides
        self.count = self.stage.count
        self.idx = [np.array(t) for t in self.own['idx']]
        self.cache = {}

    def entry(self, block, k):
        s, i = (self.first, block) if block < self.count else (self.own, block - self.count)
        t = s['tiles'][i] if i < len(s['tiles']) else None
        return t[k] if t else 0

    def piece(self, e):
        if e not in self.cache:
            i, p = e & 0x3FF, e >> 12 & 15
            s = self.first if i < self.count else self.own
            px = np.array(s['idx'][i % self.count if i < self.count else (i - self.count) % s['per']]).reshape(8, 8) if s['idx'] else np.zeros((8, 8), int)
            at = np.arange(64).reshape(8, 8)
            if e & 0x400:
                px, at = px[:, ::-1], at[:, ::-1]
            if e & 0x800:
                px, at = px[::-1], at[::-1]
            cols = np.array([EMPTY] + [rgb(c) for c in s['pals'][p][1:]])
            self.cache[e] = cols[px], np.full((8, 8), i - self.count if i >= self.count else -1), at, np.full((8, 8), p), px
        return self.cache[e]

    def entry_for(self, pal, c, was):
        """the entry of a palette nearest to a colour, and how far off it is; the old one if that is the colour"""
        if c == EMPTY:
            return 0, 0
        cols = [rgb(v) for v in self.own['pals'][pal]]
        if was and cols[was] == c:
            return was, 0
        far = lambda i: sum((a - b) ** 2 for a, b in zip(parts(cols[i]), parts(c)))
        best = min(range(1, 16), key=far)
        return best, far(best)


# ---------- kinds of motion: each takes the frames so far and gives them moved ----------
class Step:
    """What a kind of motion works with: the pixels that take part, the open surface round about, the colours there are."""
    def __init__(self, m, kind, mask, open_, have, wrap, other):
        self.m, self.kind, self.mask, self.open, self.have, self.wrap, self.other = m, kind, mask, open_, have, wrap, other
        h, w = mask.shape
        p = m.get('part')
        self.box = (p[0][1], min(h, p[0][3]), p[0][0], min(w, p[0][2])) if p else (0, h, 0, w)

    def get(self, name, other=None):
        return self.m.get(self.kind + '.' + name, self.m.get(name, other))


def mark(x, y, n):
    return (x * 7 + y * 11 + (x * y) % 5) % n


def blobs(mask, wrap=False):
    """every pixel of a mask with the number of the patch it belongs to (0: none), and the patches' first pixels"""
    h, w = mask.shape
    out, first = np.zeros(mask.shape, int), [None]
    for y, x in zip(*np.nonzero(mask)):
        if out[y, x]:
            continue
        first.append((int(x), int(y)))
        todo = [(y, x)]
        out[y, x] = len(first) - 1
        while todo:
            b, a = todo.pop()
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    v, u = b + dy, a + dx
                    if wrap:
                        v, u = v % h, u % w
                    if 0 <= v < h and 0 <= u < w and mask[v, u] and not out[v, u]:
                        out[v, u] = len(first) - 1
                        todo.append((v, u))
    return out, first


def common(col):
    c = collections.Counter(col[col != EMPTY].tolist())
    return c.most_common(1)[0][0] if c else EMPTY


def swell(frames, s):
    n, long, mask, open_ = len(frames), s.get('long', 16), s.mask, s.open
    ax, ay, wink, lap = s.get('ax', 1), s.get('ay', 0), s.get('wink'), s.get('lap')
    h, w = mask.shape
    base = frames[0]
    look = open_ if open_ is not None else np.where(mask, base, EMPTY)
    plain = common(look)
    lit = np.vectorize(lambda c: c != EMPTY and light(c) > light(plain) + 8, otypes=[bool])
    dash, first = blobs(lit(look), wrap=open_ is not None)
    top = rgb(lap) if isinstance(lap, str) else common(np.where(lit(look), look, EMPTY))
    wave = lambda v, t: math.sin(2 * math.pi * (v / long + t / n)) - math.sin(2 * math.pi * v / long)
    # does the dash a pixel belongs to rest just now
    turn = lambda k: k * n // (len(first) - 1) if len(first) < 6 else mark(*first[k], n)
    away = lambda k, t: wink and k and (t - 1 - turn(k)) % n < 2
    pad = np.pad(mask, 1, constant_values=True)
    rim = mask & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
    out = [base.copy()]
    for t in range(1, n):
        f = frames[t]
        g = f.copy()
        for y, x in zip(*np.nonzero(mask)):
            sx, sy = x - round(ax * wave(y, t)), y - round(ay * wave(x, t))
            if 0 <= sy < h and 0 <= sx < w and mask[sy, sx]:
                c, k = f[sy, sx], dash[sy % 16, sx % 16] if open_ is not None else dash[sy, sx]
                k = k if lit(np.array([c]))[0] else 0
            elif open_ is not None and open_[sy % 16, sx % 16] != EMPTY:
                c, k = open_[sy % 16, sx % 16], dash[sy % 16, sx % 16]
            else:
                c, k = f[y, x], 0
            if away(k, t):
                c = plain
            if lap and rim[y, x] and math.sin(2 * math.pi * ((x + y) / 16 + t / n)) > .35 + .65 * abs(math.cos(math.pi * t / n)):
                c = top
            g[y, x] = c
        out.append(g)
    return out


def roll(frames, s):
    n, way, long, turns = len(frames), s.get('way', 'down'), s.get('long', 16), s.get('turns', 1)
    side, back = way in ('left', 'right'), way in ('up', 'left')
    put = (lambda a: a.T) if side else (lambda a: a)
    mk, base = put(s.mask), put(frames[0])
    h, w = mk.shape
    tex, y0 = None, 0
    if s.get('tex') is not None:          # the lines of the thing that are the pattern
        y0 = s.get('tex')
        tex = base[y0:y0 + long]
    elif s.open is not None and s.get('runs') is None:
        tex = put(s.open)
        mk = mk & (base == np.tile(tex, (h // 16, w // 16)))
    out = [frames[0].copy()]
    for t in range(1, n):
        a, was = put(frames[t]).copy(), put(frames[t])
        d = round(long * t * turns / n) * (-1 if back else 1)
        for x in range(w):
            if tex is not None:
                for y in np.nonzero(mk[:, x])[0]:
                    c = tex[(y - y0 - d) % long, x % tex.shape[1]]
                    if c != EMPTY:
                        a[y, x] = c
                continue
            ys = np.nonzero(mk[:, x])[0]  # every piece of a line runs round in itself
            for run in np.split(ys, np.nonzero(np.diff(ys) > 1)[0] + 1):
                if len(run):
                    a[run, x] = np.roll(was[run, x], round(len(run) * t * turns / n) * (-1 if back else 1))
        out.append(put(a).copy())
    return out


def sway(frames, s):
    if s.get('side'):
        return [f.T for f in bend([f.T for f in frames], s, s.mask.T, s.other.T)]
    return bend(frames, s, s.mask, s.other)


def bend(frames, s, mask, other):
    n, a, lift, long, hold = len(frames), s.get('a', 1), s.get('lift', 0), s.get('long', 12), s.get('hold', 'bottom')
    base = frames[0]
    h, w = mask.shape
    whole = mask | (other != EMPTY)   # a flame that lies on two layers bends as one
    lab, first = blobs(whole)
    sin = lambda v: math.sin(2 * math.pi * v)
    out = [f.copy() for f in frames]

    def ground(y, x):
        for d in range(1, 12):
            for u in (x - d, x + d):
                if 0 <= u < w and not mask[y, u]:
                    return base[y, u]
        return EMPTY
    for k in range(1, len(first)):
        ys, xs = np.nonzero(lab == k)
        top, foot, x0, x1 = int(ys.min()), int(ys.max()), int(xs.min()), int(xs.max())
        phase = 0 if s.get('together') else mark(x0 // 8, top // 8, 4) / 4
        tall = max(1, foot - top)
        for y in range(max(0, top - 2), foot + 1):
            free = {'bottom': (foot - y) / tall, 'top': (y - top) / tall, 'none': 1}[hold]
            free = max(0, min(1, free * 1.5))
            up = (foot - y) / long
            for t in range(1, n):
                dx = round(a * free * (sin(t / n - up + phase) - sin(phase - up)))
                dy = round(lift * free * (sin(2 * t / n + phase) - sin(phase)))
                if not dx and not dy:
                    continue
                for x in range(max(0, x0 - 3), min(w, x1 + 4)):
                    v, u = y - dy, x - dx
                    if 0 <= v < h and 0 <= u < w and lab[v, u] == k:
                        if whole[y, x] and lab[y, x] != k:
                            continue
                        if mask[y, x] or mask[v, u] and not whole[y, x]:
                            out[t][y, x] = frames[t][v, u] if mask[v, u] else other[v, u]
                    elif lab[y, x] == k and mask[y, x]:
                        out[t][y, x] = ground(y, x)
    return out


def twinkle(frames, s):
    """small lights that shrink and grow again, each in its turn"""
    n, base = len(frames), frames[0]
    lab, first = blobs(s.mask, s.wrap)
    out = [f.copy() for f in frames]
    h, w = base.shape
    for k in range(1, len(first)):
        ys, xs = np.nonzero(lab == k)
        if len(ys) > s.get('spot', 40):
            continue
        near = [int(base[y + dy, x + dx]) for y, x in zip(ys, xs) for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0))
                if 0 <= y + dy < h and 0 <= x + dx < w and not lab[y + dy, x + dx]]
        if not near:
            continue
        dark = collections.Counter(near).most_common(1)[0][0]
        cols = sorted({int(c) for c in base[ys, xs]}, key=light)
        room = max(1, n - 4)      # in a picture the lights take turns; in a letter the place decides, so blocks agree
        turn = 2 + (mark(*first[k], room) if s.wrap else ((k - 1) * 3 + (k - 1) // room) % room)
        for y, x in zip(ys, xs):
            i = cols.index(int(base[y, x]))
            half = cols[i - 1] if i else dark
            out[turn - 1][y, x] = half
            out[turn][y, x] = cols[i - 2] if i > 1 else dark if len(ys) > 1 else half
            out[turn + 1][y, x] = half
    return out


def drift(frames, s):
    """what is of the ink goes along over the ground behind it and comes in again at the other side"""
    n, way, over = len(frames), s.get('way', 'down'), ink_of(s.get('over'))
    base, mask, box = frames[0], s.mask, s.box
    side, back = way in ('left', 'right'), way in ('up', 'left')
    y0, y1, x0, x1 = box
    long = s.get('long') or (x1 - x0 if side else y1 - y0)
    # the ground behind: the nearest pixel beside it that is none of the ink
    ground, room = base.copy(), np.zeros(mask.shape, bool)
    room[y0:y1, x0:x1] = True
    clear = room & ~mask & (base != EMPTY)
    if not clear.any():
        return frames
    plain = common(np.where(clear, base, EMPTY))
    for y, x in zip(*np.nonzero(mask)):
        ground[y, x] = plain
        for d in range(1, 9):
            c = [(v, u) for v, u in ((y, x - d), (y, x + d), (y - d, x), (y + d, x)) if y0 <= v < y1 and x0 <= u < x1 and clear[v, u]]
            if c:
                ground[y, x] = base[c[0]]
                break
    ok = {int(c): (over(int(c), 0, 0) if s.get('over') else abs(light(int(c)) - light(plain)) < 45) for c in np.unique(ground[room & (ground != EMPTY)])}
    out = [base.copy()]
    for t in range(1, n):
        f = np.where(mask, ground, frames[t])
        d = round(long * t * s.get('turns', 1) / n) * (-1 if back else 1)
        for y, x in zip(*np.nonzero(mask)):
            v, u = y, x
            if side:
                u = x0 + (x - x0) // long * long + (x - x0 + d) % long
            else:
                v = y0 + (y - y0) // long * long + (y - y0 + d) % long
            if v < y1 and u < x1 and ground[v, u] != EMPTY and ok.get(int(ground[v, u])):
                f[v, u] = base[y, x]
        out.append(f)
    return out


def glint(frames, s):
    """short light dashes that open and close on a plain surface; the same places in every block, so they join"""
    n, mask, base = len(frames), s.mask, frames[0]
    h, w = mask.shape
    top = rgb(s.get('lap')) if s.get('lap') else max(s.have, key=light)
    out = [f.copy() for f in frames]
    for i, (px, py) in enumerate(s.get('at') or ((3, 3), (11, 7), (5, 12))):
        turn = 2 + (i * 3) % max(1, n - 3)
        for t, half in ((turn - 1, 1), (turn, 2), (turn + 1, 1)):
            if t >= n:
                continue
            for y in range(py, h, 16):
                for x in range(px, w, 16):
                    run = [u for u in range(x - half + 1, x + half + 1) if 0 <= u < w]
                    if all(mask[y, max(0, u - 1):u + 2].all() for u in run):
                        for u in run:
                            out[t][y, u] = top
    return out


def rings(frames, s):
    """rings of colour round a middle that widen and draw in, or run outward one after another"""
    n, a, long, flat = len(frames), s.get('a', 2), s.get('long', 0), s.get('flat', 1)
    base = frames[0]
    ys, xs = np.nonzero(s.mask)
    cx, cy = s.get('middle') or ((xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2)
    out = [f.copy() for f in frames]
    for y, x in zip(ys, xs):
        r = math.hypot(x - cx, (y - cy) * flat)
        for t in range(1, n):
            u = r / long if long else 0
            v = r - a * (math.sin(2 * math.pi * (t / n - u)) + math.sin(2 * math.pi * u))
            if r < .5 or round(v) == round(r):
                continue
            for k in (max(0, v) / r, 1):      # what lies there on the same ray; past the edge the pixel stays
                j, i = round(cy + (y - cy) * k), round(cx + (x - cx) * k)
                if 0 <= j < s.mask.shape[0] and 0 <= i < s.mask.shape[1] and s.mask[j, i]:
                    out[t][y, x] = base[j, i]
                    break
    return out


def spin(frames, s):
    """a wheel turns on until the next arm stands where this one stood"""
    n, base, (cx, cy, r) = len(frames), frames[0], s.get('round')
    out = [f.copy() for f in frames]
    for t in range(1, n):
        a = 2 * math.pi / s.get('arms', 8) * t / n * (-1 if s.get('back') else 1)
        for y, x in zip(*np.nonzero(s.mask)):
            u, v = x - cx, y - cy
            i, j = round(cx + u * math.cos(a) + v * math.sin(a)), round(cy - u * math.sin(a) + v * math.cos(a))
            if 0 <= j < base.shape[0] and 0 <= i < base.shape[1] and s.mask[j, i]:
                out[t][y, x] = base[j, i]
    return out


def tone(c):
    v = [p - min(parts(c)) for p in parts(c)]
    m = max(v)
    return None if m < 26 else [p / math.sqrt(sum(q * q for q in v)) for p in v]


def climb(c, k, have, m):
    """the colour k steps lighter (or darker) than c, of the same tone"""
    given = m.get('ramp')
    if given:
        r = [rgb(v) for v in given.split()]
        return r[max(0, min(len(r) - 1, r.index(c) + k))] if c in r else c
    for _ in range(abs(k)):
        a, best = tone(c), None
        for d in have:
            b, far = tone(d), light(d) - light(c)
            if k < 0:
                far = -far
            if far < 6:
                continue
            same = (a is None and b is None) or (a and b and sum(p * q for p, q in zip(a, b)) > .86) or (k > 0 and a and b is None and light(d) > 215)
            if same and (best is None or far < best[0]):
                best = far, d
        if not best:
            break
        c = best[1]
    return c


def pulse(frames, s):
    n, a, by, long, shape = len(frames), s.get('a', 1), s.get('by', 'all'), s.get('long', 16), s.get('shape', 'wave')
    mask, base = s.mask, frames[0]
    ys, xs = np.nonzero(mask)
    cy, cx = s.get('middle') or ((ys.min() + ys.max()) / 2, (xs.min() + xs.max()) / 2)
    if by == 'each':
        lab, first = blobs(mask, s.wrap)
    out = [f.copy() for f in frames]
    memo = {}
    for y, x in zip(ys, xs):
        if by == 'each':
            u = mark(*first[lab[y, x]], 8) / 8
        else:
            r = math.hypot(x - cx, (y - cy) * s.get('flat', 1))
            u = {'all': 0, 'x': x / long, '-x': -x / long, 'y': y / long, '-y': -y / long, 'xy': (x + y) / long, 'r': r / long, '-r': -r / long}[by]
        for t in range(1, n):
            if shape == 'wave':
                off = a * (math.sin(2 * math.pi * (t / n - u)) + math.sin(2 * math.pi * u)) / (1 if by in ('all', 'each') else 1.5)
            elif shape == 'run':   # a light that passes; none on the still picture
                d = (u % 1) * (n - 1) + 1 - t
                off = a if abs(d) < .5 else a / 2 if abs(d) < 1.1 else 0
            else:                  # up: it grows light and falls back, never darker than it is drawn
                off = a * math.sin(math.pi * t / n)
            k = (int(out[t][y, x]), round(off))
            if k not in memo:
                memo[k] = climb(k[0], k[1], s.have, s.m)
            out[t][y, x] = memo[k]
    return out


KINDS = {'swell': swell, 'roll': roll, 'sway': sway, 'pulse': pulse, 'twinkle': twinkle, 'drift': drift, 'glint': glint, 'rings': rings, 'spin': spin}


# ---------- one set ----------
def names_in(v, out):
    """the block numbers of a letter, in the order they are first named"""
    if isinstance(v, int):
        if v >= 0 and v not in out:
            out.append(v)
    elif isinstance(v, list):
        for x in v:
            names_in(x, out)
    elif isinstance(v, dict):
        for k, x in v.items():
            if k == 'thin' and isinstance(x, dict):     # here h and v are blocks, one wide
                names_in(list(x.values()), out)
            elif k not in ('on', 'level', 'rows', 'every', 'odds', 'solid', 'over', 'door', 'w', 'h', 'rock', 'ends'):
                names_in(x, out)
    return out


def joined(sheet, ids):
    """the same blocks and what stands in for them on other ground (the table's "mix")"""
    out = list(ids)
    for i in out:
        names_in((sheet.get('mix') or {}).get(str(i), {}), out)
    return out


class Mover:
    def __init__(self, sheet, folders, table, borrowed):
        self.sheet, self.table, self.pair = sheet, table, Pair(sheet, folders)
        self.votes = {}        # tile -> {(name, ms, order): {frames: how often}}
        self.notes, self.scenes = [], []
        self.groups, self.taken, self.why = [], {}, {}
        self.borrowed = borrowed

    # what copies of the games' tiles do by themselves
    def borrow(self):
        own = [tuple(t.tolist()) for t in self.pair.idx]
        flip = lambda t, f: tuple(t[(7 - y if f & 2 else y) * 8 + (7 - x if f & 1 else x)] for y in range(8) for x in range(8))
        wet = {(e & 0x3FF) - self.pair.count for b, a in zip(self.pair.own['tiles'], self.pair.own['attr']) if a & 0xFF in WATER for e in b or []}
        for name, tiles, doc in self.borrowed:
            for g in doc['groups']:
                still = tiles[g['at']:g['at'] + g['n']]
                film = [kit.unpack(f) for f in g['frames']]
                look = {}
                for i, s in enumerate(still):
                    if len(set(s)) >= 3:
                        for f in range(4):
                            look.setdefault(flip(s, f), (i, f))
                for t, px in enumerate(own):
                    if px in look and t not in self.taken and (g['name'] != SHORE or t in wet):   # dry sand has no foam
                        i, f = look[px]
                        self.taken[t] = g['name']
                        self.why[t] = f"{name.replace('gTileset_', '')} {g['at'] + i}"
                        self.keep(t, g['name'], g['ms'], tuple(g['order']), tuple(flip(fr[i], f) for fr in film))

    # the sea of the first set, drawn into a picture of ours
    def baked(self):
        sea = self.borrowed[0]
        g = next((g for g in sea[2]['groups'] if g['name'] == 'General_Water'), None)
        pair = self.pair
        if not g or not (pair.lay['primary_tileset'] == sea[0] or pair.lay['primary_tileset'].startswith('gTileset_AlolaGreen')):
            return
        film = [kit.unpack(f) for f in g['frames']]
        at = self.table.get('SEA') or [448, 449, 454, 455]
        pal = 4
        cols = [EMPTY] + [rgb(c) for c in pair.first['pals'][pal][1:]]
        done = {}
        for b in pair.own['tiles']:
            for k, e in enumerate(b or []):
                i = e & 0x3FF
                if i < pair.count or i - pair.count in self.taken:
                    continue
                own, entry = pair.piece(e)[0], pair.piece(e)
                s = np.array(sea[1][at[k % 4]]).reshape(8, 8)
                same = own == np.array(cols)[s]
                if same.sum() < 12 or len(set(s[same].tolist())) < 2 or same.sum() < .8 * (np.isin(own, cols[1:])).sum():
                    continue
                shots = []
                for f in film:
                    new = np.array(f[at[k % 4] - g['at']]).reshape(8, 8)
                    px = pair.idx[i - pair.count].copy()
                    for y, x in zip(*np.nonzero(same)):
                        j, off = pair.entry_for(e >> 12, cols[new[y, x]], 0)
                        if off <= 1200:
                            px[entry[2][y, x]] = j
                    shots.append(tuple(px.tolist()))
                done.setdefault(i - pair.count, collections.Counter())[tuple(shots)] += 1
        for t, c in done.items():
            self.taken[t] = 'sea round a thing'
            self.why[t] = 'General 448'
            self.keep(t, 'sea_round_things', g['ms'], tuple(g['order']), c.most_common(1)[0][0])

    def keep(self, tile, name, ms, order, shots):
        self.votes.setdefault(tile, {}).setdefault((name, ms, order), collections.Counter())[shots] += 1

    def things(self):
        for k, l in self.sheet.get('letters', {}).items():
            yield 'L:%s %s' % (k, l.get('name', '')), joined(self.sheet, names_in(l, [])), True
        for k, t in self.sheet.get('things', {}).items():
            yield k, t['ids'], False

    def run(self):
        self.borrow()
        self.baked()
        rows, own, still, floor = [], set(), {}, {}
        for what, ids, letter in self.things():
            row = next((r for r in self.table['MOVES'] if re.search(r[0], self.pair.stem) and re.search(r[1], what)), None)
            blocks = [i for i in (ids if letter else [i for r in ids for i in r]) if i is not None]
            if row and row[2]:
                rows.append((what, ids, letter, row))
                own.update(blocks)
            else:
                for i in blocks:
                    (floor if letter else still).setdefault(i, what)
        # a tile that also stands in something still stays still; water under a still thing moves on
        self.fixed_floor, self.fixed = {}, {}
        for to, of in ((self.fixed_floor, floor), (self.fixed, {**still, **floor})):
            for i, what in of.items():
                if i not in own and i >= self.pair.count and i - self.pair.count < len(self.pair.own['tiles']):
                    for e in self.pair.own['tiles'][i - self.pair.count] or []:
                        to.setdefault((e & 0x3FF) - self.pair.count, re.sub(r' on .*', '', what))
        self.kept, self.lack = {}, {}
        for what, ids, letter, row in rows:
            for m in row[2] if isinstance(row[2], list) else [row[2]]:
                n = self.letter(what, ids, m) if letter else self.scene(what, ids, m)
                if not n:
                    self.notes.append(f'"{what}": {m["name"]} moves nothing of its own')
        self.settle()

    def letter(self, what, ids, m):
        ids = [i for i in ids if i >= self.pair.count]
        scenes = [Scene(self.pair, [[i]]) for i in ids]
        moved = 0
        for k in (0, 1):
            moved += self.film([s.layers[k] for s in scenes], m, what, self.fixed_floor, True)
        self.scenes.append((what, [ids[i:i + 6] for i in range(0, min(len(ids), 24), 6)], m))
        return moved

    def scene(self, what, ids, m):
        layers = Scene(self.pair, ids).layers
        moved = sum(self.film([l], m, what, self.fixed, False, [o for o in layers if o is not l]) for l in layers)
        self.scenes.append((what, ids, m))
        return moved

    def mask(self, layer, m, fixed, what):
        """the pixels that take part: of the ink; with a body, that colour and the small spots it holds"""
        col, tile, at, pal, ent = layer
        own = (col != EMPTY) & (tile >= 0)
        ink, ok, out = ink_of(m.get('ink')), {}, np.zeros(col.shape, bool)
        for y, x in zip(*np.nonzero(own)):
            k = (int(col[y, x]), int(pal[y, x]), int(ent[y, x]))
            if k not in ok:
                ok[k] = ink(*k)
            out[y, x] = ok[k]
        for word, inside in (('part', True), ('but', False)):
            if m.get(word):
                keep = np.zeros(col.shape, bool)
                for x0, y0, x1, y1 in m[word]:
                    keep[y0:y1, x0:x1] = True
                out &= keep if inside else ~keep
        if m.get('round'):
            cx, cy, r = m['round']
            yy, xx = np.indices(col.shape)
            out &= (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r
        if m.get('body'):
            body = np.isin(col, m['body'] if isinstance(m['body'], list) else [rgb(c) for c in m['body'].split()]) & out
            lab, first = blobs(out & ~body)
            h, w = col.shape
            for i in range(1, len(first)):
                patch = lab == i
                ys, xs = np.nonzero(patch)
                held = len(ys) <= m.get('spot', 24)
                for y, x in zip(ys, xs):
                    for v, u in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
                        if 0 <= v < h and 0 <= u < w and not patch[v, u] and not body[v, u]:
                            held = False
                if held:
                    body |= patch
            out = body
        if m.get('least') or m.get('most'):   # smaller or larger patches are no part of it
            lab, first = blobs(out)
            for i in range(1, len(first)):
                if not m.get('least', 0) <= (lab == i).sum() <= m.get('most', 1 << 20):
                    out[lab == i] = False
        for t in np.unique(tile[out]):   # their pixels lend their colours, but stay as they are (see cut)
            if int(t) in fixed and int(t) not in self.taken and not m.get('share'):
                self.kept.setdefault(what, {})[int(t)] = fixed[int(t)]
        return out

    def film(self, layers, m, what, fixed, letter, beside=()):
        n = m.get('n', 8)
        shots = [[l[0].copy() for _ in range(n)] for l in layers]
        steps = [{k: v for k, v in s.items() if k != 'also'} for s in [m] + m.get('also', [])]
        steps = [q for s in steps for q in ([{**s, 'part': [p]} for p in s['part']] if 'part' in s else [s])]
        for step in steps:
            if step.get('body') == 'auto':   # the colour there is most of
                step['body'] = [common(np.concatenate([np.where(self.mask(l, {**step, 'body': None, 'share': True}, fixed, what), l[0], EMPTY).ravel() for l in layers]))]
            masks = [self.mask(l, step, fixed, what) for l in layers]
            if not any(k.any() for k in masks):
                continue
            have = {int(c) for l, k in zip(layers, masks) for c in np.unique(l[0][k])}
            have |= {rgb(c) for c in step.get('more', '').split()}
            open_ = None
            if letter:   # the block with nothing but the surface: whole, and the one the others share most of
                most = max(k.sum() for k in masks)
                full = [i for i, k in enumerate(masks) if k.sum() >= .95 * most]
                alike = lambda i: sum((l[0] == layers[i][0]).sum() for l in layers)
                best = full[max(range(len(full)), key=lambda j: alike(full[j]))]
                if masks[best].sum() >= 128:
                    open_ = np.where(masks[best], layers[best][0], EMPTY)
            for i, k in enumerate(masks):
                if k.any():
                    other = np.full(k.shape, EMPTY)
                    for l in beside:
                        j = self.mask(l, step, fixed, what)
                        other[j] = l[0][j]
                    for kind in step['do'].split():
                        shots[i] = KINDS[kind](shots[i], Step(step, kind, k, open_, have, letter, other))
        return sum(self.cut(l, f, m, what) for l, f in zip(layers, shots))

    def cut(self, layer, frames, m, what):
        """the frames of a picture back into tiles"""
        col, tile, at, pal, ent = layer
        order = tuple(range(len(frames))) + (0,) * m.get('rest', 0)
        moved = 0
        h, w = col.shape
        for y in range(0, h, 8):
            for x in range(0, w, 8):
                s = np.s_[y:y + 8, x:x + 8]
                t = int(tile[y, x])
                if t < 0 or t in self.taken:
                    continue
                if t in (self.fixed_floor if what.startswith('L:') else self.fixed) and not m.get('share'):
                    continue
                still, shots = tuple(self.pair.idx[t].tolist()), []
                for f in frames:
                    px = list(still)
                    for b, a in zip(*np.nonzero(f[s] != col[s])):
                        i, off = self.pair.entry_for(int(pal[y, x]), int(f[y + b, x + a]), 0)
                        if off > 900:
                            self.lack[what, m['name']] = self.lack.get((what, m['name']), 0) + 1
                        else:
                            px[int(at[y + b, x + a])] = i
                    shots.append(tuple(px))
                moved += len(set(shots)) > 1
                self.keep(t, m['name'], m.get('ms', 268), order, tuple(shots))
        return moved

    def settle(self):
        """one film a tile, then neighbours with the same name and speed as one group"""
        final, split = {}, collections.Counter()
        for t, by in sorted(self.votes.items()):
            film = [(n, k, shots) for k, c in by.items() for shots, n in c.items() if len(set(shots)) > 1]
            if not film:
                continue
            film.sort(key=lambda f: -f[0])
            if len(film) > 1:
                split[film[0][1][0]] += 1
                if film[0][1][0] == 'flowers':   # grass between flowers of two colours: neither lends it a petal
                    was = tuple(self.pair.idx[t].tolist())
                    film[0] = (*film[0][:2], tuple(tuple(v if v in was else o for v, o in zip(s, was)) for s in film[0][2]))
                    if len(set(film[0][2])) < 2:
                        continue
            final[t] = film[0][1], film[0][2]
        self.split = split
        run = []
        for t in sorted(final):
            if run and (t != run[-1] + 1 or final[t][0] != final[run[0]][0]):
                self.group(run, final)
                run = []
            run.append(t)
        if run:
            self.group(run, final)
        self.moving = set(final)

    def group(self, run, final):
        (name, ms, order), n = final[run[0]][0], len(final[run[0]][1])
        shots = [tuple(final[t][1][i] for t in run) for i in range(n)]
        kept, use = [], []
        for s in shots:
            if s not in kept:
                kept.append(s)
            use.append(kept.index(s))
        self.groups.append(kit.group(name, run[0], [[list(t) for t in s] for s in kept], [use[o] for o in order], every=ms))


# ---------- a region ----------
def load(path, name='moving_table'):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return {k: getattr(mod, k) for k in dir(mod) if k.isupper()}


def sheets_of(tree, region):
    """the region's drawing tables, a twin with the letters of the set it is like"""
    out, by = {}, {}
    for f in sorted(glob.glob(os.path.join(tree, 'tools', 'mapkit', 'sheets', region.lower() + '_*.json'))):
        with open(f, encoding='utf8') as h:
            d = json.load(h)
        out[os.path.basename(f)[:-5]] = d
        by[d['set']] = d
    for d in out.values():
        if d.get('like'):
            of = by[d['like']]
            d['letters'], d['things'] = of['letters'], {**of['things'], **d.get('things', {})}
            d.setdefault('mix', of.get('mix'))
    return out


def layouts_of(tree, region):
    for f in sorted(glob.glob(os.path.join(tree, 'tools', 'regions', region, 'ground', 'layouts', '*.json'))):
        if not f.endswith('.spots.json'):
            with open(f, encoding='utf8') as h:
                yield os.path.basename(f)[:-5], json.load(h)


def primaries(folder, region):
    """first sets of our own: copies of the game's with another green"""
    for f in sorted(glob.glob(os.path.join(folder, 'emerald_primary_%s_*_metatiles.json' % region.lower()))):
        yield 'emerald_' + os.path.basename(f)[len('emerald_primary_'):-len('_metatiles.json')]


def recoloured(g, to):
    """a group with other entries of the palette"""
    return {**g, 'frames': [kit.pack([[to.get(v, v) for v in t] for t in kit.unpack(f)]) for f in g['frames']]}


def flashes(pair, doc, ids):
    """how often a second the whole of a surface turns from lighter to darker or back (by more than a tenth)"""
    worst = 0
    stage = pair.stage
    gs = [g for g in doc['groups'] if g['ms'] > 0]
    if not gs:
        return 0
    for b in ids[:12]:
        ms = min(g['ms'] for g in gs)
        shots = []
        for t in range(24):
            im = Image.new('RGBA', (16, 16), (0, 0, 0, 255))
            stage.block(im, b, 0, 0, t * ms)
            shots.append(np.asarray(im.convert('L')).mean())
        turns, last, way = 0, shots[0], 0
        for v in shots:
            if abs(v - last) > 25:
                if way and (v > last) != (way > 0):
                    turns += 1
                way, last = (1 if v > last else -1), v
        worst = max(worst, turns / (24 * ms / 1000))
    return worst


def picture(mover, doc, path, scale=4, wide=8):
    """every moving thing of a set, its frames side by side, cut to what moves"""
    stage, rows = mover.pair.stage, []
    stage.sides[1]['anim'], stage.cache = doc, {}
    seen = set()
    for what, ids, m in mover.scenes:
        name = re.sub(r' on [\w -]+$', '', what)
        if (name, m['name']) in seen:
            continue
        seen.add((name, m['name']))
        h, w = len(ids) * 16, max(len(r) for r in ids) * 16
        shots = []
        for t in range(min(wide, m.get('n', 8))):
            im = Image.new('RGBA', (w, h), (96, 150, 96, 255))
            for r, row in enumerate(ids):
                for c, b in enumerate(row):
                    if b is not None and b >= 0:
                        stage.block(im, b, c * 16, r * 16, t * m.get('ms', 268) + 1)
            shots.append(im.convert('RGB'))
        a = np.stack([np.asarray(s) for s in shots])
        ys, xs = np.nonzero((a != a[0]).any(axis=(0, 3)))
        if not len(ys):
            rows.append((what + ': NOTHING MOVES', m, [shots[0].crop((0, 0, min(w, 64), min(h, 32)))]))
            continue
        box = (max(0, int(xs.min()) - 6), max(0, int(ys.min()) - 6), min(w, int(xs.max()) + 7), min(h, int(ys.max()) + 7))
        box = (box[0], box[1], min(box[2], box[0] + 96), min(box[3], box[1] + 72))
        rows.append((what, m, [s.crop(box) for s in shots]))
    if not rows:
        return
    pieces = []
    for what, m, shots in rows:
        w, h = shots[0].size
        z = scale if len(shots) * (w + 2) * scale <= 1900 else max(1, 1900 // (len(shots) * (w + 2)))
        im = Image.new('RGB', (len(shots) * (w + 2) * z, h * z + 12), (0, 0, 0))
        for i, s in enumerate(shots):
            im.paste(s.resize((w * z, h * z), Image.Resampling.NEAREST), (i * (w + 2) * z, 12))
        ImageDraw.Draw(im).text((0, 0), '%s | %s %dms x%d' % (what[:70], m['name'], m.get('ms', 268), m.get('n', 8)), fill=(255, 255, 0))
        pieces.append(im)
    # shelves: short strips stand side by side
    wide_px, place, x, y, high = 1900, [], 0, 0, 0
    for im in pieces:
        if x and x + im.width > wide_px:
            x, y, high = 0, y + high + 4, 0
        place.append((im, x, y))
        x, high = x + im.width + 12, max(high, im.height)
    out = Image.new('RGB', (wide_px, y + high), (40, 0, 40))
    for im, x, y in place:
        out.paste(im, (x, y))
    out.save(path)


def main(argv=None):
    ap = argparse.ArgumentParser(prog='tools.mapkit.moving')
    ap.add_argument('region')
    ap.add_argument('--data', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--tree', default=kit.ROOT)
    ap.add_argument('--games')
    ap.add_argument('--look')
    ap.add_argument('--only')
    a = ap.parse_args(argv)
    low = a.region.lower()
    folders = [d for d in (a.out, a.data, a.games) if d]
    data = [d for d in (a.data, a.games) if d]
    table = load(os.path.join(a.tree, 'tools', low + '_tiles', 'moving.py'))
    borrowed = []
    for name in OURS['emerald']:
        stem = kit.stem_of(name, 'emerald')
        doc = kit.read(stem + '_anim.json', data)
        if not doc:
            print(f'no {stem}_anim.json: run tools/gen_tile_motion.py first, or name its folder with --games')
            return 2
        borrowed.append((name, kit.sheet_tiles(stem, data), doc))
    faults, stems, done = [], [], {}
    if a.look:
        os.makedirs(a.look, exist_ok=True)

    for stem in primaries(a.data, a.region):   # a copy moves as its original does, tile by tile
        name, tiles, doc = borrowed[0]
        mine = kit.sheet_tiles(stem, data)
        keep = [g for g in doc['groups'] if mine[g['at']:g['at'] + g['n']] == tiles[g['at']:g['at'] + g['n']]]
        for g in doc['groups']:
            if g not in keep:
                faults.append(f"{stem}: {g['name']} is drawn differently from the game's, so it has no frames")
        foam = table.get('FOAM') or {}
        keep = [recoloured(g, foam[g['name']]) if g['name'] in foam else g for g in keep]
        kit.write(a.out, stem, {'groups': keep})
        stems.append(stem)
        print(f"{stem}: {', '.join(g['name'] for g in keep)}")

    sheets = sheets_of(a.tree, a.region)
    used_rules = set()
    for f, sheet in sheets.items():
        stem = kit.stem_of(sheet['set'], sheet.get('game', 'emerald'))
        if a.only and not re.search(a.only, stem):
            continue
        if not kit.find(stem + '_pal.json', data):
            faults.append(f'{stem}: no sheet in {a.data}')
            continue
        old = os.path.join(a.out, stem + '_anim.json')
        if os.path.exists(old):
            os.remove(old)
        mv = Mover(sheet, data, table, borrowed)
        mv.run()
        done[sheet['set']] = mv
        doc = {'groups': mv.groups}
        if mv.groups:
            kit.write(a.out, stem, doc)
            stems.append(stem)
            faults += kit.check(stem, doc, folders)
            for g in mv.groups:
                same, off, near = kit.still_frame(stem, g, None, folders)
                if same is None and not re.match(r'General_Water|sea_round', g['name']):
                    faults.append(f"{stem} {g['name']} {g['at']}: no frame is the sheet's own picture ({off} pixels off)")
                if same is not None and g['name'].startswith('General_') is False and g['order'][0] != same:
                    faults.append(f"{stem} {g['name']} {g['at']}: it does not begin with the sheet's own picture")
        by = collections.OrderedDict()
        for g in mv.groups:
            by.setdefault(g['name'], [0, g['ms'], len(g['order'])])[0] += g['n']
        print(f'{stem}:', ', '.join('%s %d tiles x%d @%dms' % (k, v[0], v[2], v[1]) for k, v in by.items()) or 'stands still')
        for t in mv.notes:
            print('   note', t)
        for (what, name), n in mv.lack.items():
            print(f'   "{what}": {n} pixels of {name} kept as they are, the tile has no such colour')
        if mv.split:
            print('   several pictures share a tile and the most of them won:', dict(mv.split))
        for what, kept in mv.kept.items():
            print(f'   still: {len(kept)} tiles of "{what}" also stand in', ', '.join(sorted(set(kept.values()))[:6]))
        for what, ids, letter in mv.things():
            if letter:
                n = flashes(mv.pair, doc, ids)
                if n > 3:
                    faults.append(f'{stem} "{what}": {n:.1f} light changes a second over a whole surface (three are the most)')
        if a.look and mv.scenes:
            picture(mv, doc, os.path.join(a.look, stem.replace('emerald_', '') + '.png'))
    # a film that is long gone from the table goes with it
    have = kit.index(a.out, stems) if stems else []
    print(f'{len(have)} sets in {os.path.join(a.out, "anim_index.json")}')

    faults += coverage(a, table, sheets, folders, done)
    for t in faults:
        print('FAULT', t)
    print('moving %s: %s' % (a.region, 'no faults' if not faults else '%d faults' % len(faults)))
    return 1 if faults else 0


def coverage(a, table, sheets, folders, done):
    """what a map of the region uses as water, lava or fire and what neither moves nor is said to stand still"""
    by_set = {d['set']: d for d in sheets.values()}
    want = {}
    for lid, lay in layouts_of(a.tree, a.region):
        if a.only and not re.search(a.only, kit.stem_of(lay['secondary_tileset'], 'emerald')):
            continue
        k = (lay['primary_tileset'], lay['secondary_tileset'], lay['game'])
        blocks = want.setdefault(k, [collections.Counter(), []])
        blocks[0].update({v & 0x3FF for row in lay['map'] for v in row})
        blocks[1].append(lid)
    out, still, moving = [], collections.Counter(), 0
    for (first, second, game), (blocks, lids) in want.items():
        stage = kit.Stage({'game': game, 'primary_tileset': first, 'secondary_tileset': second, 'width': 1, 'height': 1, 'map': [[0]]}, folders)
        films = [{t for g in (s['anim'] or {}).get('groups') or [] for t in range(g['at'], g['at'] + g['n'])} for s in stage.sides]
        names, whole = {}, {}
        sheet = by_set.get(second) or {}
        for k, l in sheet.get('letters', {}).items():
            for i in joined(sheet, names_in(l, [])):
                names.setdefault(i, 'L:%s %s' % (k, l.get('name', '')))
        for k, t in sheet.get('things', {}).items():
            whole[k] = {i for r in t['ids'] for i in r if i is not None and i >= 0}
            for i in joined(sheet, whole[k]):
                names.setdefault(i, k)

        def moves(b):
            s, i = (stage.sides[0], b) if b < stage.count else (stage.sides[1], b - stage.count)
            ent = [e & 0x3FF for e in (s['tiles'][i] if i < len(s['tiles']) else None) or [] if e]
            return any((e in films[0]) if e < stage.count else (e - stage.count in films[1]) for e in ent)
        lost, alive = {}, set()
        for b in blocks:
            s, i = (stage.sides[0], b) if b < stage.count else (stage.sides[1], b - stage.count)
            if i >= len(s['tiles']) or not s['tiles'][i]:
                continue
            what = names.get(b, 'block %d' % b)
            if moves(b):
                alive.add(what)
                continue
            if b < stage.count and re.match(r'gTileset_(General|Building|Cave|AlolaGreen)', first):
                continue      # the games' own block: its film is made by gen_tile_motion.py
            attr = (s['attr'][i] & 0xFF) if i < len(s['attr']) else 0
            if attr in WATER or MUST.search(what):
                lost.setdefault(what, []).append(b)
        moving += len(alive)
        stem = kit.stem_of(second, game)
        for what, bs in lost.items():
            # a thing with some moving blocks is a thing that moves; so is a letter with its edge standing
            if what in alive or any(moves(b) for b in whole.get(what, ())):
                continue
            why = next((r[2] for r in table.get('STILL', []) if re.search(r[0], stem) and re.search(r[1], what)), None)
            if why:
                still[why] += 1
            else:
                out.append(f'{stem} "{what}" (blocks {bs[:6]}, {lids[0]}) stands still and STILL does not say why')
    print(f'{len(want)} pairs of sets in use: {moving} kinds of things move, {sum(still.values())} stand still with a reason, {len(out)} without')
    return out


if __name__ == '__main__':
    sys.exit(main())
