#!/usr/bin/env python3
"""UNOVA's own eight rooms: the places where its legendary POKeMON live (Plans/regions/UNOVA.md, "Legendaries").

The source has none of these places, so the importer (import_unova.py) knows nothing of them. This script does: it holds
their plans, and builds their maps, their layouts and the three sheets they need out of UNOVA's own sheets, which are in
overworld/data already. What the sheets lack (the lighthouse's lamp, the shrine's fields, the sand of the grove, the toy
chest) is drawn here, in the sheets' own colours.

  python -B tools/unova_rooms.py --out FOLDER             writes maps/, layouts/, tilesets/ and map_index.json into FOLDER
  python -B tools/unova_rooms.py --out FOLDER --draw DIR  and a picture of each room into DIR
  python -B tools/unova_rooms.py --check                  is overworld/data what this script would write?

It never writes into overworld/data: that folder is shared by every worktree and uploaded to the live site.

A plan is rows of blocks (2x2 squares) by the numbers they have in the source's sheets; BLOCKS says which four squares each
is made of. `T` is a tree of the wood round a clearing: which of its corners are round follows from its neighbours.
"""
import argparse
import json
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(os.path.dirname(HERE), 'overworld', 'data')
WALL = 0xC00
FLIP_X, FLIP_Y = 0x400, 0x800
UP, DOWN, LEFT, RIGHT = 4, 8, 2, 1

# ---------- the blocks the plans use: number -> its squares (top left, top right, bottom left, bottom right), + WALL ----------
# BLOCKS:BEGIN (numbers only; made from the source's tables)
BLOCKS = {
    'UnCave': {
        2: (1, 1, 1, 1), 4: (3074, 3, 3076, 5), 5: (3, 3, 5, 5), 6: (3, 3078, 5, 3079), 8: (3076, 5, 3076, 5), 9: (5, 5, 5, 5),
        10: (5, 3079, 5, 3079), 12: (3076, 5, 3082, 3083), 13: (5, 5, 3083, 3083), 14: (5, 3079, 3083, 3084), 16: (5, 5, 5, 3086),
        17: (5, 5, 3087, 5), 35: (3, 3091, 5, 5), 36: (1, 1, 1, 18), 41: (1, 1, 3092, 1), 42: (1, 3092, 1, 1), 43: (1, 1, 1, 3092),
        49: (3101, 3102, 3103, 3104), 162: (16, 91, 16, 91),
    },
    'UnForest': {
        1: (4, 4, 4, 4), 4: (7, 7, 8, 8), 12: (3084, 4, 3084, 4), 14: (4, 3084, 4, 3084), 78: (3098, 3099, 3174, 3175), 79: (3098, 3099, 3176, 3177),
        80: (4, 4, 93, 106), 105: (120, 121, 122, 123), 107: (4, 4, 126, 127), 112: (4, 139, 4, 139), 113: (139, 4, 139, 4),
    },
    'UnUnovaWest': {
        2: (2, 2, 2, 2), 4: (4, 4, 5, 5), 66: (3216, 145, 3213, 142), 67: (145, 3218, 142, 3215), 68: (145, 145, 142, 142),
        70: (142, 3215, 3219, 3220), 72: (142, 142, 3219, 3219), 83: (3213, 142, 3240, 3219),
    },
    'UnUnovaBeach': {
        1: (1, 1, 1, 1), 2: (2, 2, 2, 2), 4: (4, 4, 5, 5), 33: (81, 81, 81, 81), 36: (35, 35, 35, 35), 48: (3151, 3151, 3151, 80),
        49: (3151, 3151, 80, 80), 50: (3151, 3151, 80, 3151), 52: (3151, 80, 3151, 80), 53: (80, 80, 80, 80), 54: (80, 3151, 80, 3151),
        56: (3151, 80, 3151, 3151), 57: (80, 80, 3151, 3151), 58: (80, 3151, 3151, 3151), 60: (3172, 3173, 3174, 3175), 62: (2, 2, 106, 107),
        67: (78, 78, 80, 80), 72: (3183, 35, 3137, 3137), 73: (35, 35, 3137, 3137), 74: (35, 3184, 3137, 3137), 84: (138, 139, 88, 80),
        85: (139, 140, 80, 89), 87: (114, 114, 3187, 3187), 88: (88, 80, 88, 80), 89: (80, 89, 80, 89), 118: (139, 139, 80, 80),
        121: (176, 80, 80, 80), 122: (80, 177, 80, 80), 126: (99, 97, 99, 97), 127: (97, 97, 97, 97), 141: (3137, 3137, 2, 2), 147: (164, 164, 2, 2),
        157: (2, 2, 3168, 2), 172: (3185, 2, 2, 2),
    },
    'UnTraditionalHouseC': {
        107: (102, 103, 104, 105), 108: (102, 3178, 104, 3179), 109: (3180, 109, 3182, 111), 110: (3184, 103, 3185, 3184), 111: (102, 103, 114, 115),
        112: (3188, 3189, 3190, 3191), 113: (3192, 3193, 3194, 3195), 114: (3196, 3197, 3198, 3196), 115: (3199, 3199, 128, 105),
        118: (3202, 3203, 3204, 3205), 119: (134, 103, 3204, 3205),
    },
    'UnPlayersRoom': {
        4: (3083, 3074, 6, 6), 28: (3109, 38, 3111, 38), 35: (3122, 5, 38, 38),
    },
}
# BLOCKS:END

# squares whose own edge is a wall although one can stand on them: (sheet, square) -> edges (1 right, 2 left, 4 up, 8 down)
EDGES = {
    'UnCave': {3: UP}, 'UnForest': {120: LEFT, 121: RIGHT, 122: LEFT, 123: RIGHT}, 'UnUnovaWest': {145: UP},
    'UnUnovaBeach': {164: UP, 168: UP},
}
# the corners of a tree: round against open ground, or grown into the next tree
TREES = {
    'UnUnovaWest': dict(tl=(6, 201), tr=(7, 202), bl=(8, 202), br=(9, 201)),
    'UnUnovaBeach': dict(tl=(10, 13), tr=(11, 14), bl=(12, 14), br=(23, 13)),
}
CRYSTAL = {'UnCave': 'TILESET_CAVE', 'UnForest': 'TILESET_FOREST', 'UnUnovaBeach': 'TILESET_UNOVA_BEACH', 'UnUnovaWest': 'TILESET_UNOVA_WEST',
           'UnTraditionalHouseC': 'TILESET_TRADITIONAL_HOUSE', 'UnPlayersRoom': 'TILESET_PLAYERS_ROOM'}

# ---------- colours, all of them the sheets' own ----------
WHITE, INK = (231, 255, 231), (57, 57, 57)
GRASS, LEAF, SHADE = (57, 156, 99), (123, 222, 189), (33, 115, 90)
EARTH, CLAY = (140, 107, 82), (181, 148, 123)
SAND, PALE = (181, 165, 82), (222, 255, 222)
STONE, SLATE = (189, 189, 173), (123, 123, 107)
RED, FLAME = (198, 41, 0), (255, 99, 41)
DEEP, WAVE = (16, 99, 189), (49, 165, 247)


def mangle(s):
    out = ''
    for c in s:
        out += '_' + c.lower() if c.isupper() else c
    return out.lstrip('_')


# ---------- sheets ----------
class Sheet:
    """a tileset of overworld/data, which can grow: new squares go after the last one, so every old number stays"""

    def __init__(self, base, name=None):
        self.base, self.name = base, name or base
        f = mangle(base)
        im = Image.open(os.path.join(DATA, 'tilesets', f + '_tiles.png')).convert('RGBA')
        with open(os.path.join(DATA, 'tilesets', 'primary_%s_metatiles.json' % f), encoding='utf8') as fh:
            j = json.load(fh)
        self.metatiles, self.attributes = [list(m) for m in j['metatiles']], list(j['attributes'])
        self.index = {(tuple(m), a): i for i, (m, a) in reversed(list(enumerate(zip(self.metatiles, self.attributes))))}
        self.old = len(self.metatiles)
        top = 1 + max((t & 0x3FF for m in self.metatiles for t in m), default=0)
        self.tiles = [tuple(im.crop((i % 16 * 8, i // 16 * 8, i % 16 * 8 + 8, i // 16 * 8 + 8)).getdata()) for i in range(top)]
        self.where = {}
        for i, t in enumerate(self.tiles):
            self.where.setdefault(t, i)
        self.seen = {}

    def picture(self, mt):
        if mt not in self.seen:
            im = Image.new('RGBA', (16, 16), (0, 0, 0, 255))
            for i, t in enumerate(self.metatiles[mt]):
                if t & 0x3FF:
                    q = Image.new('RGBA', (8, 8))
                    q.putdata(self.tiles[t & 0x3FF])
                    if t & FLIP_X:
                        q = q.transpose(Image.FLIP_LEFT_RIGHT)
                    if t & FLIP_Y:
                        q = q.transpose(Image.FLIP_TOP_BOTTOM)
                    im.alpha_composite(q, (i % 2 * 8, i % 4 // 2 * 8))
            self.seen[mt] = im
        return self.seen[mt]

    def add(self, im, beh=0):
        """a 16x16 picture as a square of this sheet: its number"""
        refs = []
        for k in range(4):
            px = tuple(im.crop((k % 2 * 8, k // 2 * 8, k % 2 * 8 + 8, k // 2 * 8 + 8)).getdata())
            for fx, fy in ((0, 0), (1, 0), (0, 1), (1, 1)):
                v = tuple(px[(7 - y if fy else y) * 8 + (7 - x if fx else x)] for y in range(8) for x in range(8))
                if self.where.get(v):
                    refs.append(self.where[v] | (FLIP_X if fx else 0) | (FLIP_Y if fy else 0))
                    break
            else:
                self.where[px] = len(self.tiles)
                self.tiles.append(px)
                refs.append(self.where[px])
        k = (tuple(refs) + (0, 0, 0, 0), beh)
        if k not in self.index:
            self.index[k] = len(self.metatiles)
            self.metatiles.append(list(k[0]))
            self.attributes.append(beh)
        return self.index[k]

    def files(self):
        rows = -(-max(len(self.tiles), len(self.metatiles)) // 16)
        assert len(self.metatiles) <= 640 and rows * 16 <= 640, (self.name, len(self.metatiles), len(self.tiles))
        im = Image.new('RGBA', (128, rows * 8 * 16), (0, 0, 0, 0))
        for i, t in enumerate(self.tiles):
            if i:
                q = Image.new('RGBA', (8, 8))
                q.putdata(t)
                im.paste(q, (i % 16 * 8, i // 16 * 8))
        return im, {'tileset': 'gTileset_' + self.name, 'metatiles': self.metatiles, 'attributes': self.attributes}


SHEETS = {}


def sheet(base, name=None):
    if (name or base) not in SHEETS:
        SHEETS[name or base] = Sheet(base, name)
    return SHEETS[name or base]


# ---------- a room ----------
class Room:
    def __init__(self, name, base, plan, own=None, border=None, music='', section=None, kind='cave'):
        self.name, self.base, self.own = name, base, own
        self.sheet = sheet(base, own)
        self.music, self.kind = music, kind
        s = mangle(name).upper()
        self.id, self.layout = 'MAP_' + s, 'LAYOUT_' + s
        self.section = 'MAPSEC_' + s if section is None else section
        rows = [r.split() for r in plan.strip().split('\n')]
        self.bw, self.bh = len(rows[0]), len(rows)
        assert all(len(r) == self.bw for r in rows), (name, [len(r) for r in rows])
        self.w, self.h = self.bw * 2, self.bh * 2
        self.word = [[0] * self.w for _ in range(self.h)]
        self.edge = {}
        self.used = set()
        tree = lambda x, y: rows[min(max(y, 0), self.bh - 1)][min(max(x, 0), self.bw - 1)] == 'T'
        for by, r in enumerate(rows):
            for bx, b in enumerate(r):
                if '/' in b:   # the upper half of one block over the lower half of another
                    up, low = (self.four(int(n)) for n in b.split('/'))
                    self.block(bx, by, (*up[:2], *low[2:]))
                else:
                    self.block(bx, by, self.tree(tree, bx, by) if b == 'T' else self.four(int(b)))
        self.border = [[w for w in p] for p in (border or ((0, 0), (0, 0)))]
        self.people, self.warps, self.steps, self.signs = [], [], [], []

    def four(self, b):
        self.used.add(b)
        return BLOCKS[self.base].get(b) or (0, 0, 0, 0)

    def tree(self, at, x, y):
        t, out = TREES[self.base], []
        for k, dx, dy in (('tl', -1, -1), ('tr', 1, -1), ('bl', -1, 1), ('br', 1, 1)):
            grown = at(x + dx, y) and at(x, y + dy) and at(x + dx, y + dy)
            out.append(t[k][grown] | WALL)
        return out

    def block(self, bx, by, four):
        for k, w in enumerate(four):
            self.put(bx * 2 + k % 2, by * 2 + k // 2, w)

    def put(self, x, y, w):
        self.word[y][x] = w
        self.edge.pop((x, y), None)
        e = EDGES.get(self.base, {}).get(w & 0x3FF, 0)
        if e and not w & WALL:
            self.edge[x, y] = e

    def part(self, x, y, b, k):
        """one square out of block b: k = 0 top left, 1 top right, 2 bottom left, 3 bottom right"""
        self.put(x, y, self.four(b)[k])

    def wall(self, *squares):
        for x, y in squares:
            self.put(x, y, self.word[y][x] | WALL)

    def open(self, *squares):
        for x, y in squares:
            self.put(x, y, self.word[y][x] & ~WALL)

    def under(self, art, px, py, squares, solid=False):
        """what `squares` would be with a drawing laid over them: their words. Nothing is laid"""
        was = [r[:] for r in self.word], dict(self.edge)
        self.stamp(art, px, py, solid)
        out = [self.word[y][x] for x, y in squares]
        self.word, self.edge = was
        return out

    def stamp(self, art, px, py, solid=None, beh=0):
        """lays a drawing (RGBA) over what stands there, px,py in pixels; every square it touches becomes a new square of the sheet.
        solid: None = as it was, True/False, or a function of (x, y)"""
        for y in range(py // 16, (py + art.height + 15) // 16):
            for x in range(px // 16, (px + art.width + 15) // 16):
                if not (0 <= x < self.w and 0 <= y < self.h):
                    continue
                q = Image.new('RGBA', (16, 16))
                q.paste(art, (px - x * 16, py - y * 16))
                if not q.getchannel('A').getbbox():
                    continue
                was = self.word[y][x]
                im = self.sheet.picture(was & 0x3FF).copy()
                im.alpha_composite(q)
                s = bool(was & WALL) if solid is None else solid(x, y) if callable(solid) else solid
                mt = self.sheet.add(im, 0 if s else beh)
                self.word[y][x] = mt | (WALL if s else 0)
                self.edge.pop((x, y), None)

    # what stands in it
    def who(self, local, gfx, x, y, script, flag='0', face='DOWN'):
        self.people.append({'local_id': local, 'type': 'object', 'graphics_id': 'OBJ_EVENT_GFX_' + gfx, 'x': x, 'y': y, 'elevation': 3,
                            'movement_type': 'MOVEMENT_TYPE_FACE_' + face, 'movement_range_x': 0, 'movement_range_y': 0,
                            'trainer_type': 'TRAINER_TYPE_NONE', 'trainer_sight_or_berry_tree_id': '0', 'script': script, 'flag': flag})

    def door(self, x, y, to, n):
        self.warps.append({'x': x, 'y': y, 'elevation': 0, 'dest_map': 'MAP_UNOVA_' + to, 'dest_warp_id': str(n)})

    def step(self, x, y, script, var='0', value=None):
        e = {'x': x, 'y': y, 'elevation': 0, 'var': var}
        if value is not None:
            e['var_value'] = str(value)
        self.steps.append(dict(e, script=script))

    def sign(self, x, y, script):
        self.signs.append({'elevation': 0, 'player_facing_dir': 'BG_EVENT_PLAYER_FACING_ANY', 'script': script, 'type': 'sign', 'x': x, 'y': y})

    def files(self):
        k = KINDS[self.kind]
        m = {'id': self.id, 'name': self.name, 'layout': self.layout, 'music': self.music, 'region_map_section': self.section,
             'requires_flash': False, 'weather': k['weather'], 'map_type': k['type'], 'allow_cycling': k['cycling'], 'allow_escaping': k['escaping'],
             'allow_running': True, 'show_map_name': k['named'], 'floor_number': 0, 'battle_scene': 'MAP_BATTLE_SCENE_NORMAL', 'connections': [],
             'object_events': self.people, 'warp_events': self.warps, 'coord_events': self.steps, 'bg_events': self.signs,
             '_crystal_tileset': CRYSTAL[self.base], '_crystal_width_blocks': self.bw, '_crystal_height_blocks': self.bh, '_crystal_border_block': 0,
             '_source': 'ours', '_events_halved': True, '_warp_ids_rebased': True, '_coord_events_injected': True}
        l = {'id': self.layout, 'name': self.name + '_Layout', 'game': 'firered', 'width': self.w, 'height': self.h, 'border_width': 2, 'border_height': 2,
             'primary_tileset': 'gTileset_' + self.sheet.name, 'secondary_tileset': 'gTileset_CrStub', 'map': self.word, 'border': self.border, '_source': 'ours'}
        if self.edge:
            l['side_walls'] = [[x, y, e] for (x, y), e in sorted(self.edge.items(), key=lambda i: (i[0][1], i[0][0]))]
        return m, l

    def draw(self):
        im = Image.new('RGB', (self.w * 16, self.h * 16))
        for y in range(self.h):
            for x in range(self.w):
                im.paste(self.sheet.picture(self.word[y][x] & 0x3FF).convert('RGB'), (x * 16, y * 16))
        return im


# what is seen past the edge of a map is its neighbour's: rock round a cave, trees round a wood
ROCK = ((5, 5), (5, 5))

KINDS = {
    'field': dict(weather='WEATHER_SUNNY', type='MAP_TYPE_ROUTE', cycling=True, escaping=False, named=True),
    'cave': dict(weather='WEATHER_INSIDE', type='MAP_TYPE_UNDERGROUND', cycling=True, escaping=True, named=False),
    'house': dict(weather='WEATHER_INSIDE', type='MAP_TYPE_INDOOR', cycling=False, escaping=False, named=False),
}


# ---------- drawings ----------
def blank(w, h):
    return Image.new('RGBA', (w, h), (0, 0, 0, 0))


def drawn(rows, key, mirror=False):
    """a picture out of letters; '.' and ' ' are nothing. mirror: the rows are the left half"""
    rows = [r + r[::-1] if mirror else r for r in rows.strip('\n').split('\n')]
    im = blank(max(map(len, rows)), len(rows))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in key:
                im.putpixel((x, y), key[c] + (255,))
    return im


def recolour(im, table):
    out = im.copy()
    out.putdata([(table.get(p[:3], p[:3]) + (p[3],)) if p[3] else p for p in im.getdata()])
    return out


def rough(x, y):
    """the same little unevenness (0-7) for the same place, always"""
    n = (x * 73856093) ^ (y * 19349663)
    return (n >> 5 ^ n >> 11 ^ n >> 17) & 7


def lighthouse():
    """the tower of LIBERTY GARDEN, 80x128: the lower storeys are CELESTIAL TOWER's, seen from ROUTE 7. Its top is cut off
    there by the map's edge, so the upper storeys are the same ones made narrower, and the lamp on top is ours. The door is
    the square 32..47, 112..127"""
    of = sheet('UnMistralton')
    src = blank(96, 96)
    for i, r in enumerate(((180, 181, 181, 181, 183, 53), (182, 181, 181, 181, 184, 54), (187, 181, 189, 189, 190, 171), (188, 181, 189, 189, 191, 171),
                           (196, 181, 181, 181, 201, 1), (197, 198, 199, 200, 202, 1))):
        for x, mt in enumerate(r):
            src.paste(of.picture(mt), (x * 16, i * 16))
    im = blank(80, 128)
    im.paste(src.crop((8, 16, 72, 32)), (8, 64))
    for y in (32, 48):   # two storeys without their middle window
        im.paste(src.crop((8, 16, 32, 32)), (16, y))
        im.paste(src.crop((48, 16, 72, 32)), (40, y))
    # the foot, which is wider: where it begins in each row, the ground round it left out
    first = [7, 6, 4, 4, 3, 2, 1, 0] + [0] * 24 + list(range(16))
    for i, x in enumerate(first):
        im.paste(src.crop((x, 48 + i, 80 - x, 49 + i)), (x, 80 + i))
    # one red band
    band = recolour(im.crop((0, 48, 80, 64)), {STONE: FLAME, SLATE: RED})
    im.paste(band, (0, 48))
    lamp = drawn(LAMP, {'#': INK, 'r': RED, 'f': FLAME, 'w': WHITE, 's': STONE, 'd': SLATE, 'y': (255, 231, 90), 'p': PALE}, mirror=True)
    im.alpha_composite(lamp, (40 - lamp.width // 2, 0))
    return im


LAMP = """
...........................#
...........................#
.........................###
.......................##fww
.....................##fffwf
....................#fffffff
...................#rffffffw
..................#rrfffffff
..................#rrrffffff
.................#rrrrrfffff
.................###########
..................#yy#yyyyyy
..................#yp#yywwyy
..................#yp#ywwwwy
..................#yy#ywwwwy
..................#yy#yywwyy
..................#yy#yyyyyy
..................#yy#yyyyyy
...#########################
...#wwwwwwwwwwwwwwwwwwwwwwww
...#########################
........#dsssssssdsssssssdss
........#dsswwwwsdsswwwwsdss
........#dsswyywsdsswyywsdss
........#dsswyywsdsswyywsdss
........#dsswwwwsdsswwwwsdss
........#dsssssssdsssssssdss
........#dsssssssdsssssssdss
......######################
......#wwwwwwwwwwwwwwwwwwwww
......######################
"""


def shrine():
    """a little shrine, 16x26, its foot on the square it stands on"""
    return drawn("""
.......#
......#w
....##fw
..##ffff
##rrffff
#rrrrrrr
########
..#wwsss
..#ws###
..#ws#dd
..#ws#dw
..#ws#ww
..#ws#dw
..#ws#dd
..#ws###
..#sssss
.#######
.#swwwww
.#dsssss
########
#sswwwww
#dssssss
########
""", {'#': INK, 'r': RED, 'f': FLAME, 'w': WHITE, 's': STONE, 'd': SLATE}, mirror=True)


def plot(wet):
    """a field of the shrine, 64x32: bread-dry, or dark after rain"""
    im = blank(64, 32)
    for y in range(32):
        for x in range(64):
            d = min(x, y, 63 - x, 31 - y)
            if d < 1 + (rough(x // 2, y // 2) < 3):
                continue
            if d < 3:
                c = SHADE if rough(x, y) < 3 else GRASS
            elif wet:
                c = INK if y % 6 == 3 and rough(x, y) else EARTH
                if y % 6 == 1 and rough(x, y) == 5:
                    c = CLAY
            else:
                c = EARTH if y % 6 == 3 and rough(x, y) < 6 else CLAY
                if y % 6 != 3 and rough(x, y) == 1:
                    c = WHITE
            im.putpixel((x, y), c + (255,))
    if not wet:   # cracks
        for x0, y0, way in ((14, 5, (1, 0, 1, 1, 0, 1, -1, 0, 1)), (34, 14, (0, 1, 1, 0, 1, 0, -1, 1)), (50, 6, (-1, 0, -1, -1, 0, 1, 0)), (24, 18, (1, 1, 0, 0, -1, 0, 1))):
            x = x0
            for i, dx in enumerate(way):
                im.putpixel((x, y0 + i), INK + (255,))
                x += dx
                im.putpixel((x, y0 + i), INK + (255,))
    return im


def ring():
    """the ring of trodden sand in the grove, 96x96"""
    im = blank(96, 96)
    for y in range(96):
        for x in range(96):
            r = ((x - 47.5) ** 2 + (y - 47.5) ** 2) ** .5
            edge = 47.4 - rough(x // 3, y // 3) % 3 * .6
            if r > edge:
                continue
            if r > edge - 1.2:
                c = INK
            elif r > edge - 3.2 or 37.2 < r < 38.6:
                c = EARTH
            else:
                n = rough(x // 2, y) + rough(y, x)
                c = PALE if n < 3 else CLAY if n > 12 else SAND
            im.putpixel((x, y), c + (255,))
    return im


def cuts():
    """what KELDEO has been at: three deep cuts down the rock's face and a fourth, half as deep, 32x26"""
    im = blank(32, 26)
    for x0, n in ((9, 25), (16, 25), (23, 25), (30, 12)):
        for i in range(n):
            for d, c in ((-1, CLAY), (0, INK), (1, INK), (2, WHITE)):
                x = x0 - i // 3 + d
                if 0 <= x < 32 and (d in (0, 1) or 1 < i < n - 1):
                    im.putpixel((x, i), c + (255,))
    return im


def pond(w, h):
    """a pond with a low bank round it, w x h"""
    im, water = blank(w, h), sheet('UnUnovaWest').picture(125)
    for y in range(h):
        for x in range(w):
            dx, dy = max(11 - x, x - (w - 12), 0), max(11 - y, y - (h - 12), 0)
            d = 11 - (dx * dx + dy * dy) ** .5 if dx and dy else min(x, y, w - 1 - x, h - 1 - y)
            if d < 0:
                continue
            bank = 7 if y < h // 2 and d < y + 1 <= 12 and not (dx > 8 and dy < 6) else 4
            if d < 1:
                c = SHADE
            elif d < 3:
                c = WHITE if rough(x, y) < 3 else CLAY
            elif d < bank - 1:
                c = EARTH
            elif d < bank:
                c = INK
            else:
                c = water.getpixel((x % 16, y % 16))[:3]
            im.putpixel((x, y), c + (255,))
    return im


# --- the cellar's own colours: UNOVA's children's rooms ---
CREAM, WOOD, OAK, DARK = (247, 231, 214), (214, 198, 140), (173, 140, 57), (132, 107, 24)
ROSE, YOLK, SKY, LIME, POPPY = (255, 156, 198), (255, 255, 57), (123, 132, 255), (123, 165, 8), (247, 82, 49)


def toybox():
    """the toy chest, 32x28, open, with a kite and a paper crown looking out"""
    im = drawn("""
......................##........
.....#...............#vv#.......
....#l#..#..#..#....#vvyy#......
...#lll##y##y##y#..#vvvyyy#.....
..#lllll#yyyyyyy#..#pppbbb#.....
...#lll##yyryyry#...#ppbb#......
....#l#.#yyyyyyy#....#pb#.......
.##############################.
.#dddddddddddddddddddddddddddd#.
.#d##########################d#.
.#o#ppp#wwww#ooooo#vvv#ooooo#o#.
.#o#ppp#wrrw#ooooo#vvv#yyyyy#o#.
################################
#oooooooooooooooooooooooooooooo#
#owwwwwwwwwwwwwwwwwwwwwwwwwwwwo#
#owwwwwwwwwwwwwyywwwwwwwwwwwwwo#
#owwwwwwwwwwwwwyywwwwwwwwwwwwwo#
#owwwwwwwwwyyyyyyyyyywwwwwwwwwo#
#owwwwwwwwwwyyyyyyyywwwwwwwwwwo#
#owwwwwwwwwwwyyyyyywwwwwwwwwwwo#
#owwwwwwwwwwyyyyyyyywwwwwwwwwwo#
#owwwwwwwwwwyyywwyyywwwwwwwwwwo#
#owwwwwwwwwyywwwwwwyywwwwwwwwwo#
#ooooooooooooooooooooooooooooo##
#dddddddddddddddddddddddddddddd#
.##############################.
""", {'#': INK, 'l': LIME, 'y': YOLK, 'v': SKY, 'p': POPPY, 'b': ROSE, 'r': POPPY, 'd': DARK, 'o': OAK, 'w': WOOD})
    return im


def carpet(w, h):
    im, weave = blank(w, h), sheet('UnPlayersRoom').picture(17)
    for y in range(h):
        for x in range(w):
            d = min(x, y, w - 1 - x, h - 1 - y)
            if d < 1 and min(x, w - 1 - x) + min(y, h - 1 - y) < 2:
                continue
            c = INK if d < 1 else CREAM if d == 2 else POPPY if d < 4 else weave.getpixel((x % 16, y % 16))[:3]
            im.putpixel((x, y), c + (255,))
    return im


def blocks():
    """a few building blocks left lying, 16x14"""
    return drawn("""
.....######.....
.....#yyyy#.....
.....#yppy#.....
.....#yppy#.....
.....#yyyy#.....
.....######.....
#######.########
#vvvvv###bbbbbb#
#vwwwv##bblbbb#
#vwvwv##blllbb##
#vwwwv##bblbbb#.
#vvvvv##bbbbbb#.
###############.
""", {'#': INK, 'y': YOLK, 'p': POPPY, 'v': SKY, 'b': ROSE, 'w': CREAM, 'l': LIME})


def plant():
    """the players' rooms' potted plant, 16x32, without the piece of green rug that is drawn in behind its leaves"""
    of, im = sheet('UnPlayersRoom'), blank(16, 32)
    for y, mt in ((0, 48), (16, 49)):
        im.paste(of.picture(mt), (0, y))
    leaf, pot = {(148, 198, 74), (123, 165, 8)}, {(173, 140, 57), (214, 198, 140)}   # what lies behind it: rug above, planks below
    todo = [(x, y) for y in range(32) for x in range(16) if x in (0, 15) or y in (0, 31)]
    while todo:
        x, y = todo.pop()
        if 0 <= x < 16 and 0 <= y < 32 and im.getpixel((x, y))[3] and im.getpixel((x, y))[:3] in (leaf if y < 24 else pot):
            im.putpixel((x, y), (0, 0, 0, 0))
            todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    return im


# ---------- the rooms ----------
def guidance():
    r = Room('UnovaGuidanceChamber', 'UnCave', """
  9 16 13 13 13 17  9
  9 10  9  9  9  8  9
  9 10  9  9  9  8  9
 16 14 13 162 13 12 17
 10 49  2  2  2 43  8
 10  2  2  2  2 41  8
  9  6  2 36  2  4  9
  9  9  5 35  5  9  9
""", border=ROCK, music='MUSIC_UNOVA_UNOVA_CAVE')
    r.wall((7, 3))   # COBALION's own square: it can refuse you there. Un-walled once it is gone
    r.who('GUIDANCE_OLD_MAN', 'GRAMPS', 4, 11, 'Un_GuidanceOldManScript', face='RIGHT')
    r.door(7, 13, 'MISTRALTON_CAVE_3F', 3)
    return r, dict(cobalion=[7, 3], old_man=[4, 11], door=[7, 13])


def trial():
    r = Room('UnovaTrialChamber', 'UnCave', """
 16 13 13 13 13 17
 10 49  2  2 42  8
 10 41  2  2  2  8
 10  2  2  2 49  8
  9  6 36  2  4  9
  9  9 35  5  9  9
""", border=ROCK, music='MUSIC_UNOVA_VICTORY_ROAD')
    r.door(5, 9, 'VICTORY_ROAD_CAVE_3F', 4)
    return r, dict(terrakion=[5, 3], door=[5, 9])


def rumination():
    r = Room('UnovaRuminationField', 'UnForest', """
 79 79 78 78 78 78 79 79
 79 78  1  4  1  1 78 79
 79  1  1  1  1  1 107 79
 79  1  4  4  4  1 105 79
 79  1  4  1  4  1  4 79
 79  1  4  4  4  1  1 79
 79 80 80  1  1 80 80 79
 79 79 78 112 113 78 79 79
 79 79 79 112 113 79 79 79
""", border=((26, 27), (104, 105)), music='MUSIC_UNOVA_FOREST')
    r.wall(*[(x, 13) for x in (2, 3, 4, 5, 10, 11, 12, 13)])   # behind the trees' tops one could pass the glimpses by
    for y in (16, 17):   # the way out: the wood's own earth, a small tree on either hand (as on PINWHEEL FOREST's side)
        r.part(6, y, 14, 1)
        r.part(9, y, 12, 0)
    r.wall((7, 17), (8, 17))   # (one is through before that)
    r.door(7, 16, 'PINWHEEL_FOREST', 3)
    r.door(8, 16, 'PINWHEEL_FOREST', 4)
    for x in range(6, 10):
        r.step(x, 15, 'Un_RuminationGlimpse1', 'VAR_SCENE_UnovaRuminationField', 0)
    for x in range(6, 10):
        r.step(x, 13, 'Un_RuminationGlimpse2', 'VAR_SCENE_UnovaRuminationField', 1)
    for x, y in ((6, 8), (7, 8), (6, 9), (7, 9)):
        r.step(x, y, 'Un_RuminationStill')
    return r, dict(virizion=[7, 5], door_w=[7, 16], door_e=[8, 16], glimpse1=[[x, 15] for x in range(6, 10)], glimpse2=[[x, 13] for x in range(6, 10)],
                   still=[[6, 8], [7, 8], [6, 9], [7, 9]])


def pledge():
    r = Room('UnovaPledgeGrove', 'UnUnovaWest', """
 T  T  T  T  T  T  T  T  T
 T  T  T 66 68 67  T  T  T
 T  T  2 83 72 70  2  T  T
 T 2  2  2  2  2  2  2  T
 T  2  2  2  2  2  2  2  T
 T  2  2  2  2  2  2  2  T
 T  2  2  2  2  2  2  4  T
 T  T  4  2  2  2  2  T  T
 T  T  T  T  2  T  T  T  T
 T  T  T  T  2  T  T  T  T
""", own='UnPledge', border=((201, 202), (202, 201)), music='MUSIC_UNOVA_FLOCCESY_TOWN', kind='field')
    for x in (2, 14):
        r.stamp(pond(32, 64), x * 16, 96, True)
    r.wall(*[(x, y) for x in range(6, 12) for y in range(2, 6)])   # nobody climbs the rock
    for x in range(6, 12):   # its face is two squares high
        r.put(x, 4, r.word[5][x])
    r.stamp(cuts(), 8 * 16, 4 * 16 + 3)
    r.stamp(ring(), 96, 128)
    for x, y in ((8, 5), (9, 5)):
        r.sign(x, y, 'Un_PledgeRock')
    for x, y in ((8, 10), (9, 10), (8, 11), (9, 11)):
        r.step(x, y, 'Un_PledgeDuel')
    r.step(8, 19, 'Un_PledgeLeaveW')
    r.step(9, 19, 'Un_PledgeLeaveE')
    for n, x, y, f in (('COBALION', 4, 13, 'RIGHT'), ('TERRAKION', 13, 13, 'LEFT'), ('VIRIZION', 14, 11, 'LEFT')):
        r.who('PLEDGE_' + n, n, x, y, 'Un_PledgeWatcher', 'EVENT_UNOVA_PLEDGE_WATCHERS', f)
    return r, dict(keldeo=[8, 7], rock=[[8, 5], [9, 5]], duel=[[8, 10], [9, 10], [8, 11], [9, 11]], arrive_w=[8, 18], arrive_e=[9, 18], leave_w=[8, 19],
                   leave_e=[9, 19], watchers=dict(cobalion=[4, 13], terrakion=[13, 13], virizion=[14, 11]))


def abundant():
    r = Room('UnovaAbundantShrine', 'UnUnovaBeach', """
 T  T   T   T   T   T   T   T   T  T
 T  T 141 141 141 141 141 141   T  T
 T  2   2   2   2   2   2   2   2  T
 T  2 157   2   2   1   2   4   2  T
 T  2   2   2   2   1   2   2   2  T
 T  2   1   1   1   1   1   1   1  1
 T  2   2   2   2   2   2   2   2  T
 T  2   2   4   2   2 157   2   2  T
 T  T   T   T   T   T   T   T   T  T
""", own='UnLiberty', border=((13, 14), (14, 13)), music='MUSIC_UNOVA_R_14', kind='field')
    r.stamp(shrine(), 10 * 16 + 8, 6 * 16 - 1 - shrine().height, solid=lambda x, y: y == 5)   # in the middle of its path, so on two squares
    dry, wet, fields = plot(False), plot(True), []
    for x, y in ((4, 8), (12, 8), (4, 12), (12, 12)):
        sq = [[(x + dx + i % 2, y + i // 2) for i in range(4)] for dx in (0, 2)]
        dark = [r.under(wet, x * 16, y * 16, s) for s in sq]
        r.stamp(dry, x * 16, y * 16, False)
        for s, d in zip(sq, dark):
            fields.append(dict(at=list(s[0]), dry=[r.word[b][a] for a, b in s], dark=d))
    for x in (10, 11):
        r.sign(x, 5, 'Un_AbundantShrineTouch')
    r.who('ABUNDANT_GIRL', 'LASS', 13, 9, 'Un_AbundantGirlScript', face='UP')
    r.step(19, 10, 'Un_AbundantLeaveN')
    r.step(19, 11, 'Un_AbundantLeaveS')
    return r, dict(shrine=[[10, 5], [11, 5]], landorus=[9, 6], girl=[13, 9], arrive_n=[18, 10], arrive_s=[18, 11], leave_n=[19, 10], leave_s=[19, 11], plots=fields)


def garden():
    r = Room('UnovaLibertyGarden', 'UnUnovaBeach', """
  48  49  49  49  49  49  49  49  49  49  49  49  50
  52  53  53  53  53  53  53  53  53  53  53  53  54
  52  53  53  53  53  53  53  53  53  53  53  53  54
  52  53  53  53  89 147/62 147 147 147 147 147/62  88  54
  52  53  53  89 147  60   2   2  33 172  60  88  54
  52  53  53  89   2   2   4   4  33   4   2  88  54
  52  53  53  89 157   2   4   4  33   4   2  88  54
  52 126 127 127  33  33  33  33  33   2 157  88  54
  52  67  67  89  87  87  33  87  87  87  87  88  54
  52  53  53  89  36  36  36  36  36  36  36  88  54
  52  53  53 122  85  72  73  73  73  74  84 121  54
  52  53  53  53 122 118 118 118 118 118 121  53  54
  56  57  57  57  57  57  57  57  57  57  57  57  58
""", own='UnLiberty', border=((80, 80), (80, 80)), music='MUSIC_UNOVA_CASTELIA_CITY', section='MAPSEC_UNOVA_LIBERTY_GARDEN', kind='field')
    r.part(6, 16, 67, 0)
    r.stamp(lighthouse(), 14 * 16, 0, solid=lambda x, y: (x, y) != (16, 7))
    r.door(16, 7, 'LIBERTY_LIGHTHOUSE', 0)
    r.sign(18, 8, 'Un_LibertySign')
    r.who('LIBERTY_SAILOR', 'SAILOR', 3, 15, 'Un_LibertySailorScript', face='UP')
    return r, dict(arrive=[4, 14], sailor=[3, 15], door=[16, 7], out=[16, 8], sign=[18, 8])


def tower():
    r = Room('UnovaLibertyLighthouse', 'UnTraditionalHouseC', """
 113 113 113 113 113
 112 112 112 112 112
 107 108 109 107 107
 110 107 107 107 107
 114 115 107 107 107
 118 119 111 107 107
""", music='MUSIC_UNOVA_UNOVA_TOWER', section='MAPSEC_UNOVA_LIBERTY_GARDEN')
    r.wall((2, 9), (2, 10))   # up to the lamp: shut
    r.door(4, 11, 'LIBERTY_GARDEN', 0)
    r.door(5, 11, 'LIBERTY_GARDEN', 0)
    r.door(5, 4, 'LIBERTY_CELLAR', 0)
    r.door(5, 5, 'LIBERTY_CELLAR', 0)
    for y in (9, 10):
        r.sign(2, y, 'Un_LibertyWall')
    return r, dict(doors=[[4, 11], [5, 11]], stair=[[5, 4], [5, 5]], wall=[[2, 9], [2, 10]])


def cellar():
    r = Room('UnovaLibertyCellar', 'UnPlayersRoom', """
 4 4 4 4 35
 28 28 28 28 28
 28 28 28 28 28
 28 28 28 28 28
 28 28 28 28 28
""", own='UnCellar', music='MUSIC_UNOVA_CASTELIA_CITY', section='MAPSEC_UNOVA_LIBERTY_GARDEN', kind='house')
    for y in range(1, 10):   # one floor of planks, whatever the block had
        for x in range(10):
            if not (x == 0 and y in (2, 3)):
                r.part(x, y, 28, 1)
    for x in range(8):
        r.part(x, 0, 4, 1)
    r.stamp(toybox(), 64, 6, True)
    r.stamp(carpet(64, 48), 48, 64, False)
    r.stamp(blocks(), 17, 7 * 16 + 1, True)
    r.stamp(plant(), 9 * 16, 8 * 16, True)
    r.door(9, 0, 'LIBERTY_LIGHTHOUSE', 2)
    r.step(9, 1, 'Un_LibertyGiggle', 'VAR_SCENE_UnovaLibertyCellar', 0)
    for s, at in (('ToyBox', ((4, 1), (5, 1))), ('Bed', ((0, 2), (0, 3))), ('Plant', ((9, 8), (9, 9)))):
        for x, y in at:
            r.sign(x, y, 'Un_Liberty' + s)
    return r, dict(stair=[9, 0], arrive=[9, 1], toybox=[[4, 1], [5, 1]], bed=[[0, 2], [0, 3]], plant=[[9, 8], [9, 9]], victini=[4, 5])


ROOMS = (guidance, trial, rumination, pledge, abundant, garden, tower, cellar)


def build():
    """every file of the eight rooms: path -> what it holds (a picture, or JSON), and the rooms and their squares"""
    SHEETS.clear()
    out, rooms = {}, [f() for f in ROOMS]
    for r, _ in rooms:
        m, l = r.files()
        out['maps/%s_map.json' % r.name], out['layouts/%s.json' % r.layout] = m, l
    for s in SHEETS.values():
        if s.name != s.base:
            f = mangle(s.name)
            out['tilesets/%s_tiles.png' % f], out['tilesets/primary_%s_metatiles.json' % f] = s.files()
    with open(os.path.join(DATA, 'map_index.json'), encoding='utf8') as fh:
        index = json.load(fh)
    index.update({r.id: r.name for r, _ in rooms})
    out['map_index.json'] = index
    return out, rooms


def dump(o):
    return json.dumps(o, ensure_ascii=False, separators=(',', ':'))


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--out', help='folder to write into (never overworld/data)')
    ap.add_argument('--draw', help='folder for a picture of each room')
    ap.add_argument('--check', action='store_true', help='compare with overworld/data')
    a = ap.parse_args()
    out, rooms = build()
    if a.check:
        bad = []
        for f, o in out.items():
            p = os.path.join(DATA, f)
            if not os.path.exists(p):
                bad.append(f + ': not there')
            elif isinstance(o, Image.Image):
                if Image.open(p).convert('RGBA').tobytes() != o.tobytes():
                    bad.append(f + ': another picture')
            else:
                with open(p, encoding='utf8') as fh:
                    if json.load(fh) != o:
                        bad.append(f + ': not the same')
        print('\n'.join(bad) or 'overworld/data has the rooms as this script writes them (%d files)' % len(out))
        return bool(bad)
    if a.out:
        if os.path.realpath(a.out) == os.path.realpath(DATA) or os.path.realpath(a.out).startswith(os.path.realpath(DATA) + os.sep):
            sys.exit('not into overworld/data: it is shared by every worktree and uploaded to the live site')
        for f, o in out.items():
            p = os.path.join(a.out, f)
            os.makedirs(os.path.dirname(p), exist_ok=True)
            if isinstance(o, Image.Image):
                o.save(p, optimize=True)
            else:
                with open(p, 'w', encoding='utf8', newline='') as fh:
                    fh.write(dump(o))
        land = {r.name: dict(l, size=[r.w, r.h]) for r, l in rooms}
        with open(os.path.join(a.out, '..', 'rooms.json'), 'w', encoding='utf8', newline='\n') as fh:
            json.dump(land, fh, indent=1)
        print('%d files into %s' % (len(out), a.out))
    if a.draw:
        os.makedirs(a.draw, exist_ok=True)
        for r, _ in rooms:
            r.draw().save(os.path.join(a.draw, r.name + '.png'))
    for s in SHEETS.values():
        if s.name != s.base:
            print('%s: %d squares, %d of them new; %d tiles' % (s.name, len(s.metatiles), len(s.metatiles) - s.old, len(s.tiles)))


if __name__ == '__main__':
    sys.exit(main())
